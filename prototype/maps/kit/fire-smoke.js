// 전장에 깔린 불과 연기(2026-12-25, 윤호 "화염과 연기도 살짝 디테일 올리자"). 불 하나 = 불길 3 + 불티 + 바닥·벽에 비친 빛, 연기 기둥 하나 = 피어오르며 찢어지는 덩이 여럿.
//   const F = makeFireSmoke(THREE)
//   F.mood('낮'|'노을'|'밤비'|없음, 안개색)      시간대 색. 불을 놓기 전에 부를 것(비 오는 판은 낮게 깔리는 김을 더 놓음)
//   F.fire(부모, x, y, z, 크기, 씨앗, { floor, wall })   floor = 빛이 비칠 바닥 높이(없으면 안 그림), wall = [벽 x, 보는 쪽 ±1]. 돌려주는 것 = 벽 빛 끄기
//   F.smoke(부모, x, y, z, 굵기, 높이, 덩이 수, 씨앗)
//   F.spark(부모, x, y, z)                      끊긴 전선 불똥
//   F.show(부모, 켬)                            그 부모에 단 불·연기만 켜고 끔(처음부터 꺼 두었다가 건물이 무너지면 켜기)
//   F.tick(초)  F.quality('높음'|'보통'|'낮음')  F.bots([자리, 자리])  기체와 카메라 사이에 낀 연기는 거의 비움
// 그리기 횟수: 전장 전체에서 1번(거울에는 불과 불빛만). 자리는 처음에 한 번만 적고 움직임은 모두 그래픽카드가 계산함
const CAP = 1024;
// lit 빛 받은 쪽, mid, dark 그늘, warm 불에 달궈진 밑동, a 진하기, glow 불빛 세기, wind 바람(1초·1m 높이마다 밀리는 정도), rise 연기가 닿는 높이 배율, steam 김
const MOOD = {
  밤: { lit: 0x4c5668, mid: 0x2a3240, dark: 0x11151d, warm: 0x8a3a12, a: .78, glow: .8, wind: [.42, 0, -.06], rise: 1, steam: 0 },
  낮: { lit: 0x8d8c88, mid: 0x666766, dark: 0x44464a, warm: 0x9a5a32, a: .7, glow: .42, wind: [.42, 0, -.06], rise: 1, steam: 0 },
  노을: { lit: 0xb98262, mid: 0x74524c, dark: 0x43343c, warm: 0xa8501f, a: .74, glow: .62, wind: [.36, 0, .05], rise: 1, steam: 0 },
  밤비: { lit: 0x5c6874, mid: 0x343e49, dark: 0x161b22, warm: 0x8a3a12, a: .74, glow: .68, wind: [.6, 0, -.1], rise: .62, steam: 1 },
};
const Q = { 높음: 1, 보통: .7, 낮음: .4 };   // iQ가 이 값보다 큰 것은 안 그림

