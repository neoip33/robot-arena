/* 부품 소켓(데이텀) 조립: CAD 어셈블리 구속 조건 방식
   - 부품마다 소켓 = 접합 위치 p + 바깥쪽 방향 축 n (모델 기준 좌표, 앞쪽 +z로 돌린 뒤, 배율 1)
     하체 waist_socket(위) · 바디 waist_mount(아래)·neck_socket(위)·arm_R/arm_L(옆)·back_R/back_L(등 위) · 머리 neck_mount(아래)
     무기·방패 mount_point(붙는 면). 무기는 소켓 축 반대쪽 끝면이 자동으로 붙는 면이 됨
   - models/sockets.json에 찍어 둔 값이 있으면 그 값을 쓰고, 없으면 모델 꼭짓점으로 자동 계산(경계 상자보다 정확: 맨 위·맨 아래 띠의 중심)
   - 소켓은 표면에서 부품 크기의 INSET만큼 안쪽에 두어, 두 소켓을 정확히 맞추면 부품끼리 살짝 겹쳐 맞물림
   - mate(): 자식 마운트 축을 부모 소켓 축의 반대로 돌리고(회전) 두 점을 일치(평행이동). 오차 0
   - collar(): 결합 지점의 어두운 금속 연결 고리(축·플랜지·볼트). 굵기는 맞닿는 두 면 중 좁은 쪽에 맞춤
   - 개발용 소켓 찍기 도구: prototype/socket-tool.html */
import * as T from 'three';

export const INSET = 0.025;      // 소켓을 표면 안쪽으로 넣는 비율(부품 높이 대비) → 겹침 = 두 부품 INSET 합
export const NAMES = { legs: ['waist_socket'], body: ['waist_mount', 'neck_socket', 'arm_R', 'arm_L', 'back_R', 'back_L'], head: ['neck_mount'], weapon: ['mount_point'], shield: ['mount_point'] };
export const WEAPON_SLOTS = ['arm_R', 'arm_L', 'back_R', 'back_L'];   // 무기 1~4번이 붙는 바디 소켓 순서

/** 그룹 안 모든 꼭짓점(그룹 기준 좌표). 많으면 고르게 솎음 */
export function verts(group, max = 40000) {
  group.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(group.matrixWorld).invert(), out = [], v = new T.Vector3(), m = new T.Matrix4();
  let total = 0; group.traverse(o => { if (o.isMesh) total += o.geometry.attributes.position.count; });
  const step = Math.max(1, Math.ceil(total / max));
  group.traverse(o => {
    if (!o.isMesh) return; m.multiplyMatrices(inv, o.matrixWorld); const P = o.geometry.attributes.position;
    for (let i = 0; i < P.count; i += step) { v.fromBufferAttribute(P, i).applyMatrix4(m); out.push(v.x, v.y, v.z); }
  });
  return new Float32Array(out);
}
function boxOf(V) { const b = new T.Box3(); const v = new T.Vector3(); for (let i = 0; i < V.length; i += 3) b.expandByPoint(v.set(V[i], V[i + 1], V[i + 2])); return b; }
/** 띠(축 방향 끝에서 frac 안)에 든 꼭짓점의 중심·폭. filt로 범위 제한 */
function band(V, axis, end, frac, size, filt) {
  const a = 'xyz'.indexOf(axis); let lim = end === 'max' ? -Infinity : Infinity;
  for (let i = 0; i < V.length; i += 3) { if (filt && !filt(V[i], V[i + 1], V[i + 2])) continue; lim = end === 'max' ? Math.max(lim, V[i + a]) : Math.min(lim, V[i + a]); }
  if (!isFinite(lim)) return null;
  const c = [0, 0, 0], mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; let n = 0;
  for (let i = 0; i < V.length; i += 3) {
    if (filt && !filt(V[i], V[i + 1], V[i + 2])) continue;
    if (Math.abs(V[i + a] - lim) > frac * size) continue;
    for (let k = 0; k < 3; k++) { c[k] += V[i + k]; mn[k] = Math.min(mn[k], V[i + k]); mx[k] = Math.max(mx[k], V[i + k]); } n++;
  }
  return { lim, c: c.map(x => x / n), w: Math.min(mx[0] - mn[0], mx[2] - mn[2]) || 0, wx: mx[0] - mn[0], wz: mx[2] - mn[2], n };
}
const S = (p, n, w) => ({ p: p.map(x => +x.toFixed(4)), n, ...(w != null ? { w: +w.toFixed(4) } : {}) });

