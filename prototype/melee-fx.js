/* 근접무기별 휘두르는 자취와 닿는 순간 — 개발 2팀, 2026-12-24 (윤호 "근접 무기마다 공격속도·특성 차별"). 화면 전용
   MELEE3.trail(b,g,on): 이번 화면의 날 위치를 자취에 더함 · MELEE3.tick(b,dt): 자취를 옅게 · MELEE3.hit(f,p,d): move-fx.js smash()가 부름 · MELEE3.burn(g,dt): 플라즈마가 닿아 있는 동안 */
(function(){
const T=window.THREE;if(!T)return;
/* 날의 안쪽·바깥쪽 끝(elbow 노드 기준). col 자취 색, a 진하기, keep 남는 시간. stop 멈칫(배), shake 흔들림(배), sparks 불꽃(배), say 큰 글자 */
const CFG={
 sword: {in:[.55,.6], out:[1.22,1.34],col:[1,.42,.1], a:.85,keep:.16,stop:.45,shake:.5,sparks:.7,say:'베었다!'},
 axe:   {in:[1.2,.45],out:[1.72,1.2], col:[.9,.93,1], a:.5, keep:.14,stop:1.25,shake:1.15,sparks:1.1,say:'찍었다!'},
 mace:  {in:[.7,.7],  out:[1.42,1.38],col:[.85,.82,.78],a:.32,keep:.14,stop:1.6,shake:1.5,sparks:1.3,say:'철퇴 직격!'},
 plasma:{in:[.8,.8],  out:[1.2,1.22], col:[.2,1,.82], a:.4, keep:.1, stop:.35,shake:.35,sparks:.3,push:.15,say:'장갑 용해!'},
 lance:  {stop:1.5,shake:1.5,sparks:1.5,push:1.5,say:'꿰뚫었다!'},
 halberd:{in:[1.5,.1],out:[2.62,-.35],col:[.9,.93,1],a:.5,keep:.15,stop:1.2,shake:1.15,sparks:1.1,say:'갈랐다!'},
 sweep:  {in:[1.1,0],out:[2.5,-.55],col:[1,.55,.18],a:.62,keep:.24,stop:1,shake:1.1,sparks:1.2,say:'휩쓸었다!'},
 ram:   {stop:1,shake:1,sparks:1,say:'밀어냈다!'}};
/* 무기별 손맛 표 [윤호 2026-12-24 15:44 지시문]: t 멈칫(초), punch 카메라가 앞으로 툭(0이면 없음), push 밀려남(배), reel 상체 젖혀짐(배). 도탄이면 멈칫 0.6배, 나머지는 약하게.
   big = 양손 무기만(윤호 2026-12-25 "붙고나서도 데미지가 너무약해"): 뚫었을 때 흔들림·파편·불똥에 곱하고, 맞은 자리 뒤로 장갑 조각이 뿜어져 나감
   지금은 시험장에서만 켜짐(윤호가 해 보고 확인하면 3탄에도) */
const FEEL={sword:{t:.04,punch:0,push:.5,reel:.8},axe:{t:.04,punch:.6,push:.7,reel:1},mace:{t:.1,punch:1.5,push:1.2,reel:1.5},plasma:{t:.03,punch:0,push:.15,reel:.6},
 ram:{t:.07,punch:.9,push:1.8,reel:1.7},lance:{t:.17,punch:2.3,push:3,reel:2.6,big:1.5},thrust:{t:.09,punch:1.3,push:1.5,reel:1.7,big:1},chop:{t:.14,punch:2,push:1.2,reel:2.1,big:1.25},sweep:{t:.13,punch:1.7,push:1.6,reel:2,big:1.25}};
let feelOn=/[?&](lab|feel)=?/.test(location.search);
function heavy(f){if(!feelOn||!f.gn||!f.gn.mace)return null;const s=f.gn.mace.style||'ram';return FEEL[s==='halberd'?(f.gn.hb==='chop'?'chop':'thrust'):s]||null}
/* 세게 밀려날 때 발밑이 긁힘: 두 발 자리에서 불꽃과 먼지가 밀리는 쪽 반대로 */
function skid(R,d){const g=R.mirror.position,y=(R.ey||0)+.08,s=V(-d.z,0,d.x);for(let i=0;i<22;i++){const o=(i%2?1:-1)*.55;line(V(g.x,y,g.z).addScaledVector(s,o).addScaledVector(d,rnd(-.4,.5)),d.clone().multiplyScalar(-rnd(3,9)).add(V(rnd(-1,1),rnd(.5,3),rnd(-1,1))),{life:rnd(.2,.45),w:.045,len:.08,g:14,col:i%3?OR:WH})}
 for(let i=0;i<6;i++)puff(V(g.x,y+.1,g.z).addScaledVector(s,(i%2?1:-1)*.6),d.clone().multiplyScalar(-rnd(1,3)),rnd(.16,.26),rnd(.5,.8),{pal:1,flat:.6,wide:1.3,drag:3,rise:.1,er0:.16,er1:.42,op:.75,grow:2.3})}
const N=28,V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),PL=[.25,1,.8],WH=[1,1,.95],OR=[1.2,.6,.15];
const line=(p,v,o)=>window.MOVE3&&MOVE3.line(p,v,o),puff=(...a)=>window.FEEL3&&FEEL3.puff&&FEEL3.puff(...a);
const live=[];let melts=[];
function ribbon(b,g){if(g.rib&&g.ribB===b)return g.rib;const G=new T.BufferGeometry(),P=new Float32Array(N*6),C=new Float32Array(N*8),I=[];for(let i=0;i<N-1;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}
 G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(C,4));G.setIndex(I);
 const m=new T.Mesh(G,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,forceSinglePass:true}));m.frustumCulled=false;m.renderOrder=6;m.layers.set(window.FEEL3&&FEEL3.L3||5);b.scene.add(m);
 g.ribB=b;g.rib={m,G,P,C,L:[],g,b};live.push(g.rib);return g.rib}
