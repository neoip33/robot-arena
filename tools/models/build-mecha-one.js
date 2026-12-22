// 로봇 한 대 데모(mecha-one) 기체 GLB를 두 벌로 만든다: 먼저 보일 가벼운 판(-lo, 그림 512px)과 뒤에서 바꿔 낄 원래 해상도 판.
//   node tools/models/build-mecha-one.js <원본 GLB 폴더(mA-body.glb 등, 그림 JPEG)>
// 결과: prototype/mecha-one/assets/mA-<부위>.glb(원래 해상도, webp 88) + mA-<부위>-lo.glb(512px, webp 80)
// 2026-12-22: 원본 JPEG 4개 5.7MB → 원래 해상도 webp 약 3.0MB + 가벼운 판 약 1.3MB(첫 화면은 이것만 받음)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
const SRC = process.argv[2]; if (!SRC) { console.error('원본 폴더를 주세요'); process.exit(1); }
const OUT = path.join(__dirname, '..', '..', 'prototype', 'mecha-one', 'assets');
const g = (...a) => execFileSync('npx', ['-y', '@gltf-transform/cli@4', ...a], { stdio: 'ignore' });
for (const f of ['body', 'legs', 'gun', 'head']) {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), 'm1-')), src = path.join(SRC, `mA-${f}.glb`);
  g('webp', src, `${T}/hi.glb`, '--quality', '88');
  g('resize', src, `${T}/a.glb`, '--width', '512', '--height', '512');
  g('webp', `${T}/a.glb`, `${T}/lo.glb`, '--quality', '80');
  fs.copyFileSync(`${T}/hi.glb`, path.join(OUT, `mA-${f}.glb`)); fs.copyFileSync(`${T}/lo.glb`, path.join(OUT, `mA-${f}-lo.glb`));
  fs.rmSync(T, { recursive: true, force: true }); process.stdout.write('.');
}
console.log('\n완료:', OUT);
