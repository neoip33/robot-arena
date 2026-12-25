// 무르만스크 3 "오로라 아파트": 도심 동쪽 언덕 위 조립식 아파트 단지. 아래로 차고 줄과 시내, 화력 발전소 굴뚝(약 150m, 불빛 온도계)과 만이 내려다보임
// 둘레 자료 estate-data.json. 실제로는 비탈이지만 싸움터 둘레 82m까지는 평평하게 고름. 마당의 차고·놀이터·난방관은 추정
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, CONC, RUST, TIME, plan, loadData, winterTools, winterBuilders, birch } from './kit.js';
const GA = [17, 3, 6], AP = [16, 15, 12.8], SB = [9, 2.6, 4.4], CAR = [4.4, 1.6, 2], TREE = [1.2, 9, 1.2], POLE = [1.4, 13, 1.4], PIPE = [15, 2.6, 2], KI = [6, 3.4, 4], BOX = [6.1, 2.6, 2.5];
const OBJ = [
  ['garages', '차고 줄', -46, -40, 0, GA, 380, 1], ['garages', '차고 줄', -10, -40, 0, GA, 380, 1], ['garages', '차고 줄', 44, 36, 0, GA, 380, 1], ['garages', '차고 줄', -20, 38, 0, GA, 380, 1],
  ['whouse', '무너진 아파트 동', 40, -34, 0, AP, 1000, 1], ['whouse', '아파트 관리동', -50, 20, 0, AP, 1000, 1],
  ['pipe', '난방관', -26, -14, .1, PIPE, 9999, .5, false], ['pipe', '난방관', 26, 8, 1.35, PIPE, 9999, .5, false],
  ['snowbank', '치운 눈더미', 4, -16, .4, SB, 120, .7], ['snowbank', '치운 눈더미', -16, 14, 1.2, SB, 120, .7], ['snowbank', '치운 눈더미', 14, 42, 0, SB, 120, .7],
  ['play', '놀이터', 4, 14, 0, [6, 3.6, 5], 90, .3], ['ibox', '점령군 상자', 51, 6, .2, BOX, 300, 1], ['kiosk', '변전 상자', 16, -46, 0, KI, 140, .8],
  ['car', '버려진 승용차', -46, -14, .2, CAR, 80, .45], ['car', '버려진 승용차', 48, -12, 1.4, CAR, 80, .45], ['van', '버려진 승합차', -42, 46, .4, [4, 2.4, 2.2], 80, .45], ['car', '불탄 승용차', -4, -1, 2.2, CAR, 80, .45],
  ['wpole', '조명 기둥', 22, -22, 0, POLE, 9999, .2, false], ['wpole', '조명 기둥', -34, 4, 0, POLE, 9999, .2, false],
];
const builders = ctx => { const { K, WC } = ctx; return { ...winterBuilders(ctx),
  // 땅 위로 지나는 도시 난방관(러시아 북쪽 도시의 흔한 모습): 굵은 관 둘과 받침
  pipe(g, c) { const [w] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1, 3, .4); for (const f of [-.55, .55]) { G.cyl(.48, .48, w, 0, 1.75, f, [.52, .53, .55], 9, { axis: 'x' }); for (let i = 0; i < 6; i++) G.box(.12, 1.02, 1.02, -w / 2 + .8 + i * (w - 1.6) / 5, 1.24, f, 'plain', RUST); G.box(w, .1, .5, 0, 2.2, f, 'plain', WHITE); } for (const a of [-w / 2 + 1.4, 0, w / 2 - 1.4]) { G.box(.7, 1.3, 1.9, a, 0, 0, 'conc', CONC); } g.add(G.mesh(WC.wallM)); },
  play(g, c, st, rr) { const G = new WC.Geo(), R = [.7, .2, .14], B = [.16, .36, .6], Yl = [.8, .6, .14]; K.blob(g, 0, 0, 6.6, 5.6, .35); if (st === 3) { for (let i = 0; i < 9; i++) G.box(2 + rr() * 2, .12, .12, (rr() - .5) * 4, .2 + rr() * .5, (rr() - .5) * 4, 'plain', [R, B, Yl][i % 3], { ry: rr() * 3, rz: rr() - .5 }); } else { for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(.14, 3, .14, -1.6 + a * .8, 0, b * .8, 'plain', R); G.box(1.9, .12, 1.9, -1.6, 1.5, 0, 'plain', Yl); if (st < 2) { G.box(2.1, .14, 1.2, -1.6, 3.3, -.5, 'plain', B, { rx: .5, back: 1 }); G.box(2.1, .14, 1.2, -1.6, 3.3, .5, 'plain', B, { rx: -.5, back: 1 }); } G.box(3, .1, .8, .7, .8, 0, 'plain', B, { rz: -.5, back: 1 }); for (const a of [1.2, 2.9]) G.box(.12, 2.3, .12, a, 0, 1.9, 'plain', Yl); G.box(1.9, .12, .12, 2, 2.3, 1.9, 'plain', Yl); } g.add(G.mesh(WC.wallM)); } }; };

