/* 마지막 기체의 대응 연출 — 개발 2팀, 2026-12-23 (윤호 "마지막 1대가 무력화·카운터·회피, 스테이지 보스 느낌으로")
   약점 원이 뜨는 순간 무엇을 할지 눈빛·자세로 미리 보여 준다. 무엇을 할지와 결과는 battle-sim.js(C.aim.boss, docs/TRIAL-v0.md 29장)가 정하고, 원 위의 글자는 aim-shot.js가 맡음.
   읽는 이벤트: bossRead{who,id,k} · bossGuardEnd · guardBreak · aimShift{id} · aimDodge{who,id,ok} · aimClose{id} · shot guard:true
   move-fx.js의 MOVE3.pose가 BOSS3.pose(R,B,w,dt,lean)를, MOVE3.tick이 BOSS3.tick(b,dt)를 부른다 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={
 in:7,out:6,                                             // 자세가 잡히고 풀리는 빠르기(1초당)
 eye:{guard:0x5fe0d0,shift:0xb48cff,dodge:0xf4ffd0},     // 눈빛: 방어 청록 · 다른 리듬 보라 · 회피 흰빛
 eyeSize:[1,.5],flash:.35,far:[10,2.4],               // 눈빛 크기(번짐, 심) · 뜨는 순간 한 번 커지는 시간(초) · 이 거리보다 멀면 최대 몇 배까지 키움(멀리서도 보이게)
 guard:{sink:.2,hunch:.2,arm:1.35,r:1.75,op:.5},         // 웅크림 · 팔을 올리는 각도 · 앞에 서는 방어판 크기와 진하기
 shift:{sway:.2,hz:.9,hop:.3},                           // 좌우로 재는 몸짓 · 엇박자 순간 뒤로 젖힘
 dodge:{sink:.24,side:.26,fwd:.12,ember:26}};            // 옆으로 뛰려고 낮추는 자세 · 발밑 불티(1초)
const COL={guard:[.55,1.7,1.55],shift:[1.3,.9,2],dodge:[1.7,1.8,1.2]};
const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),snd=(k,o)=>window.SND&&SND.play&&SND.play(k,o),line=(...a)=>window.MOVE3&&MOVE3.line(...a);
let F=null,S0=null,ev=0,on={A:null,B:null};

/* 방어판: 가운데가 비어 기체 윤곽을 안 가리는 육각 판 일곱 장 */
function plateTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=42,hex=(x,y)=>{g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/3*i;g.lineTo(x+Math.cos(a)*(r-4),y+Math.sin(a)*(r-4))}g.closePath();g.fillStyle='rgba(255,255,255,.1)';g.fill();g.lineWidth=5;g.strokeStyle='#fff';g.stroke()};
 hex(128,128);for(let i=0;i<6;i++){const a=Math.PI/6+Math.PI/3*i;hex(128+Math.cos(a)*r*1.732,128+Math.sin(a)*r*1.732)}return new T.CanvasTexture(c)}
function setup(b){
 const L=window.FEEL3&&FEEL3.L3||5,c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
 const tex=new T.CanvasTexture(c),pt=plateTex(),eye={},plate={};
 for(const w of['A','B']){eye[w]=[0,1].map(()=>{const o=new T.Sprite(new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false}));o.layers.set(L);o.renderOrder=6;o.visible=false;b.scene.add(o);return o});
  const m=plate[w]=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:pt,color:CFG.eye.guard,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:0}));m.layers.set(L);m.renderOrder=5;m.visible=false;b.scene.add(m)}
 F={b,eye,plate}}
const ready=b=>{if(!b||!b.scene||!b.S)return false;if(!F||F.b!==b)setup(b);return true};
const other=w=>w==='A'?'B':'A',at=(b,w)=>b.R[w].mirror.position,pan=(b,w)=>Math.max(-1,Math.min(1,at(b,w).x/10));
const toFoe=(b,w)=>{const d=at(b,other(w)).clone().sub(at(b,w)).setY(0);return d.lengthSq()>1e-4?d.normalize():V(1,0,0)};
function sparks(p,d,n,col,v=5){for(let i=0;i<n;i++)line(p.clone().add(V(rnd(-.6,.6),rnd(-.7,.7),rnd(-.6,.6))),d.clone().multiplyScalar(rnd(.2,1)*v).add(V(rnd(-3,3),rnd(.5,4),rnd(-3,3))),{life:rnd(.2,.5),w:rnd(.025,.05),len:.06,g:10,col})}

function read(b){const S=b.S;if(S!==S0){S0=S;ev=0;on={A:null,B:null}}
 for(;ev<S.events.length;ev++){const e=S.events[ev],w=e.who;
  if(e.type==='bossRead'&&b.R[w]){on[w]={id:e.id,k:e.k,t:0,hit:0,hop:0};snd('forecast',{pan:pan(b,w),rate:e.k==='guard'?.8:e.k==='dodge'?1.25:1});if(e.k==='guard')snd('hydraulic',{pan:pan(b,w),vol:1.2,rate:.8})}
  else if(e.type==='aimShift'){const m=on[other(w)];if(m&&m.id===e.id){m.hop=1;snd('tell',{pan:pan(b,other(w)),rate:1.2})}}
  else if(e.type==='aimClose'){const m=on[other(w)];if(m&&m.id===e.id&&m.k!=='guard')on[other(w)]=null}   // 방어 태세는 원이 닫혀도 bossGuardEnd까지
  else if(e.type==='bossGuardEnd')on[w]=null;
  else if(e.type==='guardBreak'&&b.R[w]){on[w]=null;const d=toFoe(b,w);sparks(at(b,w).clone().addScaledVector(d,1.1).setY(1.7),d.clone().negate(),46,COL.guard,6);snd('broken',{pan:pan(b,w)});if(window.FEEL3&&FEEL3.kick)FEEL3.kick(.25,.16)}
  else if(e.type==='shot'&&e.guard){const f=other(w),m=on[f];if(m)m.hit=1;if(b.R[f]){const d=toFoe(b,f);sparks(at(b,f).clone().addScaledVector(d,1.2).setY(1.7),d,5,COL.guard);snd('hit.block',{pan:pan(b,f),vol:.6})}}}}

