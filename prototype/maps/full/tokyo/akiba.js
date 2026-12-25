// 도쿄 6번 칸 "간판 벽" 전장: 아키하바라 큰길(맑은 밤). 칸 조건은 docs/stages/0-cells.md 6장
// 자리: 전장 가운데 = 동경 139.771332, 북위 35.699115(큰길 위). 화면 북쪽(-z) = 실제 남쪽(전자상가에서 철교를 보는 방향)
//   다시 굽기: place-data.py --lon 139.771332 --lat 35.699115 --rot 174.5 --r 620 --south 200 --out prototype/maps/full/tokyo/akiba.json
// 일부러 다르게:
//   큰길 양쪽 줄을 46m씩 바깥으로 물려 싸움터 128m를 만듦(실제 건물 앞면 사이 약 36~40m). 철교 너머 길은 실제 폭 그대로
//   철교 앞 양쪽 모서리의 간판 건물 여섯 채는 지어낸 것. 높이 자료가 없는 큰길가 건물은 20~34m로 추정
//   철교 가운데 칸을 38m → 56m로 늘림(모서리 건물 사이가 넓어져서). 아치 없는 납작한 강철 거더, 붉은 벽돌 받침은 실제대로
//   간판 상호는 모두 지어낸 전자 부품 가게. 그림·캐릭터 간판은 넣지 않음
//   배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/akiba.js
// 스미다·가부키초 전장이 아래 tokyoBuilders(일본어 간판 상가, 노선버스)와 makeWall(층층 간판 벽)을 같이 씀
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, Q, LICENSE, OFF } from './kit.js';
import station from '../../seoul-real/place-station.js';
const V = import.meta.url;
const PAL = [['#c8161e', '#fff6e0'], ['#face28', '#1c1612'], ['#103c96', '#ffffff'], ['#f4f2ec', '#be141e'], ['#101018', '#ff4c9c'], ['#008478', '#fffae6'], ['#f06e14', '#ffffff'], ['#14202c', '#6ee6ff'], ['#f4f2ec', '#14286e'], ['#6e1e8c', '#fff078']];
const FONT = '"Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP","Noto Sans KR",sans-serif';

