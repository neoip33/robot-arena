/* 스테이지마다 다른 상대의 행동 — 2026-12-26, docs/STAGE-RIVALS.md. 시험장(lab.js, ?rival=)에서만 받는다
   boss-kits.js(정식판 보스)를 감싸, 빌드의 boss 이름이 C.foes에 있는 기체만 이 파일이 맡는다. 나머지 보스와 일반 기체는 그대로.
   상대는 있는 부품으로 조립한 보통 기체다. 피해·내구에 붙는 배율은 없고, 단단한 것은 실제 장갑 두께와 방패 때문이다.
   bulwark(끊어진 다리 방패형): 지지대를 박고(set) → 앞 부채꼴에 이어서 포격(on) → 지지대를 풂(off). 박은 동안 하체는 못 돌고 몸통만 느리게 돈다.
     옆·뒤에서 크게 맞으면 끊기고 잠시 멈춘다. 건물 뒤로 숨으면 포탄이 건물에 맞는다.
   이벤트 {type:'foe', who, k:'siege', st, id, ...}
     st: tell(지지대를 박음, dur r half) · lock(처음 방향이 굳음) · go(포격 시작, dur) · shell(포탄 예고 i x y r at) · land(i x y r wall) · hit(dmg) · break(끊김) · end(포격 끝, dur=푸는 시간) */
