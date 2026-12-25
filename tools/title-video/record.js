/* 제목 배경 영상 찍기(3탄): 게임의 실시간 예고편(prototype/title-reel.js)을 시계를 한 장씩 넘기며 찍어 mp4로 묶음.
   부품 겉모습이나 기본 팀이 바뀌면 다시 찍어 prototype/scenes/v3/title.mp4·title.jpg를 바꿀 것. 그래픽카드가 없어도 됨(느릴 뿐, 4코어에서 약 10분)
     node tools/title-video/record.js 장면번호[,장면번호] 폴더   → 폴더/<번호>-0001.jpg …  (0 착지 1 포격 2 붕괴(상가가 있는 전장만) 3 달리기 4 붉은 눈 5 보스). 여러 개를 나눠 동시에 돌려도 됨
     node tools/title-video/record.js pack 폴더                 → 장면 순서대로 묶어 prototype/scenes/v3/ 에 저장(ffmpeg 필요). 용량은 CRF 환경 변수로(기본 31, 5MB 안팎)
     node tools/title-video/record.js 0 폴더 1600x900 28,34     → 그림 한 장용: 그 크기로 착지 장면의 28·34번째 장만. 2탄 v2/title.jpg는 1600x900, 폰 세로 v2/title-m.jpg는 780x1520.
                                                                  3탄 v3/title.jpg는 영상에서 고른 한 장(300KB 이하) */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), FPS = 30, [what, dir, size, pick] = process.argv.slice(2), [W, H] = (size || '1280x720').split('x').map(Number), PICK = pick && pick.split(',').map(Number);
if (!what || !dir) { console.error('쓰기: record.js <장면번호|pack> <폴더>'); process.exit(1); }
if (what === 'pack') {
  const files = fs.readdirSync(dir).filter(f => /^\d-\d{4}\.jpg$/.test(f)).sort(), list = path.join(dir, 'list.txt'), OUT = path.join(ROOT, 'prototype', 'scenes', 'v3'); fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(list, files.map(f => `file '${path.resolve(dir, f)}'\nduration ${1 / FPS}`).join('\n') + '\n');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-r', String(FPS), '-c:v', 'libx264', '-preset', 'veryslow', '-crf', String(process.env.CRF || 31), '-aq-mode', '3', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '60', '-movflags', '+faststart', '-an', path.join(OUT, 'title.mp4')], { stdio: 'inherit' });
  console.log(files.length + '장, ' + (fs.statSync(path.join(OUT, 'title.mp4')).size / 1e6).toFixed(1) + 'MB'); process.exit(0); }

const { chromium } = require('playwright'), MT = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg' };
fs.mkdirSync(dir, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await br.newPage({ viewport: { width: W, height: H } });
  try {
    pg.on('pageerror', e => console.error('오류', e.message)); await pg.route(/fonts\.g/, r => r.abort());
    // 게임 시계를 손으로 넘김: 준비될 때까지는 보통 시계, 그 뒤에는 __vc.step(ms)만큼만 흐름
    await pg.addInitScript(() => { localStorage.setItem('robotArena.q3', JSON.stringify({ lv: 0, top: 0, pick: 1 }));
      const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), V = window.__vc = { on: false, t: 0, q: [], step(ms) { V.t += ms; const q = V.q; V.q = []; for (const f of q) f(V.t); }, start() { V.t = now(); V.on = true; } };
      performance.now = () => V.on ? V.t : now();
      window.requestAnimationFrame = f => V.on ? V.q.push(f) : raf(t => V.on ? V.q.push(f) : f(t)); });
    await pg.goto(`http://127.0.0.1:${srv.address().port}/prototype/assembly-3d.html?slice=3&rec=1&reel=1&heat=1`);
    await pg.waitForFunction(() => window.REEL3 && REEL3.on && REEL3.state().scene, null, { timeout: 240000, polling: 500 });
    await pg.evaluate(() => __vc.start()); await pg.waitForTimeout(300);
    // 착지(0번)부터 찍지 않으면 착지가 스스로 끝날 때까지 넘김: 도중에 건너뛰면 그 장면의 흐림과 어둠이 다음 장면에 남음
    if (!/^0/.test(what)) await pg.evaluate(async () => { for (let i = 0; i < 90 && REEL3.state().scene === 'land'; i++) { __vc.step(80); await new Promise(r => setTimeout(r)); } });
    for (const s of what.split(',').map(Number)) {
      const name = await pg.evaluate(s => { REEL3.jump(s); return REEL3.state().scene; }, s); let n = 0;
      for (; n < 400; n++) {
        const d = await pg.evaluate(([W, H, ms]) => { __vc.step(ms); const c = document.getElementById('b3cv'), o = window.__cp || (window.__cp = Object.assign(document.createElement('canvas'), { width: W, height: H })), x = o.getContext('2d'), F = document.getElementById('reelF'); x.globalAlpha = 1; x.drawImage(c, 0, 0, W, H); x.globalAlpha = +F.style.opacity || 0; x.fillStyle = '#05080f'; x.fillRect(0, 0, W, H); return [REEL3.state().scene, o.toDataURL('image/jpeg', .93).split(',')[1]]; }, [W, H, 1000 / FPS]);
        if (d[0] !== name) break; if (PICK && !PICK.includes(n + 1)) { if (n + 1 >= Math.max(...PICK)) break; continue; }
        fs.writeFileSync(path.join(dir, `${s}-${String(n + 1).padStart(4, '0')}.jpg`), Buffer.from(d[1], 'base64')); }
      console.log(name, n + '장'); }
  } finally { await br.close(); srv.close(); } });
