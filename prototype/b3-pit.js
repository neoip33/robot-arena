/* 정비 화면(라운드 사이). 3탄의 노획 화면은 loot.js
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 정비(라운드 사이): 교체나 수리 중 하나를 직접 고름(기획 확정). 수리는 부위 1곳, 잃은 내구도의 40%(완전히 부서진 부위는 20%).
 15초 안에 안 고르면 그대로 계속(쓰러졌으면 다음 기체). 상대는 AI가 같은 규칙으로 고름 ── */
const PIT_T=15,PIT_PARTS=[['body','바디'],['legs','하체'],['weapon','무기'],['weapon2','무기 2'],['weapon3','무기 3'],['weapon4','무기 4'],['head','관제 모듈'],['shield','방패'],['ring','포탑 링'],['armR','오른팔'],['armL','왼팔']],pitCan3=(mx,hp,k)=>mx[k]>0&&!(/^arm/.test(k)&&(hp[k]??mx[k])<=0);   // 떨어진 팔은 그 팔의 무기·방패를 고치면 같이 이어 붙음(battle-sim.js armReady)
function maxOf3(r){return SIM.makeBot(r.build,0,1).max}
function repair3(r,k){const mx=maxOf3(r);if(!r.hp)r.hp={...mx};const cur=r.hp[k]??mx[k],lost=mx[k]-cur;if(!(lost>0))return 0;const add=lost*(cur<=0?SIM.C.repair.broken:SIM.C.repair.ratio);r.hp[k]=cur+add;return add}
// 받침에 맞는 조사: jo3('순찰 2','이가') → '순찰 2가', jo3('종지기 포병','으로로') → '종지기 포병으로'
window.JO3=jo3;function jo3(s,p){const c=s.charCodeAt(s.length-1),j=c>=0xac00&&c<=0xd7a3?(c-0xac00)%28:({0:21,1:8,3:16,6:1,7:8,8:8,l:8,L:8,r:8,R:8,m:16,M:16,n:4,N:4})[s.slice(-1)]||0;return s+(p==='이가'?(j?'이':'가'):j&&j!==8?'으로':'로')}
const legsKo3=s=>s.legsKo||s.legs;   // 화면 글자용 하체 이름(spec.legs는 그리기용이라 4족이 '이족'으로 들어옴)
const PIT_SEEN='robotArena.pitSeen',pitGain3=(mx,hp,k)=>{const c=hp[k]??mx[k];return 100*(mx[k]-c)*(c<=0?SIM.C.repair.broken:SIM.C.repair.ratio)/mx[k]};   // 수리로 오르는 %p
// 정비 추천 하나(2탄): 쓰러졌거나 바디가 35% 아래면 가장 성한 기체로 교체, 아니면 가장 값진 수리(바디 먼저), 고칠 곳이 5%p도 안 되면 그대로
function pitBest3(cur,dead,swaps){const left=r=>{const mx=maxOf3(r),hp=r.hp||mx,p=k=>Math.max(0,hp[k]??mx[k])/mx[k],g=['weapon','weapon2'].filter(k=>mx[k]>0);return{body:p('body'),all:p('body')*.5+p('legs')*.2+g.reduce((s,k)=>s+p(k),0)/(g.length||1)*.3}};
 const me=left(cur),top=swaps.map(([r,i])=>({r,i,v:left(r)})).sort((a,b)=>b.v.all-a.v.all)[0],pct=v=>Math.round(v*100);
 if(top&&(dead||me.body<.35&&top.v.all>me.all+.15))return{k:'s'+top.i,t:`${top.r.name} 출격`,why:dead?`바로 싸울 수 있습니다. 바디 ${pct(top.v.body)}%`:`${cur.name} 바디 내구도가 ${pct(me.body)}%만 남았습니다. ${top.r.name} 바디는 ${pct(top.v.body)}%입니다`};
 if(dead)return null;if(window.LOOT)return{k:'keep',t:'그대로 계속',why:`${cur.name} 바디 ${pct(me.body)}%`};const mx=maxOf3(cur),hp=cur.hp||mx,W={body:1.5,weapon:1.1,weapon2:1.1};
 const fix=PIT_PARTS.filter(([k])=>pitCan3(mx,hp,k)).map(([k,n])=>({k,n,g:pitGain3(mx,hp,k)})).filter(x=>x.g>=5).sort((a,b)=>b.g*(W[b.k]||1)-a.g*(W[a.k]||1))[0];
 if(fix){const c=Math.max(0,hp[fix.k]??mx[fix.k])/mx[fix.k];return{k:'r'+fix.k,t:`${fix.n} 수리 ${pct(c)}% → ${Math.round(c*100+fix.g)}%`,why:`${cur.name}에서 가장 먼저 고쳐야 할 부위입니다`}}
 return{k:'keep',t:'그대로 계속',why:`${cur.name} 상태가 양호합니다. 고칠 곳이 거의 없습니다`}}
