// 무르만스크 1 "첫눈 승강장": 실제 기차역(3층, 흰색과 청록, 초록 지붕, 뾰족탑) 앞 선로. 역은 부서지지 않는 배경이고 싸움터보다 약 7m 높은 언덕에 있음(실제 땅 높이).
// 둘레 자료 station-data.json(굽기 tools/maps/murmansk-data.py). 역 몸체는 지도의 건물 조각(높이·색·지붕 모양) 그대로이고 창 나누기와 옹벽·계단은 추정.
// 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/murmansk/station.js 로 통로 폭을 잴 것
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, CONC, GON, TANK, LOCO, TIME, plan, loadData, winterTools, winterBuilders, gondola, tankcar } from './kit.js';
export const TRACKS = [-51.5, -46, -29.5, -24, -3, 2.5, 12.5, 18, 38, 43.5], PLATS = [[-37.7, 9], [-13.5, 10], [7.5, 5], [28, 9]];   // 선로 가운데 z / 승강장 [가운데 z, 폭]. 낮은 승강장(0.2m)이라 기체가 밟고 다님
const PIER = [3, 12, 2.4], BOX = [6.1, 2.6, 2.5], KIOSK = [6, 3.4, 4], HUT = [7, 7.4, 6], JER = [8, 1.8, 2.2], POLE = [1.4, 13, 1.4];
const BR = 47;   // 육교의 x
const OBJ = [
  ['gondola', '석탄 화차', -45, -46, 0, GON, 260, .85], ['gondola', '빈 화차', -4, -46, 0, GON, 260, .85], ['tankcar', '기름 화차', 9.35, -46, 0, TANK, 200, .85],
  ['gondola', '석탄 화차', -26, -24, 0, GON, 260, .85], ['tankcar', '기름 화차', 29, -24, 0, TANK, 200, .85],
  ['loco', '멈춘 기관차', 8, -3, 0, LOCO, 420, 1], ['gondola', '탈선한 화차', -40, -4, .5, GON, 260, .85],
  ['tankcar', '기름 화차', -14, 18, 0, TANK, 200, .85], ['gondola', '빈 화차', 31, 18, 0, GON, 260, .85],
  ['gondola', '석탄 화차', -36, 43.5, 0, GON, 260, .85], ['gondola', '빈 화차', 4, 43.5, 0, GON, 260, .85], ['tankcar', '기름 화차', 17.35, 43.5, 0, TANK, 200, .85],
  ['hut', '신호소', -53, 20, 0, HUT, 320, 1], ['kiosk', '매표 상자', -4, -25, 0, KIOSK, 140, .8],
  ['ibox', '점령군 상자', -2, 31, .35, BOX, 300, 1], ['ibox', '점령군 상자', 38, -4, Q + .2, BOX, 300, 1],
  ['jersey', '콘크리트 방호벽', -22, -3, 1.3, JER, 80, .3], ['jersey', '콘크리트 방호벽', 26.5, -2, 1.4, JER, 80, .3],
  ['bpier', '육교 기둥', BR + 4, -48, 0, PIER, 9999, 1, false], ['bpier', '육교 기둥', BR + 4, -13.5, 0, PIER, 9999, 1, false], ['bpier', '육교 기둥', BR + 4, 28, 0, PIER, 9999, 1, false],
  ['wpole', '조명 기둥', -57, -20, 0, POLE, 9999, .2, false], ['wpole', '조명 기둥', 14, 29, 0, POLE, 9999, .2, false],
];
const COLS = [[.52, .2, .14], [.2, .34, .42], [.24, .4, .3], [.46, .26, .14]];

