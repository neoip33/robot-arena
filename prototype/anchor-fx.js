/* 캐터필러 앵커 록 · 사격 통제 · 강철 폭우 화면 — 개발 2팀, 2026-12-24 (윤호 확정 이름, 기준 그림 "앵커 록 3단계")
   화면 전용. 계산(battle-sim.js)의 bot.anchor{ph,ring,ready}·bot.storm·bot.t.ctl만 읽고, 사람이 누르면 SIM.anchorHit을 부른다.
   move-fx.js의 MOVE3.tick이 ANC3.tick(b,dt)를 부름. 빛줄기·연기·흔들림은 move-fx.js·feel3.js 것을 빌림 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={feet:[1.45,1.3],       // 지지대가 박히는 자리(앞뒤, 좌우)
 sparks:22,debris:6,ring:14,      // 박힐 때 발 하나당 불꽃·자갈, 먼지 고리
 show:0,                          // 1 = 박을 때 카메라가 다가가고 차체가 눌렸다 버티며 접을 때 먼지(시험장에서만 켬. 3탄은 윤호 확인 뒤). 다가가는 것은 한 판에 처음 한 번만(매번이면 상대가 자꾸 화면 밖으로 나감)
 hold:.45,                        // 박힌 뒤 카메라가 머무는 시간(초)
 sink:.13,                        // 박히는 순간 차체가 내려앉는 깊이(칸)
 glow:12,                         // 앵커 록 중 무기 청록 빛(초당)
 storm:{salvos:3,first:.3,gap:.52,   // 일제 사격 횟수, 첫 발까지와 사이(초)
  power:[1,1.25,1.65],                // 발이 거듭될수록 섬광·흔들림·폭발이 커짐
  freeze:.14,shake:[.2,.15],           // 시작 순간 멈칫(초), 발사 흔들림 [길이, 세기]
  flyT:.34,arcT:.72,arcG:34,          // 포탄·미사일이 날아가는 시간, 미사일이 솟는 정도
  hit:.4,spread:[1.7,5],              // 화면에서 기체에 맞는 몫, 빗나간 발이 떨어지는 거리(3D 칸)
  cool:2.6}};                         // 다 쏜 뒤 포신이 식는 시간
const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);
const OR=[1.35,.55,.14],WH=[1.3,1.1,.75],CY=[.08,.62,1.15],ROCK=[.78,.66,.5];
const line=(p,v,o)=>window.MOVE3&&MOVE3.line(p,v,o);
const puff=(...a)=>window.FEEL3&&FEEL3.puff&&FEEL3.puff(...a),kick=(...a)=>window.FEEL3&&FEEL3.kick&&FEEL3.kick(...a);
const say=(a,b,c)=>window.RING3&&!RING3.state()&&RING3.say(a,b,c||'');

const css=document.createElement('style');css.textContent=`.ancTag,.ancRing{position:absolute;z-index:7;transform:translate(-50%,-50%);font-family:"IBM Plex Sans KR",sans-serif;white-space:nowrap}
.ancTag{padding:2px 10px 4px;background:rgba(10,20,34,.82);border:1px solid rgba(242,177,52,.75);color:#ffdf9e;font-weight:600;font-size:13px;pointer-events:none;transform:translate(-50%,0)}#b3d:has(#aim3.slow) .ancTag{visibility:hidden}
.ancVeil{position:absolute;inset:0;z-index:5;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,transparent 38%,rgba(3,8,18,.62) 100%);opacity:0;transition:opacity .25s}
.ancVeil.on{opacity:1}
.ancVeil i{position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse at 50% 55%,transparent 46%,rgba(255,176,70,.95) 100%)}
.ancRing{width:92px;height:92px;border-radius:50%;border:3px solid #f2b134;background:radial-gradient(circle,rgba(95,224,208,.22) 0 18px,transparent 19px);cursor:crosshair;touch-action:manipulation;padding:0}
.ancRing i{position:absolute;inset:-3px;border-radius:50%;border:2px solid #5fe0d0;pointer-events:none}
.ancRing b{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:30px;padding:1px 8px 2px;background:rgba(10,20,34,.85);color:#dffaf6;font-size:13px;pointer-events:none}
.ancRing.pad b{top:auto;bottom:100%;margin:0 0 26px}.ancRing.pad{background:radial-gradient(circle,rgba(95,224,208,.22) 0 18px,rgba(9,18,31,.55) 19px)}.ancRing.pad::before{content:'';position:absolute;inset:-14px;border-radius:50%}#b3d:has(#aim3.slow) .ancRing.pad{visibility:hidden}`;

/* 폰 가로 3탄: 원을 상대 위가 아니라 오른손 엄지 자리(대시·하체 특기 단추 바로 위)에 늘 같은 곳에 띄움. r = 손가락이 눌리는 반지름(보이는 원 46 + 여유 14, 아래 '지지대 풀기'를 잘못 누르지 않게)(2026-12-25 윤호 "핸드폰으로 할때 사격통제위치 바꿔야할듯"). 상대를 따라다니면 이동 패드와 겹침 */
const PAD={right:96,bottom:176,r:60};
const pad=(W,H)=>window.S3&&!window.LAB&&window.LAND&&LAND()?{x:W-PAD.right,y:H-PAD.bottom,r:PAD.r}:null;
function host(b){return b.ren.domElement.parentNode}
const P=new T.Vector3();
function place(el,b,pos,lift){const cv=b.ren.domElement;P.copy(pos);P.y+=lift;P.project(b.cam);if(P.z>1){el.style.display='none';return false}
 el.style.display='';el.style.left=(cv.offsetLeft+(P.x+1)/2*cv.clientWidth)+'px';el.style.top=(cv.offsetTop+(1-P.y)/2*cv.clientHeight)+'px';return true}
