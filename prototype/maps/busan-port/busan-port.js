// 부산 항구 전장(가상 부두) 3D 장면. 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽(바다).
// 사용: import * as THREE from 'three'; import {buildBusanPort} from './busan-port.js';
//       const port = await buildBusanPort(THREE, {layoutUrl:'./busan-port-layout.json', demUrl:'./busan-dem.json'});
//       scene.add(port.root);  port.covers.stackL.hp -= 120; port.covers.stackL.updateStage();
//       port.cranes.left.setDamage(0.6);  // 끝 벽 크레인 붐 기울이기(연출만, 판정 없음)
// 공용 도구는 ../kit/map-kit.js. 수치는 busan-port-layout.json.
import { makeKit } from '../kit/map-kit.js';

export async function buildBusanPort(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './busan-port-layout.json')).json();
  const K = makeKit(THREE, { font: opt.font }), { toon, basic, box, cyl, rnd } = K;
  const r = rnd(opt.seed ?? 7);
  const root = new THREE.Group(); root.name = 'busanPort';
  const groups = { ground: new THREE.Group(), edge: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group(), water: new THREE.Group() };
  for (const [k, g] of Object.entries(groups)) { g.name = k; root.add(g); }

  // 컨테이너 무늬: 세로 골판 + 위아래 테두리. 색마다 하나
  const ribMats = new Map();
  const ribMat = (hex, repX = 3, repY = 1) => { const k = hex + ':' + repX + ':' + repY; if (ribMats.has(k)) return ribMats.get(k);
    const t = K.canvasTex(16, 8, g => { const c = new THREE.Color(hex), dk = c.clone().multiplyScalar(.72).getStyle(), lt = c.clone().lerp(new THREE.Color(0xffffff), .12).getStyle();
      g.fillStyle = c.getStyle(); g.fillRect(0, 0, 16, 8); for (let x = 0; x < 16; x += 2) { g.fillStyle = dk; g.fillRect(x, 1, 1, 6); } g.fillStyle = lt; g.fillRect(0, 0, 16, 1); g.fillStyle = dk; g.fillRect(0, 7, 16, 1); });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY); const m = new THREE.MeshToonMaterial({ map: t, gradientMap: K.grad }); ribMats.set(k, m); return m; };
  const CCOL = [0x3f6f73, 0x8a4a32, 0x2f4a6a, 0x6a6f74, 0x7a6a3a, 0x4a5a3a, 0x5a3a4a];
  const container = (p, x, y, z, col, o = {}) => box(p, 6.1, 2.6, 2.44, x, y, z, ribMat(col), o);

  // ── 부두 바닥과 바다 ──
  // 경기장 크기(layout.arena): 40×8.4m 기준으로 그린 부두·가장자리를 폭·깊이 배율(SX, SZ)만큼 늘림. 벽 자리는 layout.arena.walls
  const AR = layout.arena, SX = (AR.width_m || 40) / 40, SZ = (AR.depth_m || 8.4) / 8.4, WB = AR.walls.back.z, WL = AR.walls.left.x, WR = AR.walls.right.x;
  const G = groups.ground, wz = AR.water.edgeZ, wy = AR.water.surfaceY;
  box(G, 90 * SX, .6, 18 * SZ, 0, -.6, wz - 9 * SZ, toon(0x4a4e54));
  for (const z of [AR.z[0], AR.z[1] - .1]) box(G, 90 * SX, .03, .15, 0, 0, z, basic(0xc9a23a));          // 구역 앞뒤 선(노랑)
  for (let x = -40 * SX; x < 40 * SX; x += 6.6) box(G, .12, .03, 2.6, x, 0, WB + 2.5, basic(0x8a8f94));          // 컨테이너 자리 표시
  for (let x = -44 * SX; x < 44 * SX; x += 2.2) box(G, 1.1, .03, .5, x, 0, 0, basic(0x6a6a5a));             // 가운데 돌격로 점선(흐린 노랑)
  box(G, 90 * SX, 1.6 + .6, .6, 0, wy - .6, wz + .3, toon(0x3a3e44));                                 // 안벽 앞면
  for (let x = -42 * SX; x < 42 * SX; x += 4) box(G, 1.6, 1.4, .35, x, wy + .1, wz + .75, toon(0x15171a)); // 방현재(검은 고무)
  for (let x = -40 * SX; x < 40 * SX; x += 8) { cyl(G, .25, .32, .55, x + 2, 0, wz - .35, toon(0x2a2c30), 10); cyl(G, .36, .36, .1, x + 2, .55, wz - .35, toon(0x2a2c30), 10); }
  box(G, 90 * SX, .02, .2, 0, 0, wz - .1, basic(0xf2b134));                                            // 부두 끝 경고선
  // 바다: 짙은 청록 + 물결 띠
  const W = groups.water;
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), toon(0x1a3e4c)); sea.rotation.x = -Math.PI / 2; sea.position.set(0, wy, wz + 200); W.add(sea);
  const foam = [];
  for (let i = 0; i < 60; i++) { const m = box(W, 2 + r() * 6, .02, .15, (r() - .5) * 80 * SX, wy + .02, wz + 1 + r() * 30, basic(i % 3 ? 0x2a5a68 : 0x3f7a88)); foam.push(m); }
  // 불빛 반사: 크레인·창고 조명 아래 바다에 흔들리는 띠
  for (const [x, c] of [[WL, 0xff5a4a], [WR, 0xffd8a0], [-8 * SX, 0xffd8a0], [8 * SX, 0xffd8a0]]) for (let i = 0; i < 9; i++) { const m = box(W, .4 + r() * 1.6, .02, .25, x + (r() - .5) * 2, wy + .03, wz + 2 + i * 1.6 + r(), basic(c)); m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = .55 - i * .05; foam.push(m); }

  // ── 가장자리: 뒤 컨테이너 벽, 양 끝 크레인·창고, 조명탑 ──
  const E = groups.edge;
  { const bat = CCOL.map(() => new K.BoxBatch(6.1 / 3, 2.6));
    for (let row = 0; row < 2; row++) for (let x = -44 * SX; x < 44 * SX; x += 6.3) { const n = 4 + Math.floor(r() * 2) - row; for (let k = 0; k < n; k++) bat[Math.floor(r() * CCOL.length)].add(6.1, 2.6, 2.44, x + 3.05 + (r() - .5) * .2, k * 2.6, WB - 1.3 - row * 2.6); }
    bat.forEach((b, i) => { if (b.idx.length) E.add(b.mesh(ribMat(CCOL[i], 1, 1))); }); }
  for (const x of [-12 * SX, 12 * SX]) { cyl(E, .25, .35, 26, x, 0, WB + .9, toon(0x5a6068), 8); box(E, 3, .6, .8, x, 26, WB + .9, toon(0x2a2e34)); box(E, 2.6, .3, .1, x, 25.8, WB + 1.35, basic(0xffd8a0)); }
  // 안벽 크레인(STS): 다리 4개, 위 거더, 바다 쪽 붐
  const cranes = {};
  const crane = (cx, side) => { const g = new THREE.Group(); g.position.set(cx, 0, 0); E.add(g);
    const steel = toon(0x7d8b99), warn = toon(0xc98a2a), dk = toon(0x2c3742);
    for (const dx of [0, side * 14]) for (const z of [wz - 1, wz - 17]) { box(g, 1.4, 30, 1.4, dx, 0, z, steel); box(g, 2.2, .8, 2.2, dx, 0, z, dk); }
    for (const dx of [0, side * 14]) { box(g, 1.2, 1.2, 16, dx, 30, wz - 9, steel); box(g, 1, 1, 16, dx, 16, wz - 9, steel); }
    box(g, 14, 1.4, 1.4, side * 7, 30, wz - 1, steel); box(g, 14, 1.4, 1.4, side * 7, 30, wz - 17, steel);
    box(g, 6, 4, 5, side * 7, 31.4, wz - 13, toon(0xb8bcc0)); box(g, 2.5, .3, 5.1, side * 7, 33, wz - 13, warn);
    // 기계실 위 A자 기둥
    for (const dx of [side * 2, side * 12]) { box(g, .8, 14, .8, dx, 31.4, wz - 4, steel, { rx: .25 }); }
    // 붐: 바다 쪽(+z)으로 뻗음. pivot 을 바다 쪽 다리 위에 두고 기울임
    const boom = new THREE.Group(); boom.position.set(0, 36, wz - 1); g.add(boom);
    for (const dx of [0, side * 14]) box(boom, 1, 1.6, 46, dx, 0, 23, steel);
    for (let z = 2; z < 46; z += 6) box(boom, 14, .4, .4, side * 7, 1.2, z, steel);
    box(boom, 4, 2.6, 3, side * 7, -3.2, 20, toon(0x3a4652)); box(boom, 4.1, .4, 3.1, side * 7, -.8, 20, warn); // 트롤리
    for (let i = 0; i < 4; i++) box(g, 1.2, .3, .3, side * (2 + i * 3), 29.4, wz - 1.3, warn);
    const lamp = box(g, .6, .6, .6, 0, 30.8, wz - .6, basic(0xff5a4a));
    return (cranes[side < 0 ? 'left' : 'right'] = { group: g, boom, damage: 0, setDamage(t) { this.damage = t; boom.rotation.x = t * .32; boom.position.y = 36 - t * 2; lamp.visible = t < .5; } }); };
  crane(WL, -1); crane(WR, 1);
  // 오른쪽 창고 14m
  box(E, 12, 14, 16, WR + 6, 0, -2, toon(0x6a6f74)); box(E, 12.2, .8, 16.2, WR + 6, 14, -2, toon(0x3a4048));
  for (let i = 0; i < 3; i++) box(E, .1, 6, 4, WR - .05, 0, -6 + i * 5, ribMat(0x4a5058, 1, 3));
  box(E, .1, 1.4, 7, WR - .06, 9, -2, K.signMat('3번 창고', '#13304a', '#dff6ff'));
  box(E, 3, 10, 8, WL - 4, 0, -2, toon(0x4a5058)); // 왼쪽 크레인 뒤 관리동(끝 벽을 메움)

  // ── 엄폐물 ──
  const rub = [toon(0x5a5e64), toon(0x3a3e44), toon(0x6a5040)];
  const builders = {
    containerStack(g, c, st, rr) {
      const cols = [CCOL[(c.id.length + 1) % 7], CCOL[(c.id.length + 3) % 7], CCOL[(c.id.length + 5) % 7]];
      if (st === 3) { for (let i = 0; i < 3; i++) box(g, 6.1, .9 - i * .2, 2.44, (rr() - .5) * 3, 0, (rr() - .5) * 1.6, ribMat(cols[i]), { ry: (rr() - .5) * .8 }); for (let i = 0; i < 8; i++) box(g, .4 + rr(), .1, .4 + rr(), (rr() - .5) * 7, 0, (rr() - .5) * 3, rub[i % 3]); return; }
      container(g, 0, 0, 0, cols[0]);
      if (st <= 1) { container(g, st ? .15 : 0, 2.6, 0, cols[1], { ry: st ? .03 : 0 }); container(g, st ? -.35 : 0, 5.2, 0, cols[2], { ry: st ? -.08 : 0 }); }
      if (st === 1) { box(g, .08, 2.4, 1.1, 3.1, 2.7, .6, ribMat(0x2a2e34, 1, 1), { ry: .9 }); for (let i = 0; i < 4; i++) box(g, .9, .5, .06, (rr() - .5) * 5, 1 + rr() * 5, 1.25, toon(0x23272c)); }
      if (st === 2) { container(g, .3, 2.6, 0, cols[1], { rz: .12 });            // 2단째가 기울어 높이 약 4.7m
        box(g, 6.1, 2.6, 2.44, 4.6, -.2, 1.8, ribMat(cols[2]), { rz: 1.2, ry: .4 });  // 떨어진 맨 위 칸
        for (let i = 0; i < 6; i++) box(g, .5 + rr(), .15, .5 + rr(), (rr() - .5) * 8, 0, 1.4 + rr() * 1.2, rub[i % 3]); }
    },
    storageTank(g, c, st, rr) { const R = c.size[0] / 2, H = c.size[1], body = toon(0xb4bcc4), band = toon(0xc98a2a), dk = toon(0x2c3742);
      if (st === 3) { cyl(g, R, R * 1.05, .9, 0, 0, 0, body, 16); for (let i = 0; i < 10; i++) box(g, .5 + rr(), .1 + rr() * .4, .3 + rr(), (rr() - .5) * 5, 0, (rr() - .5) * 4, i % 2 ? body : rub[i % 3], { ry: rr() * 3 }); return; }
      const h = st === 2 ? H * layout.stages.halfHeight : H;
      cyl(g, R, R, h, 0, 0, 0, body, 16); cyl(g, R * 1.02, R * 1.02, .35, 0, h * .55, 0, band, 16);
      if (st < 2) { cyl(g, R * .2, R, .5, 0, h, 0, body, 16); box(g, .1, h, .5, R * .92, 0, R * .3, dk); for (let y = .5; y < h; y += .6) box(g, .5, .06, .5, R * .95, y, R * .3, dk); box(g, .9, .5, .05, 0, h * .78, R + .01, K.signMat('3호', '#13304a', '#dff6ff')); }
      if (st === 1) { box(g, .5, 2.4, .05, -R * .5, 1, R * .87, toon(0x3a3020), { ry: -.5 }); box(g, .9, .7, .05, R * .3, 4.4, R * .96, toon(0x8a929a), { ry: .3 }); }
      if (st === 2) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; box(g, .7, .3 + rr() * 1.4, .08, Math.cos(a) * R * .97, h, Math.sin(a) * R * .97, body, { ry: -a + Math.PI / 2 }); }
        for (let i = 0; i < 6; i++) box(g, .5 + rr(), .15, .5 + rr(), (rr() - .5) * 5, 0, R + rr() * 1.2, rub[i % 3]); }
    },
    openTop(g, c, st, rr) { const col = 0x5a6a74, [w, h, d] = c.size;
      if (st === 3) { box(g, w, .5, d, 0, 0, 0, ribMat(col)); return; }
      box(g, w, .3, d, 0, 0, 0, toon(0x2c3742));
      box(g, w, h - .3, .12, 0, .3, -d / 2 + .06, ribMat(col, 3, 1), { rx: st === 1 ? -.12 : 0 });
      if (st < 2) box(g, w, h - .3, .12, 0, .3, d / 2 - .06, ribMat(col, 3, 1)); else box(g, w * .7, .12, 1.4, .6, 0, d / 2 + .9, ribMat(col), { ry: .3 });
      box(g, .12, h - .3, d, -w / 2 + .06, .3, 0, ribMat(col, 1, 1)); box(g, .12, h - .3, d, w / 2 - .06, .3, 0, ribMat(col, 1, 1));
      if (st === 0) for (let i = 0; i < 3; i++) box(g, 1.2, 1, 1, -1.8 + i * 1.8, .3, 0, toon(0x8a6a4a)); },
    oilDrums(g, c, st, rr) { if (st >= 2) { box(g, 3.2, .03, 2.2, 0, 0, 0, toon(0x16120e)); if (st === 2) for (let i = 0; i < 3; i++) cyl(g, .3, .3, .5, -.8 + i * .8, 0, (rr() - .5) * .6, toon(0x5a1a1a), 10, { rz: Math.PI / 2 }); return; }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const lean = st === 1 && i === 2 && j === 0; cyl(g, .3, .3, .9, -.9 + i * .6, 0, -.3 + j * .6, toon(i % 2 ? 0x8a2a2a : 0x2a4a6a), 10, lean ? { rz: .3 } : {}); }
      box(g, 2.6, .12, 1.4, 0, 0, 0, toon(0x6a5a40)); }
  };
  const covers = K.makeCovers(groups.covers, layout, builders, opt.seed ?? 7);
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);

  // ── 먼 배경 ──
  let backdropInfo = null;
  if (opt.backdrop !== false && (opt.demUrl || opt.dem)) {
    const dem = opt.dem || await (await fetch(opt.demUrl)).json();
    backdropInfo = K.backdrop(groups.backdrop, dem, layout.backdrop, { cityCount: opt.cityCount });
  }
  const env = { seaPlaneNote: 'backdrop 바다는 부두보다 1.1m 아래', background: 0x24344a, fog: { color: 0x31405a, near: 40, far: 9000 },
    lights: [{ type: 'hemi', sky: 0xa8c0d8, ground: 0x2a2620, intensity: 1.1 }, { type: 'dir', color: 0xffd6a8, intensity: 1.6, pos: [-40, 30, 30] }] };
  // 물결: 매 프레임 port.tick(dt) 를 부르면 띠가 천천히 흔들림(선택)
  let t = 0; const tick = dt => { t += dt; foam.forEach((m, i) => { m.position.x += Math.sin(t * .4 + i) * dt * .3; }); };
  return { root, groups, covers, cranes, env, layout, tick, backdropInfo };
}
