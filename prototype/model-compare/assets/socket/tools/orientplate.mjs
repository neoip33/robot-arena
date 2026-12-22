// node orientplate.mjs in.glb out.glb basecolor.jpg  → 바깥면 = +x, 위 = +y, 중심 원점, 높이 1
import {NodeIO} from '@gltf-transform/core';import {unweld,weld} from '@gltf-transform/functions';import fs from 'fs';import {execSync} from 'child_process';
const [,,src,dst,bcf]=process.argv;const io=new NodeIO();const doc=await io.read(src);await doc.transform(unweld());
const pr=doc.getRoot().listMeshes()[0].listPrimitives()[0];const PA=pr.getAttribute('POSITION'),NA=pr.getAttribute('NORMAL'),UA=pr.getAttribute('TEXCOORD_0');const p=PA.getArray(),nr=NA.getArray(),uv=UA.getArray();const n=p.length/3;
// 칠(올리브) 판정용 작은 그림
const raw=execSync(`python3 -c "import numpy as np;from PIL import Image;a=np.asarray(Image.open('${bcf}').resize((256,256)).convert('HSV'));import sys;sys.stdout.buffer.write(a.tobytes())"`,{maxBuffer:1e8});
const isPaint=(u,v)=>{const x=Math.min(255,Math.max(0,Math.floor(u*256))),y=Math.min(255,Math.max(0,Math.floor(v*256)));const i=(y*256+x)*3;const h=raw[i]/255*360,s=raw[i+1]/255;return h>50&&h<150&&s>0.12};
let N=[0,0,0];for(let f=0;f<n/3;f++){const b=f*9;const ux=p[b+3]-p[b],uy=p[b+4]-p[b+1],uz=p[b+5]-p[b+2],vx=p[b+6]-p[b],vy=p[b+7]-p[b+1],vz=p[b+8]-p[b+2];const cx=uy*vz-uz*vy,cy=uz*vx-ux*vz,cz=ux*vy-uy*vx;
 const cu=(uv[f*6]+uv[f*6+2]+uv[f*6+4])/3,cv=(uv[f*6+1]+uv[f*6+3]+uv[f*6+5])/3;if(isPaint(cu,cv)){N[0]+=cx;N[1]+=cy;N[2]+=cz}}
let l=Math.hypot(...N);const nx=N.map(v=>v/l);
const Y=[0,1,0];const d=nx[1];let u=[Y[0]-d*nx[0],Y[1]-d*nx[1],Y[2]-d*nx[2]];l=Math.hypot(...u);u=u.map(v=>v/l);
const z=[nx[1]*u[2]-nx[2]*u[1],nx[2]*u[0]-nx[0]*u[2],nx[0]*u[1]-nx[1]*u[0]];
const rot=(a,b,c)=>[a*nx[0]+b*nx[1]+c*nx[2],a*u[0]+b*u[1]+c*u[2],a*z[0]+b*z[1]+c*z[2]];
for(let i=0;i<n;i++){const r=rot(p[i*3],p[i*3+1],p[i*3+2]);p.set(r,i*3);const q=rot(nr[i*3],nr[i*3+1],nr[i*3+2]);nr.set(q,i*3)}
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p[i*3+k]);mx[k]=Math.max(mx[k],p[i*3+k])}
const c=[0,1,2].map(k=>(mn[k]+mx[k])/2),S=1/(mx[1]-mn[1]);for(let i=0;i<n;i++)for(let k=0;k<3;k++)p[i*3+k]=(p[i*3+k]-c[k])*S;
PA.setArray(p);NA.setArray(nr);await doc.transform(weld());await io.write(dst,doc);
console.log(JSON.stringify({outward:nx.map(v=>+v.toFixed(2)),size:[0,1,2].map(k=>+((mx[k]-mn[k])*S).toFixed(3))}));
