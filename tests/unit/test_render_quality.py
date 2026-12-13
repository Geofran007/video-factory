import json
from pathlib import Path
from types import SimpleNamespace

from video_factory.video.html_renderer import page_query

ROOT = Path(__file__).resolve().parents[2]


def test_page_query_adds_orientation_and_render_scale():
    vertical, horizontal = SimpleNamespace(width=1080, height=1920), SimpleNamespace(width=1920, height=1080)
    assert page_query(vertical, {}) == ""
    assert page_query(vertical, {"render_scale": 1.5}) == "?rs=1.5"
    assert page_query(horizontal, {"render_scale": 1.5}) == "?o=h&rs=1.5"
    assert page_query(horizontal, {"render_scale": 1}) == "?o=h"
    assert page_query(vertical, {"render_scale": 1.5, "detail_3d": 2}) == "?rs=1.5&det=2"
    assert page_query(vertical, {"render_scale": 1.5, "detail_3d": 2, "efectos_3d": True}) == "?rs=1.5&det=2&fx=1"


def test_settings_render_3d_sharper_than_video():
    video = json.loads((ROOT / "config/settings.json").read_text(encoding="utf-8"))["video"]
    assert video["render_scale"] >= 1  # la escena 3D ya no se dibuja más chica que el video
    assert video["detail_3d"] >= 2     # figuras redondas con más caras
    assert video["efectos_3d"] is True  # sombras suaves y superficies lisas
