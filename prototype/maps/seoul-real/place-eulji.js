// 잿빛 골목 = 을지로. 기준 그림: 윤호가 고른 시안(2026-12-25 "저거를 스탠다드로 맵 제작").
// 건물 자리와 높이는 Overture Maps·OpenStreetMap 자료(ODbL)를 전투에 맞게 줄여 옮김: 58m 업무 건물, 44m·51m 상가 두 채, 낮은 벽돌 가게 줄.
// 실제 건물과 똑같이 만들지 않고, 간판은 모두 maps/ads/ads.js 의 지어낸 상호(광고 칸).
//   전장 좌표(m): x 오른쪽, z 앞(카메라 쪽). 가운데 대로 x ±17 이 북쪽 멀리까지 이어짐. 모든 길 폭 16m 이상
import { NIGHT } from '../kit/war-skin.js';
import { openGaps } from './city-plan.js';

const TILE = 0, BRICK = 1, CONC = 2, BEIGE = 3, DARK = 4, GREY = 5;
const styles = [
  { base: '#a29c8f', trim: '#7c766b', kind: 'brick', dirt: '#1d1b16' }, { base: '#6a4a3d', trim: '#57473d', kind: 'brick', dirt: '#17110e' }, { base: '#8a877f', trim: '#6b6962', kind: 'conc', dirt: '#171613' },
  { base: '#8d8472', trim: '#6b6455', kind: 'brick', dirt: '#1c1810' }, { base: '#5c4238', trim: '#4b3b34', kind: 'brick', dirt: '#150f0e' }, { base: '#74776f', trim: '#595c58', kind: 'panel', dirt: '#13161a' },
];

/* 두 편의 발자국은 거울처럼 같고(공평), 높이와 겉모습만 다름. 위층 2층 이하는 4족이 오르는 옥상(6~11m).
   대로변 A(가게 줄)·B·C 는 정면이 대로를 보게 돌려 세움(turn -1). D·E 는 뒷골목 건물 */
const R = { side: 1 }, L = { side: -1 }, AV = { turn: -1 };
// 색이 시안과 맞는 광고를 고름. ads.js 에서 그 광고가 빠지면 아무 광고나
const adOf = (A, id) => A.list.find(b => b.id === id) || A.pick(id.length);
const city = [
  [17, 47.2, 8, 3, 1, { ...L, ...AV, id: 'rowL', style: BRICK, hurt: 1, hp: 620 }], [17, 47.2, 8, 3, 1, { ...R, ...AV, id: 'rowR', style: BEIGE, hurt: 1, hp: 620 }],
  [17, -.8, 8, 5, 2, { ...L, ...AV, id: 'midL', style: BRICK, hurt: 0, hp: 860 }],
  [17, -.8, 8, 5, 17, { ...R, ...AV, id: 'office', fix: 17, style: TILE, hp: 860, tank: 2, core: .3, bites: [[1, 27, .1, 6.6], [1, 17, .5, 6], [1, 10.5, -.2, 3.6], [-.5, 57, 1, 5.4], [.55, 41, 1, 3.4]] }],
  [17, -45.6, 9, 4, 3, { ...L, ...AV, id: 'farL', fix: 3, style: DARK, hurt: 2, hp: 900 }], [17, -45.6, 9, 4, 4, { ...R, ...AV, id: 'farR', fix: 4, style: BRICK, hurt: 1, hp: 900 }],
  [49, 36, 5, 5, 2, { ...L, id: 'd1L', style: BEIGE, hurt: 1, hp: 700 }], [49, 36, 5, 5, 2, { ...R, id: 'd1R', style: BRICK, hurt: 1, hp: 700 }],
  [49, -.8, 5, 8, 3, { ...L, id: 'tile4', fix: 4, style: TILE, hurt: 1, hp: 800, tank: 2 }], [49, -.8, 5, 8, 3, { ...R, id: 'd2R', fix: 7, style: CONC, hurt: 2, hp: 800 }],
  [49, -45.6, 5, 5, 2, { ...L, id: 'd3L', style: CONC, hurt: 0, hp: 700 }], [49, -45.6, 5, 5, 2, { ...R, id: 'd3R', style: DARK, hurt: 1, hp: 700 }],
  [81, 36, 5, 5, 4, { ...L, fix: 5, style: DARK, hurt: 2, hp: 760 }], [81, 36, 5, 5, 4, { ...R, fix: 4, style: GREY, hurt: 1, hp: 760 }],
  [81, -.8, 5, 8, 6, { ...L, fix: 21, id: 'e2L', style: TILE, hurt: 1, hp: 760 }], [81, -.8, 5, 8, 2, { ...R, style: BEIGE, hurt: 0, hp: 760 }],
  [81, -45.6, 5, 5, 6, { ...L, fix: 9, style: BEIGE, hurt: 1, hp: 760 }], [81, -45.6, 5, 5, 6, { ...R, fix: 8, style: TILE, hurt: 2, hp: 760 }],
];

