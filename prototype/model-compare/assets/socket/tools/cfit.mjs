import {NodeIO} from '@gltf-transform/core';const doc=await new NodeIO().read(process.argv[2]);
const p=doc.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('POSITION').getArray();const n=p.length/3;const y0=+process.argv[3],y1=+process.argv[4];
const cx0=+(process.argv[5]||0),R=+(process.argv[6]||9);
const S=[];for(let i=0;i<n;i++){const y=p[i*3+1];if(y>y0&&y<y1&&Math.hypot(p[i*3]-cx0,p[i*3+2])<R)S.push([p[i*3],p[i*3+2]])}
// Kasa fit
let A=[[0,0,0],[0,0,0],[0,0,0]],b=[0,0,0];for(const [x,z] of S){const r=[x,z,1],t=-(x*x+z*z);for(let i=0;i<3;i++){b[i]+=r[i]*t;for(let j=0;j<3;j++)A[i][j]+=r[i]*r[j]}}
const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
const D=det(A);const sol=[0,1,2].map(k=>det(A.map((row,i)=>row.map((v,j)=>j===k?b[i]:v)))/D);const cx=-sol[0]/2,cz=-sol[1]/2,r=Math.sqrt(cx*cx+cz*cz-sol[2]);
const rs=S.map(([x,z])=>Math.hypot(x-cx,z-cz)).sort((a,b)=>a-b);
console.log(S.length,'center',cx.toFixed(3),cz.toFixed(3),'r',r.toFixed(3),'r10/90',rs[Math.floor(rs.length*.1)].toFixed(3),rs[Math.floor(rs.length*.9)].toFixed(3));
