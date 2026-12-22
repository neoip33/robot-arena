import {NodeIO} from '@gltf-transform/core';import {unweld,weld} from '@gltf-transform/functions';import fs from 'fs';
const [,,src,dst,opt]=process.argv;const O=JSON.parse(opt||'{}');
const io=new NodeIO();const doc=await io.read(src);
await doc.transform(unweld());
const prim=doc.getRoot().listMeshes()[0].listPrimitives()[0];
const P=prim.getAttribute('POSITION'),N=prim.getAttribute('NORMAL');const n=P.getCount();const p=P.getArray(),nr=N.getArray();
// neck lowering
if(O.neck){const {cx,cz,y0,r,k}=O.neck;for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2];if(y>y0&&Math.hypot(x-cx,z-cz)<r)p[i*3+1]=y0+(y-y0)*k}}
// creased normals
if(O.crease){const cos=Math.cos(O.crease*Math.PI/180);const fn=new Float32Array(n);const F=n/3;const fN=new Float32Array(F*3);
 for(let f=0;f<F;f++){const a=f*9;const ux=p[a+3]-p[a],uy=p[a+4]-p[a+1],uz=p[a+5]-p[a+2],vx=p[a+6]-p[a],vy=p[a+7]-p[a+1],vz=p[a+8]-p[a+2];
  let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const area=Math.hypot(x,y,z)||1e-9;fN[f*3]=x/area;fN[f*3+1]=y/area;fN[f*3+2]=z/area;fn[f]=area}
 const key=i=>Math.round(p[i*3]*2e4)+','+Math.round(p[i*3+1]*2e4)+','+Math.round(p[i*3+2]*2e4);const M=new Map();
 for(let i=0;i<n;i++){const k=key(i);(M.get(k)||M.set(k,[]).get(k)).push(i)}
 for(const L of M.values()){for(const i of L){const f=(i/3)|0;let sx=0,sy=0,sz=0;for(const j of L){const g=(j/3)|0;const d=fN[f*3]*fN[g*3]+fN[f*3+1]*fN[g*3+1]+fN[f*3+2]*fN[g*3+2];if(d>=cos){const w=fn[g];sx+=fN[g*3]*w;sy+=fN[g*3+1]*w;sz+=fN[g*3+2]*w}}const l=Math.hypot(sx,sy,sz)||1;nr[i*3]=sx/l;nr[i*3+1]=sy/l;nr[i*3+2]=sz/l}}}
P.setArray(p);N.setArray(nr);
const m=doc.getRoot().listMaterials()[0];const tex=doc.getRoot().listTextures();const T=nm=>tex.find(t=>t.getName()===nm);
if(O.bc)T('model_basecolor').setImage(fs.readFileSync(O.bc));if(O.rm)T('model_rm').setImage(fs.readFileSync(O.rm));
if(O.em){const t=doc.createTexture('emissive').setImage(fs.readFileSync(O.em)).setMimeType('image/jpeg');m.setEmissiveTexture(t).setEmissiveFactor([1,1,1]);m.getEmissiveTextureInfo().setTexCoord(0)}
if(O.ns!==undefined)m.getNormalTextureInfo&&m.setNormalScale(O.ns);
await doc.transform(weld());
await io.write(dst,doc);console.log('ok',n);
