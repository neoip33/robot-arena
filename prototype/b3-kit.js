/* 기체를 장면에 올리기: 그림자·발밑 고리, 그리기 묶기, 먼 기체 가볍게
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 경기 준비 ── */
// 날씨가 기체에 주는 빛(맵 변형 mood.bot, 지금은 노을만): 해를 등진 주황 역광과 윤곽 빛, 카메라 쪽으로 길게 눕는 그림자. 도시는 빛을 이미 구워 둔 뒤라 안 바뀜
function botLight3(map,lights){const o=map&&map.mood&&map.mood.bot;if(!o)return;['key','fill','amb'].forEach((k,i)=>{if(!o[k])return;lights[i].color.setRGB(...o[k][0]);lights[i].intensity=o[k][1];if(o[k][2])lights[i].position.set(...o[k][2])})}
function botRim3(map){if(!window.FEEL3||!FEEL3.rim)return;const o=map&&map.mood&&map.mood.bot;if(o&&o.rim)FEEL3.rim(o.rim[1],o.rim[0]);else FEEL3.rim(.42)}
// 긴 그림자: 두 다리에서 시작해 몸통 폭으로 넓어지고 끝으로 갈수록 옅어짐. 그림 없이 점마다 진하기만 줌
function castGeo3(w,l){const X=16,Y=12,g=new T.PlaneGeometry(w,l,X,Y).translate(0,-l/2,0),n=g.attributes.position.count,c=new Float32Array(n*4),sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
 for(let i=0;i<n;i++){const u=Math.abs(g.attributes.position.getX(i))/(w/2),v=-g.attributes.position.getY(i)/l,leg=sm(.72,.5,u)*sm(.1,.3,u),body=sm(1,.62,u),k=sm(.22,.42,v);c[i*4+3]=(leg*(1-k)+body*k)*sm(1,.25,v)}
 g.setAttribute('color',new T.BufferAttribute(c,4));return g}
// 팀 표식: 발밑 고리(내 편 청록·상대 빨강). 기체 색은 그대로 두고 누가 누구인지 한눈에
let shT3=null;function shTex3(){if(shT3)return shT3;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.72)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return shT3=new T.CanvasTexture(c)}
function teamRing3(R){const t=R.spec.team;if(!t)return;const c=t==='A'?0x35d6c4:0xff5040,r=Math.max(.9,footRad3(R,true)*SC3*1.05),g=new T.Group();
 const m=(geo,op)=>{const k=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide}));k.rotation.x=-Math.PI/2;k.renderOrder=1;g.add(k);return k};
 m(new T.RingGeometry(r*.9,r,48),.85);m(new T.CircleGeometry(r*.9,48),window.S3?.05:.14);m(new T.RingGeometry(r*1.06,r*1.1,48,1,0,Math.PI*.5),.6).rotation.z=Math.PI*.25;
 g.position.y=.04;g.userData.team=1;g.traverse(o=>o.layers.enableAll());R.mirror.add(g);R.teamRing=g}
