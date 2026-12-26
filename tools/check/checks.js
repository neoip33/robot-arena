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

// 1-2. 화면이 부르는 소리 이름이 배정표에 있고, 미리 받아 두는 소리인지(아니면 조용히 안 남. 2026-12-23 어둑시니 포효가 이렇게 빠져 있었음)
check('화면이 부르는 소리', () => {
  const D = path.join(ROOT, 'prototype'), E = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/sounds/sound-map.json'), 'utf8')).events, bad = []; let n = 0;
  const later = new RegExp(/const LATER = \/(.+)\/;/.exec(fs.readFileSync(path.join(D, 'sound3.js'), 'utf8'))[1]);
  for (const f of [...fs.readdirSync(D).filter(f => f.endsWith('.js') && f !== 'sound3.js'), 'assembly-3d.html'])
    for (const m of fs.readFileSync(path.join(D, f), 'utf8').matchAll(/(?:\bsnd|\bSND3|\bSND\.play)\('([^']+)'(?!\s*\+)/g)) { n++; if (!E[m[1]]) bad.push(`${f}: ${m[1]} 이름 없음`); else if (later.test(m[1])) bad.push(`${f}: ${m[1]} 미리 안 받음(sound3.js LATER)`); }
  must(n > 50, '소리 부르는 곳을 못 찾음'); must(!bad.length, [...new Set(bad)].join(', ')); return `${n}곳`;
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

// 3탄 화면이 실제로 쓰는 부품 목록(prototype/lab-in-trial.js)을 그대로 만듦
function trialParts(std) {
  const win = {}, run = f => new Function('window', 'location', 'localStorage', 'document', 'const PARTN = window.PARTN;' + fs.readFileSync(path.join(ROOT, 'prototype', f), 'utf8'))(win, { search: '?slice=3' }, { getItem: () => null }, {}); run('part-name.js'); run('lab-in-trial.js');
  const d = win.NEW3.more(win.NEW3.parts(JSON.parse(JSON.stringify(std))), JSON.parse(fs.readFileSync(path.join(ROOT, 'prototype/models/full/full.json'), 'utf8'))).parts;
  const names = d.map(p => p.name), shown = names.map(n => win.PARTN.of(n)); for (const L of [names, shown]) { const two = L.filter((n, i) => L.indexOf(n) !== i); must(!two.length, '부품 이름이 겹침: ' + two.join(', ')); }
  for (const p of d) if (p.file) must(fs.existsSync(path.join(ROOT, 'prototype/models/std', p.file)), `${p.name} 모델 파일 없음: ${p.file}`); return d;
}
// 2-1. 체험판 뽑기: 확률표의 합이 100%이고, 실제로 뽑은 비율이 표와 같고, 0%라고 적은 것은 안 나오는지
check('뽑기 확률표와 실제 뽑기(gacha.js)', () => {
  const G = require('../../prototype/gacha.js'), rp = JSON.parse(fs.readFileSync(path.join(ROOT, 'robot-parts.json'), 'utf8')), std = JSON.parse(fs.readFileSync(path.join(ROOT, 'prototype/models/std/std.json'), 'utf8'));
  const near = (a, b, e) => Math.abs(a - b) <= e, parts = trialParts(std), chipN = Object.keys(rp.gachaEtc).find(k => k !== G.AGAIN), S = rp.gachaStages; let out = 0; const N = 200000;
  for (const stage of Object.keys(rp.gachaTrial.boxes)) { const T = G.build(rp, parts, stage), V = G.table(T);
  must(near(V.fullTotal, 100, 1e-9), `정식판 확률 합 ${V.fullTotal}`); must(near(V.total, 100, 1e-9), `체험판 확률 합 ${V.total}`); must(near(V.qTotal, 100, 1e-9), `품질 확률 합 ${V.qTotal}`);
  must(near(V.grades.reduce((s, g) => s + g.now, V.again + V.chip), 100, 1e-9), '등급별 합이 100이 아님'); must(near(V.kinds.reduce((s, k) => s + k.p, V.again + V.chip), 100, 1e-9), '부위별 합이 100이 아님');
  for (const s of new Set(T.out.map(o => o.star).filter(Boolean))) { const at = T.out.filter(o => o.star === s), ks = [...new Set(at.map(o => o.part))], tot = at.reduce((a, o) => a + o.p, 0); for (const k of ks) { const L = at.filter(o => o.part === k); must(L.every(o => near(o.p, tot / ks.length / L.length, 1e-9)), `${s}성 ${k}: 부위끼리, 부품끼리 확률이 같지 않음`); } }
  // 고르게 나눈 수로 20만 번: 무작위가 아니라 늘 같은 결과라 검사가 흔들리지 않음
  const c = {}, q = {}; for (let i = 0; i < N; i++) { const o = G.draw(T, (i + .5) / N, (i * .6180339887) % 1); c[o.name] = (c[o.name] || 0) + 1; if (o.q) q[o.q] = (q[o.q] || 0) + 1; }
  const names = new Set(T.out.map(o => o.name)); for (const k in c) must(names.has(k), `표에 없는 것이 나옴: ${k}`);
  for (const o of T.out) must(near((c[o.name] || 0) / N * 100, o.p, .01), `${o.name}: 표 ${o.p.toFixed(3)}%, 실제 ${((c[o.name] || 0) / N * 100).toFixed(3)}%`);
  const qn = Object.values(q).reduce((a, b) => a + b, 0); for (const x of V.quality) must(near(q[x.name] / qn * 100, x.pct, .3), `품질 ${x.name}: 표 ${x.pct}%, 실제 ${(q[x.name] / qn * 100).toFixed(2)}%`);
  must(!T.out.some(o => o.star < 1 && o.p > 0), '0.5성은 처음부터 주는 부품이라 상자에서 나오면 안 됨(윤호 2026-12-26)'); for (const g of V.grades) must(g.star > 3 || g.to === g.star, `${g.star}성 부품이 있는데 다른 등급으로 바뀜`);
  out = T.out.length; }
  must(JSON.stringify(G.BOXES) === JSON.stringify(rp.gachaTrial.boxes), 'gacha.js BOXES와 robot-parts.json boxes가 다름');
  // 난이도 단계: 모두 합 100%, 어려울수록 4성 이상이 줄지 않음. 정식판 도시와 칸은 stages-full.json과 이어짐
  const etc = Object.values(rp.gachaEtc).reduce((a, b) => a + b, 0), hi = k => Object.entries(S.단계[k]).reduce((a, [s, p]) => a + (+s >= 4 ? p : 0), 0), L = Object.keys(S.단계);
  L.forEach((k, i) => { must(near(Object.values(S.단계[k]).reduce((a, b) => a + b, etc), 100, 1e-9), `단계 ${k} 합이 100이 아님`); must(!i || hi(k) >= hi(L[i - 1]), `단계 ${k}의 4성 이상이 앞 단계보다 적음`); });
  const full = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/stages-full.json'), 'utf8')).도시; must(Object.keys(full).sort().join() === Object.keys(S.정식판).sort().join(), '정식판 도시 이름이 stages-full.json과 다름');
  for (const [city, v] of Object.entries(full)) for (const cell of v.칸) must(S.단계[G.tierOf(rp, city, cell)], `${city} ${cell.번호}칸의 단계가 없음`);
  // 초기화 칩: 개수마다 합 100%, 많이 넣을수록 가장 좋은 품질이 잘 나옴
  const C = Object.entries(rp.gachaTrial.chip), nq = rp.gachaTrial.quality.length; C.forEach(([n, p], i) => { must(p.length === nq && near(p.reduce((a, b) => a + b, 0), 100, 1e-9) && (!i || p[nq - 1] > C[i - 1][1][nq - 1]), `칩 ${n}개 확률이 이상함`); }); must(chipN, '칩 이름이 없음');
  return `${out}가지, 스테이지마다 ${N.toLocaleString()}번`;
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

// 5b. 전투 v0.3: 머리 등급별 명령 횟수·패턴 예고/카운터·머리 성향 칩·편중 장착 반동·대구경 후폭풍
check('3D 데모 전투 v0.3 — 명령 횟수·예고/카운터·성향 칩·반동/후폭풍', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js'));
  const a = { legs: '이족', body: '경량', weapon: '말벌', ammo: '철갑탄', shield: null };
  const b = { legs: '캐터필러', body: '중장갑', weapon: '대포', ammo: '철갑탄', shield: null };
  for (const [g, n] of [[1, 2], [3, 3], [5, 4]]) { const c = S.create({ ...a, headGrade: g }, { ...b, headGrade: 3 }, 1, { ult: true }); must(c.A.ordersLeft === n, `머리 ${g}성 명령 횟수 ${c.A.ordersLeft}(기대 ${n})`); }
  // 예고·카운터: 3판 돌려서 tell·counter 이벤트가 나오는지
  let tells = 0, couters = 0;
  for (const s of [3, 17, 29]) { const r = S.run({ ...a, headGrade: 5 }, { ...b, headGrade: 5 }, s * 7919, { ult: true });
    must(['A', 'B'].includes(r.winner), `v0.3 경기 승자 이상: ${r.winner}`); tells += r.events.filter(e => e.type === 'tell').length; couters += r.events.filter(e => e.type === 'counter').length; }
  must(tells > 0, 'v0.3 예고(tell) 이벤트가 한 번도 안 나옴'); must(couters > 0, 'v0.3 카운터(counter) 이벤트가 한 번도 안 나옴');
  // 7-2 타이밍 판정: 판단 5단계는 PERFECT를 노려 누르고, PERFECT면 약점 찬스(weakChance)가 열리고 찬스 명중(weak chance:true)이 나와야 함
  { let perf = 0, good = 0, wc = 0, wh = 0, fl = 0;
    for (let s = 1; s <= 12; s++) { const r = S.run({ ...a, headGrade: 5 }, { ...b, headGrade: 5 }, s * 7919, { ult: true });
      for (const e of r.events) { if (e.type === 'counter') { must(e.grade === 'perfect' || e.grade === 'good', `카운터 판정 값 이상: ${e.grade}`); e.grade === 'perfect' ? perf++ : good++; }
        if (e.type === 'weakChance') { wc++; must(e.part && e.dur === 1.5, `약점 찬스 이벤트 이상: ${JSON.stringify(e)}`); }
        if (e.type === 'weak' && e.chance) wh++;
        if (e.type === 'forecast') { fl++; must(e.lead >= 0 && e.win > 0, `예고 lead/win 이상: ${JSON.stringify(e)}`); } } }
    must(perf > 0, `PERFECT 카운터가 한 번도 안 나옴(GOOD ${good})`); must(wc === perf, `약점 찬스 수(${wc})가 PERFECT 수(${perf})와 다름`); must(wh > 0, '약점 찬스 명중이 한 번도 안 나옴'); must(fl > 0, '예고 이벤트 없음'); }
  // 성향 칩: 돌격은 가깝게, 카이팅은 멀게 서는지(선호 거리 계산 확인 — 전투가 끝까지 도는지만 검사)
  for (const chip of ['무기', '하체', '카이팅', '돌격']) { const r = S.run({ ...a, chip }, { ...b, chip: '카이팅' }, 5, { ult: true }); must(['A', 'B'].includes(r.winner), `칩 ${chip} 경기 승자 이상`); }
  // 편중 장착 연사 반동 열기
  const cr = S.create({ ...a, body: '표준', mountOff: 1 }, { ...a, body: '표준' }, 5, { ult: false }); let maxHeat = 0;
  for (let i = 0; i < 600 && !cr.over; i++) { S.aiOrders(cr, 'B'); S.step(cr); maxHeat = Math.max(maxHeat, cr.A.recoilHeat || 0); }
  must(maxHeat > .5, `편중 장착 연사 반동 열기가 안 오름: ${maxHeat}`);
  // 대구경 후폭풍: 벽을 등지고 쏘면 자체 피해 이벤트
  const cb = S.create({ legs: '4족', body: '표준', weapon: '대포', weapons: [{ key: '대포', grade: 3, ammo: '철갑탄' }], ammo: '철갑탄', headGrade: 3 }, { ...b, body: '표준' }, 5, { ult: false });
  for (let i = 0; i < 600 && !cb.over; i++) { S.aiOrders(cb, 'B'); S.step(cb); }
  const bb = cb.events.filter(e => e.type === 'backblast' && e.who === 'A').length; must(bb > 0, '벽을 등진 대구경 후폭풍 이벤트가 없음');
  return `예고 ${tells}회 · 카운터 ${couters}회 · 반동 열기 최대 ${maxHeat.toFixed(2)} · 후폭풍 ${bb}회`;
});

// 5c. 체험판 관제 모듈 3형태: 모델 파일이 있고, 형태별 값이 전투 계산에서 실제로 차이를 내는지
check('관제 모듈 3형태(정찰·중장갑·내장형)', () => {
  const STD = path.join(ROOT, 'prototype', 'models', 'std'), H = JSON.parse(fs.readFileSync(path.join(STD, 'std.json'), 'utf8')).parts.filter(p => p.part === 'head'), by = f => H.find(p => p.form === f);
  for (const f of ['정찰', '중장갑', '내장형']) { const p = by(f); must(p, `${f} 형태가 std.json에 없음`); for (const g of [p.file, p.toon]) must(fs.existsSync(path.join(STD, g)), `${p.name} 모델 파일 없음: ${g}`); num(p.stats.피탄_계수, p.name + ' 피탄_계수'); must(p.stats.피탄_계수 > 0 && p.stats.피탄_계수 <= 1, `${p.name} 피탄_계수 범위 밖`); }
  must(by('내장형').stats.피탄_계수 < by('중장갑').stats.피탄_계수 / 2, '내장형이 덜 맞지 않음'); must(by('중장갑').stats.장갑_mm > by('정찰').stats.장갑_mm, '중장갑 헤드 장갑이 더 두껍지 않음');
  return H.map(p => `${p.name} ${Math.round(p.stats.피탄_계수 * 100)}%`).join(' · ');
});

// 5-2. 큰 보스(어둑시니)의 예고 공격: 예고 → 본동작 순서, 한 판이 끝나는지, 끄면 아무 일도 안 하는지
check('큰 보스의 예고 있는 공격(boss-ai.js)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js')), TI = require(path.join(ROOT, 'prototype', 'boss-ai.js')), keep = S.C.titan;
  TI.install(S);
  const mine = { legs: '이족', body: '표준', weapon: '대포', ammo: '철갑탄', headGrade: 3, chip: '돌격', extra: 0 }, boss = { ...mine, legs: '캐터필러', body: '중장갑', headGrade: 5, tall: 14.5 };
  const one = (on, k, seed) => { S.C.titan.on = on; const f = S.create(mine, boss, seed, { quick: true }); f.B.max.body = f.B.hp.body = 2000; f.A.max.body = f.A.hp.body = 2000; let n = 0; while (!f.over && n++ < 3000) { if (k && f.B.tt && !f.B.tt.act && n % 160 === 0) { f.B.tt.next = 0; f.B.tt.force = k; f.B.pat.ph = null; f.B.t.stag = 0; } S.step(f); } if (!f.over) throw new Error(k + ' 판이 안 끝남'); if (f.nanAt) throw new Error(k + ' 자리가 숫자가 아님'); return f.events.filter(e => e.type === 'titan'); };
  try {
    if (one(0, '', 1).length) throw new Error('껐는데 보스 공격이 나옴');
    for (const k of ['charge', 'pierce', 'rain', 'stomp']) { const L = one(1, k, 3).filter(e => e.k === k), go = L.filter(e => e.st === 'go'); if (!go.length) throw new Error(k + ' 본동작이 없음');
      for (const g of go) { const t = L.find(e => e.id === g.id && e.st === 'tell'); if (!t || g.t - t.t < .9) throw new Error(k + ' 예고가 없거나 0.9초보다 짧음'); } }
    if (!one(1, 'dark', 5).some(e => e.k === 'dark' && e.st === 'end')) throw new Error('어둠이 안 끝남');
  } finally { S.setTitan(null); if (keep) S.C.titan = keep; else delete S.C.titan; }
  return '돌진·관통 포격·미사일 비·발 구르기·어둠';
});

// 5-2-1. 지원 포격(C.support.barrage): 예고 시간 뒤에만 떨어지고, 구역 밖으로 나가면 안 맞고, 서 있으면 맞는지
check('지원 포격(탄막)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js')), K = S.C.support.barrage, b = { legs: '이족', body: '표준', weapon: '대포', ammo: '철갑탄', headGrade: 3 }; let near = 0, far = 0, early = 0;
  for (let i = 0; i < 20; i++) for (const out of [0, 1]) { const f = S.create(b, b, 100 + i, { quick: true, support: { A: { build: b, name: '1호기' } } }); if (!S.supportFire(f, 'A')) throw new Error('지원 사격이 안 나감'); const z = f.supZ[0], hold = [out ? z.x + K.R * 3 : z.x, z.y];
    for (let n = 0; n < 200 && f.supQ.length; n++) { f.B.x = hold[0]; f.B.y = hold[1]; f.B.dead = false; f.over = false; f.B.hp.body = f.B.max.body; f.A.hp.body = f.A.max.body; S.step(f); if (f.time < z.t0 - .06 && f.events.some(e => e.type === 'support' && e.dmg > 0)) early++; }
    const d = f.events.filter(e => e.type === 'support').reduce((q, e) => q + e.dmg, 0); if (out) far += d; else near += d; }
  if (early) throw new Error('예고가 끝나기 전에 맞음'); if (far) throw new Error('구역 밖인데 맞음: ' + far); if (!near) throw new Error('구역 가운데 서 있는데 한 발도 안 맞음'); return `서 있으면 한 번에 ${Math.round(near / 20)}, 밖이면 0`;
});

