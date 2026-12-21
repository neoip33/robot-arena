// 러시아 북부 조선소 전장(가상 호숫가 조선소) 3D 장면. 세계 투어 3번째 장소. 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽.
// 장소 특징: 높은 엄폐(뒷줄 선체 블록 9m, 로봇 키보다 높음). option 'A' 9m(추천) | 'B' 5m
// 사용: const yard = await buildRussiaYard(THREE, {layoutUrl:'./russia-yard-layout.json', demUrl:'./khibiny-dem.json', option:'A'});
//       scene.add(yard.root); yard.applyEnv(scene, lights, SC3); yard.covers.hullL.hp -= 100; yard.covers.hullL.updateStage();
import { makeKit } from '../kit/map-kit.js';
import { makeOccupation } from '../kit/occupation.js';

export async function buildRussiaYard(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './russia-yard-layout.json')).json();
  const K = makeKit(THREE, { font: opt.font }), { toon, basic, box, cyl, rnd } = K;
  const OPT = opt.option || 'A', HULL_H = layout.options?.[OPT]?.hullHeight_m ?? (OPT === 'B' ? 5 : 9), r = rnd(opt.seed ?? 13);
  for (const c of layout.covers) if (c.type === 'hullBlock') c.size[1] = HULL_H;
  const root = new THREE.Group(); root.name = 'russiaYard';
  const groups = { sky: new THREE.Group(), ground: new THREE.Group(), edge: new THREE.Group(), detail: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group() };
  for (const [k, g] of Object.entries(groups)) { g.name = k; root.add(g); }
  const G = groups.ground, E = groups.edge, D = groups.detail;
  const SNOW = 0xd8e2ea, YEL = 0xe0b030, LAMP = 0xffe6c0;

  // 북쪽의 낮은 해: 연한 분홍 지평선, 긴 저녁빛
  const sky = K.sky(groups.sky, { top: 0x2e4a74, mid: 0x7a98b8, horizon: 0xf2cdb0, ground: 0x283440, sunDir: [.7, .05, -.7], sunColor: 0xffc898, sunSize: 900, sunGlow: .8, clouds: .55, cloudColor: 0xc8b8c0 });

  // ── 바닥: 눈이 군데군데 쌓인 콘크리트 + 노란 안전선 + 크레인 레일 ──
  K.floor(G, 'snow', 110, 40, 0, 0, -2, 8, { color: 0x6a727a, panels: 2, seed: 21 });
  for (const z of [-4.3, 4.3]) box(G, 41, .012, .14, 0, .004, z, basic(YEL));
  for (const x of [-20.1, 20.1]) box(G, .14, .012, 8.6, x, .004, 0, basic(YEL));
  for (let x = -19; x < 20; x += 2.5) box(G, 1.2, .012, .1, x, .004, 0, basic(0x8a8060));                       // 돌격로 표시(흐리게)
  for (const z of [-5.4, 5.4]) { box(G, 110, .14, .16, 0, 0, z, toon(0x5a5e64)); box(G, 110, .03, .1, 0, .14, z, toon(0x9aa4ac)); for (let x = -54; x < 55; x += 1.2) box(G, .25, .06, .6, x, 0, z, toon(0x3a3630)); }
  for (let i = 0; i < 10; i++) K.decal(G, 'oil', (r() - .5) * 40, (r() - .5) * 7, 1.5 + r() * 2, 1.2, r() * 3);

  // ── 뒤: 건조 중인 선체(14m) + 비계 + 받침 블록 ──
  const plateTex = K.canvasTex(256, 128, g => { const q = rnd(7); g.fillStyle = '#5a6470'; g.fillRect(0, 0, 256, 128);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(${q() < .5 ? '255,255,255' : '0,0,0'},${.03 + q() * .05})`; g.fillRect(i * 32, j * 32, 32, 32); }
    g.strokeStyle = 'rgba(20,24,28,.7)'; g.lineWidth = 2; for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (let y = 0; y <= 128; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(120,60,30,${.15 + q() * .2})`; g.fillRect(q() * 256, q() * 128, 2 + q() * 4, 6 + q() * 30); }
    g.fillStyle = 'rgba(255,255,255,.55)'; g.font = 'bold 14px sans-serif'; g.fillText('B-07', 10, 22); g.fillText('B-08', 138, 86); }, { linear: true, repeat: true });
  const plateMat = new THREE.MeshToonMaterial({ map: plateTex, gradientMap: K.grad });
  const hullRed = toon(0x7a3428);
  box(E, 100, 3.5, 6, 0, 1.2, -11, hullRed); K.mbox(E, 100, 6, 6, 0, 4.7, -11.2, plateMat, 16, 8, { noBack: true });
  box(E, 100, .3, 6.4, 0, 10.7, -11.2, toon(0x3a4048)); box(E, 100, .12, 6.4, 0, 11.0, -11.2, toon(SNOW));
  for (let x = -44; x < 46; x += 11) { box(E, 1.6, 2.4, 1.6, x, 11, -12, toon(0x8a9098)); }   // 갑판 위 기둥          // 갑판 가장자리와 눈
  box(E, 100, .2, .2, 0, 4.6, -8.1, toon(0xc8ccd0));                                                                  // 흘수선
  for (let x = -48; x < 50; x += 4) box(E, 1.6, 1.2, 4, x, 0, -11, toon(0x3a3430));                                     // 받침 블록
  // 비계(가는 쇠파이프 + 발판). 합치면 그리기 1번
  const sc = toon(0x8a9098), plank = toon(0x8a6a40);
  for (let x = -40; x <= 40; x += 2.5) box(D, .08, 10.5, .08, x, 0, -7.6, sc);
  for (let y = 2; y <= 10; y += 2.5) { box(D, 82, .07, .07, 0, y, -7.6, sc); box(D, 82, .06, .9, 0, y - .06, -7.9, plank); }
  for (let x = -38; x <= 38; x += 10) box(D, .06, 3.6, .06, x, 2, -7.6, sc, { rz: .6 });
  // 선체 옆면 큰 글씨(가상의 배 번호)
  K.sign(E, '건조 번호 207', '#5a6470', '#e8ecf0', 9, 1.6, -18, 8.6, -8.1, { w: 192, h: 32, glow: 0, border: false });

  // ── 양 끝: 골리앗 크레인 다리(끝 벽) + 위 거더 + 매단 블록 ──
  const chev = K.canvasTex(64, 64, g => { g.fillStyle = '#2a2e34'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#e0b030'; for (let i = -2; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 16); g.lineTo(64, i * 16 + 32); g.lineTo(64, i * 16 + 40); g.lineTo(0, i * 16 + 8); g.fill(); } }, { linear: true, repeat: true });
  const chevMat = new THREE.MeshToonMaterial({ map: chev, gradientMap: K.grad });
  const crane = toon(0xc8a030), craneDk = toon(0x4a4e54);
  for (const s of [-1, 1]) {
    for (const z of [-7, 7]) { box(E, 2.2, 34, 2.2, s * 24, 0, z, crane); box(E, 3, 1.2, 3, s * 24, 0, z, craneDk); }
    box(E, 1.4, 1.4, 14, s * 24, 33, 0, crane); box(E, 1, 1, 14, s * 24, 12, 0, crane);
    for (let y = 2; y < 32; y += 6) box(E, .3, .3, 16, s * 24, y, 0, crane, { rx: (y / 6) % 2 ? .38 : -.38 });
    K.mbox(E, .5, 3, 10.6, s * 21.4, 0, 0, chevMat, 1.2, 1.2); box(E, .7, .12, 10.8, s * 21.4, 3, 0, toon(SNOW));        // 끝 벽 3m
    box(E, 3, 2.2, 3, s * 24, 1.2, 7, toon(0x3a3e44)); box(E, 2, .6, .1, s * 24, 2.4, 8.55, K.basic(0xff5a4a));         // 다리 바퀴 상자
  }
  box(E, 52, 2.4, 2, 0, 33.5, -1.2, crane); box(E, 52, 2.4, 2, 0, 33.5, 1.2, crane);
  box(E, 5, 3, 4, 6, 30.5, 0, toon(0x5a5e64));                                                                         // 트롤리
  box(D, .08, 12, .08, 5.5, 18.5, -1, toon(0x2a2a2a)); box(D, .08, 12, .08, 6.5, 18.5, 1, toon(0x2a2a2a));
  box(E, 7, 3.4, 4, 6, 15, -9, plateMat);                                                                              // 매단 블록(배경, 판정 없음)
  // ── 왼쪽 가공 공장(골판 벽·큰 문), 오른쪽 사무동 ──
  const corr = K.canvasTex(64, 64, g => { g.fillStyle = '#4a5a6a'; g.fillRect(0, 0, 64, 64); for (let x = 0; x < 64; x += 4) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, 0, 1.5, 64); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 2, 0, 1, 64); } const gr = g.createLinearGradient(0, 40, 0, 64); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(0, 40, 64, 24); }, { linear: true, repeat: true });
  const corrMat = new THREE.MeshToonMaterial({ map: corr, gradientMap: K.grad });
  K.mbox(E, 24, 16, 20, -40, 0, -6, corrMat, 4, 16); box(E, 25, 1, 21, -40, 16, -6, toon(0x3a4048)); box(E, 25, .3, 21, -40, 17, -6, toon(SNOW));
  box(E, .2, 11, 12, -27.9, 0, -4, toon(0x2a3038)); K.sign(E, '북부 조선소', '#0c1a2a', '#f2b134', 10, 1.6, -27.85, 13, -4, { w: 192, h: 32, ry: Math.PI / 2 });
  K.mbox(E, 10, 10.5, 9, 33, 0, -3, K.facadeMat({ wall: 0x8a8478, bays: 3, floors: 3, lit: .15, seed: 61, tint: 0xb0b0b8 }), 9, 10.5);
  box(E, 10.2, .4, 9.2, 33, 10.5, -3, toon(0x3a4048)); box(E, 10.2, .2, 9.2, 33, 10.9, -3, toon(SNOW));
  for (let i = 0; i < 5; i++) box(E, 6, .25, 2, 31 + (r() - .5), i * .25, 6.5, toon(0x5a5e64), { ry: (r() - .5) * .2 });   // 강판 더미
  // 조명탑
  for (const x of [-14, 14]) { box(D, .4, 22, .4, x, 0, -6.4, toon(0x5a6068)); box(D, 3, .8, .6, x, 22, -6.2, toon(0x2a2e34)); box(D, 2.6, .5, .05, x, 22.1, -5.88, basic(LAMP)); K.glow(D, x, 22.3, -5.7, 7, 3.5, LAMP, .5); K.pool(D, x, -1, 16, 10, LAMP, .1); }

  // ── 점령·해방 꾸밈 (state: 'occupied' 점령 | 'liberated' 해방 | 'boss' 보스 무대, 없으면 예전 모습). 전투 구역 밖에만 ──
  const ST = opt.state || 'classic', O = makeOccupation(THREE, K, opt.font);
  O.dress(groups.edge, groups.detail, ST, { boss: { name: opt.bossName || '즈메이', x: 0, y: 12.6, z: -8.0, w: 6, proj: [14, -6.2, 14] },
    screens: [[-17, 6.2, -8.0, 3.6, 1.8, 0], [17.5, 6.2, -8.0, 3.6, 1.8, 2], [-27.75, 8.8, -4, 4.4, 2.2, 1, Math.PI / 2], [0, 10.4, -8.0, 2.4, 1.2, 3]],
    barricades: [[-20, -6.3, 8], [0, -6.3, 6], [20, -6.3, 8]], drones: [[-10, 12.5, -7], [11, 13.5, -8], [24, 16, -5]],
    lights: [[-22, -6, 4.6, -7.9], [6, 22, 4.6, -7.9]], banners: [[-14.6, 6, -6.2], [14.6, 6, -6.2]] });

  // ── 엄폐물 ──
  const shell = toon(0x5a6672), primer = toon(0x9a4a32), primerDk = toon(0x6a3020), snow = toon(SNOW), lug = toon(YEL), rubS = [toon(0x5a6672), toon(0x9a4a32), toon(0x3a3e44)];
  const builders = {
    // 선체 블록: 뒤·옆은 바깥 판(회청), 앞은 열린 칸으로 안쪽 늑골·보(붉은 녹막이)가 보임
    hullBlock(g, c, st, rr) { const [w, H, d] = c.size;
      K.blob(g, 0, .3, w * 1.25, d + 2.2, .6);
      if (st === 3) { for (let i = 0; i < 9; i++) box(g, 1.5 + rr() * 2.5, .1, .8 + rr() * 1.4, (rr() - .5) * w, rr() * .5, (rr() - .5) * d, i % 2 ? shell : primer, { ry: rr() * 3, rz: (rr() - .5) * .4 }); for (let i = 0; i < 6; i++) box(g, .15, .15, 2 + rr() * 2, (rr() - .5) * w, .1, (rr() - .5) * d, primerDk, { ry: rr() * 3 }); K.decal(g, 'scorch', 0, .5, w * 1.3, 4); return; }
      const h = st === 2 ? H * layout.stages.halfHeight : H;
      box(g, w, h, .12, 0, 0, -d / 2 + .06, shell);                                     // 바깥 판(뒤)
      box(g, .12, h, d, -w / 2 + .06, 0, 0, shell); box(g, .12, h, d, w / 2 - .06, 0, 0, shell);
      box(g, w, .14, d, 0, 0, 0, primerDk);
      const nV = Math.max(2, Math.round(w / 2)), nH = Math.max(2, Math.round(h / 1.8)), dz = 1.0;   // 칸 깊이 1m(안쪽 판까지)
      box(g, w - .2, h, .1, 0, 0, d / 2 - dz - .05, primerDk);                                                                                              // 안쪽 판
      for (let i = 1; i < nV; i++) { const hh = st === 2 ? h * (.6 + rr() * .45) : h; box(g, .16, hh, dz, -w / 2 + i * w / nV, 0, d / 2 - dz / 2, primer); }   // 늑골(세로)
      for (let j = 1; j < nH; j++) box(g, w - .2, .14, dz, 0, j * h / nH, d / 2 - dz / 2, primer);                                                          // 보(가로)
      for (let j = 0; j < nH; j++) for (let i = 0; i < nV; i++) if (rr() < .3) box(g, .5, .5, .05, -w / 2 + (i + .5) * w / nV, j * h / nH + .4, d / 2 - dz + .03, toon(0x2a2e34));   // 맨홀 구멍
      box(g, w, .1, .3, 0, 0, d / 2 - .15, primerDk);
      if (st < 2) { box(g, w, .12, d, 0, h - .12, 0, shell); box(g, w + .02, .1, d + .02, 0, h, 0, snow); for (const x of [-w / 3, w / 3]) box(g, .3, .4, .3, x, h, 0, lug); box(g, 1.6, .6, .02, -w / 2 + 1.2, h - 1.2, -d / 2 + .13, basic(0xe8ecf0)); }
      if (st === 1) { K.cracks(g, -w * .2, h * .5, -d / 2 + .14, 2, 2); box(g, 1.2, 1, .14, w * .25, h * .62, -d / 2 + .05, toon(0x1a1c20)); box(g, .08, 1.6, d * .6, w * .1, h * .5, .3, primer, { rz: .5 }); box(g, 1, .1, .8, w / 2 + .5, 0, d / 2 + .4, shell, { ry: .4 }); }
      if (st === 2) { for (let i = 0; i < 5; i++) box(g, w / 5, .1, 1.4, -w / 2 + w / 10 + i * w / 5, h - .1, -d / 2 + .3, shell, { rx: -.6 - rr() * .7, rz: (rr() - .5) * .4 }); for (let i = 0; i < 6; i++) box(g, 1 + rr() * 1.5, .1, .6 + rr(), (rr() - .5) * w * 1.2, 0, d / 2 + .6 + rr(), i % 2 ? shell : primer, { ry: rr() * 3 }); }
    },
    pipeStack(g, c, st, rr) { const [w] = c.size, R = .34, pipe = toon(0x6a7480), end = toon(0x2a2e34), slp = toon(0x5a4630);
      K.blob(g, 0, 0, w * 1.2, 2.6, .5);
      for (const x of [-w / 2 + .4, w / 2 - .4]) box(g, .3, .2, 1.8, x, 0, 0, slp);
      if (st === 3) { for (let i = 0; i < 5; i++) cyl(g, R, R, w * (.6 + rr() * .4), (rr() - .5) * 3, 0, (rr() - .5) * 2.4, pipe, 10, { rz: Math.PI / 2, ry: (rr() - .5) * 1.2 }); return; }
      const rows = st === 2 ? [3, 1] : [3, 2, 1];
      rows.forEach((n, j) => { for (let i = 0; i < n; i++) { if (st === 1 && j === 2) continue; const z = (i - (n - 1) / 2) * R * 2.05; cyl(g, R, R, w, 0, .2 + R + j * R * 1.75 - R, z, pipe, 10, { rz: Math.PI / 2 }); cyl(g, R * .7, R * .7, w + .02, 0, .2 + j * R * 1.75, z, end, 10, { rz: Math.PI / 2 }); } });
      box(g, .08, .08, 2.2, -w / 4, 1.0, 0, toon(YEL)); box(g, .08, .08, 2.2, w / 4, 1.0, 0, toon(YEL));
      if (st < 2) box(g, w + .1, .06, 1, 0, rows.length * R * 1.75 + .05, 0, snow);
      if (st === 1) cyl(g, R, R, w, .3, 0, 1.4, pipe, 10, { rz: Math.PI / 2, ry: .2 });
      if (st === 2) for (let i = 0; i < 2; i++) cyl(g, R, R, w, (rr() - .5) * 2, 0, 1.3 + i * .8, pipe, 10, { rz: Math.PI / 2, ry: (rr() - .5) * .8 });
    },
    gasRack(g, c, st, rr) { K.blob(g, 0, 0, 2.6, 1.3, .45);
      if (st >= 2) { K.decal(g, 'scorch', 0, 0, 5, 3.4); if (st === 2) cyl(g, .16, .16, 1.3, .2, .16, .4, toon(0x3a6a4a), 8, { rz: Math.PI / 2, ry: .7 }); return; }
      const cols = [0x3a6a4a, 0x3a5a8a, 0x8a2a2a, 0x3a6a4a, 0x6a6a6a];
      cols.forEach((cc, i) => { if (st === 1 && i === 4) return; cyl(g, .16, .16, 1.3, -.72 + i * .36, .08, 0, toon(cc), 10); cyl(g, .07, .07, .15, -.72 + i * .36, 1.38, 0, toon(0x2a2e34), 6); });
      box(g, 2, .08, .7, 0, 0, 0, toon(0x3a4048)); box(g, 2, .05, .05, 0, .9, .3, toon(YEL)); box(g, 2, .05, .05, 0, .3, .3, toon(YEL));
    }
  };
  const covers = K.makeCovers(groups.covers, layout, builders, opt.seed ?? 13);
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);

  let backdropInfo = null;
  if (opt.backdrop !== false && (opt.demUrl || opt.dem)) { const dem = opt.dem || await (await fetch(opt.demUrl)).json(); backdropInfo = K.backdrop(groups.backdrop, dem, { cityTint: 0xc8c0b8, ...layout.backdrop }, { cityCount: opt.cityCount }); }
  for (const k of ['ground', 'edge', 'detail']) K.mergeStatic(groups[k]);
  const env = { background: 0x7a98b8, fog: { color: 0xa8b4c4, near: 80, far: 320, backdropFar: 7000 },
    lighting: { key: { c: 0xffd2a8, i: 2.2, dir: [10, 6, 7] }, fill: { c: 0x9ab8e8, i: 1.2, dir: [-6, 6, -8] }, amb: { c: 0x8a9ab4, i: .85 } } };
  return { state: ST, root, groups, covers, env, layout, option: OPT, backdropInfo, tick: dt => sky.tick(dt),
    setQuality: q => { groups.backdrop.visible = q !== '낮음'; groups.detail.visible = q !== '낮음'; }, applyEnv: (scene, lights, S = 1) => K.applyEnv(O.envFor(env, ST), scene, lights, S) };
}
