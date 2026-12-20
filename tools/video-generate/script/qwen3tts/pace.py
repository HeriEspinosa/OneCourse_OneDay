"""Ritmo parejo para la narración: lleva cada frase a la misma velocidad de habla.

Ajuste fino hacia TARGET = 5.8 sílabas/s, estirado máximo 6 % (MIN_TEMPO = 0.94), nunca acelera.
"""
import json
import os
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
from paths import GUION, ORIG  # noqa: E402

FFMPEG = os.environ.get("FFMPEG_PATH") or "ffmpeg"
TARGET = 5.8       # sílabas/s al articular: elegido por el usuario
MIN_TEMPO = 0.94   # alargar más de ~6 % ya se nota (arrastrada, "ahogada")
SKIP_ABOVE = 0.97  # cambios menores de 3 % no valen una pasada más


def syllables(text: str) -> float:
    n = 0.0
    for tok in re.findall(r"\w+", text):
        if tok.isdigit():
            n += 2 * len(tok)
        elif tok.isupper() and len(tok) <= 4:
            n += 1.5 * len(tok)
        else:
            t = unicodedata.normalize("NFD", tok.lower())
            t = "".join(c for c in t if unicodedata.category(c) != "Mn")
            n += len(re.findall(r"[aeiouy]+", t)) or 1
    return n


def speaking_secs(wav: np.ndarray, sr: int) -> float:
    """Tiempo con voz entre la primera y la última sílaba, sin las pausas de 150 ms o más."""
    hop = int(sr * 0.01)
    n = len(wav) // hop
    db = 20 * np.log10(np.sqrt(np.mean(wav[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)
    on = db > db.max() - 35
    idx = np.where(on)[0]
    if not len(idx):
        return len(wav) / sr
    seg = on[idx[0]: idx[-1] + 1]
    pause = run = 0
    for x in seg:
        if x:
            pause += run if run >= 15 else 0
            run = 0
        else:
            run += 1
    return (len(seg) - pause) * 0.01


def orig_dir(out: Path) -> Path:
    """Frases sin ajustar de una carpeta de voz."""
    return ORIG if out.name == "qwen3tts" else ORIG.with_name(f"{ORIG.name}-{out.name}")


def pace(out: Path, keys: list[str] | None = None, target: float = TARGET, src: Path | None = None,
         limits: dict[str, float] | None = None, guion_path: Path | None = None) -> None:
    src = src or orig_dir(out)
    gp = guion_path or GUION
    said = {}
    for v in json.loads(gp.read_text(encoding="utf-8")):
        for l in v["lines"]:
            said.setdefault(l["key"], l["say"])
    for key in keys or sorted(said):
        f = out / f"{key}.wav"
        orig = src / f"{key}.wav"
        base = orig if orig.exists() else f
        if key not in said or not base.exists():
            continue
        wav, sr = sf.read(base, dtype="float32")
        rate = syllables(said[key]) / speaking_secs(wav, sr)
        tempo = max(MIN_TEMPO, min(1.0, target / rate))
        if limits and key in limits:
            tempo = max(tempo, min(1.0, len(wav) / sr * 1000 / limits[key]))
        if tempo > SKIP_ABOVE:
            if base != f:
                sf.write(f, wav, sr, subtype="PCM_16")
                f.with_suffix(".json").unlink(missing_ok=True)
            continue
        tmp = f.with_suffix(".tmp.wav")
        subprocess.run(
            [FFMPEG, "-y", "-loglevel", "error", "-i", str(base), "-af", f"atempo={tempo:.3f}",
             "-c:a", "pcm_s16le", str(tmp)],
            check=True,
        )
        tmp.replace(f)
        f.with_suffix(".json").unlink(missing_ok=True)
        print(f"  ritmo {key} {rate:.1f} → {rate * tempo:.1f} síl/s (×{1 / tempo:.2f})", flush=True)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("keys", nargs="*")
    ap.add_argument("--target", type=float, default=TARGET, help="sílabas por segundo al articular")
    ap.add_argument("--guion", default=str(GUION))
    a = ap.parse_args()
    pace(Path(a.out), a.keys or None, a.target, guion_path=Path(a.guion))
