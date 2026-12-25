// 큰길 옆 물길과 아치 다리(맵 2팀, 2026-12-23): 노면을 파낸 깊은 물길. 돌 블록 벽, 물가 산책로, 돌계단, 난간, 흐르는 물, 아치 다리.
//   makeCanal(THREE, K, WC, o) → { group, tick(초), rect, pit, floorAt(x, z), wade(기체 자리들) }
//     o.x0·o.x1 물길 좌우 벽, o.z1 남쪽 끝(교차로 쪽), o.z0 북쪽 끝, o.zf 자세히 그릴 북쪽 끝, o.zt 전장 z → 거리 좌표
//     o.arches [[z, 폭, 끊긴 자리]] 아치 다리, o.decks [[z, 폭]] 찻길 높이의 평평한 다리
//       끊긴 자리 = 앞(+z)에서부터 다리 폭을 다섯 줄로 나눠 줄마다 [시작 칸, 끝 칸](0~14) 또는 0. 다섯 줄이 다 끊기면 못 건너고 물에 내려섬
//     o.breach [[편 ±1, z, 폭]] 포격에 무너진 돌벽: 길에서 물 바닥까지 잔해 비탈이 됨
//     o.blasts [[x, z, 반경]] 그을리고 돌이 빠지고 난간이 날아간 자리, o.fires [[x, z, 크기]] 물에 비치는 불 자리(불은 맵이 그림)
//     o.river { x, z0, z1, w, cut } 남쪽 큰 물길을 건너는 아치 다리(싸우는 구역 바깥 앞 풍경)
// 물길 자체는 기체를 막지 않음: 들어오면 floorAt 만큼 내려서서 물을 헤치고 건넌다. 막는 것은 맵이 따로 둔 엄폐물(돌난간·버스)뿐
// 그리기 횟수: 돌·난간 1 + 물 1 = 2번(거울 바닥까지 켜면 돌·난간만 한 번 더)
//   cutGeo(THREE, 도형, 구멍들, 좌표 바꾸기) 바닥 도형에서 구멍 자리를 잘라 냄(재질과 상관없이 비므로 화질 '낮음'에서도 됨)
//   canalWater(THREE, { x0, x1, turn }) 같은 물 재질(남쪽 청계천 물에도 씀, turn = 동서로 흐름)
export const CANAL = { water: -1.7, bed: -2.5, ledge: -1.35, ledgeW: 1.05, rail: 1.05 };

const VS = `uniform float turn; varying vec2 p; varying vec3 wp;
#include <fog_pars_vertex>
void main() { p = turn > .5 ? position.zx : position.xz; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); wp = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`;
// 물: 어두운 청록 바탕, 흐름 방향으로 길게 끊긴 물결 두 단, 간판 빛이 비친 줄기, 벽 쪽 거품, 기체가 헤친 물결
const FS = `uniform float t; uniform vec4 uR; uniform vec3 uB[2]; uniform vec3 uF[4]; uniform vec3 cD, cM, cL, sun; varying vec2 p; varying vec3 wp;
#include <fog_pars_fragment>
float h(vec2 a) { a = fract(a * vec2(.1031, .1030)); a += dot(a, a.yx + 33.33); return fract((a.x + a.y) * a.x * 7.3); }
float n(vec2 a) { vec2 i = floor(a), f = fract(a); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() { vec2 q = p; float far = smoothstep(60., 170., length(cameraPosition - wp) / uR.z);
  float a = n(vec2(q.x * 3.2 + n(q * .9) * 1.2, q.y * .9 - t * .7)), b = n(vec2(q.x * 9. - 7. + a * 1.5, q.y * 2.6 - t * 1.4)), w = a * .5 + b * .5;
  vec3 c = mix(cD, cM, smoothstep(.42, .52, w)); c = mix(c, cL, smoothstep(.70, .73, w) * (1. - far) * .65);
  float s = floor(q.y / 9.), k = h(vec2(s, 3.)), cx = mix(uR.x + 1.2, uR.y - 1.2, h(vec2(s, 9.))), g = exp(-pow((q.x - cx + (b - .5) * 1.3) / .55, 2.)) * smoothstep(0., .25, fract(q.y / 9.)) * smoothstep(1., .6, fract(q.y / 9.));
  c += (k < .3 ? vec3(.10, .34, .40) : k < .55 ? vec3(.42, .27, .08) : k < .75 ? vec3(.36, .08, .24) : vec3(0.)) * g * (.12 + .6 * smoothstep(.45, .5, w));
  float oil = smoothstep(.6, .72, n(vec2(q.x * .42, q.y * .16 - t * .04) + 31.)), sh = n(vec2(q.x * 1.3, q.y * .7 - t * .1) + a);   // 새어 나온 기름막: 검고 무지갯빛 테두리
  c = mix(c, vec3(.015, .016, .02) + (1. - far) * smoothstep(.45, .6, sh) * smoothstep(.75, .6, sh) * vec3(.045, .025, .06) + smoothstep(.6, .72, sh) * vec3(.012, .03, .03), oil * .6);
  for (int i = 0; i < 4; i++) { vec2 d = q - uF[i].xy; float m = uF[i].z; if (m > .0) c += vec3(1., .42, .1) * m * exp(-abs(d.x + (b - .5) * 1.6) * .75) * exp(-abs(d.y) * .22) * (.25 + .9 * smoothstep(.42, .56, w)) * (.85 + .15 * sin(t * 11. + d.y)); }
  if (sun.x > .0) { float rp = n(vec2(q.x * 1.7 + a * 1.4, q.y * 5.6 - t * 1.6)), r2 = n(vec2(q.x * 4.6, q.y * 11. - t * 2.4 + a * 2.)), k = exp(-pow((q.x - (uR.x + uR.y) * .5 + (n(vec2(q.y * .35, 2.)) - .5) * 3.) / ((uR.y - uR.x) * .24), 2.)); c = mix(c, cD * .8, .35); c += sun * (.05 + k * (.10 + .55 * smoothstep(.52, .78, rp * .6 + r2 * .4)) + .16 * smoothstep(.62, .8, r2)); }   // 물길 끝에 걸린 해가 비친 줄기
  float e = min(q.x - uR.x, uR.y - q.x); c = mix(c, cL * .8, step(e, .08 + .16 * b) * .6);
  for (int i = 0; i < 2; i++) { vec2 d = q - uB[i].xy; float r = length(d * vec2(1., .85)), m = uB[i].z; if (m > .01) { float f = fract(t * .55) * 2.4, o = smoothstep(.34, .0, abs(r - 1.9 - f + (b - .5) * .6)) * (1. - f / 2.4) + smoothstep(.34, .0, abs(r - 1.9 - fract(t * .55 + .5) * 2.4 + (a - .5) * .6)) * (1. - fract(t * .55 + .5)); o += smoothstep(2.1, 1.5, r + (b - .5) * .9); c = mix(c, vec3(.52, .66, .70), clamp(o, 0., 1.) * m * .8); } }
  gl_FragColor = vec4(c, 1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`;

