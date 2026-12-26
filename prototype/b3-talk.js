/* 전투 중 인물 대사(3탄은 꺼짐)
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ══════ 3단계: 연출 감독 (디자인 캔버스 콘티: 라운드·교체, 등장 1.4초, 파괴 2.8초, 전멸·승리 5.5초) ══════
 경기 = 내 3대 대 상대 3대 전멸전(시험판이라 정비는 자동: 쓰러진 기체만 다음 기체로, 살아남은 기체는 파손을 안고 계속).
 연출 줄(Q)에 등장·라운드 시작·파괴·전멸을 차례로 넣고, 연출 중에는 전투 계산을 멈춤. 화면을 누르면 지금 연출을 건너뜀. 배속이면 연출도 짧아짐(전멸은 최소 2초) */
const SIDE3=w=>w==='A'?1:-1;
function nm3(w){const M=B3&&B3.M;if(!M)return w==='A'?'1호':'철벽';return w==='A'?M.my[M.ia].name:M.en[M.ib].name}
/* ── 대사 컷인: docs/BARKS.md 대본(번호 인물.상황.번호). 섞은 주머니에서 꺼내고, 한 경기에 같은 줄은 한 번, 같은 인물 6초·화면 3초 쉼 ── */
const BARKS={
 sol:{name:'솔',col:'#7fe8ff',round_start:['가자! 연습한 대로!','이번 라운드는 우리 거야.','정비 끝! 뛰어!','별 수가 다가 아니라는 거, 보여 주자.','침착하게. 기회는 온다.'],swap:['교대! 네 차례야!','이번 상대는 네가 딱이야.','쉬어. 다음은 내가 맡길게.','새 다리로 판을 흔들어 보자!'],big_pen:['들어갔다!','뚫었어! 장갑 별거 아니네!','그 각도, 완벽해!','그래, 거기야!'],weak_hit:['약점 찾았다!','옆구리가 비었지!','지금 몰아붙여!','할매가 말한 데가 바로 저기야!'],part_break:['하나 떨어졌다!','이제 제대로 못 움직이지?','무기부터 날렸어!','좋아, 계획대로야.'],robot_down:['하나 쓰러뜨렸어!','다음!','이제 숫자는 우리가 많아!','잘했어, 얘들아!'],wipe:['…졌다. 그래도 어디가 문제였는지는 알겠어.','다시 조립하고 올게.','미안해, 얘들아. 내가 고쳐 줄게.','이번 건 배웠다고 치자.'],win:['이겼다!','봤지? 우리 팀 최고야!','전광판에 우리 이름 뜬다!','다들 고생했어. 오늘은 기름칠이다!'],react_hit:['윽, 아프겠다…!','괜찮아, 버텨!','거길 노렸어?!'],react_down:['안 돼…! 조금만 쉬어.','네 몫까지 싸울게.','아직 끝난 거 아니야!']},
 ok:{name:'옥 할매',col:'#b8f0d8',round_start:['서두르지 마라. 상대부터 봐.','기계는 거짓말 안 한다. 믿어라.','한 번만 말하면 된다. 제때.'],swap:['잘 바꿨다.','상성을 봤구먼.','쉬게 하는 것도 감독 일이다.'],big_pen:['그렇지.','두꺼운 놈은 그렇게 뚫는 거다.','흠, 각이 좋았다.'],weak_hit:['옆을 잡았으면 놓지 마라.','약한 데는 숨겨도 티가 나는 법이다.','거기다. 계속.'],part_break:['다리를 잃으면 그냥 과녁이지.','무기 없는 로봇은 무섭지 않아.','하나씩 벗겨 내라.'],robot_down:['하나.','들뜨지 마라. 아직 남았다.','깔끔했다.'],wipe:['카드 봐라. 고치고 다시.','지는 날도 있다. 왜 졌는지만 알면 된다.','별 탓 하지 마라. 조합 탓이다.'],win:['…제법이구나.','오늘은 내가 국수 산다.','30년 전 생각이 나는구먼.'],react_hit:['고칠 데가 하나 늘었구먼.','정면을 돌려라.'],react_down:['괜찮다. 남은 둘로 해.','저 녀석은 내가 고쳐 놓마.']},
 maru:{name:'마루',col:'#ff5a4a',round_start:['고철끼리 모여서 뭐 하려고?','이 판 끝나면 그 고철도 내가 수거해 줄게.','별 몇 개짜리야, 그거? 안 세도 되겠다.','빨리 끝내자. 나 약속 있거든.','구경값은 내가 낼게, 고물상.'],swap:['하나 더 꺼내 줄게. 비싼 걸로.','질릴 때까지 갈아 끼워 줄게.','이건 네 고물상 통째보다 비싸.','아직 몸풀기였어.'],big_pen:['아, 뚫렸네? 원래 그렇게 얇았어?','이게 5성 관통력이야. 처음 보지?','장갑을 종이로 만들었구나.','아프지? 돈 맛이야.'],weak_hit:['뒤통수가 다 보여, 고물상.','약점 위치, 친절하게 표시해 놨더라.','거기 맞으면 아프다고 할매가 안 알려 줬어?','하하, 휘청거리는 거 봐.'],part_break:['부품 하나 떨어졌다. 주워 가. 고물상이잖아.','다리 없이도 뛰어 봐.','무기가 없네? 박치기라도 해 봐.','머리가 나갔구나. 주인 닮아서.'],robot_down:['하나 치웠다. 고철 수거 완료.','남은 것도 금방 따라갈 거야.','고칠 돈은 있어?','원래 그 정도였잖아.'],wipe:['…운이야. 이번 한 번뿐이야.','부품 탓이야. 당장 다 바꿔!','기억해 둬, 고물상. 다음엔 안 봐줘.','이건… 경기장이 이상한 거야!'],win:['별이 다야. 돈도 다고.','고물상은 고물상답게 살아.','다음엔 좀 덜 지루하게 해 봐.','전광판에 내 이름, 잘 보이지?'],react_hit:['쳇, 긁혔잖아! 그거 얼마짜린 줄 알아?!','요행이야.','감히 내 기체에?!'],react_down:['괜찮아. 하나 더 사면 돼.','그거 정비사 누구야? 잘라!','…웃지 마, 고물상.']}};
