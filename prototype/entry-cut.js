/* 등장 장면 — 개발 2팀, 2026-12-23 (윤호 "이런 느낌으로 등장 어때", "적도 멋지게 등장하자", "첫인상에서 환호성이 나와야 해")
   콘티를 갈아 끼우는 구조: 아래 BOARDS에 하나를 더하고 choose()에서 고르면 끝. 주소에 &entry=이름 을 붙이면 그 콘티만 나옴(시험용).
     slide  우리 기체. 하늘에서 비스듬히 떨어져 젖은 도로를 미끄러지며 멈춤(이족 = 두 발, 4족 = 네 발로 받아 냄, 캐터필러 = 궤도 급정지)
     prowl  적 기체. 어둠 속 실루엣이 걸어 나오고 붉은 눈이 켜짐
     spot   2탄의 보통 적. 우리 레이더 물결이 훑고 지나가는 순간 실루엣이 드러나고, 고개를 홱 돌리며 붉은 눈이 켜짐(1초 안쪽, spot-cut.js가 부름)
     boss   큰 기체. 발에서 붉은 눈까지 훑어 올린 뒤 땅을 구름(제목 예고편이 씀)
     titan  전투에 나오는 보스(어둑시니). 어둠 속 발소리 두 번 → 번개에 거대한 실루엣 → 붉은 눈 → 포효와 붉은 충격파. 이 콘티만 자기 시계 3초(윤호 2026-12-23 12:22 "보스만 등장 멋있게 시켜줘")
   콘티의 시계는 LEN초(1.6) 기준(BOARDS의 LEN이 따로 있으면 그것). 같은 경기 두 번째부터 짧아지면(battle-cut.js CFG.again) 그만큼 빨리 감음.
   assembly-3d.html cineTick3이 play()를, move-fx.js가 cine 중에 pose()를, battle-cut.js tick이 tick()을 부름. 승패 계산은 건드리지 않음 */
