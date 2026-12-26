/* 옛 조립 공방 화면(주소에 slice·demo가 없을 때)과 도트 전투. 3탄 화면은 garage.js
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 3D 화면 ── */
const cv=document.getElementById('view3d');
const R3=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R3.setPixelRatio(Math.min(devicePixelRatio,2));
const cam=new T.PerspectiveCamera(32,1,.1,100);cam.layers.enable(1);
let yaw=-.75,pitch=.06,dist=innerWidth<760?9.6:7.8,lastTouch=0,drag=null,pinch=null;const pts=new Map();
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);lastTouch=performance.now()});
cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId);
 if(pts.size===1){yaw-=(e.clientX-p[0])*.01;pitch=Math.max(-.3,Math.min(1.2,pitch+(e.clientY-p[1])*.008))}
 else{const o=[...pts.entries()].find(([k])=>k!==e.pointerId)[1],d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(e.clientX-o[0],e.clientY-o[1]);dist=Math.max(5,Math.min(16,dist*d0/Math.max(1,d1)))}
 pts.set(e.pointerId,[e.clientX,e.clientY]);lastTouch=performance.now()});
const up=e=>pts.delete(e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(5,Math.min(16,dist*1.08**Math.sign(e.deltaY)));lastTouch=performance.now()},{passive:false});
function resize3(){const w=cv.clientWidth,h=cv.clientHeight;R3.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}

/* ── 도트 변환: 고정된 전투 카메라(옆에서, 살짝 앞)로 작게 찍기 ── */
let RES=112,MODE='done';
const bcam=new T.OrthographicCamera(-2.35,2.35,2.35,-2.35,.1,50);
bcam.position.set(-9,3.2,4.2);bcam.lookAt(0,1.72,0);bcam.position.y+=0;bcam.updateMatrixWorld();
bcam.position.add(new T.Vector3(0,0,0));
let rt,buf1,buf2;
const pixC=document.getElementById('pix'),pg=pixC.getContext('2d'),pix1=document.getElementById('pix1'),p1g=pix1.getContext('2d');
function setRes(r){RES=r;rt&&rt.dispose();rt=new T.WebGLRenderTarget(r,r,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 buf1=new Uint8Array(r*r*4);buf2=new Uint8Array(r*r*4);pixC.width=pix1.width=r;pixC.height=pix1.height=r;sizePix();
 document.querySelectorAll('#resBtns button').forEach(b=>b.classList.toggle('on',+b.dataset.r===r))}
function sizePix(){const box=pixC.parentElement,avail=Math.min(box.clientWidth-20,box.clientHeight-60);const k=Math.max(1,Math.floor(avail/RES));pixC.style.width=pixC.style.height=RES*k+'px'}
const litMat=new T.MeshLambertMaterial({color:0xffffff});
const idCache={};const idMat=(m,p,q)=>idCache[m+'_'+p+'_'+q]||(idCache[m+'_'+p+'_'+q]=new T.MeshBasicMaterial({color:new T.Color().setRGB((m+1)/255,(p%250+1)/255,(q+1)/255)}));
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const RGB=MATS.map(k=>RAMP[k].map(hex)),OUTC=hex(OUT);
let SLOTMAP=null,VISMAP=null;
function renderPixel(){
 const W=RES;
 // 1) 밝기: 흰 재질로 빛만 찍기
 scene.overrideMaterial=litMat;fill.intensity=.35;rim.visible=false;R3.setRenderTarget(rt);R3.setClearColor(0,0);R3.clear();R3.render(scene,bcam);R3.readRenderTargetPixels(rt,0,0,W,W,buf1);
 // 2) 부품 번호: 조각마다 다른 색
 scene.overrideMaterial=null;fill.intensity=.9;rim.visible=true;const saved=[];
 robot.traverse(o=>{if(o.isMesh&&o.userData.mat!==undefined){saved.push([o,o.material]);o.material=idMat(o.userData.mat,o.userData.part,o.userData.slot||0)}});
 R3.clear();R3.render(scene,bcam);R3.readRenderTargetPixels(rt,0,0,W,W,buf2);
 for(const[o,m]of saved)o.material=m;R3.setRenderTarget(null);
 // 3) 합치기: 재질의 4단계 색 + 틈 + 외곽선 + 그림자
 const img=pg.createImageData(W,W),d=img.data,at=(x,y)=>((W-1-y)*W+x)*4;
 const filled=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&buf2[at(x,y)+3]>0;
 const put=(x,y,c,a=255)=>{const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a};
 const cnt=[0,0,0,0,0,0,0,0];SLOTMAP=new Uint8Array(W*W);VISMAP=new Uint8Array(W*W);
 const gy=Math.round(W*.86);   // 그림자
 for(let y=gy-3;y<=gy+3;y++)for(let x=0;x<W;x++){const dx=(x-W*.5)/(W*.24),dy=(y-gy)/3.2;if(dx*dx+dy*dy<1)put(x,y,[20,10,40],150)}
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){
  const i=at(x,y);
  if(buf2[i+3]>0){
   const m=buf2[i]-1,part=buf2[i+1],lum=buf1[i]/255;cnt[buf2[i+2]-1]++;SLOTMAP[y*W+x]=buf2[i+2];if(MATS[m]==='visor')VISMAP[y*W+x]=1;
   if(MODE==='raw'){put(x,y,[buf1[i],buf1[i],buf1[i]]);continue}
   let s=lum>.72?0:lum>.4?1:lum>.18?2:3;if(MATS[m]==='visor')s=Math.min(s,1);
   let c=RGB[m][s];
   if(MODE==='done'){
    const l=filled(x-1,y)&&buf2[at(x-1,y)+1]!==part,u=filled(x,y-1)&&buf2[at(x,y-1)+1]!==part;
    if(l||u)c=RGB[m][3];      // 부품 사이 어두운 틈
   }
   put(x,y,c);
  }else if(MODE!=='raw'&&(filled(x-1,y)||filled(x+1,y)||filled(x,y-1)||filled(x,y+1)))put(x,y,OUTC);
 }
 AREA=cnt;showArea();
 pg.clearRect(0,0,W,W);pg.putImageData(img,0,0);p1g.clearRect(0,0,W,W);p1g.putImageData(img,0,0);
}

/* ── 도색: 주색(white)·보조색(blue)·포인트(red)·장식(yellow) 4칸의 4단계 색만 바꾸면 3D와 도트가 함께 바뀜. 화면은 나중에 ── */
const PAINT_SLOTS={주색:'white',보조색:'blue',포인트:'red',장식:'yellow'};
function setPaint(p){for(const k in p){const m=PAINT_SLOTS[k];if(!m)continue;RAMP[m]=p[k];toon[m].color.set(p[k][1]);RGB[MATS.indexOf(m)]=p[k].map(hex)}}
window.setPaint=setPaint;
/* ── 부위별 보이는 면적 = 맞는 확률. 전투 도트에서 직접 셈 ── */
const SLOTS=['바디','하체','무기','관제 모듈'],TARGETS={이족:[.45,.20,.22,.13],캐터필러:[.35,.38,.17,.10]};let AREA=[0,0,0,0];
/* 하체 크기 = 적재량 비례(2026-12-22 윤호: "하체는 등급이 올라가면 크기가 커져야지 더 큰 하중을 받게 설계"): 가벼운 하체는 슬림하게, 큰 하중은 더 크고 넓은 자세로. 허리 접합부 높이도 같이 올려 몸통이 뜨지 않게 한다 */
function legBulkOf(load){return Math.max(.85,Math.min(1.15,.65+.4*((load||80)/100)))}
function applySize(){if(!legs||!head)return;body.g.scale.setScalar(SIZE.body);head.scale.setScalar(SIZE.head/SIZE.body);gun.g.scale.setScalar(SIZE.gun/SIZE.body);const w=SIZE.legW[legKey],lb=legBulkOf(LEGS[legKey].load);legs.g.scale.set(w*lb,lb,w*lb)}
window.SIZE=SIZE;window.applySize=applySize;
function showArea(){const el=document.getElementById('area');if(!el)return;const A8=AREA,AREA5=[A8[0],A8[1],A8[2]+(A8[5]||0)+(A8[6]||0)+(A8[7]||0),A8[3],A8[4]||0],tot=A8.reduce((a,b)=>a+b,0)||1,TARGET=TARGETS[legKey];{const AREA=AREA5;
 el.innerHTML='<b>맞는 확률 = 전투 화면에서 보이는 면적</b>'+(AREA[4]?['바디','하체','무기','관제 모듈','방패']:SLOTS).map((n,i)=>{if(i===4){const v=AREA[4]/tot;return `<div class="ar"><span>${n}</span><div class="bar"><i style="width:${v*100}%;background:#6fb6ff"></i></div><em>${Math.round(v*100)}%</em><small>가린 곳 대신 맞음</small></div>`}const v=AREA[i]/tot;return `<div class="ar"><span>${n}</span><div class="bar"><i style="width:${v*100}%"></i><u style="left:${TARGET[i]*100}%"></u></div><em>${Math.round(v*100)}%</em><small>목표 ${TARGET[i]*100}%</small></div>`}).join('')}}
/* ── 화면 아래 정보 ── */
/* 하중: 하체가 적재량을 정하고, 바디·머리·무기·짐이 무게를 더함. 넘쳐도 장착은 막지 않음 */
const WT={바디:15,머리:5,무기:15,방패:0};let EXTRA=0,LOAD_R=0,MOUNT='팔';
function loadInfo(){const L=LEGS[legKey],tot=WT.바디+WT.머리+WT.무기+WT.방패+EXTRA,over=Math.max(0,tot-L.load),r=over/L.load;
 return{L,tot,over,r,spd:Math.min(80,Math.floor(over/5)*10),expo:1+1.5*r,self:r*2}}
function showStats(){const q=loadInfo();LOAD_R=q.r;
 document.getElementById('stats').innerHTML=
 `<div class="st">속도<em>${q.L.spd}${q.spd?` (-${q.spd}%)`:''}</em></div>`+
 `<div class="st${q.r?' warn':''}">하중<em>${q.tot} / ${q.L.load}</em><div class="bar"><i class="${q.r?'over':''}" style="width:${Math.min(100,q.tot/q.L.load*100)}%"></i></div></div>`+
 `<div class="st${q.r?' warn':''}">${q.r?`과적: 약점 노출 ×${q.expo.toFixed(2)}, ${q.self>0?`자체 파손 초당 ${q.self.toFixed(1)}%`:'하체 닳지 않음'}`:'과적 없음'}</div>`;
 const left=q.L.load-q.tot;
 document.getElementById('rec').innerHTML=q.r?`<b>추천</b> 적재량을 ${q.over} 넘었어요. 이대로도 출전할 수 있지만, 약점이 더 잘 드러나고 움직일 때 다리가 스스로 상해요. ${legKey==='이족'?'캐터필러로 바꾸거나 ':''}짐을 줄이는 걸 추천해요.`
  :left<10?`<b>추천</b> 여유가 ${left}뿐이에요. 무거운 무기를 달면 과적이 돼요.`:`<b>추천</b> 균형이 좋아요. 적재 여유 ${left}.`;
 document.getElementById('extraTxt').textContent='추가 짐 '+EXTRA}
/* 버튼 */
const lb=document.getElementById('legBtns');for(const k in LEGS){const b=document.createElement('button');b.textContent=LEGS[k].label;b.dataset.k=k;b.onclick=()=>setLegs(k);lb.appendChild(b)}
const rb=document.getElementById('resBtns');for(const r of[80,112,160]){const b=document.createElement('button');b.textContent=r;b.dataset.r=r;b.onclick=()=>setRes(r);rb.appendChild(b)}
const mb=document.getElementById('modeBtns');for(const[k,t]of[['raw','1. 빛만 찍기'],['flat','2. 4단계 색'],['done','3. 틈+외곽선(완성)']]){const b=document.createElement('button');b.textContent=t;b.dataset.m=k;b.onclick=()=>{MODE=k;mb.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.m===k))};mb.appendChild(b)}
mb.querySelector('[data-m=done]').classList.add('on');
document.getElementById('extra').oninput=e=>{EXTRA=+e.target.value;showStats()};
function setMount(k){MOUNT=k;(k==='팔'?body.J.handR:body.g).add(gun.g);if(k==='팔'){gun.g.position.set(0,-.02,.04);gun.g.rotation.x=1.6}else{gun.g.position.set(-.78,1.44,-.05);gun.g.rotation.x=0}}
setMount('팔');
let TORSO=false;document.getElementById('torsoBtn').onclick=e=>{TORSO=!TORSO;e.target.classList.toggle('on',TORSO);e.target.textContent=TORSO?'몸통 멈추기':'몸통 돌려 보기';if(!TORSO)body.g.rotation.y=0};
let walking=false;const wb=document.getElementById('walk');wb.onclick=()=>{walking=!walking;wb.classList.toggle('on',walking);wb.textContent=walking?'멈춤':'걷기'};
addEventListener('resize',()=>{resize3();sizePix()});


/* ════════ 데모 1단계: 조립한 로봇이 그대로 전투에 나감 ════════
   전투 규칙은 battle-sim.js(화면과 분리). 여기서는 조립 상태를 넘기고, 도트 그림과 표시만 담당 */
