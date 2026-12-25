# 장소 자료(place-data.py 결과)에 바다·강 윤곽을 더함: J.sea = [[[x, z]…]…] (전장 좌표 m, 구멍은 섬으로 J.isle)
#   python3 -I tools/maps/place-sea.py --water water.parquet --json prototype/maps/full/busan-gwangan.json --lon 129.11642 --lat 35.15073 --rot=-122 [--r 2500] [--tol 1.5]
#   좌표 규칙은 place-data.py와 같음. water.parquet = Overture Maps 의 base/water. 가까운 곳(400m)은 촘촘히, 먼 곳은 성기게
import argparse, json, math, pyarrow.parquet as pq, pyarrow.compute as pc
from shapely import wkb, affinity
from shapely.geometry import box
from shapely.ops import unary_union
A = argparse.ArgumentParser(); [A.add_argument('--' + k, required=d is None, default=d, type=t) for k, d, t in (('water', None, str), ('json', None, str), ('lon', None, float), ('lat', None, float), ('rot', 0, float), ('r', 2500, float), ('tol', 1.2, float))]
a = A.parse_args(); KX, KY = 111320 * math.cos(math.radians(a.lat)), 110540; R = a.r; c, s = math.cos(math.radians(a.rot)), math.sin(math.radians(a.rot)); dx, dy = R * 1.5 / KX, R * 1.5 / KY
f = (pc.field('bbox', 'xmin') < a.lon + dx) & (pc.field('bbox', 'xmax') > a.lon - dx) & (pc.field('bbox', 'ymin') < a.lat + dy) & (pc.field('bbox', 'ymax') > a.lat - dy)
def tf(g): return affinity.affine_transform(affinity.affine_transform(g, [KX, 0, 0, -KY, -a.lon * KX, a.lat * KY]), [c, -s, s, c, 0, 0])
W = [tf(wkb.loads(r['geometry'])) for r in pq.read_table(a.water, columns=['geometry'], filters=f).to_pylist()]
U = unary_union([g.buffer(0) for g in W if 'Polygon' in g.geom_type]).intersection(box(-R, -R, R, R)); near = box(-420, -420, 420, 420)
U = unary_union([U.intersection(near).simplify(a.tol), U.difference(near).simplify(a.tol * 6)]).buffer(.05)
ring = lambda r: [[round(x, 1), round(y, 1)] for x, y in r.simplify(.3).coords[:-1]]
J = json.load(open(a.json)); P = [p for p in getattr(U, 'geoms', [U]) if p.area > 400]; J['sea'] = [ring(p.exterior) for p in P]; J['isle'] = [[ring(h) for h in p.interiors if abs(h.length) > 60] for p in P]
json.dump(J, open(a.json, 'w'), ensure_ascii=False, separators=(',', ':')); print([len(p) for p in J['sea']], [len(h) for h in J['isle']])
