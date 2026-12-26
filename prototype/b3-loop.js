/* 화질 자동 조절, 알림 글, 매 프레임 순서(frame3D), 멈춤 막기
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 프레임 자동 조절: 최근 화면 간격의 가운데값으로 판단(순간 멈칫은 무시). 1.2초마다 보고, 20장/초도 안 되면 바로 '낮음'으로, 그 밖에는 한 칸씩.
 내려간 칸은 기억해 다음 전투부터 바로 씀. 넉넉했으면(55장 이상) 다음 전투에서 한 칸 올려 보고, 다시 느려지면 그 칸은 더 시도하지 않음(top) ── */
let AUTOQ3=true;
/* 배경이 검게 그려지는 기기를 위한 안전장치(2026-12-22 윤호 "낮음에서 배경이 검게 사라짐", 시험 환경에서는 재현 안 됨): 화질을 바꾼 뒤 열 번째 화면을 한 번 찍어 보고,
 절반 넘게 새까마면 구운 재질 대신 원래 재질로 되돌리고 먼 배경도 켬. darkRatio3: 화면 세 줄에서 새까만 점의 비율(0~1) */
/* 점은 그래픽카드가 한가할 때 받아 옴(그 자리에서 기다리면 0.1초 넘게 화면이 굳음): 먼저 복사만 시켜 두고, 끝났다는 표시가 오면 셈 */
function darkRatio3(done){const g=B3.ren.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight,n=w*4,buf=g.createBuffer();g.bindBuffer(g.PIXEL_PACK_BUFFER,buf);g.bufferData(g.PIXEL_PACK_BUFFER,n*3,g.STREAM_READ);[.45,.6,.75].forEach((y,i)=>g.readPixels(0,Math.floor(h*y),w,1,g.RGBA,g.UNSIGNED_BYTE,n*i));g.bindBuffer(g.PIXEL_PACK_BUFFER,null);
 const sync=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();const wait=()=>{const r=g.isContextLost()?g.WAIT_FAILED:g.clientWaitSync(sync,0,0);if(r===g.TIMEOUT_EXPIRED)return setTimeout(wait,30);if(r!==g.WAIT_FAILED){const px=new Uint8Array(n*3);g.bindBuffer(g.PIXEL_PACK_BUFFER,buf);g.getBufferSubData(g.PIXEL_PACK_BUFFER,0,px);g.bindBuffer(g.PIXEL_PACK_BUFFER,null);let k=0;for(let i=0;i<n*3;i+=4)if(Math.max(px[i],px[i+1],px[i+2])<12)k++;done(k/(w*3))}g.deleteSync(sync);g.deleteBuffer(buf)};setTimeout(wait,30)}
const DARKOK3=new Set();
function darkCheck3(){const b=B3,map=b.map,q=QUAL3;if(!map)return;const no=b.noBake||!map.baked||q==='높음'||DARKOK3.has(q);if(no&&b.dark!==null){b.dkn=0;return}/* 되돌릴 것이 없으면 화면을 읽지 않음. 화면 검사가 dark를 null로 비워 두면 그때는 잼 */
 darkRatio3(v=>{if(B3!==b||b.map!==map||QUAL3!==q)return;b.dark=v;if(v<.5)DARKOK3.add(q);if(v<.5||no){b.dkn=0;return}if(!b.dkn){b.dkn=1;b.dk=10;return}   // 장면이 잠깐 어두운 것일 수 있어 두 번 이어서 검을 때만 되돌림
 b.noBake=1;bakeSet3(map.root,false);map.groups.backdrop.visible=true;b.dk=10;console.warn('배경이 검게 그려져 원래 재질로 되돌림',q,v.toFixed(2))})}
