/* 전장에서 버티는 로봇 연출 — 2026-12-25 (윤호 지시문 1·2: 엄폐물 뒤에서 상체와 사격 팔만 내밀기, 큰 포탄에 움츠리기, 무너진 건물의 흙먼지, 크게 부서진 로봇의 연기와 불꽃)
   화면 전용. 승패 계산(battle-sim.js)은 읽기만 하고 아무것도 바꾸지 않는다.
     숨는 자세는 계산이 "지금 상대의 탄을 이 엄폐물이 막는다"고 보는 동안에만 나옴(coverBetween, 완전히 가리는 것만). 건물을 뚫는 포탄이 오는 중이면 바로 풂.
   assembly-3d.html이 LIVE3.pose(기체 자세를 다 정한 뒤)와 LIVE3.tick(매 화면)을, feel3.js가 LIVE3.hit(탄이 닿는 순간)을, boom-fx.js가 LIVE3.ground(건물이 내려앉은 순간)를 부름.
   시험장에서 기본으로 켜짐. 끄기 &live=0, 3탄에서 미리 보기 &live=1. 양은 화질과 기기(폰)로 나눔: 아래 AMOUNT */
(function () {
  const T = window.THREE; if (!T) return;
  const q = new URLSearchParams(location.search), START = q.get('live') === '0' ? 0 : q.get('live') === '1' || q.has('lab') ? 1 : 0;
  const CFG = {
    peek: START, wreck: START, dust: START, film: START,
    cover: { gap: 5, reach: 3.6, every: .1, in: 5, out: 6, tilt: .25, shift: .2, tuck: .45, crouch: [.24, .1], lead: .3, hold: .35,   // gap 엄폐물에서 이 거리(m) 안, reach 모서리까지 이보다 멀면 내밀지 않고 숨기만, tilt 기울기(라디안), shift 상체를 옆으로 옮김, tuck 숨을 때 반대로 기우는 몫, crouch 무릎(숨을 때, 내밀 때), lead 쏘기 이만큼 전(초)부터 내밂
      legs: { 이족: 1, '4족': .75, 캐터필러: .5 } },
    flinch: { lead: .24, up: 9, down: 3.2, duck: .2, crouch: .26, k: 95, c: 9, push: 3.1, max: .3 },   // lead 닿기 이만큼 전부터 움츠림(초), duck 숙임, k·c 흔들렸다 돌아오는 힘·줄어듦, push 맞은 세기
    hurt: { at: [.5, .28], smoke: [2.2, 8], spark: [1.5, .55], size: [.15, .27], back: .75 },   // at 남은 내구가 이 아래면 반파·중파, smoke 1초에 나오는 연기(가벼울 때, 심할 때), spark 불꽃 사이 시간(초), back 연기를 기체 뒤로 물리는 거리
    fog: { life: [5.5, 8.5], w: [1.5, 3.1], h: [.5, 1.05], v: [3, 7.5], drag: 1.15, a: .5 },   // 바닥에 깔리는 흙먼지: 남는 시간, 폭, 높이(기체 키 3.3칸), 퍼지는 속도, 진하기
    lit: { amb: [.12, 1.05], r: 1.7, k: .085, fire: [5.2, .62], night: .34, idle: 14, idleMax: 2, after: [.55, 11] },   // 불빛 쓰기(윤호 2026-12-25 참고 그림 "이런 연출"): r 순간 조명이 연기에 닿는 거리(조명 거리의 배), k 연기에 묻는 세기, fire 전장 불이 닿는 거리·세기, night 하늘 밝기가 이보다 어두우면 밤, idle 쉬는 조명을 기체 곁 불에 빌려주는 세기, after 폭발 뒤 남는 붉은 빛(초, 세기)
    dirt: { n: 24, up: [4, 12], small: .4 },   // 빗나간 큰 탄이 땅을 파며 솟는 흙기둥: 덩이 수, 솟는 속도, 기관포 탄착이 흙을 튀길 확률
  };
  // PC는 넉넉하게, 폰은 가볍게(윤호 2026-12-25 "폰 전용과 차이를 두고 만들자"). fog = 건물 하나에 까는 먼지 장 수, cap = 한꺼번에 그리는 한도, k = 연기·불꽃 양
  const AMOUNT = { pc: { 높음: { fog: 34, cap: 96, k: 1 }, 보통: { fog: 24, cap: 60, k: .8 }, 낮음: { fog: 12, cap: 28, k: .5 } }, phone: { 높음: { fog: 14, cap: 32, k: .5 }, 보통: { fog: 10, cap: 22, k: .4 }, 낮음: { fog: 6, cap: 12, k: .25 } } };
  const PHONE = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 600;
  const amt = () => (LIVE3.phone ? AMOUNT.phone : AMOUNT.pc)[(window.__b3 && window.__b3.Q) || '높음'] || AMOUNT.pc.보통;
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), go = (v, to, up, dn) => v < to ? Math.min(to, v + up) : Math.max(to, v - dn), ease = k => k * k * (3 - 2 * k);
  const SC = .41, GOLD = [1.35, .9, .35], OR = [1.35, .5, .12], ARC = [.75, 1, 1.35], BIG = /대구경|미사일/;
  const line = (p, v, o) => window.MOVE3 && MOVE3.line(p, v, o), puff = (...a) => window.FEEL3 && FEEL3.puff(...a);
  let kit = null;
  const LIT = window.FXLIT || (window.FXLIT = { P: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 1)) }, C: { value: Array.from({ length: 8 }, () => V(0, 0, 0)) }, A: { value: new T.Vector4(1, 1, 1, 0) } });   // feel3.js 연기와 같이 씀
  const st = R => R.live3 || (R.live3 = { k: 0, o: 0, sg: 0, t: 0, hold: 0, c: null, need: 9, br: 0, p: V(0, 0, 0), v: V(0, 0, 0), rz: 0, wt: [], sm: 0 });

  /* ── 엄폐: 계산이 완전히 가려 준다고 보는 엄폐물과, 가까운 쪽 모서리 ── */
  function look(S, me, foe, s) {
    const SIM = window.RA.SIM; s.c = null;
    if (me.elev > 0 || me.spot === false && !me.last) return;   // 상대를 본 적이 없으면 어느 쪽에 숨는지도 모름
    const c = SIM.coverBetween(S, foe, me); if (!c || !c.w || c.block != null && c.block < 1 || c.max && c.hp <= c.max * .33) return;   // 낮은 엄폐물과 반파된 건물은 일부만 가리므로 숨은 자세를 하지 않음
    if (Math.hypot(Math.max(0, Math.abs(me.x - c.x) - c.w / 2), Math.max(0, Math.abs(me.y - c.y) - c.d / 2)) > CFG.cover.gap) return;
    const at = me.spot === false ? me.last : foe, l = Math.hypot(at.x - me.x, at.y - me.y) || 1, sx = -(at.y - me.y) / l, sy = (at.x - me.x) / l; let hi = -1e9, lo = 1e9;
    for (const i of [-1, 1]) for (const j of [-1, 1]) { const o = (c.x + i * c.w / 2 - me.x) * sx + (c.y + j * c.d / 2 - me.y) * sy; hi = Math.max(hi, o); lo = Math.min(lo, o); }
    const n = { 1: hi, '-1': -lo }, sg = hi < -lo ? 1 : -1; if (!s.sg || n[sg] < n[s.sg] - .8) s.sg = sg;
    s.c = c; s.need = n[s.sg]; s.dx = sx * s.sg; s.dz = sy * s.sg;
  }
  /* 곧 쏘거나 방금 쏨. 엄폐물에 붙어서도 계산은 계속 쏘게 하므로(빗나감·모서리 맞힘·건물 관통) 그때만 내밈 */
  const firing = (R, B) => (B.guns || []).some((g, i) => B.hp[g.part] > 0 && g.w.kind !== '근접' && (R.guns[i] && R.guns[i].kick > .1 || !(g.reloadT > 0) && !(g.jam > 0) && g.cd > 0 && g.cd < CFG.cover.lead));
  const _m = new T.Matrix4(), _a = V(0, 0, 0), _b = V(0, 0, 0);

  function pose(R, B, w, dt) {
    const b = window.__B3 && window.__B3(), g = R.bd && R.bd.g; if (!b || !g) return; const s = st(R), S = b.S, F = S[w === 'A' ? 'B' : 'A'];
    if (!CFG.peek || b.cine || B.dead || S.over || R.pose === 'win' || B.b.tall) { if (s.rz) { g.rotation.z = 0; s.rz = 0; } s.k = s.o = s.br = 0; s.p.set(0, 0, 0); s.v.set(0, 0, 0); return; }
    const C = CFG.cover, H = CFG.flinch, d0 = Math.max(0, dt), cv = R.cv, sh = cv ? cv.k : 0, plant = cv ? cv.pl : 0;
    // 날아오는 탄: 나를 맞힐 탄(건물 관통 포함)이면 숨은 자세를 풀고, 큰 탄이면 닿기 직전에 움츠림
    let seen = false, duck = 0; for (const f of b.FX) { if (f.done || f.tw !== w || f.t1 <= S.time) continue; const e = f.e, big = BIG.test(e.kind); if (/^(pen|bounce|block|chem)$/.test(e.res)) seen = true; if (big && f.t1 - S.time < H.lead && e.res !== 'intercept' && e.res !== 'decoy') duck = 1; }
    if ((s.t -= d0) <= 0) { s.t = C.every; look(S, B, F, s); }
    const busy = B.boost || B.shove || B.boom || B.anchor && B.anchor.ph !== 'off' && B.anchor.ph, fast = Math.hypot(B.vx || 0, B.vy || 0), want = s.c && !seen && !busy ? cl(1.35 - fast * .09, .35, 1) : 0;
    s.k = go(s.k, want, C.in * d0, (seen ? 12 : C.out) * d0);
    if (s.c && s.need < C.reach && B.spot !== false && firing(R, B)) s.hold = C.hold; else s.hold = Math.max(0, s.hold - d0); s.o = go(s.o, s.hold > 0 ? 1 : 0, C.in * d0, C.in * .7 * d0);
    s.br = go(s.br, duck && !busy ? 1 : 0, H.up * d0, H.down * d0);
    for (let n = Math.ceil(d0 / .012), h = d0 / (n || 1), i = 0; i < n; i++) { s.v.addScaledVector(s.p, -H.k * h).multiplyScalar(Math.max(0, 1 - H.c * h)); s.p.addScaledVector(s.v, h); } if (s.p.length() > H.max) s.p.setLength(H.max);
    const L = C.legs[R.spec.legs] || .6, k = ease(s.k) * (1 - plant), o = ease(s.o), a = k * (o - (1 - o) * C.tuck) * L, br = ease(s.br) * (cv && cv.tk > 0 ? .35 : 1);
    // 기울기 = 모서리 쪽(내밀 때)이나 엄폐물 쪽(숨을 때) + 맞은 충격. 세계 방향으로 더한 뒤 몸통 기준으로 바꿈
    g.updateWorldMatrix(true, false); const tilt = _a.set((s.dx || 0) * C.tilt * a, 0, (s.dz || 0) * C.tilt * a).add(s.p), m = tilt.length(); let rx = 0, rz = 0;
    if (m > 1e-4) { const t = _b.copy(tilt).transformDirection(_m.copy(g.matrixWorld).invert()); rx = t.z * m; rz = -t.x * m; }
    if (Math.abs(a) > .001) { const t = _b.set(s.dx, 0, s.dz).transformDirection(_m.copy(g.parent.matrixWorld).invert()); g.position.addScaledVector(t, C.shift * a * (R.slotK || 1)); }
    g.rotation.x += rx + H.duck * br; const own = R.reel > 0 ? g.rotation.z : 0; g.rotation.z = own + rz; s.rz = rz || own ? 1 : 0;   // 허리의 rotation.z는 매 화면 0으로 돌아오지 않으므로 더하지 않고 정함(맞고 휘청이는 동안만 pose3가 정한 값에 더함)
    const low = k * (C.crouch[0] + (C.crouch[1] - C.crouch[0]) * o) + H.crouch * br; if (R.gait && !R.glide) R.crouch = (R.crouch || 0) + low; else g.position.y -= low * .28;
    // 사격 팔: 내밀 때 앞으로 뻗고, 숨을 때 몸에 붙임. 방패를 든 기체의 팔은 shield-fx.js가 정한 그대로 둠
    if (R.arms && !(sh > 0) && !R.guns.some(g => g.mace && g.mace.two) && k > .01) for (const A of R.arms) if (A && A.gun && !A.gun.mace && A.g.parent) A.set(A.a + k * (o * .62 - (1 - o) * .22), A.p + k * ((1 - o) * .34 + o * (.14 - A.p)), A.y);
  }

  /* 닿는 순간: 맞은 방향으로 상체가 흔들렸다 돌아옴. 지금 있는 휘청임(reel)·밀림은 그대로 두고 옆 방향만 보탬 */
  function hit(f) {
    const b = window.__B3 && window.__B3(); if (CFG.film && b && !b.cine && !f.e.storm) { const m = /^(miss|dodge)$/.test(f.e.res), big = BIG.test(f.e.kind), d = _a.copy(f.to).sub(f.from).setY(0).normalize();   // 빗나간 탄은 상대 뒤 바닥에 박힘(assembly-3d.html arrive3와 같은 자리)
      if (m && big && f.to.y < 2.6) dirt(_b.copy(f.to).addScaledVector(d, f.e.blast ? 0 : 3), 1, d); else if (m && f.e.kind === '소구경') dirt(_b.copy(f.to).addScaledVector(d, rnd(1, 4)), 0, d);
      if (big && f.e.res !== 'decoy') kit.light3(V(f.to.x, f.to.y + .4, f.to.z), 0xff5a1c, CFG.lit.after[1], CFG.lit.after[0]); }
    if (!CFG.peek || !b || b.cine || !BIG.test(f.e.kind)) return; const R = b.R[f.tw], B = b.S[f.tw]; if (!R || R.dead3 || !B || B.dead) return; const e = f.e, s = st(R);
    let n = { pen: 1, bounce: .6, block: .35 }[e.res] || 0; const d = _a.copy(f.to).sub(f.from).setY(0);
    if (!n && e.blast) { const x = B.x - e.blast.x, z = B.y - e.blast.y, l = Math.hypot(x, z), r = e.blast.r * 1.3; if (l > r) return; n = .75 * (1 - l / r) + .15; d.set(x, 0, z); }   // 가까이에서 터짐: 터진 자리 반대쪽으로
    if (!n || d.lengthSq() < 1e-4) return; s.br = Math.max(s.br, .6 * n); s.v.addScaledVector(d.normalize(), CFG.flinch.push * n);
  }

  /* ── 크게 부서진 로봇: 부위마다 불꽃, 가장 심한 곳에서 짙은 연기 ── */
  const PARTS = [['body', 0, 1.2], ['legs', 1, 1], ['armR', 9, .8], ['armL', 10, .8], ['weapon', 2, .6], ['head', 3, .6], ['weapon2', 5, .5], ['weapon3', 6, .5], ['weapon4', 7, .5]];
  function hurt(R, B) {
    const L = []; for (const [n, i, k] of PARTS) { const m = B.max[n], h = B.hp[n]; if (!(m > 0) || h == null || i > 8 && !(R.glb && R.glb[i])) continue; const r = h / m; if (r <= 0 && /arm|weapon/.test(n)) continue; /* 떨어져 나간 부위 */ if (r < CFG.hurt.at[0]) L.push({ n, i, l: r <= 0 || r < CFG.hurt.at[1] ? 2 : 1, k }); }
    return L;
  }
  function wreck(b, w, dt) {
    const R = b.R[w], B = b.S[w]; if (!R || !B || R.dead3 || B.dead || !R.mirror.visible || B.hid || w === 'B' && b.S.A.spot === false) return; const s = st(R), L = hurt(R, B); if (!L.length) return;
    const W = CFG.hurt, A = amt(), heat = cl(L.reduce((n, p) => n + p.k * (p.l === 2 ? 1 : .4), 0) / 2.6, .12, 1), low = B.hp.body < B.max.body * W.at[1];
    // 연기: 몸통이 크게 깎였으면 등에서, 아니면 가장 심한 부위에서. 카메라 반대쪽으로 물려 기체 윤곽을 가리지 않음
    const top = L.slice().sort((p, q) => q.l * q.k - p.l * p.k); s.sm += dt * (W.smoke[0] + (W.smoke[1] - W.smoke[0]) * heat) * A.k;
    for (; s.sm >= 1; s.sm--) {
      const p = kit.partPoint(R, top[Math.random() < .7 ? 0 : Math.floor(Math.random() * top.length)].i), away = _a.copy(p).sub(b.cam.position).setY(0).normalize(), hk = R.hk || 1;
      p.addScaledVector(away, W.back * hk).add(V(rnd(-.15, .15), .25 * hk, 0)); puff(p, V(rnd(.2, .6) + away.x * .35, rnd(1.1, 1.7), away.z * .35 + rnd(-.15, .15)), rnd(...W.size) * (.75 + .6 * heat) * hk, rnd(1.2, 1.7) + .8 * heat, { pal: heat > .45 ? 5 : 3, grow: 2.7, drag: .55, rise: .3, er0: .1, er1: .46, op: .9 });
    }
    // 불꽃: 전선이 끊긴 듯 불규칙하게 튀고 바닥으로 흘러내림
    for (const p of L) {
      const j = p.i; if (s.wt[j] == null) s.wt[j] = rnd(0, 1); if ((s.wt[j] -= dt) > 0) continue; s.wt[j] = rnd(.5, 1.5) * W.spark[p.l - 1];
      const at = kit.partPoint(R, j), to = _a.copy(b.cam.position).sub(at).setY(0).normalize(); at.addScaledVector(to, .3); const n = Math.max(3, Math.round((p.l === 2 ? 20 : 9) * A.k)), a0 = rnd(0, 6.283);
      for (let i = 0; i < n; i++) { const a = a0 + rnd(-1, 1), v = rnd(1.2, 4.6); line(at.clone(), V(Math.cos(a) * v, rnd(.2, 3.8), Math.sin(a) * v + to.z), { life: rnd(.3, .75), w: rnd(.026, .045), len: .06, g: 11, col: i % 5 ? i % 2 ? GOLD : OR : ARC }); }
      if (p.l === 2) { for (let i = 0; i < 3; i++) line(at.clone().add(V(rnd(-.2, .2), rnd(-.2, .2), 0)), V(0, 0, 0), { life: rnd(.05, .1), w: .035, len: rnd(.3, .6), dir: V(rnd(-1, 1), rnd(-1, 1), rnd(-.4, .4)).normalize(), col: ARC }); window.BLAST3 && BLAST3.glow(at, [1.1, .75, .4], .5, .5, .14); }
    }
    // 몸통이 거의 다 깎임: 등에서 불길이 이어짐
    if (low) { s.fi = (s.fi || 0) + dt * 13 * A.k; for (; s.fi >= 1; s.fi--) { const p = kit.partPoint(R, 0); kit.part3(kit.A, { x: p.x + rnd(-.22, .22), y: p.y + rnd(.1, .4), z: p.z, vx: rnd(-.1, .25), vy: rnd(.9, 1.8), vz: 0, g: 0, t: 0, life: rnd(.3, .5), size: rnd(.32, .52), grow: -.5, fl: 1, col: [[1, .9, .5], [1, .35, .1]] }); } }
  }

  /* ── 불빛: 연기와 먼지가 포구 섬광·폭발·전장 불빛을 머금고, 어두운 전장에서는 가까운 불이 기체를 비춤 ── */
  let FR = null; const NEAR = [];
  function fires(b) {   // 전장 불 자리는 불을 그리는 덩어리(maps/kit/fire-smoke.js)에서 읽음. 종류 2 = 불빛 무리
    if (FR && FR.b === b) return FR; let m = null; b.scene.traverse(o => { if (!m && o.name === 'fireFx') m = o; }); const f = b.scene.fog, c = f && f.color, L = []; FR = { b, L, t: 0, dark: c ? cl(1.6 - Math.sqrt(.3 * c.r + .59 * c.g + .11 * c.b) / CFG.lit.night, 0, 1) : 0 };
    if (m && m.geometry.attributes.iS) { const P = m.geometry.attributes.iP.array, K = m.geometry.attributes.iS.array; m.updateWorldMatrix(true, false); for (let i = 0; i < m.geometry.instanceCount; i++) if (Math.round(K[i * 4 + 2]) === 2 && K[i * 4] > .8) L.push({ p: V(P[i * 4], P[i * 4 + 1], P[i * 4 + 2]).applyMatrix4(m.matrixWorld), s: K[i * 4] * m.matrixWorld.getMaxScaleOnAxis(), sd: P[i * 4 + 3] * 40, k: 0 }); }
    return FR;
  }
  const flick = (f, t) => .82 + .12 * Math.sin(t * 11 + f.sd) + .1 * Math.sin(t * 17.3 + f.sd * 1.7) * Math.sin(t * 5.1 + f.sd);
  function light(b, dt) {
    const F = fires(b), L = CFG.lit; F.on = CFG.film && !b.cine; if (F.L.length === 0 && !F.again && (F.again = 1)) FR = null;   // 불은 첫 화면을 그릴 때 자리를 적으므로 비었으면 한 번 더 읽음
    // 연기의 바탕 밝기: 밤에는 어둡게 가라앉고 불빛이 닿는 쪽만 밝아짐. 예전에는 밤에도 낮과 같은 흰색이었음
    if (F.on) { const c = b.scene.fog && b.scene.fog.color, l = c ? .3 * c.r + .59 * c.g + .11 * c.b : 1, z = c ? cl(L.amb[0] + L.amb[1] * Math.sqrt(l), 0, 1) : 1, m = c ? Math.max(c.r, c.g, c.b, .001) : 1; LIT.A.value.set(z * (c ? .6 + .4 * c.r / m : 1), z * (c ? .6 + .4 * c.g / m : 1), z * (c ? .6 + .4 * c.b / m : 1), 1); LIVE3.dim = z; } else { LIT.A.value.set(1, 1, 1, 0); LIVE3.dim = 1; }
    if ((F.t -= dt) <= 0) { F.t = .3; const c = ['A', 'B'].map(w => b.R[w].mirror.position); for (const f of F.L) f.d = Math.min(f.p.distanceTo(c[0]), f.p.distanceTo(c[1]) + (b.S.A.spot === false ? 99 : 0)); NEAR.length = 0; NEAR.push(...F.L.slice().sort((p, q) => p.d - q.d).slice(0, 2)); }
    const lp = b.lp || [], P = LIT.P.value, C = LIT.C.value;
    for (let i = 0; i < 6; i++) { const l = lp[i]; if (!F.on || !l || !(l.intensity > .05) || l.userData.idle) { C[i].set(0, 0, 0); continue; } P[i].set(l.position.x, l.position.y, l.position.z, (l.distance || 7) * L.r); const k = Math.min(1.5, l.intensity * L.k); C[i].set(l.color.r * k, l.color.g * k, l.color.b * k); }
    for (let i = 0; i < 2; i++) { const f = NEAR[i]; if (!F.on || !f) { C[6 + i].set(0, 0, 0); continue; } const k = L.fire[1] * (.35 + .65 * F.dark) * flick(f, b.t); P[6 + i].set(f.p.x, f.p.y, f.p.z, L.fire[0] * cl(f.s / 2.2, .6, 1.5)); C[6 + i].set(k, k * .4, k * .1); }
  }
  /* 쉬는 순간 조명을 기체 곁의 불에 빌려줌(조명 수는 그대로). 폭발이 나면 바로 돌려줌 */
  function idle(l, i, dt) {
    const b = FR && FR.b, f = i < 6 && NEAR[(b && b.lp || []).length - 1 - i]; l.userData.idle = 1; if (!b || !FR.on || !(FR.dark > .2) || !f || (b.lp.length - 1 - i) >= CFG.lit.idleMax || b !== (window.__B3 && window.__B3())) { l.userData.k = 0; return 0; }
    if (l.userData.f !== f) { if ((l.userData.k = (l.userData.k || 0) - dt * 2.5) > 0) return l.userData.k * CFG.lit.idle; l.userData.f = f; l.userData.k = 0; }
    l.userData.k = Math.min(1, l.userData.k + dt * 2.5); l.position.set(f.p.x, f.p.y + .5, f.p.z); l.color.setRGB(1, .45, .14); return l.userData.k * CFG.lit.idle * FR.dark * flick(f, b.t);
  }
  /* 큰 탄이 땅에 박힘: 검은 흙기둥이 솟았다 무너지고 속에서 불씨가 비침. 기관포는 작은 흙 튐 */
  function dirt(p, big, dir) {
    const A = amt(), D = CFG.dirt, n = big ? Math.max(4, Math.round(D.n * A.k)) : 2, b = window.__B3(); if (!big && Math.random() > D.small * A.k) return;
    for (let i = 0; i < n; i++) { const u = big ? i / n : .3, v = rnd(...D.up) * (big ? .4 + .75 * u : .42), sp = (1 - u * .8) * (big ? 2.1 : .7); puff(V(p.x + rnd(-.25, .25), .15, p.z + rnd(-.25, .25)), V(rnd(-sp, sp) + dir.x * .8, v, rnd(-sp, sp) + dir.z * .8), (big ? rnd(.1, .2) : .08) * (1.5 - .9 * u), big ? rnd(.9, 1.5) : .55, { pal: 6, grow: big ? 2 : 1.6, drag: 2.3, rise: -1.6, er0: big ? .27 : .15, er1: .54, op: 1, delay: big ? .03 + .05 * u : 0 }); }
    for (let i = 0, m = Math.round((big ? 16 : 4) * A.k); i < m; i++) { const a = rnd(0, 6.283), v = rnd(.5, big ? 3.4 : 1.6); line(V(p.x, .15, p.z), V(Math.cos(a) * v, rnd(2, big ? 8.5 : 3.5), Math.sin(a) * v), { life: rnd(.4, .95), w: rnd(.026, .05), len: .05, g: 11, col: i % 3 ? OR : GOLD }); }
    if (big && CFG.dust && kit) { if (!G || G.b !== b) fogInit(b); for (let i = 0, m = Math.round(A.fog * .22); i < m; i++) { const a = i / m * 6.283 + rnd(-.3, .3); sheet(p.x, p.z, a, rnd(2, 4), { s: .7, life: .55, wait: .06 }); } }
  }

  /* ── 무너진 건물에서 바닥을 타고 퍼지는 흙먼지: 카메라를 보는 납작한 판들을 한 번에 그림 ── */
  let G = null;
  function fogInit(b) {
    const N = AMOUNT.pc.높음.cap, g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1), at = () => new T.InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(T.DynamicDrawUsage); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('iP', at()); g.setAttribute('iS', at());
    const U = { cA: { value: new T.Color() }, cB: { value: new T.Color() }, cF: { value: new T.Color() }, nf: { value: new T.Vector2(1e3, 2e3) }, lP: LIT.P, lC: LIT.C }, mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
      vertexShader: `attribute vec4 iP,iS;uniform vec4 lP[8];uniform vec3 lC[8];varying vec3 vG;varying vec2 u;varying vec4 vS;varying float vD,vN;void main(){u=position.xy;vS=vec4(iP.w,iS.z,iS.w,iS.x/iS.y);vec3 c=iP.xyz,f=cameraPosition-c;f.y=0.;f=normalize(f);vec3 r=vec3(f.z,0.,-f.x);
        vec3 w=c+r*u.x*iS.x+vec3(0.,(u.y+.42)*iS.y,0.);vec4 m=viewMatrix*vec4(w,1.);vD=-m.z;vN=smoothstep(2.5,7.,vD);vG=vec3(0.);for(int i=0;i<8;i++){float k=max(0.,1.-length(lP[i].xyz-w)/lP[i].w);vG+=lC[i]*k*k;}gl_Position=projectionMatrix*m;}`,
      fragmentShader: `varying vec3 vG;uniform vec3 cA,cB,cF;uniform vec2 nf;varying vec2 u;varying vec4 vS;varying float vD,vN;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
        void main(){vec2 q=vec2(u.x*vS.w*1.4,u.y*1.8)+vS.x*17.;float n=n2(q*1.5+vec2(vS.z*.7,-vS.z*.35))*.62+n2(q*3.3-vS.z*.4)*.38,y=u.y+.5,e=1.-smoothstep(.55,1.,abs(u.x)*2.),t=smoothstep(0.,.1,y)*(1.-smoothstep(.22+.4*n,.62+.38*n,y));
        float a=e*t*smoothstep(.18,.62,n+.22*(1.-y))*vS.y*vN;if(a<.01)discard;vec3 c=mix(mix(cB,cA,smoothstep(.25,.85,y*.7+n*.55)),cF,smoothstep(nf.x,nf.y,vD)*.7);c+=min(vG,vec3(.8))*(.35+.65*n);gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
        }` });
    const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4; m.layers.set(kit.L3); m.visible = false; g.instanceCount = 0; b.scene.add(m); G = { b, m, U, L: [], P: g.attributes.iP, S: g.attributes.iS };
    const f = b.scene.fog; if (f) { const c = f.color, l = .3 * c.r + .59 * c.g + .11 * c.b, z = .16 + .95 * Math.sqrt(l); U.cA.value.setRGB(.60 * z, .53 * z, .44 * z).lerp(c, .18); U.cB.value.setRGB(.34 * z, .30 * z, .26 * z).lerp(c, .18); U.cF.value.copy(c); }   // 전장의 하늘빛에 맞춰 낮에는 밝게, 밤에는 어둡게
  }
  function sheet(x, z, a, v, o = {}) { const F = CFG.fog, A = amt(); if (G.L.length >= A.cap) G.L.shift(); G.L.push({ x, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, w: rnd(...F.w) * (o.s || 1), h: rnd(...F.h) * (o.s || 1), t: -(o.wait || 0), life: rnd(...F.life) * (o.life || 1), a: F.a * (o.a || 1) * rnd(.75, 1), sd: Math.random() }); }
  /* p = 내려앉은 자리, hx·hz = 건물 반쪽 크기(화면 칸), k = 무너진 몫(다 무너짐 1, 위층만 .45) */
  function ground(p, hx, hz, k = 1) {
    const b = window.__B3 && window.__B3(); if (!CFG.dust || !b || !kit) return; if (!G || G.b !== b) fogInit(b); const n = Math.max(3, Math.round(amt().fog * k)), big = cl(Math.sqrt(hx * hz) / 2.2, .75, 1.5);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(-.2, .2), slow = i % 3 === 0, r = slow ? .5 : 1; sheet(p.x + Math.cos(a) * hx * r, p.z + Math.sin(a) * hz * r, a, slow ? rnd(.3, 1.2) : rnd(...CFG.fog.v) * big, { s: big * (slow ? 1.2 : 1), wait: rnd(0, .3), life: slow ? 1.15 : 1 }); }   // 셋 가운데 하나는 잔해 위에 남아 천천히 걷힘
  }
  function fogTick(dt) {
    const F = CFG.fog, P = G.P.array, S = G.S.array; let n = 0; const dr = Math.exp(-dt * F.drag);
    G.L = G.L.filter(c => { c.t += dt; if (c.t < 0) return true; if (c.t >= c.life) return false; c.vx *= dr; c.vz *= dr; c.x += (c.vx + .1) * dt; c.z += c.vz * dt; const f = c.t / c.life, g = 1 - Math.exp(-c.t * 1.3); if (n * 4 >= P.length) return true;
      P[n * 4] = c.x; P[n * 4 + 1] = 0; P[n * 4 + 2] = c.z; P[n * 4 + 3] = c.sd; S[n * 4] = c.w * (.7 + 1.1 * g); S[n * 4 + 1] = c.h * (.8 + .75 * g); S[n * 4 + 2] = c.a * Math.min(1, c.t * 5) * (1 - f * f); S[n * 4 + 3] = c.t; n++; return true; });
    G.m.geometry.instanceCount = n; G.m.visible = n > 0; if (n) { G.P.needsUpdate = G.S.needsUpdate = true; const f = G.b.scene.fog; if (f) G.U.nf.value.set(f.near, f.far); }
  }
  /* 건물 위층만 무너짐(반파): 옅게 */
  const seen = new Map(); let SS = null;
  function stages(b) { if (SS !== b.S) { SS = b.S; seen.clear(); } for (const c of b.S.covers) { const mc = b.map.covers[c.id]; if (!mc) continue; const s0 = seen.get(c.id), s = mc.stage; if (s0 === s) continue; seen.set(c.id, s); if (s0 == null || s !== 2 || s < s0 || b.cine || mc.def.type !== 'shop') continue; const C = window.RA.SIM.C; ground(V((c.x - C.arena / 2) * SC, 0, (c.y - C.depth / 2) * SC), c.w * SC / 2, c.d * SC / 2, .45); } }

  function tick(b, dt) {
    if (!kit || !b || !b.S || !b.R) return; light(b, dt); if (CFG.dust && b.map && b.map.covers) stages(b); if (G && G.b === b) { if (!CFG.dust) G.L = []; if (G.L.length || G.m.visible) fogTick(dt); }
    if (CFG.wreck && !b.cine && !b.S.over && dt > 0) for (const w of ['A', 'B']) wreck(b, w, dt);
  }
  window.LIVE3 = { CFG, AMOUNT, phone: PHONE, dim: 1, init(k) { kit = k; }, prep(b) { if (CFG.dust && (!G || G.b !== b)) fogInit(b); }, pose, hit, tick, ground, idle, stats: () => ({ fog: G ? G.L.length : 0 }) };
})();
