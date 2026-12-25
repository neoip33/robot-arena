// 부산 1번 칸 "빈 해변" 전장: 광안리 해수욕장과 해변도로, 정면에 광안대교(맑은 아침). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.11642, 북위 35.15073. 지도를 -122도 돌려 화면 북쪽 = 바다 쪽(방위 122도). 물가·길·둘레 건물 자리는 실제 지도
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.11642 --lat 35.15073 --rot=-122 --r 1500 --south 230 --clear=-66,20,66,62 --dem 6000 --step 120 → place-sea.py --r 4500
// 고증: 광안대교 길이 7.42km, 가운데 현수교 200+500+200m, 2층 트러스 상판(실측). 주탑 약 116.5m, 상판 높이 43m, 옆 기둥 간격(추정). 다리 방향과 굽은 모양은 지도 그대로
//   다리는 실제로 전장에서 약 1.2km 떨어짐. 크기와 방향은 그대로 두고 600m 앞으로 당겨 전투 화면에서도 두 주탑이 보이게 함
//   모래사장 폭 약 50m(지도). 해변 쪽 첫 줄 건물은 실제로 3~22층인데 전투로 무너져 낮은 가게만 남은 설정
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, cityOf, builders, gwanganBridge, sea, foam, parasols } from '../kit/busan-kit.js';
const V = import.meta.url;
const BLD = [[-54.4, 42, 6, 5, 2, 2, 1], [-18.4, 43.5, 6, 4, 1, 4, 0], [17.6, 42, 6, 5, 3, 0, 2], [54.4, 43.5, 6, 4, 1, 3, 1]];
const OBJ = [
  ['ship', '밀려 올라온 유람선', 2, -13, .32, [21, 8.6, 6.6], 9999, 1, false], ['ship', '밀려 올라온 유람선', -41, -20, -.75, [15, 7, 5.2], 9999, 1, false], ['ship', '밀려 올라온 어선', 42, -32, 2.9, [11, 6, 3.8], 400, .9],
  ['lifeguard', '인명구조 망루', -14, -34, .2, [3.4, 7.4, 3.4], 120, .4], ['lattice', '붉은 감시탑', 28, -11, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', -62.3, 4, 0, SZ.tower, 150, .4],
  ['parasol', '접힌 파라솔 더미', -25, -4, .1, [5.4, 1.8, 2.6], 60, .35], ['parasol', '접힌 파라솔 더미', 16, -33, .2, [5.4, 1.8, 2.6], 60, .35],
  ['jersey', '콘크리트 방호벽', -44, 4, 0, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 47, 1, -.1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 5, 5, 0, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -50, -42, .2, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 22, -49, .1, SZ.jersey, 80, .3],
  ['citybus', '멈춰 선 버스', -18, 24, .05, SZ.bus, 220, .85], ['citybus', '멈춰 선 버스', 36, 25, -.1, SZ.bus, 220, .85], ['container', '점령군 컨테이너', 62.7, -12, Q, SZ.box20, 300, 1],
  ['car', '불탄 승용차', 10, 23, .3, SZ.car, 80, .45], ['car', '모래에 박힌 승용차', -30, -42, 1, SZ.car, 80, .45], ['van', '버려진 승합차', 62, 18, 0, SZ.van, 80, .45],
];
const covers = coversOf(OBJ), city = cityOf(BLD), HZ = 0xcfd9dc;

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-gwangan.json', V))).json(), P = makePlaceKit(ctx, { seed: 501, look: [1, .97, .92], gnd: [.72, .7, .66], war: .25, dmg: .35, lit: .01, sun: [-.5, -.5] }), { X, q } = P;
  P.towers(D.near, { skip: (x, z) => (x > -64 && x < 64 && z < 60 && z > -60) || (z < -400 && x > -900 && x < 900) }); await ctx.br(); P.hills(D.dem, { near: 700, haze: HZ, haze0: .1, far: 8000, col: [.22, .32, .17], rock: [.46, .44, .36], rockAt: 420 });
  sea(ctx, P, D, { deep: 0x1d5a6c, mid: 0x3f8f98, sky: 0xb9d6de, sun: [-.7, .28, -.6], glint: 0xffeec4, glintK: .8 });
  // 땅: 모래, 산책로, 해변도로, 가게 앞 인도
  const SH = [[-460, -132], [-400, -103], [-260, -62], [-140, -43], [-20, -38], [70, -37], [130, -36], [200, -42], [290, -66], [400, -118], [470, -160]], strip = (kind, f0, f1, e) => { for (let i = 0; i < SH.length - 1; i++) { const [a, b] = [SH[i], SH[i + 1]], g = (p, f) => [p[0], typeof f === 'number' ? p[1] + 37.5 + f : f(p)]; P.pad(kind, [g(a, f0), g(b, f0), g(b, f1), g(a, f1)], e); } };
  P.floor('sand', -150, 150, -34, 2, { step: 5, y: P.Y, col: [1.12, 1.04, .9] }); P.pad('sand', [[-150, -45.5], [-140, -43], [-20, -38], [70, -37], [130, -36], [150, -37.7], [150, -34], [-150, -34]], { y: P.Y, col: [1.12, 1.04, .9] });
  strip('sand', -37.5, 2, { y: P.Y - .03, col: [1.1, 1.02, .88] }); strip('sand', -38.5, -33, { y: P.Y + .02, col: [.66, .6, .52] });   // 젖은 모래
  strip('paver', 2, 9, { y: P.Y + .03, col: [1.04, 1, .96] }); strip('asphalt', 9, 22, { y: P.Y + .02, col: [.95, .95, .95] }); strip('paver', 22, 27, { y: P.Y + .03, col: [.9, .9, .9] }); P.floor('concrete', -470, 470, -70, 420, { y: -.02, step: 40, col: [.72, .72, .72] });
  X.box(300, .5, .5, 0, 0, 2, 'conc', [.7, .69, .66]); X.box(300, .17, .3, 0, 0, 9, 'conc', [.7, .69, .66]); X.box(300, .17, .3, 0, 0, 22, 'conc', [.7, .69, .66]);
  P.lane(15.5, -150, 150, { across: 1, gap: 0, col: P.YELLOW }); P.lane(12.3, -150, 150, { across: 1 }); P.lane(18.8, -150, 150, { across: 1 }); P.zebra(-39, -35, 9.6, 21.4, 1); P.zebra(-2, 2, 9.6, 21.4, 1); P.arrow(-8, 13.8, Q); P.arrow(18, 17.2, -Q); P.roadText('천천히', -52, 13.9, 2.6, 6, Q);
  foam(P, SH.slice(1, -1).map(p => [p[0], p[1] - .4])); foam(P, SH.slice(1, -1).map(p => [p[0], p[1] - 26]), { off: [0, -14], w: 1.5 });

  /* 광안대교: 방향·모양은 지도 그대로, 전장 쪽으로 600m, 옆으로 100m 옮김 */
  const mv = ([x, z]) => [x + 100, z + 600]; gwanganBridge(P, [[943.9, -1098.8], [340.4, -1166.3], [-557.5, -1269.1], [-1107.2, -1327.8], [-1286.5, -1343.1]].map(mv), mv([144.1, -1180.4]), mv([-350.9, -1236.7]), { tint: .8 }); await ctx.br();

  // 해변 소품(크기 자): 파라솔 줄, 의자, 가로등, 나무, 안내판
  parasols(P, -62, -46, -8); parasols(P, 8, 22, -24); parasols(P, 34, 60, -6.5); parasols(P, -110, -70, -14); parasols(P, 70, 120, -12); for (const [x, z, r] of [[-22, 5.2, 0], [20, 5.6, 0], [38, 5.2, 0], [-48, 5.4, 0]]) P.bench(x, z, r);
  for (const x of [-96, -68, -44, -12, 16, 42, 66, 92]) P.lamp(x, 7.8, { side: 1, along: 1 }); for (const [x, h] of [[-82, 8], [-52, 7], [-2, 7.5], [28, 7], [52, 8], [78, 8], [104, 7]]) P.tree(x, 5.8, h, { leaf: 'pine', n: 200, bare: 0 });
  P.busStop(-29, 24.4, 1); P.signal(-41, 23.5, 1); P.bollards(-6.5, 24, 34, 2); P.roadSign(66, 26, 0, ['← 민락동   남천동 →'], { w: 6, h: 1.8 });
  // 똑같은 간격의 봉쇄 부표(보수가 바다를 막은 흔적)
  for (let i = 0; i < 26; i++) { const x = -260 + i * 21, z = -150 - Math.abs(i - 13) * -2.4; X.cyl(1.2, .6, 1.8, x, .1, z, [.86, .3, .06], 9); X.box(.12, 1.2, .12, x, 1.9, z, 'plain', [.2, .2, .2]); P.L.box(.5, .5, .5, x, 3, z, 'plain', [1.5, .2, .1]); }
  // 전투 흔적
  for (const [x, z, r] of [[14, -30, 3.6], [-26, -14, 3], [36, -17, 3.2], [-52, -26, 3], [-4, 13, 2.8], [44, 12, 2.6], [8, 28, 2.8], [-34, 30, 2.8]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[-54, 31, 9, 4, .8], [18, 31, 10, 5, 1.1], [-36, 56, 8, 5, .8], [36, 55, 8, 5, .8], [70, 30, 10, 8, 1.6], [-72, 32, 10, 8, 1.4]]) P.heap(x, z, w, d, h);
  P.debris(64, 58, 190); for (const [x, z, r, f] of [[-74, 14, .1], [-92, 18, .2, 1], [76, 13, .2], [96, 17, .1], [-36, 66, 1.5], [36, 70, 1.6, 1]]) P.wreck(x, z, r, f, [[.42, .38, .35], [.5, .24, .18], [.36, .42, .5]][Math.abs(x) % 3]);
  for (const [x, y, z, s] of [[10, 1.2, 23, 1.8], [20, 9, 38, 2.4], [-70, 1, 30, 2.2]]) P.fire(x, y, z, s); for (const a of [[10, 2, 23, 1.8, 18, 6], [21, 12, 40, 4, 44, 11], [-72, 3, 32, 5, 46, 11], [-330, 40, -150, 16, 110, 9], [380, 30, -140, 18, 130, 9]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-36.5, 42], B: [52, -46] } }, sides: [], covers, cam: { el: [10, 13], lift: [.28, .34] },
  weather: { sky: { top: 0x4a8cc4, mid: 0x9ccbe0, horizon: 0xf2e2c4, ground: 0x6a6a64, sunDir: [-.7, .28, -.6], sunColor: 0xffe8c0, sunSize: 700, sunGlow: .9, stars: 0, clouds: .4, cloudColor: 0xf6f0e8 }, env: envOf(HZ, 220, 3200) },
  sea: { tide: { side: 'n', lo: 22, hi: 61, shore: [[-150, 8], [-140, 5], [-64, 1], [70, -1], [130, -2], [150, 0]] } },   // 부산만의 변수(prototype/sea-vars.js)
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
