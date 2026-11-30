#!/usr/bin/env python3
"""Generate web and app icons from the original logo files in docs/brand/.

Usage: python3 -I scripts/build-brand-assets.py
"""
import pathlib
from collections import deque
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC_ICON = ROOT / "docs/brand/tasty365-icon-original.png"
SRC_LOGO = ROOT / "docs/brand/tasty365-logo-original.png"
WEB = ROOT / "apps/web"
MOBILE = ROOT / "apps/mobile/assets/images"


def coloured_bbox(im: Image.Image, sat=60, margin=0):
    """Bounding box of the artwork: saturated or dark pixels (ignores white tile and grey shadow)."""
    hsv = im.convert("HSV")
    rgb = im.convert("RGB")
    w, h = im.size
    xs, ys = [], []
    hp, rp = hsv.load(), rgb.load()
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            s, v = hp[x, y][1], hp[x, y][2]
            if s > sat or v < 110:
                xs.append(x); ys.append(y)
    return (max(min(xs) - margin, 0), max(min(ys) - margin, 0), min(max(xs) + margin, w), min(max(ys) + margin, h))


def transparent_background(im: Image.Image, threshold=238) -> Image.Image:
    """Make the white background transparent by flood-filling from the edges, so white
    details inside the artwork (the bowl's smile) stay white."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        r, g, b, a = px[x, y]
        if min(r, g, b) < threshold:
            continue
        px[x, y] = (r, g, b, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx]:
                q.append((nx, ny))
    # Soften the cut edge slightly.
    alpha = im.getchannel("A").filter(ImageFilter.GaussianBlur(0.7))
    im.putalpha(alpha)
    return im


def drop_specks(im: Image.Image, min_pixels=400) -> Image.Image:
    """Remove small isolated fragments (e.g. remnants of the original tile's shadow)."""
    alpha = im.getchannel("A")
    w, h = im.size
    a = alpha.load()
    seen = bytearray(w * h)
    keep = Image.new("L", im.size, 0)
    k = keep.load()
    for sy in range(h):
        for sx in range(w):
            if seen[sy * w + sx] or a[sx, sy] < 40:
                continue
            comp, q = [], deque([(sx, sy)])
            seen[sy * w + sx] = 1
            while q:
                x, y = q.popleft()
                comp.append((x, y))
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny * w + nx] and a[nx, ny] >= 40:
                        seen[ny * w + nx] = 1
                        q.append((nx, ny))
            if len(comp) >= min_pixels:
                for x, y in comp:
                    k[x, y] = 255
    # Keep soft edges next to kept areas.
    mask = keep.filter(ImageFilter.MaxFilter(5))
    out = im.copy()
    out.putalpha(Image.composite(alpha, Image.new("L", im.size, 0), mask))
    return out.crop(out.getchannel("A").getbbox())


def square(im: Image.Image, size: int, fill: float, bg=(255, 255, 255, 0)) -> Image.Image:
    """Centre `im` on a square canvas, scaled so its longest side is `fill` of the canvas."""
    canvas = Image.new("RGBA", (size, size), bg)
    scale = size * fill / max(im.size)
    art = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    canvas.alpha_composite(art, ((size - art.width) // 2, (size - art.height) // 2))
    return canvas


def main():
    icon = Image.open(SRC_ICON).convert("RGB")
    mark = drop_specks(transparent_background(icon.crop(coloured_bbox(icon, margin=12))))
    logo = Image.open(SRC_LOGO).convert("RGB")
    # No speck removal here: it would erase the dots on the i's and the full stop.
    full = transparent_background(logo.crop(coloured_bbox(logo, margin=16)))

    (WEB / "public/brand").mkdir(parents=True, exist_ok=True)
    full.thumbnail((1200, 1200), Image.LANCZOS)
    full.save(WEB / "public/brand/logo.png", optimize=True)
    square(mark, 512, 0.96).save(WEB / "public/brand/mark.png", optimize=True)
    # Next.js file conventions: favicon, icon and Apple touch icon.
    square(mark, 512, 0.9).save(WEB / "src/app/icon.png", optimize=True)
    square(mark, 180, 0.84, bg=(255, 255, 255, 255)).convert("RGB").save(WEB / "src/app/apple-icon.png", optimize=True)
    square(mark, 256, 0.96).save(WEB / "src/app/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

    # Mobile: iOS/legacy icon must be a full square with no transparency.
    square(mark, 1024, 0.8, bg=(255, 255, 255, 255)).convert("RGB").save(MOBILE / "icon.png", optimize=True)
    # Android adaptive icon: artwork inside the central safe zone (~66%).
    square(mark, 1024, 0.6).save(MOBILE / "android-icon-foreground.png", optimize=True)
    Image.new("RGB", (1024, 1024), (255, 255, 255)).save(MOBILE / "android-icon-background.png")
    mono = square(mark, 1024, 0.6)
    white = Image.new("RGBA", mono.size, (255, 255, 255, 255))
    white.putalpha(mono.getchannel("A"))
    white.save(MOBILE / "android-icon-monochrome.png", optimize=True)
    square(mark, 600, 1.0).save(MOBILE / "splash-icon.png", optimize=True)
    square(mark, 192, 0.9).save(MOBILE / "favicon.png", optimize=True)
    square(mark, 256, 0.96).save(MOBILE / "mark.png", optimize=True)
    app_logo = full.copy()
    app_logo.thumbnail((800, 800), Image.LANCZOS)
    app_logo.save(MOBILE / "logo.png", optimize=True)

    # Wordmark: the logo's "Tasty365" lettering for headers. Proportions are relative to
    # the 1200 px-wide logo above; the bowl's swoosh and leaf overlapping the top are erased.
    k = full.width / 1200
    word = full.crop((0, round(440 * k), full.width, round(742 * k)))
    draw = ImageDraw.Draw(word)
    draw.rectangle((round(300 * k), 0, round(745 * k), round(56 * k)), fill=(0, 0, 0, 0))  # swoosh (stops before the "3")
    draw.rectangle((round(745 * k), 0, round(1000 * k), round(38 * k)), fill=(0, 0, 0, 0))  # leaf tip, above the "3"
    draw.rectangle((round(575 * k), 0, round(745 * k), round(80 * k)), fill=(0, 0, 0, 0))  # swoosh tail, above the "y"
    word = word.crop(word.getbbox())
    for path, height in ((WEB / "public/brand/wordmark.png", 96), (MOBILE / "wordmark.png", 144)):
        word.resize((round(word.width * height / word.height), height), Image.LANCZOS).save(path, optimize=True)
    # Header logo: the exact logo artwork (bowl above the lettering) without the tagline,
    # which would be unreadably small at header size.
    head = full.crop((0, 0, full.width, round(742 * k)))
    head = head.crop(head.getbbox())
    head.resize((round(head.width * 128 / head.height), 128), Image.LANCZOS).save(WEB / "public/brand/logo-header.png", optimize=True)
    head.resize((round(head.width * 192 / head.height), 192), Image.LANCZOS).save(MOBILE / "logo-header.png", optimize=True)
    print("logo", full.size, "mark", mark.size)


if __name__ == "__main__":
    main()
