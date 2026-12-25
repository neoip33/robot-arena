// 상식적인 움직임(C.tactic) 켬·끔 비교: "사람이라면 안 할 행동"을 조립별로 셈. node tools/trial/trial-wide-measure.mjs 6 good tactic
//   시험장과 같은 스위치(lab.js startLab)로 잼. 켬·끔은 같은 씨앗이지만 난수를 쓰는 곳이 달라 판 하나하나가 같지는 않음. SIDE=1이면 한쪽만 켜고 맞대결 승률
import path from 'path'; import fs from 'fs';
export default function ({ SIM, C, buildOf, duel, N, MODE, ROOT, require }) {
  require(path.join(ROOT, 'prototype/tactics.js'));
  C.shield.knock = 4; C.roof.seek = 1; C.jump4.on = 1; C.aim.smash.trait = 1; C.blast.k = .24; C.size.on = 1; C.bust.on = 1; C.sensor.hunt.on = 1; C.bodyType.core.stealth = .55;
  const LB = '이족 하체', LT = '캐터필러 하체', LQ = '4족 하체', SB = '로리카 바디', TB = '모아이 바디', AB = '알바트로스 바디', HA = '중장갑 헤드', HL = '정찰 헤드', SC = '컬버린 대구경 포', SM = '다총열 기관포', SR = '4연장 미사일', SH = '팔 방패', MC = '공성 철퇴';
  const B = { '스텔스 포': [LB, AB, HL, SC], '스텔스 기관포': [LB, AB, HA, SM], '4족 저격': [LQ, SB, HL, SC], '이족 저격': [LB, SB, HL, SC, SM], '이족 총+방패': [LB, SB, HA, SM, SH], '이족 철퇴+총': [LB, SB, HA, MC, SM], '캐터 화력': [LT, SB, HA, SC, SC, SM, SM], '캐터 포탑 6문': [LT, TB, HA, SC, SC, SC, SM, SM, SM], '4족 미사일': [LQ, SB, HL, SR, SM] };
  const L = Object.entries(B).map(([n, [legs, body, head, ...weps]]) => ({ n, b: buildOf({ legs, body, head, weps }) }));
  const SEED = +process.env.SHARD || 0, TACT = { off: 0, on: 1 }, wrap = v => Math.atan2(Math.sin(v), Math.cos(v)), step0 = SIM.step;
  const md = v => v.length ? v.slice().sort((x, y) => x - y)[v.length >> 1] : 0, pc = (a, b) => b ? Math.round(100 * a / b) : 0;
  let cur = null;
  SIM.step = S => { step0(S); if (!cur) return; const dt = C.dt; for (const [w, o, m] of [['A', 'B', cur[0]], ['B', 'A', cur[1]]]) { const a = S[w], b = S[o], Z = a._z || (a._z = {}); if (a.dead || b.dead) continue;
    const los = !SIM.coverBetween(S, b, a), d = Math.hypot(a.x - b.x, a.y - b.y), known = a.spot !== false, th = Math.atan2(b.y - a.y, b.x - a.x), G = a.guns.filter(g => a.hp[g.part] > 0 && g.w.speed > 0), toward = (a.vx * Math.cos(th) + a.vy * Math.sin(th));
    m.t += dt; if (los && b.spot === false && !G.some(g => g.cd <= 0)) m.openU += dt; if (b.spot === false) m.hidT += dt;   // 상대는 아직 모르는데 훤히 보이는 곳에 있음
    if (G.length && G.every(g => g.reloadT > 0)) { m.rl += dt; if (los) m.rlO += dt; }
    if (a.hp.legs <= 0) { m.lg += dt; if (los && toward > .3) m.lgF += dt; }
    if (known && los && G.length) { const pf = Math.max(...G.map(g => g.w.range * (C.engage[g.w.kind] || .6))); m.kn += dt; if (d < pf * .45) m.cls += dt; }
    if (!known) { m.un += dt; if (SIM.onRoof(a)) m.unR += dt; }
    // 들킨 뒤(상대가 나를 알아봄) 4초 안에 시야를 끊는가, 8초 뒤 다가가는 방향이 달라졌는가
    if (b.spot !== false && Z.was === false && los) { Z.c = { t: S.time, th: th + Math.PI, brk: 0 }; m.ct++; } Z.was = b.spot; if (Z.c) { if (!los && S.time - Z.c.t < 4 && !Z.c.brk) { Z.c.brk = 1; m.ctB++; } if (S.time - Z.c.t > 8) { m.turn.push(Math.abs(wrap(th + Math.PI - Z.c.th)) * 180 / Math.PI); Z.c = null; } }
    const an = a.anchor; if (an && an.ph === 'set' && !Z.an) { m.an++; const q = TACK.siteScore(S, a.x, a.y, b); m.anO.push(q.open); m.anB.push(q.back); } Z.an = !!an; if (an) { if (Z.ax != null) m.slip += Math.hypot(a.x - Z.ax, a.y - Z.ay); Z.ax = a.x; Z.ay = a.y; } else Z.ax = null; if (an && an.ph === 'on') m.anT += dt; } };
  let TACK; { const s0 = SIM.setTactics; SIM.setTactics = t => { TACK = t; s0(t); }; delete require.cache[require.resolve(path.join(ROOT, 'prototype/tactics.js'))]; require(path.join(ROOT, 'prototype/tactics.js')); }
  const zero = () => ({ n: 0, w: 0, t: 0, openU: 0, hidT: 0, rl: 0, rlO: 0, lg: 0, lgF: 0, kn: 0, cls: 0, un: 0, unR: 0, ct: 0, ctB: 0, turn: [], an: 0, anT: 0, anO: [], anB: [], st: 0, stH: 0, side: 0, hits: 0, gave: 0, gaveS: 0, slip: 0, why: {}, act: {}, sw: 0 }), sum = {};
  if (process.env.SIDE) {   // 한쪽만 상식적으로: 같은 조립끼리 맞대결
    const rows = []; for (const x of L) { let w = 0, t = 0; for (let q = 0; q < N * 4; q++) { C.tactic.on = 1; TACK_ONLY(q % 2 ? 'B' : 'A'); const s = duel(x.b, x.b, null, null, q * 7919 + 11 + SEED * 1009, { A: false, B: false }, null, MODE, MODE); w += s.winner === (q % 2 ? 'B' : 'A') ? 1 : 0; t += s.time; } rows.push({ 조립: x.n, '켠 쪽 승률': pc(w, N * 4), 길이: Math.round(t / N / 4) }); } console.table(rows); return; }
  function TACK_ONLY(w) { const only = f => (S, a, ...r) => f(S, a, ...r); const G = TACK; SIM.setTactics({ ...G, only: w }); }
  for (const mode of (process.env.ONLY ? [process.env.ONLY] : ['off', 'on'])) { C.tactic.on = TACT[mode]; const M = Object.fromEntries(L.map(x => [x.n, zero()])), len = [], quiet = []; let cap = 0, sw = 0, plans = 0, ms = 0; const t0 = Date.now();
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) for (let q = 0; q < N; q++) { const P = q % 2 ? L[j] : L[i], Q = q % 2 ? L[i] : L[j]; cur = [M[P.n], M[Q.n]];
      const s = duel(P.b, Q.b, null, null, (i * 97 + j) * 7919 + q * 31 + SEED * 1009, { A: false, B: false }, null, MODE, MODE); len.push(s.time); if (s.time >= C.maxT - .5) cap++; quiet.push(s._stall || 0); let lead = null;
      for (const [w, m] of [['A', M[P.n]], ['B', M[Q.n]]]) { m.n++; m.w += s.winner === w ? 1 : 0; plans += (s[w].tac && s[w].tac.plans) || 0; }
      for (const e of s.events) { if (e.type === 'spot' || e.type === 'lost') { const u = e.type === 'spot' ? e.who : e.who === 'A' ? 'B' : 'A'; if (lead && u !== lead) sw++; lead = u; }
        { const me = M[(e.who === 'A' ? P : Q).n]; if (e.type === 'anchor' && e.ph === 'off') me.why[e.why] = (me.why[e.why] || 0) + 1; if (e.type === 'think') { me.act[e.act] = (me.act[e.act] || 0) + 1; me.sw++; } }
        if (e.type === 'shot' && e.res) { const me = M[(e.who === 'A' ? P : Q).n], op = M[(e.who === 'A' ? Q : P).n], h = !['miss', 'dodge', 'cover'].includes(e.res); if (e.storm) { me.st++; if (h) me.stH++; } if (h && e.side) { op.hits++; me.gave++; if (e.side !== '정면') { op.side++; me.gaveS++; } } } } }
    if (process.env.JSONOUT) { fs.writeFileSync(`${process.env.JSONOUT}-${mode}.json`, JSON.stringify({ M, len, quiet, cap, sw, plans })); }
    ms = Date.now() - t0; sum[mode] = M; const T = len.reduce((x, y) => x + y, 0);
    console.log(`\n[${mode === 'on' ? '켬' : '끔'}] ${len.length}판 · 길이 중앙 ${md(len).toFixed(0)}초 · 시간 끝 ${pc(cap, len.length)}% · 가장 긴 조용한 시간 중앙 ${md(quiet).toFixed(0)}초 · 주도권 바뀜 ${(sw / len.length).toFixed(1)}번 · 길 찾기 분당 ${(plans / T * 60).toFixed(0)}번 · 계산 ${(ms / T).toFixed(1)}ms/전투 1초`);
    console.table(L.map(({ n }) => { const m = M[n]; return { 조립: n, 승률: pc(m.w, m.n), '안 들켰는데 훤히 보임%': pc(m.openU, m.hidT), '들킨 뒤 4초 안 숨음%': pc(m.ctB, m.ct), '8초 뒤 방향 바뀜°': Math.round(md(m.turn)), '재장전 중 노출%': pc(m.rlO, m.rl), '너무 붙음%': pc(m.cls, m.kn), '다리 부서지고 전진%': pc(m.lgF, m.lg), '옆뒤 맞음%': pc(m.side, m.hits), '옆뒤 맞힘%': pc(m.gaveS, m.gave), '찾을 때 옥상%': pc(m.unR, m.un), '못 찾은 시간%': pc(m.un, m.t) }; }));
    console.table(L.filter(x => x.b.legs === '캐터필러').map(({ n }) => { const m = M[n]; return { 조립: n, 승률: pc(m.w, m.n), '앵커/판': +(m.an / m.n).toFixed(1), '박힌 초/판': Math.round(m.anT / m.n), '앞 트임%': Math.round(100 * m.anO.reduce((a, b) => a + b, 0) / (m.anO.length || 1)), '옆뒤 가림%': Math.round(100 * m.anB.reduce((a, b) => a + b, 0) / (m.anB.length || 1)), '폭우 발/판': +(m.st / m.n).toFixed(1), '폭우 맞음%': pc(m.stH, m.st), '박힌 시간%': pc(m.anT, m.t), '미끄러짐 m/판': +(m.slip / m.n).toFixed(1), '푼 까닭': Object.entries(m.why).map(([k, v]) => k + (v / m.n).toFixed(1)).join(' ') }; }));
    if (mode === 'on') for (const { n } of L) console.log(n, '분당 판단 바꿈', (M[n].sw / M[n].t * 60).toFixed(1), Object.entries(M[n].act).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${v}`).join(' · ')); }
}
