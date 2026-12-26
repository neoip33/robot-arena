/* 전투 장면 열기·닫기: 전장 불러오기와 굽기, 출격 준비, 창 크기
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 장면 상태 ── */
let B3=null,FLASH3=0;window.__B3=()=>B3;if(window.FEEL3)FEEL3.L3=L3;
const b3cv=document.getElementById('b3cv'),b3ov=document.getElementById('b3ov'),b3g=b3ov.getContext('2d');
function b3Spec(t,paint){return{legs:t.legs,body:t.body,head:t.head||3,equip:t.equip||[{key:t.weapon||'말벌'}],shields:t.shields,shield:t.shields?null:t.shield,paint}}
/* ── 경기장: 강철 돔(기본) / 서울 도심 / 부산 항구. 도시 맵은 맵 묶음(prototype/maps)을 불러와 SC3 배율로 줄여 씀 ── */
const MAPS3={dome:{name:'강철 돔',sub:'기본 · 엄폐물 5개',mod:'./maps/steel-dome/steel-dome.js',fn:'buildSteelDome',layout:'./maps/steel-dome/steel-dome-layout.json',sim:false},city:{name:'서울 도심',sub:'2층 상가 · 버스 정류장',mod:'./maps/city-korea/city-korea.js',fn:'buildCityKorea',layout:'./maps/city-korea/city-korea-layout.json',dem:'./maps/city-korea/seoul-dem.json',opt:{placement:'proposal'}},
 seoul:{name:'서울 청계천',sub:'실제 지도 · 80×24 물길 바닥',mod:'./maps/seoul-real/seoul-real.js',fn:'buildSeoulReal',layout:'./maps/seoul-real/seoul-real-layout.json',dem:'./maps/seoul-real/seoul-real-dem.json',opt:{dataUrl:'./maps/seoul-real/seoul-real-data.json',field:'80x24'},field:'80x24',variants:'./maps/seoul-real/seoul-real-variants.js'},
 busan:{name:'부산 항구',sub:'컨테이너 · 탱크 · 바다(빠지면 파손)',mod:'./maps/busan-port/busan-port.js',fn:'buildBusanPort',layout:'./maps/busan-port/busan-port-layout.json',dem:'./maps/busan-port/busan-dem.json'},
 russia:{name:'무르만스크 조선소',sub:'선체 블록 9m · 강관 더미',mod:'./maps/russia-yard/russia-yard.js',fn:'buildRussiaYard',layout:'./maps/russia-yard/russia-yard-layout.json',dem:'./maps/russia-yard/khibiny-dem.json',sim:true},
 norway:{name:'베르겐 부두',sub:'목조 창고 · 목재 더미',mod:'./maps/norway-fjord/norway-fjord.js',fn:'buildNorwayFjord',layout:'./maps/norway-fjord/norway-fjord-layout.json',dem:'./maps/norway-fjord/bergen-dem.json',sim:true},
 mexico:{name:'멕시코시티 운하',sub:'회랑 집 · 꽃 가판대 · 운하(빠지면 파손)',mod:'./maps/mexico-canal/mexico-canal.js',fn:'buildMexicoCanal',layout:'./maps/mexico-canal/mexico-canal-layout.json',dem:'./maps/mexico-canal/mexico-dem.json',sim:true}};
let MAP3='dome';
{const mb=document.getElementById('mapBtns');for(const k in MAPS3){const b=document.createElement('button');b.className='enemy';b.dataset.k=k;b.innerHTML=`${MAPS3[k].name}<small>${MAPS3[k].sub}</small>`;b.onclick=()=>{MAP3=k;mb.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.k===k))};mb.appendChild(b)}mb.querySelector('button').classList.add('on')}
function preMap3(k){const D=MAPS3[k];if(!D||!D.mod)return;import(D.mod).catch(()=>{});if(D.variants)import(D.variants).catch(()=>{});for(const u of[D.layout,D.dem,D.opt&&D.opt.dataUrl])if(u)fetch(u).then(r=>r.arrayBuffer()).catch(()=>{})}   // 제목 화면에서 미리 받아 두기(출격이 빨라짐)
// 판별 변형: 판 이름(판1~3)으로 구간·날씨·소품 배치를 무작위로 고르고, 바로 전에 나온 것은 피함. 주소에 &variant=판1/a/비 로 콕 집어 보기, &variant=0 이면 원래 맵
async function pickVar3(D,key){const q=new URLSearchParams(location.search).get('variant');if(!D.variants||!key||q==='0')return null;const V=await import(D.variants),[k,layout,weather,ex,swap]=(q||(String(key).includes('/')?key:'')).split('/'),K='ra_variant';let last='';try{last=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}if(!last||typeof last!=='object')last={};
 const v=V.pickVariant(k||key,{last:last[k||key],layout,weather,land:ex,swap,s3:!!window.S3&&!k});if(v){last[v.key]=v.id;try{localStorage.setItem(K,JSON.stringify(last))}catch(e){}}return v}
