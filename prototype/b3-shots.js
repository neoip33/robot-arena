/* 돔 무대·엄폐물, 불꽃·연기·폭발 점, 날아가는 탄과 착탄
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 강철 돔 무대: 바닥·격자·뒤 벽(전광판)·양 끝 벽·돔 천장. 엄폐물은 전투 계산의 자리와 내구도를 그대로 씀 ── */
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function buildDome(sc){
 const AW=SIM.C.arena*SC3,AD=SIM.C.depth*SC3,add=m=>{m.traverse(o=>o.layers.set(L3));sc.add(m);return m};
 add(new T.Mesh(new T.PlaneGeometry(80,60),new T.MeshLambertMaterial({color:0x0b1622}))).rotation.x=-Math.PI/2;
 const ap=add(new T.Mesh(new T.PlaneGeometry(AW+3,3),new T.MeshLambertMaterial({map:canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#0e1b29';g.fillRect(0,0,w,h);g.fillStyle='rgba(127,232,255,.08)';for(let i=0;i<64;i++)g.fillRect(i*w/64,0,2,h);g.fillStyle='#f2b134';for(let i=0;i<48;i++)g.fillRect(i*w/48,h-14,w/96,8)})})));ap.rotation.x=-Math.PI/2;ap.position.set(0,.001,AD/2+.7+1.5);
 const fl=add(new T.Mesh(new T.PlaneGeometry(AW+1.6,AD+1.4),new T.MeshLambertMaterial({map:canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#132a40';g.fillRect(0,0,w,h);
   for(let i=0;i<40;i++){g.fillStyle=i%2?'#14304a':'#122a40';g.fillRect(i*w/40,0,w/40,h)}g.strokeStyle='rgba(127,232,255,.22)';g.lineWidth=2;
   for(let i=0;i<=20;i++){g.beginPath();g.moveTo(i*w/20,0);g.lineTo(i*w/20,h);g.stroke()}for(let j=0;j<=4;j++){g.beginPath();g.moveTo(0,j*h/4);g.lineTo(w,j*h/4);g.stroke()}
   g.strokeStyle='rgba(242,177,52,.55)';g.lineWidth=6;g.setLineDash([24,16]);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke();g.setLineDash([]);
   g.strokeStyle='#7fe8ff';g.lineWidth=5;g.strokeRect(3,3,w-6,h-6)})})));
 fl.rotation.x=-Math.PI/2;fl.position.y=.002;
 // 뒤 벽: 높이 3m 방호벽 + 위쪽 전광판 띠(스팀판=명예의 전당, 폰판=광고 자리)
 const bw=add(new T.Mesh(new T.BoxGeometry(AW+3,3.2,.4),new T.MeshLambertMaterial({map:canvasTex(2048,320,(g,w,h)=>{g.fillStyle='#1a2b3c';g.fillRect(0,0,w,h);
   for(let i=0;i<16;i++){g.fillStyle=i%2?'#1d3044':'#182838';g.fillRect(i*w/16+4,h*.42,w/16-8,h*.55)}g.fillStyle='#f2b134';for(let i=0;i<64;i++)g.fillRect(i*w/64,h*.36,w/128,h*.04);
   const ads=['강철 돔','명예의 전당','1대1 · 3대 전멸전','광고 자리'];ads.forEach((t,i)=>{const x=(i+.5)*w/4;g.fillStyle='#08111b';g.fillRect(x-w/9,10,w*2/9,h*.3);g.strokeStyle='#2c4a63';g.lineWidth=3;g.strokeRect(x-w/9,10,w*2/9,h*.3);
    g.fillStyle=i===0?'#f2b134':'#7fe8ff';g.font='bold 54px "Orbit","IBM Plex Sans KR",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,10+h*.15)})})})));
 bw.position.set(0,1.6,-AD/2-.9);
 // 양 끝 벽(도주로 차단, 높이 3m)
 const ewT=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#1a2b3c';g.fillRect(0,0,w,h);g.fillStyle='#f2b134';for(let i=0;i<8;i++){g.save();g.translate(0,i*32);g.beginPath();g.moveTo(0,0);g.lineTo(w,24);g.lineTo(w,34);g.lineTo(0,10);g.fill();g.restore()}});
 for(const s of[-1,1]){const e=add(new T.Mesh(new T.BoxGeometry(.5,1.3,AD+2),new T.MeshLambertMaterial({map:ewT})));e.position.set(s*(AW/2+.6),.65,0)}
 // 앞 난간(1m): 로봇 발을 가리지 않게 낮은 빛 띠로
 const rl=add(new T.Mesh(new T.BoxGeometry(AW+3,.1,.12),new T.MeshBasicMaterial({color:0x7fe8ff})));rl.position.set(0,.05,AD/2+.8);
 // 관중석과 돔 천장(어둡게 눌러 로봇이 가장 밝게)
 const st=add(new T.Mesh(new T.CylinderGeometry(30,30,14,48,1,true,Math.PI*.62,Math.PI*.76),new T.MeshBasicMaterial({side:T.BackSide,map:canvasTex(1024,256,(g,w,h)=>{
   const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#05090f');gr.addColorStop(.55,'#0b1826');gr.addColorStop(1,'#10223a');g.fillStyle=gr;g.fillRect(0,0,w,h);
   g.fillStyle='rgba(127,232,255,.10)';for(let j=0;j<6;j++)g.fillRect(0,h*.55+j*18,w,2);for(let i=0;i<300;i++){g.fillStyle=`rgba(${180+Math.random()*75|0},${200+Math.random()*55|0},255,${Math.random()*.25})`;g.fillRect(Math.random()*w,h*.55+Math.random()*h*.45,2,2)}
   g.strokeStyle='rgba(127,232,255,.18)';g.lineWidth=2;for(let i=0;i<24;i++){g.beginPath();g.moveTo(i*w/24,0);g.lineTo(i*w/24,h*.55);g.stroke()}})})));
 st.position.set(0,6.5,6);
 return{AW,AD}}
const COV3={barrier:{h:2.5,d:.7,c:'#9aa0b4',c2:'#5d6276'},crate:{h:2.4,d:1.2,c:'#b98a4e',c2:'#6e4e26'},drums:{h:1.2,d:1.2,c:'#d24a3a',c2:'#7a2218'}};
function makeCover3(c){const D=COV3[c.type]||COV3.crate,g=new T.Group(),w=c.r*2*SC3,h=D.h*SC3,dep=D.d*SC3;
 const mat=new T.MeshToonMaterial({color:D.c,gradientMap:grad});let geo;
 if(c.type==='drums'){const parts=[];for(let i=0;i<3;i++){const cg=new T.CylinderGeometry(.16,.16,h,12);cg.translate((i-1)*.34,h/2,(i%2)*.12);parts.push(cg.toNonIndexed())}
  const P=[];for(const q of parts)P.push(...q.attributes.position.array);geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.computeVertexNormals()}
 else{geo=cbox(w,h,dep,.05);geo.translate(0,h/2,0)}
 const m=new T.Mesh(geo,mat);g.add(m);let hg=geo.clone();hg.deleteAttribute('uv');hg.deleteAttribute('normal');hg=T.mergeVertices(hg);hg.computeVertexNormals();g.add(new T.Mesh(hg,hullMat));
 if(c.type==='barrier'){const s=new T.Mesh(new T.BoxGeometry(w*.96,.06,dep*1.02),new T.MeshBasicMaterial({color:0xf2b134}));s.position.y=h*.82;g.add(s)}
 const [x,z]=w3(c.x,c.y);g.position.set(x,0,z);g.traverse(o=>o.layers.set(L3));g.userData={c,mat,D,st:-1};return g}
function updCover3(g){const c=g.userData.c,r=c.hp/c.max,st=c.hp<=0?3:r>.66?0:r>.33?1:2;if(st===g.userData.st)return;const first=g.userData.st<0;g.userData.st=st;
 g.scale.y=st===3?.22:st===2?.6:st===1?.85:1;g.userData.mat.color.set(st>=2?g.userData.D.c2:g.userData.D.c);g.rotation.z=st===3?.06:st===2?.03:0;
 if(!first){const p=g.position;burst3(p.x,1+(st===3?0:.6),p.z,st===3?40:16,'debris');if(st===3)boom3(p.x,.6,p.z,1.2,'대구경')}}

/* ── 불꽃·연기·폭발: 점 두 묶음(더하기 빛 / 연기)으로 그리기 2번에 끝냄 ── */
const PMAX=3200;
// 작고 빠른 불똥은 점을 네모로 두지 않고, 방금 지나온 길(vl)만큼 늘어난 줄기를 그 안에 그림. vK = (화면에서의 길이 x·y, 점 크기, 굵기)
const SPARK_PT=`attribute vec4 col;attribute float size;attribute vec2 ex;attribute vec3 vl;uniform float uS,uMax;varying vec4 vC,vK;varying vec2 vE;void main(){vC=col;vE=ex;vK=vec4(0.);vec4 mv=modelViewMatrix*vec4(position,1.);
 if(vl.x*vl.x+vl.y*vl.y+vl.z*vl.z>0.){vec3 t=mv.xyz-(modelViewMatrix*vec4(vl,0.)).xyz;t.z=min(t.z,-.05);float w=max(size*.13*uS/-mv.z,.85);vec2 d=(mv.xy/-mv.z-t.xy/-t.z)*uS;float l=length(d),m=max(uMax-w*5.2,1.);if(l>m)d*=m/l;
  vK=vec4(d,min(l,m)+w*5.2,w);gl_PointSize=vK.z;gl_Position=projectionMatrix*mv;gl_Position.xy-=projectionMatrix[1][1]*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*d*.5/uS*gl_Position.w;return;}
 gl_PointSize=min(size*uS/-mv.z,uMax);gl_Position=projectionMatrix*mv;}`;
const SPARK_CUT=`if(vK.w>0.){vec2 q=vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*vK.z,d=vK.xy;float l=length(d);vec2 e=l>.01?d/l:vec2(0.,1.);float k=1.-vE.y;gl_FragColor=lit(spk(vec2(q.x*e.y-q.y*e.x,dot(q,e)+l*.5)/vK.w,l/vK.w,(vC.rgb+vec3(.45)*k)*vC.a,vC.rgb*vC.a));return;}`;
function makePts(add){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(PMAX*3),3));g.setAttribute('col',new T.Float32BufferAttribute(new Float32Array(PMAX*4),4));g.setAttribute('size',new T.Float32BufferAttribute(new Float32Array(PMAX),1));g.setAttribute('ex',new T.Float32BufferAttribute(new Float32Array(PMAX*2),2));if(add)g.setAttribute('vl',new T.Float32BufferAttribute(new Float32Array(PMAX*3),3));   // ex = 씨앗(+10이면 불꽃 모양), 나이 0~1
 const m=new T.ShaderMaterial({uniforms:{uS:{value:400},uMax:{value:160}},transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,
  vertexShader:add?SPARK_PT:'attribute vec4 col;attribute float size;attribute vec2 ex;uniform float uS,uMax;varying vec4 vC;varying vec2 vE;void main(){vC=col;vE=ex;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*uS/-mv.z,uMax);gl_Position=projectionMatrix*mv;}',
  fragmentShader:add?`varying vec4 vC;varying vec2 vE;varying vec4 vK;${SPARK_FS}void main(){
   ${SPARK_CUT}   // 불똥: 날아가는 쪽으로 늘어난 줄기
   float r=length(gl_PointCoord-.5);if(r>.5)discard;
   if(vE.x>9.){float y=1.-gl_PointCoord.y,x=(gl_PointCoord.x-.5)*2.+sin(y*7.-vE.y*9.+vE.x*40.)*.26*y,w=.62*sqrt(1.-y)*(.6+.4*smoothstep(0.,.25,y)),e=1.-abs(x)/w-y*.3;if(e<0.)discard;gl_FragColor=vec4(e>.55?vec3(1.,.82,.4):e>.25?vec3(1.,.46,.1):vec3(.75,.16,.03),vC.a);return;}   // 망가진 부위의 불꽃: 끝이 갈라져 흔들리는 세 단 불길
   gl_FragColor=vec4(vC.rgb,vC.a*(1.-smoothstep(.25,.5,r)));}`
  :`varying vec4 vC;varying vec2 vE;void main(){vec2 u=gl_PointCoord*2.-1.;float s=vE.x*40.,a=atan(u.y,u.x),r=length(u),e=.8+.11*sin(a*3.+s)+.07*sin(a*7.-s*1.7);if(r>e)discard;
   float n=.5+.5*sin(u.x*4.6+s)*sin(u.y*5.1+s*1.3+vE.y*1.5);if(n+(1.-r)*.5<vE.y*1.05-.35)discard;   // 뭉게뭉게한 테두리, 끝나 갈 때 가장자리부터 찢어짐
   float l=dot(u,vec2(-.55,-.8))+(n-.5)*.55;gl_FragColor=vec4(vC.rgb*(l>.24?1.16:l>-.22?.96:.72),vC.a*.9*smoothstep(e,e-.3,r));}`});
 const p=new T.Points(g,m);p.frustumCulled=false;p.layers.set(L3);p.userData.list=[];return p}
let P3A=null,P3S=null;
let PSD=0;function part3(sys,o){if(sys.userData.list.length<PMAX){PSD=(PSD+.618034)%1;o.sd=PSD+(o.fl?10:0);sys.userData.list.push(o)}}
const COLS={spark:[[1,.84,.48],[1,.45,.08]],fire:[[1,.9,.5],[1,.35,.1]],boom:[[1,.97,.85],[1,.5,.15]],blast:[[1,.72,.32],[.95,.34,.08]],chem:[[.85,1,.8],[.25,.75,.3]],blue:[[.8,.9,1],[.35,.6,1]],white:[[1,1,1],[.6,.65,.7]]};
function burst3(x,y,z,n,kind){for(let i=0;i<n;i++){const a=Math.random()*6.28,u=Math.random()*2-1,s=(kind==='debris'?2:3)+Math.random()*4;
 part3(P3A,{x,y,z,vx:Math.cos(a)*Math.sqrt(1-u*u)*s,vy:Math.abs(u)*s+1,vz:Math.sin(a)*Math.sqrt(1-u*u)*s,g:-9,t:0,life:.25+Math.random()*.35,size:.07+Math.random()*.05,col:COLS[kind==='debris'?'spark':kind]||COLS.spark})}}
function smoke3(x,y,z,dark,r=.5,life=1.2){part3(P3S,{x,y,z,vx:.14+(Math.random()-.5)*.4,vy:.8+Math.random()*.5,vz:(Math.random()-.5)*.3,g:0,t:0,life,size:r,grow:dark?1:1.6,col:dark?[[.52,.54,.58],[.36,.38,.42]]:[[.6,.68,.76],[.35,.4,.46]],a:dark?.16:.3})}   // 2026-12-22 윤호 '검정 그림자' 지적: 검은 연기가 로봇을 덮지 않게 짙은 회색·옅게
function boom3(x,y,z,r,kind){if(kind!=='화학'&&window.VOLLEY3&&VOLLEY3.merge(new T.Vector3(x,y,z),r))return;/* 몰린 폭발은 묶어 그림 */phyBlast3(x,y,z,r*2.4,r*5);if(r>=.8&&B3)B3.bloomDip=.35;const c=kind==='화학'?COLS.chem:COLS.boom;light3({x,y:y+.3,z},kind==='화학'?0x8dff7a:0xff9a40,r*32,.4);
 if(window.BLAST3&&r>=.3)BLAST3.boom(new T.Vector3(x,y,z),r,{chem:kind==='화학'});   // 섬광 → 충격파 → 불꽃 조각 → 흰 연기 꼬리(blast-fx.js)
 for(let i=0;i<3;i++)smoke3(x+(Math.random()-.5)*r,y+(Math.random()-.5)*r*.5,z,1,r*.6,1.1);burst3(x,y,z,Math.round(5+r*6),kind==='화학'?'chem':'spark');FLASH3=Math.max(FLASH3,Math.min(1,r*.5))}
function tickPts(sys,dt){const L=sys.userData.list,P=sys.geometry.attributes.position.array,C=sys.geometry.attributes.col.array,Z=sys.geometry.attributes.size.array,E=sys.geometry.attributes.ex.array,W=sys.geometry.attributes.vl&&sys.geometry.attributes.vl.array;let n=0;
 sys.userData.list=L.filter(p=>{p.t+=dt;if(p.t>p.life)return false;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.02){p.y=.02;p.vy*=-.3;p.vx*=.6;p.vz*=.6}
  const f=p.t/p.life,a=p.col[0],b=p.col[1];P[n*3]=p.x;P[n*3+1]=p.y;P[n*3+2]=p.z;C[n*4]=a[0]+(b[0]-a[0])*f;C[n*4+1]=a[1]+(b[1]-a[1])*f;C[n*4+2]=a[2]+(b[2]-a[2])*f;C[n*4+3]=(p.a||1)*(1-f);Z[n]=p.size*(1+(p.grow||0)*f);E[n*2]=p.sd;E[n*2+1]=f;if(W){const k=p.size<.15&&!p.fl&&!p.grow&&p.vx*p.vx+p.vy*p.vy+p.vz*p.vz>.2?Math.min(.045,p.t+.008):0;W[n*3]=p.vx*k;W[n*3+1]=p.vy*k;W[n*3+2]=p.vz*k}n++;return true});
 sys.geometry.setDrawRange(0,n);for(const k in sys.geometry.attributes)sys.geometry.attributes[k].needsUpdate=true}

/* ── 탄(2단계): 무기 계열마다 다른 모양. 모두 인스턴스 묶음이라 탄이 많아도 그리기 횟수는 그대로 ──
 소구경=빠른 예광탄 줄기(심+번짐)와 튀는 탄피 / 대구경=큰 포구 화염, 굵은 포탄과 연기 궤적 / 미사일=연기 꼬리와 휘는 유도 곡선
 화학=속성 색 덩어리와 물방울 분사 / 근접=휘두르는 궤적. 포구 화염은 총구 방향으로 뻗는 원뿔 */
const ELEM_COL={부식:0x8dff7a,화염:0xff8a3a,전기:0xa8d8ff,빙결:0x9ff0ff,점착:0xe8d24a};
function makeShots(){const mk=(geo,col,n=128,op=.95,lit)=>{const mat=lit?new T.MeshLambertMaterial({color:col}):new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false});
  const m=new T.InstancedMesh(geo,mat,n);m.count=0;m.frustumCulled=false;m.layers.set(L3);m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m};
 const tr=new T.BoxGeometry(1,1,1);tr.translate(0,0,-.5);                       // 길이 1, 머리가 원점·꼬리가 뒤
 const cone=new T.ConeGeometry(.5,1,10,1,true);cone.rotateX(Math.PI/2);cone.translate(0,0,.5);   // 총구에서 앞으로 뻗는 원뿔
 const shell=new T.SphereGeometry(.5,10,8);
 const mis=new T.CylinderGeometry(.06,.06,.5,8);mis.rotateX(Math.PI/2);
 const cas=new T.CylinderGeometry(.03,.03,.12,6),bcas=new T.CylinderGeometry(.085,.085,.42,10);   // 소구경 탄피·대구경 약협
 return{core:mk(tr,0xfffae0,128,1),glow:mk(tr,0xffb030,128,.5),ric:mk(tr,0xdce8ff,32,1),shell:mk(shell,0xffc060,32),mis:mk(mis,0xd8dde6,32,1,true),glob:mk(shell,0x8dff7a,64,.85),
  flash:mk(cone,0xffd27a,48,.9),casing:mk(cas,0xd8a23a,50,1,true),bigcas:mk(bcas,0xc8902e,12,1,true),chip:mk(new T.BoxGeometry(1,1,1),0x2a2e3a,160,1,true),
  // 만화풍 3단 포구 화염: 바깥 붉은 끝 → 쨍한 주황 → 흰 심지. 십자로 겹친 납작한 불꽃 판(어느 각도에서도 보임), 안쪽 층을 나중에 그림
  ...flameLayers('st',flameGeo('star')),...flameLayers('br',flameGeo('brake'))}}
/* 포구 화염 모양(앞으로 +z가 총구 방향). star=소구경 별 모양 짧은 가시, brake=대구경 긴 심지 + 양옆 제퇴기 분출 */
function flameGeo(kind){const pts=[],add=(a,len,w)=>pts.push([a,len,w]);
 if(kind==='star'){add(0,1,.22);for(const a of[.9,-.9])add(a,.42,.16);for(const a of[2.3,-2.3])add(a,.18,.14)}
 else{add(0,1,.26);add(.12,.7,.16);add(-.12,.7,.16);for(const a of[Math.PI/2,-Math.PI/2])add(a,.62,.2);for(const a of[1.15,-1.15])add(a,.32,.16)}
 // 가시마다 끝이 뾰족한 삼각형 팬(가운데 원점). a=앞에서 벌어진 각, len=길이, w=밑동 반폭
 const shp=new T.Shape();const seq=pts.map(([a,l,w])=>({a,l,w:w*1.5})).sort((p,q)=>p.a-q.a);const r0=.2;
 seq.forEach((q,i)=>{const L=[Math.sin(q.a-q.w)*r0,Math.cos(q.a-q.w)*r0],R=[Math.sin(q.a+q.w)*r0,Math.cos(q.a+q.w)*r0],tip=[Math.sin(q.a)*q.l,Math.cos(q.a)*q.l];if(i===0)shp.moveTo(...L);else shp.lineTo(...L);shp.lineTo(...tip);shp.lineTo(...R)});
 shp.lineTo(Math.sin(Math.PI)*r0*.6,Math.cos(Math.PI)*r0*.6);
 const g1=new T.ShapeGeometry(shp);g1.rotateX(Math.PI/2);   // x-y 평면(+y 앞) → x-z 평면(+z 앞)
 const g2=g1.clone();g2.rotateZ(Math.PI/2);return T.mergeGeometries([g1,g2])}
function flameLayers(tag,geo){const o={};[['R',0xd8321e,1,1],['O',0xff9a1a,.74,2],['W',0xfff8e0,.44,3]].forEach(([k,col,sc,ro])=>{const g=geo.clone();g.scale(sc,sc,sc);
  const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:col,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:1}),24);m.count=0;m.frustumCulled=false;m.layers.set(L3);m.renderOrder=10+ro;m.instanceMatrix.setUsage(T.DynamicDrawUsage);o['fl'+tag+k]=m});return o}
const _q=new T.Quaternion(),_s=new T.Vector3(),_z=new T.Vector3(0,0,1),_M=new T.Matrix4(),_d=new T.Vector3();
function inst(m,i,pos,dir,sx,sy,sz){if(i>=m.instanceMatrix.count)return;if(dir&&dir.lengthSq()>1e-8)_q.setFromUnitVectors(_z,_d.copy(dir).normalize());else _q.identity();_s.set(sx,sy,sz);_M.compose(pos,_q,_s);m.setMatrixAt(i,_M)}
function gunOf(R,part){const i=Math.max(0,SIM.GUN_PARTS.indexOf(part||'weapon'));return R.guns[i]||R.guns[0]}
function muzzleOf(R,part){const g=gunOf(R,part);if(!g||!g.g.visible)return{p:R.bd.J.handR.getWorldPosition(new T.Vector3()),d:new T.Vector3(R.mirror.scale.x,0,0)};
 const p=g.br.localToWorld(new T.Vector3(0,0,.8)),q=g.br.localToWorld(new T.Vector3(0,0,1.8));return{p,d:q.sub(p).normalize()}}
let CAS=[],BCAS=[],FLS=[],RIC=[],MAGS=[],STK=[];
/* 화면 속 탄 빠르기(m/s, 윤호 지시 2026-12-22): 그림만 빨리 날아감. 맞음·피해·회피·예고 시각은 battle-sim.js 그대로(e.arrive, w.speed).
 화학·미사일은 계산 비행 시간의 절반. SPK3 = 화질별 불꽃 배율(느린 컴퓨터에서 개수가 늘지 않게) */
const SHOTV={소구경:170,대구경:380},SPK3={높음:1.4,보통:1,낮음:.6};
function flyT3(e,from,to){const old=Math.max(e.arrive-e.t,.06),v=SHOTV[e.kind];return v?Math.min(old,Math.max(.025,from.distanceTo(to)/SC3/v)):Math.max(.06,old/2)}
// 닿은 뒤에도 잠깐 남는 빛 꼬리: 탄이 한두 장 만에 닿아도 어디서 왔는지 보임. 빗나간 탄은 상대를 지나쳐 뻗음
function streak3(f){const k=f.e.kind,big=k==='대구경';if(!big&&k!=='소구경')return;const dir=f.to.clone().sub(f.from),d=dir.length();dir.normalize();const past=f.e.res==='miss'||f.e.res==='dodge'?2.5:0;
 STK.push({p:f.to.clone().addScaledVector(dir,past),dir,len:Math.min(d,big?9:f.seen?3.5:4)+past*.5,t:0,life:big?.16:.07,big})}
// 발사 화염(무기군별): 소구경=작은 별 섬광 연속 + 탄피 / 대구경=큰 주황 화염 + 제퇴기 분출 + 포연 + 약협 / 화학=형광 분무(불꽃 없음)
// 순간 조명은 하나를 돌려 씀(light3 묶음). 소구경 연사는 깜빡임을 줄이려고 세 발에 한 번만, 약하게
function ejectSide(R,mz){const s=new T.Vector3(-mz.d.z,0,mz.d.x);const cam=B3&&B3.cam;if(cam){const tc=cam.position.clone().sub(mz.p);if(s.dot(tc)<0)s.negate()}return s}
function muzzleFx(R,e,mz){const k=e.kind;if(window.BLAST3&&(k==='대구경'||k==='소구경'))BLAST3.muzzle(mz.p,mz.d,k==='대구경');window.FEEL3&&FEEL3.shot(R,e,mz);   // 포연·먼지·그을음·몸 반동·흔들림은 feel3.js
 if(k==='소구경'){const ga=gunOf(R,e.gun);if(ga&&ga.arm)ga.arm.jolt=1;R.nFl=(R.nFl||0)+1;if(R.nFl%3===1)light3(mz.p.clone().addScaledVector(mz.d,.3),0xffa040,9,.08);
  FLS.push({p:mz.p.clone(),d:mz.d.clone(),t:0,life:.06,s:.95+Math.random()*.3,kind:'st',spin:Math.random()*6.28});
  // 탄피: 배출구(총 옆, 총구에서 조금 뒤)에서 돌면서 포물선으로
  if(CAS.length<50){const sd=ejectSide(R,mz);CAS.push({p:mz.p.clone().addScaledVector(mz.d,-.7),v:sd.multiplyScalar(1.8+Math.random()*1.2).addScaledVector(mz.d,-.4).add(new T.Vector3(0,2.2+Math.random()*1.2,0)),r:new T.Vector3(Math.random()*6,Math.random()*6,0),rv:new T.Vector3(14+Math.random()*16,10+Math.random()*20,0),t:0,b:0})}}
 else if(k==='대구경'){light3(mz.p.clone().addScaledVector(mz.d,.8),0xff8a30,45,.08);FLS.push({p:mz.p.clone(),d:mz.d.clone(),t:0,life:.11,s:2.1,kind:'br',spin:0});
  B3.punch=Math.max(B3.punch||0,1);
  // 약협: 뒤·옆으로 빙글 돌며 튕겨 나와 바닥에서 옅은 연기
  if(BCAS.length<12){const sd2=ejectSide(R,mz);BCAS.push({p:mz.p.clone().addScaledVector(mz.d,-1.4),v:sd2.multiplyScalar(1.6+Math.random()).addScaledVector(mz.d,-1.6).add(new T.Vector3(0,3.2,0)),r:new T.Vector3(1.4,0,0),rv:new T.Vector3(9+Math.random()*5,4,0),t:0,b:0,big:1})}
  /* 포신 후퇴: 총 그룹을 총구 반대 방향으로 0.3 밀었다가 스프링처럼 돌아옴 */ const G=R.guns&&gunOf(R,e.gun);if(G){const par=G.g.parent,a=par.worldToLocal(mz.p.clone()),c=par.worldToLocal(mz.p.clone().addScaledVector(mz.d,-1));G.kdir=c.sub(a).normalize();G.kick=1;G.base=G.base||G.g.position.clone()}}
 else if(k==='미사일'){FLS.push({p:mz.p.clone(),d:mz.d.clone().negate(),t:0,life:.15,s:.8});for(let i=0;i<8;i++)smoke3(mz.p.x,mz.p.y,mz.p.z,0,.4,.9)}
 else if(k==='화학'){// 형광 분무: 원뿔로 퍼지는 미스트(연두·청록), 불꽃·섬광 없음
  const c=new T.Color(ELEM_COL[e.elem]||ELEM_COL.부식),c2=new T.Color(0x3ff0d0);
  for(let i=0;i<24;i++){const sp=2.5+Math.random()*3,cc=i%2?c:c2;part3(P3A,{x:mz.p.x,y:mz.p.y,z:mz.p.z,vx:mz.d.x*sp+(Math.random()-.5)*1.4,vy:mz.d.y*sp+(Math.random()-.5)*1.1,vz:mz.d.z*sp+(Math.random()-.5)*1.4,g:-1.5,t:0,life:.4+Math.random()*.4,size:.3+Math.random()*.18,grow:2.2,col:[[cc.r*.6+.4,cc.g*.6+.4,cc.b*.6+.4],[cc.r,cc.g,cc.b]],a:.75})}
  light3(mz.p,0x7dffb0,6,.08)}}
// 날아가는 길: 미사일만 위로 휘는 곡선(유도), 나머지는 직선
function pathAt(f,tt,out){if(f.e.kind==='미사일'){const c=f.ctrl,u=1-tt;out.set(u*u*f.from.x+2*u*tt*c.x+tt*tt*f.to.x,u*u*f.from.y+2*u*tt*c.y+tt*tt*f.to.y,u*u*f.from.z+2*u*tt*c.z+tt*tt*f.to.z);if(f.wv)VOLLEY3.weave(f,tt,out)}else out.lerpVectors(f.from,f.to,tt);return out}
const _a=new T.Vector3(),_b=new T.Vector3();
function shots3(dt){const S=B3.S,X=B3.shots,n={core:0,glow:0,ric:0,shell:0,mis:0,glob:0,flash:0,casing:0,bigcas:0,chip:0,flstR:0,flstO:0,flstW:0,flbrR:0,flbrO:0,flbrW:0};
 chipsTick(dt,X,n);window.VOLLEY3&&VOLLEY3.count(B3.FX.reduce((a,f)=>a+(f.e.kind==='미사일'?1:0),0));B3.FX=B3.FX.filter(f=>{const k=f.e.kind;
  if(k==='근접'&&f.mace){if(!f.gn.hitP&&S.time-f.t0<swing3(f.gn).dn+.12)return true;/* 날이 실제로 닿은 화면에서, 닿은 자리에 */if(f.ram){ram3(f);return false}   // 철퇴: 궤적 대신 실제 쇠머리가 내려오고, 닿는 순간 그 자리에서 불꽃
   if(!f.done){f.done=1;const p=f.gn.hitP||f.mace.mace.getWorldPosition(new T.Vector3());if(f.e.res!=='miss'&&f.e.res!=='dodge'){f.to.lerp(p,.6);burst3(f.to.x,f.to.y,f.to.z,34,'spark');burst3(f.to.x,f.to.y,f.to.z,10,'debris');light3(f.to,0xffc070,40,.12);B3.shake=Math.max(B3.shake,.32)}else B3.shake=Math.max(B3.shake,.1);arrive3(f)}return false}
  if(k==='근접'){const R=B3.R[f.e.who],c=R.mirror.position,sd=R.mirror.scale.x,el=Math.max(0,S.time-f.t0)/.18;   // 휘두르는 궤적: 위에서 앞아래로 쓸어내리는 빛 호
   if(el<1){for(let i=0;i<4;i++){const a=-1.2+(el+i*.05)*2.6;part3(P3A,{x:c.x+sd*(.9+Math.cos(a)*1.1),y:2+Math.sin(-a)*1.1,z:c.z+.4,vx:0,vy:0,vz:0,g:0,t:0,life:.18,size:.28,col:COLS.white})}return true}
   if(!f.done){f.done=1;arrive3(f)}return false}
  if(f.off&&!B3.R[f.tw].dead3){f.to.copy(B3.R[f.tw].mirror.position).add(f.off);}
  let tt=(S.time-f.t0)/(f.t1-f.t0);if(tt>=1){if(!f.done){f.done=1;if(k==='대구경')trail3(f,f.to,k);streak3(f);arrive3(f)}return false}if(tt<0)return true;f.seen=1;
  const p=pathAt(f,tt,_a),q=pathAt(f,Math.max(0,tt-.04),_b),dir=p.clone().sub(q);if(dir.lengthSq()<1e-8)dir.copy(f.to).sub(f.from);
  if(k==='소구경'){const len=Math.min(3.5,f.from.distanceTo(p));/* 예광탄: 밝은 심지 + 옅은 빛 */inst(X.core,n.core++,p,dir,.034,.034,len);inst(X.glow,n.glow++,p,dir,.1,.1,len*.85)}
  else if(k==='대구경'){trail3(f,p,k);light3(p,0xffb060,10,.04);inst(X.shell,n.shell++,p,dir,.32,.32,.8);const l=f.from.distanceTo(p);inst(X.glow,n.glow++,p,dir,.3,.3,Math.min(1.4,l));inst(X.core,n.core++,p,dir,.08,.08,Math.min(6,l))}
  else if(k==='미사일'){trail3(f,p,k);light3(p,0xff6a3a,8,.04);inst(X.mis,n.mis++,p,dir,1,1,1);smoke3(p.x,p.y,p.z,0,.28,1.2);part3(P3A,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,g:0,t:0,life:.08,size:.3,col:COLS.fire})}
  else{inst(X.glob,n.glob++,p,dir,.26,.26,.4);const c=X.glob.material.color;for(let i=0;i<2;i++)part3(P3A,{x:p.x,y:p.y,z:p.z,vx:(Math.random()-.5)*.8,vy:-.5-Math.random(),vz:(Math.random()-.5)*.8,g:-6,t:0,life:.35,size:.1,col:[[1,1,1],[c.r,c.g,c.b]]})}
  return true});
 STK=STK.filter(q=>{if(q.t>q.life)return false;const c=1-q.t/q.life,w=q.big?.1:.034;inst(X.core,n.core++,q.p,q.dir,w*c,w*c,q.len*(q.big?1:c));inst(X.glow,n.glow++,q.p,q.dir,w*3*c,w*3*c,q.len*(q.big?.9:c));q.t+=dt;return true});
 // 튕겨 나간 탄(하얗고 길게 빗겨 나감)과 관통 불꽃 줄기(주황, 짧게 뒤로 뿜음)
 RIC=RIC.filter(r=>{r.t+=dt;if(r.t>r.life)return false;r.p.addScaledVector(r.v,dt);if(r.hot){const c=1-r.t/r.life;inst(X.glow,n.glow++,r.p,r.v,.07*c,.07*c,.55*c+.1);inst(X.core,n.core++,r.p,r.v,.02*c,.02*c,.4*c+.05)}else inst(X.ric,n.ric++,r.p,r.v,.034,.034,1.3);return true});
 FLS=FLS.filter(f=>{f.t+=dt;if(f.t>f.life)return false;const k=1-f.t/f.life;
  if(f.kind){// 3단 화염: 처음 1/3은 커지고 뒤로 갈수록 흰 심지부터 꺼짐. 총구 축으로 조금씩 돌려 매번 모양이 다름
   const g=f.t<f.life*.3?.75+f.t/(f.life*.3)*.25:k*1.1+.15,sc=f.s*g;_q.setFromUnitVectors(_z,_d.copy(f.d).normalize());_q.multiply(new T.Quaternion().setFromAxisAngle(_z,f.spin));
   for(const L of['R','O','W']){if(L==='W'&&k<.35)continue;const m=X['fl'+f.kind+L],key='fl'+f.kind+L;if(n[key]>=m.instanceMatrix.count)continue;_s.set(sc,sc,sc*(L==='W'?1.1:1));_M.compose(f.p,_q,_s);m.setMatrixAt(n[key]++,_M)}return true}
  inst(X.flash,n.flash++,f.p,f.d,f.s*.5*k+.05,f.s*.5*k+.05,f.s*(1.2+Math.random()*.5));return true});
 // 탄피·약협: 바닥에 닿으면 한두 번 작게 튕기고 눕고, 약 3초 뒤 작아지며 사라짐(풀: 탄피 50·약협 12개를 돌려 씀)
 const casTick=(L,key,cap,rad)=>L.filter(c=>{c.t+=dt;if(c.t>3)return false;if(!c.rest){c.v.y-=12*dt;c.p.addScaledVector(c.v,dt);c.r.addScaledVector(c.rv,dt);if(c.p.y<rad){c.p.y=rad;c.b++;
   if(c.big&&c.b===1)smoke3(c.p.x,c.p.y,c.p.z,0,.22,.6);if(c.b>=2||Math.abs(c.v.y)<.8){c.rest=1;c.r.x=Math.PI/2}else{c.v.y*=-.3;c.v.x*=.45;c.v.z*=.45;c.rv.multiplyScalar(.4)}}}
  _q.setFromEuler(new T.Euler(c.r.x,c.r.y,0));_s.setScalar(c.t>2.6?1-(c.t-2.6)/.4:1);_M.compose(c.p,_q,_s);if(n[key]<cap)X[key].setMatrixAt(n[key]++,_M);return true});
 CAS=casTick(CAS,'casing',50,.03);BCAS=casTick(BCAS,'bigcas',12,.085);
 for(const k in X){X[k].count=Math.min(n[k]||0,X[k].instanceMatrix.count);X[k].instanceMatrix.needsUpdate=true}
 // 버린 탄창: 바닥에 떨어져 잠시 남음
 MAGS=MAGS.filter(m=>{m.t+=dt;if(m.t>3){B3.scene.remove(m.o);return false}if(!m.rest){m.v.y-=12*dt;m.o.position.addScaledVector(m.v,dt);m.o.rotation.x+=m.rv*dt;if(m.o.position.y<.08){m.o.position.y=.08;if(Math.abs(m.v.y)<1){m.rest=1}else{m.v.y*=-.3;m.v.x*=.4;m.v.z*=.4;m.rv*=.4}}}return true})}
/* 명중 지점: 관통=탄 방향으로 뜨거운 주황 불꽃+구멍 빛, 튕김=하얀 불꽃과 튕겨 나가는 탄, 막음=파란 고리, 화학=속성 색 튐 */
/* 지원 포격 한 발: 정해진 바닥 자리에서 터짐. 맞았으면 이어서 부위에 피해 표시(e.res는 떨어진 순간 계산이 채움). false면 여기서 끝 */
function rain3(f){const e=f.e,p=f.to,chem=e.kind==='화학',big=e.kind!=='소구경',low=p.y<.4;
 if(chem)boom3(p.x,p.y+.2,p.z,.6,'화학');else if(big){boom3(p.x,p.y+.3,p.z,.7,e.kind);if(low){scorch3(p.x,p.z,.75);props3Blast(p,1.1,2.2)}}else{if(low)scorch3(p.x,p.z,.13);smoke3(p.x,p.y+.05,p.z,0,.16,.5);burst3(p.x,p.y+.1,p.z,4,'debris');props3Blast(p,.35,.8)}
 if(e.res==='miss'){hitSnd3(f,big);return false}const R=B3.R[f.tw];if(R.dead3)return false;f.to=partPoint(R,['body','legs','weapon','head'].indexOf(e.part));return true}
function arrive3(f){if(f.e.rain&&!rain3(f))return;if(f.e.res==='intercept'){window.APS3&&APS3.burst(f);return}   // 능동 방어가 공중에서 떨어뜨림: 본체에는 아무것도 안 닿음
 if(f.e.storm){window.ANC3&&ANC3.hit(f);if(f.e.res==='miss'||f.e.res==='dodge')return}
 window.FEEL3&&FEEL3.hit(f);window.CITY3&&CITY3.land(f);window.BOOM3&&BOOM3.land(f);const e=f.e,p=f.to,dir=f.to.clone().sub(f.from).normalize();const big=e.kind==='대구경'||e.kind==='미사일';hitSnd3(f,big);
 if(f.thru){burst3(f.thru.x,f.thru.y,f.thru.z,big?24:8,'debris');smoke3(f.thru.x,f.thru.y,f.thru.z,0,.5,1.2);if(big)float3(f.tw,'건물 관통','#f2b134',1,f.thru.clone().add(new T.Vector3(0,.8,0)))}
 if(e.res==='decoy'){const s=window.STEALTH3&&STEALTH3.hit(f);if(s)float3(e.who,s,'#7ff0e4',1,p.clone().add(new T.Vector3(0,2.2,0)));if(e.kind==='대구경'||e.kind==='미사일'){const g=p.clone().addScaledVector(dir,2.5);boom3(g.x,.3,g.z,.6,e.kind);scorch3(g.x,g.z,.75)}return}
 if(e.res==='miss'||e.res==='dodge'){if(window.MOVE3&&MOVE3.near&&MOVE3.near(f)&&e.res==='dodge')float3(f.tw,'회피','#7fe8ff',1);if(e.kind==='대구경'||e.kind==='미사일'){const g=p.clone().addScaledVector(dir,3);g.y=.1;boom3(g.x,.3,g.z,.6,e.kind);scorch3(g.x,g.z,.75);props3Blast(g,1.1,2.2)}
  else if(e.kind!=='근접'){const g=p.clone().addScaledVector(new T.Vector3(dir.x,0,dir.z).normalize(),1+Math.random()*3);scorch3(g.x,g.z,.13);smoke3(g.x,.05,g.z,0,.12,.5);props3Blast(g,.35,.8)}return}   // 빗나간 탄은 상대 뒤 바닥에 탄흔
 if(e.kind==='근접'&&(e.res==='pen'||e.res==='bounce'||e.res==='block'||e.res==='shield')){window.MOVE3&&MOVE3.smash&&MOVE3.smash(f);const mm=Math.round(e.crush||e.melt||0);if(mm&&window.MELEE3&&MELEE3.feel)float3(f.tw,'장갑 −'+mm+'mm','#ffb45a',1)}
 if(e.res==='cover'){carJolt3(e.cover,big?1:.22,dir);chips3(p,dir,big?12:2);burst3(p.x,p.y,p.z,e.kind==='대구경'?20:6,'debris');for(let i=0;i<3;i++)smoke3(p.x,p.y,p.z,0,.25,.6);if(e.kind==='대구경'||e.kind==='미사일'){boom3(p.x,p.y,p.z,.8,'대구경');if(p.y<.9)scorch3(p.x,p.z,.6);props3Blast(p,1,2)}return}
 if(e.side&&e.side!=='정면'&&(e.res==='pen'||e.res==='bounce'||e.res==='chem'))float3(f.tw,({측면:'옆',후면:'뒤'}[e.side]||e.side)+' 명중','#ff9a1f',1);
 window.FILM3&&FILM3.hit(f);window.TANK3&&TANK3.hit(f);const mx=window.HITFX&&HITFX.take(f);   // 2탄: 포의 관통·튕김과 부식은 hit-fx.js가 그림(밀림·멈칫 포함). 숫자·소리·대사는 아래 그대로
 if(!mx&&(e.res==='pen'||e.res==='bounce'||e.res==='block')){const R=B3.R[f.tw];R.kb.addScaledVector(new T.Vector3(dir.x,0,dir.z).normalize(),big?.28:e.res==='pen'?.07:.012)}
 if(e.res==='pen'&&big&&!mx){stop3(.08);B3.R[f.tw].reel=1}
 if(e.res==='bounce'&&big&&!mx)B3.R[f.tw].reel=Math.max(B3.R[f.tw].reel||0,.5);
 if(e.res==='pen'){if(!mx){B3.R[f.tw].flash=.08;light3(p,0xffa050,big?40:8,big?.25:.08);chips3(p,dir,big?14:3)}if(e.dmg>=Math.max(15,.15*Object.values(B3.S[f.tw].max).reduce((x,y)=>x+y,0)/4))bark3(f.tw==='A'?'B':'A','big_pen');if(e.dmg>=15)hitcam3(f.tw,p,nm3(f.tw)+' '+SIM.PART_KO[e.part]+' 관통 '+Math.round(e.dmg),f.tw==='A'?'#ff5a4a':'#f2b134');float3(f.tw,String(Math.round(e.dmg)),'#ffffff',e.dmg>=10,p.clone().add(new T.Vector3(0,.5,.3)));
  if(mx){if(e.dmg>=10)B3.shake=Math.max(B3.shake,.15);return}
  const sk=SPK3[QUAL3];window.BLAST3&&BLAST3.pierce(p,dir,big?1:.35,!big);   // 불줄기·긴 스파크·충격 고리(blast-fx.js)
  part3(P3A,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,g:0,t:0,life:big?1.2:.6,size:big?.4:.18,col:[[1,.7,.3],[.6,.1,0]]});   // 달아오른 구멍
  {const R2=B3.R[f.tw],off=p.clone().sub(R2.mirror.position),n=(big?18:6)*Math.min(1,sk);setTimeout(()=>{if(!B3||B3.R[f.tw]!==R2)return;const q=R2.mirror.position.clone().add(off);light3(q,0xffb060,big?20:6,.1);for(let i=0;i<n;i++){const s2=1.5+Math.random()*3.5;part3(P3A,{x:q.x,y:q.y,z:q.z,vx:-dir.x*s2+(Math.random()-.5)*2,vy:Math.random()*2.5,vz:-dir.z*s2+(Math.random()-.5)*2,g:-9,t:0,life:.25+Math.random()*.25,size:.07,col:[[1,.95,.6],[1,.4,.1]]})}},80)}   // 내부 스파크: 안에서 터져 구멍 밖으로
  if(big)boom3(p.x,p.y,p.z,.8,e.kind);smoke3(p.x,p.y,p.z,1,.2,.8);if(e.dmg>=10)B3.shake=Math.max(B3.shake,.15)}
 else if(e.res==='chem'){const c=new T.Color(ELEM_COL[e.elem]||ELEM_COL.부식);B3.R[f.tw].flash=.05;float3(f.tw,String(Math.round(e.dmg)),'#'+c.getHexString(),e.dmg>=10,p.clone().add(new T.Vector3(0,.5,.3)));if(mx)return;
  for(let i=0;i<14;i++)part3(P3A,{x:p.x,y:p.y,z:p.z,vx:(Math.random()-.5)*3,vy:Math.random()*2,vz:(Math.random()-.5)*3,g:-6,t:0,life:.5,size:.14,col:[[1,1,1],[c.r,c.g,c.b]]});
  for(let i=0;i<3;i++)part3(P3S,{x:p.x,y:p.y,z:p.z,vx:(Math.random()-.5)*.4,vy:.3,vz:.2,g:0,t:0,life:1.4,size:.4,grow:1.5,col:[[c.r,c.g,c.b],[c.r*.4,c.g*.4,c.b*.4]],a:.35})}
 else if(e.res==='bounce'){if(mx)return float3(f.tw,'튕김','#c8c8d0',0);light3(p,0xdfe8ff,big?18:5,.06);window.BLAST3&&BLAST3.glow(p,[.75,.85,1],big?.8:.3,big?1.2:.6,.22);float3(f.tw,'튕김','#c8c8d0',0);burst3(p.x,p.y,p.z,big?12:6,'white');
  /* 장갑 면(맞은 점 - 로봇 중심, 수평)에 대해 탄 방향을 반사: 비스듬히 맞을수록 스치듯 빗겨 나감 */
  const cn=B3.R[f.tw].mirror.position,nrm=new T.Vector3(p.x-cn.x,.25,p.z-cn.z).normalize(),v=dir.clone().addScaledVector(nrm,-2*dir.dot(nrm)).add(new T.Vector3(0,.15,0)).normalize().multiplyScalar(e.kind==='소구경'?22:17);RIC.push({p:p.clone(),v,t:0,life:.3});
  for(let i=0;i<(big?16:8)*Math.min(1,SPK3[QUAL3]);i++){const s2=3+Math.random()*6;part3(P3A,{x:p.x,y:p.y,z:p.z,vx:v.x/20*s2+(Math.random()-.5)*1.2,vy:v.y/20*s2+Math.random()*.8,vz:v.z/20*s2+(Math.random()-.5)*1.2,g:-9,t:0,life:.18+Math.random()*.15,size:.06,col:[[1,1,1],[.75,.85,1]]})}}
 else if(e.res==='block'){window.SHFX&&SHFX.hit(f);float3(f.tw,big?'방패 방어':'막음','#6fb6ff',1);burst3(p.x,p.y,p.z,big?18:8,'blue');for(let i=0;i<12;i++){const a=i/12*6.28;part3(P3A,{x:p.x,y:p.y+Math.sin(a)*.1,z:p.z+Math.cos(a)*.1,vx:0,vy:Math.sin(a)*1.6,vz:Math.cos(a)*1.6,g:0,t:0,life:.25,size:.12,col:COLS.blue})}}}
/* 재장전: 탄창이 비면 팔을 내리고 총을 기울여 빈 탄창을 버리고, 끝나면 철컥(불꽃) */
function reload3(R,part,done){const g=gunOf(R,part);if(!g)return;const p=g.g.localToWorld(new T.Vector3(0,-.2,.06));
 if(done){burst3(p.x,p.y,p.z,4,'white');return}
 const o=new T.Mesh(new T.CylinderGeometry(.13,.13,.12,10),new T.MeshLambertMaterial({color:0x3a3f52}));o.rotation.z=Math.PI/2;o.position.copy(p);o.layers.set(L3);B3.scene.add(o);
 MAGS.push({o,v:new T.Vector3((Math.random()-.5)*.6,.6,.8),rv:6,t:0})}
