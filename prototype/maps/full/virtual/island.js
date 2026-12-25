// 결승 "중앙 정돈 구역" 전장(정식판, 가상 장소): 바다 위 인공섬의 하얀 격자 바닥. 이야기는 docs/stages/6-final.md, 치수 근거는 docs/VIRTUAL-PLACES.md.
// 모든 것이 20m 격자에 맞춰 줄지어 있음(보수가 "정돈"한 집·배·상자). 가운데만 길을 비움. 원점 = 전장 가운데 바닥, 단위 m.
// 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/virtual/island.js 로 통로 폭을 잴 것
import { Q, coverList, makeTools } from './kit.js';
export const SIZE = { deck: [420, 300], above: 10, cell: 10, mast: 9, tower: [44, 96, 30] };   // 섬 한 토막, 물에서 바닥까지, 격자 한 칸, 등 높이, 관리동
const HOUSE = [9.6, 7.2, 7.4], HULL = [15, 5.4, 4.6], MOD = [12.2, 5.2, 2.5], PYL = [5, 13, 5], MAST = [1.6, 9, 1.6];
const OBJ = [
  ['house', '지워진 집', -20, -20, 0, HOUSE, 380, 1], ['house', '지워진 집', 20, 20, 0, HOUSE, 380, 1], ['house', '지워진 집', -50, -30, 0, HOUSE, 380, 1], ['house', '지워진 집', 50, 30, 0, HOUSE, 380, 1],
  ['hull', '정돈된 어선', 0, -40, 0, HULL, 260, .85], ['hull', '정돈된 어선', 0, 40, 0, HULL, 260, .85], ['hull', '정돈된 어선', -30, 6, Q, HULL, 260, .85], ['hull', '정돈된 어선', 30, -6, Q, HULL, 260, .85],
  ['module', '보관 상자', -4, 17, 0, MOD, 300, 1], ['module', '보관 상자', 4, -17, 0, MOD, 300, 1], ['module', '보관 상자', -54, 10, Q, MOD, 300, 1], ['module', '보관 상자', 54, -10, Q, MOD, 300, 1],
  ['pylon', '솟은 격자 기둥', -30, 42, 0, PYL, 9999, 1, false], ['pylon', '솟은 격자 기둥', 30, -42, 0, PYL, 9999, 1, false],
  ['mast', '주황 등', -44, -10, 0, MAST, 60, .25], ['mast', '주황 등', 44, 10, 0, MAST, 60, .25],
];
const AMB = 0xff9a2a, JADE = 0x5fe8c0, WHITE = [.62, .64, .67], GREY = [.36, .38, .42], DK = [.07, .08, .1];

// 하얀 격자 바닥 한 장 = 10m(블록 하나). 5m 줄눈은 가늘게, 10m 이음은 굵게
const gridTex = K => K.canvasTex(512, 512, g => { const q = K.rnd(3); g.fillStyle = '#d3d7dc'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { g.fillStyle = q() < .5 ? 'rgba(90,100,115,.1)' : 'rgba(255,255,255,.22)'; g.fillRect(q() * 512, q() * 512, 1 + q() * 3, 1 + q() * 3); }
  g.fillStyle = 'rgba(60,72,90,.42)'; g.fillRect(254, 0, 4, 512); g.fillRect(0, 254, 512, 4); g.fillStyle = '#39434f'; for (const a of [0, 505]) { g.fillRect(a, 0, 7, 512); g.fillRect(0, a, 512, 7); } for (let i = 0; i < 16; i++) { const x = q() * 512, l = 30 + q() * 120, y = q() * (512 - l), r = g.createLinearGradient(0, y, 0, y + l); r.addColorStop(0, 'rgba(70,80,95,.16)'); r.addColorStop(1, 'rgba(70,80,95,0)'); g.fillStyle = r; g.fillRect(x, y, 4 + q() * 26, l); } }, { linear: true, repeat: true });
