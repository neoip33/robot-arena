/* 제목 화면 예고편 — 개발 2팀, 2026-12-23 (윤호 "배경화면을 트레일러 영상으로 만들까?")
   영상 파일이 아니라 게임 엔진이 제목 뒤에서 실제 장면을 이어서 연기함. 한 바퀴 약 24초, 어두워졌다가 처음으로 돌아감.
     land  내 1호가 젖은 도로에 불똥을 끌며 착지   (등장 콘티 slide)
     fight 내 어깨 너머 포격 → 뒤쪽 상가 붕괴 → 달리며 쏘는 옆모습
     eyes  어둠 속 붉은 눈                        (콘티 prowl)
     boss  어둑시니를 발에서 눈까지 훑어 올림      (콘티 boss)
   지킬 것: 첫 화면을 늦추지 않음(그림이 먼저, 준비되면 그 위로 스며듦). 느린 기기·움직임 줄이기 설정이면 그림 그대로. 소리는 내지 않음(제목 음악만).
     출격을 누르면 그 자리에서 끝냄. 승패·저장·화질 기억은 건드리지 않음.
   garage.js가 ready()와 stop()을, assembly-3d.html이 frame()과 cam()을 부름. 주소에 &reel=1 이면 느린 기기에서도 강제로, &reel=0 이면 끔 */