// 거리 엄폐물이 놓일 자리(변형 a·b·c의 엄폐물을 차례로 놓음). 앞의 하나는 대로 한가운데, 나머지는 가운데 점 대칭으로 둘씩
const SPOTS = {
  a: [[0, 20, 0], [-9, 38, 1.4], [9, 2, 1.4], [8.5, 50, .2], [-8.5, -10, .2], [-24, 20, 1.57], [24, 20, 1.57], [-10.5, -31, .5], [10.5, 26, .5], [37, 45, 0], [-37, -5, 0], [-57, 20, 0], [57, 20, 0], [0, -48, 0]],
  b: [[0, 4, 0], [9.5, 32, 1.57], [-9.5, 8, 1.57], [-8, 50, .3], [8, -14, .3], [-26, 22, .4], [26, 18, .4], [9, -34, .2], [-9, 26, .2], [37, 6, 1.57], [-37, 36, 1.57], [57, -22, 0], [-57, -22, 0], [0, -52, 0]],
  c: [[0, 34, 0], [-10, 18, .8], [10, 22, .8], [9, 48, 1.57], [-9, -6, 1.57], [-37, 20, 0], [37, 20, 0], [8, -8, .3], [-8, 48, .3], [-30, -22, 0], [30, -22, 0], [-72, 20, 1.57], [72, 20, 1.57], [0, -34, 0]],
};

// 거리 엄폐물을 실제 치수로(2026-12-25 윤호 "로봇크기 비율. 전장에 어울리는지"). 기체 키가 약 8m라 옆에 선 물건의 크기가 곧 기체의 크기로 읽힘
//   방호벽 높이 1.0m(예전 1.8), 경비 초소 2.9m(4.2), 승합차 길이 5.1·높이 1.95m(4.0·2.4). 막는 비율과 내구도는 그대로
const REAL = { jersey: [8, 1.05, 2.2], stripe: [6, 1.05, 1], guard: [2.6, 2.9, 2.6], van: [5.1, 1.95, 2] };
function realSize(L) { const i = L.findIndex(c => c.type === 'blocks'), out = L.map((c, k) => k === i ? { ...c, id: 'cityBus', type: 'bus', name: '멈춰 선 시내버스', size: [11, 3.2, 2.5], hp: 260, destructible: true } : REAL[c.type] ? { ...c, size: REAL[c.type] } : c);
  if (i > 2) [out[2], out[i]] = [out[i], out[2]]; return out; }   // 버스는 교차로 가까이(앞자리)에

// 전장 바깥 동서쪽: 왼쪽 멀리 고층 업무 건물(시안 왼쪽 끝), 나머지는 낮은 을지로 골목
function sides() { const O = []; let n = 700; const add = (x, z, nx, nz, floors, style, e = {}) => O.push({ x, z: z - 65, nx, nz, floors, style, seed: n++, ruin: 0, lit: 0, tone: .95, ry: 0, ...e });
  add(-121, -46, 9, 6, 24, TILE); add(122, -50, 8, 6, 18, GREY); add(-116, 2, 5, 6, 4, BRICK); add(116, 4, 5, 6, 5, TILE); add(-114, 38, 4, 5, 2, BEIGE); add(115, 36, 4, 5, 3, DARK);
  add(-138, 24, 6, 5, 7, CONC, { ruin: 7 }); add(139, 20, 6, 5, 9, BEIGE, { ruin: 6 }); add(-160, -20, 8, 5, 13, CONC); add(161, -24, 8, 5, 15, BEIGE); add(-172, 30, 7, 5, 5, DARK); add(172, 28, 7, 5, 6, BRICK);
  for (const [x, f] of [[-90, 4], [-58, 3], [-26, 5], [6, 4], [38, 3], [70, 6], [102, 4]]) add(x, 128, 8, 3, f, (n * 5) % 6, { ry: Math.PI });   // 카메라 뒤쪽 거리: 뒤돌아봐도 빈 땅이 아니게
  return O; }

