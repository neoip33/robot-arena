/* 전투 화면 글자판: 내구도 판, 라운드 표시, 떠 있는 글자·이름판·지도 출처
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
const _p=new T.Vector3();
/* 글자·검은 띠를 그리는 판의 크기와 배율. 배율은 기억에 기대지 않고 매 장 실제 판 크기에서 다시 구함: 큰 화면(글자판 1.5배)에서 그래픽카드가 한 번 끊겼다 돌아오면 배율이 1로 풀려 왼쪽 위 67%에만 그려지고, 아래 검은 띠가 화면을 가로지름 */
function fitOv3(){const w=b3cv.clientWidth,h=b3cv.clientHeight,d=Math.min(devicePixelRatio*UZ(),3),W=Math.round(w*d),H=Math.round(h*d);if(b3ov.width!==W||b3ov.height!==H){b3ov.width=W;b3ov.height=H}b3g.setTransform(W/Math.max(1,w),0,0,H/Math.max(1,h),0,0)}
let crE=null;function credit3(t){if(!crE){crE=document.createElement('div');crE.id='b3credit';document.getElementById('b3d').appendChild(crE)}if(crE.textContent!==t)crE.textContent=t}   // 3탄 지도 출처: 내구도 판 아래 맨 밑줄(판 결과 창 위에도 보임, slice3.css)
function overlay3(dt){fitOv3();const W=b3cv.clientWidth,H=b3cv.clientHeight,g=b3g,b=B3;g.clearRect(0,0,W,H);
 const scr=p=>{_p.copy(p).project(b.cam);return[(_p.x+1)/2*W,(1-_p.y)/2*H,_p.z<1]};
 g.textAlign='center';b.FL=b.FL.filter(f=>(f.t+=dt)<=.9);
 // 글자 상자를 화면 좌표로 놓고, 먼저 뜬 글자와 겹치면 위로 한 줄씩 올림(머리 위 고장 표시 자리도 피함). 화면 밖으로 나가면 안쪽으로
 const boxes=[];for(const w of['A','B']){const B=b.S[w],R=b.R[w];if(B&&R&&!B.dead&&!R.dead3&&!b.cine&&!b.result&&(B.t.head>0||B.ultCharge>0||B.reloadT>0)){const[x,y]=scr(R.mirror.position.clone().setY((R.ey||0)+.4+3.3*(R.hk||1)));boxes.push({x0:x-50,x1:x+50,y0:y-34,y1:y+26})}}
 window.CUT3&&CUT3.plates(g,b,scr,boxes);window.CHEMST&&CHEMST.boxes(b,scr,W,boxes);
 b.FL.FLlay=[];for(const f of b.FL.slice().sort((p,q)=>q.t-p.t)){if(f.sm){const r=b.R[f.w],m=r.mirror.position;f.p.set(m.x,(r.ey||0)+3.3,m.z)}const[x,y,ok]=scr(f.p);if(!ok)continue;
  g.font=(f.big?'600 18px':'600 13px')+' "Orbit","IBM Plex Sans KR",sans-serif';const tw=g.measureText(f.txt).width,h=f.big?22:16;
  let cx=Math.max(tw/2+6,Math.min(W-tw/2-6,x)),yy=y-(f.sm?0:f.t*30);
  for(let k=0;k<12;k++){const hit=boxes.find(o=>cx+tw/2+4>o.x0&&cx-tw/2-4<o.x1&&yy+4>o.y0&&yy-h<o.y1);if(!hit)break;yy=hit.y0-5}
  if(yy<h+4){yy=h+4;for(let k=0;k<12;k++){const hit=boxes.find(o=>cx+tw/2+4>o.x0&&cx-tw/2-4<o.x1&&yy+4>o.y0&&yy-h<o.y1);if(!hit)break;yy=hit.y1+h+1}}   /* 위가 막히면 아래로 */
  if(boxes.some(o=>cx+tw/2+4>o.x0&&cx-tw/2-4<o.x1&&yy+4>o.y0&&yy-h<o.y1))continue;   /* 그래도 자리가 없으면 이번 화면에선 안 그림(겹쳐 읽히지 않는 것보다 나음) */
  boxes.push({x0:cx-tw/2-4,x1:cx+tw/2+4,y0:yy-h,y1:yy+4});b.FL.FLlay.push({f,x:cx,y:yy,tw,h});
  g.globalAlpha=1-Math.max(0,f.t-.5)/.4;g.lineWidth=4;g.strokeStyle='#05090f';g.strokeText(f.txt,cx,yy);g.fillStyle=f.col;g.fillText(f.txt,cx,yy);g.globalAlpha=1}
 window.__floatBoxes=b.FL.FLlay.map(o=>({txt:o.f.txt,x0:o.x-o.tw/2,x1:o.x+o.tw/2,y0:o.y-o.h,y1:o.y}));
 drawHitcamFrame(g);
 window.CHEMST&&CHEMST.draw(g,b,scr,W);
 // 머리 위 짧은 표시: 재장전 막대·머리 고장
 for(const w of['A','B']){const B=b.S[w],R=b.R[w];if(B.dead||R.dead3||b.cine||b.result)continue;const[x,y]=scr(R.mirror.position.clone().setY((R.ey||0)+.4+3.3*(R.hk||1)));
  if(B.reloadT>0){g.fillStyle='#05090f';g.fillRect(x-22,y,44,5);g.fillStyle='#ff9a1f';g.fillRect(x-22,y,44*(1-B.reloadT/B.w.reload),5)}
  if(B.t.head>0&&!window.CHEMST){g.font='13px sans-serif';g.lineWidth=3;g.strokeStyle='#05090f';g.strokeText('⚡ 관제 모듈 고장',x,y+20);g.fillStyle='#ffd21f';g.fillText('⚡ 관제 모듈 고장',x,y+20)}
  if(B.ultCharge>0){g.font='600 15px "Orbit","IBM Plex Sans KR",sans-serif';g.lineWidth=4;g.strokeStyle='#05090f';const s2='조준 '+B.ultCharge.toFixed(1);g.strokeText(s2,x,y-22);g.fillStyle='#f2b134';g.fillText(s2,x,y-22)}}
 const bigTxt=(s,col,sub,yy=H/2)=>{g.font='600 '+Math.min(44,W/12)+'px "Orbit","IBM Plex Sans KR",sans-serif';g.lineWidth=6;g.strokeStyle='#05090f';g.strokeText(s,W/2,yy);g.fillStyle=col;g.fillText(s,W/2,yy);
  if(sub){g.font='15px "IBM Plex Sans KR",sans-serif';g.lineWidth=4;g.strokeText(sub,W/2,yy+28);g.fillStyle='#eef6fc';g.fillText(sub,W/2,yy+28)}};
 const bars=a=>{g.fillStyle='#05090f';const h=Math.min(1,a)*Math.min(46,H*.09);g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)};
 const c=b.cine;
 if(c&&c.k!=='round'||c&&c.k==='round')bars(c.k==='round'?Math.min(1,(c.dur-c.t)/.3):Math.min(c.t/.25,c.k==='entry'||c.k==='ult'?(c.dur-c.t)/.25:1));
 if(c&&c.k==='ult')ultOverlay3(g,W,H,c,scr,bigTxt);
 if(c&&c.k==='entry'&&c.t>.8&&!window.ENTRY3)plate3(g,W,H,c.w,c.t-.8);
 if(c&&c.k==='round'&&!window.CUT3){const M=b.M,p=c.t/c.dur;g.globalAlpha=Math.min(1,c.t*6,(c.dur-c.t)*5);
  if(c.t<.7){bigTxt(M.round+'라운드','#eef6fc',`${M.my[M.ia].name}  VS  ${M.en[M.ib].name}`)}else bigTxt('전투 개시','#f2b134');g.globalAlpha=1}
 if(!window.CUT3&&c&&(c.k==='kill'||c.k==='final')){const t2=c.k==='final'?3.5:2.2;if(c.t>t2){g.globalAlpha=Math.min(1,(c.t-t2)*5);
  if(c.k==='kill')bigTxt(c.both?'동시 파괴':'파괴',c.w==='A'?'#ff5a4a':'#f2b134',nm3(c.w)+(c.w==='A'?' 쓰러짐 · 다음 기체 출격':' 격파'),H*.8);
  else bigTxt(c.won?'전멸 · 승리':'전멸 · 패배',c.won?'#f2b134':'#ff5a4a',c.won?'상대 3대를 모두 부쉈어요':'내 3대가 모두 쓰러졌어요',H*.8);g.globalAlpha=1}}
 if(b.whiteT>0){g.fillStyle=`rgba(255,255,255,${Math.min(.85,b.whiteT*2.2)})`;g.fillRect(0,0,W,H);b.whiteT-=dt}
 if(c&&c.k!=='round'){g.textAlign='right';g.font='12px "IBM Plex Sans KR",sans-serif';g.fillStyle='rgba(216,230,242,.6)';g.fillText('화면을 누르면 건너뛰기',W-10,H-8);g.textAlign='center'}
 drawBarks3(g,W,H);
 const crT=(b.map&&!b.map.virtual&&b.map.layout&&(b.map.layout.license||(b.map.layout.backdrop&&b.map.layout.backdrop.credit))&&(b.result||!c))?b.map.credit3?b.map.credit3:b.map.layout.license?'건물·도로: © OpenStreetMap contributors (ODbL) · 지형: Copernicus DEM GLO-30 (ESA·EU)':'먼 배경 지형: Copernicus DEM GLO-30 (ESA·EU)':'';if(window.S3)credit3(crT);
 else if(crT){g.textAlign='left';g.font='11px "IBM Plex Sans KR",sans-serif';g.fillStyle='rgba(216,230,242,.45)';g.fillText(crT,8,H-8);g.textAlign='center'}   // 실제 지도 전장은 오픈스트리트맵 표기 필수(ODbL)
 if(b.result&&!b.result.panel){const r=b.result,M=b.M;g.globalAlpha=Math.min(1,r.t*3);g.fillStyle='rgba(8,14,22,.78)';g.fillRect(0,0,W,H);bigTxt(r.won?'승리':'패배',r.won?'#f2b134':'#ff5a4a','위의 "다시"로 한 번 더');
  g.font='13px "IBM Plex Sans KR",sans-serif';g.fillStyle='#9fb6c8';M.log.slice(-6).forEach((l,i)=>g.fillText(l,W/2,H/2+56+i*18));
  g.fillStyle='#eef6fc';g.fillText(`내 팀 ${M.my.map(x=>x.dead?'✕':'●').join(' ')}   상대 ${M.en.map(x=>x.dead?'✕':'●').join(' ')}`,W/2,H/2-48);g.globalAlpha=1}
 if(b.toast&&b.toast.small){const T2=b.toast;T2.t+=dt;if(T2.t>2)b.toast=null;else{g.globalAlpha=Math.min(1,(2-T2.t)*3)*.8;g.font='11px "IBM Plex Sans KR",sans-serif';g.textAlign='right';g.fillStyle='#9fb6c8';g.fillText(T2.s,W-10,H-26);g.textAlign='center';g.globalAlpha=1}}
 else if(b.toast){const T2=b.toast;T2.t+=dt;if(T2.t>3.5)b.toast=null;else{g.globalAlpha=Math.min(1,(3.5-T2.t)*2);g.font='13px "IBM Plex Sans KR",sans-serif';const tw=g.measureText(T2.s).width+24;g.fillStyle='rgba(12,19,29,.94)';g.fillRect((W-tw)/2,H-64,tw,28);g.strokeStyle='#f2b134';g.strokeRect((W-tw)/2+.5,H-63.5,tw-1,27);g.fillStyle='#f2b134';g.fillText(T2.s,W/2,H-45);g.globalAlpha=1}}}