// 화면에 차례를 넘김: 앞서 넘긴 지 0.012초가 지났을 때만. 맵 두 개를 한꺼번에 짓지 않게 줄을 세우고(MAPQ3), 출격처럼 급한 것이 기다리면 앞의 것은 쉬지 않고 끝냄
const YCH3=new MessageChannel(),YQ3=[];YCH3.port1.onmessage=()=>{const f=YQ3.shift();f&&f()};let MAPQ3=Promise.resolve(),HURRY3=0;
const breath3=()=>{let t=performance.now();return async()=>{if(performance.now()-t<(HURRY3?40:12))return;/* 서둘러 지을 때도 0.04초마다 화면에 한 번 양보: 막대가 멈춰 보이지 않게 */await new Promise(r=>{YQ3.push(r);YCH3.port2.postMessage(0)});t=performance.now()}};
function loadMap3(k,vkey,dead){const hurry=!dead;if(hurry)HURRY3++;const p=MAPQ3.then(()=>{if(hurry)HURRY3--;return dead&&dead()?null:loadMapB3(k,vkey,dead)});MAPQ3=p.catch(()=>{});return p}
async function loadMapB3(k,vkey,dead){step3('맵 짓기');const off=async()=>{if(!dead)return false;await new Promise(r=>setTimeout(r));return dead()};const D=MAPS3[k];const[mod,variant]=await Promise.all([import(D.mod),pickVar3(D,vkey).catch(e=>{console.warn(e);return null})]);if(await off())return null;const m=await mod[D.fn](T,{layoutUrl:D.layout,demUrl:D.dem,font:'IBM Plex Sans KR',...(D.opt||{}),variant,br:breath3()});if(await off())return null;
 // 전투 계산에 등록하는 것은 이 맵으로 경기를 열 때(open3D): 다음 스테이지 도시를 미리 지어도 지금 경기의 전장이 바뀌지 않게
 m.reg=()=>{if(D.sim&&m.layout)SIM.addMap(k,m.layout);if(D.field&&m.collision)SIM.addField(k,m.collision,m.layout.fields[D.field].spawn)};   // 실제 지도 전장: 경기 구역 크기·엄폐물·출발 자리를 맵 묶음의 충돌 자료에서
 m.root.scale.setScalar(SC3);const br=breath3();mergeMap3(m);await br();if(k==='seoul'){mergeGlow3(m);await br();splitMap3(m);await br()}m.root.traverse(o=>o.layers.set(L3));return m}
// 맵 그리기 횟수 줄이기: 바닥·끝 벽·바다의 움직이지 않는 조각을 재질 종류별로 한 덩어리로 합침(색은 꼭짓점 색으로 옮김).
/* ── 큰 덩어리 나누기(2026-12-22 윤호 "카메라 밖 정리"): 도시를 통째로 합친 덩어리는 한 귀퉁이만 보여도 전부 그려짐. 땅을 칸(가로 64m, 물길 북쪽·남쪽)으로 나눠 카메라에 안 들어오는 칸은 그리지 않게 함. 모양은 같음 ── */
// 불빛 번짐·그늘(반투명 판)은 색과 진하기만 다른 재질이 수십 개라, 색과 진하기를 꼭짓점에 적어 재질 하나로 합침
function mergeGlow3(m){for(const k of['ground','channel','detail','street','signs']){const G=m.groups[k];if(!G)continue;G.updateMatrixWorld(true);const inv=new T.Matrix4().copy(G.matrixWorld).invert(),bins=new Map();
 G.traverse(o=>{const M=o.material;if(!o.isMesh||o.isInstancedMesh||o.children.length||!o.visible||Array.isArray(M)||!M.isMeshBasicMaterial||!M.transparent||M.depthWrite||M.vertexColors||M.alphaTest)return;const q=[M.map?M.map.uuid:'',M.blending,M.side,M.fog,M.depthTest,M.polygonOffset,M.userData.cut?1:0,M.customProgramCacheKey()==='seoulcut',o.renderOrder].join('|');if(!bins.has(q))bins.set(q,[]);bins.get(q).push(o)});
 for(const os of bins.values()){if(os.length<2)continue;const M=os[0].material,gs=os.map(o=>{const s=o.geometry,g=s.index?s.toNonIndexed():s.clone(),n=g.attributes.position.count,c=o.material.color,a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=c.r;a[i*4+1]=c.g;a[i*4+2]=c.b;a[i*4+3]=o.material.opacity}for(const x of Object.keys(g.attributes))if(x!=='position'&&x!=='uv')g.deleteAttribute(x);if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));g.setAttribute('color',new T.BufferAttribute(a,4));return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))});
  const g=T.mergeGeometries(gs);if(!g)continue;const N=M.clone();N.color.set(0xffffff);N.opacity=1;N.vertexColors=true;if(M.customProgramCacheKey()==='seoulcut'){N.onBeforeCompile=M.onBeforeCompile;N.customProgramCacheKey=M.customProgramCacheKey}const e=new T.Mesh(g,N);e.name='glow';e.renderOrder=os[0].renderOrder;e.userData.merged=1;for(const o of os)o.parent.remove(o);G.add(e)}}}
