/* 이야기 장면의 그림 목록(브라우저 안에서 돎). 자리는 전장 m(가운데가 0, x 동쪽, z 남쪽), 시간은 초.
   on = 어느 전장(patches.js), len = 길이, at(t) = 카메라 { p 자리, l 보는 곳, fov }
   mechs = 세워 둘 기체 [열쇠, x, z, 보는 방향(라디안, 0 동쪽 · π/2 남쪽), 눈 밝기], tick = 자세 전, after = 자세 뒤, light = 빛 세기, world = 전장, over = 다 그린 뒤 덧칠 */
(() => {
  const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), cl = u => Math.max(0, Math.min(1, u)), ease = u => { u = cl(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => cl((t - a) / (b - a)), S = window.SHOTS = {}, Q = Math.PI / 2;
  const go = (len, a, b, fov, e = u => u) => t => ({ p: mix(a[0], b[0], e(t / len)), l: mix(a[1], b[1], e(t / len)), fov });
  const black = (g, k, c = '5,8,13') => { if (k <= 0) return; g.fillStyle = `rgba(${c},${k})`; g.fillRect(0, 0, 1280, 720); };
  const glow = (g, x, y, r, a, c = '255,60,30') => { if (a <= 0) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,225,200,${a})`); q.addColorStop(.12, `rgba(${c},${a * .9})`); q.addColorStop(.4, `rgba(${c},${a * .25})`); q.addColorStop(1, `rgba(${c},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; };
  const flash = (t, ...at) => at.reduce((a, s) => Math.max(a, t >= s ? Math.exp(-(t - s) * 9) : 0), 0);
  /* 보스 눈 자리: 머리 뼈대의 자리를 읽음 */
  const eyes = (g, M, a, r) => { const V = RA.B3.cam.position.constructor, h = M.boss.R.hd.getWorldPosition(new V()), k = RA.SC3; const [x, y] = STAGE.at(h.x / k, h.y / k + .5, h.z / k); for (const s of [-1, 1]) glow(g, x + s * r * .34, y, r, a); };
  const walk = (m, v, dt) => { m.S.moving = true; m.S.x += Math.cos(m.S.hL) * v * dt; m.S.y += Math.sin(m.S.hL) * v * dt; m.S.vx = Math.cos(m.S.hL) * v; m.S.vy = Math.sin(m.S.hL) * v; };

  /* ── 시작 ── */
  S.o1 = { on: '불켜짐', len: 9, still: 3, at: go(9, [[8, 9, 78], [16, 26, -80]], [[6, 8, 56], [15, 30, -80]], 50), world: (t, b) => { windows(b, 1 - seg(t, 4.6, 7.4)); b.map.groups.signs.visible = t < 7.1; },
    light: t => 1 - .75 * seg(t, 5, 7.6), over: (g, t) => black(g, Math.max(1 - seg(t, 0, .9), seg(t, 8.2, 8.9))) };
  S.o2 = { on: '을지로', len: 4.6, still: 3.4, mechs: [['bi', 0, -4, Q], ['quad', -6, -20, Q]], tick: (t, M, dt) => { walk(M.bi, 5, dt); walk(M.quad, 4.4, dt); }, at: go(4.6, [[-7, 1.3, 32], [0, 5.6, -6]], [[-6, 1.3, 30], [0, 6.2, -6]], 46),
    over: (g, t) => black(g, Math.max(1 - seg(t, 0, .35), seg(t, 4.35, 4.6))) };
  S.o3 = { on: '밤', len: 4.6, still: 1.8, mechs: [['boss', 4, -26, Q]], after: (t, M) => ink(M.boss, .05 + .8 * flash(t, 2.5, 2.78)), light: t => .1 + 2.4 * flash(t, 2.5, 2.78), at: go(4.6, [[-3, 1.5, 12], [3.4, 8.6, -26]], [[-2.4, 1.4, 7], [3.6, 9.4, -26]], 40),
    over: (g, t, M) => { eyes(g, M, seg(t, 1.1, 1.25) * (t < 1.4 && Math.sin(t * 70) > 0 ? .3 : 1), 46); black(g, .14 * flash(t, 2.5, 2.78), '200,215,240'); black(g, Math.max(1 - seg(t, 0, .4), seg(t, 4.2, 4.6))); } };

  /* ── 을지로 → 청계천 ── 끝 그림은 정찰 보고 배경(scenes/v3/scout-2.jpg)과 같은 자리 */
  S.a1 = { on: '을지로', len: 2.7, still: 1.6, at: go(2.7, [[4, 9, 50], [1, 6, -30]], [[4, 21, 58], [1, 8, -40]], 44), over: (g, t) => black(g, Math.max(1 - seg(t, 0, .4), seg(t, 2.4, 2.7))) };
  S.a2 = { on: '청계천', len: 3.6, still: 3.5, at: go(3.6, [[-8, 27, 74], [8, 10, -30]], [[16.5, 5, 46], [16.5, 2.8, 14]], 30, u => 1 - (1 - cl(u * 1.06)) ** 3), over: (g, t) => black(g, 1 - seg(t, 0, .35)) };
  /* ── 청계천 → 서울역 ── 끝 그림은 scout-3.jpg와 같은 자리 */
  S.b1 = { on: '청계천', len: 2.4, still: .6, at: go(2.4, [[16, 3, 34], [14, 9, -60]], [[16, 3, 28], [14, 9, -60]], 40), light: t => 1 - .85 * seg(t, .3, 2.1), over: (g, t) => { const k = seg(t, .3, 2.1); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${255 - 200 * k},${255 - 215 * k},${255 - 180 * k})`; g.fillRect(0, 0, 1280, 720); g.globalCompositeOperation = 'source-over'; black(g, Math.max(1 - seg(t, 0, .3), seg(t, 2, 2.4))); } };
  S.b2 = { on: '밤', len: 4.8, still: 4.7, mechs: [['boss', 1, -62, Q]], after: (t, M) => { ink(M.boss, .04); if (t > 3.1) M.boss.R.mirror.visible = M.boss.R.shadow.visible = false; }, light: t => .16 + .84 * seg(t, 3.3, 4.3) + 1.6 * flash(t, 2.9),
    at: go(4.8, [[-1, 2, 30], [0, 9, -40]], [[-2, 5, 42], [-2, 2.8, 10]], 30, u => ease((u - .55) / .45)),
    over: (g, t, M) => { eyes(g, M, t > 3.05 ? 0 : seg(t, 1, 1.12) * (Math.sin(t * 60) > .2 || t > 1.4 ? 1 : .2), 26); black(g, .14 * flash(t, 2.9), '200,215,240'); black(g, 1 - seg(t, .1, .8)); } };

  /* ── 엔딩 ── */
  /* 주저앉아 앞으로 숙인 모습: 다리는 물 아래로 가려짐 */
  const slump = M => { const m = M.boss; m.y0 = m.y0 ?? m.R.mirror.position.y; m.R.mirror.position.y = m.y0 - 3.1 * RA.SC3; m.R.mirror.rotation.x = .42; };
  S.e1 = { on: '밤', len: 5, still: 2.2, mechs: [['boss', 4, 4, Q + .5]], after: (t, M) => { slump(M); ink(M.boss, .16); }, light: () => .4, at: go(5, [[-3, 1.4, 21], [3, 5.6, 6]], [[-1.6, 1.8, 18], [3, 5.9, 6]], 34),
    over: (g, t, M) => { const a = t > 3.3 ? 0 : t > 2.9 ? .15 : (.55 + .3 * Math.sin(t * 5)) * (Math.sin(t * 43) > -.7 ? 1 : .1); eyes(g, M, a, 60); black(g, Math.max(1 - seg(t, 0, .5), seg(t, 4.2, 5))); } };
  S.e2 = { on: '새벽', len: 8.5, still: 6.5, mechs: [['boss', 4, 4, Q + .5, 0]], after: (t, M) => { slump(M); ink(M.boss, .22); }, world: (t, b) => { windows(b, seg(t, .8, 5.5)); b.map.groups.signs.visible = t > 2.6; }, light: t => .35 + .65 * seg(t, 0, 4),
    at: go(8.5, [[-6, 2, 27], [4, 9, -10]], [[-12, 30, 64], [4, 26, -60]], 46, ease), over: (g, t) => black(g, 1 - seg(t, 0, 2.2)) };
  /* 체험판 끝 화면의 바탕(정지 그림). 카메라는 slice-scenes.js SHOT.end와 같은 각도라 내 팀을 그 위에 바로 얹음 */
  S.bg = { on: '새벽', len: 1, mechs: [['boss', 5, -14, Q + .5, 0]], after: (t, M) => { slump(M); ink(M.boss, .22); }, world: (t, b) => windows(b, 1), at: () => ({ p: [-2.6, 4.6, 42], l: [-1.6, 8.6, 5], fov: 38 }) };
})();
