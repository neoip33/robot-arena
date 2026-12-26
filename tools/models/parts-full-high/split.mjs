// 구운 부품(재질 하나)을 칠 paint · 테 trim · 쇠 metal · 빛 glow_cyan 으로 나눔.  node split.mjs 부품 [구운 폴더=bake] [결과 폴더=out]
// 삼각형마다 그림에서 자리 7곳을 찍어 다수결로 정한다: 빛 그림이 밝으면 빛, 칠 마스크(masks/부품-paint.png)면 칠, 바탕이 호박색이면 테, 나머지는 쇠.
// 전투용(-toon)은 삼각형을 줄이고 그림을 512로 낮춘다. 그림 한 벌을 네 재질이 같이 쓴다
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,prune,dedup,meshopt} from '@gltf-transform/functions';import {MeshoptEncoder as E,MeshoptDecoder as D,MeshoptSimplifier as S} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await Promise.all([E.ready,D.ready,S.ready]);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':E,'meshopt.decoder':D});
const [,,id,B='bake',O='out']=process.argv,CAP={legs:27000,body:21000,head:7200,weapon:8600},info=JSON.parse(fs.readFileSync(`spec/${id}.info.json`)),part=info.part||'weapon';
const raw=async b=>{const {data,info:i}=await sharp(b).removeAlpha().raw().toBuffer({resolveWithObject:true});return{d:data,w:i.width,h:i.height,c:i.channels}};
const at=(t,u,v)=>{const x=Math.min(t.w-1,Math.max(0,Math.floor(u*t.w))),y=Math.min(t.h-1,Math.max(0,Math.floor(v*t.h))),i=(y*t.w+x)*t.c;return[t.d[i],t.d[i+1]??t.d[i],t.d[i+2]??t.d[i]]};
const mask=await raw(`${B}/masks/${id}-paint.png`),emit=await raw(`${B}/${id}.T_emit.png`);
const GAIN=+(info.gain||1.2);
async function run(toon){
 const doc=await io.read(`${B}/${id}${toon?'-toon':''}.glb`),R=doc.getRoot(),buf=R.listBuffers()[0],m0=R.listMaterials()[0];await doc.transform(weld());
 const base=await raw(m0.getBaseColorTexture().getImage()),M={};
 const mk=n=>{if(M[n])return M[n];const m=m0.clone().setName(n);if(n.startsWith('glow_')){const F=n==='glow_fire';m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null).setBaseColorFactor(F?[.60,.16,.02,1]:[.08,.42,.58,1]).setEmissiveFactor(F?(toon?[1,.36,.05]:[.95,.24,.02]):toon?[.24,.76,.94]:[.17,.60,.74]).setRoughnessFactor(.5).setMetallicFactor(0)}else{m.setEmissiveTexture(null).setEmissiveFactor([0,0,0]);}return M[n]=m};
 const P=[[1/3,1/3,1/3],[.7,.15,.15],[.15,.7,.15],[.15,.15,.7],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]];
 const jobs=[];let tot=0;
 for(const me of R.listMeshes())for(const p of me.listPrimitives()){const uv=p.getAttribute('TEXCOORD_0'),ix=p.getIndices().getArray(),G={paint:[],trim:[],metal:[],glow_cyan:[],glow_fire:[]},a=[],b=[],c=[];
  for(let i=0;i<ix.length;i+=3){uv.getElement(ix[i],a);uv.getElement(ix[i+1],b);uv.getElement(ix[i+2],c);const n={paint:0,trim:0,metal:0,glow_cyan:0,glow_fire:0};
   for(const w of P){const u=a[0]*w[0]+b[0]*w[1]+c[0]*w[2],v=a[1]*w[0]+b[1]*w[1]+c[1]*w[2],e=at(emit,u,v),k=at(mask,u,v)[0],q=at(base,u,v);n[Math.max(...e)>110?(e[0]>e[2]*1.5?'glow_fire':'glow_cyan'):k>120?'paint':q[0]>q[2]*1.9&&q[0]>105&&q[1]>q[2]*1.15?'trim':'metal']++}
   const g=Object.keys(n).reduce((x,y)=>n[y]>n[x]?y:x);G[g].push(ix[i],ix[i+1],ix[i+2])}
  jobs.push({me,p,G});tot+=ix.length/3}
 const ratio=toon?Math.min(1,CAP[part]/tot):1;let out=0,dr=0;
 // 그리기 상한을 넘으면 가장 작은 재질 조각부터 같은 노드의 큰 재질에 합침(색은 그림에 남아 있어 겉모습은 그대로)
 if(!toon){const LIM={legs:104,body:68,head:35,weapon:38}[part],MK=['paint','metal','trim'],q=[];let n=0;
  for(const {G} of jobs){for(const k of Object.keys(G))if(G[k].length)n++;const big=MK.reduce((x,y)=>G[y].length>G[x].length?y:x);for(const k of MK)if(k!==big&&G[k].length)q.push([G[k].length,G,k,big])}
  q.sort((x,y)=>x[0]-y[0]);for(const [,G,k,b] of q){if(n<=LIM)break;G[b]=G[b].concat(G[k]);G[k]=[];n--}}
 for(const {me,p,G} of jobs){const get=k=>{const A=p.getAttribute(k);if(!A)return null;const z=A.getElementSize(),o=new Float32Array(A.getCount()*z),t=[];for(let i=0;i<A.getCount();i++){A.getElement(i,t);for(let j=0;j<z;j++)o[i*z+j]=t[j]}return o};
  const pos=get('POSITION'),nor=get('NORMAL'),uv=get('TEXCOORD_0'),at5=new Float32Array(pos.length/3*5);for(let i=0;i<pos.length/3;i++){at5.set(nor.subarray(i*3,i*3+3),i*5);at5.set(uv.subarray(i*2,i*2+2),i*5+3)}
  // 삼각형 몇 개뿐인 재질은 가장 큰 재질에 합쳐 그리기 횟수를 아낌
  const big=['paint','metal','trim'].reduce((x,y)=>G[y].length>G[x].length?y:x);for(const k of['paint','metal','trim'])if(k!==big&&G[k].length<(toon?36:18)){G[big]=G[big].concat(G[k]);G[k]=[]}
  if(toon){const all=G.paint.length+G.metal.length+G.trim.length,k=G.paint.length>all*.2?'paint':'metal',q=[...G.paint,...G.metal,...G.trim];G.paint=[];G.metal=[];G.trim=[];G[k]=q}   // 전투용은 그리기 횟수를 아끼려고 노드마다 하나로(칠이 있으면 paint). 칠·테 구분은 지금 게임처럼 그림 색으로
  me.removePrimitive(p);
  for(const k in G){if(!G[k].length)continue;let ix=new Uint32Array(G[k]);if(toon&&!k.startsWith('glow_')&&ix.length>90*3&&ratio<.98){const want=Math.max(60,Math.round(ix.length/3*ratio))*3;ix=S.simplifyWithAttributes(ix,pos,3,at5,5,[.25,.25,.25,.6,.6],null,want,.035,['Permissive'])[0]}
   const map=new Map(),keep=[],o=new Uint32Array(ix.length);ix.forEach((v,i)=>{if(!map.has(v)){map.set(v,keep.length);keep.push(v)}o[i]=map.get(v)});const put=(s,z,t)=>{const q=new Float32Array(keep.length*z);keep.forEach((v,i)=>q.set(s.subarray(v*z,v*z+z),i*z));return doc.createAccessor().setType(t).setArray(q).setBuffer(buf)};
   const n=doc.createPrimitive().setMaterial(mk(k)).setAttribute('POSITION',put(pos,3,'VEC3')).setAttribute('NORMAL',put(nor,3,'VEC3')).setIndices(doc.createAccessor().setType('SCALAR').setArray(o).setBuffer(buf));if(!k.startsWith('glow_'))n.setAttribute('TEXCOORD_0',put(uv,2,'VEC2'));me.addPrimitive(n);out+=o.length/3;dr++}}
 for(const t of R.listTextures()){const n=t.getName();let im=sharp(t.getImage());const s=toon?512:/orm|emis/.test(n)?512:1024;im=im.resize(s,s);if(/base/.test(n)){const mk1=await sharp(`${B}/masks/${id}-paint.png`).removeAlpha().greyscale().resize(s,s).raw().toBuffer();const {data,info:i}=await im.removeAlpha().raw().toBuffer({resolveWithObject:true});for(let j=0;j<data.length;j+=3){const r=data[j],g=data[j+1],b=data[j+2],am=r>b*1.9&&r>90;const f=!toon?[1,1,1]:am?[.86,.80,.70]:[GAIN,GAIN,GAIN],l=.3*r+.59*g+.11*b,sat=1+.40*mk1[j/3]/255;for(let q=0;q<3;q++)data[j+q]=Math.max(0,Math.min(255,(l+(data[j+q]-l)*sat)*f[q]))}{let n=0,c=[0,0,0];for(let j=0;j<data.length;j+=3)if(mk1[j/3]>200){n++;for(let q=0;q<3;q++)c[q]+=data[j+q]}   // 칠 색을 체험판 부품과 같은 남색으로 맞추고, 전투용은 얼룩을 눌러 편 칠처럼 보이게
  if(n>500){const T=toon?[46,63,98]:[50,65,95],K=toon?.5:.9;c=c.map(x=>x/n);for(let j=0;j<data.length;j+=3){const w=mk1[j/3]/255;if(w>.3)for(let q=0;q<3;q++)data[j+q]=Math.max(0,Math.min(255,data[j+q]*(1-w)+(T[q]+(data[j+q]-c[q])*K)*w))}}}im=sharp(data,{raw:{width:i.width,height:i.height,channels:3}})}t.setImage(await im.webp({quality:88}).toBuffer()).setMimeType('image/webp')}
 if(toon)for(const m of Object.values(M))m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null);
 m0.dispose();for(const A of R.listAccessors())if(A.listParents().length<2)A.dispose();
 await doc.transform(dedup({propertyTypes:['Texture','Accessor']}),prune({keepLeaves:true}));
 // 압축은 메시가 달린 노드의 자리·크기를 바꾸므로 메시를 자식으로 내려 이름 붙은 노드의 회전축을 지킴
 for(const n of R.listNodes())if(n.getMesh()){n.addChild(doc.createNode(n.getName()+'_m').setMesh(n.getMesh()));n.setMesh(null)}
 await doc.transform(meshopt({encoder:E,level:'high'}));const f=`${O}/${id}${toon?'-toon':''}.glb`;await io.write(f,doc);return[Math.round(out),dr,(fs.statSync(f).size/1e6).toFixed(2)+'MB']}
console.log('SPLIT',id,'격납고',await run(0),'전투',await run(1));
