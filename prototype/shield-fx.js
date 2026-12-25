/* 방패로 막는 연출과 방패 벽 — 개발 2팀, 2026-12-24 (윤호 "방패는 방어 특화", 기준 그림 "방패 벽")
   화면 전용. 승패 계산(battle-sim.js)이 낸 res 'block'(방패가 받음)과 bot.wall(앵커 록 중 방패 두 장을 맞물림)만 읽는다.
   assembly-3d.html arrive3가 SHFX.hit(f), move-fx.js가 SHFX.pose(기체 자세 다음)·SHFX.tick(매 화면)을 부른다.
   방패는 싸우는 내내 몸 앞을 가리고(cover, 2026-12-25 윤호 기준 사진), 방패에 맞을 탄이 발사되면 assembly-3d.html이 SHFX.raise(f)를 불러 닿기 전에 바짝 당겨 버팀. 끄기: 주소 &cover=0, 시험장 단추
   빛은 화면 전체 번쩍임 없이 짧은 선만 씀(move-fx.js의 빛줄기를 빌림) */
(function(){
const T=window.THREE;if(!T)return;
const SP0=window.ShieldPose;
const CFG={
 sparks:30,big:54,        // 막을 때 튀는 불꽃 수(보통, 큰 탄)
 rico:3,ricoBig:5,        // 튕겨 나가는 예광탄 줄기 수
 cyan:3,                  // 이만큼 막을 때마다 한 번 청록 섬광
 recoil:[.1,.3],          // 든 팔과 몸이 밀리는 거리(보통, 큰 탄)
 shake:[.16,.14],stop:.07,// 큰 탄만: 흔들림[초, 세기], 멈칫
 drag:{t:.5,lean:.2,sink:.1,kb:1.8}, // 큰 탄·근접을 막았을 때: 발 끌리는 시간, 버티며 뒤로 젖는 각, 낮추는 자세, 밀림(배)
 front:{rate:4,dist:.95,off:.02,near:9}, // 방패 한 장 + 유압 창: 상대가 near(m) 안이면 방패를 몸 앞에 세우고 그 옆으로 찌름
 cover:{on:new URLSearchParams(location.search).get('cover')!=='0'&&!(window.NEW3&&NEW3.all&&!NEW3.on('cover')),rate:4.5,hold:.7,up:[.06,.18],down:2.6, // 드는 빠르기(1초당). 막기: 버티는 시간, 당겨 붙이는 시간(짧은 탄~긴 탄), 푸는 빠르기
  turn:.5, // 옆에서 온 탄 쪽으로 돌리는 한계
  guard:{x:.12,y:0,z:.5,yaw:.2},carry:SP0.carry, // 상대를 봤을 때 / 걷거나 못 찾았을 때(몸에 바짝 붙여 듦, shield-pose.js): 든 팔 쪽 치우침, 높이, 가슴판과의 틈, 안쪽으로 비스듬한 각
  twin:{x:.49,y:0,z:.5,yaw:.05},                        // 두 장이면 몸 앞에서 나란히
  tuck:{x:-.08,y:.06,z:-.12},plant:{wait:.45,rate:3.2,gap:.16,see:.62,crouch:.3},   // 막는 순간 몸 쪽으로 당김 / 총·포만 든 기체가 이만큼(초) 서 있거나 앵커 록을 박으면 방패를 땅에 세우고 뒤에서 쏨: 다리와의 틈, 방패 위 끝이 가슴 높이의 이 몫보다는 위, 이족이 낮추는 무릎
  twist:.3,pull:.5,out:.5,                                    // 무기를 모두 팔에 들었으면 방패 쪽 어깨를 앞으로, 무기 든 팔은 팔꿈치를 뒤로 빼 방패 뒤에 두었다가 쏘는 동안(초)만 내밂
  lean:.12,sink:.1,push:[1.3,3.2],k:170,c:15,max:.13},   // 버티는 자세(숙임, 낮춤), 맞을 때 밀리는 세기(보통, 큰 탄), 팔의 되미는 힘·줄어듦, 가장 많이 밀리는 거리
 wall:{rate:3.5,dist:1.3} // 방패 벽: 세우는 빠르기(1초당), 몸 앞 거리(기체 크기 배율 곱함)
};
const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);
const OR=[1.35,.55,.14],WH=[1.3,1.1,.75],CY=[.08,.62,1.15];
const line=(p,v,o)=>window.MOVE3&&MOVE3.line(p,v,o);
const big=e=>e.kind==='대구경'||e.kind==='미사일';

function hit(f){const b=window.__B3&&window.__B3();if(!b||b.cine)return;const R=b.R[f.tw];if(!R||R.dead3)return;
  const e=f.e,p=f.to.clone(),d=f.to.clone().sub(f.from);d.y=0;if(d.lengthSq()<.01)return;d.normalize();
  const hv=big(e),back=d.clone().negate(),s=V(-d.z,0,d.x),hk=R.hk||1;
  for(let i=0,n=hv?CFG.big:CFG.sparks;i<n;i++){const a=rnd(-1.25,1.25),sp=rnd(4,hv?15:11);
    line(p.clone(),V(back.x*Math.cos(a)*sp+s.x*Math.sin(a)*sp,rnd(-2,hv?9:6),back.z*Math.cos(a)*sp+s.z*Math.sin(a)*sp),{life:rnd(.14,.42),w:hv?.045:.03,len:.085,g:15,col:i%3?OR:WH})}
  for(let i=0,n=hv?CFG.ricoBig:CFG.rico;i<n;i++){const q=(i%2?1:-1)*rnd(.3,1.1),dir=back.clone().multiplyScalar(Math.cos(q)).addScaledVector(s,Math.sin(q));dir.y=rnd(.1,.75);dir.normalize();
    line(p.clone().addScaledVector(dir,.3),dir.clone().multiplyScalar(rnd(17,26)),{life:rnd(.16,.3),w:hv?.075:.05,len:.075,g:5,col:i%2?WH:OR})}   // 튕겨 나가는 탄
  if(R.cv){R.cv.v+=CFG.cover.push[hv||e.kind==='근접'?1:0];R.cv.t=Math.max(R.cv.t,CFG.cover.hold)}   // 방패가 몸 쪽으로 밀렸다가 되밀음
  R.blocks=(R.blocks||0)+1;const cy=R.blocks%CFG.cyan===0,arm=(hv?.95:.6)*hk;
  for(let i=0;i<8;i++){const a=i/8*6.283+.2,dir=s.clone().multiplyScalar(Math.cos(a)).add(V(0,Math.sin(a),0)).normalize();
    line(p.clone().addScaledVector(dir,arm*.55),V(0,0,0),{life:.14,w:(i%2?.05:.09)*(hv?1.3:1),len:arm*(i%2?.6:1),dir,col:cy?CY:WH,a:.95})}   // 맞은 자리의 별 모양 섬광
  window.FEEL3&&FEEL3.puff&&FEEL3.puff(p.clone().addScaledVector(back,.25),back.clone().multiplyScalar(rnd(1,2.2)),rnd(.1,.16),.5,{pal:2,grow:2,drag:4,er0:.14,er1:.42,op:.6});
  if(strong()&&(hv||e.kind==='근접')){R.dgT=CFG.drag.t;R.dgD=d.clone();window.MELEE3.skid(R,d)}   // 받아 낸 충격에 발이 끌림
  R.kb&&R.kb.addScaledVector(d,CFG.recoil[hv?1:0]*(strong()&&hv?CFG.drag.kb:1));if(R.arms)for(const A of R.arms)if(A)A.jolt=Math.max(A.jolt||0,hv?1:.45);R.shk=Math.max(R.shk||0,hv||e.kind==='근접'?1:.45);R.shD=d;
  if(strong()&&e.kind==='근접'){for(let i=0;i<26;i++){const a=rnd(0,6.283),v=s.clone().multiplyScalar(Math.cos(a)).add(V(0,Math.sin(a),0));line(p.clone().addScaledVector(v,.2),v.multiplyScalar(rnd(7,16)).addScaledVector(back,rnd(1,5)),{life:rnd(.16,.36),w:.05,len:.09,g:9,col:i%3?WH:OR})}   // 근접을 막음: 방패 면을 따라 사방으로 튀는 불꽃
    window.FEEL3&&FEEL3.kick&&FEEL3.kick(.14,.18)}
  if(hv){window.FEEL3&&FEEL3.kick&&FEEL3.kick(...CFG.shake);b.stop=Math.max(b.stop||0,CFG.stop)}}

/* 방패 두 장: 무기 묶음 안의 'shield' 노드를 품은 것(팔 방패 모델) */
function pair(R){if(R.shOf!==R.root||R.shN==null||R.shN<2){R.shOf=R.root;const out=[];R.root&&R.root.traverse(o=>{if(o.name==='shield'&&o.parent&&o.parent.getObjectByName('latch_1'))out.push(o.parent)});R.shP=out.slice(0,2);R.shN=R.shP.length}return R.shN===2?R.shP:null}
function front(R,B,dt){pair(R);if(R.shN!==1||!R.guns.some(g=>g.mace&&g.mace.ram))return;if(!(B.hp.shield>0)){R.frK=0;return}
  const b=window.__B3(),F=b.R[R===b.R.A?'B':'A'],p=R.mirror.position,q=F&&F.mirror.position,want=!B.dead&&q&&!F.dead3&&Math.hypot(p.x-q.x,p.z-q.z)<CFG.front.near?1:0;let k=R.frK||0;if(!want&&k<=0)return;
  k=Math.max(0,Math.min(1,k+(want?1:-1)*CFG.front.rate*Math.max(0,dt)));R.frK=k;R.mirror.updateMatrixWorld(true);
  ShieldWall.dock(R.shP[0],null,R.mirror,Math.atan2(Math.cos(B.hT),Math.sin(B.hT)),k*k*(3-2*k),{dist:CFG.front.dist,scale:R.hk||1,off:CFG.front.off,drop:.2})}
/* 몸 앞을 가림: 방패 든 팔이 방패를 가슴과 관제 모듈 앞에 둠. 걸을 때는 몸 옆에 붙여 들고, 막을 때는 당겨 붙임. 팔이 없는 바디는 옆구리 받침에서 접이식 팔이 뻗어 나옴.
   방패의 가운데와 앞쪽은 부품 목록 sockets.guard에서 읽어, guard가 있는 방패는 모두 같은 동작이 붙음(없으면 모델 크기로 어림) */
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),SP=window.ShieldPose(T);
function shields(R){if(R.cvOf===R.root&&R.cvS)return R.cvS;R.cvOf=R.root;R.cvS=[];if(!R.shG||!R.bd||!window.RA)return R.cvS;R.mirror.updateMatrixWorld(true);
  const bd=R.bd.g,by=RA.P3.by,body=R.glb&&R.glb[0]&&SP.boxIn(R.glb[0].g,bd),head=R.glb&&R.glb[3]&&!R.glb[3].chunk&&SP.boxIn(R.glb[3].g,bd);if(!body||body.isEmpty())return R.cvS;
  for(const k in R.shG){const G=R.shG[k],w=G&&G.g.parent;if(!w||G.chunk||w.parent!==bd)continue;const sk=(by[G.name]||{}).sockets||{},gd=sk.guard;
    R.cvS.push(Object.assign(SP.read(G.g,w,gd),{k:+k,G,arm:R.arms&&R.arms[k]&&R.arms[k].gun&&R.arms[k].gun.g===w?R.arms[k]:null,home:null}))}
  const kb=R.slotK||1,two=R.cvS.length>1,X=CFG.cover;R.cvT=body.max.y;R.cvL=R.glb[1]&&!R.glb[1].chunk?SP.boxIn(R.glb[1].g,bd.parent):null;
  for(const s of R.cvS)SP.place(s,{kb,legs:R.spec.legs,body,head:head&&!head.isEmpty()?head:null,sets:[two?X.twin:X.guard,X.carry]});
  R.cvW=R.arms&&(R.spec.equip||[]).every((e,i)=>!R.guns[i]||R.cvS.some(s=>s.w===R.guns[i].g)||R.guns[i].arm)?1:0;   // 등에 진 무기가 있으면 몸을 틀지 않음(포구가 상대를 보게)
  return R.cvS}
