/* 등장·라운드·격파·승리 장면의 매 프레임
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 매 프레임 연출: 로봇·폭발을 움직이고 카메라 자리를 돌려줌(null이면 평소 카메라) ── */
// 키 큰 보스가 주인공인 컷(등장·파괴): 보통 키에 맞춘 카메라를 기체 발밑 기준으로 키 배수만큼 물려, 보통 기체와 같은 구도로 보이게
function tallCam3(c,ov){if(!ov||c.titan||!/^(entry|kill|final)$/.test(c.k))return ov;const R=B3.R[c.k==='final'&&c.won&&c.t>=3.5?(c.w==='A'?'B':'A'):c.w],hk=R&&R.hk||1,ey=c.k!=='entry'&&R&&R.ey||0;if(ey>.01){const V=new T.Vector3(0,ey,0);ov={...ov,pos:ov.pos.clone().add(V),look:ov.look.clone().add(V)}}   // 옥상에서 끝난 판: 같은 구도를 옥상 높이로 올림
 if(hk===1)return ov;
 const k=1+(hk-1)*(c.k==='entry'?1:Math.min(1,c.t/.4)),o=R.mirror.position.clone().setY(0),f=v=>v.clone().sub(o).multiplyScalar(k).add(o);return{pos:f(ov.pos),look:f(ov.look)}}
