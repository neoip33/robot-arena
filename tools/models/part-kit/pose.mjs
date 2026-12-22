// 관절 굽혀 보기: node pose.mjs 입력(풀린 glb) 출력 '{"hip_L":20}'  (rotation.z 도)
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder} from 'meshoptimizer';
const [,,i,o,j]=process.argv;await MeshoptDecoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const d=await io.read(i),A=JSON.parse(j||'{}');const T=(n,k)=>{console.log(' '.repeat(k)+n.getName(),n.getTranslation().map(v=>v.toFixed(2)).join(),n.getMesh()?'M':'');n.listChildren().forEach(c=>T(c,k+1))};
for(const n of d.getRoot().listNodes()){const a=A[n.getName()];if(a!=null){const r=a*Math.PI/360;n.setRotation([0,0,Math.sin(r),Math.cos(r)])}}
if(process.env.TREE)d.getRoot().listScenes()[0].listChildren().forEach(n=>T(n,0));
for(const n of d.getRoot().listNodes())if((process.env.HIDE||'').split(',').some(h=>h&&n.getName().startsWith(h)))n.setMesh(null),n.listChildren().forEach(c=>c.setMesh(null));
for(const e of d.getRoot().listExtensionsUsed())if(/meshopt/.test(e.extensionName))e.dispose();await io.write(o,d);
