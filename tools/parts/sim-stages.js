// 도시별 스테이지 명세(옛 규칙 자료 config/archive/stages-full-2026-12-22.json)의 승률·시간. 실제 전투 계산(battle-sim) + 새 부품 표(V2).
//   node tools/parts/sim-stages.js 판 <도시> [판수=120]    칸마다 온전한 상태로 싸울 때 팀별 승률과 전투 시간
//   node tools/parts/sim-stages.js 런 <도시> [판수=200]    파손을 이어 가며 도시를 되찾을 때까지 지는 횟수와 전투 시간. 지면 어디서 다시 하는지 규칙 3가지 비교(칸 사이 회복은 config/rules.json 원정.밸런스)
//   node tools/parts/sim-stages.js 하중 <도시>             상대 조립의 별 합계와 하중
// 3대 전멸전. 진 기체는 다음 기체로 교체, 이긴 기체는 바디 수리(잃은 내구도의 40%). 양쪽 모두 AI가 명령·궁극기를 씀.
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..'), J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const B = require('./battle-v2'), P = require('./parts-v2'), D = J('config/archive/stages-full-2026-12-22.json'), RUN = J('config/rules.json').원정.밸런스;
const R = B.rulesV2(), BY = {}; for (const p of J('robot-parts.json').parts) BY[p.part + p.name] = p;
const get = (k, n) => { const p = BY[k + n]; if (!p) throw new Error(`없는 부품: ${k} ${n}`); return p; };
const memo = new Map();
function named(x) { // { 하체, 바디, 머리, 무기:[이름], 방패, 판단, 칩, 탄 } → 전투 조립
  const k = JSON.stringify(x); if (memo.has(k)) return memo.get(k);
  const l = get('하체', x.하체), b = get('바디', x.바디), h = get('머리', x.머리), w = x.무기.map(n => get('무기', n));
  const spec = { legs: P.legSpec(R, l), body: P.bodySpec(b), head: P.headSpec(h), weapons: w.map(p => P.weaponSpec(p)), shield: x.방패 ? { star: x.방패 } : null, judge: x.판단, chip: x.칩, ammo: x.탄 };
  const out = { B: B.toBuild(R, spec), stars: [l, b, h, ...w].reduce((t, p) => t + p.star, 0) + (x.방패 ? x.방패 / 2 : 0) }; memo.set(k, out); return out;
}
function mine(leg, body, weapons, stars, shield) { // 내 팀: 별을 하체·바디·머리·무기에 고르게
  const n = 3 + weapons.length + (shield ? 1 : 0), st = Array(n).fill(0.5); let left = Math.round((stars - n / 2) * 2);
  for (let i = 0; left > 0 && st.some(s => s < 5); i = (i + 1) % n) if (st[i] < 5) { st[i] += 0.5; left--; }
  return B.toBuild(R, { legs: { type: leg, star: st[0] }, body: { type: body, star: st[1] }, head: { style: '유격대', star: st[2] }, shield: shield ? { star: st[n - 1] } : null,
    weapons: weapons.map((w, i) => { const [line, k] = w.split(':'); return { line, el: line === '화학' ? k : undefined, kind: line === '근접' ? k || '한손' : undefined, star: st[3 + i] }; }) });
}
const TEAMS = {
  '고른 팀': s => [mine('이족', '경량', ['근접'], s, 1), mine('4족', '표준', ['화학:부식', '소구경'], s), mine('캐터필러', '중장갑', ['대구경'], s)],
  '소구경 기동대': s => [mine('이족', '경량', ['소구경', '소구경'], s), mine('4족', '경량', ['소구경', '화학:전기'], s), mine('이족', '표준', ['소구경'], s)],
  '근접 돌격': s => [mine('이족', '경량', ['근접:양손'], s), mine('4족', '중장갑', ['근접', '소구경'], s), mine('4족', '표준', ['근접:양손'], s)],
  '포격대': s => [mine('캐터필러', '중장갑', ['대구경'], s), mine('캐터필러', '경량', ['대구경', '화학:전기'], s), mine('4족', '경량', ['대구경'], s)],
  '화학 전문': s => [mine('4족', '표준', ['화학:전기', '소구경'], s), mine('이족', '경량', ['화학:화염'], s), mine('4족', '중장갑', ['화학:부식'], s)],
  '미사일 포대': s => [mine('4족', '경량', ['미사일', '소구경'], s), mine('캐터필러', '표준', ['미사일', '화학:부식'], s), mine('캐터필러', '중장갑', ['미사일'], s)],
};
function match(TA, TB, seed, map, HA) { // HA = 이어받은 내구도
  let i = 0, j = 0, r = 0, t = 0; const ha = HA || [null, null, null], hb = [null, null, null], drown = [0, 0], order = [0, 1, 2].filter(k => !(ha[k] && ha[k].body <= 0)), max = [];
  const fix = b => { const h = { ...b.hp }; h.body += (b.max.body - h.body) * B.C.repair.ratio; return h; };
  while (i < order.length && j < TB.length && r < 14) {
    const k = order[i], s = B.duel(TA[k], TB[j], seed + r * 31, map, ha[k], hb[j]); t += s.time; r++; max[k] = s.A.max;
    for (const e of s.events) if (e.type === 'drown') drown[e.who === 'A' ? 0 : 1]++;
    if (s.winner === 'A') { ha[k] = fix(s.A); j++; } else if (s.winner === 'B') { ha[k] = { ...s.A.hp, body: 0 }; hb[j] = fix(s.B); i++; } else { ha[k] = { ...s.A.hp, body: 0 }; i++; j++; }
  }
  return { win: j >= TB.length && i < order.length, t, r, ha, max, drown };
}
const pc = x => Math.round(x * 100) + '%';
module.exports = { D, named, TEAMS, match };
if (require.main === module) {
  const [mode, city, n0] = process.argv.slice(2), c = D.도시[city]; if (!c) throw new Error('도시: ' + Object.keys(D.도시));
  const foes = c.칸.filter(x => x.기체), T = Object.entries(TEAMS).map(([k, f]) => [k, f(c.내_별 / 3)]);
  if (mode === '하중') for (const s of foes) { let sum = 0; const l = s.기체.map(x => { const o = named(x), d = B.SIM.loadOf(o.B); sum += o.stars; return `${x.하체}·${x.바디}·${x.머리}·${x.무기.join('+')}${x.방패 ? '+방패' : ''} ${o.stars}성 하중 ${d.tot.toFixed(0)}/${d.load.toFixed(0)}${d.over > 0 ? ' 초과' : ''}`; }); console.log(`${s.이름} (${sum}성)\n  ` + l.join('\n  ')); }
  if (mode === '판') { const n = +(n0 || 120); console.log(`| 칸 | ${T.map(t => t[0]).join(' | ')} | 평균 | 전투 시간 | 대결 수 |`);
    for (const s of foes) { const E = s.기체.map(x => named(x).B); let sum = 0, t = 0, r = 0, dr = [0, 0]; const out = T.map(([, team]) => { let w = 0; for (let k = 0; k < n; k++) { const q = k % 3, m = match([team[q], team[(q + 1) % 3], team[(q + 2) % 3]], E, k * 7919 + 5, s.맵 || c.맵); w += m.win; t += m.t; r += m.r; dr[0] += m.drown[0]; dr[1] += m.drown[1]; } sum += w / n; return pc(w / n); });
      const N = n * T.length; console.log(`| ${s.이름} | ${out.join(' | ')} | ${pc(sum / T.length)} | ${Math.round(t / N)}초 | ${(r / N).toFixed(1)} |${dr[0] + dr[1] ? ` 침수 나 ${(dr[0] / N).toFixed(2)} 상대 ${(dr[1] / N).toFixed(2)}` : ''}`); } }
  const start = () => [null, null, null], heal = (m, i) => { // 칸 사이 회복: 모든 부위 70%, 완파는 40%로 복귀, 다음 칸에서 정비소를 고를 수 있으면 바디 수리 한 번 더
    const next = c.칸[c.칸.indexOf(foes[i]) + 1], shop = next && (next.종류 === '정비소' || (next.선택 || []).includes('정비소'));
    return m.ha.map((h, q) => { if (!h) return null; const o = { ...h }; for (const p in o) { const M = m.max[q] ? m.max[q][p] : o[p]; o[p] = o[p] <= 0 ? M * RUN.완파_복귀 : o[p] + (M - o[p]) * RUN.전투후_회복; if (shop && p === 'body') o[p] += (M - o[p]) * B.C.repair.ratio; } return o; }); };
  const stage = i => +foes[i].이름[0], first = i => { while (i > 0 && stage(i - 1) === stage(i)) i--; return i; };
  if (mode === '런') { const n = +(n0 || 200), E = foes.map(s => s.기체.map(x => named(x).B)); // 규칙별로 도시를 되찾을 때까지 필요한 전투 수(60판까지)
    console.log(`| 팀 | 한 번도 안 지고 끝낼 확률 | ${['지면 도시 처음부터', '지면 스테이지 처음부터', '지면 그 칸부터'].map(x => x + ': 진 횟수 / 전투 시간').join(' | ')} |`);
    for (const [name, team] of T) { const out = []; let clean = 0; for (const rule of ['도시', '스테이지', '칸']) { let lose = 0, time = 0, over = 0; for (let k = 0; k < n; k++) { let i = 0, ha = start(), g = 0, l = 0; while (i < foes.length && g < 60) { const m = match(team, E[i], k * 7919 + g * 101, foes[i].맵 || c.맵, ha); g++; time += m.t; if (m.win) { ha = heal(m, i); i++; } else { l++; ha = start(); i = rule === '도시' ? 0 : rule === '스테이지' ? first(i) : i; } } if (i < foes.length) over++; lose += l; if (rule === '칸' && !l) clean++; } out.push(over > n / 4 ? `60판 안에 못 끝냄 ${pc(over / n)}` : `${(lose / n).toFixed(1)}번 / ${Math.round(time / n / 60)}분`); }
      console.log(`| ${name} | ${pc(clean / n)} | ${out.join(' | ')} |`); } }
}
