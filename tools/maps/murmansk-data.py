#!/usr/bin/env python3
"""무르만스크 전장의 둘레 자료 굽기: 실제 건물 윤곽·높이와 땅 높이를 전장 좌표(원점 = 싸움터 가운데, x 오른쪽, z 앞쪽, -z 가 배경 쪽)로 돌려 저장.
  python3 tools/maps/murmansk-data.py 자료폴더 [장소이름 ...]
자료폴더에는 Overture 건물·건물 조각(bld.parquet, part.parquet)과 Copernicus 30m 땅 높이(a.npy, tf.json)가 있어야 함.
출처 표기: Overture Maps Foundation, OpenStreetMap contributors(ODbL) / Copernicus DEM. 결과: prototype/maps/full/murmansk/<장소>-data.json"""
import json, math, sys
import numpy as np, pyarrow.parquet as pq, pyarrow.compute as pc
from scipy.ndimage import gaussian_filter, map_coordinates, minimum_filter
from shapely import affinity, wkb
from shapely.geometry import Point, Polygon, box

# 장소: 기준점(경도, 위도), 싸움터 가운데(기준점에서 동·북 m), 배경 쪽 방위(도), 가까운 건물 반지름, 땅을 눌러 펴는 높이
PLACES = {
    'station': dict(at=(33.0702, 68.9718), mid=(-67.5, 45), brg=120, near=330, floor=4.2, parts=(0, 6, 75)),
    'square': dict(at=(33.0745, 68.9702), mid=(24, -22), brg=30, near=330, floor=None, flat=82, drop=[(98, 118, 48)]),
    'estate': dict(at=(33.090, 68.946), mid=(8, 14), brg=319, near=330, floor=None, flat=82, clear=[(-8, -63, 30)], mark=(33.06069, 68.95846)),
    'lake': dict(at=(33.0899, 68.9916), mid=(22, -132), brg=288, near=260, floor=None, lake=1, mark=(33.0711, 68.9931)),
    'coal': dict(at=(33.063, 68.984), mid=(32, -51), brg=232, near=330, floor=4.0),
    'bridge': dict(at=(33.045, 68.9073), mid=(-714, -47), brg=8.6, near=330, floor=4.0),
    'yard': dict(at=(33.0535, 68.963), mid=(-3, 59), brg=230, near=330, floor=4.0),
    'wreck': dict(at=(33.035, 68.981), mid=(-148, 6), brg=112, near=260, floor=1.2),
    'avenue': dict(at=(33.0775, 68.9665), mid=(-126, -61), brg=275.5, near=330, floor=None, flat=90),
    'pier': dict(at=(33.0605, 68.9748), mid=(-29, -98), brg=0, near=330, floor=4.2),
    'stadium': dict(at=(33.0828, 68.9736), mid=(-62, 2), brg=230, near=330, floor=None, flat=110),
}
KY = 110540


