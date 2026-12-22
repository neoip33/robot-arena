// 정식판 부품 공학 표 생성기: robot-parts.json + config/rules.json + config/parts-v2.json → docs/parts-v2/
//   node tools/parts/parts-v2.js         표 다시 만들기
// 능력치 계산은 전투와 같은 balance/engine.js를 그대로 부른다(표와 전투가 어긋나지 않게).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), E = require(path.join(ROOT, 'balance', 'engine.js'));
const readJson = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));

function rulesV2() { // 지금 규칙 위에 공학 표를 얹은 설정
  const R = E.loadRules(), C = readJson('config/parts-v2.json');
  for (const [p, v] of Object.entries(C.덮어쓰기)) { const k = p.split('.'), last = k.pop(); k.reduce((o, x) => o[x], R)[last] = v; }
  R.공학 = C.공학; return R;
}
const lineOf = p => (/^화학/.test(p.type) ? '화학' : p.type.replace('포', ''));
function weaponSpec(p, roll) {
  const line = lineOf(p);
  return { line, el: line === '화학' ? p.line : undefined, kind: line === '근접' ? p.stats.손 : undefined, star: p.star, roll: roll || 0, style: p.style };
}
// 부품 데이터 → 엔진 조립 부품
const legSpec = (R, p, roll) => ({ type: p.type, star: p.star, roll: roll || 0, shape: R.밸런스.하체_형상[p.stats.형상] });
const bodySpec = (p, roll) => ({ type: p.type, star: p.star, roll: roll || 0, layout: p.stats.장갑배치, form: p.형태 });
const headSpec = (p, roll) => ({ style: p.type, star: p.star, roll: roll || 0 });

// ---------- 다리 뼈대·궤도 (STANDARD.md 9장 load-calc.py와 같은 식) ----------
const G = 9.81, SIG = 250e6, TT = 0.1, DYN = 2, WB = 2.4;
const AK = Math.PI / 4 * (1 - (1 - 2 * TT) ** 2), ZK = Math.PI / 32 * (1 - (1 - 2 * TT) ** 4);
function boneDia(type, load) { // 누르는 힘과 휘는 힘을 함께 버티는 가장 작은 관 지름(바디 폭 = 1)
  const n = type === '이족' ? 1 : 2, lat = type === '이족' ? 0.27 : 0.15, kN = 500 * G * DYN;
  const P = load * kN / n, M = P * lat * WB + (50 * 1.3 + 15 * 1.1) * kN * 0.25 * WB / n;
  let lo = 0.01, hi = 5;
  for (let i = 0; i < 60; i++) { const d = (lo + hi) / 2; if (P / (AK * d * d) + M / (ZK * d ** 3) > SIG) lo = d; else hi = d; }
  return hi / WB;
}
const trackWidth = (load, own, len, touch) => (load + own) * 500 * G / 90e3 / 2 / (len * touch * WB) / WB; // 접지압 90kPa, touch = 궤도 길이 가운데 땅에 닿는 비율

const r = (x, n = 2) => +x.toFixed(n);
// 버티는 정도 = 넘어지는 데 필요한 에너지 ÷ 한 발이 주는 흔들림 에너지. 1보다 작으면 가만히 서서 쏠 때 넘어짐
function recoilMargin(C, legType, massT, lin, kNs) {
  const h = C.반동.무게중심_높이_m[legType] * lin, a = C.반동.받침_반길이_m[legType] * lin, m = massT * 1000;
  const tip = m * G * (Math.hypot(h, a) - h), spin = (kNs * 1000 * 1.22 * h) ** 2 / (2 * 1.22 * m * h * h); // 무기 높이·회전 관성 = 무게중심 높이의 1.22배로 어림
  return tip / spin;
}
const LOW = '판 1겹, 용접·볼트 자국, 배관 노출, 표시등 1~2개', MID = '판 2겹, 배관은 덮개 안, 가는 청록 발광 줄 1~2개', HIGH = '판 3겹(계단식 끝), 틈으로 뼈대와 굵은 청록 발광 홈';
const tierText = s => (s <= 1.5 ? LOW : s <= 3.5 ? MID : HIGH);

