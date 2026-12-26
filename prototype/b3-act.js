/* 로봇 움직임: 자세·걸음·휘두르기, 떠오르는 피해 숫자, 맞는 소리, 전투 이벤트 처리
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 로봇 자세: 전투 계산의 위치·하체 방향(hL)·몸통 방향(hT)을 그대로. 왼쪽을 볼 때는 거울로 뒤집어 도트처럼 무기 쪽이 카메라를 봄 ── */
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 4족 걸음(quad-gait.js): 화면에서 실제로 움직인 만큼 발을 디뎌 미끄러지지 않게. 세계 속도 → 로봇 기준(좌우 거울·하체 방향을 되돌림)
function quad3(R,b,yL,side,dt){if(!(dt>0))return;const p=R.mirror.position,q=R.q0||(R.q0={x:p.x,z:p.z,y:yL,s:side});let vx=(p.x-q.x)/dt,vz=(p.z-q.z)/dt;const sp=Math.hypot(vx,vz),lk=R.lk||1,k=(sp>9?9/sp:1)/lk,flip=q.s!==side,w=flip?0:Math.max(-3,Math.min(3,wrap(yL-q.y)/dt));q.x=p.x;q.z=p.z;q.y=yL;q.s=side;vx*=k*side;vz*=k;
 const c=Math.cos(yL),s=Math.sin(yL),dead=(R.lv[1]||0)>=2,wall=window.ROOF3?ROOF3.gait(R,b,dt):null,snipe=wall==null&&((b.roof&&b.roof.ph==='on')||Math.hypot(vx,vz)<.25)?1:0;R.root.position.y=lk*R.quad.step(dt,{side:wall!=null?0:vx*c-vz*s,fwd:wall!=null?wall/lk:vx*s+vz*c,turn:w,crouch:Math.max(Math.min(1,R.tellA||0),snipe*.85),brace:snipe||R.recoil>.15?1:0,limp:dead?R.limp:null})}
// 이족 걸음(biped-gait.js): 위와 같은 방식. 대시·도약 중과 다리가 부서진 뒤에는 발을 땅에 묶지 않음(그 자세는 move-fx.js). 등장 컷은 콘티가 자세를 정하므로 선 자세로
function biped3(R,b,yL,side,dt,mv){const G=R.gait,p=R.mirror.position,q=R.q0||(R.q0={x:p.x,z:p.z,y:yL,s:side}),c=B3.cine;if(c&&c.k==='entry'&&B3.R[c.w]===R){const o=G.reset();R.root.position.set(0,-o.crouch*(R.lk||1),0);R.q0=null;R.crouch=0;return}
 let vx=0,vz=0,w=0;if(dt>0){const flip=q.s!==side,u=Math.hypot(p.x-q.x,p.z-q.z)/dt,k=(u>7?7/u:1)/(R.hk||1)/(R.lk||1)/dt;vx=(p.x-q.x)*k*side;vz=(p.z-q.z)*k;w=flip?0:Math.max(-4,Math.min(4,wrap(yL-q.y)/dt));q.x=p.x;q.z=p.z;q.y=yL;q.s=side}
 const cs=Math.cos(yL),sn=Math.sin(yL),o=G.step(dt,{side:vx*cs-vz*sn,fwd:vx*sn+vz*cs,turn:w,free:!!b.boost||b.dead||b.drag||(R.lv[1]||0)>=2,crouch:b.drag||b.hp.legs<=0?0:(R.crouch||0)/(R.lk||1)}),lk=R.lk||1;R.crouch=0;   // 굽힘은 매 화면 쓰고 비움: 다리가 부서지면 비우는 곳(move-fx.js biped)을 안 지나 움츠림·방패 세우기가 쌓여 기체가 땅속으로 꺼졌음(2026-12-26 윤호)
 R.root.position.set(-o.sway*cs*lk,(o.y-o.crouch)*lk,o.sway*sn*lk);const m=o.mv,a=Math.sin(o.phase*6.283);if(mv){R.bd.g.position.y-=R.lg.bob(B3.t,mv)+.04;R.bd.J.armL.rotation.x=.05-a*.4*m}R.bd.g.rotation.x+=.03*m+(window.STANCE3&&STANCE3.gait&&!b.dead?STANCE3.CFG.lean*(1-STANCE3.CFG.fly*o.fly):0)}
// 보스의 궤도 다리: 걷지 않고 미끄러짐. 두 다리가 번갈아 앞뒤로 조금 밀려 나가고 무거운 몸이 늦게 출렁임
function glide3(R,t,mv,dt){R.gk=(R.gk||0)+((mv&&!(R.lv[1]>=2)?1:0)-(R.gk||0))*Math.min(1,dt*2.5);const k=R.gk,a=Math.sin(t*2.6);for(const g of R.glide)if(!g.o.userData.popped)g.o.position.x=g.x+a*.16*k*g.k;
 R.bd.g.position.y+=(Math.sin(t*5.2-.6)*.05-.05)*k+Math.sin(t*1.1)*.012;R.bd.g.position.x+=a*.05*k;R.bd.g.rotation.x+=Math.sin(t*2.6-.8)*.025*k}
