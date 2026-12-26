/* 하체별 움직임 연출 — 개발 2팀, 2026-12-22 (윤호 지시문 22:48 "하체 3종 기동 차별화")
   전투 계산(battle-sim.js)이 정한 위치 위에 자세와 불꽃만 얹는다. 승패 계산은 건드리지 않는다.
   feel3.js의 FEEL3.pose(자세 다음)와 FEEL3.tick(매 화면)이 부른다.
   읽는 값(기체 상태): boost{k:'dash'|'hop',t,dur,dx,dy,h} · drag(이족 다리 완파로 끄는 중) · vx,vy · moving · hp.legs
   ① 이족: 부스터 대시·짧은 도약 — 시안 심지+주황 노즐 불꽃, 지나간 자리 빛줄기, 웅크림·착지 스파크와 먼지
   ② 이족 다리 완파 — 주저앉아 남은 다리로 밀며 끌고 감, 바닥 긁는 불꽃
   ③ 캐터필러 — 가속·제동에 차체가 앞뒤로 출렁이고, 달리며 쏘면 차체가 받아 냄, 궤도 뒤 흙먼지
   ④ 4족 — 옆걸음 때 몸을 낮추고 가는 쪽으로 기울임 */
import {SPARK_VS,SPARK_FS} from './spark-kit.js';
(function(){
const T=window.THREE;if(!T)return;
const CFG={
 dash:{lean:.42,sink:.16,len:1.15,streak:70},          // 기울기(라디안), 내려앉음, 불꽃 길이, 초당 빛줄기 수
 far:{from:13,max:1.7},                                // 넓은 전장: 카메라가 이보다 멀면 불꽃·빛줄기를 그만큼 키움(최대 배율)
 hop:{lean:.16,tuck:.55,len:1.35},                     // 도약: 다리 접는 양, 불꽃 길이
 land:{sink:.34,t:.42,sparks:34,shake:[.1,.1]},        // 착지: 주저앉는 깊이·시간, 스파크 수, 흔들림
 nozzle:{len:.95,aim:1,r:.18,grit:60,dust:18},          // 이족 골반·종아리 추진기(PR 324 노드): 가는 쪽 반대로 향한 노즐일수록 길게, 발밑 자갈·먼지(초당)
 pod:{len:1.7,r:1.35,fwd:.32,back:.5},            // 등 부스터: 불꽃 길이·굵기 배율, 분사통이 숙이는 각(몸이 앞으로 기우는 만큼 되돌려 불꽃이 뒤로 곧게, 뒤로 뺄 때는 더 아래로)
 drag:{sink:.42,lean:.32,per:1.15,push:.1,stump:.62,foot:.14,sparks:26},   // 다리 끌기: 한 번 미는 주기(초)
 track:{k:70,c:9,acc:.02,fire:1.5,max:.13},            // 차체 출렁임: 용수철·감쇠·가속 반응·포 반동
 quad:{lean:.13,sink:.1},
 max:460,                                              // 빛줄기·스파크 상한
 /* 속도감·타격감(윤호 2026-12-24 "근접은 너무 느리게 걸어가", "회피 기동도 넣자", "속도감이랑 타격감 개선") */
 burst:{t:.16,len:1.9,sparks:26,ring:12},              // 출발: 이 시간 동안 불꽃을 이만큼 길게, 뒤로 튀는 불꽃 수, 발밑 먼지 고리
 trail:{life:.3,w:.085,a:.75,h:[.7,1.5,2.35]},           // 지나간 자리의 빛 띠(높이 3줄, 길게 겹쳐 이어진 줄로 보임)
 skid:{t:.34,lean:.26,sink:.14},                       // 멈출 때: 앞으로 쏠린 관성으로 뒤로 버티며 미끄러짐
 legs:{이족:{lean:1,burst:1,skid:1},'4족':{lean:.7,sink:.16,burst:.9,skid:1},캐터필러:{lean:.4,sink:.05,burst:1.25,skid:.55}},
 near:{gap:.55,n:7,cool:1.6},                          // 빗나간 탄: 기체 옆을 스치는 빛 꼬리
 smash:{stop:.11,shake:[.2,.2],push:.55,sparks:44,ring:16,shards:12,cool:1.6}};  // 근접 직격
const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),UP=V(0,1,0);
const CY=[.08,.62,1.15],OR=[1.35,.55,.14],WH=[1.3,1.1,.75],ROCK=[.78,.66,.5];
const SC=.41;   // 경기장 1m = 3D .41칸(assembly-3d.html SC3)
let F=null;

function setup(b,L){
 const fg=new T.ConeGeometry(1,1,12,4,true);fg.translate(0,-.5,0);fg.rotateX(Math.PI);        // 밑면(노즐)이 원점, 끝이 +y
 const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'attribute vec4 iC;varying vec4 vC;varying float vH;void main(){vC=iC;vH=position.y;gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec4 vC;varying float vH;void main(){float h=clamp(vH,0.,1.);gl_FragColor=vec4(vC.rgb*(1.-h*.35),vC.a*pow(1.-h,1.4));}'});
 const inst=(g,m,n,at)=>{const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;o.layers.set(L);o.renderOrder=5;o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const a=new T.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute('iC',a);b.scene.add(o);o.userData.a=a;return o};
 const uH={value:900},lg=new T.PlaneGeometry(1,1),lm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{uH},
  vertexShader:`uniform float uH;attribute vec4 iC;varying vec4 vC;${SPARK_VS}void main(){vC=iC;mat4 m=viewMatrix*modelMatrix*instanceMatrix;vec3 c=m[3].xyz,d=m[1].xyz*.5;gl_Position=projectionMatrix*vec4(ribbon(c+d,c-d,position.xy,length(m[0].xyz)*.42,-2.*c.z/(projectionMatrix[1][1]*uH)),1.);}`,
  fragmentShader:`varying vec4 vC;varying vec2 sQ;varying float sL,sF;${SPARK_FS}void main(){float a=vC.a;gl_FragColor=lit(spk(sQ,sL,(vC.rgb*mix(vec3(1.,.45,.3),vec3(1.),a)+vec3(.45)*a*a)*a,vC.rgb*a)*sF);}`});   // 불똥·빛줄기: 네모 막대 대신 끝이 가는 빛줄기(spark-kit.js)
 F={b,fl:inst(fg,fm,32),ln:inst(lg,lm,CFG.max),uH,nf:0,L:[],M:new T.Matrix4(),q:new T.Quaternion(),s:V(1,1,1)}
 F.ln.onBeforeRender=r=>{const t=r.getRenderTarget();uH.value=t?t.height:r.domElement.height;lm.uniformsNeedUpdate=true}}
