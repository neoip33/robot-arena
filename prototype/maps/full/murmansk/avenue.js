// 무르만스크 9 "배급 거리": 레닌 대로(중간 보스). 파스텔 색 석조 건물 거리와 무궤도전차, 줄지어 선 배급차. 둘레 건물·길은 avenue-data.json, 배급차는 가상
// 카메라 쪽 실제 건물 두 채는 무너진 것으로 하고 모퉁이만 남김
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, TIME, plan, loadData, winterTools, winterBuilders, birch } from './kit.js';
import { harborBuilders } from './ships.js';
const TB = [11.6, 3.7, 2.6], RT = [7.6, 3.4, 2.6], HS = [16, 14, 12.4], KI = [6, 3.4, 4], SB = [9, 2.6, 4.4], CAR = [4.4, 1.6, 2], POLE = [1.4, 13, 1.4], JER = [8, 1.8, 2.2];
const OBJ = [
  ...[-52, -41, -30, -19].map(x => ['ration', '배급차', x, -46, 0, RT, 160, .8]), ...[24, 35, 46].map(x => ['ration', '배급차', x, 8, 0, RT, 160, .8]),
  ['trolley', '멈춘 무궤도전차', 10, -24, .3, TB, 240, .85], ['trolley', '불탄 무궤도전차', -34, -16, -.4, TB, 240, .85], ['trolley', '멈춘 무궤도전차', 50, -34, .1, TB, 240, .85],
  ['whouse', '남은 건물 모퉁이', -48, 26, 0, HS, 900, 1], ['whouse', '남은 건물 모퉁이', 46, 36, 0, HS, 900, 1], ['kiosk', '배급소 창구', -12, 10, .1, KI, 140, .8], ['kiosk', '신문 가판대', 28, -48, 0, KI, 140, .8],
  ['snowbank', '치운 눈더미', 6, 30, .3, SB, 120, .7], ['snowbank', '치운 눈더미', 26, -10, 1.2, SB, 120, .7], ['jersey', '콘크리트 방호벽', -8, -8, .7, JER, 80, .3], ['jersey', '콘크리트 방호벽', -20, 44, .1, JER, 80, .3], ['car', '버려진 승용차', 22, 50, .3, CAR, 80, .45], ['car', '버려진 승용차', -58, -4, 1.2, CAR, 80, .45], ['wpole', '조명 기둥', 0, -52, 0, POLE, 9999, .2, false],
];
const builders = ctx => ({ ...winterBuilders(ctx), ...harborBuilders(ctx) });
async function build(ctx) { const { K, WC, groups, ground, br } = ctx, T = winterTools(ctx), X = new WC.Geo(), q = K.rnd(99), D = await loadData('avenue', import.meta.url), S = groups.signs, mix = T.roadMix(D.roads.filter(r => r[0] > 6).concat([[22, [[-240, -36], [240, -36]]]]));
  T.floor(ground, T.tone(T.snowT, [.42, .46, .52]), -230, 230, -150, 120, 3, 8, .065, (x, z) => { const k = (.92 + .07 * Math.sin(x * .08 + 2) * Math.sin(z * .1)) * (1 - mix(x, z)); return [k * .97, k * .98, k]; }, 'yard');
  T.hill(D.hill, { cut: (x, z) => z > -150 && Math.abs(x) < 220, lift: -1.4 }); T.city(D.near, { lit: .3, skip: b => b.p.some(([x, z]) => Math.abs(x) < 74 && z > -58) }); await br(); T.far(D.far, { lit: .3, dim: .8 }); await br();
  // 1층 가게 간판(지어낸 상호)과 처마 불빛, 똑같은 간격의 배급 안내판
  [['Тихая морошка', -44], ['Ворчливый чайник', -8], ['Шерстяной кит', 30]].forEach(([t, x], i) => K.sign(S, t, ['#1c3a4a', '#4a2418', '#23402e'][i], '#ffe9c0', 13, 2, x, 4.9, -58.4, { glow: 1.2 })); for (let x = -64; x < 68; x += 8) K.glow(S, x, 2.4, -57.6, 7, 5, 0xffc478, .28);
  for (let x = -84; x <= 84; x += 28) T.lamp(X, x, -56, { h: 8.5, a: -Q }); for (let x = -96; x <= 96; x += 12) if (Math.abs(x) > 6) birch(X, x, 0, -57.4 + q(), 6 + q() * 3, q);
  // 무궤도전차 줄: 길 위 약 9m로 높여 그림(실제 약 6m, 기체가 지나가야 해서). 두 칸은 끊어짐
  for (let i = 0; i < 8; i++) { const x = -112 + i * 32; for (const z of [-58, -16]) X.cyl(.18, .14, 14, x, 0, z, STEEL, 6); X.box(.07, .07, 42, x, 13.4, -37, 'plain', DK); if (i !== 3 && i !== 5) for (const z of [-43, -42.3, -32, -31.3]) X.box(32, .06, .06, x + 16, 13.3, z, 'plain', DK); }
  WC.heap(X, -92, 30, 30, 40, 9, q, 30, [.5, .42, .36]); WC.heap(X, 94, 26, 30, 44, 8, q, 30, [.46, .44, .36]); groups.buildings.add(X.mesh(WC.wallM)); T.snowfall({ n: 2600, wind: [6, 1], fall: 3 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-32, 6], [40, -14]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 200, d: 170, x: 0, z: 0 }, license: LICENSE, ...TIME.눈보라, builders, build };
