// 부산 3번 칸 "꺼진 지붕" 전장: 센텀 영화의전당 앞마당(밤). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.12635, 북위 35.17078. 지도를 -57도 돌려 화면 북쪽 = 방위 57도. 북쪽 절반이 큰 지붕 아래, 남쪽 절반이 수영강 쪽 큰길과 나루공원
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.1263516 --lat 35.1707793 --rot=-57 --r 1100 --south 230 --clear=-64,-10,64,60 --dem 5000 --step 100 --drop 빅루프 --drop 스몰루프 --drop 더블콘 → place-sea.py --r 2000
// 고증: 큰 지붕 163×60m, 기둥 하나로 85m 내밀음, 아랫면 LED(실측: 위키백과·ArchDaily). 지붕 자리·꼭대기 높이 29.8m, 잘록한 받침 기둥(더블콘) 자리와 높이 15.4m, 시네마운틴·비프힐 윤곽(실측: 지도)
//   아랫면 물결의 크기와 LED 무늬, 더블콘의 살 무늬, 작은 지붕 높이 33.5m(추정). 지붕 밑은 가장 낮은 곳 21m라 보스급도 지나감
//   큰 지붕과 더블콘은 부서지지 않음. 떨어진 지붕 조각만 엄폐물
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, cityOf, builders as base, slabCover, sea } from '../kit/busan-kit.js';
const V = import.meta.url, CX = 13.8, CZ = -42.3;
const BLD = [[-54.4, 38, 6, 5, 2, 2, 1], [-20, 52, 6, 5, 1, 1, 0], [52.8, 42, 7, 5, 2, 5, 1]];
const OBJ = [
  ['cone', '지붕을 받치는 기둥', CX, -44, 0, [30, 21, 32], 9999, 1, false],
  ['slab', '떨어진 지붕 조각', -30, -22, .35, [14, 5.6, 8], 9999, 1, false], ['slab', '떨어진 지붕 조각', 47, -14, 2.6, [13, 5.2, 8], 9999, 1, false], ['slab', '떨어진 지붕 조각', 12, 28, -.3, [12, 4.8, 7], 9999, .95, false],
  ['seats', '줄 맞춘 관람석', -38, -44, 0, [11, 1.6, 7], 120, .35], ['seats', '줄 맞춘 관람석', -14, 0, .1, [11, 1.6, 7], 120, .35],
  ['citybus', '멈춰 선 버스', -44, 14, .1, SZ.bus, 220, .85], ['citybus', '멈춰 선 버스', 36, 12, -.12, SZ.bus, 220, .85], ['citybus', '멈춰 선 버스', 14, 58.5, 0, SZ.bus, 220, .85],
  ['lattice', '붉은 감시탑', -62.3, -8, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 62.3, 14, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 62.3, -34, 0, SZ.tower, 150, .4],
  ['jersey', '콘크리트 방호벽', 14, -11, .05, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -28, 26, 0, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 44, -42, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -60, -30, 0, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 2, 12, .1, SZ.jersey, 80, .3],
  ['container', '점령군 컨테이너', 60.7, -55, 0, SZ.box20, 300, 1], ['car', '버려진 승용차', -19, -58.9, 0, SZ.car, 80, .45], ['car', '불탄 승용차', 32, 38, .3, SZ.car, 80, .45],
];
const covers = coversOf(OBJ), city = cityOf(BLD), HZ = 0x1a2140;
const builders = ctx => { const { K, WC } = ctx; return { ...base(ctx), slab: slabCover(ctx), cone(g, c) { K.blob(g, 0, 0, 38, 38, .5); },   // 그림은 build에서
  seats(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1, d + 1, .35); for (let i = 0; i < 5; i++) for (let j = 0; j < 14; j++) { if (rr() < .06 + st * .25) continue; const x = -w / 2 + (j + .5) * w / 14, z = -d / 2 + (i + .5) * d / 5, C = [.62, .07, .09]; G.box(.56, .12, .56, x, .42, z, 'plain', C); G.box(.56, .8, .1, x, .5, z + .3, 'plain', C); G.box(.08, .42, .5, x, 0, z, 'plain', [.12, .12, .13]); } g.add(G.mesh(WC.wallM)); } }; };
