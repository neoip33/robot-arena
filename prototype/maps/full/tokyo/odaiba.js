// 도쿄 1번 칸 "빈 바닷가" 전장: 오다이바 해변(맑은 아침). 칸 조건은 docs/stages/0-cells.md 6장, 치수표는 docs/TOKYO-FULL.md
// 자리: 전장 가운데 = 동경 139.77073, 북위 35.62674. 화면 북쪽(-z) = 실제 북북서(레인보우 브리지를 보는 방향, 지도를 시계 방향으로 31도 돌림)
//   다시 굽기: place-data.py --lon 139.77073 --lat 35.62674 --rot 31 을 두 번. 먼 도심(--r 6000 --south -900)은 크게 보이는 260채만 남겨 far 로, 가까운 것(--r 700 --south 400)은 싸움터에서 120m 밖만 near 로
// 고증(실측 = 자료, 추정 = 비례로 잡음): 레인보우 브리지 주탑 126m, 가운데 경간 570m, 옆 경간 114m, 상판 아래 52m, 2층 트러스(실측). 상판 폭 29m, 두 층 사이 8.5m, 주탑 기둥 굵기(추정). 도쿄타워 333m(실측)
//   일부러 다르게: 다리를 1.25km → 약 430m로 당기고 0.62배로 줄임(보이는 크기 약 1.8배), 실제로는 52도 비스듬한 것을 17도로 펴서 가로로 다 보이게. 도쿄타워는 다리 가운데 경간 사이로 옮기고 보이는 크기 약 1.6배
//   도심은 거리를 줄여 당기고(place-kit pull) 높이를 1.25배로. 포대 섬은 다리 앞 왼쪽에 하나만. 바닷가의 끊어진 보도교와 나무 데크, 작은 건물은 지어낸 것. 모래사장은 물가에서 안쪽으로 실제보다 넓음
//   특정 방송국 건물과 거대 로봇상은 넣지 않음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/odaiba.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, Q, LICENSE, OFF } from './kit.js';
import station from '../../seoul-real/place-station.js';
const V = import.meta.url;
// 부서지는 낮은 건물: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상]. 바닷가 매점, 탈의실, 휴게소
const BLD = [[-56, 30, 5, 4, 1, 3, 0], [56, 16, 5, 4, 1, 4, 1], [16, 55.2, 5, 3, 2, 0, 1], [-57.6, -18, 4, 4, 1, 1, 1]];
const JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6], BR = .3;
const OBJ = [
  ['fbridge', '끊어진 보도교', 33, -33, BR, [18, 6.8, 4.4], 9999, .9, false], ['fbridge', '끊어진 보도교', 66, -43.2, BR, [18, 6.8, 4.4], 9999, .9, false], ['fslab', '떨어진 보도교 상판', 11, -25.5, BR, [11, 4, 4.6], 9999, .8, false],
  ['waterbus', '떠밀려 온 유람선', -19, -44, .22, [19, 5.2, 5.4], 420, .9],
  ['container', '점령군 컨테이너', -26, 6, .35, BOX, 300, 1], ['container', '점령군 컨테이너', 36, 0, 1.2, BOX, 300, 1], ['container', '점령군 컨테이너', -6, 42, .1, BOX, 300, 1],
  ['sandwall', '모래주머니 둑', 7, 5, .15, [9, 2.4, 2.6], 160, .6], ['sandwall', '모래주머니 둑', -43, -38, 1.2, [9, 2.4, 2.6], 160, .6], ['sandwall', '모래주머니 둑', 33, 32, -.2, [9, 2.4, 2.6], 160, .6], ['sandwall', '모래주머니 둑', -28, 28, .2, [9, 2.4, 2.6], 160, .6],
  // 앞이 트이고 옆과 뒤가 막힌 자리: 매점 북쪽과 탈의실 북쪽 벽에 방호벽 날개
  ...[[-62.9, 19.4], [-49.1, 19.4], [62.9, 5.4], [49.1, 5.4]].map(([x, z]) => ['jersey', '콘크리트 방호벽', x, z, Q, JER, 80, .3]),
  ['jersey', '콘크리트 방호벽', -11, -14, .2, JER, 80, .3], ['jersey', '콘크리트 방호벽', 44, 46, Q, JER, 80, .3],
  ['car', '불탄 승용차', -40, -6, .5, CAR, 80, .45], ['car', '버려진 승용차', 48, -20, -.2, CAR, 80, .45], ['car', '버려진 승용차', 12, 26, 1.1, CAR, 80, .45], ['crates', '점령군 물자 상자', -38, 50, .2, [4, 1.8, 2], 80, .45], ['crates', '점령군 물자 상자', 8, -50, .1, [4, 1.8, 2], 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 21 + i * 7, hurt }]);