function splitMap3(m){const CX=64,MINT=m.shops?6000:1000,big=[];m.root.updateMatrixWorld(true);const v=new T.Vector3();
 for(const k of['ground','channel','buildings','detail','street','signs','backdrop']){const G=m.groups[k];if(G)G.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.children.length&&!Array.isArray(o.material)&&(o.geometry.index||o.geometry.attributes.position).count>=1000*3)big.push([o,k==='backdrop'?CX*8:CX])})}
 // 카메라가 다니는 상자(전장 둘레, m) 어디에서도 뒷면만 보이는 삼각형(건물 뒤쪽 벽 등)은 아예 뺌
 const far=m.shops?1:0,BX=far?[-190,190]:[-75,75],BY=[.3,far?130:60],BZ=far?[-150,260]:[-25,80],hidden=(W,a,b,c)=>{const ux=W[b]-W[a],uy=W[b+1]-W[a+1],uz=W[b+2]-W[a+2],vx=W[c]-W[a],vy=W[c+1]-W[a+1],vz=W[c+2]-W[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;return nx*(BX[nx>0?1:0]-W[a])+ny*(BY[ny>0?1:0]-W[a+1])+nz*(BZ[nz>0?1:0]-W[a+2])<=0};
 for(const[o,cx]of big){const g=o.geometry,P=g.attributes.position,I=g.index?g.index.array:Uint32Array.from({length:P.count},(_,i)=>i),cells=new Map(),W=new Float32Array(P.count*3),front=o.material.side===T.FrontSide;for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W[i*3]=v.x/SC3;W[i*3+1]=v.y/SC3;W[i*3+2]=v.z/SC3}
  for(let i=0;i<I.length;i+=3){const a=I[i],b=I[i+1],c=I[i+2],x=(W[a*3]+W[b*3]+W[c*3])/3,z=(W[a*3+2]+W[b*3+2]+W[c*3+2])/3;if(front&&hidden(W,a*3,b*3,c*3))continue;const key=Math.max(-3,Math.min(3,Math.round(x/cx)))+(z>8?'남':'북');let l=cells.get(key);if(!l)cells.set(key,l=[]);l.push(a,b,c)}
  // 칸이 작으면(MINT 삼각형 아래) 이웃 칸과 합침: 조각이 많으면 그리기 횟수만 늘고 덜 그리는 이득은 거의 없음(2026-12-23 끊김 줄이기, 맵 2팀)
  const parts=[];for(const l of[...cells].sort((a,b)=>(a[0].slice(-1)<b[0].slice(-1)?-1:a[0].slice(-1)>b[0].slice(-1)?1:parseInt(a[0])-parseInt(b[0]))).map(e=>e[1])){const q=parts[parts.length-1];if(q&&q.length<MINT*3)for(const i of l)q.push(i);else parts.push(l)}if(parts.length>1&&parts[parts.length-1].length<MINT*3){const l=parts.pop();for(const i of l)parts[parts.length-1].push(i)}
  const no=new Int32Array(P.count);
  for(const l of parts){no.fill(-1);const keep=[],ix=new Uint32Array(l.length);for(let i=0;i<l.length;i++){const q=l[i];if(no[q]<0){no[q]=keep.length;keep.push(q)}ix[i]=no[q]}
   const n=new T.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],z=A.itemSize,out=new A.array.constructor(keep.length*z);keep.forEach((q,i)=>{for(let j=0;j<z;j++)out[i*z+j]=A.array[q*z+j]});n.setAttribute(k,new T.BufferAttribute(out,z,A.normalized))}n.setIndex(new T.BufferAttribute(ix,1));n.computeBoundingSphere();
   const e=new T.Mesh(n,o.material);e.name=o.name;e.position.copy(o.position);e.quaternion.copy(o.quaternion);e.scale.copy(o.scale);e.renderOrder=o.renderOrder;e.userData={...o.userData};o.parent.add(e)}
  o.parent.remove(o);g.dispose()}}
// 엄폐물(부서지며 바뀜)·크레인·반투명(물결)은 그대로 둠
function mergeMap3(m){const skip=new Set();for(const id in m.covers)m.covers[id].group.traverse(o=>skip.add(o));for(const k in m.cranes||{})m.cranes[k].group.traverse(o=>skip.add(o));for(const l of(m.props&&m.props.lamps)||[])l.group.traverse(o=>skip.add(o));
 m.root.updateMatrixWorld(true);const n=[0,0];for(const gk of['ground','edge','water']){const r=mergeGroup3(m.groups[gk],skip);n[0]+=r[0];n[1]+=r[1]}m.mergeInfo={before:n[0],after:n[1]}}
/* ── 도시 조명 굽기(2026-12-22, 3팀): 안 움직이는 맵 조각은 해·하늘빛이 늘 같으므로 만화풍 3단 칠을 꼭짓점 색에 미리 계산해 두고, 전투 중에는 빛 계산 없는 재질로 그림(모양은 같음).
 '높음'에서는 원래 재질을 써서 포구 화염·폭발 빛이 바닥과 벽을 비추고, '보통'·'낮음'은 구운 재질을 씀. bakeSet3(m,켜기)로 바꿈 */
const BAKE3=new Map();   // 원래 재질 → 구운 재질
function bakeMat3(M){let b=BAKE3.get(M);if(b)return b;b=new T.MeshBasicMaterial({map:M.map,vertexColors:true,side:M.side,transparent:M.transparent,opacity:M.opacity,alphaTest:M.alphaTest,depthWrite:M.depthWrite,fog:M.fog});
 if(M.isMeshToonMaterial)b.color.copy(M.color);if(M.userData.cut||M.customProgramCacheKey()==='seoulcut'){b.onBeforeCompile=M.onBeforeCompile;b.customProgramCacheKey=M.customProgramCacheKey}b.userData={...M.userData};BAKE3.set(M,b);return b}
