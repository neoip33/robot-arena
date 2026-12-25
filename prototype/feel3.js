/* 3D 전투 손맛(무게감) — 개발 2팀, 2026-12-22
   assembly-3d.html의 3D 전투(B3) 위에 얹는 연출만 담는다. 승패 계산(battle-sim.js)은 건드리지 않는다.
   ① 카메라: 두 기체 거리에 따라 부드럽게 당기고 미는 추적(stdCam3에서 숫자만 씀), 짧고 단단한 미세 흔들림(0.08초), 부위 파괴·약점 때 살짝 줌인
   ② 히트스톱: 부위 파괴·약점 적중 0.06초 멈춤
   ③ 사격 연출(디자인 FX-SPEC v2, /mnt/project-files/design/weapon-fire/3d/v2/FX-SPEC.md):
      가장자리가 찢겨 흩어지는 만화풍 연기·먼지(덩이 하나 = 인스턴스 하나, 그리기 1번), 대구경 포연 기둥·잔연·앞쪽 부채꼴 먼지·발밑 먼지·그을음,
      몸 내려앉음·뒤로 젖혀짐, 회전식 소구경의 총구 연기·식으며 나는 가는 연기
   ④ 소리 연결: sound-map에 키가 있을 때만 남(없으면 조용히 넘어감). 회전식 다총열은 한 발씩 대신 반복 소리
   빛 번쩍임은 더하지 않는다(광과민 주의). 숫자는 모두 아래 CFG에 모음 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={
 hitstop:.06,                                   // 부위 파괴·약점 히트스톱(초)
 zoom:{in:.06,hold:.22,out:.4,dolly:.12,look:.1},// 살짝 줌인: 카메라가 맞은 곳 쪽으로 거리의 12% 다가가고 시선을 10% 옮김(쏜 쪽이 화면 밖으로 나가지 않게)
 shake:{fire:[.08,.07],hit:[.08,.1],brk:[.1,.13]},// [길이(초), 세기(3D 칸, 로봇 키 약 3.3칸)]
 cam:{margin:2.4,robotH:3.4,frac:.5},            // PC 추적 카메라: 가까우면 기체 키가 화면 높이의 50%(디자인 전투화면 시안, 총괄 1/3~1/2), 멀어지면 두 기체 + 여백 2.4칸이 들어오게 당겨 빠짐. 기체 키는 실제 모델에서 잼
 rim:{col:0xd8ecff,k:.8,pow:2.2},              // 기체 윤곽 빛(림 라이트): 해질녘 배경에서 기체가 어두운 덩어리로 묻히지 않게. 편 색 없이 흰빛만
 recoil:{sink:.09,lean:.11,rise:.05,back:.25,ret:.6}, // 대구경 발사 몸 반동: 0.05초에 일부, 0.25초에 최대, 0.6초에 걸쳐 복귀(FX-SPEC 1장 ②③)
 chance:{per:.4,edge:0xffe08a,glow:0xffb040,em:.55,out:.03,max:24}, // 약점 찬스(TRIAL-v0 7-2, UI-SPEC 3장): 0.4초 주기 호박색 깜빡임. 테두리 두께 .03(부위 크기 대비), 빛 세기 .55
 pull:{far:.9,in:.08,hold:.32,out:.5,dolly:.22,look:.45,cool:5,keep:.8}, // 먼 거리 당겨 찍기: 두 기체 사이가 화면 가로의 45%(반폭의 0.9배)를 넘으면 대구경 명중·PERFECT 반격·약점·부위 파괴 때 맞은 쪽으로 22% 다가가며 시선을 45% 돌렸다 돌아옴(5초에 한 번까지. 그동안 반대쪽 기체가 화면 끝에서 잘리므로 자주 쓰지 않음)
 counter:{stop:.09,shake:[.12,.13]},           // 완벽 반격 탄이 맞는 순간: 멈칫 + 흔들림 + 파편
 tempo:1.15,                                    // 체험판 ×1 기본 빠르기. 예고 원이 떠 있는 동안은 1로 돌아와 누를 시간을 줄이지 않음
 puffMax:320,puffQ:{높음:320,보통:160,낮음:60}};   // 연기 덩이 상한(화질별). 겹쳐 칠하는 양이 느린 컴퓨터에서 무거움
const PAL=[ // 밝은 면·중간·어두운 면·테두리 어둡게 (FX-SPEC 0-1). 빛 번짐 문턱 아래로 약간 낮춤
 [0xdfe5ec,0xa9b4c3,0x5f6b7c,.62],   // 0 연기
 [0xcfc7b6,0xaaa191,0x8c8476,.85],   // 1 먼지
 [0xffd99a,0xf2a55a,0x9a5a3a,.62],   // 2 불빛 받은 연기
 [0xc3cad3,0x98a2af,0x6c7685,.7],   // 3 파손 연기: 검정 대신 옅은 회색(기체를 가리지 않게, 윤호 지적)
 [0xb9fff0,0x4fd6b4,0x1f7f72,.7],  // 4 플라즈마에 녹은 장갑의 청록 연기
 [0x7d838c,0x4d525b,0x2c3038,.62],  // 5 크게 부서진 기체의 짙은 연기(live-fx.js, 기체 뒤로 물려서 피움)
 [0x57504a,0x37322e,0x1e1b1a,.6]];  // 6 탄이 땅에 박혀 솟는 젖은 흙(live-fx.js)
// 연기가 머금는 불빛: 순간 조명과 가까운 불 여덟까지(자리 + 닿는 거리, 색). 값은 live-fx.js가 매 화면 채우고, 비어 있으면 예전 그대로
const LIT=window.FXLIT||(window.FXLIT={P:{value:Array.from({length:8},()=>new T.Vector4(0,0,0,1))},C:{value:Array.from({length:8},()=>new T.Vector3())},A:{value:new T.Vector4(1,1,1,0)}});   // A = 전장 밝기에 맞춘 연기 바탕색, w = 덩이를 둥글고 부드럽게(0이면 예전 모양)
let F=null;   // 이 경기의 상태(B3가 바뀌면 새로 만듦)

/* ── 만화풍 연기 재질: 인스턴스마다 (찢김, 불투명, 씨앗, 색표) ── */
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return vn(p)*.62+vn(p*2.03)*.38;}`;   // 잡음 2겹(느린 컴퓨터에서 화면 한 장 그리는 시간을 줄임)
function puffMat(){const c=k=>PAL.map(p=>new T.Color(p[k]));
 return new T.ShaderMaterial({transparent:true,depthWrite:true,
  uniforms:{cL:{value:c(0)},cM:{value:c(1)},cD:{value:c(2)},rim:{value:PAL.map(p=>p[3])},lP:LIT.P,lC:LIT.C,amb:LIT.A,Ld:{value:new T.Vector3(.45,.8,.4).normalize()}},
  vertexShader:`attribute vec4 iA;uniform vec3 cL[7],cM[7],cD[7],lC[8];uniform vec4 lP[8];uniform float rim[7];
   uniform vec4 amb;varying vec3 vW,vN,vL,qL,qM,qD,vG,vA;varying float vEr,vOp,vRim;
   void main(){int k=int(iA.w+.5);vA=k==2?mix(vec3(1.),vec3(.8,.5,.32),amb.w*(1.-amb.r)):amb.rgb;   // 불덩이 색(2)은 스스로 빛나므로 덜 어둡게, 밤에는 더 붉게
    qL=cL[k];qM=cM[k];qD=cD[k];vRim=rim[k];vEr=iA.x;vOp=iA.y;
    mat4 mm=modelMatrix*instanceMatrix;vec4 w=mm*vec4(position,1.);vW=w.xyz;vL=position+iA.z*vec3(3.1,7.7,5.3);vN=normalize(mat3(mm)*mix(normal,normalize(position),amb.w*.85));
    vG=vec3(0.);for(int i=0;i<8;i++){vec3 d=lP[i].xyz-w.xyz;float l=length(d),k=max(0.,1.-l/lP[i].w);vG+=lC[i]*k*k*(.45+.55*max(0.,dot(vN,d/max(l,.01))));}   // 불빛 쪽 면이 더 밝음
    gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`${NOISE}uniform vec3 Ld;uniform vec4 amb;varying vec3 vW,vN,vL,qL,qM,qD,vG,vA;varying float vEr,vOp,vRim;
   void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);
    float n=fbm(vL*1.7);float fr=max(0.,1.-abs(dot(N,V)));   // 정면 점은 계산 오차로 0보다 아주 조금 작아질 수 있고, 음수의 pow는 숫자가 아닌 값이 되어 빛 번짐이 화면 전체로 퍼뜨림(윤호 2026-12-24 엣지 검은 화면)
   
    float th=vEr*.7+pow(fr,2.2)*.8;if(n<th+.012)discard;              // 가장자리일수록 많이 찢김(만화풍이라 반투명 대신 딱 끊음)
    float l=dot(N,Ld)*.5+.5+(n-.5)*.28;vec3 col=l>.64?qL:(l>.4?qM:qD);
    col=mix(col*vRim,col,smoothstep(th+.035,th+.09,n));col*=vA;
    float g=max(vG.r,max(vG.g,vG.b));if(g>.02){float s=g>.75?1.:g>.38?.68:g>.14?.36:.12;col=mix(col,vG/g*(.25+.75*col/max(.05,max(col.r,max(col.g,col.b))))*min(.92,.3+.62*s),s*.85);}   // 만화풍에 맞게 네 단. 하얗게 타지 않도록 밝기 위를 막음
    gl_FragColor=vec4(col,vOp*mix(1.,smoothstep(.01,.16,n-th),amb.w));}`})}