const WH = [.86, .87, .86], GR = [.5, .52, .54], CONC = [.58, .57, .54], RUST = [.42, .24, .15];

function builders(ctx) { const { K, WC } = ctx, add = (g, G) => g.add(G.mesh(WC.wallM)); return { ...station.builders(ctx),
  // 보도교 한 칸: 기둥 둘 위에 흰 상판, 난간. 양 끝이 끊김
  fbridge(g, c, st, rr) { const G = new WC.Geo(), [w, h, d] = c.size, y = h - 1.6; K.blob(g, 0, 0, w, d + 2, .4); for (const x of [-w * .32, w * .32]) { G.box(1.5, y - .8, 1.7, x, 0, 0, 'conc', CONC); G.box(1.8, .7, 3.6, x, y - 1.1, 0, 'conc', CONC); G.box(2.4, .4, 2.6, x, 0, 0, 'conc', CONC.map(v => v * .8)); } G.box(w, .4, d - .2, 0, y, 0, 'plain', WH, { under: 1 }); G.box(w - .6, .6, 2, 0, y - .5, 0, 'plain', GR, { under: 1 });
    for (const s of [-1, 1]) { for (const e of [.5, 1.15]) G.box(w - .4, .08, .08, 0, y + .4 + e - .1, s * (d / 2 - .2), 'plain', WH); for (let i = 0; i <= 30; i++) if (rr() < .93) G.box(.06, 1.15, .06, -w / 2 + .3 + i * (w - .6) / 30, y + .4, s * (d / 2 - .2), 'plain', WH); }
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) G.box(.06, .8 + rr(), .06, s * (w / 2 + .2), y - .4 - rr() * .4, (rr() - .5) * (d - .6), 'plain', RUST, { rz: s * (.8 + rr() * .9) }); for (let i = 0; i < 12; i++) G.chunk(.2 + rr() * .5, (rr() - .5) * w, 0, (rr() - .5) * 6, rr, CONC); add(g, G); },
  // 한쪽 끝이 땅에 박힌 상판과 잔해
  fslab(g, c, st, rr) { const G = new WC.Geo(), t = .3; K.blob(g, 0, 0, 13, 7, .45); G.box(11, .4, 4.2, 0, 1.6, 0, 'plain', WH, { rz: t, under: 1, back: 1 }); G.box(10.4, .6, 2, .15, 1.05, 0, 'plain', GR, { rz: t, under: 1, back: 1 }); for (const s of [-1, 1]) G.box(10, .08, .08, -.3, 2.8, s * 2, 'plain', WH, { rz: t }); WC.heap(G, 3.6, 0, 6, 5, 2.2, rr, 16, CONC.map(v => v * 1.4)); WC.heap(G, -3.4, 1, 5, 4, .9, rr, 8, CONC.map(v => v * 1.4)); add(g, G); },
  // 유람선: 흰 선체에 파란 띠, 검은 유리 선실. 모래 위에 기울어 얹힘
  waterbus(g, c, st, rr) { const G = new WC.Geo(), k = st > 1 ? .5 : 1, W = WH.map(v => v * k), N = [.1, .26, .56].map(v => v * k); K.blob(g, 0, 0, 21, 8, .5); if (st === 3) { WC.heap(G, 0, 0, 17, 5, 1.6, rr, 16); for (let i = 0; i < 16; i++) G.box(1.4 + rr() * 3, .12, .6 + rr() * 1.4, (rr() - .5) * 15, .5 + rr(), (rr() - .5) * 4, 'plain', i % 3 ? W : N, { ry: rr() * 3, rz: (rr() - .5) * .9 }); return add(g, G); }
    const S = [[-9.2, 2.1], [-7, 2.6], [4, 2.6], [7.4, 1.6], [9.6, .08]]; for (let i = 0; i < 4; i++) { const [x0, w0] = S[i], [x1, w1] = S[i + 1]; for (const s of [-1, 1]) for (const [y0, y1, a, b, col] of [[0, 1, .7, .92, N], [1, 1.9, .92, 1, W], [1.9, 2.15, 1, 1.02, N]]) { const q = [[x0, y0, s * w0 * a], [x1, y0, s * w1 * a], [x1, y1, s * w1 * b], [x0, y1, s * w0 * b]]; G.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), 'plain', [0, 0, 1, 1], col); } G.quad([x0, 2.1, w0], [x1, 2.1, w1], [x1, 2.1, -w1], [x0, 2.1, -w0], 'plain', [0, 0, 1, 1], W.map(v => v * .8)); }
    G.box(.15, 2, 4.4, -9.2, .1, 0, 'plain', W); G.box(12.6, 1.7, 4.2, -1.8, 2.1, 0, 'plain', [.07, .1, .14]); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) G.box(.16, 1.7, .08, -7.9 + i * 1.36, 2.1, s * 2.12, 'plain', W); G.box(13.4, .28, 4.7, -1.8, 3.8, 0, 'plain', W); G.box(2.6, 1, 2.6, 2, 4.08, 0, 'plain', W); G.box(2.65, .5, 2.4, 2.05, 4.4, 0, 'plain', [.07, .1, .14]); for (const s of [-1, 1]) G.box(12.8, .07, .07, -1.8, 4.6, s * 2.2, 'plain', W); const m = G.mesh(WC.wallM); m.rotation.x = -.09; m.rotation.z = .03; g.add(m); WC.heap && (() => { const H = new WC.Geo(); WC.heap(H, -3, 2.8, 12, 2.6, .7, rr, 0, [1.5, 1.32, 1.02]); add(g, H); })(); },
  // 모래주머니를 쌓은 둑
  sandwall(g, c, st, rr) { const G = new WC.Geo(), [w, h, d] = c.size, n = [5, 4, 3, 1][st], bag = [.72, .62, .46]; K.blob(g, 0, 0, w + 1.4, d + 1.4, .4); for (let r = 0; r < n; r++) for (const s of [-1, 0, 1]) { const m = Math.floor((w - r * .5) / 1.02); for (let i = 0; i < m; i++) { if (rr() < .04 + st * .08) continue; const k = .85 + rr() * .3; G.box(1, .46, .78, (i - (m - 1) / 2) * 1.02 + (rr() - .5) * .1, r * .46, s * (d / 2 - .4 - r * .13), 'pn' + (i % 3), bag.map(v => v * k), { ry: (rr() - .5) * .16 }); } } for (let i = 0; i < 8 + st * 6; i++) G.box(.9, .34, .6, (rr() - .5) * (w + 2), 0, (rr() > .5 ? 1 : -1) * (d / 2 + rr()), 'pn1', bag, { ry: rr() * 3 }); add(g, G); } }; }