BARKS.sol.ultimate=['지금이다! 전부 쏟아부어!','이 한 방을 기다렸어!','끝내자!','고물상 실력, 보여 줄게!'];BARKS.ok.ultimate=['지금이다. 끝내라.','아껴 둔 보람이 있구먼.','이 맛에 감독 한다.'];BARKS.maru.ultimate=['이게 진짜 돈 쓴 맛이다!','엎드려, 고물상!','별 다섯 개의 차이를 보여 주지!','전광판 봐! 내 이름만 뜰 거야!'];
const BK_PRI={win:9,wipe:9,ultimate:8,robot_down:7,react_down:7,part_break:6,weak_hit:5,big_pen:4,swap:3,round_start:2,react_hit:1};
const BK_P={big_pen:.35,weak_hit:.6,part_break:.8};
const BK_BIG=new Set(['win','wipe','ultimate','robot_down','react_down']);   // "중요한 것만"일 때 나오는 상황
let BK_MODE=window.S3?'끄기':window.S2?'장면에서만':'켜기';   /* 3탄은 인물 대사 없음(윤호 2026-12-24 "캐릭터 대사도 빼라했는데 아직 있더라") */   // 장면에서만 = 싸우는 도중에는 대사 없음, 등장·파괴·승리처럼 싸움이 멈춘 장면에서만(2탄 기본, 윤호 2026-12-23 "전투중에 주인공들 대사치는거 빼줘 너무 어지럽더라")
document.getElementById('b3bark').textContent='대사 '+BK_MODE;
function bkPick(who,sit){const b=B3.bk,L=BARKS[who][sit];if(!L)return null;const key=who+'.'+sit;let bag=b.bags[key];
 if(!bag||!bag.length){const recent=b.recent[key]||[];bag=L.map((_,i)=>i).sort(()=>Math.random()-.5);bag.sort((x,y)=>recent.includes(x)-recent.includes(y));b.bags[key]=bag}   // 새로 섞을 때 직전 2줄은 맨 뒤로
 for(let k=0;k<bag.length;k++){const i=bag[k];const id=key+'.'+(i+1);if(b.used.has(id))continue;bag.splice(k,1);b.used.add(id);(b.recent[key]=(b.recent[key]||[]).concat(i)).splice(0,Math.max(0,(b.recent[key].length-2)));return{id,txt:L[i]}}
 return null}
function bark3(w,sit,force){const b=B3;if(!b||!b.bk||BK_MODE==='끄기')return false;if(BK_MODE==='중요한 것만'&&!BK_BIG.has(sit))return false;if(BK_MODE==='장면에서만'&&!b.S.over&&(!b.cine||b.cine.board==='spot'))return false;   // 포착 컷은 싸우는 도중이라 장면으로 안 침
 const bk=b.bk,now=b.t,isReact=sit.startsWith('react');if(!force&&BK_P[sit]&&Math.random()>BK_P[sit])return false;
 const who=w==='A'?(Math.random()<.15?'ok':'sol'):'maru';
 const pri=BK_PRI[sit]||0;const cur=bk.cur.find(c=>!c.react);
 if(!force&&!isReact){if(now-bk.any<3&&!(cur&&pri>cur.pri))return false;if(now-(bk.last[who]||-9)<6)return false}
 const line=bkPick(who,sit);if(!line)return false;
 const dur=Math.max(.8,1.5/(b.speed>1?b.speed:1));
 if(isReact){bk.cur=bk.cur.filter(c=>!c.react);bk.cur.push({w,who,txt:line.txt,id:line.id,t:-.4,dur,react:true,pri})}
 else{bk.cur=[{w,who,txt:line.txt,id:line.id,t:0,dur,pri}];bk.any=now}
 bk.last[who]=now;bk.log.push(line.id);
 // 당한 쪽 반응: 큰 관통·약점·부위 파괴는 30%, 기체를 잃으면 항상
 if(sit==='big_pen'||sit==='weak_hit'||sit==='part_break'){if(Math.random()<.3)bark3(w==='A'?'B':'A','react_hit',true)}
 return true}