// 5-2b. 몸통 회전: 2026-12-25에 이 한 줄이 주석 뒤로 딸려 들어가 모든 기체의 몸통이 굳었는데 검사가 못 잡음(윤호 "몸통이 회전을 안한다")
check('몸통이 겨누는 쪽으로 도는지(자동·직접 조준)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js')), W = x => Math.abs(Math.atan2(Math.sin(x), Math.cos(x))), bad = [], C = S.C, keep = [C.arena, C.arena0, C.depth, C.depth0];
  C.arena = C.arena0 = 140; C.depth = C.depth0 = 90;
  const stat = { bodyStat: { hp: 9000, armor: 80, wt: 30 }, legStat: { load: 150, hp: 9000, spd: 4, strafe: 3, armor: 40 } };
  for (const legs of ['이족', '4족', '캐터필러']) for (const bodyType of ['humanoid', 'turret', undefined]) {
    const mk = () => { const b = { legs, body: '표준', weapon: '대포', ammo: '철갑탄', headGrade: 3, chip: '돌격', extra: 0, bodyType, ...stat }, f = S.create(b, b, 5, { quick: true }); f.A.x = 40; f.B.x = 60; f.A.y = f.B.y = 45; return f; };
    const off = (f, to) => W(Math.atan2(to.y - f.A.y, to.x - f.A.x) - f.A.hT), name = legs + ' ' + (bodyType || '옛 바디');
    { const f = mk(); f.B.x = 40; f.B.y = 75; f.A.spot = f.B.spot = undefined; let m = 9; for (let i = 0; i < 100; i++) { S.step(f); m = Math.min(m, off(f, f.B)); } if (m > .2) bad.push(name + ' 자동'); }   // 움직이며 싸우니 한 번이라도 제대로 겨누면 됨
    for (const [dx, dy] of [[0, 25], [-25, 1]]) { const f = mk(), to = { x: f.A.x + dx, y: f.A.y + dy }; for (let i = 0; i < 160; i++) { S.drive(f, 'A', { x: 0, y: 0, aim: to }); S.step(f); } if (off(f, to) > .1) bad.push(name + (dy > 1 ? ' 직접 조준 옆' : ' 직접 조준 뒤') + ' ' + off(f, to).toFixed(2)); } }
  [C.arena, C.arena0, C.depth, C.depth0] = keep;
  must(!bad.length, bad.join(', ')); return '하체 셋 × 바디 셋';
});