/** 모델 꼭짓점으로 소켓 자동 계산 (찍어 둔 값이 없을 때의 초깃값) */
export function autoSockets(kind, V) {
  const b = boxOf(V), sz = b.getSize(new T.Vector3()), H = sz.y, ins = INSET * H, hw = sz.x / 2, cx = (b.min.x + b.max.x) / 2;
  const o = {};
  if (kind === 'legs') {
    // 허리: 가운데(폭의 60%) 안에서 가장 높은 띠의 중심
    const t = band(V, 'y', 'max', .06, H, x => Math.abs(x - cx) < hw * .6) || band(V, 'y', 'max', .06, H);
    o.waist_socket = S([t.c[0], t.lim - ins, t.c[2]], [0, 1, 0], t.w);
  } else if (kind === 'body') {
    const bt = band(V, 'y', 'min', .06, H, x => Math.abs(x - cx) < hw * .6) || band(V, 'y', 'min', .06, H);
    o.waist_mount = S([bt.c[0], bt.lim + ins, bt.c[2]], [0, -1, 0], bt.w);
    // 목: 몸통 가운데 조금 앞(깊이의 12%) 기둥에서 가장 높은 면. 등 뒤 혹 위에 머리가 얹혀 떠 보이지 않게
    const cz = (b.min.z + b.max.z) / 2 + sz.z * .12, rr = Math.max(hw * .22, sz.z * .12);
    const nk = band(V, 'y', 'max', .04, H, (x, y, z) => Math.hypot(x - cx, z - cz) < rr) || band(V, 'y', 'max', .05, H, x => Math.abs(x - cx) < hw * .3);
    o.neck_socket = S([cx, nk.lim - ins, cz], [0, 1, 0], nk.w);
    // 옆: 높이 45~90% 띠에서 가장 바깥 면의 중심
    const yb = y => y > b.min.y + H * .45 && y < b.min.y + H * .9;
    for (const [nm, sd] of [['arm_R', -1], ['arm_L', 1]]) {
      const s = band(V, 'x', sd > 0 ? 'max' : 'min', .06, sz.x, (x, y) => yb(y));
      o[nm] = S([s.lim - sd * ins, s.c[1], s.c[2]], [sd, 0, 0], Math.min(s.wz, H * .4));
    }
    // 등 위: 좌우 45% 지점의 윗면
    for (const [nm, sd] of [['back_R', -1], ['back_L', 1]]) {
      const x0 = cx + sd * hw * .45, s = band(V, 'y', 'max', .05, H, x => Math.abs(x - x0) < hw * .15);
      o[nm] = S([x0, s.lim - ins, s.c[2]], [0, 1, 0], s.w);
    }
    const g = shoulderGaps(V, b); if (g.length) o._gaps = g;
  } else if (kind === 'head') {
    const t = band(V, 'y', 'min', .08, H, x => Math.abs(x - cx) < hw * .6) || band(V, 'y', 'min', .08, H);
    o.neck_mount = S([t.c[0], t.lim + ins, t.c[2]], [0, -1, 0], t.w);
  } else {
    o.mount_point = contactSocket(V, [1, 0, 0]);
  }
  return o;
}
/** 무기·방패의 붙는 면: 방향 d(부품이 바디 쪽을 향한 방향)의 끝 띠 중심 */
export function contactSocket(V, d) {
  const b = boxOf(V), sz = b.getSize(new T.Vector3()), ax = Math.abs(d[0]) > .5 ? 'x' : Math.abs(d[1]) > .5 ? 'y' : 'z', a = 'xyz'.indexOf(ax), sg = d[a] > 0 ? 1 : -1;
  const L = sz[ax], s = band(V, ax, sg > 0 ? 'max' : 'min', .08, L);
  const p = s.c.slice(); p[a] = s.lim - sg * INSET * Math.max(sz.x, sz.y, sz.z) * .5;
  return S(p, d.slice(), s.w);
}
/** 바디 모델 안의 몸통-어깨 틈(옆으로 비어 있는 구간). 틈마다 가로 축 연결 핀을 끼움 */
export function shoulderGaps(V, b) {
  const sz = b.getSize(new T.Vector3()), H = sz.y, cx = (b.min.x + b.max.x) / 2, hw = sz.x / 2, N = 48, out = [];
  for (const sd of [-1, 1]) {
    const occ = new Array(N).fill(0), ys = new Array(N).fill(0), zs = new Array(N).fill(0);
    for (let i = 0; i < V.length; i += 3) {
      const y = V[i + 1]; if (y < b.min.y + H * .5 || y > b.min.y + H * .95) continue;
      const r = (V[i] - cx) * sd; if (r < 0) continue; const k = Math.min(N - 1, Math.floor(r / hw * N)); occ[k]++; ys[k] += y; zs[k] += V[i + 2];
    }
    // 가운데에서 바깥으로: 채워진 → 빈 칸(2칸 이상) → 다시 채워진
    let k = 0; while (k < N && occ[k]) k++; const g0 = k; while (k < N && !occ[k]) k++; const g1 = k;
    if (g0 > N * .15 && g1 < N && g1 - g0 >= 2) {
      let n = 0, y = 0, z = 0; for (let j = g1; j < Math.min(N, g1 + 6); j++) { n += occ[j]; y += ys[j]; z += zs[j]; }
      out.push({ x0: +(cx + sd * (g0 - 1.5) / N * hw).toFixed(4), x1: +(cx + sd * (g1 + 1.5) / N * hw).toFixed(4), y: +(y / n).toFixed(4), z: +(z / n).toFixed(4) });
    }
  }
  return out;
}

