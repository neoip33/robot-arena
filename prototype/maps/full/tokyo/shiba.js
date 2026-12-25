// 도쿄 2번 칸 "붉은 탑 아래" 전장: 시바 공원 앞 히비야 거리(맑은 낮). 칸 조건은 docs/stages/0-cells.md 6장, 치수표는 docs/TOKYO-FULL.md
// 자리: 전장 가운데 = 동경 139.750088, 북위 35.655974 (조조지 앞 히비야 거리 한가운데). 도쿄타워가 화면 북쪽(-z) 정면에 오게 지도를 시계 방향으로 56도 돌림(화면 북쪽 = 실제 북서쪽)
//   다시 굽기: place-data.py --lon 139.750088 --lat 35.655974 --rot 56 --r 1100 --south 200 --drop 展望台 --drop 東京タワー --out prototype/maps/full/tokyo/shiba.json
// 고증(실측 = 자료, 추정 = 비례로 잡음): 도쿄타워 333m, 다리 간격 88m, 큰 전망대 125m, 위 전망대 223.55m(실측). 조조지 붉은 문 앞면 약 20m·높이 21m, 본당 48×56m(윤곽 지도), 본당 높이 약 30m(추정). 히비야 거리 찻길 폭 약 24m(추정), 길 방향은 실제 그대로
//   일부러 다르게: 도쿄타워를 510m → 400m로 당기고 0.74배로 줄임(보이는 크기 약 0.94배. 더 키우면 전투 화면에서 큰 전망대가 잘림). 붉은 문을 113m 옆 → 62m 옆으로, 본당을 24m 옆으로 옮겨 탑 다리를 안 가리게
//   탑 바로 뒤에 겹치는 325m 유리 고층은 왼쪽으로 170m 옮김(탑 윤곽이 또렷하게)
//   싸움터에 걸친 건물과 나무를 비움. 길 건너 낮은 건물 넷은 지어낸 것. 기와지붕은 공용 도구의 우진각 모양(실제는 팔작지붕)
//   도쿄타워와 조조지는 싸움터 밖 배경이고 부서지지 않음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/shiba.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, cityBus, Q, LICENSE, OFF } from './kit.js';
import station from '../../seoul-real/place-station.js';
const V = import.meta.url;
// 히비야 거리: 가운데를 지나 동북동으로 26.6도
const RA = .464, cR = Math.cos(RA), sR = Math.sin(RA), rd = (s, o = 0) => [s * cR + o * sR, -s * sR + o * cR];
const BLD = [[-57.6, 48, 4, 4, 1, 1, 1], [56, 48.8, 5, 4, 2, 4, 1], [-57.6, -20, 4, 5, 1, 3, 0], [57.6, -4, 4, 4, 1, 0, 1]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6], PL = [9, 2.4, 6];
// 엄폐 고리: 가운데 둘레 반지름 약 26m에 여섯, 고리 안쪽과 바깥쪽으로 모두 돌 수 있음
const OBJ = [
  ['cstack', '점령군 컨테이너 벽', 1, 1, -.45, [13.4, 5.4, 2.8], 500, 1],
  ['citybus', '멈춰 선 버스', ...rd(25, 3), RA + .25, BUS, 220, .85], ['citybus', '멈춰 선 버스', ...rd(-27, -4), RA - .3, BUS, 220, .85],
  ['planter', '소나무 화단', -11, -25, RA, PL, 9999, .7, false], ['planter', '소나무 화단', 13, 29, RA, PL, 9999, .7, false],
  ['container', '점령군 컨테이너', 16, -34, .5, BOX, 300, 1], ['container', '점령군 컨테이너', -18, 34, .6, BOX, 300, 1],
  ['lattice', '붉은 감시탑', 35, 13, 0, [3.4, 13, 3.4], 150, .4], ['lattice', '붉은 감시탑', -36, -12, 0, [3.4, 13, 3.4], 150, .4],
  ['pwall', '무너진 돌담', -30, -46, .1, [12, 3, 2.4], 9999, .7, false], ['pwall', '무너진 돌담', 42, -36, .3, [12, 3, 2.4], 9999, .7, false], ['pwall', '무너진 돌담', 32, 54.1, Q, [12, 3, 2.4], 9999, .7, false], ['pwall', '무너진 돌담', -34, 54.1, Q, [12, 3, 2.4], 9999, .7, false],
  ...[[-63.1, -32.1], [-52.1, -32.1], [63.1, 6.6], [52.1, 6.6]].map(([x, z]) => ['jersey', '콘크리트 방호벽', x, z, Q, JER, 80, .3]),
  ['jersey', '콘크리트 방호벽', -4, 48.6, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -60.1, 14, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', 4, -48.6, .1, JER, 80, .3],
  ['car', '불탄 승용차', -20, -9, 1.9, CAR, 80, .45], ['car', '버려진 승용차', 17, 13, 1.2, CAR, 80, .45], ['car', '버려진 승용차', -40, 30, RA, CAR, 80, .45], ['van', '버려진 승합차', 40, -20, RA + .2, [4, 2.4, 2.2], 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 41 + i * 7, hurt }]);