(function () {
  'use strict';
  const CFG = {
    len: { land: 3.5, hold: .9, over: 2.6, fall: 2.8, run: 2.7, eyes: 3, boss: 4.6, gap: .5 },   // 초
    fade: { in: .45, cut: .28, end: .8 },
    warm: 24,   // 뜨기 전에 어둠 속에서 나눠 준비하는 장 수
    shift: { wide: .15, tall: .27 },      // 제목 글자를 피해 기체를 오른쪽(PC)·위(폰)로 밀어 두는 몫
    slow: { fps: 22, after: 1.5, span: 3, days: 7 } };   // 뜬 뒤 after초부터 span초 동안 재서 fps보다 느리면 그림으로 돌아가고 며칠 동안 다시 시도하지 않음
  const QS = new URLSearchParams(location.search), FORCE = QS.get('reel'), KEY = 'robotArena.reelSlow', el = id => document.getElementById(id);
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
  let kit = null, on = null, token = 0;

  const CSS = `#b3d.reel{z-index:45;pointer-events:none;opacity:0}#b3d.reel>:not(#b3stage),#b3d.reel #b3stage>:not(#b3cv):not(#reelF){display:none!important}#reelF{position:absolute;inset:0;background:#05080f;opacity:0;pointer-events:none}`;
  function style() { if (!style.on) { style.on = 1; document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS })); } }

  /* 예고편이 도는 동안 효과음은 막고 제목 음악과 버튼 소리만 통과 */
  function hush() {
    const S = window.SND; if (!S || hush.keep) return; const k = hush.keep = {}, pass = n => /^(slice_|ui\.)/.test(String(n));
    for (const n of ['play', 'loop', 'music', 'musicNext', 'init', 'stopLoops', 'stopMusic', 'duck']) { if (typeof S[n] !== 'function') continue; const f = k[n] = S[n]; S[n] = n === 'init' ? (...a) => hush.by ? undefined : f.apply(S, a) : /^stop|duck/.test(n) ? () => {} : (...a) => pass(n === 'loop' ? a[1] : a[0]) ? f.apply(S, a) : undefined; }
  }
  function unhush() { const k = hush.keep, S = window.SND; if (!k) return; hush.keep = null; for (const n in k) S[n] = k[n]; }

  function able() {
    if (FORCE === '0' || !window.S2 || !window.ENTRY3 || !kit) return false; if (FORCE) return true;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches || kit.level() > 1 || kit.slowGL && kit.slowGL()) return false;   // 화질이 '높음'·'보통'으로 도는 기기만
    try { if (Date.now() < +localStorage.getItem(KEY)) return false; } catch (e) {} return true;
  }
  /* 제목이 떠 있고 부품이 준비된 뒤 garage.js가 부름. o = { map, variant, make } (make는 내 1호, 적 보통 기체, 어둑시니를 돌려줌) */
  async function ready(o) { let foe = null;
    if (on || !able() || !document.body.classList.contains('titleOn')) return; const my = ++token, dead = () => my !== token; style();
    const d = el('b3d'); d.classList.add('reel'); d.inert = true; hush(); hush.by = 1;
    try { await kit.open({ map: o.map, variant: o.variant, slice: true, reel: true, dead, make: o.make, prep: () => { foe = kit.foe(1); } }); } catch (e) { console.warn('예고편을 열지 못함', e); }
    hush.by = 0; const b = kit.B(); if (dead()) return; if (!b || !b.reel) { shut(); return; }
    let F = el('reelF'); if (!F) { F = document.createElement('div'); F.id = 'reelF'; el('b3stage').appendChild(F); }
    on = { b, F, i: -1, t: 0, T: 0, n: 0, loop: 0, S0: b.S, R0: b.R.B, foe: null, shade: 1, ft: [], last: performance.now(), p: {} }; b.Q = []; b.cine = null; on.foe = foe; veil(on);
  }
  function shut() { const d = el('b3d'); d.classList.remove('reel'); d.style.opacity = ''; d.inert = false; unhush(); }
  function stop() {
    token++; const live = !!(on && kit.B() === on.b); if (on) unveil(on, 1); on = null; if (kit && live) { const S = window.SND; kit.close(); }
    const F = el('reelF'); if (F) F.remove(); if (hush.keep || el('b3d').classList.contains('reel')) shut();
  }

  /* ── 장면 ── */
  const V = (x, y, z) => kit.V(x, y, z), pos = w => on.b.R[w].mirror.position;
  function put(S, a, c) { Object.assign(S.A, { x: a[0], y: a[1], hL: 0, hT: 0, vx: 0, vy: 0 }); Object.assign(S.B, { x: c[0], y: c[1], hL: Math.PI, hT: Math.PI, vx: 0, vy: 0 }); on.b.pv3 = null; }
  function foe(boss) {   // 상대를 보통 기체와 어둑시니 사이에서 바꿈. 둘 다 만들어 두고 보이기만 바꿔 멈칫하지 않음
    const b = on.b, R = boss ? on.foe.R : on.R0, o = boss ? on.R0 : on.foe.R; o.mirror.visible = o.shadow.visible = false; b.R.B = R; b.S = boss ? on.foe.S : on.S0; b.evIdx = b.S.events.length; b.M.ib = boss ? 1 : 0;
  }
  const show = (w, v) => { const R = on.b.R[w]; R.mirror.visible = R.shadow.visible = v; };
  function heal(S) { for (const w of ['A', 'B']) { const B = S[w]; for (const k in B.hp) B.hp[k] = Math.max(B.hp[k], B.max[k] * .55); B.dead = false; } S.over = false; }   // 도중에 쓰러지거나 부위가 떨어지지 않게
  const ROAD = 103, SHOP = ['shop2', 'shop1', 'shop4', 'shop3'];
  const LIST = [
    { n: 'land', len: () => CFG.len.land + CFG.len.hold, enter(o) { foe(false); for (const c of o.S0.covers) c.hp = c.max; put(o.S0, [92, ROAD + 2], [134, ROAD]); show('B', false); kit.cine({ k: 'entry', w: 'A', sit: 'round_start', len: CFG.len.land }); }, sim: 0, who: 'A' },
    { n: 'over', cut: 1, free: 1, len: () => CFG.len.over, enter(o) { show('A', true); show('B', true); put(o.S0, [94, ROAD + 2], [116, ROAD - 1]); }, sim: 1, fov: 40,
      tick(o, t, once) { for (let i = 0; i < 7; i++) if (once('v' + i, .2 + i * .3)) volley('A', '소구경'); const q = pos('B'); if (once('b1', .45)) kit.boom(V(q.x, 1.9, q.z), .6); if (once('b2', 1.5)) kit.boom(V(q.x - .4, 1.4, q.z + .5), .8); },
      cam(o, t) { const a = o.p.a, c = o.p.b, d = c.clone().sub(a).setY(0).normalize(), s = V(-d.z, 0, d.x), u = t / CFG.len.over; return { pos: a.clone().addScaledVector(d, -3.9 + .5 * u).addScaledVector(s, 1.75).setY(1.75 - .25 * u), look: a.clone().lerp(c, .62).setY(1.75) }; } },
    { n: 'fall', cut: 1, len: () => CFG.len.fall, enter(o) { const c = o.S0.covers.find(c => c.id === SHOP[o.loop % SHOP.length]); o.shop = c; put(o.S0, [c.x + 7, 101], [c.x - 1, 90]); o.S0.A.hL = o.S0.A.hT = -2.2; o.b.slow = .8; }, sim: .4, fov: 44,
      tick(o, t, once) {
        const c = o.shop, [x, z] = kit.w3(c.x, c.y), hx = c.w * kit.k / 2, fz = z + c.d * kit.k / 2 + .2;
        if (once('b1', .15)) { kit.boom(V(x - hx * .5, 2.9, fz), .7); c.hp = c.max * .5; } if (once('b2', .55)) { kit.boom(V(x + hx * .45, 1.9, fz), .75); c.hp = c.max * .2; }
        if (once('b3', 1.05)) { kit.boom(V(x, 1.5, fz), 1.15); c.hp = 0; o.b.shake = .55; }
      },
      cam(o, t) { const c = o.shop, [x, z] = kit.w3(c.x, c.y), u = t / CFG.len.fall; return { pos: V(x - 4.6 + 1.1 * u, .75 + .2 * u, z + 11.6 - .8 * u), look: V(x - .3, 2.5 - .4 * u, z + 2) }; } },
    { n: 'run', cut: 1, len: () => CFG.len.run, enter(o) { put(o.S0, [117, ROAD + 1], [144, ROAD]); }, sim: .85, fov: 38, k: 12,
      tick(o, t, once) { if (once('v', .4)) volley('B', '대구경'); for (let i = 0; i < 6; i++) if (once('w' + i, .7 + i * .3)) volley('A', '소구경'); },
      cam(o, t) { const a = o.p.a, u = t / CFG.len.run; return { pos: V(a.x + 3.4 - 1.6 * u, .7, a.z + 6.6 - .5 * u), look: V(a.x + .5, 1.7, a.z) }; } },
    { n: 'eyes', cut: 1, len: () => CFG.len.eyes, enter(o) { put(o.S0, [80, ROAD], [108, ROAD + 1]); show('A', false); kit.cine({ k: 'entry', w: 'B', sit: 'round_start', len: CFG.len.eyes, board: 'prowl' }); }, sim: 0, who: 'B' },
    { n: 'boss', cut: 1, len: () => CFG.len.boss + CFG.len.gap, enter(o) { foe(true); put(o.foe.S, [70, ROAD], [106, ROAD + 1]); show('A', false); kit.cine({ k: 'entry', w: 'B', sit: 'round_start', len: CFG.len.boss, board: 'boss', az: [-12, 8] }); }, sim: 0, who: 'B', back: 1.12, mid: 3, end: 1 }];
  /* 발밑 편 고리와 가림 빗금은 경기용 표시라 예고편에서는 끔 */
  function clean(R) { if (R.teamRing) R.teamRing.visible = false; if (!R.xrs) { R.xrs = new Set(); R.mirror.traverse(q => q.userData.xray && R.xrs.add(q.material)); } for (const m of R.xrs) m.visible = false; }
  /* 카메라와 기체 사이에서 화면을 막는 낮은 엄폐물은 그 장면 동안만 뺌(건물은 그대로) */
  function unblock(o, pos, look) {
    const T = pos.constructor, d = look.clone().sub(pos).setY(0), n = d.length(), e = d.normalize(), v = new T();
    for (const g of kit.covers()) { if (!g.visible || o.hid.includes(g)) continue; g.getWorldPosition(v).sub(pos); const u = v.x * e.x + v.z * e.z, w = Math.abs(v.x * e.z - v.z * e.x); if (u > -1 && u < n * .85 && w < 3.4) { g.visible = false; o.hid.push(g); } }
  }
  /* free 장면(넓은 길 한가운데)은 카메라를 자동으로 당기는 장치를 끔. 켜 두면 엄폐물이 걸릴 때마다 어깨 너머와 앞을 오가며 튐 */
  function volley(w, k) { try { kit.fire(w, k); } catch (e) {} }
  function go(i) { const o = on; if (LIST[i] && LIST[i].n === 'fall' && !o.S0.covers.some(c => SHOP.includes(c.id))) i++;   /* 넓은 서울 전장에는 상가 엄폐물이 없어 붕괴 장면에서 오류가 났음 → 건너뜀 */ unveil(o, 1); for (const g of o.hid || []) g.visible = true; o.hid = []; el('b3d').style.opacity = 1; if (i >= LIST.length) { i = 0; o.loop++; } o.i = i; o.t = 0; o.fired = {}; o.p = {}; o.held = null; o.b.stop = 0; o.b.shake = 0; o.b.slow = 1; o.b.FX = []; o.b.hc = null; LIST[i].enter(o); }

  /* 매 화면 처음에: 장면 시계, 어둠, 느린 기기 확인. 돌려주는 값은 이번 화면의 전투 계산 배속 */
  function frame(b, dt) {
    const o = on; if (!o || o.b !== b) return 0;
    if (o.i < 0) { if (!unveil(o)) o.T += dt; o.last = performance.now(); o.F.style.opacity = 1; el('b3d').style.opacity = cl(o.T / CFG.fade.in).toFixed(3); if (o.T >= CFG.fade.in) go(0); return 0; }   // 먼저 몇 장을 어둠 속에서 그려 재질을 준비한 뒤 멈춘 그림을 덮음
    const L = LIST[o.i], len = L.len(); o.t += dt; o.T += dt; heal(b.S); b.hc = null; b.FL = []; b.toast = null; b.whiteT = 0;
    if (L.tick) L.tick(o, o.t, (n, q) => o.t >= q && !o.fired[n] ? (o.fired[n] = 1) : 0);
    const C = CFG.fade, last = L.end ? C.end : C.cut, k = Math.max(1 - cl(o.t / (o.i ? C.cut : C.end)), cl((o.t - len + last) / (last * .8))); o.F.style.opacity = k.toFixed(3);
    watch(o); if (on === o && o.t >= len) go(o.i + 1); return on === o ? LIST[o.i].sim : 0;
  }
  /* 첫 장에 도시와 기체를 한꺼번에 올리면 그래픽카드가 몇 초 묶여 단추가 늦음 → 그리는 층을 비워 두었다가 어둠 속에서 한 장에 조금씩 켬. 보임·숨김은 다른 코드도 바꾸므로 안 건드림 */
  function veil(o) { o.veil = []; o.b.scene.traverse(q => { if (q.layers.mask && (q.isMesh || q.isPoints || q.isLine || q.isSprite)) { o.veil.push([q, q.layers.mask]); q.layers.mask = 0; } }); o.step = Math.max(1, Math.ceil(o.veil.length / CFG.warm)); }
  function unveil(o, all) { if (o.veil.length) { for (const [q, m] of o.veil.splice(0, all ? o.veil.length : o.step)) q.layers.mask = m; o.n = 0; return true; } return ++o.n <= 3; }
  /* 어둠 속에서 준비하는 동안에는 앞 장을 그래픽카드가 다 그린 뒤에만 다음 장을 보냄(밀린 장이 쌓이면 그만큼 화면이 굳음) */
  function wait(b) { const o = on; if (!o || o.b !== b || !o.fence) return false; const g = b.ren.getContext(); if (o.i < 0 && !g.isContextLost() && g.getSyncParameter(o.fence, g.SYNC_STATUS) !== g.SIGNALED) return true; g.deleteSync(o.fence); o.fence = null; return false; }
  function drawn(b) { const o = on; if (!o || o.b !== b || o.i >= 0) return; const g = b.ren.getContext(); o.fence = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); }
  function watch(o) {
    const now = performance.now(), d = now - o.last; o.last = now; const Q = CFG.slow; if (FORCE || o.ok || o.T < Q.after || document.hidden || d > 1500) return; o.ft.push(d); if (o.T < Q.after + Q.span) return;
    const m = o.ft.sort((a, b) => a - b)[o.ft.length >> 1]; if (1000 / m >= Q.fps) { o.ok = 1; return; }
    try { localStorage.setItem(KEY, Date.now() + Q.days * 864e5); } catch (e) {} setTimeout(stop, 0);
  }
  /* 카메라. ov = 등장 콘티가 정한 자리(없으면 이 장면의 cam). 자리를 정한 뒤 글자를 피해 화면을 옆이나 위로 밀어 둠 */
  function cam(b, ov, dt) {
    const o = on, c = b.cam; if (!o || o.b !== b || o.i < 0) return ov; const L = LIST[o.i], tall = innerWidth < innerHeight, W = b.cw || innerWidth, H = b.ch || innerHeight;
    clean(b.R.A); clean(b.R.B);
    for (const [k, w] of [['a', 'A'], ['b', 'B']]) { const q = pos(w); if (!o.p[k]) o.p[k] = q.clone(); else o.p[k].lerp(q, 1 - Math.exp(-dt * (L.k || 7))); }
    if (L.cam) { ov = L.cam(o, o.t); unblock(o, ov.pos, ov.look); ov.free = L.free; if (tall) { const v = ov.pos.clone().sub(ov.look); ov.pos.copy(ov.look).addScaledVector(v, 1.45); ov.pos.y = Math.max(.5, ov.pos.y); } c.fov = L.fov; }
    else if (ov) {
      if (tall) { const v = ov.pos.clone().sub(ov.look).multiplyScalar(L.back || 1.2); ov.pos.copy(ov.look).add(v); ov.pos.y = Math.max(.4, ov.pos.y); }   // 폰 세로: 발밑 불똥까지 글자 위로 보이게 물러남
      const e = o.held || (o.held = {}); e.pos = ov.pos.clone(); e.look = ov.look.clone(); e.fov = ENTRY3.CFG.fov; e.t = o.t; }
    else if (o.held) { const e = o.held, u = o.t - e.t; c.fov = e.fov; ov = { pos: e.pos.clone().lerp(e.look, .035 * u), look: e.look.clone() }; }   // 콘티가 끝난 자리에서 아주 천천히 다가감
    let ox = tall ? 0 : -CFG.shift.wide, oy = tall ? CFG.shift.tall : 0;
    if (tall && !L.cam && ov) {   // 폰 세로는 좁아서 기체가 옆으로 잘리기 쉬움: 기체 가운데가 글자 위 칸의 한가운데에 오게 화면을 밀어 둠
      const w = L.who, q = pos(w).clone().setY(L.mid || 1.6); c.clearViewOffset(); c.position.copy(ov.pos); c.lookAt(ov.look); c.updateProjectionMatrix(); c.updateMatrixWorld(); q.project(c); const X = cl(q.x / 2, -.45, .45), Y = cl(.23 - q.y / 2, -.1, .45);
      const m = o.p.m || (o.p.m = [X, Y]), a = 1 - Math.exp(-dt * 6); m[0] += (X - m[0]) * a; m[1] += (Y - m[1]) * a; ox = m[0]; oy = m[1];
    }
    c.setViewOffset(W, H, Math.round(ox * W), Math.round(oy * H), W, H); return ov;
  }
  window.REEL3 = { CFG, bind(k) { kit = k; }, ready, stop, jump: n => on && go(n), frame, cam, get on() { return !!on; }, wait, drawn, state: () => on && { scene: on.i < 0 ? '' : LIST[on.i].n, t: +on.t.toFixed(2), T: +on.T.toFixed(2), loop: on.loop } };
  addEventListener('keydown', e => { if (on && e.code === 'Escape') e.stopImmediatePropagation(); }, true);
})();