const tags={};let ring=null;
const fwd=B=>V(Math.cos(B.anchor&&B.anchor.hull!=null?B.anchor.hull:B.hL),0,Math.sin(B.anchor&&B.anchor.hull!=null?B.anchor.hull:B.hL));
function feet(R,B){const f=fwd(B),s=V(-f.z,0,f.x),p=R.mirror.position,[a,c]=CFG.feet,hk=R.hk||1,out=[];for(const i of[-1,1])for(const j of[-1,1])out.push(V(p.x+(f.x*a*i+s.x*c*j)*hk,(R.ey||0)+.08,p.z+(f.z*a*i+s.z*c*j)*hk));return out}
/* 지지대가 땅에 박히는 순간: 발 네 곳에서 불꽃·자갈·먼지, 흔들림 */
function slam(R,B){for(const p of feet(R,B)){for(let i=0;i<CFG.sparks;i++){const a=rnd(0,6.283),sp=rnd(2,8);line(p.clone(),V(Math.cos(a)*sp,rnd(1,6),Math.sin(a)*sp),{life:rnd(.2,.5),w:.035,len:.08,g:15,col:i%3?OR:WH})}
  for(let i=0;i<CFG.debris;i++){const a=rnd(0,6.283);line(p.clone(),V(Math.cos(a)*rnd(1,4),rnd(2,6),Math.sin(a)*rnd(1,4)),{life:rnd(.35,.7),w:.1,len:.015,g:17,col:ROCK,a:1})}
  for(let i=0;i<CFG.ring/2;i++){const a=i/(CFG.ring/2)*6.283,v=V(Math.cos(a),0,Math.sin(a));puff(p.clone().addScaledVector(v,.2),v.clone().multiplyScalar(rnd(2,3.5)),rnd(.1,.17),rnd(.4,.7),{pal:1,flat:.55,wide:1.4,drag:3.6,er0:.18,er1:.45,op:.65,grow:2.2})}}
 kick(.26,.2)}
