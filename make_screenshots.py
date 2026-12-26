#!/usr/bin/env python3
"""Render the four entry screenshots for Candy Island.

No headless browser is available in this environment, so the scenes are
drawn with PIL mirroring the game's own canvas art style and HUD layout
(the game itself poses the same scenes via ?shot=start|play|map|end).
Each shot is composed at 2x and downscaled to 1280x720: big subjects,
saturated colour, gameplay readable at thumbnail size.
Iteration 2: rainbow gems (3/5 in play/map, 5/5 at the end), Rainbow Falls
on the map, the southern road loop, rainbow cart trail, golden-afternoon
tint in the play shot, fireflies at the sunset finale.
Iteration 3: the tenth landmark, the Candy Ferris Wheel (wheel icon + label
on the map), candy hot-air balloons drifting through the start / play / end
shots, district tints + tree dots + compass on the map, drifting petals.
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFont

SS = 2
W, H = 1280, 720
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "screenshots")
random.seed(20261224)
CANDY = ["#ff5fa2", "#ffd54f", "#4fc3f7", "#81c784", "#ba68c8", "#ff8a65"]


def font(size):
    return ImageFont.truetype(FONT, int(size * SS))


def S(v):
    return v * SS


def box(x, y, w, h):
    return [S(x), S(y), S(x + w), S(y + h)]


def ell(d, x, y, rx, ry, fill, outline=None, width=1):
    d.ellipse([S(x - rx), S(y - ry), S(x + rx), S(y + ry)], fill=fill,
              outline=outline, width=int(width * SS))


def circ(d, x, y, r, fill, outline=None, width=1):
    ell(d, x, y, r, r, fill, outline, width)


def rr(d, x, y, w, h, r, fill, outline=None, width=1):
    d.rounded_rectangle(box(x, y, w, h), radius=S(r), fill=fill,
                        outline=outline, width=int(width * SS))


def line(d, pts, fill, width):
    d.line([(S(x), S(y)) for x, y in pts], fill=fill, width=int(width * SS), joint="curve")


def poly(d, pts, fill, outline=None, width=1):
    d.polygon([(S(x), S(y)) for x, y in pts], fill=fill, outline=outline, width=int(width * SS))


def text(d, x, y, s, size, fill="#ffffff", anchor="mm", stroke=0, stroke_fill="#c2185b"):
    d.text((S(x), S(y)), s, font=font(size), fill=fill, anchor=anchor,
           stroke_width=int(stroke * SS), stroke_fill=stroke_fill)


def pill(d, x, y, s, size, bg, fg="#ffffff"):
    f = font(size)
    tw = d.textlength(s, font=f) / SS
    w = tw + size * 1.15
    rr(d, x - w / 2, y - size * 0.88, w, size * 1.76, size * 0.88, bg)
    text(d, x, y + 1, s, size, fg)
    return w


def star(d, x, y, r, fill="#ffd54f", rot=0):
    pts = []
    for i in range(10):
        rad = r * 0.48 if i % 2 else r
        a = rot + i * math.pi / 5 - math.pi / 2
        pts.append((x + math.cos(a) * rad, y + math.sin(a) * rad))
    poly(d, pts, fill, outline="#b26a00", width=max(1.5, r * 0.09))


RAINBOW = ["#ef5350", "#ff9800", "#ffd54f", "#43a047", "#29b6f6", "#8e24aa"]
GEM_COLORS = ["#ef5350", "#ff9800", "#ffd54f", "#43a047", "#8e24aa"]


def gem(d, x, y, r, color):
    """Faceted rainbow gem, mirroring render.js gemShape."""
    poly(d, [(x, y - r), (x + r * 0.78, y - r * 0.25), (x, y + r),
             (x - r * 0.78, y - r * 0.25)], color, outline="#ffffff",
         width=max(2, r * 0.13))
    poly(d, [(x - r * 0.78, y - r * 0.25), (x + r * 0.78, y - r * 0.25),
             (x, y - r)], "#ffffff4d")
    line(d, [(x - r * 0.78, y - r * 0.25), (x + r * 0.78, y - r * 0.25)],
         "#ffffffb3", max(1.5, r * 0.08))
    line(d, [(x, y - r), (x, y + r)], "#ffffffb3", max(1.5, r * 0.08))
    circ(d, x - r * 0.3, y - r * 0.52, r * 0.16, "#ffffff")


def rainbow_arc(d, cx, cy, r, width=24, alpha="d9"):
    for i, c in enumerate(RAINBOW):
        rr_ = r - i * (width + 2)
        d.arc([S(cx - rr_), S(cy - rr_), S(cx + rr_), S(cy + rr_)],
              start=182, end=358, fill=c + alpha, width=int(width * SS))


def rainbow_trail(d, x, y, n=16, step=26):
    """Cart rainbow trail streaming left from (x, y)."""
    for i in range(n):
        r = 17 - i * 0.75
        cx, cy = x - i * step, y + math.sin(i * 0.9) * 13 + i * 1.6
        circ(d, cx, cy, r, RAINBOW[i % len(RAINBOW)] + "cc")
        circ(d, cx - r * 0.3, cy - r * 0.3, r * 0.38, "#ffffff8c")


def gem_row(d, cx, cy, r=24, gap=74):
    for i, c in enumerate(GEM_COLORS):
        gem(d, cx + (i - 2) * gap, cy + (6 if i % 2 else -4), r, c)


def finish(img, name):
    img = img.resize((W, H), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    img.save(path, optimize=True)
    if os.path.getsize(path) > 256 * 1024:
        img.quantize(colors=256).save(path, optimize=True)
    print(name, os.path.getsize(path), "bytes")


def grass(d, base="#7ed957", dark="#6fce4b"):
    d.rectangle([0, 0, S(W), S(H)], fill=base)
    for x in range(-H, W, 230):
        poly(d, [(x, 0), (x + 115, 0), (x + 115 + H, H), (x + H, H)], dark)
    for _ in range(240):
        x, y = random.uniform(0, W), random.uniform(0, H)
        c = random.choice(["#ffffff", "#fff59d", "#f8bbd0", "#ff9ecb"])
        circ(d, x, y, random.uniform(3, 6), c)
        circ(d, x, y, 1.8, "#fff9c4")


def road(d, pts, w=74):
    line(d, pts, "#e8c98f", w + 18)
    line(d, pts, "#fff3d6", w)
    # pink dashed centre line
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        length = math.hypot(bx - ax, by - ay)
        steps = int(length // 52)
        for i in range(steps):
            t0, t1 = i / max(steps, 1), (i + 0.45) / max(steps, 1)
            line(d, [(ax + (bx - ax) * t0, ay + (by - ay) * t0),
                     (ax + (bx - ax) * t1, ay + (by - ay) * t1)], "#ff9ecb", 7)


def tree(d, x, y, r, color):
    ell(d, x + 7, y + r * 0.95, r * 0.9, r * 0.28, "#4da75f")
    line(d, [(x, y + r * 0.95), (x, y)], "#ffffff", 13)
    for i in range(4):
        yy = y + r * 0.9 - i * r * 0.24
        line(d, [(x - 6, yy), (x + 6, yy - r * 0.13)], "#ef5350", 9)
    circ(d, x, y - r * 0.35, r, color)
    pts = []
    for i in range(60):
        a = i / 60 * 12.6
        rad = a / 12.6 * r * 0.8
        pts.append((x + math.cos(a) * rad, y - r * 0.35 + math.sin(a) * rad))
    line(d, pts, "#ffffff", 7)


def house(d, x, y, color, s=1.0):
    w, h = 132 * s, 104 * s
    ell(d, x + 8, y + h * 0.55, w * 0.58, 18 * s, "#4da75f")
    rr(d, x - w / 2, y - h / 2, w, h, 26 * s, "#fff8f0")
    poly(d, [(x - w / 2 - 16 * s, y - h / 2 + 14 * s), (x, y - h - 44 * s),
             (x + w / 2 + 16 * s, y - h / 2 + 14 * s)], color)
    for dx in (-38, 0, 38):
        circ(d, x + dx * s, y - h / 2 - 16 * s, 9 * s, "#ffffff")
    rr(d, x - 19 * s, y + 2 * s, 38 * s, 52 * s, 16 * s, "#8d5a2b")
    for dx in (-38, 38):
        circ(d, x + dx * s, y - 8 * s, 15 * s, "#b3e5fc", outline="#ffffff", width=4)


def castle(d, x, y, s=1.0):
    ell(d, x + 10, y + 128 * s, 215 * s, 32 * s, "#4da75f")
    for dx, h, w in [(-150, 190, 92), (150, 190, 92), (0, 270, 150)]:
        rr(d, x + (dx - w / 2) * s, y + (110 - h) * s, w * s, h * s, 18 * s, "#fff0f6")
        poly(d, [(x + (dx - w / 2 - 14) * s, y + (116 - h) * s),
                 (x + dx * s, y + (28 - h) * s),
                 (x + (dx + w / 2 + 14) * s, y + (116 - h) * s)],
             "#ff5fa2" if dx == 0 else "#ba68c8")
        star(d, x + dx * s, y + (56 - h) * s, 17 * s)
        rr(d, x + (dx - 15) * s, y + (66 - h) * s, 30 * s, 44 * s, 14 * s, "#b3e5fc")
    rr(d, x - 36 * s, y + 34 * s, 72 * s, 80 * s, 32 * s, "#7b1fa2")


def lighthouse(d, x, y, lit=True, s=1.0):
    if lit:
        for sign in (1, -1):
            poly(d, [(x, y - 196 * s), (x + sign * 560 * s, y - 310 * s),
                     (x + sign * 560 * s, y - 70 * s)], "#fff59d")
    ell(d, x + 8, y + 66 * s, 92 * s, 19 * s, "#00000033" if False else "#4da75f")
    for i in range(5):
        w_top, w_bot = (52 - i * 3) * s, (58 - i * 3) * s
        yy = y + (58 - i * 46) * s
        poly(d, [(x - w_bot, yy), (x + w_bot, yy), (x + w_top, yy - 46 * s),
                 (x - w_top, yy - 46 * s)], "#ef5350" if i % 2 == 0 else "#ffffff")
    rr(d, x - 44 * s, y - 218 * s, 88 * s, 52 * s, 12 * s, "#37474f")
    circ(d, x, y - 192 * s, 27 * s, "#fff59d" if lit else "#cfd8dc")
    if lit:
        star(d, x, y - 192 * s, 20 * s)
    poly(d, [(x - 54 * s, y - 214 * s), (x, y - 270 * s), (x + 54 * s, y - 214 * s)], "#ef5350")
    rr(d, x - 17 * s, y + 12 * s, 34 * s, 48 * s, 15 * s, "#5d4037")


def girl(d, x, y, s=1.0, riding=False):
    """Pink-haired heroine, blue eyes, unicorn ornament. y = feet."""
    if not riding:
        line(d, [(x - 6 * s, y - 34 * s), (x - 16 * s, y - 2 * s)], "#ff8fab", 13 * s)
        line(d, [(x + 9 * s, y - 34 * s), (x + 20 * s, y - 2 * s)], "#ff8fab", 13 * s)
        ell(d, x - 11 * s, y - 1 * s, 11 * s, 6 * s, "#c2185b")
        ell(d, x + 25 * s, y - 1 * s, 11 * s, 6 * s, "#c2185b")
    # long pink hair
    poly(d, [(x - 24 * s, y - 104 * s), (x - 38 * s, y - 46 * s),
             (x - 27 * s, y - (30 if riding else 12) * s), (x - 8 * s, y - 52 * s),
             (x + 16 * s, y - 52 * s), (x + 28 * s, y - 70 * s),
             (x + 22 * s, y - 104 * s), (x, y - 124 * s)], "#ff7eb6")
    poly(d, [(x - 15 * s, y - 78 * s), (x + 17 * s, y - 78 * s),
             (x + 27 * s, y - 34 * s), (x - 25 * s, y - 34 * s)], "#ff5fa2")
    ell(d, x + 1 * s, y - 34 * s, 26 * s, 8 * s, "#ffffff")
    star(d, x + 1 * s, y - 58 * s, 11 * s)
    line(d, [(x + 13 * s, y - 72 * s),
             (x + (36 if riding else 28) * s, y - (52 if riding else 42) * s)], "#ffd9c0", 11 * s)
    line(d, [(x - 13 * s, y - 72 * s), (x - 26 * s, y - 46 * s)], "#ffd9c0", 11 * s)
    circ(d, x + 1 * s, y - 96 * s, 24 * s, "#ffd9c0")
    d.pieslice([S(x - 24 * s), S(y - 131 * s), S(x + 26 * s), S(y - 81 * s)],
               start=180, end=360, fill="#ff9ecb")
    ell(d, x - 19 * s, y - 88 * s, 9 * s, 20 * s, "#ff9ecb")
    ell(d, x + 21 * s, y - 88 * s, 9 * s, 20 * s, "#ff9ecb")
    ell(d, x + 10 * s, y - 95 * s, 4.6 * s, 6.4 * s, "#1976d2")
    ell(d, x - 8 * s, y - 95 * s, 4.6 * s, 6.4 * s, "#1976d2")
    circ(d, x + 11.6 * s, y - 97.5 * s, 1.8 * s, "#ffffff")
    circ(d, x - 6.4 * s, y - 97.5 * s, 1.8 * s, "#ffffff")
    ell(d, x + 17 * s, y - 86 * s, 6 * s, 3.6 * s, "#ff8fab")
    ell(d, x - 15 * s, y - 86 * s, 6 * s, 3.6 * s, "#ff8fab")
    d.arc([S(x - 6 * s), S(y - 94 * s), S(x + 8 * s), S(y - 80 * s)],
          start=15, end=165, fill="#c2185b", width=int(3 * s * SS))
    # unicorn ornament
    d.arc([S(x - 23 * s), S(y - 128 * s), S(x + 25 * s), S(y - 80 * s)],
          start=195, end=345, fill="#ffd54f", width=int(6 * s * SS))
    poly(d, [(x - 4 * s, y - 122 * s), (x + 3 * s, y - 150 * s), (x + 9 * s, y - 121 * s)], "#ffd54f")
    poly(d, [(x - 22 * s, y - 116 * s), (x - 31 * s, y - 138 * s), (x - 12 * s, y - 124 * s)], "#ffffff")
    poly(d, [(x + 24 * s, y - 116 * s), (x + 33 * s, y - 138 * s), (x + 14 * s, y - 124 * s)], "#ffffff")
    poly(d, [(x - 21 * s, y - 120 * s), (x - 26 * s, y - 132 * s), (x - 15 * s, y - 123 * s)], "#ff9ecb")
    poly(d, [(x + 23 * s, y - 120 * s), (x + 28 * s, y - 132 * s), (x + 17 * s, y - 123 * s)], "#ff9ecb")


def cart(d, x, y, s=1.0):
    """Unicorn + pink cart facing right; y = ground under wheels."""
    ell(d, x, y + 8 * s, 108 * s, 15 * s, "#4da75f")
    for wx in (-72, -18):
        circ(d, x + wx * s, y - 16 * s, 21 * s, "#7b1fa2")
        circ(d, x + wx * s, y - 16 * s, 9 * s, "#ffd54f")
        for i in range(4):
            a = 0.6 + i * math.pi / 2
            line(d, [(x + wx * s, y - 16 * s),
                     (x + wx * s + math.cos(a) * 18 * s, y - 16 * s + math.sin(a) * 18 * s)],
                 "#ffffff", 4 * s)
    rr(d, x - 104 * s, y - 78 * s, 104 * s, 52 * s, 20 * s, "#ff5fa2")
    rr(d, x - 104 * s, y - 78 * s, 104 * s, 18 * s, 9 * s, "#ff9ecb")
    star(d, x - 52 * s, y - 50 * s, 17 * s)
    line(d, [(x - 4 * s, y - 46 * s), (x + 48 * s, y - 52 * s)], "#b97e35", 7 * s)
    for lx, dx in [(38, 14), (52, -12), (92, -14), (104, 12)]:
        line(d, [(x + lx * s, y - 48 * s), (x + (lx + dx) * s, y - 4 * s)], "#ffffff", 15 * s)
    ell(d, x + 72 * s, y - 66 * s, 46 * s, 29 * s, "#ffffff")
    ell(d, x + 112 * s, y - 92 * s, 24 * s, 34 * s, "#ffffff")
    ell(d, x + 134 * s, y - 112 * s, 27 * s, 19 * s, "#ffffff")
    ell(d, x + 152 * s, y - 104 * s, 12 * s, 9 * s, "#f8bbd0")
    circ(d, x + 130 * s, y - 118 * s, 4.6 * s, "#263238")
    poly(d, [(x + 122 * s, y - 128 * s), (x + 142 * s, y - 166 * s), (x + 136 * s, y - 124 * s)], "#ffd54f")
    for i, c in enumerate(["#ff5fa2", "#ffd54f", "#4fc3f7", "#81c784"]):
        ell(d, x + (96 - i * 7) * s, y - (104 - i * 13) * s, 13 * s, 24 * s, c)
        ell(d, x + (28 - i * 4) * s, y - (76 - i * 12) * s, 11 * s, 22 * s, c)
    rr(d, x + 52 * s, y - 92 * s, 42 * s, 26 * s, 10 * s, "#ba68c8")
    star(d, x + 73 * s, y - 79 * s, 11 * s)


def npc(d, x, y, kind, color, name, s=1.0):
    ell(d, x, y + 6 * s, 34 * s, 10 * s, "#4da75f")
    ell(d, x, y - 34 * s, 30 * s, 36 * s, color)
    ell(d, x, y - 22 * s, 18 * s, 22 * s, "#fff8f0")
    circ(d, x, y - 82 * s, 27 * s, color)
    if kind == "bunny":
        for dx in (-14, 14):
            ell(d, x + dx * s, y - 128 * s, 10 * s, 30 * s, color)
            ell(d, x + dx * s, y - 126 * s, 5 * s, 20 * s, "#ff9ecb")
    elif kind in ("cat", "fox"):
        for dx in (-18, 18):
            poly(d, [(x + (dx - 11) * s, y - 100 * s), (x + dx * s, y - 130 * s),
                     (x + (dx + 11) * s, y - 100 * s)], color)
        if kind == "fox":
            ell(d, x, y - 70 * s, 17 * s, 12 * s, "#ffffff")
    else:
        for dx in (-21, 21):
            circ(d, x + dx * s, y - 102 * s, 13 * s, color)
            circ(d, x + dx * s, y - 102 * s, 7 * s, "#fff0f6")
    circ(d, x - 9 * s, y - 84 * s, 3.6 * s, "#263238")
    circ(d, x + 9 * s, y - 84 * s, 3.6 * s, "#263238")
    ell(d, x, y - 74 * s, 5 * s, 3.6 * s, "#ff8fab")
    pill(d, x, y + 32 * s, name, 21 * s, "#4a145a")


def balloon(d, x, y, s=1.0, colors=("#ff5fa2", "#ffd54f", "#4fc3f7")):
    """Candy hot-air balloon, mirroring render.js drawBalloon."""
    ell(d, x + 54 * s, y + 248 * s, 62 * s, 17 * s, "#00000022")
    circ(d, x, y, 84 * s, colors[0])
    ell(d, x, y, 52 * s, 84 * s, colors[1])
    ell(d, x, y, 24 * s, 84 * s, colors[2])
    ell(d, x - 34 * s, y - 38 * s, 26 * s, 40 * s, "#ffffff59")
    d.ellipse([S(x - 84 * s), S(y - 84 * s), S(x + 84 * s), S(y + 84 * s)],
              outline="#4a145a59", width=int(4 * s * SS))
    star(d, x, y - 6 * s, 24 * s)
    poly(d, [(x - 34 * s, y + 72 * s), (x + 34 * s, y + 72 * s),
             (x + 18 * s, y + 104 * s), (x - 18 * s, y + 104 * s)], colors[0])
    for dx in (-17, 17):
        line(d, [(x + dx * s, y + 100 * s), (x + dx * 1.5 * s, y + 132 * s)],
             "#6d3f16", 5 * s)
    rr(d, x - 30 * s, y + 130 * s, 60 * s, 44 * s, 10 * s, "#b97e35")
    rr(d, x - 30 * s, y + 130 * s, 60 * s, 13 * s, 6 * s, "#8d5a2b")
    star(d, x, y + 154 * s, 11 * s)


def petals(d, n=16, seed=7):
    """Drifting candy petals, mirroring render.js drawPetals."""
    rng = random.Random(seed)
    for _ in range(n):
        x, y = rng.uniform(20, W - 20), rng.uniform(20, H - 20)
        c = rng.choice(["#ff9ecb", "#ffd54f", "#ffffff", "#b3e5fc", "#f8bbd0"])
        ell(d, x, y, rng.uniform(6, 10), rng.uniform(3.5, 5.5), c + "99")


LANDMARKS = [
    ("Marshmallow Village", 820, 1420, "#ff8fab"),
    ("Lollipop Forest", 700, 620, "#43a047"),
    ("Cupcake Castle", 1700, 520, "#ab47bc"),
    ("Candy Cane Gate", 1500, 1180, "#ef5350"),
    ("Candy Ferris Wheel", 1080, 900, "#ff4081"),
    ("Chocolate Bridge", 2050, 1250, "#8d5a2b"),
    ("Jellybean Beach", 2620, 1780, "#ffb300"),
    ("Starlight Harbor", 2750, 1050, "#29b6f6"),
    ("Lighthouse Point", 2880, 430, "#ffd54f"),
    ("Rainbow Falls", 1180, 1820, "#e040fb"),
]
# Gems still hidden in the play/map poses (3 of 5 already found).
GEMS_LEFT = [(2320, 1080, "#ffd54f"), (2500, 1920, "#43a047")]
ROADS = [
    [(820, 1420), (1050, 1320), (1280, 1240), (1500, 1180), (1780, 1210),
     (2050, 1250), (2320, 1220), (2560, 1130), (2750, 1050)],
    [(820, 1420), (760, 1080), (700, 820), (700, 620)],
    [(700, 620), (1050, 540), (1400, 520), (1700, 520)],
    [(1700, 520), (1700, 820), (1580, 1040), (1500, 1180)],
    [(2750, 1050), (2820, 760), (2880, 430)],
    [(2050, 1250), (2280, 1500), (2480, 1660), (2620, 1780)],
    [(820, 1420), (1020, 1660), (1180, 1820), (1500, 1900), (1720, 1800),
     (1937, 1725), (2160, 1640), (2280, 1500)],
]


def island_map(d, x, y, w, player, target, labels=False):
    h = w * 2400 / 3400
    sx = lambda wx: x + wx / 3400 * w
    sy = lambda wy: y + wy / 2400 * h
    rr(d, x - 10, y - 10, w + 20, h + 20, 24, "#35b6e8", outline="#ffffff", width=3.5)
    ell(d, sx(1700), sy(1200), 1620 / 3400 * w, 1100 / 2400 * h, "#ffe3a3")
    ell(d, sx(1700), sy(1200), 1542 / 3400 * w, 1022 / 2400 * h, "#7ed957")
    if labels:
        # District tints + lollipop-tree dots: no meadow reads as empty.
        for tx, ty, tr, tc in [(700, 620, 430, "#43a04740"), (820, 1420, 400, "#ffb7d54d"),
                               (1700, 520, 380, "#ce93d840"), (2620, 1780, 430, "#ffe08280"),
                               (2750, 1050, 330, "#b3e5fc59"), (2880, 430, 300, "#ffd54f40"),
                               (1180, 1820, 360, "#b3e5fc4d"), (1080, 900, 300, "#ff9ecb40")]:
            ell(d, sx(tx), sy(ty), tr / 3400 * w, tr * 0.72 / 2400 * h, tc)
        rng = random.Random(20261226)
        placed = 0
        while placed < 110:
            wx = rng.uniform(330, 3100)
            wy = 300 + rng.uniform(0, 640) if placed < 70 else rng.uniform(260, 2160)
            if placed >= 70:
                wx = rng.uniform(300, 3100)
            dx, dy = (wx - 1700) / 1542, (wy - 1200) / 1022
            if dx * dx + dy * dy > 0.92 or abs(wx - (2050 + math.sin(wy / 330) * 130)) < 130:
                continue
            if math.hypot(wx - 1080, wy - 900) < 260:
                continue
            circ(d, sx(wx), sy(wy), 5.5, rng.choice(CANDY))
            circ(d, sx(wx) - 2, sy(wy) - 2, 2.0, "#ffffffd9")
            placed += 1
    river = [(sx(2050 + math.sin(wy / 330) * 130), sy(wy)) for wy in range(140, 2300, 80)]
    line(d, river, "#8d5a2b", 17 if labels else 7)
    for rd in ROADS:
        line(d, [(sx(a), sy(b)) for a, b in rd], "#fff3d6", 13 if labels else 5.5)
    for rd in ROADS:
        pts = [(sx(a), sy(b)) for a, b in rd]
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            steps = max(1, int(math.hypot(bx - ax, by - ay) // (26 if labels else 13)))
            for i in range(steps):
                t0, t1 = i / steps, (i + 0.45) / steps
                line(d, [(ax + (bx - ax) * t0, ay + (by - ay) * t0),
                         (ax + (bx - ax) * t1, ay + (by - ay) * t1)],
                     "#ff5fa2", 4 if labels else 2)
    for name, lx, ly, color in LANDMARKS:
        if name == "Candy Ferris Wheel" and labels:
            # The wheel itself on the map: pink rim, spokes, candy cabins.
            fx, fy, fr = sx(lx), sy(ly), 30
            d.ellipse([S(fx - fr), S(fy - fr), S(fx + fr), S(fy + fr)],
                      outline="#ff4081", width=int(6 * SS))
            for i in range(4):
                a = 0.5 + i * math.pi / 2
                line(d, [(fx + math.cos(a) * fr, fy + math.sin(a) * fr),
                         (fx - math.cos(a) * fr, fy - math.sin(a) * fr)],
                     "#fffffff2", 3.5)
            for i in range(8):
                a = 0.5 + i * math.pi / 4
                circ(d, fx + math.cos(a) * fr, fy + math.sin(a) * fr, 7.5,
                     CANDY[i % len(CANDY)], outline="#ffffff", width=2.5)
            star(d, fx, fy, 11)
        else:
            circ(d, sx(lx), sy(ly), 15 if labels else 8, color, outline="#ffffff", width=4 if labels else 2.5)
        if labels:
            off = {"Candy Cane Gate": (-120, -16), "Chocolate Bridge": (46, 44),
                   "Starlight Harbor": (6, -40), "Candy Ferris Wheel": (0, -52),
                   "Rainbow Falls": (86, 16)}.get(name, (0, -36))
            pill(d, sx(lx) + off[0], sy(ly) + off[1], name, 24, "#4a145a")
    for gx, gy, gc in GEMS_LEFT:
        gem(d, sx(gx), sy(gy), 19 if labels else 11, gc)
    if labels:
        # Balloon icons where the balloons drift + a compass rose.
        for bx0, by0, c0, c1 in [(1420, 1450, "#ff5fa2", "#ffd54f"),
                                 (2050, 1010, "#ba68c8", "#ff8a65"),
                                 (3020, 620, "#4fc3f7", "#ff5fa2"),
                                 (620, 1980, "#81c784", "#ffd54f")]:
            bx, by = sx(bx0), sy(by0)
            circ(d, bx, by, 17, c0)
            ell(d, bx, by, 9, 17, c1)
            rr(d, bx - 7, by + 20, 14, 11, 3, "#b97e35")
        cxp, cyp = x + w - 58, y + h - 175
        circ(d, cxp, cyp, 42, "#4a145ad9", outline="#ffffff", width=3.5)
        for i in range(4):
            a = i * math.pi / 2 - math.pi / 2
            poly(d, [(cxp + math.cos(a) * 34, cyp + math.sin(a) * 34),
                     (cxp + math.cos(a + 2.2) * 11, cyp + math.sin(a + 2.2) * 11),
                     (cxp + math.cos(a - 2.2) * 11, cyp + math.sin(a - 2.2) * 11)],
                 "#ff4081" if i == 0 else "#ffd54f")
        text(d, cxp, cyp - 50, "N", 24, "#ffffff")
    if target:
        star(d, sx(target[0]), sy(target[1]), 30 if labels else 17)
    circ(d, sx(player[0]), sy(player[1]), 16 if labels else 10, "#ff4081",
         outline="#ffffff", width=5 if labels else 3.5)
    return h


def quest_panel(d, title, goal):
    rr(d, 18, 18, 545, 118, 22, "#4a145a", outline="#ffffff", width=3.5)
    text(d, 42, 52, title, 29, "#ffd54f", anchor="lm")
    text(d, 42, 96, goal, 25, "#ffffff", anchor="lm")


def stats_panel(d, stars_n, gems_n, clock, mode):
    rr(d, W - 438, 18, 420, 74, 22, "#4a145a", outline="#ffffff", width=3.5)
    star(d, W - 398, 55, 21)
    text(d, W - 368, 56, f"{stars_n}", 30, "#ffffff", anchor="lm")
    gem(d, W - 306, 55, 19, "#e040fb")
    text(d, W - 278, 56, f"{gems_n}/5   {clock}", 30, "#ffffff", anchor="lm")
    pill(d, W - 228, 122, mode, 24, "#c2185b")


def controls_strip(d):
    rr(d, 18, H - 66, 560, 50, 22, "#260a36")
    text(d, 38, H - 40, "WASD walk - E ride cart - Shift dash - M map",
         21, "#ffe3f1", anchor="lm")


def confetti(d, n=70):
    for _ in range(n):
        x, y = random.uniform(0, W), random.uniform(0, H)
        star(d, x, y, random.uniform(6, 15), random.choice(CANDY), random.uniform(0, 3))


# ---------- 1: title over Marshmallow Village ----------
def shot_start():
    img = Image.new("RGB", (S(W), S(H)), "#7ed957")
    d = ImageDraw.Draw(img, "RGBA")
    grass(d)
    rainbow_arc(d, 205, 355, 265, width=21, alpha="b3")
    road(d, [(-60, 560), (330, 500), (700, 470), (1050, 420), (1340, 380)])
    road(d, [(330, 500), (300, 250), (340, 60)], w=58)
    house(d, 150, 330, "#ff5fa2", 1.05)
    house(d, 1085, 300, "#4fc3f7", 1.0)
    house(d, 905, 545, "#ba68c8", 0.92)
    castle(d, 1160, 130, 0.52)
    for x, y, r, c in [(70, 150, 52, "#ff5fa2"), (240, 105, 44, "#4fc3f7"),
                       (520, 150, 48, "#ffd54f"), (700, 105, 42, "#81c784"),
                       (90, 560, 46, "#ba68c8"), (1180, 560, 50, "#ff8a65"),
                       (1010, 120, 40, "#ff5fa2")]:
        tree(d, x, y, r, c)
    npc(d, 255, 478, "bunny", "#f8bbd0", "Mayor Mochi", 1.05)
    npc(d, 1015, 452, "bear", "#d7a86e", "Baker Bruno", 0.95)
    # A candy balloon drifts past Cupcake Castle, top-right corner.
    balloon(d, 1178, 92, 0.66)
    petals(d, 14, seed=11)
    # Heroine riding her unicorn cart, big in the middle of the road.
    cart(d, 610, 520, 1.55)
    girl(d, 530, 432, 1.42, riding=True)
    pill(d, 255, 215, "Marshmallow Village", 27, "#4a145a")
    pill(d, 1148, 228, "Cupcake Castle", 22, "#4a145a")
    # Title block.
    text(d, W / 2, 92, "CANDY ISLAND", 92, "#ffffff", stroke=9)
    pill(d, W / 2, 172, "A unicorn-cart open world - 10 landmarks!", 33, "#7b1fa2")
    gem_row(d, W / 2, H - 152, r=25)
    pill(d, W / 2, H - 92, "Press ENTER or click to explore!", 35, "#ff4081")
    pill(d, W / 2, H - 34, "WASD walk - E ride cart - M map - 6 quests + 5 rainbow gems",
         23, "#260a36")
    finish(img, "1-start.png")


# ---------- 2: riding over the Chocolate Bridge, mid-quest ----------
def shot_play():
    img = Image.new("RGB", (S(W), S(H)), "#7ed957")
    d = ImageDraw.Draw(img, "RGBA")
    grass(d)
    # Chocolate river, right of centre.
    river = [(880 + math.sin(y / 150) * 46, y) for y in range(-40, H + 60, 50)]
    line(d, river, "#6d3f16", 190)
    line(d, river, "#8d5a2b", 158)
    line(d, river, "#a9713a", 108)
    for y in range(50, H, 150):
        x = 880 + math.sin(y / 150) * 46
        d.arc([S(x - 44), S(y - 16), S(x + 44), S(y + 22)], start=200, end=340,
              fill="#ffebc8", width=int(8 * SS))
    for y in range(90, H, 120):
        x = 880 + math.sin(y / 150) * 46
        ell(d, x - 26, y, 34, 13, "#c08547")
        ell(d, x + 30, y + 42, 26, 10, "#c08547")
    road(d, [(-60, 470), (330, 445), (640, 425), (1100, 400), (1340, 385)])
    # Waffle bridge deck over the river.
    rr(d, 700, 382, 380, 92, 20, "#e8b06a", outline="#b97e35", width=5)
    for x in range(730, 1080, 48):
        line(d, [(x, 390), (x, 466)], "#b97e35", 5)
    rr(d, 694, 372, 392, 18, 9, "#fff3e0")
    rr(d, 694, 466, 392, 18, 9, "#fff3e0")
    for x, y, r, c in [(90, 180, 54, "#ff5fa2"), (265, 120, 44, "#ffd54f"),
                       (480, 190, 50, "#4fc3f7"), (640, 110, 42, "#81c784"),
                       (1180, 150, 52, "#ba68c8"), (120, 640, 46, "#ff8a65"),
                       (1185, 610, 48, "#ff5fa2")]:
        tree(d, x, y, r, c)
    # Star candies ahead + objective beacon.
    for x, y, r in [(1145, 405, 30), (760, 255, 28)]:
        circ(d, x, y, r + 26, "#ffd54f66")
        star(d, x, y, r)
        circ(d, x - 9, y - 10, 6, "#ffffff")
    # Topaz rainbow gem glittering past the bridge (3/5 found so far).
    circ(d, 1030, 318, 74, "#ffffff8c")
    gem(d, 1030, 318, 42, "#ffb300")
    star(d, 1074, 274, 14, "#ffffff")
    pill(d, 1000, 394, "Rainbow gem!", 22, "#8e24aa")
    d.ellipse([S(1145 - 46), S(405 - 76), S(1145 + 46), S(405 + 16)],
              outline="#ff4081", width=int(7 * SS))
    # Heroine + cart crossing the bridge, rainbow trail streaming behind.
    rainbow_trail(d, 352, 452)
    cart(d, 520, 492, 1.5)
    girl(d, 442, 407, 1.38, riding=True)
    # Objective arrow.
    poly(d, [(720, 285), (668, 262), (682, 285), (668, 308)], "#ff4081",
         outline="#ffffff", width=4)
    pill(d, 695, 332, "42m", 21, "#c2185b")
    pill(d, 882, 205, "Chocolate Bridge", 26, "#4a145a")
    pill(d, 1095, 236, "Starlight Harbor ->", 23, "#4a145a")
    # A candy balloon drifts over the bridge, filling the top-centre sky.
    balloon(d, 690, 126, 0.72, colors=("#ba68c8", "#ff8a65", "#81c784"))
    petals(d, 14, seed=23)
    # Golden-afternoon day-cycle wash over the world (HUD stays crisp).
    d.rectangle([0, 0, S(W), S(H)], fill=(255, 150, 80, 34))
    quest_panel(d, "* Quest 2 - Star candies", "Collect 8 star candies  (5/8)")
    pill(d, 300, 168, "Rainbow gems 3/5 - wake Rainbow Falls!", 23, "#4a145a")
    stats_panel(d, 5, 3, "02:34", "Unicorn cart!")
    controls_strip(d)
    h = island_map(d, W - 318, H - 230, 300, (1980, 1258), (2280, 1450))
    pill(d, W - 168, H - 246, "MAP - M", 20, "#c2185b")
    # Dialogue.
    rr(d, 150, H - 200, 740, 112, 22, "#fff8f0", outline="#ffffff", width=3.5)
    text(d, 188, H - 168, "Captain Miso", 27, "#c2185b", anchor="lm")
    text(d, 188, H - 126, "Cross the bridge - a rainbow gem glitters ahead!",
         26, "#4a145a", anchor="lm")
    finish(img, "2-play.png")


# ---------- 3: full island map ----------
def shot_map():
    img = Image.new("RGB", (S(W), S(H)), "#35b6e8")
    d = ImageDraw.Draw(img, "RGBA")
    for i in range(30):
        x, y = (i * 173) % W, (i * 211) % H
        d.arc([S(x), S(y), S(x + 68), S(y + 26)], start=200, end=340,
              fill="#ffffff88", width=int(5 * SS))
    d.rectangle([0, 0, S(W), S(H)], fill="#260a3655")
    text(d, W / 2, 46, "MAP OF CANDY ISLAND", 46, "#ffffff", stroke=5, stroke_fill="#4a145a")
    island_map(d, 140, 84, 1000, (1500, 1180), (2680, 1120), labels=True)
    pill(d, W / 2, H - 34, "M / Esc to close - star = quest - gem = rainbow gem - pink dot = you",
         24, "#4a145a")
    finish(img, "3-map.png")


# ---------- 4: lighthouse lit at sunset ----------
def shot_end():
    img = Image.new("RGB", (S(W), S(H)), "#7ed957")
    d = ImageDraw.Draw(img, "RGBA")
    grass(d, base="#8fd45e", dark="#7cc44e")
    rainbow_arc(d, 405, 505, 345, width=23, alpha="c4")
    # Sea on the right, sandy shore.
    poly(d, [(1020, -20), (1300, -20), (1300, 740), (1120, 740)], "#35b6e8")
    poly(d, [(985, -20), (1045, -20), (1145, 740), (1085, 740)], "#ffe3a3")
    road(d, [(-60, 560), (300, 520), (620, 500), (900, 470), (1010, 440)])
    for x, y, r, c in [(80, 200, 52, "#ff5fa2"), (250, 130, 44, "#ba68c8"),
                       (470, 190, 48, "#ffd54f"), (120, 640, 46, "#4fc3f7")]:
        tree(d, x, y, r, c)
    lighthouse(d, 905, 512, lit=True, s=1.08)
    # A candy balloon sails over the sea beside the lit lighthouse.
    balloon(d, 1152, 402, 0.8, colors=("#4fc3f7", "#ff5fa2", "#ffd54f"))
    confetti(d, 46)
    npc(d, 735, 545, "bear", "#a5d6a7", "Keeper Coco", 1.05)
    rainbow_trail(d, 262, 508, n=13)
    cart(d, 430, 548, 1.5)
    girl(d, 352, 463, 1.38, riding=True)
    # Sunset wash.
    for i in range(72):
        t = i / 72
        r = int(255 - 60 * t); g = int(112 - 40 * t); b = int(67 + 60 * t)
        d.rectangle([0, S(i * 10), S(W), S(i * 10 + 10)], fill=(r, g, b, 62))
    rr(d, W / 2 - 500, 26, 1000, 168, 24, "#4a145ae6", outline="#ffffff", width=3.5)
    text(d, W / 2, 78, "* THE LIGHTHOUSE SHINES AGAIN! *", 43, "#ffd54f")
    text(d, W / 2, 134, "Every road on Candy Island glows tonight. Thank you, explorer!",
         24, "#ffffff")
    text(d, W / 2, 172, "Quests 6/6  -  Star candies 8  -  Rainbow gems 5/5  -  Time 08:32",
         25, "#ffd9ec")
    # Dusk fireflies + the five awakened gems.
    for i in range(36):
        fx, fy = random.uniform(30, W - 30), random.uniform(220, H - 90)
        circ(d, fx, fy, random.uniform(7, 13), "#fff59d59")
        circ(d, fx, fy, 3.2, "#fff59d")
    gem_row(d, W / 2, H - 104, r=22)
    pill(d, W / 2, H - 42, "Press R to play again - or keep exploring!", 26, "#c2185b")
    finish(img, "4-end.png")


if __name__ == "__main__":
    shot_start()
    shot_play()
    shot_map()
    shot_end()
