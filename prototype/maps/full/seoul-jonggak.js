// 서울 덧칸 "종각 네거리" 전장: 종로와 우정국로·남대문로가 만나는 네거리와 보신각 앞(노을). "옛것과 새것이 맞붙은 네거리": 부서지지 않는 종각을 돌며 싸우고, 뒤에 유리 고층이 섬
// 자리: 전장 가운데 = 동경 126.98333, 북위 37.569719 (보신각 바로 서쪽). 지도를 돌리지 않음(화면 안쪽 = 실제 북쪽). 건물 자리·윤곽·높이는 실제 지도(seoul-jonggak.json)
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 126.98333 --lat 37.569719 --r 620 --south 230 --dem 6500 --step 200 --clear=-64,-46,64,66 (종로타워 자리는 --drop, 구운 뒤 건물 이름 n은 모두 지움)
// 치수: 실측(자료) = 보신각 정면 5칸·측면 4칸 2층 누각, 1979년 철근콘크리트로 다시 지음(encykorea.aks.ac.kr/Article/E0023446), 높이 13m(지도) / 종로타워 133m(지도), 23~30층 자리가 비어 있음(en.wikipedia.org/wiki/Jongno_Tower) / 뒤 쌍둥이 고층 120m, 북서 모서리 고층 99m, 서쪽 띠창 고층 88m(지도)
//   추정 = 보신각 칸 너비 3.6m, 기단·난간·처마 크기, 종 크기, 종로 폭 30m, 지하상가 입구 크기, 전장 안 낮은 상가의 높이
// 일부러 다르게 한 것: 전투 카메라에서 꼭대기 고리가 잘리지 않게 종로타워와 그 뒤 쌍둥이 고층을 모두 북쪽으로 250m 물림(서로의 자리는 그대로). 타워 생김새는 "가운데가 뚫린 유리 탑"이라는 느낌만 따르고 그대로 베끼지 않음
//   보신각 남쪽의 낮은 건물은 자리만 따르고 몇 채를 비워 8m 기체 두 대가 엇갈릴 길을 냄. 카메라 앞(남쪽)의 높은 건물은 안 그림
// 보신각은 문화유산이라 부서지지 않는 엄폐물. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/seoul-jonggak.js
import { makePlaceKit } from '../kit/place-kit.js';
import station from '../seoul-real/place-station.js';
const Q = Math.PI / 2, V = import.meta.url, BO = { x: 30, z: -8, w: 18, d: 14.4 };
// 부서지는 건물: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상, 더할 값] (한 칸 3.2m, 높이 4 + 3.2×위층. 1~2층은 4족이 오름)
const BLD = [[-12, 37, 5, 4, 1, 1, 1], [24, 39, 5, 4, 1, 3, 1], [51, 32, 4, 4, 2, 4, 0], [66, -3, 4, 6, 9, 2, 0, { lit: 2 }], [-59.6, 34, 4, 5, 1, 4, 1]];
const JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4], BUS = [11.2, 3.4, 2.7], SUB = [10, 3.6, 4.4];
const OBJ = [
  ['bosingak', '보신각', BO.x, BO.z, 0, [BO.w, 13, BO.d], 9999, 1, false],
  ['subway', '지하상가 입구', -10, -30, 0, SUB, 260, .7], ['subway', '지하상가 입구', -54, -20, 0, SUB, 260, .7], ['subway', '지하상가 입구', 57.5, -24, 0, SUB, 260, .7],
  ['citybus', '멈춰 선 버스', -36, -50, .16, BUS, 220, .85], ['citybus', '멈춰 선 버스', 14, -44, -.1, BUS, 220, .85], ['citybus', '멈춰 선 버스', -34, 8, Q - .16, BUS, 220, .85],
  ['lattice', '붉은 감시탑', -57, 15, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', 58, -40, 0, TWR, 150, .4],
  ['jersey', '콘크리트 방호벽', -42, 53, .05, JER, 80, .3], ['jersey', '콘크리트 방호벽', 4, 57, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', 34, -56, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -60, -46, Q, JER, 80, .3],
  ['container', '점령군 컨테이너', 60, 54, Q, [6.5, 2.6, 2.6], 300, 1], ['crates', '점령군 물자 상자', -61, 2, .1, [4, 1.8, 2], 80, .45],
  ['car', '버려진 승용차', -58, 57.6, 0, CAR, 80, .45], ['car', '불탄 승용차', 30, 57.6, 0, CAR, 80, .45], ['car', '버려진 승용차', -12, -57.6, .1, CAR, 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt, e], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 61 + i * 7, hurt, ...e }]);

