// 어둑시니 무기 2종(궤도포·발사구)에 덧판·주황 테·붉은 틈·칼날을 덧붙임. 원본 도형·그림은 그대로 두고 도형만 더함.
// node boss-weapons.mjs <원본 boss 폴더> <결과 폴더>   (@gltf-transform/core·extensions, meshoptimizer 필요. 좌표 = 파일 좌표: 앞 +x, 위 +y)
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
const [src,out]=process.argv.slice(2);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),add=(...a)=>a[0].map((_,i)=>a.reduce((s,v)=>s+v[i],0)),mul=(a,k)=>a.map(v=>v*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(Math.hypot(...a)||1));
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const MAT={plate:[[.035,.033,.042],.55,.45],lift:[[.085,.078,.095],.6,.38],rim:[[.42,.17,.02],.7,.35],red:[[.5,.03,.012],.1,.5,[.9,.09,.03]],steel:[[.23,.22,.24],.85,.3]};
function builder(){const G={};
 const tri=(m,a,b,c)=>{const g=G[m]??={p:[],n:[]},n=unit(cross(sub(b,a),sub(c,a)));for(const v of[a,b,c]){g.p.push(...v);g.n.push(...n)}};
 // 다각형(u,v)을 n 쪽으로 d 만큼 올림. t = 윗면을 안으로 줄이는 폭(깎은 모서리)
 function prism(m,poly,o,u,v,n,d,t=0){const area=poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-q[0]*p[1]},0);let P=area>0?poly:[...poly].reverse();if(dot(cross(u,v),n)<0)P=[...P].reverse();
  const c=[0,1].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length),top=P.map(p=>{const dx=p[0]-c[0],dy=p[1]-c[1],l=Math.hypot(dx,dy)||1,k=Math.max(0,1-t/l);return[c[0]+dx*k,c[1]+dy*k]});
  const at=(p,h)=>add(o,mul(u,p[0]),mul(v,p[1]),mul(n,h)),A=P.map(p=>at(p,0)),B=top.map(p=>at(p,d));
  for(let i=1;i<P.length-1;i++){tri(m,B[0],B[i],B[i+1]);tri(m,A[0],A[i+1],A[i])}
  for(let i=0;i<P.length;i++){const j=(i+1)%P.length;tri(m,A[i],A[j],B[j]);tri(m,A[i],B[j],B[i])}}
 // 덧판 한 벌: 주황 받침 테 + 어두운 판 + 도드라진 가운데 판
 function plate(poly,o,u,v,n,{d=.03,rim=.022,red=0,bolts=0}={}){const c=[0,1].map(k=>poly.reduce((s,p)=>s+p[k],0)/poly.length),sc=(k)=>poly.map(p=>[c[0]+(p[0]-c[0])*k[0],c[1]+(p[1]-c[1])*k[1]]);
  const w=Math.max(...poly.map(p=>p[0]))-Math.min(...poly.map(p=>p[0])),h=Math.max(...poly.map(p=>p[1]))-Math.min(...poly.map(p=>p[1]));
  prism('rim',sc([1+2*rim/w,1+2*rim/h]),o,u,v,n,d*.45);prism('plate',poly,o,u,v,n,d,.008);prism('lift',sc([.68,.52]),add(o,mul(n,d)),u,v,n,d*.55,.012);
  if(red)prism('red',[[c[0]-w*red/2,c[1]-.012],[c[0]+w*red/2,c[1]-.012],[c[0]+w*red/2,c[1]+.012],[c[0]-w*red/2,c[1]+.012]],add(o,mul(n,d*1.55)),u,v,n,.006);
  if(bolts)for(const p of sc([.84,.78]))prism('steel',[0,1,2,3,4,5].map(i=>[p[0]+bolts*Math.cos(i*1.047),p[1]+bolts*Math.sin(i*1.047)]),add(o,mul(n,d)),u,v,n,bolts*.8,.003)}
 return {G,prism,plate}}
