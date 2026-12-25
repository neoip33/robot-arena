// 부산 2번 칸 "파도 앞 고층" 전장: 해운대 해수욕장 동쪽, 해변 끝에 엘시티 세 동(맑은 낮). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.15873, 북위 35.158506. 지도를 -80도 돌려 화면 북쪽 = 실제 동쪽(방위 80도). 오른쪽이 바다, 왼쪽이 해변 거리
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.15873 --lat 35.158506 --rot=-80 --r 1700 --south 230 --clear=-66,-62,66,62 --dem 5000 --step 100 --drop 엘시티 → place-sea.py --r 4500
// 고증: 엘시티 랜드마크타워 411.6m 101층, 주거동 339.1m·331.0m 85층, 바닥 윤곽과 서로 자리(실측, 지도). 유리보다 어두운 세로줄과 꼭대기 모양(추정)
//   실제 거리(약 950m)에서는 꼭대기가 화면 밖이라 세 동을 통째로 850m 뒤로 물림(크기와 방향은 그대로). 모래사장 폭 약 100m, 물가 줄은 지도 그대로
//   해변 거리의 낮은 가게 여섯 채는 관광안내소가 있는 자리에 지어낸 것
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, cityOf, builders as base, slabCover, sea, foam, parasols, along } from '../kit/busan-kit.js';
const V = import.meta.url;
const BLD = [[-56, -42, 5, 5, 2, 1, 1], [-56, -4, 5, 5, 1, 4, 0], [-56, 36, 5, 5, 3, 2, 1], [-23, -24, 5, 5, 1, 3, 1], [-23, 16, 5, 5, 2, 0, 2], [-23, 52, 5, 5, 1, 5, 0]];
const OBJ = [
  ['ship', '밀려 올라온 유람선', 25, -5, 1.95, [23, 9, 7], 9999, 1, false], ['ship', '밀려 올라온 어선', 48, -38, .5, [13, 6.4, 4.2], 400, .9], ['ship', '밀려 올라온 어선', 46, 37, -.45, [13, 6.4, 4.2], 400, .9],
  ['cstack', '떠밀려 온 컨테이너', 7, -47, .15, [12.2, 5.2, 2.5], 400, 1], ['slab', '떨어진 외벽 판', 12, 38, -.5, [11, 4.6, 7], 9999, .95, false],
  ['lifeguard', '인명구조 망루', 62.3, 6, 0, [3.4, 7.4, 3.4], 120, .4], ['lattice', '붉은 감시탑', 2, -22, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 62.3, -18, 0, SZ.tower, 150, .4],
  ['parasol', '접힌 파라솔 더미', 41, 14, .4, [5.4, 1.8, 2.6], 60, .35],
  ['jersey', '콘크리트 방호벽', -3, 6, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -4, 30, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 30, 50, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 28, -30, .1, SZ.jersey, 80, .3],
  ['container', '점령군 컨테이너', -60.7, 16, 0, SZ.box20, 300, 1], ['car', '버려진 승용차', -32.3, -22, Q, SZ.car, 80, .45], ['car', '불탄 승용차', -46.7, -2, Q, SZ.car, 80, .45], ['van', '버려진 승합차', -62, -23, .1, SZ.van, 80, .45],
];
const covers = coversOf(OBJ), city = cityOf(BLD), HZ = 0xc4dbe4;
const builders = ctx => ({ ...base(ctx), slab: slabCover(ctx) });
// 엘시티 세 동의 윤곽(전장 좌표, 지도 실측)
const LCT = [[411.6, [[-15.4, -995.3], [.9, -999.2], [14.5, -997.1], [39.1, -980.2], [48.6, -987.5], [49.5, -995.4], [54.3, -995.5], [57.7, -1009.6], [39.7, -1016.1], [29.3, -1024.9], [20.8, -1053.1], [2.4, -1049.8], [1.9, -1029.8], [7.1, -1023.4], [5, -1019.4], [-12, -1017.8], [-21.5, -1011.5]]], [339.1, [[-149.5, -914.4], [-163.3, -917.4], [-165, -915.7], [-167.7, -893.7], [-174, -886.2], [-194.4, -878.9], [-190.5, -863.9], [-166.6, -871.2], [-143.8, -852.5], [-128.3, -871.7], [-151.1, -890.3]]], [331, [[-78.6, -987.5], [-92.5, -990.5], [-94.1, -988.8], [-97.1, -966.7], [-103.2, -959.3], [-124.5, -950.6], [-119.7, -937], [-95.8, -944.3], [-72.9, -925.6], [-57.5, -944.8], [-80.3, -963.4]]]];

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-haeundae.json', V))).json(), P = makePlaceKit(ctx, { seed: 502, look: [1.02, 1.02, 1], gnd: [.8, .78, .74], war: .3, dmg: .3, lit: .01, sun: [.3, .6] }), { X, q } = P;
  P.towers(D.near, { skip: (x, z) => (x > -64 && x < 64 && z < 60 && z > -60) || (z < -820 && x > -260 && x < 160) }); await ctx.br(); P.hills(D.dem, { near: 600, haze: HZ, haze0: .1, far: 9000, col: [.2, .34, .16], rock: [.46, .44, .36], rockAt: 420 });
  sea(ctx, P, D, { deep: 0x125a78, mid: 0x3aa0ac, sky: 0xa8d2e4, sun: [.4, .7, .5], glint: 0xffffff, glintK: .4 });
  /* 엘시티 */
  { const off = ([x, z]) => [x - 46, z - 850], blue = [.82, 1.04, 1.24]; for (const [H, r] of LCT) { const R = r.map(off), cx = R.reduce((a, p) => a + p[0], 0) / R.length, cz = R.reduce((a, p) => a + p[1], 0) / R.length, sm = k => R.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]); P.prism(R, 0, H * .93, 'glass', blue, { bay: 4.4, fh: 5 }); P.prism(sm(.86), H * .93, H, 'glass', [1, 1.15, 1.3], { bay: 4.4, fh: 5 }); for (const [x, z] of R) X.box(2, H * .955, 2, x, 0, z, 'plain', [.2, .3, .4]); for (const y of [.33, .66, .925]) for (let i = 0; i < R.length; i++) { const a = R[i], b = R[(i + 1) % R.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); X.box(l + 1, 3, 1.6, (a[0] + b[0]) / 2, H * y, (a[1] + b[1]) / 2, 'plain', [.24, .34, .45], { ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); } P.L.box(3, 3, 3, cx, H + 1, cz, 'plain', [1.6, .2, .1]); }
    P.prism([[-194, -879], [-174, -886], [-148, -914], [-129, -872], [-72, -880], [-12, -873], [15, -901], [61, -1012], [71, -1035], [32, -1066], [-60, -960], [-150, -931], [-198, -890]].map(off), 0, 26, 'strip', [1.1, 1.1, 1.1]); }
  // 땅: 모래, 산책로(나무 데크와 블록), 해변 거리
  const SH = [[52, -640], [68, -395], [81, -203], [103, -7], [142, 174], [180, 303], [245, 409]], xs = z => { let i = 0; while (i < SH.length - 2 && z > SH[i + 1][1]) i++; const [a, b] = [SH[i], SH[i + 1]]; return a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]); }, strip = (kind, f0, f1, e, z0 = -640, z1 = 400) => { for (let z = z0; z < z1; z += 80) { const a = z, b = Math.min(z1, z + 80), g = (z, f) => [typeof f === 'number' ? xs(z) + f : f(z), z]; P.pad(kind, [g(a, f0), g(a, f1), g(b, f1), g(b, f0)], e); } };
  P.floor('concrete', -520, 0, -900, 420, { y: -.02, step: 40, col: [.72, .72, .72] }); strip('sand', -108, 2, { y: P.Y - .03, col: [1.2, 1.12, .98] }); P.floor('sand', -6, 78, -130, 130, { step: 6, col: [1.2, 1.12, .98] }); strip('sand', -9, 2, { y: P.Y + .02, col: [.72, .66, .58] });
  P.floor('paver', -13, -5, -300, 300, { y: P.Y + .02, col: [1.05, .92, .78] }); P.floor('paver', -72, -13, -300, 300, { y: P.Y - .01, col: [.92, .92, .9] }); P.floor('asphalt', -46, -34, -300, 300, { y: P.Y + .01 }); P.floor('asphalt', -92, -72, -400, 400, { y: P.Y });
  P.lane(-40, -300, 300, { gap: 0, col: P.YELLOW }); P.lane(-82, -300, 300, { gap: 0, col: P.YELLOW }); P.lane(-77, -300, 300); P.lane(-87, -300, 300); P.zebra(-45.6, -34.4, -2, 2); P.arrow(-37, 26, 0); X.box(.5, .5, 260, -4.8, 0, 0, 'conc', [.74, .73, .7]);
  const L = SH.slice(1, 6).map(([x, z]) => [x, z]); foam(P, L.map(([x, z]) => [x + 1, z]), { off: [0, -6, -14, -24], w: 1.6 });
  // 소품: 해송, 가로등, 파라솔 줄(파랑·흰색), 의자
  for (const z of [-118, -96, -74, -47, -32, 33, 70, 92, 114]) P.tree(-9.5, z, 7.5 + (z % 3), { leaf: 'pine', n: 200, bare: 0 }); for (const z of [-86, -56, -14, 18, 44, 80]) P.lamp(-6.4, z, { side: 1 });
  for (const z of [-26, 24, 46]) parasols(P, 50, 62, z, 3.4, [[.1, .34, .66], [.92, .91, .86]]); for (const z of [-90, -76, 76, 90, 104]) parasols(P, 10, 74, z, 3.4, [[.1, .34, .66], [.92, .91, .86]]); for (const z of [-2, 24, -34]) P.bench(-11.6, z, Q); P.roadSign(-31, -64, 0, ['↑ 미포   달맞이길 →'], { w: 6, h: 1.8 }); P.busStop(-70, 20, 1); P.bollards(-46.6, 6, 26, 2.4);
  for (let i = 0; i < 20; i++) { const z = -420 + i * 34, x = xs(z) + 90; X.cyl(1.2, .6, 1.8, x, .1, z, [.86, .3, .06], 9); X.box(.12, 1.2, .12, x, 1.9, z, 'plain', [.2, .2, .2]); P.L.box(.5, .5, .5, x, 3, z, 'plain', [1.5, .2, .1]); }
  for (const [x, z, r] of [[6, 18, 3.4], [38, -18, 3.6], [50, 52, 3], [22, 26, 3], [-40, -40, 2.8], [-38, 36, 3], [4, -56, 3], [56, -54, 3]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[-23, 5, 9, 4, .8], [-46, -30, 5, 7, .7], [-58, 24, 9, 4, .7], [-70, -20, 8, 14, 1.4], [-24, 66, 14, 6, 1.2]]) P.heap(x, z, w, d, h);
  P.debris(64, 60, 190); for (const [x, z, r, f] of [[-78, -20, 1.5], [-86, 6, 1.6, 1], [-78, 44, 1.4], [-40, 72, 1.5], [-40, -74, 1.6, 1]]) P.wreck(x, z, r, f, [[.42, .38, .35], [.5, .24, .18], [.36, .42, .5]][Math.abs(x) % 3]);
  for (const [x, y, z, s] of [[-46.7, 1.2, -2, 1.8], [-22, 10, 16, 2.4], [14, 3, 40, 1.6]]) P.fire(x, y, z, s); for (const a of [[-46.7, 2, -2, 1.8, 18, 6], [-22, 11, 17, 4, 40, 11], [-170, 60, -260, 16, 110, 9], [-420, 90, -620, 26, 180, 9]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-39.5, 46], B: [30, -46] } }, sides: [], covers, cam: { el: [9, 12], lift: [.32, .4] },
  weather: { sky: { top: 0x2f7cc0, mid: 0x7fbce0, horizon: 0xd6e8ec, ground: 0x6a6a64, sunDir: [.4, .7, .5], sunColor: 0xfff8e4, sunSize: 300, sunGlow: .4, stars: 0, clouds: .5, cloudColor: 0xf8fafa }, env: envOf(HZ, 260, 5200) },
  sea: { fog: { side: 'e', w: 46, col: 0xe2ecee } },   // 부산만의 변수(prototype/sea-vars.js)
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
