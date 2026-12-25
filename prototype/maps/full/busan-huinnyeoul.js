// 부산 9번 칸 "절벽 길" 전장: 흰여울 절벽 아래 바닷가 길과 남항대교(비바람 치는 새벽). 감독 윤사월. 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.0436996, 북위 35.0784011(영도 서쪽 물가). 지도를 -315도 돌려 화면 북쪽 = 남항대교 쪽(방위 315도), 왼쪽이 바다
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.0436996 --lat 35.0784011 --rot=-315 --r 1300 --south 260 --clear=-66,-62,66,62 --dem 5000 --step 80 → place-sea.py --r 6000 → place-village.py --r 420 --south 200
// 고증(docs/cities/부산/고증.md): 절벽 높이·마을 집 자리·남항대교 자리와 길이(1,941m)는 자료 그대로. 남항대교는 탑과 줄이 없는 낮고 긴 다리. 절벽 위 앞줄 집은 자료가 비어 같은 크기로 채움
//   물가 길은 실제로 몇 m 폭이라 바다 쪽으로 넓힘(게임용). 절벽에서 무너진 바위 줄이 바깥 길과 안쪽 길을 가름
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, builders as base, hillCovers, terrain, hillHouses, smallHouses, farDem, along, sea, foam, wirePoles } from '../kit/busan-kit.js';
const V = import.meta.url, G1 = 9999, WHITE = [[.92, .93, .92], [.88, .9, .92], [.94, .92, .86], [.8, .87, .93], [.9, .9, .88], [.58, .76, .9]], BLUE = [[.12, .4, .76], [.16, .46, .8], [.2, .52, .5], [.62, .62, .6]];
const OBJ = [
  ['rock', '무너져 내린 절벽 바위', 8, -38, 0, [14, 11, 22], G1, 1, false], ['rock', '무너져 내린 절벽 바위', 13, -4, 0, [16, 9, 18], G1, 1, false], ['rock', '무너져 내린 절벽 바위', 7, 32, 0, [14, 11, 20], G1, 1, false],
  ['terr', '돌축대', -34, -20, 0, [18, 4.2, 8], G1, 1, false], ['terr', '돌축대', 40, 22, 0, [16, 4.2, 9], G1, 1, false],
  ['ghouse', '흰 절벽 집', 46, -22, 0, [14, 6.4, 10], 500, 1], ['ghouse', '흰 절벽 집', 57, 2, 0, [14, 3.6, 9], 350, 1], ['ghouse', '흰 절벽 집', 48, 48, 0, [14, 6.4, 10], 500, 1], ['ghouse', '흰 절벽 집', -30, 12, 0, [14, 3.6, 9], 350, 1],
  ['ship', '파도에 밀려온 어선', -50, 32, 1.35, [18, 8, 5.4], 400, .95], ['citybus', '멈춰 선 마을버스', -14, -8, Q, [8.8, 3, 2.3], 200, .85], ['truck', '세워 둔 용달차', 32, 1, Q, [5.2, 2.4, 2.2], 140, .7],
  ['jersey', '콘크리트 방호벽', -30, -44, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -52, 0, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 32, -40, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -22, 34, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 28, 40, Q, SZ.jersey, 80, .3],
  ['lattice', '붉은 감시탑', 62.3, -38, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', -62.3, -52, 0, SZ.tower, 150, .4], ['container', '점령군 컨테이너', -8, -58.6, 0, SZ.box20, 300, 1], ['car', '불탄 승용차', -46, 52, .4, SZ.car, 80, .45],
];
const covers = coversOf(OBJ), HZ = 0x8a98a4;
const builders = ctx => { const { K, WC } = ctx; return { ...base(ctx), ...hillCovers(ctx, WHITE),
  // 절벽에서 떨어진 바위 더미: 층진 잿빛 바위
  rock(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), C = [.62, .59, .53]; K.blob(g, 0, 0, w + 2, d + 2, .55); G.box(w * .8, h * .55, d * .84, 0, 0, 0, 'conc', C.map(v => v * .8)); const n = 4; for (let f = 0; f < n; f++) { const k = 1 - f * .17, y = h * f / n; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + f * .5, x = Math.cos(a) * w * .36 * k, z = Math.sin(a) * d * .39 * k, v = .78 + rr() * .34; G.box(w * (.24 + rr() * .1), h / n * (1.1 + rr() * .5), d * (.2 + rr() * .1), x, y, z, 'conc', C.map(e => e * v), { ry: -a + (rr() - .5) * .9, rz: (rr() - .5) * .6, rx: (rr() - .5) * .4, back: 1 }); } }
    G.box(w * .42, h * .26, d * .46, 0, h * .74, 0, 'conc', [.42, .43, .34], { ry: .3, back: 1 }); for (let i = 0; i < 34; i++) { const a = rr() * 6.283; G.chunk(.3 + rr() * .9, Math.cos(a) * (w * .5 + rr() * 1.4), 0, Math.sin(a) * (d * .5 + rr() * 1.4), rr, C); } g.add(G.mesh(WC.wallM)); } }; };