function puffGeo(){const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,v=new T.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.16*Math.sin(v.x*2.3+1.1)*Math.sin(v.y*2.1+2.7)+.1*Math.sin(v.z*3.7+.4+v.x*1.3);v.multiplyScalar(k);p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return g}
let GEO=null,MAT=null,SHG=null,SHM=null;

function setup(b,o){if(!GEO){GEO=puffGeo();MAT=puffMat();SHG=new T.TetrahedronGeometry(1);SHM=new T.MeshToonMaterial({color:0x3a3f47})}
 const N=CFG.puffMax,m=new T.InstancedMesh(GEO,MAT,N);m.count=0;m.frustumCulled=false;m.renderOrder=6;m.layers.set(o.L3);m.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const iA=new T.InstancedBufferAttribute(new Float32Array(N*4),4);iA.setUsage(T.DynamicDrawUsage);m.geometry=GEO.clone();m.geometry.setAttribute('iA',iA);b.scene.add(m);
 const sh=new T.InstancedMesh(SHG,SHM,96);sh.count=0;sh.frustumCulled=false;sh.layers.set(o.L3);sh.instanceMatrix.setUsage(T.DynamicDrawUsage);b.scene.add(sh);
 const sc=[];for(let i=0;i<8;i++){const d=new T.Mesh(new T.CircleGeometry(1,28),new T.MeshBasicMaterial({color:0x111827,transparent:true,opacity:0,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.y=.015;d.renderOrder=1;d.visible=false;d.layers.set(o.L3);b.scene.add(d);sc.push({m:d,t:9})}
 F={b,o,m,iA,sh,sc,sci:0,P:[],D:[],K:[],Z:null,Pl:null,plT:-9,HL:[],ev:0,S:null,rot:{},pend:[],ultF:false,_M:new T.Matrix4(),_q:new T.Quaternion(),_s:new T.Vector3(),_e:new T.Euler()}}
function ready(b){if(!b||!b.scene)return false;if(!F||F.b!==b)setup(b,{L3:window.FEEL3.L3??5});return true}

/* 덩이 하나: pos, 속도, 크기 s→s*grow, 수명, 찢김 er0→er1(끝에서 완전히 찢겨 사라짐), 색표 pal, 납작 flat */
/* 화질에 따라 덩이 수를 줄임(높음 100%·보통 60%·낮음 25%): 느린 컴퓨터·자동 검사에서 전투가 끊기지 않게 */
const QK={높음:1,보통:.6,낮음:.25};function qk(){const b=window.__b3;return(QK[b&&b.Q]??1)*(F&&F.slowK||1)}
function puff(p,v,s,life,o={}){const k=qk();if(k<1&&Math.random()>k)return;if(F.P.length>=(CFG.puffQ[window.__b3&&window.__b3.Q]||CFG.puffMax))F.P.shift();
 F.P.push({p:p.clone(),v:v.clone(),s,grow:o.grow??1.8,life,t:-(o.delay||0),er0:o.er0??.12,er1:o.er1??.42,op:o.op??.95,pal:o.pal||0,flat:o.flat||1,wide:o.wide||1,drag:o.drag??3,rise:o.rise??.25,seed:Math.random()*20,ry:Math.random()*6.28,rx:(Math.random()-.5)*.6})}
function tickPuffs(dt){const L=F.P,M=F._M,q=F._q,s=F._s,e=F._e,A=F.iA.array;let n=0;
 F.P=L.filter(c=>{c.t+=dt;if(c.t<0)return true;if(c.t>=c.life)return false;const f=c.t/c.life;
  const k=Math.exp(-dt*c.drag);c.v.multiplyScalar(k);c.v.y+=c.rise*dt;c.p.addScaledVector(c.v,dt);
  const g=1+(c.grow-1)*(1-Math.pow(1-f,2)),r=c.s*g*Math.min(1,c.t/.05+.35);
  let er=c.er0+(c.er1-c.er0)*f;if(f>.62)er+=(f-.62)/.38*.75;   // 끝에서는 불투명도로 빼지 않고 찢김으로 흩어지게(FX-SPEC 4장)
  e.set(c.rx,c.ry,c.rx*.5);q.setFromEuler(e);s.set(r*c.wide,r*c.flat,r*c.wide);M.compose(c.p,q,s);F.m.setMatrixAt(n,M);
  A[n*4]=er;A[n*4+1]=c.op;A[n*4+2]=c.seed;A[n*4+3]=c.pal;n++;return true});
 F.m.count=n;F.m.instanceMatrix.needsUpdate=true;F.iA.needsUpdate=true}
function shard(p,v,s){if(F.D.length>=96)F.D.shift();F.D.push({p:p.clone(),v,s,r:new T.Vector3(Math.random()*6,Math.random()*6,0),rv:new T.Vector3((Math.random()-.5)*20,(Math.random()-.5)*20,0),t:0,rest:0})}
function tickShards(dt){const M=F._M,q=F._q,s=F._s,e=F._e;let n=0;
 F.D=F.D.filter(c=>{c.t+=dt;if(c.t>2.4)return false;if(!c.rest){c.v.y-=12*dt;c.p.addScaledVector(c.v,dt);c.r.addScaledVector(c.rv,dt);if(c.p.y<c.s*.5){c.p.y=c.s*.5;if(Math.abs(c.v.y)<1.2)c.rest=1;else{c.v.y*=-.32;c.v.x*=.5;c.v.z*=.5;c.rv.multiplyScalar(.5)}}}
  const k=c.t>2?1-(c.t-2)/.4:1;e.set(c.r.x,c.r.y,0);q.setFromEuler(e);s.setScalar(c.s*k);M.compose(c.p,q,s);F.sh.setMatrixAt(n++,M);return true});
 F.sh.count=n;F.sh.instanceMatrix.needsUpdate=true}
function scorch(p,d,r){const c=F.sc[F.sci++%F.sc.length];c.m.position.set(p.x,.015,p.z);c.m.rotation.z=Math.atan2(d.z,d.x);c.m.scale.set(r*1.6,r,1);c.m.visible=true;c.t=0}
function tickScorch(dt){for(const c of F.sc){if(!c.m.visible)continue;c.t+=dt;const a=c.t<.15?c.t/.15:c.t>5?Math.max(0,1-(c.t-5)/2):1;c.m.material.opacity=.45*a;if(c.t>7)c.m.visible=false}}

/* ── 카메라 흔들림·줌 ── */
function kick(dur,amp){F.K.push({t:0,dur,amp,s:Math.random()<.5?-1:1})}
function zoomTo(p){F.Z={p:p.clone(),t:0}}
/* 반격 원이 떠 있는 동안은 화면을 당기지 않음(누를 때를 방해하지 않게) */
function pullTo(p){const b=F.b;if(!F.far||b.t-F.plT<CFG.pull.cool||b.cine||window.RING3&&RING3.state())return;F.plT=b.t;F.Pl={p:p.clone(),t:0}}
function pullK(){const z=F.Pl,c=CFG.pull;if(!z)return 0;const t=z.t;if(t<c.in)return 1-Math.pow(1-t/c.in,2);if(t<c.in+c.hold)return 1;const u=(t-c.in-c.hold)/c.out;if(u>=1){F.Pl=null;return 0}return 1-u*u*(3-2*u)}
/* 약점 찬스: 그 부위 조각마다 같은 모양의 호박색 덧칠(앞면, 더하기)과 조금 큰 뒷면 테두리를 붙여 0.4초 주기로 깜빡임 */
const SLOTQ=['body','legs','weapon','head','shield','weapon2','weapon3','weapon4','ring','armR','armL'];
function chanceOn(w,part,dur,kk){const R=F.b.R[w];if(!R)return;chanceOff();const q=SLOTQ.indexOf(part),C=CFG.chance,L=window.FEEL3.L3??5;let ms=[];
 R.root.traverse(o=>{if(o.isMesh&&!o.userData.baked&&!o.userData.fHL&&(o.userData.slot===q&&o.userData.mat!==undefined&&!o.userData.detail||o.userData.glbSlot===q)&&shown(o,R.root))ms.push(o)});
 if(!ms.length&&q===2)return;ms=ms.sort((a,b)=>bs(b)-bs(a)).slice(0,C.max);
 const fm=new T.MeshBasicMaterial({color:C.glow,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}),
  em=new T.MeshBasicMaterial({color:C.edge,transparent:true,opacity:0,side:T.BackSide,depthWrite:false});
 for(const o of ms){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const bsph=g.boundingSphere,r=Math.max(.05,bsph.radius);
  const a=new T.Mesh(g,fm),e=new T.Mesh(g,em),k=1+Math.min(.15,C.out/Math.max(.05,bs(o)));e.scale.setScalar(k);e.position.copy(bsph.center).multiplyScalar(1-k);
  for(const m of[a,e]){m.userData.fHL=1;m.userData.baked=true;m.layers.set(L);m.renderOrder=3;m.frustumCulled=false;o.add(m)}F.HL.push(a,e)}
 F.hl={fm,em,t:0,dur,k:kk||1}}
function shown(o,root){for(;o&&o!==root;o=o.parent)if(!o.visible)return false;return true}
function bs(o){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const s=o.getWorldScale(new T.Vector3());return g.boundingSphere.radius*Math.max(s.x,s.y,s.z)}
function chanceOff(){for(const m of F.HL)m.parent&&m.parent.remove(m);F.HL=[];if(F.hl){F.hl.fm.dispose();F.hl.em.dispose();F.hl=null}}
function chanceTick(dt){const h=F.hl;if(!h)return;h.t+=dt;if(h.t>=h.dur){chanceOff();return}const C=CFG.chance,ph=.5-.5*Math.cos(h.t/C.per*6.2832),fade=Math.min(1,(h.dur-h.t)/.15);
 h.fm.opacity=C.em*(.35+.65*ph)*fade*h.k;h.em.opacity=(.55+.45*ph)*fade*h.k}
function zoomK(){const z=F.Z,c=CFG.zoom;if(!z)return 0;const t=z.t;if(t<c.in)return 1-Math.pow(1-t/c.in,2);if(t<c.in+c.hold)return 1;const u=(t-c.in-c.hold)/c.out;if(u>=1){F.Z=null;return 0}return 1-u*u*(3-2*u)}

/* ── 사격: 무기군별 연기·먼지·몸 반동 ── */
const V=(x,y,z)=>new T.Vector3(x,y,z),R01=()=>Math.random();
function heavyFire(R,mz){const p=mz.p,d=mz.d.clone();d.y*=.3;d.normalize();const up=V(0,1,0),sd=V(-d.z,0,d.x),base=R.mirror.position,K=1;
 // ② 포구 뒤 불빛 받은 연기 5덩이
 for(let i=0;i<5;i++)puff(p.clone().addScaledVector(d,.15+R01()*.4).addScaledVector(sd,(R01()-.5)*.3),d.clone().multiplyScalar(2+R01()*2).add(V(0,.4,0)),(.18+R01()*.1)*K,.55,{pal:2,grow:2,er0:.1,er1:.3,drag:5});
 // 제퇴기 양옆 분출 연기
 for(const s of[-1,1])for(let i=0;i<2;i++)puff(p.clone().addScaledVector(d,-.05),sd.clone().multiplyScalar(s*(4+R01()*3)).addScaledVector(d,.8).add(V(0,.5,0)),(.14+R01()*.08)*K,.7+R01()*.3,{grow:2.4,drag:6,er1:.45});
 // ③⑤ 포연 기둥: FX-SPEC(34덩이·길이 4.2)를 전투 화면에선 12덩이·길이 1.6으로. 포구 앞에서 위로 빠르게 흩어져 기체 실루엣을 가리지 않게(윤호: 연기가 로봇을 가리면 안 됨)
 for(let i=0;i<12;i++){const t=(i+R01()*.6)/12,rad=(.12+.22*t)*K,v=d.clone().multiplyScalar(1.6*t*6*.7).add(V(0,1.2+1.6*t,0)).addScaledVector(sd,(R01()-.5)*rad*3).add(V(0,(R01()-.3)*rad*2,0));
  puff(p.clone().addScaledVector(d,.3+1.6*t*.3),v,rad*(.55+R01()*.5),.45+t*.35+R01()*.15,{delay:t*.08,drag:5,rise:.6,er0:.16+.06*t,er1:.5,op:.9,grow:1.7,pal:t<.1?2:0})}
 // 포구에서 말려 오르는 잔연 10덩이(1.1 위로)
 for(let i=0;i<5;i++)puff(p.clone().addScaledVector(d,.2+R01()*.3),V((R01()-.5)*.3,1.6+R01()*.8,(R01()-.5)*.3),(.09+R01()*.06)*K,1.1,{delay:.2+i*.04,grow:2.6,drag:1.4,rise:.15,er0:.16,er1:.5});
 // 바닥 먼지: 포구 아래 앞쪽 부채꼴(225°) 12덩이(FX-SPEC 26), 무릎 아래 높이에서 0.9초 안에 사라짐 + 발밑 뒤로 밀린 14덩이
 const ey=R.ey||0,g0=V(p.x,ey,p.z).addScaledVector(d,1),a0=Math.atan2(d.z,d.x);
 for(let i=0;i<12;i++){const a=a0+(i/12-.5)*3.93,dir=V(Math.cos(a),0,Math.sin(a)),rr=.4+R01()*.8,s=.14*(.6+R01()*.7)*K;
  puff(g0.clone().addScaledVector(dir,rr).setY(ey+s*.5),dir.multiplyScalar(2.2+R01()*2.6),s,.55+R01()*.3,{pal:1,flat:.85,wide:1.25,drag:2.6,rise:.1,er0:.16,er1:.4,op:.8,grow:2.2,delay:.03+R01()*.05})}
 for(let i=0;i<8;i++){const a=R01()*6.28,dir=V(Math.cos(a),0,Math.sin(a)),s=.13*(.6+R01()*.7)*K;
  puff(V(base.x,ey+s*.5,base.z).addScaledVector(dir,.3+R01()*.5),dir.multiplyScalar(1.2+R01()).addScaledVector(d,-2.2),s,.5+R01()*.3,{pal:1,flat:.85,wide:1.25,drag:3,rise:.05,er0:.16,er1:.4,op:.8,delay:.05})}
 if(!ey)scorch(g0.clone().addScaledVector(d,.3),d,.9*K);
 // 몸 반동 시작(pose에서 씀)
 R.fk={t:0};kick(...CFG.shake.fire)}
function lightFire(R,mz,rot){const p=mz.p;R.fh=(R.fh||0)+.22;R.fLast=F.b.t;R.fMz={off:p.clone().sub(R.mirror.position),d:mz.d.clone()};
 // 총구 옅은 연기(세 발에 한 번), 연사 중에는 덩이가 이어져 꼬리가 됨
 if((R.fN=(R.fN||0)+1)%3===0)puff(p.clone().addScaledVector(mz.d,.15),mz.d.clone().multiplyScalar(1.4).add(V(0,.3,0)),.06+R01()*.04,.5,{op:.6,grow:2.2,drag:4,er0:.18,er1:.46});
 // 배출구 쪽 연기(회전식만): 탄피와 같이 옆으로
 if(rot&&R.fN%5===0){const sd=V(-mz.d.z,0,mz.d.x);puff(p.clone().addScaledVector(mz.d,-.6),sd.multiplyScalar(R01()<.5?1:-1).add(V(0,.4,0)),.05,.45,{op:.6,grow:2,drag:4})}
 // 과열(약 4초 넘게 연사): 총열 위로 달아오른 주황 김(FX-SPEC 2장 ④). 빛은 더하지 않음
 if(R.fh>4&&R.fN%4===0)puff(p.clone().addScaledVector(mz.d,-.25).add(V(0,.06,0)),V((R01()-.5)*.2,.9+R01()*.5,(R01()-.5)*.2),.04+R01()*.03,.6,{pal:2,op:.8,grow:2.4,drag:1.5,rise:.3,er0:.18,er1:.5})}

/* 맞음: 대구경 명중(관통·튕김)은 흔들림, 맞은 곳 옅은 회색 연기 */
function onHit(f){const e=f.e;if(e.res==='miss'||e.res==='dodge')return;const big=e.kind==='대구경'||e.kind==='미사일';
 if(e.kind==='대구경'&&e.res==='pen'||e.counter&&e.grade==='perfect')pullTo(f.to);   // 멀리 떨어져 있으면 맞는 순간 맞은 쪽으로 짧게 당겨 찍기
 if(e.counter&&e.grade==='perfect'&&F.b.t-(F.cfT??-9)>.3){F.cfT=F.b.t;const c=CFG.counter;if(!F.b.cine)F.b.stop=Math.max(F.b.stop||0,c.stop);kick(...c.shake);burstAt(f.to,false)}
 if(big&&(e.res==='pen'||e.res==='bounce'||e.res==='block'))kick(...CFG.shake.hit);if(e.kind==='대구경'&&e.res==='pen'&&e.dmg>=15)snd('hitstop.heavy',{pan:pan(f.tw),vol:.8});   // 대구경 직격의 묵직한 쿵(음향 PR 95)
 if(big&&e.res==='pen'){const p=f.to,d=f.to.clone().sub(f.from).normalize();for(let i=0;i<3;i++)puff(p.clone(),d.clone().multiplyScalar(-1.5-R01()).add(V((R01()-.5),1.4+R01(),(R01()-.5))),.1+R01()*.06,.7,{pal:3,op:.7,grow:2.4,drag:3,rise:.4,er0:.14,er1:.44})}}

/* 부위 파괴·약점: 히트스톱 + 줌인 + 파편·연기 분출 */
function burstAt(p,big){for(let i=0;i<(big?22:12);i++){const a=R01()*6.28,u=R01();shard(p,V(Math.cos(a)*(2+u*4),2.5+R01()*4.5,Math.sin(a)*(2+u*4)),.05+R01()*(big?.1:.06))}
 for(let i=0;i<(big?7:4);i++){const a=R01()*6.28;puff(p.clone(),V(Math.cos(a)*(1.5+R01()*2),1.4+R01()*1.6,Math.sin(a)*(1.5+R01()*2)),.12+R01()*.08,.7+R01()*.3,{pal:i<2?2:3,op:.75,grow:2.6,drag:3.5,rise:.45,er0:.12,er1:.44})}}
/* PERFECT 반격 탄: 포구에서 불빛 받은 연기 고리가 한 번 더 퍼짐(번쩍임은 더하지 않음) */
function perfShot(mz){const p=mz.p,d=mz.d.clone().normalize(),sd=V(-d.z,0,d.x);for(let i=0;i<8;i++){const a=i/8*6.2832,v=sd.clone().multiplyScalar(Math.cos(a)*3).add(V(0,Math.sin(a)*3,0)).addScaledVector(d,1.2);
 puff(p.clone().addScaledVector(d,.2),v,.1+R01()*.05,.4,{pal:2,grow:2.2,drag:6,er0:.12,er1:.4,op:.85})}kick(...CFG.shake.fire)}
function hitPoint(w,part){const R=F.b.R[w];if(!R)return null;const y={legs:.8,head:2.9,body:2.1}[part]??1.9;return R.mirror.position.clone().add(V(0,y*(R.hk||1),0))}

/* ── 회전식 다총열 소리(sound-map에 키가 있을 때만): 회전 시작 → 반복 → 멈춤, 오래 쏘면 과열, 멈추면 식음 ── */
function rotary(R){if(!R||!R.spec)return false;if(R.fRot!=null)return R.fRot;const eq=(R.spec.equip||[])[0]||{},nm=String(eq.key||'')+' '+String((R.spec.parts||{}).weapon||'');return R.fRot=/다총열|기관포|미니건|minigun/i.test(nm)}
function sndOK(k){const S=window.SND;return!!(S&&S.map&&S.map.events&&S.map.events[k])}
function snd(k,o){if(window.SND&&sndOK(k))SND.play(k,o)}
function rotTick(w,R){const S=window.SND,b=F.b,on=R.fLast!=null&&b.t-R.fLast<.35&&!b.S.over&&!R.dead3;const st=F.rot[w]||(F.rot[w]={on:false,heatT:0,hot:false});
 if(on&&!st.on){st.on=true;snd('rot.spinUp',{pan:pan(w)})}
 if(S&&S.loop&&sndOK('rot.fire.loop'))S.loop('feelRot'+w,'rot.fire.loop',on,{pan:pan(w)});
 if(S&&S.loop&&sndOK('casing.rotary.loop'))S.loop('feelCas'+w,'casing.rotary.loop',on,{pan:pan(w)});
 if(!on&&st.on){st.on=false;snd('rot.spinDown',{pan:pan(w)});snd('casing.rotary.end',{pan:pan(w),vol:.7});if(st.hot)snd('rot.cool',{pan:pan(w)});st.hot=false}}
function pan(w){const R=F.b.R[w];if(!R)return 0;const x=R.mirror.position.x/10;if(!isFinite(x)){if(!F.panWarn){F.panWarn=1;console.warn('기체 자리가 숫자가 아님',w)}return 0}return Math.max(-1,Math.min(1,x))}

/* 식으며 나는 연기(소구경 연사가 길었으면): 총구에서 가는 연기가 구불구불 올라감 */
function coolTick(R,dt){if(R.fLast==null)return;const idle=F.b.t-R.fLast;if(idle<.35){if(R.fh>6&&!R.fHotSaid){R.fHotSaid=1;for(const w of['A','B'])if(F.b.R[w]===R&&F.rot[w])F.rot[w].hot=true;snd('rot.overheat',{vol:.8})}return}
 if(R.fh>0){R.fCool=Math.min(2.2,R.fh*.35);R.fh=0;R.fHotSaid=0}
 if(R.fCool>0&&R.fMz&&!R.dead3){R.fCool-=dt;if(Math.random()<dt*14){const p=R.mirror.position.clone().add(R.fMz.off);puff(p.add(V((R01()-.5)*.08,0,(R01()-.5)*.08)),V((R01()-.5)*.25,.7+R01()*.4,(R01()-.5)*.25),.035+R01()*.03,1.1,{grow:2.6,drag:.8,rise:.2,op:.75,er0:.2,er1:.5})}}}

/* 기체 윤곽 빛: 기체 재질에만 시선과 면이 비스듬할수록 밝아지는 흰 테두리를 더함(조명을 늘리지 않으므로 건물은 그대로) */
const RIMU={rimC:{value:new T.Color(CFG.rim.col).multiplyScalar(CFG.rim.k)},rimP:{value:CFG.rim.pow}};
function rimMat(m){if(!m||m.userData.fRim||!(m.isMeshToonMaterial||m.isMeshStandardMaterial||m.isMeshLambertMaterial))return;m.userData.fRim=1;const prev=m.onBeforeCompile;
 m.onBeforeCompile=(sh,r)=>{prev&&prev.call(m,sh,r);sh.uniforms.rimC=RIMU.rimC;sh.uniforms.rimP=RIMU.rimP;
  sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec3 rimC;uniform float rimP;\nvoid main() {').replace('#include <dithering_fragment>','{float rf=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);gl_FragColor.rgb+=rimC*pow(rf,rimP)*(.55+.45*clamp(normal.y+.3,0.,1.));}\n#include <dithering_fragment>')};
 const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>(k?k.call(m):'')+'|rim';m.needsUpdate=true}
function rimOn(R){R.fRim=1;R.mirror.traverse(o=>{if(!o.isMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(rimMat)})}

/* ═════ 공개 함수 ═════ */
window.FEEL3={CFG,rimMat,   // rimMat: 다른 효과가 기체 재질을 고치기 전에 부름(순서가 섞이면 같은 셰이더를 이름만 달리 또 만듦)
 warm(R){if(CFG.rim.on!==false&&!R.fRim)rimOn(R)},
 /* 발사(muzzleFx 맨 앞에서): 연기·먼지·반동 */
 shot(R,e,mz){const b=window.__B3?window.__B3():null;if(!ready(b))return;if(e.counter&&e.grade==='perfect')perfShot(mz);if(e.kind==='대구경'){heavyFire(R,mz);snd('recoil.대구경',{pan:pan(e.who),delay:.35})}else if(e.kind==='소구경')lightFire(R,mz,rotary(R))},
 /* 회전식이고 반복 소리가 있으면 한 발씩 나는 소리를 끔 */
 quietShot(R,e){return e.kind==='소구경'&&rotary(R)&&sndOK('rot.fire.loop')},
 hit(f){if(F)onHit(f);window.LIVE3&&LIVE3.hit(f);window.AMMO3&&AMMO3.arrive(f);window.BLAST3&&BLAST3.landed(f)},   // 반경 폭발(ammo-fx.js)과 예광탄 잔광(blast-fx.js)도 닿는 순간을 여기서 받음
 /* 매 프레임(events3 다음): 이벤트 훑기, 히트스톱, 덩이 움직임 */
 tick(b,dt){if(!ready(b))return;{const now=performance.now(),ms=F.lastNow?now-F.lastNow:16;F.lastNow=now;F.ms=(F.ms??16)*.8+ms*.2;F.slowK=F.ms>150?.1:F.ms>70?.3:F.ms>45?.6:1}   // 한 화면이 0.07초 넘게 걸리면 덩이 수를 더 줄임
 if(F.S!==b.S){F.S=b.S;F.ev=0}const S=b.S;
  for(;F.ev<S.events.length;F.ev++){const e=S.events[F.ev];
   if(e.type==='forecast'&&e.who==='A'&&e.part){chanceOn(e.foe,e.part,Math.max(.3,e.act-S.time)+.1,.5);continue}   // 예고와 함께 노릴 부위가 옅게 반짝임. 완벽 반격이면 진하게 바뀜
   if(e.type==='patEnd'&&e.who==='B'&&F.hl&&F.hl.k<1)chanceOff();
   if(e.type==='weakChance'){chanceOn(e.who,e.part,e.dur||1.5);snd('weak.chance',{pan:pan(e.who)});continue}
   if(e.type==='weak'&&e.chance){if(F.hl)F.hl.dur=Math.min(F.hl.dur,F.hl.t+.6);snd('weak.hit',{pan:pan(e.who)});kick(...CFG.shake.brk);if(e.who==='B'&&window.RING3)RING3.say('약점 명중','피해 1.5배, 상대 자세 무너짐')}
   if(e.type==='weak'||e.type==='broken'){const big=e.type==='broken';if(!b.cine){b.stop=Math.max(b.stop||0,CFG.hitstop);snd('hitstop.heavy',{pan:pan(e.who)})}const p=hitPoint(e.who,e.part);if(p){if(!b.cine){zoomTo(p);pullTo(p);if(F.Pl)F.Z=null}burstAt(p,big)}kick(...(big?CFG.shake.brk:CFG.shake.hit))}
   else if(e.type==='backblast'){snd('backblast',{pan:pan(e.who)})}
   else if(e.type==='tell'||e.type==='forecast'||e.type==='stagger'){snd(e.type,{pan:pan(e.who)})}
   else if(e.type==='counter'){const pf=e.grade==='perfect';snd(e.who!=='A'?'counter':pf?'counter.perfect':'counter.good',{pan:pan(e.who)});if(!b.cine){snd('hitstop.heavy',{pan:pan(e.who),vol:pf?1:.7});if(pf){b.stop=Math.max(b.stop||0,.05);kick(...CFG.shake.hit)}}}}   // PERFECT: 0.05초 멈춤 + 흔들림, 반격 탄은 shot()에서 화염을 키움
  if(!F.rhT||b.t-F.rhT>1){F.rhT=b.t;const hs=['A','B'].map(w=>b.R[w]&&!b.R[w].dead3?new T.Box3().setFromObject(b.R[w].root).getSize(V(0,0,0)).y:0).filter(h=>h>.5&&h<12);if(hs.length)F.rh=Math.max(...hs);for(const w of['A','B'])if(b.R[w])rimOn(b.R[w])}   // 파손으로 다시 합친 재질도 1초 안에 윤곽 빛을 받게
  const fdt=dt*(b.slow||1);for(const w of['A','B']){const R=b.R[w];if(!R)continue;coolTick(R,fdt);if(rotary(R))rotTick(w,R)}
  window.MOVE3&&MOVE3.tick(b,fdt*(window.AIM3?AIM3.time(1):1));tickPuffs(fdt);tickShards(fdt);tickScorch(fdt);chanceTick(fdt);F.K=F.K.filter(k=>(k.t+=dt)<k.dur);if(F.Z)F.Z.t+=dt;if(F.Pl)F.Pl.t+=dt;if(F.hl&&b.S.over)chanceOff()},
 /* pose3 다음: 대구경 몸 반동(허리 내려앉음·뒤로 젖혀짐) */
 pose(R,dt){window.MOVE3&&MOVE3.pose(R,dt);const k=R.fk;if(!k)return;k.t+=dt;const c=CFG.recoil,t=k.t;let e;
  if(t<.05)e=.25*t/.05;else if(t<c.back)e=.25+.75*(t-.05)/(c.back-.05);else{const u=(t-c.back)/c.ret;if(u>=1){R.fk=null;return}e=1-u*u*(3-2*u)}
  R.bd.g.position.y-=c.sink*e;R.bd.g.rotation.x-=c.lean*e},
 /* PC 추적 카메라 숫자(stdCam3에서 씀): 두 기체 x 거리·화면 비율 → 반폭(화면 가로의 절반이 3D 몇 칸인지) */
 follow(dx,full,asp){const c=CFG.cam,close=((F&&F.rh)||c.robotH)/c.frac*(asp||1.78)/2,hw=Math.min(full,Math.max(close,dx/2+c.margin));if(F)F.far=dx>hw*CFG.pull.far;return hw},
 /* camera3 끝: 줌인과 미세 흔들림(위치만 옮겨 방향은 그대로) */
 cam(c,b,dt,cine,look){if(!F||F.b!==b)return;const z=cine?0:zoomK();
  if(z>0&&look){const Z=CFG.zoom,tp=F.Z.p;const L=look.clone().lerp(tp,Z.look*z);c.position.lerp(tp,Z.dolly*z);c.lookAt(L)}
  const pz=cine?0:pullK();if(pz>0&&look&&!(z>0)){const P=CFG.pull,tp=F.Pl.p,p0=c.position.clone(),go=k=>{c.position.copy(p0).lerp(tp,P.dolly*k);c.lookAt(look.clone().lerp(tp,P.look*k))};go(pz);
   // 넓은 전장(2탄): 당기다가 반대쪽 기체(와 그 위의 약점 원)가 화면 밖으로 나가면, 나가지 않는 만큼만 당김
   if(window.S2){const R=['A','B'].map(w=>b.R[w].mirror.position),ok=()=>{c.updateMatrixWorld();return R.every(q=>Math.abs(V(q.x,q.y+1.5,q.z).project(c).x)<P.keep)};if(!ok()){let lo=0,hi=pz;for(let i=0;i<7;i++){const m=(lo+hi)/2;go(m);if(ok())lo=m;else hi=m}go(lo)}}}
  let ox=0,oy=0;for(const k of F.K){const d=Math.pow(1-k.t/k.dur,2)*k.amp;k.s=-k.s;ox+=k.s*d*.6;oy+=(k.s>0?1:-.7)*d}
  if(ox||oy){c.position.x+=ox;c.position.y+=oy}},
 /* 전투 빠르기: 체험판만, 예고 원이 떠 있으면 원래 빠르기 */
 tempo(b){return b.S&&b.S.quick&&!(window.RING3&&RING3.state())?CFG.tempo:1},
 /* 궁극기 적중(ultBoom3): 파편 두 번 */
 ult(p){if(!F)return;burstAt(p,true);burstAt(p.clone().add(V(0,.5,0)),false);kick(...CFG.shake.brk)},
 /* 관통 때 뜯겨 나가는 장갑 조각(blast-fx.js) */
 shards(p,d,n){if(F)for(let i=0;i<n;i++){const s=3+R01()*6;shard(p,V(d.x*s+(R01()-.5)*4,2+R01()*4.5,d.z*s+(R01()-.5)*3),.07+R01()*.13)}},
 /* 윤곽 빛 세기: 비 오는 밤 도시에서는 기체 색이 하얗게 뜨지 않게 낮춤 */
 rim(k,col){RIMU.rimC.value.set(col??CFG.rim.col).multiplyScalar(k)},   // col: 날씨가 정한 윤곽 빛깔(노을의 역광)
 /* 다른 연출 파일(move-fx.js)에서 쓰는 연기 덩이·흔들림·줌 */
 zoom(p){if(F&&p)zoomTo(p)},
 puff(...a){if(F)puff(...a)},kick(...a){if(F)kick(...a)},
 /* 시험용 */
 stats(){return F?{puffs:F.P.length,shards:F.D.length,kicks:F.K.length,zoom:!!F.Z,pull:!!F.Pl,far:!!F.far,chance:F.HL.length}:null}};
})();
