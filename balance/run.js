// 밸런스 검사: node balance/run.js [항목번호...] [--n=300] [--set 경로=값 ...]
// 예) node balance/run.js            → 전체
//     node balance/run.js 2 5        → 2번(하체), 5번(머리 고장 역전)만
//     node balance/run.js 1 --set 밸런스.상성.피해=1.08
'use strict';
const E = require('./engine');
const R = E.loadRules();
const args = process.argv.slice(2);
let N = 300; const pick = [];
for (let k = 0; k < args.length; k++) {
  const a = args[k];
  if (a.startsWith('--n=')) N = +a.slice(4);
  else if (a === '--set') { const [p, v] = args[++k].split('='); const ks = p.split('.'); let o = R; while (ks.length > 1) o = o[ks.shift()]; o[ks[0]] = /^[\[{]/.test(v) ? JSON.parse(v) : isNaN(+v) ? v : +v; }
  else pick.push(+a);
}
const on = i => !pick.length || pick.includes(i);
const pc = x => Math.round(x * 100) + '%';
const out = [];
const log = s => { console.log(s); out.push(s); };

// ---------- 조립 도우미 ----------
// 로봇 한 대의 별 예산을 부품에 고르게 나눈다 (0.5 단위, 부품당 최대 5)
function build(leg, body, weapons, o = {}) {
  const S = o.stars ?? 11, roll = o.roll ?? 0;
  const slots = ['legs', ...(body === '없음' ? [] : ['body']), 'head', ...weapons.map((_, i) => 'w' + i), ...(o.shield ? ['shield'] : [])];
  const st = {}; let left = S;
  // 무기 별 계산 방식이 '최고_더하기_절반'이면 두 번째 무기부터 별이 절반으로 계산됨 → 같은 예산으로 더 높은 등급을 달 수 있음
  const half = R.밸런스.여러무기.별_계산 === '최고_더하기_절반';
  const cost = s => (half && /^w[1-9]/.test(s) ? 0.5 : s === 'shield' ? (E.shieldCost(R) || 0.001) : 1);
  for (const s of slots) st[s] = 0.5, left -= 0.5 * cost(s);
  let guard = 0;
  while (left >= 0.25 && guard++ < 200) { let moved = false; for (const s of slots) { const c = 0.5 * cost(s); if (st[s] < 5 && left >= c - 1e-9) { st[s] += 0.5; left -= c; moved = true; } } if (!moved) break; }
  const ws = weapons.map((w, i) => { const [line0, x0] = w.split('/')[0].split(':'), style = w.split('/')[1] || (i === 0 ? o.wstyle : undefined); const line = line0, x = x0; return line === '근접' ? { line, kind: x || '한손', star: st['w' + i], roll, style } : { line, el: x, star: st['w' + i], roll, style }; });
  return { name: o.name || `${leg}·${body}·${weapons.join('+')}${o.shield ? '+방패(' + (o.shield === true ? '정면' : o.shield) + ')' : ''}`,
    legs: { type: leg, star: st.legs, roll }, body: { type: body, star: body === '없음' ? 0 : st.body, roll, layout: o.layout, form: o.form }, head: { style: o.style || '유격대', star: st.head, roll },
    weapons: ws, shield: o.shield ? { star: st.shield, roll, cover: o.shield === true ? '정면' : o.shield } : null };
}
const ace = (leg, body, weapons, o = {}) => { const b = build(leg, body, weapons, { ...o, stars: 99, roll: 1 }); return b; };
const duel = (a, b, n = N, map, opts) => E.duel(R, a, b, n, 11, map, opts);

const W1 = ['근접', '소구경', '대구경', '미사일', '화학:부식', '화학:전기', '화학:화염', '화학:빙결'];
const LEGS = ['이족', '4족', '캐터필러'];
const BODIES = ['경량', '표준', '중장갑'];

// 하중 안에 들어가는 가장 두꺼운 바디 (넘치면 경량)
function fitBody(leg, weapons, shield) {
  const L = R.밸런스.하체[leg].적재, ww = weapons.reduce((t, w) => t + R.밸런스.무기[w.split(':')[0]].무게, 0) + (shield ? R.방패.무게 : 0);
  for (const b of ['중장갑', '표준', '경량']) if (R.밸런스.바디[b].무게 + ww <= L) return b;
  return '경량';
}

// 후보 조립 전체 (로봇 1대 11성)
function candidates(stars = 11) {
  const list = [];
  const wsets = [...W1.map(w => [w]), ['화학:부식', '소구경'], ['화학:전기', '대구경'], ['화학:전기', '소구경'], ['화학:부식', '대구경'], ['화학:빙결', '미사일'], ['화학:부식', '미사일'], ['소구경', '근접'], ['대구경', '소구경']];
  for (const leg of LEGS) for (const ws of wsets) for (const sh of [null, '정면']) for (const body of BODIES) {
    const w = ws.reduce((t, x) => t + R.밸런스.무기[x.split(':')[0]].무게, 0) + R.밸런스.바디[body].무게 + (sh ? R.방패.무게 : 0);
    const over = w - R.밸런스.하체[leg].적재;
    if (over > 10) continue; // 10 넘게 과적한 조합은 제외 (과적은 6번에서 따로)
    list.push(build(leg, body, ws, { stars, shield: sh }));
  }
  return list;
}

// ===== 1. 무기 계열 상성표 =====
if (on(1)) {
  log('\n## 1. 무기 계열 상성 (같은 별, 4족·표준 바디, 행이 이긴 비율)');
  log('| | ' + W1.join(' | ') + ' | 평균 |'); log('|' + '---|'.repeat(W1.length + 2));
  for (const a of W1) { let row = [], t = 0; for (const b of W1) { const r = duel(build('4족', '표준', [a]), build('4족', '표준', [b])); row.push(pc(r.win)); t += r.win; } log(`| ${a} | ${row.join(' | ')} | ${pc(t / W1.length)} |`); }
}

// ===== 2. 하체 3종 =====
if (on(2)) {
  log('\n## 2. 하체 3종 비교 (11성, 하중 안에서 가장 두꺼운 바디를 고름)');
  log('각 칸 = 그 하체로 만든 기체가 모든 무기 상대(4족·표준)와 싸운 평균 승률');
  log('| 무기 | ' + LEGS.map(l => `${l}(바디)`).join(' | ') + ' |'); log('|---|---|---|---|');
  const field = W1.map(w => build('4족', '표준', [w]));
  const legAvg = { '이족': 0, '4족': 0, '캐터필러': 0 };
  for (const w of W1) {
    const row = [];
    for (const leg of LEGS) { const body = fitBody(leg, [w]); const me = build(leg, body, [w]); let t = 0; for (const f of field) t += duel(me, f, Math.round(N / 2)).win; t /= field.length; legAvg[leg] += t / W1.length; row.push(`${pc(t)}(${body})`); }
    log(`| ${w} | ${row.join(' | ')} |`);
  }
  log(`| **평균** | ${LEGS.map(l => '**' + pc(legAvg[l]) + '**').join(' | ')} |`);
  log('\n같은 무기·같은 바디(표준)로 하체만 바꿔 맞대결 (행 하체가 이긴 비율):');
  for (const w of ['근접', '소구경', '대구경', '미사일', '화학:부식']) {
    const r = [];
    for (const [a, b] of [['이족', '4족'], ['이족', '캐터필러'], ['4족', '캐터필러']]) r.push(`${a} 대 ${b} ${pc(duel(build(a, '표준', [w]), build(b, '표준', [w])).win)}`);
    log(`- ${w}: ${r.join(', ')}`);
  }
  log('\n물 맵(밀려나면 침수)에서 하체별 승률과 빠진 비율 (근접·대구경 상대):');
  for (const leg of LEGS) { let w = 0, drown = 0, n = 0; const me = build(leg, fitBody(leg, ['소구경']), ['소구경']);
    for (const f of [build('4족', '표준', ['근접']), build('4족', '표준', ['대구경'])]) { const rnd = E.rng32(5); for (let k = 0; k < N / 2; k++) { const A = E.makeRobot(R, me), B = E.makeRobot(R, f); const F = E.fightRound(R, A, B, rnd, '물'); n++; if (A.drowned) drown++; if (B.dead && !A.dead) w++; else if (!A.dead && !B.dead && A.hp.body / A.max.body > B.hp.body / B.max.body) w++; } }
    log(`- ${leg}: 승률 ${pc(w / n)}, 물에 빠짐 ${pc(drown / n)}`); }
}

// ===== 3. 조립 메타: 어떤 조합이 혼자 너무 센가 =====
let META = null;
if (on(3)) {
  log('\n## 3. 조립 메타 (로봇 1대 11성, 모든 후보끼리 리그전)');
  const C = candidates();
  const n = Math.max(20, Math.round(N / 10));
  const score = C.map(() => 0);
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const r = duel(C[i], C[j], n); score[i] += r.win; score[j] += 1 - r.win; }
  const rank = C.map((c, i) => ({ c, s: score[i] / (C.length - 1) })).sort((a, b) => b.s - a.s);
  META = rank;
  log(`후보 ${C.length}종. 위 12개:`);
  log('| 순위 | 조립 | 별 | 평균 승률 |'); log('|---|---|---|---|');
  rank.slice(0, 12).forEach((x, k) => log(`| ${k + 1} | ${x.c.name} | ${E.buildStars(R, x.c)} | ${pc(x.s)} |`));
  log('위 6개 각각을 가장 잘 잡는 조립 (상성 확인):');
  for (const x of rank.slice(0, 6)) { let best = null, bw = 0; for (const c of C) { const r = 1 - duel(x.c, c, Math.round(N / 2)).win; if (r > bw) { bw = r; best = c; } } log(`- ${x.c.name} ← ${best.name} ${pc(bw)}`); }
  log('아래 5개:'); rank.slice(-5).forEach(x => log(`- ${x.c.name} ${pc(x.s)}`));
  const by = key => { const g = {}; for (const x of rank) { const k = key(x.c); (g[k] = g[k] || []).push(x.s); } return Object.entries(g).map(([k, v]) => `${k} ${pc(v.reduce((a, b) => a + b) / v.length)} (최고 ${pc(Math.max(...v))})`).join(', '); };
  log('- 하체별: ' + by(c => c.legs.type));
  log('- 바디별: ' + by(c => c.body.type));
  log('- 무기 수: ' + by(c => c.weapons.length + '개'));
  log('- 방패: ' + by(c => (c.shield ? '있음' : '없음')));
  log('- 주무기: ' + by(c => c.weapons.map(w => w.line).sort().join('+')));
  const over60 = rank.filter(x => x.s > 0.6);
  log(`- 평균 60% 넘는 조합: ${over60.length}개 ${over60.map(x => x.c.name).join(', ')}`);
}

// ===== 4. 여러 무기: 발사 방식과 별 계산 (미정 항목) =====
if (on(4)) {
  log('\n## 4. 여러 무기 규칙 비교 [미정 항목 시험]');
  const save = { ...R.밸런스.여러무기 };
  const field = [build('4족', '중장갑', ['대구경'].slice(0, 0).concat(['소구경'])), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:부식']), build('캐터필러', '표준', ['미사일'])];
  log('| 발사 방식 | 별 계산 | 화학+일반(4족) 평균 | 화학+일반(캐터필러) 평균 | 단일무기+두꺼운 바디 평균 |'); log('|---|---|---|---|---|');
  for (const fire of ['번갈아', '동시', '동시_감속']) for (const cnt of ['합산', '최고_더하기_절반']) {
    R.밸런스.여러무기.발사 = fire; R.밸런스.여러무기.별_계산 = cnt;
    const avg = b => field.reduce((t, f) => t + duel(b, f, Math.round(N / 2)).win, 0) / field.length;
    const a = (avg(build('4족', '경량', ['화학:전기', '소구경'])) + avg(build('4족', '경량', ['화학:부식', '소구경']))) / 2;
    const c = (avg(build('캐터필러', '경량', ['화학:전기', '대구경'])) + avg(build('캐터필러', '경량', ['화학:부식', '대구경']))) / 2;
    const s = (avg(build('4족', '중장갑', ['소구경'])) + avg(build('캐터필러', '중장갑', ['대구경']))) / 2;
    log(`| ${fire} | ${cnt} | ${pc(a)} | ${pc(c)} | ${pc(s)} |`);
  }
  Object.assign(R.밸런스.여러무기, save);
}

// ===== 5. 머리 고장 역전 장치 =====
if (on(5)) {
  log('\n## 5. 머리 고장 역전 (에이스 대 낮은 등급)');
  const A = ace('4족', '중장갑', ['대구경'].slice(0, 0).concat(['소구경']), { style: '저격수', name: '5성 으뜸 에이스(4족·중장갑·소구경)' });
  const A2 = ace('캐터필러', '중장갑', ['대구경'], { style: '저격수', name: '5성 으뜸 에이스(캐터필러·중장갑·대구경)' });
  for (const ac of [A, A2]) {
    log(`\n${ac.name} = ${E.buildStars(R, ac)}성, 상대는 8.5성(25성 팀의 한 대 수준):`);
    for (const [nm, b] of [
      ['8.5성 소구경 단일', build('4족', '표준', ['소구경'], { stars: 8.5 })],
      ['8.5성 대구경 단일', build('캐터필러', '표준', ['대구경'], { stars: 8.5 })],
      ['8.5성 화학(전기)+소구경', build('4족', '경량', ['화학:전기', '소구경'], { stars: 8.5 })],
      ['8.5성 화학(부식)+대구경', build('캐터필러', '경량', ['화학:부식', '대구경'], { stars: 8.5 })],
      ['8.5성 화학(전기) 단일', build('4족', '표준', ['화학:전기'], { stars: 8.5 })],
    ]) log(`- ${nm}: 약한 쪽 승률 ${pc(1 - duel(ac, b).win)}`);
  }
  // 같은 것을 머리 고장 효과 없이
  const save = JSON.stringify(R.머리_고장);
  R.머리_고장.화학탄_머리게이지_배율 = 1; R.머리_고장.전기탄_머리게이지_배율 = 1;
  log(`- (비교) 머리 게이지 배율을 1로 끄면 화학(전기)+소구경: ${pc(1 - duel(A, build('4족', '경량', ['화학:전기', '소구경'], { stars: 8.5 })).win)}`);
  Object.assign(R.머리_고장, JSON.parse(save));
  // 팀 단위 33 대 25
  log('\n팀 33성 대 25성 (3대 전멸전, 둘 다 교체 잘함):');
  const t33 = [build('4족', '중장갑', ['소구경'], { stars: 11 }), build('캐터필러', '중장갑', ['대구경'], { stars: 11 }), build('이족', '경량', ['근접'], { stars: 11 })];
  const t25a = [build('4족', '표준', ['소구경'], { stars: 25 / 3 }), build('캐터필러', '중장갑', ['대구경'], { stars: 25 / 3 }), build('이족', '경량', ['근접'], { stars: 25 / 3 })];
  const t25b = [build('4족', '경량', ['화학:전기', '소구경'], { stars: 25 / 3 }), build('캐터필러', '경량', ['화학:부식', '대구경'], { stars: 25 / 3 }), build('이족', '경량', ['근접'], { stars: 25 / 3 })];
  const ai = { swap: 'smart' };
  log(`- 25성 같은 구성: ${pc(1 - E.matches(R, t33, t25a, ai, ai, N, 3))}`);
  log(`- 25성 화학+일반 구성(머리 노림): ${pc(1 - E.matches(R, t33, t25b, ai, ai, N, 3))}`);
  // 에이스 몰빵 팀 대 고른 팀
  const aceTeam = [ace('4족', '중장갑', ['소구경']), build('이족', '경량', ['근접'], { stars: 6.5 }), build('캐터필러', '경량', ['대구경'], { stars: 6.5 })];
  log(`- 33성 에이스 몰빵(20+6.5+6.5) 대 33성 고른 팀(11×3): 몰빵 쪽 ${pc(E.matches(R, aceTeam, t33, ai, ai, N, 4))}`);
  const ace14 = [build('4족', '중장갑', ['소구경'], { stars: 14 }), build('이족', '경량', ['근접'], { stars: 9.5 }), build('캐터필러', '경량', ['대구경'], { stars: 9.5 })];
  log(`- (제안) 로봇 1대 14성 상한일 때 몰빵(14+9.5+9.5) 대 고른 팀: 몰빵 쪽 ${pc(E.matches(R, ace14, t33, ai, ai, N, 4))}`);
  const t33c = [build('4족', '경량', ['화학:전기', '소구경'], { stars: 11 }), build('캐터필러', '경량', ['화학:부식', '대구경'], { stars: 11 }), build('이족', '경량', ['근접'], { stars: 11 })];
  log(`- 둘 다 화학+일반 구성일 때 25성 쪽: ${pc(1 - E.matches(R, t33c, t25b, ai, ai, N, 3))}`);
}

// ===== 6. 과적 =====
if (on(6)) {
  log('\n## 6. 과적 (같은 11성, 같은 상대 무리)');
  const field = [build('4족', '표준', ['소구경']), build('4족', '표준', ['대구경']), build('4족', '표준', ['근접']), build('4족', '표준', ['화학:부식'])];
  const avg = b => field.reduce((t, f) => t + duel(b, f, Math.round(N / 2)).win, 0) / field.length;
  for (const [nm, b] of [
    ['이족·경량·소구경 (30/60, 여유)', build('이족', '경량', ['소구경'])],
    ['이족·표준·대구경 (75/60, 25% 과적)', build('이족', '표준', ['대구경'])],
    ['이족·중장갑·대구경 (90/60, 50% 과적)', build('이족', '중장갑', ['대구경'])],
    ['4족·표준·대구경 (75/80, 여유)', build('4족', '표준', ['대구경'])],
    ['4족·중장갑·대구경 (90/80, 13% 과적)', build('4족', '중장갑', ['대구경'])],
    ['4족·중장갑·대구경+소구경 (105/80, 31% 과적)', build('4족', '중장갑', ['대구경', '소구경'])],
    ['캐터필러·중장갑·대구경 (90/100, 여유)', build('캐터필러', '중장갑', ['대구경'])],
    ['캐터필러·중장갑·미사일+화학 (110/100, 10% 과적)', build('캐터필러', '중장갑', ['미사일', '화학:부식'])],
  ]) { const rb = E.makeRobot(R, b); log(`- ${nm}: 평균 ${pc(avg(b))}, 속도 ${rb.speed.toFixed(1)}, 약점게이지 ×${rb.gaugeMul.toFixed(2)}`); }
}

// ===== 7. 바디 없는 조립 (미정 항목) =====
if (on(7)) {
  log('\n## 7. 바디 없는 조립 [미정 항목 시험]');
  const field = [build('4족', '표준', ['소구경']), build('4족', '표준', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:전기'])];
  const avg = b => field.reduce((t, f) => t + duel(b, f, Math.round(N / 2)).win, 0) / field.length;
  for (const [nm, b] of [
    ['이족·바디없음·대구경', build('이족', '없음', ['대구경'])], ['이족·경량·대구경', build('이족', '경량', ['대구경'])],
    ['4족·바디없음·대구경+소구경', build('4족', '없음', ['대구경', '소구경'])], ['4족·경량·대구경+소구경', build('4족', '경량', ['대구경', '소구경'])],
    ['캐터필러·바디없음·미사일+화학', build('캐터필러', '없음', ['미사일', '화학:전기'])], ['캐터필러·경량·미사일+화학', build('캐터필러', '경량', ['미사일', '화학:전기'])],
  ]) log(`- ${nm}: ${pc(avg(b))}`);
}

// ===== 8. 맵 기물 =====
if (on(8)) {
  log('\n## 8. 맵 기물별 승률 변화 (행 기체가 상대 무리와 싸운 평균)');
  const maps = ['평지', '불바닥', '감전', '빙판', '엄폐', '물'];
  const field = [build('4족', '표준', ['소구경']), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:부식'])];
  log('| 기체 | ' + maps.join(' | ') + ' |'); log('|' + '---|'.repeat(maps.length + 1));
  for (const b of [build('이족', '경량', ['소구경']), build('캐터필러', '중장갑', ['대구경']), build('캐터필러', '표준', ['미사일']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:화염']), build('4족', '표준', ['화학:전기']), build('4족', '표준', ['화학:빙결'])]) {
    log(`| ${b.name} | ${maps.map(m => pc(field.reduce((t, f) => t + duel(b, f, Math.round(N / 3), m).win, 0) / field.length)).join(' | ')} |`);
  }
}

// ===== 9. 궁극기 타이밍 =====
if (on(9)) {
  log('\n## 9. 궁극기: 좋은 타이밍 대 아무 때나 (같은 기체끼리)');
  for (const w of ['소구경', '대구경', '근접', '화학:전기']) {
    const b = build('4족', '표준', [w]);
    log(`- ${w}: 좋은 타이밍 쪽 ${pc(duel(b, b, N, '평지', { ult: ['good', 'random'] }).win)}`);
  }
}

// ===== 10. 무기 파손 (유도로켓이 바보가 되는가) =====
if (on(10)) {
  log('\n## 10. 무기가 부서진 뒤 (캐터필러·미사일 기준)');
  const foes = [build('이족', '경량', ['근접']), build('4족', '표준', ['소구경']), build('4족', '표준', ['대구경'])];
  const run = (b) => { let lost = 0, win = 0, n = 0, afterWin = 0, afterN = 0; for (const f of foes) { const rnd = E.rng32(9); for (let k = 0; k < N / 2; k++) { const A = E.makeRobot(R, b), B = E.makeRobot(R, f); E.fightRound(R, A, B, rnd); n++; const gone = A.weapons.every(w => w.hp <= 0) || A.weapons.find(w => w.line === '미사일').hp <= 0; const won = (B.dead && !A.dead) || (!A.dead && !B.dead && A.hp.body / A.max.body > B.hp.body / B.max.body); if (gone) { lost++; afterN++; if (won) afterWin++; } if (won) win++; } } return `승률 ${pc(win / n)}, 발사대 파괴 ${pc(lost / n)}, 파괴된 판 승률 ${afterN ? pc(afterWin / afterN) : '-'}`; };
  const save = R.무기_파손.파괴후_남는_화력;
  for (const fl of [0, 0.3]) {
    R.무기_파손.파괴후_남는_화력 = fl;
    log(`\n파괴 후 남는 화력 ${fl}:`);
    log(`- 미사일만: ${run(build('캐터필러', '중장갑', ['미사일']))}`);
    log(`- 미사일 + 발사대 방패: ${run(build('캐터필러', '표준', ['미사일'], { shield: '무기' }))}`);
    log(`- 미사일 + 보조 소구경: ${run(build('캐터필러', '표준', ['미사일', '소구경']))}`);
  }
  R.무기_파손.파괴후_남는_화력 = save;
}

// ===== 11. 방패 =====
if (on(11)) {
  log('\n## 11. 방패 (11성, 방패 별 계산: ' + (R.밸런스.방패_별_계산 || '전부') + ')');
  const vs = (a, b) => pc(duel(a, b).win);
  const mis = build('캐터필러', '표준', ['미사일']), can = build('캐터필러', '중장갑', ['대구경']), chem = build('4족', '표준', ['화학:부식']), sm = build('4족', '표준', ['소구경']);
  for (const [nm, b] of [['이족·경량·근접', build('이족', '경량', ['근접'])], ['이족·경량·근접+정면 방패', build('이족', '경량', ['근접'], { shield: '정면' })], ['4족·경량·근접+정면 방패', build('4족', '경량', ['근접'], { shield: '정면' })]])
    log(`- ${nm}: 대 미사일 ${vs(b, mis)}, 대 대구경 ${vs(b, can)}, 대 화학 ${vs(b, chem)}, 대 소구경 ${vs(b, sm)}`);
  log('무거운 기체 + 방패 (안 깨지는지):');
  const field = [build('이족', '경량', ['근접']), sm, chem, build('4족', '표준', ['화학:전기']), can];
  const avg = b => field.reduce((t, f) => t + duel(b, f, Math.round(N / 2)).win, 0) / field.length;
  for (const [nm, b] of [['캐터필러·표준·미사일', mis], ['캐터필러·표준·미사일+머리 방패', build('캐터필러', '표준', ['미사일'], { shield: '머리' })], ['캐터필러·표준·미사일+발사대 방패', build('캐터필러', '표준', ['미사일'], { shield: '무기' })], ['캐터필러·중장갑·대구경+정면 방패(과적)', build('캐터필러', '중장갑', ['대구경'], { shield: '정면' })]])
    log(`- ${nm}: 평균 ${pc(avg(b))}`);
}

// ===== 12. PvE 보스 =====
if (on(12)) {
  const BS = R.PVE.보스_로봇당_별 || 11.5, BR = R.PVE.보스_능력치_굴림 ?? 0.5;
  log(`\n## 12. PvE 보스 (보스 로봇당 ${BS}성, 능력치 굴림 ${BR}, 내 로봇은 11성)`);
  const boss = [build('캐터필러', '중장갑', ['대구경'], { stars: BS, roll: BR, name: '보스 탱커' }), build('4족', '표준', ['화학:전기', '소구경'], { stars: BS, roll: BR, style: '저격수' }), build('이족', '경량', ['근접:양손'], { stars: BS, roll: BR, style: '돌격대장' })];
  const me = [build('이족', '경량', ['근접'], { stars: 11 }), build('4족', '표준', ['화학:부식', '소구경'], { stars: 11 }), build('캐터필러', '표준', ['미사일'], { stars: 11 })];
  const bossAI = { swap: 'smart', ult: 'good', policy: 'smart' };
  log(`- 3대를 잘 바꿔 씀(교체·궁극기·이동 지시 잘함): ${pc(E.matches(R, me, boss, { swap: 'smart', ult: 'good', policy: 'smart' }, bossAI, N, 21))}`);
  log(`- 교체 안 하고 한 대씩 밀어붙임(수리만, 궁극기 아무 때나): ${pc(E.matches(R, me, boss, { swap: 'none', ult: 'random' }, bossAI, N, 21))}`);
  log(`- 로봇 1대만 데려감: ${pc(E.matches(R, [me[1]], boss, { swap: 'none', ult: 'good', policy: 'smart' }, bossAI, N, 21))}`);
}

// ===== 13. 과금·노가다 =====
if (on(13)) {
  log('\n## 13. 과금·노가다가 결정적인가');
  const b = (roll, stars = 11) => build('4족', '표준', ['소구경'], { roll, stars });
  log(`- 같은 11성, 으뜸 능력치 대 보통: 으뜸 쪽 ${pc(duel(b(1), b(0)).win)}`);
  log(`- 같은 11성, 으뜸 대 최저: 으뜸 쪽 ${pc(duel(b(1), b(-1)).win)}`);
  log(`- 11성 대 8.5성(같은 조립): 11성 쪽 ${pc(duel(b(0), b(0, 8.5)).win)}`);
  log(`- 20성 으뜸(별 상한 없는 경기) 대 11성: ${pc(duel(ace('4족', '표준', ['소구경']), b(0)).win)}`);
  log(`- 11성 대 11성 장비 격차 5% 보정 적용 시: 5% 강한 쪽 (등급 +0.5성 ×4부위 ≈ 기본 +2%, 특화 +10%) ${pc(duel(b(0, 13), b(0, 11)).win)}`);
}


// ===== 16. 에이스 로망: 딱 자르는 상한 없이 =====
if (on(16)) {
  log('\n## 16. 에이스 한 대 몰빵 (딱 자르는 상한 없이 맞추기)');
  log('별 누진: 한 대가 기준(T)성을 넘으면 넘은 별을 (1+k)배로 셈. k=0이면 지금과 같음. 양쪽 능력치 굴림 0.5.');
  const ai = { swap: 'smart', ult: 'good' };
  const bal = [build('4족', '중장갑', ['화학:부식', '소구경'], { stars: 11, roll: 0.5 }), build('캐터필러', '중장갑', ['대구경'], { stars: 11, roll: 0.5 }), build('이족', '경량', ['근접'], { stars: 11, roll: 0.5 })];
  const cost = (st, T, k) => st + k * Math.max(0, st - T);
  log('| 에이스 별 | k=0 (지금) | k=0.25 | k=0.5 | k=1 |'); log('|---|---|---|---|---|');
  for (const A of [14, 16, 18, 20]) {
    const row = [];
    for (const k of [0, 0.25, 0.5, 1]) {
      const rest = Math.max(1, 33 - cost(A, 11, k)) / 2;
      const team = [build('4족', '중장갑', ['화학:부식', '소구경'], { stars: A, roll: 0.5 }), build('이족', '경량', ['근접'], { stars: Math.max(1.5, rest), roll: 0.5 }), build('캐터필러', '경량', ['대구경'], { stars: Math.max(1.5, rest), roll: 0.5 })];
      row.push(`${pc(E.matches(R, team, bal, ai, ai, N, 4))} (나머지 ${rest.toFixed(1)}성씩)`);
    }
    log(`| ${A}성 | ${row.join(' | ')} |`);
  }
}

// ===== 17. 방패: 별 계산 비율과 성능 =====
if (on(17)) {
  log('\n## 17. 방패 별 계산 비율 (같은 11성에서 방패 단 쪽 대 안 단 쪽)');
  const save = [R.밸런스.방패_별_계산, R.밸런스.방패.성능_배율];
  const field = [build('4족', '표준', ['소구경']), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:부식']), build('캐터필러', '표준', ['미사일']), build('4족', '중장갑', ['화학:전기', '소구경'])];
  const pairs = [['이족·경량·근접', '이족', '경량', ['근접'], '정면'], ['캐터필러·표준·미사일', '캐터필러', '표준', ['미사일'], '무기'], ['4족·표준·대구경', '4족', '표준', ['대구경'], '정면'], ['캐터필러·중장갑·화학+소구경', '캐터필러', '중장갑', ['화학:전기', '소구경'], '머리']];
  log('| 방패 별 계산 × 성능 | ' + pairs.map(p => p[0] + '(' + p[4] + ')').join(' | ') + ' | 평균 |'); log('|' + '---|'.repeat(pairs.length + 2));
  for (const [c, perf] of [[0.5, 1], [0.75, 1], [1, 1], [1, 1.3], [1, 1.6], [0.75, 1.15]]) {
    R.밸런스.방패_별_계산 = c; R.밸런스.방패.성능_배율 = perf;
    const row = []; let t = 0;
    for (const [, l, b, w, cov] of pairs) {
      const withS = build(l, b, w, { shield: cov }), noS = build(l, b, w);
      const a = field.reduce((x, f) => x + duel(withS, f, Math.round(N / 2)).win, 0) / field.length;
      const z = field.reduce((x, f) => x + duel(noS, f, Math.round(N / 2)).win, 0) / field.length;
      row.push(`${pc(a)} / ${pc(z)}`); t += a - z;
    }
    log(`| ${c} × ${perf} | ${row.join(' | ')} | ${t >= 0 ? '+' : ''}${Math.round(t / pairs.length * 100)}%p |`);
  }
  [R.밸런스.방패_별_계산, R.밸런스.방패.성능_배율] = save;
  log('칸 = 방패 단 기체 평균 / 같은 별에서 방패 없이 그 별을 다른 부위에 쓴 기체 평균');
}

// ===== 18. 보스 특성 =====
if (on(18)) {
  log('\n## 18. 보스 특성 (목표: 궁극기·교체를 잘 쓰면 약 55%, 대충 쓰면 크게 낮게)');
  const smart = { swap: 'smart', ult: 'good', policy: 'smart', swapGap: 0.15 }, lazy = { swap: 'none', ult: 'random' }, bossAI = { swap: 'smart', ult: 'good', policy: 'smart' };
  const BT = R.PVE.보스_특성 || {};
  for (const [name, def] of Object.entries(BT)) {
    if (name.startsWith('_')) continue;
    const S = def.별 / 3;
    const boss = def.기체.map(x => { const b = build(x.하체, x.바디, x.무기, { stars: x.별 || S, style: x.머리 || '유격대', shield: x.방패 }); const K = R.PVE.보스_특성_세기 ?? 1; b.trait = { 주는피해: (def.난이도 ?? 1) * ((x.특성 && x.특성.주는피해) || 1) }; if (x.특성) b.trait = { ...x.특성, 주는피해: b.trait.주는피해, 받는피해: x.특성.받는피해 && Object.fromEntries(Object.entries(x.특성.받는피해).map(([k2, v]) => [k2, 1 + (v - 1) * K])) }; return b; });
    const me = [build('이족', '경량', ['근접'], { stars: S, shield: '정면' }), build('4족', '표준', ['화학:부식', '소구경'], { stars: S }), build('캐터필러', '중장갑', ['대구경'], { stars: S })];
    const meAlt = def.풀이 ? def.풀이.map(x => build(x.하체, x.바디, x.무기, { stars: S, shield: x.방패 })) : null;
    const t = me.concat(meAlt ? [] : []);
    const rot = k => me.slice(k).concat(me.slice(0, k)); // 내보내는 순서를 바꿔 가며 평균 (대충 하는 사람은 순서를 고민하지 않음)
    const avg3 = ai2 => [0, 1, 2].reduce((t, k) => t + E.matches(R, rot(k), boss, ai2, bossAI, Math.round(N / 3), 31 + k), 0) / 3;
    const r1 = avg3(smart), r2 = avg3(lazy), r3 = [0, 1, 2].reduce((t, k) => t + E.matches(R, [me[k]], boss, smart, bossAI, Math.round(N / 3), 41 + k), 0) / 3;
    let line = `- **${name}** (${def.별}성, 난이도 ${def.난이도 ?? 1}): 잘 씀 ${pc(r1)}, 대충 ${pc(r2)}, 1대만 ${pc(r3)}`;
    if (meAlt) line += `, 숙제대로 다시 조립하고 잘 씀 ${pc(E.matches(R, meAlt, boss, smart, bossAI, N, 31))}`;
    log(line);
  }
}


// ===== 19. 도시 맵: 부서지는 건물 =====
if (on(19)) {
  const C = R.밸런스.맵.도시, save = [C.건물_수, C.내구도];
  log('\n## 19. 도시 맵: 부서지는 건물과 대구경 관통');
  log(`건물 ${C.건물_수}채, 내구도 ${C.내구도}. 소구경은 건물에 막힘(건물 피해 ${C.무기.소구경.건물}배), 대구경은 건물을 부수며 뒤로 ${C.무기.대구경.관통 * 100}% 들어감, 미사일 ${C.무기.미사일.관통 * 100}%, 화학 ${C.무기.화학.관통 * 100}%(상태이상은 들어감), 근접은 건물 상관없음.`);
  const field = [build('4족', '중장갑', ['화학:부식', '소구경']), build('4족', '표준', ['소구경']), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:전기']), build('캐터필러', '표준', ['미사일'])];
  const tests = [['이족·경량·소구경', build('이족', '경량', ['소구경'])], ['4족·표준·소구경', build('4족', '표준', ['소구경'])], ['캐터필러·중장갑·대구경', build('캐터필러', '중장갑', ['대구경'])], ['4족·표준·대구경', build('4족', '표준', ['대구경'])], ['캐터필러·표준·미사일', build('캐터필러', '표준', ['미사일'])], ['이족·경량·근접', build('이족', '경량', ['근접'])], ['4족·중장갑·화학+소구경', build('4족', '중장갑', ['화학:부식', '소구경'])], ['4족·표준·화학(전기)', build('4족', '표준', ['화학:전기'])]];
  const avg = (b, map) => field.reduce((t, f) => t + duel(b, f, Math.round(N / 2), map).win, 0) / field.length;
  const cfgs = [['평지', null], ['건물 2채·300', [2, 300]], ['건물 4채·300', [4, 300]], ['건물 6채·300', [6, 300]], ['건물 4채·150', [4, 150]], ['건물 4채·600', [4, 600]]];
  log('| 기체 | ' + cfgs.map(c => c[0]).join(' | ') + ' |'); log('|' + '---|'.repeat(cfgs.length + 1));
  for (const [nm, b] of tests) {
    const row = [];
    for (const [, c] of cfgs) { if (c) [C.건물_수, C.내구도] = c; row.push(pc(avg(b, c ? '도시' : '평지'))); }
    log(`| ${nm} | ${row.join(' | ')} |`);
  }
  [C.건물_수, C.내구도] = save;
  // 전멸전에서 건물이 언제 다 부서지나, 후반 쏠림
  const t1 = [build('4족', '중장갑', ['화학:부식', '소구경']), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접'])];
  const t2 = [build('4족', '표준', ['소구경']), build('캐터필러', '표준', ['미사일']), build('4족', '표준', ['화학:전기'])];
  const ai = { swap: 'smart', ult: 'good' };
  log(`\n전멸전(3대): 대구경·화학 팀 대 소구경·미사일 팀 — 평지 ${pc(E.matches(R, t1, t2, ai, ai, N, 8, '평지'))}, 도시 ${pc(E.matches(R, t1, t2, ai, ai, N, 8, '도시'))}`);
  const rnd = E.rng32(3); let left = [0, 0, 0, 0, 0, 0], cnt = [0, 0, 0, 0, 0, 0];
  for (let k = 0; k < 60; k++) { const bld = E.makeBuildings(R); const A = E.makeRobot(R, t1[1]), B = E.makeRobot(R, t2[1]); for (let r = 0; r < 6; r++) { if (A.dead || B.dead) break; E.fightRound(R, A, B, rnd, '도시', { bld }); left[r] += bld.filter(b => b.hp > 0).length / bld.length; cnt[r]++; } }
  log('캐터필러 대구경 대 캐터필러 미사일이 계속 싸울 때, 라운드 끝마다 남은 건물: ' + left.map((v, r) => cnt[r] ? `${r + 1}R ${pc(v / cnt[r])}` : '').filter(Boolean).join(', '));
}

// ===== 20. 미사일 부품 10종 (robot-parts.json) =====
const PARTS = require('../robot-parts.json').parts;
// 무기 하나를 부품 그대로(등급·유형) 달고, 남은 별(11 − 무기 별)을 하체·바디·머리에 고르게 나눔
function withPart(leg, body, part, o = {}) {
  const b = build(leg, body, ['미사일'], { stars: 11, ...o });
  let left = 11 - part.star; const sl = [b.legs, b.body, b.head]; sl.forEach(x => x.star = 0.5); left -= 1.5;
  while (left >= 0.5 - 1e-9) { let mv = false; for (const x of sl) if (x.star < 5 && left >= 0.5 - 1e-9) { x.star += 0.5; left -= 0.5; mv = true; } if (!mv) break; }
  b.weapons[0] = { line: '미사일', star: part.star, roll: 0, style: part.style }; b.name = `${leg}·${body}·${part.name}`; return b;
}
if (on(20)) {
  log('\n## 20. 미사일 부품 10종 (robot-parts.json, 로봇 1대 11성 안에서)');
  const mis = PARTS.filter(p => p.family === '미사일').sort((a, b) => a.star - b.star);
  const field = [build('4족', '중장갑', ['화학:부식', '소구경']), build('4족', '표준', ['소구경']), build('이족', '경량', ['소구경']), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:전기'])];
  const avg = (b, map) => field.reduce((t, f) => t + duel(b, f, Math.round(N / 2), map).win, 0) / field.length;
  log('기준(같은 상대 6종): 11성 고른 기체 평균. 캐터필러·중장갑·대구경 ' + pc(avg(build('캐터필러', '중장갑', ['대구경']))) + ', 4족·표준·소구경 ' + pc(avg(build('4족', '표준', ['소구경']))));
  log('| 부품 | 등급·유형 | 캐터필러·중장갑 평지 | 도시 | 4족·경량 평지 | 도시 | 이족·경량 평지 |');
  log('|---|---|---|---|---|---|---|');
  for (const p of mis) {
    const c = withPart('캐터필러', '중장갑', p), f = withPart('4족', '경량', p), bi = withPart('이족', '경량', p);
    log(`| ${p.name} | ${p.star}성 ${p.style} | ${pc(avg(c, '평지'))} | ${pc(avg(c, '도시'))} | ${pc(avg(f, '평지'))} | ${pc(avg(f, '도시'))} | ${pc(avg(bi, '평지'))} |`);
  }
  // 발사대 파괴
  const foes = [build('이족', '경량', ['근접']), build('4족', '표준', ['소구경']), build('4족', '표준', ['대구경'])];
  const run = (b) => { let lost = 0, win = 0, n = 0, aw = 0, an = 0; for (const f of foes) { const rnd = E.rng32(9); for (let k = 0; k < N / 2; k++) { const A = E.makeRobot(R, b), B = E.makeRobot(R, f); E.fightRound(R, A, B, rnd); n++; const gone = A.weapons.find(w => w.line === '미사일').hp <= 0; const won = (B.dead && !A.dead) || (!A.dead && !B.dead && A.hp.body / A.max.body > B.hp.body / B.max.body); if (gone) { lost++; an++; if (won) aw++; } if (won) win++; } } return `승률 ${pc(win / n)}, 발사대 파괴 ${pc(lost / n)}, 파괴된 판 승률 ${an ? pc(aw / an) : '-'}`; };
  const mid = mis.find(p => p.star === 3);
  log(`\n발사대가 부서졌을 때 (${mid.name} 3성, 근접·소구경·대구경 상대 한 라운드):`);
  log(`- 미사일만 (캐터필러·중장갑): ${run(withPart('캐터필러', '중장갑', mid))}`);
  const sh = withPart('캐터필러', '표준', mid); sh.shield = { star: 1, roll: 0, cover: '무기' }; sh.body.star = Math.max(0.5, sh.body.star - 0.5);
  log(`- 발사대 방패 (캐터필러·표준): ${run(sh)}`);
  const two = withPart('캐터필러', '표준', mid); two.weapons.push({ line: '소구경', star: 1, roll: 0 }); two.head.star = Math.max(0.5, two.head.star - 1);
  log(`- 보조 소구경 1성 (캐터필러·표준): ${run(two)}`);
}

// ===== 21. 바디 장갑 배치 6유형 =====
if (on(21)) {
  log('\n## 21. 바디 장갑 배치 6유형 (11성, 같은 기체에 배치만 바꿈, 같은 상대 6종 평균)');
  const field = [build('4족', '중장갑', ['화학:부식', '소구경']), build('4족', '표준', ['소구경']), build('이족', '경량', ['소구경']), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:전기'])];
  const avg = b => field.reduce((t, f) => t + duel(b, f, Math.round(N / 2)).win, 0) / field.length;
  const L = Object.keys(R.장갑배치).filter(k => k[0] !== '_');
  const bases = [['캐터필러', '중장갑', ['대구경']], ['4족', '표준', ['소구경']], ['이족', '경량', ['소구경']], ['이족', '표준', ['근접']], ['4족', '중장갑', ['화학:부식', '소구경']]];
  log('| 기체 | ' + L.join(' | ') + ' |'); log('|' + '---|'.repeat(L.length + 1));
  for (const [lg, bd, ws] of bases) log(`| ${lg}·${bd}·${ws.join('+')} | ` + L.map(l => pc(avg(build(lg, bd, ws, { layout: l })))).join(' | ') + ' |');
}

// ===== 22. 무기 유형 5종 =====
if (on(22)) {
  log('\n## 22. 무기 유형 (같은 무기끼리, 균형형 상대 승률. 목표 42~58%)');
  const ST = ['속사형', '강타형', '장거리형', '경량형'];
  log('| 무기 | ' + ST.join(' | ') + ' |'); log('|' + '---|'.repeat(ST.length + 1));
  for (const w of ['근접', '소구경', '대구경', '미사일', '화학:부식']) {
    const leg = w === '대구경' || w === '미사일' ? '캐터필러' : '4족', body = '표준';
    log(`| ${w} | ` + ST.map(st => pc(duel(build(leg, body, [w], { wstyle: st }), build(leg, body, [w])).win)).join(' | ') + ' |');
  }
}

// ===== 23. 부산 항구 (앞줄 낮은 컨테이너 둘지 뺄지) =====
if (on(23)) {
  const P = R.밸런스.맵.부산;
  log('\n## 23. 부산 항구: 앞줄 낮은 컨테이너 2개 (맵 스레드 배치)');
  log(`뒷줄 건물 4채(내구도 ${P.내구도}) + 앞줄 낮은 컨테이너 2개(내구도 ${P.앞줄_내구도}, 아래 ${P.앞줄_가림 * 100}%만 가림, 바로 옆이 바다). 같은 상대 6종 평균, 괄호는 바다에 빠진 비율.`);
  const field = [build('4족', '중장갑', ['화학:부식', '소구경']), build('4족', '표준', ['소구경']), build('캐터필러', '중장갑', ['대구경']), build('이족', '경량', ['근접']), build('4족', '표준', ['화학:전기']), build('캐터필러', '표준', ['미사일'])];
  const tests = [['이족·경량·소구경', build('이족', '경량', ['소구경'])], ['4족·표준·소구경', build('4족', '표준', ['소구경'])], ['캐터필러·중장갑·대구경', build('캐터필러', '중장갑', ['대구경'])], ['4족·표준·대구경', build('4족', '표준', ['대구경'])], ['캐터필러·표준·미사일', build('캐터필러', '표준', ['미사일'])], ['이족·경량·근접', build('이족', '경량', ['근접'])], ['4족·중장갑·화학+소구경', build('4족', '중장갑', ['화학:부식', '소구경'])], ['4족·표준·화학(전기)', build('4족', '표준', ['화학:전기'])]];
  const avg = (b, map) => { let w = 0, dr = 0; for (const f of field) { const r = duel(b, f, Math.round(N / 2), map); w += r.win; dr += r.ringout || 0; } return pc(w / field.length) + (map === '부산' ? ` (${pc(dr / field.length)})` : ''); };
  log('| 기체 | 평지 | 도시 4채 | 부산 앞줄 없음 | 부산 앞줄 있음 |'); log('|---|---|---|---|---|');
  for (const [nm, b] of tests) { const row = [avg(b, '평지'), avg(b, '도시')]; P.앞줄_켜기 = false; row.push(avg(b, '부산')); P.앞줄_켜기 = true; row.push(avg(b, '부산')); log(`| ${nm} | ${row.join(' | ')} |`); }
}

// ===== 24. 바디 형태 4갈래 + 윗몸·하체 자유 조합: 형태별 승률과 사기 조합 =====
function formOK(form, ws) {
  const FD = R.바디_형태[form] || {}; if (ws.length > (FD.자리 || []).length) return false;
  for (const w of ws) { const [line, k] = w.split(':'); if (line !== '근접') continue; if (FD.근접 === true) continue; if (FD.근접 === '한손_직결' && (k || '한손') === '한손') continue; return false; }
  return true;
}
if (on(24)) {
  log('\n## 24. 바디 형태 (인간형·포탑형·차체형·맨뼈대) × 하체 자유 조합 리그전 (11성, 하중 안 가장 두꺼운 바디)');
  const wsets = [...W1.map(w => [w]), ['화학:부식', '소구경'], ['화학:전기', '대구경'], ['소구경', '근접'], ['대구경', '소구경'], ['화학:부식', '미사일'], ['미사일', '소구경'], ['화학:전기', '소구경', '대구경'], ['화학:부식', '미사일', '소구경'], ['소구경', '소구경', '대구경']];
  const forms = ['인간형', '포탑형', '차체형', '맨뼈대'];
  const C = [];
  for (const leg of LEGS) for (const ws of wsets) for (const form of forms) {
    if (!formOK(form, ws)) continue;
    const loadMul = form === '차체형' && leg !== '이족' ? R.바디_형태.차체형.캐터_4족_적재 : 1;
    const ww = ws.reduce((t, x) => t + R.밸런스.무기[x.split(':')[0]].무게 * (form === '포탑형' && /대구경|미사일/.test(x) && ws.indexOf(x) === ws.findIndex(y => /대구경|미사일/.test(y)) ? R.바디_형태.포탑형.포탑_큰무기_무게 : 1), 0);
    let body = '경량'; if (form === '맨뼈대') body = '없음'; else for (const b of ['중장갑', '표준', '경량']) if (R.밸런스.바디[b].무게 + ww <= R.밸런스.하체[leg].적재 * loadMul) { body = b; break; }
    if (form !== '맨뼈대' && R.밸런스.바디[body].무게 + ww > R.밸런스.하체[leg].적재 * loadMul + 10) continue;
    const b = build(leg, body, ws, { form: form === '맨뼈대' ? undefined : form }); b.name = `${leg}·${form}·${body === '없음' ? '' : body + '·'}${ws.join('+')}`; b.form = form; C.push(b);
  }
  const n = Math.max(16, Math.round(N / 12)); const score = C.map(() => 0);
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const r = duel(C[i], C[j], n); score[i] += r.win; score[j] += 1 - r.win; }
  const rank = C.map((c, i) => ({ c, s: score[i] / (C.length - 1) })).sort((a, b) => b.s - a.s);
  log(`후보 ${C.length}종. 위 10개:`);
  rank.slice(0, 10).forEach((x, k) => log(`${k + 1}. ${x.c.name} ${pc(x.s)}`));
  const by = f => { const g = {}; for (const x of rank) { const k = f(x.c); (g[k] = g[k] || []).push(x.s); } return Object.entries(g).map(([k, v]) => `${k} ${pc(v.reduce((a, b) => a + b, 0) / v.length)} (최고 ${pc(Math.max(...v))}, ${v.length}종)`).join(', '); };
  log('- 형태별: ' + by(c => c.form));
  log('- 하체×형태: ' + by(c => c.legs.type + '·' + c.form));
  log('- 무기 수: ' + by(c => c.weapons.length + '개'));
  log('위 5개 각각을 가장 잘 잡는 조립:');
  for (const x of rank.slice(0, 5)) { let best = null, bw = 0; for (const c of C) { const r = 1 - duel(x.c, c, Math.round(N / 3)).win; if (r > bw) { bw = r; best = c; } } log(`- ${x.c.name} ← ${best.name} ${pc(bw)}`); }
  log('60% 넘는 조합: ' + (rank.filter(x => x.s > 0.6).map(x => `${x.c.name} ${pc(x.s)}`).join(', ') || '없음'));
}

// ===== 25. 비동기 대전: 공격(사람 조종) 대 방어(AI가 남의 편성을 운용) =====
if (on(25)) {
  log('\n## 25. 비동기 대전: 사람이 조종하는 공격 쪽 대 AI가 운용하는 방어 쪽 (같은 33성 팀끼리)');
  const teams = {
    '고른 팀': [build('4족', '중장갑', ['화학:부식', '소구경']), build('이족', '경량', ['소구경']), build('캐터필러', '중장갑', ['대구경'])],
    '근접 섞은 팀': [build('이족', '경량', ['근접']), build('4족', '표준', ['화학:전기', '소구경']), build('캐터필러', '표준', ['미사일'])],
    '미사일 포대': [build('캐터필러', '중장갑', ['미사일'], { form: '차체형' }), build('4족', '경량', ['미사일', '소구경'], { form: '포탑형' }), build('이족', '경량', ['소구경'])],
  };
  const ATK = { swap: 'smart', ult: 'good', policy: 'smart', swapGap: 0.15 }, DEF = { swap: 'smart', ult: 'good' };
  const names = Object.keys(teams);
  for (const dm of [1, 1.05, 1.1]) {
    const rows = [];
    for (const a of names) for (const d of names) { const dt = teams[d].map(b => ({ ...b, trait: dm !== 1 ? { 주는피해: dm } : null })); rows.push(E.matches(R, teams[a], dt, ATK, DEF, N, 31)); }
    log(`- 방어 쪽 주는 피해 ×${dm}: 공격 쪽 평균 승률 ${pc(rows.reduce((x, y) => x + y, 0) / rows.length)} (같은 팀끼리 ${pc(names.reduce((t, n, i) => t + rows[i * names.length + i], 0) / names.length)})`);
  }
  { const best = names.map(d => Math.max(...names.map(a => E.matches(R, teams[a], teams[d], ATK, DEF, N, 31)))); log(`- 공격 쪽이 상대 편성을 보고 3팀 중 가장 맞는 팀을 고르면: 평균 ${pc(best.reduce((x, y) => x + y, 0) / best.length)} (방어 ×1)`); }
  log('(참고) 둘 다 AI면: ' + pc(names.reduce((t, n) => t + E.matches(R, teams[n], teams[n], DEF, DEF, N, 31), 0) / names.length));
}

// ===== 26. 화력 집중: 5성 캐터필러 + 2성 무기 4~5개 (윤호 2026-12-21) =====
function custom(leg, body, ws, st, o = {}) { // 부위별 별을 직접 정함
  const b = build(leg, body, ws, { ...o, stars: 11 });
  b.legs.star = st.legs; b.body.star = body === '없음' ? 0 : st.body; b.head.star = st.head; b.weapons.forEach(w => w.star = st.w);
  b.name = o.name || b.name; return b;
}
if (on(26)) {
  const L = R.밸런스.하체.캐터필러;
  log('\n## 26. 화력 집중 기체: 5성 캐터필러 + 2성 무기 여러 개');
  log(`캐터필러 적재 ${L.적재_등급 ? L.적재_등급.join('→') + ' (등급 따라)' : L.적재 + ' (고정)'}, 차체형(자리 5, 캐터필러면 적재 +10%). 머리 동시 사격 ${JSON.stringify(R.머리_등급.동시_사격.표)}.`);
  const sets = [['소구경×4', ['소구경', '소구경', '소구경', '소구경']], ['소구경×2+대구경+부식', ['소구경', '소구경', '대구경', '화학:부식']], ['소구경×3+부식+대구경 (5개)', ['소구경', '소구경', '소구경', '화학:부식', '대구경']], ['소구경×2+미사일+전기', ['소구경', '소구경', '미사일', '화학:전기']]];
  const heads = [4.5, 2.5];
  const balanced = [build('4족', '중장갑', ['화학:부식', '소구경']), build('이족', '경량', ['소구경']), build('캐터필러', '중장갑', ['대구경'])];
  const foes = { '고른 11성': balanced[0], '이족 소구경 11성': balanced[1], '캐터필러 대구경 11성': balanced[2], '4족 전기 화학 11성': build('4족', '표준', ['화학:전기']), '이족 근접 11성': build('이족', '경량', ['근접']), '캐터필러 미사일 11성': build('캐터필러', '표준', ['미사일']) };
  const ai = { swap: 'smart', ult: 'good' };
  log('| 조립 | 별 | 무게/적재 | 1대1 평균(11성 상대 6종) | 가장 센 천적 | 팀전(나머지 두 대 나눠 33성) 대 고른 팀 |'); log('|---|---|---|---|---|---|');
  for (const [nm, ws] of sets) for (const hd of heads) {
    const ace = custom('캐터필러', '경량', ws, { legs: 5, body: 1, head: hd, w: 2 }, { form: '차체형', name: `${nm}, 머리 ${hd}성` });
    const rb = E.makeRobot(R, ace), stars = E.buildStars(R, ace);
    let t = 0, worst = null, wv = 1; for (const [fn, f] of Object.entries(foes)) { const w = duel(ace, f, Math.round(N / 2)).win; t += w; if (w < wv) { wv = w; worst = fn; } }
    const rest = 33 - stars, a = Math.floor(rest), m1 = Math.round(rest / 2 * 2) / 2, m2 = rest - m1;
    const team = [ace, build('4족', '표준', ['화학:전기', '소구경'], { stars: m1 }), build('이족', '경량', ['근접'], { stars: m2 })];
    const tw = E.matches(R, team, balanced, ai, ai, N, 41);
    log(`| ${nm}, 머리 ${hd}성 | ${stars} | ${Math.round(rb.weight)}/${Math.round(rb.load)}${rb.overR > 0 ? ' 과적' : ''} | ${pc(t / Object.keys(foes).length)} | ${worst} ${pc(1 - wv)} | ${pc(tw)} |`);
  }
  const ref = custom('캐터필러', '중장갑', ['대구경'], { legs: 5, body: 3, head: 4.5, w: 5 }, { name: '비교: 같은 별 몰빵 한 무기(캐터필러 5·중장갑 3·머리 4.5·대구경 5)' });
  { let t = 0; for (const f of Object.values(foes)) t += duel(ref, f, Math.round(N / 2)).win;
    const rest = 33 - E.buildStars(R, ref), m1 = Math.round(rest / 2 * 2) / 2;
    const tw = E.matches(R, [ref, build('4족', '표준', ['화학:전기', '소구경'], { stars: m1 }), build('이족', '경량', ['근접'], { stars: rest - m1 })], balanced, ai, ai, N, 41);
    log(`| ${ref.name} | ${E.buildStars(R, ref)} | - | ${pc(t / Object.keys(foes).length)} | - | ${pc(tw)} |`); }
  { // 머리 동시 사격 제한을 끄면 (무기 수만큼 다 쏨)
    const T = R.머리_등급.동시_사격, keep = T.켜기; T.켜기 = false;
    const ace = custom('캐터필러', '경량', ['소구경', '소구경', '소구경', '화학:부식', '대구경'], { legs: 5, body: 1, head: 2.5, w: 2 }, { form: '차체형' });
    let t = 0; for (const f of Object.values(foes)) t += duel(ace, f, Math.round(N / 2)).win; T.켜기 = keep;
    log(`| 비교: 5개 조립, 머리 2.5성, 머리 제한 끔(5개 모두 사격) | ${E.buildStars(R, ace)} | - | ${pc(t / Object.keys(foes).length)} | - | - |`); }
}

// ===== 27. 보스를 여러 다른 조립으로 깰 수 있나 (윤호 2026-12-21 "공식은 없어") =====
if (on(27)) {
  log('\n## 27. 보스마다 서로 다른 팀 6개로 도전 (잘 씀, 내 팀 합계 = 보스 별)');
  const smart = { swap: 'smart', ult: 'good', policy: 'smart', swapGap: 0.15 }, bossAI = { swap: 'smart', ult: 'good', policy: 'smart' };
  const BT = R.PVE.보스_특성 || {};
  const teams = {
    '고른 팀': S => [build('이족', '경량', ['근접'], { stars: S, shield: '정면' }), build('4족', '표준', ['화학:부식', '소구경'], { stars: S }), build('캐터필러', '중장갑', ['대구경'], { stars: S })],
    '미사일 포대': S => [build('4족', '경량', ['미사일', '소구경'], { stars: S, form: '포탑형' }), build('캐터필러', '표준', ['화학:부식', '미사일'], { stars: S, form: '차체형' }), build('캐터필러', '표준', ['미사일', '소구경'], { stars: S, form: '차체형' })],
    '같은 기체에 미사일 대신 대구경': S => [build('4족', '경량', ['대구경', '소구경'], { stars: S, form: '포탑형' }), build('캐터필러', '표준', ['화학:부식', '대구경'], { stars: S, form: '차체형' }), build('캐터필러', '표준', ['대구경', '소구경'], { stars: S, form: '차체형' })],
    '근접 돌격': S => [build('이족', '경량', ['근접:양손'], { stars: S }), build('4족', '중장갑', ['소구경', '근접'], { stars: S }), build('이족', '표준', ['근접'], { stars: S, shield: '정면' })],
    '화학 전문': S => [build('4족', '표준', ['화학:전기', '소구경'], { stars: S }), build('이족', '경량', ['화학:화염'], { stars: S }), build('4족', '중장갑', ['화학:부식', '대구경'], { stars: S })],
    '화력 집중 에이스': S => { const tot = S * 3, ace = custom('캐터필러', '경량', ['소구경', '소구경', '대구경', '화학:부식'], { legs: 5, body: 1, head: 4.5, w: 2 }, { form: '차체형' }); const r = tot - E.buildStars(R, ace), a = Math.round(r) / 2; return [ace, build('4족', '표준', ['화학:전기', '소구경'], { stars: a }), build('이족', '경량', ['근접'], { stars: r - a })]; },
    '느린 포격대': S => [build('캐터필러', '중장갑', ['대구경'], { stars: S }), build('캐터필러', '중장갑', ['대구경', '소구경'], { stars: S, form: '차체형' }), build('4족', '중장갑', ['대구경'], { stars: S })],
  };
  log('| 보스 | ' + Object.keys(teams).join(' | ') + ' |'); log('|---|' + Object.keys(teams).map(() => '---|').join(''));
  for (const [name, def] of Object.entries(BT)) {
    if (name.startsWith('_')) continue;
    const S = def.별 / 3;
    const boss = def.기체.map(x => { const b = build(x.하체, x.바디, x.무기, { stars: x.별 || S, style: x.머리 || '유격대', shield: x.방패 }); const K = R.PVE.보스_특성_세기 ?? 1; b.trait = { 주는피해: (def.난이도 ?? 1) * ((x.특성 && x.특성.주는피해) || 1) }; if (x.특성) b.trait = { ...x.특성, 주는피해: b.trait.주는피해, 받는피해: x.특성.받는피해 && Object.fromEntries(Object.entries(x.특성.받는피해).map(([k2, v]) => [k2, 1 + (v - 1) * K])) }; return b; });
    const row = Object.values(teams).map(f => { const me = f(S); const rot = k => me.slice(k).concat(me.slice(0, k)); return pc([0, 1, 2].reduce((t, k) => t + E.matches(R, rot(k), boss, smart, bossAI, Math.round(N / 3), 51 + k), 0) / 3); });
    log(`| ${name} (${def.별}성) | ${row.join(' | ')} |`);
  }
}

// ===== 28. 미사일 묶음 진단: 한 라운드에 몇 번 쏘나, 무엇이 센가 =====
if (on(28)) {
  log('\n## 28. 미사일+소구경 진단');
  const top = build('4족', '경량', ['미사일', '소구경'], { form: '포탑형' });
  const field = [build('4족', '중장갑', ['소구경', '근접'], { form: '포탑형' }), build('캐터필러', '중장갑', ['대구경', '소구경'], { form: '차체형' }), build('4족', '중장갑', ['화학:부식', '소구경'], { form: '포탑형' }), build('이족', '경량', ['소구경']), build('이족', '경량', ['근접']), build('캐터필러', '중장갑', ['대구경']), build('4족', '표준', ['화학:전기', '소구경']), build('이족', '표준', ['소구경', '근접'])];
  const rnd = E.rng32(7); let shots = 0, salvos = 0, t = 0, k = 0;
  for (const f of field) for (let j = 0; j < 20; j++) { const A = E.makeRobot(R, top), B2 = E.makeRobot(R, f); const F = E.fightRound(R, A, B2, rnd); const m = A.weapons.find(w => w.line === '미사일'); shots += m.shots || 0; salvos += (m.shots || 0) / m.mag; t += F.t; k++; }
  log(`- 한 라운드 평균 ${(t / k).toFixed(1)}초, 미사일 ${(shots / k).toFixed(1)}발(일제사격 ${(salvos / k).toFixed(2)}번)`);
  const avg = b => field.reduce((a, f) => a + duel(b, f, Math.round(N / 2)).win, 0) / field.length;
  log(`- 미사일+소구경 대 상위 8종 평균 ${pc(avg(top))}, 미사일만 ${pc(avg(build('4족', '경량', ['미사일'], { form: '포탑형' })))}, 소구경만 ${pc(avg(build('4족', '경량', ['소구경'], { form: '포탑형' })))}, 소구경+소구경 ${pc(avg(build('4족', '경량', ['소구경', '소구경'], { form: '포탑형' })))}`);
}

if (!pick.length) require('fs').writeFileSync(require('path').join(__dirname, '결과.md'), `# 밸런스 시뮬레이션 결과\n\n판 수 N=${N}. 다시 만들기: \`node balance/run.js\`\n` + out.join('\n') + '\n');
