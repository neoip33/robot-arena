/* 격납고 시험 사격과 탄종 색(2탄, 2026-12-23 윤호 지시문). 화면 전용이라 승패 계산과 무관.
     const F = garageFire({ T, sc, cam, snd, feel, lite });
     F.fire(R, list);        // list = [{ fam, ammo }] 무기 순서대로. 총은 한 번 쏘고, 철퇴는 내려치고, 방패는 앞으로 1초 펼침
     F.tint(R, list, i);     // 포구 끝 불빛을 탄종 색으로. i = 방금 바꾼 무기(한 번 크게 번쩍)
     F.tick(dt, R);          // 그리기 직전마다
   발사 효과 묶음은 단추를 처음 누를 때 만듦(출격 준비와 겹치지 않게). 셰이더는 garage-feel.js가 쓰는 두 가지를 그대로 씀 */
export const AMMO_COL = { 철갑탄: 0x4fdcff, 고폭탄: 0xff8a24, 초경심탄: 0xd8ecff, 지연작약탄: 0xff5030, 용해부식액: 0x4dffa0, 이중관통탄두: 0x4fdcff, 전기: 0xb07bff, 부식: 0x9dff3a, 추진: 0xffb84a };
/** 화학·미사일의 '철갑탄'은 기본 탄이라는 뜻 */
export const ammoCol = (fam, a = '철갑탄') => AMMO_COL[a === '철갑탄' ? fam === '화학' ? '부식' : fam === '미사일' ? '추진' : a : a] || AMMO_COL.철갑탄;
export const cssCol = c => '#' + c.toString(16).padStart(6, '0');

