// 계산 검사: node tools/check/checks.js
// 화면 없이 게임 숫자와 전투 계산이 깨지지 않았는지 빠르게(1분 안) 확인한다.
// 승률이 "좋은지"는 보지 않는다(그건 밸런스 스레드 일). 여기서는 "돌아가는지, 숫자가 말이 되는지"만 본다.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
let fail = 0;
const t0 = Date.now();
function check(name, fn) {
  const s = Date.now();
  try { const note = fn(); console.log(`통과  ${name}${note ? ' · ' + note : ''} (${((Date.now() - s) / 1000).toFixed(1)}초)`); }
  catch (e) { fail++; console.log(`실패  ${name}\n      ${String(e && e.stack || e).split('\n').slice(0, 4).join('\n      ')}`); }
}
const must = (ok, msg) => { if (!ok) throw new Error(msg); };
const num = (x, what) => must(typeof x === 'number' && Number.isFinite(x), `${what} 값이 숫자가 아님: ${x}`);

// 1. 모든 JSON 파일이 읽히는지 (쉼표 하나 빠져도 게임이 안 켜짐)
check('JSON 파일 읽기', () => {
  const files = [];
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (['.git', 'node_modules', 'vendor', 'out'].includes(f.name)) continue; const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.json')) files.push(p); } };
  walk(ROOT);
  for (const f of files) { try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { throw new Error(`${path.relative(ROOT, f)}: ${e.message}`); } }
  return `${files.length}개`;
});

// 2. 부품 데이터: 170종이 다 있고 수치가 숫자인지
check('부품 데이터(robot-parts.json)', () => {
  const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'robot-parts.json'), 'utf8'));
  let n = 0, bad = [];
  const visit = (o, where) => {
    if (Array.isArray(o)) return o.forEach((x, i) => visit(x, where));
    if (!o || typeof o !== 'object') return;
    if (o.name && o.stats && typeof o.stats === 'object') { n++; for (const [k, v] of Object.entries(o.stats)) if (typeof v === 'number' && !Number.isFinite(v)) bad.push(`${o.name}.${k}`); if (o.stars !== undefined) must(o.stars >= 0.5 && o.stars <= 5, `${o.name} 등급이 0.5~5 밖: ${o.stars}`); }
    for (const v of Object.values(o)) visit(v, where);
  };
  visit(P);
  must(!bad.length, '숫자가 아닌 수치: ' + bad.slice(0, 5).join(', '));
  if (P.gachaPct) { const s = Object.values(P.gachaPct).reduce((a, b) => a + b, 0); must(s > 0 && s <= 100.0001, `뽑기 확률 합이 이상함: ${s}`); }
  return `부품 ${n}개`;
});

// 3. v1.1 게임(index.html) 전투 계산: 경기가 끝나고 승자가 나오는지
check('v1.1 전투 계산(index.html SIM)', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const m = html.match(/\/\*SIM-START[\s\S]*SIM-END\*\//);
  must(m, 'index.html에 SIM-START~SIM-END 구간이 없음');
  const { W, EL, mk, newFight, step, over, winner } = new Function(m[0] + '; return {W,EL,mk,newFight,step,over,winner};')();
  const types = Object.keys(W), E = Object.keys(EL);
  let games = 0;
  for (const a of types) for (const b of types) for (let i = 0; i < 4; i++) {
    const R = [mk(a, E[i % E.length]), mk(b, E[(i + 1) % E.length])], F = newFight();
    let guard = 0;
    while (!over(F, R)) { step(F, R, 1 / 30, Math.random); must(++guard < 30 * 600, `${a} 대 ${b} 경기가 10분 넘게 안 끝남`); }
    must([0, 1].includes(winner(R)), `${a} 대 ${b} 승자가 이상함: ${winner(R)}`); num(F.t, '경기 시간'); games++;
  }
  return `${games}판`;
});