/* 지지대를 뽑는 순간: 발 네 곳에서 흙먼지가 낮게 퍼지고 자갈이 조금 튐 */
function pull(R,B){for(const p of feet(R,B)){for(let i=0;i<(lite()?3:7);i++){const a=rnd(0,6.283),v=V(Math.cos(a),0,Math.sin(a));puff(p.clone().addScaledVector(v,.15),v.multiplyScalar(rnd(.8,2)).setY(rnd(.2,.8)),rnd(.12,.2),rnd(.5,.9),{pal:1,flat:.7,drag:3,er0:.18,er1:.45,op:.6,grow:2})}
  for(let i=0;i<3;i++){const a=rnd(0,6.283);line(p.clone(),V(Math.cos(a)*rnd(.5,2),rnd(1.5,3.5),Math.sin(a)*rnd(.5,2)),{life:rnd(.3,.55),w:.09,len:.015,g:17,col:ROCK,a:1})}}}
/* 차체 높이: 펴는 동안 살짝 들렸다가, 박히는 순간 내려앉고 출렁이며 버팀 */
function sit(R,ph,an,dt){R.ancT=(R.ancT||0)+dt;const u=R.ancT,h=ph==='set'?.05*Math.max(0,1-an.t/(an.dur||1)):ph==='on'?.05-CFG.sink*Math.exp(-u*5)*Math.cos(u*15):ph==='off'?.05*Math.max(0,an.t/(an.dur||1)):0;
 if(h||R.ancY)R.root.position.y=h;R.ancY=h}
const muzzle=(R,B,g)=>{const p=g.g.getWorldPosition(V(0,0,0)),f=V(Math.cos(B.hT),0,Math.sin(B.hT));return{p:p.addScaledVector(f,.9*(R.hk||1)),f}};
/* 무기들이 청록으로 빛남 */
function glow(R,B,dt){for(const g of R.guns||[]){if(Math.random()>dt*CFG.glow||!g.g.visible)continue;const m=muzzle(R,B,g),s=V(-m.f.z,0,m.f.x);line(m.p.clone().addScaledVector(m.f,-rnd(.2,1)).addScaledVector(s,rnd(-.12,.12)),V(0,0,0),{life:.22,w:.05,len:rnd(.35,.8),dir:m.f,col:CY,a:.9})}}
/* ── 강철 폭우(윤호 2026-12-24 "3연발 느낌", "6개면 18발", "전부 맞을 리 없잖아") ──
   단 포마다 세 번씩 쏘고, 갈수록 커짐. 맞는 발은 기체에 불꽃·파편, 빗나간 발은 둘레 땅에 흙기둥. 화면 연출이며 피해는 battle-sim.js가 따로 셈 */
const lite=()=>window.__b3&&window.__b3.Q==='낮음';
const BL=()=>window.BLAST3;
const snd=(k,o)=>{const S=window.SND;if(S&&S.map&&S.map.events&&S.map.events[k])S.play(k,o)};
const stormGuns=(R,B)=>(R.guns||[]).map((g,i)=>({g,w:(B.guns&&B.guns[i]&&B.guns[i].w)||{}})).filter(q=>q.g.g.visible&&q.w.kind!=='근접'&&!q.w.ram);
/* 화면 가장자리 어둠과 발사 섬광 */
function veil(b){let v=b.ancVeil;if(!v){v=b.ancVeil=document.createElement('div');v.className='ancVeil';v.append(document.createElement('i'));if(!css.parentNode)document.head.append(css)}if(v.parentNode!==host(b))host(b).append(v);return v}
function flash(b,a){const v=veil(b),i=v.firstChild,cv=b.ren.domElement;i.getAnimations&&i.getAnimations().forEach(x=>x.cancel());i.animate&&i.animate([{opacity:a},{opacity:0}],{duration:260,easing:'ease-out'})}
function start(b,R,B,w){const n=stormGuns(R,B).length;if(!n)return;
 R.st={t:0,k:0,n,q:[],end:0,real:!!B.stormQ,seen:-1};const C=CFG.storm;b.stop=Math.max(b.stop||0,C.freeze);veil(b).classList.add('on');
 say('강철 폭우',(w==='A'?'':'상대 ')+n+'/'+n+'문 · '+n*C.salvos+'발',' brk');snd('ult.riser',{vol:.8});slam(R,B)}
