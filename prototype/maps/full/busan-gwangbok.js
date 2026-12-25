// 부산 8번 칸 "꺼진 불빛 거리" 전장: 용두산 부산타워를 바라보는 광복로(밤). 칸 조건은 docs/stages/0-cells.md·2-busan.md
// 자리: 전장 가운데 = 동경 129.0298531, 북위 35.0993216(광복로). 지도를 -67도 돌려 화면 북쪽 = 용두산 쪽(방위 67도)
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 129.0298531 --lat 35.0993216 --rot=-67 --r 1100 --south 260 --clear=-64,-60,64,60 --drop 부산타워 --dem 3600 --step 60
// 고증(docs/cities/부산/고증.md): 길 방향·둘레 건물·용두산 높이는 자료 그대로. 부산타워 높이 120m는 실제 치수, 흰 원기둥과 팔각 전망대·옆의 팔각 정자는 사진 기준
//   탑은 실제로 약 300m 거리라 전투 화면에서 위가 잘려, 크기는 그대로 두고 전망대까지 보이게 뒤로 물림(TW). 길은 실제보다 넓힘(18m), 전장 안 상가는 지어낸 것
import { makePlaceKit } from '../kit/place-kit.js';
import { Q, SZ, LICENSE, OFF, WET0, envOf, coversOf, cityOf, builders as base, hillCovers, slabCover, terrain, hillHouses, farDem, along, busanTower } from '../kit/busan-kit.js';
const V = import.meta.url, ST = [[-69.4, 166.1], [8.3, 3.5], [74.3, -131.4], [214.6, -267.4]], sf = along(ST), TW = [-70, -520];
const BLD = [[-54.4, -8, 6, 5, 2, 2, 1], [-24, -40, 6, 5, 2, 5, 0], [54.4, 2, 6, 5, 1, 1, 1], [27, 41, 6, 5, 2, 2, 0], [-54.4, 40, 6, 5, 1, 5, 0]];
const OBJ = [
  ['slab', '무너진 상가 바닥', 6, -6, .5, [14, 5.6, 8], 9999, 1, false], ['slab', '무너진 상가 바닥', -17, 24, -.4, [12, 4.8, 7], 9999, 1, false], ['slab', '무너진 상가 바닥', 28, -34, 2.6, [13, 5.2, 8], 9999, 1, false],
  ['arch', '떨어진 빛 장식', 30, -13, .4, [13, 2.2, 2], 160, .45], ['arch', '떨어진 빛 장식', -2, 46, -.3, [13, 2.2, 2], 160, .45],
  ['mkt', '먹거리 노점 지붕', 55, -29, 0, [14, 4.4, 9], 500, 1], ['mkt', '먹거리 노점 지붕', -28.6, 4, 0, [14, 4.4, 9], 500, 1],
  ['citybus', '멈춰 선 버스', -40, 21, .1, SZ.bus, 220, .85], ['truck', '배달하던 용달차', 27, 14, .3, [5.2, 2.4, 2.2], 140, .7], ['car', '불탄 택시', 8, 20, .9, SZ.car, 80, .45], ['car', '버려진 택시', -56, -58.6, 0, SZ.car, 80, .45],
  ['lattice', '붉은 감시탑', -62.3, 14, 0, SZ.tower, 150, .4], ['lattice', '붉은 감시탑', 62.3, 30, 0, SZ.tower, 150, .4],
  ['jersey', '콘크리트 방호벽', -29, -19, .1, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 30, -58.7, 0, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 4, -26, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', 48, 23, Q, SZ.jersey, 80, .3], ['jersey', '콘크리트 방호벽', -44, 58.7, 0, SZ.jersey, 80, .3],
  ['container', '점령군 컨테이너', 60.7, 58.6, 0, SZ.box20, 300, 1], ['container', '점령군 컨테이너', 4, -58.6, 0, SZ.box20, 300, 1],
];
const covers = coversOf(OBJ), city = cityOf(BLD), HZ = 0x1c2440, LEDS = [[1.5, .85, .35], [.3, 1.05, 1.5], [1.5, .45, .8]];
const builders = ctx => { const { K, WC } = ctx; return { ...base(ctx), ...hillCovers(ctx), slab: slabCover(ctx),
  // 떨어진 빛 장식: 거리 위에 걸려 있던 둥근 철틀과 전구. 절반은 아직 켜져 있음
  arch(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), N = 14, k = st > 1 ? .5 : 1, C = LEDS[Math.abs(Math.round(c.pos ? c.pos[0] : 0)) % 3]; K.blob(g, 0, 0, w, d + 1.4, .45); const pt = (i, r) => { const a = Math.PI * i / N; return [-Math.cos(a) * w * .5 * r, .15 + Math.sin(a) * h * .92 * r * k, 0]; };
    for (const z of [-d * .4, d * .4]) for (const r of [1, .78]) for (let i = 0; i < N; i++) { const a = pt(i, r), b = pt(i + 1, r), l = Math.hypot(b[0] - a[0], b[1] - a[1]); G.box(l + .05, .14, .14, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .07, z, 'plain', [.34, .35, .38], { rz: Math.atan2(b[1] - a[1], b[0] - a[0]), under: 1 }); if (st < 3 && rr() < .7 - st * .2) K.box(g, .34, .26, .18, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .1, z + .12, K.basic(new ctx.THREE.Color(...C.map(v => Math.min(1, v))).getHex())); }
    for (let i = 0; i <= N; i += 2) { const p = pt(i, .9); G.box(.1, .1, d * .8, p[0], p[1], 0, 'plain', [.3, .31, .34], { under: 1 }); } for (let i = 0; i < 12; i++) G.chunk(.15 + rr() * .3, (rr() - .5) * w, 0, (rr() - .5) * (d + 2), rr, [.4, .4, .42]); g.add(G.mesh(WC.wallM)); if (st < 2) K.glow(g, 0, 1.2, 0, w, 4, new ctx.THREE.Color(...C.map(v => Math.min(1, v))).getHex(), .35); } }; };

