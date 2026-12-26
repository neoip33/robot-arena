/* 궁극기 연출(1탄·본편)
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ══════ 5단계: 궁극기 (콘티: 컷인 0.8초 → 접근 → 흑백 정지 → 무기별 폭발 → 피해 숫자. 평소 2.8초, 결정타 4.4초 + 파괴 장면)
 전투 계산(battle-sim.js ult)은 누르는 순간 피해를 정하고, 화면은 그 결과를 연출로 풀어 보여 줌. 연출 동안 계산은 멈추고 HP 막대·파손 그림은 폭발 순간에 바뀜.
 대구경은 1.5초 서서 조준(그동안 계산이 돌아 상대가 움직이면 덜 맞음): 컷인 → 조준선 → 맞을 때 두 번째 연출 ══════ */
const ULT_CUT=.8,ULT_NAME={근접:'돌진 강타',소구경:'탄막',대구경:'조준 포격',미사일:'유도 일제 사격',화학:'속성 폭발'},ULT_ELEM={화염:'화마',전기:'천벌',부식:'역병',빙결:'빙하기'};
function ultElem3(w){const S=B3.S,B=S[w],R=B3.R[w];const gi=Math.max(0,B.guns.findIndex(g=>B.hp[g.part]>0));const k=(R.spec.equip[gi]||{}).key;return(SIM.C.weapons[k]||{}).elem||'부식'}
function ultName3(w,kind){if(kind==='화학'){const el=ultElem3(w);return{name:ULT_ELEM[el]||'속성 폭발',sub:'속성 폭발 · '+el}}return{name:ULT_NAME[kind]||'궁극기',sub:{근접:'벽으로 몰아붙이는 일격',소구경:'붙어서 쏟아붓는 연사',대구경:'멈춘 상대를 꿰뚫는 한 발',미사일:'피하기 어려운 유도탄'}[kind]||''}}
function ultDur3(c){return(c.noCut?0:ULT_CUT)+(c.hit?(c.hit.fin?3.6:2.0):0)}
function ultHold3(){const c=B3&&B3.cine;return!!(c&&c.k==='ult'&&c.hit&&!c.fired.boom)}
function ultBtn3(){if(window.AIM)return;const el=document.getElementById('b3ult'),b=B3;if(!b||!b.S){el.disabled=true;el.classList.remove('rdy');return}const S=b.S,a=S.A,nm=ULT_NAME[SIM.ultKind(a)]||'궁극기';let txt,rdy=false;
 if(a.ultCharge>0)txt='조준 중…';else if(a.ultUsed)txt='궁극기 사용함';else if(S.over||a.dead)txt='궁극기';else if((a.ultG||0)<100)txt=`${SIM.ultCombo(a).name} ${Math.floor(a.ultG||0)}%`;else{txt='궁극기 · '+SIM.ultCombo(a).name;rdy=true}
 el.textContent=txt;{const pc=a.ultUsed?0:rdy?100:Math.floor(a.ultG||0);el.style.setProperty('--p',pc);el.dataset.pc=rdy?'준비':a.ultUsed?'사용함':pc+'%'}const ok=rdy&&!b.cine&&!b.result;if(ok&&!b.ultRdy){b.ultRdy=true;if(b.M)b.M.ultRdy=1;SND.play('ult.full')||SND.play('ult.ready')}el.disabled=!ok;el.classList.toggle('rdy',ok)}
function useUlt3(){const b=B3;if(window.AIM||!b||b.result||!b.S||b.S.over)return;const a=b.S.A;if((a.ultG||0)>=100&&b.M)b.M.ultUse=1;if(!b.cine&&SIM.ult(b.S,'A')){b.ultWant=false;events3();ultBtn3()}
 else if((a.ultG||0)>=100&&!a.ultUsed&&!a.dead)b.ultWant=true}   // 100%인데 지금 못 쏘는 순간(상대 궁극기 장면 중, 내 기체가 비틀거리는 중)에 누르면 받아 두었다가 풀리는 즉시 발동. 예전에는 눌러도 조용히 무시됐음
