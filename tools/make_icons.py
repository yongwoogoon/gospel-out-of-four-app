"""홈 화면 아이콘을 만든다. 네 줄기(네 복음서)가 한 줄기로 모이는 모양.
실행: python tools/make_icons.py   (Pillow가 필요하다)"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / 'pages/icons'
BG, INK = (154, 43, 28), (250, 248, 243)      # css의 --jesus, --bg
N = 2048                                      # 크게 그려서 줄인다


def draw(scale):
    """scale: 그림이 차지하는 크기. 안드로이드의 둥근 틀(maskable)에는 작게 그린다."""
    im = Image.new('RGB', (N, N), BG)
    d = ImageDraw.Draw(im)
    P = lambda x, y: ((.5 + (x - .5) * scale) * N, (.5 + (y - .5) * scale) * N)
    r = .033 * scale * N

    def stroke(pts):
        for x, y in pts:
            d.ellipse((x - r, y - r, x + r, y + r), fill=INK)

    T = [i / 1500 for i in range(1501)]
    for x0 in (.14, .38, .62, .86):
        a, b, c, e = (x0, .14), (x0, .46), (.5, .40), (.5, .70)
        stroke([P(*((1-t)**3*a[k] + 3*(1-t)**2*t*b[k] + 3*(1-t)*t*t*c[k] + t**3*e[k] for k in (0, 1))) for t in T])
    stroke([P(.5, .70 + .17 * t) for t in T])
    return im


OUT.mkdir(parents=True, exist_ok=True)
full, safe = draw(.86), draw(.66)
for name, im, size in [('icon-512.png', full, 512), ('icon-192.png', full, 192), ('apple-touch-icon.png', full, 180),
                       ('favicon-48.png', full, 48), ('maskable-512.png', safe, 512)]:
    im.resize((size, size), Image.LANCZOS).save(OUT / name, optimize=True)
    print(name, (OUT / name).stat().st_size)
