/* 피탄 효과 시안 세 벌 — 2026-12-23 (윤호 "피탄시 효과 여러종류 시안뽑아볼래?")
     HITFX.style = 'mix'(2탄에 들어간 것) | 'base'(예전 효과 그대로, 아무 일도 안 함) | 'metal'(묵직한 금속) | 'toon'(화려한 만화) | 'real'(고증)
     ★mix [윤호 확정 2026-12-23 "가+나 섞기"]: 포의 관통·튕김·연사와 부식만 묵직한 금속. 고폭·전기·부위 파손·미사일·근접은 예전 효과 그대로
     HITFX.take(f)       탄이 닿는 순간. f = 전투 화면의 탄 {e:{kind,res,part,ammo,blast}, tw, from, to}. 그렸으면 true(지금 효과를 대신함)
     HITFX.broke(w,q,p)  부위가 부서져 떨어지는 순간
     HITFX.tick(dt)      매 화면(전투 화면 시간이라 슬로우면 함께 느려짐)
   게임(assembly-3d.html)은 arrive3에서 take를 부르고, 피해 숫자·소리·대사는 게임 쪽이 그대로 한다. 비교 화면은 hit-lab.html. 승패 계산은 건드리지 않는다.
   그리기 횟수: 불꽃·연기·선 전부 묶음 1번, 장갑 조각 2번(외곽선 포함). 맞은 자국은 기체 재질 안에서 칠해 0번 */
