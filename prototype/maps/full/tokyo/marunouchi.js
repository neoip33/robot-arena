// 도쿄 4번 칸 "붉은 벽돌" 전장: 도쿄역 마루노우치 쪽 광장(노을). 칸 조건은 docs/stages/0-cells.md 6장, 치수표는 docs/TOKYO-FULL.md
// 자리: 전장 가운데 = 동경 139.76468, 북위 35.68101(남쪽 돔의 북서쪽 광장, 역 벽에서 97m·돔 앞면에서 71m). 화면 북쪽(-z) = 실제 동쪽
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 139.76468 --lat 35.68101 --rot -107.2 --r 700 --south 200 --drop 東京駅 --drop 丸の内駅舎 --out prototype/maps/full/tokyo/marunouchi.json
//   역(배경, 부서지지 않음): 길이 335m, 3층, 붉은 벽돌과 흰 돌 띠, 짙은 회색 지붕. 둥근 돔은 남북 둘뿐(간격 199m, 꼭대기 37.6m, 끝 46.1m)이고 가운데는 박공 현관
//   일부러 다르게: ① 전장 가운데를 역 가운데가 아니라 남쪽 돔 앞(75m 남쪽)에 둠. 돔 하나가 전투 화면에 온전히 들어오게 ② 역 뒤 야에스 쪽 고층은 300m 더 물림(돔 위로 하늘이 보이게) ③ 승강장 지붕은 안 그림(역 뒤라 안 보임)
//     ④ 광장의 낮은 건물 셋과 돌 화분은 지어낸 것(4족 자리와 앵커 록 자리) ⑤ 벽돌 사이 흰 띠는 멀리서 읽히게 조금 굵고 성기게
//   배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/marunouchi.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, cityBus, Q, LICENSE, OFF } from './kit.js';
import gwanghwa from '../seoul-gwanghwa.js';
const V = import.meta.url;
const BLD = [[-47, 34, 5, 4, 1, 3, 1], [49, -18, 4, 5, 1, 4, 1], [-48.8, -34, 4, 4, 1, 1, 0]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6], PL = [9, 2.6, 6];
// 앵커 록 자리: 돌 화분 뒤 컨테이너 둘(동쪽 가운데), 남서 건물 북쪽 벽, 북서 건물 동쪽 벽
const OBJ = [
  ['plinth', '화강암 화분', -16, -22, 0, PL, 9999, .5, false], ['plinth', '화강암 화분', 18, -30, 0, PL, 9999, .5, false], ['plinth', '화강암 화분', 16, 22, 0, PL, 9999, .5, false], ['plinth', '화강암 화분', 50, 30, Q, PL, 9999, .5, false],
  ['citybus', '멈춰 선 버스', -14, 8, .5, BUS, 220, .85], ['citybus', '멈춰 선 버스', 20, -4, -.35, BUS, 220, .85], ['citybus', '멈춰 선 버스', -10, 45, .06, BUS, 220, .85],
  ['container', '점령군 컨테이너', 43.4, 23.9, 0, BOX, 300, 1], ['container', '점령군 컨테이너', 43.4, 36.1, 0, BOX, 300, 1], ['container', '점령군 컨테이너', -38.8, -27.4, 0, BOX, 300, 1], ['container', '점령군 컨테이너', -38.8, -40.6, 0, BOX, 300, 1],
  ['jersey', '콘크리트 방호벽', -48, 2, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 0, -48, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', 20, 47, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 49, 4, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', -48, 26, 0, JER, 80, .3],
  ['car', '버려진 승용차', 62.6, 46, Q, CAR, 80, .45], ['car', '불탄 승용차', -62.6, -12, Q, CAR, 80, .45], ['van', '버려진 승합차', -26, 58.5, 0, [4, 2.4, 2.2], 80, .45], ['crates', '점령군 물자 상자', 30, -58.6, 0, [4, 1.8, 2], 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 97 + i * 7, hurt }]);

