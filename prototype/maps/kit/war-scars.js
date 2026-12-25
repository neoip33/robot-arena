// 전쟁 흔적(맵 2팀, 2026-12-23): 넓은 서울 전장의 빈 길과 보도를 "이미 여러 번 싸운 거리"로 만듦. 화면 꾸밈만 하고 승패 계산·길 막힘에는 안 들어감.
//   roughen(건물 목록)                 건물을 세우기 전에: 멀쩡한 건물에도 시작 손상과 탄흔을 줌
//   makeWarScars(THREE, K, WC, o)      → { group, tick(초), setQuality(화질) }
//     o.shops 구역 안 건물(WIDE.covers), o.block 다른 엄폐물, o.zt 전장 z → 거리 좌표, o.hide(재질) 카메라 앞 건물 비우기, o.stage(id) 건물 단계
// 규칙: 기체가 지나가는 길 위에는 높이 0.5m 이하만(밟고 지나가도 어색하지 않게). 키 큰 것(기운 전봇대, 뒤집힌 차, 기댄 벽)은 보도(건물에서 2.2m 안)에만.
// 그리기 횟수: 덩어리 1 + 바닥 무늬 1 + 간판 1 + 불·연기 1 = 4번(거울 바닥까지 두 배)
const CELL = 256, LAMPS = [[12.6, 27.5], [12.6, 11], [12.6, -8], [12.6, -36], [30.6, 27.5], [53.4, 27.5], [73, 27.5], [47, -8], [70, -8], [30.6, -22], [76, -22], [30, 11], [68, 11]];
let GROUND = null, SIGNS = null;

export function roughen(shops) { shops.forEach((c, i) => { if (!c.b) return; c.b.scars = 1; if (!c.b.hurt) c.b.hurt = 1; else if (c.b.hurt === 1 && i % 3 === 0) c.b.hurt = 2; }); }

