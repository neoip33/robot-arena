// 부산 5번 칸 "포대장의 부두" 전장: 감만 부두 안벽(노을). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.0741, 북위 35.10487. 지도를 -305.8도 돌려 화면 북쪽 = 안벽을 따라 북서쪽(방위 306도). 왼쪽이 바다, 정면에 부산항대교
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.0741046 --lat 35.1048746 --rot=-305.8 --r 2600 --south 300 --clear=-66,-150,140,120 --dem 5200 --step 130 → place-sea.py --r 5000
// 고증: 부산항대교 사장교 258+540+258m, 두 주탑 자리와 진입교 길(실측: 지도), 주탑 약 190m·상판 66m(공개 자료), 다이아몬드 세부(추정). 안벽에서 가까운 주탑까지 약 700m, 실제 거리 그대로
//   컨테이너 40피트 12.2×2.44×2.6m, 3단 7.8m(실측 규격). 안벽 크레인 다리 간격 30.5m, 높이 42m, 팔 46m(일반적인 크기로 추정). 크레인 색과 컨테이너 배치는 지어냄
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, cityOf, builders as base, sea, harborBridge, quayCrane, cargoShip } from '../kit/busan-kit.js';
const V = import.meta.url;
const BLD = [[-46, 43.6, 6, 4, 1, 2, 1], [54.4, 4, 6, 5, 2, 5, 1]];
const W3 = [24.4, 7.8, 5], S3 = [12.2, 7.8, 5], W2 = [24.4, 5.2, 5], LEG = [2.4, 15, 6];
const OBJ = [
  ['leg', '크레인 다리', -62.7, -23, 0, LEG, 9999, .9, false], ['leg', '크레인 다리', -62.7, -5, 0, LEG, 9999, .9, false], ['leg', '크레인 다리', -32.5, -23, 0, LEG, 9999, .9, false], ['leg', '크레인 다리', -32.5, -5, 0, LEG, 9999, .9, false],
  ['cstack', '컨테이너 벽', -8, -38, Q, W3, 700, 1], ['cstack', '컨테이너 벽', -8, 6, Q, W3, 700, 1], ['cstack', '컨테이너 벽', -11, 45, Q + .04, S3, 500, 1],
  ['cstack', '컨테이너 벽', 15, -57.5, 0, S3, 500, 1], ['cstack', '컨테이너 벽', 19, -18, Q, W3, 700, 1], ['cstack', '컨테이너 벽', 19, 28, Q, W2, 600, 1],
  ['cstack', '컨테이너 벽', 46, -36, Q, W3, 700, 1], ['cstack', '컨테이너 벽', 46, 47.8, Q, W2, 600, 1],
  ['lattice', '붉은 감시탑', 62.3, -18, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', -62.3, 24, 0, SZ.tower, 150, .4],
  ['jersey', '콘크리트 방호벽', -46, -44, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -46, 10, -.05, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -24, 26, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 32, 8, .1, SZ.jersey, 80, .3],
  ['container', '떨어진 컨테이너', -24, -58.7, 0, SZ.box20, 300, 1], ['container', '떨어진 컨테이너', 33, -17, 1.2, SZ.box20, 300, 1], ['van', '버려진 승합차', 4, 58.8, 0, SZ.van, 80, .45], ['car', '불탄 승용차', 3, 27, .4, SZ.car, 80, .45],
];
const covers = coversOf(OBJ), city = cityOf(BLD), HZ = 0xc98a62;
const builders = ctx => ({ ...base(ctx), leg(g) { ctx.K.blob(g, 0, 0, 5, 8, .5); } });   // 다리 그림은 build의 quayCrane

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-port.json', V))).json(), P = makePlaceKit(ctx, { seed: 505, look: [1, .8, .68], gnd: [.56, .5, .46], war: .2, dmg: .3, lit: .05, sun: [-.6, -.4], warm: [[3, 27, 20, .3], [-20, -8, 24, .15]] }), { X, q } = P;
  P.towers(D.near, { skip: (x, z, b) => (x > -66 && x < 120 && z < 120 && z > -420) || (x > 60 && x < 700 && z > -560 && b.h < 30) }); await ctx.br(); P.hills(D.dem, { near: 1000, far: 9000, haze: HZ, haze0: .18, col: [.22, .2, .15], rock: [.42, .34, .28], rockAt: 380 });
  sea(ctx, P, D, { deep: 0x2a3444, mid: 0x5a5458, sky: 0xc08868, sun: [-.75, .12, -.65], glint: 0xffb060, glintK: 1.4, y: -2.6 });
  harborBridge(P, [-113, -689], [-649, -758.6], [[[[143.9, -656], [193.1, -637.3], [264.4, -599.9], [347.3, -519.2], [395.6, -423.2], [428.1, -186.6]], 64, 24], [[[-906.4, -792.4], [-1361.1, -877.5], [-1552.1, -901.3]], 64, 30]], { col: [.95, .84, .76] }); await ctx.br();
  // 부두 바닥과 안벽
  P.floor('concrete', -66, 180, -420, 200, { step: 8, col: [.92, .9, .88] }); P.floor('concrete', 180, 700, -560, 400, { y: P.Y - .1, step: 60, col: [.8, .78, .76] }); P.floor('concrete', 140, 330, -640, -420, { y: P.Y - .1, step: 40, col: [.8, .78, .76] }); X.box(1.6, 3.2, 620, -66.4, -2.9, -110, 'conc', [.42, .4, .38]); X.box(.8, .35, 620, -65.6, .08, -110, 'plain', [.72, .56, .1]);
  for (let i = 0; i < 60; i++) { const z = -410 + i * 10; X.cyl(.7, .7, 2.4, -67.8, -2.4, z, [.05, .05, .06], 8); if (i % 2) X.cyl(.32, .5, .8, -64.6, .1, z, [.6, .42, .08], 8); }
  for (const x of [-62.7, -32.5]) { P.mark(x - .1, -420, x + .1, 180, 0x4a4642); for (const s of [-1.6, 1.6]) P.mark(x + s - .08, -420, x + s + .08, 180, P.YELLOW); } for (const x of [-56, -50.5, -45, -39.5]) P.lane(x, -400, 180); for (const x of [-26, -16, 2, 11, 27, 38]) P.lane(x, -400, 180, { gap: 0, col: P.YELLOW, lost: .2 }); P.arrow(-21, -8, 0); P.arrow(-21, 40, 0); P.roadText('천천히', -21, 8, 3, 7);
  // 안벽 크레인: 전장 안 하나(멈춤, 컨테이너를 매단 채), 너머로 줄지어 선 것들
  quayCrane(P, -47.6, -14, { gx: 30.2, hang: 23 }); [[-104, 1], [-168, 2], [-236, 1], [-310, 0]].forEach(([z, b], i) => quayCrane(P, -47.6, z, { gx: 30.2, boom: b, col: i % 2 ? [.2, .36, .5] : [.78, .3, .1] })); await ctx.br();
  // 배와 멀리 쌓인 컨테이너
  cargoShip(P, -92, -230, -Q, 210, { y: -4, hull: [.13, .19, .28] }); cargoShip(P, -420, -420, .5, 170, { y: -4, hull: [.4, .12, .08] }); cargoShip(P, -700, -200, .2, 150, { y: -4, hull: [.1, .22, .2] });
  const PAL = [[.62, .2, .12], [.12, .3, .48], [.16, .42, .36], [.7, .46, .12], [.55, .56, .55], [.36, .14, .16]]; for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { const x = -8 + i * 27, z = -78 - j * 24; if (x > 100 && z > -120 || q() < .12) continue; for (let k = 0; k < 2; k++) for (let m = 0; m < 2; m++) { const h = 1 + Math.floor(q() * 4); for (let y = 0; y < h; y++) X.box(2.4, 2.54, 11.9, x - 1.25 + k * 2.5, y * 2.6, z - 6 + m * 12.2, y % 2 ? 'pn0' : 'plain', PAL[Math.floor(q() * 6)].map(v => v * (.8 + q() * .35))); } }
  for (let j = 0; j < 9; j++) { const z = -40 + j * 24, h = 2 + Math.floor(q() * 3); for (const x of [76, 100, 124]) for (let y = 0; y < h; y++) X.box(4.9, 2.54, 23, x, y * 2.6, z, 'plain', PAL[Math.floor(q() * 6)]); }
  // 불 밝힌 조명탑, 가로등, 크기 자
  for (const [x, z] of [[66, -90], [-26, -130], [96, 90], [66, -200]]) { X.box(.7, 30, .7, x, 0, z, 'plain', [.4, .4, .42]); X.box(5, 1.2, 1.2, x, 30, z, 'plain', [.3, .3, .32]); for (const s of [-1.8, -.6, .6, 1.8]) P.L.box(.9, .7, .2, x + s, 30.2, z + .7, 'plain', [1.7, 1.45, 1.1]); }
  P.bollards(-29.5, 34, 56, 2.4); for (const [x, z] of [[-14, 22], [28, 50], [36, -56]]) for (let k = 0; k < 4; k++) X.cyl(.36, .16, .8, x + k * 1.4, P.Y, z, [.9, .34, .06], 8);
  for (const [x, z, r] of [[-20, -12, 3.6], [-46, -30, 3], [6, -36, 3], [32, -44, 3], [33, 26, 3.4], [-28, 12, 2.8], [4, 44, 3], [-48, 24, 3]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[-46, 33, 10, 4, .8], [55, 15, 10, 4, .8], [68, -40, 8, 14, 1.4]]) P.heap(x, z, w, d, h); P.debris(62, 60, 190);
  for (const [x, z, r, f] of [[-20, -76, 1.5], [70, 30, .4, 1], [-52, 72, 1.6]]) P.wreck(x, z, r, f);
  for (const [x, y, z, s] of [[3, 1.2, 27, 1.9], [46, 6, 48, 2.4], [-40, 1, -168, 5]]) P.fire(x, y, z, s); for (const a of [[3, 2, 27, 1.8, 18, 6], [47, 7, 48, 4, 40, 11], [-40, 3, -170, 9, 90, 11], [260, 30, -420, 20, 140, 9]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-24, 48], B: [32.5, -50] } }, sides: [], covers, cam: { el: [9, 12], lift: [.32, .38] },
  weather: { sky: { top: 0x3c4468, mid: 0xb0705c, horizon: 0xf4a458, ground: 0x5a4a40, sunDir: [-.75, .12, -.65], sunColor: 0xffc070, sunSize: 1100, sunGlow: 1.3, stars: 0, clouds: .8, cloudColor: 0x9a6458 }, env: envOf(HZ, 180, 3000) },
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
