// node visor.mjs 들어갈.glb 나올.glb : 내장형 코어의 가슴 바이저(유리 띠와 덮개)를 'glass' 노드로 떼어 냄.
// 목 위 센서를 줄여도 바이저는 제 가슴 자리에 남아야 하므로(prototype/sockets.js seatHead). glass의 원점 = 바이저가 가슴에 박히는 자리(AT). 겉모습은 그대로
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [,,IN,OUT]=process.argv,AT=[.5,-.24,0],X=.42,d=await io.read(IN),N=n=>d.getRoot().listNodes().find(o=>o.getName()===n);
if(N('glass')){console.log('이미 나뉨');process.exit()}
const root=N('head-core'),base=N('base_plate_part'),glass=d.createNode('glass').setTranslation(AT),off=d.createNode('glass_in').setTranslation(AT.map(v=>-v));root.addChild(glass);glass.addChild(off);
const buf=d.getRoot().listBuffers()[0],mesh=d.createMesh('glass'),wt=base.getWorldTranslation(),ws=base.getWorldScale();
for(const p of base.getMesh().listPrimitives()){
 const P=p.getAttribute('POSITION'),I=p.getIndices(),n=P.getCount(),up=Array.from({length:n},(_,i)=>i),find=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},seen=new Map(),v=[];
 for(let i=0;i<n;i++){P.getElement(i,v);const k=v.map(q=>Math.round(q*4000)).join();seen.has(k)?up[find(i)]=find(seen.get(k)):seen.set(k,i)}   // 이어진 덩어리 찾기
 for(let i=0;i<I.getCount();i+=3){const a=find(I.getScalar(i));up[find(I.getScalar(i+1))]=a;up[find(I.getScalar(i+2))]=a}
 const mid=new Map();for(let i=0;i<n;i++){P.getElement(i,v);const r=find(i),m=mid.get(r)||[9,-9];m[0]=Math.min(m[0],v[0]*ws[0]+wt[0]);m[1]=Math.max(m[1],v[0]*ws[0]+wt[0]);mid.set(r,m)}
 const keep=[],cut=[];for(let i=0;i<I.getCount();i+=3){const m=mid.get(find(I.getScalar(i)));((m[0]+m[1])/2>X?cut:keep).push(I.getScalar(i),I.getScalar(i+1),I.getScalar(i+2))}
 console.log('덩어리',mid.size,'목 위',keep.length/3,'바이저',cut.length/3);
 const ix=a=>d.createAccessor().setType('SCALAR').setBuffer(buf).setArray(new (n>65535?Uint32Array:Uint16Array)(a));
 if(cut.length){mesh.addPrimitive(p.clone().setIndices(ix(cut)));p.setIndices(ix(keep))}}
off.addChild(d.createNode('glass_plate_part').setMesh(mesh).setTranslation(base.getWorldTranslation()).setScale(ws));off.addChild(N('fix_eye'));
await d.transform(prune());await io.write(OUT,d);
