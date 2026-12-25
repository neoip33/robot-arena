/* 시험장 둘러보기의 카메라와 기체를 이야기 장면이 쥐게 함(브라우저 안). 장면 목록은 shots.js */
(() => {
  const L = LAB.look, orig = L.cam, stand = RA.stand3, M = window.MECH = {}, keys = ['bi', 'quad', 'track', 'boss']; let n = 0, base0 = null, win = null;
  RA.stand3 = (R, S) => { if (R.__k) return; R.__k = keys[n++] || 'x' + n; M[R.__k] = { R, S }; R.mirror.traverse(q => { if (q.userData && q.userData.xray && q.material) q.material.visible = false; }); };
  /* 전장과 기체의 빛을 한꺼번에 줄이고 키움(번개, 어둠) */
  const lights = (b, k) => { if (!base0) { base0 = []; b.scene.traverse(o => { if (o.isLight && !o.isPointLight) base0.push([o, o.intensity]); }); } for (const [o, i] of base0) o.intensity = i * k; };
  /* 창 불빛: p 0(다 꺼짐)~1(다 켜짐). 건물마다 먼저 켜지는 때가 다르고, 같은 건물 안에서도 조금씩 어긋남 */
  const windows = (b, p) => {
    if (!win) { win = []; b.scene.traverse(o => { if (o.name === 'windows') { const c = o.geometry.attributes.color, q = o.geometry.attributes.position, w = { c, c0: c.array.slice(), at: [], last: -1 }; for (let i = 0; i < q.count; i += 4) { const x = q.getX(i), z = q.getZ(i), y = q.getY(i), h = v => { const s = Math.sin(v) * 43758.5453; return s - Math.floor(s); }, far = Math.min(1, Math.hypot(x, z + 10) / 330); w.at.push((1 - far) * .5 + h(Math.round(x / 34) * 12.9 + Math.round(z / 34) * 78.2) * .3 + h(x * 3.1 + y * 7.7 + z * 1.3) * .2); } win.push(w); } }); if (!win.length) throw new Error('창 불빛 묶음을 못 찾음'); }
    for (const w of win) { if (w.last === p) continue; w.last = p; const a = w.c.array, S = w.c.itemSize; for (let i = 0; i < w.at.length; i++) { const k = w.at[i] < p || p >= 1 ? 1 : 0; for (let j = i * 4 * S; j < (i + 1) * 4 * S; j++) a[j] = w.c0[j] * k; } w.c.needsUpdate = true; } };
  /* 기체를 검은 윤곽으로. k 0(검정)~1(원래). 도색이 셰이더 안에 있어 마지막 색에 곱함 */
  const ink = (m, k) => {
    if (!m.ink) { m.ink = { value: 1 }; const seen = new Set(), dim = q => { if (!q || seen.has(q) || !q.isMaterial) return; seen.add(q); const was = q.onBeforeCompile, key = q.customProgramCacheKey ? q.customProgramCacheKey.bind(q) : () => ''; q.onBeforeCompile = (sh, r) => { if (was) was.call(q, sh, r); sh.uniforms.uInk = m.ink; const f = sh.fragmentShader, e = f.lastIndexOf('}'); sh.fragmentShader = 'uniform float uInk;\n' + f.slice(0, e) + ' gl_FragColor.rgb *= uInk; }'; }; q.customProgramCacheKey = () => key() + '|ink'; q.needsUpdate = true; };
      const own = new Set(); m.R.mirror.traverse(o => own.add(o)); for (const o of own) [].concat(o.material || []).forEach(q => dim(q)); for (const b of m.R.bat || []) for (const o of [b, b.mesh, b.im, b.m]) if (o && o.material) [].concat(o.material).forEach(q => dim(q)); }
    m.ink.value = k; };
  Object.assign(window, { lights, windows, ink });
  const o = window.STAGE = { shot: null, t: 0, err: '' }, V = RA.B3.cam.position.constructor, cv = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 }), g = cv.getContext('2d');
  L.cam = (b, ov, dt) => {
    const k = RA.SC3, s = o.shot, base = orig(b, ov, dt); if (!s) return base;
    try {
      const want = {}; for (const m of s.mechs || []) want[m[0]] = m;
      for (const id in M) { const m = M[id], w = want[id]; m.R.mirror.visible = m.R.shadow.visible = !!w; if (!w) continue; if (o.t0) { const C = RA.SIM.C; m.S.x = w[1] + C.arena / 2; m.S.y = w[2] + C.depth / 2; m.S.hL = m.S.hT = w[3]; m.S.moving = false; m.R.eyeK = w[4] ?? 1; } if (m.R.teamRing) m.R.teamRing.visible = false; }
      if (s.tick) s.tick(o.t, M, dt); for (const id in want) if (M[id]) stand(M[id].R, M[id].S, o.t, dt); if (s.after) s.after(o.t, M, k);
      o.t0 = 0; const c = s.at(o.t); b.cam.fov = c.fov; b.cam.updateProjectionMatrix(); b.map.setBlock({ x: 0, y: 999, z: 999 }, [], 9); lights(b, s.light ? s.light(o.t) : 1); if (s.world) s.world(o.t, b, k);
      return { pos: new V(...c.p).multiplyScalar(k), look: new V(...c.l).multiplyScalar(k), look3: true, free: true };
    } catch (e) { o.err = e.stack; return base; }
  };
  o.play = n => { o.shot = SHOTS[n]; o.t = 0; o.t0 = 1; o.err = ''; };
  o.step = ms => { __vc.step(ms); o.t += ms / 1000; return o.err; };
  /* 전장 자리(m)가 화면 어디인지 */
  o.at = (x, y, z) => { const c = RA.B3.cam, v = new V(x, y, z).multiplyScalar(RA.SC3).project(c); return [(v.x + 1) * 640, (1 - v.y) * 360]; };
  o.grab = q => { g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(document.getElementById('b3cv'), 0, 0, 1280, 720); if (o.shot.over) o.shot.over(g, o.t, M); return cv.toDataURL('image/jpeg', q || .93); };
  L.set(true);
})();
