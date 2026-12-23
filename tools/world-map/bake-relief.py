"""월드맵 바탕(위성 사진풍 지형) 굽기.
   python3 tools/world-map/bake-relief.py <타일폴더> <ne_50m_rivers.geojson> <ne_50m_lakes.geojson>
   타일폴더: AWS Terrain Tiles(terrarium) z5의 x-y.png (x 13~31과 0, y 3~18)
     https://s3.amazonaws.com/elevation-tiles-prod/terrarium/5/{x}/{y}.png  출처 표기는 docs/CREDITS.md
   결과: prototype/world-map/relief.webp. 경도 -33.75~191.25, 북위 82~남위 30, 갈 입체도법(북쪽이 덜 늘어남). 세로 좌표 식은 world-map.js의 Y()와 같음."""
import json, os, sys, math
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'prototype', 'world-map')
tiles, rivers, lakes = sys.argv[1:4]
xs = list(range(13, 32)) + [0]; ys = range(3, 19); W, H = len(xs) * 256, len(ys) * 256
z = np.zeros((H, W), np.float32)
for i, x in enumerate(xs):
    for j, y in enumerate(ys):
        a = np.asarray(Image.open(f'{tiles}/{x}-{y}.png').convert('RGB')).astype(np.float32)
        z[j*256:j*256+256, i*256:i*256+256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
def px(lon, lat):
    lat = max(-60, min(84, lat)); n = 32 * 256
    return ((lon + 180) / 360 * n - 13 * 256, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n - 3 * 256)
def blur(a, k):
    im = Image.fromarray(a); return np.asarray(im.resize((W // k, H // k), Image.BOX).resize((W, H), Image.BICUBIC))
# 땅 마스크: 해안선과 같은 자료로 칠해서 어긋나지 않게
L = json.load(open(os.path.join(OUT, 'land.json'))); S = 2; m = Image.new('L', (W * S, H * S)); d = ImageDraw.Draw(m)
polys = []
for r in L['rings']:
    x = y = 0; p = []
    for i in range(0, len(r), 2): x += r[i]; y += r[i+1]; p.append((x / 100, y / 100))
    polys.append(p)
for p in polys:   # 카스피해처럼 안쪽 고리는 반대로 돌기 때문에 구멍으로 뺌
    a = sum(p[i-1][0] * p[i][1] - p[i][0] * p[i-1][1] for i in range(len(p)))
    for off in (0, 360): d.polygon([tuple(c * S for c in px(u + off, v)) for u, v in p], fill=255 if a < 0 else 0)
def lines(path, keep, width, poly=False):
    im = Image.new('L', (W * S, H * S)); g = ImageDraw.Draw(im)
    for f in json.load(open(path))['features']:
        if not keep(f['properties']): continue
        t, c = f['geometry']['type'], f['geometry']['coordinates']
        for ln in ([c] if t == 'LineString' else c if t in ('MultiLineString', 'Polygon') else [q for a in c for q in a]):
            q = [tuple(v * S for v in px(*p[:2])) for p in ln]
            g.polygon(q, fill=255) if poly else g.line(q, fill=255, width=width)
    return np.asarray(im.resize((W, H), Image.BOX)).astype(np.float32) / 255
land = np.asarray(m.resize((W, H), Image.BOX)).astype(np.float32) / 255
riv = lines(rivers, lambda p: p['scalerank'] <= 6, 2); lak = lines(lakes, lambda p: p['scalerank'] <= 3, 0, True)
def shade(h, k):   # 왼쪽 위 빛
    gy, gx = np.gradient(h); gx *= k; gy *= k; n = np.sqrt(gx*gx + gy*gy + 1); return (gx * .58 + gy * .58 + .574) / n / .574 * 1.0
up = np.maximum(z, 0); lowk = np.sign(up) * np.power(up, .82)
s = .60 * shade(lowk, 1 / 95) + .40 * shade(blur(lowk, 4), 1 / 34)
hi = np.clip(up / 5200, 0, 1) ** .62; loc = np.clip((z - blur(z, 24)) / 900, -1, 1)
rng = np.random.default_rng(3); grain = blur(rng.normal(0, 1, (H, W)).astype(np.float32), 2)
def lerp(a, b, t): return a + (b - a) * t[..., None]
A = lambda *c: np.array(c, np.float32)
lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (np.arange(H) + 768) / 8192))))[:, None] * np.ones((1, W), np.float32)
dry = np.clip(1 - np.abs(lat - 27) / 17, 0, 1); lon = (np.arange(W) + 13 * 256) / 8192 * 360 - 180; dry *= np.clip((112 - lon) / 22, 0, 1)[None, :]
base = lerp(np.broadcast_to(A(33, 53, 58), (H, W, 3)), A(63, 69, 70), dry.astype(np.float32)); base = lerp(base, A(92, 103, 108), hi)
g = base * np.clip(.30 + .72 * s, .18, 2.1)[..., None] * (1 + .22 * loc + .035 * grain)[..., None]
dep = np.clip(-z / 6200, 0, 1); sea = lerp(np.broadcast_to(A(18, 39, 53), (H, W, 3)), A(8, 18, 30), dep ** .55) * np.clip(.62 + .38 * shade(z, 1 / 420), .55, 1.5)[..., None]
near = blur(land, 24); sea = sea + (A(12, 27, 34) * (np.clip(near, 0, 1) ** 1.2)[..., None])   # 해안 둘레가 옅게 밝음
g = lerp(g, A(12, 27, 39), np.clip(lak, 0, 1)); g = lerp(g, A(62, 120, 128), riv * .55)
c = lerp(sea, g, land)
# 메르카토르 → 갈 입체도법: 줄마다 옮겨 담음
Y = lambda la: 138.3 * math.tan(math.radians(la) / 2); OW = 4096; OH = round((Y(82) - Y(-30)) / 225 * OW)
src = [px(0, math.degrees(2 * math.atan((Y(82) - (j + .5) * 225 / OW) / 138.3)))[1] - .5 for j in range(OH)]
c = np.asarray(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).resize((OW, H), Image.LANCZOS)).astype(np.float32)
i0 = np.clip(np.floor(src), 0, H - 2).astype(int); f = (np.array(src) - i0)[:, None, None]; c = c[i0] * (1 - f) + c[i0 + 1] * f
im = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)); file = os.path.join(OUT, 'relief.webp'); im.save(file, quality=86, method=6); print(im.size, os.path.getsize(file) // 1024, 'KB')