function ult3Start(e){const b=B3;b.S.ultFlag=false;SND.play('ult.cutin');SND.duck(.35);if(e.charge)SND.play('ult.charge',{delay:.5});const who=e.who==='A'?(Math.random()<.15?'ok':'sol'):'maru';
 const line=BK_MODE!=='끄기'?bkPick(who,'ultimate'):null;const n0=ultName3(e.who,e.kind),c={k:'ult',w:e.who,kind:e.kind,charge:e.charge>0,hit:null,who:BK_MODE!=='끄기'?who:null,line:line&&line.txt,nm:e.name?{name:e.name,sub:n0.name+' · '+n0.sub}:n0};
 b.hc=null;b.Q.unshift(c);if(!b.cine)nextCine3()}
function ult3Hit(e){const b=B3;b.S.ultFlag=false;const tw=e.who==='A'?'B':'A',RA=b.R[e.who],RT=b.R[tw];
 // 계산은 이미 돌진·밀림을 끝냈으므로, 그림은 원래 자리에서 시작해 연출 안에서 옮겨 감
 if(e.kind==='근접'){const[x0,z0]=w3(e.ax0,e.ay0),[x1,z1]=w3(e.ax,e.ay);RA.dx=x0-x1;RA.dz=z0-z1}
 if(e.push){const[x0,z0]=w3(e.bx0,e.by0),[x1,z1]=w3(e.bx,e.by);RT.dx=x0-x1;RT.dz=z0-z1}
 const c=b.cine;if(c&&c.k==='ult'&&c.w===e.who&&!c.hit&&!c.charge){c.hit=e;c.dur=ultDur3(c);return}
 const n={k:'ult',w:e.who,kind:e.kind,hit:e,noCut:true,nm:e.name?{name:e.name,sub:ultName3(e.who,e.kind).name}:ultName3(e.who,e.kind)};b.Q.unshift(n);if(!b.cine)nextCine3()}