export function canalWater(THREE, { x0, x1, turn = 0, fires = [], zt = 0, sun = null }) { const col = k => new THREE.Color(k), U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, turn: { value: turn }, uR: { value: new THREE.Vector4(x0, x1, 1, 0) }, uB: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uF: { value: [0, 1, 2, 3].map(i => fires[i] ? new THREE.Vector3(fires[i][0], fires[i][1] + zt, Math.min(1, fires[i][2] * .5)) : new THREE.Vector3()) }, cD: { value: col(0x0a1614) }, cM: { value: col(0x15282a) }, cL: { value: col(0x4a6764) }, sun: { value: new THREE.Vector3(...(sun || [0, 0, 0])) } }]);
  return new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, fog: true }); }

export function cutGeo(THREE, geo, holes, local = (x, z) => [x, z]) {
  const g = geo.index ? geo.toNonIndexed() : geo, names = Object.keys(g.attributes), size = names.map(n => g.attributes[n].itemSize), P = g.attributes.position, out = names.map(() => []); let hit = false;
  // 꼭짓점 = [안쪽 x, 안쪽 z, 값들…]. 한 구멍마다 왼쪽·오른쪽·위·아래 네 조각으로 나눠 구멍 안쪽만 버림
  const side = (poly, k, v, keep) => { const o = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = (a[k] - v) * keep, db = (b[k] - v) * keep; if (da >= 0) o.push(a); if (da * db < 0) { const u = da / (da - db); o.push(a.map((q, j) => q + (b[j] - q) * u)); } } return o; };
  const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
  for (let i = 0; i < P.count; i += 3) { let list = [[0, 1, 2].map(k => { const v = [...local(P.getX(i + k), P.getZ(i + k))]; names.forEach((n, j) => { for (let c = 0; c < size[j]; c++) v.push(g.attributes[n].array[(i + k) * size[j] + c]); }); return v; })];
    for (const [x0, z0, x1, z1] of holes) { const next = []; for (const p of list) { const xs = p.map(v => v[0]), zs = p.map(v => v[1]); if (Math.max(...xs) <= x0 || Math.min(...xs) >= x1 || Math.max(...zs) <= z0 || Math.min(...zs) >= z1) { next.push(p); continue; } hit = true;
        const mid = side(side(p, 0, x0, 1), 0, x1, -1); for (const q of [side(p, 0, x0, -1), side(p, 0, x1, 1), side(mid, 1, z0, -1), side(mid, 1, z1, 1)]) if (q.length > 2 && area(q) > 1e-4) next.push(q); } list = next; }
    for (const p of list) for (let k = 1; k < p.length - 1; k++) for (const v of [p[0], p[k], p[k + 1]]) { let c = 2; names.forEach((n, j) => { for (let m = 0; m < size[j]; m++) out[j].push(v[c++]); }); } }
  if (!hit) return geo; const r = new THREE.BufferGeometry(); names.forEach((n, j) => r.setAttribute(n, new THREE.Float32BufferAttribute(out[j], size[j]))); return r;
}

