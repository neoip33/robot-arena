/* 능동 방어 모듈 요격 화면 — 개발 2팀, 2026-12-24 (윤호 "능동 방어가 화려하고 멋있을 것 같아")
   화면 전용. 계산(battle-sim.js)의 aps{who,foe,kind,ok,at,x,y,left}·apsReady{who,left}·bot.aps{n,t}를 읽음.
   발사기 노드 aps_turret_L/R(y축 회전)·aps_muzzle_L/R·aps_lamp_L/R 이 없는 모델이면 머리 위에서 쏨 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={slew:18,            // 발사기가 도는 빠르기
 burst:[1,.55],                // 공중 폭발 크기 (PC, 폰 '낮음')
 frag:[34,12],                 // 파편 수
 shake:[.16,.12],max:3};       // 흔들림, 겹쳐 그리는 요격 수
const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),SC=.41;
const AM=[1.35,.62,.12],WH=[1.3,1.15,.8],CY=[.1,.85,1.2],GR=[.75,.66,.52];
const line=(p,v,o)=>window.MOVE3&&MOVE3.line(p,v,o);
const puff=(...a)=>window.FEEL3&&FEEL3.puff&&FEEL3.puff(...a),kick=(...a)=>window.FEEL3&&FEEL3.kick&&FEEL3.kick(...a);
const snd=(k,o)=>{const S=window.SND;if(S&&S.map&&S.map.events&&S.map.events[k])S.play(k,o)};
const low=()=>window.__b3&&window.__b3.Q==='낮음';
const B3=()=>window.__B3&&window.__B3();
const css=document.createElement('style');css.textContent=`.apsTag{position:absolute;z-index:7;transform:translate(-50%,-100%);padding:1px 8px 3px;background:rgba(10,20,34,.82);border:1px solid rgba(95,224,208,.8);color:#dffaf6;font:600 13px "IBM Plex Sans KR",sans-serif;white-space:nowrap;pointer-events:none}
.apsTag.off{border-color:rgba(160,170,184,.6);color:#aab4c2}.apsTag.no{border-color:#ff9a1f;color:#ffd7a0}`;
const live=[],tags={};
const shown=(o,root)=>{for(;o&&o!==root;o=o.parent)if(!o.visible)return false;return true};
const nodes=R=>{if(!R.aps||R.apsOf!==R.root){R.apsOf=R.root;R.aps=['L','R'].map(k=>({k,t:[],m:[],l:[],a:0}));R.root.traverse(o=>{const m=/^aps_(turret|muzzle|lamp)_([LR])(_\d+)?$/.exec(o.name);if(m)R.aps[m[2]==='L'?0:1][m[1][0]==='t'?'t':m[1][0]==='m'?'m':'l'].push(o)})}return R.aps};   // 같은 이름이 겉모습 단계마다 있을 수 있어 모두 움직임
const vis=(R,list)=>list.find(o=>shown(o,R.root))||list[0];
const head=R=>V(R.mirror.position.x,R.mirror.position.y+4.2*(R.hk||1),R.mirror.position.z);
/* 그 큰 탄의 화면 탄: 쏜 쪽·종류가 같은 가장 새것 */
const shotOf=(b,e)=>{for(let i=b.FX.length-1;i>=0;i--){const f=b.FX[i];if(f.e&&f.e.who===e.foe&&f.e.kind===e.kind&&!f.done&&!f.aps)return f}return null};
function event(e){const b=B3();if(!b||!b.R)return;const R=b.R[e.who];if(!R)return;const f=shotOf(b,e);
 const C=window.RA&&RA.SIM&&RA.SIM.C,w=C&&e.x!=null?[(e.x-C.arena/2)*SC,(e.y-C.depth/2)*SC]:null;let P;
 if(f&&w){const dx=f.to.x-f.from.x,dz=f.to.z-f.from.z,L2=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((w[0]-f.from.x)*dx+(w[1]-f.from.z)*dz)/L2));P=V(w[0],f.from.y+(f.to.y-f.from.y)*u,w[1])}
 else if(f)P=f.from.clone().lerp(f.to,.8);else if(w)P=V(w[0],2.5,w[1]);else return;
 if(f&&e.ok){f.aps=1;f.to=P.clone();f.t1=Math.max(f.t0+.02,e.at);f.off=null;f.thru=null;if(f.ctrl)f.ctrl=f.from.clone().lerp(P,.5).add(V(0,2,0))}
 else if(f){f.aps=1;if(f.e.arrive>f.t0)f.t1=Math.max(f.t1,f.e.arrive)}   // 못 막은 탄도 계산과 같은 빠르기로 날아와, 요격탄과 스친 뒤에 맞음
 const N=nodes(R),t0=vis(R,N[0].t),t1=vis(R,N[1].t),side=t0&&t1&&t1.getWorldPosition(V(0,0,0)).distanceTo(P)<t0.getWorldPosition(V(0,0,0)).distanceTo(P)?1:0,n=N[side],tu=side?t1:t0;
 if(tu){const q=tu.parent.worldToLocal(P.clone()).sub(tu.position);n.aim=Math.atan2(-q.z,q.x);n.hold=.9}   // 파일 +x가 앞, rotation.y + 는 R 쪽
 const mu=vis(R,n.m),m=mu?mu.getWorldPosition(V(0,0,0)):head(R),to=e.ok?P:P.clone().add(V(rnd(-1.2,1.2),rnd(.8,1.8),rnd(-1.2,1.2)));
 const d=to.clone().sub(m).normalize(),at=Math.max(b.S.time+.08,e.at!=null?e.at:b.S.time+.18),bt=b.S[e.who].b,re=bt&&bt.apsReact!=null?bt.apsReact:C&&C.aps&&C.aps.react||0,go=Math.max(b.S.time,Math.min(at-.08,(e.t!=null?e.t:b.S.time)+re));   // 반응 시간 동안 발사기가 먼저 돌고, 그 뒤에 쏨
 if(live.length>=CFG.max)live.shift();live.push({R,m,to,ok:!!e.ok,t:0,t0:go,at,d,fired:0,who:e.who,left:e.left})}
