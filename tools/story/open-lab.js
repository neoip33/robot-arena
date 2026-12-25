/* 이야기 장면 찍기: 시험장 둘러보기(전투는 멈추고 비·불·연기만 움직임)를 손으로 넘기는 시계로 열어 둠. record.js가 씀 */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.wasm': 'application/wasm', '.jpg': 'image/jpeg' };
/** patch = [[파일 이름 끝, 찾을 글, 바꿀 글], …]: 찍는 동안만 바꿔 읽는 값(게임 파일은 그대로). 찾을 글이 없으면 멈춤 */
module.exports = async function open({ url, patch = [], size = [1280, 720] }) {
  const sv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let d = fs.readFileSync(f); for (const [end, a, b] of patch) if (f.endsWith(end)) { const s = d.toString(); if (!s.includes(a)) { console.error('바꿀 글이 없음:', end, a); process.exit(1); } d = Buffer.from(s.split(a).join(b)); }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
  await new Promise(ok => sv.listen(0, ok));
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), pg = await (await br.newContext({ viewport: { width: size[0], height: size[1] } })).newPage();
  pg.on('console', m => m.type() === 'error' && !/404|ERR_/.test(m.text()) && console.error('오류', m.text().slice(0, 400))); pg.on('pageerror', e => console.error('오류', e.message)); await pg.route(/fonts\.g/, r => r.abort());
  await pg.addInitScript(() => { localStorage.setItem('robotArena.q3', JSON.stringify({ lv: 0, top: 0, pick: 1 }));
    const now = performance.now.bind(performance), raf = window.requestAnimationFrame.bind(window), V = window.__vc = { on: false, t: 0, q: [], step(ms) { V.t += ms; const q = V.q; V.q = []; for (const f of q) f(V.t); }, start() { V.t = now(); V.on = true; } };
    performance.now = () => V.on ? V.t : now(); window.requestAnimationFrame = f => V.on ? V.q.push(f) : raf(t => V.on ? V.q.push(f) : f(t)); });
  await pg.goto(`http://localhost:${sv.address().port}/prototype/${url}`);
  return { pg, close: async () => { await br.close(); sv.close(); } };
};
