"""Draws the app icon (pixel-art map pin on a grass block) as PNGs. Run: uv run --with pillow tools/make_icons.py"""
from pathlib import Path
from PIL import Image

ART = [
    "................",
    "......kkkk......",
    ".....kyyyyk.....",
    "....kyyyyyyk....",
    "....kyykkyyk....",
    "....kyykkyyk....",
    "....kyyyyyyk....",
    ".....kyyyyk.....",
    "......kyyk......",
    ".......kk.......",
    "................",
    "..rrrr....rrrr..",
    "..rkkr....rkkr..",
    "..rrrrrrrrrrrr..",
    "................",
    "................",
]
COLORS = {"k": (27, 27, 27), "y": (242, 194, 48), "r": (209, 51, 46)}
GRASS = [(93, 155, 63), (103, 168, 71), (85, 143, 57), (111, 178, 77)]


def draw(size: int) -> Image.Image:
    px = 16
    img = Image.new("RGB", (px, px))
    for y in range(px):
        for x in range(px):
            ch = ART[y][x]
            img.putpixel((x, y), COLORS.get(ch, GRASS[(x * 7 + y * 13) % 4]))
    return img.resize((size, size), Image.NEAREST)


out = Path(__file__).resolve().parent.parent / "icons"
out.mkdir(exist_ok=True)
for s in (180, 512):
    draw(s).save(out / f"icon-{s}.png")
    print(f"icons/icon-{s}.png")
