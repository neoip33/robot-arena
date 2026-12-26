/* 스테이지마다 다른 상대의 행동 — 2026-12-26, docs/STAGE-RIVALS.md. 시험장(lab.js, ?rival=)에서만 받는다
   boss-kits.js(정식판 보스)를 감싸, 빌드의 boss 이름이 C.foes에 있는 기체만 이 파일이 맡는다. 나머지 보스와 일반 기체는 그대로.
   상대는 있는 부품으로 조립한 보통 기체다. 피해·내구에 붙는 배율은 없고, 단단한 것은 실제 장갑 두께와 방패 때문이다.
   bulwark(끊어진 다리 방패형): 지지대를 박고(set) → 앞 부채꼴에 이어서 포격(on) → 지지대를 풂(off). 박은 동안 하체는 못 돌고 몸통만 느리게 돈다.
     옆·뒤에서 크게 맞으면 끊기고 잠시 멈춘다. 건물 뒤로 숨으면 포탄이 건물에 맞는다.
   ranger(잿빛 골목 엄폐 저격형): 건물 뒤에 숨음(hide) → 옆으로 나옴(peek) → 붉은 조준선 0.8초(tell, 끝 0.35초는 방향이 굳음) → 강한 한 발 → 잠시 서 있음(rest, 빈틈) → 다시 숨음.
     가까이 붙으면 조준 사격을 못 하고 달아난다. 조준 중에 크게 맞으면 끊긴다. 조준 사격은 건물을 못 뚫는다.
   이벤트 {type:'foe', who, k:'siege'|'snipe', st, id, ...}
     snipe: tell(x y dx dy len dur) · lock(dx dy) · fire(x y dx dy len) · hit(dmg) · break · end
     st: tell(지지대를 박음, dur r half) · lock(처음 방향이 굳음) · go(포격 시작, dur) · shell(포탄 예고 i x y r at) · land(i x y r wall) · hit(dmg) · break(끊김) · end(포격 끝, dur=푸는 시간) */
