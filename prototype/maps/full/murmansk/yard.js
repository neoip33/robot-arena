// 무르만스크 7 "쇄빙조": 어항 안쪽 배 수리 부두(정예). 뒤로 뜬 도크에 올린 배. 물가·건물은 yard-data.json, 도크·받침 자리는 추정
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, TIME, plan, loadData, winterTools, winterBuilders } from './kit.js';
import { YEL, BLUE, RED, BLACK, beam, crane, trawler, harborTools, harborBuilders } from './ships.js';
const HB = [10, 10, 8], CT = [12.2, 2.6, 2.5], CR = [4, 3, 3], PR = [6, 6, 3], JER = [8, 1.8, 2.2], TRK = [7.4, 3.2, 2.6], POLE = [1.4, 13, 1.4], HS = [16, 14, 12.4], BOX = [6.1, 2.6, 2.5];
const OBJ = [
  ['hullblk', '잘린 선체 조각', -26, -24, .3, HB, 9999, 1, false], ['hullblk', '잘린 선체 조각', 28, 18, -.4, HB, 9999, 1, false], ['hullblk', '잘린 선체 조각', -34, 32, 1.2, HB, 9999, 1, false], ['hullblk', '잘린 선체 조각', 48, -36, .1, HB, 9999, 1, false],
  ['prop', '떼어 놓은 추진기', 2, -36, .2, PR, 9999, .6, false], ['prop', '떼어 놓은 추진기', 6, 34, 1, PR, 9999, .6, false],
  ['whouse', '수리창', -56, -4, 0, [14, 12, 12.4], 900, 1], ['container', '부품 컨테이너', 10, -8, .5, CT, 200, 1], ['container', '부품 컨테이너', 50, 46, .1, CT, 200, 1], ['container', '부품 컨테이너', -46, -48, 0, CT, 200, 1],
  ['ibox', '점령군 상자', -8, 12, .3, BOX, 300, 1], ['truck', '버려진 트럭', 54, -8, 1.2, TRK, 140, .6], ['crates', '철판 묶음', -20, 4, .4, CR, 100, .6], ['crates', '철판 묶음', 26, -18, .1, CR, 100, .6], ['jersey', '콘크리트 방호벽', -12, 50, .2, JER, 80, .3], ['wpole', '조명 기둥', 20, -52, 0, POLE, 9999, .2, false], ['wpole', '조명 기둥', -58, 48, 0, POLE, 9999, .2, false],
];
const builders = ctx => ({ ...winterBuilders(ctx), ...harborBuilders(ctx) });
async function build(ctx) { const { K, WC, groups, br } = ctx, T = winterTools(ctx), H = harborTools(ctx, T), X = new WC.Geo(), q = K.rnd(77), D = await loadData('yard', import.meta.url), S = groups.signs;
  H.quay(-170, 190, -78, 110, { wet: .62 }); H.water({ ice: .75, z: 200 }); T.hill(D.hill, { cut: (x, z) => z > -260 && Math.abs(x) < 200, lift: -1 }); T.city(D.near, { lit: .18, skip: b => b.p.some(([x, z]) => Math.abs(x) < 80 && z > -90 || z < -76) }); T.far(D.far, { lit: .3, dim: .8 }); await br();
  // 뜬 도크(약 120×40m): 양옆 벽과 그 안에 올린 붉은 어선
  { const z = -116; X.box(122, 4.4, 40, -10, -3.4, z, 'plain', RED.map(v => v * .8)); X.box(122, 5, 4.4, -10, 1, z + 18, 'plain', BLUE); X.box(122, 15, 4.4, -10, 1, z - 18, 'plain', BLUE); for (const [f, h] of [[18, 6], [-18, 16]]) X.box(122.4, .3, 4.8, -10, h, z + f, 'plain', WHITE); for (let x = -68; x < 50; x += 7.6) { X.box(.5, 14, .4, x, 1.4, z - 15.7, 'plain', BLUE.map(v => v * .7)); X.box(.5, 4.6, .4, x, 1.2, z + 20.3, 'plain', BLUE.map(v => v * .7)); } for (let x = -60; x < 44; x += 16) { K.box(S, 1.6, .3, .2, x, 14.4, z - 15.5, K.basic(0xf2f6ff)); K.glow(S, x, 14.4, z - 15, 9, 6, 0xe8f2ff, .5); } for (const x of [-71, 51]) { X.box(3, 20, 4.4, x, 1, z - 18, 'plain', BLUE.map(v => v * .85)); X.box(3, 7, 4.4, x, 1, z + 18, 'plain', BLUE.map(v => v * .85)); }
    H.put(G => trawler(G, 86, [.42, .12, .08], q), -10, 2, z, .02); for (let x = -40; x < 24; x += 6) X.box(1.6, 1.4, 6, x, 1, z, 'plain', [.3, .22, .15]); }
  for (const [x, sl, col] of [[-96, .8, YEL], [74, 2, BLUE], [128, 1.2, YEL]]) { const p = crane(X, x, -66, 0, sl, col, { reach: 22 }); K.box(S, .8, .8, .8, ...p, K.basic(0xff3a22)); K.glow(S, ...p, 5, 5, 0xff3a22, .6); } for (const z of [-71.3, -60.7]) X.box(360, .2, .16, 10, .1, z, 'plain', STEEL);
  H.put(G => trawler(G, 60, [.1, .24, .42], q), 116, -5, -98, .05); H.put(G => trawler(G, 52, [.12, .3, .26], q), -140, -5, -104, 3.1); H.put(G => trawler(G, 64, BLACK, q), 60, -5, -190, .1);
  for (let i = 0; i < 8; i++) { const x = 84 + i % 3 * 14, z = -30 + Math.floor(i / 3) * 6; X.box(12.2, 2.6, 2.5, x, i % 2 * 2.6, z, 'plain', [RED, BLUE, YEL][i % 3]); } for (const x of [-40, 8, 56]) T.lamp(X, x, -76, { h: 11, a: -Q });
  groups.buildings.add(X.mesh(WC.wallM)); T.snowfall({ n: 1200 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-32, 8], [34, 2]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 200, d: 150, x: 0, z: 0 }, license: LICENSE, ...TIME.새벽, builders, build };
