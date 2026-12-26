/* 거리 소품·탄흔·차량과 건물 엄폐물이 부서지는 모습
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 서울 도심 소품(2026-12-22): 드럼통·가로등은 로봇이 밀거나 포탄 폭발에 날아가고, 탄흔은 경기 끝까지 바닥에 남음. 승패 계산과는 무관(보이는 것만) ── */
let PROPS3=[],SCORCH3=null;
/* 크기 맞춤(part-fit.js)을 잠깐 풀고(on) 되돌림: 발밑·몸 반지름은 맞추기 전 크기로 잼 */
function fitRaw3(R,on){const f=R.fitK;if(!f||f.legs===1&&f.body===1||!R.glb)return;const k=v=>on?1/v:v,s=on?1:-1;for(const[q,v]of[[1,f.legs],[0,f.body]]){const G=R.glb[q];if(G&&!G.chunk)G.g.scale.multiplyScalar(k(v))}for(const[o,d]of R.fitSh)o.position.addScaledVector(d,s);if(R.glb[1]&&!R.glb[1].chunk)R.glb[1].g.updateMatrixWorld(true)}
function footRad3(R,all){if(R.hk>1)all=false;/* 보스는 긴 포가 아니라 하체로 잼 */const K=all?'_wr':'_rad';if(R[K])return R[K];const G=all?R.mirror:(R.glb&&R.glb[1]&&R.glb[1].g)||(R.lg&&R.lg.g);if(!G)return 0;const ry=R.mirror.rotation.y;R.mirror.rotation.y=0;fitRaw3(R,1);R.mirror.updateMatrixWorld(true);
 const bx=new T.Box3();G.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.outline&&!o.userData.fitCover)bx.expandByObject(o)});fitRaw3(R,0);R.mirror.rotation.y=ry;R.mirror.updateMatrixWorld(true);if(bx.isEmpty())return 0;
 const z=bx.getSize(new T.Vector3());return R[K]=Math.max(SIM.C.botR,(z.x+z.z)/4/SC3)}   // 발밑 반지름(m): 하체 가로·세로 평균의 절반. 전투 계산이 엄폐물·상대와 이만큼 떨어져 서게 함
function scorchInit3(scene){const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,31);
 gr.addColorStop(0,'rgba(8,7,6,.95)');gr.addColorStop(.35,'rgba(18,15,12,.75)');gr.addColorStop(.7,'rgba(30,26,22,.3)');gr.addColorStop(1,'rgba(30,26,22,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
 for(let i=0;i<14;i++){const a=Math.random()*6.28,r=10+Math.random()*16;g.fillStyle='rgba(12,10,8,.5)';g.beginPath();g.arc(32+Math.cos(a)*r,32+Math.sin(a)*r,1.5+Math.random()*3,0,6.28);g.fill()}   // 튄 자국
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const m=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),90);
 m.count=0;m.frustumCulled=false;m.renderOrder=1;m.layers.set(L3);scene.add(m);SCORCH3={m,i:0,n:0}}
function scorch3(x,z,r){const S=SCORCH3;if(!S)return;const k=r*(.8+Math.random()*.45);S.m.setMatrixAt(S.i,new T.Matrix4().compose(new T.Vector3(x,.01+(S.i%9)*.0015,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.random()*6.28),new T.Vector3(k,1,k*(.75+Math.random()*.4))));
 S.i=(S.i+1)%90;S.n=Math.min(90,S.n+1);S.m.count=S.n;S.m.instanceMatrix.needsUpdate=true}