(function (root) {
  const CFG = {
    react: { 1: .95, 3: .55, 5: .3 }, ok: { 1: .5, 3: .78, 5: .93 }, look: 11,   // 자동으로 싸우는 상대편이 포탄 자리를 알아채는 시간·확률(관제 모듈 등급, boss-kits.js와 같은 값)
    bulwark: { name: '종지기', first: 2.5, gap: 4, near: 7, far: 62, tell: 1.5, lock: .4, dur: 6, off: 2.5, turn: 8, swing: 95, half: .5,
      shell: { every: .42, tell: .85, r: 4.2, dmg: 26, lead: .45, wide: 2.5, legs: .35, wall: 2 }, breakAt: 45, stag: 3 },
    ranger: { name: '순찰 저격수', first: 2, near: 16, far: 85, tell: .8, lock: .35, turn: 70, w: 1.1, dmg: 62, rest: 1.8, miss: 2.8, hide: [.8, 1.6], go: 4, peek: 2.6, breakAt: 40, stag: 1.2 },
  };
  /* 정찰·패배 화면 글(docs/WORDING.md) */
  const TEXT = { bulwark: { stage: '끊어진 다리', kind: '정면 방패형', scout: '정면 장갑이 두껍습니다. 고정 포격 중에는 선회가 느립니다.', by: '고정 포격', tip: '포격 중에는 옆과 뒤가 비어 있습니다.' },
    ranger: { stage: '잿빛 골목', kind: '엄폐 저격형', scout: '건물 뒤에 숨어 멀리서 조준 사격합니다. 가까이 붙으면 조준하지 못합니다.', by: '조준 사격', tip: '조준선이 굳은 뒤에는 방향을 바꾸지 못합니다.' },
    night: { stage: '어둑시니의 밤', kind: '어둑시니', scout: '붉은 띠를 보인 뒤 곧게 돌진합니다. 돌진이 빗나가면 한동안 서 있습니다.' } };
  const RAD = Math.PI / 180; let TKIT = null;   // 숨을 자리 찾기(battle-sim.js tacticKit)
  const make = K => {
    const { C, dist, angTo, wrap, turnTo, damagePart, coverDust, coverBetween, gradeOf, offGround, shAlive } = K, KI = root.KITS3 || require('./boss-kits.js'), base = KI.make(K), W = { ...base };
    const kit = b => b.b.boss && C.foes && C.foes[b.b.boss], r2 = v => +v.toFixed(2), other = w => w === 'A' ? 'B' : 'A';
    const say = (S, who, st, o) => S.events.push({ t: S.time, type: 'foe', who, k: kit(S[who]).shell ? 'siege' : 'snipe', st, ...o }), anc = (S, who, ph, o) => S.events.push({ t: S.time, type: 'anchor', who, ph, ...o });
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

    /* ── 엄폐 저격형 ── */
    const ray = (S, x, y, dx, dy, len) => { for (let u = 1; u <= len; u += .5) { const px = x + dx * u, py = y + dy * u; if (px < 0 || py < 0 || px > C.arena || py > C.depth) return u; for (const c of S.covers) if (c.hp > 0 && (c.tall || 3) > 3.5 && (c.w ? Math.abs(px - c.x) < c.w / 2 && Math.abs(py - c.y) < c.d / 2 : Math.hypot(px - c.x, py - c.y) < c.r)) return u; } return len; };   // 조준선이 건물에 닿는 거리
    const off = (a, q, b) => { const u = (b.x - a.x) * q.dx + (b.y - a.y) * q.dy; return [u, Math.abs((b.x - a.x) * q.dy - (b.y - a.y) * q.dx)]; };
    function snipe(S, a, b, aw, bw, dt, T) { const tt = a.tt || (a.tt = { ph: 0, next: T.first, act: null, n: 0, cd: {}, st: 'roam', t: 0 }), q = tt.act, d = dist(a, b), G = guns(a); tt.t += dt; const go = st => { tt.st = st; tt.t = 0; };
      if (!G.length || a.boom || a.shove || a.roof) { if (q) { say(S, aw, 'end', { id: q.id, why: 'lost' }); tt.act = null; } go('roam'); return false; }
      a.pat.ph = null; a.pat.next = Math.max(a.pat.next || 0, 1);   // 보통 기체의 예비 동작·대화 사격 대신 조준 사격만 씀
      if (a.spot === false) { if (q) { say(S, aw, 'end', { id: q.id, why: 'lost' }); tt.act = null; go('roam'); } return false; }
      const far = d >= T.near; if (far) for (const g of G) g.reloadT = Math.max(g.reloadT || 0, dt * 2);   // 떨어져 있을 때 포는 조준 사격에만 씀. 붙으면 급히 그냥 쏨
      if (!q) { if (a.t.stag > 0) return false; tt.next -= dt; const see = !offGround(b) && !coverBetween(S, a, b);
        if (!far) { if (tt.st !== 'run') go('run'); return false; } if (tt.st === 'run') go('hide');
        if (tt.st === 'hide') { if (!see) { tt.wait = tt.wait ?? T.hide[0] + S.R() * (T.hide[1] - T.hide[0]); tt.wait -= dt; } if (tt.wait <= 0 || tt.t > T.go) { tt.wait = null; go('peek'); } return false; }   // 숨어서 잠깐 기다림
        if (tt.st === 'peek' && tt.t > T.peek && see) go('roam'); if (tt.st === 'roam' && !see && tt.t > .4) go('peek'); tt.clear = see || offGround(b) && !coverBetween(S, a, b) ? (tt.clear || 0) + dt : 0;
        if (tt.next > 0 || tt.clear < .12 || d > T.far) return false;
        const n = angTo(a, b); a.boost = null; tt.act = { k: 'snipe', id: ++tt.n, st: 'tell', t: 0, g: n, dx: Math.cos(n), dy: Math.sin(n), hp0: a.st.takenAll, shells: [] }; const u = ray(S, a.x, a.y, Math.cos(n), Math.sin(n), T.far); a.revealT = Math.max(a.revealT ?? -9, S.time + .5); say(S, aw, 'tell', { id: tt.n, dur: T.tell, x: r2(a.x), y: r2(a.y), dx: Math.cos(n), dy: Math.sin(n), len: r2(u) }); a.vx = a.vy = 0; a.moving = false; return true; }
      q.t += dt; a.vx = a.vy = 0; a.moving = false; a.boost = null;
      if (q.st === 'rest') { if (q.t >= (q.hit ? T.rest : T.miss) * (a.hp.legs > 0 ? 1 : 1.3)) { say(S, aw, 'end', { id: q.id }); tt.act = null; tt.next = .2; go('hide'); } return true; }   // 반동을 받아 내는 동안 못 움직임. 빗나가면 더 오래
      if (a.t.stag > 0 || a.st.takenAll - q.hp0 >= T.breakAt) { a.t.stag = Math.max(a.t.stag, T.stag); say(S, aw, 'break', { id: q.id }); tt.act = null; tt.next = .6; go('hide'); return true; }
      if (q.t < T.tell - T.lock) { q.g = turnTo(q.g, angTo(a, b), T.turn * RAD * dt); q.dx = Math.cos(q.g); q.dy = Math.sin(q.g); } else if (!q.locked) { q.locked = 1; say(S, aw, 'lock', { id: q.id, dx: q.dx, dy: q.dy }); } a.hL = turnTo(a.hL, q.g, 3 * dt); a.hT = q.g;
      if (q.t < T.tell) return true; const len = ray(S, a.x, a.y, q.dx, q.dy, T.far), [u, w] = off(a, q, b); q.st = 'rest'; q.t = 0; q.hit = 0; say(S, aw, 'fire', { id: q.id, x: r2(a.x), y: r2(a.y), dx: q.dx, dy: q.dy, len: r2(u > 0 && u < len && w < T.w + (b.rad || 2) * .5 ? u : len) }); a.st.shots++;
      if (b.dead || u < 0 || u > len || w > T.w + (b.rad || 2) * .5) return true; q.hit = 1; let left = T.dmg; const sh = shAlive(b) > 0 && Math.abs(wrap(angTo(b, a) - b.hT)) < 1.1; if (sh) { const s = Math.min(b.hp.shield, left * C.shield.cut); if (s > 0) { damagePart(S, b, 'shield', s, bw, 1); left -= s; } } if (left > 0) damagePart(S, b, 'body', left, bw, 1); a.st.dealt += T.dmg; say(S, aw, 'hit', { id: q.id, dmg: T.dmg, sh: sh ? 1 : 0, x: r2(b.x), y: r2(b.y) }); return true; }
    /* 쏠 자리 찾기: 3m 칸으로 건물을 돌아가는 길을 넓혀 가다가 상대가 보이는 첫 칸을 고름. 돌려주는 것은 그 길에서 곧장 갈 수 있는 가장 먼 점 */
    function vantage(S, a, b) { const G = 3, W0 = Math.floor(C.arena / G), H0 = Math.floor(C.depth / G), cx = i => (i % W0 + .5) * G, cy = i => (Math.floor(i / W0) + .5) * G, pad = 1.6, solid = S.covers.filter(c => c.hp > 0), shut = i => { const x = cx(i), y = cy(i); return solid.some(c => c.w ? Math.abs(x - c.x) < c.w / 2 + pad && Math.abs(y - c.y) < c.d / 2 + pad : Math.hypot(x - c.x, y - c.y) < c.r + pad); };
      const s0 = Math.min(W0 - 1, Math.floor(a.x / G)) + W0 * Math.min(H0 - 1, Math.floor(a.y / G)), from = new Map([[s0, -1]]), Q = [s0]; let goal = -1, near = -1;
      for (let h = 0; h < Q.length && goal < 0; h++) { const i = Q[h], P = { x: cx(i), y: cy(i), b: {} }, D = Math.hypot(P.x - b.x, P.y - b.y); if (h && D < 80 && (D >= 26 || near < 0 && D >= 18) && !coverBetween(S, P, b)) { if (D >= 26) { goal = i; break; } near = i; }
        const gx = i % W0, gy = Math.floor(i / W0); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = gx + u, y = gy + v, n = x + W0 * y; if (x < 0 || y < 0 || x >= W0 || y >= H0 || from.has(n) || shut(n)) continue; from.set(n, i); Q.push(n); } }
      if (goal < 0) goal = near; if (goal < 0) return null; const free = i => { const x = cx(i), y = cy(i), l = Math.hypot(x - a.x, y - a.y), nx = (x - a.x) / (l || 1), ny = (y - a.y) / (l || 1); for (let u = 1; u < l; u++) for (const c of solid) if (c.w ? Math.abs(a.x + nx * u - c.x) < c.w / 2 + 1 && Math.abs(a.y + ny * u - c.y) < c.d / 2 + 1 : Math.hypot(a.x + nx * u - c.x, a.y + ny * u - c.y) < c.r + 1) return false; return true; };
      let i = goal, last = goal; while (i >= 0 && i !== s0) { last = i; if (free(i)) break; i = from.get(i); } return [cx(last), cy(last)]; }
    function sneak(S, a, b) { const tt = a.tt; if (!tt || !/hide|peek|run/.test(tt.st) || a.spot === false) return null; const v = a.L.spd * (1 - a.ld.spdCut) * (a.hp.legs > 0 ? 1 : C.move.bipedDrag) * (a.t.cold > 0 ? a.coldK : 1), to = angTo(a, b);
      if (tt.st === 'peek') {   // 쏠 자리: 상대가 보이고 곧장 걸어갈 수 있는 가장 가까운 곳(너무 가까운 자리는 피함)
        if (!coverBetween(S, a, b)) return [0, 0]; if (!tt.out || S.time > tt.outAt) { tt.outAt = S.time + .7; tt.out = vantage(S, a, b); }
        const p = tt.out; if (!p) return null; const l = Math.hypot(p[0] - a.x, p[1] - a.y) || 1; return [(p[0] - a.x) / l * v, (p[1] - a.y) / l * v]; }
      if (!tt.spot || S.time > tt.spotAt) { tt.spotAt = S.time + .5; tt.spot = TKIT && TKIT.hideSpot(S, a, b); if (tt.spot) tt.side = tt.spot[2] || tt.side || (S.R() < .5 ? 1 : -1); } const p = tt.spot; if (!p) return tt.st === 'run' ? [-Math.cos(to) * v, -Math.sin(to) * v] : null; const l = Math.hypot(p[0] - a.x, p[1] - a.y); return l < .7 ? [0, 0] : [(p[0] - a.x) / l * v, (p[1] - a.y) / l * v]; }

    W.act = (S, a, b, aw, bw, dt) => { const T = kit(a); if (!T) return base.act(S, a, b, aw, bw, dt); if (T.peek) return snipe(S, a, b, aw, bw, dt, T);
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
    W.walk = (S, a, b, aw, dt) => kit(a) ? kit(a).peek ? sneak(S, a, b) : null : base.walk(S, a, b, aw, dt);   // 방패형은 포격 사이에 보통 기체처럼 움직임
    /* 자동으로 싸우는 상대편: 떨어질 자리 안에 있으면 밖으로 걸어 나감. 옆이나 뒤로 돌아가는 판단은 사람 몫 */
    W.evade = (S, a, b, aw, dt, spd) => { if (!kit(b)) return base.evade(S, a, b, aw, dt, spd); const E = C.foes, q = b.tt && b.tt.act; a.ttFlee = 0; a.ttHold = 0; if (q && q.k === 'snipe') { const g = gradeOf(a), M = a.ttAim && a.ttAim.id === q.id ? a.ttAim : (a.ttAim = { id: q.id, ok: S.R() < E.ok[g], at: S.time + E.react[g] * (.8 + .4 * S.R()) }), [u, w] = off(b, q, a); if (q.st !== 'tell' || !M.ok || S.time < M.at || u < 0 || w > kit(b).w + (a.rad || 2)) return null; const s = q.dx * (a.y - b.y) - q.dy * (a.x - b.x) >= 0 ? 1 : -1; a.ttFlee = 1; return [-q.dy * s * spd, q.dx * s * spd]; }   // 조준선 옆으로
      if (!q || q.st !== 'on') return null; const g = gradeOf(a), M = a.ttShell || (a.ttShell = {});
      const L = q.shells.filter(h => { if (h.done || h.c) return false; const m = M[q.id + ':' + h.i] || (M[q.id + ':' + h.i] = { ok: S.R() < E.ok[g], at: S.time + E.react[g] * (.8 + .4 * S.R()) }); return m.ok && S.time >= m.at; }), bad = (x, y) => L.some(h => Math.hypot(x - h.x, y - h.y) < h.r + (a.rad || 2) * .4); if (!L.length || !bad(a.x, a.y)) return null;
      let best = null; for (let r = 2; r <= E.look && !best; r += 1.5) for (let i = 0; i < 12; i++) { const n = i * Math.PI / 6, x = a.x + Math.cos(n) * r, y = a.y + Math.sin(n) * r; if (x > 2 && y > 2 && x < C.arena - 2 && y < C.depth - 2 && !bad(x, y)) { best = [Math.cos(n), Math.sin(n)]; break; } }
      if (!best) return null; a.ttFlee = 1; return [best[0] * spd, best[1] * spd]; };
    W.phase = a => kit(a) ? 0 : base.phase(a);
    W.hurt = (S, a, part, dmg) => { const T = kit(a); if (!T) return base.hurt(S, a, part, dmg); const q = a.tt && a.tt.act; if (q && q.k === 'siege' && q.st !== 'off') { const b = S.A === a ? S.B : S.A, arc = (a.T && a.T.shieldArc || 75) * RAD; if (Math.abs(wrap(angTo(a, b) - a.hT)) > arc) q.flank += dmg; } return dmg; };   // 피해는 그대로, 방패가 못 막는 옆·뒤에서 맞은 양만 셈
    W.down = (S, a) => kit(a) ? false : base.down(S, a);
    W.attacks = n => CFG[n] ? [CFG[n].peek ? 'snipe' : 'siege'] : base.attacks(n);
    return W;
  };
  /* 어둑시니(시험장): 있는 보스(boss-ai.js)의 돌진만 바꿈. 방향이 굳은 붉은 경고 1초 뒤 돌진. 보통 사격은 쉬고 돌진을 훨씬 자주 하는 대신,
     자동으로 싸우는 내 기체는 걸어서만 피함(대시·도약은 사람 몫). 빗나가면 과열된 방열판을 열고 오래 서 있음(그동안 바디·하체 장갑이 얇아짐) */
  const NIGHT = { tell: [1.7, 1.55, 1.4], lock: 1, often: 3, miss: 4.5, vent: 220 }, GAP = [2.8, 2.3, 1.8]; let day = null;
  function night(SIM, on) { const T = SIM.C.titan; if (!T || !!day === !!on) return; if (on) { day = [T.charge, T.gap]; T.quiet = T.evade.walk = 1; T.charge = { ...T.charge, ...NIGHT }; T.gap = GAP; } else { T.quiet = T.evade.walk = 0; [T.charge, T.gap] = day; day = null; } }
  const HITS = { charge: ['돌진', '붉은 띠는 굳은 뒤 방향을 바꾸지 못하고, 빗나가면 어둑시니가 한동안 서 있습니다.'], pierce: ['관통 포격', '붉은 띠는 굳은 뒤 방향을 바꾸지 못합니다.'], rain: ['미사일 비', '붉은 원 사이는 비어 있습니다.'], stomp: ['발 구르기', '붉은 원 밖에는 닿지 않습니다.'] };
  function nightLoss(S, who) { const sum = {}; for (const e of S.events) if (e.type === 'titan' && e.who === who && e.st === 'hit') sum[e.k] = (sum[e.k] || 0) + e.dmg; const [k, v] = Object.entries(sum).sort((a, b) => b[1] - a[1])[0] || [], me = S[who === 'A' ? 'B' : 'A']; if (!HITS[k] || v < Math.max(1, me.st.takenAll) * .3) return null; const n = HITS[k][0]; return `상대의 ${n}에 당했습니다. ${HITS[k][1]}`; }
  /* 이 판에서 그 상대의 기술에 받은 피해의 몫이 크면 패배 화면에 쓸 문장 */
  function lossLine(S, who, name) { const T = TEXT[name]; if (!T) return null; if (name === 'night') return nightLoss(S, who); let hit = 0; for (const e of S.events) if (e.type === 'foe' && e.who === who && e.st === 'hit') hit += e.dmg; const me = S[who === 'A' ? 'B' : 'A']; return hit >= Math.max(1, me.st.takenAll) * .3 ? `상대의 ${T.by}에 당했습니다. ${T.tip}` : null; }
  const api = { CFG, NIGHT, TEXT, make, night, lossLine, install(SIM) { const C = SIM.C; if (!C.kits) (root.KITS3 || require('./boss-kits.js')).install(SIM); C.foes = JSON.parse(JSON.stringify(CFG)); TKIT = SIM.tacticKit; SIM.setTitan(make); return SIM; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.FOES3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
