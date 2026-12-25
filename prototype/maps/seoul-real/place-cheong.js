// 둘째 스테이지 "끊어진 다리" = 청계천(2026-12-25, 기준 그림 design/seoul-places/청계천-끊어진다리.png).
// 해가 지는 쪽(북쪽)으로 곧게 뻗은 돌벽 물길, 양쪽 찻길과 단풍 가로수, 그 뒤로 늘어선 유리 고층 건물.
//   위: 물길 양쪽 찻길. 아래: 3.6m 낮은 물 바닥(무너진 돌벽 비탈로 오르내림). 물가의 돌난간이 탄을 절반쯤 막아 줌
//   건너는 곳(남쪽부터): 비탈 둘(z 34) · 돌다리(z 7.2, 한쪽이 끊김) · 찻길 다리(z -21.6) · 비탈 둘(z -50)
import { GLASS } from '../kit/war-skin.js';
import { streetPlan } from './city-plan.js';
import { HEIGHT, raiseStreet, raiseSides } from './height.js';

const X = 8, bank = (id, x, z, len) => ({ id, type: 'bank', name: '물길 돌난간', pos: [x, 0, z], rotY: 0, size: [1.3, 1.9, len], hp: 160, block: .45, destructible: true });

// 낮은 건물은 벽돌과 미장, 높은 건물은 유리(다섯에 하나는 벽돌)
const dress = o => { const g = GLASS.glass, low = [1, 4, 3, 1]; o.style = o.floors > 6 && o.seed % 5 ? g[o.seed % g.length] : low[o.seed % low.length]; o.lit = Math.min(o.lit ?? 0, .09); };
const OPEN = [-26, 26], TALLER = { ...HEIGHT, front: [9, 16], back: [[13, 20], [15, 24], [17, 28], [18, 30], [18, 32], [20, 34]], side: { near: [8, 14], far: [14, 26], from: 135 } };
const L = -1, R = 1, B1 = 0, B2 = 2, B3 = 5, RED = 1, RED2 = 4, STONE = 3;   // 왼쪽·오른쪽, 벽 종류(kit/war-skin.js GLASS)

