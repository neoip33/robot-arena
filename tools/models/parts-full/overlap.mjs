// 겹침 검사: node overlap.mjs 목록.json 모델폴더 [팔자세.json]  → 끼웠을 때 서로 파고드는 몫(작은 쪽 겉면 칸 가운데 상대 겉면과 같은 칸에 든 몫, 칸 .05 = 12cm, 결합 자리 둘레는 뺌)
import fs from 'fs';import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {MeshoptDecoder as D} from 'meshoptimizer';await D.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':D}),[,,L,DIR,POSE,OUT]=process.argv,P=JSON.parse(fs.readFileSync(L)).parts,V=.05;
const pose=POSE&&fs.existsSync(POSE)?JSON.parse(fs.readFileSync(POSE)):null;   // 인간형 팔에 든 무기의 자리(행렬 둘, 바디 기준)
const LEG={이족:1.25,'4족':1.15,캐터필러:1.15},HEAD=.35;
async function pts(f){const d=await io.read(DIR+'/'+f),o=[];for(const n of d.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;const M=n.getWorldMatrix();for(const p of me.listPrimitives()){const A=p.getAttribute('POSITION'),ix=p.getIndices().getArray(),W=[];const e=[];for(let i=0;i<A.getCount();i++){A.getElement(i,e);const x=M[0]*e[0]+M[4]*e[1]+M[8]*e[2]+M[12],y=M[1]*e[0]+M[5]*e[1]+M[9]*e[2]+M[13],z=M[2]*e[0]+M[6]*e[1]+M[10]*e[2]+M[14];W.push([-z,y,x])}
 for(let i=0;i<ix.length;i+=3){const a=W[ix[i]],b=W[ix[i+1]],c=W[ix[i+2]],l=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])),k=Math.max(1,Math.ceil(l/(V*.8)));for(let u=0;u<=k;u++)for(let v=0;v<=k-u;v++){const s=u/k,t=v/k,r=1-s-t;o.push(a[0]*r+b[0]*s+c[0]*t,a[1]*r+b[1]*s+c[1]*t,a[2]*r+b[2]*s+c[2]*t)}}}}return new Float32Array(o)}
const key=(x,y,z)=>(Math.round(x/V)+200)*160000+(Math.round(y/V)+200)*400+Math.round(z/V)+200;
const set=(a,f)=>{const s=new Map();for(let i=0;i<a.length;i+=3){const q=f(a[i],a[i+1],a[i+2]);const k=key(...q);if(!s.has(k))s.set(k,q)}return s};
const hit=(A,B,J)=>{const[a,b]=A.size<B.size?[A,B]:[B,A];let n=0;const c=[0,0,0];for(const[k,q]of a)if(b.has(k)&&!J.some(j=>Math.hypot(q[0]-j[0],q[1]-j[1],q[2]-j[2])<j[3])){n++;for(let i=0;i<3;i++)c[i]+=q[i]}return{r:n/a.size,n,c:c.map(x=>+(x/Math.max(1,n)).toFixed(2))}};
const ex=P.filter(p=>fs.existsSync(DIR+'/'+p.file)),R={};for(const p of ex)R[p.id]=await pts(p.toon);
const of=k=>ex.filter(p=>p.part===k),out=[],LE=of('legs').map(p=>[p,set(R[p.id],(x,y,z)=>{const k=LEG[p.type];return[x*k,y*k,z*k]})]);
for(const b of of('body')){const B=set(R[b.id],(x,y,z)=>[x,y,z]),nk=b.sockets.neck_socket.p,tur=b.bodyType==='turret';
 for(const[l,S]of LE)out.push(['하체-바디',l,b,hit(S,B,[[0,0,0,.50]])]);
 for(const h of of('head')){const S=set(R[h.id],(x,y,z)=>[x*HEAD+nk[0],y*HEAD+nk[1]+(tur?0:0),z*HEAD+nk[2]]);out.push(['바디-관제',b,h,hit(S,B,[[...nk,.16]])])}
 for(const w of of('weapon')){const two=/양손/.test(w.shape||'');if(two)continue;const own=/근접/.test(w.type),slots=Object.keys(b.sockets).filter(k=>/arm|roof|aux/.test(k)&&!(own&&!/arm/.test(k))&&!(w.type==='방패'&&!/arm/.test(k)));
  if(own&&tur)continue;
  for(const sl of slots){if(/_L$/.test(sl))continue;const s=b.sockets[sl].p,ho=b.bodyType==='humanoid'&&!own&&pose,M=ho&&pose[w.type==='방패'?'shield':'gun'];
   const S=set(R[w.id],ho?(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]]:(x,y,z)=>[x+s[0],y+s[1],z+s[2]]),J=ho?[]:[[...s,.26]];
   out.push([ho?'바디-무기(팔)':'바디-무기('+sl.slice(0,-2)+')',b,w,hit(S,B,J)]);if(sl==='arm_R')for(const[l,Q]of LE)out.push(['하체-무기',l,w,hit(S,Q,[]),b.bodyType])}}}
const std=/^full-/,G={};for(const[k,a,b,h]of out){const g=G[k]||(G[k]={all:[],std:0,bad:[]});g.all.push(h.r);if(std.test(a.id)&&std.test(b.id))g.std=Math.max(g.std,h.r)}
for(const o of out){const g=G[o[0]],lim=Math.max(.06,g.std*1.15);if(o[3].r>lim)g.bad.push(o)}
const T=[];for(const k in G){const g=G[k];g.bad.sort((a,b)=>b[3].r-a[3].r);T.push({쌍:k,조합수:g.all.length,평균:+(g.all.reduce((a,b)=>a+b,0)/g.all.length*100).toFixed(1),최대:+(Math.max(...g.all)*100).toFixed(1),체험판최대:+(g.std*100).toFixed(1),넘음:g.bad.length});console.log(JSON.stringify(T.at(-1)));const s=new Map();for(const o of g.bad){const n=o[1].name+' + '+o[2].name;if(!s.has(n))s.set(n,o)}[...s].slice(0,14).forEach(([n,o])=>console.log('   ',n,(o[3].r*100).toFixed(0)+'%',o[3].n+'칸',o[3].c.join(','),o[4]||''))}
if(OUT)fs.writeFileSync(OUT,JSON.stringify({기준:'칸 0.05(12cm), 결합 자리 둘레 제외, 한도 = 체험판 조합 최대의 1.15배와 6% 가운데 큰 값',표:T,넘은조합:Object.entries(G).flatMap(([k,g])=>g.bad.map(o=>({쌍:k,a:o[1].name,b:o[2].name,겹침:+(o[3].r*100).toFixed(1),자리:o[3].c})))},null,1));