const SIM=window.BattleSim;SIM.PART_KO.head='관제 모듈';   // 부품 칸 이름(윤호 2026-12-22 22:36)
const wkTxt=t=>String(t).replace(/^머리/,'관제 모듈');   // 전투 계산이 아직 '머리 고장'으로 내보내는 글자
let BATTLE=false;
const BODY_T={경량:{k:1},표준:{k:1.06},중장갑:{k:1.13}};let BODY='경량',AMMO='철갑탄',SHIELD=null,HEADG=3;
const HEAD_TXT={1:'정해진 순서로만 움직여요. 보이는 곳 아무 데나 쏘고 회피 반응이 느려요.',3:'가끔(30%) 약해진 곳을 골라 노리고, 재장전 때 거리를 벌려요.',5:'자주(70%) 부식된 칸·고장 직전 부위·방패 없는 곳을 노리고, 상대 장전 타이밍에 맞춰 피해요.'};
/* v0.3 머리 성향 칩(전술 성향): 전투 계산의 b.chip으로 들어간다 */
const CHIP_TXT={무기:'성향 · 무기 먼저 노림: 살아 있는 무기 부위를 먼저 노린다(35%).',하체:'성향 · 하체 먼저 봉쇄: 하체를 먼저 노려 약점·절룩임을 만든다(35%).',카이팅:'성향 · 거리 유지 카이팅: 좋은 거리보다 30% 멀리서 싸운다.',돌격:'성향 · 돌격 파쇄: 바짝(0.6배 거리) 붙어 싸우고 8m 안이면 피해 +10%.'};
let CHIP='카이팅';
function setChip(k){CHIP=k;document.querySelectorAll('#chipBtns button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));const el=document.getElementById('chipInfo');if(el)el.textContent=CHIP_TXT[k]||''}
let WG=3;
function teamStars(){return TEAM.map((t,i)=>i===CUR?SIM.starsOf(myBuild()):SIM.starsOf(buildOf(t)))}
function updStars(){const el=document.getElementById('starInfo'),go=document.getElementById('goBtn');if(!el||typeof TEAM==='undefined')return;const ts=teamStars(),st=ts[CUR],tot=ts.reduce((a,b)=>a+b,0),B=SIM.STARS.budget*3;
 el.className='stars'+(tot>B?' over':'');el.textContent=`${CUR+1}호 ${st}성 (하체 2 + 바디 2 + 관제 모듈 ${HEADG} + 무기 ${EQUIP.map(e=>e.grade).join('+')}${SHIELDS.length?' + 방패 '+SHIELDS.length:''}) · 팀 합계 ${tot} / ${B}성`+(tot>B?` · ${tot-B}성 넘쳤어요. 관제 모듈·무기 등급을 낮추거나 무기·방패를 떼야 출전할 수 있어요`:'');go.disabled=tot>B;const g3=document.getElementById('go3d');if(g3)g3.disabled=tot>B;const why=document.getElementById('goWhy');if(why){why.classList.toggle('on',tot>B);why.textContent=tot>B?`출전할 수 없어요: 팀 별 합계가 ${tot}성으로 한도 ${B}성을 ${tot-B}성 넘었어요. 관제 모듈·무기 등급을 낮추거나 무기·방패를 하나 떼 보세요.`:''}renderTeam()}
function setHead(g){HEADG=g;document.querySelectorAll('#headBtns button').forEach(b=>b.classList.toggle('on',+b.dataset.k===g));document.getElementById('headInfo').textContent=`투구형 관제 모듈 · 무게 5 · ${HEAD_TXT[g]} 고장 나면 잠시 1성처럼 움직여요.`;updStars()}
function applyBody(){const k=BODY_T[BODY].k;body.g.scale.set(SIZE.body*k,SIZE.body,SIZE.body*k)}
const _applySize=applySize;applySize=function(){_applySize();if(body&&BODY_T)applyBody()};
function setBody(k){BODY=k;const B=SIM.C.bodies[k];WT.바디=B.wt;applyBody();
 document.querySelectorAll('#bodyBtns button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
 document.getElementById('bodyInfo').innerHTML=`${k} 바디 <small>장갑 두께 ${B.armor}mm · 무게 ${B.wt} · 내구도 ${B.hp}</small><div class="bar" title="방호력"><i style="width:${B.armor/300*100}%"></i></div><small>방호력 ${B.armor} / 300mm (5성 중장갑 기준) · 몸통 회전 초당 ${SIM.C.torsoTurn[k]}°(관제 모듈 등급 따라 ±)</small>`;
 showStats();flash(document.getElementById('pix'))}
function setAmmo(k){AMMO=k;if(typeof EQUIP!=='undefined'&&EQUIP[0])EQUIP[0].ammo=k}
/* 방패: 카메라 쪽(전투 화면에서 보이는 쪽)에 붙여 그 부위를 가림 → 가린 면적만큼 방패가 대신 맞음 */
const SHIELDS=[];   // 방패는 개수 제한 없음(하중·별만 늘어남)
function makeShield(h,d){const g=new T.Group();piece(cbox(.1,h,d,.04),'blue',g,0,0,0);piece(cbox(.12,h*.82,d*.18,.02),'yellow',g,-.01,0,d*.3);
 detail(cbox(.04,h*.6,.05,.01),'dark',g,-.06,0,-d*.15);tag(g,4);g.userData.equip=true;return g}
// 방패 크기 한 곳(높이 h, 폭 d, 붙는 자리): 조립 화면과 전투 화면이 같이 씀. 자유 배치(free)는 끌어 놓은 자리에 붙음
const SHIELD_SZ={weapon:{h:1.6,d:1,par:'elR',pos:[-.42,-.3,.14],rot:[-.2,-.2,0]},head:{h:.95,d:.95,par:'body',pos:[-.52,1.42,.18],rot:[0,-.35,0]},free:{h:1.5,d:.95}};
function mountShield(k,J,bodyG){const z=SHIELD_SZ[k]||SHIELD_SZ.free,g=makeShield(z.h,z.d);if(z.pos){(z.par==='elR'?J.elR:bodyG).add(g);g.position.fromArray(z.pos);g.rotation.set(...z.rot)}return g}
function addShield(k){const g=mountShield(k,body.J,body.g);SHIELDS.push(g);return g}
function syncShield(){SHIELD=SHIELDS.length?'free':null;WT.방패=SIM.C.shield.wt*SHIELDS.length;const el=document.getElementById('shieldInfo');
 if(el)el.textContent=SHIELDS.length?`방패 ${SHIELDS.length}개 · 하나당 무게 ${SIM.C.shield.wt} · 별 1 · 정면 공격 ${Math.round(SIM.C.shield.cut*100)}% 막음`:'방패 없음'}
function setShield(k){if(!k){for(const g of SHIELDS)g.parent&&g.parent.remove(g);SHIELDS.length=0}else addShield(k);syncShield();
 if(typeof renderEquip==='function'&&typeof TEAM!=='undefined')renderEquip();else{showStats();setTimeout(updStars)}flash(document.getElementById('pix'))}
{const bb=document.getElementById('bodyBtns');for(const k in BODY_T){const b=document.createElement('button');b.textContent=k;b.dataset.k=k;b.onclick=()=>setBody(k);bb.appendChild(b)}
 const hb=document.getElementById('headBtns');for(const[g,t]of[[1,'1성 프로그램'],[3,'3성 보조 판단'],[5,'5성 AI']]){const b=document.createElement('button');b.textContent=t;b.dataset.k=g;b.onclick=()=>setHead(g);hb.appendChild(b)}
 const cb=document.getElementById('chipBtns');for(const[k,n]of[['무기','무기 먼저 노림'],['하체','하체 먼저 봉쇄'],['카이팅','거리 유지 카이팅'],['돌격','돌격 파쇄']]){const b=document.createElement('button');b.textContent=n;b.dataset.k=k;b.title=CHIP_TXT[k];b.onclick=()=>setChip(k);cb.appendChild(b)}
 setChip(CHIP)
}
/* ── 팀 3대: 탭으로 바꿔 가며 조립. 조립 상태를 통째로 저장/불러오기 ── */
const parName=g=>g.parent===body.J.handR?'hand':g.parent===body.J.elR?'elR':legs&&g.parent===legs.g?'legs':'body';
const parOf=n=>n==='hand'?body.J.handR:n==='elR'?body.J.elR:n==='legs'?legs.g:body.g;
const tOf=g=>({par:parName(g),pos:g.position.toArray(),rot:[g.rotation.x,g.rotation.y,g.rotation.z]});
function putT(g,t){parOf(t.par).add(g);g.position.fromArray(t.pos);g.rotation.set(...t.rot)}
function snapBuild(){return{legs:legKey,body:BODY,head:HEADG,chip:CHIP,equip:EQUIP.map(e=>({key:e.key,grade:e.grade,ammo:e.ammo||'철갑탄',t:tOf(e.g)})),shields:SHIELDS.map(tOf)}}
function buildOf(t){const eq=t.equip.length?t.equip:[{key:'말벌',grade:3}],n=t.shields?t.shields.length:(t.shield?1:0),mt=eq[0]&&eq[0].t;return{legs:t.legs,body:t.body,weapon:eq[0].key,weapons:eq.map(e=>({key:e.key,grade:e.grade,ammo:e.ammo||'철갑탄'})),ammo:eq[0].ammo||'철갑탄',shield:n?'free':null,shields:n,extra:0,headGrade:t.head,chip:t.chip||'카이팅',mountOff:mt&&mt.par!=='hand'?Math.min(1,Math.abs(mt.pos[0])):0}}
const SIDE_SPOTS=[{par:'body',pos:[-.78,1.44,-.05],rot:[0,0,0]},{par:'body',pos:[-.7,.9,.15],rot:[0,0,0]},{par:'legs',pos:[-.55,.9,.1],rot:[0,0,0]}];
function loadBuild(t){setLegs(t.legs);setBody(t.body);setHead(t.head);setChip(t.chip||'카이팅');
 for(const e of EQUIP.slice(1))e.g.parent&&e.g.parent.remove(e.g);EQUIP.length=1;
 const m=t.equip[0]||{key:'말벌',grade:3};EQUIP[0].grade=m.grade;EQUIP[0].ammo=m.ammo||'철갑탄';AMMO=EQUIP[0].ammo;if(m.t){putT(gun.g,m.t);MOUNT=m.t.par==='hand'?'팔':'어깨'}else setMount('팔');
 t.equip.slice(1).forEach((e,i)=>{const g=WKEYS[e.key].make();g.userData.equip=true;putT(g,e.t||SIDE_SPOTS[i%3]);EQUIP.push({key:e.key,grade:e.grade,ammo:e.ammo||'철갑탄',g})});
 for(const g of SHIELDS)g.parent&&g.parent.remove(g);SHIELDS.length=0;if(t.shields)for(const st of t.shields){const g=addShield(null);putT(g,st)}else if(t.shield)addShield(t.shield);syncShield();
 renderEquip()}
const TEAM=[{legs:'이족',body:'경량',head:3,chip:'카이팅',equip:[{key:'말벌',grade:3,ammo:'철갑탄'}],shield:null},
 {legs:'캐터필러',body:'중장갑',head:3,chip:'하체',equip:[{key:'말벌',grade:3,ammo:'고폭탄'}],shield:'head'},
 {legs:'이족',body:'표준',head:3,chip:'무기',equip:[{key:'말벌',grade:3,ammo:'철갑탄'},{key:'부식포',grade:1}],shield:null}];
let CUR=0;
function renderTeam(){const el=document.getElementById('teamBtns');if(!el)return;const ts=teamStars();el.innerHTML='';
 TEAM.forEach((t,i)=>{const b=document.createElement('button');const bt=i===CUR?snapBuild():t;b.innerHTML=`${i+1}호${window.__asm&&__asm.A.conf[i]?' <span style="color:var(--ok);font-size:11px">✓ 완성</span>':''}<small>${bt.legs}·${bt.body}·무기${bt.equip.length}${(bt.shields||[]).length||bt.shield?'·방패'+((bt.shields||[]).length||1):''} · ${ts[i]}성</small>`;b.classList.toggle('on',i===CUR);
  b.onclick=()=>{if(i===CUR)return;TEAM[CUR]=snapBuild();CUR=i;loadBuild(TEAM[i])};el.appendChild(b)});
 document.getElementById('teamInfo').textContent='탭을 눌러 3대를 따로 조립해요. 경기는 상대 3대를 먼저 다 부수면 이기고, 라운드 사이에 교체나 수리 중 하나를 골라요.';setTimeout(renderHangar)}
/* ── 보관함: 조립한 기체를 저장했다가 지금 탭으로 불러오기 (브라우저에 저장) ── */
const HKEY='robotArena.hangar.v1';let HANGAR=[];
try{HANGAR=JSON.parse(localStorage.getItem(HKEY)||'[]')}catch(e){HANGAR=[]}
function hSave(){try{localStorage.setItem(HKEY,JSON.stringify(HANGAR))}catch(e){}}
function hName(b){return `${b.legs}·${b.body}·${b.equip.map(e=>(WKEYS[e.key]?WKEYS[e.key].label:e.key)+e.grade).join('+')}${(b.shields||[]).length?'·방패'+b.shields.length:''}`}
function renderHangar(){const el=document.getElementById('hangarList');if(!el)return;el.innerHTML='';
 if(!HANGAR.length){el.innerHTML='<small style="color:var(--mu)">저장한 기체가 없어요. 조립한 뒤 저장하면 다른 탭에서도 불러올 수 있어요.</small>';return}
 HANGAR.forEach((h,i)=>{const w=document.createElement('span');w.className='hv';const ld=document.createElement('button');ld.innerHTML=`${h.name}<small>${hName(h.b)} · ${starsOfBuild(h.b)}성</small>`;ld.title=hName(h.b)+' · 눌러서 지금 탭('+(CUR+1)+'호)에 불러오기';
  ld.onclick=()=>{loadBuild(JSON.parse(JSON.stringify(h.b)));TEAM[CUR]=snapBuild();renderTeam();flash(document.getElementById('pix'));window.__asm&&__asm.changed()};
  const rm=document.createElement('button');rm.textContent='✕';rm.title='지우기';rm.onclick=()=>{HANGAR.splice(i,1);hSave();renderHangar()};
  w.append(ld,rm);el.appendChild(w)})}
function starsOfBuild(b){try{return SIM.starsOf(buildOf(b))}catch(e){return '?'}}
document.getElementById('saveBtn').onclick=()=>{const b=snapBuild();let n=1;while(HANGAR.some(h=>h.name==='기체 '+n))n++;
 HANGAR.unshift({name:'기체 '+n,b});if(HANGAR.length>12)HANGAR.length=12;hSave();renderHangar()};
setTimeout(renderHangar);
/* ── 무기 여러 개 + 끌어다 붙이기 ── */
const WKEYS={말벌:{label:'말벌',sub:'소구경 속사 · 무게 15',make(){return makeGun().g}},
 부식포:{label:'부식포',sub:'화학 · 무게 25',make(){const g=makeGun().g;g.scale.setScalar(.85);piece(cyl(.13,.13,.4,12),'visor',g,0,.34,.05).rotation.x=Math.PI/2;return g}},
 대포:{label:'천둥포',sub:'대구경 · 무게 50',make(){const g=makeGun().g;g.scale.setScalar(1.45);return g}}};
const EQUIP=[{key:'말벌',grade:3,ammo:'철갑탄',g:gun.g}];gun.g.userData.equip=true;
const saveT=g=>({p:g.parent,pos:g.position.clone(),rot:g.rotation.clone()});
function loadT(g,t){t.p.add(g);g.position.copy(t.pos);g.rotation.copy(t.rot)}
function retag(){EQUIP.forEach((e,i)=>tag(e.g,i?4+i:2))}
function renderEquip(){retag();WT.무기=EQUIP.reduce((s,e)=>s+SIM.C.weapons[e.key].wt,0);
 const el=document.getElementById('equipList');el.innerHTML='';
 EQUIP.forEach((e,i)=>{const d=document.createElement('div');d.className='eq';d.innerHTML=`<b>${i?'무기'+(i+1):'주무기'}</b><span>${WKEYS[e.key].label}</span>`;
  for(const g of[1,3,5]){const b=document.createElement('button');b.textContent=g+'성';b.classList.toggle('on',e.grade===g);b.onclick=()=>{const ch=e.grade!==g;e.grade=g;renderEquip();if(ch)ASM.grade(e.g)};d.appendChild(b)}
  if(SIM.C.weapons[e.key].kind!=='화학')for(const a of['철갑탄','고폭탄']){const b=document.createElement('button');b.textContent=a;b.classList.toggle('on',(e.ammo||'철갑탄')===a);b.title=AMMO_TXT[a];b.onclick=()=>{const ch=(e.ammo||'철갑탄')!==a;e.ammo=a;if(!i)AMMO=a;renderEquip();if(ch)ASM.ammo(e.g)};d.appendChild(b)}
  tipOn(d,()=>wTip(e.key,e.grade,e.ammo));
  if(i){const x=document.createElement('button');x.textContent='떼기';x.onclick=()=>ASM.detach(e.g,()=>{e.g.parent&&e.g.parent.remove(e.g);EQUIP.splice(i,1);renderEquip()});d.appendChild(x)}
  else if(gun.g.parent!==body.J.handR){const x=document.createElement('button');x.textContent='손에 다시 들기';x.onclick=()=>{setMount('팔');renderEquip();ASM.partIn('weapon',gun.g)};d.appendChild(x)}
  el.appendChild(d)});
 SHIELDS.forEach((g,i)=>{const d=document.createElement('div');d.className='eq';d.innerHTML=`<b>방패${i+1}</b><span>장갑 80mm</span>`;const x=document.createElement('button');x.textContent='떼기';
  x.onclick=()=>{g.parent&&g.parent.remove(g);SHIELDS.splice(i,1);syncShield();renderEquip()};d.appendChild(x);tipOn(d,sTip);el.appendChild(d)});
 syncShield();showStats();updStars();flash(document.getElementById('pix'))}
const AMMO_TXT={철갑탄:'관통 높음, 비스듬히 맞으면 튕김',고폭탄:'관통 절반·각도 무시, 못 뚫어도 50% 피해, 하체·무기·방패 1.5배'};
const tipEl=document.createElement('div');tipEl.className='tip';document.body.appendChild(tipEl);
function showTip(html,x,y){tipEl.innerHTML=html;tipEl.style.display='block';const w=tipEl.offsetWidth,h=tipEl.offsetHeight;tipEl.style.left=Math.min(innerWidth-w-6,x+14)+'px';tipEl.style.top=Math.max(6,Math.min(innerHeight-h-6,y+14))+'px'}
function hideTip(){tipEl.style.display='none'}
function tipOn(el,fn){el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')showTip(fn(),e.clientX,e.clientY)});el.addEventListener('pointermove',e=>{if(tipEl.style.display==='block')showTip(fn(),e.clientX,e.clientY)});el.addEventListener('pointerleave',hideTip)}
function wTip(key,grade,ammo){const w=SIM.gradeW(key,grade),A=ammo&&w.kind!=='화학'?SIM.C.ammo[ammo]:null;
 const rows=[['종류',w.kind+(w.kind==='근접'?(w.hands===2?' 양손':' 한손'):'')],['등급',grade+'성 (별 '+grade+')'],['한 발 피해',(w.dmg*(A?A.dmg:1)).toFixed(1)],['초당 발사',w.rof],
  w.pen?['관통',w.kind==='소구경'?`가까이 ${Math.round(w.pen[0]*(A?A.pen:1))} / 멀리 ${Math.round(w.pen[1]*(A?A.pen:1))}mm`:Math.round(w.pen[0]*(A?A.pen:1))+'mm']:['부식',`맞은 칸 장갑 -${Math.round(SIM.C.corrode.pct[Math.round(w.grade*2)-1]*100)}%`],
  w.mag?['탄창',`${w.mag}발 · 재장전 ${w.reload}초`]:null,['사거리',w.range+'m'],['탄속',w.speed?w.speed+'m/초':'-'],['무게',w.wt],['무기 장갑',(w.kind==='근접'?(w.hands===2?80:30):5)+'mm'],['내구도',Math.round(w.hp)],A?['탄',ammo+' · '+AMMO_TXT[ammo]]:null].filter(Boolean);
 return `<b>${WKEYS[key]?WKEYS[key].label:w.name} ${grade}성</b><table>${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`}
function sTip(){const C=SIM.C.shield;return `<b>방패</b><table><tr><td>장갑</td><td>${C.armor}mm</td></tr><tr><td>막기</td><td>정면 공격 ${Math.round(C.cut*100)}%</td></tr><tr><td>내구도</td><td>바디의 ${C.hpRatio*100}%</td></tr><tr><td>무게</td><td>${C.wt}</td></tr><tr><td>별</td><td>1</td></tr><tr><td>개수</td><td>제한 없음</td></tr></table><small>가린 곳 대신 맞아요. 전투 화면에서 보이는 쪽에 달아야 효과가 있어요.</small>`}
const PF={kind:'전체',grade:0};
function buildPalette(){const pal=document.getElementById('palette');pal.innerHTML='';
 const fb=document.createElement('div');fb.className='pfilter';
 const kinds=['전체','소구경','화학','대구경','방패'],grades=[0,1,3,5];
 fb.innerHTML=kinds.map(k=>`<button data-fk="${k}" class="${PF.kind===k?'on':''}">${k}</button>`).join('')+'<span>|</span>'+grades.map(g=>`<button data-fg="${g}" class="${PF.grade===g?'on':''}">${g?g+'성':'모든 등급'}</button>`).join('');
 fb.querySelectorAll('[data-fk]').forEach(b=>b.onclick=()=>{PF.kind=b.dataset.fk;buildPalette()});fb.querySelectorAll('[data-fg]').forEach(b=>b.onclick=()=>{PF.grade=+b.dataset.fg;buildPalette()});
 pal.appendChild(fb);const row=document.createElement('div');row.className='cards';pal.appendChild(row);
 const items=[];for(const k of Object.keys(WKEYS))for(const g of[1,3,5])items.push({k,g,kind:SIM.C.weapons[k].kind});items.push({k:'방패',g:1,kind:'방패'});
 for(const it of items){if(PF.kind!=='전체'&&it.kind!==PF.kind)continue;if(PF.grade&&it.k!=='방패'&&it.g!==PF.grade)continue;
  const d=document.createElement('div');d.className='card g'+it.g;const label=it.k==='방패'?'방패':`${WKEYS[it.k].label} ${it.g}성`;
  d.innerHTML=`<img alt="" src="${THUMBS[it.k]||''}"><b>${label}</b><small>${it.k==='방패'?`막기 ${Math.round(SIM.C.shield.cut*100)}% · 무게 ${SIM.C.shield.wt}`:WKEYS[it.k].sub}</small>`;
  d.addEventListener('pointerdown',e=>{hideTip();startDrag(e,{newKey:it.k,grade:it.g,label})});tipOn(d,()=>it.k==='방패'?sTip():wTip(it.k,it.g,'철갑탄'));row.appendChild(d)}}
// 실제 모습 미리보기: 3D 모델을 따로 찍어 카드 그림으로
const THUMBS={};
function makeThumbs(){const sc=new T.Scene();sc.add(new T.AmbientLight(0xffffff,1.1));const kl=new T.DirectionalLight(0xffffff,2.4);kl.position.set(-4,5,3);sc.add(kl);
 const W=128,H=88,rt=new T.WebGLRenderTarget(W,H),buf=new Uint8Array(W*H*4),c=document.createElement('canvas');c.width=W;c.height=H;const cx=c.getContext('2d');
 const camT=new T.PerspectiveCamera(28,W/H,.1,50);camT.layers.enable(1);
 for(const k of[...Object.keys(WKEYS),'방패']){const g=k==='방패'?mountShield('free'):WKEYS[k].make();sc.add(g);
  const box=new T.Box3().setFromObject(g),ctr=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).length();
  camT.position.set(ctr.x-sz*1.3,ctr.y+sz*.45,ctr.z-sz*.55);camT.lookAt(ctr);
  R3.setRenderTarget(rt);R3.setClearColor(0,0);R3.clear();R3.render(sc,camT);R3.readRenderTargetPixels(rt,0,0,W,H,buf);R3.setRenderTarget(null);
  const img=cx.createImageData(W,H);for(let y=0;y<H;y++)img.data.set(buf.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);cx.clearRect(0,0,W,H);cx.putImageData(img,0,0);THUMBS[k]=c.toDataURL();sc.remove(g)}
 rt.dispose()}
const DEMO3=/[?&](slice|demo)\b/.test(location.search);if(!DEMO3)makeThumbs();buildPalette();   // 옛 조립 화면의 작은 그림은 체험판에서 안 보이므로 안 만듦(켜는 시간 약 1초)
const pray=new T.Raycaster();pray.layers.enable(1);
const isIn=(o,g)=>{for(;o;o=o.parent)if(o===g)return true;return false};
function surfaceAt(cx,cy,skip){const r=cv.getBoundingClientRect();if(cx<r.left||cx>r.right||cy<r.top||cy>r.bottom)return null;
 pray.setFromCamera({x:(cx-r.left)/r.width*2-1,y:-(cy-r.top)/r.height*2+1},cam);
 const movable=[...EQUIP.map(e=>e.g),...SHIELDS];
 return pray.intersectObject(robot,true).find(h=>h.face&&h.object.visible&&h.object.userData.mat!==undefined&&!movable.some(m=>isIn(h.object,m)))||null}
function attach(g,hit,isShield){const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
 const par=isIn(hit.object,legs.g)?legs.g:body.g,wp=hit.point.clone().addScaledVector(n,isShield?.07:.1);
 par.add(g);par.updateMatrixWorld();g.position.copy(par.worldToLocal(wp.clone()));g.rotation.set(0,isShield?-.35:0,0);
 if(isShield){g.updateMatrixWorld(true);const z=SHIELD_SZ.free,mv=[...EQUIP.map(e=>e.g),...SHIELDS,g],sd=n.x>0?1:-1,nx=new T.Vector3(sd,0,0).transformDirection(g.matrixWorld),back=nx.clone().negate();let out=0;   // 큰 방패가 팔·어깨를 파고들지 않게: 판 밑에서 가장 튀어나온 곳만큼 바깥으로
  for(const y of[-.48,-.24,0,.24,.48])for(const d of[-.48,-.24,0,.24,.48]){const o=g.localToWorld(new T.Vector3(0,z.h*y,z.d*d)).addScaledVector(nx,1.1);pray.set(o,back);pray.far=1.1;
   const h=pray.intersectObject(robot,true).find(h=>h.object.visible&&h.object.userData.mat!==undefined&&!mv.some(m=>isIn(h.object,m)));if(h)out=Math.max(out,1.1-h.distance)}
  pray.far=Infinity;if(out>0)g.position.copy(par.worldToLocal(wp.addScaledVector(nx,out+.08)))}}
let DRAG=null,ghost=null;
function startDrag(e,d){e.preventDefault();DRAG=d;if(d.label){ghost=document.createElement('div');ghost.className='ghost';ghost.textContent=d.label;document.body.appendChild(ghost);ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}}
addEventListener('pointermove',e=>{if(!DRAG)return;if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
 if(DRAG.g){const h=surfaceAt(e.clientX,e.clientY);if(h)attach(DRAG.g,h,DRAG.shield)}});
addEventListener('pointerup',e=>{if(!DRAG)return;const d=DRAG;DRAG=null;if(ghost){ghost.remove();ghost=null}const info=document.getElementById('dragInfo');
 if(d.newKey){const h=surfaceAt(e.clientX,e.clientY);if(!h){info.textContent='로봇 몸 위에 놓아 주세요.';return}
  if(d.newKey==='방패'){const g=addShield(null);attach(g,h,true);syncShield();ASM.partIn('shield',g)}
  else{if(EQUIP.length>=4){info.textContent='무기는 4개까지 달 수 있어요.';return}const g=WKEYS[d.newKey].make();g.userData.equip=true;attach(g,h,false);EQUIP.push({key:d.newKey,grade:d.grade||1,ammo:'철갑탄',g});ASM.partIn('weapon',g)}
  info.textContent='붙였어요. 맞는 면적이 바로 다시 계산돼요(오른쪽 막대).';renderEquip();return}
 if(d.g===gun.g)MOUNT=gun.g.parent===body.J.handR?'팔':'어깨';renderEquip();ASM.settle(d.g)});
cv.addEventListener('pointerdown',e=>{if(ARMOR)return;if(window.__asm&&__asm.busy)return;const r=cv.getBoundingClientRect();pray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);
 const movable=[...EQUIP.map(x=>x.g),...SHIELDS],hit=pray.intersectObjects(movable,true)[0];if(!hit)return;
 const g=movable.find(m=>isIn(hit.object,m));e.stopImmediatePropagation();e.preventDefault();hideTip();startDrag(e,{g,shield:SHIELDS.includes(g)});ASM.pick()},{capture:true});
// 3D 로봇에 붙은 부품에 마우스를 올리면 능력치
cv.addEventListener('pointermove',e=>{if(DRAG||pts.size||ARMOR||e.pointerType==='touch')return;const r=cv.getBoundingClientRect();pray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);
 const movable=[...EQUIP.map(x=>x.g),...SHIELDS],hit=pray.intersectObjects(movable,true)[0];if(!hit){hideTip();return}const g=movable.find(m=>isIn(hit.object,m)),eq=EQUIP.find(x=>x.g===g);
 showTip(eq?wTip(eq.key,eq.grade,eq.ammo)+'<small>끌어서 옮길 수 있어요</small>':sTip(),e.clientX,e.clientY)});
cv.addEventListener('pointerleave',hideTip);
/* ── 부위 파손 모습: 3D 부품의 장갑판이 실제로 떨어져 나가 속 뼈대가 드러나고, 그을림이 생김.
   부품마다 조각 구성이 달라서 부서지는 모습도 부품마다 다름. 도트는 같은 3D를 찍어서 만들고,
   맞는 면적(확률)은 멀쩡한 기준 모양으로 계산한 값을 그대로 씀 ── */
const hash=n=>{n=(n^61)^(n>>>16);n=n+(n<<3);n=n^(n>>>4);n=Math.imul(n,0x27d4eb2d);n=n^(n>>>15);return (n>>>0)%1000/1000};
function setDamage(q,lv,eyesOnly,RB){const robot=RB?RB.root:ROBOT0,legs=RB?RB.lg:LEGS0(),legKey=RB?RB.spec.legs:LEGKEY0();const undo=[];const ms=[];robot.traverse(o=>{if(o.isMesh&&!o.userData.detail&&o.userData.mat!==undefined&&o.userData.slot===q&&o.visible&&o.layers.test(bcam.layers))ms.push(o)});
 const BLK=MATS.indexOf('black'),DRK=MATS.indexOf('dark'),VIS=MATS.indexOf('visor');
 const scorch=o=>{undo.push(()=>{o.userData.mat=o.userData._m;o.material=o.userData._mm});o.userData._m=o.userData.mat;o.userData._mm=o.material;o.userData.mat=BLK;o.material=toon.black};
 if(eyesOnly){for(const o of ms)if(o.userData.mat===VIS)scorch(o);return()=>undo.forEach(f=>f())}
 const isGun=q===2||q>=5;if(!ms.length)return()=>{};   // 3D 모델로 덮어 코드 조각이 모두 숨은 칸은 glbDamage3가 맡음
 if(lv>=2&&isGun){ // 무기 완파: 부러져 떨어지고 손잡이 쪽 짧은 동강만 남음
  let root=ms[0];while(root.parent&&!root.userData.equip&&root.parent!==robot)root=root.parent;const o0=root.getWorldPosition(new T.Vector3()),dd=o=>o.getWorldPosition(new T.Vector3()).distanceTo(o0);const keep=ms.slice().sort((a,b)=>dd(a)-dd(b)).slice(0,Math.max(1,Math.round(ms.length*.3)));
  for(const o of ms)if(!keep.includes(o)){o.visible=false;undo.push(()=>o.visible=true)}else scorch(o);return()=>undo.forEach(f=>f())}
 // 큰 조각(장갑판)부터 떨어져 나감: 크기 순위 + 조각 번호로 정해진 무작위
 const vol=o=>{o.geometry.computeBoundingBox();const s=new T.Vector3();o.geometry.boundingBox.getSize(s);const w=new T.Vector3();o.getWorldScale(w);return s.x*w.x*s.y*w.y*s.z*w.z};
 const ranked=ms.map(o=>({o,v:vol(o),r:hash(o.userData.part*7+q)})).sort((a,b)=>b.v-a.v);
 const lose=lv>=2?.6:.3,burn=lv>=2?.55:.3;
 ranked.forEach((e,i)=>{const o=e.o,big=i<Math.ceil(ranked.length*.7);
  if(big&&e.r<lose&&o.userData.mat!==VIS){o.visible=false;undo.push(()=>o.visible=true);
   // 떨어진 자리에 속 뼈대(작고 어두운 골조)와 배관이 드러남
   const fr=piece(o.geometry,'dark',o.parent,o.position.x,o.position.y,o.position.z);fr.rotation.copy(o.rotation);fr.scale.copy(o.scale).multiplyScalar(.58);fr.userData.slot=q;
   const pipe=piece(cyl(.02,.02,.22,6),'red',o.parent,o.position.x,o.position.y,o.position.z);pipe.rotation.set(o.rotation.x+1.2,o.rotation.y,o.rotation.z+.6*(e.r-.5));pipe.scale.copy(o.scale);pipe.userData.slot=q;
   undo.push(()=>{for(const m of[fr,pipe]){m.parent.remove(m);m.traverse(c=>{c.geometry&&c!==fr&&c.geometry.dispose()})}})}
  else if(hash(o.userData.part*13+q+lv)<burn)scorch(o)});
 if(q===3&&lv>=2)for(const o of ms)if(o.userData.mat===VIS&&o.visible)scorch(o);   // 머리 완파: 눈빛 꺼짐
 if(q===1&&lv>=2){const r0=legs.g.rotation.z;legs.g.rotation.z+=legKey==='캐터필러'?.06:.14;undo.push(()=>legs.g.rotation.z=r0)} // 하체 완파: 기울어짐
 return()=>undo.forEach(f=>f())}
// 출전 전에 부위별 파손 모습을 미리 찍어 둠: 멀쩡 1장 + (부위마다 파손·완파) + 머리 눈 꺼짐
function snapAll(){const base=snapSprite();const c=base.c,V={};const slots=new Set(c._slots);slots.delete(0);
 for(const s1 of slots){const q=s1-1;for(const lv of(q===0?[1]:[1,2])){const un=setDamage(q,lv);const sp=snapSprite();un();V[q+'_'+lv]=sp.c}}
 if(slots.has(4)){const un=setDamage(3,0,true);V.eyes=snapSprite().c;un()}
 c._V=V;c._cen={};for(const s1 of slots){let sx=0,sy=0,n=0;for(let i=0;i<c._slots.length;i++)if(c._slots[i]===s1){sx+=i%RES;sy+=(i/RES|0);n++}if(n)c._cen[s1-1]=[sx/n,sy/n,n]}
 c._img=c.getContext('2d').getImageData(0,0,RES,RES);for(const k in V)V[k]._img=V[k].getContext('2d').getImageData(0,0,RES,RES);
 renderPixel();return base}
const HITQ3=['body','legs','weapon','head','shield','weapon2','weapon3','weapon4','ring','armR','armL'],hitQ3=e=>{const q=HITQ3.indexOf(e.sub);return q>=0?q:HITQ3.indexOf(e.part)};   // 부위 번호. 8 포탑 링, 9·10 팔(바디 유형)
const DSLOT=['body','legs','weapon','head','shield','weapon2','weapon3','weapon4'];
function dmgLevels(b){return DSLOT.map(k=>!(b.max[k]>0)||b.hp[k]==null?0:b.hp[k]<=0?2:b.hp[k]/b.max[k]<.5?1:0)}
function spriteFor(w,b){const base=SPR[w];if(!base._V)return base;const lv=dmgLevels(b);const eyes=(b.t.head>0&&Math.sin(S.time*40)>0)&&lv[3]<2;const key=lv.join('')+(eyes?'e':'');
 base._cache=base._cache||{};if(base._cache[key])return base._cache[key];
 const out=document.createElement('canvas');out.width=out.height=RES;const og=out.getContext('2d'),im=new ImageData(new Uint8ClampedArray(base._img.data),RES,RES),d=im.data,b0=base._img.data;
 const apply=src=>{if(!src)return;const s=src._img.data;for(let i=0;i<d.length;i+=4){if(s[i]!==b0[i]||s[i+1]!==b0[i+1]||s[i+2]!==b0[i+2]||s[i+3]!==b0[i+3]){d[i]=s[i];d[i+1]=s[i+1];d[i+2]=s[i+2];d[i+3]=s[i+3]}}};
 lv.forEach((l,q)=>{if(l&&!(q===0&&l===2))apply(base._V[q+'_'+Math.min(l,q===0?1:2)])});if(eyes)apply(base._V.eyes);
 og.putImageData(im,0,0);base._cache[key]=out;return out}
// 부위가 망가진 자리에서 연기·불꽃, 무기가 부러지면 조각이 떨어짐
const lastLv={A:null,B:null};
function dmgFx(w,b,x,y,sc,sz,flip,dt){const base=SPR[w];if(!base._cen||b.dead)return;const lv=dmgLevels(b),prev=lastLv[w]||lv;
 lv.forEach((l,q)=>{const c=base._cen[q];if(!c||!l)return;const px=x+(flip?-1:1)*(c[0]*sc-sz/2),py=y+c[1]*sc;
  if(Math.random()<(l===2?.35:.12)*dt*60)PT.push({k:'smoke',x:px+(Math.random()-.5)*6,y:py,vx:(Math.random()-.5)*10,vy:-18-Math.random()*14,t:0,life:l===2?1.2:.8,r:l===2?3.5:2.5,dark:l===2?1:0});
  if(l===2&&Math.random()<.2*dt*60)PT.push({k:'spark',x:px,y:py,vx:(Math.random()-.5)*90,vy:-40-Math.random()*60,t:0,life:.35});
  if(l===2&&(q===1||q===0)&&Math.random()<.1*dt*60)PT.push({k:'fire',x:px+(Math.random()-.5)*8,y:py,vx:0,vy:-22,t:0,life:.4,r:2.5});
  if(l===2&&prev[q]<2&&(q===2||q>=4)){ // 방금 부러짐: 그 부위 도트만 오려서 조각으로 떨어뜨림
   const m=document.createElement('canvas');m.width=m.height=RES;const mg=m.getContext('2d'),im=mg.createImageData(RES,RES);for(let i=0;i<base._slots.length;i++)if(base._slots[i]===q+1){for(let k=0;k<4;k++)im.data[i*4+k]=base._img.data[i*4+k]}mg.putImageData(im,0,0);
   const n=3,cs=RES/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){let has=false;for(let yy=j*cs|0;yy<(j+1)*cs&&!has;yy++)for(let xx=i*cs|0;xx<(i+1)*cs;xx++)if(im.data[(yy*RES+xx)*4+3]){has=true;break}if(!has)continue;
    const lx=(i+.5)*cs*sc-sz/2;DEB.push({sp:m,sx:i*cs,sy:j*cs,cs,size:cs*sc,x:x+(flip?-lx:lx),y:y+(j+.5)*cs*sc,flip,vx:(flip?-1:1)*(40+Math.random()*80),vy:-80-Math.random()*60,rot:0,vr:(Math.random()-.5)*10,floor:botY(b)+2+Math.random()*6})}
   boomAt(px,py,12);shake=Math.max(shake,.25)}});
 lastLv[w]=lv}