function barkTick3(dt){const bk=B3.bk;bk.cur=bk.cur.filter(c=>(c.t+=dt)<c.dur)}
function face3(g,x,y,s,who){const u=s/16;const R=(a,b2,c,d,col)=>{g.fillStyle=col;g.fillRect(x+a*u,y+b2*u,c*u,d*u)};g.fillStyle='#0a141f';g.fillRect(x,y,s,s);
 if(who==='sol'){R(4,5,8,8,'#e8b892');R(3,2,10,4,'#2c4a63');R(3,4,10,2,'#7fe8ff');R(4,4,3,2,'#bff6ff');R(9,4,3,2,'#bff6ff');R(5,8,2,1,'#1b222b');R(9,8,2,1,'#1b222b');R(6,11,4,1,'#9a5a4a');R(2,6,1,5,'#2c4a63');R(13,6,1,5,'#2c4a63');R(12,10,3,1,'#7fe8ff');R(3,13,10,3,'#1c3448');R(7,13,2,3,'#7fe8ff')}
 else if(who==='ok'){R(4,5,8,8,'#d9a882');R(3,2,10,4,'#c9ccd2');R(2,4,2,5,'#c9ccd2');R(12,4,2,5,'#c9ccd2');R(5,8,2,1,'#1b222b');R(9,8,2,1,'#1b222b');R(5,7,2,.5,'#7a6a5a');R(9,7,2,.5,'#7a6a5a');R(6,11,4,1,'#8a4a3a');R(3,13,10,3,'#3a5a4a');R(6,13,4,1,'#b8f0d8')}
 else{R(4,5,8,8,'#e6bc98');R(3,2,10,3,'#1a1420');R(3,2,4,7,'#1a1420');R(8,4,4,1,'#1a1420');R(5,8,2,1,'#1b222b');R(9,8,2,1,'#1b222b');R(9,9,3,.6,'#d0303a');R(6,11,4,1,'#7a3a3a');R(3,13,10,3,'#3a1a22');R(7,13,2,3,'#ff5a4a')}
 g.strokeStyle=BARKS[who].col;g.lineWidth=1.5;g.strokeRect(x+.5,y+.5,s-1,s-1)}
const b3dEl=document.getElementById('b3d');
function drawBarks3(g,W,H){const bk=B3.bk;if(!bk)return;for(const c of bk.cur){if(c.t<0)continue;const a=Math.min(1,c.t/.12,(c.dur-c.t)/.15);if(a<=0)continue;g.globalAlpha=a;
 const left=c.w==='A',small=!!c.react,sl=b3dEl.classList.contains('slice'),sw=W>=1100,bw=Math.min(W-20,small?400:sl&&sw?(left?W/2-108-196:W/2-108-284):600),bh=small?44:Math.min(70,Math.max(56,H*.11)),y=sl?(sw?12:window.S3&&W>H&&H<500?56:112)+(small?(sw?50:66):0):small?12+Math.min(70,Math.max(56,H*.11))+6:12,bx0=small?(left?10:W-10-bw):sl&&sw?(left?W/2-108-bw:W/2+108):(W-bw)/2,fs=bh-12,col=BARKS[c.who].col;
 g.fillStyle='rgba(8,14,22,.92)';g.fillRect(bx0,y,bw,bh);g.fillStyle=col;g.fillRect(bx0,y,bw,2);g.strokeStyle='#2c4a63';g.lineWidth=1;g.strokeRect(bx0+.5,y+.5,bw-1,bh-1);
 face3(g,left?bx0+6:bx0+bw-6-fs,y+6,fs,c.who);const tx=left?bx0+fs+16:bx0+14;g.textAlign='left';
 g.font=(small?'10':'12')+'px "IBM Plex Sans KR",sans-serif';g.fillStyle=col;g.fillText(BARKS[c.who].name+(left?' · 우리 정비감독':' · 상대 정비감독'),tx,y+(small?15:20));
 const n=Math.floor(Math.max(0,c.t)*40);g.font='600 '+(small?12:(W<500?14:16))+'px "IBM Plex Sans KR",sans-serif';g.fillStyle='#eef6fc';
 const maxw=bw-fs-30;let s=c.txt.slice(0,n),fz=small?12:(W<500?14:16);while(g.measureText(c.txt).width>maxw&&fz>10){fz--;g.font='600 '+fz+'px "IBM Plex Sans KR",sans-serif'}g.fillText(s,tx,y+bh-(small?11:16))}g.globalAlpha=1;g.textAlign='center'}
