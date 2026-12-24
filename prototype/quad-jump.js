/* 4족 점프의 화면 몫 (윤호 2026-12-24 "4족에 점프를 넣어 주면", 계산은 battle-sim.js C.jump4)
   계산이 정한 시각·출발·도착만 읽어 그린다. 승패에는 손대지 않음. C.jump4가 꺼져 있으면 아무 일도 안 함.
     QJUMP3.pose(R,B,dt,lean)   move-fx.js가 자세를 잡을 때 부름(R.quad가 걸음을 푼 뒤)
     QJUMP3.leap(B)             벽을 기지 않고 한 번에 뛰어오르는 중이면 true(roof-climb.js가 기울기·걸음을 넘겨줌)
     QJUMP3.event(e)            climb(jump)·roofOn·roofDown·roofLand의 먼지와 흔들림 */
(function () {
  'use strict';
  const T = window.THREE; if (!T) return;
  const SC = .41;   // 경기장 1m = 3D .41칸(assembly-3d.html SC3)
  const CFG = {
    crouch: 1.5,                 // 뛰기 직전·착지 때 몸 낮추기(quad-gait.js crouch)
    wind: .14,                   // 벽 점프에서 웅크리는 몫(전체 시간의 비율)
    over: 1.9, clear: .42,       // 옥상보다 이만큼(m) 높이 떠서, 이 시점부터 안쪽으로 넘어감
    push: .22, tuck: .3, reach: .16, wide: .16,   // 다리: 박찰 때 뻗기, 정점에서 접기, 내릴 때 앞으로 뻗기, 벌리기(바디 폭 = 1)
    lean: .3, land: .5,          // 머리 들기·숙이기(라디안), 착지로 주저앉는 시간(초)
    dust: [14, 22], sparks: 26, shake: [.12, .1] };
  const rnd = (a, b) => a + Math.random() * (b - a), V = (x, y, z) => new T.Vector3(x, y, z), cl = v => Math.max(0, Math.min(1, v)), ez = v => v * v * (3 - 2 * v);
  const leap = B => !!(B && B.roof && B.roof.jump && B.roof.ph === 'up');

  /* 땅을 박차거나 내려앉은 자리: 바닥에 깔려 퍼지는 먼지 고리와 튀는 돌 */
  function burst(R, k, y) {
    const F = window.FEEL3, M = window.MOVE3, p = R.mirror.position, n = CFG.dust[k > 1 ? 1 : 0]; if (!F || !F.puff) return;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.1, .1), v = V(Math.cos(a), 0, Math.sin(a)); F.puff(V(p.x + v.x * .8, y + .12, p.z + v.z * .8), v.multiplyScalar(rnd(3, 5) * k), rnd(.14, .24) * k, rnd(.5, .85), { pal: 1, flat: .6, wide: 1.4, drag: 3.2, rise: .1, er0: .16, er1: .42, op: .75, grow: 2.3 }); }
    if (M && M.line) for (let i = 0; i < CFG.sparks * k; i++) { const a = rnd(0, 6.283), s = rnd(3, 8); M.line(V(p.x + Math.cos(a) * .7, y + .1, p.z + Math.sin(a) * .7), V(Math.cos(a) * s, rnd(1, 5), Math.sin(a) * s), { life: rnd(.25, .5), w: .06, len: .02, g: 17, col: [.78, .66, .5] }); }
    if (F.kick) F.kick(CFG.shake[0] * k, CFG.shake[1] * k);
  }
  /* 다리: 0 = 박차고 뻗음, .5 = 접음, 1 = 땅으로 뻗음. 걸음(quad-gait.js)이 푼 자세 위에 다시 풂 */
  function legs(R, u, w) {
    const up = u < .22 ? 1 - u / .22 : 0, tuck = Math.sin(Math.PI * cl((u - .08) / .84)), dn = cl((u - .68) / .32);
    for (const l of R.quad.legs) { const back = l.n[0] === 'B' ? 1 : -1, o = CFG.wide * tuck;   // 모델 좌표: 앞 +x
      R.quad.solve(l, (Math.cos(l.ph) * o - back * CFG.reach * dn + (back > 0 ? -.12 : .06) * up) * w, (-CFG.push * up + CFG.tuck * tuck * (1 - dn * .8)) * w, Math.sin(l.ph) * o * w); l.air = false; }
  }
  const snd = (k, R, vol) => { const S = window.SND; if (S && S.map && S.map.events && S.map.events[k]) S.play(k, { pan: cl(R.mirror.position.x / 20 + .5) * 2 - 1, vol }); };

  function pose(R, B, dt, lean) {
    if (!R.quad) return; const m = R.qj || (R.qj = { k: null, land: 1 }), g = R.mirror.position, r = B.roof, o = B.boost && B.boost.jump ? B.boost : null;
    const k = o ? 'hop' : leap(B) ? 'up' : r && r.ph === 'down' ? 'down' : null;
    if (k !== m.k) { if (k === 'hop') { burst(R, 1, 0); snd('push', R, .9); } if (m.k === 'hop') { burst(R, 1.3, 0); snd('land', R, .8); } if (m.k) m.land = 0; m.k = k; }
    if (k === 'hop') { const u = cl(o.t / o.dur), h = (o.h || 0) * SC; g.y += h; R.ey = (R.ey || 0) + h; R.shadow.scale.multiplyScalar(Math.max(.4, 1 - h / 6)); legs(R, u, 1); lean.x += (o.dx || 0) * CFG.lean * (u - .35); lean.z += (o.dy || 0) * CFG.lean * (u - .35); }
    else if (k === 'up') {   // 벽 앞에서 웅크렸다가 포물선으로 옥상 위까지. 계산 속 몸은 벽을 따라 오르지만 그림은 벽 바깥을 돌아 넘어감
      const u = cl(r.t / r.dur), v = cl((u - CFG.wind) / (1 - CFG.wind)), P = r.H + CFG.over, a = .72, y = v < a ? P * (1 - (1 - v / a) ** 2) : P - (P - r.H) * ((v - a) / (1 - a)) ** 2;
      const s = ez(cl((v - CFG.clear) / (1 - CFG.clear))), f = ez(cl(u / .3)), out = r.r + .5 - (r.r * 2 + .8) * s, tx = r.nx ? r.hx + r.nx * out : r.x0 + (r.hx - r.x0) * f, tz = r.ny ? r.hy + r.ny * out : r.y0 + (r.hy - r.y0) * f;
      const w = cl(v * 6), X = r.nx ? r.x0 + (tx - r.x0) * f : tx, Z = r.ny ? r.y0 + (tz - r.y0) * f : tz; g.x += (X - B.x) * SC; g.z += (Z - B.y) * SC; g.y += y * SC - (B.elev || 0) * SC; R.ey = y * SC;
      if (v > 0 && !m.go) { m.go = 1; burst(R, 1.3, 0); snd('push', R, 1); }
      if (v > 0) legs(R, v, w); else R.quad.state.crouch = CFG.crouch * cl(u / CFG.wind * 1.5);
      const t = CFG.lean * (v < a ? -.8 * w * (1 - v / a) : (v - a) / (1 - a) * .8); lean.x += -r.nx * t; lean.z += -r.ny * t; }
    else if (k === 'down') { const u = cl(r.t / r.dur), dx = r.x1 - r.x0, dz = r.y1 - r.y0, n = Math.hypot(dx, dz) || 1; legs(R, u, cl(u * 8)); lean.x += dx / n * CFG.lean * (u - .3); lean.z += dz / n * CFG.lean * (u - .3); }
    if (k !== 'up') m.go = 0;
    if (!k && m.land < 1) { m.land = Math.min(1, m.land + dt / CFG.land); const e = Math.sin(Math.PI * Math.sqrt(m.land)); R.quad.state.crouch = Math.max(R.quad.state.crouch, CFG.crouch * e); R.bd.g.position.y -= .1 * e; R.bd.g.rotation.x += .1 * e; }
  }
  function event(e) {   // 처리했으면 true(roof-climb.js의 기본 먼지는 건너뜀)
    const b = window.__B3 && window.__B3(), R = b && b.R[e.who]; if (!R || !R.quad || !R.qj) return false;
    if (e.type === 'roofDown') { burst(R, 1, R.ey || 0); snd('push', R, .8); return true; }
    if (e.type === 'roofLand' && !e.fall) { burst(R, 1.5, 0); snd('land', R, 1); return true; }
    return e.type === 'climb' && !!e.jump;
  }
  window.QJUMP3 = { CFG, pose, leap, event };
})();
