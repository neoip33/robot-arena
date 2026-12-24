// 구운 근접 무기 GLB 마무리: 빛나는 노드(heat_*·plasma_*)를 빛 재질로 바꾸고, 그림을 webp로 줄임.
// NODE_PATH=<gltf-transform·meshoptimizer·sharp 가 있는 node_modules> node finish.cjs <입력.glb> <출력.glb> <그림 크기>
// 재질 이름 glow_* 는 게임이 빛으로 그림(assembly-3d.html glowMat3). glow_heat·glow_plasma 는 편이 달라도 색을 지킴
const {NodeIO}=require('@gltf-transform/core'),{ALL_EXTENSIONS}=require('@gltf-transform/extensions'),{textureCompress,meshopt,prune}=require('@gltf-transform/functions'),sharp=require('sharp');
const GLOW={heat:[1,.25,.03],heat_core:[1,.62,.22],heat_deep:[.62,.07,.01],plasma:[.10,1,.80]};
// 양손 무기의 손 자리(무기 좌표, twohand.py 의 Draw 원점과 같은 값): 오른손 = 원점, 왼손 = 앞. 랜스는 손잡이 가운데와 분사 자리
const GRIP={halberd:{grip_R:[0,0,0],grip_L:[.54,0,0]},bardiche:{grip_R:[0,0,0],grip_L:[.71,0,0]},lance:{grip_R:[0,-.47,0],grip_L:[.93,-.51,0],thruster_0:[-.62,0,0]}};
(async()=>{const {MeshoptEncoder,MeshoptDecoder}=require('meshoptimizer');await MeshoptEncoder.ready;await MeshoptDecoder.ready;
const [src,out,size]=process.argv.slice(2),io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder}),d=await io.read(src),mats={};
const walk=(n,k)=>{const m=/^(heat|plasma)_/.exec(n.getName());if(m)k=GLOW[n.getName()]?n.getName():m[1];if(k&&n.getMesh())for(const p of n.getMesh().listPrimitives()){mats[k]||=d.createMaterial('glow_'+k).setBaseColorFactor([0,0,0,1]).setEmissiveFactor(GLOW[k]).setRoughnessFactor(1).setMetallicFactor(0);p.setMaterial(mats[k]);for(const s of p.listSemantics())if(!/^(POSITION|NORMAL)$/.test(s))p.setAttribute(s,null)}n.listChildren().forEach(c=>walk(c,k))};
d.getRoot().listScenes()[0].listChildren().forEach(n=>walk(n,null));
const G=GRIP[(/melee-(\w+?)(-toon)?\.glb$/.exec(out)||[])[1]];if(G)for(const n in G)d.getRoot().listScenes()[0].listChildren()[0].addChild(d.createNode(n).setTranslation(G[n]));
const s=+size;await d.transform(prune({keepLeaves:true}),textureCompress({encoder:sharp,targetFormat:'webp',quality:66,resize:[s,s],slots:/^normalTexture$/}),textureCompress({encoder:sharp,targetFormat:'webp',quality:80,resize:[s,s],slots:/^(?!normalTexture)/}),meshopt({encoder:MeshoptEncoder,level:'high'}));
await io.write(out,d);console.log(out,require('fs').statSync(out).size/1024|0,'KB',Object.keys(mats).join())})().catch(e=>{console.log(e);process.exit(1)});
