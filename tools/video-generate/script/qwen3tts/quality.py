"""Medidas de calidad de una toma de voz, para elegir la mejor entre varias (generate.py).

Salen de la auditoría de las 827 frases del 2026-12-12. Explican por qué la voz sonaba
"ahogada" en algunas partes:
  - final aireado: la última parte de la frase se vuelve soplo (planitud espectral del último
    25 % con voz mucho mayor que la del resto);
  - voz que se apaga: el último 20 % con voz cae varios dB frente a la mediana de la frase;
  - tono fuera de lo normal: la mediana del tono se aleja de la de la referencia (otra voz);
  - signos no respetados: la frase tiene comas, pero la toma no hace ninguna pausa en ellas.
"""
import re

import librosa
import numpy as np

SR = 16000
HOP = 160

MAX_TAIL_BREATH = 2.5    # planitud del final ÷ la del cuerpo
MAX_TAIL_DROP = 7.5      # dB
MAX_F0_DEVIATION = 0.08  # ±8 % frente al tono de la referencia
COMMA_PAUSE_MS = 90      # una pausa en una coma dura al menos esto


def _frames(wav: np.ndarray, sr: int):
    y = librosa.resample(wav, orig_sr=sr, target_sr=SR) if sr != SR else wav
    S = np.abs(librosa.stft(y, n_fft=1024, hop_length=HOP))
    flat = librosa.feature.spectral_flatness(S=S)[0]
    rdb = 20 * np.log10(librosa.feature.rms(S=S, frame_length=1024)[0] + 1e-9)
    f0 = librosa.yin(y, fmin=65, fmax=350, sr=SR, frame_length=1024, hop_length=HOP)
    m = min(len(flat), len(rdb), len(f0))
    return flat[:m], rdb[:m], f0[:m]


def measure(wav: np.ndarray, sr: int) -> dict:
    flat, rdb, f0 = _frames(wav, sr)
    voiced = rdb > rdb.max() - 20
    idx = np.where(voiced)[0]
    if len(idx) < 10:
        return dict(tail_breath=99.0, tail_drop=99.0, f0=0.0, pauses=0)
    cut = idx[int(len(idx) * 0.75)]
    pos = np.arange(len(rdb))
    body, tail = voiced & (pos < cut), voiced & (pos >= cut)
    tail_breath = float(np.median(flat[tail]) / max(np.median(flat[body]), 1e-6))
    v = rdb[idx]
    tail_drop = float(np.median(v) - np.median(v[int(len(v) * 0.8):]))
    # Pausas internas: tramos de COMMA_PAUSE_MS o más, 30 dB bajo el pico, entre la primera y la última sílaba.
    quiet = rdb[idx[0]:idx[-1]] < rdb.max() - 30
    pauses, run = 0, 0
    for q in quiet:
        if q:
            run += 1
        else:
            pauses += run * HOP / SR * 1000 >= COMMA_PAUSE_MS
            run = 0
    return dict(
        tail_breath=round(tail_breath, 2),
        tail_drop=round(tail_drop, 2),
        f0=round(float(np.median(f0[voiced])), 1),
        pauses=int(pauses),
    )


def commas(text: str) -> int:
    """Comas, dos puntos y punto y coma dentro de la frase (los signos que piden una pausa)."""
    return len(re.findall(r"[,;:](?=\s)", text))


def problems(m: dict, text: str, ref_f0: float) -> list[str]:
    """Lo que falla en la toma (vacío = toma buena)."""
    out = []
    if m["tail_breath"] > MAX_TAIL_BREATH:
        out.append(f"final aireado {m['tail_breath']}")
    if m["tail_drop"] > MAX_TAIL_DROP:
        out.append(f"se apaga {m['tail_drop']} dB")
    if ref_f0 and abs(m["f0"] / ref_f0 - 1) > MAX_F0_DEVIATION:
        out.append(f"tono {m['f0']} Hz")
    if commas(text) and m["pauses"] < min(commas(text), 1 + commas(text) // 2):
        out.append(f"{m['pauses']} pausas para {commas(text)} signos")
    return out
