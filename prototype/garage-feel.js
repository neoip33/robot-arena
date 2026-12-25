/* 격납고 조립 손맛(2026-12-23 윤호 지시문). garage.js가 부르고, 화면 전용이라 승패 계산과 무관.
     const F = garageFeel({ T, sc, cam, snd, lite });
     F.hit(kind, at, { wt, dir });   // 부품이 자리에 닿은 순간: 용접 불꽃 + 기체 움찔 + 소리
     F.arc(dt, a, b, k); F.tug(dir, k); F.letGo();   // 자석 밀당: 전류, 기체 쏠림, 떨어져 나올 때
     F.load(over);                   // 적재 초과 비율(0 = 안 넘음). 넘은 만큼 다리가 주저앉은 채로 버팀. 조립은 막지 않음
     F.tick(dt, R);                  // 그리기 직전마다. 다리를 굽혀 몸을 낮추고 불꽃을 움직임
   새 셰이더를 늘리지 않게 격납고 배경이 이미 쓰는 재질 꼴(MeshBasicMaterial, 묶음 그리기, 원 그림 한 장)만 씀 */
const SPRING = { w: 27, z: .34 };   // 움찔: 빠르기(1/초)와 잦아드는 정도. 약 0.1초에 가장 낮고 0.3초 안에 돌아옴
const DEEP = { legs: .17, body: .2, head: .08, w: .12, off: .05 };   // 부품별 가라앉는 깊이(칸)

const SAG = { min: .09, per: .28, max: .2 };   // 과적 자세: 조금만 넘어도 눈에 띄게, 두 배로 실어도 바닥에 닿지 않게