const Y=V(0,1,0),mountAt=SP.mountAt;
/* 팔이나 옆구리 받침에서 방패 뒷면까지 잇는 지지대 */
function links(s,R,from,to){SP.link(s,R.bd.g,from,to,R.slotK||1)}
const NEW=()=>({k:0,t:0,rate:9,tk:0,ca:1,pl:0,st:0,hit:0,x:0,v:0,turn:0,to:0,F:[]});
/* 발사 순간(assembly-3d.html events3): 방패에 맞을 탄이면 닿기 전에 몸에 바짝 당겨 버팀. 했으면 true */
function raise(f){const b=window.__B3&&window.__B3(),X=CFG.cover;if(!X.on||!b||b.cine)return false;const R=b.R[f.tw],B=b.S[f.tw];if(!R||R.dead3||B.dead||!shields(R).length)return false;
  const c=R.cv||(R.cv=NEW()),fly=Math.max(0,f.t1-b.S.time||0);c.t=Math.max(c.t,fly+X.hold);c.rate=1/cl(fly*.8,...X.up);
  R.mirror.updateMatrixWorld(true);const p=R.bd.g.worldToLocal(f.from.clone());c.to=cl(ang(Math.atan2(p.x,p.z)),-X.turn,X.turn);
  c.F.push({f,j:V(rnd(-.35,.35),rnd(-.45,.45),0).multiplyScalar(R.hk||1)});return true}
