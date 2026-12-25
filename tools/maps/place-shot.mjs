// 시험장 전장을 같은 카메라 자리에서 찍고(둘러보기), 그리기 횟수와 오류를 적음. 전장을 고칠 때 눈으로 보는 용도
//   node tools/maps/place-shot.mjs <주소 값(eulji·station …)> <나올 폴더> [자리,자리…] [--w=1280] [--fight]
//   자리: all(전체), north(남쪽에서 북쪽), east, west, back(북쪽에서 남쪽), ruler(기체 넷과 소품을 가까이), up(올려다봄), cam(전투 카메라).  직접: x:y:z:거리:돌림:높이각  (m, 라디안)
//   --fight  둘러보기 대신 자동 전투를 끝까지 돌려 끝나는지 봄(중간 장면 셋 저장)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url'; import { execSync } from 'node:child_process';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), A = process.argv.slice(2), flag = k => { const a = A.find(v => v.startsWith('--' + k)); return a ? a.split('=')[1] ?? true : null; }, [slug, out, list = 'all,north,ruler,up,cam'] = A.filter(a => !a.startsWith('--'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' }); r.end(e ? '' : b); }); }).listen(0);
await new Promise(r => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const W = +(flag('w') || 1280), b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: Math.round(W * 9 / 16) } }), errs = [];
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
const fight = flag('fight'), t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + '초';
await p.goto(`http://localhost:${srv.address().port}/prototype/lab.html?map=${encodeURIComponent(slug)}${fight ? '' : '&look=1'}`);
const ok = await p.waitForFunction(() => window.LAB && LAB.ready && RA.B3, null, { timeout: 240000 }).then(() => 1, () => 0); console.log(ok ? '열림' : '안 열림', sec());
const snap = async n => { const f = path.join(out, `${slug}-${n}.jpg`); await p.screenshot({ path: f, type: 'jpeg', quality: 88, timeout: 120000 }); console.log(f, sec()); };
if (ok && fight) {
  await p.evaluate(() => { LAB.rate = 4; }); for (let i = 1; i <= 3; i++) { await p.waitForFunction(n => LAB.stepN > n || RA.B3.S.over, [60, 200, 420][i - 1], { timeout: 300000 }).catch(() => {}); await snap('fight' + i); }
  const end = await p.waitForFunction(() => RA.B3.S.over || RA.B3.S.A.dead || RA.B3.S.B.dead, null, { timeout: 560000 }).then(() => 1, () => 0); console.log(end ? '한 판 끝남' : '안 끝남', await p.evaluate(() => JSON.stringify({ step: LAB.stepN, t: RA.B3.S.time })), sec());
} else if (ok) {
  await p.waitForFunction(() => LAB.look.placed.size >= 4, null, { timeout: 120000 }).catch(() => errs.push('기체 넷이 안 섬'));
  await p.addStyleTag({ content: '#lookBar,#lookTop,#labTag,#labLoad,#labMsg{display:none!important}' });
  const V = { all: 'all', cam: null, north: [0, 6, 0, 78, 0, .16], east: [0, 6, 0, 78, -1.57, .16], west: [0, 6, 0, 78, 1.57, .16], back: [0, 6, 0, 78, 3.14, .16], up: [0, 22, -20, 62, 0, -.1] };
  for (const s of list.split(',')) {
    let v = s in V ? V[s] : s === 'ruler' ? 'ruler' : s.split(':').map(Number);
    await p.evaluate(v => { const k = RA.SC3, L = LAB.look; if (v === 'ruler') { const P = [...L.placed.values()].map(p => p.R.mirror.position); v = [P.reduce((a, q) => a + q.x, 0) / P.length / k, 4.5, P.reduce((a, q) => a + q.z, 0) / P.length / k, 46, 0, .1]; } L.view = Array.isArray(v) ? { x: v[0] * k, y: v[1] * k, z: v[2] * k, d: v[3] * k, az: v[4], el: v[5] } : v; window.__n = 0; const f = () => { window.__n++; requestAnimationFrame(f); }; if (!window.__c) { window.__c = 1; f(); } }, v);
    await p.waitForFunction(() => window.__n > 4, null, { timeout: 120000 }).catch(() => {}); await snap(s.replace(/[:.]/g, '_'));
    console.log(' ', await p.evaluate(() => { const i = RA.B3.ren.info.render; return `그리기 ${i.calls}, 삼각형 ${(i.triangles / 1e4).toFixed(1)}만`; }));
  }
}
console.log(errs.length ? '오류 ' + errs.length + '\n' + [...new Set(errs)].slice(0, 12).join('\n') : '오류 없음'); await b.close(); srv.close();
