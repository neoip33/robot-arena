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
// 기준 부품(std)의 비율(윤호 2026-12-25 "관제 모듈 반 이하로", "하체 크기를 좀 더 키워"). 전투·격납고(assembly-3d.html), 로비(lobby-robot.js), 월드맵(world-holo.js)이 같이 씀. 보스는 1
export const LEG_K = { 이족: 1.25, '4족': 1.15, 캐터필러: 1.15 };   // 하체. 이족은 다리가 가늘고 발 간격이 좁아 더 키우고, 이미 바디보다 두 배 넓은 4족·캐터필러는 길에 끼지 않게 덜 키움
export const HEAD_K = .35;       // 관제 모듈(예전 .7의 절반). 맞는 면적은 이 값이 아니라 std.json 피탄_계수
const HEAD0 = .7, MAST = 1.6, ROOF = .12;   // 모델이 전제로 한 배율 · 정찰 센서 기둥을 위로 늘이는 몫 · 포탑 지붕 위로 올리는 높이
/** 관제 모듈을 목 소켓에 앉히기: 작은 모듈이 어깨·등 장갑 사이에 낮게 들어감. neck = 목 소켓의 피벗(host 좌표 원점), k = 바디 배율, turret = 포탑형 지붕 위 관측 장비인지
 *  가슴에 박힌 바이저(glass)는 목이 아니라 제 자리에서 줄이고, 정찰의 센서 기둥은 가늘고 높게 남겨 장갑 너머를 봄 */
export function seatHead(g, mount, turret, k = 1) {
  g.scale.setScalar(HEAD_K * k);
  const v = g.getObjectByName('glass'); if (v) v.position.multiplyScalar(HEAD0 / HEAD_K);
  for (const n of ['armor_ear_L', 'armor_ear_R']) { const e = g.getObjectByName(n); if (e) { e.scale.y = MAST; e.position.y = .42 * (1 - MAST); } }
  return mate(g, mount, { p: new T.Vector3(0, turret ? ROOF * k : 0, 0), n: new T.Vector3(0, 1, 0) }, true);
}
export const WEAPON_SLOTS = ['arm_R', 'arm_L', 'back_R', 'back_L'];   // 무기 1~4번이 붙는 바디 소켓 순서
// 지붕 받침이 있는 바디(포탑형 모아이): 1·2 옆, 3·4 지붕, 5·6 아래 보조(캐터필러에 올렸을 때)
export const slotsOf = sk => sk && sk.roof_R ? ['arm_R', 'arm_L', 'roof_R', 'roof_L', 'aux_R', 'aux_L'] : WEAPON_SLOTS;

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

/* ───── 절차적 서브 파츠(2026-12-22 윤호 지시: 연결부를 묵직하게, 무기가 떠 보이지 않게, 등급·장갑마다 실루엣 차이) ─────
   모두 코드로 만드는 어두운 금속 덩어리. userData.collar=1(끌기·광선 검사에서 빠짐). 크기는 붙는 부품 크기에 비례 */
export function addonMat(toon, grad, env) {
  const key = 'addon' + (toon ? 'T' : 'P'); if (MATS.has(key)) return MATS.get(key);
  const m = toon ? new T.MeshToonMaterial({ color: 0x67717e, gradientMap: grad }) : new T.MeshStandardMaterial({ color: 0x4d5660, metalness: .75, roughness: .42, envMap: env || null, envMapIntensity: .8 });
  MATS.set(key, m); return m;
}
export function glowMat(color) { const key = 'glow' + color; if (!MATS.has(key)) MATS.set(key, new T.MeshBasicMaterial({ color })); return MATS.get(key); }
const part = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.userData.collar = 1; g.add(m); return m; };
const grp = () => { const g = new T.Group(); g.userData.collar = 1; return g; };

/** 허리 회전 터렛 링: 두꺼운 링(위·아래 테), 둘레 볼트 요철, 가운데 홈, 양옆 유압 피스톤(링 옆 → 아래 하체 쪽).
 *  at: 링 가운데, r: 링 반지름, h: 링 높이, drop: 피스톤이 내려가는 길이(하체 쪽), lx: 피스톤 아래 끝의 옆 거리(하체 윗면 가장자리) */
