"""Generate the Mavuno PNG app icons with Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "icons"
OUT.mkdir(exist_ok=True)

SCALE = 4


def lerp(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def make_icon(size, name):
    s = size * SCALE
    img = Image.new("RGB", (s, s), "#0f3d24")
    draw = ImageDraw.Draw(img)
    top = (13, 53, 32)
    bottom = (31, 122, 74)
    for y in range(s):
        draw.line([(0, y), (s, y)], fill=lerp(top, bottom, y / (s - 1)))

    cx = cy = s / 2
    draw.ellipse([cx - 0.315 * s, cy - 0.315 * s, cx + 0.315 * s, cy + 0.315 * s], fill="#fbf6e9")

    # Two green husk leaves, drawn on a separate layer and rotated.
    leaves = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ld = ImageDraw.Draw(leaves)
    leaf_w = 0.25 * s
    leaf_h = 0.10 * s
    ax, ay = cx, cy + 0.17 * s
    left = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(left).ellipse([ax - leaf_w, ay - leaf_h, ax + 0.04 * s, ay + leaf_h], fill="#1f7a4a")
    left = left.rotate(-32, center=(ax, ay), resample=Image.BICUBIC)
    right = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(right).ellipse([ax - 0.04 * s, ay - leaf_h, ax + leaf_w, ay + leaf_h], fill="#1f7a4a")
    right = right.rotate(32, center=(ax, ay), resample=Image.BICUBIC)
    leaves = Image.alpha_composite(leaves, left)
    leaves = Image.alpha_composite(leaves, right)
    img.paste(leaves, (0, 0), leaves)

    draw = ImageDraw.Draw(img)
    # Maize cob.
    cob_w = 0.095 * s
    cob_h = 0.23 * s
    draw.ellipse([cx - cob_w, cy - cob_h, cx + cob_w, cy + cob_h], fill="#e7ad35")
    draw.pieslice([cx - cob_w, cy - cob_h - 0.045 * s, cx + cob_w, cy - cob_h + 0.10 * s], 200, 340, fill="#e7ad35")
    draw.polygon([(cx - cob_w * 0.72, cy + cob_h * 0.82), (cx, cy + cob_h * 1.22), (cx + cob_w * 0.72, cy + cob_h * 0.82)], fill="#e7ad35")

    line = "#7a4b00"
    w = max(2, round(0.012 * s))
    draw.line([(cx, cy - cob_h * 0.92), (cx, cy + cob_h * 1.08)], fill=line, width=w)
    for direction in (-1, 1):
        # Curved side lines to suggest rows of kernels.
        bbox = [cx + direction * 0.0 * s - 0.065 * s, cy - cob_h * 0.72, cx + direction * 0.0 * s + 0.065 * s, cy + cob_h * 0.18]
        if direction == 1:
            bbox = [cx - 0.065 * s, cy - cob_h * 0.72, cx + 0.065 * s, cy + cob_h * 0.18]
            draw.arc(bbox, -70, 70, fill=line, width=w)
        else:
            draw.arc(bbox, 110, 250, fill=line, width=w)
        bbox2 = [cx - 0.055 * s, cy - cob_h * 0.25, cx + 0.055 * s, cy + cob_h * 0.72]
        if direction == 1:
            draw.arc(bbox2, -65, 65, fill=line, width=w)
        else:
            draw.arc(bbox2, 115, 245, fill=line, width=w)

    # A few kernel dots.
    for dx, dy in [(-0.04, -0.11), (0.04, -0.11), (-0.045, -0.02), (0.045, -0.02), (-0.04, 0.07), (0.04, 0.07), (0.0, 0.14)]:
        r = 0.011 * s
        draw.ellipse([cx + dx * s - r, cy + dy * s - r, cx + dx * s + r, cy + dy * s + r], fill="#c88a18")

    final = img.resize((size, size), Image.LANCZOS)
    # A small adaptive palette keeps the icons light on slow mobile connections.
    final = final.quantize(colors=96, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
    final.save(OUT / name, "PNG", optimize=True)


# The artwork sits in the central safe zone, so the 512 icon is also used as maskable.
make_icon(192, "icon-192.png")
make_icon(512, "icon-512.png")
make_icon(180, "apple-touch-icon.png")
print("icons written to", OUT)