(function () {
  const T = window.THREE; if (!T) return;
  const LEN = 1.6;
  const CFG = {
    fov: 42,                                        // 등장 동안 화각(평소 30). 넓을수록 가까이서 올려다보는 느낌
    az: [34, 50, 20, 68, 88, -34, -50, -20, -68, -88],   // 카메라를 둘 각도 후보(도, 기체 정면이 0, +는 전투 카메라가 있는 쪽이라 뒤 풍경이 더 촘촘함). 막히지 않는 첫 자리를 씀
    near: [1, .8, .62],                             // 모든 각도가 막히는 좁은 자리(150판에 4판쯤)에서는 이 배수만큼 다가가 다시 찾음
    slide: { dist: 5, y: .32, look: 1.18, len: 5.2, land: .17, stop: .98, rise: 1.36, sparks: 1150, spray: 95 },
    prowl: { dist: 6.6, y: .34, look: 1.7, walk: 1.5, eyes: .62, flash: .8, stomp: 1.02 },
    spot: { dist: 5.9, y: .42, look: 2.05, eyes: .56, flash: .74 },
    boss: { dist: 6.6, y: .3, az: [8, -12, 24, -28, 45, -45, 70, -70], eyes: .98, stomp: 1.12 },
    titan: { dist: 6.8, y: .3, az: [8, -12, 24, -28, 45, -45, 70, -70], steps: [.3, .82], bolt: 1.12, eyes: 1.7, roar: 2.02, label: 2.1, bark: 2.5 },   // 초: 발소리 두 번, 번개, 눈, 포효, 이름
    max: { 높음: 2600, 보통: 800, 낮음: 350 }, q: { 높음: 1, 보통: .55, 낮음: .28 },
    back: .85 };                                    // 등장이 끝나고 전투 카메라까지 물러나는 시간(초)
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); }, out = (u, p) => 1 - Math.pow(1 - cl(u), p);
  const HOT = [1.35, .46, .08], GOLD = [1.5, .8, .24], DROP = [.62, .74, .9], RED = [2.6, .2, .12];
  const FORCE = new URLSearchParams(location.search).get('entry');
  let F = null, kit = {}, st = null, txt = null;

  /* ── 불똥·물방울(늘어나는 빛줄기), 물안개, 발밑 빛, 바닥에 남는 달군 자국 ── */
  function setup(b) {
    const L = window.FEEL3 && FEEL3.L3 || 5, max = CFG.max.높음, C4 = (g, n) => { const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute('iC', a); return a; };
    const g = new T.BoxGeometry(1, 1, 1), a = C4(g, max), VS = 'attribute vec4 iC;varying vec4 c;varying float h;void main(){c=iC;h=position.y+.5;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}';
    const ln = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: VS, fragmentShader: 'varying vec4 c;varying float h;void main(){gl_FragColor=vec4(c.rgb*(.35+.65*h),c.a*h);}' }), max);
    const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');   // 물안개 한 덩이: 고르지 않은 얼룩
    for (let i = 0; i < 46; i++) { const r = rnd(8, 30), px = 64 + rnd(-30, 30), py = 64 + rnd(-30, 30), q = x.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); }
    const tex = new T.CanvasTexture(cv), pg = new T.PlaneGeometry(1, 1), pa = C4(pg, 160);
    const fog = new T.InstancedMesh(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: tex } }, vertexShader: 'attribute vec4 iC;varying vec4 c;varying vec2 u;void main(){c=iC;u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D map;varying vec4 c;varying vec2 u;void main(){gl_FragColor=vec4(c.rgb,c.a*texture2D(map,u).a);\n#include <colorspace_fragment>\n}' }), 160);
    const gc = document.createElement('canvas'); gc.width = gc.height = 64; const y = gc.getContext('2d'), q = y.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.3, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); y.fillStyle = q; y.fillRect(0, 0, 64, 64);
    const gt = new T.CanvasTexture(gc), spr = col => { const o = new T.Sprite(new T.SpriteMaterial({ map: gt, color: col, blending: T.AdditiveBlending, transparent: true, depthWrite: false })); o.visible = false; o.renderOrder = 7; o.layers.set(L); b.scene.add(o); return o; };
    const glow = [0, 1, 2, 3].map(() => spr(0xff8a34)), eye = [spr(0xff2a18), spr(0xff5a40)]; for (const e of eye) e.material.depthTest = false;
    const mk = [0, 1, 2, 3].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(-.5, 0, 0), new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying vec2 u;void main(){float e=pow(u.x,2.2)*smoothstep(0.,.35,u.y)*smoothstep(1.,.65,u.y);gl_FragColor=vec4(vec3(2.2,.62,.12)*e*k,1.);}' })); m.visible = false; m.position.y = .03; m.layers.set(L); m.renderOrder = 2; b.scene.add(m); return m; });
    const wave = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { o: { value: V(0, 0, 0) }, r: { value: 0 }, k: { value: 0 }, col: { value: V(.25, 1.5, 1.35) } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'uniform vec3 o,col;uniform float r,k;varying vec3 w;void main(){float d=r-distance(w.xz,o.xz);if(d<0.)discard;vec2 g=abs(fract(w.xz*.8)-.5);float e=smoothstep(.35,0.,d)*1.5+exp(-d*.55)*(.1+.5*smoothstep(.44,.49,max(g.x,g.y)));gl_FragColor=vec4(col*e*k,1.);}' }));   // 레이더 물결: 바닥을 훑고 지나가는 청록 띠와 격자
    wave.visible = false; wave.renderOrder = 2; wave.scale.set(34, 1, 34); wave.layers.set(L); b.scene.add(wave);
    const halo = spr(0xaec8ff); halo.renderOrder = 1;   // 번개가 칠 때 몸 뒤에 깔리는 빛: 앞에 선 기체가 새까만 실루엣으로 보임
    const bolt = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(26 * 6 * 3), 3)), new T.MeshBasicMaterial({ color: new T.Color(2.4, 2.8, 3.6), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, toneMapped: false })); bolt.visible = false; bolt.frustumCulled = false; bolt.layers.set(L); b.scene.add(bolt);
    for (const o of [ln, fog]) { o.count = 0; o.frustumCulled = false; o.layers.set(L); o.renderOrder = o === ln ? 6 : 4; o.instanceMatrix.setUsage(T.DynamicDrawUsage); b.scene.add(o); }
    F = { b, ln, a, fog, pa, glow, eye, mk, wave, halo, bolt, L: [], P: [], M: new T.Matrix4(), q: new T.Quaternion(), s: V(1, 1, 1), up: V(0, 1, 0), pass: null };
  }
  const ready = b => { if (!F || F.b !== b) setup(b); return F; };
  const qn = () => F.b.Qn || '보통', num = n => { n *= CFG.q[qn()] || .5; return Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); };
  function line(p, v, life, w, len, col, g = 12, a = 1) { if (F.L.length < (CFG.max[qn()] || 800)) F.L.push({ p, v, t: 0, life, w, len, col, g, a }); }
  function mist(p, v, s, life, a, warm = 0) { if (F.P.length < 160) F.P.push({ p, v, s, life, t: 0, a, warm, r: rnd(0, 6.28) }); }
  /* 물 왕관: 쿵 하고 닿은 자리에서 물이 사방으로 솟음. away = 카메라 반대쪽(그쪽 물안개를 더 짙게 해 기체를 가리지 않음) */
  function crown(p, k, away) {
    for (let i = num(150 * k); i-- > 0;) { const a = rnd(0, 6.28), s = rnd(1.5, 6) * k; line(p.clone().add(V(Math.cos(a) * .4, .05, Math.sin(a) * .4)), V(Math.cos(a) * s, rnd(1.5, 6.5) * k, Math.sin(a) * s), rnd(.35, .8), rnd(.012, .024), .035, DROP, 13, .55); }
    for (let i = num(16 * k); i-- > 0;) { const a = rnd(0, 6.28), d = V(Math.cos(a), 0, Math.sin(a)).addScaledVector(away, .9); mist(p.clone().addScaledVector(d, .7).setY(.35), d.multiplyScalar(rnd(1.4, 3) * k).setY(rnd(.6, 1.8)), rnd(.9, 1.6) * k, rnd(.6, 1.1), .3); }
  }
  function draw(dt) {
    const c = F.b.cam, A = F.a.array; let n = 0;
    F.L = F.L.filter(o => { o.t += dt; if (o.t >= o.life) return false; o.v.y -= o.g * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < .03) { o.p.y = .03; o.v.y *= -.32; o.v.x *= .8; o.v.z *= .8; } const s = o.v.length() || 1, f = 1 - o.t / o.life, l = Math.max(.04, s * o.len); F.q.setFromUnitVectors(F.up, V(o.v.x / s, o.v.y / s, o.v.z / s)); F.s.set(o.w, l, o.w); F.ln.setMatrixAt(n, F.M.compose(o.p, F.q, F.s)); A[n * 4] = o.col[0]; A[n * 4 + 1] = o.col[1] * (.45 + .55 * f); A[n * 4 + 2] = o.col[2] * (.3 + .7 * f); A[n * 4 + 3] = o.a * Math.min(1, f * 2.2) * (o.g < 9 ? Math.min(1, .16 + o.t * 7) : 1); n++; return true; });
    F.ln.count = n; F.ln.instanceMatrix.needsUpdate = true; F.a.needsUpdate = true; n = 0; const B = F.pa.array;
    F.P = F.P.filter(o => { o.t += dt; if (o.t >= o.life) return false; const u = o.t / o.life, k = Math.exp(-dt * 2.2); o.v.multiplyScalar(k); o.p.addScaledVector(o.v, dt); const s = o.s * (.6 + 1.5 * out(u, 2)); F.q.copy(c.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), o.r + u * .4)); F.s.set(s, s, 1); F.fog.setMatrixAt(n, F.M.compose(o.p, F.q, F.s)); const w = o.warm * (1 - u); B[n * 4] = .30 + .7 * w; B[n * 4 + 1] = .36 + .12 * w; B[n * 4 + 2] = .46 - .3 * w; B[n * 4 + 3] = o.a * Math.min(1, u * 8) * Math.pow(1 - u, 1.3); n++; return true; });
    F.fog.count = n; F.fog.instanceMatrix.needsUpdate = true; F.pa.needsUpdate = true;
  }

  /* ── 화면 전체 효과: 가로 흐림(기체 둘레는 또렷), 어둠(붉은 빛만 남김), 화면 찢김. 화질 '높음'·'보통'의 후처리 줄 끝에 끼움 ── */
  function pass(b) {
    if (!b.useComp || !b.comp) return null; if (F.pass && b.comp.passes.includes(F.pass)) return F.pass;
    const U = { map: { value: null }, c: { value: new T.Vector2(.5, .5) }, r: { value: new T.Vector2(.2, .4) }, blur: { value: 0 }, dark: { value: 0 }, tear: { value: 0 }, dim: { value: 0 }, t: { value: 0 } };
    const sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D map;uniform vec2 c,r;uniform float blur,dark,tear,t,dim;varying vec2 u;float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){vec2 p=u;if(tear>0.){float b=floor(u.y*26.),k=h(b+floor(t*24.)*7.);p.x+=(k>.62?1.:0.)*(h(b*3.1+floor(t*24.))-.5)*.10*tear;}
 float m=smoothstep(.75,1.9,length((p-c)/r)),w=blur*m;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec3 s=vec3(0.);float W=0.;for(int i=-7;i<=7;i++){float f=(float(i)+j)/7.,g=max(0.,1.-abs(f)*.75);s+=texture2D(map,clamp(p+vec2(f*w,0.),.001,.999)).rgb*g;W+=g;}s/=W;
 if(tear>0.){s.r=mix(s.r,texture2D(map,p+vec2(.006*tear,0.)).r,.8);s.b=mix(s.b,texture2D(map,p-vec2(.006*tear,0.)).b,.8);}
 float red=smoothstep(.34,.7,s.r-max(s.g,s.b)),l=dot(s,vec3(.3,.59,.11));s*=mix(1.,.42+.58*smoothstep(.22,.62,max(s.r,l)),dim);l=dot(s,vec3(.3,.59,.11));s=mix(s,mix(vec3(l)*vec3(.22,.28,.4),s,red),dark);
 float v=smoothstep(1.25,.35,length((u-.5)*vec2(1.25,1.)));s*=mix(1.,.62+.38*v,min(1.,blur*30.+dark+dim));gl_FragColor=vec4(s,1.);}` })); m.frustumCulled = false; sc.add(m);
    F.pass = { enabled: false, needsSwap: true, clear: false, renderToScreen: false, U, setSize() { }, dispose() { m.geometry.dispose(); m.material.dispose(); }, render(ren, w, rd) { U.map.value = rd.texture; ren.setRenderTarget(this.renderToScreen ? null : w); ren.render(sc, cam); } };
    b.comp.addPass(F.pass); return F.pass;
  }
  function screen(b, R, o) {
    const p = pass(b), cv = document.getElementById('b3cv'); if (!p) { if (cv && (o.dark || st && st.css)) { cv.style.filter = o.dark > .02 ? `brightness(${(1 - .6 * o.dark).toFixed(2)}) contrast(${(1 + .2 * o.dark).toFixed(2)})` : ''; if (st) st.css = o.dark > .02; } return; }
    p.enabled = o.blur > .0005 || o.dark > .01 || o.tear > .01 || o.dim > .01; if (!p.enabled) return; const q = R.mirror.position.clone().setY(1.7 + R.mirror.position.y).project(b.cam), h = 1 / Math.max(.05, 2 * Math.tan(b.cam.fov * Math.PI / 360) * b.cam.position.distanceTo(R.mirror.position));
    p.U.c.value.set((q.x + 1) / 2, (q.y + 1) / 2); p.U.r.value.set(2 * h / b.cam.aspect, 2.1 * h); p.U.blur.value = o.blur; p.U.dark.value = o.dark; p.U.tear.value = o.tear; p.U.dim.value = o.dim || 0; p.U.t.value = b.t % 100;
  }

  /* 발이 닿은 자리(없으면 몸 아래 좌우). 궤도는 좌우 두 줄의 앞뒤 */
  function feet(R, dir) {
    const p = R.mirror.position, s = V(-dir.z, 0, dir.x), J = R.legJ, g = o => { const q = o.getWorldPosition(V(0, 0, 0)); return V(q.x, .06, q.z); };
    if (J && J.ankle_L && J.ankle_R) return [g(J.ankle_L.o), g(J.ankle_R.o)];
    if (R.quad) return R.quad.legs.map(l => g(l.ank));
    return [[.75, .62], [.75, -.62], [-.75, .62], [-.75, -.62]].map(([f, q]) => V(p.x, .06, p.z).addScaledVector(dir, f).addScaledVector(s, q));
  }
  /* 긁히는 불똥: 미끄러지는 방향으로 길게, 일부는 옆과 위로 */
  function scrape(at, dir, v, n, dt) {
    const s = V(-dir.z, 0, dir.x);
    for (const f of at) for (let i = num(n * dt / at.length); i-- > 0;) { const w = Math.random(), k = w < .72 ? rnd(.55, 1.55) : rnd(.1, .6), y = w < .72 ? rnd(.1, 1.5) : rnd(1.5, 4.6); line(f.clone().addScaledVector(s, rnd(-.16, .16)), dir.clone().multiplyScalar(v * k + 1).addScaledVector(s, (w < .72 ? rnd(-2.2, 2.2) : rnd(-3.4, 3.4)) * (.5 + v / 12)).setY(y * (.6 + v / 14)), rnd(.25, .7), rnd(.006, .017), rnd(.05, .11), Math.random() < .7 ? HOT : GOLD, 8); }
    for (let i = num(n * .05 * dt); i-- > 0;) { const f = at[Math.floor(Math.random() * at.length)]; line(f.clone(), dir.clone().multiplyScalar(v * rnd(.9, 1.7) + 2).addScaledVector(s, rnd(-1.6, 1.6)).setY(rnd(.6, 2.6)), rnd(.4, .75), rnd(.012, .024), .12, HOT, 6); }   // 카메라 앞까지 날아오는 굵은 불똥
  }
  /* 천둥: 찢어지는 첫 소리(포성)와 낮게 끌리는 울림(폭발음을 느리게)을 겹침. 발소리(land)와 구별되게 */
  const thunder = (k, dur) => { kit.snd('shot.대구경', { file: 'hc_fire_1', rate: .85, vol: .5 * k, dur: .15 }); kit.snd('explode.large', { file: 'explosion_large_2', rate: .6, vol: .4 * k, dur }); };
  /* 보스 등장 동안 음악을 낮춤. 끝나면 finish가 되돌림 */
  const hush = v => { if (window.SND && SND.duck) SND.duck(v); };
  /* 번개 한 줄기: 하늘에서 기체 뒤쪽으로. 굵은 줄기 하나와 옆 가지 둘 */
  function strike(s, off) {
    const H = s.R.hk || 1, A = F.bolt.geometry.attributes.position, base = V(s.x, 0, s.z).addScaledVector(s.away, 9 * H).addScaledVector(s.right, off * H); let n = 0;
    const seg = (a, b, w) => { const r = s.right, q = [[a, -w], [a, w], [b, w], [a, -w], [b, w], [b, -w]]; for (const [p, k] of q) A.setXYZ(n++, p.x + r.x * k, p.y, p.z + r.z * k); };
    const path = (p, dy, N, w, dr) => { const pts = [p]; for (let i = 0; i < N; i++) { const q = pts[i].clone(); q.y -= dy / N; q.addScaledVector(s.right, rnd(-.55, .55) * H + dr); seg(pts[i], q, w * (1 - .5 * i / N)); pts.push(q); } return pts; };
    const top = 15 * H, m = path(base.clone().setY(top), top, 14, .07 * H, 0); path(m[4].clone(), top * .3, 6, .035 * H, .5 * H); path(m[7].clone(), top * .25, 6, .03 * H, -.5 * H); A.needsUpdate = true;
  }
  const flashAt = (t, q) => { const u = t - q; return u < 0 ? 0 : Math.max(u < .07 ? 1 : 0, u > .11 ? .85 * Math.exp(-(u - .11) * 5.5) : .25); };   // 번쩍 한 번, 바로 이어 길게 사그라듦
  const eyesAt = R => kit.partPoint ? kit.partPoint(R, 3) : R.mirror.position.clone().setY(3);

  const BOARDS = {
    slide: {
      move(s, t) {
        const C = CFG.slide, R = s.R, cat = s.legs === '캐터필러', quad = s.legs === '4족', land = cat ? 0 : quad ? .24 : C.land, stop = quad ? .72 : C.stop, L = (quad ? 2.6 : cat ? 7 : C.len) * s.room, u = (t - land) / (stop - land), x = u < 0 ? L + (land - t) * L * 2.6 : L * Math.pow(1 - cl(u), 2.3);
        s.v = u < 0 ? 0 : 2.3 * L / (stop - land) * Math.pow(1 - cl(u), 1.3); s.u = u; R.dx = -s.side * x; R.dropY = u < 0 ? (quad ? 5 : 3.6) * Math.pow((land - t) / land, .8) : 0; R.rolling = cat && t < .5; s.rise = sm((t - stop + .12) / (C.rise - stop)); R.eyeK = t < stop ? .25 : cl((t - stop) / .12);
        if (s.once('land', land)) { kit.snd('land', { vol: 1 }); kit.snd('hit.cover', { vol: .5 }); s.b.shake = .3; const p = R.mirror.position.clone().setY(0); p.x = s.x + R.dx; crown(p, quad ? 1.35 : 1, s.away); if (window.BLAST3) BLAST3.smash(p.clone().setY(.1), quad ? .6 : .4, .2); }
        if (s.once('stop', stop)) { kit.snd('asm.clamp', { vol: 1, rate: .85 }); kit.snd('asm.hiss', { vol: .6 }); }
      },
      fx(s, t, dt) {
        const C = CFG.slide, R = s.R, k = cl(s.v / 9), at = feet(R, s.dir); F.glow.forEach((g, i) => { const f = at[i]; g.visible = !!f && k > .03; if (f) { g.position.copy(f).setY(.16); const z = (.7 + 1.1 * k) * rnd(.85, 1.15); g.scale.set(z * 1.5, z, 1); g.material.opacity = .2 * Math.sqrt(k); } });
        F.mk.forEach((m, i) => { const f = at[i], q = s.x0 && s.x0[i]; if (s.u >= 0 && !s.x0) s.x0 = at.map(a => a.clone()); m.visible = !!(f && q); if (m.visible) { const l = Math.abs(f.x - q.x); m.position.set(f.x, .03, f.z); m.scale.set(s.side * Math.max(.01, l), 1, s.legs === '캐터필러' ? .34 : .2); m.material.uniforms.k.value = .15 + .85 * Math.max(k, 1 - cl((t - C.stop) / .5)) - .15 * cl((t - 1.2) / .4); } });
        if (s.u < 0 || k < .01) return; scrape(at, s.dir, s.v, C.sparks * Math.sqrt(k), dt);
        const mid = R.mirror.position; kit.light(V(mid.x + s.dir.x * .7, .35, mid.z + .5 * Math.sign(s.eye.z - s.z || 1)), 0xff7a2a, 11 * Math.sqrt(k), .07); if (window.BLAST3) for (const f of at) if (Math.random() < dt * 22) BLAST3.glow(f.clone().setY(.3), undefined, .35 * k, 1.1, .16);
        for (let i = num(C.spray * k * dt * 1.6); i-- > 0;) { const q = Math.random() < .5 ? 1 : -1, w = V(-s.dir.z * q, 0, s.dir.x * q), a = at[Math.floor(Math.random() * at.length)]; mist(a.clone().addScaledVector(s.away, .9).addScaledVector(s.dir, -rnd(.2, 1.2)).setY(rnd(.2, .7)), s.dir.clone().multiplyScalar(s.v * .25).addScaledVector(w, rnd(.6, 2.6)).setY(rnd(.8, 3.4)), rnd(1.1, 2.4), rnd(.55, 1.1), .36, Math.random() < .45 ? .8 : .12); }
        for (let i = num(260 * k * dt); i-- > 0;) { const a = at[Math.floor(Math.random() * at.length)], q = rnd(0, 6.28); line(a.clone().addScaledVector(s.away, .3), V(Math.cos(q) * rnd(.5, 3.4), rnd(1.5, 6), Math.sin(q) * rnd(.5, 3.4)).addScaledVector(s.dir, s.v * .2), rnd(.5, 1), rnd(.012, .03), .012, Math.random() < .5 ? GOLD : HOT, 9, .8); }   // 위로 흩어지는 불티
        for (let i = num(230 * k * dt); i-- > 0;) { const q = Math.random() < .5 ? 1 : -1, a = at[Math.floor(Math.random() * at.length)]; line(a.clone(), V(-s.dir.z * q * rnd(1, 5), rnd(1.4, 5), s.dir.x * q * rnd(1, 5)).addScaledVector(s.dir, s.v * rnd(0, .5)), rnd(.35, .7), rnd(.01, .02), .035, DROP, 12, .5); }
      },
      cam(s, t) {
        const C = CFG.slide, e = out(t / LEN, 2), rx = s.x + s.R.dx; const look = V(s.x + (rx - s.x) * (.78 - .2 * e), C.look * s.f + .3 * s.rise + s.R.dropY * .3, s.z), pos = s.eye.clone().sub(V(s.x, 0, s.z)).multiplyScalar(1 - .1 * e).add(V(s.x, 0, s.z)); pos.y = C.y + .25 * e;
        look.addScaledVector(s.right, .3 * s.wide * sm((t - .9) / .5)); return { pos, look }; },
      screen: (s, t) => ({ blur: .05 * cl(s.v / 9) + (s.u < 0 ? .03 : 0), dark: 0, tear: 0, dim: .85 - .6 * sm((t - 1) / .4) }),
      pose(s, R) {
        const k = 1 - s.rise, a = s.u < 0 ? .55 : 1, g = R.mirror, J = R.legJ, B = R.bd;
        if (J) { const h = (n, z) => { if (J[n]) J[n].o.rotation.z += z * k * a; }; h('hip_R', 1.22); h('knee_R', -1.3); h('ankle_R', .14); h('hip_L', -.72); h('knee_L', -.5); h('ankle_L', .9); g.rotation.z += s.side * .2 * k * a; ground(R, k); B.g.rotation.x += (.34 - .12 * a) * k; B.g.rotation.y += .5 * k; if (B.J && B.J.armL) { B.J.armL.rotation.x += .75 * k; B.J.armR.rotation.x += .35 * k; } }
        else if (R.quad) { R.quad.state.crouch = Math.max(R.quad.state.crouch, 1.6 * k * (s.u < 0 ? 0 : 1)); B.g.rotation.x += .2 * k; }
        else { const v = cl(s.v / 12); g.rotation.z -= s.side * .13 * v; g.rotation.y = .62 * k * Math.sin(cl(s.u) * 3.14 * .8 + .4); B.g.rotation.x += .1 * v; B.g.rotation.y -= g.rotation.y * .6; }
      } },

    prowl: {
      move(s, t) {
        const C = CFG.prowl, R = s.R; R.dropY = 0; const step = t < C.stomp ? sm(t / .5) * .5 + sm((t - .56) / (C.stomp - .56)) * .5 : 1; R.dx = -s.side * C.walk * s.room * (1 - step); R.rolling = t < C.stomp && s.legs === '캐터필러'; R.eyeK = t < C.eyes ? 0 : 1; s.k = cl((t - C.eyes) / .1);
        if (s.once('rise', 0)) kit.snd('ai.wake', { vol: .8 }); for (const [n, q] of [['s1', .5], ['s2', C.stomp]]) if (s.once(n, q)) { const last = n === 's2'; kit.snd(last ? 'land' : 'step.heavy', { vol: last ? 1 : .8 }); s.b.shake = last ? .34 : .14; const f = feet(R, s.dir); crown(f[last ? 0 : 1 % f.length], last ? .95 : .5, s.away); if (last && window.BLAST3) BLAST3.smash(f[0].clone().setY(.1), .35, .15); }
        if (s.once('eyes', C.eyes)) { kit.snd('ai.lock', { vol: .9 }); kit.snd('ult.start', { vol: .5 }); }
        if (s.once('flash', C.flash)) kit.light(V(s.x, 4.2, s.z).addScaledVector(s.away, 3), 0xbcd4ff, 45, .3);
      },
      fx(s, t, dt) {
        const C = CFG.prowl, R = s.R; F.glow.forEach(g => g.visible = false); F.mk.forEach(m => m.visible = false); eyes(s, t, C.eyes, 1);
        for (let i = num(34 * dt); i-- > 0;) mist(V(s.x, rnd(.2, 1.3), s.z).addScaledVector(s.away, rnd(.9, 2.6)).addScaledVector(s.right, rnd(-3.4, 3.4)), V(rnd(-.3, .3), rnd(.05, .3), rnd(-.3, .3)), rnd(1.6, 3), rnd(.8, 1.3), .4, 0);
        if (t > C.eyes) kit.light(eyesAt(R).addScaledVector(s.away, -.6), 0xff2a18, 5 + 3 * Math.sin(t * 30), .06); kit.light(V(s.x, 2.6, s.z).addScaledVector(s.away, 2.2), 0x6f9ad8, 9, .06);
      },
      cam(s, t) { const C = CFG.prowl, e = sm(t / LEN), look = V(s.x + s.R.dx * .5, C.look + .25 * e, s.z).addScaledVector(s.right, -.55 * s.wide), pos = s.eye.clone(); pos.y = C.y + .1 * e; pos.lerp(V(s.x, pos.y, s.z), .13 * e); return { pos, look }; },
      screen: (s, t) => { const C = CFG.prowl, f = t - C.flash; return { blur: .012 * cl(1 - Math.abs(f) * 6), dark: t < C.eyes ? .92 : f < 0 ? .85 : .85 * (1 - sm(f / .22)) + .12, tear: cl(1 - Math.abs(t - C.eyes - .05) / .11) }; },
      pose(s, R, t) {
        const C = CFG.prowl, k = 1 - sm((t - C.stomp) / .35), a = t < .5 ? Math.sin(cl(t / .5) * 3.14) : Math.sin(cl((t - .56) / (C.stomp - .56)) * 3.14), q = t < .5 ? 'L' : 'R', o = q === 'L' ? 'R' : 'L', J = R.legJ, B = R.bd, e = cl((t - C.eyes) / .12);
        if (J) { const h = (n, z) => { if (J[n]) J[n].o.rotation.z += z; }; h('hip_' + q, .7 * a); h('knee_' + q, -.75 * a); h('ankle_' + q, .1 * a); h('hip_' + o, -.28 * a); h('ankle_' + o, .26 * a); ground(R, 1); }
        else if (R.quad) R.quad.state.crouch = Math.max(R.quad.state.crouch, .9 * k); else R.mirror.rotation.z -= s.side * .05 * k * Math.sin(t * 9);
        const jerk = t > C.eyes && t < C.eyes + .22 ? Math.sin(t * 90) * .07 : 0; B.g.rotation.x += .5 * (1 - e) + .16 * e * k; B.g.rotation.y += jerk; if (B.J && B.J.armL) { B.J.armL.rotation.x += .3 * (1 - e); B.J.armR.rotation.x += .25 * (1 - e); }
      } },

    spot: {
      move(s, t) {
        const C = CFG.spot, R = s.R; R.dropY = 0; R.dx = 0; R.eyeK = t < C.eyes ? 0 : 1; s.k = out((t - C.eyes) / .16, 3);
        if (s.once('ping', 0)) kit.snd('ui.scan', { vol: 1 }); if (s.once('eyes', C.eyes)) { kit.snd('ai.lock', { vol: 1 }); kit.snd('ult.start', { vol: .45 }); s.b.shake = .16; crown(feet(R, s.dir)[0], .5, s.away); }
        if (s.once('flash', C.flash)) kit.light(V(s.x, 4.2, s.z).addScaledVector(s.away, 3), 0xbcd4ff, 45, .25);
      },
      fx(s, t, dt) {
        const C = CFG.spot, R = s.R, W = F.wave, U = W.material.uniforms, r = 5 + 26 * t; U.col.value.set(.25, 1.5, 1.35); F.glow.forEach(g => g.visible = false); F.mk.forEach(m => m.visible = false); eyes(s, t, C.eyes, 1.15);
        W.visible = t < 1; W.position.set(s.x, .05, s.z); U.o.value.set(s.x, 0, s.z).addScaledVector(s.dir, 12); U.r.value = r; U.k.value = cl(t / .06) * (1 - sm((t - .5) / .45));
        const f = r - 12; if (Math.abs(f) < 3.4) kit.light(V(s.x, 1.9, s.z).addScaledVector(s.dir, -f).addScaledVector(s.away, 1.1), 0x5fe0d0, 95 * (1 - Math.abs(f) / 3.4), .06);   // 물결이 몸을 지나가는 동안 청록 테두리 빛
        for (let i = num(40 * dt); i-- > 0;) mist(V(s.x, rnd(.2, 1.3), s.z).addScaledVector(s.away, rnd(.9, 2.6)).addScaledVector(s.right, rnd(-3.4, 3.4)), V(rnd(-.3, .3), rnd(.05, .3), rnd(-.3, .3)), rnd(1.6, 3), rnd(.7, 1.1), .4, 0);
        if (t > C.eyes) kit.light(eyesAt(R).addScaledVector(s.away, -.6), 0xff2a18, 6, .06); kit.light(V(s.x, 2.6, s.z).addScaledVector(s.away, 2.2), 0x6f9ad8, 9, .06);
      },
      cam(s, t) { const C = CFG.spot, e = out(t / LEN, 2), look = V(s.x, C.look + .15 * e, s.z).addScaledVector(s.right, -.55 * s.wide), pos = s.eye.clone(); pos.lerp(V(s.x, pos.y, s.z), .24 * e); return { pos, look }; },
      screen: (s, t) => { const C = CFG.spot, f = t - C.flash; return { blur: .04 * (1 - cl(t / .22)), dark: f < 0 ? .74 : .64 * (1 - sm(f / .2)) + .1, tear: cl(1 - Math.abs(t - C.eyes - .05) / .13) }; },
      pose(s, R) {   // 등을 살짝 돌리고 웅크려 있다가 홱 돌아봄
        const k = 1 - s.k, B = R.bd; B.g.rotation.y += -.95 * s.side * k; B.g.rotation.x += .32 * k; if (B.J && B.J.armL) { B.J.armL.rotation.x += .3 * k; B.J.armR.rotation.x += .25 * k; } if (R.legJ) ground(R, 1); else if (R.quad) R.quad.state.crouch = Math.max(R.quad.state.crouch, .9 * k);
      } },

    boss: {
      move(s, t) {
        const C = CFG.boss, R = s.R; R.dropY = 0; R.dx = -s.side * 1.1 * s.room * (1 - sm(t / C.stomp)); R.rolling = t < C.stomp; R.eyeK = t < C.eyes ? 0 : 1;
        if (s.once('rise', 0)) { kit.snd('yokai.growl', { vol: .9 }); kit.snd('overload.alarm', { vol: .3 }); } if (s.once('core', .3)) kit.snd('ai.core', { vol: .9 });
        if (s.once('eyes', C.eyes)) { kit.snd('yokai.roar', { vol: 1 }); kit.light(V(s.x, 6, s.z).addScaledVector(s.away, 4), 0xff5a40, 45, .35); }
        if (s.once('stomp', C.stomp)) { kit.snd('land', { vol: 1 }); kit.snd('explode.large', { vol: .5 }); s.b.shake = .6; for (const f of feet(R, s.dir)) crown(f, 1.25, s.away); if (window.BLAST3) BLAST3.smash(V(s.x, .1, s.z).addScaledVector(s.dir, 1.2), .9, .3); }
      },
      fx(s, t, dt) {
        const C = CFG.boss, R = s.R, H = R.hk || 1; F.glow.forEach(g => g.visible = false); F.mk.forEach(m => m.visible = false); eyes(s, t, C.eyes, 1.5);
        for (let i = num(44 * dt); i-- > 0;) mist(V(s.x, rnd(.2, 2.4), s.z).addScaledVector(s.away, rnd(1.6, 4)).addScaledVector(s.right, rnd(-5, 5)), V(rnd(-.3, .3), rnd(.1, .4), rnd(-.3, .3)), rnd(2.4, 4.4), rnd(.8, 1.4), .42, Math.random() < .3 ? .35 : 0);
        for (let i = num(70 * dt); i-- > 0;) line(V(s.x + rnd(-2, 2), rnd(.1, .6), s.z + rnd(-2, 2)), V(rnd(-.5, .5), rnd(1.6, 4.4), rnd(-.5, .5)), rnd(.5, 1), .02, .03, RED, -.5, .9);
        const core = kit.partPoint ? kit.partPoint(R, 0) : V(s.x, 2 * H, s.z); kit.light(core.addScaledVector(s.away, -1.1), 0xff2414, (t < .3 ? 0 : 10) * (.7 + .3 * Math.sin(t * 16)), .06); kit.light(V(s.x, 3.2 * H, s.z).addScaledVector(s.away, 2.6 * H), 0x7a9ade, 12, .06);
      },
      cam(s, t) { const C = CFG.boss, u = sm((t - .12) / (C.eyes - .12)), e = cl((t - C.eyes) / (LEN - C.eyes)), look = V(s.x + s.R.dx * .4, .5 + 2.3 * u - .85 * out(e, 3), s.z).addScaledVector(s.right, -.4 * s.wide), pos = s.eye.clone().sub(V(s.x, 0, s.z)).multiplyScalar(.5 + .22 * u + .22 * out(e, 3)).add(V(s.x, 0, s.z)); pos.y = C.y + .16 * u; return { pos, look }; },
      screen: (s, t) => { const C = CFG.boss, f = t - C.eyes; return { blur: .02 * cl(1 - Math.abs(t - C.stomp) * 6), dark: f < 0 ? .72 : .72 * (1 - sm(f / .25)) + .15, tear: cl(1 - Math.abs(f - .05) / .14) * 1.3 }; },
      pose(s, R, t) { const C = CFG.boss, k = t < C.eyes ? 1 : 1 - out((t - C.eyes) / .2, 3), B = R.bd; B.g.rotation.x += .3 * k - .16 * cl(1 - Math.abs(t - C.eyes - .22) * 5); if (B.J && B.J.armL) { B.J.armL.rotation.x += .25 * k; B.J.armR.rotation.x += .25 * k; } if (R.legJ) ground(R, 1); }
    } };
  BOARDS.titan = { LEN: 3,
    move(s, t) {
      const C = CFG.titan, R = s.R, [a, b] = C.steps, H = R.hk || 1, go = sm((t - a + .2) / .24) * .5 + sm((t - b + .24) / .28) * .5; R.dropY = 0; R.dx = -s.side * 1.9 * s.room * (1 - go); R.rolling = t < b; R.eyeK = t < C.eyes ? 0 : 1;
      if (s.once('rise', 0)) { hush(.25); kit.snd('yokai.growl', { vol: 1 }); }
      C.steps.forEach((q, i) => { if (s.once('s' + i, q)) { kit.snd('land', { vol: .65 + .25 * i, rate: .8, offset: .06 }); kit.snd('explode.large', { file: 'explosion_large_4', rate: .75, vol: .2 + .12 * i, dur: .3 }); s.b.shake = .34 + .16 * i; const f = feet(R, s.dir); f.forEach((p, k) => (k + i) % 2 || crown(p, 1.1 + .25 * i, s.away)); if (window.BLAST3) BLAST3.smash(f[0].clone().setY(.1), .6, .22); } });
      if (s.once('b1', C.bolt)) { strike(s, s.wide < 1 ? -1.3 : -1.9); thunder(1, .12); s.b.shake = .2; for (let i = num(26); i-- > 0;) mist(V(s.x, rnd(.4, 3) * H, s.z).addScaledVector(s.away, rnd(2, 4) * H).addScaledVector(s.right, rnd(-4, 4) * H), V(rnd(-.4, .4), rnd(.1, .5), rnd(-.4, .4)), rnd(3.4, 6), rnd(1, 1.6), .5, 0); }
      if (s.once('core', C.eyes - .3)) kit.snd('ai.core', { vol: 1 }); if (s.once('eyes', C.eyes)) { kit.snd('ai.lock', { vol: 1 }); kit.snd('ult.start', { vol: .16, dur: .3 }); }
      if (s.once('roar', C.roar)) { if (window.SND && SND.fade) SND.fade('yokai.growl', .06); kit.snd('yokai.roar', { vol: 2.2, file: 'yokai_roar_3' }); kit.snd('land', { vol: 1, rate: .8, offset: .06 }); thunder(1, .5); strike(s, 2.3); s.b.shake = .75; for (const p of feet(R, s.dir)) crown(p, 1.5, s.away); if (window.BLAST3) BLAST3.smash(V(s.x, .1, s.z).addScaledVector(s.dir, 1.2), 1, .3);
        F.P.forEach(o => { const d = V(o.p.x - s.x, 0, o.p.z - s.z).normalize(); o.v.addScaledVector(d, 9); });   // 포효에 물안개가 밖으로 밀려남
        for (let i = num(260); i-- > 0;) { const q = rnd(0, 6.28), v = rnd(4, 13); line(V(s.x + Math.cos(q) * 1.2 * H, rnd(.1, .7), s.z + Math.sin(q) * 1.2 * H), V(Math.cos(q) * v, rnd(1, 6), Math.sin(q) * v), rnd(.5, 1.1), rnd(.012, .026), .06, Math.random() < .6 ? RED : HOT, 7); } }
    },
    fx(s, t, dt) {
      const C = CFG.titan, R = s.R, H = R.hk || 1, W = F.wave, U = W.material.uniforms, f1 = flashAt(t, C.bolt), f2 = flashAt(t, C.roar) * .8, f = Math.max(f1, f2), q = t - C.roar; F.glow.forEach(g => g.visible = false); F.mk.forEach(m => m.visible = false); eyes(s, t, C.eyes, 1.6);
      F.halo.visible = f > .02; F.halo.position.set(s.x, 2.3 * H, s.z).addScaledVector(s.away, 2.4 * H); F.halo.scale.set(11 * H, 9 * H, 1); F.halo.material.opacity = .85 * f; F.bolt.visible = f > .3; F.bolt.material.opacity = f;
      W.visible = q > 0 && q < .8; if (W.visible) { W.position.set(s.x, .05, s.z); U.col.value.set(2.2, .22, .12); U.o.value.set(s.x, 0, s.z); U.r.value = 1 + 24 * q; U.k.value = 1 - sm(q / .8); }
      for (let i = num((t < C.eyes ? 50 : 26) * dt); i-- > 0;) mist(V(s.x, rnd(.2, 2.6), s.z).addScaledVector(s.away, rnd(1.6, 4.4)).addScaledVector(s.right, rnd(-5, 5)), V(rnd(-.3, .3), rnd(.1, .4), rnd(-.3, .3)), rnd(2.4, 4.6), rnd(.8, 1.4), .42, t > C.eyes && Math.random() < .3 ? .35 : 0);
      if (t > C.eyes - .3) for (let i = num(110 * dt); i-- > 0;) line(V(s.x + rnd(-2.4, 2.4), rnd(.1, .8), s.z + rnd(-2.4, 2.4)), V(rnd(-.5, .5), rnd(1.6, 4.8), rnd(-.5, .5)), rnd(.5, 1.1), .02, .03, RED, -.5, .9);
      if (f > .05) kit.light(V(s.x, 4.4 * H, s.z).addScaledVector(s.away, 2.8 * H), 0xc4d6ff, 70 * f, .06); kit.light(V(s.x, 3.2 * H, s.z).addScaledVector(s.away, 2.6 * H), 0x7a9ade, 11, .06);
      if (t > C.eyes - .3) { const core = kit.partPoint ? kit.partPoint(R, 0) : V(s.x, 2 * H, s.z); kit.light(core.addScaledVector(s.away, -1.1), 0xff2414, (q > 0 ? 17 : 9) * (.75 + .25 * Math.sin(t * 16)), .06); }
    },
    cam(s, t) {   // 발끝(땅에 붙은 카메라) → 번개에 맞춰 멀리서 올려다봄 → 눈이 켜지면 다가가다 포효에 밀려남
      const C = CFG.titan, far = t >= C.bolt - .06, e = cl((t - C.bolt) / (C.roar - C.bolt)), q = cl((t - C.roar) / (3 - C.roar)), m = far ? .9 - .22 * sm(e) + .11 * out(q, 4) : .38 - .04 * t, y = far ? 1.75 + .35 * sm(e) - .3 * out(q, 3) : .55 + .12 * t;
      const look = V(s.x + (far ? 0 : s.R.dx * .8), y, s.z).addScaledVector(s.right, (far ? -.42 : .1) * s.wide), pos = s.eye.clone().sub(V(s.x, 0, s.z)).multiplyScalar(m).add(V(s.x, 0, s.z)); pos.y = far ? .26 + .1 * e : .2; return { pos, look }; },
    screen(s, t) { const C = CFG.titan, f = Math.max(flashAt(t, C.bolt), flashAt(t, C.roar)), q = t - C.roar; return { blur: .035 * cl(1 - Math.abs(q - .04) * 5), dark: (q < 0 ? .8 : .8 - .66 * sm(q / .35)) * (1 - .8 * f), tear: cl(1 - Math.abs(t - C.eyes - .05) / .14) * 1.2 + cl(1 - Math.abs(q - .06) / .12) * .7 }; },
    pose(s, R, t) {
      const C = CFG.titan, B = R.bd, k = t < C.eyes ? 1 : 1 - out((t - C.eyes) / .22, 3), q = t - C.roar, open = q < -.14 ? 0 : q < 0 ? -(q + .14) / .14 * .5 : out(q / .16, 3) * (1 - .55 * sm((q - .35) / .5)), sh = q > 0 && q < .5 ? Math.sin(t * 75) * .02 * (1 - q * 2) : 0;   // 고개 숙임 → 눈 → 움츠렸다가 팔을 벌리며 포효
      B.g.rotation.x += .34 * k - .2 * open + sh; if (B.J && B.J.armL) { B.J.armL.rotation.x += .28 * k - .3 * open; B.J.armR.rotation.x += .28 * k - .3 * open; B.J.armL.rotation.z += .3 * open; B.J.armR.rotation.z -= .3 * open; } if (R.legJ) ground(R, 1); }
  };
  /* 가장 낮은 발목이 땅에 닿게 몸 전체를 내림(자세를 바꿔도 발이 뜨거나 묻히지 않음) */
  function ground(R, k) {
    const J = R.legJ, g = R.mirror; if (!J || !J.ankle_L || !J.ankle_R) return; g.updateMatrixWorld(true); const v = V(0, 0, 0), y = Math.min(...['ankle_L', 'ankle_R'].map(n => J[n].o.getWorldPosition(v).y)) - g.position.y; if (R.ankY == null) return; g.position.y -= (y - R.ankY) * k;
  }
  function eyes(s, t, t0, k) {
    const on = t >= t0, u = cl((t - t0) / .55), p = on ? eyesAt(s.R) : null; F.eye.forEach((e, i) => { e.visible = on; if (!on) return; e.position.copy(p).addScaledVector(V().subVectors(s.b.cam.position, p).normalize(), .5); const f = i ? 1 - out(u, 2) * .8 : 1 - u * .45; e.scale.set((i ? 7 : 1.5) * f * k, (i ? .16 : 1.1) * f * k, 1); e.material.opacity = i ? .95 * f : .8 * f; });
  }

  /* 막히지 않는 카메라 자리: 기체 앞쪽 후보 각도를 차례로 재서 건물·엄폐물에 안 걸리는 첫 자리. 길 한쪽이 막히면 반대쪽 도로변으로 넘어감 */
  function place(s, D, y, look) {
    let best = null, bs = -1; for (const m of CFG.near) { if (bs >= 7) break; for (const a0 of s.c.az || CFG[s.board].az || CFG.az) { const a = a0 * Math.PI / 180, d = V(s.side * Math.cos(a), 0, Math.sin(a)), pos = V(s.x, y, s.z).addScaledVector(d, D * m * s.K); let v = 0;
      for (const [q, h, w] of [[0, look, 3], [0, .7, 2], [0, 2.9, 2], [-s.side * 2.4 * s.room, 1.4, 1]]) { const L = V(s.x + q, h, s.z), g = kit.guard ? kit.guard({ pos: pos.clone(), look: L }).pos : pos; v += w * (g.distanceTo(pos) < .12 ? 1 : .5 * g.distanceTo(L) / pos.distanceTo(L)); }
      if (v > bs + .05) { bs = v; best = pos; s.az = a0; } if (v > 7.9) break; } } s.eye = best; s.score = +bs.toFixed(2);
    const hk = s.R.hk || 1, ray = new T.Ray(best.clone()), hp = V(0, 0, 0), blocks = b => [-1, 1].some(q => { const t = V(s.x, .4, s.z + q * .8 * hk), l = t.distanceTo(best); ray.direction.subVectors(t, best).normalize(); return ray.intersectBox(b, hp) && hp.distanceTo(best) < l; });   // 발을 가리는 엄폐물도
    s.hid = []; const cs = kit.covers ? kit.covers() : [], bx = new T.Box3(); for (const g of cs) if (g.visible && !bx.setFromObject(g).isEmpty() && (bx.distanceToPoint(best) < 3 && bx.distanceToPoint(V(s.x, .5, s.z)) > 1.6 || blocks(bx))) { g.visible = false; s.hid.push(g); }   // 카메라 코앞에서 화면 구석을 막는 엄폐물은 이 장면 동안만 뺌
    s.away = V(s.x - best.x, 0, s.z - best.z).normalize(); s.right = V(-s.away.z, 0, s.away.x);
  }
  const wide = b => { if (b.cam.fov !== CFG.fov) { b.cam.fov = CFG.fov; b.cam.updateProjectionMatrix(); } };   // 자리를 고르기 전에도 부름: 옆이 막혔는지를 실제로 보일 넓은 화각으로 재야 함
  /* 미끄러져 들어올 길에 건물이 있으면 그만큼 짧게 */
  function room(s) { const bx = kit.boxes ? kit.boxes() : [], p = V(0, 1, 0); for (const k of [1, .75, .5, .3]) { let ok = true; for (let i = 1; i <= 6 && ok; i++) { p.set(s.x - s.side * 6 * k * i / 6, 1.2, s.z); ok = !bx.some(b => b.max.y > 1.5 && b.containsPoint(p)); } if (ok) return k; } return .2; }
  /* 착지 장면은 화면 위쪽이 약 3.5m에서 끝남 → 그보다 큰 기체(등에 세운 무기까지)는 키만큼 물러나고 시선도 올림. 하체 비율이 바뀌어도 저절로 맞음 */
  function tall(R) { const p = V(0, 0, 0), bx = new T.Box3(); let top = 0; R.mirror.updateMatrixWorld(true); p.setFromMatrixPosition(R.mirror.matrixWorld); R.mirror.traverseVisible(o => { if (!o.isMesh || !o.geometry || o.userData.xray) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); top = Math.max(top, bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).max.y - p.y); }); R.topY = top; return Math.max(1, Math.min(1.5, top / 3.4)); }
  const choose = (w, R) => BOARDS[FORCE] ? FORCE : w === 'A' ? 'slide' : (R.hk || 1) > 1.4 ? 'titan' : window.SPOT3 && SPOT3.on ? 'spot' : 'prowl';

  const css = `#entry3{position:absolute;left:0;bottom:13%;z-index:7;pointer-events:none;padding:16px 90px 16px 44px;font-family:'IBM Plex Sans KR',sans-serif;color:#eef6fc;background:linear-gradient(90deg,rgba(6,10,16,.86),rgba(6,10,16,.5) 55%,transparent);animation:entryIn .22s ease-out both}
