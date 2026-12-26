/* 로봇 모양 기본: 색표, 조각·외곽선 만들기, 코드로 그린 머리·바디·무기·하체
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
const T=THREE;
/* 부위 크기. 전투 화면에서 보이는 면적이 곧 맞는 확률이라, 약점(머리)은 작게, 튼튼한 곳은 크게 맞춤 */
const SIZE={head:.92,body:1.02,gun:1.25,legW:{이족:.82,캐터필러:.9}};
/* ── 색: 부품 재질마다 4단계(밝음→어두움). 3D 셀 음영과 도트가 같은 색표를 씀 ── */
const RAMP={
 white:['#e4e8e0','#aab2a8','#6b746c','#363c38'],   // 주색: 건메탈
 blue:['#5f6376','#363a4c','#23252f','#111118'],    // 보조색: 검정
 red:['#ffd08a','#ff9a1f','#bc5a10','#5a2608'],     // 포인트: 신호 주황
 yellow:['#fff3a0','#ffd21f','#c98a12','#6b3a10'],  // 장식: 경고 노랑(무기 줄무늬)
 steel:['#e2e6ee','#aeb7c0','#6c7685','#383c4e'],
 dark:['#7c8294','#474c60','#2b2f40','#16161f'],
 visor:['#fff0e0','#ff9a40','#e04a18','#7a1a08'],   // 겹눈: 주황빛
 black:['#55556a','#2c2c3a','#1c1c28','#0e0e16']};
const MATS=Object.keys(RAMP), OUT='#0c131d';
const grad=(()=>{const d=new Uint8Array([60,60,60,255,130,130,130,255,200,200,200,255,255,255,255,255]);const t=new T.DataTexture(d,4,1,T.RGBAFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const toon={};for(const k of MATS){toon[k]=new T.MeshToonMaterial({color:new T.Color(RAMP[k][1]),gradientMap:grad});if(k==='visor'){toon[k].emissive=new T.Color('#e05a10');toon[k].emissiveIntensity=.6}}
const hullMat=new T.ShaderMaterial({side:T.BackSide,uniforms:{w:{value:.028}},
 vertexShader:'uniform float w;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*w,1.);}',
 fragmentShader:'void main(){gl_FragColor=vec4(.043,.027,.086,1.);}'});
const edgeMat=new T.LineBasicMaterial({color:0x0b0716});
// 팀색: 윤곽선(바깥 껍질)을 팀색으로 물들이고(내 편 청록·상대 빨강), 건물·엄폐물에 가려진 부분은 팀색 빗금으로 비쳐 보이게(맵 규칙, 윤호 확정)
const TEAM3={A:{hull:[.07,.42,.52],xr:[.5,.91,1]},B:{hull:[.5,.08,.07],xr:[1,.36,.29]}};
function hullTeam(t){const m=hullMat.clone();m.uniforms={w:{value:.028},col:{value:new T.Vector3(...TEAM3[t].hull)}};m.fragmentShader='uniform vec3 col;void main(){gl_FragColor=vec4(col,1.);}';return m}
function xrayTeam(t){return new T.ShaderMaterial({uniforms:{col:{value:new T.Vector3(...TEAM3[t].xr)}},depthWrite:false,depthFunc:T.GreaterDepth,
 vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 col;void main(){if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),4.)>1.5)discard;gl_FragColor=vec4(col,1.);}'})}

/* ── 모양 도우미: 모서리를 깎은 상자, 위아래 굵기가 다른 상자 ── */
function cbox(w,h,d,ch=.04,top=1){
 ch=Math.min(ch,w/3,h/3,d/3);const s=new T.Shape();const x=w/2-ch,y=h/2-ch;
 s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:d-2*ch,bevelEnabled:true,bevelThickness:ch,bevelSize:ch,bevelSegments:1,steps:1});
 g.translate(0,0,-(d-2*ch)/2);
 if(top!==1){const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=(p.getY(i)+h/2)/h,k=1+(top-1)*u;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*(1+(top-1)*u*.5))}g.computeVertexNormals()}
 return g}
