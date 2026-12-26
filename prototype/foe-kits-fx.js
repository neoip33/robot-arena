/* 스테이지마다 다른 상대의 화면 — 2026-12-26, docs/STAGE-RIVALS.md. foe-kits.js 의 foe 이벤트만 읽는다(승패 계산은 건드리지 않음).
   boss-kits-fx.js(KITFX)를 감싸, C.foes에 있는 상대면 여기서 그리고 나머지 보스는 그대로 넘긴다. 바닥 예고·먼지·소리 도구는 boss-fx.js가 넘겨 준 것(X) */
(function () {
  const T = window.THREE, K0 = window.KITFX; if (!T || !K0) return;
  const big = { all: true }, mine = B => { const f = window.BattleSim.C.foes; return !!(f && f[B.b.boss]); };
  const SAY = { siege: ['고정 포격 준비', '포격 중에는 선회가 느립니다'], break: ['포격을 끊었습니다', '잠시 움직이지 못합니다'], end: ['포격이 끝났습니다', '지지대를 푸는 동안 움직이지 못합니다'] };
  let G = null;
  const part = (R, q) => window.AIM3 && AIM3.partAt(R, q) || R.mirror.position.clone().setY(1.6 * (R.hk || 1));
  const say = (k, n) => { if (window.RING3 && (G.seen[k] = (G.seen[k] || 0) + 1) <= n) RING3.say(SAY[k][0], SAY[k][1], k === 'siege' ? ' brk' : ''); };
  function setup(b) { const geo = new T.SphereGeometry(1, 8, 6), L = window.FEEL3 && FEEL3.L3 || 5;
    G = { b, S: null, ev: 0, seen: {}, act: null, fan: null, marks: [], t: 0, pool: Array.from({ length: 6 }, () => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0xffc070, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); m.layers.set(L); m.visible = false; m.renderOrder = 42; m.frustumCulled = false; b.scene.add(m); return m; }) }; }
  function clear(X, all) { for (const o of G.marks) { if (all) X.free(o.m); else o.out = o.out || .001; if (o.ball) o.ball.visible = false; } if (all) G.marks = []; if (G.fan) { X.free(G.fan); G.fan = null; } G.act = null; }
  const muzzle = (R, B, e) => { const i = B.guns.findIndex(g => g.part === e.gun), g = R.guns && R.guns[i], f = new T.Vector3(Math.cos(B.hT), 0, Math.sin(B.hT)); return (g ? g.g.getWorldPosition(new T.Vector3()) : part(R, 0)).addScaledVector(f, 1.1 * (R.hk || 1)); };

  function read(b, X, who, R, B) { const S = b.S; if (S !== G.S) { clear(X, 1); G.S = S; G.ev = 0; G.seen = {}; }
    for (; G.ev < S.events.length; G.ev++) { const e = S.events[G.ev]; if (e.type !== 'foe' || e.who !== who) continue; const P = R.mirror.position, p = e.x != null ? X.w3(e.x, e.y) : P.clone();
      if (e.st === 'tell') { clear(X, 1); G.act = { t0: e.t, dur: e.dur, half: e.half, r: e.r }; const m = G.fan = X.mark(2), U = m.material.uniforms; U.uA.value.set(0xff3a22); U.uB.value.set(0xfff2e0); U.uLen.value = e.half; X.snd('overload.alarm', { all: true, vol: .6 }); X.snd('hydraulic', { all: true, vol: 1.3, rate: .6 }); say('siege', 3); }
      else if (e.st === 'lock') { if (G.act) G.act.lock = 1; X.snd('ai.lock', big); }
      else if (e.st === 'go') { if (G.act) { G.act.run = 1; G.act.lock = 0; } X.snd('land', big); X.kick(.35, .3); X.dust(P, 18, 1.4); }
      else if (e.st === 'shell') { const m = X.mark(1), s = e.r * 2 * X.SC(), from = muzzle(R, B, e), ball = G.pool.find(o => !o.visible); m.material.uniforms.uA.value.set(0xff3a22); m.material.uniforms.uB.value.set(0xfff2e0); m.position.set(p.x, .08, p.z); m.rotation.set(0, 0, 0); m.scale.set(s, 1, s); if (ball) ball.visible = true; G.marks.push({ m, i: e.i, id: e.id, t0: e.t, at: e.at, from, to: p.clone().setY(.3), ball }); X.boom(from, .5); X.snd('shot.대구경', { all: true, vol: .8 }); X.kick(.12, .1); }
      else if (e.st === 'land') { const o = G.marks.find(o => o.i === e.i && o.id === e.id && !o.out); if (o) { o.out = .001; if (o.ball) o.ball.visible = false; } X.boom(p.clone().setY(e.wall ? 1.6 : .5), 1.1); X.dust(p, 10, 1.3); X.snd('explode.small', { all: true, vol: .8 }); X.kick(.16, .16); }
      else if (e.st === 'hit') { X.kick(.28, .28); }
      else if (e.st === 'break') { clear(X); X.snd('broken', big); X.kick(.35, .25); X.boom(part(R, 0), 1); say('break', 9); }
      else if (e.st === 'end') { clear(X); X.snd('hydraulic', { all: true, vol: 1.2, rate: .8 }); X.dust(P, 14, 1.2); say('end', 2); } } }

  function tick(b, dt, X, who, R, B, hide, T0) { if (!mine(B)) { if (G) clear(X, 1); return K0.tick(b, dt, X, who, R, B, hide, T0); }
    if (!G || G.b !== b) setup(b); G.t += dt; read(b, X, who, R, B); const A = G.act, m = G.fan; if (B.dead || hide && b.result) clear(X);
    if (A && m) { const U = m.material.uniforms, p = R.mirror.position, s = A.r * 2 * X.SC(); m.position.set(p.x, .07, p.z); m.rotation.set(0, Math.atan2(Math.cos(B.hT), Math.sin(B.hT)), 0); m.scale.set(s, 1, -s); U.uT.value = G.t; U.uF.value = A.run ? 0 : X.cl((T0 - A.t0) / A.dur); U.uL.value = A.lock ? .35 + .3 * Math.sin(G.t * 26) : 0; U.uO.value = hide ? 0 : X.cl((T0 - A.t0) / .18) * (A.run ? .4 : .85); }   // 예고 동안 차오르고, 포격 중에는 옅게 남아 몸통을 따라 느리게 돎
    G.marks = G.marks.filter(o => { const U = o.m.material.uniforms; U.uT.value = G.t; if (o.out) { o.out += dt; U.uO.value = Math.max(0, 1 - o.out / .2); if (o.out > .2 || hide) { X.free(o.m); return false; } return true; }
      const u = X.cl((T0 - o.t0) / (o.at - o.t0)); U.uF.value = u; U.uL.value = 0; U.uO.value = hide ? 0 : 1; if (o.ball) { o.ball.visible = !hide; o.ball.position.lerpVectors(o.from, o.to, u); o.ball.position.y += Math.sin(u * Math.PI) * 3; o.ball.scale.setScalar(.17); } return true; }); }
  function pose(R, B, w, dt, X) { if (!mine(B)) return K0.pose(R, B, w, dt, X); }
  window.KITFX = { ...K0, tick, pose, state: () => G && G.S ? { act: G.act && (G.act.run ? 'run' : 'tell'), marks: G.marks.length } : K0.state() };
})();
