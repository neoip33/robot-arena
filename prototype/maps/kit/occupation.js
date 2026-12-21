// 점령·해방 꾸밈 도구 (회수전 세계관). 모든 맵 묶음이 같이 씀. 단위 m.
// 점령: 관리 AI "보수(MEND)"가 사람을 치우고 잠근 도시. 무채색 바리케이드, 주황 경고 화면, 봉인 셔터, 감시 드론, 차가운 흰 가로등.
// 해방: 저항군이 되찾은 도시. 동네 간판이 다시 켜지고, 따뜻한 줄전구, 옥색 저항군 깃발.
// 문양은 새로 그린 것(육각형 안의 수평 막대 둘 = 보수, 둥근 옥 고리 = 저항군). 기존 작품의 문양을 본뜨지 않음.
// 사용: const O = makeOccupation(THREE, K);  O.screen(D, 4, 2, x, y, z, 0);  O.barricade(E, x, z, 10);
export const MEND = { orange: 0xff8a1a, orangeDim: 0x8a4a12, gray: 0x8a8e94, grayDk: 0x4a4e54, cold: 0xdfe8ff };
export const JADE = 0x3ac7a0;

export function makeOccupation(THREE, K, fontName) {
  const { toon, basic, box, cyl, canvasTex, glow } = K, font = fontName || "sans-serif";
  const emblem = (g, cx, cy, r, col) => {   // 보수 문양: 육각형 + 수평 막대 둘 + 점
    g.save(); g.strokeStyle = col; g.lineWidth = r * .16; g.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.stroke();
    g.fillStyle = col; g.fillRect(cx - r * .5, cy - r * .32, r, r * .16); g.fillRect(cx - r * .5, cy + r * .12, r, r * .16); g.beginPath(); g.arc(cx + r * .62, cy - r * .62, r * .1, 0, 7); g.fill(); g.restore(); };
  const ring = (g, cx, cy, r, col) => { g.save(); g.strokeStyle = col; g.lineWidth = r * .22; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); g.fillStyle = col; g.fillRect(cx - r * .09, cy - r * 1.35, r * .18, r * .7); g.restore(); };

  // 경고 화면 묶음(512x512 한 장에 4가지): 0 정돈 구역 / 1 출입 통제 / 2 사람 없음 확인 / 3 보수 문양만
  const SCREENS = [['정돈 구역', 'MEND · 관리 구역'], ['출입 통제', '허가 없는 사람은 정돈 구역으로'], ['사람 없음', '구역 점검 완료'], ['', '']];
  const scrTex = canvasTex(512, 512, g => {
    SCREENS.forEach(([t, s], i) => { const y = i * 128; g.fillStyle = '#140a03'; g.fillRect(0, y, 512, 128);
      g.save(); g.beginPath(); g.rect(0, y, 512, 128); g.clip(); g.fillStyle = '#ff8a1a'; for (let k = -2; k < 30; k++) { g.beginPath(); g.moveTo(k * 22, y); g.lineTo(k * 22 + 11, y); g.lineTo(k * 22 - 1, y + 10); g.lineTo(k * 22 - 12, y + 10); g.fill(); g.beginPath(); g.moveTo(k * 22, y + 118); g.lineTo(k * 22 + 11, y + 118); g.lineTo(k * 22 - 1, y + 128); g.lineTo(k * 22 - 12, y + 128); g.fill(); } g.restore();
      for (let k = 0; k < 128; k += 3) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y + k, 512, 1); }
      g.shadowColor = '#ff8a1a'; g.shadowBlur = 10;
      if (t) { emblem(g, 66, y + 64, 34, '#ff9a2a'); g.fillStyle = '#ffb04a'; g.textBaseline = 'middle'; g.font = `bold 50px ${font}`; g.fillText(t, 124, y + 54); g.font = `bold 20px ${font}`; g.fillStyle = '#d07a2a'; g.fillText(s, 126, y + 94); }
      else emblem(g, 256, y + 64, 46, '#ff9a2a'); g.shadowBlur = 0; });
  }, { linear: true });
  const scrMat = new THREE.MeshBasicMaterial({ map: scrTex });
  const PL = new THREE.PlaneGeometry(1, 1);
  const screenGeo = i => { const g = PL.clone(), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k), 1 - (i + 1 - uv.getY(k)) * .25); return g; };
  const SG = [0, 1, 2, 3].map(screenGeo);
  // 경고 화면(틀 + 화면 + 주황 번짐). ry 로 방향
  const screen = (parent, w, h, x, y, z, kind = 0, o = {}) => {
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = o.ry || 0; parent.add(grp);
    box(grp, w + .3, h + .3, .25, 0, -h / 2 - .15, -.14, toon(0x1e2126));
    const m = new THREE.Mesh(SG[kind % 4], scrMat); m.scale.set(w, h, 1); m.position.z = .001; grp.add(m);
    if (o.glow !== false) glow(grp, 0, 0, .3, w * 1.5, h * 2, MEND.orange, o.glowA ?? .16);
    return grp; };

  // 보수 바리케이드: 회색 조립식 방벽(2m 단위) + 주황 반사띠 + 두 칸마다 작업등
  const barricade = (parent, x, z, len, o = {}) => { const n = Math.max(1, Math.round(len / 2)), ry = o.ry || 0, c = Math.cos(ry), s = Math.sin(ry), lamps = o.lamps !== false, lampParent = o.lampParent || parent;
    for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * 2.05, px = x + t * c, pz = z - t * s;
      box(parent, 1.95, 1.05, .55, px, 0, pz, toon(MEND.gray), { ry }); box(parent, 1.95, .18, .7, px, 0, pz, toon(MEND.grayDk), { ry }); box(parent, 1.7, .12, .02, px + .28 * s, .72, pz + .28 * c, basic(MEND.orange), { ry });
      if (lamps && i % 2 === 0) { box(parent, .14, .14, .14, px, 1.05, pz, basic(0xffa040)); glow(lampParent, px + .3 * s, 1.15, pz + .3 * c, .9, .9, MEND.orange, .45); } } };

  // 봉인: 내린 셔터 + 주황 X 테이프 + 보수 딱지
  const seal = (parent, w, h, x, y, z, o = {}) => { const ry = o.ry || 0;
    box(parent, w, h, .06, x, y, z, toon(0x5a6068), { ry }); for (let k = 0; k < Math.floor(h / .3); k++) box(parent, w, .035, .03, x, y + .15 + k * .3, z + .04, toon(0x3e444c), { ry });
    const L = Math.hypot(w, h) * .92, a = Math.atan2(h, w); for (const sg of [1, -1]) { const m = box(parent, L, .14, .02, x, y + h / 2 - .07, z + .08, basic(MEND.orange)); m.rotation.z = sg * a; }
    box(parent, .5, .5, .02, x, y + h / 2 - .25, z + .1, basic(0x1a0e04)); };

  // 감시 드론: 작은 몸통 + 주황 눈 + 아래 훑는 빛
  const drone = (parent, x, y, z, o = {}) => { box(parent, 1.1, .3, .7, x, y, z, toon(0x5a5e66)); for (const dx of [-.7, .7]) box(parent, .5, .05, .5, x + dx, y + .3, z, toon(0x2a2e34));
    box(parent, .3, .12, .05, x, y + .05, z + .36, basic(MEND.orange)); glow(parent, x, y + .1, z + .5, 1.4, 1, MEND.orange, .5); if (o.beam !== false) K.beam(parent, x, y, z, .15, 1.6, y, MEND.orange); };

  // 해방: 따뜻한 줄전구(x0→x1, 처짐 sag)
  const stringLights = (parent, x0, x1, y, z, o = {}) => { const n = Math.max(3, Math.round((x1 - x0) / (o.step ?? 1.4))), sag = o.sag ?? .9, cols = o.colors || [0xffd27a, 0xffb85a, 0xfff0c0];
    for (let i = 0; i <= n; i++) { const a = i / n, px = x0 + (x1 - x0) * a, py = y - sag * 4 * a * (1 - a); box(parent, .12, .12, .12, px, py - .06, z, basic(cols[i % cols.length])); glow(parent, px, py, z + .1, .7, .7, cols[i % cols.length], .35); }
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, xa = x0 + (x1 - x0) * a, xb = x0 + (x1 - x0) * b, ya = y - sag * 4 * a * (1 - a), yb = y - sag * 4 * b * (1 - b); const m = box(parent, Math.hypot(xb - xa, yb - ya), .03, .03, (xa + xb) / 2, (ya + yb) / 2 - .015, z, toon(0x15171a)); m.rotation.z = Math.atan2(yb - ya, xb - xa); } };

  // 저항군 깃발(옥색 천 + 옥 고리 문양). 세로 현수막
  const bannerTex = canvasTex(64, 160, g => { g.fillStyle = '#16302a'; g.fillRect(0, 0, 64, 160); g.fillStyle = '#3ac7a0'; g.fillRect(0, 0, 64, 12); g.fillRect(0, 148, 64, 12); ring(g, 32, 84, 16, '#7ff0cf'); g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < 160; y += 4) g.fillRect(0, y, 64, 1); }, { linear: true });
  const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide });
  const banner = (parent, x, y, z, w = 1.2, h = 3, o = {}) => { const m = new THREE.Mesh(PL, bannerMat); m.scale.set(w, h, 1); m.position.set(x, y + h / 2, z); m.rotation.y = o.ry || 0; m.rotation.z = o.rz || 0; parent.add(m); box(parent, w + .2, .06, .06, x, y + h, z - .02, toon(0x3a3e44), { ry: o.ry || 0 }); return m; };

  // 맵마다 자리만 적어 주면 상태에 맞게 꾸밈. sp = { screens:[[x,y,z,w,h,kind,ry]], barricades:[[x,z,len,ry]], drones:[[x,y,z]], lights:[[x0,x1,y,z]], banners:[[x,y,z,ry]] }
  // 보스 무대: 보수가 옛이야기를 "출입 금지 표지판"으로 흉내 낸 설정(STORY). 이름 화면 + 보스 등 뒤 혼령 투영기
  const nameScreen = (parent, w, h, x, y, z, title, o = {}) => { const t = canvasTex(512, 160, g => { g.fillStyle = '#140a03'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#ff8a1a'; g.lineWidth = 4; g.strokeRect(6, 6, 500, 148);
      g.shadowColor = '#ff8a1a'; g.shadowBlur = 12; emblem(g, 70, 80, 40, '#ff9a2a'); g.fillStyle = '#d07a2a'; g.font = `bold 26px ${font}`; g.textBaseline = 'middle'; g.fillText('출입 금지 · 옛이야기 경고', 130, 46); g.fillStyle = '#ffb04a'; g.font = `bold 64px ${font}`; g.fillText(title, 128, 108); }, { linear: true });
    const grp = new THREE.Group(); grp.position.set(x, y, z); grp.rotation.y = o.ry || 0; parent.add(grp); box(grp, w + .3, h + .3, .25, 0, -h / 2 - .15, -.14, toon(0x1e2126));
    const m = new THREE.Mesh(PL, new THREE.MeshBasicMaterial({ map: t })); m.scale.set(w, h, 1); m.position.z = .001; grp.add(m); glow(grp, 0, 0, .3, w * 1.5, h * 2, MEND.orange, .2); return grp; };
  const projector = (E, D, x, z, H = 14) => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; box(E, .5, .35, .5, x + Math.cos(a) * 2.2, 0, z + Math.sin(a) * 1.2, toon(0x3a3e44)); box(D, .3, .06, .3, x + Math.cos(a) * 2.2, .35, z + Math.sin(a) * 1.2, basic(MEND.orange)); }
    K.pool(D, x, z, 6, 3.4, MEND.orange, .35); K.beam(D, x, H, z, 1.9, 2.3, H, MEND.orange); };
  const dress = (E, D, state, sp) => {
    if (state === 'boss') { dress(E, D, 'occupied', sp); const b = sp.boss || {}; if (b.name) nameScreen(D, b.w ?? 6, (b.w ?? 6) * .31, b.x ?? 0, b.y ?? 12, b.z ?? -8, b.name, { ry: b.ry }); if (b.proj) projector(E, D, b.proj[0], b.proj[1], b.proj[2]); return; }
    if (state === 'occupied') { for (const [x, y, z, w, h, k, ry] of sp.screens || []) screen(D, w, h, x, y, z, k, { ry }); for (const [x, z, len, ry] of sp.barricades || []) barricade(E, x, z, len, { ry, lampParent: D }); for (const [x, y, z] of sp.drones || []) drone(D, x, y, z); }
    if (state === 'liberated') { for (const [a, b, y, z] of sp.lights || []) stringLights(D, a, b, y, z, { sag: .5 }); for (const [x, y, z, ry] of sp.banners || []) banner(D, x, y, z, .9, 2.4, { ry }); } };
  // 점령 때 빛: 따뜻한 해 대신 바랜 흰빛 + 경고 화면의 주황 반사, 안개는 회색으로
  const envFor = (env, state) => { if (state !== 'occupied' && state !== 'boss') return env; const c = new THREE.Color(), mix = (a, b, t) => c.set(a).lerp(new THREE.Color(b), t).getHex();
    const L = env.lighting; return { ...env, background: mix(env.background, 0x4a4a54, .45), fog: { ...env.fog, color: mix(env.fog.color, 0x5a5a64, .45) },
      lighting: { key: { ...L.key, c: mix(L.key.c, 0xe0d8d0, .6), i: L.key.i * .9 }, fill: { ...L.fill, c: mix(L.fill.c, MEND.orange, .5) }, amb: { ...L.amb, c: mix(L.amb.c, 0x50586a, .4) } } }; };
  return { screen, barricade, seal, drone, stringLights, banner, emblem, ring, scrMat, bannerMat, dress, envFor, nameScreen, projector };
}
