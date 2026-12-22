// 사용: node cut.mjs in.glb out.glb segs.json
// segs.json: [{name, parent, pivot:[x,y,z], when:{x:[a,b], y:[a,b], z:[a,b]}}]  — 삼각형 무게중심이 when 범위에 들면 그 조각. 앞에서부터 먼저 맞는 조각. 마지막 조각은 when 없이 나머지 전부.
import {Document,NodeIO} from '@gltf-transform/core';import {unweld,weld} from '@gltf-transform/functions';import fs from 'fs';
const [,,src,dst,cfgf]=process.argv;const segs=JSON.parse(fs.readFileSync(cfgf,'utf8'));
const io=new NodeIO();const doc=await io.read(src);await doc.transform(unweld());
const root=doc.getRoot();const mesh0=root.listMeshes()[0];const prim=mesh0.listPrimitives()[0];const mat=prim.getMaterial();
const sem=prim.listSemantics();const A={};for(const s of sem){const a=prim.getAttribute(s);A[s]={arr:a.getArray(),k:a.getElementSize(),a}}
const p=A.POSITION.arr;const F=p.length/9;const inR=(v,r)=>!r||(v>=r[0]&&v<r[1]);
const asg=new Int32Array(F);const cnt=segs.map(()=>0);
for(let f=0;f<F;f++){const c=[0,1,2].map(k=>(p[f*9+k]+p[f*9+3+k]+p[f*9+6+k])/3);let s=segs.findIndex(S=>!S.when||(inR(c[0],S.when.x)&&inR(c[1],S.when.y)&&inR(c[2],S.when.z)));if(s<0)s=segs.length-1;asg[f]=s;cnt[s]++}
const scene=root.listScenes()[0];for(const n of scene.listChildren())scene.removeChild(n);
const nodes={};const buf=root.listBuffers()[0];
segs.forEach((S,si)=>{const fs_=[];for(let f=0;f<F;f++)if(asg[f]===si)fs_.push(f);
 const node=doc.createNode(S.name);const pv=S.pivot||[0,0,0];
 const parentPv=S.parent?segs.find(x=>x.name===S.parent).pivot||[0,0,0]:[0,0,0];
 node.setTranslation([pv[0]-parentPv[0],pv[1]-parentPv[1],pv[2]-parentPv[2]]);
 if(fs_.length){const np=doc.createPrimitive().setMaterial(mat);
  for(const s of sem){const {arr,k}=A[s];const na=new arr.constructor(fs_.length*3*k);fs_.forEach((f,q)=>na.set(arr.subarray(f*3*k,(f+1)*3*k),q*3*k));
   if(s==='POSITION')for(let i=0;i<na.length;i+=3){na[i]-=pv[0];na[i+1]-=pv[1];na[i+2]-=pv[2]}
   np.setAttribute(s,doc.createAccessor().setType(A[s].a.getType()).setArray(na).setBuffer(buf))}
  node.setMesh(doc.createMesh(S.name).addPrimitive(np))}
 nodes[S.name]=node});
segs.forEach(S=>(S.parent?nodes[S.parent]:scene).addChild(nodes[S.name]));
mesh0.dispose();await doc.transform(weld());await io.write(dst,doc);
console.log(JSON.stringify(Object.fromEntries(segs.map((S,i)=>[S.name,cnt[i]]))));
