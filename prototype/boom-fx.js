/* 화끈한 폭발·건물 파괴 — 개발 2팀, 2026-12-24 (윤호 "폭발물들이 여기저기 터지고 건물도 부수고 하는 맛", "요격에 대해 찬성한것도 그 이유야")
   화면 전용. 승패 계산(엄폐물 내구도 포함)은 읽기만 하고 바꾸지 않는다.
   3탄(lab-in-trial.js 'boom')과 시험장(lab=1)에서 켜짐. 2탄은 주소에 &boom=1 을 붙였을 때만.
     BOOM3.land(f)       큰 탄이 닿은 순간: 곁의 건물 벽이 터지고, 빗나간 탄은 뒤쪽 상가에서 한 번 더 터짐
     BOOM3.air(p, back)  요격 성공: 공중에서 두 번 터지고 불붙은 파편이 바닥까지 떨어짐
     BOOM3.drum(p)       빨간 드럼통이 터질 때 더 크게
     BOOM3.drums(map)    전장에 더 놓을 드럼통 자리 [x, z, 빨강]
     BOOM3.tick(b, dt)   조각·불·이어지는 폭발. 건물·차가 부서지는 단계도 여기서 지켜봄 */
(function () {
  const T = window.THREE; if (!T) return;
  const SC = .41, CFG = {
    slabs: { 높음: 170, 보통: 110, 낮음: 50 },     // 화면에 남는 조각 수 상한
    k: { 높음: 1, 보통: .75, 낮음: .4 },            // 한 번에 나오는 양
    fires: { 높음: 8, 보통: 6, 낮음: 3 },           // 함께 타는 불 수
    queue: 16,                                     // 기다리는 폭발 수 상한
    reach: 1.15,                                   // 폭발 반경의 이 배 안에 있는 건물 벽이 함께 터짐
    walls: 2,                                      // 한 발에 함께 터지는 벽 수
    gap: .35,                                      // 같은 건물이 다시 터지기까지(초)
    behind: .55,                                   // 빗나간 큰 탄이 뒤쪽 상가에서 한 번 더 터질 확률
    rest: 5,                                       // 바닥에 떨어진 조각이 남는 시간
    burn: 5,                                       // 벽에 붙은 불이 타는 시간
    air: { r: 2.1, debris: 9, stop: .07, shake: [.24, .2] },   // 요격: 폭발 크기, 불붙은 파편 수, 멈칫, 흔들림
  };
  const FUEL = { car: 1, van: 1.15, truck: 1.3, lpgRack: 1.5, container: .9, relay: .9, floodlight: .7, crates: .9, wcrates: .8 };
  const TALL = new Set(['shop', 'guard', 'sentry', 'booth', 'container']);
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), S = () => Math.random() - .5;
  const FIRE = [1.35, .5, .1], GOLD = [1.35, .85, .3], EMB = [1.2, .32, .06];
  const COL = [[.52, .50, .47], [.42, .41, .40], [.46, .24, .18], [.36, .19, .15], [.30, .32, .36]];   // 콘크리트·벽돌·철판(밤 톤으로 미리 어둡게)
  const Q = () => (window.__b3 && window.__b3.Q) || '높음', kq = () => CFG.k[Q()] || .75;
  const line = (p, v, o) => window.MOVE3 && MOVE3.line(p, v, o), puff = (...a) => window.FEEL3 && FEEL3.puff && FEEL3.puff(...a);
  const boom = (p, r, solo) => window.BLAST3 && BLAST3.boom(p, r, { wide: 1, solo }), snd = (k, o) => window.SND && SND.play(k, o);
  let W = null; const m4 = new T.Matrix4(), q4 = new T.Quaternion(), eu = new T.Euler(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), cl = new T.Color();

  function init(b) {
    const M = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: 0xffffff }), CFG.slabs.높음);
    M.frustumCulled = false; M.layers.mask = b.cam.layers.mask; M.count = 0; M.setColorAt(0, cl.set(1, 1, 1)); b.scene.add(M);
    W = { b, M, L: [], fires: [], q: [], stage: {}, last: {}, t: 0, S: null };
  }
  const ready = () => { if (!BOOM3.on) return null; const b = window.__B3 && window.__B3(); if (!b || !b.S || !b.R || !b.map || !b.map.covers) return null; if (!W || W.b !== b) init(b); return b; };
  const C = () => window.RA.SIM.C, wx = x => (x - C().arena / 2) * SC, wz = y => (y - C().depth / 2) * SC;
  /* 카메라와 기체 사이에서 터지면 먼지를 줄여 기체 윤곽을 지킴 */
  function haze(b, p) {
    v1.copy(p).project(b.cam); const d = p.distanceTo(b.cam.position);
    for (const w of ['A', 'B']) { const R = b.R[w]; if (!R || R.dead3) continue; v2.copy(R.mirror.position); v2.y += 1.6; const e = v2.distanceTo(b.cam.position); v2.project(b.cam); if (d < e + .5 && Math.abs(v1.x - v2.x) < .2 && Math.abs(v1.y - v2.y) < .45) return .2; }
    return 1;
  }
  /* 콘크리트 조각: out 쪽으로 튀어나와 떨어지고 바닥에 남음 */
  function slabs(p, out, n, size, spd, wide) {
    const cap = CFG.slabs[Q()] || 110;
    for (let i = Math.round(n * kq()); i-- > 0;) {
      if (W.L.length >= cap) W.L.shift(); const s = size * (.35 + Math.random() * Math.random() * 1.6), c = COL[Math.floor(Math.random() * COL.length)], a = spd * (.35 + Math.random());
      W.L.push({ p: V(p.x + S() * wide, Math.max(.1, p.y + S() * wide * .8), p.z + S() * wide), v: V(out.x * a + S() * spd * .9, rnd(.4, 1.1) * spd * .75, out.z * a + S() * spd * .9), sx: s * rnd(.8, 1.5), sy: s * rnd(.25, .6), sz: s * rnd(.6, 1.1), a: rnd(0, 6), b: rnd(0, 6), w: S() * 14, c, t: 0, r: 0 });
    }
  }
  function dustFall(p, out, n, size, hz, pal = 2) { for (let i = Math.round(n * kq() * hz); i-- > 0;) puff(p.clone().add(V(S() * size, S() * size * .6, S() * size)), V(out.x * rnd(.4, 2.2) + S(), rnd(-1.4, .5), out.z * rnd(.4, 2.2) + S()), rnd(.16, .34) * Math.sqrt(size), rnd(.9, 1.7), { pal, grow: 2.3, drag: 2.2, er0: .2, er1: .5, op: (pal === 1 ? .8 : .6) * hz }); }
  function fire(p, k = 1, life = CFG.burn) { if (W.fires.length >= (CFG.fires[Q()] || 6)) W.fires.shift(); W.fires.push({ p: p.clone(), k, t: 0, L: life, n: 0, s: 0 }); }

  /* 건물 벽이 터짐: 폭발 → 조각과 유리 → 흘러내리는 먼지 → 남는 불 */
  function wall(b, p, out, k) {
    const hz = haze(b, p); boom(p, .75 * k); window.BLAST3 && BLAST3.smash(p.clone().addScaledVector(out, .2), .75 * k, hz);
    slabs(p, out, 17 * k, .17 * k, 3.4 * Math.sqrt(k), .9 * k); dustFall(p, out, 7 * k, 1.1 * k, hz);
    for (let i = Math.round(12 * k * kq()); i-- > 0;) line(p.clone().add(V(S(), S(), S())), V(out.x * rnd(2, 8) + S() * 5, rnd(-1, 5), out.z * rnd(2, 8) + S() * 5), { life: rnd(.35, .8), w: .035, len: .05, g: 11, col: i % 3 ? [.8, 1, 1.2] : GOLD });   // 유리·불티
    if (Math.random() < .6) fire(p.clone().addScaledVector(out, .1), .8 * k); b.shake = Math.max(b.shake || 0, .1 + .1 * k);
  }
  /* 폭발 자리에서 가까운 건물 벽(엄폐물 상자)의 가장 가까운 점 */
  function nearWalls(b, p, R) {
    const L = []; for (const c of b.S.covers) {
      const mc = b.map.covers[c.id]; if (!mc || !c.w || !(c.hp > 0) || !TALL.has(mc.def.type)) continue; const cx = wx(c.x), cz = wz(c.y), hx = c.w * SC / 2, hz = c.d * SC / 2;
      const x = Math.max(cx - hx, Math.min(cx + hx, p.x)), z = Math.max(cz - hz, Math.min(cz + hz, p.z)), d = Math.hypot(x - p.x, z - p.z); if (d > R || W.t - (W.last[c.id] ?? -9) < CFG.gap) continue;
      const out = d > .05 ? V(p.x - x, 0, p.z - z).normalize() : Math.abs(p.x - cx) / hx > Math.abs(p.z - cz) / hz ? V(Math.sign(p.x - cx) || 1, 0, 0) : V(0, 0, Math.sign(p.z - cz) || 1);
      L.push({ c, x, z, d, out, H: mc.height() * SC });
    } return L.sort((a, b) => a.d - b.d).slice(0, CFG.walls);
  }
  const later = (t, fn) => { if (W.q.length < CFG.queue) W.q.push({ t, fn }); };

  function land(f) {
    const b = ready(); if (!b || b.cine) return; const e = f.e; if (e.kind !== '대구경' && e.kind !== '미사일') return; if (f.ric) return;
    const p = f.to.clone(), R = (e.blast ? e.blast.r : e.kind === '미사일' ? 9 : 6) * SC * CFG.reach, big = e.kind === '대구경' ? 1.1 : .9;
    nearWalls(b, p, R).forEach((w, i) => { W.last[w.c.id] = W.t; const k = big * (1 - .45 * w.d / R); later(.05 + .05 * w.d + i * .09, () => wall(b, V(w.x, Math.min(w.H * .8, rnd(.9, 2.6) + p.y * .5), w.z).addScaledVector(w.out, .12), w.out, k)); });
    const miss = e.res === 'miss' || e.res === 'dodge';
    if (miss && f.from && window.CITY3 && Math.random() < CFG.behind) { const to = CITY3.miss({ kind: e.kind }, f.from, p); if (to) { const out = f.from.clone().sub(to).setY(0).normalize(); later(rnd(.14, .3), () => { CITY3.land({ e: { kind: e.kind, res: 'cover' }, to, ric: 1 }); wall(b, to.clone().addScaledVector(out, .1), out, big); snd('explode.small', { vol: .55 }); }); } }   // res 'cover' = 구역 안 건물의 내구도(전투 계산)는 안 건드림
    if (miss || e.res === 'cover') { const g = V(p.x, .15, p.z); slabs(g, V(0, 0, 0), 8 * big, .11, 3.6, .5); if (Math.random() < .5) fire(g, .7, 3.5); }   // 파인 노면 조각과 남는 불
  }

  /* 건물이 다 내려앉은 순간: 사방으로 밀려나는 먼지, 바닥에 깔리는 조각 */
  function ground(b, g, hx, hz) { window.LIVE3 && LIVE3.ground(g, hx, hz); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, d = V(Math.cos(a), 0, Math.sin(a)); dustFall(g.clone().addScaledVector(d, Math.max(hx, hz)), d.multiplyScalar(2), 3, 1.6, haze(b, g), 1); } slabs(g, V(0, 0, 0), 30, .24, 4.2, hx * 1.4); window.FEEL3 && FEEL3.kick && FEEL3.kick(.4, .3); snd('explode.small', { vol: .8 }); }
  /* 엄폐물 단계가 바뀔 때(전투 계산이 정한 그대로) 터짐을 더함 */
  function stages(b) {
    if (W.S !== b.S) { W.S = b.S; W.stage = {}; W.last = {}; }
    for (const c of b.S.covers) {
      const mc = b.map.covers[c.id]; if (!mc) continue; const s0 = W.stage[c.id], s = mc.stage; W.stage[c.id] = s; if (s0 == null || s <= s0 || b.cine) continue;
      const ty = mc.def.type, x = wx(c.x), z = wz(c.y), hx = (c.w || 2) * SC / 2, hz = (c.d || 2) * SC / 2, H = mc.height() * SC, F = FUEL[ty];
      if (TALL.has(ty) && ty !== 'container') {
        const n = s === 3 ? 5 : s === 2 ? 2 : 1, H0 = Math.max(H, s === 3 ? 3 : 1.5);
        for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(0, 1), out = V(Math.cos(a), 0, Math.sin(a)), q = V(x + out.x * hx * .9, H0 * (1 - .8 * i / n) * rnd(.7, 1), z + out.z * hz * .9); later(.02 + i * .14, () => wall(b, q, out, s === 3 ? 1.35 : .9)); }   // 무너질 때는 위에서부터 아래로 이어 터짐
        const fx = s === 3 && window.FALL3 && FALL3.busy(c.id);   // 층째 내려앉는 중이면 바닥 먼지와 조각은 다 내려앉는 순간에(FALL3가 ground를 부름)
        if (s === 3 && !fx) later(.62, () => ground(b, V(x, .5, z), hx, hz));
      } else if (F && s === 3) { const g = V(x, .6, z); boom(g, 1.25 * F); slabs(g, V(0, 0, 0), 16 * F, .14, 5, .8); fire(g, 1.2 * F, 8); later(.22, () => { boom(V(x + S() * hx, .9, z + S() * hz), .8 * F); snd('explode.small', { vol: .8 }); }); burning(g, 4, 5); window.FEEL3 && FEEL3.kick && FEEL3.kick(.22, .2); }
    }
  }
  /* 불붙은 파편: 꼬리를 끌며 떨어져 바닥에서 튐 */
  function burning(p, n, sp) { for (let i = Math.max(2, Math.round(n * kq())); i-- > 0;) { const a = rnd(0, 6.283); W.L.push({ p: p.clone(), v: V(Math.cos(a) * sp * rnd(.4, 1.1), rnd(.2, 1.1) * sp, Math.sin(a) * sp * rnd(.4, 1.1)), sx: rnd(.08, .2), sy: rnd(.05, .1), sz: rnd(.07, .15), a: 0, b: 0, w: S() * 18, c: [1.1, .45, .12], t: 0, r: 0, hot: 1, n: 0 }); } }

  function air(p, back) {
    const b = ready(); if (!b) return false; const A = CFG.air, k = Q() === '낮음' ? .72 : 1;
    boom(p, A.r * k, 1); if (window.BLAST3) BLAST3.glow(p, FIRE, 1.4, 4.5 * k, .45);
    burning(p, A.debris, 6.5);
    for (let i = Math.round(60 * kq()); i-- > 0;) { const a = rnd(0, 6.283), h = rnd(-.7, 1), sp = rnd(6, 17); line(p.clone(), V(Math.cos(a) * sp, h * sp * .8, Math.sin(a) * sp), { life: rnd(.3, .9), w: i % 4 ? .05 : .11, len: i % 4 ? .09 : .03, g: 13, col: i % 2 ? GOLD : FIRE }); }
    for (const d of [.1, .2]) later(d, () => { const q = p.clone().add(V(S() * 1.6, S() * 1.2, S() * 1.2)).addScaledVector(back, rnd(.3, 1.1)); boom(q, 1.05 * k, 1); snd('explode.small', { vol: .8 }); });   // 탄두와 추진제가 이어 터짐
    b.stop = Math.max(b.stop || 0, A.stop); window.FEEL3 && FEEL3.kick && FEEL3.kick(...A.shake); snd('explode.small', { vol: 1 }); return true;
  }
  function drum(p) { const b = ready(); if (!b) return; const g = V(p.x, .5, p.z); boom(g, 1.25); slabs(g, V(0, 0, 0), 7, .09, 5, .3); burning(g, 4, 5); fire(V(p.x, .1, p.z), 1, 6); b.shake = Math.max(b.shake || 0, .2); }
  /* 드럼통 더 놓기: 건물·차 모서리에 붙여 두 개씩(빨강 하나, 파랑 하나). 지나갈 길은 비움 */