function addRobot3(spec){const R=makeRobot3D(spec);B3.scene.add(R.mirror);teamRing3(R);if(R.xrayM)R.mirror.traverse(o=>{if((o.isMesh||o.isLine)&&!o.userData.xray&&o.renderOrder<2)o.renderOrder=2});   // 투시 윤곽은 맵에 가린 곳만: 자기 몸 조각이 먼저 그려지면 자기 뒤쪽이 줄무늬로 비침
const soft=window.S3&&shTex3(),sh=new T.Mesh(soft?new T.PlaneGeometry(3.3,3.3):new T.CircleGeometry(.9,24),new T.MeshBasicMaterial(soft?{color:0,map:soft,transparent:true,opacity:.8,depthWrite:false}:{color:0,transparent:true,opacity:.45,depthWrite:false}));if(soft)sh.renderOrder=.96;/* 젖은 바닥 거울(.95) 위에 얹혀야 발이 땅에 붙어 보임 */sh.rotation.x=-Math.PI/2;sh.position.y=.01;sh.layers.set(L3);B3.scene.add(sh);R.shadow=sh;{const o=B3.map&&B3.map.mood&&B3.map.mood.bot;if(o&&o.cast){const[w,l,a,op]=o.cast,q=R.cast=new T.Mesh(castGeo3(w,l),new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:op,depthWrite:false}));q.rotation.z=a;q.position.z=.004;q.renderOrder=sh.renderOrder=.96;/* 젖은 바닥 반사(.95) 위에 */if(!soft)sh.material.opacity=.55;q.layers.set(L3);sh.add(q)}}R.eyeK=1;batchRobot3(R);
 if(B3.mapKey!=='dome'){window.FEEL3&&FEEL3.warm&&FEEL3.warm(R);window.HITFX&&HITFX.warm(R);window.AMMO3&&AMMO3.warm&&AMMO3.warm(R)}return R}   // 맞은 자국·윤곽 빛 재질을 처음부터 입혀 둠(첫 피격 때 새로 만들며 멈칫하던 것)
/* 싸우는 도중에 처음 나오는 것(부서진 조각·잔해·빈 탄창·떨어지는 외벽)의 재질을 보이지 않게 한 개씩 넣어 두어 출격 준비 때 함께 만들어지게 함 */
function warmKit3(b){const g=new T.Group(),geo=new T.BoxGeometry(.1,.1,.1);g.visible=false;shm3();for(const m of[SHM3[0],rubbleMat3(),new T.MeshLambertMaterial({color:0x3a3f52}),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),new T.MeshBasicMaterial({transparent:true,opacity:0,side:T.BackSide,depthWrite:false})/* 약점 테두리(feel3 chanceOn) */])g.add(new T.Mesh(geo,m));b.scene.add(g);window.MOVE3&&MOVE3.prep&&MOVE3.prep(b);if(window.CHEMST){b.GRAD=GRAD3;CHEMST.prep(b)}window.ENTRY3&&ENTRY3.prep&&ENTRY3.prep(b);if(window.BLAST3&&BLAST3.prep&&B3===b)BLAST3.prep();if(b.map&&window.CITY3&&CITY3.prep)CITY3.prep();window.BOOM3&&BOOM3.prep()}
/* ── 기체 그리기 묶기(2026-12-22, 3팀): 전투 기체 한 대는 조각 70여 개 + 외곽선 70여 개라 그리기가 150회 가까이 듦. 재질이 같은 조각을 BatchedMesh 하나로 그려 10회 안팎으로 줄임.
 원래 조각은 그대로 두고(파손·분리·광선 검사가 씀) 층(layers)만 비워 안 그림. 매 화면 자리·보임·색을 옮겨 적고, 떨어져 나간 조각은 묶음에서 빠져 원래대로 그려짐 ── */
const BGEO3=new Map();
function batGeo3(g,cell=0){const key=g.uuid+(cell?'|'+cell.toFixed(5):'');let n=BGEO3.get(key);if(n)return n;n=new T.BufferGeometry();for(const[k,sz]of[['position',3],['normal',3],['uv',2]]){const A=g.attributes[k],c=g.attributes.position.count,a=new Float32Array(c*sz);if(A)for(let i=0;i<c;i++){a[i*sz]=A.getX(i);a[i*sz+1]=A.getY(i);if(sz>2)a[i*sz+2]=A.getZ(i)}n.setAttribute(k,new T.BufferAttribute(a,sz))}
 if(g.index)n.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array),1));else{const c=g.attributes.position.count,a=new Uint32Array(c);for(let i=0;i<c;i++)a[i]=i;n.setIndex(new T.BufferAttribute(a,1))}if(cell)thinGeo3(n,cell);BGEO3.set(key,n);return n}
