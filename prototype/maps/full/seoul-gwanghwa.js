// 서울 9번 칸 "닫힌 큰길" 전장: 광화문 앞 세종대로와 광화문광장(흐린 낮). 칸 조건은 docs/stages/0-cells.md, 치수표는 docs/SEOUL-FULL.md
// 자리: 전장 가운데 = 동경 126.9769, 북위 37.57485 (사직로 네거리 바로 남쪽). 북쪽 120m에 광화문, 그 뒤로 북악산. 둘레 건물 자리와 높이는 실제 지도(seoul-gwanghwa.json)
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 126.9769 --lat 37.57485 --r 620 --dem 6500 --step 100 --drop 광화문 --drop 경복궁 …
//   광화문·궁장·월대·해치·세종대왕상·청사·박물관은 싸움터 밖 배경이고 부서지지 않음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/seoul-gwanghwa.js
import { makePlaceKit } from '../kit/place-kit.js';
import station from '../seoul-real/place-station.js';
const Q = Math.PI / 2, V = import.meta.url;
// 부서지는 낮은 건물: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상] (한 칸 3.2m, 높이 4 + 3.2×위층. 1~2층은 4족이 오름)
const BLD = [[-52, 6, 4, 6, 1, 3, 1], [53, -2, 4, 5, 1, 1, 0], [-51, 50, 5, 4, 2, 4, 1], [54, 46, 4, 4, 1, 3, 1]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4];
const OBJ = [
  ['citybus', '멈춰 선 버스', 21.1, 5.4, Q + .12, BUS, 220, .85], ['citybus', '멈춰 선 버스', 36, 17.8, -Q, BUS, 220, .85], ['citybus', '멈춰 선 버스', -13.4, -34.1, .16, BUS, 220, .85], ['citybus', '멈춰 선 버스', 23.4, 46.8, Q - .3, BUS, 220, .85],
  ['lattice', '붉은 감시탑', -31.1, -18.9, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', 44, -40, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', -9.3, 56.3, 0, TWR, 150, .4],
  ['plinth', '화강암 단', -19.4, 21.4, 0, [9, 2.6, 6], 9999, .5, false], ['plinth', '화강암 단', -20, 4.5, 0, [9, 2.6, 6], 9999, .5, false],
  ['jersey', '콘크리트 방호벽', 5.8, -11.3, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 15.4, 11.5, -.15, JER, 80, .3], ['jersey', '콘크리트 방호벽', 9.5, 38.8, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -52.3, -44.7, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 19, -52.3, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', 37, -16.4, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -33.1, 45.5, Q, JER, 80, .3],
  ['container', '점령군 컨테이너', -37.6, -51.9, .2, [6.5, 2.6, 2.6], 300, 1], ['container', '점령군 컨테이너', 9.5, 7.1, Q, [6.5, 2.6, 2.6], 300, 1],
  ['car', '불탄 승용차', 26.1, -29.6, .6, CAR, 80, .45], ['car', '버려진 승용차', 6, -44, 1.3, CAR, 80, .45], ['car', '버려진 승용차', 34.8, 9.4, 1.7, CAR, 80, .45], ['van', '버려진 승합차', -59.5, -18.8, .2, [4, 2.4, 2.2], 80, .45], ['crates', '점령군 물자 상자', -33.7, 13.4, .2, [4, 1.8, 2], 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 61 + i * 7, hurt }]);

function builders(ctx) { const { K, WC } = ctx; return { ...station.builders(ctx),
  // 광장의 화강암 단: 나무를 심었던 큰 화분 자리
  plinth(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), s = [.62, .6, .56]; K.blob(g, 0, 0, w + 1.4, d + 1.4, .4); G.box(w, h - .5, d, 0, 0, 0, 'conc', s); G.box(w + .5, .5, d + .5, 0, h - .5, 0, 'conc', s.map(v => v * 1.12)); G.box(w - 1, .1, d - 1, 0, h, 0, 'plain', [.24, .2, .13]); for (let i = 0; i < 9; i++) G.chunk(.2 + rr() * .4, (rr() - .5) * (w + 3), 0, (rr() > .5 ? 1 : -1) * (d / 2 + rr()), rr, s); for (let i = 0; i < 26; i++) G.box(.06, .5 + rr() * .7, .06, (rr() - .5) * (w - 1.4), h, (rr() - .5) * (d - 1.4), 'plain', [.42, .38, .18], { rz: (rr() - .5) * .8 }); g.add(G.mesh(WC.wallM)); } }; }

