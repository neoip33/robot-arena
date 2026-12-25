// 도쿄 9번 칸 "지하 광장" 전장: 신주쿠역 서쪽 출구(정전된 밤, 중간보스 세라). 칸 조건은 docs/stages/0-cells.md 6장, 치수표는 docs/TOKYO-FULL.md
// 자리: 전장 가운데 = 동경 139.6985, 북위 35.69059(지하 광장 구멍 가운데, 실제 환기탑 두 개가 선 곳). 화면 북쪽(-z) = 실제 서쪽
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 139.6985 --lat 35.69059 --rot 90 --r 760 --south 160 --drop モード学園 --drop 東京都庁舎 --out prototype/maps/full/tokyo/shinjuku.json
//   높이 0 = 지하 광장 바닥, 거리 바닥 = 12.5m(ST). 하늘로 뚫린 큰 타원 구멍 안에서 싸움. 나선 경사로와 거리는 올라갈 수 없는 배경
//   일부러 다르게: ① 구멍을 게임용으로 키움. 실제 약 60×50m(추정), 깊이 6~7m → 190×174m, 깊이 12.5m(기체 8.9m가 천장판 밑에 설 수 있게) ② 남쪽 천장판과 경사로는 무너져 비었다고 봄(전투 카메라를 가리지 않게)
//     ③ 고치 탑을 실제 약 180m·오른쪽 38도에서 약 820m·오른쪽 12도로, 도청은 약 630m → 950m로 물림(크기는 그대로, 꼭대기까지 보이게). 흰 띠는 멀리서 읽히게 굵고 성기게 ④ 두 탑 앞을 가리는 고층은 윗부분이 무너진 것으로 낮춤 ⑤ 공사 크레인은 실제로는 역 쪽(화면 남쪽)인데 북쪽 가장자리로 옮김
//   도청과 고치 탑은 배경이고 부서지지 않음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/shinjuku.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, Q, LICENSE, OFF } from './kit.js';
import gwanghwa from '../seoul-gwanghwa.js';
const V = import.meta.url, ST = 12.5, TAU = Math.PI * 2;
// 지하상가 칸막이 건물(천장이 떨어져 지붕이 드러남): 4족이 오름
const BLD = [[-47.2, 26, 5, 4, 1, 1, 1], [47.2, 30, 5, 4, 1, 3, 1], [49, -24, 4, 5, 1, 4, 1]];
const JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6], COL = [2.4, 11, 2.4], PL = [9, 2.6, 6];
// 앵커 록 자리: 서쪽 상가 북쪽 벽, 동쪽 상가 둘 사이, 북서 낮은 단 뒤
const OBJ = [
  ['vent', '환기탑', -3, -8, 0, [10, 17, 10], 9999, 1, false], ['vent', '작은 환기탑', 18, -22, 0, [7.2, 13, 7.2], 9999, 1, false],
  ['column', '굵은 기둥', -30, -50, 0, COL, 9999, .6, false], ['column', '굵은 기둥', 30, -50, 0, COL, 9999, .6, false], ['column', '굵은 기둥', -54, -26, 0, COL, 9999, .6, false], ['column', '굵은 기둥', 0, -49, 0, COL, 9999, .6, false], ['column', '부러진 기둥', -27, 4, 0, [2.4, 6, 2.4], 9999, .5, false], ['column', '부러진 기둥', 27, 6, 0, [2.4, 5, 2.4], 9999, .5, false], ['column', '부러진 기둥', 2, 48, 0, [2.4, 5.4, 2.4], 9999, .5, false],
  ['plinth', '타일 단', -30, -28, 0, PL, 9999, .5, false], ['plinth', '타일 단', 2, 24, 0, PL, 9999, .5, false],
  ['container', '점령군 컨테이너', -52, 16, Q, BOX, 300, 1], ['container', '점령군 컨테이너', -37.6, 26, Q, BOX, 300, 1], ['container', '점령군 컨테이너', 37.6, 30, Q, BOX, 300, 1], ['container', '점령군 컨테이너', 38.8, -30, 0, BOX, 300, 1],
  ['jersey', '콘크리트 방호벽', -22, 47, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 26, 47, -.1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 49, 4, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', -50, -6, 0, JER, 80, .3],
  ['car', '떨어진 승용차', -62.6, -44, Q, CAR, 80, .45], ['car', '불탄 승용차', 62.6, 14, Q, CAR, 80, .45], ['van', '뒤집힌 승합차', 14, -58.6, 0, [4, 2.4, 2.2], 80, .45], ['crates', '점령군 물자 상자', -30, 58.6, 0, [4, 1.8, 2], 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 131 + i * 7, hurt }]);