/* ① 발사 섬광 */
function launch(q){const m=q.m,d=q.d;q.fired=1;line(m.clone().addScaledVector(d,.45),V(0,0,0),{life:.14,w:.34,len:.9,dir:d,col:CY,a:1});line(m.clone().addScaledVector(d,.3),V(0,0,0),{life:.12,w:.16,len:.6,dir:d,col:WH,a:1});
 window.BLAST3&&BLAST3.glow(m,CY,.5,1,.2);snd('shot.소구경',{vol:.9});snd('counter.ring',{vol:.7})}
/* ③ 공중 폭발: 호박색 불꽃과 파편(피해 없음) */
function burst(f){const p=f.to,i=low()?1:0,k=CFG.burst[i],back=f.from.clone().sub(p).normalize();if(window.BOOM3&&BOOM3.air(p,back))return;
 if(window.BLAST3){BLAST3.boom(p,1.5*k);BLAST3.glow(p,AM,1.2,2.6*k,.3)}
 for(let j=0;j<CFG.frag[i];j++){const a=rnd(0,6.283),h=rnd(-.4,1),sp=rnd(4,13),v=V(Math.cos(a)*sp,h*sp*.7,Math.sin(a)*sp).addScaledVector(back,-rnd(0,6));line(p.clone(),v,{life:rnd(.25,.7),w:j%3?.05:.12,len:j%3?.09:.02,g:16,col:j%3?(j%2?AM:WH):GR,a:1})}
 for(let j=0;j<(i?3:8);j++)puff(p.clone().add(V(rnd(-.4,.4),rnd(-.3,.3),rnd(-.4,.4))),V(rnd(-1.5,1.5),rnd(-.3,1.2),rnd(-1.5,1.5)),rnd(.16,.3),rnd(.6,1),{pal:j<3?2:1,grow:2.2,drag:3,er0:.16,er1:.45,op:.75});
 kick(...CFG.shake);snd('explode.small',{vol:1});snd('hit.bounce',{vol:.8})}
