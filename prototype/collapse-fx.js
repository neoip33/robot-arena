/* 층째 무너지는 건물 — 개발 2팀, 2026-12-24 (윤호 "지형을 박살내야 4족이 힘을 못쓰지 스텔스 숨을곳도 사라지고")
   화면 전용. 언제 무너지는지는 전투 계산(엄폐물 내구도 → 단계)이 정하고, 여기는 단계가 바뀌는 순간을 움직임으로 보여 준다.
     반파(위층 붕괴)  뜯겨 나간 위층이 덩어리째 기울어 옆으로 떨어짐. 옥상에 4족이 있으면 그 4족이 떨어지는 쪽으로
     잔해(완전 붕괴)  맨 아래층부터 눌리며 층층이 내려앉고, 납작해진 바닥판이 잔해 위에 남음
   원래 건물 그림의 삼각형을 층별로 나눠 쓰므로 새 재질을 만들지 않음(전투 중 멈칫 방지).
     FALL3.grab(mc)               단계를 바꾸기 직전: 부서지기 전 조각을 잡아 둠
     FALL3.start(b, mc, st0, old) 바꾼 직후: 잡아 둔 조각으로 무너지는 장면 시작
     FALL3.tick(b, dt) */
(function () {
  const T = window.THREE; if (!T) return;
  const CFG = {
    g: 17,                                   // 무너지는 빠르기(맵 m/s², 실제 9.8보다 빠르게: 12m 건물이 약 1.2초)
    pile: .42, base: .7, top: 2.8,           // 눌린 층 하나의 두께, 맨 아래 층이 남는 높이, 잔해 더미의 가장 높은 곳(m). 고층도 이보다 높이 안 쌓임
    fly: 5,                                  // 옆으로 흩어지는 양은 이 층수까지만 늘어남
    keep: { 높음: 4, 보통: 3, 낮음: 1 },      // 바닥판이 남아 있는 건물 수
    lie: 6,                                  // 옆으로 떨어진 위층 덩어리가 남는 시간(초)
    split: { 높음: 2, 보통: 2, 낮음: 1 },     // 한 층을 옆으로 몇 덩이로 쪼갤지
    GH: 4, FH: 3.2,                          // 1층·위층 높이(war-city.js와 같은 값)
  };
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), S = () => Math.random() - .5;
  const Q = () => (window.__b3 && window.__b3.Q) || '높음', on = () => !!(window.BOOM3 && BOOM3.on);
  let L = [], B0 = null;

  /* 조각 하나 = 삼각형 일부만 가리키는 색인. 꼭짓점 자료는 원래 것을 같이 씀 */
  function cut(g, meshes, key, pivots) {
    const inv = new T.Matrix4().copy(g.matrixWorld).invert(), out = new Map(), rel = new T.Matrix4();
    for (const o of meshes) {
      const G = o.geometry, P = G.attributes.position, I = G.index; if (!I || !P) continue; rel.multiplyMatrices(inv, o.matrixWorld); const e = rel.elements, A = I.array, P0 = P.array, st = P.isInterleavedBufferAttribute ? 0 : P.itemSize; if (!st) continue; const bin = new Map();
      for (let i = 0; i + 2 < A.length; i += 3) {
        let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { const j = A[i + k] * st; x += P0[j]; y += P0[j + 1]; z += P0[j + 2]; } x /= 3; y /= 3; z /= 3;
        const id = key(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); if (id == null) continue; let a = bin.get(id); if (!a) bin.set(id, a = []); a.push(A[i], A[i + 1], A[i + 2]);
      }
      for (const [id, a] of bin) { const h = new T.BufferGeometry(); for (const n in G.attributes) h.setAttribute(n, G.attributes[n]); h.setIndex(new T.BufferAttribute(P.count > 65535 ? new Uint32Array(a) : new Uint16Array(a), 1));
        const m = new T.Mesh(h, o.material), pv = pivots(id); m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrix.makeTranslation(-pv.x, -pv.y, -pv.z).multiply(rel); let q = out.get(id); if (!q) out.set(id, q = { id, g: new T.Group(), pv }); q.g.add(m); }
    }
    return [...out.values()];
  }
  const floorAt = y => y < CFG.GH ? 0 : 1 + Math.floor((y - CFG.GH) / CFG.FH);

  function grab(mc, f) { const th = [.66, .33, 0]; if (!on() || !(f <= th[mc.stage]) || mc.def.type !== 'shop' || !(mc.stage >= 0) || mc.stage > 2) return null; const L = []; mc.group.updateWorldMatrix(true, true); mc.group.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && !o.material.transparent && o.geometry.index) L.push(o); }); return L; }

  function start(b, mc, st0, old) {
    if (!old || !old.length || mc.stage < 2 || b.cine) return; const g = mc.group, [W, H, D] = mc.def.size, two = CFG.split[Q()] || 2, holder = new T.Group(); holder.position.copy(g.position); holder.quaternion.copy(g.quaternion); holder.scale.copy(g.scale);
    const c = b.S.covers.find(c => c.id === mc.def.id), F = { b, mc, holder, st: mc.stage, t: 0, W, H, D, c, P: [], S: b.S, hit: 0, puff: 0, dir: null, k: g.getWorldScale(V(0, 0, 0)).x };
    if (mc.stage === 3) {
      const n = floorAt(H - .1) + 1; F.n = n; F.live = 1; F.pl = Math.min(CFG.pile, (CFG.top - CFG.base) / n);
      F.P = cut(g, old, (x, y) => Math.min(n, floorAt(y)) * 2 + (two > 1 && x > 0 ? 1 : 0), id => { const f = id >> 1; return V(two > 1 ? (id & 1 ? W / 4 : -W / 4) : 0, f ? CFG.GH + (f - 1) * CFG.FH : 0, 0); });
      for (const p of F.P) { p.f = p.id >> 1; p.y0 = p.pv.y; p.h = p.f ? CFG.FH : CFG.GH; p.pile = CFG.base + p.f * F.pl; p.tx = S() * .3; p.tz = (two > 1 ? (p.id & 1 ? -1 : 1) * rnd(.04, .2) : S() * .2) * (1 + Math.min(CFG.fly, p.f) * .25); p.ry = S() * .25; p.dx = (p.id & 1 ? 1 : -1) * rnd(.2, 1) * (two > 1 ? 1 : 0) * Math.min(CFG.fly, p.f) * .5; p.dz = S() * Math.min(CFG.fly, p.f) * .7; }
      g.scale.y *= .12; F.sy = holder.scale.y; F.T = Math.sqrt(2 * Math.max(1, H - 2) / CFG.g);
    } else {
      const o = mc.def.b || {}, sd = o.side || ((o.seed || 1) % 2 ? 1 : -1), bx = -sd * W * .15, by = H + 1, bz = D / 2 - 1, r = Math.max(W * .62, 6.8) * 1.04, lo = CFG.GH;   // war-city.js가 반파 때 뜯어내는 자리와 같은 공
      F.P = cut(g, old, (x, y, z) => y < lo || Math.hypot(x - bx, y - by, (z - bz) * .8) > r ? null : floorAt(y) * 4 + (two > 1 && x > bx ? 1 : 0) + (two > 1 && z < D * .1 ? 2 : 0), id => { const f = id >> 2; return V(bx + (two > 1 ? (id & 1 ? 1 : -1) * r * .3 : 0), CFG.GH + (f - .5) * CFG.FH, two > 1 ? (id & 2 ? -D * .15 : D * .3) : D * .15); });
      for (const p of F.P) { p.f = p.id >> 2; p.o = p.pv.clone(); p.v = V(0, 0, 0); p.w = V(S() * .6, S() * .5, S() * .6); p.wait = .05 + (floorAt(H) - p.f) * .09 + Math.random() * .08; }
    }
    if (!F.P.length) { if (mc.stage === 3) g.scale.y /= .12; return; }
    if (mc.def.b && mc.def.b.watch && window.CAM2 && CAM2.watch) { const p = g.getWorldPosition(V(0, 0, 0)); CAM2.watch({ x: p.x, z: p.z, h: H * F.k }, mc.stage === 3 ? 4.2 : 2.4); }   // 전장의 볼거리 건물(장소 파일의 watch: 1)은 카메라가 물러나 지켜봄
    for (const p of F.P) { p.g.position.copy(p.pv); holder.add(p.g); } g.parent.add(holder); holder.traverse(o => { o.layers.mask = b.cam.layers.mask; }); L.push(F);
  }

  /* 계산은 쏘는 순간 건물 피해를 정하므로, 그 탄이 화면에서 닿을 때까지 단계 바꾸기를 미룸. 옥상에서 4족이 추락하기 시작했으면 바로 무너뜨림 */
  const seen = new Map(); let SS = null;
  function hold(b, c) {
    if (!on() || !c.w) return false; if (SS !== b.S) { SS = b.S; seen.clear(); } let q = seen.get(c.id); if (!q) { seen.set(c.id, { hp: c.hp, t: -1 }); return false; }
    const now = b.S.time; if (c.hp < q.hp) { q.hp = c.hp; if (q.t <= now) for (const f of b.FX) if (f.t1 > now && !f.done && (f.e.cover === c.id || f.e.blast && f.e.blast.covers.includes(c.id))) q.t = Math.max(q.t, f.t1); }
    if (q.t <= now) return false; for (const w of ['A', 'B']) { const r = b.S[w].roof; if (r && (r.ph === 'fall' || r.ph === 'down') && r.c === c) { q.t = -1; return false; } } return true;
  }
  /* 떨어질 쪽: 옥상에서 추락하는 4족이 있으면 그쪽, 없으면 앞쪽(길 쪽) */
  function aim(F) { const c = F.c; if (c) for (const w of ['A', 'B']) { const q = F.b.S[w] && F.b.S[w].roof; if (q && (q.ph === 'fall' || q.ph === 'down') && (q.c === c || q.id === c.id) && q.x1 != null) { const v = V(q.x1 - c.x, 0, q.y1 - c.y); if (v.lengthSq() > .1) return v.normalize().applyQuaternion(F.holder.quaternion.clone().invert()); } } return null; }
  const world = (F, x, y, z) => F.holder.localToWorld(V(x, y, z));
  function dust(F, p, out, n, s) { if (!window.BOOM3) return; BOOM3.dust(p, out, n, s); }
  function drop(F) { F.b.scene && F.holder.parent && F.holder.parent.remove(F.holder); F.holder.traverse(o => { if (o.isMesh) { for (const n in o.geometry.attributes) o.geometry.deleteAttribute(n); o.geometry.dispose(); } }); if (F.live) { F.mc.group.scale.y = F.sy; F.live = 0; } }

  /* 다 내려앉은 더미는 더 움직이지 않으므로 재질마다 한 덩어리로 합침. 고층 한 채가 층마다 두 조각씩 20번 넘게 따로 그려져, 건물 넷이 무너지면 그리기가 90번쯤 늘었음(2026-12-25).
     합친 뒤에는 화면 밖에 있을 때 그리지도 않음 */
  function fuse(F) {
    const H = F.holder, inv = new T.Matrix4(), M = new T.Matrix4(), N = new T.Matrix3(), v = new T.Vector3(), by = new Map(); H.updateMatrixWorld(true); inv.copy(H.matrixWorld).invert();
    H.traverse(o => { if (!o.isMesh) return; const A = o.geometry.attributes, k = o.material.uuid + Object.keys(A).sort().map(n => n + A[n].itemSize).join(); let L = by.get(k); if (!L) by.set(k, L = []); L.push(o); });
    const add = [], del = [];
    for (const os of by.values()) {
      if (os.length < 2) continue; const names = Object.keys(os[0].geometry.attributes), out = {}, idx = []; for (const n of names) out[n] = []; let base = 0;
      for (const o of os) {
        const A = o.geometry.attributes, I = o.geometry.index.array, at = new Map(); M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M);
        for (const i of I) { let j = at.get(i); if (j === undefined) { at.set(i, j = base + at.size); for (const n of names) { const a = A[n]; if (n === 'position' || n === 'normal') { v.fromBufferAttribute(a, i); n === 'normal' ? v.applyNormalMatrix(N) : v.applyMatrix4(M); out[n].push(v.x, v.y, v.z); } else for (let c = 0; c < a.itemSize; c++) out[n].push(a.getComponent(i, c)); } } idx.push(j); }
        base += at.size; del.push(o);
      }
      const g = new T.BufferGeometry(); for (const n of names) g.setAttribute(n, new T.Float32BufferAttribute(out[n], os[0].geometry.attributes[n].itemSize)); g.setIndex(idx); g.computeBoundingSphere();
      const m = new T.Mesh(g, os[0].material); m.layers.mask = os[0].layers.mask; m.renderOrder = os[0].renderOrder; add.push(m);
    }
    for (const o of del) { o.parent.remove(o); for (const n in o.geometry.attributes) o.geometry.deleteAttribute(n); o.geometry.dispose(); } for (const m of add) H.add(m);
  }

  function down(F, dt) {
    const D = .5 * CFG.g * F.t * F.t, byF = []; for (const p of F.P) byF[p.f] = Math.max(p.pile, p.y0 - D);
    for (const p of F.P) { const y = byF[p.f], up = byF[p.f + 1] ?? Math.max(p.pile + F.pl, p.y0 + p.h - D), k = Math.min(1, Math.max(.1, (up - y) / p.h)), u = Math.min(1, D / Math.max(1, p.y0 + p.h)), e = u * u; p.g.position.set(p.pv.x + p.dx * e, y, p.pv.z + p.dz * e); p.g.scale.set(1 + .06 * e, k, 1 + .06 * e); p.g.rotation.set(p.tx * e, p.ry * e, p.tz * e); }
    const top = Math.max(.6, F.H - D); F.puff -= dt; if (F.t < F.T && F.puff <= 0) { F.puff = .07; const a = rnd(0, 6.283), o = V(Math.cos(a), 0, Math.sin(a)); dust(F, world(F, o.x * F.W * .52, rnd(.3, Math.max(.6, top * .7)), o.z * F.D * .52), o.clone().applyQuaternion(F.holder.quaternion).multiplyScalar(1.6), 3, 1.1); }
    const r = Math.min(1, Math.max(.12, (F.t - F.T * .55) / (F.T * .6))); F.mc.group.scale.y = F.sy * r;
    if (!F.hit && F.t >= F.T) { F.hit = 1; BOOM3.ground && BOOM3.ground(F.b, world(F, 0, .3, 0), F.W * .5 * F.k, F.D * .5 * F.k); }
    if (F.t > F.T + .35) { F.mc.group.scale.y = F.sy; F.live = 0; F.done = 1; fuse(F); const n = CFG.keep[Q()] || 2, K = L.filter(x => x.done); for (let i = 0; i < K.length - n; i++) K[i].gone = 1; }
  }
  function tip(F, dt) {
    if (!F.dir) { const d = aim(F); if (d) F.dir = d; else if (F.t > .06) F.dir = V(S() * .5, 0, 1).normalize(); else return; }
    const d = F.dir; let still = 1; for (const p of F.P) {
      if (p.rest) { if (p.set < 1) { p.set = Math.min(1, p.set + dt / .5); const e = p.set * p.set, q = p.g.rotation; q.x = p.rx * (1 - e) + p.ex * e; q.z = p.rz * (1 - e) + p.ez * e; p.g.scale.y = 1 - .72 * e; p.g.position.y = 1 - .35 * e; if (p.set >= 1) { const w = world(F, p.g.position.x, .2, p.g.position.z); for (let i = 0; i < 6; i++) { const a = i * 1.05; dust(F, w, V(Math.cos(a) * 2.4, .2, Math.sin(a) * 2.4), 2, 1.7); } F.b.shake = Math.max(F.b.shake || 0, .14); } } continue; } still = 0; p.wait -= dt; if (p.wait > 0) continue; if (!p.go) { p.go = 1; const s = rnd(2.6, 4.6) + p.f * .5; p.v.set(d.x * s + S() * 1.6, rnd(-.6, .6), d.z * s + S() * 1.6); p.w.x += d.z * rnd(.4, .9); p.w.z -= d.x * rnd(.4, .9);
        const w = world(F, p.o.x, p.o.y, p.o.z), o = d.clone().applyQuaternion(F.holder.quaternion); dust(F, w, o, 7, 1.5); BOOM3.chunks && BOOM3.chunks(w.addScaledVector(o, .4), 6, .13); }   // 뜯겨 나가는 순간 이음매에서 쏟아지는 먼지와 조각
      p.n = (p.n || 0) + dt * 14; if (p.n >= 1 && p.g.position.y > 1.5) { p.n = 0; dust(F, world(F, p.g.position.x + S() * 2, p.g.position.y, p.g.position.z + S() * 2), V(0, .2, 0), 2, .9); }
      p.v.y -= CFG.g * dt; p.g.position.addScaledVector(p.v, dt); p.g.rotation.x += p.w.x * dt; p.g.rotation.y += p.w.y * dt; p.g.rotation.z += p.w.z * dt;
      const inside = Math.abs(p.g.position.x) < F.W * .42 && Math.abs(p.g.position.z) < F.D * .42, fl = inside ? CFG.GH + 1 : 1; if (p.g.position.y < fl) {
        p.g.position.y = fl; const w = world(F, p.g.position.x, .2, p.g.position.z); for (let i = 0; i < 4; i++) { const a = i * 1.57 + rnd(0, 1); dust(F, w, V(Math.cos(a) * 1.8, .3, Math.sin(a) * 1.8), 3, 1.5); } BOOM3.chunks && BOOM3.chunks(w, 6, .16); F.b.shake = Math.max(F.b.shake || 0, .16);
        if (inside && !p.in) { p.in = 1; p.v.y = 1.5; p.v.x *= 1.1; p.v.z *= 1.1; } else { p.rest = 1; p.set = 0; /* 모서리로 찍힌 뒤 납작하게 넘어짐 */ p.rx = p.g.rotation.x; p.rz = p.g.rotation.z; p.ex = Math.round(p.rx / Math.PI) * Math.PI + S() * .25; p.ez = Math.round(p.rz / Math.PI) * Math.PI + S() * .25; } }
    }
    if (still) { F.lie = (F.lie || 0) + dt; const u = Math.max(0, F.lie - CFG.lie); if (u) for (const p of F.P) p.g.position.y -= dt * 1.6; if (u > 1.6) F.gone = 1; }
  }
  function tick(b, dt) {
    if (B0 !== b) { L = []; B0 = b; } if (!L.length) return;
    L = L.filter(F => { if (F.gone || !on() || F.mc.stage < F.st || (F.st === 2 && F.S !== b.S)) { drop(F); return false; } if (F.done) return true; F.t += dt; (F.st === 3 ? down : tip)(F, dt); return true; });
  }
  window.FALL3 = { CFG, hold, grab, start, tick, falling: s => L.some(F => !F.done && F.t < s), busy: id => L.some(F => F.mc.def.id === id && !F.done), stats: () => ({ n: L.length, parts: L.reduce((a, F) => a + F.P.length, 0) }) };
})();
