/* 저격 조준 레이저 (윤호 2026-12-25 "너무 어설퍼, 조준되는 위치까지 레이저를 쏘던가")
   옥상에 올라선 4족의 조준을 보여 주는 화면 전용 연출. 명중·조준 시간·승패는 건드리지 않음.
   - 실제로 쏘는 총구에서 시작해 상대 몸통에서 끝남. 사이에 건물이 있으면 그 벽에서 끊기고 점만 남음
   - 발사가 가까울수록 굵고 밝아지고 조준 고리가 조여듦. 쏘는 순간 짧게 번쩍이고 꺼졌다가 다시 조준
   - 상대가 나를 노리면 붉은색, 내가 노리면 청록색
   - 내가 상대를 못 찾은 동안은 상대 레이저의 끝부분만 보여 줌(전부 그리면 숨은 자리가 드러남)
   두 기체의 빛줄기·조준점·조준경을 한 번에 그림(그리기 1회). assembly-3d.html이 자세를 잡은 뒤 LASER3.tick(b,dt)를 부름 */
(function () {
  'use strict';
  const CFG = { on: true, w: .13, ring: 1.15, lens: .5,      // 빛줄기 반폭·조준 고리·조준경 빛의 크기(3D 칸, 1m = .41칸)
    lead: 1.2, off: .3, flash: .14,                          // 발사 몇 초 전부터 조여드는지, 쏜 뒤 꺼져 있는 시간, 발사 번쩍임 길이
    sway: .38, follow: 13, beat: [1.2, 8], dip: .24,         // 조준이 덜 됐을 때의 흔들림, 따라가는 빠르기, 깜빡임(1초 횟수: 처음, 직전)과 깊이(광과민 주의로 얕게)
    tail: 5, foe: [1.35, .05, .025], me: [.03, .8, 1] };
  const RANK = { 대구경: 0, 미사일: 1, 소구경: 2, 화학: 3 }, KINDS = 3;
  let T = null, F = null, hitC = null;

  const VS = `attribute vec3 iA,iB;attribute vec4 iC,iD;uniform vec2 uV;varying vec4 vC,vD;varying vec3 vP;varying float vL;
  void main(){vC=iC;vD=iD;float k=iD.x,h=uV.y*.5;
   if(iC.a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
   if(k<.5){vec3 a=(viewMatrix*vec4(iA,1.)).xyz,b=(viewMatrix*vec4(iB,1.)).xyz;float len=length(b-a),n=-.3,s=0.,e=1.;
    if(a.z>n&&b.z>n){gl_Position=vec4(2.,2.,2.,1.);return;}
    if(a.z>n)s=(n-a.z)/(b.z-a.z);else if(b.z>n)e=(n-a.z)/(b.z-a.z);
    float u=mix(s,e,position.y*.5+.5);vec4 ca=projectionMatrix*vec4(mix(a,b,s),1.),cb=projectionMatrix*vec4(mix(a,b,e),1.),c=projectionMatrix*vec4(mix(a,b,u),1.);
    vec2 d=(cb.xy/cb.w-ca.xy/ca.w)*uV;d=length(d)>1e-4?normalize(d):vec2(1.,0.);
    float px=max(iD.w*projectionMatrix[1][1]*h/c.w,5.);c.xy+=vec2(-d.y,d.x)*position.x*px/(uV*.5)*c.w;
    vP=vec3(position.x,u,px);vL=u*len;gl_Position=c;}
   else{vec3 v=(viewMatrix*vec4(iB,1.)).xyz;float l=length(v);v*=max(.1,1.-iA.x/l);vec4 c=projectionMatrix*vec4(v,1.);
    float px=max(iD.w*projectionMatrix[1][1]*h/c.w,k<1.5?13.:7.);c.xy+=position.xy*px/(uV*.5)*c.w;vP=vec3(position.xy,px);vL=iA.y;gl_Position=c;}}`;
  const FS = `uniform float uT;varying vec4 vC,vD;varying vec3 vP;varying float vL;
  float hs(float n){return fract(sin(n*127.1)*43758.5);}
  float ns(float x){float i=floor(x),f=fract(x);return mix(hs(i),hs(i+1.),f*f*(3.-2.*f));}
  void main(){float a=0.,hot=0.,px=vP.z,q=vD.y,fl=vD.z;
   if(vD.x<.5){float x=abs(vP.x)*px,co=max(px*(.13+.1*q+.08*fl),.85),core=exp(-x*x/(co*co)),h=max(0.,1.-abs(vP.x));
    float air=.45+.75*ns(vL*1.7-uT*1.1)*ns(vL*.43+uT*.35);            // 공기 중 먼지·비에 걸려 고르지 않은 빛
    float mote=step(.93,hs(floor(vL*5.-uT*1.6)))*pow(sin(fract(vL*5.-uT*1.6)*3.1416),2.)*h*h*.5;               // 빛줄기를 지나는 알갱이
    a=core*(.62+.38*q)+h*h*(.2+.16*q+.12*fl)*air+mote;hot=core*(.35+.4*q+fl);}
   else if(vD.x<1.5){vec2 p=vP.xy;float r=length(p),w=max(.035,1.1/px),d=exp(-r*r/max(.0045,5./(px*px)));
    a=d*1.2+exp(-r*r*26.)*.38;hot=d*.8;
    if(q>=0.){float R=mix(.86,.34,q),ring=smoothstep(w*1.6,w*.4,abs(r-R)),an=atan(p.y,p.x)+(1.-q)*1.3,seg=smoothstep(.18,.3,abs(sin(an*2.)));
     vec2 c=abs(vec2(cos(an),sin(an))*r);float t=min(c.x,c.y),m=max(c.x,c.y),tick=smoothstep(w*1.5,w*.4,t)*step(R-.02,m)*step(m,R+.13);
     a+=ring*seg*(.5+.4*q)+tick*.9;hot+=tick*q*.4;}
    a*=1.+fl;}
   else{vec2 p=abs(vP.xy);float r=length(p),g=vL,s=max(.03,.9/px);
    a=exp(-r*r*60.)*(.7+.5*q)+exp(-r*r*9.)*.22*(1.-smoothstep(.7,1.,r));hot=exp(-r*r*90.);
    float st=(exp(-p.y/s)*max(0.,1.-p.x)+exp(-p.x/s)*max(0.,.6-p.y))*max(g,fl);a+=st*.8;hot+=st;}
   a*=vC.a;if(a<.004)discard;vec3 col=mix(vC.rgb,vec3(1.5,1.35,1.25),clamp(hot,0.,1.)*.62);
   gl_FragColor=vec4(col*a,min(1.,a)*.6);
   #include <colorspace_fragment>
  }`;

  function setup(b) {
    if (F) { F.m.removeFromParent(); F.m.geometry.dispose(); F.m.material.dispose(); }
    const n = KINDS * 2, g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
    const at = {}; for (const [k, s] of [['iA', 3], ['iB', 3], ['iC', 4], ['iD', 4]]) { at[k] = new T.InstancedBufferAttribute(new Float32Array(n * s), s); at[k].setUsage(T.DynamicDrawUsage); g.setAttribute(k, at[k]); }
    const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { uT: { value: 0 }, uV: { value: new T.Vector2(1, 1) } }, transparent: true, depthWrite: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
    m.frustumCulled = false; m.renderOrder = 8; m.layers.set(window.FEEL3 && FEEL3.L3 || 5); b.scene.add(m);
    F = { b, m, at, t: 0, st: { A: null, B: null } };
  }
  function put(i, a, b, col, al, kind, q, fl, w) {
    F.at.iA.setXYZ(i, a.x, a.y, a.z); F.at.iB.setXYZ(i, b.x, b.y, b.z); F.at.iC.setXYZW(i, col[0], col[1], col[2], al); F.at.iD.setXYZW(i, kind, q, fl, w);
  }
  /* 조준에 쓰는 무기: 살아 있는 것 중 대구경 → 미사일 → 기관포 순 */
  function pick(R, B) {
    let o = null; for (const g of B.guns) { const i = window.RA.SIM.GUN_PARTS.indexOf(g.part), G = R.guns[i], k = RANK[g.w.kind]; if (k == null || !(B.hp[g.part] > 0) || !G || !G.g.visible) continue; if (!o || k < o.k) o = { g, G, k }; }
    return o;
  }
  /* m→to 선분이 처음 닿는 건물의 벽까지의 비율(없으면 1). 자기가 올라선 건물은 안에서 시작하므로 빠짐 */
  function wallAt(S, m, to) {
    const C = window.RA.SIM.C, K = .41; let best = 1; hitC = null;
    for (const c of S.covers || []) {
      if (c.hp <= 0) continue; const w = (c.w || c.r * 2) * K / 2, d = (c.d || c.r * 2) * K / 2, x = (c.x - C.arena / 2) * K, z = (c.y - C.depth / 2) * K, h = (c.tall || 3) * K * (c.max && c.hp <= c.max * .33 ? C.halfCover : 1);   // 반쯤 무너진 건물은 낮아진 만큼만 막음
      let t0 = 0, t1 = 1, ok = true;
      for (const [p, v, lo, hi] of [[m.x, to.x - m.x, x - w, x + w], [m.z, to.z - m.z, z - d, z + d], [m.y, to.y - m.y, -1, h]]) {
        if (Math.abs(v) < 1e-6) { if (p < lo || p > hi) { ok = false; break; } continue; }
        const a = (lo - p) / v, e = (hi - p) / v; t0 = Math.max(t0, Math.min(a, e)); t1 = Math.min(t1, Math.max(a, e)); if (t0 > t1) { ok = false; break; }
      }
      if (ok && t0 > 1e-4 && t0 < best) { best = t0; hitC = c.id; }
    }
    return best;
  }
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

  function one(b, w, dt, base) {
    const S = b.S, B = S[w], o = w === 'A' ? 'B' : 'A', E = S[o], R = b.R[w], X = b.R[o], blank = () => { for (let i = 0; i < KINDS; i++) F.at.iC.setW(base + i, 0); };
    if (!CFG.on || !R || !X || !B || !E || b.cine || S.over || B.dead || R.dead3 || E.dead || X.dead3 || !(B.roof && B.roof.ph === 'on')) { F.st[w] = null; return blank(); }
    const P = pick(R, B), seen = B.spot !== false, last = B.last; if (!P || (!seen && !last)) { F.st[w] = null; return blank(); }
    const C = window.RA.SIM.C, g = P.g, hk = X.hk || 1, mz = P.G.br.localToWorld(new T.Vector3(0, 0, .8));
    let st = F.st[w]; if (!st || st.part !== g.part) st = F.st[w] = { part: g.part, to: null, cd: g.cd, ammo: g.ammo, fl: 0, off: 0, in: 0, ph: 0, gl: .3, u: 0 };
    // 노리는 자리: 보이면 상대 몸통, 놓쳤으면 마지막으로 본 자리
    const want = seen ? X.bd.g.getWorldPosition(new T.Vector3()) : new T.Vector3((last.x - C.arena / 2) * .41, 1.4, (last.y - C.depth / 2) * .41);
    if (!st.to || st.to.distanceTo(want) > 12) st.to = want.clone(); else st.to.lerp(want, 1 - Math.exp(-dt * CFG.follow));
    // 발사까지 남은 시간 → 조여드는 정도 u(0~1)
    const slow = g.w.rof < 1.5, shot = slow && (g.ammo < st.ammo || g.cd > st.cd + .2); st.cd = g.cd; st.ammo = g.ammo;
    if (shot) { st.fl = 1; st.off = CFG.off; } else st.fl = Math.max(0, st.fl - dt / CFG.flash);
    if (st.fl <= 0) st.off = Math.max(0, st.off - dt); st.in = st.off > 0 ? 0 : Math.min(1, st.in + dt / .25);
    const turned = Math.abs(wrap(Math.atan2(E.y - B.y, E.x - B.x) - B.hT)) * 57.3 <= C.fireArc, far = Math.hypot(E.x - B.x, E.y - B.y) > g.w.range * 2.2 * C.roof.range, load = g.reloadT > 0;
    let u = !seen || far || load ? 0 : slow ? Math.max(0, Math.min(1, 1 - g.cd / CFG.lead)) : .45; if (!turned) u = Math.min(u, .4);
    if (st.fl > 0) st.u = u = 1;   // 쏘는 순간에는 다 조여든 모습 그대로 번쩍임
    st.u = u > st.u ? Math.min(u, st.u + dt * 5) : Math.max(u, st.u - dt * 6); u = st.u;
    st.ph += dt * (CFG.beat[0] + (CFG.beat[1] - CFG.beat[0]) * u * u) * 6.283;
    const sw = CFG.sway * (1 - u) * (seen ? 1 : 3), t = F.t, to = st.to.clone(); to.x += Math.sin(t * 1.9) * sw; to.y += Math.sin(t * 2.7 + 1) * sw * .5; to.z += Math.cos(t * 1.6) * sw;
    const hit = wallAt(S, mz, to), wall = hit < .999, end = wall ? mz.clone().lerp(to, hit) : to, dir = end.clone().sub(mz), len = dir.length(); if (len < 1) return blank(); dir.divideScalar(len);
    const fired = st.fl > 0, beat = 1 - CFG.dip * (.3 + .7 * u) * (.5 + .5 * Math.sin(st.ph)), al = (fired ? .6 + .7 * st.fl : st.in * (.5 + .55 * u) * beat) * (load ? .6 : 1) * (seen ? 1 : .55), col = w === 'A' ? CFG.me : CFG.foe;
    const blind = w === 'B' && (S.A.spot === false || B.hid), a = blind ? end.clone().addScaledVector(dir, -Math.min(len, CFG.tail)) : mz, i = base;
    put(i, a, end, col, blind ? al * .55 : al, 0, u, st.fl, CFG.w * (1 + .7 * u + .3 * st.fl));
    // 조준점은 몸속이 아니라 겉에: 시선 쪽으로 당겨 그림(x = 당기는 거리)
    const dot = wall || !seen ? end : end.clone().addScaledVector(dir, -.5 * hk); put(i + 1, { x: wall ? .25 : 1.5 * hk, y: 0, z: 0 }, dot, col, al, 1, wall || !seen ? -1 : u, st.fl, CFG.ring * (wall || !seen ? .7 : hk));
    st.gl -= dt; if (st.gl < -.16) st.gl = 1.3 - .7 * u; put(i + 2, { x: .3, y: st.gl < 0 ? Math.sin(-st.gl / .16 * 3.14) : 0, z: 0 }, mz, col, blind ? 0 : Math.max(.5, al), 2, u, st.fl, CFG.lens * (R.hk || 1));
    st.info = { from: mz, end, wall: wall && hitC, u, al, seen, blind, fl: st.fl };
  }

  window.LASER3 = { CFG,
    tick(b, dt) {
      T = window.THREE; if (!T || !b || !b.S || !b.scene || !b.R || !window.RA) return; if (!F || F.b !== b) setup(b);   // 첫 장에 만들어 두어 전투 중에 새 셰이더를 만들지 않음
      F.t += dt; F.m.material.uniforms.uT.value = F.t; b.ren.getDrawingBufferSize(F.m.material.uniforms.uV.value);
      one(b, 'A', dt, 0); one(b, 'B', dt, KINDS); for (const k in F.at) F.at[k].needsUpdate = true;
    },
    state: () => F && { A: F.st.A && F.st.A.info, B: F.st.B && F.st.B.info } };
})();