function ultEnd3(c){const b=B3;SND.duck(1);b3cv.style.filter='';b.slow=1;if(c.hit&&!c.fired.boom)ultBoom3(c);for(const w of['A','B']){const R=b.R[w];if(R){R.kb.x+=R.dx;R.kb.z+=R.dz||0;R.dx=0;R.dz=0}}}
// 무기별 폭발: 근접=베기 호, 소구경=쏟아지는 예광탄, 대구경=관통 광선과 충격파, 화학=속성 구름, 미사일=연속 폭발
function ultBoom3(c){const b=B3,e=c.hit,tw=c.w==='A'?'B':'A',RA=b.R[c.w],RT=b.R[tw];c.fired.boom=1;b3cv.style.filter='';
 RT.kb.x+=RT.dx;RT.kb.z+=RT.dz||0;RT.dx=0;RT.dz=0;RA.kb.x+=RA.dx;RA.kb.z+=RA.dz||0;RA.dx=0;RA.dz=0;
 const tp=partPoint(RT,0),mz=muzzleOf(RA,'weapon').p,fin=e.fin,s=fin?1.3:1,k=c.kind,dir=Math.sign(tp.x-mz.x)||1;
 if(k==='근접'){boom3(tp.x,tp.y,tp.z+.2,1.5*s,'근접');for(let i=0;i<40;i++){const u=i/39,a=-1.1+u*2.2;part3(P3A,{x:tp.x+Math.cos(a)*1.3*-dir*.6,y:tp.y+Math.sin(a)*1.5,z:tp.z+.7,vx:-dir*.5,vy:0,vz:0,g:0,t:0,life:.5,size:.34*s,grow:-.4,col:i%3?COLS.white:COLS.spark})}burst3(tp.x,tp.y,tp.z,40,'spark');light3(tp,0xffffff,60,.25)}
 else if(k==='소구경'){boom3(tp.x,tp.y,tp.z,1.2*s,'소구경');burst3(tp.x,tp.y,tp.z,30,'spark')}
 else if(k==='대구경'){for(let i=0;i<40;i++){const u=i/40;part3(P3A,{x:mz.x+(tp.x-mz.x)*u,y:mz.y+(tp.y-mz.y)*u,z:mz.z+(tp.z-mz.z)*u,vx:0,vy:0,vz:0,g:0,t:0,life:.35,size:.5*s,grow:-.8,col:COLS.boom})}
  boom3(tp.x,tp.y,tp.z,2.2*s,'대구경');const b0=B3;setTimeout(()=>{if(B3===b0)boom3(tp.x+dir*.8,tp.y+.4,tp.z,1.6*s,'대구경')},140);
  for(let i=0;i<36;i++){const a=i/36*6.28;part3(P3S,{x:tp.x,y:.2,z:tp.z,vx:Math.cos(a)*6,vy:.1,vz:Math.sin(a)*3.5,g:0,t:0,life:.8,size:.5,grow:1.4,col:[[.85,.85,.9],[.4,.42,.48]],a:.45})}}
 else if(k==='화학'){const cc=new T.Color(ELEM_COL[ultElem3(c.w)]||ELEM_COL.부식),col=[[Math.min(1,cc.r+.4),Math.min(1,cc.g+.4),Math.min(1,cc.b+.4)],[cc.r*.5,cc.g*.5,cc.b*.5]];boom3(tp.x,tp.y,tp.z,2*s,'화학');light3(tp,ELEM_COL[ultElem3(c.w)]||0x8dff7a,50,.5);
  for(let i=0;i<70;i++){const a=Math.random()*6.28,r=Math.random();part3(P3S,{x:tp.x,y:tp.y,z:tp.z,vx:Math.cos(a)*r*4,vy:(Math.random()-.3)*2.5,vz:Math.sin(a)*r*2.4,g:0,t:0,life:1.6+Math.random(),size:.55,grow:1.6,col,a:.45})}
  for(let i=0;i<24;i++)part3(P3A,{x:tp.x,y:tp.y,z:tp.z,vx:(Math.random()-.5)*7,vy:(Math.random()-.5)*7,vz:(Math.random()-.5)*4,g:0,t:0,life:.5,size:.25,col})}
 else{for(let i=0;i<8;i++){const b0=B3;setTimeout(()=>{if(B3===b0)boom3(tp.x+(Math.random()-.5)*2,tp.y+(Math.random()-.4)*1.6,tp.z+(Math.random()-.5)*.8,.9*s,'미사일')},i*55)}}
 b.shake=fin?.9:.6;c.imp=c.skip?0:.11;window.FEEL3&&FEEL3.ult(tp);if(e.drown){const p=RT.mirror.position;for(let i=0;i<60;i++){const a=Math.random()*6.28;part3(P3A,{x:p.x+(Math.random()-.5),y:.2,z:p.z+.3,vx:Math.cos(a)*1.5,vy:3+Math.random()*5,vz:Math.sin(a)*1.2,g:9,t:0,life:1.2,size:.25,col:COLS.blue})}}
 for(const w of['A','B'])damage3(w);hud3()}