const RSND3='round';   // 라운드 시작 소리. 예전 권투 종과 "Fight!"로 되돌리려면 'round.old'
function cineTick3(c,dt){const b=B3,S=b.S,K=b.cam.aspect<1?1.9:1;const once=(k,t)=>{if(c.t>=t&&!c.fired[k]){c.fired[k]=1;return true}return false};const std=stdCam3();
 if(c.k==='round'&&once('snd',0))SND.play(RSND3,{all:true,gap:.9});
 if(c.k==='entry'&&once('snd',0)&&!(c.w==='B'&&(b.R.B.hk||1)>1.4))SND.play('intro');   // 보스는 자기 소리(으르렁)로 시작. 등장 컷은 기체가 화면 가운데라 좌우로 안 치우침
 if(c.k==='round'&&window.CUT3)return CUT3.round(c,std);
 if(c.k==='round'){const hi={pos:new T.Vector3(0,12,14),look:new T.Vector3(0,.6,0)};if(c.t<.7)return hi;const e=ease((c.t-.7)/.6);return{pos:hi.pos.lerp(std.pos,e),look:hi.look.lerp(std.look,e)}}
 if(c.k==='entry'){const R=b.R[c.w],B=S[c.w],side=SIDE3(c.w),[x,z]=w3(B.x,B.y),cat=R.spec.legs==='캐터필러',quad=R.spec.legs==='4족';
  if(window.ENTRY3)return ENTRY3.play(c,dt,{b,R,x,z,side});   // 등장 콘티(entry-cut.js). 아래는 그 파일이 없을 때의 예전 등장
  if(cat){const e=ease(Math.min(1,c.t/.8));R.dx=-side*(1-e)*8;R.dropY=0;R.rolling=c.t<.8;if(c.t<.8&&Math.random()<.5)smoke3(x+R.dx-side*1.1,.25,z,0,.4,.8);if(once('land',.8)){SND.play('land',{pan:pan3(c.w)});b.shake=.25;for(let i=0;i<10;i++)smoke3(x+(Math.random()-.5)*1.4,.2,z+(Math.random()-.5)*.5,0,.45,.9)}}
  else{const t0=quad?.1:0,q=Math.max(0,Math.min(1,(c.t-t0)/(.55-t0)));R.dropY=quad?Math.sin(q*Math.PI)*3+(1-q)*4:(1-q*q)*14;R.dx=quad?-side*(1-q)*5:0;
   if(!quad&&c.t<.55&&b.beam){b.beam.visible=true;b.beam.position.set(x,8,z);b.beam.material.opacity=.09*(1-c.t/.6)}
   if(once('land',.55)){SND.play('land',{pan:pan3(c.w)});if(b.beam)b.beam.visible=false;b.shake=.45;light3({x,y:.5,z},0xffd08a,9,.3);b.bloomDip=.5;
    for(let i=0;i<26;i++){const a=i/26*6.28;part3(P3S,{x:x+Math.cos(a)*.4,y:.15,z:z+Math.sin(a)*.25,vx:Math.cos(a)*3.2,vy:.15,vz:Math.sin(a)*1.8,g:0,t:0,life:.9,size:.4,grow:1.6,col:[[.7,.74,.8],[.4,.44,.5]],a:.45})}burst3(x,.1,z,14,'spark')}}
  const hp=R.hd.getWorldPosition(new T.Vector3());R.eyeK=c.t<.8?0:Math.min(1,(c.t-.8)/.12);if(once('eyes',.8)){light3(hp,0xff9a40,8,.2);bark3(c.w,c.sit,true)}
  // 등장 카메라: 기본 시점에서 들어오는 기체 쪽으로 살짝만 당김(두 기체 모두 화면 안, 2026-12-21 윤호 지적 "시작 카메라가 등 뒤에 붙어 화면을 가림")
  const push=Math.sin(Math.min(1,c.t/Math.max(.6,c.dur))*Math.PI)*.12,pan=Math.sin(Math.min(1,c.t/Math.max(.6,c.dur))*Math.PI)*.18;
  const pos=std.pos.clone();pos.x+=(x-std.look.x)*pan;pos.lerp(new T.Vector3(pos.x,std.look.y,0),push);const look=std.look.clone();look.x+=(x-std.look.x)*pan*1.2;look.y+=R.dropY*.15;
  if(c.t>1.1&&once('rest2',1.1)){R.dx=0;R.dropY=0;R.rolling=false}return window.CUT3?CUT3.entry(c,R,x,z,side,K,camGuard3):{pos,look}}
 if(c.k==='kill'||c.k==='final'){const R=b.R[c.w],f=R.mirror.position.clone(),side=f.x<0?-1:1,fin=c.k==='final',W=b.R[c.w==='A'?'B':'A'];
  if(fin&&c.won&&S[c.w].b.tall&&window.BOSSFX&&SIM.C.titan&&SIM.C.titan.on){const q=BOSSFX.fall(c,R,W.dead3?null:W,K,camBoxes3(),S[c.w],camGuard3);if(q)return q}   // 큰 보스: 조각나지 않고 무릎 꿇고 쓰러짐
  if(fin&&c.t<.5){b.slow=.3;if(once('flash',0)){const p=partPoint(R,0);boom3(p.x,p.y,p.z,.9,c.kind);light3(p,0xffffff,90,.3);b.whiteT=.2}}else b.slow=window.CUT3?CUT3.slow(c):1;
  const c2a=.5,c2b=fin?2.0:1.3;
  if(c.t>=c2a&&c.t<c2b){R.eyeK=Math.sin(c.t*45)>0?1:0;R.dx=(Math.random()-.5)*.08;const n=Math.floor((c.t-c2a)/.14);
   if(!c.fired['s'+n]){c.fired['s'+n]=1;const dmg=R.lv.map((l,q)=>l?q:-1).filter(q=>q>=0);const q=dmg.length?dmg[n%dmg.length]:n%4;const p=partPoint(R,q);boom3(p.x+(Math.random()-.5)*.3,p.y,p.z+.2,.35+Math.random()*.25,c.kind);burst3(p.x,p.y,p.z,6,'spark');b.shake=Math.max(b.shake,.15)}}
  if(once('big',c2b)){R.dx=0;SND.play('kill',{all:true,pan:pan3(c.w)});bigBoom3(R,c.kind,fin);if(fin)b.whiteT=.45}
  if(!fin&&once('line',2.2)){if(!c.both){bark3(c.w==='A'?'B':'A','robot_down',true);bark3(c.w,'react_down',true)}}
  if(fin&&once('line',3.5)){const ww=c.w==='A'?'B':'A';bark3(ww,'win',true);bark3(c.w,'react_down',true);b.bk.cur.forEach(x=>{if(x.react){x.txt=bkPick(x.who,'wipe')?.txt||x.txt}})}
  // 이긴 로봇이 가까이 앞쪽에 있으면 카메라를 높이고 옆으로 더 돌려 가리지 않게
  const Wp=W.mirror.position,blk=!W.dead3&&Math.abs(Wp.x-f.x)<3.5&&Wp.z>f.z-.4;
  if(window.CUT3&&(!fin||c.t<3.5||W.dead3||!c.won))return CUT3.kill(c,f,W.dead3?null:Wp,c2b,K,std,camBoxes3());
  if(!fin){const near={pos:new T.Vector3(f.x+side*(blk?3:1.6)*K,blk?4.4:2.3,f.z+(blk?4.6:5.4)*K),look:new T.Vector3(f.x,1.6,f.z)};if(c.t<.5){const e=ease(c.t/.5);return{pos:std.pos.clone().lerp(near.pos,e),look:std.look.clone().lerp(near.look,e)}}
   if(c.t<c2b)return near;const back={pos:new T.Vector3(f.x+side*2.6*K,3,f.z+8*K),look:new T.Vector3(f.x,1.4,f.z)};const e=ease((c.t-c2b)/.5);return{pos:near.pos.lerp(back.pos,e),look:near.look.lerp(back.look,e)}}
  if(c.t<3.5||W.dead3){if(c.a0==null)c.a0=[.35,-.3,0][b.M.round%3];const u=ease(Math.min(1,c.t/2)),a=c.a0-side*u*Math.PI*.5,r=(7.5-u*2.6)*K;return{pos:new T.Vector3(f.x+Math.sin(a)*r,2.2+u*.5,f.z+Math.cos(a)*r),look:new T.Vector3(f.x,1.6,f.z)}}
  const wp=W.mirror.position,a=(c.t-3.5)*.4;W.pose='win';return{pos:new T.Vector3(wp.x+Math.sin(a+.5)*6*K,2.3,wp.z+Math.cos(a+.5)*6*K),look:new T.Vector3(wp.x,1.9,wp.z)}}
 if(c.k==='ult')return ultCam3(c,dt,K,std);
 return null}
