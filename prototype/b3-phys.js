/* 떨어진 부품·잔해의 물리
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
// 물리엔진(cannon-es): 떨어져 나간 부품·잔해만 계산. 승패·피해는 SIM 계산 그대로이고, 물리는 보이는 연출에만 씀
// 땅(y=0)·엄폐물(정지 상자)·조각(상자 충돌체). 폭발은 주변 조각을 밀어냄. 조각이 많으면 오래된 잔해부터 치움
const PHY3={max:70,step:1/60};
function phyWorld3(){const C=window.CANNON;if(!C||!B3)return null;if(B3.phy)return B3.phy;
 const w=new C.World({gravity:new C.Vec3(0,-9.8*SC3*1.6,0),allowSleep:true});w.broadphase=new C.SAPBroadphase(w);w.defaultContactMaterial.friction=.55;w.defaultContactMaterial.restitution=.22;
 const g=new C.Body({mass:0,shape:new C.Plane()});g.quaternion.setFromEuler(-Math.PI/2,0,0);w.addBody(g);B3.phy=w;B3.phyCov={};
 if(B3.map&&B3.map.canal){const c=B3.map.canal,F=300,D=-c.pit.y*SC3;g.position.y=-D;let z=-F;const slab=(x0,z0,x1,z1)=>{if(x1-x0<.05||z1-z0<.05)return;const s=new C.Body({mass:0,shape:new C.Box(new C.Vec3((x1-x0)/2,D/2,(z1-z0)/2))});s.position.set((x0+x1)/2,-D/2,(z0+z1)/2);w.addBody(s)},X0=c.pit.x0*SC3,X1=c.pit.x1*SC3;slab(-F,-F,X0,F);slab(X1,-F,F,F);for(const h of c.holes){slab(X0,z,X1,h[1]*SC3);z=h[3]*SC3}slab(X0,z,X1,F)}   // 물길 자리는 바닥을 파서 잔해가 물에 떨어지게(길 = 상자, 물 바닥 = 판)
 const AW=SIM.C.arena*SC3/2+1.2,AD=SIM.C.depth*SC3/2;for(const[x,z,ry]of[[AW,0,-Math.PI/2],[-AW,0,Math.PI/2],[0,AD+.9,Math.PI],[0,-AD-2.2,0]]){const b=new C.Body({mass:0,shape:new C.Plane()});b.position.set(x,0,z);b.quaternion.setFromEuler(0,ry,0);w.addBody(b)}   // 경기장 네 면 보이지 않는 벽: 잔해가 카메라 앞으로 굴러오지 않게
 if(B3.map&&B3.map.covers)for(const id in B3.map.covers)phyCover3(id,B3.map.covers[id]);return w}
function phyCover3(id,mc){const w=B3&&B3.phy,C=window.CANNON;if(!w||!mc||!mc.group)return;if(B3.phyCov[id]){w.removeBody(B3.phyCov[id]);delete B3.phyCov[id]}
 mc.group.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(mc.group);if(bx.isEmpty())return;const sz=bx.getSize(new T.Vector3()),c=bx.getCenter(new T.Vector3());if(sz.y<.05)return;
 const b=new C.Body({mass:0,shape:new C.Box(new C.Vec3(sz.x/2,sz.y/2,sz.z/2))});b.position.set(c.x,c.y,c.z);w.addBody(b);B3.phyCov[id]=b}
function chunkBody3(ch){const C=window.CANNON,w=phyWorld3();if(!w)return;const m=ch.m,p=m.position.clone(),q=m.quaternion.clone();
 m.position.set(0,0,0);m.quaternion.identity();m.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(m);m.position.copy(p);m.quaternion.copy(q);m.updateMatrixWorld(true);if(bx.isEmpty())return;
 const sz=bx.getSize(new T.Vector3()).clampScalar(.12,3),c=bx.getCenter(new T.Vector3());
 const mass=ch.mass||Math.min(25,Math.max(.4,sz.x*sz.y*sz.z*6)),vk=ch.mass?1:.6;/* 부위 조각은 hitKick3가 이미 실제 축척으로 계산, 나머지 조각은 실제 중력에 맞게 줄임 */const b=new C.Body({mass,linearDamping:.08,angularDamping:.25,sleepSpeedLimit:.25,sleepTimeLimit:.6});
 b.addShape(new C.Box(new C.Vec3(sz.x/2,sz.y/2,sz.z/2)),new C.Vec3(c.x,c.y,c.z));b.position.set(p.x,Math.max(p.y,.05),p.z);b.quaternion.set(q.x,q.y,q.z,q.w);
 if(ch.v)b.velocity.set(ch.v.x*vk,ch.v.y*vk,ch.v.z*vk);if(ch.r)b.angularVelocity.set(ch.r.x,ch.r.y,ch.r.z);w.addBody(b);ch.body=b;ch.born=B3.t||0}
