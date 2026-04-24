#!/usr/bin/env python3
"""Build an .ass subtitle file from ElevenLabs Scribe word-level timestamps.

Input JSON (from POST /v1/speech-to-text with `timestamps_granularity=word`):
    {
      "text": "...",
      "words": [
        {"text": "Xin", "start": 0.12, "end": 0.38, "type": "word"},
        {"text": " ",   "start": 0.38, "end": 0.42, "type": "spacing"},
        ...
      ]
    }

Output: a karaoke-style .ass where the currently-spoken word is highlighted.
Designed for 1080x1920 vertical video with big, centered Vietnamese caption.

Usage:
    generate_ass.py <stt.json> <out.ass> [--words-per-line 4] [--font "Be Vietnam Pro"]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


ASS_HEADER = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Base,{font},88,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,-1,0,0,0,100,100,0,0,1,6,0,5,80,80,0,163

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""


def fmt_ts(t: float) -> str:
    """Convert seconds -> ASS timestamp H:MM:SS.CS."""
    if t < 0:
        t = 0
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def chunk_words(words: list[dict], per_line: int) -> list[list[dict]]:
    real = [w for w in words if w.get("type", "word") == "word"]
    return [real[i : i + per_line] for i in range(0, len(real), per_line)]


def build_dialogue(line: list[dict], highlight_color: str = "&H0000FFFF&") -> list[str]:
    """One ASS dialogue per word. Highlight active word in yellow, others white."""
    out = []
    line_start = line[0]["start"]
    line_end = line[-1]["end"]
    for active in line:
        parts = []
        for w in line:
            text = w["text"].replace("{", r"\{").replace("}", r"\}")
            if w is active:
                parts.append(r"{\c" + highlight_color + r"\b1}" + text + r"{\r}")
            else:
                parts.append(text)
        body = " ".join(parts)
        out.append(
            f"Dialogue: 0,{fmt_ts(active['start'])},{fmt_ts(active['end'])},"
            f"Base,,0,0,0,,{body}"
        )
        _ = (line_start, line_end)
    return out


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("src", type=Path, help="ElevenLabs STT JSON")
    ap.add_argument("dst", type=Path, help="Output .ass path")
    ap.add_argument("--words-per-line", type=int, default=4)
    ap.add_argument("--font", default="Be Vietnam Pro")
    args = ap.parse_args()

    data = json.loads(args.src.read_text(encoding="utf-8"))
    words = data.get("words") or []
    if not words:
        print("No words in STT payload", file=sys.stderr)
        return 1

    lines = chunk_words(words, args.words_per_line)
    events: list[str] = []
    for line in lines:
        events.extend(build_dialogue(line))

    args.dst.write_text(
        ASS_HEADER.format(font=args.font) + "\n".join(events) + "\n",
        encoding="utf-8",
    )
    print(f"Wrote {args.dst} ({len(events)} events, {len(lines)} lines)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