/* ── 도쿄역. 역 좌표 (s, d): s = 두 돔을 잇는 축을 따라 북쪽으로, d = 광장 쪽으로. 화면에서는 x = -75 - s, z = d - 107 ── */
function station(X, L, P) { const q = P.q, S = (s, d) => [-75 - s, d - 107], br = [.62, .17, .1], br2 = [.5, .13, .08], wh = [.86, .81, .73], sl = [.15, .155, .175], cu = [.27, .42, .35], gl = [.1, .1, .12], lit = [.95, .72, .4], r3 = [0, 0, .3, .3];
  const wall = (A, B) => { const l = Math.hypot(B[0] - A[0], B[1] - A[1]), t = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], n = [-t[1], t[0]], p = (u, y, e = 0) => [A[0] + t[0] * u + n[0] * e, y, A[1] + t[1] * u + n[1] * e], quad = (u0, u1, y0, y1, col, e = 0, G = X) => G.quad(p(u0, y0, e), p(u1, y0, e), p(u1, y1, e), p(u0, y1, e), 'plain', [0, 0, Math.min(1, (u1 - u0) / 3), Math.min(1, (y1 - y0) / 3)], col);
    const band = (u0, u1, y0, y1, e, col, b = 0) => { quad(u0, u1, y0, y1, col, e); X.quad(p(u0, y1, e), p(u1, y1, e), p(u1, y1, b), p(u0, y1, b), 'plain', r3, col); X.quad(p(u0, y0, b), p(u1, y0, b), p(u1, y0, e), p(u0, y0, e), 'plain', r3, col.map(v => v * .5)); X.quad(p(u0, y0, b), p(u0, y0, e), p(u0, y1, e), p(u0, y1, b), 'plain', r3, col); X.quad(p(u1, y0, e), p(u1, y0, b), p(u1, y1, b), p(u1, y1, e), 'plain', r3, col); };
    const arch = (m, r, y0, y1, col, e, G = X) => { const c = y1 - r, a = [p(m - r, y0, e), p(m + r, y0, e)]; for (let i = 0; i <= 8; i++) a.push(p(m + Math.cos(i / 8 * Math.PI) * r, c + Math.sin(i / 8 * Math.PI) * r, e)); G.poly(a, 'plain', a.map(() => [.3, .3]), col); };
    return { L: l, p, quad, band, arch }; };
  const win = (w, m, r, y0, y1, arched, e = .1) => { const on = q() < .13; if (arched) { w.arch(m, r + .3, y0 - .1, y1 + .3, wh, e - .03); w.arch(m, r, y0, y1, on ? lit : gl, e, on ? L : X); } else { w.quad(m - r - .28, m + r + .28, y0 - .1, y1 + .35, wh, e - .03); w.quad(m - r, m + r, y0, y1, on ? lit : gl, e, on ? L : X); } w.quad(m - .07, m + .07, y0, y1, wh, e + .03); w.quad(m - r, m + r, (y0 + y1) / 2 - .06, (y0 + y1) / 2 + .06, wh, e + .03); w.band(m - r - .35, m + r + .35, y0 - .3, y0 - .05, e + .18, wh); };
  // 벽 한 줄: 3층 창, 흰 돌 띠, 처마
  function run(a, b, { ev = 15, n } = {}) { const w = wall(S(...a), S(...b)), N = n || Math.max(1, Math.round(w.L / 3.9)), bw = w.L / N, k = ev / 15; w.quad(0, w.L, 0, ev, br);
    for (const y of [2.1, 3.3, 7.1, 8.3, 11.6, 12.8]) w.quad(0, w.L, y * k, y * k + .34, wh, .03); for (let i = 0; i < N; i++) { const m = (i + .5) * bw, r = Math.min(.95, bw * .27); win(w, m, r, 1.5 * k, 4.3 * k); win(w, m, r, 6.3 * k, 9 * k); win(w, m, r, 10.9 * k, 13.5 * k, 1); w.band(Math.max(0, i * bw - .24), i * bw + .24, 5.4 * k, ev - .7, .2, wh); } w.band(w.L - .4, w.L, 0, ev, .2, wh);
    w.band(0, w.L, 0, .9, .16, wh); w.band(0, w.L, 4.95 * k, 5.5 * k, .3, wh); w.band(0, w.L, 9.8 * k, 10.25 * k, .2, wh); w.band(0, w.L, ev - 1, ev - .4, .4, wh); w.band(0, w.L, ev - .4, ev + .5, .75, wh, -.6); return w; }
  // 맨사드 지붕: 윤곽을 안쪽으로 줄이며 올림. pts 는 위에서 보아 왼쪽 앞 → 오른쪽 앞 → 오른쪽 뒤 → 왼쪽 뒤
  const skirt = (A, y0, B, y1, col) => { for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; X.quad([A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]], 'plain', [0, 0, 1, 1], col); } };
  const boxRoof = (s1, s0, d1, d0, y, h1 = 4.4, h2 = 6, i1 = 2.6, i2 = 8) => { const R = i => { const i2 = Math.min(i, (d1 - d0) / 2 - .3); return [S(s1 - i2 * .8, d1 - i2), S(s0 + i2 * .8, d1 - i2), S(s0 + i2 * .8, d0 + i2), S(s1 - i2 * .8, d0 + i2)]; }; skirt(R(-.3), y, R(i1), y + h1, sl); skirt(R(i1), y + h1, R(i2), y + h2, sl.map(v => v * 1.25)); P.cap(R(i2), y + h2, cu); };
  const box = (s, d, w, dp, y, h, col) => { const [x, z] = S(s, d); X.box(w, h, dp, x, y, z, 'plain', col, { back: 1 }); }, cyl = (s, d, r0, r1, y, h, col, n = 8) => { const [x, z] = S(s, d); X.cyl(r0, r1, h, x, y, z, col, n); };
  const dormer = (s, d, y) => { box(s, d, 1.9, 2.4, y, 2.2, wh); const [x, z] = S(s, d + 1.23); X.box(1.2, 1.5, .06, x, y + .35, z, 'plain', gl); const [a, b] = S(s, d); for (const g of [-1, 1]) X.box(1.4, .16, 3, a + g * .55, y + 2.35, b, 'plain', cu, { rz: -g * .55 }); };
  // 모퉁이 작은 탑: 벽돌과 흰 띠, 기둥 넷, 초록 둥근 모자
  function turret(s, d, y0, y1, w = 3.4, cap = 5) { box(s, d, w, w, y0, y1 - y0, br); for (let y = y0 + .8; y < y1 - .3; y += 1.25) box(s, d, w + .08, w + .08, y, .42, wh); box(s, d, w + .8, w + .8, y1, .5, wh); for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(s + a * w * .36, d + b * w * .36, .26, .24, y1 + .5, 1.9, wh, 6); cyl(s, d, w * .28, w * .28, y1 + .5, 1.9, [.1, .1, .1]); box(s, d, w + .4, w + .4, y1 + 2.4, .35, wh); const R = w * .56; for (let i = 0; i < 5; i++) { const a = i / 5 * 1.45, b = (i + 1) / 5 * 1.45; cyl(s, d, R * Math.cos(a), R * Math.cos(b), y1 + 2.75 + cap * .62 * Math.sin(a), cap * .62 * (Math.sin(b) - Math.sin(a)), cu, 10); } cyl(s, d, .18, .05, y1 + 2.75 + cap * .58, cap * .5, cu, 5); }
  // 큰 아치창이 있는 박공
  function gable(s, d, w, y, h, aw) { const g = wall(S(s + w / 2, d), S(s - w / 2, d)), hy = y + h * .72, N = 12, at = (t, r, e) => g.p(w / 2 - r * Math.cos(t), hy + .45 + r * .52 * Math.sin(t), e); g.quad(0, w, y, hy, br); g.arch(w / 2, aw / 2 + .45, y + .3, y + h * .66, wh, .05); g.arch(w / 2, aw / 2, y + .5, y + h * .62, lit.map(v => v * .8), .1, L); for (let i = 1; i < 5; i++) g.quad(w / 2 - aw / 2 + aw * i / 5 - .07, w / 2 - aw / 2 + aw * i / 5 + .07, y + .5, y + h * .5, wh, .14); g.quad(w / 2 - aw / 2, w / 2 + aw / 2, y + h * .3, y + h * .3 + .14, wh, .14);
    g.band(0, .75, y, hy, .22, wh); g.band(w - .75, w, y, hy, .22, wh); g.band(-.3, w + .3, hy, hy + .45, .5, wh); const f = [], R = w / 2; for (let i = 0; i <= N; i++) f.push(at(Math.PI - i / N * Math.PI, R, .02)); X.poly([g.p(0, hy + .45, .02), g.p(w, hy + .45, .02), ...f.slice(1, -1)], 'plain', Array.from({ length: N + 1 }, () => [.3, .3]), br);
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI, b = (i + 1) / N * Math.PI; X.quad(at(a, R - .65, .3), at(b, R - .65, .3), at(b, R, .3), at(a, R, .3), 'plain', r3, wh); X.quad(at(a, R, .3), at(b, R, .3), at(b, R, -6), at(a, R, -6), 'plain', r3, cu); } g.quad(w / 2 - .7, w / 2 + .7, hy + 1, hy + 2.1, gl, .06);
    X.quad(g.p(0, y, -6), g.p(0, y, 0), g.p(0, hy + .5, 0), g.p(0, hy + .5, -6), 'plain', r3, br2); X.quad(g.p(w, y, 0), g.p(w, y, -6), g.p(w, hy + .5, -6), g.p(w, hy + .5, 0), 'plain', r3, br2); }

  // 몸통과 가운데 현관(둥근 돔 없음)
  run([69, 10], [14, 10]); run([-14, 10], [-69, 10]); boxRoof(69.5, -69.5, 10, -11, 15.4); for (let s = -64; s <= 64; s += 8) if (Math.abs(s) > 15 && Math.min(Math.abs(s - 41), Math.abs(s + 41)) > 5) dormer(s, 8.2, 16.4);
  run([14, 13], [-14, 13], { n: 7 }); for (const s of [14, -14]) { const w = s > 0 ? wall(S(14, 10), S(14, 13)) : wall(S(-14, 13), S(-14, 10)); w.quad(0, w.L, 0, 15.4, br); } boxRoof(14, -14, 13, -8, 15.4, 5.2, 7); gable(0, 13.1, 11, 15.4, 8.5, 5); for (const s of [-12.2, 12.2]) turret(s, 12.2, 15.4, 20.8, 3.2);
  box(0, 16.8, 8, 7.4, 5.2, .9, wh); for (const a of [-3.3, 3.3]) for (const b of [14.5, 19.7]) box(a, b, 1.1, 1.1, 0, 5.3, wh); for (const c of [41, -41]) { for (const x of [-4.2, 4.2]) turret(c + x, 10.4, 15.4, 18, 2.5, 4); gable(c, 10.3, 6.4, 15.4, 5.6, 2.8); } box(-44, 13.5, 10, 7, 4.4, .4, cu);
  // 돔 두 채: 팔각 몸통, 짙은 회색 팔각 지붕에 초록 뼈대
  function dome(sc) { const F = [[30.5, 10], [30.5, 20], [15, 35.6], [-15, 35.6], [-30.5, 20], [-30.5, 10]], sd = 12; for (let i = 0; i < 5; i++) run([sc + F[i][0], F[i][1]], [sc + F[i + 1][0], F[i + 1][1]], { ev: 16.5 }); for (const s of [30.5, -30.5]) { const w = s > 0 ? wall(S(sc + s, -11), S(sc + s, 10)) : wall(S(sc + s, 10), S(sc + s, -11)); w.quad(0, w.L, 0, 17, br2); }
    const pg = [...F, [-30.5, -11], [30.5, -11]], K = k => pg.map(([a, b]) => S(sc + a * k, sd + (b - sd) * k)); skirt(K(1), 17, K(.87), 20.4, sl); skirt(K(.87), 20.4, K(.5), 22, sl.map(v => v * 1.25));
    const [cx, cz] = S(sc, sd), pt = (i, r, y) => { const a = (i - .5) * Math.PI / 4; return [cx + Math.sin(a) * r, y, cz + Math.cos(a) * r]; }, ring = (r0, y0, r1, y1, col) => { for (let i = 0; i < 8; i++) X.quad(pt(i, r0, y0), pt(i + 1, r0, y0), pt(i + 1, r1, y1), pt(i, r1, y1), 'plain', [0, 0, 1, Math.min(1, Math.abs(y1 - y0) / 3)], col.map(v => v * (i % 2 ? 1 : 1.12))); };
    ring(14.6, 19, 14.6, 23.4, br); ring(14.8, 22.5, 15.7, 23.4, wh); ring(15.7, 23.4, 15.7, 24.1, wh); ring(15.7, 24.1, 14.8, 24.1, wh); const C = [[14.9, 24], [14.2, 26.4], [13, 28.8], [11.2, 31], [8.8, 32.8], [5.6, 34.1], [3.4, 34.6]]; for (let k = 0; k < 6; k++) { ring(...C[k], ...C[k + 1], sl); for (let i = 0; i < 8; i++) P.tube([pt(i, C[k][0] + .1, C[k][1]), pt(i, C[k + 1][0] + .1, C[k + 1][1])], .36, cu, 5); }
    ring(3.7, 34.4, 3.7, 35, cu); ring(3.7, 35, .1, 35, cu); for (let i = 0; i < 8; i++) P.tube([pt(i, 2.6, 35), pt(i, 2.6, 36.4)], .24, cu, 5); ring(1.8, 35, 1.8, 36.4, gl); ring(3.2, 36.3, 2.6, 36.8, cu); ring(2.6, 36.8, .5, 37.6, cu); X.cyl(.28, .08, 8.5, cx, 37.6, cz, cu, 6); X.cyl(.5, .5, .7, cx, 39.4, cz, cu, 8);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, e = [Math.sin(a), Math.cos(a)], r = [Math.cos(a), -Math.sin(a)], g = (u, y, k) => [cx + e[0] * k + r[0] * u, y, cz + e[1] * k + r[1] * u]; if (Math.cos(a) < -.5) continue; X.box(5.2, 4, 3.6, cx + e[0] * 12.6, 24, cz + e[1] * 12.6, 'plain', wh, { ry: a }); const N = 14; X.poly(Array.from({ length: N }, (_, k) => g(Math.cos(k / N * 6.2832) * 1.35, 26.1 + Math.sin(k / N * 6.2832) * 1.35, 14.46)), 'plain', Array.from({ length: N }, () => [.3, .3]), [.2, .18, .16]); X.poly(Array.from({ length: 9 }, (_, k) => g(Math.cos(k / 8 * Math.PI) * 2.9, 28 + Math.sin(k / 8 * Math.PI) * 1.6, 14.5)), 'plain', Array.from({ length: 9 }, () => [.3, .3]), wh); for (let k = 0; k < 8; k++) { const h = (t, d) => g(Math.cos(t / 8 * Math.PI) * 2.9, 28 + Math.sin(t / 8 * Math.PI) * 1.6, d); X.quad(h(k, 14.5), h(k + 1, 14.5), h(k + 1, 9.5), h(k, 9.5), 'plain', r3, cu); } }
    gable(sc, 35.7, 13, 16.9, 9, 6.4); for (const x of [-13.4, 13.4]) turret(sc + x, 34.2, 16.9, 21.8, 3.4); for (const x of [-29, 29]) turret(sc + x, 20.5, 16.9, 20.2, 3, 4.5);
    box(sc, 37.6, 18, 4, 4.6, .7, wh); for (const u of [-8.6, -3, 3, 8.6]) box(sc + u, 39.2, .8, .8, 0, 4.6, wh); }
  dome(99.5); dome(-99.5);
  // 양 끝 날개(남쪽은 실제처럼 비스듬히 꺾임)
  run([148, 8], [130, 8]); boxRoof(148, 129, 8, -11, 15.4, 4, 5.4); turret(147, 8, 0, 20, 3.4); run([-130, 9], [-173, -27.5]); skirt([S(-130, 9), S(-173, -27.5), S(-186, -20), S(-130, -11)], 15.4, [S(-131, 4), S(-172, -31), S(-180, -26), S(-131, -6)], 20.4, sl); }

