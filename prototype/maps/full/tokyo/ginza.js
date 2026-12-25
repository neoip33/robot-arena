// 도쿄 3번 칸 "멈춘 시계" 전장: 긴자 네거리(흐린 낮). 칸 조건은 docs/stages/0-cells.md 6장, 치수표는 docs/TOKYO-FULL.md
// 자리: 전장 가운데 = 동경 139.7650, 북위 35.6713(4초메 교차로). 화면 북쪽(-z) = 실제 북서쪽(하루미 거리를 따라 봄)
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 139.7650 --lat 35.6713 --rot 43 --r 620 --south 200 --out prototype/maps/full/tokyo/ginza.json
//   일부러 다르게: ① 네거리를 전장 크기로 벌림. 네 모퉁이 블록을 통째로 바깥으로 옮김(MOVE, 14~66m). 시계탑 건물은 북쪽 모퉁이로 66m 물러나 전투 화면에 꼭대기까지 보임. 크기는 그대로
//     ② 전장 안 모퉁이의 낮은 상가 넷은 지어낸 것(돌아 나오는 싸움과 4족 자리) ③ 시계탑 뒤로 겹쳐 보이는 유라쿠초의 60m 넘는 건물은 뺌(높이가 가지런한 하늘선이 보이게). 높이 자료가 없는 큰길가 건물은 28~46m로 추정 ④ 시계 바늘과 눈금은 멀리서 읽히게 굵게
//   시계탑 건물은 싸움터 밖 배경이고 부서지지 않음. 상표 글자 없음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/ginza.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, cityBus, Q, LICENSE, OFF } from './kit.js';
import station from '../../seoul-real/place-station.js';
const V = import.meta.url;
// 네 모퉁이의 낮은 상가: 안쪽 벽 x = ±25 안팎, 1~2층은 4족이 오름
const BLD = [[-34, 29, 6, 5, 2, 3, 1], [35, 31, 6, 5, 1, 4, 1], [-36, -30, 5, 5, 1, 1, 1], [37, -29, 6, 4, 1, 3, 0]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6];
const VAN = [4, 2.4, 2.2], CRT = [4, 1.8, 2];
// 앵커 록 자리: 남동 상가 동쪽 벽(컨테이너 둘 사이)과 북서 상가 서쪽 벽(컨테이너와 버스 사이). 뒤는 상가, 옆은 컨테이너
const OBJ = [
  ['citybus', '멈춰 선 버스', 0, 0, .9, BUS, 220, .85], ['citybus', '멈춰 선 버스', 23.5, 31, Q, BUS, 220, .85], ['citybus', '멈춰 선 버스', -26.1, -30, -Q, BUS, 220, .85],
  ['container', '점령군 컨테이너', 48.2, 24.4, 0, BOX, 300, 1], ['container', '점령군 컨테이너', 48.2, 37.6, 0, BOX, 300, 1], ['container', '점령군 컨테이너', -47.6, -23.4, 0, BOX, 300, 1], ['container', '점령군 컨테이너', -47.6, -36.6, 0, BOX, 300, 1],
  ['jersey', '콘크리트 방호벽', 0, -46, .08, JER, 80, .3], ['jersey', '콘크리트 방호벽', 0, 46, -.08, JER, 80, .3], ['jersey', '콘크리트 방호벽', 45, 0, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -45, 0, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 34, -21.2, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', -34, 38.4, 0, JER, 80, .3],
  ['car', '버려진 승용차', 62.6, -8, Q, CAR, 80, .45], ['car', '불탄 승용차', -62.6, 12, Q, CAR, 80, .45], ['car', '버려진 승용차', -20, 58.6, 0, CAR, 80, .45], ['van', '버려진 승합차', 22, -58.5, 0, VAN, 80, .45], ['crates', '점령군 물자 상자', 47.8, -29, Q, CRT, 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 83 + i * 7, hurt }]);
// 모퉁이 블록을 바깥으로 물림: 실제 가운데 좌표 → 옮긴 거리
const WK = [2, -66], MOVE = (x, z) => z < 5 ? (x > 0 ? (x < 58 ? WK : [25, -14]) : (x > -62 ? [-4, -62] : [-14, -12])) : (x < 0 ? [-52, 2] : [52, 6]);
const mid = p => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length], area = p => Math.abs(p.reduce((a, v, i) => { const n = p[(i + 1) % p.length]; return a + v[0] * n[1] - n[0] * v[1]; }, 0) / 2);