// 카메라와 단계별 움직임
function ultCam3(c,dt,K,std){const b=B3,tw=c.w==='A'?'B':'A',RA=b.R[c.w],RT=b.R[tw];const once=(k,t)=>{if(c.t>=t&&!c.fired[k]){c.fired[k]=1;return true}return false};
 const ap=RA.mirror.position.clone(),tp=RT.mirror.position.clone(),dir=Math.sign(tp.x-ap.x)||1,h0=c.noCut?0:ULT_CUT;
 if(c.t<h0){const hp=RA.hd.getWorldPosition(new T.Vector3());if(once('cut',0)){light3(hp,0xf2b134,20,.3);RA.eyeK=1;b.shake=.15}
  const u=ease(Math.min(1,c.t/h0)),d=(3.4-u*1)*K;if(once('ultintro',0)&&c.kind!=='대구경')SND.play('ult.charge',{vol:.7});if(c.charge&&c.t>h0*.6){const mz=muzzleOf(RA,'weapon').p;part3(P3A,{x:mz.x,y:mz.y,z:mz.z,vx:0,vy:0,vz:0,g:0,t:0,life:.15,size:.5+Math.random()*.3,grow:-1,col:COLS.boom})}
  return{pos:hp.clone().add(new T.Vector3(dir*1.3*K,.15,d)),look:hp.clone().add(new T.Vector3(dir*.3,-.2,0))}}
 if(!c.hit)return std;
 const u=c.t-h0,e=c.hit,fin=e.fin,mid=ap.clone().lerp(tp,.5);
 if(u<.5){const q=ease(u/.5);
  if(c.kind==='근접'){RA.dx*=Math.pow(.004,dt*2);RA.dz=(RA.dz||0)*Math.pow(.004,dt*2);if(Math.random()<.9)part3(P3A,{x:ap.x,y:1.2+Math.random()*1.2,z:ap.z,vx:-dir*2,vy:0,vz:0,g:0,t:0,life:.25,size:.5,grow:-.6,col:COLS.blue})}
  else if(c.kind==='소구경'||c.kind==='미사일'){const mz=muzzleOf(RA,'weapon').p;RA.recoil=.08;RA.spin=.3;if(Math.random()<.7)part3(P3A,{x:mz.x,y:mz.y,z:mz.z,vx:dir*3,vy:0,vz:0,g:0,t:0,life:.08,size:.6,col:COLS.boom})}
  else if(c.kind==='대구경'){const mz=muzzleOf(RA,'weapon').p;part3(P3A,{x:mz.x,y:mz.y,z:mz.z,vx:0,vy:0,vz:0,g:0,t:0,life:.12,size:.6+q*.6,grow:-1,col:COLS.boom})}
  else{const cc=new T.Color(ELEM_COL[ultElem3(c.w)]||ELEM_COL.부식);for(let i=0;i<2;i++){const a=Math.random()*6.28;part3(P3A,{x:ap.x+Math.cos(a)*.9,y:.3+Math.random()*2.6,z:ap.z+Math.sin(a)*.5,vx:0,vy:1.4,vz:0,g:0,t:0,life:.5,size:.3,col:[[1,1,1],[cc.r,cc.g,cc.b]]})}}
  if(c.kind==='대구경')return{pos:ap.clone().add(new T.Vector3(-dir*1.2*K,3.4,5.2*K)),look:mid.clone().setY(1.4)};
  const p0=mid.clone().add(new T.Vector3(0,2.2,9*K)),p1=mid.clone().add(new T.Vector3(-dir*1.2,1.5,6*K));return{pos:p0.lerp(p1,q),look:mid.clone().setY(1.5)}}
 if(u<.9){if(once('freeze',.5+h0)){SND.play('ult.freeze');b3cv.style.filter='grayscale(1) contrast(1.3) brightness(1.05)';b.slow=.02;b.shake=0;
   if(c.kind==='소구경'||c.kind==='대구경'||c.kind==='미사일'){const mz=muzzleOf(RA,'weapon').p,t2=partPoint(RT,0);for(let i=0;i<40;i++){const v=i/40;part3(P3A,{x:mz.x+(t2.x-mz.x)*v,y:mz.y+(t2.y-mz.y)*v,z:mz.z+(t2.z-mz.z)*v,vx:0,vy:0,vz:0,g:0,t:0,life:.6,size:.07,col:COLS.white})}}}
  const t2=partPoint(RT,0);return{pos:t2.clone().add(new T.Vector3(dir*1.8*K,.7,4.6*K)),look:t2.clone().add(new T.Vector3(-dir*.5,0,0))}}
 if(once('boom',.9+h0)){b.slow=fin?.35:1;SND.play('ult.boom');SND.play(c.kind==='근접'?'hit.pen.근접':c.kind==='화학'?'hit.chem':'shot.'+c.kind);ultBoom3(c)}
 if(once('dmg',(fin?1.2:1.05)+h0))SND.play('dmg.count');
 if(c.kind==='소구경'&&u<1.5){const mz=muzzleOf(RA,'weapon').p;RA.recoil=.07;RA.spin=.3;SND.play('shot.소구경',{vol:.8});for(let i=0;i<2;i++){const t2=partPoint(RT,Math.floor(Math.random()*4)),sp=26;const dv=t2.clone().sub(mz),L=dv.length();dv.normalize();part3(P3A,{x:mz.x,y:mz.y,z:mz.z,vx:dv.x*sp,vy:dv.y*sp,vz:dv.z*sp,g:0,t:0,life:L/sp,size:.28,col:COLS.spark})}
  if(Math.random()<.5){const t2=partPoint(RT,Math.floor(Math.random()*4));burst3(t2.x,t2.y,t2.z,4,'spark');if(Math.random()<.3)boom3(t2.x,t2.y,t2.z,.4,'소구경')}}
 if(fin){if(u>2.6)b.slow=1;const a0=c.a0??(c.a0=dir>0?.5:-.5),q=Math.min(1,(u-.9)/2.4),a=a0+dir*q*1.1,r=(6.5-q*1.6)*K;return{pos:new T.Vector3(tp.x+Math.sin(a)*r,2+q*.6,tp.z+Math.cos(a)*r),look:tp.clone().setY(1.6)}}
 return{pos:tp.clone().add(new T.Vector3(dir*2.6*K,2.2,6.4*K)),look:tp.clone().add(new T.Vector3(-dir*.6,1.5-tp.y,0))}}
