import {NodeIO} from '@gltf-transform/core';import {unweld,weld} from '@gltf-transform/functions';import fs from 'fs';
const [,,src,dst,opt]=process.argv;const O=JSON.parse(opt||'{}');
const io=new NodeIO();const doc=await io.read(src);
await doc.transform(unweld());
const prim=doc.getRoot().listMeshes()[0].listPrimitives()[0];
const names=prim.listSemantics();const A={};for(const s of names){const at=prim.getAttribute(s);A[s]={at,arr:at.getArray(),k:at.getElementSize()}}
let p=A.POSITION.arr;const n0=A.POSITION.at.getCount();const F0=n0/3;
// delete outer disc (any vertex beyond cutZ in x range), then plug hole with a fan
const keep=[];for(let f=0;f<F0;f++){let d=false;for(let j=0;j<3;j++){const i=f*3+j;if(p[i*3+2]>O.cutZ&&p[i*3]>O.cutX[0]&&p[i*3]<O.cutX[1])d=true}if(!d)keep.push(f)}
// boundary loop
const key=i=>Math.round(p[i*3]*1e4)+','+Math.round(p[i*3+1]*1e4)+','+Math.round(p[i*3+2]*1e4);
const E=new Map();for(const f of keep)for(let j=0;j<3;j++){const ia=f*3+j,ib=f*3+(j+1)%3;const a=key(ia),b=key(ib);const k=a<b?a+'|'+b:b+'|'+a;const e=E.get(k);if(e)e.c++;else E.set(k,{c:1,ia,ib})}
const BE=[];for(const e of E.values())if(e.c===1){const ia=e.ia;if(p[ia*3+2]>0.03&&p[ia*3]>O.cutX[0]-0.02&&p[ia*3]<O.cutX[1]+0.02)BE.push(e)}
let gx=0,gy=0,gz=0;for(const e of BE){gx+=p[e.ia*3];gy+=p[e.ia*3+1];gz+=p[e.ia*3+2]}gx/=BE.length;gy/=BE.length;gz/=BE.length;gz+=O.dome||0;
console.log('hole edges',BE.length,'center',gx.toFixed(3),gy.toFixed(3),gz.toFixed(3));
// pick uv texel near O.fillUV point
let best=-1,bd=1e9;for(let i=0;i<n0;i++){const d=Math.hypot(p[i*3]-O.fillUV[0],p[i*3+1]-O.fillUV[1],p[i*3+2]-O.fillUV[2]);if(d<bd){bd=d;best=i}}
const OLD={};for(const s of names)OLD[s]=A[s].arr;const na3=at=>at.getArray();const fillTris=[];for(const e of BE){fillTris.push([e.ib,e.ia])}
// hub copy: mirror mount hub onto plate
const hub=[];if(O.hub){const {cx,cy,r,zin,sc}=O.hub;for(let f=0;f<F0;f++){let ok=true;for(let j=0;j<3;j++){const i=f*3+j;if(!(p[i*3+2]<zin&&Math.hypot(p[i*3]-cx,p[i*3+1]-cy)<r))ok=false}if(ok)hub.push(f)}console.log('hub tris',hub.length)}
const add=fillTris.length+hub.length;const NK=keep.length;const NF=fillTris.length;
for(const s of names){const {at,arr,k}=A[s];const na=new arr.constructor((keep.length+add)*3*k);keep.forEach((f,q)=>{na.set(arr.subarray(f*3*k,(f+1)*3*k),q*3*k)});
 fillTris.forEach(([i1,i2],q)=>{const base=(keep.length+q)*3*k;
  if(s==='POSITION'){na.set([gx,gy,gz],base);na.set(arr.subarray(i1*3,i1*3+3),base+3);na.set(arr.subarray(i2*3,i2*3+3),base+6)}
  else if(s.startsWith('TEXCOORD')){const u=arr[best*k],v=arr[best*k+1];const P3=[[gx,gy],[p[i1*3],p[i1*3+1]],[p[i2*3],p[i2*3+1]]];for(let j=0;j<3;j++){na[base+j*k]=u+(P3[j][0]-gx)*0.02;na[base+j*k+1]=v+(P3[j][1]-gy)*0.02}}
  else if(s==='NORMAL'){for(let j=0;j<3;j++)na.set([0,0,1],base+j*3)}
  else{for(let j=0;j<3;j++)na.set(arr.subarray(i1*k,i1*k+k),base+j*k)}});
 at.setArray(na);A[s].arr=na}
if(O.hub){const {cx,cy,zin,sc}=O.hub;const nf=keep.length+fillTris.length;
 for(const s of names){const {at,arr,k}=A[s];hub.forEach((f,q)=>{const base=(nf+q)*3*k;const ord=[0,2,1];
  for(let j=0;j<3;j++){const i=f*3+ord[j];const src=OLD[s];
   if(s==='POSITION'){na3(at)[base+j*3]=gx+(p[i*3]-cx)*sc;na3(at)[base+j*3+1]=gy+(p[i*3+1]-cy)*sc;na3(at)[base+j*3+2]=gz+(zin-p[i*3+2])}
   else if(s==='NORMAL'){na3(at)[base+j*3]=src[i*3];na3(at)[base+j*3+1]=src[i*3+1];na3(at)[base+j*3+2]=-src[i*3+2]}
   else{for(let c=0;c<k;c++)na3(at)[base+j*k+c]=src[i*k+c]}}});at.setArray(na3(at))}}