const SHU = [.74, .13, .08], WOOD = [.27, .16, .1], PLA = [.7, .68, .62], ST = [.54, .52, .48], PINE = [[.13, .27, .1], [.17, .33, .12], [.09, .2, .08]];
// 소나무: 휘어진 줄기에 옆으로 퍼진 구름 모양 잎 덩이 (G = 모양 묶음)
function pine(G, x, z, h, y0, rr) { let p = [x, y0, z], lx = (rr() - .5) * .5, lz = (rr() - .5) * .5; const n = 6, bark = [.3, .19, .13]; for (let i = 0; i < n; i++) { lx += (rr() - .5) * .35; lz += (rr() - .5) * .35; const s = h / n * .92, e = [p[0] + lx * s, p[1] + s, p[2] + lz * s], w = h * .045 * (1 - i / n * .6); G.box(w, s * 1.12, w, (p[0] + e[0]) / 2, p[1], (p[2] + e[2]) / 2, 'plain', bark, { rz: -lx * .8, rx: lz * .8 }); p = e; if (i < 2) continue; for (let j = 0; j < (i === n - 1 ? 1 : 3); j++) { const a = i * 2.4 + j * 2.1 + rr(), L = i === n - 1 ? 0 : h * (.13 + .04 * (n - i)), cx = p[0] + Math.cos(a) * L, cz = p[2] + Math.sin(a) * L, R = h * (.15 + rr() * .05), cy = p[1] + (rr() - .3) * .5; for (let k = 0; k < 13; k++) { const b = rr() * 6.28, r = R * Math.sqrt(rr()), s2 = R * (.32 + rr() * .3), c = PINE[Math.floor(rr() * 3)], v = .75 + rr() * .6, q0 = [cx + Math.cos(b) * r, cy + (1 - (r / R) ** 2) * R * .34, cz + Math.sin(b) * r], t = rr() * 6.28; G.poly([0, 1, 2, 3].map(m => [q0[0] + Math.cos(t + m * Q) * s2, q0[1] + (m % 2 ? .1 : -.1) * s2, q0[2] - Math.sin(t + m * Q) * s2]), 'plain', [[.2, .2], [.5, .2], [.5, .5], [.2, .5]], c.map(u => u * v)); } G.box(R * 1.5, .12, R * 1.5, cx, cy - .15, cz, 'plain', PINE[2].map(u => u * .6), { ry: a, under: 1 }); } } }

