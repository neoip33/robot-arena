/* 양손 근접무기 셋(랜스·할버드·바디시)을 두 손으로 쥐고 휘두르기 — 개발 2팀, 2026-12-24 (화면 전용, 승패 계산과 무관)
   모델: models/std/melee-lance·halberd·bardiche.glb. 원점 = 뒷손, 무기 끝 +x, 날이 내려치는 쪽 -y, 손 자리 빈 노드 grip_R(뒷손)·grip_L(앞손).
   const m = TwoHand.bind(G.g, 파일 이름, gn, R, kb);  쓰는 법은 mace-arm.js와 같음: m.pose(k, {y, limp, m:'thrust'|'chop', rush:0~1, t})
   k=0 겨눈 자세 → .42 예비 자세 → .55 맞는 순간(HIT) → 1 다시 겨눔.
   무기를 먼저 자세대로 놓고(뒷손 자리·방향), 두 팔(body-arm.js)이 손잡이를 따라가도록 팔꿈치를 굽힘. 몸통은 옆으로 틀어(phi) 앞손이 닿게 함 */
(function (G) {
  const T = () => G.THREE, D = Math.PI / 180, HIT = .55;
  const L1 = .496, L2 = .80, OUT = .212;   // 윗팔, 팔꿈치~손바닥, 팔이 어깨 결합점에서 바깥으로 떨어진 거리(arm-humanoid.glb, 바디 폭 1 기준)
  /* 자세 한 칸 = [몸통 비틀기 phi, 뒷손 x, y, z(바디 기준: x+ 왼쪽, y 위, z+ 앞), 무기 좌우 각(상대 쪽이 0, +가 왼쪽), 위아래 각, 날 돌림]. 위아래 각이 null이면 맞힐 높이를 겨눔 */
  const K = {
    lance: { dn: .13, back: 1.0, lift: .6, lean: .9,
      rest: [48, -.44, -.02, .38, 0, 4, 0], up: [66, -.50, .02, .16, 0, 3, 0], hit: [26, -.34, .06, .74, 0, null, 0], rush: [40, -.42, .04, .50, 0, 1, 0] },
    thrust: { dn: .12, back: .75, lift: .45, lean: .7,
      rest: [34, -.34, -.02, .52, 8, 24, 0], up: [64, -.42, .08, .34, 0, 8, 0], hit: [6, -.24, .12, .82, 0, null, 0] },
    chop: { dn: .16, back: .8, lift: .5, lean: 1.1,
      rest: [34, -.34, -.02, .52, 8, 24, 0], up: [28, -.24, .62, .46, -6, 118, 0], hit: [14, -.20, -.02, .70, 0, null, 0], end: [8, -.18, -.16, .68, 2, -20, 0] },
    sweep: { dn: .17, back: .85, lift: .6, lean: .5, arc: 1,
      rest: [40, -.34, -.04, .52, -8, 22, 30], up: [98, -.36, .06, .50, -62, 6, 84], hit: [52, -.32, -.02, .60, 0, -3, 90], end: [-34, -.26, .02, .58, 100, 2, 92] },
  };
  const mix = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t), cl = (v, a, b) => Math.max(a, Math.min(b, v)), mixA = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  function bind(root, file, gn, R, kb) {
    const q = /lance|halberd|bardiche/.exec(file || ''); if (!q || !R.arms || !R.arms[0] || !R.arms[1]) return null; const name = q[0], V3 = T().Vector3;
    const gR = root.getObjectByName('grip_R'), gL = root.getObjectByName('grip_L'), pile = root.getObjectByName('pile'), thr = root.getObjectByName('thruster_0') || root.getObjectByName('thruster'), neck = root.getObjectByName('neck'); if (!gR || !gL) return null;
    const rel = o => { const v = o.position.clone(); for (let p = o.parent; p && p !== root; p = p.parent) v.applyMatrix4(p.matrix); return v; };   // 모델 안의 자리
    root.updateMatrixWorld(true); root.traverse(o => o.matrixAutoUpdate && o.updateMatrix());
    /* 모델 안에 방향을 돌려 둔 껍질이 있을 수 있어(glbClone3) 손 두 자리와 축을 root 기준으로 읽음 */
    const hR = rel(gR), hL = rel(gL), probe = new (T().Object3D)(); (gR.parent || root).add(probe); probe.position.copy(gR.position).add(new V3(1, 0, 0)); probe.updateMatrix(); const ax = rel(probe).sub(hR).normalize(); probe.position.copy(gR.position).add(new V3(0, 1, 0)); probe.updateMatrix(); const ay = rel(probe).sub(hR).normalize(); probe.parent.remove(probe);
    const M4 = () => new (T().Matrix4)(), base = new (T().Quaternion)().setFromRotationMatrix(M4().makeBasis(ax, ay, new V3().crossVectors(ax, ay))).invert();   // root 축 → (+x 끝, +y 등)
    root.scale.setScalar(kb); root.quaternion.copy(base); root.position.copy(hR.clone().applyQuaternion(base).multiplyScalar(-kb));   // 무기 묶음(gn.g)의 원점 = 뒷손
    /* 무기 길이는 모델에서 바로 잼(뒷손에서 끝까지): 자루를 길게 바꿔 넣어도 자세와 내딛는 거리가 따라감. L0 = 처음 자세를 맞춘 길이 */
    const L0 = { lance: 2.46, halberd: 2.63, bardiche: 2.45 }[name], far = (() => { const v = new V3(); let m = 0; root.traverse(o => { if (!o.isMesh || o.userData.outline) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, M = M4().copy(o.matrix); for (let p = o.parent; p && p !== root; p = p.parent) M.premultiply(p.matrix); for (let i = 0; i < 8; i++) m = Math.max(m, v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(M).sub(hR).dot(ax)); }); return m || L0; })(), grow = Math.max(.7, Math.min(1.8, far / L0));
    const grip = hL.clone().sub(hR).applyQuaternion(base), LEN = { lance: 2.46, halberd: 2.63, bardiche: 2.3 }[name] * grow, tip = new (T().Object3D)(); tip.position.copy(new V3(LEN, name === 'lance' ? .47 : name === 'bardiche' ? -.8 : -.1, 0).multiplyScalar(kb)); gn.g.add(tip);
    const jet = new (T().Object3D)(); jet.position.copy(new V3(name === 'lance' ? -.62 : LEN * .7, name === 'lance' ? .47 : 0, 0).multiplyScalar(kb)); gn.g.add(jet);
    const p0 = pile ? pile.position.clone() : null, n0 = neck ? neck.rotation.z : 0, dirP = pile ? new V3(1, 0, 0) : null;
    const lift0 = K.thrust, style = name === 'lance' ? 'lance' : name === 'bardiche' ? 'sweep' : 'halberd'; let last = 0, cur = null, phi = 0, rushK = 0;
    const d = new V3(), u = new V3(), w = new V3(), Tg = new V3(), h = new V3(), e = new V3(), A1 = M4(), A2 = M4(), q1 = new (T().Quaternion)();
    const frame = (m, x, y) => { x = x.clone().normalize(); const z = new V3().crossVectors(x, y).normalize(); return m.makeBasis(x, new V3().crossVectors(z, x), z); };
    /* 팔 하나를 손잡이에: 어깨에서 두 마디로 굽힘. 팔꿈치는 아래·바깥으로 */
    function arm(A, at) {
      const sd = A.sd; Tg.copy(at).sub(A.sock).divideScalar(kb); const r = Math.max(.35, Math.min(1.31, Tg.length())), r2 = r * r - OUT * OUT, sp = cl((L1 * L1 + L2 * L2 - r2) / (2 * L1 * L2), -1, 1), p = Math.asin(sp), cp = Math.cos(p);
      h.set(sd * OUT, -L1 + L2 * sp, L2 * cp); e.set(0, -1, -.12); frame(A1, h, e); frame(A2, Tg, w.set(sd * .55, -1, -.25)); A.g.quaternion.setFromRotationMatrix(A2.multiply(A1.transpose())); A.bend(0, p); A.live2 = true;
    }
    function place(P, aimPitch) {
      phi = P[0] * D; const yaw = P[4] * D + phi, pit = (P[5] == null ? aimPitch : P[5]) * D, roll = P[6] * D;   // 바디가 phi만큼 오른쪽으로 틀리므로 바디 기준으로는 그만큼 왼쪽을 겨눔
      d.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); u.set(-Math.sin(yaw) * Math.sin(pit), Math.cos(pit), -Math.cos(yaw) * Math.sin(pit)); w.crossVectors(d, u);
      const c = Math.cos(roll), s = Math.sin(roll), y = u.clone().multiplyScalar(c).addScaledVector(w, s), z = new V3().crossVectors(d, y);
      gn.g.quaternion.setFromRotationMatrix(A1.makeBasis(d, y, z)); gn.g.position.set(P[1], P[2] + SHY, P[3]).multiplyScalar(kb);
      arm(R.arms[0], gn.g.position); arm(R.arms[1], grip.clone().multiplyScalar(kb).applyQuaternion(gn.g.quaternion).add(gn.g.position));
    }
    const SHY = .26;   // 자세 표의 y=0 이 허리에서 이만큼 위(명치)
    function pose(k, o = {}) {
      k = cl(k, 0, 1); const hit = last < HIT && k >= HIT; last = k; const Z = style === 'halberd' ? K[o.m === 'chop' ? 'chop' : 'thrust'] : K[style]; api.dn = Z.dn; api.back = Z.back; api.lift = Z.lift;
      let aim = 4; if (o.y != null) { gn.g.updateWorldMatrix(true, false); const m = gn.g.matrixWorld.elements; aim = Math.asin(cl((o.y - m[13]) / (LEN * kb * 1.05), name === 'lance' ? -.2 : -.35, .4)) / D - (name === 'lance' ? 3 : 0); }
      const fix = P => P[5] == null ? [...P.slice(0, 5), aim, P[6]] : P, rest = fix(Z.rest), up = fix(Z.up), H = fix(Z.hit), E = Z.end ? fix(Z.end) : H; let P, lean = 0, boost = 0, push = 0;
      if (k < .42) { const t = sm(k / .42); P = mixA(rest, up, t); lean = -.45 * t; }
      else if (k < HIT) { const t = (k - .42) / (HIT - .42), q = Z.arc ? t : t * t; P = mixA(up, H, q); lean = mix(-.45, 1, q); boost = name === 'lance' ? 1 : Math.min(1, t * 2) * .7; push = q; }
      else { const x = (k - HIT) / (1 - HIT), f = Z.end ? cl(x / .22, 0, 1) : 0, hold = name === 'lance' ? .34 : .4, t = sm(cl((x - hold) / (1 - hold), 0, 1)), sh = Math.exp(-x * 16) * Math.cos(x * 60) * 1.6; P = mixA(mixA(H, E, 1 - (1 - f) * (1 - f)), rest, t); P[5] += sh; lean = (1 - t) * (name === 'lance' ? 1.35 : 1); boost = name === 'lance' ? Math.max(0, 1 - x * 4) : 0; push = 1 - sm(cl((x - .12) / .4, 0, 1)); }
      rushK += ((o.rush || 0) - rushK) * .25; if (Z.rush && rushK > .02 && k < HIT) { P = mixA(P, fix(Z.rush), rushK * (k < .42 ? 1 : 0)); lean = mix(lean, 1.2, rushK); boost = Math.max(boost, rushK); }
      if (o.t != null && k === 0) { P = P.slice(); P[2] += Math.sin(o.t * 1.7) * .012; P[5] += Math.sin(o.t * 1.7 + .6) * .9; }   // 숨쉬듯 흔들리는 무게
      if (o.limp) P = mixA(P, [10, -.42, -.30, .45, -10, -34, 0], o.limp);
      if (pile) pile.position.copy(p0).addScaledVector(dirP, .45 * push); if (neck) neck.rotation.z = n0 + (Z.arc && k > .42 ? -.12 * push : 0);
      place(P, aim); cur = P; return { hit, boost, lean, tw: 0, touch: 0, phi };
    }
    /* 근접 기술(melee-skill-fx.js)이 자세를 직접 정할 때: P는 위 표와 같은 한 칸, 위아래 각이 null이면 높이 y를 겨눔. 돌려주는 값은 몸통 비틀기 */
    function raw(P, y, push) { gn.g.updateWorldMatrix(true, false); const m = gn.g.matrixWorld.elements, a = Math.asin(cl((y - m[13]) / (LEN * kb * 1.05), -.35, .4)) / D; last = 0; if (pile) pile.position.copy(p0).addScaledVector(dirP, .45 * (push || 0)); place(P, a); cur = P; return phi; }
    const api = { raw, rest: K[style] && K[style].rest || K.thrust.rest, two: true, grow, reach: ({ lance: .39, halberd: .07, bardiche: -.1 }[name] + LEN) * kb + .3,   // 맞는 순간 기체 가운데에서 상대 가운데까지
      style, name, HIT, dn: lift0.dn, back: lift0.back, lift: lift0.lift, pose, reset() { last = 0; pose(0); }, parts: { shoulder: gn.g, elbow: jet, mace: tip }, cur: () => cur };
    const S = K[style] || K.thrust; api.dn = S.dn; api.back = S.back; api.lift = S.lift; return api;
  }
  G.TwoHand = { bind, HIT, K };
})(typeof window === 'undefined' ? globalThis : window);