const cyl=(r1,r2,h,n=12)=>new T.CylinderGeometry(r1,r2,h,n);
let PART_ID=0;
/* 부품 조각 하나 = 셀 음영 몸체 + 외곽선 껍질 + 모서리 선. 외곽선은 3D 화면에만(layer 1) */
function piece(geo,mat,parent,x=0,y=0,z=0){
 const m=new T.Mesh(geo,toon[mat]);m.position.set(x,y,z);m.userData={mat:MATS.indexOf(mat),part:++PART_ID};
 let hg=geo.clone();hg.deleteAttribute('normal');hg.deleteAttribute('uv');hg=T.mergeVertices(hg);hg.computeVertexNormals();
 const h=new T.Mesh(hg,hullMat);h.layers.set(1);m.add(h);
 const e=new T.LineSegments(new T.EdgesGeometry(geo,35),edgeMat);e.layers.set(1);m.add(e);
 parent.add(m);return m}
const joint=(parent,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};

/* 3D 전용 장식: 도트에는 안 찍힘(layer 1). 3D는 더 멋지게, 도트는 깔끔하게 */
function detail(geo,mat,parent,x=0,y=0,z=0){const m=piece(geo,mat,parent,x,y,z);m.layers.set(1);m.userData.detail=true;return m}
/* 옆에서 본 단면(z,y)을 두께 w만큼 뽑은 각진 판 */
function prism(pts,w,ch=.015){const s=new T.Shape();pts.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,w-2*ch),bevelEnabled:true,bevelThickness:ch,bevelSize:ch,bevelSegments:1});g.translate(0,0,-(w-2*ch)/2);g.rotateY(Math.PI/2);return g}
const wingMat=new T.MeshToonMaterial({color:0xcfefff,gradientMap:grad,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false});
const glowMat=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false});
const GLOWS=[];function glow(parent,r,c,x,y,z){const m=new T.Mesh(new T.SphereGeometry(r,10,8),glowMat(c));m.position.set(x,y,z);m.layers.set(1);parent.add(m);GLOWS.push(m);return m}

/* ── 머리: 투구형. 가로 틈새 바이저 하나, 턱 가리개, 한쪽에만 뒤로 누운 센서 날 ── */
function makeHead(){
 const g=new T.Group();
 piece(cyl(.09,.1,.14,8),'blue',g,0,.03,0);                              // 목
 piece(cbox(.42,.34,.46,.08),'white',g,0,.24,0);                         // 투구 몸
 piece(prism([[.24,.44],[.3,.36],[.24,.3],[-.22,.32],[-.26,.44]],.48),'white',g,0,0,0);   // 앞으로 나온 이마 차양
 piece(cbox(.36,.06,.06,.015),'visor',g,0,.27,.215);                     // 가로 틈새 바이저
 glow(g,.05,0xff8a30,.08,.27,.24);
 piece(prism([[.24,.2],[.27,.12],[.2,.04],[.12,.06],[.14,.2]],.34),'blue',g,0,0,0);   // 턱 가리개
 for(let i=0;i<3;i++)detail(cbox(.02,.08,.02,.004),'black',g,-.06+i*.06,.12,.25);
 for(const s of[-1,1]){piece(cbox(.08,.2,.26,.03),'blue',g,s*.24,.22,-.02)}   // 옆 귀 장갑
 piece(prism([[.0,0],[.05,.04],[-.3,.24],[-.36,.22]],.04),'red',g,.25,.3,-.02); // 센서 날(왼쪽 하나만)
 detail(cyl(.012,.012,.28,6),'steel',g,-.22,.42,-.1).rotation.x=-.6;   // 짧은 안테나
 return g}

