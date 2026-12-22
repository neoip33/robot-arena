// 도심 전장 공용 거리 도구(기준 그림: 서울 도심 전장 레퍼런스, 2026-12-22). 상가 줄·감시탑·서치라이트·버스·물길·아치 다리·난간.
// 모두 +z(게임 카메라)를 정면으로 봄. 단위 m. 재질은 map-kit 의 toon/basic 만 쓰므로 mergeStatic 뒤에는 그리기 몇 번으로 합쳐짐.
//   const Q = makeStreetKit(THREE, K);
//   Q.shopRow(parent, { x0, x1, z, seed, gaps: [[x, x]], words, tall, lit });  // z = 가게 정면
//   const tick = Q.guardTower(parent, beams, x, y, z, { aim: [x, y, z], swing });  // 매 프레임 tick(초)
// 글자(words)와 색(tones)만 바꾸면 다른 도시에도 씀. 실제 상호·로고 금지, 일반 낱말만.
export function makeStreetKit(THREE, K) {
  const { box, cyl, toon, basic, rnd } = K, PL = new THREE.PlaneGeometry(1, 1);
  const plane = (p, w, h, x, y, z, m, o = {}) => { const q = new THREE.Mesh(PL, m); q.scale.set(w, h, 1); q.position.set(x, y + h / 2, z); if (o.ry) q.rotation.y = o.ry; if (o.rx) q.rotation.x = o.rx; p.add(q); return q; };
  const NEON = ['#ff6ac8', '#5fe0f4', '#ffc24a', '#ff7a5a', '#8af0b0'], NHEX = [0xff6ac8, 0x5fe0f4, 0xffc24a, 0xff7a5a, 0x8af0b0], NBG = ['#3a1238', '#0e3444', '#3e2a0a', '#40140e', '#103a26'];
  const TONES = [0x414855, 0x553b38, 0x38414f, 0x4a4746, 0x483437, 0x323e4d, 0x43444a];
  const dkM = toon(0x20262f), frame = toon(0x39424f), metal = toon(0x66717f), glassD = basic(0x1b2735), glassE = basic(0x26364a);
  const warm = [basic(0xe8c878), basic(0xf0d898), basic(0xcfa860)];

  // 네온 간판. 어두운 바탕에 색 글자라 불 번짐이 켜져도 글자가 하얗게 타지 않음
  const neon = (p, t, k, w, h, x, y, z, on, vertical) => { const c = k % NEON.length; box(p, w + .16, h + .16, .22, x, y - h / 2 - .08, z - .14, dkM);
    K.sign(p, t, on ? NBG[c] : '#1a1e26', on ? NEON[c] : '#47505e', w, h, x, y, z, vertical ? { w: 48, h: Math.round(48 * h / w / 16) * 16, vertical: true, glow: on ? 8 : 0 } : { w: Math.min(288, Math.round(44 * w / h / 32) * 32), h: 44, glow: on ? 8 : 0 });
    if (on) K.glow(p, x, y, z + .25, w * (vertical ? 3.4 : 1.5), h * (vertical ? 1.4 : 2.6), NHEX[c], .26); };
  const acUnit = (p, x, y, z) => { box(p, 1.05, .8, .5, x, y, z, toon(0x7a8490)); cyl(p, .3, .3, .05, x - .12, y + .37, z + .26, toon(0x3a4250), 10, { rx: Math.PI / 2 }); };
  const waterTank = (p, x, y, z, s = 1) => { for (const a of [-1, 1]) for (const b of [-1, 1]) box(p, .16, 1.1 * s, .16, x + a * .75 * s, y, z + b * .75 * s, frame); box(p, 2 * s, .14, 2 * s, x, y + 1.1 * s, z, frame); cyl(p, 1.05 * s, 1.05 * s, 1.9 * s, x, y + 1.24 * s, z, toon(0x7d8793), 12); for (const k of [.35, 1.35]) cyl(p, 1.1 * s, 1.1 * s, .1, x, y + (1.24 + k) * s, z, metal, 12); cyl(p, .15 * s, 1.08 * s, .5 * s, x, y + 3.14 * s, z, toon(0x5d6875), 12); };
  const railing = (p, x0, x1, y, z, h = .95, m = metal) => { const L = x1 - x0; box(p, L, .09, .09, (x0 + x1) / 2, y + h - .09, z, m); box(p, L, .06, .06, (x0 + x1) / 2, y + .16, z, m); const n = Math.max(1, Math.round(L / .7)); for (let i = 0; i <= n; i++) plane(p, i % 4 ? .06 : .13, h, x0 + L * i / n, y, z, m); };
  // 벽에 붙은 철제 외부 계단(정면에서 지그재그로 보임): 층마다 한 번 꺾임
  const stairs = (p, x, y, z, w, floors, fh) => { const m = toon(0x2c3440), t = toon(0x515d6c); for (let f = 0; f < floors; f++) { const d = f % 2 ? -1 : 1, y0 = y + f * fh, len = Math.hypot(w, fh), a = Math.atan2(fh, w) * d;
      for (const [dy, dz, hh] of [[0, .5, .22], [.95, .5, .08], [.5, .5, .05]]) { const b = box(p, len, hh, .08, x, y0 + fh / 2 + dy - hh / 2, z + dz, m); b.rotation.z = a; }
      const n = 6; for (let k = 0; k < n; k++) { const u = (k + .5) / n; box(p, w / n + .05, .07, 1, x + d * (u - .5) * w, y0 + fh * u, z, t); if (k % 2) plane(p, .06, .95, x + d * (u - .5) * w, y0 + fh * u, z + .52, m); }
      box(p, 1.3, .12, 1.1, x + d * (w / 2 + .5), y0 + fh - .1, z, t); railing(p, x + d * (w / 2 + .5) - .65, x + d * (w / 2 + .5) + .65, y0 + fh, z + .5, .9, m); } };

  // 가게 건물 하나: 1층 가게(간판·차양·셔터) + 창문 격자 + 옥상 설비
  function shop(p, o) {
    const { x, z, w, floors, d = 11, seed, lit = 1, words } = o, q = rnd(seed * 97 + 13), tone = (o.tones || TONES)[Math.floor(q() * 97) % (o.tones || TONES).length], fh = 3.1, g0 = 3.9, H = g0 + floors * fh, wall = toon(tone), wall2 = toon(K.shade(tone, .78).getHex()), trim = toon(K.shade(tone, 1.22).getHex()), F = z;
    box(p, w, H, d, x, 0, z - d / 2, wall); box(p, w + .12, .5, .2, x, 0, F, wall2);
    // 1층
    const bays = Math.max(2, Math.round(w / 4)), bw = w / bays; for (let i = 0; i <= bays; i++) box(p, .45, g0 - .2, .3, x - w / 2 + i * bw + (i === 0 ? .22 : i === bays ? -.22 : 0), 0, F + .1, wall2);
    const signOn = i => lit && (seed * 3 + i * 5) % 5 < lit; let wi = seed;
    for (let i = 0; i < bays; i++) { const cx = x - w / 2 + (i + .5) * bw, on = signOn(i), gw = bw - .7;
      if (on) { plane(p, gw, 2.5, cx, .25, F + .06, warm[(seed + i) % 3]); for (const k of [-.25, .25]) box(p, .09, 2.5, .08, cx + k * gw, .25, F + .1, dkM); box(p, gw, .1, .08, cx, 1.9, F + .1, dkM); box(p, gw, .6, .1, cx, .2, F + .1, wall2); K.pool(p, cx, F + 2.6, bw, 4, 0xffc878, .22, .26); }
      else { plane(p, gw, 2.7, cx, .15, F + .06, toon(0x48525f)); for (let k = 0; k < 6; k++) box(p, gw, .05, .05, cx, .5 + k * .42, F + .08, frame); }   // 내린 셔터
      if ((seed + i) % 3 !== 1) { const am = toon([0x2f5f68, 0x7a3b34, 0x86683a, 0x3f5a48][(seed + i) % 4]), am2 = toon(0x7c838c); for (let k = 0; k < 6; k++) { const b = box(p, gw / 6, .07, 1.3, cx - gw / 2 + (k + .5) * gw / 6, 2.72, F + .72, k % 2 && (seed + i) % 2 ? am2 : am); b.rotation.x = .36; } } }
    const T1 = words.wide; for (let i = 0; i < bays; i += bays > 3 ? 1 : bays) { const wide = bays > 3 ? bw - .5 : w - 1.2; const t = T1[(wi += 3) % T1.length]; neon(p, t, seed + i, Math.min(wide, 6.4), 1, bays > 3 ? x - w / 2 + (i + .5) * bw : x, g0 - .32, F + .42, signOn(i), false); }
    // 위층: 띠 돌림 + 창(틀·가운데 살·창턱)
    const vert = o.vert !== false && w > 7, uw = w - (vert ? 2.2 : .8), ux = x + (vert ? (seed % 2 ? -.8 : .8) : 0), nb = Math.max(2, Math.round(uw / 2.9)), sp = uw / nb;
    for (let f = 0; f < floors; f++) { const y = g0 + f * fh; box(p, w + .1, .22, .16, x, y - .05, F + .02, trim);
      for (let i = 0; i < nb; i++) { const cx = ux - uw / 2 + (i + .5) * sp, ww = sp - .75, hh = 1.6, on = q() < (lit ? .3 : .06); box(p, ww + .24, hh + .24, .12, cx, y + .72, F + .01, frame); plane(p, ww, hh, cx, y + .84, F + .09, on ? warm[Math.floor(q() * 3)] : q() < .5 ? glassD : glassE);
        box(p, .08, hh, .06, cx, y + .84, F + .1, frame); if (ww > 1.7) for (const k of [-.25, .25]) box(p, .05, hh, .05, cx + k * ww, y + .84, F + .1, frame); box(p, ww + .4, .12, .28, cx, y + .62, F + .12, trim); if (q() < .24) acUnit(p, cx + ww * .2, y - .12, F + .42); } }
    // 세로 간판: 모서리에 붙여 정면에서 읽힘
    if (vert && floors > 1) { const s = seed % 2 ? 1 : -1, t = words.tall[(seed * 5 + 1) % words.tall.length], h = Math.min(floors * fh - .6, 1.35 * t.length + .3); neon(p, t, seed * 2 + 1, 1.3, h, x + s * (w / 2 - .85), g0 + floors * fh - .4 - h / 2, F + .75, signOn(1) || signOn(2), true); }
    // 옥상: 난간벽 + 계단실 + 물탱크·실외기·안테나
    for (const [a, b, c, e] of [[w + .2, .3, x, F - .12], [w + .2, .3, x, F - d + .15]]) box(p, a, .75, b, c, H, e, trim); for (const s of [-1, 1]) box(p, .3, .75, d, x + s * (w / 2 - .05), H, F - d / 2, trim);
    if (o.rail) railing(p, x - w / 2 + .2, x + w / 2 - .2, H + .75, F - .15, .8);
    const s = seed % 2 ? 1 : -1; box(p, 3.2, 2.7, 3, x + s * w * .2, H, F - 4.4, wall2); box(p, 3.5, .18, 3.3, x + s * w * .2, H + 2.7, F - 4.4, trim); plane(p, 1, 1.9, x + s * w * .2 - .5, H, F - 2.88, dkM);
    if (o.tank !== false) waterTank(p, x - s * w * .22, H, F - 4.2, .95); for (let k = 0; k < 2; k++) acUnit(p, x - s * w * .02 + k * 1.3, H + .05, F - 2, 0); box(p, .06, 3, .06, x + s * w * .38, H, F - 5, frame); for (const yy of [2.2, 2.7]) box(p, 1.2, .05, .05, x + s * w * .38, H + yy, F - 5, frame);
    return H; }

  const WORDS = { wide: ['편의점', 'PC방', '분식', '약국', '식당', '세탁소', '노래방', '치킨', '철물', '국밥', '커피', '미용실'], tall: ['노래방', 'PC방', '식당', '당구장', '여관', '학원', '사우나', '치과'] };
  // 가게 줄: x0~x1 을 9~14m 폭으로 나눔(gaps 는 골목·물길 자리). 높이를 2~4층으로 섞어 지붕선이 들쭉날쭉하게. 돌려주는 값 = [{x, w, H}]
  function shopRow(p, o) { const q = rnd(o.seed || 1), out = [], cuts = [...(o.gaps || [])].sort((a, b) => a[0] - b[0]); let a = o.x0, n = o.seed || 1; const spans = []; for (const [g0, g1] of cuts) { if (g0 > a) spans.push([a, g0]); a = Math.max(a, g1); } if (a < o.x1) spans.push([a, o.x1]);
    for (const [s0, s1] of spans) { const L = s1 - s0; if (L < 5) continue; const k = Math.max(1, Math.round(L / 11.5)), ws = Array.from({ length: k }, () => .8 + q() * .45), sum = ws.reduce((u, v) => u + v, 0); let x = s0;
      for (const v of ws) { const w = L * v / sum, floors = [2, 1, 3, 2, 3, 1][n % 6] + (o.tall || 0), step = [0, .5, 0, .25][n % 4]; const H = shop(p, { x: x + w / 2, z: o.z - step, w: w - .25, floors, seed: n, lit: o.lit ?? 3, words: o.words || WORDS, tones: o.tones, rail: n % 3 === 0 });
        if (floors === 1) stairs(p, x + w * .28, H, o.z - step - 7, 4.2, 1, 3.1); out.push({ x: x + w / 2, w, H, z: o.z - step }); x += w; n++; } }
    // 외부 계단: 첫째로 3층 이상인 건물 옆면 대신 정면 끝에
    for (const b of out.filter(b => b.H > 12).slice(0, 2)) stairs(p, b.x + (b.w / 2 - 3), 3.9, b.z + .75, 2.8, Math.round((b.H - 3.9) / 3.1), 3.1);
    return out; }

  // 점령군 감시탑: 격자 철탑 + 감시 눈 + 천천히 훑는 붉은 빛줄기(실제 광원 아님)
  const beamTex = K.canvasTex(32, 64, g => { const im = g.createImageData(32, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) { const u = Math.abs(x - 15.5) / 16, k = (y * 32 + x) * 4, a = Math.pow(1 - y / 63, 1.15) * Math.max(0, 1 - Math.pow(u, 3)); im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = 255 * a; } g.putImageData(im, 0, 0); }, { linear: true });
  const beamM = new THREE.MeshBasicMaterial({ color: 0xff3426, map: beamTex, transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  function guardTower(p, beams, x, y, z, o = {}) { const h = o.h ?? 5.6, m = toon(0x232a35), red = basic(0xff3a26); for (const a of [-1, 1]) for (const b of [-1, 1]) { const l = box(p, .16, h, .16, x + a * .75, y, z + b * .75, m); l.rotation.z = a * .07; l.rotation.x = -b * .07; }
    for (let k = 0; k < 4; k++) { const yy = y + h * k / 4, r = .78 - k * .1; for (const b of [-1, 1]) { box(p, r * 2, .09, .09, x, yy + .1, z + b * r, m); for (const s of [-1, 1]) { const d = box(p, Math.hypot(r * 2, h / 4), .08, .08, x, yy + h / 8, z + b * r, m); d.rotation.z = s * Math.atan2(h / 4, r * 2); } } }
    box(p, 1.9, .16, 1.9, x, y + h, z, m); const [ax, ay, az] = o.aim || [x - 12, 0, z + 8], s = Math.sign(ax - x) || 1; box(p, 2, 1, 1.2, x - s * .1, y + h + .25, z + .1, toon(0x3a4452)); box(p, .5, 1.15, 1.35, x + s * .75, y + h + .18, z + .1, m); cyl(p, .3, .3, .12, x + s * 1.02, y + h + .7, z + .35, red, 12, { rz: Math.PI / 2 }); box(p, .5, .3, .08, x + s * .6, y + h + .6, z + .8, red);
    box(p, .08, 2, .08, x - s * .5, y + h + 1.2, z, m); box(p, .2, .2, .2, x - s * .5, y + h + 3.1, z, red); K.glow(p, x - s * .5, y + h + 3.2, z + .1, 1.6, 1.6, 0xff3426, .8); K.glow(p, x + s * 1, y + h + .8, z + .9, 3.4, 3.4, 0xff3426, .85);
    // 빛줄기: 카메라를 향한 사다리꼴 판 하나(삼각형 2개)
    const ox = x + s * 1, oy = y + h + .8, oz = z + .9, L = Math.hypot(ax - ox, ay - oy), g = new THREE.BufferGeometry(), r0 = .18, r1 = o.width ?? 3.4; const n = 6, P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const v = i / n, r = r0 + (r1 - r0) * v; P.push(-r, -L * v, 0, r, -L * v, 0); U.push(0, 1 - v, 1, 1 - v); if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const b = new THREE.Mesh(g, beamM); b.position.set(ox, oy, oz); b.renderOrder = 4; b.userData.keep = true; const base = Math.atan2(ax - ox, oy - ay), tilt = -Math.atan2(az - oz, L); b.rotation.set(tilt, 0, base); beams.add(b);
    const sw = o.swing ?? .16, sp = o.speed ?? .35, ph = o.phase ?? x; return t => { b.rotation.z = base + Math.sin(t * sp + ph) * sw; }; }

  // 시내버스(상표 없음): 흰 지붕·창 기둥·앞유리·문·바퀴. 앞 = +x
  function bus(p, x, y, z, o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = o.ry || 0; p.add(g); const c = o.color ?? 0x2c66b4, body = toon(c), lo = toon(K.shade(c, .72).getHex()), wh = toon(0xa9b4c2), win = basic(0x1c2a3c), rub = toon(0x12151b); K.blob(g, 0, 0, 12.4, 3.6, .5);
    box(g, 11, 1.25, 2.5, 0, .42, 0, body); box(g, 11, .3, 2.54, 0, .42, 0, lo); box(g, 10.9, 1.05, 2.4, 0, 1.67, 0, win); box(g, 11, .42, 2.5, 0, 2.72, 0, body); box(g, 10.6, .14, 2.3, 0, 3.14, 0, wh); box(g, 2.4, .32, 1.6, -2, 3.28, 0, wh); box(g, 1.4, .26, 1.3, 2.4, 3.28, 0, wh); box(g, 11.02, .12, 2.56, 0, 1.36, 0, wh);
    for (const s of [-1, 1]) { for (const k of [-5.4, -3.9, -2.4, -.9, .6, 2.1, 3.6, 5.35]) box(g, .16, 1.05, .06, k, 1.67, s * 1.22, body); for (const k of [-1.1, 4.45]) { box(g, 1.1, 2.1, .05, k, .6, s * 1.26, win); box(g, .07, 2.1, .07, k, .6, s * 1.27, wh); } for (const k of [-3.5, 2.9]) { cyl(g, .56, .56, .34, k, .39, s * 1.1, rub, 14, { rx: Math.PI / 2 }); cyl(g, .28, .28, .37, k, .39, s * 1.1, wh, 8, { rx: Math.PI / 2 }); } }
    box(g, .06, 1.35, 2.2, 5.5, 1.35, 0, win); box(g, .06, 1.1, 2.1, -5.5, 1.6, 0, win); for (const s of [-1, 1]) { box(g, .08, .24, .45, 5.5, .8, s * .85, basic(o.on ? 0xfff0c8 : 0x8a8a80)); box(g, .08, .3, .3, -5.5, .8, s * .95, basic(0xa02a20)); box(g, .3, .5, .12, 5.6, 1.9, s * 1.4, rub); }
    K.sign(g, o.num || '703', '#101418', '#ffc040', 1.7, .36, -.1, 2.93, 1.27, { w: 96, h: 24, glow: 3 }); return g; }
  function car(p, x, y, z, o = {}) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = o.ry || 0; p.add(g); const c = o.color ?? 0x7d8590, body = toon(c), rub = toon(0x12151b), win = basic(0x1c2a3c); K.blob(g, 0, 0, 5.4, 2.6, .5);
    box(g, 4.5, .55, 1.8, 0, .38, 0, body); box(g, 4.56, .16, 1.84, 0, .36, 0, toon(K.shade(c, .6).getHex())); box(g, 2.5, .5, 1.56, -.2, .93, 0, win); box(g, 1.9, .09, 1.5, -.25, 1.43, 0, body); for (const s of [-1, 1]) { for (const k of [-1.4, -.25, .95]) { const b = box(g, .1, .55, .05, k, .91, s * .78, body); b.rotation.z = k < -1 ? -.4 : k > .5 ? .5 : 0; } box(g, .06, .16, .42, 2.27, .66, s * .6, basic(o.on ? 0xfff0c8 : 0x9a9a90)); box(g, .06, .16, .42, -2.27, .66, s * .6, basic(0xa02a20)); for (const k of [-1.4, 1.4]) { cyl(g, .36, .36, .24, k, .36 - .36 / 2 + .06, s * .82, rub, 12, { rx: Math.PI / 2 }); cyl(g, .18, .18, .27, k, .24, s * .82, toon(0x8a9098), 8, { rx: Math.PI / 2 }); } } return g; }

  // 북쪽으로 뻗은 갈래 물길(건물 사이): 돌벽 + 난간 + 물 + 아치 다리. x0~x1, 앞 z0 → 뒤 z1(작은 값). waterMat 은 맵의 물 재질
  function canal(p, o) { const { x0, x1, z0, z1, waterMat } = o, w = x1 - x0, L = z0 - z1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, stone = toon(0x5a6678), st2 = toon(0x4a5567), cap = toon(0x78849a);
    const wg = new THREE.PlaneGeometry(w, L), uv = wg.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * w / 6, uv.getY(i) * L / 6); const m = new THREE.Mesh(wg, waterMat); m.rotation.x = -Math.PI / 2; m.position.set(cx, .32, cz); m.userData.keep = true; (o.water || p).add(m);
    for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1; box(p, .7, 1.05, L, x, 0, cz, stone); box(p, .95, .16, L, x, 1.05, cz, cap); for (let k = 0; k < L / 2.6; k++) box(p, .74, .06, 2.4, x, .3 + (k % 3) * .25, z0 - 1.3 - k * 2.6, st2); const rl = .9; for (let k = 0; k <= L / 2.2; k++) box(p, .14, rl, .14, x, 1.2, z0 - k * 2.2, metal); for (const yy of [1.2 + rl - .06, 1.6]) box(p, .1, .09, L, x, yy, cz, metal); }
    box(p, w + 1, .55, .7, cx, 0, z0, stone); box(p, w + 1.2, .14, .95, cx, .55, z0, cap); railing(p, x0, x1, .69, z0, .95); 
    // 물에 비친 빛
    for (const [k, c] of [[.25, 0x5fe0f4], [.7, 0xffc24a]]) K.pool(p, x0 + w * k, cz + L * .2, .9, L * .4, c, .35, .36);
    archBridge(p, cx, z0 - (o.bridge ?? 9), w + 2.4, 3.4); return m; }
  function archBridge(p, x, z, w, d, rise = 1.5) { const n = 12, stone = toon(0x7c8798), dk = toon(0x4d5869), top = toon(0x6b7687), yAt = u => .9 + rise * 4 * u * (1 - u); for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a = Math.atan2(yAt(u1) - yAt(u0), w / n), xx = x - w / 2 + (i + .5) * w / n, y = (yAt(u0) + yAt(u1)) / 2, l = Math.hypot(w / n, yAt(u1) - yAt(u0)) + .06;
      for (const [hh, dd, dz, yy, m] of [[.5, d, 0, -.5, stone], [.05, d - .4, 0, .02, top], [.12, .2, d / 2, .95, dk], [.12, .2, -d / 2, .95, dk], [.18, .3, d / 2, 0, dk], [.18, .3, -d / 2, 0, dk]]) { const b = box(p, l, hh, dd, xx, y + yy, z + dz, m); b.rotation.z = a; } for (const s of [-1, 1]) box(p, i % 3 ? .08 : .26, i % 3 ? 1 : 1.25, i % 3 ? .08 : .3, xx, y, z + s * d / 2, i % 3 ? dk : stone); } for (const s of [-1, 1]) box(p, .7, 1.9, d + .5, x + s * w / 2, 0, z, stone); }
  return { plane, neon, acUnit, waterTank, railing, stairs, shop, shopRow, guardTower, bus, car, canal, archBridge, WORDS, TONES };
}