const seaTex = K => K.canvasTex(256, 256, g => { const q = K.rnd(14); g.fillStyle = '#30414f'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { g.fillStyle = q() < .5 ? 'rgba(150,180,195,.22)' : 'rgba(8,16,26,.3)'; const w = 8 + q() * 44, x = q() * 256, y = q() * 254; g.fillRect(x, y, w, 1.6); g.fillRect(x - 256, y, w, 1.6); } }, { linear: true, repeat: true });

// 지워진 집: 하얗게 칠하고 창과 문을 막은 이층집. 옥상은 평평해 4족이 오름
function drawHouse(G, K, g, x, z, ry, k, rr, st = 0) { const [w, h, d] = HOUSE, c = Math.cos(ry), s = Math.sin(ry), B = (W, H, D, a, y, b, n, col, o = {}) => G.box(W, H, D, x + a * c + b * s, y, z - a * s + b * c, n, col, { ry, ...o }), wh = WHITE.map(v => v * k), pale = WHITE.map(v => v * k * .86);
  const keep = st === 2 ? .62 : 1; B(w, h * keep - .3, d, 0, 0, 0, 'plain', wh); B(w + .3, .3, d + .3, 0, h * keep - .3, 0, 'plain', pale, { back: 1 }); if (st < 2) for (const f of [-1, 1]) { B(w, .5, .2, 0, h, f * (d / 2 - .1), 'plain', wh); B(.2, .5, d, f * (w / 2 - .1), h, 0, 'plain', wh); }
  for (const f of [-1, 1]) for (const y of [1.1, 4.5]) { if (st === 2 && y > 4) continue; for (const a of [-3, 0, 3]) { if (y < 2 && a === 0) { B(1.3, 2.2, .1, 0, 0, f * (d / 2 + .02), 'plain', pale); B(.5, .5, .06, 0, 2.5, f * (d / 2 + .03), 'plain', [.5, .27, .08]); continue; } B(1.7, 1.5, .1, a, y, f * (d / 2 + .02), 'plain', pale); B(1.9, .12, .22, a, y - .14, f * (d / 2 + .08), 'plain', GREY); } }
  if (st) { for (let i = 0; i < 4 + st * 5; i++) B(.9 + rr() * 1.4, .7 + rr() * 1.3, .14, (rr() - .5) * w * .8, 1 + rr() * h * keep * .6, (rr() < .5 ? -1 : 1) * (d / 2 + .04), 'conc', [.13, .13, .14], { rz: rr() * 3 }); } }
// 배 받침대에 올려 줄 세운 어선: 색을 지우고 번호만 남김
function drawHull(G, x, z, ry, k, o = {}) { const c = Math.cos(ry), s = Math.sin(ry), L = HULL[0], P = (a, y, b) => [x + a * c + b * s, y, z - a * s + b * c], wh = WHITE.map(v => v * k), red = [.2 * k, .1 * k, .08 * k], ex = o.sink || 0;
  const sec = [[-L / 2, 1.7, 1.1], [-L * .3, 2.2, 1.5], [L * .15, 2.2, 1.5], [L * .36, 1.35, .9], [L / 2, .12, .1]], y0 = 1.1 - ex, ym = 2.1 - ex, y1 = a => 3.5 - ex + Math.max(0, a - L * .1) * .13;
  for (let i = 0; i < 4; i++) { const [a, w, b] = sec[i], [a2, w2, b2] = sec[i + 1]; for (const f of [1, -1]) { const q4 = (p, q, r, t, col) => f > 0 ? G.quad(p, q, r, t, 'plain', undefined, col) : G.quad(q, p, t, r, 'plain', undefined, col); q4(P(a, y0, f * b * .5), P(a2, y0, f * b2 * .5), P(a2, ym, f * w2 * .86), P(a, ym, f * w * .86), red); q4(P(a, ym, f * w * .86), P(a2, ym, f * w2 * .86), P(a2, y1(a2), f * w2), P(a, y1(a), f * w), wh); q4(P(a, y1(a) - .25, f * (w + .06)), P(a2, y1(a2) - .25, f * (w2 + .06)), P(a2, y1(a2), f * (w2 + .06)), P(a, y1(a), f * (w + .06)), [.16 * k, .18 * k, .22 * k]); }
    G.quad(P(a, y1(a) - .4, sec[i][1]), P(a2, y1(a2) - .4, w2), P(a2, y1(a2) - .4, -w2), P(a, y1(a) - .4, -w), 'plain', undefined, GREY.map(v => v * k)); }
  G.quad(P(-L / 2, y0, -.55), P(-L / 2, y0, .55), P(-L / 2, y1(0), 1.7), P(-L / 2, y1(0), -1.7), 'plain', undefined, wh);
  const B = (W, H, D, a, y, b, col, n = 'plain') => { const p = P(a, y, b); G.box(W, H, D, p[0], p[1], p[2], n, col, { ry }); }; if (!o.bare) { B(3.4, 2.1, 2.6, -L * .24, 3 - ex, 0, wh); B(3.7, .16, 2.9, -L * .24, 5.1 - ex, 0, GREY.map(v => v * k)); B(2.9, .7, 2.66, -L * .24, 4 - ex, 0, [.1, .13, .17]); B(.14, 2.4, .14, L * .18, 3.2 - ex, 0, GREY); }
  if (!ex) for (const a of [-4.4, 0, 4]) { B(.4, 1.1, 3.4, a, 0, 0, GREY); for (const f of [-1, 1]) B(.3, 2.2, .3, a, 0, f * 2, GREY); } }