// 큰 폭발 + 조각: 무기 계열별 모양(대구경 이중 폭발, 소구경 자잘하게 여러 번, 화학 초록 연기, 근접 베인 자국)
function bigBoom3(R,kind,fin){window.TANK3&&TANK3.kill(R);const c=R.mirror.position.clone(),s=fin?1.25:1,Y=R.ey||0,later=(ms,fn)=>{const b0=B3;setTimeout(()=>{if(B3===b0)fn()},ms)};
 if(kind==='대구경'||kind==='미사일'){boom3(c.x,Y+1.6,c.z,2.2*s,kind);later(150,()=>boom3(c.x+.5,Y+2.2,c.z,1.7*s,kind))}
 else if(kind==='소구경'){boom3(c.x,Y+1.6,c.z,1.7*s,kind);for(let i=0;i<6;i++)later(60*i,()=>boom3(c.x+(Math.random()-.5)*1.6,Y+1+Math.random()*2,c.z+(Math.random()-.5)*.6,.5,kind))}
 else if(kind==='화학'){boom3(c.x,Y+1.6,c.z,2*s,'화학');for(let i=0;i<24;i++)part3(P3S,{x:c.x,y:Y+1.5,z:c.z,vx:(Math.random()-.5)*3,vy:Math.random()*2,vz:(Math.random()-.5)*2,g:0,t:0,life:2,size:.6,grow:1.5,col:[[.5,1,.45],[.15,.4,.15]],a:.4})}
 else{boom3(c.x,Y+1.6,c.z,1.8*s,kind);for(let i=0;i<24;i++){const u=i/24;part3(P3A,{x:c.x-1.4+u*2.8,y:Y+3-u*2.6,z:c.z+.6,vx:0,vy:0,vz:0,g:0,t:0,life:.45,size:.28,col:COLS.white})}}
 B3.shake=fin?.8:.6;R.mirror.updateMatrixWorld(true);const hosts=new Map();for(const m of R.baked){if(m.userData.xray)m.visible=false;if(!m.visible)continue;if(!hosts.has(m.parent))hosts.set(m.parent,[]);hosts.get(m.parent).push(m)}
 for(const[h,ms]of hosts){const g=new T.Group();h.matrixWorld.decompose(g.position,g.quaternion,g.scale);for(const m of ms)g.add(m);B3.scene.add(g);g.traverse(o=>o.layers.set(L3));
  const dir=g.position.clone().sub(new T.Vector3(c.x,1.4,c.z));chunkAdd3({m:g,v:new T.Vector3(dir.x*2.5+(Math.random()-.5)*3,3+Math.random()*5,dir.z*1.5+(Math.random()-.5)*2),r:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(7)})}
 if(R.glb)for(const q in R.glb){const G=R.glb[q];if(G&&!G.chunk){for(const[m]of G.cols)m.color.multiplyScalar(.45);glbOff3(R,G,1.2)}}
 R.toonV.color.setScalar(.35);R.visorM.emissiveIntensity=0;R.mirror.visible=false;R.shadow.visible=false;R.dead3=true}
