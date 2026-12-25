// 서울 도로 전장의 건물 배치(어디에 어떤 건물을 세울지만 정함. 그리기는 kit/war-city.js).
//   streetPlan(VR, 북쪽 끝)  싸우는 구역 뒤의 거리: 앞줄(부서짐) + 골목·갈래길 안쪽으로 겹겹이
//   widePlan('100x60', VR)   넓은 전장 시험: 구역 크기, 출발 자리, 구역 안에 선 부서지는 건물
const CW = 3.2, GH = 4, FH = 3.2, rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

// 앞줄: x 는 전장 가운데 기준, z 는 거리 좌표 t. gaps = 물길·골목
export function streetPlan(VR, tn, rx) {
  const q = rnd(VR.seed * 77 + 5), front = [], back = [], z0 = tn - 5.4, E = rx - 8, gaps = [[VR.canal[0] - 3.4, VR.canal[1] + 3.4], ...(VR.gaps || [])];
  // 갈래길 하나 더: 물길에서 먼 쪽에. 모서리 건물의 옆면이 보임
  const side = (VR.canal[0] + VR.canal[1]) / 2 < 0 ? 1 : -1, ax = side * 19; if (!gaps.some(([a, b]) => ax + 5 > a - 8 && ax - 5 < b + 8)) gaps.push([ax - 4.6, ax + 4.6]);
  gaps.sort((a, b) => a[0] - b[0]); const spans = []; let a = -E; for (const [g0, g1] of gaps) { if (g0 > a) spans.push([a, g0]); a = Math.max(a, g1); } if (a < E) spans.push([a, E]);
  let n = VR.seed; const H = [2, 1, 3, 2, 4, 1, 3];
  for (const [s0, s1] of spans) { let x = s0; const L = s1 - s0; if (L < 6.4) continue;
    while (x < s1 - 6) { const left = s1 - x, nx = Math.min(Math.floor(left / CW), 2 + Math.floor(q() * 3)); if (nx < 2) break; const W = nx * CW, first = x === s0 && s0 > -E, last = left - W < 6.4 && s1 < E, nz = 2 + (first || last ? 1 : Math.floor(q() * 2));
      const set = first || last ? 0 : [0, 1.6, .5, 3, 0][n % 5]; front.push({ x: x + W / 2, z: z0 - set - nz * CW / 2, nx, nz, floors: H[n % 7], style: (n * 5 + 2) % 6, seed: n * 7 + 3, hurt: [1, 2, 0, 1, 2, 1][n % 6], lit: 3, scars: 1, chamfer: first && !last ? -1 : last && !first ? 1 : 0, tank: n % 3 ? 1 : 2, ry: 0 }); x += W + (q() < .3 ? 1.2 : .15); n++; } }
  // 뒤쪽: 갈래길을 따라 안쪽으로, 그리고 앞줄 지붕 위로 솟는 겹겹의 건물
  for (let r = 0; r < 6; r++) { const z = z0 - 19 - r * 15.5; let x = -E - 26 + q() * 6; while (x < E + 26) { const nx = 3 + Math.floor(q() * 3), W = nx * CW, nz = 3; const hit = gaps.find(([g0, g1]) => x + W > g0 - .5 && x < g1 + .5); if (hit) { x = Math.max(x + .5, hit[1] + .6); continue; } back.push({ x: x + W / 2, z, nx, nz, floors: 2 + Math.floor(q() * 3) + (r > 1 ? Math.floor(q() * q() * 9) : 0), style: Math.floor(q() * 6), seed: n * 13 + r, ruin: q() < .24 ? 4 + q() * 5 : 0, lit: .09, tone: .92, ry: 0 }); x += W + .4 + (q() < .25 ? 3 : 0); n++; } }
  return { front, back, gaps };
}

/* 거리 엄폐물 사이도 가장 넓은 기체 하나는 지나가게(틈 8.6m 이상): 자리가 좁은 엄폐물은 가까운 넓은 곳으로 옮기고, 20m 안에 갈 곳이 없을 때만 뺌
   block = 엄폐물이 들어가면 안 되는 네모 [가운데 x, z, 가로 절반, 세로 절반](물길), spawn = 출발 자리(둘레 8m를 비움) */
