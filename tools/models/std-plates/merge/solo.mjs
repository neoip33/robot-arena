// node solo.mjs 입력.glb 출력.glb [toon] [그림 크기] : 다른 부품에 합치지 않고 혼자 쓰는 새 부품(등 부스터) 마무리.
// 빛 면(glow_*, thrust_*)은 게임이 편 색으로 칠하는 glow_cyan 재질로 바꾸고, 전투용(toon)은 안 쓰는 그림(요철, 금속)을 버리고 압축함
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune,dedup,weld,meshopt} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';import fs from 'fs';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [,,a,b,kind,size]=process.argv,toon=kind==='toon',px=+size||(toon?512:1024),d=await io.read(a),R=d.getRoot();
const glow=d.createMaterial('glow_cyan').setBaseColorFactor([.16,.78,.72,1]).setEmissiveFactor([.45,.95,.88]).setRoughnessFactor(1).setMetallicFactor(0);
for(const n of R.listNodes())if(/^(glow|thrust)_/.test(n.getName())&&n.getMesh())for(const p of n.getMesh().listPrimitives()){p.setMaterial(glow);for(const s of p.listSemantics())if(/^(TEXCOORD|TANGENT|COLOR)/.test(s))p.setAttribute(s,null)}
for(const m of R.listMaterials())if(m!==glow){m.setEmissiveTexture(null).setEmissiveFactor([0,0,0]);if(toon)m.setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null)}
await d.transform(prune({keepLeaves:true}),dedup(),weld());
for(const t of R.listTextures()){const s=Math.min(px,t.getSize()[0]);t.setImage(new Uint8Array(await sharp(t.getImage()).resize(s,s).webp({quality:82}).toBuffer())).setMimeType('image/webp')}
// 압축이 메시 달린 노드의 자리를 바꾸므로, 메시를 자식 노드로 내려 이름 붙은 노드(도는 축, 불꽃 자리)는 그대로 둠
for(const n of R.listNodes())if(n.getMesh()){n.addChild(d.createNode('mesh_'+n.getName()).setMesh(n.getMesh()));n.setMesh(null)}
await d.transform(meshopt({encoder:MeshoptEncoder,level:'medium'}));await io.write(b,d);console.log(b,fs.statSync(b).size)
