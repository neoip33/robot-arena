// 서울 3번 칸 "꺼진 시장" 전장: 동대문역사문화공원 네거리와 DDP 앞(밤). 칸 조건은 docs/stages/0-cells.md
// 자리: 전장 가운데 = 동경 127.008343, 북위 37.565517 (장충단로와 을지로가 만나는 네거리 남동쪽, 옛 고층 상가 블록). 지도를 -26도 돌려 화면 위쪽 = 북동 26도
//   이 자리에서만 DDP(바로 뒤 65m)와 패션몰 줄(왼쪽 길 건너), 흥인지문(장충단로 끝)이 한 화면에 들어옴. 건물 자리·윤곽·높이는 실제 지도(seoul-dongdaemun.json)
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 127.008343 --lat 37.565517 --rot -26 --r 680 --south 200 --dem 6500 --step 200 --kind 두타=glass --kind 현대시티=stone --kind 헬로=punch --kind 밀리오레=stone --kind 굿모닝=fin --out prototype/maps/full/seoul-dongdaemun.json
// 고증
//   DDP: 최고 높이 29m, 지상 4층, 알루미늄 판 45,133장(실측, 서울시·삼성물산). 윤곽 약 170×275m(지도). 곳마다 다른 높이 13~29m(물결), 가로 틈과 처마 모양, 판 크기(1~2m)는 추정
//   흥인지문: 문루 정면 5칸·측면 2칸 우진각 2층, 가운데 칸 7.12m·옆 칸 3.63m와 3.8m, 도성 안쪽 홍예 너비 5.44m·높이 5.3m(실측, 논문). 돌축대 높이 8m·폭 34m, 지붕 높이는 추정. 옹성은 지도 윤곽의 반원(반지름 약 21m)
//     실제로는 620m 밖이고 길이 굽어 두타 뒤로 숨음. 굽은 장충단로를 펴서 길 끝(약 380m)에 두고, 문도 길과 함께 돌림. 크기는 그대로
//   두타 156m 34층(실측). 밀리오레 자리 91m, 헬로apm 자리 63m, 굿모닝시티 자리 77m, 현대시티아울렛 자리 100m(지도 자료). 간판은 모두 지어낸 상호
//   에이피엠플레이스(55m)와 던던(68m) 자리는 전장 안이라 무너진 것으로 보고 낮은 상가만 남김
// DDP와 흥인지문은 싸움터 밖 배경이고 부서지지 않음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/seoul-dongdaemun.js
import { makePlaceKit } from '../kit/place-kit.js';
import station from '../seoul-real/place-station.js';
const Q = Math.PI / 2, V = import.meta.url;
// 낮은 상가: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상] (한 칸 3.2m, 높이 4 + 3.2×위층. 모두 4족이 오름)
const BLD = [[15, -4, 5, 4, 1, 3, 1], [14, 36, 5, 5, 2, 1, 1], [-57.6, 20, 4, 5, 1, 3, 1], [57.6, 14, 4, 5, 1, 4, 0], [57.6, 47, 4, 4, 2, 3, 1], [57.6, -28, 4, 3, 1, 1, 1]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4], BOX = [6.5, 2.6, 2.6];
const OBJ = [
  ['citybus', '멈춰 선 버스', -44, -8, Q + .1, BUS, 220, .85], ['citybus', '멈춰 선 버스', -16, -30, .14, BUS, 220, .85], ['citybus', '멈춰 선 버스', -26, 22, Q - .22, BUS, 220, .85],
  ['lattice', '붉은 감시탑', -37.3, -46, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', 30.7, 21, 0, TWR, 150, .4],
  ['jersey', '콘크리트 방호벽', -12.6, 5.5, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 14.2, -31.5, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 29.9, -24, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -44.9, 46.9, -.1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -5, 47.9, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 12.6, -54.3, 0, JER, 80, .3],
  ['container', '도매 물류 컨테이너', 14.5, 15.5, .05, BOX, 300, 1], ['container', '도매 물류 컨테이너', -60.7, -38.2, 0, BOX, 300, 1], ['container', '도매 물류 컨테이너', 24.1, 36.6, Q, BOX, 300, 1],
  ['car', '불탄 승용차', -34, -24, .7, CAR, 80, .45], ['car', '버려진 승용차', 24.9, 1.1, 1.7, CAR, 80, .45], ['van', '원단 나르던 승합차', 30.1, -30.4, .3, [4, 2.4, 2.2], 80, .45], ['crates', '점령군 물자 상자', -13.4, 25.2, .2, [4, 1.8, 2], 80, .45], ['car', '버려진 승용차', -9.2, -51.8, 1.2, CAR, 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 31 + i * 7, hurt }]);

