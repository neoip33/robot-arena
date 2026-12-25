// 도쿄 10번 칸 "세 바람" 전장: 시부야 스크램블 교차로(강풍 부는 밤, 보스 가마이타치 세 대). 칸 조건은 docs/stages/0-cells.md 6장, 치수표는 docs/TOKYO-FULL.md
// 자리: 전장 가운데 = 동경 139.700746, 북위 35.659383(하치코 광장과 교차로 사이). 화면 북쪽(-z) = 실제 북서쪽(역에서 교차로를 보는 유명한 방향)
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 139.700746 --lat 35.659383 --rot 54 --r 620 --south 200 --out prototype/maps/full/tokyo/shibuya.json
//   일부러 다르게: 교차로를 둘러싼 건물을 14~40m 뒤로 물림(MOVE), 역 건물은 무너져 비었다고 봄, 선로 다리는 전장 동쪽 끝 밖에서 끊김(보스 키가 커서 전장 안에는 다리를 두지 않음)
//   배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/tokyo/shibuya.js
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeTokyoKit, cityBus, Q, LICENSE, OFF } from './kit.js';
import station from '../../seoul-real/place-station.js';
const V = import.meta.url;
const BLD = [[-57.6, 20, 4, 5, 1, 3, 1], [57.6, 34, 4, 5, 1, 1, 1], [57.6, -34, 4, 4, 1, 4, 1]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], BOX = [6.5, 2.6, 2.6];
const OBJ = [
  ['citybus', '멈춰 선 버스', -26, -8, .5, BUS, 220, .85], ['citybus', '멈춰 선 버스', 27, 12, -.35, BUS, 220, .85], ['citybus', '멈춰 선 버스', 4, 43, Q + .2, BUS, 220, .85],
  ['container', '점령군 컨테이너', -33, 42, .3, BOX, 300, 1], ['container', '점령군 컨테이너', 24, -44, .1, BOX, 300, 1], ['container', '점령군 컨테이너', -46, -30, Q, BOX, 300, 1],
  ['jersey', '콘크리트 방호벽', -8, -30, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 10, 28, -.1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 30, -16, .9, JER, 80, .3], ['jersey', '콘크리트 방호벽', -30, 16, .9, JER, 80, .3], ['jersey', '콘크리트 방호벽', 36, 49, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', -14, -49, 0, JER, 80, .3],
  ['car', '버려진 승용차', 11, -24, .8, CAR, 80, .45], ['car', '불탄 승용차', -12, 22, 2.2, CAR, 80, .45], ['car', '버려진 승용차', 46, -8, 1.4, CAR, 80, .45], ['van', '버려진 승합차', -52, -6, .2, [4, 2.4, 2.2], 80, .45], ['crates', '점령군 물자 상자', -15, 49, .2, [4, 1.8, 2], 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 61 + i * 7, hurt }]);
// 전장을 비우려고 물린 건물: 실제 자리(가운데 좌표) → 옮긴 거리
const move = (x, z) => z < -44 && x > -45 && x < 90 ? [0, -20] : x > 40 && z < 0 && z > -60 ? [44, -6] : x < -45 && z < -20 && z > -105 ? [-26, -14] : x < -60 && z < 40 && z > -20 ? [-24, 0] : [0, 0];