#entry3::before{content:'';position:absolute;left:28px;top:18px;bottom:18px;width:3px;background:var(--c)}#entry3 i{display:block;font:600 15px 'IBM Plex Sans KR',sans-serif;color:var(--c)}#entry3 b{display:block;margin:2px 0 4px;font:400 46px/1.1 'Orbit','IBM Plex Sans KR',sans-serif}#entry3 span{display:block;font-size:15px;color:#b9cad8}
#entry3.king b{font-size:84px}#entry3.king i{font-size:18px}#entry3.king{animation-duration:.12s}
#entry3.entryOut{opacity:0;transition:opacity .16s}@keyframes entryIn{from{opacity:0;transform:translateX(-14px)}}
@media (max-width:760px){#entry3{bottom:17%;padding:12px 40px 12px 30px}#entry3::before{left:16px}#entry3 b{font-size:32px}#entry3.king b{font-size:52px}#entry3.king i{font-size:14px}#entry3 i,#entry3 span{font-size:13px}}`;
  function label(s) {
    if (txt) return; const M = s.b.M, r = s.w === 'A' ? M.my[M.ia] : M.en[M.ib], el = document.getElementById('b3d'); if (!r || !el) return; if (!label.css) { label.css = 1; document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })); }
    txt = document.createElement('div'); txt.id = 'entry3'; if (s.board === 'titan') txt.className = 'king'; txt.style.setProperty('--c', s.w === 'A' ? '#7fe8ff' : '#ff5a4a'); const add = (t, x) => { const e = document.createElement(t); e.textContent = x; txt.appendChild(e); };
    const guns = kit.guns ? kit.guns(s.w) : ''; add('i', s.w === 'A' ? '출격' : /boss|titan/.test(s.board) ? '점령군 지휘 기체 접근' : s.board === 'spot' ? '상대 식별' : '점령군 기체 접근'); add('b', r.name); add('span', [guns, s.legs].filter(Boolean).join(' · ')); el.appendChild(txt);
  }
  function unlabel() { if (!txt) return; const t = txt; txt = null; t.classList.add('entryOut'); setTimeout(() => t.remove(), 180); }
  const xray = (R, on) => { for (const m of R.xrs || (R.xrs = (() => { const q = new Set(); R.mirror.traverse(o => o.userData.xray && q.add(o.material)); return q; })())) m.visible = on; };   // 가림 빗금 재질
  function finish(b) { unlabel(); if (!st) return; if (st.R.teamRing) st.R.teamRing.visible = true; xray(st.R, true); for (const g of st.hid) g.visible = true; if (st.board === 'titan') hush(1); if (F) { for (const o of [...F.glow, ...F.eye, ...F.mk, F.wave, F.halo, F.bolt]) o.visible = false; if (F.pass) F.pass.enabled = false; } if (st.css) { const cv = document.getElementById('b3cv'); if (cv) cv.style.filter = ''; } st = null; }

  window.ENTRY3 = {
    prep: b => { ready(b); },   // 출격 전 준비: 등장 첫 장에서 재질을 새로 만들지 않게
    CFG, BOARDS,
    bind(k) { kit = k; },
    /* cineTick3의 entry 차례. c 장면, dt 흐른 시간, o:{b,R,x,z,side,K,once} → 카메라 자리 */
    play(c, dt, o) {
      const { b, R } = o; ready(b); if (!st || st.c !== c) {
        finish(b); const w = c.w, s = st = { c, b, R, w, x: o.x, z: o.z, side: o.side, legs: R.quad ? '4족' : R.spec.legsKo || R.spec.legs, K: b.cam.aspect < 1 ? 1.75 : 1, wide: b.cam.aspect < 1 ? .1 : 1, dir: V(o.side, 0, 0), v: 0, u: -1, rise: 0 }; b.fov0 = b.fov0 || b.cam.fov;
        c.board = s.board = BOARDS[c.board] ? c.board : choose(w, R); s.B = BOARDS[s.board]; if (s.B.LEN && !c.len) c.dur = s.B.LEN; s.room = room(s); const C = CFG[s.board]; wide(b); s.f = s.board === 'slide' ? tall(R) : 1; place(s, C.dist * s.f, C.y, (C.look || 1.7) * s.f);
        const J = R.legJ; if (J && J.ankle_L) { R.mirror.updateMatrixWorld(true); R.ankY = R.ankY ?? Math.min(...['ankle_L', 'ankle_R'].map(n => J[n].o.getWorldPosition(V(0, 0, 0)).y)) - R.mirror.position.y; }
      }
      xray(R, false); if (R.teamRing) R.teamRing.visible = false;   // 발밑 편 고리와 가림 빗금은 등장이 끝난 뒤에
      const s = st, k = (s.B.LEN || LEN) / Math.max(.4, c.dur), t = c.t * k; s.t = t; s.once = (n, q) => t >= q && !c.fired['e' + n] ? c.fired['e' + n] = 1 : 0; wide(b);
      s.B.move(s, t); if (t > (CFG[s.board].label || .3)) label(s); if (s.once('bark', CFG[s.board].bark || .75)) kit.bark(c.w, c.sit, true); if (c.dur - c.t < .1) unlabel(); s.dt = dt; return s.B.cam(s, t);
    },
    /* move-fx.js가 연출 중에 부름: 정해진 자세 위에 콘티 자세를 얹고, 얹은 자리에서 불똥·물보라를 냄 */
    pose(R) { const s = st; if (!s || s.R !== R || !s.b.cine || s.b.cine !== s.c) return; s.B.pose(s, R, s.t); R.mirror.updateMatrixWorld(true); if (s.dt > 0) { s.B.fx(s, s.t, Math.min(.05, s.dt)); s.dt = 0; } },
    /* 매 화면: 남은 불똥·물보라, 화면 효과, 장면이 끝난 뒤 정리 */
    tick(b, dt) {
      if (window.SPOT3) SPOT3.tick(b, dt); if (!F || F.b !== b) return; if (F.L.length || F.P.length || F.ln.count || F.fog.count) draw(dt); const c = b.cine;
      if (st && (c !== st.c || b.result)) {
        if (st.board === 'spot' && !c && window.S2 && window.CAM2) { const d = V(0, 0, 0); b.cam.getWorldDirection(d); CAM2.from({ pos: b.cam.position.clone(), look: b.cam.position.clone().addScaledVector(d, 7), fov: b.cam.fov, to: b.fov0, T: CFG.back * .7 }); finish(b); return; }   // 전투 도중의 포착 컷: 끝난 자리에서 바로 전투 카메라로 물러남
        finish(b);
      } if (st) screen(b, st.R, st.B.screen(st, st.t || 0));
      if (b.fov0 && b.cam.fov !== b.fov0 && !(c && /^(entry|round)$/.test(c.k))) { b.cam.fov = b.fov0; b.cam.updateProjectionMatrix(); }
    },
    /* ROUND 차례의 카메라: 등장이 끝난 자리에서 전투 카메라까지 한 번에 물러남. std = 가야 할 자리(1탄). 2탄은 follow-cam.js가 이어 받음 */
    back(c, b, std) {
      if (!c.from) { const p = b.cam.position.clone(), d = V(0, 0, 0); b.cam.getWorldDirection(d); c.from = { pos: p, look: p.clone().addScaledVector(d, 7), fov: b.cam.fov }; if (window.S2 && window.CAM2) { CAM2.from({ ...c.from, to: b.fov0 || b.cam.fov, T: Math.min(CFG.back, c.dur * .85) }); } }
      if (window.S2 && window.CAM2) return null; const e = sm(c.t / Math.min(CFG.back, c.dur * .85)), f = c.from; b.cam.fov = f.fov + ((b.fov0 || f.fov) - f.fov) * e; b.cam.updateProjectionMatrix(); return { pos: f.pos.clone().lerp(std.pos, e), look: f.look.clone().lerp(std.look, e) };
    },
    state() { return st && { board: st.board, t: +(st.t || 0).toFixed(2), az: st.az, score: st.score, room: st.room, sparks: F.L.length, mist: F.P.length, pass: !!(F.pass && F.pass.enabled) }; }
  };
})();