// 대구경 조준(계산이 도는 1.5초): 총구에서 상대 가슴으로 붉은 조준선 + 총구 빛이 점점 커짐
function aim3(dt){const b=B3;let any=false;for(const w of['A','B']){const B=b.S[w];if(!(B.ultCharge>0)||b.cine)continue;any=true;const R=b.R[w],T2=b.R[w==='A'?'B':'A'],mz=muzzleOf(R,'weapon').p,tp=partPoint(T2,0);
  if(!b.aim){const g=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]);b.aim=new T.Line(g,new T.LineBasicMaterial({color:0xff5a4a,transparent:true,opacity:.85,depthTest:false}));b.aim.layers.set(L3);b.aim.renderOrder=9;b.scene.add(b.aim)}
  const pa=b.aim.geometry.attributes.position;pa.setXYZ(0,mz.x,mz.y,mz.z);pa.setXYZ(1,tp.x,tp.y,tp.z);pa.needsUpdate=true;b.aim.material.opacity=.4+.5*Math.abs(Math.sin(b.t*18));
  const k=1-B.ultCharge/SIM.C.ult.charge;part3(P3A,{x:mz.x,y:mz.y,z:mz.z,vx:0,vy:0,vz:0,g:0,t:0,life:.1,size:.25+k*.7,grow:-1,col:COLS.boom});if(Math.random()<k*.5)light3(mz,0xffb050,10+k*20,.1)}
 if(b.aim)b.aim.visible=any}