// 4. 본편 전투 엔진(balance/engine.js): 계열·하체·맵을 골고루 싸움
const E = require(path.join(ROOT, 'balance', 'engine.js'));
const R = E.loadRules();
function build(leg, body, weapons, stars = 11) {
  const slots = ['legs', 'body', 'head', ...weapons.map((_, i) => 'w' + i)], st = {}; let left = stars;
  for (const s of slots) st[s] = 0.5, left -= 0.5;
  while (left >= 0.5) for (const s of slots) if (left >= 0.5 && st[s] < 5) { st[s] += 0.5; left -= 0.5; }
  return { name: `${leg}·${body}·${weapons.join('+')}`, legs: { type: leg, star: st.legs, roll: 0 }, body: { type: body, star: st.body, roll: 0 }, head: { style: '유격대', star: st.head, roll: 0 },
    weapons: weapons.map((w, i) => { const [line, x] = w.split(':'); return line === '근접' ? { line, kind: x || '한손', star: st['w' + i], roll: 0 } : { line, el: x, star: st['w' + i], roll: 0 }; }), shield: null };
}
const LINES = ['근접', '소구경', '대구경', '미사일', '화학:부식', '화학:전기', '화학:화염', '화학:빙결'];
const LEGS = ['이족', '4족', '캐터필러'], BODIES = ['경량', '표준', '중장갑'];
check('본편 전투 엔진 1대1 (계열 8×8)', () => {
  for (const a of LINES) for (const b of LINES) {
    const r = E.duel(R, build('4족', '표준', [a]), build('4족', '표준', [b]), 4, 3);
    for (const k of ['win', 'time', 'timeout']) num(r[k], `${a} 대 ${b} ${k}`);
    must(r.win >= 0 && r.win <= 1, `${a} 대 ${b} 승률이 0~1 밖: ${r.win}`);
    must(r.time > 0, `${a} 대 ${b} 경기 시간이 0`);
  }
  return '64조합';
});
check('본편 전투 엔진 하체·바디·맵', () => {
  let n = 0;
  for (const leg of LEGS) for (const body of BODIES) for (const map of [undefined, '도시', '부산', '물']) {
    const r = E.duel(R, build(leg, body, ['소구경']), build('4족', '표준', ['대구경']), 2, 5, map);
    num(r.win, `${leg}·${body} ${map || '돔'} 승률`); num(r.time, '경기 시간'); n++;
  }
  // 여러 무기 조립(고인물식 괴상한 조합)도 돌아가는지
  const odd = build('캐터필러', '중장갑', ['미사일', '미사일', '소구경', '화학:화염'], 16);
  num(E.duel(R, odd, build('이족', '경량', ['근접']), 2, 9).win, '여러 무기 조립 승률'); n++;
  return `${n}조합`;
});
check('본편 3대 전멸전', () => {
  const tA = [build('이족', '경량', ['소구경']), build('4족', '표준', ['화학:부식']), build('캐터필러', '중장갑', ['대구경'])];
  const tB = [build('4족', '표준', ['근접']), build('이족', '표준', ['미사일']), build('캐터필러', '표준', ['화학:전기'])];
  const ai = { swap: 'smart', ult: 'good', policy: 'smart' };
  const w = E.matches(R, tA, tB, ai, { swap: 'none', ult: 'random' }, 4, 11);
  num(w, '전멸전 승률'); must(w >= 0 && w <= 1, `전멸전 승률이 0~1 밖: ${w}`);
  return '4판';
});
check('같은 씨앗이면 같은 결과(재현성)', () => {
  const a = build('이족', '경량', ['소구경']), b = build('캐터필러', '중장갑', ['대구경']);
  const r1 = E.duel(R, a, b, 6, 42), r2 = E.duel(R, a, b, 6, 42);
  must(JSON.stringify(r1) === JSON.stringify(r2), `같은 씨앗인데 결과가 다름: ${JSON.stringify(r1)} / ${JSON.stringify(r2)}`);
});

// 5. 3D 데모 전투 계산(prototype/battle-sim.js)
check('3D 데모 전투 계산(battle-sim.js)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js'));
  const builds = [
    { legs: '이족', body: '경량', weapon: '말벌', ammo: '철갑탄', shield: null },
    { legs: '캐터필러', body: '중장갑', weapon: '대포', ammo: '철갑탄', shield: null },
    { legs: '이족', body: '경량', weapon: '검', ammo: '철갑탄', shield: 'weapon' },
    { legs: '이족', body: '표준', weapon: '부식포', ammo: '고폭탄', shield: 'head' },
  ];
  let n = 0;
  for (const a of builds) for (const b of builds) for (let s = 1; s <= 3; s++) {
    const r = S.run(a, b, s * 7919);
    must(['A', 'B'].includes(r.winner) || r.winner === null || r.winner === 'draw', `승자가 이상함: ${r.winner}`);
    num(r.time, '경기 시간'); n++;
  }
  return `${n}판`;
});