const ST = [.34, .36, .4], DK = [.075, .08, .1], RED = [.5, .13, .08], GRN = [.1, .34, .28], STONE = [.72, .7, .66], TILE = [.2, .22, .24];
function builders(ctx) { const { K, WC } = ctx, add = (g, G) => g.add(G.mesh(WC.wallM));
  // 팔작지붕: 처마가 네 귀에서 들리고, 옆은 위쪽이 세모꼴 벽. 기와 골은 밝고 어두운 줄로
  const roof = (G, w, d, y, h, ridge) => { const N = 30, M = 6, gy = .52, prof = t => .62 * t + .38 * t * t, lift = u => Math.abs(u) ** 3 * .95, hw = w / 2, hd = d / 2, rx = ridge / 2;
    const slope = (at, n) => { for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const a = at(i / n, j / M), b = at((i + 1) / n, j / M), c = at((i + 1) / n, (j + 1) / M), e = at(i / n, (j + 1) / M); if (Math.hypot(...a.map((v, k) => v - b[k])) + Math.hypot(...c.map((v, k) => v - e[k])) < .02) continue; const k = i % 2 ? 1.25 : .72; G.poly([a, b, c, e], 'plain', [[0, 0], [1, 0], [1, 1], [0, 1]], TILE.map(v => v * k)); } };
    for (const s of [1, -1]) slope((u, t) => { const U = (u * 2 - 1) * s, half = t < gy ? hw - (hw - rx) * t / gy : rx; return [U * half, y + h * prof(t) + lift(U) * (1 - t), s * hd * (1 - t)]; }, N);
    for (const s of [1, -1]) { slope((u, t) => { const U = (1 - u * 2) * s, T = t * gy; return [s * (hw - (hw - rx) * t), y + h * prof(T) + lift(U) * (1 - T), U * hd * (1 - T)]; }, 20); const yy = y + h * prof(gy), z = hd * (1 - gy), p = [[s * (rx - .5), yy, z * s], [s * (rx - .5), yy, -z * s], [s * (rx - .5), y + h, 0]]; G.poly(p, 'plain', [[0, 0], [1, 0], [.5, 1]], [.46, .2, .14]); }
    G.box(ridge + 1, .75, .6, 0, y + h - .1, 0, 'plain', [.3, .32, .34]); for (const s of [-1, 1]) { G.box(.7, 1.3, .7, s * (rx + .3), y + h - .1, 0, 'plain', [.34, .36, .38]); }
    G.box(w * .93, .2, d * .93, 0, y - .02, 0, 'plain', [.1, .2, .17], { under: 1 }); for (let i = 0; i < 34; i++) { const x = (i / 33 - .5) * w * .94; for (const s of [-1, 1]) G.box(.16, .2, 1.6, x, y - .05 + Math.abs(x / hw) ** 3 * .8, s * (hd - .9), 'plain', i % 2 ? GRN : [.55, .28, .14]); } for (let i = 0; i < 26; i++) { const z = (i / 25 - .5) * d * .94; for (const s of [-1, 1]) G.box(1.6, .2, .16, s * (hw - .9), y - .05 + Math.abs(z / hd) ** 3 * .8, z, 'plain', i % 2 ? GRN : [.55, .28, .14]); } };
  return { ...station.builders(ctx),
    // 보신각: 돌기단 → 아래층 돌기둥 → 난간 두른 위층(5×4칸, 큰 종이 보임) → 팔작지붕. 부서지지 않음
    bosingak(g, c, st, rr) { const G = new WC.Geo(), { w, d } = BO, nx = 5, nz = 4, bx = w / nx, bz = d / nz, y1 = 4.9; K.blob(g, 0, 0, w + 9, d + 9, .5);
      G.box(w + 4.4, .5, d + 4.4, 0, 0, 0, 'conc', STONE.map(v => v * .8)); G.box(w + 3, .5, d + 3, 0, .5, 0, 'conc', STONE); for (let i = 0; i < 4; i++) G.box(5, .25, .5, 0, i * .25, d / 2 + 3.9 - i * .5, 'conc', STONE);
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = (i - nx / 2) * bx, z = (j - nz / 2) * bz, edge = !i || i === nx || !j || j === nz; if (edge) G.box(.72, 3.6, .72, x, 1, z, 'conc', STONE.map(v => v * 1.05)); if (edge) { G.cyl(.27, .25, 3.5, x, y1 + .3, z, RED, 10); G.box(.8, .34, .8, x, y1 + 3.5, z, 'plain', GRN); G.box(1.1, .3, 1.1, x, y1 + 3.84, z, 'plain', [.6, .3, .14]); } }
      G.box(w - 2.4, 3.6, d - 2.4, 0, 1, 0, 'conc', [.3, .29, .28]); for (const x of [-3.6, 0, 3.6]) G.box(2.2, 2.6, .1, x, 1, d / 2 - 1.16, 'plain', [.12, .1, .09]);
      G.box(w + 1.6, .5, d + 1.6, 0, 4.5, 0, 'plain', [.42, .2, .13], { under: 1 }); G.box(w + 1.7, .16, d + 1.7, 0, 4.86, 0, 'plain', [.44, .3, .19]); G.box(3.4, .4, 3.4, 0, 5, 0, 'conc', STONE);
      // 난간
      const R = (x0, z0, x1, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / .9), al = Math.abs(x1 - x0) > 1; for (const [y, t] of [[.35, .1], [.95, .16]]) G.box(al ? l : t, t, al ? t : l, (x0 + x1) / 2, y1 + y, (z0 + z1) / 2, 'plain', [.55, .16, .1]); for (let i = 0; i <= n; i++) G.box(.12, 1.05, .12, x0 + (x1 - x0) * i / n, y1, z0 + (z1 - z0) * i / n, 'plain', i % 2 ? GRN : RED); G.box(al ? l : .05, .45, al ? .05 : l, (x0 + x1) / 2, y1 + .42, (z0 + z1) / 2, 'plain', [.14, .36, .3]); }, a = w / 2 + .6, b = d / 2 + .6; R(-a, b, a, b); R(-a, -b, a, -b); R(-a, -b, -a, b); R(a, -b, a, b);
      // 창방·단청·공포
      for (const s of [-1, 1]) { G.box(w + .3, .5, .34, 0, y1 + 3.3, s * d / 2, 'plain', GRN); G.box(w + .3, .16, .38, 0, y1 + 3.5, s * d / 2, 'plain', [.75, .42, .16]); G.box(.34, .5, d + .3, s * w / 2, y1 + 3.3, 0, 'plain', GRN); G.box(.38, .16, d + .3, s * w / 2, y1 + 3.5, 0, 'plain', [.75, .42, .16]); for (let i = 0; i < 16; i++) G.box(.42, .5, .7, (i / 15 - .5) * w, y1 + 3.9, s * d / 2, 'plain', i % 2 ? [.2, .3, .5] : [.55, .2, .12]); for (let i = 0; i < 12; i++) G.box(.7, .5, .42, s * w / 2, y1 + 3.9, (i / 11 - .5) * d, 'plain', i % 2 ? [.2, .3, .5] : [.55, .2, .12]); }
      // 종(위로 갈수록 좁은 항아리꼴)
      for (const [r0, r1, h, y] of [[1.16, 1.1, .4, 0], [1.1, 1.06, .9, .4], [1.06, .86, .7, 1.3], [.86, .3, .22, 2]]) G.cyl(r0, r1, h, 0, y1 + .55 + y, 0, [.16, .19, .15], 18); G.box(.3, .5, .3, 0, y1 + 2.75, 0, 'plain', [.16, .19, .15]); G.box(w - 1, .4, .4, 0, y1 + 3.2, 0, 'plain', [.4, .16, .1]);
      roof(G, w + 6.4, d + 6.4, 9.3, 4.4, 11); add(g, G); K.sign(g, '보신각', '#14161a', '#e8c878', 2.6, .95, 0, y1 + 3.65, d / 2 + .62, { w: 192, h: 70, glow: 0, border: false }); K.glow(g, 0, y1 + 1.6, d / 2 + .5, 17, 5, 0xffb868, .3); },
    // 지하상가 입구: 유리 지붕을 씌운 내려가는 계단
    subway(g, c, st, rr) { const G = new WC.Geo(), [w, h, d] = c.size; K.blob(g, 0, 0, w + 1, d + 1, .45); const hurt = st > 1; for (const s of [-1, 1]) G.box(w, st === 3 ? .5 : 1.1, .35, 0, 0, s * (d / 2 - .18), 'conc', STONE); G.box(.35, 1.1, d, -w / 2 + .18, 0, 0, 'conc', STONE); G.box(w - .6, .06, d - .7, .1, .06, 0, 'plain', [.03, .03, .04]); for (let i = 0; i < 9; i++) G.box(.5, .1, d - .7, w / 2 - .5 - i * .55, .1, 0, 'conc', STONE.map(v => v * (.9 - i * .09)));
      if (st < 3) { for (const x of [-w / 2 + .3, 0, w / 2 - .3]) for (const s of [-1, 1]) G.box(.16, h - .4, .16, x, 0, s * (d / 2 - .2), 'plain', ST); G.box(w + .8, .16, d + .5, 0, h - .3, 0, 'plain', hurt ? [.2, .22, .24] : [.36, .48, .54], { rz: hurt ? .14 : .04, under: 1 }); for (const s of [-1, 1]) if (!st || s > 0) G.box(w - .5, 1.5, .05, 0, 1.2, s * (d / 2 - .2), 'plain', [.28, .38, .42]); K.sign(g, '종각 지하상가', '#1c3a6a', '#f2f4f6', 4.6, .7, 1.5, h - .75, d / 2 + .1, { w: 288, h: 44, glow: st ? 0 : 2, border: false }); }
      for (let i = 0; i < (st + (st > 2 ? 3 : 0)) * 7; i++) G.chunk(.15 + rr() * .4, (rr() - .5) * (w + 2), .05, (rr() - .5) * (d + 2), rr, STONE); add(g, G); if (st < 2) K.glow(g, 2, 1, 0, 7, 3, 0xffe0a8, .3); },
  }; }