// iP = 자리(m)+씨앗, iS = 크기, 높이, 종류, 차례, iQ = 화질 순서
// 종류: 0 불길 1 연기 2 불빛 무리 3 전선 불똥 4 불티 5 바닥에 비친 빛 6 낮게 깔리는 김 7 벽에 비친 빛
const VS = `attribute vec4 iP, iS; attribute float iQ; uniform float t, uQ, uRise; uniform vec3 wind; uniform vec4 bA, bB; varying vec2 u; varying vec4 vK; varying float vD, vL;
// 기체보다 카메라에 가깝고 화면에서 겹치는 연기는 비움: 연기가 기체 윤곽을 가리지 않게
float clr(vec4 b, vec3 m, float r, float k) { if (b.w <= 0.) return 1.; vec3 c = (viewMatrix * vec4(b.xyz, 1.)).xyz; if (m.z <= c.z - 2. * k || m.z > -.01) return 1.; float s = c.z / m.z; return mix(.1, 1., smoothstep(3. * k, 7. * k, length(m.xy * s - c.xy) - r * s * .4)); }
void main() {
  u = position.xy; vL = 0.; vD = 0.; vK = vec4(iS.z, 1., iP.w, iS.w); int K = int(iS.z + .5); gl_Position = vec4(2., 2., 2., 1.);
  if (iQ > uQ || iS.x <= 0. || (cameraPosition.y < 0. && K != 0 && K != 2)) return;   // 젖은 바닥 거울에는 불길과 불빛만
  float k = length(modelMatrix[0].xyz), s = iS.x, a = 1.; vec3 p = iP.xyz, lean = vec3(0.); vec2 q = u;
  if (K == 0) { float h = (u.y + .5) * s * (1.85 + .2 * sin(t * 6.3 + iP.w * 9.)); q = vec2(u.x * s * 1.5, h); lean = wind * h * h * .3 / s; }
  else if (K == 1) { float H = iS.y * uRise, l = fract(t * (1.5 + .9 * iP.w) / H + iS.w), w = s * (.95 + 2.2 * l) * (1. + (1. - uQ) * .35); p.y += pow(l, .85) * H; p += wind * l * l * H; p.x += sin(iS.w * 21. + t * .3) * s * .25; q *= w; vL = l; a = smoothstep(0., .06, l) * (1. - smoothstep(.72, 1., l)); }
  else if (K == 2) { q *= s * (1. + .07 * sin(t * 11. + iP.w * 20.)); a = .8 + .2 * sin(t * 13. + iP.w * 31.) * sin(t * 7.3 + iP.w * 11.); }
  else if (K == 3) { float c = fract(t * .31 + iP.w); a = step(.0, .16 - c) * step(.35, fract(t * 17. + iP.w * 7.)); q *= s; }
  else if (K == 4) { float c = fract(t * (.38 + .3 * iS.w) + iS.w * 7.3 + iP.w); vL = c; p.y += c * iS.y; p += wind * c * c * iS.y * 1.5; p.x += sin(c * 9. + iS.w * 40.) * s * 5. * c; p.z += cos(c * 7. + iS.w * 23.) * s * 4. * c; a = smoothstep(0., .1, c) * step(.2, fract(c * 5. + iS.w * 3.)); q *= 1. - .55 * c; }
  else if (K == 6) { float l = fract(t * (.05 + .03 * iP.w) + iS.w); vL = l; p += vec3(wind.x, 0., wind.z) * (l - .3) * 9.; a = smoothstep(0., .25, l) * smoothstep(1., .55, l); q *= vec2(s * (.8 + .7 * l), s * .32); }
  else a = .8 + .2 * sin(t * 13. + iP.w * 31.) * sin(t * 7.3 + iP.w * 11.);
  if (a < .01) return;
  vec4 w = modelMatrix * vec4(p, 1.); vec3 f = cameraPosition - w.xyz; vD = length(f) / k;
  if (K == 5) w.xyz += vec3(u.x, 0., -u.y) * s * k;                                   // 바닥에 눕힌 빛
  else if (K == 7) w.xyz += vec3(0., u.y * s * .8, u.x * s) * k;                        // 벽(x쪽을 보는 면)에 붙인 빛
  else { vec3 r = normalize(cross(vec3(0., 1., 0.), f)), up = K == 0 || K == 6 ? vec3(0., 1., 0.) : normalize(cross(f, r)); if (K == 4) { q *= max(s, vD * .0024) * vec2(.8, 2.3); q.x += q.y * wind.x * .35; } w.xyz += (r * q.x + up * q.y + lean) * k; }
  if (K == 1 || K == 6) { a *= smoothstep(5., 15., vD); vec3 m = (viewMatrix * w).xyz - vec3(q * k, 0.); float R = s * (K == 1 ? .4 + 1.2 * vL : .5) * k; a *= clr(bA, m, R, k) * clr(bB, m, R, k); if (a < .02) return; }
  vK.y = a; gl_Position = projectionMatrix * viewMatrix * w; }`;

