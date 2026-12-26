/* 불타는 타격 — 2026-12-25 (윤호 22:00 영상 두 개와 "원하는 타격감연출이야", "피탄장면 화염, 근접무기가 특히 인상적이지않아?")
   영상에서 기법만 가져옴(그림·소리·화면 구성은 옮기지 않음). 화면 전용, 승패 계산은 읽기만 한다.
     피탄: 하얀 심지 → 탄이 온 쪽으로 부풀어 터지는 불덩이 → 길게 흩날리는 불똥 → 맞은 판이 가장자리부터 타들어 가며 식음. 그동안 불빛이 두 기체를 물들임
     근접: 날이 달아오르고 지나간 길에 불길이 남음 → 닿는 순간 벤 방향으로 하얀 금 → 잠깐 느려짐(불똥은 계속) → 벤 자리가 쇳물처럼 달아 있다 식음
   assembly-3d.html이 FILM3.hit(탄·무기가 몸에 닿음), FILM3.tick(매 화면), FILM3.time(느려지는 정도)을 부름. 기체에 비친 불빛과 달아오른 자국은 hit-fx.js가 재질 안에서 칠함(HITFX.heat, HITFX.burn).
   그리기: 불·불똥 묶음 1번 + 휘두르는 무기마다 불길 1번. 켜져 있을 때만.
   시험장에서 기본으로 켜짐. 끄기 &film=0, 3탄은 &off=film */
(function () {
  const T = window.THREE; if (!T) return;
  const q = new URLSearchParams(location.search);
  const CFG = {
    on: q.get('film') === '0' ? 0 : q.get('film') === '1' || q.has('lab') || window.NEW3 && NEW3.on('film') ? 1 : 0,
    max: 900,
    ball: { n: 15, r: 1.0, life: [.42, .85], v: 5.2, drag: 5.5 },   // 불덩이: 덩이 수, 크기, 남는 시간, 퍼지는 속도
    sparks: { shell: 70, melee: 80, small: 5 }, embers: 14, chunks: 9,
    core: .26,                                // 하얀 심지가 화면 높이에서 차지하는 최대 몫(눈부심 상한, PR 499와 같은 뜻)
    heat: { shell: 1.3, melee: .95, T: .62 },    // 기체에 비치는 불빛의 세기와 시간
    slow: { on: 1, k: .2, T: .42, back: .35, cool: 2.4 },   // 근접이 제대로 들어간 순간: 이만큼 느리게, 이만큼 동안, 마지막 몫은 풀리는 시간, 다시 걸리기까지(초)
    ribbon: .42, wide: 1.15,                              // 휘두른 길에 불길이 남는 시간
    tails: 2, dust: .4, tank: [0, .15],                       // 예전 폭발의 연기 꼬리는 이 개수만, 바닥 먼지 덩이는 이 몫만 남김(불덩이가 묻히지 않게)
  };
  const AMOUNT = { pc: { 높음: 1, 보통: .7, 낮음: .4 }, phone: { 높음: .5, 보통: .4, 낮음: .25 } };   // PC는 넉넉하게, 폰은 가볍게
  const PHONE = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) <= 600;
  // 무기마다 다른 불: col 불 색(없으면 주황), hot 불길 진하기, cut 벤 금 길이(0이면 터지는 불), ball 불덩이 크기
  const ARMS = { sword: { hot: 1, cut: 4.6, ball: .45 }, axe: { hot: .75, cut: 3.4, ball: .6 }, halberd: { hot: .8, cut: 4, ball: .7 }, sweep: { hot: 1, cut: 5.4, ball: .7 }, plasma: { hot: .55, cut: 2, ball: .34, core: .65, col: [.08, .6, .47] }, lance: { hot: 1, cut: 5, ball: .95 }, mace: { hot: .55, cut: 0, ball: .95 }, ram: { hot: .5, cut: 0, ball: .8 } };
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), S = () => Math.random() - .5, FIRE = [1, .36, .055];
  const amt = () => (FILM3.phone ? AMOUNT.phone : AMOUNT.pc)[(window.__b3 && window.__b3.Q) || '높음'] || .7;
  const K = { fire: 0, core: 1, spark: 2, haze: 3, slash: 4, chunk: 5 };

  const NOISE = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.54+n2(p*2.1+7.)*.28+n2(p*4.3+3.)*.18;}