/* ── 같이 쓰는 것 1: 부서지는 낮은 상가에 일본어 간판을 다는 그림과 노선버스 ── */
export function tokyoBuilders(names, { seed = 3, bus = [.16, .42, .3], lit = .8 } = {}) {
  let tex = null, mat = null; const N = 16, W0 = 1024;
  return ctx => { const { THREE, K, WC, hideAll } = ctx, add = (g, G) => g.add(G.mesh(WC.wallM));
    // 간판 그림 한 장: 위 절반 세로 간판 16칸(64×384), 아래 가로 간판 16칸(256×48)
    const make = () => { const cv = document.createElement('canvas'); cv.width = cv.height = W0; const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < N; i++) { const t = names[i % names.length], [bg, fg] = PAL[i * 3 % 10], x = i * 64; g.fillStyle = bg; g.fillRect(x, 0, 64, 384); g.strokeStyle = fg; g.lineWidth = 3; g.strokeRect(x + 4, 4, 56, 376); g.fillStyle = fg; const s = Math.min(50, 350 / t.length); g.font = `900 ${s | 0}px ${FONT}`; [...t].forEach((c, k) => { g.save(); g.translate(x + 32, 192 + (k - (t.length - 1) / 2) * s); if (c === 'ー') g.rotate(Q); g.fillText(c, 0, 0); g.restore(); });
      const [b2, f2] = PAL[(i * 7 + 2) % 10], wx = i % 4 * 256, wy = 400 + (i >> 2) * 52; g.fillStyle = b2; g.fillRect(wx, wy, 256, 48); g.fillStyle = f2; let px = 36; g.font = `900 ${px}px ${FONT}`; const m = g.measureText(t).width; if (m > 236) g.font = `900 ${px * 236 / m | 0}px ${FONT}`; g.fillText(t, wx + 128, wy + 26); }
      tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; mat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true }); mat.userData.wet = 1; };
    const uvT = i => { i %= N; return [i * 64 / W0, 1 - 384 / W0, (i + 1) * 64 / W0, 1]; }, uvW = i => { i %= N; const x = i % 4 * 256, y = 400 + (i >> 2) * 52; return [x / W0, 1 - (y + 48) / W0, (x + 256) / W0, 1 - y / W0]; };
    return { ...station.builders(ctx),
      mass() {},   // 그림은 build에서 배경으로 그리는 안 부서지는 건물(뒤가 전장 끝이라 기체를 가리지 않음)
      shop(g, c, st) { if (!tex) make(); const o = { ...c.b, lit: .5, signs: [] }, body = WC.buildStage(o, st).g, q = K.rnd(seed + (o.seed || 1) * 13), W = o.nx * WC.CW, D = o.nz * WC.CW, F = o.floors; g.add(body);
        if (st < 3) { const M = { P: [], U: [], C: [], I: [] }, B = new WC.Geo(), dk = [.1, .11, .13], pan = (u, x, y, z, ry, w, h, on) => { const cs = Math.cos(ry), sn = Math.sin(ry), n = M.P.length / 3, k = on ? 1.45 : .4, a = [x - cs * w / 2, z + sn * w / 2], b = [x + cs * w / 2, z - sn * w / 2]; M.P.push(a[0], y, a[1], b[0], y, b[1], b[0], y + h, b[1], a[0], y + h, a[1]); M.U.push(u[0], u[1], u[2], u[1], u[2], u[3], u[0], u[3]); for (let i = 0; i < 12; i++) M.C.push(k); M.I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
          const top = st === 2 ? 4.4 : 4 + F * 3.2; let i = (o.seed || 0) * 3 % 16;
          for (const [ry, L, off] of [[0, W, D / 2], [Q, D, W / 2], [-Q, D, W / 2]]) { const nx = Math.sin(ry), nz = Math.cos(ry), ux = Math.cos(ry), uz = -Math.sin(ry), at = (s, e) => [nx * (off + e) + ux * s, nz * (off + e) + uz * s];
            for (let y = 3.5, f = 0; y + 1.3 < top; y += 3.2, f++) { if (f && q() < .25) continue; const w = Math.min(L * (f ? .5 + q() * .3 : .8), 10), h = Math.min(1.5, w * .1875), [x, z] = at(f ? (q() - .5) * (L - w - 2.4) : 0, .72); B.box(w + .14, h + .14, .22, x - nx * .13, y - .07, z - nz * .13, 'plain', dk, { ry }); pan(uvW(i++), x, y, z, ry, w, h, q() < lit && st < 2); }
            if (st < 2) for (const e of [-1, 1]) { if (q() < .3) continue; const h = Math.min(top - 4.4, 5.4), y = 4.2, w = h / 6 + .25, [x, z] = at(e * (L / 2 - .5), .5 + w / 2); B.box(w + .1, h + .1, .2, x, y - .05, z, 'plain', dk, { ry: ry + Q }); const u = uvT(i++), on = q() < lit; for (const s of [Q, -Q]) pan(u, x + Math.sin(ry + s) * .13, y, z + Math.cos(ry + s) * .13, ry + s, w, h, on); } }
          const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(M.P, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(M.U, 2)); e.setAttribute('color', new THREE.Float32BufferAttribute(M.C, 3)); e.setIndex(M.I); e.computeVertexNormals(); if (!B.empty) add(g, B); g.add(new THREE.Mesh(e, mat)); }
        hideAll(g); },
      // 노선버스(10.5 × 2.5 × 3.1): 회사 표시 없음
      tbus(g, c, st) { const G = new WC.Geo(), k = st > 1 ? .3 : .75, w = [.72, .7, .62].map(v => v * k), col = (c.pos[0] < 0 ? bus : [.5, .13, .1]).map(v => v * k * 1.2), gl = [.06, .08, .1], y = st === 3 ? .55 : 1, b = (a, h, d, x, yy, z, cc) => G.box(a, h * y, d, x, yy * y, z, 'plain', cc); K.blob(g, 0, 0, 12, 4, .5); b(10.5, 1.1, 2.5, 0, .35, 0, w); b(10.54, .24, 2.54, 0, 1.2, 0, col); b(10.54, .16, 2.54, 0, .75, 0, col); b(10.3, 1.05, 2.42, 0, 1.45, 0, gl); b(10.45, .55, 2.48, 0, 2.5, 0, w); b(3, .3, 1.8, -1.5, 3.05, 0, w.map(v => v * .8)); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) b(.12, 1.05, .05, -5.05 + i * 1.44, 1.45, s * 1.22, w); for (const x of [-3.1, 3.3]) for (const s of [-1, 1]) { b(.95, .95, .24, x, .02, s * 1.15, [.05, .05, .06]); b(.45, .45, .27, x, .27, s * 1.15, [.35, .36, .37]); } add(g, G); } }; };
}
/* ── 같이 쓰는 것 2: 층마다 가로 간판, 모서리와 사이에 세로 간판을 빽빽하게 다는 벽 ── */
export function makeWall(P, J, names, q) {
  const tall = names.map((t, i) => J.text(t, { bg: PAL[i * 3 % 10][0], fg: PAL[i * 3 % 10][1], edge: PAL[i * 3 % 10][1], w: 64, h: 288, vertical: true })), wide = names.map((t, i) => J.text(t, { bg: PAL[(i * 7 + 2) % 10][0], fg: PAL[(i * 7 + 2) % 10][1], w: 248, h: 44 }));
  const put = (s, x, y, z, ry, w, h, on) => { J.back(x, y, z, ry, w, h, .28); J.panel(s, x, y, z, ry, w, h, on); };
  const blade = (i, x, z, ry, y, h, on) => { const w = h / 5 + .3, u = Math.sin(ry), v = Math.cos(ry), a = x + u * (w / 2 + .35), b = z + v * (w / 2 + .35); P.X.box(w + .14, h + .14, .24, a, y - .07, b, 'plain', [.1, .11, .13], { ry: ry + Q }); for (const s of [Q, -Q]) J.panel(tall[i % tall.length], a + Math.sin(ry + s) * .15, y, b + Math.cos(ry + s) * .15, ry + s, w, h, on); };
  // (x0,z0) 왼쪽 끝 → (x1,z1) 오른쪽 끝, 바깥에서 본 방향. h 벽 높이, i 간판 번호, flat 벽에 붙은 세로 간판도 다는가
  function wall(x0, z0, x1, z1, h, i, { lit = .85, step = 7, flat = 1, board = .4, fill = .8, y0 = 3.8, sode = .5 } = {}) { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), nx = Math.sin(ry), nz = Math.cos(ry), at = (s, e) => [x0 + (x1 - x0) * s / L + nx * e, z0 + (z1 - z0) * s / L + nz * e], on = () => q() < lit ? 1.35 : 0; let top = h - .6, n = i;
    if (h > 17 && L > 8 && q() < board) { const w = Math.min(L * .8, 13), bh = w * .5625, [x, z] = at(L / 2, .7); J.sign('board', n++, x, h - bh - .4, z, ry, w, bh, { on: 1.1 }); top = h - bh - 1.2; }
    for (let y = y0, f = 0; y + 1.4 < top; y += 3.4, f++) { if (f && q() > fill) continue; const w = Math.min(L * (f ? .5 + q() * .42 : .9), 12), wh = Math.min(1.9, w * .177), [x, z] = at(w / 2 + .3 + q() * Math.max(0, L - w - .6), .35); put(wide[n++ * 5 % wide.length], x, y, z, ry, w, wh, on()); }
    const m = Math.max(1, Math.round(L / step)); for (let k = 0; k <= m; k++) { const s = Math.max(.5, Math.min(L - .5, k / m * L)), H = Math.min(top - 5.8, 6 + q() * 6); if (H < 3.5) continue; const y = 5.8 + q() * Math.max(0, top - 5.8 - H), [x, z] = at(s, 0); if (q() < sode) J.sode(x, z, ry, 5.6, Math.min(top, 7 + q() * 14), n++, { on: 1 }); else blade(n++ * 3, x, z, ry, y, H, on()); }
    if (flat) for (let k = 0; k < Math.round(L / 9); k++) { const H = Math.min(top - 6, 6 + q() * 5); if (H < 4) break; const w = H / 4.5, [x, z] = at(L * (k + .3 + q() * .4) / Math.round(L / 9), .62); put(tall[n++ * 3 % tall.length], x, 5.4 + q() * Math.max(0, top - 5.4 - H), z, ry, w, H, on()); } return n; }
  // 지도 건물의 to 쪽 벽마다
  function dress(b, to, i, e = {}) { const p = b.p, m = p.length, cx = p.reduce((a, v) => a + v[0], 0) / m, cz = p.reduce((a, v) => a + v[1], 0) / m; for (let k = 0; k < m; k++) { let a = p[k], c = p[(k + 1) % m]; const w = Math.hypot(c[0] - a[0], c[1] - a[1]); if (w < 4) continue; const mx = (a[0] + c[0]) / 2, mz = (a[1] + c[1]) / 2; let nx = -(c[1] - a[1]) / w, nz = (c[0] - a[0]) / w; if (nx * (mx - cx) + nz * (mz - cz) < 0) { [a, c] = [c, a]; nx = -nx; nz = -nz; } if (nx * (to[0] - mx) + nz * (to[1] - mz) < (e.face ?? .5) * Math.hypot(to[0] - mx, to[1] - mz)) continue;
      const ry = Math.atan2(nx, nz); for (let s = 1.6; s < w - 1.6; s += 3.4) if (q() < .7) { const t = s / w; P.L.box(2.7, 2.3, .06, a[0] + (c[0] - a[0]) * t + nx * .16, .55, a[1] + (c[1] - a[1]) * t + nz * .16, 'plain', q() < .7 ? [.95, .82, .55] : [.7, .88, .95], { ry }); } i = wall(...a, ...c, b.h, i, e); } return i; }
  return { wall, dress, blade, put, tall, wide };
}