/* ── DDP: 지도 윤곽을 따라 도는 고리마다 벌어졌다 오므라드는 단면을 세워 이음. 높이와 가로 틈이 물결침 ── */
function ddp(ctx, P, out) {
  const { THREE, K, groups } = ctx, { q } = P, sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // 윤곽을 3m 간격으로 다시 찍고 부드럽게
  let R = []; for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k < n; k++) R.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }
  const N = R.length; for (let t = 0; t < 8; t++) R = R.map((p, i) => { const a = R[(i + N - 1) % N], b = R[(i + 1) % N]; return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4]; });
  let ar = 0; R.forEach((p, i) => { const b = R[(i + 1) % N]; ar += p[0] * b[1] - b[0] * p[1]; }); if (ar < 0) R.reverse();   // 면적이 +면 안쪽 = (-tz, tx)
  const nrm = R.map((p, i) => { const a = R[(i + N - 2) % N], b = R[(i + 2) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  let W = R.map((p, i) => { let m = 26; for (const o of R) { const d = [o[0] - p[0], o[1] - p[1]], s = d[0] * nrm[i][0] + d[1] * nrm[i][1]; if (s > .5) m = Math.min(m, (d[0] ** 2 + d[1] ** 2) / (2 * s)); } return Math.max(3, m * .9); }); for (let t = 0; t < 6; t++) W = W.map((w, i) => Math.min(w, (W[(i + N - 1) % N] + w * 2 + W[(i + 1) % N]) / 4));
  // 지붕 높이: 네거리 쪽 뱃머리 29m, 옆으로 16m까지 내려갔다가 동쪽 팔에서 다시 23m로 오르고 끝에서 낮아짐. 북쪽 덩이 25m
  const g2 = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / r / r), H = (x, z) => 13 + 16 * g2(x, z, 2, -108, 44) + 12 * g2(x, z, 45, -230, 55) + 10 * g2(x, z, 102, -132, 30);
  const len = [0]; for (let i = 1; i <= N; i++) len.push(len[i - 1] + Math.hypot(R[i % N][0] - R[i - 1][0], R[i % N][1] - R[i - 1][1]));
  const per = len[N], A = 11, ROW = 4 + A + 1, pts = [], dep = [], dep2 = [], wave = (s, n, f) => Math.sin(s / per * Math.PI * 2 * n + f);
  for (let i = 0; i < N; i++) { let last; const [x, z] = R[i], n = nrm[i], h = H(x + n[0] * W[i], z + n[1] * W[i]), s = len[i], d = sm(-.35, .35, wave(s, 5, .9) + .5 * wave(s, 3, 2.1)) , ys = h * (.27 + .1 * wave(s, 4, .3) + .05 * wave(s, 9, 1)), gap = .12 + d * h * .13; dep.push(d);
    const at = (o, y) => [x + n[0] * o, y, z + n[1] * o], bul = -1.4 - 1.6 * d, row = [at(3.6, 0), at(1.2, ys * .55), at(-.4, ys), at(-.4 + 4.4 * d, ys + .05), at(-.4 + 4.4 * d + bul * .1, ys + gap), at(bul, ys + gap + .05)].slice(0, 6);
    for (let k = 1; k <= A; k++) { const a = k / A * Q; const o = bul + (W[i] - bul) * (1 - Math.cos(a)) ** .9, y = ys + gap + (h - ys - gap) * Math.sin(a) ** .92; if (k === 5) { const e = sm(-.1, .5, -n[1]) * sm(-22, 2, x) * (1 - sm(62, 84, x)) + sm(.1, .6, wave(s, 6, 2.2)) * (z < -150 ? 1 : 0), [bo, by] = last, m = [(bo + o) / 2, (by + y) / 2]; dep2.push(e); row.push(at(bo + 2.2 * e, by), at(bo + 2.2 * e, by + (m[1] - by) * 1.3 * e + .05), at(bo - 1.3 * e + .02, by + (m[1] - by) * 1.3 * e + .1)); } row.push(at(o, y)); last = [o, y]; } pts.push(row); }
  // 알루미늄 판: 어긋나게 쌓인 가로 판, 군데군데 구멍 뚫린 판(밤에 안쪽 불빛이 샘)
  const TL = 14, S = 1024, rows = 16, draw = lit => K.canvasTex(S, S, g => { const q = K.rnd(88); g.fillStyle = lit ? '#000' : '#868d95'; g.fillRect(0, 0, S, S); const rh = S / rows; for (let r = 0; r < rows; r++) { let x = -q() * 60; while (x < S) { const w = 130 + q() * 110, v = 160 + q() * 11 | 0, pf = .5 + .5 * Math.sin((x + w / 2) / S * 12.566 + r * .5) * Math.sin(r / rows * 6.283 + 1), on = q() < pf * 1.3, dir = q() < .5, dead = q() < 0, k = q();
      if (!lit) { g.fillStyle = dead ? '#1a1c1f' : `rgb(${v},${v + 5},${v + 11})`; g.fillRect(x + 2, r * rh + 2, w - 3.5, rh - 3.5); if (!dead) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 2, r * rh + 2, w - 3.5, 2); } }
      if (lit && on && !dead) { g.fillStyle = `rgba(165,198,245,${.8 * pf * pf * (.62 + .38 * k)})`; g.fillRect(x + 2, r * rh + 2, w - 3.5, rh - 3.5); } if (lit && q() < .12) { g.fillStyle = 'rgba(225,238,255,.85)'; g.fillRect(x + 2, r * rh + rh - 5, w - 3, 4); } if (on && !dead) for (let a = 6; a < w - 6; a += 9) for (let b = 7; b < rh - 5; b += 9) { const t = dir ? a / w : 1 - a / w, s = 1.2 + 2.4 * t; g.fillStyle = lit ? `rgba(${200 + 40 * k | 0},${222},255,${.25 + .7 * t * k})` : '#30353b'; g.fillRect(x + a, r * rh + b, s, s); } x += w; } } }, { linear: true, repeat: true });
  const skin = P.tone(draw(0), [.98, 1, 1.05], { side: THREE.DoubleSide }), M = P.bufs(), G = P.bufs(), I = P.bufs();
  const blast = [[56, 11, -66, 7], [78, 14, -84, 6]], hit = c => blast.some(([x, y, z, r]) => Math.hypot(c[0] - x, c[1] - y, c[2] - z) < r * (.75 + q() * .4));
  const uN = Math.round(per / TL), push = (B, a, b, c, d, ua, ub, va, vb, ca, cb, cc = cb, cd = ca) => { const n = B.P.length / 3; B.P.push(...a, ...b, ...c, ...d); B.U.push(ua, va, ub, va, ub, vb, ua, vb); B.C.push(...ca, ...cb, ...cc, ...cd); B.I.push(n, n + 2, n + 1, n, n + 3, n + 2); };
  const uv = pts.map(row => { let v = 0; return row.map((p, k) => v += k ? Math.hypot(...p.map((c, j) => c - row[k - 1][j])) / TL : 0); });
  // 밝기: 땅에서 올려 비추는 빛 + 틈에서 새는 빛
  const sh = (i, k) => { const y = pts[i][k][1], h = pts[i][19][1], base = .27 + .42 * Math.exp(-y / 6), slit = k >= 5 ? .75 * dep[i] * Math.exp(-(k - 5) / 1.8) : k === 2 ? .5 * dep[i] : k > 6 && k < 10 ? .3 * dep2[i] : 0, more = k >= 12 ? .55 * dep2[i] * Math.exp(-(k - 12) / 1.5) : 0, top = .16 * (y / h), v = (base + slit + more) * (1 - top); return [v * (1 + slit * .1), v, v * (1.04 - slit * .22)]; };
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, ua = len[i] / per * uN, ub = len[i + 1] / per * uN, a = pts[i], b = pts[j]; for (let k = 0; k < a.length - 1; k++) { const c = a[k].map((v, m) => (v + b[k + 1][m]) / 2);
      if (k === 3 || k === 10) { const D2 = k === 3 ? dep : dep2, C = k === 3 ? [1.25, .98, .62] : [.72, .95, 1.15], f = i => C.map(v => v * (.25 + .75 * D2[i])); if (Math.max(D2[i], D2[j]) > .04) { push(G, a[k], b[k], b[k + 1], a[k + 1], i / 4, (i + 1) / 4, .02, .98, f(i), f(j)); continue; } }
      if (k > 4 && hit(c)) { const inn = p => [p[0] + nrm[i][0] * 1.8, p[1] - 1, p[2] + nrm[i][1] * 1.8]; push(I, inn(a[k]), inn(b[k]), inn(b[k + 1]), inn(a[k + 1]), 0, 1, 0, 1, [.05, .05, .06], [.09, .07, .06]); if (i % 2) P.tube([inn(a[k]), inn(a[k + 1])].map(p => [p[0] - nrm[i][0], p[1] + .5, p[2] - nrm[i][1]]), .16, [.34, .3, .27], 4); continue; }
      push(M, a[k], b[k], b[k + 1], a[k + 1], ua, ub, uv[i][k], uv[j][k + 1], sh(i, k), sh(j, k), sh(j, k + 1), sh(i, k + 1)); } }
  // 지붕을 흐르는 빛줄 둘
  for (const [n, f, k0, amp, c] of [[2, 2.6, 15.6, 1.8, [1.05, .95, .75]]]) { const at = (i, o) => { const v = k0 + amp * wave(len[i], n, f) + o, k = Math.floor(v), t = v - k, a = pts[i][k], b = pts[i][k + 1]; return [a[0] + (b[0] - a[0]) * t - nrm[i][0] * .2, a[1] + (b[1] - a[1]) * t + .22, a[2] + (b[2] - a[2]) * t - nrm[i][1] * .2]; }; for (let i = 0; i < N; i++) { const j = (i + 1) % N, on = i => Math.max(0, .35 + wave(len[i], n * 2, f * 2)), e = on(i), w = on(j), p = at(i, 0); if (e + w < .05 || blast.some(b => Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]) < b[3] + 2)) continue; push(G, p, at(j, 0), at(j, .08), at(i, .08), .1, .1, .5, .5, c.map(v => v * Math.min(1, e)), c.map(v => v * Math.min(1, w))); } }
  // 꼭대기 뚜껑
  { const top = pts.map(r => r[r.length - 1]), n0 = M.P.length / 3; top.forEach((p, i) => { M.P.push(...p); M.U.push(p[0] / TL, p[2] / TL); M.C.push(.52, .53, .56); }); for (const t of THREE.ShapeUtils.triangulateShape(top.map(p => new THREE.Vector2(p[0], p[2])), [])) { const [a, b, c] = t.map(k => top[k]), up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0; M.I.push(...(up ? t : [t[0], t[2], t[1]]).map(k => k + n0)); } }
  // 틈 안쪽: 유리벽 세로살과 층, 천장 빛
  const win = K.canvasTex(256, 64, g => { const l = g.createLinearGradient(0, 0, 0, 64); l.addColorStop(0, '#fff'); l.addColorStop(.35, '#d8d8d8'); l.addColorStop(1, '#6a6a6a'); g.fillStyle = l; g.fillRect(0, 0, 256, 64); const q = K.rnd(7); for (let i = 0; i < 8; i++) { if (q() < .3 && i) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(i * 32, 8, 32, 56); } g.fillStyle = '#2a2a2c'; g.fillRect(i * 32 - 1, 6, 3, 58); } g.fillRect(0, 40, 256, 3); }, { linear: true, repeat: true });
  const glow = new THREE.MeshBasicMaterial({ map: win, vertexColors: true, side: THREE.DoubleSide }); for (const [B, mt, nm] of [[M, skin, 'ddp'], [G, glow, 'ddpGlow'], [I, P.tone(draw(0), [1, 1, 1], { side: THREE.DoubleSide }), 'ddpHole']]) if (B.I.length) { const m = P.mesh(B, mt); m.name = nm; groups.buildings.add(m); }
  // 판 사이로 새는 불빛: 같은 면에 빛 그림만 한 겹 더함
  { const E = { ...M, C: M.C.map((v, i) => [.62, .8, 1.05][i % 3]) }, m = P.mesh(E, new THREE.MeshBasicMaterial({ map: draw(1), vertexColors: true, transparent: true, opacity: .34, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.name = 'ddpLeak'; m.userData.noMirror = true; m.renderOrder = 2; groups.buildings.add(m); }
  return { pts, blast };
}

/* ── 흥인지문: 돌축대에 홍예 하나, 정면 5칸 2층 문루, 뒤로 반원 옹성. 밤 조명 ── */
function gate(ctx, P, x0, z0, ry) {
  const { X } = P, c = Math.cos(ry), s = Math.sin(ry), at = (a, b) => [x0 + a * c + b * s, z0 - a * s + b * c], bx = (w, h, d, a, y, b, col, e = {}) => { const [x, z] = at(a, b); X.box(w, h, d, x, y, z, 'plain', col, { ry, ...e }); }, st = [1.35, .88, .42], SW = 34, SH = 8, SD = 13.6, r = 2.72;
  for (let k = 0; k < 11; k++) { const y = k * SH / 11; let a = -SW / 2 - (k % 2) * .8; while (a < SW / 2) { const l = Math.max(a, -SW / 2), w = 1.4 + P.q() * .7, e = Math.min(SW / 2, a + w), m = (l + e) / 2; a += w; if (e - l < .1) continue; const yy = y + .36, inn = Math.abs(m) < r + .35 && (yy < 5.3 - r || Math.hypot(m, yy - 5.3 + r) < r + .35); if (!inn) bx(e - l - .05, SH / 11 - .05, .5, m, y, SD / 2 - .25, st.map(v => v * (1.12 - k * .035) * (.86 + P.q() * .22))); } }
  bx(SW, SH, SD - 1, 0, 0, -.4, [.2, .17, .13]); for (let i = 0; i < 11; i++) { const t = (i + .5) / 11 * Math.PI, [x, z] = at(Math.cos(t) * (r + .3), SD / 2 + .05); X.box(.6, .75, .22, x, 5.3 - r + Math.sin(t) * (r + .3) - .36, z, 'plain', st.map(v => v * 1.1), { ry, rz: t - Q }); } for (const k of [-1, 1]) bx(.5, 5.3 - r, .3, k * (r + .2), 0, SD / 2, st);
  bx(SW + .6, .5, SD + .6, 0, SH, 0, st); for (const [w, d, a, b] of [[SW, .5, 0, SD / 2], [SW, .5, 0, -SD / 2], [.5, SD, -SW / 2, 0], [.5, SD, SW / 2, 0]]) bx(w, 1.5, d, a, SH + .5, b, [.9, .7, .52]);
  // 문루: 아래층 7.12 + 3.63×2 + 3.8×2 = 22m
  P.dancheong(x0, z0, 22, 7.6, SH + .4, 4.4, 5, ry, { wall: [1.5, .62, .28] }); P.giwa({ x: x0, z: z0, w: 28, d: 13.4, y: SH + 4.7, h: 2.8, ridge: .74, ry }); P.dancheong(x0, z0, 19.6, 5.6, SH + 7.2, 2.6, 5, ry, { wall: [1.5, .62, .28] }); P.giwa({ x: x0, z: z0, w: 26, d: 11.6, y: SH + 9.6, h: 4.8, ridge: .6, ry });
  // 옹성(안쪽이 열린 반원 성벽)과 양옆에 남은 성벽 자락
  for (let i = 0; i < 26; i++) { const t = i / 25 * Math.PI * .86, R = 21, a = Math.cos(t) * R - 1, b = -SD / 2 - Math.sin(t) * R, [x, z] = at(a, b); X.box(2.8, 7.4, 3.6, x, 0, z, 'plain', st.map(v => v * .8), { ry: ry + t + Q }); X.box(2.8, 1.3, .5, x, 7.4, z, 'plain', st.map(v => v * .7), { ry: ry + t + Q }); }
  for (const k of [-1, 1]) { const [x, z] = at(k * 15, 12); ctx.K.glow(ctx.groups.street, x, 3, z, 18, 9, 0xffb050, .22); } ctx.K.glow(ctx.groups.street, x0, 13, z0 + 14, 46, 26, 0xffa040, .1);
}

async function build(ctx0) {
  // 불빛 묶음(groups.street)은 원점이 옛 거리라 어긋남. 전장 원점인 detail에 담음
  const ctx = { ...ctx0, groups: { ...ctx0.groups, street: ctx0.groups.detail } }, { K, groups } = ctx, D = await (await fetch(new URL('./seoul-dongdaemun.json', V))).json(), P = makePlaceKit(ctx, { seed: 303, look: [.5, .52, .62], gnd: [.33, .34, .39], war: .3, dmg: .4, lit: .16, leafK: .5, white: 0x85868a, yellow: 0x7c6530, warm: [[-32, -26, 16, .8], [14, 14, 18, .5], [-54, 34, 16, .5], [44, 30, 16, .4]] }), { X, L, q } = P;
  const isDDP = b => (b.n || '').startsWith('동대문디자인'), own = D.near.find(isDDP);
  P.towers(D.near.filter(b => !isDDP(b)), { skip: (x, z) => (x > -72 && x < 74 && z > -40 && z < 62) || (Math.abs(x) < 80 && z > 0 && z < 118) || Math.hypot(x + 78, z + 376) < 30 }); await ctx.br();
  P.hills(D.dem, { near: 700, col: [.05, .07, .09], rock: [.1, .11, .14], haze: 0x1c2740 });
  const { pts } = ddp(ctx, P, own.p); await ctx.br(); gate(ctx, P, -78, -376, .12); await ctx.br();

  // 바닥: 왼쪽 장충단로(남북), 위쪽 을지로(동서), 가운데 무너진 상가 블록, 을지로 건너 DDP 앞마당
  const Y = P.Y; P.floor('asphalt', -460, 460, -640, 240, { y: Y - .06, step: 60, col: .7 }); P.floor('asphalt', -20, 74, -14, 130, { name: 'block', col: .95 }); P.floor('concrete', -3, 34, -14, 56, { y: Y + .008, tile: 4, col: .72, name: 'slab' }); P.floor('paver', 44, 74, -14, 130, { y: Y + .006, col: .85 }); P.floor('paver', -36, -20, -14, 130, { name: 'walk' }); P.floor('asphalt', -80, -36, -430, 130, { y: Y - .02, name: 'road' }); P.floor('asphalt', -190, 190, -46, -14, { y: Y - .015, name: 'road2' }); P.floor('paver', -96, -80, -14, 130);
  P.floor('granite', -38, 175, -350, -46, { name: 'plaza', step: 9, col: [.95, .97, 1.02] }); P.floor('paver', -96, -80, -430, -46);
  for (const x of [-76.6, -73.2, -69.8, -66.4, -52, -48.6, -45.2, -41.8]) { P.lane(x, 2, 125); P.lane(x, -400, -62); } for (const x of [-59.4, -59]) { P.lane(x, 2, 125, { gap: 0, col: P.YELLOW }); P.lane(x, -400, -62, { gap: 0, col: P.YELLOW }); } for (const z of [-42.4, -39, -35.6, -24.4, -21, -17.6]) P.lane(z, -32, 185, { across: 1 }); for (const z of [-30.2, -29.8]) P.lane(z, -32, 185, { across: 1, gap: 0, col: P.YELLOW });
  P.zebra(-78, -38, -8, -4); P.zebra(-78, -38, -56, -52); P.zebra(-35, -31, -45, -15, 1); P.zebra(38, 42, -45, -15, 1); for (const [x, r] of [[-50.3, 0], [-46.9, 0], [-71.5, Math.PI]]) P.arrow(x, 10, r);
  for (const [w, d, x, z] of [[.3, 144, -36, 58], [213, .3, 68, -46], [110, .3, 19, -14], [.3, 144, -80, 58], [.3, 300, -38, -196], [.3, 380, -80, -236]]) X.box(w, .17, d, x, 0, z, 'conc', [.5, .5, .52]);

  // 무너진 고층 상가 두 채의 자취: 끊긴 기둥과 벽 자락(전장 가장자리 밖)
  for (const [x, z, h] of [[-72, 34, 9], [-76, 44, 13], [-73, 52, 6], [-78, 24, 11]]) { X.box(1.1, h, 1.1, x, 0, z, 'conc', [.4, .39, .4]); for (let i = 0; i < 5; i++) X.box(.07, 1 + q() * 2, .07, x + (q() - .5) * .8, h, z + (q() - .5) * .8, 'plain', [.3, .2, .15], { rz: (q() - .5) * .8 }); } X.box(9, .5, 12, -77, 5.6, 40, 'conc', [.34, .34, .36], { rz: .16 }); P.heap(-76, 38, 16, 26, 3.4, 26);

  // 도매 상가 옥상의 원단 두루마리와 물탱크, 길가 노점 천막(사람 크기 자)
  const stall = (x, z, ry, col, on) => { const c = Math.cos(ry), s = Math.sin(ry), at = (a, b) => [x + a * c + b * s, z - a * s + b * c]; for (const a of [-1.4, 1.4]) for (const b of [-.9, .9]) { const [u, v] = at(a, b); X.box(.06, 2.2, .06, u, 0, v, 'plain', [.4, .42, .44]); } for (const k of [-1, 1]) { const [u, v] = at(0, k * .62); X.box(3.3, .06, 1.42, u, 2.36, v, 'plain', col, { ry, rx: k * .34, under: 1 }); } X.box(2.8, .8, 1.1, x, 0, z, 'plain', [.3, .3, .33], { ry }); for (let i = 0; i < 5; i++) { const [u, v] = at(-1.1 + i * .55, .2); X.box(.4, .22, .5, u, .8, v, 'plain', [[.7, .2, .2], [.2, .4, .7], [.8, .7, .3], [.75, .75, .78], [.3, .6, .4]][i], { ry }); } if (on) { K.glow(groups.street, x, 2, z, 3.2, 2.2, 0xffc070, .7); K.pool(groups.street, x, z, 7, 6, 0xffb060, .3, Y + .03); } };
  const TC = [[.72, .5, .12], [.16, .36, .6], [.62, .16, .14], [.2, .46, .32]]; [[-29, 38, Q, 1], [-29, 43, Q, 0], [-29, 48.6, Q, 1], [-29, 54, Q, 0], [-23, -9, 0, 1], [30, -11, 0, 0], [40, 57, 0, 1], [-34, -50, 0, 1], [18, -56, 0, 1], [23, -56, 0, 0], [44, -52, .1, 1]].forEach(([x, z, r, on], i) => stall(x, z, r, TC[i % 4], on));
  // 노점 줄 위의 알전구
  for (const [x0, z0, x1, z1] of [[-33, 34, -25, 46], [-25, 34, -33, 46], [-33, 46, -25, 58], [-25, 46, -33, 58], [38, 56, 50, 58]]) for (let i = 0; i <= 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = 5.2 - Math.sin(t * Math.PI) * 1.1; K.box(groups.street, .13, .17, .13, x, y, z, K.basic(0xffd890)); if (i % 2) K.glow(groups.street, x, y, z, 1.7, 1.7, 0xffb050, .5); } for (const [x, z] of [[-33, 34], [-25, 34], [-33, 46], [-25, 46], [-33, 58], [-25, 58]]) X.box(.12, 5.3, .12, x, 0, z, 'plain', [.3, .31, .33]);
  // 길가에 쌓인 원단 두루마리와 비닐 자루
  for (const [x, z] of [[-1, -14], [4, 26.5], [24, 26.4], [46.4, 26], [48, 4.6], [-49, 30], [-49, 9.8], [47, 37], [28, 6]]) for (let i = 0; i < 7; i++) X.box(1.5 + q() * .5, .32, .32, x + (q() - .5) * 1.6, Math.floor(i / 3) * .32, z + (i % 3 - 1) * .36, 'plain', [[.55, .16, .16], [.16, .3, .5], [.6, .5, .2], [.5, .5, .55], [.2, .42, .3]][i % 5], { ry: (q() - .5) * .4 });
  P.busStop(-34, 12, 1); P.busStop(-10, -48, -1); P.signal(-34.6, -12, 1, 0); P.signal(38, -47, 1, 0); P.bollards(-37, -200, -48, 3); for (const x of [2, 12, 30, 52]) P.bench(x, -57, 0); P.roadSign(-33, -58, 0, ['↑ 흥인지문', '← 을지로  신당 →'], { w: 6, h: 2.4 });
  for (const [x, z, s, on] of [[-34.8, 32, -1, 1], [-34.8, 4, -1, 0], [-34.8, 60, -1, 1], [-81, 12, 1, 0], [-81, -62, 1, 1], [-36.6, -80, -1, 1], [-36.6, -120, -1, 1], [-36.6, -170, -1, 1], [-36.6, -230, -1, 1], [-81, -110, 1, 1], [-81, -190, 1, 1], [-36.6, -300, -1, 1], [-81, -290, 1, 1]]) P.lamp(x, z, { side: s, on }); for (const [x, z, on] of [[-6, -47, 1], [30, -47, 0], [66, -47, 1], [100, -47, 1], [66, -12.6, 0]]) P.lamp(x, z, { side: 1, along: 1, on });
  // DDP 발치의 바닥 등과 나무
  for (let i = 0; i < pts.length; i += 5) { const p = pts[i][0]; if (p[2] > -150 && p[0] < 130) K.pool(groups.street, p[0], p[2], 12, 12, 0xcfe0ff, .22, Y + .04); }
  for (const [x, z, h] of [[-31, -72, 7], [-30, -92, 7.5], [-31, -116, 7], [-31, -140, 8], [88, -56, 7], [104, -66, 8], [118, -80, 7], [-88, 4, 8], [-88, 66, 9], [-88, -66, 8], [-88, -96, 8], [78, 4, 8], [79, 30, 7], [-26, 66, 8]]) P.tree(x, z, h, { leaf: 'zelkova', n: 170, bare: .45 });

  // 침공 흔적
  for (const [x, z, r] of [[-22, -14, 3.8], [-48, 34, 3.4], [28, -22, 3.2], [32, 12, 2.8], [-18, 36, 3], [4, -40, 3], [-52, -20, 3.4], [40, 28, 2.6]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[14, 20.5, 12, 4, .8], [1, 8, 6, 5, .6], [30, 52, 8, 5, .8], [1, 52, 7, 5, .8], [-60, 2, 7, 6, 1], [62, 32, 6, 8, 1], [62, -8, 7, 6, .9], [68, -40, 10, 6, 1.3], [-20, -56, 9, 5, .9], [80, -72, 13, 7, 1.8], [-22, -90, 9, 9, 1.7]]) P.heap(x, z, w, d, h);
  P.debris(64, 60, 260); for (const [x, z, r, f] of [[-62, -52, .5], [-46, -72, 1.4], [-70, -96, 1.7, 1], [-50, -130, 1.5], [-66, 66, 1.4], [-46, 72, 1.7, 1], [72, -28, .2], [92, -36, 0, 1], [-48, -190, 1.6]]) P.wreck(x, z, r, f, [[.3, .3, .33], [.4, .2, .16], [.24, .3, .4], [.45, .44, .42]][Math.abs(x) % 4]);
  for (const f of [[-34, 1.2, -24, 1.8], [14, 1, 20, 1.6], [-60, 1, 2, 2], [62, 1, 32, 1.9], [-22, 1.6, -90, 2.2], [79, 13, -84, 2.4], [-70, 1.2, -96, 1.8]]) P.fire(...f);
  for (const a of [[-34, 2, -24, 1.8, 18, 6], [-22, 3, -90, 4, 46, 10], [80, 16, -86, 5, 60, 11], [-112, 90, -245, 12, 80, 9], [-120, 76, -80, 11, 70, 9]]) P.smoke(...a);
  for (const [x, y, z, s] of [[-104, 88, -238, 7], [-104, 74, -66, 6]]) P.fire(x, y, z, s);
  // 광고 칸: 패션몰 벽의 큰 전광판과 세로 간판
  P.ad('dokkaebi', 1, 'board', 1, 26, 14.6, -97.5, 44, -76, Q); P.ad('bandit', 2, 'tall', 1, 5, 17.5, -92.6, 24, -122, Q * .6); P.ad('kkachi', 3, 'board', 1, 22, 12.4, -96, 52, -238, Q * .7); P.ad('yeoubi', 4, 'board', 1, 24, 13.5, -92, 40, -316, .5); P.ad('milk', 5, 'wide', 0, 12, 3.5, -97, 9, -96, Q);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-26, 56], B: [30, -48] } }, sides: [], covers, cam: { el: [12, 16], lift: [.18, .3] },
  weather: { env: { background: 0x1c2740, fog: { color: 0x1c2740, near: 110, far: 1300, backdropFar: 1300 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 },
  license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 산 높이: AWS Terrain Tiles(SRTM, USGS 제공)', builders: station.builders, build,
};
