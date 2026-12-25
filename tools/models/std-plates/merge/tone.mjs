// node tone.mjs 입력.glb 출력.glb [칠목표] [세기] : 쇠와 장갑 칠을 갈라 줌(바탕색 그림만 고침, 모양은 그대로)
//  1) 푸른 기가 옅은 곳 = 쇠: 푸른 기를 빼서 편 색칠(team-paint.js)이 장갑으로 잘못 보지 않게. 너무 흰 쇠는 눌러 줌
//  2) 푸른 기가 짙은 곳 = 장갑 칠: 노드마다 밝기 가운데값을 목표에 맞춤(이족 정강이처럼 혼자 어두운 껍데기를 끌어올림)
//  3) 이름·자리로 정한 곳(궤도, 바퀴, 뼈대)은 색과 상관없이 쇠
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';import sharp from 'sharp';
const [,,IN,OUT,TG='.235',ST='1']=process.argv,target=+TG,str=+ST,id=IN.split('/').pop().replace(/(-toon)?\.glb$/,''),toon=/-toon\.glb$/.test(IN);
// 쇠로 못 박는 곳: [노드 이름, (세계 좌표 앞x 위y 옆z, 모델 상자) => 참]. 앞쪽이 z인 파일은 옆이 x
const METAL={
 'legs-tracked':[[/^track_/,()=>true],[/^tripo_node/,(p,b)=>{const y=(p[1]-b.min[1])/(b.max[1]-b.min[1]),s=Math.abs(p[2])/Math.max(b.max[2],-b.min[2]);return y<+(process.env.TY||.56)&&s>+(process.env.TS||.5)}]],
 'legs-biped':[[/^(pelvis|hip_[LR]|knee_[LR]|ankle_[LR])(_1)?$/,()=>true]],
 'legs-quad':[[/^(mesh_base|mesh_(hip|knee|ankle)_)/,()=>true]]}[id]||[];