async function patch(name,fill){const d=await io.read(`${src}/${name}.glb`),root=d.getRoot(),buf=root.listBuffers()[0];const parts=fill();let tris=0;
 const mats={};for(const [k,[c,me,ro,em]] of Object.entries(MAT)){const m=d.createMaterial('boss_'+k).setBaseColorFactor([...c,1]).setMetallicFactor(me).setRoughnessFactor(ro);if(em)m.setEmissiveFactor(em);mats[k]=m}
 for(const [node,B] of Object.entries(parts)){const parent=root.listNodes().find(n=>n.getName()===node);if(!parent)throw Error(name+' 노드 없음 '+node);
  const w=parent.getWorldMatrix();if(Math.abs(w[0]-1)>1e-4||Math.abs(w[5]-1)>1e-4||Math.abs(w[1])>1e-4||Math.abs(w[2])>1e-4)throw Error(node+' 회전·크기가 있음');const off=[w[12],w[13],w[14]];
  const mesh=d.createMesh(node+'_trim');for(const [k,g] of Object.entries(B.G)){const p=new Float32Array(g.p);for(let i=0;i<p.length;i++)p[i]-=off[i%3];tris+=p.length/9;
   mesh.addPrimitive(d.createPrimitive().setMaterial(mats[k]).setAttribute('POSITION',d.createAccessor().setType('VEC3').setArray(p).setBuffer(buf)).setAttribute('NORMAL',d.createAccessor().setType('VEC3').setArray(new Float32Array(g.n)).setBuffer(buf)))}
  parent.addChild(d.createNode(node+'_trim').setMesh(mesh))}
 await io.write(`${out}/${name}.glb`,d);console.log(name,'+삼각형',tris)}

await patch('boss-lord-rail',()=>{const B=builder(),C=.31;                 // 포신 중심 z
 for(const s of[1,-1]){const n=mul(Z,s),face=z=>[0,0,C+s*z];
  B.plate([[-.30,-.06],[.30,-.09],[.62,.05],[.62,.30],[.40,.44],[-.22,.44],[-.36,.26]],face(.25),X,Y,n,{d:.045,red:.55,bolts:.02});   // 약실 옆판
  B.plate([[.78,.20],[1.62,.21],[1.72,.33],[.90,.35]],face(.13),X,Y,n,{d:.03,red:.6});                                              // 뿌리 위 판
  B.plate([[.78,.02],[1.72,.03],[1.60,.13],[.90,.14]],face(.13),X,Y,n,{d:.03});
  for(const[x0,x1]of[[2.72,3.34]]){B.plate([[x0,.20],[x1,.21],[x1-.16,.31],[x0+.06,.34]],face(.085),X,Y,n,{d:.025,red:.5})}}
 for(let i=0;i<5;i++){const x=1.62+i*.22;B.prism('rim',[[x-.05,.40],[x+.07,.40],[x-.02,.47],[x-.20,.55],[x-.10,.46]],[0,0,C-.022],X,Y,Z,.044,.008);   // 등 칼날
  for(const s of[1,-1])B.prism('red',[[x-.012,.09],[x+.012,.09],[x+.012,.27],[x-.012,.27]],[0,0,C+s*.116],X,Y,mul(Z,s),.008)}
 B.prism('plate',[[-.20,.42],[.42,.42],[.20,.52],[-.34,.66],[-.14,.50]],[0,0,C-.04],X,Y,Z,.08,.012);B.prism('rim',[[-.34,.66],[.20,.52],[.22,.545],[-.33,.69]],[0,0,C-.012],X,Y,Z,.024);
 return {base:B}});

await patch('boss-lord-launcher',()=>{const B=builder(),L=builder(),n=mul(Z,-1),o=[0,0,-1.02];
 B.plate([[-.52,-.10],[-.30,-.22],[.60,-.22],[.88,-.02],[.88,.16],[.60,.16]],o,X,Y,n,{d:.04,rim:.03,bolts:.026});        // 바깥 방패 아래 판
 B.plate([[-.50,.02],[.34,.45],[-.02,.50],[-.34,.50],[-.52,.28]],o,X,Y,n,{d:.04,rim:.03,red:.34,bolts:.026});               // 위 판
 for(let i=0;i<4;i++){const x=-.36+i*.30;B.prism('rim',[[x,.48],[x+.17,.48],[x-.02,.60],[x-.24,.72],[x-.08,.56]],[0,0,-.97],X,Y,Z,.045,.01)}   // 등 칼날
 const lx=.752,u=mul(Z,1),c=[-.48,.89];                                                                                             // 발사면 둘레
 const hexq=[[-.34,-.26],[0,-.37],[.34,-.26],[.34,.26],[0,.37],[-.34,.26]];
 hexq.forEach((p,i)=>{const q=hexq[(i+1)%6],dir=unit([q[0]-p[0],q[1]-p[1],0]),nn=[-dir[1]*.022,dir[0]*.022];
  L.prism('rim',[[p[0]+nn[0],p[1]+nn[1]],[q[0]+nn[0],q[1]+nn[1]],[q[0]-nn[0],q[1]-nn[1]],[p[0]-nn[0],p[1]-nn[1]]],[lx-.026,c[1],c[0]],u,Y,X,.04,.006)});
 L.prism('red',[[-.14,-.008],[.14,-.008],[.14,.008],[-.14,.008]],[lx-.006,c[1]-.30,c[0]],u,Y,X,.014);
 return {base:B,launcher:L}});