function pit3(){const b=B3,M=b.M,el=document.getElementById('b3pit'),LT=window.LOOT&&LASTPRE&&LASTPRE.loot;
 if(LT&&b.got==null){const f=M.en[M.ib],was=M.my[M.ia].asm;if(LT(M,f.dead&&!f.boss?f:null,t=>{if(B3!==b)return;b.got=t||'';if(M.my[M.ia].asm!==was)b.reA=true;pit3()})){b.pit={t:Infinity,loot:true};return}}const got=b.got;b.got=null;   // 노획을 마치면 이 창으로 돌아옴(수리는 없음)
 const cur=M.my[M.ia],dead=cur.dead;const easy=!!window.S2,first=easy&&!localStorage.getItem(PIT_SEEN);b.pit={t:first?Infinity:PIT_T};   // 처음 한 번은 시간 제한 없이
 // 상대 AI 정비: 쓰러졌으면 다음 기체, 바디 35% 아래면 더 성한 기체로 교체, 아니면 가장 많이 잃은 부위 수리
 const e=M.en[M.ib];let enTxt='';if(e.dead){M.ib=M.en.findIndex(r=>!r.dead);enTxt=`상대: ${M.en[M.ib].name} 출격`}else if(e.boss)enTxt=`상대: ${e.name} · 수리하지 않음`;else if(LT)enTxt='상대: 그대로 계속';else{const mx=maxOf3(e),hp=e.hp||mx,ratio=hp.body/mx.body;const alt=M.en.map((r,i)=>[r,i]).filter(([r,i])=>!r.dead&&i!==M.ib).sort((x,y)=>{const a=(x[0].hp||maxOf3(x[0])),c=(y[0].hp||maxOf3(y[0]));return c.body/maxOf3(y[0]).body-a.body/maxOf3(x[0]).body})[0];
  if(ratio<.35&&alt){M.ib=alt[1];enTxt=`상대: ${jo3(alt[0].name,'으로로')} 교체`}else{let bk=null,bl=0;for(const[k]of PIT_PARTS){if(!pitCan3(mx,hp,k))continue;const l=(mx[k]-(hp[k]??mx[k]))/mx[k];if(l>bl){bl=l;bk=k}}if(bk){const a=repair3(e,bk);enTxt=`상대: ${e.name} ${PIT_PARTS.find(p=>p[0]===bk)[1]} 수리 +${Math.round(a)}`}else enTxt='상대: 그대로 계속'}}
 const pc=(r,k)=>{const mx=maxOf3(r),hp=r.hp||mx;return Math.round(100*Math.max(0,hp[k]??mx[k])/mx[k])};
 const swaps=M.my.map((r,i)=>[r,i]).filter(([r,i])=>!r.dead&&i!==M.ia);
 let h=`<h3>정비 <b id="b3pitT">${first?'시간 제한 없음':PIT_T+'초'}</b></h3><p class="sub">${dead?`${jo3(cur.name,'이가')} 쓰러졌습니다. 다음에 출격할 기체를 고르세요.`:(b.S.A.dead||b.S.B.dead?'':`${SIM.C.maxT}초가 지나 무승부로 끝났습니다. `)+(LT?'다음에 출격할 기체를 고르세요.':'교체와 수리 가운데 하나만 고를 수 있습니다. 파손은 전투가 끝날 때까지 남습니다.')}</p>`;if(got)h+=`<p class="sub got">새로 단 부품: ${got}</p>`;
 const best=easy?window.CHEM3&&CHEM3.pit(M,swaps)||pitBest3(cur,dead,swaps):null;if(best)h+=`<button class="best" data-pit="${best.k}"><i>추천</i>${best.t}<small>${best.why}</small></button>`;const rest=swaps.filter(([,i])=>!best||best.k!=='s'+i);
 if(rest.length){h+=`<h4>${best&&best.k[0]==='s'?'다른 기체로 교체':'교체'}</h4><div class="row">`+rest.map(([r,i])=>`<button data-pit="s${i}">${r.name} 출격<small>바디 ${pc(r,'body')}% · 하체 ${pc(r,'legs')}% · ${legsKo3(r.spec)}·${r.spec.body}</small></button>`).join('')+`</div>`}
 if(!dead){const mx=maxOf3(cur),hp=cur.hp||mx;const opts=PIT_PARTS.filter(([k])=>pitCan3(mx,hp,k)&&(hp[k]??mx[k])<mx[k]-.5&&(!easy||pitGain3(mx,hp,k)>=5&&best.k!=='r'+k));
  if(!LT&&(opts.length||!easy))h+=`<h4>${best&&best.k[0]==='r'?'다른 곳 수리':'수리'} · ${cur.name}</h4><div class="row">`+(opts.length?opts.map(([k,n])=>{const c=hp[k]??mx[k],add=(mx[k]-c)*(c<=0?SIM.C.repair.broken:SIM.C.repair.ratio);return`<button data-pit="r${k}">${n} ${Math.round(100*Math.max(0,c)/mx[k])}% → ${Math.round(100*(Math.max(0,c)+add)/mx[k])}%<small>${c<=0?'파괴된 부위: 20% 회복':'잃은 내구도의 40% 회복'}</small></button>`}).join(''):'<span class="sub">고칠 곳이 없습니다.</span>')+`</div>`;
  if(!best||best.k!=='keep')h+=`<div class="row" style="margin-top:10px"><button class="go" data-pit="keep">그대로 계속</button></div>`}
 // v0.3 수 싸움: 상대 다음 기체를 보고 탄종·교전 거리를 공짜로 바꿈(교체·수리와 따로)
 const en=M.en[M.ib],eb=en.build||{},T=M.tac||(M.tac={ammo:null,dist:null});
 h+=`<h4>다음 상대: ${en.name}</h4><p class="sub">${legsKo3(en.spec)} · ${en.spec.body} · ${(eb.weapons||[]).map(w=>PARTN.plain((SIM.C.weapons[w.key]||{}).name||w.key)).concat(eb.shield?['팔 방패']:[]).join(' + ')} · 정면 장갑 ${Math.round((eb.bodyStat&&eb.bodyStat.armor)||(SIM.C.bodies[eb.body]||{}).armor||0)}mm</p>`;
 if(easy)h+=`<details${T.ammo||T.dist&&T.dist!==1?' open':''}><summary>탄과 교전 거리 바꾸기(선택)</summary>`;
 h+=`<h4>기본 탄</h4><div class="row tac">${[['','그대로'],['AP','철갑탄(두꺼운 장갑)'],['HE','고폭탄(하체와 무기)']].map(([k,n])=>`<button data-tac="ammo:${k}" class="${(T.ammo||'')===k?'on':''}">${n}</button>`).join('')}</div>`;
 h+=`<h4>교전 거리</h4><div class="row tac">${[[.6,'가까이'],[1,'기본'],[1.4,'멀리']].map(([k,n])=>`<button data-tac="dist:${k}" class="${(T.dist||1)==k?'on':''}">${n}</button>`).join('')}</div>`;
 if(easy)h+='</details>';
 h+=`<div class="en">${enTxt}</div>`;el.innerHTML=h;el.classList.add('open');SND.play('ui.open');
 el.querySelectorAll('[data-tac]').forEach(x=>x.onclick=()=>{const[k,v]=x.dataset.tac.split(':');T[k]=k==='dist'?+v:v||null;SND.play('ui.click');x.parentNode.querySelectorAll('button').forEach(y=>y.classList.toggle('on',y===x))});
 el.querySelectorAll('[data-pit]').forEach(x=>x.onclick=()=>pitPick3(x.dataset.pit));const f=el.querySelector('button');if(f)f.focus({preventScroll:true})}
