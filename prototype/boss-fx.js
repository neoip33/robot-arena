/* 큰 보스전의 화면: 바닥에 그리는 공격 예고, 어둠, 포효, 무릎 꿇고 쓰러지는 마지막 장면 — 2026-12-25, docs/BOSS-NIGHT.md
   읽는 것: battle-sim.js 의 titan 이벤트(boss-ai.js 가 냄). 승패 계산은 건드리지 않는다.
   예고 모양 = 실제로 맞는 자리. 띠(돌진·관통 포격)와 원(미사일 비·발 구르기)은 채워지다가 다 차면 터진다. 방향이 굳으면 테두리가 희게 번쩍인다.
   assembly-3d.html 이 부르는 곳: tick(b,dt) 매 화면 · pose(R,B,w,dt) 자세를 잡은 뒤 · fall(c,R,W,K,boxes) 마지막 장면의 카메라 */
(function () {
  const T = window.THREE; if (!T) return;
  const CFG = {
    red: 0xff3a22, white: 0xfff2e0, op: { fill: .34, edge: .95 },
    dark: { k: .72, in: .5, out: .9, tell: .3 },                       // 어둠 진하기, 어두워지고 밝아지는 시간(초), 큰 예고 동안 살짝 어두워짐
    lean: { open: .3, charge: .2, tell: -.12, roar: -.16 },                     // 앞으로 숙임·뒤로 젖힘(라디안)
    fall: { dur: 8.4, knee: 2.3, drop: 4.1, land: 4.85, text: 6.2 },   // 마지막 장면(초): 안에서 터짐 → 무릎이 꺾임 → 앞으로 넘어감 → 땅에 닿음 → 글자
    say: { charge: ['돌진', '붉은 띠 밖으로 피하세요'], pierce: ['관통 포격', '건물 뒤도 뚫립니다. 붉은 띠 밖으로'], rain: ['미사일 비', '원과 원 사이로 피하세요'], stomp: ['발 구르기', '원 밖으로 물러나세요'], dark: ['불이 꺼집니다', '붉은 눈을 찾으세요'] },
  };
  const V = (x, y, z) => new T.Vector3(x, y, z), cl = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); }, rnd = (a, b) => a + Math.random() * (b - a);
  const snd = (k, o) => window.SND && SND.play && SND.play(k, o), kick = (d, a) => window.FEEL3 && FEEL3.kick && FEEL3.kick(d, a), other = w => w === 'A' ? 'B' : 'A';
  let F = null, S0 = null, ev = 0, seen = {};
  const SC = () => .41, w3 = (x, y) => { const C = window.BattleSim.C; return V((x - C.arena / 2) * SC(), 0, (y - C.depth / 2) * SC()); };

  /* 바닥 예고 하나 = 판 한 장. 모양은 셰이더가 그림(uK 0 띠, 1 원). uF 채움 0~1, uL 굳음, uO 진하기 */
  const VS = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FS = `varying vec2 u;uniform float uK,uF,uL,uO,uT,uLen;uniform vec3 uA,uB;
void main(){float e,f,p;if(uK>1.5){vec2 q=u-.5;float r=length(q)*2.,g=abs(atan(q.x,q.y))/uLen;if(r>1.||g>1.)discard;e=smoothstep(.94,.97,r)+smoothstep(.93,.97,g)+smoothstep(.03,.0,abs(r-uF))*.8;f=step(r,uF);p=smoothstep(.6,.5,abs(fract(r*5.-uT*1.4)-.5)*2.)*.35;}
else if(uK<.5){float x=abs(u.x-.5)*2.,y=u.y*uLen;e=smoothstep(.93,.965,x)+smoothstep(.985,1.,u.y)*.7;f=step(u.y,uF);p=smoothstep(.62,.55,abs(fract(y*.42-uT*1.6-x*.55)-.5)*2.)*.55;p*=smoothstep(1.,.6,x);e+=smoothstep(.02,.0,abs(u.y-uF))*step(x,.95);if(x>1.)discard;}
else{float r=length(u-.5)*2.;if(r>1.)discard;e=smoothstep(.93,.96,r)+smoothstep(.03,.0,abs(r-uF))*.8;f=step(r,uF);p=smoothstep(.985,1.,sin(atan(u.y-.5,u.x-.5)*8.+uT*2.)*.5+.5)*smoothstep(.55,.95,r);}
 e=min(e,1.);float a=(e*.95+f*.36+p*.4+.1)*uO;gl_FragColor=vec4(mix(uA,uB,max(uL,e*uF*.35))*(1.+e*.6+uL*.5),a);}`;
  function mark(k) { const L = window.FEEL3 && FEEL3.L3 || 5; let m = F.pool.find(o => !o.visible); if (!m) { m = new T.Mesh(F.geo, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uK: { value: 0 }, uF: { value: 0 }, uL: { value: 0 }, uO: { value: 0 }, uT: { value: 0 }, uLen: { value: 1 }, uA: { value: new T.Color(CFG.red) }, uB: { value: new T.Color(CFG.white) } } })); m.layers.set(L); m.renderOrder = 41; m.frustumCulled = false; F.b.scene.add(m); F.pool.push(m); } m.visible = true; const U = m.material.uniforms; U.uK.value = k; U.uF.value = 0; U.uL.value = 0; U.uO.value = 0; return m; }
  function setup(b) {
    if (F) F.vig && F.vig.remove(); const L = window.FEEL3 && FEEL3.L3 || 5, geo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    F = { b, geo, pool: [], act: null, marks: [], waves: [], beam: null, dark: 0, want: 0, t: 0, fall: null, dust: 0, step: 0 };
    // 어둠: 화면 전체를 덮는 판. 예고와 붉은 눈은 이 판보다 나중에 그려 그대로 밝음
    F.veil = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, r: { value: 1.7 } }, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform float k,r;void main(){float d=length(u*vec2(1.,.8));gl_FragColor=vec4(.004,.006,.014,k*mix(.86,1.,smoothstep(.2,1.2,d)));}' }));
    F.veil.layers.set(L); F.veil.renderOrder = 40; F.veil.frustumCulled = false; F.veil.visible = false; b.scene.add(F.veil);
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.22, 'rgba(255,90,60,.8)'); q.addColorStop(1, 'rgba(255,20,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const tex = new T.CanvasTexture(c);
    F.eye = [0, 1].map(() => { const o = new T.Sprite(new T.SpriteMaterial({ map: tex, color: 0xff4a30, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false })); o.layers.set(L); o.renderOrder = 43; o.visible = false; b.scene.add(o); return o; });
    F.core = new T.Sprite(new T.SpriteMaterial({ map: tex, color: 0xffa040, blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false })); F.core.layers.set(L); F.core.renderOrder = 41; F.core.visible = false; b.scene.add(F.core);
    F.ray = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 14, 1, true).rotateX(Math.PI / 2).translate(0, 0, .5), new T.MeshBasicMaterial({ color: 0xffb090, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide })); F.ray.layers.set(L); F.ray.renderOrder = 42; F.ray.visible = false; F.ray.frustumCulled = false; b.scene.add(F.ray);
    F.halo = F.ray.clone(); F.halo.material = F.ray.material.clone(); F.halo.material.color.set(0xff3010); b.scene.add(F.halo);
  }
  const free = m => { m.visible = false; }, clearAct = () => { if (!F) return; F.marks.forEach(o => { o.out = o.out || .001; }); F.act = null; };
  const lane = (m, x, y, dx, dy, len, w) => { const p = w3(x + dx * len / 2, y + dy * len / 2); m.position.set(p.x, .07, p.z); m.rotation.set(0, Math.atan2(dx, dy), 0); m.scale.set(w * 2 * SC(), 1, -len * SC()); m.material.uniforms.uLen.value = len * SC(); };
  const wave = (p, r, dur, op = 1) => { const m = mark(1); m.position.set(p.x, .09, p.z); m.rotation.set(0, 0, 0); F.waves.push({ m, r: r * SC(), t: 0, dur, op }); };
  const dust = (p, n, s) => { if (window.BOOM3) BOOM3.dust(p.clone().setY(.2), V(0, 0, 0), n, s); }, boom = (p, r) => window.BLAST3 && BLAST3.boom(p, r);
  const tallOr = B => B.b.tall || B.b.boss;   // boss = 정식판 보스(boss-kits.js)
  function tellText(k) { const x = CFG.say[k]; if (!x || !window.RING3 || (seen[k] = (seen[k] || 0) + 1) > 2) return; RING3.say(x[0], x[1], ' brk'); }   // 같은 공격의 글자는 두 번까지만. 그 뒤로는 바닥 예고만으로 읽음

  function read(b) { const S = b.S; if (S !== S0) { S0 = S; ev = 0; F.waves.forEach(o => free(o.m)); F.marks.forEach(o => free(o.m)); F.marks = []; F.waves = []; F.act = null; F.want = 0; F.open = null; }
    for (; ev < S.events.length; ev++) { const e = S.events[ev]; if (e.type !== 'titan') continue; const R = b.R[e.who], P = R && R.mirror.position, big = { all: true };
      if (e.st === 'tell') { clearAct(); const A = F.act = { k: e.k, id: e.id, who: e.who, t0: e.t, dur: e.dur, lock: 0, e };
        if (e.dx != null) { const m = mark(0); lane(m, e.x, e.y, e.dx, e.dy, e.k === 'pierce' ? 90 : e.len, e.k === 'charge' ? e.w + 1.4 : e.w); F.marks.push({ m, A, at: e.t + e.dur }); }
        else if (e.pts) for (const q of e.pts) { const m = mark(1), p = w3(q[0], q[1]); m.position.set(p.x, .07, p.z); m.rotation.set(0, 0, 0); m.scale.set(e.r * 2 * SC(), 1, e.r * 2 * SC()); F.marks.push({ m, A, at: e.t + q[2] }); }
        else if (e.r) { const m = mark(1), p = w3(e.x, e.y); m.position.set(p.x, .07, p.z); m.rotation.set(0, 0, 0); m.scale.set(e.r * 2 * SC(), 1, e.r * 2 * SC()); F.marks.push({ m, A, at: e.t + e.dur }); }
        tellText(e.k); if (e.k === 'charge') { snd('yokai.growl', big); snd('hydraulic', big); } else if (e.k === 'pierce') snd('ult.charge', big); else if (e.k === 'rain') { snd('ult.riser', big); snd('shot.미사일', big); snd('shot.미사일', { all: true, delay: 3 }); if (P && window.BLAST3) BLAST3.glow(P, [1, .4, .1], 1.2, 3, .6); } else if (e.k === 'stomp') snd('hydraulic', { all: true, vol: 1.3, rate: .6 }); }
      else if (e.st === 'lock') { if (F.act && F.act.id === e.id) { F.act.lock = 1; F.act.e.dx = e.dx; F.act.e.dy = e.dy; } snd('ai.lock', big); }
      else if (e.st === 'break') { clearAct(); if (window.RING3) RING3.say('공격을 끊었습니다', '어둑시니가 잠시 움직이지 못합니다', ''); snd('broken', big); kick(.3, .2); if (R) { const p = AIM3.partAt(R, 0); if (p) boom(p, .9); } }
      else if (e.st === 'pier') { clearAct(); if (window.RING3) RING3.say('기둥에 부딪쳤습니다', '지금이 때릴 기회입니다', ''); const p = w3(e.x, e.y); snd('explode.large', big); snd('coverBroken', big); kick(.5, .5); dust(p, 26, 1.6); window.BOOM3 && BOOM3.chunks(p.setY(2.5), 16, .12); wave(P, 12, .5); }
      else if (e.st === 'phase') { clearAct(); F.act = { k: 'roar', id: e.id, who: e.who, t0: e.t, dur: e.dur, ph: e.ph }; snd('yokai.roar', big); snd('ult.shockwave', { all: true, delay: .4 }); F.roar = 1.6; F.rn = 0; }
      else if (e.k === 'dark' && e.st === 'go') { clearAct(); F.act = { k: 'dark', id: e.id, who: e.who, t0: e.t, dur: e.dur }; F.want = 1; tellText('dark'); snd('ult.freeze', big); snd('yokai.growl', { all: true, delay: .8 }); }
      else if (e.k === 'dark' && e.st === 'end') { F.want = 0; F.hold = .9; }
      else if (e.st === 'go') { if (e.k === 'charge') { snd('yokai.roar', { all: true, vol: .7, rate: 1.15 }); snd('step.heavy', big); kick(.5, .3); if (F.act) F.act.run = 1; } else if (e.k === 'stomp') { clearAct(); snd('explode.large', big); snd('land', big); kick(.55, .55); wave(P, 11.5, .55); wave(P, 8, .4, .7); dust(P, 30, 1.7); window.WET3 && WET3.step && 0; } }
      else if (e.st === 'beam') { clearAct(); const p = w3(e.x, e.y).setY(1.45 * (R && R.hk || 1)); F.ray.position.copy(p); F.ray.rotation.set(0, Math.atan2(e.dx, e.dy), 0); F.beam = { t: 0, len: e.len * SC() }; snd('ult.boom', big); snd('shot.대구경', big); kick(.6, .55); b.whiteT = Math.max(b.whiteT || 0, .06); const d = V(e.dx, 0, e.dy); boom(p.clone().addScaledVector(d, 2), 1.2); boom(p.clone().addScaledVector(d, Math.min(60, e.len) * SC()), 1.5); dust(P, 14, 1.2); }
      else if (e.st === 'land') { const p = w3(e.x, e.y), i = F.marks.findIndex(o => !o.out && Math.hypot(o.m.position.x - p.x, o.m.position.z - p.z) < .1); if (i >= 0) F.marks[i].out = .001; boom(p.clone().setY(.5), 1.25); if (window.BLAST3) BLAST3.glow(p, [1, .5, .15], .8, 2, .4); snd('explode.small', { all: true, vol: .8 }); kick(.16, .16); }
      else if (e.st === 'hit') { kick(.35, .4); const v = b.R[other(e.who)]; if (v && e.k !== 'rain') { const p = v.mirror.position.clone().setY(1.6); boom(p, e.k === 'charge' ? .9 : 1.1); snd('explode.large', { all: true, vol: .8 }); } }
      else if (e.st === 'crush') { const p = w3(e.x, e.y); if (e.how !== 'step') { dust(p, 16, 1.3); kick(.25, .22); } }
      else if (e.st === 'stop') { clearAct(); dust(P, 18, 1.3); snd('land', big); kick(.3, .25); if (e.miss) { F.open = { who: e.who, till: e.t + e.dur, dur: e.dur }; if (window.RING3 && (seen.open = (seen.open || 0) + 1) < 4) RING3.say('돌진이 빗나갔습니다', '지금이 때릴 기회입니다', ''); snd('hydraulic', { all: true, vol: 1.2, rate: .55 }); } }
      else if (e.st === 'end') { if (F.act && F.act.id === e.id) clearAct(); } } }

  /* 전투 중 자세: 예고 동안 뒤로 웅크리고, 돌진은 앞으로 숙임. 마지막 장면은 꺾인 무릎과 넘어지는 몸 */
  const ax = V(0, 0, 0), q0 = new T.Quaternion();
  function tilt(R, B, a, sink) { const d = V(Math.cos(B.hT), 0, Math.sin(B.hT)); ax.set(d.z, 0, -d.x); R.mirror.quaternion.premultiply(q0.setFromAxisAngle(ax, a)); R.mirror.position.y -= sink; }
  function pose(R, B, w, dt) {
    if (!tallOr(B) || !window.BattleSim.C.titan || !BattleSim.C.titan.on) return; if (B.b.boss && window.KITFX && F && !(F.fall && F.fall.R === R)) return KITFX.pose(R, B, w, dt, X); if (R.tiltOn) { R.mirror.rotation.x = 0; R.mirror.rotation.y = 0; }
    if (F && F.fall && F.fall.R === R) { R.tiltOn = 1; if (R.teamRing) R.teamRing.visible = false; if (!F.fall.x) { F.fall.x = []; F.b.scene.traverse(o => { if (o.userData.xray) F.fall.x.push(o); }); } for (const o of F.fall.x) o.visible = false; const t = F.fall.t, C = CFG.fall, H = R.hk || 1, k = t < C.knee ? 0 : Math.min(1, Math.pow((t - C.knee) / .45, 2)), f = t < C.drop ? 0 : Math.min(1, Math.pow((t - C.drop) / (C.land - C.drop), 2.4)), after = t > C.land ? Math.exp(-(t - C.land) * 5) * Math.sin((t - C.land) * 16) * .025 : 0, jolt = t < C.knee ? Math.sin(t * 38) * .012 : 0;
      const fk = B.b.boss && window.KITFX ? KITFX.FALL[B.b.boss] ?? 1 : 1;   // 궤도와 네 다리는 앞으로 넘어지는 대신 주저앉음
      tilt(R, B, -.1 * Math.sin(cl(t / 1.1) * Math.PI) + .2 * k * fk + 1.18 * f * fk + after + jolt, (.12 * k - .26 * f * fk + .1 * f * (1 - fk)) * H); R.bd.g.rotation.x += .3 * k * (1 - .5 * f); R.bd.g.position.y -= .1 * k; if (R.hd) R.hd.rotation.x = .3 * k;
      R.eyeK = t < C.knee ? (Math.sin(t * 41) > -.2 ? 1 : .1) : t < C.land ? .8 : .28 + .22 * Math.max(0, Math.sin(t * 2.3)) * (Math.sin(t * 31) > -.6 ? 1 : 0); return; }
    const O = F && F.open && F.open.who === w && F.S.time < F.open.till ? F.open : null, A = F && F.act && F.act.who === w ? F.act : null, L = CFG.lean, u = A ? cl((F.S.time - A.t0) / (A.dur || 1)) : 0, want = !A ? O ? L.open * sm((O.till - F.S.time) / .7) : 0 : A.k === 'charge' ? A.run ? L.charge : L.tell * sm(u * 1.6) : A.k === 'roar' ? L.roar * Math.sin(Math.PI * cl(u * 1.15)) : A.k === 'stomp' ? L.tell * sm(u) * 1.4 : A.k === 'pierce' ? .07 : 0;
    R.tl = (R.tl || 0) + (want - (R.tl || 0)) * Math.min(1, dt * (A && A.run ? 14 : 7)); if (Math.abs(R.tl) > .003) { R.tiltOn = 1; tilt(R, B, R.tl, O ? .3 * R.tl / L.open : A && !A.run && A.k !== 'roar' ? .1 * sm(u) : 0); } else R.tiltOn = 0;
  }

  function tick(b, dt) {
    if (!b || !b.scene || !b.S || !window.BattleSim.C.titan || !BattleSim.C.titan.on || !['A', 'B'].some(w => tallOr(b.S[w]))) { if (F && F.b === b) { F.veil.visible = false; F.eye.forEach(e => e.visible = false); F.core.visible = false; } return; }
    if (!F || F.b !== b) { setup(b); seen = {}; } F.S = b.S; F.t += dt; read(b); const who = tallOr(b.S.A) ? 'A' : 'B', R = b.R[who], B = b.S[who], hide = !!(b.cine || b.pit || b.result), T0 = b.S.time + (b.acc || 0);
    if (b.S[who].b.boss && window.KITFX) KITFX.tick(b, dt, X, who, R, B, hide, T0);
    F.marks = F.marks.filter(o => { const U = o.m.material.uniforms, A = o.A; U.uT.value = F.t; if (o.out) { o.out += dt; U.uO.value = Math.max(0, 1 - o.out / .22); if (o.out > .22 || hide) { free(o.m); return false; } return true; }
      if (A === F.act && A.e.dx != null) { const e = A.e; if (!A.lock) { const an = Math.atan2(e.dy, e.dx), q = b.S[who].tt && b.S[who].tt.act; if (q && q.id === A.id) lane(o.m, q.x, q.y, q.dx, q.dy, A.k === 'pierce' ? 90 : q.len, A.k === 'charge' ? q.w + 1.4 : q.w); } else if (!o.fix) { o.fix = 1; lane(o.m, e.x, e.y, e.dx, e.dy, A.k === 'pierce' ? 90 : e.len, A.k === 'charge' ? e.w + 1.4 : e.w); } }
      const full = Math.max(.2, o.at - A.t0); U.uF.value = cl(1 - (o.at - T0) / full); U.uL.value = A.lock ? .35 + .3 * Math.sin(F.t * 26) : 0; U.uO.value = hide ? 0 : cl((T0 - A.t0) / .18) * (A.run ? .55 : 1); return true; });
    F.waves = F.waves.filter(o => { o.t += dt; const u = o.t / o.dur, s = o.r * 2 * (1 - Math.pow(1 - cl(u), 2.5)); o.m.scale.set(s, 1, s); const U = o.m.material.uniforms; U.uF.value = 0; U.uL.value = 1; U.uO.value = o.op * (1 - cl(u)); if (u >= 1) { free(o.m); return false; } return true; });
    if (F.roar > 0) { F.roar -= dt; F.rn -= dt; if (F.rn <= 0 && R) { F.rn = .28; wave(R.mirror.position, 26, .8, .8); kick(.3, .28); dust(R.mirror.position, 6, 1.1); } }
    if (F.beam) { const q = F.beam; q.t += dt; const u = q.t / .42, r = (.2 * (1 - sm(u)) + .02) * (1 + .15 * Math.sin(F.t * 90)); F.ray.visible = F.halo.visible = u < 1 && !hide; F.ray.scale.set(r, r, q.len); F.ray.material.opacity = 1 - u * u; F.halo.position.copy(F.ray.position); F.halo.rotation.copy(F.ray.rotation); F.halo.scale.set(r * 2.6, r * 2.6, q.len); F.halo.material.opacity = .34 * (1 - u); if (u >= 1) F.beam = null; }
    if (F.act && F.act.run && !hide && dt > 0) { F.dust -= dt; if (F.dust <= 0) { F.dust = .07; dust(R.mirror.position, 4, 1.2); } F.step -= dt; if (F.step <= 0) { F.step = .22; snd('step.heavy', { all: true }); kick(.14, .14); } }
    F.core.visible = false; if (F.open) { const O = F.open, c0 = T0 < O.till && !hide && window.AIM3 && AIM3.partAt(R, 0); if (c0) { F.core.visible = true; F.core.position.copy(c0); const s = 3.4 + .5 * Math.sin(F.t * 9); F.core.scale.set(s, s, 1); F.core.material.opacity = .85 * cl((O.till - T0) / .5) * cl((T0 - O.till + O.dur) / .4); }
      if (T0 >= O.till || hide) F.open = null; else if (dt > 0 && (O.n = (O.n || 0) - dt) <= 0) { O.n = .22; const p = window.AIM3 && AIM3.partAt(R, 0); if (p && window.BLAST3) { BLAST3.glow(p, [1, .42, .1], 1.5, 3, .5); if (BLAST3.sparks) BLAST3.sparks(p, V(0, 1, 0), 4, 5, .5, { w: .03, life: .5 }); } } }   // 방열판이 열린 빈틈: 달아오른 바디와 불티
    // 어둠과 눈
    F.hold = Math.max(0, (F.hold || 0) - dt); const D = CFG.dark, heavy = F.act && !F.act.run && /charge|pierce/.test(F.act.k) ? D.tell : 0, goal = hide ? 0 : F.want ? D.k * (F.wantK || 1) : F.hold > 0 ? D.k * .6 : heavy; F.dark += (goal - F.dark) * Math.min(1, dt * (goal > F.dark ? 1 / D.in : 1 / D.out) * 3); F.veil.visible = F.dark > .01; F.veil.material.uniforms.k.value = F.dark;
    const fallen = F.fall && F.fall.R === R, show = R && B.hp.head > 0 && (fallen ? F.fall.t > CFG.fall.knee : !hide && (F.dark > .15 || F.act && F.act.k !== 'rain')), p = show && window.AIM3 && AIM3.partAt(R, 3);
    F.eye.forEach((e, i) => { e.visible = !!p; if (!p) return; const cp = b.cam.position, far = Math.max(1, cp.distanceTo(p) / 14), k = fallen ? R.eyeK : F.act && F.act.lock ? 1.4 : 1; e.position.copy(p).addScaledVector(V(0, 0, 0).subVectors(cp, p).normalize(), .6); const s = (i ? .5 : 1.25) * far * (fallen ? .8 : 1); e.scale.set(s * 1.7, s * (i ? .5 : .9), 1); if (B.b.boss && window.KITFX) e.material.color.set(KITFX.color(B)); e.material.opacity = Math.min(1, k * (.6 + .3 * i)); });
    if (F.fall && !b.cine && !b.result) { (F.fall.hid || []).forEach(g => { g.visible = true; }); F.fall = null; }
  }

  /* 마지막 장면: 앞에서 낮게 올려다보는 자리 → 안에서 터짐 → 무릎이 꺾임 → 카메라 쪽으로 넘어짐 → 비 속에 꺼져 가는 눈.
     폭발로 조각내지 않고 몸이 그대로 남아 이어질 이야기 장면(story-cut.js)이 이 모습을 받는다. null 을 주면 예전 장면을 씀 */
  const _bx = new T.Box3();
  function fall(c, R, W, K, boxes, B, guard) {
    const C = CFG.fall, b = window.__b3.B, H = 3.3 * (R.hk || 1); if (!F || F.b !== b) return null; c.titan = 1; c.dur = C.dur; c.textAt = C.text; c.fired.big = 1; if (!F.fall || F.fall.c !== c) { F.fall = { c, R, t: 0, n: 0 }; b.whiteT = .12; snd('explode.large', { all: true }); if (!B.b.boss) snd('yokai.growl', { all: true, rate: .7 }); clearAct(); F.want = 0; }
    const Z = F.fall, pt = Z.t, t = Z.t = c.t, at = k => pt < k && t >= k, p = R.mirror.position.clone().setY(0), d = V(Math.cos(B.hT), 0, Math.sin(B.hT)); b.slow = t < .5 ? .3 : t > C.drop && t < C.land ? .8 : 1;
    if (!Z.cam) { const C5 = []; const ray = new T.Ray(), hit = V(0, 0, 0); for (const a of [.5, -.5, .8, -.8, .25, -.25, 1.15, -1.15, 1.6, -1.6]) for (const m of [1, .8]) { const v = d.clone().applyAxisAngle(V(0, 1, 0), a), q = p.clone().addScaledVector(d, H * .35).addScaledVector(v, H * 2.35 * K * m).setY(H * .32); let s = Math.abs(a) * .35 + (1 - m);
        for (const [h, o] of [[.2, 0], [.5, 0], [.85, 0], [.15, .9]]) { const o3 = p.clone().addScaledVector(d, H * o).setY(H * h), L = o3.distanceTo(q); ray.set(q, o3.clone().sub(q).normalize()); for (const x of boxes) if (x.containsPoint(q) || ray.intersectBox(x, hit) && hit.distanceTo(q) < L) { s += 1; break; } }
        if (W) { const wx = W.mirror.position, g = o3 => { const e = o3.clone().sub(q), u = cl(wx.clone().sub(q).dot(e) / e.lengthSq()); return q.clone().addScaledVector(e, u).setY(0).distanceTo(wx.clone().setY(0)); }; if (g(p.clone().setY(H * .5)) < 2.2) s += 1.5; }
        if (guard) { const o = { pos: q.clone(), look: p.clone().setY(H * .5) }, g = guard(o).pos; if (g.distanceTo(q) > .2) s += 2; }
        C5.push([s, q]); } C5.sort((x, y) => x[0] - y[0]);
      // 앞선 후보 몇 자리만 전장 그림에 실제로 광선을 쏘아, 가로등 같은 가는 것까지 안 걸리는 자리를 고름. 그래도 막는 엄폐물은 이 장면 동안만 뺌
      const rc = new T.Raycaster(), solid = b.map && b.map.root ? [b.map.root] : []; rc.layers.enableAll(); const clear = q => { let n = 0; for (const [h, o] of [[.25, 0], [.55, 0], [.85, 0], [.2, .8]]) { const e = p.clone().addScaledVector(d, H * o).setY(H * h).sub(q); rc.far = e.length() - H * .3; rc.set(q, e.normalize()); try { if (rc.intersectObjects(solid, true).some(x => x.object.visible && x.point.y > .15)) n++; } catch (x) {} } return n; };
      let best = C5[0][1], bn = 9; const T1 = performance.now(); for (const [s, q] of C5.slice(0, 8)) { const n = clear(q) + s * .4; if (n < bn) { bn = n; best = q; } } Z.cam = best; Z.hid = []; F.camInfo = { n: +bn.toFixed(2), ms: Math.round(performance.now() - T1) };
      for (const id in b.map && b.map.covers || {}) { const g = b.map.covers[id].group; if (!g || !g.visible) continue; const x = new T.Box3().setFromObject(g); if (x.isEmpty() || x.max.y > H * .75) continue; for (const [h, o] of [[.1, 0], [.4, 0], [.1, .5], [.1, 1]]) { const e = p.clone().addScaledVector(d, H * o).setY(H * h), L = e.distanceTo(best); ray.set(best, e.sub(best).normalize()); if (x.containsPoint(best) || ray.intersectBox(x, hit) && hit.distanceTo(best) < L) { g.visible = false; Z.hid.push(g); break; } } } }
    if (W) { if (Z.w0 == null) { const o = W.mirror.position.clone().sub(p).setY(0), f = o.dot(d), side = Math.abs(o.x * d.z - o.z * d.x); Z.w0 = f > -.5 && f < H * 1.5 && side < H * .5 ? H * 1.5 - f : 0; Z.wx = W.dx || 0; Z.wz = W.dz || 0; } const u = sm((t - .4) / 2.4); W.dx = Z.wx + d.x * Z.w0 * u; W.dz = Z.wz + d.z * Z.w0 * u; }   // 넘어질 자리에 선 이긴 기체는 뒤로 물러남
    const part = q => window.AIM3 && AIM3.partAt(R, q) || p.clone().setY(H * .5);
    for (const [k, q, r] of [[.05, 0, 1.1], [.55, 2, .7], [.95, 1, .8], [1.3, 0, .8], [1.55, 3, .5], [1.75, 0, 1.3]]) if (at(k)) { boom(part(q).add(V(rnd(-.4, .4), rnd(-.2, .4), rnd(-.4, .4))), r); snd(r > 1 ? 'explode.large' : 'explode.small', { all: true }); kick(.22, .12 + r * .12); }
    if (at(C.knee + .42)) { snd('land', { all: true }); snd('step.heavy', { all: true }); kick(.5, .5); dust(p, 24, 1.4); wave(p, 9, .6, .5); }
    if (at(C.knee + .75)) snd('hydraulic', { all: true, vol: 1.2, rate: .55 });
    if (at(C.drop)) snd(B.b.boss ? 'hydraulic' : 'yokai.growl', { all: true, rate: .55, vol: .8 });
    if (at(C.land)) { const q = p.clone().addScaledVector(d, H * .55); snd('explode.huge', { all: true }); snd('land', { all: true }); kick(.8, .8); dust(q, 44, 2); dust(p.clone().addScaledVector(d, H * .95), 20, 1.6); wave(q, 22, 1, .5); window.BLAST3 && BLAST3.smash && BLAST3.smash(q, .8); }
    if (t > C.land && window.BLAST3 && Math.random() < .05) BLAST3.sparks(part(0), V(0, 1, 0), 3, 5, .5, { w: .03, life: .4 });
    const back = sm((t - C.drop) / 1.1), near = sm((t - C.land - .5) / 2.6), dir = Z.cam.clone().sub(p).setY(0).normalize(), pos = Z.cam.clone().addScaledVector(dir, back * H * .35 - near * H * .3), look = p.clone().addScaledVector(d, H * .5 * back).setY(H * (.5 - .26 * back)); pos.y += H * (.14 * back); 
    for (const h of b.chunks || []) if (h.m && h.m.visible && (h.m.position.distanceTo(pos) < H * .6 || h.m.position.distanceTo(pos) < H * 1.6 && _bx.setFromObject(h.m).distanceToPoint(pos) < H * .5)) h.m.visible = false;   // 카메라 코앞을 막는 파편은 뺌
    if (t < .5) { const u = sm(t / .5); return { pos: b.cam.position.clone().lerp(pos, u), look, free: 1 }; } return { pos, look, free: 1 };   // free: 자리를 이미 골랐으므로 평소 가림 검사로 당기지 않음(당기면 보스 몸속으로 들어감)
  }
  const X = { get F() { return F; }, get L() { return window.FEEL3 && FEEL3.L3 || 5; }, T, V, cl, sm, SC, w3, mark, free, lane, wave, dust, boom, snd, kick, tilt, other };   // boss-kits-fx.js 가 같이 쓰는 도구
  window.BOSSFX = { CFG, tick, pose, fall, state: () => F && { act: F.act && F.act.k, marks: F.marks.length, dark: +F.dark.toFixed(2), cam: F.camInfo, fall: F.fall && +F.fall.t.toFixed(2) } };
})();