const CHEONG = {
  open: OPEN,
  plan: { av: 26, cross: [-31, 31], roads: [7.2, -21.6], walks: [30.4, 14, -15.4], spawn: { A: [-31, 46], B: [31, 42] },
    // 물길 왼쪽 앞은 큰 광고판이 걸린 유리 고층, 오른쪽 앞은 5층 벽돌 상가(기준 그림과 같은 짜임). 둘째 줄은 반대로 두어 두 편이 비슷하게. 4족이 오르는 낮은 옥상(위층 2 이하)은 물길에서 한 줄 떨어진 네 채
    city: [[26, 21.6, 5, 4, 3, { side: L, fix: 11, style: B1, big: '매운바람 라면' }], [26, 21.6, 5, 4, 3, { side: R, fix: 4, style: RED }], [58, 21.6, 5, 4, 2, { side: L, style: STONE }], [58, 21.6, 5, 4, 2, { side: R, style: RED2, id: 'lowE' }], [90, 21.6, 3, 4, 4, { fix: 8, style: RED }],
      [26, -7.2, 5, 4, 3, { side: L, fix: 4, style: STONE, id: 'lowW' }], [26, -7.2, 5, 4, 3, { side: R, fix: 12, style: B2 }], [58, -7.2, 5, 4, 3, { side: L, fix: 8, style: RED2 }], [58, -7.2, 5, 4, 3, { side: R, fix: 9, style: B3 }], [90, -7.2, 3, 4, 3, { fix: 10, style: B1 }],
      [26, -36, 5, 4, 4, { side: L, fix: 12, style: B3 }], [26, -36, 5, 4, 4, { side: R, fix: 10, style: B1 }], [58, -36, 5, 4, 1, { side: L, style: RED, id: 'farW' }], [58, -36, 5, 4, 1, { side: R, style: STONE, id: 'farE' }], [90, -36, 3, 4, 3, { fix: 9, style: B2 }]],
    alley: [], tower: [['lowW', 20], ['lowE', -19], ['farE', -22], ['farW', 17]],
    lamps: [[10.2, 48.5], [10.2, 29.6], [10.2, 17], [10.2, -4], [10.2, -33], [10.2, -57], [43.6, 29.6], [75.6, 29.6], [56.4, 13.6], [88, 13.6], [56.4, -15.2], [75.6, -28], [88, -28]] },
  canal: { x0: -X, x1: X, z1: 51, zf: -62, z0: -176, size: { water: -3.05, bed: -3.6, ledge: -2.5, ledgeW: 3 }, sun: [1, .5, .16],
    decks: [[-21.6, 16], [-92, 14]],
    arches: [[44.5, 7, [[4, 10], [5, 10], [4, 11], [5, 10], [4, 10]]], [7.2, 9, [[5, 10], [6, 9], [6, 8], 0, 0]], [-70, 5, [[5, 8], [5, 9], [6, 9], [6, 9], [6, 8]]], [-128, 5]],
    breach: [[-1, 34.4, 8], [1, 34.4, 8], [-1, -50, 8], [1, -50, 8], [1, -4, 5]],
    blasts: [[-8, 34, 8], [8, 35, 8], [2, 8, 5], [-8, -50, 7], [8, -49, 7], [7, -4, 5], [-1, 44, 6]], fires: [[4.6, 5.4, 1.8], [-4.8, -47, 2.2], [4.6, 41, 1.6], [-5.6, 31.6, 1.4]],
    cars: [[-30.8, -3.2, 1.35, 0], [2.4, 3.4, 1.9, 1], [-44, 3.8, .5, 0, 1], [47.6, 3.4, .8, 1]],
    noRail: [[1, 16.5, 29], [-1, 16.5, 25.5], [1, -40, -31], [-1, -40, -31], [-1, -12, -3], [1, -12, -3]], southOpen: true,
    river: { x: 13, z0: 61.4, z1: 77, w: 6.6, cut: [[6, 10], [6, 9], [7, 9], 0, 0], heaps: [[-19, 6, 3.6], [33, 5, 3], [-52, 5, 3.4]], cars: [[-9, 65.6, .5, -4.35, 0], [27, 66.6, 2.2, -4.6, 1]], fires: [[-15.4, 65.4, -3.6, 2.4], [24, 65.4, -3.7, 1.8]] },
    covers: [bank('cnlW1', -X - .4, 21, 8), bank('cnlE1', X + .4, 21, 8), bank('cnlW2', -X - .4, -7.4, 8), bank('cnlE2', X + .4, -9.4, 6), bank('cnlW3', -X - .4, -35.6, 8), bank('cnlE3', X + .4, -35.6, 8),
      { id: 'cnlBus', type: 'busfall', name: '물길로 떨어진 버스', pos: [6.6, 0, 27], rotY: 0, size: [10.2, 3.2, 2.8], hp: 220, block: .8, destructible: true }] },
  skin: GLASS,

  street({ WIDE, TNR }) {
    const p = streetPlan({ seed: 9, canal: [OPEN[0] + 3.4, OPEN[1] - 3.4], gaps: [[-58, -42], [42, 58]] }, TNR, 112);
    raiseStreet(p, TALLER); raiseSides(WIDE.sides, TALLER); [...p.front, ...p.back, ...WIDE.sides].forEach(dress); return p;
  },

  build({ WC, g, rnd }) {
    const G = new WC.Geo(), q = rnd(57), zt = 0;
    // 가로수: 줄기와 가지 + 흩어진 잎 조각. 길을 막지 않게 돌난간 옆과 싸우는 구역 바깥에만
    const leafC = [[1, .5, .1], [.92, .38, .08], [1, .62, .16], [.72, .3, .1], [.55, .26, .1]];
    const tree = (x, z, h, n, bare = 0) => { const Z = z + zt, y0 = .2, col = [.11, .08, .065], near = n > 400; G.cyl(.21, .13, h * .52, x, y0, Z, col, 7); const cy = y0 + h * .66, R = h * .36;
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + q(), t = .5 + q() * .45; G.box(.1, h * .42, .1, x + Math.cos(a) * R * .42, y0 + h * .4, Z + Math.sin(a) * R * .42, 'plain', col, { rz: -Math.cos(a) * t, rx: Math.sin(a) * t }); }
      for (let i = 0; i < n * (1 - bare); i++) { const a = q() * 6.28, u = q() * 2 - 1, r = R * (.45 + .6 * Math.sqrt(q())), w = Math.sqrt(1 - u * u), p = [x + Math.cos(a) * r * w, cy + u * r * .72, Z + Math.sin(a) * r * w], s = near ? .06 + q() * .085 : .14 + q() * .18, k = (.5 + .5 * (u * .5 + .5)) * (.75 + q() * .5), c = leafC[Math.floor(q() * 5)].map(v => v * k), b = q() * 6.28, t = (q() - .3) * 1.4, U = [Math.cos(b) * s * .62, 0, -Math.sin(b) * s * .62], V = [Math.sin(b) * Math.sin(t) * s, Math.cos(t) * s, Math.cos(b) * Math.sin(t) * s];
        G.poly([[p[0] - U[0], p[1], p[2] - U[2]], [p[0] - V[0], p[1] - V[1], p[2] - V[2]], [p[0] + U[0], p[1], p[2] + U[2]], [p[0] + V[0], p[1] + V[1], p[2] + V[2]]], 'plain', [[.2, .5], [.4, .3], [.6, .5], [.4, .7]], c); }
      for (let i = 0; i < 26; i++) { const a = q() * 6.28, r = q() * R * 1.5; G.box(.17, .02, .13, x + Math.cos(a) * r, .22, Z + Math.sin(a) * r, 'plain', leafC[i % 5].map(v => v * .7), { ry: a }); } };
    for (const [z, l, r] of [[25.6, 1, 0], [24.4, 0, 1], [18.6, 1, 1], [-5.2, 1, 0], [-10, 1, 1], [-32.6, 0, 1], [-38.4, 1, 1]]) { if (l) tree(-X - 2.1, z, 6.4 + q() * 1.2, 1300, q() * .35); if (r) tree(X + 2.1, z, 6.8 + q() * 1.4, 1400, q() * .15); }
    for (let z = -64; z > -170; z -= 8.5 + q() * 2) for (const s of [-1, 1]) if (Math.abs(z + 92) > 9) tree(s * (X + 2.1), z, 6.6 + q() * 1.6, z > -110 ? 130 : 60);
    // 물 바닥: 큰 바위, 갈대, 무너진 다리 돌
    const S = CHEONG.canal.size, rock = (x, z, r) => G.chunk(r, x, 9, z + zt, q, [.34, .33, .31]);
    const at = (y, f) => { const m = G.P.length; f(); for (let j = m + 1; j < G.P.length; j += 3) G.P[j] += y - 9; };   // chunk 는 높이 0 아래를 잘라내므로 위에서 만들어 내림
    for (let i = 0; i < 46; i++) { const z = 49 - i * 2.4 + q() * 2; if (Math.abs(z + 21.6) < 9) continue; at(S.water + .05, () => rock((q() - .5) * 9, z, .3 + q() * q() * 1.1)); }
    for (const [bx, bz, n] of [[0, 44.5, 26], [-1, 8, 18], [0, -70, 14]]) for (let i = 0; i < n; i++) at(S.water + .1, () => G.chunk(.4 + q() * .9, bx + (q() - .5) * 8, 9, bz + (q() - .5) * 10 + zt, q, [.5, .48, .44]));
    for (let i = 0; i < 260; i++) { const s = q() < .5 ? -1 : 1, z = 49 - q() * 110, x = s * (X - S.ledgeW + (q() - .5) * .9); if (Math.abs(z + 21.6) < 9 || Math.sin(z * .37 + s) < -.25) continue; for (let k = 0; k < 5; k++) { const c = .75 + q() * .5; G.box(.035, .7 + q() * 1.1, .035, x + (q() - .5) * .5, S.water, z + zt + (q() - .5) * .8, 'plain', [.42 * c, .3 * c, .14 * c], { rz: (q() - .5) * .5, rx: (q() - .5) * .5 }); } }
    // 물가 산책로의 판석(실제로 물 양옆에 있음), 물을 건너는 징검다리, 찻길 다리를 받친 광통교식 네모 돌기둥 줄과 연꽃 봉오리 기둥머리(docs/cities/서울/고증.md)
    { const p = rnd(23), hot = (x, z) => CHEONG.canal.blasts.some(([a, b, r]) => Math.hypot(x - a, z - b) < r * .75) || CHEONG.canal.breach.some(([s, c, w]) => s === Math.sign(x) && Math.abs(z - c) < w / 2 + 1), under = z => CHEONG.canal.decks.some(([c, w]) => Math.abs(z - c) < w / 2 + .3);
      for (const s of [-1, 1]) for (let z = 50; z > -88;) { const L = 1.2 + p() * .7; for (let k = 0; k < 2; k++) { const x = s * (X - S.ledgeW + .72 + k * 1.3), zc = z - L / 2; if (hot(x, zc) || under(zc) || p() < .05) continue; const v = .58 + p() * .16; G.box(1.22, .07, L - .09, x, S.ledge, zc + zt, 'conc', [v, v * .985, v * .94]); } z -= L; }
      for (const z0 of [16.4, -42]) for (let x = -4.6; x < 4.7; x += 1.32) if (p() > .08) G.box(.86, .75, 1.15 + p() * .3, x, S.water - .4, z0 + (p() - .5) * .3 + zt, 'conc', [.62, .6, .56], { ry: (p() - .5) * .16 });
      const [dz, dw] = CHEONG.canal.decks[0]; for (let r = 0; r < 6; r++) for (let x = -6.6; x < 6.7; x += 1.65) { const z = dz + dw / 2 - .7 - r * (dw - 1.4) / 5; G.box(.72, .3 - S.bed - .95, .72, x, S.bed, z + zt, 'conc', [.66 - (r % 5 ? .2 : 0), .64 - (r % 5 ? .2 : 0), .6 - (r % 5 ? .2 : 0)]); }
      for (const e of [-1, 1]) { const z = dz + e * (dw / 2 + .06) + zt; G.box(X * 2, .42, .3, 0, -.95, z, 'conc', [.7, .68, .63]); for (let x = -X + .8; x < X; x += 1.6) { G.box(1.52, .5, .34, x, -.5, z, 'conc', [.74, .72, .67]); } for (const x of [-7.6, -3.8, 0, 3.8, 7.6]) { const zz = z - e * .35; G.box(.46, 1.45, .46, x, .2, zz, 'conc', [.72, .7, .65]); G.cyl(.16, .3, .22, x, 1.65, zz, [.74, .72, .67], 8); G.cyl(.3, .04, .42, x, 1.87, zz, [.78, .75, .7], 8); } } }
    // 무너진 비탈 어귀의 건물 잔해
    for (const [x, z, w, d, h] of [[-13, 30.6, 6, 3, 1], [13.5, 38.6, 6, 3.4, 1.2], [-13, -55, 5, 3, .9], [13.4, -45.6, 5, 3, 1]]) WC.heap(G, x, z + zt, w, d, h, q, 14, [1, 1, 1], .1);
    // 사람 크기를 알려 주는 것(기체가 얼마나 큰지 견주는 자): 건물 쪽 보도에만 세워 싸우는 길을 막지 않음
    const y0 = .2, dk = [.09, .1, .12], gy = [.3, .32, .34], b = (w, h, d, x, y, z, c, e, n = 'plain') => G.box(w, h, d, x, y0 + y, z + zt, n, c, e);
    // 신호등(높이 5.6m, 등 하나 0.35m)과 보행 신호(2.4m)
    for (const [s, z, on] of [[-1, 28.9, 0], [1, 15, 0], [-1, -14.4, 2], [1, -28.8, 0]]) { const x = s * 24.6; b(.18, 5.6, .18, x, 0, z, gy); b(4.6, .12, .12, x - s * 2.3, 5.4, z, gy); b(1.35, .46, .26, x - s * 4, 5.15, z, dk); for (let k = 0; k < 3; k++) b(.3, .3, .04, x - s * 4 - .42 + k * .42, 5.23, z + .15, k === on ? [[1.6, .2, .12], [1.5, .9, .1], [.2, 1.4, .6]][k] : [.05, .05, .06]); b(.3, .62, .22, x - s * .1, 2.2, z + .2, dk); b(.2, .2, .03, x - s * .1, 2.52, z + .33, [1.3, .16, .1]); }
    // 버스 정류장(높이 2.5m, 의자 0.45m)과 노선 기둥
    for (const [s, z] of [[1, -36], [-1, 20.6]]) { const x = s * 24.7; for (const k of [-1.9, 1.9]) b(.09, 2.4, .09, x + s * .5, 0, z + k, gy); b(1.6, .1, 4.4, x, 2.4, z, [.2, .24, .27], { rz: s * -.04 }); b(.04, 1.3, 3.6, x + s * .5, .75, z, [.16, .22, .24]); b(.4, .06, 2.6, x + s * .2, .42, z, [.36, .26, .16]); for (const k of [-1.1, 1.1]) b(.3, .42, .06, x + s * .2, 0, z + k, dk); b(.07, 2.7, .07, x - s * .7, 0, z + 2.7, gy); b(.06, .5, .42, x - s * .7, 2.2, z + 2.7, [.1, .24, .5]); }
    // 볼라드(0.9m), 쓰레기통, 넘어진 자전거, 도로 고깔
    for (const s of [-1, 1]) for (const z of [15.4, 16.9, 18.4, 26.6, -1.4, -2.9, -12.4, -30.2, -31.7]) { const lean = q() < .3 ? (q() - .5) * .9 : 0; b(.16, .9, .16, s * 23.95, 0, z, [.34, .34, .33], { rz: lean }); b(.17, .1, .17, s * 23.95 - Math.sin(lean) * .7, .68, z, [.8, .6, .12], { rz: lean }); }
    for (const [x, z] of [[24.9, 26], [-24.9, 25.6], [24.9, -4], [-24.9, -10.8]]) { b(.5, .85, .5, x, 0, z, [.14, .2, .18]); b(.56, .08, .56, x, .85, z, dk); }
    for (const [x, z, a] of [[-24.8, -4.6, .3], [24.8, -11.4, 1.9], [9.9, 11.8, .8]]) { const c = Math.cos(a), d = Math.sin(a); for (const k of [-.52, .52]) for (let i = 0; i < 8; i++) { const t = i / 8 * 6.28; b(.26, .04, .04, x + k * c + Math.cos(t) * .3 * c - Math.sin(t) * .3 * d, .08, z - k * d - Math.cos(t) * .3 * d - Math.sin(t) * .3 * c, dk, { ry: a + t + 1.57 }); } b(.95, .05, .05, x, .14, z, [.5, .12, .1], { ry: a }); b(.05, .05, .5, x + .3 * c, .16, z - .3 * d, gy, { ry: a }); }
    for (const [x, z] of [[12.2, 38.8], [13.4, 37.6], [14.9, 37], [-12.4, 38.4], [-13.8, 37.4], [22.2, -26.4], [-21.6, 9.4]]) { b(.38, .04, .38, x, -.1, z, dk); b(.24, .24, .24, x, -.06, z, [.85, .26, .06]); b(.17, .2, .17, x, .18, z, [.85, .84, .8]); b(.1, .22, .1, x, .38, z, [.85, .26, .06]); }
    const m = G.mesh(WC.wallM); m.name = 'cheong'; g.add(m);
  },
};
export default CHEONG;