function hud3(){const b=B3;ultBtn3();document.getElementById('b3d').classList.toggle('cinema',!!(b.cine&&b.cine.k!=='round'));document.getElementById('b3tell').style.visibility=b.cine?'hidden':'';if(ultHold3())return;if(document.getElementById('b3d').classList.contains('slice')){hudS3(b);return}for(const w of['A','B']){const B=b.S[w],el=document.getElementById('b3hud'+w);
 el.innerHTML=`<h3>${w==='A'?'내 '+nm3('A'):'상대 · '+nm3('B')} <small>${b.M?(w==='A'?b.M.my:b.M.en).map(x=>x.dead?'✕':'●').join('')+' · ':''}${B.guns.map(g=>PARTN.plain(g.w.name)).join(' + ')}${B.reloadT>0?' · 재장전':''}${B.t.head>0?' · 관제 모듈 고장':''}${B.hp.legs<=0?' · '+(B.b.legs==='이족'?'하체 파괴(이동 불가)':'하체 파괴(절룩임)'):''}${B.guns.every(g=>B.hp[g.part]<=0)?' · 무기 파괴':''}${B.backBlast?' · 후폭풍':''}${B.chip?' · '+({무기:'무기 노림',하체:'하체 봉쇄',카이팅:'카이팅',돌격:'돌격'}[B.chip]||''):''}</small></h3>`+partRow('바디',B.hp.body,B.max.body,B.armor.body)+partRow('하체',B.hp.legs,B.max.legs,B.armor.legs)+partRow('무기',B.hp.weapon,B.max.weapon,B.armor.weapon)+B.guns.slice(1).map(g=>partRow(SIM.PART_KO[g.part],B.hp[g.part],B.max[g.part],B.armor[g.part])).join('')+partRow('관제',B.hp.head,B.max.head,B.armor.head)}
 document.getElementById('b3fps').textContent=b.fps.txt}