window.BOSS3={CFG,
 busy:w=>!!on[w],
 pose(R,B,w,dt,lean){const b=window.__B3?window.__B3():null;if(!ready(b))return;const o=B.dead?null:on[w];let m=R.br;if(!o&&!m)return;if(!m)m=R.br={k:0,mode:o.k,p:0,side:1};
  if(o&&m.mode!==o.k&&m.k<.15)m.mode=o.k;const live=!!o&&m.mode===o.k;m.k+=((live?1:0)-m.k)*Math.min(1,dt*(live?CFG.in:o?CFG.out*3:CFG.out));if(!live&&m.k<.02){R.br=null;return}
  m.p+=dt;const k=m.k,g=at(b,w),d=toFoe(b,w),s=V(-d.z,0,d.x),leg=R.spec.legs,bi=leg==='이족'&&B.hp.legs>0,amp=bi?1:leg==='4족'?.6:.35,J=R.bd.J,z=(n,x)=>{const j=R.legJ&&R.legJ[n];if(j)j.o.rotation.z+=x*k};
  if(m.mode==='guard'){const C=CFG.guard;g.y-=C.sink*k*(bi?1:.25);R.bd.g.rotation.x+=C.hunch*amp*k;if(J&&J.armL){J.armL.rotation.x-=C.arm*k;J.armR.rotation.x-=C.arm*k;J.armL.rotation.z-=.45*k;J.armR.rotation.z+=.45*k}if(bi){z('hip_R',.3);z('knee_R',-.5);z('ankle_R',.2);z('hip_L',-.12);z('knee_L',-.4);z('ankle_L',.5)}}
  else if(m.mode==='shift'){const C=CFG.shift;if(o&&o.hop>0)o.hop=Math.max(0,o.hop-dt*2.6);const h=o?o.hop:0;lean.addScaledVector(s,C.sway*amp*k*Math.sin(m.p*6.283*C.hz)).addScaledVector(d,-C.hop*amp*k*Math.sin(h*Math.PI));R.bd.g.rotation.y+=.22*k*Math.sin(m.p*6.283*C.hz)}
  else{const C=CFG.dodge;g.y-=C.sink*k*(bi?1:.25);lean.addScaledVector(s,C.side*amp*k*(1+.12*Math.sin(m.p*34))).addScaledVector(d,C.fwd*amp*k);if(bi){z('hip_R',.42);z('knee_R',-.75);z('ankle_R',.33);z('hip_L',.1);z('knee_L',-.5);z('ankle_L',.4)}
   if(live&&dt>0&&Math.random()<dt*C.ember)line(V(g.x+rnd(-.5,.5),.12,g.z+rnd(-.5,.5)).addScaledVector(s,-.5),s.clone().multiplyScalar(-rnd(1.5,4)).add(V(0,rnd(.4,1.6),0)),{life:rnd(.2,.4),w:.035,len:.07,g:8,col:COL.dodge})}},
 tick(b,dt){if(!ready(b))return;read(b);const hide=b.cine||b.pit||b.result;
  for(const w of['A','B']){const R=b.R[w],B=b.S[w],m=R&&R.br,o=on[w],E=F.eye[w],P=F.plate[w];if(o)o.t+=dt;
   if(!m||hide||B.dead||!R.mirror.visible){E.forEach(x=>x.visible=false);P.visible=false;continue}
   R.mirror.updateMatrixWorld(true);const cp=b.cam.position,q=window.AIM3&&AIM3.partAt(R,3)||R.bd.g.localToWorld(V(0,1.35,.1)),pop=o?Math.max(0,1-o.t/CFG.flash):0,far=Math.max(1,Math.min(CFG.far[1],cp.distanceTo(q)/CFG.far[0])),beat=m.mode==='shift'?.55+.45*Math.sin(m.p*6.283*CFG.shift.hz*2):1;
   E.forEach((x,i)=>{x.visible=B.hp.head>0;x.position.copy(q).addScaledVector(V().subVectors(cp,q).normalize(),.3);const s=CFG.eyeSize[i]*(1+1.3*pop)*far;x.scale.set(s*(i?1:1.5),s,1);x.material.color.set(i?0xffffff:CFG.eye[m.mode]);x.material.opacity=m.k*beat*(i?.8:.85)});
   if(m.mode==='guard'){const C=CFG.guard,d=toFoe(b,w),h=o?o.hit:0;if(o)o.hit=Math.max(0,o.hit-dt*5);P.visible=true;P.position.copy(at(b,w)).addScaledVector(d,1.35);P.position.y+=1.75;P.lookAt(P.position.clone().add(d));const s=C.r*(.75+.25*m.k)*(1+.05*h);P.scale.set(s,s,1);P.material.opacity=m.k*(C.op+.5*h)}else P.visible=false}},
 state(){const b=window.__B3?window.__B3():null,m=b&&b.R.B&&b.R.B.br;return{on:on.B&&on.B.k,mode:m?m.mode:'',k:m?+m.k.toFixed(2):0,eye:!!(F&&F.eye.B[0].visible),plate:!!(F&&F.plate.B.visible)}}};
})();
