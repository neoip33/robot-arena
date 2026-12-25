# 서울역 전장(maps/seoul-real/place-station.js)의 둘레 건물 자료 굽기. 자료: Overture Maps 2026-12-16(대부분 오픈스트리트맵, ODbL)
# 사용: python3 station-data.py <bld.parquet> <나올 json>   (pip install pyarrow shapely)
# 전장 좌표: 원점 = 경도 126.9722·위도 37.5556 에서 동쪽 29m·북쪽 36m, x 동쪽, z 남쪽, 단위 m
import sys, json, math, pyarrow.parquet as pq, pyarrow.compute as pc
from shapely import wkb, affinity
from shapely.geometry import Polygon, box
SRC, OUT = sys.argv[1:3]; LON, LAT, R, CX, CY = 126.9722, 37.5556, 760, 29, 36
KX, KY = 111320 * math.cos(math.radians(LAT)), 110540; dx, dy = R / KX, R / KY
f = (pc.field('bbox', 'xmin') < LON + dx) & (pc.field('bbox', 'xmax') > LON - dx) & (pc.field('bbox', 'ymin') < LAT + dy) & (pc.field('bbox', 'ymax') > LAT - dy)
near, far, old = [], [], None
for r in pq.read_table(SRC, columns=['names', 'height', 'num_floors', 'geometry'], filters=f).to_pylist():
    g = affinity.affine_transform(wkb.loads(r['geometry']), [KX, 0, 0, -KY, -LON * KX - CX, LAT * KY + CY]); n = (r['names'] or {}).get('primary') or ''
    h = r['height'] or (r['num_floors'] * 3.6 + 1 if r['num_floors'] else None)
    for p in getattr(g, 'geoms', [g]):
        if p.geom_type != 'Polygon' or p.area < 60: continue
        c = p.centroid; d = math.hypot(c.x, c.y)
        if '문화역' in n: old = p.intersection(box(-200, -40, 0, 200)); continue        # 고가가 지나갈 자리만큼 북쪽 끝을 줄임
        if d > 720 or c.y > 260: continue                                              # 카메라가 북쪽을 보므로 먼 남쪽은 뺌
        guess = h is None; h = h or (5 + min(4, p.area / 220) * 3.2 + (int(abs(c.x * 7 + c.y * 3)) % 3) * 3.2)
        q = p.simplify(1.6 if d < 260 else 4); 
        if q.geom_type != 'Polygon' or len(q.exterior.coords) < 4: continue
        kind = 'sq' if '스퀘어' in n else 'glass' if h > 95 else 'strip' if h > 40 and int(p.area) % 3 == 0 else 'punch'
        if h < 14 and d > 330 and guess: continue                                       # 앞 건물에 가려 안 보이는 낮은 집
        if h < 26 and d > 520: continue
        ring = [[round(x, 1), round(y, 1)] for x, y in q.exterior.coords[:-1]]
        near.append({'p': ring, 'h': round(h, 1), 'k': kind})
ring = [[round(x, 1), round(y, 1)] for x, y in old.simplify(.4).exterior.coords[:-1]]
json.dump({'license': '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 높이 없는 건물은 넓이로 추정', 'old': ring, 'near': near}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(near), sum(len(b['p']) for b in near), 'old', ring)
