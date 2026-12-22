// 기준 손질: node std.mjs in.glb out.glb '{json}'
// opt: rotY(도), mode:'legs'|'head'|'weapon', ringD(목표 링 지름), ringBand(링 판별 두께, 원본 단위), below:{k} (링 아래 배율), crease, bc, rm, em
import {NodeIO} from '@gltf-transform/core';import {unweld,weld} from '@gltf-transform/functions';import fs from 'fs';
const [,,src,dst,opt]=process.argv;const O=JSON.parse(opt||'{}');const io=new NodeIO();const doc=await io.read(src);await doc.transform(unweld());
const prim=doc.getRoot().listMeshes()[0].listPrimitives()[0];const PA=prim.getAttribute('POSITION'),NA=prim.getAttribute('NORMAL');const p=PA.getArray(),nr=NA.getArray();const n=p.length/3;
const a=(O.rotY||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
for(let i=0;i<n;i++){const x=p[i*3],z=p[i*3+2];p[i*3]=c*x+s*z;p[i*3+2]=-s*x+c*z;const nx=nr[i*3],nz=nr[i*3+2];nr[i*3]=c*nx+s*nz;nr[i*3+2]=-s*nx+c*nz}
if(O.rotZ){const b=O.rotZ*Math.PI/180,cb=Math.cos(b),sb=Math.sin(b);for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1];p[i*3]=cb*x-sb*y;p[i*3+1]=sb*x+cb*y;const nx=nr[i*3],ny=nr[i*3+1];nr[i*3]=cb*nx-sb*ny;nr[i*3+1]=sb*nx+cb*ny}}
let ymin=1e9,ymax=-1e9;for(let i=0;i<n;i++){ymin=Math.min(ymin,p[i*3+1]);ymax=Math.max(ymax,p[i*3+1])}
const band=O.ringBand||0.04;const sel=O.mode==='legs'?(y=>y>ymax-band):(y=>y<ymin+band);
let xa=1e9,xb=-1e9,za=1e9,zb=-1e9;for(let i=0;i<n;i++)if(sel(p[i*3+1])){xa=Math.min(xa,p[i*3]);xb=Math.max(xb,p[i*3]);za=Math.min(za,p[i*3+2]);zb=Math.max(zb,p[i*3+2])}
let cx=(xa+xb)/2,cz=(za+zb)/2,D=Math.max(xb-xa,zb-za);let S=O.ringD/D;let oy=O.mode==='legs'?ymax:ymin;if(O.origin){[cx,oy,cz]=O.origin;S=O.scale}
for(let i=0;i<n;i++){p[i*3]=(p[i*3]-cx)*S;p[i*3+1]=(p[i*3+1]-oy)*S;p[i*3+2]=(p[i*3+2]-cz)*S}
if(O.shift)for(let i=0;i<n;i++){p[i*3]-=O.shift[0];p[i*3+2]-=O.shift[1]}
// 링 아래(하체)만 키우기: y<y0 영역을 k배(부드럽게 이어서)
if(O.below){const {k,y0,y1}=O.below;for(let i=0;i<n;i++){const y=p[i*3+1];if(y<y0){let t=Math.min(1,(y0-y)/(y0-y1));t=t*t*(3-2*t);const kk=1+(k-1)*t;p[i*3]*=kk;p[i*3+2]*=kk;p[i*3+1]=y0+(y-y0)*kk}}}
if(O.widen){const {z0,k}=O.widen;for(let i=0;i<n;i++){const z=p[i*3+2],az=Math.abs(z);if(az>z0)p[i*3+2]=Math.sign(z)*(z0+(az-z0)*k)}}
if(O.crease){const cos=Math.cos(O.crease*Math.PI/180);const F=n/3;const fN=new Float32Array(F*3),fa=new Float32Array(F);
 for(let f=0;f<F;f++){const b=f*9;const ux=p[b+3]-p[b],uy=p[b+4]-p[b+1],uz=p[b+5]-p[b+2],vx=p[b+6]-p[b],vy=p[b+7]-p[b+1],vz=p[b+8]-p[b+2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const ar=Math.hypot(x,y,z)||1e-9;fN[f*3]=x/ar;fN[f*3+1]=y/ar;fN[f*3+2]=z/ar;fa[f]=ar}
 const key=i=>Math.round(p[i*3]*2e4)+','+Math.round(p[i*3+1]*2e4)+','+Math.round(p[i*3+2]*2e4);const M=new Map();for(let i=0;i<n;i++){const k=key(i);(M.get(k)||M.set(k,[]).get(k)).push(i)}
 for(const L of M.values())for(const i of L){const f=(i/3)|0;let ax=0,ay=0,az=0;for(const j of L){const g=(j/3)|0;if(fN[f*3]*fN[g*3]+fN[f*3+1]*fN[g*3+1]+fN[f*3+2]*fN[g*3+2]>=cos){const w=fa[g];ax+=fN[g*3]*w;ay+=fN[g*3+1]*w;az+=fN[g*3+2]*w}}const l=Math.hypot(ax,ay,az)||1;nr[i*3]=ax/l;nr[i*3+1]=ay/l;nr[i*3+2]=az/l}}
PA.setArray(p);NA.setArray(nr);
const m=doc.getRoot().listMaterials()[0];const tex=doc.getRoot().listTextures();const T=suf=>tex.find(t=>t.getName().endsWith(suf));
if(O.bc)T('_basecolor').setImage(fs.readFileSync(O.bc));if(O.rm)T('_rm').setImage(fs.readFileSync(O.rm));
if(O.em){const t=doc.createTexture('emissive').setImage(fs.readFileSync(O.em)).setMimeType('image/jpeg');m.setEmissiveTexture(t).setEmissiveFactor([1,1,1])}
await doc.transform(weld());await io.write(dst,doc);
let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p[i*3+k]);mx[k]=Math.max(mx[k],p[i*3+k])}
console.log(JSON.stringify({ringRaw:{cx,cz,D},scale:S,min:mn.map(v=>+v.toFixed(3)),max:mx.map(v=>+v.toFixed(3))}));