const ready=b=>{if(!b||!b.scene||!b.S)return false;if(!F||F.b!==b)setup(b,window.FEEL3&&FEEL3.L3||5);return true};

function put(o,n,p,dir,sx,sy,col,a){F.q.setFromUnitVectors(UP,dir);F.s.set(sx,sy,sx);F.M.compose(p,F.q,F.s);o.setMatrixAt(n,F.M);const A=o.userData.a.array;A[n*4]=col[0];A[n*4+1]=col[1];A[n*4+2]=col[2];A[n*4+3]=a}
const up=(o,k)=>{o.count=k;o.instanceMatrix.needsUpdate=true;o.userData.a.needsUpdate=true};
/* 노즐 불꽃 하나 = 주황 겉불꽃 + 시안 심지. 기체마다 8칸을 매 화면 새로 채움 */
/* 등에 추진기가 달린 바디(thruster_L·R 노드, 콘도르)는 그 자리에서 불꽃이 나옴. 없는 바디는 등 가운데 */
function thruster(R,q){if(R.thrOf!==R.bd.g){R.thrOf=R.bd.g;R.thr=['L','R'].map(k=>R.bd.g.getObjectByName('thrust_back_'+k)||R.bd.g.getObjectByName('thruster_'+k)||null)}return R.thr[q<0?0:1]}
/* 등 부스터(R.boostG, std.json '등 부스터'): 대시하는 동안 두 분사통이 가는 쪽 반대로 꺾이고, 끝나면 제자리로. 모델 좌표는 앞이 +x라 꺾는 축은 z */
function pods(R,d,dt){const G=R.boostG;if(!G)return;if(R.podOf!==G){R.podOf=G;R.pod=['L','R'].map(k=>G.getObjectByName('boost_pod_'+k)).filter(Boolean).map(o=>({o,z0:o.rotation.z,a:0}))}
 for(const p of R.pod){let w=0;if(d){const e=V(d.x,0,d.z).transformDirection(F.M.copy(p.o.parent.matrixWorld).invert());w=e.x<-.3?CFG.pod.back:CFG.pod.fwd}p.a+=(w-p.a)*Math.min(1,dt*(d?18:5));p.o.rotation.z=p.z0+p.a}}
function flame(p,dir,len,r){const k=rnd(.82,1.15);put(F.fl,F.nf++,p,dir,r,len*k,OR,.7);put(F.fl,F.nf++,p,dir,r*.72,len*.6*k,CY,1)}
function line(p,v,o){if(F.L.length>=CFG.max)F.L.shift();F.L.push({p:p.clone(),v,t:0,life:o.life,w:o.w,len:o.len,g:o.g||0,col:o.col,a:o.a||1,dir:o.dir||null})}
const puff=(...a)=>window.FEEL3&&FEEL3.puff&&FEEL3.puff(...a);
const snd=(k,o)=>{const S=window.SND;if(S&&S.map&&S.map.events&&S.map.events[k])S.play(k,o)};
const pan=R=>Math.max(-1,Math.min(1,R.mirror.position.x/10));