function props3Init(map,scene){const tm=c=>new T.MeshToonMaterial({color:c,gradientMap:GRAD3});
 // 드럼통(높이 0.9m·지름 0.6m): 빨강은 연료가 든 통이라 큰 포탄에 터짐. 자리는 앞 인도 쪽·뒷줄 건물 옆(로봇이 지나가며 밀 수 있는 곳)
 const spots=[...((map.props&&map.props.drums)||[])].concat(map.props&&map.props.drums?[]:[[-12.3,4.3,1],[-11.7,4.55,0],[-12.85,4.7,0],[14.6,-4.7,1],[15.2,-4.4,0],[-14.6,-4.7,0],[-15.15,-4.45,1],[.6,4.4,1],[1.2,4.65,0]]);if(window.BOOM3)spots.push(...BOOM3.drums(map))   // 화끈한 폭발(시험장): 건물·차 곁에 연료통;
 const cv=document.createElement('canvas');cv.width=8;cv.height=64;const cg=cv.getContext('2d');cg.fillStyle='#fff';cg.fillRect(0,0,8,64);cg.fillStyle='#8a8a8a';for(const y of[17,40])cg.fillRect(0,y,8,4);cg.fillStyle='#c0c0c0';cg.fillRect(0,0,8,3);cg.fillRect(0,61,8,3);   // 테두리 띠(색은 통 색에 곱함)
 const rib=new T.CanvasTexture(cv),geo=new T.CylinderGeometry(.3,.3,.9,14).translate(0,.45,0);rib.colorSpace=T.SRGBColorSpace;
 for(const[x,z,red]of spots){const g=new T.Group(),body=new T.Mesh(geo,new T.MeshToonMaterial({color:red?0xa8302a:0x2e5288,map:rib,gradientMap:GRAD3}));g.add(body);
  g.scale.setScalar(SC3);g.position.set(x*SC3,0,z*SC3);g.rotation.y=Math.random()*6;g.traverse(o=>o.layers.set(L3));scene.add(g);
  PROPS3.push({o:g,kind:'drum',red:!!red,r:.32*SC3,st:0,v:new T.Vector3(),ax:new T.Vector3(1,0,0),tilt:0,spin:0,y0:0})}
 for(const l of(map.props&&map.props.lamps)||[]){const wp=l.group.getWorldPosition(new T.Vector3());PROPS3.push({o:l.group,kind:'lamp',glow:l.glow,r:.12*SC3,h:l.h*SC3,st:0,x:wp.x,z:wp.z,ax:new T.Vector3(1,0,0),th:0,thv:0})}}
function propKnock3(P,dir,pow){if(P.st===2&&P.kind==='lamp')return;const d=new T.Vector3(dir.x,0,dir.z);if(d.lengthSq()<1e-6)d.set(Math.random()-.5,0,Math.random()-.5);d.normalize();P.ax.set(d.z,0,-d.x);   // 넘어지는 축 = 미는 방향에 수직
 if(P.kind==='lamp'){if(P.st)return;P.st=1;P.thv=.25+pow*.15;P.q0=P.o.quaternion.clone();SND.play('hit.cover',{vol:.5,pan:P.o.position.x/((SIM.C.arena/2)*SC3)});burst3(P.x,.3,P.z,8,'spark');return}
 if(pow>=.8)SND.play('hit.cover.drums',{pan:P.o.position.x/((SIM.C.arena/2)*SC3),vol:Math.min(1,pow/2)});P.st=1;P.v.copy(d).multiplyScalar(pow*(.8+Math.random()*.5)).setY(pow*(.35+Math.random()*.45));P.spin=(Math.random()-.5)*pow*6;P.tv=(2.5+Math.random()*3)*Math.min(1.6,pow);P.q0=P.q0||P.o.quaternion.clone()}
// 폭발·탄 착지: 반경 안 소품을 바깥으로 날림. 빨간 드럼통은 큰 폭발에 터짐
function props3Blast(p,rad,pow){if(B3&&B3.map)for(const id in B3.map.covers){const mc=B3.map.covers[id];if(mc.def.type!=='car'||mc.stage>=3)continue;const q=mc.group.getWorldPosition(new T.Vector3()),dd=Math.hypot(q.x-p.x,q.z-p.z);if(dd<rad+2.1*SC3)carJolt3(id,Math.min(1.2,pow*.45*(1-dd/(rad+2.1*SC3))),new T.Vector3(q.x-p.x,0,q.z-p.z))}
 for(const P of PROPS3){const px=P.kind==='lamp'?P.x:P.o.position.x,pz=P.kind==='lamp'?P.z:P.o.position.z,dd=Math.hypot(px-p.x,pz-p.z);if(dd>rad+P.r)continue;
  const k=pow*(1-.5*dd/(rad+P.r));if(P.kind==='drum'&&P.red&&!P.boomed&&pow>=2){P.boomed=1;setTimeout(()=>{if(!B3)return;const q=P.o.position;SND.play('coverBroken.drums',{pan:q.x/((SIM.C.arena/2)*SC3)});boom3(q.x,q.y+.15,q.z,.55,'대구경');window.BOOM3&&BOOM3.drum(q);scorch3(q.x,q.z,.55);for(let i=0;i<5;i++)smoke3(q.x,q.y+.2,q.z,1,.35,2);P.o.traverse(o=>{if(o.material&&o.material.color)o.material.color.multiplyScalar(.35)});propKnock3(P,new T.Vector3(Math.random()-.5,0,Math.random()-.5),2.6)},120+Math.random()*200)}
  propKnock3(P,new T.Vector3(px-p.x,0,pz-p.z),k)}}