(function () {
  const T = window.THREE; if (!T) return;
  const CFG = {
    max: 900, plates: 70, spots: 6, skin: 260, q: { 높음: 1, 보통: .65, 낮음: .35 }, thin: .0036,
    metal: { stop: .13, push: .62, plates: 9, sparks: 58 }, toon: { stop: .1, push: .42 }, real: { stop: .05, push: .16, smoke: 2.6 },
  };
  const V = (x, y, z) => new T.Vector3(x, y, z), R = Math.random, S = () => R() - .5, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // 모양 번호
  const K = { spark: 0, glow: 1, flash: 2, ring: 3, wave: 4, puff: 5, star: 6, wedge: 7, cloud: 8, jet: 9, bolt: 10, zig: 11, goo: 12, slash: 13, dots: 14, glint: 15, band: 16, drop: 17, focus: 18 };
  // 자국 번호
  const D = { cut: 10, burn: 11, crater: 1, pock: 2, gouge: 3, crack: 4, hole: 5, scoop: 6, soot: 7, acid: 8, volt: 9 };
  const HOT = [1, .40, .06], GOLD = [1, .64, .18], PALE = [1, .86, .58], BLUE = [.16, .46, 1], INK = [.012, .014, .03], GREEN = [.30, .85, .10];

  const NOISE = `float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
  /* iP=(자리, 번호) iV=(방향·길이 또는 면 방향, 씨앗) iS=(폭, 높이, 나이 0~1, 진하기) iC=(색, 회전) */
  const VERT = `attribute vec4 iP,iV,iS,iC;varying vec2 u;varying vec4 vS,vC;varying float vZ,vL;flat varying int k;
void main(){k=int(iP.w+.5);u=position.xy*2.;vS=iS;vC=iC;vZ=iV.w;vL=1.;vec3 w=iP.xyz,cr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 if(k==18){vec4 c=projectionMatrix*viewMatrix*vec4(w,1.);vC.xy=c.xy/c.w;vL=projectionMatrix[1][1]/projectionMatrix[0][0];gl_Position=vec4(u,0.,1.);return;}
 if(k==0||k==7||k==9||k==10||k==11||k==17){vec3 a=iV.xyz,d=normalize(cameraPosition-w),s=normalize(cross(a,d)+1e-5);float mw=distance(cameraPosition,w)*THIN/projectionMatrix[1][1];vL=length(a)/max(iS.x,.001);w+=a*(position.y+.5)+s*position.x*max(iS.x,mw*(k==0?1.:k==10?2.4:0.));}
 else if(k==4){vec3 n=normalize(iV.xyz),t=normalize(cross(n,vec3(.01,.02,1.))),b=cross(n,t);w+=(t*position.x+b*position.y)*iS.x;}
 else{float c=cos(iC.w),s=sin(iC.w);vec2 q=position.xy*(k==6?iS.xx:iS.xy);w+=cr*(q.x*c-q.y*s)+cu*(q.x*s+q.y*c);}
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
  const FRAG = `${NOISE}varying vec2 u;varying vec4 vS,vC;varying float vZ,vL;flat varying int k;
const float PI=3.14159265;const vec3 INK=vec3(.012,.014,.03);
void main(){float t=vS.z,o=vS.w,r=length(u),a=atan(u.y,u.x);vec3 c=vC.rgb;vec4 f=vec4(0.);
 if(k==0){                                                     // 쇳불꽃: 머리는 하얗게 달고 꼬리는 식음
  float v=clamp(u.y*.5+.5,0.,1.),w=pow(v,.6)*pow(1.-v,.14),d=abs(u.x)/max(w,.001),b=smoothstep(1.,.6,d),co=smoothstep(.55,.0,d)*smoothstep(.35,.95,v)*(1.-t*.8);
  f=vec4((mix(c*vec3(.8,.45,.35),c,v)*b*(.6+.8*v)+vec3(.75,.78,.6)*co)*o,b*.45*o);}
 else if(k==1)f=vec4(c*exp(-r*r*4.)*smoothstep(1.,.7,r)*o,0.);
 else if(k==2){                                                // 짧은 섬광: 찌그러진 심지 + 길이가 제각각인 빛살 몇 가닥
  float s=(a/PI*.5+.5)*11.+vZ,i=floor(s),q=abs(fract(s)-.5),L=.25+.75*pow(h1(i+vZ*3.),2.),ray=smoothstep(.34*(1.-r/L),0.,q)*step(r,L)*(1.-r);
  float ball=1.-smoothstep(.13,.24,r*(1.+.5*(n2(vec2(a*2.+vZ,1.))-.5)));f=vec4(c*exp(-r*r*9.)*.7*o+mix(c,vec3(1.),.6)*ray*1.1*o+vec3(1.25,1.2,1.1)*ball*o,ball*o);}
 else if(k==3){float g=smoothstep(.035,.0,abs(r-.94))*(.4+.6*n2(vec2(a*3.+vZ,2.)))+smoothstep(.6,.94,r)*step(r,.94)*.07;f=vec4(c*g*o,g*.3*o);}
 else if(k==4){float n=n2(vec2(a*6.+vZ,r*4.)),g=smoothstep(.55,.9,r)*smoothstep(1.,.92,r)*(.35+.65*n);f=vec4(c*g*o,g*o);}
 else if(k==5){                                                // 연기 덩이: 가장자리가 흩어지고 왼쪽 위가 밝음. 안쪽 열은 vS.y로 받지 않고 색으로 섞음
  vec2 q=u*1.7+vZ*3.1;float n=n2(q)*.6+n2(q*2.3+4.)*.4,e=r+(n-.5)*.75+t*t*.55,m=smoothstep(.86,.52,e);if(m<.01)discard;
  float l=.55+.45*dot(u,vec2(-.55,.75))+(n-.5)*.7;vec3 b=c*(l>.68?1.25:l>.38?.86:.55);f=vec4(b*m*o,m*o);}
 else if(k==6){                                                // 만화 별 섬광: 크기가 다른 뾰족한 가시, 굵은 먹선, 노랑·흰 두 단
  float N=vS.y,s=(a/PI*.5+.5)*N,i=floor(s),q=abs(fract(s)-.5)*2.,ou=.62+.38*h1(i+vZ),RR=mix(ou,.36,pow(q,.72)),d=RR-r;
  float ow=.05;if(d<0.)discard;vec3 b=d<ow?INK:d<ow+.10?c:d<ow+.21?mix(c,vec3(1.,.9,.45),.75):vec3(.80,.78,.70);f=vec4(b*o,o);}
 else if(k==7){                                                // 만화 뻗침 선: 가운데가 굵은 쐐기 + 먹선
  float v=clamp(u.y*.5+.5,0.,1.),w=pow(v,.55)*(1.-smoothstep(.72,1.,v))+.02,d=w-abs(u.x),e=.30*smoothstep(0.,.12,v);if(d<0.)discard;f=vec4((d<e*w?INK:mix(vec3(.80,.78,.70),c,smoothstep(.75,.25,v)))*o,o);}
 else if(k==8){                                                // 만화 뭉게구름: 울퉁불퉁한 테두리, 안에서부터 파먹히며 사라짐
  float lb=.66+.20*abs(sin(a*2.5+vZ))+.10*abs(sin(a*4.+vZ*2.)),d=lb-r;if(d<0.)discard;float hole=length(u-vec2(.62,-.74)*1.6*(1.-t*.55))-t*1.75;if(hole<0.)discard;
  float l=dot(u,vec2(-.55,.75))+.10*sin(a*5.+vZ);vec3 b=min(d,hole)<.075?INK:l>.12?mix(c,vec3(.85),.55):l>-.32?c:c*.55;f=vec4(b*o,o);}
 else if(k==9){                                                // 뿜는 불줄기
  float v=clamp(u.y*.5+.5,0.,1.),w=mix(.14,.9,pow(v,.9)),d=abs(u.x)/w,n=n2(vec2(u.x*5.+vZ,v*2.6-t*5.)),n3=n2(vec2(u.x*15.+vZ*2.,v*3.-t*7.));float b=smoothstep(1.,.35,d+.6*n)*smoothstep(1.,.2,v+(n3-.35)*.7),co=smoothstep(.5,0.,d+v*.9);
  f=vec4((mix(c*.7,c*vec3(1.2,1.6,2.4),smoothstep(.3,.9,b*(.5+n3)))*b+vec3(1.2,1.05,.8)*co)*o,b*.45*o);}
 else if(k==10){float d=abs(u.x),co=smoothstep(.22,.08,d),g=exp(-d*d*9.);f=vec4((vec3(.95,1.02,1.1)*co+c*g*.8)*o,co*o*.7);}
 else if(k==11){float d=abs(u.x);if(d>.92)discard;f=vec4((d>.58?INK:d>.30?c:vec3(.90,.95,.98))*o,o);}   // 만화 번개 마디: 먹선·색·흰 심지
 else if(k==12){                                               // 만화 점액 튐
  float N=9.,s=(a/PI*.5+.5)*N,i=floor(s),q=abs(fract(s)-.5)*2.,L=.55+.45*h1(i+vZ),R0=mix(L,.40,smoothstep(.12,.62,q)),d=R0-r*(1.+.3*t);if(d<0.)discard;
  float hi=step(length(u-vec2(-.16,.20)),.10)+step(length(u-vec2(-.30,.05)),.045);f=vec4((d<.06?INK:hi>.5?vec3(.9,.95,.8):dot(u,vec2(-.5,.8))>-.02?c:c*.5)*o,o);}
 else if(k==13){                                               // 만화 튕김 궤적: 초승달
  float d1=1.-r,d2=length(u-vec2(-.20+.12*t,0.))-(.98-.06*t),d=min(d1,d2);if(d<0.||u.x<-.1)discard;f=vec4((d<.03?INK:d<.075?c:vec3(.72,.80,.82))*o,o);}
 else if(k==14){                                               // 망점: 바깥으로 갈수록 작아지는 점
  vec2 g=u*11.;g=mat2(.707,-.707,.707,.707)*g;vec2 q=fract(g)-.5;float z=.52*smoothstep(1.,.25,r)*(1.-t*.7)*smoothstep(t*1.1-.25,t*1.1,r);if(length(q)>z)discard;f=vec4(c*o,o);}
 else if(k==15){float g=.055/(abs(u.x)*9.+.055)*.055/(abs(u.y)*9.+.055);float s=(smoothstep(.05*(1.-abs(u.y)),0.,abs(u.x))*step(abs(u.y),1.)+smoothstep(.05*(1.-abs(u.x)),0.,abs(u.y)))*(1.-r*.7);f=vec4(mix(c,vec3(1.),.5)*min(1.,s+g)*step(r,1.)*o,0.);}
 else if(k==16){                                               // 만화 충격 고리: 먹선 두 줄 사이 색 띠, 식으며 얇아지고 끊김
  float w=.15*(1.-t*.85),d=w-abs(r-.84);if(d<0.||n2(vec2(a*2.6+vZ,1.))<t*1.05-.35)discard;f=vec4((d<.032?INK:r>.84?c:vec3(.80,.78,.70))*o,o);}
 else if(k==17){                                               // 물방울(기름·산): 앞이 둥근 방울
  float v=clamp(u.y*.5+.5,0.,1.),w=pow(v,.8)*sqrt(max(0.,1.-pow(v,6.))),d=w-abs(u.x);if(d<0.)discard;f=vec4((u.x<-.1*w&&v>.55&&v<.85?mix(c,vec3(1.),.6):c*(u.x>.35*w?.5:1.))*o,o);}
 else{vec2 q=(u-vC.xy)*vec2(vL,1.);float an=atan(q.y,q.x),s=an*17.+vZ,i=floor(s),rr=length(q),st=.95+.8*h1(i+vZ),d=abs(fract(s)-.5)*rr;float g=step(h1(i*2.+vZ),.5)*step(d,.05*(rr-st));f=vec4(INK*g*o,g*o);}
 if(f.r+f.g+f.b+f.a<.004)discard;gl_FragColor=f;
 #include <colorspace_fragment>
}`;

  /* ── 맞은 자국: 기체 재질 안에서 칠함(새 메쉬 없음). 맞은 면의 방향을 따라 눕혀 붙임 ── */
  const N = CFG.spots, HEAD = `
uniform int hxN;uniform mat4 hxI[${N}];uniform vec4 hxS[${N}];uniform vec4 hxT[${N}];uniform vec4 hxF;uniform vec4 hxL;uniform vec3 hxC;varying vec3 vHx;
float xh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float xn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(xh(i),xh(i+vec3(1,0,0)),f.x),mix(xh(i+vec3(0,1,0)),xh(i+vec3(1,1,0)),f.x),f.y),mix(mix(xh(i+vec3(0,0,1)),xh(i+vec3(1,0,1)),f.x),mix(xh(i+vec3(0,1,1)),xh(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main() {`;
  // hxS = (종류, 세기, 반지름, 씨앗) · hxT = (나이 초, 열·불빛, 시안 번호, 늘어짐) · hxF = 온몸 번쩍임(색, 세기)
  const BODY = `
 for(int i=0;i<${N};i++){if(i>=hxN)break;float kd=hxS[i].x,k=hxS[i].y,r=hxS[i].z,sd=hxS[i].w,ag=hxT[i].x;vec3 p=(hxI[i]*vec4(vHx,1.)).xyz;if(k<.01||abs(p.x)>r*1.5||p.y>r*1.5||p.y<-r*(kd>7.5&&kd<8.5?3.6:1.5)||abs(p.z)>r*(kd>8.5?1.2:kd>2.5&&kd<3.5||kd>5.5&&kd<6.5?.3:.8)+.1)continue;
  vec2 q=p.xy/r;float d=length(q),a=atan(q.y,q.x);vec2 dr=q/max(d,.001);float an=xn(vec3(dr*2.6,sd)),af=xn(vec3(dr*9.,sd+3.)),n=xn(vec3(q*3.4,sd)),L=.5+.5*dot(dr,vec2(-.6,.8));
  if(kd<1.5){                                                  // 찌그러진 큰 자국: 찢긴 구멍 → 말려 올라온 쇠 → 움푹한 그늘 → 도장 벗겨진 긁힘과 그을음
   float hr=.20+.16*an,lip=hr+.09+.16*af,dent=smoothstep(1.,.35,d);
   outgoingLight*=mix(1.,.42+1.05*(1.-L),dent*.8*k);
   float sc=step(.62,xn(vec3(dr*15.,sd+8.)))*smoothstep(1.35*(.5+.6*af),.35,d);outgoingLight=mix(outgoingLight,vec3(.34,.36,.39)*(.35+.65*L),sc*.85*k);
   outgoingLight*=mix(1.,.22+.5*n,smoothstep(1.15,.35,d+(n-.5)*.7)*.75*k);
   if(d<lip)outgoingLight=mix(outgoingLight,vec3(.50,.53,.58)*(.14+.95*L*L)+vec3(.03),k);if(d<hr)outgoingLight=vec3(.006);
   float g=exp(-ag/.85);outgoingLight+=(vec3(3.2,1.05,.16)*smoothstep(.13,.0,abs(d-hr-.02))+vec3(1.3,.22,.02)*smoothstep(lip+.18,hr,d)*step(hr,d))*g*k;}
  else if(kd<2.5){float hr=.24+.10*an;                          // 작은 패임
   outgoingLight*=mix(1.,.45+.9*(1.-L),smoothstep(1.,.3,d)*.8*k);if(d<hr+.24+.2*af)outgoingLight=mix(outgoingLight,vec3(.42,.45,.49)*(.2+.85*L),k);if(d<hr)outgoingLight=mix(outgoingLight,vec3(.01),k);outgoingLight+=vec3(2.6,.8,.12)*smoothstep(.2,0.,abs(d-hr))*exp(-ag/.35)*k;}
  else if(kd<3.5){float w=.12*sqrt(max(0.,1.-q.x*q.x))*(.6+.8*xn(vec3(q.x*5.,sd,1.))),e=abs(q.y+.05*sin(q.x*4.+sd));   // 길게 파인 홈
   outgoingLight*=mix(1.,.45,smoothstep(w*2.6,w,e)*k);if(e<w)outgoingLight=mix(outgoingLight,vec3(.46,.49,.54)*(q.y>0.?.3:1.)*(.7+.5*xn(vec3(q.x*3.,q.y*30.,sd))),k);outgoingLight+=vec3(2.8,.95,.18)*step(e,w)*exp(-ag/.55)*smoothstep(-.9,.9,q.x)*k;}
  else if(kd<4.5){                                             // 만화 금: 먹선이 별 모양으로 갈라짐
   float s=(a/6.28318+.5)*7.,i7=floor(s),fr=abs(fract(s+.18*sin(d*9.+i7))-.5),ln=.62+.5*xh(vec3(i7,sd,1.)),in1=step(fr*d*.9,.075*(1.-d/ln))*step(d,ln);
   float ce=.24+.08*af;if(d<ce+.09)outgoingLight=mix(outgoingLight,vec3(.60,.58,.50),k);if(d<ce||in1>.5)outgoingLight=mix(outgoingLight,vec3(.010,.012,.026),k);
   outgoingLight+=vec3(1.1,.62,.10)*step(d,ce)*step(xn(vec3(q*6.,ag*7.)),.55)*exp(-ag/.7)*k;}
  else if(kd<5.5){float hr=.17+.02*an,lp=.27+.05*af;            // 관통 구멍: 작고 둥근 구멍, 녹아 말린 테, 열에 변색된 도장
   float tb=smoothstep(1.05,.30,d+(n-.5)*.35);outgoingLight=mix(outgoingLight,outgoingLight*vec3(.36,.30,.34)+vec3(.012,.010,.020),tb*.8*k);outgoingLight+=vec3(.05,.07,.16)*smoothstep(.12,0.,abs(d-.52-.1*(n-.5)))*k;
   float sp=step(.86,xh(vec3(floor(q*13.),sd)))*step(d,1.1);outgoingLight=mix(outgoingLight,vec3(.46,.48,.52),sp*.7*k);
   if(d<lp)outgoingLight=mix(outgoingLight,vec3(.46,.48,.52)*(.15+.95*L*L),k);if(d<hr)outgoingLight=vec3(.004)+vec3(3.2,.95,.14)*hxT[i].y*(.5+.5*xn(vec3(q*9.,ag*9.)));
   outgoingLight+=vec3(2.9,.85,.12)*smoothstep(.10,0.,abs(d-hr-.03))*exp(-ag/1.7)*k+vec3(.7,.09,.01)*smoothstep(.55,.2,d)*step(hr,d)*exp(-ag/1.1)*k;}
  else if(kd<6.5){float w=.10*(1.-pow(abs(q.x),2.5)),e=abs(q.y);  // 매끈하게 긁고 지나간 홈
   outgoingLight=mix(outgoingLight,outgoingLight*.4+vec3(.01,.015,.04),smoothstep(w*3.,w,e)*step(abs(q.x),1.)*k);if(e<w)outgoingLight=mix(outgoingLight,vec3(.44,.47,.52)*mix(.3,1.1,smoothstep(w,-w,q.y)),k);outgoingLight+=vec3(2.2,.6,.08)*step(e,w)*exp(-ag/.9)*smoothstep(-.6,1.,q.x)*k;}
  else if(kd<7.5){float z=hxT[i].z,so=smoothstep(1.2,.25,d+(n-.5)*.9);  // 폭발 그을음과 파편 자국
   if(z>.5&&z<1.5){float ed=d+(an-.5)*.35;if(ed<.95)outgoingLight=mix(outgoingLight,ed<.62?outgoingLight*.10:outgoingLight*.38,k);}
   else{outgoingLight*=mix(1.,.10+.30*n,so*k);vec2 c2=q*(z<.5?6.:10.),ci=floor(c2);float hh=xh(vec3(ci,sd)),e=length(fract(c2)-.5-.25*(vec2(xh(vec3(ci,1.)),xh(vec3(ci,2.)))-.5)),on=step(.62,hh)*step(d,1.15),z2=.16+.18*fract(hh*7.);
    outgoingLight=mix(outgoingLight,vec3(.27,.285,.31),on*step(e,z2)*k);outgoingLight=mix(outgoingLight,vec3(.008),on*step(e,z2*.55)*k);outgoingLight+=vec3(1.7,.4,.05)*on*step(e,z2)*exp(-ag/.5)*k+vec3(1.5,.3,.03)*step(.8,n)*so*exp(-ag/1.2)*k;}}
  else if(kd<8.5){float z=hxT[i].z,gr=hxT[i].w,g=.30,cx=q.x/g+sd,ci=floor(cx),rr=xh(vec3(ci,sd,2.)),Ln=gr*rr*2.7,fx=(fract(cx)-.5+.14*sin(q.y*4.+rr*20.))*g,uu=clamp(-q.y/max(Ln,.01),0.,1.),w=g*mix(.36,.13,uu);   // 부식: 흘러내리는 줄기
   float on=step(.34,rr)*step(abs(ci+.5-sd)*g,.95),dp=max(1.-abs(fx)/w,0.)*step(-Ln,q.y)*step(q.y,.2),bl=max(1.-length(vec2(fx,q.y+Ln))/(g*.30),0.),bs=smoothstep(1.,.66,d+(n-.5)*.7),h=max(bs*(.5+.5*n),max(dp,bl)*on),lm=clamp(.35+dot(outgoingLight,vec3(1.6)),.4,1.35);
   if(z>.5&&z<1.5){if(h>.02)outgoingLight=mix(outgoingLight,h<.20?vec3(.012,.03,.012):h>.80?vec3(.42,.72,.16):vec3(.13,.44,.03)*lm,k);if(xn(vec3(q*7.,floor(ag*8.)))>.74&&bs>.3)outgoingLight=vec3(.75,.95,.5);}
   else if(z<.5){float bb=xn(vec3(q*8.,ag*2.4)),wet=exp(-ag/5.);vec3 go=mix(vec3(.05,.13,.02),vec3(.32,.62,.10),smoothstep(.2,.8,h*bb*1.5))+vec3(.5,.6,.35)*smoothstep(.80,.92,bb)*wet;float eat=smoothstep(.55,.2,d+(n-.5)*.8);
    go=mix(go,mix(vec3(.10,.09,.07),vec3(.42,.40,.36),step(.5,xn(vec3(q*11.,sd))))*(.4+.6*L),eat*.85);outgoingLight=mix(outgoingLight,go*lm,smoothstep(.03,.14,h)*k);}
   else{float et=smoothstep(.03,.30,h);outgoingLight=mix(outgoingLight,mix(vec3(.10,.10,.095),vec3(.25,.24,.21),n)*(.45+.6*L)*lm,et*.9*k);outgoingLight+=vec3(.05,.10,.015)*et*exp(-ag/2.5);outgoingLight=mix(outgoingLight,vec3(.10,.045,.02),smoothstep(.10,.0,abs(h-.10))*.8*k);}}
  else if(kd>9.5&&kd<10.5){float x1=1.-q.x*q.x,w=.075*sqrt(max(0.,x1))*(.55+n),e=abs(q.y+.06*sin(q.x*4.+sd)),g=exp(-ag/1.7),s1=step(abs(q.x),1.);   // 벤 자리: 갈라진 틈 가장자리가 쇳물처럼 달아 있다 식음(film-hit.js)
   outgoingLight*=mix(1.,.2,smoothstep(w*4.5,w,e)*s1*k);if(e<w)outgoingLight=mix(outgoingLight,vec3(.008),s1*k);outgoingLight+=(vec3(3.4,1.35,.32)*smoothstep(w*.9+.01,0.,abs(e-w))+vec3(1.5,.27,.025)*smoothstep(w*5.,w,e)*(.35+n)+vec3(2.4,1.,.25)*step(e,w)*step(.45,xn(vec3(q*8.,ag*2.))))*g*s1*k;}
  else if(kd>10.5){float md=d+(n-.5)*.95+(af-.5)*.2,fr=.34+.42*(1.-exp(-ag/.55)),g=exp(-ag/1.25),is=abs(xn(vec3(q*5.,sd+2.))-.52);   // 타들어 가는 자리: 불길이 가장자리로 번지고 속은 숯이 됨
   outgoingLight*=mix(1.,.16+.3*n,smoothstep(fr+.1,fr-.12,md)*k);outgoingLight+=(vec3(3.2,1.1,.2)*smoothstep(.085,0.,abs(md-fr))+vec3(2.6,.75,.1)*smoothstep(.06,0.,is)*step(md,fr)+vec3(1.1,.2,.02)*smoothstep(fr,fr-.5,md))*g*k;}
  else{float z=hxT[i].z,jp=z>.5&&z<1.5?floor(ag*11.)*3.7:0.,e1=abs(xn(vec3(q*(z>.5&&z<1.5?4.5:3.2),sd+jp))-.5),e2=abs(xn(vec3(q*7.,sd+5.))-.5),v=hxT[i].y;                          // 전기: 표면을 기는 줄기와 탄 자국
   float m1=smoothstep(z>.5&&z<1.5?.05:.035,.0,e1)*smoothstep(1.2,.2,d),m2=smoothstep(.03,0.,e2)*smoothstep(.9,.1,d);
   if(z>.5&&z<1.5){if(m1>.02&&v>.02)outgoingLight=m1>.45?vec3(.62,.80,.90):vec3(.04,.34,.85);}else{outgoingLight*=mix(1.,.30,max(m1,m2)*k*min(1.,ag*3.));outgoingLight+=vec3(.45,.95,2.4)*(m1+m2*.7)*v;}}
 }
 if(hxL.w>.01){vec3 lv=(viewMatrix*vec4(hxL.xyz,1.)).xyz+vViewPosition;float l2=dot(lv,lv);outgoingLight+=(diffuseColor.rgb*.85+.05)*hxC*hxL.w*(.22+.95*max(0.,dot(normal,lv/sqrt(l2+.01))))/(1.+l2*.16);}   // 불빛이 몸을 물들임
 if(hxF.a>.01)outgoingLight=mix(outgoingLight,hxF.rgb,hxF.a);
#include <opaque_fragment>`;
  function patch(m, U) {
    if (!m || m.userData.hx || !m.isMeshToonMaterial) return; if (window.FEEL3 && FEEL3.rimMat) FEEL3.rimMat(m);   // 윤곽 빛을 늘 먼저. 라운드마다 순서가 바뀌면 셰이더 4개를 다시 만들며 멈칫함
    m.userData.hx = 1; const prev = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { prev && prev.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vHx;\nvoid main() {').replace('#include <project_vertex>', `#include <project_vertex>
 {vec4 hw=vec4(transformed,1.);
 #ifdef USE_BATCHING
  hw=batchingMatrix*hw;
 #endif
 vHx=(modelMatrix*hw).xyz;}`);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', HEAD).replace('#include <opaque_fragment>', BODY); };
    m.customProgramCacheKey = () => (key ? key.call(m) : '') + '|hx'; m.needsUpdate = true;
  }
  function robot(R0) {
    let X = R0.hfx; if (X) return X; const vs = () => Array.from({ length: N }, () => new T.Vector4());
    X = R0.hfx = { spots: [], fl: 0, flL: 1, flc: [1, 1, 1], x: 0, v: 0, a: 0, av: 0, d: V(1, 0, 0), k: 120, c: 13, jit: 0, eye: 0, chk: 0, U: { hxN: { value: 0 }, hxI: { value: Array.from({ length: N }, () => new T.Matrix4()) }, hxS: { value: vs() }, hxT: { value: vs() }, hxF: { value: new T.Vector4() }, hxL: { value: new T.Vector4() }, hxC: { value: new T.Vector3() } } };
    patchAll(R0, X); skins(R0); return X;
  }
  function patchAll(R0, X) { X.chk = 1; R0.mirror.traverse(o => { if (o.isMesh && !o.userData.outline || o.userData.bat) for (const m of [].concat(o.material)) patch(m, X.U); }); }

  /* ── 묶음 ── */
  let kit = null, F = null, style = window.S2 ? 'mix' : 'base';
  function setup(b) {
    const L3 = kit.L3, q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); for (const n of ['iP', 'iV', 'iS', 'iC']) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(CFG.max * 4), 4).setUsage(T.DynamicDrawUsage)); g.instanceCount = 0;
    const fx = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, defines: { THIN: CFG.thin.toFixed(5) }, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); fx.frustumCulled = false; fx.layers.set(L3); fx.renderOrder = 13; b.scene.add(fx);
    // 장갑 조각: 휘고 귀퉁이가 뜯긴 판. 바깥 면은 도장, 나머지는 맨쇠, 달아오른 정도(iH)는 조각마다
    const pg = new T.BoxGeometry(1, .13, .74, 3, 1, 2).toNonIndexed(), A = pg.attributes.position, pt = new Float32Array(A.count); for (let i = 0; i < A.count; i++) { let x = A.getX(i), y = A.getY(i), z = A.getZ(i); pt[i] = y > 0 ? 1 : 0; const h = Math.sin(x * 9.1 + z * 17.3) * .5 + .5; if (Math.abs(x) > .4) z *= .55 + .5 * h; if (Math.abs(z) > .3) x *= .78 + .3 * h; y += -.42 * x * x + .22 * x * z; A.setXYZ(i, x, y, z); }
    for (let i = 0; i < A.count; i += 3) { const s = (pt[i] + pt[i + 1] + pt[i + 2]) > 2.5 ? 1 : 0; pt[i] = pt[i + 1] = pt[i + 2] = s; } pg.computeVertexNormals(); pg.setAttribute('pt', new T.BufferAttribute(pt, 1));
    const iH = new T.InstancedBufferAttribute(new Float32Array(CFG.plates * 4), 4).setUsage(T.DynamicDrawUsage); pg.setAttribute('iH', iH);
    const pm = (ol) => new T.ShaderMaterial({ side: ol ? T.BackSide : T.FrontSide, vertexShader: `attribute float pt;attribute vec4 iH;varying vec3 vN;varying vec4 vH;varying float vP;void main(){vP=pt;vH=iH;mat4 m=modelMatrix*instanceMatrix;vN=normalize(mat3(m)*normal);vec4 w=m*vec4(position,1.);${ol ? 'w.xyz+=normalize(mat3(m)*position)*.022;' : ''}gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `varying vec3 vN;varying vec4 vH;varying float vP;void main(){${ol ? 'gl_FragColor=vec4(.006,.007,.012,1.);' : 'float l=dot(normalize(vN),normalize(vec3(-.5,.8,.45)));vec3 b=vP>.5?vH.rgb:vec3(.15,.165,.19);b*=l>.45?1.25:l>-.1?.7:.32;gl_FragColor=vec4(b+vec3(2.,.42,.04)*vH.a*vH.a*(vP>.5?.06:1.),1.);'}
 #include <colorspace_fragment>
}` });
    const pl = new T.InstancedMesh(pg, pm(0), CFG.plates), po = new T.InstancedMesh(pg, pm(1), CFG.plates); po.instanceMatrix = pl.instanceMatrix; pl.instanceMatrix.setUsage(T.DynamicDrawUsage); for (const m of [pl, po]) { m.count = 0; m.frustumCulled = false; m.layers.set(L3); b.scene.add(m); }
    F = { b, fx, pl, po, iH, warm: 3, L: [], P: [], E: [], n: 0, r: V(1, 0, 0), u: V(0, 1, 0), f: V(0, 0, 1) };
  }
  function on() { const b = kit && kit.B; if (!b) return false; if (!F || F.b !== b) setup(b); const M = b.cam.matrixWorld; F.r.setFromMatrixColumn(M, 0); F.u.setFromMatrixColumn(M, 1); F.f.setFromMatrixColumn(M, 2); return true; }
  const qk = () => CFG.q[kit.Q] ?? 1, cnt = n => { const v = n * qk(); return Math.floor(v) + (R() < v % 1 ? 1 : 0); };

  /* 하나 넣기. z = 그리는 순서(작을수록 먼저 = 뒤), bk = 1초에 이만큼 기체 뒤로 물러남(연기가 윤곽을 가리지 않게) */
  function put(k, p, life, o = {}) { if (F.L.length < CFG.max - 60) F.L.push({ k, p: p.clone(), life, t: -(o.delay || 0), s0: o.s0 ?? 1, s1: o.s1 ?? o.s0 ?? 1, asp: o.asp || 1, y: o.y, a: o.a ?? 1, v: o.v || null, g: o.g || 0, drag: o.drag || 0, ax: o.ax || null, ax1: o.ax1, col: o.col || [1, 1, 1], c1: o.c1, rot: o.rot || 0, seed: o.seed ?? R() * 40, hold: o.hold ?? 0, ease: o.ease ?? 2, len: o.len || 0, z: o.z ?? 5, bk: o.bk || 0, roll: o.roll || 0, fol: o.fol, bnc: o.bnc ?? .35 }); }
  const plane = a => F.r.clone().multiplyScalar(Math.cos(a)).addScaledVector(F.u, Math.sin(a));
  const cone = (d, w) => d.clone().add(V(S() * w, S() * w, S() * w)).normalize();
  function sparks(p, d, n, sp, w, o = {}) { for (let i = cnt(n); i-- > 0;) { const s = sp * (.3 + R() * .95), v = d ? cone(d, w) : plane(R() * 6.283).addScaledVector(F.f, .2 + S() * .6).normalize(); put(K.spark, p, (o.life || .5) * (.55 + R() * .8), { v: v.multiplyScalar(s), g: o.g ?? -11, drag: o.drag ?? 1.5, s0: (o.w || .05) * (.6 + R() * .8), len: o.len || .07, a: o.a ?? 1.2, col: o.col || (R() < .55 ? HOT : R() < .7 ? GOLD : PALE), hold: .55, z: 8, bnc: o.bnc }); } }
  const smoke = (p, v, s, life, o = {}) => put(K.puff, p, life, { v, s0: s, s1: s * (o.grow || 2.4), a: o.a ?? .75, col: o.col || [.30, .31, .34], drag: o.drag ?? 1.8, g: o.up ?? .5, hold: .25, z: o.z ?? 1, bk: o.bk ?? 1.4, rot: R() * 6, roll: S() * .8, delay: o.delay, c1: o.c1 });
  const PAINT = { A: [.05, .16, .36], B: [.40, .035, .025] };
  function plate(p, v, s, o = {}) { if (F.P.length >= CFG.plates) F.P.shift(); F.P.push({ p: p.clone(), v, s, q: new T.Quaternion().setFromEuler(new T.Euler(R() * 6, R() * 6, R() * 6)), w: V(S(), S(), S()).normalize(), sp: o.spin ?? 6 + R() * 12, t: 0, heat: o.heat ?? 1, cool: o.cool || .55, col: o.col, life: o.life || 3.2, b: 0 }); }
  function plates(c, n, sp, s, o = {}) { for (let i = cnt(n); i-- > 0;) { const v = cone(c.rf.clone().lerp(c.n, .4).add(V(0, .35, 0)), 1.25).multiplyScalar(sp * (.4 + R() * .9)), k = v.dot(F.f); if (k > 0) v.addScaledVector(F.f, -k * .75); plate(c.p.clone().addScaledVector(c.n, .08), v, s * (.35 + R() * R() * 1.1), { col: PAINT[c.w], ...o }); } }
  const emit = (life, f, o = {}) => F.E.push({ t: -(o.delay || 0), life, f, acc: 0 });
  const later = (t, f) => F.E.push({ t: -t, life: 0, f, once: 1 });
  const glow = (p, col, k, z, life) => window.BLAST3 && BLAST3.glow(p, col, k, z, life);   // 젖은 바닥에 비친 빛(지금 게임 것)
  const kick = (t, a) => window.FEEL3 && FEEL3.kick && FEEL3.kick(t, a);
  /* 기체가 밀림: 앞으로 튀었다 돌아오는 용수철. a = 뒤로 젖혀지는 각 */
  function push(c, d, tilt, k = 120, damp = 13) { const X = robot(c.R); X.d.copy(c.d).setY(0).normalize(); X.v += d * Math.sqrt(k) * 1.5; X.av += tilt * Math.sqrt(k) * 1.5; X.k = k; X.c = damp; }
  function flash(c, col, a, life) { const X = robot(c.R); X.flc = col; X.fl = X.flL = life; X.flA = a; }

  /* 자국: 맞은 조각에 붙어 함께 움직임 */
  const KEEP = { 10: 3, 11: 2, 2: 0, 9: 1, 3: 2, 6: 2, 7: 3, 4: 3, 1: 4, 5: 4, 8: 4 };
  function spot(c, kind, r, o = {}) {
    const X = robot(c.R); let node = c.node || c.R.bd.g; node.updateWorldMatrix(true, false); const z = c.n.clone().normalize(), y = o.along ? null : V(0, 1, 0), x = o.along ? c.rf.clone().addScaledVector(z, -c.rf.dot(z)).normalize() : V(0, 1, 0).cross(z).normalize(); if (x.lengthSq() < .1) x.set(1, 0, 0); const yy = z.clone().cross(x).normalize(), at = new T.Matrix4().makeBasis(x, yy, z).setPosition(c.p), s = { kind, r, t: 0, seed: Math.floor(R() * 40), node, loc: node.matrixWorld.clone().invert().multiply(at), wp: c.p.clone(), wn: z.clone(), n0: z.clone().transformDirection(node.matrixWorld.clone().invert()), k: o.k || 1, ember: 0, z: o.st || 0, drip: 0, fade: o.fade || 0 };
    if (X.spots.length >= N) X.spots.splice(X.spots.reduce((b, q, i) => KEEP[q.kind] < KEEP[X.spots[b].kind] ? i : b, 0), 1); X.spots.push(s); return s;
  }

  /* 탄이 실제로 닿는 겉면을 찾음(부위 한가운데가 아니라). 삼각형을 모두 훑으면 한 발에 몇 ms씩 걸려 연사 때 끊기므로,
     모양마다 겉면 점을 넓이에 맞춰 한 번만 뽑아 두고(자리 3 + 방향 3) 탄 길에 가장 가까운 앞쪽 점을 고름 */
  const SKIN = new WeakMap(), _i4 = new T.Matrix4(), _o = V(0, 0, 0), _d = V(0, 0, 0);
  function skin(g) {
    let L = SKIN.get(g); if (L) return L; const P = g.attributes.position, I = g.index, n = Math.floor((I ? I.count : P.count) / 3), at = i => I ? I.getX(i) : i, sum = new Float32Array(n), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), tri = i => { a.fromBufferAttribute(P, at(i * 3)); b.fromBufferAttribute(P, at(i * 3 + 1)).sub(a); c.fromBufferAttribute(P, at(i * 3 + 2)).sub(a); };
    let all = 0; for (let i = 0; i < n; i++) { tri(i); all += b.cross(c).length(); sum[i] = all; }
    const m = all > 0 ? Math.min(CFG.skin, n * 3) : 0; L = new Float32Array(m * 6);
    for (let k = 0, i = 0; k < m; k++) { const to = (k + .5) / m * all; while (i < n - 1 && sum[i] < to) i++; tri(i); let u = (k * .7548777) % 1, v = (k * .5698403) % 1; if (u + v > 1) { u = 1 - u; v = 1 - v; } a.addScaledVector(b, u).addScaledVector(c, v); b.cross(c).normalize(); L.set([a.x, a.y, a.z, b.x, b.y, b.z], k * 6); }
    SKIN.set(g, L); return L;
  }
  const solid = m => m.geometry && m.geometry.attributes.position && !m.userData.outline;
  function skins(R0) { for (let q = 0; q < 8; q++) for (const m of kit.slotMeshes(R0, q)) if (solid(m)) skin(m.geometry); }
  function touch(ms, from, d, c) {
    let best = 1e9, bm = null, bk = 0, bL = null; const far = from.distanceTo(c.p);
    for (const m of ms) { if (!solid(m)) continue; const L = skin(m.geometry); m.updateWorldMatrix(true, false); _i4.copy(m.matrixWorld).invert(); _o.copy(from).applyMatrix4(_i4); _d.copy(d).transformDirection(_i4); const s = m.matrixWorld.getMaxScaleOnAxis(), ox = _o.x, oy = _o.y, oz = _o.z, dx = _d.x, dy = _d.y, dz = _d.z;
      for (let k = 0; k < L.length; k += 6) { const x = L[k] - ox, y = L[k + 1] - oy, z = L[k + 2] - oz, h = x * dx + y * dy + z * dz, w = (x * x + y * y + z * z - h * h) * s * s * 16 + (h * s - far) * 2; if (w < best) { best = w; bm = m; bk = k; bL = L; } } }   // 길에서 0.25 벗어난 것과 0.5 더 깊은 것을 같게 봄
    if (!bm) return false; c.p.set(bL[bk], bL[bk + 1], bL[bk + 2]).applyMatrix4(bm.matrixWorld); c.n.set(bL[bk + 3], bL[bk + 4], bL[bk + 5]).transformDirection(bm.matrixWorld); if (c.n.dot(d) > 0) c.n.negate(); c.node = bm; return true;
  }
  function contact(f, j = 0) {
    const R0 = kit.B.R[f.tw], q = Math.max(0, ['body', 'legs', 'weapon', 'head', 'shield', 'weapon2', 'weapon3', 'weapon4', 'ring', 'armR', 'armL'].indexOf(f.e.sub || f.e.part)), to = f.to.clone().add(V(S() * j, S() * j * 1.5, S() * j)), d = to.clone().sub(f.from).normalize(), c = { R: R0, w: f.tw, q, e: f.e, d, p: to.clone(), n: d.clone().negate(), node: null };
    touch(kit.slotMeshes(R0, q), f.from, d, c) || touch(kit.slotMeshes(R0, 0), f.from, d, c);
    if (!c.node) { c.node = kit.slotMeshes(R0, q)[0] || null; }
    if (c.n.dot(d) > -.25) c.n.addScaledVector(d, -.6).normalize(); c.rf = d.clone().addScaledVector(c.n, -2 * d.dot(c.n)); if (f.e.res === 'bounce') c.rf.multiplyScalar(.7).addScaledVector(d, .45); c.rf.add(V(0, f.e.res === 'bounce' ? .55 : .2, 0)); if (f.e.res === 'bounce') c.rf.y = Math.max(c.rf.y, .3); c.rf.normalize(); c.back = d.clone().negate(); c.c = c.p.clone().addScaledVector(c.n, .12).addScaledVector(F.f, .35); c.foot = R0.mirror.position.clone(); return c;
  }
  const floorDust = (c, n, sp, col, a = .5) => { for (let i = cnt(n); i-- > 0;) { const an = R() * 6.283, v = V(Math.cos(an), 0, Math.sin(an)); smoke(c.foot.clone().addScaledVector(v, .5).setY(.12 + (c.R && c.R.ey || 0)), v.multiplyScalar(sp * (.5 + R())), .22 + R() * .2, .7 + R() * .4, { col, a, drag: 3.4, up: .25, bk: .3, grow: 2 }); } };
  const jag = (a, b, w, amp, out) => { const n = Math.max(3, Math.round(a.distanceTo(b) / .32)), P = [a.clone()]; for (let i = 1; i <= n; i++) P.push(a.clone().lerp(b, i / n).add(i < n ? V(S() * amp, S() * amp, S() * amp * .5) : V(0, 0, 0))); for (let i = 1; i < P.length; i++) out.push([P[i - 1], P[i], w * (1 - .45 * i / P.length)]); return out; };
  function bolts(k, list, life, col, o = {}) { for (const [a, b, w] of list) { const d = b.clone().sub(a); put(k, a.clone().addScaledVector(d, -.04), life, { ax: d, len: 1.08, s0: w, a: 1, col, hold: .7, z: o.z ?? 9, delay: o.delay }); } }
  const body = (c, r = .9) => kit.partPoint(c.R, Math.floor(R() * 4)).add(V(S() * r, S() * r, 0)).addScaledVector(F.f, .85);

  /* ═════ 나. 묵직한 금속 ═════ */
  const metal = {
    pen(c, big) {
      if (!big) { spot(c, D.pock, .15); sparks(c.c, c.rf, 6, 12, .9, { w: .036, life: .45, len: .06 }); put(K.flash, c.c, .06, { s0: .55, col: GOLD, z: 7 }); if (R() < .4) plates(c, 1, 4, .13); push(c, .035, .012); if (R() < .3) kit.light3(c.c, 0xffa050, 8, .06); return; }
      const M = CFG.metal, s = spot(c, D.crater, .62); kit.stop3(M.stop); push(c, M.push, .30, 95, 11); kick(.16, .2); kit.light3(c.c, 0xffa050, 45, .22); glow(c.p, HOT, 1, 1.4, .3);
      put(K.flash, c.c, .09, { s0: 2.7, s1: 3.1, col: GOLD, hold: .5, z: 7 }); put(K.glow, c.c, .3, { s0: 2.6, s1: 1.4, a: .5, col: HOT, z: 6 }); put(K.jet, c.c, .16, { ax: c.rf.clone(), len: 2.1, s0: .7, s1: 1, col: HOT, z: 6, hold: .3 });
      sparks(c.c, c.rf, M.sparks, 17, .95, { w: .07, life: .95, len: .085, g: -13 }); sparks(c.c, null, 18, 8, 0, { w: .05, life: .8 }); plates(c, M.plates, 7, .5); plates(c, 9, 9, .2);
      for (let i = cnt(5); i-- > 0;) smoke(c.p, V(S() * 1.2, .8 + R(), S()), .3 + R() * .2, 1 + R() * .5, { col: [.16, .15, .16], a: .6, delay: .04 + R() * .08 });
      floorDust(c, 10, 2.6, [.34, .32, .30]);
      emit(1.5, (dt, e) => { for (e.acc += dt * 26 * qk() * (1 - e.t / 1.5); e.acc > 1; e.acc--) put(K.spark, s.wp.clone().addScaledVector(s.wn, .08), .9, { v: s.wn.clone().multiplyScalar(.6 + R()).add(V(S() * 1.1, R() * .8, S() * .8)), g: -10, s0: .05, len: .05, col: HOT, hold: .7, z: 8 }); }, { delay: .08 });   // 구멍에서 뚝뚝 떨어지는 쇳물
      kit.snd('hitstop.heavy', c.w);   // 쇳소리는 assembly-3d.html의 hitSnd3가 냄
    },
    ric(c, big) {
      if (!big) { if (R() < .5) spot(c, D.gouge, .16, { along: 1 }); sparks(c.c, c.rf, 7, 17, .38, { w: .032, life: .4, len: .06, col: R() < .5 ? PALE : GOLD }); push(c, .012, .004); return; }
      spot(c, D.gouge, .6, { along: 1 }); kit.stop3(.07); push(c, .26, .13, 110, 12); kick(.12, .13); kit.light3(c.c, 0xffd9a0, 30, .14); glow(c.p, GOLD, .8, 1.1, .25);
      put(K.flash, c.c, .07, { s0: 1.7, col: PALE, z: 7, hold: .5 }); sparks(c.c, c.rf, 46, 24, .34, { w: .06, life: .8, len: .08, col: null }); sparks(c.c, c.rf, 10, 9, 1, { w: .045, life: .7 }); plates(c, 3, 7, .26);
      put(K.spark, c.c, .5, { v: c.rf.clone().multiplyScalar(26), g: -6, s0: .16, len: .09, a: 1.6, col: PALE, hold: .8, z: 8 });   // 튕겨 나가는 탄
      kit.snd('hitstop.heavy', c.w, { vol: .6 });   // 튕김은 '깡'이 앞에 나오게 쿵은 작게
    },
    he(c) {
      spot(c, D.soot, 1.05, { st: 0 }); spot(c, D.crater, .42, { k: .9 }); kit.stop3(.15); push(c, .95, .42, 70, 9); kick(.22, .3); kit.light3(c.c, 0xff8a30, 45, .4); glow(c.p, HOT, 1.2, 2.2, .45);
      put(K.flash, c.c, .1, { s0: 4, s1: 4.8, col: GOLD, hold: .5, z: 7 }); put(K.glow, c.c, .45, { s0: 4.4, s1: 2.4, a: .5, col: HOT, z: 6 });
      for (let i = cnt(20); i-- > 0;) { const a = R() * 6.283, v = plane(a).multiplyScalar(2.2 + R() * 3.4); smoke(c.p.clone().addScaledVector(F.f, -.5), v.add(V(0, 1, 0)), .5 + R() * .45, .9 + R() * .7, { col: [1.5, .46, .07], c1: [.10, .095, .10], a: .92, drag: 3.6, grow: 2, bk: 2.2, z: 2 }); }
      sparks(c.c, c.n, 60, 15, 1.7, { w: .065, life: 1, len: .085 }); plates(c, 14, 8.5, .46); plates(c, 12, 11, .2); floorDust(c, 20, 4.2, [.36, .33, .30], .6); put(K.wave, c.foot.clone().setY(.07 + (c.R && c.R.ey || 0)), .5, { ax: V(0, 1, 0), s0: 1, s1: 6.4, a: .45, col: [.62, .52, .42], z: 0, ease: 3 }); kit.scorch3(c.foot.x, c.foot.z, 1);
      kit.snd('explode.large', c.w); kit.snd('hitstop.heavy', c.w);
    },
    acid(c) {
      const s = spot(c, D.acid, .44, { st: 0 }); push(c, .2, .1); kit.light3(c.c, 0x9aff70, 16, .25);
      for (let i = cnt(26); i-- > 0;) put(K.drop, c.c, .5 + R() * .5, { v: cone(c.rf, 1.4).multiplyScalar(2 + R() * 5), g: -12, s0: .06 + R() * .08, len: .045, col: [.16, .42, .05], hold: .8, z: 5 });
      emit(3, (dt, e) => { for (e.acc += dt * 11 * qk(); e.acc > 1; e.acc--) { const p = s.wp.clone().add(V(S() * .7, S() * .5, 0)).addScaledVector(s.wn, .1); smoke(p, V(S() * .3, 1 + R() * .6, 0), .13, .9, { col: [.34, .40, .26], a: .5, grow: 3 }); if (R() < .5) put(K.drop, p.setY(p.y - .5), .7, { v: V(0, -.6, 0), g: -8, s0: .07, len: .09, col: [.18, .45, .06], hold: .9 }); if (R() < .2) sparks(p, s.wn, 2, 3, 1, { w: .03, life: .3 }); } });
      later(.7, () => { const q = { ...c, p: s.wp.clone(), n: s.wn }; plates(q, 3, 2.4, .32, { heat: 0 }); }); later(1.5, () => plates({ ...c, p: s.wp.clone(), n: s.wn }, 2, 1.8, .26, { heat: 0 }));   // 녹아 헐거워진 판이 떨어짐
      kit.snd('elem.corrode', c.w, { dur: 2.5 });
    },
    emp(c) {
      const s = spot(c, D.volt, 1.5, { st: 0 }), X = robot(c.R); kit.stop3(.08); push(c, .2, .16); X.jit = 1.1; X.eye = 1.3; kit.light3(c.c, 0x6fb4ff, 40, .25); glow(c.p, BLUE, 1.1, 1.5, .4); put(K.flash, c.c, .1, { s0: 2.6, col: [.4, .7, 1], z: 7, hold: .5 }); sparks(c.c, c.rf, 20, 12, 1.2, { col: [.45, .72, 1], life: .5 });
      emit(1.7, (dt, e) => { const k = 1 - e.t / 1.7; s.ember = k * (.35 + R() * .9); e.re = (e.re || 0) - dt; if (e.re > 0) return; e.re = .06; const L = []; for (let i = 0; i < 3; i++) jag(i ? body(c) : s.wp.clone().addScaledVector(F.f, .4), body(c), .09 * k + .035, .34, L); if (R() < .5) { const g = c.R.mirror.position.clone().add(V(S() * 2.4, .05, S() * 1.4)), a = kit.partPoint(c.R, 1).addScaledVector(F.f, .4); jag(a, g, .07, .5, L); sparks(g, V(0, 1, 0), 3, 5, .9, { life: .35 }); glow(g, BLUE, .5, .6, .15); } bolts(K.bolt, L, .07, BLUE); if (R() < .45) sparks(body(c), null, 7, 6, 0, { w: .04, life: .7, col: GOLD }); if (R() < .5) kit.light3(body(c), 0x6fb4ff, 14, .06); });
      kit.snd('elem.elec', c.w); kit.snd('hitstop.heavy', c.w);
    },
    brk(c) {
      kit.stop3(.15); push(c, .6, .34, 85, 10); kick(.2, .26); kit.light3(c.c, 0xffa050, 45, .3); glow(c.p, HOT, 1, 1.6, .35); put(K.flash, c.c, .09, { s0: 3, col: GOLD, z: 7, hold: .5 }); sparks(c.c, null, 46, 13, 0, { w: .065, life: 1, len: .085 }); plates(c, 11, 7, .5); plates(c, 12, 9, .2); for (let i = cnt(6); i-- > 0;) smoke(c.p, V(S() * 1.6, 1 + R(), S()), .34, 1.2, { col: [.15, .14, .15], a: .6 });
      const at = c.p.clone().sub(c.R.mirror.position); emit(2, (dt, e) => { const p = c.R.mirror.position.clone().add(at).addScaledVector(F.f, .3), k = 1 - e.t / 2; for (e.acc += dt * 60 * k * k * qk(); e.acc > 1; e.acc--) sparks(p, V(-.3, 1, .2), 1.4, 7, 1, { w: .045, life: .8 }); }); kit.snd('broken', c.w); kit.snd('hitstop.heavy', c.w); kit.snd('explode.small', c.w);
      later(.85, () => { kick(.1, .1); kit.snd('hitstop.heavy', c.w); });   // 떨어진 무기가 바닥을 치는 쿵
    },
  };

  /* ═════ 다. 화려한 만화 ═════ */
  const Y = [1, .52, .04], O = [1, .24, .02], CY = [.05, .55, .95];
  const star = (p, s, col, n, life, o = {}) => put(K.star, p, life, { s0: s * .6, s1: s, y: n, col, hold: .8, ease: 4, z: 10, rot: R() * 6, ...o });
  const wedges = (p, n, l, w, col, r0, o = {}) => { const a0 = R() * 6.28, m = Math.max(3, cnt(n)); for (let i = 0; i < m; i++) { const d = plane(a0 + i / m * 6.283 + S() * .3), ll = l * (.55 + R() * .8); put(K.wedge, p.clone().addScaledVector(d, r0 * .5), .2 + R() * .08, { v: d.clone().multiplyScalar(r0 * 7), drag: 9, ax: d, len: ll * .35, ax1: ll, s0: w * (.7 + R() * .6), s1: 0, col, hold: .3, z: 9, ...o }); } };
  const clouds = (p, n, sp, s, col, o = {}) => { const a0 = R() * 6.28, m = Math.max(3, cnt(n)); for (let i = 0; i < m; i++) { const d = plane(a0 + i / m * 6.283 + S() * .3); put(K.cloud, p.clone().addScaledVector(d, s * .4), .55 + R() * .25, { v: d.multiplyScalar(sp * (.6 + R() * .7)), drag: 4.2, s0: s * .5, s1: s * (1 + R() * .5), col, hold: 1, z: 3, bk: 1.6, rot: S() * .6, ease: 3, ...o }); } };
  const toon = {
    pen(c, big) {
      if (!big) { spot(c, D.crack, .15, { fade: 1.6 }); star(c.c, .8 + R() * .5, R() < .5 ? Y : O, 7, .19); if (R() < .45) wedges(c.c, 3, .5, .1, Y, .3); push(c, .03, .01); return; }
      spot(c, D.crack, .8); kit.stop3(CFG.toon.stop); push(c, CFG.toon.push, .26, 210, 11); kick(.12, .16); flash(c, [.95, .93, .86], .92, .09); kit.light3(c.c, 0xffc060, 30, .15); glow(c.p, GOLD, .8, 1.2, .25);
      put(K.dots, c.c, .38, { s0: 2.6, s1: 4.6, col: [1, .30, .03], z: 2, hold: .6, a: .95 }); star(c.c, 2.7, O, 13, .15); star(c.c, 1.7, Y, 9, .24, { delay: .05, z: 11 }); put(K.band, c.c, .34, { s0: 1.2, s1: 5.2, col: Y, z: 4, hold: 1, ease: 3 }); put(K.band, c.c, .36, { delay: .06, s0: .8, s1: 3.4, col: O, z: 4, hold: 1, ease: 3 });
      wedges(c.c, 12, 1.7, .22, Y, 1.35); put(K.focus, c.c, .13, { a: .75, hold: .8, z: 12 }); clouds(c.p, 7, 4.2, .85, [.62, .60, .66], { delay: .07 }); plates(c, 8, 8, .36, { heat: .5, cool: .3 }); for (let i = 0; i < 4; i++) put(K.glint, c.c.clone().add(plane(R() * 6.28).multiplyScalar(.8 + R() * 1.3)), .22, { delay: .16 + R() * .22, s0: .3, s1: .8, col: PALE, z: 11 });
      kit.snd('hit.pen', c.w); kit.snd('weak', c.w); kit.snd('hitstop.heavy', c.w);
    },
    ric(c, big) {
      const a = Math.atan2(c.rf.dot(F.u), c.rf.dot(F.r)); if (!big) { star(c.c, .65, CY, 6, .17); for (let i = 0; i < 2; i++) { const d = cone(c.rf, .7); put(K.wedge, c.c, .22, { v: d.clone().multiplyScalar(8), ax: d, len: .5, ax1: 1.5, s0: .22, s1: 0, col: i ? Y : CY, z: 9 }); } push(c, .01, .003); return; }
      spot(c, D.gouge, .55, { along: 1 }); kit.stop3(.07); push(c, .18, .1, 220, 12); kick(.1, .1); flash(c, [.75, .88, .95], .55, .06); kit.light3(c.c, 0xbfe4ff, 24, .12); glow(c.p, [.5, .8, 1], .7, 1, .22); star(c.c, 1.5, CY, 8, .15, { z: 11 });
      put(K.slash, c.c.clone().addScaledVector(c.rf, .3), .26, { s0: 1, s1: 3, col: CY, rot: a, z: 10, hold: 1, ease: 3 }); put(K.slash, c.c.clone().addScaledVector(c.rf, .8), .24, { delay: .05, s0: .8, s1: 2.1, col: [.4, .8, 1], rot: a, z: 10, hold: 1, ease: 3 });
      for (let i = 0; i < 6; i++) { const d = cone(c.rf, .75); put(K.wedge, c.c.clone().addScaledVector(d, .3), .24, { v: d.clone().multiplyScalar(11), drag: 5, ax: d, len: .5, ax1: 2 * (.5 + R()), s0: .16, s1: 0, col: i % 2 ? CY : Y, z: 9 }); } put(K.wedge, c.c, .3, { v: c.rf.clone().multiplyScalar(24), ax: c.rf.clone(), len: 1.2, ax1: 2.4, s0: .3, s1: .1, col: Y, z: 11, hold: .8 });
      for (let i = 0; i < 3; i++) put(K.glint, c.c.clone().addScaledVector(c.rf, .6 + i * .7), .2, { delay: .05 + i * .06, s0: .5, s1: 1, col: [.8, .95, 1], z: 11 }); kit.snd('hit.bounce', c.w); kit.snd('weak.hit', c.w);
    },
    he(c) {
      spot(c, D.soot, 1, { st: 1 }); kit.stop3(.13); push(c, .7, .36, 130, 10); kick(.18, .26); flash(c, [.98, .62, .2], .85, .12); kit.light3(c.c, 0xff9a40, 45, .3); glow(c.p, HOT, 1.1, 2.2, .4); const bk = c.p.clone().addScaledVector(F.f, -.9);
      put(K.dots, bk, .5, { s0: 4, s1: 7.4, col: [1, .20, .02], z: 0, hold: .6 }); star(bk, 5.6, O, 17, .2, { z: 1 }); star(bk, 4, Y, 12, .24, { delay: .04, z: 1.5 }); star(c.c, 1.9, Y, 9, .14, { z: 11 }); put(K.band, bk, .44, { s0: 2, s1: 8, col: Y, z: 1.8, hold: 1, ease: 3 }); put(K.band, bk, .46, { delay: .08, s0: 1.4, s1: 5.6, col: O, z: 1.8, hold: 1, ease: 3 });
      wedges(bk, 16, 2.4, .32, Y, 2.6, { z: 1.7 }); clouds(bk, 11, 6.4, 1.25, [1, .40, .05], { delay: .08, z: 2 }); clouds(bk, 9, 4, 1.15, [.58, .55, .60], { delay: .2, z: 2.2 }); put(K.focus, c.c, .16, { a: .8, hold: .8, z: 12 }); plates(c, 12, 9.5, .4, { heat: .5, cool: .3 }); for (let i = cnt(9); i-- > 0;) { const a = R() * 6.28, v = V(Math.cos(a), 0, Math.sin(a)); put(K.cloud, c.foot.clone().addScaledVector(v, .7).setY(.3), .6, { v: v.multiplyScalar(5), drag: 4, s0: .3, s1: .8, col: [.55, .50, .46], hold: 1, z: 3, bk: .4 }); } kit.scorch3(c.foot.x, c.foot.z, 1);
      kit.snd('explode.large', c.w); kit.snd('weak', c.w);
    },
    acid(c) {
      const s = spot(c, D.acid, .46, { st: 1 }); push(c, .2, .14, 220, 9); flash(c, [.45, .9, .2], .6, .08); kit.light3(c.c, 0x9aff70, 18, .2); put(K.goo, c.c, .34, { s0: 1.2, s1: 2.7, col: GREEN, hold: .85, ease: 4, z: 10, rot: R() * 6 }); put(K.band, c.c, .3, { s0: .9, s1: 3.2, col: GREEN, z: 4, hold: 1 });
      for (let i = cnt(12); i-- > 0;) put(K.goo, c.c, .45 + R() * .3, { v: cone(c.rf, 1.6).multiplyScalar(3 + R() * 4), g: -10, s0: .16 + R() * .24, s1: .1, col: GREEN, hold: .9, z: 9, rot: R() * 6, roll: S() * 8 });
      emit(2.8, (dt, e) => { for (e.acc += dt * 8 * qk(); e.acc > 1; e.acc--) { const p = s.wp.clone().add(V(S() * .9, S() * .6, 0)).addScaledVector(F.f, .3); if (R() < .6) put(K.band, p, .4, { v: V(S() * .3, 1.3, 0), s0: .1, s1: .3 + R() * .2, col: GREEN, z: 9, hold: 1, seed: 0 }); else put(K.cloud, p, .7, { v: V(S() * .5, 1.5, 0), s0: .15, s1: .5, col: [.35, .62, .22], z: 3, hold: 1, bk: 1.2 }); } }); kit.snd('hit.chem', c.w); kit.snd('elem.corrode', c.w);
    },
    emp(c) {
      const s = spot(c, D.volt, 1.7, { st: 1 }), X = robot(c.R); kit.stop3(.08); push(c, .2, .14, 220, 9); X.jit = 1.3; X.eye = 1.3; flash(c, [.55, .85, .98], .9, .09); kit.light3(c.c, 0x6fc4ff, 34, .2); glow(c.p, BLUE, 1, 1.5, .35); star(c.c, 2.3, CY, 10, .17, { z: 11 }); put(K.dots, c.c, .4, { s0: 2.4, s1: 4.6, col: [.02, .30, .85], z: 2, hold: .6 }); put(K.band, c.c, .36, { s0: 1, s1: 5, col: CY, z: 4, hold: 1, ease: 3 });
      emit(1.5, (dt, e) => { const k = 1 - e.t / 1.5; s.ember = 1; e.re = (e.re || 0) - dt; if (e.re > 0) return; e.re = .085; const L = [], c0 = kit.partPoint(c.R, 0).addScaledVector(F.f, 1), m = 3 + Math.round(2 * k), a0 = R() * 6.28; for (let i = 0; i < m; i++) { const d = plane(a0 + i / m * 6.283 + S() * .5); jag(c0.clone().addScaledVector(d, .35), c0.clone().addScaledVector(d, 1.3 + R() * 1.1 * k), .24 * k + .06, .6, L); } bolts(K.zig, L, .1, CY, { z: 9 }); if (R() < .3) flash(c, [.55, .85, .98], .45, .04); }); later(1.5, () => { s.ember = 0; s.k = .01; }); kit.snd('elem.elec', c.w); kit.snd('weak', c.w);
    },
    brk(c) {
      kit.stop3(.14); push(c, .5, .34, 170, 9); kick(.18, .24); flash(c, [.98, .9, .8], .92, .1); kit.light3(c.c, 0xffc060, 40, .25); glow(c.p, GOLD, 1, 1.6, .35); put(K.dots, c.c, .45, { s0: 3, s1: 5.6, col: [1, .12, .03], z: 2, hold: .6 }); star(c.c, 3.9, [1, .10, .02], 15, .2); star(c.c, 2.6, Y, 10, .27, { delay: .05, z: 11 }); put(K.band, c.c, .42, { s0: 1.4, s1: 6.4, col: [1, .14, .03], z: 4, hold: 1, ease: 3 });
      for (const a of [.7, -.55]) for (const sg of [1, -1]) { const d = plane(a).multiplyScalar(sg); put(K.wedge, c.c, .3, { ax: d, len: 1.2, ax1: 3.6, s0: .42, s1: 0, col: Y, z: 12, hold: .4 }); } wedges(c.c, 12, 1.9, .24, Y, 1.7); clouds(c.p, 9, 5, 1, [.62, .60, .66], { delay: .08 }); plates(c, 14, 9, .44, { heat: .5, cool: .3 }); put(K.focus, c.c, .15, { a: .8, hold: .8, z: 12 }); kit.snd('broken', c.w); kit.snd('weak', c.w);
      emit(1.1, (dt, e) => { const ch = kit.B.chunks[kit.B.chunks.length - 1]; if (!ch) return; for (e.acc += dt * 13 * qk(); e.acc > 1; e.acc--) put(K.cloud, ch.m.position, .5, { s0: .5, s1: .2, col: [.60, .58, .64], z: 3, hold: 1 }); }, { delay: .06 });   // 날아가는 무기 뒤의 구름 꼬리
    },
  };

  /* ═════ 라. 고증 ═════ */
  const real = {
    pen(c, big) {
      const s = spot(c, D.hole, big ? .42 : .15); if (!big) { sparks(c.c, c.back, 7, 10, .8, { w: .03, life: .28, len: .04 }); put(K.flash, c.c, .035, { s0: .42, col: PALE, z: 7 }); smoke(c.c, c.n.clone().multiplyScalar(1.2), .12, .5, { col: [.42, .40, .38], a: .6, bk: .4 }); push(c, .012, .004); if (R() < .35) later(.03, () => exit(c, .3)); return; }
      const C = CFG.real; kit.stop3(C.stop); push(c, C.push, .10, 130, 16); kick(.09, .1); kit.light3(c.c, 0xffc890, 26, .07); glow(c.p, GOLD, .6, .9, .15); put(K.flash, c.c, .045, { s0: 1.2, col: PALE, z: 7, hold: .6 }); sparks(c.c, c.back, 24, 15, .55, { w: .03, life: .3, len: .035, col: PALE }); sparks(c.c, c.n, 16, 6, 1.6, { w: .026, life: .4, len: .035 }); put(K.wave, c.c, .16, { ax: c.n.clone(), s0: .3, s1: 1.7, a: .35, col: [.7, .68, .64], z: 6 });
      later(.05, () => exit(c, 1)); later(.13, () => { kit.light3(s.wp.clone().addScaledVector(s.wn, .3), 0xff7a30, 22, .12); put(K.jet, s.wp.clone().addScaledVector(F.f, .1), .2, { ax: s.wn.clone(), len: 1.3, s0: .24, s1: .4, col: HOT, z: 7 }); sparks(s.wp.clone().addScaledVector(s.wn, .1), s.wn, 20, 8, .7, { w: .028, life: .4, len: .04 }); kit.snd('explode.small', c.w); push(c, .06, .03); });   // 안에서 한 번 터져 구멍으로 새어 나옴
      emit(C.smoke, (dt, e) => { const k = 1 - e.t / C.smoke; s.ember = (.25 + .75 * k) * (.35 + R() * .8); const p = s.wp.clone().addScaledVector(s.wn, .06); for (e.acc += dt * 30 * qk(); e.acc > 1; e.acc--) { smoke(p, s.wn.clone().multiplyScalar(1.5 * k + .25).add(V(.12, 1.1 + R() * .3, -.1)), .08, 1.3 + R() * .5, { col: [.13, .125, .13], c1: [.30, .30, .32], a: .62, grow: 5.4, drag: 1.3, up: .55, bk: .75 }); if (R() < .30 * k) put(K.jet, p, .16, { ax: s.wn.clone().add(V(S() * .3, .9, 0)), len: .55 * k + .15, s0: .13, s1: .2, col: HOT, z: 7 }); if (R() < .22 * k) sparks(p, s.wn, 2, 4, 1, { w: .022, life: .5, len: .035 }); } if (R() < dt * 9 * k) kit.light3(p, 0xff7a30, 7, .07); }, { delay: .16 }); kit.snd('hit.pen', c.w);
    },
    ric(c, big) {
      if (!big) { if (R() < .6) spot(c, D.scoop, .13, { along: 1 }); sparks(c.c, c.rf, 8, 18, .2, { w: .028, life: .28, len: .035, col: PALE }); if (R() < .4) put(K.spark, c.c, .35, { v: c.rf.clone().multiplyScalar(34), g: -5, s0: .035, len: .04, a: 1.2, col: GOLD, hold: .8, z: 8 }); return; }
      spot(c, D.scoop, .5, { along: 1 }); kit.stop3(.03); push(c, .09, .05, 140, 16); kick(.07, .07); kit.light3(c.c, 0xffe0b0, 18, .06); glow(c.p, GOLD, .45, .7, .14); put(K.flash, c.c, .04, { s0: .9, col: PALE, z: 7 }); sparks(c.c, c.rf, 42, 26, .17, { w: .026, life: .36, len: .04, col: PALE }); sparks(c.c, c.n, 9, 5, 1.4, { w: .024, life: .4, len: .035 });
      put(K.spark, c.c, .7, { v: c.rf.clone().add(V(0, .1, 0)).multiplyScalar(30), g: -7, s0: .09, len: .05, a: 1.6, col: GOLD, hold: .85, z: 8 }); for (let i = 0; i < 4; i++) smoke(c.c, c.rf.clone().multiplyScalar(2 + i).add(V(0, .3, 0)), .08, .5, { col: [.46, .44, .42], a: .4, bk: .3 }); kit.snd('hit.bounce', c.w);
    },
    he(c) {
      spot(c, D.soot, 1.1, { st: 2 }); kit.stop3(.06); push(c, .42, .20, 90, 12); kick(.16, .2); kit.light3(c.c, 0xffb070, 45, .1); glow(c.p, HOT, .9, 1.6, .2); put(K.flash, c.c, .06, { s0: 3, col: PALE, z: 7, hold: .5 }); put(K.ring, c.c, .2, { s0: 1, s1: 7, a: .5, col: [.8, .82, .86], z: 6, ease: 1.6 }); put(K.wave, c.foot.clone().setY(.07 + (c.R && c.R.ey || 0)), .4, { ax: V(0, 1, 0), s0: .8, s1: 7.4, a: .5, col: [.55, .52, .48], z: 0, ease: 1.8 });
      for (let i = cnt(22); i-- > 0;) { const v = plane(R() * 6.283).multiplyScalar(1.5 + R() * 4.6); smoke(c.p.clone().addScaledVector(F.f, -.4), v, .34 + R() * .4, 1 + R() * .9, { col: [.60, .24, .07], c1: [.17, .16, .155], a: .85, drag: 4.4, grow: 2.3, bk: 2.4, z: 2 }); } sparks(c.c, null, 60, 24, 0, { w: .022, life: .34, len: .03, col: PALE, drag: 3 }); plates(c, 5, 9, .17); floorDust(c, 16, 5, [.36, .34, .32], .5); kit.scorch3(c.foot.x, c.foot.z, 1); const s = spot(c, D.hole, .2);
      for (let i = 0; i < 8; i++) later(.15 + R() * .4, () => { const g = c.foot.clone().add(V(S() * 5, .05, S() * 3)); sparks(g, V(0, 1, 0), 2, 3.5, .8, { w: .02, life: .3, len: .035 }); });   // 뒤늦게 떨어지는 파편
      emit(1.8, (dt, e) => { for (e.acc += dt * 12 * qk(); e.acc > 1; e.acc--) smoke(s.wp.clone().add(V(S() * .7, S() * .6, 0)), V(S() * .3, .9, 0), .14, 1.2, { col: [.20, .19, .19], a: .4, grow: 3.4 }); }, { delay: .3 }); kit.snd('explode.large', c.w);
    },
    acid(c) {
      const s = spot(c, D.acid, .36, { st: 2 }); push(c, .05, .02, 140, 16); for (let i = cnt(30); i-- > 0;) put(K.drop, c.c, .35 + R() * .4, { v: cone(c.rf, 1.1).multiplyScalar(2 + R() * 5), g: -14, s0: .025 + R() * .03, len: .035, col: [.30, .36, .14], hold: .8, z: 5 }); for (let i = 0; i < 5; i++) smoke(c.c, cone(c.n, 1).multiplyScalar(1.6), .14, .7, { col: [.46, .48, .38], a: .5, bk: .8 });
      emit(3.2, (dt, e) => { for (e.acc += dt * 22 * qk() * (1 - e.t / 4); e.acc > 1; e.acc--) { const p = s.wp.clone().add(V(S() * .6, .2 - R() * (.3 + s.drip), 0)).addScaledVector(s.wn, .06); smoke(p, V(.15 + S() * .15, .9 + R() * .5, 0), .12, 1.2 + R() * .5, { col: [.50, .52, .42], a: .5, grow: 5, bk: .8 }); if (R() < .12) put(K.drop, p, .8, { v: V(0, -.3, 0), g: -9, s0: .035, len: .07, col: [.20, .20, .13], hold: .9 }); } }); kit.snd('hit.chem', c.w); kit.snd('elem.corrode', c.w);
    },
    emp(c) {
      const s = spot(c, D.volt, .85, { st: 2 }), X = robot(c.R); push(c, .05, .05, 140, 14); X.jit = .35; X.eye = 2; kit.light3(c.c, 0x9fc8ff, 26, .08); glow(c.p, BLUE, .7, .9, .2); put(K.flash, c.c, .07, { s0: 1.9, col: [.6, .8, 1], z: 7 }); sparks(c.c, c.rf, 18, 9, 1, { col: [.7, .85, 1], w: .024, life: .3, len: .035 });
      const J = [0, 1, 3, 2].map(q => kit.partPoint(c.R, q).sub(c.R.mirror.position)); emit(2.2, (dt, e) => { const k = 1 - e.t / 2.2; s.ember = R() < .5 ? k * R() * .9 : 0; for (e.acc += dt * 24 * qk(); e.acc > 1; e.acc--) { const p = c.R.mirror.position.clone().add(J[Math.floor(R() * 4)]).add(V(S() * .5, S() * .5, 0)).addScaledVector(F.f, .8); if (R() < .5 * k + .1) { const L = []; jag(p, p.clone().add(plane(R() * 6.28).multiplyScalar(.6 + R() * .8)), .06, .2, L); bolts(K.bolt, L, .07, [.35, .6, 1]); sparks(p, null, 8, 5, 0, { w: .026, life: .5, len: .035, col: PALE }); kit.light3(p, 0xa8d0ff, 16, .06); } else smoke(p.addScaledVector(F.f, -.5), V(.1, 1, 0), .12, 1.3, { col: [.40, .40, .43], a: .6, grow: 4.6, bk: .5 }); } }); kit.snd('elem.elec', c.w);
    },
    brk(c) {
      kit.stop3(.06); push(c, .22, .14, 110, 14); kick(.12, .13); kit.light3(c.c, 0xffc890, 28, .09); glow(c.p, GOLD, .7, 1, .18); put(K.flash, c.c, .05, { s0: 1.5, col: PALE, z: 7 }); sparks(c.c, null, 34, 13, 0, { w: .028, life: .45, len: .035, col: PALE }); plates(c, 5, 5, .2, { heat: .4 }); plates(c, 8, 6, .09, { heat: .3 }); for (let i = 0; i < 4; i++) smoke(c.p, V(S(), .9, 0), .16, 1, { col: [.26, .25, .25], a: .5 });
      emit(.15, () => { for (const ch of kit.B.chunks) { if (ch.rest) continue; const v = ch.body ? ch.body.velocity : ch.v; v.x = cl(v.x, -.8, .8); v.z = cl(v.z, -.8, .8); v.y = Math.min(v.y, .5); } });
      const at = c.p.clone().sub(c.R.mirror.position); emit(2.8, (dt, e) => { const p = c.R.mirror.position.clone().add(at).addScaledVector(F.f, .25), k = 1 - e.t / 2.8; for (e.acc += dt * 42 * qk(); e.acc > 1; e.acc--) { if (R() < .55 * k) put(K.drop, p, .8, { v: V(-.6 + S() * .8, 1.6 * k + R() * .6, .3 + S() * .5), g: -9, s0: .045, len: .06, col: [.035, .022, .014], hold: .9, z: 5 }); else if (R() < .35) smoke(p, V(.1, .9 + R() * .3, 0), .08, 1.3, { col: [.14, .135, .14], c1: [.3, .3, .32], a: .5, grow: 4.8, bk: .8 }); } if (R() < dt * 6 * k) { sparks(p, V(0, -.3, .4), 12, 5, 1.6, { w: .024, life: .55, len: .035, col: PALE }); kit.light3(p, 0xbfdcff, 10, .05); const L = []; jag(p, p.clone().add(V(S() * .5, -.4, 0)), .025, .15, L); bolts(K.bolt, L, .05, [.4, .65, 1]); } }); kit.snd('broken', c.w); later(.8, () => { kick(.07, .06); kit.snd('hit.cover', c.w); });   // 끊긴 관에서 기름이 새고 전선이 튐
    },
  };
  /* 뒤로 빠져나가는 파편: 맞은 반대쪽에서 가는 불꽃과 쇳조각 */
  function exit(c, k) { const o = kit.partPoint(c.R, 0).addScaledVector(c.d, .75).setY(c.p.y + .05); sparks(o, c.d, 26 * k, 15, .6, { w: .028, life: .34, len: .04 }); if (k > .5) { plates({ ...c, p: o, n: c.d, rf: c.d }, 7, 7, .13, { heat: .8 }); put(K.jet, o, .14, { ax: c.d.clone(), len: 1.2, s0: .35, s1: .5, col: HOT, z: 7 }); for (let i = 0; i < 4; i++) smoke(o, c.d.clone().multiplyScalar(2 + R() * 2), .14, .7, { col: [.26, .25, .25], a: .5 }); } }

  const MIX = { pen: metal.pen, ric: metal.ric, acid(c) {
    const X = robot(c.R), t = kit.B.t, again = t - (X.acT ?? -9) < 1.2; if (!again) { X.acT = t; return metal.acid(c); }   // 분사포는 잇달아 맞으므로 자국과 김은 1.2초에 한 번, 사이에는 방울만
    for (let i = cnt(9); i-- > 0;) put(K.drop, c.c, .5 + R() * .4, { v: cone(c.rf, 1.4).multiplyScalar(2 + R() * 4), g: -12, s0: .05 + R() * .06, len: .045, col: [.16, .42, .05], hold: .8, z: 5 });
  } };
  const SET = { metal, toon, real, mix: MIX };
  /* 섞기에서 금속으로 그릴 탄인지(shot 이벤트 e). 나머지는 게임의 예전 효과가 그림 */
  const mine = e => e.res === 'chem' ? (e.ammo ? e.ammo === 'acid' : e.elem === '부식') : (e.kind === '대구경' || e.kind === '소구경') && !e.blast && (!e.ammo || e.ammo === 'ap');
  function take(f) {
    const M = SET[style], e = f.e; if (!M || !kit || !/^(pen|bounce|chem)$/.test(e.res) || !kit.B.R[f.tw] || kit.B.R[f.tw].dead3 || style === 'mix' && !mine(e) || !on()) return false;
    const big = e.kind !== '소구경', c = contact(f, big ? 0 : .6), am = e.ammo; robot(c.R);
    if (e.res === 'chem') (am === 'emp' ? M.emp : M.acid)(c); else if (am === 'he' || e.blast) M.he(c); else if (e.res === 'pen') M.pen(c, big); else M.ric(c, big);
    if (!big && style !== 'mix') kit.snd(e.res === 'pen' ? 'hit.pen' : 'hit.bounce', c.w); return true;
  }
  function broke(w, q, p) { const M = SET[style], R0 = kit && kit.B && kit.B.R[w]; if (!M || !M.brk || !R0 || !on()) return false; const O = kit.B.R[w === 'A' ? 'B' : 'A'], d = R0.mirror.position.clone().sub(O.mirror.position).setY(0).normalize(), n = d.clone().negate().addScaledVector(F.f, .6).normalize(); M.brk({ R: R0, w, q, d, p: p.clone(), n, rf: n.clone().add(V(0, .4, 0)).normalize(), back: d.clone().negate(), c: p.clone().addScaledVector(F.f, .5), foot: R0.mirror.position.clone(), e: {} }); return true; }

  /* ── 매 화면 ── */
  const sendN = (a, n) => { a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; };   // 쓴 만큼만 그래픽카드로 보냄
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _s = V(1, 1, 1), _c = V(0, 0, 0);
  function tick(dt) {
    if (!kit || !kit.B || style === 'base' && !F || !on()) return; const b = F.b;
    for (const w of ['A', 'B']) {
      const R0 = b.R[w]; if (!R0) continue; if (style === 'mix') robot(R0); const X = R0.hfx; if (!X) continue; if ((X.chk -= dt) <= 0) patchAll(R0, X); const U = X.U; X.spots = X.spots.filter(s => (s.t += dt, !s.fade || s.t < s.fade));
      X.spots.forEach((s, i) => { s.node.updateWorldMatrix(true, false); _m.multiplyMatrices(s.node.matrixWorld, s.loc); s.wp.setFromMatrixPosition(_m); s.wn.copy(s.n0).transformDirection(s.node.matrixWorld); U.hxI.value[i].copy(_m).invert(); s.drip = 1 - Math.exp(-s.t / 1.2); U.hxS.value[i].set(s.kind, s.k * (s.fade ? Math.min(1, (s.fade - s.t) / .3) : 1), s.r * (s.kind === D.acid ? .6 + .4 * Math.min(1, s.t / .4) : 1), s.seed); U.hxT.value[i].set(s.t, s.ember, s.z, s.drip); });
      U.hxN.value = X.spots.length; if (X.ht > 0) { X.ht -= dt; const h = Math.max(0, X.ht / X.hT); U.hxL.value.set(X.hp.x, X.hp.y, X.hp.z, X.hk * h * h * (.88 + .12 * Math.sin(X.ht * 70))); } else U.hxL.value.w = 0; X.fl = Math.max(0, X.fl - dt); U.hxF.value.set(X.flc[0], X.flc[1], X.flc[2], X.fl > 0 ? X.flA * Math.min(1, X.fl / X.flL * 1.6) : 0);
      // 밀림(멈칫하는 동안은 그대로). 시안은 R.dx·R.dz로 옮기고(다음 화면의 pose3가 읽음), 실제 전투(mix)는 등장·파괴 컷이 그 값을 쓰므로 자세가 정해진 뒤 자리에 얹음
      if (!(b.stop > 0) && dt > 0) { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { X.v += (-X.k * X.x - X.c * X.v) * h; X.x += X.v * h; X.av += (-X.k * X.a - X.c * X.av) * h; X.a += X.av * h; }
        X.jit = Math.max(0, X.jit - dt); X.eye = Math.max(0, X.eye - dt); const j = Math.min(1, X.jit) * .05;
        if (style === 'mix') { const m = R0.mirror; if (b.cine || R0.dead3) X.x = X.v = X.a = X.av = 0; else if (!X.po || m.position.x !== X.px) { m.position.x += X.d.x * X.x; m.position.z += X.d.z * X.x; m.rotation.z += -X.a * Math.sign(X.d.x || 1) * .5; R0.bd.g.rotation.x += -X.a * .5; X.po = X.x; X.px = m.position.x; } }   // 자세를 새로 잡지 않은 화면에서는 두 번 얹지 않음
        else { R0.dx = X.d.x * X.x + S() * j; R0.dz = X.d.z * X.x; R0.mirror.rotation.z += -X.a * Math.sign(X.d.x || 1) * .5 + S() * j * .6; R0.bd.g.rotation.x += -X.a * .5; if (X.eye > 0) R0.eyeK = R() < .4 ? 1 : .05; else if (X.eyeOn) R0.eyeK = 1; X.eyeOn = X.eye > 0; } }
    }
    if (dt > 0) F.E = F.E.filter(e => { e.t += dt; if (e.t < 0) return true; e.f(dt, e); return !e.once && e.t < e.life; });
    // 장갑 조각
    let m = 0; const H = F.iH.array; F.P = F.P.filter(o => { o.t += dt; if (o.t > o.life) return false; if (!o.rest) { o.v.y -= 12 * dt; o.p.addScaledVector(o.v, dt); o.q.premultiply(_q.setFromAxisAngle(o.w, o.sp * dt)); const fl = o.s * .18; if (o.p.y < fl) { o.p.y = fl; if (o.b++ < 2 && Math.abs(o.v.y) > 1.4) { o.v.y *= -.34; o.v.x *= .55; o.v.z *= .55; o.sp *= .6; if (style !== 'toon' && o.s > .16) sparks(o.p, V(0, 1, 0), 2, 3, .9, { w: .03, life: .3 }); } else o.rest = 1; } } _m.compose(o.p, o.q, _s.setScalar(o.s * Math.min(1, (o.life - o.t) / .4))); F.pl.setMatrixAt(m, _m); H[m * 4] = o.col[0]; H[m * 4 + 1] = o.col[1]; H[m * 4 + 2] = o.col[2]; H[m * 4 + 3] = o.heat * Math.exp(-o.t / o.cool); m++; return true; });
    F.pl.count = F.po.count = m; F.pl.visible = F.po.visible = m > 0 || F.warm > 0; if (m) { sendN(F.pl.instanceMatrix, m * 16); sendN(F.iH, m * 4); }
    // 불꽃·연기·선: 순서(z)대로 한 묶음에 적음
    const A = F.fx.geometry.attributes, P = A.iP.array, W = A.iV.array, Z = A.iS.array, C = A.iC.array; let n = 0;
    F.L = F.L.filter(q => { q.t += dt; if (q.t < 0) return true; if (q.t >= q.life) return false; if (q.v && dt > 0) { if (q.drag) q.v.multiplyScalar(Math.exp(-dt * q.drag)); q.v.y += q.g * dt; q.p.addScaledVector(q.v, dt); if (q.k === K.spark && q.p.y < .04) { q.p.y = .05; q.v.y = Math.abs(q.v.y) * q.bnc; q.v.x *= .7; q.v.z *= .7; } if (q.k === K.drop && q.p.y < .04) return false; } if (q.bk) q.p.addScaledVector(F.f, -q.bk * dt); q.rot += q.roll * dt; return true; });
    F.L.sort((x, y) => x.z - y.z);
    for (const q of F.L) { if (q.t < 0 || n >= CFG.max) continue; const f = q.t / q.life, e = 1 - Math.pow(1 - f, q.ease), z = q.s0 + (q.s1 - q.s0) * e, a = q.a * (f < q.hold ? 1 : 1 - (f - q.hold) / (1 - q.hold)), i = n++ * 4; let p = q.p, ax = q.ax, l = q.len || 1, w = z;
      if (q.k === K.spark || q.k === K.drop) { l = q.len * Math.min(1, .2 + q.t * 14); ax = q.v; p = _c.copy(q.p).addScaledVector(q.v, -l); if (q.k === K.drop) { const vl = q.v.length(); l = Math.max(q.s0 * 1.5, l * vl) / (vl || 1); } else w = q.s0 * (1 - .55 * f); } else if (q.ax1) l = q.len + (q.ax1 - q.len) * e;
      P[i] = p.x; P[i + 1] = p.y; P[i + 2] = p.z; P[i + 3] = q.k; if (ax) { W[i] = ax.x * l; W[i + 1] = ax.y * l; W[i + 2] = ax.z * l; } else W[i] = W[i + 1] = W[i + 2] = 0; W[i + 3] = q.seed;
      Z[i] = w; Z[i + 1] = q.y != null ? q.y : z * q.asp; Z[i + 2] = f; Z[i + 3] = a; const c = q.col, d = q.c1, g = d ? Math.min(1, f * 2.6) : 0; C[i] = d ? c[0] + (d[0] - c[0]) * g : c[0]; C[i + 1] = d ? c[1] + (d[1] - c[1]) * g : c[1]; C[i + 2] = d ? c[2] + (d[2] - c[2]) * g : c[2]; C[i + 3] = q.rot; }
    F.fx.geometry.instanceCount = n; F.fx.visible = n > 0 || F.warm > 0; if (F.warm > 0) F.warm--; F.n = n; if (n) for (const k of ['iP', 'iV', 'iS', 'iC']) sendN(A[k], n * 4);
  }
  // 탄종 연출(ammo-fx.js)과 겹치지 않게: 시안은 모두 끄고, 섞기는 금속으로 그린 탄만 끔
  const ah = window.AMMO3 && AMMO3.hit, drawn = e => { const L = kit && kit.B && kit.B.S ? kit.B.S.events : []; for (let i = L.length - 1; i >= 0 && L[i].t > e.t - 1; i--) if (L[i].type === 'shot' && L[i].aim === e.aim && L[i].who !== e.who) return mine(L[i]); return false; };
  if (ah) AMMO3.hit = e => { if (!SET[style] || style === 'mix' && !drawn(e)) ah(e); };
  /* 불타는 타격(film-hit.js): 불빛이 몸을 물들임, 달아오른 자국 */
  function heat(w, p, k, col, life) { if (!on()) return; const R0 = F.b.R[w]; if (!R0 || R0.dead3) return; const X = robot(R0); if (X.ht > 0 && X.hk * X.ht / X.hT > k) return; X.hp = p.clone(); X.hk = k; X.ht = X.hT = life; X.U.hxC.value.set(...col); }
  function burn(f, kind, r, dir) { if (!on() || !F.b.R[f.tw]) return; const c = contact(f); if (!c.node) return; if (dir) c.rf = dir.clone(); spot(c, D[kind], r, { along: !!dir }); }
  window.HITFX = { CFG, heat, burn, init(k) { const s = k.snd; kit = Object.create(k, { snd: { value: (n, w) => style === 'mix' && /^(hit\.|explode)/.test(n) ? 0 : s(n, w) } }); }, take, broke, tick, warm: R0 => { if (on()) robot(R0); },
    get style() { return style; }, set style(v) { style = v; },
    clear() { if (!kit || !kit.B || !on()) return; F.L = []; F.P = []; F.E = []; for (const w of ['A', 'B']) { const R0 = F.b.R[w], X = R0 && R0.hfx; if (X) { Object.assign(X, { spots: [], fl: 0, x: 0, v: 0, a: 0, av: 0, jit: 0, eye: 0 }); R0.dx = R0.dz = 0; R0.eyeK = 1; } } },
    kinds: () => F ? F.L.reduce((o, q) => (o[q.k] = (o[q.k] || 0) + 1, o), {}) : null, stats: () => F ? { fx: F.n, plates: F.P.length } : null };
})();