export function turretRing(at, r, h, drop, mat, mat2, lx = r * 1.75) {
  const g = grp();
  part(g, new T.CylinderGeometry(r, r * 1.04, h, 28), mat);                                   // 몸통 링
  part(g, new T.CylinderGeometry(r * 1.12, r * 1.12, h * .22, 28), mat2, 0, h * .39);         // 위 테
  part(g, new T.CylinderGeometry(r * 1.14, r * 1.14, h * .22, 28), mat2, 0, -h * .39);        // 아래 테
  part(g, new T.TorusGeometry(r * 1.01, h * .07, 6, 28), mat, 0, 0).rotation.x = Math.PI / 2;  // 가운데 홈 띠
  const bg = new T.CylinderGeometry(r * .07, r * .07, h * .16, 6);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; for (const y of [h * .39, -h * .39]) { const b = part(g, bg, mat, Math.cos(a) * r * 1.13, y, Math.sin(a) * r * 1.13); b.rotation.z = Math.PI / 2; b.rotation.y = -a; } }   // 볼트 머리(바깥을 향함)
  // 유압 피스톤 2개: 링 옆 위쪽 고정점 → 아래 바깥쪽(하체 위) 고정점. 바깥 실린더(굵음) + 크롬 막대(가늘음) + 양 끝 눈 고리
  const chrome = mat2;
  for (const sd of [-1, 1]) {
    const a = new T.Vector3(sd * r * 1.16, h * .2, 0), b = new T.Vector3(sd * lx, -h * .5 - drop, 0), L = a.distanceTo(b), dir = b.clone().sub(a).normalize();
    const pg = grp(); pg.position.copy(a); pg.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir); g.add(pg);
    const rr = Math.max(.022, r * .11);
    part(pg, new T.CylinderGeometry(rr, rr, L * .55, 10), mat, 0, -L * .3);            // 실린더
    part(pg, new T.CylinderGeometry(rr * .5, rr * .5, L * .5, 8), chrome, 0, -L * .72); // 막대
    part(pg, new T.CylinderGeometry(rr * 1.25, rr * 1.25, L * .06, 10), mat2, 0, -L * .05);
    for (const y of [0, -L]) part(pg, new T.SphereGeometry(rr * 1.05, 10, 8), mat2, 0, y);   // 눈 고리
  }
  g.position.copy(at); return g;
}

/** 무기 마운트 암: 바디 표면 받침판 → 기둥 → 힌지 관절(가로 원통) + 옆에 작은 탄약 상자와 급탄 줄.
 *  모두 n(바디 바깥 방향)을 따라. len: 기둥 길이(무기가 그만큼 떨어져 붙음), r: 기둥 굵기, side: 탄약 상자를 둘 쪽 방향(n과 수직) */
export function mountArm(n, len, r, side, mat, mat2) {
  const g = grp(); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n.clone().normalize());
  part(g, new T.CylinderGeometry(r * 2.1, r * 2.3, r * .7, 8), mat2, 0, r * .1);                  // 받침판(팔각)
  const bg = new T.CylinderGeometry(r * .22, r * .22, r * .5, 6);
  for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * Math.PI * 2; part(g, bg, mat, Math.cos(a) * r * 1.65, r * .45, Math.sin(a) * r * 1.65); }
  part(g, new T.CylinderGeometry(r, r * 1.15, len * .78, 10), mat, 0, len * .42);                  // 기둥
  part(g, new T.CylinderGeometry(r * .7, r * .7, len * .25, 8), mat2, 0, len * .72);               // 목(받침 축)
  const hinge = part(g, new T.CylinderGeometry(r * 1.05, r * 1.05, r * 3.2, 12), mat, 0, len * .9); hinge.rotation.z = Math.PI / 2;   // 힌지 관절
  for (const sx of [-1, 1]) part(g, new T.CylinderGeometry(r * .5, r * .5, r * .3, 10), mat2, sx * r * 1.7, len * .9).rotation.z = Math.PI / 2;  // 힌지 핀 머리
  // 탄약 상자: 기둥 옆(side 방향), 바디 표면 가까이. side는 g 기준으로 돌려 넣음
  const s = side.clone().applyQuaternion(g.quaternion.clone().invert()).setY(0); if (s.lengthSq() < 1e-6) s.set(1, 0, 0); s.normalize();
  const bx = grp(); bx.position.copy(s.clone().multiplyScalar(r * 3.1)).setY(len * .38); bx.rotation.y = Math.atan2(s.x, s.z); g.add(bx);
  part(bx, new T.BoxGeometry(r * 3.2, len * .55, r * 2.4), mat2);
  part(bx, new T.BoxGeometry(r * 3.4, len * .07, r * 2.6), mat, 0, len * .3);                    // 뚜껑 테
  part(bx, new T.BoxGeometry(r * .5, len * .3, r * .3), mat, r * .9, 0, r * 1.25);               // 손잡이
  const belt = part(g, new T.CylinderGeometry(r * .32, r * .32, r * 3.2, 6), mat, s.x * r * 1.6, len * .66, s.z * r * 1.6); belt.rotation.z = Math.PI / 2; belt.rotation.y = Math.atan2(-s.z, s.x);   // 급탄 줄
  return g;
}