/* ── 바디: 각진 장갑 메카. 목을 감싸는 깃 장갑, 가운데 흡기구, 큰 어깨, 쌍발 추진기 등짐 ── */
function makeBody(){
 const g=new T.Group(),J={flames:[]};
 piece(cbox(.54,.24,.42,.05),'blue',g,0,.1,0);                           // 골반
 for(const s of[-1,1]){const sk=piece(prism([[.24,.22],[.26,-.16],[.06,-.12],[.04,.22]],.22),'white',g,s*.15,0,0);sk.rotation.z=s*.1;   // 앞치마 장갑
  const ss=piece(cbox(.08,.36,.36,.02),'white',g,s*.31,.02,0);ss.rotation.z=s*.16}
 piece(cyl(.13,.15,.3,10),'dark',g,0,.36,0);                             // 허리 속 뼈대(드러남)
 piece(cbox(.34,.2,.12,.04),'white',g,0,.38,.16);                         // 배 앞 장갑판
 for(const s of[-1,1]){detail(cyl(.025,.025,.34,6),'black',g,s*.16,.36,-.06);detail(cyl(.02,.02,.3,6),'steel',g,s*.1,.36,-.12)}   // 배관
 piece(cbox(1.08,.62,.72,.1,1.18),'white',g,0,.78,0);                    // 가슴
 piece(cbox(.4,.3,.08,.03),'blue',g,0,.74,.38);                          // 가운데 흡기구
 for(let i=0;i<4;i++)detail(cbox(.34,.025,.02,.004),'black',g,0,.64+i*.065,.425);
 for(const s of[-1,1]){
  piece(prism([[.38,.98],[.42,.88],[.4,.62],[.34,.58]],.26),'blue',g,s*.38,0,0);   // 가슴 옆 판(두 가지 색)
  detail(cbox(.04,.2,.16,.01),'dark',g,s*.56,.74,.12);                   // 옆 통풍구
  const c=piece(prism([[.22,1.04],[.26,1.3],[.1,1.34],[-.1,1.06]],.12),'blue',g,s*.28,0,0);c.rotation.z=s*.12;   // 깃 장갑(목을 감쌈)
 }
 piece(prism([[.32,1.08],[.42,1.0],[.4,.92],[.3,.96]],.9),'white',g,0,0,0);   // 위 가슴판(겹쳐 튀어나옴)
 piece(cbox(.7,.12,.06,.02),'blue',g,0,.5,.36);                           // 아래 가슴판
 for(let i=0;i<3;i++){detail(cbox(.04,.03,.02,.005),i?'black':'red',g,.3+i*.06,.98,.44);}
 glow(g,.02,0xff3030,.3,.98,.45);glow(g,.02,0x40ff80,.42,.98,.45);       // 상태 표시등
 // 등짐 + 쌍발 추진기
 piece(cbox(.74,.6,.34,.06),'blue',g,0,.82,-.5);
 for(const s of[-1,1]){
  piece(cbox(.2,.5,.3,.05),'white',g,s*.34,.86,-.56);                   // 추진기 덮개
  piece(cyl(.1,.15,.22,12),'dark',g,s*.34,.5,-.58);
  glow(g,.08,0xffb347,s*.34,.38,-.58);
  const fl=new T.Mesh(new T.ConeGeometry(.09,.55,10),glowMat(0xff9a2e));fl.rotation.x=Math.PI;fl.position.set(s*.34,.12,-.58);fl.layers.set(1);g.add(fl);J.flames.push(fl);
  detail(cyl(.04,.04,.3,8),'steel',g,s*.14,1.0,-.68).rotation.x=Math.PI/2;   // 보조 분사구
 }
 J.neck=joint(g,0,1.12,0);
 for(const s of[-1,1]){
  const sh=joint(g,s*.74,.98,0);J[s<0?'armR':'armL']=sh;
  piece(cyl(.13,.13,.16,12),'dark',sh,-s*.06,0,0).rotation.z=Math.PI/2;
  piece(cbox(.48,.42,.62,.08,.88),'white',sh,s*.08,.06,0);             // 어깨 장갑
  piece(prism([[.32,.24],[.34,.32],[-.32,.36],[-.34,.26]],.52),'blue',sh,s*.08,0,0);   // 위 판
  piece(cbox(.06,.3,.5,.02),'blue',sh,s*.33,0,0);                        // 옆 판
  piece(cbox(.5,.12,.56,.03),'white',sh,s*.1,-.2,.02);                    // 아래 겹판
  piece(cbox(.46,.1,.5,.03),'blue',sh,s*.1,-.3,.04);                      // 아래 겹판 2
  glow(sh,.018,0x40ff80,s*.38,.18,.2);
  piece(cbox(.04,.1,.4,.01),'red',sh,s*.37,.04,0);                       // 옆 주황 줄
  piece(cyl(.1,.09,.34,10),'steel',sh,0,-.3,0);
  const el=joint(sh,0,-.5,0);J[s<0?'elR':'elL']=el;
  piece(new T.SphereGeometry(.12,10,8),'dark',el,0,0,0);
  detail(cyl(.025,.025,.3,6),'steel',el,0,-.12,-.13);                    // 팔꿈치 피스톤
  piece(cyl(.09,.1,.44,8),'dark',el,0,-.26,0);                           // 팔뚝 속 뼈대
  piece(prism([[.18,.0],[.2,-.46],[-.1,-.5],[-.16,-.04]],.32),'white',el,0,0,0);   // 팔뚝 겉 장갑(바깥으로 겹침)
  piece(cbox(.08,.36,.3,.02),'white',el,s*.17,-.26,0);
  for(let i=0;i<4;i++)detail(cbox(.04,.1,.05,.01),'dark',el,-.06+i*.04,-.72,.08);   // 손가락
  piece(cbox(.34,.1,.38,.03),'red',el,0,-.48,0);
  piece(cbox(.2,.18,.2,.05),'dark',el,0,-.62,0);
  J[s<0?'handR':'handL']=joint(el,0,-.62,0);
 }
 return{g,J}}

