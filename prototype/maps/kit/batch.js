/* 여러 채를 한 번에 그리기 — 개발 3팀, 2026-12-23 (윤호 "너무 끊긴다 최적화 해야할듯")
     const B = makeBatch(THREE, 부모); B.add(열쇠, 묶음) 여러 번 → B.build()
     B.drop(열쇠)   그 건물이 부서지거나 움직이기 시작하면 묶음에서 빼고 원래 조각을 다시 보이게 함
   원래 조각은 안 보이게만 하고 남겨 둠: 카메라·물리 상자 계산과 재질 톤이 그 조각을 읽음.
   색과 진하기만 다른 반투명 빛은 꼭짓점 색(RGBA)으로 옮겨 재질 하나로 합침 */
export function makeBatch(THREE, parent) {
  const items = [], where = new Map(), meshes = [];
  const add = (key, group) => items.push([key, group]);
  const glowish = M => M.isMeshBasicMaterial && M.transparent && !M.depthWrite && !M.vertexColors && !M.alphaTest;
  function build() {
    parent.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(parent.matrixWorld).invert(), bins = new Map(), m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
    for (const [key, group] of items) { where.set(key, { objs: [], cuts: [] });
      group.traverse(o => { const M = o.material; if (!o.isMesh || o.isInstancedMesh || !o.visible || o.children.length || Array.isArray(M) || o.userData.keep) return; const g = o.geometry, gl = glowish(M);
        if (M.transparent && !gl) return;   // 겹치는 순서가 중요한 반투명 판은 그대로
        const k = (gl ? ['빛', M.map ? M.map.uuid : '', M.blending, M.side, M.fog, M.depthTest, M.polygonOffset, M.customProgramCacheKey()].join() : [M.uuid, ['normal', 'uv', 'color'].map(a => g.attributes[a] ? g.attributes[a].itemSize : 0)].join()) + '|' + o.renderOrder;
        if (!bins.has(k)) bins.set(k, { gl, list: [] }); bins.get(k).list.push([key, o]); }); }
    for (const { gl, list } of bins.values()) { if (list.length < 2) continue; const M0 = list[0][1].material, A0 = list[0][1].geometry.attributes, uses = { normal: !gl && !!A0.normal, uv: !!A0.uv, color: gl || !!A0.color }, cs = gl ? 4 : uses.color ? A0.color.itemSize : 0;
      let nv = 0, ni = 0; for (const [, o] of list) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = uses.normal && new Float32Array(nv * 3), U = uses.uv && new Float32Array(nv * 2), C = cs && new Float32Array(nv * cs), I = new Uint32Array(ni); let p = 0, q = 0;
      const geo = new THREE.BufferGeometry();
      for (const [key, o] of list) { const g = o.geometry, a = g.attributes, n = a.position.count, M = o.material; m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4); const flip = m4.determinant() < 0;
        for (let i = 0; i < n; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(m4).toArray(P, (p + i) * 3); if (N) v.fromBufferAttribute(a.normal, i).applyMatrix3(n3).normalize().toArray(N, (p + i) * 3); if (U && a.uv) { U[(p + i) * 2] = a.uv.getX(i); U[(p + i) * 2 + 1] = a.uv.getY(i); }
          if (gl) { C[(p + i) * 4] = M.color.r; C[(p + i) * 4 + 1] = M.color.g; C[(p + i) * 4 + 2] = M.color.b; C[(p + i) * 4 + 3] = M.opacity; } else if (C) for (let j = 0; j < cs; j++) C[(p + i) * cs + j] = a.color.getComponent(i, j); }
        const k = g.index ? g.index.count : n; for (let i = 0; i < k; i++) { const j = flip ? i - i % 3 + 2 - i % 3 : i; I[q + i] = p + (g.index ? g.index.getX(j) : j); }
        const w = where.get(key); w.objs.push(o); w.cuts.push([geo, q, k]); p += n; q += k; }
      geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); if (N) geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (U) geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (C) geo.setAttribute('color', new THREE.BufferAttribute(C, cs)); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.computeBoundingSphere();
      let mat = M0; if (gl) { mat = M0.clone(); mat.color.set(0xffffff); mat.opacity = 1; mat.vertexColors = true; mat.onBeforeCompile = M0.onBeforeCompile; mat.customProgramCacheKey = M0.customProgramCacheKey; }   // 복사하면 가림막 비우기 셰이더가 빠지므로 다시 닮
      const m = new THREE.Mesh(geo, mat); m.name = 'batch'; m.renderOrder = list[0][1].renderOrder; m.userData.keep = m.userData.merged = true; meshes.push(m); }
    for (const m of meshes) parent.add(m); for (const w of where.values()) for (const o of w.objs) { o.visible = false; o.updateMatrix(); o.matrixAutoUpdate = false; } return meshes; }
  function drop(key) { const w = where.get(key); if (!w) return; where.delete(key); for (const o of w.objs) { o.visible = true; o.matrixAutoUpdate = true; }
    for (const [geo, s, n] of w.cuts) { geo.index.array.fill(0, s, s + n); geo.index.addUpdateRange(s, n); geo.index.needsUpdate = true; } }   // 한 점으로 모인 삼각형은 그려지지 않음
  return { add, build, drop, meshes };
}