function down3(){LV3.lv=Math.min(2,LV3.lv+1);LV3.top=Math.max(LV3.top||0,LV3.lv);LV3.lite=0;LV3.fps=0;saveLv3()}
function autoQual3(){const b=B3,now=performance.now(),a=b.aq||(b.aq={v:[],last:now,t:now+1500,bad:0});const d=now-a.last;a.last=now;if(!AUTOQ3||document.hidden||window.__b3hold||b.reel)return;if(b.cine&&/^(kill|final|ult)$/.test(b.cine.k)){a.v=[];a.t=now+1200;return}   // 큰 장면 중에는 화질을 바꾸지 않음
 if(d<2000)a.v.push(d);if(now<a.t||a.v.length<8)return;
 // 가장 긴 5%(한 번 뚝 멈춘 것)만 빼고 평균. 가운데값은 60장과 30장이 섞여 끊겨 보여도 60장으로 읽혀 화질을 안 내렸음
 const v=a.v.sort((x,y)=>x-y),n=Math.max(1,v.length-Math.ceil(v.length*.05));let m=0;for(let i=0;i<n;i++)m+=v[i]/n;const fps=1000/m;a.v=[];a.t=now+1200;LV3.fps=Math.round(fps);
 if(fps>=(innerWidth<760||window.S3&&matchMedia('(pointer:coarse)').matches?28:52)){a.bad=0;saveLv3();return}if(++a.bad<2&&fps>25)return;a.bad=0;a.t=now+1800;LV3.fps=0;
 if(QUAL3==='낮음'){if(LV3.lv<LAD3.length-1){LV3.lv++;LV3.top=Math.max(LV3.top,LV3.lv);applyPx3()}saveLv3();return}
 const l=LV3.lite||0;if(l>=3){b.wantQ=true;return}LV3.lite=fps<25?3:l+1;if(LV3.lite===3&&fps<25)b.wantQ=true;saveLv3();applyLite3();if(!l)toast3('끊김을 줄이려고 화질을 낮췄습니다',1)}
function toast3(s,small){B3.toast={s,t:0,small:!!small}}   // small: 화질 자동 조절 알림은 구석에 작은 글씨로 2초(가운데 띠는 전투를 가림)

const b3endEl=document.getElementById('b3end');let endT3=0;
/* 화면이 한 번 어긋나도 전투가 통째로 멈추지 않게(2026-12-22 윤호 "멈추고 라운드 2로 못 넘어감").
 다음 화면을 먼저 예약하고, 오류가 이어지면 그 연출만 끝내고 다음으로 넘어감. 연출이 실제 시간으로 너무 오래 끌거나 화면 갱신이 끊겨도 이어 감 */
let RAF3=0,TICK3=0,ERR3=0;const ERRS3=new Set();
AIM3.bind({partPoint});
/* 제목 화면 예고편(title-reel.js)이 엔진을 부르는 손잡이 */
function foe3(i){const b=B3,M=b.M,e=M.en[i],S=SIM.create(M.my[0].build,e.build,undefined,{map:b.mapKey,quick:true}),R=addRobot3({...e.spec,team:'B'});for(const[w,q]of[['A',b.R.A],['B',R]]){S[w].rad=footRad3(q);S[w].wr=footRad3(q,true)}
 R.dead3=false;R.pose=null;R.dx=R.dz=R.dropY=0;R.eyeK=1;R.kb.set(0,0,0);R.mirror.visible=R.shadow.visible=false;return{S,R}}
window.REEL3&&REEL3.bind({covers:()=>Object.values(B3.map.covers).filter(c=>c.group&&c.def&&!/^shop|build/.test(c.def.id||c.def.type)).map(c=>c.group),open:open3D,close:close3D,B:()=>B3,foe:foe3,w3,k:SC3,V:(x,y,z)=>new T.Vector3(x,y,z),level:()=>SOFT3?9:LV3.lv,slowGL:()=>SLOWGL3.on,cine:q=>{B3.Q=[q];nextCine3();B3.cine.fired.cutLen=1/* 두 번째부터 짧아지는 규칙(battle-cut.js)을 건너뜀 */},boom:(p,r)=>{boom3(p.x,p.y,p.z,r,'대구경')},
 fire:(w,kind)=>{const S=B3.S,g=S[w].guns.find(g=>g.w.kind===kind)||S[w].guns[0],o=S[w==='A'?'B':'A'],a=S[w];S.events.push({t:S.time,arrive:S.time+.1,type:'shot',who:w,kind,gun:g.part,res:'pen',part:'body',dmg:40,from:a.x,fromY:a.y,to:o.x})}});
