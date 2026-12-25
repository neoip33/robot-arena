/* 어둠 속 불빛 — 2026-12-25 (윤호 21:45 "이정도는 너도 하지?" 그림 두 장: 비 오는 밤, 안개가 불빛을 머금고 젖은 바닥에 길게 비치는 서울역)
   화면 전용. 승패 계산은 읽지도 바꾸지도 않는다. 빛 번짐을 쓰는 화질('높음')의 어두운 전장에서만, 그린 그림 위에 한 번 더 칠한다(물체를 다시 그리지 않음).
     점마다 깊이로 실제 자리를 구해 ① 불빛에서 먼 곳은 검게 가라앉히고 ② 불빛 가까운 면은 그 색으로 밝히고 ③ 카메라와 그 점 사이의 안개가 머금은 빛을 더하고 ④ 젖은 바닥에는 불빛을 세로로 길게 비춘다.
     빛 = 순간 조명(포구 섬광·폭발) 여섯 + 전장 불·등불 가까운 것 열(live-fx.js의 LIVE3.fires, 전장이 준 map.nightLamps)
   시험장과 3탄에서 기본으로 켜짐. 끄기 &night=0, 3탄은 '새 기능' 창이나 &off=night */
(function () {
  const T = window.THREE; if (!T) return;
  const q = new URLSearchParams(location.search), N = 20;
  const CFG = {
    on: q.get('night') === '0' ? 0 : q.get('night') === '1' || q.has('lab') || window.NEW3 && NEW3.on('night') ? 1 : 0,
    base: .24, lamp: [.42, .3, .5],        // 불빛이 닿지 않는 곳의 밝기
    tint: [.86, .93, 1.12],   // 그늘의 색(차가운 남색)
    far: [16, 70, .3],  // 이 거리부터 이 거리까지 먼 건물이 이 밝기로 가라앉음(창 불빛은 그대로)
    keep: [.3, .85],  // 이보다 밝은 점(창·간판·불)은 어둡게 하지 않음
    bot: [1.5, 3.4, .5],  // 기체 둘레 이 거리 안은 그늘을 덜 지게(기체가 묻히지 않게)
    surf: 1.25, fog: .105, wet: .85,   // 면에 닿는 빛, 안개가 머금는 빛, 바닥에 비친 빛
    flash: [.06, 1.2], fire: .95, reach: [7.5, 4.2],   // 순간 조명 세기 → 빛 세기와 상한, 전장 불 세기, 닿는 거리(순간, 불)
    cap: .62,          // 더하는 빛의 상한: 하얗게 날아가지 않게(폭발 눈부심 상한과 같은 뜻)
  };
  const VS = `varying vec2 u;varying vec3 r;uniform mat4 iV,iP;void main(){u=uv;vec4 p=iP*vec4(position.xy,1.,1.);r=mat3(iV)*(p.xyz/p.w);gl_Position=vec4(position.xy,0.,1.);}`;
  const FS = `uniform sampler2D tDiffuse,tD;uniform vec2 nf;uniform vec3 cam,fwd,tint,far3,bot3,A,B;uniform vec2 keep;uniform vec4 lP[${N}];uniform vec3 lC[${N}];uniform float lF[${N}];uniform int n;uniform float base,surf,fogK,wet,cap,t,k;varying vec2 u;varying vec3 r;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 c=clamp(texture2D(tDiffuse,u).rgb,vec3(0.),vec3(1000.));float d=texture2D(tD,u).r,z=nf.x*nf.y/(nf.y-d*(nf.y-nf.x));vec3 dir=normalize(r);float D=z/max(.05,dot(dir,fwd));vec3 p=cam+dir*D;D=min(D,90.);
 vec3 L=vec3(0.),F=vec3(0.),W=vec3(0.);float gr=smoothstep(.12,.02,abs(p.y))*step(D,89.)*wet;vec2 jt=vec2(0.);
 if(gr>0.){jt=vec2(ns(p.xz*vec2(3.1,3.1)+t*.3)-.5,ns(p.xz*7.3-t*.4)-.5);}
 for(int i=0;i<${N};i++){if(i>=n)break;vec3 q=lP[i].xyz-p;float R=lP[i].w,l=length(q),a=max(0.,1.-l/R);L+=lC[i]*a*a;
  vec3 o=lP[i].xyz-cam;float m=dot(o,dir),H=sqrt(max(.12,dot(o,o)-m*m));F+=lC[i]*lF[i]*(atan((D-m)/H)+atan(m/H))/H*pow(smoothstep(R*2.3,0.,H),3.);   // 안개가 머금은 빛: 시선을 따라 더한 값(적분식)
  if(gr>0.){vec2 v=q.xz,e=dir.xz/max(.001,length(dir.xz));float al=dot(v,e),si=v.x*e.y-v.y*e.x+(jt.x*.9+jt.y*.5)*(.25+.08*max(0.,al)),up=lP[i].y,want=al*(-dir.y)/max(.05,length(dir.xz));   // 반사: 옆으로는 좁고, 깊이로는 길게
   W+=lC[i]*exp(-si*si/(.10+.02*up))*exp(-pow((want-up)/(.55+.55*up+.10*max(0.,al)),2.))*step(0.,al)*smoothstep(R*4.,R,al);}}
 float lu=max(c.r,max(c.g,c.b)),sat=1.-min(c.r,min(c.g,c.b))/max(lu,.001),bright=max(smoothstep(keep.x,keep.y,lu),smoothstep(.03,.16,lu)*smoothstep(.62,.88,sat)*.85),bt=min(length((p-A)*vec3(1.,.7,1.)),length((p-B)*vec3(1.,.7,1.)));
 bright=max(bright,smoothstep(.04,.18,c.r-max(c.g,c.b))*.8);   // 붉은 탐조등 빛줄기는 가라앉히지 않음
 float am=mix(base,base*far3.z,smoothstep(far3.x,far3.y,D));am=max(am,(1.-smoothstep(bot3.x,bot3.y,bt))*bot3.z);
 vec3 x=c*mix(tint*am,vec3(1.),bright);x+=c*min(L*surf,vec3(1.1));
 vec3 g=F*fogK*(.75+.5*ns(dir.xy*5.+vec2(t*.05,0.)))+W*gr*(.35+.65*ns(p.xz*vec2(1.7,1.7)));float G=max(g.r,max(g.g,g.b));g*=cap*(1.-exp(-G/cap))/max(G,1e-4);   // 상한으로 부드럽게 눌림
 x+=g*(1.-.55*bright);float v=dot(u-.5,u-.5);x*=1.-.75*v;gl_FragColor=vec4(mix(c,x,k),1.);}`;
  let W = null;
  const V = () => new T.Vector3();
  /* 화면 합치는 단계에 끼움: 장면 그리기 → 이것 → 빛 번짐 */
  function pass(comp) {
    if (!CFG.on) return null; for (const r of [comp.renderTarget1, comp.renderTarget2]) { r.depthTexture = new T.DepthTexture(r.width, r.height, T.UnsignedIntType); r.depthBuffer = true; }
    const U = { tDiffuse: { value: null }, tD: { value: null }, nf: { value: new T.Vector2() }, iV: { value: new T.Matrix4() }, iP: { value: new T.Matrix4() }, cam: { value: V() }, fwd: { value: V() }, tint: { value: V() }, far3: { value: V() }, bot3: { value: V() }, keep: { value: new T.Vector2() }, A: { value: V() }, B: { value: V() },
      lP: { value: Array.from({ length: N }, () => new T.Vector4()) }, lC: { value: Array.from({ length: N }, V) }, lF: { value: new Float32Array(N) }, n: { value: 0 }, t: { value: 0 }, k: { value: 1 } }; for (const k of ['base', 'surf', 'fogK', 'wet', 'cap']) U[k] = { value: 0 };
    const mat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, depthTest: false, depthWrite: false }), g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
    const m = new T.Mesh(g, mat), S = new T.Scene(), C = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); m.frustumCulled = false; S.add(m);
    W = { U, enabled: false, needsSwap: true, clear: false, renderToScreen: false, setSize() { }, dispose() { mat.dispose(); g.dispose(); }, render(ren, write, read) { U.tDiffuse.value = read.texture; U.tD.value = read.depthTexture; ren.setRenderTarget(write); ren.render(S, C); } }; return W;
  }
  /* 전장의 등불·간판·경광등: 빛 번짐 판을 놓은 자리(maps/kit/map-kit.js glow)를 한 번 읽어 가까운 것끼리 묶음 */
  let LAMP = null;
  function lamps(b) {
    if (LAMP && LAMP.b === b) return LAMP.L; const L = [], root = b.map.root, C = new T.Color(); LAMP = { b, L }; root.updateMatrixWorld(true);
    for (const g of window.GLOW3 || []) { let o = g.parent; while (o && o !== root) o = o.parent; if (!o) continue; g.parent.updateWorldMatrix(true, false); const p = V().set(g.x, g.y, g.z).applyMatrix4(g.parent.matrixWorld), k = g.parent.matrixWorld.getMaxScaleOnAxis(), s = Math.min(g.w, g.h) * k; C.set(g.c); const w = Math.min(1, s * g.a), near = L.find(x => x.p.distanceTo(p) < 1.6);
      if (near) { near.k0 = Math.min(CFG.lamp[1], near.k0 + w * CFG.lamp[0] * .3); continue; } L.push({ p, s: 1.9, k0: Math.min(CFG.lamp[1], w * CFG.lamp[0]), c: [C.r, C.g, C.b], v: 0 }); }
    window.GLOW3 = null; return L;   // 다 읽었으니 비움(전장을 다시 지으면 새로 적힘)
  }
  /* 그리기 직전: 빛 목록과 카메라를 적음 */
  function pre(b) {
    if (!W) return; const F = window.LIVE3 && LIVE3.fires ? LIVE3.fires(b) : null; W.enabled = !!(CFG.on && b.map && !b.reel && F && F.dark > .25); if (!W.enabled) return;
    const U = W.U, G = U.lF.value, c = b.cam, P = U.lP.value, C = U.lC.value; c.updateMatrixWorld(); U.nf.value.set(c.near, c.far); U.iV.value.copy(c.matrixWorld); U.iP.value.copy(c.projectionMatrixInverse); U.cam.value.setFromMatrixPosition(c.matrixWorld); c.getWorldDirection(U.fwd.value); U.t.value = b.t % 500; U.k.value = Math.min(1, F.dark * 1.4);
    U.tint.value.set(...CFG.tint); U.far3.value.set(...CFG.far); U.bot3.value.set(...CFG.bot); U.keep.value.set(...CFG.keep); U.base.value = CFG.base; U.surf.value = CFG.surf; U.fogK.value = CFG.fog; U.wet.value = CFG.wet * (b.map.mood ? b.map.mood.rain ? 1 : .25 : 1); U.cap.value = CFG.cap;
    for (const [k, R] of [['A', b.R.A], ['B', b.R.B]]) { const p = R && !R.dead3 && R.mirror.visible && !(k === 'B' && b.S.A && b.S.A.spot === false) ? R.mirror.position : null; U[k].value.set(p ? p.x : 0, p ? p.y + 1.6 : -99, p ? p.z : 0); }
    let n = 0; for (const l of b.lp || []) if (l.intensity > .3 && !l.userData.idle && n < 6) { const k = Math.min(CFG.flash[1], l.intensity * CFG.flash[0]); G[n] = 1.25; P[n].set(l.position.x, l.position.y, l.position.z, CFG.reach[0]); C[n++].set(l.color.r * k, l.color.g * k, l.color.b * k); }
    const at = U.cam.value, f = U.fwd.value; const all = F.L.concat(lamps(b)); for (const x of all) { const dx = x.p.x - at.x, dy = x.p.y - at.y, dz = x.p.z - at.z, a = dx * f.x + dy * f.y + dz * f.z; x.v = a < -4 ? 1e9 : Math.hypot(dx, dy, dz); }
    for (const x of all.sort((p, q) => p.v / (p.c ? p.k0 + .4 : 1.2) - q.v / (q.c ? q.k0 + .4 : 1.2))) { if (n >= N || x.v > 60) break; const k = (x.k0 || CFG.fire) * (x.c ? 1 : LIVE3.flick(x, b.t)), z = Math.min(1.5, Math.max(.6, x.s / 2.2)), l = x.c || [1, .34, .06]; G[n] = (x.c ? CFG.lamp[2] : 1) * Math.min(1, Math.max(.25, x.v / 14)); P[n].set(x.p.x, x.p.y + .2, x.p.z, CFG.reach[1] * (x.c ? .8 : z)); C[n++].set(l[0] * k, l[1] * k, l[2] * k); }
    U.n.value = n;
  }
  window.NIGHT3 = { CFG, pass, pre, lampCount: () => LAMP && LAMP.L.length, stats: () => W && { on: W.enabled, n: W.U.n.value } };
})();