const TILE = [.46, .25, .15], TILE2 = [.62, .46, .3], CONC = [.5, .49, .47], DK = [.09, .1, .12];

function builders(ctx) { const { K, WC } = ctx; return { ...gwanghwa.builders(ctx),
  // 유약 타일 붙인 원통 환기탑: 위쪽에 세로 환기 틈, 아래는 담쟁이
  vent(g, c, st, rr) { const [w, h] = c.size, r = w / 2, G = new WC.Geo(), n = 28; K.blob(g, 0, 0, w + 4, w + 4, .5); G.cyl(r + .3, r + .3, .6, 0, 0, 0, CONC, n); for (let y = .6, k = 0; y < h - .6; y += 1.05, k++) G.cyl(r, r, Math.min(1.05, h - .6 - y), 0, y, 0, TILE.map(v => v * (.9 + (k * 7 % 5) * .05)), n); G.cyl(r + .3, r + .3, .6, 0, h - .6, 0, CONC, n); G.cyl(r + .1, r + .1, .3, 0, h - 5.4, 0, CONC, n); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; G.box(.5, 3.6, .2, Math.sin(a) * (r + .02), h - 4.7, Math.cos(a) * (r + .02), 'plain', [.03, .03, .035], { ry: a }); }
    const N = w > 8 ? 1500 : 700; for (let i = 0; i < N; i++) { const a = rr() * TAU, y = .3 + (h - 6) * rr() ** 1.25, t = Math.sin(a * 3 + c.pos[0]) + .6 * Math.sin(a * 7 + 1) + (1 - y / (h - 6)) * 2.1; if (t < .85) continue; const s = .2 + rr() * .22, q = r + .12 + rr() * .16, x = Math.sin(a) * q, z = Math.cos(a) * q, u = [Math.cos(a) * s, 0, -Math.sin(a) * s], o = (rr() - .5) * s, k = .7 + rr() * .7; G.poly([[x - u[0], y + o, z - u[2]], [x + o * .4, y - s, z], [x + u[0], y - o, z + u[2]], [x, y + s, z + o * .4]], 'plain', [[.2, .5], [.4, .3], [.6, .5], [.4, .7]], [.12 * k, .27 * k, .09 * k]); } g.add(G.mesh(WC.wallM)); },
  // 굵은 기둥: 낮은 것은 부러져 철근이 드러남
  column(g, c, st, rr) { const [w, h] = c.size, G = new WC.Geo(), r = w / 2, br = h < 8; K.blob(g, 0, 0, w + 2, w + 2, .5); G.cyl(r + .15, r + .15, .4, 0, 0, 0, CONC, 16); for (let y = .4, k = 0; y < h - (br ? 0 : 1.4); y += 1, k++) G.cyl(r, r, 1, 0, y, 0, k === 2 ? [.62, .5, .12] : TILE2.map(v => v * (.88 + (k % 3) * .07)), 16); if (br) { for (let i = 0; i < 9; i++) G.box(.07, .9 + rr() * 1.2, .07, (rr() - .5) * 1.5, h - .1, (rr() - .5) * 1.5, 'plain', [.36, .2, .12], { rz: (rr() - .5) * 1.1, rx: (rr() - .5) }); for (let i = 0; i < 12; i++) G.chunk(.25 + rr() * .5, (rr() - .5) * 5, .1, (rr() - .5) * 5, rr, CONC); } else G.cyl(r, r + 1.1, 1.4, 0, h - 1.4, 0, CONC, 16); g.add(G.mesh(WC.wallM)); } }; }

