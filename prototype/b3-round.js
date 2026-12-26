/* 라운드 진행: 진 이유 모으기, 다음 기체, 연출 줄 세우기
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
// 진 이유: 라운드마다 모아 두고 끝에 겹치지 않게 최대 3개(같은 원인은 더 큰 쪽만)
function rsOf3(S,ia){const w0=S.winner;S.winner='B';const r=SIM.reasons(S,'A');S.winner=w0;return r.filter(x=>x.bad).map(x=>({...x,ia}))}   // ia = 그 라운드에 싸운 내 기체 번호(카드가 엉뚱한 기체를 가리키지 않게)
function allRs3(b){const all=[...(b.M.rs||[]),...(b.S?rsOf3(b.S,b.M.lastA):[])].sort((x,y)=>y.s-x.s),seen=new Set(),out=[];for(const x of all){const k=x.slot+'|'+x.title.replace(/[\d.%]+/g,'');if(seen.has(k))continue;seen.add(k);out.push(x);}if(window.AIM)return out;if((b.M.miss||0)>2)out.push({s:.4,bad:true,slot:'order',title:`상대 예고를 ${b.M.miss}번 놓쳤어요`});if(b.M.ultRdy&&!b.M.ultUse)out.push({s:.45,bad:true,slot:'ult',title:'궁극기를 한 번도 안 눌렀어요'});return out}   // 궁극기 카드는 버튼이 실제로 빛난 적이 있을 때만
// 판 기록: 라운드마다 새로 시작하는 전투 통계를 경기 전체로 더함(결과 화면용)
function rec3(b){const a=b.M.rec||{dealt:0,taken:0,cnt:0,weak:0},s=b.S;if(!s)return a;return{dealt:a.dealt+s.A.st.dealt,taken:a.taken+s.A.st.takenAll,cnt:a.cnt+(s.A.st.counters||0),weak:a.weak+Object.values(s.B.st.weak).reduce((x,y)=>x+y,0),fore:b.M.foreN||0}}
const mus3=r=>LASTPRE&&LASTPRE.music&&LASTPRE.music[r]||r;   // 체험판은 판마다 다른 음악
const last3=(L,r)=>L.every(x=>x===r||x.dead);   // 그 편의 마지막 기체인지(상대는 마지막 기체일 때만 자폭 돌진)
function take3(b,w,sp){const p=b.pre3&&b.pre3[w];if(p){delete b.pre3[w];if(p.sp===sp)return p.R;dropRobot3(p.R)}return addRobot3({...sp,team:w})}
function startRound3(){const b=B3,M=b.M;if(b.S&&M.round){(M.rs=M.rs||[]).push(...rsOf3(b.S,M.lastA));M.rec=rec3(b);if(LASTPRE&&LASTPRE.onRound)LASTPRE.onRound(b.S,M.lastA)}if(!M.round&&window.S2&&window.CHEM3&&!b.reel)M.ia=CHEM3.first(M);M.round++;const a=M.my[M.ia],e=M.en[M.ib];
 if(M.tac&&a.build){const T=M.tac;if(T.ammo)for(const w of a.build.weapons||[]){const k=(SIM.C.weapons[w.key]||{}).kind;if(k==='근접'||k==='화학')continue;w.ammo=T.ammo==='HE'?'고폭탄':'철갑탄'}if(T.dist)a.build.prefMul=T.dist}
 const S=SIM.create(a.build,e.build,LASTPRE&&LASTPRE.seed,{map:b.mapKey,ult:!window.AIM,aim:!!window.AIM&&!b.reel,aimKit:LASTPRE&&LASTPRE.aimKit||undefined,quick:b3dEl.classList.contains('slice'),last:window.S2?{A:last3(M.my,a),B:last3(M.en,e)}:undefined,support:window.SUP3?{A:SUP3.pick(M.my),B:SUP3.pick(M.en)}:undefined,...(LASTPRE&&LASTPRE.simOpt)});applyHp(S.A,a.hp);applyHp(S.B,e.hp);if(e.melt){Object.assign(S.B.armor,e.melt.armor);S.B.corr=e.melt.corr}if(LASTPRE&&LASTPRE.onSim&&!b.reel)LASTPRE.onSim(S,b.map);/* 고른 전투 시간대 넣기(tod-pick.js) */b.S=S;
 for(const c of S.covers)if(M.coverHp[c.id]!=null)c.hp=M.coverHp[c.id];   // 부서진 엄폐물은 경기 끝까지 그대로
 b.evIdx=0;b.acc=0;b.FX=[];STK=[];b.stop=0;b.hc=null;b.slow=1;
 for(const g of b.covers||[]){b.scene.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose())}b.covers=b.map?[]:S.covers.map(c=>{const g=makeCover3(c);b.scene.add(g);updCover3(g);return g});if(b.map)mapCovers3();
 const newA=M.lastA!==M.ia||!!b.reA,newB=M.lastB!==M.ib;b.reA=false;M.lastA=M.ia;M.lastB=M.ib;
 if(newA){clearChunks3();dropRobot3(b.R.A);b.R.A=take3(b,'A',a.spec)}if(newB){if(!newA)clearChunks3();dropRobot3(b.R.B);b.R.B=take3(b,'B',e.spec)}
 for(const w of['A','B']){const R=b.R[w];S[w].rad=footRad3(R);S[w].wr=footRad3(R,true);R.dead3=false;R.mirror.visible=R.shadow.visible=true;R.pose=null;R.dx=0;R.dz=0;R.dropY=0;R.eyeK=1;R.kb.set(0,0,0)}
 if(LASTPRE&&LASTPRE.onStart&&!b.reel)LASTPRE.onStart(S,b);   // 시험장: 시작 거리·자리(lab.js)
 if(M.round===1)once3(b.scene);   // 라운드마다 다시 훑으면 도중에 생긴 효과 재질의 셰이더가 바뀌어 새로 만들게 됨
 const Q=[];if(newA){b.R.A.mirror.visible=b.R.A.shadow.visible=false;Q.push({k:'entry',w:'A',sit:M.round===1?'round_start':'swap'})}
 if(newB&&window.SPOT3&&SPOT3.plan(b,S,Q)){}else if(newB){b.R.B.mirror.visible=b.R.B.shadow.visible=false;Q.push({k:'entry',w:'B',sit:M.round===1?'round_start':'swap'})}
 Q.push({k:'round'});b.Q=Q;b.cine=null;if(!b.hold){if(!b.reel){warm3(b);keep3(b.ren)}nextCine3()}   // hold: 첫 출격은 재질이 다 준비된 뒤에 등장 장면을 시작
 document.getElementById('b3title').textContent=`${M.round}라운드 · ${a.name} 대 ${e.name}`;ord3();b.ultRdy=false;b.ultWant=false;
 if(!b.heat)SND.music(M.my.filter(r=>!r.dead).length===1&&M.en.filter(r=>!r.dead).length===1?mus3('final'):mus3('battle'))}
