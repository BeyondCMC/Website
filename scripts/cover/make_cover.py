#!/usr/bin/env python3
"""Make a Leaflet cover: the Beyond CMC tree background with the title in
Source Sans Black, sized to fill the empty space right of the tree.

    python3 scripts/cover/make_cover.py "AI Ready" public/images/blog/ai-ready/cover.jpg
    python3 scripts/cover/make_cover.py "Early Intervention" out.jpg --art ship.png --underline

--art       optional picture blended into the empty space, behind the title
--underline teal line under the title (as on "AI Ready")
--lines N   force the title onto 1 or 2 lines (default: one line, unless
            the letters would get smaller than about an eighth of the height)

Needs only Pillow. Background and font sit next to this script
(Source Sans 3, SIL Open Font License, see OFL.txt).
"""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
W, H = 1200, 675                      # 16:9, good for LinkedIn, Facebook and the site
TEAL = (38, 160, 185)
# The empty space, as fractions of the picture: right of the trunk, below the logo,
# above the teal bar at the bottom. The title block is centred on the dark area
# (CENTER_Y), lower than the middle of the picture.
BOX = (0.20, 0.22, 0.965, 0.93)       # left, top, right, bottom
CENTER_Y = 0.58


def font(size):
    f = ImageFont.truetype(str(HERE / "SourceSans3.ttf"), size)
    f.set_variation_by_name("Black")
    return f


def split(title, n):
    words = title.split()
    if n == 1 or len(words) < 2:
        return [title]
    # two lines, as even as possible
    best = min(range(1, len(words)), key=lambda i: abs(len(" ".join(words[:i])) - len(" ".join(words[i:]))))
    return [" ".join(words[:best]), " ".join(words[best:])]


def fit(lines, bw, bh, draw):
    """Largest size whose lines fit the box. Returns (size, line height)."""
    lo, hi = 10, 400
    while lo < hi:
        mid = (lo + hi + 1) // 2
        f = font(mid)
        widths = [draw.textbbox((0, 0), l, font=f)[2] for l in lines]
        lh = int(mid * 1.02)
        if max(widths) <= bw and lh * len(lines) <= bh:
            lo = mid
        else:
            hi = mid - 1
    return lo, int(lo * 1.02)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("title")
    ap.add_argument("out")
    ap.add_argument("--art")
    ap.add_argument("--underline", action="store_true")
    ap.add_argument("--lines", type=int, choices=[1, 2])
    a = ap.parse_args()

    img = Image.open(HERE / "background.jpg").convert("RGB").resize((W, H), Image.LANCZOS)
    x0, y0, x1, y1 = int(BOX[0] * W), int(BOX[1] * H), int(BOX[2] * W), int(BOX[3] * H)
    bw, bh = x1 - x0, y1 - y0

    if a.art:   # blend a picture softly into the empty space
        art = Image.open(a.art).convert("RGB")
        aw, ah = int(W * 0.80), int(H * 0.85)
        art = art.resize((aw, ah), Image.LANCZOS)
        mask = Image.new("L", (aw, ah), 0)
        ImageDraw.Draw(mask).rectangle((aw * 0.12, ah * 0.12, aw * 0.88, ah * 0.88), fill=190)
        mask = mask.filter(ImageFilter.GaussianBlur(aw * 0.07))
        img.paste(art, (W - aw - int(W * 0.01), int(H * 0.10)), mask)

    draw = ImageDraw.Draw(img)
    gap = int(H * 0.05) if a.underline else 0
    line_h = int(H * 0.012) if a.underline else 0
    tries = [a.lines] if a.lines else [1, 2]
    options = {n: fit(split(a.title, n), bw, bh - gap - line_h, draw) for n in tries}
    if a.lines:
        n = a.lines
    else:   # one line, as on the old covers, unless it gets too small to read in a feed
        n = 1 if options[1][0] >= int(H * 0.12) else 2
    size, lh = options[n]
    lines = split(a.title, n)
    f = font(size)

    # centre the block in the box, using the real ink height of the letters
    asc = draw.textbbox((0, 0), "H", font=f)
    cap_top, cap_h = asc[1], asc[3] - asc[1]
    ink_bottom = draw.textbbox((0, 0), lines[-1], font=f)[3]   # includes descenders (y, p, g)
    text_h = lh * (n - 1) + ink_bottom - cap_top
    block_h = text_h + gap + line_h
    top = int(CENTER_Y * H - block_h / 2)
    top = max(y0, min(top, y1 - block_h)) - cap_top
    widths = [draw.textbbox((0, 0), l, font=f)[2] for l in lines]
    block_w = max(widths)
    left = x0 + (bw - block_w) // 2

    shadow = Image.new("L", (W, H), 0)
    sd = ImageDraw.Draw(shadow)
    for i, l in enumerate(lines):
        sd.text((left + (block_w - widths[i]) // 2 + 3, top + i * lh + 4), l, font=f, fill=150)
    img.paste((0, 0, 0), (0, 0), shadow.filter(ImageFilter.GaussianBlur(6)))
    for i, l in enumerate(lines):
        draw.text((left + (block_w - widths[i]) // 2, top + i * lh), l, font=f, fill="white")

    if a.underline:
        uy = top + cap_top + text_h + int(gap * 0.6)
        # teal line that fades out towards the right, as on the old covers
        bar = Image.new("RGBA", (block_w, line_h), TEAL + (255,))
        fade = Image.linear_gradient("L").rotate(90).resize((block_w, line_h))
        bar.putalpha(fade.point(lambda v: int(40 + (255 - v) * 215 / 255)))
        img.paste(bar, (left, uy), bar)

    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, quality=90)
    print(f"{out} ({W}x{H}, {n} line(s), {size}px)")


if __name__ == "__main__":
    main()