// 구멍 윤곽: 네모난 전장이 다 들어가도록 모서리를 조금 부풀린 타원. f 0 = 동쪽, 90도 = 북쪽. off 만큼 바깥
const A0 = 95, B0 = 87, rim = (f, off = 0) => { const c = Math.cos(f), s = Math.sin(f), p = 2 / 2.6; return [(A0 + off) * Math.sign(c) * Math.abs(c) ** p, -(B0 + off) * Math.sign(s) * Math.abs(s) ** p]; };
const D2 = Math.PI / 180, F0 = -16, F1 = 196, STEP = 4;

/* ── 거리 바닥판, 천장 밑 굵은 기둥, 두 겹으로 도는 경사로 ── */
function pit(ctx, P, q) { const { X, L } = P, { K, groups } = ctx, at = (f, o, y) => { const [x, z] = rim(f * D2, o); return [x, y, z]; }, r1 = [0, 0, 1, 1], r3 = [0, 0, .3, .3];
  const inw = (f, o, y0, y1, a, b, col, G = X) => G.quad(at(f + STEP, o, y0), at(f, o, y0), at(f, o, y1), at(f + STEP, o, y1), 'plain', r1, col), up = (f, o0, o1, ya, yb, col, n = 'plain') => X.quad(at(f + STEP, o0, yb), at(f, o0, ya), at(f, o1, ya), at(f + STEP, o1, yb), n, r1, col), dn = (f, o0, o1, ya, yb, col) => X.quad(at(f + STEP, o1, yb), at(f, o1, ya), at(f, o0, ya), at(f + STEP, o0, yb), 'conc', r1, col);
  for (let f = F0; f < F1; f += STEP) { const k = .9 + q() * .2, gap = q() < .1; inw(f, 0, 11, ST + (gap ? .1 : 1.15), 0, 0, gap ? CONC : TILE2.map(v => v * k)); if (!gap) { up(f, 0, .5, ST + 1.15, ST + 1.15, CONC); } X.quad(at(f, .5, ST), at(f + STEP, .5, ST), at(f + STEP, .5, ST + 1.15), at(f, .5, ST + 1.15), 'plain', r1, TILE2);
    up(f, .5, 7, ST, ST, [.42, .4, .38], 'conc'); up(f, 7, 25, ST - .02, ST - .02, [.17, .175, .19], 'conc'); up(f, 25, 70, ST, ST, [.36, .35, .34], 'conc'); up(f, 70, 900, ST - .05, ST - .05, [.15, .155, .17]); dn(f, 0, 36, 11, 11, [.2, .17, .14]);
    inw(f, 36, 0, 11, 0, 0, [.4, .27, .17].map(v => v * k)); if (f % 8 === 0) { const [x, y, z] = at(f + 2, 15.5, ST); if (z < 10) X.box(2.6, .03, .18, x, ST, z, 'plain', [.5, .5, .48], { ry: Math.atan2(-(rim((f + 3) * D2)[1] - rim((f + 1) * D2)[1]), rim((f + 3) * D2)[0] - rim((f + 1) * D2)[0]) }); } }
  for (const [o, d, t] of [[5, 10, TILE2], [15, 10, CONC], [26, 12, CONC]]) for (let f = F0 + 4 + o % 3; f < F1; f += d) { const [x, , z] = at(f, o, 0); X.cyl(1.05, 1.05, 9.6, x, 0, z, t, 12); X.cyl(1.05, 2, 1.4, x, 9.6, z, CONC, 12); }
  // 비상등: 드문드문 켜진 호박색과 붉은색
  for (let f = F0 + 6, i = 0; f < F1; f += 11, i++) { const [x, , z] = at(f, 35.6, 0), red = i % 5 === 3; if (i % 4 === 2) continue; const [cx, , cz] = at(f, 14, 0); L.box(2.6, .5, 2.6, x, 6.4, z, 'plain', red ? [1.6, .2, .1] : [1.6, .95, .4]); K.glow(groups.detail, cx, 5, cz, 34, 17, red ? 0xff3018 : 0xff8a30, .5); K.pool(groups.detail, cx, cz, 34, 26, red ? 0xff3018 : 0xff8a30, .42, P.Y + .05); }

  // 나선 경사로: 하나는 왼쪽 거리에서 북쪽을 돌아 오른쪽 바닥까지 내려오고, 하나는 오른쪽 거리에서 그 위로 내려오다 끊김
  const lane = (h, f0, f1) => { for (let f = f0; f < f1; f += STEP) { const a = h(f), b = h(f + STEP), Y = [[-9, a, b], [-1, a, b]], sk = (o, y0a, y0b, y1a, y1b, col, G = X) => G.quad(at(f + STEP, o, y0b), at(f, o, y0a), at(f, o, y1a), at(f + STEP, o, y1b), 'plain', r1, col), k = .92 + q() * .16;
      up(f, -8.6, -1.4, a, b, [.2, .205, .22], 'conc'); dn(f, -9, -1, a - .8, b - .8, [.3, .25, .2]); sk(-9, a - .8, b - .8, a + 1, b + 1, TILE2.map(v => v * 1.12 * k)); up(f, -9, -8.6, a + 1, b + 1, CONC); X.quad(at(f, -8.6, a), at(f + STEP, -8.6, b), at(f + STEP, -8.6, b + 1), at(f, -8.6, a + 1), 'plain', r3, TILE2); sk(-1.4, a, b, a + 1, b + 1, TILE2.map(v => v * .9)); up(f, -1.4, -1, a + 1, b + 1, CONC); up(f, -5.1, -4.9, a + .03, b + .03, f % 8 ? [.2, .2, .22] : [.62, .62, .6]);
      if (f % 12 === 0) sk(-9.06, a + .2, b + .2, a + .42, b + .42, f % 36 ? [1.5, .85, .3] : [1.5, .25, .12], L); if (f % 20 === 0 && a > 2) { const [x, , z] = at(f, -5, 0); X.cyl(.8, .8, a - .8, x, 0, z, CONC, 10); } } return h; };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), low = lane(f => .1 + (ST - .1) * cl((f - 16) / 156, 0, 1), F0, F1), top = lane(f => ST - 5.4 * cl((f - 0) / 52, 0, 1), F0, 52);
  // 끊긴 자리: 매달린 판, 철근, 아래 잔해
  { const [x, , z] = at(54, -5, 0), y = top(52); X.box(7, .7, 7, x - 1, y - 4.2, z + 1, 'conc', CONC, { rz: .8, ry: -.5, under: 1, back: 1 }); for (let i = 0; i < 14; i++) X.box(.1, 2.6, .1, x + q() * 6 - 2, y - 2, z + q() * 7 - 3, 'plain', [.36, .2, .12], { rz: q() * 1.6 - .8, rx: q() - .5 }); }
  { const [x, , z] = at(62, -11, 0); P.heap(x, z, 16, 7, 2.6, 18); }

  // 경사로에 멈춘 차와 전조등
  const car = (f, h, o, lit, k) => { const [x, , z] = at(f, o, 0), p = at(f - 2, o, 0), n = at(f + 2, o, 0), ry = Math.atan2(-(p[2] - n[2]), p[0] - n[0]), y = h(f); ctx.WC.wreck(X, x, z, ry, q, { y, flip: k, col: [.42, .42, .46] }); if (lit) { const u = Math.cos(ry), v = -Math.sin(ry); for (const e of [-.6, .6]) L.box(.16, .34, .36, x + u * 2.3 - v * e, y + .7, z + v * 2.3 + u * e, 'plain', [2, 1.8, 1.4], { ry }); K.glow(groups.detail, x + u * 4, y + 1.2, z + v * 4, 9, 4, 0xffe0b0, .7); } };
  car(150, low, -4, 1); car(124, low, -6, 0); car(100, low, -4.4, 1); car(28, top, -5, 0, 1); car(76, low, -5, 0); return { at }; }