for(let q=0;q<add;q++)keep.push(-1);
p=A.POSITION.arr;const n=keep.length*3;
if(false){const uv=A.TEXCOORD_0.arr;let best=-1,bd=1e9;for(let i=0;i<n;i++){const d=Math.hypot(p[i*3]-O.fillUV[0],p[i*3+1]-O.fillUV[1],p[i*3+2]-O.fillUV[2]);if(d<bd){bd=d;best=i}}
 const u0=uv[best*2],v0=uv[best*2+1];let c=0;for(let f=0;f<n/3;f++){const s3=SH[f*3]+SH[f*3+1]+SH[f*3+2];if(s3>0&&s3<3){for(let j=0;j<3;j++){uv[(f*3+j)*2]=u0;uv[(f*3+j)*2+1]=v0}c++}}A.TEXCOORD_0.at.setArray(uv);console.log('mixed tris recolored',c)}
// mount face: verts z < -0.14
let sx=0,sy=0,c=0,zmin=1e9,ymn=1e9,ymx=-1e9,xmn=1e9,xmx=-1e9;for(let i=0;i<n;i++){const z=p[i*3+2];if(z<O.faceZ){sx+=p[i*3];sy+=p[i*3+1];c++;zmin=Math.min(zmin,z);ymn=Math.min(ymn,p[i*3+1]);ymx=Math.max(ymx,p[i*3+1]);xmn=Math.min(xmn,p[i*3]);xmx=Math.max(xmx,p[i*3])}}
const cx=(xmn+xmx)/2,cy=(ymn+ymx)/2,rad=Math.max(xmx-xmn,ymx-ymn)/2;
console.log(JSON.stringify({removedTris:F0-keep.length,face:{cx,cy,zmin,rad,xr:[xmn,xmx],yr:[ymn,ymx]}}));
// recenter so mount face center = origin, then scale so radius = O.targetR
const s=O.targetR?O.targetR/rad:1;
for(let i=0;i<n;i++){p[i*3]=(p[i*3]-cx)*s;p[i*3+1]=(p[i*3+1]-cy)*s;p[i*3+2]=(p[i*3+2]-zmin)*s}
const nr=A.NORMAL.arr;
if(O.crease){const cos=Math.cos(O.crease*Math.PI/180);const F=n/3;const fN=new Float32Array(F*3),fa=new Float32Array(F);
 for(let f=0;f<F;f++){const a=f*9;const ux=p[a+3]-p[a],uy=p[a+4]-p[a+1],uz=p[a+5]-p[a+2],vx=p[a+6]-p[a],vy=p[a+7]-p[a+1],vz=p[a+8]-p[a+2];
  let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const ar=Math.hypot(x,y,z)||1e-9;fN[f*3]=x/ar;fN[f*3+1]=y/ar;fN[f*3+2]=z/ar;fa[f]=ar}
 const key=i=>Math.round(p[i*3]*2e4)+','+Math.round(p[i*3+1]*2e4)+','+Math.round(p[i*3+2]*2e4);const M=new Map();
 for(let i=0;i<n;i++){const k=key(i);(M.get(k)||M.set(k,[]).get(k)).push(i)}
 for(const L of M.values()){for(const i of L){const f=(i/3)|0;let ax=0,ay=0,az=0;for(const j of L){const g=(j/3)|0;const d=fN[f*3]*fN[g*3]+fN[f*3+1]*fN[g*3+1]+fN[f*3+2]*fN[g*3+2];if(d>=cos){const w=fa[g];ax+=fN[g*3]*w;ay+=fN[g*3+1]*w;az+=fN[g*3+2]*w}}const l=Math.hypot(ax,ay,az)||1;nr[i*3]=ax/l;nr[i*3+1]=ay/l;nr[i*3+2]=az/l}}}
for(let i=NK*3;i<(NK+NF)*3;i++){nr[i*3]=0;nr[i*3+1]=0;nr[i*3+2]=1}
A.POSITION.at.setArray(p);A.NORMAL.at.setArray(nr);
const m=doc.getRoot().listMaterials()[0];const tex=doc.getRoot().listTextures();const T=suf=>tex.find(t=>t.getName().endsWith(suf));
if(O.bc)T('_basecolor').setImage(fs.readFileSync(O.bc));if(O.rm)T('_rm').setImage(fs.readFileSync(O.rm));
if(O.em){const t=doc.createTexture('emissive').setImage(fs.readFileSync(O.em)).setMimeType('image/jpeg');m.setEmissiveTexture(t).setEmissiveFactor([1,1,1])}
await doc.transform(weld());
await io.write(dst,doc);console.log('ok tris',n/3,'scale',s);