function loadLooks() {
  const out = {};
  const fix = t => t.replace(/어깨판이 겹쳐 내려옴/, '옆 결합 자리 위를 덮는 판이 겹쳐 내려옴').replace(/어깨에서 늘어진/, '옆 덮개판에서 늘어진').replace(/, 등에 얹음/, '').replace(/나무를 파낸 듯한 두꺼운 신발 덩어리/, '통짜로 깎은 두꺼운 덩어리').replace(/ ?\(새 모양 금지[^)]*\)/, '');
  for (const x of readJson('docs/parts-look-0.5-2.json').parts) {
    const sil = x.실루엣.split(/\[이 (?:부품|등급)\]/).pop().split('[형상')[0].trim().replace(/\.$/, '');
    out[x.id.replace(/^(leg|body|head|wep)-/, '')] = { 생김새: fix(sil), 장식: fix(x.장식) };
  }
  for (const l of fs.readFileSync(path.join(__dirname, 'looks-2.5-5.txt'), 'utf8').split('\n')) {
    if (!l || l[0] === '#') continue; const [n, a, b] = l.split('|'); out[n] = { 생김새: a, 장식: b };
  }
  return out;
}

function build() {
  const R = rulesV2(), C = readJson('config/parts-v2.json'), M = C.모양, V = R.공학, look = loadLooks(), rows = [];
  const parts = readJson('robot-parts.json').parts, U = M.단위_m;
  const base = { legs: { type: '이족', star: 2.5 }, body: { type: '표준', star: 2.5 }, head: { style: '유격대', star: 2.5 }, weapons: [{ line: '소구경', star: 2.5 }] };
  const dims = (d, w, h, l) => ({ 폭: r(d[0] * w), 높이: r(d[1] * h), 길이: r(d[2] * l) });
  const area = (d, fill) => ({ 정면_m2: r(d.폭 * d.높이 * U * U * fill, 1), 측면_m2: r(d.길이 * d.높이 * U * U * fill, 1) });
  for (const p of parts) {
    const o = { 부위: p.part, 이름: p.name, 등급: p.star, 종류: p.type }, lk = look[p.name];
    if (!lk) throw new Error('생김새 요청 없음: ' + p.name);
    if (p.part === '하체') {
      const b = E.makeRobot(R, { ...base, legs: legSpec(R, p) }), e = E.engLegs(R, V, p.type, b.load, p.star, 0), sh = M.형상_폭높이길이[p.stats.형상];
      const own = M.하체_자체무게[p.type] * b.load / V.하체.기준_적재[p.type];
      o.형상 = p.stats.형상; o.허용하중 = r(b.load, 0); o.자체무게 = r(own, 0); o.길이배율 = r(e.lin); o.면적배율 = r(e.area);
      o.크기 = dims(M.하체_폭높이길이[p.type], e.lin * sh[0], e.lin * sh[1], e.lin * sh[2]); o.피탄면적 = area(o.크기, p.type === '캐터필러' ? 0.8 : 0.4);
      if (p.type === '캐터필러') o.궤도폭 = r(trackWidth(b.load, own, o.크기.길이, M.궤도_접지비율));
      else { const d = boneDia(p.type, b.load); o.뼈대지름 = r(d, 3); o.뼈대단면적_cm2 = r(AK * (d * U) ** 2 * 1e4, 0); o.무릎원판 = r(d * 1.35, 3); o.장갑폭 = r(d * 1.5, 3); o.발길이 = r((p.type === '이족' ? 0.65 : 0.5) * e.lin); }
      o.장갑_mm = r(e.mm, 0); o.속도 = r(b.speed, 1); o.횡이동 = r(b.lat); o.내구도 = r(b.max.legs, 0); o.밀림저항 = r(b.kbRes);
    } else if (p.part === '바디') {
      const b = E.makeRobot(R, { ...base, body: bodySpec(p) }), e = E.engBody(V, p.type, b.faces, b.slope);
      o.형태 = p.형태; o.장갑배치 = p.stats.장갑배치; o.무게 = r(e.weight, 1); o.무게_뼈대 = r(e.frame, 1); o.무게_장갑판 = r(e.plate, 1);
      o.길이배율 = r(e.lin); o.면적배율 = r(e.lin ** 2); o.크기 = dims(M.바디_폭높이길이[p.형태], e.lin, e.lin, e.lin); o.피탄면적 = area(o.크기, 0.85);
      o.장갑_mm = { 정면: r(b.faces.정면, 0), 측면: r(b.faces.측면, 0), 후면: r(b.faces.후면, 0) }; o.경사_도 = b.slope; o.정면유효_mm = r(b.faces.정면 / Math.cos(b.slope * Math.PI / 180), 0); o.내구도 = r(b.max.body, 0);
    } else if (p.part === '머리') {
      const b = E.makeRobot(R, { ...base, head: headSpec(p) }), e = E.engHead(R, V, p.star, 0);
      o.무게 = r(e.weight, 1); o.길이배율 = r(e.lin); o.면적배율 = r(e.lin ** 2); o.크기 = dims(M.머리_폭높이길이, e.lin, e.lin, e.lin); o.피탄면적 = area(o.크기, 0.8);
      o.장갑_mm = r(e.mm, 0); o.내구도 = r(b.max.head, 0); o.레이더 = r(b.radar, 1); o.명중 = r(b.sensor);
    } else {
      const w = weaponSpec(p), b = E.makeRobot(R, { ...base, body: { type: '표준', star: 2.5 }, weapons: [w] }).weapons[0], e = E.engWeapon(R, V, w), y = M.유형_굵기길이[p.style];
      o.유형 = p.style; o.무게 = r(b.weight, 1); o.길이배율 = r(e.lin); o.면적배율 = r(e.lin ** 2);
      o.크기 = dims(M.무기_폭높이길이[w.line + (w.kind ? '_' + w.kind : '')], e.lin * y[0], e.lin * y[0], e.lin * y[1]); o.피탄면적 = area(o.크기, 0.7);
      o.장갑_mm = b.armMM; if (w.kind) { o.손 = w.kind; o.무장팔 = w.kind === '양손' ? 2 : 1; }
      o.피해 = r(b.dmg, 1); o.발사간격 = r(b.cd); o.관통_mm = b.penMM ? r(b.penMM, 0) : null; o.사거리 = r(b.range, 0); o.탄수 = b.mag || null; o.재장전초 = r(b.reload, 1); o.반동_kNs = r(C.반동.한발_kNs[w.line + (w.kind ? '_' + w.kind : '')] * e.weight / E.engWeapon(R, V, { ...w, star: 2.5 }).weight * R.무기유형[p.style][0], 2); o.내구도 = r(b.max, 0);
    }
    Object.assign(o, lk, { 등급표현: tierText(p.star) }); rows.push(o);
  }
  for (let s = 0.5; s <= 5; s += 0.5) { // 방패(이름 없는 장비)
    const k = E.lerpStar(V.방패_무게, s, 0, R), lin = Math.cbrt(k / 10), b = E.makeRobot(R, { ...base, shield: { star: s } }), f = M.방패_폭높이, mm = E.lerpStar(M.방패_두께_mm, s, 0, R);
    const c = { 폭: r(f[0] * lin), 높이: r(f[1] * lin), 길이: r(mm / 1000 / U, 3) }, lk = look['shield-' + s.toFixed(1)] || { 생김새: s <= 3.5 ? '가운데가 꺾인 2겹 경사 방패, 위쪽 관측창과 뒤 완충 실린더 2개' : '3겹 계단식 경사 방패, 겹친 판 사이 완충층과 청록 발광 테', 장식: '없음 (이름 없는 장비)' };
    rows.push({ 부위: '방패', 이름: '방패', 등급: s, 종류: '옆 결합 자리', 무게: r(k, 1), 길이배율: r(lin), 면적배율: r(lin * lin), 크기: c, 피탄면적: { 정면_m2: r(c.폭 * c.높이 * U * U, 1) }, 장갑_mm: r(mm, 0), 내구도: r(b.shield.max, 0), ...lk, 등급표현: tierText(s) });
  }
  const drawn = readJson('config/parts-v2-drawn.json').크기; // 디자인팀이 실제로 그린 크기가 규격과 5% 넘게 다르면 함께 적음
  for (const o of rows) {
    const d = drawn[`${o.이름}/${o.등급}`]; if (!d) continue; const c = { 폭: d[0], 높이: d[1], 길이: d[2] };
    if (Object.keys(c).some(k => Math.abs(c[k] / o.크기[k] - 1) > 0.05)) o.그린크기 = c;
  }
  return rows;
}