// 체험판 전투 HUD(디자인 시안 slice-ui 1-battle): 위 가운데 라운드·남은 기체, 양옆 아래 작은 기체 카드, 막대 4개(바디·하체·무기·머리)
function hudS3(b){const M=b.M,rd=document.getElementById('b3rnd');
 if(rd&&M){const dm=(arr,c)=>arr.map(x=>`<i class="${c}${x.dead?' x':''}"></i>`).join('');rd.innerHTML=`<span class="dm">${dm(M.my,'a')}</span><b><small>ROUND</small>${M.round||1}</b><span class="dm">${dm(M.en,'e')}</span>`}
 for(const w of['A','B']){const B=b.S[w],el=document.getElementById('b3hud'+w);const bar=(k,hp,mx)=>{const r=mx?Math.max(0,hp)/mx:0;return `<div class="sb"><span>${k}</span><i><b style="width:${(r*100).toFixed(0)}%;background:${r>.6?'#5fd39a':r>.3?'#f2b134':'#ff5a4a'}"></b></i></div>`};
  const st=[B.hp.head<=0?'관제 모듈 파괴':B.t.head>0?'관제 모듈 고장':'',B.reloadT>0?'재장전':'',B.hp.legs<=0?'하체 파괴':'',B.guns.every(g=>B.hp[g.part]<=0)?'무기 파괴':''].filter(Boolean).join(' · ');
  const wp=B.guns.reduce((s,g)=>s+Math.max(0,B.hp[g.part]),0),wm=B.guns.reduce((s,g)=>s+B.max[g.part],0);
  if(window.S3){hudMini3(b,w,B,el,bar,wp,wm);continue}
  el.innerHTML=`<h3><b>${w==='A'?nm3('A'):nm3('B')}</b><small>${window.S3?gunShort3(B.guns):B.guns.map(g=>PARTN.plain(g.w.name)).join(' + ')}${B.chip?' · '+({무기:'무기 우선',하체:'하체 우선',카이팅:'거리 유지',돌격:'근접 돌격'}[B.chip]||''):''}</small></h3>${st?`<p class="st">${st}</p>`:''}`+bar('바디',B.hp.body,B.max.body)+bar('하체',B.hp.legs,B.max.legs)+bar('무기',wp,wm)+bar('관제',B.hp.head,B.max.head)}}