function landFx(R,m,d){const p=R.mirror.position,L=CFG.land;m.land=0;
 for(let i=0;i<L.sparks;i++){const a=rnd(0,6.28),s=rnd(3,8);line(V(p.x+Math.cos(a)*.35,.08,p.z+Math.sin(a)*.35),V(Math.cos(a)*s+d.x*2,rnd(.8,4),Math.sin(a)*s+d.z*2),{life:rnd(.22,.5),w:.028,len:.07,g:14,col:i%4?OR:WH})}
 for(let i=0;i<12;i++){const a=i/12*6.28,v=V(Math.cos(a),0,Math.sin(a));puff(p.clone().setY(.12).addScaledVector(v,.5),v.multiplyScalar(rnd(2.4,3.8)),rnd(.12,.2),rnd(.5,.8),{pal:1,flat:.7,wide:1.3,drag:3.2,rise:.1,er0:.16,er1:.42,op:.75,grow:2.2})}
 if(window.FEEL3&&FEEL3.kick)FEEL3.kick(...L.shake);snd('land',{pan:pan(R),vol:.7})}

/* 모든 하체 공통: 출발 터짐, 지나간 자리 빛 띠, 멈출 때 미끄러짐. 이족의 자세는 biped()가 따로 */
/* 이족 하체의 노즐 6개: 뿜는 방향은 파일 좌표(앞, 위, -옆). L은 옆 부호가 반대 */
const NOZ=[['hip_L',-.70,-.55,.45],['hip_R',-.70,-.55,-.45],['calf_L',-.81,-.50,.30],['calf_R',-.81,-.50,-.30],['calf2_L',-.24,-.52,.82],['calf2_R',-.24,-.52,-.82]];
function nozzles(R){if(!R.nz||R.nzOf!==R.legJ){R.nzOf=R.legJ;R.nz=NOZ.map(n=>{const o=R.root.getObjectByName('thrust_'+n[0]);return o&&{o,v:V(n[1],n[2],n[3]).normalize()}}).filter(Boolean)}return R.nz}
function jets(R,d,z,bl){const C=CFG.nozzle,nz=nozzles(R);for(const n of nz){const e=n.v.clone().transformDirection(n.o.matrixWorld),a=Math.max(0,-(e.x*d.x+e.z*d.z)),p=n.o.getWorldPosition(V(0,0,0));
  e.addScaledVector(d,-.5).normalize();flame(p,e,C.len*(.45+C.aim*a)*z*bl,C.r*(.7+.6*a)*z)}
 return nz.length>0}
/* 옆으로 튀어 나갈 때 발밑에서 터지는 자갈과 먼지 */
function grit(R,d,dt){const p=R.mirror.position,C=CFG.nozzle,y=(R.ey||0)+.08;if(dt<=0)return;
 for(let i=Math.floor(C.grit*dt+Math.random());i>0;i--)line(V(p.x+rnd(-.6,.6),y,p.z+rnd(-.6,.6)),V(-d.x*rnd(2,7)+rnd(-2,2),rnd(1.5,5),-d.z*rnd(2,7)+rnd(-2,2)),{life:rnd(.25,.5),w:.085,len:.018,g:17,col:ROCK,a:1});
 if(Math.random()<C.dust*dt)puff(V(p.x-d.x*.6,y+.06,p.z-d.z*.6),V(-d.x*rnd(2,4),rnd(.3,1),-d.z*rnd(2,4)),rnd(.14,.24),rnd(.4,.65),{pal:1,flat:.6,wide:1.35,drag:3,er0:.18,er1:.45,op:.65,grow:2.3})}
const style=R=>CFG.legs[R.spec.legs]||CFG.legs.이족;
function burst(R,d){const p=R.mirror.position,C=CFG.burst,k=style(R).burst,sd=V(-d.z,0,d.x);
 for(let i=0;i<C.sparks*k;i++)line(V(p.x-d.x*.5,rnd(.1,.9),p.z-d.z*.5),V(-d.x*rnd(5,14)+sd.x*rnd(-3,3),rnd(.3,3.4),-d.z*rnd(5,14)+sd.z*rnd(-3,3)),{life:rnd(.16,.38),w:.03,len:.085,g:13,col:i%3?OR:WH});
 for(let i=0;i<C.ring;i++){const a=i/C.ring*6.28,v=V(Math.cos(a),0,Math.sin(a));puff(p.clone().setY(.1).addScaledVector(v,.6*k),v.multiplyScalar(rnd(3.5,5)*k),rnd(.1,.17)*k,rnd(.35,.55),{pal:1,flat:.5,wide:1.45,drag:4,rise:.05,er0:.18,er1:.45,op:.7,grow:2.2})}
 window.FEEL3&&FEEL3.kick&&FEEL3.kick(.1,.07*k);window.CAM2&&CAM2.punch&&CAM2.punch()}
function trail(R,m,d){const p=R.mirror.position,C=CFG.trail,q=m.tp;
 if(q){const dx=p.x-q.x,dz=p.z-q.z,L=Math.hypot(dx,dz);if(L>.04&&L<3){const dir=V(dx/L,0,dz/L),hk=R.hk||1;for(const h of C.h)line(V(p.x-d.x*.45,p.y+h*hk,p.z-d.z*.45),V(0,0,0),{life:C.life,w:C.w*(h>2?.45:1),len:Math.max(.6,L*3),dir,col:h>.8?CY:OR,a:C.a})}}
 m.tp={x:p.x,z:p.z}}
