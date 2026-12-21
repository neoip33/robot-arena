// 3D 모델 부품 묶음 만들기: Tripo로 만든 GLB(원본 약 0.8MB씩)를 게임용으로 줄이고 목록을 만든다.
//   node tools/models/build-parts.js <원본 GLB 폴더(list.json 포함)> 
// 결과: prototype/models/parts/p<번호>.glb (번호 = robot-parts.json 순서) + prototype/models/parts.json
// 줄이는 법(gltf-transform 4): 면 수 절반(simplify 0.5), 색 그림 1024px·노멀/금속 512px(--tex=512로 줄일 수 있음), webp, meshopt 압축 → 1개 약 300KB
// 필요: npx로 @gltf-transform/cli@4 를 받을 수 있는 인터넷 (처음 한 번)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const SRC = process.argv[2];
if (!SRC) { console.error('원본 폴더를 주세요'); process.exit(1); }
const OUT = path.join(ROOT, 'prototype', 'models');
const parts = JSON.parse(fs.readFileSync(path.join(ROOT, 'robot-parts.json'), 'utf8')).parts;
const list = JSON.parse(fs.readFileSync(path.join(SRC, 'list.json'), 'utf8')).parts.filter(p => p.made);
// 모델 앞쪽 축: Tripo 결과는 대부분 +x가 앞. 아래만 +z가 앞(2026-12-21 네 방향 사진으로 확인)
const FWD_Z = new Set(['토크', '코요테', '사냥개', '파수꾼', '불화살', '컬버린', '케페시', '클러스터']);
// 2026-12-21 PR 70에서 바뀐 이름(원본 list.json은 옛 이름)
const RENAME = {'나막신':'피스톤','짚신':'랩터','죽마':'사마귀','파발':'치타','조랑말':'하이에나','당나귀':'멧돼지','달구지':'토크','눈썰매':'눈사태','종이학':'칼새','방패연':'에어포일','면갑':'모노코크','가죽 갑옷':'허니콤','마트료시카':'툰드라','항아리':'토치카','맷돌':'벙커','가마솥':'용광로','보안관':'코요테','싸움닭':'투견','참새':'자이로','고물상':'스캐빈저','대장장이':'브레이커','폭죽':'클러스터','번개구슬':'쿨롱','독버섯':'독침'};
const PART = { 하체: 'legs', 바디: 'body', 머리: 'head', 무기: 'weapon' };
fs.mkdirSync(path.join(OUT, 'parts'), { recursive: true });
const TEX = +((process.argv.find(a => a.startsWith('--tex=')) || '--tex=1024').slice(6)), TEX2 = TEX / 2;
const g = (...a) => execFileSync('npx', ['-y', '@gltf-transform/cli@4', ...a], { stdio: 'ignore' });
const out = [];
for (const m of list) {
  const i = parts.findIndex(p => p.name === (RENAME[m.이름] || m.이름) && p.part === m.부위);
  if (i < 0) { console.error('robot-parts.json에 없음:', m.이름); continue; }
  const P = parts[i], file = `p${i}.glb`, dst = path.join(OUT, 'parts', file);
  if (!fs.existsSync(dst) || process.argv.includes('--force')) {
    const T = fs.mkdtempSync(path.join(os.tmpdir(), 'glb-')), src = path.join(SRC, m.file + '.glb');
    g('simplify', src, `${T}/a.glb`, '--ratio', '0.5', '--error', '0.002');
    g('resize', `${T}/a.glb`, `${T}/b.glb`, '--width', String(TEX), '--height', String(TEX));
    g('resize', `${T}/b.glb`, `${T}/c.glb`, '--width', String(TEX2), '--height', String(TEX2), '--pattern', '*{normal,rm}*');
    g('webp', `${T}/c.glb`, `${T}/d.glb`, '--quality', '80');
    g('meshopt', `${T}/d.glb`, dst, '--level', 'high');
    fs.rmSync(T, { recursive: true, force: true });
  }
  out.push({ id: i, file, name: P.name, part: PART[P.part], type: P.type, family: P.family || null, star: P.star, set: P.set || '', origin: P.origin || '', shape: P.형태 || null, fwd: FWD_Z.has(P.name) ? 'z' : 'x', stats: P.stats });
  process.stdout.write('.');
}
fs.writeFileSync(path.join(OUT, 'parts.json'), JSON.stringify({ _설명: 'Tripo 3D 모델이 있는 부품만(0.5~2성). tools/models/build-parts.js가 만듦. stats는 robot-parts.json 그대로', parts: out }, null, 1));
console.log(`\n부품 모델 ${out.length}개: prototype/models/`);