/* 휘두르는 동안 한 화면에 여러 번 불러도 됨(빠른 칼도 자취가 꺾이지 않게) */
function trail(b,g){const c=CFG[g.mace.style];if(!c||!c.out)return;const r=ribbon(b,g),e=g.mace.two?g.g:g.mace.parts.elbow;e.updateWorldMatrix(true,false);
 const gw=g.mace.grow||1;r.L.push({i:V(c.in[0]*gw,c.in[1],0).applyMatrix4(e.matrixWorld),o:V(c.out[0]*gw,c.out[1],0).applyMatrix4(e.matrixWorld),t:0});if(r.L.length>N)r.L.shift()}
/* 녹은 자리: 무기가 떨어진 뒤에도 상대 몸에 붙어 청록으로 달아올랐다가 주황 쇳물로 식으며 흘러내림 */
function melt(dt){melts=melts.filter(m=>(m.t-=dt)>0&&!m.R.dead3&&m.R.mirror.parent);for(const m of melts){if(!m.R.mirror.visible)continue;const u=m.t/m.T,p=m.R.mirror.position.clone().add(m.off);m.n+=dt*(20+60*u);for(;m.n>=1;m.n--){const hot=Math.random()<u;
 line(p.clone().add(V(rnd(-.3,.3),rnd(-.35,.2),rnd(-.3,.3))),V(rnd(-.6,.6),rnd(-1.5,.6),rnd(-.6,.6)),{life:rnd(.4,.8),w:rnd(.07,.14),len:.05,g:9,col:hot?PL:OR});if(Math.random()<(feelOn?.4:.1))puff(p.clone(),V(rnd(-.5,.5),rnd(1.2,2.6),rnd(-.5,.5)),feelOn?rnd(.24,.4):rnd(.14,.22),rnd(.5,feelOn?1.2:.8),{pal:feelOn?4:2,grow:2,drag:2,er0:.18,er1:.45,op:.45})}
 if((m.g-=dt)<=0&&window.BLAST3&&BLAST3.glow){m.g=.08;BLAST3.glow(p,u>.45?PL:OR,.9,1.5*u+.3,.14)}}}