function pitPick3(v){const b=B3;if(!b||!b.pit||b.pit.wipe)return;let how='그대로 계속';const M=b.M,el=document.getElementById('b3pit');el.classList.remove('open');SND.play('ui.click');if(window.S2)try{localStorage.setItem(PIT_SEEN,'1')}catch(e){}
 if(v&&v[0]==='s'){M.ia=+v.slice(1);how='교체 완료'}else if(v&&v[0]==='r'){const k=v.slice(1),a=repair3(M.my[M.ia],k);toast3(`${M.my[M.ia].name} ${PIT_PARTS.find(p=>p[0]===k)[1]} 수리 +${Math.round(a)}`);how='수리 완료'}
 const go=()=>{if(B3!==b)return;b.pit=null;nextRound3()};
 if(LASTPRE&&LASTPRE.slice&&window.CUT3&&CUT3.wipe){b.pit={t:9,wipe:true};CUT3.wipe(how,`${M.my[M.ia].name} 출격 · 상대 ${M.en[M.ib].name}`,go)}else go()}   // 문이 닫힌 사이에 바꿔 뚝 끊겨 보이지 않게
function pitTick3(dt){const b=B3;if(!b.pit||b.pit.wipe||b.pit.t===Infinity)return;b.pit.t-=dt;const el=document.getElementById('b3pitT');if(el)el.textContent=Math.max(0,Math.ceil(b.pit.t))+'초';if(b.pit.t<=0)pitPick3(b.M.my[b.M.ia].dead?'s'+b.M.my.findIndex(r=>!r.dead):'keep')}
/* 시험장 '다시 시작': 전장을 다시 짓지 않고 같은 화면에서 새 경기 */
function restart3(pre){const b=B3;LASTPRE=pre;const t=pre.make();b.M={my:t.my,en:t.en,ia:0,ib:0,round:0,log:[],lastA:-1,lastB:-1,coverHp:{}};b.S=null;b.result=null;b.pit=null;b.cine=null;b.Q=[];b.stop=0;b.slow=1;
 b3endEl.classList.remove('open');b3endEl.innerHTML='';document.getElementById('b3pit').classList.remove('open');b3cv.style.filter='';startRound3();b.last=performance.now();if(!RAF3)RAF3=requestAnimationFrame(tick3D)}
