// 시험장용 목록 만들기: node lab-list.mjs 부품목록.json 모델폴더
//   → prototype/models/full/ 에 전투용 모델과 high.json (결합 자리 + 등급 기준 임시 능력치)
// 능력치는 숫자 표가 나오기 전까지 쓰는 임시값. 낮은·중간 부품(tools/models/parts-full/lab-list.mjs)과 같은 식:
// 같은 종류의 체험판 부품(std.json) × docs/PARTS.md 등급표 비율. 관제 모듈의 판단·명중·레이더는 robot-parts.json 값
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder as D } from 'meshoptimizer';
await D.ready;
const [, , LIST, DIR, ROOT0] = process.argv, ROOT = ROOT0 || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': D });
const J = f => JSON.parse(fs.readFileSync(f, 'utf8')), src = J(LIST), stdJ = J(ROOT + '/prototype/models/std/std.json'), STD = [...stdJ.parts, ...stdJ.melee8], RP = J(ROOT + '/robot-parts.json').parts;
const OUT = ROOT + '/prototype/models/full'; fs.mkdirSync(OUT, { recursive: true });
const std = n => { const p = STD.find(p => p.name === n); if (!p) throw Error('체험판 부품 없음: ' + n); return p; };

// docs/PARTS.md 등급표: [기준 등급 값, 3.5, 4, 4.5, 5성]. 기준은 하체·무기·방패 2성, 바디 2.5성
const T = { 적재: { 이족: [59, 63, 64, 65, 66], '4족': [79, 83, 85, 86, 88], 캐터필러: [99, 105, 108, 110, 112] },
  하체내구: { 이족: [82, 85, 86, 87, 87], '4족': [113, 117, 118, 119, 120], 캐터필러: [170, 199, 209, 219, 229] },
  장갑: { 경량: [28, 37, 41, 46, 50], 표준: [60, 80, 90, 100, 110], 중장갑: [156, 213, 242, 271, 300] },
  바디내구: { 경량: [161, 164, 166, 168, 169], 표준: [187, 191, 193, 195, 197], 중장갑: [197, 219, 230, 241, 252] },
  방패: [50, 80, 90, 100, 110], 관통: { 소구경: [73, 107, 118, 129, 140], 대구경: [167, 243, 269, 294, 320], 미사일: [167, 233, 256, 278, 300], 근접: [110, 180, 203, 227, 250] },
  탄창: { 소구경: [40, 50, 53, 57, 60], 대구경: [4, 5, 5, 6, 6], 화학: [13, 17, 18, 19, 20] } };
const up = (row, s) => row[(s - 3) * 2] / row[0], DMG = s => 1 + .02 * (s - 2), r1 = v => +v.toFixed(1), clone = o => JSON.parse(JSON.stringify(o));
const PEN_MAX = 450;   // 임시: 근접은 체험판 관통이 이미 커서(260~350mm) 등급 비율을 그대로 곱하면 두 배를 넘음 → 여기서 멈춤

const LEG = { 이족: '이족 하체', '4족': '4족 하체', 캐터필러: '캐터필러 하체' }, BODY = { humanoid: '로리카 바디', turret: '모아이 바디', core: '알바트로스 바디' };
const HEAD = { 정찰: '정찰 헤드', '능동 방어': '중장갑 헤드', '코어 바이저': '내장형 코어 바이저' }, WEP = { 소구경: '다총열 기관포', 대구경: '컬버린 대구경 포', 미사일: '4연장 미사일', 화학: '바이퍼 화학 분사기', 방패: '팔 방패' };
// 근접: 부품 이름표(id 가운데 낱말) → [체험판 기준 무기, 소리·동작]. 한손 창(장팔사모)은 휘두르는 관절 팔이라 도검 동작
const MEL = { spear: ['도검', 'sword'], sword: ['도검', 'sword'], axe: ['도끼', 'axe'], mace: ['공성 철퇴', 'mace'], halberd: ['할버드', 'halberd'], lance: ['랜스', 'lance'], bardiche: ['바디시', 'bardiche'] };
// 화학 속성: 노즐 모양과 같음(chems.py 의 fire·elec·acid·ice)
const ELEM = {}; for (const m of fs.readFileSync(path.dirname(fileURLToPath(import.meta.url)) + '/chems.py', 'utf8').matchAll(/@chem\('([\w-]+)','[^']*','[^']*',[\d.]+,'(\w+)'/g)) ELEM[m[1]] = { fire: '화염', elec: '전기', acid: '부식', ice: '빙결' }[m[2]];

// 앞에서 본 그림자 넓이(칸 0.04)
async function front(f) { const d = await io.read(f), S = new Set(), V = .04;
  for (const n of d.getRoot().listNodes()) { const me = n.getMesh(); if (!me) continue; const M = n.getWorldMatrix();
    for (const p of me.listPrimitives()) { const A = p.getAttribute('POSITION'), ix = p.getIndices().getArray(), W = [], e = [];
      for (let i = 0; i < A.getCount(); i++) { A.getElement(i, e); W.push([M[1] * e[0] + M[5] * e[1] + M[9] * e[2] + M[13], M[2] * e[0] + M[6] * e[1] + M[10] * e[2] + M[14]]); }
      for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [W[ix[i]], W[ix[i + 1]], W[ix[i + 2]]], l = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(b[0] - c[0], b[1] - c[1])), k = Math.max(1, Math.ceil(l / V * 1.3));
        for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const w = k - u - v; S.add(Math.round((a[0] * u + b[0] * v + c[0] * w) / k / V) * 1000 + Math.round((a[1] * u + b[1] * v + c[1] * w) / k / V)); } } } }
  return S.size * V * V; }

