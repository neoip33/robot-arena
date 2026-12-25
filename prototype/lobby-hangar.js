/* 로비 격납고 공간(윤호 기준 그림 2026-12-23): 크레인·철골 통로·형광등·사슬·드럼통·턴테이블·용접 불꽃·김.
   모두 코드로 만든 3D. 고정된 물건은 재질별로 한 덩어리로 합쳐 그리는 횟수를 줄임(전체 10번 안팎).
     const H = buildHangar({ lite });  → { scene, fx, turn, flash(), tick(dt, t), key }
   scene = 외곽선(잉크)을 입힐 물건들, fx = 외곽선 뒤에 얹는 빛·김·불꽃(lobby-look.js가 깊이를 넘겨줌), turn = 도는 원판(기체를 여기에 올림)
   좌표: 기체 자리가 원점, 카메라 쪽이 +z, 1칸 = 2.4m(기체 키 약 3.3칸 = 8m) */
import * as T from 'three';
import { mergeGeometries } from './vendor/three/examples/jsm/utils/BufferGeometryUtils.js';

const C = { wall: 0x3d484a, wall2: 0x323c3f, beam: 0x3b464a, beamD: 0x293236, deck: 0x4c5759, crane: 0x9a6a3c, craneD: 0x705030, rail: 0xa98238, wood: 0x6f5a40, woodD: 0x4e3c2a, dark: 0x262e33, steel: 0x7b878a, red: 0x5f332c, blue: 0x33464f, green: 0x55604a, rubber: 0x1d2225, roof: 0x2b3539 };

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();

/** 이어 붙여도 티 안 나는 때·녹 무늬. R=얼룩, G=흘러내린 자국, B=긁힘 */
function grimeTex(N = 512) {
  const lat = (n, m) => { const a = Array.from({ length: n * m }, rnd); return (u, v) => { const x = u * n, y = v * m, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, s = f * f * (3 - 2 * f), t = g * g * (3 - 2 * g), A = (p, q) => a[((q % m + m) % m) * n + (p % n + n) % n]; return (A(i, j) * (1 - s) + A(i + 1, j) * s) * (1 - t) + (A(i, j + 1) * (1 - s) + A(i + 1, j + 1) * s) * t; }; };
  const L = [lat(4, 4), lat(9, 9), lat(21, 21), lat(60, 60)], S = [lat(48, 3), lat(110, 5)], c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'), im = x.createImageData(N, N), D = im.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i / N, v = j / N, k = (j * N + i) * 4; D[k] = 255 * (L[0](u, v) * .4 + L[1](u, v) * .3 + L[2](u, v) * .2 + L[3](u, v) * .1); D[k + 1] = 255 * (S[0](u, v) * .6 + S[1](u, v) * .4); D[k + 2] = 0; D[k + 3] = 255; }
  x.putImageData(im, 0, 0); x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(0,0,255,${rr(.2, .9)})`; x.lineWidth = rr(.6, 1.8); const a = rnd() * N, b = rnd() * N, an = rr(-.5, .5) + (rnd() < .3 ? 1.5 : 0), l = rr(8, 60); x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(an) * l, b + Math.sin(an) * l); x.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
/** 칠한 금속: 좌표로 무늬를 입혀 상자마다 그림을 따로 만들지 않아도 낡아 보임. stripe = 노랑·검정 경고 줄무늬 */
function paint(m, G, { stripe = 0, k = 1 } = {}) {
  m.onBeforeCompile = s => {
    s.uniforms.gT = { value: G };
    s.vertexShader = 'varying vec3 gP;varying vec3 gN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vec4 gw=vec4(transformed,1.);gP=(modelMatrix*gw).xyz;gN=mat3(modelMatrix)*objectNormal;');
    s.fragmentShader = 'uniform sampler2D gT;varying vec3 gP;varying vec3 gN;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 {vec3 a=abs(gN);vec2 q=a.y>max(a.x,a.z)?gP.xz:a.x>a.z?gP.zy:gP.xy;bool up=a.y>max(a.x,a.z);
  ${stripe ? 'float st=smoothstep(.47,.53,fract((q.x+q.y)*2.6));diffuseColor.rgb=mix(vec3(.62,.38,.07),vec3(.035,.04,.045),st);' : ''}
  vec3 g=texture2D(gT,q*.23).rgb,h=texture2D(gT,q*.9+.37).rgb;
  float bl=g.r*.65+h.r*.35,sk=up?.5:g.g;
  float dirt=clamp((.62-bl)*2.4,0.,1.)+clamp((.42-sk)*1.6,0.,.5);
  diffuseColor.rgb*=mix(1.12,.5,clamp(dirt*${k.toFixed(2)},0.,1.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.07,.035),smoothstep(.60,.72,h.r*.5+g.g*.5)*.5*${k.toFixed(2)});
  diffuseColor.rgb+=(h.b*.10+g.b*.05)*vec3(.8,.9,1.);}`);
  };
  m.customProgramCacheKey = () => 'lob' + stripe + k; return m;
}

