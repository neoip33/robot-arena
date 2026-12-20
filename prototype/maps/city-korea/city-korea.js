// 한국 도심 전장(가상 서울 구도심) 3D 장면. 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽.
// 사용: import * as THREE from 'three'; import {buildCityKorea} from './city-korea.js';
//       const city = await buildCityKorea(THREE, {layout, demUrl:'./seoul-dem.json'}); scene.add(city.root);
//       city.covers.shopL.setStage(2);   // 0 온전, 1 흠집, 2 반파, 3 잔해
//       city.covers.shopL.hp -= 120; city.covers.shopL.updateStage();  // hp로 단계 자동 계산
// 수치는 city-korea-layout.json에 있고, 이 파일은 그 값을 그림으로 만들기만 함.
export async function buildCityKorea(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './city-korea-layout.json')).json();
  const seed = opt.seed ?? 5, font = opt.font || 'sans-serif';
  const rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const r = rnd(seed);
  // 4단계 명암(나 톤 그림체). 3D 전투에서 다른 방식을 쓰면 toon()만 바꾸면 됨
  const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 130, 190, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const toon = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
  const basic = c => new THREE.MeshBasicMaterial({ color: c });
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const winTex = (s, lit, face) => { const q = rnd(s); const t = canvasTex(16, 16, g => { g.fillStyle = face; g.fillRect(0, 0, 16, 16); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = q() < lit ? ['#e8c27a', '#cfe6f0', '#f2b134'][Math.floor(q() * 3)] : '#0c121a'; g.fillRect(x * 4 + 1, y * 4 + 1, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const winBase = [0, 1, 2, 3, 4, 5].map(i => winTex(10 + i, .3 + i * .05, ['#1b2430', '#222a34', '#1a2028', '#262c33', '#1d2530', '#20262e'][i]));
  const bldMat = (w, h, i, far = false) => { const t = winBase[i % 6].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / (far ? 16 : 9)), Math.max(1, h / (far ? 14 : 10.5))); return far ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshToonMaterial({ map: t, gradientMap: grad }); };
  const signMat = (txt, bg, fg) => new THREE.MeshBasicMaterial({ map: canvasTex(64, 16, g => { g.fillStyle = bg; g.fillRect(0, 0, 64, 16); g.fillStyle = fg; g.font = `bold 12px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 32, 9); }) });
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const box = (parent, w, h, d, x, y, z, mat, o = {}) => { const m = new THREE.Mesh(BOX, mat); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; m.castShadow = m.receiveShadow = true; parent.add(m); return m; };

  const root = new THREE.Group(); root.name = 'cityKorea';
  const groups = { ground: new THREE.Group(), edge: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group() };
  for (const [k, g] of Object.entries(groups)) { g.name = k; root.add(g); }

  // ── 도로(전투 구역)와 인도, 차선 ──
  // 경기장 크기(layout.arena): 40×8.4m 기준으로 그린 바닥·가장자리를 폭·깊이 배율(SX, SZ)만큼 늘림. 벽 자리는 layout.arena.walls
  const AR = layout.arena, SX = (AR.width_m || 40) / 40, SZ = (AR.depth_m || 8.4) / 8.4, WB = AR.walls.back.z, WL = AR.walls.left.x, WR = AR.walls.right.x;
  const G = groups.ground;
  box(G, 80 * SX, .2, 10 * SZ, 0, -.2, 0, toon(0x2a2e34));
  box(G, 80 * SX, .25, 4 * SZ, 0, -.2, -7 * SZ, toon(0x5a5a5e)); box(G, 80 * SX, .25, 3 * SZ, 0, -.2, 6.5 * SZ, toon(0x5a5a5e));
  for (const z of [-1.55, -1.3, 1.45]) box(G, 80 * SX, .04, .12, 0, 0, z * SZ, basic(0xd8a830));
  for (let x = -40 * SX; x < 40 * SX; x += 6) for (const z of [-3.8, 3.8]) box(G, 3, .04, .12, x, 0, z * SZ, basic(0xb0b4b8));
  for (let i = 0; i < 9; i++) box(G, .5, .04, 4, (i - 4), 0, 0, basic(0xc8ccd0));
  box(G, 80 * SX, .9, .15, 0, 0, AR.walls.front.z, toon(0x7a8590)); box(G, 80 * SX, .12, .2, 0, .9, AR.walls.front.z, basic(0xf2b134));

  // ── 구역 가장자리: 뒤 상가 줄, 양 끝 건물 (부서지지 않음) ──
  const E = groups.edge;
  const signs = ['분식', '철물점', '약국', '세탁소', '문구', '국밥', '수선', '꽃집', '사진관', '안경', '빵집', '서점'];
  let sx = -44 * SX, si = 0;
  while (sx < 44 * SX) { const w = 6 + Math.floor(r() * 5), h = [7, 7, 10.5, 10.5, 14][Math.floor(r() * 5)];
    box(E, w, h, 4, sx + w / 2, 0, WB - 2, bldMat(w, h, si)); box(E, w * .8, 1, .1, sx + w / 2, 3, WB + .05, signMat(signs[si % signs.length], ['#13304a', '#3a2a14', '#1a3a2a', '#3a1a1e'][si % 4], '#e8eef2'));
    box(E, w, .4, 4.1, sx + w / 2, h, WB - 2, toon(0x3a4048)); sx += w; si++; }
  box(E, 6, 14, 10 * SZ, WL - 3, 0, 0, bldMat(6, 14, 1)); box(E, .2, 1.2, 6, WL + .05, 5, 0, signMat('은행', '#13304a', '#dff6ff'));
  box(E, 6, 24, 10 * SZ, WR + 3, 0, 0, bldMat(6, 24, 3)); box(E, .2, 1.2, 6, WR - .05, 6, 0, signMat('지하철', '#13304a', '#7fe8ff'));

  // ── 엄폐물: 단계별로 다시 지음 ──
  const rub = [toon(0x8a8070), toon(0x6a6458), toon(0x4a4a4e)];
  const builders = {
    shop2f(g, c, st, rr) { const [w, H2, d] = c.size, wall = toon(0x857a6a), dark = toon(0x2a2f36), glass = basic(0x3a5566), lit = basic(0xe8c27a);
      if (st === 3) { for (let i = 0; i < 22; i++) { const s = .6 + rr() * 1.4; box(g, s, .3 + rr() * .9, s, (rr() - .5) * w, 0, (rr() - .5) * d * .8, rub[i % 3], { ry: rr() * 3 }); } return; }
      const h = st === 2 ? H2 * layout.stages.halfHeight : H2;
      box(g, w, h, d, 0, 0, 0, wall);
      box(g, w * .86, 2.4, .05, 0, .3, d / 2 + .01, st >= 1 ? dark : glass);
      if (st < 2) for (let i = 0; i < 3; i++) box(g, w * .2, 1.2, .05, -w * .3 + i * w * .3, 4.6, d / 2 + .01, (st === 1 && i !== 1) ? dark : (i === 1 ? lit : glass));
      const label = c.name.match(/\((.+)\)/)?.[1] || '상가';
      if (st === 0) box(g, w * .8, .9, .1, 0, 3, d / 2 + .06, signMat(label, '#13304a', '#dff6ff'));
      if (st === 1) box(g, w * .8, .9, .1, .3, 2.7, d / 2 + .06, signMat(label, '#13304a', '#7f9aa8'), { rz: -.18 });
      if (st < 2) { box(g, w, .4, d, 0, h, 0, toon(0x8a8070)); box(g, 1, .8, .8, w * .3, h + .4, 0, toon(0x9aa4ac)); }
      if (st === 2) { for (let i = 0; i < 8; i++) box(g, w / 8, .4 + rr() * 1.6, d, -w / 2 + w / 16 + i * w / 8, h, 0, wall);
        for (let i = 0; i < 10; i++) { const s = .5 + rr(); box(g, s, .3 + rr() * .6, s, (rr() - .5) * w * 1.2, 0, d / 2 + .5 + rr(), rub[i % 3]); } } },
    busStop(g, c, st, rr) { const stl = toon(0x5a6672), gl = basic(0x3f6070);
      if (st === 3) { for (let i = 0; i < 10; i++) box(g, .4 + rr(), .2, .4 + rr(), (rr() - .5) * 3, 0, (rr() - .5) * .8, i % 2 ? stl : gl); return; }
      const h = st === 2 ? c.size[1] * .62 : c.size[1];
      box(g, .12, h, .12, -1.4, 0, 0, stl); box(g, .12, h, .12, 1.4, 0, 0, stl);
      box(g, 3, h - .3, .08, 0, 0, -.3, st ? toon(0x2a3a44) : gl); box(g, 3.2, .15, 1.2, 0, h, 0, toon(0x2c3742)); box(g, 2.4, .4, .4, 0, .4, -.1, toon(0x3a4652));
      if (st < 2) box(g, .9, 1.6, .06, 1.1, .4, -.25, basic(0xcfe6f0)); },
    lpgRack(g, c, st) { if (st >= 2) { box(g, 3, .05, 2, 0, 0, 0, toon(0x16120e)); return; }
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 1.2, 8), toon(0x8a9aa8)); m.position.set(-.63 + i * .42, .6, 0); g.add(m); }
      box(g, 1.9, .1, .6, 0, 0, 0, toon(0x3a4652)); },
    car(g, c, st, rr) { const col = c.id === 'carL' ? 0x7a2a2a : 0x2a4a6a;
      if (st === 3) { box(g, 4, .5, 1.7, 0, 0, 0, toon(0x2a2a2e)); return; }
      box(g, 4.2, .8, 1.8, 0, .3, 0, toon(col)); box(g, 2.2, st === 2 ? .3 : .6, 1.6, -.2, 1.1, 0, toon(0x1a2430)); }
  };
  const covers = {};
  for (const c of layout.covers) {
    const g = new THREE.Group(); g.name = c.id; g.position.set(...c.pos); if (c.id === 'carL') g.rotation.y = .2; if (c.id === 'carR') g.rotation.y = -.15;
    groups.covers.add(g);
    const cov = covers[c.id] = { def: c, group: g, hp: c.hp, stage: -1,
      setStage(st) { if (st === cov.stage) return; cov.stage = st; while (g.children.length) g.remove(g.children[0]); builders[c.type](g, c, st, rnd(seed * 31 + c.id.length * 7 + st)); g.userData.coverHeight = cov.height(); },
      height() { return cov.stage === 3 ? 0 : cov.stage === 2 ? c.size[1] * layout.stages.halfHeight : c.size[1]; },
      updateStage() { const f = Math.max(0, cov.hp) / c.hp, th = layout.stages.thresholds; cov.setStage(f <= th[3] ? 3 : f <= th[2] ? 2 : f <= th[1] ? 1 : 0); } };
    cov.setStage(opt.stages?.[c.id] ?? 0);
  }

  // ── 먼 배경: 실제 고도 + 임의 도시 (전투 판정과 무관). 공용 도구가 건물을 합쳐 그림 ──
  let backdropInfo = null;
  if (opt.backdrop !== false && (opt.demUrl || opt.dem)) {
    const { makeKit } = await import('../kit/map-kit.js');
    const dem = opt.dem || await (await fetch(opt.demUrl)).json();
    backdropInfo = makeKit(THREE, { font }).backdrop(groups.backdrop, dem, layout.backdrop, { cityCount: opt.cityCount });
  }
  // 조명·안개 제안값 (장면에 직접 넣을지는 개발 쪽 선택)
  const env = { background: 0x1d2a3a, fog: { color: 0x2a3546, near: 30, far: 160, backdropFar: 16000 },
    lights: [{ type: 'hemi', sky: 0x9fb8d0, ground: 0x2a2620, intensity: 1.1 }, { type: 'dir', color: 0xffe2c0, intensity: 1.5, pos: [-40, 35, 25] }] };
  return { root, groups, covers, env, layout, backdropInfo };
}
