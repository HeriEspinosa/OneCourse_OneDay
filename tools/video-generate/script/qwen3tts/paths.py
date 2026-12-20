"""Rutas del curso y videos promocionales para los scripts de voz (Python).

Única fuente de rutas: generate.py, pace.py y post.py importan todo desde aquí.
"""
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # tools/video-generate
VOICE = ROOT / "my-voice"
GUION = ROOT / "script" / "guion" / "guion.json"
REF = VOICE / "voz-base.wav"
REAL_VOICE = VOICE / "muestra_voz.mp3"
GLOBAL_EQ = VOICE / "eq-global.json"
ORIG = Path(
    os.environ.get("DEMO_VOICE_ORIG")
    or Path(os.environ.get("LOCALAPPDATA", ".")) / "mcsupport-qwen3tts" / "originales-onecourse-oneday"
)