const FS = `uniform float t, uA, uG; uniform vec3 fogC, cL, cM, cD, cW; uniform sampler2D nz; varying vec2 u; varying vec4 vK; varying float vD, vL;
float n(vec2 p) { return texture2D(nz, p * .015625).r; }
void main() { vec3 c; float a, add = 0., haze = clamp((vD - 70.) / 260., 0., .75); int K = int(vK.x + .5);
  if (K == 0) {   // 불길: 위로 갈수록 흔들리며 갈라지고 끝은 조각으로 떨어져 나감. 만화풍에 맞게 네 단으로 끊음
    float y = u.y + .5, z = vK.z * 37., x = u.x * 2. + (n(vec2(z, y * 2.6 - t * 2.1)) - .5) * 1.25 * y;
    float w = .74 * pow(max(0., 1. - y), .62) * (.72 + .28 * smoothstep(0., .16, y)), s = n(vec2(x * 3.4 + z, y * 3. - t * 3.1)) * .62 + n(vec2(x * 8. - z, y * 6.4 - t * 5.2)) * .38;
    float e = (1. - abs(x) / max(w, .03)) * (1.12 - y * .8) + (s - .5) * (.55 + 2.1 * y); if (e < .2 || y > .985) discard;
    c = e > .98 - .1 * y ? vec3(1., .9, .56) : e > .66 ? vec3(1., .66, .16) : e > .38 ? vec3(1., .36, .05) : vec3(.62, .1, .02); a = 1.; add = .3; }
  else if (K == 1) {   // 연기: 뭉게뭉게한 덩이. 왼쪽 위에서 빛을 받고, 오를수록 옅어지다 가장자리부터 찢어져 사라짐
    float z = vK.w * 47. + vK.z * 13., r = length(u) * 2.; vec2 p = u * 3.1 + vec2(z, z * .7 - t * .16), q = u * 7.5 - vec2(z, t * .22); float s = n(p) * .64 + n(q) * .36, d = 1. - r + (s - .5) * 1.05, th = .1 + .5 * vL * vL;
    if (d < th || r > 1.) discard; float g = s - n(p + vec2(-.42, .5)) * .64 - n(q + vec2(-.42, .5)) * .36, l = g * 1.5 + dot(u, vec2(-.75, 1.05)) + .05;
    c = mix(.66, 1., smoothstep(0., .5, vL)) * mix(mix(cD, cM, smoothstep(-.2, -.13, l)), cL, smoothstep(.2, .28, l)); float hot = smoothstep(.2, .0, vL); c = mix(c, cW, hot * smoothstep(.25, -.3, u.y + g * .5) * .8); c = mix(c, fogC, haze);
    a = smoothstep(th, th + .13, d) * vK.y * uA * (1. - .62 * vL); }
  else if (K == 2) { float r = max(0., 1. - length(u) * 2.); a = r * r * .42 * vK.y * uG; c = vec3(1., .36, .08); add = 1.; }
  else if (K == 3) { float r = length(u) * 2., b = atan(u.y, u.x), z = max(0., 1. - r) * step(.55, n(vec2(b * 5., floor(t * 24.) + vK.z))) + smoothstep(.22, .0, r); a = clamp(z, 0., 1.) * vK.y; if (a < .02) discard; c = vec3(.62, .86, 1.); add = 1.; }
  else if (K == 4) { float d = length(vec2(u.x / (.32 + .5 * (u.y + .5)), u.y)) * 2.; if (d > 1.) discard; c = vL < .35 ? vec3(1., .8, .36) : vL < .7 ? vec3(1., .46, .08) : vec3(.7, .16, .03); a = smoothstep(1., .45, d) * (1. - .5 * vL); add = .6; }
  else if (K == 6) { float z = vK.w * 31. + vK.z * 17., s = n(vec2(u.x * 5. + z - t * .1, u.y * 2.4 + z)) * .6 + n(vec2(u.x * 11. - z, u.y * 5. + t * .12)) * .4, d = (1. - length(u * vec2(2., 2.))) + (s - .5) * .8; if (d < .06) discard; c = mix(cL * 1.5, fogC, haze); a = (smoothstep(.06, .34, d) * .7 + step(.42, d) * .3) * .42 * vK.y; }
  else { float r = length(u) * 2. + (n(u * 6. + vK.z * 20. + vec2(0., t * .9)) - .5) * .34; if (r > 1.) discard; a = (step(r, .36) * .09 + step(r, .66) * .08 + (1. - r) * .26) * vK.y * uG; c = vec3(1., .36, .07); add = 1.; }   // 비친 빛: 세 겹으로 일렁임
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a * (1. - add)); }`;