function builders(ctx) { const { K, WC } = ctx, add = (g, G) => g.add(G.mesh(WC.wallM)); return { ...station.builders(ctx), citybus: cityBus(ctx),
  // 점령군이 길 한가운데 두 단으로 쌓은 컨테이너 벽
  cstack(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), C = [[.2, .3, .36], [.5, .22, .12], [.24, .27, .3], [.17, .27, .33]]; K.blob(g, 0, 0, w + 1.6, d + 1.6, .5); if (st === 3) { WC.heap(G, 0, 0, w, d + 1, 1.5, rr, 14); for (let i = 0; i < 10; i++) G.box(1.6 + rr() * 2.4, .1, 1.4, (rr() - .5) * w * .9, .3 + rr(), (rr() - .5) * d, 'pn1', C[i % 4], { ry: rr() * 3, rz: (rr() - .5) * .8 }); return add(g, G); }
    for (let k = 0; k < 4; k++) { const up = k > 1, x = (k % 2 ? 1 : -1) * w / 4 + (up ? .3 : 0), y = up ? 2.7 : 0, L = w / 2 - .15, e = { rz: st > 1 && up ? (k % 2 ? -.12 : .1) : 0, ry: up ? .04 : 0 }, m = C[k].map(v => v * (1 - st * .15)); if (st === 2 && k === 3) continue; G.box(L, 2.6, d - .2, x, y, 0, 'pn' + k % 3, m, e); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) G.box(.14, 2.2, .1, x - L / 2 + .35 + i * (L - .7) / 13, y + .2, s * (d / 2 - .07), 'plain', m.map(v => v * .8), e); for (const s of [-1, 1]) G.box(L, .18, .12, x, y + (s > 0 ? 2.42 : 0), d / 2 - .04, 'plain', m.map(v => v * 1.3), e); G.box(1.5, .3, .06, x + 1.4, y + 1.7, d / 2, 'plain', [.95, .5, .12], e); } add(g, G); },
  // 소나무가 선 돌 화단
  planter(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1.4, d + 1.4, .4); G.box(w, h - .4, d, 0, 0, 0, 'conc', ST); G.box(w + .4, .4, d + .4, 0, h - .4, 0, 'conc', ST.map(v => v * 1.12)); G.box(w - .8, .12, d - .8, 0, h, 0, 'plain', [.3, .4, .16]); pine(G, -w * .22, 0, 6.6, h, rr); pine(G, w * .26, .4, 5.4, h, rr); for (let i = 0; i < 9; i++) G.chunk(.2 + rr() * .4, (rr() - .5) * (w + 3), 0, (rr() > .5 ? 1 : -1) * (d / 2 + rr()), rr, ST); add(g, G); },
  // 기와를 얹은 돌담 토막(지어낸 것, 절 담이 아님)
  pwall(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1.4, d + 2, .4); for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const x = (i - 3.5 + (r % 2) * .4) * w / 8.4; if (r > 1 && (i > 5 || (i < 1 && r > 2))) continue; G.box(w / 8.4 - .04, .62, 1.5 - r * .1, x, r * .62, 0, 'pn' + (i + r) % 3, ST.map(v => v * (.85 + rr() * .3))); } G.box(w * .6, .22, 2.2, -w * .06, 2.48, 0, 'plain', [.26, .28, .31]); G.box(w * .6, .3, 1, -w * .06, 2.7, 0, 'plain', [.34, .36, .39]); WC.heap(G, w * .36, .2, 4, 3.4, 1.1, rr, 12); add(g, G); } }; }