const NAMES = ['ねじ丸電子', '抵抗の森', '真空管ふくろう', 'はんだ長屋', '基板どんぐり', '電線七曲り', '豆電球こだま', '発振堂', '端子のつばめ', 'コイル三兄弟', '蓄電池の蔵', '変圧器ひょうたん', '無線の灯台', '工具かまきり', '放熱こおろぎ', '計測器すずめ'];
const BLD = [[-44, 6, 5, 5, 2, 3, 0], [46, -5, 4, 5, 2, 1, 1], [36, 42, 5, 3, 1, 4, 1], [-40, 45, 4, 3, 1, 2, 0]];
const BUS = [10.5, 3.1, 2.5], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6];
const BLOCKS = [[-46, -46.5, 36, 27], [47, -45, 34, 30]];   // 철교 앞 양쪽 모서리의 간판 건물 줄: [x, z, 폭, 안길이]
const OBJ = [
  ...BLOCKS.map(([x, z, w, d]) => ['mass', '간판 건물', x, z, 0, [w, 24, d], 9999, 1, false]),
  ['tbus', '멈춰 선 버스', -5, -18, .3, BUS, 220, .85], ['tbus', '멈춰 선 버스', 9, 14.5, Q - .25, BUS, 220, .85], ['container', '점령군 컨테이너', 2, 31, .3, BOX, 300, 1], ['container', '점령군 컨테이너', 62.7, 14, Q, BOX, 300, 1],
  // 옆과 뒤가 막힌 자리 둘: 낮은 건물 벽에 방호벽 날개
  ['jersey', '콘크리트 방호벽', -50.9, 18.2, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -37.1, 18.2, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 41.6, 32.9, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 29.1, 32.9, Q, JER, 80, .3],
  ['jersey', '콘크리트 방호벽', 8, -36, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 4, 47, 0, JER, 80, .3],
  ['car', '버려진 승용차', 24, 10, 1.2, CAR, 80, .45], ['car', '불탄 승용차', -11, -42, .4, CAR, 80, .45], ['van', '버려진 승합차', -62.8, -14, Q, [4, 2.4, 2.2], 80, .45], ['crates', '점령군 물자 상자', 63, 36, Q, [4, 1.8, 2], 80, .45], ['crates', '점령군 물자 상자', -16, 49, .3, [4, 1.8, 2], 80, .45],
];
export const toCovers = list => () => list.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
export const toCity = (list, seed) => list.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: seed + i * 7, hurt }]);
export const midOf = p => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length];

