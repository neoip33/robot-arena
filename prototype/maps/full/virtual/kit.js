// 가상 장소 두 곳(강철 돔, 결승 인공섬)이 같이 쓰는 도구: 큰 면 묶기, 둥근 네모 둘레, 바닥, 간단한 배치 도우미. 단위 m
export const Q = Math.PI / 2;
// 엄폐물 목록 → 전투가 읽는 모양. 한 줄 = [종류, 이름, x, z, 돌림, [가로, 높이, 세로], 내구, 막는 비율, 부서짐]
export const coverList = OBJ => () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));

export function makeTools({ THREE, K }) {
  const C = THREE.Color;
  const bufs = () => ({ P: [], U: [], C: [], I: [] });
  const quad = (M, a, b, c, d, u0, v0, u1, v1, lo, hi = lo) => { const n = M.P.length / 3; M.P.push(...a, ...b, ...c, ...d); M.U.push(u0, v0, u1, v0, u1, v1, u0, v1); M.C.push(...lo, ...lo, ...hi, ...hi); M.I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const mesh = (M, mat, name) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(M.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(M.U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(M.C, 3)); g.setIndex(M.I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); if (name) m.name = name; return m; };
  const tone = (map, col = [1, 1, 1], o = {}) => { const m = new THREE.MeshToonMaterial({ map, gradientMap: K.grad, vertexColors: true, color: new C(...col), ...o }); m.userData.wet = 1; return m; };
  const flat = (map, col = [1, 1, 1], o = {}) => new THREE.MeshBasicMaterial({ map, vertexColors: true, color: new C(...col), ...o });
  // 바닥을 칸으로 나눠 깔고 꼭짓점 색으로 얼룩을 줌(무늬가 되풀이돼 보이지 않게)
  const floor = (parent, mat, x0, x1, z0, z1, step, tile, y, shade, name = 'floor') => { const M = bufs(); for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) { const a = Math.min(x1, x + step), b = Math.min(z1, z + step), n = M.P.length / 3; for (const [u, v] of [[x, b], [a, b], [a, z], [x, z]]) { M.P.push(u, y, v); M.U.push(u / tile, -v / tile); M.C.push(...shade(u, v)); } M.I.push(n, n + 1, n + 2, n, n + 2, n + 3); } const m = mesh(M, mat, name); m.userData.noMirror = true; parent.add(m); return m; };
  return { bufs, quad, mesh, tone, flat, floor };
}
// 둥근 네모 둘레: 반지름 hx·hz, 모서리 r. d 만큼 바깥으로 민 자리를 [x, z, 둘레 길이] 로 돌려줌(시계 방향, 북쪽 가운데에서 시작)
export function ringPath(hx, hz, r, step = 5) {
  const L = [], pts = [], arc = (cx, cz, a0) => { const n = Math.max(3, Math.round(r * Q / step)); for (let i = 0; i < n; i++) { const a = a0 + Q * i / n; pts.push([cx, cz, Math.cos(a), Math.sin(a)]); } }, line = (x0, z0, x1, z1, nx, nz) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / step)); for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * i / n - nx * r, z0 + (z1 - z0) * i / n - nz * r, nx, nz]); };
  line(0, -hz, hx - r, -hz, 0, -1); arc(hx - r, -hz + r, -Q); line(hx, -hz + r, hx, hz - r, 1, 0); arc(hx - r, hz - r, 0); line(hx - r, hz, -hx + r, hz, 0, 1); arc(-hx + r, hz - r, Q); line(-hx, hz - r, -hx, -hz + r, -1, 0); arc(-hx + r, -hz + r, Math.PI); line(-hx + r, -hz, 0, -hz, 0, -1);
  pts.push(pts[0]); let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], at = d => [p[0] + p[2] * (r + d), p[1] + p[3] * (r + d)]; if (i) { const o = L[i - 1].at(0), n = at(0); s += Math.hypot(n[0] - o[0], n[1] - o[1]); } L.push({ at, s, nx: p[2], nz: p[3] }); } return L;
}