function pose3(R,b,t,dt){const [x,z]=w3(b.x,b.y),side=Math.cos(b.hT)<0?-1:1;
 R.kb.multiplyScalar(Math.exp(-dt*9));const lp=R.lv[1]||0;R.ey=(b.elev||0)*SC3;R.mirror.position.set(x+R.dx+R.kb.x,R.dropY+R.ey,z+(R.dz||0)+R.kb.z);R.mirror.rotation.z=-R.kb.x*.5+(lp&&b.moving&&!b.dead?Math.sin(t*7)*.03*lp:0);R.mirror.scale.x=side;{const on=b.roof&&b.roof.ph==='on',up=R.dropY+(on?0:R.ey);if(R.cast)R.cast.visible=!on;/* 옥상에서는 긴 그림자가 허공에 뜨므로 끔 */R.shadow.position.set(x+R.dx+R.kb.x,.01+(on?R.ey+.03:0),z+(R.dz||0)+R.kb.z);R.shadow.scale.setScalar((up>0?Math.max(.3,1-up/12):1)*(R.hk||1))}
 const loc=h=>Math.atan2(side*Math.cos(h),Math.sin(h));const yL=loc(b.hL),yT=loc(b.hT);R.root.rotation.y=yL;R.bd.g.rotation.y=wrap(yT-yL);
 if(B3.map&&B3.map.canal)B3.map.canal.stand(R,SC3,dt);   // 서울 물길: 물에 들어오면 바닥까지 내려서고 아치 다리 위에서는 올라섬(화면만, 승패 계산과 무관)
 const mv=(b.moving&&!B3.S.over||R.rolling)&&!b.dead;R.lg.update(t,mv,dt);
 if(R.cleat.length){const f=Math.floor((((R.lg.getRoll()/R.lg.spacing)%1)+1)%1*4)%4;R.cleat.forEach((fr,i)=>fr.forEach(m=>m.visible=i===f))}
 R.recoil=Math.max(0,R.recoil-dt*.6);R.bd.g.position.set(0,R.lg.hip+R.lg.bob(t,mv)-(R.lv[1]?(.04+Math.max(0,Math.sin(t*7))*.05)*R.lv[1]*(mv?1:.4):0),-R.recoil);
 const rl=(b.guns&&b.guns[0]&&b.guns[0].reloadT>0)?(R.rlK=Math.min(1,(R.rlK||0)+dt*4)):(R.rlK=Math.max(0,(R.rlK||0)-dt*4));R.bd.J.armR.rotation.x=-.35-R.recoil*2+rl*.3;R.bd.J.elR.rotation.x=-1.25+rl*.55;if(R.guns[0])R.guns[0].g.rotation.z=(R.guns[0].baseRz??(R.guns[0].baseRz=R.guns[0].g.rotation.z))+rl*.22;R.bd.J.armL.rotation.x=mv?Math.sin(t*7)*.4:.05+Math.sin(t*1.5)*.03;R.bd.J.elL.rotation.x=-.35;R.bd.g.rotation.x=.06;
 // v0.3 예비 동작(자세 낮춤·떨림·불꽃/김)과 경직(뒤로 젖혀짐)
 const tk=b.pat&&b.pat.ph==='tell'?1:0;R.tellA=(R.tellA||0)+(tk-(R.tellA||0))*Math.min(1,dt*8);if(R.tellA>.02){R.bd.g.position.y-=.22*R.tellA;R.bd.g.rotation.x+=.18*R.tellA;R.bd.g.position.x=Math.sin(t*60)*.012*R.tellA;
  if(Math.random()<dt*14*R.tellA){const p=R.mirror.position,k=b.pat.kind;if(k==='rush'||k==='salvo')burst3(p.x+(Math.random()-.5)*.8,2.2+Math.random(),p.z-.4,3,'spark');else smoke3(p.x+(Math.random()-.5)*.6,(3+Math.random()*.6)*(R.hk||1),p.z,0,.6,.5)}}
 if(R.stagT>0){R.stagT=Math.max(0,R.stagT-dt);const k=Math.sin(Math.PI*R.stagT/SIM.C.v03.stag);R.bd.g.rotation.x-=.32*k;R.bd.g.position.y-=.12*k}
 window.MSKFX&&MSKFX.body(R,b,dt,t);
 R.spin=Math.max(0,R.spin-dt);for(const g of R.guns){g.br.rotation.z+=R.spin>0?dt*28:0;if(g.bar)g.bar.rotation.x+=R.spin>0?dt*30:0}
 for(const g of R.guns)if(g.kick>0&&g.base){g.kick=Math.max(0,g.kick-dt*3.2);const k=g.kick,off=k>.85?(1-k)/.15:Math.pow(k/.85,2);g.g.position.copy(g.base).addScaledVector(g.kdir,off*.32)}
 R.reel=Math.max(0,(R.reel||0)-dt*2.2);if(R.reel>0){R.bd.g.rotation.x+=-Math.sin(R.reel*Math.PI)*.28*(R.reelP||1);R.bd.g.rotation.z=Math.sin(R.reel*9)*.06*R.reel}
 for(const f of R.bd.J.flames){const k=.75+Math.random()*.35+(mv?.4:0);f.scale.set(1,k,1);f.position.y=.39-.25*k}
 R.flash=Math.max(0,R.flash-dt);R.toonV.emissive.setScalar(R.flash>0?.55*R.flash/.08:0);
 if(R.glbMats){const e=R.flash>0?.45*R.flash/.08:0;if(e!==R.glbE){R.glbE=e;for(const m of R.glbMats)m.emissive.setScalar(e)}}
 if(R.radar&&b.hp.head>0)R.radar.rotation.y=t*2.2;   // 정찰 헤드의 도는 레이더
 if(R.legU){const tg=mv&&!(R.lv[1]>=2)?Math.sin(t*7):0;R.legU.value+=(tg-R.legU.value)*Math.min(1,dt*10)}
 if(R.quad)quad3(R,b,yL,side,dt);
 if(R.outrig)R.outrig.set(Outrig.amount(b.anchor));   // 앵커 록: 지지대 펴고 접기
 if(R.guns.some(g=>g.mace))mace3(R,b,dt,t);if(R.slideT>0)slide3(R,b,dt);
 if(R.arms){const S=B3.S,foe=S.A===b?S.B:S.A,yF=loc(Math.atan2(foe.y-b.y,foe.x-b.x)),eq=R.spec.equip||[];BodyArm.tick(R.arms,{dt,t,mv,foeYaw:yF-yT-(R.bd.g.rotation.y-wrap(yT-yL)),near:Math.hypot(foe.x-b.x,foe.y-b.y)<9,dead:b.dead,calm:!!b.cruise||S.over,
  gun(k){const i=eq.findIndex((e,i)=>(e.slot??i)%4===k&&!e.at);if(i<0||!R.guns[i])return null;if((P3.by[eq[i].key]||{}).family==='방패')return{shield:true,live:b.hp.shield>0};const s=(b.guns||[]).find(x=>x.part===SIM.GUN_PARTS[i]);return s&&{live:b.hp[s.part]>0,jam:s.jam>0,reload:s.reloadT>0}}})}
 if(R.glide)glide3(R,t,mv,dt);
 if(R.gait&&!R.glide)biped3(R,b,yL,side,dt,mv);
 else if(R.legJ){const u=R.legU.value,J=R.legJ;for(const s of['L','R']){const v=s==='L'?u:-u,b=Math.max(0,-v);J['hip_'+s].o.rotation.z=J['hip_'+s].z+v*.3;if(J['knee_'+s])J['knee_'+s].o.rotation.z=J['knee_'+s].z-b*.34;if(J['ankle_'+s])J['ankle_'+s].o.rotation.z=J['ankle_'+s].z+b*.14}}
 if(b.hp.head<=0&&!R.dead3){R.bd.g.rotation.y+=Math.sin(t*2.3)*.16+Math.sin(t*5.7)*.06;if(Math.random()<dt*3){const p=partPoint(R,3);burst3(p.x,p.y,p.z,4,'spark')}}   // 머리 완파: 조준이 흔들리고 머리에서 불꽃(명중 55%·회피 50%로 떨어진 것을 눈으로)
 const eyesOff=(b.t.head>0&&Math.sin(t*40)>0)||R.lv[3]>=2;const ek=R.eyeK??1;R.visorM.emissiveIntensity=eyesOff?0:.6*ek;R.visorM.color.set(eyesOff||ek<.5?RAMP.black[1]:RAMP.visor[1]);if(R.glow)for(const[m,c]of R.glow)m.color.copy(c).multiplyScalar(eyesOff?.06:Math.max(.06,ek));
 if(R.pose==='win'){if(R.spec.legs==='캐터필러')R.bd.g.rotation.y=B3.t*2.2;else{R.wp=Math.min(1,(R.wp||0)+dt*3);R.bd.J.armR.rotation.x=-.35-2.3*R.wp;R.bd.J.elR.rotation.x=-1.25+1*R.wp;R.bd.J.armL.rotation.x=-.4*R.wp}}else R.wp=0}
