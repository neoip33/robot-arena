/* 회수 상자를 여는 공장 연출(2026-12-25). 우리 시안 "부품 제작 뽑기"(design/gacha-factory)를 게임용으로 줄인 것: 크레인이 회수 합금을 내려놓음 → 로봇팔이 아래부터 깎아 올림 → 압착기 → 식으며 출고
     const F = makeFactory(canvas, { lite, calm, sound(이름, {vol, rate, loop}) → 멈추는 함수, flash(세기, ms), say(글, 진행 0~1), tint(색) });
     await F.make(모델 약속(Object3D 또는 null), 세기 0~3, 색)   끝나면 부품이 발판 위에서 돎
     F.skip()  F.idle()  F.stop(true|false)
   세기 = 품질(보통 0 · 양호 1 · 우수 2 · 걸작 3). 걸작만 정전 뒤 무지갯빛. lite = 폰: 그림자·번짐 빛을 뺌 */
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from './vendor/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/three/examples/jsm/postprocessing/OutputPass.js';

export function makeFactory(canvas, { lite, calm, sound, flash, say, tint }) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.debug.checkShaderErrors = !!navigator.webdriver;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = !lite; R.shadowMap.type = THREE.PCFShadowMap; R.localClippingEnabled = true;
  const S = new THREE.Scene(), pm = new THREE.PMREMGenerator(R), ENV = .55; S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); S.environmentIntensity = ENV;
  S.background = new THREE.Color(0x0a1422); S.fog = new THREE.FogExp2(0x0a1422, .035);
  const cam = new THREE.PerspectiveCamera(34, 1, .1, 200), comp = lite ? null : new EffectComposer(R);
  if (comp) { comp.addPass(new RenderPass(S, cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), .42, .5, .86)); comp.addPass(new OutputPass()); }
  let scale = Math.min(devicePixelRatio || 1, 1.5);
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; R.setPixelRatio(scale); R.setSize(w, h, false); if (comp) { comp.setPixelRatio(scale); comp.setSize(w, h); } cam.aspect = w / h; cam.setViewOffset(w, h, 0, h * .03, w, h); cam.updateProjectionMatrix(); }
  new ResizeObserver(size).observe(canvas); size();

  // ── 그림과 재질 ──
  const tex = (w, h, draw, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }, rand = Math.random;
  const dotT = tex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.35, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const fadeT = tex(128, 256, (g, w, h) => { const d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x / (w - 1) - .5) * 2, v = y / (h - 1), i = (y * w + x) * 4; d.data.fill(255, i, i + 3); d.data[i + 3] = 255 * Math.pow(Math.max(0, 1 - u * u), 3) * v * v * Math.min(1, (1 - v) * 12); } g.putImageData(d, 0, 0); });
  const plateT = tex(512, 512, (g, w, h) => { g.fillStyle = '#141d28'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = rand() * 7; g.fillStyle = `rgb(${20 + v},${29 + v},${40 + v})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); g.fillStyle = 'rgba(0,0,0,.5)'; for (const [x, y] of [[10, 10], [118, 10], [10, 118], [118, 118]]) { g.beginPath(); g.arc(i * 128 + x, j * 128 + y, 3, 0, 7); g.fill(); } } }, [10, 10]);
  const wallT = tex(512, 512, (g, w, h) => { g.fillStyle = '#101a26'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(150,190,220,${.03 + rand() * .035})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); } }, [3, 1]);
  const ingotT = tex(256, 256, (g, w, h) => { g.fillStyle = '#4a525c'; g.fillRect(0, 0, w, h); for (let k = 0; k < 400; k++) { const v = rand() * 40 - 20; g.fillStyle = `rgba(${90 + v},${96 + v},${104 + v},.5)`; g.fillRect(rand() * w, rand() * h, rand() * 30, rand() * 4); } for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(120,70,40,${rand() * .35})`; g.beginPath(); g.arc(rand() * w, rand() * h, rand() * 16, 0, 7); g.fill(); } g.font = '600 24px "IBM Plex Sans KR",sans-serif'; g.fillStyle = 'rgba(242,177,52,.85)'; g.fillText('회수 합금', 14, 38); });
  const M = o => new THREE.MeshStandardMaterial(o), metal = (color, roughness = .45, metalness = .85, map = null) => M({ color, roughness, metalness, map }), glow = (c, i = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), toneMapped: false });
  const add = (color, opacity = 1, map = null) => new THREE.MeshBasicMaterial({ color, map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const mesh = (geo, mat, x = 0, y = 0, z = 0, p = S) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial; p.add(m); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), box = (...a) => new THREE.BoxGeometry(...a), cyl = (...a) => new THREE.CylinderGeometry(...a), amber = metal(0xd9a02a, .42, .35), dark = metal(0x1d2835, .5, .8), steel = metal(0x9aa8b4, .28, .95), CY = 0x7fe8ff;

  // ── 무대: 발판, 벽, 공정 표시판, 천장 등 ──
  mesh(new THREE.PlaneGeometry(80, 80), M({ map: plateT, roughness: .38, metalness: .7, color: 0xa8b4c0 })).rotation.x = -Math.PI / 2;
  const PED = .55; mesh(cyl(2.5, 2.7, .5, 6), dark, 0, .25, 0).rotation.y = Math.PI / 6; mesh(cyl(2.3, 2.3, .06, 6), metal(0x2a3a4a, .35, .9), 0, .53, 0).rotation.y = Math.PI / 6;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(box(1.3, .02, .1), amber, Math.sin(a) * 2, .565, Math.cos(a) * 2).rotation.y = a + Math.PI / 2; }
  const ring = mesh(new THREE.TorusGeometry(1.7, .02, 8, 96), glow(CY, 2), 0, .57, 0), pad = mesh(new THREE.CircleGeometry(1.6, 48), add(CY, 0), 0, .575, 0); ring.rotation.x = Math.PI / 2; pad.rotation.x = -Math.PI / 2;
  mesh(new THREE.PlaneGeometry(40, 14), M({ map: wallT, roughness: .7, metalness: .5 }), 0, 7, -7);
  const strips = []; for (const i of [-3, -2, -1, 1, 2, 3]) { mesh(box(.7, 14, .7), dark, i * 3.2, 7, -6.6); strips.push(mesh(box(.04, 11, .04), glow(CY, 1.1), i * 3.2 + .37, 6.5, -6.2)); }
  mesh(box(.4, .3, 14), dark, 0, 8.2, -1); const lamps = []; for (let i = 0; i < 4; i++) lamps.push(mesh(box(5, .08, .2), glow(0xdff6ff, .15), 0, 7.6, -3 + i * 1.6));
  for (const s of [-1, 1]) { mesh(box(1.6, 3.2, 2), metal(0x233244, .5, .8, wallT), s * 6.2, 1.6, -3.2); mesh(box(.5, .08, .04), glow(0xf2b134, 2), s * 6.2, 2.6, -2.19); }

  // 크레인 집게, 로봇팔 셋, 압착기
  const claw = new THREE.Group(); S.add(claw); mesh(cyl(.025, .025, 8, 6), steel, 0, 4, 0, claw); mesh(box(.6, .22, .6), dark, 0, 0, 0, claw);
  const fingers = [-1, 1].map(s => { const f = new THREE.Group(); f.position.set(s * .32, -.05, 0); claw.add(f); mesh(box(.1, .55, .4), amber, 0, -.27, 0, f); return f; });
  function arm(x, z, weld) {
    const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g); mesh(cyl(.32, .38, .45, 12), dark, 0, .22, 0, g); const tur = new THREE.Group(); tur.position.y = .45; g.add(tur); mesh(cyl(.24, .26, .3, 12), amber, 0, .15, 0, tur);
    const sh = new THREE.Group(); sh.position.y = .6; tur.add(sh); mesh(new THREE.SphereGeometry(.17, 12, 10), dark, 0, 0, 0, sh); mesh(box(.22, .22, 1.7), amber, 0, 0, .85, sh);
    const el = new THREE.Group(); el.position.z = 1.7; sh.add(el); mesh(new THREE.SphereGeometry(.14, 12, 10), dark, 0, 0, 0, el); mesh(box(.17, .17, 1.55), amber, 0, 0, .775, el);
    const w = new THREE.Group(); w.position.z = 1.55; el.add(w); mesh(cyl(.1, .12, .22, 10), dark, 0, 0, 0, w).rotation.x = Math.PI / 2; let tip = .22;
    if (weld) { mesh(cyl(.02, .045, .32, 8), steel, 0, 0, .26, w).rotation.x = Math.PI / 2; tip = .44; } else for (const s of [-1, 1]) mesh(box(.05, .22, .12), steel, s * .12, 0, .18, w);
    const light = new THREE.PointLight(0xbfe8ff, 0, 4, 1.6); S.add(light); const A = { o: g.position, tur, sh, el, L1: 1.7, L2: 1.55 + tip, light, home: V(x * .6, 2.4, z + .8) }; aim(A, A.home); return A; }
  function aim(a, P) { const dx = P.x - a.o.x, dz = P.z - a.o.z, dy = P.y - 1.05, r = Math.hypot(dx, dz), d = Math.min(a.L1 + a.L2 - .02, Math.max(.3, Math.hypot(r, dy))), ac = v => Math.acos(Math.max(-1, Math.min(1, v)));
    a.tur.rotation.y = Math.atan2(dx, dz); a.sh.rotation.x = -(Math.atan2(dy, r) + ac((a.L1 * a.L1 + d * d - a.L2 * a.L2) / (2 * a.L1 * d))); a.el.rotation.x = Math.PI - ac((a.L1 * a.L1 + a.L2 * a.L2 - d * d) / (2 * a.L1 * a.L2)); a.cur = P.clone(); }
  const AL = arm(-3, -1.4, 1), AR = arm(3, -1.4, 1), AB = arm(0, -3.4, 0), ARMS = [AL, AR, AB];
  const press = new THREE.Group(); S.add(press); mesh(cyl(.35, .35, 6, 16), steel, 0, 3.4, 0, press); mesh(cyl(1.9, 1.9, .5, 6), dark, 0, .25, 0, press).rotation.y = Math.PI / 6; const pRing = mesh(new THREE.TorusGeometry(1.85, .04, 8, 6), glow(0xf2b134, 2), 0, .02, 0, press); pRing.rotation.set(Math.PI / 2, 0, Math.PI / 6);

  // 원자재와 깎이는 높이: 위는 합금, 아래는 완성된 부품이 보임
  const cutUp = new THREE.Plane(V(0, 1, 0), 0), cutDown = new THREE.Plane(V(0, -1, 0), 0), ingot = mesh(box(1, 1, 1), M({ map: ingotT, roughness: .55, metalness: .75, clippingPlanes: [cutUp] }));
  const cut = mesh(box(1, .02, 1), add(CY, 0)), edge = new THREE.LineSegments(new THREE.EdgesGeometry(box(1, .02, 1)), new THREE.LineBasicMaterial({ color: CY, transparent: true, opacity: 0, toneMapped: false })); S.add(edge);
  const cutL = new THREE.PointLight(CY, 0, 6, 1.5); S.add(cutL); const cutH = y => { cutUp.constant = -y; cutDown.constant = y; cut.position.y = edge.position.y = y; cutL.position.set(0, y + .2, .8); };
  const column = mesh(new THREE.PlaneGeometry(4.6, 9), add(0xffffff, 0, fadeT), 0, PED + 4.4, -1.2);   // 부품 뒤에서 올라오는 빛

  const L = [[new THREE.HemisphereLight(0xa8c4dc, 0x0a1018, 1), .7], [new THREE.SpotLight(0xe6f2ff, 1, 30, .45, .6, 1.6), 260], [new THREE.SpotLight(0xbfd8ff, 1, 30, .5, .8, 1.4), 170], [new THREE.PointLight(0xf2b134, 1, 18, 2), 26], [new THREE.PointLight(CY, 1, 18, 2), 30]];
  L[1][0].position.set(0, 11, 1); L[1][0].castShadow = !lite; L[1][0].shadow.mapSize.set(1024, 1024); L[1][0].shadow.bias = -.0005; L[2][0].position.set(3, 6, 10); L[2][0].target.position.set(0, 2, 0); L[3][0].position.set(-6, 4, -2); L[4][0].position.set(6, 4, -2); for (const [l] of L) { S.add(l); if (l.target) S.add(l.target); }
  const topL = new THREE.PointLight(CY, 0, 12, 1.6); topL.position.set(0, 2.6, 1.6); S.add(topL);
  const dim = k => { for (const [l, v] of L) l.intensity = v * k; S.environmentIntensity = ENV * k; for (const s of strips) s.visible = k > .5; };

  // ── 불꽃·먼지, 바닥 물결 ──
  const PN = lite ? 900 : 2400, geo = new THREE.BufferGeometry(), pos = new Float32Array(PN * 3), col = new Float32Array(PN * 3), vel = new Float32Array(PN * 3), base = new Float32Array(PN * 3), life = new Float32Array(PN), grav = new Float32Array(PN); let pi = 0;
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: dotT, size: .11, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); pts.frustumCulled = false; S.add(pts);
  const tc = new THREE.Color();
  function emit(n, o, c, sp, { up = 1.5, g = 6, t = 1.2, white = .25, dir = null } = {}) { if (calm) return; if (lite) n = Math.ceil(n * .4); tc.set(c);
    for (let k = 0; k < n; k++) { const i = pi++ % PN, th = rand() * 6.283, ph = Math.acos(2 * rand() - 1), v = sp * (.3 + rand() * .9), d = dir || V(0, 0, 0), h = dir ? .5 : 1, w = rand() < white; pos.set([o.x, o.y, o.z], i * 3); vel.set([Math.sin(ph) * Math.cos(th) * v * h + d.x * v, (Math.cos(ph) * v * .6 + up) * h + d.y * v, Math.sin(ph) * Math.sin(th) * v * h + d.z * v], i * 3); base.set(w ? [2, 2, 2] : [tc.r * 2, tc.g * 2, tc.b * 2], i * 3); life[i] = t * (.5 + rand() * .7); grav[i] = g; } }
  function dust(dt) { const d = Math.pow(.96, dt * 60); for (let i = 0; i < PN; i++) { const j = i * 3; if (life[i] <= 0) { col[j] = col[j + 1] = col[j + 2] = 0; continue; } life[i] -= dt; vel[j] *= d; vel[j + 2] *= d; vel[j + 1] = vel[j + 1] * d - grav[i] * dt; for (let k = 0; k < 3; k++) pos[j + k] += vel[j + k] * dt; if (pos[j + 1] < .02) { pos[j + 1] = .02; vel[j + 1] *= -.3; } const f = Math.min(1, Math.max(0, life[i] * 1.6)); for (let k = 0; k < 3; k++) col[j + k] = base[j + k] * f; } geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true; }
  const waves = [], wave = (y, c, to = 6, T = .8) => { if (calm) return; const m = mesh(new THREE.TorusGeometry(1, .012, 6, 96), add(c, 1), 0, y, 0); m.rotation.x = Math.PI / 2; waves.push({ m, t: 0, to, T }); };

  // ── 시간 ── 건너뛰기는 시간을 30배로. 움직임 줄이기면 바로 끝으로
  let speed = 1, now = 0, shakeA = 0, zoom = 0, held = null, mats = [], rainbow = false, busy = false, off = false; const tw = [], IO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, IN = x => x * x * x, OUT = x => 1 - Math.pow(1 - x, 3), BACK = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
  const tween = (T, f, e = x => x) => new Promise(r => tw.push({ a: now, T: calm ? .01 : T, f, e, r })), wait = T => tween(T, () => {}), shake = a => { if (!calm) shakeA = Math.max(shakeA, a); }, playSfx = (n, o = {}) => speed > 4 ? () => {} : sound(n, o);
  const armTo = (a, P, T) => { const f = a.cur.clone(); return tween(T, k => aim(a, f.clone().lerp(P, k)), IO); };
  const paint = c => { ring.material.color.set(c).multiplyScalar(2); pad.material.color.set(c); for (const s of strips) s.material.color.set(c).multiplyScalar(1.1); cut.material.color.set(c); edge.material.color.set(c).multiplyScalar(2); cutL.color.set(c); topL.color.set(c); column.material.color.set(c); tint(c); };
  const lamp = (c, k) => { for (const l of lamps) l.material.color.set(c).multiplyScalar(k); };

  function idle() { if (held) { S.remove(held); held.traverse(o => { if (o.isMesh) o.material.dispose(); }); held = null; } mats = []; rainbow = false; ingot.visible = false; cut.material.opacity = edge.material.opacity = 0; cutL.intensity = topL.intensity = column.material.opacity = pad.material.opacity = 0; claw.position.y = 9; for (const f of fingers) f.rotation.z = 0; press.position.y = 10; for (const a of ARMS) { aim(a, a.home); a.light.intensity = 0; } lamp(0xdff6ff, .5); zoom = 0; dim(1); paint('#7fe8ff'); }

  async function make(model, power, color) {
    busy = true; speed = 1; idle(); const stops = [], loop = (n, o) => { const s = playSfx(n, { ...o, loop: true }); stops.push(s); return s; };
    try {
      loop('asm_factory_loop', { vol: .3 }); playSfx('asm_power', { vol: .7 }); say('회수 합금 투입', .05); lamp(0xdff6ff, 1.6);
      let W = 2, D = 2, H = 1.6; ingot.visible = true; const top = () => PED + H; ingot.scale.set(W, H, D); cutH(PED - .01); playSfx('asm_arm', { vol: .45, rate: .8 });
      // 1) 크레인: 내려오는 동안 부품 모델을 받음
      const src = Promise.resolve(model).catch(() => null);
      await tween(.62, k => { const y = 9 - (9 - top() - .05) * k; claw.position.y = y; ingot.position.y = y - H / 2 - .05; }, OUT); ingot.position.y = PED + H / 2; playSfx('asm_drop_heavy', { rate: .9, vol: .9 }); shake(.16); emit(60, V(0, PED + .05, 0), 0x8ea3b8, 3, { up: .6, g: 3, t: .7 }); wave(PED + .03, 0x9fb3c6, 4, .5);
      fingers.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * .5; }); playSfx('asm_hiss', { vol: .4 }); const up = tween(.4, k => { claw.position.y = top() + k * (9 - top()); }, IN);
      const obj = await src; if (obj) { held = new THREE.Group(); held.add(obj); const b = new THREE.Box3().setFromObject(held), s = b.getSize(V(0, 0, 0)), c = b.getCenter(V(0, 0, 0)), k = Math.min(2.5 / Math.max(s.x, s.z, .01), 2.1 / Math.max(s.y, .01)); obj.position.sub(V(c.x, b.min.y, c.z)); held.scale.setScalar(k);
        held.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material = o.material.clone(); m.clippingPlanes = [cutDown]; if (m.emissive && !/^glow_/.test(m.name)) { m.emissiveMap = null; m.emissive.set(0xff3a08); m.emissiveIntensity = .45; mats.push(m); } }); held.position.y = PED + .02; held.rotation.y = -.5; S.add(held);
        const w = s.x * k, d = s.z * k, q = Math.abs(Math.cos(.5)), z = Math.abs(Math.sin(.5)); W = w * q + d * z + .15; D = w * z + d * q + .15; H = s.y * k + .1; ingot.scale.set(W, H, D); ingot.position.y = PED + H / 2; }
      cut.scale.set(W + .06, 1, D + .06); edge.scale.copy(cut.scale);
      // 2) 가공: 팔 둘이 아래부터 깎아 올림
      say('가공 중', .25); playSfx('servo_2', { vol: .5 }); await Promise.all([up, armTo(AL, V(-W / 2 - .15, PED + .15, .3), .35), armTo(AR, V(W / 2 + .15, PED + .15, -.2), .35), armTo(AB, V(0, top() + .6, -D / 2 - .2), .35)]);
      cut.material.opacity = .5; edge.material.opacity = 1; cutL.intensity = 8; let weld = loop('asm_weld', { vol: .45 }); const steps = [['#9fb6c8'], ['#5fe0d0'], ['#5fe0d0', color], ['#5fe0d0', '#6fb8ff', color]][power];
      for (let i = 0; i < steps.length; i++) {
        if (i) { weld(); if (power === 3 && i === 2) { playSfx('asm_buzzer', { vol: .6, rate: .7 }); await tween(.3, k => dim(1 - k * .9)); lamp(0x111111, 1); cut.material.opacity = cutL.intensity = 0; await wait(.45); flash(.9, 600); dim(1); lamp(0xffffff, 2); cut.material.opacity = .6; cutL.intensity = 12; rainbow = true; shake(.3); } else { playSfx('asm_buzzer', { vol: .45 }); flash(.35, 240); shake(.1); wave(cut.position.y, steps[i], 5, .6); await wait(.12); } weld = loop('asm_weld', { vol: .45 }); }
        paint(steps[i]); const h0 = i / steps.length, h1 = (i + 1) / steps.length;
        await tween((1.15 + power * .2) / steps.length, k => { const f = h0 + (h1 - h0) * k, y = PED + f * H, sw = Math.sin(now * 7) * D * .4, l = V(-W / 2 - .05, y, sw), r = V(W / 2 + .05, y, -sw); cutH(y); say('가공 중', .25 + f * .5); aim(AL, l.clone().add(V(-.25, 0, 0))); aim(AR, r.clone().add(V(.25, 0, 0))); AL.light.position.copy(l); AR.light.position.copy(r); AL.light.intensity = AR.light.intensity = 6 + rand() * 6; for (const [p, s] of [[l, -.6], [r, .6]]) emit(3 + power, p, 0xff9e38, 3.4, { up: 1.2, g: 9, t: .55, white: .45, dir: V(s, .2, .3) }); });
      }
      weld(); AL.light.intensity = AR.light.intensity = cutL.intensity = cut.material.opacity = edge.material.opacity = 0; ingot.visible = false; cutH(99);
      // 3) 압착기
      say('압착', .85); const home = Promise.all(ARMS.map(a => armTo(a, a.home, .25))); playSfx('hydraulic_1', { vol: .7 }); await home; const py = top() + .02; await tween(.3, k => { press.position.y = 10 - (10 - py) * k; }, IN);
      playSfx('asm_drop_heavy', { rate: .75 }); playSfx('ult_impact_1', { vol: .3 + power * .1 }); shake(.24 + power * .07); flash(.25 + power * .1, 240 + power * 60); wave(PED + .05, color, 6 + power * 2); emit(110 + power * 50, V(0, PED + .1, 0), 0x8ea3b8, 5, { up: 1, g: 4, t: .9 }); await wait(.22); playSfx('asm_hiss', { vol: .45 });
      for (let i = 0; i < 6; i++) emit(9, V(Math.cos(i * 1.047) * 1.6, PED + .3, Math.sin(i * 1.047) * 1.6), 0x6a7684, 1.2, { up: 1.4, g: -.6, white: 0 });
      // 4) 출고: 식으며 떠오름
      say('출고', 1); tween(.45, k => { press.position.y = py + k * (10 - py); }, IN); await wait(.18); paint(color); topL.intensity = 14 + power * 4; column.material.opacity = .12 + power * .09; pad.material.opacity = .25; emit([50, 110, 190, 340][power], V(0, PED + 1.2, 0), color, 4 + power * 2, { up: 3 }); if (power > 1) wave(PED + .2, color, 14, 1.2);
      playSfx(['jingle_gacha_low', 'jingle_gacha_low', 'jingle_gacha_mid', 'jingle_gacha_high'][power], { vol: .7 }); for (const s of stops) s(); tween(1, k => { zoom = k; }, OUT); tween(1.1, k => { for (const m of mats) m.emissiveIntensity = .45 * (1 - k); });
      await tween(.6, k => { if (held) { held.position.y = PED + .02 + k * .3; held.rotation.y = -.5 + k * Math.PI * .9; } }, BACK);
    } finally { for (const s of stops) s(); busy = false; speed = 1; }
  }

  const hue = new THREE.Color(); let last = performance.now(), slow = 0, cnt = 0;
  function step(rd) {
    now += rd * speed; for (let i = tw.length - 1; i >= 0; i--) { const w = tw[i], k = Math.min(1, (now - w.a) / w.T); w.f(w.e(k)); if (k >= 1) { tw.splice(i, 1); w.r(); } } dust(rd);
    for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.t += rd; const k = w.t / w.T; w.m.scale.setScalar(.3 + k * w.to); w.m.material.opacity = 1 - k; if (k >= 1) { S.remove(w.m); w.m.geometry.dispose(); w.m.material.dispose(); waves.splice(i, 1); } }
    if (rainbow) { const c = hue.setHSL(now * .35 % 1, .85, .62); ring.material.color.copy(c).multiplyScalar(2); pad.material.color.copy(c); column.material.color.copy(c); topL.color.copy(c); cut.material.color.copy(c); strips.forEach((s, i) => s.material.color.setHSL((now * .35 + i * .12) % 1, .85, .6)); }
    if (held && !busy && !calm) held.rotation.y += rd * .5; shakeA *= Math.pow(.02, rd); const j = () => (rand() - .5) * shakeA, t = calm ? 0 : now;
    cam.position.set(1.6 * (1 - zoom * .5) + j(), 3.3 - zoom * .5 + j(), 11 - zoom * 2.4 + Math.sin(t * .25) * .1); cam.lookAt(0, 1.95 + zoom * .1, 0);
  }
  const draw = () => comp ? comp.render() : R.render(S, cam);
  const loop = t => { if (off) return; requestAnimationFrame(loop); const ms = t - last; last = t; if (document.hidden) return; step(Math.min(.1, ms / 1000)); draw(); if (++cnt > 30) { slow += ((ms > 24 ? 1 : 0) - slow) * .03; if (slow > .7 && scale > .7) { scale = Math.max(.7, scale * .8); slow = 0; cnt = 0; size(); } } };   // 느리면 해상도를 낮춤(로비와 같은 방식)
  idle(); R.compile(S, cam); requestAnimationFrame(loop);
  return { make, idle, step, draw, skip() { if (busy) speed = 30; }, get busy() { return busy; }, stop(v) { const was = off; off = v; if (was && !v) { last = performance.now(); requestAnimationFrame(loop); } } };
}