def bake(src, name, P):
    lon, lat = P['at']; KX = 111320 * math.cos(math.radians(lat)); b = math.radians(P['brg'])
    # 동·북 좌표 → 전장 좌표: -z 가 방위 brg 쪽, x 는 그 오른쪽
    mx, my = P['mid']; T = [math.cos(b), -math.sin(b), -math.sin(b), -math.cos(b)]
    M = lambda g: affinity.affine_transform(affinity.affine_transform(g, [KX, 0, 0, KY, -lon * KX - mx, -lat * KY - my]), [*T, 0, 0])
    A = np.load(f'{src}/a.npy').astype('f'); c, dx, f, dy = json.load(open(f'{src}/tf.json')); D = gaussian_filter(minimum_filter(A, 5), 2)
    if P['floor'] is None: P['floor'] = float(map_coordinates(D, [[(lat + my / KY - f) / dy - .5], [(lon + mx / KX - c) / dx - .5]], order=1)[0])
    def ground(x, z):   # 전장 좌표 → 바닥(floor)에서 잰 높이
        x, z = np.asarray(x, float), np.asarray(z, float); e = T[0] * x + T[2] * z + mx; n = T[1] * x + T[3] * z + my
        h = map_coordinates(D, [((lat + n / KY - f) / dy - .5).ravel(), ((lon + e / KX - c) / dx - .5).ravel()], order=1, mode='nearest').reshape(x.shape)
        h = np.maximum(h, 1.5) - P['floor']; r = P.get('flat')   # flat = 싸움터 둘레를 평평하게 고르는 반지름(실제 비탈은 그 바깥부터)
        return h * np.clip((np.maximum(np.abs(x), np.abs(z)) - r) / 150, 0, 1) if r else h
    R = 1500; flt = (pc.field('bbox', 'xmin') < lon + R / KX) & (pc.field('bbox', 'xmax') > lon - R / KX) & (pc.field('bbox', 'ymin') < lat + R / KY) & (pc.field('bbox', 'ymax') > lat - R / KY)
    near, far = [], []; q = np.random.default_rng(3); pc0 = P.get('parts'); hole = None
    if pc0:
        o = M(affinity.translate(Point(0, 0), lon + pc0[0] / KX, lat + pc0[1] / KY)); hole = o.buffer(pc0[2])
    class V: pass
    drops = []
    for e, n, r_ in P.get('drop', []): v = V(); w = M(Point(lon + e / KX, lat + n / KY)); v.x, v.y, v.r = w.x, w.y, r_; drops.append(v)
    for x, z, r_ in P.get('clear', []): v = V(); v.x, v.y, v.r = x, z, r_; drops.append(v)
    for r in pq.read_table(f'{src}/bld.parquet', columns=['height', 'num_floors', 'geometry'], filters=flt).to_pylist():
        g = wkb.loads(r['geometry'])
        for p in getattr(g, 'geoms', [g]):
            if p.geom_type != 'Polygon': continue
            p = M(p); 
            if p.area < 40: continue
            o = p.centroid; d = math.hypot(o.x, o.y); h = r['height'] or (r['num_floors'] * 3.3 + 1 if r['num_floors'] else None)
            kind = 'shed' if not h else 'panel' if h >= 26 else 'stal' if h > 10 else 'shed'; h = h or 4 + q.random() * (3 if p.area < 260 else 5)
            if any(math.hypot(o.x - v.x, o.y - v.y) < v.r for v in drops): continue
            if o.y > 90 or (o.y > -40 and abs(o.x) < 78): continue            # 카메라 쪽과 싸움터 안
            if hole is not None and o.distance(hole.centroid) < 62 and p.intersects(hole.buffer(-30)): continue
            y = float(np.min(ground(*[np.array(v) for v in zip(*p.exterior.coords)])))
            if d < P['near']:
                s = p.simplify(.5); near.append(dict(p=[[round(a, 1), round(b_, 1)] for a, b_ in s.exterior.coords[:-1]], h=round(h, 1), y=round(y, 1), k=kind, c=int(q.integers(0, 6))))
            elif abs(o.x) < -o.y * 1.25 + 60 and p.area > 150:
                m = p.minimum_rotated_rectangle.exterior.coords; e1 = math.dist(m[0], m[1]); e2 = math.dist(m[1], m[2]); an = math.atan2(m[1][1] - m[0][1], m[1][0] - m[0][0])
                far.append([round(o.x), round(o.y), round(e1), round(e2), round(an, 2), round(h), round(y, 1), 1 if kind == 'panel' else 0])
    out = dict(src='Overture Maps Foundation, OpenStreetMap contributors (ODbL); Copernicus DEM GLO-30', near=near, far=far)
    # 언덕: 50m 눈금
    xs = np.arange(-1500, 1501, 50); zs = np.arange(-1800, 201, 50); X, Z = np.meshgrid(xs, zs); out['hill'] = dict(x0=-1500, z0=-1800, step=50, nx=len(xs), d=[round(float(v), 1) for v in ground(X, Z).ravel()])
    # 길: 가운데 선과 폭(m). 폭은 등급으로 어림
    W = dict(primary=16, secondary=12, tertiary=10, residential=7, service=5, unclassified=7, trunk=16); out['roads'] = []
    for r in pq.read_table(f'{src}/seg.parquet', columns=['class', 'subtype', 'geometry'], filters=flt).to_pylist():
        if r['subtype'] != 'road' or r['class'] not in W: continue
        g = M(wkb.loads(r['geometry'])).intersection(box(-300, -330, 300, 150))
        for l in getattr(g, 'geoms', [g]):
            if l.geom_type == 'LineString' and l.length > 8: out['roads'].append([W[r['class']], [[round(a, 1), round(b_, 1)] for a, b_ in l.simplify(.8).coords]])
    if P.get('drop'): out['drop'] = [[round(v.x, 1), round(v.y, 1), round(float(ground(np.array(v.x), np.array(v.y))), 1)] for v in drops]
    if P.get('mark'): w = M(Point(*P['mark'])); out['mark'] = [round(w.x), round(w.y), round(float(ground(np.array(w.x), np.array(w.y))), 1)]
    if P.get('lake'):   # 싸움터를 품은 호수 윤곽
        for r in pq.read_table(f'{src}/water.parquet', columns=['geometry'], filters=flt).to_pylist():
            g = M(wkb.loads(r['geometry']))
            for p in getattr(g, 'geoms', [g]):
                if p.geom_type == 'Polygon' and p.distance(Point(0, 0)) < 5: out['lake'] = [[round(a), round(b_)] for a, b_ in p.simplify(3).exterior.coords[:-1]]
    if pc0:
        L = []
        for r in pq.read_table(f'{src}/part.parquet').to_pylist():
            g = wkb.loads(r['geometry'])
            if g.geom_type != 'Polygon' or not (lon - .003 < g.centroid.x < lon + .003 and lat - .002 < g.centroid.y < lat + .002): continue
            g = M(g)
            if not hole.contains(g.centroid): continue
            rs = r['roof_shape']; mr = None
            if rs == 'hipped': v = list(g.minimum_rotated_rectangle.exterior.coords)[:3]; mr = [[round(a, 1), round(b_, 1)] for a, b_ in v]
            L.append(dict(p=[[round(a, 2), round(b_, 2)] for a, b_ in g.simplify(.15).exterior.coords[:-1]], y=[round(r['min_height'] or 0, 2), round(r['height'] or 4, 2)], r=round(r['roof_height'] or 0, 2), s=rs, c=r['facade_color'], t=r['roof_color'], g=1 if r['facade_material'] == 'glass' else 0, a=round(g.area), m=mr))
        out['parts'] = L; out['py'] = round(float(ground(np.array(hole.centroid.x), np.array(hole.centroid.y))), 1)
    path = f'prototype/maps/full/murmansk/{name}-data.json'; s = json.dumps(out, ensure_ascii=False, separators=(',', ':')); open(path, 'w').write(s)
    print(name, 'near', len(near), 'far', len(far), 'parts', len(out.get('parts', [])), 'py', out.get('py'), len(s) // 1024, 'KB')


if __name__ == '__main__':
    for n in sys.argv[2:] or PLACES: bake(sys.argv[1], n, PLACES[n])
