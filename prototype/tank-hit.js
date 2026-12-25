/* 전차 피격 폭발 — 2026-12-25 (윤호 지시문 "전차 피격 폭발·흙먼지 연출"과 영상 「시안3」, 정리는 docs/references/vfx/tank-hit-explosion-ref.md)
   대구경 직격·부위 파괴·격파에 네 겹을 더함. 화면 전용, 승패 계산은 읽기만 한다.
     1 섬광 뒤 사방으로 곧게 뻗는 불똥과 검은 쇳조각 (불똥은 film-hit.js, 쇳조각은 feel3.js 것을 빌려 씀)
     2 발밑에서 바깥으로 빠르게 퍼지는 황토색 흙먼지 띠
     3 맞은 자리 위로 뭉게뭉게 솟는 검은 연기 기둥: 까맣게 솟고 → 회색으로 풀리며 잠시 남음. 기체보다 뒤에 그려 윤곽을 가리지 않음
     4 짧은 멈칫, 카메라 흔들림, 낮은 폭발 잔향
   assembly-3d.html이 TANK3.hit(탄이 닿음), TANK3.kill(격파), TANK3.tick(매 화면)을 부름. 부위 파괴는 전투 이벤트에서 읽음.
   그리기: 연기·먼지 묶음 1번. 시험장에서 기본으로 켜짐. 끄기 &tank=0, 3탄에서 미리 보기 &tank=1 */
(function () {
  const T = window.THREE; if (!T) return;
  const q = new URLSearchParams(location.search);
  const CFG = {
    on: q.get('tank') === '0' ? 0 : q.get('tank') === '1' || q.has('lab') ? 1 : 0,
    max: 260,
    // 세기 단계: puff 한꺼번에 터지는 연기 덩이, flow 이어서 1초에 솟는 덩이, T 솟는 시간(초), up 솟는 속도, size 덩이 크기, life 남는 시간, dust 먼지 덩이, reach 먼지가 퍼지는 속도
    hit: { puff: 13, flow: 26, T: .5, up: 2.9, size: .66, life: [1.7, 2.7], dust: 34, reach: 11, sparks: 95, plates: 5, stop: .06, shake: [.16, .17], low: .5 },
    part: { puff: 17, flow: 28, T: .9, up: 3.5, size: .78, life: [2, 3.2], dust: 40, reach: 12, sparks: 110, plates: 8, stop: .08, shake: [.2, .2], low: .75 },
    kill: { puff: 24, flow: 34, T: 1.8, up: 10, drag: 3.2, size: .85, life: [2.8, 4.6], dust: 56, reach: 15, sparks: 150, plates: 12, stop: 0, shake: [.32, .28], low: 1 },
    missile: .6, gap: .55,          // 미사일은 이만큼 작게, 같은 기체에 다시 붙기까지(초): 잇달아 맞을 때 화면이 연기로 차지 않게
    pace: { again: .4, half: .5, max: .5, up: 1.3, fx: .3 },   // 멈칫: again초 안에 이어지면 절반만 멈춤, 멈춘 만큼(최대 max초)은 조금 빠르게(up배) 돌려 따라잡음, 멈춘 동안 불꽃·연기는 fx배로 느리게
    dip: { t: .22, vol: .4 }, warn: 2.6,                       // 큰 폭발 뒤 이만큼 기관포 소리를 낮춤(초, 배율), 나를 노린 미사일 경보 간격(초)
    back: 1.15,                     // 연기를 기체 뒤로 물리는 거리
    soot: [.013, .012, .011], ash: [.085, .078, .07], sand: [.40, .27, .135], floor: .4,   // 갓 솟은 색, 풀린 색, 흙먼지 색, 밤에도 남는 최소 밝기
  };
  const AMOUNT = { pc: { 높음: 1, 보통: .7, 낮음: .35 }, phone: { 높음: .45, 보통: .35, 낮음: .2 } };   // PC는 넉넉하게, 폰은 가볍게
  const PHONE = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 600;
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), S = () => Math.random() - .5;
  const amt = () => (TANK3.phone ? AMOUNT.phone : AMOUNT.pc)[(window.__b3 && window.__b3.Q) || '높음'] || .7;
  const LIT = window.FXLIT || { P: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 1)) }, C: { value: Array.from({ length: 8 }, () => V(0, 0, 0)) }, A: { value: new T.Vector4(1, 1, 1, 0) } };   // 불빛과 전장 밝기: live-fx.js가 채움

  /* iP=(자리, 폭) iS=(회전, 나이 0~1, 진하기, 씨앗) iC=(높이 비, 불기운, 모양 0 연기 1 먼지) */
  const VS = `attribute vec4 iP,iS;attribute vec3 iC;uniform vec4 lP[8];uniform vec3 lC[8];varying vec2 u;varying vec4 vS;varying vec3 vC,vL;varying vec2 sun;
void main(){u=position.xy*2.;vS=iS;vC=iC;vec3 w=iP.xyz;vL=vec3(0.);for(int i=0;i<8;i++){float k=max(0.,1.-distance(w,lP[i].xyz)/max(lP[i].w,.01));vL+=lC[i]*k*k;}
 vec3 cr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float c=cos(iS.x),s=sin(iS.x);sun=vec2(-.5*c+.8*s,.5*s+.8*c);
 vec2 q=iC.z>.5?position.xy:vec2(position.x*c-position.y*s,position.x*s+position.y*c);w+=(cr*q.x+cu*q.y*iC.x)*iP.w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const FS = `uniform vec3 soot,ash,sand;uniform vec4 amb;uniform float floorL;varying vec2 u;varying vec4 vS;varying vec3 vC,vL;varying vec2 sun;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.56+n2(p*2.2+7.)*.29+n2(p*4.6+3.)*.15;}
