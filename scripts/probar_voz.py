"""Narra un guion con la voz elegida y transcribe el resultado, sin generar el video ni publicar nada.

Sirve para descubrir palabras inventadas u omitidas por la voz antes de poner el guion en la cola.

    python scripts/probar_voz.py contenidos/por-revisar/es/mapa.json --voz voz_zueria --salida output/voz
"""

from __future__ import annotations

import argparse
import difflib
import json
import re
import subprocess
import unicodedata
from pathlib import Path


def words(text: str) -> list[str]:
    plain = unicodedata.normalize("NFD", text.lower())
    plain = "".join(c for c in plain if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", plain)


def differences(expected: str, heard: str) -> list[str]:
    a, b = words(expected), words(heard)
    ops = difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes()
    return [f"[{' '.join(a[i1:i2])}] -> [{' '.join(b[j1:j2])}]" for tag, i1, i2, j1, j2 in ops if tag != "equal"]


def load_16k(path: Path):
    """Audio mono a 16 kHz como espera whisper, leído con ffmpeg (sin depender de la versión de PyAV)."""
    import numpy as np

    from video_factory.core.media import binary

    raw = subprocess.run([binary("ffmpeg"), "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("guion", type=Path)
    ap.add_argument("--voz", default="voz_zueria")
    ap.add_argument("--salida", type=Path, default=Path("output/voz"))
    ap.add_argument("--modelos", default="small,medium")
    args = ap.parse_args()

    from faster_whisper import WhisperModel

    from video_factory.audio.narration import build_narration
    from video_factory.audio.tts_provider import create_tts
    from video_factory.core.config import load_config
    from video_factory.core.models import VideoContent

    cfg = load_config()
    content = VideoContent.model_validate_json(args.guion.read_text("utf-8"))
    out = args.salida / content.language / args.guion.stem
    tts = create_tts(cfg.tts, cfg.root, cfg.path("models"))
    result = build_narration(content, tts, voice=args.voz, speed=1.0, audio_cfg=cfg.audio, work_dir=out / "partes")
    expected = " ".join(s.text for s in result.sentences)
    report = {"guion": str(args.guion), "duracion_s": round(result.duration, 1), "texto": expected, "modelos": {}}
    audio = load_16k(result.path)
    for size in args.modelos.split(","):
        model = WhisperModel(size, device="cpu", compute_type="int8")
        segments, _ = model.transcribe(audio, language=content.language, beam_size=5,
                                       condition_on_previous_text=False)
        heard = " ".join(s.text.strip() for s in segments)
        report["modelos"][size] = {"oido": heard, "diferencias": differences(expected, heard)}
    (out / "informe.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), "utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