function tick(b,dt){melt(dt);dentTick(b,dt);for(let k=live.length-1;k>=0;k--){const r=live[k];if(r.b!==b||!r.g.g.parent){r.m.removeFromParent();r.G.dispose();r.m.material.dispose();r.g.rib=null;live.splice(k,1);continue}
 const c=CFG[r.g.mace.style];r.L=r.L.filter(p=>(p.t+=dt)<c.keep+dt);const n=r.L.length;r.m.visible=n>1;if(n<2){r.L.length=0;continue}
 r.L.forEach((p,j)=>{const f=Math.max(0,1-p.t/c.keep)*(j/(n-1)),q=j*6,w=j*8;p.i.toArray(r.P,q);p.o.toArray(r.P,q+3);for(let s=0;s<2;s++){r.C[w+s*4]=c.col[0];r.C[w+s*4+1]=c.col[1];r.C[w+s*4+2]=c.col[2];r.C[w+s*4+3]=c.a*f*(s?1:.15)}});
 r.G.setDrawRange(0,(n-1)*6);r.G.attributes.position.needsUpdate=r.G.attributes.color.needsUpdate=true}}
function hit(f,p,d,pen){const st=f.gn&&f.gn.mace.style,s=V(-d.z,0,d.x);
 if(st==='sword'){   // 베인 자리에 달아오른 긴 금, 불똥이 베는 쪽으로
  const v=f.gn.sv<0?-1:1,c=s.clone().multiplyScalar(-v*.7).add(V(0,-.7,0)).normalize();line(p.clone().addScaledVector(c,1.1),V(0,0,0),{life:.26,w:.09,len:2.2,dir:c,col:OR,a:1});line(p.clone().addScaledVector(c,.9),V(0,0,0),{life:.14,w:.04,len:1.8,dir:c,col:WH,a:1});
  for(let i=0;i<16;i++)line(p.clone().addScaledVector(c,rnd(-.8,.8)),c.clone().multiplyScalar(rnd(5,12)).addScaledVector(d,rnd(-3,2)).add(V(0,rnd(0,4),0)),{life:rnd(.2,.45),w:.035,len:.08,g:18,col:OR})}
 else if(st==='lance'||st==='halberd'&&f.gn.hb==='thrust'){   // 꿰뚫고 뒤로 빠져나가는 줄기와 고리
  const n=st==='lance'?26:14;for(let i=0;i<n;i++)line(p.clone().addScaledVector(d,rnd(.2,1)),d.clone().multiplyScalar(rnd(9,22)).add(V(rnd(-2.5,2.5),rnd(-1.5,3),rnd(-2.5,2.5))),{life:rnd(.2,.5),w:rnd(.04,.09),len:.09,g:9,col:i%3?OR:WH});line(p.clone().addScaledVector(d,1.2),V(0,0,0),{life:.18,w:st==='lance'?.3:.16,len:st==='lance'?4:2.6,dir:d.clone(),col:WH,a:1});if(pen&&window.FEEL3&&FEEL3.shards)FEEL3.shards(p,d.clone(),st==='lance'?12:6)}
 else if(st==='sweep'){   // 옆으로 길게 갈라진 금, 불똥이 베는 쪽(왼쪽)으로
  const o=window.__B3&&window.__B3(),sg=o&&o.R[f.e.who].mirror.scale.x<0?-1:1,c=s.clone().multiplyScalar(-sg);line(p.clone(),V(0,0,0),{life:.28,w:.11,len:3.4,dir:c,col:OR,a:1});line(p.clone(),V(0,0,0),{life:.15,w:.05,len:3,dir:c,col:WH,a:1});for(let i=0;i<30;i++)line(p.clone().addScaledVector(c,rnd(-1.2,1)),c.clone().multiplyScalar(rnd(6,17)).addScaledVector(d,rnd(-2,3)).add(V(0,rnd(0,4),0)),{life:rnd(.22,.5),w:.045,len:.085,g:16,col:i%4?OR:WH})}
 else if(st==='axe'||st==='halberd'){  // 갈라지며 큰 조각이 위로 튐
  line(p.clone().add(V(0,1,0)),V(0,0,0),{life:.16,w:.12,len:2,dir:V(0,1,0),col:WH,a:1});if(pen&&window.FEEL3&&FEEL3.shards)FEEL3.shards(p,V(-d.x*.3,.9,-d.z*.3),9)}
 else if(st==='plasma'){const b=window.__B3&&window.__B3(),R=b&&b.R[f.tw];if(R&&pen){if(melts.length>3)melts.shift();melts.push({R,off:p.clone().sub(R.mirror.position),t:feelOn?1.8:1.1,T:feelOn?1.8:1.1,n:0,g:0})}}
 else if(st==='mace'){ // 바닥까지 울림
  if(feelOn&&(pen||f.e.melt||f.e.crush))crush(f,p,d);
  for(let i=0;i<10;i++){const a=i/10*6.28,v=V(Math.cos(a),0,Math.sin(a));puff(V(p.x,.15,p.z).addScaledVector(v,.6),v.multiplyScalar(rnd(6,9)),rnd(.16,.26),rnd(.5,.8),{pal:1,flat:.5,wide:1.4,drag:3.6,rise:.1,er0:.16,er1:.42,op:.75,grow:2.4})}}}
