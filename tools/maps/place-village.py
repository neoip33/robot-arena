# 작은 집이 다닥다닥한 비탈 마을(감천·초량·흰여울)용: 장소 자료에 60m2 아래 집까지 빠짐없이 더함. J.small = [[x, z, 가로, 세로, 돌림(도), 높이 또는 0]…]
#   python3 -I tools/maps/place-village.py --bld building.parquet --json prototype/maps/full/busan-gamcheon.json --lon 129.0104902 --lat 35.0979976 --rot=-215 [--r 430] [--south 160] [--clear=x0,z0,x1,z1]
#   좌표 규칙은 place-data.py와 같음. 집은 둘러싼 가장 작은 네모로 줄여 적음. 반경 r 안의 집은 near에서 빼고 small로 옮김(높이 15m 넘거나 400m2 넘는 건물은 near에 둠)
import argparse, json, math, pyarrow.parquet as pq, pyarrow.compute as pc
from shapely import wkb, affinity
from shapely.geometry import box
A = argparse.ArgumentParser(); [A.add_argument('--' + k, required=d is None, default=d, type=t) for k, d, t in (('bld', None, str), ('json', None, str), ('lon', None, float), ('lat', None, float), ('rot', 0, float), ('r', 430, float), ('south', 160, float), ('clear', '-66,-62,66,62', str))]
a = A.parse_args(); KX, KY = 111320 * math.cos(math.radians(a.lat)), 110540; c, s = math.cos(math.radians(a.rot)), math.sin(math.radians(a.rot)); dx, dy = a.r * 1.5 / KX, a.r * 1.5 / KY; hole = box(*map(float, a.clear.split(',')))
f = (pc.field('bbox', 'xmin') < a.lon + dx) & (pc.field('bbox', 'xmax') > a.lon - dx) & (pc.field('bbox', 'ymin') < a.lat + dy) & (pc.field('bbox', 'ymax') > a.lat - dy)
def tf(g): return affinity.affine_transform(affinity.affine_transform(g, [KX, 0, 0, -KY, -a.lon * KX, a.lat * KY]), [c, -s, s, c, 0, 0])
J = json.load(open(a.json)); J['small'] = []; J['near'] = [b for b in J['near'] if b['h'] > 15 or math.hypot(*[sum(p[i] for p in b['p']) / len(b['p']) for i in (0, 1)]) > a.r]
for r in pq.read_table(a.bld, columns=['height', 'num_floors', 'geometry'], filters=f).to_pylist():
    for g in (lambda g: getattr(g, 'geoms', [g]))(tf(wkb.loads(r['geometry']))):
        h = r['height'] or (r['num_floors'] or 0) * 2.9; q = g.centroid
        if g.geom_type != 'Polygon' or g.area < 14 or h > 15 or math.hypot(q.x, q.y) > a.r or q.y > a.south or g.intersects(hole): continue
        P = list(g.minimum_rotated_rectangle.exterior.coords); u, v = [math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) for i in (0, 1)]; J['small'].append([round(q.x, 1), round(q.y, 1), round(u, 1), round(v, 1), round(math.degrees(math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]))), round(h, 1)])
json.dump(J, open(a.json, 'w'), ensure_ascii=False, separators=(',', ':')); print(len(J['small']), '채')
