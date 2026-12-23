/* 자폭 돌진 연출 — 개발 2팀, 2026-12-23 (윤호 "좀비형 자폭 돌진")
   무기를 다 잃은 기체가 과부하 상태로 비틀거리며 곧장 덮쳐 온다. 위치·폭발·승패는 battle-sim.js가 정하고 여기는 자세·빛·글자·소리만.
   읽는 값: bot.boom{t, trip(넘어져 미끄러지는 남은 초)} · hp.legs · 이벤트 boomStart{who} · boomTrip{who,cut,dur} · boom{who}
   move-fx.js의 MOVE3.pose가 RUSH3.pose(R,B,w,dt,lean)를, MOVE3.tick이 RUSH3.tick(b,dt)를 부른다 */
(function(){
const T=window.THREE;if(!T)return;
const CFG={
 lean:.5,hunch:.42,sway:.24,step:1.9,sink:.14,     // 숙이는 각도, 허리 굽힘, 좌우 비틀거림(라디안), 1초 걸음 수, 낮추는 높이
 twitch:[.25,.7],                                  // 몸을 움찔하는 간격(초)
 blink:[1.6,3],                                    // 붉은 점멸(1초 횟수): 멀 때, 가까울 때. 번쩍임이 과하지 않게 3번을 넘지 않음
 spark:16,smoke:7,                                 // 1초에 튀는 검은 스파크·등 뒤로 흘리는 연기 수
 trip:{cut:1.2,slow:.5,pitch:.95,sink:.35},        // 다리가 끊겨 넘어짐·맞아서 휘청(초), 앞으로 쏠리는 각도, 내려앉음
 near:12,far:55};                                  // 가까움·멂 기준(m): 점멸과 경보가 빨라짐
const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),RED=[2.2,.22,.12],MAX=60;
let F=null,ui=null,S0=null,ev=0;
const css=`#rush3{position:absolute;inset:0;z-index:5;pointer-events:none;display:none;font-family:'IBM Plex Sans KR',sans-serif;text-align:center}
#rush3.on{display:block}#b3d.cinema #rush3,#b3d:has(#b3end.open) #rush3,#b3d:has(#b3pit.open) #rush3{display:none}
#rush3 .rushV{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(120,0,0,0) 52%,rgba(150,8,8,.5));opacity:var(--k,.5);will-change:opacity}
#rush3 .rushB{position:absolute;left:50%;top:142px;transform:translateX(-50%);width:max-content;max-width:92vw;box-sizing:border-box;padding:8px 22px 9px;border:2px solid #ff4a3a;border-radius:6px;background:rgba(38,8,10,.92);color:#fff}
#rush3 .rushB b{display:block;font:700 26px/1.25 'IBM Plex Sans KR',sans-serif;color:#ff7a68}#rush3 .rushB span{display:block;margin-top:2px;font-size:15px;font-weight:600}#rush3 .rushB em{font-style:normal;color:#ffd27a}
#rush3 .rushB{transition:opacity .15s}#b3d:has(#ring3 .tx) #rush3 .rushB,#b3d:has(#ring3 .tx) #aimTip{opacity:0}/* 큰 타격 글자가 뜬 1.4초 동안은 자리를 비켜 줌 */
@media (max-width:760px){#rush3 .rushB{top:112px;padding:6px 14px 7px}#rush3 .rushB b{font-size:21px}#rush3 .rushB span{font-size:14px}}`;

function setup(b){
 const L=window.FEEL3&&FEEL3.L3||5,c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);
 const tex=new T.CanvasTexture(c),gl={};
 for(const w of['A','B'])gl[w]=[.95,.55].map(s=>{const o=new T.Sprite(new T.SpriteMaterial({map:tex,color:0xff2414,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false}));o.layers.set(L);o.renderOrder=6;o.visible=false;o.userData.s=s;b.scene.add(o);return o});
 const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0x07080b}),MAX);im.count=0;im.frustumCulled=false;im.layers.set(L);b.scene.add(im);
 F={b,gl,im,D:[],M:new T.Matrix4(),q:new T.Quaternion(),s:V(1,1,1),al:0}}