// 5-3. 정식판 보스(boss-kits.js, 시험장): 보스마다 공격이 다 나오고, 예고가 0.7초보다 짧지 않고, 판이 끝나는지. 끝나면 어둑시니 설정으로 되돌림
check('정식판 보스의 예고 있는 공격(boss-kits.js)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js')), TI = require(path.join(ROOT, 'prototype', 'boss-ai.js')), KI = require(path.join(ROOT, 'prototype', 'boss-kits.js')), C = S.C, keep = [C.titan, C.arena, C.arena0, C.depth, C.depth0];
  TI.install(S); KI.install(S); C.arena = C.arena0 = 140; C.depth = C.depth0 = 90;
  const base = { legs: '이족', body: '표준', weapon: '대포', ammo: '철갑탄', headGrade: 3, chip: '돌격', extra: 0, bodyStat: { hp: 3000, armor: 80, wt: 30 }, legStat: { load: 150, hp: 2000, spd: 4, strafe: 3, armor: 40 } }, LEG = { imugi: '캐터필러', zmey: '캐터필러', ace: '4족', nuri: '4족' }, bad = []; let n = 0;
  try { for (const name of Object.keys(C.kits).filter(k => C.kits[k].hp)) for (const k of Object.keys(C.kits[name]).filter(k => C.kits[name][k].dmg || /^(fog|jam|vent|mend)$/.test(k))) { n++;
    const f = S.create(base, KI.dress(S, { ...base, legs: LEG[name] || '이족', body: '중장갑' }, name), 3, { quick: true }); f.A.y = f.B.y = 45; f.A.x = 60; f.B.x = 78; let i = 0; const D = C.kits[name][k];
    while (!f.over && i++ < 5000) { const B = f.B; if (B.tt && !B.tt.act && i % 120 === 20 && i < 600) { B.tt.force = k; B.tt.next = 0; B.pat.ph = null; B.t.stag = 0; if (B.tt.plant) B.tt.plant.st = 'on'; } S.step(f); }
    const L = f.events.filter(e => e.type === 'kit' && e.k === k), go = L.filter(e => e.st === 'go'); if (!f.over) bad.push(name + ' ' + k + ' 판이 안 끝남'); if (f.nanAt) bad.push(name + ' ' + k + ' 자리가 숫자가 아님'); if (!go.length) bad.push(name + ' ' + k + ' 본동작이 없음');
    if (D.dmg) for (const g of go) { const t = L.find(e => e.id === g.id && e.st === 'tell'); if (!t || g.t - t.t < .7) bad.push(name + ' ' + k + ' 예고가 없거나 짧음'); } } }
  finally { S.setTitan(null); [C.titan, C.arena, C.arena0, C.depth, C.depth0] = keep; if (!keep[0]) delete C.titan; delete C.kits; delete C.bodyType.shadow; }
  if (bad.length) throw new Error([...new Set(bad)].join(', ')); return `공격 ${n}가지`;
});