function builders({ K, WC }) {
  const add = (g, G) => { if (!G.empty) g.add(G.mesh(WC.wallM)); }, scrap = (G, w, d, n, rr, col = WHITE) => { for (let i = 0; i < n; i++) { const s = .16 + rr() * .5; G.chunk(s, (rr() - .5) * w, s * .2, (rr() - .5) * d, rr, col.map(v => v * (.7 + rr() * .4))); } };
  return {
    house(g, c, st, rr) { const [w, , d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 2.4, d + 2.4, .5); if (st === 3) { WC.heap(G, 0, 0, w, d, 2, rr, 20); scrap(G, w, d, 26, rr); return add(g, G); } drawHouse(G, K, g, 0, 0, 0, 1, rr, st); if (st) scrap(G, w + 4, d + 4, 10 * st, rr); for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(g, .3, .1, .3, a * (w / 2 + .5), .1, b * (d / 2 + .5), K.basic(AMB)); add(g, G); },
    hull(g, c, st, rr) { const [w, , d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1.5, d + 1.5, .45); if (st === 3) { for (let i = 0; i < 14; i++) G.box(1.5 + rr() * 3.4, .14, .8 + rr() * 1.4, (rr() - .5) * w * .9, .1 + rr() * .9, (rr() - .5) * d * .8, 'plain', WHITE.map(v => v * (.5 + rr() * .4)), { ry: rr() * 3, rz: (rr() - .5) * .6 }); scrap(G, w, d, 14, rr); return add(g, G); }
      drawHull(G, 0, 0, 0, 1 - st * .12, { sink: st === 2 ? 1 : 0, bare: st === 2 }); if (st) { for (let i = 0; i < st * 5; i++) G.box(.8 + rr() * 1.2, .6 + rr() * .7, .1, (rr() - .5) * w * .6, 1.4 + rr() * 1.3, (rr() < .5 ? -1 : 1) * 2.2, 'plain', [.05, .05, .06], { rz: rr() * 3 }); scrap(G, w, d + 2, 8 * st, rr); } add(g, G); },
    module(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1.4, d + 1.4, .45); if (st === 3) { for (let i = 0; i < 9; i++) G.box(2 + rr() * 3, .12, 1.4 + rr(), (rr() - .5) * w * .9, .1 + rr() * .8, (rr() - .5) * d, 'plain', WHITE.map(v => v * (.5 + rr() * .4)), { ry: rr() * 3, rz: (rr() - .5) * .5 }); scrap(G, w, d, 16, rr); return add(g, G); }
      for (let r = 0; r < 2; r++) { if (st === 2 && r) { G.box(w * .7, h / 2 - .1, d - .1, 1.2, h / 2 - .4, .4, 'plain', WHITE.map(v => v * .7), { rz: .12, ry: .1 }); continue; } const y = r * h / 2, dx = r && st ? .5 : 0; G.box(w - .1, h / 2 - .08, d - .1, dx, y, 0, 'plain', WHITE.map(v => v * (r ? 1 : .92))); for (const f of [-1, 1]) { for (let i = 0; i < 16; i++) G.box(.16, h / 2 - .5, .08, dx - w / 2 + .6 + i * (w - 1.2) / 15, y + .2, f * d / 2, 'plain', WHITE.map(v => v * .72)); G.box(w, .14, .14, dx, y, f * d / 2, 'plain', GREY); G.box(w, .14, .14, dx, y + h / 2 - .2, f * d / 2, 'plain', GREY); } if (!st) K.box(g, 1.6, .16, .06, w / 2 - 1.4, y + h / 2 - .62, d / 2 + .08, K.basic(AMB)); }
      if (st) scrap(G, w + 2, d + 2, 9 * st, rr); add(g, G); },
    // 바닥 격자 한 칸이 그대로 솟은 기둥: 옆면은 어두운 기계, 윗면은 흰 바닥
    pylon(g, c) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 3, d + 3, .5); G.box(w + .8, .12, d + .8, 0, 0, 0, 'plain', DK); G.box(w - .5, h, d - .5, 0, 0, 0, 'pn1', [.16, .18, .21]); G.box(w, .8, d, 0, h - .8, 0, 'plain', WHITE, { back: 1 }); for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(.7, h - .8, .7, a * (w / 2 - .35), 0, b * (d / 2 - .35), 'plain', GREY); for (const y of [4.2, 7.9]) for (const s of [-1, 1]) { K.box(g, w * .56, .5, .06, 0, y, s * (d / 2 - .2), K.basic(AMB)); K.box(g, .06, .5, d * .56, s * (w / 2 - .2), y, 0, K.basic(AMB)); } add(g, G); },
    mast(g, c, st, rr) { const [w, h] = c.size, G = new WC.Geo(), y = st === 2 ? h * .5 : h; K.blob(g, 0, 0, 2.6, 2.6, .4); G.box(w, .5, w, 0, 0, 0, 'plain', GREY); if (st === 3) { G.box(h * .7, .26, .26, 2, .3, .4, 'plain', GREY, { ry: .5 }); scrap(G, 3, 3, 6, rr, GREY); return add(g, G); } G.box(.32, y, .32, 0, .4, 0, 'plain', GREY); if (st < 2) { G.box(1.5, .25, 1.5, 0, h - .1, 0, 'plain', DK); K.box(g, 1.2, .9, 1.2, 0, h - 1, 0, K.basic(st ? 0x8a4a14 : AMB)); if (!st) { K.glow(g, 0, h - .5, .8, 7, 7, AMB, .55); K.pool(g, 0, 0, 15, 15, AMB, .3, .12); } } add(g, G); },
  };
}