/* 한 번의 일제 사격: 모든 포가 함께(세어지도록 문마다 0.035초씩 어긋남) */
function salvo(b,R,B,E,k){stormGuns(R,B).forEach((q,i)=>R.st.q.push({type:'fire',at:R.st.t+i*.035,q,k}));wave(b,R,k)}
function wave(b,R,k){const C=CFG.storm,p=C.power[k];
 R.recoil=Math.max(R.recoil||0,.22*p);R.fk={t:0};kick(C.shake[0],C.shake[1]*p);window.CAM2&&CAM2.punch&&CAM2.punch();flash(b,.22*p);
 for(const d of[0,.06])snd('shot.대구경',{delay:d,vol:Math.min(1,.7*p)});snd('recoil.대구경',{delay:.12});snd('casing.대구경',{delay:.3});
 /* 발밑 먼지 고리: 쏠 때마다 더 넓게 */
 const c=R.mirror.position,m=lite()?10:22;for(let i=0;i<m;i++){const a=i/m*6.283+rnd(0,.2),v=V(Math.cos(a),0,Math.sin(a));puff(V(c.x,(R.ey||0)+.1,c.z).addScaledVector(v,1.2*(R.hk||1)),v.multiplyScalar(rnd(4,6.5)*p),rnd(.14,.24)*p,rnd(.5,.85),{pal:1,flat:.55,wide:1.4,drag:3.4,er0:.18,er1:.45,op:.75,grow:2.3})}}
/* 포구 폭풍: 앞으로 긴 화염, 제퇴기 양옆, 감싸는 포연, 탄피, 포신 후퇴. m={p:포구, f:포 방향} */
function blastAt(g,m,dir,p){const s=V(-dir.z,0,dir.x).normalize();
 if(BL())BL().muzzle(m.p,dir,true);
 const len=3.2*p;BL()&&BL().glow(m.p.clone().addScaledVector(dir,.8),OR,.5,1.3*p,.22);line(m.p.clone().addScaledVector(dir,len/2),V(0,0,0),{life:.13,w:.56*p,len,dir,col:OR,a:1});line(m.p.clone().addScaledVector(dir,len*.3),V(0,0,0),{life:.13,w:.24*p,len:len*.6,dir,col:WH,a:1});
 for(const q of[-1,1])line(m.p.clone().addScaledVector(s,q*.7*p),V(0,0,0),{life:.11,w:.16,len:1.3*p,dir:s,col:WH,a:.95});
 for(let i=0;i<(lite()?2:5);i++)puff(m.p.clone().addScaledVector(dir,rnd(.3,1.4)),V(dir.x*rnd(1,4)+s.x*rnd(-2,2),rnd(.2,1.6),dir.z*rnd(1,4)+s.z*rnd(-2,2)),rnd(.16,.3)*p,rnd(.6,1),{pal:i?1:2,grow:2.2,drag:4,er0:.14,er1:.42,op:.7});
 line(m.p.clone().addScaledVector(m.f,-1),V(s.x*rnd(2,4),rnd(2,4.5),s.z*rnd(2,4)),{life:rnd(.5,.8),w:.07,len:.012,g:16,col:[1.1,.8,.25],a:1})}