let DEB=[];
function drawDeb(dt){for(const c of DEB){if(!c.rest){c.vy+=420*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.rot+=c.vr*dt;if(c.y>=c.floor){c.y=c.floor;if(Math.abs(c.vy)<60)c.rest=1;else{c.vy*=-.35;c.vx*=.5;c.vr*=.5}}}
 bx.save();bx.translate(c.x,c.y);bx.rotate(c.rot);if(c.flip)bx.scale(-1,1);bx.drawImage(c.sp,c.sx,c.sy,c.cs,c.cs,-c.size/2,-c.size/2,c.size,c.size);if(c.rest){bx.globalAlpha=.3;bx.fillStyle='#0c131d';bx.fillRect(-c.size/2,-c.size/2,c.size,c.size)}bx.restore()}}
/* 상대 3종: 같은 3D 부품을 다른 조합·도색으로 찍어서 도트로 */
const ENEMY={
 철벽:{label:'철벽',desc:'캐터필러 · 중장갑 140mm · 천둥포(대구경) · 거리 유지 카이팅',b:{legs:'캐터필러',body:'중장갑',weapon:'대포',ammo:'철갑탄',shield:null,chip:'카이팅'},paint:{주색:['#d8d2c0','#9c957f','#5f5a4a','#2e2b22'],보조색:['#6b5a3a','#4a3d26','#2f2718','#17130c']}},
 돌격기사:{label:'돌격 기사',desc:'이족 · 경량 · 한손검 + 무기 앞 방패 · 돌격 파쇄',b:{legs:'이족',body:'경량',weapon:'검',ammo:'철갑탄',shield:'weapon',chip:'돌격'},paint:{주색:['#f2f2f6','#b9bccb','#7a7e92','#3a3c4a'],보조색:['#8e2a3a','#651d29','#41131b','#21090d']}},
 부식사수:{label:'부식 사수',desc:'이족 · 표준 60mm · 부식포(화학) · 무기 먼저 노림',b:{legs:'이족',body:'표준',weapon:'부식포',ammo:'철갑탄',shield:null,chip:'무기'},paint:{주색:['#cfe8c0','#8fb57c','#56784a','#2a3c24'],보조색:['#3f4a2a','#2b331c','#1c2112','#0e1109']}}};
