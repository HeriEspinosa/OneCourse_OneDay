"""Posproceso de cada frase generada: bordes, pausas, timbre y volumen.

Ecualiza cada frase hacia la voz real (`muestra_voz.mp3`) usando la curva global guardada en
`eq-global.json` más una corrección propia ponderada por duración.
"""
import json
import sys
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve, firwin2

sys.path.insert(0, str(Path(__file__).parent))
from paths import GLOBAL_EQ, REAL_VOICE  # noqa: E402

FADE_IN_MS = 25
FADE_OUT_MS = 140
PAD_IN_MS = 60      # aire antes de la primera sílaba
PAD_OUT_MS = 220    # cola natural después de la última
TARGET_DB = -20.0   # RMS de los tramos con voz
N_FFT = 2048
EQ_SR = 24000
MAX_BOOST, MAX_CUT = 8.0, -6.0   # dB: límites de la ecualización
FULL_WEIGHT_SECS = 6.0           # con esta voz (o más) la corrección propia pesa completa


def frames_db(wav: np.ndarray, sr: int, ms: int = 10) -> np.ndarray:
    hop = int(sr * ms / 1000)
    n = len(wav) // hop
    return 20 * np.log10(np.sqrt(np.mean(wav[: n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)


def trim(wav: np.ndarray, sr: int) -> np.ndarray:
    """Recorta el silencio de los bordes sin tocar la voz."""
    db = frames_db(wav, sr)
    loud = np.where(db > db.max() - 45)[0]
    if not len(loud):
        return wav
    hop = int(sr * 0.01)
    a = max(0, loud[0] * hop - int(sr * PAD_IN_MS / 1000))
    end = (loud[-1] + 1) * hop
    pad = int(sr * PAD_OUT_MS / 1000)
    out = wav[a:min(len(wav), end + pad)].copy()
    fi = int(sr * FADE_IN_MS / 1000)
    out[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi)) ** 2
    v_end = end - a
    fo = max(int(sr * 0.01), min(int(sr * FADE_OUT_MS / 1000), len(out) - v_end))
    out[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo)) ** 2
    missing = (v_end + pad) - len(out)
    if missing > 0:
        out = np.concatenate([out, np.zeros(missing, dtype=out.dtype)])
    return out


def shorten_pauses(wav: np.ndarray, sr: int, max_gap: float = 0.9, keep: float = 0.6) -> np.ndarray:
    """Acorta pausas internas demasiado largas con un fundido cruzado."""
    db = frames_db(wav, sr)
    quiet = db < db.max() - 40
    hop = int(sr * 0.01)
    out, last, i, n = [], 0, 0, len(quiet)
    xf = int(sr * 0.03)
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) * 0.01 > max_gap and i > 0 and j < n:
                cut_a = i * hop + int(sr * keep / 2)
                cut_b = j * hop - int(sr * keep / 2)
                seg = wav[last:cut_a + xf].copy()
                tail = wav[cut_b - xf:cut_b]
                ramp = np.linspace(1, 0, xf)
                seg[-xf:] = seg[-xf:] * ramp + tail * (1 - ramp)
                out.append(seg)
                last = cut_b
            i = j
        else:
            i += 1
    out.append(wav[last:])
    return np.concatenate(out)


def level(wav: np.ndarray, sr: int) -> np.ndarray:
    db = frames_db(wav, sr, 20)
    voiced = db[db > db.max() - 25]
    if not len(voiced):
        return wav
    rms = np.sqrt(np.mean((10 ** (voiced / 20)) ** 2))
    out = wav * 10 ** ((TARGET_DB - 20 * np.log10(rms)) / 20)
    peak = np.max(np.abs(out))
    return out * (0.9 / peak) if peak > 0.9 else out


# ───────────────────────── ecualización hacia la voz real ─────────────────────────
_FREQS = librosa.fft_frequencies(sr=EQ_SR, n_fft=N_FFT)


