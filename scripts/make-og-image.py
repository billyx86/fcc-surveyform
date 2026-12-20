#!/usr/bin/env python3
"""Generate the 1200x630 Open Graph / Twitter preview card (og-image.png).

Self-contained Python 3 + Pillow generator (#22). Output is deterministic for
the same inputs and fonts.

Usage:
    python3 scripts/make-og-image.py
    python3 scripts/make-og-image.py --out /tmp/og-preview.png
"""

from __future__ import annotations

import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

WIDTH = 1200
HEIGHT = 630

# Palette aligned with styles.css and favicon.svg
BG_PAGE = "#0D0D0D"       # styles.css body background
BG_CARD = "#1A1A1A"       # elevated dark surface
BG_INPUT = "#0D0D0D"      # styles.css input background
BORDER_PANEL = "#696969"  # styles.css form panel colour
GRID_LINE = "#262626"
TEXT_PRIMARY = "#F5F6F7"  # styles.css body text
TEXT_MUTED = "#D1D5DB"
TEXT_PLACEHOLDER = "#9CA3AF"
BTN_FILL = "#BFDBFE"      # styles.css submit button background
BTN_TEXT = "#1739C1"      # styles.css submit button text
ACCENT_FOCUS = "#A5F3FC"  # styles.css :focus-visible outline
ACCENT_AMBER = "#FBBF24"  # favicon.svg accent
ACCENT_BLUE = "#3B82F6"

WORDMARK = "Basic Survey"
TAGLINE = "freeCodeCamp Certification Project · Demo"

DEFAULT_OUT = Path(__file__).resolve().parent.parent / "og-image.png"

BOLD_FONT_CANDIDATES = (
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
    "/System/Library/Fonts/Supplemental/Verdana Bold.ttf",
    "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
    "C:/Windows/Fonts/verdanab.ttf",
    "C:/Windows/Fonts/arialbd.ttf",
)

REGULAR_FONT_CANDIDATES = (
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
    "/System/Library/Fonts/Supplemental/Verdana.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "C:/Windows/Fonts/verdana.ttf",
    "C:/Windows/Fonts/arial.ttf",
)


def load_font(candidates: tuple[str, ...], size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """Return the first available TrueType font in deterministic order."""
    for font_path in candidates:
        if Path(font_path).is_file():
            return ImageFont.truetype(font_path, size=size)
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def render_og_image() -> Image.Image:
    """Render the 1200x630 share card deterministically."""
    image = Image.new("RGB", (WIDTH, HEIGHT), BG_PAGE)
    draw = ImageDraw.Draw(image)

    # Top two-tone accent bar
    draw.rectangle([0, 0, WIDTH // 2, 10], fill=ACCENT_AMBER)
    draw.rectangle([WIDTH // 2, 0, WIDTH, 10], fill=ACCENT_BLUE)

    # Main elevated card container
    draw.rounded_rectangle(
        [72, 74, WIDTH - 72, HEIGHT - 74],
        radius=28,
        fill=BG_CARD,
        outline=BORDER_PANEL,
        width=2,
    )

    # Accent pills above the wordmark
    draw.rounded_rectangle([128, 128, 212, 140], radius=6, fill=ACCENT_AMBER)
    draw.rounded_rectangle([226, 128, 338, 140], radius=6, fill=ACCENT_FOCUS)

    # Wordmark and tagline
    title_font = load_font(BOLD_FONT_CANDIDATES, 68)
    tagline_font = load_font(REGULAR_FONT_CANDIDATES, 24)
    button_font = load_font(BOLD_FONT_CANDIDATES, 22)

    draw.text((128, 162), WORDMARK, fill=TEXT_PRIMARY, font=title_font)
    draw.text((128, 250), TAGLINE, fill=TEXT_MUTED, font=tagline_font)

    # Stylised form field previews (matching styles.css dark inputs + focus ring)
    # Field 1: focused input with WCAG 1.4.11 #A5F3FC outline
    draw.rounded_rectangle(
        [124, 314, 656, 366],
        radius=10,
        fill=BG_INPUT,
        outline=ACCENT_FOCUS,
        width=3,
    )
    draw.rounded_rectangle([146, 335, 344, 345], radius=5, fill=TEXT_PLACEHOLDER)

    # Field 2: standard input
    draw.rounded_rectangle(
        [128, 386, 652, 434],
        radius=8,
        fill=BG_INPUT,
        outline=BORDER_PANEL,
        width=2,
    )
    draw.rounded_rectangle([146, 405, 412, 415], radius=5, fill=BORDER_PANEL)

    # Submit button matching styles.css (#BFDBFE fill, #1739C1 text)
    btn_box = [128, 460, 304, 510]
    draw.rounded_rectangle(
        btn_box,
        radius=8,
        fill=BTN_FILL,
        outline=BG_PAGE,
        width=2,
    )
    btn_label = "Submit"
    bbox = draw.textbbox((0, 0), btn_label, font=button_font)
    label_w = bbox[2] - bbox[0]
    label_h = bbox[3] - bbox[1]
    btn_x = btn_box[0] + (btn_box[2] - btn_box[0] - label_w) // 2
    btn_y = btn_box[1] + (btn_box[3] - btn_box[1] - label_h) // 2 - bbox[1]
    draw.text((btn_x, btn_y), btn_label, fill=BTN_TEXT, font=button_font)

    # Right-hand survey results bar-chart motif
    panel = [716, 132, 1072, 498]
    draw.rounded_rectangle(
        panel,
        radius=20,
        fill=BG_INPUT,
        outline=BORDER_PANEL,
        width=2,
    )

    chart_left = panel[0] + 38
    chart_right = panel[2] - 38
    baseline_y = panel[3] - 44

    # Subtle horizontal grid lines
    for step in range(1, 4):
        gy = baseline_y - step * 72
        draw.line([(chart_left, gy), (chart_right, gy)], fill=GRID_LINE, width=2)

    # Chart baseline
    draw.line([(chart_left, baseline_y), (chart_right, baseline_y)], fill=BORDER_PANEL, width=3)

    # Four bars using the repo's accent palette
    bars = [
        (134, ACCENT_AMBER),
        (220, ACCENT_BLUE),
        (178, ACCENT_FOCUS),
        (262, BTN_FILL),
    ]
    bar_width = 48
    gap = 24
    start_x = chart_left + 12

    for idx, (bar_height, color) in enumerate(bars):
        x0 = start_x + idx * (bar_width + gap)
        x1 = x0 + bar_width
        y0 = baseline_y - bar_height
        draw.rounded_rectangle([x0, y0, x1, baseline_y - 2], radius=8, fill=color)

    return image


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Render the 1200x630 Open Graph / Twitter share card PNG."
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=DEFAULT_OUT,
        help="Output PNG path (default: og-image.png).",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    out_path: Path = args.out
    out_path.parent.mkdir(parents=True, exist_ok=True)
    image = render_og_image()
    image.save(out_path, format="PNG", optimize=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
