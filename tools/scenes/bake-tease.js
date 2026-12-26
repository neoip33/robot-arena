// 결과 화면의 "정식판에서 획득" 부품 사진 굽기(prototype/tease.js). 부품 모델이 바뀌면 다시 실행.
// 사용: NODE_PATH=$(npm root -g) node tools/scenes/bake-tease.js  → prototype/scenes/v3/tease/*.webp (480×320, 바탕 투명)
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'prototype/scenes/v3/tease'), MIME = { '.html': 'text/html', '.js': 'text/javascript' };
/** [사진 이름 = 모델 이름, 보는 방향(도, 0 = 앞에서), 내려다보는 각(도), 기울임(도)] */
const SHOTS = [['gun-singijeon', 58, 16, 8], ['legs-bulgom', 38, 18, 0], ['melee-halberd-cheongryong', 80, 8, 28], ['legs-chukji', 34, 10, 0], ['gun-gumiho', 58, 16, 8], ['melee-sword-excalibur', 80, 8, 28]];
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 960, height: 640 } }); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await p.goto(`http://localhost:${sv.address().port}/tools/scenes/tease.html`); await p.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 }); fs.mkdirSync(OUT, { recursive: true });
  for (const [n, y, t, r] of SHOTS) { const u = await p.evaluate(a => shoot(...a), [n + '-toon.glb', y * Math.PI / 180, t * Math.PI / 180, r * Math.PI / 180]), f = path.join(OUT, n + '.webp'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(n, fs.statSync(f).size); }
  await b.close(); sv.close();
})();