// 5-4. 스테이지마다 다른 상대(foe-kits.js, 시험장): 예고 → 포격 → 푸는 순서로 돌고, 판이 끝나고, 정면을 지키며, 옆·뒤에서 크게 맞으면 끊기는지
check('정면 방패형 상대의 고정 포격(foe-kits.js)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js')), FO = require(path.join(ROOT, 'prototype', 'foe-kits.js')), C = S.C, keep = [C.titan, C.arena, C.arena0, C.depth, C.depth0];
  require(path.join(ROOT, 'prototype', 'boss-ai.js')).install(S); FO.install(S); C.arena = C.arena0 = 140; C.depth = C.depth0 = 90;
  const base = { legs: '이족', body: '표준', weapon: '대포', ammo: '철갑탄', headGrade: 3, chip: '돌격', extra: 0, bodyType: 'humanoid', bodyStat: { hp: 900, armor: 80, wt: 30 }, legStat: { load: 150, hp: 600, spd: 4, strafe: 3, armor: 40 } }, T = C.foes.bulwark;
  const play = (side, seed) => { const f = S.create(base, { ...base, legs: '캐터필러', boss: 'bulwark' }, seed, { quick: true }); f.A.y = f.B.y = 45; f.A.x = 50; f.B.x = 85; f.A.hL = f.A.hT = 0; f.B.hL = f.B.hT = Math.PI; f.covers.length = 0; f.A.spot = f.B.spot = true; let i = 0, turn = 0, h = null;
    while (!f.over && i++ < 6000) { const q = f.B.tt && f.B.tt.act; if (side && q && q.st === 'on') { f.A.x = f.B.x - Math.cos(f.B.hT) * 12; f.A.y = f.B.y - Math.sin(f.B.hT) * 12; } h = q && q.st === 'on' && q.t > .1 ? f.B.hT : null; S.step(f); if (h != null && q.st === 'on') turn = Math.max(turn, Math.abs(Math.atan2(Math.sin(f.B.hT - h), Math.cos(f.B.hT - h))) / C.dt * 180 / Math.PI); } return { f, turn, E: f.events.filter(e => e.type === 'foe') }; };
  try { const bad = []; let shells = 0, brk = 0; for (const seed of [3, 4, 5, 6]) for (const side of [0, 1]) { const { f, turn, E } = play(side, seed), go = E.filter(e => e.st === 'go'); if (!f.over) bad.push('판이 안 끝남'); if (f.nanAt) bad.push('자리가 숫자가 아님'); if (!go.length) bad.push('포격이 없음'); if (turn > T.turn + .5) bad.push('포격 중 선회가 빠름 ' + turn.toFixed(1));
      for (const g of go) { const t = E.find(e => e.id === g.id && e.st === 'tell'); if (!t || g.t - t.t < 1) bad.push('예고가 없거나 짧음'); } for (const e of E.filter(e => e.st === 'land')) { shells++; const w = E.find(q => q.id === e.id && q.st === 'shell' && q.i === e.i); if (!w || e.t - w.t < .7) bad.push('포탄 예고가 짧음'); } if (side) brk += E.filter(e => e.st === 'break').length; }
    if (!brk) bad.push('등 뒤에서 때려도 안 끊김'); if (bad.length) throw new Error([...new Set(bad)].join(', ')); return `포탄 ${shells}발, 끊김 ${brk}번`; }
  finally { S.setTitan(null); [C.titan, C.arena, C.arena0, C.depth, C.depth0] = keep; if (!keep[0]) delete C.titan; delete C.kits; delete C.foes; delete C.bodyType.shadow; }
});

