// 노르웨이 피오르 항구 전장(가상 피오르 마을 나무 부두) 3D 장면. 세계 투어 4번째 장소. 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽.
// 장소 특징: 불타는 목조 건물. option 'A' 전부 나무(추천, 화염 2배 + 불 바닥) | 'B' 돌 기단 + 나무 위층(화염 1.3배)
// 사용: const fj = await buildNorwayFjord(THREE, {layoutUrl:'./norway-fjord-layout.json', demUrl:'./bergen-dem.json', option:'A'});
//       scene.add(fj.root); fj.applyEnv(scene, lights, SC3); fj.covers.boatL.hp -= 100; fj.covers.boatL.updateStage(); fj.tick(dt);
import { makeKit } from '../kit/map-kit.js';
import { makeOccupation } from '../kit/occupation.js';

export async function buildNorwayFjord(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './norway-fjord-layout.json')).json();
  const K = makeKit(THREE, { font: opt.font }), { toon, basic, box, cyl, rnd } = K;
  const OPT = opt.option || 'A', stone = OPT === 'B', r = rnd(opt.seed ?? 17);
  const root = new THREE.Group(); root.name = 'norwayFjord';
  const groups = { sky: new THREE.Group(), ground: new THREE.Group(), edge: new THREE.Group(), detail: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group(), water: new THREE.Group(), fx: new THREE.Group() };
  for (const [k, g] of Object.entries(groups)) { g.name = k; root.add(g); }
  const G = groups.ground, E = groups.edge, D = groups.detail, W = groups.water;
  const LAMP = 0xffc070, EMBER = 0xff7a2a;

  // 늦은 저녁 파란 하늘 + 오로라(연출 카메라에서 보임)
  const sky = K.sky(groups.sky, { top: 0x060c1e, mid: 0x13254a, horizon: 0x3a4a78, ground: 0x0a1018, sunDir: [-.4, .02, -1], sunColor: 0x4a5a9a, sunSize: 5, sunGlow: .5, stars: .6, aurora: .9 });

  // ── 바닥: 나무 부두 + 앞 돌 축대와 난간(0.5m) + 피오르 물 ──
  K.floor(G, 'wood', 96, 11, 0, 0, -.3, 4, { color: 0x5a4632, planks: 8, seed: 5 });
  for (const z of [-4.3, 4.3]) box(G, 41, .012, .1, 0, .004, z, basic(0xc8b070));
  for (const x of [-20.1, 20.1]) box(G, .1, .012, 8.6, x, .004, 0, basic(0xc8b070));
  const stoneTex = K.canvasTex(128, 64, g => { const q = rnd(3); g.fillStyle = '#4a4e52'; g.fillRect(0, 0, 128, 64); for (let y = 0; y < 64; y += 16) for (let x = -(y / 16 % 2) * 12; x < 128; x += 24) { g.fillStyle = `rgb(${80 + q() * 30 | 0},${84 + q() * 28 | 0},${88 + q() * 26 | 0})`; g.fillRect(x + 1, y + 1, 22, 14); } }, { linear: true, repeat: true });
  const stoneMat = new THREE.MeshToonMaterial({ map: stoneTex, gradientMap: K.grad });
  K.mbox(G, 96, 2.6, 1.2, 0, -2.6, 5.9, stoneMat, 4, 2); K.mbox(G, 96, .5, .5, 0, 0, 5.6, stoneMat, 4, 2);   // 축대 + 낮은 난간
  for (let x = -44; x < 46; x += 6) { cyl(G, .22, .26, .6, x, 0, 5.0, toon(0x2a2420), 8); }                   // 나무 계류 기둥
  const wave = K.canvasTex(256, 256, g => { g.fillStyle = '#0e2030'; g.fillRect(0, 0, 256, 256); const q = rnd(9); for (let i = 0; i < 120; i++) { g.fillStyle = q() < .7 ? 'rgba(30,60,80,.9)' : 'rgba(80,110,150,.5)'; g.fillRect(q() * 256, q() * 256, 12 + q() * 40, 2); } }, { linear: true, repeat: true });
  wave.repeat.set(30, 30);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshToonMaterial({ map: wave, gradientMap: K.grad })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, -1.4, 156); sea.userData.keep = true; W.add(sea);
  for (const x of [-22, -6, 10, 26]) K.pool(W, x, 9, 1.4, 6, LAMP, .35, -1.36);                                       // 물에 비친 등불
  // 작은 배 한 척(오른쪽 앞, 장식)
  { const b = new THREE.Group(); b.position.set(16, -1.4, 9); W.add(b); box(b, 6, .9, 2, 0, 0, 0, toon(0xe8e4d8)); box(b, 6.1, .2, 2.1, 0, .8, 0, toon(0x2a5a8a)); box(b, 1.6, 1.2, 1.4, -1, .9, 0, toon(0xd8d0c0)); box(b, .1, 4, .1, 1, .9, 0, toon(0x6a5a40)); }

  // ── 뒤: 목조 창고 줄(박공지붕, 세로 널판, 흰 창틀, 짐 올리는 문과 도르래 보) ──
  const plankTex = (col, seed) => K.canvasTex(128, 128, g => { const q = rnd(seed), c = new THREE.Color(col);
    g.fillStyle = '#' + c.getHexString(); g.fillRect(0, 0, 128, 128);
    for (let x = 0; x < 128; x += 8) { g.fillStyle = `rgba(0,0,0,${.18 + q() * .1})`; g.fillRect(x, 0, 1.5, 128); g.fillStyle = `rgba(255,255,255,${.04 + q() * .05})`; g.fillRect(x + 2, 0, 1, 128); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(0,0,0,${.05 + q() * .08})`; g.fillRect(q() * 128, q() * 128, 2, 10 + q() * 30); }
    // 창 2개(흰 틀) + 짐 문
    for (const wx of [18, 82]) { g.fillStyle = '#e8e4da'; g.fillRect(wx - 2, 22, 28, 30); g.fillStyle = q() < .5 ? '#ffcf80' : '#1a2430'; g.fillRect(wx + 1, 25, 22, 24); g.fillStyle = '#e8e4da'; g.fillRect(wx + 11, 25, 2, 24); g.fillRect(wx + 1, 36, 22, 2); }
    g.fillStyle = '#e8e4da'; g.fillRect(46, 64, 36, 64); g.fillStyle = '#3a2a20'; g.fillRect(50, 68, 28, 60); g.fillStyle = '#e8e4da'; g.fillRect(63, 68, 2, 60); g.beginPath(); g.moveTo(50, 68); g.lineTo(78, 128); g.lineTo(76, 128); g.lineTo(50, 72); g.fill();
    const gr = g.createLinearGradient(0, 100, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = gr; g.fillRect(0, 100, 128, 28); }, { linear: true });
  const WOOD = [0x7a2a22, 0xa87a2a, 0xd8d0c0, 0x6a2a24, 0x9a6a2a, 0x3a4a52];
  const woodMats = WOOD.map((c, i) => new THREE.MeshToonMaterial({ map: plankTex(c, 70 + i), gradientMap: K.grad, color: 0xb8b8c0 }));
  const roofMat = toon(0x2a2a2e), roofEdge = toon(0x1a1a1e);
  // 박공 집: 몸통(앞면 무늬) + 삼각 박공 + 지붕 두 장. 앞(+z)이 박공 면
  const gableHouse = (P, w, h, d, x, z, mat, wallC, ry = 0, o = {}) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; P.add(g);
    box(g, w, h, d, 0, 0, 0, toon(wallC)); const fr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); fr.position.set(0, h / 2, d / 2 + .01); g.add(fr);   // 몸통(단색) + 앞면 널판 무늬
    const rh = w * .45, sh = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, rh)]);
    for (const s of [1, -1]) { const tri = new THREE.Mesh(new THREE.ShapeGeometry(sh), toon(wallC)); tri.position.set(0, h, s * d / 2); if (s < 0) tri.rotation.y = Math.PI; g.add(tri); }
    const L = Math.hypot(w / 2, rh) + .4, a = Math.atan2(rh, w / 2);
    for (const s of [-1, 1]) { const rf = new THREE.Mesh(new THREE.BoxGeometry(L, .2, d + .6), roofMat); rf.position.set(s * w / 4, h + rh / 2 + .1, 0); rf.rotation.z = -s * a; g.add(rf); }
    if (o.hoist) { box(g, .25, .25, 1.4, 0, h + rh * .45, d / 2 + .5, toon(0x3a2a20)); box(g, .03, 2.5, .03, 0, h + rh * .45 - 2.5, d / 2 + 1.1, toon(0x1a1a1a)); }
    return g; };
  let sx = -46, si = 0;
  while (sx < 46) { const w = 7 + Math.floor(r() * 3), h = 6 + Math.floor(r() * 3) * 1.5, i = si % WOOD.length;
    gableHouse(E, w, h, 8, sx + w / 2, -11.5, woodMats[i], K.shade(WOOD[i], .72).getHex(), 0, { hoist: si % 2 === 0 });
    sx += w + .4; si++; }
  // 왼쪽 바위 절벽과 전나무, 오른쪽 돌 축대 + 돌 창고
  const rock = toon(0x3a3e44), rock2 = toon(0x2c3036);
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), i % 2 ? rock : rock2); const y = r() * 22; m.scale.set(4 + r() * 5, 3 + r() * 4, 4 + r() * 4); m.position.set(-27 - r() * 8 + y * .08, y, -6 + r() * 14 - y * .15); m.rotation.set(r() * 3, r() * 3, r() * 3); E.add(m); }
  const fir = toon(0x1e3a2e), firDk = toon(0x16281f);
  for (let i = 0; i < 16; i++) { const x = -24 - r() * 14, z = -9 + r() * 14, y = Math.max(0, (-x - 24) * 1.4 + r() * 3), s = 1 + r() * .6; cyl(D, .15, .2, 1.4 * s, x, y, z, toon(0x3a2a1e), 6); cyl(D, 0, 1.4 * s, 3 * s, x, y + 1.2 * s, z, i % 2 ? fir : firDk, 7); cyl(D, 0, 1.0 * s, 2.4 * s, x, y + 3 * s, z, i % 2 ? fir : firDk, 7); }
  for (const s of [-1, 1]) { K.mbox(E, .6, 3, 10.4, s * 21.3, 0, -.2, stoneMat, 2, 1.5); box(E, .8, .15, 10.6, s * 21.3, 3, -.2, toon(0x5a5e62)); }   // 끝 벽(돌 3m)
  gableHouse(E, 9, 9, 10, 27, -1, woodMats[5], 0x2a343a, -Math.PI / 2);
  // 등불 기둥 + 줄 등(따뜻한 빛 점)
  const lamps = [-15, -3, 3, 15];
  for (const x of lamps) { box(D, .16, 5.5, .16, x, 0, -5.6, toon(0x1a1a1e)); box(D, .5, .6, .5, x, 5.5, -5.6, toon(0x2a2420)); box(D, .36, .4, .36, x, 5.6, -5.6, basic(LAMP)); K.glow(D, x, 5.8, -5.3, 2.4, 2.4, LAMP, .7); K.pool(D, x, -4, 7, 5, LAMP, .2); }
  for (let i = 0; i < 3; i++) { const x0 = lamps[i], x1 = lamps[i + 1]; for (let k = 1; k < 8; k++) { const a = k / 8, x = x0 + (x1 - x0) * a, y = 5.4 - Math.sin(a * Math.PI) * .9; box(D, .14, .14, .14, x, y, -5.6, basic(0xffe0a0)); K.glow(D, x, y, -5.4, .6, .6, LAMP, .5); } }

  // ── 점령·해방 꾸밈 (state: 'occupied' 점령 | 'liberated' 해방 | 'boss' 보스 무대, 없으면 예전 모습). 전투 구역 밖에만 ──
  const ST = opt.state || 'classic', O = makeOccupation(THREE, K, opt.font);
  O.dress(groups.edge, groups.detail, ST, { boss: { name: opt.bossName || '드라우그', x: 0, y: 10.8, z: -7.4, w: 6, proj: [14, -6.2, 14] },
    screens: [[-14, 6.4, -7.4, 3, 1.5, 0], [4, 6.4, -7.4, 3, 1.5, 2], [22.45, 5.8, -1, 4, 2, 1, -Math.PI / 2], [-5, 9.4, -7.4, 2.2, 1.1, 3]],
    barricades: [[-20, -6.2, 8], [0, -6.2, 6], [20, -6.2, 8]], drones: [[-8, 12, -6.5], [12, 13, -8], [-24, 14, -5]],
    lights: [[-40, -16, 3.6, -7.3], [-12, 12, 3.6, -7.3], [16, 40, 3.6, -7.3]], banners: [[-9.6, 3.6, -7.3], [9.6, 3.6, -7.3]] });

  // ── 엄폐물 ──
  const timber = toon(0x6a4a30), timberLt = toon(0x8a6a48), char = toon(0x1e1814), charLt = toon(0x3a2a20), stoneT = toon(0x5a5e62);
  const embers = (g, n, w, d, y0, rr) => { for (let i = 0; i < n; i++) K.glow(g, (rr() - .5) * w, y0 + rr() * .8, (rr() - .5) * d + d / 2 + .3, .8 + rr() * 1.2, .8 + rr(), EMBER, .55); };
  const builders = {
    boathouse(g, c, st, rr) { const [w, H, d] = c.size, idx = c.id === 'boatL' ? 0 : 1, wm = woodMats[idx], wallC = K.shade(WOOD[idx], .72).getHex();
      K.blob(g, 0, .3, w * 1.3, d + 2.4, .55);
      if (st === 3) { for (let i = 0; i < 16; i++) box(g, 1.5 + rr() * 2.5, .2, .25, (rr() - .5) * w, rr() * .6, (rr() - .5) * d, i % 3 ? char : charLt, { ry: rr() * 3, rz: (rr() - .5) * .5 });
        if (stone) box(g, w, .9, d, 0, 0, 0, stoneT); K.decal(g, 'scorch', 0, .3, w * 1.4, 4.5); embers(g, 6, w, d * .5, .1, rr); return; }
      const h = st === 2 ? H * layout.stages.halfHeight : H * .72, base = stone ? 3 : 0;
      if (stone) K.mbox(g, w, 3, d, 0, 0, 0, stoneMat, 2, 1.5);
      if (st < 2) { const hb = gableHouse(g, w, h - base, d, 0, 0, wm, wallC, 0, { hoist: true }); hb.position.y = base; }
      if (st === 1) { box(g, w * .4, h * .35, .05, -w * .2, base + .4, d / 2 + .03, char); K.decal(g, 'scorch', w * .2, d / 2 + .6, 3, 1.6); box(g, 1.6, .15, .2, w / 2 + .6, 0, d / 2 + .5, timber, { ry: .5 }); }
      if (st === 2) { // 지붕이 무너지고 벽이 숯이 됨 + 불씨
        for (let i = 0; i < 7; i++) { const ww = w / 7, hh = (h - base) * (.35 + rr() * .65); box(g, ww * .98, Math.max(.3, hh), .2, -w / 2 + ww / 2 + i * ww, base, d / 2 - .1, i % 2 ? char : charLt); }
        box(g, .2, h - base, d, -w / 2 + .1, base, 0, charLt); box(g, .2, (h - base) * .7, d, w / 2 - .1, base, 0, char);
        for (let i = 0; i < 4; i++) box(g, w * .6, .18, .4, (rr() - .5) * w * .5, base + (h - base) * .5, (rr() - .5) * d * .6, char, { rz: (rr() - .5) * .9, ry: (rr() - .5) * .5 });
        K.rubble(g, { w: w * 1.1, d: 1.4, h: .5, n: 12, mats: [char, charLt, timber], rr, z: d / 2 + .8, size: .6 });
        if (!stone) embers(g, 8, w, d * .4, base + .2, rr);
      }
    },
    lumber(g, c, st, rr) { const [w] = c.size; K.blob(g, 0, 0, w * 1.2, 2.6, .5);
      const n = st === 2 ? 2 : 4;
      if (st === 3) { for (let i = 0; i < 10; i++) box(g, w * (.4 + rr() * .5), .2, .25, (rr() - .5) * 3, rr() * .2, (rr() - .5) * 2, i % 2 ? char : charLt, { ry: (rr() - .5) * 1.4 }); K.decal(g, 'scorch', 0, 0, 5, 3); embers(g, 4, 3, 1.2, 0, rr); return; }
      for (let j = 0; j < n; j++) for (let i = 0; i < 6; i++) { if (st === 1 && j === 3 && i > 2) continue; box(g, w, .48, .24, (rr() - .5) * .3, j * .52 + .1, -.7 + i * .28, (i + j) % 3 ? timber : timberLt); }
      for (const x of [-w / 2 + .5, w / 2 - .5]) box(g, .18, .1, 1.8, x, 0, 0, toon(0x2a2420));
      box(g, .05, n * .52 + .1, 1.75, -w / 4, 0, 0, toon(0x2a5a8a)); box(g, .05, n * .52 + .1, 1.75, w / 4, 0, 0, toon(0x2a5a8a));
      if (st >= 1) K.decal(g, 'scorch', .5, .9, 2.4, 1.4);
      if (st === 2) { for (let i = 0; i < 3; i++) box(g, w * .8, .2, .25, (rr() - .5) * 2, 0, 1.2 + rr() * .6, charLt, { ry: (rr() - .5) * .8 }); embers(g, 3, w, .8, .9, rr); }
    },
    barrels(g, c, st, rr) { K.blob(g, 0, 0, 2.6, 1.6, .45); const wd = toon(0x5a3a24), hoop = toon(0x2a2420);
      if (st >= 2) { K.decal(g, 'scorch', 0, 0, 5, 3.4); embers(g, 3, 2, .6, 0, rr); return; }
      for (let i = 0; i < 4; i++) { if (st === 1 && i === 3) continue; const x = -.75 + i * .5; cyl(g, .26, .22, .9, x, 0, (i % 2) * .3 - .15, wd, 10); cyl(g, .27, .27, .05, x, .2, (i % 2) * .3 - .15, hoop, 10); cyl(g, .27, .27, .05, x, .7, (i % 2) * .3 - .15, hoop, 10); }
      if (st === 1) cyl(g, .26, .22, .9, 1.1, .26, .5, wd, 10, { rz: Math.PI / 2 });
    }
  };
  const covers = K.makeCovers(groups.covers, layout, builders, opt.seed ?? 17);
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);

  let backdropInfo = null;
  if (opt.backdrop !== false && (opt.demUrl || opt.dem)) { const dem = opt.dem || await (await fetch(opt.demUrl)).json(); backdropInfo = K.backdrop(groups.backdrop, dem, { cityTint: 0x8a8070, ...layout.backdrop }, { cityCount: opt.cityCount }); }
  for (const k of ['ground', 'edge', 'detail', 'water']) K.mergeStatic(groups[k]);
  const env = { background: 0x13254a, fog: { color: 0x1e3052, near: 90, far: 300, backdropFar: 2600 },
    lighting: { key: { c: 0xb0c4ff, i: 1.7, dir: [-6, 12, 8] }, fill: { c: 0xffa050, i: 1.3, dir: [4, 5, -8] }, amb: { c: 0x3a4a70, i: .9 } } };
  let t = 0;
  return { state: ST, root, groups, covers, env, layout, option: OPT, backdropInfo, fireRule: layout.fireRule?.[OPT],
    tick: dt => { t += dt; sky.tick(dt); wave.offset.set(Math.sin(t * .15) * .02, -t * .004); },
    setQuality: q => { groups.backdrop.visible = q !== '낮음'; groups.detail.visible = q !== '낮음'; }, applyEnv: (scene, lights, S = 1) => K.applyEnv(O.envFor(env, ST), scene, lights, S) };
}