/* 화면만의 탄(계산이 발마다 탄을 주지 않는 판) */
function fire(b,R,B,E,it){const C=CFG.storm,p=C.power[it.k],g=it.q.g,m=muzzle(R,B,g),mis=it.q.w.kind==='미사일';
 const hk=E.hk||1,c=E.mirror.position,ey=E.ey||0,hit=Math.random()<C.hit,a=rnd(0,6.283),r=hit?rnd(0,.5):rnd(C.spread[0],C.spread[1]);
 const to=V(c.x+Math.cos(a)*r*hk,hit?c.y+rnd(1.2,2.8)*hk:ey+.1,c.z+Math.sin(a)*r*hk),T0=mis?C.arcT:C.flyT,gr=mis?C.arcG:2;
 const d=to.clone().sub(m.p),v=d.clone().divideScalar(T0);v.y+=gr*T0/2;const dir=v.clone().normalize();
 blastAt(g,m,dir,p);
 /* 날아가는 탄: 굵은 호박색 꼬리 + 하얀 심 */
 line(m.p.clone(),v.clone(),{life:T0,w:.24*p,len:.07,g:gr,col:OR,a:1});line(m.p.clone(),v.clone(),{life:T0,w:.09*p,len:.035,g:gr,col:WH,a:1});
 if(g.base||g.g.position){g.base=g.base||g.g.position.clone();const par=g.g.parent,u=par.worldToLocal(m.p.clone()),o=par.worldToLocal(m.p.clone().addScaledVector(m.f,-1));g.kdir=o.sub(u).normalize();g.kick=1}
 R.st.q.push({type:'land',at:R.st.t+T0,to,hit,k:it.k,dir,hk,mis,m0:m.p,v,gr,t0:R.st.t})}
/* 계산의 화망 탄(shot.storm = 그 무기의 몇 번째 발): 쏠 때 포구 폭풍, 닿을 때 흙기둥·불꽃. 탄과 포신 후퇴는 본래 사격 화면이 그림 */
function shot(e,R,gn,mz){const st=R&&R.st;if(!st||!gn||!mz)return;const k=Math.min(CFG.storm.salvos,e.storm)-1;
 if(k>st.seen){st.seen=k;wave(window.__B3(),R,k)}
 blastAt(gn,{p:mz.p.clone(),f:mz.d.clone()},mz.d.clone(),CFG.storm.power[k])}
function hit(f){const b=window.__B3&&window.__B3();if(!b||!b.R)return;const R=b.R[f.e.who],E=b.R[f.tw];if(!R||!E)return;const k=Math.min(CFG.storm.salvos,f.e.storm)-1,dir=f.to.clone().sub(f.from).normalize(),ok=f.e.res!=='miss'&&f.e.res!=='dodge';
 land(b,R,E,{to:f.to.clone(),hit:ok,k,dir});const st=R.st;if(!st)return;if(!st.boom3&&k===CFG.storm.salvos-1){st.boom3=1;finale(b,R,E)}else if(st.wv!==k){st.wv=k;impact(E,k)}}
function impact(E,k){const c=E.mirror.position;BL()&&BL().blast(V(c.x,.1,c.z),(1.7+.55*k)*(E.hk||1));kick(.2,.12*CFG.storm.power[k]);snd('explode.large',{vol:.55+.15*k})}
function land(b,R,E,it){const C=CFG.storm,p=C.power[it.k],q=it.to,B3=BL();
 if(it.hit){if(B3){B3.boom(q,.55*p);B3.pierce(q,it.dir,.9,0)}window.FEEL3&&FEEL3.shards&&FEEL3.shards(q,it.dir.clone().negate(),lite()?4:10)}
 else{if(B3)B3.boom(q.clone().setY(q.y+.4),.45*p);
  /* 흙기둥 */
  for(let i=0;i<(lite()?3:8);i++)puff(q.clone().add(V(rnd(-.3,.3),i*.18,rnd(-.3,.3))),V(rnd(-1,1),rnd(3,7.5)*p,rnd(-1,1)),rnd(.18,.34)*p,rnd(.6,1.1),{pal:1,drag:2.6,grow:1.8,er0:.16,er1:.45,op:.85,delay:i*.015})}
 for(let i=0;i<(lite()?6:18);i++){const a=rnd(0,6.283),sp=rnd(3,11)*p;line(q.clone(),V(Math.cos(a)*sp*.6,rnd(2,9),Math.sin(a)*sp*.6),{life:rnd(.25,.65),w:i%4?.04:.11,len:i%4?.08:.015,g:17,col:i%4?(i%2?OR:WH):ROCK,a:1})}}