// 공성 철퇴: 다음 타격이 다가오면 치켜들고(계산의 남은 시간 g.cd에 맞춤), 타격 이벤트가 오면 MACE_DN초에 내려쳐 피해 순간과 맞춤
const RAM_DN=.1,MACE_NEAR=9;
// 무기별 동작 시간. 계산의 발사 간격(rof)보다 길면 줄여서 다음 공격과 겹치지 않게 함(간격 숫자가 바뀌어도 여기는 그대로)
function swing3(g,s){const M=g.mace,iv=s&&s.w.rof?1/s.w.rof:9;return{dn:M.dn||RAM_DN,back:Math.min(M.back||.85,Math.max(.25,iv-(M.dn||RAM_DN)-.14)),lift:Math.min(M.lift||.6,iv*.42)}}
// 유압 브레이커가 닿는 순간: 쇳덩이 충격(불꽃·파편·바닥 먼지 고리·흔들림·잠깐 멈춤)
function ram3(f){if(f.done)return;f.done=1;const p=f.mace.mace.getWorldPosition(new T.Vector3()),miss=f.e.res==='miss'||f.e.res==='dodge',sh=B3.R[f.e.who],tg=B3.R[f.tw],dx=tg.mirror.position.x-sh.mirror.position.x,dz=tg.mirror.position.z-sh.mirror.position.z,l=Math.hypot(dx,dz)||1;
 if(miss){B3.shake=Math.max(B3.shake,.14);arrive3(f);return}
 f.to.lerp(p,.6);const q=f.to;burst3(q.x,q.y,q.z,54,'spark');burst3(q.x,q.y,q.z,22,'debris');light3(q,0xffd9a0,45,.16);sh.recoil=Math.max(sh.recoil||0,.34);stop3(.09);B3.shake=Math.max(B3.shake,.55);
 for(let i=0;i<14;i++){const a=i/14*6.283;part3(P3S,{x:q.x+Math.cos(a)*.3,y:.14,z:q.z+Math.sin(a)*.3,vx:Math.cos(a)*3.4+dx/l*1.5,vy:.35,vz:Math.sin(a)*2.6+dz/l*1.5,g:0,t:0,life:.55+Math.random()*.25,size:.42,grow:1.5,col:[[.6,.58,.54],[.36,.36,.37]],a:.5})}
 for(let i=0;i<8;i++)part3(P3A,{x:p.x,y:p.y,z:p.z,vx:(Math.random()-.5)*2-dx/l*3,vy:1+Math.random()*2,vz:(Math.random()-.5)*2-dz/l*3,g:0,t:0,life:.22,size:.4,grow:1.4,col:COLS.white,a:.5});   // 옆으로 뿜는 압력 김
 const pn=pan3(f.e.who);if(!melee3(f.e)){SND.play('asm.stomp',{pan:pn,rate:.8});SND.play('push',{pan:pn,delay:.04})}arrive3(f)}
// 밀려나는 동안: 발밑을 긁는 먼지와 불꽃
function slide3(R,b,dt){R.slideT-=dt;if(b.dead||!b.shove||b.shove.t<0||Math.hypot(b.vx||0,b.vy||0)<1)return;const p=R.mirror.position,k=Math.min(1,Math.hypot(b.vx,b.vy)/10);R.bd.g.rotation.x-=.42*k;R.bd.g.position.y-=.16*k;   // 상체가 뒤로 꺾인 채 밀림
 if(Math.random()<dt*46*k)part3(P3S,{x:p.x+(Math.random()-.5)*1.3,y:.12,z:p.z+(Math.random()-.5)*.8,vx:(Math.random()-.5)*.8,vy:.5+Math.random()*.5,vz:(Math.random()-.5)*.8,g:0,t:0,life:.7+Math.random()*.4,size:.4,grow:1.5,col:[[.6,.58,.54],[.36,.36,.37]],a:.45});
 if(Math.random()<dt*30*k)burst3(p.x+(Math.random()-.5)*1.1,.1,p.z+(Math.random()-.5)*.6,3,'spark')}
const f3touch=(g,tg)=>window.MELEE3&&g.landed&&!tg.dead3&&tg.mirror.visible;   // 플라즈마: 실제로 맞았을 때만 지짐
/* 양손 무기의 내딛기(화면만): 계산은 치자마자 뒤로 빠지지만 큰 무기는 아직 휘두르는 중이라, 치는 동안 기체 그림을 날이 닿는 거리에 두고 상체를 상대에게 고정했다가 놓아줌.
   돌려주는 y = 상체가 상대를 보는 각(다리 기준). 계산의 자리·판정은 그대로 */
