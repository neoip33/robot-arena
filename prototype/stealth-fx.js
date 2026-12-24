/* 스텔스 몸(알바트로스)의 화면 — 개발 2팀, 2026-12-24 (윤호 "스텔스랑 양손무기도 보고싶은데"). 화면 전용
   읽는 것: 이벤트 stealth{who,on:1 숨음/0 드러남}, decoy{who,foe,x,y,ok,dur}(회피 대시 자리에 잔상), shot.res 'decoy'(잔상에 속아 쏜 탄, to/toY = 잔상 자리).
   계산이 꺼져 있으면(기본, 3탄) 이벤트가 없어 아무 일도 안 함.
   STEALTH3.mat(): 일렁이는 위장막 재질(sense-fx.js가 숨은 기체에 씌움) · aim(e): 속은 탄이 날아갈 자리 · hit(f): 그 탄이 잔상을 꿰뚫는 순간 · tick(b,dt): sense-fx.js가 부름 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={parts:{높음:44,보통:36,낮음:20},   // 잔상 하나에 쓰는 조각 수(큰 조각부터)
 op:.62,trail:2,trailLife:.38,               // 잔상 진하기, 대시 길을 따라 남는 옅은 잔상 수와 시간(낮음은 0)
 max:4};
const CY=[.25,1.15,1.05],WH=[1,1.1,1.1],V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),uT={value:0};
const w3=(x,y)=>{const C=window.RA.SIM.C;return[(x-C.arena/2)*.41,(y-C.depth/2)*.41]};
const line=(p,v,o)=>window.MOVE3&&MOVE3.line(p,v,o);
/* 가로 물결이 흘러내리는 반투명 청록. 빛 계산 없이 화면 좌표로만 일렁여 가벼움 */
function make(op){const m=new T.MeshBasicMaterial({color:0x5fe0d0,transparent:true,opacity:op,depthWrite:false});
 m.onBeforeCompile=sh=>{sh.uniforms.uT=uT;sh.fragmentShader='uniform float uT;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`float bd=.5+.5*sin(gl_FragCoord.y*.3+sin(gl_FragCoord.x*.05+uT*2.6)*2.2-uT*8.);
 float gl=step(.93,fract(sin(floor(gl_FragCoord.y*.12)*91.7+floor(uT*9.)*17.3)*437.5));
 diffuseColor.a*=.45+.75*bd+gl*.6;outgoingLight*=.75+.55*bd+gl;
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'cloak3';return m}
let cl=null,S0=null,ev=0,L=[];
function mat(){return cl||(cl=make(.3))}
/* 지금 자세 그대로의 껍질: 큰 조각만 골라 같은 모양(geometry)을 빌려 씀 */
function snap(b,R,op,life){const q=(window.__b3&&window.__b3.Q)||'보통',src=[];R.mirror.updateMatrixWorld(true);
 const add=o=>{const g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();src.push([g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis(),o])};
 if(R.bat&&R.bat.length)for(const{B,rec}of R.bat){if(B.userData.xray||B.material&&B.material.side===T.BackSide)continue;for(const r of rec)if(r.on)add(r.o)}
 else R.mirror.traverse(o=>{if(o.isMesh&&!o.isBatchedMesh&&o.visible&&!o.userData.xray&&!o.userData.team&&o.material.side!==T.BackSide)add(o)});
 src.sort((a,b)=>b[0]-a[0]);const seen=new Set(),g=new T.Group(),m=make(op);for(const[,o]of src){if(seen.has(o))continue;seen.add(o);if(seen.size>(CFG.parts[q]||36))break;const c=new T.Mesh(o.geometry,m);c.matrixAutoUpdate=false;c.matrix.copy(o.matrixWorld);c.layers.set(window.FEEL3&&FEEL3.L3||5);c.renderOrder=8;c.frustumCulled=false;g.add(c)}
 b.scene.add(g);const G={g,m,op,t:0,life,R,p:R.mirror.position.clone()};L.push(G);while(L.length>CFG.max*2)kill(L.shift());return G}
function kill(G){G.g.removeFromParent();G.m.dispose()}
function burst(p,n,k){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=V(Math.cos(a)*rnd(2,8)*k,rnd(-1,6)*k,Math.sin(a)*rnd(2,8)*k);line(p.clone().add(V(rnd(-.6,.6),rnd(-1.3,1.3),rnd(-.6,.6))),v,{life:rnd(.2,.5),w:rnd(.04,.09),len:.09,g:3,col:i%3?CY:WH})}}
const find=e=>{const[x,z]=w3(e.to,e.toY);return L.filter(G=>G.main&&Math.hypot(G.p.x-x,G.p.z-z)<2.5).pop()};
function aim(e){const[x,z]=w3(e.to,e.toY),G=find(e);return V(x+rnd(-.3,.3),(G?G.p.y:0)+rnd(1.4,2.3),z+rnd(-.3,.3))}
/* 속은 탄: 잔상을 그대로 꿰뚫고 지나감. 잔상은 찢기듯 흔들림 */
function hit(f){const G=find(f.e),p=f.to;burst(p.clone(),14,1);if(G){G.shake=.25;G.life=Math.min(G.life,G.t+.55);if(!G.said){G.said=1;return'잔상!'}}return null}
function tick(b,dt){const S=b&&b.S;if(!S||!b.R)return;uT.value+=dt;if(S!==S0){L.forEach(kill);L=[];S0=S;ev=0}
 for(;ev<S.events.length;ev++){const e=S.events[ev];if(e.type!=='stealth'&&e.type!=='decoy')continue;const R=b.R[e.who];if(!R||R.dead3||b.cine)continue;const p=R.mirror.position.clone().add(V(0,1.8*(R.hk||1),0));
  if(e.type==='stealth'){if(e.who==='B'&&S.A.spot===false)continue;
   if(e.on){for(let i=0;i<16;i++)line(p.clone().add(V(rnd(-1,1),rnd(-1.6,.6),rnd(-1,1))),V(0,rnd(2,5),0),{life:rnd(.25,.5),w:.05,len:.12,g:0,col:CY})}   // 숨음: 빛줄기가 위로 훑고 사라짐
   else if(S.time>.3){burst(p,34,1);snap(b,R,.8,.32).grow=.5;window.BLAST3&&BLAST3.glow&&BLAST3.glow(p,CY,1.6,2.2,.22)}}   // 드러남: 위장막이 터지듯 벗겨짐
  else{const G=snap(b,R,CFG.op,e.dur||1.5);G.main=1;burst(p,12,.7);R.ghT=window.__b3&&window.__b3.Q==='낮음'?0:CFG.trail;R.ghN=.09}}
 for(const w of['A','B']){const R=b.R[w];if(R&&R.ghT>0&&(R.ghN-=dt)<=0){R.ghT--;R.ghN=.1;snap(b,R,.34,CFG.trailLife)}}
 L=L.filter(G=>{G.t+=dt;if(G.t>=G.life||G.R!==b.R.A&&G.R!==b.R.B){kill(G);return false}const u=G.t/G.life;G.m.opacity=G.op*(G.main?Math.min(1,(1-u)*2.2):1-u);G.shake=Math.max(0,(G.shake||0)-dt);const s=G.shake*.5;G.g.position.set(s*rnd(-1,1),0,s*rnd(-1,1));
  if(G.grow){const k=1+G.grow*u*.35;G.g.scale.setScalar(k);G.g.position.set(-G.p.x*(k-1),-(G.p.y+1.6)*(k-1),-G.p.z*(k-1))}return true})}
window.STEALTH3={CFG,mat,aim,hit,tick,list:()=>L};
})();