const ready=b=>{if(!b||!b.scene||!b.S)return false;if(!F||F.b!==b)setup(b);return true};
const gap=S=>Math.hypot(S.A.x-S.B.x,S.A.y-S.B.y),hot=S=>Math.max(0,Math.min(1,(CFG.far-gap(S))/(CFG.far-CFG.near)));
const snd=(k,o)=>window.SND&&SND.play&&SND.play(k,o),pan=R=>Math.max(-1,Math.min(1,R.mirror.position.x/10));
const say=(...a)=>setTimeout(()=>window.RING3&&RING3.say(...a),60);   // 같은 순간의 '다리 파괴!'보다 나중에 떠서 이 글자가 남게
const puff=(...a)=>window.FEEL3&&FEEL3.puff&&FEEL3.puff(...a);

function banner(S){
 if(!ui){const st=document.getElementById('b3stage');if(!st)return;document.head.appendChild(Object.assign(document.createElement('style'),{textContent:css}));ui=document.createElement('div');ui.id='rush3';ui.setAttribute('role','alert');ui.innerHTML='<div class="rushV"></div><div class="rushB"><b>⚠ 과부하 자폭 돌진!</b><span></span></div>';st.appendChild(ui)}
 const o=S&&!S.over&&!S.B.dead&&S.B.boom;ui.classList.toggle('on',!!o);if(!o)return;
 const cut=S.B.hp.legs<=0,t=`<em>${Math.round(gap(S))}m</em> · `+(cut?'다리가 끊겨 느려짐! 바디를 부수세요':'하체를 쏘면 느려지고, 바디를 부수면 멈춥니다'),sp=ui.querySelector('span');if(sp.innerHTML!==t)sp.innerHTML=t}

function trip(R,B,cut,dur){const m=R.ru;if(!m)return;m.tr={t:0,dur:dur||(cut?CFG.trip.cut:CFG.trip.slow),cut};const p=R.mirror.position;
 if(window.FEEL3&&FEEL3.kick)FEEL3.kick(...(cut?[.25,.16]:[.12,.1]));snd('land',{pan:pan(R),vol:cut?1:.6});if(cut)snd('ai.glitch',{pan:pan(R)});
 for(let i=0;i<(cut?16:7);i++){const a=rnd(0,6.28);puff(V(p.x,.14,p.z),V(Math.cos(a)*rnd(1.5,3.4),rnd(.1,.6),Math.sin(a)*rnd(1.5,3.4)),rnd(.13,.22),rnd(.5,.9),{pal:1,flat:.7,wide:1.3,drag:3,er0:.16,er1:.42,op:.75,grow:2.2})}}

