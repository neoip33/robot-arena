// 강철 돔(기본·랭크 경기장) 3D 장면 v2. 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽.
// 게임의 buildDome() 을 대신할 수 있게 다른 맵 묶음과 같은 꼴로 돌려줌:
//   const dome = await buildSteelDome(THREE, {layoutUrl:'./steel-dome-layout.json', option:'A'});
//   scene.add(dome.root); dome.applyEnv(scene, lights, SC3); dome.covers.LB.hp -= 100; dome.covers.LB.updateStage(); dome.tick(dt);
// option: 'A' 밤 경기(추천) | 'B' 지붕 열린 낮 경기. 수치는 steel-dome-layout.json (게임 battle-sim.js C.covers 와 같음)
import { makeKit } from '../kit/map-kit.js';

export async function buildSteelDome(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './steel-dome-layout.json')).json();
  const K = makeKit(THREE, { font: opt.font }), { toon, basic, box, cyl, rnd } = K;
  const OPT = opt.option || 'A', day = false, calm = OPT === 'B';   // B: 관중석을 높은 LED 벽 위로 올린 안
  const r = rnd(opt.seed ?? 3);
  const root = new THREE.Group(); root.name = 'steelDome';
  const groups = { sky: new THREE.Group(), ground: new THREE.Group(), edge: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group(), fx: new THREE.Group() };
  for (const [k, g] of Object.entries(groups)) { g.name = k; root.add(g); }
  const AMB = 0xf2b134, CY = 0x7fe8ff, RED = 0xff5a4a;

  // ── 하늘(밤: 지붕 안쪽 어둠 + 천창의 별 / 낮: 열린 지붕의 하늘) ──
  const sky = K.sky(groups.sky, day
    ? { top: 0x2d6fb8, mid: 0x6fa6d8, horizon: 0xcfe0ee, ground: 0x2a3440, sunDir: [-.6, .55, -.6], sunColor: 0xfff0d0, sunSize: 1400, sunGlow: .5, clouds: .8, cloudColor: 0xf4f6fa }
    : { top: 0x03060b, mid: 0x07101c, horizon: 0x10243a, ground: 0x05080d, sunDir: [0, .3, -1], sunColor: 0x000000, sunSize: 2, sunGlow: 0, stars: .5 });

  // ── 바닥: 어두운 강판(2m 판) + 청록 테두리 빛 + 호박색 가운데 점선 ──
  const G = groups.ground;
  K.floor(G, 'concrete', 160, 60, 0, -.02, 4, 6, { color: day ? 0x3a4450 : 0x1a2230, panels: 2, seed: 4 });          // 바깥 바닥
  K.floor(G, 'steelDark', 42, 10.6, 0, 0, 0, 4, { color: day ? 0x24405c : 0x16304a, panels: 2, seed: 7 });            // 경기 바닥
  for (const z of [-1.4, 1.4]) box(G, 40, .01, .05, 0, .004, z, basic(0x2a5a78));                                        // 줄 경계(흐리게)
  for (let x = -20; x <= 20; x += 4) box(G, .04, .01, 8.4, x, .004, 0, basic(0x1f4560));                                   // 4m 눈금
  for (let z = -4; z < 4.2; z += 1.1) box(G, .16, .012, .6, 0, .006, z + .3, basic(AMB));                                // 가운데 점선
  // 테두리: 얇은 빛 띠 + 빛 번짐
  for (const [w, d, x, z] of [[40.6, .12, 0, -4.3], [40.6, .12, 0, 4.3], [.12, 8.6, -20.3, 0], [.12, 8.6, 20.3, 0]]) box(G, w, .02, d, x, .01, z, basic(CY));
  K.pool(G, 0, 4.35, 44, 1.6, CY, .35); K.pool(G, 0, -4.35, 44, 1.6, CY, .25);
  // 출발 자리: 육각 판(내 편 청록, 상대 빨강)
  const hexTex = c => K.canvasTex(128, 128, g => { g.translate(64, 64); for (const [rr, a, lw] of [[58, .9, 4], [44, .45, 2], [30, .25, 2]]) { g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI * 2 + Math.PI / 6; g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } g.stroke(); } g.globalAlpha = .12; g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI * 2 + Math.PI / 6; g.lineTo(Math.cos(t) * 58, Math.sin(t) * 58); } g.fill(); }, { linear: true });
  for (const [x, c] of [[-17, '#7fe8ff'], [17, '#ff5a4a']]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: hexTex(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(x, .015, 0); m.renderOrder = 2; G.add(m); }
  // 천장 조명이 떨어지는 빛 웅덩이(경기장만 밝게)
  if (!day) for (const x of [-14, -5, 5, 14]) K.pool(G, x, 0, 13, 9, 0xbfd8ff, .13);

  // ── 가장자리: 뒤 방호벽(LED 띠), 양 끝 벽과 입장문, 앞 난간 ──
  const E = groups.edge;
  const wallTex = K.canvasTex(256, 128, g => { g.fillStyle = '#1b2b3c'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 4; i++) { const x = i * 64; const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#22364a'); gr.addColorStop(1, '#15212e'); g.fillStyle = gr; g.fillRect(x + 3, 6, 58, 116);
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x, 0, 3, 128); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 3, 6, 58, 1); g.fillStyle = 'rgba(0,0,0,.35)'; for (const [a, b] of [[8, 12], [53, 12], [8, 112], [53, 112]]) { g.beginPath(); g.arc(x + a, b, 2, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(127,232,255,.35)'; g.fillRect(x + 26, 96, 12, 3); } }, { linear: true, repeat: true });
  const wallMat = new THREE.MeshToonMaterial({ map: wallTex, gradientMap: K.grad });
  K.mbox(E, 46, 3.2, .5, 0, 0, -5.35, wallMat, 4, 3.2);
  box(E, 46, .18, .7, 0, 3.2, -5.35, toon(0x2c4258));                                                                  // 벽 위 덮개
  // LED 띠: 명예의 전당·대전 방식·광고 자리(폰판 광고/스팀판 명예의 전당)
  const ledTxt = ['강철 돔', '명예의 전당', '1대1 · 3대 전멸전', '광고 자리', '강철 돔', '명예의 전당'];
  ledTxt.forEach((t, i) => { const x = -19.2 + i * 7.7; K.sign(E, t, '#06101a', i % 3 === 0 ? '#f2b134' : '#7fe8ff', 7.3, .62, x, (2.3) + (.62) / 2, (-5.08) + (.06) / 2 + .01, { w: 256, h: 24, border: '#2c4a63' }); });
  box(E, 46, .05, .04, 0, 2.12, -5.07, basic(AMB)); K.glow(E, 0, 2.6, -5.0, 48, 2.2, CY, .12);
  // 양 끝 벽(3m, 호박색 줄무늬) + 입장문
  const chev = K.canvasTex(64, 128, g => { g.fillStyle = '#1a2b3c'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#f2b134'; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(0, i * 16); g.lineTo(64, i * 16 + 24); g.lineTo(64, i * 16 + 32); g.lineTo(0, i * 16 + 8); g.fill(); } g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, 64, 10); g.fillRect(0, 118, 64, 10); }, { linear: true, repeat: true });
  const chevMat = new THREE.MeshToonMaterial({ map: chev, gradientMap: K.grad });
  for (const s of [-1, 1]) {
    K.mbox(E, .5, 1.3, 10.4, s * 20.85, 0, -.1, chevMat, 1, 1.3);
    box(E, .7, .1, 10.6, s * 20.85, 1.3, -.1, toon(0x2c4258));
    const tc = s < 0 ? CY : RED, gx = s * 26;
    // 입장문: 큰 문틀(10m) + 닫힌 문 + 위 글씨
    box(E, 1.2, 11, 1.2, gx - s * 5.4, 0, -3, toon(0x2a3a4c)); box(E, 1.2, 11, 1.2, gx + s * 5.4, 0, -3, toon(0x2a3a4c));
    box(E, 12, 1.6, 1.4, gx, 11, -3, toon(0x22303e)); box(E, 9.6, 10.6, .4, gx, 0, -3.4, K.facadeMat({ wall: 0x2a3644, bays: 4, floors: 4, lit: 0, ac: false, type: 'band', glass: 0x1a2a3a, frame: 0x121a24, groundDark: true, seed: 21 }));
    box(E, 11.4, .14, .1, gx, 11.6, -2.28, basic(tc)); K.sign(E, s < 0 ? '청 입장' : '홍 입장', '#06101a', s < 0 ? '#7fe8ff' : '#ff5a4a', 6, 1, gx, (12.0) + (1) / 2, (-2.25) + (.08) / 2 + .01, { w: 128, h: 24 });
    K.glow(E, gx, 11.8, -2.1, 14, 4, tc, .25);
    for (let i = 0; i < 5; i++) box(E, .3, .3, .1, gx - s * 5.4, 1.5 + i * 2, -2.38, basic(tc));
  }
  // 앞 난간: 바닥 높이 빛 띠 + 낮은 기둥(로봇 발을 가리지 않게 0.3m)
  box(E, 46, .06, .14, 0, .02, 5.1, basic(CY)); for (let x = -22; x <= 22; x += 2.2) box(E, .1, .3, .1, x, 0, 5.1, toon(0x3a5068));
  K.pool(E, 0, 5.4, 48, 1.4, CY, .22);

  // ── 관중석(아래층 12줄 + 위층 9줄), 줄마다 관중 무늬, 사이에 광고 띠 ──
  const crowdTex = K.canvasTex(512, 32, g => { g.fillStyle = '#05080d'; g.fillRect(0, 0, 512, 32); const q = rnd(91);
    for (let x = 4; x < 512; x += 6 + q() * 3) { if (q() < .12 || (x % 256) < 18) continue; const col = q() < .25 ? (q() < .5 ? '#7fe8ff' : '#ff5a4a') : ['#3a4658', '#4a3a3a', '#2e3a4a', '#55606e', '#3e4a3a', '#6a5a4a'][Math.floor(q() * 6)];
      const y = 10 + q() * 4; g.fillStyle = col; g.fillRect(x - 2.5, y + 5, 5, 14); g.fillStyle = '#b89a80'; g.beginPath(); g.arc(x, y + 2, 2.6, 0, 7); g.fill(); if (q() < .05) { g.fillStyle = '#ffffff'; g.fillRect(x + 2, y - 3, 2, 2); } }
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, 28, 512, 4); g.fillStyle = '#1a2636'; for (const x of [0, 256]) { g.fillRect(x + 2, 0, 14, 32); g.fillStyle = 'rgba(127,232,255,.35)'; g.fillRect(x + 8, 14, 2, 2); g.fillStyle = '#1a2636'; } }, { linear: true, repeat: true });
  const crowdMat = new THREE.MeshBasicMaterial({ map: crowdTex, color: calm ? 0x46506a : 0x343e52 });
  const stands = new K.BoxBatch(20, .9);
  const s0 = calm ? 8 : 0;   // B: 아래 8줄 자리를 LED 벽이 차지
  for (let i = s0; i < 12; i++) stands.add(150, .9, 1.4, 0, 3.6 + i * .9, -7.2 - i * 1.4, 0, { noBack: true, u0: i * .37 });
  for (let i = 0; i < 9; i++) stands.add(170, .9, 1.4, 0, 18.4 + i * .9, -25.5 - i * 1.4, 0, { noBack: true, u0: i * .23 });
  E.add(stands.mesh(crowdMat));
  // 통로 계단과 출입구(관중 무늬를 끊어 덜 바쁘게)
  for (let x = -64; x <= 64; x += 16) { box(E, 1.6, 11, .3, x, 3.6, -7.0 - 8.2, toon(0x0d1520), { rx: -1.0 }); }
  for (let x = -56; x <= 56; x += 32) { box(E, 4, 2.6, .4, x, 3.7, -6.95, toon(0x05090f)); box(E, 4.2, .1, .1, x, 6.3, -6.7, basic(CY)); }
  box(E, 150, 3.6, 1.2, 0, 0, -6.4, toon(day ? 0x3a4a5c : 0x101a26));
  if (calm) { // 높은 LED 벽(9m): 로봇 뒤가 차분한 어두운 화면이 되고, 관중은 그 위로
    const ledTex = K.canvasTex(512, 128, g => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#0b1a2a'); gr.addColorStop(1, '#060d16'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
      g.strokeStyle = 'rgba(127,232,255,.10)'; g.lineWidth = 1; for (let x = 0; x < 512; x += 8) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 0; y < 128; y += 8) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
      g.strokeStyle = 'rgba(127,232,255,.35)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 512; x += 4) g.lineTo(x, 84 + Math.sin(x / 40) * 10 + Math.sin(x / 13) * 3); g.stroke();
      g.fillStyle = 'rgba(242,177,52,.85)'; g.font = `bold 30px ${opt.font || 'sans-serif'}`; g.textAlign = 'left'; g.fillText('STEEL DOME  강철 돔', 18, 42); }, { linear: true, repeat: true });
    const lm = new THREE.MeshBasicMaterial({ map: ledTex, color: 0xb0c0d0 }); K.mbox(E, 150, 8.6, .6, 0, 3.6, -7.4, lm, 40, 8.6, { noTop: true });
    box(E, 150, .12, .12, 0, 12.2, -7.0, basic(AMB)); box(E, 150, .12, .12, 0, 3.7, -7.0, basic(CY)); }                                                     // 관중석 앞 벽
  box(E, 150, .08, .08, 0, 3.62, -5.85, basic(CY));
  // 위층 앞 광고 띠(링 광고 자리)
  const ring = ['광고 자리', '강철 만국 순회', '명예의 전당', '광고 자리', '1대1 자동전투', '광고 자리'];
  ring.forEach((t, i) => K.sign(E, t, '#0a1420', i % 2 ? '#7fe8ff' : '#f2b134', 20, 1.6, -60 + i * 24, (16.6) + (1.6) / 2, (-24.6) + (.2) / 2 + .01, { w: 256, h: 24, border: '#2c4a63' }));
  box(E, 170, 2, 1, 0, 16.2, -24.2, toon(0x0e1824)); box(E, 170, .1, .1, 0, 18.25, -24.0, basic(AMB));
  // 위층 위 천장 처마(밤에는 지붕 테두리, 낮에는 열린 지붕 가장자리)
  box(E, 200, 10, 6, 0, 28, -40, toon(0x0b131d));
  for (let x = -80; x <= 80; x += 10) box(E, .5, .5, .5, x, 31.6, -36.9, basic(day ? 0x9fb0c0 : 0xdfeeff));

  // ── 천장 조명대: 경기장 위 가로 트러스 2줄 + 등(빛 번짐) ──
  const truss = toon(0x2a3542);
  for (const z of [-16]) { box(E, 80, .5, .5, 0, 27, z, truss); box(E, 80, .5, .5, 0, 28.6, z, truss); for (let x = -40; x <= 40; x += 2) box(E, .12, 1.6, .12, x, 27, z, truss, { rz: (x / 2) % 2 ? .6 : -.6 }); }
  for (let x = -30; x <= 30; x += 6) { box(E, 1.1, .7, .7, x, 26.3, -16, toon(0x1a2028)); box(E, .9, .5, .05, x, 26.4, -15.63, basic(0xffffff)); K.glow(E, x, 26.6, -15.5, 4, 3, 0xdfeeff, day ? .15 : .6); }

  // ── 전광판(명예의 전당): 뒤 관중석 위에 매단 18m 화면 ──
  const screenTex = K.canvasTex(512, 200, g => { const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#0a1a2c'); gr.addColorStop(1, '#050b14'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200);
    g.strokeStyle = 'rgba(127,232,255,.12)'; for (let x = 0; x < 512; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 200); g.stroke(); }
    g.fillStyle = '#f2b134'; g.font = `bold 58px ${opt.font || 'sans-serif'}`; g.textAlign = 'center'; g.shadowColor = '#f2b134'; g.shadowBlur = 14; g.fillText('강철 돔', 256, 86);
    g.shadowBlur = 6; g.fillStyle = '#7fe8ff'; g.font = `bold 24px ${opt.font || 'sans-serif'}`; g.fillText('명예의 전당 · 이번 시즌 최다 승', 256, 128);
    g.fillStyle = '#ff5a4a'; g.fillRect(96, 150, 140, 8); g.fillStyle = '#7fe8ff'; g.fillRect(276, 150, 140, 8); g.strokeStyle = '#2c4a63'; g.lineWidth = 4; g.strokeRect(4, 4, 504, 192); }, { linear: true });
  { const sx = 0, sy = 18.5, sz = -21; box(E, 19, 7.6, 1.6, sx, sy - .3, sz, toon(0x141c26)); box(E, 18, 7, .06, sx, sy, sz + .82, new THREE.MeshBasicMaterial({ map: screenTex }));
    for (const dx of [-7, 7]) box(E, .12, 8, .12, sx + dx, sy + 7.3, sz, truss);
    K.glow(E, sx, sy + 3.5, sz + 1, 30, 14, CY, day ? .05 : .16); }

  // ── 엄폐물 ──
  const conc = toon(0x7b828c), concDk = toon(0x4a5058), steel = toon(0x3a4a5c), steelLt = toon(0x8a9aac), amber = basic(AMB);
  const crateTex = K.canvasTex(64, 64, g => { g.fillStyle = '#3d4b58'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2a3540'; g.fillRect(0, 0, 64, 6); g.fillRect(0, 58, 64, 6); g.fillRect(0, 0, 6, 64); g.fillRect(58, 0, 6, 64);
    g.strokeStyle = '#2a3540'; g.lineWidth = 4; g.beginPath(); g.moveTo(6, 6); g.lineTo(58, 58); g.stroke(); g.fillStyle = '#f2b134'; g.fillRect(20, 26, 24, 12); g.fillStyle = '#10161c'; g.font = 'bold 10px sans-serif'; g.textAlign = 'center'; g.fillText('보급', 32, 36);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, 64, 2); }, { linear: true });
  const crateMat = new THREE.MeshToonMaterial({ map: crateTex, gradientMap: K.grad });
  const rubM = [conc, concDk, toon(0x5a6068)];
  const builders = {
    barrier(g, c, st, rr) { const [w, H, d] = c.size;
      if (st === 3) { K.rubble(g, { w: w * 1.1, d: d * 2.2, h: .9, n: 22, mats: rubM, rr, rebar: 5, size: 1 }); box(g, w * .8, .35, d, 0, 0, 0, concDk, { ry: .08 }); K.decal(g, 'scorch', 0, .4, w * 1.6, 2.6); K.blob(g, 0, 0, w * 1.6, 2.4, .5); return; }
      const h = st === 2 ? H * layout.stages.halfHeight : H;
      box(g, w, Math.min(h, .5), d + .3, 0, 0, 0, concDk);                        // 넓은 받침
      if (st < 2) { box(g, w, h - .5, d, 0, .5, 0, conc); box(g, w + .04, .12, d + .04, 0, h - .3, 0, steel); box(g, w * .98, .05, .06, 0, h - .18, d / 2 + .02, amber);
        for (const s of [-1, 1]) { box(g, .14, h - .6, .1, s * (w / 2 - .25), .5, d / 2 + .03, steel); }
        box(g, w * .55, .55, .05, 0, .95, d / 2 + .01, chevMat);                 // 경고 줄무늬 판
        if (st === 1) { K.cracks(g, -.6, 1.4, d / 2 + .04, 1.4, 1.1); K.cracks(g, .8, .9, d / 2 + .04, 1, .9); box(g, .6, .5, .4, w / 2 - .3, h - .5, d / 2 - .1, toon(0x2a2e34)); box(g, .5, .08, .5, w / 2 + .1, 0, d / 2 + .5, conc, { ry: .7 }); }
      } else { // 반파: 위가 깨져 들쭉날쭉 + 철근 + 아래 잔해
        for (let i = 0; i < 6; i++) { const ww = w / 6, hh = h - .5 + (rr() - .3) * .5; box(g, ww * 1.02, Math.max(.2, hh), d, -w / 2 + ww / 2 + i * ww, .5, 0, conc); }
        for (let i = 0; i < 5; i++) box(g, .05, .9, .05, (rr() - .5) * w * .8, h - .3, (rr() - .5) * d * .5, toon(0x6a3a2a), { rz: (rr() - .5) * .8, rx: (rr() - .5) * .6 });
        K.cracks(g, 0, .9, d / 2 + .04, 2, 1); K.rubble(g, { w: w * 1.2, d: 1, h: .4, n: 10, mats: rubM, rr, z: d / 2 + .6, size: .7 });
      }
      K.blob(g, 0, .1, w * 1.5, d + 1.6, .55);
    },
    crate(g, c, st, rr) { const [w, H, d] = c.size, s = 1.2;
      if (st === 3) { for (let i = 0; i < 5; i++) box(g, 1.1 + rr() * .4, .14 + rr() * .2, 1 + rr() * .3, (rr() - .5) * 3, 0, (rr() - .5) * 1.4, i % 2 ? crateMat : steel, { ry: rr() * 3 }); K.decal(g, 'scorch', 0, 0, 3.4, 2.4); K.blob(g, 0, 0, 3.6, 2.6, .45); return; }
      const lean = st === 1 ? .06 : 0;
      box(g, s, s, s, -.65, 0, 0, crateMat); box(g, s, s, s, .65, 0, 0, crateMat, { ry: st === 2 ? .12 : 0 });
      if (st < 2) box(g, s, s, s, st ? .2 : 0, s, 0, crateMat, { ry: st ? .18 : 0, rz: lean });
      else { box(g, s, s, s, 1.9, 0, .9, crateMat, { ry: .6, rz: .2 }); box(g, .5, .5, .5, -1.6, 0, .9, steel, { ry: .4 }); }
      if (st === 1) { K.cracks(g, -.65, .6, s / 2 + .02, 1, 1); box(g, .9, .1, .9, 1.7, 0, .8, steel, { ry: .4 }); }
      for (const x of [-.65, .65]) box(g, s + .04, .08, s + .04, x, s - .04, 0, steelLt);
      K.blob(g, 0, .1, 3.6, 2.2, .5);
    },
    drums(g, c, st, rr) { const red = toon(0xc23a2e), dk = toon(0x3a1a16), lab = basic(AMB);
      K.blob(g, 0, 0, 2.8, 1.8, .5);
      if (st >= 2) { K.decal(g, 'scorch', 0, 0, 5, 3.4); K.decal(g, 'oil', .6, .3, 2.4, 1.6, .5); if (st === 2) { cyl(g, .3, .3, .9, -.5, .3, .2, red, 12, { rz: Math.PI / 2 }); cyl(g, .3, .3, .9, .7, 0, -.1, dk, 12); } return; }
      box(g, 2, .14, 1.2, 0, 0, 0, toon(0x6a5a40));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { if (st === 1 && i === 2 && j === 1) continue; const x = -.62 + i * .62, z = -.28 + j * .56; cyl(g, .28, .28, .95, x, .14, z, red, 12); cyl(g, .29, .29, .05, x, .14 + .3, z, dk, 12); cyl(g, .29, .29, .05, x, .14 + .66, z, dk, 12); box(g, .3, .22, .02, x, .5, z + .29, lab); }
      if (st === 1) cyl(g, .28, .28, .95, .9, .3, .7, red, 12, { rz: 1.3, ry: .4 });
    }
  };
  const covers = K.makeCovers(groups.covers, layout, builders, opt.seed ?? 3);
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);

  K.mergeStatic(G); K.mergeStatic(E);
  const env = day
    ? { background: 0x6fa6d8, fog: { color: 0x9fb8d0, near: 60, far: 400 }, lighting: { key: { c: 0xfff2e0, i: 2.5, dir: [-8, 14, 6] }, fill: { c: 0x9fc4ff, i: 1.1, dir: [6, 5, -8] }, amb: { c: 0xb8c8dc, i: .85 } } }
    : { background: 0x03060b, fog: { color: 0x050b14, near: 120, far: 320 }, lighting: { key: { c: 0xe8f2ff, i: 2.6, dir: [-3, 14, 6] }, fill: { c: 0xf2b134, i: 1.2, dir: [4, 4, -9] }, amb: { c: 0x3a5272, i: .75 } } };
  let t = 0; const tick = dt => { t += dt; sky.tick(dt); };
  return { root, groups, covers, env, layout, option: OPT, tick, setQuality: q => { groups.fx.visible = q !== '낮음'; }, applyEnv: (scene, lights, S = 1) => K.applyEnv(env, scene, lights, S) };
}
