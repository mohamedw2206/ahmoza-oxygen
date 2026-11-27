#!/usr/bin/env python3
"""Build the self-contained index.html from template.html by inlining
the images in assets/ as base64 data URIs.

Usage: python3 build.py
Output: index.html (single file, deployable to any static host / Vercel).
To change the WhatsApp number, edit WHATSAPP_NUMBER in template.html
and re-run this script.
"""
import base64
import pathlib

ROOT = pathlib.Path(__file__).parent
ASSETS = {
    "assets/hero.webp": ROOT / "assets" / "hero.webp",
    "assets/can-5l.webp": ROOT / "assets" / "can-5l.webp",
    "assets/can-10l.webp": ROOT / "assets" / "can-10l.webp",
    "assets/athlete.webp": ROOT / "assets" / "athlete.webp",
}


def main() -> None:
    html = (ROOT / "template.html").read_text(encoding="utf-8")
    for ref, path in ASSETS.items():
        data = base64.b64encode(path.read_bytes()).decode("ascii")
        uri = f"data:image/webp;base64,{data}"
        assert ref in html, f"reference {ref} not found in template.html"
        html = html.replace(ref, uri)
        print(f"inlined {ref} ({path.stat().st_size} bytes)")
    out = ROOT / "index.html"
    out.write_text(html, encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
