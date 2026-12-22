// 체험판 사이 장면(제목·서울 엔딩·다음 상대 정찰) 배경 그림 굽기. 맵을 바꾸면 다시 실행.
// 사용: NODE_PATH=$(npm root -g) node tools/scenes/bake-bg.js [2]  → prototype/scenes/*.jpg, 2를 붙이면 체험판 2탄(200×120m)용 prototype/scenes/v2/*.jpg
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), V2 = process.argv[2] === '2', OUT = path.join(ROOT, 'prototype/scenes', V2 ? 'v2' : '');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  fs.mkdirSync(OUT, { recursive: true });
  await Promise.all([['end-before', 'end', 'boss'], ['end-after', 'end', 'liberated'], ['scout', 'scout', 'occupied'], ['title', 'title', 'occupied']].map(async ([n, shot, st]) => {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => { console.error(n, e.message); process.exitCode = 1; });
    await p.goto(`http://localhost:${sv.address().port}/tools/scenes/bg.html?shot=${shot}&state=${st}${V2 ? '&v=2' : ''}`); await p.waitForFunction(() => document.title === 'done', null, { timeout: 120000 });
    await p.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 80 }); console.log(n, fs.statSync(path.join(OUT, n + '.jpg')).size);
  }));
  await b.close(); sv.close();
})();
