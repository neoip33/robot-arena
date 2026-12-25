// node glowmat.mjs 입력.glb 출력.glb : glow_ 노드의 구운 재질을 그 모델에 이미 있는 glow_cyan 재질로 바꿈(게임이 편 색으로 칠하는 재질)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {prune} from '@gltf-transform/functions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [,,a,b]=process.argv,d=await io.read(a),R=d.getRoot(),glo=R.listMaterials().find(m=>m.getName()==='glow_cyan');if(!glo)throw Error('glow_cyan 재질이 없음');let k=0;
for(const n of R.listNodes()){if(!/^glow_/.test(n.getName()))continue;n.traverse(c=>{const m=c.getMesh();if(m)for(const p of m.listPrimitives()){p.setMaterial(glo);for(const s of p.listSemantics())if(/^(TEXCOORD|TANGENT|COLOR)/.test(s))p.setAttribute(s,null);k++}})}
await d.transform(prune());await io.write(b,d);console.log(b,'빛 면',k);