// 큰 지붕 아랫면 높이: 가장자리는 얇고 안쪽은 물결침
const roofs = [{ x0: -80, x1: 80.5, z0: -72, z1: -11.5, top: 29.8, lo: 23.4, w: 2, s: 1 }, { x0: -38, x1: 83, z0: -142, z1: -78, top: 34, lo: 27, w: 1.6, s: 3.2 }];

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-cinema.json', V))).json(), P = makePlaceKit(ctx, { seed: 503, look: [.5, .54, .72], gnd: [.4, .4, .48], war: .2, dmg: .25, lit: .2, leafK: .5, warm: [[32, 38, 20, .3], [-24, 14, 24, .2]] }), { X, L, q } = P, { K, groups } = ctx, SG = groups.detail;
  P.towers(D.near, { skip: (x, z) => (x > -64 && x < 64 && z < 60 && z > -72) }); await ctx.br(); P.hills(D.dem, { near: 900, far: 9000, haze: 0x222c4c, haze0: .35, col: [.05, .07, .1], rock: [.09, .1, .13], rockAt: 400 });
  sea(ctx, P, D, { deep: 0x070c1a, mid: 0x131c38, sky: 0x2a3358, glint: 0xffd8a0, glintK: .2, y: -.3 });
  /* 지붕 둘: 아랫면이 물결치고 LED 줄이 빛남. 군데군데 꺼짐 */
  for (const r of roofs) { const W = r.x1 - r.x0, H = r.z1 - r.z0, nu = Math.round(W / 4), nv = Math.round(H / 4), zb = (a, b) => { const e = Math.min(Math.min(a, 1 - a) * W, Math.min(b, 1 - b) * H), k = Math.min(1, e / 10); return r.lo + (1 - k) * (r.top - r.lo) * .55 + r.w * k * (Math.sin(a * 7.3 + r.s) * Math.cos(b * 3.4 + a * 4) + .4 * Math.sin(a * 15 + b * 6)); }, at = (a, b) => [r.x0 + a * W, zb(a, b), r.z0 + b * H], up = (a, b) => [r.x0 + a * W, r.top + Math.sin(a * 5 + r.s) * 1.2 * Math.cos(b * 3), r.z0 + b * H];
    const hue = (a, b) => { const h = .5 + .5 * Math.sin(a * 9 + b * 5 + 1.2 * Math.sin(b * 7 + a * 3) + r.s), k = .5 + .5 * Math.sin(a * 4 - b * 8 + r.s * 2); return [0, 1, 2].map(i => ([.1, .5, 1.3][i] * (1 - h) + [1, .22, 1.25][i] * h) * (1 - k * .5) + [.1, 1.15, 1][i] * k * .5); }, UV = [.2, .3, .4, .5];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i / nu, b = j / nv, c = (i + 1) / nu, d = (j + 1) / nv, h = hue(a, b).map(v => .05 + v * .34); L.quad(at(a, b), at(c, b), at(c, d), at(a, d), 'plain', UV, h); X.quad(up(a, d), up(c, d), up(c, b), up(a, b), 'plain', UV, [.42, .44, .5]); }
    for (let i = 0; i < nu; i++) { const a = i / nu, c = (i + 1) / nu; X.quad(at(a, 1), at(c, 1), up(c, 1), up(a, 1), 'plain', UV, [.86, .88, .95]); X.quad(at(c, 0), at(a, 0), up(a, 0), up(c, 0), 'plain', UV, [.7, .72, .8]); } for (let j = 0; j < nv; j++) { const b = j / nv, d = (j + 1) / nv; X.quad(at(0, b), at(0, d), up(0, d), up(0, b), 'plain', UV, [.8, .82, .9]); X.quad(at(1, d), at(1, b), up(1, b), up(1, d), 'plain', UV, [.8, .82, .9]); }
    const mu = Math.round(W / 3.3), mv = Math.round(H / 3.6); for (let i = 0; i < mu; i++) for (let j = 0; j < mv; j++) { const a = (i + .5) / mu, b = (j + .5) / mv, n = Math.sin(a * 11 + r.s) * Math.sin(b * 6 + a * 5) + .3 * Math.sin(a * 31); if (n > .62) continue; const [x, y, z] = at(a, b); L.box(2.6, .14, .7, x, y - .22, z, 'plain', hue(a, b).map(v => v * 1.5), { under: 1 }); } }
  for (const [x, z, c] of [[-52, -40, 0x3060ff], [-20, -34, 0x9040ff], [50, -36, 0x20c0d0], [14, -8, 0x6050ff]]) { K.pool(SG, x, z, 34, 26, c, .3); }
  /* 더블콘: 잘록한 두 원뿔 그물 기둥과 감아 오르는 비탈길 */
  { const N = 26, prof = [[15, 0], [12, 5], [9.4, 9], [8.4, 12], [10.4, 16], [15, 21.5]], pt = (i, r, y) => { const a = i / N * 6.2832; return [CX + r * Math.cos(a), y, CZ - 1.7 + r * Math.sin(a)]; }, S = [.9, .92, .96];
    for (let k = 0; k < prof.length - 1; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; for (let i = 0; i < N; i++) { L.quad(pt(i + 1, r0 * .97, y0), pt(i, r0 * .97, y0), pt(i, r1 * .97, y1), pt(i + 1, r1 * .97, y1), 'plain', [.2, .3, .6, .6], [1, .72, .42].map(v => v * (.42 + .16 * Math.sin(i * 1.7 + k)))); P.tube([pt(i, r0, y0), pt(i + 1, r1, y1)], .2, S, 4); P.tube([pt(i, r0, y0), pt(i - 1, r1, y1)], .2, S, 4); P.tube([pt(i, r1, y1), pt(i + 1, r1, y1)], .14, S, 4); } }
    const sp = Array.from({ length: 60 }, (_, i) => { const t = i / 59, a = t * 8.4 + 2.6, r = 16.4 - t * 3; return [CX + r * Math.cos(a), .4 + t * 12, CZ - 1.7 + r * Math.sin(a)]; }); P.tube(sp, .55, S, 5); P.tube(sp.map(p => [p[0], p[1] + 1.5, p[2]]), .08, S, 4); K.glow(SG, CX, 9, CZ, 40, 26, 0xffb060, .35); }
  // 땅: 마당 돌판, 큰길, 나루공원 잔디
  P.floor('granite', -150, 150, -170, -2, { col: [.8, .82, .95] }); P.floor('asphalt', -400, 400, 1, 20, { y: P.Y - .01 }); P.floor('paver', -150, 150, 20, 26, { y: P.Y }); P.floor('paver', -150, 150, -2, 1, { y: P.Y }); P.floor('grass', -160, 160, 26, 100, { y: P.Y - .01, col: [.6, .7, .62] }); P.floor('concrete', -500, 500, -520, 100, { y: P.Y - .1, step: 50, col: [.6, .6, .66] });
  P.pad('concrete', P.ngon(0, 74, 26, 26), { y: P.Y + .01, col: [.9, .9, 1] }); for (const z of [10.2, 10.6]) P.lane(z, -200, 200, { across: 1, gap: 0, col: P.YELLOW }); for (const z of [4.2, 7.2, 13.6, 16.8]) P.lane(z, -200, 200, { across: 1 }); P.zebra(-6, -1, 1.6, 19.4, 1); P.zebra(50, 55, 1.6, 19.4, 1); for (const z of [1, 20]) X.box(300, .17, .3, 0, 0, z, 'conc', [.6, .6, .64]);
  for (const [x, z, h] of [[-74, 32, 9], [-66, 64, 10], [-34, 70, 9], [30, 68, 10], [70, 62, 9], [78, 30, 9], [96, 44, 10], [-96, 40, 9]]) P.tree(x, z, h, { leaf: 'zelkova', n: 220, bare: .4 }); for (const x of [-84, -30, 24, 78]) P.lamp(x, 21.5, { side: 1, along: 1, on: x % 4 === 0 ? 1 : 0 }); for (const x of [-57, -3, 51]) P.lamp(x, -.6, { side: 1, along: 1, on: 1 }); P.signal(-8, 21.6, 1, 0); P.busStop(28, 22.6, 1); P.bollards(-7, 24, 40, 2.4); for (const x of [-40, 34]) P.bench(x, 23, 0); P.roadSign(66, 22, 0, ['← 해운대   수영 →'], { w: 6, h: 1.8 });
  for (const [x, z, r] of [[-10, -28, 3.6], [36, -26, 3], [-46, -18, 3.2], [-28, 6, 3], [22, 8, 3], [0, 38, 3], [34, 50, 2.6], [-6, -48, 3]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[-54, 27, 10, 4, .8], [50, 31, 10, 4, .8], [-30, -14, 8, 4, .8], [70, -20, 10, 8, 1.4], [-72, 30, 9, 8, 1.2]]) P.heap(x, z, w, d, h);
  P.debris(64, 60, 200); for (const [x, z, r, f] of [[-78, 8, .1], [82, 5, .2, 1], [104, 14, .1], [-100, 14, .1]]) P.wreck(x, z, r, f);
  for (const [x, y, z, s] of [[27, 1.2, 34, 1.9], [-70, 1, 31, 2.4]]) P.fire(x, y, z, s); for (const a of [[27, 2, 34, 1.8, 18, 6], [-72, 3, 32, 5, 46, 11], [170, 30, -160, 16, 110, 9]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [2, 48], B: [-52.5, -53] } }, sides: [], covers, cam: { el: [8, 11], lift: [.28, .36] },
  weather: { env: envOf(HZ, 120, 1700) }, off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