function drums(map) {
    if (!BOOM3.on || !map || !map.covers) return []; const L = [], D = Object.values(map.covers).map(m => m.def).filter(d => d && d.pos && d.size && (TALL.has(d.type) || FUEL[d.type])).sort((a, b) => Math.hypot(a.pos[0], a.pos[2]) - Math.hypot(b.pos[0], b.pos[2]));
    const box = d => { const q = Math.abs(Math.sin(d.rotY || 0)) > .7; return [(q ? d.size[2] : d.size[0]) / 2, (q ? d.size[0] : d.size[2]) / 2]; }, free = (x, z) => D.every(d => { const [hx, hz] = box(d); return Math.abs(x - d.pos[0]) > hx + .3 || Math.abs(z - d.pos[2]) > hz + .3; });
    for (const d of D) { if (L.length >= 20) break; const [hx, hz] = box(d), s = d.pos[2] > 0 ? -1 : 1; for (const e of [-1, 1]) { const x = d.pos[0] + e * hx * .7, z = d.pos[2] + s * (hz + .55); if (free(x, z) && free(x + .75, z) && L.every(o => Math.hypot(o[0] - x, o[1] - z) > 5)) { L.push([x, z, 1], [x + .75, z + s * .15, L.length % 4 ? 1 : 0]); break; } } }
    return L;
  }

  function tick(b, dt) {
    if (!W || W.b !== b) { if (!ready()) return; } if (!BOOM3.on) { W.M.count = 0; W.L = []; W.fires = []; W.q = []; return; } if (!b.S) return; W.t += dt; stages(b);
    const due = []; W.q = W.q.filter(o => (o.t -= dt) > 0 || (due.push(o), false)); for (const o of due) o.fn();
    let n = 0; W.L = W.L.filter(c => {
      c.t += dt; if (!c.r) { c.v.y -= 9.8 * dt; c.p.addScaledVector(c.v, dt); c.a += c.w * dt; c.b += c.w * .7 * dt; if (c.p.y < c.sy * .5) { c.p.y = c.sy * .5; if (c.v.y < -2) { c.v.y *= -.3; c.v.x *= .55; c.v.z *= .55; c.w *= .5; } else { c.r = c.t; c.a = 0; } } }
      if (c.hot && !c.r) { c.n += dt * 26; for (; c.n >= 1; c.n--) { line(c.p, V(S() * .6, rnd(.2, 1), S() * .6), { life: rnd(.2, .45), w: rnd(.09, .17), len: .05, g: -1, col: Math.random() < .4 ? GOLD : FIRE }); if (Math.random() < .3) puff(c.p.clone(), V(S() * .3, .4, S() * .3), rnd(.08, .14), rnd(.5, .9), { pal: 2, grow: 2, drag: 2, er0: .2, er1: .5, op: .5 }); } }
      const age = c.r ? c.t - c.r : 0; if (age > CFG.rest || c.t > 12) { if (c.hot) return false; } const z = age > CFG.rest - .6 ? Math.max(0, (CFG.rest - age) / .6) : 1; if (z <= 0) return false;
      if (n < W.M.instanceMatrix.count) { W.M.setMatrixAt(n, m4.compose(c.p, q4.setFromEuler(eu.set(c.a, c.b, 0)), v1.set(c.sx * z, c.sy * z, c.sz * z))); const h = c.hot ? Math.max(.25, 1 - age) : 1; W.M.setColorAt(n++, cl.setRGB(c.c[0] * h, c.c[1] * h, c.c[2] * h)); } return true;
    });
    W.M.count = n; if (n) { W.M.instanceMatrix.needsUpdate = true; W.M.instanceColor.needsUpdate = true; }
    W.fires = W.fires.filter(f => {
      f.t += dt; if (f.t > f.L) return false; const u = Math.min(1, f.t * 4) * Math.min(1, (f.L - f.t) / 1.2) * f.k; f.n += dt * 20 * kq(); f.s -= dt;
      for (; f.n >= 1; f.n--) line(f.p.clone().add(V(S() * .5 * u, S() * .15, S() * .3 * u)), V(S() * .4, rnd(1, 2.4) * u, S() * .4), { life: rnd(.18, .4), w: rnd(.12, .26) * u, len: .16, g: -2, col: Math.random() < .35 ? GOLD : Math.random() < .6 ? FIRE : EMB });
      if (f.s <= 0) { f.s = .22; window.BLAST3 && BLAST3.glow(f.p, FIRE, .45 * u, .8 * u, .3); if (haze(b, f.p) === 1) puff(f.p.clone().add(V(0, .5 * u, 0)), V(S() * .3, rnd(.7, 1.2), S() * .3), rnd(.12, .2) * u, rnd(.9, 1.5), { pal: 2, grow: 2.2, drag: 1, er0: .2, er1: .5, op: .4 }); }
      return true;
    });
  }
  window.BOOM3 = { CFG, ground, dust: (p, out, n, s) => W && dustFall(p, out, n, s, haze(W.b, p), 1), chunks: (p, n, s) => W && slabs(p, V(0, 0, 0), n, s, 3, .8), on: !!(window.NEW3 && NEW3.on('boom')) || /[?&](lab|boom)=1\b/.test(location.search), prep() { ready(); }, land, air, drum, drums, tick, stats: () => W && { slabs: W.L.length, fires: W.fires.length, queue: W.q.length } };
})();