async function build(ctx) {
  const D = await (await fetch(new URL('./busan-gwangbok.json', V))).json(), P = makePlaceKit(ctx, { seed: 808, look: [.56, .56, .72], gnd: [.42, .4, .46], war: .24, dmg: .3, lit: .2, leafK: .4, warm: [[8, 20, 20, .35], [-10, 30, 22, .2], [30, -40, 24, .2]] }), { X, L, q } = P, { K, groups } = ctx, SG = groups.detail;
  const off = (x, z) => { const [a, b] = sf(sf.at(x, z)); return Math.hypot(x - a, z - b); }, HILL = [-115.7, -284.3];
  const { G } = terrain(ctx, P, D.dem, { fade: 40, reach: 1000, floor: -9, tone: [.2, .2, .25], shape: (g, x, z) => off(x, z) < 26 ? g * Math.max(0, (off(x, z) - 14) / 12) : g, col: (x, z, s, y) => y > 13 && Math.hypot(x - HILL[0], z - HILL[1]) < 210 ? [.5, .62, .42] : [1, 1, 1] }); await ctx.br();
  hillHouses(P, G, D.near, { skip: (x, z) => off(x, z) < 15 || (Math.hypot(x - HILL[0], z - HILL[1]) < 130 && G(x, z) > 14), fine: 160, lit: .24, pal: [[.8, .78, .74], [.7, .72, .76], [.82, .74, .66], [.66, .68, .7]], roofs: [[.4, .4, .42], [.3, .42, .34], [.46, .44, .42]], hK: (b, a) => a > 200 ? 13 : 9.5 }); await ctx.br();
  P.hills(farDem(D.dem, 1000), { near: 900, far: 5000, haze: 0x263052, haze0: .3, col: [.06, .08, .1], rock: [.1, .11, .13], rockAt: 400 });
  P.floor('paver', -66, 66, -62, 62, { step: 8, col: [.8, .76, .8] });
  // 용두산 숲과 부산타워, 팔각 정자
  for (let i = 0; i < 150; i++) { const a = q() * 6.283, r = 30 + q() * 150, x = HILL[0] + Math.cos(a) * r, z = HILL[1] + Math.sin(a) * r, y = G(x, z); if (y > 15 && off(x, z) > 24) { X.cyl(.3, .25, 3, x, y - .3, z, [.12, .1, .09], 5); X.cyl(2.6, .4, 6.4, x, y + 2, z, [.07 + q() * .04, .13 + q() * .04, .09], 6); } }
  { const [x, z] = TW, y = Math.max(34, G(x, z)); X.cyl(130, 46, y + 2, x, -2, z, [.1, .14, .1], 22); busanTower(P, x, z, y, { col: [1.25, 1.25, 1.3], night: [1.5, 1.2, .8] }); K.glow(groups.detail, x, y + 96, z + 14, 70, 60, 0xffe0b0, .4); K.glow(groups.detail, x, y + 45, z + 14, 34, 120, 0xbfd0ff, .22);
    const px = x + 34, pz = z + 16; X.cyl(8, 8, 1.2, px, y - 1, pz, [.6, .58, .55], 8); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; X.cyl(.4, .4, 5, px + Math.cos(a) * 5.6, y + .2, pz + Math.sin(a) * 5.6, [.6, .2, .14], 6); } X.cyl(8.6, 4.4, 2.6, px, y + 5.2, pz, [.24, .34, .32], 8); X.cyl(4, 4, 2.2, px, y + 7.6, pz, [.5, .24, .16], 8); X.cyl(6.4, .4, 3.6, px, y + 9.6, pz, [.24, .34, .32], 8); L.box(7, 2, 7, px, y + 2, pz, 'plain', [1, .7, .35]); }
  // 광복로: 돌 깐 길, 가운데 차선 하나, 늘어선 간판
  for (let s = 40; s < sf.len - 8; s += 4) { const qd = (a, b, c, e = 4.05) => { const p = [sf(s, a), sf(s, b), sf(s + e, b), sf(s + e, a)].map(v => [v[0], v[1]]); P.markPoly(p, c); }; qd(-9, -3.6, 0x4a4650); qd(3.6, 9, 0x4a4650); qd(-3.6, 3.6, 0x26262d); for (const o of [-9, 9, -3.6, 3.6]) qd(o - .12, o + .12, 0x6a6860); if (s % 8 === 0) for (const o of [-6.3, 6.3]) qd(o - 2.5, o + 2.5, 0x625c60, .3); }
  const NM = ['별너울노래방', '돌담치 국수', '바람골 철물', '물마루다방', '뱃머리 이발소', '갈매길 신발', '윤슬 안경', '은빛 양복점'], CO = [['#17324a', '#bfeaff'], ['#4a1a1a', '#ffd9a0'], ['#1c3a2a', '#c8ffd8'], ['#3a2a10', '#ffe08a'], ['#2a1c44', '#e6ccff']]; let k = 0;
  for (let s = sf.at(36, -52) + 22; s < sf.at(74, -131) + 120; s += 11) for (const o of [-1, 1]) { const [x, z, ry] = sf(s, o * 13.4), n = NM[k % NM.length], [bg, fg] = CO[k % 5], on = k % 3 !== 1; K.sign(groups.signs, on ? n : n, on ? bg : '#1a1a1e', on ? fg : '#55555c', 6.2, 1.7, x, 5 + (k % 2) * 4.2, z, { w: 256, h: 70, glow: on ? 5 : 0, ry: ry + (o > 0 ? Math.PI : 0) }); k++; }
  BLD.forEach(([x, z, nx, nz], i) => { const [bg, fg] = CO[i % 5]; K.sign(groups.signs, NM[(i + 3) % 8], bg, fg, 7, 1.8, x, 4.6, z + nz * 1.6 + .5, { w: 256, h: 66, glow: 4 }); });
  // 거리 위 빛 장식: 절반은 끊어져 늘어짐
  for (let i = 0; i < 13; i++) { const s = sf.at(36, -52) + 14 + i * 13, A = sf(s, -10), B = sf(s, 10), C = LEDS[i % 3], cut = i % 4 === 2; for (const p of [A, B]) X.cyl(.16, .12, 12, p[0], 0, p[1], [.3, .3, .33], 6); const n = 26, pt = t => [A[0] + (B[0] - A[0]) * t, cut ? 11.6 - Math.min(1, t / .6) ** 2 * 9 : 11.6 - 2.4 * Math.sin(t * Math.PI), A[1] + (B[1] - A[1]) * t]; for (let j = 0; j <= n * (cut ? .6 : 1); j++) { const p = pt(j / n); L.box(.3, .3, .3, ...p, 'plain', C, { under: 1 }); if (!cut && j % 5 === 2) for (let m = 1; m < 5; m++) L.box(.2, .3, .2, p[0], p[1] - m * .55, p[2], 'plain', C, { under: 1 }); } if (i < 8) { const m = sf(s, 0); K.glow(groups.detail, m[0], 10, m[1], 20, 8, [0xffb060, 0x50c0ff, 0xff70a0][i % 3], .3); K.pool(SG, m[0], m[1], 20, 14, [0xffa050, 0x40a0ff, 0xff60a0][i % 3], .22); } }
  for (const [x, z] of [[-30, 60], [-4, 8], [20, -44], [44, -20], [-48, 24]]) P.lamp(x, z, { side: 1, on: 1, col: 0xffcf9a }); for (const [x, z] of [[8, 34], [-36, 48], [46, 18], [-6, -30], [12, -48]]) P.tree(x, z, 6.5, { leaf: 'ginkgo', n: 90, bare: .7 });
  P.roadSign(33, -66, 0, ['↖ 용두산공원   자갈치 →'], { w: 7, h: 2 });
  for (const [x, z, r] of [[16, 4, 3.2], [-10, 12, 3], [36, -20, 3], [-24, 44, 3], [-12, -20, 2.8], [40, 56, 2.8]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-54, 14, 9, 4, .8], [44, -8, 4, 6, .8], [12, 50, 7, 4, .8], [-6, -46, 7, 4, .8]]) P.heap(x, z, w, d, h); P.debris(62, 60, 230);
  for (const [x, y, z, s] of [[8, 1.2, 20, 1.9], [-54, 9.5, -10, 2.2], [120, 10, -120, 3]]) P.fire(x, y, z, s); for (const a of [[8, 2, 20, 1.8, 18, 6], [-54, 11, -11, 4, 40, 10], [120, 12, -122, 5, 60, 10]]) P.smoke(...a);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-24, 56], B: [44, -58] } }, sides: [], covers, cam: { el: [8, 11], lift: [.32, .42] },
  weather: { env: envOf(HZ, 160, 2200) }, off: OFF, wetFloor: WET0, license: LICENSE, builders, build,
};