def ltas_db(y: np.ndarray) -> tuple[np.ndarray, float]:
    """Espectro promedio (dB) de los tramos con voz y los segundos de voz medidos."""
    S = np.abs(librosa.stft(y, n_fft=N_FFT, hop_length=N_FFT // 4)) ** 2
    e = 10 * np.log10(S.sum(axis=0) + 1e-12)
    on = e > e.max() - 30
    return 10 * np.log10(S[:, on].mean(axis=1) + 1e-12), on.sum() * (N_FFT // 4) / EQ_SR


def _smooth(db: np.ndarray, frac: int = 3) -> np.ndarray:
    """Suavizado por tercios de octava: la curva sigue el timbre, no los armónicos de cada frase."""
    out = db.copy()
    for i, fc in enumerate(_FREQS):
        if fc > 0:
            lo, hi = fc / 2 ** (1 / (2 * frac)), fc * 2 ** (1 / (2 * frac))
            out[i] = db[(_FREQS >= lo) & (_FREQS <= hi)].mean()
    return out


def _shape(diff: np.ndarray) -> np.ndarray:
    """Solo la forma: el nivel en 250–600 Hz queda igual (el volumen lo pone level())."""
    return diff - diff[(_FREQS >= 250) & (_FREQS <= 600)].mean()


def real_voice_curve() -> np.ndarray:
    y, _ = librosa.load(REAL_VOICE, sr=EQ_SR, mono=True)
    return ltas_db(y)[0]


def line_diff(y24: np.ndarray, target: np.ndarray) -> tuple[np.ndarray, float]:
    spec, secs = ltas_db(y24)
    return _shape(_smooth(target - spec)), secs


def global_curve(diffs: list[np.ndarray]) -> np.ndarray:
    return np.median(np.stack(diffs), axis=0)


def save_global(curve: np.ndarray) -> None:
    GLOBAL_EQ.write_text(
        json.dumps({"n_fft": N_FFT, "sr": EQ_SR, "db": [round(float(x), 3) for x in curve]}),
        encoding="utf-8",
    )


def load_global() -> np.ndarray | None:
    if not GLOBAL_EQ.exists():
        return None
    return np.asarray(json.loads(GLOBAL_EQ.read_text(encoding="utf-8"))["db"])


def match_eq(wav: np.ndarray, sr: int, target: np.ndarray, glob: np.ndarray) -> np.ndarray:
    """Aplica la curva global más la corrección propia de la frase (ponderada por su duración)."""
    y24 = wav if sr == EQ_SR else librosa.resample(wav, orig_sr=sr, target_sr=EQ_SR)
    own, secs = line_diff(y24, target)
    w = min(1.0, secs / FULL_WEIGHT_SECS) * 0.7
    diff = np.clip(glob + w * (own - glob), MAX_CUT, MAX_BOOST)
    diff[_FREQS < 70] = diff[np.searchsorted(_FREQS, 70)]
    fir = firwin2(1025, _FREQS / (EQ_SR / 2), 10 ** (diff / 20))
    out = fftconvolve(y24, fir, mode="same").astype(np.float32)
    return out if sr == EQ_SR else librosa.resample(out, orig_sr=EQ_SR, target_sr=sr)


def process(raw_dir: Path, out_dir: Path, keys: list[str], update_global: bool) -> None:
    """Frases crudas → listas para mezclar."""
    out_dir.mkdir(parents=True, exist_ok=True)
    target = real_voice_curve()
    glob = load_global()
    if update_global or glob is None:
        diffs = []
        for k in keys:
            y, _ = librosa.load(raw_dir / f"{k}.wav", sr=EQ_SR, mono=True)
            diffs.append(line_diff(y, target)[0])
        glob = global_curve(diffs)
        save_global(glob)
        print(f"  curva global de {len(diffs)} frases → {GLOBAL_EQ.name}", flush=True)
    for k in keys:
        wav, sr = sf.read(raw_dir / f"{k}.wav", dtype="float32")
        if wav.ndim > 1:
            wav = wav.mean(axis=1)
        y = level(trim(match_eq(shorten_pauses(wav, sr), sr, target, glob), sr), sr)
        sf.write(out_dir / f"{k}.wav", y, sr, subtype="PCM_16")
        (out_dir / f"{k}.json").unlink(missing_ok=True)
        print(f"  lista {k} {len(y) / sr:.1f}s", flush=True)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    ks = sys.argv[3:] or [p.stem for p in sorted(src.glob("*.wav"))]
    process(src, dst, ks, update_global=not sys.argv[3:])