// 좌우를 뒤집어 붙인 조각(오른쪽 허벅지·정강이·어깨 장갑)용: 묶음(BatchedMesh)은 조각마다 앞뒷면을 바꿔 주지 않아, 외곽선 껍질의 앞면이 그려져 장갑이 통째로 새까만 덩어리로 보였음(윤호 '검은 그림자 덩어리'). 삼각형 도는 방향을 뒤집어 넣음
function flipGeo3(g){const key=g.uuid+'|뒤집음';let n=BGEO3.get(key);if(n)return n;n=new T.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);const a=g.index.array.slice();for(let i=0;i<a.length;i+=3){const t=a[i+1];a[i+1]=a[i+2];a[i+2]=t}n.setIndex(new T.BufferAttribute(a,1));BGEO3.set(key,n);return n}
// 가벼운 화질용 면 줄이기: 한 칸(cell) 안에 모인 꼭짓점을 같은 자리로 모으고 납작해진 삼각형을 버림. 그림 좌표와 면 방향은 그대로라 무늬가 어긋나지 않음
function thinGeo3(n,cell){const P=n.attributes.position.array,c=P.length/3,at=new Map(),rep=new Uint32Array(c);for(let i=0;i<c;i++){const k=Math.round(P[i*3]/cell)+','+Math.round(P[i*3+1]/cell)+','+Math.round(P[i*3+2]/cell);let j=at.get(k);if(j===undefined){j=i;at.set(k,i)}rep[i]=j}
 const I=n.index.array,out=[];for(let i=0;i<I.length;i+=3){const a=rep[I[i]],b=rep[I[i+1]],d=rep[I[i+2]];if(a!==b&&b!==d&&a!==d)out.push(I[i],I[i+1],I[i+2])}
 for(let i=0;i<c;i++){const j=rep[i];if(j!==i){P[i*3]=P[j*3];P[i*3+1]=P[j*3+1];P[i*3+2]=P[j*3+2]}}
 const map=new Int32Array(c).fill(-1),keep=[];for(let i=0;i<out.length;i++){const v=out[i];if(map[v]<0){map[v]=keep.length;keep.push(v)}out[i]=map[v]}
 for(const[k,z]of[['position',3],['normal',3],['uv',2]]){const A=n.attributes[k].array,B=new Float32Array(keep.length*z);for(let i=0;i<keep.length;i++)for(let j=0;j<z;j++)B[i*z+j]=A[keep[i]*z+j];n.setAttribute(k,new T.BufferAttribute(B,z))}
 n.setIndex(new T.BufferAttribute(new Uint32Array(out),1))}
