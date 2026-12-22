// 기준(스탠다드) 부품 묶음 만들기: 모델링 스레드가 만든 기준 부품 GLB(2K, 압축 없음)를 게임용으로 줄인다.
//   node tools/models/build-std.js [원본 폴더=/mnt/project-files/design/tripo-socket-body]
// 결과: prototype/models/std/<이름>.glb (사실풍, 조립 화면용) + <이름>-toon.glb (만화풍 색, 전투용)
// 줄이는 법(gltf-transform 4): 면 수 그대로, 색 그림 1024px·노멀/금속/발광 512px, webp, meshopt 압축
// 만든 뒤 전투용(-toon)은 tools/models/lighten-battle.js 로 삼각형을 1/5로 줄여야 함(안 그러면 전투가 느려짐)
// 관제 모듈 3형태(head-scout·heavy·core)는 여기서 안 만듦: 디자인 스레드가 줄이기까지 끝낸 파일(/mnt/project-files/design/head-direction/game)을 그대로 복사해 씀
// 결합 좌표와 수치는 prototype/models/std/std.json(손으로 적음, 원본 sockets-*.json의 게임 좌표)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const SRC = process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || '/mnt/project-files/design/tripo-socket-body';
const OUT = path.join(ROOT, 'prototype', 'models', 'std');
const REAL = ['legs-biped', 'legs-tracked', 'weapon-minigun'];   // 2026-12-22 Tripo 진짜 모델(원본은 placeholder/ 폴더, 임시와 같은 이름·원점·단위)
const FILES = ['body-2', 'body-2-toon', 'cannon-1', 'cannon-1-toon', ...REAL.flatMap(n => ['placeholder/' + n, 'placeholder/' + n + '-toon'])];
fs.mkdirSync(OUT, { recursive: true });
const g = (...a) => execFileSync('npx', ['-y', '@gltf-transform/cli@4', ...a], { stdio: 'ignore' });
for (const f of FILES) {
  const src = path.join(SRC, f + '.glb'), dst = path.join(OUT, path.basename(f) + '.glb');
  if (!fs.existsSync(src)) { console.error('원본 없음:', src); continue; }
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'std-'));
  g('resize', src, `${T}/b.glb`, '--width', '1024', '--height', '1024');
  g('resize', `${T}/b.glb`, `${T}/c.glb`, '--width', '512', '--height', '512', '--pattern', '*{normal,rm,emissive}*');
  g('webp', `${T}/c.glb`, `${T}/d.glb`, '--quality', '82');
  g('meshopt', `${T}/d.glb`, dst, '--level', 'high');
  fs.rmSync(T, { recursive: true, force: true });
  console.log(f, (fs.statSync(src).size / 1e6).toFixed(2) + 'MB →', (fs.statSync(dst).size / 1e6).toFixed(2) + 'MB');
}