// ---------- 표로 쓰기 ----------
const T = (h, rows) => ['| ' + h.join(' | ') + ' |', '|' + h.map(() => '---').join('|') + '|', ...rows.map(x => '| ' + x.join(' | ') + ' |')].join('\n');
const box = c => `${c.폭}×${c.높이}×${c.길이}`, dim = o => box(o.크기) + (o.그린크기 ? ` (그린 크기 ${box(o.그린크기)})` : ''), ar = o => `${o.피탄면적.정면_m2}${o.피탄면적.측면_m2 ? ' / ' + o.피탄면적.측면_m2 : ''} (×${o.면적배율})`, lk = o => `${o.생김새}. 장식: ${o.장식}`;
function designDoc(rows, title, stars) {
  const S = rows.filter(o => stars.includes(o.등급)).sort((a, b) => a.등급 - b.등급), P = x => S.filter(o => o.부위 === x);
  return [`# 디자인용 부품 규격 ${title}`, '', '자동 생성 파일입니다. 고칠 때는 `config/parts-v2.json`(숫자)이나 `tools/parts/looks-2.5-5.txt`(생김새)를 고치고 `node tools/parts/parts-v2.js`를 실행하세요.', '',
    '- 크기는 폭×높이×길이, 단위는 바디 폭 = 1 (= 2.4m). 장식을 뺀 겉 크기이고 ±5%까지 괜찮습니다. 그린 크기가 괄호에 있으면 장식과 무릎 굽힘까지 넣은 실제 그림이고, 이쪽을 씁니다. 피탄 면적은 규격 크기로 계산합니다.', '- **결합 링은 등급이 올라도 그대로입니다**: 허리 0.67, 목 0.38, 옆 0.35. 바깥 덩어리만 커집니다.', '- 피탄 면적은 정면 / 측면(㎡), 괄호는 2.5성 기준 배율입니다. 무게 1점 = 0.5톤.', '- 바디에는 팔이 없습니다. 무기는 옆 원판에 바로 붙고, 근접 무기만 무장 팔 모듈로 붙습니다.', '- 장갑판은 실제 두께가 얇아 멀리서 안 보입니다. 보이는 판 두께는 `0.018 + 두께(mm) ÷ 2400`으로 그려 주세요(10mm → 0.022, 300mm → 0.143).', '- 동물·곤충·사람 모양 금지. 이름은 장식 한 군데에만 남깁니다.', `- 등급 표현: ${[...new Set(S.map(o => o.등급표현))].join(' → ')}`, '',
    '## 하체', '', T(['등급', '이름', '종류·형상', '크기', '피탄 면적', '허용 하중', '자체 무게', '장갑 mm', '뼈대 지름 (단면적) · 무릎 · 발 / 궤도 폭', '생김새 요청'], P('하체').map(o => [o.등급, o.이름, `${o.종류}·${o.형상}`, dim(o), ar(o), o.허용하중, o.자체무게, o.장갑_mm, o.궤도폭 ? `궤도 폭 ${o.궤도폭}` : `${o.뼈대지름} (${o.뼈대단면적_cm2}㎠) · ${o.무릎원판} · ${o.발길이}`, lk(o)])), '',
    '## 바디', '', '"인간형"은 옛 이름이고 지금은 팔 없는 흉갑 상자입니다.', '', T(['등급', '이름', '종류·형태', '크기', '피탄 면적', '무게 (뼈대+판)', '장갑 앞/옆/뒤 mm', '경사', '생김새 요청'], P('바디').map(o => [o.등급, o.이름, `${o.종류}·${o.형태}·${o.장갑배치}`, dim(o), ar(o), `${o.무게} (${o.무게_뼈대}+${o.무게_장갑판})`, `${o.장갑_mm.정면}/${o.장갑_mm.측면}/${o.장갑_mm.후면}`, `${o.경사_도}°`, lk(o)])), '',
    '## 머리', '', T(['등급', '이름', '성향', '크기', '피탄 면적', '무게', '장갑 mm', '생김새 요청'], P('머리').map(o => [o.등급, o.이름, o.종류, dim(o), ar(o), o.무게, o.장갑_mm, lk(o)])), '',
    '## 무기', '', '근접 무기의 크기와 무게는 무장 팔 모듈까지 포함합니다(한손 = 팔 1개, 양손 = 팔 2개).', '', T(['등급', '이름', '계열·유형', '크기', '피탄 면적', '무게', '장갑 mm', '생김새 요청'], P('무기').map(o => [o.등급, o.이름, `${o.종류}${o.손 ? '·' + o.손 : ''}·${o.유형}`, dim(o), ar(o), o.무게, o.장갑_mm, lk(o)])), '',
    '## 방패 (옆 결합 자리)', '', T(['등급', '크기(폭×높이×두께)', '정면 면적', '무게', '두께 mm', '생김새 요청'], P('방패').map(o => [o.등급, dim(o), ar(o), o.무게, o.장갑_mm, o.생김새])), ''].join('\n');
}
function combatDoc(rows) {
  const C = readJson('config/parts-v2.json'), S = x => rows.filter(o => o.부위 === x).sort((a, b) => a.등급 - b.등급 || a.종류.localeCompare(b.종류)), n = x => x ?? '-';
  const two = [0.5, 2.5, 5].map(s => E.lerpStar(C.공학.무기_무게배율, s, 0, E.loadRules()));
  const rec = ['이족', '4족', '캐터필러'].map(t => { const V = C.공학.하체, L = C.덮어쓰기['밸런스.하체.' + t + '.적재_등급']; return [t, ...[0.5, 2.5, 5].map((s, i) => { const load = E.lerpStar(L, s, 0, E.loadRules()), k = load / V.기준_적재[t]; return r(recoilMargin(C, t, (load + C.모양.하체_자체무게[t] * k) * 0.5, Math.cbrt(k), C.반동.한발_kNs.대구경 * two[i] / two[1]), 1); })]; });
  return ['# 전투 수치 전체표 (정식판 제안)', '', '자동 생성 파일입니다. 숫자는 `config/parts-v2.json`에서 고칩니다. 모두 무작위 옵션이 없는 중간값입니다.', '',
    '## 하체', '', T(['등급', '이름', '종류·형상', '허용 하중', '속도', '횡이동', '밀림 저항', '내구도', '장갑 mm', '면적 배율'], S('하체').map(o => [o.등급, o.이름, `${o.종류}·${o.형상}`, o.허용하중, o.속도, o.횡이동, o.밀림저항, o.내구도, o.장갑_mm, o.면적배율])), '',
    '## 바디', '', T(['등급', '이름', '종류·배치', '무게', '내구도', '장갑 앞/옆/뒤 mm', '경사 넣은 정면 mm', '면적 배율'], S('바디').map(o => [o.등급, o.이름, `${o.종류}·${o.장갑배치}`, o.무게, o.내구도, `${o.장갑_mm.정면}/${o.장갑_mm.측면}/${o.장갑_mm.후면}`, o.정면유효_mm, o.면적배율])), '',
    '## 머리', '', T(['등급', '이름', '성향', '무게', '내구도', '장갑 mm', '레이더', '명중', '면적 배율'], S('머리').map(o => [o.등급, o.이름, o.종류, o.무게, o.내구도, o.장갑_mm, o.레이더, o.명중, o.면적배율])), '',
    '## 무기', '', '미사일의 탄 수는 한 번에 쏘는 발 수입니다. 화학무기는 장갑을 무시해서 관통 칸이 비어 있습니다.', '', T(['등급', '이름', '계열·유형', '피해', '발사 간격', '관통 mm', '사거리', '탄 수', '재장전 초', '반동 kN·s', '무게', '내구도'], S('무기').map(o => [o.등급, o.이름, `${o.종류}${o.손 ? '·' + o.손 : ''}·${o.유형}`, o.피해, o.발사간격, n(o.관통_mm), o.사거리, n(o.탄수), o.재장전초 || '-', o.반동_kNs, o.무게, o.내구도])), '',
    '## 방패', '', T(['등급', '무게', '내구도(표준 바디)', '두께 mm', '면적 배율'], S('방패').map(o => [o.등급, o.무게, o.내구도, o.장갑_mm, o.면적배율])), '',
    '## 대구경 한 발을 서서 쏠 때 버티는 정도', '', '허용 하중을 가득 채운 기체 기준입니다. 1보다 작으면 넘어집니다.', '', T(['하체', '0.5성', '2.5성', '5성'], rec), ''].join('\n');
}
module.exports = { rulesV2, build, legSpec, bodySpec, headSpec, weaponSpec, boneDia };
if (require.main === module) {
  const rows = build(), dir = path.join(ROOT, 'docs', 'parts-v2'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'parts-v2.json'), '[\n' + rows.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
  for (const [f, t, s] of [['design-0.5-1.5', '0.5~1.5성', [0.5, 1, 1.5]], ['design-2-3', '2~3성', [2, 2.5, 3]], ['design-3.5-5', '3.5~5성', [3.5, 4, 4.5, 5]]]) fs.writeFileSync(path.join(dir, f + '.md'), designDoc(rows, t, s));
  fs.writeFileSync(path.join(dir, 'combat.md'), combatDoc(rows));
  console.log('부품', rows.length, '개 →', path.relative(ROOT, dir));
}
