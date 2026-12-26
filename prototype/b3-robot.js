/* 전투 로봇 만들기: 부품 모델 불러오기, 끼우기, 조립 연출 순서, 파손과 떨어지는 장갑
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ══════ 3D 전투 1단계 (시험) ══════
 조립 정보 → 독립된 3D 로봇(로봇 공장) → 강철 돔 3D 무대 → 옆 고정 카메라. 전투 계산(battle-sim)은 도트 전투와 똑같이 쓰고 그림만 3D.
 원본 조각은 파손 계산용으로만 두고(그리지 않음), 화면에는 관절마다 재질별로 합친 덩어리만 그려서 그리기 횟수를 줄임 */
const L3=5,SC3=.41;   // L3 = 3D 전투 카메라가 보는 층, SC3 = 경기장 1m가 3D 몇 칸인지(로봇 키 8m ≈ 3.3칸)
const w3=(x,y)=>[(x-SIM.C.arena/2)*SC3,(y-SIM.C.depth/2)*SC3];
const glow3=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false});
/* ── 3D 모델 부품(Tripo, 0.5~2성) ──
   겉모습은 모델(models/parts/*.glb), 관절·맞는 자리·파손 뒤 드러나는 뼈대는 코드 로봇을 그대로 씀.
   spec.parts={legs,body,head}(부품 이름)와 spec.equip[i].key(무기 이름)가 모델 목록에 있으면 그 부위를 모델로 덮음 */
const P3={list:[],by:{},src:{},ready:null,envs:new Map(),env:null,toon:true};   // toon: 전투는 만화풍 칠(3단 칠+외곽선, 2026-12-21 윤호 확정). 조립 화면(garage.js)은 false로 정교한 3D
// 만화풍 칠: 3단 밝기 그림 + 뒤집은 껍질 외곽선. 외곽선 두께는 화면 속 크기와 상관없이 세계 단위로 일정(모델 크기 배율로 나눔)
const GRAD3=(()=>{const t=new T.DataTexture(new Uint8Array([90,170,255]),3,1,T.RedFormat);t.minFilter=t.magFilter=T.NearestFilter;t.needsUpdate=true;return t})();
const OLMAX3=.0052;   // 외곽선이 화면 높이의 0.26%(720에서 약 1.9픽셀)를 넘지 않게: 등장·승리 컷처럼 가까울 때 먹칠처럼 두꺼워지던 것(총괄 검토)
const OLM3=(()=>{const m=new T.MeshBasicMaterial({color:0x111722,side:T.BackSide});
 m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','mat4 olM=mat4(1.);\n#ifdef USE_BATCHING\n olM=batchingMatrix;\n#endif\n float olV=max(.01,-(modelViewMatrix*(olM*vec4(position,1.))).z)/projectionMatrix[1][1];vec3 transformed=position+normal*(min(.03,olV*OLMAX)/max(1e-5,length((modelMatrix*olM)[0].xyz)));'.replace('OLMAX',OLMAX3.toFixed(5)))};m.customProgramCacheKey=()=>'ol3b';return m})();
const OLB3=(()=>{const m=OLM3.clone();m.onBeforeCompile=OLM3.onBeforeCompile;m.customProgramCacheKey=OLM3.customProgramCacheKey;m.color.set(0x5a100c);return m})();   // 보스 외곽선(어두운 붉은색)
const OLBM3=new Map(),olBoss3=c=>{if(!c)return OLB3;if(!OLBM3.has(c)){const m=OLB3.clone();m.onBeforeCompile=OLB3.onBeforeCompile;m.customProgramCacheKey=OLB3.customProgramCacheKey;m.color.set(c);OLBM3.set(c,m)}return OLBM3.get(c)};   // 보스마다 다른 외곽선 색(boss.json outline)
const OLG3=new Map(),OLCELL3=.07;
/* 외곽선용 껍질: 반지름의 7%보다 가까운 점을 하나로 합치고 납작해진 삼각형을 버려 가볍게(로봇 삼각형의 절반이 외곽선이었음). 색·무늬가 없는 검은 껍질이라 티가 안 남. 크고 얇은 판(팔 방패)은 앞뒤가 한 점으로 합쳐져 껍질이 판을 뚫고 나오므로 std.json의 ol로 더 촘촘하게 */
function olGeo3(g,cell=OLCELL3){if(OLG3.has(g.uuid))return OLG3.get(g.uuid);const P=g.attributes.position,I=g.index;if(!g.boundingSphere)g.computeBoundingSphere();const q=Math.max(1e-4,g.boundingSphere.radius*cell),M=new Map(),id=new Uint32Array(P.count),pos=[],cnt=[];
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),k=Math.round(x/q)+','+Math.round(y/q)+','+Math.round(z/q);let v=M.get(k);if(v===undefined){v=cnt.length;M.set(k,v);cnt.push(0);pos.push(0,0,0)}id[i]=v;cnt[v]++;pos[v*3]+=x;pos[v*3+1]+=y;pos[v*3+2]+=z}
 for(let v=0;v<cnt.length;v++)for(let a=0;a<3;a++)pos[v*3+a]/=cnt[v];
 const ix=[],N=I?I.count:P.count;for(let i=0;i<N;i+=3){const a=id[I?I.getX(i):i],b=id[I?I.getX(i+1):i+1],c=id[I?I.getX(i+2):i+2];if(a!==b&&b!==c&&a!==c)ix.push(a,b,c)}
 const n=new T.BufferGeometry();n.setAttribute('position',new T.Float32BufferAttribute(pos,3));n.setIndex(ix);n.computeVertexNormals();OLG3.set(g.uuid,n);return n}
/* 부품 모델 지연 로딩: 목록(parts.json)만 먼저 받고, GLB는 필요한 것만 P3.need(이름들)로 받음(같은 이름은 한 번만).
   P3.loadAll()은 나머지를 뒤에서 3개씩 차례로 받음. 받을 때마다 P3.onLoad(이름) 호출(조립 화면의 부품 사진 채우기) */
P3.loading={};P3.onLoad=null;
function loadParts3D(names){const base=P3.base||(P3.base=(async()=>{const d=await(await fetch('models/parts.json')).json();P3.list=d.parts;for(const p of d.parts)P3.by[p.name]=p;
  try{P3.sockJSON=(await(await fetch('models/sockets.json')).json()).parts||{}}catch(e){P3.sockJSON={}}   // 찍어 둔 소켓(없으면 자동 계산)
  P3.loader=IOS3.slim(new T.GLTFLoader());P3.loader.setMeshoptDecoder(T.MeshoptDecoder)})());
 const r=base.then(()=>P3.need(names===undefined?P3.list.map(p=>p.name):names));if(names===undefined)P3.ready=r;else if(!P3.ready)P3.ready=base;return r}
// 인간형 바디는 팔 모델(목록에는 안 나오는 부품, std.json arm)을 같이 받음
const withArm3=ns=>{const o=[...(ns||[])];for(const n of ns||[]){const p=n&&P3.by[n];for(const a of[p&&p.arm,p&&p.obsName,p&&p.backMount])if(a&&!o.includes(a))o.push(a)}return o};
P3.need=names=>Promise.all(withArm3(names).filter(n=>n&&P3.by[n]&&P3.by[n].file).map(n=>P3.loading[n]||(P3.loading[n]=(async()=>{const p=P3.by[n];
  const load=async f=>{const g=(await P3.loader.loadAsync(f)).scene;const w=new T.Group();g.rotation.y=p.fwd==='x'?-Math.PI/2:0;w.add(g);w.updateMatrixWorld(true);   // 앞쪽을 +z로
   g.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();o.castShadow=false}});return w};
  const dir=p.boss?'models/boss/':p.std?'models/std/':'models/parts/',[w]=await Promise.all([load(dir+p.file),p.arm&&P3.need([p.arm]),p.backMount&&P3.need([p.backMount]),p.obsName&&P3.need([p.obsName])]);   // 팔까지 온 뒤에야 바디를 받은 것으로 침(팔 없이 먼저 서지 않게)
  P3.src[p.name]={g:w,gt:null,box:new T.Box3().setFromObject(w),p,loadToon:p.std&&p.toon?()=>load(dir+p.toon):null};try{P3.onLoad&&P3.onLoad(p.name)}catch(e){console.warn(e)}})())));