function batchRobot3(R){if(!R.glb||!P3.toon)return;const bins=new Map();R.mirror.updateMatrixWorld(true);const md=R.mirror.matrixWorld.determinant();
 R.mirror.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isBatchedMesh||o.isSkinnedMesh||Array.isArray(o.material)||o.userData.xray||!(o.layers.mask&(1<<L3)))return;const M=o.material;let k=null;
  if(M===OLM3||M===OLB3)k='외곽';else if(M.isMeshToonMaterial&&!M.transparent&&M.side===T.FrontSide&&!M.vertexColors){if(M.map){if(o.userData.glbSlot==null||(R.legU&&!R.legJ&&o.userData.glbSlot===1))return;/* 다리를 셰이더로 흔드는 옛 하체만 빼고 묶음 */k='그림'+o.userData.glbSlot+M.map.uuid+M.color.getHexString()}else if(M.emissive.getHex()===0)k='민'+(M.gradientMap?M.gradientMap.uuid:'')}else if(M.isMeshBasicMaterial&&o.userData.glbSlot!=null&&!M.map&&!M.transparent&&M.side===T.FrontSide)k='빛';   // 눈·코어처럼 빛나는 작은 조각: 색만 다르므로 한 번에 그림(기체마다 약 20번이던 것)
  if(k){if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o)}});
 R.bat=[];for(const[k,os]of bins){const tri=o=>o.geometry.index?o.geometry.index.count:0;if(os.length<2&&tri(os[0])<4500)continue;const thin=[0,0,.02,.02,.026,.03][LV3.lv],wide=k==='외곽'?1.5:1;
  // 조각마다 세 벌: 가까이서 쓰는 것과, 멀 때 쓰는 가벼운 것 둘(LOD3). 바꾸는 때는 lodOf3
  const cut=(o,cell,min)=>{const b=batGeo3(o.geometry,!cell||tri(o)<min?0:cell*wide/Math.max(1e-6,o.matrixWorld.getMaxScaleOnAxis()));return o.matrixWorld.determinant()*md<0?flipGeo3(b):b},gs=os.map(o=>cut(o,thin,1500)),far=LOD3.map(c=>os.map((o,i)=>c>thin?cut(o,c,300):gs[i])),uq=[...new Set([gs,...far].flat())];let v=0,ix=0;for(const g of uq){v+=g.attributes.position.count;ix+=g.index.count}
  const lit=k==='빛',plain=lit||k[0]==='민',mat=lit?new T.MeshBasicMaterial():plain?new T.MeshToonMaterial({gradientMap:os[0].material.gradientMap}):os[0].material;if(plain&&!lit&&window.LOOK3)LOOK3.mat(mat);const B=new T.BatchedMesh(os.length,v,ix,mat);B.frustumCulled=false;B.perObjectFrustumCulled=false;B.sortObjects=false;B.layers.set(L3);B.renderOrder=R.xrayM?2:0;B.userData.outline=1;B.userData.bat=1;B.raycast=()=>{};
  const id=new Map(uq.map(g=>[g,B.addGeometry(g)])),rec=os.map((o,i)=>({o,g:o.geometry,i:B.addInstance(id.get(gs[i])),L:[gs[i],...far.map(f=>f[i])].map(g=>id.get(g)),l:0,c:null,on:true}));R.mirror.add(B);R.bat.push({B,rec,plain,ol:k==='외곽'});
  // 2탄: 건물에 가린 곳만 팀색 빗금으로 비침(겉껍질을 한 번 더 그림. 맵 다음, 기체 앞 순서)
  if(window.S2&&k==='외곽'&&R.xrayM){const xm=xrayTeam(R.spec.team);xm.vertexShader='#include <batching_pars_vertex>\nvoid main(){vec3 transformed=position;mat4 bm=mat4(1.);\n#ifdef USE_BATCHING\nbm=getBatchingMatrix(getIndirectIndex(gl_DrawID));\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*bm*vec4(transformed,1.);}';
   // 빗금은 성긴 무늬라 모양을 굵게 줄여도 같아 보임. 모든 화질에서 윤곽 삼각형의 4분의 1쯤으로 그림(2026-12-25)
   const xq=[...new Set(gs)],xg=new Map(gs.map((g,i)=>[g,batGeo3(g,.1/Math.max(1e-6,os[i].matrixWorld.getMaxScaleOnAxis()))])),xu=[...new Set(xg.values())];v=ix=0;for(const g of xu){v+=g.attributes.position.count;ix+=g.index.count}
   const X=new T.BatchedMesh(os.length,v,ix,xm);X.frustumCulled=false;X.perObjectFrustumCulled=false;X.sortObjects=false;X.layers.set(L3);X.renderOrder=1;X.userData.outline=1;X.userData.bat=1;X.userData.xray=true;X.raycast=()=>{};
   const xi=new Map(xq.map(g=>[g,X.addGeometry(xg.get(g))]));R.mirror.add(X);R.bat.push({ol:true,B:X,rec:os.map((o,i)=>({o,g:o.geometry,i:X.addInstance(xi.get(gs[i])),c:null,on:true})),plain:false})}}}
/* 멀 때 가벼운 기체: 모양을 뭉개는 칸(cell)에서 점이 움직이는 거리(보통 칸의 3분의 1)가 화면에서 1점보다 작아질 때만 그 벌을 씀(눈으로 가릴 수 없는 크기). 다가가면 바로 되돌리고, 경계에서 왔다 갔다 하지 않게 조금 넉넉히 둠.
   화면 크기로 재므로 해상도가 낮은 폰은 더 일찍, 큰 화면은 더 늦게 바뀜. 끄고 비교하려면 LOD3.off=true */