function tag(b,w,txt,cls){let t=tags[w];if(!t){t=tags[w]=document.createElement('div');if(!css.parentNode)document.head.append(css)}const host=b.ren.domElement.parentNode;if(t.parentNode!==host)host.append(t);t.className='apsTag'+(cls?' '+cls:'');if(t.textContent!==txt)t.textContent=txt;return t}
const P2=V(0,0,0);
function place(b,el,pos){const cv=b.ren.domElement;P2.copy(pos).project(b.cam);el.style.display=P2.z>1?'none':'';el.style.left=(cv.offsetLeft+(P2.x+1)/2*cv.clientWidth)+'px';el.style.top=(cv.offsetTop+(1-P2.y)/2*cv.clientHeight)+'px'}
function tick(b,dt){if(!b||!b.S||!b.R)return;
 /* ② 요격탄: 청록 빛 꼬리 */
 for(let i=live.length-1;i>=0;i--){const q=live[i];if(b.S.time<q.t0)continue;if(!q.fired)launch(q);const u=Math.min(1,Math.max(0,(b.S.time-q.t0)/(q.at-q.t0))),at=q.m.clone().lerp(q.to,u),d=q.to.clone().sub(q.m),L=d.length();d.normalize();const tail=Math.min(L*u,3.2);
  if(tail>.05){line(at.clone().addScaledVector(d,-tail/2),V(0,0,0),{life:.06,w:.34,len:tail,dir:d,col:CY,a:1});line(at.clone().addScaledVector(d,-tail*.2),V(0,0,0),{life:.06,w:.15,len:tail*.4,dir:d,col:WH,a:1})}
  if(u>=1){if(!q.ok){line(q.to.clone(),d.clone().multiplyScalar(30),{life:.3,w:.1,len:.06,col:CY,a:.8});q.miss=1}q.done=(q.done||0)+dt;if(q.done>1.1||q.miss)live.splice(i,1);
   if(q.miss){q.R.apsSay={t:1.2,txt:'요격 실패',cls:'no'}}else if(!q.said){q.said=1;q.R.apsSay={t:1.4,txt:'요격'+(q.left!=null?', 남은 요격탄 '+q.left:''),cls:''}}}}
 for(const w of['A','B']){const R=b.R[w],B=b.S[w];if(!R||!B)continue;const has=B.aps&&!B.dead&&!R.dead3&&!b.cine&&!b.S.over,el=tags[w];
  if(B.aps){for(const n of nodes(R)){if(n.t.length){n.hold=Math.max(0,(n.hold||0)-Math.max(0,dt));const to=n.hold>0?n.aim||0:0;let da=to-n.a;da=Math.atan2(Math.sin(da),Math.cos(da));n.a+=da*Math.min(1,dt*CFG.slew);for(const o of n.t)o.rotation.y=n.a}for(const o of n.l)o.visible=B.aps.n>0}}
  const s=R.apsSay;if(s&&(s.t-=dt)<=0)R.apsSay=null;
  if(has&&(R.apsSay||B.aps.n<=0)){const out=B.aps.left!=null&&B.aps.left<=0,re=window.RA&&RA.SIM&&RA.SIM.C.aps?RA.SIM.C.aps.recharge:6,e=tag(b,w,R.apsSay?R.apsSay.txt:out?'요격탄 소진':'요격 재충전 '+Math.max(1,Math.ceil(re-(B.aps.t||0)))+'초',R.apsSay?R.apsSay.cls:'off');place(b,e,head(R).add(V(0,.6,0)))}else if(el)el.style.display='none'}}
window.APS3={CFG,event,burst,tick};
})();