window.RUSH3={CFG,
 /* 자세: pose3와 move-fx.js가 정한 자세 위에. lean에 더한 기울기는 부른 쪽이 몸 전체에 적용(허리 rotation.z는 매 화면 0으로 안 돌아오므로 건드리지 않음) */
 pose(R,B,w,dt,lean){const b=window.__B3?window.__B3():null;if(!ready(b))return;let m=R.ru;const on=!!B.boom&&!B.dead;
  if(!on&&!m)return;if(!m)m=R.ru={k:0,p:0,tw:0,nt:.3,legs:B.hp.legs,tr:null,bl:0};
  m.k+=((on?1:0)-m.k)*Math.min(1,dt*(on?5:8));const G=F.gl[w];
  if(!on&&m.k<.02){G.forEach(o=>o.visible=false);R.glbE=-1;R.ru=null;return}   // 붉은 빛을 끄고 원래 색으로(glbE=-1이면 pose3가 다시 칠함)
  const S=b.S,h=hot(S),g=R.mirror.position,v=Math.hypot(B.vx||0,B.vy||0),d=v>.05?V(B.vx/v,0,B.vy/v):V(Math.cos(B.hL),0,Math.sin(B.hL)),sd=V(-d.z,0,d.x),k=m.k,leg=R.spec.legs,bi=leg==='이족',cut=B.hp.legs<=0;
  if(on&&m.legs>0&&cut&&!(m.tr&&m.tr.cut)){trip(R,B,true);if(w==='B')say('다리 절단!','돌진이 크게 느려짐 · 이제 바디를 노리세요',' good')}m.legs=B.hp.legs;
  m.p+=dt*CFG.step*(cut?.55:1);const a=Math.sin(m.p*6.283),a2=Math.sin(m.p*2.32+1);
  if((m.nt-=dt)<=0){m.nt=rnd(...CFG.twitch);m.tw=rnd(.5,1)*(Math.random()<.5?-1:1)}m.tw*=Math.exp(-dt*7);
  const amp=bi?1:leg==='4족'?.55:.28;
  if(!cut||!bi)lean.addScaledVector(d,CFG.lean*amp*k*(1+.16*Math.abs(a)));
  lean.addScaledVector(sd,(CFG.sway*a+.12*a2+.12*m.tw)*amp*k);
  g.y-=(CFG.sink-.12*Math.abs(a))*k*(bi&&!cut?1:.3);R.bd.g.rotation.x+=CFG.hunch*amp*k+.1*m.tw*k;R.bd.g.rotation.y+=(.3*m.tw+.12*a2)*k;
  const J=R.bd.J;if(J&&J.armL){J.armL.rotation.x=-1.25*k+.3*a*k;J.armR.rotation.x=-1.05*k-.3*a*k}
  if(bi&&!cut&&R.legJ){const L=R.legJ,z=(n,x)=>{if(L[n])L[n].o.rotation.z+=x*k};z('hip_R',.32*a+.1);z('knee_R',-.5*Math.max(0,-a)-.12);z('hip_L',-.16*a-.2);z('knee_L',-.08);z('ankle_L',.24)}   // 한쪽 다리는 크게 내딛고 다른 쪽은 뻣뻣하게 끌림
  if(m.tr){const t=m.tr;t.t+=dt;const f=t.t/t.dur;if(f>=1)m.tr=null;else{const e=f<.18?Math.sin(f/.18*1.571):f<.6?1:Math.cos((f-.6)/.4*1.571),q=(t.cut?1:.45)*e;lean.addScaledVector(d,CFG.trip.pitch*q*(bi?1:.4));g.y-=CFG.trip.sink*q;
   if(t.cut&&f<.75&&window.MOVE3)for(let i=0;i<Math.ceil(dt*70);i++)MOVE3.line(V(g.x+d.x*rnd(-.2,1)+rnd(-.35,.35),.07,g.z+d.z*rnd(-.2,1)+rnd(-.35,.35)),V(-d.x*rnd(2,6)+rnd(-1.5,1.5),rnd(.8,3.4),-d.z*rnd(2,6)+rnd(-1.5,1.5)),{life:rnd(.2,.45),w:.03,len:.07,g:13,col:[1.5,.75,.22]})}}
  // 붉은 점멸: 몸 전체 색과 코어·관제 모듈 자리의 빛
  m.bl+=dt*(CFG.blink[0]+(CFG.blink[1]-CFG.blink[0])*h);const r=Math.pow(.5+.5*Math.sin(m.bl*6.283),1.6)*k;
  if(R.glbMats&&!(R.flash>0)){for(const x of R.glbMats)x.emissive.setRGB(.11*r,.006*r,.004*r);R.glbE=-1}
  if(R.visorM){R.visorM.color.setRGB(1,.12,.06);R.visorM.emissiveIntensity=.4+1.4*r}
  m.r=r;
  if(on&&dt>0){const c=R.bd.g.localToWorld(V(0,.7,0));
   if(Math.random()<dt*CFG.spark){for(let i=0;i<3;i++)if(F.D.length<MAX)F.D.push({p:c.clone().add(V(rnd(-.5,.5),rnd(-.4,.5),rnd(-.3,.3))),v:V(rnd(-3,3)-d.x*2,rnd(1,4.5),rnd(-3,3)-d.z*2),t:0,life:rnd(.3,.6),w:rnd(.02,.04)});
    if(window.MOVE3)MOVE3.line(c.clone().add(V(rnd(-.4,.4),rnd(-.3,.4),rnd(-.2,.2))),V(rnd(-3,3),rnd(1,4),rnd(-3,3)),{life:rnd(.15,.35),w:.026,len:.06,g:10,col:RED})}
   if(Math.random()<dt*CFG.smoke)puff(c.clone().addScaledVector(d,-.7),V(-d.x*1.6,rnd(.7,1.3),-d.z*1.6),rnd(.1,.17),rnd(.6,.95),{er0:.2,er1:.5,op:.7,grow:2.2,drag:1.8,rise:.5})}},   // 연기는 등 뒤로만 흘려 앞모습 윤곽을 안 가림
 tick(b,dt){if(!ready(b))return;const S=b.S;
  // 붉은 빛은 기울기까지 다 적용된 자리에 붙임(pose 안에서 재면 기울기 전 자리라 몸에서 떨어져 보임)
  for(const w of['A','B']){const R=b.R[w],m=R&&R.ru;if(!m)continue;R.mirror.updateMatrixWorld(true);const r=m.r||0,k=m.k,cp=b.cam.position,B=S[w];
   F.gl[w].forEach((o,i)=>{const p=i?null:R.bd.g.localToWorld(V(0,.55,.2)),q=p||window.AIM3&&AIM3.partAt(R,3)||R.bd.g.localToWorld(V(0,1.35,.1));o.visible=i===0||B.hp.head>0;o.position.copy(q).addScaledVector(V().subVectors(cp,q).normalize(),.3);const s=o.userData.s*(.8+.75*r);o.scale.set(s,s,1);o.material.opacity=(.3+.6*r)*k});}
  if(S!==S0){S0=S;ev=0;snd('overload.alarm',{vol:0});snd('base.klaxon',{vol:0})}   // 처음 부르면 파일을 미리 받아 둠
  for(;ev<S.events.length;ev++){const e=S.events[ev];
   if(e.type==='boomStart'){F.al=0;if(e.who==='B')snd('base.klaxon',{vol:.9});if(window.FEEL3&&FEEL3.kick)FEEL3.kick(.15,.1)}
   else if(e.type==='boomTrip'&&b.R[e.who]&&b.R[e.who].ru){const m=b.R[e.who].ru;if(!(m.tr&&m.tr.cut)){trip(b.R[e.who],S[e.who],!!e.cut,e.dur);if(e.cut)m.legs=0;if(e.who==='B')say(...(e.cut?['다리 절단!','돌진이 크게 느려짐 · 이제 바디를 노리세요',' good']:['돌진 저지!','휘청이며 느려짐 · 한 발 더',' good']))}}
   else if(e.type==='boom'&&b.R[e.who])b.R[e.who].blown=1}
  const B=S.B,on=!!B.boom&&!B.dead&&!S.over;banner(b.cine||b.pit||b.result?null:S);
  if(F.was&&F.was===S&&B.dead&&!b.R.B.blown){F.was=null;say('원거리 격파!','덮쳐 오기 전에 멈춰 세움',' good')}F.was=on?S:F.was===S&&B.dead?F.was:null;
  if(on&&!b.cine&&!b.pit){const h=hot(S);if(ui)ui.firstChild.style.setProperty('--k',(.35+.45*h*(.6+.4*Math.sin(performance.now()/1000*6.283*1.2))).toFixed(2));
   if((F.al-=dt)<=0){F.al=1.15-.55*h;snd('overload.alarm',{vol:.55+.35*h,rate:1+.18*h,pan:pan(b.R.B)})}}
  let n=0;F.D=F.D.filter(c=>{c.t+=dt;if(c.t>=c.life)return false;c.v.y-=11*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<.03){c.p.y=.03;c.v.y*=-.3}const s=c.v.length()||1;F.q.setFromUnitVectors(V(0,1,0),c.v.clone().divideScalar(s));F.s.set(c.w,.06+s*.05,c.w);F.im.setMatrixAt(n++,F.M.compose(c.p,F.q,F.s));return true});F.im.count=n;F.im.instanceMatrix.needsUpdate=true},
 state(){const b=window.__B3?window.__B3():null;return{banner:!!(ui&&ui.classList.contains('on')),glow:F?F.gl.B.some(o=>o.visible):false,bits:F?F.D.length:0,trip:!!(b&&b.R.B.ru&&b.R.B.ru.tr)}}};
})();
