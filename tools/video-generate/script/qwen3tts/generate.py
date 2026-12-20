"""Genera la narración de los videos con la voz clonada del usuario (Qwen3-TTS-12Hz-1.7B-Base).

Respeta los parámetros cerrados de la voz (temperatura 0.9, ritmo 5.8 síl/s, estirado <= 6 %,
timbre >= 0.98 contra muestra_voz.mp3, ecualización FIR hacia la voz real).
"""
import argparse
import difflib
import json
import re
import shutil
import sys
import time
import unicodedata
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

sys.path.insert(0, str(Path(__file__).parent))
from pace import TARGET, orig_dir, pace, syllables, speaking_secs  # noqa: E402
from paths import GUION  # noqa: E402
from post import level, process  # noqa: E402
from quality import measure, problems  # noqa: E402

MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"
MIN_TEXT = 0.88      # coincidencia mínima con el texto (Whisper)
MAX_RATE = 6.9       # sílabas/s al articular
PAUSE_MS = {".": 480, "?": 520, "!": 520}
MIN_PAUSE_MS = 280
EDGE_SECS = 0.28
CODEC_HZ = 12.5


def span_secs(wav: np.ndarray, sr: int) -> float:
    """Duración de la frase sin el silencio de los bordes."""
    hop = int(sr * 0.01)
    n = len(wav) // hop
    db = 20 * np.log10(np.sqrt(np.mean(wav[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)
    loud = np.where(db > db.max() - 45)[0]
    return (loud[-1] - loud[0] + 1) * 0.01 if len(loud) else len(wav) / sr


def edges(wav: np.ndarray, sr: int) -> np.ndarray:
    """La voz sin el silencio de los bordes (para unir oraciones con pausas exactas)."""
    hop = int(sr * 0.01)
    n = len(wav) // hop
    db = 20 * np.log10(np.sqrt(np.mean(wav[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)
    loud = np.where(db > db.max() - 45)[0]
    if not len(loud):
        return wav
    return wav[max(0, loud[0] * hop - int(sr * 0.03)):min(len(wav), (loud[-1] + 1) * hop + int(sr * 0.12))]


MIN_DECAY_MS = 45


def ends_cut(wav: np.ndarray, sr: int) -> bool:
    """True si la toma termina de golpe sin caída natural."""
    hop = int(sr * 0.005)
    n = len(wav) // hop
    db = 20 * np.log10(np.sqrt(np.mean(wav[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)
    pk = float(np.percentile(db, 99))
    if float(db[-8:].mean()) > pk - 32:
        return True
    last = lambda th: int(np.where(db > pk - th)[0][-1]) if (db > pk - th).any() else 0
    return (last(40) - last(12)) * 5 < MIN_DECAY_MS


def norm(t: str) -> list[str]:
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", t)


def text_match(heard: str, expected: str) -> float:
    return difflib.SequenceMatcher(None, norm(heard), norm(expected)).ratio()


def sentences(text: str) -> list[str]:
    """Oraciones de la frase (cortes en . ? ! seguidos de espacio). Las muy cortas van con la siguiente."""
    parts = [p.strip() for p in re.split(r"(?<=[.?!])\s+", text) if p.strip()]
    out: list[str] = []
    for p in parts:
        if out and len(norm(out[-1])) < 3:
            out[-1] = f"{out[-1]} {p}"
        else:
            out.append(p)
    return out


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", required=True)
    ap.add_argument("--match")
    ap.add_argument("--out", required=True)
    ap.add_argument("--videos", nargs="*", default=[])
    ap.add_argument("--lines", nargs="*", default=[])
    ap.add_argument("--limits")
    ap.add_argument("--guion", default=str(GUION))
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--no-check", action="store_true")
    ap.add_argument("--no-split", action="store_true")
    ap.add_argument("--tries", type=int, default=6)
    ap.add_argument("--batch", type=int, default=4)
    ap.add_argument("--asr", choices=["cuda", "cpu"], default="cuda")
    ap.add_argument("--seed", type=int, default=1234)
    ap.add_argument("--temperature", type=float, default=0.9)
    ap.add_argument("--pace", type=float, default=None)
    ap.add_argument("--min-voice", type=float, default=0.98)
    a = ap.parse_args()

    out = Path(a.out)
    raw = out / "_raw"
    raw.mkdir(parents=True, exist_ok=True)
    guion_path = Path(a.guion)
    videos = json.loads(guion_path.read_text(encoding="utf-8"))
    lines = [
        l for v in videos if not a.videos or any(v["id"].startswith(p) for p in a.videos)
        for l in v["lines"] if not a.lines or l["id"] in a.lines
    ]
    limits = json.loads(Path(a.limits).read_text(encoding="utf-8")) if a.limits else {}
    todo, seen = [], set()
    for l in lines:
        if l["key"] not in seen and (a.force or not (out / f"{l['key']}.wav").exists()):
            seen.add(l["key"])
            todo.append(l)
    done = [l["key"] for l in todo if not a.force and (raw / f"{l['key']}.wav").exists()]
    todo = [l for l in todo if l["key"] not in done]
    # Conservamos la curva global aprobada (eq-global.json); no la pisamos con corridas cortas.
    update_global = False
    print(f"{len(lines)} frases · {len(todo)} por generar · {len(done)} pendientes de posproceso", flush=True)
    if not todo and not done:
        return

    ref_text = Path(a.ref).with_suffix(".txt").read_text(encoding="utf-8").strip()
    print(f"Voz de referencia: «{ref_text}»", flush=True)
    sampling = dict(
        temperature=a.temperature, top_k=50, top_p=1.0, subtalker_temperature=a.temperature,
        subtalker_top_k=50, subtalker_top_p=1.0, repetition_penalty=1.05, max_new_tokens=2048,
    )
    rw, rsr = sf.read(a.ref, dtype="float32")
    ref_f0 = measure(rw if rw.ndim == 1 else rw.mean(axis=1), rsr)["f0"]
    target_rate = a.pace or TARGET

    asr = None
    if not a.no_check:
        from transformers import pipeline
        on_gpu = a.asr == "cuda"
        asr = pipeline(
            "automatic-speech-recognition",
            model="openai/whisper-small",
            device=0 if on_gpu else -1,
            torch_dtype=torch.float16 if on_gpu else torch.float32,
        )

    def hear_all(wavs: list[np.ndarray], sr: int) -> list[str]:
        if not wavs:
            return []
        xs = [{"raw": librosa.resample(w, orig_sr=sr, target_sr=16000), "sampling_rate": 16000} for w in wavs]
        res = asr(xs, batch_size=len(xs), generate_kwargs={"language": "spanish", "task": "transcribe"})
        return [r["text"].strip() for r in res]

    model = Qwen3TTSModel.from_pretrained(MODEL, device_map="cuda:0", dtype=torch.bfloat16, attn_implementation="sdpa")
    prompt = model.create_voice_clone_prompt(ref_audio=a.ref, ref_text=ref_text, x_vector_only_mode=False)

    def voiceprint(wav: np.ndarray, sr: int) -> np.ndarray:
        if sr != 24000:
            wav = librosa.resample(wav, orig_sr=sr, target_sr=24000)
        e = model.model.extract_speaker_embedding(audio=wav.astype(np.float32), sr=24000).float().cpu().numpy()
        return e / np.linalg.norm(e)

    mw, msr = librosa.load(a.match or a.ref, sr=24000, mono=True)
    base = voiceprint(mw, msr)

    batch = max(1, a.batch)
    spent = {"modelo": 0.0, "revisión": 0.0}

    def generate_takes(text: str, n: int, seed: int, max_tokens: int) -> tuple[list[np.ndarray], int]:
        nonlocal batch
        while True:
            try:
                torch.manual_seed(seed)
                wavs, sr = model.generate_voice_clone(
                    text=[text] * n,
                    language="Spanish",
                    voice_clone_prompt=prompt,
                    **{**sampling, "max_new_tokens": max_tokens},
                )
                return [np.asarray(w, dtype=np.float32) for w in wavs], sr
            except torch.cuda.OutOfMemoryError:
                torch.cuda.empty_cache()
                if n == 1:
                    raise
                n = batch = max(1, n // 2)
                print(f"    ↓ sin memoria en la tarjeta: lotes de {n} tomas", flush=True)

    def best_take(text: str, seed: int, max_secs: float) -> tuple[np.ndarray, int, dict]:
        limit = 2.0 + len(text) / 11 * 1.35
        runaway = max(2 * limit, 25)
        max_tokens = min(sampling["max_new_tokens"], int(runaway * CODEC_HZ * 1.1) + 1)
        best = None
        attempt = 0
        while attempt < a.tries:
            n = min(batch, a.tries - attempt)
            t = time.time()
            wavs, sr = generate_takes(text, n, seed + attempt * 7919, max_tokens)
            spent["modelo"] += time.time() - t
            t = time.time()
            attempt += len(wavs)
            kept = []
            for wav in wavs:
                secs = span_secs(wav, sr)
                if secs > runaway:
                    print(f"    ↻ toma desbocada de {secs:.0f}s", flush=True)
                else:
                    kept.append((wav, secs))
            heard = hear_all([w for w, _ in kept], sr) if asr else [text] * len(kept)
            for (wav, secs), said in zip(kept, heard):
                q = measure(wav, sr)
                issues = problems(q, text, ref_f0)
                voice = float(voiceprint(wav, sr) @ base)
                match = text_match(said, text)
                rate = syllables(text) / max(speaking_secs(wav, sr), 0.1)
                if voice < a.min_voice:
                    issues.append(f"timbre {voice:.3f}")
                if match < MIN_TEXT:
                    issues.append(f"texto {match:.0%}")
                if ends_cut(wav, sr):
                    issues.append("termina cortada")
                if rate > MAX_RATE:
                    issues.append(f"atropellada {rate:.1f} síl/s")
                if secs > max_secs:
                    issues.append(f"no cabe ({secs:.1f}s de {max_secs:.1f}s)")
                info = dict(voice=voice, match=match, rate=round(rate, 2), secs=secs, issues=issues, **q)
                rank = (not issues, match >= MIN_TEXT, secs <= max_secs, -len(issues), -abs(rate - target_rate), voice)
                if best is None or rank > best[0]:
                    best = (rank, wav, sr, info)
                if issues or rate > target_rate + 0.4:
                    print(f"    ↻ {', '.join(issues) or f'ritmo {rate:.1f}'}", flush=True)
            spent["revisión"] += time.time() - t
            if best is not None and not best[3]["issues"] and best[3]["rate"] <= target_rate + 0.4:
                break
        if best is None:
            raise RuntimeError("sin ninguna toma válida")
        return best[1], best[2], best[3]

    t0 = time.time()
    flagged = []
    for i, l in enumerate(todo, 1):
        parts = [l["say"]] if a.no_split else sentences(l["say"])
        slot = limits.get(l["key"], 1e9) / 1000
        room = slot - EDGE_SECS - MIN_PAUSE_MS / 1000 * (len(parts) - 1)
        share = [syllables(p) for p in parts]
        try:
            takes = [
                best_take(p, a.seed + j * 31, room * s / sum(share) * 1.15 if slot < 1e8 else 1e9)
                for j, (p, s) in enumerate(zip(parts, share))
            ]
        except RuntimeError as e:
            flagged.append(l["id"])
            print(f"  ✖ {l['id']} {e}", flush=True)
            continue
        sr = takes[0][1]
        voiced = [level(edges(w, sr), sr) for w, _, _ in takes]
        pauses = [PAUSE_MS.get(p.rstrip()[-1:], PAUSE_MS["."]) / 1000 for p in parts[:-1]]
        total = sum(len(w) for w in voiced) / sr + sum(pauses) + EDGE_SECS
        if total > slot and pauses:
            spare = max(0.0, slot - (total - sum(pauses)))
            pauses = [max(MIN_PAUSE_MS / 1000, spare / len(pauses))] * len(pauses)
        pieces = []
        for k, w in enumerate(voiced):
            pieces.append(w)
            if k < len(pauses):
                pieces.append(np.zeros(int(sr * pauses[k]), dtype=np.float32))
        wav = np.concatenate(pieces)
        sf.write(raw / f"{l['key']}.wav", wav, sr)
        done.append(l["key"])
        issues = [f"«{p[:25]}…» {', '.join(t[2]['issues'])}" for p, t in zip(parts, takes) if t[2]["issues"]]
        if issues:
            flagged.append(l["id"])
        rates = "/".join(f"{t[2]['rate']:.1f}" for t in takes)
        print(
            f"  [{i}/{len(todo)}] {l['id']} {len(parts)} oración(es) ritmo {rates} "
            f"voz {min(t[2]['voice'] for t in takes):.3f}  {l['text'][:50]}"
            + (f"\n      ⚠ {' · '.join(issues)}" if issues else ""),
            flush=True,
        )
    print(
        f"Generadas en {time.time() - t0:.0f} s (modelo {spent['modelo']:.0f} s · "
        f"revisión {spent['revisión']:.0f} s)",
        flush=True,
    )

    del model
    torch.cuda.empty_cache()
    process(raw, out, done, update_global=update_global)
    for key in done:
        (raw / f"{key}.wav").unlink(missing_ok=True)
    if not any(raw.iterdir()):
        raw.rmdir()
    orig = orig_dir(out)
    orig.mkdir(parents=True, exist_ok=True)
    for key in done:
        shutil.copyfile(out / f"{key}.wav", orig / f"{key}.wav")
    if a.pace != 0:
        pace(out, done, target_rate, limits=limits, guion_path=guion_path)
    print(f"Listo → {out}")
    if flagged:
        print(f"⚠ Revisar a oído: {', '.join(flagged)}")


if __name__ == "__main__":
    main()