// 휜 벽: P = 바깥에서 볼 때 왼쪽 → 오른쪽 점들. (u, y, e) = 선 위 거리, 높이, 바깥으로 나온 깊이
function curve(X, P) { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = S[S.length - 1];
  const at = u => { u = Math.max(0, Math.min(L, u)); let i = 1; while (i < S.length - 1 && S[i] < u) i++; const t = (u - S[i - 1]) / (S[i] - S[i - 1]); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; }, nr = u => { const a = at(u - .7), b = at(u + .7), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const p = (u, y, e = 0) => { const a = at(u), n = nr(u); return [a[0] + n[0] * e, y, a[1] + n[1] * e]; }, quad = (u0, u1, y0, y1, col, e = 0, G = X) => { const n = Math.max(1, Math.ceil((u1 - u0) / 2)); for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; G.quad(p(a, y0, e), p(b, y0, e), p(b, y1, e), p(a, y1, e), 'plain', [0, 0, Math.min(1, (b - a) / 3), Math.min(1, (y1 - y0) / 3)], col); } };
  const band = (u0, u1, y0, y1, e, col, b0 = 0) => { quad(u0, u1, y0, y1, col, e); const n = Math.max(1, Math.ceil((u1 - u0) / 2)), r = [0, 0, .3, .3]; for (let i = 0; i < n; i++) { const a = u0 + (u1 - u0) * i / n, b = u0 + (u1 - u0) * (i + 1) / n; X.quad(p(a, y1, e), p(b, y1, e), p(b, y1, b0), p(a, y1, b0), 'plain', r, col); X.quad(p(a, y0, b0), p(b, y0, b0), p(b, y0, e), p(a, y0, e), 'plain', r, col.map(v => v * .55)); } X.quad(p(u0, y0, b0), p(u0, y0, e), p(u0, y1, e), p(u0, y1, b0), 'plain', r, col); X.quad(p(u1, y0, e), p(u1, y0, b0), p(u1, y1, b0), p(u1, y1, e), 'plain', r, col); };
  const arch = (m, r, y0, y1, col, e) => { const N = 8, c = y1 - r, a = [p(m - r, y0, e), p(m + r, y0, e)]; for (let i = 0; i <= N; i++) a.push(p(m + Math.cos(i / N * Math.PI) * r, c + Math.sin(i / N * Math.PI) * r, e)); X.poly(a, 'plain', a.map(() => [.3, .3]), col); };
  return { L, at, nr, p, quad, band, arch }; }