async function build({ THREE, K, WC, groups, ground, tick, br }) {
  const { bufs, quad, mesh, tone, floor } = makeTools({ THREE, K }), B = groups.buildings, S = groups.signs, SG = groups.street, X = new WC.Geo(), q = K.rnd(88), Y = .085, [DW, DD] = SIZE.deck, N = -170, SO = N + DD, sea = -SIZE.above;
  // 바닥: 싸움터는 조금 어둡게 눌러 기체 윤곽이 서게, 바깥은 흐린 새벽빛으로
  const grid = gridTex(K), shade = (x, z) => { const e = Math.max(Math.abs(x) / 68, Math.abs(z) / 58), n = .05 * Math.sin(x * .09 + 1) * Math.sin(z * .11), k = (e < 1 ? .8 : .66) + n; return [k * .97, k * .99, k * 1.04]; };
  floor(ground, tone(grid, [.4, .415, .445]), -DW / 2, DW / 2, N, SO, 10, 10, Y, shade, 'deck');
  const st = seaTex(K), water = floor(ground, tone(st, [.5, .55, .6]), -900, 900, -900, 500, 100, 46, sea, (x, z) => { const k = 1 - Math.min(.35, Math.hypot(x, z) / 2600); return [k, k, k]; }, 'sea'); tick(t => { st.offset.set(t * .006, t * .012); }); water.renderOrder = 0;
  // 섬 둘레: 30m 토막의 콘크리트 상자(케이슨)와 물가 돌무더기
  const M = bufs(), side = tone(K.groundTex('concrete', { color: 0x9aa0a6, seed: 4 }), [.42, .44, .48]); for (const [x0, z0, x1, z1] of [[DW / 2, N, -DW / 2, N], [-DW / 2, N, -DW / 2, SO], [-DW / 2, SO, DW / 2, SO], [DW / 2, SO, DW / 2, N]]) { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 30), ux = (x1 - x0) / l, uz = (z1 - z0) / l; for (let i = 0; i < n; i++) { const a = i * l / n + .3, b = (i + 1) * l / n - .3; quad(M, [x0 + ux * a, sea - 2, z0 + uz * a], [x0 + ux * b, sea - 2, z0 + uz * b], [x0 + ux * b, Y, z0 + uz * b], [x0 + ux * a, Y, z0 + uz * a], 0, 0, 3, 1.2, [.5, .52, .56], [1, 1, 1]); }
    // 물가를 두른 콘크리트 블록(3m 안팎, 두 줄)과 높이 2.6m 흉벽
    for (const [o0, y0] of [[2.4, 1.2], [6, -.6]]) for (let t = 1.5; t < l; t += 3.5) { const k = 2.4 + q() * .7, o = o0 + q(); X.box(k, k, k, x0 + ux * t + uz * o, sea + y0, z0 + uz * t - ux * o, 'conc', [.42, .435, .46], { ry: q() * 3, rx: (q() - .5) * .7, rz: (q() - .5) * .7 }); }
    { const w = (o, y, h, t, col) => X.box(Math.abs(ux) * l + t, h, Math.abs(uz) * l + t, (x0 + x1) / 2 - uz * o, y, (z0 + z1) / 2 + ux * o, 'plain', col); w(.6, Y, 2.6, 1.1, [.46, .48, .51]); w(.6, Y + 2.6, .3, 1.7, [.56, .58, .61]); w(1.7, Y, .5, 1.6, [.4, .42, .45]); } }
  B.add(mesh(M, side, 'caisson')); await br();
  // 끝없는 주황 등: 20m 간격(먼 바다 위로도 40m 간격으로 이어짐)
  const lampM = K.basic(AMB), H = SIZE.mast; for (let x = -200; x <= 200; x += 20) for (let z = -160; z <= 120; z += 20) { if (Math.abs(x) < 78 && z > -66 && z < 130) continue; if (Math.abs(x) < 30 && z < -100) continue; X.box(.3, H - .6, .3, x, 0, z, 'plain', GREY); X.box(1.3, .2, 1.3, x, H, z, 'plain', DK); K.box(S, 1, .8, 1, x, H - .8, z, lampM); if (z < -60 && z > -130 && Math.abs(x) < 130) { K.glow(S, x, H - .4, z + .8, 6, 6, AMB, .4); K.pool(SG, x, z, 13, 13, AMB, .26, Y + .03); } }
  for (let x = -760; x <= 760; x += 40) for (let z = -640; z < -190; z += 50) { X.box(.8, 14, .8, x, sea, z, 'plain', DK); K.box(S, 1.8, 1.4, 1.8, x, sea + 14, z, lampM); }
  await br();
  // 줄지어 놓인 집(서쪽·북쪽)과 배(동쪽), 보관 상자(남쪽 바깥)
  for (let x = -190; x <= -90; x += 20) for (let z = -150; z <= 110; z += 20) drawHouse(X, K, null, x + 10, z + 10, 0, .8, q); for (let x = 90; x <= 190; x += 20) for (let z = -150; z <= 110; z += 20) drawHull(X, x + (x > 180 ? 8 : 10), z + 10, Q, .85);
  for (const s of [-1, 1]) for (const x of [40, 60]) for (const z of [-90, -110, -130]) s < 0 ? drawHouse(X, K, null, -x - 10, z, 0, .85, q) : drawHull(X, x + 10, z, 0, .88);
  await br();
  // 관리동: 층층이 얇은 흰 판을 끼운 어두운 기둥. 정면에 보수의 두 줄 불빛, 아래쪽에 옥빛이 새는 금(붙잡힌 누리)
  { const [w, h, d] = SIZE.tower, z = -126; X.box(w + 26, 3, d + 16, 0, 0, z, 'plain', [.44, .46, .5], { back: 1 }); X.box(w + 14, 3, d + 8, 0, 3, z, 'plain', [.5, .52, .56], { back: 1 }); X.box(w - 8, h, d - 6, 0, 6, z, 'pn0', [.12, .135, .165]); for (let y = 24; y < h; y += 6) X.box(w - (y > 70 ? 10 : 0), .7, d, 0, y, z, 'plain', WHITE.map(v => v * .8), { back: 1, under: 1 }); for (const s of [-1, 1]) { X.box(3, h + 10, d + 2, s * (w / 2 - 1), 6, z, 'plain', WHITE.map(v => v * .86), { back: 1 }); X.box(3, h * .7, d + 6, s * (w / 2 + 5), 6, z, 'plain', WHITE.map(v => v * .74), { back: 1 }); }
    const f = z + d / 2 - 2.8; for (const y of [11.5, 17]) { K.box(S, 26, 1.7, .3, 0, y, f + .2, lampM); K.glow(S, 0, y + .8, f + 1.2, 48, 14, AMB, .3); } K.pool(SG, 0, z + 34, 90, 40, AMB, .28, Y + .03);
    const crack = [[-5, 6], [-3.4, 9.4], [-4.6, 12.4], [-1.6, 15.6], [-2.8, 19.6], [.6, 23.4]]; for (let i = 0; i < 5; i++) { const [a, b] = [crack[i], crack[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = K.box(S, .5 - i * .06, l, .2, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - l / 2, f + .45, K.basic(JADE)); m.rotation.z = -Math.atan2(b[0] - a[0], b[1] - a[1]); } K.glow(S, -2.6, 13.5, f + 1.6, 13, 24, JADE, .5); K.pool(SG, -3, f + 11, 24, 18, JADE, .3, Y + .04); }
  // 싸움터 테두리: 바닥에 박은 주황 등(10m마다)과 줄
  for (let x = -70; x <= 70; x += 10) for (const z of [-60, 60]) K.box(S, .8, .1, .8, x, Y, z, lampM); for (let z = -50; z <= 50; z += 10) for (const x of [-70, 70]) K.box(S, .8, .1, .8, x, Y, z, lampM);
  B.add(X.mesh(WC.wallM));
}

export default {
  field: { w: 136, h: 116 }, plan: { city: [], tower: [], lamps: [], spawn: { A: [-44, 28], B: [44, -28] } }, sides: [], covers: coverList(OBJ),
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 200, d: 220, x: 0, z: -40 }, license: '가상 장소(직접 그림)', virtual: true,
  // 해 뜨기 직전의 흐린 바다. 바닥이 희므로 기체는 어둡게 두고 주황 윤곽 빛을 줌
  mood: { skin: { look: [.92, .98, 1.06], tint: [.86, .92, 1], cover: [.9, .95, 1.02] }, rain: 0, refl: .3, light: { key: [1.05, 1.02, 1.05], fill: [1.3, .82, .5], amb: [.95, 1.02, 1.15] }, sun: [-7, 10, 5], key: 2, bot: { rim: [0xffa858, .55], cast: [3, 4.4, .06, .6] } },
  weather: { lamp: 0xff9a2a, sky: { top: 0x1c2836, mid: 0x425062, horizon: 0x9a8f8a, ground: 0x28323e, sunDir: [-.5, .06, -1], sunColor: 0xffb884, sunSize: 1.5, sunGlow: .35, stars: 0, clouds: .9, cloudColor: 0x566374 },
    env: { background: 0x68707a, fog: { color: 0x737a84, near: 120, far: 760, backdropFar: 900 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  builders, build,
};