const was2=g=>g.swing<=0;
function step2(R,b,foe,tg,M,k,g,dt){const m=R.mirror,p=m.position,q=tg.mirror.position,dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1,H=MaceArm.HIT;
 const on=g.swing==null?0:k<H?Math.max(0,(k-.42)/(H-.42)):1-Math.max(0,Math.min(1,((k-H)/(1-H)-.38)/.45)),w=on*on*(3-2*on);R.plant=g.swing==null?0:k<H?1:w;if(g.swing==null||g.l0==null||was2(g))g.l0=l;   // 한 손 무기는 휘두르기 시작한 거리를 지킴

 if(w>0){const go=(M.two?Math.max(-.7,Math.min(1.9,l-M.reach)):Math.max(0,Math.min(1.9,l-g.l0)))*w;p.x+=dx/l*go;p.z+=dz/l*go;m.rotation.x*=1-.85*w;m.rotation.z*=1-.85*w;R.bd.g.rotation.x*=1-w;R.bd.g.rotation.z*=1-w}
 const y0=R.bd.g.rotation.y,near=g.swing!=null?1:Math.min(1,k/.2),yF=Math.atan2(dx*(m.scale.x<0?-1:1),dz)-m.rotation.y-R.root.rotation.y;let d=yF-y0;d=Math.atan2(Math.sin(d),Math.cos(d));if(!M.two){if(Math.abs(d)>.25)R.bd.g.rotation.y=y0+(d-Math.sign(d)*.25)*w;return null}/* 한 손: 스쳐 지나가며 쳐도 상체가 상대를 보게 */return{y:y0+d*near}}
function mace3(R,b,dt,t){const S=B3.S,foe=S.A===b?S.B:S.A,tg=B3.R[S.A===b?'B':'A'];
 R.guns.forEach((g,i)=>{const M=g.mace;if(!M||!g.g.visible)return;const s=(b.guns||[]).find(x=>x.part===SIM.GUN_PARTS[i]);if(!s||b.hp[s.part]<=0)return;
  if(window.MSKFX&&MSKFX.frame(R,b,g,tg,SIM.GUN_PARTS[i],dt))return;   // 근접 기술 동작(melee-skill-fx.js)
  const W=swing3(g,s),kOf=t=>t<W.dn?.42+(MaceArm.HIT-.42)*Math.max(0,t)/W.dn:Math.min(1,MaceArm.HIT+(1-MaceArm.HIT)*(t-W.dn)/W.back),was=g.swing;
  if(g.swing!=null){g.swing+=dt;if(g.swing>W.dn+W.back)g.swing=null}
  let k=0;if(g.swing!=null)k=kOf(g.swing);
  else{const near=!b.dead&&!S.over&&Math.hypot(foe.x-b.x,foe.y-b.y)<MACE_NEAR+(b.rad||2)+(foe.rad||2),want=near&&b.pat&&b.pat.ph&&b.pat.kind==='rush'?.42:near?.42*(1-Math.max(0,Math.min(1,s.cd/W.lift))):0;g.mcU=(g.mcU||0)+Math.max(-dt*.9,Math.min(dt*Math.max(1.4,.6/W.lift),want-(g.mcU||0)));k=g.mcU}
  if(g.swing!=null)g.mcU=0;
  g.limp=(g.limp||0)+((s.jam>0||b.dead?1:0)-(g.limp||0))*Math.min(1,dt*5);
  const PO={y:Math.max(1.4,Math.min(2.4,1.7*(tg.hk||1))),limp:g.limp>.02?g.limp:0,v:g.sv||1,m:g.swing!=null?g.hb:b.hbT?'chop':'thrust',rush:b.boost&&b.boost.k==='dash'&&!b.boost.dodge?1:0,t};let hitN=false;const st2=M.two?step2(R,b,foe,tg,M,k,g,dt):(window.MELEE3&&MELEE3.feel&&M.style&&step2(R,b,foe,tg,M,k,g,dt),null),turn=r=>{if(st2)R.bd.g.rotation.y=st2.y-r.phi};
  if(window.MELEE3&&was!=null&&g.swing!=null&&dt>0&&g.swing<W.dn+W.back*.32&&M.style)for(let i=1;i<=4;i++){const q=M.pose(kOf(was+dt*i/4),PO);turn(q);if(q.hit){hitN=true;g.hitP=MELEE3.tip(g)}MELEE3.trail(B3,g)}   // 빠른 칼도 자취가 매끈하게: 한 화면을 네 걸음으로
  const r=M.pose(k,PO);turn(r);if(r.hit&&!g.hitP)g.hitP=M.parts.mace.getWorldPosition(new T.Vector3());r.hit=r.hit||hitN;R.bd.g.rotation.x+=r.lean*.13*(st2?Math.cos(st2.y):1);if(M.two){R.bd.J.neck.rotation.y=r.phi;for(const o of R.guns)if(o!==g&&!o.arm&&!o.mace)o.g.rotation.y=r.phi}   // 양손: 몸통만 틀고 머리와 등 무기는 상대를 봄
  if(r.tw)R.bd.g.rotation.y+=r.tw*.3*(g.g.position.x<0?-1:1);
  if(r.touch&&f3touch(g,tg))MELEE3.burn(B3,g,tg,dt);
  /* 한손 유압 창: 찌르는 순간 실린더 옆 김 자리(steam_0·1)에서 압력 김이 옆으로 뿜고, 되돌아오는 동안 가늘게 샘 */
  if(M.ram){if(r.hit)g.stT=.42;if(g.stT>0){g.stT-=dt;if(!g.stN)g.stN=['steam_0','steam_1'].map(n=>g.g.getObjectByName(n)).filter(Boolean);const u=Math.max(0,g.stT/.42),low=window.__b3&&window.__b3.Q==='낮음',c=M.parts.elbow.getWorldPosition(new T.Vector3()),e=M.parts.mace.getWorldPosition(new T.Vector3()).sub(c).normalize();
   for(const o of g.stN){const p=o.getWorldPosition(new T.Vector3()),d=p.clone().sub(c);d.addScaledVector(e,-d.dot(e));if(d.lengthSq()<1e-4)d.set(0,1,0);d.normalize();for(let n=0;n<(low?1:u>.6?3:1);n++){const v=(3+Math.random()*4)*(.3+u);part3(P3S,{x:p.x,y:p.y,z:p.z,vx:d.x*v-e.x*v*.35,vy:d.y*v+.5,vz:d.z*v-e.z*v*.35,g:0,t:0,life:.28+Math.random()*.22,size:.24+.14*u,grow:2.2,col:[[1,1,1],[.86,.91,.94]],a:.85*(.35+.65*u)})}}}}
  if(M.two){if(r.boost>.05&&window.MELEE3)MELEE3.jet(g,r.boost,dt)}else if(r.boost>.05){const p=M.parts.elbow.getWorldPosition(new T.Vector3());for(let n=0;n<2;n++)part3(P3A,{x:p.x,y:p.y,z:p.z,vx:(Math.random()-.5)*1.5,vy:1.5+Math.random()*2,vz:(Math.random()-.5)*1.5,g:0,t:0,life:.16,size:.34*r.boost,grow:-.8,col:COLS.fire});light3(p,0xff7a30,7*r.boost,.05)}})}