// 3탄·시험장 정보판(윤호 2026-12-25 "너무 방해된다 크기 줄여줘"): 이름과 얇은 막대 네 줄만. 부서지거나 고장 난 부위는 줄 이름 색으로 알림. 기체나 마우스가 판 뒤로 오면 비치게(.see)
const _hq=new T.Vector3();function hudMini3(b,w,B,el,bar,wp,wm){const ko=(k,off,bad)=>`<em class="${off?'x':bad?'m':''}">${k}</em>`,off=B.guns.every(g=>B.hp[g.part]<=0);
 el.innerHTML=`<h3><b>${w==='A'?nm3('A'):nm3('B')}</b>${B.reloadT>0&&!off?'<small>재장전</small>':''}</h3>`+bar(ko('바디',B.hp.body<=0),B.hp.body,B.max.body)+bar(ko('하체',B.hp.legs<=0),B.hp.legs,B.max.legs)+bar(ko('무기',off),wp,wm)+bar(ko('관제',B.hp.head<=0,B.t.head>0),B.hp.head,B.max.head);
 const r=el.getBoundingClientRect(),o=b.ren.domElement.getBoundingClientRect(),hit=(x,y,mx,my)=>x>r.left-mx&&x<r.right+mx&&y>r.top-my&&y<r.bottom+my;
 el.classList.toggle('see',!b.cine&&(hit(HUDM.x,HUDM.y,40,40)||['A','B'].some(k=>{if(!b.R[k])return false;_hq.copy(partPoint(b.R[k],0)).project(b.cam);return _hq.z<1&&hit(o.left+(_hq.x+1)/2*o.width,o.top+(1-_hq.y)/2*o.height,70,60)})))}
