// 도쿄 7번 칸 "막차" 전장: 아사쿠사 스미다강변(새벽 안개, 정예). 칸 조건은 docs/stages/0-cells.md 6장
// 자리: 전장 가운데 = 동경 139.797726, 북위 35.709867(아즈마바시 서쪽 끝의 남쪽 강가). 화면 북쪽(-z) = 실제 동북동(시안과 같은 방향)
//   다시 굽기: place-data.py --lon 139.797726 --lat 35.709867 --rot -60 --r 900 --south 200 --drop アサヒビール --drop スーパードライ --drop スカイツリー --out prototype/maps/full/tokyo/sumida.json
// 일부러 다르게:
//   강변 산책로(실제 폭 5~10m로 추정)를 강 쪽으로 메워 넓힌 둔치로 만듦. 물은 전장 북쪽(z -64)과 동쪽(x 70) 밖에만 있음
//   스카이트리: 실제 약 1.17km, 오른쪽 29도 → 약 650m, 오른쪽 7도로 옮기고 0.285배(보이는 크기는 실제의 약 0.5배). 꼭대기까지 한 화면에. 전망대 두 층의 폭만 1.22배(작게 보여 그릇 모양이 묻혀서)
//   아즈마바시: 길이 150·폭 20·세 칸은 그대로, 방향을 약 9도 돌리고 상판을 6.2m → 7.4m로 높임. 도부선 철교: 길이 166은 그대로, 약 0.6배 거리로 당김
//   금색 조형물 건물과 맥주잔 모양 건물은 상징물이라 뺌. 탑을 가리는 강 건너 아파트는 낮춤
//   배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/sumida.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, Q, LICENSE, OFF } from './kit.js';
import { tokyoBuilders, toCovers, toCity, midOf } from './akiba.js';
const V = import.meta.url;
const NAMES = ['川風茶屋', '舟宿かもめ', '夜明け食堂', '渡し場', '七つ釘工務', '釣具とんぼ', '甘味しずく', '傘なおし'];
const BLD = [[-40, 20, 5, 4, 1, 3, 0], [37, -35, 5, 4, 1, 1, 1], [28, 36, 5, 4, 2, 4, 1], [-46, -38, 4, 4, 2, 2, 0]];
const JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6], TRN = [20, 3.7, 2.9], BOAT = [14, 3.4, 3.8];
const OBJ = [
  ['tcar', '떨어진 막차 전철', -4, -18, .32, TRN, 9999, 1, false], ['tcar', '떨어진 막차 전철', 8, 12, -.5, TRN, 9999, 1, false], ['yakata', '밀려 올라온 놀잇배', -30, 46, .25, BOAT, 200, .85], ['yakata', '밀려 올라온 놀잇배', 51, -3, Q - .1, BOAT, 200, .85],
  ['container', '점령군 컨테이너', -20, -48, .1, BOX, 300, 1], ['container', '점령군 컨테이너', 62.7, 25, Q, BOX, 300, 1],
  // 옆과 뒤가 막힌 자리 둘
  ['jersey', '콘크리트 방호벽', -46.9, 9.4, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -33.1, 9.4, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 30.1, -24.4, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 43.9, -24.4, Q, JER, 80, .3],
  ['jersey', '콘크리트 방호벽', -52, -10, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 0, 48, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -2, -45, -.1, JER, 80, .3],
  ['car', '버려진 승용차', -20, 4, 1.1, CAR, 80, .45], ['crates', '점령군 물자 상자', 8, 34, .2, [4, 1.8, 2], 80, .45], ['crates', '점령군 물자 상자', -63, 40, Q, [4, 1.8, 2], 80, .45],
];
const BLUE = [.07, .2, .6], RED = [.66, .07, .045], DRED = [.4, .045, .035], STONE = [.5, .49, .47], WL = -1.3;