let ENEMY_K='철벽';
{const eb=document.getElementById('enemyBtns');for(const k in ENEMY){const b=document.createElement('button');b.className='enemy';b.dataset.k=k;b.innerHTML=`${ENEMY[k].label}<small>${ENEMY[k].desc}</small>`;b.onclick=()=>{ENEMY_K=k;eb.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.k===k))};eb.appendChild(b)}
 eb.querySelector('button').classList.add('on')}
function snapSprite(){renderPixel();const c=document.createElement('canvas');c.width=c.height=RES;c.getContext('2d').drawImage(pixC,0,0);c._slots=SLOTMAP.slice();c._vis=VISMAP.slice();const a=AREA.slice(),t=a.reduce((x,y)=>x+y,0)||1;return{c,area:a.map(v=>v/t)}}
function myBuild(){return{legs:legKey,body:BODY,weapon:EQUIP[0].key,weapons:EQUIP.map(e=>({key:e.key,grade:e.grade,ammo:e.ammo||'철갑탄'})),ammo:EQUIP[0].ammo||'철갑탄',shield:SHIELDS.length?'free':null,shields:SHIELDS.length,extra:EXTRA,headGrade:HEADG,chip:CHIP,mountOff:(gun.g.parent!==body.J.handR&&gun.g.parent!==body.J.elR)?Math.min(1,Math.abs(gun.g.position.x)):0}}
function captureEnemy(E){const keep={legs:legKey,body:BODY,mount:MOUNT,ramp:{white:RAMP.white,blue:RAMP.blue},walking,gunT:saveT(gun.g)};
 SHIELDS.forEach(g=>g.visible=false);EQUIP.slice(1).forEach(e=>e.g.visible=false);const n0=SHIELDS.length;
 walking=false;setLegs(E.b.legs);setBody(E.b.body);if(E.b.shield)addShield(E.b.shield);setMount('팔');setPaint(E.paint);
 if(E.b.weapon==='검')gun.g.visible=false;if(E.b.weapon==='대포')gun.g.scale.multiplyScalar(1.5);
 legs.update(0,false,0);const sp=snapAll();
 gun.g.visible=true;setPaint({주색:keep.ramp.white,보조색:keep.ramp.blue});setLegs(keep.legs);setBody(keep.body);for(const g of SHIELDS.splice(n0))g.parent&&g.parent.remove(g);SHIELDS.forEach(g=>g.visible=true);syncShield();MOUNT=keep.mount;loadT(gun.g,keep.gunT);EQUIP.slice(1).forEach(e=>e.g.visible=true);applySize();walking=keep.walking;showStats();return sp}
