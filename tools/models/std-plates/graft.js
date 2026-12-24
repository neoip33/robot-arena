// node graft.js <어제 모델 폴더> <지금 모델 폴더> <출력 폴더>
// 지금 무기 모델 위에, 전투 거리에서 눈에 띄던 어제의 날개(금색·연두 테) 조각만 옮겨 붙임. 같은 이름 노드가 있으면 그 안에 합침. 노드 이름(armor_*)은 유지해 파손 때 떨어짐
const fs=require('fs');
const {NodeIO}=require('@gltf-transform/core'),{ALL_EXTENSIONS}=require('@gltf-transform/extensions'),{copyToDocument,unpartition,prune,meshopt}=require('@gltf-transform/functions'),mo=require('meshoptimizer');
// [가져올 노드, 붙일 부모 노드('' = 맨 위), 새 이름(없으면 그대로)]
const PICK={
 'weapon-mace':[['armor_flange','mace'],['armor_shoulder','shoulder','armor_disc']],
 'weapon-acid':[['armor_acid_fin',''],...[0,1,2,3].flatMap(i=>[[`armor_fang${i}_plate_part`,`armor_fang${i}`],[`armor_fang${i}_glow_part`,`armor_fang${i}`]])],
 'weapon-missile':[['armor_pod_fin','pod'],['armor_pod_finb','pod']],
};
const mul=(a,b)=>{const o=Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const inv=m=>{const a=m,o=[],s=[0,1,2,3].map(r=>[0,1,2,3].map(c=>a[c*4+r]).concat([0,1,2,3].map(c=>+(c===r))));for(let i=0;i<4;i++){let p=i;for(let r=i+1;r<4;r++)if(Math.abs(s[r][i])>Math.abs(s[p][i]))p=r;[s[i],s[p]]=[s[p],s[i]];const d=s[i][i];s[i]=s[i].map(v=>v/d);for(let r=0;r<4;r++)if(r!==i){const f=s[r][i];s[r]=s[r].map((v,k)=>v-f*s[i][k])}}for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=s[r][4+c];return o};
(async()=>{const [from,to,out]=process.argv.slice(2);await mo.MeshoptDecoder.ready;await mo.MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':mo.MeshoptDecoder,'meshopt.encoder':mo.MeshoptEncoder});
fs.mkdirSync(out,{recursive:true});
for(const [id,L] of Object.entries(PICK))for(const sfx of ['','-toon']){const f=`${id}${sfx}.glb`,A=await io.read(`${from}/${f}`),B=await io.read(`${to}/${f}`);
 const find=(d,n)=>d.getRoot().listNodes().find(x=>x.getName()===n);
 for(const [name,parent,as] of L){const src=find(A,name);if(!src)throw Error(f+' 없음 '+name);const old=find(B,as||name);
  if(old){const m=old.getWorldMatrix();for(const c of src.listChildren()){const d=copyToDocument(B,A,[c]).get(c);d.setMatrix(mul(inv(m),c.getWorldMatrix()));old.addChild(d)}continue}const dst=copyToDocument(B,A,[src]).get(src),w=src.getWorldMatrix(),p=parent?find(B,parent):null;if(parent&&!p)throw Error(f+' 부모 없음 '+parent);
  dst.setMatrix(p?mul(inv(p.getWorldMatrix()),w):w);if(as){dst.setName(as);for(const c of dst.listChildren())c.setName(c.getName().replace(name,as))}
  if(p)p.addChild(dst);else B.getRoot().listScenes()[0].addChild(dst)}
 await B.transform(prune({keepLeaves:true}),unpartition());fs.writeFileSync(`${out}/${f}`,await io.writeBinary(B));console.log(f,(fs.statSync(`${out}/${f}`).size/1024|0)+'KB')}})().catch(e=>{console.log(e.stack);process.exit(1)});