// 5b. 전투 v0.3: 머리 등급별 지시 횟수(2/3/4), 패턴 예고(tell), 카운터 보상, 즉시 반격 사격
check('3D 데모 전투 v0.3 — 지시 횟수·예고·카운터', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js'));
  const a = { legs: '이족', body: '경량', weapon: '말벌', ammo: '철갑탄', shield: null, headAI: '무기 먼저 노림' };
  const b = { legs: '캐터필러', body: '중장갑', weapon: '대포', ammo: '철갑탄', shield: null, headAI: '거리 유지 카이팅' };
  for (const [g, n] of [[1, 2], [3, 3], [5, 4]]) {
    const c = S.create({ ...a, headGrade: g }, b, 1, { ult: true }); must(c.A.ordersLeft === n, `머리 ${g}성 지시 횟수 ${c.A.ordersLeft}(기대 ${n})`);
  }
  // 대구경 상대에게 피해라를 언제 누르든 예고(tell)가 최소 한 번 뜬다 → 그 순간 지시하면 카운터 성공·즉시 반격·궁극기 +25%
  const c = S.create(a, b, 7919, { ult: true }); let told = null, ok = null;
  for (let i = 0; i < 4000 && !c.over; i++) { S.aiOrders(c, 'B'); S.step(c);
    if (!told && c.B.tell && !c.B.tell.used) { told = { t: c.time, kind: c.B.tell.kind, counter: c.B.tell.counter }; const g0 = c.A.ultGauge, n0 = c.A.st.counter || 0; S.order(c, 'A', c.B.tell.counter); ok = { ev: c.events.some(e => e.type === 'counter'), g: +(c.A.ultGauge - g0).toFixed(2), st: (c.A.st.counter || 0) - n0, cd0: c.A.guns.every(g => g.cd === 0) }; } }
  must(told, '대구경 상대가 4000스텝 안에 과열 예고를 한 번도 안 띄움');
  must(ok && ok.ev && ok.g === 0.25 && ok.st === 1, `카운터 보상이 이상함: ${JSON.stringify(ok)} / tell ${JSON.stringify(told)}`);
  must(ok.cd0, '카운터 성공 후 즉시 반격 사격 쿨타임이 0이 아님');
  // 4종 성향 모두 전투가 끝까지 돌고 예고 이벤트가 나오는지
  let tells = 0, counters = 0;
  for (const ai of S.C.headAI) for (const s of [3, 17, 29]) {
    const r = S.run({ ...a, headAI: ai, headGrade: 5 }, { ...b, headAI: ai, headGrade: 5 }, s * 7919);
    must(['A', 'B'].includes(r.winner), `${ai} 경기 승자가 이상함: ${r.winner}`);
    tells += r.events.filter(e => e.type === 'tell').length; counters += r.events.filter(e => e.type === 'counter').length;
  }
  must(tells > 0, '성향별 12판에서 예고 이벤트가 하나도 안 나옴'); must(counters > 0, '성향별 12판에서 카운터가 하나도 안 나옴');
  return `예고 ${tells}회 · 카운터 ${counters}회`;
});