function builders(ctx) { const { K, WC } = ctx, add = (g, G) => { if (!G.empty) g.add(G.mesh(WC.wallM)); }, scrap = (G, w, d, n, rr, col) => { for (let i = 0; i < n; i++) { const s = .16 + rr() * .45; G.chunk(s, (rr() - .5) * w, s * .2, (rr() - .5) * d, rr, rr() < .3 ? WHITE : col); } };
  return { ...winterBuilders(ctx),
    hut(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), k = 1 - st * .12, br = [.5 * k, .3 * k, .24 * k]; K.blob(g, 0, 0, w + 2, d + 2, .5); if (st === 3) { WC.heap(G, 0, 0, w, d, 2, rr, 18); scrap(G, w + 2, d + 2, 20, rr); return add(g, G); } G.box(w, 4, d, 0, 0, 0, 'conc', br); const top = st === 2 ? 1.4 : 2.9; G.box(w + .5, .3, d + .5, 0, 4, 0, 'plain', WHITE); G.box(w - .4, top, d - .4, 0, 4.3, 0, 'pn1', [.6 * k, .66 * k, .66 * k]); if (st < 2) { G.box(w + .9, .35, d + .9, 0, h - .35, 0, 'plain', WHITE); for (const f of [-1, 1]) { K.box(g, w - 1.4, 1.2, .08, 0, 5.2, f * (d / 2 - .16), K.basic(st ? 0x4a4030 : 0xffd9a0)); for (let i = 0; i < 5; i++) G.box(.12, 1.3, .14, -w / 2 + .9 + i * (w - 1.8) / 4, 5.15, f * (d / 2 - .12), 'plain', DK); } } G.box(1, 2.1, .1, 1.6, 0, d / 2 + .03, 'plain', [.2, .26, .24]); for (const f of [-1, 1]) G.box(1.4, 1.4, .1, -1.6, 1.4, f * (d / 2 + .03), 'plain', [.07, .1, .14]); if (st) scrap(G, w + 3, d + 3, st * 10, rr, br); add(g, G); },
    bpier(g, c) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 2, d + 2, .5); G.box(w, .7, d, 0, 0, 0, 'conc', CONC); G.box(w - 1, h - 1.3, d - 1, 0, .5, 0, 'conc', [.44, .44, .44], { back: 1 }); G.box(4.6, .9, d, 0, h - 1, 0, 'conc', CONC, { under: 1, back: 1 }); for (let k = 0; k < 3; k++) G.box(w - .94, .5, d - .94, 0, .9 + k * .9, 0, 'plain', k % 2 ? [.75, .56, .1] : [.12, .12, .13]); add(g, G); },
  };
}

