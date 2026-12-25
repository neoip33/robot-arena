// 강철 돔 정비소 "돔 아래 기체 대기실"(정식판, 가상 장소). 칸은 docs/stages/0-cells.md 5장, 치수는 docs/VIRTUAL-PLACES.md.
// 본경기 직전에 전부 수리하는 지하 정비장: 북쪽에 정비 칸 여섯, 가운데에 경기장으로 올라가는 승강판. 승강구에서 무대 조명이 내려옴.
// 원점 = 승강판 가운데, 단위 m. 벽과 천장은 안쪽 면만 그림. 남쪽은 카메라 자리라 비움. 배치를 바꾸면 tools/maps/place-check.mjs
import { Q, coverList, makeTools, person } from './kit.js';
export const SIZE = { hall: [112, 74], ceil: 21, bays: 6, bay: 16, depth: 13, lift: 20, deck: [4.2, 8.4], rail: 1.1 };   // 천장은 키 16.4m인 마루의 에이스가 지나가는 높이
const CRATE = [7, 3.4, 4], CART = [5, 2.4, 2.6], CRANE = [3, 9, 9], POST = [3, 21, 3];
const OBJ = [
  ['post', '받침 기둥', -28, 27, 0, POST, 9999, 1, false], ['post', '받침 기둥', 28, 27, 0, POST, 9999, 1, false],
  ['crate', '부품 상자', -17, -8, Q, CRATE, 180, .8], ['crate', '부품 상자', 17, 2, Q, CRATE, 180, .8], ['cart', '공구 수레', -38, -4, 0, CART, 90, .5], ['cart', '공구 수레', 38, 1, 0, CART, 90, .5], ['hoist', '무기 받침대', 0, 25, Q, CRANE, 220, .6],
];
const AMB = 0xffa63a, JADE = 0x5fe8c0, STEEL = [.24, .27, .32], DK = [.08, .095, .12], YEL = [.52, .35, .08], PART = [[.2, .28, .4], [.42, .3, .1], [.33, .36, .4], [.14, .3, .28]];
// 바닥 한 장 = 8m: 닦아 낸 짙은 콘크리트, 4m 줄눈
const floorTex = K => K.canvasTex(512, 512, g => { const q = K.rnd(41); g.fillStyle = '#7f8894'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 6000; i++) { g.fillStyle = q() < .5 ? 'rgba(20,28,40,.1)' : 'rgba(235,242,255,.09)'; g.fillRect(q() * 512, q() * 512, 1 + q() * 3, 1 + q()); } g.fillStyle = 'rgba(18,24,34,.7)'; for (const a of [0, 254]) { g.fillRect(a, 0, 4, 512); g.fillRect(0, a, 512, 4); } g.strokeStyle = 'rgba(20,24,30,.16)'; g.lineWidth = 2; for (let i = 0; i < 10; i++) { const x = q() * 512, y = q() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q() - .5) * 160, y + (q() - .5) * 40); g.stroke(); } }, { linear: true, repeat: true });
const wallTex = K => K.canvasTex(256, 256, g => { const q = K.rnd(12); g.fillStyle = '#87909c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1600; i++) { g.fillStyle = q() < .5 ? 'rgba(20,28,40,.09)' : 'rgba(240,246,255,.08)'; g.fillRect(q() * 256, q() * 256, 2, 2); } g.fillStyle = 'rgba(16,22,32,.75)'; g.fillRect(0, 0, 4, 256); g.fillRect(0, 0, 256, 4); g.fillStyle = 'rgba(16,22,32,.35)'; g.fillRect(0, 128, 256, 3); g.fillStyle = 'rgba(16,22,32,.5)'; for (const x of [22, 230]) for (const y of [24, 104, 152, 232]) g.fillRect(x, y, 6, 6); }, { linear: true, repeat: true });

function builders({ K, WC }) {
  const add = (g, G) => { if (!G.empty) g.add(G.mesh(WC.wallM)); }, junk = (G, w, d, n, rr) => { for (let i = 0; i < n; i++) { const s = .15 + rr() * .45; G.chunk(s, (rr() - .5) * w, s * .2, (rr() - .5) * d, rr, PART[Math.floor(rr() * 4)], 'plain'); } };
  return {
    post(g, c) { const [w, h] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 3, w + 3, .5); G.box(w, .6, w, 0, 0, 0, 'pn0', DK); G.box(w - .8, h, w - .8, 0, 0, 0, 'pn1', STEEL); for (const a of [-1, 1]) for (const b of [-1, 1]) G.box(.5, h, .5, a * (w / 2 - .3), 0, b * (w / 2 - .3), 'plain', DK); for (let y = 0; y < 4; y++) G.box(w - .7, .4, w - .7, 0, .8 + y * .4, 0, 'plain', y % 2 ? DK : YEL); for (const s of [-1, 1]) K.box(g, .3, 5, .06, 0, 4, s * (w / 2 - .36), K.basic(AMB)); add(g, G); },
    crate(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1.4, d + 1.4, .45); if (st === 3) { junk(G, w, d, 26, rr); return add(g, G); } for (const [x, y, W, H, i] of [[-w / 4, 0, w / 2 - .1, h * .55, 0], [w / 4, 0, w / 2 - .1, h * .55, 2], [st === 2 ? 1.4 : -.3, h * .55, w * .58, h * .45, 1]]) { G.box(W, H - .06, d - .2, x, y, 0, 'plain', PART[i], { ry: st && y ? .12 * st : 0 }); for (const s of [-1, 1]) for (const e of [-1, 1]) G.box(.16, H - .06, .08, x + e * (W / 2 - .3), y, s * (d / 2 - .08), 'plain', DK); G.box(W * .4, .5, .06, x, y + H * .4, d / 2 - .08, 'plain', [.6, .62, .64]); } if (st) junk(G, w + 2, d + 2, 9 * st, rr); add(g, G); },
    cart(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1, d + 1, .4); if (st === 3) { junk(G, w, d, 16, rr); return add(g, G); } for (const a of [-1, 1]) for (const b of [-1, 1]) G.cyl(.35, .35, .3, a * (w / 2 - .6), 0, b * (d / 2 - .3), DK, 10, { axis: 'z' }); G.box(w, 1.5, d, 0, .6, 0, 'plain', [.36, .1, .07]); for (let i = 0; i < 4; i++) G.box(w / 4 - .16, .5, .06, -w / 2 + (i + .5) * w / 4, 1.3, d / 2, 'plain', [.6, .6, .6]); G.box(w - .3, .08, d - .3, 0, 2.1, 0, 'plain', DK); for (let i = 0; i < 6; i++) G.box(.3 + rr() * .7, .3, .25, (rr() - .5) * (w - 1), 2.18, (rr() - .5) * (d - .8), 'plain', PART[i % 4], { ry: rr() * 3 }); if (st) junk(G, w + 2, d + 2, 8 * st, rr); add(g, G); },
    // 문 모양 이동 크레인에 매단 예비 포신
    hoist(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1, d + 1, .4); if (st === 3) { G.box(.6, .6, h, 0, .1, 0, 'pn1', YEL, { ry: .5 }); junk(G, w, d, 16, rr); return add(g, G); } for (const b of [-1, 1]) { G.box(w, .5, .8, 0, .3, b * (d / 2 - .4), 'pn0', YEL); G.box(.6, h - .9, .6, 0, .8, b * (d / 2 - .4), 'pn1', YEL); } G.box(.8, .9, d, 0, h - .9, 0, 'pn1', YEL, { under: 1 }); if (st < 2) { for (const b of [-1.6, 1.6]) G.box(.1, h - 5.2, .1, 0, 4.2, b, 'plain', DK); G.cyl(.55, .55, 6.4, 0, 3.6, 0, [.36, .39, .44], 12, { axis: 'z' }); G.box(1.7, 1.5, 2, 0, 2.9, -2, 'pn0', PART[0]); } if (st) junk(G, w + 2, d, 8 * st, rr); add(g, G); },
  };
}