vec3 ramp(float h,vec3 c){vec3 d=c*vec3(.55,.32,.3);return h<.33?mix(d*.12,d,h/.33):h<.66?mix(d,c*vec3(1.35,1.45,1.2),(h-.33)/.33):mix(c*vec3(1.35,1.45,1.2),vec3(1.35,1.12,.78),min(1.,(h-.66)/.34));}`;
  /* iP=(자리, 모양) iV=(방향·길이, 씨앗) iS=(폭, 회전, 나이 0~1, 진하기) iC=(색, 열) */
  const VS = `attribute vec4 iP,iV,iS,iC;varying vec2 u;varying vec4 vS,vC;varying float vZ,vN;flat varying int k;
void main(){k=int(iP.w+.5);vN=smoothstep(2.5,7.,distance(cameraPosition,iP.xyz));u=position.xy*2.;vS=iS;vC=iC;vZ=iV.w;vec3 w=iP.xyz,cr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 if(k==2||k==4){vec3 a=iV.xyz,d=normalize(cameraPosition-w),s=normalize(cross(a,d)+1e-5);float mw=distance(cameraPosition,w)*.0034/projectionMatrix[1][1];w+=a*position.y+s*position.x*max(iS.x,k==2?mw:0.);}
 else{float c=cos(iS.y),s=sin(iS.y);vec2 q=position.xy*iS.x;w+=cr*(q.x*c-q.y*s)+cu*(q.x*s+q.y*c);}
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const FS = `${NOISE}varying vec2 u;varying vec4 vS,vC;varying float vZ,vN;flat varying int k;   // vN: 카메라 코앞(명중 확인 창)에서는 번진 빛과 벤 금을 거둠
void main(){float t=vS.z,o=vS.w*(k==3||k==4?vN:1.),r=length(u);vec3 c=vC.rgb;vec4 f=vec4(0.);
 if(k==0){                                   // 불덩이 한 덩이: 속은 하얗고 겉은 검붉게 식으며, 구멍이 뚫리며 흩어짐
  vec2 q=u*1.55+vZ*vec2(3.1,1.7);vec2 wq=vec2(n2(q+t*1.3),n2(q+5.2-t*1.1))-.5;float n=fb(q+wq*1.5),ed=1.02-r*r*1.02+(n-.5)*1.5-t*.85,m=smoothstep(0.,.3,ed);if(m<.01)discard;
  float h=clamp((ed*.62+(n-.42)*1.15)*(1.12-t*1.05)*vC.a,0.,1.),dk=smoothstep(.55,1.,t);vec3 e=ramp(h,c)*(1.-dk*.7);f=vec4(e*m*o,m*o*mix(.72,.5,dk));}
 else if(k==1){float n=n2(vec2(atan(u.y,u.x)*2.6+vZ,1.)),g=exp(-r*r*7.),b=1.-smoothstep(.12,.40,r*(1.25-.6*n));f=vec4((c*vec3(1.2,1.5,2.)*g*.85+vec3(1.3,1.16,.88)*b)*smoothstep(1.,.75,r)*o,b*o*.8);}
 else if(k==2){                              // 불똥: 머리는 하얗고 꼬리는 식음
  float v=u.y*.5+.5,w=pow(v,.7)*pow(1.-v,.12),d=abs(u.x)/max(w,.001),b=exp(-d*d*2.2);f=vec4((mix(c*.7,c*vec3(1.35,1.9,3.),v)*b+vec3(.9,.8,.5)*exp(-d*d*9.)*v*vC.a)*o,0.);}
 else if(k==3){float g=max(0.,1.-r*r);f=vec4(c*g*g*g*(.8+.4*n2(u*2.+vZ))*o,0.);}      // 공기에 번진 불빛
 else if(k==4){                              // 벤 금: 하얀 심지 둘레로 불이 뜯겨 나감
  float x=u.y,th=(1.-x*x),n=fb(vec2(x*5.+vZ,u.x*2.-t*3.)),d=abs(u.x)/max(th,.02),co=smoothstep(.17*(1.-t),0.,d),b=smoothstep(.95,.1,d+(n-.5)*1.3+t*.5)*th;
  f=vec4((ramp(clamp(b*1.15-t*.35,0.,1.),c)*b+vec3(1.35,1.25,1.05)*co*th)*o,(b*.35+co*.5*th)*o);}
 else{float a=atan(u.y,u.x),e=.55+.4*n2(vec2(a*1.6+vZ,2.));if(r>e)discard;float l=dot(u,vec2(-.5,.8));f=vec4((l>.1?vec3(.10,.09,.085):vec3(.028,.027,.03))+c*vC.a*smoothstep(e-.35,e,r),1.)*o;}   // 검은 파편: 가장자리만 달아 있음
 if(f.r+f.g+f.b+f.a<.004)discard;gl_FragColor=f;
 #include <colorspace_fragment>
}`;
  let F = null;
  function on() {
    const b = window.__B3 && window.__B3(); if (!b || !b.scene) return null; if (F && F.b === b) return b;
    const g = new T.InstancedBufferGeometry(), p = new T.PlaneGeometry(1, 1); g.index = p.index; g.setAttribute('position', p.attributes.position); for (const n of ['iP', 'iV', 'iS', 'iC']) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(CFG.max * 4), 4).setUsage(T.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = 14; m.layers.set(window.FEEL3 && FEEL3.L3 || 5); m.name = 'filmFire'; b.scene.add(m);
    F = { b, m, warm: 3, L: [], R: [], last: { A: -9, B: -9 }, slowT: -9, r: V(1, 0, 0), f: V(0, 0, 1) }; return b;
  }
  const put = (k, p, life, o = {}) => { if (F.L.length < CFG.max) F.L.push({ k, p: p.clone(), life, t: -(o.delay || 0), s0: o.s0 ?? 1, s1: o.s1 ?? o.s0 ?? 1, a: o.a ?? 1, v: o.v || null, g: o.g || 0, drag: o.drag || 0, ax: o.ax || null, len: o.len || 0, col: o.col || FIRE, h: o.h ?? 1, rot: o.rot ?? Math.random() * 6.283, roll: o.roll || 0, seed: Math.random() * 40, hold: o.hold ?? .4, bk: o.bk || 0 }); };

  /* 불덩이: dir 쪽 반구로 부풀고 위로 말려 올라감 */
  function ball(p, dir, k, col, A) {
    const C = CFG.ball, n = Math.max(4, Math.round(C.n * A * Math.min(1.3, .55 + k * .5)));
    for (let i = 0; i < n; i++) {
      const d = V(S(), S() * .9 + .18, S()).normalize().addScaledVector(dir, .85).normalize(), u = i / n, s = C.r * k * rnd(.75, 1.35);
      put(K.fire, p.clone().addScaledVector(d, .22 * k * u), rnd(...C.life) * (.75 + .3 * k), { s0: s * .55, s1: s * 2.1, v: d.multiplyScalar(C.v * k * rnd(.25, 1.1)), drag: C.drag, g: 1.6, a: 1, hold: .62, delay: u * .07, roll: S() * 2.4, col, h: rnd(.72, 1.12), bk: 1.5 });   // bk: 식어 가는 불은 기체 뒤로 물러나 윤곽을 가리지 않음
    }
  }
  function shower(p, dir, n, sp, w, col, o = {}) { for (let i = Math.round(n * amt()); i-- > 0;) { const v = V(S(), S(), S()).multiplyScalar(w).add(dir).normalize().multiplyScalar(sp * (.25 + Math.random() * Math.random() * 1.35)); v.y += rnd(0, 2.5); put(K.spark, p, rnd(.35, 1.15) * (o.life || 1), { v, g: -9, drag: 1.5, s0: rnd(.03, .065), len: o.len || .055, col, hold: .45, a: 1.15 }); } }
  function chunks(p, dir, n, col) { for (let i = Math.round(n * amt()); i-- > 0;) { const v = V(S(), S() + .35, S()).normalize().addScaledVector(dir, .5).multiplyScalar(rnd(3, 9)); put(K.chunk, p, rnd(.6, 1.1), { v, g: -11, drag: .6, s0: rnd(.1, .3), col, h: 1.1, roll: S() * 16, hold: .85 }); } }
  /* 전차 피격 폭발(tank-hit.js)이 부름: 사방으로 곧게 뻗는 긴 불똥, 위로 튀는 검은 쇳조각 */
  function sparks(p, n) { if (!on()) return; F.f.setFromMatrixColumn(F.b.cam.matrixWorld, 2); const at = p.clone().addScaledVector(F.f, .4); shower(at, V(0, .25, 0), n * .6, 21, 3, [1, .5, .16], { len: .075, life: .8 }); shower(at, V(0, .5, 0), n * .4, 9, 2.4, FIRE, { len: .03, life: 1.6 }); }
  function plates(p, n) { if (!on()) return; for (let i = Math.round(n * amt()); i-- > 0;) put(K.chunk, p, rnd(.9, 1.5), { v: V(S() * 9, rnd(5, 12), S() * 6), g: -12, drag: .4, s0: rnd(.16, .42), h: .7, roll: S() * 18, hold: .85 }); }
  function burst(p, k) { if (!CFG.on || !on()) return false; ball(p, V(0, .35, 0), k, FIRE, amt()); return true; }
  const core = (p, s, life, col) => put(K.core, p, life, { s0: s * .7, s1: s * 1.15, col, hold: .3, a: .95 });

  /* 탄이나 무기가 몸에 닿은 순간(assembly-3d.html arrive3) */
  function hit(f) {
    const b = CFG.on && on(); if (!b || b.cine || b.reel) return; const e = f.e, w = f.tw, R = b.R[w]; if (!R || R.dead3 || !R.mirror.visible || !/^(pen|bounce|block|shield)$/.test(e.res)) return;
    const melee = e.kind === '근접', big = melee || e.kind === '대구경' || e.kind === '미사일', A = amt(), pen = e.res === 'pen', d = f.to.clone().sub(f.from).setY(0); if (d.lengthSq() < 1e-4) d.set(1, 0, 0); d.normalize();
    F.r.setFromMatrixColumn(b.cam.matrixWorld, 0); F.f.setFromMatrixColumn(b.cam.matrixWorld, 2); const back = d.clone().negate().add(V(0, .25, 0)).normalize(), p = f.to.clone();
    if (!big) { if (pen && Math.random() < .6 * A) { put(K.core, p.clone().addScaledVector(F.f, .35), .07, { s0: .5, s1: .7, a: .7 }); shower(p, back, CFG.sparks.small, 9, 1.1, FIRE, { life: .6 }); } return; }
    if (e.kind === '화학') return;
    const near = b.t - F.last[w], rep = near < .3 ? .7 : 1; F.last[w] = b.t;   // 미사일이 잇달아 맞으면 뒤는 작게: 불이 쌓여 기체를 덮지 않게
    const at = p.clone().addScaledVector(F.f, .5).addScaledVector(back, .15);
    if (melee) {
      const st = f.gn && f.gn.mace && (f.gn.mace.style || 'ram') || 'ram', W = { ...(ARMS[st] || ARMS.ram), ...(e.skill && window.MSKFX && MSKFX.FILM[e.skill]) }, col = W.col || FIRE, k = (pen ? 1 : .55), s = V(-d.z, 0, d.x), v = f.gn && f.gn.sv < 0 ? -1 : 1, sg = b.R[e.who] && b.R[e.who].mirror.scale.x < 0 ? -1 : 1;
      const cut = st === 'sword' ? s.clone().multiplyScalar(-v * .7).add(V(0, -.7, 0)) : st === 'sweep' ? s.clone().multiplyScalar(-sg).add(V(0, -.12, 0)) : st === 'lance' || e.skill === 'sword.deep' || st === 'halberd' && f.gn.hb !== 'chop' ? d.clone() : s.clone().multiplyScalar(-.25 * v).add(V(0, -1, 0)); cut.normalize();
      if (W.cut) { put(K.slash, at, pen ? .3 : .18, { ax: cut, len: W.cut * k, s0: .8 * k, s1: 1.25 * k, col, a: .85, hold: .2 }); shower(at, cut, CFG.sparks.melee * .6 * k, 15, .75, col); }
      core(at, 1.15 * k * (W.core || 1), .1, col); ball(p, W.cut ? cut.clone().lerp(back, .35).normalize() : back, W.ball * k, col, A * .75); shower(at, back, CFG.sparks.melee * (W.cut ? .45 : .9) * k, 12, 1.5, col); if (pen) chunks(p, W.cut ? cut : back, CFG.chunks, col);
      put(K.haze, at, .5, { s0: 5 * k, s1: 7 * k, a: .13, col }); heat(p, CFG.heat.melee * k, col);
      if (pen && window.HITFX && HITFX.burn) HITFX.burn(f, W.cut ? 'cut' : 'burn', W.cut ? 1.15 : .85, cut);
      if (pen && CFG.slow.on && b.t - F.slowT > CFG.slow.cool && !(window.RING3 && RING3.state())) F.slowT = b.t; return;
    }
    const k = (e.kind === '대구경' ? 1 : .95) * (pen ? 1 : .5) * rep; core(at, 1.9 * k, .12, FIRE); ball(at, back, k, FIRE, A); shower(at, back, CFG.sparks.shell * k, 15, 1.25, FIRE); if (pen) chunks(p, back, CFG.chunks * k, FIRE);
    for (let i = Math.round(CFG.embers * A * k); i-- > 0;) put(K.spark, p.clone().add(V(S() * 1.4, S(), S() * 1.4)), rnd(.9, 1.9), { v: V(S() * 2.2, rnd(.4, 2.2), S() * 2.2), g: -.5, drag: .9, s0: rnd(.03, .05), len: .05, a: .9, delay: rnd(.05, .3), hold: .6 });   // 떠다니는 불씨
    put(K.haze, at, .5, { s0: 5.5 * k, s1: 8 * k, a: .13 }); heat(p, CFG.heat.shell * Math.max(.5, k), FIRE); if (pen && window.HITFX && HITFX.burn) HITFX.burn(f, 'burn', .95 * Math.max(.6, k));
  }
  function heat(p, k, col) { if (F.b.bloom) F.b.bloomDip = Math.max(F.b.bloomDip || 0, .3);   // 닿는 순간에는 빛 번짐을 낮춰 하얗게 타지 않게
    if (window.HITFX && HITFX.heat) for (const w of ['A', 'B']) HITFX.heat(w, p, k, col, CFG.heat.T); }

  /* 휘두르는 날: 근접 자취(melee-fx.js)가 모은 자리를 그대로 받아 불길로 한 겹 더 그림 */
  const N = 64;
  function ribbon(b, g) {
    let r = F.R.find(x => x.g === g); if (r) return r; const G = new T.BufferGeometry(), I = []; for (let i = 0; i < N - 1; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    G.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3).setUsage(T.DynamicDrawUsage)); G.setAttribute('q', new T.BufferAttribute(new Float32Array(N * 6), 3).setUsage(T.DynamicDrawUsage)); G.setIndex(I);
    const m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: { col: { value: V(1, 1, 1) }, hot: { value: 1 } }, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 q;varying vec3 v;varying float vN;void main(){v=q;vN=smoothstep(4.,8.,distance(cameraPosition,position));gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: `${NOISE}varying vec3 v;varying float vN;uniform vec3 col;uniform float hot;void main(){float t=v.x,s=v.y,n=fb(vec2(v.z*1.5,s*3.4+t*2.)),e=fb(vec2(v.z*.7+9.,s*9.));   // t 나이, s 안쪽 0 → 날 끝 1, z 지나온 길이
 float m=smoothstep(0.,.3,s+(n-.5)*.7)*smoothstep(1.04,.93,s+(e-.5)*.5*t)*smoothstep(-.05,.38,n*1.25-t*.95),ld=smoothstep(.16,0.,t),tip=smoothstep(.62,.95,s)*(1.-t);
 float h=clamp((.38+.5*tip+.55*ld)*(1.1-t*.8)+(e-.5)*.55,0.,1.);float a=m*(1.-t)*hot*vN;gl_FragColor=vec4(ramp(h,col)*a*1.15,a*.42);
 #include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 13; m.layers.mask = F.m.layers.mask; b.scene.add(m); r = { g, m, G, L: [], d: 0, seen: null }; F.R.push(r); return r;
  }
  function swing(g) {
    const b = CFG.on && on(), L = g.rib && g.rib.L; if (!b || b.cine || !L || !L.length) return; const s = L[L.length - 1], st = g.mace.style, W0 = ARMS[st], W = W0 && g.skA ? { ...W0, hot: W0.hot * .28 } : W0; if (!W) return;   // 근접 기술은 자취가 길어 불길을 옅게(무기와 자세가 보이게)
    const r = ribbon(b, g); if (r.seen === s) return; r.seen = s;
    const z = r.L[r.L.length - 1]; r.d = z ? z.d + z.o.distanceTo(s.o) : 0; if (z && z.o.distanceTo(s.o) > 3) r.L.length = 0; const mid = s.i.clone().lerp(s.o, -.12); r.L.push({ i: mid, o: s.o.clone(), t: 0, d: r.d }); if (r.L.length > N) r.L.shift();
    r.m.material.uniforms.col.value.set(...(W.col || FIRE)); r.m.material.uniforms.hot.value = W.hot; r.W = W;
    if (z && Math.random() < .5 * amt()) { const v = s.o.clone().sub(z.o).multiplyScalar(rnd(3, 9)); if (v.length() > 9) v.setLength(9); put(K.spark, s.o.clone().lerp(s.i, Math.random() * .6), rnd(.25, .6), { v: v.add(V(S() * 2, S() * 2, S() * 2)), g: -5, drag: 2, s0: .035, len: .05, col: W.col || FIRE }); }
  }
  const _v = V(0, 0, 0), _s = V(0, 0, 0), _m = V(0, 0, 0);
  function ribbons(dt, b) {
    for (const r of F.R) {
      r.L = r.L.filter(p => (p.t += dt) < CFG.ribbon); const n = r.L.length; r.m.visible = n > 1 || F.warm > 0; if (n < 2) { r.G.setDrawRange(0, 0); continue; } const P = r.G.attributes.position.array, Q = r.G.attributes.q.array;
      r.L.forEach((p, j) => {
        // 휘두르는 면을 옆에서 보면 불길이 실처럼 얇아지므로, 지나온 길에 수직이고 카메라를 보는 쪽으로 최소 폭(CFG.wide)을 지킴
        _m.copy(r.L[Math.min(n - 1, j + 1)].o).sub(r.L[Math.max(0, j - 1)].o); _v.copy(b.cam.position).sub(p.o); _s.crossVectors(_m, _v); const l = _s.length(); if (l > 1e-4) { _s.multiplyScalar(1 / l); _v.copy(p.i).sub(p.o); const w = _v.dot(_s), sg = p.sg || (p.sg = j && r.L[j - 1].sg || (w < 0 ? -1 : 1)); p.x = Math.max(0, CFG.wide - sg * w) * sg; } else p.x = 0;
        _v.copy(p.i).addScaledVector(_s, p.x); _v.toArray(P, j * 6); p.o.toArray(P, j * 6 + 3); const t = p.t / CFG.ribbon; Q.set([t, 0, p.d, t, 1, p.d], j * 6); }); r.G.setDrawRange(0, (n - 1) * 6); r.G.attributes.position.needsUpdate = r.G.attributes.q.needsUpdate = true;
      const z = r.L[n - 1]; if (z.t < .05) put(K.slash, z.i.clone().lerp(z.o, .55), Math.max(.02, dt * .9), { ax: z.o.clone().sub(z.i).normalize(), len: z.o.distanceTo(z.i) * 1.5, s0: .42, col: r.W.col || FIRE, a: .85 * r.W.hot, hold: 1 });   // 달아오른 날
    }
  }
  if (window.MELEE3) { const t0 = MELEE3.trail; MELEE3.trail = (b, g) => { t0(b, g); swing(g); }; }

  /* 제대로 들어간 순간 잠깐 느려짐: 계산 걸음은 그대로이고 보여 주는 빠르기만 바뀜 */
  function time(b) { if (!CFG.on || !F || F.b !== b) return 1; const C = CFG.slow, u = (b.t - F.slowT) / C.T; if (!(u >= 0 && u < 1) || b.cine) return 1; const z = Math.max(0, (u - (1 - C.back)) / C.back); return C.k + (1 - C.k) * z * z; }

  let tails = null;
  function tick(dt) {
    const rate = Math.max(.05, CFG.on && F && F.b.S ? time(F.b) : 1);
    if (window.BLAST3) { const B = BLAST3.CFG, tk = !!(window.TANK3 && TANK3.CFG.on), [nt, nd] = tk ? CFG.tank : [CFG.tails, CFG.dust]; if (tails && tails.tk !== tk) { Object.assign(B.trails, tails.t); Object.assign(B.dust, tails.d); tails = null; } if (CFG.on && !tails) { tails = { tk, t: { ...B.trails }, d: { ...B.dust } }; for (const k in B.trails) B.trails[k] = Math.min(B.trails[k], nt); for (const k in B.dust) B.dust[k] = Math.round(B.dust[k] * nd); } else if (!CFG.on && tails) { Object.assign(B.trails, tails.t); Object.assign(B.dust, tails.d); tails = null; } }
    if (!CFG.on) { if (F) { F.m.visible = false; F.L.length = 0; for (const r of F.R) { r.m.visible = false; r.L.length = 0; } } return; }
    const b = on(); if (!b) return; F.f.setFromMatrixColumn(b.cam.matrixWorld, 2);
    F.R = F.R.filter(r => { let o = r.g.g; while (o.parent) o = o.parent; if (o === b.scene) return true; r.m.removeFromParent(); r.G.dispose(); r.m.material.dispose(); return false; }); ribbons(dt, b);
    const A = F.m.geometry.attributes, P = A.iP.array, W = A.iV.array, Z = A.iS.array, C = A.iC.array, tall = 2 * Math.tan(b.cam.fov * Math.PI / 360) / (b.cam.zoom || 1); let n = 0;
    F.L = F.L.filter(o => { o.t += o.k === K.core || o.k === K.slash || o.k === K.haze ? dt / rate : dt;   /* 번쩍임은 느려져도 제 시간에 꺼짐: 하얀 화면에서 멈춰 있지 않게 */ if (o.t < 0) return true; if (o.t >= o.life) return false; if (o.v) { o.v.multiplyScalar(Math.exp(-dt * o.drag)); o.v.y += o.g * dt; o.p.addScaledVector(o.v, dt); if (o.p.y < .05 && o.v.y < 0) { o.p.y = .05; o.v.y *= -.35; o.v.x *= .6; o.v.z *= .6; } } if (o.bk) o.p.addScaledVector(F.f, -o.bk * dt * Math.min(1, o.t * 5)); o.rot += o.roll * dt; return true; });
    for (const o of F.L) {
      if (o.t < 0) continue; const u = o.t / o.life, a = o.a * (u < o.hold ? 1 : 1 - (u - o.hold) / (1 - o.hold + 1e-6)), i = n++ * 4; let s = o.s0 + (o.s1 - o.s0) * (1 - (1 - u) * (1 - u) * (1 - u)); if (o.k === K.core) s = Math.min(s, b.cam.position.distanceTo(o.p) * tall * CFG.core);
      let x = o.p.x, y = o.p.y, z = o.p.z; P[i + 3] = o.k; W[i + 3] = o.seed;
      if (o.k === K.spark) { const l = Math.min(o.len, o.t + .012), h = .5 * l; x -= o.v.x * h; y -= o.v.y * h; z -= o.v.z * h; W[i] = o.v.x * l; W[i + 1] = o.v.y * l; W[i + 2] = o.v.z * l; s *= 1 - .5 * u; } else if (o.ax) { W[i] = o.ax.x * o.len; W[i + 1] = o.ax.y * o.len; W[i + 2] = o.ax.z * o.len; } else W[i] = W[i + 1] = W[i + 2] = 0;
      P[i] = x; P[i + 1] = y; P[i + 2] = z; Z[i] = s; Z[i + 1] = o.rot; Z[i + 2] = u; Z[i + 3] = a; C[i] = o.col[0]; C[i + 1] = o.col[1]; C[i + 2] = o.col[2]; C[i + 3] = o.k === K.fire ? o.h : o.h * (1 - u);
    }
    F.m.geometry.instanceCount = n; F.m.visible = n > 0 || F.warm > 0; if (F.warm > 0) F.warm--; if (n) for (const k in A) if (k !== 'position') { A[k].clearUpdateRanges(); A[k].addUpdateRange(0, n * 4); A[k].needsUpdate = true; } F.n = n;
  }
  window.FILM3 = { CFG, ARMS, AMOUNT, phone: PHONE, hit, tick, time, sparks, plates, burst, prep: () => on(), stats: () => F && { n: F.n || 0, ribbons: F.R.length } };
})();