/* ── 고치 모양 탑: 203m, 세 잎 모양 평면, 짙은 푸른 유리에 흰 띠 그물. 남쪽 가운데 한 면은 띠 없는 세로 유리 ── */
function cocoon(X, L, q, cx, cz, y0) { const HT = 203.65, face = -.12, Rz = z => { const u = z / HT; return u < .42 ? 25 * (.74 + .26 * Math.sin(u / .42 * Q)) : 25 * Math.max(.02, 1 - ((u - .42) / .585) ** 2.7) ** .62; }, rad = (z, t) => { const g = (((t - face) * 3 / TAU + .5) % 1 + 1) % 1, d = Math.min(g, 1 - g); return Rz(z) * (1 - .13 * Math.exp(-((d / .07) ** 2))); }, pt = (z, t, e = 0) => { const r = rad(z, t) + e; return [cx + Math.sin(t) * r, y0 + z, cz + Math.cos(t) * r]; }, half = z => .22 * Math.sin(Math.min(1, z / HT * 1.02) * Math.PI) ** .55 + .02, rel = t => { let d = (t - face) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }, r = [0, 0, .3, .3];
  const N = 48, ZS = [...Array.from({ length: 30 }, (_, i) => i * 6.2), 183, 189, 194, 198, 201, 203.4]; for (let k = 0; k < ZS.length - 1; k++) for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU; if (Math.cos((a + b) / 2) < -.3) continue; const v = .7 + q() * .6, mid = Math.abs(rel((a + b) / 2)) < half(ZS[k]); (q() < .006 && !mid ? L : X).quad(pt(ZS[k], a), pt(ZS[k], b), pt(ZS[k + 1], b), pt(ZS[k + 1], a), 'plain', r, mid ? [.13 * v, .22 * v, .38 * v] : [.06 * v, .1 * v, .2 * v]); }
  const wh = [.7, .76, .88], seg = (z0, z1, t0, t1, w, e, c) => { const w0 = w / 2 / Math.max(4, Rz(z0)), w1 = w / 2 / Math.max(4, Rz(z1)); if (Math.cos(t0) < -.25) return; L.quad(pt(z0, t0 - w0, e), pt(z0, t0 + w0, e), pt(z1, t1 + w1, e), pt(z1, t1 - w1, e), 'plain', r, c); };
  const strand = (t0, turn, w, am) => { const f = z => t0 + turn * z / HT * TAU + am * Math.sin(z / HT * 7 + t0 * 3); for (let k = 0; k < 40; k++) { const a = 4 + k * 4.9, b = a + 4.95; if (Math.abs(rel(f((a + b) / 2))) < half(a) + .02) continue; seg(a, b, f(a), f(b), w, .5, wh); } };
  for (let i = 0; i < 10; i++) { strand(i * TAU / 10, .4, 2.1, .03); strand(i * TAU / 10 + .1, -.4, 2.1, .03); }
  for (const s of [-1, 1]) for (let k = 0; k < 40; k++) { const a = 4 + k * 4.9; seg(a, a + 4.95, face + s * half(a), face + s * half(a + 4.95), 2, .6, wh); } for (const o of [-.5, 0, .5]) for (let k = 0; k < 38; k++) { const a = 6 + k * 4.9; seg(a, a + 4.95, face + o * half(a), face + o * half(a + 4.95), .7, .4, [.22, .28, .4]); }
  // 옆의 둥근 공연장(46m)
  const ox = cx - 46, oz = cz + 30, E = (u, v, e = 0) => [ox + (24 + e) * Math.cos(u) * Math.sin(v), y0 + (46 + e) * Math.sin(u), oz + (15 + e) * Math.cos(u) * Math.cos(v)]; for (let a = 0; a < 8; a++) for (let b = 0; b < 24; b++) { const u0 = a / 8 * Q, u1 = (a + 1) / 8 * Q, v0 = b / 24 * TAU, v1 = (b + 1) / 24 * TAU; if (Math.cos(v0) < -.3) continue; X.quad(E(u0, v0), E(u0, v1), E(u1, v1), E(u1, v0), 'plain', r, [.13, .17, .28]); for (const [p, s] of [[v0, v1], [v1, v0]]) { const w = .04; L.quad(E(u0, p - w, .3), E(u0, p + w, .3), E(u1, s + w, .3), E(u1, s - w, .3), 'plain', r, wh.map(c => c * .8)); } } }

