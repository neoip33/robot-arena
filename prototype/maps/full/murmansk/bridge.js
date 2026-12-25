// 무르만스크 6 "바람의 다리": 만을 건너는 콜라 다리(길이 약 1.6km, 폭 약 18m) 옆 서쪽 끝 부두. 물가·언덕·다리 방향은 실제 자료, 교각 수와 간격·부두는 추정
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, CONC, TIME, plan, loadData, winterTools, winterBuilders, birch, spruce } from './kit.js';
import { BLUE, RED, beam, trawler, harborTools, harborBuilders } from './ships.js';
const SL = [15, 9.5, 9], TB = [11.6, 3.7, 2.6], JER = [8, 1.8, 2.2], CT = [12.2, 2.6, 2.5], CAR = [4.4, 1.6, 2], SB = [9, 2.6, 4.4], TRK = [7.4, 3.2, 2.6], POLE = [1.4, 13, 1.4], BOX = [6.1, 2.6, 2.5];
const OBJ = [
  ['slab', '떨어진 다리 상판', 26, -34, .2, SL, 9999, .9, false], ['slab', '떨어진 다리 상판', -30, 20, 2.6, SL, 9999, .9, false], ['slab', '떨어진 다리 상판', 48, 34, -.5, SL, 9999, .9, false],
  ['trolley', '떨어진 무궤도전차', -6, -20, .5, TB, 240, .85], ['container', '공사 컨테이너', -46, -36, .1, CT, 200, 1], ['container', '공사 컨테이너', 14, 46, .2, CT, 200, 1], ['ibox', '점령군 상자', 4, 14, 1.2, BOX, 300, 1],
  ['truck', '버려진 트럭', -56, 2, 1.3, TRK, 140, .6], ['car', '버려진 승용차', 30, 6, .8, CAR, 80, .45], ['car', '불탄 승용차', -14, 44, .2, CAR, 80, .45], ['van', '버려진 승합차', 56, -8, 1.8, [4, 2.4, 2.2], 80, .45],
  ['jersey', '콘크리트 방호벽', -26, -8, .9, JER, 80, .3], ['jersey', '콘크리트 방호벽', 14, -6, -.3, JER, 80, .3], ['jersey', '콘크리트 방호벽', -52, 42, .4, JER, 80, .3], ['snowbank', '치운 눈더미', 0, -48, .1, SB, 120, .7], ['wpole', '조명 기둥', -20, -38, 0, POLE, 9999, .2, false],
];
const builders = ctx => ({ ...winterBuilders(ctx), ...harborBuilders(ctx) });
async function build(ctx) { const { THREE, K, WC, groups, br } = ctx, T = winterTools(ctx), H = harborTools(ctx, T), X = new WC.Geo(), q = K.rnd(66), D = await loadData('bridge', import.meta.url), S = groups.signs;
  H.quay(-150, 104, -68, 110, { wet: .3 }); H.water({ ice: .14, z: 200, y: -3.2 }); T.hill(D.hill, { cut: (x, z) => z > -100 && x < 110 && x > -150, lift: -.5 }); T.far(D.far, { lit: .3, dim: .8 }); await br();
  // 다리: 왼쪽 뭍에서 오른쪽 만 건너로. 가운데 한 칸이 끊어져 있음
  const Z = -90, hz = x => 11 + 8 * Math.sin(Math.PI * Math.max(0, Math.min(1, (x + 210) / 1600))), gap = x => x > 44 && x < 76; for (let x = -210; x < 1390; x += 12) { const a = hz(x), b = hz(x + 12); if (gap(x + 6)) continue; beam(X, [x, a, Z], [x + 12, b, Z], .1, CONC); for (const g of [-6, 6]) { beam(X, [x, a - 1.7, Z + g], [x + 12.05, b - 1.7, Z + g], 3, BLUE.map(v => v * 1.25)); } X.box(12.1, .9, 18, x + 6, (a + b) / 2, Z, 'conc', CONC, { back: 1, under: 1, rz: Math.atan2(b - a, 12) }); for (const g of [-8.8, 8.8]) { beam(X, [x, a + 2, Z + g], [x + 12, b + 2, Z + g], .16, STEEL); if (x < 500) for (let k = 0; k < 4; k++) X.box(.12, 1.2, .12, x + k * 3, a + .9, Z + g, 'plain', STEEL); }
    if ((x + 210) % 48 === 0 && x < 700) for (const g of [-1, 1]) { X.cyl(.16, .1, 9, x, a + .9, Z + g * 8.4, STEEL, 6); X.box(.3, .16, 2.4, x, a + 9.8, Z + g * 7.4, 'plain', STEEL); K.box(S, .7, .12, 1.4, x, a + 9.66, Z + g * 6.8, K.basic(0xe8f2ff)); if (x < 300) K.glow(S, x, a + 9.5, Z + g * 6.8, 9, 6, 0xdcebff, .5); } }
  for (let x = -166; x < 1390; x += 84) { const t = hz(x) - 3.2; X.box(4, 2, 17, x, t - 2, Z, 'conc', CONC, { under: 1 }); for (const g of [-4.6, 4.6]) X.box(3.4, t + 8, 4.6, x, -9, Z + g, 'conc', CONC.map(v => v * .95)); X.box(6.5, 3, 20, x, -4.4, Z, 'conc', CONC.map(v => v * .85)); X.box(6.6, .3, 20.1, x, -1.4, Z, 'plain', WHITE); }
  // 건너편 도시의 빨강·흰 줄무늬 굴뚝 둘(자리와 높이는 추정)
  for (const [x, z, h, r] of [[250, -900, 150, 8], [192, -930, 95, 6]]) { for (let i = 0; i < 8; i++) X.cyl(r * (1 - .42 * i / 8), r * (1 - .42 * (i + 1) / 8), h / 8, x, h * i / 8, z, i % 2 ? [.6, .13, .09] : [.78, .78, .77], 14); K.glow(S, x, h, z + 9, 22, 22, 0xff3a22, .6); for (let i = 0; i < 5; i++) K.glow(S, x + 10 + i * 20, h + 12 + i * 9, z - 4, 40 + i * 18, 28 + i * 10, 0xb9c0d0, .14); }
  // 끊어진 자리: 매달린 상판과 철근
  X.box(17, 1, 17, 77, 4, Z, 'conc', CONC, { rz: -.9, back: 1, under: 1 }); for (const [x, s] of [[42, 1], [78, -1]]) for (let i = 0; i < 9; i++) beam(X, [x, hz(x) + .3, Z - 8 + i * 2], [x + s * (1 + q() * 2), hz(x) - 1 - q() * 2, Z - 8 + i * 2], .14, [.4, .2, .12]); WC.heap(X, 60, Z, 26, 20, 5, q, 22, CONC, -3.4);
  H.put(G => trawler(G, 52, [.1, .24, .4], q), 190, -5.4, -150, 2.7); for (let i = 0; i < 160; i++) { const x = -150 - q() * 190, z = -130 - q() * 260; (q() < .5 ? birch : spruce)(X, x, 1.5, z, 5 + q() * 5, q); }
  for (const x of [-70, 0, 70]) T.lamp(X, x, -64, { h: 9, a: Q }); groups.buildings.add(X.mesh(WC.wallM)); T.snowfall({ n: 1800, wind: [9, 1], fall: 2 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-40, -14], [40, 14]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 200, d: 130, x: 0, z: 0 }, license: LICENSE, ...TIME.한낮, builders, build };
