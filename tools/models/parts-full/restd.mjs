// 체험판 부품(모양 그대로)의 재질 이름만 paint·trim·metal·glow_cyan 으로 다시 나눔.  node restd.mjs <체험판 모델 폴더> <결과 폴더> 부품..
// 삼각형마다 바탕 그림에서 7곳을 찍어 남색이면 칠, 호박색이면 테, 나머지는 쇠. 그림이 여러 벌이면 이름이 같은 재질이 벌마다 하나씩 생긴다
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,dedup,meshopt} from '@gltf-transform/functions';import {MeshoptEncoder as E,MeshoptDecoder as D,MeshoptSimplifier as S} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await Promise.all([E.ready,D.ready,S.ready]);const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':E,'meshopt.decoder':D});
const [,,SRC,OUT,...ids]=process.argv,CAP={legs:59000,body:40000,head:13000,weapon:23000,melee:23000};
const P=[[1/3,1/3,1/3],[.7,.15,.15],[.15,.7,.15],[.15,.15,.7],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]];
const kind=(r,g,b)=>r>b*1.6&&r>75&&g>b*1.05?'trim':b>r*1.22&&b>g*1.06&&b>30?'paint':'metal';
const imgs=new Map(),raw=async t=>{if(!imgs.has(t)){const {data,info:i}=await sharp(t.getImage()).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});imgs.set(t,{d:data,w:i.width,h:i.height,c:i.channels})}return imgs.get(t)};
for(const id of ids)for(const toon of[0,1]){imgs.clear();const doc=await io.read(`${SRC}/${id}${toon?'-toon':''}.glb`),R=doc.getRoot(),buf=R.listBuffers()[0],M=new Map();
 const mk=(m0,n)=>{const k=n+'|'+R.listMaterials().indexOf(m0);let m=M.get(m0)?.[n];if(!m){m=m0.clone().setName(n);M.set(m0,{...(M.get(m0)||{}),[n]:m})}return m};
 let tot=0;for(const me of R.listMeshes())for(const p of me.listPrimitives())tot+=p.getIndices().getCount()/3;const cap=toon?1e9:CAP[id.split('-')[0]]||23000,ratio=Math.min(1,cap/tot),sum={paint:0,trim:0,metal:0,glow:0};let dr=0;
 for(const me of R.listMeshes())for(const p of me.listPrimitives()){const m0=p.getMaterial(),nm=m0.getName();
  if(/^glow/.test(nm)){sum.glow+=p.getIndices().getCount()/3;dr++;continue}
  if(!m0.getBaseColorTexture()){p.setMaterial(mk(m0,/rim/.test(nm)?'trim':'metal'));sum[/rim/.test(nm)?'trim':'metal']+=p.getIndices().getCount()/3;dr++;continue}
  const t=await raw(m0.getBaseColorTexture()),f=m0.getBaseColorFactor(),uv=p.getAttribute('TEXCOORD_0'),ix=[...p.getIndices().getArray()],G={paint:[],trim:[],metal:[]},AR={paint:0,trim:0,metal:0},A=[[],[],[]];
  for(let i=0;i<ix.length;i+=3){for(let j=0;j<3;j++)uv.getElement(ix[i+j],A[j]);const n={paint:0,trim:0,metal:0};for(const w of P){const u=A[0][0]*w[0]+A[1][0]*w[1]+A[2][0]*w[2],v=A[0][1]*w[0]+A[1][1]*w[1]+A[2][1]*w[2],x=Math.min(t.w-1,Math.max(0,Math.floor((u-Math.floor(u))*t.w))),y=Math.min(t.h-1,Math.max(0,Math.floor((v-Math.floor(v))*t.h))),q=(y*t.w+x)*t.c;n[kind(t.d[q],t.d[q+1],t.d[q+2])]++}
   const g=Object.keys(n).reduce((x,y)=>n[y]>n[x]?y:x);G[g].push(ix[i],ix[i+1],ix[i+2]);const a=p.getAttribute('POSITION'),e=[[],[],[]];for(let j=0;j<3;j++)a.getElement(ix[i+j],e[j]);const u=e[1].map((x,j)=>x-e[0][j]),v=e[2].map((x,j)=>x-e[0][j]);AR[g]+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])}
  const big=['paint','metal','trim'].reduce((x,y)=>G[y].length>G[x].length?y:x);
  if(toon){const all=AR.paint+AR.trim+AR.metal,k=AR.paint>all*.2?'paint':AR.trim>all*.5?'trim':'metal';G.paint=[];G.trim=[];G.metal=[];G[k]=ix}else for(const k of['paint','metal','trim'])if(k!==big&&G[k].length<8*3){G[big]=G[big].concat(G[k]);G[k]=[]}
  me.removePrimitive(p);const get=k=>{const a=p.getAttribute(k),z=a.getElementSize(),o=new Float32Array(a.getCount()*z),e=[];for(let i=0;i<a.getCount();i++){a.getElement(i,e);for(let j=0;j<z;j++)o[i*z+j]=e[j]}return[o,z,a.getType()]};
  const at=p.listSemantics().map(k=>[k,...get(k)]),pos=at.find(a=>a[0]==='POSITION')[1],nor=at.find(a=>a[0]==='NORMAL')[1];
  for(const k in G){let I=new Uint32Array(G[k]);if(!I.length)continue;if(ratio<1&&I.length>300){I=S.simplifyWithAttributes(I,pos,3,nor,3,[.25,.25,.25],null,Math.round(I.length/3*ratio)*3,.02,['Permissive'])[0]}
   const map=new Map(),keep=[],o=new Uint32Array(I.length);I.forEach((v,i)=>{if(!map.has(v)){map.set(v,keep.length);keep.push(v)}o[i]=map.get(v)});const n=doc.createPrimitive().setMaterial(mk(m0,k)).setIndices(doc.createAccessor().setType('SCALAR').setArray(o).setBuffer(buf));
   for(const [s,a,z,ty] of at){const q=new Float32Array(keep.length*z);keep.forEach((v,i)=>q.set(a.subarray(v*z,v*z+z),i*z));n.setAttribute(s,doc.createAccessor().setType(ty).setArray(q).setBuffer(buf))}me.addPrimitive(n);sum[k]+=o.length/3;dr++}}
 await doc.transform(dedup({propertyTypes:['Texture','Accessor']}),prune({keepLeaves:true}));
 for(const n of R.listNodes())if(n.getMesh()&&(n.listChildren().length||!/_m$/.test(n.getName()))){n.addChild(doc.createNode(n.getName()+'_m').setMesh(n.getMesh()));n.setMesh(null)}
 await doc.transform(meshopt({encoder:E,level:'high'}));const f=`${OUT}/${id}${toon?'-toon':''}.glb`;await io.write(f,doc);console.log('RESTD',id,toon?'전투':'격납고',JSON.stringify(sum),dr,(fs.statSync(f).size/1e6).toFixed(2)+'MB')}