const S1=R=>shields(R).some(s=>!s.G.chunk);
function dust(R,s,at){const p=R.bd.g.localToWorld(at.clone());p.y=(R.ey||0)+.08;for(let i=0;i<10;i++){const a=rnd(0,6.283);line(p.clone(),V(Math.cos(a)*rnd(1.5,4),rnd(.5,2.4),Math.sin(a)*rnd(1.5,4)),{life:rnd(.16,.34),w:.035,len:.07,g:14,col:i%3?OR:WH})}
  if(window.FEEL3&&FEEL3.puff)for(let i=0;i<4;i++)FEEL3.puff(p.clone(),V(rnd(-1.5,1.5),.3,rnd(-1.5,1.5)),rnd(.14,.22),.7,{pal:1,flat:.6,wide:1.3,drag:3,er0:.16,er1:.42,op:.6,grow:2.2})}
function rest(R){const c=R.cv;if(!c)return;for(const s of R.cvS||[]){if(s.home&&!s.arm){s.w.position.copy(s.home.p);s.w.quaternion.copy(s.home.q);s.home=null}links(s,R,null)}R.cv=null}
function cover(R,B,dt){const X=CFG.cover,want=X.on&&!B.dead&&B.hp.shield>0&&!B.wall&&!(R.wallK>0);let c=R.cv;if(!c){if(!want||!shields(R).length)return;c=R.cv=NEW()}
  if(!(dt>0))dt=0;const go=(v,to,r)=>v<to?Math.min(to,v+r*dt):Math.max(to,v-r*dt),hot=(c.t=Math.max(0,c.t-dt))>0;
  c.k=go(c.k,want?1:0,want&&hot?c.rate:X.rate);if(c.k<=0&&!want){rest(R);return}
  c.tk=go(c.tk,hot?1:0,hot?c.rate:X.down);c.ca=go(c.ca,!hot&&(B.cruise||window.__B3().S.over)?1:0,hot?c.rate:3);c.st=B.moving||B.boost||B.shove?0:c.st+dt;c.pl=go(c.pl,!R.guns.some(g=>g.mace)&&S1(R)&&(B.anchor&&B.anchor.ph==='on'||c.st>X.plant.wait&&!c.ca)?1:0,X.plant.rate);if(!hot)c.to=0;
  for(let n=Math.ceil(dt/.012),h=dt/(n||1),i=0;i<n;i++){c.v+=(-X.k*c.x-X.c*c.v)*h;c.x=cl(c.x+c.v*h,-.04,X.max)}c.turn+=(c.to-c.turn)*Math.min(1,dt*14);
  const S=shields(R),sm=k=>k*k*(3-2*k),e=sm(c.k),tk=1-(1-c.tk)**2,ca=sm(c.ca),pl=sm(c.pl),kb=R.slotK||1,q=new T.Quaternion(),tw=R.cvW&&S.length===1?S[0].sd*X.twist*e*(1-.5*ca):0,P={at:V(0,0,0),yaw:0},g=R.bd.g;let gy=0,gz=0;if(pl>0){R.crouch=(R.crouch||0)+(R.spec.legs==='이족'?X.plant.crouch*pl:0);const a=g.rotation.y,L=R.cvL;gy=-g.position.y;gz=L?Math.max(-L.min.z,L.max.z)*Math.abs(Math.cos(a))+Math.max(-L.min.x,L.max.x)*Math.abs(Math.sin(a)):0;if(R.spec.legs!=='캐터필러')gz=.55*kb}
  for(const s of S){if(s.G.chunk||!s.G.g.parent){links(s,R,null);continue}
    const turn=(c.turn+tw)*e,w=s.w;let from;const [u,h]=s.P;P.at.lerpVectors(u.at,h.at,ca);P.yaw=u.yaw+(h.yaw-u.yaw)*ca;
    P.at.x+=s.sd*X.tuck.x*tk*kb;P.at.y+=X.tuck.y*tk*kb;P.at.z+=(X.tuck.z*tk*(1-pl)-c.x)*kb;
    if(pl>0){P.at.y+=(Math.max(gy+s.h,R.cvT*X.plant.see-s.h)-P.at.y)*pl;P.at.z+=(Math.max(P.at.z,gz+X.plant.gap*kb)-P.at.z)*pl;if(pl>=1&&!c.hit){c.hit=1;dust(R,s,P.at)}}else c.hit=0;const to=mountAt(s,P,turn);
    if(s.arm){const A=s.arm,m=s.sol[0].map((v,i)=>v+(s.sol[1][i]-v)*ca);A.set(A.a+(m[0]-(c.x+.24*tk)*1.6-A.a)*e,A.p+(m[1]-A.p)*e,A.y+(m[2]+turn-A.y)*e);from=w.position.clone()}   // 밀리면 팔꿈치가 접힘
    else{if(!s.home)s.home={p:w.position.clone(),q:w.quaternion.clone()};else{w.position.copy(s.home.p);w.quaternion.copy(s.home.q)}from=s.home.p}
    q.setFromAxisAngle(Y,P.yaw+turn-s.N);w.position.lerp(to,e);w.quaternion.slerp(q,e);
    if(c.x>0)w.rotateX(-c.x*.5*e);links(s,R,c.k>.25?from:null,SP.back(s,P,turn))}
  if(tw)for(const A of R.arms)if(A&&!S.some(s=>s.arm===A)&&A.gun){A.out=A.gun.kick>.1?X.out:Math.max(0,(A.out||0)-dt);A.pu=(A.pu??1)+((A.out>0?.2:1)-(A.pu??1))*Math.min(1,dt*14);A.set(A.a-X.pull*A.pu*e,A.p,A.y+tw)}   // 무기 든 팔: 몸을 튼 만큼 되돌려 상대를 겨눔
  g.rotation.y-=tw;g.rotation.x+=(X.lean*tk-c.x*1.1)*e;g.position.y-=X.sink*tk*e*kb;
  if(c.F.length){R.mirror.updateMatrixWorld(true);const s=S.find(x=>!x.G.chunk),now=window.__B3().S.time;c.F=c.F.filter(o=>o.f.t1>now);   // 날아오는 탄의 닿는 자리를 옮겨 온 방패 위로
    if(s)for(const o of c.F)if(o.f.off)o.f.off.copy(s.w.localToWorld(s.C.clone().setY(s.cy)).add(o.j).sub(R.mirror.position))}}
