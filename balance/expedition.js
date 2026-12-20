// 원정(로그라이트 PvE) 밸런스 시뮬레이션: node balance/expedition.js [--n=판수] [--set 경로=값]
// 런 한 번 = 3구간 × 칸 여러 개 + 보스. 3대의 파손과 정비 자원·임시 개조는 런 안에서만 이어짐(SPEC 6-1).
// 숫자는 config/rules.json의 "원정" 항목을 읽음. 결과는 balance/결과_원정.md
const E = require('./engine');
const R = E.loadRules();
const args = process.argv.slice(2);
let N = 200;
for (let k = 0; k < args.length; k++) {
  const a = args[k];
  if (a.startsWith('--n=')) N = +a.slice(4);
  else if (a === '--set') { const [p, v] = args[++k].split('='); const ks = p.split('.'); let o = R; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = /^[\[{]/.test(v) ? JSON.parse(v) : isNaN(+v) ? v : +v; }
}
const X = R.원정, XB = X.밸런스 || {};
const out = []; const log = s => { console.log(s); out.push(s); };
const pc = x => Math.round(x * 100) + '%';

// ---------- 조립 도우미 (run.js의 build와 같은 방식: 별을 부품에 고르게) ----------
function build(leg, body, weapons, o = {}) {
  const S = o.stars ?? 11, roll = o.roll ?? 0;
  const slots = ['legs', ...(body === '없음' ? [] : ['body']), 'head', ...weapons.map((_, i) => 'w' + i)];
  const st = {}; let left = S;
  for (const s of slots) st[s] = 0.5, left -= 0.5;
  let guard = 0;
  while (left >= 0.25 && guard++ < 200) { let moved = false; for (const s of slots) if (st[s] < 5 && left >= 0.5 - 1e-9) { st[s] += 0.5; left -= 0.5; moved = true; } if (!moved) break; }
  if (o.boost) { const k = o.boost.slot; st[k] = Math.min(5, st[k] + o.boost.add); }
  const ws = weapons.map((w, i) => { const [line, x] = w.split(':'); return line === '근접' ? { line, kind: x || '한손', star: st['w' + i], roll } : { line, el: x, star: st['w' + i], roll }; });
  return { name: o.name || `${leg}·${o.form || '인간형'}·${body}·${weapons.join('+')}`, legs: { type: leg, star: st.legs, roll }, body: { type: body, star: body === '없음' ? 0 : st.body, roll, form: o.form },
    head: { style: o.style || '유격대', star: st.head, roll }, weapons: ws, shield: null, trait: o.trait || null };
}
function fitBody(leg, ws, form) {
  const loadMul = form === '차체형' && leg !== '이족' ? R.바디_형태.차체형.캐터_4족_적재 : 1;
  const ww = ws.reduce((t, x) => t + R.밸런스.무기[x.split(':')[0]].무게, 0);
  for (const b of ['중장갑', '표준', '경량']) if (R.밸런스.바디[b].무게 + ww <= R.밸런스.하체[leg].적재 * loadMul) return b;
  return '경량';
}

// ---------- 양산형 적 자동 편성 (SPEC 6-1-4) ----------
// 도시 주제 = 하체·무기 계열 가중치. 별 합계는 내 팀 33성 × 구간 비율
const THEMES = XB.도시_주제 || {
  기본: { 하체: { 이족: 1, '4족': 1, 캐터필러: 1 }, 무기: { 근접: 1, 소구경: 1.4, 대구경: 1, 미사일: 0.6, '화학:부식': 0.5, '화학:전기': 0.5, '화학:화염': 0.5, '화학:빙결': 0.5 } },
};
function pickW(rnd, table) { const ks = Object.keys(table), tot = ks.reduce((t, k) => t + table[k], 0); let u = rnd() * tot; for (const k of ks) { u -= table[k]; if (u <= 0) return k; } return ks[ks.length - 1]; }
function enemyRobot(rnd, theme, stars, roll, extra = {}) {
  const T = THEMES[theme] || THEMES.기본;
  const leg = pickW(rnd, T.하체);
  const form = pickW(rnd, { 인간형: 2, 포탑형: 1, 차체형: leg === '이족' ? 0.3 : 1 });
  const nW = rnd() < (XB.적_두무기_확률 ?? 0.35) ? 2 : 1;
  const ws = [];
  for (let k = 0; k < nW; k++) { let w = pickW(rnd, T.무기); if (w === '근접' && form !== '인간형') w = '근접:한손'; if (ws.includes(w)) continue; ws.push(w); }
  if (ws.length === 2 && ws.every(w => w.startsWith('화학'))) ws.pop();
  const body = fitBody(leg, ws, form);
  const style = pickW(rnd, { 유격대: 1, 저격수: 1, 돌격대장: 1, 사냥꾼: 1, 해체자: 1 });
  return build(leg, body, ws, { stars, roll, form, style, ...extra });
}
function enemyTeam(rnd, theme, ratio, roll, kind, count = 3) {
  const per = Math.round(33 * ratio / 3 * 2) / 2;
  const team = Array.from({ length: count }, () => enemyRobot(rnd, theme, per, roll));
  if (kind === '정예') { // 한 부위만 1.5~2성 높은 이름 붙은 개조기
    const [lo, hi] = X.정예_부위_등급_추가; const add = Math.round((lo + rnd() * (hi - lo)) * 2) / 2;
    const k = Math.floor(rnd() * team.length); const b = team[k];
    const slot = ['legs', 'body', 'head'][Math.floor(rnd() * 3)];
    if (b[slot] && b[slot].star) b[slot].star = Math.min(5, b[slot].star + add); else b.weapons[0].star = Math.min(5, b.weapons[0].star + add);
  }
  return team;
}
function bossTeam(rnd, theme, ratio) {
  const team = enemyTeam(rnd, theme, ratio, X.무작위_옵션_굴림.보스, '보스');
  // 보스 특성: 기체마다 강한 계열(받는 피해 ×0.6) 하나와 약한 계열(×1.4) 하나 + 난이도(주는 피해 배율)
  const lines = ['근접', '소구경', '대구경', '미사일', '화학'];
  for (const b of team) { const s = lines[Math.floor(rnd() * 5)]; let w = lines[Math.floor(rnd() * 5)]; if (w === s) w = lines[(lines.indexOf(s) + 2) % 5]; b.trait = { 받는피해: { [s]: 0.6, [w]: 1.4 }, 주는피해: XB.보스_난이도 ?? 1 }; }
  return team;
}

// ---------- 내 팀 ----------
const TEAMS = {
  '고른 팀': [['4족', '중장갑', ['화학:부식', '소구경']], ['이족', '경량', ['소구경']], ['캐터필러', '중장갑', ['대구경']]],
  '근접 섞은 팀': [['이족', '경량', ['근접']], ['4족', '표준', ['화학:전기', '소구경']], ['캐터필러', '표준', ['미사일']]],
  '한 계열 몰빵(소구경만)': [['이족', '경량', ['소구경']], ['4족', '중장갑', ['소구경']], ['캐터필러', '중장갑', ['소구경']]],
};
function myTeam(name, stars, mods) { return TEAMS[name].map(([l, b, w]) => build(l, b, w, { stars: stars / 3, roll: 0.3, trait: mods ? { ...mods } : null })); }

// ---------- 런 한 번 ----------
const SMART = { swap: 'smart', ult: 'good', policy: 'smart', swapGap: 0.15 }, LAZY = { swap: 'none', ult: 'random' }, ENEMY = { swap: 'smart', ult: 'good' }, DUMB = { swap: 'none', ult: 'random' };
// 구간 위협도: 별만으로는 난이도가 거의 안 바뀜(기본 능력치가 0.5성당 +1%라서) → 적 AI 수준과 주는 피해 배율로 곡선을 만듦
const THREAT = XB.구간_위협 || [{ 피해: 0.75, AI: '단순' }, { 피해: 0.85, AI: '단순' }, { 피해: 0.95, AI: '똑똑' }];
function heal(rb) { // 정비소·응급 수리 한 곳: 경기 안 수리와 같은 규칙(가장 많이 잃은 부위, 40%·완파 20%)
  if (rb.dead) { rb.dead = false; rb.drowned = false; rb.hp.body = rb.max.body * X.정비소.완파_회복_비율; return; }
  E.repair(R, rb);
}
function afterFight(team) { // 전투 뒤 현장 정비: 모든 부위가 잃은 내구도의 일부를 회복, 완파된 기체는 낮은 내구도로 돌아옴
  const k = XB.전투후_회복 ?? 0, back = XB.완파_복귀 ?? 0;
  for (const r of team) {
    if (r.dead) { if (back > 0) { r.dead = false; r.drowned = false; r.hp.body = r.max.body * back; } else continue; }
    for (const p of ['body', 'legs', 'head']) r.hp[p] += (r.max[p] - r.hp[p]) * k;
    for (const w of r.weapons) w.hp += (w.max - w.hp) * k;
    if (r.shield) r.shield.hp += (r.shield.max - r.shield.hp) * k;
    if (r.hp.head > 0) r.headPerma = false;
  }
}
function worst(team) { let b = null, v = -1; for (const r of team) { const x = r.dead ? 2 : 1 - r.hp.body / r.max.body; if (x > v) { v = x; b = r; } } return b; }
function teamHP(team) { return team.reduce((t, r) => t + (r.dead ? 0 : r.hp.body / r.max.body), 0) / team.length; }
function resetFight(team) { for (const r of team) for (const w of r.weapons) { w.ammo = w.mag; w.reloadLeft = 0; } }

const hpLost = [];
function run(rnd, opt) {
  const { team: tname, stars, ai, theme = '기본', path = 'smart' } = opt;
  const mods = { 주는피해: 1 };
  let team = myTeam(tname, stars).map(b => E.makeRobot(R, b));
  let res = 0, fights = 0, log = [];
  const R1 = X.적_별_비율;
  const segs = [R1['1구간'], R1['2구간'], R1['3구간']];
  const nodesPer = XB.구간당_칸 ?? 3;
  for (let s = 0; s < 3; s++) {
    for (let k = 0; k < nodesPer; k++) {
      // 칸 고르기: 똑똑한 길 = 많이 다쳤으면 정비소, 아니면 정예(구간당 1번)·일반전. 정비소가 늘 있지는 않음(이웃 칸 2~3개 중)
      const hp = teamHP(team); const choices = [];
      for (let c = 0; c < 2 + (rnd() < 0.5 ? 1 : 0); c++) choices.push(pickW(rnd, X.칸_비율));
      let node;
      if (path === 'smart') node = hp < 0.6 && choices.includes('정비소') ? '정비소' : choices.includes('정예') && hp > 0.75 ? '정예' : choices.includes('일반전') ? '일반전' : choices[0];
      else node = choices[0];
      if (node === '정비소') { for (let q = 0; q < X.정비소.수리_곳; q++) { const r = worst(team); heal(r); } continue; }
      if (node === '부품_보급' || node === '사건') { if (node === '사건' && rnd() < 0.5) res += 1; continue; }
      // 응급 수리: 전투 앞에 자원 2로 한 곳
      while (res >= X.정비_자원.응급_수리_비용 && (worst(team).dead || worst(team).hp.body / worst(team).max.body < 0.4)) { res -= X.정비_자원.응급_수리_비용; heal(worst(team)); }
      const elite = node === '정예';
      const foe = enemyTeam(rnd, theme, segs[s], elite ? X.무작위_옵션_굴림.정예 : X.무작위_옵션_굴림.일반, elite ? '정예' : '일반', elite ? 3 : (THREAT[s].대수 || 3));
      resetFight(team); for (const r of team) r.trait = { ...(r.trait || {}), 주는피해: mods.주는피해 };
      const hpPre = teamHP(team);
      const th = THREAT[s]; foe.forEach(b => { b.trait = { 주는피해: th.피해 * (elite ? 1 + (XB.정예_추가_피해 ?? 0.1) : 1) }; });
      const w = E.match(R, team, foe, ai, th.AI === '똑똑' || elite ? ENEMY : DUMB, rnd);
      fights++;
      if (w < 1) return { win: false, at: `${s + 1}구간 ${elite ? '정예' : '일반전'}`, fights };
      hpLost.push(hpPre - teamHP(team)); afterFight(team);
      if (elite) mods.주는피해 *= 1 + (XB.임시_개조_효과 ?? 0.05); else res += X.정비_자원.일반전_승리;
    }
  }
  // 보스 직전 정비소
  if (X.보스_직전_정비소) for (let q = 0; q < X.정비소.수리_곳; q++) heal(worst(team));
  while (res >= X.정비_자원.응급_수리_비용 && worst(team).hp.body / worst(team).max.body < 0.7) { res -= X.정비_자원.응급_수리_비용; heal(worst(team)); }
  const [blo, bhi] = R1.보스; const boss = bossTeam(rnd, theme, blo + rnd() * (bhi - blo));
  resetFight(team); for (const r of team) r.trait = { ...(r.trait || {}), 주는피해: mods.주는피해 };
  const w = E.match(R, team, boss, ai, ENEMY, rnd); fights++;
  return { win: w >= 1, at: w >= 1 ? '클리어' : '보스', fights, hpBefore: teamHP(team) };
}

function trial(opt, n = N, seed = 1) {
  const rnd = E.rng32(seed); let win = 0, fights = 0; const where = {};
  for (let k = 0; k < n; k++) { const r = run(rnd, opt); if (r.win) win++; fights += r.fights; where[r.at] = (where[r.at] || 0) + 1; }
  return { p: win / n, fights: fights / n, where };
}
const whereStr = w => Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${pc(v / N)}`).join(', ');

log('# 원정 시뮬레이션 결과\n');
log(`판 수 N=${N}. 다시 만들기: \`node balance/expedition.js\`. 적 별 비율 ${JSON.stringify(X.적_별_비율)}, 구간당 전투 칸 ${XB.구간당_칸 ?? 3}, 보스 난이도 ${XB.보스_난이도 ?? 1}`);
log('\n## 1. 팀별 클리어율 (33성, 잘 씀 = 교체·궁극기·이동 지시 잘함 + 다치면 정비소로 가는 길)');
log('| 팀 | 잘 씀 | 대충 씀 | 어디서 지나 (잘 씀) |'); log('|---|---|---|---|');
for (const t of Object.keys(TEAMS)) { const a = trial({ team: t, stars: 33, ai: SMART }); const b = trial({ team: t, stars: 33, ai: LAZY, path: 'random' }); log(`| ${t} | ${pc(a.p)} | ${pc(b.p)} | ${whereStr(a.where)} |`); }

log(`(참고) 이긴 전투 한 번에 팀 내구도가 평균 ${pc(hpLost.reduce((a, b) => a + b, 0) / Math.max(1, hpLost.length))} 줄어듦 (전투 뒤 현장 정비 전)`);
log('\n## 2. 별 합계별 클리어율 (고른 팀, 잘 씀). 막힌 플레이어가 부품을 모으며 올라가는 길');
const curve = {};
for (const s of [22, 25, 28, 30, 33]) { const a = trial({ team: '고른 팀', stars: s, ai: SMART }); curve[s] = a.p; log(`- ${s}성: ${pc(a.p)} (평균 전투 ${a.fights.toFixed(1)}번, ${whereStr(a.where)})`); }

log('\n## 3. 막힌 도시를 넘는 데 걸리는 런 수 (무과금)');
log('가정: 런마다 진 이유 카드와 보스 정찰로 다시 조립(+클리어율), 회수 부품으로 별이 조금씩 오름. 표 2의 곡선을 씀.');
const lerp = s => { const ks = Object.keys(curve).map(Number).sort((a, b) => a - b); if (s <= ks[0]) return curve[ks[0]]; for (let i = 1; i < ks.length; i++) if (s <= ks[i]) { const t = (s - ks[i - 1]) / (ks[i] - ks[i - 1]); return curve[ks[i - 1]] + t * (curve[ks[i]] - curve[ks[i - 1]]); } return curve[ks[ks.length - 1]]; };
const gain = XB.런당_별_오름 ?? 0.5, scout = XB.정찰_뒤_클리어_배율 ?? 1.15;
for (const s0 of [25, 28, 30]) {
  let alive = 1, exp = 0, med = null; const rows = [];
  for (let r = 1; r <= 20; r++) { const p = Math.min(0.95, lerp(Math.min(33, s0 + gain * (r - 1))) * (r > 1 ? scout : 1)); exp += alive * p * r; if (med === null && 1 - alive * (1 - p) >= 0.5) med = r; alive *= 1 - p; if (r <= 6) rows.push(pc(1 - alive)); }
  log(`- 시작 ${s0}성: 런 1~6까지 누적 클리어 ${rows.join(' → ')}, 절반이 넘는 런 ${med}번째, 평균 ${(exp / (1 - alive)).toFixed(1)}런`);
}
require('fs').writeFileSync(require('path').join(__dirname, '결과_원정.md'), out.join('\n') + '\n');