function skid(R,m,dt,lean){const C=CFG.skid,k=style(R).skid;m.sk=Math.max(0,Math.min(1,m.sk+(dt>0?dt:0)/C.t));const e=Math.sin(Math.PI*Math.sqrt(m.sk)),d=m.sd,p=R.mirror.position,s=V(-d.z,0,d.x);
 lean.addScaledVector(d,-C.lean*k*e);p.addScaledVector(d,.22*k*e);if(!R.gait||R.glide)p.y-=C.sink*k*e*.5;else R.crouch=(R.crouch||0)+C.sink*k*e;
 if(dt>0&&m.sk<.7){for(const q of[-1,1]){if(Math.random()<dt*46)line(V(p.x+s.x*.35*q+d.x*.3,.06,p.z+s.z*.35*q+d.z*.3),V(d.x*rnd(2,6)+s.x*q*rnd(0,2),rnd(.5,2.6),d.z*rnd(2,6)+s.z*q*rnd(0,2)),{life:rnd(.14,.32),w:.026,len:.07,g:14,col:OR});
   if(Math.random()<dt*16)puff(V(p.x+s.x*.4*q+d.x*.5,.12,p.z+s.z*.4*q+d.z*.5),V(d.x*rnd(1,3),rnd(.3,.8),d.z*rnd(1,3)),rnd(.11,.18),rnd(.45,.7),{pal:1,flat:.65,wide:1.3,drag:2.8,er0:.18,er1:.45,op:.65,grow:2.2})}}}
/* 부스터를 켠 동안과 끝난 직후 */
function rush(R,B,m,dt,lean){const o=R.plant>.3&&B.boost&&B.boost.k==='dash'?null:B.boost;/* 양손 무기를 휘두르는 동안(R.plant)은 물러나는 대시를 그리지 않음 */if(!m.sd)m.sd=V(1,0,0);
 if(o&&o.k==='dash'){const d=m.sd.set(o.dx||0,0,o.dy||0);if(d.lengthSq()<.01)d.set(Math.cos(B.hL),0,Math.sin(B.hL));d.normalize();
  if(!m.ro||o.t<m.rt-1e-3){m.bt=0;m.tp=null;burst(R,d)}m.ro=1;m.rt=o.t;m.bt+=dt;m.sk=1;trail(R,m,d);
  if(R.spec.legs!=='이족'){const S=style(R);lean.addScaledVector(d,CFG.dash.lean*S.lean);if(R.spec.legs==='4족')R.bd.g.position.y-=S.sink;else R.mirror.position.y+=Math.sin(F.b.t*31)*.015;m.fire={d,hop:false}}}
 else if(m.ro){m.ro=0;m.tp=null;m.sk=0;snd('land',{pan:pan(R),vol:.45})}
 if(!o&&m.sk<1)skid(R,m,dt,lean)}

function biped(R,B,m,dt,lean){const J=R.legJ,g=R.mirror.position,o=R.plant>.3&&B.boost&&B.boost.k==='dash'?null:B.boost;
 const G=R.glide?null:R.gait,lk=G&&!o?G.state.free:1;R.crouch=0;   // 발을 땅에 디디는 하체(biped-gait.js): 대시가 끝나면 다리 자세는 바로 걸음에 맡기고, 주저앉기는 무릎을 굽혀서
 const leg=(hip,knee,ank,sp=0)=>{hip*=lk;knee*=lk;ank*=lk;sp*=lk;if(J)for(const s of['L','R']){J['hip_'+s].o.rotation.z+=hip+(s==='L'?sp:-sp);if(J['knee_'+s])J['knee_'+s].o.rotation.z+=knee;if(J['ankle_'+s])J['ankle_'+s].o.rotation.z+=ank}};
 const on=o?1:0;m.bo+=(on-m.bo)*Math.min(1,dt*(on?16:7));
 if(o){const hop=o.k==='hop',d=m.d.set(o.dx||0,0,o.dy||0);if(d.lengthSq()<.01)d.set(Math.cos(B.hL),0,Math.sin(B.hL));d.normalize();
  if(!m.o||m.o.k!==o.k||o.t<m.o.t){snd('push',{pan:pan(R),vol:.8});   // 불붙는 순간: 발밑 먼지를 뒤로
   for(let i=0;i<9;i++)puff(g.clone().setY(.15).addScaledVector(d,-.3),V(-d.x*rnd(2,5)+rnd(-1,1),rnd(.2,1),-d.z*rnd(2,5)+rnd(-1,1)),rnd(.12,.2),rnd(.45,.75),{pal:1,flat:.8,wide:1.2,drag:3,er0:.16,er1:.42,op:.75,grow:2.2})}
  m.o={k:o.k,t:o.t};m.h=(o.h||0)*SC}
 else if(m.o){if(m.o.k==='hop')landFx(R,m,m.d);m.o=null;m.h=0}
 const k=m.bo,hop=m.o?m.o.k==='hop':m.hop;m.hop=hop;
 g.y+=m.h;if(m.h>0)R.shadow.scale.multiplyScalar(Math.max(.45,1-m.h/6));
 if(k>.01){const C=hop?CFG.hop:CFG.dash;lean.addScaledVector(m.d,C.lean*k);if(!hop){if(G&&!o)R.crouch+=CFG.dash.sink*k;else g.y-=CFG.dash.sink*k}leg(hop?CFG.hop.tuck*k:.3*k,hop?-1.1*CFG.hop.tuck*k:-.45*k,.2*k,hop?.12*k:.38*k)}
 if(m.land<1){m.land=Math.min(1,m.land+dt/CFG.land.t);const e=Math.sin(Math.PI*Math.sqrt(m.land));if(G)R.crouch+=CFG.land.sink*e*.6;else g.y-=CFG.land.sink*e*.6;R.bd.g.position.y-=CFG.land.sink*e*.4;R.bd.g.rotation.x+=.16*e}
 m.fire=o?{d:m.d,hop}:null}