/* ── 무기 "말벌": 소구경 속사포. 이름은 여기에만: 노랑·검정 줄 덮개와 침처럼 가는 6연장 총열 ── */
function makeGun(){
 const g=new T.Group();
 piece(cbox(.24,.3,.78,.05),'blue',g,0,0,.2);
 piece(prism([[-.1,.15],[.5,.15],[.6,.08],[.6,-.04],[-.1,-.04]],.28),'yellow',g,0,.06,0);   // 덮개
 for(let i=0;i<4;i++)piece(prism([[.0+i*.14,.16],[.07+i*.14,.16],[.13+i*.14,-.05],[.06+i*.14,-.05]],.29),'black',g,0,.06,0);   // 노랑·검정 줄
 piece(cyl(.04,.04,.26,8),'black',g,0,.3,.14).rotation.x=Math.PI/2;      // 조준경
 glow(g,.025,0xff4040,0,.3,.28);
 piece(cyl(.16,.16,.14,16),'dark',g,0,-.2,.06).rotation.z=Math.PI/2;     // 탄창 드럼
 for(let i=0;i<5;i++)detail(cbox(.05,.04,.06,.01),'yellow',g,-.1,-.08-i*.05,.1+i*.03);   // 탄띠
 const br=joint(g,0,0,.62);
 for(let i=0;i<6;i++){const a=i*1.047;piece(cyl(.025,.025,.66,6),'steel',br,Math.cos(a)*.075,Math.sin(a)*.075,.3).rotation.x=Math.PI/2}
 piece(cyl(.13,.13,.06,12),'dark',br,0,0,.08).rotation.x=Math.PI/2;
 piece(cyl(.11,.11,.05,12),'red',br,0,0,.6).rotation.x=Math.PI/2;
 piece(new T.ConeGeometry(.05,.14,8),'red',br,0,0,.7).rotation.x=Math.PI/2;   // 침 모양 총구 끝
 return{g,br}}