// 연기 무늬: 화면 점마다 계산하던 잡음을 그림 한 장(64칸이 되풀이됨)으로 미리 구워 읽기만 함
function noiseTex(THREE) { const N = 256, C = 64, d = new Uint8Array(N * N * 4), v = new Float32Array(C * C); let sd = 77; for (let i = 0; i < C * C; i++) { sd = (sd * 1664525 + 1013904223) >>> 0; v[i] = sd / 4294967296; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x * C / N, Y = y * C / N, i = Math.floor(X), j = Math.floor(Y); let f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = (p, q) => v[(q % C) * C + p % C], k = (a(i, j) * (1 - f) + a(i + 1, j) * f) * (1 - g) + (a(i, j + 1) * (1 - f) + a(i + 1, j + 1) * f) * g; d.fill(Math.round(k * 255), (y * N + x) * 4, (y * N + x) * 4 + 4); }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }

export function makeFireSmoke(THREE) {
  const U = { t: { value: 0 }, uQ: { value: 1 }, uA: { value: 0 }, uG: { value: 0 }, uRise: { value: 1 }, wind: { value: new THREE.Vector3() }, nz: { value: null }, bA: { value: new THREE.Vector4() }, bB: { value: new THREE.Vector4() } };
  for (const k of ['fogC', 'cL', 'cM', 'cD', 'cW']) U[k] = { value: new THREE.Color() };
  let M = MOOD.밤, mesh = null, n = 0, A = null, seed = 5; const q = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }, v = new THREE.Vector3(), m = new THREE.Matrix4();
  function mood(id, fog) { M = MOOD[id] || MOOD.밤; U.cL.value.set(M.lit); U.cM.value.set(M.mid); U.cD.value.set(M.dark); U.cW.value.set(M.warm); U.uA.value = M.a; U.uG.value = M.glow; U.uRise.value = M.rise; U.wind.value.set(...M.wind); U.fogC.value.set(fog ?? 0x141c2a); }
  mood();
  // 겹치는 순서: 바닥·벽 빛 → 불빛 → 연기 → 불길 → 불티. 종류마다 자리 순서만 고치면 되도록 차례 표를 따로 둠
  const ORDER = [3, 2, 1, 5, 4, 0, 2, 0], rows = [];
  function flush() { const L = rows.slice().sort((a, b) => ORDER[a.s[2]] - ORDER[b.s[2]]); n = Math.min(CAP, L.length); L.length = n; L.forEach((r, i) => { r.i = i; A.iP.array.set(r.p, i * 4); A.iS.array.set(r.s, i * 4); A.iQ.array[i] = r.q; }); for (const k of ['iP', 'iS', 'iQ']) A[k].needsUpdate = true; mesh.geometry.instanceCount = n; }
  function add(parent, L) {
    if (!mesh) { const g = new THREE.InstancedBufferGeometry(), pl = new THREE.PlaneGeometry(1, 1), at = k => new THREE.InstancedBufferAttribute(new Float32Array(CAP * k), k); g.index = pl.index; g.setAttribute('position', pl.attributes.position); A = { iP: at(4), iS: at(4), iQ: at(1) }; for (const k in A) g.setAttribute(k, A[k]); g.instanceCount = 0; U.nz.value = noiseTex(THREE);
      mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
      mesh.name = 'fireFx'; mesh.renderOrder = 3; mesh.frustumCulled = false; mesh.userData.keep = true; mesh.onBeforeRender = () => { if (add.dirty) { add.dirty = 0; for (const r of rows) if (r.pr) place(r); flush(); } }; parent.add(mesh); }
    const R = L.map(([p, s, Qk]) => ({ p, s, q: Qk, pr: parent, own: parent })); rows.push(...R); add.dirty = 1; mesh.geometry.instanceCount = Math.max(1, n); return R; }
  // 부모가 달라도 한 덩어리로 그리려고 자리를 옮겨 적음(그릴 때 한 번: 그 전에는 부모 묶음이 아직 제자리가 아닐 수 있음)
  function place(r) { if (r.pr !== mesh.parent) { m.copy(mesh.parent.matrixWorld).invert().multiply(r.pr.matrixWorld); v.set(r.p[0], r.p[1], r.p[2]).applyMatrix4(m); r.p[0] = v.x; r.p[1] = v.y; r.p[2] = v.z; } r.pr = null; }
  const frac = x => x - Math.floor(x);
  function fire(parent, x, y, z, s, ph = q(), o = {}) { const w = frac(ph * .371 + .13), L = [[[x, y + s * .5, z, w], [s * 3.3, 0, 2, 0], 0], [[x, y, z, w], [s, 0, 0, 0], 0], [[x + s * .46, y, z + .1, frac(w + .37)], [s * .62, 0, 0, 0], 0], [[x - s * .4, y, z + .06, frac(w + .71)], [s * .5, 0, 0, 0], .6]];
    for (let i = 0; i < 7; i++) L.push([[x + (q() - .5) * s * .7, y + s * .5, z, w], [.075 + q() * .05, 2.2 + s * 2.4, 4, q()], i < 3 ? .5 : .9]);
    if (o.floor != null) L.push([[x, o.floor + .03, z + s * .3, w], [s * 4.8, 0, 5, 0], .5]); if (M.steam && o.floor != null) for (let i = 0; i < 2; i++) L.push([[x, o.floor + s * .4 + .2, z + .3, w], [s * 3.4, 0, 6, i / 2], .6]);
    const n0 = L.length; if (o.wall) L.push([[o.wall[0] + o.wall[1] * .14, y + s * .9, z, w], [s * 4.4, 0, 7, 0], .5]); const R = add(parent, L), W = o.wall && R[n0];
    return () => { if (W && W.s[0]) { W.s[0] = 0; add.dirty = 1; } }; }
  function smoke(parent, x, y, z, s, H, k = 7, ph = q()) { const w = frac(ph * .371 + .29); add(parent, Array.from({ length: k }, (_, i) => [[x, y, z - .1, w], [s, H, 1, i / k], [0, .9, .3, .6][i % 4]])); }
  // 부모 묶음 하나의 불·연기를 켜고 끔(한 덩어리로 그려서 묶음의 visible 로는 안 꺼짐)
  function show(parent, on) { for (const r of rows) if (r.own === parent) { r.s0 ??= r.s[0]; r.s[0] = on ? r.s0 : 0; add.dirty = 1; } }
  const spark = (parent, x, y, z, ph = q()) => { add(parent, [[[x, y, z, ph], [1.5, 0, 3, 0], .3]]); };
  const bots = P => [U.bA, U.bB].forEach((u, i) => P[i] ? u.value.set(P[i].x, P[i].y, P[i].z, 1) : u.value.set(0, 0, 0, 0));
  return { mood, fire, smoke, spark, show, bots, tick: t => { U.t.value = t; }, quality: v => { U.uQ.value = Q[v] ?? 1; }, get count() { return rows.length; } };
}
