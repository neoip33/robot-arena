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
      black(Math.max(1 - seg(t, 0, .7), seg(t, 4.6, 5.2))); } } };
  window.EXSTEP = (n, t, dt) => { g.globalAlpha = 1; EXTRA[n].draw(t, dt); return cv.toDataURL('image/jpeg', .93); };
})();
