// 무르만스크 10 "세 개의 불": 쇄빙선 옆 부두(도시 보스 즈메이, 키 14.5m·폭 11.4m·길이 16m). 길은 20m 넘게 비움
// 서 있는 선체 조각 넷은 부서지지 않는 엄폐(보스 포격을 피하는 곳, docs/stages/3-murmansk.md). 쇄빙선은 부서지지 않는 배경, 싸움터 부두는 실제보다 넓힘(추정)
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, TIME, plan, loadData, winterTools, winterBuilders } from './kit.js';
import { YEL, BLUE, beam, icebreaker, crane, trawler, harborTools, harborBuilders } from './ships.js';
const HB = [12, 11, 8], CT = [12.2, 2.6, 2.5], CR = [4, 3, 3], JER = [8, 1.8, 2.2], POLE = [1.4, 13, 1.4], TRK = [7.4, 3.2, 2.6];
const OBJ = [
  ['hullblk', '서 있는 선체 조각', -28, -18, .25, HB, 9999, 1, false], ['hullblk', '서 있는 선체 조각', 28, 18, .25, HB, 9999, 1, false], ['hullblk', '서 있는 선체 조각', 30, -34, -.3, HB, 9999, 1, false], ['hullblk', '서 있는 선체 조각', -30, 34, -.3, HB, 9999, 1, false],
  ['container', '화물 컨테이너', -58, 6, Q, CT, 200, 1], ['container', '화물 컨테이너', 59, -8, Q, CT, 200, 1], ['container', '화물 컨테이너', 0, 50, 0, CT, 200, 1], ['truck', '불탄 트럭', 0, -48, .2, TRK, 140, .6], ['crates', '화물 상자', -58, -46, .3, CR, 100, .6], ['crates', '화물 상자', 58, 46, .3, CR, 100, .6], ['wpole', '조명 기둥', -56, 50, 0, POLE, 9999, .2, false], ['wpole', '조명 기둥', 60, -50, 0, POLE, 9999, .2, false],
];
const builders = ctx => ({ ...winterBuilders(ctx), ...harborBuilders(ctx) });
async function build(ctx) { const { K, WC, groups, br } = ctx, T = winterTools(ctx), H = harborTools(ctx, T), X = new WC.Geo(), q = K.rnd(101), D = await loadData('pier', import.meta.url), S = groups.signs;
  H.quay(-130, 130, -68, 110, { wet: .7 }); H.water({ ice: .14, z: 200 }); T.hill(D.hill, { cut: (x, z) => z > -300 && Math.abs(x) < 320, lift: -1 }); T.city(D.near, { lit: .24, skip: b => b.p.some(([x, z]) => Math.abs(x) < 135 && z > -120) }); T.far(D.far, { lit: .34, dim: .8 }); await br();
  H.put((G, L) => icebreaker(G, L, q), 0, -7, -86, 0); for (const [x, y] of [[8, 60], [-30, 47]]) { K.box(S, .8, .8, .8, x, y - 7 + .4, -86, K.basic(0xff3a22)); K.glow(S, x, y - 6.6, -85, 9, 9, 0xff3a22, .7); }
  for (const x of [-36, 30]) { X.box(3, .3, 9, x, 4.6, -70, 'plain', STEEL, { rx: .3, back: 1, under: 1 }); for (const s of [-1.4, 1.4]) beam(X, [x + s, 3.2, -65.6], [x + s, 7.4, -74], .14, WHITE); } for (const x of [-56, -14, 14, 52]) beam(X, [x, .8, -67.6], [x * 1.12, 7, -73.6], .16, [.5, .46, .36]);
  // 부두 시계탑(여객 터미널 쪽)과 크레인, 멀리 선 배
  X.box(7, 22, 7, -108, 0, -52, 'conc', [.62, .6, .54]); X.box(7.6, .5, 7.6, -108, 22, -52, 'plain', WHITE); K.box(S, 3.6, 3.6, .2, -108, 16, -48.4, K.basic(0xfff2d0)); X.box(.3, 1.6, .1, -108, 17.8, -48.2, 'plain', [.05, .05, .05]); X.box(1.2, .3, .1, -107.5, 17.7, -48.2, 'plain', [.05, .05, .05]);
  for (const [x, sl, c] of [[96, 2.2, YEL], [122, 1.1, BLUE]]) { const p = crane(X, x, -52, 0, sl, c, { reach: 24 }); K.glow(S, ...p, 6, 6, 0xff3a22, .7); } H.put(G => trawler(G, 60, [.4, .12, .08], q), 118, -5, -120, .3); H.put(G => trawler(G, 56, [.1, .24, .4], q), -130, -5, -130, 2.9);
  for (const x of [-72, -24, 24, 72]) T.lamp(X, x, -64, { h: 11, a: Q }); groups.buildings.add(X.mesh(WC.wallM)); T.aurora({ k: .9, y: 26, h: 200 }); T.snowfall({ n: 900 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-46, 2], [44, 0]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 200, d: 150, x: 0, z: 0 }, license: LICENSE, ...TIME.오로라, builders, build };
