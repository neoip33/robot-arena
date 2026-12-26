/* 큰 보스(키 큰 기체, b.tall)의 사냥하는 움직임과 예고 있는 공격 — 2026-12-25, docs/BOSS-NIGHT.md
   battle-sim.js 의 stepBot 이 정해진 세 곳에서 부른다: act(이번 걸음을 보스 공격이 가져감) · walk(걷는 속도) · evade(상대 기체의 피하기).
   화면은 boss-fx.js 가 titan 이벤트만 읽어 그린다. 화면 값은 계산에 들어오지 않는다. 숫자는 모두 아래 CFG(전투에서는 C.titan).
   이벤트 {type:'titan', who, k:공격, st, id, ...}
     st: tell(예고 시작) · lock(방향이 굳음) · go(본 동작) · hit(맞음) · end(끝) · break(예고 중에 크게 맞아 끊김) · phase(체력 단계) · crush(밟거나 밀어 부숨) */
(function (root) {
  const CFG = {
    on: 0,                                   // 3탄은 lab-in-trial.js 가 켬
    phase: [.66, .33],                       // 몸통 내구가 이 비율 아래로 내려가면 2·3단계
    first: 4.5, gap: [7, 5.6, 4.4],      // 첫 공격까지, 단계별 공격 사이 쉬는 시간(초)
    near: 20, speed: [3.6, 4.4, 5.6],        // 이 거리까지 걸어서 다가옴 · 단계별 걷는 속도(m/s, 키 14.5m라 보폭이 큼)
    low: 5, push: .5,                        // 이 높이 아래 엄폐물은 밟고 지나감 · 건물에 막혀 이만큼 지나면 밀어 무너뜨림
    quiet: 0,                                // 1이면 보통 사격을 쉬고 예고 있는 공격만 함(시험장 '어둑시니' 상대)
    roar: 1.9,                               // 단계가 바뀔 때 포효(이 동안 서 있음)
    breakAt: 45, breakStag: 1.8,             // 예고 동안 이만큼 피해를 받으면 공격이 끊기고 휘청(초)
    charge: { tell: [1.8, 1.6, 1.5], lock: .9, v: 34, len: 46, w: 4.6, dmg: 130, legs: .45, push: 7, rest: 1.5, pier: 2.0, miss: 0, vent: 0, often: 1 },   // 시험장 '어둑시니' 상대가 켬. miss: 빗나갔을 때 서 있는 시간(0이면 rest) · vent: 그동안 방열판이 열려 얇아지는 장갑(mm) · often: 돌진을 고르는 비중
    pierce: { tell: [2.1, 1.9, 1.75], lock: .9, len: 150, w: 2.4, dmg: 130, rest: .8, wall: .35 },     // wall: 건물을 하나 뚫을 때마다 줄어드는 몫
    rain: { tell: [1.9, 1.8, 1.7], n: [5, 7, 9], r: 5.4, dmg: 34, every: .16, spread: 20 },
    stomp: { tell: 1.1, r: 11.5, dmg: 50, push: 6, at: 9.5, rest: .7, cd: 7 },
    dark: { len: 4.6, v: 15, flank: 24, cd: 17, tell: 1.4 },                                         // 3단계: 어둠 속에서 자리를 옮겨 옆·뒤에서 돌진
    evade: { react: { 1: .95, 3: .55, 5: .3 }, ok: { 1: .5, 3: .78, 5: .93 }, pad: 1.0, look: 13, snap: .35, walk: 0 },    // 상대 기체가 알아채는 시간·확률(관제 모듈 등급)
  };
  const make = K => {
    const { C, dist, angTo, wrap, turnTo, damagePart, coverDust, coverBetween, gradeOf, offGround, shAlive } = K, W = {};
    const say = (S, who, k, st, o) => S.events.push({ t: S.time, type: 'titan', who, k, st, ...o });
    const r2 = v => +v.toFixed(2), other = w => w === 'A' ? 'B' : 'A', cx = v => Math.max(3, Math.min(C.arena - 3, v)), cy = v => Math.max(3, Math.min(C.depth - 3, v));
    const hard = c => c.max >= 9999 || c.hp >= 9999, lowC = c => (c.tall || 3) < C.titan.low;
    const near = (c, x, y, r) => c.w ? Math.hypot(Math.max(0, Math.abs(x - c.x) - c.w / 2), Math.max(0, Math.abs(y - c.y) - c.d / 2)) < r : Math.hypot(x - c.x, y - c.y) < c.r + r;
    function crush(S, who, c, how) { if (c.hp <= 0 || hard(c)) return; c.hp = 0; coverDust(S, c); S.events.push({ t: S.time, type: 'coverBroken', id: c.id }); say(S, who, 'walk', 'crush', { id: c.id, x: r2(c.x), y: r2(c.y), how }); }
    const onLane = (q, x, y, pad) => { const dx = x - q.x, dy = y - q.y, u = dx * q.dx + dy * q.dy; return u > -2 && u < q.len + pad && Math.abs(dx * q.dy - dy * q.dx) < q.w + pad; };
    const laneCover = (q, c) => { for (let u = 0; u <= q.len; u += 1.5) if (near(c, q.x + q.dx * u, q.y + q.dy * u, q.w * .8)) return u; return -1; };
    function hurt(S, a, b, bw, part, dmg, k, push, ux, uy) { if (b.dead) return;   // 방패가 앞을 보고 있으면 방패가 먼저 받음
      const face = Math.abs(wrap(angTo(b, a) - b.hT)) < 1.1, sh = shAlive(b) > 0 && face; let left = dmg;
      if (sh) { const s = Math.min(b.hp.shield, dmg * C.shield.cut); if (s > 0) { damagePart(S, b, 'shield', s, bw, 1); left -= s; } }
      if (left > 0) damagePart(S, b, part, left, bw, 1);
      a.st.dealt += dmg; say(S, other(bw), k, 'hit', { dmg: Math.round(dmg), part, sh: sh ? 1 : 0, x: r2(b.x), y: r2(b.y) });
      if (push && !offGround(b)) { b.boost = null; if (b.anchor) b.anchor = null; b.shove = { t: 0, len: push * (sh ? .5 : 1), ux, uy }; } }
    function start(S, a, b, aw, k) { const T = C.titan, D = T[k], tt = a.tt, p = tt.ph, dur = D.tell ? (Array.isArray(D.tell) ? D.tell[p] : D.tell) : 0, q = tt.act = { k, id: ++tt.n, t: 0, st: 'tell', dur, hp0: a.st.takenAll };
      const to = tt.seen || b, an = Math.atan2(to.y - a.y, to.x - a.x); tt.last = k;
      if (k === 'charge' || k === 'pierce') { if (tt.quick) { q.dur = T.dark.tell; q.quick = 1; tt.quick = 0; } Object.assign(q, { x: a.x, y: a.y, dx: Math.cos(an), dy: Math.sin(an), len: D.len, w: D.w }); }
      else if (k === 'stomp') Object.assign(q, { x: a.x, y: a.y, r: D.r });
      else if (k === 'rain') { q.pts = []; const n = D.n[p], a0 = S.R() * 6.28; for (let i = 0; i < n; i++) { const g = i ? a0 + i * 2.4 : 0, r = i ? 6.5 + (D.spread - 6.5) * Math.sqrt(i / n) : 0; q.pts.push([r2(cx(to.x + (b.vx || 0) * .5 + Math.cos(g) * r)), r2(cy(to.y + (b.vy || 0) * .5 + Math.sin(g) * r)), r2(q.dur + i * D.every)]); } q.r = D.r; }
      say(S, aw, k, 'tell', { id: q.id, dur: q.dur, lock: D.lock || 0, x: r2(q.x ?? a.x), y: r2(q.y ?? a.y), dx: q.dx, dy: q.dy, len: q.len, w: q.w, r: q.r, pts: q.pts, quick: q.quick }); }
    const done = (S, a, aw) => { const q = a.tt.act; say(S, aw, q.k, 'end', { id: q.id }); a.tt.act = null; a.tt.next = C.titan.gap[a.tt.ph]; };
    function pick(S, a, b) { if (a.tt.force) { const k = a.tt.force; a.tt.force = null; return k; }   // 검사·시험장에서 공격 하나를 골라 부를 때
      const T = C.titan, tt = a.tt, to = tt.seen || b, d = Math.hypot(to.x - a.x, to.y - a.y), wall = coverBetween(S, a, to), gun = a.guns.some(g => a.hp[g.part] > 0 && g.w.kind === '대구경'), mis = a.guns.some(g => a.hp[g.part] > 0 && g.w.kind === '미사일');
      if (d < T.stomp.at && !(tt.stompT > S.time)) { tt.stompT = S.time + T.stomp.cd; return 'stomp'; }
      if (tt.ph === 2 && !(tt.darkT > S.time)) { tt.darkT = S.time + T.dark.cd; return 'dark'; }
      const L = [], an = Math.atan2(to.y - a.y, to.x - a.x), lane = { x: a.x, y: a.y, dx: Math.cos(an), dy: Math.sin(an), len: d, w: T.charge.w }, post = S.covers.some(c => c.hp > 0 && hard(c) && laneCover(lane, c) >= 0);
      if (a.hp.legs > 0 && d > 9 && d < T.charge.len && (!post || S.R() < .25)) L.push(['charge', (wall ? 3 : 2.2) * (T.charge.often || 1)]);
      if (gun) L.push(['pierce', wall ? 3.2 : 1.6]); if (mis) L.push(['rain', b.anchor || offGround(b) || wall ? 2.6 : 1.8]);
      const M = L.filter(x => x[0] !== tt.last || x[0] === 'charge' && T.charge.often > 1), Z = M.length ? M : L; if (!Z.length) return null; let u = S.R() * Z.reduce((s, x) => s + x[1], 0); for (const x of Z) if ((u -= x[1]) <= 0) return x[0]; return Z[0][0]; }

    /* 보스 공격. true 면 이번 걸음은 걷기·보통 사격을 쉼 */
    W.act = (S, a, b, aw, bw, dt) => { const T = C.titan, tt = a.tt || (a.tt = { ph: 0, next: T.first, act: null, n: 0, last: '' });
      if (a.spot !== false) tt.seen = { x: b.x, y: b.y }; else if (!tt.seen) tt.seen = { x: C.arena / 2, y: C.depth / 2 };
      if (T.quiet) for (const g of a.guns) if (g.w.kind !== '근접') g.reloadT = Math.max(g.reloadT || 0, dt * 2);   // 예고 없는 보통 사격을 쉼. 모든 공격이 붉은 표시 뒤에 옴
      const hp = a.hp.body / a.max.body, ph = hp < T.phase[1] ? 2 : hp < T.phase[0] ? 1 : 0;
      if (ph > tt.ph && !(tt.act && tt.act.st === 'run')) { tt.ph = ph; tt.next = T.gap[ph] * .5; if (tt.act) say(S, aw, tt.act.k, 'end', { id: tt.act.id, cut: 1 }); tt.act = { k: 'roar', id: ++tt.n, t: 0, st: 'tell', dur: T.roar }; a.t.stag = 0; a.pat.ph = null; a.pat.next = 2.5; say(S, aw, 'roar', 'phase', { ph, dur: T.roar, id: tt.n }); }
      const q = tt.act; if (!q) { if (a.t.stag > 0 || a.shove) return false; tt.next -= dt; if (tt.next <= 0 && !a.pat.ph) { const k = pick(S, a, b); if (k === 'dark') { const s = S.R() < .5 ? 1 : -1, g = b.hT + s * (Math.PI * .6 + S.R() * .6); tt.act = { k, id: ++tt.n, t: 0, st: 'run', dur: T.dark.len, s, ang: g }; say(S, aw, k, 'go', { id: tt.n, dur: T.dark.len }); } else if (k) start(S, a, b, aw, k); else tt.next = 1; } return false; }
      const D = T[q.k]; q.t += dt; a.anchor = null;
      const stand = ang => { a.vx = a.vy = 0; a.moving = false; a.boost = null; if (ang != null) { a.hL = turnTo(a.hL, ang, 2.6 * dt); a.hT = turnTo(a.hT, ang, 3.4 * dt); } };
      if (q.k === 'roar') { stand(angTo(a, b)); if (q.t >= q.dur) { tt.act = null; } return true; }
      if (q.k === 'dark') { if (b.spot !== false) { b.spot = false; b.last = { x: a.x, y: a.y }; S.events.push({ t: S.time, type: 'lost', who: bw, foe: aw, x: r2(a.x), y: r2(a.y), dark: 1 }); } b.seeT = 0; b.lostT = 0; b.ttDark = 1;   // 어둠 동안은 맞아도 못 찾음
       
        if (q.t >= q.dur || q.t > 1.6 && Math.hypot(a.x - q.gx, a.y - q.gy) < 4) { b.ttDark = 0; say(S, aw, 'dark', 'end', { id: q.id }); tt.act = null; tt.quick = 1; tt.seen = { x: b.x, y: b.y }; start(S, a, b, aw, 'charge'); } return false; }
      if (q.st === 'tell') { // 예고: 크게 맞으면 끊김. 끊는 것도 피하는 방법 가운데 하나
        if (a.t.stag > 0 || a.st.takenAll - q.hp0 >= T.breakAt) { a.t.stag = Math.max(a.t.stag, T.breakStag); say(S, aw, q.k, 'break', { id: q.id, dur: T.breakStag }); tt.act = null; tt.next = T.gap[tt.ph] * .7; return false; }
        const lane = q.dx != null; if (lane && q.t < q.dur - D.lock) { const to = tt.seen, an = Math.atan2(q.dy, q.dx), an2 = turnTo(an, Math.atan2(to.y - a.y, to.x - a.x), 1.5 * dt); q.dx = Math.cos(an2); q.dy = Math.sin(an2); q.x = a.x; q.y = a.y; }
        else if (lane && !q.locked) { q.locked = 1; say(S, aw, q.k, 'lock', { id: q.id, x: r2(q.x), y: r2(q.y), dx: q.dx, dy: q.dy }); }
        if (q.k !== 'rain') stand(lane ? Math.atan2(q.dy, q.dx) : null);
        if (q.t < q.dur) return q.k !== 'rain'; q.st = 'run'; q.t = 0; say(S, aw, q.k, 'go', { id: q.id, x: r2(a.x), y: r2(a.y), dx: q.dx, dy: q.dy, len: q.len }); }
      if (q.k === 'rain') { const tt0 = q.t + q.dur; for (const p of q.pts) if (!p[3] && tt0 >= p[2]) { p[3] = 1; say(S, aw, 'rain', 'land', { id: q.id, x: p[0], y: p[1], r: D.r }); const dd = Math.hypot(b.x - p[0], b.y - p[1]); if (dd < D.r) hurt(S, a, b, bw, S.R() < .5 ? 'body' : 'legs', D.dmg * (1 - .45 * dd / D.r), 'rain');
          for (const c of S.covers) if (c.hp > 0 && !hard(c) && near(c, p[0], p[1], D.r * .6)) { c.hp = Math.max(0, c.hp - D.dmg * 2.5); if (c.hp <= 0) { c.hp = 1; crush(S, aw, c, 'rain'); } } }
        if (q.pts.every(p => p[3])) done(S, a, aw); return false; }
      if (q.k === 'stomp') { stand(); if (!q.hit) { q.hit = 1; const dd = dist(a, b); if (dd < D.r && !offGround(b) && !(b.boost && b.boost.k === 'hop')) hurt(S, a, b, bw, 'legs', D.dmg * (1 - .4 * dd / D.r), 'stomp', D.push, (b.x - a.x) / (dd || 1), (b.y - a.y) / (dd || 1)); for (const c of S.covers) if (c.hp > 0 && lowC(c) && near(c, a.x, a.y, D.r * .6)) crush(S, aw, c, 'stomp'); } if (q.t > D.rest) done(S, a, aw); return true; }
      if (q.k === 'pierce') { stand(Math.atan2(q.dy, q.dx)); if (!q.hit) { q.hit = 1; let k = 1, end = q.len; const L = S.covers.filter(c => c.hp > 0).map(c => [laneCover(q, c), c]).filter(x => x[0] >= 0).sort((x, y) => x[0] - y[0]), bu = (b.x - q.x) * q.dx + (b.y - q.y) * q.dy;
          for (const [u, c] of L) { if (hard(c)) { if ((c.tall || 9) > 8) { end = u; break; } continue; } if (u < bu) k *= 1 - (lowC(c) ? T.pierce.wall * .3 : T.pierce.wall); crush(S, aw, c, 'pierce'); }
          say(S, aw, 'pierce', 'beam', { id: q.id, x: r2(q.x), y: r2(q.y), dx: q.dx, dy: q.dy, len: r2(end) }); if (bu < end && onLane(q, b.x, b.y, (b.rad || 2) * .4)) hurt(S, a, b, bw, 'body', D.dmg * k, 'pierce', 3, q.dx, q.dy); }
        if (q.t > D.rest) done(S, a, aw); return true; }
      if (q.k === 'charge') { if (q.stop) { stand(); if (q.t > q.stop) { if (q.vent) for (const k in q.vent) a.armor[k] += q.vent[k]; done(S, a, aw); } return true; }
        const st = D.v * dt; a.x += q.dx * st; a.y += q.dy * st; a.vx = q.dx * D.v; a.vy = q.dy * D.v; a.moving = true; a.hL = a.hT = Math.atan2(q.dy, q.dx); q.run = (q.run || 0) + st; const R = (a.rad || 3.6);
        for (const c of S.covers) if (c.hp > 0 && near(c, a.x, a.y, R * .8)) { if (hard(c)) { a.x -= q.dx * st; a.y -= q.dy * st; q.stop = .1; a.t.stag = D.pier; a.vx = a.vy = 0; say(S, aw, 'charge', 'pier', { id: q.id, x: r2(c.x), y: r2(c.y), dur: D.pier }); tt.act = null; tt.next = T.gap[tt.ph]; return true; } crush(S, aw, c, 'charge'); }
        if (!q.hit && !offGround(b) && dist(a, b) < R + (b.rad || 2) + .6) { q.hit = 1; const s = q.dx * (b.y - a.y) - q.dy * (b.x - a.x) > 0 ? 1 : -1, ux = q.dx * .75 - q.dy * s * .66, uy = q.dy * .75 + q.dx * s * .66; hurt(S, a, b, bw, 'body', D.dmg * (1 - D.legs), 'charge'); if (!b.dead) hurt(S, a, b, bw, 'legs', D.dmg * D.legs, 'charge', D.push, ux, uy); }
        const edge = a.x < 4 || a.x > C.arena - 4 || a.y < 4 || a.y > C.depth - 4; a.x = Math.max(2, Math.min(C.arena - 2, a.x)); a.y = Math.max(2, Math.min(C.depth - 2, a.y));
        const past = q.run > (tt.seen ? Math.hypot(tt.seen.x - q.x, tt.seen.y - q.y) + 12 : 0) && q.run > 18; if (q.run >= D.len || edge || q.hit && q.run > 8 || past) { const miss = !q.hit && D.miss > 0; if (miss && D.vent > 0) { q.vent = {}; for (const k of ['body', 'legs']) { q.vent[k] = Math.min(a.armor[k] || 0, D.vent); a.armor[k] -= q.vent[k]; } } q.stop = miss ? D.miss : D.rest; q.t = 0; a.vx = a.vy = 0; say(S, aw, 'charge', 'stop', { id: q.id, x: r2(a.x), y: r2(a.y), dur: q.stop, miss: miss ? 1 : 0 }); } return true; }
      return false; };

    /* 걷기: 앵커 록으로 서지 않고 끝까지 쫓아감. 낮은 것은 밟고, 건물은 밀어 무너뜨리고, 고가 기둥만 돌아감 */
    W.walk = (S, a, b, aw, dt) => { const T = C.titan, tt = a.tt; if (!tt) return null; const R = a.rad || 3.6, slow = (a.hp.legs <= 0 ? .4 : 1) * (a.t.leg > 0 ? 0 : 1) * (a.t.bodyDown > 0 ? .7 : 1) * (a.t.ice > 0 ? .6 : 1) * (a.t.stick > 0 ? C.aim.phys.chem.slow.spd : 1) * (a.t.cold > 0 ? a.coldK : 1); let gx, gy, v = T.speed[tt.ph] * slow;
      if (tt.act && tt.act.k === 'dark') { const q = tt.act; if (q.gx == null) { q.gx = cx(b.x + Math.cos(q.ang) * T.dark.flank); q.gy = cy(b.y + Math.sin(q.ang) * T.dark.flank); } gx = q.gx; gy = q.gy; v = T.dark.v * slow; }
      else { const to = tt.seen || b, d = Math.hypot(to.x - a.x, to.y - a.y); if (d < T.near && a.spot !== false && !coverBetween(S, a, to)) { const s = a.zdir || 1, k = d < T.near * .6 ? -.35 : .15, u = (to.x - a.x) / d, w = (to.y - a.y) / d; const mx = C.arena / 2 - a.x, my = C.depth / 2 - a.y, m = Math.hypot(mx, my), pull = Math.min(1.1, m / 30); let hx = -w * s + u * k + mx / (m || 1) * pull, hy = u * s + w * k + my / (m || 1) * pull; const h = Math.hypot(hx, hy) || 1; gx = a.x + hx / h * 9; gy = a.y + hy / h * 9; v *= .75; }   // 가까우면 옆으로 돌며 넓은 가운데를 차지함
        else { gx = to.x; gy = to.y; } } 
      const d = Math.hypot(gx - a.x, gy - a.y); if (d < 2) return [0, 0]; let ux = (gx - a.x) / d, uy = (gy - a.y) / d;
      let stuck = null; for (const c of S.covers) if (c.hp > 0 && near(c, a.x + ux * 1.2, a.y + uy * 1.2, R + .4)) { if (hard(c)) { const s = ux * (c.y - a.y) - uy * (c.x - a.x) > 0 ? -1 : 1, nx = -uy * s, ny = ux * s; ux = ux * .15 + nx; uy = uy * .15 + ny; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n; } else if (lowC(c)) crush(S, aw, c, 'step'); else stuck = c; }
      if (stuck) { tt.pushT = (tt.pushT || 0) + dt; if (tt.pushT >= T.push) { tt.pushT = 0; crush(S, aw, stuck, 'push'); } } else tt.pushT = 0;
      return [ux * v, uy * v]; };

    /* 상대 기체: 예고를 알아채면(관제 모듈 등급에 따라 늦거나 놓침) 위험한 자리에서 가장 가까운 안전한 자리로 뜀. 직접 조종 중이면 부르지 않음 */
    W.evade = (S, a, b, aw, dt, spd) => { const T = C.titan, E = T.evade, tt = b.tt, q = tt && tt.act; a.ttFlee = 0; a.ttHold = 0; if (!q || q.k === 'dark' || q.k === 'roar' || q.st === 'run' && q.k !== 'charge' && q.k !== 'rain') return null;
      const M = a.ttRead && a.ttRead.id === q.id ? a.ttRead : (a.ttRead = { id: q.id, ok: S.R() < E.ok[gradeOf(a)], at: S.time + E.react[gradeOf(a)] * (.8 + .4 * S.R()) }); if (!M.ok || S.time < M.at || q.hit || q.stop) return null; a.ttHold = 1;   // 알아챈 뒤에는 대시를 아껴 둠
      if (q.dx != null && q.st === 'tell') { if (!q.locked) return null; M.go = M.go ?? S.time + E.react[gradeOf(a)] * E.snap; if (S.time < M.go) return null; }   // 방향이 굳기 전에 뛰면 따라오므로 굳는 순간에 뜀
      const pad = (a.rad || 2) * .7 + E.pad, bad = (x, y) => q.pts ? q.pts.some(p => !p[3] && Math.hypot(x - p[0], y - p[1]) < q.r + pad * .4) : q.r ? Math.hypot(x - q.x, y - q.y) < q.r + pad * .5 : onLane(q, x, y, pad);
      if (!bad(a.x, a.y)) { if (M.flee) { M.flee = null; } return q.pts ? null : [0, 0]; }
      if (!M.flee || Math.hypot(M.flee[0] - a.x, M.flee[1] - a.y) < 1 || bad(M.flee[0], M.flee[1])) { let best = null, bs = 1e9; for (let i = 0; i < 16; i++) for (const r of [3, 5, 7, 9, 11, E.look]) { const g = i * Math.PI / 8, x = a.x + Math.cos(g) * r, y = a.y + Math.sin(g) * r; if (r >= bs || x < 2 || y < 2 || x > C.arena - 2 || y > C.depth - 2 || bad(x, y) || S.covers.some(c => c.hp > 0 && (near(c, x, y, a.rad || 2) || near(c, (x + a.x) / 2, (y + a.y) / 2, (a.rad || 2) * .8)))) continue; bs = r; best = [x, y]; } M.flee = best; }
      if (!M.flee) return null; a.ttFlee = 1; const d = Math.hypot(M.flee[0] - a.x, M.flee[1] - a.y) || 1, ux = (M.flee[0] - a.x) / d, uy = (M.flee[1] - a.y) / d; if (!E.walk && !M.dash && !(a.boostCD > 0) && !a.anchor) { M.dash = 1; a.ttDash = { dx: ux, dy: uy }; } return [ux * spd, uy * spd]; };
    W.phase = a => a.tt ? a.tt.ph : 0;
    return W;
  };
  const api = { CFG, make, install(SIM) { SIM.C.titan = JSON.parse(JSON.stringify(CFG)); SIM.setTitan(make); return SIM; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else { root.TITAN3 = api; if (root.BattleSim) api.install(root.BattleSim); }
})(typeof window !== 'undefined' ? window : globalThis);