const CDUR={pit:0,round:1.5,entry:1.6,kill:2.8,final:5.5,next:0,end:0,ult:0};
function nextCine3(){const b=B3;const c=b.Q.shift()||null;b.cine=c;b.hudT=0;if(!c)return;c.t=0;c.at=performance.now();c.dur=c.len?c.len:c.k==='ult'?ultDur3(c):c.k==='final'&&!c.won?3.6:CDUR[c.k];c.fired={};
 if(c.k==='entry'){const R=b.R[c.w];R.mirror.visible=R.shadow.visible=true;R.eyeK=0}
 if(c.k==='next'){b.cine=null;nextRound3()}else if(c.k==='pit'){b.cine=null;pit3()}else if(c.k==='end'){b.cine=null;b.result={won:c.won,t:0,panel:!!(LASTPRE&&LASTPRE.onEnd)};if(b.result.panel)setTimeout(()=>{if(B3!==b)return;if(LASTPRE.onRound)LASTPRE.onRound(b.S,b.M.lastA);LASTPRE.onEnd({won:c.won,reasons:allRs3(b),my:b.M.my,en:b.M.en,rec:rec3(b),round:b.M.round,last:b.M.ia,boom:!c.won&&b.S.boomWin==='B'})},1100);document.getElementById('b3d').dataset.result=c.won?'win':'lose';SND.stopLoops();if(c.won)SND.play('end');SND.music(mus3(c.won?'win':'lose'))}}
function endCine3(c){const b=B3;if(c.k==='entry'){const R=b.R[c.w];R.dx=0;R.dropY=0;R.rolling=false;R.eyeK=1;if(b.beam)b.beam.visible=false}
 if(c.k==='ult')ultEnd3(c);
 if(c.k==='kill'||c.k==='final'){if(!c.fired.big)bigBoom3(b.R[c.w],c.kind,c.k==='final');b.slow=1;b.R[c.w==='A'?'B':'A'].pose=null}}
function rate3(c){if(c.skip)return 10;if(c.k==='ult')return 1;   // 궁극기 중에는 배속 없이 ×1(config 배속.궁극기_중)
 const r=B3.speed>1?B3.speed:1;return c.k==='final'?Math.min(r,c.dur/2):r}
