#!/usr/bin/env python3
"""베르겐 전장의 둘레 자료 굽기: 실제 건물 윤곽, 물가 선, 땅 높이를 전장 좌표로 저장.
  python3 tools/maps/bergen-data.py 자료폴더 이름 --at 경도,위도 --brg 방위 [--mid 동,북] [--floor 높이] [--drop x,z,반지름]... [--near 420] [--far 1500] [--fmin 먼 건물 최소 넓이 45]
좌표: 원점 = --at 에서 --mid 만큼 옮긴 자리(싸움터 가운데), -z = 방위 brg 쪽(배경), x = 그 오른쪽, y = 0 은 바닥(해발 --floor m, 안 주면 그 자리 땅 높이).
자료폴더: Overture 의 bld.parquet, water.parquet (범위 5.26,60.35,5.42,60.425). 땅 높이는 AWS 지형 타일을 받아 자료폴더/dem 에 둠. pip install pyarrow shapely pillow numpy
출처: © OpenStreetMap contributors, Overture Maps Foundation (ODbL), AWS Terrain Tiles. 결과: prototype/maps/full/bergen/<이름>.json
  g  박공집 [x, z, 폭, 길이, 용마루 방향, 처마 높이]   p  큰 건물 [높이, [x, z, x, z …]]   f  먼 건물 [x, z, 폭, 길이, 방향, 높이]
  sea·isle  물 윤곽과 그 안의 뭍   quay  물가를 따라 폭 14m 띠   near·far  땅 높이 눈금(전장 바닥에서 잰 m, 물 = 바다 높이 sy - 5)"""
import argparse, io, json, math, os, urllib.request
import numpy as np, pyarrow.parquet as pq, pyarrow.compute as pc, shapely
from PIL import Image
from shapely import affinity, wkb
from shapely.geometry import Point, Polygon, box
A = argparse.ArgumentParser(); A.add_argument('src'); A.add_argument('name'); A.add_argument('--at', required=True); A.add_argument('--brg', type=float, required=True); A.add_argument('--mid', default='0,0'); A.add_argument('--floor', type=float); A.add_argument('--drop', action='append', default=[]); A.add_argument('--near', type=float, default=420); A.add_argument('--far', type=float, default=1500); A.add_argument('--fmin', type=float, default=45); A.add_argument('--arena', default='70,66')
a = A.parse_args(); lon, lat = map(float, a.at.split(',')); me, mn = map(float, a.mid.split(',')); KX, KY = 111320 * math.cos(math.radians(lat)), 110540; lon += me / KX; lat += mn / KY; b = math.radians(a.brg); c_, s_ = math.cos(b), math.sin(b); hx, hz = map(float, a.arena.split(','))
def M(g): return affinity.affine_transform(affinity.affine_transform(g, [KX, 0, 0, KY, -lon * KX, -lat * KY]), [c_, -s_, -s_, -c_, 0, 0])
TC = {}
def tile(z, x, y):
    p = f'{a.src}/dem/{z}_{x}_{y}.png'
    if not os.path.exists(p): os.makedirs(f'{a.src}/dem', exist_ok=True); open(p, 'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png').read())
    v = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); return v[..., 0] * 256 + v[..., 1] + v[..., 2] / 256 - 32768
def asl(X, Z, z=14):   # 전장 좌표 → 해발 높이
    X, Z = np.asarray(X, float), np.asarray(Z, float); e = c_ * X - s_ * Z; n = -s_ * X - c_ * Z; N = 2 ** z * 256; px = (lon + e / KX + 180) / 360 * N - .5; py = (1 - np.arcsinh(np.tan(np.radians(lat + n / KY))) / math.pi) / 2 * N - .5; ix, iy = np.floor(px).astype(int), np.floor(py).astype(int); u, v = px - ix, py - iy
    def smp(i, j):
        o = np.zeros(i.shape); tx, ty = i // 256, j // 256
        for q in {*zip(tx.ravel().tolist(), ty.ravel().tolist())}:
            if (z, *q) not in TC: TC[z, *q] = tile(z, *q)
            m = (tx == q[0]) & (ty == q[1]); o[m] = TC[z, *q][j[m] % 256, i[m] % 256]
        return o
    return np.maximum(smp(ix, iy) * (1 - u) * (1 - v) + smp(ix + 1, iy) * u * (1 - v) + smp(ix, iy + 1) * (1 - u) * v + smp(ix + 1, iy + 1) * u * v, 0)
