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
      for (let i = 0; i < n * (1 - bare); i++) { const a = q() * 6.28, u = q() * 2 - 1, r = R * (.45 + .6 * Math.sqrt(q())), w = Math.sqrt(1 - u * u), p = [x + Math.cos(a) * r * w, cy + u * r * .72, Z + Math.sin(a) * r * w], s = near ? .09 + q() * .13 : .14 + q() * .18, k = (.5 + .5 * (u * .5 + .5)) * (.75 + q() * .5), c = leafC[Math.floor(q() * 5)].map(v => v * k), b = q() * 6.28, t = (q() - .3) * 1.4, U = [Math.cos(b) * s * .62, 0, -Math.sin(b) * s * .62], V = [Math.sin(b) * Math.sin(t) * s, Math.cos(t) * s, Math.cos(b) * Math.sin(t) * s];
        G.poly([[p[0] - U[0], p[1], p[2] - U[2]], [p[0] - V[0], p[1] - V[1], p[2] - V[2]], [p[0] + U[0], p[1], p[2] + U[2]], [p[0] + V[0], p[1] + V[1], p[2] + V[2]]], 'plain', [[.2, .5], [.4, .3], [.6, .5], [.4, .7]], c); }
      for (let i = 0; i < 14; i++) { const a = q() * 6.28, r = q() * R * 1.5; G.box(.3, .02, .22, x + Math.cos(a) * r, .22, Z + Math.sin(a) * r, 'plain', leafC[i % 5].map(v => v * .7), { ry: a }); } };
    for (const [z, l, r] of [[25.6, 1, 0], [24.4, 0, 1], [18.6, 1, 1], [-5.2, 1, 0], [-10, 1, 1], [-32.6, 0, 1], [-38.4, 1, 1]]) { if (l) tree(-X - 2.1, z, 6.4 + q() * 1.2, 760, q() * .35); if (r) tree(X + 2.1, z, 6.8 + q() * 1.4, 820, q() * .15); }
    for (let z = -64; z > -170; z -= 8.5 + q() * 2) for (const s of [-1, 1]) if (Math.abs(z + 92) > 9) tree(s * (X + 2.1), z, 6.6 + q() * 1.6, z > -110 ? 130 : 60);
    // 물 바닥: 큰 바위, 갈대, 무너진 다리 돌
    const S = CHEONG.canal.size, rock = (x, z, r) => G.chunk(r, x, 9, z + zt, q, [.34, .33, .31]);
    const at = (y, f) => { const m = G.P.length; f(); for (let j = m + 1; j < G.P.length; j += 3) G.P[j] += y - 9; };   // chunk 는 높이 0 아래를 잘라내므로 위에서 만들어 내림
    for (let i = 0; i < 46; i++) { const z = 49 - i * 2.4 + q() * 2; if (Math.abs(z + 21.6) < 9) continue; at(S.water + .05, () => rock((q() - .5) * 9, z, .3 + q() * q() * 1.1)); }
    for (const [bx, bz, n] of [[0, 44.5, 26], [-1, 8, 18], [0, -70, 14]]) for (let i = 0; i < n; i++) at(S.water + .1, () => G.chunk(.4 + q() * .9, bx + (q() - .5) * 8, 9, bz + (q() - .5) * 10 + zt, q, [.5, .48, .44]));
    for (let i = 0; i < 260; i++) { const s = q() < .5 ? -1 : 1, z = 49 - q() * 110, x = s * (X - S.ledgeW + (q() - .5) * .9); if (Math.abs(z + 21.6) < 9 || Math.sin(z * .37 + s) < -.25) continue; for (let k = 0; k < 3; k++) { const c = .75 + q() * .5; G.box(.07, .8 + q() * 1.1, .07, x + (q() - .5) * .6, S.water, z + zt + (q() - .5) * .8, 'plain', [.5 * c, .33 * c, .13 * c], { rz: (q() - .5) * .5, rx: (q() - .5) * .5 }); } }
    // 무너진 비탈 어귀의 건물 잔해
    for (const [x, z, w, d, h] of [[-13, 30.6, 6, 3, 1], [13.5, 38.6, 6, 3.4, 1.2], [-13, -55, 5, 3, .9], [13.4, -45.6, 5, 3, 1]]) WC.heap(G, x, z + zt, w, d, h, q, 14, [1, 1, 1], .1);
    const m = G.mesh(WC.wallM); m.name = 'cheong'; g.add(m);
  },
};
export default CHEONG;