// 바닥 무늬 4칸: 그을음, 깨진 아스팔트, 궤도 자국, 유리·벽돌 부스러기
function groundCanvas() {
  if (GROUND) return GROUND; const cv = document.createElement('canvas'), S = CELL; cv.width = S * 4; cv.height = S; const g = cv.getContext('2d'); let sd = 41; const q = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const cell = (n, f) => { g.save(); g.beginPath(); g.rect(n * S + 1, 1, S - 2, S - 2); g.clip(); g.translate(n * S, 0); f(); g.restore(); };
  const blot = (x, y, r, a) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(4,5,7,${a})`); k.addColorStop(.5, `rgba(5,6,8,${a * .7})`); k.addColorStop(1, 'rgba(5,6,8,0)'); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); };
  cell(0, () => { blot(128, 128, 112, .85); for (let i = 0; i < 26; i++) { const a = q() * 6.28, r = 30 + q() * 50; blot(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 18 + q() * 26, .4); } g.lineCap = 'round'; for (let i = 0; i < 34; i++) { const a = q() * 6.28, r0 = 46 + q() * 20, r1 = r0 + 20 + q() * 34; g.strokeStyle = `rgba(4,5,7,${.25 + q() * .4})`; g.lineWidth = 2 + q() * 7; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); g.stroke(); } });
  cell(1, () => { blot(128, 128, 120, .55); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28 * 2.4, r = 12 + i * 3.6, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = 13 + q() * 15, v = 74 + q() * 46; const P = Array.from({ length: 5 }, (_, k) => { const b = k / 5 * 6.28 + q() * .7; return [x + Math.cos(b) * s, y + Math.sin(b) * s * .85]; }); g.fillStyle = '#07090c'; g.beginPath(); P.forEach(p => g.lineTo(p[0] + 3, p[1] + 5)); g.fill(); g.fillStyle = `rgb(${v},${v * 1.03},${v * 1.1})`; g.strokeStyle = '#07090c'; g.lineWidth = 3; g.beginPath(); P.forEach(p => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); }
    const crack = (x, y, a, n, w) => { g.strokeStyle = 'rgba(3,4,6,.95)'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < n; i++) { a += (q() - .5) * 1.1; x += Math.cos(a) * 10; y += Math.sin(a) * 10; g.lineTo(x, y); } g.stroke(); }; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; crack(128 + Math.cos(a) * 60, 128 + Math.sin(a) * 60, a, 6, 3.4); } });
  cell(2, () => { for (const x of [58, 198]) { g.fillStyle = 'rgba(8,10,13,.55)'; g.fillRect(x - 28, 0, 56, S); for (let y = 4; y < S; y += 16) { g.fillStyle = `rgba(120,128,142,${.25 + q() * .3})`; g.fillRect(x - 25, y, 22, 5); g.fillRect(x + 3, y + 5, 22, 5); } } });
  cell(3, () => { for (let i = 0; i < 210; i++) { const a = q() * 6.28, r = Math.sqrt(q()) * 112 * (.55 + .45 * q()), x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = 1.4 + q() * q() * 8; let k = q(); g.fillStyle = '#06080b'; g.fillRect(x + 1, y + 2, s * 1.3, s); g.fillStyle = k < .16 ? '#5e4038' : k < .2 ? '#93a7b4' : `rgb(${(k = 70 + q() * 58)},${k * .98},${k * .95})`; g.beginPath(); for (let n = 0; n < 4; n++) { const b = n / 4 * 6.28 + q(); g.lineTo(x + Math.cos(b) * s, y + Math.sin(b) * s * .7); } g.fill(); } });
  return GROUND = cv; }

// 떨어지거나 매달린 간판 글씨(일반 낱말)
const WORDS = ['식당', '약국', '세탁', '분식', '철물', '다방', '전파사', '문구'], TINT = [['#ff6ac8', '#3a1238'], ['#5fe0f4', '#0e3444'], ['#ffc24a', '#3e2a0a'], ['#ff7a5a', '#40140e']];
function signCanvas(ads) { if (SIGNS) return SIGNS;
  if (ads) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d'); for (let i = 0; i < 8; i++) { g.save(); g.translate((i % 4) * 256, (i < 4 ? 0 : 256) + 58); ads.draw(g, 256, 140, ads.list[(i * 3) % ads.list.length], 'board', 'on'); g.restore(); } return SIGNS = cv; }   // 광고 칸이 켜져 있으면 떨어진 간판도 같은 광고
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; WORDS.forEach((t, i) => { const x = (i % 4) * 128, y = i < 4 ? 0 : 128, [a, b] = TINT[i % 4]; g.fillStyle = b; g.fillRect(x, y, 128, 128); g.strokeStyle = a; g.lineWidth = 5; g.strokeRect(x + 7, y + 34, 114, 60); g.fillStyle = a; g.shadowColor = a; g.shadowBlur = 12; g.font = `bold ${t.length > 2 ? 34 : 46}px sans-serif`; g.fillText(t, x + 64, y + 65); g.shadowBlur = 0; }); return SIGNS = cv; }

const FV = `attribute vec4 iP, iS; uniform float t; varying vec2 u; varying vec4 vK; varying float vD, vL;
void main() {  vL = 0.; if (cameraPosition.y < 0. && iS.z > .5 && iS.z < 1.5) { gl_Position = vec4(2., 2., 2., 1.); return; }   // 젖은 바닥 거울에는 연기를 안 그림(불과 불빛만)
            // iP = 자리(m)+위상, iS = 크기, 높이, 종류(0 불 1 연기 2 불빛 3 불똥), 차례
  u = position.xy; float k = length(modelMatrix[0].xyz), s = iS.x, a = 1.0; vec3 p = iP.xyz; vec2 q = vec2(u.x, u.y);
  if (iS.z < .5) { q = vec2(u.x * s, (u.y + .5) * s * (1.35 + .25 * sin(t * 7. + iP.w * 9.))); }
  else if (iS.z < 1.5) { float l = fract(t * (.5 + .35 * iP.w) / (.8 + iS.y * .18) + iS.w), w = s * (1. + l * 3.4); p.y += l * iS.y; p.x += l * l * iS.y * .42 + sin(iS.w * 21. + t * .3) * s * .25; q *= w; vL = pow(1. - l, 5.); a = smoothstep(0., .1, l) * pow(1. - l, .9); }
  else if (iS.z < 2.5) { q *= s * (1. + .08 * sin(t * 11. + iP.w * 20.)); a = .8 + .2 * sin(t * 13. + iP.w * 31.) * sin(t * 7.3 + iP.w * 11.); }
  else { float c = fract(t * .31 + iP.w); a = step(.0, .16 - c) * step(.35, fract(t * 17. + iP.w * 7.)); q *= s; }
  vec4 w = modelMatrix * vec4(p, 1.); vec3 f = cameraPosition - w.xyz; vD = length(f) / k; vec3 r = normalize(cross(vec3(0., 1., 0.), f)), up = iS.z < .5 ? vec3(0., 1., 0.) : normalize(cross(f, r));
  if (iS.z > .5 && iS.z < 1.5) a *= smoothstep(12., 30., vD);           // 카메라 코앞의 연기는 비움
  w.xyz += (r * q.x + up * q.y) * k; vK = vec4(iS.z, a, iP.w, iS.w); gl_Position = projectionMatrix * viewMatrix * w; }`;
// 연기 무늬: 화면 점마다 계산하던 잡음을 그림 한 장(64칸이 되풀이됨)으로 미리 구워 읽기만 함. 겹친 연기가 화면을 채울 때 가벼움
function noiseTex(THREE) { const N = 256, C = 64, d = new Uint8Array(N * N * 4), v = new Float32Array(C * C); let sd = 77; for (let i = 0; i < C * C; i++) { sd = (sd * 1664525 + 1013904223) >>> 0; v[i] = sd / 4294967296; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x * C / N, Y = y * C / N, i = Math.floor(X), j = Math.floor(Y); let f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = (p, q) => v[(q % C) * C + p % C], k = (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - g) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * g; d.fill(Math.round(k * 255), (y * N + x) * 4, (y * N + x) * 4 + 4); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
const FF = `uniform float t; uniform vec3 fogC; uniform sampler2D nz; varying vec2 u; varying vec4 vK; varying float vD, vL;
float n(vec2 p) { return texture2D(nz, p * .015625).r; }
void main() { vec3 c; float a, add = 0.; float haze = clamp((vD - 70.) / 260., 0., .75);
  if (vK.x < .5) { float y = u.y + .5, s = n(vec2(u.x * 5. + vK.z * 40., y * 3.2 - t * 2.6)) * .65 + n(vec2(u.x * 11. + vK.z * 9., y * 7. - t * 4.6)) * .35, e = (1. - y) * (1. - pow(abs(u.x) * 2., 1.6)) * 1.25 + (s - .5) * .85 * (.35 + y); if (e < .27) discard;
    c = e > .8 ? vec3(1., .86, .46) : e > .52 ? vec3(1., .5, .12) : vec3(.72, .15, .03); a = 1.; add = .35; }   // 불: 도트 그림체에 맞게 세 단으로 끊음
  else if (vK.x < 1.5) { float r = length(u) * 2., s = n(u * 4. + vK.w * 30. + t * .12) * .6 + n(u * 9. - vK.w * 17.) * .4; a = smoothstep(1., .3, r + (s - .5) * .9) * vK.y * .6; c = mix(vec3(.012, .013, .017), vec3(.17, .185, .215), smoothstep(.3, .75, s + u.y * .55)); c += vec3(.3, .085, .015) * vL * smoothstep(.3, -.4, u.y);   // 아래쪽은 불빛을 받아 붉음
    c = mix(c, fogC, haze); }
  else if (vK.x < 2.5) { float r = max(0., 1. - length(u) * 2.); a = r * r * .42 * vK.y; c = vec3(1., .36, .08); add = 1.; }
  else { float r = length(u) * 2., b = atan(u.y, u.x), z = max(0., 1. - r) * step(.55, n(vec2(b * 5., floor(t * 24.) + vK.z))) + smoothstep(.22, .0, r); a = clamp(z, 0., 1.) * vK.y; if (a < .02) discard; c = vec3(.62, .86, 1.); add = 1.; }
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - add)); }`;

export function makeWarScars(THREE, K, WC, o) {
  const q = K.rnd((o.seed || 1) * 97 + 13), group = new THREE.Group(), zt = o.zt, G = new WC.Geo(), Y = .1, PV = .2; group.name = 'warScars';
  const rects = [...o.shops, ...o.block].map(c => ({ x: c.pos[0], z: c.pos[2], w: c.size[0] / 2, d: c.size[2] / 2, a: -(c.rotY || 0) })), isShop = new Set(o.shops);
  // 엄폐물·건물과 겹치지 않는 자리인지(m = 여유)
  const free = (x, z, m) => Math.abs(x) < 98 && z > -58 && z < 59 && rects.every(r => { const c = Math.cos(r.a), s = Math.sin(r.a), X = (x - r.x) * c - (z - r.z) * s, Z = (x - r.x) * s + (z - r.z) * c; return Math.abs(X) > r.w + m || Math.abs(Z) > r.d + m; });
  const lampFree = (x, z) => LAMPS.every(l => Math.hypot(Math.abs(x) - l[0], z - l[1]) > 2.2), stone = () => { const k = .72 + q() * .34; return q() < .22 ? [k * .95, k * .56, k * .48] : [k, k * .98, k * .94]; };
  const used = [], apart = (x, z, r) => used.every(u => Math.hypot(u[0] - x, u[1] - z) > u[2] + r) && used.push([x, z, r]);

  // ── 바닥 무늬(재질 하나) ──
  const DP = [], DU = [], DC = [], DI = [], decal = (cell, x, z, w, d, a, y = Y, k = 1, v0 = 0, v1 = 1) => { const c = Math.cos(a), s = Math.sin(a), b = DP.length / 3; for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { DP.push(x + (u * w * c + v * d * s) / 2, y, z + zt + (-u * w * s + v * d * c) / 2); DU.push((cell + (u > 0 ? .995 : .005)) / 4, v > 0 ? v0 : v1); DC.push(k * .58, k * .64, k * .74); } DI.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const FX = [], fire = (x, y, z, s, smoke = 0, H = 9) => { const p = q(); FX.push([x, y + s * .35, z + zt, p, s * 4.6, 0, 2, 0], [x, y, z + zt, p, s, 0, 0, 0], [x + s * .42, y, z + zt + .1, p * .7 + .2, s * .6, 0, 0, 0]); const n = smoke ? Math.round(4 + H * .5) : 0; for (let i = 0; i < n; i++) FX.push([x, y + s * .9, z + zt - .1, p, smoke, H, 1, i / n]); };
  const spark = (x, y, z) => FX.push([x, y, z + zt, q(), 1.5, 0, 3, 0]);

  // ── 덩어리 ──
  const flat = (from, y0, k) => { for (let i = from + 1; i < G.P.length; i += 3) G.P[i] = y0 + (G.P[i] - y0) * k; };
  const cars = [[.42, .2, .16], [.24, .29, .36], [.4, .38, .34], [.2, .22, .25], [.46, .4, .22]];
  const rebar = (x, y, z, n, L = 1.4) => { for (let i = 0; i < n; i++) G.box(L * (.6 + q() * .7), .06, .06, x + (q() - .5) * 1.6, y, z + zt + (q() - .5) * 1.6, 'plain', [.46, .25, .16], { ry: q() * 6.28, rz: q() * .22 }); };
  // 통째로 떨어진 벽 조각: 깨진 가장자리, 두께, 삐져나온 철근. lean = 벽에 기댄 각도(0이면 길 위에 납작하게)
  function slab(x, y, z, w, d, ry, lean, style) { const N = 9, c = Math.cos(ry), s = Math.sin(ry), cl = Math.cos(lean), sl = Math.sin(lean), th = .24, top = [], bot = [], uv = []; for (let i = 0; i < N; i++) { const a = i / N * 6.28 + .35, m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), r = (.78 + q() * .3) / m, X = Math.cos(a) * r * w / 2, Z = Math.sin(a) * r * d / 2, k = lean ? d / 2 - Z : 0; for (const [L, up] of [[top, th], [bot, 0]]) { const YY = lean ? k * sl + up * cl : up + .05 * Math.sin(i * 2), ZZ = lean ? -k * cl + d / 2 + up * sl : Z; L.push([x + X * c + ZZ * s, y + YY, z + zt - X * s + ZZ * c]); } uv.push([Math.min(.99, Math.max(.01, .5 + X / w * .9)), Math.min(.99, Math.max(.01, .5 - Z / d * .9))]); }
    G.poly([...top].reverse(), (q() < .5 ? 'p' : 'x') + style, [...uv].reverse(), [.92, .92, .95]); for (let i = 0; i < N; i++) { const j = (i + 1) % N; G.quad(bot[j], bot[i], top[i], top[j], 'conc', [0, 0, .5, .12], [.8, .78, .74]); } }
  const lowHeap = (x, z, w, d, h, n) => WC.heap(G, x, z + zt, w, d, h, () => q(), 0, [.95, .95, .95], Y - .02) || Array.from({ length: n }, () => { const s = .14 + q() * q() * .34; G.chunk(s, x + (q() - .5) * w * 1.25, Y + s * .3, z + zt + (q() - .5) * d * 1.3, q, stone()); });
  const cable = (P, r = .04) => { for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], m = (p, dx, dy) => [p[0] + dx, p[1] + dy, p[2] + zt + dx * .4]; G.quad(m(a, 0, -r), m(b, 0, -r), m(b, 0, r), m(a, 0, r), 'plain', [0, .4, .3, .5], [.05, .06, .08]); G.quad(m(b, 0, -r), m(a, 0, -r), m(a, 0, r), m(b, 0, r), 'plain', [0, .4, .3, .5], [.05, .06, .08]); G.quad(m(a, -r, 0), m(a, r, 0), m(b, r, 0), m(b, -r, 0), 'plain', [0, .4, .3, .5], [.07, .08, .1]); } };
  // 끊긴 전선: 위에서 늘어져 바닥에 구불구불 눕고 끝에서 불똥
  const cutWire = (x, y, z, dx, dz) => { const P = []; for (let i = 0; i <= 6; i++) { const t = i / 6; P.push([x + dx * .35 * t, y + (Y + .06 - y) * (1 - (1 - t) ** 1.7), z + dz * .35 * t]); } for (let i = 1; i <= 7; i++) { const t = i / 7; P.push([x + dx * (.35 + .65 * t) - Math.sin(t * 7) * dz * .14, Y + .05, z + dz * (.35 + .65 * t) + Math.sin(t * 7) * dx * .14]); } cable(P); return P[P.length - 1]; };
  const pole = (x, z, rx, rz, H = 8.6) => { const at = h => { const cy = Math.cos(rx), sy = Math.sin(rx); return [x - Math.sin(rz) * h * cy, PV + Math.cos(rz) * cy * h, z + Math.cos(rz) * sy * h]; }, n = 6; for (let i = 0; i < n; i++) { const a = at(H * i / n), b = at(H * (i + 1) / n), r0 = .2 - .012 * i, r1 = .2 - .012 * (i + 1); for (let k = 0; k < 6; k++) { const u = k / 6 * 6.2832, v = (k + 1) / 6 * 6.2832, p = (c, r, w) => [c[0] + Math.cos(w) * r, c[1], c[2] + zt - Math.sin(w) * r]; G.quad(p(a, r0, u), p(a, r0, v), p(b, r1, v), p(b, r1, u), 'plain', [k / 6, i / n, (k + 1) / 6, (i + 1) / n], i === 1 && k % 2 ? [.5, .4, .16] : [.4, .41, .44]); } }
    const t = at(H - .7), m = at(H - 1.9); G.box(2.4, .14, .14, t[0], t[1], t[2] + zt, 'plain', [.3, .33, .38], { rz: rz + .12 }); for (const k of [-1, -.45, .45, 1]) G.box(.12, .24, .12, t[0] + k, t[1] + .14 + k * .1, t[2] + zt, 'plain', [.7, .72, .74]); G.box(.7, 1, .7, m[0] + .5, m[1] - .4, m[2] + zt, 'pn1', [.42, .46, .5], { rz, fit: 1 }); return t; };

  // 건물마다: 길로 쏟아진 잔해, 떨어진 벽, 기댄 벽, 뒤집힌 차, 기운 전봇대
  const SG = { P: [], U: [], H: [], I: [], R: [] }, sign = (id, w, x, y, z, ry, rx, rz, i, ph) => { const e = new THREE.Euler(rx, ry, rz, 'YXZ'), b = SG.P.length / 3, n = i % 8, m = v => { v.applyEuler(e); return [v.x + x, v.y + y, v.z + z + zt]; }, h = w * .52; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { SG.P.push(...m(new THREE.Vector3(u * w / 2, v * h / 2, .1))); SG.U.push(((n % 4) + (u > 0 ? .97 : .03)) / 4, 1 - ((n < 4 ? 0 : 1) + .5 - v * .27) / 2); SG.H.push(ph); } SG.I.push(b, b + 1, b + 2, b, b + 2, b + 3);
    const g0 = G.P.length, B = (a, c, d, X, Yy, Z) => { const F = [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]].map(k => m(new THREE.Vector3(X + k[0] * a / 2, Yy + k[1] * c / 2, Z + k[2] * d / 2))); for (const f of [[0, 1, 2, 3], [1, 5, 6, 2], [4, 0, 3, 7], [3, 2, 6, 7], [5, 4, 7, 6], [4, 5, 1, 0]]) G.quad(...f.map(k => F[k]), 'plain', [0, 0, .4, .3], [.2, .23, .28]); }; B(w + .16, h + .16, .18, 0, 0, 0); if (id) SG.R.push({ id, s: [b, b + 4], g: [g0 / 3, G.P.length / 3] }); };
  let ci = 0;
  o.shops.forEach((c, n) => { const [x, , z] = c.pos, [W, , D] = c.size, zf = z + D / 2, side = Math.sign(x), xs = x - side * (W / 2), st = c.b.style ?? n % 6, hurt = c.b.hurt || 0;
    // 앞쪽 보도 가장자리에서 길로 번진 낮은 잔해
    const u = x + (q() - .5) * W * .6; if (free(u, zf + 4, 1.6)) { lowHeap(u, zf + 3.5, 4.5 + hurt * 1.6 + q() * 2, 2.6, .3, 9 + hurt * 4); decal(3, u, zf + 4.8, 11, 7, q() * 6.28, Y + .004); if (hurt > 1 || q() < .4) { slab(u + (q() - .5) * 3, Y + .1, zf + 5 + q(), 2.6 + q() * 1.6, 2 + q(), q() * 6.28, 0, st); rebar(u, Y + .2, zf + 5, 3); } }
    if (n % 3 === 0) slab(x + side * W * .22, PV, zf + 1.1, 2.6, 2.6, (q() - .5) * .3, 1.05, st);
    // 대로·골목 쪽 옆면
    const zs = z + (q() - .5) * D * .4, sx = xs - side * 1.15; if (free(sx - side * 2.5, zs, 1.2)) { if (n % 4 === 1 && lampFree(sx, zs)) { const f = G.P.length; WC.wreck(G, sx, zs + zt, Math.PI / 2 + (q() - .5) * .2, q, { y: PV, flip: ci % 2, col: cars[ci++ % 5] }); if (q() < .7) fire(sx, PV + .9, zs + .3, 1.1 + q() * .5, 1.3, 13); decal(0, sx - side, zs, 7, 7, q() * 6, PV + .03, .9); void f; } else if (n % 4 !== 3) { lowHeap(sx - side * 2, zs, 2.6, 4.4, .32, 10); decal(3, sx - side * 3, zs, 6, 9, q() * 6.28, Y + .004); } }
    // 기운 전봇대와 끊긴 전선: 앞쪽 바깥 모서리 보도
    if (n % 3 === 1) { const px = x + side * (W / 2 + 1.1), pz = zf + 1.2; if (lampFree(px, pz) && free(px, pz, .5)) { const t = pole(px, pz, (q() - .2) * .12, side * (.09 + q() * .13)); for (const k of [-1, .5]) { const e = cutWire(t[0] + k, t[1] + .2, t[2], -side * (3 + q() * 4), 2.5 + q() * 2.5); if (k < 0) spark(e[0], e[1] + .3, e[2]); } const w = x - side * W * .3; cable(Array.from({ length: 9 }, (_, i) => { const a = i / 8; return [t[0] + (w - t[0]) * a, t[1] + (7.2 - t[1]) * a - Math.sin(a * 3.14) * 1.5, t[2] + (zf + .1 - t[2]) * a]; })); } }
    // 간판: 한쪽 고리만 남아 매달린 것(건물이 크게 부서지면 함께 사라짐), 보도에 떨어진 것
    if (n % 2 === 0) sign(c.id, 2.7, x - side * W * .2, 3.1, zf + .34, 0, 0, side * (.28 + q() * .3), n, q() * .8 + .1); if (n % 3 === 2) sign(0, 2.8, u + 2.4, PV + .75, zf + 1.7, (q() - .5) * .8, -.6, (q() - .5) * .3, n + 3, n % 2 ? 0 : q() * .8 + .1); });

  // 길 한가운데: 기체에 밟혀 납작해진 차(높이 0.5m 이하), 떨어진 벽, 쓰러진 전봇대, 그을음, 궤도 자국
  const spots = (N, zone, m, r, f) => { for (let i = 0, k = 0; k < N && i < N * 14; i++) { const [x, z] = zone(i); if (free(x, z, m) && apart(x, z, r)) { f(x, z, k); k++; } } }, inRoad = i => i % 5 < 3 ? [(q() - .5) * 180, 30 + q() * 26] : i % 5 === 3 ? [(q() - .5) * 20, q() * 78 - 52] : [(q() - .5) * 180, -14 + (q() - .5) * 9];
  spots(22, inRoad, 2.6, 5, (x, z, k) => { const f = G.P.length; WC.wreck(G, x, z + zt, q() * 6.28, q, { y: Y, col: cars[k % 5] }); flat(f, Y, .34); decal(0, x, z, 8.5, 8.5, q() * 6.28, Y + .003); decal(3, x + 1, z + 1, 7, 7, q() * 6.28, Y + .005); if (k % 2 === 0) fire(x + .5, Y + .35, z, .9 + q() * .7, 1.1, 10); });
  spots(13, inRoad, 2.4, 4.4, (x, z, k) => { const a = q() * 6.28; decal(3, x, z, 9, 9, a, Y + .004); slab(x, Y + .06, z, 3 + q() * 1.8, 2.3 + q(), a, 0, k % 6); slab(x + Math.cos(a) * 2.4, Y + .04, z - Math.sin(a) * 2.4, 1.6, 1.3, a + 1, 0, k % 6); rebar(x, Y + .2, z, 4); for (let i = 0; i < 9; i++) { const s = .12 + q() * q() * .32; G.chunk(s, x + (q() - .5) * 7, Y + s * .3, z + zt + (q() - .5) * 6, q, stone()); } });
  spots(6, inRoad, 4.8, 6, (x, z) => { const a = (q() - .5) * 1.4, c = Math.cos(a), s = Math.sin(a), L = 9; for (let i = 0; i < 3; i++) G.box(L / 3 - .06, .3, .3, x + (i - 1) * L / 3 * c, Y + .02 + (i === 1 ? .04 : 0), z + zt - (i - 1) * L / 3 * s, 'plain', i ? [.36, .37, .4] : [.4, .33, .16], { ry: a + (i - 1) * .05 }); G.box(.14, .14, 2.2, x + 3.9 * c, Y + .2, z + zt - 3.9 * s, 'plain', [.3, .33, .38], { ry: a }); const e = [x + 4.4 * c, z - 4.4 * s]; for (const k of [-.9, 0, .9]) { const P = []; for (let i = 0; i <= 9; i++) { const t = i / 9 * (5 + k * 2); P.push([e[0] + t * c + Math.sin(t * 1.3 + k) * s * 1.1, Y + .05, e[1] - t * s + Math.sin(t * 1.3 + k) * c * 1.1 + k]); } cable(P); if (!k) spark(P[9][0], Y + .3, P[9][2]); } });
  spots(22, inRoad, 1.8, 2.5, (x, z, k) => decal(k % 3 ? 1 : 0, x, z, 4.5 + q() * 4, 4.5 + q() * 4, q() * 6.28, Y + .002));
  for (let i = 0; i < 520; i++) { const [x, z] = inRoad(i); if (!free(x, z, .4)) continue; const s = .07 + q() ** 3 * .34; G.chunk(s, x, Y + s * .3, z + zt, q, stone()); }
  // 전차가 지나간 궤도 자국: 살짝 휜 긴 띠
  for (const [x, z, a, n, b] of [[-86, 52, 1.72, 22, .012], [o.canal ? 4 : -6, 24, 0.06, 13, -.01], [20, 34, 1.4, 14, .02], [-80, -12, 1.57, 12, 0], [30, -16, 1.62, 11, .004]]) { let X = x, Z = z, A = a; for (let i = 0; i < n; i++) { decal(2, X, Z, 3.4, 4.05, Math.PI + A, Y + .001, .8); A += b; X += Math.sin(A) * 4; Z += (a < .5 ? -1 : -Math.cos(A)) * (a < .5 ? 4 * Math.cos(A) : 4) * (a < .5 ? 1 : 1); } }
  // 뒤쪽 골목과 구역 가장자리에서 오르는 굵은 연기(기체 앞을 가리지 않게 길 위에는 안 세움)
  for (const [x, y, z, s, H] of [[-31, 7, -31, 3, 26], [33, 8, -32, 3.4, 30], [-66, 7, -2, 2.6, 22], [72, 8, 0, 2.8, 24], [-94, 6, 22, 3, 26], [95, 6, 18, 3, 26], [4, 10, -66, 4, 34]]) { const n = 15, p = q(); for (let i = 0; i < n; i++) FX.push([x, y, z + zt, p, s, H, 1, i / n]); }

  const solidM = WC.wallM.clone(); solidM.userData = { wet: 1 }; o.hide(solidM); solidM.userData.cut = 1; const solid = G.mesh(solidM); group.add(solid);
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(DP, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(DU, 2)); dg.setAttribute('color', new THREE.Float32BufferAttribute(DC, 3)); dg.setIndex(DI);
  const dt = new THREE.CanvasTexture(groundCanvas()); dt.colorSpace = THREE.SRGBColorSpace; dt.anisotropy = 8; const dm = new THREE.Mesh(dg, new THREE.MeshBasicMaterial({ map: dt, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); dm.renderOrder = 1; dm.name = 'markScar'; dm.userData.noMirror = true; group.add(dm);
  const st = new THREE.CanvasTexture(signCanvas(o.ads)); st.colorSpace = THREE.SRGBColorSpace; const T = { value: 0 }, sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(SG.P, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(SG.U, 2)); sg.setAttribute('ph', new THREE.Float32BufferAttribute(SG.H, 1)); sg.setIndex(SG.I);
  // ph = 0 이면 꺼진 간판, 아니면 제각각 끊기듯 깜빡임
  const signs = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: { map: { value: st }, t: T, off: { value: o.signOff ? 1 : 0 } }, vertexShader: 'attribute float ph; uniform float t, off; varying vec2 u; varying float k; void main() { u = uv; float a = sin(t * 2.3 + ph * 40.) + sin(t * 5.1 + ph * 90.), b = step(.5, fract(t * 9. + ph * 13.)); k = ph <= 0. ? .13 : a > .2 ? 1. : a > -.5 ? mix(.2, .9, b) : .16; k = mix(k, .42, off); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D map; varying vec2 u; varying float k; void main() { gl_FragColor = vec4(texture2D(map, u).rgb * k, 1.);\n#include <colorspace_fragment>\n}' })); group.add(signs);
  FX.sort((a, b) => a[2] - b[2]); const fg = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1), order = [2, 1, 0, 3]; FX.sort((a, b) => order.indexOf(a[6]) - order.indexOf(b[6])); fg.index = pl.index; fg.setAttribute('position', pl.attributes.position);
  fg.setAttribute('iP', new THREE.InstancedBufferAttribute(new Float32Array(FX.flatMap(f => f.slice(0, 4))), 4)); fg.setAttribute('iS', new THREE.InstancedBufferAttribute(new Float32Array(FX.flatMap(f => f.slice(4))), 4)); fg.instanceCount = FX.length;
  const fx = new THREE.Mesh(fg, new THREE.ShaderMaterial({ vertexShader: FV, fragmentShader: FF, uniforms: { t: T, nz: { value: noiseTex(THREE) }, fogC: { value: new THREE.Color(o.fog ?? 0x141c2a) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); fx.renderOrder = 3; fx.name = 'scarFx'; group.add(fx);
  for (const m of [solid, dm, signs, fx]) { m.frustumCulled = false; m.userData.keep = true; }

  // 건물이 2단계 넘게 부서지면 거기 매달린 간판을 접음(0.3초마다 확인)
  let last = -1; const fold = (geo, [a, b]) => { const P = geo.attributes.position; for (let i = a; i < b; i++) P.setXYZ(i, 0, -9, 0); P.needsUpdate = true; };
  const tick = t => { T.value = t; if (t - last < .3 && t >= last) return; last = t; for (const r of SG.R) if (!r.off && o.stage(r.id) >= 2) { r.off = 1; fold(sg, r.s); fold(solid.geometry, r.g); } };
  return { group, tick, setQuality: v => { fx.visible = v !== '낮음'; }, stats: { tris: G.I.length / 3 + DI.length / 3 + FX.length * 2, fx: FX.length } };
}
