/* 센서 포착 화면 — 개발 2팀, 2026-12-24 (윤호 "센서에 안 잡히면 포착을 못 하게", "실루엣만 남기거나")
   화면 전용. 읽는 것: S.A.spot(false면 상대를 못 보는 중)·S.A.last(마지막으로 본 자리)·이벤트 lost{who,foe,x,y}·dust{x,y,r,dur}
   못 보는 상대는 마지막으로 본 자리에 청록 실루엣만 남아 옅어지고, 그 뒤에는 "마지막 본 자리" 표시만 남음.
   assembly-3d.html이 그리기 직전에 SENSE3.tick(b,dt)를 부름 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={from:.5,to:.1,fade:4,          // 실루엣 진하기(처음 → 옅어진 끝), 옅어지는 시간(초)
 dust:[5,2],every:.3,max:8};             // 먼지 구름 한 번에 뿜는 덩이(PC, 폰 '낮음'), 간격(초), 동시에 그리는 구름 수
const rnd=(a,b)=>a+Math.random()*(b-a);
const puff=(...a)=>window.FEEL3&&FEEL3.puff&&FEEL3.puff(...a);
const snd=(k,o)=>{const S=window.SND;if(S&&S.map&&S.map.events&&S.map.events[k])S.play(k,o)};
const css=document.createElement('style');css.textContent=`.senTag{position:absolute;z-index:6;transform:translate(-50%,-100%);padding:1px 9px 3px;background:rgba(10,20,34,.8);border:1px dashed rgba(95,224,208,.85);color:#bff4ec;font:600 13px "IBM Plex Sans KR",sans-serif;white-space:nowrap;pointer-events:none}`;
let mat=null,S0=null,ev=0,G=null,tag=null,clouds=[],acc=0,hid=false;
const w3=(x,y)=>{const C=window.RA.SIM.C;return[(x-C.arena/2)*.41,(y-C.depth/2)*.41]};
function ghostMat(){return mat||(mat=new T.MeshBasicMaterial({color:0x5fe0d0,transparent:true,opacity:CFG.from,depthWrite:false,depthTest:false}))}
/* 기체 재질을 실루엣으로 바꿈(외곽선 껍질은 숨김). 다른 효과가 재질을 되돌려 놓아도 매 장 다시 씌움 */
function dress(R){R.mirror.traverse(o=>{if(!o.isMesh||o.userData.team)return;const m=o.material;if(m===mat)return;if(!G.map.has(o))G.map.set(o,{m,v:o.visible,r:o.renderOrder});else G.map.get(o).m=m;
 if(o.userData.xray||m&&m.side===T.BackSide){o.visible=false;return}o.material=ghostMat();o.renderOrder=9})}
function undress(){if(!G)return;for(const[o,s]of G.map){if(o.material===mat)o.material=s.m;o.visible=s.v;o.renderOrder=s.r}if(G.R.teamRing)G.R.teamRing.visible=true;G=null}
function place(b,x,y,z){if(!tag){tag=document.createElement('div');tag.className='senTag';if(!css.parentNode)document.head.append(css)}const cv=b.ren.domElement,h=cv.parentNode;if(tag.parentNode!==h)h.append(tag);
 const p=new T.Vector3(x,y,z).project(b.cam),W=cv.clientWidth,H=cv.clientHeight;tag.style.display='';tag.style.left=(cv.offsetLeft+Math.max(80,Math.min(W-80,p.z<1?(p.x+1)/2*W:W/2)))+'px';tag.style.top=(cv.offsetTop+Math.max(120,Math.min(H-170,(1-p.y)/2*H)))+'px';return tag}
const hideTag=()=>{if(tag)tag.style.display='none'};
function reset(){undress();uncloak('A');uncloak('B');hideTag();clouds=[];hid=false}
/* 스텔스 몸(바디 유형 stealth): 숨은 동안(bot.hid) 비치는 청록으로, 쏘거나 들켜 드러나면 원래 색으로. 계산이 꺼져 있으면(기본) 아무 일도 안 함 */
const CL={A:null,B:null};let clMat=null;
function uncloak(w){const c=CL[w];if(!c)return;for(const[o,s]of c.map){if(o.material===clMat)o.material=s.m;o.visible=s.v}CL[w]=null}
function cloak(b,w){const R=b.R[w],bot=b.S[w];if(!bot||!R||!bot.hid||bot.dead||R.dead3||b.cine||b.S.over||w==='B'&&b.S.A.spot===false){uncloak(w);return}
 if(CL[w]&&CL[w].R!==R)uncloak(w);const c=CL[w]||(CL[w]={R,map:new Map()});clMat=clMat||window.STEALTH3&&STEALTH3.mat()||new T.MeshBasicMaterial({color:0x5fe0d0,transparent:true,opacity:.3});clMat.opacity=.26+.06*Math.sin(b.S.time*5);
 R.mirror.traverse(o=>{if(!o.isMesh||o.userData.team||o.material===clMat)return;if(!c.map.has(o))c.map.set(o,{m:o.material,v:o.visible});else c.map.get(o).m=o.material;if(o.userData.xray||o.material&&o.material.side===T.BackSide){o.visible=false;return}o.material=clMat})}