async function build(ctx) {
  const D = await (await fetch(new URL('./seoul-gwanghwa.json', V))).json(), P = makePlaceKit(ctx, { seed: 915, look: [.92, .92, .92], gnd: [.62, .61, .59], war: .55, dmg: .5, lit: .015, leafK: 1, sun: [-.5, .6] }), { X, q } = P;
  P.towers(D.near, { skip: (x, z, b) => (x > -66 && x < 66 && z > -66 && z < 64) || (Math.abs(x) < 36 && z < 90) || (z < -100 && Math.abs(x) < 420) }); await ctx.br();
  P.hills(D.dem, { near: 520, haze: 0xb4bcbd, haze0: 0, far: 14000, col: [.24, .29, .15], rock: [.6, .57, .51], rockAt: 170 });

  // 바닥: 가운데 서쪽은 광장(화강암 판석), 동쪽은 세종대로 찻길, 북쪽은 사직로
  P.floor('granite', -70, 12, -18, 230, { name: 'plaza' }); P.floor('asphalt', 12, 45, -18, 230, { y: P.Y - .02, name: 'road' }); P.floor('asphalt', -230, 230, -56, -18, { y: P.Y - .02, name: 'road2' }); P.floor('paver', 45, 72, -18, 230); P.floor('granite', -150, 150, -132, -56, { name: 'front' });
  P.floor('grass', 72, 150, -18, 60, { y: P.Y - .01, col: [.95, .95, .95] }); P.floor('paver', -150, -70, -18, 100, { y: P.Y - .02 }); for (const [a, b, c, d] of [[-460, -150, -132, 260], [150, 460, -132, 260], [-150, -70, 100, 260], [72, 150, 60, 260]]) P.floor('asphalt', a, b, c, d, { y: P.Y - .06, step: 60, col: .8 }); P.floor('grass', -460, 460, -560, -132, { y: P.Y - .06, step: 60, col: [.7, .68, .6] });
  for (const x of [15.4, 18.7, 22, 32.2, 35.5, 38.8, 42]) P.lane(x, -14, 200); for (const x of [26.9, 27.3]) P.lane(x, -14, 200, { gap: 0, col: P.YELLOW }); for (const z of [-24, -27.3, -30.6, -43.6, -47, -50.3]) P.lane(z, -220, 220, { across: 1 }); for (const z of [-36.9, -37.3]) P.lane(z, -220, 220, { across: 1, gap: 0, col: P.YELLOW });
  P.zebra(14, 44, -16.6, -12.6); P.zebra(-20, 8, -57, -53); P.zebra(-60, -56, -54, -20, 1); for (const [x, r] of [[20.3, 0], [23.7, 0], [33.8, Math.PI], [37.1, Math.PI]]) P.arrow(x, 14, r);
  X.box(.3, .17, 240, 12, 0, 104, 'conc', [.7, .69, .66]); X.box(.3, .17, 240, 45, 0, 104, 'conc', [.7, .69, .66]); X.box(300, .17, .3, 0, 0, -56, 'conc', [.7, .69, .66]);

  /* ── 광화문: 돌축대에 홍예 셋, 그 위에 2층 문루(정면 3칸 23.6m, 측면 2칸 6.2m, 우진각지붕). 실제 자리 북쪽 119m ── */
  const gx = -7.5, gz = -119, SW = 34, SD = 13.6, SH = 7, st = [.7, .68, .63], zf = gz + SD / 2, arch = [[0, 5.5, 5.4], [-9.6, 4.45, 4.9], [9.6, 4.45, 4.9]];
  { // 앞면은 홍예 자리를 비우고 돌을 한 켜씩 쌓음
    const row = SH / 11, inArch = (x, y) => arch.some(([a, w, h]) => Math.abs(x - a) < w / 2 + .12 && (y < h - w / 2 || Math.hypot(x - a, y - (h - w / 2)) < w / 2 + .12));
    for (let r = 0; r < 11; r++) { let x = -SW / 2 - (r % 2) * .8; while (x < SW / 2) { const w = 1.3 + q() * .8, a = Math.max(-SW / 2, x), b = Math.min(SW / 2, x + w); x += w; if (b - a < .1) continue; const y = r * row, k = .86 + q() * .22; for (let s = 0; s < 4; s++) { const m = a + (b - a) * (s + .5) / 4; if (!inArch(m, y + row / 2)) X.box((b - a) / 4 - (s === 3 ? .04 : -.01), row - .04, .5, gx + m, y, zf - .25, 'plain', st.map(v => v * k)); } } }
    X.box(SW, SH, SD - 1, gx, 0, gz - .4, 'plain', [.3, .29, .27]); for (const [a, w, h] of arch) { const N = 14, r = w / 2, y0 = h - r; X.poly([[gx + a - r, 0, zf - .32], [gx + a + r, 0, zf - .32], [gx + a + r, y0, zf - .32], [gx + a - r, y0, zf - .32]], 'plain', [[0, 0], [1, 0], [1, 1], [0, 1]], [.07, .065, .06]); X.poly(Array.from({ length: N + 1 }, (_, i) => [gx + a + Math.cos(i / N * Math.PI) * r, y0 + Math.sin(i / N * Math.PI) * r, zf - .32]), 'plain', Array.from({ length: N + 1 }, () => [.3, .3]), [.07, .065, .06]);
      for (let i = 0; i < 11; i++) { const t = (i + .5) / 11 * Math.PI; X.box(.55, .72, .2, gx + a + Math.cos(t) * (r + .3), y0 + Math.sin(t) * (r + .3) - .36, zf + .06, 'plain', st.map(v => v * (.96 + (i % 2) * .12)), { rz: t - Q }); } for (const s of [-1, 1]) X.box(.1, y0, 1.4, gx + a + s * (r - .5), 0, zf - .6, 'plain', [.42, .14, .1]); }
    X.box(SW + .7, .5, SD + .7, gx, SH, gz, 'plain', st); for (const [w, d, x, z] of [[SW, .5, gx, zf], [SW, .5, gx, gz - SD / 2], [.5, SD, gx - SW / 2, gz], [.5, SD, gx + SW / 2, gz]]) X.box(w, 1.5, d, x, SH + .5, z, 'plain', [.46, .36, .32]);
    P.dancheong(gx, gz, 23.6, 6.6, SH + .4, 3.6, 3); P.giwa({ x: gx, z: gz, w: 30.5, d: 13, y: SH + 3.9, h: 2.5, ridge: .72 }); P.dancheong(gx, gz, 21, 4.9, SH + 5.9, 1.9, 3); P.giwa({ x: gx, z: gz, w: 28, d: 11.4, y: SH + 7.6, h: 4.4, ridge: .56 });
    // 현판: 2023년에 바뀐 검은 바탕 금빛 한자
    ctx.K.sign(ctx.groups.signs, '光化門', '#15130f', '#e2b64c', 3.7, 1.2, gx, SH + 6.8, gz + 6.1, { w: 384, h: 128, glow: 0, border: false });
    // 양옆 궁장(담장 5m)과 동십자각
    for (const s of [-1, 1]) for (let i = 0; i < 13; i++) { const x = gx + s * (SW / 2 + 5 + i * 10); X.box(10, 4.2, 1.4, x, 0, gz + 2, 'plain', st.map(v => v * (.84 + q() * .1))); X.box(10.1, .5, 2.4, x, 4.2, gz + 2, 'plain', [.34, .35, .37]); X.box(10.1, .5, 1.1, x, 4.7, gz + 2, 'plain', [.42, .43, .45]); }
    X.box(9, 5.4, 9, 128, 0, -108, 'plain', st); P.dancheong(128, -108, 5.6, 5.6, 5.4, 2.6, 3); P.giwa({ x: 128, z: -108, w: 9.4, d: 9.4, y: 8, h: 3.2, ridge: .06 }); }
  // 월대(길이 48.7m, 폭 29.7m)와 난간, 어도, 해치 한 쌍
  { const z0 = zf, z1 = zf + 48.7, zc = (z0 + z1) / 2; X.box(29.7, .7, 48.7, gx, 0, zc, 'plain', [.54, .525, .485]); X.box(7, .04, 48.7, gx, .7, zc, 'plain', [.63, .61, .56]); for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const z = z0 + 1.5 + i * 2.42; X.box(.36, 1.35, .36, gx + s * 14.5, .7, z, 'plain', st); if (i < 19) X.box(.24, .3, 2.1, gx + s * 14.5, 1.35, z + 1.21, 'plain', st); }
    for (let k = 0; k < 3; k++) X.box(26, .24, .5, gx, 0, z1 + .3 + k * .45, 'conc', [.56, .54, .5]); for (const s of [-1, 1]) { const x = gx + s * 17.6, z = z1 + 1; X.box(2.6, 1.5, 3.4, x, 0, z, 'plain', st); X.box(1.4, 1.3, 2, x, 1.5, z - .2, 'plain', [.7, .69, .64]); X.box(1.2, 1.5, .9, x, 1.9, z + .7, 'plain', [.72, .71, .66]); X.box(1.35, 1.1, 1.2, x, 2.9, z + 1, 'plain', [.76, .75, .7]); } }
  // 근정전 지붕이 문 뒤로 보임
  P.giwa({ x: 4, z: -330, w: 42, d: 30, y: 13, h: 5, ridge: .7 }); P.dancheong(4, -330, 30, 21, 6, 7, 5); P.dancheong(4, -330, 25, 16, 17, 3.6, 5); P.giwa({ x: 4, z: -330, w: 36, d: 24, y: 20.6, h: 9, ridge: .52 });
  // 세종대왕상(남쪽 216m): 단 위에 앉은 금빛 동상. 전투 화면에는 안 나오고 둘러볼 때 보임
  { const x = -6, z = 214; X.box(9, 4.2, 8, x, 0, z, 'plain', st); const b = [.5, .36, .14]; X.box(4.4, 3.4, 3.6, x, 4.2, z, 'plain', b); X.box(3, 2.6, 2.2, x, 7.2, z + .3, 'plain', b); X.box(1.3, 1.5, 1.3, x, 9.8, z, 'plain', b); X.box(1.7, .5, 1.5, x, 11.2, z, 'plain', b); }

  // 나무: 광장 느티나무·은행나무(늦가을), 의정부 터 풀밭
  for (const [x, z, h, l] of [[-62, -9, 9, 'zelkova'], [-63, 26, 9.5, 'ginkgo'], [-64, 38, 8, 'zelkova'], [-30, 64, 9, 'zelkova'], [-44, 68, 10, 'ginkgo'], [-66, 60, 9, 'ginkgo'], [63, 14, 9, 'ginkgo'], [64, 27, 10, 'ginkgo'], [63, 62, 9, 'ginkgo'], [66, -14, 9, 'ginkgo'], [78, -6, 8, 'pine'], [90, 14, 8, 'pine'], [86, 34, 9, 'zelkova'], [-84, -8, 9, 'pine'], [-88, 14, 9, 'pine'], [-86, 38, 8, 'pine'], [-58, -64, 9, 'pine'], [-74, -70, 10, 'pine'], [-92, -66, 9, 'pine'], [44, -66, 9, 'pine'], [60, -72, 10, 'pine'], [80, -66, 9, 'pine'], [-44, -104, 10, 'pine'], [36, -106, 10, 'pine'], [58, -108, 9, 'pine'], [-70, -108, 9, 'pine']]) P.tree(x, z, h, { leaf: l, n: 230, bare: l === 'pine' ? 0 : .35 });
  for (let i = 0; i < 64; i++) { const x = -330 + i * 10.4 + q() * 6, z = -140 - q() * 70; if (Math.abs(x + 7) > 24) P.tree(x, z, 9 + q() * 6, { leaf: q() < .6 ? 'pine' : 'zelkova', n: 110, bare: 0 }); } P.grass(72, 120, -14, 56, 260);

  // 크기 자: 신호등, 정류장, 볼라드, 의자, 길 안내판
  P.signal(46.4, -16, 1); P.signal(-22, -18, -1); P.busStop(47.4, 30, -1); P.busStop(47.4, -8, -1); P.bollards(11, -14, 56, 2.2); for (const [x, z, r] of [[-40, 24, Q], [-40, 0, Q], [-4, 30, 0], [-28, 44, .3]]) P.bench(x, z, r); P.roadSign(50, -60, 0, ['↑ 청와대', '← 사직로  율곡로 →'], { w: 6, h: 2.4 });
  for (const [x, z, s] of [[10.6, 28, 1], [10.6, -6, 1], [10.6, 56, 1], [46.4, 12, -1], [46.4, 44, -1], [-66, -14, 1], [-66, 46, 1]]) P.lamp(x, z, { side: s }); for (const [x, z] of [[-50, -58], [-26, -58], [16, -58], [60, -58]]) P.lamp(x, z, { side: 1, along: 1 });
  // 침공군이 세종로를 막은 흔적
  for (const [x, z, r] of [[-2, 8, 4], [28, -8, 3.4], [-28, -32, 3.8], [10, -28, 3], [30, 36, 3], [-44, 22, 3], [-8, 42, 3.4], [56, 20, 2.6], [40, -48, 2.8]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[-2, 12, 7, 3, .5], [28, -4.4, 6, 3, .45], [-28, -28, 7, 3, .5], [-60, -10, 9, 6, 1], [62, 6, 8, 6, .9], [-62, 18, 8, 6, 1.1], [-38, 56, 9, 4, .7], [60, 56, 8, 5, .8], [-70, -44, 14, 7, 1.6], [66, -46, 12, 7, 1.4]]) P.heap(x, z, w, d, h);
  P.debris(64, 60, 230); for (const [x, z, r, f] of [[-64, -34, .4], [66, -30, 1.2], [-20, -64, .3, 1], [30, -66, 1.7], [62, 38, .1], [20, 68, 1.2, 1], [36, 74, 1.6], [16, 92, 1.5], [40, 110, 1.6], [24, 130, 1.4]]) P.wreck(x, z, r, f, [[.42, .38, .35], [.5, .24, .18], [.36, .42, .5], [.6, .58, .54]][Math.abs(x) % 4]);
  for (const [x, y, z, s] of [[26, 1.3, -30, 1.8], [-61, .9, -10, 2.2], [66, 1.2, -46, 2.4]]) P.fire(x, y, z, s); for (const a of [[-61, 2, -11, 4, 40, 11], [68, 3, -47, 6, 52, 12], [26, 2, -30, 1.8, 16, 5], [-250, 60, -260, 22, 120, 9], [190, 58, -40, 18, 100, 9]]) P.smoke(...a);
  // 광고 칸: 실제로 전광판이 많은 네거리 쪽
  P.ad('kkachi', 1, 'board', 0, 9.6, 5.4, 70.5, 9, 24, -Q); P.ad('dokkaebi', 2, 'wide', 0, 12, 3, 70.5, 4.6, 44, -Q);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-22, 46], B: [30, -42] } }, sides: [], covers, cam: { el: [13, 18], lift: [.12, .26] },
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 },
  license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 산 높이: AWS Terrain Tiles(SRTM, USGS 제공)', builders, build,
};
