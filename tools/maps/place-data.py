# 장소 전장의 둘레 건물과 산 높이 굽기. 자료: Overture Maps(대부분 오픈스트리트맵, ODbL), 산 높이 AWS 지형 타일
#   python3 -I tools/maps/place-data.py --bld bld.parquet --lon 126.9769 --lat 37.5725 --out prototype/maps/full/seoul-gwanghwa.json [--rot 도] [--r 700] [--clear x0,z0,x1,z1]… [--dem 반경m] [--kind 이름=벽종류]… [--drop 이름]… [--south 260]
#   서울 자료(동경 126.905~127.12, 북위 37.49~37.585)는 프로젝트 폴더 design/seoul-places/공용/data/bld.parquet. 다른 곳은 같은 폴더 dl.py로 받음
#   결과 좌표: 원점 = 준 경위도, x 동쪽, z 남쪽(m). --rot 는 지도를 위에서 보아 시계 방향으로 돌림(비스듬한 길을 남북으로 세울 때)
#   pip install pyarrow shapely pillow
import argparse, json, math, io, os, urllib.request, pyarrow.parquet as pq, pyarrow.compute as pc
from shapely import wkb, affinity
from shapely.geometry import box
A = argparse.ArgumentParser(); [A.add_argument('--' + k, required=k in ('bld', 'lon', 'lat', 'out'), default=d, type=t) for k, d, t in (('bld', None, str), ('lon', None, float), ('lat', None, float), ('out', None, str), ('rot', 0, float), ('r', 700, float), ('dem', 0, float), ('south', 260, float), ('step', 90, float))]
for k in ('clear', 'kind', 'drop'): A.add_argument('--' + k, action='append', default=[])
a = A.parse_args(); KX, KY = 111320 * math.cos(math.radians(a.lat)), 110540; R = a.r; dx, dy = R * 1.5 / KX, R * 1.5 / KY; c_, s_ = math.cos(math.radians(a.rot)), math.sin(math.radians(a.rot))
f = (pc.field('bbox', 'xmin') < a.lon + dx) & (pc.field('bbox', 'xmax') > a.lon - dx) & (pc.field('bbox', 'ymin') < a.lat + dy) & (pc.field('bbox', 'ymax') > a.lat - dy)
def tf(g): g = affinity.affine_transform(g, [KX, 0, 0, -KY, -a.lon * KX, a.lat * KY]); return affinity.affine_transform(g, [c_, -s_, s_, c_, 0, 0])
clear = [box(*map(float, v.split(','))) for v in a.clear]; kinds = [v.rsplit('=', 1) for v in a.kind]; out, named = [], []
for r in pq.read_table(a.bld, columns=['names', 'height', 'num_floors', 'class', 'geometry'], filters=f).to_pylist():
    n = (r['names'] or {}).get('primary') or ''; g = tf(wkb.loads(r['geometry'])); h = r['height'] or (r['num_floors'] * 3.6 + 1 if r['num_floors'] else None)
    if any(v in n for v in a.drop) and n: continue
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < 60: continue
        c = p.centroid; d = math.hypot(c.x, c.y)
        if d > R or c.y > a.south or any(p.intersects(b) for b in clear): continue
        guess = h is None; hh = h or 5 + min(4, p.area / 220) * 3.2 + (int(abs(c.x * 7 + c.y * 3)) % 3) * 3.2
        if (hh < 14 and d > R * .5 and guess) or (hh < 26 and d > R * .75): continue
        q = p.simplify(1.2 if d < 260 else 3.5)
        if q.geom_type != 'Polygon' or len(q.exterior.coords) < 4: continue
        k = next((v for m, v in kinds if m in n and n), None) or ('apt' if r['class'] in ('apartments', 'residential') and hh > 20 else 'glass' if hh > 95 else ('strip', 'fin', 'punch')[int(p.area) % 3] if hh > 40 else 'brick' if hh < 16 and int(p.area) % 2 else 'punch')
        e = {'p': [[round(x, 1), round(y, 1)] for x, y in q.exterior.coords[:-1]], 'h': round(hh, 1), 'k': k}
        if n and (hh > 40 or d < 200): e['n'] = n
        out.append(e)
J = {'license': '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 높이 없는 건물은 넓이로 추정', 'near': out}
if a.dem:   # 산 높이: 지형 타일(terrarium)을 --step m 간격으로
    from PIL import Image
    Z = 12; T = {}; W = 2 ** Z * 256
    def hgt(lon, lat):
        x = (lon + 180) / 360 * W; y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * W; tx, ty = int(x // 256), int(y // 256)
        if (tx, ty) not in T: T[tx, ty] = Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{tx}/{ty}.png').read())).convert('RGB').load()
        r, g, b = T[tx, ty][int(x % 256), int(y % 256)]; return r * 256 + g + b / 256 - 32768
    n = int(a.dem / a.step); W2 = 2 * n + 1; D = []
    for j in range(-n, n + 1):
        for i in range(-n, n + 1): X, Z_ = i * a.step, j * a.step; x, z = X * c_ + Z_ * s_, -X * s_ + Z_ * c_; D.append(round(hgt(a.lon + x / KX, a.lat - z / KY)))
    J['dem'] = {'x0': -n * a.step, 'z0': -n * a.step, 'dx': a.step, 'dz': a.step, 'w': W2, 'h': W2, 'base': round(hgt(a.lon, a.lat)), 'd': D}; J['license'] += '. 산 높이: AWS Terrain Tiles'
json.dump(J, open(a.out, 'w'), ensure_ascii=False, separators=(',', ':')); print(len(out), '채', os.path.getsize(a.out) // 1024, 'KB')
for e in sorted((e for e in out if 'n' in e), key=lambda e: -e['h'])[:14]: print(' ', round(e['h']), e['k'], e['n'], [round(sum(p[i] for p in e['p']) / len(e['p'])) for i in (0, 1)])