/* 세 번째 물결이 닿는 순간: 상대를 덮는 가장 큰 폭발 */
function finale(b,R,E){const c=E.mirror.position,hk=E.hk||1,p=V(c.x,c.y+1.6*hk,c.z),B3=BL();
 if(B3){B3.blast(p,5*hk);B3.boom(p.clone().add(V(0,.8,0)),1.25,{wide:1});if(B3.smash)for(const s of[-1,1])B3.smash(V(c.x+s*3.5*hk,(E.ey||0)+.5,c.z-s*1.5),1.4,.7)}
 flash(b,.45);kick(.45,.34);b.stop=Math.max(b.stop||0,.09);snd('explode.huge',{vol:1});snd('explode.large',{delay:.18,vol:.7})}
/* 여운: 포신이 붉게 식고 김이 남 */
function cool(R,B,dt,heat){for(const q of stormGuns(R,B)){const m=muzzle(R,B,q.g);if(Math.random()<dt*16*heat)line(m.p.clone().addScaledVector(m.f,-rnd(.1,.9)),V(0,0,0),{life:.2,w:.11,len:.6,dir:m.f,col:[1.3,.22,.05],a:heat});
  if(Math.random()<dt*7*heat)puff(m.p.clone().addScaledVector(m.f,-rnd(0,.5)),V(rnd(-.15,.15),rnd(.9,1.6),rnd(-.15,.15)),rnd(.07,.12),rnd(.7,1.1),{pal:2,op:.75,grow:2.6,drag:1.4,rise:.3,er0:.18,er1:.5})}}
function stormTick(b,dt,R,B,E,w){const st=R.st,C=CFG.storm;if(!st)return;st.t+=dt;
 if(!E){R.st=null;veil(b).classList.remove('on');return}
 if(st.real){if(!B.stormQ&&!(B.storm>0))st.k=C.salvos}
 else if(st.k<C.salvos&&st.t>=C.first+st.k*C.gap&&B.anchor&&!B.dead){salvo(b,R,B,E,st.k);st.k++}
 const due=st.q.filter(q=>q.at<=st.t);st.q=st.q.filter(q=>q.at>st.t);
 for(const q of due){if(q.type==='fire'){if(!B.dead&&!R.dead3)fire(b,R,B,E,q)}else{land(b,R,E,q);
    if(!st.boom3&&q.k===C.salvos-1){st.boom3=1;finale(b,R,E)}else if(st.wave!==q.k){st.wave=q.k;impact(E,q.k)}}}
 for(const q of st.q)if(q.type==='land'&&q.mis){const u=st.t-q.t0;if(Math.random()<dt*24){const at=q.m0.clone().addScaledVector(q.v,u);at.y-=q.gr*u*u/2;puff(at,V(0,.4,0),rnd(.1,.16),rnd(.5,.8),{pal:1,grow:2.2,drag:2,er0:.14,er1:.42,op:.65})}}   // 솟았다 내리꽂는 미사일의 연기 꼬리
 if(st.k>=C.salvos||!B.anchor||B.dead){if(!st.q.length){st.end+=dt;veil(b).classList.remove('on');if(!B.dead&&!R.dead3)cool(R,B,dt,Math.max(0,1-st.end/C.cool));if(st.end>=C.cool)R.st=null}}}

function tagOf(w){let el=tags[w];if(!el){el=tags[w]=document.createElement('div');el.className='ancTag';if(!css.parentNode)document.head.append(css)}return el}
function ringEl(){if(!ring){ring=document.createElement('button');ring.type='button';ring.className='ancRing';ring.setAttribute('aria-label','사격 통제: 고리가 겹칠 때 누르기');ring.innerHTML='<i></i><b>고리가 겹칠 때 누르세요</b>';if(!css.parentNode)document.head.append(css);
  ring.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const b=window.__B3&&window.__B3();if(!b||!b.S)return;const g=window.RA.SIM.anchorHit(b.S,'A');ring.style.display='none';ring.done=1;if(g==='good')say('사격 통제 성공','잠시 명중률 상승');else if(g==='miss')say('사격 통제 실패','타이밍이 어긋남',' good')}}return ring}