/* 체험판 기준(스탠다드) 부품: models/std/std.json. file이 없는 부품은 임시(코드로 그린 받침). slice=true면 부품 목록을 기준 부품만으로 바꿈(예전 46개는 숨김, 지우지 않음) */
P3.loadStd=async slice=>{if(!P3.std){const d=await NEW3.load();/* 근접 새 무기·장갑 파괴 철퇴·미사일 탄막, 3탄의 정식판 0.5~3성 부품(lab-in-trial.js) */if(/[?&]lab\b/.test(location.search))for(const f of await Promise.all(['full','high'].map(n=>fetch(`models/full/${n}.json`).then(r=>r.json()).catch(()=>null))))if(f){d.parts.push(...f.parts);(d.arms||(d.arms=[])).push(...f.arms||[])}/* 정식판 부품 0.5~3성(full)·3.5~5성(high): 시험장에서만 */P3.std=d.parts;
  if(!window.S2)d.parts=P3.std=d.parts.filter(p=>p.slice!==2);/* 2탄 전용 부품(4족·미사일·방패) */if(window.S2)for(const p of d.arms||[]){p.std=true;P3.by[p.name]=p}for(const p of d.parts){p.std=true;if(!window.S2){delete p.bodyType;delete p.arm}/* 바디 유형(인간형·포탑형·코어형)은 2탄부터 */if(window.S2&&p.stats2)Object.assign(p.stats,p.stats2);if(window.S2&&/[?&]load=wide/.test(location.search)&&p.stats.적재_넓게)p.stats.적재=p.stats.적재_넓게;/* 비교판 &load=wide: 하체별 적재량 격차를 넓힘(이족 80·4족 115·캐터필러 170), docs/TRIAL-v0.md 24장 *//* 2탄(200×120m)에서만 바뀌는 숫자, docs/TRIAL-WIDE.md 2장 */P3.by[p.name]=p;if(p.file&&p.sockets)P3.sockJSON[p.file]=p.sockets;/* 포탑형 바디에 얹으면 머리 대신 관측 장비 모습(2탄부터, 이름·수치는 같음) */if(window.S2&&p.obs){p.obsName=p.name+' (포탑)';P3.by[p.obsName]={...p,name:p.obsName,file:p.obs.file,toon:p.obs.toon,obs:null,obsName:null};P3.sockJSON[p.obs.file]=p.sockets}}}
 if(window.S2&&!P3.boss){P3.boss=await fetch('models/boss/boss.json').then(r=>r.json()).then(d=>d.parts).catch(()=>[]);for(const p of P3.boss){p.std=p.boss=true;P3.by[p.name]=p;P3.sockJSON[p.file]=p.sockets;if(window.S3&&p.stats3)Object.assign(p.stats,p.stats3)/* 3탄 보스 숫자(docs/TRIAL-3.md) */}if(/[?&]lab/.test(location.search)||NEW3.on('busan'))await fetch('models/boss/full/full.json').then(r=>r.json()).then(d=>{for(const p of d.parts){p.file='full/'+p.file;if(p.toon)p.toon='full/'+p.toon;p.std=p.boss=true;P3.by[p.name]=p;P3.sockJSON[p.file]=p.sockets;P3.boss.push(p)}}).catch(()=>{})/* 정식판 보스: 시험장과 3탄 부산(이무기) */}   // 2탄 보스 겉모습(부품 목록에는 안 나옴). 수치는 원래 부품 것을 그대로 씀(garage.js LOOK)
 if(slice)P3.list=P3.std;return P3.std};
// 전투용 만화풍 모델은 첫 화면에 필요 없어 따로: 제목 화면이 뜬 뒤 미리 받고, 출격할 때 한 번 더 기다림
P3.needToon=async names=>{names=[...new Set(withArm3(names))];await P3.need(names);await Promise.all(names.map(n=>{const s=P3.src[n];if(!s||!s.loadToon||s.gt)return;return s.toonP||(s.toonP=s.loadToon().then(w=>{s.gt=w}).catch(e=>{s.toonP=null;throw e}))}))};
P3.loadAll=async(first=[])=>{const q=[...new Set([...first,...P3.list.map(p=>p.name)])].filter(n=>!P3.loading[n]);const run=async()=>{while(q.length){const n=q.shift();if(!P3.loading[n])await P3.need([n]).catch(()=>{})}};await Promise.all([run(),run(),run()])};
function envFor3(ren){if(!P3.envs.has(ren)){const pm=new T.PMREMGenerator(ren);P3.envs.set(ren,pm.fromScene(new T.RoomEnvironment(),.04).texture);pm.dispose()}return P3.envs.get(ren)}
function slotPieces(R,q){const out=[];R.root.traverse(o=>{if(isPiece(o)&&o.userData.slot===q)out.push(o)});return out}
function slotBox3(R,q){const b=new T.Box3();for(const o of slotPieces(R,q))b.expandByObject(o);return b}
const TINT3={A:[.86,.97,1.1],B:[1.12,.88,.84]};
// 관제 모듈의 빛나는 렌즈·틈·바이저(재질 이름 glow_*): 조명과 상관없이 빛나고, 상대 기체는 상대 색으로. 고장 나면 깜빡, 부서지면 꺼짐(animRobot3의 eyesOff)
function glowMat3(R,o){const s=o.material,m=new T.MeshBasicMaterial({map:s.emissiveMap||s.map||null,color:s.emissiveMap||s.map?0xffffff:s.emissive});m.name=s.name;
 if(R.spec.team==='B'){const boss=(P3.by[(R.spec.parts||{}).body]||{}).boss,c=new T.Color(boss?((P3.by[(R.spec.parts||{}).body]||{}).glow||0xff4a26):{enemy2:0xffb83a,enemy3:0xff4ad8}[R.spec.livery]||0xff6a4a);if(boss)c.multiplyScalar(1.7);m.onBeforeCompile=sh=>{sh.uniforms.uGlow={value:c};sh.fragmentShader='uniform vec3 uGlow;\n'+sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float hi=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),lo=min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));diffuseColor.rgb=mix(uGlow*hi,vec3(hi),smoothstep(.55,1.,lo));}')};m.customProgramCacheKey=()=>'glowB'}
 o.material=m;(R.glow||(R.glow=[])).push([m,m.color.clone()])}
function glbClone3(R,name,q){const S=P3.src[name];const g=(P3.toon&&S.gt?S.gt:S.g).clone(true),tint=new T.Color(...(TINT3[R.spec.team]||[1,1,1])),cols=[],ol=[];
 g.traverse(o=>{if(!o.isMesh)return;if(/^glow_/.test(o.material.name)){glowMat3(R,o);o.userData.glbSlot=q;o.layers.enableAll();return}if(P3.toon){const src=o.material;o.material=new T.MeshToonMaterial({map:src.map,gradientMap:GRAD3,color:src.map?new T.Color(1.45,1.45,1.5).multiplyScalar(R.spec.team?1.22:1):src.color.clone().multiplyScalar(R.spec.team?1.5:1.25)});ol.push(o)}else o.material=o.material.clone();const m=o.material;if(P3.toon&&R.spec.team&&!S.p.boss/* 보스는 모델에 칠해 둔 검은색 그대로 */)teamPaint3(m,R.spec.team==='B'?R.spec.livery||'enemy':'ally',{clone:false});else m.color.multiply(tint);if(S.p.worn)m.userData.worn=1;if(P3.toon&&window.LOOK3)LOOK3.mat(m);if(P3.env&&!P3.toon){m.envMap=P3.env;m.envMapIntensity=.75}m.emissive=new T.Color(0);
  o.userData.glbSlot=q;o.layers.enableAll();cols.push([m,m.color.clone(),m.roughness]);R.glbMats.push(m)});
 for(const o of ol){const e=new T.Mesh(olGeo3(o.geometry,S.p.boss?.02:S.p.ol||OLCELL3),S.p.boss?olBoss3(S.p.outline):OLM3);e.userData.outline=1;e.layers.enableAll();o.add(e)}
 return{g,S,cols,name,slot:q}}
