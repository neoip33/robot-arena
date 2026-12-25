// 부산 6번 칸 "비탈 계단 마을" 전장: 감천문화마을(낮). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.01049, 북위 35.098. 지도를 -215도 돌려 화면 북쪽 = 골짜기 아래 감천항 쪽(방위 215도)
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.0104902 --lat 35.0979976 --rot=-215 --r 700 --south 160 --clear=-66,-62,66,62 --dem 3000 --step 50 → place-village.py --r 450
// 고증(docs/cities/부산/고증.md): 둘레 집의 자리·윤곽과 땅 높이는 자료 그대로. 층수(1~3층, 한 층 2.75m)·벽 색·옥상 색은 추정(파란 지붕과 파랑·노랑 물탱크가 이 마을의 얼굴). 마을버스 높이 2.8m
//   싸움터는 평평하게 깎고, 비탈은 축대와 계단식 지붕(4족이 오름)으로 옮겨 놓음. 집 사이 길은 실제보다 넓힘(게임용)
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, builders as base, hillCovers, terrain, hillHouses, smallHouses, farDem, wirePoles } from '../kit/busan-kit.js';
const V = import.meta.url, G1 = 9999;
const OBJ = [
  ['terr', '돌축대', -46, -30, 0, [16, 4.2, 9], G1, 1, false], ['ghouse', '계단식 집', -46, -39.1, 0, [16, 7.4, 9], 500, 1],
  ['ghouse', '계단식 집', -45, 12.6, 0, [14, 3.6, 9], 350, 1], ['ghouse', '계단식 집', -45, 3.5, 0, [14, 6.4, 9], 500, 1],
  ['ghouse', '계단식 집', -13, -14, 0, [10, 6.4, 12], 500, 1], ['ghouse', '계단식 집', -22.6, -14, 0, [9, 3.6, 12], 350, 1],
  ['ghouse', '계단식 집', -17, 36, 0, [14, 6.4, 10], 500, 1], ['ghouse', '계단식 집', -17, 26.9, 0, [14, 3.6, 8], 350, 1],
  ['terr', '돌축대', 18, -34, 0, [16, 4.2, 9], G1, 1, false], ['ghouse', '계단식 집', 18, -43.1, 0, [16, 7.4, 9], 500, 1],
  ['ghouse', '계단식 집', 14.5, 5, 0, [10, 3.6, 14], 350, 1], ['ghouse', '계단식 집', 24.6, 5, 0, [10, 6.4, 14], 500, 1],
  ['ghouse', '계단식 집', 58, -22, 0, [12, 6.4, 12], 500, 1], ['ghouse', '계단식 집', 58, 14, 0, [12, 3.6, 10], 350, 1],
  ['terr', '돌축대', 41, 36, 0, [14, 4.2, 9], G1, 1, false], ['ghouse', '계단식 집', 41, 45.1, 0, [14, 7.4, 9], 500, 1],
  ['citybus', '멈춰 선 마을버스', -4, 9, Q + .1, [7, 2.8, 2.1], 180, .8], ['lattice', '붉은 감시탑', -62.3, -12, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 62.3, 34, 0, SZ.tower, 150, .4],
  ['jersey', '콘크리트 방호벽', -28, -44, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 41, -6, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 10, 34, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 0, -30, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -46, 34, .1, SZ.jersey, 80, .3],
  ['car', '불탄 승용차', 38, -46, .4, SZ.car, 80, .45], ['truck', '세워 둔 용달차', 8, 58.7, 0, [5.2, 2.4, 2.2], 140, .7], ['container', '점령군 컨테이너', -60.7, 58.6, 0, SZ.box20, 300, 1],
];
const covers = coversOf(OBJ), HZ = 0xbcd2e2;
const builders = ctx => ({ ...base(ctx), ...hillCovers(ctx) });

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-gamcheon.json', V))).json(), P = makePlaceKit(ctx, { seed: 606, look: [1, .99, .96], gnd: [.62, .6, .56], war: .1, dmg: .16, lit: 0, sun: [.5, .4], warm: [[38, -46, 18, .25]] }), { X, q } = P, { THREE, groups } = ctx;
  const SM = smallHouses(D), HS = [...D.near, ...SM].map(b => b.p[0]), byH = (x, z, r) => HS.some(p => Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r);
  const { G } = terrain(ctx, P, D.dem, { fade: 46, reach: 1000, floor: -104, tone: [.7, .68, .64], col: (x, z, s, y) => { const n = .86 + .16 * Math.sin(x * .13) * Math.sin(z * .17), v = byH(x, z, 17); return v ? [n, n * .97, n * .9] : [.42 * n, .52 * n, .27 * n]; } }); await ctx.br();
  const HH = hillHouses(P, G, [...D.near, ...SM], { skip: (x, z, b) => Math.hypot(x, z) > 640, fine: 210, big: b => b.h > 15 }); await ctx.br();
  // 숲: 집이 없는 비탈
  let n = 0; for (let i = 0; i < 5200 && n < 900; i++) { const a = q() * 6.283, r = 90 + q() * 620, x = Math.cos(a) * r, z = Math.sin(a) * r * (z0 => z0 < 0 ? 1 : .4)(Math.sin(a)); if (Math.abs(x) < 76 && Math.abs(z) < 72 || byH(x, z, 13)) continue; const h = 7 + q() * 6, y = G(x, z), c = [[.16, .27, .1], [.2, .31, .11], [.13, .23, .09], [.27, .31, .12]][Math.floor(q() * 4)]; if (r < 200) P.tree(x, z, h, { y: y - .3, leaf: q() < .6 ? 'pine' : 'zelkova', n: 60, bare: 0 }); else { X.cyl(h * .5, h * .12, h * .62, x, y + h * .3, z, c, 6); X.cyl(h * .3, h * .5, h * .34, x, y + h * .05, z, c.map(v => v * .7), 6); } n++; } await ctx.br();
  P.hills(farDem(D.dem, 1000), { near: 900, far: 5200, haze: HZ, haze0: .3, col: [.24, .34, .17], rock: [.45, .44, .38], rockAt: 400 });
  P.water({ x0: -4000, x1: 4000, z0: -5200, z1: -1060, y: -118, deep: 0x5a86a4, mid: 0x7fa8c0, sky: 0xc4dcea, glint: 0xffffff, glintK: .3 });
  // 바닥: 산비탈 길 두 갈래, 마당
  P.floor('concrete', -66, 66, -62, 62, { step: 8, col: [.98, .96, .92] }); P.pad('asphalt', [[-9, 62], [6, 62], [5, 20], [-2, -20], [-6, -62], [10 - 30, -62], [-9, -20]].map(p => p), { y: P.Y + .02 }); P.pad('asphalt', [[2, 26], [36, 26], [50, -4], [44, -62], [29, -62], [34, -8], [28, 16], [4, 16]], { y: P.Y + .03 });
  for (let i = 0; i < 9; i++) P.mark(-2.2 + i * 1 - 2, 48, -1.7 + i * 1 - 2, 52, 0xe8e6dc); wirePoles(P, [[-26, 64], [-27, 18], [-30, -4], [-30, -30], [-26, -66], [-30, -110], [-44, -160]], G); wirePoles(P, [[50, 64], [50, 26], [48, 0], [49, -34], [52, -70], [66, -112], [90, -160]], G); wirePoles(P, [[-72, 40], [-74, 0], [-76, -40], [-92, -90]], G);
  // 난간, 화분, 계단
  for (const x of [-65.4, 65.4]) for (let z = -60; z < 60; z += 3) { X.box(.08, 1.1, .08, x, 0, z, 'plain', [.25, .52, .7]); X.box(.07, .07, 3, x, 1.05, z + 1.5, 'plain', [.25, .52, .7]); X.box(.07, .07, 3, x, .6, z + 1.5, 'plain', [.25, .52, .7]); } for (let x = -64; x < 64; x += 3) if (Math.abs(x + 14) > 7 && Math.abs(x - 38) > 8) { X.box(.08, 1.1, .08, x, 0, -61.4, 'plain', [.25, .52, .7]); for (const y of [.6, 1.05]) X.box(3, .07, .07, x + 1.5, y, -61.4, 'plain', [.25, .52, .7]); }
  for (const [x, z] of [[-34, 18], [-6, -4], [32, 14], [30, -30], [-10, 44], [50, 22], [-36, -4]]) for (let k = 0; k < 4; k++) { X.box(.6, .45, .45, x + k * .8, .1, z, 'plain', [[.62, .28, .16], [.86, .84, .78], [.2, .45, .66]][k % 3]); X.cyl(.42, .05, .55, x + k * .8, .5, z, [.2, .42, .16], 6); } P.busStop(9, 40, 1); P.roadSign(-13, -60.6, 0, ['감천문화마을'], { w: 6, h: 1.6 });
  for (const [x, z, r] of [[-30, 48, 3], [4, -44, 3], [36, 22, 3], [-32, -20, 2.8], [48, -42, 3], [-6, 20, 2.8]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-30, 24, 6, 4, .8], [28, -20, 7, 4, .8], [56, 0, 8, 4, .8], [-56, -50, 8, 5, .9]]) P.heap(x, z, w, d, h, 12, [1, .9, .82]); P.debris(62, 60, 190);
  for (const [x, y, z, s] of [[38, 1.2, -46, 1.9], [130, G(130, -110) + 7, -110, 4]]) P.fire(x, y, z, s); for (const a of [[38, 2, -46, 1.8, 18, 6], [130, G(130, -110) + 9, -110, 6, 60, 11], [-160, G(-160, -210) + 6, -210, 7, 80, 10]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city: [], tower: [], lamps: [], spawn: { A: [-34, 53], B: [38, -56] } }, sides: [], covers, cam: { el: [10, 13], lift: [.28, .36] },
  weather: { sky: { top: 0x3a84c8, mid: 0x86bee2, horizon: 0xd8e8f0, ground: 0x7a7a70, sunDir: [.5, .7, .4], sunColor: 0xfff6e0, sunSize: 300, sunGlow: .4, stars: 0, clouds: .45, cloudColor: 0xfafcfc }, env: envOf(HZ, 260, 3400) },
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
