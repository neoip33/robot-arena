// 전투 시간대(C.tod) 낮·노을·밤 비교: 조립끼리 1대1을 시간대마다 같은 씨앗으로 돌려 조립별 승률과 상성을 냄. node tools/trial/trial-wide-measure.mjs 6 good tod
//   시험장과 같은 스위치로 잼(서로 찾기부터). TIMES=none,day,dusk,night 로 고를 수 있음(none = 시간대 효과 끔). WITH=스텔스 면 이름에 그 말이 든 조립이 낀 판만
import path from 'path'; import fs from 'fs';
export default function ({ SIM, C, buildOf, duel, N, MODE, ROOT, require }) {
  require(path.join(ROOT, 'prototype/tactics.js')); C.tactic.on = 1; C.tod.on = 1; if (SIM.fastOn) SIM.fastOn();
  C.shield.knock = 6; C.shield.pen = .3; C.multiFire = 0; C.roof.seek = 1; C.roof.high = 1; C.jump4.on = 1; C.jump4.h = C.jump4.over = 7; C.aim.smash.trait = 1; C.blast.k = .18; C.size.on = 1; C.bust.on = 1; C.sensor.hunt.on = 1; C.bodyType.core.stealth = .55; Object.assign(C.weapons['4연장 미사일'], { mag: 8, rof: 4, reload: 12 });
  const LB = '이족 하체', LT = '캐터필러 하체', LQ = '4족 하체', SB = '로리카 바디', TB = '모아이 바디', AB = '알바트로스 바디', HA = '중장갑 헤드', HL = '정찰 헤드', SC = '컬버린 대구경 포', SM = '다총열 기관포', SR = '4연장 미사일', SH = '팔 방패', MC = '공성 철퇴';
  const B = { '스텔스 포': [LB, AB, HL, SC], '스텔스 기관포': [LB, AB, HA, SM], '스텔스 브레이커': [LB, AB, HA, '유압 브레이커', SM], '4족 저격': [LQ, SB, HL, SC], '이족 저격': [LB, SB, HL, SC, SM], '이족 총+방패': [LB, SB, HA, SM, SH], '이족 철퇴+총': [LB, SB, HA, MC, SM], '랜스': [LB, SB, HA, '랜스', SM], '캐터 화력': [LT, SB, HA, SC, SC, SM, SM], '캐터 포탑 6문': [LT, TB, HA, SC, SC, SC, SM, SM, SM], '4족 미사일': [LQ, SB, HL, SR, SM] };
  const L = Object.entries(B).map(([n, [legs, body, head, ...weps]]) => ({ n, b: buildOf({ legs, body, head, weps }) })), SEED = +process.env.SHARD || 0, KO = { none: '효과 끔', day: '낮', dusk: '노을', night: '밤' }, out = {};
  const mk = SIM.create; let tod = null; SIM.create = (...a) => { const S = mk(...a); S.tod = tod; return S; };
  for (const k of (process.env.TIMES || 'none,day,dusk,night').split(',')) { tod = k === 'none' ? null : { k, sun: k === 'dusk' ? [0, -1] : null }; const R = out[k] = { n: 0, t: 0, first: 0, cap: 0, w: {} };
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (!process.env.WITH || (L[i].n + L[j].n).includes(process.env.WITH)) for (let q = 0; q < N; q++) { const sw = q % 2, P = sw ? L[j] : L[i], Q = sw ? L[i] : L[j], s = duel(P.b, Q.b, null, null, (i * 97 + j) * 7919 + q * 31 + SEED * 1009, { A: false, B: false }, null, MODE, MODE), f = s.events.find(e => e.type === 'shot');
      R.n++; R.t += s.time; R.first += f ? f.t : s.time; if (s.time >= C.maxT - .5) R.cap++; const W = s.winner === 'A' ? P.n : Q.n, X = s.winner === 'A' ? Q.n : P.n; if (s.winner === 'A' || s.winner === 'B') { const key = W + '>' + X; R.w[key] = (R.w[key] || 0) + 1; } } }
  if (process.env.JSONOUT) fs.writeFileSync(process.env.JSONOUT, JSON.stringify({ names: L.map(x => x.n), out }));
  report(L.map(x => x.n), out, KO); }
export function report(names, out, KO) {
  const win = (R, a, b) => R.w[a + '>' + b] || 0, rate = (R, a, b) => { const x = win(R, a, b), y = win(R, b, a); return x + y ? x / (x + y) : .5; };
  console.table(Object.entries(out).map(([k, R]) => ({ 시간대: KO[k], 판: R.n, 길이: Math.round(R.t / R.n), '첫 사격': +(R.first / R.n).toFixed(1), '시간 끝%': Math.round(100 * R.cap / R.n) })));
  console.table(names.map(a => ({ 조립: a, ...Object.fromEntries(Object.entries(out).map(([k, R]) => { let x = 0, y = 0; for (const b of names) if (b !== a) { x += win(R, a, b); y += win(R, b, a); } return [KO[k], Math.round(100 * x / (x + y || 1))]; })) })));
  for (const [k, R] of Object.entries(out)) for (const a of names) console.log(KO[k], a, '← 이기는 조립:', names.filter(b => b !== a && rate(R, b, a) > .55).map(b => `${b} ${Math.round(100 * rate(R, b, a))}`).join(', ') || '없음'); }