function props3Tick(dt){if(!PROPS3.length||!B3||!B3.S)return;const G=9.8*SC3,S=B3.S;
 for(const w of['A','B']){const R=B3.R[w],bot=S[w];if(!R||R.dead3||!R.mirror.visible)continue;const rp=R.mirror.position,rr=(bot.rad||SIM.C.botR)*SC3,sp=Math.hypot(bot.vx||0,bot.vy||0)*SC3;   // 로봇이 지나가며 밂
  for(const P of PROPS3){if(P.st===1&&P.kind==='lamp')continue;const px=P.kind==='lamp'?P.x:P.o.position.x,pz=P.kind==='lamp'?P.z:P.o.position.z,dd=Math.hypot(px-rp.x,pz-rp.z);
   if(dd<rr+P.r&&(P.kind==='lamp'?P.st===0:true)){const dir=new T.Vector3(px-rp.x,0,pz-rp.z);if(P.kind==='drum'){if(P.st===0||P.v.lengthSq()<.05)propKnock3(P,dir,Math.max(.6,sp*1.3));const n=dir.normalize();P.o.position.x=rp.x+n.x*(rr+P.r);P.o.position.z=rp.z+n.z*(rr+P.r)}else propKnock3(P,dir,1)}}}
 for(const P of PROPS3){if(P.st!==1)continue;
  if(P.kind==='lamp'){P.thv+=G/(P.h*.6)*Math.sin(P.th+.08)*dt;P.th+=P.thv*dt;const end=Math.PI/2-.04;
   if(P.th>=end){P.th=end;P.st=2;const hp=new T.Vector3(P.x,0,P.z).add(new T.Vector3(-P.ax.z,0,P.ax.x).multiplyScalar(-P.h*.95));   // 머리가 닿은 자리
    const fall=new T.Vector3(0,P.h,0).applyAxisAngle(P.ax,P.th);const head=new T.Vector3(P.x+fall.x,.1,P.z+fall.z);
    burst3(head.x,.2,head.z,22,'spark');burst3(head.x,.2,head.z,10,'white');for(let i=0;i<4;i++){const u=Math.random();smoke3(P.x+fall.x*u,.1,P.z+fall.z*u,0,.35,1.4)}
    scorch3(head.x,head.z,.3);if(P.glow)P.glow.visible=false;B3.shake=Math.max(B3.shake,.12);{const pn=head.x/((SIM.C.arena/2)*SC3);if(!SND.play('coverBroken.barrier',{pan:pn,vol:.7}))SND.play('hit.cover',{pan:pn})}}
   P.o.quaternion.copy(P.q0).premultiply(new T.Quaternion().setFromAxisAngle(P.ax,P.th));continue}
  // 드럼통: 포물선으로 날고, 눕고(기울기 → 90도), 바닥에서 한두 번 튀다 굴러 멈춤
  const o=P.o;P.v.y-=G*dt;o.position.addScaledVector(P.v,dt);P.tilt=Math.min(Math.PI/2,P.tilt+P.tv*dt);P.spin*=Math.pow(.6,dt);
  const floor=.3*SC3*Math.sin(P.tilt);if(o.position.y<floor){o.position.y=floor;if(Math.abs(P.v.y)>.5){P.v.y*=-.3;P.v.x*=.6;P.v.z*=.6;smoke3(o.position.x,.05,o.position.z,0,.15,.5)}else{P.v.y=0;P.v.x*=Math.pow(.15,dt);P.v.z*=Math.pow(.15,dt);if(P.v.lengthSq()<.0025&&P.tilt>=Math.PI/2){P.st=2;P.v.set(0,0,0)}}}
  P.roll=(P.roll||0)+Math.hypot(P.v.x,P.v.z)/(.3*SC3)*dt*(P.tilt>1.4?1:0);
  o.quaternion.copy(P.q0).premultiply(new T.Quaternion().setFromAxisAngle(P.ax,P.tilt)).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),P.roll+P.spin*.1))}}