async function build(ctx) {
  const D = await (await fetch(new URL('./shibuya.json', V))).json(), P = makePlaceKit(ctx, { seed: 1010, look: [.5, .5, .56], gnd: [.36, .36, .4], war: .3, dmg: .45, lit: .1, warm: [[-26, -8, 16, .5], [30, 20, 12, .35], [4, -40, 34, .3]] }), J = makeTokyoKit(ctx, P), { X, L, q } = P;
  const mid = p => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length], near = D.near.map(b => { const [dx, dz] = move(...mid(b.p)); return dx || dz ? { ...b, p: b.p.map(([x, z]) => [x + dx, z + dz]) } : b; });
  const named = s => near.find(b => (b.n || '').includes(s)), QF = named('Q-FRONT'), isCyl = (x, z) => Math.hypot(x + 76, z + 139) < 14;
  near.forEach((b, i) => { if (b.k === 'punch' || b.k === 'brick') { b.k = ['strip', 'punch', 'glass', 'fin', 'punch', 'strip', 'stone'][i * 5 % 7]; b.c = [[1, .95, .9], [.75, .8, .9], [.95, .95, 1], [.8, .7, .66]][i % 4]; } });
  if (QF) QF.k = 'glass'; P.towers(near, { skip: (x, z, b) => (Math.abs(x) < 72 && z > -58 && z < 170 && !(x > 60 && z < 0)) || isCyl(x, z) || (z > 60 && Math.abs(x) < 90) }); await ctx.br();

  /* ── 바닥: 검은 아스팔트 네거리, 둘레 보도, 역 앞 광장 ── */
  P.floor('asphalt', -130, 130, -130, 70, { y: P.Y - .02, name: 'road' }); P.floor('asphalt', -420, 420, -460, 230, { y: P.Y - .08, step: 60, col: .8, name: 'far' });
  P.pad('paver', [[-64, 14], [-30, 20], [-14, 34], [-10, 62], [-64, 62]], { name: 'side' }); P.pad('paver', [[14, 26], [36, 18], [64, 4], [64, 62], [14, 62]], { name: 'side' }); P.pad('paver', [[34, -20], [64, -34], [120, -60], [120, -20], [52, -2], [38, -8]], { name: 'side' }); P.pad('paver', [[-64, -8], [-42, -22], [-34, -44], [-60, -62], [-120, -62], [-120, -8]], { name: 'side' }); P.pad('paver', [[4, -46], [28, -40], [58, -62], [58, -90], [4, -90]], { name: 'side' });
  // 횡단보도 다섯 줄: 둘레 넷과 대각선 하나(약 36m). X자가 아님
  J.zebra(-20, 15, 16, -26, 6.5); J.zebra(-34, -20, -28, 12, 5.5); J.zebra(-6, 32, 14, 26, 5.5); J.zebra(28, 16, 32, -14, 5.5); J.zebra(-28, -38, 4, -42, 5.5);
  for (const [x0, x1, z] of [[-120, -44, 2.5], [44, 120, 8]]) for (const o of [-6.4, -3.2, 3.2, 6.4]) P.lane(z + o, x0, x1, { across: 1 }); for (const o of [-3.3, 0, 3.3]) P.lane(-14 + o * 1.2, -130, -50, {});
  for (const [x, z, r] of [[-16, -76, 0], [-10, -76, 0]]) P.arrow(x, z, r);

  /* ── 큰 유리 건물의 전광판 벽: 교차로의 주인공. 옥상 화면 18×9.75, 앞면 전체 453㎡(24.6×18.4)와 주 화면 99.5㎡(13.3×7.5)는 고증.md 의 실제 값 ── */
  if (QF) { const c = mid(QF.p), z = Math.max(...QF.p.map(v => v[1])) + .8, x = c[0] + 1; const dy = 8, roof = 27.2; X.box(25, roof - 5.6, .8, x, 5.6, z - .5, 'plain', [.05, .06, .08]); L.box(24.6, 18.4, .1, x, dy, z - .05, 'plain', [.10, .13, .30]);
    J.sign('board', 9, x, dy + 10.4, z + .1, 0, 13.3, 7.5, { on: 1.25 }); J.sign('wide', 5, x, dy + 5.5, z + .1, 0, 24, 4, { on: 1.1 }); J.sign('wide', 2, x, dy + .7, z + .1, 0, 24, 4);
    J.sign('board', 1, x, roof + 1.2, z, 0, 18, 9.75, { on: 1.25 }); for (const s of [-1, 1]) X.box(.5, 11, .5, x + s * 7.6, roof, z - 1, 'plain', [.12, .13, .15]); for (const s of [-1, 1]) L.box(.18, roof - 6, .18, x + s * 12.4, 6, z + .1, 'plain', [.3, 1, 1.2]); K_glow(ctx, x, 26, z + 1.4, 44, 30, 0x6a3a90, .2); }
  // 은빛 원통 탑(실제 자리 -76, -139). 꼭대기 글자는 지어낸 상호
  { const x = -72, z = -132, n = 28; P.prism(P.ngon(x, z, 8.6, n), 0, 46, 'fin', [.95, .9, 1]); P.cap(P.ngon(x, z, 8.6, n), 46, [.5, .5, .52]); const s = J.text('七つ釘', { bg: '#1a0a14', fg: '#ff5a8a', w: 256, h: 84 }); for (const a of [-.45, .35]) J.panel(s, x + Math.sin(a) * 9.2, 37.5, z + Math.cos(a) * 9.2, a, 9, 3.2, 1.4); for (let k = 0; k < 14; k++) { const a = -1.4 + k * .215; L.box(.14, 34, .14, x + Math.sin(a) * 8.75, 3, z + Math.cos(a) * 8.75, 'plain', [.55, .12, .3]); } }
  // 교차로를 보는 벽마다 간판
  let i = 3; for (const b of near) { const c = mid(b.p), d = Math.hypot(c[0], c[1]); if (d > 190 || b === QF || isCyl(...c) || c[1] > 40 || (Math.abs(c[0]) < 72 && c[1] > -58 && !(c[0] > 60 && c[1] < 0))) continue; i = J.dressTower(b, i, { big: .75, sode: 1, wide: 1 }); } await ctx.br();

  /* ── 전장 동쪽 끝 밖에서 끊긴 선로 다리와 걸친 전철(초록 띠) ── */
  const via = J.viaduct([[74, 40], [150, -14], [240, -80]], { w: 11, y: 8, rail: 2, pier: 24, col: [.34, .36, .38] }); J.train(via, 6, 4, { y: 8, off: -2.6, col: [.3, .62, .16] }); P.heap(72, 42, 10, 8, 2.4);

  /* ── 거리 소품과 크기 자 ── */
  J.signal(-20, 21, .75); J.signal(20, -30, Math.PI + .6); J.signal(34, 20, 2.4); J.signal(-38, -24, -.6); J.signal(-32, -44, .2);
  J.taxi(-40, -14, .4); J.taxi(18, 4, 2.6, [.2, .3, .12]); J.taxi(58, 14, .1); J.taxi(-72, -4, 0); J.taxi(84, 4, 3.2); J.bus(-94, 6, .05); J.bus(100, 13, 3.1, [.5, .1, .1]);
  for (const [x, z, r] of [[-61, 44, Q], [-61, 45.2, Q], [61, 56, -Q]]) J.vend(x, z, r, [[.6, .1, .1], [.12, .2, .5], [.8, .8, .78]][Math.abs(x + z | 0) % 3]);
  for (const [x, z, s, on] of [[-24, 26, 1, 1], [18, 32, -1, 1], [38, -24, -1, 1], [-42, -26, 1, 0], [6, -50, 1, 1], [-62, 58, 1, 1], [62, 60, -1, 0]]) P.lamp(x, z, { side: s, on }); for (const [x, z] of [[-40, 30], [-50, 52], [44, 44], [56, 48]]) P.tree(x, z, 7, { leaf: 'zelkova', n: 110, bare: .6 });
  // 공사 가림막과 크레인: 역 둘레는 지금도 공사 중
  for (let k = 0; k < 9; k++) X.box(3.6, 3, .12, -58 + k * 3.7, 0, 64, 'plain', [.7, .71, .7]); for (const [x, z, h] of [[-120, -190, 70], [150, -150, 84]]) { X.box(2, h, 2, x, 0, z, 'plain', [.5, .16, .1]); X.box(46, 1.6, 1.6, x + 12, h, z, 'plain', [.5, .16, .1], { ry: .4 }); L.box(.7, .7, .7, x, h + 2, z, 'plain', [2, .2, .1]); }

  /* ── 침공 흔적과 불 ── */
  for (const [x, z, r] of [[-4, 4, 4], [-22, -24, 3.4], [20, -6, 3], [2, -18, 2.6], [-40, 4, 3], [40, 30, 3.2]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[-58, -48, 14, 9, 2.4], [60, -52, 12, 8, 2], [-60, 34, 9, 7, 1.4], [30, 60, 14, 6, 1.6], [-30, 62, 14, 5, 1.2]]) P.heap(x, z, w, d, h); P.debris(62, 58, 240);
  for (const [x, z, r, f] of [[-66, -20, .5], [66, 26, 1.1, 1], [10, -62, .2], [-8, -70, 1.5]]) P.wreck(x, z, r, f); for (const a of [[-58, 1.6, -47, 2.6], [66, 1, 26, 1.8], [30, 1.2, 60, 2]]) P.fire(...a); for (const a of [[-60, 3, -50, 5, 60, 12], [150, 40, -190, 16, 120, 9]]) P.smoke(...a);
  // 강풍에 날리는 종이와 간판 조각
  { const n = 90, g = new ctx.THREE.PlaneGeometry(.5, .34), m = new ctx.THREE.InstancedMesh(g, new ctx.THREE.MeshBasicMaterial({ color: 0xb8b4aa, side: ctx.THREE.DoubleSide }), n), o = new ctx.THREE.Object3D(), R = Array.from({ length: n }, () => [q() * 160, 1 + q() * 24, q() * 140 - 80, q() * 6, 9 + q() * 9]); m.name = 'paper'; m.frustumCulled = false; m.userData.keep = true; ctx.groups.detail.add(m); ctx.tick(t => { for (let i = 0; i < n; i++) { const [a, y, z, p, v] = R[i]; o.position.set((a + t * v) % 160 - 80, y + Math.sin(t * 1.7 + p) * 1.4, z + Math.sin(t * .8 + p) * 4); o.rotation.set(t * 3 + p, t * 2.2 + p, p); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; }); }
  J.finish(); await P.finish();
}
function K_glow({ K, groups }, ...a) { K.glow(groups.detail, ...a); }
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-20, 40], B: [18, -34] } }, sides: [], covers, cam: { el: [13, 19], lift: [.12, .26] },
  off: OFF, wetFloor: { holes: [], w: 128, d: 120, x: 0, z: 0 }, license: LICENSE, builders: ctx => ({ ...station.builders(ctx), citybus: cityBus(ctx) }), build,
};