function bakeMesh3(o,lights){const M=o.material,g=o.geometry;if(!o.isMesh||o.isInstancedMesh||Array.isArray(M)||!M.isMeshToonMaterial||o.userData.bk||!g.attributes.normal)return;
 const P=g.attributes.position,N=g.attributes.normal,C=M.vertexColors&&g.attributes.color,n=P.count,out=new Float32Array(n*3),G=M.gradientMap&&M.gradientMap.image.data,gn=G?G.length:0,nm=new T.Matrix3().getNormalMatrix(o.matrixWorld),v=new T.Vector3(),w=new T.Vector3();
 const L=[lights[0],lights[1]].map(l=>({d:l.position.clone().normalize(),r:l.color.r*l.intensity,g:l.color.g*l.intensity,b:l.color.b*l.intensity})),A=lights[2],ar=A.color.r*A.intensity,ag=A.color.g*A.intensity,ab=A.color.b*A.intensity,K=1/Math.PI;
 for(let i=0;i<n;i++){v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();if(M.side===T.DoubleSide){w.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);if(v.x*w.x+v.y*(w.y-2)+v.z*w.z>0)v.negate()}   // 양면 벽은 싸우는 쪽에서 보는 면을 기준으로
  let cr=ar,cg=ag,cb=ab;for(const l of L){const u=v.dot(l.d)*.5+.5,k=G?G[Math.min(gn-1,Math.max(0,Math.floor(u*gn)))]/255:(u<.7?.7:1);cr+=l.r*k;cg+=l.g*k;cb+=l.b*k}
  out[i*3]=cr*K*(C?C.getX(i):1);out[i*3+1]=cg*K*(C?C.getY(i):1);out[i*3+2]=cb*K*(C?C.getZ(i):1)}
 const h=new T.BufferGeometry();for(const a in g.attributes)if(a!=='color'&&a!=='normal')h.setAttribute(a,g.attributes[a]);h.setAttribute('color',new T.BufferAttribute(out,3));if(g.index)h.setIndex(g.index);h.boundingSphere=g.boundingSphere;h.boundingBox=g.boundingBox;
 o.userData.bk={g,M,bg:h,bM:bakeMat3(M)}}
function bakeSet3(root,on){root.traverse(o=>{const b=o.userData.bk;if(b){o.geometry=on?b.bg:b.g;o.material=on?b.bM:b.M}})}
function bakeMap3(m,lights){BAKE3.clear();m.root.updateMatrixWorld(true);m.bakeLights=lights;const skip=new Set();for(const l of(m.props&&m.props.lamps)||[])l.group.traverse(o=>skip.add(o));m.root.traverse(o=>{if(o.isMesh&&!skip.has(o))bakeMesh3(o,lights)});
 // 겹쳐 칠하기 줄이기: 하늘은 맨 나중(빈 곳만), 먼 산·도시는 건물 뒤
 if(m.groups.sky)m.groups.sky.traverse(o=>{if(o.isMesh&&!o.material.depthTest){o.material.depthTest=true;o.renderOrder=.9}});if(m.groups.backdrop)m.groups.backdrop.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.renderOrder=.8});if(m.groups.buildings)m.groups.buildings.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.renderOrder=.7});
 m.baked=true}
function mergeGroup3(G,skip){if(!G)return[0,0];G.updateMatrixWorld(true);const inv=new T.Matrix4().copy(G.matrixWorld).invert();const bins=new Map(),drop=[];let before=0,after=0;
 G.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||(skip&&skip.has(o))||!o.visible||Array.isArray(o.material)||o.userData.merged)return;const M=o.material;if(M.transparent||!o.geometry.index)return;
  const tex=!!M.map,key=tex?'t'+M.uuid:[M.type,M.side,M.gradientMap?M.gradientMap.uuid:'',M.fog,M.toneMapped].join('|');before++;
  const g=o.geometry.clone();g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);
  if(!g.attributes.normal)g.computeVertexNormals();if(!g.attributes.uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  if(!tex){const c=M.color||new T.Color(1,1,1),n=g.attributes.position.count,col=new Float32Array(n*3);for(let i=0;i<n;i++){col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}g.setAttribute('color',new T.Float32BufferAttribute(col,3))}
  if(!bins.has(key))bins.set(key,{M,gs:[]});bins.get(key).gs.push(g);drop.push(o)});
 for(const[k,{M,gs}]of bins){if(gs.length<2){for(const g of gs)g.dispose();for(const o of drop)if(o.material===M&&gs.length===1){drop.splice(drop.indexOf(o),1);break}continue}
  const mg=T.mergeGeometries(gs,false);for(const g of gs)g.dispose();if(!mg)continue;let mat=M;if(!M.map){mat=M.clone();mat.vertexColors=true;if(M.userData.hide){mat.onBeforeCompile=M.onBeforeCompile;mat.customProgramCacheKey=M.customProgramCacheKey}/* 복사하면 가림막 비우기 셰이더가 빠짐 */if(mat.color)mat.color.set(0xffffff)}
  const mesh=new T.Mesh(mg,mat);mesh.userData.merged=true;G.add(mesh);after++}
 for(const o of drop)if(o.parent)o.parent.remove(o);return[before,after]}