/* ── 하체 2종. 같은 약속: g(그룹), hip(허리 높이), update(t,걷는중) ── */
const LEGS={
 이족:{label:'이족',spd:'빠름',load:60,make(){
  const g=new T.Group(),L=[];
  piece(cbox(.56,.22,.4,.05),'dark',g,0,1.48,0);
  for(const s of[-1,1]){
   const hip=joint(g,s*.22,1.42,0);
   piece(new T.SphereGeometry(.11,10,8),'dark',hip,0,0,0);
   piece(cyl(.08,.07,.5,8),'steel',hip,0,-.28,-.02);                     // 허벅지 뼈대
   piece(cbox(.24,.4,.12,.04,1.1),'white',hip,0,-.26,.1);                 // 허벅지 앞 장갑판(뼈대 위에 겹침)
   piece(cbox(.08,.36,.2,.02),'white',hip,s*.13,-.28,0);
   detail(cyl(.022,.022,.34,6),'steel',hip,s*.1,-.3,-.06);               // 피스톤
   const kn=joint(hip,0,-.6,0);
   piece(prism([[.06,.12],[.24,.04],[.18,-.14],[.04,-.1]],.26),'red',kn,0,0,0);   // 무릎 장갑(주황)
   piece(cbox(.34,.7,.42,.07,.7),'white',kn,0,-.38,0);                   // 종아리(크게, 아래로 벌어짐)
   piece(prism([[.24,-.1],[.27,-.45],[.2,-.5],[.18,-.12]],.3),'blue',kn,0,0,0);   // 정강이 겹판
   piece(cbox(.34,.12,.42,.03),'blue',kn,0,-.6,0);
   detail(cbox(.2,.18,.04,.01),'dark',kn,0,-.32,-.2);glow(kn,.04,0xffb347,0,-.38,-.22);   // 종아리 분사구
   const an=joint(kn,0,-.72,0);
   piece(new T.SphereGeometry(.08,8,6),'dark',an,0,0,0);
   piece(prism([[-.24,.02],[.34,-.02],[.4,-.12],[-.28,-.12]],.38),'blue',an,0,0,0);   // 발(크게)
   piece(prism([[-.28,-.02],[-.36,-.12],[-.2,-.12]],.3),'red',an,0,0,0);   // 뒤꿈치
   piece(prism([[.2,-.01],[.38,-.06],[.38,-.12],[.22,-.12]],.36),'blue',an,0,0,0); // 발끝
   L.push({hip,kn,an,s});
  }
  return{g,hip:1.52,update(t,w){for(const l of L){const ph=t*7+(l.s>0?Math.PI:0);
   const sw=w?Math.sin(ph)*.55:Math.sin(t*1.5)*.03,bend=(w?Math.max(0,Math.cos(ph))*.9:.14)+Math.min(.9,LOAD_R*.8);
   l.hip.rotation.z=l.s*(w?.02:.07);l.an.rotation.z=-l.s*(w?.02:.07);
   l.hip.rotation.x=-sw-bend*.3;l.kn.rotation.x=bend;l.an.rotation.x=sw+bend*.3-bend}},
   sag(r){const b=Math.min(.9,r*.8);return .6*(1-Math.cos(.3*b))+.72*(1-Math.cos(.7*b))},
   bob(t,w){return w?-Math.abs(Math.sin(t*7))*.06-.04:Math.sin(t*1.5)*.015-.04}}}},
 캐터필러:{label:'캐터필러',spd:'느림',load:100,make(){
  const g=new T.Group(),wheels=[],cleats=[];
  piece(cbox(.62,.34,.6,.07),'dark',g,0,.9,0);
  piece(cyl(.42,.46,.12,16),'steel',g,0,.72,0);                          // 회전 고리
  piece(prism([[.5,.66],[.62,.5],[.5,.38],[-.5,.38],[-.5,.66]],.7),'blue',g,0,0,0);   // 차체
  for(const s of[-1,1])detail(cyl(.05,.05,.36,8),'dark',g,s*.24,.86,-.42);                // 배기관
  const R=.26,Lh=.62,cy=.32;
  for(const s of[-1,1]){
   const pod=joint(g,s*.5,0,0);
   piece(cbox(.34,.62,1.84,.18),'black',pod,0,cy,0);
   piece(prism([[.98,.62],[1.04,.52],[.9,.4],[-.9,.4],[-1.0,.52],[-.94,.62]],.4),'blue',pod,0,0,0);   // 옆 치마 장갑
   for(let i=0;i<6;i++)detail(prism([[-.7+i*.24,.62],[-.6+i*.24,.62],[-.66+i*.24,.44],[-.76+i*.24,.44]],.41),i%2?'black':'yellow',pod,0,0,0);
   for(let i=0;i<4;i++){const w=piece(cyl(.17,.17,.1,10),'steel',pod,s*.18,cy,-.6+i*.4);w.rotation.z=Math.PI/2;wheels.push(w);
    detail(cbox(.06,.07,.07,.01),'dark',w,0,.06,.09)}
   for(let i=0;i<18;i++){const m=piece(cbox(.36,.05,.12,.015),'steel',pod,0,0,0);m.userData.cleat=true;cleats.push({m,i})}
  }
  const per=2*Lh*2+2*Math.PI*R;
  function place(c,u){u=((u%per)+per)%per;let x,y,a;const top=cy+R+.04,bot=cy-R-.04;
   if(u<2*Lh){x=Lh-u;y=top;a=0}else if(u<2*Lh+Math.PI*R){const q=(u-2*Lh)/R;x=-Lh-Math.sin(q)*(R+.04);y=cy+Math.cos(q)*(R+.04);a=q}
   else if(u<4*Lh+Math.PI*R){x=-Lh+(u-2*Lh-Math.PI*R);y=bot;a=Math.PI}else{const q=(u-4*Lh-Math.PI*R)/R;x=Lh+Math.sin(q)*(R+.04);y=cy-Math.cos(q)*(R+.04);a=Math.PI+q}
   c.m.position.set(0,y,x);c.m.rotation.x=-a}
  let roll=0;
  return{g,hip:1.04,spacing:per/18,getRoll:()=>roll,setRoll(r){roll=r;for(const c of cleats)place(c,c.i/18*per-roll)},update(t,w,dt){roll+=w?dt*1.6:0;for(const c of cleats)place(c,c.i/18*per-roll);for(const k of wheels)k.rotation.x=roll/.17},
   bob(t,w){return w?Math.sin(t*30)*.006:Math.sin(t*1.5)*.006}}}}};

