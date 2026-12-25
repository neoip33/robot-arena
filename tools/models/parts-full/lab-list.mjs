// 시험장용 목록 만들기: node lab-list.mjs parts-low-mid.json 모델폴더
//   → prototype/models/full/*.glb (전투용만) 와 full.json (결합 자리 + 등급 기준 임시 능력치)
// 능력치는 숫자 표가 나오기 전까지 쓰는 임시값: 같은 종류의 체험판 부품(std.json)에 등급 배율을 곱함.
// 배율은 docs/PARTS.md 등급표의 비율을 그대로 씀. 관제 모듈의 판단·명중·레이더는 robot-parts.json 값을 그대로 옮김
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { MeshoptDecoder as D } from 'meshoptimizer';
await D.ready;
const [, , LIST, DIR, ROOT0] = process.argv, ROOT = ROOT0 || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': D });
const J = f => JSON.parse(fs.readFileSync(f, 'utf8')), src = J(LIST).parts, stdJ = J(ROOT + '/prototype/models/std/std.json'), STD = [...stdJ.parts, ...stdJ.melee8], RP = J(ROOT + '/robot-parts.json').parts;
const OUT = ROOT + '/prototype/models/full'; fs.mkdirSync(OUT, { recursive: true });
const std = n => { const p = STD.find(p => p.name === n); if (!p) throw Error('체험판 부품 없음: ' + n); return p; };

// docs/PARTS.md 등급표(0.5, 1, 1.5, 2, 2.5, 3성)
const T = { 적재: { 이족: [56, 57, 58, 59, 60, 62], '4족': [74, 76, 77, 79, 80, 82], 캐터필러: [92, 94, 96, 99, 101, 103] },
  하체내구: { 이족: [80, 81, 82, 82, 83, 84], '4족': [110, 111, 112, 113, 114, 116], 캐터필러: [142, 152, 161, 170, 180, 189] },
  장갑: { 경량: [10, 14, 19, 23, 28, 32], 표준: [20, 30, 40, 50, 60, 70], 중장갑: [40, 69, 98, 127, 156, 184] },
  바디내구: { 경량: [155, 157, 158, 160, 161, 163], 표준: [180, 182, 184, 186, 187, 189], 중장갑: [157, 167, 177, 187, 197, 208] } };
const at = (row, s) => row[Math.round(s * 2) - 1], r1 = v => +v.toFixed(1), clone = o => JSON.parse(JSON.stringify(o));
const ratio = (row, s, base) => at(row, s) / at(row, base);
const line = (s, l) => RP.find(p => p.part === '무기' && p.star === s && p.line === l).stats, lineK = (k, l, s) => (line(s, l)[k] || 1) / (line(2, l)[k] || 1);
const DMG = s => 1 + .02 * (s - 2);   // 등급표: 0.5성 61, 2성 62.9

const LEG = { 이족: '이족 하체', '4족': '4족 하체', 캐터필러: '캐터필러 하체' }, BODY = { humanoid: '로리카 바디', turret: '모아이 바디', core: '알바트로스 바디' };
const HEAD = { 정찰: '정찰 헤드', '능동 방어': '중장갑 헤드', '코어 바이저': '내장형 코어 바이저' }, WEP = { 소구경포: '다총열 기관포', 대구경포: '컬버린 대구경 포', 미사일: '4연장 미사일', 방패: '팔 방패' };
const MEL = { 철퇴: ['공성 철퇴', 'mace'], 도검: ['도검', 'sword'], 도끼: ['도끼', 'axe'], 할버드: ['할버드', 'halberd'] };

// 앞에서 본 그림자 넓이(칸 0.04)
async function front(f) { const d = await io.read(f), S = new Set(), V = .04;
  for (const n of d.getRoot().listNodes()) { const me = n.getMesh(); if (!me) continue; const M = n.getWorldMatrix();
    for (const p of me.listPrimitives()) { const A = p.getAttribute('POSITION'), ix = p.getIndices().getArray(), W = [], e = [];
      for (let i = 0; i < A.getCount(); i++) { A.getElement(i, e); W.push([M[1] * e[0] + M[5] * e[1] + M[9] * e[2] + M[13], M[2] * e[0] + M[6] * e[1] + M[10] * e[2] + M[14]]); }
      for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [W[ix[i]], W[ix[i + 1]], W[ix[i + 2]]], l = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(b[0] - c[0], b[1] - c[1])), k = Math.max(1, Math.ceil(l / V * 1.3));
        for (let u = 0; u <= k; u++) for (let v = 0; v <= k - u; v++) { const w = k - u - v; S.add(Math.round((a[0] * u + b[0] * v + c[0] * w) / k / V) * 1000 + Math.round((a[1] * u + b[1] * v + c[1] * w) / k / V)); } } } }
  return S.size * V * V; }

