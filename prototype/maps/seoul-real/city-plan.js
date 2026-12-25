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

export const SIZES = { '100x60': { w: 100, h: 60, gap: 22 }, '200x120': { w: 200, h: 120, gap: 32 }, '400x400': { w: 400, h: 400, gap: 150 } };
// 200×120m 전장의 오른쪽 절반: [왼쪽 끝 x, 가운데 z, 가로 칸, 세로 칸, 위층 수]. 왼쪽은 거울처럼 같은 크기(두 편이 공평, 겉모습만 다름)
//   남쪽 큰길(z 26~60, 출발 자리) · 가운데 대로(x ±14) · 골목(폭 9~13m) · 북쪽 길 두 줄. 기체 폭 7m 가 어디든 지나감
const CITY = [[14, 21, 4, 3, 3], [36, 21, 4, 3, 2], [58, 21, 3, 3, 4], [78, 21, 4, 3, 2], [14, 0, 3, 2, 2], [33, 0, 3, 2, 3], [52, 0, 4, 2, 1], [75, 0, 3, 2, 3],
  [14, -30, 4, 3, 4], [36, -30, 4, 3, 2], [58, -30, 4, 3, 3], [81, -30, 3, 3, 2], [22, -50, 3, 2, 2], [50, -50, 3, 2, 3], [73, -50, 4, 2, 2]];
// 골목 전장: 남쪽 큰길을 낮은 가게 줄로 갈라 폭 14m 골목 두 줄과 폭 10m 샛길로 만듦
const ALLEY = [[14, 43, 3, 2, 1], [34, 43, 3, 2, 1], [54, 43, 4, 2, 1], [77, 43, 3, 2, 1]];
// 전장 동서쪽 바깥: 같은 길 줄을 따라 200m 너머까지 이어지는 가벼운 건물(부서지지 않음)
function sides(q, t0) { const L = []; let n = 900; for (const z of [21, 0, -30, -52]) for (const s of [-1, 1]) for (let x = 107 + q() * 4; x < 196;) { const nx = 3 + Math.floor(q() * 3), W = nx * CW, nz = z ? 3 : 2; L.push({ x: s * (x + W / 2), z: z + t0, nx, nz, floors: 2 + Math.floor(q() * 3) + (x > 135 ? Math.floor(q() * q() * 8) : 0), style: Math.floor(q() * 6), seed: n++, ruin: q() < .3 ? 4 + q() * 5 : 0, lit: .1, tone: .92, ry: 0 }); x += W + (q() < .35 ? 9 : .5); } return L; }
export function widePlan(key, VR) {
  const Z = SIZES[key]; if (!Z) return null; const { w, h } = Z, dz = h / 2 - 10.5, covers = [], q = rnd(VR.seed * 31 + w), city = key === '200x120'; let n = 0;
  const put = (x, z, nx, nz, floors) => { const W = nx * CW, D = nz * CW, H = GH + floors * FH; for (const s of [-1, 1]) covers.push({ id: 'shop' + (++n), type: 'shop', name: '상가 건물', pos: [s * (x + W / 2), 0, z], rotY: 0, size: [W, H, D], hp: 220 + nx * floors * 30, block: 1, destructible: true, b: { nx, nz, floors, style: Math.floor(q() * 6), seed: n + 11, hurt: [1, 0, 2, 1, 2, 0, 1][(n * 3) % 7], lit: 2, side: s, chamfer: city && x === 14 ? -s : 0 } }); };
  const open = VR.land === '빈터', list = open ? CITY.filter((b, i) => i !== 0 && i !== 4) : CITY;   // 빈터: 교차로를 둘러싼 건물 넷을 밀어 버림
  if (city) for (const b of VR.land === '골목' ? [...list, ...ALLEY] : list) put(...b);
  // 옥상 감시탑을 세울 건물: [배치 표 번호, 편, 빛이 향하는 쪽 거리]. 교차로를 둘러싸고 셋
  if (city) for (const [i, s, aim] of [[open ? 1 : 0, -1, 17], [5, 1, -19], [8, -1, 20], [2, 1, -22]]) covers[list.indexOf(CITY[i]) * 2 + (s > 0 ? 1 : 0)].tower = aim;
  else for (let z = h / 2 - 34, r = 0; z > -h / 2 + 8; z -= 38, r++) { let x = r % 2 ? 9 : 14; while (x < w / 2 - 12) { const nx = 3 + Math.floor(q() * 2); put(x, z, nx, 2 + Math.floor(q() * 2), 1 + Math.floor(q() * (w > 150 ? 4 : 2))); x += nx * CW + (q() < .5 ? 9 : 15); } }
  // 출발: 200×120 은 교차로를 사이에 두고 64m, 앞뒤로 조금 어긋나게
  return { key, dz, covers, tn: -5 - h - 2, rx: city ? 205 : w / 2 + 36, sides: city ? sides(q, -5 - h / 2) : [], cross: city ? [-17, 17] : null, city, field: { w, h, st: [VR.st[0], -5 - h / 2], spawn: city ? VR.land === '골목' ? { A: [-29, 52], B: [29, 33] } : { A: [-Z.gap, 46], B: [Z.gap, 42] } : { A: [-Z.gap, h / 2 - 14], B: [Z.gap, h / 2 - 7] } } };
}