/* 놀잇배(야카타부네): 납작한 나무 배, 붉은 지붕, 처마 밑 등불 */
function boat(G, L, w, y, x, z, ry, k = 1, on = 1, rz = 0) { const c = Math.cos(ry), s = Math.sin(ry), b = (a, h, d, u, yy, v, col, e = {}) => G.box(a, h, d, x + u * c + v * s, y + yy + u * Math.sin(rz), z - u * s + v * c, 'plain', col.map(n => n * k), { ry, rz, ...e }); b(L * .86, .95, w * .9, -.2, .1, 0, [.36, .25, .16]); b(L * .92, .18, w, -.1, 1, 0, [.62, .5, .34]); b(L * .1, .75, w * .5, L * .46, .45, 0, [.36, .25, .16]); b(L * .68, 1.45, w * .78, -.6, 1.15, 0, [.1, .09, .09]); b(L * .74, .22, w * .98, -.6, 2.6, 0, DRED); b(L * .74, .2, w * .55, -.6, 2.8, 0, RED); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const u = -.6 + (i / 8 - .5) * L * .66; b(.12, 1.45, .1, u, 1.15, e * w * .4, [.5, .36, .22]); b(.42, .5, .34, u + .6, 2.05, e * w * .46, on ? [2.2, 1.3, .55] : [.4, .32, .24]); } }
/* 전철 한 량(20 × 2.9 × 3.7): 은빛 차체, 짙은 파랑 띠 */
function trainCar(G, st) { const k = st > 1 ? .5 : 1, S = [.6, .62, .64].map(v => v * k), B = BLUE.map(v => v * k), gl = [.06, .08, .1], b = (w, h, d, x, y, z, c, n = 'plain') => G.box(w, h, d, x, y, z, n, c); for (const x of [-6.6, 6.6]) { b(3.4, .5, 2, x, .1, 0, [.12, .12, .13]); for (const e of [-1, 1]) for (const d of [-1.1, 1.1]) b(.8, .8, .14, x + d, 0, e * .75, [.2, .19, .18]); } b(20, 1.15, 2.9, 0, .62, 0, S); b(20.03, .3, 2.94, 0, 1.3, 0, B); b(19.9, .9, 2.82, 0, 1.75, 0, gl); b(20, .55, 2.9, 0, 2.62, 0, S); b(20.03, .14, 2.94, 0, 2.66, 0, B); b(19.4, .24, 2.3, 0, 3.17, 0, S.map(v => v * .75)); for (const x of [-5, 1, 6]) b(2.2, .35, 1.6, x, 3.4, 0, S.map(v => v * .55)); for (let i = 0; i < 4; i++) for (const e of [-1, 1]) { b(1.35, 1.95, .05, -7.5 + i * 5, .68, e * 1.46, S.map(v => v * .86)); b(.95, .75, .05, -7.5 + i * 5, 1.75, e * 1.49, gl); b(.06, 1.95, .06, -7.5 + i * 5, .68, e * 1.5, gl); for (const u of [-1.6, 1.6]) if (Math.abs(-7.5 + i * 5 + u) < 9.4) b(.3, .9, .05, -7.5 + i * 5 + u, 1.75, e * 1.43, S); } for (const e of [-1, 1]) { b(.05, 1.1, 1.9, e * 10.02, 1.6, 0, gl); b(.05, .22, .4, e * 10.03, .95, .9, [1.6, .3, .15]); b(.05, .22, .4, e * 10.03, .95, -.9, [1.6, .3, .15]); } }

const base = tokyoBuilders(NAMES, { seed: 9, lit: .55 });
const builders = ctx => { const { K, WC, hideAll } = ctx; return { ...base(ctx),
  tcar(g, c, st, rr) { const G = new WC.Geo(); K.blob(g, 0, 0, 22, 5, .55); trainCar(G, st); const T = G.mesh(WC.wallM); T.rotation.x = c.pos[2] < 0 ? -.05 : .07; T.position.y = -.05; g.add(T); const H = new WC.Geo(); for (let i = 0; i < 22; i++) H.chunk(.2 + rr() * .55, (rr() - .5) * 22, .05, (rr() < .5 ? -1 : 1) * (1.5 + rr() * 1.3), rr, [.5, .47, .44]); g.add(H.mesh(WC.wallM)); hideAll(g); },
  yakata(g, c, st, rr) { const G = new WC.Geo(); K.blob(g, 0, 0, 15, 5, .5); if (st === 3) { for (let i = 0; i < 22; i++) G.box(1 + rr() * 2.4, .12, .4 + rr(), (rr() - .5) * 12, .1 + rr() * .6, (rr() - .5) * 3.4, 'plain', i % 3 ? [.3, .21, .14] : DRED, { ry: rr() * 3, rz: (rr() - .5) * .7 }); } else boat(G, 14, 3.8, .05, 0, 0, 0, st > 1 ? .45 : 1, st < 1, .02); g.add(G.mesh(WC.wallM)); } }; };