export function openGaps(covers, shops, dz, { block = [], spawn = [], min = 8.6, zMax = 58 } = {}) {
  const box = c => { const k = Math.abs(Math.cos(c.rotY || 0)), n = Math.abs(Math.sin(c.rotY || 0)); return [c.pos[0], c.pos[2], (c.size[0] * k + c.size[2] * n) / 2, (c.size[0] * n + c.size[2] * k) / 2]; };
  const gap = (a, b) => Math.hypot(Math.max(0, Math.abs(a[0] - b[0]) - a[2] - b[2]), Math.max(0, Math.abs(a[1] - b[1]) - a[3] - b[3])), keep = shops.map(box), out = [], wait = [];
  const ok = q => q[1] + q[3] <= zMax && keep.every(k => gap(k, q) >= min) && block.every(k => gap(k, q) > 1) && spawn.every(p => gap([p[0], p[1], 0, 0], q) >= 8);
  const add = (c, q) => { keep.push(q); out.push({ ...c, pos: [q[0], c.pos[1], q[1] - dz] }); };
  for (const c of covers) { const q = box(c); q[1] += dz; ok(q) ? add(c, q) : wait.push([c, q]); }
  for (const [c, q] of wait) { let hit = null; for (let r = 2; r <= 20 && !hit; r += 2) for (let i = 0; i < 16 && !hit; i++) { const a = i * Math.PI / 8, p = [+(q[0] + Math.cos(a) * r).toFixed(1), +(q[1] + Math.sin(a) * r).toFixed(1), q[2], q[3]]; if (ok(p)) hit = p; } if (hit) add(c, hit); }
  return out;
}

export const SIZES = { '100x60': { w: 100, h: 60, gap: 22 }, '200x120': { w: 200, h: 120, gap: 32 }, '400x400': { w: 400, h: 400, gap: 150 } };
// 200×120m 전장의 오른쪽 절반: [왼쪽 끝 x, 가운데 z, 가로 칸, 세로 칸, 위층 수]. 왼쪽은 거울처럼 같은 크기(두 편이 공평, 겉모습만 다름)
//   (2탄 배치) 남쪽 큰길(z 26~60, 출발 자리) · 가운데 대로(x ±14) · 골목(폭 9~13m) · 북쪽 길 두 줄. 기체 폭 7m 가 어디든 지나감
const CITY = [[14, 21, 4, 3, 3], [36, 21, 4, 3, 2], [58, 21, 3, 3, 4], [78, 21, 4, 3, 2], [14, 0, 3, 2, 2], [33, 0, 3, 2, 3], [52, 0, 4, 2, 1], [75, 0, 3, 2, 3],
  [14, -30, 4, 3, 4], [36, -30, 4, 3, 2], [58, -30, 4, 3, 3], [81, -30, 3, 3, 2], [22, -50, 3, 2, 2], [50, -50, 3, 2, 3], [73, -50, 4, 2, 2]];
/* 3탄 세 스테이지(land가 있을 때)의 배치. 2026-12-25 윤호 "골목 넓이를 넓혀", "맵 크기를 키우던가"
   - 가장 넓은 기체(4족, 하체 1.15배 뒤 발밑 반지름 3.43m, 무기까지 3.9m) 둘이 엇갈려 지나가도록 모든 길 폭을 16m 이상으로. 맵은 200×120 그대로 두고 건물을 한쪽 15채 → 9채로 줄이되 한 채를 크게(그릴 것이 늘지 않게)
   - 길: 가운데 대로 x ±17 · 샛길 폭 16m · 동서 길 z -0.8~15.2, -29.6~-13.6 · 북쪽 길 z -60~-42.4 · 남쪽 큰길 z 28~60. 맨 바깥 건물은 가장자리에 붙여 막다른 틈을 없앰
   - 마지막 칸(위층 수)이 1~2인 건물은 4족이 오를 수 있는 옥상(지붕 6~11m, battle-sim.js C.roof.h) */
export const S3PLAN = { av: 17, roads: [7.2, -21.6], walks: [30.4, 14, -15.4],
  city: [[17, 21.6, 5, 4, 3], [49, 21.6, 5, 4, 2], [81, 21.6, 5, 4, 4], [17, -7.2, 4, 4, 4], [45.8, -7.2, 5, 4, 1], [77.8, -7.2, 6, 4, 3], [17, -36, 5, 4, 2], [49, -36, 5, 4, 4], [81, -36, 5, 4, 3]],
  // 골목: 큰길 남쪽 끝을 1층 가게 줄로 막아, 높은 건물과 낮은 가게 사이의 폭 25m 골목으로
  alley: [[17, 56.4, 5, 2, 1], [34, 56.4, 4, 2, 1], [48, 56.4, 5, 2, 1], [65, 56.4, 4, 2, 1], [79, 56.4, 5, 2, 1]],
  tower: [[1, -1, 17], [4, 1, -19], [6, -1, 20], [1, 1, -22]],
  lamps: [[15.4, 29.6], [15.4, 13.6], [15.4, -15.2], [15.4, -44], [34.6, 29.6], [66.6, 29.6], [47.4, 13.6], [79.4, 13.6], [44.2, -15.2], [66.6, -28], [79.4, -28]] };