window.SPOT3&&SPOT3.bind({snd:(k,o)=>SND.play(k,o),cine:q=>{B3.Q=[q];B3.FX=[];B3.hc=null;nextCine3()}});
window.ENTRY3&&ENTRY3.bind({partPoint,light:light3,bark:bark3,guard:camGuard3,boxes:camBoxes3,covers:()=>B3.map?Object.values(B3.map.covers).map(c=>c.group).filter(Boolean):B3.covers||[],snd:(k,o)=>SND.play(k,o),guns:w=>B3.S[w].guns.map(g=>PARTN.plain(g.w.name)).join(' + ')});
function tick3D(now){cancelAnimationFrame(RAF3);if(!B3)return;RAF3=requestAnimationFrame(tick3D);TICK3=performance.now();if(B3.wantQ&&B3.pit&&!B3.swap){B3.wantQ=false;down3();swap3(LAD3[LV3.lv][0])}if(B3.swap||B3.reel&&window.REEL3&&REEL3.wait(B3)||B3.pit&&B3.pit.loot)return;
 try{if(frame3D(now)===false){cancelAnimationFrame(RAF3);RAF3=0}else if(B3&&B3.reel&&window.REEL3)REEL3.drawn(B3);ERR3=0}
 catch(e){const m=String(e&&e.message||e);if(!ERRS3.has(m)){ERRS3.add(m);window.reportError?reportError(e):console.error(e)}
  if(++ERR3>=3&&B3){ERR3=0;if(B3.cine)dropCine3();toast3('화면 오류로 장면을 건너뛰었습니다: '+m.slice(0,40),1)}}}
function dropCine3(){const b=B3,c=b.cine;b.cine=null;b.slow=1;b3cv.style.filter='';try{endCine3(c)}catch(e){}if(!b.cine)nextCine3()}
setInterval(()=>{const b=B3;if(!b||OPENING3||document.hidden||window.__b3hold||b3endEl.classList.contains('open'))return;const c=b.cine,t=performance.now();
 if(c&&c.at&&t-c.at>9000+(c.dur||0)*1000)c.skip=true;
 if(TICK3&&t-TICK3>2500)tick3D(t)},1000);
/* 계산은 0.05초에 한 걸음이라 슬로우(0.5배속)에서는 0.1초, 탄 고르기(0.08배속)에서는 0.6초에 한 번만 움직임.
   걸음 직전 자리를 적어 두고(mark3) 그릴 때만 이전과 지금 사이를 이어 줌(blend3, 돌려주는 함수를 부르면 원래 값으로). 승패 계산 값은 그대로 */
const LERP3=['x','y','hL','hT','elev','pitch'];
function mark3(b){const S=b.S,p=b.pv3={S,t:S.time};for(const w of['A','B']){const q=p[w]={};for(const k of LERP3)q[k]=S[w][k];const o=q.o=S[w].boost;q.h=o?o.h:0}}
function viewT3(b){const p=b.pv3,S=b.S;return p&&p.S===S?p.t+(S.time-p.t)*Math.min(1,b.acc/SIM.C.dt):S.time}
function blend3(b){const p=b.pv3,S=b.S;if(!p||p.S!==S)return()=>{};const u=Math.min(1,b.acc/SIM.C.dt),t0=S.time,sv={};S.time=p.t+(t0-p.t)*u;
 for(const w of['A','B']){const B=S[w],q=p[w],o=sv[w]={};for(const k of LERP3)o[k]=B[k];const hop=B.boost;if(hop&&hop===q.o){o.boost=hop;B.boost={...hop,h:q.h+(hop.h-q.h)*u}}   // 도약 높이도
  if(Math.hypot(B.x-q.x,B.y-q.y)>3)continue;   // 순간 이동은 잇지 않음
  B.x=q.x+(B.x-q.x)*u;B.y=q.y+(B.y-q.y)*u;B.elev=q.elev+(B.elev-q.elev)*u;B.pitch=q.pitch+(B.pitch-q.pitch)*u;B.hL=q.hL+wrap(B.hL-q.hL)*u;B.hT=q.hT+wrap(B.hT-q.hT)*u}
 return()=>{S.time=t0;for(const w of['A','B'])Object.assign(S[w],sv[w])}}