const out = [], AREA = {};
for (const k in BODY) AREA[k] = await front(`${ROOT}/prototype/models/std/${std(BODY[k]).toon}`);
for (const p of src) {
  const s = p.star, melee = p.type === '근접' && MEL[p.shape && p.form && MEL[p.form] ? p.form : (p.shape || '').split(' ').pop()] || (p.type === '근접' && MEL[p.form]);
  const b = std(p.part === 'legs' ? LEG[p.type] : p.part === 'body' ? BODY[p.bodyType] : p.part === 'head' ? HEAD[p.form] : melee ? melee[0] : WEP[p.type] || '바이퍼 화학 분사기'), st = { ...clone(b.stats), ...clone(b.stats2 || {}) };
  const name = p.name === '방패' ? `방패 (${s}성)` : p.name === '할버드' ? '할버드 (3성)' : p.name;   // 이름이 열쇠라 겹치면 안 됨
  const q = { id: 'full-' + p.id.replace(/^full-/, ''), name, star: s, part: p.part, type: p.type, family: p.family, form: p.form, bodyType: p.bodyType, full: true, fwd: 'x', sockets: p.sockets, stats: st };
  if (p.new) { q.file = '../full/' + p.toon; fs.copyFileSync(`${DIR}/${p.toon}`, `${OUT}/${p.toon}`); } else { q.file = b.file; q.toon = b.toon; q.sockets = b.sockets; if (b.obs) q.obs = b.obs; }
  if (p.part === 'legs') { const k = ratio(T.적재[p.type], s, 2), h = ratio(T.하체내구[p.type], s, 2), sp = 1 + .05 * (s - 2) * (p.type === '이족' ? 1.8 : 1);
    st.적재 = Math.round(st.적재 * k); delete st.적재_넓게; st.내구도 = Math.round(st.내구도 * h); st.장갑_mm = Math.round(st.장갑_mm * k * h); st.속도 = r1(st.속도 * sp); }
  else if (p.part === 'body') { const a = ratio(T.장갑[p.type], s, 2.5); for (const k of ['장갑_mm', '정면_유효_mm', '측면_mm', '후면_mm']) st[k] = Math.max(3, Math.round(st[k] * a));
    st.내구도 = Math.round(st.내구도 * ratio(T.바디내구[p.type], s, 2.5)); if (p.new) st.앞면적 = +(st.앞면적 * await front(`${DIR}/${p.toon}`) / AREA[p.bodyType]).toFixed(2); if (p.bodyType === 'humanoid') q.arm = b.arm; }
  else if (p.part === 'head') { const r = RP.find(x => x.part === '머리' && x.name === p.name).stats; for (const k of ['단계', '판단', '약점식별', '레이더_폭비율', '회피반응_배율', '여러무기_통제_k', '레이더', '명중', '성향_특화']) st[k] = r[k];
    st.장갑_mm = r.장갑_mm; st.내구도 = Math.round(st.내구도 * (1 + .02 * (s - b.star))); }
  else if (p.type === '방패') { st.장갑_mm = Math.round(st.장갑_mm * ratio(T.장갑.표준, s, 2)); st.내구도 = Math.round(st.내구도 * DMG(s)); }
  else { const l = p.type; st.피해 = r1(st.피해 * DMG(s)); st.무기내구도 = Math.round(st.무기내구도 * DMG(s)); if (st.관통_mm) st.관통_mm = Math.round(st.관통_mm * lineK('관통_mm', l, s));
    if (st.탄창 && p.type !== '미사일') st.탄창 = Math.max(1, Math.round(st.탄창 * lineK('탄창', l, s)));
    if (melee) { q.swing = melee[1]; if (melee[1] === 'halberd') q.sockets = { mount_point: { p: [0, -.12, 0], n: [0, 1, 0], w: .35 }, muzzle: { p: [0, 0, 3], n: [0, 0, 1] } }; }   // 양손 무기는 손이 쥐는 자리(체험판과 같음)
    if (p.family === '화학') { st.속성 = p.type; if (p.type !== '부식') { delete st.누적; delete st.누적최대; } } }
  out.push(JSON.parse(JSON.stringify(q)));
}
const n = new Set(out.map(p => p.name)); if (n.size !== out.length) throw Error('이름이 겹침');
const clash = out.filter(p => STD.some(q => q.name === p.name)).map(p => p.name); if (clash.length) throw Error('체험판 이름과 겹침: ' + clash);
fs.writeFileSync(OUT + '/full.json', JSON.stringify({ _설명: '정식판 0.5~3성 부품 108종(시험장에서만). 능력치는 임시값. 만들기: tools/models/parts-full/lab-list.mjs' }).slice(0, -1) + ',"parts":[\n' + out.map(p => JSON.stringify(p)).join(',\n') + '\n]}\n');
console.log(out.length + '종');
for (const p of out) if (p.part !== 'weapon' || /0.5|3/.test(p.star)) console.log(p.star, p.name, p.type, JSON.stringify(p.stats).slice(0, 230));