// 5c. 전투 v0.3 2차: 구성별 궁극기 5종, 기본 교전 거리(prefMul), 편중 장착 반동 열기, 대구경 후폭풍
check('3D 데모 전투 v0.3 2차 — 궁극기 구성·교전 거리·반동/후폭풍', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js'));
  const mk = o => ({ legs: '이족', body: '경량', weapon: '말벌', ammo: '철갑탄', shield: null, headGrade: 3, ...o });
  const style = b => S.ultStyle(S.create(b, mk({}), 1).A);
  const cases = [[mk({ weapons: [{ key: '말벌', grade: 5, ammo: '철갑탄' }] }), '구미호'], [mk({ legs: '캐터필러', weapons: [{ key: '말벌', grade: 5, ammo: '철갑탄' }] }), '신기전'], [mk({ body: '중장갑' }), '철벽 돌진'], [mk({ body: '표준', shield: 'head', weapons: [{ key: '대포', grade: 3, ammo: '철갑탄' }], weapon: '대포' }), '철벽 돌진'], [mk({ body: '표준', weapons: [{ key: '대포', grade: 3, ammo: '철갑탄' }], weapon: '대포' }), '연막 급습'], [mk({ legs: '캐터필러', body: '표준', weapons: [{ key: '부식포', grade: 3 }], weapon: '부식포' }), '연막 급습'], [mk({ legs: '4족', body: '표준', weapons: [{ key: '말벌', grade: 3, ammo: '철갑탄' }] }), '과부하 일제 사격']];
  for (const [b, want] of cases) { const got = style(b); must(got === want, `궁극기 구성 ${want} 기대했는데 ${got}`); must(S.ULT_STYLE_TXT[got], `${got} 설명 문구 없음`); }
  // 궁극기 이벤트에 style이 실리고 구성별 궁극기가 실제로 발동하는지
  let ev = 0; for (const [b, want] of cases) { const r = S.run(b, mk({ legs: '캐터필러', body: '중장갑', weapons: [{ key: '대포', grade: 3, ammo: '철갑탄' }], weapon: '대포' }), 17, { ult: true });
    must(['A', 'B'].includes(r.winner), `${want} 경기 승자 이상: ${r.winner}`); const hit = r.events.find(e => e.type === 'ultHit' && e.who === 'A'); if (hit) { must(hit.style === want, `ultHit style ${hit.style}(기대 ${want})`); ev++; } }
  must(ev > 0, '구성별 궁극기가 한 번도 발동 안 함');
  // 편중 장착(mountOff 1) 연사 반동 열기가 차오르는지
  const cr = S.create(mk({ body: '표준', mountOff: 1 }), mk({ body: '표준' }), 5, { ult: false }); let maxHeat = 0;
  for (let i = 0; i < 600 && !cr.over; i++) { S.aiOrders(cr, 'B'); S.step(cr); maxHeat = Math.max(maxHeat, cr.A.recoilHeat || 0); }
  must(maxHeat > .5, `편중 장착 연사 반동 열기가 안 오름: ${maxHeat}`);
  // 대구경 후폭풍: 벽을 등지고 쏘면 자체 피해 이벤트
  const cb = S.create(mk({ body: '표준', weapons: [{ key: '대포', grade: 3, ammo: '철갑탄' }], weapon: '대포' }), mk({ body: '중장갑' }), 5, { ult: false }); let bb = 0;
  for (let i = 0; i < 600 && !cb.over; i++) { S.aiOrders(cb, 'B'); S.step(cb); }
  bb = cb.events.filter(e => e.type === 'backblast' && e.who === 'A').length; must(bb > 0, '벽을 등진 대구경 후폭풍 이벤트가 없음');
  return `궁극기 ${ev}회 발동 · 반동 열기 최대 ${maxHeat.toFixed(2)} · 후폭풍 ${bb}회`;
});

// 6. 밸런스 스크립트가 끝까지 도는지 (판 수를 아주 적게 해서, 결과 파일은 건드리지 않게 임시 폴더에서)
check('밸런스 스크립트 실행(balance/*.js, 적은 판 수)', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ra-check-'));
  for (const f of ['balance', 'config']) fs.cpSync(path.join(ROOT, f), path.join(tmp, f), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'robot-parts.json'), path.join(tmp, 'robot-parts.json'));
  const run = (args, ms) => execFileSync(process.execPath, args, { cwd: tmp, timeout: ms, stdio: 'pipe' });
  run(['balance/run.js', '1', '2', '5', '17', '28', '--n=6'], 120000);
  run(['balance/expedition.js', '--n=2'], 60000);
  run(['balance/progress.js', '--players=3'], 60000);
  fs.rmSync(tmp, { recursive: true, force: true });
  return 'run·expedition·progress';
});

console.log(`\n${fail ? `계산 검사 실패 ${fail}건` : '계산 검사 모두 통과'} (${((Date.now() - t0) / 1000).toFixed(0)}초)`);
process.exit(fail ? 1 : 0);