export const LAMPS = [[12.6, 27.5], [12.6, 11], [12.6, -8], [12.6, -36], [30.6, 27.5], [53.4, 27.5], [73, 27.5], [47, -8], [70, -8], [30.6, -22], [76, -22], [30, 11], [68, 11]];
// 전장 동서쪽 바깥: 같은 길 줄을 따라 200m 너머까지 이어지는 가벼운 건물(부서지지 않음)
function sides(q, t0, s3) { const L = []; let n = 900; for (const z of s3 ? [21.6, -7.2, -36, -58] : [21, 0, -30, -52]) for (const s of [-1, 1]) for (let x = 107 + q() * 4; x < 196;) { const nx = 3 + Math.floor(q() * 3), W = nx * CW, nz = z ? 3 : 2; L.push({ x: s * (x + W / 2), z: z + t0, nx, nz, floors: 2 + Math.floor(q() * 3) + (x > 135 ? Math.floor(q() * q() * 8) : 0), style: Math.floor(q() * 6), seed: n++, ruin: q() < .3 ? 4 + q() * 5 : 0, lit: .1, tone: .92, ry: 0 }); x += W + (q() < .35 ? 9 : .5); } return L; }
/* 장소 파일(places.js)이 plan을 주면 S3PLAN 위에 덮어씀. 건물 줄 끝에 설정을 더할 수 있음:
   [대로 쪽 끝 x, 가운데 z, 가로 칸, 세로 칸, 위층 수, { side: -1|1(한쪽만), fix: 층수(height.js가 바꾸지 않음), id, hp, turn, 그 밖은 buildStage 설정(style, hurt, bites …) }]
   turn: -1 = 정면이 가운데 대로를 봄, 1 = 바깥을 봄(가로 칸 nx는 정면 폭이라 남북 길이가 됨) */
export function widePlan(key, VR, PL) {
  const Z = SIZES[key]; if (!Z) return null; const { w, h } = { ...Z, ...(PL && PL.field) }, dz = h / 2 - 10.5, covers = [], q = rnd(VR.seed * 31 + w), city = key === '200x120', T3 = city && VR.land ? { ...S3PLAN, ...(PL && PL.plan) } : null; let n = 0;
  const put = (x, z, nx, nz, floors, o = {}) => { const { side, fix, id, hp, turn = 0, ...bo } = o, F = fix ?? floors, W = (turn ? nz : nx) * CW, D = (turn ? nx : nz) * CW, H = GH + F * FH; for (const s of side ? [side] : [-1, 1]) covers.push({ id: 'shop' + (++n), type: 'shop', name: '상가 건물', pos: [s * (x + W / 2), 0, z], rotY: 0, size: [W, H, D], hp: hp ?? 220 + nx * floors * 30, block: 1, destructible: true, fix: fix != null, key: id, b: { nx, nz, floors: F, turn: turn * s, style: Math.floor(q() * 6), seed: n + 11, hurt: [1, 0, 2, 1, 2, 0, 1][(n * 3) % 7], lit: 2, side: s, chamfer: city && !turn && x === (T3 ? T3.av : 14) ? -s : 0, ...bo } }); };
  const open = VR.land === '빈터' && !(PL && PL.plan), base = T3 ? T3.city : CITY, list = open ? base.filter((b, i) => i !== 0 && i !== 3) : base;   // 빈터: 교차로를 둘러싼 건물 넷을 밀어 버림
  if (city) for (const b of VR.land === '골목' ? [...list, ...T3.alley] : list) put(...b);
  // 옥상 감시탑을 세울 건물: [배치 표 번호, 편, 빛이 향하는 쪽 거리]. 교차로를 둘러싸고 셋
  if (PL && PL.plan && PL.plan.city) { for (const [k, aim] of T3.tower) for (const c of covers) if (c.key === k) c.tower = aim; }   // 장소 파일: [건물 id, 빛이 향하는 쪽]
  else if (city) for (const [i, s, aim] of T3 ? T3.tower : [[0, -1, 17], [5, 1, -19], [8, -1, 20], [2, 1, -22]]) covers[list.indexOf(base[i]) * 2 + (s > 0 ? 1 : 0)].tower = aim;
  else for (let z = h / 2 - 34, r = 0; z > -h / 2 + 8; z -= 38, r++) { let x = r % 2 ? 9 : 14; while (x < w / 2 - 12) { const nx = 3 + Math.floor(q() * 2); put(x, z, nx, 2 + Math.floor(q() * 2), 1 + Math.floor(q() * (w > 150 ? 4 : 2))); x += nx * CW + (q() < .5 ? 9 : 15); } }
  // 출발: 200×120 은 교차로를 사이에 두고 64m, 앞뒤로 조금 어긋나게
  return { key, dz, covers, tn: -5 - h - 2, rx: city ? 205 : w / 2 + 36, sides: PL && PL.sides ? PL.sides : city ? sides(q, -5 - h / 2, T3) : [], cross: city ? T3 ? T3.cross || [-20, 20] : [-17, 17] : null, city, s3: T3, lamps: T3 ? T3.lamps : LAMPS, field: { w, h, st: [VR.st[0], -5 - h / 2], spawn: T3 && T3.spawn ? T3.spawn : city ? VR.land === '골목' ? { A: [-30, 45], B: [30, 36] } : { A: [-Z.gap, 46], B: [Z.gap, 42] } : { A: [-Z.gap, h / 2 - 14], B: [Z.gap, h / 2 - 7] } } };
}
