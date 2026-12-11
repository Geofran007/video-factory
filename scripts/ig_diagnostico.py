"""Diagnóstico de subidas a Instagram: crea contenedores de Reel con varias variantes y NO los publica.

    python scripts/ig_diagnostico.py --carpeta descargas [--max 3]

Un contenedor sin publicar caduca solo a las 24 h. Nunca imprime el token.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
sys.path.insert(0, str(ROOT / "scripts"))
from publish_queue import meta_caption  # noqa: E402
from video_factory.publishers import meta  # noqa: E402


def state(pub, cid: str, wait: int = 150) -> str:
    for _ in range(wait // 10):
        d = requests.get(f"{meta.GRAPH}/{cid}", params={"fields": "status_code,status", "access_token": pub.token}, timeout=30).json()
        if d.get("status_code") != "IN_PROGRESS":
            break
        time.sleep(10)
    return f"{d.get('status_code')} {str(d.get('status', d.get('error', {}).get('message', '')))[:160]}"


def resumable(pub, video: Path, caption: str) -> str:
    c = requests.post(f"{meta.GRAPH}/{pub.ig_id}/media", data={"media_type": "REELS", "upload_type": "resumable",
                      "caption": caption, "access_token": pub.token}, timeout=60).json()
    if "id" not in c:
        return f"sin contenedor: {str(c.get('error', {}).get('message'))[:160]}"
    body = video.read_bytes()
    r = requests.post(c["uri"], data=body, timeout=900, headers={"Authorization": f"OAuth {pub.token}", "offset": "0",
                      "file_size": str(len(body)), "Content-Type": "application/octet-stream"})
    return f"subida {r.status_code} {r.text[:110] if r.status_code >= 400 else 'ok'} | contenedor {state(pub, c['id'])}"


def by_url(pub, url: str, caption: str) -> str:
    c = requests.post(f"{meta.GRAPH}/{pub.ig_id}/media", data={"media_type": "REELS", "video_url": url, "caption": caption,
                      "access_token": pub.token}, timeout=60).json()
    return state(pub, c["id"], 300) if "id" in c else f"sin contenedor: {str(c.get('error', {}).get('message'))[:160]}"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--carpeta", required=True)
    ap.add_argument("--max", type=int, default=3)
    a = ap.parse_args()
    pub, n = meta.MetaPublisher("es"), 0
    fb = {}
    for f in (ROOT / "contenidos/publicados/es").glob("*.meta.json"):
        d = json.loads(f.read_text(encoding="utf-8"))
        fb[d.get("title")] = d.get("facebook_video_id")
    for md in sorted(Path(a.carpeta).rglob("metadata.json")):
        d = json.loads(md.read_text(encoding="utf-8"))
        if d["language"] != "es" or d.get("format", "short") != "short" or n >= a.max:
            continue
        n += 1
        v, cap = md.parent / "video.mp4", meta_caption(md.parent)
        print(f"== {d['title']} · {v.stat().st_size / 1e6:.1f} MB", flush=True)
        for k in (1, 2, 3):
            print(f"  igual que hoy #{k}: {resumable(pub, v, cap)}", flush=True)
        print(f"  sin descripción: {resumable(pub, v, '')}", flush=True)
        a128, full = md.parent / "a128.mp4", md.parent / "full.mp4"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", v, "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", a128], check=True)
        print(f"  audio 128k: {resumable(pub, a128, cap)}", flush=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", v, "-c:v", "libx264", "-preset", "veryfast", "-b:v", "5M", "-g", "60",
                        "-c:a", "aac", "-b:a", "128k", "-map_metadata", "-1", "-movflags", "+faststart", full], check=True)
        print(f"  recodificado: {resumable(pub, full, cap)}", flush=True)
        vid = fb.get(d["title"])
        if vid:
            s = requests.get(f"{meta.GRAPH}/{vid}", params={"fields": "source", "access_token": pub.token}, timeout=30).json()
            print(f"  desde Facebook: {by_url(pub, s['source'], cap) if s.get('source') else 'sin source: ' + str(s.get('error', {}).get('message', ''))[:120]}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
