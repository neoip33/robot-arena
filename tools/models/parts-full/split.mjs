// 구운 부품(재질 하나)을 칠 paint · 테 trim · 쇠 metal · 빛 glow_cyan 으로 나눔.  node split.mjs 부품 [구운 폴더=bake] [결과 폴더=out]
// 삼각형마다 그림에서 자리 7곳을 찍어 다수결로 정한다: 빛 그림이 밝으면 빛, 칠 마스크(masks/부품-paint.png)면 칠, 바탕이 호박색이면 테, 나머지는 쇠.
// 전투용(-toon)은 삼각형을 줄이고 그림을 512로 낮춘다. 그림 한 벌을 네 재질이 같이 쓴다
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,prune,dedup,meshopt} from '@gltf-transform/functions';import {MeshoptEncoder as E,MeshoptDecoder as D,MeshoptSimplifier as S} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await Promise.all([E.ready,D.ready,S.ready]);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':E,'meshopt.decoder':D});
const [,,id,B='bake',O='out']=process.argv,CAP={legs:27000,body:21000,head:7200,weapon:8600},info=JSON.parse(fs.readFileSync(`spec/${id}.info.json`)),part=info.part||'weapon';
const raw=async b=>{const {data,info:i}=await sharp(b).removeAlpha().raw().toBuffer({resolveWithObject:true});return{d:data,w:i.width,h:i.height,c:i.channels}};
const at=(t,u,v)=>{const x=Math.min(t.w-1,Math.max(0,Math.floor(u*t.w))),y=Math.min(t.h-1,Math.max(0,Math.floor(v*t.h))),i=(y*t.w+x)*t.c;return[t.d[i],t.d[i+1]??t.d[i],t.d[i+2]??t.d[i]]};
const mask=await raw(`${B}/masks/${id}-paint.png`),emit=await raw(`${B}/${id}.T_emit.png`);
const MEL=/^(mel|shd)-/.test(id);   // 근접·방패는 onehand.py 의 짙은 색으로 구워져서 다른 부품의 남색에 맞춤
const GAIN=+(info.gain||1.2);
// 등급 크기: 결합 자리 둘레는 그대로 두고 바깥 덩어리만 키우거나 줄임(하체·바디만)
const SZ={.5:.88,1:.91,1.5:.94,2:.97,2.5:1,3:1.03},ks=/legs|body/.test(part)?SZ[info.star]||1:1,sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const AN=part==='body'?Object.entries(info.sockets).map(([n,[p]])=>[p[2],p[1],p[0],/waist/.test(n)?.42:/neck/.test(n)?.26:.22]):[[0,0,0,.38]];
const NARROW={'legs-turtle':.88}[id]||1,DROP={'legs-armadillo':.17}[id]||0;   // DROP = 팔에 든 무기에 닿는 옆 덮개 윗면을 낮춤. 발밑 반지름 상한을 넘는 캐터필러는 폭만 줄임
const warp=p=>{let w=1;for(const a of AN)w*=sm(a[3],a[3]+.34,Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2]));const f=1+(ks-1)*w,s=1+(NARROW-1)*w;return[p[0]*f,p[1]*f-DROP*sm(.5,.9,Math.abs(p[2]))*sm(-.7,-.2,p[1]),p[2]*f*s]};
function resize(R){if(ks===1&&!DROP)return;const W=new Map(),N=new Map(),go=(n,o,q)=>{const t=n.getTranslation(),w=[o[0]+t[0],o[1]+t[1],o[2]+t[2]],m=warp(w);if(Math.hypot(...n.getRotation().slice(0,3))>1e-4)throw Error('돌아간 노드 '+n.getName());W.set(n,w);N.set(n,m);n.setTranslation([m[0]-q[0],m[1]-q[1],m[2]-q[2]]);const me=n.getMesh();if(me)for(const p of me.listPrimitives()){const A=p.getAttribute('POSITION'),v=[];for(let i=0;i<A.getCount();i++){A.getElement(i,v);const g=warp([w[0]+v[0],w[1]+v[1],w[2]+v[2]]);A.setElement(i,[g[0]-m[0],g[1]-m[1],g[2]-m[2]])}}n.listChildren().forEach(c=>go(c,w,m))};R.listScenes()[0].listChildren().forEach(n=>go(n,[0,0,0],[0,0,0]))}
async function run(toon){
 const doc=await io.read(`${B}/${id}${toon?'-toon':''}.glb`),R=doc.getRoot(),buf=R.listBuffers()[0],m0=R.listMaterials()[0];await doc.transform(weld());resize(R);
 const base=await raw(m0.getBaseColorTexture().getImage()),M={};
 const mk=n=>{if(M[n])return M[n];const m=m0.clone().setName(n);if(n==='glow_cyan'){m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setBaseColorFactor([.08,.42,.58,1]).setEmissiveFactor(toon?[.24,.76,.94]:[.17,.60,.74]).setRoughnessFactor(.5).setMetallicFactor(0)}else{m.setEmissiveTexture(null).setEmissiveFactor([0,0,0]);}if(n==='glow_heat'){m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setBaseColorFactor([0,0,0,1]).setEmissiveFactor([1,.25,.03]).setRoughnessFactor(1).setMetallicFactor(0)}return M[n]=m};
 const P=[[1/3,1/3,1/3],[.7,.15,.15],[.15,.7,.15],[.15,.15,.7],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]];
 const jobs=[];let tot=0;
 for(const me of R.listMeshes())for(const p of me.listPrimitives()){const uv=p.getAttribute('TEXCOORD_0'),ix=p.getIndices().getArray(),G={paint:[],trim:[],metal:[],glow_cyan:[]},AR={all:0,paint:0},a=[],b=[],c=[];
  for(let i=0;i<ix.length;i+=3){uv.getElement(ix[i],a);uv.getElement(ix[i+1],b);uv.getElement(ix[i+2],c);const n={paint:0,trim:0,metal:0,glow_cyan:0};
   for(const w of P){const u=a[0]*w[0]+b[0]*w[1]+c[0]*w[2],v=a[1]*w[0]+b[1]*w[1]+c[1]*w[2],e=at(emit,u,v),k=at(mask,u,v)[0],q=at(base,u,v);n[Math.max(...e)>110?'glow_cyan':k>120?'paint':q[0]>q[2]*1.9&&q[0]>105&&q[1]>q[2]*1.15?'trim':'metal']++}
   const g=Object.keys(n).reduce((x,y)=>n[y]>n[x]?y:x);G[g].push(ix[i],ix[i+1],ix[i+2]);if(g!=='glow_cyan'){const A=p.getAttribute('POSITION'),e=[0,1,2].map(j=>A.getElement(ix[i+j],[])),r=e[1].map((x,j)=>x-e[0][j]),t=e[2].map((x,j)=>x-e[0][j]),q=Math.hypot(r[1]*t[2]-r[2]*t[1],r[2]*t[0]-r[0]*t[2],r[0]*t[1]-r[1]*t[0]);AR.all+=q;if(g==='paint')AR.paint+=q}}
  jobs.push({me,p,G,AR});tot+=ix.length/3}
 const ratio=toon?Math.min(1,CAP[part]/tot):1;let out=0,dr=0;
 for(const {me,p,G,AR} of jobs){const get=k=>{const A=p.getAttribute(k);if(!A)return null;const z=A.getElementSize(),o=new Float32Array(A.getCount()*z),t=[];for(let i=0;i<A.getCount();i++){A.getElement(i,t);for(let j=0;j<z;j++)o[i*z+j]=t[j]}return o};
  const pos=get('POSITION'),nor=get('NORMAL'),uv=get('TEXCOORD_0'),at5=new Float32Array(pos.length/3*5);for(let i=0;i<pos.length/3;i++){at5.set(nor.subarray(i*3,i*3+3),i*5);at5.set(uv.subarray(i*2,i*2+2),i*5+3)}
  // 삼각형 몇 개뿐인 재질은 가장 큰 재질에 합쳐 그리기 횟수를 아낌
  const big=['paint','metal','trim'].reduce((x,y)=>G[y].length>G[x].length?y:x);for(const k of['paint','metal','trim'])if(k!==big&&G[k].length<(toon?36:18)){G[big]=G[big].concat(G[k]);G[k]=[]}
  if(toon){const k=AR.paint>AR.all*.12?'paint':'metal',q=[...G.paint,...G.metal,...G.trim];G.paint=[];G.metal=[];G.trim=[];G[k]=q}   // 전투용은 그리기 횟수를 아끼려고 노드마다 하나로(칠이 있으면 paint). 칠·테 구분은 지금 게임처럼 그림 색으로
  me.removePrimitive(p);const hot=me.listParents().some(n=>/^heat_/.test(n.getName?.()||''));
  for(const k in G){if(!G[k].length)continue;let ix=new Uint32Array(G[k]);if(toon&&ix.length>90*3&&ratio<.98){const want=Math.max(60,Math.round(ix.length/3*ratio))*3;ix=S.simplifyWithAttributes(ix,pos,3,at5,5,[.25,.25,.25,.6,.6],null,want,.035,['Permissive'])[0]}
   const map=new Map(),keep=[],o=new Uint32Array(ix.length);ix.forEach((v,i)=>{if(!map.has(v)){map.set(v,keep.length);keep.push(v)}o[i]=map.get(v)});const put=(s,z,t)=>{const q=new Float32Array(keep.length*z);keep.forEach((v,i)=>q.set(s.subarray(v*z,v*z+z),i*z));return doc.createAccessor().setType(t).setArray(q).setBuffer(buf)};
   const n=doc.createPrimitive().setMaterial(mk(k==='glow_cyan'&&hot?'glow_heat':k)).setAttribute('POSITION',put(pos,3,'VEC3')).setAttribute('NORMAL',put(nor,3,'VEC3')).setIndices(doc.createAccessor().setType('SCALAR').setArray(o).setBuffer(buf));if(k!=='glow_cyan')n.setAttribute('TEXCOORD_0',put(uv,2,'VEC2'));me.addPrimitive(n);out+=o.length/3;dr++}}
 for(const t of R.listTextures()){const n=t.getName();let im=sharp(t.getImage());const s=toon?512:/orm|emis/.test(n)?512:1024;im=im.resize(s,s);if(/base/.test(n)){const mk1=await sharp(`${B}/masks/${id}-paint.png`).removeAlpha().greyscale().resize(s,s).raw().toBuffer();const {data,info:i}=await im.removeAlpha().raw().toBuffer({resolveWithObject:true});for(let j=0;j<data.length;j+=3){const r=data[j],g=data[j+1],b=data[j+2],am=r>b*1.9&&r>90;const f=!toon?[1,1,1]:am?[.86,.80,.70]:[GAIN,GAIN,GAIN],l=.3*r+.59*g+.11*b,sat=1+(MEL?-.32:.40)*mk1[j/3]/255,mg=MEL&&!am?1.1+.1*mk1[j/3]/255:1;for(let q=0;q<3;q++)data[j+q]=Math.max(0,Math.min(255,(l+(data[j+q]-l)*sat)*f[q]*mg))}im=sharp(data,{raw:{width:i.width,height:i.height,channels:3}})}t.setImage(await im.webp({quality:88}).toBuffer()).setMimeType('image/webp')}
 if(toon)for(const m of Object.values(M))m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null);
 if(info.grips)for(const g in info.grips)R.listScenes()[0].listChildren()[0].addChild(doc.createNode(g).setTranslation(info.grips[g]));
 m0.dispose();for(const A of R.listAccessors())if(A.listParents().length<2)A.dispose();
 await doc.transform(dedup({propertyTypes:['Texture','Accessor']}),prune({keepLeaves:true}));
 // 압축은 메시가 달린 노드의 자리·크기를 바꾸므로 메시를 자식으로 내려 이름 붙은 노드의 회전축을 지킴
 for(const n of R.listNodes())if(n.getMesh()){n.addChild(doc.createNode(n.getName()+'_m').setMesh(n.getMesh()));n.setMesh(null)}
 await doc.transform(meshopt({encoder:E,level:'high'}));const f=`${O}/${id}${toon?'-toon':''}.glb`;await io.write(f,doc);return[Math.round(out),dr,(fs.statSync(f).size/1e6).toFixed(2)+'MB']}
console.log('SPLIT',id,'격납고',await run(0),'전투',await run(1));
