// 한국 도심 전장(가상 서울 구도심) 3D 장면 v2. 단위 m, 원점 = 전투 구역 가운데 바닥, z+ = 카메라 쪽.
// 사용: import * as THREE from 'three'; import {buildCityKorea} from './city-korea.js';
//       const city = await buildCityKorea(THREE, {layoutUrl:'./city-korea-layout.json', demUrl:'./seoul-dem.json', option:'A'});
//       scene.add(city.root); city.applyEnv(scene, lights, SC3);   // 빛·안개를 맵 분위기로(선택)
//       city.covers.shopL.hp -= 120; city.covers.shopL.updateStage();  // 0 온전, 1 흠집, 2 반파, 3 잔해
// option: 'A' 해질녘(추천) | 'B' 밤 네온. state: 'occupied' 점령(보수가 잠근 도시) | 'liberated' 해방(간판이 다시 켜짐) | 'boss' 보스 무대(점령 + 요괴 이름 경고 화면 + 혼령 투영기) | 없으면 예전 모습. 수치는 city-korea-layout.json, 공용 도구는 ../kit/map-kit.js
import { makeKit } from '../kit/map-kit.js';
import { makeOccupation, MEND } from '../kit/occupation.js';

export async function buildCityKorea(THREE, opt = {}) {
  const layout = opt.layout || await (await fetch(opt.layoutUrl || './city-korea-layout.json')).json();
  // placement:'proposal' = 건물을 앞으로 당긴 배치안(layout.coverPlacementProposal, 2차 시험 반영)
  if (opt.placement === 'proposal' && layout.coverPlacementProposal) for (const ch of layout.coverPlacementProposal.changes) { const c = layout.covers.find(v => v.id === ch.id); if (c) { c.pos = ch.pos; c.size = ch.size; } }
  const K = makeKit(THREE, { font: opt.font }), { toon, basic, box, cyl, rnd } = K;
  const OPT = opt.option || 'A', night = OPT === 'B', seed = opt.seed ?? 5, r = rnd(seed);
  const ST = opt.state || 'classic', occ = ST === 'occupied' || ST === 'boss', lib = ST === 'liberated', O = makeOccupation(THREE, K, opt.font);
  const root = new THREE.Group(); root.name = 'cityKorea';
  const groups = { sky: new THREE.Group(), ground: new THREE.Group(), edge: new THREE.Group(), detail: new THREE.Group(), covers: new THREE.Group(), backdrop: new THREE.Group() };
  for (const [k, g] of Object.entries(groups)) { g.name = k; root.add(g); }
  // 배경은 로봇보다 어둡고 덜 화려하게(2차 시험: 불 켜진 창이 많으면 로봇이 묻힘). 뒤 건물은 TINT 로 30% 눌러 그림
  const LIT = occ ? .015 : night ? .22 : .07, LAMP = occ ? MEND.cold : 0xffd8a0, TINT = occ ? 0x9a9aa6 : night ? 0x8a90a0 : 0xa8a8b0;
  // 점령: 간판 불이 꺼지고 빛바램. 해방: 낮에도 간판이 살짝 빛남
  const SFG = (lit, dim) => occ ? '#4a4a52' : lit ? dim : dim, SGL = g => occ ? 0 : lib ? Math.max(g, 4) : g;

  const sky = K.sky(groups.sky, night
    ? { top: 0x050a16, mid: 0x0d1a30, horizon: 0x2a3550, ground: 0x0a0e14, sunDir: [.3, .1, -1], sunColor: 0x3a2a50, sunSize: 3, sunGlow: .4, stars: .35 }
    : occ ? { top: 0x262e44, mid: 0x545066, horizon: 0xc08a70, ground: 0x24242a, sunDir: [-.75, .06, -.65], sunColor: 0xd09070, sunSize: 500, sunGlow: .5, clouds: .95, cloudColor: 0x6a6070 }
    : { top: 0x24345e, mid: 0x6a5a8a, horizon: 0xffa878, ground: 0x2a2630, sunDir: [-.75, .06, -.65], sunColor: 0xffb070, sunSize: 700, sunGlow: .8, clouds: .7, cloudColor: 0x9a7a8a });

  // ── 도로(전투 구역)·인도·연석·차선 ──
  const G = groups.ground;
  K.floor(G, 'asphalt', 96, 10.2, 0, 0, 0, 6, { color: 0x2b2f35, seed: 3 });
  K.floor(G, 'concrete', 96, 3.6, 0, .18, -6.9, 1.5, { color: 0x8a8478, panels: 4, seed: 8 });   // 뒤 인도(보도블록)
  K.floor(G, 'concrete', 96, 4, 0, .18, 7.2, 1.5, { color: 0x8a8478, panels: 4, seed: 9 });
  box(G, 96, .18, .3, 0, 0, -5.12, toon(0x9a968c)); box(G, 96, .18, .3, 0, 0, 5.22, toon(0x9a968c));                           // 연석
  const paint = (c, a = .85) => basic(c, { transparent: true, opacity: a });
  for (const z of [-.22, .02]) box(G, 96, .012, .14, 0, .004, z - 1.3, paint(0xd6ac38));                                     // 중앙선(노랑 두 줄)
  for (let x = -46; x < 46; x += 6) for (const z of [-3.6, 2.2]) box(G, 3, .012, .13, x, .004, z, paint(0xc8ccd0, .7));       // 차선 점선
  for (let i = 0; i < 9; i++) box(G, .5, .012, 3.4, (i - 4), .005, 3.4, paint(0xd8dce0, .75));                               // 앞쪽 건널목
  for (const [x, z] of [[-12, -.8], [14, 1.6]]) { cyl(G, .45, .45, .02, x, 0, z, toon(0x1d2024), 16); cyl(G, .32, .32, .025, x, 0, z, toon(0x34383e), 16); }   // 맨홀
  for (let x = -40; x < 40; x += 9) K.decal(G, 'oil', x + r() * 4, (r() - .5) * 6, 2 + r() * 2, 1.4, r() * 3);
  // 앞 가드레일(카메라 쪽이라 0.6m 로 낮게: 앞줄 로봇 발이 안 가려지게)
  box(G, 96, .22, .06, 0, .38, 5.45, toon(0xb8c0c8)); for (let x = -46; x < 46; x += 2) box(G, .08, .6, .08, x, 0, 5.45, toon(0x7a8590));

  // ── 뒤 상가 줄(부서지지 않음): 층마다 창, 1층 가게 간판·차양, 옥상 물탱크·실외기, 옆으로 튀어나온 세로 간판 ──
  const E = groups.edge, D = groups.detail;   // D = 화질 '낮음'에서 빼는 잔손질(옥상 물건·전깃줄·가로등 빛)
  const WALLS = [0x7a7266, 0x6a5048, 0x62666c, 0x82796c, 0x586068, 0x76665a];   // 채도 낮게
  const SIGNS = ['분식', '철물점', '약국', '세탁소', '문구', '국밥', '수선', '꽃집', '사진관', '안경', '빵집', '서점', '정육점', '열쇠'];
  const SBG = ['#13304a', '#4a2a14', '#1a3a2a', '#4a1a22', '#2a2a4a', '#3a3a1a'];
  const VSIGN = ['노래방', '당구장', '학원', '치과', '헬스'];
  const AWN = [0x3a6a8a, 0xa0503a, 0x3a7a5a, 0xb08a3a];
  // 한옥 찻집(가상): 상가 줄 가운데. 기와 곡선 지붕 + 처마 아래 단청 띠(채도 낮게). 한국 도시인 것이 한눈에
  const hanok = (x0, W) => { const cx = x0 + W / 2, z = -10.2, wood = toon(0x5a3a26), wall = toon(occ ? 0xa8a49a : 0xd8d2c2), giwa = toon(0x343a44), ridge = toon(0x4a525c);
    box(E, W, .6, 4.4, cx, 0, z, toon(0x8a8478)); box(E, W - .4, 3.2, 3.6, cx, .6, z - .2, wall);
    for (let k = 0; k <= 4; k++) box(E, .28, 3.3, .28, x0 + .3 + k * (W - .6) / 4, .6, z + 1.65, wood);
    box(E, W - .4, .26, .3, cx, 3.55, z + 1.65, wood); box(E, W - .4, .2, .3, cx, 1.6, z + 1.7, wood);
    for (let k = 0; k < 4; k++) { const bx = x0 + .3 + (k + .5) * (W - .6) / 4; if (occ) O.seal(E, (W - .6) / 4 - .4, 2.4, bx, .7, z + 1.62); else { box(E, (W - .6) / 4 - .4, 2.4, .05, bx, .7, z + 1.62, basic(night ? 0xf0d0a0 : 0xc8b898)); for (let q = 1; q < 4; q++) box(E, (W - .6) / 4 - .4, .04, .07, bx, .7 + q * .6, z + 1.64, wood); box(E, .04, 2.4, .07, bx, .7, z + 1.64, wood); } }
    const dan = K.canvasTex(64, 8, g => { const cs = occ ? ['#4a5a50', '#6a4440', '#4a5260', '#7a7050'] : ['#3a7a62', '#a8483e', '#3e5e8a', '#c8a04a']; for (let i = 0; i < 16; i++) { g.fillStyle = cs[i % 4]; g.fillRect(i * 4, 0, 4, 8); } g.fillStyle = '#e8e0c8'; for (let i = 0; i < 8; i++) g.fillRect(i * 8 + 3, 2, 2, 4); });
    const dm = new THREE.MeshBasicMaterial({ map: dan }); dan.wrapS = THREE.RepeatWrapping; dan.repeat.set(W / 3, 1); const db = new THREE.Mesh(new THREE.PlaneGeometry(W - .2, .5), dm); db.position.set(cx, 4.05, z + 1.82); E.add(db);
    // 지붕: 오목한 곡선 단면을 옆으로 밀어 만든 기와 지붕, 끝은 살짝 들림
    const sh = new THREE.Shape(), D2 = 3.4, Hr = 2.4; sh.moveTo(-D2, 0); sh.quadraticCurveTo(-D2 * .45, Hr * .25, -.25, Hr); sh.lineTo(.25, Hr); sh.quadraticCurveTo(D2 * .45, Hr * .25, D2, 0); sh.lineTo(D2 - .2, -.3); sh.quadraticCurveTo(D2 * .45, Hr * .05, 0, Hr - .45); sh.quadraticCurveTo(-D2 * .45, Hr * .05, -D2 + .2, -.3); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: W + 1.4, bevelEnabled: false, curveSegments: 10 }); rg.rotateY(Math.PI / 2); rg.translate(-(W + 1.4) / 2, 0, 0);
    const pos = rg.attributes.position; for (let i = 0; i < pos.count; i++) { const px = pos.getX(i), ez = Math.abs(pos.getZ(i)) / D2, ex = Math.max(0, (Math.abs(px) - W / 2 + .6) / 1.3); pos.setY(i, pos.getY(i) + ex * ex * .55 * ez); } rg.computeVertexNormals();
    const roof = new THREE.Mesh(rg, giwa); roof.position.set(cx, 4.3, z); E.add(roof);
    box(E, W + .6, .34, .5, cx, 4.3 + Hr - .1, z, ridge); for (const sx2 of [-1, 1]) box(E, .5, .5, .55, cx + sx2 * (W / 2 + .3), 4.3 + Hr - .14, z, toon(0xd8d4c8));
    K.sign(E, '전통찻집', occ ? '#1a1c20' : '#2a1a10', occ ? '#4a4a52' : '#e8d8b0', 2.4, .6, cx, 3.0, z + 1.85, { w: 128, h: 32, glow: SGL(0) });
    if (night && !occ) K.glow(D, cx, 2, z + 2.4, W, 3, 0xffd8a0, .18);
    // 한옥 뒤 빈 하늘을 메우는 낮은 뒷건물(한옥 지붕선이 하늘에 비치게 조금 떨어뜨림)
    K.mbox(E, W + 2, 9, 4, cx, 0, z - 6, K.facadeMat({ wall: 0x5e5a56, bays: 3, floors: 3, lit: LIT, seed: 61, ac: .3, groundDark: false, tint: TINT }), 9, 9, { noBack: true });
  };
  let sx = -46, si = 0, hanokDone = false;
  while (sx < 46) {
    if (!hanokDone && sx >= -7) { hanok(sx, 9); sx += 9; hanokDone = true; continue; }
    const w = 6 + Math.floor(r() * 5), h = [7, 10.5, 10.5, 14, 14][Math.floor(r() * 5)], wall = WALLS[si % WALLS.length], cx = sx + w / 2, z = -10.6;
    const fm = K.facadeMat({ wall, bays: 3, floors: 3, lit: LIT, seed: 30 + si % WALLS.length, ac: .3, groundDark: false, tint: TINT });
    K.mbox(E, w, h - 3.5, 4, cx, 3.5, z, fm, 7.5, 10.5, { noBack: true });
    // 1층 가게: 유리·셔터 + 간판 띠
    box(E, w, 3.5, 4, cx, 0, z, toon(K.shade(wall, .7).getHex()));
    if (occ) O.seal(E, w * .86, 2.5, cx, .2, z + 2.01); else box(E, w * .86, 2.5, .05, cx, .2, z + 2.01, si % 4 === 1 ? toon(0x4a5058) : basic(night ? 0xb89a70 : 0x2a3c48));
    if (!occ && si % 4 === 1) for (let k = 0; k < 8; k++) box(E, w * .86, .04, .06, cx, .4 + k * .28, z + 2.04, toon(0x3a4048));   // 셔터 줄
    K.sign(E, SIGNS[si % SIGNS.length], occ ? '#1a1c20' : SBG[si % SBG.length], occ ? '#4a4a52' : night ? '#e8e0d0' : lib ? '#f0e8d8' : '#b8b4aa', w * .9, .9, cx, (2.75) + (.9) / 2, (z + 2.06) + (.14) / 2 + .01, { w: 128, h: 32, glow: SGL(night ? 8 : 0) });
    if (night && !occ) K.glow(D, cx, 3.2, z + 2.3, w * 1.1, 2, 0xffe0b0, .12);
    if (si % 3 === 0) box(E, w * .8, .08, 1.3, cx, 2.25, z + 2.6, toon(K.shade(AWN[si % 4], .7).getHex()), { rx: .35 });                              // 차양
    box(E, w, .5, 4.1, cx, h, z, toon(0x4a4e54)); box(E, w + .1, .1, .12, cx, h + .5, z + 2.0, toon(0x6a6e74));                // 옥상 난간
    if (r() < .6) { cyl(D, .7, .7, 1.4, cx - w * .25, h + .5, z - .6, toon(0x4a7aa8), 12); }                                     // 물탱크
    if (r() < .7) box(D, .9, .7, .7, cx + w * .2, h + .5, z + 1, toon(0xb8bcc0));
    if (si % 4 === 2) { const t = VSIGN[si % VSIGN.length]; box(E, .9, 3.3, .25, sx + .6, 4.15, z + 2.9, toon(0x1a1a24)); K.sign(E, t, occ ? '#16161c' : '#1a1030', occ ? '#3e3a46' : night ? '#d070b0' : '#a898b0', .8, 3.2, sx + .6, 5.8, z + 3.04, { w: 32, h: 128, glow: SGL(night ? 8 : 0), vertical: true }); if (night && !occ) K.glow(E, sx + .5, 5.8, z + 3.3, 2.4, 4.2, 0xff7ad0, .15); }
    if (occ && si % 3 === 1 && h >= 10.5) O.screen(D, Math.min(3.2, w * .5), 1.3, cx, 6.6, z + 2.12, si % 3, { glowA: .12 });
    if (h >= 14 && si % 2 === 0 && occ) { O.screen(D, w * .7, 1.6, cx, h + 1.9, z + 1.4, si % 3); box(E, .1, 1.4, .1, cx - w * .3, h + .5, z + 1.4, toon(0x3a3e44)); box(E, .1, 1.4, .1, cx + w * .3, h + .5, z + 1.4, toon(0x3a3e44)); }
    else if (h >= 14 && si % 2 === 0) { K.sign(E, ['○○학원', '수학 교실', '새마을 상회', '행복 의원'][si % 4], '#0c1a2a', '#7fe8ff', w * .7, 1.4, cx, (h + 1.4) + (1.4) / 2, (z + 1.4) + (.2) / 2 + .01, { w: 192, h: 32, glow: night ? 10 : 3 }); box(E, .1, 1.4, .1, cx - w * .3, h + .5, z + 1.4, toon(0x3a3e44)); box(E, .1, 1.4, .1, cx + w * .3, h + .5, z + 1.4, toon(0x3a3e44)); }
    sx += w; si++;
  }
  // 양 끝 건물: 왼쪽 은행 모퉁이 14m, 오른쪽 지하철 출구 빌딩 24m
  K.mbox(E, 6, 14, 10, -24.5, 0, 0, K.facadeMat({ wall: 0x5a626c, bays: 2, floors: 4, lit: LIT, type: 'band', glass: 0x2a3a4a, seed: 41, tint: TINT }), 6, 14);
  K.sign(E, '은행', '#13304a', '#b8d0e0', 6, 1.4, -21.44, 5.3, 0, { w: 128, h: 32, ry: Math.PI / 2 }); box(E, .6, .12, 10.2, -21.7, 3.6, 0, toon(0xc8b070));
  K.mbox(E, 6, 24, 10, 24.5, 0, 0, K.facadeMat({ wall: 0x505862, bays: 2, floors: 6, lit: LIT, type: 'band', glass: 0x2c3e50, seed: 42, tint: TINT }), 6, 21);
  K.sign(E, '지하철', '#0c2a30', occ ? '#2a4a50' : '#7fe8ff', 6, 1.4, 21.44, 6.1, 0, { w: 128, h: 32, ry: -Math.PI / 2, glow: occ ? 0 : 6 });
  K.sign(E, '101동', '#505862', '#c8c8c0', 4.4, 1.8, 24.5, 19.5, 5.02, { w: 128, h: 48, glow: 0, border: false });   // 아파트 동 번호(한국 도시의 표지)
  box(E, 3, .15, 4.5, 20.3, 3.3, 2.2, toon(0x3a4a5a)); box(E, .1, 3.3, .1, 19, 0, 4.2, toon(0x5a6470)); box(E, .1, 3.3, .1, 19, 0, .2, toon(0x5a6470)); // 출구 지붕
  // 가로등(8m, 로봇 키) + 바닥 빛 웅덩이
  // 가로등은 하나씩 따로 둔 묶음(밑동이 원점)이라 전투에서 로봇·포탄에 맞으면 넘어질 수 있음(props.lamps). 합치기(mergeStatic)에서 빠짐
  const props = { lamps: [] };
  for (const x of [-30, -15, 15, 30]) { const g = new THREE.Group(); g.name = 'lamp'; g.position.set(x, 0, -5.6); E.add(g);
    box(g, .18, 8, .18, 0, 0, 0, toon(0x5a6470)); box(g, .12, .12, 1.8, 0, 7.9, .8, toon(0x5a6470)); box(g, .5, .18, .8, 0, 7.75, 1.6, toon(0x2a2e34)); box(g, .4, .04, .6, 0, 7.72, 1.6, basic(LAMP));
    const gl = K.glow(g, 0, 7.6, 1.9, 2.4, 1.6, LAMP, night ? .7 : .2); props.lamps.push({ group: g, x, z: -5.6, h: 8, glow: gl });
    if (night) { K.pool(D, x, -3.4, 9, 6, LAMP, .28); K.beam(D, x, 7.6, -4.0, .3, 3.2, 7.6, LAMP); } }
  // 전봇대 + 늘어진 전깃줄(구도심 느낌). 줄은 가는 상자를 이어 붙임
  const poles = [-36, -12, 12, 36].map(x => [x, -8.2]);
  for (const [x, z] of poles) { cyl(D, .16, .2, 11, x, 0, z, toon(0x8a8a84), 8); box(D, 1.8, .12, .12, x, 9.8, z, toon(0x5a5a56)); box(D, 1.4, .1, .1, x, 9.0, z, toon(0x5a5a56)); cyl(D, .25, .25, .7, x + .35, 7.6, z + .25, toon(0x6a7078), 8); }
  const wireMat = toon(0x15171a);
  for (let i = 0; i < poles.length - 1; i++) for (const [dx, y] of [[-.8, 9.9], [.8, 9.9], [-.6, 9.1], [.6, 9.1]]) {
    const [x0] = poles[i], [x1] = poles[i + 1], N = 10, z = -8.2;
    for (let k = 0; k < N; k++) { const a = k / N, b = (k + 1) / N, sag = s => -1.1 * 4 * s * (1 - s), xa = x0 + dx + (x1 - x0) * a, xb = x0 + dx + (x1 - x0) * b, ya = y + sag(a), yb = y + sag(b);
      const m = box(D, Math.hypot(xb - xa, yb - ya), .035, .035, (xa + xb) / 2, (ya + yb) / 2 - .017, z); m.rotation.z = Math.atan2(yb - ya, xb - xa); m.material = wireMat; } }

  // ── 점령·해방 꾸밈(전투 구역 밖: 뒤 인도·건물 위·하늘) ──
  if (occ) {
    for (const [x, len] of [[-34, 14], [-14, 10], [14, 10], [34, 14]]) O.barricade(E, x, -6.3, len, { lampParent: D });
    O.barricade(E, -21.2, 3.4, 4, { ry: Math.PI / 2, lampParent: D }); O.barricade(E, 21.2, 3.4, 4, { ry: Math.PI / 2, lampParent: D });   // 양 끝 길 막음
    O.screen(D, 4.2, 2.1, 24.5, 13.5, 5.06, 1);      // 지하철 빌딩 앞 큰 경고 화면(연출 카메라용)
    O.screen(D, 3.4, 1.7, -24.5, 10.6, 5.06, 0);
    O.screen(D, 4.4, 2.2, 21.36, 9.2, 0, 1, { ry: -Math.PI / 2 }); O.screen(D, 4.4, 2.2, -21.36, 9.2, 0, 0, { ry: Math.PI / 2 });   // 양 끝 빌딩 안쪽 면(전투 카메라에 보임)
    O.barricade(E, 0, -6.3, 6, { lampParent: D });
    O.screen(D, 2.6, 1.3, -.5, 8.6, -6.4, 3);         // 한옥 위 보수 문양
    for (const [x, y, z] of [[-9, 11.5, -7.5], [11, 12.5, -8.5], [30, 14, -9]]) O.drone(D, x, y, z);
    for (const x of [-30, -15, 15, 30]) K.glow(D, x, 7.6, -3.7, 2.4, 1.6, MEND.cold, .35);
  }
  if (ST === 'boss') { O.nameScreen(D, 6, 1.86, 13, 12.2, -10.2 + 2.2, opt.bossName || '어둑시니'); O.projector(E, D, 14, -6.0, 14); }
  if (lib) {
    for (const [a, b] of [[-44, -30], [-28, -16], [-14, -6], [6, 16], [18, 30], [32, 44]]) O.stringLights(D, a, b, 3.9, -8.35, { sag: .5 });
    for (const x of [-30, -15, 15, 30]) O.banner(D, x + .25, 4.3, -5.45, .9, 2.4);
    K.sign(E, '다시 문 엽니다', '#f0e8d8', '#2a3a2a', 2.6, .5, -24.5 + 3.05, 1.6, 2, { w: 160, h: 32, glow: 0, border: false, ry: Math.PI / 2 });
  }

  // ── 엄폐물 ──
  const rub = [toon(0x8a8070), toon(0x6a6458), toon(0x4a4a4e), toon(0x9a8a78)];
  const builders = {
    shop2f(g, c, st, rr) { const [w, H2, d] = c.size, wallC = c.id === 'shopL' ? 0x8e8270 : 0x7e6e60, wall = toon(wallC), wallDk = toon(K.shade(wallC, .65).getHex()), dark = toon(0x1e242a);
      const label = c.name.match(/\((.+)\)/)?.[1] || '상가', glass = basic(night ? 0xf0d8a8 : 0x4a6a80), sbg = c.id === 'shopL' ? '#0f3a4a' : '#4a1a22';
      K.blob(g, 0, .3, w * 1.3, d + 2.4, .55);
      if (st === 3) { K.rubble(g, { w: w * 1.05, d: d * 1.6, h: 1.0, n: 34, mats: rub, rr, rebar: 7, size: 1.1 }); K.sign(g, label, sbg, '#8a9aa8', w * .7, .9, .6, .8, d / 2 + .6, { w: 128, h: 32, glow: 0, rx: -1.1 }); K.decal(g, 'scorch', 0, .6, w * 1.2, 3); return; }
      const h = st === 2 ? H2 * layout.stages.halfHeight : H2, f1 = 3.4;
      box(g, w, f1, d, 0, 0, 0, wallDk);                                                                                    // 1층
      if (occ && st === 0) O.seal(g, w * .82, 2.5, -.2, .15, d / 2 + .01); else box(g, w * .82, 2.5, .05, -.2, .15, d / 2 + .01, st >= 1 ? dark : glass);
      if (st >= 1) K.cracks(g, -.2, 1.4, d / 2 + .04, w * .7, 2.2);
      box(g, .9, 2.4, .05, w / 2 - .7, .15, d / 2 + .02, toon(0x3a4a5a));                                                   // 문
      if (st === 0) { K.sign(g, label, occ ? '#1a1c20' : sbg, occ ? '#4a4a52' : '#f4f0e8', w * .9, .8, 0, (2.7) + (.8) / 2, (d / 2 + .08) + (.14) / 2 + .01, { w: 128, h: 32, glow: SGL(night ? 10 : 3) }); if (night && !occ) K.glow(g, 0, 3.1, d / 2 + .4, w * 1.2, 2.2, 0xffe8c0, .3);
        box(g, w * .95, .07, 1.2, 0, 2.3, d / 2 + .55, toon(c.id === 'shopL' ? 0x2a7a8a : 0xa04a3a), { rx: .35 }); }
      if (st === 1) { K.sign(g, label, sbg, '#8a9aa8', w * .9, .8, .4, (2.55) + (.8) / 2, (d / 2 + .1) + (.14) / 2 + .01, { w: 128, h: 32, glow: 0, rz: -.16 }); box(g, w * .5, .07, 1, -1.4, 1.9, d / 2 + .5, toon(c.id === 'shopL' ? 0x2a7a8a : 0xa04a3a), { rx: .9 }); }
      if (st < 2) { // 2층: 창·난간·옥상
        K.mbox(g, w, H2 - f1, d, 0, f1, 0, K.facadeMat({ wall: wallC, bays: 3, floors: 1, lit: st ? 0 : LIT, seed: c.id.length + 50, ac: .5, groundDark: false }), w, H2 - f1, { noBack: true });
        box(g, w + .1, .35, d + .1, 0, H2, 0, toon(K.shade(wallC, .8).getHex())); box(g, 1.1, .8, .8, w * .28, H2 + .35, -.2, toon(0xb8bcc0)); cyl(g, .5, .5, 1, -w * .3, H2 + .35, -.3, toon(0x4a7aa8), 10);
        if (st === 1) { K.cracks(g, w * .25, 5, d / 2 + .04, 2, 2.4); box(g, 1.2, .9, .3, -w / 2 + .5, H2 - .6, d / 2 - .1, dark); K.rubble(g, { w: w, d: .8, h: .3, n: 8, mats: rub, rr, z: d / 2 + .7, size: .5 }); }
      } else { // 반파: 2층이 무너져 들쭉날쭉한 벽 + 기운 바닥판 + 철근 + 앞에 잔해
        for (let i = 0; i < 7; i++) { const ww = w / 7, hh = (h - f1) * (.3 + rr() * .9); box(g, ww * 1.02, Math.max(.2, hh), d * .9, -w / 2 + ww / 2 + i * ww, f1, -.1, wall); }
        box(g, w * .6, .25, d * 1.1, -.8, h - .2, .2, toon(0x8a8478), { rz: .22, rx: .1 });
        for (let i = 0; i < 7; i++) box(g, .05, 1.1, .05, (rr() - .5) * w * .9, h - .2, (rr() - .5) * d * .6, toon(0x6a3a2a), { rz: (rr() - .5) * .9, rx: (rr() - .5) * .7 });
        K.rubble(g, { w: w * 1.2, d: 1.6, h: .9, n: 20, mats: rub, rr, z: d / 2 + 1, size: .8 });
      }
    },
    busStop(g, c, st, rr) { const stl = toon(0x4a5866), gl = basic(0x5a8090, { transparent: true, opacity: .55 }), ad = basic(night ? 0xdff2ff : 0xb8d4e0);
      K.blob(g, 0, 0, 4, 2, .45);
      if (st === 3) { for (let i = 0; i < 10; i++) box(g, .4 + rr(), .06 + rr() * .1, .3 + rr() * .5, (rr() - .5) * 3.4, 0, (rr() - .5) * 1.2, i % 2 ? stl : toon(0x8aa4b0), { ry: rr() * 3 }); box(g, 3, .08, 1.1, .3, .1, 0, toon(0x2c3742), { rz: .1 }); return; }
      const h = st === 2 ? c.size[1] * .62 : c.size[1];
      for (const x of [-1.5, 1.5]) box(g, .1, h, .1, x, 0, -.35, stl);
      box(g, 3.1, h - .35, .05, 0, .2, -.42, st ? toon(0x2a3a44) : gl);
      box(g, 3.3, .1, 1.3, 0, h, -.05, toon(0x2c3742)); box(g, 3.3, .05, .06, 0, h + .02, .6, basic(0x7fe8ff));
      box(g, 2.2, .1, .4, 0, .45, -.2, toon(0x6a5a4a)); box(g, .08, .45, .3, -1, 0, -.2, stl); box(g, .08, .45, .3, 1, 0, -.2, stl);
      if (st < 2) { box(g, .9, 1.6, .08, 1.0, .35, -.36, ad); if (night) K.glow(g, 1, 1.2, -.2, 1.6, 2.2, 0xcfe8ff, .4); }
      box(g, .07, 2.8, .07, -1.75, 0, .5, stl); K.sign(g, '정류장', '#1a5a4a', '#ffffff', .5, .35, -1.75, (2.5) + (.35) / 2, (.52) + (.04) / 2 + .01, { w: 64, h: 32, glow: 0 });
      if (st === 1) { K.cracks(g, -.6, 1.2, -.38, 1.4, 1.4); box(g, .8, .04, .5, .4, 0, .4, gl, { ry: .5 }); }
      if (st === 2) for (let i = 0; i < 5; i++) box(g, .4 + rr() * .6, .04, .3, (rr() - .5) * 3, 0, .4 + rr() * .6, toon(0x8aa4b0), { ry: rr() * 3 });
    },
    lpgRack(g, c, st, rr) { K.blob(g, 0, 0, 2.6, 1.2, .45);
      if (st >= 2) { K.decal(g, 'scorch', 0, 0, 4.4, 3); if (st === 2) cyl(g, .18, .18, 1.2, .3, .18, .3, toon(0x6a7a88), 8, { rz: Math.PI / 2, ry: .6 }); return; }
      for (let i = 0; i < 4; i++) { if (st === 1 && i === 3) continue; cyl(g, .18, .18, 1.1, -.63 + i * .42, .1, 0, toon(0x8a9aa8), 10); cyl(g, .07, .07, .15, -.63 + i * .42, 1.2, 0, toon(0x3a4048), 6); }
      box(g, 1.95, .1, .65, 0, 0, 0, toon(0x3a4652)); box(g, 1.95, .05, .05, 0, .8, .3, toon(0xc8a030)); K.sign(g, 'LPG 위험', '#c8a030', '#1a1a1a', .5, .35, 0, (.5) + (.35) / 2, (.33) + (.02) / 2 + .01, { w: 64, h: 32, glow: 0, border: false });
    },
    car(g, c, st, rr) { const col = c.id === 'carL' ? 0x8a2a2a : 0x2a4a6a, body = toon(col), win = basic(night ? 0x2a3440 : 0x5a7488), tire = toon(0x15171a);
      K.blob(g, 0, 0, 5, 2.4, .5);
      if (st === 3) { box(g, 4, .55, 1.7, 0, .1, 0, toon(0x2a2a2e), { rz: .05 }); box(g, 2, .2, 1.5, -.2, .65, 0, toon(0x1a1a1e)); K.decal(g, 'scorch', 0, 0, 5, 3); return; }
      box(g, 4.2, .7, 1.8, 0, .3, 0, body); box(g, 4.1, .1, 1.82, 0, .62, 0, toon(K.shade(col, 1.25).getHex()));
      const cabH = st === 2 ? .3 : .6; box(g, 2.3, cabH, 1.6, -.2, 1.0, 0, body); box(g, 2.32, cabH * .75, 1.62, -.2, 1.02, 0, win);
      for (const x of [-1.35, 1.35]) for (const z of [-.85, .85]) cyl(g, .36, .36, .25, x, .36, z, tire, 12, { rx: Math.PI / 2 });
      box(g, .05, .16, .4, 2.11, .55, .55, basic(0xfff2d0)); box(g, .05, .16, .4, 2.11, .55, -.55, basic(0xfff2d0)); box(g, .05, .14, .4, -2.11, .55, .55, basic(0xff3a2a)); box(g, .05, .14, .4, -2.11, .55, -.55, basic(0xff3a2a));
      if (st >= 1) K.cracks(g, .2, .9, .91, 1.6, .8);
    }
  };
  // 게임 판정(battle-sim)과 같은 내구도: 건물 300
  const covers = K.makeCovers(groups.covers, layout, builders, seed);
  for (const id in covers) { const c = covers[id].def; if (c.id === 'carL') covers[id].group.rotation.y = .2; if (c.id === 'carR') covers[id].group.rotation.y = -.15; }
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);

  // ── 먼 배경: 실제 고도 + 임의 도시 (전투 판정과 무관) ──
  let backdropInfo = null;
  if (opt.backdrop !== false && (opt.demUrl || opt.dem)) {
    const dem = opt.dem || await (await fetch(opt.demUrl)).json();
    backdropInfo = K.backdrop(groups.backdrop, dem, { ...layout.backdrop, cityTint: occ ? 0x34323a : night ? 0x6a7088 : 0x5e5866 }, { cityCount: opt.cityCount });
  }
  for (const l of props.lamps) E.remove(l.group);
  K.mergeStatic(G); K.mergeStatic(E); K.mergeStatic(D);
  for (const l of props.lamps) E.add(l.group);
  const env = night
    ? { background: 0x0d1a30, fog: { color: 0x101c30, near: 70, far: 260, backdropFar: 9000 }, lighting: { key: { c: 0xa8c0ff, i: 1.6, dir: [-4, 12, 8] }, fill: { c: 0xffa040, i: 1.1, dir: [4, 6, -8] }, amb: { c: 0x2e3e60, i: .85 } } }
    : occ ? { background: 0x545066, fog: { color: 0x6a6472, near: 70, far: 260, backdropFar: 9000 }, lighting: { key: { c: 0xe0c8b8, i: 2.1, dir: [-10, 6, 6] }, fill: { c: 0xff9a50, i: .9, dir: [6, 5, -8] }, amb: { c: 0x5a6078, i: .8 } } }
    : { background: 0x6a5a8a, fog: { color: 0x8a7088, near: 70, far: 260, backdropFar: 9000 }, lighting: { key: { c: 0xffb878, i: 2.3, dir: [-10, 6, 6] }, fill: { c: 0x8a8aff, i: 1.0, dir: [6, 5, -8] }, amb: { c: 0x6a6a90, i: .8 } } };
  return { root, groups, covers, props, env, layout, option: OPT, state: ST, backdropInfo, tick: dt => sky.tick(dt), setQuality: q => { groups.backdrop.visible = q !== '낮음'; groups.detail.visible = q !== '낮음'; }, applyEnv: (scene, lights, S = 1) => K.applyEnv(env, scene, lights, S) };
}