/* ── 도청: 163m 위에서 둘로 갈라지는 쌍둥이 탑, 꼭대기 243m ── */
function cityHall(P, cx, cz, y0) { const { X, L } = P, sq = (x, z, w, d, a = 0) => { const c = Math.cos(a), s = Math.sin(a); return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([u, v]) => [x + u * w / 2 * c + v * d / 2 * s, z - u * w / 2 * s + v * d / 2 * c]); }, c = [.95, .95, 1.1], o = { fh: 5.4, bay: 5.4, capCol: [.4, .4, .42] }, pr = (p, a, b, k = 'punch') => P.prism(p, y0 + a, y0 + b, k, c, o); pr(sq(cx, cz, 38, 46), 0, 148); for (const s of [-1, 1]) { const x = cx + s * 36; pr(sq(x, cz, 36, 40), 0, 163, 'stone'); pr(sq(x, cz, 31, 31, .785), 163, 205); pr(sq(x, cz, 27, 27), 205, 232, 'stone'); pr(sq(x, cz, 20, 20, .785), 232, 243); for (const a of [-4, 4]) X.box(1.2, 19, 1.2, x + a, y0 + 243, cz, 'plain', [.5, .52, .56]); L.box(4, 4, 4, x, y0 + 240, cz + 13, 'plain', [2, .25, .15]); } }