export function garageFeel({ T, sc, cam, snd, lite }) {
  // ── 용접 불꽃: 갈래 6개. 갈래마다 긴 불줄기 하나와 뒤따르는 작은 조각들 ──
  const CAP = 48, geo = new T.BoxGeometry(1, 1, 1), mk = c => { const m = new T.InstancedMesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, toneMapped: false, depthWrite: false, blending: T.AdditiveBlending }), CAP); m.count = 0; m.frustumCulled = false; m.layers.enableAll(); m.instanceMatrix.setUsage(T.DynamicDrawUsage); sc.add(m); return m; };
  const SET = [{ m: mk(0xff8a24), L: [] }, { m: mk(0xfff3d6), L: [] }];
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, 'rgba(255,250,235,1)'); r.addColorStop(.25, 'rgba(255,176,80,.75)'); r.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); m.visible = false; m.renderOrder = 9; m.layers.enableAll(); sc.add(m); return m; })();
  let glowT = 9, glowS = 1;
  // 자석 전류: 자리와 부품 사이를 잇는 꺾인 불줄기. 0.045초마다 새로 그어 파지직거림
  const ACAP = 48, arcM = mk(0xf2fdff), ARC = { t: 0, n: 0 };
  arcM.material.depthTest = false; arcM.renderOrder = 10;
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

  /** 집은 부품이 자리에 가까울 때 매 화면. a = 자리, b = 부품(세계 좌표), k = 가까운 정도 0..1 */
  function arc(dt, a, b, k) {
    ARC.live = .08; if ((ARC.t -= dt) > 0) return; ARC.t = .06; const few = lite(), rn = r => (Math.random() - .5) * 2 * r, bolts = Math.random() < .5 + k * .6 ? 1 + Math.round((.35 + Math.random() * .65) * k * (few ? 2 : 5)) : 0; let n = 0;
    for (let i = 0; i < bolts; i++) { const p = V().set(a.x + rn(.2), a.y + rn(.2), a.z + rn(.2)), e = V().set(b.x + rn(.34), b.y + rn(.34), b.z + rn(.34)), L = p.distanceTo(e), N = 6; let u = p.clone();
      for (let j = 1; j <= N && n < ACAP; j++) { const w = V().lerpVectors(p, e, j / N); if (j < N) w.add(V().set(rn(1), rn(1), rn(1)).multiplyScalar(.05 + L * .1)); d3.subVectors(w, u); const l = d3.length() || 1e-3; q.setFromUnitVectors(X1, d3.divideScalar(l)); const th = (.014 + .012 * k) * (i ? .7 : 1); M.compose(V().lerpVectors(u, w, .5), q, s3.set(l * 1.05, th, th)); arcM.setMatrixAt(n++, M); u = w; } }
    arcM.count = n; arcM.visible = n > 0; arcM.instanceMatrix.needsUpdate = true;
    if (bolts && Math.random() < .4 + k * .6) for (let i = few ? 1 : 2 + Math.round(k * 4); i--;) { const S = SET[Math.random() < .55 ? 0 : 1]; if (S.L.length < CAP) S.L.push({ p: a.clone().add(V().set(rn(.12), rn(.12), rn(.12))), v: V().set(rn(3.2), rn(2.2) + 1.4, rn(3.2)), t: 0, life: .22 + Math.random() * .25, w: .02 }); }
    if (!bolts) return; glow.position.copy(a); glowT = .05; glowS = .3 + k * .35;
  }
  function tickArc(dt) { if (!ARC.live) return; ARC.live = Math.max(0, ARC.live - dt); if (!ARC.live) { arcM.count = 0; arcM.visible = false; } }

  // ── 움찔: 용수철 하나. x = 가라앉은 깊이, 옆에서 꽂으면 그 반대쪽으로 조금 밀림 ──
  let x = 0, vx = 0, side = V(), sit = 0, want = 0, shake = 0; const lean = V(), leanTo = V();
  /** 자석에 끌려 기체도 부품 쪽으로 조금 쏠림. dir = 바디 기준 방향(없으면 제자리), k = 세기 */
  function tug(dir, k = 0) { if (dir) leanTo.copy(dir).setY(0).setLength(.045 * k || 1e-6); else leanTo.set(0, 0, 0); }
  function letGo() { kick(-.05); snd('asm.detach', { rate: 1.35, vol: .5 }); }
  function kick(depth, dir) { vx += depth * SPRING.w * 1.6; side.set(0, 0, 0); if (dir) side.copy(dir).multiplyScalar(-1).setY(0); }
  /** 부품이 자리에 닿은 순간. wt = 부품 무게(무거울수록 깊고 낮은 소리), dir = 붙는 면이 바라보는 쪽(바디 기준) */
  function hit(kind, at, { wt = 20, dir } = {}) {
    const h = Math.min(1.5, .7 + wt / 60); kick((DEEP[kind] || .1) * h, dir); weld(at, kind === 'head' ? .8 : 1);
    const rate = 1.12 - Math.min(.3, wt / 170);
    if (kind === 'legs' || kind === 'body') snd('asm.drop', { rate }); else snd('asm.drop', { rate: rate * 1.1, vol: .3 + wt / 120, dur: .3 });   // 무기·관제 모듈도 묵직한 '쿵'을 짧게 깔아 줌(무거울수록 크게)
    snd('asm.clamp', { rate, vol: 1.6 });
    if (kind === 'head') snd('asm.twist', { delay: .1 }); else snd('asm.bolt', { delay: .12 }); snd('asm.weld', { delay: .02 });
  }
  /** 무기를 단 뒤 한 번 더: 양손 무기면 두 칸이 잠기는 철컥-철컥-쿵, 방패와 미는 한손 창이 함께면 한 벌로 맞물리는 소리. r = 지금 편성, name = 방금 단 부품 */
  function lock(r, name, BY) {
    const st = n => (BY[n] || {}).stats || {}, shield = n => (BY[n] || {}).family === '방패', spear = n => st(n).미는힘 && st(n).손 !== '양손', L = r.weps.map(w => w.name);
    if (st(name).손 === '양손') snd('asm.lockTwo', { delay: .16 }); else if ((shield(name) || spear(name)) && L.some(shield) && L.some(spear)) snd('asm.pair', { delay: .16 });
  }
  function load(over) { const w = over > 0 ? Math.min(SAG.max, SAG.min + over * SAG.per) : 0; if (w > sit + .03 && w > want) { shake = .5; snd('asm.hiss', { rate: .8, vol: .7 }); } want = w; }
  function off() { kick(-DEEP.off); snd('asm.detach'); }

  function tick(dt, R) {
    tickWeld(dt); tickArc(dt); lean.lerp(leanTo, Math.min(1, dt * 14)); if (lean.lengthSq() < 1e-7) lean.set(0, 0, 0); if (!R) return;
    for (let n = 4, h = dt / 4; n--;) { vx += (-SPRING.w * SPRING.w * x - 2 * SPRING.z * SPRING.w * vx) * h; x += vx * h; }
    if (Math.abs(x) < 2e-4 && Math.abs(vx) < .004) x = vx = 0;
    sit += (want - sit) * Math.min(1, dt * (want > sit ? 7 : 4)); if (Math.abs(want - sit) < .002) sit = want; shake = Math.max(0, shake - dt);
    const B = R.bd.g, b = R.feel0 || (R.feel0 = { x: B.position.x, z: B.position.z, rz: B.rotation.z, rx: B.rotation.x }), low = Math.max(0, x + sit), up = Math.min(0, x + sit);
    // 무릎을 굽혀 낮아짐(발은 바닥에 붙어 있음). 관절이 없는 하체는 바디만 받침 위에서 내려앉음
    let done = 0;
    if (R.gait) { const o = R.gait.step(0, { crouch: low / (R.lk || 1) }); R.root.position.y = (o.y - o.crouch) * (R.lk || 1); done = 1; }
    else if (R.quad) { const D = .1 * (R.lk || 1); R.quad.state.crouch = Math.min(1.4, low / D); R.root.position.y = (R.lk || 1) * R.quad.step(1e-4, { crouch: Math.min(1.4, low / D) }); done = 1; }
    B.position.y += -up - (done ? 0 : low * .55); B.position.x = b.x + side.x * x * .5 + lean.x; B.position.z = b.z + side.z * x * .5 + lean.z; B.rotation.z = b.rz - side.x * x * .35 - lean.x * .5; B.rotation.x = b.rx + x * .22 + sit * .22 + (shake ? Math.sin(shake * 70) * shake * .012 : 0);   // 버티느라 앞으로 조금 숙이고, 막 넘었을 때 한 번 부르르 떪
  }
  return { hit, lock, off, recoil: (depth, dir) => kick(depth, dir), load, arc, tug, letGo, tick, weld, get busy() { return x !== 0 || sit !== want || shake > 0 || ARC.live > 0 || lean.x !== 0 || lean.z !== 0 || SET.some(s => s.L.length) || glowT < .13; }, get state() { return { x, sit, want, n: SET.map(s => s.L.length) }; } };
}
