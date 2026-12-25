// 도쿄 8번 칸 "붉은 문" 전장: 가부키초 1번가 골목 입구(밤비). 칸 조건은 docs/stages/0-cells.md 6장
// 자리: 전장 가운데 = 동경 139.700974, 북위 35.693527(큰길에서 골목 입구를 보는 자리). 화면 북쪽(-z) = 실제 북북동(골목 안쪽)
//   다시 굽기: place-data.py --lon 139.700974 --lat 35.693527 --rot -16.76 --r 620 --south 200 --drop Subnade --drop Shinjuku --out prototype/maps/full/tokyo/kabuki.json
// 일부러 다르게:
//   골목 폭 6~8m(추정) → 18m 두 줄로 넓히고 가운데에 동서로 잇는 19m 길을 냄. 싸움터 안 건물은 모두 지어낸 것, z -60 너머와 둘레만 지도 건물
//   붉은 문: 실제 폭 약 7~8m·높이 약 6~7m(추정) → 폭 26m·높이 20m. 기체(8.9m)가 아래로 지나가고 멀리서도 읽히게. 글자는 지어낸 「あかり横丁」
//   뒤 고층 하나는 지어낸 74m 건물(실제 225m 탑은 화면에서 꼭대기가 잘려 뺌). 괴수 머리와 유흥업소 표현은 넣지 않음. 간판은 먹거리·생활 가게만
//   배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/kabuki.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, Q, LICENSE, OFF } from './kit.js';
import { tokyoBuilders, makeWall, toCovers, toCity, midOf } from './akiba.js';
const V = import.meta.url;
const NAMES = ['三日月そば', '風鈴どんぶり', '雨やどり傘店', 'ほたる豆球', 'かわうそ珈琲', '夜霧眼鏡', 'まんぷく餃子', 'からくり時計', '七つ釘工務', 'つむじ風運送', '銀ぎつね無線', '湯けむり食堂', '千枚瓦', 'とんぼ文具', '金魚鉢カレー', '石あたま兜'];
const GX = -2, GZ = -34.2, HW = 12;   // 붉은 문의 가운데와 반폭
const BLD = [[-56, -6, 5, 5, 3, 1, 1], [-19, -6, 5, 5, 2, 3, 0], [16.6, -6, 6, 5, 2, 4, 1], [54.4, -6, 6, 5, 3, 2, 0], [19.4, -41, 5, 5, 3, 1, 0], [-41, 37, 5, 4, 1, 4, 0], [38, 37, 5, 4, 1, 3, 1]];
const BUS = [10.5, 3.1, 2.5], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6];
const BLOCKS = [[-39.5, -47.5, 49, 25], [54.5, -47.5, 19, 25]];
const OBJ = [
  ...BLOCKS.map(([x, z, w, d]) => ['mass', '간판 건물', x, z, 0, [w, 20, d], 9999, 1, false]), ...[-1, 1].map(s => ['mass', '붉은 문 기둥', GX + s * (HW + .4), GZ, 0, [1.6, 17, 1.6], 9999, .3, false]),
  ['tbus', '멈춰 선 버스', -9, 25, .12, BUS, 220, .85], ['tbus', '멈춰 선 버스', 17, 32, Q - .3, BUS, 220, .85], ['container', '점령군 컨테이너', -1, 46, .1, BOX, 300, 1],
  // 골목 안 엄폐: 붙어서 이어 베는 상대와 사이를 끊을 자리
  ['jersey', '콘크리트 방호벽', -37.5, -7, Q, JER, 80, .3], ['container', '점령군 컨테이너', 43.4, -56.7, Q, BOX, 300, 1], ['container', '점령군 컨테이너', -13.4, -56.7, Q, BOX, 300, 1], ['crates', '점령군 물자 상자', -62.9, -32.9, Q, [4, 1.8, 2], 80, .45], ['crates', '점령군 물자 상자', 63, 40, Q, [4, 1.8, 2], 80, .45],
  // 옆과 뒤가 막힌 자리 둘: 낮은 가게 북쪽 벽에 방호벽 날개
  ['jersey', '콘크리트 방호벽', -47.9, 26.4, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -34.1, 26.4, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 31.1, 26.4, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 44.9, 26.4, Q, JER, 80, .3],
  ['car', '버려진 승용차', -17, 44, .3, CAR, 80, .45], ['car', '불탄 승용차', -61.6, 47, 0, CAR, 80, .45], ['van', '버려진 승합차', 62.8, 20, Q, [4, 2.4, 2.2], 80, .45],
];

