// node gain.mjs 입력.glb 출력.glb 배율 [노랑배율] : 전투용 바탕색 그림만 밝게 하고, 금색 테(노랑)는 호박색으로 낮춤
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';
const [,,a,b,g,am='1,.8,.6']=process.argv,A=am.split(',').map(Number);await MeshoptDecoder.ready;await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const d=await io.read(a);const done=new Set();
for(const m of d.getRoot().listMaterials()){const t=m.getBaseColorTexture();if(!t||done.has(t))continue;done.add(t);
 const {data,info}=await sharp(t.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true});
 for(let i=0;i<data.length;i+=3){const r=data[i],gr=data[i+1],bl=data[i+2];const gold=r>70&&r>bl*1.8&&gr>bl*1.2;
  for(let c=0;c<3;c++)data[i+c]=Math.min(255,gold?data[i+c]*A[c]:data[i+c]*g+[6,8,12][c])}
 t.setImage(new Uint8Array(await sharp(data,{raw:info}).webp({quality:82}).toBuffer())).setMimeType('image/webp')}
await io.write(b,d);console.log(b,done.size)