async function build(ctx) {
  const D = await (await fetch(new URL('./shinjuku.json', V))).json(), P = makePlaceKit(ctx, { seed: 909, look: [.33, .37, .5], gnd: [.25, .24, .27], war: .4, dmg: .22, lit: .004, warm: [[-58, -44, 40, .45], [58, -46, 40, .45], [0, -62, 40, .3], [-62, 16, 26, .35], [62, 12, 26, .35]] }), J = makeTokyoKit(ctx, P), { X, L, q } = P, { K, groups } = ctx;
  // 둘레 고층: 구멍을 키운 만큼(70m) 바깥으로 밀고 거리 높이(ST)만큼 올림. 두 탑 앞을 가리는 것은 윗부분이 무너진 것으로
  const mid = p => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length], near = []; for (const b of D.near) { const [x, z] = mid(b.p), d = Math.hypot(x, z) || 1; if (z > 30 || d < 60) continue; const k = 70 / d, px = x * (1 + k), pz = z * (1 + k), g = Math.atan2(px, -pz) / D2, hide = g > -31 && g < 36; near.push({ ...b, h: (hide ? Math.min(b.h, (d + 70) * .075) : b.h) + ST, k: b.k === 'brick' ? 'punch' : b.k, c: [[1, 1, 1], [.8, .84, .95], [.9, .85, .85]][near.length % 3], p: b.p.map(([u, v]) => [u + x * k, v + z * k]) }); }
  P.towers(near, { doors: false }); cityHall(P, -186, -930, ST); cocoon(X, L, q, 168, -800, ST); await ctx.br();

  /* ── 지하 광장 바닥: 갈색 타일에 동심 타원 무늬 ── */
  P.floor('paver', -140, 140, -130, 80, { y: P.Y - .02, name: 'plaza', col: [1.1, .9, .74], step: 7 }); P.floor('asphalt', -420, 420, 80, 230, { y: P.Y - .06, step: 60, col: .6, name: 'far' });
  for (let r = 14, i = 0; r < 84; r += 5.6, i++) for (let k = 0; k < 56; k++) { const a = k / 56 * TAU, b = (k + 1) / 56 * TAU, e = (t, o) => { const u = (r + o) / 87; return [Math.cos(t) * A0 * u, -Math.sin(t) * B0 * u]; }, p = [e(a, 0), e(b, 0), e(b, 1.3), e(a, 1.3)]; if (p.some(v => v[1] > 78)) continue; P.pad('paver', p, { name: 'ring', y: P.Y + .02, col: i % 2 ? [.62, .4, .28] : [1.4, 1.2, 1] }); }
  pit(ctx, P, q); await ctx.br();

  /* ── 거리 높이: 공사 크레인과 흰 가림막, 불 꺼진 가로등, 다른 환기탑 ── */
  const crane = (x, z, h, ry, jl) => { const rd = [.62, .16, .1], w = [.75, .74, .72]; for (let y = 0, k = 0; y < h; y += 5, k++) { const c = k % 2 ? w : rd; for (const a of [-1.1, 1.1]) for (const b of [-1.1, 1.1]) X.box(.45, 5, .45, x + a, ST + y, z + b, 'plain', c); X.box(3.2, .3, .3, x, ST + y + 2.4, z + 1.1, 'plain', c, { rz: .9 }); X.box(3.2, .3, .3, x, ST + y + 2.4, z + 1.1, 'plain', c, { rz: -.9 }); } const c = Math.cos(ry), s = Math.sin(ry); for (let u = -14, k = 0; u < jl; u += 5, k++) { const col = k % 2 ? w : rd; for (const [y, o] of [[0, -.8], [0, .8], [2, 0]]) X.box(5, .4, .4, x + c * (u + 2.5) + s * o, ST + h + y, z - s * (u + 2.5) + c * o, 'plain', col, { ry, back: 1 }); X.box(3, .25, .25, x + c * (u + 2.5), ST + h + 1, z - s * (u + 2.5), 'plain', col, { ry, rz: k % 2 ? .8 : -.8, back: 1 }); } X.box(5, 3, 3, x - c * 12, ST + h - 2.4, z + s * 12, 'plain', [.4, .4, .42], { ry }); X.box(.5, 9, .5, x, ST + h, z, 'plain', rd); X.box(2.4, 2.6, 2.4, x + 2, ST + h - 2.6, z, 'plain', [.6, .6, .56]); L.box(1.2, 1.2, 1.2, x, ST + h + 9, z, 'plain', [2, .2, .1]); L.box(1, 1, 1, x + c * jl, ST + h + 2, z - s * jl, 'plain', [2, .2, .1]); P.tube([[x + c * jl * .7, ST + h, z - s * jl * .7], [x + c * jl * .7, ST + h * .45, z - s * jl * .7]], .16, DK, 4); };
  crane(-18, -190, 46, .35, 52); crane(112, -196, 36, 2.9, 34); for (let i = 0; i < 16; i++) X.box(3.6, 3, .14, -52 + i * 3.7, ST, -132, 'plain', [.66, .67, .68]);
  for (const [x, z, h, r] of [[-92, -122, 9, 5.5], [70, -128, 8, 3.8]]) { X.cyl(r, r, h, x, ST, z, TILE, 24); X.cyl(r + .2, r + .2, .5, x, ST + h, z, CONC, 24); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; X.box(.5, 2.2, .16, x + Math.sin(a) * r, ST + h - 2.8, z + Math.cos(a) * r, 'plain', DK, { ry: a }); } }
  for (let f = 10; f < 180; f += 17) { const [x, z] = rim(f * D2, 5.5); X.box(.22, 9, .22, x, ST, z, 'plain', DK); X.box(2.4, .16, .3, x, ST + 9, z, 'plain', DK); }

  /* ── 약한 불빛: 손전등, 비상 작업등, 불 ── */
  for (const [x, z, r, c] of [[-34, 40, 26, 0xffb060], [36, 14, 26, 0xffa850], [-14, 12, 30, 0xbcd0ff], [22, 34, 26, 0xbcd0ff], [-36, -14, 28, 0xffa850], [14, -38, 28, 0xffb060]]) K.pool(groups.detail, x, z, r, r * .8, c, .24, P.Y + .06);
  for (const [x, z, ry] of [[-38, 44, .6], [40, 17, 2.4], [-12, 32, 1.2], [33, -40, 3.6], [-41, -18, -.6]]) { const u = Math.sin(ry), v = Math.cos(ry); X.box(.28, .28, .8, x, .1, z, 'plain', [.7, .55, .1], { ry }); L.box(.34, .34, .1, x + u * .45, .08, z + v * .45, 'plain', [2, 1.9, 1.6], { ry }); K.glow(groups.detail, x + u, .6, z + v, 3.4, 2.4, 0xfff0d0, .8); for (const [o, w, a] of [[3, 5, .5], [7.5, 9, .4], [13, 13, .26]]) K.pool(groups.detail, x + u * o, z + v * o, w, w, 0xffe6b8, a, P.Y + .06); }
  for (const [x, z] of [[-60, 34], [60, -44], [-22, -57], [44, 56]]) { for (const a of [-.7, .7]) X.box(.12, 3.4, .12, x + a, 0, z, 'plain', [.65, .5, .1], { rz: -a * .3 }); X.box(1.9, .8, .4, x, 3.2, z, 'plain', DK); for (const a of [-.45, .45]) L.box(.7, .56, .06, x + a, 3.32, z + .22, 'plain', [2, 1.7, 1.2]); K.glow(groups.detail, x, 3.6, z + .5, 8, 6, 0xffd090, .7); K.pool(groups.detail, x, z + 5, 24, 18, 0xffc070, .34, P.Y + .07); }
  P.roadSign(-58, -52, 0, ['西口地下広場', '↑ 都庁方面'], { w: 5.4, h: 2.2, y: 6.4 }); P.roadSign(56, -56, 0, ['出口 →'], { w: 4, h: 1.2, y: 7, col: '#c89a18' }); for (const [x, z, r] of [[-62, 2, Q], [62, 40, -Q]]) J.vend(x, z, r, [.5, .12, .12], 0); P.person(-24, 40, 2, [.9, .7, .2]); P.person(61, -8, -Q);

  /* ── 침공 흔적 ── */
  for (const [x, z, r] of [[-14, 14, 3.6], [14, 8, 3], [-18, -42, 3], [36, -8, 3], [-44, -44, 2.8], [18, 56, 2.6]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-70, 54, 16, 14, 5], [72, 56, 16, 16, 5.4], [-66, -58, 10, 8, 2], [67, -14, 6, 12, 2]]) P.heap(x, z, w, d, h); P.debris(62, 58, 260);
  for (const a of [[-68, 3, 52, 2.6], [66, 1.4, -12, 2.2], [64, 1.4, 14, 1.4], [-60, ST + 1, -112, 3.4]]) P.fire(...a); for (const a of [[-68, 6, 52, 4, 50, 10], [-60, ST + 4, -114, 5, 80, 10], [250, 60, -300, 16, 130, 9]]) P.smoke(...a);
  J.finish(); await P.finish();
}
const HZ = 0x1c2846, one = { c: 0xffffff, i: 1 };
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-43, 44], B: [40, -42.5] } }, sides: [], covers, signs: () => [], cam: { el: [10, 14], lift: [.27, .38] },
  weather: { note: '정전된 밤, 구름 낀 푸른 하늘', sky: { top: 0x081024, mid: 0x16244a, horizon: 0x34456e, ground: 0x0a0c10, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .2, stars: .15, clouds: .8, cloudColor: 0x2a375a }, signLit: 0, env: { background: HZ, fog: { color: HZ, near: 170, far: 2600, backdropFar: 2600 }, lighting: { key: { ...one, dir: [-4, 12, 8] }, fill: { ...one, dir: [4, 6, -8] }, amb: one } } },
  mood: { skin: { look: [.5, .53, .66], tint: [.3, .32, .4], cover: [.54, .56, .64], litWin: 0, neon: .3, shopLit: .15 }, light: { key: [.95, 1, 1.2], fill: [1.1, .8, .75], amb: [.85, .92, 1.2] }, sun: [-6, 10, 7], key: 2.3, rain: 0, refl: .4, mark: .5, back: .6, glow: 1, beam: 1, signOff: 1, road: '#303236' },
  off: OFF, wetFloor: { holes: [], w: 128, d: 120, x: 0, z: 0 }, license: LICENSE, builders, build,
};