async function build(ctx) {
  const D = await (await fetch(new URL('./marunouchi.json', V))).json(), P = makePlaceKit(ctx, { seed: 404, look: [.8, .72, .74], gnd: [.6, .53, .49], war: .25, dmg: .1, lit: .15, leafK: 1.1, sun: [.5, .4], warm: [[-14, 8, 16, .2], [34, -52, 18, .3], [-60, 12, 14, .3]] }), J = makeTokyoKit(ctx, P), { X, L, q } = P;
  const mid = p => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length], near = D.near.filter(b => { const [x, z] = mid(b.p); return !(b.h < 60 && x > -345 && x < 205 && z > -480 && z < 60) && !(z > 30 && Math.abs(x) < 104); }).map(b => { const [, z] = mid(b.p); return { ...b, k: b.h > 90 ? ['glass', 'fin'][(b.h | 0) % 5 ? 0 : 1] : b.k, c: b.h > 90 ? [.78, .76, .86] : [1, .96, .92], p: z < -140 ? b.p.map(([u, v]) => [u > 100 ? u + 70 : u, v - 300]) : b.p }; });
  // 야에스 쪽 북쪽 쌍탑(205m, 지도에 높이가 없어 직접)과 먼 유리 고층
  const slab = (x, z, w, d, h, k, c) => near.push({ p: [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], h, k, c }); slab(-104, -590, 62, 44, 205, 'glass', [.72, .7, .8]); slab(-196, -640, 48, 44, 178, 'fin', [.62, .58, .66]); slab(-20, -720, 52, 40, 150, 'glass', [.9, .82, .86]);
  P.towers(near, { doors: false }); await ctx.br();

  /* ── 바닥: 옅은 화강석 광장, 검은 찻길과 굽은 흰 차선, 잔디 ── */
  P.floor('granite', -230, 130, -110, 70, { y: P.Y - .02, name: 'plaza', step: 7 }); P.floor('asphalt', -460, 460, -700, 230, { y: P.Y - .08, step: 60, col: .75, name: 'far' });
  const rr = (x0, x1, z0, z1, r, n = 6) => { const a = []; for (const [cx, cz, t0] of [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]]) for (let i = 0; i <= n; i++) { const t = (t0 + i / n) * Q; a.push([cx + Math.cos(t) * r, cz + Math.sin(t) * r]); } return a; }, line = (a, w = .16, dash = 0) => { for (let i = 0; i < a.length; i++) { const u = a[i], v = a[(i + 1) % a.length], l = Math.hypot(v[0] - u[0], v[1] - u[1]), n = dash ? Math.max(1, Math.round(l / 6)) : 1; if (l < .05) continue; for (let k = 0; k < n; k++) { const p = t => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t], A = p(k / n), B = p((k + (dash ? .5 : 1)) / n), nx = -(v[1] - u[1]) / l * w, nz = (v[0] - u[0]) / l * w; P.markPoly([[A[0] - nx, A[1] - nz], [B[0] - nx, B[1] - nz], [B[0] + nx, B[1] + nz], [A[0] + nx, A[1] + nz]]); } } };
  const as = (a, y) => P.pad('asphalt', a, { name: 'road', y: P.Y + y }), gr = (a, y, k = 'granite', col = [.9, .88, .84]) => P.pad(k, a, { name: k === 'granite' ? 'side' : 'lawn', y: P.Y + y, col });
  as([[-230, 44], [130, 44], [130, 62], [-230, 62]], .01); for (const z of [47, 58.8]) P.lane(z, -230, 130, { across: 1, gap: 0 }); P.lane(53, -230, 130, { across: 1 });   // 역 앞 큰길
  for (const [x0, x1] of [[-44, 4], [12, 60]]) { as(rr(x0, x1, -52, 46, 15), .015); gr(rr(x0 + 10.5, x1 - 10.5, -41, 34, 7), .07); gr(rr(x0 + 15, x1 - 15, -35, 14, 4), .12, 'grass', [.62, .7, .42]); line(rr(x0 + .8, x1 - .8, -51.2, 45.2, 14.3)); line(rr(x0 + 5.2, x1 - 5.2, -46.6, 40.6, 10.8), .14, 1); }
  P.zebra(-30, -12, 45, 50); P.zebra(-6, 0, -52, -47, 1); gr([[-110, -88], [-46, -88], [-46, 43], [-110, 43]], .04, 'granite', [1.08, 1.05, 1]); for (const x of [-98, -56]) gr(rr(x - 6, x + 6, -76, 30, 2), .09, 'grass', [.62, .7, .42]);

  station(X, L, P); await ctx.br();

  /* ── 은행나무 줄, 검은 가로등, 크기 자 ── */
  for (const [x, z, sx] of [[-16, -22, 0], [18, -30, 0]]) for (const o of [-2.4, 2.4]) P.tree(x + (sx ? 0 : o), z + (sx ? o : 0), 7, { y: 2.5, n: 170, bare: .25 });
  for (const x of [-98, -86, -64, -56]) for (let z = -72; z <= 28; z += 14) if (x < -64 || Math.abs(z) > 90) P.tree(x + q() * 2 - 1, z + q() * 2, 8.6 + q() * 1.6, { n: 190, bare: .2 }); for (const [x, z] of [[70, -58], [74, -40], [72, 16], [76, 34], [-30, -66], [-14, -66], [66, -66], [82, -62]]) P.tree(x, z, 9, { n: 190, bare: .25 });
  const lantern = (x, z, on = 1) => { const dk = [.09, .09, .1]; X.cyl(.3, .2, .9, x, 0, z, dk, 8); X.cyl(.11, .09, 4.6, x, .9, z, dk, 6); X.box(.62, .1, .62, x, 5.45, z, 'plain', dk); (on ? L : X).box(.44, .8, .44, x, 5.55, z, 'plain', on ? [1.5, 1.1, .6] : [.3, .3, .3]); X.box(.7, .14, .7, x, 6.35, z, 'plain', dk); if (on) ctx.K.glow(ctx.groups.detail, x, 6, z + .4, 3, 3, 0xffb060, .5); };
  for (const [x, z] of [[-46, -56], [-28, -58], [8, -56], [34, -62], [62, -54], [8, 0], [8, 40], [-46, -8], [-46, 16], [62, 8], [-70, -60], [-70, -30], [-70, 0], [-70, 26]]) lantern(x, z, q() < .75);
  J.taxi(-20, -62, .1); J.taxi(-36, -60, .05, [.5, .5, .5]); J.taxi(46, -66, 3.3); J.taxi(-80, 50, .05, [.7, .68, .6]); J.taxi(84, 53, 3.1); J.bus(-104, 56, 0, [.5, .14, .12]); J.bus(92, 48, .1); J.signal(-33, 63, 0); J.signal(10, 63, 0); P.busStop(-52, -58, -1); P.bench(8.4, -20, Q); P.bench(8.4, 14, Q); P.person(8, -46, 0); P.person(-62, -60, 0, [.8, .8, .8]); P.roadSign(-70, -78, 0, ['東京駅', '丸の内中央口'], { w: 5, h: 2, y: 4 });
  // 무너진 원형 승차장 지붕(전장 밖 역 앞)
  for (let i = 0; i < 9; i++) { const a = i * .7; X.box(5.6, .24, 4.4, 6 + 5 * Math.cos(a), .8 + q() * 1.8, -66 + 3 * Math.sin(a), 'pn1', [.4, .42, .46], { ry: a, rz: .3 + q() * .3, under: 1, back: 1 }); }

  /* ── 침공 흔적과 불 ── */
  for (const [x, z, r] of [[2, -14, 3.8], [34, 10, 3.2], [-34, -4, 3], [-2, 30, 3], [34, -44, 3.2], [-30, -48, 2.6]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[36, -66, 14, 7, 2.2], [70, -4, 9, 14, 2.4], [-67, 14, 7, 12, 1.8], [66, 60, 10, 6, 1.6], [-62, -62, 10, 6, 1.6]]) P.heap(x, z, w, d, h); P.debris(62, 58, 230);
  for (const [x, z, r, f] of [[-66, -30, .6], [70, 20, 1.2, 1], [24, -68, .2]]) P.wreck(x, z, r, f); for (const a of [[36, 1.6, -65, 2.6], [-67, 1.4, 14, 2.2], [24, 1, -68, 1.6]]) P.fire(...a); for (const a of [[70, 4, -4, 4, 44, 9], [-120, 200, -590, 18, 150, 10], [-300, 60, -500, 18, 130, 8]]) P.smoke(...a);
  J.finish(); await P.finish();
}
const HZ = 0xb88a92, one = { c: 0xffffff, i: 1 };
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-47, 49], B: [30, -43] } }, sides: [], covers, signs: () => [], cam: { el: [11, 15], lift: [.2, .32] },
  weather: { note: '보랏빛 노을', sky: { top: 0x4a4a78, mid: 0x9a6c8a, horizon: 0xf0a878, ground: 0x5a4a44, sunDir: [-.9, .08, -.7], sunColor: 0xffc080, sunSize: 900, sunGlow: 1.1, stars: 0, clouds: .75, cloudColor: 0xb07c88 }, env: { background: HZ, fog: { color: HZ, near: 170, far: 1700, backdropFar: 1700 }, lighting: { key: { ...one, dir: [-4, 12, 8] }, fill: { ...one, dir: [4, 6, -8] }, amb: one } } },
  off: OFF, wetFloor: { holes: [], w: 128, d: 120, x: 0, z: 0 }, license: LICENSE, builders: ctx => ({ ...gwanghwa.builders(ctx), citybus: cityBus(ctx) }), build,
};