const KEEP=/wing|cap_|crest|_ear|headfin|pauldron|tail|tower|glow_|core/;   // 검은 판과 밝은 테가 짝인 날개·귀·볏, 빛은 밝기를 그대로 둠
await MeshoptDecoder.ready;await MeshoptEncoder.ready;const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const d=await io.read(IN),tex=new Map(),nodes=d.getRoot().listNodes().filter(n=>n.getMesh());
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},L=(r,g,b)=>.3*r+.59*g+.11*b;
const blue=(r,g,b)=>{const M=Math.max(r,g,b),m=Math.min(r,g,b),e=M-m;if(M!==b||!e)return 0;const h=60*((r-g)/e+4);return h>185&&h<270?e/M:0};
nodes.forEach((n,ni)=>{for(const p of n.getMesh().listPrimitives()){const m=p.getMaterial(),t=m&&m.getBaseColorTexture();if(!t||/^glow_/.test(m.getName()))continue;if(!tex.has(t))tex.set(t,{use:[]});tex.get(t).use.push([ni,n,p])}});
function raster(n,p,W,H,put){
const P=p.getAttribute('POSITION'),U=p.getAttribute('TEXCOORD_0'),I=p.getIndices();if(!U)return;const M=n.getWorldMatrix(),rule=METAL.filter(r=>r[0].test(n.getName())),N=(I||P).getCount();
  const w=i=>{const a=P.getElement(i,[]);return[0,1,2].map(k=>M[k]*a[0]+M[4+k]*a[1]+M[8+k]*a[2]+M[12+k])},bx={min:[9e9,9e9,9e9],max:[-9e9,-9e9,-9e9]};if(rule.length)for(let i=0;i<P.getCount();i++)w(i).forEach((v,k)=>{bx.min[k]=Math.min(bx.min[k],v);bx.max[k]=Math.max(bx.max[k],v)});
  for(let i=0;i<N;i+=3){const ix=[0,1,2].map(k=>I?I.getScalar(i+k):i+k),uv=ix.map(j=>{const e=U.getElement(j,[]);return[e[0]*W,e[1]*H]});let f=0;if(rule.length){const q=ix.map(w),c=[0,1,2].map(k=>(q[0][k]+q[1][k]+q[2][k])/3);f=rule.some(r=>r[1](c,bx))?1:0}
   const [A,B,C]=uv,ar=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);if(!ar)continue;const pad=1.5,x0=Math.floor(Math.min(A[0],B[0],C[0])-pad),x1=Math.ceil(Math.max(A[0],B[0],C[0])+pad),y0=Math.floor(Math.min(A[1],B[1],C[1])-pad),y1=Math.ceil(Math.max(A[1],B[1],C[1])+pad);if(x1-x0>W||y1-y0>H)continue;const e=pad*Math.max(Math.abs(B[0]-A[0])+Math.abs(B[1]-A[1]),Math.abs(C[0]-A[0])+Math.abs(C[1]-A[1]))/Math.abs(ar);
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+.5,Y=y+.5,b1=((X-A[0])*(C[1]-A[1])-(Y-A[1])*(C[0]-A[0]))/ar,b2=((B[0]-A[0])*(Y-A[1])-(B[1]-A[1])*(X-A[0]))/ar,b0=1-b1-b2,mn=Math.min(b0,b1,b2);if(mn<-e)continue;const k=((y%H+H)%H)*W+(x%W+W)%W;put(k,mn>=0,f)}}}
const ref=toon&&METAL.length?await io.read(IN.replace(/-toon\.glb$/,'.glb')):null,hit=n=>METAL.some(r=>r[0].test(n.getName())),baseTex=o=>o.use.some(u=>hit(u[1]));
const bt=new Set();if(ref)for(const n of ref.getRoot().listNodes())if(n.getMesh()&&hit(n))for(const p of n.getMesh().listPrimitives())bt.add(p.getMaterial().getBaseColorTexture());const baseMat=p=>bt.has(p.getMaterial()?.getBaseColorTexture());
let rep=[];
for(const [t,o] of tex){const {data,info}=await sharp(t.getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true}),W=info.width,H=info.height,own=new Int32Array(W*H).fill(-1),force=new Uint8Array(W*H);
 for(const [ni,n,p] of o.use)raster(n,p,W,H,(k,inn,f)=>{if(inn||own[k]<0){own[k]=ni;if(!ref)force[k]=f}});
 // 전투용은 면을 줄여 삼각형이 그림 위를 가로지르므로 쇠 자리는 격납고용 모델로 정함
 if(ref&&baseTex(o)){const inn0=new Uint8Array(W*H);for(const n of ref.getRoot().listNodes())if(n.getMesh())for(const p of n.getMesh().listPrimitives())if(baseMat(p))raster(n,p,W,H,(k,inn,f)=>{if(inn||!inn0[k]){if(inn)inn0[k]=1;force[k]=f}})}
 const acc=new Map(),paintW=(k,s)=>force[k]?0:ss(.20,.28,s);
 for(let k=0;k<W*H;k++){if(own[k]<0)continue;const r=data[k*3]/255,g=data[k*3+1]/255,b=data[k*3+2]/255,s=blue(r,g,b);if(paintW(k,s)>.6){if(!acc.has(own[k]))acc.set(own[k],[]);acc.get(own[k]).push(L(r,g,b))}}
 const G=new Map();for(const [ni,a] of acc){if(KEEP.test(nodes[ni].getName())){G.set(ni,[target,1]);continue}a.sort((x,y)=>x-y);const m=a[a.length>>1];G.set(ni,[m,Math.min(1.75,Math.max(.8,1+(target/Math.max(.03,m)-1)*str))]);if(a.length>2000)rep.push(`${nodes[ni].getName().slice(0,22)} ${m.toFixed(2)}×${G.get(ni)[1].toFixed(2)}`)}
 for(let k=0;k<W*H;k++){const c=[data[k*3]/255,data[k*3+1]/255,data[k*3+2]/255],s=blue(...c),l=L(...c);if(!s&&!(l>.42&&Math.max(...c)-Math.min(...c)<.12))continue;const pw=s?paintW(k,s):0;
  // 쇠: 아주 옅게 따뜻한 회색. 가운데는 그대로, 밝은 쪽만 누름(전투 칠에서 허옇게 뜨던 지지대·유압 봉)
  let ml=l>.30?.30+(l-.30)*(toon?.42:.7):l;if(force[k]&&toon)ml*=.92;const met=[ml*1.004,ml,ml*.992];
  const [m,g]=G.get(own[k])||[target,1];let q=Math.min(.62,l*g*Math.pow(Math.max(l,.01)/m,toon?.35:.15));const sat=1.12,pa=c.map(v=>Math.max(0,q+(v/Math.max(l,.004)-1)*q*sat));
  for(let i=0;i<3;i++)data[k*3+i]=Math.max(0,Math.min(255,Math.round((met[i]*(1-pw)+pa[i]*pw)*255)))}
 t.setImage(new Uint8Array(await sharp(data,{raw:info}).webp({quality:86}).toBuffer())).setMimeType('image/webp')}
await io.write(OUT,d);console.log(id,toon?'전투':'격납고',rep.join(' | '))