function tick(b,dt){const S=b&&b.S;if(!S||!b.R||!b.R.B){return}if(S!==S0){reset();S0=S;ev=0}
 for(;ev<S.events.length;ev++){const e=S.events[ev];
  if(e.type==='dust'){clouds.push({x:e.x,y:e.y,r:e.r,until:e.t+e.dur,n:0});if(clouds.length>CFG.max)clouds.shift()}
  else if(e.type==='smoke'){const c=clouds[clouds.length-1],[x,z]=w3(e.x,e.y),R=e.r*.41;if(c)c.thick=1;for(let i=0;i<30;i++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*R*.8;puff(new T.Vector3(x+Math.cos(a)*d*.4,rnd(.3,1.4),z+Math.sin(a)*d*.4),new T.Vector3(Math.cos(a)*d*1.1,rnd(.5,1.8),Math.sin(a)*d*1.1),rnd(.5,.9),e.dur*rnd(.35,.75),{pal:0,grow:1.9,drag:1.8,er0:.12,er1:.5,op:.85})}}   // 스텔스 연막: 한 번에 확 퍼지고 짙게 남음
  else if(e.type==='spot'&&e.who==='A'&&G){snd('counter.ring',{vol:.8})}}
 /* 먼지 구름: 그 자리에서 몇 초 동안 피어오르다 걷힘 */
 if((acc+=dt)>=CFG.every){acc=0;const low=window.__b3&&window.__b3.Q==='낮음';clouds=clouds.filter(c=>S.time<c.until);
  for(const c of clouds){const[x,z]=w3(c.x,c.y),r=c.r*.41,n=c.thick?(low?7:10):CFG.dust[low?1:0],k=c.thick?(low?2.6:1.8):1,left=Math.min(1,(c.until-S.time)/2);if(!c.thick&&window.TANK3&&TANK3.cloud(x,z,r))continue;for(let i=0;i<n;i++){const a=rnd(0,6.283),d=Math.sqrt(Math.random())*r;puff(new T.Vector3(x+Math.cos(a)*d,rnd(.3,1.6),z+Math.sin(a)*d),new T.Vector3(rnd(-.3,.3),rnd(.15,.6),rnd(-.3,.3)),rnd(.28,.5)*k,rnd(1,1.6)*k,{pal:c.thick?0:1,grow:1.6,drag:1.2,er0:.16,er1:.42,op:.55*left})}}}
 cloak(b,'A');cloak(b,'B');window.STEALTH3&&STEALTH3.tick(b,dt);
 /* 못 보는 상대: 마지막으로 본 자리의 실루엣 */
 const A=S.A,B=S.B,R=b.R.B,hide=A.spot===false&&!A.ttDark&&!B.dead&&!R.dead3&&!b.cine&&!S.over,waiting=window.SPOT3&&SPOT3.state().wait;
 if(!hide||waiting){if(hid){undress();hideTag();if(!R.dead3&&!waiting&&!b.cine)R.mirror.visible=R.shadow.visible=true;hid=false}return}
 hid=true;R.shadow.visible=false;
 const L=A.last;if(!L){undress();R.mirror.visible=false;hideTag();return}
 if(!G||G.R!==R||G.lx!==L.x||G.ly!==L.y){undress();const[x,z]=w3(L.x,L.y);G={R,map:new Map(),t:0,x,z,y:(R.ey||0),sx:R.mirror.scale.x,lx:L.x,ly:L.y}}
 G.t+=dt;const u=Math.min(1,G.t/CFG.fade);
 if(u<1){R.mirror.visible=true;dress(R);ghostMat().opacity=CFG.from+(CFG.to-CFG.from)*u;R.mirror.position.set(G.x,G.y,G.z);R.mirror.scale.x=G.sx;if(R.teamRing)R.teamRing.visible=false}
 else R.mirror.visible=false;
 place(b,G.x,4.4*(R.hk||1),G.z).textContent='마지막 확인 위치, 수색 중'}
window.SENSE3={CFG,tick,camB:S=>S.A.spot===false&&!S.over&&!S.B.dead&&S.A.last||null,   // 못 보는 동안 카메라는 마지막 본 자리를 잡음(따라가면 위치가 드러남)
 hidden:w=>w==='B'&&hid,state:()=>({hid,ghost:!!G,clouds:clouds.length,cloak:!!CL.A})};
})();