// 5-5. 엄폐 저격형: 조준선을 먼저 보여 주고, 굳은 뒤에는 방향을 안 바꾸고, 붙으면 못 쏘고, 건물 뒤에서도 길을 찾아 나와 판이 끝나는지
check('엄폐 저격형 상대의 조준 사격(foe-kits.js)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js')), FO = require(path.join(ROOT, 'prototype', 'foe-kits.js')), C = S.C, keep = [C.titan, C.arena, C.arena0, C.depth, C.depth0];
  require(path.join(ROOT, 'prototype', 'boss-ai.js')).install(S); FO.install(S); C.arena = C.arena0 = 160; C.depth = C.depth0 = 100;
  const base = { legs: '이족', body: '표준', weapon: '대포', ammo: '철갑탄', headGrade: 3, chip: '돌격', extra: 0, bodyType: 'humanoid', bodyStat: { hp: 700, armor: 60, wt: 30 }, legStat: { load: 150, hp: 400, spd: 6, strafe: 4, armor: 40 } }, T = C.foes.ranger;
  const play = (close, seed) => { const f = S.create(base, { ...base, boss: 'ranger' }, seed, { quick: true }); f.A.x = 45; f.B.x = 115; f.A.y = f.B.y = 50; f.covers.length = 0; f.covers.push({ id: 'w', x: 80, y: 50, w: 20, d: 40, r: 10, hp: 9999, max: 9999, tall: 14 }); f.A.spot = f.B.spot = true; let i = 0, near = 0;
    while (!f.over && i++ < 6000) { if (close) { f.A.x = Math.max(4, Math.min(156, f.B.x + (f.B.x > 80 ? 9 : -9))); f.A.y = f.B.y; } const n0 = f.events.length; S.step(f); for (const e of f.events.slice(n0)) if (e.type === 'foe' && e.st === 'tell' && Math.hypot(f.A.x - f.B.x, f.A.y - f.B.y) < T.near - 1) near++; } return { f, near, E: f.events.filter(e => e.type === 'foe') }; };
  try { const bad = []; let far = 0, hit = 0; for (const seed of [3, 4, 5, 6]) for (const close of [0, 1]) { const { f, near, E } = play(close, seed); if (!f.over) bad.push('판이 안 끝남'); if (f.nanAt) bad.push('자리가 숫자가 아님'); if (near) bad.push('붙었는데 조준함'); const F = E.filter(e => e.st === 'fire'); if (!close) { far += F.length; hit += E.filter(e => e.st === 'hit').length; if (!F.length) bad.push('건물 뒤에서 못 나와 한 발도 못 쏨'); }
      for (const e of F) { const t = E.find(q => q.id === e.id && q.st === 'tell'), l = E.find(q => q.id === e.id && q.st === 'lock'); if (!t || e.t - t.t < T.tell - .1) bad.push('조준선이 없거나 짧음'); if (!l || Math.abs(l.dx - e.dx) + Math.abs(l.dy - e.dy) > .001) bad.push('굳은 뒤 방향이 바뀜'); } }
    if (bad.length) throw new Error([...new Set(bad)].join(', ')); return `조준 사격 ${far}발, 명중 ${hit}발`; }
  finally { S.setTitan(null); [C.titan, C.arena, C.arena0, C.depth, C.depth0] = keep; if (!keep[0]) delete C.titan; delete C.kits; delete C.foes; delete C.bodyType.shadow; }
});