async function build(ctx) { const { K, WC, groups, ground, br } = ctx, T = winterTools(ctx), { tone, floor } = T, X = new WC.Geo(), L = new WC.Geo(), q = K.rnd(73), D = await loadData('estate', import.meta.url), S = groups.signs;
  floor(ground, tone(T.snowT, [.4, .45, .54]), -106, 106, -106, 106, 4, 8, .065, (x, z) => { const p = Math.max(0, 1 - Math.abs(z + 26 + 5 * Math.sin(x * .05)) / 8, 1 - Math.abs(z - 27) / 7, 1 - Math.abs(x - 33) / 7), k = (.92 + .07 * Math.sin(x * .11 + 2) * Math.sin(z * .13)) * (1 - .5 * p), g = Math.max(0, Math.sin(x * .045 + Math.sin(z * .06) * 1.4 - z * .02)) ** 2 * .3; return [k * (.97 - g), k * (.98 + g * .7), k * (1 - g * .1)]; } /* g = 눈에 비친 오로라 */, 'yard');
  T.hill(D.hill, { cut: (x, z) => Math.abs(x) < 84 && z > -84, lift: -.4, dim: .9 }); T.city(D.near, { lit: .34, skip: b => b.p.some(([x, z]) => Math.abs(x) < 72 && z > -64) }); await br(); T.far(D.far, { lit: .32, dim: .7 }); await br();
  // 화력 발전소 굴뚝: 빨강·흰 띠, 붉은 등, 세로 불빛 온도계와 숫자
  { const [x, z, y] = D.mark, H = 150, n = 12; for (let i = 0; i < n; i++) { const r = k => 6.5 - 3.4 * k / n; X.cyl(r(i), r(i + 1), H / n, x, y + H * i / n, z, i < 7 ? [.5, .5, .5] : i % 2 ? [.6, .14, .1] : [.75, .75, .74], 12); } for (const h of [.5, .75, 1]) { K.box(S, 3, 2, 3, x, y + H * h, z + 5, K.basic(0xff3a22)); K.glow(S, x, y + H * h, z + 9, 26, 26, 0xff3a22, .6); }
    K.box(S, 3.4, 62, .4, x, y + 40, z + 7.4, K.basic(0x5affd8)); K.glow(S, x, y + 72, z + 9, 34, 96, 0x5affd8, .35); K.sign(S, '-18°', '#06131a', '#7affe0', 34, 15, x + 24, y + 94, z + 8, { glow: 4 });
    for (let i = 0; i < 7; i++) K.glow(S, x + i * 24, y + H + 14 + i * 13, z - 4, 50 + i * 22, 36 + i * 13, 0x6a8a94, .16); }
  for (const x of [-78, 78]) for (const z of [-54, -14, 26]) T.lamp(X, x, z, { h: 8, a: x < 0 ? 0 : Math.PI }); for (const x of [-34, 6, 52]) T.lamp(X, x, -61, { h: 8, a: -Q });
  for (let i = 0; i < 30; i++) { const s = q() < .5 ? -1 : 1, x = s * (72 + q() * 9), z = -58 + q() * 118; birch(X, x, 0, z, 6 + q() * 4, q); }
  groups.buildings.add(X.mesh(WC.wallM)); if (!L.empty) S.add(L.mesh(WC.glowM)); T.aurora({ k: .9, y: 26, h: 200 }); T.snowfall({ n: 700 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-44, 32], [30, -10]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 170, d: 150, x: 0, z: 0 }, license: LICENSE, ...TIME.오로라, builders, build };