float lump(vec2 p){float a=n2(p),b=n2(p*2.1+5.);return 1.-(abs(a*2.-1.)*.68+abs(b*2.-1.)*.32);}   // 둥근 덩어리가 겹친 겉면
void main(){float t=vS.y,r=length(u);if(r>1.)discard;vec3 A=max(amb.rgb,vec3(floorL));vec2 o=vec2(vS.w*3.7,vS.w*1.9);
 if(vC.z>.5){                                // 흙먼지: 낮고 부드러운 띠
  float n=fb(u*vec2(1.3,1.8)+o+vec2(0.,-t*.9)),a=smoothstep(1.,.15,r+(n-.5)*.95)*smoothstep(-1.,-.55,u.y+n*.3)*vS.z*smoothstep(t*1.05-.42,t*1.05+.12,n+.12);if(a<.01)discard;
  float l=.35+.75*smoothstep(.3,.72,n)+.3*u.y;gl_FragColor=vec4(sand*(l*A+vL*.8)*a,a);
 }else{                                      // 검은 연기: 공처럼 부푼 덩이에 왼쪽 위 빛
  vec2 p=u*1.25+o;float n=lump(p),e=.1,nx=lump(p+vec2(e,0.))-n,ny=lump(p+vec2(0.,e))-n,z=sqrt(max(0.,1.-r*r));
  float ed=r+(.5-n)*.42,a=smoothstep(.96,.74-.3*t,ed)*vS.z*smoothstep(t*1.3-.85,t*1.3-.3,fb(p*1.4+3.)+.08);if(a<.01)discard;
  vec3 N=normalize(vec3(u.x-nx*3.2,u.y-ny*3.2,z+.25));float l=clamp(dot(N,normalize(vec3(sun,.55)))*.62+.38,0.,1.);l*=.55+.6*n;
  vec3 c=mix(soot,ash,smoothstep(.05,.85,t))*(.35+1.5*l);c=c*A+mix(soot,ash,.6)*vL*(.4+l)*1.5;
  c+=vec3(.12,.112,.105)*l*n*clamp(1.2-amb.r*1.5,0.,1.);                       // 밤에도 덩이의 윗면이 어둠과 갈라져 보이게
  c+=vec3(1.5,.42,.07)*vC.y*smoothstep(.55,.05,n)*smoothstep(1.,.3,r);          // 갓 터졌을 때 갈라진 틈으로 비치는 불
  gl_FragColor=vec4(c*a,a);}
 #include <colorspace_fragment>
}`;
  let F = null;
  function on() {
    const b = window.__B3 && window.__B3(); if (!b || !b.scene) return null; if (F && F.b === b) return b;
    const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); for (const [n, k] of [['iP', 4], ['iS', 4], ['iC', 3]]) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(CFG.max * k), k).setUsage(T.DynamicDrawUsage)); g.instanceCount = 0;
    const c = a => ({ value: V(...a) }), m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { lP: LIT.P, lC: LIT.C, amb: LIT.A, soot: c(CFG.soot), ash: c(CFG.ash), sand: c(CFG.sand), floorL: { value: CFG.floor } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
    m.frustumCulled = false; m.renderOrder = 12; m.layers.set(window.FEEL3 && FEEL3.L3 || 5); m.name = 'tankSmoke'; b.scene.add(m);
    F = { b, m, warm: 3, L: [], E: [], S: null, ev: 0, last: {} }; return b;
  }
  const add = o => { if (F.L.length >= CFG.max) F.L.shift(); F.L.push(Object.assign({ t: 0, rot: rnd(0, 6.283), sd: rnd(0, 20), roll: S() * .5, heat: 0 }, o)); };
  const away = p => V(p.x - F.b.cam.position.x, 0, p.z - F.b.cam.position.z).normalize();

  /* 연기 덩이 하나: 빠르게 솟다가 느려지고, 부풀며 바람에 조금 밀림 */
  function puff(p, C, k, burst) {
    const s = C.size * k * rnd(.75, 1.3), d = away(p);
    add({ k: 0, p: p.clone().addScaledVector(d, CFG.back * rnd(.8, 1.2)).add(V(S() * .7 * k, rnd(0, .5), 0)), v: V(S() * (burst ? 3.4 : 1.5) * k, C.up * k ** .5 * rnd(burst ? .25 : .65, 1.1), d.z * .3), life: rnd(...C.life), s0: s, s1: s * rnd(2.8, 3.8), drag: C.drag || 1.75, rise: .55, a: .96, heat: burst ? rnd(.5, 1.1) : rnd(.1, .5) });
  }
  /* 흙먼지 띠: 발밑 둘레에서 바깥으로. 카메라 쪽은 낮고 옅게 깔아 다리가 보임 */
  function ring(c, C, k) {
    const n = Math.round(C.dust * amt() * (.5 + .5 * k)), a0 = rnd(0, 6.283), d = away(c);
    for (let i = 0; i < n; i++) {
      const a = a0 + i / n * 6.283 + S() * .3, x = Math.cos(a), z = Math.sin(a), near = x * d.x + z * d.z < -.25, v = C.reach * k ** .5 * (i % 3 ? rnd(.7, 1.1) : rnd(.2, .5)), s = rnd(1.1, 1.8) * (.7 + .3 * k);
      add({ k: 1, p: V(c.x + x * .7, .18, c.z + z * .7), v: V(x * v, 0, z * v), life: rnd(1.2, 2.3) * (.7 + .3 * k), s0: s, s1: s * rnd(2.3, 3.2), drag: 3.1, rise: 0, a: near ? .55 : .85, h: near ? .32 : rnd(.42, .66) });
    }
  }
  /* 전장에 남아 시야를 가리는 먼지 구름(계산의 dust 이벤트): 회색 덩이 대신 같은 황토색 안개로. sense-fx.js가 부르고, true면 옛 덩이를 안 그림 */
  function cloud(x, z, r) {
    if (!CFG.on || !on()) return false; const n = 1 + (Math.random() < 1.6 * amt() ? 1 : 0);
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), d = Math.sqrt(Math.random()) * r, s = rnd(1, 1.6); add({ k: 1, p: V(x + Math.cos(a) * d, .2, z + Math.sin(a) * d), v: V(S() * .8, 0, S() * .8), life: rnd(1.3, 2), s0: s, s1: s * 1.8, drag: 1, rise: 0, a: .5, h: rnd(.45, .75), soft: 1 }); } return true;
  }
  /* 네 겹을 한 번에. at 맞은 자리, foot 발밑, src 연기가 이어서 솟을 자리를 돌려주는 함수 */
  function blast(C, at, foot, k, src, w) {
    const b = F.b, A = amt(), P = window.FILM3; if (foot.y < 1) ring(foot, C, k);   // 옥상이나 공중에서는 바닥 먼지 없음
    for (let i = Math.round(C.puff * A * (.4 + .6 * k)); i-- > 0;) puff(at, C, k, 1); F.E.push({ C, k, t: 0, n: 0, src });
    if (P && P.CFG.on) { P.sparks(at, C.sparks * k); P.plates(at, C.plates * k); } if (window.FEEL3 && FEEL3.shards) FEEL3.shards(at, V(0, .4, 0), Math.round(C.plates * k * A));
    if (!b.cine) { b.stop = Math.max(b.stop || 0, C.stop * k); if (k === 1 && window.CAM2 && CAM2.punch) CAM2.punch(); } if (window.FEEL3 && FEEL3.kick) FEEL3.kick(C.shake[0], C.shake[1] * k);
    dipT = performance.now() + CFG.dip.t * 1000; if (window.SND && SND.voices && SND.ctx) for (const v of SND.voices) if (SMALL.test(v.key)) try { v.g.gain.setTargetAtTime(v.vol * CFG.dip.vol, SND.ctx.currentTime, .02); } catch (x) {}
    if (k === 1 && window.SND) SND.play('explode.large', { rate: .55, dur: 2, vol: C.low, pan: w === 'A' ? -.3 : .3 });   // 낮게 늘인 폭발 잔향(있는 소리를 느리게)
  }
  /* 큰 폭발이 울리는 동안 기관포 소리는 작게 */
  const SMALL = /^(shot|hit\.(pen|bounce))\.소구경/; let dipT = 0;
  if (window.SND && SND.play) { const o0 = SND.play; SND.play = function (key, o) { return CFG.on && performance.now() < dipT && SMALL.test(key) ? o0.call(SND, key, { ...o, vol: (o && o.vol != null ? o.vol : 1) * CFG.dip.vol }) : o0.apply(SND, arguments); }; }
  /* 멈칫의 박자. held: 멈춘 장마다, pace: 전투 시간 배율. 전투 계산의 걸음은 그대로이고 화면이 흐르는 빠르기만 바뀜 */
  let debt = 0, since = 9, inStop = false;
  function held(b, dt) { if (!CFG.on) return; if (!inStop) { inStop = true; if (since < CFG.pace.again) b.stop *= CFG.pace.half; } debt = Math.min(CFG.pace.max, debt + Math.min(dt, Math.max(0, b.stop))); }
  function pace(b, dt) {
    if (!CFG.on || b.reel) return 1; if (b.stop > 0) return 1; if (inStop) { inStop = false; since = 0; } since += dt;
    if (debt <= 0 || b.cine || b.pit || window.RING3 && RING3.state()) return 1;   // 반격 원이 떠 있으면 누를 시간을 줄이지 않음
    debt -= dt * (CFG.pace.up - 1); return CFG.pace.up;
  }
  const partAt = (w, p) => { const R = F.b.R[w], c = R.mirror.position; return V(c.x, Math.max(c.y + .8, p.y), c.z).lerp(p, .6); };

  function hit(f) {
    const e = f.e; if (!CFG.on || e.res !== 'pen' || !/^(대구경|미사일)$/.test(e.kind)) return; const b = on(); if (!b || b.cine || b.reel) return; const w = f.tw, R = b.R[w]; if (!R || R.dead3 || !R.mirror.visible) return;
    if (b.t - (F.last[w] ?? -9) < CFG.gap) return; F.last[w] = b.t; const at = f.to.clone(), off = at.clone().sub(R.mirror.position);
    blast(CFG.hit, at, R.mirror.position.clone(), e.kind === '미사일' ? CFG.missile : 1, () => R.dead3 ? null : R.mirror.position.clone().add(off), w);
  }
  function part(e) {
    const b = F.b, i = ['body', 'legs', 'weapon', 'head'].indexOf(String(e.part).replace(/\d$/, '')), R = b.R[e.who]; if (!R || R.dead3 || !R.mirror.visible || e.part === 'shield') return;
    const p = () => TANK3.point ? TANK3.point(R, Math.max(0, i)) : R.mirror.position.clone().add(V(0, 1.6, 0)); F.last[e.who] = b.t; blast(CFG.part, partAt(e.who, p()), R.mirror.position.clone(), 1, () => R.dead3 ? null : p(), e.who);
  }
  function kill(R) {
    if (!CFG.on) return; const b = on(); if (!b || b.reel) return; const c = R.mirror.position.clone(), at = c.clone().add(V(0, 1.7, 0)); window.FILM3 && FILM3.burst(at, 1.05); blast(CFG.kill, at, c, 1, () => at, b.R.A === R ? 'A' : 'B');
  }

  function tick(dt) {
    if (!CFG.on) { if (F) { F.L.length = F.E.length = 0; F.m.visible = false; F.S = null; } return; } const b = on(); if (!b || !b.S) return;
    if (F.S !== b.S) { F.S = b.S; F.ev = b.S.events.length; F.L.length = F.E.length = 0; F.last = {}; F.warnT = -9; debt = 0; inStop = false; } for (; F.ev < b.S.events.length; F.ev++) { const e = b.S.events[F.ev]; if (e.type === 'broken' && !b.cine) part(e); else if (e.type === 'shot' && e.who === 'B' && e.kind === '미사일' && !b.reel && b.t - F.warnT > CFG.warn) { F.warnT = b.t; window.SND && SND.play('missile.incoming', { pan: -.2 }); } }
    const A = amt(); F.E = F.E.filter(q => { q.t += dt; if (q.t > q.C.T) return false; const p = q.src(); if (!p) return false; q.n += dt * q.C.flow * A; for (; q.n >= 1; q.n--) puff(p, q.C, q.k * (1 - .35 * q.t / q.C.T), 0); return true; });
    const cam = b.cam.position; F.L = F.L.filter(o => { if ((o.t += dt) >= o.life) return false; const g = Math.exp(-dt * o.drag); o.v.x = o.v.x * g + (o.k ? 0 : .3 * dt); o.v.y = o.v.y * g + o.rise * o.drag * dt * .6; o.v.z *= g; o.p.addScaledVector(o.v, dt); o.rot += o.roll * dt; o.d = o.p.distanceToSquared(cam); return true; });
    F.L.sort((x, y) => y.d - x.d); const G = F.m.geometry.attributes, P = G.iP.array, Z = G.iS.array, C = G.iC.array; let n = 0;
    for (const o of F.L) {
      const u = o.t / o.life, s = o.s0 + (o.s1 - o.s0) * (1 - (1 - u) ** 2.4), i = n * 4, j = n++ * 3, h = o.k ? o.h * (.7 + .5 * u) : 1;
      P[i] = o.p.x; P[i + 1] = o.k ? s * h * .36 : o.p.y; P[i + 2] = o.p.z; P[i + 3] = s; Z[i] = o.rot; Z[i + 1] = u; Z[i + 2] = o.a * Math.min(1, o.t * (o.soft ? 3 : 14)) * Math.min(1, (1 - u) * 2.2); Z[i + 3] = o.sd; C[j] = h; C[j + 1] = o.heat * Math.max(0, 1 - o.t * 2.2); C[j + 2] = o.k;
    }
    F.m.geometry.instanceCount = n; F.m.visible = n > 0 || F.warm > 0; if (F.warm > 0) F.warm--; if (n) for (const [k, z] of [['iP', 4], ['iS', 4], ['iC', 3]]) { G[k].clearUpdateRanges(); G[k].addUpdateRange(0, n * z); G[k].needsUpdate = true; } F.n = n;
  }
  window.TANK3 = { CFG, AMOUNT, phone: PHONE, point: null, held, pace, hold: b => CFG.on && b.stop > 0 && !b.cine ? CFG.pace.fx : 1, hit, kill, tick, cloud, prep: () => on(), stats: () => F && { n: F.n || 0 } };
})();