const LOD3=[.03,.042],_lp=new T.Vector3();window.LOD3=LOD3;
function lodOf3(R){const b=B3;if(LOD3.off||!b||!b.cam)return LOD3.off?LOD3.force||0:0;const e=R.bat[0].rec[0].o.matrixWorld.elements,H=b.ren.domElement.height,px=(c,h)=>h/(2*Math.tan(c.fov*Math.PI/360)*Math.max(.5,_lp.set(e[12],e[13],e[14]).distanceTo(c.position)-1.6));
 let k=px(b.cam,H);if(b.hc&&b.hcam&&b.R[b.hc.w]===R)k=Math.max(k,px(b.hcam,H*.25));let l=0;for(let i=0;i<LOD3.length;i++)if(LOD3[i]*.35*k<((R.lod||0)>i?1.05:.95))l=i+1;return R.lod=l}
const _bi=new T.Matrix4(),_bm=new T.Matrix4();let BSN3=0;
/* three.js는 "투명 + 양면" 재질을 뒷면·앞면으로 두 번 그리고, 그때마다 재질을 새것처럼 다시 확인함(높음에서 한 장에 127번, 약 1.7ms).
   빛을 더하기만 하는 재질과 평평한 판은 한 번에 그려도 그림이 같으므로 한 번만 그리게 함 */
const flat3=g=>!!g&&(/^(Plane|Circle|Ring|Shape)Geometry$/.test(g.type)||((g.index||g.attributes.position||{}).count||9)<=6);   // 6 = 삼각형 두 개짜리 판
function once3(scene){scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.transparent&&m.side===T.DoubleSide&&!m.forceSinglePass&&(m.blending===T.AdditiveBlending||flat3(o.geometry)))m.forceSinglePass=true})}
function batchSync3(R){if(!R||!R.bat||!R.mirror.visible)return;R.mirror.updateMatrixWorld();_bi.copy(R.mirror.matrixWorld).invert();const lod=R.bat.length?lodOf3(R):0,n=++BSN3,shown=p=>{if(p===R.mirror)return 1;if(!p)return-1;if(p._bsn!==n){const u=shown(p.parent);p._bsv=u<0?-1:p.visible?u:0;p._bsn=n}return p._bsv};   // 1 보임 / 0 숨김 / -1 기체에서 떨어짐. 답은 물체에 적어 둠(장마다 표를 새로 만들지 않게)
 for(const{B,rec,plain}of R.bat){for(const r of rec){const o=r.o,v=shown(o),own=v<0||o.geometry!==r.g,on=v===1&&!own;if(own){if(!o.layers.mask)o.layers.set(L3)}else o.layers.mask=0;
   if(on!==r.on){r.on=on;B.setVisibleAt(r.i,on)}if(!on)continue;if(r.L&&r.l!==lod){if(r.L[r.l]!==r.L[lod])B.setGeometryIdAt(r.i,r.L[lod]);r.l=lod}B.setMatrixAt(r.i,_bm.multiplyMatrices(_bi,o.matrixWorld));if(plain){const c=o.material.color,h=c.r*7+c.g*131+c.b*2011;if(h!==r.c){r.c=h;B.setColorAt(r.i,c)}}}
  if(plain&&B.material.emissive)B.material.emissive.setScalar(R.glbE||0)}}
function dropRobot3(R){if(R&&R.bat)for(const{B,plain}of R.bat){B.dispose();if(plain)B.material.dispose()}if(!R)return;B3.scene.remove(R.mirror);B3.scene.remove(R.shadow);R.mirror.traverse(o=>{if(o.geometry)o.geometry.dispose()});R.shadow.geometry.dispose()}
function clearChunks3(){for(const c of B3.chunks||[]){chunkDel3(c);B3.scene.remove(c.m);c.m.traverse(o=>o.geometry&&o.geometry.dispose())}B3.chunks=[]}
