// 부산 항구 전장(가상 부두) 3D 장면. 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽(바다).
// 사용: import * as THREE from 'three'; import {buildBusanPort} from './busan-port.js';
//       const port = await buildBusanPort(THREE, {layoutUrl:'./busan-port-layout.json', demUrl:'./busan-dem.json'});
//       scene.add(port.root);  port.covers.stackL.hp -= 120; port.covers.stackL.updateStage();
//       port.cranes.left.setDamage(0.6);  // 끝 벽 크레인 붐 기울이기(연출만, 판정 없음)
// 공용 도구는 ../kit/map-kit.js. 수치는 busan-port-layout.json.
import { makeKit } from '../kit/map-kit.js';
import { makeOccupation } from '../kit/occupation.js';

export async function buildBusanPort(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './busan-port-layout.json')).json();
  // placement:'proposal' = 건물을 앞으로 당긴 배치안(layout.coverPlacementProposal, 2차 시험 반영)
  if (opt.placement === 'proposal' && layout.coverPlacementProposal) for (const ch of layout.coverPlacementProposal.changes) { const c = layout.covers.find(v => v.id === ch.id); if (c) { c.pos = ch.pos; c.size = ch.size; } }
  const K = makeKit(THREE, { font: opt.font }), { toon, basic, box, cyl, rnd } = K;
  const OPT = opt.option || 'A';   // A: 앞줄 낮은 컨테이너 있음(추천) | B: 앞줄 비움(부두 끝이 훤히 열려 넉백 위험 큼)
  const r = rnd(opt.seed ?? 7);
  const root = new THREE.Group(); root.name = 'busanPort';
  const groups = { sky: new THREE.Group(), ground: new THREE.Group(), edge: new THREE.Group(), detail: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group(), water: new THREE.Group() };
  const D = groups.detail;
  const sky = K.sky(groups.sky, { top: 0x23385a, mid: 0x5a7a9a, horizon: 0xf0b890, ground: 0x1a2430, sunDir: [-.8, .08, -.5], sunColor: 0xffb878, sunSize: 800, sunGlow: .7, clouds: .6, cloudColor: 0xb8a8a8 });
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
  const G = groups.ground, wz = layout.arena.water.edgeZ, wy = layout.arena.water.surfaceY;
  box(G, 90, .6, 18, 0, -.62, wz - 9, toon(0x4a4e54)); K.floor(G, 'concrete', 90, 18, 0, 0, wz - 9, 4, { color: 0x6a6a68, panels: 2, seed: 12 });
  for (const z of [-4.2, 4.2 - .1]) box(G, 90, .03, .15, 0, 0, z, basic(0xc9a23a));          // 구역 앞뒤 선(노랑)
  for (let x = -40; x < 40; x += 6.6) box(G, .12, .03, 2.6, x, 0, -7, basic(0x8a8f94));          // 컨테이너 자리 표시
  for (let x = -44; x < 44; x += 2.2) box(G, 1.1, .03, .5, x, 0, 0, basic(0x6a6a5a));             // 가운데 돌격로 점선(흐린 노랑)
  box(G, 90, 1.6 + .6, .6, 0, wy - .6, wz + .3, toon(0x3a3e44));                                 // 안벽 앞면
  for (let x = -42; x < 42; x += 4) box(G, 1.2, .8, .3, x, wy + .25, wz + .72, toon(0x2a2c30)); // 방현재(검은 고무)
  for (let x = -40; x < 40; x += 8) { cyl(G, .25, .32, .55, x + 2, 0, wz - .35, toon(0x2a2c30), 10); cyl(G, .36, .36, .1, x + 2, .55, wz - .35, toon(0x2a2c30), 10); }
  box(G, 90, .02, .2, 0, 0, wz - .1, basic(0xf2b134));                                            // 부두 끝 경고선
  // 바다: 물결·거품 무늬 한 장을 천천히 흘림(그리기 1번) + 불빛 반사(정적, 합침)
  const W = groups.water;
  const waveTex = K.canvasTex(256, 256, g => { g.fillStyle = '#1a3e4c'; g.fillRect(0, 0, 256, 256); const q = rnd(5);
    for (let i = 0; i < 140; i++) { g.fillStyle = q() < .6 ? 'rgba(42,90,104,.9)' : 'rgba(80,130,140,.7)'; g.fillRect(q() * 256, q() * 256, 10 + q() * 40, 2); }
    for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(200,230,235,.35)'; g.fillRect(q() * 256, q() * 256, 4 + q() * 12, 1); } }, { linear: true, repeat: true });
  waveTex.repeat.set(40, 40);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshToonMaterial({ map: waveTex, gradientMap: K.grad })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, wy, wz + 200); sea.userData.keep = true; W.add(sea);
  for (const [x, c] of [[-23, 0xff5a4a], [23, 0xffd8a0], [-12, 0xffd8a0], [12, 0xffd8a0]]) for (let i = 0; i < 6; i++) K.pool(W, x + (r() - .5) * 1.5, wz + 2.5 + i * 2.2, (.6 + r() * 1.4) * (1 - i * .1), 1.2, c, .35, wy + .03);
  box(W, 90, .02, .5, 0, wy + .02, wz + .9, basic(0x6a9aa4));   // 안벽에 부딪는 흰 물결
  // ── 가장자리: 뒤 컨테이너 벽, 양 끝 크레인·창고, 조명탑 ──
  const E = groups.edge;
  { const bat = CCOL.map(() => new K.BoxBatch(6.1 / 3, 2.6));
    for (let row = 0; row < 2; row++) for (let x = -44; x < 44; x += 6.3) { const n = 4 + Math.floor(r() * 2) - row; for (let k = 0; k < n; k++) bat[Math.floor(r() * CCOL.length)].add(6.1, 2.6, 2.44, x + 3.05 + (r() - .5) * .2, k * 2.6, -10.8 - row * 2.6); }
    bat.forEach((b, i) => { if (b.idx.length) E.add(b.mesh(ribMat(K.shade(CCOL[i], .7).getHex(), 1, 1))); }); }   // 뒤 벽은 30% 어둡게(로봇이 더 잘 보이게)
  for (const x of [-12, 12]) { cyl(E, .25, .35, 26, x, 0, -8.6, toon(0x5a6068), 8); box(E, 3, .6, .8, x, 26, -8.6, toon(0x2a2e34)); box(E, 2.6, .3, .1, x, 25.8, -8.15, basic(0xffd8a0)); K.glow(D, x, 26, -8, 6, 3, 0xffd8a0, .45); K.pool(D, x, -2, 14, 9, 0xffd8a0, .1); }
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
  crane(-23, -1); crane(23, 1);
  // 오른쪽 창고 14m
  box(E, 12, 14, 16, 29, 0, -2, toon(0x6a6f74)); box(E, 12.2, .8, 16.2, 29, 14, -2, toon(0x3a4048));
  for (let i = 0; i < 3; i++) box(E, .1, 6, 4, 22.95, 0, -6 + i * 5, ribMat(0x4a5058, 1, 3));
  K.sign(E, '3번 창고', '#13304a', '#dff6ff', 7, 1.4, 22.93, 9.7, -2, { ry: -Math.PI / 2 });
  box(E, 3, 10, 8, -27, 0, -2, toon(0x4a5058)); // 왼쪽 크레인 뒤 관리동(끝 벽을 메움)

  // ── 점령·해방 꾸밈 (state: 'occupied' 점령 | 'liberated' 해방 | 'boss' 보스 무대, 없으면 예전 모습). 전투 구역 밖에만 ──
  const ST = opt.state || 'classic', O = makeOccupation(THREE, K, opt.font);
  O.dress(groups.edge, groups.detail, ST, { boss: { name: opt.bossName || '이무기', x: 0, y: 11.5, z: -8.0, w: 6, proj: [14, -6.2, 14] },
    screens: [[-12, 20, -8.1, 3.2, 1.6, 0], [12, 20, -8.1, 3.2, 1.6, 2], [-17.5, 6.6, -7.2, 3.4, 1.7, 1], [17.5, 6.6, -7.2, 3.4, 1.7, 2], [0, 7.2, -7.2, 2.6, 1.3, 3], [22.88, 7, -2, 4.4, 2.2, 1, -Math.PI / 2]],
    barricades: [[-30, -6.2, 8], [0, -6.2, 6], [30, -6.2, 8]], drones: [[-6, 12, -7], [9, 13.5, -9], [-26, 15, -6]],
    lights: [[-44, -14, 6.2, -7.3], [-10, 10, 6.2, -7.3], [14, 44, 6.2, -7.3]], banners: [[-12.6, 6, -8.2], [12.6, 6, -8.2]] });

  // ── 엄폐물 ──
  const rub = [toon(0x5a5e64), toon(0x3a3e44), toon(0x6a5040)];
  const builders = {
    containerStack(g, c, st, rr) { K.blob(g, 0, .3, 7.6, 4.2, .55);
      const cols = [CCOL[(c.id.length + 1) % 7], CCOL[(c.id.length + 3) % 7], CCOL[(c.id.length + 5) % 7]];
      if (st === 3) { for (let i = 0; i < 3; i++) box(g, 6.1, .9 - i * .2, 2.44, (rr() - .5) * 3, 0, (rr() - .5) * 1.6, ribMat(cols[i]), { ry: (rr() - .5) * .8 }); K.rubble(g, { w: 7, d: 3, h: .5, n: 12, mats: rub, rr, size: .6 }); K.decal(g, 'scorch', 0, 0, 7, 3.4); return; }
      container(g, 0, 0, 0, cols[0]);
      if (st <= 1) { container(g, st ? .15 : 0, 2.6, 0, cols[1], { ry: st ? .03 : 0 }); container(g, st ? -.35 : 0, 5.2, 0, cols[2], { ry: st ? -.08 : 0 }); }
      if (st === 1) { box(g, .08, 2.4, 1.1, 3.1, 2.7, .6, ribMat(0x2a2e34, 1, 1), { ry: .9 }); for (let i = 0; i < 4; i++) box(g, .9, .5, .06, (rr() - .5) * 5, 1 + rr() * 5, 1.25, toon(0x23272c)); }
      if (st === 2) { container(g, .3, 2.6, 0, cols[1], { rz: .12 });            // 2단째가 기울어 높이 약 4.7m
        box(g, 6.1, 2.6, 2.44, 4.6, -.2, 1.8, ribMat(cols[2]), { rz: 1.2, ry: .4 });  // 떨어진 맨 위 칸
        for (let i = 0; i < 6; i++) box(g, .5 + rr(), .15, .5 + rr(), (rr() - .5) * 8, 0, 1.4 + rr() * 1.2, rub[i % 3]); }
    },
    storageTank(g, c, st, rr) { K.blob(g, 0, .2, c.size[0] * 1.6, c.size[0] * 1.5, .55); const R = c.size[0] / 2, H = c.size[1], body = toon(0xb4bcc4), band = toon(0xc98a2a), dk = toon(0x2c3742);
      if (st === 3) { cyl(g, R, R * 1.05, .9, 0, 0, 0, body, 16); for (let i = 0; i < 10; i++) box(g, .5 + rr(), .1 + rr() * .4, .3 + rr(), (rr() - .5) * 5, 0, (rr() - .5) * 4, i % 2 ? body : rub[i % 3], { ry: rr() * 3 }); return; }
      const h = st === 2 ? H * layout.stages.halfHeight : H;
      cyl(g, R, R, h, 0, 0, 0, body, 16); cyl(g, R * 1.02, R * 1.02, .35, 0, h * .55, 0, band, 16);
      if (st < 2) { cyl(g, R * .2, R, .5, 0, h, 0, body, 16); box(g, .1, h, .5, R * .92, 0, R * .3, dk); for (let y = .5; y < h; y += .6) box(g, .5, .06, .5, R * .95, y, R * .3, dk); K.sign(g, '3호', '#13304a', '#dff6ff', .9, .5, 0, (h * .78) + (.5) / 2, (R + .01) + (.05) / 2 + .01, {}); }
      if (st === 1) { box(g, .5, 2.4, .05, -R * .5, 1, R * .87, toon(0x3a3020), { ry: -.5 }); box(g, .9, .7, .05, R * .3, 4.4, R * .96, toon(0x8a929a), { ry: .3 }); }
      if (st === 2) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; box(g, .7, .3 + rr() * 1.4, .08, Math.cos(a) * R * .97, h, Math.sin(a) * R * .97, body, { ry: -a + Math.PI / 2 }); }
        for (let i = 0; i < 6; i++) box(g, .5 + rr(), .15, .5 + rr(), (rr() - .5) * 5, 0, R + rr() * 1.2, rub[i % 3]); }
    },
    openTop(g, c, st, rr) { K.blob(g, 0, 0, 7, 3.4, .45); const col = 0x5a6a74, [w, h, d] = c.size;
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
  if (OPT === 'B') layout.covers = layout.covers.filter(c => c.type !== 'openTop');
  const covers = K.makeCovers(groups.covers, layout, builders, opt.seed ?? 7);
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);

  // ── 먼 배경 ──
  let backdropInfo = null;
  if (opt.backdrop !== false && (opt.demUrl || opt.dem)) {
    const dem = opt.dem || await (await fetch(opt.demUrl)).json();
    backdropInfo = K.backdrop(groups.backdrop, dem, { cityTint: 0x6a6a74, ...layout.backdrop }, { cityCount: opt.cityCount });
  }
  for (const k of ['ground', 'edge', 'detail', 'water']) K.mergeStatic(groups[k]);
  const env = { background: 0x5a7a9a, fog: { color: 0x8a96a8, near: 70, far: 300, backdropFar: 9000 },
    lighting: { key: { c: 0xffc890, i: 2.3, dir: [-10, 7, 6] }, fill: { c: 0x8ab8ff, i: 1.0, dir: [6, 5, -8] }, amb: { c: 0x7a8aa0, i: .8 } } };
  // 물결: 매 프레임 port.tick(dt) 를 부르면 띠가 천천히 흔들림(선택)
  let t = 0; const tick = dt => { t += dt; sky.tick(dt); waveTex.offset.set(Math.sin(t * .2) * .02, -t * .006); };
  return { state: ST, root, groups, covers, cranes, env, layout, option: OPT, tick, backdropInfo, setQuality: q => { groups.backdrop.visible = q !== '낮음'; groups.detail.visible = q !== '낮음'; }, applyEnv: (scene, lights, S = 1) => K.applyEnv(O.envFor(env, ST), scene, lights, S) };
}
