// 멕시코시티 운하 지구 전장(가상 운하 마을) 3D 장면. 탈환 5번째 도시(보스 루피타, 요괴 모티브 요로나). 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽.
// 장소 특징: 앞 운하 침수(부산과 같은 규칙). option 'A' 해질녘 화산 노을(추천) | 'B' 비 오는 밤. state 'occupied' | 'boss' | 'liberated'
// 사용: const mx = await buildMexicoCanal(THREE, {layoutUrl:'./mexico-canal-layout.json', demUrl:'./mexico-dem.json', option:'A', state:'boss'});
//       scene.add(mx.root); mx.applyEnv(scene, lights, SC3); mx.covers.houseL.hp -= 100; mx.covers.houseL.updateStage();
// 나라가 보이는 것: 색 회벽 집과 아치 회랑, 지붕 위 검은 물탱크, 철제 발코니, 꽃 장식 나룻배, 먼 두 화산(실제 고도). 고정관념 소품(모자·음식·종교 장식)은 쓰지 않음
import { makeKit } from '../kit/map-kit.js';
import { makeOccupation } from '../kit/occupation.js';

export async function buildMexicoCanal(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './mexico-canal-layout.json')).json();
  const K = makeKit(THREE, { font: opt.font }), { toon, basic, box, cyl, rnd } = K;
  const OPT = opt.option || 'A', night = OPT === 'B', r = rnd(opt.seed ?? 23);
  const ST = opt.state || 'classic', occ = ST === 'occupied' || ST === 'boss', O = makeOccupation(THREE, K, opt.font);
  const root = new THREE.Group(); root.name = 'mexicoCanal';
  const groups = { sky: new THREE.Group(), ground: new THREE.Group(), edge: new THREE.Group(), detail: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group(), water: new THREE.Group() };
  for (const [k, g] of Object.entries(groups)) { g.name = k; root.add(g); }
  const G = groups.ground, E = groups.edge, D = groups.detail, W = groups.water;
  const LAMP = occ ? 0xdfe8ff : 0xffcf8a, LIT = occ ? .02 : night ? .3 : .08, wz = layout.arena.water.edgeZ, wy = layout.arena.water.surfaceY;
  // 회벽 색: 로봇보다 튀지 않게 25% 눌러 씀(밝은 원색 그대로면 로봇이 묻힘)
  const WALLS = [0xc89040, 0xb05a3e, 0x3a8a86, 0xc0708a, 0x4a62a0, 0xa8b04e, 0xd8c8a8].map(c => K.shade(c, occ ? .55 : .75).getHex());

  const sky = K.sky(groups.sky, night
    ? { top: 0x060a14, mid: 0x101a2a, horizon: 0x2a3240, ground: 0x0a0c10, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .2, clouds: .95, cloudColor: 0x1a2030 }
    : { top: 0x2a3a6a, mid: 0x8a6a9a, horizon: 0xffb090, ground: 0x2a2428, sunDir: [-.6, .08, .8], sunColor: 0xffa070, sunSize: 600, sunGlow: .9, clouds: .5, cloudColor: 0xd8a0a0 });

  // ── 바닥: 돌 포장 부두 + 앞 낮은 축대 + 운하 ──
  K.floor(G, 'concrete', 100, 22, 0, 0, wz - 11, 2, { color: night ? 0x4a4440 : 0x8a7866, panels: 6, seed: 31 });
  for (const z of [-4.2, 4.2 - .1]) box(G, 41, .012, .12, 0, .004, z, basic(0xb89a5a));
  for (let x = -19; x < 20; x += 2.5) box(G, 1.2, .012, .1, x, .004, 0, basic(0x7a6a50));
  box(G, 100, .5 - wy, .6, 0, wy - .5, wz + .3, toon(0x6a5e52)); box(G, 100, .14, .8, 0, -.02, wz + .25, toon(0x9a8a76));      // 축대 앞면·갓돌
  for (let x = -40; x < 40; x += 6) { cyl(G, .18, .22, .5, x + 1.5, 0, wz - .3, toon(0x3a3430), 8); }                            // 배 매는 기둥
  const waveTex = K.canvasTex(256, 256, g => { g.fillStyle = night ? '#0e1e22' : '#24504a'; g.fillRect(0, 0, 256, 256); const q = rnd(9);
    for (let i = 0; i < 140; i++) { g.fillStyle = q() < .6 ? (night ? 'rgba(30,60,64,.9)' : 'rgba(52,110,96,.9)') : 'rgba(110,150,130,.55)'; g.fillRect(q() * 256, q() * 256, 10 + q() * 40, 2); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(120,170,90,.5)'; g.fillRect(q() * 256, q() * 256, 3 + q() * 6, 3); } }, { linear: true, repeat: true });   // 물풀
  waveTex.repeat.set(30, 30);
  const canal = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshToonMaterial({ map: waveTex, gradientMap: K.grad })); canal.rotation.x = -Math.PI / 2; canal.position.set(0, wy, wz + 150); canal.userData.keep = true; W.add(canal);
  // 꽃 장식 나룻배(낮아서 앞줄 로봇 발을 안 가림): 긴 배 + 색 띠 + 지붕 + 앞의 이름 아치
  const BOAT = [0xc84a3a, 0x3a8a5a, 0x3a5ab0, 0xd0a030, 0xb04a8a];
  const boat = (x, z, i, ry = 0) => { const g = new THREE.Group(); g.position.set(x, wy, z); g.rotation.y = ry; W.add(g); const c = occ ? K.shade(BOAT[i % 5], .5).getHex() : BOAT[i % 5];
    box(g, 9, .7, 2.2, 0, -.3, 0, toon(0x5a3a28)); box(g, 9.02, .16, 2.22, 0, .2, 0, toon(c)); for (const dx of [-3.6, 0, 3.6]) for (const dz of [-.95, .95]) box(g, .12, 1.5, .12, dx, .4, dz, toon(0x5a3a28));
    box(g, 8.4, .12, 2.4, 0, 1.9, 0, toon(occ ? 0x5a5650 : K.shade(c, 1.2).getHex())); box(g, .2, 1.1, 2.3, 4.4, 1.0, 0, toon(c));
    K.sign(g, ['마리솔', '루스', '에스페란사', '플로르', '알바'][i % 5], occ ? '#2a2420' : '#f2e2b0', occ ? '#4a4038' : '#7a2a1a', 2.1, .5, 4.52, 1.65, 0, { w: 128, h: 32, glow: 0, ry: Math.PI / 2 });
    if (!occ) for (let k = 0; k < 6; k++) box(g, .3, .3, .3, -3.6 + k * 1.44, 1.98, 1.15, basic([0xff6a5a, 0xffc84a, 0xff8ac0, 0xf2f2e0][k % 4])); return g; };
  boat(-14, wz + 6.2, 0, .03); boat(-1, wz + 9.5, 1, -.05); boat(12, wz + 6.4, 2, .02); boat(25, wz + 10, 3, .08); boat(-28, wz + 9.8, 4, -.06);   // 앞줄 로봇 발을 가리지 않게 축대에서 6m 이상 띄움
  if (night) for (const x of [-30, -15, 0, 15, 30]) for (let i = 0; i < 5; i++) K.pool(W, x + (r() - .5) * 1.4, wz + 2 + i * 2.2, (.5 + r()) * (1 - i * .12), 1.1, LAMP, .3, wy + .03);

  // ── 뒤: 색 회벽 집 줄(아치 회랑 1층, 철제 발코니, 지붕 위 검은 물탱크) ──
  const arch = (parent, w, h, x, y, z, mat) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true); s.lineTo(w / 2, 0); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), mat); m.position.set(x, y, z); parent.add(m); return m; };
  const dark = toon(night ? 0x1a1410 : 0x2a2018), iron = toon(0x1e1c1c), tank = toon(0x1a1a1c);
  let sx = -48, si = 0, gapDone = false;
  while (sx < 48) {
    // 가운데는 낮은 광장 회랑(4m)만 두어 그 너머로 두 화산이 보이게(연출 카메라·높은 카메라). 이 도시의 얼굴
    if (!gapDone && sx >= -6) { const gw = 11, cx = sx + gw / 2, z = -11.5, wall = toon(K.shade(0xd8c8a8, occ ? .55 : .75).getHex()); box(E, gw, 3.6, 2, cx, 0, z - .6, toon(K.shade(0xd8c8a8, .6).getHex())); box(E, gw, .5, 3, cx, 3.6, z, wall);
      for (let k = 0; k <= 4; k++) box(E, .45, 3.6, .45, sx + k * gw / 4, 0, z + 1.2, wall); for (let k = 0; k < 4; k++) arch(E, gw / 4 - .5, 3.3, sx + (k + .5) * gw / 4, 0, z + .42, dark);
      K.floor(G, 'concrete', gw, 6, cx, .01, -8, 2, { color: night ? 0x4a4440 : 0x8a7866, panels: 6, seed: 33 }); cyl(E, 1.4, 1.6, .7, cx, 0, -7.6, toon(0x8a7a66), 16); cyl(E, 1.2, 1.2, .1, cx, .62, -7.6, toon(night ? 0x0e1e22 : 0x3a6a5e), 16); cyl(E, .25, .3, 1.6, cx, .7, -7.6, toon(0x8a7a66), 8);   // 광장 분수
      sx += gw; gapDone = true; continue; } const w = 6 + Math.floor(r() * 4), fl = 2 + Math.floor(r() * 2), h = 3.6 + fl * 3.3, wall = WALLS[si % WALLS.length], cx = sx + w / 2, z = -10.4;
    const fm = K.facadeMat({ wall, bays: Math.round(w / 2.4), floors: fl, lit: LIT, seed: 70 + si % 7, ac: 0, groundDark: false, frame: 0xe8e0d0, tint: night ? 0x9098a8 : 0xffffff });
    K.mbox(E, w, h - 3.6, 4, cx, 3.6, z, fm, w, h - 3.6, { noBack: true });
    box(E, w, 3.6, 2.4, cx, 0, z - .8, toon(K.shade(wall, .8).getHex()));                         // 회랑 안쪽 벽
    box(E, w, .6, 4, cx, 3.0, z, toon(K.shade(wall, .95).getHex()));                                 // 회랑 위 보
    const nA = Math.max(2, Math.round(w / 2.6)); for (let k = 0; k <= nA; k++) box(E, .45, 3.0, .45, sx + k * w / nA, 0, z + 1.75, toon(K.shade(wall, .9).getHex()));
    for (let k = 0; k < nA; k++) { const ax = sx + (k + .5) * w / nA; if (occ) O.seal(E, w / nA - .6, 2.4, ax, .1, z + .45); else arch(E, w / nA - .5, 2.9, ax, 0, z + .42, dark); }
    for (let f = 0; f < fl; f++) if ((si + f) % 2 === 0) { const y = 3.6 + f * 3.3 + .2; box(E, w * .6, .1, .9, cx, y, z + 2.4, toon(0x3a3632)); box(E, w * .6, .06, .06, cx, y + 1, z + 2.85, iron); for (let k = 0; k < 9; k++) box(E, .04, 1, .04, cx - w * .3 + k * w * .6 / 8, y, z + 2.85, iron); }
    box(E, w, .5, 4.1, cx, h, z, toon(K.shade(wall, .85).getHex()));
    if (r() < .75) { cyl(D, .55, .55, 1.3, cx - w * .25, h + .5, z - .5, tank, 12); cyl(D, .58, .58, .12, cx - w * .25, h + 1.8, z - .5, tank, 12); }      // 검은 물탱크(이 도시 지붕의 표지)
    if (r() < .5) for (let k = 0; k < 4; k++) box(D, .05, 1.2, .05, cx + w * .2 + k * .3, h + .5, z + .8, toon(0x5a3a2a));                               // 지붕 위 철근(증축 대기)
    if (si % 3 === 1) K.sign(E, ['약국', '빵집', '철물점', '꽃가게', '이발소', '문구점'][si % 6], occ ? '#1a1c20' : '#f0e6c8', occ ? '#4a4a52' : '#5a2a1a', Math.min(w * .7, 4), .6, cx, 3.35, z + 2.06, { w: 128, h: 32, glow: 0 });
    sx += w; si++; }
  // 양 끝: 왼쪽 4층 회벽 건물, 오른쪽 시장 건물(철골 지붕 + 큰 글씨)
  K.mbox(E, 8, 15, 12, -25, 0, -1, K.facadeMat({ wall: WALLS[4], bays: 3, floors: 4, lit: LIT, seed: 81, frame: 0xe8e0d0 }), 8, 15);
  box(E, 10, 9, 14, 27, 0, -1, toon(K.shade(0x8a8478, occ ? .6 : .85).getHex())); box(E, 10.4, .5, 14.4, 27, 9, -1, toon(0x4a4440));
  for (let k = 0; k < 4; k++) arch(E, 2.2, 4.2, 22.0 - .01, 0, -6 + k * 3.4, dark).rotation.y = -Math.PI / 2;
  K.sign(E, '시장', occ ? '#1a1c20' : '#2a4a3a', occ ? '#4a4a52' : '#f2e2b0', 6, 1.4, 21.98, 6.4, -1, { w: 128, h: 32, ry: -Math.PI / 2, glow: occ ? 0 : 4 });
  // 가로등(철제 등)
  for (const x of [-30, -15, 15, 30]) { box(D, .16, 5, .16, x, 0, -5.5, iron); box(D, .5, .7, .5, x, 5, -5.5, iron); box(D, .36, .5, .36, x, 5.1, -5.5, basic(LAMP)); K.glow(D, x, 5.35, -5.2, 2, 2, LAMP, night ? .7 : .25); if (night) K.pool(D, x, -4.2, 6, 4, LAMP, .25); }

  // ── 점령·해방 꾸밈 ──
  O.dress(E, D, ST, { boss: { name: opt.bossName || '요로나', x: 0, y: 12.2, z: -8.2, w: 6, proj: [14, -6.2, 14] },
    screens: [[-17.5, 7, -8.2, 3.4, 1.7, 0], [17.5, 7, -8.2, 3.4, 1.7, 2], [21.9, 7.6, 3.2, 3.6, 1.8, 1, -Math.PI / 2], [0, 9.6, -8.2, 2.4, 1.2, 3]],
    barricades: [[-20, -6.3, 8], [0, -6.3, 6], [20, -6.3, 8]], drones: [[-9, 11.5, -7], [10, 12.5, -8.5], [26, 14, -4]],
    lights: [[-44, -14, 3.4, -8.1], [-10, 10, 3.4, -8.1], [14, 44, 3.4, -8.1]], banners: [[-15.6, 3, -5.4], [15.6, 3, -5.4]] });

  // ── 엄폐물 ──
  const rub = [toon(0xb08a60), toon(0x8a6a4a), toon(0x6a5a4a), toon(0xc8b090)];
  const builders = {
    casaArcade(g, c, st, rr) { const [w, H, d] = c.size, wallC = c.id === 'houseL' ? K.shade(0xc87a4a, occ ? .6 : .82).getHex() : K.shade(0x3a8a86, occ ? .6 : .82).getHex(), wall = toon(wallC), wallDk = toon(K.shade(wallC, .7).getHex());
      K.blob(g, 0, .3, w * 1.3, d + 2.4, .55);
      if (st === 3) { K.rubble(g, { w: w * 1.05, d: d * 1.6, h: 1.0, n: 34, mats: rub, rr, rebar: 6, size: 1.1 }); K.decal(g, 'scorch', 0, .6, w * 1.2, 3); return; }
      const h = st === 2 ? H * layout.stages.halfHeight : H, f1 = 3.4;
      box(g, w, f1, d - .9, 0, 0, -.45, wallDk); box(g, w, .5, d, 0, f1 - .5, 0, wall);
      for (let k = 0; k <= 3; k++) box(g, .4, f1 - .5, .4, -w / 2 + .2 + k * (w - .4) / 3, 0, d / 2 - .25, wall);
      for (let k = 0; k < 3; k++) { const ax = -w / 2 + .2 + (k + .5) * (w - .4) / 3; if (occ && st === 0) O.seal(g, (w - .4) / 3 - .5, 2.4, ax, .1, d / 2 - .9); else arch(g, (w - .4) / 3 - .45, 2.85, ax, 0, d / 2 - .88, dark); }
      if (st >= 1) K.cracks(g, -w * .2, 1.6, d / 2 + .02, w * .5, 1.6);
      if (st < 2) { K.mbox(g, w, H - f1, d, 0, f1, 0, K.facadeMat({ wall: wallC, bays: 3, floors: 1, lit: st ? 0 : LIT, seed: c.id.length + 90, ac: 0, groundDark: false, frame: 0xe8e0d0 }), w, H - f1, { noBack: true });
        box(g, w + .1, .35, d + .1, 0, H, 0, toon(K.shade(wallC, .85).getHex())); cyl(g, .5, .5, 1.2, -w * .28, H + .35, -.3, tank, 10);
        if (st === 0) { box(g, w * .55, .1, .8, 0, f1 + .3, d / 2 + .4, toon(0x3a3632)); box(g, w * .55, .06, .06, 0, f1 + 1.3, d / 2 + .78, iron); for (let k = 0; k < 8; k++) box(g, .04, 1, .04, -w * .275 + k * w * .55 / 7, f1 + .3, d / 2 + .78, iron);
          K.sign(g, c.id === 'houseL' ? '하숙집' : '공방', occ ? '#1a1c20' : '#f0e6c8', occ ? '#4a4a52' : '#5a2a1a', w * .5, .55, 0, f1 - .3, d / 2 + .03, { w: 128, h: 32, glow: 0 }); }
        if (st === 1) { K.cracks(g, w * .2, 5, d / 2 + .04, 2, 2.4); box(g, 1.3, .9, .3, -w / 2 + .6, H - .6, d / 2 - .1, dark); box(g, w * .4, .1, .8, .6, f1 + .1, d / 2 + .5, toon(0x3a3632), { rz: -.35 }); K.rubble(g, { w, d: .8, h: .3, n: 8, mats: rub, rr, z: d / 2 + .7, size: .5 }); }
      } else { for (let i = 0; i < 7; i++) { const ww = w / 7, hh = (h - f1) * (.3 + rr() * .9); box(g, ww * 1.02, Math.max(.2, hh), d * .9, -w / 2 + ww / 2 + i * ww, f1, -.1, wall); }
        for (let i = 0; i < 6; i++) box(g, .05, 1.1, .05, (rr() - .5) * w * .9, h - .2, (rr() - .5) * d * .6, toon(0x6a3a2a), { rz: (rr() - .5) * .9 }); K.rubble(g, { w: w * 1.2, d: 1.6, h: .9, n: 20, mats: rub, rr, z: d / 2 + 1, size: .8 }); }
    },
    flowerStall(g, c, st, rr) { const [w, H, d] = c.size, wood = toon(0x6a4a2e), aw = c.id === 'stallL' ? [0xc84a3a, 0xf0e0c0] : [0x3a7a9a, 0xf0e0c0], FL = [0xff6a5a, 0xffc84a, 0xff8ac0, 0xf2f2e0, 0xc06aff];
      K.blob(g, 0, 0, w * 1.2, d + 1.4, .45);
      if (st === 3) { for (let i = 0; i < 10; i++) box(g, .6 + rr(), .08, .3 + rr() * .4, (rr() - .5) * w, 0, (rr() - .5) * d, i % 2 ? wood : toon(occ ? 0x5a5048 : aw[0]), { ry: rr() * 3 }); return; }
      const h = st === 2 ? H * .6 : H;
      box(g, w, .9, d, 0, 0, 0, wood); box(g, w + .1, .08, d + .1, 0, .9, 0, toon(0x8a6a44));
      for (let i = 0; i < 7; i++) { if (st >= 1 && i % 3 === 0) continue; const bx = -w / 2 + .35 + i * (w - .7) / 6; cyl(g, .22, .18, .4, bx, .98, 0, toon(0x5a6a7a), 8); if (!occ) for (let k = 0; k < 3; k++) box(g, .16, .16, .16, bx + (rr() - .5) * .25, 1.38 + rr() * .2, (rr() - .5) * .25, basic(FL[(i + k) % 5])); else box(g, .3, .12, .3, bx, 1.38, 0, toon(0x4a4038)); }
      for (const x of [-w / 2 + .1, w / 2 - .1]) box(g, .1, h, .1, x, 0, -d / 2 + .1, wood);
      if (st < 2) for (let k = 0; k < 6; k++) box(g, w / 6 + .02, .06, d + .7, -w / 2 + w / 12 + k * w / 6, h, .25, toon(occ ? K.shade(aw[k % 2], .45).getHex() : aw[k % 2]), { rx: .28 });
      if (st === 1) K.cracks(g, 0, .4, d / 2 + .02, w * .6, .5);
      if (st === 2) box(g, w * .7, .06, d + .5, .3, h * .8, .3, toon(occ ? 0x5a5048 : aw[0]), { rx: .9, rz: .3 });
    },
    drums(g, c, st, rr) { if (st >= 2) { K.decal(g, 'scorch', 0, 0, 4, 3); return; }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) cyl(g, .3, .3, .9, -.7 + i * .7, 0, -.3 + j * .6, toon(i % 2 ? 0x8a2a2a : 0x2a4a6a), 10, st === 1 && i === 2 && j === 0 ? { rz: .3 } : {});
      box(g, 2.4, .1, 1.3, 0, 0, 0, toon(0x6a5a40)); }
  };
  const covers = K.makeCovers(groups.covers, layout, builders, opt.seed ?? 23);
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);

  // ── 먼 배경: 멕시코 계곡 실제 고도(동남동 두 화산) ──
  let backdropInfo = null;
  if (opt.backdrop !== false && (opt.demUrl || opt.dem)) { const dem = opt.dem || await (await fetch(opt.demUrl)).json(); backdropInfo = K.backdrop(groups.backdrop, dem, { ...layout.backdrop, cityTint: occ ? 0x4a4448 : layout.backdrop.cityTint }, { cityCount: opt.cityCount }); }
  for (const k of ['ground', 'edge', 'detail', 'water']) K.mergeStatic(groups[k]);
  const env = night
    ? { background: 0x101a2a, fog: { color: 0x1a2230, near: 50, far: 200, backdropFar: 9000 }, lighting: { key: { c: 0xa8b8e8, i: 1.5, dir: [-4, 12, 8] }, fill: { c: 0xffb060, i: 1.2, dir: [4, 6, -8] }, amb: { c: 0x2e3a58, i: .9 } } }
    : { background: 0x8a6a9a, fog: { color: 0xb09098, near: 80, far: 300, backdropFar: 120000 }, lighting: { key: { c: 0xffc090, i: 2.3, dir: [10, 7, 7] }, fill: { c: 0x9a9aff, i: 1.0, dir: [-6, 5, -8] }, amb: { c: 0x7a7090, i: .85 } } };
  const tick = dt => { waveTex.offset.x += dt * .004; waveTex.offset.y += dt * .002; sky.tick(dt); };
  return { state: ST, root, groups, covers, env, layout, option: OPT, backdropInfo, tick, setQuality: q => { groups.backdrop.visible = q !== '낮음'; groups.detail.visible = q !== '낮음'; }, applyEnv: (scene, lights, S = 1) => K.applyEnv(O.envFor(env, ST), scene, lights, S) };
}