// 5-6. 어둑시니 상대(시험장): 붉은 띠가 굳고 1초 뒤 돌진, 흘리면 오래 서 있고 장갑이 얇아졌다가 그대로 돌아오는지, 끄면 3탄 숫자로 돌아가는지
check('어둑시니 상대의 돌진과 빈틈(foe-kits.js)', () => {
  const S = require(path.join(ROOT, 'prototype', 'battle-sim.js')), FO = require(path.join(ROOT, 'prototype', 'foe-kits.js')), C = S.C, keep = [C.titan, C.arena, C.arena0, C.depth, C.depth0];
  require(path.join(ROOT, 'prototype', 'boss-ai.js')).install(S); FO.install(S); C.titan.on = 1; const was = JSON.stringify(C.titan); FO.night(S, true); C.arena = C.arena0 = 160; C.depth = C.depth0 = 100;
  const base = { legs: '이족', body: '표준', weapon: '대포', ammo: '철갑탄', headGrade: 3, chip: '돌격', extra: 0, bodyType: 'humanoid', bodyStat: { hp: 700, armor: 60, wt: 30 }, legStat: { load: 150, hp: 400, spd: 6, strafe: 4, armor: 40 } }, bad = []; let miss = 0, go = 0;
  try { for (const seed of [3, 4, 5, 6]) { const f = S.create(base, { ...base, tall: 14.5, bodyStat: { hp: 1500, armor: 250, wt: 30 } }, seed, { quick: true }); f.A.x = 60; f.B.x = 90; f.A.y = f.B.y = 50; f.covers.length = 0; f.A.spot = f.B.spot = true; const arm = f.B.armor.body; let i = 0, thin = 0;
      while (!f.over && i++ < 6000) { const q = f.B.tt && f.B.tt.act; if (q && q.k === 'charge' && q.locked && !q.stop && Math.abs((f.A.x - q.x) * q.dy - (f.A.y - q.y) * q.dx) < 14) { f.A.x -= q.dy * 1.2; f.A.y += q.dx * 1.2; } S.step(f); const p = f.B.tt && f.B.tt.act; if (p && p.vent) thin = Math.max(thin, arm - f.B.armor.body); else if (f.B.armor.body > arm + .01) bad.push('장갑이 원래보다 두꺼워짐'); }
      if (!f.over) bad.push('판이 안 끝남'); const E = f.events.filter(e => e.type === 'titan' && e.k === 'charge'); for (const e of E.filter(e => e.st === 'go')) { go++; const l = E.find(q => q.id === e.id && q.st === 'lock'); if (!l || e.t - l.t < C.titan.charge.lock - .1) bad.push('굳은 경고가 짧음'); } const M = E.filter(e => e.miss); miss += M.length; if (M.length && thin < 100) bad.push('흘려도 장갑이 안 얇아짐'); if (M.some(e => e.dur !== C.titan.charge.miss)) bad.push('빈틈이 짧음'); }
    if (!miss) bad.push('빗나간 돌진이 없음'); FO.night(S, false); if (JSON.stringify(C.titan) !== was) bad.push('꺼도 3탄 숫자로 안 돌아감'); if (bad.length) throw new Error([...new Set(bad)].join(', ')); return `돌진 ${go}번, 흘림 ${miss}번`; }
  finally { FO.night(S, false); S.setTitan(null); [C.titan, C.arena, C.arena0, C.depth, C.depth0] = keep; if (!keep[0]) delete C.titan; delete C.kits; delete C.foes; delete C.bodyType.shadow; }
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