function chunkAdd3(ch){B3.chunks.push(ch);chunkBody3(ch);
 const live=B3.chunks.filter(c=>c.body);if(live.length>PHY3.max){const old=live.find(c=>c.rubble)||live[0];chunkDel3(old);if(old.rubble){B3.scene.remove(old.m);B3.chunks=B3.chunks.filter(c=>c!==old)}else old.rest=1}}
function chunkDel3(ch){if(ch&&ch.body&&B3&&B3.phy)B3.phy.removeBody(ch.body);if(ch)ch.body=null}
function phyBlast3(x,y,z,r,pow){const w=B3&&B3.phy;if(!w||r<.6)return;for(const ch of B3.chunks){const b=ch.body;if(!b)continue;const dx=b.position.x-x,dy=b.position.y-y+.4,dz=b.position.z-z,d=Math.hypot(dx,dy,dz);if(d>r)continue;
 const k=pow*(1-d/r)*b.mass/(d+.3);b.wakeUp();b.applyImpulse(new window.CANNON.Vec3(dx*k*.6,Math.abs(dy)*k*.4+k*.5,dz*k*.6));b.angularVelocity.x+=(Math.random()-.5)*k*.4;b.angularVelocity.z+=(Math.random()-.5)*k*.4}}
const RUBM3=[];function rubbleMat3(){if(!RUBM3.length)for(const c of[0x5d636b,0x474c54,0x3a3f46])RUBM3.push(new T.MeshStandardMaterial({color:c,roughness:.92,metalness:.1,flatShading:true}));return RUBM3[Math.floor(Math.random()*RUBM3.length)]}
let RUBG3=null;function rubble3(mc,n){if(!window.CANNON||!phyWorld3())return;if(!RUBG3)RUBG3=new T.DodecahedronGeometry(.6,0);mc.group.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(mc.group);if(bx.isEmpty())return;
 const c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3()),top=Math.max(bx.max.y,1);
 for(let i=0;i<n;i++){const m=new T.Mesh(RUBG3,rubbleMat3()),s=.1+Math.random()*.2;m.scale.set(s*(1+Math.random()*.7),s*(.6+Math.random()*.4),s*(.7+Math.random()*.6));m.castShadow=true;m.layers.set(L3);
  m.position.set(c.x+(Math.random()-.5)*sz.x*.9,top*(.5+Math.random()*.5),c.z+(Math.random()-.5)*sz.z*.9+.2);m.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);
  const g=new T.Group();g.position.copy(m.position);m.position.set(0,0,0);g.quaternion.copy(m.quaternion);m.quaternion.identity();g.add(m);g.layers.set(L3);B3.scene.add(g);
  chunkAdd3({m:g,rubble:1,v:new T.Vector3((Math.random()-.5)*4,2+Math.random()*3.5,(Math.random()-.3)*1.6),r:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(9)})}}
function chunksTick3(dt){const w=B3.phy;if(w){w.step(PHY3.step,Math.min(dt,.1),4);for(const ch of B3.chunks){const b=ch.body;if(!b)continue;ch.m.position.set(b.position.x,b.position.y,b.position.z);ch.m.quaternion.set(b.quaternion.x,b.quaternion.y,b.quaternion.z,b.quaternion.w);
  if(b.position.y<-6){chunkDel3(ch);ch.m.visible=false}}}
 for(const ch of B3.chunks||[]){if(ch.rest||ch.body)continue;const m=ch.m;ch.v.y-=14*dt;m.position.addScaledVector(ch.v,dt);m.rotation.x+=ch.r.x*dt;m.rotation.y+=ch.r.y*dt;m.rotation.z+=ch.r.z*dt;
 if(m.position.y<.05){m.position.y=.05;if(Math.abs(ch.v.y)<1.5){ch.rest=1}else{ch.v.y*=-.3;ch.v.x*=.5;ch.v.z*=.5;ch.r.multiplyScalar(.5)}}}
 if(Math.random()<.3)for(const ch of B3.chunks||[])if(!ch.rubble&&Math.random()<.05)smoke3(ch.m.position.x,ch.m.position.y+.2,ch.m.position.z,1,.28,1)}