floor = a.floor if a.floor is not None else round(float(asl(np.array([0.]), np.array([0.]))[0]), 1)
def flt(R): return (pc.field('bbox', 'xmin') < lon + R / KX) & (pc.field('bbox', 'xmax') > lon - R / KX) & (pc.field('bbox', 'ymin') < lat + R / KY) & (pc.field('bbox', 'ymax') > lat - R / KY)
W = [M(wkb.loads(r['geometry'])) for r in pq.read_table(f'{a.src}/water.parquet', columns=['geometry'], filters=flt(6000)).to_pylist()]
sea = shapely.unary_union([w.buffer(0) for w in W if 'Polygon' in w.geom_type and w.area > 400]).intersection(box(-3600, -3600, 3600, 1200)); shapely.prepare(sea)
polys = lambda g: [p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon']; ring = lambda r, k=1: [round(v, k) for p in list(r.coords)[:-1] for v in p]
J = dict(src='© OpenStreetMap contributors, Overture Maps Foundation (ODbL) · 땅 높이 AWS Terrain Tiles', floor=floor, g=[], p=[], f=[], sea=[], isle=[], quay=[])
for p in polys(sea):
    if p.area < 300: continue
    s = p.simplify(.6 if p.distance(Point(0, 0)) < 500 and p.area < 4e6 else 1.2); J['sea'].append(ring(s.exterior)); J['isle'].append([ring(i) for i in s.interiors if Polygon(i).area > 60])
q = sea.buffer(14).difference(sea.buffer(.05)).intersection(box(-420, -420, 420, 200))
for i in range(-420, 420, 70):
    for j in range(-420, 200, 70):
        for p in polys(q.intersection(box(i, j, i + 70, j + 70))):
            if p.area > 2: J['quay'].append(ring(p.simplify(.2).exterior))
drop = [tuple(map(float, d.split(','))) for d in a.drop]; rng = np.random.default_rng(3); named = []
for r in pq.read_table(f'{a.src}/bld.parquet', columns=['names', 'height', 'num_floors', 'class', 'geometry'], filters=flt(a.far)).to_pylist():
    nm = (r['names'] or {}).get('primary'); h = r['height'] or (r['num_floors'] * 3.3 + 1.5 if r['num_floors'] else None)
    for p in polys(M(wkb.loads(r['geometry']))):
        if p.area < 30: continue
        o = p.centroid; d = math.hypot(o.x, o.y)
        if nm and d < 500: named.append((round(d), nm, round(o.x), round(o.y), round(p.area), r['height']))
        if (abs(o.x) < hx + 4 and abs(o.y) < hz + 4) or p.intersects(box(-hx, -hz, hx, hz)) or any(math.hypot(o.x - x, o.y - z) < k for x, z, k in drop) or o.y > 210 or d > a.far: continue
        m = list(p.minimum_rotated_rectangle.exterior.coords); e1, e2 = math.dist(m[0], m[1]), math.dist(m[1], m[2]); u = (m[0], m[1]) if e1 >= e2 else (m[1], m[2]); l, w = max(e1, e2), min(e1, e2); an = math.atan2(u[1][1] - u[0][1], u[1][0] - u[0][0]); full = p.area / max(1, l * w)
        gable = p.area < 260 and w < 14 and full > .68
        if d < a.near:
            if gable: J['g'].append([round(o.x, 1), round(o.y, 1), round(w, 1), round(l, 1), round(an, 2), round(min(h or 99, 5.2 + rng.random() * 2.4 + min(2, p.area / 130)), 1)])   # 작은 집은 자료 높이(15~19m)가 틀린 곳이 많아 2~3층으로
            else: J['p'].append([round(h or (9 + rng.random() * 5 if p.area > 200 else 7), 1), ring(p.simplify(.5).exterior)])
        elif abs(o.x) < 160 - o.y * 1.3 and p.area > a.fmin: J['f'].append([round(o.x), round(o.y), round(w), round(l), round(an, 2), round(min(h or 8, 9) if gable else h or 11)])
def grid(st, x0, x1, z0, z1):
    xs, zs = np.arange(x0, x1 + 1, st), np.arange(z0, z1 + 1, st); X, Z = np.meshgrid(xs, zs); H = np.maximum(asl(X, Z, 14 if st < 30 else 12), 1.2) - floor; H[shapely.contains_xy(sea, X, Z)] = -5 - floor; return dict(x0=x0, z0=z0, st=st, w=len(xs), h=len(zs), d=[round(float(v), 1) if st < 30 else round(float(v)) for v in H.ravel()])
J['near'] = grid(12, -480, 480, -480, 240); J['far'] = grid(75, -4500, 4500, -6000, 900); J['sy'] = round(-floor, 2)
s = json.dumps(J, ensure_ascii=False, separators=(',', ':')); out = f'prototype/maps/full/bergen/{a.name}.json'; open(out, 'w').write(s)
print(out, len(s) // 1024, 'KB  바닥', floor, 'm  박공집', len(J['g']), ' 큰 건물', len(J['p']), ' 먼 건물', len(J['f']), ' 물', len(J['sea']))
for n in sorted(named)[:40]: print('  ', *n)