/* 다리 완파: 몸을 낮추고 남은 다리로 한 번씩 밀어 끌고 감 */
function drag(R,B,m,dt,lean){const C=CFG.drag,g=R.mirror.position,v=Math.hypot(B.vx||0,B.vy||0),go=B.moving&&!B.dead&&!F.b.S.over;
 m.dg=Math.min(1,m.dg+dt*2.5);const f=(m.ph=(m.ph+(go?dt/C.per:0))%1),e=f<.35?Math.sin(f/.35*Math.PI/2):Math.cos((f-.35)/.65*Math.PI/2);   // 0~.35 밀기, 나머지 끌려가며 늘어짐
 const d=v>.05?V(B.vx/v,0,B.vy/v):V(Math.cos(B.hL),0,Math.sin(B.hL)),sd=Math.cos(B.hT)<0?-1:1;
 if(!R.legJ)g.y-=(C.sink-(go?.1*e:0))*m.dg;m.go=go;lean.addScaledVector(d,(C.lean+(go?.1*e:0))*m.dg);R.mirror.rotation.y=sd*.12*m.dg;   // 부러진 쪽으로 틀어짐
 if(go){g.addScaledVector(d,C.push*(e-.5));lean.x-=d.z*.09*e;lean.z+=d.x*.09*e;   // 밀 때마다 옆으로 기우뚱(허리 rotation.z는 매 화면 0으로 돌아오지 않아 더하면 쌓임)
  if(Math.random()<dt*C.sparks*(.35+e))line(V(g.x-d.x*.35+rnd(-.15,.15),.06,g.z-d.z*.35+rnd(-.15,.15)),V(-d.x*rnd(1.5,4.5)+rnd(-1,1),rnd(.6,2.4),-d.z*rnd(1.5,4.5)+rnd(-1,1)),{life:rnd(.18,.4),w:.024,len:.06,g:12,col:OR});
  if(Math.random()<dt*7)puff(V(g.x-d.x*.5,.12,g.z-d.z*.5),V(-d.x*.8,.3,-d.z*.8),rnd(.1,.16),.7,{pal:1,flat:.7,wide:1.3,drag:2.5,er0:.18,er1:.45,op:.6,grow:2})}}

/* 끌 때 다리: 남은 다리는 굽혀 앞을 짚고 밀고, 잘린 다리는 뒤로 끌림. 그 다음 가장 낮은 곳이 땅에 닿게 몸 전체를 내림 */
function dragLegs(R,m,go){const J=R.legJ;if(!J)return;const f=m.ph,e=f<.35?f/.35:1-(f-.35)/.65,k=m.dg;let low=9;
 const cut=s=>{let o=J['knee_'+s]&&J['knee_'+s].o;for(;o;o=o.parent)if(o===R.mirror)return false;return true};
 for(const s of['L','R']){const h=J['hip_'+s].o,c=cut(s);if(c)h.rotation.z-=.38*k;else{h.rotation.z+=(.8-(go?.6*e:0))*k;J['knee_'+s].o.rotation.z-=(1.25-(go?.6*e:0))*k;if(J['ankle_'+s])J['ankle_'+s].o.rotation.z+=.45*k}}
 R.mirror.updateMatrixWorld(true);const v=V(0,0,0);
 for(const s of['L','R']){if(cut(s))low=Math.min(low,J['hip_'+s].o.getWorldPosition(v).y-CFG.drag.stump*(R.lk||1));else if(J['ankle_'+s])low=Math.min(low,J['ankle_'+s].o.getWorldPosition(v).y-CFG.drag.foot*(R.lk||1))}
 if(low<9)R.mirror.position.y-=Math.max(-.3,Math.min(1.2,low))*k}

