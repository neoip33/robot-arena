/* 격납고(로비)와 부산 항구에서 찍는 장면. 두 화면은 시험장과 달리 저마다 그리는 법이 있어 따로 둠(브라우저 안에서 돎) */
(() => {
  const cl = u => Math.max(0, Math.min(1, u)), seg = (t, a, b) => cl((t - a) / (b - a)), ease = u => u * u * (3 - 2 * u), mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
  const cv = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 }), g = cv.getContext('2d'); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const black = k => { if (k > 0) { g.fillStyle = `rgba(5,8,13,${k})`; g.fillRect(0, 0, 1280, 720); } };
  const glow = (x, y, rx, ry, a, c) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.3, `rgba(${c},${a * .4})`); q.addColorStop(1, `rgba(${c},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
  let sparks = [];
  const lobby = (t, dt, p, l, fov, wide) => { const L = window.__lobby; L.step(dt); const c = L.cam; c.clearViewOffset(); c.fov = fov; c.position.set(...p); c.lookAt(...l); c.updateProjectionMatrix(); L.draw(); g.globalCompositeOperation = 'source-over'; g.drawImage(L.ren.domElement, 0, 0, 1280, 720); };
  /* 용접 불꽃: 어두운 격납고에서 불빛이 튈 때만 기체가 드러남 */
  const weld = (t, dt, x, y, on) => { const f = on ? .55 + .45 * Math.sin(t * 91) * Math.sin(t * 37) : 0; g.globalCompositeOperation = 'multiply'; const d = Math.round(255 * (.6 + .4 * f)); g.fillStyle = `rgb(${d * .86 | 0},${d * .93 | 0},${d})`; g.fillRect(0, 0, 1280, 720); glow(x, y, 520, 420, .55 * f, '120,170,255'); glow(x, y, 110, 110, f, '235,245,255');
    if (on) for (let i = 0; i < 14; i++) sparks.push({ x, y, vx: (rnd() - .5) * 900, vy: -rnd() * 620, t: .35 + rnd() * .5 });
    g.globalCompositeOperation = 'lighter'; g.lineWidth = 3; sparks = sparks.filter(s => { s.t -= dt; s.vy += 1300 * dt; const x0 = s.x, y0 = s.y; s.x += s.vx * dt; s.y += s.vy * dt; g.strokeStyle = `rgba(255,${190 + rnd() * 50 | 0},120,${cl(s.t * 3)})`; g.beginPath(); g.moveTo(x0, y0); g.lineTo(s.x, s.y); g.stroke(); return s.t > 0; }); g.globalCompositeOperation = 'source-over'; };
  window.EXTRA = {
    o4: { page: 'lobby', len: 4.2, still: 1.3, draw(t, dt) { const u = t / 4.2; lobby(t, dt, mix([1.6, .5, 3.4], [1.25, .7, 3.1], u), mix([0, 1.5, 0], [0, 1.75, 0], u), 30); weld(t, dt, 560 + 30 * u, 390, (t > .4 && t < 1.7) || (t > 2.1 && t < 3.5)); black(Math.max(1 - seg(t, 0, .3), seg(t, 3.95, 4.2))); } },
    o5: { page: 'lobby', len: 4.6, still: 3.8, draw(t, dt) { const u = ease(cl(t / 4.4)); lobby(t, dt, mix([-1.6, 1.1, 5.6], [0, 1.55, 8.05], u), mix([0, 1.9, 0], [0, 1.6, 0], u), 39); g.globalCompositeOperation = 'multiply'; const on = [.5, .95, 1.4].filter(a => t > a).length / 3, d = Math.round(255 * (.45 + .55 * on)); g.fillStyle = `rgb(${d},${d},${d})`; g.fillRect(0, 0, 1280, 720); g.globalCompositeOperation = 'source-over'; black(Math.max(1 - seg(t, 0, .25), seg(t, 4.3, 4.6))); } },
    /* 부산: 물속에서 한 줄로 이어진 작업등이 항구를 지나감(이무기 암시) */
    e4: { page: 'busan', len: 5.2, still: 2.7, draw(t, dt) {
      const u = t / 5.2; view(mix([40, 3, 20], [36, 3.4, 19], u), [-60, 14, -10], 45); P.m.tick(dt); P.R.render(P.S, P.cam); g.globalCompositeOperation = 'source-over'; g.drawImage(P.R.domElement, 0, 0, 1280, 720);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(62,80,124)'; g.fillRect(0, 0, 1280, 720);
      for (let i = 0; i < 15; i++) { const s = seg(t, .9 + i * .1, 1.5 + i * .1) * (1 - seg(t, 4.1 + i * .02, 4.7 + i * .02)), a = t * 1.1 - i * .42, x = 14 - t * 6 + i * 1.7, q = proj([x, 0, 24 - (14 - x) * .12 + Math.sin(a) * 3]); if (q[2] < 1) { const r = 1500 / Math.max(6, Math.hypot(40 - x, 6)); glow(q[0] * 1280, q[1] * 720, r * (1.25 - i * .035), r * .3, s * (i ? .5 : .85), '255,140,40'); if (!i) glow(q[0] * 1280, q[1] * 720, r * 2.4, r * .6, s * .3, '255,90,30'); } }
      black(Math.max(1 - seg(t, 0, .7), seg(t, 4.6, 5.2))); } },
    /* 이무기 예고(2026-12-27, 정식판 다음 도시의 보스): 항구 바다에서 솟아올라 눈에 불이 켜지고, 쏘는 순간 끝남 */
    e5: { page: 'busan', len: 5.6, still: 4.9, draw(t, dt) {
      const b = P.boss, D = b.userData, up = ease(seg(t, .8, 3.5)), lit = seg(t, 3.55, 3.7) * (t < 3.85 && t > 3.75 ? .35 : 1), u = t / 5.6, X = 10, Z = 25; b.visible = D.halo.visible = true; b.position.set(X, -18 + 15.6 * up, Z); b.rotation.set(0, 1.3 + .12 * ease(seg(t, 3.9, 4.9)), Math.sin(t * 1.3) * .01); D['weapon-r'].rotation.x = .16 * (1 - ease(seg(t, 3.9, 4.8)));
      D.halo.position.set(X - 9, 5.5, Z); D.halo.material.opacity = .16 * up + .62 * lit; if (window.__sc !== 'e5') { window.__sc = 'e5'; sparks = []; }
      const kick = t > 5.1 ? (rnd() - .5) * .5 : 0; view(mix([30, .9, 27], [25.5, .4, 27.6], u).map((v, i) => i ? v + kick : v), mix([X, 1.6, Z + 1], [X, 4.1, Z + .4], ease(seg(t, .8, 3.6))), 42); P.m.tick(dt); P.R.render(P.S, P.cam); g.globalCompositeOperation = 'source-over'; g.drawImage(P.R.domElement, 0, 0, 1280, 720);
      g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(74,94,138)'; g.fillRect(0, 0, 1280, 720); g.globalCompositeOperation = 'source-over';
      /* 물보라와 떨어지는 물 */
      const rise = seg(t, .8, 1.2) * (1 - seg(t, 3.1, 3.9)), w = proj([X + 3, -1.6, Z]), sx = w[0] * 1280, sy = w[1] * 720;
      for (let i = 0; i < 110 * rise; i++) { const a = rnd() * 2 - 1, drip = rnd() < .4; sparks.push(drip ? { x: sx + a * 200, y: sy - rnd() * 430 * up, vx: 0, vy: 60, t: .7, r: .7 + rnd() * .7 } : { x: sx + a * 230, y: sy + 6 + rnd() * 14, vx: a * 210, vy: -60 - rnd() * rnd() * 560 * (1.15 - Math.abs(a)), t: .5 + rnd() * .6, r: .8 + rnd() * rnd() * 2.6 }); }
      sparks = sparks.filter(s => { s.t -= dt; s.vy += 620 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > sy + 30) return false; g.fillStyle = `rgba(170,205,225,${cl(s.t * 1.6) * .42})`; g.beginPath(); g.ellipse(s.x, s.y, s.r, s.r * (1 + Math.abs(s.vy) / 110), 0, 0, 7); g.fill(); return s.t > 0; });
      glow(sx, sy + 4, 560, 54, .34 * rise + .1 * up, '150,200,225'); glow(sx, sy - 40, 380, 150, .16 * rise, '150,190,215');
      /* 눈과 포구에 불이 들어옴 → 포구가 이쪽을 보고 번쩍 */
      const mz = D['weapon-r'].localToWorld(new THREE.Vector3(...D.muzzle)), q = proj([mz.x, mz.y, mz.z]), hd = D.head.localToWorld(new THREE.Vector3(0, .25, .5)), e = proj([hd.x, hd.y, hd.z]), ch = ease(seg(t, 4.1, 5.1));
      glow(e[0] * 1280, e[1] * 720, 190, 70, lit * .75, '60,225,240'); glow(q[0] * 1280, q[1] * 720, 60 + 260 * ch, 50 + 170 * ch, lit * .35 + ch * .6, '110,235,250');
      const fl = seg(t, 5.1, 5.2) * (1 - seg(t, 5.22, 5.36)); if (fl) { g.fillStyle = `rgba(225,250,255,${fl * .85})`; g.fillRect(0, 0, 1280, 720); }
      black(Math.max(1 - seg(t, .1, .9), seg(t, 5.24, 5.4))); } } };
  window.EXSTEP = (n, t, dt) => { g.globalAlpha = 1; EXTRA[n].draw(t, dt); return cv.toDataURL('image/jpeg', .93); };
})();