function frame3D(now){if(b3endEl.classList.contains('open')){endT3=endT3||now;if(now-endT3>700){B3.last=now;return false}}else endT3=0;   // 결과 화면이 뜨면 뒤 전투는 그리지 않음(가려져 안 보이는데 계속 그리던 것)
 if(b3cv.clientWidth!==B3.cw||b3cv.clientHeight!==B3.ch){B3.cw=b3cv.clientWidth;B3.ch=b3cv.clientHeight;resize3D()}now=Math.max(now,B3.last||0);   /* 첫 장의 화면 시각이 전투를 만든 시각보다 앞설 때가 있음. 시간이 거꾸로 가면 요격 포탑 각도가 깨져 관제 모듈이 사라지고 전투 화면이 멈췄음 */
 const b=B3,ts=LASTPRE&&LASTPRE.timeScale&&!b.reel?LASTPRE.timeScale():1,dt=(window.__b3hold?0:Math.min(.1,(now-b.last)/1000))*ts,cdt=(window.__b3hold?0:Math.min(.34,(now-b.last)/1000))*ts;b.last=now;/* ts: 시험장의 느리게·멈춤(그림까지 함께) */   // cdt: 장면 시계. 화면이 1초에 3~10장뿐이어도 장면이 몇 배로 늘어져 멈춘 것처럼 보이지 않게
 b.t+=dt;const rl=b.reel&&window.REEL3?REEL3.frame(b,dt):1;   // 제목 예고편: 장면을 넘기고 전투 계산 배속을 돌려줌
 const tkp=window.TANK3?TANK3.pace(b,dt):1;let ov=null,c=b.cine;   // tkp: 멈칫한 만큼 조금 빠르게 따라잡기
 if(c){const pt=c.t;const im=c.imp>0?.06:1;if(c.imp>0)c.imp-=dt;/* 궁극기 적중 순간 멈칫 */c.t=Math.min(c.dur,c.t+cdt*(c.skip?dt/(cdt||1):1)*rate3(c)*im);const sa=window.__b3stopAt;if(sa&&c.k===sa[0]&&c.t>=sa[1]){c.t=sa[1];window.__b3hold=true;window.__b3stopAt=null}ov=tallCam3(c,cineTick3(c,c.t-pt));if(c.t>=c.dur){endCine3(c);nextCine3()}}
 else if(b.result){b.result.t+=dt}
 else if(b.pit){pitTick3(dt)}
 else if(b.stop>0){window.TANK3&&TANK3.held(b,dt);b.stop-=dt}
 else if(!b.S.over){b.acc+=dt*rl*AIM3.time(b.speed*(window.FEEL3?FEEL3.tempo(b):1))*(window.FILM3?FILM3.time(b):1)*tkp;while(b.acc>=SIM.C.dt&&!b.S.over&&!b.S.ultFlag){b.acc-=SIM.C.dt;SIM.aiOrders(b.S,'B');if(SIM.C.support.autoA)SIM.aiSupport(b.S,'A');/* 내 지원 사격 저절로(3탄 supauto·시험장) */mark3(b);if(LASTPRE&&LASTPRE.onStep&&!b.reel)LASTPRE.onStep(b.S);SIM.step(b.S)}if(b.S.over){events3();roundOver3();ord3()}}
 if(b.ultWant&&!b.cine&&!b.pit)useUlt3();
 const S=b.S;events3();window.FEEL3&&FEEL3.tick(b,dt);window.RING3&&RING3.tick(b);window.CUT3&&!b.dry&&CUT3.tick(b,dt);window.BOSSFX&&BOSSFX.tick(b,dt);window.SUPZ3&&SUPZ3.tick(b,dt);if(S.ultFlag&&!b.cine)S.ultFlag=false;   // 안전장치: 연출로 이어지지 않은 표시는 지움
 const fdt=dt*AIM3.time(b.slow||1)*(window.FILM3?FILM3.time(b):1)*tkp*(window.TANK3?TANK3.hold(b):1);
 b.now=viewT3(b);const back3=blend3(b);try{   // 여기부터 카메라까지는 계산 걸음 사이를 이은 자리로 그림
 for(const w of['A','B']){const R=b.R[w];if(!R.dead3){if(!(b.stop>0)){window.AMMO3?AMMO3.pose(R,b.t,fdt,(t,d)=>pose3(R,S[w],t,d)):pose3(R,S[w],b.t,fdt);window.FEEL3&&FEEL3.pose(R,fdt);window.BOSSFX&&BOSSFX.pose(R,S[w],w,fdt);window.LIVE3&&LIVE3.pose(R,S[w],w,fdt)}if(!ultHold3())damage3(w)}}aim3(fdt);window.LASER3&&LASER3.tick(b,fdt);moveSnd3();
 for(const g of b.covers)updCover3(g);if(b.map){mapCovers3();if(b.map.tick)b.map.tick(fdt)}props3Tick(fdt);carJolt3Tick(fdt);
 shots3(fdt);window.AMMO3&&AMMO3.tick(fdt);window.CHEMST&&CHEMST.tick(b,fdt);window.BLAST3&&BLAST3.tick(fdt);window.TANK3&&TANK3.tick(fdt);window.FILM3&&FILM3.tick(fdt);window.HITFX&&HITFX.tick(fdt);window.WET3&&WET3.tick(fdt);window.CITY3&&CITY3.tick(B3,fdt);window.BOOM3&&BOOM3.tick(B3,fdt);window.FALL3&&FALL3.tick(B3,fdt);window.LIVE3&&LIVE3.tick(B3,fdt);tickPts(P3A,fdt);tickPts(P3S,fdt);chunksTick3(fdt);barkTick3(dt);
 FLASH3=Math.max(0,FLASH3-dt*2.5);b.lights[2].intensity=(b.lp&&b.lp.length?.62:.85)+FLASH3*(b.lp&&b.lp.length?.4:1.4);lightsTick(fdt);
 b.bloomDip=Math.max(0,(b.bloomDip||0)-dt);if(b.bloom){b.bloom.threshold=b.map?.9:.82;b.bloom.strength=(c&&(c.k==='kill'||c.k==='final'||c.k==='ult'&&c.fired.boom))||b.bloomDip>0?(window.S3?.08:.2):b.map?.42:.85;if(b.map)b.bloom.radius=b.bloomDip>0?.12:.35}   // 큰 폭발 직후와 맵(밝은 창문이 많음)에서는 빛 번짐을 낮춰 화면이 하얗게 날아가지 않게   // 큰 폭발 때 빛 번짐으로 화면이 하얗게 날아가지 않게
 autoQual3();   // 그리기 전에 부를 것: 화질을 바꾸면 화면 크기가 다시 잡혀 비워지므로, 그린 뒤에 부르면 한 장이 새까맣게 나감
 if(window.CUT3)ov=CUT3.hold(b,ov);if(b.reel&&window.REEL3)ov=REEL3.cam(b,ov,dt);else if(LASTPRE&&LASTPRE.cam)ov=LASTPRE.cam(b,ov,dt);/* 시험장 둘러보기(lab-look.js): 카메라를 직접 잡음 */camera3(dt,ov)}finally{back3()}window.SENSE3&&SENSE3.tick(b,dt);batchSync3(b.R.A);batchSync3(b.R.B);b.ren.info.autoReset=false;b.ren.info.reset();window.FPSM&&!b.dry&&FPSM.start(b.ren);b.scene.updateMatrixWorld();if(b.useComp&&window.WET3)WET3.mirror(b);window.LOOK3&&LOOK3.pre(b);if(b.useComp&&b.comp){window.NIGHT3&&NIGHT3.pre(b);b.comp.render(dt)}else b.ren.render(b.scene,b.cam);window.LOOK3&&LOOK3.hide();/* 거울·명중 확인 창에는 덧칠하지 않음 */if(b.dk&&!b.reel&&(!b.cine||b.cine.k==='round')&&b.ren.info.render.calls&&!--b.dk)darkCheck3();if(!b.cine)renderHitcam(dt);if(!b.dry&&LASTPRE&&LASTPRE.onFrame)LASTPRE.onFrame(b);window.FPSM&&!b.dry&&FPSM.end();
 const info=b.ren.info.render;b.fps.n++;b.fps.t+=dt;if(b.fps.t>=.5){b.fps.txt=innerWidth<760?`${Math.round(b.fps.n/b.fps.t)}fps · ${info.calls}회`:`${Math.round(b.fps.n/b.fps.t)}fps · 그리기 ${info.calls}회 · 삼각형 ${(info.triangles/1000).toFixed(1)}k`;b.fps.n=0;b.fps.t=0;document.getElementById('b3fps').textContent=b.fps.txt;b.calls=info.calls;b.tris=info.triangles}
 if(b.ren.info.programs.length!==b.pn){keep3(b.ren);b.pn=b.ren.info.programs.length}   // 전투 중에 처음 만든 셰이더도 남겨 둠. 안 그러면 기체를 바꿀 때 버려져 라운드마다 다시 만들며 멈칫함
 b.now=viewT3(b);if(b.reel)return;overlay3(dt);AIM3.tick(b);b.hudT=(b.hudT||0)-dt;if(b.hudT<=0){b.hudT=.15;hud3()}}
