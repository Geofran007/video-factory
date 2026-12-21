import json
from pathlib import Path
from types import SimpleNamespace

import pytest
from pydantic import ValidationError

from video_factory.audio.narration import SceneSpan
from video_factory.core.models import VideoContent
from video_factory.timeline.timeline_builder import build_timeline

ROOT = Path(__file__).resolve().parents[2]
RUNTIME = ROOT / "templates/runtime"


def _content(**extra):
    scene = {"type": "scene3d", "model3d": "tar_hook", "narration": "Una frase.", "on_screen_text": "Texto"}
    roles = ["hook", "surprise", "closing"]
    return {"topic": "t", "category": "ciencia", "title": "t", "hook": "Una frase.", "description": "d", "hashtags": ["a"],
            "scenes": [{**scene, "id": f"s{i}", "role": r} for i, r in enumerate(roles)], **extra}


def _timeline(content):
    spans = [SceneSpan(s.id, float(i), i + 0.9) for i, s in enumerate(content.scenes)]
    cfg = json.loads((ROOT / "config/settings.json").read_text(encoding="utf-8"))
    narration = SimpleNamespace(scenes=spans, sentences=[], duration=3.5, path=Path("n.wav"))
    return build_timeline(content, narration, video_cfg=cfg["video"], subtitle_cfg=cfg["subtitles"], voice_attribution=None)


def test_look_defaults_to_v1():
    assert _timeline(VideoContent.model_validate(_content())).look == "v1"


def test_look_and_world_reach_the_timeline():
    data = _content(look="v2")
    data["scenes"][0]["world"] = "altura"
    tl = _timeline(VideoContent.model_validate(data))
    assert tl.look == "v2"
    assert tl.scenes[0].scene.world == "altura"


def test_marked_look_v3_is_accepted():
    assert _timeline(VideoContent.model_validate(_content(look="v3"))).look == "v3"


def test_unknown_world_is_rejected():
    data = _content(look="v2")
    data["scenes"][0]["world"] = "marte"
    with pytest.raises(ValidationError):
        VideoContent.model_validate(data)


def test_worlds_exist_in_the_template_and_licence_is_kept():
    js = (RUNTIME / "cine-3d.js").read_text(encoding="utf-8")
    for world in ("galeria", "altura", "desierto", "atardecer", "noir"):
        assert f"    {world}: {{" in js
    assert "MIT License" in (ROOT / "templates/vendor/explainer-video.LICENSE").read_text(encoding="utf-8")
    html = (RUNTIME / "index.html").read_text(encoding="utf-8")
    assert html.index("cine-3d.js") < html.index("galapagos-3d.js") < html.index("engine.js")


def test_cenote_scenes_are_registered_and_scripts_validate():
    js = (RUNTIME / "cenotes-3d.js").read_text(encoding="utf-8")
    for path in ("contenidos/prueba-cenotes-3d.json", "contenidos/prueba-cenotes-en-3d.json"):
        content = VideoContent.model_validate_json((ROOT / path).read_text(encoding="utf-8"))
        assert content.look == "v3"
        for scene in content.scenes:
            assert f"reg('{scene.model3d}'" in js
    assert "cenotes-3d.js" in (RUNTIME / "index.html").read_text(encoding="utf-8")