// 엄폐물 종류(car·busStop·shop2f…): 맞는 소리를 종류별로(음향 PR 84 키 hit.cover.car 등, 없으면 hit.cover)
function coverType3(id){const mc=B3&&B3.map&&B3.map.covers[id];return mc?mc.def.type:null}
// 차가 맞거나 옆에서 터지면 들썩임: 차체가 잠깐 뜨고 맞은 반대쪽으로 기울었다가 출렁이며 돌아옴(그림만, 판정 없음)
function carJolt3(id,pow,dir){const mc=B3&&B3.map&&B3.map.covers[id];if(!mc||(mc.def.type!=='car'&&mc.def.type!=='truck')||mc.stage>=3)return;const g=mc.group;
 if(!g.userData.j0)g.userData.j0={y:g.position.y,rx:g.rotation.x,rz:g.rotation.z};const d=new T.Vector3(dir.x,0,dir.z);if(d.lengthSq()<1e-6)d.set(1,0,0);d.normalize();
 const J=g.userData.jolt||(g.userData.jolt={t:0,a:0,dx:0,dz:0});J.t=0;J.a=Math.min(1.4,Math.max(J.a*.5,0)+pow);J.dx=d.x;J.dz=d.z;JOLT3.add(g)}
const JOLT3=new Set();
function carJolt3Tick(dt){for(const g of JOLT3){const J=g.userData.jolt,j0=g.userData.j0;J.t+=dt;const k=J.a*Math.exp(-J.t*5)*Math.cos(J.t*22);
  g.position.y=j0.y+Math.max(0,k)*.18*SC3;g.rotation.z=j0.rz-J.dx*k*.06;g.rotation.x=j0.rx+J.dz*k*.06;   // 회전은 그룹 기준(y 회전 뒤라 대략적인 방향)
  if(J.t>1.2){g.position.y=j0.y;g.rotation.x=j0.rx;g.rotation.z=j0.rz;JOLT3.delete(g)}}}
// 엄폐물이 처음 부서질 때: 정류장·차 유리가 깨져 흩어지고, 차가 잔해가 되면 터져 불붙음
function coverFx3(mc,st0,p){const ty=mc.def.type;if(ty!=='busStop'&&ty!=='car'&&ty!=='drums')return;const pn=p.x/((SIM.C.arena/2)*SC3);
 if(ty==='drums'){if(mc.stage===3&&st0<3){boom3(p.x,.4,p.z,.75,'대구경');scorch3(p.x,p.z,1.1);for(let i=0;i<6;i++)smoke3(p.x+(Math.random()-.5)*.8,.4,p.z+(Math.random()-.5)*.8,1,.45,2.4);props3Blast(p,1.5,2.6)}return}
 if(st0===0&&mc.stage>=1)SND.play('cover.glass',{pan:pn});
 if(ty==='car'&&st0<1&&mc.stage>=1){const id='alarm'+mc.def.id;SND.loop(id,'prop.carAlarm',true,{pan:pn});setTimeout(()=>SND.loop(id,'prop.carAlarm',false),5000)}   // 차 경보 5초(음향 PR 84 sound-map 메모)
 if(st0===0&&mc.stage>=1){const y=(ty==='car'?1.2:1.3)*SC3;for(let i=0;i<26;i++)part3(P3A,{x:p.x+(Math.random()-.5)*(ty==='car'?1.6:1.3)*SC3*2,y,z:p.z+(Math.random()-.5)*.6,vx:(Math.random()-.5)*3,vy:1+Math.random()*2.5,vz:(Math.random()-.5)*3+1,g:-9,t:0,life:.5+Math.random()*.5,size:.05+Math.random()*.05,col:[[.9,.97,1],[.55,.75,.9]]})}
 if(ty==='car'&&mc.stage===3&&st0<3){boom3(p.x,.5,p.z,.9,'대구경');scorch3(p.x,p.z,1.3);for(let i=0;i<8;i++)smoke3(p.x+(Math.random()-.5)*1.2,.5,p.z+(Math.random()-.5)*.5,1,.5,2.6);props3Blast(p,1.4,2.4)}
 if(ty==='busStop'&&mc.stage===3)props3Blast(p,.9,1.4)}