/** 자식을 부모 소켓에 맞물림. 모든 좌표는 자식의 부모(host) 기준. 결과 오차를 돌려줌
 *  child: 배율 k가 이미 들어간 Object3D, mount: 자식 모델 좌표의 마운트 {p,n}, sock: host 좌표의 소켓 위치·축 {p:Vector3,n:Vector3}, keepUp: 회전 대신 평행이동만 */
export function mate(child, mount, sock, keepUp) {
  const mp = new T.Vector3().fromArray(mount.p), mn = new T.Vector3().fromArray(mount.n).normalize();
  const want = sock.n.clone().normalize().negate();
  if (!keepUp) child.quaternion.setFromUnitVectors(mn, want); else child.quaternion.identity();
  const w = mp.clone().multiply(child.scale).applyQuaternion(child.quaternion);
  child.position.copy(sock.p).sub(w);
  child.updateMatrix();
  return mp.clone().applyMatrix4(child.matrix).distanceTo(sock.p);
}

/** 연결 고리: 축(가운데) + 플랜지 2장 + 볼트 6개. axis 방향, 가운데가 at */
const MATS = new Map();
export function collarMat(toon, grad, env) {
  const key = toon ? 'toon' : 'pbr'; if (MATS.has(key)) return MATS.get(key);
  const m = toon ? new T.MeshToonMaterial({ color: 0x4a5462, gradientMap: grad }) : new T.MeshStandardMaterial({ color: 0x2c333d, metalness: .9, roughness: .36, envMap: env || null, envMapIntensity: .8 });
  MATS.set(key, m); return m;
}
export function collar(at, axis, r, len, mat, opt = {}) {
  const g = new T.Group(); g.userData.collar = 1;
  const add = (geo, y) => { const m = new T.Mesh(geo, mat); m.position.y = y; m.castShadow = true; m.userData.collar = 1; g.add(m); return m; };
  add(new T.CylinderGeometry(r, r, len, 16), 0);
  if (!opt.pin) {
    const ft = Math.max(.012, len * .14);
    add(new T.CylinderGeometry(r * 1.45, r * 1.45, ft, 20), len / 2 - ft / 2);
    add(new T.CylinderGeometry(r * 1.45, r * 1.45, ft, 20), -len / 2 + ft / 2);
    const bg = new T.CylinderGeometry(r * .16, r * .16, ft * 1.6, 6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; for (const y of [len / 2 - ft / 2, -len / 2 + ft / 2]) { const b = add(bg, y); b.position.x = Math.cos(a) * r * 1.2; b.position.z = Math.sin(a) * r * 1.2; } }
  } else add(new T.SphereGeometry(r * 1.15, 14, 10), len / 2), add(new T.SphereGeometry(r * 1.15, 14, 10), -len / 2);
  g.position.copy(at); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.clone().normalize());
  return g;
}