/* 철퇴 [윤호 2026-12-24 16:07 "장갑파괴 특화"]: 맞은 판이 우그러져 검게 패이고, 뜯긴 장갑판이 날아감. 패인 자국은 그 경기 내내 몸에 남음(기체마다 5개까지) */
let DG=null;const dents=[],RC=new T.Raycaster();
function surface(R,p,d){const L=[];RC.set(p.clone().addScaledVector(d,-1.6),d);RC.far=3.6;const c=V(0,0,0),t=o=>{const g=o.geometry;if(!g||o.userData.xray)return;if(!g.boundingSphere)g.computeBoundingSphere();c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);if(RC.ray.distanceToPoint(c)>g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis())return;o.raycast(RC,L)};
 if(R.bat)for(const{B,rec}of R.bat){if(B.userData.xray||B.material.side===T.BackSide)continue;for(const r of rec)if(r.on)t(r.o)}L.sort((a,b)=>a.distance-b.distance);return L[0]||null}
function dentGeo(){const g=new T.IcosahedronGeometry(1,1),q=g.attributes.position,v=V(0,0,0);for(let i=0;i<q.count;i++){v.fromBufferAttribute(q,i);const k=1+.2*Math.sin(v.x*7+v.y*5)*Math.cos(v.z*6-v.x*3);q.setXYZ(i,v.x*k,v.y*k,v.z*.3*k)}g.computeVertexNormals();return g}
function crush(f,p,d){const b=window.__B3&&window.__B3(),R=b&&b.R[f.tw];if(!R||R.dead3)return;const mm=f.e.crush||f.e.melt||0,h=surface(R,p,d.clone().normalize()),q=h?h.point:p;
 if(window.FEEL3&&FEEL3.shards){FEEL3.shards(q,d.clone().multiplyScalar(-.6).add(V(0,.7,0)),mm?16:10);FEEL3.shards(q,V(-d.z,.5,d.x),6)}
 for(let i=0;i<26;i++){const a=i/26*6.28,u=V(-d.z*Math.cos(a),Math.sin(a),d.x*Math.cos(a));line(q.clone().addScaledVector(u,.25),u.multiplyScalar(rnd(5,13)).addScaledVector(d,-rnd(1,4)),{life:rnd(.2,.5),w:.05,len:.09,g:12,col:i%3?OR:WH})}   // 판이 우그러지며 가장자리로 터져 나오는 불꽃
 if(h){DG=DG||dentGeo();const o=h.object.parent&&h.object,m=new T.Mesh(DG,new T.MeshToonMaterial({color:0x23262c,emissive:0xff6a1a,emissiveIntensity:1.6}));if(!o)return;const s=.34*(R.hk||1)*(mm?1.15:1),n=h.face?h.face.normal.clone().transformDirection(h.object.matrixWorld):d.clone().negate();if(n.dot(d)>0)n.negate();
  m.position.copy(q);m.quaternion.setFromUnitVectors(V(0,0,1),n);m.rotateZ(rnd(0,6));m.scale.setScalar(s);m.layers.set(window.FEEL3&&FEEL3.L3||5);m.userData.outline=1;b.scene.add(m);R.mirror.updateMatrixWorld(true);let k=o;while(k.parent&&k.parent!==R.mirror&&!(k.children.length>1))k=k.parent;k.attach(m);dents.push({m,R,t:0});const own=dents.filter(x=>x.R===R);if(own.length>5)rub(own[0])}}
