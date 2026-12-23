/* 격납고 조립 손맛(2026-12-23 윤호 지시문). garage.js가 부르고, 화면 전용이라 승패 계산과 무관.
     const F = garageFeel({ T, sc, cam, snd, lite });
     F.hit(kind, at, { wt, dir });   // 부품이 자리에 닿은 순간: 용접 불꽃 + 기체 움찔 + 소리
     F.tick(dt, R);                  // 그리기 직전마다. 다리를 굽혀 몸을 낮추고 불꽃을 움직임
   새 셰이더를 늘리지 않게 격납고 배경이 이미 쓰는 재질 꼴(MeshBasicMaterial, 묶음 그리기, 원 그림 한 장)만 씀 */
const SPRING = { w: 27, z: .34 };   // 움찔: 빠르기(1/초)와 잦아드는 정도. 약 0.1초에 가장 낮고 0.3초 안에 돌아옴
const DEEP = { legs: .17, body: .2, head: .08, w: .12, off: .05 };   // 부품별 가라앉는 깊이(칸)

export function garageFeel({ T, sc, cam, snd, lite }) {
  // ── 용접 불꽃: 갈래 6개. 갈래마다 긴 불줄기 하나와 뒤따르는 작은 조각들 ──
  const CAP = 48, geo = new T.BoxGeometry(1, 1, 1), mk = c => { const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, toneMapped: false, depthWrite: false, blending: T.AdditiveBlending }), CAP); m.count = 0; m.frustumCulled = false; m.layers.enableAll(); m.instanceMatrix.setUsage(T.DynamicDrawUsage); sc.add(m); return m; };
  const SET = [{ m: mk(0xff8a24), L: [] }, { m: mk(0xfff3d6), L: [] }];
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,250,235,1)'); r.addColorStop(.25, 'rgba(255,176,80,.75)'); r.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); m.visible = false; m.renderOrder = 9; m.layers.enableAll(); sc.add(m); return m; })();
  let glowT = 9, glowS = 1;
  const V = () => new T.Vector3(), q = new T.Quaternion(), X1 = new T.Vector3(1, 0, 0), M = new T.Matrix4(), s3 = V(), d3 = V();
  function weld(at, k = 1) {
    const p = at.clone().addScaledVector(V().subVectors(cam.position, at).normalize(), .3), few = lite(), arms = few ? 4 : 6, kids = few ? 1 : 4, a0 = Math.random() * 6.283, rt = V().setFromMatrixColumn(cam.matrixWorld, 0), up = V().setFromMatrixColumn(cam.matrixWorld, 1), fw = V().setFromMatrixColumn(cam.matrixWorld, 2);
    for (let i = 0; i < arms; i++) {   // 화면에서 보이는 쪽으로 고르게 갈라짐
      const a = a0 + (i + Math.random() * .5) / arms * 6.283, dir = V().addScaledVector(rt, Math.cos(a)).addScaledVector(up, Math.sin(a) * .8 + .35).addScaledVector(fw, .25 + Math.random() * .3).normalize();
      for (let j = 0; j <= kids; j++) { const S = SET[(i + (j > 1 ? 1 : 0)) % 2]; if (S.L.length >= CAP) S.L.shift(); const sp = (j ? 2 + Math.random() * 3 : 5.2 + Math.random() * 1.6) * k;
        S.L.push({ p: p.clone(), v: dir.clone().multiplyScalar(sp).add(V().set(Math.random() - .5, Math.random() - .3, Math.random() - .5).multiplyScalar(j ? 1.5 : .3)), t: 0, life: j ? .3 + Math.random() * .35 : .26 + Math.random() * .1, w: j ? .014 : .03, big: !j }); } }
    glow.position.copy(p); glowT = 0; glowS = .95 * k;
  }
  function tickWeld(dt) {
    for (const S of SET) { S.L = S.L.filter(o => (o.t += dt) < o.life); let n = 0;
      for (const o of S.L) { o.v.y -= 9.5 * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < .02 && o.v.y < 0) { o.p.y = .02; o.v.y *= -.35; o.v.x *= .6; o.v.z *= .6; }
        const f = 1 - o.t / o.life, sp = o.v.length(); q.setFromUnitVectors(X1, d3.copy(o.v).divideScalar(sp || 1)); M.compose(o.p, q, s3.set(Math.min(o.big ? .5 : .16, sp * .07) * (.4 + .6 * f), o.w * f, o.w * f)); S.m.setMatrixAt(n++, M); }
      S.m.count = n; S.m.visible = n > 0; if (n) S.m.instanceMatrix.needsUpdate = true; }
    glowT += dt; const g = Math.max(0, 1 - glowT / .13); glow.visible = g > 0; if (g > 0) { glow.quaternion.copy(cam.quaternion); glow.scale.setScalar(glowS * (1.15 - g * .4)); glow.material.opacity = g; }
  }

  // ── 움찔: 용수철 하나. x = 가라앉은 깊이, 옆에서 꽂으면 그 반대쪽으로 조금 밀림 ──
  let x = 0, vx = 0, side = V(), sit = 0;
  function kick(depth, dir) { vx += depth * SPRING.w * 1.6; side.set(0, 0, 0); if (dir) side.copy(dir).multiplyScalar(-1).setY(0); }
  /** 부품이 자리에 닿은 순간. wt = 부품 무게(무거울수록 깊고 낮은 소리), dir = 붙는 면이 바라보는 쪽(바디 기준) */
  function hit(kind, at, { wt = 20, dir } = {}) {
    const h = Math.min(1.5, .7 + wt / 60); kick((DEEP[kind] || .1) * h, dir); weld(at, kind === 'head' ? .8 : 1);
    const rate = 1.12 - Math.min(.3, wt / 170);
    if (kind === 'legs' || kind === 'body') snd('asm.drop', { rate }); else snd('asm.drop', { rate: rate * 1.1, vol: .3 + wt / 120, dur: .3 });   // 무기·관제 모듈도 묵직한 '쿵'을 짧게 깔아 줌(무거울수록 크게)
    snd('asm.clamp', { rate, vol: 1.6 });
    if (kind === 'head') snd('asm.twist', { delay: .1 }); else snd('asm.bolt', { delay: .12 }); snd('asm.weld', { delay: .02 });
  }
  function off() { kick(-DEEP.off); snd('asm.detach'); }

  function tick(dt, R) {
    tickWeld(dt); if (!R) return;
    for (let n = 4, h = dt / 4; n--;) { vx += (-SPRING.w * SPRING.w * x - 2 * SPRING.z * SPRING.w * vx) * h; x += vx * h; }
    if (Math.abs(x) < 2e-4 && Math.abs(vx) < .004) x = vx = 0;
    const B = R.bd.g, b = R.feel0 || (R.feel0 = { x: B.position.x, z: B.position.z, rz: B.rotation.z, rx: B.rotation.x }), low = Math.max(0, x + sit), up = Math.min(0, x + sit);
    // 무릎을 굽혀 낮아짐(발은 바닥에 붙어 있음). 관절이 없는 하체는 바디만 받침 위에서 내려앉음
    let done = 0;
    if (R.gait) { const o = R.gait.step(0, { crouch: low }); R.root.position.y = o.y - o.crouch; done = 1; }
    else if (R.quad) { const D = .1; R.quad.state.crouch = Math.min(1.4, low / D); R.root.position.y = R.quad.step(1e-4, { crouch: Math.min(1.4, low / D) }); done = 1; }
    B.position.y += -up - (done ? 0 : low * .55); B.position.x = b.x + side.x * x * .5; B.position.z = b.z + side.z * x * .5; B.rotation.z = b.rz - side.x * x * .35; B.rotation.x = b.rx + x * .22;
  }
  return { hit, off, tick, weld, get busy() { return x !== 0 || SET.some(s => s.L.length) || glowT < .13; }, get state() { return { x, sit, n: SET.map(s => s.L.length) }; } };
}
