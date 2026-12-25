// 부산 7번 칸 "들린 다리" 전장: 영도 쪽 다리 들머리 부두(노을). 정면에 영도대교와 부산타워, 건너편이 자갈치. 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.03701, 북위 35.09408. 지도를 -339도 돌려 화면 북쪽 = 다리가 뻗은 쪽(방위 339도). 왼쪽과 정면이 바다
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.0370107 --lat 35.094077 --rot=-339 --r 1300 --south 220 --clear=-66,-82,74,66 --drop 부산타워 --dem 4000 --step 100 → place-sea.py --r 4000
// 고증(docs/cities/부산/고증.md): 영도대교 214.8×25.3m, 중구 쪽 한 잎 31.3m만 75도(실측). 다리 자리·물가·둘레 건물은 지도 그대로. 밑면 갈매기 그림(추정)
//   부산타워 120m, 전망대 두 층이 다보탑 보개 모양. 자리와 거리 약 900m는 실제, 화면에 보이게 산을 12m 높임. 자갈치시장은 실제로 왼쪽 화면 밖(방위 298도)이라 물가를 따라 약 330m 옮김. 갈매기 지붕 세 장(추정)
//   전장 터의 실제 고층 셋은 비우고 수리 부두와 가게로 바꿈(게임용). 들머리 길은 실제로 다리 쪽이 조금 높지만 싸움터는 평평하게
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, cityOf, builders as base, hillCovers, sea, along, yeongdoBridge, busanTower, wirePoles } from '../kit/busan-kit.js';
const V = import.meta.url;
const BLD = [[54.4, 6, 6, 5, 2, 2, 1], [54.4, 46, 6, 5, 1, 1, 0]];
const OBJ = [
  ['ship', '수리하려고 올린 어선', -46, -28, .15, [24, 9.5, 7], 9999, 1, false], ['ship', '수리하려고 올린 어선', 32, 32, 1.4, [16, 7.4, 5], 400, .95],
  ['mkt', '시장 지붕', -45, 8, 0, [20, 6.4, 11], 700, 1], ['mkt', '시장 지붕', 41, -24, 0, [20, 6.4, 11], 700, 1], ['mkt', '시장 지붕', -36, 42, 0, [16, 4.4, 10], 500, 1], ['mkt', '시장 지붕', 14, 4, Q, [18, 6.4, 10], 700, 1],
  ['citybus', '멈춰 선 버스', -10, -18, Q + .1, SZ.bus, 220, .85], ['citybus', '멈춰 선 버스', -6, 30, Q - .3, SZ.bus, 220, .85],
  ['container', '점령군 컨테이너', 12, -58.7, 0, SZ.box20, 300, 1], ['container', '점령군 컨테이너', -60.7, 58.6, 0, SZ.box20, 300, 1],
  ['lattice', '붉은 감시탑', 62.3, -52, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', -62.3, 26, 0, SZ.tower, 150, .4],
  ['jersey', '콘크리트 방호벽', -12, -46, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 24, -40, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -20, 18, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 10, 46, .1, SZ.jersey, 80, .3],
  ['crates', '쌓아 둔 생선 상자', -24, -8, .2, SZ.crates, 80, .45], ['crates', '쌓아 둔 생선 상자', 33, -6, .3, SZ.crates, 80, .45], ['truck', '생선 나르던 용달차', 26, 58.7, 0, [6.5, 2.4, 2.5], 160, .7], ['car', '불탄 승용차', -30, -50, .4, SZ.car, 80, .45],
];
const covers = coversOf(OBJ), city = cityOf(BLD), HZ = 0xc8946e;
const builders = ctx => ({ ...base(ctx), ...hillCovers(ctx) });

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-jagalchi.json', V))).json(), P = makePlaceKit(ctx, { seed: 707, look: [1, .84, .72], gnd: [.5, .42, .37], war: .22, dmg: .35, lit: .07, sun: [-.8, -.3], warm: [[-30, -50, 18, .3]] }), { X, L, q } = P;
  const MK = [-150, -330], inM = (x, z) => Math.abs(x - MK[0]) < 74 && Math.abs(z - MK[1]) < 46, BR = [[-7.3, 58.6], [-4.6, 12.5], [-.7, -25.6], [.9, -60.4], [11.8, -169.7], [12.4, -177], [18.4, -253.9], [20, -274.8], [27.3, -291.2]], bf = along(BR);
  P.towers(D.near, { skip: (x, z) => inM(x, z) || (z < 0 && Math.abs(x - bf(bf.at(x, z))[0]) < 34 && z > -330) }); await ctx.br(); P.hills(D.dem, { near: 600, far: 6500, haze: HZ, haze0: .16, col: [.24, .24, .13], rock: [.42, .36, .28], rockAt: 420 });
  sea(ctx, P, D, { deep: 0x2c3a46, mid: 0x66605e, sky: 0xc89472, sun: [-.8, .12, -.5], glint: 0xffb870, glintK: 1.2, y: -2.4 });
  P.floor('concrete', -84, 100, -79, 200, { step: 8, col: [.86, .82, .78] }); P.floor('concrete', 100, 420, -40, 260, { y: -.1, step: 40, col: [.72, .7, .67] }); P.floor('concrete', -700, 700, -760, -262, { y: -.3, step: 80, col: [.6, .58, .55] }); X.box(150, 3, 1.4, 14, -2.95, -79, 'conc', [.44, .41, .38]); X.box(1.4, 3, 280, -76, -2.95, 60, 'conc', [.44, .41, .38]);
  for (let i = 0; i < 12; i++) { X.cyl(.42, .3, .8, -60 + i * 11, .1, -77.4, [.72, .5, .1], 9); X.cyl(.5, .5, 1.6, -76.9, -1.7, -70 + i * 14, [.05, .05, .055], 8); }
  yeongdoBridge(P, BR, bf.at(.9, -60.4) + 18, bf.at(20, -274.8)); await ctx.br();
  // 부산타워(용두산 위)와 자갈치시장
  X.cyl(150, 60, 34, -120, 22, -880, [.22, .24, .13], 22); X.cyl(60, 16, 10, -120, 56, -880, [.24, .25, .14], 18); busanTower(P, -120, -880, 66, { col: [1, .93, .84] });
  { const [mx, mz] = MK, w = 118, h = 15; X.box(w, h, 44, mx, 0, mz, 'plain', [.74, .72, .68]); for (let f = 0; f < 3; f++) { X.box(w - 3, 2.8, .3, mx, 1.6 + f * 4.6, mz + 22, 'plain', [.14, .2, .26]); for (let i = 0; i < 24; i++) { X.box(.6, 4.4, .7, mx - w / 2 + 2 + i * (w - 4) / 23, 1 + f * 4.6, mz + 22.2, 'plain', [.82, .8, .75]); if (q() < .3) L.box(3.4, 1.8, .3, mx - w / 2 + 4.5 + i * (w - 4) / 24, 2 + f * 4.6, mz + 22.2, 'plain', [1.3, .95, .55]); } }
    for (const o of [-39, 0, 39]) for (const g of [-1, 1]) { const N = 8, pt = (i, z) => { const t = i / N; return [mx + o + g * 19 * t, h + 3.2 + 6.4 * Math.pow(t, 1.7) + 1.6 * Math.sin(t * 3.14), z]; }; for (let i = 0; i < N; i++) { const a = [pt(i, mz + 25), pt(i + 1, mz + 25), pt(i + 1, mz - 24), pt(i, mz - 24)], c = [.93, .94, .95].map(v => v * (.82 + .03 * i)), r = g > 0 ? a : [a[1], a[0], a[3], a[2]]; X.quad(...r, 'plain', [.2, .3, .4, .5], c); const u = r.map(p => [p[0], p[1] - 1.1, p[2]]); X.quad(u[3], u[2], u[1], u[0], 'plain', [.2, .3, .4, .5], [.5, .52, .54]); X.quad(u[0], u[1], r[1], r[0], 'plain', [.2, .3, .4, .5], [.98, .98, .98]); } for (let i = 1; i < 8; i += 2) { const p = pt(i, mz + 21); X.box(.7, p[1] - h, .7, p[0], h, p[2], 'plain', [.8, .8, .78]); } } }
  // 물에 묶인 어선과 앞바다 배
  const BB = base(ctx), { THREE, groups } = ctx, rr = ctx.K.rnd(71); [[-92, -20, 1.45, [22, 9, 6]], [-94, 18, 1.6, [20, 8.6, 5.6]], [-92, -58, 1.5, [24, 9.4, 6.4]], [-40, -90, .1, [20, 8.6, 5.6]], [62, -92, 3.2, [22, 9, 6]], [-150, -150, .6, [26, 10, 7]], [-220, -230, .1, [24, 9.4, 6.4]], [-110, -262, .05, [22, 9, 6]], [-190, -268, -.05, [22, 9, 6]], [90, -170, 2.4, [26, 10, 7]]].forEach(([x, z, ry, size]) => { const g = new THREE.Group(); BB.ship(g, { size, name: '어선', rotY: 0 }, 0, rr); g.children.filter(c => c.material && c.material.transparent).forEach(c => g.remove(c)); g.position.set(x, -3.4, z); g.rotation.y = ry; groups.buildings.add(g); }); await ctx.br();
  // 다리 들머리 길
  for (let s = 0; s < 124; s += 6) { const [x, z, ry] = bf(s + 3); if (z < -60) break; const f = o => bf(s, o), g = o => bf(s + 6.05, o), qd = (a, b, c) => P.markPoly([f(a), f(b), g(b), g(a)].map(p => [p[0], p[1]]), c); qd(-9.6, 9.6, 0x34302e); qd(-9.6, -9.35, 0xd8d2c4); qd(9.35, 9.6, 0xd8d2c4); if ((s / 6) % 2 === 0) for (const o of [-4.7, 4.7]) qd(o - .1, o + .1, 0xd8d2c4); qd(-.3, -.12, P.YELLOW); qd(.12, .3, P.YELLOW); }
  P.roadSign(12, -66, 0, ['↑ 남포동   자갈치 ↖'], { w: 7, h: 2 }); wirePoles(P, [[-22, 64], [-23, 32], [-24, -2], [-22, -36], [-20, -70]]); wirePoles(P, [[70, -70], [70, -32], [71, 4], [71, 40], [72, 76]]); for (const z of [-40, 0, 40]) P.lamp(12.4, z, { side: -1, on: 1, col: 0xffc890 });
  // 수리 부두: 배 받침, 노란 기중기, 그물 더미
  for (const i of [-9, -3, 3, 8]) for (const o of [-2.6, 2.6]) X.box(.6, 2.2, .6, -46 + i, 0, -28 + o, 'plain', [.72, .5, .1]); X.box(1.6, 26, 1.6, 78, 0, -66, 'plain', [.85, .62, .08]); P.tube([[78, 26, -66], [52, 42, -76]], .8, [.85, .62, .08], 4); P.tube([[52, 42, -76], [52, 14, -76]], .09, [.1, .1, .1], 3); for (const [x, z] of [[-62, -50], [-58, 28], [30, 14], [-22, 54], [60, -34]]) { P.heap(x, z, 5, 3, .7, 10, [.2, .46, .4]); for (let k = 0; k < 5; k++) X.box(.8, .42, .55, x + 3 + (q() - .5) * 2.4, .1 + (k > 2 ? .42 : 0), z + (q() - .5) * 2.4, 'plain', [[.9, .9, .88], [.12, .42, .75], [.9, .36, .1]][k % 3], { ry: q() }); }
  for (const [x, z, r] of [[-28, -40, 3.4], [24, -14, 3], [-24, 30, 3], [2, 50, 3], [40, 14, 2.8], [-2, -4, 3.2]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[54, 22, 10, 4, .8], [30, -34, 4, 6, .8], [-14, 60, 8, 4, .8], [56, -10, 8, 4, .7]]) P.heap(x, z, w, d, h); P.debris(62, 60, 190); for (const [x, z, r, f] of [[24, -70, .4], [-30, 72, 1.6, 1]]) P.wreck(x, z, r, f);
  for (const [x, y, z, s] of [[-30, 1.2, -50, 1.9], [55, 10, 6, 2.2]]) P.fire(x, y, z, s); for (const a of [[-30, 2, -50, 1.8, 18, 6], [55, 11, 7, 4, 40, 11], [-260, 14, -420, 10, 110, 10], [190, 20, -480, 12, 130, 10]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-20, 52], B: [30, -52] } }, sides: [], covers, cam: { el: [9, 12], lift: [.32, .4] },
  weather: { sky: { top: 0x46507a, mid: 0xb87c68, horizon: 0xf6b06a, ground: 0x5a4a40, sunDir: [-.8, .14, -.5], sunColor: 0xffc880, sunSize: 900, sunGlow: 1.2, stars: 0, clouds: .7, cloudColor: 0xa87068 }, env: envOf(HZ, 200, 3200) },
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