function coverPos3(id,tg,from,top){const b=B3;
 // 쏜 자리에서 상대 쪽으로 그은 선이 엄폐물 상자에 처음 닿는 면(쏜 쪽 면)에 불꽃이 튀게. 높이는 엄폐물 키 안에서
 const sc=from&&b.S&&b.S.covers.find(v=>v.id===id);if(sc&&sc.w){const[cx,cz]=w3(sc.x,sc.y),hx=sc.w*SC3/2,hz=sc.d*SC3/2,to=tg.mirror.position,dx=to.x-from.x,dz=to.z-from.z;let t0=0,t1=1;
  for(const[o,d,lo,hi]of[[from.x,dx,cx-hx,cx+hx],[from.z,dz,cz-hz,cz+hz]]){if(Math.abs(d)<1e-6){if(o<lo||o>hi){t0=2;break}continue}let u0=(lo-o)/d,u1=(hi-o)/d;if(u0>u1)[u0,u1]=[u1,u0];t0=Math.max(t0,u0);t1=Math.min(t1,u1)}
  if(t0<=t1&&t0<1){const mc=b.map&&b.map.covers[id],H=mc?mc.height()*SC3:1;return new T.Vector3(from.x+dx*t0,top?H*(.78+Math.random()*.2):Math.max(.15,Math.min(H*.85,from.y*(.55+Math.random()*.35))),from.z+dz*t0)}}
 if(b.map){const mc=b.map.covers[id];if(mc){const p=mc.group.getWorldPosition(new T.Vector3());p.y=Math.min(mc.height()*SC3*.6,1.4)+Math.random()*.3;p.z+=(mc.def.size[2]/2)*SC3*.8;return p}}
 const c=b.covers.find(g=>g.userData.c.id===id);return c?c.position.clone().setY(.6+Math.random()*.4):partPoint(tg,0)}
// 전투 계산의 엄폐물 내구도 → 맵 그림의 4단계(온전·흠집·반파·잔해). 단계가 바뀌면 새로 지은 조각에 전투 카메라 층을 다시 입힘
const COVER_KO={shop:'건물 붕괴',car:'차량 파괴',truck:'트럭 파괴',busStop:'정류장 파괴',lpgRack:'가스통 폭발',barrier:'바리케이드 파괴',drums:'드럼통 폭발',sentry:'감시 초소 붕괴',booth:'관리 초소 붕괴',kiosk:'가판대 파괴',reedBed:'갈대밭 불탐',slab:'보도 붕괴',tentStall:'포장마차 파괴',planters:'화분 파괴',hoarding:'가림막 파괴',lantern:'등불 조형물 붕괴',lanternS:'등불 파괴',fallenSign:'간판 파괴',floodlight:'작업등 파괴',crates:'물자 상자 파괴',relay:'중계기 파괴',jersey:'방호벽 붕괴',stripe:'방호벽 붕괴',blocks:'블록 파괴',van:'승합차 파괴',guard:'경비 초소 붕괴',wcrates:'상자 파괴',container:'컨테이너 파괴'};
function mapCovers3(){const b=B3;for(const c of b.S.covers){const mc=b.map.covers[c.id];if(!mc)continue;if(window.FALL3&&FALL3.hold(b,c))continue;const st0=mc.stage,old3=window.FALL3&&c.hp<c.max?FALL3.grab(mc,Math.max(0,c.hp)/c.max):null;mc.hp=mc.def.hp*Math.max(0,c.hp)/c.max;mc.updateStage();
 if(mc.stage!==st0){window.WET3&&b.mapKey==='seoul'&&WET3.tone(mc.group,b.map.mood?b.map.look.cover:WET3.CFG.cover);mergeGroup3(mc.group);if(b.map.baked){mc.group.updateMatrixWorld(true);mc.group.traverse(o=>{if(o.isMesh)bakeMesh3(o,b.map.bakeLights)});bakeSet3(mc.group,QUAL3!=='높음')}mc.group.traverse(o=>o.layers.set(L3));if(st0>=0&&b.S.time>0){if(old3)FALL3.start(b,mc,st0,old3);if(mc.stage===3){if(!SND.play('coverBroken.'+mc.def.type))SND.play('coverBroken');SND.play('cover.dust',{delay:2})}else SND.play('cover.stage'+Math.min(2,mc.stage),{all:mc.stage===2});const p=mc.group.getWorldPosition(new T.Vector3());burst3(p.x,.8,p.z,mc.stage===3?40:16,'debris');coverFx3(mc,st0,p);phyCover3(c.id,mc);rubble3(mc,mc.stage===3?12:5);for(let i=0;i<(mc.stage===3?14:6);i++)smoke3(p.x+(Math.random()-.5)*2.4,.4+Math.random(),p.z+(Math.random()-.5)*.8,0,.7,1.8);b.shake=Math.max(b.shake,mc.stage===3?.4:.2);if(mc.stage===3)float3('A',COVER_KO[mc.def.type]||'건물 붕괴','#ff9a1f',1,p.clone().setY(2.6))}}}}