/* 파손 단계가 바뀌면 원본 조각에 도트 전투와 같은 파손(setDamage)을 입히고 다시 합침 */
function damage3(w){const R=B3.R[w],b=B3.S[w],lv=dmgLevels(b);let ch=false;
 lv.forEach((l,q)=>{if(q===0)l=Math.min(l,1);if(l===R.lv[q])return;const was=R.lv[q];if(R.undo[q])R.undo[q]();R.undo[q]=l?setDamage(q,l,false,R):null;R.lv[q]=l;ch=true;glbDamage3(R,q,l,was);
  if(l===2&&was<2&&!(B3.cine&&B3.cine.k==='entry')){const p=partPoint(R,q);boom3(p.x,p.y,p.z,.6,'소구경');burst3(p.x,p.y,p.z,30,'debris');B3.shake=Math.max(B3.shake,.3)}});
 if(ch)bake3(R);
 // 팔: 반파면 그을리고, 내구가 다하면 통째로 떨어짐(그 팔의 무기는 계산에서 같이 잃음)
 if(R.arms&&!b.dead&&!R.dead3)R.arms.forEach((A,k)=>{const G=R.glb[9+k],n=k?'armL':'armR',hp=b.hp[n];if(!A||hp==null)return;const l=hp<=0?2:hp<b.max[n]*.5?1:0,was=G.lv||0;if(l===was)return;G.lv=l;
  if(l===2){const p=partPoint(R,9+k);boom3(p.x,p.y,p.z,.6,'소구경');burst3(p.x,p.y,p.z,26,'debris')}glbDamage3(R,9+k,l,was)});
 // 망가진 부위에서 연기·불꽃
 if(!b.dead)lv.forEach((l,q)=>{if(!l)return;const sm=R.smT||(R.smT=[]);if(!(Math.abs(B3.t-sm[q])<(l===2?.3:.6))){sm[q]=B3.t-Math.random()*.08;/* 부위마다 0.3초(반파 0.6초)에 한 번. 예전엔 화면 한 장마다 뽑아서 화면이 빠를수록 연기가 겹겹이 쌓여 검은 덩어리가 됨 */const p=partPoint(R,q);smoke3(p.x,p.y+.3,p.z,l===2,l===2?.28:.22,l===2?1:.8)}if(l===2&&Math.random()<.25){const p=partPoint(R,q);burst3(p.x,p.y,p.z,3,'spark')}if(l===2&&(q===0||q===1)&&Math.random()<.35){const p=partPoint(R,q);part3(P3A,{x:p.x,y:p.y,z:p.z,vx:(Math.random()-.5)*.3,vy:1+Math.random(),vz:0,g:0,t:0,life:.45,size:.5,grow:-.5,fl:1,col:COLS.fire});light3(p,0xff7a30,6,.12)}})}
function float3(w,txt,col,big,pos){const R=B3.R[w];
 // 작은 판정 글자(튕김·빗나감·막음)는 기체마다 한 줄만: 이어지면 새로 쌓지 않고 횟수를 올림(배경 건물 위로 흩어지지 않게)
 if(!big&&!pos&&/^[가-힣]+$/.test(txt)){const o=B3.FL.find(f=>f.w===w&&f.sm);if(o){if(o.base===txt)o.n++;else{o.base=txt;o.n=1}o.txt=txt+(o.n>1?' ×'+o.n:'');o.col=col;o.t=Math.min(o.t,.25);return}B3.FL.push({p:R.mirror.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,3.3*(R.hk||1),0)),txt,base:txt,n:1,sm:true,col,big:0,t:0,w,pos:false});return}const p=pos||R.mirror.getWorldPosition(new T.Vector3()).add(new T.Vector3((Math.random()-.5)*.3,3.4*(R.hk||1),0));
 // 같은 자리 글자는 겹치지 않게 한 줄씩 위로 쌓음
 // 같은 기체에 0.3초 안에 큰 글자가 또 오면 한 줄로 합침(예: "약점! 시야 상실 · 머리 파괴"). 화면에서의 겹침은 overlay3에서 줄을 나눠 피함
 if(big&&!pos){const o=B3.FL.find(f=>f.w===w&&!f.pos&&f.big&&f.t<.3&&f.txt.split(' · ').length<2&&(f.txt+txt).length<16);   // 둘까지만, 길면 새 줄(화면 밖 잘림 방지)
 if(o){if(!o.txt.includes(txt)){o.txt=o.txt+' · '+txt;o.col=col==='#ff5a4a'?col:o.col;o.t=0}return}}
 B3.FL.push({p,txt,col,big,t:0,w,pos:!!pos})}
