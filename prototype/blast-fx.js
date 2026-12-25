/* 폭발·관통·전기 연출 — 개발 3팀, 2026-12-22 (윤호 "빗속 불꽃 반사 · 긴 스파크 · 섬광 폭발" 지시문과 기준 그림 3장)
     BLAST3.boom(p,r,{chem})      하얀 섬광 구체 → 얇은 충격파 → 만화풍 불꽃 조각 → 사방으로 뻗는 흰 연기 꼬리(끝에 달아오른 파편, 바닥에 닿으면 물보라)
     BLAST3.blast(p,R,{at})       반경 폭발: 충격파와 바닥 먼지가 정확히 R(3D 칸 = m×0.41)까지 퍼짐. at=[함께 부서진 엄폐물 자리]
     BLAST3.pierce(p,dir,k)       관통: 탄이 온 쪽으로 뿜는 불줄기 + 길게 늘어난 스파크 + 붓 느낌 충격 고리 + 집중선
     BLAST3.shock(p,k)            전기: 흰 섬광 + 동심원 고리 2겹 + 바깥으로 뻗는 번개
     BLAST3.bolts(경로들)          이번 화면에 그릴 번개(매 화면 다시 넘김)   BLAST3.glow(p,색,세기,크기,수명) 젖은 바닥 반사
   그리기 횟수: 빛나는 것 전부가 인스턴스 묶음 1번, 연기 1번. 켜져 있을 때만 그린다.
   시간은 전투 화면 시간(dt)을 따라가 슬로우 모션이면 함께 느려진다. 승패 계산은 건드리지 않는다 */