async function build(ctx) {
  const D = await (await fetch(new URL('./akiba.json', V))).json(), P = makePlaceKit(ctx, { seed: 606, look: [.5, .5, .58], gnd: [.4, .4, .45], war: .1, dmg: .35, lit: .3, warm: [[0, -30, 40, .3], [-26, 20, 24, .3], [30, 20, 24, .3], [-6, 34, 12, .4]] }), J = makeTokyoKit(ctx, P), { X, L, q } = P, { K, groups } = ctx, W = makeWall(P, J, NAMES, q);
  /* ── 지도 건물: 큰길 양쪽 줄을 46m 물림. 철교 아래 상가는 따로 그림 ── */
  const near = []; for (const b of D.near) { const [x, z] = midOf(b.p); if (z < -58 && z > -76 && Math.abs(x) < 165) continue; const s = Math.sign(x || 1), sh = z > -60 && Math.abs(x) < 230 ? 46 * s : 0, row = Math.abs(x) < 60; if (sh && z < -30 && Math.abs(x) < 62) continue;
    near.push({ ...b, k: b.k === 'brick' ? 'punch' : b.k, h: row && b.h < 20 ? 20 + q() * 14 : b.h, c: [[1, .95, .9], [.75, .8, .9], [.95, .95, 1], [.85, .72, .66]][near.length % 4], p: b.p.map(([u, v]) => [u + sh, v]) }); }
  // 철교 앞 모서리의 좁고 높은 건물 여섯 채
  const pen = [[-64, -52.5, 21], [-52, -41, 26], [-40.5, -28, 23], [30, 42, 25], [42.5, 53, 20], [53.5, 64, 27]].map(([a, b, h], i) => { const z1 = i < 3 ? -33 : -30; return { p: [[a, -60], [b, -60], [b, z1], [a, z1]], h, k: ['punch', 'strip', 'punch', 'strip', 'punch', 'fin'][i], c: [[.85, .7, .64], [.95, .95, 1], [.8, .84, .95], [1, .95, .9], [.8, .7, .66], [.9, .95, 1]][i] }; });
  P.towers(near, { skip: (x, z) => z > 130 && Math.abs(x) < 100 }); P.towers(pen, { war: 0, doors: false }); await ctx.br();
  let i = 2; for (const [n, b] of pen.entries()) { const [[a, z0], [c], [, z1]] = b.p; i = W.wall(a, z1, c, z1, b.h, i, { board: n === 1 || n === 4 ? 1 : 0, step: 5.5 }); if (n === 2) i = W.wall(c, z1, c, z0, b.h, i, { step: 5 }); if (n === 3) i = W.wall(a, z0, a, z1, b.h, i, { step: 5 }); for (let x = a + 1.8; x < c - 1; x += 3.2) L.box(2.6, 2.3, .06, x, .55, z1 + .15, 'plain', q() < .7 ? [.95, .82, .55] : [.7, .88, .95]); }
  for (const b of near) { const [x, z] = midOf(b.p); if (z > 75 || z < -190) continue; if (z > -60 ? Math.abs(x) < 104 : Math.abs(x) < 60) i = W.dress(b, [0, z + (z > -60 ? 0 : 30)], i, { step: 8, board: .5, flat: z > -60 ? 1 : 0, face: .45 }); } await ctx.br();

  /* ── 바닥: 남북 큰길(차로 넷, 노란 가운데 줄), 넓은 보도 ── */
  P.floor('asphalt', -130, 130, -130, 80, { y: P.Y - .02, name: 'road' }); P.floor('asphalt', -420, 420, -460, 240, { y: P.Y - .08, step: 60, col: .8, name: 'far' });
  for (const s of [-1, 1]) { const R = (a, b, z0, z1) => P.pad('paver', [[s * a, z0], [s * b, z0], [s * b, z1], [s * a, z1]], { name: 'side', col: [.78, .76, .84] }); R(19, 66, -58, 74); R(12, 20, -190, -76); X.box(.3, .16, 132, s * 18.9, 0, 8, 'conc', [.5, .5, .48]); }
  for (const o of [-.16, .16]) P.lane(o, -200, 74, { gap: 0, w: .13, col: P.YELLOW }); for (const x of [-6, 6, -12, 12]) P.lane(x, -58, 74, {}); for (const x of [-17.6, 17.6]) P.lane(x, -58, 74, { gap: 0 });
  J.zebra(-18, -30, 18, -30, 5); J.zebra(-18, 36, 18, 36, 5); P.mark(.6, -24.6, 17, -24.1); P.mark(-17, 30, -.6, 30.5); for (const [x, z, r] of [[-9, 24, 0], [9, -16, Math.PI], [3, -46, 0]]) P.arrow(x, z, r);

  /* ── 철교: 아치 없는 납작한 짙은 초록 강철 거더, 붉은 벽돌 받침, 노란 높이 제한 틀 ── */
  const Z = -67.5, Y = 12, H = 28.5, G = [.11, .42, .3], GD = [.06, .24, .17], via = J.viaduct([[-300, Z], [300, Z]], { w: 10.5, y: Y, rail: 2, pier: 14, col: [.44, .42, .4], cut: [[300 - H, 300 + H]] });
  for (const z of [Z + 4.8, Z, Z - 4.8]) { X.box(H * 2, 3, .12, 0, Y - 3, z, 'plain', G); for (const y of [Y - 3.1, Y - .1]) X.box(H * 2, .16, .7, 0, y, z, 'plain', GD, { under: 1 }); if (z > Z) for (let x = -H + .8; x < H; x += 1.6) X.box(.16, 2.8, .4, x, Y - 2.95, z + .1, 'plain', Math.round((x + H) / 1.6) % 4 ? G : GD); }
  X.box(H * 2, .3, 10, 0, Y - .5, Z, 'plain', GD, { under: 1 }); for (const o of [-2.6, 2.6]) for (const e of [-.53, .53]) X.box(H * 2, .16, .08, 0, Y, Z + o + e, 'plain', [.42, .44, .46]);
  for (const y of [.55, 1.05]) X.box(H * 2, .07, .07, 0, Y + y, Z + 5.2, 'plain', G); for (let x = -H; x <= H; x += 1.6) X.box(.08, 1.1, .08, x, Y, Z + 5.2, 'plain', G); for (let x = -H; x <= H; x += 14.25) { for (const e of [-4.9, 4.9]) X.box(.2, 6.4, .2, x, Y, Z + e, 'plain', [.42, .44, .46]); X.box(.2, .25, 10, x, Y + 6.2, Z, 'plain', [.42, .44, .46]); }
  L.box(H * 2, .07, .08, 0, Y - 3.25, Z + 5.2, 'plain', [.35, .75, .6]);
  for (const s of [-1, 1]) { P.prism([[s * H, Z - 5.6], [s * (H + 5), Z - 5.6], [s * (H + 5), Z + 5.6], [s * H, Z + 5.6]], 0, Y - 3.1, 'brick', [1, .72, .66]); X.box(5.6, .6, 11.8, s * (H + 2.5), Y - 3.5, Z, 'conc', [.55, .52, .48]); for (const z of [Z + 5.75]) X.box(5.2, 1.2, .3, s * (H + 2.5), 0, z, 'conc', [.5, .48, .45]); }
  J.train(via, 226, 7, { y: Y, off: 2.6, col: [1.1, .82, .05] });
  // 멀리서도 보이게 전철의 노란 띠와 창 불빛을 한 겹 더(간판과 같은 밝기)
  for (let k = 0; k < 7; k++) { const x = 226 + k * 20.6 + 10 - 300, z = Z + 2.6 + 1.52; L.box(19.8, .42, .04, x, Y + 1.5, z, 'plain', [1.5, 1, .06]); L.box(19.8, .3, .04, x, Y + 3, z, 'plain', [1.5, 1, .06]); for (let j = 0; j < 7; j++) if ((k * 3 + j) % 6) L.box(j % 2 ? 2.5 : 1.1, .95, .04, x - 8.4 + j * 2.8, Y + 1.98, z, 'plain', [1.15, 1.05, .8]); }
  // 노란 높이 제한 틀
  { const z = -61.4, y = 8.6, YL = [.98, .72, .06], BK = [.07, .07, .08]; for (const s of [-1, 1]) for (let k = 0; k < 7; k++) X.box(.5, 1.25, .5, s * 25, k * 1.25, z, 'plain', k % 2 ? BK : YL); for (let k = 0; k < 25; k++) X.box(2.02, .8, .5, -24 + k * 2, y, z, 'plain', k % 2 ? BK : YL, { under: 1 }); const s = J.text('制限高 8.5m', { bg: '#f8c818', fg: '#14120e', edge: '#14120e', w: 248, h: 56 }); for (const x of [-10, 10]) { J.back(x, y - .3, z + .35, 0, 6.4, 1.45); J.panel(s, x, y - .3, z + .36, 0, 6.4, 1.45, 1.15); } }
  // 고가 아래 상가의 불빛
  for (const s of [-1, 1]) for (let x = 36; x < 150; x += 9) P.prism([[s * x, Z - 4.4], [s * (x + 8.6), Z - 4.4], [s * (x + 8.6), Z + 4.4], [s * x, Z + 4.4]], 0, 7.2, 'brick', [.9, .8, .75]);

  /* ── 거리 소품 ── */
  J.signal(-19.6, -26, 0); J.signal(19.6, 40, Math.PI); J.taxi(-9, -52, Q); J.taxi(4, -92, Q + .05); J.taxi(-10, -104, Q, [.2, .3, .12]); J.bus(9, -120, Q); J.taxi(10, 66, -Q); J.taxi(-74, 60, .2);
  for (const [x, z, r, c] of [[-33.6, 2, Q, 0], [-33.6, 3.2, Q, 1], [-33.6, 4.4, Q, 2], [37.4, -8, -Q, 1], [37.4, -9.2, -Q, 0], [62, 30, -Q, 0], [62, 31.2, -Q, 2], [-62, -20, Q, 1], [-62, -21.2, Q, 0]]) J.vend(x, z, r, [[.62, .1, .1], [.12, .22, .55], [.8, .8, .78]][c]);
  for (const [x, z, s, on] of [[-20.5, -4, 1, 1], [20.5, 4, -1, 1], [-20.5, 40, 1, 0], [20.5, -34, -1, 1], [-20.5, -40, 1, 1], [20.5, 56, -1, 1]]) P.lamp(x, z, { side: s, on });
  for (const [x, z, c, s] of [[-26, -26, 0xff5a3a, 22], [40, -24, 0x4ab8ff, 20], [-58, 24, 0xff4a9a, 18], [57, 8, 0xffb040, 18], [0, -58, 0x9affd8, 26]]) K.pool(groups.detail, x, z, s, s * .8, c, .24, P.Y + .035);
  // 별: 도쿄 밤하늘이라 드문드문
  /* ── 침공 흔적 ── */
  for (const [x, z, r] of [[4, -4, 3.6], [-12, 18, 2.8], [14, 36, 3], [-30, -24, 2.4], [30, 14, 2.6], [2, -50, 2.4]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-58, -28, 9, 6, 2], [60, -24, 7, 8, 2.2], [-61, 34, 5, 9, 1.5], [61, 50, 5, 9, 1.6], [-22, 64, 16, 5, 1.6]]) P.heap(x, z, w, d, h); P.debris(60, 57, 260);
  P.wreck(-3, 4, 1, 0); P.wreck(18, 62, .4, 1); P.fire(-3, 1, 4, 1.8); P.fire(-59, 1.4, -28, 1.8); P.smoke(-59, 3, -30, 3.6, 46, 11); P.smoke(90, 30, -150, 14, 100, 9);
  J.finish(); await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city: toCity(BLD, 71), tower: [], lamps: [], spawn: { A: [-56, 30], B: [14, -46] } }, sides: [], covers: toCovers(OBJ), cam: { el: [11, 15], lift: [.16, .3] },
  weather: { sky: { top: 0x060a22, mid: 0x161a48, horizon: 0x4a3c6c, ground: 0x0a0c12, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .2, stars: .9, clouds: .12, cloudColor: 0x241f40 },
    env: { background: 0x1c1f42, fog: { color: 0x25244a, near: 90, far: 900, backdropFar: 900 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  off: OFF, wetFloor: { holes: [], w: 128, d: 130, x: 0, z: -4 }, license: LICENSE, builders: tokyoBuilders(NAMES), build,
};
