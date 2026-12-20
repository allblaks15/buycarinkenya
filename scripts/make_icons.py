"""Generate the web app icons from the logo's shapes (same geometry as I.logo in src/build.js).

    python scripts/make_icons.py

Writes to src/assets/img/:
  icon-maskable-512.png / icon-maskable-192.png  full-bleed navy, mark inside the maskable safe zone (Android)
  icon-512.png / icon-192.png                     full-bleed navy, larger mark (desktop installs, "any" purpose)
  apple-touch-icon.png (180)                      full-bleed for iPhone (iOS rounds the corners itself)
"""
from pathlib import Path
from PIL import Image, ImageDraw

NAVY, WHITE, ORANGE = (14, 42, 58), (255, 255, 255), (224, 86, 26)
OUT = Path(__file__).resolve().parent.parent / 'src' / 'assets' / 'img'
SS = 4  # supersampling for smooth edges

# Logo mark in its 40x40 units: three bars and a stem (stroke 4, round caps) and a dot
LINES = [((13, 11), (27, 11)), ((13, 20), (23, 20)), ((13, 29), (27, 29)), ((13, 11), (13, 29))]
STROKE, DOT = 4, ((29, 20), 3)
BBOX = (11, 9, 32, 31)  # mark bounds including round caps and dot


def icon(size, mark_frac):
    """mark_frac: width of the mark as a fraction of the icon"""
    S = size * SS
    im = Image.new('RGB', (S, S), NAVY)
    d = ImageDraw.Draw(im)
    w = BBOX[2] - BBOX[0]
    k = mark_frac * S / w
    cx, cy = (BBOX[0] + BBOX[2]) / 2, (BBOX[1] + BBOX[3]) / 2
    P = lambda x, y: (S / 2 + (x - cx) * k, S / 2 + (y - cy) * k)
    r = STROKE / 2 * k
    for a, b in LINES:
        (x1, y1), (x2, y2) = P(*a), P(*b)
        d.line([(x1, y1), (x2, y2)], fill=WHITE, width=round(STROKE * k))
        for x, y in ((x1, y1), (x2, y2)):
            d.ellipse([x - r, y - r, x + r, y + r], fill=WHITE)
    (dx, dy), dr = DOT
    x, y = P(dx, dy)
    d.ellipse([x - dr * k, y - dr * k, x + dr * k, y + dr * k], fill=ORANGE)
    return im.resize((size, size), Image.LANCZOS)


if __name__ == '__main__':
    for name, size, frac in [('icon-maskable-512.png', 512, 0.50), ('icon-maskable-192.png', 192, 0.50),
                             ('icon-512.png', 512, 0.58), ('icon-192.png', 192, 0.58),
                             ('apple-touch-icon.png', 180, 0.58)]:
        icon(size, frac).save(OUT / name, optimize=True)
        print('wrote', name)