/* ── 시계탑 건물: 옥상 난간 30.3m, 시계탑 끝 39.39m, 시계판 지름 2.4m, 피뢰침 8m. 둥근 모퉁이가 네거리를 봄 ── */
function clockHall(X, L, P) { const c43 = Math.cos(43 * Math.PI / 180), s43 = Math.sin(43 * Math.PI / 180), T = ([x, y]) => [x * c43 + y * s43 + WK[0], x * s43 - y * c43 + WK[1]], c0 = [-3.8, 23.7], c1 = [5.4, 15.4], c2 = [12.9, 24.8], q = P.q;
  const arc = Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [0, 1].map(k => (1 - t) ** 2 * c0[k] + 2 * t * (1 - t) * c1[k] + t * t * c2[k]); }), pts = [[-19.5, 37.6], ...arc, [23.8, 37]].map(T), W = curve(X, pts), N = 15, bw = W.L / N;
  const st = [.63, .575, .475], st2 = [.55, .5, .41], tr = [.76, .71, .61], base = [.52, .4, .33], gl = [.09, .11, .13], br = [.17, .15, .1];
  W.quad(0, W.L, 0, 5.3, base); W.quad(0, W.L, 5.3, 30.3, st);
  for (let i = 0; i < N; i++) { const a = i * bw, b = a + bw, m = (a + b) / 2, door = i === 7;
    W.quad(a + .5, b - .5, door ? 0 : .8, 4.5, q() < .5 ? [.5, .46, .34] : [.2, .2, .2], .05); W.quad(a + .5, b - .5, 4.1, 4.5, br, .1); for (const u of [a + .5, m, b - .5]) W.band(u - .09, u + .09, 0, 4.5, .16, br);   // 진열창
    W.arch(m, 1.42, 5.9, 9.9, tr, .04); W.arch(m, 1.14, 6.1, 9.62, gl, .08); W.quad(m - .07, m + .07, 6.1, 9.5, br, .12); W.quad(m - 1.14, m + 1.14, 8.1, 8.26, br, .12);   // 큰 아치창
    for (let k = 0; k < 4; k++) { const y = 10.8 + k * 3.75; const v = 1 + q() * .9; W.quad(m - .92, m + .92, y + .7, y + 3.2, gl.map(c => c * v), .04); W.quad(m - .92, m + .92, y + 2.95, y + 3.2, [.05, .05, .05], .06); W.quad(m - .06, m + .06, y + .7, y + 3.2, br, .08); W.band(m - 1.1, m + 1.1, y + .45, y + .7, .2, tr); W.quad(a + .3, b - .3, y - .06, y + .06, st2, .03); }
    W.quad(m - .75, m + .75, 26.4, 28, gl, .04); W.band(a - .34 < 0 ? 0 : a - .34, a + .34, 10.8, 25.2, .24, st);
    for (let k = 0; k < 5; k++) { const u = a + (k + .5) * bw / 5; W.quad(u - .2, u + .2, 29.05, 29.9, [.3, .28, .24], .03); } }
  for (const [y0, y1, e] of [[5.05, 5.45, .35], [10.2, 10.8, .45], [25.2, 25.8, .4], [28.4, 29, .95], [29.95, 30.3, .35]]) W.band(0, W.L, y0, y1, e, tr, y0 > 28 ? -.3 : 0);
  const pg = [...pts, T([-.6, 58.6])]; P.cap(pg, 28.8, [.5, .49, .46]); const R = [T([23.8, 37]), T([-.6, 58.6]), T([-19.5, 37.6])]; for (let i = 0; i < 2; i++) { const w = curve(X, [R[i], R[i + 1]]); w.quad(0, w.L, 0, 30.3, st2); for (let u = 2.2; u < w.L - 1; u += 3.9) for (let k = 0; k < 7; k++) w.quad(u - .85, u + .85, 2 + k * 3.8, 4.4 + k * 3.8, gl, .04); w.band(0, w.L, 28.4, 29, .5, tr); }
  // 네모 시계탑
  const u = W.L / 2, n = W.nr(u), a = W.at(u), cx = a[0] - n[0] * 4.6, cz = a[1] - n[1] * 4.6, ry = Math.atan2(n[0], n[1]), at = (x, z) => [cx + x * Math.cos(ry) + z * Math.sin(ry), cz - x * Math.sin(ry) + z * Math.cos(ry)], bx = (x, z, w, y0, y1, col) => { const [px, pz] = at(x, z); X.box(w, y1 - y0, w, px, y0, pz, 'plain', col, { ry, back: 1 }); };
  bx(0, 0, 8.4, 28.6, 30.7, st); bx(0, 0, 7.6, 30.65, 31.15, tr); bx(0, 0, 5.6, 31, 36.2, st); for (const x of [-1, 1]) for (const z of [-1, 1]) { bx(x * 2.75, z * 2.75, 1.15, 31, 36, st); bx(x * 2.75, z * 2.75, 1.35, 35.95, 36.3, tr); const [px, pz] = at(x * 2.75, z * 2.75); X.cyl(.45, .1, 1.1, px, 36.3, pz, tr, 8); }
  bx(0, 0, 6.5, 36.1, 36.55, tr); bx(0, 0, 5, 36.5, 37.1, st); bx(0, 0, 5.3, 37.1, 37.3, tr); bx(0, 0, 3.7, 37.3, 38.15, st); bx(0, 0, 4, 38.15, 38.35, tr); X.cyl(1.35, 1, .6, cx, 38.35, cz, br, 12); X.cyl(1, .2, .44, cx, 38.95, cz, br, 12); X.cyl(.14, .06, 8, cx, 39.39, cz, [.25, .25, .24], 6); X.cyl(.28, .28, .4, cx, 40.8, cz, br, 8);
  for (let k = 0; k < 4; k++) { const f = k * Q, F = (x, y, d) => { const X0 = x * Math.cos(f) + (2.83 + d) * Math.sin(f), Z0 = -x * Math.sin(f) + (2.83 + d) * Math.cos(f), [px, pz] = at(X0, Z0); return [px, y, pz]; }, yc = 33.6, disc = (r, d, col, G = X) => { const v = Array.from({ length: 24 }, (_, i) => F(Math.cos(i / 24 * 6.2832) * r, yc + Math.sin(i / 24 * 6.2832) * r, d)); G.poly(v, 'plain', v.map(() => [.2, .2]), col); };
    disc(1.62, .1, tr); disc(1.32, .16, [.16, .14, .1]); disc(1.2, .22, [1.5, 1.48, 1.38], L);
    const H = (g, r0, r1, w, d) => { const s = Math.sin(g), c = Math.cos(g), v = (r, o) => F(r * s + o * c, yc + r * c - o * s, d); X.quad(v(r0, -w), v(r0, w), v(r1, w), v(r1, -w), 'plain', [.2, .2, .3, .3], [.03, .03, .03]); };
    for (let i = 0; i < 12; i++) H(i * Math.PI / 6, i % 3 ? 1.02 : .9, 1.13, i % 3 ? .035 : .06, .25); H(304 * Math.PI / 180, -.15, .72, .085, .28); H(48 * Math.PI / 180, -.2, 1, .06, .3); }   // 10시 8분에 멈춤
  return { cx, cz }; }