function track(R,B,m,dt,lean){const C=CFG.track,vx=B.vx||0,vz=B.vy||0,ax=(vx-m.vx)/Math.max(dt,.008),az=(vz-m.vz)/Math.max(dt,.008);m.vx=vx;m.vz=vz;
 const cl=a=>Math.max(-14,Math.min(14,a));if(dt>0&&dt<.12){const n=Math.ceil(dt/.012),h=dt/n;   // 잘게 나눠 풀어 느린 화면에서도 튀지 않게
  if(R.fk&&R.fk!==m.fk){m.sv.x-=Math.cos(B.hT)*C.fire;m.sv.z-=Math.sin(B.hT)*C.fire}m.fk=R.fk;
  for(let i=0;i<n;i++)for(const a of['x','z']){m.sv[a]+=(-C.k*m.sp[a]-C.c*m.sv[a]-cl(a==='x'?ax:az)*C.acc*C.k)*h;m.sp[a]=Math.max(-C.max,Math.min(C.max,m.sp[a]+m.sv[a]*h))}}
 lean.add(m.sp);const v=Math.hypot(vx,vz);if(B.moving&&v>.3&&!B.dead){R.mirror.position.y+=Math.sin(F.b.t*23)*.008;
  if(Math.random()<dt*(5+v*3)){const s=Math.random()<.5?-1:1,dx=vx/v,dz=vz/v,p=R.mirror.position;puff(V(p.x-dx*1.1-dz*.6*s,.14,p.z-dz*1.1+dx*.6*s),V(-dx*1.4,rnd(.4,.9),-dz*1.4),rnd(.12,.19),rnd(.6,.95),{pal:1,flat:.75,wide:1.25,drag:2.4,rise:.1,er0:.18,er1:.45,op:.6,grow:2.3})}}}

