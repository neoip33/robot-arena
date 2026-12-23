// node gain.mjs 입력.glb 출력.glb 배율 : 전투용 바탕색 그림을 밝게(어두운 곳일수록 살짝 더), 노랑 띠는 진하게
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';
const [,,a,b,g]=process.argv;await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const d=await io.read(a);const done=new Set();
for(const m of d.getRoot().listMaterials()){const t=m.getBaseColorTexture();if(!t||done.has(t))continue;done.add(t);
 const out=await sharp(t.getImage()).linear([+g,+g,+g],[6,8,12]).webp({quality:82}).toBuffer();t.setImage(new Uint8Array(out)).setMimeType('image/webp')}
await io.write(b,d);console.log(b,done.size,d.getRoot().listMaterials().map(m=>m.getName()+':'+(m.getBaseColorTexture()?'tex':m.getBaseColorFactor().map(x=>x.toFixed(2)))).join(' '));