/* 전투 화면 */
const bcv=document.getElementById('bcv'),bx=bcv.getContext('2d');bx.imageSmoothingEnabled=false;
let S=null,SPR={},FX=[],FL=[],speed=1,simAcc=0,ordSlow=0,lastFloat={A:0,B:0},flashT={A:0,B:0},evIdx=0,bLast=0,hudT=0,shake=0;
const X=x=>40+x/SIM.C.arena*400,GY=200;
function startBattle(){if(teamStars().reduce((a,b)=>a+b,0)>SIM.STARS.budget*3)return;if(TORSO)document.getElementById('torsoBtn').click();body.g.rotation.y=0;
 BATTLE=true;TEAM[CUR]=snapBuild();
 // 내 3대를 차례로 3D에 올려 도트로 찍고, 상대 3대도 찍음
 const my=TEAM.map((t,i)=>{loadBuild(t);const sp=snapAll();return{name:(i+1)+'호',build:{...buildOf(t),area:sp.area},spr:sp.c,hp:null,dead:false}});loadBuild(TEAM[CUR]);
 const order=[ENEMY_K,...Object.keys(ENEMY).filter(k=>k!==ENEMY_K)];
 const en=order.map(k=>{const sp=captureEnemy(ENEMY[k]);return{key:k,name:ENEMY[k].label,build:{...ENEMY[k].b,area:sp.area,headGrade:3},spr:sp.c,hp:null,dead:false}});
 M={my,en,ia:CUR,ib:0,round:0,log:[]};startRound()}
let M=null;
function applyHp(bot,hp){if(!hp)return;for(const k in hp){if(bot.hp[k]==null)continue;bot.hp[k]=Math.min(bot.max[k],hp[k]);if(bot.hp[k]<=0){bot['lost_'+k]=1;if(k==='weapon')bot.st.weaponLost=true}}}
function startRound(){M.round++;const a=M.my[M.ia],b=M.en[M.ib];ENEMY_K=b.key;
 S=SIM.create(a.build,b.build);applyHp(S.A,a.hp);applyHp(S.B,b.hp);SPR={A:a.spr,B:b.spr};FX=[];FL=[];PT=[];DEB=[];lastLv.A=lastLv.B=null;KILL=null;FASTEND=false;evIdx=0;shake=0;simAcc=0;
 startIntro(M.lastA!==M.ia,M.lastB!==M.ib);M.lastA=M.ia;M.lastB=M.ib;
 document.getElementById('bTitle').textContent=`${M.round}라운드 · ${a.name} 대 ${b.name}`;
 document.getElementById('bResult').style.display='none';document.getElementById('battle').classList.add('open');
 updOrd();bLast=performance.now();if(!LOOP){LOOP=true;requestAnimationFrame(bFrame)}}
const TEAMDOTS=list=>list.map((r,i)=>r.dead?'✕':'●').join(' ');
function roundEnd(){const a=M.my[M.ia],b=M.en[M.ib];a.hp={...S.A.hp};b.hp={...S.B.hp};if(S.A.dead)a.dead=true;if(S.B.dead)b.dead=true;
 M.log.push(`${M.round}R ${a.name} 대 ${b.name}: ${S.A.dead&&S.B.dead?'둘 다 파괴':S.B.dead?b.name+' 파괴':S.A.dead?a.name+' 파괴':'시간 끝(파손은 남음)'}`);
 const myLeft=M.my.filter(r=>!r.dead).length,enLeft=M.en.filter(r=>!r.dead).length;
 if(!myLeft||!enLeft||M.round>=12){let won=enLeft===0&&myLeft>0;if(myLeft&&enLeft){const f=l=>l.reduce((s,r)=>s+(r.dead?0:r.hp.body/(r.build.body?SIM.C.bodies[r.build.body].hp:1)),0);won=f(M.my)>=f(M.en)}showResult(won);return}
 showPit()}
// 정비: 교체 또는 수리 중 하나(라운드마다 직접 고름). 상대 AI도 고름
function enemyPit(){const b=M.en[M.ib];if(b.dead){M.ib=M.en.findIndex(r=>!r.dead);return `상대가 ${M.en[M.ib].name}을(를) 내보냈어요`}
 const others=M.en.map((r,i)=>[r,i]).filter(([r,i])=>!r.dead&&i!==M.ib);const ratio=b.hp.body/SIM.C.bodies[b.build.body].hp;
 if(ratio<.35&&others.length){M.ib=others[0][1];return `상대가 ${M.en[M.ib].name}(으)로 교체했어요`}
 const mx=SIM.create(b.build,b.build).A.max;let best=null,bl=0;for(const k in b.hp){if(mx[k]==null||k==='body'&&b.hp.body<=0)continue;const lost=mx[k]-b.hp[k];if(lost>bl){bl=lost;best=k}}
 if(best){const heal=bl*(b.hp[best]<=0?.2:.4);b.hp[best]+=heal;return `상대가 ${b.name}의 ${SIM.PART_KO[best]}를 수리했어요(+${Math.round(heal)})`}return '상대는 그대로 나와요'}
function showPit(){updOrd();drawHud();const a=M.my[M.ia],rs=SIM.reasons(S,'A'),el=document.getElementById('bResult');el.style.display='block';
 const maxOf=r=>SIM.create(r.build,r.build).A.max;
 const card=(r,i,cur)=>{const mx=maxOf(r),bar=k=>`<div class="mini" title="${SIM.PART_KO[k]}"><i style="width:${Math.max(0,r.hp?r.hp[k]/mx[k]:1)*100}%"></i></div>`;
  return `<div class="rb ${cur?'cur':''} ${r.dead?'dead':''}"><b>${r.name}${r.dead?' (파괴)':cur?' (방금 싸움)':''}</b>${['body','legs','weapon','head'].map(k=>`<small>${SIM.PART_KO[k]}</small>${bar(k)}`).join('')}${!r.dead&&!cur?`<button data-swap="${i}">${a.dead?'이 로봇 내보내기':'교체하기'}</button>`:''}</div>`};
 let rep='';if(!a.dead){const mx=maxOf(a);rep='<div class="btns"><b>또는 수리 (부위 1곳, 잃은 내구도의 40%, 완파는 20%)</b>'+Object.keys(a.hp).filter(k=>mx[k]!=null&&a.hp[k]<mx[k]&&!(k==='body'&&a.hp.body<=0)).map(k=>{const lost=mx[k]-a.hp[k],h=Math.round(lost*(a.hp[k]<=0?.2:.4));return `<button data-rep="${k}">${SIM.PART_KO[k]} +${h}</button>`}).join('')+'</div>'}
 el.innerHTML=`<h2>${M.round}라운드 끝 · ${M.log[M.log.length-1].split(': ')[1]}</h2><small>내 팀 ${TEAMDOTS(M.my)} · 상대 팀 ${TEAMDOTS(M.en)}</small>
 <div class="rcards">${rs.slice(0,2).map(r=>`<div class="rc ${r.bad?'':'good'}"><b>${r.bad?'아쉬운 점':'잘한 점'} · ${r.title}</b><p>${r.tip}</p></div>`).join('')}</div>
 <h3>정비 · 교체나 수리 중 하나만 골라요</h3><div class="pit">${M.my.map((r,i)=>card(r,i,i===M.ia)).join('')}</div>${rep}<p id="pitMsg"></p>`;
 const go=msg=>{const em=enemyPit();el.querySelector('#pitMsg').textContent=msg+' · '+em;el.querySelectorAll('button').forEach(b=>b.disabled=true);setTimeout(startRound,1100)};
 el.querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{M.ia=+b.dataset.swap;go(`${M.my[M.ia].name}을(를) 내보내요`)});
 el.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{const k=b.dataset.rep,mx=maxOf(a),lost=mx[k]-a.hp[k];a.hp[k]+=lost*(a.hp[k]<=0?.2:.4);go(`${a.name}의 ${SIM.PART_KO[k]}를 수리했어요`)});
 if(a.dead&&M.my.filter(r=>!r.dead).length===1){const i=M.my.findIndex(r=>!r.dead);M.ia=i;go(`남은 ${M.my[i].name}이(가) 나가요`)}
 el.scrollIntoView({behavior:'smooth',block:'nearest'})}
document.getElementById('goBtn').onclick=startBattle;
document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{speed=+b.dataset.sp;document.querySelectorAll('[data-sp]').forEach(x=>x.classList.toggle('on',x===b))});
document.getElementById('bSkip').onclick=()=>{if(!S)return;if(CINE&&CINE.kind==='kill'){skipCine();return}CINE=null;if(!KILL)FASTEND=true;while(!S.over){SIM.aiOrders(S,'B');SIM.step(S)}};
document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(S&&!S.over&&SIM.order(S,'A',b.dataset.o)){float('A',b.dataset.o+'!','#fff',1);updOrd();if(speed>1)ordSlow=1.5}});
function updOrd(){const n=S?S.A.ordersLeft:3;document.getElementById('ordLeft').textContent=`남은 횟수 ${n}`;document.querySelectorAll('[data-o]').forEach(b=>b.disabled=!S||S.over||n<=0)}
const FY0=160,FY1=228;const yOf=y=>FY0+y/SIM.C.depth*(FY1-FY0);function botY(b){return yOf(b.y)}const dScale=b=>.82+.3*b.y/SIM.C.depth;
function float(who,txt,col,big){const b=S[who];const now=S.time;if(!big&&now-lastFloat[who]<.14)return;lastFloat[who]=now;
 FL.push({x:X(b.x)+(Math.random()*16-8),y:botY(b)-70-Math.random()*18,txt,col,t:0,big})}
const RES_TXT={cover:['엄폐','#c8c8d0'],bounce:['튕김','#c8c8d0'],block:['막음','#6fb6ff'],dodge:['빗나감','#9a90b0'],miss:null};
function handleEvents(){
 for(;evIdx<S.events.length;evIdx++){const e=S.events[evIdx];
  if(e.type==='shot'){const tgt=e.who==='A'?'B':'A';FX.push({...e,tgt,born:S.time});}
  else if(e.type==='weak'){float(e.who,'약점: '+wkTxt(e.txt),'#ffd21f',1);shake=.25}
  else if(e.type==='broken'){float(e.who,SIM.PART_KO[e.part]+' 파괴','#ff5a4a',1);shake=.3}
  else if(e.type==='reload'){float(e.who,'재장전','#ff9a1f',1)}
  else if(e.type==='counter'){float(e.who,e.txt||'카운터!','#5fe0d0',1);shake=.15}
  else if(e.type==='backblast'){float(e.who,'후폭풍 막힘','#ff9a1f',1)}
  else if(e.type==='coverBroken'){shake=.2}
  else if(e.type==='order'&&e.who==='B'){float('B',e.kind+'!','#fff',1)}}}