let OPENING3=false,MAPFAIL3=false;
let LASTPRE=null;
async function open3D(pre){const reel=!!(pre&&pre.reel),heat=!!(pre&&pre.heat);if(pre&&!reel){HEAT3.stop=true;if(window.REEL3)REEL3.stop();HURRY3++;try{while(OPENING3)await new Promise(r=>setTimeout(r,15))}finally{HURRY3--}}/* 진짜 경기: 제목 예고편·미리 데우기에 바로 그만두라고 알리고, 하던 한 단계만 끝나면 엶 */if(heat);else if(pre)LASTPRE=pre;else if(LASTPRE)pre=LASTPRE;document.getElementById('b3d').classList.toggle('slice',!!(pre&&pre.slice));document.getElementById('b3d').classList.toggle('aim',!!window.AIM);document.querySelector('#b3d .top h2').textContent=pre&&pre.title||'3D 전투 · 시험';document.getElementById('b3d').dataset.result='';/* 자동 검사(tools/check/smoke.js)가 경기 끝을 알아보는 표시 */
 if(pre&&pre.map)MAP3=pre.map;
 if(!pre&&teamStars().reduce((a,b)=>a+b,0)>SIM.STARS.budget*3||OPENING3)return;
 if(B3)close3D();
 if(CITYP3&&!reel){OPENING3=true;HURRY3++;try{await gate3('전장 준비 중…',.05);await CITYP3}finally{HURRY3--;OPENING3=false}}
 let map=null;const kc=!reel&&KEPTC3&&KEPTC3.key===MAP3&&KEPTC3.variant===(pre&&pre.variant)?KEPTC3:null;if(KEPTC3&&!kc&&!reel)dropCity3();if(HEATM3&&!reel){const h=HEATM3;HEATM3=null;if(!kc&&h.key===MAP3&&h.variant===(pre&&pre.variant))map=h.map;else dropObj3(h.map.root)}if(kc)map=kc.map;else if(map);else if(MAPS3[MAP3].mod){OPENING3=true;const g3=document.getElementById('go3d'),t0=g3.textContent;g3.textContent='경기장 불러오는 중…';if(!reel)await gate3(`${MAPS3[MAP3].name.split(' ')[0]} 전장 준비 중…`,.05);
  try{if(reel&&pre.show)pre.show(.05);map=await loadMap3(MAP3,pre&&pre.variant,reel&&!pre.show&&!pre.keep?pre.dead:null)}catch(e){console.error(e);MAPFAIL3=true;map=null}finally{g3.textContent=t0}if(reel&&pre.dead()){if(pre.keep&&map)HEATM3={key:MAP3,variant:pre.variant,map};OPENING3=false;return}}
 if(map&&map.reg)map.reg();OPENING3=true;try{return await build3(pre,map,reel,kc)}finally{OPENING3=false}}
/* 불러오기 화면(3탄)에서 지은 도시를 버리지 않고 첫 출격에 그대로 씀: 같은 도시를 두 번 짓고 그림 약 100MB를 두 번 올리던 것을 없앰.
   KEPTC3 = 기체와 효과를 뺀 장면(빛·건물·소품). 다른 판으로 나가면 버림 */
let KEPTC3=null,HEATM3=null;   // HEATM3 = 미리 준비하다 출격으로 끊겼을 때 이미 지은 맵(다시 짓지 않고 넘겨줌)
function dropObj3(o){o.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&o.material!==hullMat&&o.material!==edgeMat&&!Object.values(toon).includes(o.material)){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(m.map)m.map.dispose();dropMat3(m)}}})}
/* 다음 스테이지의 도시를 정찰 화면을 보는 동안 조금씩 지어 둠(그래픽카드에는 아직 안 올림). 다 짓기 전에 출격하면 남은 만큼만 서둘러 끝냄 */
let CITYP3=null;
function city3(k,variant){if(CITYP3||HEATM3||OPENING3||!MAPS3[k]||!MAPS3[k].mod)return;CITYP3=loadMap3(k,variant,()=>false).then(map=>{if(map)HEATM3={key:k,variant,map}}).catch(e=>console.warn('다음 도시 미리 짓기 실패',e)).finally(()=>{CITYP3=null})}
function dropCity3(){const c=KEPTC3;KEPTC3=null;if(c)dropObj3(c.scene)}
/* 출격 문(battle-cut.js #cutGate)에 지금 하는 일과 진행 막대. 막대 위 빛은 CSS가 움직여 계산이 바쁜 순간에도 멈춘 것처럼 보이지 않음. 글이 화면에 그려진 뒤 다음 일을 시작 */
async function gate3(txt,k){if(LASTPRE&&LASTPRE.progress)LASTPRE.progress(txt,k);/* 시험장 불러오기 단계 표시 */const g=document.querySelector('#cutGate.on>div');if(g){let e=g.querySelector('.ld3');if(!e){e=document.createElement('span');e.className='ld3';e.setAttribute('role','status');e.innerHTML='<em></em><u><i></i></u>';g.appendChild(e)}e.firstChild.textContent=txt;e.querySelector('i').style.width=Math.round(Math.max(4,k*100))+'%'}
 await new Promise(r=>{const t=setTimeout(r,120);requestAnimationFrame(()=>setTimeout(()=>{clearTimeout(t);r()}))})}
