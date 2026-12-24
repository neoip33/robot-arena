/* 캐터필러 앵커 록 · 사격 통제 · 강철 폭우 화면 — 개발 2팀, 2026-12-24 (윤호 확정 이름, 기준 그림 "앵커 록 3단계")
   화면 전용. 계산(battle-sim.js)의 bot.anchor{ph,ring,ready}·bot.storm·bot.t.ctl만 읽고, 사람이 누르면 SIM.anchorHit을 부른다.
   move-fx.js의 MOVE3.tick이 ANC3.tick(b,dt)를 부름. 빛줄기·연기·흔들림은 move-fx.js·feel3.js 것을 빌림 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={feet:[1.45,1.3],       // 지지대가 박히는 자리(앞뒤, 좌우)
 sparks:22,debris:6,ring:14,      // 박힐 때 발 하나당 불꽃·자갈, 먼지 고리
 glow:12,                         // 앵커 록 중 무기 청록 빛(초당)
 storm:{flash:14,tracer:11,rocket:3,shell:22,shake:[.14,.09],every:.2}};   // 강철 폭우: 초당 포구 화염·탄피, 흔들림 간격
const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);
const OR=[1.35,.55,.14],WH=[1.3,1.1,.75],CY=[.08,.62,1.15],ROCK=[.78,.66,.5];
const line=(p,v,o)=>window.MOVE3&&MOVE3.line(p,v,o);
const puff=(...a)=>window.FEEL3&&FEEL3.puff&&FEEL3.puff(...a),kick=(...a)=>window.FEEL3&&FEEL3.kick&&FEEL3.kick(...a);
const say=(a,b,c)=>window.RING3&&!RING3.state()&&RING3.say(a,b,c||'');

const css=document.createElement('style');css.textContent=`.ancTag,.ancRing{position:absolute;z-index:7;transform:translate(-50%,-50%);font-family:"IBM Plex Sans KR",sans-serif;white-space:nowrap}
.ancTag{padding:2px 10px 4px;background:rgba(10,20,34,.82);border:1px solid rgba(242,177,52,.75);color:#ffdf9e;font-weight:600;font-size:13px;pointer-events:none;transform:translate(-50%,0)}
.ancRing{width:92px;height:92px;border-radius:50%;border:3px solid #f2b134;background:radial-gradient(circle,rgba(95,224,208,.22) 0 18px,transparent 19px);cursor:crosshair;touch-action:manipulation;padding:0}
.ancRing i{position:absolute;inset:-3px;border-radius:50%;border:2px solid #5fe0d0;pointer-events:none}
.ancRing b{position:absolute;left:50%;top:100%;transform:translateX(-50%);margin-top:30px;padding:1px 8px 2px;background:rgba(10,20,34,.85);color:#dffaf6;font-size:13px;pointer-events:none}`;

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
const muzzle=(R,B,g)=>{const p=g.g.getWorldPosition(V(0,0,0)),f=V(Math.cos(B.hT),0,Math.sin(B.hT));return{p:p.addScaledVector(f,.9*(R.hk||1)),f}};
/* 무기들이 청록으로 빛남 */
function glow(R,B,dt){for(const g of R.guns||[]){if(Math.random()>dt*CFG.glow||!g.g.visible)continue;const m=muzzle(R,B,g),s=V(-m.f.z,0,m.f.x);line(m.p.clone().addScaledVector(m.f,-rnd(.2,1)).addScaledVector(s,rnd(-.12,.12)),V(0,0,0),{life:.22,w:.05,len:rnd(.35,.8),dir:m.f,col:CY,a:.9})}}
function barrage(R,B,dt,to){const C=CFG.storm;for(const g of R.guns||[]){if(!g.g.visible)continue;const m=muzzle(R,B,g),s=V(-m.f.z,0,m.f.x),d=to?to.clone().sub(m.p):m.f.clone(),dist=Math.max(4,d.length());d.normalize();
  if(Math.random()<dt*C.flash){const len=rnd(1.2,2.3);line(m.p.clone().addScaledVector(d,len/2),V(0,0,0),{life:.11,w:rnd(.22,.38),len,dir:d,col:OR,a:1});line(m.p.clone().addScaledVector(d,len*.3),V(0,0,0),{life:.11,w:.14,len:len*.6,dir:d,col:WH,a:1});
   for(const q of[-1,1])line(m.p.clone().addScaledVector(s,q*.45),V(0,0,0),{life:.09,w:.1,len:.8,dir:s,col:WH,a:.9})}
  if(Math.random()<dt*C.tracer){const v=d.clone().add(V(rnd(-.05,.05),rnd(-.02,.06),rnd(-.05,.05))).normalize().multiplyScalar(48);line(m.p.clone(),v,{life:dist/48,w:.085,len:.075,g:0,col:Math.random()<.5?OR:WH})}   // 예광탄 줄기
  if(Math.random()<dt*C.rocket){const q=Math.random()<.5?-1:1;line(m.p.clone(),V(d.x*rnd(9,15)+s.x*q*rnd(1,3),rnd(6,10),d.z*rnd(9,15)+s.z*q*rnd(1,3)),{life:rnd(.45,.7),w:.13,len:.11,g:9,col:OR});
   for(let i=1;i<4;i++)puff(m.p.clone().addScaledVector(d,i*.7).add(V(s.x*q*i*.15,i*.55,s.z*q*i*.15)),V(d.x*.6,.4,d.z*.6),rnd(.12,.2),rnd(.5,.9),{pal:1,grow:2.4,drag:2.5,er0:.14,er1:.42,op:.6})}   // 솟는 탄과 연기 꼬리
  if(Math.random()<dt*C.shell/2)line(m.p.clone().addScaledVector(m.f,-1),V(s.x*rnd(2,4)*(Math.random()<.5?-1:1),rnd(2,4.5),s.z*rnd(2,4)),{life:rnd(.4,.7),w:.05,len:.01,g:16,col:[1.1,.8,.25],a:1})}}

