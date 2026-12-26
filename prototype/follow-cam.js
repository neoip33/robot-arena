/* 따라가는 전투 카메라 (체험판 2탄, 윤호 지시문 2026-12-22 22:48 2번)
   두 기체의 가운데를 부드럽게 따라가며, 멀면(60m+) 높이 올라 물러나 골목까지 보이고 가까우면(15~30m) 낮게 다가가 기체를 크게 잡는다.
   약점 원을 눌러 느려진 동안에는 상대 쪽으로 살짝 다가감. 연출 컷(등장·파괴 등)은 예전 카메라 그대로.
   assembly-3d.html camera3()가 연출이 없을 때 CAM2.tick을 부름. 단위: m은 경기장 거리, u는 3D 칸(1m = SC3칸) */
(function () {
  'use strict';
  const CFG = {
    near: 18, far: 65,                 // 이 거리(m) 사이에서 낮은 시점 → 높은 시점으로 바뀜
    fov: [36, 46],                     // 세로 화각(도). 평소 30보다 넓혀 기체 크기는 그대로 두고 옥상·먼 건물·하늘이 함께 보이게(윤호 기준 그림, 2026-12-23). 폰 세로는 원래 화각
    lift: [.1, .2],                         // 기체를 화면 가운데보다 아래(반 높이의 몫)에 두어 위쪽에 도시가 보이게
    side: 15,                          // 두 기체가 나란히 서도 이만큼(도)은 비스듬히 봐서 건물 모서리가 보이게
    el: [18, 25],                      // 내려다보는 각도(도): 가까울 때, 멀 때. 멀면 위에서 비스듬히 봐야 건물 뒤 골목이 읽힘
    robot: [.44, .2],                  // 기체 키가 화면 높이에서 차지하는 최대 몫(가까울 때)과 지키는 최소 몫(가까울 때만)
    margin: 2.6, marginM: 1.5,         // 두 기체 바깥 여백(칸): PC, 폰 세로
    wide: 1.18,                        // 멀 때 더 물러나는 배수(도시가 넓게 보이게)
    roof: { el: 7, k: 1.5, mid: .9 },   // mid = 높이 차가 클 때(약 15m부터) 위로 들어 올린 화면을 되돌리는 몫. 기체가 옥상에 오르면(4족) 내려다보는 각도를 이만큼(도) 더 올리고, 이 빠르기로 천천히 따라 올라감
    turn: 24,                          // 두 기체가 앞뒤로 늘어서면 카메라가 옆으로 도는 최대 각도(도)
    k: { pos: 4.6, dist: 2.1, el: 1.6, turn: .9 },   // 따라가는 빠르기(1초당). 도는 것이 가장 느려야 어지럽지 않음
    focus: { look: .16, dolly: .93, k: 9 },         // 약점 타격 슬로우: 상대 쪽으로 옮기는 몫, 거리 배수. 고르는 시간이 4초로 길어져(2026-12-23) 내 기체가 화면 밖으로 잘리지 않을 만큼만
    close: { size: .44, up: .3, k: 6 },   // 앵커 록 때 내 기체로 다가가기(closeup): 기체 키가 화면 높이에서 차지하는 몫, 바라보는 높이(기체 키의 몫), 빠르기
    pilot: { to: .4, k: 2.5, maxD: 56, turn: .25 },   // 직접 조종(pilot.js): 내 기체 쪽으로 옮기는 몫, 빠르기, 가장 멀리 물러나는 거리(칸, 이보다 멀면 상대보다 내 기체를 남김), 도는 빠르기 배수(가는 쪽이 휘지 않게)
    punch: { deg: 3.2, t: .5, cool: .9 },   // 부스터가 불붙는 순간 화각이 잠깐 넓어졌다 돌아옴(속도감)
    maxD: [74, 150] };                 // 가장 멀리 물러나는 거리(칸): PC, 폰 세로(출발 거리 85m에서도 두 기체가 들어오는 값)
  const D2R = Math.PI / 180, cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, sm = k => k * k * (3 - 2 * k);
  let view = null, pil = 0, near = null, s = null, hand = null, pt = 9, last = 0;
  const kick = () => pt < CFG.punch.t ? CFG.punch.deg * Math.sin(Math.PI * Math.sqrt(pt / CFG.punch.t)) : 0;   // hand: 등장 장면에서 이어 받은 카메라(entry-cut.js)
  window.CAM2 = { CFG,
    reset() { s = view = null; },
    /* 큰 건물이 무너지는 동안만 물러나 건물 전체와 두 기체를 함께 봄. p = {x, z, h}(칸, h는 건물 높이), T초 뒤 저절로 돌아옴. 직접 조종 중에는 안 씀 */
    watch(p, T) { if (!pil) view = { ...p, T, t: 0 }; },
    closeup(p) { near = p; },   // {x,z,y} 자리로 다가감, null이면 돌아옴. 부른 동안만 유지되게 매 장 부름
    pilot(v) { pil = v ? 1 : 0; },
    punch() { const n = performance.now(); if (n - last > CFG.punch.cool * 1000) { last = n; pt = 0; } },
    fov() { return s && s.fv ? s.fv + kick() : 0; },   // 지금 전투 화각(도). 폰 세로와 컷이 나오는 동안은 0 = 원래 화각을 씀
    /* 연출이 끝난 자리(pos, look, fov)에서 T초에 걸쳐 전투 자리로 옮겨 감. to = 전투 화각 */
    from(o) { hand = { ...o, t: 0 }; },
    /* c 카메라, a·b 두 기체 자리 [x,z](칸), o:{asp,tv(세로 반각 탄젠트),sc3,rh 기체 키(칸),ey:[a,b] 발 높이(칸, 옥상),half:[x,z] 경기장 반폭(칸),slow} → 바라보는 점 {x,y,z} */
    tick(c, a, b, dt, o) {
      const ph = o.asp < 1.1, dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), m = L / o.sc3, far = sm(cl((m - CFG.near) / (CFG.far - CFG.near), 0, 1));
      // 싸우는 선이 화면을 가로지르게 살짝 돎. 배경을 등진 쪽(+z)에서만 보므로 각도는 묶어 둠
      let line = Math.atan2(dz, dx); if (line > Math.PI / 2) line -= Math.PI; if (line < -Math.PI / 2) line += Math.PI;
      const tz0 = -cl(line, -CFG.turn * D2R, CFG.turn * D2R) * cl((L - 2) / 4, 0, 1), tz = ph ? tz0 : tz0 + CFG.side * D2R * (1 - Math.abs(tz0) / (CFG.turn * D2R));   // 바싹 붙으면 선의 방향이 휙휙 바뀌므로 돌지 않음
      const [ya, yb] = o.ey || [0, 0];
      const pc = o.cam || {}, EL = pc.el || CFG.el, LF = pc.lift || CFG.lift;   // 전장이 준 시점(장소 파일의 cam: 멀리 있는 산·탑이 전투 중에도 보이게 덜 내려다봄)
      const el = (mix(EL[0], EL[1], far) + (ph ? 5 : 0) + CFG.roof.el * cl(Math.max(ya, yb) / 3, 0, 1)) * D2R;
      if (!s) s = { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, d: 0, el, az: tz, f: 0, y: (ya + yb) / 2, dy: Math.abs(ya - yb) };
      const e = k => 1 - Math.exp(-dt * k);
      const fv = ph ? 0 : mix(CFG.fov[0], CFG.fov[1], far); if (fv) { s.fv = s.fv ? s.fv + (fv - s.fv) * e(CFG.k.el) : fv; o = { ...o, tv: Math.tan(s.fv * D2R / 2) }; }
      s.y += ((ya + yb) / 2 - s.y) * e(CFG.roof.k); s.dy += (Math.abs(ya - yb) - s.dy) * e(CFG.roof.k);   // 바라보는 높이와 두 기체의 높이 차
      s.el += (el - s.el) * e(CFG.k.el); s.az += (tz - s.az) * e(CFG.k.turn * (pil ? CFG.pilot.turn : 1)); s.p = (s.p || 0) + (pil - (s.p || 0)) * e(CFG.pilot.k); const cap = ph ? CFG.maxD[1] : mix(CFG.maxD[0], CFG.pilot.maxD, s.p);
      // (r은 지금 바라보는 점에서 잼: 대시로 중심이 늦게 따라가도 화면 밖으로 안 나가게) 지금 각도에서 두 기체가 모두 들어오는 거리. 카메라 오른쪽 = (cos az, sin az는 -z쪽), 앞뒤 = 그 수직
      const ca = Math.cos(s.az), sa = Math.sin(s.az), r = Math.max(...[a, b].map(p => Math.abs((p[0] - s.x) * ca - (p[1] - s.z) * sa))), q = Math.abs(dx * sa + dz * ca) / 2, mg = ph ? CFG.marginM : CFG.margin;
      const close = o.rh / (2 * o.tv * CFG.robot[0]), dH = (r + mg) / (o.tv * o.asp) + q * Math.cos(s.el), dV = (q * Math.sin(s.el) + o.rh * .75 + s.dy / 2 * Math.cos(s.el)) / (o.tv * .8) + q * Math.cos(s.el) * .4;
      let want = Math.max(close, dH, dV) * mix(1, CFG.wide, far); if (!ph && m <= 30 && s.dy < 1) want = Math.min(want, Math.max(close, o.rh / (2 * o.tv * CFG.robot[1]))); want = Math.min(want, cap);
      if (!s.d) s.d = want;
      s.d += (want - s.d) * e(want > s.d ? CFG.k.dist * 2.4 : CFG.k.dist);   // 멀어질 때는 놓치지 않게 더 빨리 물러남
      let mx = cl((a[0] + b[0]) / 2, -o.half[0], o.half[0]), mz = cl((a[1] + b[1]) / 2, -o.half[1], o.half[1]);
      if (s.p > .001) { mx = mix(mx, a[0], CFG.pilot.to * s.p); mz = mix(mz, a[1], CFG.pilot.to * s.p); }
      // 가장 멀리 물러나도 둘이 다 안 들어올 만큼 떨어지면(폰 세로 약 88m부터) 가운데 대신 내 기체 쪽으로 옮겨 내 기체는 화면에 남김
      const ax = (a[0] - mx) * ca - (a[1] - mz) * sa, over = Math.abs(ax) - Math.max(0, (cap - q * Math.cos(s.el)) * o.tv * o.asp - mg * .6); if (over > 0) { const g = Math.sign(ax) * over * 1.5; mx += g * ca; mz -= g * sa; }
      s.x += (mx - s.x) * e(CFG.k.pos); s.z += (mz - s.z) * e(CFG.k.pos);
      s.f += ((o.slow ? 1 : 0) - s.f) * e(CFG.focus.k);
      s.n = (s.n || 0) + ((near ? 1 : 0) - (s.n || 0)) * e(CFG.close.k); if (near) s.np = { ...near }; if (s.n < .002) s.np = null; near = null;
      const f = s.f; let lx = mix(s.x, b[0], CFG.focus.look * f), lz = mix(s.z, b[1], CFG.focus.look * f), d = s.d * mix(1, CFG.focus.dolly, f), ly = o.rh * (ph ? .15 : .38) + mix(s.y, yb, CFG.focus.look * f), up = ph ? 0 : mix(LF[0], LF[1], far) * d * o.tv / Math.cos(s.el) * (1 - CFG.roof.mid * cl((s.dy - 3) / 3, 0, 1));   // (높은 옥상과 땅처럼 높이 차가 크면 가운데로: 아래 기체가 정보판 밑으로 안 내려가게) 기체 허리보다 조금 아래를 봐서 발이 아래쪽 정보판에 가리지 않게
      if (s.np) { const n = s.n, C = CFG.close; lx = mix(lx, s.np.x, n); lz = mix(lz, s.np.z, n); ly = mix(ly, s.np.y + o.rh * C.up, n); up *= 1 - n; d = Math.min(d, mix(d, o.rh / (2 * o.tv * C.size), n)); }
      if (view) { view.t += dt; if (view.t >= view.T || pil) view = null; else { const n = sm(cl(Math.min(view.t / .35, (view.T - view.t) / .8), 0, 1)); lx = mix(lx, view.x, .5 * n); lz = mix(lz, view.z, .3 * n); ly = mix(ly, view.h * .4, .85 * n); up *= 1 - .7 * n; d = mix(d, Math.max(d, view.h * 1.3 / (2 * o.tv)), n); } }
      const h = Math.cos(s.el) * d; c.position.set(lx + Math.sin(s.az) * h, ly + Math.sin(s.el) * d, lz + Math.cos(s.az) * h); c.lookAt(lx, ly + up, lz); pt += dt; const fk = s.fv ? s.fv + kick() : 0; if (fk && !hand && Math.abs(c.fov - fk) > .001) { c.fov = fk; c.updateProjectionMatrix(); }
      if (hand) { const u = cl((hand.t += dt) / hand.T, 0, 1), k = u * u * (3 - 2 * u), q = c.position.clone(), L = hand.look.clone().set(mix(hand.look.x, lx, k), mix(hand.look.y, ly + up, k), mix(hand.look.z, lz, k)); c.position.lerpVectors(hand.pos, q, k); c.lookAt(L); c.fov = mix(hand.fov, s.fv || hand.to, k); c.updateProjectionMatrix(); if (u >= 1) hand = null; }
      this.now = { m: +m.toFixed(1), d: +d.toFixed(1), el: +(s.el / D2R).toFixed(1), az: +(s.az / D2R).toFixed(1), robot: +(o.rh / (2 * o.tv * d)).toFixed(3), f: +f.toFixed(2) };
      return { x: lx, y: ly + up, z: lz, hw: d * o.tv * o.asp }; } };
})();
