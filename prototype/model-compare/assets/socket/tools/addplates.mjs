// node addplates.mjs base.glb thigh.glb shin.glb out.glb  — 판을 관절 노드 자식으로(좌우 대칭은 z 배율 -1, 같은 메시 재사용)
import {NodeIO} from '@gltf-transform/core';import {mergeDocuments,prune,dedup,unpartition} from '@gltf-transform/functions';
const [,,base,th,sh,out]=process.argv;const io=new NodeIO();const A=await io.read(base);const R=A.getRoot();
const meshOf=async f=>{const B=await io.read(f);const before=new Set(R.listMeshes());mergeDocuments(A,B);for(const sc of R.listScenes().slice(1)){for(const n of sc.listChildren())n.dispose?.();sc.dispose()}return R.listMeshes().find(m=>!before.has(m))};
const mT=await meshOf(th),mS=await meshOf(sh);
const node=nm=>R.listNodes().find(n=>n.getName()===nm);
const P={hip:[0,-0.36],knee:[0.26,-0.79],ankle:[-0.03,-1.42]};
function place(name,parent,mesh,a,b,off,L,side,pz){const d=[b[0]-a[0],b[1]-a[1]];const l=Math.hypot(...d);d[0]/=l;d[1]/=l;let n=[-d[1],d[0]];if(n[0]<0)n=[-n[0],-n[1]];
 const m=[(a[0]+b[0])/2+n[0]*off,(a[1]+b[1])/2+n[1]*off];const th=Math.atan2(d[1],d[0])+Math.PI/2;const pv=P[parent.split('_')[0]];
 const nd=A.createNode(name).setMesh(mesh).setTranslation([m[0]-pv[0],m[1]-pv[1],0]).setRotation([0,0,Math.sin(th/2),Math.cos(th/2)]).setScale([L,L,side*L]);node(parent).addChild(nd)}
for(const [S,k] of [['L',1],['R',-1]]){
 place('armor_thigh_'+S,'hip_'+S,mT,P.hip,P.knee,+process.env.OT||0.12,+process.env.LT||0.50,k);
 place('armor_shin_'+S,'knee_'+S,mS,P.knee,P.ankle,+process.env.OS||0.10,+process.env.LS||0.62,k)}
await A.transform(unpartition(),dedup(),prune());await io.write(out,A);console.log('ok',R.listNodes().length);