function arrive(f){if(!f.res||f.res==='miss')return;if(f.side&&f.side!=='정면'&&(f.res==='pen'||f.res==='bounce'||f.res==='chem'))float(f.tgt,f.side+'!','#ff9a1f',1);if(f.push>.5)float(f.tgt,'밀림','#ffb347',0);
 if(f.res==='pen'||f.res==='chem'){float(f.tgt,String(Math.round(f.dmg)),f.res==='chem'?'#a8ff9a':'#ffffff',f.dmg>=10);flashT[f.tgt]=.06;if(f.dmg>=10)shake=Math.max(shake,.12)}
 else{const r=RES_TXT[f.res];if(r)float(f.tgt,r[0],r[1],f.res==='block')}}
/* ── 등장·파괴 장면 (전투 계산은 멈추고 그림만 움직임). 누르면 건너뛰기, ×2·×4에서는 그만큼 짧게 ── */
let CINE=null,KILL=null,PT=[],FASTEND=false;
const ease=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3);
const cineRate=()=>speed>1?speed:1;

/* ── 대사 컷인: 아래 대화 상자에 얼굴 그림 + 한마디. 조종사가 없으니 말하는 사람은 양쪽 정비감독 ── */
const MY_LINE={who:'우리 정비감독',kill:['좋아, 한 대 잡았다!','정비한 보람이 있네!','그대로 밀어붙여!']};
const ENEMY_LINE={철벽:{who:'철벽 팀 정비감독',intro:'이 장갑, 뚫을 수 있으면 뚫어 봐.',kill:'느려도 한 방이면 충분하지.',win:'전멸이다. 장갑부터 다시 생각해 와.',face:['#d8d2c0','#6b5a3a','#ff9a1f']},
 돌격기사:{who:'돌격 기사 팀 정비감독',intro:'방패 들고 바로 붙는다!',kill:'가까이 오면 끝이라고 했지?',win:'우리 칼이 더 빨랐어.',face:['#f2f2f6','#8e2a3a','#7fe8ff']},
 부식사수:{who:'부식 사수 팀 정비감독',intro:'관제 모듈부터 녹여 주지.',kill:'눈이 멀면 아무것도 못 해.',win:'관제 모듈 보호를 잊었군.',face:['#cfe8c0','#3f4a2a','#a8ff9a']}};
function introLineA(a){const l=a.build.legs;return l==='캐터필러'?'천천히 가도 돼. 장갑을 믿어!':l==='4족'?'자세 낮추고, 정확하게 노려!':'가볍게 착지! 붙어서 쏘고 빠지자.'}
// 얼굴 그림(임시): 코드로 그린 16×16 도트. 내 쪽=호박색 모자와 헤드셋, 상대=팀 색 헬멧과 바이저
function drawFace(x,y,sz,w){const u=sz/16,R=(cx,cy,cw,ch,c)=>{bx.fillStyle=c;bx.fillRect(x+cx*u,y+cy*u,cw*u,ch*u)};
 R(0,0,16,16,'#0a141f');
 if(w==='A'){R(4,5,8,8,'#e8b892');R(3,3,10,3,'#f2b134');R(2,5,2,1,'#f2b134');R(3,2,8,1,'#c98a12');R(5,8,2,1,'#1b222b');R(9,8,2,1,'#1b222b');R(6,11,4,1,'#9a5a4a');R(2,6,1,4,'#2c4a63');R(13,6,1,4,'#2c4a63');R(12,9,2,1,'#7fe8ff');R(3,13,10,3,'#2c4a63');R(7,13,2,3,'#f2b134')}
 else{const f=ENEMY_LINE[ENEMY_K].face;R(3,2,10,10,f[0]);R(2,4,1,6,f[1]);R(13,4,1,6,f[1]);R(4,6,8,2,'#0c131d');R(5,6,2,1,f[2]);R(9,6,2,1,f[2]);R(5,9,6,3,'#cfa07e');R(6,10,4,1,'#5a2e24');R(3,1,10,1,f[1]);R(3,13,10,3,f[1]);R(7,13,2,3,f[0])}
 bx.strokeStyle=w==='A'?'#7fe8ff':'#ff5a4a';bx.lineWidth=1;bx.strokeRect(x+.5,y+.5,sz-1,sz-1)}
function talk(w,txt,t,len){const W=480,H=240,bh=46,y=24,a=Math.min(1,t/.15,(len-t)/.15);if(a<=0)return;bx.globalAlpha=a;
 const left=w==='A',fx=left?12:W-12-40;bx.fillStyle='rgba(8,14,22,.92)';bx.fillRect(8,y,W-16,bh);bx.fillStyle=left?'#7fe8ff':'#ff5a4a';bx.fillRect(8,y,W-16,1);
 drawFace(fx,y+3,40,w);const tx=left?60:20;bx.textAlign='left';
 bx.font='10px "IBM Plex Sans KR",sans-serif';bx.fillStyle=left?'#7fe8ff':'#ff5a4a';bx.fillText(left?MY_LINE.who:ENEMY_LINE[ENEMY_K].who,tx,y+14);
 const n=Math.floor(Math.max(0,t-.1)*28);bx.font='600 13px "IBM Plex Sans KR",sans-serif';bx.fillStyle='#eef6fc';bx.fillText('「'+txt.slice(0,n)+(n<txt.length?'':'」'),tx,y+33);bx.globalAlpha=1}
function startIntro(newA,newB){const a=M.my[M.ia],b=M.en[M.ib];const st=bd=>{try{return SIM.starsOf(bd)}catch(e){return '?'}};
 const seq=[];let cur=.1;if(newA){seq.push({w:'A',t0:cur});cur+=1.4}if(newB){seq.push({w:'B',t0:cur});cur+=1.4}
 CINE={kind:'intro',t:0,dur:cur+1.3,banner:cur+.4,seq,newA,newB,landed:{},
  lines:seq.map(q=>({w:q.w,t0:q.t0+.95,t1:q.t0+2.1,txt:q.w==='A'?introLineA(a):ENEMY_LINE[b.key].intro})),
  plA:`${a.name} · ${a.build.legs}·${a.build.body} · ${st(a.build)}성`,plB:`${b.name} · ${b.build.legs}·${b.build.body||''} · ${st(b.build)}성`}}
// 각 로봇의 등장 위치 보정: 이족=하늘에서 낙하 착지, 캐터필러=옆에서 굴러 들어옴, 4족=옆에서 뛰어 들어옴
function introOff(w,b){const o={dx:0,dy:0,fy:0,hide:false,a:1};if(!CINE||CINE.kind!=='intro')return o;
 const q=CINE.seq.find(q=>q.w===w);if(!q)return o;const t0=q.t0,len=1.0,p=(CINE.t-t0)/len;
 if(p<=0){o.hide=true;return o}const e=ease(p),side=w==='A'?-1:1,legs=b.b.legs;
 if(legs==='캐터필러'){o.dx=side*(1-e)*260;if(p<1&&Math.random()<.5)PT.push({k:'smoke',x:X(b.x)+o.dx-side*-1*0+side*18,y:botY(b)-8,vx:side*20,vy:-12,t:0,life:.7,r:4})}
 else if(legs==='4족'){o.dx=side*(1-e)*200;o.dy=-Math.sin(Math.min(1,p)*Math.PI)*60}
 else{const q=Math.min(1,p/.7);o.dy=-(1-q*q)*230;if(q>=1&&p<1.05)o.dy=Math.sin((p-.7)/.35*Math.PI)*4}
 if(p>=.7&&legs!=='캐터필러'&&!CINE.landed[w]){CINE.landed[w]=1;shake=.35;for(let i=0;i<14;i++){const s=i<7?-1:1;PT.push({k:'smoke',x:X(b.x)+s*Math.random()*20,y:botY(b),vx:s*(30+Math.random()*50),vy:-Math.random()*14,t:0,life:.8,r:3+Math.random()*3})}}
 return o}
function startKill(){const dead=['A','B'].filter(w=>S[w].dead);if(!dead.length)return false;
 const lastA=S.A.dead&&M.my.filter((r,i)=>!r.dead&&i!==M.ia).length===0,lastB=S.B.dead&&M.en.filter((r,i)=>!r.dead&&i!==M.ib).length===0,fin=lastA||lastB;
 const killer=S.A.dead&&!S.B.dead?'B':'A',kind=(S[killer].w&&S[killer].w.kind)||'소구경';const boom=fin?1.1:.55;KILL={kind,w:dead,t:0,dur:fin?4.2:2.8,boom,fin,won:lastB&&!lastA,chunks:[],booms:(fin?6:2)+(kind==='소구경'?3:0),done:0};
 const el=ENEMY_LINE[M.en[M.ib].key];KILL.line=S.B.dead&&!S.A.dead?{w:'A',txt:lastB?'끝났다! 우리 팀 승리야!':MY_LINE.kill[M.round%MY_LINE.kill.length]}:S.A.dead&&!S.B.dead?(lastA?{w:'B',txt:el.win}:{w:'B',txt:el.kill}):{w:'A',txt:'둘 다 쓰러졌어... 다음 기체 준비!'};CINE=KILL;FX=[];
 for(const w of dead){const b=S[w],sp=spriteFor(w,b),sc=96/RES*dScale(b),sz=RES*sc,x=X(b.x),y=botY(b)-RES*.86*sc,flip=Math.cos(b.hT)<0,n=4,cs=RES/n;
  let data=null;try{data=sp.getContext('2d').getImageData(0,0,RES,RES).data}catch(e){}
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){let filled=!data;if(data)for(let yy=j*cs;yy<(j+1)*cs&&!filled;yy+=2)for(let xx=i*cs;xx<(i+1)*cs;xx+=2)if(data[(yy*RES+xx)*4+3]>0){filled=true;break}
   if(!filled)continue;const lx=(i+.5)*cs*sc-sz/2;KILL.chunks.push({w,sp,sx:i*cs,sy:j*cs,cs,size:cs*sc,x:x+(flip?-lx:lx),y:y+(j+.5)*cs*sc,flip,vx:(flip?-1:1)*(lx/sz)*160+(Math.random()-.5)*120,vy:(-60-Math.random()*120)*(b.b.legs==='캐터필러'&&j<2?1.8:1),rot:0,vr:(Math.random()-.5)*12,floor:botY(b)+Math.random()*6})}}
 return true}
function killTick(dt){const k=KILL;if(!k)return;const pt=k.t;k.t=Math.min(k.dur,k.t+dt);
 // 터지기 전: 불꽃·작은 폭발이 이어짐
 for(const w of k.w){const b=S[w];const x=X(b.x),y=botY(b)-40;
  if(k.t<k.boom){if(Math.random()<.5)PT.push({k:'spark',x:x+(Math.random()-.5)*30,y:y+(Math.random()-.5)*40,vx:(Math.random()-.5)*160,vy:-Math.random()*140,t:0,life:.4});
   const step=k.boom/k.booms;if(Math.floor(pt/step)<Math.floor(k.t/step))boomAt(x+(Math.random()-.5)*34,y+(Math.random()-.5)*36,(k.kind==='소구경'?7:10)+Math.random()*6,k.kind)}
  if(pt<k.boom&&k.t>=k.boom){boomAt(x,y,(k.fin?42:30)*(k.kind==='대구경'?1.35:1),k.kind);if(k.kind==='대구경')setTimeout(()=>boomAt(x+12,y-10,22,k.kind),120);shake=k.fin?.6:.45;for(let i=0;i<24;i++)PT.push({k:'spark',x,y,vx:(Math.random()-.5)*320,vy:-Math.random()*260,t:0,life:.7})}
  if(k.t>k.boom&&Math.random()<.35)PT.push({k:'smoke',x:x+(Math.random()-.5)*20,y:botY(b)-6,vx:(Math.random()-.5)*8,vy:-26-Math.random()*20,t:0,life:1.6,r:4+Math.random()*4,dark:1})}
 if(k.t>=k.boom)for(const c of k.chunks){if(c.rest)continue;c.vy+=420*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.rot+=c.vr*dt;if(c.y>=c.floor){c.y=c.floor;if(Math.abs(c.vy)<60){c.rest=1}else{c.vy*=-.35;c.vx*=.5;c.vr*=.5}}}}
function boomAt(x,y,r,kind){PT.push({k:'boom',x,y,r,t:0,life:.45,chem:kind==='화학'});for(let i=0;i<6;i++)PT.push({k:'smoke',x:x+(Math.random()-.5)*r,y:y+(Math.random()-.5)*r*.6,vx:(Math.random()-.5)*30,vy:-20,t:0,life:1,r:r*.25,dark:1})}
function drawPT(dt){PT=PT.filter(p=>{p.t+=dt;if(p.t>p.life)return false;const f=p.t/p.life;
 if(p.k==='boom'){const r=p.r*(.4+f*.9);bx.globalAlpha=1-f;bx.fillStyle=f<.25?'#fff6d8':p.chem?'#a8ff9a':'#ffb347';bx.beginPath();bx.arc(p.x,p.y,r,0,7);bx.fill();bx.fillStyle=f<.25?(p.chem?'#d8ffc8':'#ffd36a'):p.chem?'#3fbf4a':'#ff5a4a';bx.beginPath();bx.arc(p.x,p.y,r*.6,0,7);bx.fill();bx.globalAlpha=1;return true}
 p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(p.k==='fire'){bx.globalAlpha=1-f;bx.fillStyle=f<.4?'#ffe27a':'#ff7a2a';bx.fillRect(p.x-p.r*(1-f),p.y-p.r*(1-f),p.r*2*(1-f)+1,p.r*2*(1-f)+1);bx.globalAlpha=1;return true}
 if(p.k==='spark'){p.vy+=380*dt;bx.fillStyle=f<.5?'#fff3b0':'#ff9a1f';bx.fillRect(p.x,p.y,2,2);return true}
 bx.globalAlpha=(1-f)*(p.dark?.55:.4);bx.fillStyle=p.dark?'#1b222b':'#9fb3c4';bx.beginPath();bx.arc(p.x,p.y,p.r*(1+f*1.5),0,7);bx.fill();bx.globalAlpha=1;return true})}