/* 근접 무기 이름 → 소리(sound-map의 swing.*·hit.melee.*, 파일은 tools/sound/build_kit8.py) */
const MEL3={도검:'sword',도끼:'axe','공성 철퇴':'mace','플라즈마 절단기':'plasma','유압 브레이커':'spear',랜스:'lance',할버드:'halberd',바디시:'bardiche'};
const melee3=e=>window.S2&&e.kind==='근접'&&(k=>MEL3[k]||(P3.by[k]||{}).swing)((B3.R[e.who].spec.equip[Math.max(0,SIM.GUN_PARTS.indexOf(e.gun||'weapon'))]||{}).key);
function hitSnd3(f,big){const e=f.e,pn=pan3(f.tw),r=e.res;
 if(r==='miss'||r==='dodge'){if(big)SND.play('hit.miss',{pan:pn});else if(r==='dodge')SND.play('hit.dodge',{pan:pn});return}
 if(f.thru)SND.play('hit.cover',{pan:pn});
 if(r==='cover'){const ct=coverType3(e.cover);if(!(ct&&SND.play('hit.cover.'+ct,{pan:pn})))SND.play('hit.cover',{pan:pn});if(big)SND.play('explode.small',{pan:pn});return}
 const ml=melee3(e);if(ml&&/^(pen|bounce|block|shield)$/.test(r)){SND.play('hit.melee.'+ml+(e.halberd==='thrust'?'.thrust':''),{pan:pn,vol:r==='pen'?1:.65});if(r==='bounce')SND.play('hit.bounce.근접',{pan:pn,vol:.7});else if(r!=='pen')SND.play('hit.block',{pan:pn});if(e.push>1&&ml!=='lance')SND.play('push',{pan:pn,vol:.6,delay:.05});return}   // 무기마다 다른 소리. 튕기면 챙, 방패가 막으면 텅을 겹침
 if((r==='pen'||r==='bounce')&&e.kind==='근접'){SND.play('hit.'+r+'.근접',{pan:pn});return}
 // 2탄: 포·기관포는 묵직한 쇳소리, 화학은 탄종마다 다른 소리(파일은 tools/sound/build_kit7.py). 화학이 잇달아 맞으면 둘째부터 작게
 if(window.S2&&r==='chem'){const k='hit.chem.'+(e.ammo||{전기:'emp',화염:'fire',점착:'slow'}[e.elem]||'acid'),n=B3.now||0,L=B3.chemT||(B3.chemT={}),again=n-(L[k+f.tw]??-9)<.7;L[k+f.tw]=n;SND.play(k,{pan:pn,vol:again?.55:1});return}
 const metal=window.S2&&(r==='pen'||r==='bounce')&&(e.kind==='대구경'||e.kind==='소구경');
 SND.play('hit.'+r+(metal?'.'+e.kind:''),{pan:pn});if(r==='pen'&&big&&!(metal&&!e.blast))SND.play('explode.small',{pan:pn});if(e.push>1)SND.play('push',{pan:pn})}
function moveSnd3(){const b=B3;for(const w of['A','B']){const B=b.S[w],R=b.R[w];const mv=!!(B.moving&&!B.dead&&!b.cine&&!R.dead3&&!b.S.over);
 if(R.spec.legs==='캐터필러'){SND.loop('track'+w,'track',mv,{rate:.85+.3*Math.min(1,Math.hypot(B.vx,B.vy)/2),pan:pan3(w)});continue}
 const p=R.sp0||(R.sp0={x:B.x,y:B.y,d:0});if(!mv){p.x=B.x;p.y=B.y;continue}p.d+=Math.hypot(B.x-p.x,B.y-p.y);p.x=B.x;p.y=B.y;const quad=R.spec.legs==='4족',stride=quad?1.1:1.6;if(R.gait&&!R.glide){const n=R.gait.state.steps;p.d=n!==R.stepN&&!B.boost?stride:0;R.stepN=n}   // 이족은 발이 땅에 닿는 순간에 맞춰 소리
 if(p.d>=stride){p.d=0;window.WET3&&WET3.step&&WET3.step(R,quad||R.hk>1);SND.play(B.ld&&B.ld.r>0?'step.heavy':'step.'+(quad?'4족':'이족'),{pan:pan3(w),rate:quad?.9:1})}}}
function pan3(w){const R=B3.R[w];return R?R.mirror.position.x/((SIM.C.arena/2)*SC3):0}
const RES3={cover:['엄폐','#c8c8d0'],bounce:['튕김','#c8c8d0'],block:['막음','#6fb6ff'],dodge:['빗나감','#9a90b0']};
// 지원 사격(시험판): 쏜 편의 뒤쪽 하늘, 화면 밖에서 날아와 e.arrive에 닿음. 닿는 순간의 불꽃·숫자·소리는 보통 탄과 같은 길(arrive3)을 씀
function support3(e){const tg=B3.R[e.foe],own=B3.R[e.who],chem=e.kind==='화학',mi=e.res==='miss',fly=e.kind==='미사일'?.6:.4;let to=mi?null:partPoint(tg,['body','legs','weapon','head'].indexOf(e.part));
 const c=tg.mirror.position,d=own.mirror.position.clone().sub(c).setY(0);if(d.lengthSq()<1)d.set(e.who==='A'?-1:1,0,0);d.normalize();if(mi){const a=Math.random()*6.3,q=3+Math.random()*3;to=e.x!=null?(([X,Z])=>new T.Vector3(X,.15,Z))(w3(e.x,e.y)):new T.Vector3(c.x+Math.cos(a)*q,.15,c.z+Math.sin(a)*q)}
 const from=own.mirror.position.clone().addScaledVector(d,34).add(new T.Vector3((Math.random()-.5)*6,24,(Math.random()-.5)*6)),q=chem?{...e,elem:'부식',res:mi?'miss':'chem'}:e;if(chem)B3.shots.glob.material.color.set(ELEM_COL.부식);
 if(e.rain){const cv=B3.S.covers.find(c=>c.hp>0&&c.w&&Math.abs(e.x-c.x)<c.w/2&&Math.abs(e.y-c.y)<c.d/2);if(cv)to.y=(cv.tall||3)*SC3;from.copy(to).addScaledVector(d,20).add(new T.Vector3((Math.random()-.5)*3,26,(Math.random()-.5)*3));if(chem){e.elem={emp:'전기',acid:'부식',fire:'화염',slow:'점착'}[e.ammo]||'부식';B3.shots.glob.material.color.set(ELEM_COL[e.elem]||ELEM_COL.부식)}}   // 지붕에 떨어지는 탄은 지붕 높이에서 터짐
 const f={e:e.rain?e:q,tw:e.foe,from,to,t0:e.arrive-fly,t1:e.arrive};if(!mi)f.off=to.clone().sub(tg.mirror.position);if(e.kind==='미사일')f.ctrl=from.clone().lerp(to,.5).add(new T.Vector3(0,e.rain?3:8,0));B3.FX.push(f);
 const k=B3.sup3;if(!k||k.who!==e.who||k.t!==e.t){B3.sup3={who:e.who,t:e.t,n:0};SUP3.said(e);const pn=pan3(e.who),w=(e.arrive-e.t)/B3.speed;SND.play('support.call',{pan:pn});if(!chem)SND.play('support.in',{pan:pan3(e.foe),delay:Math.max(0,w-1)})}if(e.kind!=='소구경'||B3.sup3.n++%2===0)SND.play('shot.'+e.kind,{pan:pan3(e.who),vol:.55,delay:Math.max(0,e.arrive-fly-e.t)/B3.speed})}