async function build(ctx) {
  const D = await (await fetch(new URL('./kabuki.json', V))).json(), P = makePlaceKit(ctx, { seed: 808, look: [.5, .44, .5], gnd: [.32, .3, .35], war: .1, dmg: .4, lit: .26, warm: [[GX, -22, 30, .5], [GX, -46, 20, .4], [36, -24, 22, .3], [-38, -20, 20, .3]] }), J = makeTokyoKit(ctx, P), { X, L, q } = P, { THREE, K, groups } = ctx, W = makeWall(P, J, NAMES, q);
  /* ── 지도 건물: 골목 안쪽(북쪽) 동쪽 줄을 10m 물려 폭을 넓힘 ── */
  const near = []; for (const b of D.near) { const [x, z] = midOf(b.p); if (b.h > 200 || (z > -62 && Math.abs(x) < 82) || (z > 0 && Math.abs(x) < 170)) continue; const sh = z < -60 && x > -3 && x < 60 ? 10 : 0; if (z < -60 && z > -260 && x > -11 && x < -3) continue; near.push({ ...b, h: b.h < 17 && z > -200 && Math.abs(x) < 90 ? 17 + q() * 13 : b.h, k: b.k === 'brick' && b.h > 12 ? 'punch' : b.k, c: [[1, .9, .86], [.8, .8, .9], [.95, .92, 1], [.85, .7, .66]][near.length % 4], p: b.p.map(([u, v]) => [u + sh, Math.min(v, z < -60 ? -61 : 1e9)]) }); }
  // 싸움터 가장자리의 좁은 잡거빌딩(지어낸 것)
  const KS = ['punch', 'brick', 'strip', 'punch', 'fin'], pen = [], add = (a, b, z0, z1, h, face) => pen.push({ p: [[a, z0], [b, z0], [b, z1], [a, z1]], h, k: KS[pen.length % 5], c: [[.9, .7, .64], [.95, .9, 1], [.8, .8, .92], [1, .92, .86]][pen.length % 4], face });
  add(-64, -52, -60, -35, 23, 's'); add(-52, -39.5, -60, -35, 18, 's'); add(-39.5, -28, -60, -35, 25, 's'); add(-28, -15, -60, -35, 20, 'se'); add(45, 54.5, -60, -35, 21, 'sw'); add(54.5, 64, -60, -35, 26, 's');
  for (let z = -60, k = 0; z < 56; k++) { const d = 9 + q() * 5; add(-79, -65.5, z, z + d, 17 + q() * 14, 'e'); add(65.5, 79, z, z + d, 17 + q() * 14, 'w'); z += d; }
  P.towers(near); P.towers(pen, { war: 0, doors: false }); P.towers([{ p: [[-14, -250], [12, -250], [12, -226], [-14, -226]], h: 74, k: 'punch', c: [.7, .5, .56] }], { war: 0, doors: false }); await ctx.br();
  // 고층의 켜진 창: 멀리서도 보이게 크게
  for (let f = 3; f < 20; f++) for (let j = 0; j < 7; j++) if (q() < .5) L.box(3.1, 1.9, .1, -12.2 + j * 3.7, f * 3.6 + .8, -225.8, 'plain', q() < .8 ? [.95, .74, .46] : [.75, .8, .95]);
  let i = 1; for (const b of pen) { const [[a, z0], [c], [, z1]] = b.p, e = { step: 5, board: .45, sode: .65, lit: .85 }; if (b.face.includes('s')) i = W.wall(a, z1, c, z1, b.h, i, e); if (b.face.includes('e')) i = W.wall(c, z1, c, z0, b.h, i, e); if (b.face.includes('w')) i = W.wall(a, z0, a, z1, b.h, i, e); if (b.face.includes('s')) for (let x = a + 1.8; x < c - 1; x += 3.2) L.box(2.6, 2.3, .06, x, .55, z1 + .15, 'plain', q() < .7 ? [.95, .8, .5] : [.95, .45, .4]); }
  for (const b of near) { const [x, z] = midOf(b.p); if (z < -60 && z > -190 && Math.abs(x) < 44) i = W.dress(b, [GX, z + 20], i, { step: 6, board: .3, flat: 0, face: .5, sode: .8 }); } await ctx.br();

  /* ── 바닥: 큰길(남쪽), 붉은 벽돌빛 골목 두 줄과 잇는 길 ── */
  P.floor('asphalt', -130, 130, -130, 90, { y: P.Y - .02, name: 'road' }); P.floor('asphalt', -420, 420, -460, 240, { y: P.Y - .08, step: 60, col: .8, name: 'far' });
  const pv = (x0, x1, z0, z1, col) => P.pad('paver', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { name: 'side', col }), RP = [1.05, .72, .7]; pv(-66, 66, -35, 6, RP); pv(-15, 45, -60, -35, RP); pv(-10, 6, -220, -60, RP); for (const [x0, x1, z0, z1] of [[-9, -8.4, -60, 6], [4.4, 5, -60, 6], [29, 29.6, -60, 6], [42.4, 43, -60, 6]]) P.pad('granite', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], { col: [1, .9, .86], y: P.Y + .016 }); pv(-66, 66, 50, 74, [.9, .84, .9]);
  X.box(132, .16, .3, 0, 0, 6.1, 'conc', [.5, .48, .48]); for (const o of [-.16, .16]) P.lane(28 + o, -130, 130, { across: 1, gap: 0, w: .13, col: P.YELLOW }); for (const z of [13.5, 20.8, 35.4, 42.8]) P.lane(z, -130, 130, { across: 1 }); P.lane(7.2, -130, 130, { across: 1, gap: 0 }); P.lane(48.8, -130, 130, { across: 1, gap: 0 }); J.zebra(GX, 7.6, GX, 48, 8);

  /* ── 붉은 네온 아치 문 ── */
  { const lo = x => 12.2 + 2 * (1 - (x / HW) ** 2), hi = x => 17.2 + 2.9 * (1 - (x / HW) ** 2), R = [.42, .02, .025], BK = [.1, .008, .012], N1 = [3, .1, .07], N2 = [2.6, .42, .22], BU = [2.4, 1.7, .95], F = GZ + .55, bar = (G, x0, y0, x1, y1, z, t, col, d = t) => { const l = Math.hypot(x1 - x0, y1 - y0); G.box(l + t * .4, t, d, (x0 + x1) / 2, (y0 + y1) / 2 - t / 2, z, 'plain', col, { rz: Math.atan2(y1 - y0, x1 - x0), under: 1 }); };
    for (const s of [-1, 1]) { const x = GX + s * (HW + .4); X.box(1.6, 1.3, 1.6, x, 0, GZ, 'conc', [.46, .44, .43]); X.box(.95, 16, .95, x, 1.2, GZ, 'plain', R); for (const o of [-.38, .38]) L.box(.13, 15.4, .13, x + o, 1.5, F, 'plain', N1); for (let y = 2; y < 16.8; y += .95) L.box(.26, .26, .16, x, y, F, 'plain', BU);
      let p = null; for (let k = 0; k <= 12; k++) { const t = k / 12, A = t * 1.8, a = [s * (HW + .4 + 3 * Math.sin(A) * .95), 16.9 + 4.6 * (1 - Math.cos(A))], b = [s * (HW - .1 - 3.8 * Math.sin(A * .85)), 11.9 - 3.8 * (1 - t) ** 1.6]; if (p) for (const [u, v] of [[p[0], a], [p[1], b]]) { bar(X, GX + u[0], u[1], GX + v[0], v[1], GZ, .5, R); bar(L, GX + u[0], u[1], GX + v[0], v[1], F - .1, .17, N1); } p = [a, b]; } }
    const N = 30; for (let k = 0; k < N; k++) { const a = -HW + 2 * HW * k / N, b = -HW + 2 * HW * (k + 1) / N, m = (a + b) / 2; X.box(b - a + .02, hi(m) - lo(m), .8, GX + m, lo(m), GZ, 'plain', BK, { under: 1 }); for (const [f, o, t, c] of [[hi, -.02, .24, N1], [hi, -.5, .16, N2], [lo, .26, .24, N1], [lo, .66, .13, N1]]) bar(L, GX + a, f(a) + o, GX + b, f(b) + o, F - .1, t, c, .12); bar(X, GX + a, hi(a) + .25, GX + b, hi(b) + .25, GZ, .35, R, 1.1); bar(X, GX + a, lo(a), GX + b, lo(b), GZ, .3, R, 1.1); L.box(.3, .3, .3, GX + m, hi(m) + .28, GZ + .2, 'plain', BU); }
    J.panel(J.text('あかり横丁', { bg: '#200305', fg: '#fff0e2', w: 640, h: 132 }), GX, 14.65, F - .08, 0, 16.6, 3.42, 1.7);
    K.glow(groups.detail, GX, 16, F + .5, 34, 15, 0xff2414, .3); for (const s of [-1, 1]) K.glow(groups.detail, GX + s * (HW + .4), 9, F + .5, 7, 20, 0xff2414, .3); K.pool(groups.detail, GX, GZ + 9, 36, 30, 0xff2a18, .42, P.Y + .035); K.pool(groups.detail, GX, GZ - 10, 26, 20, 0xff3a20, .3, P.Y + .035); }

  /* ── 젖은 바닥에 길게 비친 간판 빛(거울이 꺼진 화질에서도 보임) ── */
  { const M = P.bufs(), tx = K.canvasTex(64, 128, g => { const r = K.rnd(4); g.clearRect(0, 0, 64, 128); for (let y = 0; y < 128; y += 2) { const f = 1 - y / 128, w = (10 + 20 * f) * (.6 + r() * .6), s = g.createLinearGradient(32 - w, 0, 32 + w, 0), a = f * f * (.45 + r() * .5); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, `rgba(255,255,255,${a})`); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, y, 64, 2); } }, { linear: true }), y = P.Y + .045, st = (x, z, w, l, c) => P.quad(M, [x - w / 2, y, z + l], [x + w / 2, y, z + l], [x + w / 2, y, z], [x - w / 2, y, z], 0, 0, 1, 1, c);
    const RD = [1, .1, .06]; for (const s of [-1, 1]) { st(GX + s * (HW + .4), GZ + .9, 3, 19, RD); st(GX + s * (HW + .4), GZ + .9, 1.4, 13, [1, .4, .25]); } st(GX, GZ + 6, 22, 30, [1, .08, .05]); st(GX, 6, 15, 22, [.7, .07, .05]); for (const s of [-1, 1]) st(GX + s * 6, 5, 2.4, 17, [1, .12, .08]); for (const [x, z] of [[-58, -34.5], [-46, -34.5], [-33, -34.5], [-22, -34.5], [48, -34.5], [58, -34.5], [18, -32.4], [-19, 2.6], [14, 2.6], [22, 2.6], [52, 2.6], [-56, 2.6], [36, 44], [-42, 44], [-24, 2.6], [28, 2.6], [8, 2.6], [60, 2.6], [-50, 2.6]]) { const c = [[1, .28, .2], [.2, .65, 1], [1, .3, .6], [1, .7, .2], [.2, .9, .75]][Math.floor(q() * 5)]; st(x, z, 3 + q() * 3, 12 + q() * 6, c.map(v => v * 1.15)); }
    const m = P.mesh(M, new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.material.userData.wet = 1; m.name = 'wetGlow'; m.userData.noMirror = true; m.renderOrder = 2; ctx.ground.add(m); }

  /* ── 전봇대와 전선, 거리 소품 ── */
  const PO = [[-49.2, 4.2], [-49.2, -33.8], [28, 3.8], [28.4, -31.6], [43.9, -33.9], [-10, 4]]; for (const [x, z] of PO) J.pole(x, z, 12.5, 0); J.wires([PO[0], PO[1]], 12.5); J.wires([PO[2], PO[3], [28.4, -62]], 12.5); J.wires([PO[3], PO[4]], 12.5); J.wires([[-66, 4.2], PO[0], PO[5]], 12.5, .5); J.wires([PO[2], [66, 3.8]], 12.5, .5); for (const [x, z] of [[-10.5, -70], [6.5, -84], [-10.5, -98], [6.5, -112]]) J.pole(x, z, 11.5, Q); J.wires([[-10.5, -70], [6.5, -84], [-10.5, -98], [6.5, -112]], 11.5);
  J.signal(-17, 7.6, 0); J.signal(14, 48.6, Math.PI); J.taxi(-34, 14.6, .05); J.taxi(48, 14, 3.1, [.2, .3, .12]); J.taxi(-74, 40, 3.1); J.taxi(9, 45, 3.3);
  for (const [x, z, r, c] of [[-28, -13, -Q, 0], [-28, -11.8, -Q, 1], [-14.4, -40, Q, 0], [-14.4, -41.2, Q, 2], [44.2, -40, -Q, 1], [-51, 3, 0, 0], [62, 3, 0, 2]]) J.vend(x, z, r, [[.62, .1, .1], [.12, .22, .55], [.8, .8, .78]][c]);
  for (const [x, z, s, on] of [[-32, 7.8, 1, 1], [34, 7.8, 1, 0], [-58, 49.6, 1, 1], [22, 49.6, 1, 1], [60, 49.6, -1, 1]]) P.lamp(x, z, { side: s, on, along: 0 });
  for (const [x, z, c, s] of [[36, -24, 0x5ab4ff, 22], [-38, -24, 0xff4a9a, 22], [54, 10, 0xffa040, 20], [-54, 10, 0x40e0c8, 18]]) K.pool(groups.detail, x, z, s, s * .8, c, .24, P.Y + .035);

  /* ── 침공 흔적 ── */
  for (const [x, z, r] of [[-6, -24, 2.6], [36, -10, 2.4], [-24, 12, 2.8], [30, 14, 2.6], [-2, 28, 2.4]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-53, -31.5, 6, 5, 1.6], [40, -56, 7, 6, 1.8], [-61, 14, 5, 9, 1.6], [58, 57, 10, 5, 1.6], [-60, 57, 8, 5, 1.4]]) P.heap(x, z, w, d, h); P.debris(60, 57, 240, .6);
  P.wreck(9, -57, .3, 1); P.wreck(-58, 24, 1.3, 0); P.fire(-58, 1, 24, 1.8); P.fire(41, 1.2, -56, 1.5); P.smoke(41, 3, -57, 2.6, 34, 9); P.smoke(-120, 30, -170, 14, 100, 9);
  J.finish(); await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city: toCity(BLD, 97), tower: [], lamps: [], spawn: { A: [-24, 32], B: [36, -44] } }, sides: [], covers: toCovers(OBJ), cam: { el: [12, 17], lift: [.16, .28] },
  weather: { lamp: 0xffc888, sky: { top: 0x0c0714, mid: 0x26142c, horizon: 0x4a2234, ground: 0x0c0a10, sunDir: [.3, .1, -1], sunColor: 0x2a2a2e, sunSize: 2, sunGlow: .1, stars: 0, clouds: 1, cloudColor: 0x38202e },
    env: { background: 0x2a1626, fog: { color: 0x2c1828, near: 60, far: 560, backdropFar: 560 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  off: OFF, wetFloor: { holes: [], w: 132, d: 150, x: 0, z: -15 }, license: LICENSE, builders: tokyoBuilders(NAMES, { seed: 5, bus: [.12, .3, .5] }), build,
};
