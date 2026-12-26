/* 근접 무기 기술(2026-12-26 윤호 "근접무기 스킬은 돌진이 하나 있어야"), 설명은 docs/MELEE-SKILLS.md
   약점 원에서 근접 칸을 고르면: 멀면 돌진(모든 근접 무기 공통), 붙어 있으면 무기별 기술 두 가지(깊게 deep / 흔들기 shake).
   battle-sim.js 는 aimAmmo·aimShot·aimStep·aimPreview·aimPick·stepBot·shoveStep 에서 한 번씩만 부른다. C.mskill.on 이 0이면 부르지 않아 예전 계산과 같다.
   화면은 melee-skill-fx.js 가 이벤트만 읽어 그린다. 숫자는 모두 아래 CFG(전투에서는 C.mskill), 배율은 무기 한 방 피해 기준.
   이벤트: skill{who,k,fam,id,name,gun,part,hits,end,grade} 시작 · shot{skill:id,sn} 타격 · skillFx{who:맞은 쪽,fx,part,dur,val} 효과 · skillEnd{who,cut} */
(function (root) {
  const CFG = {
    on: 0, cool: 6, reach: 2, slack: 3, dashFar: 40, lungeV: 15,   // reach: 무기 거리 + 이만큼까지 '붙음', slack: 고르는 동안 벌어져도 봐주는 거리
    plow: 4.5,                                                    // 돌진과 관통 돌격은 이 높이 아래의 차·잔해를 부수고 지나감
    follow: 1.2,                                                  // 돌진이 맞은 뒤 이만큼 지나면 다음 약점 원(0 = 꺼짐)
    perfect: 1.25,                                                // 딱 맞춘 때의 피해 배율
    mace: { deep: { name: '파쇄', desc: '장갑 절반 8초', hits: [.62], end: 1.2, dmg: 2.2, crack: .5, dur: 8 },
      shake: { name: '내려찍기', desc: '1.6초 멈춤', hits: [.82], end: 1.5, dmg: 1.2, stun: 1.6 } },
    sword: { deep: { name: '찌르기', desc: '관절 고장 5초', hits: [.5], end: 1.05, dmg: 3, dur: 5, slow: .45 },
      shake: { name: '연속 베기', desc: '상대 무기 세 번', hits: [.34, .6, .95], end: 1.35, dmg: .9, jam: 1 } },
    lance: { deep: { name: '관통 돌격', desc: '물러났다 돌파', hits: [], end: .55, dmg: 1.3, run: 1.2, runLen: 9, back: .38, backV: 15, v: 26, max: 1.1, pass: .3, ram: .35 },
      shake: { name: '들이받기', desc: '밀어내 부딪히기', hits: [.46], end: 1.05, dmg: .8, ram: 1.7, crash: .9, wall: .4, stun: .9 } },
    dash: { name: '돌진', desc: '달려가 한 방' },
  };
  const KEYS = ['dash', 'deep', 'shake'], has = k => KEYS.includes(k);
  /** 무기가 어느 기술 묶음을 쓰는지. 기술이 아직 없는 무기는 null(돌진만) */
  function famOf(w) {
    if (!w || w.kind !== '근접') return null;
    if (w.lance) return 'lance';
    if (w.halberd || w.sweep || w.thrust || w.ram || w.partMul || w.name === '장팔사모') return null;
    if (w.shieldMul) return 'mace';
    return w.melt ? null : 'sword';
  }
  const make = K => {
    const { C, dist, minGap, meleeGap, angTo, solveCovers, damagePart, wallDamage, stagger, shove, infHit, pubPart, offGround, reachUp, rectGap, GUN_PARTS } = K;
    const M = () => C.mskill, foe = w => w === 'A' ? 'B' : 'A', r2 = v => +v.toFixed(2);
    const gunOf = a => { const L = a.guns.filter(g => g.w.kind === '근접' && a.hp[g.part] > 0); return L.find(g => famOf(g.w)) || L[0] || null; };
    const reachOf = (a, b, w) => Math.max(w.range || 0, minGap(a, b) + .8);
    const touch = (a, b) => !offGround(a) && (!offGround(b) || reachUp(a, b));
    const over = (a, b, w) => meleeGap(a, b) - reachOf(a, b, w);   // 무기 거리에서 얼마나 더 떨어졌나
    const near = (a, b, w, more = 0) => touch(a, b) && over(a, b, w) <= M().reach + more;
    const setup = A => { for (const k of KEYS) if (!(k in A.left)) { A.left[k] = 9; A.cd[k] = 0; } };
    /** 이 기술을 지금 쓸 수 있나(고르는 사이 조금 벌어진 것은 봐줌) */
    function can(S, who, k) { const a = S[who], b = S[foe(who)], g = gunOf(a); setup(a.aim); if (!g || a.sk) return false;
      return k === 'dash' ? !a.anchor && !offGround(a) && over(a, b, g.w) <= M().dashFar : !!famOf(g.w) && near(a, b, g.w, M().slack); }
    /** 약점 원에 보일 근접 칸 */
    function list(S, who, A) { const a = S[who], b = S[foe(who)], g = gunOf(a); setup(A);
      const lost = a.guns.find(q => q.w.kind === '근접'); if (!g) return lost ? [{ k: 'dash', name: M().dash.name, left: 0, max: 1, cd: 0, ok: false, melee: 1 }] : [];
      const f = famOf(g.w), ks = f && near(a, b, g.w) ? ['deep', 'shake'] : ['dash'];
      return ks.map(k => ({ k, name: (k === 'dash' ? M().dash : M()[f][k]).name, desc: (k === 'dash' ? M().dash : M()[f][k]).desc, left: 1, max: 1, cd: r2(Math.max(0, A.cd[k])), ok: can(S, who, k) && A.cd[k] <= 0 && !A.q.length, melee: 1, fam: f, far: k === 'dash' && over(a, b, g.w) > M().dashFar })); }
    function used(A, k) { for (const q of k === 'dash' ? ['dash'] : ['deep', 'shake']) { A.left[q] = 9; A.cd[q] = M().cool; } }
    const mulOf = s => (s.grade === 'perfect' ? M().perfect * (s.crit ? C.aim.target.crit.dmg : 1) : 1);
    function start(S, a, b, aw, bw, s) { const g = gunOf(a), f = famOf(g.w), k = s.ammo, m = mulOf(s); a.boost = a.shove = null; a.t.stag = 0;   // 방금 친 반동이나 휘청임은 털고 시작
      if (a.pat.ph) S.events.push({ t: S.time, type: 'patEnd', who: aw, kind: a.pat.kind });
      if (k === 'dash') { a.pat = { ph: 'act', kind: 'rush', t: C.aim.smash.t, part: s.part, smash: s.grade, mk: 1, mul: m, countered: !!s.dodged, hit: false, next: 0, n: a.pat.n };
        S.events.push({ t: S.time, type: 'skill', who: aw, k, fam: f, id: 'dash', name: M().dash.name, gun: g.part, part: s.part, hits: [], end: 0, grade: s.grade }); return; }
      const P = M()[f][k]; a.pat.ph = null; a.pat.next = Math.max(a.pat.next, 2.5);
      a.sk = { k, f, P, g, part: s.part, m, grade: s.grade, crit: s.crit, aim: s.id, dodged: s.dodged, t: 0, i: 0, ph: f === 'lance' && k === 'deep' ? 'back' : 'swing', run: 0 }; a.skN = (a.skN || 0) + 1;
      a.st.skill = a.st.skill || {}; a.st.skill[f + '.' + k] = (a.st.skill[f + '.' + k] || 0) + 1;
      S.events.push({ t: S.time, type: 'skill', who: aw, k, fam: f, id: f + '.' + k, name: P.name, gun: g.part, part: s.part, hits: P.hits, end: P.end, back: P.back, grade: s.grade }); }
    const fx = (S, bw, aw, k, o) => S.events.push({ t: S.time, type: 'skillFx', who: bw, by: aw, fx: k, ...o });
    const stun = (S, b, bw, why, dur) => { dur *= b.b.tall ? .45 : 1; if (!(b.t.stag > dur)) { b.t.stag = dur; S.events.push({ t: S.time, type: 'stagger', who: bw, why, dur }); } };
    const cut = (S, a, aw) => { a.sk = null; a.vx = a.vy = 0; S.events.push({ t: S.time, type: 'skillEnd', who: aw, cut: 1 }); };
    /** 한 번 때리기 */
    function hit(S, a, b, aw, bw) { const s = a.sk, P = s.P, w = s.g.w, d = dist(a, b), n = s.i++, id = s.f + '.' + s.k;
      let part = s.part; if (id === 'sword.shake') { const q = b.guns.filter(g => b.hp[g.part] > 0); part = (q.find(g => g.part === s.part) || q.find(g => g.w.kind !== '근접') || q[0] || { part }).part; }
      const ev = { t: S.time, arrive: S.time, type: 'shot', who: aw, kind: '근접', from: a.x, fromY: a.y, to: b.x, gun: s.g.part, skill: id, sn: n, last: n >= Math.max(1, P.hits.length) - 1, grade: s.grade }; S.events.push(ev);
      if (!touch(a, b) || over(a, b, w) > 1.5) { ev.res = 'miss'; return false; }
      if (s.dodged) { ev.res = 'dodge'; a.st.dodged++; b.st.iDodged++; return false; }
      const dm = w.dmg * (P.dmg + (P.run || 0) * Math.min(1, s.run / (P.runLen || 1))) * s.m, got = damagePart(S, b, part, dm, bw, 1.5, 1);
      ev.res = 'pen'; ev.dmg = dm; ev.part = pubPart(b, got); if (ev.part !== got) ev.sub = got; if (s.crit && s.grade === 'perfect') ev.crit = true; a.st.dealt += dm; infHit(S, b, bw, w, d, ev);
      if (b.dead) return true;
      if (id === 'mace.deep') { const c = (b.armor[got] || 0) * P.crack; b.crack = b.crack || []; const o = b.crack.find(q => q.part === got); if (o) o.until = S.time + P.dur; else if (c > 0) { b.armor[got] -= c; b.crack.push({ part: got, cut: c, until: S.time + P.dur }); } fx(S, bw, aw, 'crack', { part: got, dur: P.dur, val: Math.round(c) }); stagger(S, b, bw, P.name); }
      else if (id === 'mace.shake') { stun(S, b, bw, P.name, P.stun); fx(S, bw, aw, 'stun', { part: got, dur: b.t.stag }); }
      else if (id === 'sword.deep') { if (got === 'legs') b.t.joint = P.dur; else if (got === 'head') b.t.head = Math.max(b.t.head || 0, P.dur); else if (got === 'body') b.t.bodyDown = Math.max(b.t.bodyDown || 0, P.dur); else jam(b, got, P.dur * .6); b.boost = null; fx(S, bw, aw, 'joint', { part: got, dur: P.dur }); }
      else if (id === 'sword.shake') { jam(b, got, P.jam); if (ev.last) { stagger(S, b, bw, P.name); fx(S, bw, aw, 'jam', { part: got, dur: P.jam }); } }
      else if (id === 'lance.deep') { if (got !== 'body') { damagePart(S, b, 'body', dm * P.pass, bw, 1, 1); a.st.dealt += dm * P.pass; } fx(S, bw, aw, 'pierce', { part: got, val: Math.round(s.run) }); if (!b.dead) { stagger(S, b, bw, P.name); push(S, a, b, aw, bw, w, P.ram); } }
      else if (id === 'lance.shake') { push(S, a, b, aw, bw, w, P.ram); if (b.shove) b.shove.crash = { dmg: w.dmg * P.crash * s.m, wall: P.wall, stun: P.stun, by: aw }; }
      return true; }
    function jam(b, part, dur) { const g = b.guns.find(g => g.part === part); if (!g) return; if (g.w.kind === '근접') b.t.slowAtk = Math.max(b.t.slowAtk || 0, dur * 1.5); else g.jam = Math.max(g.jam || 0, dur); }
    function push(S, a, b, aw, bw, w, k) { shove(S, a, b, aw, bw, { ...w, ram: w.ram * k }); a.shove = null; }   // 기술로 민 때는 친 쪽이 되밀리지 않음(동작이 끊기지 않게)
    function plow(S, a) { for (const c of S.covers) if (c.hp > 0 && c.max < 9999 && (c.tall || 9) < M().plow && (c.w ? rectGap(a, c) : Math.hypot(a.x - c.x, a.y - c.y) - c.r) < (a.rad || C.botR) + .4) wallDamage(S, c, c.hp); }
    const move = (S, a, x, y) => { a.x = Math.max(1, Math.min(C.arena - 1, a.x + x)); a.y = Math.max(1, Math.min(C.depth - 1, a.y + y)); if (a.rad) solveCovers(S, a); a.moving = true; };
    /** stepBot 머리에서 매번: 금 간 장갑 되돌리기, 기술 진행. 기술이 이번 걸음을 가져가면 true */
    function step(S, a, aw, dt) {
      if (a.crack && a.crack.length) for (let i = a.crack.length - 1; i >= 0; i--) if (S.time >= a.crack[i].until) { a.armor[a.crack[i].part] += a.crack[i].cut; a.crack.splice(i, 1); }
      const s = a.sk; if (!s) return false; const bw = foe(aw), b = S[bw], P = s.P, w = s.g.w;
      if (a.shove || a.t.stag > 0 || a.hp[s.g.part] <= 0 || b.dead) { cut(S, a, aw); return false; }   // 맞아서 휘청이면 기술이 끊김
      s.t += dt; const ang = angTo(a, b), ux = Math.cos(ang), uy = Math.sin(ang), fit = Math.max(minGap(a, b) + .3, (w.range || 3) * .72); a.hL = a.hT = ang; a.vx = a.vy = 0; a.moving = false;
      const go = (v, lim) => { const m = Math.min(v * dt, lim); if (m <= 0 || a.anchor) return 0; move(S, a, ux * m, uy * m); a.vx = ux * m / dt; a.vy = uy * m / dt; return m; };
      if (s.ph === 'back') { if (!a.anchor) { move(S, a, -ux * P.backV * dt, -uy * P.backV * dt); a.vx = -ux * P.backV; a.vy = -uy * P.backV; } if (s.t >= P.back) { s.ph = 'charge'; s.t = 0; } return true; }
      if (s.ph === 'charge') { plow(S, a); s.run += go(P.v, dist(a, b) - fit); if (dist(a, b) <= fit + .4 || s.t >= P.max) { hit(S, a, b, aw, bw); if (a.sk) { s.ph = 'end'; s.t = 0; } } return true; }
      if (s.ph === 'end') { if (s.t >= P.end) { a.sk = null; S.events.push({ t: S.time, type: 'skillEnd', who: aw }); } return true; }
      if (s.i < P.hits.length) { go(M().lungeV, dist(a, b) - fit); if (s.t >= P.hits[s.i]) hit(S, a, b, aw, bw); }
      if (s.t >= P.end) { a.sk = null; S.events.push({ t: S.time, type: 'skillEnd', who: aw }); } return true; }
    /** 돌진이 닿은 순간(stepBot의 돌진 자리에서 부름): 곧 다음 원을 열어 이어 치게 함 */
    function dashHit(S, a, ev) { ev.skill = 'dash'; ev.grade = a.pat.smash; const g = gunOf(a); if (M().follow > 0 && a.aim && g && famOf(g.w)) { a.aim.last = S.time - C.aim.target.gap + M().follow; a.aim.next = 0; } }
    const keepNear = w => !!famOf(w);   // 기술이 있는 무기는 돌진으로 밀어내지 않고 붙어 있음
    /** 들이받혀 미끄러지다 건물에 부딪힘 */
    function crash(S, b, s, x, y) { if (Math.hypot(b.x - x, b.y - y) < .02) return; const c = S.covers.find(c => c.hp > 0 && (c.w ? rectGap(b, c) : Math.hypot(b.x - c.x, b.y - c.y) - c.r) < (b.rad || C.botR) + .5); if (!c) return;
      const q = s.crash, a = S[q.by], bw = foe(q.by); s.crash = null; s.t = C.shove.t; damagePart(S, b, 'body', q.dmg, bw, 1, 1); a.st.dealt += q.dmg; wallDamage(S, c, c.max * q.wall); fx(S, bw, q.by, 'crash', { part: 'body', val: Math.round(q.dmg), id: c.id }); if (!b.dead) stun(S, b, bw, '건물 충돌', q.stun); }
    function preview(S, who, k, part) { const a = S[who], b = S[foe(who)], g = gunOf(a); if (!g) return null; const f = famOf(g.w), P = k === 'dash' ? null : f && M()[f][k]; if (k !== 'dash' && !P) return null;
      return { res: 'pen', pen: g.w.pen ? g.w.pen[0] : 0, armor: Math.round(b.armor[part] || 0), dmg: Math.round(g.w.dmg * (P ? (P.dmg + (P.run || 0) * .7) * Math.max(1, P.hits.length) : C.v03.pat.rushDmg)), chance: 1, gun: g.w.name, melee: 1 }; }
    /** 추천(화면)과 AI가 고르는 근접 기술. null이면 예전처럼 탄을 고름. 난수를 쓰지 않음 */
    function pick(S, who, part, L, pv) { const a = S[who], b = S[foe(who)]; if (!KEYS.some(k => L.includes(k))) return null;
      if (L.includes('deep')) { const f = famOf(gunOf(a).w); if (b.guard) return 'deep'; if (f === 'lance') { const ang = angTo(a, b), wall = S.covers.some(c => c.hp > 0 && [4, 7, 10].some(q => (c.w ? rectGap({ x: b.x + Math.cos(ang) * q, y: b.y + Math.sin(ang) * q }, c) : 9) < 2)); return wall ? 'shake' : 'deep'; } return (a.skN || 0) % 2 ? 'shake' : 'deep'; }
      if (b.guard) return 'dash'; const ok = k => { const p = L.includes(k) && pv(k); return p && p.res === 'pen' && (p.chance ?? 1) > .3; }; return ok('ap') || ok('he') || L.some(k => !KEYS.includes(k) && k !== 'ap' && k !== 'he') ? null : 'dash'; }
    return { has, plow, can, list, used, start, step, dashHit, keepNear, crash, preview, pick, gunOf, near: (S, who) => { const a = S[who], g = gunOf(a); return !!g && near(a, S[foe(who)], g.w); } };
  };
  const API = { CFG, KEYS, famOf, has,
    /** 전투 계산에 끼움. 켜고 끄기는 C.mskill.on */
    install(SIM) { const C = SIM.C; if (!C.mskill) { C.mskill = JSON.parse(JSON.stringify(CFG)); for (const k of KEYS) C.aim.ammo[k] = { name: (CFG[k] || { name: k === 'deep' ? '깊게' : '흔들기' }).name, max: 9, cool: CFG.cool, desc: '' }; SIM.setMelee(make); } return C.mskill; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MSKILL = API;
})(typeof window !== 'undefined' ? window : globalThis);