async function build(ctx) {
  const D = await (await fetch(new URL('./shiba.json', V))).json(), P = makePlaceKit(ctx, { seed: 1002, look: [1, 1, 1], gnd: [.7, .7, .69], war: .25, dmg: .25, lit: 0, leafK: 1, sun: [-.5, .5], warm: [[-20, -9, 8, .4]] }), J = makeTokyoKit(ctx, P), { X, q } = P, G = P.X;
  // 절 자리, 탑 자리, 탑이 보이는 길목, 싸움터를 비움
  P.towers(D.near.map(b => b.h > 300 ? { ...b, p: b.p.map(([x, z]) => [x - 170, z]) } : b), { skip: (x, z, b) => (Math.abs(x) < 78 && z > -76 && z < 190) || (x > -60 && x < 130 && z < -50 && z > -255) || (Math.hypot(x - 5, z + 470) < 175 && Math.abs(x) < 125) }); await ctx.br();

  /* ── 땅: 비스듬히 지나는 찻길, 양옆 보도, 공원 풀밭 ── */
  P.floor('grass', -190, 190, -190, 170, { y: P.Y - .05, step: 8, col: [.9, .84, .76] }); P.floor('grass', -560, 560, -620, 520, { y: P.Y - .3, step: 60, col: [.8, .78, .72] });
  const band = (kind, o0, o1, y, e = {}) => { for (let s = -240; s < 240; s += 20) P.pad(kind, [rd(s, o0), rd(s + 20, o0), rd(s + 20, o1), rd(s, o1)], { y: P.Y + y, ...e }); };
  band('paver', -21, 21, -.015); band('asphalt', -12, 12, .008, { name: 'road' })
  // 공원 흙길과 자갈 마당
  const path = (kind, pts, w, col) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2; P.pad(kind, [[a[0] - nx, a[1] - nz], [b[0] - nx, b[1] - nz], [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], { y: P.Y - .03, col }); } }; path('sand', [[-90, -60], [-50, -56], [-22, -40], [-8, -24]], 5, [1, .94, .84]); path('sand', [[-70, 62], [-20, 46], [20, 42], [60, 32], [100, 34]], 5, [1, .94, .84]); P.pad('sand', [[-70, -112], [46, -112], [52, -84], [100, -90], [104, -120], [150, -150], [120, -240], [-60, -200]], { y: P.Y - .035, col: [1, .95, .86] }); P.pad('granite', [[53, -90], [73, -92], [70, -50], [58, -46]], { y: P.Y - .025, col: .95 }); for (let i = 0; i < 26; i++) { const x = (q() - .5) * 124, z = (q() - .5) * 116, r = 2 + q() * 4; P.pad('dirt', P.ngon(x, z, r, 11, q() * 6, r * (.5 + q() * .5)), { y: P.Y - .032, col: [.66, .68, .6] }); };
  const line = (o, on, gap, w, col) => { for (let s = -230; s < 230; s += on + gap) { if (Math.abs(s - 42) < 8 || Math.abs(s + 52) < 6 || q() < .1) continue; P.markPoly([rd(s, o - w / 2), rd(s + on, o - w / 2), rd(s + on, o + w / 2), rd(s, o + w / 2)], col); } }; for (const o of [-8.2, -4.6, 4.6, 8.2]) line(o, 5, 5, .16); for (const o of [-.22, .22]) line(o, 5, 0, .15, P.YELLOW); for (const o of [-11.6, 11.6]) line(o, 5, 0, .12);
  J.zebra(...rd(42, -12), ...rd(42, 12), 5); J.zebra(...rd(-52, -12), ...rd(-52, 12), 5); for (const [s, a, b] of [[36, .6, 11.6], [48.4, -11.6, -.6], [-58, .6, 11.6], [-46, -11.6, -.6]]) P.markPoly([rd(s, a), rd(s + .45, a), rd(s + .45, b), rd(s, b)]);
  for (const o of [-12.1, 12.1]) for (let s = -230; s < 230; s += 10) { const [x, z] = rd(s + 5, o); X.box(9.96, .16, .28, x, 0, z, 'conc', [.7, .69, .66], { ry: RA }); }

  /* ── 도쿄타워: 언덕 위, 북쪽 정면 ── */
  const TX = 4, TZ = -400; P.cap(P.ngon(TX, TZ, 96, 30), 7, [.22, .32, .15]); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.2832, b = (i + 1) / 30 * 6.2832, e = (r, t, y) => [TX + Math.cos(t) * r, y, TZ - Math.sin(t) * r]; X.quad(e(132, a, 0), e(132, b, 0), e(96, b, 7), e(96, a, 7), 'plain', [.2, .2, .5, .5], [.2, .29, .14]); }
  J.tokyoTower(TX, TZ, { k: .74, y: 5, ry: .4, thick: 1.25, orange: [.95, .25, .07] }); { const c = Math.cos(.4), s = Math.sin(.4); for (const a of [-1, 1]) for (const b of [-1, 1]) X.box(9, 3, 9, TX + (a * c + b * s) * 32.6, 6.6, TZ + (-a * s + b * c) * 32.6, 'conc', [.66, .65, .62], { ry: .4 }); X.box(44, 12, 34, TX, 7, TZ, 'plain', [.74, .73, .7], { ry: .4 }); for (let f = 0; f < 3; f++) X.box(44.2, 1.7, 34.2, TX, 9 + f * 3.6, TZ, 'plain', [.12, .16, .2], { ry: .4 }); } await ctx.br();

  /* ── 조조지: 붉은 2층 문과 본당, 딸린 전각. 부서지지 않는 배경 ── */
  const hall = (x, z, w, d, ry, o) => { const c = Math.cos(ry), s = Math.sin(ry), at = (a, b) => [x + a * c + b * s, z - a * s + b * c], { y0 = 1, h, col, n = 7, wall = PLA } = o; X.box(w + 5, y0, d + 5, x, 0, z, 'plain', ST, { ry }); X.box(w - 1.6, h, d - 1.6, x, y0, z, 'plain', wall, { ry }); for (const e of [-1, 1]) { for (let i = 0; i <= n; i++) { const [a, b] = at(-w / 2 + .5 + i * (w - 1) / n, e * (d / 2 - .5)); X.cyl(.42, .4, h, a, y0, b, col, 8); if (i < n) { const [u, v] = at(-w / 2 + .5 + (i + .5) * (w - 1) / n, e * (d / 2 - .72)); X.box((w - 1) / n * .62, h * .66, .12, u, y0 + .3, v, 'plain', i % 2 ? col.map(k => k * .8) : [.16, .1, .07], { ry }); } } const m = Math.max(2, Math.round(d / 6)); for (let i = 0; i <= m; i++) { const [a, b] = at(e * (w / 2 - .5), -d / 2 + .5 + i * (d - 1) / m); X.cyl(.42, .4, h, a, y0, b, col, 8); } } X.box(w + .6, .7, d + .6, x, y0 + h - .8, z, 'plain', col, { ry }); return y0 + h; };
  const roof = o => P.giwa({ plaster: 0, lift: .07, ...o });
  { const x = 62, z = -96, ry = -.12, w = 20, d = 9.5, c = Math.cos(ry), s = Math.sin(ry), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];   // 붉은 문
    const y1 = hall(x, z, w, d, ry, { y0: .9, h: 6.5, col: SHU, n: 5 }); roof({ x, z, w: w + 6, d: d + 6, y: y1, h: 3, ry, ridge: .82 }); X.box(w + 2.6, .4, d + 2.6, x, y1 + 2.5, z, 'plain', SHU, { ry }); for (const e of [-1, 1]) for (const y of [.7, 1.2]) { const [a, b] = at(0, e * (d / 2 + 1.2)); X.box(w + 2.6, .13, .13, a, y1 + 2.8 + y, b, 'plain', SHU, { ry }); } for (let i = 0; i <= 12; i++) { const [a, b] = at(-w / 2 - 1.2 + i * (w + 2.4) / 12, d / 2 + 1.2); X.box(.16, 1.5, .16, a, y1 + 2.8, b, 'plain', SHU, { ry }); }
    X.box(w * .9, 4.8, d * .82, x, y1 + 2.8, z, 'plain', SHU, { ry }); for (let i = 0; i < 5; i++) { const [a, b] = at((i - 2) * 3.5, d * .41 + .06); X.box(2.5, 2.4, .1, a, y1 + 4.1, b, 'plain', i === 2 ? WOOD : PLA, { ry }); } X.box(w + .6, .8, d + .6, x, y1 + 7, z, 'plain', SHU, { ry }); roof({ x, z, w: w + 7, d: d + 7, y: y1 + 7.7, h: 5.2, ry, ridge: .56 });
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const [a, b] = at(e * (w / 2 + 5 + i * 9), 0); X.box(9, 3.4, 1, a, 0, b, 'plain', PLA, { ry }); X.box(9, .5, 1.1, a, 0, b, 'plain', ST, { ry }); X.box(9.1, .45, 2.2, a, 3.4, b, 'plain', [.27, .29, .32], { ry }); X.box(9.1, .4, .9, a, 3.85, b, 'plain', [.33, .35, .38], { ry }); } }
  { const x = 72, z = -198, ry = -.1, y1 = hall(x, z, 47, 42, ry, { y0: 4, h: 8, col: WOOD, n: 9 }); roof({ x, z, w: 54, d: 49, y: y1, h: 6, ry, ridge: .72 }); X.box(38, 6, 33, x, y1 + 1.6, z, 'plain', PLA, { ry }); X.box(39, 1, 34, x, y1 + 5.6, z, 'plain', WOOD, { ry }); roof({ x, z, w: 47, d: 42, y: y1 + 6.4, h: 11.5, ry, ridge: .5 }); }
  for (const [x, z, w, d, h] of [[-46, -128, 22, 14, 5], [-84, -104, 16, 12, 4.4], [16, -150, 20, 14, 5], [118, -112, 15, 11, 4.5], [128, -168, 20, 15, 5]]) { const y = hall(x, z, w, d, -.1, { h, col: WOOD, n: 5 }); roof({ x, z, w: w + 4, d: d + 4, y, h: d * .36, ry: -.1, ridge: .55 }); } await ctx.br();

  /* ── 나무: 소나무 줄과 공원 숲 ── */
  for (let s = -140; s < 150; s += 15) { for (const o of [-31, 33]) { const [x, z] = rd(s + q() * 5, o + (q() - .5) * 5); if (Math.abs(x) < 68 && Math.abs(z) < 64 || (x > 34 && x < 92 && z < -76)) continue; pine(G, x, z, 9 + q() * 4, 0, q); } }
  for (const [x, z, h] of [[-38, -72, 12], [-20, -78, 10], [2, -72, 11], [22, -80, 10], [-60, -70, 12], [-76, -48, 11], [-78, -22, 12], [-74, 4, 10], [74, -62, 10], [82, 18, 12], [78, 36, 10], [76, 58, 11], [-76, 34, 11], [-80, 56, 12], [-52, -88, 11]]) pine(G, x, z, h, 0, q);
  for (let i = 0; i < 90; i++) { const x = (q() - .5) * 340, z = -100 - q() * 190; if ((x > 24 && x < 150 && z > -235) || (x > -96 && x < 34 && z > -166 && z < -92)) continue; P.tree(x, z, 9 + q() * 5, { leaf: 'pine', n: 60, bare: 0 }); }
  for (let i = 0; i < 40; i++) { const a = Math.PI + q() * Math.PI, r = 100 + q() * 26; P.tree(TX + Math.cos(a) * r, TZ - Math.sin(a) * r, 11 + q() * 5, { leaf: 'pine', n: 55, bare: 0, y: 2 }); }
  P.grass(-62, 62, -58, -28, 240, [.36, .46, .18]); P.grass(-62, 62, 26, 58, 240, [.36, .46, .18]);

  /* ── 거리 소품과 크기 자 ── */
  J.signal(...rd(34, 14.4), RA); J.signal(...rd(50, -14.4), RA + Math.PI); J.signal(...rd(-62, 14.4), RA); for (const [s, o, r, c] of [[80, 4, .1, [.6, .5, .1]], [-86, -6, 3.1], [96, -5, 3.2], [-110, 6, 0, [.6, .12, .1]]]) J.taxi(...rd(s, o), RA + r, c); J.bus(...rd(120, 3), RA, [.16, .42, .3]);
  for (const s of [-84, -56, -14, 14, 58, 86]) { const [x, z] = rd(s, -14); P.lamp(x, z, { side: 1 }); } P.roadSign(...rd(74, -13), RA, ['日比谷通り', '芝公園'], { w: 5, h: 2 }); P.roadSign(...rd(-72, 13), RA, ['↑ 芝公園'], { w: 4.4, h: 1.3 });
  for (const [x, z, r] of [[-46, 58.6, 0], [-44.8, 58.6, 0], [66, 22, -Q]]) J.vend(x, z, r, [[.6, .1, .1], [.12, .2, .5], [.8, .8, .78]][Math.abs(x | 0) % 3], 0); P.bench(-24, -54, 0); P.bench(26, -56, .2); P.person(...rd(-70, 16), .4); P.person(...rd(72, 17), 2, [.2, .4, .7]); J.sign('wide', 6, 56, 4.6, 55.4, 0, 9, 1.5, { on: 0 });

  /* ── 침공 흔적 ── */
  for (const [x, z, r] of [[-14, 12, 3.8], [15, -14, 3.4], [-32, 6, 3], [34, -8, 2.8], [4, 38, 3], [-46, -44, 3], [50, 28, 3]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-72, 20, 10, 7, 2], [70, -24, 9, 6, 1.6], [15, -11, 7, 3, .5], [-14, 15, 7, 3, .5], [4, 66, 12, 5, 1.2]]) P.heap(x, z, w, d, h); P.debris(62, 56, 230);
  for (const [s, o, r, f] of [[-78, 2, .4], [74, -6, 1.2, 1], [-98, -3, .2]]) P.wreck(...rd(s, o), r, f); P.fire(-20, 1.2, -9, 1.9); for (const a of [[-20, 2, -10, 2.2, 26, 8], [-210, 30, -330, 13, 120, 10], [230, 40, -300, 15, 130, 10]]) P.smoke(...a);
  J.finish(); await P.finish();
}
const HZ = 0xb9cedd, L1 = d => ({ c: 0xffffff, i: 1, ...(d && { dir: d }) });
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-20, 50], B: [28, -50] } }, sides: [], covers, cam: { el: [9, 13], lift: [.25, .36] },
  weather: { note: '맑은 한낮', sky: { top: 0x2f72b8, mid: 0x7fb2d8, horizon: 0xcfdfe6, ground: 0x6a6a64, sunDir: [-.5, .7, .5], sunColor: 0xfff6e0, sunSize: 300, sunGlow: .3, stars: 0, clouds: .5, cloudColor: 0xf4f6f6 }, env: { background: HZ, fog: { color: HZ, near: 280, far: 2400, backdropFar: 2400 }, lighting: { key: L1([-4, 12, 8]), fill: L1([4, 6, -8]), amb: L1() } } },
  off: OFF, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 }, license: LICENSE, builders, build,
};