(function () {
  const T = window.THREE; if (!T) return;
  const CFG = {
    max: 1100, puffs: 1000,
    q: { 높음: 1, 보통: .7, 낮음: .4 },              // 화질별 스파크 수
    trails: { 높음: 9, 보통: 8, 낮음: 5 },           // 연기 꼬리 줄 수
    flash: .11,                                     // 섬광 구체가 하얗게 꽉 찬 시간(초)
    trailLife: 1.25,
    bot: 3.3,                                       // 로봇 키(3D 칸): 이 크기 안쪽 연기는 기체 뒤로 물러남
    thin: .0042,                                    // 스파크·번개·예광탄의 최소 굵기(화면 높이 기준, 1080 화면에서 약 2.3점): 카메라가 멀어져도 실처럼 사라지지 않게
    // 3탄 눈부심 막기(2026-12-25 윤호 제보 "이건 오류같아": 약점 직격 때 기체가 하얀 빛에 묻힘). 섬광·번짐은 보이는 화면 높이의 이 비율까지만 커지고, 하얀 시간은 hold만큼, 같은 자리에서 잇달아 터지면 again배, 젖은 바닥에 비친 빛 floor배, 불똥 spark배, 불줄기 jet배
    glare: window.S3 ? { core: .42, soft: .5, a: .75, hold: .25, again: .45, floor: .3, spark: .7, jet: .55 } : null,
    dust: { 높음: 64, 보통: 46, 낮음: 26 }, rocks: { 높음: 30, 보통: 20, 낮음: 12 },
  };
  const V = (x, y, z) => new T.Vector3(x, y, z), R = Math.random, S = () => R() - .5;
  // 묶음 하나에서 모양을 고르는 번호
  const K = { core: 0, ring: 1, halo: 2, brush: 3, flame: 4, spark: 5, splash: 6, refl: 7, bolt: 8, jet: 9, ripple: 10, focus: 11, soft: 12, wave: 13, rock: 14 };
  const HOT = [1, .42, .07], GOLD = [1, .62, .16], WHITE = [1, 1, 1], BLUE = [.10, .42, 1];

  const NOISE = `float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
  /* iP=(자리, 번호) iV=(방향·길이, 씨앗) iS=(폭, 높이, 나이 0~1, 진하기) iC=(색, 회전) */
  const VERT = `attribute vec4 iP,iV,iS,iC;varying vec2 u;varying vec4 vS,vC;varying float vK,vZ,vA;
void main(){int k=int(iP.w+.5);u=position.xy*2.;vS=iS;vC=iC;vK=iP.w;vZ=iV.w;vA=1.;vec3 w=iP.xyz;
 vec3 cr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 if(k==11){vec4 c=projectionMatrix*viewMatrix*vec4(w,1.);vC.xy=c.xy/c.w;vA=projectionMatrix[1][1]/projectionMatrix[0][0];gl_Position=vec4(u,0.,1.);return;}
 if(k==5||k==8||k==9){vec3 a=iV.xyz,d=normalize(cameraPosition-w),s=normalize(cross(a,d)+1e-5);float mw=distance(cameraPosition,w)*THIN/projectionMatrix[1][1];w+=a*(position.y+.5)+s*position.x*max(iS.x,mw*(k==8?2.4:1.));}
 else if(k==3){vec3 n=normalize(iV.xyz),t=normalize(cross(n,vec3(0.,1.,.01))),b=cross(n,t);w+=(t*position.x+b*position.y)*iS.x;}
 else if(k==7){vec3 a=vec3(cameraPosition.x-w.x,0.,cameraPosition.z-w.z);a=normalize(a);vec3 s=vec3(-a.z,0.,a.x);w+=s*position.x*iS.x+a*(position.y+.5)*iS.y;}
 else if(k==10||k==13){w+=vec3(position.x,0.,position.y)*iS.x;}
 else if(k==6){w+=(cr*position.x*iS.x)+vec3(0.,1.,0.)*(position.y+.5)*iS.y;}
 else{float c=cos(iC.w),s=sin(iC.w);vec2 q=vec2(position.x*iS.x,position.y*iS.y);w+=cr*(q.x*c-q.y*s)+cu*(q.x*s+q.y*c);}
 vec4 mv=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mv;}`;
  const FRAG = `${NOISE}varying vec2 u;varying vec4 vS,vC;varying float vK,vZ,vA;
const float PI=3.14159265;
void main(){int k=int(vK+.5);float t=vS.z,o=vS.w,r=length(u),a=atan(u.y,u.x);vec3 c=vC.rgb;vec4 f=vec4(0.);
 if(k==0){                                                          // 섬광 구체 + 방사 광선
  float N=30.,s=(a/PI*.5+.5)*N+vZ,i=floor(s),q=abs(fract(s)-.5),L=.40+.60*pow(h1(i+vZ*7.),1.8);
  float ray=smoothstep(.5*(1.-r/L),.0,q*(1.+r*2.))*step(r,L),edge=(.25+.03*h1(i*3.+vZ))*(1.-.45*smoothstep(.45,1.,t));
  float ball=1.-smoothstep(edge-.02,edge+.03,r),halo=exp(-r*r*11.);
  f=vec4(min(vec3(1.35),c*halo*.75+mix(c,vec3(1.),.55)*ray*1.15*(1.-r)+vec3(1.35)*ball)*o,ball*o);}
 else if(k==1){                                                     // 얇고 큰 흰 충격파
  float w=.010+.013*n2(vec2(a*2.+vZ,1.)),g=smoothstep(w,w*.3,abs(r-.93)),br=.55+.45*n2(vec2(a*3.+vZ*3.,4.));
  float in1=smoothstep(.55,.93,r)*step(r,.93)*.05;f=vec4(c*(g*br+in1)*o,g*br*o*.5);}
 else if(k==2){                                                     // 전기 고리: 청록에서 보라로 도는 부드러운 띠
  float g=exp(-pow((r-.86)/.045,2.)),g2=exp(-pow((r-.86)/.11,2.))*.35;vec3 h=mix(vec3(.25,.95,1.),vec3(.72,.5,1.),.5+.5*sin(a*2.+vZ));
  f=vec4((h*(g+g2)*.8+vec3(1.)*exp(-pow((r-.875)/.012,2.))*.3)*o,g*.2*o);}
 else if(k==3){                                                     // 붓으로 그은 충격 고리: 굵기가 바뀌고 끝이 갈라짐
  float m=n2(vec2(a*1.3+vZ,2.)),gap=smoothstep(.22,.42,n2(vec2(a*.9+vZ*2.,7.))+.18-t*.45),w=(.03+.10*m)*gap,rr=r-.80-.05*n2(vec2(a*7.+vZ,r*2.));
  float g=smoothstep(w+.001,w*.55,abs(rr))*step(.012,w)*step(r,1.),st=step(.35+t*.5,n2(vec2(a*1.5,r*60.+vZ)));float sp=smoothstep(.09,.0,abs(fract(a*3.8+vZ)-.5)*r*(1.+7.*(r-.8)))*step(.8,r)*step(h1(floor(a*3.8+vZ)),.55)*gap;
  float al=max(g*mix(1.,st,.55),sp*step(r,1.))*o;f=vec4(vec3(.80,.76,.70)*al,al*.9);}
 else if(k==4){                                                     // 만화풍 불꽃 조각: 휜 띠에서 뾰족한 혀가 바깥으로
  float x=u.x,b=x*x*-.45,tri=abs(fract(x*1.9+vZ)-.5)*2.,id=floor(x*1.9+vZ),h=(1.-pow(abs(x),1.6))*(.22+.95*pow(tri,1.5)*(.45+.75*h1(id+vZ)));
  float lo=-.52+b+.24*(1.-abs(x))*n2(vec2(x*4.+vZ,3.)),up=-.42+b+h*(1.-t*.4);float d=min(u.y-lo,up-u.y);d=min(d,(1.-abs(x))*.5);
  d-=t*t*.35*n2(u*4.+vZ);if(d<=0.)discard;f=vec4(mix(mix(vec3(.95,.27,.03),vec3(1.,.55,.08),smoothstep(.05,.12,d)),vec3(1.1,.98,.50),smoothstep(.14,.27,d))*o,o);}
 else if(k==5){                                                     // 스파크 줄기: 앞이 뾰족하고 뒤로 가늘어짐
  float v=clamp(u.y*.5+.5,0.,1.),w=pow(v,.75)*pow(1.-v,.18)*1.05,d=abs(u.x)/max(w,.001),b=smoothstep(1.,.75,d),co=smoothstep(.6,.1,d)*smoothstep(.2,.85,v);
  f=vec4((c*b*(.85+.55*v)+vec3(.55,.62,.36)*co)*o,b*.55*o);}
 else if(k==9){                                                     // 불줄기: 뿌리는 하얗고 끝은 갈라져 흩어짐
  float v=clamp(u.y*.5+.5,0.,1.),w=mix(.16,.95,pow(v,.8)),d=abs(u.x)/w,n=n2(vec2(u.x*7.+vZ,v*2.2-t*3.)),n3=n2(vec2(u.x*19.+vZ*2.,v*2.-t*4.));
  float b=smoothstep(1.,.45,d+.5*n)*smoothstep(1.,.25,v+(n3-.35)*.7),co=smoothstep(.55,.0,d+v*.75);
  f=vec4((mix(vec3(1.2,.34,.05),vec3(1.4,.80,.26),smoothstep(.35,.9,b*(.5+n3)))*b+vec3(1.3,1.2,.9)*co)*o,b*.55*o);}
 else if(k==6){                                                     // 물보라: 왕관처럼 솟는 뾰족한 흰 물줄기
  vec2 q=vec2(u.x,u.y*.5+.5);float an=atan(q.y,q.x),rr=length(q*vec2(1.,1.05)),s=an*3.2+vZ,i=floor(s),L=(.45+.55*h1(i+vZ*3.))*(1.-t*.35),d=abs(fract(s)-.5)*2.;
  float in1=smoothstep(.0,.08,L*(1.-d*.85)-rr)*step(t*t*.9,rr+.1+n2(q*9.+vZ)*.3);if(in1<.05)discard;float sh=.68+.32*step(.3,1.-d);f=vec4(vec3(.86,.90,.95)*sh*in1*o,in1*o*.92);}
 else if(k==7){                                                     // 젖은 바닥에 비친 빛: 보는 쪽으로 길게, 가로로 잘게 끊김
  float v=clamp(u.y*.5+.5,0.,1.),w=mix(.35,1.,v),x=u.x/w,g=exp(-x*x*3.6)*smoothstep(0.,.05,v)*pow(1.-v,1.15);
  float n=n2(vec2(u.x*2.6+vZ,v*vS.y*5.5+vZ*3.)),nn=n2(vec2(u.x*9.+vZ,v*vS.y*17.)),b=smoothstep(.30,.62,n*.72+nn*.36+.12*(1.-v));
  float co=exp(-x*x*16.)*b;f=vec4((c*g*(b*1.25+.16)+mix(c,vec3(1.,.95,.85),.6)*co*g*.9)*o,0.);}
 else if(k==8){float d=abs(u.x),co=smoothstep(.20,.10,d),g=exp(-d*d*8.);f=vec4((vec3(.92,1.02,1.1)*co+c*g*.85)*o,co*o*.8);}   // 번개 마디
 else if(k==10){float g=smoothstep(.09,.0,abs(r-.25-.7*t))+.6*smoothstep(.07,.0,abs(r-.1-.5*t));f=vec4(c*g*o*(1.-t),0.);}      // 빗방울·파편 물결
 else if(k==13){                                                    // 바닥을 훑는 충격파: 가장자리(반경)가 또렷하고 안쪽은 빛이 번짐
  float n=n2(vec2(a*5.+vZ,2.)),w=.018+.02*n,g=smoothstep(w,w*.25,abs(r-.955)),in1=smoothstep(.25,.95,r)*step(r,.955)*(.10+.16*n2(vec2(a*9.+vZ,r*3.)));f=vec4(c*(g*1.1+in1)*o,g*o*.35);}
 else if(k==14){                                                    // 콘크리트 조각: 각진 덩이, 왼쪽 위 빛 3단
  float s=a/PI*.5+.5,i=floor(s*5.),e=.45+.5*h1(i+floor(vZ)),e2=.45+.5*h1(mod(i+1.,5.)+floor(vZ)),q=fract(s*5.),ed=e*e2/(e*q+e2*(1.-q)+.0001)*.97;if(r>ed)discard;
  float an=a+vC.w,l=sin(an+.6)*r*1.1+(h1(i+vZ)-.5)*.5;vec3 b=r>ed-.09?vec3(.035,.04,.05):l>.25?vC.rgb:l>-.2?vC.rgb*.58:vC.rgb*.32;f=vec4(b*o,o);}
 else if(k==11){                                                    // 집중선: 화면 가장자리에서 맞은 곳으로
  vec2 q=(u-vC.xy)*vec2(vA,1.);float an=atan(q.y,q.x),s=an*24.+vZ,i=floor(s),rr=length(q),st=1.05+.75*h1(i+vZ);float d=abs(fract(s)-.5)*rr;
  float g=step(h1(i*2.+vZ),.42)*smoothstep(.030*(rr-st+.35),.0,d-.004)*smoothstep(st,st+.3,rr);f=vec4(vec3(.86,.92,1.)*g*o,g*o*.4);}
 else f=vec4(c*exp(-r*r*4.)*smoothstep(1.,.7,r)*o,0.);
 if(f.r+f.g+f.b+f.a<.004)discard;gl_FragColor=f;
 #include <colorspace_fragment>
}`;
  /* 연기: 덩이마다 납작한 판 2장(뒤에 어두운 테두리, 앞에 흰 덩이). 겹치면 뭉게구름처럼 테두리가 하나로 이어짐 */
  const PV = `attribute vec4 iP,iS;varying vec2 u;varying vec4 vS;varying vec3 vW,vG;uniform vec4 bA,bB,lP[8];uniform vec3 lC[8];
 /* 기체(발 자리 xyz, 키 w)와 화면에서 겹치는 덩이는 보이는 크기 그대로 기체 뒤로 물림: 폭발이 아무리 커도 기체 윤곽은 연기 앞에 남음 */
 void clr(vec4 b,inout vec4 m,inout float s){if(b.w<=0.)return;vec3 c=(viewMatrix*vec4(b.xyz+vec3(0.,b.w*.5,0.),1.)).xyz;float z=c.z-b.w*.55;if(m.z<=z||m.z>-.5)return;
  vec2 q=m.xy*(c.z/m.z)-c.xy;float r=s*c.z/m.z;if(length(q/vec2(b.w*.42+r,b.w*.58+r))<1.){float k=z/m.z;m.xyz*=k;s*=k;}}
 void main(){u=position.xy*2.;vS=iS;vG=vec3(0.);for(int i=0;i<8;i++){float k=max(0.,1.-length(lP[i].xyz-iP.xyz)/lP[i].w);vG+=lC[i]*k*k;}   // 머금은 불빛(live-fx.js)
 vec4 mv=viewMatrix*vec4(iP.xyz,1.);float ol=step(.5,iS.x);float s=iP.w;clr(bA,mv,s);clr(bB,mv,s);mv.xy+=position.xy*2.*(s+ol*(.022+s*.05))*1.12;mv.z-=ol*(.05+s*.9);gl_Position=projectionMatrix*mv;}`;
  const PF = `${NOISE}varying vec2 u;varying vec4 vS;uniform vec3 cW,cM,cD,cO;uniform vec4 amb;varying vec3 vG;vec3 lit(vec3 c,float l){float g=max(vG.r,max(vG.g,vG.b));c*=amb.rgb;return g>.02?mix(c,vG/g*(.35+.4*l),min(.85,g)*clamp(.35+l,0.,1.)):c;}void main(){float r=length(u),a=atan(u.y,u.x);
 float e=.86+.10*sin(a*3.+vS.y*9.)*sin(a*2.+vS.y*5.);if(vS.w<-.5)e+=.055*sin(a*7.+vS.y*13.);if(r>e)discard;float er=vS.z;if(er>0.&&n2(u*2.6+vS.y*31.)<er*1.1-.05+(r-.6)*.25*er)discard;
 if(vS.x>.5){gl_FragColor=vec4(vS.w<-.5?vec3(.115,.112,.115)*amb.rgb:cO*amb.rgb,1.);}else{vec3 N=vec3(u/e,sqrt(max(0.,1.-r*r/(e*e))));float l=dot(N,normalize(vec3(-.5,.78,.42)))+(n2(u*2.2+vS.y*17.)-.5)*.3;
  vec3 c=l>.50?cW:(l>.10?cM:cD);float w=max(0.,vS.w);if(vS.w<-.5){c=mix(c,vec3(.62),.5)*vec3(.62,.575,.52)*(.86+.28*n2(u*5.+vS.y*23.));w=clamp(vS.w+2.,0.,1.);}c=lit(c,l);gl_FragColor=vec4(mix(c,c*vec3(1.12,.78,.46)+vec3(.10,.03,0.)+vec3(.5,.18,.02)*step(vS.w,-.5)*w,w),1.);}
 #include <colorspace_fragment>
}`;
  const LIT = window.FXLIT || (window.FXLIT = { P: { value: Array.from({ length: 8 }, () => new T.Vector4(0, 0, 0, 1)) }, C: { value: Array.from({ length: 8 }, () => new T.Vector3()) }, A: { value: new T.Vector4(1, 1, 1, 0) } });   // 불빛과 바탕 밝기: live-fx.js가 채움. 비어 있으면 예전 색 그대로
  let kit = null, F = null;
  const nm = n => new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage);
  function batch(n, names, mat, order) {
    const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); for (const k of names) g.setAttribute(k, nm(n));
    const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = order; m.layers.set(kit.L3); m.visible = false; g.instanceCount = 0; return m;
  }
  function setup(b) {
    const fx = batch(CFG.max, ['iP', 'iV', 'iS', 'iC'], new T.ShaderMaterial({ vertexShader: VERT.replace('THIN', CFG.thin.toFixed(5)), fragmentShader: FRAG, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }), 9);
    const c = h => ({ value: new T.Color(h) }), sm = batch(CFG.puffs * 2, ['iP', 'iS'], new T.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, uniforms: { cW: c(0xe9e6e0), cM: c(0xc6c6c8), cD: c(0x8e93a0), cO: c(0x363c48), lP: LIT.P, lC: LIT.C, amb: LIT.A, bA: { value: new T.Vector4() }, bB: { value: new T.Vector4() } } }), 2);
    b.scene.add(sm, fx); F = { b, fx, sm, L: [], T: [], B: [], D: [], W: [], seen: new Set(), later: [], r: V(1, 0, 0), u: V(0, 1, 0), f: V(0, 0, 1) };
  }
  function on() { const b = kit && kit.B; if (!b) return false; if (!F || F.b !== b) setup(b); F.r.setFromMatrixColumn(b.cam.matrixWorld, 0); F.u.setFromMatrixColumn(b.cam.matrixWorld, 1); F.f.setFromMatrixColumn(b.cam.matrixWorld, 2); return true }
  const qk = () => CFG.q[kit.Q] ?? 1, cnt = n => Math.max(1, Math.round(n * qk()));
  /* 하나 넣기: k 모양, p 자리, life 수명, s0→s1 크기, o 진하기(나이에 따라 fade), v 속도, ax 방향 */
  function put(k, p, life, o = {}) { if (F.L.length < CFG.max - 220) F.L.push({ k, p: p.clone(), life, t: -(o.delay || 0), s0: o.s0 ?? 1, s1: o.s1 ?? o.s0 ?? 1, asp: o.asp || 1, a: o.a ?? 1, v: o.v || null, g: o.g || 0, drag: o.drag || 0, ax: o.ax || null, col: o.col || WHITE, rot: o.rot || 0, seed: o.seed ?? R() * 50, hold: o.hold ?? 0, ease: o.ease ?? 2, len: o.len || 0, fl: o.fl ?? 1, tag: F.tag, roll: o.roll || 0 }) }
  const plane = a => F.r.clone().multiplyScalar(Math.cos(a)).addScaledVector(F.u, Math.sin(a));

  /* 젖은 바닥 반사: 빛의 발밑에서 보는 쪽으로 길게 번짐 */
  function glow(p, col = HOT, k = 1, size = 1, life = .3) { if (!F) return; if (CFG.glare) k *= CFG.glare.floor; const h = Math.max(.2, Math.min(4, p.y)); put(K.refl, V(p.x, .045, p.z).addScaledVector(V(F.f.x, 0, F.f.z).normalize(), .15), life, { s0: 1.5 * size, asp: (1.9 + h * .75) / 1.5, a: k, col, hold: .25 }) }
  /* 긴 스파크: 빠를수록 길어짐 */
  function sparks(p, dir, n, spd, spread, o = {}) {
    for (let i = cnt(n); i-- > 0;) { const s = spd * (.35 + R() * .9), d = dir ? dir.clone().add(V(S() * spread, S() * spread, S() * spread)).normalize() : plane(R() * 6.283).addScaledVector(F.f, S() * .7).normalize();
      put(K.spark, p.clone().addScaledVector(d, o.r0 || .1), (o.life || .42) * (.6 + R() * .8), { v: d.multiplyScalar(s), g: o.g ?? -7, drag: 2.6, s0: (o.w || .055) * (.6 + R() * .9), len: o.len || .085, a: 1.25, col: o.col || (R() < .5 ? HOT : GOLD), hold: .45 }) }
  }
  /* 연기 꼬리 한 줄: 길을 미리 정해 두고 끝이 지나간 자리에 덩이가 남음 */
  function trail(p, a, len, r, delay) {
    const d = plane(a).addScaledVector(F.f, S() * .5).normalize(), side = V(-Math.sin(a), Math.cos(a), 0), sd = F.r.clone().multiplyScalar(side.x).addScaledVector(F.u, side.y);
    const w1 = (.13 + R() * .14) * len * .5 * (R() < .5 ? 1 : -1), f1 = 4.2 + R() * 3, ph = R() * 6.28, sag = .10 + R() * .14, P = [], n = Math.round(len / (.082 * Math.sqrt(r)));
    let hit = null; for (let i = 0; i <= n; i++) { const s = i / n, q = p.clone().addScaledVector(d, r * .5 + len * s).addScaledVector(sd, (Math.sin(s * f1 + ph) - Math.sin(ph)) * w1 + (i % 2 ? 1 : -1) * .035 * r + Math.sin(s * 13 + ph * 3) * .06 * r); q.y -= sag * len * s * s;
      if (q.y < .07) { q.y = .07; P.push(q); hit = P.length - 1; break } P.push(q) }
    F.T.push({ tag: F.tag, P, n, r, t: -(delay || 0), life: CFG.trailLife * (.85 + R() * .3), hit, seed: R() * 9, dr: P.map(() => V(S() * .10, .05 + R() * .12, S() * .1)), sz: P.map((_, i) => (.6 + R() * .6) * (1.05 - .62 * i / n)) });
  }
  const reach = (T0, t) => (1 - Math.exp(-Math.max(0, t) * 10)) * 1.03 * T0.n;                         // 지금까지 뻗은 덩이 번호

  function boom(p, r = 1, o = {}) {
    if (!on()) return; if (!o.wide && F.wt != null && F.b.t - F.wt < .3 && Math.hypot(F.wp.x - p.x, F.wp.z - p.z) < F.wr) return;   // 반경 폭발 안에서 함께 터진 작은 폭발은 합침
    r = Math.max(.35, Math.min(o.wide ? 2.6 : 1.7, r)); F.tag = o.wide ? 0 : ++TAG; F.lt = F.b.t; F.lp = p.clone(); const c = p.clone().addScaledVector(F.f, .75 * Math.min(1, r) + .15), chem = o.chem, col = chem ? [.45, 1, .4] : [1, .66, .28];
    put(K.core, c, CFG.flash + .11, { s0: (o.wide ? 1.9 : 2.9) * r, s1: (o.wide ? 3.1 : 4.4) * r, a: (CFG.glare ? CFG.glare.a : 1) * (o.dim || 1), col, hold: CFG.glare ? CFG.glare.hold : .72, ease: 3 }); put(K.soft, c, .34, { s0: 4.2 * r, s1: 5.2 * r, a: .13, col });
    if (!o.wide) put(K.ring, c, .36, { s0: 1.4 * r, s1: 6.2 * r, a: .8, col: [.86, .89, .95], hold: .35, ease: 3 });
    const nf = r > .5 ? 8 : 5, a0 = R() * 6.28; for (let i = 0; i < nf; i++) { const a = a0 + i / nf * 6.283 + S() * .5, d = plane(a), s = (.7 + R() * R() * 1.3) * r; put(K.flame, c.clone().addScaledVector(d, (.8 + R() * .7) * r), .36 + R() * .2, { delay: .02 + R() * .02, v: d.clone().multiplyScalar((4 + R() * 5.5) * r), drag: 5.5, s0: s * .8, s1: s * 1.25, asp: .85 + R() * .5, rot: a - Math.PI / 2 + S() * .5, hold: .72, col: WHITE }) }
    sparks(c, null, 34 * r, 15 * Math.sqrt(r), 0, { w: .085, life: .6, len: .11, r0: .6 * r });
    const twin = F.bt != null && F.b.t - F.bt < .3 && F.bp.distanceTo(p) < 2.2; F.bt = F.b.t; F.bp = p.clone();   // 고폭 명중과 부위 파괴가 겹치면 연기 꼬리는 한 번만(기체를 덮지 않게)
    if (!chem && !twin) { const nt = Math.round((CFG.trails[kit.Q] || 7) * (r > .8 ? 1 : r > .5 ? .8 : .55)), b0 = R() * 6.28; for (let i = 0; i < nt; i++) trail(p.clone().addScaledVector(F.f, i % 5 ? -.8 : .4), b0 + i / nt * 6.283 + S() * .3, (2.5 + R() * 1.9) * (o.wide ? r * .62 : Math.sqrt(r)) * (kit.Q === '낮음' ? .85 : 1), Math.sqrt(r), .0 + R() * .02) }
    glow(p, chem ? [.4, 1, .35] : HOT, 1.25, 2.3 * r, .35); glow(p.clone().add(V(S() * 1.4, 0, .5)), GOLD, .8, 1.1 * r, .3); F.tag = 0;
  }
  let TAG = 0;
  /* 흙먼지 덩이 하나: 바깥으로 밀려나다 느려지고 부풀며 흩어짐 */
  const dust = (p, v, z, life, o = {}) => F.D.push({ p, v, z, life, t: -(o.delay || 0), drag: o.drag ?? 3.2, up: o.up || 0, grow: o.grow ?? .9, hot: o.hot || 0, seed: R() * 7 });
  function rocks(p, n, spd, z, o = {}) {
    for (let i = Math.round(n); i-- > 0;) { const a = R() * 6.283, h = .25 + R() * .9, s = spd * (.35 + R() * .85), g = .42 + R() * .3; put(K.rock, p.clone().add(V(S() * (o.w || .5), R() * (o.h || .4), S() * (o.w || .5))), 1.1 + R() * .7, { v: V(Math.cos(a) * s, s * h, Math.sin(a) * s * .8), g: -11, s0: z * (.4 + R() * R() * 1.5), asp: .7 + R() * .5, col: [g * 1.02, g, g * .95], rot: R() * 6, roll: S() * 16, hold: .8 }) }
  }
  /* 반경 폭발(고폭·미사일): RR = 피해가 닿는 바깥 거리(3D 칸). 공중 고리·바닥 충격파·먼지 벽이 같은 거리에서 멈춰 눈으로 반경을 읽을 수 있다 */
  function blast(p, RR, o = {}) {
    if (!on() || !(RR > 0)) return; RR = Math.min(12, RR); const r = RR / 2.55, g = V(p.x, .06, p.z), back = V(-F.f.x, 0, -F.f.z).normalize();
    if (F.wt != null && F.b.t - F.wt < .5 && F.wp.distanceTo(p) < RR * .6) { boom(p, .85, { wide: 1, dim: CFG.glare ? CFG.glare.again : 1 }); rocks(g, 6, RR * 1.4, .10 * Math.sqrt(RR)); return }   // 미사일 연달아 터질 때: 먼지·고리는 첫 발만, 뒤는 작은 폭발
    if (F.lt != null && F.b.t - F.lt < .3 && F.lp.distanceTo(p) < RR) { F.L = F.L.filter(q => q.tag !== TAG); F.T = F.T.filter(q => q.tag !== TAG); F.bt = null }   // 바로 앞에 그린 작은 폭발을 대신함
    F.wt = F.b.t; F.wp = p.clone(); F.wr = RR;
    boom(p, r, { wide: 1 });
    put(K.ring, p.clone().addScaledVector(F.f, .3), .42, { s0: RR * .5, s1: RR * 2 / .93, a: .9, col: [.95, .93, .88], hold: .4, ease: 3 });
    put(K.wave, g, .75, { s0: RR * .5, s1: RR * 2 / .955, a: 1, col: [1, .72, .42], hold: .35, ease: 4 });
    const n = CFG.dust[kit.Q] || 26, a0 = R() * 6.28; for (let i = 0; i < n; i++) {                                      // 바닥 먼지 벽: 3.2/초로 느려지므로 처음 속도 = 거리×3.2
      const a = a0 + i / n * 6.283 + S() * .15, d = V(Math.cos(a), 0, Math.sin(a)), near = Math.max(0, d.dot(F.f)), z = RR * (.034 + R() * .040) * (1 - .35 * near) * (kit.Q === '낮음' ? 1.3 : 1);
      dust(g.clone().addScaledVector(d, RR * .22).setY(z * .6), d.multiplyScalar(RR * .74 * 3.2 * (.72 + R() * .30)), z, (.75 + R() * .6), { up: .5 + R() * .9, grow: 1.1 }) }
    for (let i = 0; i < n * .55; i++) { const z = RR * (.040 + R() * .055) * (kit.Q === '낮음' ? 1.3 : 1); dust(p.clone().addScaledVector(back, .8 + R() * .6).add(V(S() * RR * .4, -R() * p.y * .6, 0)), V(S() * RR * 1.5, RR * (.2 + R() * 1.25), 0).addScaledVector(back, R() * .8), z, .7 + R() * .6, { drag: 2.6, delay: R() * .05, hot: 1, grow: 1.1 }) }   // 위로 솟는 기둥은 기체 뒤로
    rocks(g, (CFG.rocks[kit.Q] || 20), RR * 1.9, .10 * Math.sqrt(RR));
    for (const q of (o.at || []).slice(0, 5)) smash(q, Math.min(1.6, RR / 3.2), q.clone().sub(p).dot(F.f) > .2 ? .3 : 1);   // 기체 앞쪽(카메라 쪽) 엄폐물은 먼지를 줄여 기체가 보이게
    glow(p, HOT, 1.3, 1.1 * RR, .45); for (let i = 0; i < 3; i++) { const a = R() * 6.28; glow(p.clone().add(V(Math.cos(a) * RR * .6, 0, Math.sin(a) * RR * .6)), GOLD, .7, .35 * RR, .3) }
  }
  /* 엄폐물·건물이 폭발에 휩쓸림: 콘크리트 조각과 먼지 뭉치 */
  function smash(p, k = 1, haze = 1) {
    if (!on()) return; rocks(p, (CFG.rocks[kit.Q] || 20) * .6 * k, 5.5 * k, .2 * k, { w: 1.4 * k, h: 1.6 * k });
    for (let i = 0, n = Math.round((CFG.dust[kit.Q] || 26) * .28 * k * haze); i < n; i++) dust(p.clone().add(V(S() * 1.8 * k, R() * .9 * k, S() * .5)).addScaledVector(F.f, -.9), V(S() * 4 * k, .4 + R() * 1.3, -R() * 1.5), (.14 + R() * .20) * k, .9 + R() * .7, { delay: R() * .08, up: .3 });
  }
  /* 탄이 닿은 뒤 잠깐 남는 빛줄기(먼 카메라에서만). feel3.js의 hit이 부름 */
  function landed(f) { const k = f.e.kind; if (on() && (k === '소구경' || k === '대구경') && f.from && f.to) F.W.push({ a: f.from.clone(), b: f.to.clone(), t: 0, life: k === '대구경' ? .2 : .1, big: k === '대구경' }) }
  /* 예광탄 보강: 멀리서도 보이게 최소 굵기를 지키는 빛줄기를 날아가는 탄 위에 덧그림(탄 목록은 B3.FX를 읽기만 함) */
  function tracers(w, dt) {
    const S0 = F.b.S; if (!S0 || !F.b.FX) return; const far = Math.min(1, Math.max(0, (F.b.cam.position.distanceTo(_c.set(F.b.cx || 0, 1.5, F.b.cz || 0)) - 11) / 9));
    for (const f of F.b.FX) { const k = f.e && f.e.kind; if (k !== '소구경' && k !== '대구경' && k !== '미사일' || !f.from || !f.to) continue; F.seen.add(f) }
    for (const f of F.seen) { const big = f.e.kind !== '소구경', mis = f.e.kind === '미사일';
      if (f.done || F.b.FX.indexOf(f) < 0) { F.seen.delete(f); continue }
      const u = (S0.time - f.t0) / (f.t1 - f.t0); if (u < 0 || u > 1 || mis) continue; const d = f.to.clone().sub(f.from), l = d.length(), L = Math.min(big ? 5 : 3, l * u); if (L < .05) continue; d.divideScalar(l);
      w(K.spark, f.from.clone().addScaledVector(d, l * u - L), d, L, 3, big ? .2 : .07, 1, 0, big ? 1.4 : .5 + .6 * far, big ? HOT : GOLD, 0) }
    F.W = F.W.filter(q => { q.t += dt; if (q.t > q.life) return false; const d = q.b.clone().sub(q.a), l = d.length(), L = Math.min(l, q.big ? 10 : 5); d.divideScalar(l || 1); w(K.spark, q.b.clone().addScaledVector(d, -L), d, L, 5, (q.big ? .16 : .06) * (1 - q.t / q.life), 1, 0, (1 - q.t / q.life) * far * (q.big ? 1.2 : .9), q.big ? HOT : GOLD, 0); return true });
  }
  /* dir = 탄이 날아가는 방향. 불꽃은 뚫린 구멍에서 탄이 온 쪽으로 되뿜고, 일부는 몸 뒤로 빠져나감 */
  function pierce(p, dir, k = 1, core = 1) {
    if (!on()) return; const back = dir.clone().negate().add(V(0, .12, 0)).normalize(), big = k > .6, c = p.clone().addScaledVector(F.f, .55).addScaledVector(back, .1), s = big ? 1 : .42;
    if (core) put(K.core, c, big ? .13 : .07, { s0: 1.5 * s, s1: 2.3 * s, col: [1, .6, .2], hold: .5 });
    if (big) {
      put(K.jet, c, .42, { ax: back.clone().addScaledVector(F.u, .10), len: 5.4, s0: 1.35, s1: 1.8, a: 1.15, hold: .5, ease: 3 }); put(K.jet, c, .3, { ax: back.clone().addScaledVector(F.u, .02), len: 2.6, s0: 1.0, a: 1, hold: .4 });
      for (const [d, z, dl] of [[.1, 1.7, 0], [1.25, 2.5, .03]]) put(K.brush, c.clone().addScaledVector(back, d), .42, { delay: dl, ax: back.clone().addScaledVector(F.f, .62).normalize(), s0: z * .6, s1: z * 1.2, a: 1, hold: .5, ease: 3 });
      put(K.focus, c, .20, { a: .5, hold: .4 });
      window.FEEL3 && FEEL3.shards && FEEL3.shards(c, back, Math.round(9 * Math.max(.5, qk())));
    }
    sparks(c, back, big ? 34 : 7, big ? 19 : 12, big ? 1.05 : .8, { w: big ? .075 : .045, life: big ? .46 : .3, len: .095 }); sparks(c, null, big ? 14 : 3, big ? 10 : 7, 0, { w: .045, life: .4 });
    if (big) sparks(p.clone().addScaledVector(dir, .5), dir, 10, 13, .7, { w: .05, life: .35 });
    glow(p, HOT, big ? 1.1 : .5, big ? 1.7 : .8, big ? .35 : .22);
  }
  /* 번개 한 줄: 꺾인 굵은 줄기 + 곁가지 */
  function zig(a, b, w, out = [], depth = 0) {
    const d = b.clone().sub(a), l = d.length(), n = Math.max(3, Math.round(l / .24)), P = [a.clone()]; P.w = w; let off = V(0, 0, 0); const s1 = F.r, s2 = F.u;
    for (let i = 1; i <= n; i++) { const u = i / n, e = Math.sin(u * Math.PI) * .5 + .5; off = off.multiplyScalar(.55).addScaledVector(s1, S() * .34 * e).addScaledVector(s2, S() * .34 * e); P.push(a.clone().addScaledVector(d, u).add(off));
      if (depth < 1 && i > 1 && i < n && R() < .3) { const g = P[i].clone().add(d.clone().normalize().multiplyScalar(l * (.15 + R() * .2))).addScaledVector(s1, S() * 1.1).addScaledVector(s2, S() * 1.1); zig(P[i], g, w * .5, out, depth + 1) } }
    out.push(P); return out;
  }
  function shock(p, k = 1) {
    if (!on()) return; const c = p.clone().addScaledVector(F.f, .8); put(K.core, c, .19, { s0: 2.2 * k, s1: 3.2 * k, col: BLUE, hold: .6 }); put(K.soft, c, .4, { s0: 4 * k, a: .16, col: BLUE });
    put(K.halo, c, .40, { s0: .9 * k, s1: 2.7 * k, a: 1, hold: .45, ease: 3 }); put(K.halo, c, .46, { delay: .03, s0: 1.1 * k, s1: 4.4 * k, a: .75, hold: .4, ease: 3 });
    sparks(c, null, 12 * k, 9, 0, { col: BLUE, w: .05, life: .4 }); sparks(c, null, 9 * k, 8, 0, { w: .045, life: .45 });
    glow(p, BLUE, 1.2 * k, 1.9 * k, .35); glow(p.clone().add(V(.7, 0, .3)), [.5, .8, 1], .6 * k, .8 * k, .5);
    if (k > .6) F.Z = { p: c, t: 0, life: .5, re: 0 };
  }
  /* 쏘는 순간: 포구 앞 하얀 불꽃과 흰 연기 갈래, 바닥 반사 */
  function muzzle(p, d, big) {
    if (!on()) return; if (!big) { glow(p, GOLD, .42, .75, .2); if (R() < .5) sparks(p, d, 2, 11, .5, { w: .035, life: .16 }); return }
    const c = p.clone().addScaledVector(F.f, .3).addScaledVector(d, .35); put(K.core, c, .12, { s0: 1.5, s1: 2.3, col: [1, .7, .32], hold: .5 }); put(K.jet, c, .16, { ax: d.clone(), len: 2.6, s0: .8, s1: 1.2, a: 1, hold: .4 });
    sparks(c, d, 14, 17, .55, { w: .055, life: .32 }); glow(p, HOT, 1.1, 1.7, .3); glow(p.clone().addScaledVector(d, 1.6), GOLD, .6, 1.1, .24);
  }

  const _c = V(0, 0, 0);
  function tick(dt) {
    if (!kit || !kit.B || !on()) return; let n = 0; const A = F.fx.geometry.attributes, P = A.iP.array, W = A.iV.array, Z = A.iS.array, C = A.iC.array;
    const w = (k, p, ax, l, seed, sx, sy, t, a, c, rot) => { if (n >= CFG.max) return; const i = n++ * 4; P[i] = p.x; P[i + 1] = p.y; P[i + 2] = p.z; P[i + 3] = k; if (ax) { W[i] = ax.x * l; W[i + 1] = ax.y * l; W[i + 2] = ax.z * l } else W[i] = W[i + 1] = W[i + 2] = 0; W[i + 3] = seed; Z[i] = sx; Z[i + 1] = sy; Z[i + 2] = t; Z[i + 3] = a; C[i] = c[0]; C[i + 1] = c[1]; C[i + 2] = c[2]; C[i + 3] = rot };
    // 전기: 0.5초 동안 바깥으로 길게 뻗는 줄기
    if (F.Z) { const z = F.Z; z.t += dt; z.re -= dt; if (z.t > z.life) F.Z = null; else { if (z.re <= 0) { z.re = .06; z.B = []; const m = kit.Q === '낮음' ? 5 : 9, a0 = R() * 6.28; for (let i = 0; i < m; i++) { const a = a0 + i / m * 6.283 + S() * .4, l = (1.7 + R() * 2.2) * (1 - z.t / z.life * .45); zig(z.p, z.p.clone().add(plane(a).multiplyScalar(l)), .15 * (1 - z.t / z.life * .5), z.B) } } F.B.push(...z.B) } }
    for (const [k, r] of [['bA', F.b.R && F.b.R.A], ['bB', F.b.R && F.b.R.B]]) { const m = r && r.mirror; F.sm.material.uniforms[k].value.set(m ? m.position.x : 0, m ? m.position.y : 0, m ? m.position.z : 0, m ? CFG.bot : 0) }
    // 연기 꼬리
    const SP = F.sm.geometry.attributes, sp = SP.iP.array, ss = SP.iS.array; let m = 0;
    F.T = F.T.filter(q => {
      q.t += dt; if (q.t < 0) return true; if (q.t > q.life) return false; const e = Math.min(q.P.length - 1, reach(q, q.t)), f = q.t / q.life, last = q.P.length - 1;
      for (let i = 0; i <= e; i++) { const s = i / q.n, die = Math.max(0, (f - (.34 + .38 * s)) / .28); if (die >= 1 || m >= CFG.puffs * 2 - 1) continue; const age = q.t - i / q.n * .3, dr = q.dr[i], p = q.P[i], z = .185 * q.r * q.sz[i] * (1 + .35 * f) * Math.min(1, .45 + (e - i) * .16);
        const hot = Math.max(0, 1 - q.t / .28) * Math.max(0, 1 - s * 1.7); for (let j = 0; j < 2; j++) { const o = m++ * 4; sp[o] = p.x + dr.x * age; sp[o + 1] = p.y + dr.y * age; sp[o + 2] = p.z + dr.z * age; sp[o + 3] = z; ss[o] = j; ss[o + 1] = (q.seed + i * .37) % 7; ss[o + 2] = die; ss[o + 3] = hot } }
      if (e < last || q.t < .55 && q.hit == null) { const i = Math.min(last, Math.floor(e)), a = q.P[Math.max(0, i - 2)], b = q.P[i]; _c.copy(b).sub(a); if (_c.lengthSq() < 1e-6) _c.set(0, 1, 0); _c.normalize(); const k = Math.max(0, 1 - q.t / .55); w(K.spark, b.clone().addScaledVector(_c, -.15 * q.r), _c.clone(), .6 * q.r, q.seed, .20 * q.r, 1, 0, 1.5 * k, HOT, 0) }
      else if (q.hit != null && !q.sp) { q.sp = 1; const b = q.P[last]; put(K.splash, V(b.x, .03, b.z), .34, { s0: 1.0 * q.r, s1: 1.7 * q.r, asp: .5, a: .95, hold: .7 }); put(K.ripple, V(b.x, .05, b.z), .7, { s0: 1.1 * q.r, s1: 2 * q.r, col: [.8, .7, .6], a: .7 }); glow(b, HOT, .6, .7, .3) }
      return true });
    F.D = F.D.filter(q => {
      q.t += dt; if (q.t < 0) return true; if (q.t > q.life) return false; const f = q.t / q.life; q.v.multiplyScalar(Math.exp(-dt * q.drag)); q.v.y += q.up * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < q.z * .4) q.p.y = q.z * .4; if (m >= CFG.puffs * 2 - 1) return true;
      const z = q.z * (.55 + q.grow * (1 - Math.pow(1 - f, 2))), hot = q.hot * Math.max(0, 1 - q.t / .3); for (let j = 0; j < 2; j++) { const o = m++ * 4; sp[o] = q.p.x; sp[o + 1] = q.p.y; sp[o + 2] = q.p.z; sp[o + 3] = z; ss[o] = j; ss[o + 1] = q.seed; ss[o + 2] = Math.max(0, (f - .35) / .65); ss[o + 3] = hot - 2 }   // 음수 = 흙먼지 색(연기보다 어두운 콘크리트 회갈색)
      return true });
    F.sm.geometry.instanceCount = m; F.sm.visible = m > 0; if (m) { SP.iP.needsUpdate = SP.iS.needsUpdate = true }
    for (const q of F.B) for (let i = 1; i < q.length; i++) { _c.copy(q[i]).sub(q[i - 1]); const l = _c.length() || .01, x = Math.min(.05, q.w * .22) / l; const a = q[i - 1].clone().addScaledVector(_c, -x); w(K.bolt, a, _c, 1 + 2 * x, 0, (q.w || .06) * 2.6 * (1 - .5 * i / q.length), 1, 0, 1, BLUE, 0) } F.B = [];
    tracers(w, dt);
    const G = CFG.glare, cam = F.b.cam, tall = G ? 2 * Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1) : 0;   // 거리 1에서 보이는 화면 높이
    F.L = F.L.filter(q => {
      q.t += dt; if (q.t < 0) return true; if (q.t >= q.life) return false; const f = q.t / q.life, z0 = q.s0 + (q.s1 - q.s0) * (1 - Math.pow(1 - f, q.ease)), z = G && (q.k === K.core || q.k === K.soft) ? Math.min(z0, cam.position.distanceTo(q.p) * tall * (q.k === K.core ? G.core : G.soft)) : z0, a = q.a * (f < q.hold ? 1 : 1 - (f - q.hold) / (1 - q.hold)) * (G ? q.k === K.spark ? G.spark : q.k === K.jet ? G.jet : 1 : 1);
      if (q.v) { if (q.drag) q.v.multiplyScalar(Math.exp(-dt * q.drag)); q.v.y += q.g * dt; q.p.addScaledVector(q.v, dt) }
      if (q.k === K.spark) { if (q.p.y < .04) { q.p.y = .05; q.v.y = Math.abs(q.v.y) * .35; if (!q.b) { q.b = 1; if (R() < .4) glow(q.p, q.col, .35, .28, .2) } } const l = q.v.length(); w(q.k, _c.copy(q.p).addScaledVector(q.v, -q.len).clone(), q.v, q.len * Math.min(1, .25 + q.t * 14), q.seed, q.s0 * (.4 + .6 * (1 - f)) * Math.min(1.4, .5 + l * .08), 1, f, a, q.col, 0) }
      else if (q.k === K.rock) { if (q.p.y < q.s0 * .4) { q.p.y = q.s0 * .4; q.v.y = Math.abs(q.v.y) * .3; q.v.x *= .5; q.v.z *= .5; q.roll *= .4 } q.rot += q.roll * dt; w(q.k, q.p, null, 1, q.seed, q.s0, q.s0 * q.asp, f, Math.min(1, a), q.col, q.rot) }
      else w(q.k, q.p, q.ax, q.len || 1, q.seed, z, z * q.asp, f, a, q.col, q.rot);
      return true });
    F.fx.geometry.instanceCount = n; F.fx.visible = n > 0; if (n) for (const k of ['iP', 'iV', 'iS', 'iC']) A[k].needsUpdate = true; F.n = n; F.m = m;
  }
  window.BLAST3 = { CFG, init(k) { kit = k }, prep: () => on(), boom, blast, smash, landed, pierce, shock, muzzle, glow: (...a) => on() && glow(...a), sparks: (...a) => on() && sparks(...a), zig: (a, b, w) => on() ? zig(a, b, w) : [], bolts: L => { if (on()) F.B.push(...L) }, tick,
    stats: () => F && kit.B === F.b ? { fx: F.n || 0, puffs: F.m || 0, trails: F.T.length, area: F.wr || 0 } : null };
})();