/* ── 조립: 하체 위에 바디, 바디 목에 머리, 오른손에 무기 ── */
const scene=new T.Scene();
const robot=new T.Group();scene.add(robot);
const body=makeBody();robot.add(body.g);
const head=makeHead();body.J.neck.add(head);
const gun=makeGun();body.J.handR.add(gun.g);gun.g.position.set(0,-.02,.04);gun.g.rotation.x=1.6;tag(body.g,0);tag(gun.g,2);tag(head,3);
let legs=null,legKey='이족';const ROBOT0=robot,LEGS0=()=>legs,LEGKEY0=()=>legKey;
function setLegs(k){
 const kids=[];   // 하체에 붙인 무기·방패는 새 하체로 옮김
 if(legs){for(const c of[...legs.g.children])if(c.userData.equip){kids.push([c,c.position.clone(),c.rotation.clone()]);legs.g.remove(c)}
  robot.remove(legs.g);legs.g.traverse(o=>{o.geometry&&o.geometry.dispose()})}
 legKey=k;legs=LEGS[k].make();robot.add(legs.g);tag(legs.g,1);for(const[c,p,r]of kids){legs.g.add(c);c.position.copy(p);c.rotation.copy(r)}applySize();
 document.querySelectorAll('#legBtns button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 showStats();for(const id of['view3d','pix'])flash(document.getElementById(id));
}
function flash(el){el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}

/* 빛: 전투 카메라 기준 왼쪽 위에서 */
const key=new T.DirectionalLight(0xffffff,2.6);key.position.set(-6,9,-4);scene.add(key);
const rim=new T.DirectionalLight(0x9fc4ff,2.2);rim.position.set(5,3,-7);scene.add(rim);   // 3D 전용 역광
const fill=new T.AmbientLight(0xffffff,.9);scene.add(fill);
const ground=new T.Mesh(new T.CircleGeometry(1.6,40),new T.MeshBasicMaterial({color:0x10205e,transparent:true,opacity:.45}));
ground.rotation.x=-Math.PI/2;ground.position.y=.001;ground.layers.set(1);scene.add(ground);
const grid=new T.PolarGridHelper(2.4,16,5,48,0x8fb0ff,0x4a6ae0);grid.position.y=.003;grid.layers.set(1);scene.add(grid);

function tag(g,q){g.traverse(o=>{if(o.isMesh&&o.userData.mat!==undefined)o.userData.slot=q})}