/** 바디 겉에 덧붙일 자리: 모델 표면에 광선을 쏴서 맞은 점과 면 방향(떠 보이지 않게). 어깨 윗면 좌우·등 윗면·등 뒷면 가운데. 바디 모델 좌표(배율 1) */
const RC = new T.Raycaster();
function surf(group, o, d) {
  RC.set(new T.Vector3(...o), new T.Vector3(...d).normalize()); RC.far = 100;
  const h = RC.intersectObject(group, true).find(x => x.object.isMesh); if (!h) return null;
  const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : new T.Vector3(...d).negate();
  if (n.dot(new T.Vector3(...d)) > 0) n.negate();
  return { p: h.point.toArray().map(x => +x.toFixed(4)), n: n.toArray().map(x => +x.toFixed(4)) };
}
export function addonSpots(V, group) {
  const b = boxOf(V), sz = b.getSize(new T.Vector3()), hw = sz.x / 2, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, top = b.max.y + 1;
  group.updateMatrixWorld(true);
  const o = { size: sz.toArray(), cx, cz };
  for (const [nm, sd] of [['shR', -1], ['shL', 1]]) o[nm] = surf(group, [cx + sd * hw * .7, top, cz], [0, -1, 0]);
  o.backTop = surf(group, [cx - hw * .28, top, cz - sz.z * .22], [0, -1, 0]);
  o.back = surf(group, [cx, b.min.y + sz.y * .58, b.min.z - 1], [0, 0, 1]);
  return o;
}
const orient = (g, s, from) => { g.position.fromArray(s.p); g.quaternion.setFromUnitVectors(from, new T.Vector3().fromArray(s.n).normalize()); };
/** 반응장갑 블록 무리(어깨 위). 판 위에 cols×rows 벽돌, 바깥으로 기울임 */
export function eraBlocks(at, sd, w, cols, rows, mat, mat2) {
  const g = grp(); orient(g, at, new T.Vector3(0, 1, 0)); g.translateY(-w * .06);
  const bw = w / cols, bd = w * .8 / rows, bh = w * .2;
  part(g, new T.BoxGeometry(w * 1.08, bh * 1.2, w * .88), mat, 0, -bh * .15);   // 받침판(아래 일부는 묻힘)
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) part(g, new T.BoxGeometry(bw * .86, bh, bd * .86), mat2, (i - (cols - 1) / 2) * bw, bh * .85, (j - (rows - 1) / 2) * bd);
  return g;
}
/** 덧댐 장갑판 1장(어깨 위, 경사) */
export function appliquePlate(at, sd, w, mat, mat2) {
  const g = grp(); orient(g, at, new T.Vector3(0, 1, 0)); g.translateY(-w * .12);   // 표면 요철에 얹혀 뜨지 않게 살짝 묻음
  part(g, new T.BoxGeometry(w, w * .3, w * .9), mat2, 0, w * .02);
  for (const x of [-1, 1]) for (const z of [-1, 1]) part(g, new T.CylinderGeometry(w * .05, w * .05, w * .06, 6), mat, x * w * .38, w * .18, z * w * .34);
  return g;
}
/** 안테나: 받침 상자 + 가는 막대 + 끝 불빛 */
export function antenna(at, len, mat, tipMat) {
  const g = grp(); g.position.fromArray(at.p); const r = len * .025;   // 안테나는 면 방향과 상관없이 위로
  part(g, new T.BoxGeometry(r * 6, r * 4, r * 6), mat, 0, r * 2);
  part(g, new T.CylinderGeometry(r * .5, r, len, 6), mat, 0, len / 2 + r * 3);
  part(g, new T.SphereGeometry(r * 1.6, 8, 6), tipMat, 0, len + r * 3);
  g.rotation.x = -.18; part(g, new T.BoxGeometry(r * 7, r * 8, r * 7), mat, 0, -r * 2); return g;
}
/** 방열 덕트: 등 뒷면에서 뒤(-z)로 튀어나온 통 + 가로 날개(루버) */
export function heatDuct(at, w, h, mat, mat2) {
  const g = grp(); orient(g, at, new T.Vector3(0, 0, -1)); const d = w * .45;
  part(g, new T.BoxGeometry(w, h, d * 1.6), mat, 0, 0, -d * .3);   // 뒤쪽 일부는 바디 안으로 묻힘
  for (let i = 0; i < 5; i++) { const l = part(g, new T.BoxGeometry(w * .9, h * .07, d * .55), mat2, 0, -h * .4 + i * h * .2, -d - d * .1); l.rotation.x = .5; }
  return g;
}
/** 등 윗면 자리의 좌우 반대편(두 번째 안테나) */
addonSpots.mirror = (group, s, cx = 0) => s ? surf(group, [2 * cx - s.p[0], 99, s.p[2]], [0, -1, 0]) : null;