/* 격납고에서 조립하는 동안 전투에 쓸 셰이더를 뒤에서 미리 만들어 둠. 화면에는 안 나오고, 출격을 누르면 그 자리에서 그만둠(만든 것까지는 그대로 씀) */
const HEAT3={on:false,stop:false,done:false};
async function heat3(pre){if(HEAT3.on||HEAT3.done||B3||OPENING3||SLOWGL3.on&&!pre.show)return;/* show(0~1) = 불러오기 화면이 덮고 있음: 느린 컴퓨터에서도 끝까지 한 번에 준비하고, 지은 도시는 첫 출격에 다시 씀 */HEAT3.on=true;HEAT3.stop=false;try{await open3D({...pre,reel:true,heat:true,dead:()=>HEAT3.stop,prep(){}})}catch(e){console.warn('전투 화면 미리 준비 실패',e);if(B3&&B3.heat)close3D()}finally{HEAT3.on=false}}

/* 전장과 기체로 한 판을 차림. 제목 예고편(reel)은 단추가 굳지 않게 단계마다 쉬어 가며 차리고, 도중에 출격을 누르면 그 자리에서 치움 */
async function build3(pre,map,reel,kc){const off=async()=>{await new Promise(r=>setTimeout(r));if(!pre.dead()||pre.keep&&map&&!(B3&&B3.keepCity))return false;/* keep: 도시가 다 차려질 때까지는 끝내고 넘겨줌 */if(B3&&B3.reel)close3D();return true};if(reel&&await off())return;
 // 맞는 확률(보이는 면적)은 도트 전투와 같은 방법으로 셈. 내 3대와 상대 3대를 한 번씩 찍음
let my,en;if(pre){const t=pre.make();my=t.my;en=t.en}else{
 TEAM[CUR]=snapBuild();my=TEAM.map((t,i)=>{loadBuild(t);const sp=snapSprite();return{name:(i+1)+'호',spec:b3Spec(t),build:{...buildOf(t),area:sp.area},hp:null,dead:false}});loadBuild(TEAM[CUR]);
 const order=[ENEMY_K,...Object.keys(ENEMY).filter(k=>k!==ENEMY_K)];
 en=order.map(k=>{const E=ENEMY[k],sp=captureEnemy(E);return{key:k,name:E.label,spec:b3Spec({legs:E.b.legs,body:E.b.body,equip:[{key:E.b.weapon}],shield:E.b.shield},E.paint),build:{...E.b,area:sp.area,headGrade:3},hp:null,dead:false}});loadBuild(TEAM[CUR])}
 const scene=kc?kc.scene:new T.Scene();scene.matrixWorldAutoUpdate=false;/* 자리 계산은 frame3D가 한 장에 한 번만(거울·본 화면·명중 창이 저마다 다시 하던 것) */if(!kc)scene.background=new T.Color(0x05090f);const fogC=kc&&scene.fog.color;scene.fog=new T.Fog(0x05090f,26,60);
 if(map){const E=map.env;if(!kc)scene.background=new T.Color(E.background);const ff=E.fog.backdropFar||E.fog.far;scene.fog=new T.Fog(fogC||E.fog.color,E.fog.near*SC3*1.6,ff*SC3)}   // kc(불러오기 때 지은 도시): 하늘·안개 색을 이어 씀. 2026-12-25까지는 첫 판만 기본값(거의 검정, 가까운 안개)으로 되돌아가 먼 건물이 까맣게 묻혔음
 const lights=kc?kc.lights:[new T.DirectionalLight(0xffffff,2.4),new T.DirectionalLight(0x9fc4ff,1.6),new T.AmbientLight(0xffffff,.85)];
 if(!kc){lights[0].position.set(-6,10,7);lights[1].position.set(5,4,-8)}
 // 변형의 날씨 빛: 도시(굽기)는 그대로, 기체를 비추는 빛은 절반만 물들여 잘 보이게
 const cityL=[lights[0],lights[1],{color:lights[2].color.clone(),intensity:.74}];if(map&&!kc&&map.lightTint)['key','fill','amb'].forEach((k,i)=>{const r=map.lightTint[k],c=lights[i].color,o=c.clone();if(i<2)cityL[i]={position:lights[i].position,intensity:lights[i].intensity,color:o.clone()};cityL[i].color.setRGB(o.r*r[0],o.g*r[1],o.b*r[2]);c.setRGB(o.r*(1+r[0])/2,o.g*(1+r[1])/2,o.b*(1+r[2])/2)});
 if(!kc)for(const l of lights){l.layers.enable(L3);scene.add(l)}
 let dome=null,domeObjs;if(map){if(!kc)scene.add(map.root);const G=map.groups;domeObjs=[G.ground,G.backdrop,G.edge,G.water].filter(Boolean)}else{const n0=scene.children.length;dome=buildDome(scene);domeObjs=scene.children.slice(n0)}
 if(!REN3){REN3=new T.WebGLRenderer({canvas:b3cv,antialias:LV3.lv<2,powerPreference:'high-performance'});for(const x of['KHR_parallel_shader_compile','WEBGL_multi_draw','EXT_texture_filter_anisotropic'])REN3.extensions.has(x)}/* 그래픽카드에 물어보는 일은 밀린 일이 없는 지금: 나중에 물으면 밀린 일이 다 끝날 때까지 화면이 굳음 */const ren=REN3;ren.debug.checkShaderErrors=!!navigator.webdriver;ren.setPixelRatio(pxr3());
 P3.env=P3.ready&&!P3.toon?envFor3(ren):null;   // 만화풍 칠은 주변 빛을 쓰지 않음: 굽지 않아 출격이 빨라짐
 const cam=new T.PerspectiveCamera(30,1,.1,map?9000:120);cam.layers.set(L3);
 // 등장 때 돔 천장에서 내려오는 빛기둥
 const beam=new T.Mesh(new T.CylinderGeometry(.3,.95,16,20,1,true),new T.MeshBasicMaterial({color:0xffe2a8,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));beam.layers.set(L3);beam.visible=false;scene.add(beam);
 P3A=makePts(true);P3S=makePts(false);CHIPS=[];LREQ=[];CAS=[];BCAS=[];FLS=[];RIC=[];MAGS=[];scene.add(P3S);scene.add(P3A);
 const shots=makeShots();for(const k in shots)scene.add(shots[k]);
 B3={S:null,scene,cam,ren,R:{A:null,B:null},covers:[],chunks:[],shots,beam,FX:[],FL:[],evIdx:0,acc:0,speed:B3speed,t:0,last:performance.now(),shake:0,cx:0,hw:9,slow:1,
  cine:null,Q:[],reel,heat:!!(pre&&pre.heat),hold:!reel,dome,domeObjs,map,mapKey:map?MAP3:'dome',fps:{n:0,t:0,txt:''},lights,M:{my,en,ia:CUR,ib:0,round:0,log:[],lastA:-1,lastB:-1,coverHp:{}},bk:{bags:{},recent:{},used:new Set(),last:{},any:-9,cur:[],log:[]}};
 PROPS3=kc?kc.props:[];JOLT3.clear();SCORCH3=kc?kc.scorch:null;if(kc)KEPTC3=null;else if(map&&(MAP3==='city'||MAP3==='seoul')){scorchInit3(scene);props3Init(map,scene)}if(reel&&await off())return;
 AUTOQ3=!LV3.pick;if(kc){if(window.WET3)botRim3(map)}else if(map&&MAP3==='seoul'){if(window.WET3){WET3.city(map,scene);botRim3(map);lights[0].intensity=2.05;if(map.mood){lights[0].position.set(...map.mood.sun);lights[0].intensity=map.mood.key}}if(reel&&await off())return;bakeMap3(map,cityL);botLight3(map,lights);if(reel&&await off())return}if(!reel||B3.heat){if(AUTOQ3&&(LV3.lite||0)>(LV3.lv?1:0))down3();else if(AUTOQ3&&LV3.fps>=55&&LV3.lv>LV3.top&&!LV3.lite&&!B3.heat)LV3.lv--;if(!B3.heat)LV3.fps=0}QUAL3=LAD3[LV3.lv][0];if(MAPFAIL3){MAPFAIL3=false;toast3('전장을 불러오지 못해 강철 돔에서 시작합니다')}const b=B3,heat=b.heat;if(!heat){SND.init();SND.speed=B3speed;if(reel)SND.music(mus3('battle'));document.getElementById('b3d').classList.add('open')}
 if(B3.heat&&(pre.show||pre.keep)&&map){B3.keepCity={key:MAP3,variant:pre.variant};B3.city0=new Set(scene.children.filter(o=>o!==beam&&o!==P3A&&o!==P3S&&!Object.values(shots).includes(o)))}
 step3('기체 배치');setupFx3();setQual3(QUAL3);if(reel&&await off())return;if(!reel){await gate3('기체 배치 중…',.35);if(B3!==b)return}warmKit3(b);
 if(!reel){const M=b.M,ia=window.S2&&window.CHEM3?CHEM3.first(M):M.ia;b.pre3={};for(const[w,sp,k]of[['A',M.my[ia].spec,.38],['B',M.en[M.ib].spec,.42]]){await gate3('기체 배치 중…',k);if(B3!==b)return;b.pre3[w]={sp,R:addRobot3({...sp,team:w})}}await gate3('기체 배치 중…',.45);if(B3!==b)return}   // 두 기체를 한 장에 하나씩 세움(startRound3이 그대로 받음)
 startRound3();resize3D();ord3();
 if(reel){if(await off())return;pre.prep();if(await off())return;if(pre.show){const G=()=>gentle3(b.ren,b.scene,b.cam,{rt:b.useComp&&b.comp?b.comp.renderTarget2:null,dead:()=>B3!==b,show:k=>pre.show(.75+k*.25)});pre.show(.3);await off();dry3(b);await ready3(b.ren,pre.dead,k=>pre.show(.3+k*.4));await dryRun3(b,pre.dead);pre.show(.72);await ready3(b.ren,pre.dead);await G();HEAT3.done=true;close3D();return}if(await warmA3(b,pre.dead,heat?3:1)){if(B3===b)close3D();return}if(await off())return;dry3(b);await ready3(b.ren,pre.dead);if(await off())return;await gentle3(b.ren,b.scene,b.cam,{rt:b.useComp&&b.comp?b.comp.renderTarget2:null,dead:()=>pre.dead()||B3!==b});if(await off())return;if(heat){await dryRun3(b,pre.dead);await ready3(b.ren,pre.dead);if(await off())return;HEAT3.done=true;close3D();return}}
 else{const t='장면 준비 중…';await gate3(t,.48);await slice3(b,()=>B3!==b);if(B3!==b)return;dry3(b);await gate3(t,.5);await ready3(b.ren,()=>B3!==b,(k0=>k=>gate3(performance.now()-k0>3000?`장면 준비 중 ${Math.round(k*100)}%. 처음 한 번만 오래 걸립니다`:t,.5+k*.5))(performance.now()));if(B3!==b)return;b.hold=false;SND.music(mus3('battle'));nextCine3();dry3(b,0);await ready3(b.ren,()=>B3!==b);if(B3!==b)return;await gentle3(b.ren,b.scene,b.cam,{rt:b.useComp&&b.comp?b.comp.renderTarget2:null,dead:()=>B3!==b,show:k=>gate3('장면 마무리 중…',.9+k*.08)});if(B3!==b)return;await first3(b);if(B3!==b)return;HEAT3.done=true;b.last=performance.now();if(b.cine)b.cine.at=b.last}
 TICK3=performance.now();cancelAnimationFrame(RAF3);RAF3=requestAnimationFrame(tick3D)}
window.RA={add3:s=>addRobot3(s),drop3:R=>dropRobot3(R),stand3:(R,S,t,dt)=>{pose3(R,S,t,dt);batchSync3(R)},w3,SC3,/* 시험장 둘러보기(lab-look.js)가 크기 비교용 기체를 세울 때 씀 */P3,ghost3,slotUse3,preMap3,loadParts3D,envFor3,makeRobot3D,sockReport3,sock3,asmPose3,fx3:(w,k,el,hold)=>{const R=B3&&B3.R[w];if(!R)return;const n0=FLS.length;muzzleFx(R,{kind:k,elem:el},muzzleOf(R,'weapon'));if(hold)for(let i=n0;i<FLS.length;i++)FLS[i].life*=hold;return[FLS.length,BCAS.length,CAS.length]},hit3:f=>arrive3(f),fxn3:()=>[FLS.length,BCAS.length,CAS.length],   /* fx3: 화면 검사·캡처용 발사 연출 */open3D:pre=>open3D(pre),restart3:pre=>restart3(pre),heat3:pre=>heat3(pre),city3:(k,v)=>city3(k,v),slowGL3:()=>SLOWGL3.on,keep3:r=>keep3(r),gentle3:(...a)=>gentle3(...a),step3,close3D:()=>close3D(),endPanel:html=>{const be=document.getElementById('b3end');be.innerHTML=html;be.classList.add('open');return be},MAPS3,SIM,get B3(){return B3},get props3(){return PROPS3.map(P=>({kind:P.kind,st:P.st}))},get scorch3(){return SCORCH3?SCORCH3.n:-1}};
function gunShort3(L){const n=new Map();for(const g of L){const k=/브레이커|헤드|철퇴|^다총열|^4연장/.test(g.w.name)?g.w.name.split(' ').pop():g.w.name.split(' ')[0];n.set(k,(n.get(k)||0)+1)}return[...n].map(([k,c])=>c>1?k+' ×'+c:k).join(' + ')}   // 아래 칸에서 무기 이름이 잘리지 않게(3탄): 기관포 ×2 + 브레이커
function close3D(){step3('');if(!B3)return;const b=B3;B3=null;keep3(b.ren);const be=document.getElementById('b3end');be.classList.remove('open');be.innerHTML='';document.getElementById('b3pit').classList.remove('open');b3cv.style.filter='';edgeMat.visible=true;if(!b.heat){SND.stopLoops();SND.stopMusic();document.getElementById('b3d').classList.remove('open');if(LASTPRE&&LASTPRE.onClose)LASTPRE.onClose()}
 if(b.keepCity&&b.city0){for(const o of b.scene.children.slice())if(!b.city0.has(o)){b.scene.remove(o);dropObj3(o)}KEPTC3={...b.keepCity,scene:b.scene,map:b.map,lights:b.lights,props:PROPS3,scorch:SCORCH3}}else dropObj3(b.scene);
 window.LOOK3&&LOOK3.drop();if(b.comp)b.comp.dispose();if(b.hcB){b.hcB.rt.dispose();b.hcB.m.geometry.dispose();dropMat3(b.hcB.m.material)}for(const l of b.lp||[])l.dispose();b.ren.renderLists.dispose()}
let REN3=null;
let B3speed=1;
function resize3D(){if(!B3)return;const w=b3cv.clientWidth,h=b3cv.clientHeight;B3.ren.setSize(w,h,false);if(B3.comp){B3.comp.setPixelRatio(B3.ren.getPixelRatio());B3.comp.setSize(w,h)}B3.cam.aspect=w/h;B3.cam.updateProjectionMatrix();
 fitOv3();
 const uS=h*B3.ren.getPixelRatio()/(2*Math.tan(B3.cam.fov*Math.PI/360));P3A.material.uniforms.uS.value=uS;P3S.material.uniforms.uS.value=uS;P3A.material.uniforms.uMax.value=P3S.material.uniforms.uMax.value=h*B3.ren.getPixelRatio()*.2}   // 불꽃 한 점은 화면 높이의 20%까지만(가까운 연출 카메라에서 하얗게 덮이는 것 방지)
addEventListener('resize',()=>resize3D());
document.getElementById('go3d').onclick=()=>open3D();