function tick(b,dt){if(!b||!b.R||!b.S)return;const S=b.S,live=!b.cine&&!S.over;
 const game=!window.LAB&&!b.reel&&window.RA&&window.RA.SIM&&window.RA.SIM.anchorHit;if(game&&S.anchorUI===undefined)S.anchorUI={A:true};
 for(const w of['A','B']){const R=b.R[w],B=S[w];if(!R||!B)continue;const an=B.dead||R.dead3?null:B.anchor,ph=an?an.ph:'',was=R.ancPh||'';
  if(CFG.show&&R.outrig){if(ph!==was){R.ancT=0;if(ph==='off')R.ancSeen=1}sit(R,ph,an,dt);if(live&&w==='A'&&!R.ancStorm&&!R.ancSeen&&(ph==='set'||ph==='on'&&R.ancT<CFG.hold)&&window.CAM2)CAM2.closeup({x:R.mirror.position.x,z:R.mirror.position.z,y:R.ey||0});
   if(live&&ph!==was){if(ph==='set'){snd('hydraulic',{vol:.9});snd('asm.arm',{delay:.35,vol:.6})}else if(ph==='on'){snd('asm.clamp',{vol:1});snd('land',{delay:.02,vol:.9})}else if(ph==='off'){pull(R,B);snd('hydraulic',{vol:.7})}}}
  if(ph!==was){R.ancPh=ph;if(live){if(ph==='on'){slam(R,B);if(w==='A')say('앵커 록','지지대로 차체 고정')}
    else if(ph==='off'&&w==='A')say(B.hp.legs<=0?'앵커 록 불가':'앵커 록 해제',B.hp.legs<=0?'하체가 부서짐':'지지대를 접는 중',' good')}}
  const storm=!!(an&&B.storm>0);if(storm!==!!R.ancStorm){R.ancStorm=storm;if(storm&&live)start(b,R,B,w)}
  if(live&&ph==='on')glow(R,B,dt);
  if(live&&R.st){const E=b.R[w==='A'?'B':'A'];stormTick(b,dt,R,B,E,w)}else if(!live&&R.st){R.st=null;if(b.ancVeil)b.ancVeil.classList.remove('on')}
  const el=tagOf(w);if(live&&an&&(ph==='set'||ph==='on')){const t=storm&&R.st?'강철 폭우 · '+R.st.n+'문 × '+CFG.storm.salvos+'발':ph==='set'?'앵커 록, 지지대 고정 중':'앵커 록'+(an.ready!=null?' · '+an.ready+'/'+(B.guns||[]).filter(g=>g.w.kind!=='근접').length+' 준비':'');
    if(el.parentNode!==host(b))host(b).append(el);if(el.textContent!==t)el.textContent=t;place(el,b,R.mirror.position,4.2*(R.hk||1))}else el.style.display='none'}
 /* 사람이 누르는 타이밍 원: 상대 위에 조준 원이 좁아짐 */
 const A=S.A,an=A&&A.anchor,r=an&&an.ring,show=game&&live&&S.anchorUI&&S.anchorUI.A&&r&&b.R.B&&!b.R.B.dead3;
 if(!show){if(ring){ring.style.display='none';ring.done=0;ring.rid=null}return}
 const el=ringEl();if(el.rid!==r.id){el.rid=r.id;el.done=0}if(el.done){el.style.display='none';return}
 if(el.parentNode!==host(b))host(b).append(el);const cv=b.ren.domElement,pd=pad(cv.clientWidth,cv.clientHeight);el.classList.toggle('pad',!!pd);
 if(pd){el.style.display='';el.style.left=cv.offsetLeft+pd.x+'px';el.style.top=cv.offsetTop+pd.y+'px'}
 if(pd||place(el,b,b.R.B.mirror.position,2.1*(b.R.B.hk||1))){const lead=window.RA.SIM.C.anchor.ctl.lead;el.firstChild.style.transform=`scale(${(1+Math.max(0,r.act-S.time)/lead*1.4).toFixed(3)})`}}
window.ANC3={CFG,tick,shot,hit,pad};
})();