export default {
  weather: { env: { background: 0x92999b, fog: { color: 0x92999b, near: 70, far: 560, backdropFar: 560 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } },
    sky: { top: 0x4f565d, mid: 0x6e757a, horizon: 0xa3a8a9, ground: 0x45443f, sunDir: [-.5, .62, -.6], sunColor: 0xb4b8b8, sunSize: 300, sunGlow: .1, stars: 0, clouds: 1, cloudColor: 0x5a6167 } },
  mood: { road: '#1b1c1e', mark: .62, light: { key: [1.02, 1.02, 1], fill: [.6, .68, .78], amb: [.9, .96, 1.04] } },
  skin: { key: 'eulji', styles, win: { x0: .15, x1: .85, y0: .26, y1: .78 }, look: [.94, .91, .85], broken: .36, burnt: .87, cap: .5, green: [.62, .66, .62] },
  off: { front: 1, back: 1, towers: 1, lamps: 1, rail: 1, cars: 1, brook: 1, props: 1, cross: 1, south: 1 },
  plan: { av: 17, lanes: [-10.2, -6.8, -3.4, 3.4, 6.8, 10.2], roads: [22, -22.4], walks: [33, 9.6, -11.4, -33.2], cross: [-8, 8], city, alley: [], tower: [['tile4', 22], ['d3R', -30]],
    lamps: [[15.3, 37], [15.3, 9], [15.3, -16], [15.3, -34], [34.5, 28.4], [66.5, 12.4], [66.5, -14]], spawn: { A: [-30, 20], B: [30, 20] } },
  sides: sides(),
  data: d => ({ ...d, channel: [], water: [], bridges: [], roads: [], marks: [], near: [] }),
  covers: (VR, W) => { const S = SPOTS[VR.id.split('/')[1]] || SPOTS.a, L = realSize(VR.covers.slice(0, S.length)).map((c, i) => ({ ...c, pos: [S[i][0], 0, S[i][1]], rotY: S[i][2] })); return openGaps(L, W.covers, 0, { spawn: Object.values(W.field.spawn) }); },

  // 시내버스(길이 11m)와 승합차(5.1m): 실제 치수. 단계 0~1 서 있음, 2 주저앉음, 3 납작한 잔해
  builders: ({ THREE, K, WC, Q }) => { const toon = c => new THREE.MeshToonMaterial({ color: c, gradientMap: K.grad }), glass = new THREE.MeshBasicMaterial({ color: 0x1b2833 }), dk = toon(0x15181e);
    const flat = (g, st) => { g.scale.y = st === 3 ? .24 : st === 2 ? .72 : 1; g.rotation.z = st === 2 ? .035 : 0; }, soot = st => ({ k: st > 1 ? .45 : .9, soot: st ? .9 : .5, seed: 7 });
    return {
      bus(g, c, st) { const b = Q.bus(g, 0, 0, 0, { num: '143', on: false, color: st > 1 ? 0x2a2622 : 0x2c5a94 }); flat(b, st); WC.paint(b, soot(st)); if (st === 1) K.cracks(g, 2, 1.7, 1.29, 2.4, 1); if (st > 1) K.decal(g, 'scorch', 0, 0, 13, 6); },
      van(g, c, st) { const [w] = c.size, b = new THREE.Group(), body = toon(st > 1 ? 0x2c2a28 : c.pos[0] < 0 ? 0x74777a : 0x46586a), B = (...a) => K.box(b, ...a); g.add(b); K.blob(g, 0, 0, w + 1, 3, .5);
        B(w, .72, 1.84, 0, .3, 0, body); B(w * .86, .5, 1.72, -w * .06, 1.02, 0, glass); B(w * .82, .34, 1.74, -w * .08, 1.5, 0, body); B(w * .78, .08, 1.6, -w * .08, 1.84, 0, body); for (const x of [-2.2, -.85, .45]) B(.12, .52, 1.76, x, 1.01, 0, body); B(.9, .42, 1.5, w / 2 - .62, .98, 0, glass, { rz: -.55 }); B(w + .08, .16, 1.88, 0, .3, 0, dk);
        for (const x of [-1.6, 1.6]) for (const z of [-.86, .86]) K.cyl(b, .33, .33, .22, x, .3, z, dk, 12, { rx: Math.PI / 2 }); for (const z of [-.68, .68]) { B(.05, .16, .34, w / 2 + .01, .74, z, toon(0xb8b4a4)); B(.05, .34, .14, -w / 2 - .01, .78, z, toon(0x6a2420)); }
        flat(b, st); WC.paint(b, soot(st)); if (st > 1) K.decal(g, 'scorch', 0, 0, 7, 4.4); },
    }; },

  // 간판: 저절로 걸린 것에 시안의 자리를 더함. 낮은 가게 줄에도 세로 간판을, 58m 건물에는 대로 쪽 큰 광고판
  signs(o, c, A) { if (!A) return null; const S = o.signs, W = o.nx * 3.2, put = (id, kind, x, y, w, h) => { const ad = adOf(A, id); S.push({ ad, kind, v: kind === 'tall' ? 1 : 0, out: kind === 'board' ? .75 : 0, x: x / (W / 2), y, w, h, c: ad.c, on: false, tilt: 0 }); };
    if (c.key === 'office') { for (let i = S.length; i--;) if (S[i].kind !== 'wide') S.splice(i, 1); put('ramen', 'board', 5.6, 36, 10.6, 5.96); put('coffee', 'tall', 11.6, 11.5, 1.6, 5.6); put('laundry', 'tall', -11.4, 10.8, 1.6, 5.6); }
    if (/^row/.test(c.key)) { const d = o.turn; const N = d < 0 ? ['pharmacy', 'ramen', 'milk', 'shipping'] : ['laundry', 'ramen', 'garage', 'karaoke']; [-6.2, -8.2, -10.4, 10.6].forEach((x, i) => put(N[i], 'tall', d * -x, 9.6 - i * .15, 1.6, 5.6)); }
    if (c.key === 'midL') put('shipping', 'tall', 11.2, 9.8, 1.6, 5.6);
    if (o.turn) for (const s of S) if (s.kind === 'tall') s.blade = -o.turn;   // 대로를 보는 건물의 세로 간판은 벽에서 튀어나와 남쪽(카메라)에서 읽힘
    return S; },

  async build({ THREE, K, WC, ADV, g, ground, fx, rnd, tick, br }) {
    const q = rnd(77), G = new WC.Geo(), CW = 3.2, FH = 3.2, GH = 4;

    /* 시안 뒤쪽의 큰 상가 덩어리: 정면(+z)과 대로 쪽 옆면만. 불탄 구역 burn [가로 칸, 층, 가로 반폭, 세로 반폭]은 벽이 뜯겨 층마다 바닥판만 남음 */
    function slab({ x, z, nx, nz, floors, st, burn, side }) { const W = nx * CW, D = nz * CW, H = GH + floors * FH; G.shade = p => NIGHT.shade(p, H, x);
      const cell = (P, i, f, front) => { const y0 = f < 0 ? 0 : GH + f * FH, y1 = GH + (f + 1) * FH, b = front ? Math.max(...burn.map(([a, c, u, v]) => 1 - Math.hypot((i - a) / u, (f - c) / v))) : -1, r = q();
        if (b > .12 + r * .2 && f >= 0) { const e = -2.2; G.quad(P(i, y0, e), P(i + 1, y0, e), P(i + 1, y1, e), P(i, y1, e), 'room', undefined, [.42, .4, .38]); G.quad(P(i, y0, 0), P(i + 1, y0, 0), P(i + 1, y0, e), P(i, y0, e), 'conc', undefined, [.5, .48, .45]); G.quad(P(i, y0 - .4, .02), P(i + 1, y0 - .4, .02), P(i + 1, y0, .02), P(i, y0, .02), 'conc', [0, 0, 1, .15], [.62, .6, .56]);
          if (r < .5) { const s = .2 + r * .5; G.quad(P(i + s, y0, 0), P(i + s + .14, y0, 0), P(i + s + .14, y1 - r * 2, 0), P(i + s, y1 - .4, 0), 'conc', [0, 0, .2, 1], [.5, .48, .45]); } if (r > .72) for (const k of [.2, .45, .8]) G.quad(P(i + k, y0 - 1.5 - r, .1), P(i + k + .02, y0 - 1.5 - r, .1), P(i + k + .02, y0, 0), P(i + k, y0, 0), 'plain', undefined, [.2, .13, .1]); return; }
        const n = f < 0 ? 's' + Math.floor(r * 5.99) : (b > -.08 && r < .75 ? 'f' : r < .66 ? 'w' : r < .82 ? 'x' : r < .88 ? 'f' : 'b') + st + (f >= 0 && r < .22 && b <= -.08 ? 'b' : ''), c = b > -.12 ? [.55, .53, .5] : [.92, .92, .92]; G.quad(P(i, y0, 0), P(i + 1, y0, 0), P(i + 1, y1, 0), P(i, y1, 0), n, undefined, c); if (f >= 0 && r > .3 && r < .4 && b < -.3) { const a = P(i + .72, y0 + .1, .3); G.box(1, .8, .55, a[0], a[1], a[2], 'ac', [.7, .7, .7], { fit: 1, ry: front ? 0 : Math.PI / 2 }); } };
      const F = (i, y, e) => [x - W / 2 + i * CW, y, z + e], S = side > 0 ? (i, y, e) => [x + W / 2 + e, y, z - i * CW] : (i, y, e) => [x - W / 2 - e, y, z - D + i * CW];
      for (let f = -1; f < floors; f++) { for (let i = 0; i < nx; i++) cell(F, i, f, true); for (let i = 0; i < nz; i++) cell(S, i, f, false); }
      G.quad([x - W / 2, H, z], [x + W / 2, H, z], [x + W / 2, H, z - D], [x - W / 2, H, z - D], 'roof', undefined, [.6, .6, .6]); G.box(W + .4, 1, .4, x, H, z, 'conc', [.7, .69, .66]); G.box(.4, 1, D, x + side * W / 2, H, z - D / 2, 'conc', [.62, .61, .58]);
      for (const [a, c, u, v] of burn) { const i0 = Math.max(0, a - u - 1), i1 = Math.min(nx, a + u + 2), y0 = GH + Math.max(0, c - v - 1) * FH, y1 = Math.min(H, GH + (c + v + 2) * FH); G.quad(F(i0, y0, -2.3), F(i1, y0, -2.3), F(i1, y1, -2.3), F(i0, y1, -2.3), 'room', undefined, [.2, .19, .18]); }   // 불탄 구역 뒤의 어두운 속
      for (let k = 0; k < 4; k++) G.box(4 + q() * 5, 1.6 + q() * 2, 4, x + (k / 3 - .5) * W * .8, H, z - 5 - q() * 6, 'b' + st, [.8, .8, .8], { fit: 1 }); G.shade = null; return H; }
    const HL = slab({ x: -68, z: -76, nx: 30, nz: 9, floors: 12, st: CONC, side: 1, burn: [[17.5, 6, 6.5, 6], [25, 9, 2.6, 2.4], [5.5, 2.4, 3.6, 2.2]] });
    const HR = slab({ x: 41, z: -92, nx: 13, nz: 12, floors: 15, st: TILE, side: -1, burn: [[5, 10, 6, 2.6], [3, 3, 3, 2.4]] });
    { const W = 11 * CW; G.box(W, 9, 18, 42, HR, -104, 'w' + GREY, [.8, .85, .9]); G.box(W + .6, .6, 18.6, 42, HR + 9, -104, 'plain', [.4, .41, .42]); } await br();

    // 세운상가 줄의 표지: 상가를 두르는 3층 높이(7.2m) 콘크리트 데크와 난간, 받치는 기둥, 그늘진 아래층(docs/cities/서울/고증.md). 포격에 한 칸씩 빠짐
    { const Y = GH + FH, DW = 4.4, rr = rnd(31), C1 = [.68, .66, .62], C2 = [.54, .52, .49];
      const run = (x0, z0, x1, z1, nx, nz, skip = []) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 6.4), s = L / n, ux = (x1 - x0) / L, uz = (z1 - z0) / L, bx = (w, h, d, a, y, o, name, col, e = {}) => { const X = x0 + ux * a + nx * o, Z = z0 + uz * a + nz * o; Math.abs(ux) > .5 ? G.box(w, h, d, X, y, Z, name, col, e) : G.box(d, h, w, X, y, Z, name, col, e); };
        for (let i = 0; i < n; i++) { const a = (i + .5) * s, out = skip.includes(i); bx(.7, Y - .5, .7, i * s + .35, .1, DW - .5, 'conc', C2);
          if (out) { for (let k = 0; k < 6; k++) bx(.08, .08, 1 + rr() * 1.4, i * s + .5 + rr(), Y - .3, 1 + rr() * 2.6, 'plain', [.36, .22, .15]); const X = x0 + ux * a + nx * 3, Z = z0 + uz * a + nz * 3; WC.heap(G, X, Z, 6, 4, 1.4, rr, 12); continue; }
          bx(s, .5, DW, a, Y - .5, DW / 2, 'conc', C1, { under: 1 }); bx(s, .95, .35, a, Y - .85, DW - .15, 'conc', [.74, .72, .68]); bx(s - .1, .1, .12, a, Y + 1.05, DW - .2, 'plain', [.36, .38, .4]); bx(s - .1, .08, .08, a, Y + .55, DW - .2, 'plain', [.36, .38, .4]); for (let k = 0; k < 5; k++) bx(.08, 1.05, .08, i * s + (k + .5) * s / 5, Y, DW - .2, 'plain', [.34, .36, .38]);
          if (rr() < .5) bx(1.6 + rr() * 1.6, .9 + rr() * .9, .9, a + (rr() - .5) * 3, Y, 1 + rr(), 'pn' + Math.floor(rr() * 3), [[.4, .3, .2], [.24, .34, .42], [.45, .43, .4]][Math.floor(rr() * 3)]); } };   // 가게 앞에 쌓인 상자와 좌판
      run(-116, -76, -20, -76, 0, 1, [7, 11]); run(-20, -76, -20, -104.8, 1, 0, [2]); run(20.2, -92, 61.8, -92, 0, 1, [4]); run(20.2, -92, 20.2, -130, -1, 0); } await br();

    // 대로를 따라 북쪽으로 이어지는 낮은 가게들과 안개 속 고층(가벼운 건물)
    const LG = new WC.Geo(), far = (x, z, nx, nz, floors, style, ry = 0, ruin = 0) => WC.farBlock(G, LG, { x, z, nx, nz, floors, style, seed: Math.abs(Math.round(x * 3 + z)) + 5, ruin, lit: 0, tone: .95, ry });
    for (const [x, z, n, f, s, r] of [[-24, -118, 7, 3, BRICK, 0], [-25, -146, 7, 5, TILE, 4], [-24, -174, 8, 3, DARK, 0], [-26, -206, 8, 9, CONC, 6], [25, -146, 6, 4, BRICK, 0], [24, -170, 7, 6, GREY, 0], [26, -198, 8, 3, BEIGE, 0], [25, -232, 9, 7, TILE, 0], [-25, -240, 9, 5, BRICK, 0]]) far(x, z, n, 4, f, s, x < 0 ? Math.PI / 2 : -Math.PI / 2, r);
    for (const [x, z, n, f, s] of [[-52, -168, 8, 17, GREY], [58, -190, 9, 24, CONC], [-90, -210, 10, 21, TILE], [100, -150, 10, 14, BEIGE], [-150, -130, 10, 15, CONC], [148, -120, 9, 19, TILE], [12, -330, 8, 26, GREY], [-20, -350, 8, 20, CONC]]) far(x, z, n, 5, f, s);

    // 끊어진 보행 다리: 양쪽 기둥과 바닥판 토막, 대로에 비스듬히 떨어진 가운데 토막
    const deck = (a, b, y, z) => { const w = b - a; G.box(w, .7, 4.2, (a + b) / 2, y, z, 'conc', [.62, .6, .56], { under: 1 }); for (const s of [-2, 2]) G.box(w, 1.1, .12, (a + b) / 2, y + .7, z + s, 'pn1', [.42, .44, .44]); };
    deck(-24, -8.5, 7.4, -70); deck(11, 24, 7.4, -70); for (const x of [-18, -11, 14, 21]) G.box(1, 7.4, 1.3, x, 0, -70, 'conc', [.66, .64, .6]);
    G.box(13, .7, 4.2, 1, 1.6, -69, 'conc', [.7, .68, .64], { rz: .27, ry: .16, under: 1 }); WC.heap(G, 5, -68, 13, 8, 1.7, q, 26); WC.heap(G, -7, -71, 9, 6, 1.1, q, 14);

    // 전봇대와 전선 다발(양쪽 보도), 앙상한 은행나무
    const wire = (a, b, sag) => { const N = 5, at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t], c = [.05, .055, .06], U = [0, .4, .3, .5]; for (let i = 0; i < N; i++) { const p = at(i / N), r = at((i + 1) / N), m = (v, x, y) => [v[0] + x, v[1] + y, v[2]], h = .045; G.quad(m(p, 0, -h), m(r, 0, -h), m(r, 0, h), m(p, 0, h), 'plain', U, c); G.quad(m(r, 0, -h), m(p, 0, -h), m(p, 0, h), m(r, 0, h), 'plain', U, c); G.quad(m(p, h, 0), m(r, h, 0), m(r, -h, 0), m(p, -h, 0), 'plain', U, c); } };
    const Z = [57, 43, 31, 8.5, -5, -17, -33, -47, -61], post = {};
    for (const s of [-1, 1]) { const X = s * 15.6; post[s] = []; for (const z of Z) { G.cyl(.2, .14, 9.4, X, .1, z, [.46, .45, .43], 7); for (const [y, w] of [[8.7, 2], [7.9, 1.6]]) G.box(w, .12, .12, X, y, z, 'plain', [.3, .3, .3]); if (q() < .6) { G.cyl(.32, .32, 1, X - s * .5, 6.6, z, [.5, .51, .5], 8); } post[s].push(z); }
      for (let i = 0; i + 1 < Z.length; i++) for (const [dx, y] of [[-.9, 8.8], [.9, 8.8], [-.7, 8], [.1, 7.4]]) wire([X + dx, y, Z[i]], [X + dx, y, Z[i + 1]], .5 + q() * .7); }
    for (const [i, j] of [[1, 1], [4, 3], [7, 7]]) for (const y of [8.7, 8.3]) wire([-15.6, y, Z[i]], [15.6, y, Z[j]], 1.3);   // 길을 건너는 전선
    const tree = (x, z, k) => { G.cyl(.2 * k, .1 * k, 3.6 * k, x, .1, z, [.2, .17, .14], 6); for (let i = 0; i < 5; i++) { const a = i * 1.3 + q(), L = (1.3 + q()) * k; G.box(.08, L * 1.5, .08, x + Math.cos(a) * L * .4, 3 * k, z + Math.sin(a) * L * .4, 'plain', [.18, .15, .12], { rz: -Math.cos(a) * .7, rx: Math.sin(a) * .7 }); } for (let i = 0; i < 26; i++) { const a = q() * 6.28, r = (.4 + q() * 1.5) * k; G.chunk(.12 + q() * .2, x + Math.cos(a) * r, (3.5 + q() * 2.2) * k, z + Math.sin(a) * r, q, q() < .6 ? [.27, .25, .12] : [.2, .21, .13], 'plain'); } };
    for (const [x, z] of [[-14.9, 50], [-14.9, 37], [-14.9, 2], [-14.9, -40], [14.9, 37.5], [14.9, -10], [14.9, -54]]) tree(x, z, 1.1 + q() * .3);

    // 크기를 알려 주는 거리 물건(실제 치수): 신호등 5.6m, 정류장 2.6m, 우체통·쓰레기통 1.1m, 전장 밖에 선 승용차 4.5m
    for (const [x, z, d] of [[-15.1, 31.4, 1], [15.1, 31.4, -1], [-15.1, 11.6, 1], [15.1, 11.6, -1]]) { G.cyl(.11, .08, 5.6, x, .1, z, [.3, .31, .32], 7); G.box(2.6, .1, .1, x + d * 1.3, 5.4, z, 'plain', [.3, .31, .32]); for (const s of [0, 1, 2]) G.box(.3, .3, .3, x + d * (1.6 + s * .32), 5.0, z, 'plain', [.07, .07, .08]); G.box(.3, .8, .26, x, 2.4, z + .15, 'plain', [.08, .08, .09]); }
    for (const [x, z] of [[-16.1, 42], [16.1, -4]]) { const s = Math.sign(x); G.box(.08, 2.3, 4, x + s * .5, .1, z, 'pn2', [.4, .46, .5]); G.box(1.5, .12, 4.4, x, 2.45, z, 'plain', [.22, .24, .26]); G.box(.4, .08, 3, x + s * .2, .5, z, 'plain', [.4, .3, .2]); for (const k of [-2, 2]) G.box(.08, 2.4, .08, x - s * .6, .1, z + k, 'plain', [.26, .28, .3]); }
    for (const [x, z, c] of [[-16, 36.6, [.55, .12, .1]], [16, 2.6, [.2, .3, .24]], [16.2, 40, [.2, .3, .24]], [-16.2, -9, [.28, .28, .3]]]) G.box(.5, 1.1, .5, x, .1, z, 'plain', c);
    for (const [x, z, a, c] of [[-9, -76, 1.5, [.42, .42, .43]], [6, -81, 1.7, [.36, .2, .17]], [-4, -88, 1.62, [.2, .26, .34]], [10, -95, 1.55, [.5, .49, .46]], [-10, -99, 1.4, [.3, .3, .3]], [-7, 66, 1.6, [.46, .46, .46]], [9, 69, 1.5, [.24, .3, .36]]]) WC.wreck(G, x, z, a, q, { y: .22, col: c });

    // 옥상 감시탑: 상가 지붕의 철탑과 붉은 등
    { const x = -52, z = -86, h = 20, b = 2.6; for (const sx of [-1, 1]) for (const sz of [-1, 1]) G.box(.3, h, .3, x + sx * b * .6, HL, z + sz * b * .6, 'plain', [.2, .2, .21], { rz: sx * .07, rx: -sz * .07 }); for (let k = 0; k < 6; k++) { const w = b * 1.35 * (1 - k * .13), y = HL + k * 3.2; for (const s of [-1, 1]) G.box(w, .16, .16, x, y + 1, z + s * w / 2, 'plain', [.2, .2, .21], { rz: k % 2 ? .75 : -.75 }); } G.box(3, 1.8, 3, x, HL + h - .6, z, 'pn1', [.3, .28, .27]); const red = new THREE.MeshBasicMaterial({ color: 0xff3a22 }), m = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), red); m.position.set(x, HL + h + 1.8, z); g.add(m); K.glow(fx, x, HL + h + 1.8, z + 1, 9, 9, 0xff2a1a, .8); }

    // 대로의 잔해: 밟고 지나가는 낮은 조각만(높이 0.5m 이하)
    const LX = [[-17, 17, -60, 60, 210], [-49, 49, 12, 28, 60], [-49, 49, -30, -14, 50]]; for (const [a, b, c, d, n] of LX) for (let i = 0; i < n; i++) { const e = q(), x = a + (b - a) * (e < .7 ? (q() < .5 ? q() * .3 : 1 - q() * .3) : q()), z = c + (d - c) * q(), s = .12 + q() * q() * .5; if (q() < .3) G.box(.7 + q() * 1.5, .1, .5 + q() * .9, x, .1, z, 'conc', [.7, .69, .66], { ry: q() * 6, rz: (q() - .5) * .16 }); else G.chunk(s, x, .1, z, q, [.62 + q() * .22, .6 + q() * .22, .58 + q() * .2]); }
    const M = G.mesh(WC.wallM); M.name = 'eulji'; g.add(M);

    // 큰 전광판: 상가와 뒤 건물 벽(불 꺼진 낮 모습)
    if (ADV) { const sg = new THREE.Group(), board = (n, w, x, y, z, ry = 0) => { const [t, bg, fg, look] = ADV.slot(adOf(ADV, n), 'board', 'day'); K.sign(sg, t, bg, fg, w, w * 9 / 16, x, y, z, { ...look, ry }); }; board('hardware', 15, 47, 30, -91.6); board('coffee', 13, -30, 12, -75.6); K.mergeStatic(sg); g.add(sg); }

    // 바닥: 북쪽으로 이어지는 대로, 젖어 하늘이 비친 자국
    const plane = (a, b, c, d, y, mat, u = 1, v = 1) => { const e = new THREE.PlaneGeometry(b - a, d - c); e.rotateX(-Math.PI / 2); e.translate((a + b) / 2, y, (c + d) / 2); const U = e.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * u, U.getY(i) * v); const m = new THREE.Mesh(e, mat); m.userData.noMirror = true; ground.add(m); return m; };
    plane(-15, 15, -420, -62, .24, new THREE.MeshToonMaterial({ color: 0x28292a, gradientMap: K.grad })); plane(-.3, .3, -420, -62, .26, new THREE.MeshBasicMaterial({ color: 0x8a7230 }));
    plane(-15, 15, 61.3, 118, .24, new THREE.MeshToonMaterial({ color: 0x28292a, gradientMap: K.grad })); plane(-.3, .3, 61.3, 118, .26, new THREE.MeshBasicMaterial({ color: 0x8a7230 }));   // 카메라 뒤로 이어지는 대로
    const wet = K.canvasTex(256, 256, c => { const r = rnd(5); c.clearRect(0, 0, 256, 256); for (let i = 0; i < 34; i++) { const x = 34 + r() * 188, y = 42 + r() * 172, w = 8 + r() * 26, h = 12 + r() * 30, a = c.createRadialGradient(0, 0, 0, 0, 0, 1); a.addColorStop(0, `rgba(176,186,192,${.05 + r() * .12})`); a.addColorStop(.75, 'rgba(170,180,188,.05)'); a.addColorStop(1, 'rgba(180,190,198,0)'); c.save(); c.translate(x, y); c.scale(w, h); c.fillStyle = a; c.fillRect(-1, -1, 2, 2); c.restore(); } }, { linear: true, repeat: true });
    const wm = new THREE.MeshBasicMaterial({ map: wet, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); plane(-15, 15, -62, 61, .095, wm, 1.4, 5).name = 'wetEulji';

    // 대로 위 검은 연기 기둥, 군데군데 불
    const tall = K.canvasTex(256, 512, c => { const r = rnd(9), puff = (x, y, R, v, a) => { const s = c.createRadialGradient(x - R * .25, y - R * .3, 0, x, y, R); s.addColorStop(0, `rgba(${v + 26},${v + 27},${v + 29},${a})`); s.addColorStop(.55, `rgba(${v},${v},${v + 2},${a * .8})`); s.addColorStop(1, `rgba(${v},${v},${v + 2},0)`); c.fillStyle = s; c.fillRect(x - R, y - R, R * 2, R * 2); }; c.clearRect(0, 0, 256, 512);
      for (let i = 0; i < 250; i++) { const t = Math.pow(i / 250, .8), w = 8 + t * 62, x = 78 + t * t * 86 + (r() - .5) * w * 1.5 + Math.sin(t * 9) * 7; puff(x, 500 - t * 420 + (r() - .5) * 24, 12 + t * 34 * (.6 + r() * .6), 20 + t * 52 + r() * 18, (.62 - t * .3) * (t > .82 ? (1 - t) / .18 : 1)); } }, { linear: true });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(78, 156), new THREE.MeshBasicMaterial({ map: tall, transparent: true, depthWrite: false })); sm.geometry.translate(10, 76, 0); sm.position.set(-3, 0, -128); sm.name = 'smokeEulji'; sm.userData.keep = sm.userData.noMirror = true; fx.add(sm); tick(t => { sm.rotation.z = Math.sin(t * .13) * .012; sm.scale.x = 1 + Math.sin(t * .21) * .03; }); tick(WC.fire(fx, 7, 1.2, -66, 2.4, 1)); tick(WC.smoke(fx, 7, 2, -67, 3, 20, 5, .2));
  },
};