/* ── 맞은편 원통 유리 건물: 9층 유리통 위에 가로살 통. 옛 건물 모습이고 지금은 다시 짓는 중 ── */
function drum(X, L, P, cx, cz) { const r = 7.6, n = 32, q = P.q, pt = (i, y, R) => [cx + Math.cos(i / n * 6.2832) * R, y, cz - Math.sin(i / n * 6.2832) * R], ring = (y0, y1, R, col) => X.cyl(R, R, y1 - y0, cx, y0, cz, col, n), wh = [.74, .75, .75];
  ring(0, 4.2, r - 1.2, [.12, .14, .16]); for (let k = 0; k < 9; k++) { const y = 4.2 + k * 3.4; for (let i = 0; i < n; i++) { const v = .7 + q() * .7, lit = k % 3 === 1 && q() < .16; (lit ? L : X).quad(pt(i, y + .4, r), pt(i + 1, y + .4, r), pt(i + 1, y + 3.4, r), pt(i, y + 3.4, r), 'plain', [0, 0, .3, .6], lit ? [.72, .64, .45] : q() < .05 ? [.03, .03, .04] : [.16 * v, .25 * v, .34 * v]); } ring(y - .1, y + .42, r + .16, wh); }
  ring(34.8, 35.4, r + .3, wh); ring(35.4, 47.6, 5.4, [.16, .17, .18]); for (let k = 0; k < 15; k++) ring(36 + k * .78, 36.4 + k * .78, 5.8, k % 4 ? wh : [.5, .52, .54]); }

