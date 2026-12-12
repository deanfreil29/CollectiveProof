#!/usr/bin/env python3
"""Build tab, home-screen, and link-preview images from public/logo.png."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
LOGO = Image.open(ROOT / "public/logo.png").convert("RGBA")

CREAM = (246, 243, 241, 255)  # --color-canvas
BEIGE = (236, 230, 225, 255)  # --color-line, slightly deeper beige
INK = (28, 30, 36, 255)
MUTED = (94, 90, 86, 255)

FONT_BOLD = Path("/System/Library/Fonts/Supplemental/Arial Bold.ttf")
FONT_REG = Path("/System/Library/Fonts/Supplemental/Arial.ttf")


def flatten(im: Image.Image, bg=CREAM) -> Image.Image:
    base = Image.new("RGB", im.size, bg[:3])
    if im.mode == "RGBA":
        base.paste(im, mask=im.getchannel("A"))
    else:
        base.paste(im)
    return base


def mark_on_cream(size: int, *, inset_ratio: float = 0.08) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), CREAM)
    inset = max(1, int(size * inset_ratio))
    logo = LOGO.copy()
    logo.thumbnail((size - 2 * inset, size - 2 * inset), Image.Resampling.LANCZOS)
    x = (size - logo.width) // 2
    y = (size - logo.height) // 2
    canvas.alpha_composite(logo, (x, y))
    return canvas


def save_png(im: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "PNG", optimize=True)


def wrap(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, max_width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=font) <= max_width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def make_og() -> Image.Image:
    width, height = 1200, 630
    img = Image.new("RGB", (width, height), BEIGE[:3])
    draw = ImageDraw.Draw(img)

    card = 380
    icon = mark_on_cream(card, inset_ratio=0.06)
    left = 90
    top = (height - card) // 2
    mask = Image.new("L", (card, card), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, card - 1, card - 1), radius=72, fill=255)
    img.paste(flatten(icon), (left, top), mask)

    title_font = ImageFont.truetype(str(FONT_BOLD), 64)
    sub_font = ImageFont.truetype(str(FONT_REG), 32)
    text_left = left + card + 56
    text_width = width - text_left - 80

    title = "Collective Proof"
    title_box = draw.textbbox((0, 0), title, font=title_font)
    title_h = title_box[3] - title_box[1]
    lines = wrap(draw, "Lower your numbers, one challenge at a time.", sub_font, text_width)
    line_h = 42
    block_h = title_h + 28 + line_h * len(lines)
    y = (height - block_h) // 2
    draw.text((text_left, y), title, font=title_font, fill=INK[:3])
    y += title_h + 28
    for line in lines:
        draw.text((text_left, y), line, font=sub_font, fill=MUTED[:3])
        y += line_h
    return img


def main() -> None:
    icons = ROOT / "public/icons"
    save_png(flatten(mark_on_cream(192)), icons / "icon-192.png")
    save_png(flatten(mark_on_cream(512)), icons / "icon-512.png")
    save_png(flatten(mark_on_cream(192, inset_ratio=0.18)), icons / "icon-maskable-192.png")
    save_png(flatten(mark_on_cream(512, inset_ratio=0.18)), icons / "icon-maskable-512.png")
    save_png(flatten(mark_on_cream(180)), icons / "apple-touch-icon.png")

    save_png(flatten(mark_on_cream(192)), ROOT / "app/icon.png")
    save_png(flatten(mark_on_cream(180)), ROOT / "app/apple-icon.png")

    # Next/Turbopack decodes app/favicon.ico and requires PNG frames in RGBA.
    favicon = flatten(mark_on_cream(64)).convert("RGBA")
    for dest in (ROOT / "app/favicon.ico", ROOT / "public/favicon.ico"):
        favicon.save(dest, format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

    save_png(make_og(), ROOT / "app/opengraph-image.png")
    (ROOT / "app/opengraph-image.alt.txt").write_text(
        "Collective Proof — lower your numbers, one challenge at a time.\n",
        encoding="utf-8",
    )
    print("Wrote tab, Apple, PWA, and Open Graph images.")


if __name__ == "__main__":
    main()
