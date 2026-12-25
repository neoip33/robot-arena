// 부산 10번 칸 "이무기의 바다" 보스 전장: 마린시티 해안도로(밤 해무). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.14424, 북위 35.15459. 지도를 -291도 돌려 화면 북쪽 = 해안을 따라 서북서(방위 291도). 왼쪽이 바다, 오른쪽이 고층
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.1442413 --lat 35.154591 --rot=-291 --r 1500 --south 260 --clear=-64,-60,64,60 --dem 6000 --step 120 → place-sea.py --r 4500
// 고증: 해안선, 두 고층(134m·163m)의 자리·윤곽·높이와 둘레 건물은 지도 그대로(실측). 방파벽 높이 1.3m, 외벽 무늬(추정)
//   광안대교는 실제로 왼쪽 앞(방위 239도, 약 1.5km)이라 화면 밖. 전투 화면에 들어오게 오른쪽으로 850m 옮김(크기·모양은 그대로)
// 안쪽 길 두 갈래: 두 고층 사이(z -9)와 아래 고층 남쪽(z 48). 두 고층은 부서지지 않아 물기둥을 막아 줌. 고층 동쪽 뒷길로 이어져 한 바퀴 돌 수 있음
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, cityOf, builders as base, sea, gwanganBridge, foam } from '../kit/busan-kit.js';
const V = import.meta.url;
const T1 = [[9.5, -44.9], [9.1, -60.8], [-5.3, -59.4], [-4.4, -46.5], [-18.7, -36.5], [-4.4, -18.1], [6.7, -25.8], [16.1, -18.4], [24.3, -28.2], [14.4, -35.6]], T2 = [[7.3, 7.2], [-18, 8.8], [-16.4, 32.1], [7.6, 30.5], [8.2, 39.2], [19.1, 38.4], [18, 23.6], [13.7, 23.8], [13.3, 17.8], [24.9, 7.1], [16.9, -1.6]];
const BLD = [[54.4, -34, 6, 5, 2, 2, 1], [54.4, 30, 6, 5, 1, 5, 0]];
const OBJ = [
  ['hi', '고층 아파트', 2.2, -51, 0, [14, 134, 18], 9999, 1, false], ['hi', '고층 아파트', 2.8, -31, 0, [34, 134, 23], 9999, 1, false], ['hi', '고층 아파트', 1.5, 18, 0, [37, 163, 27], 9999, 1, false], ['hi', '고층 아파트', 13.4, 35, 0, [11, 163, 8], 9999, 1, false],
  ['ship', '파도에 밀려 올라온 배', -46, -22, 1.4, [20, 8, 6], 9999, 1, false], ['ship', '파도에 밀려 올라온 어선', -45, 34, -1.2, [13, 6.4, 4.2], 400, .9],
  ['citybus', '멈춰 선 버스', -35, 8, Q + .1, SZ.bus, 220, .85], ['citybus', '멈춰 선 버스', 45, 1, .1, SZ.bus, 220, .85],
  ['lattice', '붉은 감시탑', -62.3, 6, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 62.3, -56, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 30, 58.3, 0, SZ.tower, 150, .4],
  ['jersey', '콘크리트 방호벽', -31, -44, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -28, 49, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 38, -14, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -7, 2.6, 0, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 33, 44, .1, SZ.jersey, 80, .3],
  ['container', '점령군 컨테이너', -60.7, 58.6, 0, SZ.box20, 300, 1], ['car', '물에 젖은 승용차', -24, -22, Q, SZ.car, 80, .45], ['car', '불탄 승용차', -34, 26, 1.2, SZ.car, 80, .45], ['car', '버려진 승용차', 61.6, -4, 0, SZ.car, 80, .45], ['van', '버려진 승합차', 22, 16, Q, SZ.van, 80, .45],
];
const covers = coversOf(OBJ), city = cityOf(BLD), HZ = 0x1e3844;
const builders = ctx => ({ ...base(ctx), hi() {} });   // 고층 그림은 build에서(실제 윤곽)

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-marine.json', V))).json(), P = makePlaceKit(ctx, { seed: 510, look: [.5, .6, .72], gnd: [.36, .42, .46], war: .25, dmg: .3, lit: .14, leafK: .45, warm: [[-34, 26, 20, .3]] }), { X, L, q } = P, { K, groups } = ctx, SG = groups.street;
  P.towers([...D.near, { p: T1, h: 134, k: 'glass' }, { p: T2, h: 163, k: 'fin' }], { war: .2 }); await ctx.br(); P.hills(D.dem, { near: 1200, far: 7000, haze: HZ, haze0: .4, col: [.05, .08, .1], rock: [.09, .11, .13], rockAt: 400 });
  sea(ctx, P, D, { deep: 0x0a1c26, mid: 0x1c3a44, sky: 0x38586a, sun: [-.5, .4, -1], glint: 0x9adfe8, glintK: .35, y: -.9 });
  const mv = ([x, z]) => [x + 850, z + 60]; gwanganBridge(P, [[-2442.1, -1312.5], [-1862.6, -1131.1], [-1000.8, -858.9], [-472.5, -696.4]].map(mv), mv([-1672.6, -1079.8]), mv([-1197.4, -930.2]), { night: [.5, 2.2, 2.4], tint: .55 }); await ctx.br();
  // 땅: 방파벽, 바닷가 산책로, 해안도로, 단지 안길
  P.floor('concrete', -66, 420, -700, 300, { y: -.02, step: 40, col: [.7, .7, .7] }); P.floor('paver', -65, -54, -260, 260, { y: P.Y, col: [.95, .95, .95] }); P.floor('asphalt', -54, -26, -260, 260, { y: P.Y - .01 }); P.floor('granite', -26, 40, -80, 90, { y: P.Y - .02, col: [.8, .8, .84] }); P.floor('asphalt', 28, 42, -260, 260, { y: P.Y }); P.floor('paver', 42, 72, -80, 90, { y: P.Y - .01, col: [.8, .8, .8] });
  for (const x of [-40.2, -39.8]) P.lane(x, -240, 240, { gap: 0, col: P.YELLOW }); for (const x of [-49.4, -44.8, -35.2, -30.6]) P.lane(x, -240, 240); P.lane(35, -240, 240, { gap: 0, col: P.YELLOW }); P.zebra(-53.4, -26.6, -11, -7); P.zebra(-53.4, -26.6, 46, 50); P.arrow(-47, 20, Math.PI); P.arrow(-33, -30, 0);
  for (let z = -300; z < 260; z += 10) { X.box(.9, 1.3, 9.9, -65.4, .05, z + 5, 'conc', [.62, .62, .6]); X.box(1.2, .2, 9.95, -65.4, 1.35, z + 5, 'conc', [.74, .74, .72]); for (let k = 0; k < 5; k++) for (let j = 0; j < 2; j++) X.chunk(1.5 + q() * .8, -68.5 - j * 3 - q() * 2, -.9 - j * .5, z + k * 2 + q(), q, [.42, .44, .44]); } X.box(.3, .17, 520, -54, 0, 0, 'conc', [.6, .6, .6]); X.box(.3, .17, 520, -26, 0, 0, 'conc', [.6, .6, .6]);
  // 방파벽을 넘어온 바닷물 웅덩이와 물보라
  for (const [x, z, r] of [[-56, -34, 7], [-48, 14, 6], [-58, 46, 8], [-40, -52, 5], [-30, 38, 4]]) P.pad('asphalt', P.ngon(x, z, r, 18, r, r * .6), { y: P.Y + .02, col: [.42, .5, .55] }); for (let i = 0; i < 9; i++) K.glow(SG, -69, 1.5 + (i % 3), -120 + i * 30, 12 + i % 4 * 3, 7, 0xb8dce4, .16);
  // 해무: 바다에서 밀려오는 안개 띠
  for (let i = 0; i < 16; i++) { const z = -330 + i * 26, x = -96 - (i * 37 % 60) - (i < 6 ? 60 : 0); K.glow(SG, x, 7 + i % 3 * 3, z, 110, 20, 0x6a98a6, .12); } for (const [x, z, w] of [[-10, -190, 200], [70, -260, 240], [-160, -420, 420], [160, -520, 460]]) K.glow(SG, x, 12, z, w, 34, 0x7ea6b4, .2);
  for (const [x, z, h] of [[-24, -58, 6.5], [-24, 0, 6], [-24, 44, 6.5], [27, -48, 7], [27, 52, 6.5], [44, -16, 6], [-24, -72, 7], [-24, 74, 7]]) P.tree(x, z, h, { leaf: 'pine', n: 190, bare: 0 }); for (const z of [-86, -40, 20, 60, 100]) P.lamp(-55, z, { side: 1, on: z !== 20 ? 1 : 0, col: 0xcfe8ff }); for (const z of [-50, 12, 70]) P.lamp(42.6, z, { side: -1, on: 1, col: 0xffd8a8 }); P.busStop(-24.6, 28, -1); P.signal(-25.4, -13, 1, 1); for (const z of [-30, 24, 42]) P.bench(-60, z, Q); P.roadSign(-24, -66, 0, ['↑ 광안리   해운대 →'], { w: 6, h: 1.8 });
  // 꺼지지 않은 1층 불빛
  for (const [x, z, w] of [[-8, 33, 12], [2, -18, 10]]) K.pool(SG, x, z, w, 6, 0xffc890, .4);
  for (const [x, z, r] of [[-46, 2, 3.6], [-34, -58, 3], [-40, 48, 3.2], [36, 18, 3], [30, -30, 3], [6, -10, 3], [44, -54, 2.8]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[54, -22, 10, 4, .8], [54, 40, 10, 4, .7], [-21, 20, 4, 12, .9], [22, -14, 6, 4, .7], [70, 0, 8, 18, 1.4]]) P.heap(x, z, w, d, h);
  P.debris(62, 60, 190); for (const [x, z, r, f] of [[-44, -76, 1.5], [-34, 74, 1.6, 1], [35, 76, 1.5], [36, -80, 1.6]]) P.wreck(x, z, r, f);
  for (const [x, y, z, s] of [[-34, 1.2, 26, 1.9], [55, 10, -34, 2.4]]) P.fire(x, y, z, s); for (const a of [[-34, 2, 26, 1.8, 18, 6], [55, 11, -33, 4, 40, 11]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-44, 54], B: [40.5, -54] } }, sides: [], covers, cam: { el: [9, 12], lift: [.3, .38] },
  weather: { sky: { top: 0x060c16, mid: 0x10222e, horizon: 0x26444f, ground: 0x0a0c10, sunDir: [.3, .3, -1], sunColor: 0x8ab0c0, sunSize: 3, sunGlow: .2, stars: 0, clouds: .9, cloudColor: 0x2a4450 }, env: envOf(HZ, 60, 1500) },
  sea: { fog: { side: 'w', w: 50, col: 0x5f7f8c } },   // 부산만의 변수(prototype/sea-vars.js)
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