const WORN = ['legs-chukji', 'body-colosseum', 'head-susanoo', 'cannon-lucifer', 'melee-spear-vajra'];   // 녹슨 쇠 칠(battle-look.js가 녹 자리를 광택 없이 붉게)
const AREA = {}, BACK = '등 무기 받침', copy = f => { fs.copyFileSync(`${DIR}/${f}`, `${OUT}/${f}`); return '../full/' + f; };
for (const k in BODY) AREA[k] = await front(`${ROOT}/prototype/models/std/${std(BODY[k]).toon}`);
const out = [];
for (const p of src.parts) {
  const s = p.star, mel = p.family === '근접' && MEL[p.id.split('-')[1]], name = p.name.replace(/ (하체|관제 모듈)$/, '');
  const b = std(p.part === 'legs' ? LEG[p.type] : p.part === 'body' ? BODY[p.bodyType] : p.part === 'head' ? HEAD[p.form] : mel ? mel[0] : WEP[p.family]), st = { ...clone(b.stats), ...clone(b.stats2 || {}) };
  const q = { id: 'full-' + p.id, name, star: s, part: p.part, type: b.type, family: p.family, form: p.form, bodyType: p.bodyType, full: true, fwd: 'x', ol: p.ol, sockets: p.sockets, stats: st, file: copy(p.toon) };
  if (WORN.includes(p.id)) q.worn = 1;
  if (p.part === 'legs') { const h = up(T.하체내구[p.type], s), sp = 1 + .05 * (s - 2) * (p.type === '이족' ? 1.8 : 1);
    st.적재 = Math.round(st.적재 * up(T.적재[p.type], s)); delete st.적재_넓게; st.내구도 = Math.round(st.내구도 * h); st.장갑_mm = Math.round(st.장갑_mm * up(T.적재[p.type], s) * h); st.속도 = r1(st.속도 * sp); }
  else if (p.part === 'body') { q.type = p.type; for (const k of ['장갑_mm', '정면_유효_mm', '측면_mm', '후면_mm']) st[k] = Math.round(st[k] * up(T.장갑[p.type], s));
    st.내구도 = Math.round(st.내구도 * up(T.바디내구[p.type], s)); st.앞면적 = +(st.앞면적 * await front(`${DIR}/${p.toon}`) / AREA[p.bodyType]).toFixed(2); q.arm = p.arm; if (p.back_mount) q.backMount = BACK; if (p.vents) q.vents = p.vents; }
  else if (p.part === 'head') { const h = RP.find(x => x.part === '머리' && x.name === name), r = h.stats; q.type = h.type; for (const k of ['단계', '판단', '약점식별', '레이더_폭비율', '회피반응_배율', '여러무기_통제_k', '레이더', '명중', '성향_특화']) st[k] = r[k];
    st.장갑_mm = r.장갑_mm; st.내구도 = Math.round(st.내구도 * (1 + .02 * (s - b.star))); }
  else if (p.family === '방패') { st.장갑_mm = Math.round(st.장갑_mm * up(T.방패, s)); st.내구도 = Math.round(st.내구도 * DMG(s)); }
  else { const f = p.family; st.피해 = r1(st.피해 * DMG(s)); st.무기내구도 = Math.round(st.무기내구도 * DMG(s));
    if (st.관통_mm) st.관통_mm = Math.round(mel ? Math.min(Math.max(PEN_MAX, st.관통_mm), st.관통_mm * up(T.관통.근접, s)) : st.관통_mm * up(T.관통[f], s));
    if (T.탄창[f]) st.탄창 = Math.round(st.탄창 * up(T.탄창[f], s));
    if (mel) { q.swing = mel[1]; if (st.손 === '양손') q.sockets = { mount_point: { p: [0, -.12, 0], n: [0, 1, 0], w: .35 }, muzzle: { p: [0, 0, 3], n: [0, 0, 1] } };   // 양손 무기는 손이 쥐는 자리(체험판과 같음)
      if (p.id === 'melee-halberd-crusher') st.둔기 = clone(std('공성 철퇴').stats.둔기); }
    if (f === '화학') { q.type = st.속성 = ELEM[p.id]; if (!q.type) throw Error('속성 없음: ' + p.id); if (q.type !== '부식') { delete st.누적; delete st.누적최대; } } }
  out.push(clone(q));
}
const low = fs.existsSync(OUT + '/full.json') ? J(OUT + '/full.json').parts : [], names = [...STD, ...low, ...out].map(p => p.name), twice = out.filter(p => names.filter(n => n === p.name).length > 1).map(p => p.name); if (twice.length) throw Error('이름이 겹침: ' + twice);   // 이름이 열쇠라 겹치면 안 됨
const arms = src.extras.map(p => ({ part: 'arm', name: BACK, file: copy(p.toon), fwd: 'x', full: true, _출처: '바디의 등 무기 자리에 무기를 달면 같이 보이는 받침(backMount). 부품 목록에는 안 나옴' }));
if (out.some(p => p.arm === '인간형 팔 (쇠빛)')) arms.push({ part: 'arm', name: '인간형 팔 (쇠빛)', file: copy('arm-worn-toon.glb'), fwd: 'x', ol: .012, full: true, worn: 1, _출처: '체험판 인간형 팔의 칠만 쇠빛으로(wornarm.py)' });
fs.writeFileSync(OUT + '/high.json', '{"_설명":"정식판 3.5~5성 부품 '+out.length+'종(시험장에서만). 능력치는 임시값. 만들기: tools/models/parts-full-high/lab-list.mjs","arms":' + JSON.stringify(arms) + ',"parts":[\n' + out.map(p => JSON.stringify(p)).join(',\n') + '\n]}\n');
console.log(out.length + '종');
for (const p of out) console.log(p.star, p.name, p.type, JSON.stringify(p.stats).slice(0, 190));
