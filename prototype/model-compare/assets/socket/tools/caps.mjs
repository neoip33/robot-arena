// 관절 덮개 원판: node caps.mjs in.glb out.glb '[{"node":"knee_L","r":0.12,"len":0.3}]'  (원판 축 = z, 노드 원점(피벗)에 붙음)
import {NodeIO} from '@gltf-transform/core';const [,,src,dst,js]=process.argv;const C=JSON.parse(js);
const io=new NodeIO();const doc=await io.read(src);const R=doc.getRoot();const buf=R.listBuffers()[0];
const mat=doc.createMaterial('joint_cap').setBaseColorFactor([0.30,0.32,0.36,1]).setMetallicFactor(0.75).setRoughnessFactor(0.5);
const rim=doc.createMaterial('joint_cap_rim').setBaseColorFactor([0.17,0.18,0.21,1]).setMetallicFactor(0.6).setRoughnessFactor(0.6);
function cyl(r,len,seg,z0){const P=[],N=[],I=[];const h=len/2;
 for(const s of [-1,1]){const c=P.length/3;P.push(0,0,z0+s*h);N.push(0,0,s);for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2;P.push(r*Math.cos(a),r*Math.sin(a),z0+s*h);N.push(0,0,s)}
  for(let i=0;i<seg;i++){const a=c+1+i,b=c+1+(i+1)%seg;s>0?I.push(c,a,b):I.push(c,b,a)}}
 const c=P.length/3;for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2;for(const s of [-1,1]){P.push(r*Math.cos(a),r*Math.sin(a),z0+s*h);N.push(Math.cos(a),Math.sin(a),0)}}
 for(let i=0;i<seg;i++){const a=c+i*2,b=c+((i+1)%seg)*2;I.push(a,b,a+1,b,b+1,a+1)}
 return [new Float32Array(P),new Float32Array(N),new Uint16Array(I)]}
const acc=(t,a)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
for(const c of C){const node=R.listNodes().find(n=>n.getName()===c.node);if(!node){console.log('no node',c.node);continue}
 const mesh=doc.createMesh(c.node+'_cap');
 for(const [r,len,m] of [[c.r,c.len,mat],[c.r*0.62,c.len+0.03,rim],[c.r*0.3,c.len+0.06,mat]]){const [P,N,I]=cyl(r,len,28,c.z||0);
  mesh.addPrimitive(doc.createPrimitive().setMaterial(m).setAttribute('POSITION',acc('VEC3',P)).setAttribute('NORMAL',acc('VEC3',N)).setIndices(acc('SCALAR',I)))}
 const cn=doc.createNode(c.node+'_cap').setMesh(mesh);node.addChild(cn)}
await io.write(dst,doc);console.log('caps',C.length);