const HUDM={x:-999,y:-999};addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){HUDM.x=e.clientX;HUDM.y=e.clientY}},{passive:true});
window.__bake=bakeSet3;
window.__b3={open:open3D,close:close3D,get B(){return B3},get Q(){return QUAL3},setBark(m){BK_MODE=m}};
function plate3(g,W,H,w,t){const M=B3.M,r=w==='A'?M.my[M.ia]:M.en[M.ib],R=B3.R[w],p=ease(t/.2),left=w==='A',pw=Math.min(280,W-28),y=H*.64,x=left?14-(1-p)*12:W-pw-14+(1-p)*12;g.globalAlpha=p;   /* 화면 밖에서 밀려 들어오지 않고 제자리에서 나타남(잘림 방지) */
 let st='?';try{st=SIM.starsOf(r.build)}catch(e){}
 g.fillStyle='rgba(12,19,29,.92)';g.fillRect(x,y,pw,48);g.strokeStyle='#2c4a63';g.lineWidth=1;g.strokeRect(x+.5,y+.5,pw-1,47);g.fillStyle=left?'#7fe8ff':'#ff5a4a';g.fillRect(left?x:x+pw-3,y,3,48);g.textAlign=left?'left':'right';const tx=left?x+12:x+pw-12;
 g.font='600 19px "Orbit","IBM Plex Sans KR",sans-serif';g.fillStyle='#eef6fc';g.fillText(r.name,tx,y+22);g.font='12px "IBM Plex Sans KR",sans-serif';g.fillStyle='#f2b134';g.fillText(`${'★'.repeat(Math.min(5,Math.round(st/3)||0))}  ${st}성 · ${legsKo3(R.spec)}·${R.spec.body}`,tx,y+40);g.textAlign='center';g.globalAlpha=1;window.__plateBox={x0:x,x1:x+pw,y0:y,y1:y+48}}
