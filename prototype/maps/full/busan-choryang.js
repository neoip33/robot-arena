// 부산 4번 칸 "산복도로" 전장: 초량 산비탈 마당에서 내려다본 부산역과 부산항대교(새벽). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.03545, 북위 35.11668. 지도를 -110도 돌려 화면 북쪽 = 부산역과 북항 쪽(방위 110도)
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.03545 --lat 35.11668 --rot=-110 --r 1700 --south 160 --clear=-66,-62,66,62 --dem 4000 --step 64 → place-sea.py --r 5000 → place-village.py --r 380
// 고증(docs/cities/부산/고증.md): 땅 높이(역 앞이 싸움터보다 약 45m 아래)·건물 자리·부산역 윤곽은 자료 그대로. 부산역 정면(추정), 층수 자료가 없는 집은 1~3층 추정
//   부산항대교는 실제로 약 3km 떨어져 있어, 전투 화면에서 알아보게 크기는 그대로 두고 1,350m 당김. 싸움터는 평평하게 깎고 비탈은 축대와 계단식 지붕으로(게임용)
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, builders as base, hillCovers, terrain, hillHouses, smallHouses, farDem, wirePoles, harborBridge, sea } from '../kit/busan-kit.js';
const V = import.meta.url, G1 = 9999;
const OBJ = [
  ['ghouse', '산비탈 집', -46, -36, 0, [14, 6.4, 10], 500, 1], ['ghouse', '산비탈 집', -46, -26.9, 0, [14, 3.6, 8], 350, 1],
  ['terr', '돌축대', -15, -32, 0, [9, 4.2, 20], G1, 1, false],
  ['ghouse', '산비탈 집', -16, 10, 0, [12, 6.4, 14], 500, 1], ['ghouse', '산비탈 집', -16, 21.1, 0, [12, 3.6, 8], 350, 1],
  ['ghouse', '산비탈 집', 16, -40, 0, [14, 6.4, 10], 500, 1], ['ghouse', '산비탈 집', 19, -9, 0, [14, 3.6, 10], 350, 1], ['ghouse', '산비탈 집', 19, .6, 0, [14, 6.4, 9], 500, 1],
  ['ghouse', '산비탈 집', 58, -24, 0, [12, 6.4, 12], 500, 1], ['terr', '돌축대', 46, 20, 0, [18, 4.2, 9], G1, 1, false], ['ghouse', '산비탈 집', -48, 32, 0, [14, 6.4, 10], 500, 1], ['ghouse', '산비탈 집', 16, 40, 0, [16, 3.6, 9], 350, 1],
  ['citybus', '멈춰 선 버스', -42, 4, .1, SZ.bus, 220, .85], ['truck', '세워 둔 용달차', 42, 58.7, 0, [5.2, 2.4, 2.2], 140, .7], ['lattice', '붉은 감시탑', -62.3, -8, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 62.3, -46, 0, SZ.tower, 150, .4],
  ['jersey', '콘크리트 방호벽', 38, -34, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 42, -2, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 0, -14, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 4, 26, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -22, 46, .1, SZ.jersey, 80, .3],
  ['container', '점령군 컨테이너', -60.7, 58.6, 0, SZ.box20, 300, 1], ['car', '불탄 승용차', -28, -10, .4, SZ.car, 80, .45], ['car', '버려진 승용차', 61.6, 40, 0, SZ.car, 80, .45],
];
const covers = coversOf(OBJ), HZ = 0xc8a0a0;
const builders = ctx => ({ ...base(ctx), ...hillCovers(ctx) });

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-choryang.json', V))).json(), P = makePlaceKit(ctx, { seed: 404, look: [.86, .8, .84], gnd: [.48, .44, .46], war: .2, dmg: .22, lit: .05, leafK: .7, sun: [.2, -.6], warm: [[-28, -10, 20, .32]] }), { X, L, q } = P, DN = -56;
  const { G } = terrain(ctx, P, D.dem, { fade: 40, reach: 1150, floor: DN, tone: [.5, .47, .48], shape: (g, x, z) => z < -420 ? Math.max(DN, Math.min(g, -50)) : g }); await ctx.br();
  const ST = D.near.find(b => Math.abs(b.p[0][0] - 66.5) < 1 && Math.abs(b.p[0][1] + 564.6) < 1); hillHouses(P, G, [...D.near, ...smallHouses(D)], { skip: (x, z, b) => b === ST || (z < -560 && Math.abs(x) < 330 && b.h < 30), fine: 190, lit: .13, hK: b => [2.9, 5.6, 5.6, 8.2][Math.floor(q() * 4)] }); await ctx.br();
  P.hills(farDem(D.dem, 1150), { near: 1000, far: 6500, haze: HZ, haze0: .3, col: [.2, .2, .2], rock: [.36, .32, .34], rockAt: 420 }); sea(ctx, P, D, { deep: 0x4a4a5c, mid: 0x7c6c76, sky: 0xd8a8a0, sun: [.15, .1, -1], glint: 0xffc890, glintK: 1.1, y: DN - .4 });
  const mv = ([x, z]) => [x + 60, z + 1350]; harborBridge(P, mv([-56.5, -3060.2]), mv([440.3, -2847.3]), [[[[-294.7, -3161.9], [-336.9, -3193.3], [-395.3, -3248.7], [-453.1, -3348.9], [-473.5, -3454.4], [-440.3, -3690.9]].map(mv), 64, 24], [[[678.8, -2744.8], [1093.1, -2539.1], [1270.4, -2464.2]].map(mv), 64, 30]], { dy: DN, col: [.98, .92, .9], night: [1.1, .85, .55] }); await ctx.br();
  // 부산역: 실제 윤곽 안에 유리 벽, 휘어 오른 은빛 지붕(정면은 추정), 앞 광장과 선로
  { const y = -50, x0 = -110, x1 = 64, z0 = -616, z1 = -566, N = 14, W = x1 - x0; P.X.box(W, 20, 46, (x0 + x1) / 2, y, (z0 + z1) / 2, 'plain', [.2, .28, .34]); for (let i = 0; i <= 44; i++) X.box(.5, 20, .6, x0 + i * W / 44, y, z1 + 2, 'plain', [.78, .8, .82]); for (const h of [5, 10, 15]) X.box(W, .4, .6, (x0 + x1) / 2, y + h, z1 + 2, 'plain', [.78, .8, .82]); for (let i = 0; i < 43; i++) for (let j = 0; j < 4; j++) if (q() < .5) L.box(3.2, 4, .3, x0 + (i + .5) * W / 44, y + j * 5 + .5, z1 + 1.8, 'plain', [1.15, .92, .62]);
    const pt = (i, z) => [x0 - 8 + (W + 16) * i / N, y + 21 + 7 * Math.sin(i / N * Math.PI), z]; for (let i = 0; i < N; i++) { const a = pt(i, z1 + 12), b = pt(i + 1, z1 + 12), c = pt(i + 1, z0 - 6), d = pt(i, z0 - 6), dn = p => [p[0], p[1] - 1.8, p[2]]; X.quad(a, b, c, d, 'plain', [.2, .3, .4, .5], [.8, .82, .85]); X.quad(dn(d), dn(c), dn(b), dn(a), 'plain', [.2, .3, .4, .5], [.42, .42, .45]); X.quad(dn(a), dn(b), b, a, 'plain', [.2, .3, .4, .5], [.95, .95, .96]); }
    for (let k = 0; k < 7; k++) { X.box(620, .5, 2.4, -60, y, -640 - k * 9, 'plain', [.3, .28, .28]); } for (const [k, x] of [[1, -260], [3, 120], [5, -160]]) for (let j = 0; j < 8; j++) { X.box(23, 3.7, 3, x + j * 24, y + .8, -640 - k * 9, 'plain', [.82, .84, .87]); X.box(23, .9, 3.1, x + j * 24, y + 2.6, -640 - k * 9, 'plain', [.1, .16, .3]); } }
  // 바닥: 산복도로와 마당, 내리막 계단
  P.floor('concrete', -66, 66, -62, 62, { step: 8, col: [.95, .93, .94] }); P.floor('asphalt', -8, 6, -62, 62, { y: P.Y + .02 }); P.floor('asphalt', -66, 66, -22, -17, { y: P.Y + .015 }); for (const o of [-.15, .15]) P.lane(-1 + o, -60, 60, { gap: 0, col: P.YELLOW }); P.zebra(-7.6, 5.6, 42, 46); P.arrow(2.5, 10, 0);
  wirePoles(P, [[9, 66], [9, 28], [9, -14], [9, -40], [11, -66], [16, -108], [24, -150]], G); wirePoles(P, [[-60, 50], [-58, 14], [-58, -16], [-60, -62], [-70, -104]], G); for (const z of [-50, -4, 44]) P.lamp(-9.6, z, { side: 1, on: 1, col: 0xffc890 });
  for (let x = -65; x < 65; x += 3) { X.box(.08, 1.1, .08, x, 0, -61.4, 'plain', [.3, .5, .6]); for (const y of [.6, 1.05]) X.box(3, .07, .07, x + 1.5, y, -61.4, 'plain', [.3, .5, .6]); } P.roadSign(-13, -60.6, 0, ['↓ 부산역   초량 →'], { w: 6.4, h: 1.8 }); P.busStop(7.4, 14, 1);
  for (const [x, z, r] of [[-30, -48, 3], [34, -18, 3], [-32, 18, 3], [34, 34, 3], [0, 52, 2.8], [2, -36, 3]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[56, -4, 8, 4, .8], [-28, -20, 7, 4, .8], [-46, 46, 9, 4, .8], [34, 48, 6, 4, .7]]) P.heap(x, z, w, d, h); P.debris(62, 60, 190);
  for (const [x, y, z, s] of [[-28, 1.2, -10, 1.9], [90, G(90, -130) + 7, -130, 3]]) P.fire(x, y, z, s); for (const a of [[-28, 2, -10, 1.8, 18, 6], [90, G(90, -130) + 8, -130, 5, 60, 11], [-240, G(-240, -330) + 20, -330, 9, 110, 10]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city: [], tower: [], lamps: [], spawn: { A: [-32, 54], B: [38, -52] } }, sides: [], covers, cam: { el: [10, 13], lift: [.3, .38] },
  weather: { sky: { top: 0x34406a, mid: 0x8a7494, horizon: 0xf0b498, ground: 0x4a4248, sunDir: [.15, .08, -1], sunColor: 0xffd0a0, sunSize: 700, sunGlow: 1.1, stars: .1, clouds: .5, cloudColor: 0xb08a98 }, env: envOf(HZ, 240, 3800) },
  sea: { fog: { side: 'n', w: 44, col: 0xe0bcae } },   // 부산만의 변수(prototype/sea-vars.js)
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
