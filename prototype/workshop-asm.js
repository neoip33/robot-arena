/* 옛 조립 공방의 조립 손맛과 공장 연출, 매 프레임
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ════════ 조립 손맛 + 공장 조립 연출 ════════
   부품을 바꾸면 그 부품이 날아와 '쿵(닿음) → 멈칫(0.05초) → 드르륵(볼트) → 치익(압축 공기)' 순서로 물림.
   공장 조립 A = 영화처럼 장면을 끊어 클로즈업, B = 한 화면에서 빠르게. 둘 다 부품을 하나씩 실제로 끼우는 순서.
   소리: sound3.js(SND)의 asm.* 이벤트(sound-map.json). 그림 효과는 layer 1이라 전투 도트에는 안 들어감.
   매 프레임 ASM.pre()가 부품 위치를 잠깐 옮겨 그리고, ASM.post()가 원래 자리로 되돌림(조립 데이터는 안 바뀜) */
const ASM=(()=>{
 const A={conf:[false,false,false],onDone:null,ready:false,cine:null,hold:0,shake:0,tw:[],cues:[],sq:0,sqA:0,light:1,vis:1,glowOn:true,rot:0};
 const snd=(k,o)=>{try{return window.SND&&SND.play(k,o)}catch(e){return null}};
 addEventListener('pointerdown',()=>{if(window.SND&&!BATTLE&&!B3)SND.init()},{capture:true});
 /* 겹 화면: 위아래 검은 띠, 공정 자막, 번쩍임 */
 const ov=document.createElement('div');ov.className='asmov';ov.innerHTML='<i class="lb t"></i><i class="lb b"></i><div class="cap"><b></b><small></small><span class="bar"><i></i></span></div><div class="fl"></div><button class="skip" type="button">건너뛰기 ▶</button>';cv.parentElement.appendChild(ov);
 ov.querySelector('.skip').onclick=e=>{e.stopPropagation();finish()};
 const capEl=ov.querySelector('.cap'),capB=capEl.querySelector('b'),capS=capEl.querySelector('small'),capBar=capEl.querySelector('.bar i'),flEl=ov.querySelector('.fl');
 function cap(b,s,p){capB.textContent=b;capS.textContent=s||'';capEl.classList.add('on');capBar.style.width=Math.round((p||0)*100)+'%'}
 let flV=0;function flash(v){flV=Math.max(flV,v)}
 /* ── 불꽃·증기 입자 ── */
 function PS(n,add){const g=new T.BufferGeometry(),P=new Float32Array(n*3),C=new Float32Array(n*3),Z=new Float32Array(n),L=new Float32Array(n);
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('col',new T.BufferAttribute(C,3));g.setAttribute('sz',new T.BufferAttribute(Z,1));g.setAttribute('al',new T.BufferAttribute(L,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{k:{value:400}},
   vertexShader:add?SPARK_PT.replace('attribute vec4 col;attribute float size;attribute vec2 ex;','attribute vec3 col;attribute float sz,al;').replace('uniform float uS,uMax;','uniform float k;varying float vA;').replace('vC=col;vE=ex;','float size=sz*2.6,uS=k,uMax=k*.4;vC=vec4(col,al);vA=al;vE=vec2(0.,1.-al);').replace('gl_PointSize=min(size','gl_PointSize=min(sz'):'uniform float k;attribute vec3 col;attribute float sz;attribute float al;varying vec3 vC;varying float vA;void main(){vC=col;vA=al;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=max(1.,sz*k/-mv.z);gl_Position=projectionMatrix*mv;}',
   fragmentShader:add?`varying vec4 vC,vK;varying vec2 vE;varying float vA;${SPARK_FS}void main(){${SPARK_CUT}vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;if(r>1.)discard;gl_FragColor=vec4(vC.rgb*(1.15-r*.5),vA*(1.-r));}`:'varying vec3 vC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;if(r>1.)discard;gl_FragColor=vec4(vC*(1.15-r*.5),vA*(1.-r));}'});
  const W=add&&new Float32Array(n*3);if(add)g.setAttribute('vl',new T.BufferAttribute(W,3));const s=new T.Points(g,m);s.frustumCulled=false;s.layers.set(1);s.renderOrder=5;scene.add(s);return{s,g,P,C,Z,L,W,n,list:[]}}
 const SPK=PS(700,true),STM=PS(160,false);
 const V=(x,y,z)=>new T.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a);
 function sparks(p,n,o={}){for(let i=0;i<n&&SPK.list.length<SPK.n;i++){const d=V(rnd(-1,1),rnd(-.2,1),rnd(-1,1)).normalize(),sp=rnd(.8,1)*(o.sp||3.2);
  if(o.dir)d.lerp(o.dir,.55).normalize();const hot=Math.random();SPK.list.push({p:p.clone().addScaledVector(d,.02),v:d.multiplyScalar(sp*rnd(.4,1)),t:0,life:rnd(.22,.55)*(o.life||1),sz:rnd(.018,.04)*(o.sz||1),c:o.col||(hot>.6?[1,.95,.75]:[1,.62+hot*.3,.2]),g:o.g==null?-9.8:o.g})}}
 function flare(p,sz,col,life){if(SPK.list.length<SPK.n)SPK.list.push({p:p.clone(),v:V(0,0,0),t:0,life:life||.25,sz,c:col,g:0,flare:1})}
 function steam(p,n,dir){for(let i=0;i<n&&STM.list.length<STM.n;i++){const d=(dir||V(0,1,0)).clone().add(V(rnd(-.5,.5),rnd(0,.4),rnd(-.5,.5))).normalize();STM.list.push({p:p.clone(),v:d.multiplyScalar(rnd(.5,1.3)),t:0,life:rnd(.6,1.1),sz:rnd(.08,.14),c:[.78,.84,.9],g:.4,steam:1})}}
 function tickPS(S,dt){const L=S.list;let n=0;S.list=L.filter(q=>(q.t+=dt)<q.life);for(const q of S.list){q.v.y+=q.g*dt;if(q.steam){q.v.multiplyScalar(1-dt*2.2);q.sz+=dt*.35}q.p.addScaledVector(q.v,dt);
   if(!q.steam&&!q.flare&&q.p.y<.01&&q.v.y<0){q.p.y=.01;q.v.y*=-.35;q.v.x*=.6;q.v.z*=.6}
   const f=q.t/q.life;S.P[n*3]=q.p.x;S.P[n*3+1]=q.p.y;S.P[n*3+2]=q.p.z;S.C[n*3]=q.c[0];S.C[n*3+1]=q.c[1];S.C[n*3+2]=q.c[2];S.Z[n]=q.flare?q.sz*(1+f*1.5):q.sz;S.L[n]=q.steam?.42*(1-f):q.flare?1-f:1-f*f;if(S.W){const w=q.flare?0:Math.min(.045,q.t+.008);S.W[n*3]=q.v.x*w;S.W[n*3+1]=q.v.y*w;S.W[n*3+2]=q.v.z*w}n++}
  S.g.setDrawRange(0,n);for(const k in S.g.attributes)S.g.attributes[k].needsUpdate=true}
 /* 바닥 충격 고리 */
 const RINGS=[];for(let i=0;i<3;i++){const m=new T.Mesh(new T.RingGeometry(.86,1,48),new T.MeshBasicMaterial({color:0xf2b134,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.02;m.layers.set(1);m.visible=false;scene.add(m);RINGS.push({m,t:9})}
 function ring(y,r,col){const R=RINGS.find(q=>q.t>=.5)||RINGS[0];R.t=0;R.r=r||1.6;R.m.position.y=y||.02;R.m.material.color.set(col||0xf2b134);R.m.visible=true}
 /* 용접 빛 */
 const weldL=new T.PointLight(0xbfe8ff,0,4,1.6);scene.add(weldL);
 /* ── 공장 설비(공장 조립 때만 보임): 바닥 발판, 천장 크레인 집게, 산업용 로봇팔 2대, 볼트 4개, 천장 조명 ── */
 const RIG=new T.Group();RIG.visible=false;scene.add(RIG);
 const pad=new T.Group();RIG.add(pad);
 {const base=new T.Mesh(new T.CylinderGeometry(1.55,1.62,.08,6),toon.dark);base.position.y=-.045;pad.add(base);
  for(let i=0;i<6;i++){const s=new T.Mesh(new T.BoxGeometry(.5,.012,.09),toon.yellow);const a=i/6*Math.PI*2+Math.PI/6;s.position.set(Math.sin(a)*1.38,.0,Math.cos(a)*1.38);s.rotation.y=a+Math.PI/2;pad.add(s)}
  const lr=new T.Mesh(new T.TorusGeometry(1.2,.012,6,64),new T.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}));lr.rotation.x=Math.PI/2;lr.position.y=.005;lr.layers.set(1);pad.add(lr);pad.userData.lr=lr}
 const LAMPS=[];for(let i=0;i<4;i++){const m=new T.Mesh(new T.BoxGeometry(2.6,.05,.12),new T.MeshBasicMaterial({color:0xdff6ff,transparent:true,opacity:.95}));m.position.set(0,5.2,-1.6+i*1.05);m.layers.set(1);RIG.add(m);LAMPS.push(m)}
 const claw=new T.Group();RIG.add(claw);
 {const cab=new T.Mesh(new T.CylinderGeometry(.018,.018,8,6),toon.black);cab.position.y=4.1;claw.add(cab);
  const hub=new T.Mesh(new T.BoxGeometry(.34,.12,.34),toon.dark);hub.position.y=.1;claw.add(hub);
  claw.userData.f=[-1,1].map(s=>{const f=new T.Mesh(new T.BoxGeometry(.06,.3,.14),toon.yellow);f.position.set(s*.2,-.05,0);claw.add(f);return f})}
 const ARMS=[];
 function makeArm(x,z,tool){const g=new T.Group();g.position.set(x,0,z);RIG.add(g);const L1=1.25,L2=1.15;
  const b=new T.Mesh(new T.CylinderGeometry(.22,.26,.32,10),toon.dark);b.position.y=.16;g.add(b);
  const tur=new T.Group();tur.position.y=.32;g.add(tur);const tb=new T.Mesh(new T.CylinderGeometry(.16,.18,.22,10),toon.yellow);tb.position.y=.11;tur.add(tb);
  const sh=new T.Group();sh.position.y=.42;tur.add(sh);const j1=new T.Mesh(new T.SphereGeometry(.12,10,8),toon.dark);sh.add(j1);
  const u=new T.Mesh(new T.BoxGeometry(.16,.16,L1),toon.yellow);u.position.z=L1/2;sh.add(u);
  const el=new T.Group();el.position.z=L1;sh.add(el);el.add(new T.Mesh(new T.SphereGeometry(.1,10,8),toon.dark));
  const f=new T.Mesh(new T.BoxGeometry(.12,.12,L2),toon.yellow);f.position.z=L2/2;el.add(f);
  const w=new T.Group();w.position.z=L2;el.add(w);const head=new T.Mesh(new T.CylinderGeometry(.07,.09,.16,8),toon.dark);head.rotation.x=Math.PI/2;w.add(head);
  let tip=null;if(tool==='weld'){const n=new T.Mesh(new T.CylinderGeometry(.015,.03,.22,6),toon.steel);n.rotation.x=Math.PI/2;n.position.z=.18;w.add(n);tip=new T.Object3D();tip.position.z=.3;w.add(tip)}
  else{for(const s of[-1,1]){const p=new T.Mesh(new T.BoxGeometry(.04,.16,.08),toon.steel);p.position.set(s*.09,0,.12);w.add(p)}tip=new T.Object3D();tip.position.z=.14;w.add(tip)}
  const A2={g,tur,sh,el,w,tip,L1,L2:L2+(tool==='weld'?.3:.14),tool,cur:null};ARMS.push(A2);return A2}
 const armC=makeArm(-1.75,-1.2,'grip'),armW=makeArm(-.35,-1.95,'weld');
 function aim(a,P){const o=a.g.position,dx=P.x-o.x,dz=P.z-o.z,dy=P.y-.74;a.tur.rotation.y=Math.atan2(dx,dz);
  const r=Math.hypot(dx,dz),d=Math.min(a.L1+a.L2-.02,Math.max(.3,Math.hypot(r,dy)));
  const a2=Math.acos(Math.max(-1,Math.min(1,(a.L1*a.L1+a.L2*a.L2-d*d)/(2*a.L1*a.L2)))),a1=Math.atan2(dy,r)+Math.acos(Math.max(-1,Math.min(1,(a.L1*a.L1+d*d-a.L2*a.L2)/(2*a.L1*d))));
  a.sh.rotation.x=-a1;a.el.rotation.x=Math.PI-a2}
 const armTo=(a,P,k)=>{a.cur=a.cur?a.cur.lerp(P,k):P.clone();aim(a,a.cur)};
 const BOLTS=[];for(let i=0;i<4;i++){const b=new T.Group(),h=new T.Mesh(new T.CylinderGeometry(.045,.045,.04,6),toon.steel),sft=new T.Mesh(new T.CylinderGeometry(.022,.022,.12,8),toon.dark);h.position.y=.04;sft.position.y=-.03;b.add(h,sft);b.traverse(o=>o.layers.set(1));RIG.add(b);BOLTS.push(b)}
 /* ── 움직임 하나(tween). a=나이(초, 음수면 대기). hide=시작 전 숨김 ── */
 const ease={in:k=>k*k*k,out:k=>1-Math.pow(1-k,3),crane:k=>k<.82?(1-Math.pow(1-k/.82,2))*.86:.86+.14*Math.pow((k-.82)/.18,2)};
 function tween(o,q){const w=Object.assign({o,a:-(q.delay||0),dur:.2,from:V(0,1.5,0),spin:0,mode:'in',hide:false,hit:null,done:false,bounce:.035},q);A.tw.push(w);return w}
 function cue(delay,fn){A.cues.push({a:-delay,fn})}
 const _wp=new T.Vector3(),_q=new T.Quaternion();
 const SAVE=[];function keep(o){if(o.userData._asm)return;o.userData._asm=1;SAVE.push([o,o.position.clone(),o.rotation.clone(),o.scale.clone(),o.visible])}
 function poseTween(w){const o=w.o;if(!o.parent)return;keep(o);
  if(w.a<0){if(w.hide)o.visible=false;else if(w.mode!=='pulse'&&w.mode!=='kick'&&w.mode!=='twist')place(o,w.from,w.spin);return}
  const k=Math.min(1,w.a/w.dur),af=w.a-w.dur;
  if(w.mode==='pulse'){const s=1+.14*Math.exp(-w.a*9)*Math.cos(w.a*28);o.scale.multiplyScalar(s);return}
  if(w.mode==='kick'){place(o,w.from.clone().multiplyScalar(Math.exp(-w.a*14)*Math.sin(Math.min(Math.PI,w.a*40))),0);return}
  if(w.mode==='twist'){o.rotation.y+=w.spin*(1-ease.out(k));return}
  if(k<1){const e=w.mode==='crane'?ease.crane(k):w.mode==='swing'?ease.out(k)*.92+k*k*.08:ease.in(k);place(o,w.from.clone().multiplyScalar(1-e),w.spin*(1-e))}
  else{const b=Math.exp(-af*13)*Math.sin(af*36)*w.bounce;place(o,w.from.clone().normalize().multiplyScalar(-b),0)}}
 function place(o,off,spin){o.parent.updateMatrixWorld(true);o.getWorldPosition(_wp);_wp.add(off);o.position.copy(o.parent.worldToLocal(_wp));if(spin)o.rotation.y+=spin;o.updateMatrixWorld(true)}
 /* 닿는 순간: 멈칫 + 흔들림 + 눌림 + 불꽃 */
 function impact(p,pow,o={}){A.hold=Math.max(A.hold,o.hold==null?.05:o.hold);A.shake=Math.max(A.shake,.05*pow);A.sq=Math.max(A.sq,.06*pow);A.sqA=0;sparks(p,Math.round(14*pow)+4,{sp:2.6+pow});if(o.ring)ring(.02,o.ring)}
 const wpos=o=>o.getWorldPosition(new T.Vector3());
 const legRate=()=>({이족:1.15,'4족':1,캐터필러:.82}[legKey]||1),bodyRate=()=>({경량:1.15,표준:1,중장갑:.85}[BODY]||1);
 /* ── 부품 하나 바꿀 때 ── */
 function changed(){if(A.conf[CUR]){A.conf[CUR]=false;renderTeam()}}
 function partIn(kind,g){if(!A.ready||A.cine||BATTLE||B3)return;changed();
  if(kind==='legs'){const L=legs.g;tween(L,{dur:.2,from:V(0,-1.5,0),bounce:.02});ring(.02,1.2,0x7fe8ff);snd('asm.arm',{rate:1.2,vol:.6});
   cue(.2,()=>{snd('asm.drop',{rate:legRate()});impact(V(0,.15,0),1,{ring:1.7})});cue(.32,()=>{snd('asm.bolt');sparks(V(-.3,1.2,.2),6)});cue(.62,()=>{snd('asm.hiss');steam(V(-.3,1.3,0),8,V(-1,.3,0));steam(V(.3,1.3,0),8,V(1,.3,0))});return}
  if(kind==='body'){tween(body.g,{dur:.24,from:V(0,1.9,0),spin:.6,bounce:.03});snd('asm.arm',{vol:.5});
   cue(.24,()=>{snd('asm.drop',{rate:bodyRate()});const p=wpos(body.g);impact(p,1.2,{ring:1.4})});
   cue(.36,()=>{snd('asm.bolt',BODY==='중장갑'?{file:'asm_bolt_long'}:{file:'asm_bolt'});const p=wpos(body.g);for(const s of[-1,1])sparks(p.clone().add(V(s*.3,.05,.15)),5,{sp:2})});
   cue(.7,()=>{snd('asm.hiss');const p=wpos(body.g);steam(p.clone().add(V(-.35,.2,0)),8,V(-1,.4,0));steam(p.clone().add(V(.35,.2,0)),8,V(1,.4,0))});return}
  if(kind==='head'){tween(head,{dur:.16,from:V(0,.9,0),bounce:.02});tween(head,{mode:'twist',delay:.16,dur:.26,spin:1.4});
   cue(.16,()=>{snd('asm.clamp');impact(wpos(head),.6)});cue(.18,()=>snd('asm.twist'));cue(.46,()=>{eyes(1.6);snd('asm.wake',{vol:.6});flare(head.localToWorld(V(0,.27,.24)),.35,[1,.6,.25])});return}
  if(kind==='weapon'||kind==='shield'){const p=wpos(g),c=wpos(body.g),d=p.clone().sub(c);d.y=0;if(d.lengthSq()<1e-4)d.set(-1,0,0);d.normalize().multiplyScalar(1.1).add(V(0,.5,0));
   tween(g,{dur:.16,from:d,spin:kind==='shield'?.8:0,bounce:.025});snd('asm.arm',{rate:1.15,vol:.5});
   cue(.16,()=>{snd('asm.clamp',kind==='shield'?{rate:.8}:{});impact(wpos(g),.7,{hold:.04})});cue(.27,()=>{snd('asm.ratchet');sparks(wpos(g),5,{sp:1.6,sz:.8})});return}}
 function grade(g){if(!A.ready||A.cine)return;changed();tween(g,{mode:'pulse',dur:.4});snd('asm.lever');sparks(wpos(g),8,{sp:1.8,col:[.5,.9,1]})}
 function ammo(g){if(!A.ready||A.cine)return;changed();tween(g,{mode:'kick',dur:.3,from:V(.06,0,0)});snd('asm.ratchet',{rate:1.2});sparks(wpos(g),4,{sp:1.4})}
 function settle(g){if(!A.ready||A.cine)return;changed();snd('asm.clamp',{rate:1.15,vol:.7});impact(wpos(g),.4,{hold:.03})}
 function pick(){if(A.ready&&!A.cine)snd('asm.clamp',{rate:1.35,vol:.35})}
 const FLY=[],FLYG=new T.Group();scene.add(FLYG);   // 도트 찍을 때는 숨김(post)
 function detach(g,done){changed();g.updateMatrixWorld(true);const m=g.matrixWorld.clone(),p=wpos(g),c=wpos(body.g);done();
  m.decompose(g.position,g.quaternion,g.scale);FLYG.add(g);const d=p.clone().sub(c);d.y=0;d.normalize();
  FLY.push({g,v:d.multiplyScalar(2.2).add(V(0,2.4,0)),r:V(rnd(-6,6),rnd(-6,6),rnd(-6,6)),t:0});snd('asm.detach');snd('asm.hiss',{vol:.6,delay:.05});sparks(p,12,{sp:2.5});steam(p,6)}
 /* 눈(바이저) 밝기: 0=꺼짐 1=평소 그 이상=번쩍. col이 있으면 그 색 */
 const VIS0={c:toon.visor.emissive.clone(),i:toon.visor.emissiveIntensity};let eyeK=1,eyeCol=null,eyeBoost=0;
 function eyes(b){eyeBoost=Math.max(eyeBoost,b)}
 /* ── 공장 조립 ── */
 function factory(kind,onDone){if(BATTLE||B3)return;A.onDone=onDone||null;if(ARMOR)document.getElementById('armorBtn').click();if(TORSO)document.getElementById('torsoBtn').click();
  if(A.cine)finish();A.tw.length=0;A.cues.length=0;
  robot.updateMatrixWorld(true);
  const C={kind,t:0,hip:wpos(body.g),neck:wpos(head),visor:head.localToWorld(V(0,.27,.22)),eq:EQUIP.map(e=>e.g).filter(g=>g.parent),sh:SHIELDS.filter(g=>g.parent),shots:[],armT:null,weldT:null,crane:null};
  C.wp=C.eq.length?wpos(C.eq[0]):C.hip.clone().add(V(-.6,0,.2));A.cine=C;for(const b of BOLTS)b.visible=false;
  const legEq=[...C.eq,...C.sh].filter(g=>isIn(g,legs.g)),upEq=[...C.eq,...C.sh].filter(g=>!isIn(g,legs.g));
  const name=(typeof hName==='function')?hName(snapBuild()):'';
  const B=kind==='A';ov.classList.toggle('cine',B);ov.classList.add('on');
  A.light=B?0:1;eyeK=0;A.glowOn=false;snd('asm.buzzer');if(window.SND&&SND.ready)SND.loop('asm','asm.factory',true);
  const st=B?{legs:.2,body:.95,bolt:1.5,arm:2.0,head:0,eye:0,stomp:0,end:0}:{legs:.05,body:.5,bolt:.98,arm:1.3,head:0,eye:0,stomp:0,end:0};
  // 1) 하체: 바닥 승강대로 올라옴
  tween(legs.g,{delay:st.legs,dur:B?.4:.32,from:V(0,-2.2,0),hide:true,bounce:.02});
  cue(st.legs,()=>{cap('하체 고정',`${legKey} · 적재 ${LEGS[legKey].load}`,.1);snd('asm.arm',{rate:.8,vol:.6});ring(.02,1.2,0x7fe8ff)});
  cue(st.legs+(B?.4:.32),()=>{snd('asm.drop',{rate:legRate()});impact(V(0,.2,0),1,{ring:1.8})});
  for(const g of legEq)tween(g,{delay:B?st.bolt+.3:st.arm,dur:.14,from:V(-1,.4,0),hide:true});
  // 2) 바디: 천장 크레인이 내려놓음 (머리·무기는 아직 숨김)
  const bDur=B?.5:.42;tween(body.g,{delay:st.body,dur:bDur,mode:'crane',from:V(0,B?3:2.6,0),hide:true,bounce:.035});C.crane=[st.body,st.body+bDur];
  cue(st.body,()=>{cap('바디 결합',`${BODY} · 장갑 ${SIM.C.bodies[BODY].armor}mm`,.28);snd('asm.crane')});
  cue(st.body+bDur,()=>{snd('asm.drop',{rate:bodyRate()*.92});impact(C.hip,1.4,{ring:1.5,hold:B?.08:.05});flash(.18)});
  // 볼트 4개: 허리 둘레에 하나씩 박힘
  const bt=B?[0,.1,.2,.28]:[0,.08,.16,.24];
  const fwd=body.g.localToWorld(V(0,0,1)).sub(body.g.localToWorld(V(0,0,0))).normalize();
  BOLTS.forEach((b,i)=>{const p=body.g.localToWorld(V(-.15+i*.1,.13,.25));b.userData.p=p;b.userData.d=fwd.clone();b.userData.t=st.bolt+bt[i];b.quaternion.setFromUnitVectors(V(0,1,0),fwd);
   cue(st.bolt+bt[i],()=>{snd('asm.bolt',{file:i%2?'asm_bolt_long':'asm_bolt',vol:B?1:.6});sparks(p,B?10:4,{sp:1.8,dir:b.userData.d});if(B)cap('볼트 체결',`${i+1} / 4`,.3+i*.04)})});
  cue(st.bolt+(B?.38:.3),()=>{snd('asm.hiss');steam(C.hip.clone().add(V(-.38,.15,0)),B?14:7,V(-1,.5,0));steam(C.hip.clone().add(V(.38,.15,0)),B?14:7,V(1,.5,0))});
  // 3) 무기·방패: 로봇팔이 들고 와서 끼우고, 용접팔이 붙임
  const arm0=st.arm,per=B?.25:.28;
  upEq.forEach((g,i)=>{const t0=arm0+i*per,p=wpos(g),d=p.clone().sub(C.hip);d.y=0;if(d.lengthSq()<1e-4)d.set(-1,0,0);d.normalize().multiplyScalar(1.3).add(V(0,.35,0));
   tween(g,{delay:t0,dur:B&&!i?.35:.24,mode:'swing',from:d,hide:true,bounce:.03});
   cue(t0,()=>{snd('asm.arm',{vol:.6});C.armT={g,t0,t1:t0+(B&&!i?.35:.24)}});
   cue(t0+(B&&!i?.35:.24),()=>{snd('asm.clamp');impact(wpos(g),.75,{hold:.04})})});
  const armEnd=arm0+(B?.35:.24)+Math.max(0,upEq.length-1)*per;
  if(upEq.length){cue(arm0,()=>cap('무장 장착',C.eq.map(g=>{const e=EQUIP.find(x=>x.g===g);return e?WKEYS[e.key].label+' '+e.grade+'성':''}).filter(Boolean).join(' + ')+(C.sh.length?` · 방패 ${C.sh.length}`:''),.5));
   C.weldT=[armEnd+.05,armEnd+(B?.4:.3)];cue(C.weldT[0],()=>{snd('asm.weld',{vol:B?1:.7});if(B)cap('용접','무장 고정',.62)})}
  // 4) 머리: 내려와 돌려 잠금
  const h0=(C.weldT?C.weldT[1]:armEnd)+(B?.1:.05);
  tween(head,{delay:h0,dur:B?.24:.2,from:V(0,B?1.2:1,0),hide:true,bounce:.02});tween(head,{mode:'twist',delay:h0+(B?.24:.2),dur:B?.26:.24,spin:1.5});
  cue(h0,()=>cap('관제 모듈 잠금',`${HEADG}성 · ${({1:'프로그램',3:'보조 판단',5:'AI'})[HEADG]||''}`,.75));
  cue(h0+(B?.24:.2),()=>{snd('asm.clamp');impact(C.neck,.7)});cue(h0+(B?.26:.22),()=>snd('asm.twist'));
  cue(h0+(B?.55:.5),()=>{snd('asm.hiss',{vol:.7});steam(C.neck.clone().add(V(-.2,0,0)),B?10:5,V(-1,.2,0));steam(C.neck.clone().add(V(.2,0,0)),B?10:5,V(1,.2,0))});
  // 5) 동력 점화: 눈이 차갑게 깜빡이다가 주황으로 확 켜짐
  const e0=h0+(B?.55:.62),ig=e0+(B?.42:.32);C.eye=[e0,ig];
  cue(e0,()=>snd('asm.wake'));cue(ig,()=>snd('asm.drop',{rate:1.35,vol:.55}));
  cue(e0,()=>cap('동력 점화','',.9));
  cue(ig,()=>{eyeCol=null;eyeK=1;eyes(3);A.glowOn=true;A.light=1;flare(C.visor,B?1.1:.6,[1,.62,.25],.35);flash(B?.55:.25);A.hold=Math.max(A.hold,B?.08:.04);ring(1.8,.6,0xff9a40)});
  // 6) 완성: 한 발 구르기
  const s0=ig+(B?.4:.35);C.stomp=s0;
  cue(s0,()=>{snd('asm.stomp');A.sq=.09;A.sqA=0;A.shake=.06;ring(.02,2.2);steam(V(-.4,.05,0),8,V(-1,.1,0));steam(V(.4,.05,0),8,V(1,.1,0));cap('조립 완료',name,1)});
  C.end=s0+(B?1.05:1.1);cue(C.end,finish);
  // 장면(카메라). 영화식(A)은 끊어서, 빠른(B)은 한 바퀴 돌며
  const H=C.hip,N=C.neck,W=C.wp,E=C.visor;
  const orb=(y,pi,d)=>V(Math.sin(y)*Math.cos(pi)*d,1.3+Math.sin(pi)*d,Math.cos(y)*Math.cos(pi)*d),O=orb(yaw,pitch,dist),OL=V(0,1.72,0),sm=k=>k*k*(3-2*k);
  if(B)C.shots=[
   {t:0,fn:u=>({p:V(-4.4,.9,4.8).lerp(V(-3.9,1,4.3),u/1.5),l:V(0,1.3,0),f:38})},
   {t:.9,fn:u=>({p:H.clone().add(V(-1.7,-1.05,2.0)),l:H.clone().add(V(0,.75-u*.2,0)),f:44})},
   {t:1.47,fn:u=>({p:H.clone().add(V(-.62+u*.1,.28,1.12-u*.1)),l:H.clone().add(V(0,.14,.2)),f:32})},
   {t:1.95,fn:u=>({p:W.clone().add(V(-1.6+u*.15,.35,1.45)),l:W.clone().add(V(.3,0,0)),f:36})},
   {t:h0-.06,fn:u=>({p:N.clone().add(V(-.95,.42,1.7-u*.15)),l:N.clone().add(V(0,.28,0)),f:34})},
   {t:e0,fn:u=>({p:E.clone().add(V(-.42,.06,1.3-u*.22)),l:E.clone().add(V(0,-.04,0)),f:30})},
   {t:s0-.12,fn:u=>{const h={p:V(-4.3,.75,4.8).lerp(V(-3.9,.8,4.4),Math.min(1,u/.6)),l:V(0,1.5,0),f:40},k=sm(Math.max(0,Math.min(1,(u-.5)/.6)));return{p:h.p.lerp(O,k),l:h.l.lerp(OL,k),f:40-8*k}}}];
  else C.shots=[{t:0,fn:u=>{const k=sm(Math.min(1,u/C.end));return{p:orb(yaw-.75*(1-k),pitch+.12*(1-k),dist*(.9+.1*k)),l:V(0,1.5+.22*k,0),f:34-2*k}}}];
 }
 function finish(){const C=A.cine;if(!C)return;
  // 남은 대기열을 모두 끝냄
  A.tw.length=0;A.cues.length=0;A.cine=null;RIG.visible=false;ov.classList.remove('cine','on');capEl.classList.remove('on');A.light=1;eyeK=1;eyeCol=null;A.glowOn=true;
  if(window.SND&&SND.ready)SND.loop('asm','asm.factory',false);weldL.intensity=0;
  lastTouch=performance.now();cam.fov=32;cam.updateProjectionMatrix();const d=A.onDone;A.onDone=null;if(d)d()}
 /* ── 매 프레임: 그리기 직전 ── */
 const L0={k:key.intensity,r:rim.intensity,f:fill.intensity};let dimV=0;
 function pre(dt){
  if(A.hold>0){A.hold-=dt;dt=0}
  const C=A.cine;if(C)C.t+=dt;
  for(const c of A.cues)c.a+=dt;const due=A.cues.filter(c=>c.a>=0);A.cues=A.cues.filter(c=>c.a<0);for(const c of due)c.fn();
  for(const w of A.tw)w.a+=dt;A.tw=A.tw.filter(w=>w.a<w.dur+.6);
  robot.updateMatrixWorld(true);
  // 눌림(쿵 했을 때 로봇 전체가 살짝 찌그러졌다 돌아옴)
  keep(robot);A.sqA+=dt;const s=A.sq*Math.exp(-A.sqA*9)*Math.cos(A.sqA*26);if(A.sqA>1.2)A.sq=0;robot.scale.set(1+s*.5,1-s,1+s*.5);robot.updateMatrixWorld(true);
  // 바깥 부품부터(바디 → 그 위 머리·무기)
  const ord=t=>t.o===legs.g||t.o===body.g?0:1;for(const w of[...A.tw].sort((a,b)=>ord(a)-ord(b)))poseTween(w);
  // 날아가는 떼어 낸 부품
  for(let i=FLY.length-1;i>=0;i--){const f=FLY[i];f.t+=dt;f.v.y-=9.8*dt;f.g.position.addScaledVector(f.v,dt);f.g.rotation.x+=f.r.x*dt;f.g.rotation.y+=f.r.y*dt;f.g.rotation.z+=f.r.z*dt;if(f.t>.8||f.g.position.y<-1){FLYG.remove(f.g);FLY.splice(i,1)}}
  FLYG.visible=true;RIG.visible=!!A.cine;
  // 공장 조립: 설비·카메라·빛
  let lt=A.light;
  if(C){const B=C.kind==='A';
   if(B&&C.t<.3)lt=C.t<.1?0:C.t<.2?.5:1;A.light=lt;
   LAMPS.forEach((m,i)=>m.visible=lt>i/4);pad.userData.lr.material.opacity=.3+.6*lt;
   // 크레인 집게: 바디 위에 붙어 내려왔다가 놓고 올라감
   const [c0,c1]=C.crane;claw.visible=C.t>=c0-.05;const top=wpos(body.g).add(V(0,1.05,0));
   if(C.t<c1){claw.position.copy(top);claw.userData.f.forEach((f,i)=>f.rotation.z=(i?-1:1)*.15)}else{const u=C.t-c1;claw.position.set(0,top.y+u*u*6+u*1.5,top.z*0);claw.position.x=top.x;claw.userData.f.forEach((f,i)=>f.rotation.z=(i?1:-1)*Math.min(.5,u*3))}
   // 볼트: 들어가며 돎
   for(const b of BOLTS){const u=C.t-b.userData.t;b.visible=u>-.25;if(!b.visible)continue;const k=Math.max(0,Math.min(1,(u+.25)/.3));b.position.copy(b.userData.p).addScaledVector(b.userData.d,.16*(1-k));b.rotateY(dt*(k<1?45:0))}
   // 잡는 팔: 무기를 들고 따라옴 / 용접 팔: 붙은 자리로
   const park=V(-1.6,1.7,.1),parkW=V(-.6,2.1,-.8);
   if(C.armT&&C.t<C.armT.t1+.25){armTo(armC,wpos(C.armT.g).add(V(-.05,.12,0)),C.t<C.armT.t1?1:.3)}else armTo(armC,park,Math.min(1,dt*4));
   const wd=C.weldT&&C.t>=C.weldT[0]-.25&&C.t<C.weldT[1]+.2;
   if(wd&&C.eq.length){const tgt=wpos(C.eq[0]).add(V(.05,.12,-.12));armTo(armW,tgt,Math.min(1,dt*10))}else armTo(armW,parkW,Math.min(1,dt*4));
   weldL.intensity=0;
   if(C.weldT&&C.t>=C.weldT[0]&&C.t<C.weldT[1]){const tp=armW.tip.getWorldPosition(new T.Vector3());const fl=Math.random();weldL.position.copy(tp);weldL.intensity=(B?14:8)*(.4+fl);if(dt>0)sparks(tp,B?6:3,{sp:2.4,sz:.8,col:fl>.5?[.8,.95,1]:[1,.85,.5]});if(fl>.7)flare(tp,B?.35:.22,[.75,.9,1],.08);if(B&&fl>.85)flash(.12)}
   // 눈: 점화 전엔 꺼짐 → 파랗게 깜빡임 → 주황으로
   if(C.eye&&C.t>=C.eye[0]&&C.t<C.eye[1]){const u=(C.t-C.eye[0])/(C.eye[1]-C.eye[0]);eyeCol=0x3fb8ff;eyeK=u*1.4*(Math.random()>.18?1:.2)}
   // 카메라
   let sh=C.shots[0];for(const q of C.shots)if(C.t>=q.t)sh=q;const v=sh.fn(C.t-sh.t);cam.position.copy(v.p);cam.lookAt(v.l);const vf=v.f*(cam.aspect<1?1.35:1);if(cam.fov!==vf){cam.fov=vf;cam.updateProjectionMatrix()}
  }
  // 흔들림
  if(A.shake>.001){const a=A.shake;cam.position.add(V(rnd(-a,a),rnd(-a,a),rnd(-a,a)));cam.rotateZ(rnd(-a,a)*.5);A.shake*=Math.pow(.0009,dt||0)}
  // 빛
  keep2();key.intensity=L0.k*(.1+.9*lt);rim.intensity=L0.r*(.2+.8*lt);fill.intensity=L0.f*(.15+.85*lt);
  dimV+=((1-lt)*.82-dimV)*Math.min(1,dt*8||0);if(dimV>.01)R3.setClearColor(0x03060b,dimV);
  if(!A.glowOn){for(const g of GLOWS)g.visible=false;for(const f of body.J.flames)f.visible=false}
  eyeBoost*=Math.pow(.02,dt||0);toon.visor.emissive.set(eyeCol==null?VIS0.c:eyeCol);toon.visor.emissiveIntensity=VIS0.i*eyeK+eyeBoost;
  // 입자·고리·번쩍임
  tickPS(SPK,dt);tickPS(STM,dt);const kk=R3.getDrawingBufferSize(new T.Vector2()).y/(2*Math.tan(cam.fov*Math.PI/360));SPK.s.material.uniforms.k.value=STM.s.material.uniforms.k.value=kk;
  for(const R of RINGS){if(R.t>=.5){R.m.visible=false;continue}R.t+=dt;const k=R.t/.5;R.m.scale.setScalar(.2+R.r*Math.pow(k,.6));R.m.material.opacity=.9*(1-k)}
  flEl.style.opacity=flV.toFixed(3);flV*=Math.pow(.004,dt||0);
 }
 let GL=null;function keep2(){GL=GLOWS.map(g=>g.visible);GL.f=body.J.flames.map(f=>f.visible);GL.l=[key.intensity,rim.intensity,fill.intensity]}
 function post(){FLYG.visible=false;RIG.visible=false;for(const [o,p,r,s,v] of SAVE){o.position.copy(p);o.rotation.copy(r);o.scale.copy(s);o.visible=v;delete o.userData._asm}SAVE.length=0;
  if(GL){GLOWS.forEach((g,i)=>g.visible=GL[i]);body.J.flames.forEach((f,i)=>f.visible=GL.f[i]);[key.intensity,rim.intensity,fill.intensity]=GL.l;GL=null}
  toon.visor.emissive.copy(VIS0.c);toon.visor.emissiveIntensity=VIS0.i}
 cv.addEventListener('pointerdown',()=>{if(A.cine){finish();pts.clear();DRAG=null}});
 setTimeout(()=>A.ready=true,600);
 return{A,changed,partIn,grade,ammo,settle,pick,detach,factory,finish,pre,post,get busy(){return !!A.cine}};
})();
window.__asm=ASM;

