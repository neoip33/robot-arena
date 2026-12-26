/* 전투 화면 단추: 나가기 물음, 배속·소리·설정, 전술 명령, 상대 예고 글
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
// 전투 중 나가기: 이 판이 처음부터가 되므로 한 번 물어봄(묻는 동안 전투는 멈춤). 결과가 나온 뒤에는 바로 닫힘
function askQuit3(){const d=document.getElementById('b3d'),old=document.getElementById('b3quit'),back=()=>{const q=document.getElementById('b3quit');if(q)q.remove();if(B3)B3.speed=B3speed};
 if(old)return back();if(!B3||B3.result||document.getElementById('b3end').classList.contains('open'))return close3D();
 B3.speed=0;const q=document.createElement('div');q.id='b3quit';q.setAttribute('role','alertdialog');q.setAttribute('aria-label','전투 나가기');q.innerHTML='<div><b>전투를 중단하고 나갈까요?</b><p>이번 스테이지는 처음부터 다시 시작합니다. 조립한 기체는 그대로 남습니다.</p><button data-q="stay">계속 싸우기</button><button data-q="out">나가기</button></div>';
 d.append(q);q.querySelector('[data-q=stay]').onclick=back;q.querySelector('[data-q=out]').onclick=()=>{q.remove();close3D()};q.querySelector('[data-q=stay]').focus()}
document.getElementById('b3close').onclick=askQuit3;
document.getElementById('b3ult').onclick=()=>useUlt3();
if(window.AIM)document.querySelector('#b3d>.ords').remove();   // 새 조작에는 전술 명령·궁극기가 없음: 화면 읽기 기기에도 글자가 남지 않게 아예 뺌
{const sb=document.getElementById('b3snd'),sv=document.getElementById('b3vol');const upd=()=>{sb.textContent=SND.on?'소리 켬':'소리 끔';sb.classList.toggle('on',SND.on);sv.value=Math.round(SND.vol*100)};upd();
 sb.onclick=()=>{SND.init();SND.setOn(!SND.on);upd()};sv.oninput=()=>{SND.init();SND.setVol(sv.value/100);if(!SND.on){SND.setOn(true)}upd()}}
addEventListener('keydown',e=>{if(!B3||B3.reel||document.getElementById('b3quit'))return;const sp=e.code==='Space'&&!B3.pit&&!B3.result;if(B3.cine&&(sp||e.key==='Enter')){e.preventDefault();if(sp)useUlt3();B3.cine.skip=true;return}if(window.AIM)return;if(sp||e.key==='u'||e.key==='U'){e.preventDefault();useUlt3()}});
addEventListener('keydown',e=>{if(!B3||window.AIM||!/^[1-4]$/.test(e.key)||e.target.tagName==='INPUT')return;const bt=document.querySelectorAll('#b3d [data-o3]')[+e.key-1];if(bt&&!bt.disabled){e.preventDefault();bt.click()}});   // 전술 명령 단축키 1~4
document.getElementById('b3bark').onclick=e=>{const L=['켜기','장면에서만','중요한 것만','끄기'];BK_MODE=L[(L.indexOf(BK_MODE)+1)%4];e.target.textContent='대사 '+BK_MODE;if(BK_MODE==='끄기'&&B3)B3.bk.cur=[]};
document.getElementById('b3again').onclick=()=>open3D();
document.querySelectorAll('[data-s3]').forEach(b=>b.onclick=()=>{B3speed=+b.dataset.s3;SND.speed=B3speed;if(B3)B3.speed=B3speed;document.querySelectorAll('[data-s3]').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('b3spd').textContent='×'+B3speed});
document.getElementById('b3spd').onclick=()=>{const l=[...document.querySelectorAll('[data-s3]')];l[(l.findIndex(x=>+x.dataset.s3===B3speed)+1)%l.length].click()};
{const st=document.getElementById('b3set'),r=st.closest('.top'),set=on=>{r.classList.toggle('menu',on);st.setAttribute('aria-expanded',on)};st.onclick=()=>set(!r.classList.contains('menu'));document.addEventListener('pointerdown',e=>{if(!r.contains(e.target))set(false)});document.getElementById('b3close').addEventListener('click',()=>set(false))}
document.querySelectorAll('[data-o3]').forEach(b=>b.onclick=()=>{if(B3&&!B3.S.over&&!B3.cine&&SIM.order(B3.S,'A',b.dataset.o3)){SND.play('order');ord3()}});
function ord3(){if(window.AIM)return;const n=B3?B3.S.A.ordersLeft:3;document.getElementById('b3ord').textContent=`남은 횟수 ${n}`;document.querySelectorAll('[data-o3]').forEach(b=>b.disabled=!B3||B3.S.over||n<=0)}
/* v0.3 패턴 분석 예고: 내 머리가 상대 예비 동작을 읽으면 위에 문구 + 추천 카운터 버튼 깜빡임. 카운터 성공이면 초록으로 바뀌었다 사라짐 */
const ORD_KO={'무기 노려':'무장 제압','다리 끊어':'기동 봉쇄','붙어라':'전진 압박','피해라':'긴급 회피'};   // 전술 명령 화면 이름(계산 안 이름은 그대로)
function tell3(e,ok){const el=document.getElementById('b3tell');clearTimeout(tell3.tm);if(window.AIM)return;document.querySelectorAll('[data-o3]').forEach(b=>b.classList.remove('cue3'));
 if(!e){el.className='';return}
 if(ok==='bad'){el.className='on bad';el.innerHTML='[경고] 상대 카운터';tell3.tm=setTimeout(()=>{el.className=''},1600);return}
 if(e.blind){el.className='on bad';el.innerHTML='센서 파손 — 분석 불가<small>관제 모듈이 파괴되어 상대 예고를 읽을 수 없습니다</small>';tell3.tm=setTimeout(()=>tell3(null),1600);return}
 if(ok){el.className='';return}   // 내 반격 판정 글자(PERFECT COUNTER / GOOD)는 counter-ring.js
 const hd=B3.S.A.b.headGrade||3;el.className='on';el.innerHTML=`${/^(gap|mag)$/.test(e.kind)?'[포착]':'[경고]'} ${e.txt}<small>${B3.S.A.ordersLeft>0?`추천: ${ORD_KO[e.counter[0]]||e.counter[0]}`:'이번 라운드 명령을 모두 썼습니다'}</small>`;
 if(B3.S.A.ordersLeft>0)document.querySelectorAll('[data-o3]').forEach(b=>{if(b.dataset.o3===e.counter[0])b.classList.add('cue3')});
 tell3.tm=setTimeout(()=>tell3(null),Math.max(800,(e.until-B3.S.time)*1000/(B3.speed||1)))}
// 연출 중에는 화면 어디를 눌러도(단추 제외) 건너뜀. 스페이스·엔터도 같음
b3cv.parentElement.addEventListener('pointerdown',e=>{if(!B3||!B3.cine||e.target.closest('button,input,#b3quit,#b3pit,#b3end'))return;B3.cine.skip=true});