window.MOVE3={CFG,
 prep(b){if(!F||F.b!==b)setup(b,window.FEEL3&&FEEL3.L3||5)},   // 추진 불꽃을 출격 준비 때 미리 만들어 둠
 /* FEEL3.pose에서: pose3가 정한 자세 위에 덧붙임 */
 pose(R,dt){const b=window.__B3?window.__B3():null;if(!ready(b))return;const w=b.R.A===R?'A':'B',B=b.S[w];if(!B)return;
  const m=R.mv3||(R.mv3={bo:0,o:null,h:0,d:V(1,0,0),land:1,dg:0,ph:0,vx:0,vz:0,sp:V(0,0,0),sv:V(0,0,0),fire:null,bt:9,sk:1,ro:0,rt:0,tp:null,sd:V(1,0,0)});
  R.mirror.rotation.x=0;R.mirror.rotation.y=0;m.fire=null;F.nf=w==='A'?0:16;const n0=F.nf;for(let i=0;i<16;i++)F.fl.userData.a.array[(n0+i)*4+3]=0;up(F.fl,32);if(b.cine||R.pose==='win'||B.dead){window.SHFX&&SHFX.rest(R);window.ROOF3&&ROOF3.tilt(R,B);if(window.ENTRY3)ENTRY3.pose(R);if(R.ru&&window.RUSH3)RUSH3.pose(R,{...B,boom:null,dead:true},w,dt,V(0,0,0));m.o=null;m.h=0;m.bo=0;m.ro=0;m.tp=null;m.sk=1;return}
  const lean=V(0,0,0),k=R.spec.legs;
  if(k==='이족'){if(B.drag||B.hp.legs<=0)drag(R,B,m,dt,lean);else biped(R,B,m,dt,lean)}
  else if(k==='캐터필러')track(R,B,m,dt,lean);
  else if(k==='4족'&&B.moving){const v=Math.hypot(B.vx||0,B.vy||0),side=v>.1?Math.abs(Math.sin(Math.atan2(B.vy,B.vx)-B.hL)):0;m.dg+=(side-m.dg)*Math.min(1,dt*6);if(v>.1)lean.set(B.vx/v,0,B.vy/v).multiplyScalar(CFG.quad.lean*m.dg);R.bd.g.position.y-=CFG.quad.sink*m.dg}
  if(!(k==='이족'&&(B.drag||B.hp.legs<=0))&&!B.dead)rush(R,B,m,dt,lean);
  window.QJUMP3&&k==='4족'&&!B.dead&&QJUMP3.pose(R,B,dt,lean);   // 4족 점프(quad-jump.js)
  window.SHFX&&SHFX.pose(R,B,dt);
  if(window.RUSH3&&(B.boom||R.ru))RUSH3.pose(R,B,w,dt,lean);   // 자폭 돌진 자세·붉은 점멸(rush-fx.js)
  if(window.BOSS3&&(R.br||BOSS3.busy(w)))BOSS3.pose(R,B,w,dt,lean);   // 마지막 기체의 방어 태세·엇박자·회피 자세(boss-read.js)
  R.mirror.rotation.x+=lean.z;R.mirror.rotation.z-=lean.x;window.ROOF3&&ROOF3.tilt(R,B);if(k==='이족'&&m.dg>0&&(B.drag||B.hp.legs<=0))dragLegs(R,m,m.go);
  if(R.teamRing){const g=R.teamRing,q=R.mirror,h=window.ROOF3?ROOF3.ring(R,B):0;q.updateMatrix();g.matrixAutoUpdate=false;if(h==null)g.matrix.makeTranslation(0,.04,0);else g.matrix.copy(q.matrix).invert().multiply(F.M.makeTranslation(q.position.x,h+.04,q.position.z));g.matrixWorldNeedsUpdate=true}   // 발밑 고리는 뛰거나 기울어도 땅에 그대로
  pods(R,m.fire&&m.fire.d,dt);
  if(m.fire){const d=m.fire.d,hop=m.fire.hop,C=hop?CFG.hop:CFG.dash,p=R.mirror.position,s=V(-d.z,0,d.x),ex=hop?V(-d.x*.25,-1,-d.z*.25).normalize():V(-d.x,-.28,-d.z).normalize(),hip=R.lg.hip||1.2,z=F.b.cam?Math.max(1,Math.min(CFG.far.max,F.b.cam.position.distanceTo(p)/CFG.far.from)):1;m.z=z;
   R.mirror.updateMatrixWorld(true);const J=R.legJ;   // 노즐은 등 뒤 좌우와 두 발목: 몸이 돌거나 기울어도 붙어 있게 관절 자리에서 바로 읽음
   const bl=!hop&&m.bt<CFG.burst.t?CFG.burst.len:1;
   const jet=R.spec.legs==='이족'&&jets(R,d,z,bl);if(R.spec.legs==='이족'&&!hop)grit(R,d,dt);
   for(const q of[-1,1]){const th=thruster(R,q),po=R.pod&&R.podOf===R.boostG&&R.boostG&&R.pod[q<0?0:1],tp=th?th.getWorldPosition(V(0,0,0)):R.bd.g.localToWorld(V(.3*q,.62,-.42));
    if(po)flame(tp,tp.clone().sub(po.o.getWorldPosition(V(0,0,0))).normalize().addScaledVector(ex,.45).normalize(),C.len*CFG.pod.len*z*bl,.2*CFG.pod.r*z*bl);else flame(tp,ex,C.len*z*bl,.2*z*bl);const a=J&&J['ankle_'+(q<0?'L':'R')];if(!jet)flame(a?a.o.getWorldPosition(V(0,0,0)):V(p.x,p.y+.3,p.z).addScaledVector(s,.3*q),ex,C.len*.6*z*bl,.12*z*bl)}
   if(dt>0){const n=CFG.dash.streak*dt,c=Math.floor(n)+(Math.random()<n%1?1:0);for(let i=0;i<c;i++)line(V(p.x+rnd(-.3,.3),p.y+rnd(.2,3),p.z+rnd(-.3,.3)).addScaledVector(s,rnd(-.6,.6)).addScaledVector(d,-.5),V(0,0,0),{life:rnd(.14,.3),w:rnd(.012,.03)*z,len:rnd(.9,2.1)*z,dir:d.clone(),col:Math.random()<.6?CY:OR,a:.6})}}},
 /* FEEL3.tick에서: 빛줄기·스파크 움직임과 올리기 */
 line,
 /* 빗나간·피한 탄이 닿는 순간(assembly-3d.html arrive3): 기체 옆을 스치는 빛 꼬리. 회피 글자를 띄울 차례면 true */
 near(f){const b=F&&F.b;if(!b||b.cine)return false;const R=b.R[f.tw];if(!R||R.dead3)return false;const d=f.to.clone().sub(f.from);d.y=0;if(d.lengthSq()<.01)return false;d.normalize();
  const p=R.mirror.position,s=V(-d.z,0,d.x),C=CFG.near,side=(f.to.x-p.x)*s.x+(f.to.z-p.z)*s.z<0?-1:1,y=p.y+rnd(1.2,2.4)*(R.hk||1);
  for(let i=0;i<C.n;i++)line(V(p.x+s.x*side*(C.gap+rnd(0,.5))+d.x*rnd(.2,2.6),y+rnd(-.35,.35),p.z+s.z*side*(C.gap+rnd(0,.5))+d.z*rnd(.2,2.6)),V(0,0,0),{life:rnd(.26,.46),w:i?rnd(.03,.06):.13,len:rnd(1.8,3.6),dir:d.clone(),col:i%3?WH:CY,a:.85});
  if(b.t-(R.nearT??-9)<C.cool)return false;R.nearT=b.t;return true},
 /* 근접 무기가 닿는 순간(arrive3): 멈칫, 흔들림, 불꽃 부채, 바닥 충격 고리, 파편, 밀림, 큰 글자 */
 smash(f){const b=F&&F.b;if(!b||b.cine)return;const R=b.R[f.tw];if(!R)return;const C=CFG.smash,e=f.e,pen=e.res==='pen',p=f.to,d=f.to.clone().sub(f.from);d.y=0;if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();const s=V(-d.z,0,d.x),k=pen?1:.55,ms=f.gn&&f.gn.mace&&(f.gn.mace.style||'ram'),W=ms&&window.MELEE3&&MELEE3.CFG[ms]||{stop:1,shake:1,sparks:1};   // 무기별 묵직함
  const HV=window.MELEE3&&MELEE3.heavy(f);b.stop=HV?pen?HV.t:HV.t*.6:Math.max(b.stop||0,C.stop*k*W.stop);if(HV&&pen&&HV.punch)b.punch=Math.max(b.punch||0,HV.punch);const BG=HV&&pen&&HV.big||1;window.MELEE3&&MELEE3.hit(f,p,d,pen);window.FEEL3&&(FEEL3.kick(C.shake[0]*Math.min(1.3,W.shake)*BG,C.shake[1]*k*W.shake*BG),pen&&FEEL3.zoom&&FEEL3.zoom(p));
  for(let i=0;i<C.sparks*k*W.sparks*BG;i++){const a=rnd(-1.5,1.5),sp=rnd(5,15);line(p.clone(),V(d.x*Math.cos(a)*sp+s.x*Math.sin(a)*sp,rnd(-2,8),d.z*Math.cos(a)*sp+s.z*Math.sin(a)*sp),{life:rnd(.18,.45),w:.038,len:.085,g:16,col:i%3?OR:WH})}
  for(let i=0;i<8;i++){const a=i/8*6.28,v=V(Math.cos(a),Math.sin(a)*.6,Math.sin(a*2)*.3).normalize();line(p.clone().addScaledVector(v,1.1*k),V(0,0,0),{life:.13,w:.07*k,len:1.1*k,dir:s.clone().multiplyScalar(Math.cos(a)).add(V(0,Math.sin(a),0)).normalize(),col:WH,a:.9})}   // 닿은 자리에서 뻗는 섬광 살(빛 번쩍임 대신 짧은 선)
  const g=R.mirror.position.clone().setY((R.ey||0)+.1);for(let i=0;i<C.ring;i++){const a=i/C.ring*6.28,v=V(Math.cos(a),0,Math.sin(a));puff(g.clone().addScaledVector(v,.8),v.multiplyScalar(rnd(4.5,6.5)*k),rnd(.11,.18),rnd(.4,.6),{pal:1,flat:.5,wide:1.45,drag:4.2,rise:.05,er0:.18,er1:.45,op:.7,grow:2.2})}
  if(pen){window.FEEL3&&FEEL3.shards&&FEEL3.shards(p,d,Math.round(C.shards*BG));if(HV&&HV.big&&window.FEEL3&&FEEL3.shards)FEEL3.shards(p.clone().addScaledVector(d,.9),d.clone().multiplyScalar(1.7),Math.round(8*BG));R.reel=1}else R.reel=Math.max(R.reel||0,.5);R.reelP=HV&&pen?HV.reel:1;
  R.kb&&R.kb.addScaledVector(d,C.push*k*(HV&&pen?HV.push:W.push??1));if(HV&&pen&&HV.push>=1.5)MELEE3.skid(R,d);
  if(e.skill&&window.MSKFX)MSKFX.hit(b,f,p,d,pen);else if(pen&&window.RING3&&!RING3.state()&&b.t-(F.saidT??-9)>(ms==='sword'?3:C.cool)){F.saidT=b.t;const mm=Math.round(e.crush||e.melt||0);RING3.say(ms==='mace'&&HV&&mm?'장갑 분쇄':W.say||'근접 직격',(e.dmg?'피해 '+Math.round(e.dmg)+' · ':'')+(ms==='mace'&&mm?'장갑 −'+mm+'mm':'휘청임'),' brk')}},
 tick(b,dt){if(!ready(b))return;window.SHFX&&SHFX.tick(b);window.ANC3&&ANC3.tick(b,dt);window.APS3&&APS3.tick(b,dt);window.MELEE3&&MELEE3.tick(b,dt);window.MSKFX&&MSKFX.tick(b,dt);window.RUSH3&&RUSH3.tick(b,dt);window.ALARM3&&ALARM3.tick(b);window.BOSS3&&BOSS3.tick(b,dt);let n=0;F.L=F.L.filter(c=>{c.t+=dt;if(c.t>=c.life)return false;const f=1-c.t/c.life;
   if(c.dir)put(F.ln,n++,c.p.clone().addScaledVector(c.dir,-c.len/2),c.dir,c.w,c.len,c.col,c.a*f);
   else{c.v.y-=c.g*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<.03){c.p.y=.03;c.v.y*=-.35}const s=c.v.length()||1;put(F.ln,n++,c.p,c.v.clone().divideScalar(s),c.w,Math.max(.05,s*c.len),c.col,Math.min(1,f*2))}return true});
  up(F.ln,n)},
 stats(){return F?{lines:F.L.length,flames:F.fl.userData.a.array.filter((v,i)=>i%4===3&&v>0).length}:null}};
})();