/* 맞은 방패가 덜덜 떨림(시험장에서만): 방패 조각만 제자리에서 흔들고, 끝나면 원래 자리로 */
const strong=()=>window.MELEE3&&MELEE3.feel;
function rattle(R,dt){if(!(R.shk>0))return;if(!strong()){R.shk=0;return}if(R.shR!==R.root){R.shR=R.root;R.shS=[];R.root&&R.root.traverse(o=>{if(o.name==='shield')R.shS.push({o,p:o.position.clone(),q:o.quaternion.clone()})})}
  R.shk=Math.max(0,R.shk-dt*2.6);const k=R.shk*R.shk;for(const s of R.shS){s.o.position.copy(s.p);s.o.quaternion.copy(s.q);if(k>0){const t=R.shk*46;s.o.position.x+=Math.sin(t)*.09*k;s.o.position.y+=Math.sin(t*1.3)*.06*k;s.o.rotateX(Math.sin(t*.9)*.2*k);s.o.rotateZ(Math.cos(t*1.1)*.14*k)}}}
/* 막고 밀리는 동안: 무릎을 낮추고 버티며 두 발이 바닥을 긁어 불꽃과 흙먼지가 이어짐. 실제로 밀리는 거리는 계산이 정함 */
function drag(R,B,dt){if(!(R.dgT>0))return;R.dgT-=dt;if(B.dead)return;const k=Math.max(0,R.dgT/CFG.drag.t),g=R.mirror.position,d=R.dgD,s=V(-d.z,0,d.x),y=(R.ey||0)+.06;if(R.bd){R.bd.g.rotation.x-=CFG.drag.lean*k;R.bd.g.position.y-=CFG.drag.sink*k}
  R.dgN=(R.dgN||0)+dt*110*k;for(;R.dgN>=1;R.dgN--){const o=(Math.random()<.5?1:-1)*.55;line(V(g.x,y,g.z).addScaledVector(s,o+rnd(-.12,.12)).addScaledVector(d,rnd(-.5,.2)),d.clone().multiplyScalar(-rnd(2,7)).add(V(rnd(-1,1),rnd(.5,3),rnd(-1,1))),{life:rnd(.18,.4),w:.045,len:.08,g:14,col:Math.random()<.65?OR:WH});
    if(Math.random()<.16&&window.FEEL3&&FEEL3.puff)FEEL3.puff(V(g.x,y+.12,g.z).addScaledVector(s,o),d.clone().multiplyScalar(-rnd(.6,2)),rnd(.18,.3),rnd(.6,1),{pal:1,flat:.6,wide:1.3,drag:3,rise:.15,er0:.16,er1:.42,op:.75,grow:2.3})}}
