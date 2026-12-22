// 공학 표(V2)를 얹었을 때 대표 조합 승률: node tools/parts/sim-parts-v2.js <지금|새표> <등급|합11> [판수=30] [경로=값 ...]
// 등급이면 모든 부위가 그 등급, "합11"이면 로봇 한 대의 별 합계가 11이 되게 부위에 고르게 나눔. 조립끼리 리그전. 하중을 10 넘게 넘기는 조립은 뺌(run.js 3번과 같은 기준)
// 주의: 합N에서는 방패도 별을 다 쓰는 것으로 나눠서, 방패 조립이 실제(절반만 셈)보다 조금 약하게 나옴
'use strict';
const E = require('../../balance/engine'), { rulesV2 } = require('./parts-v2');
const SETS = ['근접', '근접:양손', '소구경', '대구경', '미사일', '화학:부식', '화학:전기', '화학:화염', '화학:빙결', '소구경+소구경', '화학:부식+소구경', '화학:전기+대구경', '미사일+소구경', '근접+소구경'];
function split(total, count) { // 별 합계를 0.5 단위로 고르게 나눔(하체·바디·머리·무기 순으로 먼저)
  const each = Math.floor(total / count * 2) / 2, rest = Math.round((total - each * count) * 2);
  return Array.from({ length: count }, (_, i) => each + (i < rest ? 0.5 : 0));
}
function candidates(R, grade) {
  const C = [], total = /^합/.test(grade) ? +grade.slice(1) : 0;
  for (const leg of ['이족', '4족', '캐터필러']) for (const body of ['경량', '표준', '중장갑']) for (const set of SETS) for (const shield of set === '근접' || set === '소구경' ? [null, 1] : [null]) {
    const sets = set.split('+'), st = total ? split(total, 3 + sets.length + (shield ? 1 : 0)) : Array(9).fill(+grade);
    const weapons = sets.map((x, i) => { const [line, k] = x.split(':'); return line === '근접' ? { line, kind: k || '한손', star: st[3 + i] } : { line, el: k, star: st[3 + i] }; });
    const b = { name: `${leg}·${body}·${set}${shield ? '+방패' : ''}`, legs: { type: leg, star: st[0] }, body: { type: body, star: st[1] }, head: { style: '유격대', star: st[2] }, weapons, shield: shield && { star: st[3 + sets.length] } };
    const m = E.makeRobot(R, b); if (m.weight - m.load <= 10) C.push({ b, leg, body, set, over: m.weight - m.load, s: 0 });
  }
  return C;
}
function league(R, grade, n) {
  const C = candidates(R, grade);
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const r = E.duel(R, C[i].b, C[j].b, n, 11).win; C[i].s += r; C[j].s += 1 - r; }
  C.forEach(c => { c.s /= C.length - 1; }); return C.sort((a, b) => b.s - a.s);
}
const avgBy = (C, k) => { const g = {}; for (const c of C) (g[c[k]] = g[c[k]] || []).push(c.s); return Object.fromEntries(Object.entries(g).map(([x, v]) => [x, Math.round(v.reduce((a, b) => a + b) / v.length * 100)])); };
module.exports = { candidates, league, avgBy };
if (require.main === module) {
  const [mode, star, n, ...sets] = process.argv.slice(2), R = mode === '새표' ? rulesV2() : E.loadRules();
  for (const x of sets) { const [p, v] = x.split('='), k = p.split('.'), last = k.pop(); k.reduce((o, y) => o[y], R)[last] = JSON.parse(v); }
  const C = league(R, star, +(n || 30)), f = o => Object.entries(o).map(([k, v]) => k + ' ' + v).join(', ');
  console.log(`## ${mode} ${star} ${sets.join(' ')}, 후보 ${C.length}종\n하체: ${f(avgBy(C, 'leg'))}\n바디: ${f(avgBy(C, 'body'))}\n무기: ${f(avgBy(C, 'set'))}\n60% 넘음 ${C.filter(c => c.s > 0.6).length}종\n위: ${C.slice(0, 10).map(c => c.b.name + ' ' + Math.round(c.s * 100)).join(' / ')}\n아래: ${C.slice(-5).map(c => c.b.name + ' ' + Math.round(c.s * 100)).join(' / ')}`);
}
