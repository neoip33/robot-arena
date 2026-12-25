// 3탄(?slice=3) 정찰 화면 배경 굽기: 세 판의 실제 전장을 시험장으로 열어 기체만 숨기고 찍음. 전장이나 날씨를 바꾸면 다시 실행.
// 사용: NODE_PATH=$(npm root -g) node tools/scenes/bake-stages.js [판1 판2 판3 부산1 …]  → prototype/scenes/v3/scout-1.jpg ~ scout-3.jpg, scout-b1.jpg ~ scout-b10.jpg
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), OUT = path.join(ROOT, 'prototype/scenes/v3');
// [전장 이름, 기체 셋이 설 자리(전장 좌표 m), 카메라가 보는 방향(x, z)]. 카메라 거리·높이·화각은 slice-scenes.js SHOT.scout3과 같아야 기체가 바닥에 맞게 섬
const SHOTS = { 판1: ['판1/a/낮/골목', [0, 10], [0, -1]], 판2: ['판2/a/노을/물길', [16.5, 14], [0, -1]], 판3: ['판3/a/밤비/빈터', [-2, 10], [0, -1]],
  // 부산 열 곳(prototype/busan-trial.js와 같은 순서). 파일 이름은 scout-b1.jpg ~ scout-b10.jpg
  부산1: ['판3/a/아침/광안리', [-8, 4], [0, -1]], 부산2: ['판3/a/낮/해운대', [0, 18], [0, -1]], 부산3: ['판3/a/밤/영화의전당', [-14, -2], [0, -1]], 부산4: ['판3/a/아침/초량', [-1, -6], [-.6, -.8]], 부산5: ['판3/a/노을/감만', [6, 0], [0, -1]],
  부산6: ['판3/a/낮/감천', [-6, 2], [0, -1]], 부산7: ['판3/a/노을/영도대교', [-20, 0], [0, -1]], 부산8: ['판3/a/밤/광복로', [14, 6], [0, -1]], 부산9: ['판3/a/아침/흰여울', [-26, 0], [0, -1]], 부산10: ['판3/a/밤/마린시티', [-34, -10], [0, -1]] };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.wasm': 'application/wasm', '.svg': 'image/svg+xml' };
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(ok => sv.listen(0, ok));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), want = process.argv.slice(2);
  await Promise.all(Object.entries(SHOTS).filter(([k]) => !want.length || want.includes(k)).map(async ([k, [variant, at, dir]]) => {
    const p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); p.on('pageerror', e => { console.error(k, e.message); process.exitCode = 1; });
    await p.addInitScript(() => localStorage.setItem('robotArena.q3', JSON.stringify({ lv: 0, top: 0, pick: 1 })));
    await p.goto(`http://localhost:${sv.address().port}/prototype/assembly-3d.html?slice=3&lab=1&flow=0&coach=0&notitle=1&variant=${encodeURIComponent(variant)}`);
    await p.waitForFunction(() => window.LAB && LAB.ready && LAB.stepN > 5, null, { timeout: 240000 });
    const u = await p.evaluate(async ([[x, z], [dx, dz]]) => {
      const b = RA.B3, k = b.map.root.scale.x, c = b.cam; LAB.paused = true; b.hold = true; await new Promise(r => setTimeout(r, 100));
      for (const o of b.scene.children) if (!o.isLight && o !== b.map.root && !(o.geometry && o.geometry.isInstancedBufferGeometry) && o.renderOrder !== .95) o.visible = false;   // 기체·탄·연기는 빼고 맵과 비, 젖은 바닥만
      for (const id in b.map.covers) { const d = b.map.covers[id].def, X = d.pos[0] - x, Z = d.pos[2] - z, l = X * dx + Z * dz, w = Math.abs(X * dz - Z * dx); if (d.type !== 'shop' && l > -30 && l < 26 && w < 13) { for (const q of b.map.batches || []) q.drop(id); b.map.covers[id].group.visible = false; } }   // 기체가 설 자리의 엄폐물은 치움
      c.position.set((x - dx * 32) * k, 5 * k, (z - dz * 32) * k); c.fov = 30; c.aspect = 16 / 9; c.updateProjectionMatrix(); c.lookAt(x * k, 2.8 * k, z * k); c.updateMatrixWorld();
      b.map.setBlock({ x: 0, y: 999, z: 999 }, [], 9); b.scene.updateMatrixWorld(); WET3.mirror(b); if (b.useComp && b.comp) b.comp.render(0); else b.ren.render(b.scene, c);
      return b.ren.domElement.toDataURL('image/jpeg', .82); }, [at, dir]);
    const f = path.join(OUT, `scout-${k.startsWith('부산') ? 'b' + k.slice(2) : k.slice(1)}.jpg`); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(k, fs.statSync(f).size);
  }));
  await b.close(); sv.close();
})();