function pose(R,B,dt){rattle(R,dt);if(B)drag(R,B,dt);if(!window.ShieldWall||!B)return;if(!R.wallK&&!B.wall&&!CFG.cover.on)front(R,B,dt);cover(R,B,dt);const want=B.wall&&!B.dead?1:0;let k=R.wallK||0;if(!want&&k<=0)return;
  const P=pair(R);if(!P)return;k=Math.max(0,Math.min(1,k+(want?1:-1)*CFG.wall.rate*Math.max(0,dt)));R.wallK=k;
  R.mirror.updateMatrixWorld(true);const hk=R.hk||1;ShieldWall.dock(P[0],P[1],R.mirror,Math.atan2(Math.cos(B.hT),Math.sin(B.hT)),k*k*(3-2*k),{dist:CFG.wall.dist,scale:hk});
  if(want&&k>=1&&!R.wallSaid){R.wallSaid=1;const b=window.__B3(),p=R.mirror.position;for(let i=0;i<22;i++){const a=rnd(0,6.283);line(V(p.x+Math.cos(a)*1.1,(R.ey||0)+.08,p.z+Math.sin(a)*1.1),V(Math.cos(a)*rnd(2,6),rnd(.6,3),Math.sin(a)*rnd(2,6)),{life:rnd(.2,.4),w:.03,len:.08,g:14,col:i%3?OR:WH})}
    b&&!b.cine&&window.FEEL3&&FEEL3.kick&&FEEL3.kick(.14,.1)}if(!want)R.wallSaid=0}

