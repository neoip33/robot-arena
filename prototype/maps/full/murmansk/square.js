// 무르만스크 2 "얼어붙은 네거리": 시내 한가운데 다섯 모퉁이 광장. 배경 가운데는 고층 호텔(약 55m). 둘레 건물·길은 square-data.json(굽기 tools/maps/murmansk-data.py)
// 무궤도전차 전깃줄은 높이 약 6m라 기체가 걸림 → 싸움터 안쪽 줄은 이미 끊어진 것으로 그림(추정)
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, CONC, TIME, plan, loadData, winterTools, winterBuilders, birch, spruce } from './kit.js';
const TB = [11.6, 3.7, 2.6], HS = [16, 14, 12.4], KI = [6, 3.4, 4], SB = [9, 2.6, 4.4], CAR = [4.4, 1.6, 2], JER = [8, 1.8, 2.2], POLE = [1.4, 13, 1.4], BOX = [6.1, 2.6, 2.5], TREE = [1.2, 9, 1.2];
const OBJ = [
  ['whouse', '모퉁이 상점', -52, -40, 0, HS, 900, 1], ['whouse', '모퉁이 약국', 50, -42, 0, HS, 900, 1], ['whouse', '모퉁이 서점', -54, 40, 0, HS, 900, 1],
  ['trolley', '멈춘 무궤도전차', -14, -30, .25, TB, 240, .85], ['trolley', '탈선한 무궤도전차', 18, 4, 1.15, TB, 240, .85], ['trolley', '멈춘 무궤도전차', -20, 27, -.3, TB, 240, .85],
  ['roundel', '광장 화단', -14, -2, 0, [9, 2.2, 9], 9999, .5, false],
  ['kiosk', '신문 가판대', 22, -30, .3, KI, 140, .8], ['kiosk', '꽃 가판대', 44, 16, -.4, KI, 140, .8],
  ['snowbank', '치운 눈더미', -42, -8, Q, SB, 120, .7], ['snowbank', '치운 눈더미', 12, 40, .1, SB, 120, .7], ['snowbank', '치운 눈더미', 47, -10, 1.3, SB, 120, .7],
  ['ibox', '점령군 상자', -38, 14, .4, BOX, 300, 1], ['jersey', '콘크리트 방호벽', 2, -12, .5, JER, 80, .3], ['jersey', '콘크리트 방호벽', 34, 34, 1, JER, 80, .3],
  ['car', '버려진 승용차', 2, 21, .6, CAR, 80, .45], ['car', '불탄 승용차', 32, -12, 2, CAR, 80, .45], ['van', '버려진 승합차', -32, 44, .2, [4, 2.4, 2.2], 80, .45],
  ['wpole', '조명 기둥', 2, -46, 0, POLE, 9999, .2, false], ['wpole', '조명 기둥', 54, 46, 0, POLE, 9999, .2, false],
];
const builders = ctx => ({ ...winterBuilders(ctx),
  roundel(g, c) { const { K, WC } = ctx, G = new WC.Geo(), r = c.size[0] / 2, q = K.rnd(4); K.blob(g, 0, 0, r * 2 + 2, r * 2 + 2, .5); G.cyl(r, r, .9, 0, 0, 0, [.5, .5, .52], 16); G.cyl(r - .5, r * .4, .9, 0, .9, 0, WHITE, 16); G.cyl(.5, .4, 2, 0, 1.4, 0, CONC, 8); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; spruce(G, Math.cos(a) * r * .6, 1, Math.sin(a) * r * .6, 2.6, q); } g.add(G.mesh(WC.wallM)); } });

async function build(ctx) { const { K, WC, groups, ground, br } = ctx, T = winterTools(ctx), { tone, floor } = T, X = new WC.Geo(), L = new WC.Geo(), q = K.rnd(52), D = await loadData('square', import.meta.url);
  // 바닥 하나에 길을 색으로 섞어 넣음: 길 가운데로 갈수록 눈이 녹아 어두운 아스팔트
  const seg = D.roads.filter(r => r[0] > 5).flatMap(([w, l]) => l.slice(1).map((p, i) => [w / 2, ...l[i], ...p])).concat([[15, -62, 5, 62, 7], [13, 2, -60, 5, 62]]), near = (x, z) => { let m = 0; for (const [r, ax, az, bx, bz] of seg) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t) - r; if (d < 3) m = Math.max(m, Math.min(1, (3 - d) / 5)); } return m; };
  floor(ground, tone(T.snowT, [.4, .44, .52]), -210, 210, -150, 120, 3, 8, .065, (x, z) => { const w = Math.sin(x * .19 + Math.sin(z * .13) * 2) * Math.sin(z * .23 + x * .05), k = (.9 + .08 * Math.sin(x * .07 + 2) * Math.sin(z * .09)) * (1 - near(x, z) * (.62 + .1 * w)); return [k * .97, k * .98, k]; }, 'yard');
  for (const [x, z, w, d, n] of [[-4, 46, 1, 6, 9], [44, 6, 6, 1, 0], [-6, -52, 1, 6, 9]]) for (let i = 0; i < (n || 9); i++) X.box(w > 2 ? 5.5 : .9, .02, d > 2 ? 5.5 : .9, x + (d > 2 ? i * 1.9 : 0), .1, z + (d > 2 ? 0 : i * 1.9 - 8), 'plain', [.72, .74, .78]);
  T.hill(D.hill, { cut: (x, z) => z > -150 && Math.abs(x) < 200, lift: -1.4 }); T.city(D.near, { lit: .24, skip: b => b.p.some(([x, z]) => Math.abs(x) < 72 && z > -62) }); await br(); T.far(D.far, { lit: .28 }); await br();
  { const [x, z, y] = D.drop[0]; T.hotel(x, z, y, -.14, X, L); K.glow(groups.detail, x, 6, z + 26, 60, 14, 0xffd9a0, .22); }
  // 전깃줄 기둥(3.4m 간격 두 줄이던 것)과 늘어진 줄, 가로수
  for (const x of [-72, 72]) for (let z = -90; z <= 60; z += 30) T.lamp(X, x, z, { h: 9.5, a: x < 0 ? 0 : Math.PI }); for (let x = -60; x <= 60; x += 24) if (Math.abs(x) > 8) T.lamp(X, x, -66, { h: 9.5, a: -Q });
  for (const [x, z] of [[-72, -30], [72, 30]]) for (let i = 0; i < 9; i++) X.box(1.9, .05, .05, x - Math.sign(x) * (1 + i * 1.6), 9 - (i * i) * .11, z + i * .5, 'plain', DK, { rz: Math.sign(x) * (.12 * i) });
  for (let i = 0; i < 46; i++) { const a = q() * 6.28, r = 84 + q() * 60, x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - 14; if (z > 66 || D.near.some(b => b.p.some(p => Math.hypot(p[0] - x, p[1] - z) < 9))) continue; (q() < .7 ? birch : spruce)(X, x, 0, z, 6 + q() * 4, q); }
  groups.buildings.add(X.mesh(WC.wallM)); groups.signs.add(L.mesh(WC.glowM)); T.snowfall({ n: 1100 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-40, 28], [40, -26]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 200, d: 170, x: 0, z: 0 }, license: LICENSE, ...TIME.한낮, builders, build };
