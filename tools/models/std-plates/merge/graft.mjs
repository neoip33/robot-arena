// node graft.mjs 새.glb 예전.glb 출력.glb 노드정규식 : 예전 모델의 날개·귀를 새 모델의 같은 부모에 옮겨 붙임(같은 이름의 새 노드는 버림)
import {NodeIO,getBounds} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {mergeDocuments,unpartition,prune} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
import * as F from '@gltf-transform/functions';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [,,N,O,OUT,re]=process.argv,R=new RegExp(re),d=await io.read(N),o=await io.read(O);
const sc=d.getRoot().listScenes()[0],before=d.getRoot().listScenes().length;
const want=o.getRoot().listNodes().filter(n=>R.test(n.getName())).map(n=>({name:n.getName(),parent:n.getParentNode?.()?.getName(),world:n.getWorldMatrix()}));
for(const n of d.getRoot().listNodes())if(R.test(n.getName()))n.dispose();
mergeDocuments(d,o);const added=d.getRoot().listScenes().slice(before);
const mul=(a,b)=>{const r=Array(16).fill(0);for(let c=0;c<4;c++)for(let w=0;w<4;w++)for(let k=0;k<4;k++)r[c*4+w]+=a[k*4+w]*b[c*4+k];return r};
const inv=m=>{const a=m.map((v,i)=>v),I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let c=0;c<4;c++){let p=c;for(let r=c+1;r<4;r++)if(Math.abs(a[c*4+r])>Math.abs(a[c*4+p]))p=r;for(let k=0;k<4;k++){[a[k*4+c],a[k*4+p]]=[a[k*4+p],a[k*4+c]];[I[k*4+c],I[k*4+p]]=[I[k*4+p],I[k*4+c]]}const q=a[c*4+c];for(let k=0;k<4;k++){a[k*4+c]/=q;I[k*4+c]/=q}for(let r=0;r<4;r++)if(r!==c){const f=a[c*4+r];for(let k=0;k<4;k++){a[k*4+r]-=f*a[k*4+c];I[k*4+r]-=f*I[k*4+c]}}}return I};
const oldNodes=[];for(const s of added)s.traverse(n=>oldNodes.push(n));
const mine=[];sc.traverse(n=>mine.push(n));
for(const w of want){const n=oldNodes.find(x=>x.getName()===w.name);const par=mine.find(x=>x.getName()===w.parent)||mine.find(x=>x.getName()==='plates_base')?.getParentNode?.()||sc.listChildren()[0];
 let world=w.world;
 if(process.env.SC){const [sx,sy,sz]=process.env.SC.split(',').map(Number),{min,max}=getBounds(n),c=min.map((v,i)=>(v+max[i])/2);world=mul([sx,0,0,0,0,sy,0,0,0,0,sz,0,c[0]*(1-sx),c[1]*(1-sy),c[2]*(1-sz),1],world)}
 const local=par===sc?world:mul(inv(par.getWorldMatrix()),world);n.setMatrix(local);par.addChild(n);console.log(w.name,'→',par.getName())}
for(const s of added)s.dispose();
await d.transform(prune(),unpartition());await io.write(OUT,d);
