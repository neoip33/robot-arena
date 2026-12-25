/* 정식판 보스 여섯의 행동 — 2026-12-25, docs/BOSS-KITS.md. 시험장(lab.js)에서만 받는다
   boss-ai.js(어둑시니)를 감싸, 빌드에 boss 이름이 붙은 기체만 이 파일이 맡는다. 어둑시니와 일반 기체는 그대로.
   보스마다 기종 하나를 끝까지 특화: 이무기 = 앵커 록 포대, 즈메이 = 여러 무기, 드라우그 = 이족 근접, 에이스 = 4족 고기동, 가마이타치 = 스텔스, 누리 = 관제.
   모든 공격은 예고 → 본동작. 예고 모양(shapes)이 곧 맞는 자리이고, 화면(boss-kits-fx.js)은 kit 이벤트만 읽는다.
   이벤트 {type:'kit', who, boss, k, st, id, ...}
     st: tell(예고, sh=모양들) · lock(방향이 굳음) · go(본동작) · land(모양 i가 터짐) · stop · hit · end · break(크게 맞아 끊김) · note(글자, n=NOTE 이름)
   모양 {k:'lane'|'circle'|'fan', x,y, dx,dy, len, w | r | r,half, at(예고 시작부터 초)} */
(function (root) {
  const CFG = {
    react: { 1: .95, 3: .55, 5: .3 }, ok: { 1: .5, 3: .78, 5: .93 }, snap: .35, look: 13,   // 상대 기체가 예고를 알아채는 시간·확률(관제 모듈 등급, boss-ai.js와 같은 값)
    breakAt: 45, breakStag: 1.8,
    imugi: { name: '이무기', tall: 13.9, hp: { body: 1120, legs: 730, weapon: 490, head: 420 }, phase: [.5], first: 4, gap: [2.6, 2], near: 30, speed: [6, 7],
      plant: { set: 1.6, off: 1.8, close: 17, stay: 3, cd: 5, front: .5, side: 1.15, rear: 1.5, front2: .35, blind: 4 },   // 박은 동안: 앞은 단단, 옆·뒤는 약함. 가까이 close 안에 stay초 있거나 상대를 blind초 동안 못 보면 지지대를 풀고 움직인다
      shell: { tell: 1.8, lock: .5, len: 150, w: 3.2, dmg: 160, wall: .7, rest: .7 }, wave: { tell: 2, v: 34, len: 110, w: 8, dmg: 85, push: 12, cd: 9 }, tail: { tell: 1.2, r: 13, dmg: 55, push: 9, at: 12, cd: 7 }, fog: { dur: 5, cd: 22 } },
    zmey: { name: '즈메이', tall: 14.5, hp: { body: 620, legs: 380 }, phase: [.5], first: 4.5, gap: [4, 3.2], near: 26, speed: [3.2, 3.8],
      volley: { tell: 1.9, lock: .7, every: .3, len: 130, w: 2, dmg: 62, turn: .2 }, flame: { tell: 1.4, r: 24, half: .6, dmg: 28, n: 3, every: .28, at: 23, cd: 8 }, vent: { dur: 3.2, rear: 1.6, all: 1.15, after: 2 }, plow: { tell: 1.7, lock: .8, v: 18, len: 44, w: 4.8, dmg: 100, push: 8, rest: 1.4, cd: 12 } },
    draug: { name: '드라우그', tall: 14.2, hp: { body: 480, legs: 300, shield: 320 }, phase: [.5], first: 3.5, gap: [3.8, 3], near: 9, speed: [5, 6],
      rush: { tell: 1.5, lock: .75, v: 26, len: 44, w: 4, dmg: 85, push: 12, rest: 1.2, cd: 7 }, slam: { tell: 1.45, r: 11, dmg: 80, ahead: 7, at: 17, rest: 1.6, open: 1.4 }, hook: { tell: 1.35, lock: .6, len: 48, w: 2, dmg: 28, pull: 14, rest: .5, cd: 9 }, rise: { dur: 3, back: .2, stop: .1 } },
    ace: { name: '에이스', hp: { body: 420, legs: 210 }, phase: [.5], first: 4, gap: [4.2, 3.2],
      pounce: { tell: 1.25, air: .6, r: 8, dmg: 70, push: 7, rest: 1, open: 1.4, max: 46 }, dash: { tell: 1.15, lock: .55, v: 44, len: 44, w: 3, dmg: 60, push: 6, rest: .6, again: .75 }, mist: { tell: 1.3, r: 20, half: .55, dmg: 25, stun: 2, at: 19, cd: 11 }, read: { same: 3, dur: 3, cut: .3, cd: 10 } },
    kama1: { name: '가마이타치 하나', hp: { body: 230, legs: 130 }, phase: [.5], first: 3, gap: [4, 3], stealth: [.35, .7],
      trip: { tell: 1.15, lock: .5, v: 42, len: 40, w: 2.6, dmg: 45, stag: { 이족: 1.5, '4족': .8, 캐터필러: .8 }, rest: .5 } },
    kama2: { name: '가마이타치 둘', hp: { body: 260, legs: 130 }, phase: [.5], first: 3, gap: [4, 3], stealth: [.35, .7],
      slash: { tell: 1.1, every: .42, len: 24, w: 2.4, dmg: [35, 35, 80], turn: [.35, -.35, 0], rest: 1.2, open: 1.3, at: 22 }, trip: { tell: 1.1, lock: .5, v: 40, len: 36, w: 2.4, dmg: 30, rest: .3 } },
    kama3: { name: '가마이타치 셋', hp: { body: 240, legs: 130 }, phase: [.5], first: 3.5, gap: [3.8, 3], stealth: [.35, .7],
      plate: { tell: 1.5, lock: .5, len: 70, w: 1.8, every: .22, turn: .3, dmg: 32 }, gust: { tell: 1, r: 18, half: .7, dmg: 12, push: 14, at: 14, cd: 7 }, mend: { dur: 3, heal: .09, stop: 40, cd: 14, below: .7 } },
    nuri: { name: '누리', tall: 12, hp: { body: 700, legs: 340 }, phase: [.75, .5, .25], first: 4, gap: [4, 3.7, 3.4, 3.1], near: 34, speed: [3.4, 3.6, 3.8, 4],
      drones: { tell: 1.8, lock: .7, every: .35, from: 27, len: 60, w: 2, dmg: 36 }, mark: { tell: 1.7, r: 5.2, dmg: 34, every: .18, n: 6, spread: 17 }, pulse: { tell: 1.1, r: 14, dmg: 30, push: 14, at: 13, cd: 7 }, jam: { dur: 4.5, cd: 17, near: 20, roof: 5 }, lost: { stag: 3, open: 1.3 } },
  };
  const make = K => {
    const { C, dist, angTo, wrap, turnTo, damagePart, coverDust, coverBetween, gradeOf, offGround, shAlive } = K, base = root.TITAN3 ? root.TITAN3.make(K) : require('./boss-ai.js').make(K), W = {}, walks = {};
    const kit = b => b.b.boss && C.kits && C.kits[b.b.boss], r2 = v => +v.toFixed(2), foe = w => w === 'A' ? 'B' : 'A', cx = v => Math.max(3, Math.min(C.arena - 3, v)), cy = v => Math.max(3, Math.min(C.depth - 3, v));
    const say = (S, who, a, k, st, o) => S.events.push({ t: S.time, type: 'kit', who, boss: a.b.boss, k, st, ...o }), note = (S, who, a, n) => say(S, who, a, 'note', 'note', { n });
    const hard = c => c.max >= 9999 || c.hp >= 9999, near = (c, x, y, r) => c.w ? Math.hypot(Math.max(0, Math.abs(x - c.x) - c.w / 2), Math.max(0, Math.abs(y - c.y) - c.d / 2)) < r : Math.hypot(x - c.x, y - c.y) < c.r + r;
    function crush(S, who, a, c, how) { if (c.hp <= 0 || hard(c)) return; c.hp = 0; coverDust(S, c); S.events.push({ t: S.time, type: 'coverBroken', id: c.id }); say(S, who, a, 'walk', 'crush', { x: r2(c.x), y: r2(c.y), how }); }
    /* 모양 안에 있나. 맞는 판정과 피하기가 같은 함수를 쓴다 */
    const inside = (h, x, y, pad) => { const dx = x - h.x, dy = y - h.y; if (h.k === 'circle') return Math.hypot(dx, dy) < h.r + pad; if (h.k === 'fan') { const d = Math.hypot(dx, dy); return d < h.r + pad && (d < pad + 1 || Math.abs(wrap(Math.atan2(dy, dx) - Math.atan2(h.dy, h.dx))) < h.half + pad / Math.max(4, d)); } const u = dx * h.dx + dy * h.dy; return u > -2 && u < h.len + pad && Math.abs(dx * h.dy - dy * h.dx) < h.w + pad; };
    const laneCover = (h, c) => { for (let u = 0; u <= h.len; u += 1.5) if (near(c, h.x + h.dx * u, h.y + h.dy * u, h.w * .7)) return u; return -1; };
    const aim = (a, to, off) => { const g = Math.atan2(to.y - a.y, to.x - a.x) + (off || 0); return { dx: Math.cos(g), dy: Math.sin(g) }; };
    const lane = (a, to, D, off, at) => ({ k: 'lane', x: a.x, y: a.y, ...aim(a, to, off), len: D.len, w: D.w, off: off || 0, at });
    function hurt(S, a, b, bw, part, dmg, k, push, ux, uy) { if (b.dead) return false;   // 앞을 보는 방패가 먼저 받음
      const sh = shAlive(b) > 0 && Math.abs(wrap(angTo(b, a) - b.hT)) < 1.1; let left = dmg; if (sh) { const s = Math.min(b.hp.shield, dmg * C.shield.cut); if (s > 0) { damagePart(S, b, 'shield', s, bw, 1); left -= s; } }
      if (left > 0) damagePart(S, b, part, left, bw, 1); a.st.dealt += dmg; a.tt.landed = (a.tt.landed || 0) + 1; say(S, foe(bw), a, k, 'hit', { dmg: Math.round(dmg), part, sh: sh ? 1 : 0, x: r2(b.x), y: r2(b.y) });
      if (push && !offGround(b)) { b.boost = null; b.anchor = null; b.shove = { t: 0, len: Math.abs(push) * (sh ? .5 : 1), ux: push < 0 ? -ux : ux, uy: push < 0 ? -uy : uy }; } return !sh; }
    const lose = (S, b, bw, a, aw) => { if (b.spot !== false) { b.spot = false; b.last = { x: a.x, y: a.y }; S.events.push({ t: S.time, type: 'lost', who: bw, foe: aw, x: r2(a.x), y: r2(a.y), dark: 1 }); } b.seeT = 0; b.lostT = 0; b.ttDark = 1; };
    const dir = (a, b) => { const d = dist(a, b) || 1; return [(b.x - a.x) / d, (b.y - a.y) / d]; }, alive = a => a.guns.filter(g => a.hp[g.part] > 0);
    const wait = (tt, k) => tt.cd[k] > tt.now, used = (tt, k, s) => { tt.cd[k] = tt.now + s; };

    /* 보스마다: pick(다음 행동) · moves[이름](예고 모양) · land(모양 하나가 터질 때) · 특수 상태 */
    const KIT = {
      imugi: {
        step(S, a, b, aw, bw, dt, T, tt) { const P = T.plant, d = dist(a, b), pl = tt.plant; if (tt.fog && tt.now < tt.fog) lose(S, b, bw, a, aw); else if (tt.fog) { tt.fog = 0; b.ttDark = 0; say(S, aw, a, 'fog', 'end', {}); }
          if (!pl) { if (d > P.close && a.spot !== false && a.hp.legs > 0 && !tt.act && !wait(tt, 'plant') && tt.now > 2 && !(a.t.stag > 0)) { tt.plant = { st: 'set', t: 0, ang: angTo(a, b), near: 0 }; say(S, aw, a, 'plant', 'go', { dur: P.set }); note(S, aw, a, 'plant'); } return; }
          pl.t += dt; if (pl.st === 'set' && pl.t >= P.set) { pl.st = 'on'; say(S, aw, a, 'plant', 'on', {}); } if (pl.st === 'on') { a.hL = turnTo(a.hL, pl.ang, 1.5 * dt); pl.near = d < P.close ? pl.near + dt : Math.max(0, pl.near - dt); pl.lost = a.spot === false ? (pl.lost || 0) + dt : 0; if (a.hp.legs <= 0 || (pl.near > P.stay || pl.lost > P.blind) && !tt.act) { pl.st = 'off'; pl.t = 0; say(S, aw, a, 'plant', 'off', { dur: P.off, broke: a.hp.legs <= 0 ? 1 : 0 }); note(S, aw, a, a.hp.legs <= 0 ? 'legs' : 'unplant'); } } else if (pl.st === 'off' && pl.t >= P.off) { tt.plant = null; used(tt, 'plant', P.cd); } },
        hurt(S, a, part, dmg, T, tt) { const pl = tt.plant, P = T.plant; if (!pl || part === 'head' || part === 'shield') return dmg; const b = S.A === a ? S.B : S.A, g = Math.abs(wrap(angTo(a, b) - a.hL)); if (pl.st === 'off') return dmg * P.rear; return dmg * (g < Math.PI / 4 ? tt.ph ? P.front2 : P.front : g > Math.PI * .75 ? P.rear : P.side); },
        still: tt => !!tt.plant,
        pick(S, a, b, T, tt, d) { const pl = tt.plant; if (pl && pl.st !== 'on') return null; if (d < T.tail.at && !wait(tt, 'tail')) return 'tail'; if (tt.ph && !wait(tt, 'fog') && d > 20) return 'fog'; if (!wait(tt, 'wave') && d > 18) return 'wave'; return pl && a.hp.weapon > 0 ? 'shell' : d < 40 ? null : 'shell'; },
        moves: { shell: (S, a, b, to, D) => [lane(a, to, D, 0, D.tell)], wave: (S, a, b, to, D) => [{ ...lane(a, to, D, 0, D.tell), wave: D.v }], tail: (S, a, b, to, D) => [{ k: 'circle', x: a.x, y: a.y, r: D.r, at: D.tell }], fog(S, a, b, to, D, tt) { tt.fog = tt.now + D.dur; used(tt, 'fog', D.cd); return 0; } },
      },
      zmey: {
        pick(S, a, b, T, tt, d) { if (tt.shot >= T.vent.after) { tt.shot = 0; return 'vent'; } if (tt.ph && !wait(tt, 'plow') && a.hp.legs > 0 && d < T.plow.len && d > 9) return 'plow'; tt.shot = (tt.shot || 0) + 1; return d < T.flame.at && !wait(tt, 'flame') ? 'flame' : alive(a).length ? 'volley' : 'plow'; },
        hurt(S, a, part, dmg, T, tt) { if (!(tt.act && tt.act.k === 'vent')) return dmg; const b = S.A === a ? S.B : S.A; return dmg * (Math.abs(wrap(angTo(a, b) - a.hT)) > Math.PI / 2 ? T.vent.rear : T.vent.all); },
        moves: { volley: (S, a, b, to, D) => alive(a).slice(0, 3).map((g, i) => ({ ...lane(a, to, D, [0, D.turn, -D.turn][i], D.tell + i * D.every), gun: g.part })),
          flame: (S, a, b, to, D) => Array.from({ length: D.n }, (_, i) => ({ k: 'fan', x: a.x, y: a.y, ...aim(a, to), r: D.r, half: D.half, at: D.tell + i * D.every, off: 0 })), plow: (S, a, b, to, D) => [{ ...lane(a, to, D, 0, D.tell), run: 1 }], vent: () => 0 },
      },
      draug: {
        pick(S, a, b, T, tt, d) { if (d < T.slam.at && tt.last !== 'slam') return 'slam'; if (d > 14 && !wait(tt, 'hook') && a.hp.weapon > 0) return 'hook'; if (d > 9 && !wait(tt, 'rush') && a.hp.legs > 0) return 'rush'; return d < T.slam.at ? 'slam' : null; },
        moves: { rush: (S, a, b, to, D) => [{ ...lane(a, to, D, 0, D.tell), run: 1 }], hook: (S, a, b, to, D) => [lane(a, to, D, 0, D.tell)], slam: (S, a, b, to, D) => { const g = aim(a, to), u = Math.min(D.ahead, dist(a, to)); return [{ k: 'circle', x: a.x + g.dx * u, y: a.y + g.dy * u, r: D.r, at: D.tell }]; } },
        /* 한 번 다시 일어남. 일어나는 동안 크게 맞으면 그대로 끝 */
        down(S, a, T, tt, aw) { const R = T.rise; if (!tt.rose) { tt.rose = 1; a.hp.body = 1; a.t.stag = 0; tt.act = { k: 'rise', id: ++tt.n, t: 0, st: 'run', dur: R.dur, hp0: a.st.takenAll, sh: [] }; say(S, aw, a, 'rise', 'go', { id: tt.n, dur: R.dur }); note(S, aw, a, 'rise'); return true; }
          if (tt.act && tt.act.k === 'rise' && a.st.takenAll - tt.act.hp0 < a.max.body * R.stop) { a.hp.body = 1; return true; } if (tt.act && tt.act.k === 'rise') note(S, aw, a, 'risecut'); return false; },
      },
      ace: {
        step(S, a, b, aw, bw, dt, T, tt) { const R = T.read; for (tt.ev = tt.ev || 0; tt.ev < S.events.length; tt.ev++) { const e = S.events[tt.ev]; if (e.type !== 'aimClose' || !e.used || e.who === aw) continue; tt.same = e.used === tt.lastAmmo ? (tt.same || 1) + 1 : 1; tt.lastAmmo = e.used; if (tt.same >= R.same && a.hp.head > 0 && !wait(tt, 'read')) { used(tt, 'read', R.cd); tt.guard = tt.now + R.dur; tt.same = 0; say(S, aw, a, 'read', 'go', { dur: R.dur }); note(S, aw, a, 'read'); } }
          if (a.hp.head <= 0 && !tt.blind) { tt.blind = 1; tt.guard = 0; note(S, aw, a, 'blind'); } },
        hurt: (S, a, part, dmg, T, tt) => tt.guard > tt.now && part !== 'shield' ? dmg * T.read.cut : dmg,
        pick(S, a, b, T, tt, d) { if (d < T.mist.at && !wait(tt, 'mist')) return 'mist'; if (a.hp.legs <= 0) return a.hp.weapon > 0 && !wait(tt, 'mist') ? 'mist' : null; return tt.last !== 'pounce' && d < T.pounce.max && d > 10 ? 'pounce' : d < T.dash.len + 6 ? 'dash' : null; },
        moves: { pounce: (S, a, b, to, D) => [{ k: 'circle', x: to.x, y: to.y, r: D.r, at: D.tell + D.air, jump: 1 }], dash: (S, a, b, to, D) => [{ ...lane(a, to, D, 0, D.tell), run: 1 }], mist: (S, a, b, to, D) => [{ k: 'fan', x: a.x, y: a.y, ...aim(a, to), r: D.r, half: D.half, at: D.tell, off: 0 }] },
      },
      kama1: { pick: (S, a, b, T, tt, d) => d < T.trip.len + 4 && a.hp.legs > 0 ? 'trip' : null, moves: { trip: (S, a, b, to, D) => [{ ...lane(a, to, D, 0, D.tell), run: 1 }] } },
      kama2: { pick: (S, a, b, T, tt, d) => d < T.slash.at ? 'slash' : d < T.trip.len && a.hp.legs > 0 ? 'trip' : null, moves: { slash: (S, a, b, to, D) => D.dmg.map((_, i) => lane(a, to, D, D.turn[i], D.tell + i * D.every)), trip: (S, a, b, to, D) => [{ ...lane(a, to, D, 0, D.tell), run: 1 }] } },
      kama3: { pick(S, a, b, T, tt, d) { if (a.hp.body < a.max.body * T.mend.below && !wait(tt, 'mend') && d > 12) return 'mend'; if (d < T.gust.at && !wait(tt, 'gust')) return 'gust'; return d < T.plate.len ? 'plate' : null; },
        moves: { plate: (S, a, b, to, D) => [-1.5, -.5, .5, 1.5].map((q, i) => lane(a, to, D, q * D.turn, D.tell + i * D.every)), gust: (S, a, b, to, D) => [{ k: 'fan', x: a.x, y: a.y, ...aim(a, to), r: D.r, half: D.half, at: D.tell, off: 0 }], mend: () => 0 } },
      nuri: {
        step(S, a, b, aw, bw, dt, T, tt) { if (a.hp.head <= 0 && !tt.deaf) { tt.deaf = 1; note(S, aw, a, 'deaf'); } if (!tt.jam) return; const d = dist(a, b), seen = a.hp.head <= 0 || d < T.jam.near || (b.elev || 0) > T.jam.roof; if (tt.now < tt.jam && !seen) return lose(S, b, bw, a, aw); tt.jam = 0; b.ttDark = 0; say(S, aw, a, 'jam', 'end', {}); if (seen) note(S, aw, a, 'unjam'); },
        hurt: (S, a, part, dmg, T, tt) => tt.openT > tt.now ? dmg * T.lost.open : dmg,
        phase(S, a, aw, T, tt) { const left = 4 - tt.ph; say(S, aw, a, 'drone', 'lost', { left, dur: T.lost.stag }); note(S, aw, a, 'drone' + left); a.t.stag = Math.max(a.t.stag, T.lost.stag); tt.openT = tt.now + T.lost.stag; },   // 내구가 4분의 1 줄 때마다 드론 하나가 떨어지고 3초 멈춤
        pick(S, a, b, T, tt, d) { if (d < T.pulse.at && !wait(tt, 'pulse')) return 'pulse'; if (!wait(tt, 'jam') && a.hp.head > 0 && d > T.jam.near + 6) return 'jam'; return tt.last === 'drones' ? 'mark' : 'drones'; },
        moves: { drones(S, a, b, to, D, tt) { const n = 4 - tt.ph, g0 = S.R() * 6.28; return Array.from({ length: n }, (_, i) => { const g = g0 + i * 6.283 / n, p = { x: to.x + Math.cos(g) * D.from, y: to.y + Math.sin(g) * D.from }, q = { x: to.x + (b.vx || 0) * .5 * i, y: to.y + (b.vy || 0) * .5 * i }; return { k: 'lane', x: p.x, y: p.y, ...aim(p, q), len: D.len, w: D.w, at: D.tell + i * D.every, drone: i }; }); },
          mark(S, a, b, to, D) { const g0 = S.R() * 6.28; return Array.from({ length: D.n }, (_, i) => { const r = i ? 6.5 + (D.spread - 6.5) * Math.sqrt(i / D.n) : 0, g = g0 + i * 2.4; return { k: 'circle', x: cx(to.x + Math.cos(g) * r), y: cy(to.y + Math.sin(g) * r), r: D.r, at: D.tell + i * D.every }; }); },
          pulse: (S, a, b, to, D) => [{ k: 'circle', x: a.x, y: a.y, r: D.r, at: D.tell }], jam(S, a, b, to, D, tt, aw) { tt.jam = tt.now + D.dur; used(tt, 'jam', D.cd); return 0; } },
      },
    };
    const copy = sh => sh.map(h => ({ k: h.k, x: r2(h.x), y: r2(h.y), dx: h.dx, dy: h.dy, len: h.len, w: h.w, r: h.r, half: h.half, at: h.at, ...(h.wave ? { wave: h.wave } : {}), ...(h.run ? { run: 1 } : {}), ...(h.drone != null ? { drone: h.drone } : {}) }));
    const end = (S, a, aw, T, cut) => { const tt = a.tt, q = tt.act; say(S, aw, a, q.k, 'end', { id: q.id, cut }); tt.act = null; tt.next = T.gap[Math.min(tt.ph, T.gap.length - 1)]; };
    function start(S, a, b, aw, k, T, tell) { const tt = a.tt, D = T[k], to = tt.seen || b, sh = KIT[a.b.boss].moves[k](S, a, b, to, D, tt, aw); if (D.cd) used(tt, k, D.cd); tt.last = k; if (!sh && !D.dur) return;
      const dt0 = tell && sh ? D.tell - tell : 0; if (dt0) for (const h of sh) h.at -= dt0; const q = tt.act = { k, id: ++tt.n, t: 0, st: sh ? 'tell' : 'run', dur: sh ? D.tell - dt0 : D.dur, hp0: a.st.takenAll, sh: sh || [], again: tell ? 1 : 0 };
      if (/^(fog|jam)$/.test(k)) { tt.act = null; tt.next = 1.2; say(S, aw, a, k, 'go', { dur: D.dur }); note(S, aw, a, k); return; }
      if (sh) { say(S, aw, a, k, 'tell', { id: q.id, dur: q.dur, sh: copy(sh) }); a.revealT = Math.max(a.revealT ?? -9, S.time + .4); } else { say(S, aw, a, k, 'go', { id: q.id, dur: q.dur }); note(S, aw, a, k); } }
    const stand = (a, ang, dt) => { a.vx = a.vy = 0; a.moving = false; a.boost = null; if (ang != null) { if (!(a.tt.plant)) a.hL = turnTo(a.hL, ang, 3 * dt); a.hT = turnTo(a.hT, ang, 4 * dt); } };
    /* 모양 하나가 터짐 */
    function land(S, a, b, aw, bw, q, h, i, T) { const D = T[q.k], boss = a.b.boss; h.done = 1; let cut = h.len, k = 1;
      if (h.k === 'lane') { const bu = (b.x - h.x) * h.dx + (b.y - h.y) * h.dy, blade = boss === 'kama2' || q.k === 'plate' || q.k === 'hook'; for (const [u, c] of S.covers.filter(c => c.hp > 0 && (c.tall || 3) > 3).map(c => [laneCover(h, c), c]).filter(x => x[0] >= 0).sort((x, y) => x[0] - y[0])) { if (hard(c) || blade || h.drone != null) { if ((c.tall || 9) > 7) { cut = u; break; } continue; } if (q.k === 'shell' || q.k === 'volley') { if (u < bu) k *= 1 - (D.wall || .5); crush(S, aw, a, c, q.k); } } if (bu > cut + 1) k = 0; }
      const hit = k > 0 && inside(h, b.x, b.y, (b.rad || 2) * .4) && !(h.k !== 'lane' && offGround(b) && q.k !== 'mist' && q.k !== 'mark'); say(S, aw, a, q.k, 'land', { id: q.id, i, x: r2(h.x), y: r2(h.y), dx: h.dx, dy: h.dy, len: cut == null ? 0 : r2(cut), r: h.r });
      if (h.k === 'circle') for (const c of S.covers) if (c.hp > 0 && (c.tall || 3) < 5 && near(c, h.x, h.y, h.r * .6)) crush(S, aw, a, c, q.k);
      if (!hit) return; const [ux, uy] = dir(a, b), n = Array.isArray(D.dmg) ? D.dmg[i] : D.dmg, far = h.k === 'circle' ? 1 - .4 * Math.min(1, Math.hypot(b.x - h.x, b.y - h.y) / h.r) : 1, part = /^(tail|slam|pounce|flame)$/.test(q.k) ? (S.R() < .5 ? 'legs' : 'body') : q.k === 'mist' ? 'head' : 'body';
      const clean = hurt(S, a, b, bw, part, n * k * far, q.k, D.pull ? -D.pull : D.push, ux, uy); if (clean && D.stun && !b.dead) b.t.head = Math.max(b.t.head, D.stun); }

    W.act = (S, a, b, aw, bw, dt) => { const T = kit(a); if (!T) return a.b.tall ? base.act(S, a, b, aw, bw, dt) : false; const M = KIT[a.b.boss], tt = a.tt || (a.tt = { ph: 0, next: T.first, act: null, n: 0, last: '', cd: {} }); tt.now = S.time;
      if (a.spot !== false) tt.seen = { x: b.x, y: b.y }; else if (!tt.seen) tt.seen = { x: C.arena / 2, y: C.depth / 2 };
      if (T.stealth && C.bodyType.shadow) C.bodyType.shadow.stealth = T.stealth[a.hp.body < a.max.body * .5 ? 1 : 0];   // 위장막이 찢어지면 덜 숨음
      const hp = a.hp.body / a.max.body, ph = T.phase.filter(p => hp < p).length; if (ph > tt.ph && !(tt.act && tt.act.k === 'rise')) { tt.ph++; if (M.phase) { if (tt.act) end(S, a, aw, T, 1); M.phase(S, a, aw, T, tt); } else { say(S, aw, a, 'phase', 'phase', { ph: tt.ph }); note(S, aw, a, T.stealth ? 'veil' : 'phase'); } }
      if (M.step) M.step(S, a, b, aw, bw, dt, T, tt);
      const q = tt.act; if (!q) { if (a.t.stag > 0 || a.shove || a.roof && a.roof.ph !== 'on') return false; tt.next -= dt; if (tt.next <= 0 && !a.pat.ph) { const d = Math.hypot(tt.seen.x - a.x, tt.seen.y - a.y), k = tt.force || M.pick(S, a, b, T, tt, d); tt.force = null; if (k) start(S, a, b, aw, k, T); else tt.next = .6; } return !!tt.act && tt.act.k !== 'mark' && tt.act.k !== 'drones'; }
      const D = T[q.k] || {}; q.t += dt; if (!M.still) a.anchor = null;
      if (q.k === 'rise') { stand(a, null, dt); if (q.t >= q.dur) { a.hp.body = a.max.body * T.rise.back; a.dead = false; end(S, a, aw, T); tt.next = 1; note(S, aw, a, 'risen'); } return true; }
      if (q.st === 'run' && !q.sh.length) { stand(a, angTo(a, b), dt); if (q.k === 'mend') { if (a.st.takenAll - q.hp0 >= D.stop) { note(S, aw, a, 'mendcut'); a.t.stag = Math.max(a.t.stag, 1); end(S, a, aw, T, 1); return true; } a.hp.body = Math.min(a.max.body, a.hp.body + a.max.body * D.heal * dt / D.dur); } if (q.t >= q.dur) end(S, a, aw, T); return true; }
      const h0 = q.sh[0], free = /^(mark|drones)$/.test(q.k);   // 멀리서 부르는 공격: 걸으면서
      if (q.st === 'tell') { if (!q.again && (a.t.stag > 0 || a.st.takenAll - q.hp0 >= C.kits.breakAt)) { a.t.stag = Math.max(a.t.stag, C.kits.breakStag); say(S, aw, a, q.k, 'break', { id: q.id }); tt.act = null; tt.next = T.gap[Math.min(tt.ph, T.gap.length - 1)] * .7; return false; }
        if (h0.dx != null && !free) { const lock = D.lock || .5; if (q.t < q.dur - lock) { const g = turnTo(q.g ?? (q.g = Math.atan2(h0.dy, h0.dx) - (h0.off || 0)), Math.atan2(tt.seen.y - a.y, tt.seen.x - a.x), 1.6 * dt); q.g = g; for (const h of q.sh) { h.x = a.x; h.y = a.y; h.dx = Math.cos(g + (h.off || 0)); h.dy = Math.sin(g + (h.off || 0)); } } else if (!q.locked) { q.locked = 1; say(S, aw, a, q.k, 'lock', { id: q.id, sh: copy(q.sh) }); } } else if (!q.locked && q.t > .15) q.locked = 1;
        if (!free) stand(a, h0.dx != null ? Math.atan2(h0.dy, h0.dx) : h0.jump ? angTo(a, h0) : null, dt); if (q.t < q.dur) return !free; q.st = 'run'; q.r0 = q.t; q.x = a.x; q.y = a.y; if (a.b.bodyType === 'shadow') a.revealT = S.time + 2.5; say(S, aw, a, q.k, 'go', { id: q.id, x: r2(a.x), y: r2(a.y), dx: h0.dx, dy: h0.dy }); }
      if (h0.run) { if (q.stop) { stand(a, null, dt); if (q.t > q.stop) { if (D.again && tt.ph && !q.again) { end(S, a, aw, T); start(S, a, b, aw, q.k, T, D.again); } else end(S, a, aw, T); } return true; }   // 몸이 띠를 따라 달림
        const st = D.v * dt, R = a.rad || 2.4; q.run = (q.run || 0) + st; a.x += h0.dx * st; a.y += h0.dy * st; a.vx = h0.dx * D.v; a.vy = h0.dy * D.v; a.moving = true; a.hL = a.hT = Math.atan2(h0.dy, h0.dx); let halt = 0;
        for (const c of S.covers) if (c.hp > 0 && near(c, a.x, a.y, R * .8)) { if (hard(c) || !a.b.tall && (c.tall || 3) > 4) { a.x -= h0.dx * st; a.y -= h0.dy * st; a.vx = a.vy = 0; a.t.stag = 1.8; say(S, aw, a, q.k, 'stop', { id: q.id, x: r2(a.x), y: r2(a.y), wall: 1 }); note(S, aw, a, 'crash'); end(S, a, aw, T, 1); return true; } if (a.b.tall) crush(S, aw, a, c, q.k); }
        if (!h0.done && !offGround(b) && dist(a, b) < R + (b.rad || 2) + .6) { h0.done = 1; const s = h0.dx * (b.y - a.y) - h0.dy * (b.x - a.x) > 0 ? 1 : -1, clean = hurt(S, a, b, bw, q.k === 'trip' ? 'legs' : 'body', D.dmg, q.k, D.push, h0.dx * .8 - h0.dy * s * .6, h0.dy * .8 + h0.dx * s * .6); if (clean && D.stag && !b.dead) b.t.stag = Math.max(b.t.stag, D.stag[b.b.legs] || 1); }
        if (a.x < 4 || a.x > C.arena - 4 || a.y < 4 || a.y > C.depth - 4) halt = 1; a.x = Math.max(2, Math.min(C.arena - 2, a.x)); a.y = Math.max(2, Math.min(C.depth - 2, a.y)); if (q.run >= D.len || halt || q.run > 16 && q.run > Math.hypot(tt.seen.x - q.x, tt.seen.y - q.y) + 10) { q.stop = D.rest; q.t = 0; h0.done = 1; a.vx = a.vy = 0; say(S, aw, a, q.k, 'stop', { id: q.id, x: r2(a.x), y: r2(a.y) }); } return true; }
      if (h0.jump) { const u = Math.min(1, (q.t - q.r0) / D.air); a.x = q.x + (h0.x - q.x) * u; a.y = q.y + (h0.y - q.y) * u; a.vx = a.vy = 0; a.boost = u < 1 ? { k: 'hop', t: q.t - q.r0, dur: D.air, dx: 0, dy: 0, v: .001, h: 4 * 9 * u * (1 - u), hh: 9 } : null; }
      for (const [i, h] of q.sh.entries()) if (!h.done && q.t >= h.at) { if (h.gun && a.hp[h.gun] <= 0) { h.done = 1; continue; } if (h.wave) { h.u = (h.u || 0) + h.wave * dt; if (!h.shown) { h.shown = 1; say(S, aw, a, q.k, 'wave', { id: q.id, x: r2(h.x), y: r2(h.y), dx: h.dx, dy: h.dy, w: h.w, len: h.len, v: h.wave }); } const bu = (b.x - h.x) * h.dx + (b.y - h.y) * h.dy; if (!h.hit && bu > 0 && h.u >= bu && h.u < bu + 6) { h.hit = 1; if (inside(h, b.x, b.y, 0) && !offGround(b) && !S.covers.some(c => c.hp > 0 && (c.tall || 3) > 5 && (() => { const u = (c.x - h.x) * h.dx + (c.y - h.y) * h.dy; return u > 0 && u < bu && near(c, h.x + h.dx * u + (b.x - h.x - h.dx * bu), h.y + h.dy * u + (b.y - h.y - h.dy * bu), 1); })())) hurt(S, a, b, bw, 'body', D.dmg, q.k, D.push, h.dx, h.dy); } if (h.u >= h.len) h.done = 1; } else land(S, a, b, aw, bw, q, h, i, T); }
      if (!free) stand(a, h0.dx != null && !h0.jump ? Math.atan2(h0.dy, h0.dx) : null, dt); if (q.sh.every(h => h.done)) { q.rest = q.rest ?? q.t + (D.rest || .2); if (D.open) tt.openEnd = tt.now + .1; if (q.t >= q.rest) end(S, a, aw, T); } return !free; };

    W.walk = (S, a, b, aw, dt) => { const T = kit(a); if (!T) return a.b.tall ? base.walk(S, a, b, aw, dt) : null; if (!a.b.tall || !a.tt) return null; if (KIT[a.b.boss].still && KIT[a.b.boss].still(a.tt)) return [0, 0];
      const w = walks[a.b.boss] || (walks[a.b.boss] = (() => { const C2 = Object.create(C); C2.titan = { ...C.titan, speed: T.speed.concat(T.speed[T.speed.length - 1], T.speed[T.speed.length - 1]), near: T.near, low: 5, push: .5 }; return (root.TITAN3 || require('./boss-ai.js')).make({ ...K, C: C2 }).walk; })());
      const act = a.tt.act; a.tt.act = null; const v = w(S, a, b, aw, dt); a.tt.act = act; return v; };

    /* 상대 기체의 피하기: 아직 안 터진 모양에서 가장 가까운 안전한 자리로 */
    W.evade = (S, a, b, aw, dt, spd) => { if (!kit(b)) return b.b.tall ? base.evade(S, a, b, aw, dt, spd) : null; const E = C.kits, tt = b.tt, q = tt && tt.act; a.ttFlee = 0; a.ttHold = 0; if (!q || !q.sh.length || q.stop) return null; const L = q.sh.filter(h => !h.done && !h.hit); if (!L.length) return null; const g = gradeOf(a);
      const M = a.ttRead && a.ttRead.id === q.id ? a.ttRead : (a.ttRead = { id: q.id, ok: S.R() < E.ok[g], at: S.time + E.react[g] * (.8 + .4 * S.R()) }); if (!M.ok || S.time < M.at) return null; a.ttHold = 1; if (q.st === 'tell' && L[0].dx != null) { if (!q.locked) return null; M.go = M.go ?? S.time + E.react[g] * E.snap; if (S.time < M.go) return null; }
      const pad = (a.rad || 2) * .7 + 1, bad = (x, y) => L.some(h => inside(h, x, y, h.k === 'lane' ? pad : pad * .5)); if (!bad(a.x, a.y)) { M.flee = null; return q.sh.length > 1 ? null : [0, 0]; }
      if (!M.flee || Math.hypot(M.flee[0] - a.x, M.flee[1] - a.y) < 1 || bad(M.flee[0], M.flee[1])) { let best = null, bs = 1e9; for (let i = 0; i < 16; i++) for (const r of [3, 5, 7, 9, 11, E.look]) { const n = i * Math.PI / 8, x = a.x + Math.cos(n) * r, y = a.y + Math.sin(n) * r; if (r >= bs || x < 2 || y < 2 || x > C.arena - 2 || y > C.depth - 2 || bad(x, y) || S.covers.some(c => c.hp > 0 && (near(c, x, y, a.rad || 2) || near(c, (x + a.x) / 2, (y + a.y) / 2, (a.rad || 2) * .8)))) continue; bs = r; best = [x, y]; } M.flee = best; }
      if (!M.flee) return null; a.ttFlee = 1; const d = Math.hypot(M.flee[0] - a.x, M.flee[1] - a.y) || 1, ux = (M.flee[0] - a.x) / d, uy = (M.flee[1] - a.y) / d; if (!M.dash && !(a.boostCD > 0) && !a.anchor) { M.dash = 1; a.ttDash = { dx: ux, dy: uy }; } return [ux * spd, uy * spd]; };
    W.phase = a => a.tt ? a.tt.ph : 0;
    /* 맞을 때: 보스마다 단단하거나 약한 때 · 쓰러질 때: 되살아남 */
    W.hurt = (S, a, part, dmg) => { const T = kit(a), tt = a.tt; if (!T || !tt) return dmg; const q = tt.act, D = q && T[q.k]; if (D && D.open && q.st === 'run' && q.sh.every(h => h.done)) dmg *= D.open; const f = KIT[a.b.boss].hurt; return f ? f(S, a, part, dmg, T, tt) : dmg; };
    W.down = (S, a) => { const T = kit(a), f = T && KIT[a.b.boss].down; return !!(f && a.tt && f(S, a, T, a.tt, S.A === a ? 'A' : 'B')); };
    W.attacks = n => Object.keys(KIT[n] ? KIT[n].moves : {});
    return W;
  };
  /* 빌드에 보스를 입힘: 내구, 키, 스텔스 바디 */
  function dress(SIM, build, name, hpMul) { const T = SIM.C.kits[name], m = hpMul || 1; build.boss = name; build.tall = T.tall || 0; build.headGrade = 5; build.bodyStat = { ...build.bodyStat, hp: Math.round(T.hp.body * m) }; build.legStat = { ...build.legStat, hp: Math.round(T.hp.legs * m) };
    if (T.hp.weapon) for (const w of build.weapons || []) if (SIM.C.weapons[w.key]) SIM.C.weapons[w.key].hp = Math.round(T.hp.weapon * m);   // 보스 포의 내구도(보스 무기는 이름이 따로라 다른 기체에는 영향 없음)
    if (T.hp.head) build.headStat = { ...build.headStat, hp: Math.round(T.hp.head * m) };
    if (T.hp.shield && build.shield) build.shields = T.hp.shield / (build.bodyStat.hp * SIM.C.shield.hpRatio); if (T.stealth) build.bodyType = 'shadow'; return build; }
  const api = { CFG, make, dress, install(SIM) { const C = SIM.C; C.kits = JSON.parse(JSON.stringify(CFG)); C.titan.on = 1; C.bodyType.shadow = { ...C.bodyType.core, name: '위장막', stealth: .35 }; SIM.setTitan(make); return SIM; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KITS3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