/* 머리 위 "방패 벽 · 내구 82%" */
let box=null;const tags={},P=new T.Vector3();
const css=document.createElement('style');css.textContent='.shfxTag{position:absolute;z-index:6;transform:translate(-50%,-100%);padding:3px 10px 5px;background:rgba(10,20,34,.82);border:1px solid rgba(95,224,208,.7);color:#dffaf6;font:600 13px/1.3 "IBM Plex Sans KR",sans-serif;white-space:nowrap;pointer-events:none}.shfxTag i{display:block;height:3px;margin-top:3px;background:#f2b134;transform-origin:0 50%}';
function tag(w,b,R,B){let el=tags[w];const on=R&&B&&B.wall&&!B.dead&&!b.cine&&B.max&&B.max.shield>0;if(!on){if(el)el.style.display='none';return}
  if(!el){el=tags[w]=document.createElement('div');el.className='shfxTag';el.append(document.createElement('span'),document.createElement('i'));if(!css.parentNode)document.head.append(css)}
  const host=b.ren.domElement.parentNode;if(el.parentNode!==host)host.append(el);
  P.copy(R.mirror.position);P.y+=(R.hk||1)*4.9;P.project(b.cam);if(P.z>1){el.style.display='none';return}
  const r=Math.max(0,Math.min(1,B.hp.shield/B.max.shield)),t='방패 내구도 '+Math.ceil(r*100)+'%',cv=b.ren.domElement;
  el.style.display='';el.style.left=(cv.offsetLeft+(P.x+1)/2*cv.clientWidth)+'px';el.style.top=(cv.offsetTop+(1-P.y)/2*cv.clientHeight)+'px';
  if(el.firstChild.textContent!==t){el.firstChild.textContent=t;el.lastChild.style.transform='scaleX('+r.toFixed(3)+')'}}
/* 방패 하나만 떨어지기 전에 벽 자세를 먼저 풀어 남은 한 장이 앞에 떠 있지 않게 */
function drop(R){if(R.cv)rest(R);const P=R.wallK>0&&pair(R);if(P)ShieldWall.dock(P[0],P[1],R.mirror,0,0);R.wallK=0;R.shOf=null}
function tick(b){if(!b||!b.R||!b.S)return;for(const w of['A','B']){const R=b.R[w],B=b.S[w];tag(w,b,R,B);
  if(R&&B&&R.shDrop&&R.shDrop.length)R.shDrop=R.shDrop.filter(d=>{if(!(B.hp[d.arm]>0))return true;d.back();R.shOf=null;R.cvS=null;return false})}}   // 그 팔을 고치면 방패도 다시 붙음
window.SHFX={CFG,hit,raise,rest,pose,drop,tick};
})();