async function build(ctx) {
  const D = await (await fetch(new URL('./ginza.json', V))).json(), P = makePlaceKit(ctx, { seed: 303, look: [.94, .95, .97], gnd: [.52, .53, .54], war: .22, dmg: .2, lit: .02, leafK: .9, warm: [[-26, -58, 16, .3], [58, -22, 14, .25]] }), J = makeTokyoKit(ctx, P), { X, L, q } = P;
  // 둘레 건물: 회색·흰 돌과 유리, 높이를 가지런히(28~46m)
  const near = D.near.filter(b => !['和光', '三愛'].includes(b.n || '') && !(b.h > 60 && b.p[0][0] > -120 && b.p[0][0] < 330)).map((b, i) => { const c = mid(b.p), a = area(b.p), [dx, dz] = MOVE(...c), d = Math.hypot(...c), k = ['stone', 'punch', 'glass', 'strip', 'stone', 'fin', 'punch'][(i * 5 + (a | 0)) % 7], h = b.h < 28 && d < 330 ? (a > 110 ? 28 + (i * 37 % 100) / 100 * (i % 4 ? 8 : 18) : 20 + (i * 37 % 100) / 100 * 10) : Math.min(b.h, d < 330 ? 56 : 999); return { ...b, h, k, c: [[.86, .86, .85], [.84, .88, .92], [.94, .93, .9], [.78, .8, .82]][i % 4], p: b.p.map(([x, z]) => [x + dx, z + dz]) }; });
  const skip = (x, z) => (Math.abs(x) < 67 && z > -62) || (z > 62 && Math.abs(x) < 104) || (x > 12 && x < 46 && z > -110 && z < -72); P.towers(near, { skip }); await ctx.br();

  /* ── 바닥: 넓힌 네거리와 네 모퉁이 보도 ── */
  P.floor('asphalt', -130, 130, -130, 70, { y: P.Y - .02, name: 'road' }); P.floor('asphalt', -420, 420, -460, 230, { y: P.Y - .08, step: 60, col: .85, name: 'far' });
  const corner = (sx, sz, x0, z0, x1, z1, r = 9) => { const a = [[x1 * sx, z0 * sz], [x1 * sx, z1 * sz], [x0 * sx, z1 * sz]]; for (let i = 0; i <= 6; i++) { const t = i / 6 * Q; a.push([(x0 + r - Math.cos(t) * r) * sx, (z0 + r - Math.sin(t) * r) * sz]); } P.pad('granite', a, { name: 'side' }); for (let i = 3; i < 9; i++) { const u = a[i], v = a[i + 1]; if (v) P.tube([[u[0], .17, u[1]], [v[0], .17, v[1]]], .13, [.62, .61, .58], 4); } };
  corner(-1, 1, 20, 17, 140, 62); corner(1, 1, 20, 18, 140, 62); corner(-1, -1, 22, 17, 140, 62); corner(1, -1, 20, 17, 140, 62); P.pad('granite', [[14, -62.5], [150, -62.5], [150, -130], [14, -130]], { name: 'side' }); P.pad('granite', [[-28, -62.5], [-150, -62.5], [-150, -130], [-28, -130]], { name: 'side' });
  for (const [x0, z0, x1, z1] of [[46, 42, 63, 60], [-63, 40, -47, 60], [-63, -59, -47, -42], [47, -59, 63, -42]]) { P.pad('concrete', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { name: 'lot', y: P.Y + .02, col: [.62, .6, .58] }); for (let i = 0; i < 16; i++) X.chunk(.2 + q() * .5, x0 + q() * (x1 - x0), 0, z0 + q() * (z1 - z0), q, [.6, .59, .56]); }   // 무너져 치운 건물 터
  P.zebra(-19, 19, -21.5, -16); P.zebra(-19, 19, 16, 21.5); P.zebra(-25.5, -20, -15, 15, 1); P.zebra(20, 25.5, -15, 15, 1);
  for (const x of [-10, -3.3, 3.3, 10]) { P.lane(x, 26, 70, {}); P.lane(x, -130, -26, {}); } P.lane(0, -230, -24, { gap: 0, col: P.YELLOW }); P.lane(0, 24, 70, { gap: 0, col: P.YELLOW }); for (const z of [-6, 6]) { P.lane(z, -130, -28, { across: 1 }); P.lane(z, 28, 130, { across: 1 }); } P.lane(0, -130, -28, { across: 1, gap: 0, col: P.YELLOW }); P.lane(0, 28, 130, { across: 1, gap: 0, col: P.YELLOW });
  P.arrow(6.6, 30, Math.PI); P.arrow(-6.6, -30, 0);

  /* ── 주인공 둘 ── */
  clockHall(X, L, P); drum(X, L, P, -38, -76);
  // 간판은 적게: 큰길을 보는 몇 채만
  let i = 2; for (const b of near) { const c = mid(b.p), d = Math.hypot(c[0], c[1]); if (d > 170 || skip(...c) || i > 60 || (b.p[0][0] * 7 | 0) % 3 === 0) continue; i = J.dressTower(b, i, { to: [0, 0], on: 0, big: .04, sode: .16, wide: .5 }); } await ctx.br();

  /* ── 거리 소품과 크기 자. 잎 진 가로수 ── */
  for (const [x, z, h] of [[-23, 50, 7], [-24, 19.6, 6.5], [23.5, 52, 7], [-60, 21, 7], [60, 22, 7], [-60, -21, 6.5], [61, -21, 7], [17, -66, 7], [28, -66, 6.5], [40, -66, 7], [52, -67, 7], [-31, -64, 6.5], [-52, -66, 7], [16, -92, 7], [16, -112, 7], [-24, -92, 7], [-24, -112, 7], [15, -140, 7], [-24, -140, 7]]) P.tree(x, z, h, { leaf: 'zelkova', n: 130, bare: .86 });
  for (const [x, z, s] of [[-21.5, 40, 1], [21.5, 42, -1], [-23.5, -44, 1], [21.5, -46, -1], [15, -80, -1], [-26, -80, 1], [15, -124, -1], [-26, -124, 1]]) P.lamp(x, z, { side: s, h: 8, on: 0 });
  J.signal(-21, 23, 0); J.signal(21, -23, Math.PI); J.signal(23, 21.5, Q); J.signal(-23, -21.5, -Q);
  J.taxi(4, -62, Q); J.taxi(-8, -84, Q + .2, [.75, .72, .62]); J.taxi(-3, -104, Q); J.taxi(4, 62, 1.8, [.62, .12, .1]); J.taxi(-74, 8, .1, [.5, .52, .54]); J.taxi(80, -4, 3.2); J.bus(8, -78, Q + .06, [.5, .16, .16]); J.vend(-61.4, 44, Q); J.vend(61.5, 50, -Q, [.12, .2, .5]); P.bench(-22, 58, Q); P.person(17.5, -63.5, 0, [.8, .8, .8]); P.person(-61, 19.4, 0);

  /* ── 침공 흔적과 불 ── */
  for (const [x, z, r] of [[8, 9, 3.6], [-14, -12, 3], [20, 14, 3.2], [-4, 24, 2.6], [46, -14, 3], [-48, 14, 3], [4, -52, 3.2]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-27, -60, 13, 8, 2.6], [67, -30, 10, 12, 2.4], [-67, 32, 8, 12, 2], [64, 60, 12, 6, 1.6], [-62, -58, 10, 7, 1.8], [-6, -140, 18, 12, 3.4]]) P.heap(x, z, w, d, h); P.debris(62, 58, 220);
  for (const [x, z, r, f] of [[-13, -66, .5, 1], [70, 2, .3], [-70, -8, 1.2], [8, 68, 1.4]]) P.wreck(x, z, r, f); for (const a of [[-13, 1, -66, 2.8], [66, 1.6, -28, 2.4], [-68, 1.4, 34, 1.8]]) P.fire(...a); for (const a of [[-13, 3, -67, 5, 90, 14], [70, 4, -30, 4, 40, 9], [-150, 40, -280, 18, 130, 9], [210, 40, -300, 16, 110, 8]]) P.smoke(...a);
  J.finish(); await P.finish();
}
const HZ = 0xb9bdc0, one = { c: 0xffffff, i: 1 };
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-36, 48], B: [36, -48] } }, sides: [], covers, signs: () => [], cam: { el: [11, 15], lift: [.2, .32] },
  weather: { note: '흐린 낮, 회색 구름', sky: { top: 0x7c868f, mid: 0xa3a9ae, horizon: 0xc6c8c8, ground: 0x66665f, sunDir: [-.5, .7, -.5], sunColor: 0xf4f2ea, sunSize: 90, sunGlow: .2, stars: 0, clouds: 1, cloudColor: 0xb4b8bb }, env: { background: HZ, fog: { color: HZ, near: 130, far: 760, backdropFar: 760 }, lighting: { key: { ...one, dir: [-4, 12, 8] }, fill: { ...one, dir: [4, 6, -8] }, amb: one } } },
  off: OFF, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 }, license: LICENSE, builders: ctx => ({ ...station.builders(ctx), citybus: cityBus(ctx) }), build,
};