function tagOf(w){let el=tags[w];if(!el){el=tags[w]=document.createElement('div');el.className='ancTag';if(!css.parentNode)document.head.append(css)}return el}
function ringEl(){if(!ring){ring=document.createElement('button');ring.type='button';ring.className='ancRing';ring.setAttribute('aria-label','사격 통제: 고리가 겹칠 때 누르기');ring.innerHTML='<i></i><b>사격 통제 · 겹칠 때 누르기</b>';if(!css.parentNode)document.head.append(css);
  ring.onpointerdown=e=>{e.preventDefault();e.stopPropagation();const b=window.__B3&&window.__B3();if(!b||!b.S)return;const g=window.RA.SIM.anchorHit(b.S,'A');ring.style.display='none';ring.done=1;if(g==='good')say('사격 통제: 좋음','잠깐 명중 상승');else if(g==='miss')say('사격 통제: 빗나감','타이밍이 어긋남',' good')}}return ring}

function tick(b,dt){if(!b||!b.R||!b.S)return;const S=b.S,live=!b.cine&&!S.over;
 const game=!window.LAB&&!b.reel&&window.RA&&window.RA.SIM&&window.RA.SIM.anchorHit;if(game&&S.anchorUI===undefined)S.anchorUI={A:true};
 for(const w of['A','B']){const R=b.R[w],B=S[w];if(!R||!B)continue;const an=B.dead||R.dead3?null:B.anchor,ph=an?an.ph:'',was=R.ancPh||'';
  if(ph!==was){R.ancPh=ph;if(live){if(ph==='on'){slam(R,B);if(w==='A')say('앵커 록','지지대를 박고 자리를 잡음')}
    else if(ph==='off'&&w==='A')say(B.hp.legs<=0?'앵커 록 불가':'앵커 록 해제',B.hp.legs<=0?'하체가 부서짐':'지지대를 접는 중',' good')}}
  const storm=!!(an&&B.storm>0);if(storm!==!!R.ancStorm){R.ancStorm=storm;if(storm&&live){say('강철 폭우!',w==='A'?'모든 무기를 쏟아부음':'상대가 쏟아부음',' brk');kick(.3,.22);slam(R,B)}}
  if(live&&ph==='on'){glow(R,B,dt);if(storm){barrage(R,B,dt,(()=>{const E=b.R[w==='A'?'B':'A'];return E&&E.mirror.position.clone().setY(E.mirror.position.y+2*(E.hk||1))})());if((R.ancSh=(R.ancSh||0)-dt)<=0){R.ancSh=CFG.storm.every;kick(...CFG.storm.shake)}}}
  const el=tagOf(w);if(live&&an&&(ph==='set'||ph==='on')){const t=storm?'강철 폭우':ph==='set'?'앵커 록 · 지지대 박는 중':'앵커 록'+(an.ready!=null?' · '+an.ready+'/'+(B.guns||[]).filter(g=>g.w.kind!=='근접').length+' 준비':'');
    if(el.parentNode!==host(b))host(b).append(el);if(el.textContent!==t)el.textContent=t;place(el,b,R.mirror.position,4.2*(R.hk||1))}else el.style.display='none'}
 /* 사람이 누르는 타이밍 원: 상대 위에 조준 원이 좁아짐 */
 const A=S.A,an=A&&A.anchor,r=an&&an.ring,show=game&&live&&S.anchorUI&&S.anchorUI.A&&r&&b.R.B&&!b.R.B.dead3;
 if(!show){if(ring){ring.style.display='none';ring.done=0;ring.rid=null}return}
 const el=ringEl();if(el.rid!==r.id){el.rid=r.id;el.done=0}if(el.done){el.style.display='none';return}
 if(el.parentNode!==host(b))host(b).append(el);if(place(el,b,b.R.B.mirror.position,2.1*(b.R.B.hk||1))){const lead=window.RA.SIM.C.anchor.ctl.lead;el.firstChild.style.transform=`scale(${(1+Math.max(0,r.act-S.time)/lead*1.4).toFixed(3)})`}}
window.ANC3={CFG,tick};
})();
