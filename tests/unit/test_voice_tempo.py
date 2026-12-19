import json
from types import SimpleNamespace

import pytest

from video_factory.audio import tts_provider
from video_factory.core.interfaces import SynthesisItem


@pytest.mark.parametrize("language,expected", [("es", "atempo=1.1500"), ("en", None)])
def test_tempo_per_language(tmp_path, monkeypatch, language, expected):
    out = tmp_path / "a.wav"
    voice = {"model_dir": "m", "tempo": 1.15, "tempo_en": 1.0}
    tts = tts_provider.ChatterboxTTS({"v": voice}, tmp_path)
    monkeypatch.setattr(tts, "available_voices", lambda: {"v": voice})
    reply = json.dumps([{"out": str(out), "duration": 2.0, "sample_rate": 24000}])
    monkeypatch.setattr(tts_provider.subprocess, "run", lambda *a, **k: SimpleNamespace(returncode=0, stdout=reply, stderr=""))
    filters = []

    def fake_ffmpeg(args):
        filters.append(args[args.index("-af") + 1])
        tmp_path.joinpath("a.tempo.wav").write_bytes(b"x")

    monkeypatch.setattr(tts_provider, "run_ffmpeg", fake_ffmpeg)
    monkeypatch.setattr(tts_provider, "duration_of", lambda p: 1.7)
    tts.synthesize_many([SynthesisItem("hi", out)], voice="v", language=language)
    assert filters == ([expected] if expected else [])


def test_pitch_keeps_duration_and_adds_filter():
    chain = tts_provider.voice_filters({"pitch_semitones": -3, "filter": "highpass=f=70"}, 1.15, 24000)
    assert chain == "asetrate=20182,aresample=48000,atempo=1.3676,highpass=f=70"


def test_voice_without_changes_has_no_filters():
    assert tts_provider.voice_filters({}, 1.0, 24000) is None