async function build(ctx) {
  const { THREE, K, WC, groups, ground, br, fx } = ctx, T = winterTools(ctx), { bufs, quad, mesh, tone, floor } = T, B = groups.buildings, S = groups.signs, X = new WC.Geo(), L = new WC.Geo(), q = K.rnd(31), Y = .085, D = await loadData('station', import.meta.url), PY = D.py - 1.4;   // PY = 역이 선 언덕 높이
  // 바닥: 다져진 눈. 선로 사이는 자갈과 기름때로 어둡게(기체 윤곽이 서게)
  const shade = (x, z) => { let k = .86 + .07 * Math.sin(x * .13 + 1) * Math.sin(z * .17) + .05 * Math.sin(x * .41 - z * .33), t = 0; for (const a of TRACKS) t = Math.max(t, 1 - Math.abs(z - a) / 3.2); k *= 1 - .5 * Math.max(0, t) * (Math.abs(x) < 210 ? 1 : 0); return [k * .95, k * .97, k]; };
  const snow = tone(T.snowT, [.37, .4, .47]); floor(ground, snow, -210, 210, -60, 110, 3, 8, Y - .02, shade, 'yard');
  // 철길: 침목과 두 줄 레일(폭 1.52m). 눈에 반쯤 묻힘
  for (const z of TRACKS) { for (const s of [-.76, .76]) for (let x = -200; x < 200; x += 40) { if (Math.abs(z + 3) < 1 && x > -60 && x < -20 && s > 0) continue; X.box(40, .16, .1, x + 20, Y, z + s, 'plain', [.3, .29, .3]); } for (let x = -104; x < 104; x += 1.3) if (q() < .82) X.box(.26, .05, 2.6, x, Y - .01, z, 'plain', [.17, .14, .13]); }
  for (const [z, w] of PLATS) { const c = [.52, .53, .55]; for (let x = -100; x < 100; x += 10) { X.box(9.9, .2, w, x + 5, 0, z, 'conc', q() < .5 ? c : c.map(v => v * .9)); for (const s of [-1, 1]) X.box(9.9, .03, .34, x + 5, .2, z + s * (w / 2 - .7), 'plain', [.72, .58, .2]); X.box(6 + q() * 3, .04, w * (.3 + q() * .3), x + 5, .2, z + (q() - .5) * 1.4, 'plain', WHITE.map(v => v * .78)); } }
  await br();
  // 역 언덕: 돌 옹벽 + 윗마당. 가운데 넓은 계단
  { const z0 = -57.6, n = 40, M = bufs(), stone = tone(K.groundTex('concrete', { color: 0x8b8a88, seed: 9 }), [.5, .51, .55]), wall = (a, b) => { for (let x = a; x < b; x += 10) quad(M, [x, -.2, z0], [Math.min(b, x + 10), -.2, z0], [Math.min(b, x + 10), PY, z0 - 1.4], [x, PY, z0 - 1.4], 0, 0, 1.6, 1.1, [.6, .61, .64], [1, 1, 1]); }; wall(-210, -36); wall(-14, 210); B.add(mesh(M, stone, 'wall'));
    for (let i = 0; i < n; i++) { const h = PY * (i + 1) / n; X.box(22, PY / n + .05, .5, -25, h - PY / n, z0 - i * .36, 'plain', i % 5 === 4 ? WHITE : [.44, .44, .46]); } for (const x of [-36, -14]) X.box(1, 1.2, 15, x, PY * .5 + .3, z0 - 7, 'conc', CONC, { rx: Math.atan2(PY, 14.4) }); X.box(196, .9, 1, -124, PY, z0 - 1.6, 'conc', CONC); X.box(224, .9, 1, 98, PY, z0 - 1.6, 'conc', CONC);
    floor(B, tone(T.snowT, [.42, .46, .54]), -210, 210, -170, z0 - 1.2, 8, 8, PY, (x, z) => { const k = .92 + .06 * Math.sin(x * .1) * Math.sin(z * .12); return [k, k, k]; }, 'terrace'); }
  T.hill(D.hill, { cut: (x, z) => z > -170 && Math.abs(x) < 200, lift: -1.2, dim: .95 }); T.city(D.near, { lit: .2, skip: b => b.p.some(([x, z]) => z > -66 && Math.abs(x) < 130) }); await br(); T.far(D.far, { lit: .24 }); await br();
  // 역: 지도의 건물 조각을 그대로 세움(벽 색, 지붕 모양). 큰 덩어리에는 흰 창틀과 불 켜진 창
  // 지도 자료의 벽 색은 청록(#9CD8DC), 글 자료는 연녹색(docs/cities/무르만스크/상세-1.md) → 그 사이 연녹색으로
  const hex = (h, k = 1) => { const c = new THREE.Color(h === '#9CD8DC' ? '#A6D8BC' : h || '#F2F4F1'); return [c.r * k, c.g * k, c.b * k]; }, LK = [.86, .9, 1];
  for (const p of D.parts) { const R = T.wind(p.p), y0 = PY + p.y[0], y1 = PY + p.y[1] - p.r, n = R.length, fc = hex(p.c, .95).map((v, i) => v * LK[i]), rc = hex(p.t, .8);
    if (p.g) { R.forEach((a, i) => { const c = R[(i + 1) % n]; X.quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], 'plain', undefined, [.09, .13, .17]); const l = Math.hypot(c[0] - a[0], c[1] - a[1]), m = Math.floor(l / 2.2), nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l; for (let k = 0; k < m; k++) if (q() < .55) { const P = (t, y) => [a[0] + (c[0] - a[0]) * t + nx * .06, y, a[1] + (c[1] - a[1]) * t + nz * .06]; L.quad(P((k + .1) / m, y0 + .3), P((k + .9) / m, y0 + .3), P((k + .9) / m, y1 - .2), P((k + .1) / m, y1 - .2), 'lit' + k % 3, [.2, .3, .8, .75], [1, .84, .58]); } }); continue; }
    R.forEach((a, i) => { const c = R[(i + 1) % n], l = Math.hypot(c[0] - a[0], c[1] - a[1]); if (l < .05) return; X.quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], 'plain', [0, 0, Math.min(1, l / 6), Math.min(1, (y1 - y0) / 6)], fc); const nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, ry = -Math.atan2(c[1] - a[1], c[0] - a[0]);
      if (p.a > 300 && y1 - y0 > 2.4 && l > 4 && nz > -.5) { const m = Math.max(1, Math.floor(l / 2.9)), H = Math.min(3.6, (y1 - y0) * .76), yc = y0 + (y1 - y0) * .5 - H / 2; X.box(l + .5, .5, .7, (a[0] + c[0]) / 2 + nx * .1, y1 - .35, (a[1] + c[1]) / 2 + nz * .1, 'plain', WHITE, { ry, under: 1 }); for (let k = 0; k < m; k++) { const t = (k + .5) / m, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t; X.box(1.8, H, .2, x + nx * .06, yc, z + nz * .06, 'plain', WHITE, { ry }); X.box(1.3, H - .5, .2, x + nx * .1, yc + .25, z + nz * .1, 'plain', [.08, .11, .15], { ry }); if (q() < .7) { const P = (o, y) => [x + nx * .24 + o * Math.cos(ry), y, z + nz * .24 - o * Math.sin(ry)]; L.quad(P(-.6, yc + .3), P(.6, yc + .3), P(.6, yc + H - .35), P(-.6, yc + H - .35), 'lit' + Math.floor(q() * 3), [.2, .3, .8, .75], [1, .82, .54]); } } } });
    const cx = R.reduce((s, v) => s + v[0], 0) / n, cz = R.reduce((s, v) => s + v[1], 0) / n; if (!p.r) { if (p.a > 3) { const M = bufs(); T.cap(M, R, y1 + .02, [1, 1, 1]); const m = mesh(M, tone(T.snowT, [.5, .55, .64])); B.add(m); } continue; }
    let ux = 0, uz = 0, hl = 0; if (p.s === 'hipped' && p.m) { const [a, b, c] = p.m, e1 = Math.hypot(b[0] - a[0], b[1] - a[1]), e2 = Math.hypot(c[0] - b[0], c[1] - b[1]), [s, t, e] = e1 > e2 ? [a, b, e1] : [b, c, e2]; ux = (t[0] - s[0]) / e; uz = (t[1] - s[1]) / e; hl = Math.abs(e1 - e2) / 2; }
    const top = R.map(([x, z]) => { const d = Math.max(-hl, Math.min(hl, (x - cx) * ux + (z - cz) * uz)); return [cx + ux * d, PY + p.y[1], cz + uz * d]; }), sp = p.a < 5; R.forEach((a, i) => { const j = (i + 1) % n, c = R[j], A = [a[0], y1, a[1]], C2 = [c[0], y1, c[1]], mix = (u, v, t) => u.map((k, e) => k + (v[e] - k) * t); X.quad(A, C2, top[j], top[i], 'plain', [0, 0, .9, .9], rc); if (!sp && i % 3) { const up = v => [v[0], v[1] + .1, v[2]]; X.quad(up(mix(A, top[i], .12)), up(mix(C2, top[j], .12)), up(mix(C2, top[j], .72)), up(mix(A, top[i], .72)), 'plain', [0, 0, .9, .9], WHITE.map(v => v * .95)); } }); if (sp) { X.box(.24, 1.6, .24, cx, PY + p.y[1] - .4, cz, 'plain', [.7, .72, .7]); K.box(S, .4, .4, .4, cx, PY + p.y[1] + 1.1, cz, K.basic(0xff3a22)); K.glow(S, cx, PY + p.y[1] + 1.3, cz + .4, 4, 4, 0xff3a22, .6); } }
  for (const x of [-30, 0, 30]) K.glow(groups.detail, x, PY + 5, -70, 26, 12, 0xffd090, .16); await br();
  // 육교: 선로를 가로질러 역 마당으로 이어짐. 남쪽 끝은 끊김
  { const x = BR + 4, y = 12, c = [.46, .47, .48]; for (let z = -62; z < 34; z += 8) { const e = z > 24, o = e ? { rx: .16 } : {}; X.box(4.2, .5, 8.05, x, y - (e ? .7 : 0), z + 4, 'conc', c, { ...o, under: 1, back: 1 }); X.box(3.4, .12, 7.4, x, y + .5 - (e ? .7 : 0), z + 4, 'plain', WHITE, o); for (const s of [-1, 1]) { X.box(.1, .1, 8, x + s * 2, y + 1.7 - (e ? .7 : 0), z + 4, 'plain', [.2, .46, .5], o); X.box(.06, .9, 8, x + s * 2, y + .6 - (e ? .7 : 0), z + 4, 'plain', [.16, .36, .4], o); X.box(.1, 1.3, .1, x + s * 2, y + .5, z, 'plain', [.2, .46, .5]); } } for (let k = 0; k < 10; k++) X.box(.07, .07, 1.4 + q() * 2, x + (q() - .5) * 3.6, y - .9 - q() * .5, 34.4, 'plain', [.42, .24, .16], { rx: .3 + q() * .8 }); for (const z of [-36, -4]) K.pool(groups.street, x, z, 12, 12, 0xcfe2ff, .16, Y + .04); }
  // 싸움터 밖의 화차 줄과 등, 뒷마당 가로등
  const GG = new WC.Geo(); for (const [x, z, k] of [[-92, -46, 0], [-107, -46, 1], [-122, -46, 2], [92, -24, 1], [107, -24, 0], [-90, 12.5, 3], [-105, 12.5, 0], [88, 18, 2], [103, 18, 0], [118, 18, 1], [-88, -29.5, 2], [96, -51.5, 3], [111, -51.5, 0]]) gondola(GG, x, z, 0, COLS[k], 0, q, { coal: k !== 1 }); for (const [x, z] of [[-84, 43.5], [-97, 43.5], [90, 2.5], [103, 2.5], [116, 2.5]]) tankcar(GG, x, z, 0, x < 0 ? [.5, .5, .49] : [.2, .21, .23], 0); if (!GG.empty) B.add(GG.mesh(WC.wallM));
  for (const x of [-120, -88, 84, 116]) for (const z of [-37.7, 28]) T.lamp(X, x, z, { h: 11, a: x < 0 ? 0 : Math.PI }); for (let x = -110; x <= 120; x += 23) if (Math.abs(x + 25) > 14) T.lamp(X, x, -63, { h: 8, y: PY, a: -Q });
  B.add(X.mesh(WC.wallM)); S.add(L.mesh(WC.glowM)); T.snowfall({ n: 1500 }); }

export default {
  field: { w: 136, h: 116 }, plan: plan([-46, 30], [40, -36]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 200, d: 170, x: 0, z: 20 }, license: LICENSE,
  ...TIME.새벽,
  builders, build,
};