function events3(){const S=B3.S;for(;B3.evIdx<S.events.length;B3.evIdx++){const e=S.events[B3.evIdx];
 if(/^(tell|forecast|counter|stagger)$/.test(e.type)){const V=window.__v03||(window.__v03={});V[e.type+(e.who||'')]=(V[e.type+(e.who||'')]||0)+1}   // 시험용 집계
 if(e.type==='shot'){const tw=e.who==='A'?'B':'A',sh=B3.R[e.who],tg=B3.R[tw],gn=gunOf(sh,e.gun);if(gn&&gn.tips)gn.br.position.copy(gn.tips[gn.ti=((gn.ti??-1)+1)%gn.tips.length]);const mz=muzzleOf(sh,e.gun),from=mz.p;let to;
   const gi=Math.max(0,SIM.GUN_PARTS.indexOf(e.gun||'weapon')),wk=(sh.spec.equip[gi]||{}).key;if(e.kind==='화학'){e.elem={emp:'전기',acid:'부식',fire:'화염',slow:'점착'}[e.ammo]||(SIM.C.weapons[wk]||{}).elem||'부식';B3.shots.glob.material.color.set(ELEM_COL[e.elem]||ELEM_COL.부식)}
   if(e.res==='cover'){to=coverPos3(e.cover,tg,from,e.wall3&&e.part==='legs')}
   else if(e.res==='miss'){to=partPoint(tg,0).add(new T.Vector3(0,(Math.random()-.3)*1.6,(Math.random()-.5)*1.4))}
   else if(e.res==='decoy'&&window.STEALTH3)to=STEALTH3.aim(e);   // 스텔스 잔상에 속은 탄: 잔상 자리로
   else if(e.res==='dodge'){to=partPoint(tg,0).add(new T.Vector3(0,.4,Math.random()<.5?-.9:.9))}
   else{to=partPoint(tg,hitQ3(e));}
   sh.recoil=e.kind==='대구경'?.35:e.kind==='근접'?0:.06;sh.spin=.25;muzzleFx(sh,e,mz);{const pn=pan3(e.who),q=window.FEEL3&&FEEL3.quietShot(sh,e);if(!q){const ml=melee3(e);SND.play(ml?'swing.'+ml:wk==='어둑시니 궤도포'?'shot.궤도포':'shot.'+e.kind,{pan:pn})};if(e.kind==='소구경'&&!q&&(sh.nCas=(sh.nCas||0)+1)%3===0)SND.play('casing.소구경',{pan:pn,delay:.25});if(e.kind==='대구경')SND.play('casing.대구경',{pan:pn,delay:.4})}
   let far3=null;const mi=e.res==='miss'||e.res==='dodge';if(mi&&e.blast){const[bx3,bz3]=w3(e.blast.x,e.blast.y);to=far3=new T.Vector3(bx3,.15+(e.blast.z||0)*SC3,bz3)}   // 폭발탄은 빗나가면 계산이 정한 자리 바닥에서 터짐(탄과 폭발이 같은 곳)
   else if(mi&&window.CITY3&&(far3=CITY3.miss(e,from,to)))to=far3;   // 빗나간 탄이 뒤쪽 건물에 맞음
   if((e.storm||e.free)&&e.res==='miss'&&!far3&&e.x!=null){const[sx,sz]=w3(e.x,e.y);to=far3=new T.Vector3(sx,.15,sz)}   // 화망의 빗나간 발은 계산이 정한 바닥 자리에
   const f={e,tw,from,to,t0:e.t,t1:e.t+flyT3(e,from,to)};if(e.res==='decoy')far3=to;if(e.cover&&e.res!=='cover')f.thru=coverPos3(e.cover,tg,from);if(e.res!=='cover'&&!far3)f.off=to.clone().sub(tg.mirror.position);   // 맞는 자리는 상대 몸에 붙여 두고 상대가 움직이면 따라감
   if(e.kind==='미사일'){f.ctrl=from.clone().lerp(to,.5).add(new T.Vector3(0,2.5,(Math.random()-.5)*2));window.VOLLEY3&&VOLLEY3.launch(f)}
   if(e.kind==='근접'){f.t1=e.t+.18;if(gn&&gn.mace){const sk=e.skill&&e.skill!=='dash'&&window.MSKFX;gn.swing=sk?null:Math.min(0,S.time-e.t);gn.sv=-(gn.sv||-1);gn.hitP=sk?MSKFX.contact(sh,tg,e):null;gn.hb=e.halberd||(gn.hb==='thrust'?'chop':'thrust');gn.landed=e.res!=='miss'&&e.res!=='decoy'&&e.res!=='dodge';/* 화면 시각은 계산보다 최대 0.05초 늦음 */f.mace=gn.mace.parts;f.ram=gn.mace.ram;f.gn=gn}}if(e.res==='block'&&!(window.SHFX&&SHFX.raise(f))&&tg.arms)for(const A of tg.arms)if(A)A.blockT=.55;/* 막을 탄이면 닿기 전에 방패를 몸 앞으로. 꺼 두면 예전처럼 팔만 내밂 */B3.FX.push(f);if(e.storm)window.ANC3&&ANC3.shot(e,sh,gn,mz)}
 else if(e.type==='shove'){const R=B3.R[e.who];if(e.len>.5)R.slideT=SIM.C.shove.t+SIM.C.shove.wait}
 else if(e.type==='aps'){window.APS3&&APS3.event(e)}
 else if(e.type==='support')support3(e);
 else if(e.type==='climb'||e.type.startsWith('roof')){window.ROOF3&&ROOF3.event(e)}
 else if(e.type==='ammoFx'){window.AMMO3&&AMMO3.hit(e)}
 else if(e.type==='reload'){float3(e.who,'재장전','#ff9a1f',1);reload3(B3.R[e.who],e.part,false);const g=B3.S[e.who].guns.find(x=>x.part===e.part),k=g?g.w.kind:'소구경',pn=pan3(e.who);if(k==='대구경'||k==='미사일')SND.play('reload.대구경',{pan:pn});else{SND.play('reload.소구경',{pan:pn,file:'sg_reload_out'});SND.play('reload.소구경',{pan:pn,file:'sg_reload_in',delay:Math.max(.2,(g?g.w.reload:2)/B3.speed-.4)})}}
 else if(e.type==='reloaded'){reload3(B3.R[e.who],e.part,true);const g=B3.S[e.who].guns.find(x=>x.part===e.part);if(g&&(g.w.kind==='대구경'||g.w.kind==='미사일'))SND.play('reloaded',{pan:pan3(e.who)})}
 else if(e.type==='weak'){stop3(.1);SND.play('weak',{pan:pan3(e.who)});if(!window.FEEL3)SND.play('hitstop');if(e.part==='head')SND.play('broken.head',{pan:pan3(e.who)});bark3(e.who==='A'?'B':'A','weak_hit');if(!(e.chance&&e.who==='B'&&S.quick))float3(e.who,'약점: '+wkTxt(e.txt),'#ffd21f',1);{const q=hitQ3(e);hitcam3(e.who,partPoint(B3.R[e.who],q<0?0:q),nm3(e.who)+' '+'약점: '+wkTxt(e.txt),'#ffd21f',true)}B3.shake=Math.max(B3.shake,.25)}
 else if(e.type==='broken'){if(e.one&&e.part==='shield'){const R=B3.R[e.who],G=R.shG&&R.shG[e.arm==='armL'?1:0];if(G){window.SHFX&&SHFX.drop(R);glbOff3(R,G,1.2);R.shDrop.push({arm:e.arm,back:()=>glbBack3(R,G)})}}   // 방패 두 개 중 하나를 든 팔이 부서지면 그 방패만 떨어짐
  stop3(.12);SND.play(e.part==='head'?'broken.head':'broken',{pan:pan3(e.who)});if(e.part!=='body')bark3(e.who==='A'?'B':'A','part_break');if(!(e.who==='B'&&window.RING3&&RING3.broke(e.part)))float3(e.who,SIM.PART_KO[e.part]+' 파괴','#ff5a4a',1);const q=hitQ3(e);B3.hc=null;hitcam3(e.who,partPoint(B3.R[e.who],q<0?0:q),nm3(e.who)+' '+SIM.PART_KO[e.part]+' 파괴','#ff5a4a',true)}
 else if(e.type==='armLost'){const q=e.arm==='armL'?10:9,p=partPoint(B3.R[e.who],q);float3(e.who,SIM.PART_KO[e.arm]+' 떨어짐','#ff5a4a',1);light3(p,0xffa050,26,.14);B3.shake=Math.max(B3.shake,.3)}
 else if(e.type==='ringLost'){const p=partPoint(B3.R[e.who],8);burst3(p.x,p.y,p.z,30,'spark');light3(p,0xffc070,30,.16);float3(e.who,'포탑이 느려짐','#ff9a1f',1)}
 else if(e.type==='order'&&e.who==='B'){float3('B',ORD_KO[e.kind]||e.kind,'#fff',1);SND.play('order',{vol:.6})}
 else if(e.type==='coverBroken'&&!B3.map){SND.play('coverBroken');SND.play('cover.dust',{delay:2})}
 else if(e.type==='ultStart'){ult3Start(e)}
 else if(e.type==='backblast'){float3(e.who,'포 후폭풍 피해 -'+e.dmg,'#ff9a1f',1);SND.play('hit.cover',{pan:pan3(e.who),vol:.5});if(e.who==='A')B3.shake=Math.max(B3.shake,.18)}
 else if(e.type==='tell'){B3.R[e.who].tellK=1}   // 예비 동작은 자세·불꽃으로만(글자 없음). 내 쪽 예고는 위 예고 창
 else if(e.type==='patAct'){if(e.who==='B'&&B3.M){if(B3.M.fore&&!e.countered)B3.M.miss=(B3.M.miss||0)+1;B3.M.fore=0}if(e.kind==='rush'&&!e.countered)B3.shake=Math.max(B3.shake,.15)}
 else if(e.type==='patEnd'){B3.R[e.who].tellK=0;if(e.who==='B')tell3(null)}
 else if(e.type==='blindFore'){if(e.who==='A')tell3({blind:1})}
 else if(e.type==='forecast'){if(e.who==='A'){tell3(e);if(B3.M){B3.M.fore=1;B3.M.foreN=(B3.M.foreN||0)+1}}}
 else if(e.type==='counter'){stop3(.08);B3.shake=Math.max(B3.shake,.25);if(!window.FEEL3)SND.play('weak',{pan:pan3(e.who)});   // 반격 소리(counter.*)는 feel3.js
  if(e.who==='A')tell3(e,true);else tell3(e,'bad')}
 else if(e.type==='stagger'){stop3(.06);B3.shake=Math.max(B3.shake,.3);B3.R[e.who].stagT=SIM.C.v03.stag}   // 경직은 뒤로 젖혀짐·멈춤·흔들림으로만
 else if(e.type==='ultHit'){ult3Hit(e)}
 else if(e.type==='boomStart'){if(e.who==='A'||!window.RUSH3)float3(e.who,'자폭 돌진','#ff5a4a',1);SND.play('ult.charge',{pan:pan3(e.who)});if(!B3.cine)B3.shake=Math.max(B3.shake,.2)}
 else if(e.type==='boom'){const p=B3.R[e.who].mirror.position,q=new T.Vector3(p.x,1,p.z);if(window.BLAST3)BLAST3.blast(q,e.r*SC3,{});phyBlast3(p.x,.4,p.z,e.r*SC3,16);SND.play('ult.boom',{pan:pan3(e.who)});stop3(.12);B3.shake=Math.max(B3.shake,.6);if(e.hit.length)float3(e.hit[0],'자폭 충격 -'+e.dmg,'#ff9a1f',1)}
 else if(e.type==='drown'){SND.play('drown',{pan:pan3(e.who)});const R=B3.R[e.who],p=R.mirror.position;float3(e.who,'침수','#7fe8ff',1);for(let i=0;i<60;i++){const a=Math.random()*6.28;part3(P3A,{x:p.x+(Math.random()-.5),y:.2,z:p.z+.3,vx:Math.cos(a)*1.5,vy:3+Math.random()*5,vz:Math.sin(a)*1.2,g:9,t:0,life:1.2,size:.25,col:COLS.blue})}B3.shake=.5}}}
