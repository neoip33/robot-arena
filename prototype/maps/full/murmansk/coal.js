// 무르만스크 5 "골리앗 하역기": 석탄 부두(중간 보스). 뒤로 문형 크레인 줄과 물, 건너편 언덕. 물가 선·언덕은 coal-data.json, 석탄 더미·크레인 자리는 추정
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, TIME, plan, loadData, winterTools, winterBuilders } from './kit.js';
import { BLUE, BLACK, PORT, crane, hull, trawler, harborTools, harborBuilders } from './ships.js';
const JOINT = [.13, .14, .16], CO = [18, 6.5, 12], GON = [13.9, 3.4, 3.1], CT = [12.2, 2.6, 2.5], POLE = [1.4, 13, 1.4], JER = [8, 1.8, 2.2], TRK = [7.4, 3.2, 2.6];
const OBJ = [
  ['coal', '석탄 더미', -36, -28, .2, CO, 9999, .8, false], ['coal', '석탄 더미', 32, 24, -.2, CO, 9999, .8, false], ['coal', '석탄 더미', -48, 40, 0, CO, 9999, .8, false], ['coal', '석탄 더미', 52, -26, .1, CO, 9999, .8, false],
  ['gondola', '석탄 화차', -8, -40, 0, GON, 260, .85], ['gondola', '석탄 화차', 8, -40, 0, GON, 260, .85], ['gondola', '탈선한 석탄 화차', -14, 30, .5, GON, 260, .85],
  ['container', '빈 컨테이너', 8, 6, .5, CT, 200, 1], ['container', '빈 컨테이너', -56, 2, 1.4, CT, 200, 1], ['container', '빈 컨테이너', 4, 48, .1, CT, 200, 1],
  ['truck', '석탄 트럭', -22, 4, 1, TRK, 140, .6], ['truck', '석탄 트럭', 34, -8, -.4, TRK, 140, .6], ['jersey', '콘크리트 방호벽', 14, -18, .3, JER, 80, .3], ['jersey', '콘크리트 방호벽', 58, 46, 1.2, JER, 80, .3], ['wpole', '조명 기둥', -20, -14, 0, POLE, 9999, .2, false],
];
const builders = ctx => ({ ...winterBuilders(ctx), ...harborBuilders(ctx) });
async function build(ctx) { const { K, WC, groups, br } = ctx, T = winterTools(ctx), H = harborTools(ctx, T), X = new WC.Geo(), q = K.rnd(55), D = await loadData('coal', import.meta.url), S = groups.signs;
  // 석탄 가루로 검게 물든 큰 콘크리트 판(12m)과 이음새
  H.quay(-300, 156, -83, 130, { wet: .95, mix: (x, z) => Math.max(0, .3 * Math.sin(x * .04 + 1) * Math.sin(z * .05 + 2) + .24) }); H.water({ ice: .14, z: 200 }); T.hill(D.hill, { cut: (x, z) => z > -140 && x < 160, lift: -1 }); T.far(D.far, { lit: .3, dim: .7 }); await br();
  for (let x = -150; x <= 150; x += 12) X.box(.14, .06, 200, x, .06, 20, 'plain', JOINT); for (let z = -78; z <= 120; z += 12) X.box(300, .06, .14, 0, .06, z, 'plain', JOINT);
  for (const z of [-72, -61.4]) { X.box(440, .2, .16, -80, .1, z, 'plain', STEEL); } for (const z of [-41, -39.4]) X.box(300, .2, .14, 0, .1, z, 'plain', STEEL); for (let x = -140; x < 140; x += 1.6) X.box(.3, .1, 2.8, x, .06, -40.2, 'plain', [.2, .16, .13]);
  [[-138, .4], [-84, 2.2], [-24, .9], [30, 1.9], [92, 2.6]].forEach(([x, sl], i) => { const p = crane(X, x, -66.7, 0, sl, PORT, { reach: 25 + i % 3 * 3, hook: 10 + i * 2 }); K.box(S, .8, .8, .8, ...p, K.basic(0xff3a22)); K.glow(S, ...p, 5, 5, 0xff3a22, .6); });
  H.put((G, L) => { hull(G, 170, 25, 13, BLACK, { q, n: 18, wl: 4 }); G.box(18, 14, 22, -66, 13, 0, 'plain', [.66, .66, .62]); G.box(19, .4, 23, -66, 27, 0, 'plain', WHITE); G.box(5, 6, 5, -72, 27, 0, 'plain', BLUE); for (let i = 0; i < 5; i++) G.box(17, 1.6, 17, -42 + i * 21, 13, 0, 'plain', [.42, .2, .13]); for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const x = -73 + i * 2.4, y = 14 + r * 3.2; L.quad([x, y, 11.1], [x + 1.2, y, 11.1], [x + 1.2, y + 1.1, 11.1], [x, y + 1.1, 11.1], 'lit' + i % 3, [.2, .3, .8, .75], q() < .5 ? [1, .85, .6] : [.16, .18, .22]); } }, 6, -7, -100, 0);
  H.put(G => trawler(G, 58, [.1, .24, .4], q), 150, -5, -150, .3);
  // 먼지 막이 그물벽과 뒤쪽 큰 석탄 산
  for (let z = -56; z < 80; z += 8) for (const x of [-104, 108]) { X.box(.6, 17, .6, x, 0, z, 'plain', STEEL); X.box(.2, 14, 7.6, x, 2.4, z + 4, 'plain', [.22, .32, .36]); } for (const [x, z, w, h] of [[-86, -20, 30, 13], [90, -8, 32, 15], [-88, 34, 28, 11], [92, 44, 26, 12]]) WC.heap(X, x, z, w, 34, h * 1.4, q, 20, [.1, .1, .115]);
  for (const x of [-60, 0, 60]) T.lamp(X, x, -78, { h: 12, a: -Q }); groups.buildings.add(X.mesh(WC.wallM)); T.snowfall({ n: 2600, wind: [7, 1], fall: 3 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-34, 14], [30, -40 + 18]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 200, d: 150, x: 0, z: 0 }, license: LICENSE, ...TIME.눈보라, builders, build };