async function build(ctx) {
  const { K, groups, WC } = ctx, D = await (await fetch(new URL('./seoul-jonggak.json', V))).json(), P = makePlaceKit(ctx, { seed: 377, look: [.86, .78, .74], gnd: [.44, .4, .4], war: .3, dmg: .3, lit: .12, white: 0x9a958c, yellow: 0x9a7c34, warm: [[27, 4, 18, .35], [-34, -50, 22, .3]] }), { X, q } = P, Y = P.Y, SG = groups.signs, PUSH = -250;
  // 종로타워와 그 뒤 쌍둥이 고층은 같은 만큼 북쪽으로 물림
  const near = D.near.map(b => { const x = b.p.reduce((s, p) => s + p[0], 0) / b.p.length, z = b.p.reduce((s, p) => s + p[1], 0) / b.p.length; return b.h > 110 && x > -20 && x < 120 && z < -150 && z > -260 ? { ...b, p: b.p.map(p => [p[0], p[1] + PUSH]) } : b; }); P.towers(near, { skip: (x, z, b) => Math.abs(x) < 120 && z > 58 && b.h > 10 }); P.hills(D.dem, { near: 620, far: 9000 }); await ctx.br();

  /* ── 가운데가 뚫린 유리 탑(133m): 둥근 앞면의 몸체 22층, 기둥 셋, 빈 자리, 떠 있는 꼭대기 고리 ── */
  { const cx = 25, cz = -112 + PUSH, W = 27, arc = (r, dz, k = 1) => { const p = []; for (let i = 0; i <= 12; i++) { const a = (i / 12 - .5) * 1.9; p.push([cx + Math.sin(a) * r * 1.16, cz + dz + Math.cos(a) * r * .62 * k]); } p.push([cx + r * .94, cz - 22], [cx - r * .94, cz - 22]); return p; };
    P.prism(arc(W, 8), 0, 20, 'glass', [.8, .86, .9]); P.prism(arc(W - 2.4, 8), 20, 86, 'glass', [.95, 1.02, 1.08]); P.prism(arc(W - 1.6, 8), 86, 88.4, 'stone', [.75, .78, .8]);
    for (const [x, z, r] of [[-24, -14, 3.6], [24, -14, 3.6], [0, 19, 3]]) { P.prism(P.ngon(cx + x, cz + z, r, 14), 0, 131, 'strip', [.92, .93, .95]); X.cyl(r * .5, .2, 10, cx + x, 131, cz + z, ST, 8); }
    P.prism(arc(W + 6, 10), 113, 116, 'stone', [.7, .73, .76]); P.prism(arc(W + 5, 10), 116, 126, 'glass', [1.1, 1.05, .95]); P.prism(arc(W + 7, 10), 126, 128.4, 'stone', [.85, .87, .9]);
    K.glow(SG, cx, 121, cz + 34, 80, 26, 0xffc890, .16); } await ctx.br();

  /* ── 바닥: 종로(동서), 우정국로·남대문로(남북), 보신각 터 ── */
  // 탑 앞 저층부: 반쯤 무너진 4층 유리 상가(탑을 물린 빈자리)
  for (const [x0, x1, z0, z1, h] of [[-4, 20, -122, -96, 15], [20, 36, -118, -98, 9], [36, 52, -124, -94, 15]]) P.prism([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, h, 'glass', [.75, .74, .74]); P.heap(28, -93, 18, 8, 2.4);
  P.floor('paver', -72, 72, -86, 90, { y: Y - .01, name: 'yard' }); for (const [a, b, c, d] of [[-460, 460, -620, -86], [-460, -72, -86, 260], [72, 460, -86, 260], [-72, 72, 90, 260]]) P.floor('concrete', a, b, c, d, { y: Y - .06, step: 60, col: .74 });
  P.floor('asphalt', -420, 420, -70, -40, { y: Y + .004, name: 'jongno' }); P.floor('asphalt', -46, -22, -40, 240, { y: Y + .004, name: 'ns' }); P.floor('asphalt', -44, -24, -400, -70, { y: Y + .004, name: 'ns' }); P.pad('granite', [[8, -28], [48, -28], [48, 12], [8, 12]], { name: 'fore', y: Y + .002 }); P.pad('paver', [[-4, -132], [54, -132], [54, -74], [-4, -74]], { name: 'plaza', y: Y, col: [1.1, 1.06, 1] });
  const H = (z, x0, x1, dash, gap, col, w = .15) => { for (let x = x0; x < x1; x += dash + gap) if (q() > .12) P.mark(x, z - w / 2, x + dash, z + w / 2, col); };
  for (const [a, b] of [[-400, -52], [-16, 400]]) { H(-55.2, a, b, 6, 0, P.YELLOW); H(-54.8, a, b, 6, 0, P.YELLOW); for (const o of [3.6, 7, 10.4]) for (const s of [-1, 1]) H(-55 + s * o, a, b, 3, 5, P.WHITE); }
  for (const [a, b] of [[-32, 220], [-380, -78]]) { P.lane(-34.2, a, b, { gap: 0, col: P.YELLOW }); P.lane(-33.8, a, b, { gap: 0, col: P.YELLOW }); for (const o of [3.6, 7.2]) for (const s of [-1, 1]) P.lane(-34 + s * o, a, b, {}); }
  P.zebra(-45.4, -22.6, -36, -32); P.zebra(-43.4, -24.6, -78, -74); P.zebra(-21, -17, -69, -41, 1); P.zebra(-51, -47, -69, -41, 1);
  for (const o of [1.8, 5.4, 9]) { P.arrow(-34 + o, -26, 0); P.arrow(-34 + o, 22, 0); P.arrow(-34 - o, 4, Math.PI); P.arrow(-34 - o, -88, Math.PI); } for (const o of [1.8, 5.3, 8.7]) { P.arrow(-60, -55 + o, -Q); P.arrow(26, -55 + o, -Q); P.arrow(-8, -55 - o, Q); P.arrow(60, -55 - o, Q); }   // 우측통행: 동쪽으로 가는 차로가 남쪽
  P.roadText('종각역', -28.6, 34, 3, 6);

  /* ── 크기 자와 거리 살림 ── */
  P.signal(-20.6, -37.6, 1); P.signal(-47.4, -72, -1); P.busStop(4, -37.6, -1); P.roadSign(-20, 20, 0, ['↑ 안국동', '← 광화문  동대문 →'], { w: 5.6, h: 2.4 }); P.bollards(-20.4, -20, 26, 2.2); for (let x = 10; x < 48; x += 2) X.box(.16, .9, .16, x, Y, -28.6, 'plain', [.5, .5, .48]); for (const [x, z, r] of [[12, 12, 0], [40, 14, 0], [-16, 18, Q], [42, -26, 0]]) P.bench(x, z, r);
  for (const [x, z, s, on] of [[-20.6, -6, -1, 1], [-47.6, 20, 1, 1], [-20.6, 52, -1, 1], [6, 20, 1, 1], [44, 18, -1, 1], [-47.6, -34, 1, 0], [40, -38, 1, 1]]) P.lamp(x, z, { side: s, on }); for (let i = 0; i < 9; i++) { P.lamp(-190 + i * 48, -72.4, { side: 1, along: 1, on: i % 3 ? 1 : 0 }); }
  for (const [x, z, h] of [[9, -26, 7], [47, -25, 7.4], [46, 14, 7], [9.5, 13.5, 6.8]]) P.tree(x, z, h, { leaf: 'pine', n: 230, bare: 0 }); for (const [x, z] of [[-50, 0], [-51, 44], [-19, 26.4], [6, 50], [60, 44], [62, -52]]) P.tree(x, z, 8.4, { leaf: 'ginkgo', n: 240, bare: .3 }); for (let i = 0; i < 18; i++) { const x = -180 + i * 21; if (Math.abs(x + 34) > 16) P.tree(x, -74.6, 8 + q() * 2, { leaf: 'ginkgo', n: 130, bare: .35 }); }

  /* ── 침공 흔적 ── */
  for (const [x, z, r] of [[-30, -22, 3.6], [6, 26, 3], [-46, 40, 3], [-4, -14, 2.8], [-20, -48, 3.2], [40, 48, 3], [54, -20, 2.8], [-34, 34, 3]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-30, -18, 7, 3, .5], [6, 29, 6, 3, .45], [62, 22, 8, 6, 1], [-62, -30, 8, 6, 1], [62, -56, 8, 8, 1.2], [-62, 48, 6, 6, .9], [20, -84, 16, 7, 1.8]]) P.heap(x, z, w, d, h);
  P.debris(64, 60, 240); for (const [x, z, r, f] of [[-90, -50, .3], [90, -60, 1.7, 1], [-120, -62, .1], [130, -48, .4], [-30, -96, 1.5], [-38, -130, 1.4, 1], [70, -46, .2], [-40, 80, 1.5]]) P.wreck(x, z, r, f, [[.42, .38, .35], [.5, .24, .18], [.36, .42, .5]][Math.abs(x) % 3]);
  for (const [x, y, z, s] of [[62, 1, 22, 2], [28, 2.4, -92, 2.8], [-62, 1, -30, 2]]) P.fire(x, y, z, s); for (const a of [[62, 2, 22, 2.4, 16, 5], [100, 3, -90, 6, 50, 11], [-62, 2, -30, 2.4, 16, 5], [-86, 100, -130, 9, 60, 9]]) P.smoke(...a);
  P.ad('kkachi', 1, 'board', 1, 9.6, 5.4, -76.4, 24, 6, Q);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-10, 52], B: [-22, -50] } }, sides: [], covers, cam: { el: [11, 15], lift: [.2, .34] },
  weather: { sky: { top: 0x46405a, mid: 0x9a6450, horizon: 0xf0a050, ground: 0x4a3830, sunDir: [-.12, .07, -1], sunColor: 0xffb860, sunSize: 1300, sunGlow: 1.4, stars: 0, clouds: .8, cloudColor: 0x7a5048 },
    env: { background: 0xc08a68, fog: { color: 0xc08a68, near: 150, far: 1500, backdropFar: 1900 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 },
  license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 산 높이: AWS Terrain Tiles(SRTM, USGS 제공)', builders, build,
};