function drawChunks(){if(!KILL||KILL.t<KILL.boom)return;for(const c of KILL.chunks){bx.save();bx.translate(c.x,c.y);bx.rotate(c.rot);if(c.flip)bx.scale(-1,1);
 bx.drawImage(c.sp,c.sx,c.sy,c.cs,c.cs,-c.size/2,-c.size/2,c.size,c.size);if(c.rest){bx.globalAlpha=.35;bx.fillStyle='#0c131d';bx.fillRect(-c.size/2,-c.size/2,c.size,c.size)}bx.restore()}}
// 화면 위 글자·검은 띠 (흔들림 없이)
function drawCineOverlay(){const W=480,H=240;if(!CINE&&!KILL)return;const c=CINE||KILL;const t=c.t;
 if(c.kind==='intro'){const bar=Math.min(1,t/.25,(c.dur-t)/.25)*22;bx.fillStyle='#05090f';bx.fillRect(0,0,W,bar);bx.fillRect(0,H-bar,W,bar);
  const plate=(txt,side,t0)=>{const p=ease((t-t0)/.35);if(t<t0)return;const w=200,x=side<0?-w+p*(w+12):W-p*(w+12),y=side<0?80:108;
   bx.fillStyle='rgba(12,19,29,.9)';bx.fillRect(x,y,w,24);bx.fillStyle=side<0?'#7fe8ff':'#ff5a4a';bx.fillRect(side<0?x:x+w-3,y,3,24);
   bx.font='12px "Orbit","IBM Plex Sans KR",sans-serif';bx.textAlign=side<0?'left':'right';bx.fillStyle='#eef6fc';bx.fillText(txt,side<0?x+10:x+w-10,y+16)};
  for(const q of c.seq)plate(q.w==='A'?c.plA:c.plB,q.w==='A'?-1:1,q.t0+.25);
  for(const l of c.lines)if(t>=l.t0&&t<l.t1)talk(l.w,l.txt,t-l.t0,l.t1-l.t0);
  const rt=c.banner;if(t>rt){const p=Math.min(1,(t-rt)/.9);bx.globalAlpha=Math.min(1,p*4,(1-p)*4);bx.textAlign='center';bx.font='22px "Orbit","IBM Plex Sans KR",sans-serif';bx.lineWidth=4;bx.strokeStyle='#05090f';
   const s=p<.5?`${M.round}라운드`:'전투 개시';bx.strokeText(s,W/2,H/2+8);bx.fillStyle=p<.5?'#eef6fc':'#f2b134';bx.fillText(s,W/2,H/2+8);bx.globalAlpha=1}
 }else{const k=c;if(k.t<.12){bx.fillStyle=`rgba(255,255,255,${.7*(1-k.t/.12)})`;bx.fillRect(0,0,W,H)}
  if(k.t<k.boom){bx.fillStyle=`rgba(120,10,0,${.18*Math.sin(k.t*30)**2})`;bx.fillRect(0,0,W,H)}
  const bar=Math.min(1,k.t/.2)*(k.fin?26:16);bx.fillStyle='#05090f';bx.fillRect(0,0,W,bar);bx.fillRect(0,H-bar,W,bar);
  if(k.t>k.boom){const p=(k.t-k.boom);const sc=1+Math.max(0,.3-p)*2;bx.save();bx.translate(W/2,H/2-12);bx.scale(sc,sc);bx.textAlign='center';bx.lineWidth=5;bx.strokeStyle='#05090f';
   const who=k.w.map(w=>w==='A'?M.my[M.ia].name:M.en[M.ib].name).join(' · ');
   bx.font='26px "Orbit","IBM Plex Sans KR",sans-serif';const big=k.fin?(k.won?'상대 팀 전멸':'내 팀 전멸'):'파괴';bx.strokeText(big,0,0);bx.fillStyle=k.fin?(k.won?'#f2b134':'#ff5a4a'):'#ff5a4a';bx.fillText(big,0,0);
   bx.font='12px "IBM Plex Sans KR",sans-serif';bx.lineWidth=3;bx.strokeText(who+' 파괴',0,20);bx.fillStyle='#eef6fc';bx.fillText(who+' 파괴',0,20);bx.restore()}
  if(k.t>k.boom+.25&&k.line)talk(k.line.w,k.line.txt,k.t-k.boom-.25,k.dur-k.boom)}
 if(CINE){bx.textAlign='right';bx.font='10px "IBM Plex Sans KR",sans-serif';bx.fillStyle='rgba(216,230,242,.6)';bx.fillText('화면을 누르면 건너뛰기',W-8,H-6)}}
function skipCine(){if(!CINE)return;if(CINE.kind==='intro'){CINE=null}else{const k=KILL;const dt=1/60;while(k.t<k.dur){killTick(dt)}PT=[];CINE=null}}
bcv.addEventListener('pointerdown',()=>skipCine());
let LOOP=false;
function bFrame(now){
 if(!BATTLE||!S){LOOP=false;return}LOOP=true;const dt=Math.min(.1,(now-bLast)/1000);bLast=now;
 // 배속: 남는 시간을 모아 두어 ×½도 끊김 없이 흐름. 이동 지시 직후 1.5초는 ×1로 내려 결과를 보여줌
 if(CINE){const r=cineRate();if(CINE.kind==='intro'){CINE.t+=dt*r;if(CINE.t>=CINE.dur)CINE=null}else{killTick(dt*r);if(KILL.t>=KILL.dur)CINE=null}}
 else if(!S.over){ordSlow=Math.max(0,ordSlow-dt);const sp=ordSlow>0?Math.min(speed,1):speed;simAcc+=dt*sp;while(simAcc>=SIM.C.dt&&!S.over){simAcc-=SIM.C.dt;SIM.aiOrders(S,'B');SIM.step(S)}}
 handleEvents();drawBattle(dt);hudT-=dt;if(hudT<=0){hudT=.1;drawHud()}
 if(S.over&&!S.shown&&!CINE){if(!KILL&&!FASTEND&&startKill()){}else{S.shown=1;setTimeout(roundEnd,KILL&&!FASTEND?250:700)}}
 requestAnimationFrame(bFrame)}
function drawBattle(dt){
 const W=480,H=240;bx.save();if(KILL){const k=KILL,z=1+.4*Math.min(1,k.t/.15)*Math.max(0,Math.min(1,(k.boom+.6-k.t)/.4)),f=S[k.w[0]],cx=X(f.x),cy=botY(f)-40;if(z>1){bx.translate(cx,cy);bx.scale(z,z);bx.translate(-cx,-cy)}}shake=Math.max(0,shake-dt);if(shake)bx.translate((Math.random()-.5)*6*shake/.3,(Math.random()-.5)*4*shake/.3);
 // 경기장: 돔 하늘, 전광판, 바닥 격자
 {const g=bx.createLinearGradient(0,0,0,150);g.addColorStop(0,'#08111b');g.addColorStop(1,'#13263a');bx.fillStyle=g;bx.fillRect(-10,-10,W+20,170)}
 bx.fillStyle='#182f46';for(let i=0;i<8;i++)bx.fillRect(i*64,40+((i*37)%30),40,90);bx.fillStyle='rgba(127,232,255,.35)';for(let i=0;i<8;i++)bx.fillRect(i*64,40+((i*37)%30),40,1);
 bx.fillStyle='rgba(12,19,29,.9)';bx.fillRect(170,16,140,26);bx.strokeStyle='#2c4a63';bx.lineWidth=1;bx.strokeRect(170.5,16.5,139,25);bx.fillStyle='#f2b134';bx.font='13px "Orbit","IBM Plex Sans KR",sans-serif';bx.textAlign='center';bx.fillText('강철 돔 · 1대1',240,35);
 bx.fillStyle='#0f2131';bx.fillRect(-10,150,W+20,100);bx.fillStyle='#7fe8ff';bx.fillRect(-10,150,W+20,1);bx.strokeStyle='rgba(127,232,255,.16)';bx.lineWidth=1;
 for(let i=0;i<=10;i++){bx.beginPath();bx.moveTo(40+i*40,150);bx.lineTo(240+(i*40-200)*1.6,250);bx.stroke()}
 for(const y of[0,.25,.5,.75,1]){const yy=FY0+y*(FY1-FY0);bx.beginPath();bx.moveTo(30,yy);bx.lineTo(W-30,yy);bx.stroke()}
 // 돔 벽(도주로 차단): 양 끝과 뒤
 bx.fillStyle='#1a2b3c';bx.fillRect(18,148,20,84);bx.fillRect(W-38,148,20,84);bx.fillStyle='#f2b134';for(let i=0;i<5;i++){bx.fillRect(18,152+i*16,20,4);bx.fillRect(W-38,152+i*16,20,4)}
 // 엄폐물 + 로봇을 앞뒤 순서로
 const items=[...S.covers.map(c=>({y:c.y,c})),...['A','B'].map(w=>({y:S[w].y,w}))].sort((p,q)=>p.y-q.y);
 for(const it of items){
  if(it.c){const c=it.c,x=X(c.x),y=yOf(c.y),wpx=c.r*2*10,st=c.hp<=0?3:c.hp/c.max>.66?0:c.hp/c.max>.33?1:2,h=(c.type==='barrier'?34:c.type==='crate'?26:16)*(st===3?.3:st===2?.6:1);
   const col=c.type==='barrier'?['#9aa0b4','#5d6276']:c.type==='crate'?['#b98a4e','#6e4e26']:['#d24a3a','#7a2218'];
   bx.fillStyle='rgba(0,6,12,.35)';bx.fillRect(x-wpx/2,y-3,wpx,6);bx.fillStyle=col[1];bx.fillRect(x-wpx/2,y-h,wpx,h);bx.fillStyle=col[0];bx.fillRect(x-wpx/2+2,y-h+2,wpx-4,h*.45);
   bx.strokeStyle='#0c131d';bx.lineWidth=2;bx.strokeRect(x-wpx/2,y-h,wpx,h);if(st>0&&st<3){bx.strokeStyle='#0c131d';bx.beginPath();bx.moveTo(x-wpx*.2,y-h);bx.lineTo(x,y-h*.4);bx.lineTo(x+wpx*.15,y-h*.7);bx.stroke()}continue}
  const w=it.w,b=S[w],sp=SPR[w],sc=96/RES*dScale(b),sz=RES*sc;const io=introOff(w,b);if(io.hide)continue;if(KILL&&KILL.w.includes(w)&&KILL.t>=KILL.boom){bx.fillStyle='rgba(0,0,0,.5)';bx.beginPath();bx.ellipse(X(b.x),botY(b),30,7,0,0,7);bx.fill();continue}
  const kj=KILL&&KILL.w.includes(w)?(Math.random()-.5)*4*Math.min(1,KILL.t/KILL.boom):0;const x=X(b.x)+io.dx+kj,fy=botY(b)+io.fy,y=fy-RES*.86*sc+io.dy;
  // 바닥 표시: 흰 화살표 = 하체가 가는 방향, 노란 화살표 = 몸통이 보는 방향
  bx.fillStyle='rgba(0,6,12,.45)';bx.beginPath();bx.ellipse(x,fy,26*dScale(b),7,0,0,7);bx.fill();
  if(!b.dead&&!CINE){bx.lineWidth=3;for(const[h,c,l]of[[b.hL,'#d8e6f2',26],[b.hT,'#f2b134',34]]){bx.strokeStyle=c;bx.beginPath();bx.moveTo(x,fy);const ex=x+Math.cos(h)*l,ey=fy+Math.sin(h)*l*.3;bx.lineTo(ex,ey);bx.stroke();bx.fillStyle=c;bx.beginPath();bx.arc(ex,ey,3,0,7);bx.fill()}}
  bx.save();bx.translate(x,y+(b.dead&&!KILL?18:0));if(Math.cos(b.hT)<0)bx.scale(-1,1);if(b.dead&&!KILL){bx.rotate(.5);bx.globalAlpha=.6}
  const bob=b.moving&&!b.dead?Math.sin(S.time*14)*1.5:0;const dsp=spriteFor(w,b);bx.drawImage(dsp,-sz/2,bob,sz,sz);
  if(flashT[w]>0){bx.globalCompositeOperation='lighter';bx.globalAlpha=.6;bx.drawImage(dsp,-sz/2,bob,sz,sz);flashT[w]-=dt}
  if(w==='B'&&S.B.w.kind==='근접'&&b.hp.weapon>0){bx.globalCompositeOperation='source-over';bx.globalAlpha=1;bx.fillStyle='#e8eef8';bx.fillRect(sz*.18,sz*.42,6,30);bx.fillStyle='#0c131d';bx.fillRect(sz*.18-2,sz*.42+28,10,4)}
  bx.restore();if(!CINE)dmgFx(w,b,x,y,sc,sz,Math.cos(b.hT)<0,dt);
  if(b.reloadT>0&&!b.dead){bx.fillStyle='#0c131d';bx.fillRect(x-20,y-6,40,5);bx.fillStyle='#ff9a1f';bx.fillRect(x-20,y-6,40*(1-b.reloadT/b.w.reload),5)}
  if(b.t.head>0){bx.fillStyle='#ffd21f';bx.fillText('⚡',x+14,y+14)}
  if(!b.dead&&!CINE&&b.mode&&b.mode!=='거리'){bx.font='600 10px "IBM Plex Sans KR",sans-serif';bx.fillStyle='#fff';bx.strokeStyle='#0c131d';bx.lineWidth=3;bx.strokeText(b.mode,x,fy+18);bx.fillText(b.mode,x,fy+18)}}
 // 탄
 FX=FX.filter(f=>{const tt=f.arrive>f.t?(S.time-f.t)/(f.arrive-f.t):1;const sh=S[f.who],tg=S[f.tgt];
  if(f.kind==='근접'){if(S.time-f.t<.15){bx.strokeStyle='#fff';bx.lineWidth=3;bx.beginPath();bx.arc(X(tg.x),botY(tg)-50,22,-1.2,1.2*(Math.cos(sh.hT)>0?1:-1)+(Math.cos(sh.hT)>0?0:Math.PI));bx.stroke()}else{if(!f.done){f.done=1;arrive(f)}return false}return true}
  if(tt>=1){if(!f.done){f.done=1;arrive(f)}return false}
  const cov=f.res==='cover'&&S.covers.find(c=>c.id===f.cover);const x0=X(f.from)+(Math.cos(sh.hT)>0?22:-22),y0=yOf(f.fromY??sh.y)-52,x1=cov?X(cov.x):X(tg.x),y1=cov?yOf(cov.y)-18:botY(tg)-46+(f.res==='dodge'?-24:0);
  const x=x0+(x1-x0)*tt,y=y0+(y1-y0)*tt;
  if(f.kind==='소구경'){bx.strokeStyle='#ffe27a';bx.lineWidth=2;bx.beginPath();bx.moveTo(x,y);bx.lineTo(x-(x1-x0)*.04,y-(y1-y0)*.04);bx.stroke()}
  else if(f.kind==='대구경'){bx.fillStyle='#ffb347';bx.fillRect(x-4,y-3,8,6);bx.fillStyle='rgba(255,180,80,.35)';bx.fillRect(x-(x1-x0)*.15,y-2,(x1-x0)*.15,4)}
  else{bx.fillStyle='#8dff7a';bx.beginPath();bx.arc(x,y,4,0,7);bx.fill()}
  return true});
 drawDeb(dt);drawChunks();drawPT(dt);
 // 글자
 bx.textAlign='center';FL=FL.filter(f=>{f.t+=dt;if(f.t>.9)return false;bx.globalAlpha=1-Math.max(0,f.t-.5)/.4;
  bx.font=(f.big?'16px':'12px')+' "Orbit","IBM Plex Sans KR",sans-serif';bx.lineWidth=3;bx.strokeStyle='#0c131d';const y=f.y-f.t*24;bx.strokeText(f.txt,f.x,y);bx.fillStyle=f.col;bx.fillText(f.txt,f.x,y);bx.globalAlpha=1;return true});
 bx.restore();drawCineOverlay();document.getElementById('bTime').textContent=`${S.time.toFixed(1)}초`}