export function garageFire({ T, sc, cam, snd, feel, lite }) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), X1 = V(1), q = new T.Quaternion(), M = new T.Matrix4(), t1 = V(), t2 = V(), s3 = V();
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.22, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const plane = new T.PlaneGeometry(1, 1), card = add => { const m = new T.Mesh(plane, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending })); m.visible = false; m.renderOrder = 9; m.layers.enableAll(); sc.add(m); return m; };
  const muz = g => { const p = g.br.localToWorld(V(0, 0, .8)), d = g.br.localToWorld(V(0, 0, 1.8)).sub(p).normalize(); return { p, d }; };

  // ── 포구 끝 불빛: 평소엔 은은하게, 탄종을 바꾸면 한 번 크게 ──
  const LAMP = [0, 1, 2, 3].map(() => card(true)); let lamps = [], lampR = null;
  function tint(R, list, i = -1) { lampR = R; lamps = list.map((w, n) => ({ ...w, c: ammoCol(w.fam, w.ammo), t: n === i ? 0 : lamps[n] && lamps[n].t || 9 })); if (i >= 0) { snd('asm.lever', { rate: 1.25 }); snd('asm.bolt', { rate: 1.45, vol: .7, delay: .09 }); } }
  function tickLamp(dt, R) {
    LAMP.forEach((m, n) => { const L = lamps[n], g = R && R.guns[n]; if (!L || !g || !g.g.visible || L.fam === '방패' || L.fam === '근접' || R !== lampR) { m.visible = false; return; }
      L.t += dt; const u = Math.max(0, 1 - L.t / .55), z = muz(g); m.visible = true; m.position.copy(z.p).addScaledVector(z.d, .06); m.quaternion.copy(cam.quaternion); m.material.color.setHex(L.c); m.material.opacity = .6 + u * .4; m.scale.setScalar(.34 + u * u * 1.1); });
  }

  // ── 발사 효과 묶음(처음 쏠 때 만듦) ──
  let K = null; const CAP = 60;
  function kit() {
    if (K) return K; const geo = new T.BoxGeometry(1, 1, 1), inst = (c, add) => { const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, toneMapped: false, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending }), CAP); m.count = 0; m.frustumCulled = false; m.layers.enableAll(); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, new T.Color(1, 1, 1)); sc.add(m); return { m, L: [] }; };
    K = { hot: inst(0xffffff, true), cas: inst(0xd9a441, false), puff: Array.from({ length: lite() ? 6 : 14 }, () => ({ m: card(false), t: 9, life: 1, p: V(), v: V(), s: 1 })), flash: Array.from({ length: 5 }, () => ({ m: card(true), t: 9, life: 1, s: 1 })), n: 0, f: 0 };
    return K;
  }
  const streak = (p, v, life, len, w, c) => { const L = K.hot.L; if (L.length >= CAP) L.shift(); L.push({ p: p.clone(), v, t: 0, life, len, w, c: new T.Color(c), g: 0 }); return L[L.length - 1]; };
  const flash = (p, s, c, life = .09) => { const f = K.flash[K.f++ % K.flash.length]; f.m.position.copy(p); f.m.material.color.setHex(c); f.s = s; f.t = 0; f.life = life; };
  const puff = (p, v, s, c = 0x8f9aa6, life = .9) => { const f = K.puff[K.n++ % K.puff.length]; f.p.copy(p); f.v.copy(v); f.s = s; f.t = 0; f.life = life; f.m.material.color.setHex(c); };
  const rn = r => (Math.random() - .5) * 2 * r;
  /** 포구에서 앞으로 갈라지는 불줄기 */
  function burst(z, n, sp, w, c) { for (let i = 0; i < n; i++) streak(z.p, z.d.clone().multiplyScalar(sp * (.5 + Math.random())).add(V(rn(sp * .3), rn(sp * .3), rn(sp * .3))), .07 + Math.random() * .08, .5, w, i % 3 ? c : 0xfff2d0); }
  function casing(z, big) { const side = V(-z.d.z, 0, z.d.x).normalize(); if (side.dot(t1.subVectors(cam.position, z.p)) < 0) side.negate(); if (K.cas.L.length > 30) K.cas.L.shift(); K.cas.L.push({ p: z.p.clone().addScaledVector(z.d, big ? -.7 : -.4), v: side.multiplyScalar(1.4 + Math.random()).addScaledVector(z.d, -.6).add(V(0, 2.1 + Math.random(), 0)), t: 0, life: 1.3, r: Math.random() * 6, rv: 12 + Math.random() * 14, k: big ? 2.6 : 1 }); }
  /** 몸이 뒤로 밀림 + 총이 제자리에서 뒤로 물러났다 돌아옴 */
  function recoil(R, g, z, body, back) { const o = R.bd.g.worldToLocal(z.p.clone()), d = R.bd.g.worldToLocal(z.p.clone().add(z.d)).sub(o).normalize(); feel.recoil(body, d); const par = g.g.parent, a = par.worldToLocal(z.p.clone()), b = par.worldToLocal(z.p.clone().sub(z.d)); g.fk = Math.max(g.fk || 0, back); g.fd = b.sub(a); g.fb = g.fb || g.g.position.clone(); }

  const SHOT = {
    소구경: { n: 6, gap: .07, one(R, g, z, c, i) { if (i % 2 === 0) snd('shot.소구경', { vol: .8 }); flash(z.p, .75, 0xffc070, .05); burst(z, lite() ? 2 : 4, 7, .035, c); streak(z.p, z.d.clone().multiplyScalar(60), .16, 1.5, .03, c); casing(z); recoil(R, g, z, .045, .07); } },
    대구경: { n: 1, gap: 0, one(R, g, z, c) { snd('shot.대구경'); snd('reload.대구경', { delay: .55, vol: .6 }); flash(z.p.clone().addScaledVector(z.d, .3), 2.4, 0xff9a3a, .13); flash(z.p, 1.4, 0xffffff, .07); burst(z, lite() ? 6 : 14, 11, .07, c); streak(z.p, z.d.clone().multiplyScalar(75), .2, 3.2, .08, c); casing(z, true); for (let i = lite() ? 2 : 6; i--;) puff(z.p, z.d.clone().multiplyScalar(1 + Math.random() * 2).add(V(rn(.7), .3 + rn(.4), rn(.7))), .5 + Math.random() * .4); recoil(R, g, z, .3, .3); } },
    미사일: { n: 4, gap: .13, one(R, g, z, c, i) { snd('shot.미사일', { vol: .8 - i * .08 }); flash(z.p, 1.2, 0xffb050, .1); const m = streak(z.p, z.d.clone().multiplyScalar(7).add(V(rn(.8), 1.2, rn(.8))), .7, .75, .05, c); m.boost = 38; m.trail = 1; burst({ p: z.p, d: z.d.clone().negate() }, 3, 5, .04, c); puff(z.p, z.d.clone().multiplyScalar(-1.2), .6); recoil(R, g, z, .06, .08); } },
    화학: { n: 12, gap: .045, one(R, g, z, c, i) { if (!i) snd('shot.화학'); flash(z.p, .5, c, .06); for (let k = lite() ? 1 : 3; k--;) { const s = streak(z.p, z.d.clone().multiplyScalar(5 + Math.random() * 3).add(V(rn(1), rn(.8) + .6, rn(1))), .4 + Math.random() * .3, .16, .05, c); s.g = 5; } if (i % 3 === 0) puff(z.p, z.d.clone().multiplyScalar(3.4), .5, c, .5); recoil(R, g, z, .012, .03); } },
  };
  let Q = [], now = 0;
  function fire(R, list) {
    if (Q.length || !R) return false; kit(); now = 0; let at = 0;
    list.forEach((w, i) => { const g = R.guns[i]; if (!g || !g.g.visible) return; const c = ammoCol(w.fam, w.ammo);
      if (w.fam === '방패') { Q.push({ g, k: 'shield', t0: at, len: 1.5, i }); at += .35; }
      else if (g.mace) { Q.push({ g, k: 'mace', t0: at, len: 1.65 }); at += .9; }
      else { const S = SHOT[w.fam] || SHOT.소구경; for (let n = 0; n < S.n; n++) Q.push({ g, k: 'shot', S, c, n, t0: at + n * S.gap, len: 0, w }); at += S.n * S.gap + .3; } });
    if (Q.length) document.body.classList.add('gFiring'); return Q.length > 0;
  }
  const headOf = g => { const m = g.mace.parts && g.mace.parts.mace; if (m) return m.getWorldPosition(V()); return new T.Box3().setFromObject(g.g).getCenter(V()); };
  const ease = u => u * u * (3 - 2 * u), clamp = u => Math.max(0, Math.min(1, u));
  function step(R, o) {
    const t = now - o.t0; if (t < 0) return true; const g = o.g;
    if (o.k === 'shot') { if (g.tips) g.br.position.copy(g.tips[o.n % g.tips.length]); g.g.updateWorldMatrix(true, true); o.S.one(R, g, muz(g), o.c, o.n); return false; }
    if (o.k === 'mace') {   // 치켜들고 .45초 → .18초에 내려치고 → 돌아옴
      const HIT = window.MaceArm.HIT, ram = g.mace.ram, k = t < .45 ? .42 * ease(t / .45) : t < .63 ? .42 + (HIT - .42) * (t - .45) / .18 : HIT + (1 - HIT) * clamp((t - .63) / 1);
      if (!o.s && t > .4) { o.s = 1; snd('shot.근접'); } g.mace.pose(t >= o.len ? 0 : k, { y: 1.7, limp: 0 });
      if (!o.h && t > .63) { o.h = 1; feel.recoil(ram ? .3 : .16); const p = headOf(g); feel.weld(p, ram ? 1.6 : 1.1); if (ram) snd('asm.hiss', { rate: .8 }); snd('asm.stomp', { rate: .9 }); }
      return t < o.len; }
    // 방패: 앞으로 밀어 몸 앞을 가렸다가(1초) 제자리로
    if (!o.b) { o.b = g.g.position.clone(); const f = R.guns.find((x, i) => i !== o.i && x.br && !x.mace) || g, z = muz(f), B = R.bd.g, a = B.worldToLocal(z.p.clone()); o.d = B.worldToLocal(z.p.clone().add(z.d)).sub(a).setY(0).normalize(); o.sc = g.g.scale.clone(); snd('asm.arm', { rate: 1.1 }); }
    const u = t < .16 ? 1 - (1 - t / .16) ** 3 : t < 1.16 ? 1 : 1 - ease(clamp((t - 1.16) / .3)), shake = t > .16 && t < .4 ? Math.sin((t - .16) * 60) * .03 * (1 - (t - .16) / .24) : 0;
    g.g.position.copy(o.b).addScaledVector(o.d, u * .62 + shake); g.g.position.x += (0 - o.b.x) * o.d.z * o.d.z * u * .45; g.g.position.z += (0 - o.b.z) * o.d.x * o.d.x * u * .45; g.g.scale.copy(o.sc).multiplyScalar(1 + .1 * u);
    if (!o.h && t > .15) { o.h = 1; snd('asm.clamp'); feel.recoil(.1); const p = new T.Box3().setFromObject(g.g).getCenter(V()); flash(p, 2.2, 0x7fe8ff, .22); feel.weld(p, .7); }
    if (!o.e && t > 1.16) { o.e = 1; snd('asm.hiss', { rate: 1.2, vol: .7 }); }
    if (t < o.len) return true; g.g.position.copy(o.b); g.g.scale.copy(o.sc); return false;
  }
  function put(S, f) { S.m.count = S.L.length; S.m.visible = S.L.length > 0; S.L.forEach((o, i) => { f(o); S.m.setMatrixAt(i, M); if (o.c) S.m.setColorAt(i, o.c); }); if (S.L.length) { S.m.instanceMatrix.needsUpdate = true; if (S.m.instanceColor) S.m.instanceColor.needsUpdate = true; } }
  function tick(dt, R) {
    tickLamp(dt, R); if (!K) return; now += dt;
    if (!R || (Q.length && !R.guns.includes(Q[0].g))) Q = []; else Q = Q.filter(o => step(R, o));   // 쏘는 도중 조립이 바뀌면 그만둠
    if (!Q.length && !K.hot.L.length) document.body.classList.remove('gFiring');   // 쏘는 동안은 부품 이름표가 화염을 가리지 않게 숨김
    if (R) for (const g of R.guns) if (g.fk) { g.fk = g.fk < .003 ? 0 : g.fk * Math.exp(-dt * 11); g.g.position.copy(g.fb).addScaledVector(g.fd, g.fk); if (!g.fk) g.fb = null; }
    const H = K.hot, C = K.cas; H.L = H.L.filter(o => (o.t += dt) < o.life); C.L = C.L.filter(o => (o.t += dt) < o.life);
    put(H, o => { o.v.y -= o.g * dt; if (o.boost) o.v.addScaledVector(t1.copy(o.v).normalize(), o.boost * dt); o.p.addScaledVector(o.v, dt); const f = 1 - o.t / o.life; if (o.trail && Math.random() < .8) puff(o.p, V(rn(.2), .2, rn(.2)), .26, 0xa8b0ba, .5); q.setFromUnitVectors(X1, t2.copy(o.v).normalize()); M.compose(o.p, q, s3.set(o.len * (.35 + .65 * f), o.w * (.3 + .7 * f), o.w * (.3 + .7 * f))); });
    put(C, o => { o.v.y -= 9.5 * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < .04 && o.v.y < 0) { o.p.y = .04; o.v.y *= -.38; o.v.x *= .6; o.v.z *= .6; o.rv *= .5; } o.r += o.rv * dt; q.setFromEuler(new T.Euler(o.r, o.r * .7, 0)); const e = Math.min(1, (o.life - o.t) * 5); M.compose(o.p, q, s3.set(.1 * o.k * e, .035 * o.k * e, .035 * o.k * e)); });
    for (const f of K.flash) { f.t += dt; const u = 1 - f.t / f.life; f.m.visible = u > 0; if (u > 0) { f.m.quaternion.copy(cam.quaternion); f.m.scale.setScalar(f.s * (1.2 - u * .35)); f.m.material.opacity = Math.min(1, u * 1.4); } }
    for (const f of K.puff) { f.t += dt; const u = f.t / f.life; f.m.visible = u < 1; if (u < 1) { f.v.multiplyScalar(Math.exp(-dt * 2.6)); f.p.addScaledVector(f.v, dt); f.m.position.copy(f.p); f.m.quaternion.copy(cam.quaternion); f.m.scale.setScalar(f.s * (.6 + 1.6 * u)); f.m.material.opacity = .34 * (1 - u); } }
  }
  return { fire, tint, tick, get firing() { return Q.length > 0; }, get busy() { return !!K && (Q.length > 0 || K.hot.L.length > 0 || K.cas.L.length > 0 || K.flash.some(f => f.t < f.life) || K.puff.some(f => f.t < f.life)) || lamps.some(l => l.t < .55); }, state: () => K && { q: Q.length, hot: K.hot.L.length, cas: K.cas.L.length } };
}