(function (root) {
  const CFG = {
    react: { 1: .95, 3: .55, 5: .3 }, ok: { 1: .5, 3: .78, 5: .93 }, look: 11,   // 자동으로 싸우는 상대편이 포탄 자리를 알아채는 시간·확률(관제 모듈 등급, boss-kits.js와 같은 값)
    bulwark: { name: '종지기', first: 2.5, gap: 4, near: 7, far: 62, tell: 1.5, lock: .4, dur: 6, off: 2.5, turn: 8, swing: 95, half: .5,
      shell: { every: .42, tell: .85, r: 4.2, dmg: 26, lead: .45, wide: 2.5, legs: .35, wall: 2 }, breakAt: 45, stag: 3 },
  };
  /* 정찰·패배 화면 글(docs/WORDING.md) */
  const TEXT = { bulwark: { stage: '끊어진 다리', kind: '정면 방패형', scout: '정면 장갑이 두껍습니다. 고정 포격 중에는 선회가 느립니다.', by: '고정 포격', tip: '포격 중에는 옆과 뒤가 비어 있습니다.' } };
  const RAD = Math.PI / 180;
  const make = K => {
    const { C, dist, angTo, wrap, turnTo, damagePart, coverDust, coverBetween, gradeOf, offGround, shAlive } = K, KI = root.KITS3 || require('./boss-kits.js'), base = KI.make(K), W = { ...base };
    const kit = b => b.b.boss && C.foes && C.foes[b.b.boss], r2 = v => +v.toFixed(2), other = w => w === 'A' ? 'B' : 'A';
    const say = (S, who, st, o) => S.events.push({ t: S.time, type: 'foe', who, k: 'siege', st, ...o }), anc = (S, who, ph, o) => S.events.push({ t: S.time, type: 'anchor', who, ph, ...o });
    const guns = a => a.guns.filter(g => a.hp[g.part] > 0 && g.w.kind !== '근접');
    const wall = (S, a, aw, on) => { on = !!on && shAlive(a) >= 2; if (on !== !!a.wall) { a.wall = on; S.events.push({ t: S.time, type: 'wall', who: aw, on: on ? 1 : 0, hp: Math.round(a.hp.shield), max: Math.round(a.max.shield) }); } };
    /* 지지대를 풀기 시작. why: 'done' 다 쏨 · 'break' 옆이나 뒤에서 크게 맞음 · 'legs' 하체가 부서짐 · 'guns' 포가 없음 */
    function release(S, a, aw, T, why) { const q = a.tt.act; q.st = 'off'; q.t = 0; q.shells = []; a.anchor = { ph: 'off', t: T.off, dur: T.off, hull: q.hull }; wall(S, a, aw, 0); anc(S, aw, 'off', { dur: T.off, why }); say(S, aw, why === 'break' ? 'break' : 'end', { id: q.id, dur: T.off, why }); if (why === 'break') a.t.stag = Math.max(a.t.stag, T.stag); }
    function shell(S, a, aw, T, to) {   // 포탄 하나: 살아 있는 포가 번갈아, 지금 자리와 가는 앞쪽을 번갈아 노림. 부채꼴 밖으로는 못 쏨
      const q = a.tt.act, H = T.shell, i = q.i = (q.i || 0) + 1, g = guns(a)[i % guns(a).length], k = (i % 2 ? H.lead : 0) * H.tell; let x = to.x + (to.vx || 0) * k, y = to.y + (to.vy || 0) * k; const u = S.R() * 6.283, s = Math.sqrt(S.R()) * H.wide; x += Math.cos(u) * s; y += Math.sin(u) * s;
      const d = Math.max(T.near, Math.min(T.far, Math.hypot(x - a.x, y - a.y))), n = a.hT + Math.max(-T.half, Math.min(T.half, wrap(Math.atan2(y - a.y, x - a.x) - a.hT))); let p = { x: Math.max(1, Math.min(C.arena - 1, a.x + Math.cos(n) * d)), y: Math.max(1, Math.min(C.depth - 1, a.y + Math.sin(n) * d)) };
      const c = offGround(to) && to.roof.c || coverBetween(S, a, { ...p, b: {}, elev: to.elev || 0 }); if (c) p = { x: c.x, y: c.y };   // 가는 길에 건물이 있으면 건물에 맞음. 옥상 위 상대에게는 딛고 선 건물을 무너뜨리려 함
      const h = { i, x: p.x, y: p.y, r: H.r, at: S.time + H.tell, c: c || null, gun: g.part }; q.shells.push(h); say(S, aw, 'shell', { id: q.id, i, x: r2(h.x), y: r2(h.y), r: H.r, at: r2(h.at), gun: g.part, wall: c ? 1 : 0 }); }
    function land(S, a, b, aw, bw, T, h) { const H = T.shell, q = a.tt.act; h.done = 1; say(S, aw, 'land', { id: q.id, i: h.i, x: r2(h.x), y: r2(h.y), r: H.r, gun: h.gun, wall: h.c ? 1 : 0 });
      if (h.c) { const c = h.c; if (c.hp > 0 && c.hp < 9999) { c.hp = Math.max(0, c.hp - H.dmg * H.wall); if (c.hp <= 0) { coverDust(S, c); S.events.push({ t: S.time, type: 'coverBroken', id: c.id }); } } return; }
      const d = Math.hypot(b.x - h.x, b.y - h.y); if (b.dead || offGround(b) || d > H.r + (b.rad || 2) * .3) return; let left = H.dmg * (1 - .4 * Math.min(1, d / H.r)); const all = left, sh = shAlive(b) > 0 && Math.abs(wrap(angTo(b, a) - b.hT)) < 1.1;
      if (sh) { const s = Math.min(b.hp.shield, left * C.shield.cut); if (s > 0) { damagePart(S, b, 'shield', s, bw, 1); left -= s; } } if (left > 0) damagePart(S, b, b.hp.legs > 0 && S.R() < H.legs ? 'legs' : 'body', left, bw, 1);
      a.st.dealt += all; say(S, aw, 'hit', { id: q.id, dmg: r2(all), sh: sh ? 1 : 0, x: r2(b.x), y: r2(b.y) }); }

    W.act = (S, a, b, aw, bw, dt) => { const T = kit(a); if (!T) return base.act(S, a, b, aw, bw, dt);
      const tt = a.tt || (a.tt = { ph: 0, next: T.first, act: null, n: 0, cd: {} }), q = tt.act, d = dist(a, b);
      if (!q) { if (a.t.stag > 0 || a.shove || a.roof || a.boom || a.pat.ph) return false; tt.next -= dt;
        if (tt.next > 0 || a.spot === false || a.hp.legs <= 0 || !guns(a).length || d < T.near || d > T.far || !offGround(b) && coverBetween(S, a, b)) return false;   // 앞이 트이고 상대가 보일 때만 자리를 잡음
        a.boost = null; tt.act = { k: 'siege', id: ++tt.n, st: 'tell', t: 0, hull: a.hL, flank: 0, next: 0, shells: [] }; a.anchor = { ph: 'set', t: T.tell, dur: T.tell, hull: a.hL }; anc(S, aw, 'set', { dur: T.tell }); say(S, aw, 'tell', { id: tt.n, dur: T.tell, r: T.far, half: T.half }); a.vx = a.vy = 0; a.moving = false; return true; }
      q.t += dt; a.vx = a.vy = 0; a.moving = false; a.boost = null;
      for (const g of a.guns) if (g.reloadT > 0) g.reloadT -= dt;   // 포격은 따로 실은 포탄. 원래 탄창은 그동안 채움
      if (q.st === 'off') { a.anchor = { ph: 'off', t: Math.max(0, T.off - q.t), dur: T.off, hull: q.hull }; if (q.t >= T.off) { tt.act = null; tt.next = T.gap; a.anchor = null; anc(S, aw, 'free', {}); } return true; }
      const aimAt = (v, k) => { const n = turnTo(a.hT, angTo(a, b), v * RAD * dt), w = wrap(n - q.hull), m = T.swing * RAD; a.hT = q.hull + Math.max(-m, Math.min(m, w)); };
      if (a.hp.legs <= 0) release(S, a, aw, T, 'legs'); else if (!guns(a).length) release(S, a, aw, T, 'guns'); else if (q.flank >= T.breakAt || q.st === 'tell' && a.t.stag > 0) release(S, a, aw, T, 'break');
      else if (q.st === 'tell') { a.anchor.t = Math.max(0, T.tell - q.t);
        if (q.t < T.tell - T.lock) { a.hL = q.hull = turnTo(q.hull, angTo(a, b), 40 * RAD * dt); a.anchor.hull = q.hull; aimAt(75); } else if (!q.locked) { q.locked = 1; say(S, aw, 'lock', { id: q.id }); }
        if (q.t >= T.tell) { q.st = 'on'; q.t = 0; a.anchor = { ph: 'on', t: 0, dur: T.dur, hull: q.hull, los: 0, next: 1e9 }; anc(S, aw, 'on', {}); wall(S, a, aw, 1); say(S, aw, 'go', { id: q.id, dur: T.dur }); } }
      else { a.anchor.t += dt; wall(S, a, aw, 1); aimAt(T.turn);
        q.next -= dt; if (q.next <= 0 && q.t < T.dur - T.shell.tell * .5) { q.next += T.shell.every * (guns(a).length > 1 ? 1 : 1.8); shell(S, a, aw, T, b); }   // 포 하나를 잃으면 뜸해짐
        for (const h of q.shells) if (!h.done && S.time >= h.at) land(S, a, b, aw, bw, T, h); q.shells = q.shells.filter(h => !h.done); if (q.t >= T.dur && !q.shells.length) release(S, a, aw, T, 'done'); }
      return true; };
    W.walk = (S, a, b, aw, dt) => kit(a) ? null : base.walk(S, a, b, aw, dt);   // 포격 사이에는 보통 기체처럼 움직임
    /* 자동으로 싸우는 상대편: 떨어질 자리 안에 있으면 밖으로 걸어 나감. 옆이나 뒤로 돌아가는 판단은 사람 몫 */
    W.evade = (S, a, b, aw, dt, spd) => { if (!kit(b)) return base.evade(S, a, b, aw, dt, spd); const E = C.foes, q = b.tt && b.tt.act; a.ttFlee = 0; a.ttHold = 0; if (!q || q.st !== 'on') return null; const g = gradeOf(a), M = a.ttShell || (a.ttShell = {});
      const L = q.shells.filter(h => { if (h.done || h.c) return false; const m = M[q.id + ':' + h.i] || (M[q.id + ':' + h.i] = { ok: S.R() < E.ok[g], at: S.time + E.react[g] * (.8 + .4 * S.R()) }); return m.ok && S.time >= m.at; }), bad = (x, y) => L.some(h => Math.hypot(x - h.x, y - h.y) < h.r + (a.rad || 2) * .4); if (!L.length || !bad(a.x, a.y)) return null;
      let best = null; for (let r = 2; r <= E.look && !best; r += 1.5) for (let i = 0; i < 12; i++) { const n = i * Math.PI / 6, x = a.x + Math.cos(n) * r, y = a.y + Math.sin(n) * r; if (x > 2 && y > 2 && x < C.arena - 2 && y < C.depth - 2 && !bad(x, y)) { best = [Math.cos(n), Math.sin(n)]; break; } }
      if (!best) return null; a.ttFlee = 1; return [best[0] * spd, best[1] * spd]; };
    W.phase = a => kit(a) ? 0 : base.phase(a);
    W.hurt = (S, a, part, dmg) => { const T = kit(a); if (!T) return base.hurt(S, a, part, dmg); const q = a.tt && a.tt.act; if (q && q.st !== 'off') { const b = S.A === a ? S.B : S.A, arc = (a.T && a.T.shieldArc || 75) * RAD; if (Math.abs(wrap(angTo(a, b) - a.hT)) > arc) q.flank += dmg; } return dmg; };   // 피해는 그대로, 방패가 못 막는 옆·뒤에서 맞은 양만 셈
    W.down = (S, a) => kit(a) ? false : base.down(S, a);
    W.attacks = n => CFG[n] ? ['siege'] : base.attacks(n);
    return W;
  };
  /* 이 판에서 그 상대의 기술에 받은 피해의 몫이 크면 패배 화면에 쓸 문장 */
  function lossLine(S, who, name) { const T = TEXT[name]; if (!T) return null; let hit = 0; for (const e of S.events) if (e.type === 'foe' && e.who === who && e.st === 'hit') hit += e.dmg; const me = S[who === 'A' ? 'B' : 'A']; return hit >= Math.max(1, me.st.takenAll) * .3 ? `상대의 ${T.by}에 당했습니다. ${T.tip}` : null; }
  const api = { CFG, TEXT, make, lossLine, install(SIM) { const C = SIM.C; if (!C.kits) (root.KITS3 || require('./boss-kits.js')).install(SIM); C.foes = JSON.parse(JSON.stringify(CFG)); SIM.setTitan(make); return SIM; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FOES3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
