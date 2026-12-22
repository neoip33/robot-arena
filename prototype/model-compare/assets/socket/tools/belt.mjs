// 캐터필러: 궤도 띠를 차체에서 갈라 노드로. track_L_0(앞) _1(가운데) _2(뒤), R 같음
import {NodeIO} from '@gltf-transform/core';
import {prune} from '@gltf-transform/functions';
const [src,dst,TH='0.088']=process.argv.slice(2);const io=new NodeIO();const doc=await io.read(src);
const root=doc.getRoot();const node=root.listNodes().find(n=>/^tripo_node/.test(n.getName()));const mesh=node.getMesh(),prim=mesh.listPrimitives()[0];
const P=prim.getAttribute('POSITION'),n=P.getCount(),M=node.getWorldMatrix();const X=[],v=[];for(let i=0;i<n;i++){P.getElement(i,v);X.push([0,1,2].map(k=>M[k]*v[0]+M[4+k]*v[1]+M[8+k]*v[2]+M[12+k]))}
const Z=.39,TOP=-.27;
const pts=X.filter(p=>Math.abs(p[2])>.5&&p[1]<TOP).map(p=>[p[0],p[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const half=q=>{const h=[];for(const p of q){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p)}return h};
const lo=half(pts),up=half([...pts].reverse());const H=[...lo.slice(0,-1),...up.slice(0,-1)];
const W=[[-.61,-.534,.117],[-.345,-.534,.117],[-.1,-.534,.117],[.15,-.534,.117],[.415,-.534,.117],[.667,-.534,.117],[.93,-.335,.1],[-.86,-.36,.1]];const inW=(x,y)=>W.some(w=>Math.hypot(x-w[0],y-w[1])<w[2]);
const dist=(x,y)=>{let d=9;for(let i=0;i<H.length;i++){const a=H[i],b=H[(i+1)%H.length];if((a[1]+b[1])/2>-.31)continue;const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));d=Math.min(d,Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy))}return d};
console.log('hull',H.length,'x',H.map(p=>p[0]).reduce((a,b)=>Math.min(a,b)).toFixed(2),Math.max(...H.map(p=>p[0])).toFixed(2));
const I=prim.getIndices().getArray();const B={hull:[]};
for(let i=0;i<I.length;i+=3){const a=X[I[i]],b=X[I[i+1]],c=X[I[i+2]],x=(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,z=(a[2]+b[2]+c[2])/3;let k='hull';
 if(Math.abs(z)>Z&&y<TOP&&!inW(x,y)&&dist(x,y)<+TH)k='track_'+(z>0?'L':'R')+'_'+(x>.45?0:x>-.45?1:2);(B[k]=B[k]||[]).push(I[i],I[i+1],I[i+2])}
{const key=q=>X[q].map(v=>Math.round(v*2e3)).join();const id=new Map(),par=[];const f=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a};const g=q=>{const k=key(q);if(!id.has(k)){id.set(k,par.length);par.push(par.length)}return id.get(k)};
 const h=B.hull;for(let i=0;i<h.length;i+=3){const a=f(g(h[i])),b=f(g(h[i+1])),c=f(g(h[i+2]));par[b]=a;par[f(c)]=a}const cnt={};for(let i=0;i<h.length;i+=3){const r=f(g(h[i]));cnt[r]=(cnt[r]||0)+1}
 const keep=[];let mv=0;for(let i=0;i<h.length;i+=3){const r=f(g(h[i])),q=X[h[i]];if(cnt[r]<260&&Math.abs(q[2])>.38&&q[1]<-.3&&dist(q[0],q[1])<.19){mv++;const k='track_'+(q[2]>0?'L':'R')+'_'+(q[0]>.45?0:q[0]>-.45?1:2);B[k].push(h[i],h[i+1],h[i+2])}else keep.push(h[i],h[i+1],h[i+2])}B.hull=keep;console.log('조각 옮김',mv)}
const buf=root.listBuffers()[0];const mk=(idx)=>{const map=new Map(),out=new Uint32Array(idx.length);idx.forEach((q,i)=>{if(!map.has(q))map.set(q,map.size);out[i]=map.get(q)});const p=doc.createPrimitive().setMaterial(prim.getMaterial());
 for(const s of prim.listSemantics()){const a=prim.getAttribute(s),sz=a.getElementSize(),src=a.getArray(),arr=new src.constructor(map.size*sz);for(const [q,j] of map)for(let e=0;e<sz;e++)arr[j*sz+e]=src[q*sz+e];p.setAttribute(s,doc.createAccessor().setType(a.getType()).setNormalized(a.getNormalized()).setArray(arr).setBuffer(buf))}
 p.setIndices(doc.createAccessor().setType('SCALAR').setArray(map.size<65536?new Uint16Array(out):out).setBuffer(buf));return doc.createMesh().addPrimitive(p)};
for(const k in B){console.log(k,B[k].length/3);const m=mk(B[k]);if(k==='hull'){node.setMesh(m)}else{const q=doc.createNode(k).setMesh(m).setTranslation(node.getTranslation()).setRotation(node.getRotation()).setScale(node.getScale());const par=node.getParentNode();par?par.addChild(q):root.listScenes()[0].addChild(q)}}
await doc.transform(prune());await io.write(dst,doc);
