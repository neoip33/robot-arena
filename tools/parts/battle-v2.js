// 정식판 부품 표(V2)를 실제 전투 계산(prototype/battle-sim.js, 체험판과 같은 v0.3 규칙)에 연결하고 등급대별 리그전을 잰다.
//   node tools/parts/battle-v2.js <등급|합N> [맵마다 판수=4] [경로=값 ...]
// 경로=값: "무기.소구경.피해=16"은 config/parts-v2.json 쪽 숫자, "SIM.multiFire=1.4"는 battle-sim 숫자.
// 단위 변환은 prototype/garage.js의 buildOf와 같다(거리·속도는 경기장 단위라 battle-sim 값에 등급 비율만 곱함).
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..', '..');
const E = require('../../balance/engine'), { rulesV2 } = require('./parts-v2'), SIM = require('../../prototype/battle-sim.js'), C = SIM.C;
const MAPF = { 서울: 'city-korea', 부산: 'busan-port', 무르만스크: 'russia-yard', 베르겐: 'norway-fjord' };
for (const k in MAPF) SIM.addMap(k, JSON.parse(fs.readFileSync(path.join(ROOT, 'prototype/maps', MAPF[k], MAPF[k] + '-layout.json'), 'utf8')));
const TPL = { 소구경: '말벌', 대구경: '대포', 근접: '검', 화학: '부식포' }, CHIP = { 해체자: '무기', 사냥꾼: '하체', 저격수: '카이팅', 유격대: '카이팅', 돌격대장: '돌격' };
const CFG_SPD = { 이족: 18, '4족': 14, 캐터필러: 10 }, CFG_STR = { 이족: 1, '4족': 0.8, 캐터필러: 0.55 };
{ const O = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/parts-v2.json'), 'utf8')).전투계산_덮어쓰기 || {}; for (const [p, v] of Object.entries(O)) { const k = p.split('.'), last = k.pop(); k.reduce((o, x) => o[x], C)[last] = v; } }
const gradeOf = s => (s >= 4.5 ? 5 : s >= 1.5 ? 3 : 1); // 머리 등급 → 판단 단계
const SHIELD_AREA = 0.18; // 방패가 정면에서 가리는 비율(바디·하체 몫에서 덜어 옴)

function weaponKey(R, spec, w, i) { // 엔진이 계산한 무기 1개를 battle-sim 무기로 등록
  const s = spec.weapons[i], key = [w.line, w.kind || w.el || '', w.star, w.style, w.dmg.toFixed(2), w.weight.toFixed(1), w.mag, w.reload].join('|');
  if (C.weapons[key]) return key;
  const base = w.line === '미사일' ? { range: 45, speed: 28, acc: 0.85, pref: 22 } : C.weapons[TPL[w.line]], far = (R.관통.관통력_mm.소구경_먼거리_배율 || 0.5);
  const o = { ...base, name: key, kind: w.line, grade: w.star, wt: w.weight, hp: w.max, dmg: w.dmg, rof: 1 / w.cd, mag: w.mag, reload: w.reload, pen: w.penMM ? [w.penMM, Math.round(w.penMM * (w.line === '소구경' ? far : 1))] : null };
  if (w.line === '근접') { o.hands = w.kind === '양손' ? 2 : 1; o.mag = 0; o.reload = 0; }
  if (w.line === '화학') { o.elem = w.el; o.headGauge = w.el === '전기' ? 3 : 2; }
  if (w.line === '미사일') o.rof = 1 / (w.salvoGap || 0.3);
  if (s.style === '장거리형') o.range *= 1.15;
  C.weapons[key] = o; return key;
}
function toBuild(R, b) {
  const m = E.makeRobot(R, b), tl = C.legs[b.legs.type], T = b.trait || {};
  const pr = E.makeRobot(R, { legs: b.legs, body: { type: '표준', star: 2.5 }, head: { style: '유격대', star: 2.5 }, weapons: [{ line: '소구경', star: 0.5 }] }); // 짐이 가벼운 상태의 하체 속도
  const V = R.공학, eB = E.engBody(V, b.body.type, m.faces, m.slope).lin ** 2, eL = E.engLegs(R, V, b.legs.type, m.load, b.legs.star, 0), eH = E.engHead(R, V, b.head.star, 0);
  const ws = b.weapons.map(w => E.engWeapon(R, V, w).lin ** 2), n = ws.length, a = tl.area, sh = b.shield ? 1 : 0, cut = sh ? 1 - SHIELD_AREA / (a[0] + a[1]) : 1;
  const area = [a[0] * eB * cut, a[1] * eL.area * cut, a[2] * ws[0], a[3] * eH.lin ** 2, sh ? SHIELD_AREA : 0, ...ws.slice(1).map(x => a[2] * x)]; // 무기를 더 달면 그만큼 더 보임
  const keys = m.weapons.map((w, i) => ({ key: weaponKey(R, b, w, i), grade: 3, ammo: b.ammo && b.ammo[w.line] || '철갑탄' }));
  return { legs: b.legs.type, body: b.body.type, weapon: keys[0].key, weapons: keys, ammo: '철갑탄', shield: sh ? 'body' : null, shields: 0, extra: sh ? m.weight - keys.reduce((t, k) => t + C.weapons[k.key].wt, 0) - E.engBody(V, b.body.type, m.faces, m.slope).weight - eH.weight - C.shield.wt : 0,
    headGrade: b.judge || gradeOf(b.head.star), chip: b.chip || CHIP[b.head.style] || '카이팅', prefMul: 1, area,
    legStat: { load: m.load, hp: pr.max.legs * (T.내구도 || 1), spd: tl.spd * pr.speed / CFG_SPD[b.legs.type], strafe: tl.strafe * (pr.lat / CFG_STR[b.legs.type]) * (T.횡이동 || 1), armor: Math.round(eL.mm) },
    bodyStat: { wt: E.engBody(V, b.body.type, m.faces, m.slope).weight, hp: m.max.body, armor: Math.round(m.faces.정면 / Math.cos(m.slope * Math.PI / 180)) },
    headStat: { hp: m.max.head * (T.내구도 || 1), armor: Math.round(eH.mm), wt: eH.weight } };
}
function duel(a, b, seed, map, ha, hb, opt = {}) {
  const s = SIM.create(a, b, seed, { map: map === '돔' ? undefined : map, ult: true });
  for (const [bot, h] of [[s.A, ha], [s.B, hb]]) if (h) for (const k in h) bot.hp[k] = Math.min(bot.hp[k], h[k]);
  while (!s.over) { if (opt.aiA !== false) SIM.aiOrders(s, 'A'); SIM.aiOrders(s, 'B'); SIM.step(s); } return s;
}
function setPath(R, x) { const [p, v] = x.split('='), k = p.split('.'), last = k.pop(), root = k[0] === 'SIM' ? (k.shift(), C) : k[0] === '밸런스' || R[k[0]] ? R : R.밸런스; k.reduce((o, y) => o[y], root)[last] = JSON.parse(v); }
module.exports = { SIM, C, rulesV2, toBuild, duel, setPath, gradeOf };

if (require.main === module) {
  const { candidates, avgBy } = require('./sim-parts-v2');
  const [grade, n0, ...sets] = process.argv.slice(2), n = +(n0 || 4), R = rulesV2(); sets.forEach(x => setPath(R, x));
  const L = candidates(R, grade).map(c => ({ ...c, s: 0, B: toBuild(R, c.b) })), maps = ['돔', '서울'], vs = L.map(() => ({})); let t = 0, cnt = 0;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { let w = 0; for (const m of maps) for (let k = 0; k < n; k++) { const flip = k % 2, s = flip ? duel(L[j].B, L[i].B, k * 7919 + 11, m) : duel(L[i].B, L[j].B, k * 7919 + 11, m); t += s.time; cnt++; w += s.winner === (flip ? 'B' : 'A') ? 1 : s.winner === 'A' || s.winner === 'B' ? 0 : 0.5; }
    w /= n * maps.length; L[i].s += w; L[j].s += 1 - w; vs[i][j] = w; vs[j][i] = 1 - w; }
  L.forEach((c, i) => { c.s /= L.length - 1; const e = Object.entries(vs[i]).sort((a, b) => a[1] - b[1]).filter(x => x[1] < 0.45); c.bad = e.length; c.worst = e.slice(0, 2).map(([j, w]) => `${L[j].b.name} ${Math.round(w * 100)}`); });
  L.sort((a, b) => b.s - a.s); const f = o => Object.entries(o).map(([k, v]) => k + ' ' + v).join(', '), p = x => Math.round(x * 100);
  console.log(`## ${grade}성 ${sets.join(' ')} 후보 ${L.length}종, 한 판 평균 ${(t / cnt).toFixed(0)}초\n하체: ${f(avgBy(L, 'leg'))}\n바디: ${f(avgBy(L, 'body'))}\n무기: ${f(avgBy(L, 'set'))}\n60% 넘음 ${L.filter(c => c.s > 0.6).length}종, 40% 미만 ${L.filter(c => c.s < 0.4).length}종`);
  for (const c of L.filter(c => c.s > 0.6)) console.log(`  ${c.b.name} ${p(c.s)}% | 하중 ${c.over > 0 ? '+' : ''}${c.over.toFixed(0)} | 지는 상대 ${c.bad}종: ${c.worst.join(', ')}`);
  console.log('아래: ' + L.slice(-8).map(c => c.b.name + ' ' + p(c.s)).join(' / '));
}