export function makeCanal(THREE, K, WC, o) {
  const { x0, x1, z0, z1, zt } = o, zf = o.zf ?? z0, C = { ...CANAL, ...o.size }, G = new WC.Geo(), q = K.rnd(o.seed || 7), group = new THREE.Group(), cx = (x0 + x1) / 2, W = x1 - x0; group.name = 'canalRoad';
  const arches = o.arches || [], decks = o.decks || [], TOP = .2, CW = .55, RISE = 1.15, BX = CW + .75;   // CW 갓돌 폭, BX 다리가 물길 밖으로 나온 길이
  const g3 = (k, j = 0) => { const v = k + (q() - .5) * j; return [v, v * .985, v * .95]; };
  // 면 하나: 보이는 쪽(n)을 주면 도는 방향을 맞춰 줌
  const V = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], face = (P, n, name, r, col) => { const u = V(P[0], P[1]), v = V(P[0], P[2]), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const Q = P.map(([x, y, z]) => [x, y, z + zt]); if (c[0] * n[0] + c[1] * n[1] + c[2] * n[2] < 0) Q.reverse(); G.quad(...Q, name, r, col); };
  const box = (w, h, d, x, y, z, name, col, e) => G.box(w, h, d, x, y, z + zt, name, col, e);
  const blasts = o.blasts || [], breach = o.breach || [], RUN = 5.4;   // RUN 무너진 벽의 비탈 길이
  const heat = (x, z) => { let k = 0; for (const [bx, bz, R] of blasts) k = Math.max(k, 1 - Math.hypot(x - bx, z - bz) / R); return Math.max(0, k); }, inBreach = (sd, z, m = 0) => breach.some(([s, c, w]) => s === sd && Math.abs(z - c) < w / 2 + m);
  G.shade = p => { const k = heat(p[0], p[2] - zt), v = 1 - .72 * Math.min(1, k * 1.5); return [v, v * (1 - k * .04), v * (1 - k * .08)]; };   // 폭발 자리 그을음
  // 돌조각: G.chunk 는 높이 0 아래를 잘라내므로 9m 위에서 만든 뒤 내려놓음
  const chunk = (r, x, y, z, rn, col) => { const m = G.P.length; G.chunk(r, x, 9, z, rn, col); for (let j = m + 1; j < G.P.length; j += 3) G.P[j] += y - 9; };
  // 돌 블록 벽: 어두운 줄눈 판 위에 돌을 한 장씩. 아래쪽은 물때로 어둡고 푸르스름
  function wall(at, len, n, y0, y1, fine, skip) { const P = (s, y, e) => { const [x, z] = at(s); return [x + n[0] * e, y, z + n[2] * e]; }; { const m = Math.max(1, Math.round(len / 1.2)); for (let i = 0; i < m; i++) if (!(skip && skip((i + .5) * len / m))) face([P(i * len / m, y0, 0), P((i + 1) * len / m, y0, 0), P((i + 1) * len / m, y1, 0), P(i * len / m, y1, 0)], n, 'rubble', [0, 0, 1, 1], [.3, .29, .29]); } /* 돌이 빠진 자리에 보이는 속채움 */ const RH = fine ? .42 : 1.24, rows = Math.round((y1 - y0) / RH), rh = (y1 - y0) / rows;
    for (let r = 0; r < rows; r++) { let s = r % 2 ? -.8 : 0; while (s < len) { const L = (fine ? .92 : 4) * (.8 + q() * .5), a = Math.max(0, s) + .035, b = Math.min(len, s + L) - .035; s += L; if (b - a < .1) continue; const M = (a + b) / 2, [hx, hz] = at(M), ht = fine ? heat(hx, hz) : 0; if ((skip && skip(M + (q() - .5) * 1.4)) || q() < (fine ? .035 : 0) + ht * .55) continue; const y = y0 + r * rh, wet = y < C.water + .75 ? .62 : 1, k = (.52 + q() * .2) * wet, col = wet < 1 ? [k * .82, k, k * .92] : [k, k * .985, k * .95], u = q() * .5, e = .03 + q() * (.05 + ht * .3); face([P(a, y + .035, e), P(b, y + .035, e), P(b, y + rh - .035, e), P(a, y + rh - .035, e)], n, 'conc', [u, u, u + .4, u + .2], col); } } }
  // 난간: 굵은 돌기둥 + 두꺼운 손잡이 + 가는 살. f(s) → [x, y, z], 군데군데 부서짐
  const post = [.33, .33, .34], bar = [.17, .185, .21];
  function rail(f, len, fine, broken = 0, cut) { const n = Math.max(1, Math.round(len / 2.6)), st = len / n, gone = Array.from({ length: n }, (_, i) => { const [x, , z] = f((i + .5) * st); return q() < broken + heat(x, z) * 1.6; }), none = Array.from({ length: n }, (_, i) => !!(cut && cut(...f((i + .5) * st)))), off = i => i < 0 || i >= n || none[i];
    for (let i = 0; i <= n; i++) { const [x, y, z] = f(i * st); if (off(i) && off(i - 1)) continue; if ((off(i) || gone[i]) && (off(i - 1) || gone[i - 1])) { if (q() < .7) box(.3, .2 + q() * .5, .3, x, y, z, 'conc', post, { rz: (q() - .5) * .5 }); continue; } box(.3, C.rail + .12, .3, x, y, z, 'conc', post); box(.4, .1, .4, x, y + C.rail + .12, z, 'conc', [.46, .46, .47]); }
    for (let i = 0; i < n; i++) { const a = f(i * st), b = f((i + 1) * st), dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], h = Math.hypot(dx, dz), L = Math.hypot(h, dy), ry = -Math.atan2(dz, dx), rz = Math.atan2(dy, h), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2;
      if (none[i]) continue; if (gone[i]) { if (q() < .45) continue; box(L * .7, .09, .09, a[0] + dx * .3, a[1] + .32, a[2] + dz * .3, 'plain', bar, { ry: ry + .15, rz: rz - .42 }); continue; }
      box(L, .13, .17, mx, my + C.rail - .1, mz, 'plain', [.23, .25, .28], { ry, rz }); box(L, .08, .1, mx, my + .16, mz, 'plain', bar, { ry, rz }); if (fine) { const m = 6; for (let k = 1; k < m; k++) { const u = k / m; box(.06, C.rail - .28, .06, a[0] + dx * u, a[1] + dy * u + .2, a[2] + dz * u, 'plain', bar); } } } }
  const cap = (xa, xb, za, zb, hole) => { const L = Math.max(xb - xa, zb - za), alongX = xb - xa > zb - za, n = Math.max(1, Math.round(L / 2)); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, X0 = alongX ? xa + (xb - xa) * a : xa, X1 = alongX ? xa + (xb - xa) * b : xb, Z0 = alongX ? za : za + (zb - za) * a, Z1 = alongX ? zb : za + (zb - za) * b, mx = (X0 + X1) / 2, mz = (Z0 + Z1) / 2; if ((hole && hole(mx, mz)) || q() < heat(mx, mz) * .8) continue; box(X1 - X0 - (alongX ? .04 : 0), TOP + .16, Z1 - Z0 - (alongX ? 0 : .04), (X0 + X1) / 2, .02, (Z0 + Z1) / 2, 'conc', g3(.6, .1)); } };

  // 자세한 구간(전장 안)과 먼 구간
  for (const [za, zb, fine] of [[Math.max(z0, zf), z1, true], ...(zf > z0 ? [[z0, zf, false]] : [])]) { const L = zb - za;
    for (const s of [-1, 1]) { const X = s < 0 ? x0 : x1, xl = X - s * C.ledgeW; wall(d => [X, za + d], L, [-s, 0, 0], C.ledge, .06, fine, d => inBreach(s, za + d));
      // 물가 산책로
      const n = Math.round(L / (fine ? 2.4 : 12)); for (let i = 0; i < n; i++) { const a = za + L * i / n + .03, b = za + L * (i + 1) / n - .03, k = g3(.44, .1), u = q() * .5; if (inBreach(s, (a + b) / 2) || (fine && q() < .04 + heat(X, (a + b) / 2) * .5)) continue; face([[X, C.ledge, a], [xl, C.ledge, a], [xl, C.ledge, b], [X, C.ledge, b]], [0, 1, 0], 'conc', [u, 0, u + .4, .8], k); } face([[xl, C.bed, za], [xl, C.bed, zb], [xl, C.ledge, zb], [xl, C.ledge, za]], [-s, 0, 0], 'conc', [0, 0, 1, .3], [.27, .32, .31]); face([[X, C.ledge - .02, za], [xl, C.ledge - .02, za], [xl, C.ledge - .02, zb], [X, C.ledge - .02, zb]], [0, 1, 0], 'plain', [0, 0, 1, 1], [.12, .13, .14]); } }
  // 갓돌과 난간: 다리 자리는 비움
  const cuts = [...arches.map(([c, w]) => [c - w / 2, c + w / 2]), ...decks.map(([c, w]) => [c - w / 2, c + w / 2])].sort((a, b) => a[0] - b[0]), spans = []; { let a = z0; for (const [b, c] of cuts) { if (b > a) spans.push([a, b]); a = Math.max(a, c); } if (a < z1) spans.push([a, z1]); }
  for (const [a, b] of spans) for (const s of [-1, 1]) { const X = s < 0 ? x0 : x1, xc = X + s * CW / 2, fine = b > zf, gate = s > 0 && b === z1 ? 3.2 : 0; cap(s < 0 ? X - CW : X, s < 0 ? X : X + CW, a, b, (x, z) => inBreach(s, z)); const L = b - a - .5 - gate; if (L > 2) rail(d => [xc, TOP + .16, a + .25 + d], L, fine, fine ? .2 : .06, (x, y, z) => inBreach(s, z, .4) || (o.noRail || []).some(([m, z0, z1]) => m === s && z > z0 && z < z1)); }
  // 남쪽 끝(교차로 쪽): 돌벽 + 물이 길 밑으로 들어가는 굴
  wall(d => [x0 + d, z1], W, [0, 0, -1], C.bed, .06, true); cap(x0 - CW, x1 + CW, z1, z1 + CW); if (!o.southOpen) rail(d => [x0 - CW / 2 + d, TOP + .16, z1 + CW / 2], W + CW, true, 0); wall(d => [x0 + d, z0], W, [0, 0, 1], C.bed, .06, false);
  // 돌계단: 동쪽 벽을 따라 물가로
  { const n = 8, sw = 1.5, X = x1 - sw / 2, zs = z1 - .5, run = .42; for (let i = 0; i < n; i++) { const y = .1 - (i + 1) * (.1 - C.ledge) / n; box(sw, y - C.bed, run, X, C.bed, zs - run * (i + .5), 'conc', g3(.55 + (i % 2) * .06, .04)); } const L = n * run, xr = x1 - sw - .06; rail(d => [xr, .1 - (d / L) * (.1 - C.ledge) , zs - d], L, true); box(sw + .1, C.ledge - C.bed, 2, X - .05, C.bed, zs - L - 1, 'conc', g3(.46)); }

  // 무너진 벽: 길에서 물 바닥까지 흘러내린 잔해 비탈
  const rampY = (sd, x, z) => { let y = -9; for (const [s, c, w] of breach) { if (s !== sd) continue; const d = (s < 0 ? x - x0 : x1 - x) / RUN, v = Math.abs(z - c) / (w / 2 + 1.2); if (d < 0 || d > 1 || v > 1) continue; y = Math.max(y, C.bed + (.12 - C.bed) * Math.pow(1 - d, .85) * (1 - v * v * v * Math.min(1, d * 3))); } return y; };
  for (const [s, c, w] of breach) { const NX = 9, NZ = 9, X = i => (s < 0 ? x0 - .05 + RUN * i / NX : x1 + .05 - RUN * i / NX), Z = j => c + (j / NZ * 2 - 1) * (w / 2 + 1.2), H = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const xi = Math.min(x1, Math.max(x0, X(i))); H.push(Math.max(C.bed, rampY(s, xi, Z(j) * .999 + c * .001) + (i && i < NX ? (q() - .5) * .38 : 0))); }
    const at = (i, j) => [X(i), H[j * (NX + 1) + i], Z(j)]; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) face([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], [0, 1, 0], 'rubble', [i / NX, j / NZ, (i + 1) / NX, (j + 1) / NZ], [.86, .84, .82]);
    for (let k = 0; k < 34; k++) { const d = q(), z = c + (q() * 2 - 1) * (w / 2 + .6), x = s < 0 ? x0 + d * RUN : x1 - d * RUN, r = .14 + q() * q() * .75; chunk(r, x, Math.max(C.bed, rampY(s, x, z)) + r * .2 + 0, z + zt, q, q() < .2 ? [.5, .34, .3] : g3(.62, .3)); }
    for (let k = 0; k < 9; k++) { const z = c + (q() * 2 - 1) * w * .55, x = (s < 0 ? x0 : x1) - s * q() * 2.4; box(.07, 1 + q() * 1.5, .07, x, rampY(s, x, z) - .2, z, 'plain', [.34, .19, .13], { rz: s * (.4 + q() * .9), rx: (q() - .5) * .9 }); }   // 삐져나온 철근
    for (let k = 0; k < 4; k++) { const z = c + (k - 1.5) * w * .28, x = (s < 0 ? x0 : x1) - s * (1.2 + k % 2 * 1.5); box(1.7, .34, 1.2, x, rampY(s, x, z) - .05, z, 'conc', g3(.55, .1), { ry: q() * 2, rz: s * -.45, rx: (q() - .5) * .4, back: 1 }); } }   // 통째로 미끄러진 벽돌판

  // 아치 다리: 휜 상판을 폭 다섯 줄 × 길이 14칸으로 나눠, 포탄에 끊긴 칸은 비우고 부러진 단면과 철근을 보임. swap 이면 다리가 z 방향으로 놓임(남쪽 물길)
  const NS = 5, NL = 14, arcY = u => .12 + RISE * Math.sin(Math.min(1, Math.max(0, u)) * Math.PI) ** 1.15, deckY = x => arcY((x - (x0 - BX)) / (W + BX * 2));
  function arch(o2) { const { a0, a1, c, w, cut = [], swap, foot = C.ledge - .2, rise = RISE, fine = true } = o2, M = swap ? (u, y, v) => [v, y, u] : (u, y, v) => [u, y, v], L = a1 - a0, X = i => a0 + L * i / NL, dy = u => .12 + rise * Math.sin(Math.min(1, Math.max(0, (u - a0) / L)) * Math.PI) ** 1.15;
    const in0 = a0 + BX, inW = L - BX * 2, under = u => { const k = (u - in0) / inW; return k <= 0 || k >= 1 ? foot : foot + (rise - .42 - foot) * Math.pow(Math.sin(k * Math.PI), .55); }, V0 = j => c + w / 2 - w * j / NS, has = (j, i) => j >= 0 && j < NS && i >= 0 && i < NL && !(cut[j] && i >= cut[j][0] && i < cut[j][1]);
    const f = (P, n, name, r, col) => face(P.map(p => M(...p)), M(...n), name, r, col), b3 = (lu, h, lv, u, y, v, name, col, e) => { const [x, yy, z] = M(u, y, v); box(swap ? lv : lu, h, swap ? lu : lv, x, yy, z, name, col, e); };
    for (let j = 0; j < NS; j++) for (let i = 0; i < NL; i++) { if (!has(j, i)) continue; const a = X(i), b = X(i + 1), ya = dy(a), yb = dy(b), v0 = V0(j), v1 = V0(j + 1), ua = Math.min(under(a), ya - .3), ub = Math.min(under(b), yb - .3), t = q() * .5, out0 = j === 0, out1 = j === NS - 1;
      f([[a, ya, v0], [b, yb, v0], [b, yb, v1], [a, ya, v1]], [0, 1, 0], 'conc', ((m, n) => [m, j / NS, n, (j + 1) / NS])(...(i < 7 ? [i / 7, (i + 1) / 7] : [2 - i / 7, 2 - (i + 1) / 7])), g3(.5, .05)); f([[a, ua, v0], [b, ub, v0], [b, ub, v1], [a, ua, v1]], [0, -1, 0], 'conc', [0, 0, 1, .4], [.2, .21, .23]);
      for (const [v, n, on, outer] of [[v0, 1, !has(j - 1, i), out0], [v1, -1, !has(j + 1, i), out1]]) { if (!on) continue; f([[a, ua, v], [b, ub, v], [b, yb, v], [a, ya, v]], [0, 0, n], outer ? 'conc' : 'rubble', [t, .1, t + .3, .6], outer ? g3(.58, .1) : [.55, .53, .5]); if (!outer) continue;
        f([[a, ya - .02, v + n * .1], [b, yb - .02, v + n * .1], [b, yb + .2, v + n * .1], [a, ya + .2, v + n * .1]], [0, 0, n], 'conc', [0, 0, .5, .1], g3(.68, .04)); f([[a, ya + .2, v + n * .1], [b, yb + .2, v + n * .1], [b, yb + .2, v - n * .32], [a, ya + .2, v - n * .32]], [0, 1, 0], 'conc', [0, 0, .5, .2], g3(.66, .04)); }
      for (const [u, uy, ty, n, on] of [[a, ua, ya, -1, i > 0 && !has(j, i - 1)], [b, ub, yb, 1, i < NL - 1 && !has(j, i + 1)]]) { if (!on) continue; f([[u, uy, v0], [u, uy, v1], [u, ty, v1], [u, ty, v0]], [n, 0, 0], 'rubble', [0, 0, .6, .5], [.6, .58, .55]);
        for (let k = 0; k < 3; k++) { const l = .7 + q() * 1.1; b3(l, .06, .06, u + n * l * .42, ty - .15 - q() * .3 - l * .12, v1 + (v0 - v1) * (k + .5) / 3, 'plain', [.36, .2, .14], swap ? { rx: n * (.25 + q() * .5) } : { rz: -n * (.25 + q() * .5) }); } chunk(.3 + q() * .3, ...((p) => [p[0], p[1], p[2] + zt])(M(u + n * .1, ty - .25, (v0 + v1) / 2)), q, g3(.55, .2)); } }
    // 끊긴 칸에서 떨어진 조각: 물에 반쯤 잠긴 상판
    const lost = cut.flatMap((g, j) => g ? [[(X(g[0]) + X(g[1])) / 2, V0(j + .5), (g[1] - g[0]) * L / NL]] : []); lost.forEach(([u, v, l], k) => { if (k % 2 && lost.length > 3) return; b3(Math.min(l, 3.4) * .8, .42, w / NS * 1.5, u + (q() - .5), (o2.water ?? C.water) - .45 + q() * .35, v + (q() - .3) * (swap ? 1 : 1.6), 'conc', g3(.5, .1), { rz: (q() - .5) * .7, rx: (q() - .5) * .7, ry: (q() - .5) * .9, back: 1 }); for (let i = 0; i < 5; i++) { const p = M(u + (q() - .5) * l, 0, v + (q() - .5) * 2.4), r = .2 + q() * .4; chunk(r, p[0], (o2.water ?? C.water) - .05, p[2] + zt, q, g3(.55, .25)); } });
    for (const [j, v] of [[NS - 1, c - w / 2 + .15], [0, c + w / 2 - .15]]) { rail(d => { const u = a0 + .3 + d; return M(u, dy(u) + .16, v); }, L - .6, fine, fine ? .16 : 0, (x, y, z) => !has(j, Math.floor(((swap ? z : x) - a0) / L * NL))); for (const u of [a0 + .1, a1 - .1]) { b3(.62, 1.75, .62, u, 0, v, 'conc', g3(.56, .05)); b3(.78, .16, .78, u, 1.75, v, 'conc', [.66, .65, .63]); } } }
  for (const [c, w, cut] of arches) arch({ a0: x0 - BX, a1: x1 + BX, c, w, cut, fine: c > zf });
  if (o.river) { const R = o.river; arch({ a0: R.z0 - BX, a1: R.z1 + BX, c: R.x, w: R.w, cut: R.cut, swap: true, foot: -3.4, rise: 1.7, water: -4.1 });
    // 남쪽 큰 물길도 전쟁터: 포탄에 무너진 북쪽 돌벽 더미, 물에 잠긴 차, 산책로의 잔해
    for (const [x, w, h] of R.heaps || []) { const NX = 10, NZ = 5, D = 6.5, base = -4.7, hy = (X, Z) => { const v = Math.abs(X - x) / w, d = (Z - R.z0) / D; return v > 1 || d > 1 ? base : base + h * (1 - v * v) * Math.pow(1 - d, 1.4); }, X = i => x - w + 2 * w * i / NX, Z = j => R.z0 + .02 + D * j / NZ, H = Array.from({ length: (NX + 1) * (NZ + 1) }, (_, n) => hy(X(n % (NX + 1)), Z(Math.floor(n / (NX + 1)))) + (q() - .5) * .5), at = (i, j) => [X(i), H[j * (NX + 1) + i], Z(j)];
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) face([at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)], [0, 1, 0], 'rubble', [i / NX, j / NZ, (i + 1) / NX, (j + 1) / NZ], [.72, .7, .68]);
      for (let k = 0; k < 40; k++) { const r = .2 + q() * q() * .9, a = x + (q() + q() - 1) * w, b = R.z0 + .4 + q() * q() * D, y = hy(a, b) + r * .2; chunk(r, a, y, b + zt, q, q() < .15 ? [.42, .3, .26] : g3(.5, .25)); } }
    for (const [x, z, ry, y, up] of R.cars || []) WC.wreck(G, x, z + zt, ry, q, { y, col: up ? [.42, .2, .16] : [.24, .29, .36], flip: up });
    for (let k = 0; k < 60; k++) { const x = -70 + q() * 140, r = .12 + q() * q() * .6; chunk(r, x, -4 + r * .2, 70 + q() * 6.5 + zt, q, g3(.45, .25)); } }
  // 찻길 높이의 평평한 다리: 노면은 바깥 바닥 그림이 그대로 지나가고(구멍을 내지 않음) 옆면과 굴만 만듦
  for (const [c, w] of decks) for (const n of [-1, 1]) { const z = c + n * w / 2; face([[x0, -.75, z], [x1, -.75, z], [x1, .1, z], [x0, .1, z]], [0, 0, n], 'conc', [0, 0, 1, .2], [.6, .59, .57]); face([[x0, C.bed, z - n * .9], [x1, C.bed, z - n * .9], [x1, -.7, z - n * .9], [x0, -.7, z - n * .9]], [0, 0, n], 'plain', [0, 0, 1, 1], [.03, .04, .05]); cap(x0 - CW, x1 + CW, n > 0 ? z - CW : z, n > 0 ? z : z + CW); rail(d => [x0 - CW / 2 + d, TOP + .16, z - n * CW / 2], W + CW, c > zf, .12); }
  // 물에 빠진 차, 물에 떨어진 벽 조각과 물가 풀
  for (const [z, x, ry, i, up] of o.cars || []) WC.wreck(G, x, z + zt, ry, q, { y: C.water - (up ? .7 : .55), col: i ? [.24, .29, .36] : [.42, .2, .16], flip: up });
  for (let i = 0; i < 40; i++) { const z = zf + q() * (z1 - zf - 2), x = x0 + 1.4 + q() * (W - 2.8), t = i % 4; if (t === 0) G.cyl(.3, .3, .9, x, C.water + .02, z + zt, q() < .5 ? [.42, .16, .12] : [.2, .28, .34], 8, { axis: q() < .5 ? 'x' : 'z' }); else if (t < 3) box(.9 + q() * 2, .1, .16 + q() * .3, x, C.water - .02, z, 'plain', [.3, .23, .16], { ry: q() * 3, rz: (q() - .5) * .12 }); else box(.7 + q() * .7, .3, .6, x, C.water - .12, z, 'pn' + (i % 3), [.4, .35, .26], { ry: q() * 3, rz: (q() - .5) * .5 }); }   // 떠내려온 드럼통·널빤지·상자
  for (let i = 0; i < 90; i++) { const z = zf + q() * (z1 - zf - 2), s = q() < .5 ? -1 : 1, x = (s < 0 ? x0 : x1) - s * (.25 + q() * 1.9), wet = Math.abs(x - (s < 0 ? x0 : x1)) > C.ledgeW, k = .16 + q() * q() * .55; chunk(k, x, wet ? C.water - .05 : C.ledge + k * .25, z + zt, q, g3(wet ? .4 : .6, .2)); }
  for (let i = 0; i < 70; i++) { const z = zf + q() * (z1 - zf), s = q() < .5 ? -1 : 1, x = (s < 0 ? x0 : x1) - s * (.12 + q() * .1); for (let k = 0; k < 3; k++) box(.05, .25 + q() * .35, .05, x - s * k * .08, C.ledge, z + (q() - .5) * .5, 'plain', [.16 + q() * .08, .27 + q() * .08, .13], { rz: (q() - .5) * .9, rx: (q() - .5) * .7 }); }

  const solid = G.mesh(WC.wallM); solid.name = 'canalStone'; group.add(solid);
  const wg = new THREE.PlaneGeometry(W - C.ledgeW * 2 + .02, z1 - z0).rotateX(-Math.PI / 2); wg.translate(cx, C.water, (z0 + z1) / 2 + zt);
  const water = new THREE.Mesh(wg, canalWater(THREE, { x0: x0 + C.ledgeW, x1: x1 - C.ledgeW, fires: o.fires, zt, sun: o.sun })), U = water.material.uniforms; water.name = 'canalWater'; group.add(water); for (const m of [solid, water]) { m.userData.keep = true; m.frustumCulled = false; }

  // 발 높이(m): 물길 안은 바닥까지 내려서고, 아치 다리 위는 상판, 평평한 다리와 길 위는 0. 가장자리는 1.4m 에 걸쳐 이어짐
  const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const whole = arches.filter(([, , cut]) => !(cut && cut.length === NS && cut.every(Boolean))), floorAt = (x, z) => { if (x < x0 - BX || x > x1 + BX || z < z0 || z > z1 + 1) return 0; const e = Math.min(x - x0, x1 - x, z1 - z) / 1.4, near = L => Math.max(0, ...L.map(([c, w]) => ease((w / 2 + .9 - Math.abs(z - c)) / 1.3))), d = near(decks), a = near(whole), wide = C.ledgeW > 2 ? C.bed + (C.ledge - C.bed) * ease((C.ledgeW + .5 - Math.min(x - x0, x1 - x)) / 1) : C.bed, bed = Math.max(wide * ease(e), Math.min(0, Math.max(rampY(1, x, z), rampY(-1, x, z)))); return bed * (1 - Math.max(d, a)) + (deckY(x) - .12) * a; };
  // 기체가 물에 들어왔으면 그 둘레에 물결(전장 좌표). k = 0~1
  const wade = pts => pts.forEach((p, i) => { if (i > 1) return; const f = floorAt(p[0], p[1]), v = U.uB.value[i]; v.set(p[0], p[1] + zt, f < -.8 ? 1 : 0); });
  // 기체를 바닥에 세움(화면 전용): 발 둘레 다섯 곳의 높이를 부드럽게 따라가고, 비탈과 휜 다리 위에서는 몸을 기울임(R.slope, roof-climb.js tilt 가 더함). R = 화면 기체, k = 1m 의 화면 길이
  const FT5 = [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]], stand = (R, k, dt) => { const p = R.mirror.position, up = R.dropY > .01 || R.ey > .01, h = FT5.map(([a, b]) => up ? 0 : floorAt(p.x / k + a, p.z / k + b)), e = 1 - Math.exp(-dt * 9), S = R.slope || (R.slope = [0, 0]), lean = R.quad ? .75 : R.cleat && R.cleat.length ? .8 : .2; R.sinkY = (R.sinkY || 0) + ((h[0] * 2 + h[1] + h[2] + h[3] + h[4]) / 6 * k - (R.sinkY || 0)) * e; if (Math.abs(R.sinkY) < .002) R.sinkY = 0;
    S[0] += (-Math.atan((h[3] - h[4]) / 3) * lean - S[0]) * e; S[1] += (Math.atan((h[1] - h[2]) / 3) * lean - S[1]) * e; p.y += R.sinkY; R.ey = (R.ey || 0) + R.sinkY; if (R.shadow) R.shadow.position.y += R.sinkY; };
  return { group, stand, solid, water, rect: { x0, x1, z0, z1 }, pit: { x0, x1, z0, z1, y: C.bed }, decks, floorAt, wade, tick: t => { U.t.value = t; const s = group.matrixWorld.elements; U.uR.value.z = Math.hypot(s[0], s[1], s[2]); }, stats: { tris: G.I.length / 3 } };
}
