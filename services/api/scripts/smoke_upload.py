"""Smoke test: POST a tiny fake audio clip to a running API."""

from __future__ import annotations

import sys
from pathlib import Path

import urllib.request


def main() -> int:
    base = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000").rstrip(
        "/"
    )
    boundary = "----NepalOralBoundary7MA4YWxk"
    audio = b"RIFF....WAVEfmt "  # not a real wav; API only stores bytes
    body = (
        (
            f"--{boundary}\r\n"
            'Content-Disposition: form-data; name="track_id"\r\n\r\n'
            "demo-himalayan\r\n"
            f"--{boundary}\r\n"
            'Content-Disposition: form-data; name="mode"\r\n\r\n'
            "self\r\n"
            f"--{boundary}\r\n"
            'Content-Disposition: form-data; name="license"\r\n\r\n'
            "private\r\n"
            f"--{boundary}\r\n"
            'Content-Disposition: form-data; name="client_clip_id"\r\n\r\n'
            "smoke-client-1\r\n"
            f"--{boundary}\r\n"
            'Content-Disposition: form-data; name="audio"; filename="smoke.m4a"\r\n'
            "Content-Type: audio/m4a\r\n\r\n"
        ).encode()
        + audio
        + f"\r\n--{boundary}--\r\n".encode()
    )
    req = urllib.request.Request(
        f"{base}/v1/clips",
        data=body,
        method="POST",
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=10) as resp:
        print(resp.status, resp.read().decode())
    with urllib.request.urlopen(f"{base}/health", timeout=5) as resp:
        print("health", resp.read().decode())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