function rub(x){x.m.removeFromParent();x.m.material.dispose();const i=dents.indexOf(x);if(i>=0)dents.splice(i,1)}
function dentTick(b,dt){for(const x of dents.slice()){if(x.R!==b.R.A&&x.R!==b.R.B){rub(x);continue}if(x.t<1.6){x.t+=dt;x.m.material.emissiveIntensity=Math.max(0,1.6*(1-x.t/1.6))}}}
/* 플라즈마: 닿아 있는 동안 청록 불꽃과 녹아 흘러내리는 쇳물 */
function burn(b,g,tg,dt){const e=g.mace.parts.elbow,p=V(1.25,1.27,0).applyMatrix4(e.matrixWorld),q=tg.mirror.position;if(Math.hypot(p.x-q.x,p.z-q.z)>1.9*(tg.hk||1))return;   // 이미 떨어졌으면 허공을 지지지 않음
 g.bn=(g.bn||0)+dt*110;for(;g.bn>=1;g.bn--){
 line(p.clone(),V(rnd(-5,5),rnd(-1,6),rnd(-5,5)),{life:rnd(.14,.34),w:.055,len:.09,g:12,col:Math.random()<.7?PL:WH});
 if(Math.random()<.45)line(p.clone().add(V(rnd(-.25,.25),rnd(-.3,.1),rnd(-.25,.25))),V(rnd(-.5,.5),rnd(-1,.4),rnd(-.5,.5)),{life:rnd(.45,.85),w:.12,len:.05,g:9,col:Math.random()<.5?PL:OR});
 if(Math.random()<.12)puff(p.clone(),V(rnd(-.4,.4),rnd(1,2),rnd(-.4,.4)),rnd(.14,.22),rnd(.5,.8),{pal:feelOn?4:2,grow:2,drag:2,er0:.18,er1:.45,op:.5})}
 window.BLAST3&&BLAST3.glow&&(g.bg=(g.bg||0)-dt)<=0&&(g.bg=.07,BLAST3.glow(p,PL,1.1,1.7,.12))}
/* 지금 날이 있는 자리(바깥 끝에서 조금 안쪽) */
function tip(g){if(g.mace.two){const m=g.mace.parts.mace;m.updateWorldMatrix(true,false);return m.getWorldPosition(V(0,0,0))}const c=CFG[g.mace.style],e=g.mace.parts.elbow;e.updateWorldMatrix(true,false);return V(c.in[0]+(c.out[0]-c.in[0])*.75,c.in[1]+(c.out[1]-c.in[1])*.75,0).applyMatrix4(e.matrixWorld)}
/* 양손 무기의 뒤쪽 분사: 무기 뒤로 뿜는 불줄기(랜스는 크게) */
function jet(g,k,dt){const j=g.mace.parts.elbow,m=g.mace.parts.mace;j.updateWorldMatrix(true,false);m.updateWorldMatrix(true,false);const p=j.getWorldPosition(V(0,0,0)),d=p.clone().sub(g.mace.style==='lance'?m.getWorldPosition(V(0,0,0)):g.g.getWorldPosition(V(0,0,0))).normalize(),L=g.mace.style==='lance'?1:.5;if(g.mace.style!=='lance')d.set(0,1,0);
 for(const[w,l,c]of[[.42,1.9,OR],[.2,1.2,WH]])line(p.clone().addScaledVector(d,l*L*k*.5),V(0,0,0),{life:.05,w:w*L*k*rnd(.8,1.15),len:l*L*k*rnd(.85,1.15),dir:d.clone(),col:c,a:.95});
 for(let i=Math.round(dt*90*k*L);i-->0;)line(p.clone(),d.clone().multiplyScalar(rnd(5,12)).add(V(rnd(-1.4,1.4),rnd(-1.2,1.2),rnd(-1.4,1.4))),{life:rnd(.16,.36),w:.045,len:.06,g:3,col:OR});if(L===1&&Math.random()<dt*22*k)puff(p.clone().addScaledVector(d,.8),d.clone().multiplyScalar(rnd(2,4)),rnd(.16,.26),rnd(.4,.7),{pal:2,grow:2.4,drag:3,er0:.15,er1:.45,op:.55})}
window.MELEE3={CFG,FEEL,heavy,skid,get feel(){return feelOn},set feel(v){feelOn=!!v},trail,tip,tick,hit,burn,jet};
})();
