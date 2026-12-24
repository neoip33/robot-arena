/* 방패 벽 자세(화면 전용, 승패 계산 없음). 팔 방패 모델(models/std/weapon-shield.glb) 두 장을 몸 앞에서 맞물림.
   노드: shield(판) 아래 latch_0~2 = 안쪽 변 걸쇠 혀(원점이 회전축), anchor = 아래 스파이크.
   - ShieldWall.lock(g, k, turn): 걸쇠 혀를 걸쇠축으로 돌림. 두 장 중 한 장만 turn=true 로 부르면 위·아래 반이 엇갈려 끼워짐. k 0(평소)~1(잠김)
   - ShieldWall.dock(a, b, root, ry, k, { off }): off = 걸쇠를 몸 가운데에서 옆으로 떼는 거리(한 장만 세울 때 씀). 방패 그룹 a·b(무기 그룹)를 root(로봇) 앞에 나란히 세움. 원래 자리·방향을 기억해 두고 k 로 섞음
     ry = 로봇이 보는 방향(라디안, +z 가 0), drop = 팔에 든 높이에서 낮추는 양. 걸쇠 원점끼리의 간격은 PIVOT(모델 단위)에 로봇 배율을 곱한 값 */
(function (G) {
  const T = () => G.THREE || G.T3;
  const PIVOT = .41, AXIS = [.309, 0, -.951], FACE = [.951, 0, .309];
  function lock(g, k, turn) {
    for (let i = 0; i < 3; i++) { const n = g.getObjectByName('latch_' + i); if (!n) continue; if (!n.userData.q0) n.userData.q0 = n.quaternion.clone();
      n.quaternion.copy(n.userData.q0).multiply(new (n.quaternion.constructor)().setFromAxisAngle(new (n.position.constructor)(...AXIS).normalize(), turn ? Math.PI * k : 0)); }
  }
  function dock(a, b, root, ry, k, { dist = 1.35, scale = 1, drop = .35, off = PIVOT / 2 } = {}) {
    const V = a.position.constructor, Q = a.quaternion.constructor, Y = new V(0, 1, 0), fwd = new V(Math.sin(ry), 0, Math.cos(ry)), side = new V(Math.cos(ry), 0, -Math.sin(ry));
    [a, b].forEach((w, i) => {
      if (!w) return;   // b 없이 부르면 한 장만 세움(창을 든 전선 유지 자세)
      const L = w.getObjectByName('latch_1'), S = w.getObjectByName('shield'); if (!L || !S) return;
      if (!w.userData.home) w.userData.home = { p: w.position.clone(), q: w.quaternion.clone() };
      w.position.copy(w.userData.home.p); w.quaternion.copy(w.userData.home.q); lock(w, k, i === 1); if (k <= 0) return; w.updateWorldMatrix(true, true);
      const basis = (n, u) => { const z = n.clone().normalize(), x = new V().crossVectors(u, z).normalize(), y = new V().crossVectors(z, x), M = S.matrixWorld.clone().makeBasis(x, y, z); return new Q().setFromRotationMatrix(M); };
      const n = new V(...FACE).transformDirection(S.matrixWorld), u = new V(0, 1, 0).transformDirection(S.matrixWorld), delta = basis(fwd, Y).multiply(basis(n, u).invert()), pq = w.parent.getWorldQuaternion(new Q());   // 판이 똑바로 서서 앞을 보게(팔 자세의 기울임까지 없앰)
      const qT = pq.clone().invert().multiply(delta.multiply(w.getWorldQuaternion(new Q()))); w.quaternion.copy(qT); w.updateWorldMatrix(true, true);
      const p = L.getWorldPosition(new V()), o = w.getWorldPosition(new V()), c = root.getWorldPosition(new V()), sg = Math.sign(o.clone().sub(c).dot(side)) || (i ? 1 : -1);
      const want = c.clone().addScaledVector(fwd, dist * scale).addScaledVector(side, sg * off * scale); want.y = Math.max(p.y - drop * scale, c.y + .52 * scale);   // 어깨 포가 방패 위로 보이게 낮춤. 아래 끝(걸쇠에서 1.03)은 땅에 닿는 정도까지만
      const pT = w.parent.worldToLocal(o.add(want.sub(p)));
      w.position.copy(w.userData.home.p).lerp(pT, k); w.quaternion.copy(w.userData.home.q).slerp(qT, k); w.updateWorldMatrix(true, true);
    });
  }
  G.ShieldWall = { PIVOT, lock, dock };
})(typeof window === 'undefined' ? globalThis : window);