/* 부품 버튼·공장 조립 버튼 연결 */
for(const [id,k] of [['legBtns','legs'],['bodyBtns','body'],['headBtns','head']])document.querySelectorAll('#'+id+' button').forEach(b=>{const o=b.onclick;b.onclick=e=>{o(e);ASM.partIn(k)}});
document.getElementById('facGo').onclick=()=>ASM.factory('A',()=>{ASM.A.conf[CUR]=true;TEAM[CUR]=snapBuild();renderTeam()});
{const sb=document.getElementById('sndBtn');const lab=()=>{const on=!window.SND||SND.on;sb.textContent=on?'소리 켜짐':'소리 꺼짐';sb.classList.toggle('on',on)};sb.onclick=()=>{if(window.SND){SND.init();SND.setOn(!SND.on)}lab()};lab()}
/* ── 매 프레임 ── */
setLegs('이족');setRes(112);resize3();
let t0=performance.now(),acc=0,tPrev=t0;
function frame(now){if(DEMO3||document.body.classList.contains("demo"))return;   // 체험판·데모에서는 옛 조립 화면을 아예 안 그림
 const t=(now-t0)/1000,dt=Math.min(.05,(now-tPrev)/1000);tPrev=now;
 if(BATTLE||B3){requestAnimationFrame(frame);return}
 legs.update(t,walking,dt);
 const drop=legs.sag?legs.sag(LOAD_R):LOAD_R*.06;legs.g.position.y=-drop;   // 과적: 다리가 눌림
 const shake=LOAD_R?Math.sin(t*45)*.012*Math.min(1,LOAD_R*2):0;
 body.g.position.y=legs.hip*legBulkOf(LEGS[legKey].load)+legs.bob(t,walking)*legBulkOf(LEGS[legKey].load)-drop+shake;
 if(MOUNT==='팔'){body.J.armR.rotation.x=-.35;body.J.elR.rotation.x=-1.25}else{body.J.armR.rotation.x=.05;body.J.elR.rotation.x=-.35}body.g.rotation.x=.06;
 body.J.armL.rotation.x=walking?Math.sin(t*7)*.4:.05+Math.sin(t*1.5)*.03;body.J.elL.rotation.x=-.35;
 head.rotation.y=walking?0:Math.sin(t*.7)*.12;
 if(TORSO){const sp=(SIM.C.torsoTurn[BODY]||90)*Math.PI/180;body.g.rotation.y=Math.sin(t*sp/1.6)*1.6}   // 하체는 그대로, 몸통만 돎(전차 포탑처럼)
 gun.br.rotation.z+=walking?dt*12:0;
 if(!ASM.busy&&performance.now()-lastTouch>2500&&!pts.size)yaw+=dt*.35;
 cam.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,1.3+Math.sin(pitch)*dist,Math.cos(yaw)*Math.cos(pitch)*dist);cam.lookAt(0,1.72,0);
 for(const f of body.J.flames){const k=.75+Math.random()*.35+(walking?.4:0);f.scale.set(1,k,1);f.position.y=.39-.25*k}
 for(const q of GLOWS)q.material.opacity=.6+Math.random()*.3;
 R3.setClearColor(0,0);ASM.pre(dt);if(ARMOR)armorSwap(true);R3.render(scene,cam);if(ARMOR)armorSwap(false);ASM.post();
 acc+=dt;if(acc>=1/12){acc=0;renderPixel()}   // 도트는 1초에 12장(손그림 느낌)
 requestAnimationFrame(frame)}
requestAnimationFrame(frame);
window.__appReady=true;
