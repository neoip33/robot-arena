/* 탄종별 착탄 연출 — 개발 3팀, 2026-12-22 (윤호 "전 탄종 공학 계산 + 약점 슬로우 타격" 지시문)
   전투 계산(battle-sim.js)이 내는 ammoFx 이벤트 하나를 받아 그린다. 승패 계산은 건드리지 않는다.
     AMMO3.hit({who:맞은 쪽 'A'|'B', part:'body'|'legs'|'weapon'|'head'…, ammo:'ap'|'he'|'emp'|'acid'|'fire',
                fx:'pierce'|'bounce'|'blast'|'shock'|'melt'|'heat', dur:초, val:수치})
   그리기 횟수를 늘리지 않는 방법: 얼룩·녹음·달아오름·표면 전기는 기체 재질 셰이더 안에서 칠하고(메쉬를 붙이지 않음),
   불꽃·파편은 이미 있는 점 묶음과 인스턴스 묶음을 쓴다. 새 메쉬는 번개 줄기 묶음 하나뿐이고 전기가 흐를 때만 보인다.
   시간은 모두 전투 화면 시간(dt)을 따라가므로 슬로우 모션이면 함께 느려진다 */
(function () {
  const T = window.THREE; if (!T) return;
  const N = 4;                                              // 기체 하나에 남는 자국 수(오래되고 덜 중요한 것부터 바뀜)
  const CFG = {
    q: { 높음: 1, 보통: .6, 낮음: .25 },                      // 화질별 입자 수
    he: { r: .62, plates: 2, push: .5, stop: .1, blast: [3, 17] },
    emp: { dur: 2, freeze: .5, arcs: { 높음: 5, 보통: 4, 낮음: 2 } },
    acid: { r: .42, wet: 3.5 },
    fire: { r: .55, dur: 4 },
    burst: .5,                                              // 이 시간 안에 같은 부위를 또 맞으면(소구경 점사) 작게
  };
  const K = { acid: 1, hole: 2, scratch: 3, soot: 4, heat: 5 }, KEEP = { 1: 3, 5: 3, 4: 2, 2: 1, 3: 0 };
  const SLOT = ['body', 'legs', 'weapon', 'head', 'shield', 'weapon2', 'weapon3', 'weapon4'];
  const V = (x, y, z) => new T.Vector3(x, y, z), rnd = () => Math.random() - .5;
  let kit = null, B = null, arc = null, later = [], last = {};
  const qk = () => CFG.q[kit.Q] ?? 1;
  const count = n => { const v = n * qk(); return Math.floor(v) + (Math.random() < v % 1 ? 1 : 0) };

  /* ── 기체 재질에 덧칠하는 셰이더 ── */
  const FRAG_HEAD = `
uniform int afN;uniform mat4 afI[${N}];uniform vec4 afS[${N}];uniform vec4 afT[${N}];uniform vec4 afH;uniform vec4 afE;uniform vec3 afC;varying vec3 vAfx;
float afh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float afn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(afh(i),afh(i+vec3(1,0,0)),f.x),mix(afh(i+vec3(0,1,0)),afh(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(afh(i+vec3(0,0,1)),afh(i+vec3(1,0,1)),f.x),mix(afh(i+vec3(0,1,1)),afh(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main() {`;
  // afS = (종류, 세기, 반지름, 씨앗) · afT = (나이, 젖은 정도, 흘러내린 길이, -) · afH = (열 세기, 시간, -, -) · afE = (전기 세기, 퍼진 거리, 시간 칸, -) · afC = 전기가 시작된 자리
  const FRAG_BODY = `
 if(afN>0){float afl=.5+.5*step(.1,normal.y)*.6+.2*normal.y;
  for(int i=0;i<${N};i++){if(i>=afN)break;float kd=afS[i].x,k=afS[i].y,r=afS[i].z;if(k<.01)continue;
   vec3 p=(afI[i]*vec4(vAfx,1.)).xyz;if(abs(p.x)>r*1.6||p.y>r*1.6||p.y<-r*4.)continue;
   float n=afn(p*(3.2/r)+afS[i].w),d=length(p*vec3(1.,1.,.45))/r+(n-.5)*.75;
   if(kd<1.5){                                                     // 부식: 녹색으로 녹고, 아래로 흘러내림
    float g=r*.3,cx=p.x/g+afS[i].w,ci=floor(cx),rr=afh(vec3(ci,afS[i].w,2.)),on=step(.38,rr),L=afT[i].z*rr*r*2.6;
    float fx=(fract(cx)-.5+.16*sin(p.y*9./r*.42+rr*20.))*g,u=clamp(-p.y/max(L,.01),0.,1.),w=g*mix(.34,.12,u)*(.7+.5*rr);
    float dr=max(1.-abs(fx)/w,0.)*step(-L,p.y)*step(p.y,r*.2),bl=max(1.-length(vec2(fx,p.y+L))/(g*.27),0.);      // 흘러내리는 줄기와 끝에 맺힌 방울
    float dh=max(dr,bl)*on*step(abs(ci+.5-afS[i].w)*g,r*.9),n2=afn(p*(8./r)+4.),bh=smoothstep(.98,.6,d+(n2-.5)*.3);
    float h=max(bh*(.45+.55*n2),dh),m=smoothstep(.04,.16,max(bh,dh));                                               // h = 녹은 막의 두께
    float hole=smoothstep(.52,.3,d+(n2-.5)*.7)*(1.-smoothstep(.0,.3,dh)*.7);                                       // 가운데는 도장이 벗겨지고 파인 맨 금속
    vec3 wet=mix(vec3(.05,.20,.03),vec3(.36,.80,.12),smoothstep(.12,.7,h))+vec3(.35,.5,.2)*smoothstep(.78,.9,h),dry=mix(vec3(.05,.07,.03),vec3(.13,.17,.06),h);
    vec3 goo=mix(dry,wet,afT[i].y)*afl*1.15,eat=outgoingLight*vec3(.16,.20,.12)+vec3(.012,.035,.008)*(.4+n2);
    outgoingLight=mix(outgoingLight,mix(goo,eat,hole),m*min(1.,k*1.2)*mix(.82,1.,afT[i].y));}
   else if(kd<2.5){float e=max(0.,1.-afT[i].x/1.6);                 // 관통: 식어 가는 구멍
    outgoingLight*=mix(1.,.35,step(d,.95)*k);outgoingLight=mix(outgoingLight,vec3(.008),step(d,.42)*k);outgoingLight+=vec3(2.2,.62,.10)*step(.42,d)*step(d,.62)*e*k;}
   else if(kd<3.5){float s=abs(p.y-p.x*.35+(n-.5)*r*.2);            // 튕김: 도장이 벗겨진 긁힌 자국
    outgoingLight=mix(outgoingLight,vec3(.62,.66,.72)*afl,step(s,r*.09*(1.-abs(p.x)/r))*step(abs(p.x),r)*k);}
   else if(kd<4.5){float e=max(0.,1.-afT[i].x/2.2);                 // 고폭: 그을음과 가장자리 불씨
    outgoingLight*=mix(1.,mix(.16,.42,step(.62,d)),step(d,1.)*k);outgoingLight+=vec3(2.,.55,.08)*step(.94,d)*step(d,1.)*step(.42,n)*e*k;}
   else{float h=clamp(1.15-d,0.,1.);                               // 화염: 맞은 자리부터 달아오름
    outgoingLight*=mix(vec3(1.),vec3(.9,.4,.3),h*k);outgoingLight+=mix(vec3(.75,.05,.01),vec3(1.35,.42,.06),smoothstep(.55,1.05,h+(afn(p*(5./r)+vec3(0.,-afH.y*1.6,0.))-.5)*.4))*h*k;}
  }}
 if(afH.x>.01){float hn=afn(vAfx*3.+vec3(0.,-afH.y*.9,0.));outgoingLight*=mix(vec3(1.),vec3(1.05,.6,.5),afH.x);outgoingLight+=vec3(.62,.05,.008)*afH.x*(.35+.9*smoothstep(.45,.75,hn));}
 if(afE.x>.01){float dd=distance(vAfx,afC);if(dd<afE.y){float en=afn(vAfx*4.2+afE.z*3.7),en2=afn(vAfx*8.5-afE.z*2.3);
   float ln=max(1.-smoothstep(.012,.05,abs(en-.5)),.7*(1.-smoothstep(.012,.06,abs(en2-.5))));outgoingLight+=(vec3(.35,.85,2.1)*ln+vec3(.015,.05,.16))*afE.x*(.55+.45*smoothstep(afE.y,afE.y*.4,dd));}}
#include <opaque_fragment>`;
  function patch(m, U) {
    if (!m || m.userData.afx || !m.isMeshToonMaterial) return;
    m.userData.afx = 1; const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => {
      prev && prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vAfx;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
 {vec4 aw=vec4(transformed,1.);
 #ifdef USE_BATCHING
  aw=batchingMatrix*aw;
 #endif
 vAfx=(modelMatrix*aw).xyz;}`);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', FRAG_HEAD).replace('#include <opaque_fragment>', FRAG_BODY);
    };
    m.customProgramCacheKey = () => (key ? key.call(m) : '') + '|afx'; m.needsUpdate = true;
  }
  function robot(R) {
    let X = R.afx; if (X) return X;
    const vs = () => Array.from({ length: N }, () => new T.Vector4());
    X = R.afx = { spots: [], heat: 0, heatT: 0, heatMax: 0, sh: 0, shT: 0, frz: 0, t: 0, chk: 0,
      U: { afN: { value: 0 }, afI: { value: Array.from({ length: N }, () => new T.Matrix4()) }, afS: { value: vs() }, afT: { value: vs() }, afH: { value: new T.Vector4() }, afE: { value: new T.Vector4() }, afC: { value: new T.Vector3() } } };
    patchAll(R, X); return X;
  }
  // 파손으로 다시 합쳐진 재질도 따라가도록 1초마다 확인
  function patchAll(R, X) { X.chk = 1; R.mirror.traverse(o => { if (o.isMesh && !o.userData.outline || o.userData.bat) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => patch(m, X.U)) }) }

  /* 자국은 맞은 조각에 붙는다: 다리가 움직이거나 장갑이 떨어져 나가도 같이 움직임 */
  function spot(R, q, p, kind, r) {
    const X = robot(R), same = X.spots.find(s => s.q === q && s.kind === kind && s.wp.distanceTo(p) < r * .9);
    if (same) { same.r = Math.min(r * 1.45, same.r * 1.1); same.t = Math.min(same.t, .25); same.life = Infinity; return same }
    let node = null, bd = 1e9; const c = V(0, 0, 0);
    for (const o of kit.slotMeshes(R, q)) { if (!o.geometry) continue; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const d = o.localToWorld(c.copy(o.geometry.boundingSphere.center)).distanceTo(p); if (d < bd) { bd = d; node = o } }
    if (!node) node = R.bd.g; node.updateWorldMatrix(true, false);
    const at = new T.Matrix4().makeTranslation(p.x, p.y, p.z), s = { q, kind, r, t: 0, life: Infinity, seed: Math.floor(Math.random() * 40), node, loc: node.matrixWorld.clone().invert().multiply(at), wp: p.clone() };
    if (X.spots.length >= N) X.spots.splice(X.spots.reduce((b, o, i) => KEEP[o.kind] < KEEP[X.spots[b].kind] ? i : b, 0), 1);
    X.spots.push(s); return s;
  }

  /* ── 불꽃·연기 ── */
  const add = o => kit.part3(kit.A, { g: 0, t: 0, ...o }), smoke = o => kit.part3(kit.S, { g: 0, t: 0, ...o });
  const C = { hot: [[1, .95, .7], [1, .45, .08]], fire: [[1, .82, .36], [.95, .22, .04]], blue: [[.85, .95, 1], [.2, .5, 1]], acid: [[.75, 1, .45], [.2, .6, .1]], dust: [[.62, .58, .5], [.42, .4, .36]] };
  function spray(p, dir, n, sp, col, size, life, g = -9) { for (let i = count(n); i-- > 0;) { const s = sp * (.4 + Math.random()); add({ x: p.x, y: p.y, z: p.z, vx: dir.x * s + rnd() * sp * .8, vy: dir.y * s + Math.random() * sp * .55, vz: dir.z * s + rnd() * sp * .8, g, life: life * (.6 + Math.random() * .6), size: size * (.7 + Math.random() * .6), col }) } }

  /* ② 고폭: 폭압 고리 → 가까운 장갑판이 뜯겨 날아감 → 바닥 먼지 고리 */
  function blast(R, w, q, p, dir, strong, k) {
    const H = CFG.he; kit.boom3(p.x, p.y, p.z, (strong ? 1 : .6) * (.55 + .45 * k), '대구경');
    spot(R, q, p, K.soot, H.r * (strong ? 1 : .7));
    const nr = Math.round((kit.Q === '낮음' ? 34 : 72) * Math.sqrt(k)); for (let i = 0; i < nr; i++) { const a = i / nr * 6.283, s = 9.5 * (.95 + Math.random() * .1); add({ x: p.x + Math.cos(a) * .3, y: p.y + Math.sin(a) * .3, z: p.z + .3, vx: Math.cos(a) * s, vy: Math.sin(a) * s, vz: 0, life: .24, size: kit.Q === '낮음' ? .62 : .42, grow: .5, a: .6, col: C.hot }) }   // 화면을 마주 보는 폭압 고리
    for (let i = count(26 * k); i-- > 0;) { const a = Math.random() * 6.283, s = 1.5 + Math.random() * 3; add({ x: p.x + Math.cos(a) * .2, y: p.y + Math.sin(a) * .2, z: p.z + .1 + Math.random() * .3, vx: Math.cos(a) * s, vy: Math.sin(a) * s + 1.4, vz: 0, life: .28 + Math.random() * .3, size: .5 + Math.random() * .4, grow: -.55, a: .6, col: C.fire }) }   // 불덩이: 0.5초 안에 사라져 기체를 가리지 않음
    for (let i = count(14 * k); i-- > 0;) { const a = Math.random() * 6.283, s = 6 + Math.random() * 5; add({ x: p.x, y: p.y, z: p.z + .2, vx: Math.cos(a) * s, vy: Math.abs(Math.sin(a)) * s + 1, vz: Math.random() * 2, g: -9, life: .6 + Math.random() * .4, size: .15, col: C.hot }) }   // 멀리 튀는 불똥
    const c = R.mirror.position, nd = count(26 * k); for (let i = 0; i < nd; i++) { const a = i / nd * 6.283, s = 3.6 + Math.random() * 1.6; smoke({ x: c.x + Math.cos(a) * .5, y: .1, z: c.z + Math.sin(a) * .4, vx: Math.cos(a) * s, vy: .25, vz: Math.sin(a) * s * .7, life: .45 + Math.random() * .2, size: .55, grow: 1.2, a: .2, col: C.dust }) }
    kit.chips3(p, dir, Math.ceil(16 * k * Math.max(.4, qk()))); kit.scorch3(p.x + dir.x * .4, p.z, .8 * k);
    R.kb.addScaledVector(V(dir.x, 0, dir.z).normalize(), H.push * k); R.reel = Math.max(R.reel || 0, strong ? 1 : .5);
    if (k > .9) { kit.stop3(H.stop); window.FEEL3 && FEEL3.ult(p) }
    kit.snd(k > .9 ? 'explode.large' : 'explode.small', w);
    if (strong) { plates(R, p, k > .9 ? H.plates : 1); later.push({ t: .04, f: () => kit.phyBlast3(p.x - dir.x * .5, p.y - .3, p.z - .4, H.blast[0], H.blast[1] * k) }) }   // 방금 부서져 떨어진 무기·머리까지 함께 날림
  }
  function plates(R, p, n) {
    const L = []; for (const q in R.glb || {}) { const G = R.glb[q]; if (!G || G.chunk) continue; const all = kit.listPlates(G.g); if (all.length) G.plateN = G.plateN || all.length; for (const o of all) L.push({ G, o, d: o.getWorldPosition(V(0, 0, 0)).distanceTo(p) - (o.getWorldPosition(V(0, 0, 0)).z > R.mirror.position.z ? .5 : 0) }) }
    L.sort((a, b) => a.d - b.d); for (const { G, o } of L.slice(0, n)) {
      const at = new T.Box3().setFromObject(o).getCenter(V(0, 0, 0)), off = kit.nodeOff3(R, G, o, 5, 1.2, 16); (G.off = G.off || []).push(off); R.slotCache = {};   // 떼어 낸 판이 부위 위치 계산(partPoint)에 남으면 조준 원과 탄이 날아가는 조각을 따라감
      const b = off[1].body, d = at.sub(R.mirror.position.clone().setY(at.y - .5)).normalize(); if (b) b.velocity.set(d.x * 5 + rnd() * 2, 5 + Math.random() * 2.5, Math.max(1, d.z * 4) + Math.random())
    }
  }

  /* 이벤트 하나를 받아 그림 */
  function draw(e) {
    const b = kit.B; if (!b) return; const R = b.R[e.who], O = b.R[e.who === 'A' ? 'B' : 'A']; if (!R || R.dead3) return;
    const q = Math.max(0, SLOT.indexOf(e.part)), key = e.who + q + e.ammo, rep = b.t - (last[key] ?? -9) < CFG.burst, k = rep ? .4 : 1; last[key] = b.t;
    const p = kit.partPoint(R, q), dir = R.mirror.position.clone().sub(O.mirror.position).setY(0); if (dir.lengthSq() < 1e-4) dir.set(1, 0, 0); dir.normalize();
    const X = robot(R), back = dir.clone().negate(), ok = e.fx && e.fx !== 'bounce';
    if (e.ammo === 'he') return blast(R, e.who, q, p, dir, e.fx === 'blast', k);
    if (e.ammo === 'emp') {
      const d = (ok ? e.dur || CFG.emp.dur : .5); X.shD = Math.max(X.sh, d); X.sh = X.shD; X.shT = rep ? X.shT : 0; X.shP = { q, hq: ok ? 3 : q }; X.U.afC.value.copy(p); if (ok) X.frz = Math.max(X.frz, CFG.emp.freeze);
      spray(p, back, 22 * k, 4, C.blue, .08, .35); kit.light3(p, 0x6fb4ff, 22 * k, .25); return kit.snd('elem.elec', e.who)
    }
    if (e.ammo === 'acid') {
      const s = spot(R, q, p, K.acid, CFG.acid.r * (ok ? 1 : .6)); s.wet = CFG.acid.wet; spray(p, back, 20 * k, 2.8, C.acid, .11, .5); return kit.snd('hit.chem', e.who)
    }
    if (e.ammo === 'fire') {
      const d = ok ? e.dur || CFG.fire.dur : 1, s = spot(R, q, p, K.heat, CFG.fire.r); s.life = s.t + d + .8; s.dur = d; s.burn = d;
      if (ok) { X.heatT = Math.max(X.heatT, d); X.heatMax = 1 } spray(p, back, 18 * k, 3, C.fire, .16, .4, 2); kit.light3(p, 0xff7a30, 20 * k, .3); return kit.snd('elem.fire', e.who)
    }
    // 철갑·경심: 관통 불꽃과 튕김 줄기는 평소 탄이 이미 그림. 여기서는 자국과 뒤로 빠져나가는 불꽃만 더함
    if (e.fx === 'bounce') { spot(R, q, p, K.scratch, .32); return }
    spot(R, q, p, K.hole, .3); spray(p.clone().addScaledVector(dir, .3), dir, 16 * k, 7, C.hot, .07, .3)
  }

  /* ── 매 화면 ── */
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _z = V(0, 0, 1), _s = V(0, 0, 0), _hc = V(0, 0, 0);
  function arcs(paths) {   // 번개 줄기: 전기가 흐를 때만 보이는 인스턴스 묶음 하나
    if (!paths.length) { if (arc) arc.visible = false; return }
    if (!arc || arc.parent !== kit.B.scene) { arc = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, 0, .5), new T.MeshBasicMaterial({ color: 0x74b8ff, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false }), 96); arc.frustumCulled = false; arc.layers.set(kit.L3); arc.renderOrder = 4; kit.B.scene.add(arc) }
    let n = 0; for (const P of paths) for (let i = 1; i < P.length && n < 96; i++) { const d = P[i].clone().sub(P[i - 1]), l = d.length() || .01; _q.setFromUnitVectors(_z, d.divideScalar(l)); arc.setMatrixAt(n++, _m.compose(P[i - 1], _q, _s.set(P.w || .03, P.w || .03, l))) }
    arc.count = n; arc.visible = true; arc.instanceMatrix.needsUpdate = true
  }
  function bolt(a, b, seg, j) { const P = []; for (let i = 0; i <= seg; i++) { const u = i / seg, k = Math.sin(u * Math.PI); P.push(V(a.x + (b.x - a.x) * u + rnd() * j * k, a.y + (b.y - a.y) * u + rnd() * j * k, a.z + (b.z - a.z) * u + .25 * k + rnd() * j * k)) } return P }
  let bolts = [], boltT = 0;
  function tick(dt) {
    const b = kit.B; if (!b) return; if (B !== b) { B = b; later = []; last = {}; bolts = []; arc = null }
    if (dt <= 0) return; later = later.filter(l => (l.t -= dt) > 0 || (l.f(), false));
    let shock = false; boltT -= dt; const re = boltT <= 0; if (re) { boltT = .055; bolts = [] }
    for (const w of ['A', 'B']) {
      const R = b.R[w], X = R && R.afx; if (!X) continue; X.t += dt; if ((X.chk -= dt) <= 0) patchAll(R, X);
      const U = X.U; X.spots = X.spots.filter(s => (s.t += dt) < s.life);
      X.spots.forEach((s, i) => {
        s.node.updateWorldMatrix(true, false); _m.multiplyMatrices(s.node.matrixWorld, s.loc); s.wp.setFromMatrixPosition(_m); U.afI.value[i].copy(_m).invert();
        let k = Math.min(1, s.t / .06 + .2), r = s.r, wet = 0, drip = 0;
        if (s.kind === K.acid) { s.wet = Math.max(0, s.wet - dt); wet = .22 + .78 * Math.min(1, s.wet / 1.5); r = s.r * (.55 + .45 * Math.min(1, s.t / .5)); drip = 1 - Math.exp(-s.t / 1.1);
          if (!R.dead3 && s.wet > 0 && Math.random() < dt * 9 * qk()) add({ x: s.wp.x + rnd() * r, y: s.wp.y - r * (.6 + drip), z: s.wp.z + .65, vx: 0, vy: -.4, vz: .1, g: -7, life: .5, size: .09, col: C.acid });
          if (!R.dead3 && s.wet > 0 && Math.random() < dt * 5 * qk()) smoke({ x: s.wp.x + rnd() * r, y: s.wp.y + r * .4, z: s.wp.z + .6, vx: rnd() * .2, vy: .7, vz: 0, life: .7, size: .14, grow: 1.6, a: .22, col: [[.6, .78, .5], [.4, .5, .36]] }) }
        if (s.kind === K.heat) { k *= Math.min(1, (s.life - s.t) / .8); s.burn -= dt;
          if (!R.dead3 && s.burn > 0 && b.S && !b.result) { for (let n = count(dt * 90); n-- > 0;) add({ x: s.wp.x + rnd() * r * 1.1, y: s.wp.y + rnd() * r * .6, z: s.wp.z + (Math.random() < .3 ? 0 : .6 + Math.random() * .3), vx: rnd() * .4, vy: 1.7 + Math.random() * 1.7, vz: 0, life: .3 + Math.random() * .28, size: .34 + Math.random() * .22, grow: -.85, a: .5, col: C.fire }) } }
        U.afS.value[i].set(s.kind, k, r, s.seed); U.afT.value[i].set(s.t, wet, drip, 0);
      }); U.afN.value = X.spots.length;
      X.heatT = Math.max(0, X.heatT - dt); X.heat += ((X.heatT > 0 ? Math.min(1, .5 + X.heatT * .3) : 0) - X.heat) * Math.min(1, dt * (X.heatT > 0 ? 2.2 : 1.2)); U.afH.value.set(X.heat * (.85 + .15 * Math.sin(X.t * 5)), X.t, 0, 0);
      X.frz = Math.max(0, X.frz - dt);
      if (X.sh > 0) {
        X.sh = R.dead3 ? 0 : Math.max(0, X.sh - dt); X.shT += dt; const f = Math.min(1, X.sh / .35), first = X.shT < .55 ? 1 : .55; U.afE.value.set(f * first, X.shT * 7, Math.floor(X.shT / .055), 0); shock = true;
        if (re && X.sh > 0) { const a = kit.partPoint(R, X.shP.q), h = kit.partPoint(R, X.shP.hq), n = Math.max(1, Math.round(CFG.emp.arcs[kit.Q] * first)); a.z += .3; h.z += .3; U.afC.value.copy(a);
          for (let i = 0; i < n; i++) { let u = a, v = h; if (i || a.distanceTo(h) < .3) { u = (i % 2 ? a : h).clone(); const g = Math.random() * 6.283, l = .5 + Math.random() * .6; v = u.clone().add(V(Math.cos(g) * l, Math.sin(g) * l, .1)) } const P = bolt(u, v, i ? 4 : 7, i ? .28 : .4); P.w = i ? .022 : .045; bolts.push(P) }
          if (Math.random() < .4) spray(h, V(0, .3, .3), 4, 2.2, C.blue, .06, .3) }
      } else U.afE.value.x = 0;
    }
    arcs(shock ? bolts : [])
  }
  window.AMMO3 = { CFG,
    init(k) { kit = k },
    /* 전투 계산의 ammoFx 이벤트를 그대로 넘기면 됨. 화면 속 탄이 닿는 시간(약 0.06초)만큼 늦게 그림 */
    hit(e) { if (kit) later.push({ t: .06, f: () => draw(e) }) },
    tick(dt) { if (kit) tick(dt) },
    /* 전기에 맞은 직후 몸이 굳음: 걸음·자세 시간을 멈추고 잘게 떨게 함(자리는 전투 계산을 따름) */
    pose(R, t, dt, pose) { const X = R.afx; if (!X || !(X.frz > 0)) { if (X) X.ft = null; return pose(t, dt) } X.ft = X.ft ?? t; pose(X.ft, dt * .1); const j = .02 * Math.min(1, X.frz / .2); R.bd.g.rotation.z += rnd() * j * 2; R.bd.g.position.x += rnd() * j; R.bd.g.rotation.x += .1 },
    reset(R) { if (R) R.afx = null },
    state(w) { const R = kit && kit.B && kit.B.R[w], X = R && R.afx; return X ? { spots: X.spots.map(s => s.kind), heat: +X.heat.toFixed(2), shock: +X.sh.toFixed(2), frozen: X.frz > 0 } : null } };
})();
