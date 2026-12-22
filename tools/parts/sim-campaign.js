// 정식판 스토리 7경기 난이도와 보상 곡선 계산 (config/campaign-full.json, 새 부품 표 V2 기준)
//   node tools/parts/sim-campaign.js 난이도   목표 승률에 맞는 보스 피해 배율 찾기
//   node tools/parts/sim-campaign.js 팀       팀 6개로 7경기 승률
//   node tools/parts/sim-campaign.js 보상     도시마다 보스와 싸울 때 내 팀 별 합계(33성 제한 전)
//   node tools/parts/sim-campaign.js 무기수   무기를 1~6개로 늘렸을 때 승률
'use strict';
const fs = require('fs'), path = require('path'), E = require('../../balance/engine'), { rulesV2 } = require('./parts-v2');
const R = rulesV2(), D = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'config', 'campaign-full.json'), 'utf8')), pc = x => Math.round(x * 100) + '%';
function build(leg, body, weapons, stars, o = {}) { // 별을 하체·바디·머리·무기 순서로 고르게 나눔
  const n = 3 + weapons.length + (o.shield ? 1 : 0), st = Array(n).fill(0.5); let left = Math.round((stars - n / 2) * 2);
  for (let i = 0; left > 0 && st.some(s => s < 5); i = (i + 1) % n) if (st[i] < 5) { st[i] += 0.5; left--; }
  return { name: `${leg}·${body}·${weapons.join('+')}`, legs: { type: leg, star: st[0] }, body: { type: body, star: st[1], form: o.form }, head: { style: o.style || '유격대', star: st[2] },
    weapons: weapons.map((w, i) => { const [line, k] = w.split(':'); return line === '근접' ? { line, kind: k || '한손', star: st[3 + i] } : { line, el: k, star: st[3 + i] }; }), shield: o.shield ? { star: st[n - 1] } : null, trait: o.trait || null };
}
const SMART = { swap: 'smart', ult: 'good', policy: 'smart', swapGap: 0.15 }, LAZY = { swap: 'none', ult: 'random' }, BOSS = { swap: 'smart', ult: 'good', policy: 'smart' };
const bossTeam = (c, diff) => c.기체.map(x => { const t = { 주는피해: diff }; for (const k of ['받는피해', '횡이동', '재장전', '내구도']) if (x[k]) t[k] = x[k]; return build(x.하체, x.바디, x.무기, x.별 || c.내_별 * D.보스_별_배율 / 3, { shield: x.방패, trait: t }); });
const TEAMS = {
  '고른 팀': s => [build('이족', '경량', ['근접'], s, { shield: 1 }), build('4족', '표준', ['화학:부식', '소구경'], s), build('캐터필러', '중장갑', ['대구경'], s)],
  '소구경 기동대': s => [build('이족', '경량', ['소구경', '소구경'], s), build('4족', '경량', ['소구경', '화학:전기'], s), build('이족', '표준', ['소구경'], s)],
  '근접 돌격': s => [build('이족', '경량', ['근접:양손'], s), build('4족', '중장갑', ['근접', '소구경'], s), build('4족', '표준', ['근접:양손'], s)],
  '포격대': s => [build('캐터필러', '중장갑', ['대구경'], s), build('캐터필러', '경량', ['대구경', '화학:전기'], s), build('4족', '경량', ['대구경'], s)],
  '화학 전문': s => [build('4족', '표준', ['화학:전기', '소구경'], s), build('이족', '경량', ['화학:화염'], s), build('4족', '중장갑', ['화학:부식'], s)],
  '미사일 포대': s => [build('4족', '경량', ['미사일', '소구경'], s), build('캐터필러', '표준', ['미사일', '화학:부식'], s), build('캐터필러', '중장갑', ['미사일'], s)],
};
const win = (team, c, diff, ai, n, seed) => { const b = bossTeam(c, diff); return [0, 1, 2].reduce((t, k) => t + E.matches(R, team.slice(k).concat(team.slice(0, k)), b, ai, BOSS, Math.ceil(n / 3), seed + k), 0) / 3; };
const mode = process.argv[2], only = process.argv[3];
for (const c of D.순서) {
  if (only && c.이름 !== only) continue; const s = c.내_별 / 3;
  if (mode === '난이도') { let lo = 0.4, hi = 3; for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2, a = Object.values(TEAMS).map(f => win(f(s), c, m, SMART, 60, 11)).sort((x, y) => y - x).slice(0, 4); if (a.reduce((x, y) => x + y) / 4 > c.목표_승률) lo = m; else hi = m; } console.log(c.이름, ((lo + hi) / 2).toFixed(2)); }
  if (mode === '팀') console.log(`| ${c.이름} | ${Object.values(TEAMS).map(f => pc(win(f(s), c, c.난이도, SMART, 240, 51))).join(' | ')} | ${pc(win(TEAMS['고른 팀'](s), c, c.난이도, LAZY, 240, 51))} | ${pc([0, 1, 2].reduce((t, k) => t + E.matches(R, [TEAMS['고른 팀'](s)[k]], bossTeam(c, c.난이도), SMART, BOSS, 80, 61 + k), 0) / 3)} |`);
}
if (mode === '보상') {
  const rnd = E.rng32(5), pick = (v, p) => { let u = rnd(); for (let i = 0; i < v.length; i++) { u -= p[i]; if (u <= 0) return v[i]; } return v[v.length - 1]; };
  for (const [name, box] of [['도시마다 오르는 상자', c => pick(c.상자, D.상자_확률)], ['처음부터 4~5성 상자', () => pick([4, 4.5, 5], [0.7, 0.22, 0.08])]]) {
    const N = 4000, sum = D.순서.map(() => 0), hi = D.순서.map(() => 0);
    for (let k = 0; k < N; k++) {
      const slot = Array(12).fill(D.가정.시작_별 / 12), put = g => { const i = Math.floor(rnd() * 12); if (g > slot[i]) slot[i] = g; }; // 얻은 부품은 12칸 중 맞는 칸에 끼움. 중복·합성은 계산에 안 넣음
      D.순서.forEach((c, i) => { const runs = c.보급 ? pick(D.가정.도시당_런, [0.5, 0.5]) : 1; for (let r = 0; r < runs && c.보급; r++) put(c.보급[0] + Math.floor(rnd() * ((c.보급[1] - c.보급[0]) * 2 + 1)) / 2); sum[i] += slot.reduce((a, b) => a + b); hi[i] += slot.filter(x => x >= 4).length; put(box(c)); if (c.보급 && c.이름 !== '강철 돔') put(c.상자[1]); });
    }
    console.log(name, D.순서.map((c, i) => `${c.이름} ${(sum[i] / N).toFixed(1)}성(4성↑ ${(hi[i] / N).toFixed(1)}개)`).join(', '));
  }
}
if (mode === '무기수') {
  const field = [['4족', '표준', ['소구경']], ['캐터필러', '중장갑', ['대구경']], ['이족', '경량', ['소구경']], ['4족', '중장갑', ['근접', '소구경']], ['4족', '경량', ['화학:부식', '소구경']], ['이족', '경량', ['근접:양손']]].map(x => build(...x, 11));
  for (const w of ['소구경', '화학:부식']) for (let n = 1; n <= 6; n++) { const [line, el] = w.split(':'), b = { name: 'x', legs: { type: '캐터필러', star: 5 }, body: { type: '경량', star: 1, form: '차체형' }, head: { style: '유격대', star: 4.5 }, weapons: Array.from({ length: n }, () => ({ line, el, star: 2 })) }, m = E.makeRobot(R, b); console.log(w, n + '개', m.stars + '성', `하중 ${Math.round(m.weight)}/${Math.round(m.load)}`, pc(field.reduce((t, f) => t + E.duel(R, b, f, 200, 5).win, 0) / field.length)); }
}