async function build({ THREE, K, WC, groups, ground, tick, br }) {
  const { bufs, quad, mesh, tone, floor } = makeTools({ THREE, K }), B = groups.buildings, S = groups.signs, SG = groups.street, X = new WC.Geo(), q = K.rnd(52), Y = .085, [w, d] = SIZE.hall, H = SIZE.ceil, N = -d / 2, E = w / 2, L = SIZE.lift / 2, bw = SIZE.bay, bx = i => (i - (SIZE.bays - 1) / 2) * bw, front = N + SIZE.depth;
  const shade = (x, z) => { let k = .52 + Math.max(0, 1 - Math.hypot(x, z) / 24) * .75; for (let i = 0; i < SIZE.bays; i++) k += Math.max(0, 1 - Math.hypot(x - bx(i), z - N - 7) / 12) * .5; return [k * .95, k, k * 1.08]; };
  floor(ground, tone(floorTex(K), [.24, .265, .31]), -E, E, N, -N, 4, 8, Y, shade, 'bay'); floor(ground, tone(K.groundTex('asphalt', { color: 0x1a2028, seed: 8 }), [.16, .18, .21]), -260, 260, -260, 260, 65, 9, -.4, () => [.3, .3, .32], 'outside');
  // 벽 세 면과 천장(승강구만 뚫림)
  const M = bufs(), lo = [.95, .98, 1.05], hi = [.42, .45, .52]; quad(M, [-E, 0, N], [E, 0, N], [E, H, N], [-E, H, N], 0, 0, w / 5, H / 5, lo, hi); quad(M, [-E, 0, -N], [-E, 0, N], [-E, H, N], [-E, H, -N], 0, 0, d / 5, H / 5, lo, hi); quad(M, [E, 0, N], [E, 0, -N], [E, H, -N], [E, H, N], 0, 0, d / 5, H / 5, lo, hi);
  const down = (x0, x1, z0, z1, y, c) => quad(M, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], x0 / 5, z0 / 5, x1 / 5, z1 / 5, c); for (const r of [[-E, -L, N, -N], [L, E, N, -N], [-L, L, N, -L], [-L, L, L, -N]]) down(...r, H, [.4, .44, .52]); for (let x = -48; x <= 48; x += 12) if (Math.abs(x) > L) down(x - .5, x + .5, N, -N, H - 1.4, [.7, .76, .86]);
  // 승강구 안쪽 벽(위로 4m)과 그 위의 무대 빛
  for (const [a, b] of [[[-L, -L], [L, -L]], [[-L, L], [-L, -L]], [[L, -L], [L, L]]]) quad(M, [a[0], H, a[1]], [b[0], H, b[1]], [b[0], H + 4, b[1]], [a[0], H + 4, a[1]], 0, 0, 4, .8, [1.2, 1.3, 1.5], [2, 2.1, 2.3]);
  B.add(mesh(M, tone(wallTex(K), [.27, .3, .355]), 'hall')); await br();
  const frame = (y, t, m) => { for (const s of [-1, 1]) { K.box(S, L * 2, t, .1, 0, y, s * L, m); K.box(S, .1, t, L * 2, s * L, y, 0, m); } }; frame(H - .5, .3, K.basic(AMB)); K.glow(S, 0, H + 1.5, -L + .6, 34, 16, 0xcfe4ff, .5); K.pool(SG, 0, 0, 34, 34, 0xcfe4ff, .4, Y + .03);
  // 승강판: 바닥 테두리의 노란 빗금, 모서리 안내 기둥(높이 3m)
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const a = -L + (i + .5) * L / 10, c = i % 2 ? DK : YEL; X.box(L / 10, .05, .9, a, Y, s * (L - .45), 'plain', c); X.box(.9, .05, L / 10, s * (L - .45), Y, a, 'plain', c); } for (const a of [-1, 1]) for (const b of [-1, 1]) { K.box(S, .7, .08, .7, a * (L + 1), Y, b * (L + 1), K.basic(JADE)); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) K.box(S, 1.6, .05, .16, s * (L + 4 + i * 4), Y, 0, K.basic(i % 3 ? 0x2c6c62 : JADE));   // 승강판으로 가는 길 안내선
  // 정비 칸: 폭 16m 안에 양옆 작업대 두 층(4.2m, 8.4m)과 난간 1.1m, 가운데 12m는 기체 자리
  for (let i = 0; i <= SIZE.bays; i++) { const x = (i - SIZE.bays / 2) * bw; for (const z of [front, N + 1]) X.box(.7, 14, .7, x, 0, z, 'pn1', YEL); for (const y of SIZE.deck) { X.box(3.6, .25, SIZE.depth - 1, x, y, N + SIZE.depth / 2, 'pn0', STEEL, { under: 1 }); for (const s of [-1, 1]) for (const r of [.55, SIZE.rail]) X.box(.07, .07, SIZE.depth - 1, x + s * 1.75, y + .2 + r, N + SIZE.depth / 2, 'plain', YEL); X.box(3.6, .07, .07, x, y + .2 + SIZE.rail, front - .5, 'plain', YEL); K.box(S, 3.2, .12, .1, x, y + .06, front - .42, K.basic(i % 2 ? AMB : 0xffd9a0)); }
    for (const s of [-.3, .3]) X.box(.07, 9.4, .07, x + s, 0, front + .1, 'plain', [.5, .52, .55]); for (let y = .4; y < 9.2; y += .45) X.box(.6, .05, .05, x, y, front + .1, 'plain', [.5, .52, .55]); if (q() < .9) person(X, x + (q() - .5), SIZE.deck[i % 2] + .25, N + 8 + q() * 3, q() * 6, q); }
  X.box(bw * SIZE.bays + .7, .8, .8, 0, 14, front, 'pn1', YEL, { under: 1 });
  for (let i = 0; i < SIZE.bays; i++) { const x = bx(i), z = N + 6; K.sign(S, `${i + 1}`, '#101820', i === 2 || i === 3 ? '#5fe8c0' : '#ffb04a', 2.4, 2.4, x, 14.4, front + .46, { w: 64, h: 64, glow: 4 }); K.box(S, 9, .16, .4, x, 13.4, N + 5, K.basic(0xe8f2ff)); K.glow(S, x, 13.2, N + 5.6, 13, 5, 0xbfd8ff, .35); K.pool(SG, x, N + 8, 14, 13, 0xbfd8ff, .26, Y + .03); X.box(10, .3, 9, x, 0, z, 'pn0', STEEL);
    if (i === 0 || i === 5) { for (let k = 0; k < 3; k++) { X.box(8, .2, 1.8, x, 1.6 + k * 2.1, N + 1.6, 'plain', DK); for (let m = 0; m < 4; m++) X.box(1.2 + q() * .6, .6 + q() * .9, 1.2, x - 3 + m * 2, 1.8 + k * 2.1, N + 1.6, 'pn' + (m % 3), PART[(m + k) % 4]); } for (const s of [-4, 0, 4]) X.box(.16, 7.4, .16, x + s, 0, N + 2.6, 'plain', YEL); }
    else if (i === 1 || i === 4) { const s = i === 1 ? 1 : -1; for (const k of [-1, 1]) { X.box(.12, 6, .12, x + k * 1.7, 7.6, N + 5, 'plain', DK); } X.cyl(.7, .7, 7.4, x, 6.6, N + 5, PART[2], 12, { axis: 'x' }); X.box(2.6, 2.2, 2.2, x + s * 2.4, 5.6, N + 5, 'pn0', PART[i === 1 ? 0 : 1]); X.box(1.5, .5, 1.5, x - s * 3.4, 6.35, N + 5, 'plain', DK); X.box(6, 1, 2.6, x, .3, N + 5, 'pn1', DK); }
    else { for (const k of [-1, 1]) { X.box(1.3, 1, 3.4, x + k * 1.9, .3, z, 'pn1', DK); K.box(S, .9, .06, .14, x + k * 1.9, 1.32, z + 1.5, K.basic(JADE)); } X.box(2, 5, .9, x, 3, N + 1.2, 'pn0', STEEL); for (const k of [-1, 1]) X.box(.5, .5, 3, x + k * 1.4, 7, N + 2.2, 'pn1', YEL); } }
  await br();
  // 서쪽: 바깥으로 나가는 큰 문(폭 14m, 높이 16m). 동쪽: 사람 문과 부품 선반
  X.box(.9, 16, 14, -E, 0, 8, 'pn1', [.17, .19, .23]); for (let k = 0; k < 9; k++) X.box(.14, .14, 13.6, -E + .5, 1 + k * 1.7, 8, 'plain', [.34, .37, .42]); for (const e of [-1, 1]) { X.box(1.5, 17, 1.1, -E + .1, 0, 8 + e * 7.5, 'pn0', YEL); K.box(S, .1, 12, .3, -E + .95, 1.5, 8 + e * 7.5, K.basic(AMB)); } X.box(1.5, 1.3, 16, -E + .1, 16, 8, 'pn0', YEL, { under: 1 });
  for (const z of [-2, 24]) { X.box(.3, 2.1, 1.1, E - .1, 0, z, 'plain', [.3, .5, .46]); K.box(S, .1, .3, 1.1, E - .3, 2.4, z, K.basic(JADE)); K.glow(S, E - .5, 2.6, z, 4, 3, JADE, .4, { ry: -Q }); } for (let k = 0; k < 3; k++) for (let m = 0; m < 6; m++) X.box(2.4, 1.5 + q() * .8, 2, E - 2, .2 + k * 2.6, 4 + m * 2.5, 'pn' + (m % 3), PART[(m + k * 2) % 4]); for (let k = 0; k < 4; k++) X.box(3, .2, 16, E - 2, k * 2.6, 10.2, 'plain', DK);
  // 천장 주행 크레인과 배관, 일하는 사람들(키 1.6~1.8m)
  X.box(1.4, 1.6, d - 4, -40, H - 3.4, 0, 'pn1', YEL, { under: 1 }); X.box(2.6, 1.2, 3, -40, H - 4.6, -6, 'pn0', DK, { under: 1 }); X.box(.12, 5, .12, -40, H - 9.6, -6, 'plain', DK); X.box(.9, 1.1, .5, -40, H - 10.6, -6, 'plain', YEL); for (const y of [16, 17.2]) X.cyl(.35, .35, w - 2, 0, y, N + .9, [.3, .34, .4], 10, { axis: 'x' });
  for (const [x, z] of [[-44, -20], [-38, -9], [-20, -20], [-8, -21], [9, -20], [21, -14], [37, -21], [44, -6], [46, 20], [-47, 20], [-22, 24], [6, 31]]) person(X, x, Y, z, q() * 6, q);
  B.add(X.mesh(WC.wallM));
}

export default {
  field: { w: 100, h: 46 }, plan: { city: [], tower: [], lamps: [], spawn: { A: [-34, 12], B: [34, -12] } }, sides: [], covers: coverList(OBJ),
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 110, d: 72, x: 0, z: 0 }, license: '가상 장소(직접 그림)', virtual: true,
  mood: { skin: { look: [.92, 1, 1.12], cover: [.96, 1, 1.06] }, rain: 0, refl: .24, light: { key: [1.02, 1.08, 1.2], fill: [1.2, .85, .5], amb: [.9, 1, 1.16] }, sun: [-2, 14, 6], key: 2.2, bot: { rim: [0xbfe0ff, .5] } },
  weather: { lamp: 0xbfd8ff, sky: { top: 0x070a10, mid: 0x0a0e15, horizon: 0x0e131b, ground: 0x06080c, sunDir: [.3, .4, -1], sunColor: 0x0e131b, sunSize: 1, sunGlow: 0, stars: 0, clouds: 0, cloudColor: 0x0e131b },
    env: { background: 0x080c12, fog: { color: 0x121922, near: 80, far: 420, backdropFar: 420 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  builders, build,
};