function partRow(n,v,m,arm,Z){const r=m?v/m:0;const cells=Z?`<span class="zc">${Z.map(z=>`<i style="background:${z.hit>0?'#fff':z.c>0?`rgba(80,220,60,${.35+z.c*1.3})`:'#555'}" title="약화 ${Math.round(z.c*100)}%"></i>`).join('')}</span>`:'';return `<div class="pb"><span>${n}</span><div class="bar"><i class="${r<.3?'low':r<.6?'mid':''}" style="width:${r*100}%"></i></div><small>${arm!=null?Math.round(arm)+'mm':''}</small>${cells}</div>`}
function drawHud(){for(const w of['A','B']){const b=S[w],el=document.getElementById('hud'+w);const chips=[];
 if(b.reloadT>0)chips.push(`<span class="chip">재장전 ${b.reloadT.toFixed(1)}초</span>`);else if(b.w.mag)chips.push(`<span class="chip">탄 ${b.ammo}/${b.w.mag}</span>`);
 chips.push(`<span class="chip">관제 모듈 ${b.t.head>0||b.hp.head<=0?'프로그램(고장)':SIM.C.headGrade[b.b.headGrade||3].name}</span>`);if(b.t.head>0)chips.push('<span class="chip red">관제 모듈 고장</span>');if(b.t.leg>0)chips.push(`<span class="chip red">${b.b.legs==='이족'?'넘어짐':'궤도 이탈'}</span>`);
 if(b.t.jam>0)chips.push('<span class="chip red">탄 걸림</span>');if(b.t.bodyDown>0)chips.push('<span class="chip red">출력 저하</span>');if(b.corr)chips.push(`<span class="chip">부식 +${Math.round(b.corr*100)}%</span>`);
 if(b.ld.r)chips.push(`<span class="chip red">과적 ×${b.ld.expo.toFixed(2)}</span>`);if(b.order)chips.push(`<span class="chip">${b.order}</span>`);if(b.mode&&b.mode!=='거리')chips.push(`<span class="chip">${b.mode}</span>`);if(b.st.flanked)chips.push(`<span class="chip red">옆·뒤 맞음 ${b.st.flanked}</span>`);if(b.hp.legs<=0)chips.push(`<span class="chip red">하체 파괴 · ${b.b.legs==='이족'?'이동 불가':'절룩임'}</span>`);if(b.guns.every(g=>b.hp[g.part]<=0))chips.push('<span class="chip red">무기 파괴 · 박치기</span>');if(b.backBlast)chips.push('<span class="chip red">후폭풍 막힘</span>');
 el.innerHTML=`<h3>${w==='A'?'내 '+(M?M.my[M.ia].name:'로봇'):'상대 · '+ENEMY[ENEMY_K].label}${M?' <small>'+TEAMDOTS(w==='A'?M.my:M.en)+'</small>':''} <small>${b.guns.map(g=>PARTN.plain(g.w.name)).join(' + ')}</small></h3>`+partRow('바디',b.hp.body,b.max.body,b.armor.body,b.zone.body)+partRow('하체',b.hp.legs,b.max.legs,b.armor.legs,b.zone.legs)+partRow('무기',b.hp.weapon,b.max.weapon,b.armor.weapon,b.zone.weapon)+b.guns.slice(1).map(g=>partRow(SIM.PART_KO[g.part],b.hp[g.part],b.max[g.part],b.armor[g.part],b.zone[g.part])).join('')+partRow('관제',b.hp.head,b.max.head,b.armor.head,b.zone.head)+(b.b.shield?partRow('방패',b.hp.shield,b.max.shield,b.armor.shield,b.zone.shield):'')+`<div class="chips">${chips.join('')}</div>`}}
const SLOT_EL={ammo:'slotWeapon',shield:'slotWeapon',legs:'slotLegs',body:'slotBody',order:'slotGo'};
function showResult(won){updOrd();drawHud();const rs=SIM.reasons(S,'A'),st=S.A.st;
 const el=document.getElementById('bResult');el.style.display='block';
 el.innerHTML=`<h2 style="color:${won?'#5fe0a0':'#ff5a4a'}">${won?'승리! 상대 팀을 이겼어요':'패배'} <small style="font-size:15px;color:#7f97ab">${M.round}라운드 · 내 팀 ${TEAMDOTS(M.my)} · 상대 팀 ${TEAMDOTS(M.en)}</small></h2><small>${M.log.join(' / ')}</small><p><small>마지막 라운드: 명중 ${st.hits}/${st.shots} · 관통 ${st.pens} · 튕김 ${st.bounces} · 막음 ${st.iBlocked}</small></p>
 <div class="rcards">${(rs.length?rs:[{title:won?'깔끔한 승리':'아슬아슬했어요',tip:'같은 상대와 다시 붙어 보세요.',slot:'order',bad:!won}]).map((r,i)=>`<div class="rc ${r.bad?'':'good'}"><b>${r.bad?'진 이유':'잘한 점'} ${rs.length>1?i+1:''} · ${r.title}</b><p>${r.tip}</p>${r.bad&&r.slot!=='order'?`<button data-fix="${r.slot}">이 칸 고치러 가기</button>`:''}</div>`).join('')}</div>
 <div class="btns"><button id="bAgain">같은 상대 팀과 다시</button><button id="bBack">조립으로 돌아가기</button></div>`;
 el.querySelectorAll('[data-fix]').forEach(b=>b.onclick=()=>backToAssembly(b.dataset.fix));
 document.getElementById('bAgain').onclick=()=>{BATTLE=false;startBattle()};document.getElementById('bBack').onclick=()=>backToAssembly(null);
 el.scrollIntoView({behavior:'smooth',block:'nearest'})}
function backToAssembly(slot){BATTLE=false;document.getElementById('battle').classList.remove('open');S=null;M=null;
 document.querySelectorAll('.slot.hl').forEach(x=>x.classList.remove('hl'));
 if(slot){const el=document.getElementById(SLOT_EL[slot]);el.classList.add('hl');el.scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>el.classList.remove('hl'),3500)}}
/* ── 장갑 보기: 상대 무기 관통력과 내 장갑(맞는 각도 포함)을 비교해 색칠 ── */
const THREATS=[['말벌 가까이',80,1],['말벌 멀리',40,1],['천둥포(대구경)',160,1],['한손검(근접)',120,0],['고폭탄 말벌',40,0]];
let ARMOR=false,THREAT=0;
const armorCache={};
function armorMat(mm){const k=mm+'_'+THREAT;if(armorCache[k])return armorCache[k];const t=THREATS[THREAT];
 return armorCache[k]=new T.ShaderMaterial({uniforms:{uA:{value:mm},uP:{value:t[1]},uAng:{value:t[2]}},
 vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float uA,uP,uAng;varying vec3 vN;void main(){float c=abs(vN.z);float k=c>.5?1.:(c>.2?1.4:99.);if(uAng<.5)k=1.;
  float eff=uA*k;vec3 col=uP>=eff*1.3?vec3(.25,.85,.3):(uP>=eff?vec3(1.,.82,.12):vec3(.9,.18,.16));
  gl_FragColor=vec4(col*(.55+.45*c),1.);}`})}
function partArmor(q){return q===0?SIM.C.bodies[BODY].armor:q===1?SIM.C.legs[legKey].armor:q===2||q>=5?SIM.C.weaponArmor.원거리:q===3?SIM.C.head.armor:SIM.C.shield.armor}
const SLOT_KO=['바디','하체','무기','관제 모듈','방패','무기2','무기3','무기4'];
function armorSwap(on){robot.traverse(o=>{if(!o.isMesh)return;if(o.userData.mat===undefined){if(o.material===hullMat)return;if(on){o.userData.vis=o.visible;o.visible=false}else o.visible=o.userData.vis;return}
 if(on){o.userData.orig=o.material;o.material=armorMat(partArmor(o.userData.slot||0))}else if(o.userData.orig){o.material=o.userData.orig}})}
{const tb=document.getElementById('threatBtns');THREATS.forEach((t,i)=>{const b=document.createElement('button');b.textContent=`${t[0]} ${t[1]}mm`;b.dataset.t=i;if(!i)b.classList.add('on');
 b.onclick=()=>{THREAT=i;tb.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));armorSummary()};tb.appendChild(b)})}
document.getElementById('armorBtn').onclick=e=>{ARMOR=!ARMOR;e.target.classList.toggle('on',ARMOR);e.target.textContent=ARMOR?'장갑 분석 끄기':'장갑 분석';armorSummary()};
function armorSummary(){if(!ARMOR)return;const t=THREATS[THREAT];const parts=[0,1,2,3].concat(SHIELD?[4]:[]).map(q=>{const a=partArmor(q);return`${SLOT_KO[q]} ${a}mm ${t[1]>=a*1.3?'뚫림':t[1]>=a?'정면만 뚫림':'못 뚫음'}`});
 document.getElementById('armorInfo').textContent=`${t[0]} 관통력 ${t[1]}mm → `+parts.join(' · ')+(t[2]?'':' (각도 영향 없음)')}
const ray=new T.Raycaster();ray.layers.enable(1);
cv.addEventListener('pointermove',e=>{if(!ARMOR||pts.size)return;const r=cv.getBoundingClientRect();
 ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},cam);
 const hit=ray.intersectObject(robot,true).find(h=>h.object.userData.mat!==undefined&&h.face);if(!hit)return;
 const q=hit.object.userData.slot||0,a=partArmor(q),t=THREATS[THREAT];
 const n=hit.face.normal.clone().transformDirection(hit.object.matrixWorld),c=Math.abs(n.dot(ray.ray.direction));
 const deg=Math.round(Math.acos(Math.min(1,c))*180/Math.PI),k=!t[2]?1:c>.5?1:c>.2?1.4:0,eff=k?Math.round(a*k):'튕김';
 document.getElementById('armorInfo').textContent=`${SLOT_KO[q]} · 두께 ${a}mm · 맞는 각도 ${deg}° · 실제 방호 ${eff}${k?'mm':''} → ${t[0]} ${t[1]}mm: ${!k?'튕김':t[1]>=a*k*1.3?'뚫림':t[1]>=a*k?'겨우 뚫림':'못 뚫음'}`});
setBody('경량');setAmmo('철갑탄');setShield(null);renderEquip();setHead(3);
loadBuild(TEAM[0]);
window.__battle={startBattle,spriteFor,get SPR(){return SPR},get S(){return S},get M(){return M},get KILL(){return KILL},get CINE(){return CINE},SIM,backToAssembly,setBody,setShield,setAmmo};