function nextRound3(){const M=B3.M;if(M.my[M.ia].dead)M.ia=M.my.findIndex(r=>!r.dead);if(M.en[M.ib].dead)M.ib=M.en.findIndex(r=>!r.dead);startRound3()}
// 라운드가 끝나면: 쓰러진 쪽을 파괴(또는 전멸) 연출에 넣고, 끝나면 자동 정비 후 다음 라운드
function roundOver3(){const b=B3,M=b.M,S=b.S;tell3(null);for(const c of S.covers)M.coverHp[c.id]=c.hp;const a=M.my[M.ia],e=M.en[M.ib];a.hp={...S.A.hp};e.hp={...S.B.hp};if(e.boss)e.melt={armor:{...S.B.armor},corr:S.B.corr};/* 보스는 녹은 장갑과 부식 누적이 다음 라운드에도 남음 */if(S.A.dead)a.dead=true;if(S.B.dead)e.dead=true;
 M.log.push(`${M.round}R ${a.name} 대 ${e.name}: `+(S.A.dead&&S.B.dead?'둘 다 파괴':S.A.dead?a.name+' 파괴':S.B.dead?e.name+' 파괴':'시간 끝(파손은 남음)'));
 const myLeft=M.my.filter(r=>!r.dead).length,enLeft=M.en.filter(r=>!r.dead).length;const kills=['A','B'].filter(w=>S[w].dead);
 const killer=w=>{const o=S[w==='A'?'B':'A'];return(o.w&&o.w.kind)||'소구경'};
 let over=!myLeft||!enLeft||M.round>=12,won=enLeft===0&&(myLeft>0||S.boomWin==='A');if(!won&&S.boomWin==='B')kills.reverse();   // 마지막 기체끼리 자폭으로 함께 부서지면 자폭한 쪽이 승리. 마지막 장면은 진 쪽이 쓰러지는 것
 if(over&&myLeft&&enLeft){const f=l=>l.reduce((s,r)=>s+(r.dead?0:r.hp.body/(r.build.body?SIM.C.bodies[r.build.body].hp:1)),0);won=f(M.my)>=f(M.en)}
 b.Q=[];kills.forEach((w,i)=>{const fin=over&&i===kills.length-1&&(w==='A'?!myLeft:!enLeft);b.Q.push({k:fin?'final':'kill',w,kind:killer(w),won,both:kills.length>1})});
 if(over&&!b.Q.some(q=>q.k==='final'))b.Q.push({k:'end',won});else if(over)b.Q.push({k:'end',won});else b.Q.push({k:'pit'});
 FLASH3=0;nextCine3()}
