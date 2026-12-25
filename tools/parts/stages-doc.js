// 도시별 칸 자료(config/stages-full.json)를 검사하고, docs/stages/ 문서의 상대 표를 다시 쓴다.
// 쓰는 법: node tools/parts/stages-doc.js        표 다시 쓰기
//          node tools/parts/stages-doc.js 검사   문서가 자료와 같은지만 보기
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), DIR = path.join(ROOT, 'docs', 'stages');
const D = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'stages-full.json'), 'utf8')).도시;
const FILES = { 서울: '1-seoul.md', 부산: '2-busan.md', 무르만스크: '3-murmansk.md', 베르겐: '4-bergen.md', 오프닝: '4.5-steel-dome.md', 강철돔: '4.5-steel-dome.md', 도쿄: '5-tokyo.md', 결승: '6-final.md' };
const TEN = ['서울', '부산', '무르만스크', '베르겐', '도쿄'], KIND = ['일반', '일반', '일반', '일반', '중간보스', '일반', '정예', '일반', '중간보스', '보스'], COUNT = [2, 2, 3, 3, 3, 3, 2, 3, 3];
const OK = { 하체: ['이족', '4족', '캐터필러'], 바디: ['인간형', '포탑형', '스텔스형'], 관제: ['정찰', '능동 방어', '코어 바이저'], 무기: ['기관포', '대구경 포', '미사일', '화학 분사기', '유압 브레이커', '도검', '도끼', '철퇴', '한손창', '랜스', '할버드', '바디시'], 화학탄: ['부식액', '소이액', '전도 연무', '점착액'] };
const TWO = ['랜스', '할버드', '바디시'], SWING = ['도검', '도끼', '철퇴', '한손창', ...TWO];
const bad = [], cells = c => c.칸.filter(x => x.번호);

for (const [name, c] of Object.entries(D)) {
  if (TEN.includes(name)) {
    const order = c.칸.map(x => x.번호 || (x.종류 === '정비소' ? '정비' : '갈림')).join(' ');
    if (order !== '1 2 3 갈림 4 5 정비 6 7 갈림 8 9 정비 10') bad.push(`${name}: 칸 순서가 규칙과 다름 (${order})`);
    cells(c).forEach((x, i) => {
      if (x.종류 !== KIND[i]) bad.push(`${name} ${x.번호}번: 종류 ${x.종류}`);
      if (i < 9 && x.기체.length !== COUNT[i]) bad.push(`${name} ${x.번호}번: 상대 ${x.기체.length}대`);
    });
  }
  for (const x of cells(c)) {
    if (!x.배우는_것) bad.push(`${name} ${x.번호}번: 배우는 것이 빔`);
    for (const r of x.기체) {
      const at = `${name} ${x.번호}번 ${r.이름 || r.하체}`;
      for (const k of ['하체', '바디', '관제']) if (!OK[k].includes(r[k])) bad.push(`${at}: 모르는 ${k} ${r[k]}`);
      for (const w of r.무기) if (!OK.무기.includes(w)) bad.push(`${at}: 모르는 무기 ${w}`);
      if (r.바디 !== '인간형' && r.무기.some(w => TWO.includes(w))) bad.push(`${at}: 양손 무기는 인간형만`);
      if (r.바디 === '포탑형' && r.무기.some(w => SWING.includes(w))) bad.push(`${at}: 포탑형은 휘두르는 무기를 못 닮`);
      if (r.방패 && r.무기.some(w => TWO.includes(w))) bad.push(`${at}: 양손 무기와 방패는 함께 못 듦`);
      if (r.무기.includes('화학 분사기') !== !!r.화학탄 || (r.화학탄 && !OK.화학탄.includes(r.화학탄))) bad.push(`${at}: 화학탄 표시가 안 맞음`);
      if (!(r.등급 >= .5 && r.등급 <= 5 && r.등급 * 2 % 1 === 0)) bad.push(`${at}: 등급 ${r.등급}`);
    }
  }
}

const count = l => [...new Set(l)].map(w => { const n = l.filter(x => x === w).length; return n > 1 ? `${w} ${n}문` : w; }).join('·');
const robot = r => `${r.이름 ? `**${r.이름}** ` : ''}${r.하체} ${r.바디}, ${count(r.무기)}${r.화학탄 ? `(${r.화학탄})` : ''}${r.방패 ? '·방패' : ''}${r.부스터 ? '·부스터' : ''}${r.장갑 ? `, 장갑 ${r.장갑}` : ''} [${r.관제}, ${r.등급}성, 판단 ${r.판단}]`;
const bossHp = x => !x.보스_숫자 ? '숫자는 3탄의 어둑시니와 같음' : x.보스_숫자.map(b => `${x.보스_숫자.length > 1 ? b.이름 + ' ' : ''}몸통 ${b.몸통}·하체 ${b.하체}${b.방패 ? `·방패 ${b.방패}` : ''}`).join(', ');
const table = c => ['| 칸 | 상대 (나오는 순서) | 배우는 것 |', '|---|---|---|', ...c.칸.map(x => {
  if (x.종류 === '정비소') return `| 정비소 | ${x.장소}. 전부 수리하고 다시 조립 | |`;
  if (x.종류 === '갈림길') return `| 갈림길 | ${x.선택.join(' / ')} | |`;
  const list = x.기체.map(robot); if (x.보스_기체) list.push(`**${x.보스_기체}** (보스 전용 모델, ${bossHp(x)})`);
  return `| **${x.번호} ${x.이름}**<br>${x.장소} · ${x.종류}${x.시작_바디 < 1 ? `<br>시작 몸통 ${Math.round(x.시작_바디 * 100)}%` : ''} | ${list.map((t, i) => list.length > 1 ? `${'①②③'[i]} ${t}` : t).join('<br>')} | ${x.배우는_것} |`;
})].join('\n');

const check = process.argv[2] === '검사';
for (const [name, file] of Object.entries(FILES)) {
  const p = path.join(DIR, file), src = fs.readFileSync(p, 'utf8'), a = `<!-- 표 시작: ${name} -->`, b = `<!-- 표 끝: ${name} -->`, i = src.indexOf(a), j = src.indexOf(b);
  if (i < 0 || j < i) { bad.push(`${file}: "${name}" 표 자리가 없음`); continue; }
  const next = src.slice(0, i + a.length) + '\n' + table(D[name]) + '\n' + src.slice(j);
  if (check) { if (next !== src) bad.push(`${file}: 표가 자료와 다름. node tools/parts/stages-doc.js 를 돌릴 것`); } else fs.writeFileSync(p, next);
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
const all = Object.values(D).flatMap(cells);
console.log(`통과: 도시 ${Object.keys(D).length}곳, 싸우는 칸 ${all.length}개, 상대 ${all.reduce((n, x) => n + x.기체.length, 0)}대(보스 기체 제외)`);