async function build(ctx) {
  const { THREE, K, groups } = ctx, D = await (await fetch(new URL('./sumida.json', V))).json(), P = makePlaceKit(ctx, { seed: 707, look: [.86, .76, .78], gnd: [.6, .55, .56], war: .12, dmg: .35, lit: .09, leafK: .85, sun: [.4, -.6], warm: [[-28, -2, 16, .35], [30, 14, 14, .3]] }), J = makeTokyoKit(ctx, P), { X, L, q } = P, C = THREE.Color, HZ = 0xcab0b0;
  /* ── 지도 건물 ── */
  // 서쪽 강가 줄: 넓힌 둔치와 겹치는 것은 빼고, 둑 뒤로 큰 건물이 보이게 세움
  P.towers(D.near.map((b, i) => { const [x, z] = midOf(b.p); let h = b.h; if (x > 60 && z < -120) h = Math.min(h, Math.abs(x / -z - .13) < .09 ? 15 : 46); if (x < -66 && x > -120 && z > -90 && h < 18) h = 17 + (i * 7) % 16; return { ...b, h, k: b.k === 'brick' ? 'punch' : b.k, c: [[.95, .92, .9], [.86, .86, .92], [1, .95, .88]][i % 3] }; }), { skip: (x, z) => (x > -72 && x < 235 + z * .48 && z > -130) || (z <= -130 && x > -78 + (z + 70) * .48 && x < 100 + (z + 139) * .48) || (z > 66 && x > -100 && x < 200) }); await ctx.br();

  /* ── 땅과 물: 싸움터는 넓힌 둔치 하나, 북쪽과 동쪽이 강 ── */
  { const w = P.water({ x0: -700, x1: 700, z0: -1100, z1: 240, y: WL, deep: 0x26344a, mid: 0x3f4d64, sky: 0xa8929c, sun: [.3, .1, -1], glint: 0xffd0a0, glintK: .5 }); for (const [a, b] of [['(a-.5)*.5*', '(a-.5)*.2*'], ['(b-.5)*.6*', '(b-.5)*.24*'], ['.12+fr*.85', '.08+fr*.62'], ['.9+.2*smoothstep', '.95+.1*smoothstep']]) w.material.fragmentShader = w.material.fragmentShader.replace(a, b); }
  const west = [[-70, -64], [-95, -116], [-140, -210], [-230, -400], [-340, -630], [-420, -1000]], east = [[230, 240], [205, 90], [88, -146], [-32, -400], [-140, -630], [-200, -1000]];
  P.pad('asphalt', [...west, [-1100, -1000], [-1100, 240], [-70, 240]], { y: P.Y - .03, name: 'far', col: .9 }); P.pad('asphalt', [...east, [1100, -1000], [1100, 240]], { y: P.Y - .03, name: 'far', col: .9 });
  P.floor('paver', -70, 70, -64, 130, { col: [.98, .94, .92], name: 'side', step: 5 });
  // 물가: 콘크리트 옹벽과 화강석 갓돌, 난간
  const quay = (a, b, rail, wall = 2.4) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; X.box(l + .5, 1.9, .8, m[0], WL - .5, m[1], 'conc', [.46, .43, .42], { ry }); X.box(l + .6, .3, 1.3, m[0], -.02, m[1], 'conc', [.62, .58, .55], { ry }); if (wall && !rail) X.box(l + .4, wall, 1, m[0], 0, m[1], 'conc', [.5, .47, .46], { ry }); if (rail) { const n = Math.round(l / 2); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (q() < .13) continue; X.box(.09, 1.15, .09, x, .2, z, 'plain', [.36, .38, .42], { ry }); for (const y of [.55, .9, 1.28]) X.box(l / n + .04, .07, .07, x, y, z, 'plain', [.42, .45, .5], { ry }); } } };
  quay([-70, -64], [70, -64], 1); quay([70, -64], [70, 130], 1); for (const S of [west, east]) for (let i = 0; i < 4; i++) quay(S[i], S[i + 1], 0);
  // 산책로의 붉은 띠와 회색 이음줄
  for (const [x0, z0, x1, z1] of [[-66, -57, 66, -55.4], [61.6, -55, 63.2, 74], [-66, 28, 61, 29.6], [-66, -8, 61, -6.8], [-66, 58, 61, 59.2]]) P.pad('paver', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { name: 'side', col: [.95, .5, .42], y: P.Y + .016 }); for (let x = -60; x < 62; x += 10) P.pad('concrete', [[x, -55], [x + .5, -55], [x + .5, 74], [x, 74]], { col: [.7, .68, .68], y: P.Y + .012 });

  /* ── 서쪽 둑: 높이 3.4m 콘크리트 벽, 붉은 난간, 벚나무 ── */
  for (let z = -62; z < 112; z += 4) { if (z > -8 && z < 4) continue; X.box(1.1, 3.4, 4.02, -67.2, 0, z, 'conc', [.56, .52, .5]); X.box(1.5, .24, 4.04, -67.2, 3.4, z, 'conc', [.66, .62, .58]); X.box(.4, 3.2, .4, -66.5, 0, z + 2, 'conc', [.6, .56, .53]); for (const o of [-1, 1]) X.box(.08, 1.1, .08, -67.2, 3.6, z + o, 'plain', DRED); X.box(.1, .1, 4, -67.2, 4.65, z, 'plain', RED); X.box(.07, .07, 4, -67.2, 4.15, z, 'plain', RED); }
  P.heap(-66, -2, 7, 12, 2.4); for (const [x, z, h] of [[-72, -50, 8.5], [-72, -28, 8], [-73, 14, 9], [-72, 36, 8], [-73, 58, 9], [-104, -120, 9], [-122, -156, 9], [-138, -188, 9], [-160, -236, 9]]) P.tree(x, z, h, { leaf: 'cherry', n: 260, bare: .25, y: .1 });
  for (const [x, z] of [[-59, 52], [58, 48], [-56, -52]]) P.tree(x, z, 6.5, { leaf: 'cherry', n: 200, bare: .3 });

  /* ── 붉은 아즈마바시: 상판 아래로 낮은 강철 아치 세 칸, 화강석 교각, 붉은 난간과 등 ── */
  { const A = [-72, -76], a = .24, LN = 150, cs = Math.cos(a), sn = Math.sin(a), ZD = 7.4, at = (s, o) => [A[0] + s * cs + o * sn, A[1] - s * sn + o * cs], b = (l, h, w, s, y, o, col, n = 'plain', e = {}) => { const [x, z] = at(s, o); X.box(l, h, w, x, y, z, n, col, { ry: a, ...e }); };
    b(LN + 90, .7, 20, 75, ZD - .7, 0, DRED, 'conc', { under: 1 }); b(LN + 90, .06, 14, 75, ZD, 0, [.2, .2, .22]); for (const o of [-8.5, 8.5]) b(LN + 90, .22, 3, 75, ZD, o, STONE, 'conc');
    for (const o of [-10.1, 10.1]) { b(LN + 2, 1.15, .4, 75, ZD - .95, o, RED); b(LN + 2, .2, .2, 75, ZD + 1.25, o, RED); b(LN + 2, .14, .14, 75, ZD + .35, o, RED); for (let s = 0; s < LN; s += 1.2) b(.13, 1, .13, s, ZD + .28, o, RED); }
    for (const [s0, s1] of [[2.5, 48], [52, 98], [102, 147.5]]) { const N = 18, m = (s0 + s1) / 2, r = (s1 - s0) / 2, y = s => WL + 1 + (ZD - 2.2 - WL - 1) * (1 - ((s - m) / r) ** 2); for (const o of [9.7, 3.2, -3.2, -9.7]) for (let i = 0; i < N; i++) { const u = s0 + (s1 - s0) * i / N, v = s0 + (s1 - s0) * (i + 1) / N, yu = y(u), yv = y(v), rz = Math.atan2(yv - yu, v - u), c = o > 9 ? RED : DRED; b(Math.hypot(v - u, yv - yu) + .15, 1.35, .6, (u + v) / 2, (yu + yv) / 2 - .6, o, c, 'plain', { rz, under: 1 }); if (Math.abs(o) > 9 && i % 1 === 0 && ZD - .9 - yu > .9) b(.3, ZD - .9 - yu, .34, u, yu + .5, o, RED); } }
    for (const s of [0, 50, 100, 150]) { const w = s % 150 ? 3.2 : 5; b(w, ZD - WL + .2, 21.6, s, WL - .4, 0, STONE, 'conc'); b(w + 1, 1.4, 23, s, WL - .4, 0, STONE.map(v => v * .8), 'conc'); for (const o of [-10.6, 10.6]) { b(1.7, 2.1, 1.4, s, ZD - .1, o, [.62, .6, .56], 'conc'); b(.22, 3.4, .22, s, ZD + 2, o, DRED); b(2, .12, .12, s, ZD + 5, o, DRED); for (const k of [-.8, .8]) { const [x, z] = at(s + k, o); L.box(.6, .8, .6, x, ZD + 5.1, z, 'plain', [1.5, 1.05, .6], { ry: a }); } } }
    for (const s of [25, 75, 125]) { const [x, z] = at(s, 9); P.lamp(x, z, { side: 1, on: 0, h: ZD + 7 }); } for (const [s, o, r] of [[34, 3, .1], [78, -4, 3.2], [118, 3, 0]]) { const [x, z] = at(s, o), g = [.3, .3, .34]; b(4.4, .7, 1.7, s, ZD + .35, o, g); b(2.6, .65, 1.5, s - .2, ZD + 1.05, o, [.08, .1, .13]); } }

  /* ── 강을 건너는 흰 트러스 철교(도부선)와 멈춘 전철 ── */
  { const PT = [[-420, -120], [-130, -196], [29, -247], [280, -300]], ZR = 10.6, p = J.path(PT), s0 = Math.hypot(290, 76), LN = 166; J.viaduct(PT, { w: 9.5, y: ZR, rail: 2, pier: 18, col: [.56, .54, .55], cut: [[s0, s0 + LN]], y0: WL }); const wh = [.62, .67, .76], hump = x => Math.exp(-(((x - LN * .31) / 17) ** 2)) + Math.exp(-(((x - LN * .69) / 17) ** 2)), top = x => ZR + 1.8 + 3 * hump(x), bot = x => ZR - 1.8 - 2.2 * hump(x), at = (s, o) => { const [x, z, r] = p.at(s0 + s); return [x + o * Math.sin(r), z + o * Math.cos(r), r]; }, T = (s, y, s2, y2, o, r) => { const a = at(s, o), b = at(s2, o); P.tube([[a[0], y, a[1]], [b[0], y2, b[1]]], r, wh, 4); }, N = 30, d = LN / N;
    for (const o of [-5.2, 5.2]) for (let i = 0; i < N; i++) { const s = i * d; T(s, top(s), s + d, top(s + d), o, .42); T(s, bot(s), s + d, bot(s + d), o, .42); T(s, bot(s), s + d / 2, top(s + d / 2), o, .24); T(s + d / 2, top(s + d / 2), s + d, bot(s + d), o, .24); }
    { const [x, z, r] = at(LN / 2, 0); X.box(LN, .6, 9.6, x, ZR - .7, z, 'conc', wh, { ry: r, under: 1 }); } for (const f of [.31, .69]) { const [x, z, r] = at(LN * f, 0); X.box(3.4, bot(LN * f) - WL + .3, 12.5, x, WL - .5, z, 'conc', STONE, { ry: r }); }
    J.train(p, s0 + 14, 6, { y: ZR, off: 2.4, col: BLUE }); for (let i = 0; i < 6; i++) { const [x, z, r] = at(14 + i * 20.6 + 10, 2.4 + 1.52); L.box(18.6, .8, .05, x, ZR + 2.1, z, 'plain', [1.05, .86, .58], { ry: r }); } }
  // 강 건너 물가를 따라가는 옅은 회색 고속도로 고가
  J.viaduct([[238, 120], [104, -146], [-14, -400], [-125, -640]], { w: 17, y: 12.5, pier: 30, noise: 1.6, pw: 2.2, col: [.58, .56, .58], step: 12 });

  /* ── 스카이트리: 밑면 정삼각형 → 320m부터 원, 푸른 기 도는 흰 강관 그물, 위로 벌어진 그릇 모양 전망대 350·450m ── */
  { const M = { P: [], C: [], I: [] }, k = .285, tx = 82, tz = -650, a0 = .5, haze = new C(HZ), W = [.62, .77, .95], GR = [.3, .41, .56], DK = [.36, .45, .58], WIN = [1.5, 1.2, .85], sun = [.75, .35, .55], fz = h => .5 * Math.exp(-h / 130) + .06;
    const tube = (a, b, ra, rb, n, col, glow) => { const d = b.map((v, i) => v - a[i]), l = Math.hypot(...d) || 1, u = d.map(v => v / l), t = Math.abs(u[1]) > .9 ? [1, 0, 0] : [0, 1, 0], cr = (p, r) => [p[1] * r[2] - p[2] * r[1], p[2] * r[0] - p[0] * r[2], p[0] * r[1] - p[1] * r[0]], e0 = cr(u, t), el = Math.hypot(...e0), e = e0.map(v => v / el), f = cr(u, e), o = M.P.length / 3, c = new C(); for (let i = 0; i <= n; i++) { const g = i / n * 6.2832, nn = e.map((v, m) => v * Math.cos(g) + f[m] * Math.sin(g)), li = glow ? 1 : .74 + .34 * Math.max(-.4, nn[0] * sun[0] + nn[1] * sun[1] + nn[2] * sun[2]); for (const [p, r] of [[a, ra], [b, rb]]) { M.P.push(tx + (p[0] + nn[0] * r) * k, p[1] * k, tz + (p[2] + nn[2] * r) * k); c.setRGB(...col.map(v => v * li)).lerp(haze, fz(p[1])); M.C.push(c.r, c.g, c.b); } if (i < n) { const j = o + i * 2; M.I.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); } } };
    const sec = (h, n = 12) => Array.from({ length: n }, (_, i) => { const th = i / n * 6.2832; let r; if (h > 320) r = 13.8 - 4.4 * Math.min(1, (h - 320) / 180); else { const v = 1 - h / 320, rm = 13.8 + 7 * v - v * (1 - v), rc = 13.8 + 26 * v ** 1.45, ph = (th + Math.PI / 3) % (2 * Math.PI / 3) - Math.PI / 3; r = rm + (rc - rm) * (1 / Math.cos(Math.PI / 3 - Math.abs(ph)) - 1); } return [r * Math.cos(a0 + th), h, r * Math.sin(a0 + th)]; });
    const lattice = (h0, h1, n, th) => { let pr = sec(h0); for (let j = 1; j <= n; j++) { const c = sec(h0 + (h1 - h0) * j / n); for (let i = 0; i < 12; i++) { const m = (i + 1) % 12, leg = i % 4 === 0; tube(pr[i], c[i], th * (leg ? 1.9 : 1), th * (leg ? 1.8 : 1), 4, W); tube(c[i], c[m], th * .55, th * .55, 3, W); (i + j) % 2 ? tube(pr[i], c[m], th * .7, th * .7, 3, W) : tube(pr[m], c[i], th * .7, th * .7, 3, W); } pr = c; } };
    tube([0, 0, 0], [0, 340, 0], 11, 9.5, 12, GR); tube([0, 340, 0], [0, 497, 0], 9.5, 7, 12, GR); lattice(0, 340, 20, 1.15); lattice(374, 446, 5, .9); lattice(458, 497, 3, .85);
    const wide = l => l.map(([h, r, c]) => [h, r > 13 ? r * 1.22 : r, c]), disc = l => { for (let i = 0; i < l.length - 1; i++) tube([0, l[i][0], 0], [0, l[i + 1][0], 0], l[i][1], l[i + 1][1], 24, l[i][2], l[i][2] === WIN); };
    disc(wide([[334, 13, DK], [340, 19, WIN], [344, 21.5, W], [348, 23.5, WIN], [352, 25, W], [355, 26.5, WIN], [359, 28, W], [365, 28.5, W], [365.2, 21, DK], [373, 20, DK], [374, 1, DK]])); disc(wide([[439, 9.5, DK], [445, 15, WIN], [449, 17, W], [452, 18.5, WIN], [455, 19, W], [458, 19, W], [458.2, 1, W]]));
    disc([[495, 10.4, DK], [501, 10.4, W], [501.1, 4.2, W], [545, 4, W], [545.1, 4.8, W], [608, 4.8, W], [608.1, 3.8, W], [622, 3.6, W], [622.1, 2.6, W], [634, 2.2, W], [634.1, .1, W]]); for (let h = 508; h < 606; h += 14) tube([0, h, 0], [0, h + 2.4, 0], 5.8, 5.8, 10, DK); tube([0, 634, 0], [0, 639, 0], 2.6, 2.6, 6, [2.4, .3, .2], 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(M.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(M.C, 3)); g.setIndex(M.I); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide })); m.name = 'skytree'; m.material.userData.wet = 1; m.frustumCulled = false; m.userData.keep = true; groups.buildings.add(m); }

  /* ── 배, 소품, 침공 흔적 ── */
  boat(X, 18, 4.4, WL, 84, -44, -1.2); boat(X, 18, 4.4, WL, 96, 14, -1.45); boat(X, 16, 4, WL, 22, -72.5, .06); boat(X, 15, 4, WL - .5, -18, -128, .7, .5, 0, .14);
  for (const [x, z, s, on] of [[-24, -58, 1, 1], [24, -58, 1, 1], [60, -20, -1, 1], [60, 40, -1, 1], [-62, 12, 1, 1], [-62, -30, 1, 0], [6, -30, 1, 0]]) P.lamp(x, z, { side: s, on, h: 6.5 });
  for (const [x, z, r] of [[-20, 30, 0], [-10, 30.6, 0], [40, 6, 0], [-50, -20, Q], [20, -54, 0], [-6, -54, 0]]) P.bench(x, z, r); for (const [x, z, r, c] of [[-65.6, 30, Q, 0], [-65.6, 31.2, Q, 1]]) J.vend(x, z, r, [[.62, .1, .1], [.12, .22, .55]][c]); P.roadSign(-52, -56.5, 0, ['吾妻橋 ↑', '隅田川テラス'], { w: 4.4, h: 1.7, y: 3 });
  for (const [x, z, r] of [[-18, -34, 3], [20, -6, 3.4], [-12, 22, 2.6], [46, 12, 2.6], [-50, 2, 2.4]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[60, -46, 7, 8, 1.7], [-60, 60, 9, 7, 1.8], [56, 58, 9, 6, 1.6]]) P.heap(x, z, w, d, h); P.debris(60, 57, 260, .9);
  P.wreck(-28, -2, 1.2, 0); P.wreck(54, 44, .4, 1); P.fire(-28, 1, -2, 1.9); P.fire(33, 1.1, 15, 1.2); P.smoke(-28, 3, -2, 1.6, 26, 8); P.smoke(-150, 24, -130, 15, 130, 11); P.smoke(230, 20, -360, 18, 120, 9);
  // 물 위에 낮게 깔린 새벽 안개 띠
  { const t = K.canvasTex(256, 64, g => { g.clearRect(0, 0, 256, 64); const r = K.rnd(12); for (let i = 0; i < 60; i++) { const x = 30 + r() * 196, y = 24 + r() * 22, s = 12 + r() * 20, d = g.createRadialGradient(x, y, 0, x, y, s); d.addColorStop(0, 'rgba(255,255,255,.12)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(x - s, y - s, s * 2, s * 2); } }, { linear: true }), mt = new THREE.MeshBasicMaterial({ map: t, color: 0xead2c8, transparent: true, opacity: .75, depthWrite: false, fog: false }), S = []; for (const [x, z, w, h, y] of [[40, -128, 240, 13, 3], [-60, -165, 260, 16, 4], [30, -300, 420, 30, 8], [150, -560, 620, 60, 14], [-200, -420, 460, 40, 10]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); m.position.set(x, y, z); m.name = 'mist'; m.renderOrder = 2; m.userData.keep = m.userData.noMirror = true; groups.detail.add(m); S.push([m, x]); } ctx.tick(t => S.forEach(([m, x], i) => { m.position.x = x + Math.sin(t * .05 + i * 2) * 14; })); }
  J.finish(); await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city: toCity(BLD, 83), tower: [], lamps: [], spawn: { A: [-12, 40], B: [14, -36] } }, sides: [], covers: toCovers(OBJ), cam: { el: [10, 13], lift: [.28, .34] },
  weather: { sky: { top: 0x6d7a9c, mid: 0xb3a0b4, horizon: 0xf2c4a4, ground: 0x6a6468, sunDir: [.5, .06, -1], sunColor: 0xffd0a0, sunSize: 420, sunGlow: .8, stars: 0, clouds: .55, cloudColor: 0xdcb4a8 },
    env: { background: HZ0(), fog: { color: HZ0(), near: 55, far: 800, backdropFar: 800 }, lighting: { key: { c: 0xffffff, i: 1, dir: [6, 9, 7] }, fill: { c: 0xffffff, i: 1, dir: [-4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  mood: { light: { key: [1.3, 1.02, .86], fill: [.95, .8, 1.05], amb: [1, .95, 1.2] }, sun: [8, 7, 4], glow: .5, refl: .25 },
  off: OFF, wetFloor: { holes: [], w: 128, d: 120, x: 0, z: 0 }, license: LICENSE, builders, build,
};
function HZ0() { return 0xcab0b0; }