// 다리 걷기: 모델이 한 덩어리라 꼭짓점을 허리 축으로 흔들어 걸음처럼 보이게 함(왼쪽·오른쪽 반대, 4족은 대각선 짝)
function legSwing3(R,G,type){const U=R.legU||(R.legU={value:0});const amp=type==='4족'?.28:.42;
 G.g.traverse(o=>{if(!o.isMesh)return;const bb=o.geometry.boundingBox,fa=G.S.p.fwd,la=fa==='x'?'z':'x';const H=bb.max.y.toFixed(4),lh=Math.max(Math.abs(bb.min[la]),Math.abs(bb.max[la]));
  const m=o.material,prev=m.onBeforeCompile,pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>'';m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);sh.uniforms.uSw=U;sh.vertexShader='uniform float uSw;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  { float H=${H}; float f=transformed.${fa}, l=transformed.${la}, y=transformed.y;
    float w=clamp((H-y)/(H*.8),0.,1.)*smoothstep(${(lh*.05).toFixed(4)},${(lh*.3).toFixed(4)},abs(l));
    float a=uSw*${amp.toFixed(2)}*sign(l)${type==='4족'?'*sign(f)':''}*w; float dy=y-H;
    transformed.${fa}=f*cos(a)-dy*sin(a); transformed.y=H+f*sin(a)+dy*cos(a); }`)};m.customProgramCacheKey=()=>pk()+'legsw'+G.S.p.name})}
/* 소켓 조립(CAD 구속 방식, prototype/sockets.js): 하체 waist_socket ↔ 바디 waist_mount, 바디 neck_socket ↔ 머리 neck_mount,
   바디 arm_R·arm_L·back_R·back_L ↔ 무기 mount_point. 두 점을 정확히 맞추고(오차 0), 소켓이 표면보다 살짝 안쪽이라 부품끼리 겹쳐 맞물림.
   결합 지점마다 어두운 금속 연결 고리. 계층: 하체(lg.g) · 허리 피벗(bd.g 원점) → 바디 → 목 피벗(J.neck → hd) · 무기 피벗(guns[i].g) */
const KIND3={legs:'legs',body:'body',head:'head',weapon:'weapon'};
function sock3(name){const S=P3.src[name];if(S.sk)return S.sk;const p=S.p,saved=P3.sockJSON&&P3.sockJSON[p.file];
 S.V=S.V||SK.verts(S.g);const auto=SK.autoSockets(KIND3[p.part]||'weapon',S.V);S.sk={...auto,...(saved||{})};S.sk._src=saved?'찍음':'자동';return S.sk}
const two3=n=>!!(n&&P3.by[n]&&(P3.by[n].stats||{}).손==='양손');   // 두 손으로 쥐는 무기(two-hand.js)
const ownArm3=n=>!!(n&&P3.by[n]&&P3.by[n].family==='근접'&&!two3(n));   // 자기 관절 팔이 달린 무기
/** 무기 자리 점을 그 무기가 실제로 붙을 곳으로: 인간형이면 아래팔 받침, 자기 팔이 달린 무기면 어깨 */
function slotUse3(R,name){if(!R.slotAt||!R.armSock)return;for(const k of[0,1]){const a=R.slotAt[k],s=R.armSock[k];if(!a)continue;if(ownArm3(name)||!name&&R.arms&&!R.arms[k])a.p.copy(s);else a.p.fromArray(BodyArm.hand(s,k?1:-1,R.slotK))}}
function skin3(R){const P=R.spec.parts||{};R.shG={};R.shDrop=[];R.shOf=null;R.glb={};R.glbMats=[];R.glow=null;R.sock=[];R.rings=[];R.asmW=[];R.root.updateMatrixWorld(true);
 R.root.traverse(o=>{if(isGlow(o)||o.userData.flame)o.visible=false});   // 코드 로봇의 빛 구슬·추진 불꽃은 숨김(모델에는 없음)
 const CM=SK.collarMat(P3.toon,GRAD3,P3.env),V3=a=>new T.Vector3().fromArray(a);
 const ring=(host,at,axis,r,len,opt,stage)=>{const c=SK.collar(at,axis,r,len,CM,opt||{});c.userData.stage=stage;R.rings.push(c);c.traverse(o=>{o.layers.enableAll();if(o.isMesh&&P3.toon&&o.geometry.type==='CylinderGeometry'&&!o.userData.ol){const e=new T.Mesh(olGeo3(o.geometry),OLM3);e.userData.outline=1;e.userData.ol=1;e.layers.enableAll();o.add(e)}});host.add(c);return c};
 // 절차적 서브 파츠(sockets.js): 허리 터렛 링·무기 마운트 암·덧붙임 파츠. 결합 고리처럼 R.rings에 넣어 조립 연출에서 그 단계가 붙을 때 나타남
 const AM=SK.addonMat(P3.toon,GRAD3,P3.env),GL=SK.glowMat(R.spec.team==='B'?({enemy2:0xffb83a,enemy3:0xff4ad8}[R.spec.livery]||0xff6a4a):0x5fe0d0);
 const sub=(host,g,stage)=>{g.userData.stage=stage;R.rings.push(g);g.traverse(o=>{o.layers.enableAll();if(o.isMesh&&P3.toon&&!o.userData.ol&&o.material!==GL&&/Cylinder|Box/.test(o.geometry.type)){const e=new T.Mesh(olGeo3(o.geometry),OLM3);e.userData.outline=1;e.userData.ol=1;e.layers.enableAll();o.add(e)}});host.add(g);return g};
 const keep=(G,host)=>{const g=G.g;host.add(g);g.updateMatrixWorld(true);G.host=host;G.pos=g.position.clone();G.quat=g.quaternion.clone();G.scl=g.scale.clone();G.box=new T.Box3().setFromObject(g)};
 const pair=(name,a,ap,b,bp)=>R.sock.push({name,a,ap:V3(ap),b,bp:V3(bp)});   // 검사용: a 좌표의 ap와 b 좌표의 bp가 같은 점이어야 함
 const bodyH=(()=>{const cb=slotBox3(R,0);return cb.isEmpty()?1.4:cb.max.y-cb.min.y})();
 let legW=.6,waistY=R.lg.hip;
 const PF=window.PARTFIT,fit=PF?PF.of(P3.by[P.legs],P3.by[P.body]):{legs:1,body:1};R.fitK=fit;R.fitSh=[];R.vents=(P3.by[P.body]||{}).vents;   // 등급 크기 상한과 이웃 부품에 맞춘 크기(part-fit.js). 겉모습만
 // 기준 부품(std)끼리는 같은 단위(바디 폭 약 1)라 바디 배율 하나로 모두 키움(하중 계산 비율 유지, STANDARD.md 9장)
 const isStd=n=>n&&P3.by[n]&&P3.by[n].std&&P3.src[n],stdBody=isStd(P.body),Kstd=1;   // 바디 폭 1 = 2.4m(STANDARD.md 9장) = 게임 1칸 → 이족 기체 키 약 3.3(로봇 8m)
 // ① 하체: 땅에 세우고 허리 소켓이 하체 그룹 원점 바로 위(x=z=0)에 오게
 if(P.legs&&P3.src[P.legs]){const G=glbClone3(R,P.legs,1),S=G.S,sz=S.box.getSize(new T.Vector3()),k=(stdBody&&isStd(P.legs)?(P3.by[P.legs].boss?1:SK.LEG_K[P3.by[P.legs].type]||1):Math.min(R.lg.hip/sz.y,2.3/Math.max(sz.x,sz.z)))*fit.legs,ws=sock3(P.legs).waist_socket;
  const up=window.STANCE3&&P3.by[P.legs].type==='이족'&&!P3.by[P.legs].boss?STANCE3.legs(G.g):0;   // 전투 자세(stance.js): 발·종아리를 키우고, 두꺼워진 발만큼 올림
  R.lg.g.scale.set(1,1,1);G.g.scale.setScalar(k);G.g.position.set(-ws.p[0]*k,(up-S.box.min.y)*k,-ws.p[2]*k);keep(G,R.lg.g);
  waistY=(ws.p[1]-S.box.min.y+up)*k;R.lg.hip=waistY;legW=(ws.w||sz.x*.4)*k;R.lk=k;   // lk = 하체 배율: 걸음(biped-gait·quad-gait)은 모델 크기로 계산하므로 속도는 나누고 높이는 곱함
  for(const o of slotPieces(R,1))o.visible=false;R.glb[1]=G;const ty=P3.by[P.legs].type;
  // 관절 노드(hip·knee·ankle)가 있는 하체는 노드를 돌려 걸음. 없으면 꼭짓점 흔들기
  R.outrig=ty==='캐터필러'&&window.Outrig?Outrig.bind(G.g):null;
  const J={};G.g.traverse(o=>{if(/^(hip|knee|ankle)_[LR]$/.test(o.name))J[o.name]={o,z:o.rotation.z}});
  if(J.hip_L&&J.hip_R){R.legJ=J;R.legU=R.legU||{value:0};if(ty==='이족'&&window.BipedGait)R.gait=BipedGait.bind(G.g)}else if(ty==='4족'&&window.QuadGait&&(R.quad=QuadGait.bind(G.g)));else if(ty!=='캐터필러')legSwing3(R,G,ty)}
 R.bd.g.position.set(0,waistY,0);
 // ② 바디: 허리 마운트를 몸통 그룹 원점(= 허리 피벗)에
 let BS=null,kb=1,kf=1,bpos=new T.Vector3();   // kf = 바디 모델과 결합 자리의 배율(kb × 크기 맞춤). 팔·무기·관제 모듈 크기는 kb 그대로
 if(P.body&&P3.src[P.body]){const G=glbClone3(R,P.body,0),S=G.S,sz=S.box.getSize(new T.Vector3());kb=stdBody?Kstd:Math.min(bodyH*.95/sz.y,2.1/Math.max(sz.x,sz.z));kf=kb*fit.body;BS=sock3(P.body);
  R.bd.g.scale.set(1,1,1);G.g.scale.setScalar(kf);const err=SK.mate(G.g,BS.waist_mount,{p:new T.Vector3(),n:new T.Vector3(0,1,0)},true);bpos.copy(G.g.position);keep(G,R.bd.g);
  if(R.glb[1])pair('허리',R.lg.g,[0,waistY,0],R.bd.g,[0,0,0]);
  for(const o of slotPieces(R,0))o.visible=false;R.glb[0]=G;
  /* 등 부스터(편성 booster): 바디 등판에 붙고 바디와 같이 어두워지고 떨어짐. 모델 상자(G.box)에는 안 넣어 맞는 자리·카메라는 그대로. 불꽃·꼬리 꺾임은 move-fx.js가 R.boostG로 */
  R.boostG=null;if(P.booster&&P3.src[P.booster]&&P3.by[P.body].std&&!P3.by[P.body].boss){const X=glbClone3(R,P.booster,0),at=(X.S.p.at||{})[P3.by[P.body].bodyType]||[0,.5,-.7];G.g.add(X.g);X.g.position.copy(V3(at));X.g.updateMatrixWorld(true);G.cols.push(...X.cols);R.boostG=X.g}
  const bw=(BS.waist_mount.w||sz.x*.4)*kb,r=Math.max(.2,Math.min(.55,Math.max(Math.min(bw,legW)*.6,Math.min(sz.x*kb,legW*2.2)*.2))),ov=SK.INSET*(sz.y*kb),rh=Math.max(.16,Math.min(.3,bodyH*.16));
  // 기준 부품(std)은 허리 톱니 링·목 링·옆 플랜지가 모델 안에 있어 코드로 만든 링·덧붙임을 붙이지 않음
  if(!P3.by[P.body].std){
  // 허리 회전 터렛 링(두꺼운 링 + 볼트 요철 + 양옆 유압 피스톤). 아래 절반이 하체 위로 드러남
  sub(R.bd.g,SK.turretRing(new T.Vector3(0,-ov*.3-rh*.15,0),r,rh,rh*.3,CM,AM,Math.max(r*.95,Math.min(r*1.75,legW*.5))),'body');
  // 등급·장갑별 덧붙임 파츠: 장갑 종류는 어깨 모양(중장갑=반응장갑 블록, 표준=덧댐 판), 등급은 안테나·방열 덕트·배기관 수
  {const BP=P3.by[P.body],st=R.spec.addonStar!=null?R.spec.addonStar:BP.star,ty=R.spec.addonType||BP.type,sp=S.spots||(S.spots=SK.addonSpots(S.V||(S.V=SK.verts(S.g)),S.g)),at=a=>a&&{p:V3(a.p).multiplyScalar(kb).add(bpos).toArray(),n:a.n},W=sz.x*kb;
   R.addon={star:st,type:ty,n:0};const add=g=>{sub(R.bd.g,g,'body');R.addon.n++};
   for(const [nm,sd] of [['shR',-1],['shL',1]]){const a=at(sp[nm]);if(!a)continue;
    if(ty==='중장갑')add(SK.eraBlocks(a,sd,W*(st>=3?.26:.21),3,st>=3?3:2,CM,AM));else if(ty==='표준'||st>=3)add(SK.appliquePlate(a,sd,W*(st>=3?.19:.15),CM,AM))}
   const bt=at(sp.backTop);if(bt&&st>=1.5){add(SK.antenna(bt,bodyH*(st>=5?.75:.5),CM,GL));if(st>=3){const b2=sp.backTop2||(sp.backTop2=SK.addonSpots.mirror(S.g,sp.backTop,sp.cx));const q=at(b2);if(q)add(SK.antenna(q,bodyH*(st>=5?.6:.38),CM,GL))}}
   const bk=at(sp.back);if(bk&&st>=2){const n=st>=3?2:1,dw=W*(n>1?.2:.28);for(let i=0;i<n;i++){const p={p:bk.p.slice(),n:bk.n};p.p[0]+=(i-(n-1)/2)*dw*1.15;const d=SK.heatDuct(p,dw,bodyH*.24,CM,AM);add(d);
     if(st>=4){const ex=new T.Mesh(new T.CylinderGeometry(dw*.12,dw*.14,bodyH*.4,10),CM);ex.position.set(0,bodyH*.25,-dw*.3);ex.userData.collar=1;d.add(ex);ex.layers.enableAll()}}}}
  // 몸통-어깨 틈: 가로 연결 핀
  for(const gp of BS._gaps||[]){const a=new T.Vector3(gp.x0,gp.y,gp.z).multiplyScalar(kb).add(bpos),b=new T.Vector3(gp.x1,gp.y,gp.z).multiplyScalar(kb).add(bpos);
   ring(R.bd.g,a.clone().add(b).multiplyScalar(.5),b.clone().sub(a),Math.max(.035,Math.min(.11,bodyH*.045)),a.distanceTo(b),{pin:1},'body')}}
  // 목 피벗을 목 소켓으로
  const nk=R.bd.J.neck;nk.position.copy(V3(BS.neck_socket.p).multiplyScalar(kf).add(bpos));nk.rotation.set(0,0,0);nk.scale.set(1,1,1)}
 R.root.updateMatrixWorld(true);
 // ③ 머리: 목 마운트를 목 피벗(hd 원점)에. hd 크기는 1로(몸통 그룹이 이제 배율 1)
 const hn=(()=>{const b=P.body&&P3.by[P.body],h=P.head&&P3.by[P.head];return b&&b.bodyType==='turret'&&h&&h.obsName&&P3.src[h.obsName]?h.obsName:P.head})();
 if(P.head&&P3.src[hn]){const G=glbClone3(R,hn,3),S=G.S,sz=S.box.getSize(new T.Vector3()),own=stdBody&&isStd(P.head)&&!P3.by[P.head].boss,k=own?SK.HEAD_K:stdBody&&isStd(P.head)?1:Math.min(.62/Math.max(sz.x,sz.z),.5/sz.y),nm=sock3(P.head).neck_mount;
  if(BS){R.hd.position.set(0,0,0);R.hd.scale.set(1,1,1)}if(own)SK.seatHead(G.g,nm,hn!==P.head,Kstd);else{G.g.scale.setScalar(k);SK.mate(G.g,nm,{p:new T.Vector3(),n:new T.Vector3(0,1,0)},true)}keep(G,R.hd);R.radar=G.g.getObjectByName('spin_radar');
  if(BS)pair('목',R.bd.g,R.bd.J.neck.position.toArray(),R.hd,[0,0,0]);
  for(const o of slotPieces(R,3))o.visible=false;R.glb[3]=G;
  if(BS&&!(P3.by[P.body].std&&P3.by[P.head].std)){const hw=(nm.w||sz.x*.4)*k,nw=(BS.neck_socket.w||hw/kb)*kb,r=Math.max(.04,Math.min(.16,Math.min(hw,nw)*.34)),ov=SK.INSET*sz.y*k+SK.INSET*bodyH;
   ring(R.hd,new T.Vector3(0,-ov*.5,0),new T.Vector3(0,1,0),r,Math.max(.07,ov*2.6),null,'head')}}
 // ③-2 인간형 바디의 팔: 어깨 자리에 붙고, 무기는 아래팔 받침에. 자기 팔이 달린 무기(공성 철퇴)는 그 어깨에 바로 붙음
 R.arms=null;R.armSock=null;{const an=P.body&&P3.by[P.body]&&P3.by[P.body].arm;if(BS&&an&&P3.src[an]&&window.BodyArm){R.armSock=[0,1].map(k=>V3(BS[SK.WEAPON_SLOTS[k]].p).multiplyScalar(kf).add(bpos));
  R.arms=[0,1].map(k=>{if((R.spec.equip||[]).some((e,i)=>(e.slot??i)%4===k&&!e.at&&ownArm3(e.key)))return null;const G=glbClone3(R,an,9+k),A=BodyArm.bind(G.g,R.armSock[k],k?1:-1,kb);if(!A)return null;keep(G,R.bd.g);R.glb[9+k]=G;return A})}}
 // ④ 무기: 바디 소켓(오른팔·왼팔·등 오른쪽·등 왼쪽)에, 무기의 바디 쪽 끝면을 맞붙임. 무기 그룹 원점 = 결합점(반동·재장전 회전의 축)
 const LEN={소구경:1.35,대구경:1.8,미사일:1.25,근접:2.2,화학:1.35},CAP={근접:1.85};   // LEN=길이, CAP=단면(폭·높이) 상한. 근접은 날이 넓어 상한 .75에 먼저 걸리므로 따로 둠
 (R.spec.equip||[]).forEach((e,i)=>{const gn=R.guns[i];if(!gn||!P3.src[e.key])return;const p=P3.by[e.key],q=p.family==='방패'?4:i?4+i:2,G=glbClone3(R,e.key,q),S=G.S,sz=S.box.getSize(new T.Vector3());
  const std=p.std&&BS&&P3.by[P.body].std,k=(std?kb:Math.min((LEN[p.family]||1.3)/sz.z,(CAP[p.family]||.75)/Math.max(sz.x,sz.y)))*(window.STANCE3&&!p.boss&&!(e.at&&e.at.p)?STANCE3.gun(p,e.slot??i):1);   // 기준 부품끼리는 같은 단위(바디 폭 약 1)라 바디와 같은 배율
  let sp,sn;const SL=SK.slotsOf(BS),sk=e.slot??i,slot=SL[sk%SL.length];
  if(e.at&&e.at.p&&e.at.n){sp=V3(e.at.p);sn=V3(e.at.n).normalize()}   // 자유 배치: 설계도에 적힌 바디 기준 부착점·면 방향
  else if(BS){const s=BS[slot];sp=V3(s.p).multiplyScalar(kf).add(bpos);sn=V3(s.n);if(sk>=SL.length)sp.y+=sz.y*k*1.05*Math.floor(sk/SL.length);const A=R.arms&&R.arms[(e.slot??i)%4];if(A&&!A.gun&&!two3(e.key)){A.gun=gn;gn.arm=A;sp.fromArray(BodyArm.hand(A.sock,A.sd,kb))}}
  else{const bb=slotBox3(R,0),bc=bb.getCenter(new T.Vector3()),hw=(bb.max.x-bb.min.x)/2;sp=R.bd.g.worldToLocal([new T.Vector3(bc.x-hw,bc.y,bc.z),new T.Vector3(bc.x+hw,bc.y,bc.z),new T.Vector3(bc.x-hw*.45,bb.max.y,bc.z),new T.Vector3(bc.x+hw*.45,bb.max.y,bc.z)][i%4]);sn=[new T.Vector3(-1,0,0),new T.Vector3(1,0,0),new T.Vector3(0,1,0),new T.Vector3(0,1,0)][i%4]}
  /* 등 무기 받침(부품 목록의 backMount, 정식판 높은 부품): 등 자리에 무기를 단 쪽에만 바디에 붙음. 모델은 오른쪽 기준이라 왼쪽은 거울 */
  const bkm=BS&&!(e.at&&e.at.p)&&/^back_/.test(slot)&&P3.by[P.body].backMount;if(bkm&&P3.src[bkm]){const X=glbClone3(R,bkm,0),B=R.glb[0];B.g.add(X.g);X.g.position.copy(V3(BS[slot].p));if(sn.x>0)X.g.scale.x=-1;X.g.updateMatrixWorld(true);B.cols.push(...X.cols)}
  const saved=sock3(e.key);let mt=saved._src==='찍음'&&saved.mount_point?{...saved.mount_point}:null;
  let mir=false;if(mt&&new T.Vector3().fromArray(mt.n).dot(sn)>0){if(p.boss);else if(std)mir=true;else mt={p:[-mt.p[0],mt.p[1],mt.p[2]],n:[-mt.n[0],mt.n[1],mt.n[2]]}}   // 반대쪽에 붙이면 좌우 뒤집기(기준 부품은 모델 자체를 거울로)
  if(!mt){S.V=S.V||SK.verts(S.g);mt=SK.contactSocket(S.V,[-sn.x,-sn.y,-sn.z])}
  // 무기 피벗을 소켓 자리로
  gn.g.parent&&gn.g.parent.remove(gn.g);R.bd.g.add(gn.g);gn.g.scale.setScalar(1);gn.g.rotation.set(0,0,0);gn.g.position.copy(sp);
  for(const o of slotPieces(R,q))o.visible=false;if(q===4)for(const o of slotPieces(R,i?4+i:2))o.visible=false;gn.g.traverse(o=>{if(isGlow(o))o.visible=false});
  if(e.at&&e.at.rot)gn.g.rotation.y=e.at.rot;
  // 무기는 마운트 암 기둥 길이 Lp만큼 바깥에 붙음(기둥·힌지가 보이게)
  const Lp=std?0:Math.max(.14,Math.min(.32,Math.min(sz.x,sz.y)*k*.42))+(p.family==='근접'?.12:0);   // 근접은 날이 커서 조금 더 바깥에. 기준 부품은 플랜지끼리 직결(마운트 암 없음)
  G.g.scale.setScalar(k);if(mir)G.g.scale.x=-k;SK.mate(G.g,mt,{p:sn.clone().multiplyScalar(Lp),n:sn},true);keep(G,gn.g);R.glb[q]=G;if(q===4)R.shG[(e.slot??i)%4]=G;gn.bar=G.g.getObjectByName('barrel')||null;R.asmW.push({G,sn:sn.clone(),i});
  pair('무기'+(i+1),R.bd.g,sp.toArray(),gn.g,[0,0,0]);
  // 받침(브래킷): 소켓 축을 따라 바디 안쪽에서 무기 안쪽까지
  // 마운트 암: 받침판 → 기둥 → 힌지 관절 + 작은 탄약 상자(바디 뒤쪽 편). 무기 그룹 안이라 무기와 같이 움직임
  if(!std){const r=Math.max(.035,Math.min(.075,Math.min(sz.x,sz.y)*k*.13)),iq=gn.g.quaternion.clone().invert(),nl=sn.clone().applyQuaternion(iq);
   let sd=new T.Vector3(0,0,-1).addScaledVector(sn,-sn.z);if(sd.lengthSq()<.04)sd=new T.Vector3(0,-1,0).addScaledVector(sn,-sn.y);sd.normalize().applyQuaternion(iq);
   const ma=SK.mountArm(nl,Lp+.03,r,sd,CM,AM);ma.position.copy(nl).multiplyScalar(-.03);sub(gn.g,ma,'w'+i)}
  G.g.updateMatrixWorld(true);const mz=saved.muzzle,tip=gn.g.worldToLocal(G.g.localToWorld(mz?V3(mz.p):new T.Vector3(S.box.getCenter(new T.Vector3()).x,S.box.getCenter(new T.Vector3()).y,S.box.max.z)));/* 포구: 찍어 둔 좌표가 있으면 그대로 */gn.br.position.set(tip.x,tip.y,tip.z-.8);gn.baseRz=0;
  gn.mace=window.MaceArm&&window.S2?two3(e.key)&&window.TwoHand&&TwoHand.bind(G.g,p.file,gn,R,kb)||MaceArm.bind(G.g,p.file)||BreakerArm.bind(G.g):null;if(gn.mace&&gn.mace.two){gn.mace.pose(0);keep(G,gn.g)}   // 공성 철퇴: 관절 팔이 있는 모델만 잡힘
  gn.tips=saved.muzzles?saved.muzzles.map(m=>gn.g.worldToLocal(G.g.localToWorld(V3(m.p))).add(new T.Vector3(0,0,-.8))):null});   // 발사구가 여럿이면 쏠 때마다 돌아가며
 if(R.arms)R.arms.forEach(A=>A&&BodyArm.hang(A));for(const g of R.guns)if(g.mace&&g.mace.two)g.mace.pose(0);   // 가만히 설 때는 팔을 늘어뜨림(전투에서는 BodyArm.tick이 자세를 잡음)
 // ⑤ 접합부 덮개(part-fit.js): 등급이 많이 다른 이웃을 감싸는 겹장갑 고리. 붙은 부품의 자식이라 어두워지고 떨어질 때도 같이 감
 if(PF&&R.glb[0]&&stdBody&&isStd(P.legs)){const tn=new T.Color(...(TINT3[R.spec.team]||[1,1,1])),mk=(c,n)=>{c=new T.Color(c).multiply(tn);const m=P3.toon?new T.MeshToonMaterial({color:c,gradientMap:GRAD3}):new T.MeshStandardMaterial({color:c,metalness:.75,roughness:.45,envMap:P3.env||null,envMapIntensity:.8});m.name='cover_'+n;return m};
  R.covers=PF.covers(T,{legs:P3.by[P.legs],body:P3.by[P.body],lk:R.lk/fit.legs,socks:BS,slots:SK.slotsOf(BS),mk,weps:(R.spec.equip||[]).map((e,i)=>({p:P3.by[e.key],slot:e.at&&e.at.p?9:e.slot??i}))});
  for(const c of R.covers){const G=R.glb[c.on==='legs'?1:0],ms=new Set(),L=[];G.g.add(c.g);c.g.traverse(o=>{o.userData.fitCover=1;o.layers.enableAll();if(o.isMesh){ms.add(o.material);L.push(o)}});for(const m of ms)G.cols.push([m,m.color.clone(),m.roughness]);
   if(P3.toon)for(const o of L)if(o.material.name==='cover_amber'){const e=new T.Mesh(olGeo3(o.geometry),OLM3);e.userData.outline=1;e.userData.fitCover=1;e.layers.enableAll();o.add(e)}}}
 // 발밑·몸 반지름을 재는 동안 크기 맞춤을 푸는 자리(footRad3): 전투 숫자가 겉모습을 따라 바뀌지 않게
 if(BS&&fit.body!==1){const d=k=>V3(BS[k].p).multiplyScalar(kb*(1-fit.body)),SL=SK.slotsOf(BS);R.fitSh.push([R.bd.J.neck,d('neck_socket')]);(R.spec.equip||[]).forEach((e,i)=>{const g=R.guns[i],k=SL[(e.slot??i)%SL.length];if(g&&!(e.at&&e.at.p)&&BS[k])R.fitSh.push([g.g,d(k)])});if(R.arms)R.arms.forEach((A,k)=>A&&R.fitSh.push([A.g,d(SK.WEAPON_SLOTS[k])]))}
 R.slotK=kb;R.slotAt=BS?SK.slotsOf(BS).map(n=>BS[n]&&{p:V3(BS[n].p).multiplyScalar(kf).add(bpos),n:V3(BS[n].n)}):null;   // 빈 무기 자리 표시용(바디 기준)
 slotUse3(R,null);
 R.root.updateMatrixWorld(true);R.slotCache={};
 R.hk=1;if(P.body&&P3.by[P.body]&&P3.by[P.body].boss){R.hk=new T.Box3().setFromObject(R.root).getSize(new T.Vector3()).y/3.3;const N=n=>R.glb[1]&&R.glb[1].g.getObjectByName(n);R.glide=['L','R'].map((d,i)=>[['track_',1],['armor_shin_',.8],['armor_calf_',.8],['armor_knee_',.4],['armor_thigh_',.15]].map(([n,k])=>({o:N(n+d),k:i?-k:k}))).flat().filter(g=>g.o).map(g=>({...g,x:g.o.position.x}))}}   // hk = 보통 기체(3.3칸)의 몇 배 키인가: 이름표·글자·카메라 높이에 곱함
/* 분해도 결합 연출: 하체가 내려앉고 → 바디가 허리 소켓 축(위→아래)을 따라 → 머리가 목 소켓 축으로 → 무기가 각자 붙는 면의 축(바깥→안)으로 밀려 들어와 '철컥'.
   결합 순간 연결 고리가 나타나고 소리. t초 시점의 모습을 그림(되감기·건너뛰기 가능). 끝 = ASM_T3 */
function asmPlan3(R){const st=[],G=R.glb||{};let t=0;const add=(key,G,ax,d,dur,stage)=>{if(!G)return;st.push({key,G,ax,d,t0:t,t1:t+dur,stage});t+=dur+.12};
 add('legs',G[1],new T.Vector3(0,1,0),.9,.75,'legs');add('body',G[0],new T.Vector3(0,1,0),1.6,.85,'body');add('head',G[3],new T.Vector3(0,1,0),1.1,.7,'head');
 for(const w of R.asmW||[])add('w'+w.i,w.G,w.sn,1.3,.55,'w'+w.i);return{st,T:t+.35}}
function asmPose3(R,t,onClamp){const P=R.asmPlan||(R.asmPlan=asmPlan3(R));const done=new Set();
 for(const s of P.st){const u=Math.max(0,Math.min(1,(t-s.t0)/(s.t1-s.t0))),e=u*u*u,g=s.G.g;   // 가속하며 들어와 딱 멈춤
  g.visible=t>=s.t0-.05;g.position.copy(s.G.pos).addScaledVector(s.ax,(1-e)*s.d/(g.parent.getWorldScale(new T.Vector3()).y||1));
  if(u>=1){done.add(s.stage);if(!s.hit){s.hit=1;onClamp&&onClamp(s)}}else s.hit=0}
 for(const c of R.rings||[])c.visible=!c.userData.stage||done.has(c.userData.stage);return t>=P.T}
/** 격납고 미리 보기: 무기를 k번 자리에 붙였을 때의 반투명 모습(기준 부품만). 붙이는 계산은 위 ④와 같음 */
let GHM3=null;function ghost3(R,name,k){slotUse3(R,name);const S=P3.src[name],at=(R.slotAt||[])[k];if(!S||!at||!P3.by[name].std)return null;GHM3=GHM3||new T.MeshBasicMaterial({color:0x7fe8ff,transparent:true,opacity:.2,toneMapped:false,depthWrite:false,side:T.DoubleSide});
 const g=new T.Group(),G=S.g.clone(true),sn=at.n.clone().normalize(),sv=sock3(name);let mt=sv._src==='찍음'&&sv.mount_point?sv.mount_point:null,mir=!!mt&&new T.Vector3().fromArray(mt.n).dot(sn)>0;if(!mt){S.V=S.V||SK.verts(S.g);mt=SK.contactSocket(S.V,[-sn.x,-sn.y,-sn.z])}
 G.traverse(o=>{if(o.isMesh)o.material=GHM3});g.add(G);R.bd.g.add(g);G.scale.setScalar(R.slotK);if(mir)G.scale.x=-R.slotK;SK.mate(G,mt,{p:new T.Vector3(),n:sn},true);g.position.copy(at.p);g.traverse(o=>{o.layers.enableAll();o.renderOrder=7});g.userData.p=at.p.clone();g.userData.n=sn;return g}
/** 소켓 검사: 맞물린 두 점 사이 거리(세계 단위). 0이어야 함 */
function sockReport3(R){R.root.updateMatrixWorld(true);return(R.sock||[]).map(s=>({name:s.name,d:+s.a.localToWorld(s.ap.clone()).distanceTo(s.b.localToWorld(s.bp.clone())).toFixed(5)}))}
// 파손 단계 0 멀쩡 · 1 그을림(어둡고 거칠게) · 2 떨어져 나감(하체·머리는 코드 뼈대가 어둡게 드러남). 수리로 단계가 내려가면 되돌림
const DARK3=()=>MATS.indexOf('dark');
// 떨어지는 방향·세기(고증 참고): 탄이 날아온 쪽(상대 → 나)으로 밀리고, 무거운 부품일수록 덜 날아감.
// 대구경·미사일은 운동량이 커서 멀리, 소구경·화학은 짧게. 맞은 자리가 중심에서 벗어난 만큼 회전(지렛대)
const KICK3={대구경:1.6,미사일:1.35,근접:1.1,소구경:.7,화학:.55};
function partMass3(R,G){const n=G.name,p=n&&P3.by[n],st=p&&p.stats||{};if(G.slot===1)return 30+(st.적재||70)*.3;if(G.slot===3)return 8+(st.내구도||60)*.05;return Math.max(6,(st.무게||20)*(G.slot===0?2:1))}
function hitKick3(R,G,ch,vScale){const o=B3.R.A===R?B3.R.B:B3.R.A,me=R.mirror.position,from=o?o.mirror.position:me.clone().add(new T.Vector3(-1,0,0));
 const dir=me.clone().sub(from).setY(0);if(dir.lengthSq()<1e-4)dir.set(1,0,0);dir.normalize();const S=B3.S,ow=B3.R.A===R?'B':'A',w=S&&S[ow]&&S[ow].w,kick=KICK3[w&&w.kind]||1;
 const m=partMass3(R,G),sp=kick*9/Math.sqrt(m),lever=ch.position.clone().sub(new T.Vector3(me.x,1.4,me.z));
 const v=dir.multiplyScalar(sp*(.8+Math.random()*.4)).add(new T.Vector3((Math.random()-.5)*.6,(1.6+Math.random()*1.4)*vScale*Math.min(1.4,kick),(Math.random()-.5)*.8+.25));
 const r=new T.Vector3().crossVectors(lever,v).multiplyScalar(2.2/Math.max(.6,Math.sqrt(m)/3)).add(new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5));
 return{m:ch,v,r,glb:true,mass:m}}
function glbOff3(R,G,vScale=1){if(!G||G.chunk||!G.g.parent)return;const g=G.g;g.updateMatrixWorld(true);const ch=new T.Group();g.matrixWorld.decompose(ch.position,ch.quaternion,ch.scale);
 g.parent.remove(g);g.position.set(0,0,0);g.quaternion.identity();g.scale.set(1,1,1);ch.add(g);ch.traverse(o=>o.layers.set(L3));B3.scene.add(ch);
 const C=hitKick3(R,G,ch,vScale);chunkAdd3(C);G.chunk=C}
function glbBack3(R,G){if(!G||!G.chunk)return;chunkDel3(G.chunk);const ch=G.chunk.m;B3.scene.remove(ch);B3.chunks=B3.chunks.filter(c=>c!==G.chunk);ch.remove(G.g);G.g.position.copy(G.pos);G.g.quaternion.copy(G.quat);G.g.scale.copy(G.scl);G.g.traverse(o=>o.layers.enableAll());G.host.add(G.g);G.chunk=null}
// 장갑판 떼기(기준 부품만: GLB에 armor_ 노드가 있음): 파손 1단계에 절반, 완파에 나머지가 물리로 튕겨 나감. 수리하면 다시 붙음
function platesOff3(R,G,all){const L=listPlates(G.g);G.plateN=G.plateN||L.length;const n=all?L.length:Math.max(0,L.length-Math.floor(G.plateN/2));G.g.updateMatrixWorld(true);
 L.sort((a,b)=>b.getWorldPosition(new T.Vector3()).z-a.getWorldPosition(new T.Vector3()).z);   // 카메라 쪽 판부터(보이는 쪽이 떨어져야 파손이 읽힘)
 for(const p of L.slice(0,n))(G.off=G.off||[]).push(nodeOff3(R,G,p,5,1.7,14))}
// 모델 속 노드 하나를 통째로 떼어 물리 조각으로 날림 / 되돌림
function nodeOff3(R,G,p,mass,kick,spin){const ch=new T.Group();new T.Box3().setFromObject(p).getCenter(ch.position);B3.scene.add(ch);popPlate(p,B3.scene);ch.attach(p);ch.traverse(o=>o.layers.set(L3));
 const C=hitKick3(R,G,ch,1.3);C.v.multiplyScalar(kick);C.r.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(spin);C.mass=mass;chunkAdd3(C);return[p,C]}
function nodeBack3([p,C]){chunkDel3(C);restorePlate(p);p.traverse(o=>o.layers.enableAll());B3.scene.remove(C.m);B3.chunks=B3.chunks.filter(c=>c!==C)}
function platesBack3(G){(G.off||[]).forEach(nodeBack3);G.off=null}
// 기준 하체 완파: 이족은 카메라 쪽 무릎 아래가 통째로 떨어져 한 다리로 버팀. 캐터필러는 카메라 쪽 궤도(track_ 노드 3조각)가 끊겨 흩어지고 차체가 그쪽으로 주저앉음(바퀴는 남음)
function stdLegBreak3(R,G){const N=(...a)=>a.map(n=>G.g.getObjectByName(n)).filter(Boolean),z=o=>new T.Box3().setFromObject(o).getCenter(new T.Vector3()).z,off=G.legOff=[];
 const K=N('knee_L','knee_R','knee_FL','knee_FR');if(K.length){const k=K.sort((a,b)=>z(b)-z(a))[0];R.limp=k.name.slice(5);off.push(nodeOff3(R,G,k,14,3.2,9));return}
 const E=N('track_L_1','track_R_1');if(!E.length)return;const side=E.sort((a,b)=>z(b)-z(a))[0].name.slice(0,8);for(const p of N(side+'0',side+'1',side+'2'))off.push(nodeOff3(R,G,p,9,1.5,5));
 const g=G.g;G.sag={p:g.position.clone(),q:g.quaternion.clone()};const w=g.parent.getWorldQuaternion(new T.Quaternion()),ax=new T.Vector3(1,0,0).applyQuaternion(w.invert());g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(ax,.05));g.position.y-=.045}
function glbDamage3(R,q,l,was){const G=R.glb&&R.glb[q];if(!G)return;
 if(l>was)platesOff3(R,G,l===2);else if(l===0)platesBack3(G);
 if(l>=1&&!G.dark){G.dark=1;for(const[m]of G.cols){m.color.multiplyScalar(.5);m.roughness=Math.min(1,m.roughness+.3)}}
 if(l===0&&G.dark){G.dark=0;for(const[m,c,r]of G.cols){m.color.copy(c);m.roughness=r}}
 // 완파: 머리·무기는 모델이 떨어져 나감. 하체는 떼면 몸이 뜨므로 모델을 남기고 더 시커멓게 + 금속 파편만 튐. 옛 코드 도형은 다시 보이지 않게 함
 if(l===2&&was<2){if(q===1){G.wreck=1;P3.by[G.name]&&P3.by[G.name].std?stdLegBreak3(R,G):legBreak3(R,G);shards3(R,G,6)}else if(P3.by[G.name]&&P3.by[G.name].form==='내장형')shards3(R,G,3);/* 바이저는 바디에 박혀 있어 덮개만 떨어지고 유리가 꺼짐 */else glbOff3(R,G)}
 if(l<2&&was===2){if(q===1){if(G.wreck){G.wreck=0;if(G.legOff){G.legOff.forEach(nodeBack3);G.legOff=null}if(G.sag){G.g.position.copy(G.sag.p);G.g.quaternion.copy(G.sag.q);G.sag=null}legFix3(G)}}else glbBack3(R,G)}}
// 하체 완파: Tripo 하체 모델을 카메라 쪽 절반(앞다리·한쪽 궤도)과 나머지로 갈라, 그 절반만 Tripo 조각 그대로 떨어져 나감(어제 기체 시안의 '조각 떨어짐'과 같은 방식)
function legBreak3(R,G){G.g.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(G.g),cz=bx.getCenter(new T.Vector3()).z,v=new T.Vector3(),sub=(g,idx)=>{const n=new T.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(idx);n.boundingBox=g.boundingBox;n.boundingSphere=g.boundingSphere;return n};
 const meshes=[];G.g.traverse(o=>{if(o.isMesh&&!o.userData.outline&&o.geometry.index)meshes.push(o)});const off=[];G.split=[];
 for(const o of meshes){const g=o.geometry,I=g.index.array,P=g.attributes.position,A=[],B=[];
  for(let i=0;i<I.length;i+=3){let z=0;for(let j=0;j<3;j++){v.fromBufferAttribute(P,I[i+j]).applyMatrix4(o.matrixWorld);z+=v.z}(z/3>cz?B:A).push(I[i],I[i+1],I[i+2])}
  if(!B.length)continue;G.split.push([o,g]);o.geometry=sub(g,A);for(const c of o.children)if(c.userData.outline)c.visible=false;off.push([o,sub(g,B)])}
 if(!off.length)return;const ch=new T.Group();for(const[o,gb]of off){const m=new T.Mesh(gb,o.material);o.matrixWorld.decompose(m.position,m.quaternion,m.scale);m.castShadow=true;ch.add(m)}
 const c0=new T.Box3().setFromObject(ch).getCenter(new T.Vector3());ch.position.copy(c0);for(const m of ch.children)m.position.sub(c0);ch.traverse(o=>o.layers.set(L3));B3.scene.add(ch);
 const C=hitKick3(R,G,ch,.8);C.mass*=.5;chunkAdd3(C);G.legChunk=C}
function legFix3(G){for(const[o,g]of G.split||[]){o.geometry=g;for(const c of o.children)if(c.userData.outline)c.visible=true}G.split=null;const C=G.legChunk;if(C){chunkDel3(C);B3.scene.remove(C.m);B3.chunks=B3.chunks.filter(c=>c!==C);G.legChunk=null}}
// 하체 완파 파편: 모델 둘레에서 어두운 금속 조각이 튀어 물리로 굴러감
const SHM3=[];function shm3(){if(!SHM3.length)for(const c of[0x2b3038,0x3d434c,0x1c2026])SHM3.push(new T.MeshStandardMaterial({color:c,roughness:.6,metalness:.6,flatShading:true}))}
function shards3(R,G,n){if(!window.CANNON||!B3||!phyWorld3())return;shm3();if(!RUBG3)RUBG3=new T.DodecahedronGeometry(.6,0);
 G.g.updateMatrixWorld(true);const bx=new T.Box3().setFromObject(G.g);if(bx.isEmpty())return;const c=bx.getCenter(new T.Vector3()),sz=bx.getSize(new T.Vector3());
 for(let i=0;i<n;i++){const m=new T.Mesh(RUBG3,SHM3[i%3]),s=.06+Math.random()*.1;m.scale.set(s*(1+Math.random()),s*.5,s*(.6+Math.random()*.8));m.castShadow=true;
  const g=new T.Group();g.position.set(c.x+(Math.random()-.5)*sz.x*.8,bx.min.y+sz.y*(.3+Math.random()*.6),c.z+(Math.random()-.5)*sz.z*.6);g.add(m);g.traverse(o=>o.layers.set(L3));B3.scene.add(g);
  chunkAdd3({m:g,rubble:1,v:new T.Vector3((Math.random()-.5)*3,1.5+Math.random()*2.5,(Math.random()-.3)*1.4),r:new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(10)})}}
function makeRobot3D(spec){
 const R={spec,ramp:{...RAMP},baked:[],cleat:[],undo:{},lv:[0,0,0,0,0,0,0,0],kb:new T.Vector3(),recoil:0,spin:0,flash:0,dropY:0,dx:0};
 if(spec.paint){if(spec.paint.주색)R.ramp.white=spec.paint.주색;if(spec.paint.보조색)R.ramp.blue=spec.paint.보조색}
 const mirror=new T.Group(),root=new T.Group();mirror.add(root);
 const bd=makeBody(),hd=makeHead();bd.J.neck.add(hd);const lg=LEGS[spec.legs].make();
 root.add(lg.g);root.add(bd.g);tag(bd.g,0);tag(lg.g,1);tag(hd,3);
 const k=BODY_T[spec.body]?BODY_T[spec.body].k:1;bd.g.scale.set(SIZE.body*k,SIZE.body,SIZE.body*k);hd.scale.setScalar(SIZE.head/SIZE.body);
 const lw=SIZE.legW[spec.legs]||.85,lb=spec.legBulk||legBulkOf((LEGS[spec.legs]||{}).load);lg.g.scale.set(lw*lb,lb,lw*lb);if(lb!==1)lg.hip*=lb;   // 하체 크기 = 적재량 비례(허리 높이도 같이 올려 몸통이 뜨지 않게)
 const par=n=>n==='hand'?bd.J.handR:n==='elR'?bd.J.elR:n==='legs'?lg.g:bd.g;
 const put=(g,t)=>{par(t.par).add(g);g.position.fromArray(t.pos);g.rotation.set(...t.rot)};
 R.guns=[];
 (spec.equip||[]).forEach((e,i)=>{const m=makeGun();const g=m.g;
  if(i===0)g.scale.setScalar(SIZE.gun/SIZE.body*(e.key==='대포'?1.5:1));
  else{if(e.key==='부식포'){g.scale.setScalar(.85);piece(cyl(.13,.13,.4,12),'visor',g,0,.34,.05).rotation.x=Math.PI/2}else if(e.key==='대포')g.scale.setScalar(1.45)}
  if(e.key==='검')g.visible=false;
  put(g,e.t||(i===0?{par:'hand',pos:[0,-.02,.04],rot:[1.6,0,0]}:SIDE_SPOTS[(i-1)%3]));tag(g,i?4+i:2);R.guns.push({g,br:m.br})});
 const sh=[];
 if(spec.shields)for(const t of spec.shields){const g=mountShield('free');put(g,t);sh.push(g)}
 else if(spec.shield)sh.push(mountShield(spec.shield,bd.J,bd.g));
 for(const f of bd.J.flames){f.layers.set(L3);f.userData.flame=true}
 Object.assign(R,{mirror,root,bd,hd,lg,toonV:new T.MeshToonMaterial({vertexColors:true,gradientMap:grad}),visorM:toon.visor.clone(),hullM:spec.team?hullTeam(spec.team):null,xrayM:spec.team?xrayTeam(spec.team):null});
 R.toonV.emissive=new T.Color(0);
 if(spec.parts)skin3(R);
 bake3(R);return R}
/* 합치기: 관절(그룹)마다 셀 음영·바이저·외곽선 껍질·모서리 선·빛 구슬을 한 덩어리씩. 파손이 바뀌면 다시 합침(몇 ms) */
const _v=new T.Vector3(),_n=new T.Vector3(),_m=new T.Matrix4(),_nm=new T.Matrix3();
function isPiece(o){return o.isMesh&&o.userData.mat!==undefined}
function isGlow(o){return o.isMesh&&!isPiece(o)&&o.material&&o.material.blending===T.AdditiveBlending&&!o.userData.flame&&!o.userData.baked}
function visIn(o,root){for(;o&&o!==root;o=o.parent)if(!o.visible)return false;return true}
function hostOf(o){let M=o.matrix.clone(),p=o.parent;while(p&&(p.isMesh||p.isLineSegments)){M.premultiply(p.matrix);p=p.parent}return[p,M]}
function acc3(){return{toon:{p:[],n:[],c:[]},visor:{p:[],n:[]},hull:{p:[],n:[]},edge:{p:[]},glow:{p:[],c:[]}}}
function push3(A,geo,M,col){const g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position,N=g.attributes.normal;_nm.getNormalMatrix(M);
 for(let i=0;i<P.count;i++){_v.fromBufferAttribute(P,i).applyMatrix4(M);A.p.push(_v.x,_v.y,_v.z);if(A.n&&N){_n.fromBufferAttribute(N,i).applyMatrix3(_nm).normalize();A.n.push(_n.x,_n.y,_n.z)}if(A.c)A.c.push(col.r,col.g,col.b)}
 if(g!==geo)g.dispose()}
function collect3(o,M,A,R){const mi=o.userData.mat,mk=MATS[mi];
 if(mk==='visor')push3(A.visor,o.geometry,M);else push3(A.toon,o.geometry,M,new T.Color(R.ramp[mk][1]));
 for(const c of o.children){if(c.material===hullMat){const M2=M.clone().multiply(c.matrix);push3(A.hull,c.geometry,M2)}else if(c.isLineSegments){push3(A.edge,c.geometry,M.clone().multiply(c.matrix))}}}
function emit3(host,A,R,list,vis=true){
 const mk=(a,mat,lines)=>{if(!a.p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));
  if(a.n&&a.n.length)g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));if(a.c&&a.c.length)g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));
  const m=lines?new T.LineSegments(g,mat):new T.Mesh(g,mat);m.layers.set(L3);m.userData.baked=true;m.visible=vis;m.frustumCulled=false;if(R.xrayM)m.renderOrder=2;host.add(m);list.push(m);return m};
 const tn=mk(A.toon,R.toonV);mk(A.visor,R.visorM);mk(A.hull,R.hullM||hullMat);mk(A.edge,edgeMat,true);mk(A.glow,glow3);
 // 가려짐 표시: 같은 모양을 로봇보다 먼저(renderOrder 1) 그려, 맵이 앞에 있는 곳에만 빗금이 남음(로봇 자기 몸에는 안 생김)
 if(R.xrayM&&tn){const x=new T.Mesh(tn.geometry,R.xrayM);x.layers.set(L3);x.userData.baked=true;x.userData.xray=true;x.visible=vis;x.frustumCulled=false;x.renderOrder=1;host.add(x);list.push(x)}}
function bake3(R){
 for(const o of R.baked){o.parent&&o.parent.remove(o);o.geometry.dispose()}R.baked=[];R.cleat=[];R.slotCache={};
 R.mirror.updateMatrixWorld(true);const H=new Map(),cl=new Map();
 R.root.traverse(o=>{if(o.userData.baked)return;
  if(isPiece(o)){if(o.parent&&isPiece(o.parent)&&o.parent.userData.cleat)return;if(!visIn(o,R.root))return;const[h,M]=hostOf(o);
   if(o.userData.cleat){if(!cl.has(h))cl.set(h,[]);cl.get(h).push(o);return}
   if(!H.has(h))H.set(h,acc3());collect3(o,M,H.get(h),R)}
  else if(isGlow(o)&&visIn(o,R.root)){const[h,M]=hostOf(o);if(!H.has(h))H.set(h,acc3());push3(H.get(h).glow,o.geometry,M,o.material.color)}});
 for(const[h,A]of H)emit3(h,A,R,R.baked);
 if(cl.size&&R.lg.setRoll){const r0=R.lg.getRoll();for(let f=0;f<4;f++){R.lg.setRoll(f*R.lg.spacing/4);const fr=[];
   for(const[h,list]of cl){const A=acc3();for(const o of list){o.updateMatrix();collect3(o,o.matrix,A,R)}emit3(h,A,R,fr,f===0)}R.cleat.push(fr);R.baked.push(...fr)}R.lg.setRoll(r0)}}
function slotMeshes(R,q){if(R.slotCache[q])return R.slotCache[q];const out=[];R.root.traverse(o=>{if((isPiece(o)&&!o.userData.detail&&o.userData.slot===q||o.isMesh&&o.userData.glbSlot===q)&&visIn(o,R.root))out.push(o)});return R.slotCache[q]=out}
function partPoint(R,q){if(q===8)return R.bd.g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.04,0));   // 포탑 링 = 하체와 포탑이 맞물리는 허리
 const H=q===3&&R.glb&&R.glb[3];if(H&&!H.chunk&&P3.by[H.name]&&P3.by[H.name].form==='내장형'){const g=H.g.getObjectByName('glass');if(g)return new T.Box3().setFromObject(g).getCenter(new T.Vector3())}   // 내장형 바이저는 목이 아니라 바디 정면 유리가 표적
 if(q===0&&R.hk>1&&R.glb[0]){const c=R.glb[0].g.getObjectByName('core');if(c)return new T.Box3().setFromObject(c).getCenter(new T.Vector3())}   // 보스 바디 약점 = 가슴의 붉은 심장
 let ms=slotMeshes(R,q);if(!ms.length)ms=slotMeshes(R,0);if(!ms.length)return R.mirror.getWorldPosition(new T.Vector3()).setY(1.6);const c=new T.Vector3(),v=new T.Vector3();for(const m of ms)c.add(m.getWorldPosition(v));c.divideScalar(ms.length);   // 부위 조각들의 가운데(무작위로 튀지 않게)
 return c.add(new T.Vector3((Math.random()-.5)*.12,(Math.random()-.5)*.12,0))}
function muzzle(R){const g=R.guns[0];if(!g||!g.g.visible)return R.bd.J.handR.getWorldPosition(new T.Vector3());return g.br.localToWorld(new T.Vector3(0,0,.8))}