// 화면 글자: 컷인 띠(감독 얼굴·기술 이름·대사), 흑백 정지 때 기술 이름 도장, 폭발 뒤 피해 숫자
function ultOverlay3(g,W,H,c,scr,bigTxt){const h0=c.noCut?0:ULT_CUT,left=c.w==='A',col=left?'#7fe8ff':'#ff5a4a';
 if(c.t<h0){const t=c.t,inn=Math.min(1,t/.14),out=Math.min(1,(h0-t)/.12),k=ease(Math.min(inn,out)),bh=Math.min(150,Math.max(104,H*.24)),y=H*.36-bh/2,sk=bh*.35;
  g.globalAlpha=.35*k;g.fillStyle='#05090f';g.fillRect(0,0,W,H);g.globalAlpha=1;
  const off=(1-k)*(W+sk)*(left?-1:1);g.save();g.translate(off,0);g.beginPath();g.moveTo(-sk,y);g.lineTo(W+sk,y);g.lineTo(W,y+bh);g.lineTo(0-sk*2,y+bh);g.closePath();g.fillStyle='rgba(12,19,29,.96)';g.fill();
  g.save();g.clip();g.strokeStyle='rgba(127,232,255,.18)';g.lineWidth=1;for(let i=0;i<18;i++){const yy=y+((i*37)%bh),xx=((i*173+t*(left?1:-1)*2200)%(W+400)+W+400)%(W+400)-200;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+120+(i%4)*40,yy);g.stroke()}
  // 컷인 띄가 비어 보이지 않게: 반대편으로 흐르는 사선 줄무늬 + 큰 ULTIMATE 표식(팀 색, 은은하게)
  g.save();g.globalAlpha=k*.14;g.fillStyle=col;for(let i=0;i<9;i++){const xx=((i*W/7+t*(left?-1:1)*260)*(left?-1:1)+W)%(W+bh*2)-bh;g.beginPath();g.moveTo(xx,y+bh);g.lineTo(xx+bh*.42,y+bh);g.lineTo(xx+bh*.42+bh,y);g.lineTo(xx+bh,y);g.closePath();g.fill()}g.restore();
  g.save();g.globalAlpha=k*.1;g.fillStyle=col;g.font=`600 ${Math.round(bh*.86)}px "Orbit",sans-serif`;g.textAlign=left?'right':'left';g.fillText('ULTIMATE',left?W-18:18,y+bh*.8);g.restore();g.restore();
  g.fillStyle='#f2b134';g.fillRect(-sk,y,W+2*sk,2);g.fillRect(-sk,y+bh-2,W+2*sk,2);g.fillStyle=col;g.fillRect(left?0:W-6,y+2,6,bh-4);
  const fs=bh-30,fx=left?24:W-24-fs;if(c.who)face3(g,fx,y+15,fs,c.who);
  const tx=left?fx+fs+20:fx-20;g.textAlign=left?'left':'right';g.font='600 12px "Orbit","IBM Plex Sans KR",sans-serif';g.fillStyle=col;{const s1=(left?'궁극기 · ':'상대 궁극기 · ')+c.nm.sub,sw=g.measureText(s1).width,rm=W-fs-60;if(sw>rm)g.font=g.font.replace(/[\d.]+px/,Math.max(9,12*rm/sw)+'px');g.fillText(s1,tx,y+26)}
  let big=Math.min(54,bh*.38,W/9);const bf=()=>{g.font=`600 ${big}px "Orbit","IBM Plex Sans KR",sans-serif`};bf();const bw=g.measureText(c.nm.name).width,room=W-fs-60;if(bw>room){big*=room/bw;bf()}   /* 폰: 이름이 화면 밖으로 잘리지 않게 */g.lineWidth=5;g.strokeStyle='#05090f';g.strokeText(c.nm.name,tx,y+26+big);g.fillStyle='#f2b134';g.fillText(c.nm.name,tx,y+26+big);
  if(c.line){g.font=`600 ${W<500?13:16}px "IBM Plex Sans KR",sans-serif`;g.fillStyle='#eef6fc';const n=Math.floor(t*48);let s2='“'+c.line.slice(0,n)+(n<c.line.length?'':'”');const maxw=W-fs-90;while(g.measureText(s2).width>maxw&&s2.length>4)s2=s2.slice(0,-2)+'…';g.fillText(s2,tx,y+bh-16)}
  g.restore();g.textAlign='center';return}
 if(!c.hit)return;const u=c.t-h0,e=c.hit;
 if(u>=.5&&u<.95){const q=Math.min(1,(u-.5)/.12),sc=1.5-.5*ease(q);g.save();g.globalAlpha=Math.min(1,q*2);g.translate(W/2,H*.3);g.scale(sc,sc);g.font=`600 ${Math.min(64,W/7)}px "Orbit","IBM Plex Sans KR",sans-serif`;g.lineWidth=8;g.strokeStyle='#05090f';g.strokeText(c.nm.name,0,0);g.fillStyle='#f2b134';g.fillText(c.nm.name,0,0);g.restore();g.globalAlpha=1}
 const tn=e.fin?1.2:1.05;if(u>=tn){const RT=B3.R[c.w==='A'?'B':'A'],[x,y,ok]=scr(RT.mirror.position.clone().setY((RT.ey||0)+3.2));const q=Math.min(1,(u-tn)/.15),sc=1.6-.6*ease(q),fade=Math.min(1,(c.dur-c.t)/.25);if(!ok)return;
  g.save();g.globalAlpha=fade;g.translate(Math.max(80,Math.min(W-80,x)),Math.max(W>760?124:96,Math.min(H*.7,y-(u-tn)*14)));g.scale(sc,sc);const fs=e.fin?Math.min(72,W/7):Math.min(56,W/8);g.font=`600 ${fs}px "Orbit","IBM Plex Sans KR",sans-serif`;g.lineWidth=7;g.strokeStyle='#05090f';const s2='-'+e.dmg;g.strokeText(s2,0,0);g.fillStyle=e.fin?'#ff5a4a':'#f2b134';g.fillText(s2,0,0);
  const sub=e.drown?'침수 결정타':e.fin?'결정타':e.dodge>=10?`${e.dodge}% 피함`:'정타';g.font='600 15px "IBM Plex Sans KR",sans-serif';g.lineWidth=4;g.strokeText(sub,0,26);g.fillStyle='#eef6fc';g.fillText(sub,0,26);g.restore();g.globalAlpha=1}}