export function buildHangar({ lite = false } = {}) {
  const scene = new T.Scene(), fx = new T.Scene(), G = grimeTex();
  scene.background = new T.Color(0x0b1116); scene.fog = new T.FogExp2(0x22313a, .036);
  const buf = { m: [], s: [], g: [], w: [] }, V = new T.Vector3(), E = new T.Euler(), Q = new T.Quaternion(), M = new T.Matrix4(), ONE = new T.Vector3(1, 1, 1);
  // ── 합치기 도구 ──
  const put = (k, g, c, x, y, z, rx = 0, ry = 0, rz = 0) => {
    g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), ONE)); g.deleteAttribute('uv');
    const n = g.attributes.position.count, a = new Float32Array(n * 3), col = new T.Color(c); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); buf[k].push(g);
  };
  const vary = (c, d = .08) => new T.Color(c).multiplyScalar(1 + rr(-d, d));
  const box = (w, h, d, x, y, z, c, ry = 0, rz = 0, rx = 0, k = 'm') => put(k, new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz);
  const cyl = (r, h, x, y, z, c, rx = 0, rz = 0, r2 = r, n = 14, k = 'm') => put(k, new T.CylinderGeometry(r2, r, h, n), c, x, y, z, rx, 0, rz);
  const rod = (a, b, w, c, k = 'm') => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), g = new T.BoxGeometry(w, w, L).toNonIndexed(); g.lookAt(B.clone().sub(A)); put(k, g, c, (A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); };
  const tube = (pts, r, c, n = 24, rad = 6) => put('m', new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), n, r, rad), c, 0, 0, 0);
  const sag = (a, b, d, r, c) => tube([a, [a[0] * .7 + b[0] * .3, Math.min(a[1], b[1]) - d * .8, a[2] * .7 + b[2] * .3], [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - d, (a[2] + b[2]) / 2], [a[0] * .3 + b[0] * .7, Math.min(a[1], b[1]) - d * .8, a[2] * .3 + b[2] * .7], b], r, c, 18, 5);
  /** H형강: along 방향으로 긴 보 */
  const ibeam = (a, b, h, w, c) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), mid = A.clone().add(B).multiplyScalar(.5), d = B.clone().sub(A).normalize(), up = Math.abs(d.y) > .9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), X = up.clone().cross(d).normalize(), Y = d.clone().cross(X), m = new T.Matrix4().makeBasis(X, Y, d).setPosition(mid);
    for (const [bw, bh, y] of [[w, h * .13, h * .435], [w, h * .13, -h * .435], [w * .3, h * .8, 0]]) { const g = new T.BoxGeometry(bw, bh, L); g.translate(0, y, 0); g.applyMatrix4(m); put('m', g, c, 0, 0, 0); }
    const n = Math.floor(L / 1.1); for (let i = 1; i < n; i++) { const g = new T.BoxGeometry(w * .86, h * .76, .05); g.translate(0, 0, -L / 2 + i * L / n); g.applyMatrix4(m); put('m', g, c, 0, 0, 0); } };
  /** 난간: 점들을 따라 기둥·손잡이 두 줄·발막이 */
  const rail = (pts, y, c = C.rail) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / .62)); for (const h of [.23, .45]) rod([ax, y + h, az], [bx, y + h, bz], .035, c); rod([ax, y + .04, az], [bx, y + .04, bz], .05, vary(c)); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; box(.04, .46, .04, x, y + .23, z, c); } } };
  const truss = (a, b, h, c, n) => { rod(a, b, .1, c); const A = [a[0], a[1] - h, a[2]], B = [b[0], b[1] - h, b[2]]; rod(A, B, .1, c); for (let i = 0; i < n; i++) { const P = (u, d) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - d, a[2] + (b[2] - a[2]) * u]; rod(P(i / n, 0), P((i + .5) / n, h), .055, c); rod(P((i + .5) / n, h), P((i + 1) / n, 0), .055, c); } };
  /** 비계 작업대 */
  const scaffold = (x, z, w, d, h, top = C.beam) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.07, h, .07, x + sx * w / 2, h / 2, z + sz * d / 2, C.beam); const n = Math.round(h / .55); for (let i = 0; i <= n; i++) { const y = .08 + (h - .12) * i / n; for (const s of [-1, 1]) { rod([x - w / 2, y, z + s * d / 2], [x + w / 2, y, z + s * d / 2], .04, C.beam); rod([x + s * w / 2, y, z - d / 2], [x + s * w / 2, y, z + d / 2], .04, C.beam); if (i < n) { const y2 = .08 + (h - .12) * (i + 1) / n, f = i % 2 ? -1 : 1; rod([x - f * w / 2, y, z + s * d / 2], [x + f * w / 2, y2, z + s * d / 2], .03, C.beamD); } } } box(w + .14, .08, d + .14, x, h, z, top); };
  const crate = (s, x, y, z, ry = 0, c = C.wood) => { const co = Math.cos(ry), si = Math.sin(ry); c = vary(c, .15); box(s, s * .86, s, x, y + s * .43, z, c, ry); for (const f of [-1, 1]) for (const g of [-1, 1]) { const px = f * s * .5, pz = g * s * .5; box(s * .1, s * .88, s * .1, x + px * co + pz * si, y + s * .43, z - px * si + pz * co, C.woodD, ry); } for (const h of [.06, .8]) box(s * 1.05, s * .1, s * 1.05, x, y + s * h, z, vary(C.woodD), ry); };
  const drum = (x, z, c, y = 0, s = 1) => { cyl(.2 * s, .62 * s, x, y + .31 * s, z, vary(c, .1), 0, 0, .2 * s, 18); for (const h of [.03, .22, .42, .6]) cyl(.212 * s, .035 * s, x, y + h * s, z, vary(c, .15), 0, 0, .212 * s, 18); cyl(.05 * s, .03, x + .09 * s, y + .635 * s, z, C.dark); };
  const lamps = [], lamp = (x, y, z, l, ry = 0, wall = false, warm = 0) => { if (!wall) { box(.3, .1, l + .16, x, y + .09, z, C.beamD, ry); for (const s of [-1, 1]) rod([x + Math.sin(ry) * s * l * .35, y + .1, z + Math.cos(ry) * s * l * .35], [x + Math.sin(ry) * s * l * .35, y + 1.6, z + Math.cos(ry) * s * l * .35], .018, C.dark); for (const s of [-.07, .07]) box(.055, .055, l, x + Math.cos(ry) * s, y + .01, z - Math.sin(ry) * s, 0xeaf6ff, ry, 0, 0, 'g'); } else { box(.12, .14, l + .1, x, y + .04, z, C.beamD, ry); box(.13, .06, l, x, y - .03, z, warm ? 0xffe2ae : 0xe6f4ff, ry, 0, 0, 'g'); } lamps.push([x, y, z, l, wall]); };

  // ── 벽·지붕 ── 옆벽 x=±W, 뒷벽 z=B, 지붕은 가운데가 높은 박공
  const W = 6.7, B = -9.6, F = 6, H = 5.7, R = 8.6, deckY = 2.95, deckW = 1.45;
  for (const s of [-1, 1]) {
    for (let z = B; z < F; z += 1.2) for (let y = 0; y < H; y += 1.43) box(.12, 1.4, 1.17, s * (W + .06), y + .7, z + .6, vary(y ? C.wall : C.wall2, .1));
    for (let z = B + .3; z < F; z += 2.6) {   // 기둥
      ibeam([s * (W - .22), 0, z], [s * (W - .22), H + .3, z], .46, .36, C.beam);
      box(.5, 1.0, .42, s * (W - .22), .5, z, C.beamD); box(.52, .7, .44, s * (W - .22), .62, z, 0xffffff, 0, 0, 0, 's');
      rod([s * (W - .3), H - .9, z], [s * (W - 1.3), H + .75, z], .13, C.beam);
      rod([s * (W - .3), deckY - 1, z], [s * (W - deckW + .1), deckY - .1, z], .1, C.beamD);
      box(.2, .34, .26, s * (W - .5), 1.55, z, vary(C.craneD));
    }
    // 통로
    box(deckW, .09, F - B, s * (W - deckW / 2), deckY, (F + B) / 2, C.deck); ibeam([s * (W - deckW), deckY - .16, B], [s * (W - deckW), deckY - .16, F], .28, .16, C.beam);
    rail([[s * (W - deckW), B + (s < 0 ? 0 : 0)], [s * (W - deckW), F]], deckY + .05);
    // 배관·전선 다발
    for (const [y, r, c] of [[deckY + 1.35, .11, C.steel], [deckY + 1.62, .07, C.craneD], [deckY - .42, .09, C.beamD], [2.12, .06, C.steel]]) cyl(r, F - B, s * (W - .2), y, (F + B) / 2, c, Math.PI / 2, 0, r, 10);
    for (let z = B + .3; z < F - 2.6; z += 2.6) { sag([s * (W - .45), H - .2, z], [s * (W - .45), H - .3, z + 2.6], rr(.3, .8), .025, C.rubber); sag([s * (W - .5), H - .3, z], [s * (W - .5), H - .1, z + 2.6], rr(.7, 1.3), .03, C.rubber); sag([s * (W - deckW), deckY - .3, z], [s * (W - deckW), deckY - .3, z + 2.6], rr(.25, .6), .022, C.rubber); }
    // 지붕면과 서까래
    const an = Math.atan2(R - H, W), L = Math.hypot(R - H, W);
    for (let z = B; z < F; z += 1.3) for (let i = 0; i < 5; i++) { const u = (i + .5) / 5; box(L / 5 - .02, .07, 1.27, s * W * (1 - u), H + (R - H) * u + .12, z + .65, vary(C.roof, .13), 0, -s * an); }
    for (let i = 1; i < 6; i++) { const u = i / 6; ibeam([s * W * (1 - u), H + (R - H) * u - .06, B], [s * W * (1 - u), H + (R - H) * u - .06, F], .2, .12, C.beamD); }
  }
  for (let z = B + .3; z < F; z += 2.6) { for (const s of [-1, 1]) truss([s * W, H + .1, z], [0, R, z], .42, C.beam, 7); rod([-W, H + .1, z], [W, H + .1, z], .11, C.beam); for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) { rod([x, H + .1, z], [x, H + (R - H) * (1 - Math.abs(x) / W) - .4, z], .06, C.beam); } }
  // 뒷벽: 판 + 대형 출입문 굴(오른쪽) + 2층 통로
  const DX = 3.15, DW = 1.05, DH = 2.35;
  for (let x = -W; x < W; x += 1.12) for (let y = 0; y < R; y += 1.2) { const cx = x + .56, cy = y + .6; if (Math.abs(cx - DX) < DW + .3 && cy < DH) continue; if (cy > H + (R - H) * (1 - Math.abs(cx) / W) + .6) continue; box(1.09, 1.17, .14, cx, cy, B - .05, vary(y < 1.2 ? C.wall2 : C.wall, .12)); }
  for (let i = 0; i < 6; i++) { const z = B - .4 - i * 1.1, c = i % 2 ? C.wall2 : C.beamD; for (const s of [-1, 1]) { box(.3, DH - .5, 1.08, DX + s * (DW + .15), (DH - .5) / 2, z, c); box(.75, .22, 1.08, DX + s * (DW - .14), DH - .28, z, c, 0, -s * .75); } box(1.6, .2, 1.08, DX, DH + .02, z, c); if (i % 2) box(.5, .04, .1, DX, DH - .1, z, 0x9fd8e8, 0, 0, 0, 'g'); } box(2.6, 3, .1, DX, 1.3, B - 7, 0x10181d);
  for (const s of [-1, 1]) box(.24, DH - .4, .3, DX + s * (DW + .12), (DH - .4) / 2, B + .06, 0xffffff, 0, 0, 0, 's'); for (const s of [-1, 1]) box(.85, .2, .3, DX + s * (DW - .1), DH - .24, B + .06, C.beam, 0, -s * .75); box(1.5, .24, .3, DX, DH + .06, B + .06, C.beam);
  box(2 * W - 2 * deckW, .09, 1.2, 0, deckY, B + .6, C.deck); ibeam([-W, deckY - .16, B + 1.2], [W, deckY - .16, B + 1.2], .28, .16, C.beam); rail([[-W + deckW, B + 1.2], [W - deckW, B + 1.2]], deckY + .05);
  for (const x of [-4.4, -2.2, 0, 1.75, 4.6]) { ibeam([x, 0, B + 1.1], [x, deckY - .2, B + 1.1], .26, .22, C.beam); ibeam([x, deckY, B + .16], [x, H + 1.4, B + .16], .3, .24, C.beam); }
  for (const [y, r] of [[deckY + 1.5, .16], [deckY + 1.95, .1], [deckY + 2.15, .06]]) cyl(r, 2 * W, 0, y, B + .3, C.steel, 0, Math.PI / 2, r, 12);
  for (let x = -5; x < 5; x += 2.2) sag([x, deckY + 2.5, B + .25], [x + 2.2, deckY + 2.4, B + .25], rr(.3, .9), .03, C.rubber);
  for (const x of [-3.4, -1.1]) { box(1.3, 1.9, .1, x, .95, B + .12, vary(C.beamD)); for (let i = 0; i < 6; i++) box(1.2, .05, .06, x, .3 + i * .28, B + .19, C.wall2); }   // 셔터 문

  // ── 크레인 ── 앞쪽 큰 보(비스듬히 가로지름)와 갈고리, 뒤쪽 보
  const A0 = [-5.6, 4.86, -3.6], A1 = [6.2, 4.86, -.9]; ibeam(A0, A1, .52, .4, C.crane);
  const along = (u, dy = 0, dz = 0) => [A0[0] + (A1[0] - A0[0]) * u, A0[1] + dy, A0[2] + (A1[2] - A0[2]) * u + dz], bry = -Math.atan2(A1[2] - A0[2], A1[0] - A0[0]);
  { const p = along(.045, 0, .06); box(1.0, .36, .36, p[0], p[1], p[2], 0xffffff, bry, 0, 0, 's'); const e = along(0); box(.5, .7, .8, e[0], e[1] - .02, e[2], C.craneD, bry); }
  for (let i = 0; i < 7; i++) { const a = along(.05 + i * .13, -.3, .2), b = along(.18 + i * .13, -.3, .2); sag(a, b, rr(.12, .5), .022, C.rubber); }
  { const p = along(.205), x = p[0], z = p[2] + .02; box(.62, .2, .56, x, 4.5, z, C.crane, bry); box(.74, .3, .62, x, 4.3, z, C.craneD, bry); cyl(.16, .6, x, 4.32, z + .2, C.steel, 0, Math.PI / 2); for (const s of [-1, 1]) { cyl(.13, .1, x + s * .16, 4.64, z + .3, C.steel, Math.PI / 2); cyl(.05, .14, x + s * .16, 4.64, z + .32, C.dark, Math.PI / 2); }
    for (const s of [-.07, .07]) rod([x + s, 4.2, z], [x + s * .7, 2.95, z], .022, C.dark);
    box(.2, .34, .16, x, 2.86, z, C.crane); cyl(.12, .2, x, 2.92, z, C.craneD, Math.PI / 2); box(.09, .16, .09, x, 2.62, z, C.dark); put('m', new T.TorusGeometry(.13, .042, 8, 16, Math.PI * 1.45), C.steel, x, 2.42, z, 0, 0, Math.PI * .8); }
  ibeam([-W + .4, 4.62, -7.2], [W - .4, 4.62, -7.2], .4, .3, C.crane); { const x = 3.7, z = -7.2; box(.5, .3, .5, x, 4.32, z, C.craneD); rod([x, 4.2, z], [x, 3.6, z], .03, C.dark); box(.16, .24, .14, x, 3.52, z, C.crane); put('m', new T.TorusGeometry(.1, .035, 6, 12, Math.PI * 1.4), C.steel, x, 3.3, z, 0, 0, Math.PI * .8); }
  for (const s of [-1, 1]) ibeam([s * (W - .75), 4.55, B], [s * (W - .75), 4.55, F], .36, .26, C.craneD);
  // 사슬
  const chain = (x, z, y0, y1) => { let i = 0; for (let y = y0; y > y1; y -= .105) put('m', new T.TorusGeometry(.05, .017, 5, 8), C.steel, x, y, z, 0, i++ % 2 ? Math.PI / 2 : 0, 0); };
  chain(3.55, -2.1, 7, 3.25); chain(4.15, -2.1, 7, 3.4); chain(-4.7, -5.4, 6.5, 3.9); chain(-2.2, -8, 6.4, 4.2);
  for (const [a, b, d] of [[[-3.4, 6.2, -4.2], [.6, 6.3, -4.4], .7], [[.4, 6.3, -4.4], [3.6, 6.2, -2.2], 1.0], [[1.8, 6.2, -6.8], [5.6, 5.8, -5], .9], [[-5.8, 5.6, -5], [-2.6, 6.3, -6.8], .6]]) sag(a, b, d, .028, C.rubber);

  // ── 형광등 ──
  for (const [x, y, z, l, r] of [[-3.45, 5.45, -3.6, 1.5, .55], [-2.75, 5.5, -7, 1.7, .5], [.85, 5.6, -5.2, 1.4, -.5], [1.95, 5.5, -8, 1.5, -.55], [3.75, 5.7, -4.2, 1.1, 0], [4.7, 5.3, -7.6, 1.2, 0], [-5.6, 5.0, -1.4, 1.1, .4]]) lamp(x, y, z, l, r);
  for (const [s, y, z] of [[-1, 4.45, -5.1], [-1, 4.4, -7.7], [-1, 1.95, -4.9], [-1, 2.6, -7.6], [1, 4.4, -5.2], [1, 2.55, -7.4], [1, 2.5, -3.2]]) lamp(s * (W - .38), y, z, .62, 0, true);

  // ── 왼쪽: 작업대, 제어반, 상자 ──
  scaffold(-2.95, -3.4, 1.15, .95, 1.32); rail([[-3.55, -2.9], [-2.38, -2.9], [-2.38, -3.88], [-3.55, -3.88], [-3.55, -2.9]], 1.36); for (let i = 0; i < 6; i++) rod([-3.62, .1 + i * .22, -2.82], [-3.32, .1 + i * .22, -2.82], .035, C.steel);
  { const x = -5.0, z = -3.3, r = .5; box(.85, .85, .6, x, .42, z, C.blue, r); box(.85, .55, .34, x - .06, 1.1, z - .1, C.blue, r); box(.66, .36, .04, x + .05, 1.14, z + .07, 0x173b44, r); box(.56, .26, .045, x + .055, 1.14, z + .075, 0x236b67, r, 0, 0, 'g'); box(.8, .06, .4, x + .12, .87, z + .2, C.steel, r, 0, .3); for (let i = 0; i < 5; i++) box(.06, .04, .06, x - .1 + i * .11, .92, z + .32 - i * .055, i % 2 ? 0xffb23a : 0x59d8cc, r, 0, 0, 'g'); }
  box(.12, .5, .4, -6.35, 1.5, -2.3, C.beam); cyl(.05, .09, -5.35, 1.44, -3.2, 0xff3a28, 0, 0, .05, 10, 'g');
  for (const [z, h] of [[-5.6, .7], [-6.3, .55]]) { box(.25, h, .5, -6.3, 1.45, z, vary(C.steel)); box(.04, h * .7, .36, -6.16, 1.45, z, C.beamD); } tube([[-6.2, 1.2, -5.6], [-6.0, .9, -5.4], [-6.05, .5, -5.2], [-5.7, .06, -4.9]], .035, C.rubber);
  crate(.62, -5.25, 0, -1.55, .15); crate(.6, -5.95, 0, -1.7, -.1); crate(.55, -5.6, .53, -1.62, .2); crate(.52, -4.75, 0, -.95, -.25); crate(.7, -6.0, 0, -.7, .1); crate(.42, -4.65, 0, -6.2, .2); crate(.5, -4.1, 0, -6.6, -.2); drum(-4.25, -4.2, C.red); drum(-2.6, -7.3, C.green); drum(-3.1, -7.5, C.red); crate(.6, -1.8, 0, -7.6, .3); crate(.45, -1.75, .52, -7.6, .1);
  box(1.4, .56, .8, -3.55, .28, 2.5, C.dark, .18); box(1.46, .09, .86, -3.55, .6, 2.5, 0x2d363a, .18); for (const s of [-.4, .4]) box(.09, .7, .9, -3.55 + s * .98, .33, 2.5 - s * .18, C.beamD, .18);   // 앞쪽 공구함
  // ── 오른쪽: 작업대, 계단 탑, 드럼통 ──
  scaffold(3.35, -3.2, 1.0, .9, 1.5); rail([[2.82, -2.72], [3.88, -2.72], [3.88, -3.66], [2.82, -3.66], [2.82, -2.72]], 1.54);
  scaffold(4.75, -4.2, 1.0, 1.3, deckY - .03); rail([[4.22, -3.52], [5.25, -3.52]], deckY + .05); rail([[4.22, -3.52], [4.22, -4.9]], deckY + .05); box(1.9, .09, 1.4, 4.55, deckY, -4.2, C.deck); rail([[3.6, -3.5], [4.22, -3.5]], deckY + .05); rail([[3.6, -3.5], [3.6, -4.9]], deckY + .05);
  for (const [x, z, c] of [[5.0, .1, C.blue], [5.45, .45, C.red], [4.3, -.75, C.red], [5.3, -.1, C.blue], [2.3, -7.6, C.red], [5.4, -1.7, C.red], [1.25, -7.9, C.crane]]) drum(x, z, c, 0, 1.05);
  crate(.62, 4.35, 0, -1.65, -.15, C.woodD); crate(.7, 5.1, 0, -1.0, .1); crate(.68, 5.05, .6, -1.02, -.15); crate(.45, 4.6, 0, .85, .3, C.woodD); crate(.6, 5.5, 0, -2.4, .1); crate(.5, 4.35, 0, -6.6, .1); crate(.5, 4.9, 0, -6.4, -.2);
  { const x = 4.95, z = -.6; box(.42, .72, .4, x, .4, z, C.beamD, -.2); box(.34, .24, .03, x - .03, .52, z + .21, 0x173f3c, -.2, 0, 0, 'g'); box(.46, .06, .44, x, .78, z, C.steel, -.2); }

  // ── 바닥 케이블·격자 뚜껑 ──
  tube([[4.6, .05, -.2], [3.9, .05, -.6], [3.4, .05, -1.5], [2.7, .05, -2.0], [2.9, .05, -2.6], [3.9, .05, -2.3], [5.2, .05, -2.1]], .042, C.rubber, 50);
  tube([[-2.6, .05, 1.9], [-2.9, .05, 1.1], [-3.8, .05, .8], [-4.3, .05, .1], [-5.2, .05, .1], [-6, .05, -.2]], .045, C.rubber, 50); tube([[-2.5, .05, 1.7], [-3.1, .05, .7], [-4.0, .05, .5], [-4.6, .05, -.3]], .03, C.rubber, 40);
  for (const s of [-.12, 0, .12]) tube([[1.0 + s, .06, 2.45], [1.15 + s, .08, 2.9], [1.3 + s * 1.6, .06, 3.6], [1.8 + s * 2, .06, 4.6]], .05, C.rubber, 24);
  box(.5, .16, .34, .98, .1, 2.55, C.beamD, .3);

  // ── 턴테이블 ── 고정 테두리 + 도는 원판
  cyl(2.86, .07, 0, .035, 0, C.beam, 0, 0, 2.84, 72); cyl(2.7, .13, 0, .065, 0, 0x4d5759, 0, 0, 2.64, 72); cyl(2.43, .14, 0, .068, 0, C.dark, 0, 0, 2.43, 72);
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.2832; cyl(.035, .03, Math.cos(a) * 2.53, .14, Math.sin(a) * 2.53, C.steel, 0, 0, .035, 6); }
  for (const a of [.55, 1.05, 2.45, 3.7, 5.4]) { const g = new T.BoxGeometry(.95, .07, .7); g.translate(0, .05, 2.98); g.rotateY(a); put('m', g, C.beam, 0, 0, 0); for (const s of [-.4, .4]) { const h = new T.BoxGeometry(.09, .08, .66); h.translate(s, .052, 2.98); h.rotateY(a); put('s', h, 0xffffff, 0, 0, 0); } }

  const mats = {
    m: paint(new T.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: .12 }), G),
    s: paint(new T.MeshStandardMaterial({ vertexColors: true, roughness: .7, metalness: .05 }), G, { stripe: 1 }),
    g: new T.MeshBasicMaterial({ vertexColors: true }) };
  mats.g.color.setScalar(2.3);
  for (const k of ['m', 's', 'g']) { const o = new T.Mesh(mergeGeometries(buf[k]), mats[k]); o.castShadow = k !== 'g'; o.receiveShadow = k !== 'g'; o.matrixAutoUpdate = false; o.name = 'hangar_' + k; scene.add(o); buf[k] = null; }

  // ── 바닥 그림(콘크리트 판, 노란 선, 기름때) ──
  const cv = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const FL = 18, stains = (x, n, k, a) => { for (let i = 0; i < k; i++) { const px = rnd() * n, py = rnd() * n, r = rr(n * .01, n * .07), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(14,16,18,${rr(a * .3, a)})`); g.addColorStop(.7, `rgba(14,16,18,${a * .2})`); g.addColorStop(1, 'rgba(14,16,18,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); } };
  const wear = (x, n, k) => { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < k; i++) { x.fillStyle = `rgba(0,0,0,${rr(.3, .9)})`; x.beginPath(); x.ellipse(rnd() * n, rnd() * n, rr(1, n * .006), rr(1, n * .002), rnd() * 3, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; };
  const layer = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d')); return c; };
  const floorT = cv(2048, (x, n) => {
    const u = n / FL, o = n / 2; x.fillStyle = '#5a5f5e'; x.fillRect(0, 0, n, n);
    const s = 2.25 * u; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 84 + rr(-9, 9) | 0; x.fillStyle = `rgb(${v},${v + 4},${v + 4})`; x.fillRect(i * s, j * s, s, s); }
    x.strokeStyle = '#23282a'; x.lineWidth = 4; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, n); x.moveTo(0, i * s); x.lineTo(n, i * s); x.stroke(); }
    x.strokeStyle = 'rgba(190,200,200,.16)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * s + 4, 0); x.lineTo(i * s + 4, n); x.moveTo(0, i * s + 4); x.lineTo(n, i * s + 4); x.stroke(); }
    stains(x, n, 150, .5);
    x.drawImage(layer(n, y => { y.strokeStyle = '#b58a2c'; const L = (p, w) => { y.lineWidth = w * u; y.beginPath(); p.forEach(([a, b], i) => y[i ? 'lineTo' : 'moveTo'](o + a * u, o + b * u)); y.stroke(); };
      y.lineWidth = .075 * u; y.beginPath(); y.arc(o, o, 3.5 * u, 0, 7); y.stroke(); y.lineWidth = .03 * u; y.beginPath(); y.arc(o, o, 3.66 * u, 0, 7); y.stroke();
      L([[2.2, -9], [2.2, -5.2], [1.3, -3.6]], .07); L([[4.1, -9], [4.1, -1], [4.6, 1.2], [4.6, 9]], .08); L([[4.32, -9], [4.32, -1.1], [4.82, 1.1], [4.82, 9]], .03); L([[-4.2, -9], [-4.2, 9]], .08); L([[-4.42, -9], [-4.42, 9]], .03);
      y.fillStyle = '#b58a2c'; y.font = `600 ${1.15 * u}px "IBM Plex Sans KR",sans-serif`; y.textAlign = 'center'; y.save(); y.translate(o - 3.0 * u, o + 4.0 * u); y.fillText('03', 0, 0); y.restore(); wear(y, n, 5200); }), 0, 0);
    for (const [gx, gy] of [[-2.7, -5], [3.2, .9], [-3.4, 2.6], [1.0, -6]]) { x.fillStyle = '#1b2022'; x.fillRect(o + gx * u, o + gy * u, .8 * u, .42 * u); x.fillStyle = '#4b5254'; for (let i = 0; i < 10; i++) x.fillRect(o + (gx + .03 + i * .078) * u, o + (gy + .03) * u, .035 * u, .36 * u); }
    stains(x, n, 60, .55); x.strokeStyle = 'rgba(18,20,22,.35)'; for (let i = 0; i < 40; i++) { x.lineWidth = rr(1, 3); const a = rnd() * n, b = rnd() * n; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + rr(-90, 90), b + rr(-90, 90), a + rr(-160, 160), b + rr(-160, 160)); x.stroke(); }
  });
  const floor = new T.Mesh(new T.PlaneGeometry(FL, FL).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: floorT, roughness: .62, metalness: .1 })); floor.receiveShadow = true; scene.add(floor);
  const RT = 2.4, discT = cv(1536, (x, n) => {
    const u = n / 2 / 2.6, o = n / 2, ring = (r, w, c) => { x.strokeStyle = c; x.lineWidth = w * u; x.beginPath(); x.arc(o, o, r * u, 0, 7); x.stroke(); };
    x.fillStyle = '#626a6a'; x.fillRect(0, 0, n, n); for (let i = 0; i < 12; i++) { const v = 80 + rr(-9, 9) | 0; x.fillStyle = `rgb(${v},${v + 5},${v + 5})`; x.beginPath(); x.moveTo(o, o); x.arc(o, o, 2.05 * u, i * Math.PI / 6, (i + 1) * Math.PI / 6); x.fill(); }
    ring(2.42, .36, '#3c4446'); stains(x, n, 60, .5);
    x.drawImage(layer(n, y => { y.fillStyle = '#c0902b'; const N = 44; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, d = 6.2832 / N; y.beginPath(); y.arc(o, o, 2.34 * u, a, a + d * .55); y.arc(o, o, 2.08 * u, a + d * .55 + .05, a + .05, true); y.fill(); } wear(y, n, 2600); }), 0, 0);
    ring(2.36, .03, '#1c2123'); ring(2.05, .035, '#1c2123'); ring(1.25, .025, '#2a3032'); ring(.42, .03, '#22282a'); ring(2.58, .03, '#1c2123');
    x.strokeStyle = '#262c2e'; x.lineWidth = .022 * u; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r0 = i % 2 ? 1.25 : .42; x.beginPath(); x.moveTo(o + Math.cos(a) * r0 * u, o + Math.sin(a) * r0 * u); x.lineTo(o + Math.cos(a) * 2.05 * u, o + Math.sin(a) * 2.05 * u); x.stroke(); }
    x.fillStyle = '#2b3133'; for (let i = 0; i < 24; i++) { const a = (i + .5) * Math.PI / 12; x.beginPath(); x.arc(o + Math.cos(a) * 1.95 * u, o + Math.sin(a) * 1.95 * u, .026 * u, 0, 7); x.fill(); }
    x.strokeStyle = 'rgba(20,22,24,.4)'; for (let i = 0; i < 60; i++) { x.lineWidth = rr(1, 3); const a = rnd() * 7, r = rr(.2, 2) * u; x.beginPath(); x.arc(o, o, r, a, a + rr(.1, .6)); x.stroke(); }
    x.strokeStyle = 'rgba(205,215,215,.25)'; for (let i = 0; i < 70; i++) { x.lineWidth = rr(.6, 1.8); const a = rnd() * n, b = rnd() * n, q = rnd() * 7, l = rr(8, 50); x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(q) * l, b + Math.sin(q) * l); x.stroke(); }
    stains(x, n, 25, .5);
  });
  const turn = new T.Group(), disc = new T.Mesh(new T.CylinderGeometry(RT, RT, .1, 72), [new T.MeshStandardMaterial({ color: C.dark }), new T.MeshStandardMaterial({ map: discT, roughness: .55, metalness: .25 }), new T.MeshStandardMaterial({ color: C.dark })]);
  { const uv = disc.geometry.attributes.uv, p = disc.geometry.attributes.position, nn = disc.geometry.attributes.normal; for (let i = 0; i < p.count; i++) if (nn.getY(i) > .9) uv.setXY(i, p.getX(i) / RT / 2 + .5, p.getZ(i) / RT / 2 + .5); }
  disc.position.y = .1; disc.receiveShadow = true; turn.add(disc); scene.add(turn);

  // ── 조명 ── 왼쪽 위 큰 등(그림자) + 뒤쪽 차가운 테두리 빛 + 벽을 적시는 등 + 용접 불빛 둘
  const key = new T.SpotLight(0xf6f3e4, 300, 26, .62, .7, 2); key.position.set(-4.2, 8.2, 6.2); key.target.position.set(.2, 1.1, 0); key.castShadow = true; key.shadow.mapSize.setScalar(lite ? 1024 : 2048); key.shadow.camera.near = 3; key.shadow.camera.far = 22; key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 4; scene.add(key, key.target);
  scene.add(new T.HemisphereLight(0xa9c2cc, 0x45443f, 2.3));
  const rim = new T.DirectionalLight(0xa8d4e6, 1.3); rim.position.set(3.5, 5.5, -7); scene.add(rim);
  const pl = (x, y, z, c, i, d) => { const l = new T.PointLight(c, i, d, 1.8); l.position.set(x, y, z); scene.add(l); return l; };
  pl(-3.6, 5, -5.6, 0xdcecf0, 15, 11); pl(3.2, 4.9, -6, 0xd4e8f0, 15, 11); pl(-5.4, 1.8, -4.6, 0xe9efe0, 9, 5); pl(4.4, 2.3, 1.6, 0xffe6c0, 12, 7);
  const weld = [{ p: new T.Vector3(-2.42, 1.72 + .75, -3.3), on: 1, l: 0 }, { p: new T.Vector3(3.05, 1.62, -3.0), on: 0, l: 0 }];
  for (const w of weld) w.light = pl(w.p.x, w.p.y, w.p.z + .25, 0xffb060, 0, 6);

  // ── 빛줄기·김·불꽃(fx) ── 깊이를 읽어 물건 뒤로 자연스럽게 숨음
  const U = { tDepth: { value: null }, res: { value: new T.Vector2(1, 1) }, nf: { value: new T.Vector2(.3, 60) }, t: { value: 0 } };
  const DEP = `uniform sampler2D tDepth;uniform vec2 res,nf;float lz(float d){float z=d*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}float soft(float vz,float k){return clamp((lz(texture2D(tDepth,gl_FragCoord.xy/res).r)-vz)/k,0.,1.);}\n`;
  const fmat = (vs, fs, add = true, side = T.FrontSide) => new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: DEP + fs, transparent: true, depthTest: false, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, side });
  // 빛줄기
  { const gs = []; for (const [x, y, z, l, wall] of lamps) { if (wall) continue; const h = 4.2, g = new T.PlaneGeometry(1, 1), q = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < 4; i++) { const s = uv.getX(i) * 2 - 1, d = 1 - uv.getY(i); q.setXYZ(i, x + s * (.3 + d * 1.25), y - d * h, z); } gs.push(g); }
    const m = new T.Mesh(mergeGeometries(gs), fmat('varying vec2 v;varying float z;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}', 'varying vec2 v;varying float z;void main(){float s=1.-abs(v.x*2.-1.);gl_FragColor=vec4(vec3(.72,.88,1.)*.085*smoothstep(0.,.7,s)*pow(v.y,1.7)*soft(z,1.2),1.);}')); m.frustumCulled = false; fx.add(m); }
  // 등 주변 번짐
  { const n = lamps.length + 2, g = new T.InstancedBufferGeometry(); g.index = new T.PlaneGeometry(1, 1).index; g.setAttribute('position', new T.PlaneGeometry(1, 1).attributes.position); const o = new Float32Array(n * 4), c = new Float32Array(n * 3); lamps.forEach(([x, y, z, l, w], i) => { o.set([x, y, z, w ? 1.5 : 2.5], i * 4); c.set(w ? [.10, .12, .12] : [.08, .11, .13], i * 3); });
    g.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); g.setAttribute('c', new T.InstancedBufferAttribute(c, 3)); weld.forEach((w, i) => { w.k = lamps.length + i; o.set([w.p.x, w.p.y, w.p.z, 1.15], w.k * 4); });
    const m = new T.Mesh(g, fmat('attribute vec4 o;attribute vec3 c;varying vec2 v;varying vec3 k;varying float z;void main(){v=position.xy*2.;k=c;vec4 p=modelViewMatrix*vec4(o.xyz,1.);p.xy+=position.xy*o.w;z=-p.z;gl_Position=projectionMatrix*p;}', 'varying vec2 v;varying vec3 k;varying float z;void main(){float r=length(v);float a=pow(max(0.,1.-r),2.6);if(k.r>k.b*1.5){vec2 q=abs(v);a=pow(max(0.,1.-r),5.)*.75+pow(max(0.,1.-r),2.)*(exp(-q.x*42.)+exp(-q.y*42.)+exp(-abs(q.x-q.y)*48.)*.5)*.55;}gl_FragColor=vec4(k*a*soft(z-.5,.6),1.);}')); m.frustumCulled = false; fx.add(m); weld.glow = g.attributes.c; }
  let smoke = null;
  // 김·연기: 뭉게뭉게 찢어진 가장자리(둥근 공 금지)
  { const src = [[-2.6, 3.4, -4, 1.5, .55], [-1.9, 4.3, -4.6, 1.9, .5], [-4.6, .5, -4.4, 1.7, .6], [-3.6, .35, -5.4, 2.1, .55], [-5.2, .4, -2.2, 1.5, .5], [2.2, .5, -5.4, 2.2, .6], [1.3, .4, -6.4, 2.2, .5], [3.6, 1.6, -4.6, 1.6, .4], [4.0, 3.5, -5.6, 1.7, .5], [5.0, .6, -2.8, 1.7, .5], [-2.0, .22, 1.9, 1.3, .3], [2.2, .2, 1.7, 1.3, .3], [0, 5.4, -6.4, 3.2, .4], [4.9, 1.0, .1, 1.2, .35], [-4.6, 3.3, -6.6, 2, .45], [.3, .3, -4.2, 2.4, .4], [0, -9, 0, 0, .75], [0, -9, 0, 0, .75]];
    const P = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(), k = 2, n = src.length * k, o = new Float32Array(n * 4), d = new Float32Array(n * 3); g.index = P.index; g.setAttribute('position', P.attributes.position); src.forEach((s, i) => { for (let j = 0; j < k; j++) { o.set([s[0], s[1], s[2], s[3]], (i * k + j) * 4); d.set([j / k + rnd() * .1, s[4], rnd() * 50], (i * k + j) * 3); } });
    g.setAttribute('o', new T.InstancedBufferAttribute(o, 4)); g.setAttribute('d', new T.InstancedBufferAttribute(d, 3));
    const m = new T.Mesh(g, fmat('attribute vec4 o;attribute vec3 d;uniform float t;varying vec2 v;varying vec3 q;varying float z;void main(){float a=fract(t/9.+d.x);v=position.xy*2.;q=vec3(a,d.y,d.z);vec4 p=modelViewMatrix*vec4(o.xyz+vec3(sin(d.z)*.5*a,a*1.1,0.),1.);p.xy+=position.xy*vec2(1.35,1.)*o.w*(.55+a*.9);z=-p.z;gl_Position=projectionMatrix*p;}',
      'uniform float t;varying vec2 v;varying vec3 q;varying float z;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+9.)*.15+n(p*8.7)*.07;}void main(){float r=length(v);if(r>1.)discard;vec2 p=v*1.5+q.z;float f=fb(p+vec2(0.,-t*.16)+fb(p*1.3+t*.07)*.9);float a=smoothstep(.32,.78,f+(1.-r)*.45-.18)*(1.-smoothstep(.55,1.,r));a*=smoothstep(0.,.2,q.x)*(1.-smoothstep(.5,1.,q.x))*q.y*soft(z,.7);vec3 c=mix(vec3(.13,.18,.21),vec3(.30,.36,.37),smoothstep(.35,.8,f)*.7+v.y*.15);gl_FragColor=vec4(c,a*.4);}', false)); m.frustumCulled = false; fx.add(m);
    smoke = (i, p, s) => { const a = g.attributes.o; for (let j = 0; j < k; j++) a.setXYZW((src.length - 2 + i) * k + j, p.x, p.y, p.z, s); a.needsUpdate = true; }; }
  // 불꽃: 가는 줄(중력으로 떨어지며 바닥에서 튐)
  const SN = lite ? 110 : 190, sp = Array.from({ length: SN }, () => ({ a: 9, life: 1, p: new T.Vector3(), v: new T.Vector3() })), sg = new T.BufferGeometry(), sa = new Float32Array(SN * 12), sc = new Float32Array(SN * 16);   // 줄 하나 = 네 점
  { const ix = []; for (let i = 0; i < SN; i++) { const k = i * 4; ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } sg.setIndex(ix); sg.setAttribute('position', new T.BufferAttribute(sa, 3).setUsage(T.DynamicDrawUsage)); sg.setAttribute('c', new T.BufferAttribute(sc, 4).setUsage(T.DynamicDrawUsage)); const m = new T.Mesh(sg, fmat('attribute vec4 c;varying vec4 k;varying float z;void main(){k=c;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}', 'varying vec4 k;varying float z;void main(){gl_FragColor=vec4(k.rgb*k.a*soft(z-.15,.1),1.);}', true, T.DoubleSide)); m.frustumCulled = false; fx.add(m); }
  // 부서진 기체에서 피어오르는 연기 두 줄기: 김 자리의 마지막 둘을 비워 두고 smoke()로 옮김
  let si = 0; const spark = w => { const s = sp[si++ % SN], a = rnd() * 6.283, u = rr(.5, 2.6); s.p.copy(w.p); s.v.set(Math.cos(a) * u, rr(-.3, 3), Math.sin(a) * u * .7 + .4); s.a = 0; s.life = rr(.45, 1.3); };
  function tick(dt, t) {
    U.t.value = t;
    for (const w of weld) { w.on -= dt; const burn = w.on > 0; if (w.on < -w.rest || w.rest == null) { w.on = rr(1.6, 3.8); w.rest = rr(.5, 1.6); } const f = burn ? (.55 + .45 * Math.sin(t * 61 + w.k) * Math.sin(t * 37)) : 0; w.l += (f - w.l) * Math.min(1, dt * 30); w.light.intensity = w.l * 16; const c = weld.glow; c.setXYZ(w.k, 2.6 * w.l, 1.35 * w.l, .5 * w.l); c.needsUpdate = true; if (burn) for (let n = dt * (lite ? 26 : 44) + rnd(); n >= 1; n--) spark(w); }
    for (let i = 0; i < SN; i++) { const s = sp[i]; s.a += dt; const k = 1 - s.a / s.life, o = i * 12, q = i * 16; if (k <= 0) { sa.fill(0, o, o + 12); sc.fill(0, q, q + 16); continue; }
      s.v.y -= 5.2 * dt; s.p.addScaledVector(s.v, dt); if (s.p.y < .03) { s.p.y = .03; s.v.y *= -.35; s.v.x *= .6; s.v.z *= .6; }
      const L = .035, w = .006, vx = s.v.x * L, vy = s.v.y * L, vz = s.v.z * L, l = Math.hypot(vx, vy) || 1, nx = -vy / l * w, ny = vx / l * w;
      sa.set([s.p.x + nx, s.p.y + ny, s.p.z, s.p.x - nx, s.p.y - ny, s.p.z, s.p.x - vx + nx, s.p.y - vy + ny, s.p.z - vz, s.p.x - vx - nx, s.p.y - vy - ny, s.p.z - vz], o); const hot = [5, 2.7 * k + .9, .9 * k * k, Math.min(1, k * 1.6)]; sc.set(hot, q); sc.set(hot, q + 4); sc.set([hot[0], hot[1], hot[2], hot[3] * .15], q + 8); sc.set([hot[0], hot[1], hot[2], hot[3] * .15], q + 12); }
    sg.attributes.position.needsUpdate = sg.attributes.c.needsUpdate = true;
  }
  return { scene, fx, turn, tick, spark: p => spark({ p }), smoke, key, U, weld, discY: .15 };
}
