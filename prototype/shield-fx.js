/* 방패로 막는 연출과 방패 벽 — 개발 2팀, 2026-12-24 (윤호 "방패는 방어 특화", 기준 그림 "방패 벽")
   화면 전용. 승패 계산(battle-sim.js)이 낸 res 'block'(방패가 받음)과 bot.wall(앵커 록 중 방패 두 장을 맞물림)만 읽는다.
   assembly-3d.html arrive3가 SHFX.hit(f), move-fx.js가 SHFX.pose(기체 자세 다음)·SHFX.tick(매 화면)을 부른다.
   빛은 화면 전체 번쩍임 없이 짧은 선만 씀(move-fx.js의 빛줄기를 빌림) */
(function(){
const T=window.THREE;if(!T)return;
const CFG={
 sparks:30,big:54,        // 막을 때 튀는 불꽃 수(보통, 큰 탄)
 rico:3,ricoBig:5,        // 튕겨 나가는 예광탄 줄기 수
 cyan:3,                  // 이만큼 막을 때마다 한 번 청록 섬광
 recoil:[.1,.3],          // 든 팔과 몸이 밀리는 거리(보통, 큰 탄)
 shake:[.16,.14],stop:.07,// 큰 탄만: 흔들림[초, 세기], 멈칫
 drag:{t:.5,lean:.2,sink:.1,kb:1.8}, // 큰 탄·근접을 막았을 때: 발 끌리는 시간, 버티며 뒤로 젖는 각, 낮추는 자세, 밀림(배)
 front:{rate:4,dist:.95,off:.02,near:9}, // 방패 한 장 + 유압 창: 상대가 near(m) 안이면 방패를 몸 앞에 세우고 그 옆으로 찌름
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
/* 맞은 방패가 덜덜 떨림(시험장에서만): 방패 조각만 제자리에서 흔들고, 끝나면 원래 자리로 */
const strong=()=>window.MELEE3&&MELEE3.feel;
function rattle(R,dt){if(!(R.shk>0))return;if(!strong()){R.shk=0;return}if(R.shR!==R.root){R.shR=R.root;R.shS=[];R.root&&R.root.traverse(o=>{if(o.name==='shield')R.shS.push({o,p:o.position.clone(),q:o.quaternion.clone()})})}
  R.shk=Math.max(0,R.shk-dt*2.6);const k=R.shk*R.shk;for(const s of R.shS){s.o.position.copy(s.p);s.o.quaternion.copy(s.q);if(k>0){const t=R.shk*46;s.o.position.x+=Math.sin(t)*.09*k;s.o.position.y+=Math.sin(t*1.3)*.06*k;s.o.rotateX(Math.sin(t*.9)*.2*k);s.o.rotateZ(Math.cos(t*1.1)*.14*k)}}}
/* 막고 밀리는 동안: 무릎을 낮추고 버티며 두 발이 바닥을 긁어 불꽃과 흙먼지가 이어짐. 실제로 밀리는 거리는 계산이 정함 */
function drag(R,B,dt){if(!(R.dgT>0))return;R.dgT-=dt;if(B.dead)return;const k=Math.max(0,R.dgT/CFG.drag.t),g=R.mirror.position,d=R.dgD,s=V(-d.z,0,d.x),y=(R.ey||0)+.06;if(R.bd){R.bd.g.rotation.x-=CFG.drag.lean*k;R.bd.g.position.y-=CFG.drag.sink*k}
  R.dgN=(R.dgN||0)+dt*110*k;for(;R.dgN>=1;R.dgN--){const o=(Math.random()<.5?1:-1)*.55;line(V(g.x,y,g.z).addScaledVector(s,o+rnd(-.12,.12)).addScaledVector(d,rnd(-.5,.2)),d.clone().multiplyScalar(-rnd(2,7)).add(V(rnd(-1,1),rnd(.5,3),rnd(-1,1))),{life:rnd(.18,.4),w:.045,len:.08,g:14,col:Math.random()<.65?OR:WH});
    if(Math.random()<.16&&window.FEEL3&&FEEL3.puff)FEEL3.puff(V(g.x,y+.12,g.z).addScaledVector(s,o),d.clone().multiplyScalar(-rnd(.6,2)),rnd(.18,.3),rnd(.6,1),{pal:1,flat:.6,wide:1.3,drag:3,rise:.15,er0:.16,er1:.42,op:.75,grow:2.3})}}
function pose(R,B,dt){rattle(R,dt);if(B)drag(R,B,dt);if(!window.ShieldWall||!B)return;if(!R.wallK&&!B.wall)front(R,B,dt);const want=B.wall&&!B.dead?1:0;let k=R.wallK||0;if(!want&&k<=0)return;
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
  const r=Math.max(0,Math.min(1,B.hp.shield/B.max.shield)),t='방패 벽 · 내구 '+Math.ceil(r*100)+'%',cv=b.ren.domElement;
  el.style.display='';el.style.left=(cv.offsetLeft+(P.x+1)/2*cv.clientWidth)+'px';el.style.top=(cv.offsetTop+(1-P.y)/2*cv.clientHeight)+'px';
  if(el.firstChild.textContent!==t){el.firstChild.textContent=t;el.lastChild.style.transform='scaleX('+r.toFixed(3)+')'}}
/* 방패 하나만 떨어지기 전에 벽 자세를 먼저 풀어 남은 한 장이 앞에 떠 있지 않게 */
function drop(R){const P=R.wallK>0&&pair(R);if(P)ShieldWall.dock(P[0],P[1],R.mirror,0,0);R.wallK=0;R.shOf=null}
function tick(b){if(!b||!b.R||!b.S)return;for(const w of['A','B']){const R=b.R[w],B=b.S[w];tag(w,b,R,B);
  if(R&&B&&R.shDrop&&R.shDrop.length)R.shDrop=R.shDrop.filter(d=>{if(!(B.hp[d.arm]>0))return true;d.back();R.shOf=null;return false})}}   // 그 팔을 고치면 방패도 다시 붙음
window.SHFX={CFG,hit,pose,drop,tick};
})();