async function build(ctx) {
  const { THREE } = ctx, D = await (await fetch(new URL('./odaiba.json', V))).json(), P = makePlaceKit(ctx, { seed: 1001, look: [1.02, 1.02, 1.02], gnd: [.8, .78, .74], war: .22, dmg: .25, lit: 0, leafK: .95, sun: [-.7, -.2], warm: [[-40, -6, 7, .3]] }), J = makeTokyoKit(ctx, P), { X, q } = P, mid = p => [0, 1].map(k => p.reduce((a, v) => a + v[k], 0) / p.length);

  /* ── 바다 건너 도심: 실제 윤곽과 높이. 거리를 줄여 당기고 1.25배로 높임 ── */
  const hz = [.75, .82, .87];
  P.towers(D.far.map(b => { const f = P.pull(Math.hypot(...mid(b.p))); return { ...b, h: Math.max(6, b.h * f * 1.25), p: b.p.map(v => [v[0] * f, v[1] * f]), c: b.k === 'glass' ? [.8, .95, 1.1] : [.92, .94, .98] }; }), { doors: false, war: .08 }); P.towers(D.near, { war: .3 }); await ctx.br();
  for (let i = 0; i < 90; i++) { const a = -.98 + i * .0218, r = 800 + q() * 120; X.box(18 + q() * 34, 7 + q() * 16, 14, Math.sin(a) * r, 0, -Math.cos(a) * r, 'plain', hz.map(v => v * (.5 + q() * .16)), { ry: -a }); }

  /* ── 땅과 바다 ── */
  P.floor('sand', -150, 150, -80, 40, { step: 6, col: [1.12, 1.04, .92] }); P.floor('grass', -150, 150, 72, 170, { step: 12, y: P.Y - .01 }); P.floor('paver', -150, 150, 40, 72, { y: P.Y - .005 }); P.floor('grass', -520, 520, -60, 520, { y: P.Y - .08, step: 60, col: .9 });
  const edge = Array.from({ length: 27 }, (_, i) => [40 + 4 * Math.sin(i * .7) + 2 * Math.sin(i * 1.9), i]); P.pad('sand', [...edge.map(([z, i]) => [-150 + i * 300 / 26, z + 3]), [150, 30], [-150, 30]], { y: P.Y + .004, col: [1.12, 1.04, .92] });
  const shoreZ = x => -64 + 1.5 * Math.sin(x * .05 + 1) + .8 * Math.sin(x * .13) - Math.max(0, Math.abs(x) - 60) * (x > 0 ? .05 : .16), SX = Array.from({ length: 71 }, (_, i) => -700 + i * 20), fine = Array.from({ length: 76 }, (_, i) => -150 + i * 4);
  const water = P.water({ x0: -1, x1: 1, z0: -1, z1: 1, deep: 0x1c5470, mid: 0x3f86a0, sky: 0xb4d2de, sun: [-.7, .3, -.7], glint: 0xfff0d0, glintK: .8 }), line = [[-900, shoreZ(-700)], ...SX.filter(x => x < -150).map(x => [x, shoreZ(x)]), ...fine.map(x => [x, shoreZ(x)]), ...SX.filter(x => x > 150).map(x => [x, shoreZ(x)]), [900, shoreZ(700)]];
  water.geometry = new THREE.ShapeGeometry(new THREE.Shape([...line, [900, -900], [-900, -900]].map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-Q); water.position.set(0, P.Y + .06, 0);
  for (let i = 0; i < fine.length - 1; i++) { const a = fine[i], b = fine[i + 1], za = shoreZ(a), zb = shoreZ(b); P.pad('sand', [[a, za - 1], [b, zb - 1], [b, zb + 4.5], [a, za + 4.5]], { y: P.Y + .008, col: [.74, .7, .64] }); for (const [o, w] of [[-.35, .5], [-3.4 - Math.sin(i) * .8, .28], [-8 + Math.sin(i * .6) * 1.6, .22]]) if (q() < (o > -1 ? 1 : .7)) P.markPoly([[a, za + o - w], [b, zb + o - w], [b, zb + o + w * q()], [a, za + o + w * q()]].map(v => v), 0xdfe8ea); }

  /* ── 레인보우 브리지: 흰 주탑 둘, 처진 케이블, 2층 트러스 상판, 콘크리트 닻 구조물 ── */
  const k = .62, RA = -.3, cR = Math.cos(RA), sR = Math.sin(RA), B0 = [-26, -430], at = (s, t = 0) => [B0[0] + s * cR + t * sR, B0[1] - s * sR + t * cR], p3 = (s, t, y) => { const [x, z] = at(s, t); return [x, y, z]; }, W = [.93, .95, .95], G = [.6, .66, .7], CC = [.62, .62, .6], S2 = 285 * k, S3 = 399 * k, ZL = 52 * k, ZU = 61 * k, HW = 14.5 * k, HT = 126 * k;
  const bx = (s, t, y, w, h, d, col, n = 'plain', e = {}) => { const [x, z] = at(s, t); X.box(w, h, d, x, y, z, n, col, { ry: RA, ...e }); };
  const truss = (pts, y0, y1, pier) => { const p = J.path(pts), n = Math.round(p.length / 9), st = p.length / n; for (let i = 0; i < n; i++) { const a = p.at(i * st), b = p.at((i + 1) * st), m = p.at((i + .5) * st), ry = m[2], y = y0 + (y1 - y0) * (i + .5) / n, up = y + ZU - ZL, nx = Math.sin(ry), nz = Math.cos(ry); X.box(st + .1, .7, HW * 2, m[0], y - .4, m[1], 'plain', G, { ry, under: 1 }); X.box(st + .1, .9, HW * 2, m[0], up - .5, m[1], 'plain', G, { ry, under: 1 }); for (const s of [-1, 1]) { const o = s * HW, P3 = (v, h) => [v[0] + nx * o, h, v[1] + nz * o]; X.box(st + .1, 1.7, .6, m[0] + nx * o, up - .6, m[1] + nz * o, 'plain', W, { ry }); X.box(st + .1, 1.4, .6, m[0] + nx * o, y - .8, m[1] + nz * o, 'plain', W, { ry }); X.box(st + .1, .7, .12, m[0] + nx * o, up + .6, m[1] + nz * o, 'plain', W, { ry }); P.tube(i % 2 ? [P3(a, up), P3(b, y)] : [P3(a, y), P3(b, up)], .42, W, 4); }
      if (pier && i % pier === pier >> 1) { for (const s of [-.6, .6]) X.box(2.8, y, 2.8, m[0] + nx * HW * s, 0, m[1] + nz * HW * s, 'conc', CC, { ry }); X.box(3.2, 2, HW * 2, m[0], y - 2.4, m[1], 'conc', CC, { ry }); X.box(8, 1.8, HW * 2.2, m[0], 0, m[1], 'conc', CC.map(v => v * .8), { ry }); } } };
  truss([at(-S3), at(S3)], ZL, ZL); truss([at(S3 + 26), [330, -350], [430, -372], [620, -450]], ZL, ZL * .8, 8); truss([at(-S3 - 26), [-330, -560], [-430, -660], [-520, -780]], ZL, ZL * .5, 8);
  for (const s of [-S2, S2]) { for (const t of [-1, 1]) for (const [y0, y1, w] of [[4, 32, 5.4], [32, 56, 4.8], [56, HT, 4.3]]) bx(s, t * (10.6 - y0 * .014), y0, w, y1 - y0, w * .8, W); for (const y of [HT - 8, ZL - 7.5]) { bx(s, 0, y, 3.2, 4.2, 20, W, 'plain', { under: 1 }); for (const t of [-1, 1]) for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * Q, r = 4.6; bx(s, t * (9 - r * (1 - Math.sin(a)) * .9), y - r * (1 - Math.cos(a)) - .9, 3, 1.4, r * (1 - Math.sin(a)) * 1.6 + .5, W, 'plain', { under: 1 }); } } for (const t of [-1, 1]) bx(s, t * 9.8, HT - .6, 5.4, 1.5, 4.4, W); bx(s, 0, 0, 16, 5, 32, CC); }
  const zc = s => (67 + 55 * (s / S2) ** 2) * k; for (const t of [-1, 1]) { const o = t * HW * 1.02; P.tube(Array.from({ length: 41 }, (_, i) => { const s = -S2 + i / 40 * 2 * S2; return p3(s, o, zc(s)); }), .85, W, 5); for (let s = -S2 + 11; s < S2; s += 11) P.tube([p3(s, o, ZU), p3(s, o, zc(s))], .24, W, 3); for (const e of [-1, 1]) { const y = u => (122 - 58 * u - 18 * u * (1 - u)) * k; P.tube(Array.from({ length: 9 }, (_, i) => p3(e * (S2 + (S3 - S2) * i / 8), o, y(i / 8))), .85, W, 5); for (let i = 1; i < 6; i++) { const u = i / 7; P.tube([p3(e * (S2 + (S3 - S2) * u), o, ZU), p3(e * (S2 + (S3 - S2) * u), o, Math.max(ZU, y(u)))], .24, W, 3); } } }
  for (const e of [-1, 1]) { bx(e * (S3 + 14), 0, 0, 34, ZU - 3, 27, CC.map(v => v * .95)); bx(e * (S3 + 12), 0, ZU - 3, 26, 4, 25, CC); bx(e * (S3 + 14), 0, 0, 40, 4, 34, CC.map(v => v * .75)); } await ctx.br();
  // 다리 사이로 보이는 도쿄타워
  J.tokyoTower(-112, -820, { k: .34, haze: .2, thick: 2 });
  // 옛 포대 섬: 돌로 두른 낮은 섬에 숲. 부서지지 않는 배경
  { const ix = -128, iz = -300, R = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.2832; return [ix + Math.cos(a) * 58, iz + Math.sin(a) * 22]; }); for (let i = 0; i < 24; i++) { const a = R[i], b = R[(i + 1) % 24]; X.box(Math.hypot(b[0] - a[0], b[1] - a[1]) + .6, 2.6, 2, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, 'conc', [.46, .44, .4], { ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); } P.cap(R, 2.4, [.4, .52, .24]); for (let i = 0; i < 34; i++) { const a = q() * 6.28, r = Math.sqrt(q()) * .84; P.tree(ix + Math.cos(a) * 58 * r, iz + Math.sin(a) * 22 * r, 8 + q() * 5, { leaf: 'pine', n: 70, bare: 0, y: 2.3 }); } }

  /* ── 나무 데크 산책로: 모래 위에 낮게 깐 널. 두 군데가 부서짐 ── */
  const dz = x => 15 + 3 * Math.sin(x / 26), holes = [[-12, 4], [27, 3.4]]; for (let x = -118; x < 118; x += .62) { const h = holes.find(([a, r]) => Math.abs(x - a) < r + 1.5); if (h && Math.abs(x - h[0]) < h[1] && q() < .85) continue; const v = .8 + q() * .4, sl = Math.atan(3 / 26 * Math.cos(x / 26)); X.box(.56, .07, 7.4, x, P.Y, dz(x), 'plain', [.46 * v, .33 * v, .22 * v], { ry: -sl + (h ? (q() - .5) * .5 : 0) }); }
  const rail = (x0, x1, o) => { for (let x = x0; x < x1; x += 2) { const z = dz(x) + o; X.box(.1, 1.1, .1, x, P.Y, z, 'plain', W); if (x + 2 < x1) for (const y of [.45, .75, 1.08]) P.tube([[x, P.Y + y, z], [x + 2, P.Y + y, dz(x + 2) + o]], .035, W, 3); } }; for (const o of [-3.8, 3.8]) { rail(-118, -66, o); rail(66, 118, o); }
  for (const h of holes) for (let i = 0; i < 9; i++) X.box(.5, .08, 2 + q() * 3, h[0] + (q() - .5) * 9, P.Y + .06 + q() * .3, dz(h[0]) + (q() - .5) * 12, 'plain', [.36, .26, .17], { ry: q() * 3, rx: (q() - .5) * .3 });
  // 보도교의 나머지: 동쪽 밖으로 이어짐
  { const p = s => [66 + Math.cos(BR) * s, -43.2 - Math.sin(BR) * s]; for (let s = 13; s < 70; s += 8) { const [x, z] = p(s); X.box(8.02, .4, 4.2, x, 5.2, z, 'plain', WH, { ry: BR, under: 1 }); X.box(8.02, .6, 2, x, 4.7, z, 'plain', GR, { ry: BR, under: 1 }); X.box(1.5, 4.8, 1.7, x, 0, z, 'conc', CONC, { ry: BR }); for (const o of [-2, 2]) for (const y of [6, 6.65]) X.box(8, .08, .08, x + Math.sin(BR) * o, y, z + Math.cos(BR) * o, 'plain', WH, { ry: BR }); } }

  /* ── 해변 소품: 파라솔(사람 크기 자), 긴 의자, 나무, 등 ── */
  const PC = [[.8, .12, .1], W, [.1, .3, .7], [.92, .72, .12]]; [[-46, 6], [-30, -20], [-6, -32], [22, 10], [44, -10], [26, -50], [-52, -44], [54, 34], [-14, 20], [-70, -30], [74, -20], [86, 2], [-84, -8]].forEach(([x, z], i) => { const c = PC[i % 4], t = (q() - .5) * .5; P.tube([[x, P.Y, z], [x + t, 2.3, z]], .04, W, 4); for (let a = 0; a < 8; a++) { const e = v => [x + t + Math.cos(v) * 1.5, 1.9, z - Math.sin(v) * 1.5], u = a / 8 * 6.2832, A = e(u), E = e(u + .7854); X.poly([A, E, [x + t, 2.5, z]], 'plain', [[.2, .2], [.5, .2], [.3, .5]], a % 2 ? c : c.map(v => v * .88 + .1)); X.poly([E, A, [x + t, 2.5, z]], 'plain', [[.2, .2], [.5, .2], [.3, .5]], c.map(v => v * .5)); } X.box(1.9, .1, .6, x + 1.8, .3, z + .4, 'plain', W, { ry: .3 }); });
  for (const [x, z, h] of [[-74, 26, 10], [-82, 40, 11], [-70, 52, 9], [-94, 18, 9], [72, 34, 10], [80, 48, 11], [92, 30, 9], [-104, 50, 11], [104, 54, 11], [-50, 72, 11], [-22, 76, 10], [40, 74, 11], [70, 66, 10], [-120, 30, 10], [118, 36, 10]]) P.tree(x, z, h, { leaf: 'pine', n: 210, bare: 0 });
  for (const [x, z, s] of [[-66, 8, 1], [66, 30, -1], [-22, 62, 1], [40, 62, -1], [-96, 6, 1], [98, 10, -1]]) P.lamp(x, z, { side: s, h: 7 }); for (const [x, z, r] of [[-68, 44, Q], [-68, 45.2, Q], [30.6, 59.2, 0]]) J.vend(x, z, r, [[.6, .1, .1], [.12, .2, .5], [.8, .8, .78]][Math.abs(z | 0) % 3], 0); P.bench(-34, 58, 0); P.bench(52, 58, 0); J.sign('wide', 5, -56, 5.1, 36.8, 0, 9, 1.5, { on: 0 });
  P.person(-88, 13, .4); P.person(-86.6, 14, 2);

  /* ── 침공 흔적: 바다에 기운 유람선, 연기, 구덩이 ── */
  { const x = 62, z = -128, b = (w, h, d, a, y, c) => X.box(w, h, d, x + a, y, z, 'plain', c, { rz: .16, rx: .22, ry: 0 }); b(24, 3.4, 6.6, 0, -1.2, W); b(24.2, .5, 6.8, 0, 1.4, [.1, .26, .56]); b(15, 2.4, 5, -3, 2.2, [.08, .11, .15]); b(16, .4, 5.6, -3.2, 4.6, W); }
  for (const [x, z, r] of [[-20, -8, 3.6], [22, 18, 3], [-44, 44, 3], [44, 8, 2.6], [-46, -32, 3], [22, -14, 2.8], [-2, 30, 2.6]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-20, -5, 8, 3, .5], [44, 11, 6, 3, .4], [-44, 47, 7, 3, .5], [70, -32, 9, 6, 1.8], [22, -11, 6, 3, .4]]) P.heap(x, z, w, d, h, 6, [1.5, 1.32, 1.02]); P.debris(62, 56, 110, .9);
  for (const [x, z, r, f] of [[-72, -2, .6, 1], [70, 48, 1.2], [-30, 66, .2]]) P.wreck(x, z, r, f); P.fire(-40, 1.2, -6, 1.8); for (const a of [[-40, 2, -7, 2, 24, 7], [-420, 40, -760, 22, 220, 11], [300, 50, -800, 18, 170, 10], [-640, 40, -560, 20, 160, 9]]) P.smoke(...a);
  J.finish(); await P.finish();
}
const HZ = 0xc2d3dc, L1 = d => ({ c: 0xffffff, i: 1, ...(d && { dir: d }) });
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-26, 48], B: [38, -50] } }, sides: [], covers, cam: { el: [11, 15], lift: [.14, .3] },
  weather: { note: '맑은 아침 바닷가', sky: { top: 0x3f7fb8, mid: 0x8dbad4, horizon: 0xdfe6e2, ground: 0x6a6a64, sunDir: [-.8, .3, -.5], sunColor: 0xffe6bc, sunSize: 600, sunGlow: .7, stars: 0, clouds: .4, cloudColor: 0xf6eee6 }, env: { background: HZ, fog: { color: HZ, near: 260, far: 2600, backdropFar: 2600 }, lighting: { key: L1([-4, 12, 8]), fill: L1([4, 6, -8]), amb: L1() } } },
  off: OFF, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 }, license: LICENSE, builders, build,
};