// 실제 해안선(전장 좌표)과 넓힌 물가 길의 바다 쪽 끝
const cx = z => z > -35 ? 62 : z > -439 ? 51 + (z + 35) * -.0074 : 54, edge = z => z > -58 ? -64 : z > -190 ? -64 + (cx(z) - 20 + 64) * Math.pow((-58 - z) / 132, .8) : cx(z) - 20;

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-huinnyeoul.json', V))).json(), P = makePlaceKit(ctx, { seed: 909, look: [.74, .8, .88], gnd: [.42, .44, .47], war: .22, dmg: .26, lit: .08, leafK: .6, warm: [[-46, 52, 18, .3]] }), { X, L, q } = P, { K, groups } = ctx; D.dem.base = 4.6;
  const { G } = terrain(ctx, P, D.dem, { hx: 64, fade: 6, reach: 1100, floor: -7, tone: [.52, .54, .55], shape: (g, x, z) => { const e = x - edge(z), c = x - cx(z); return e < 0 ? -7 : c < 4 ? 0 : Math.max(g, Math.min(17, (c - 4) * 1.35 + 2.4 * Math.sin(x * .5 + z * .23) * Math.sin(z * .31))); }, col: (x, z, s, y) => { const n = .86 + .16 * Math.sin(x * .41 + z * .13) * Math.sin(z * .29); return y > 15.5 && s < .9 ? [.5 * n, .66 * n, .42 * n] : s > .4 ? [.98 * n, .92 * n, .82 * n] : [.9, .92, .94]; } }); await ctx.br();
  // 절벽 위 앞줄 흰 집(지도에 비어 있는 줄)과 자료의 마을
  const row = []; for (let z = 66; z > -470; z -= 9.4) { const x = cx(z) + 24 + Math.sin(z * .7) * 2, w = 7.6 + q() * 1.2, d = 7 + q(); if (Math.round(z) % 7 === 3) continue; row.push({ p: [[x - d / 2, z - w / 2], [x + d / 2, z - w / 2], [x + d / 2, z + w / 2], [x - d / 2, z + w / 2]], h: 6, k: 'punch' }); }
  hillHouses(P, G, [...row, ...D.near, ...smallHouses(D).filter(b => b.p[0][0] - cx(b.p[0][1]) > 34)], { skip: (x, z, b) => x < cx(z) + 18, fine: 240, lit: .1, pal: WHITE, roofs: BLUE, tank: .5, hK: () => [2.9, 5.6, 5.6][Math.floor(q() * 3)] }); await ctx.br();
  P.hills(farDem(D.dem, 1100), { near: 1000, far: 7500, haze: HZ, haze0: .36, col: [.16, .2, .18], rock: [.34, .35, .34], rockAt: 420 }); sea(ctx, P, D, { deep: 0x2a3c46, mid: 0x4c626c, sky: 0x94a4ae, sun: [-.5, .3, -1], glint: 0xc8d4da, glintK: .3, y: -4.4 });
  // 남항대교: 실제 노선, 탑 없는 낮은 상자 다리. 가로등 줄
  { const f = along([[-1066.8, -1150.1], [-197.8, -650.2], [-106.6, -619.8], [16.4, -621.2], [358.7, -731.5]]), dk = s => 11 + 16 * Math.sin(Math.min(1, s / f.len) * Math.PI), bx = (s, o, y, w, h, d, c) => { const [x, z, ry] = f(s, o); X.box(w, h, d, x, y, z, 'plain', c, { ry, under: 1 }); }; for (let s = 8; s < f.len; s += 16) { const y = dk(s); bx(s, 0, y - 1.1, 16.4, 1.2, 25.6, [.74, .75, .74]); bx(s, 0, y - 4.6, 16.4, 3.5, 13, [.5, .58, .64]); for (const o of [-12.6, 12.6]) bx(s, o, y + .1, 16.4, 1.1, .4, [.82, .83, .82]); } for (let s = 40; s < f.len; s += 80) bx(s, 0, -7, 4.6, dk(s) + 2.6, 15, [.62, .62, .6]); for (let s = 20; s < f.len; s += 36) for (const o of [-12.4, 12.4]) { const [x, z] = f(s, o), y = dk(s); X.box(.36, 10, .36, x, y, z, 'plain', [.6, .62, .64]); L.box(2, .7, 2, x, y + 10, z, 'plain', [1.7, 1.45, 1], { under: 1 }); } } await ctx.br();
  // 물가 난간, 갯바위, 파도 거품과 물보라
  const E = []; for (let z = 70; z > -420; z -= 6) E.push([edge(z), z]); for (let i = 0; i < E.length - 1; i++) { const [a, b] = E[i], [c, d] = E[i + 1], l = Math.hypot(c - a, d - b), ry = -Math.atan2(d - b, c - a), x = (a + c) / 2 + .6, z = (b + d) / 2; X.box(l + .1, 7.2, 1, x, -6.4, z, 'conc', [.6, .59, .56], { ry }); if (i % 9 !== 5) { for (const y of [1.25, 1.65]) X.box(l, .08, .08, x, y, z, 'plain', [.78, .8, .82], { ry }); X.box(.12, 1, .12, x, .75, z, 'plain', [.78, .8, .82]); } }
  for (let i = 0; i < 130; i++) { const z = 66 - q() * 420; X.chunk(1 + q() * 2.4, edge(z) - 3 - q() * 7, -5.4, z, q, [.3, .3, .29]); } const SL = E.slice(0, 60); foam(P, SL.map(([x, z]) => [x - 9, z]), { off: [0, -10, -24, -44], w: 1.7 });
  for (const [z, w, h] of [[-26, 15, 9], [-74, 18, 12], [18, 13, 8], [-120, 20, 12], [-190, 22, 13]]) { const x = edge(z) - 5; K.glow(groups.detail, x, h * .2, z, w * 1.3, h * 1.2, 0xb8c8d0, .3); for (let k = 0; k < 26; k++) { const a = (q() - .5) * w, t = 1 - Math.abs(a) / w * 1.7; X.chunk(.25 + q() * .7, x + (q() - .5) * 4, -4 + q() * h * 1.1 * t, z + a, q, [1.15, 1.2, 1.22]); } }
  // 묘박지에 닻 내린 배
  for (const [x, z, L0, ry, c] of [[-420, -1100, 170, .3, [.14, .18, .26]], [-760, -900, 190, .2, [.4, .16, .12]], [-900, -500, 160, .5, [.14, .3, .28]], [-560, -420, 130, .1, [.2, .2, .22]]]) { const cc = Math.cos(ry), ss = Math.sin(ry), b = (w, h, d, a, y, k) => X.box(w, h, d, x + a * cc, y, z - a * ss, 'plain', k, { ry }); b(L0, 11, L0 * .15, 0, -5, c); b(L0 * .13, 16, L0 * .13, -L0 * .38, 6, [.86, .87, .86]); for (let i = 0; i < 3; i++) b(2, 12, 2, -L0 * .1 + i * L0 * .17, 6, [.72, .6, .3]); }
  // 물가 길 소품
  P.floor('asphalt', -64, 64, -62, 62, { step: 8, col: [.95, .95, .96] }); P.floor('paver', -64, -50, -62, 62, { y: P.Y + .02, col: [.86, .88, .9] }); P.lane(-20, -60, 60, { gap: 0, col: P.YELLOW }); P.roadText('천천히', -26, 24, 2.6, 6, Math.PI); for (const z of [-54, -26, 2, 30, 56]) P.lamp(-54, z, { side: 1, on: z !== 2, col: 0xdfe8ff }); for (const z of [-90, -124, -160]) P.lamp(edge(z) + 8, z, { side: 1, on: 1, col: 0xdfe8ff }); wirePoles(P, [[63.5, 60], [63.5, 26], [63.5, -8], [63.5, -48], [60, -86], [60, -122], [60, -160]]);
  // 절벽 계단: 물가에서 마을로
  for (let i = 0; i < 30; i++) X.box(3.2, .58 * (i + 1), 5, 65 + i * .62, 0, -52 - i * .5, 'conc', [.7, .7, .68]);
  P.roadSign(-8, -66, 0, ['해안 산책로 폐쇄'], { w: 7, h: 2 }); for (const [x, z, r] of [[-20, -30, 3.2], [-40, 4, 3], [28, -12, 3], [-10, 16, 3], [30, 32, 2.8], [-32, 44, 2.8]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[58, -56, 8, 5, 1], [24, 18, 4, 5, .8], [-18, 50, 7, 4, .8]]) P.heap(x, z, w, d, h); P.debris(62, 60, 210);
  P.fire(-46, 1.2, 52, 1.9); for (const a of [[-46, 2, 52, 1.8, 16, 6], [90, G(90, -200) + 8, -200, 5, 50, 10]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city: [], tower: [], lamps: [], spawn: { A: [-34, 56], B: [34, -54] } }, sides: [], covers, cam: { el: [10, 13], lift: [.28, .36] },
  weather: { sky: { top: 0x3c4c5c, mid: 0x6c7c88, horizon: 0xa8b2b8, ground: 0x424a50, sunDir: [.4, .3, -1], sunColor: 0xc8d4dc, sunSize: 900, sunGlow: .3, stars: 0, clouds: 1, cloudColor: 0x566470 }, env: envOf(HZ, 150, 2600) },
  mood: { skin: { look: [.92, .97, 1.04], tint: [.7, .76, .82], cover: [.86, .9, .96], litWin: .06 }, light: { key: [1, 1.05, 1.15], fill: [.9, .95, 1.05], amb: [1, 1.05, 1.15] }, rain: .8 },
  sea: { fog: { side: 'w', w: 46, col: 0xa4b2ba } },   // 부산만의 변수(prototype/sea-vars.js)
  off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
