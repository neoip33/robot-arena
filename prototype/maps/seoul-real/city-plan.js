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

export const SIZES = { '100x60': { w: 100, h: 60, gap: 22 }, '200x120': { w: 200, h: 120, gap: 55 }, '400x400': { w: 400, h: 400, gap: 150 } };
export function widePlan(key, VR) {
  const Z = SIZES[key]; if (!Z) return null; const { w, h } = Z, dz = h / 2 - 10.5, covers = [], q = rnd(VR.seed * 31 + w); let n = 0;
  // 남쪽 큰길(깊이 24m)은 비우고, 그 뒤로 38m 마다 건물 줄. 가운데를 두고 좌우가 같은 모양(두 편이 공평). 세로길은 폭 16m
  const rows = []; for (let z = h / 2 - 34; z > -h / 2 + 8; z -= 38) rows.push(z);
  rows.forEach((z, r) => { let x = r % 2 ? 9 : 14; while (x < w / 2 - 12) { const nx = 3 + Math.floor(q() * 2), nz = 2 + Math.floor(q() * 2), W = nx * CW, D = nz * CW, floors = w > 150 ? 1 + Math.floor(q() * 4) : 1 + Math.floor(q() * 2), H = GH + floors * FH, style = Math.floor(q() * 6), hurt = Math.floor(q() * 3);
      for (const s of [-1, 1]) covers.push({ id: 'shop' + (++n), type: 'shop', name: '상가 건물', pos: [s * (x + W / 2), 0, z], rotY: 0, size: [W, H, D], hp: 220 + nx * floors * 30, block: 1, destructible: true, b: { nx, nz, floors, style, seed: n + 11, hurt, lit: 2, side: s } }); x += W + (q() < .5 ? 9 : 15); } });
  return { key, dz, covers, tn: -5 - h - 2, rx: w / 2 + 36, field: { w, h, st: [VR.st[0], -5 - h / 2], spawn: { A: [-Z.gap, h / 2 - 14], B: [Z.gap, h / 2 - 7] } } };
}
