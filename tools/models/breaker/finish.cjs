// 구운 유압 창 GLB 마무리: 김 나오는 빈 노드(steam_0·1)를 sled 아래에 넣고 그림을 webp로 줄임.
// NODE_PATH=<gltf-transform·meshoptimizer·sharp 가 있는 node_modules> node finish.cjs <입력.glb> <출력.glb> <그림 크기>
const {NodeIO}=require('@gltf-transform/core'),{ALL_EXTENSIONS}=require('@gltf-transform/extensions'),{textureCompress,meshopt}=require('@gltf-transform/functions'),sharp=require('sharp');
(async()=>{const {MeshoptEncoder,MeshoptDecoder}=require('meshoptimizer');await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const [src,out,size]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}),d=await io.read(src);
const sled=d.getRoot().listNodes().find(n=>n.getName()==='sled');
// sled 원점(팔꿈치 좌표 x=.9, 창 축) 둘레: 충격 고리 뒤아래·앞아래. 값은 창 방향(-10도)을 따라 파일 좌표로
const A=-10*Math.PI/180,K=.86,at=(x,y,z)=>[K*(x*Math.cos(A)-y*Math.sin(A)),K*(x*Math.sin(A)+y*Math.cos(A)),K*z];
[[.17,-.17,.12],[.45,-.12,-.12]].forEach((p,i)=>sled.addChild(d.createNode('steam_'+i).setTranslation(at(...p))));
const s=+size;await d.transform(textureCompress({encoder:sharp,targetFormat:'webp',quality:66,resize:[s,s],slots:/^normalTexture$/}),textureCompress({encoder:sharp,targetFormat:'webp',quality:80,resize:[s,s],slots:/^(?!normalTexture)/}),meshopt({encoder:MeshoptEncoder,level:'high'}));
await io.write(out,d);console.log(out,require('fs').statSync(out).size/1024|0,'KB')})();
