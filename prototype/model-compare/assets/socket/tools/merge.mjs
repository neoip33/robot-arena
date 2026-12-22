import {NodeIO} from '@gltf-transform/core';import {mergeDocuments,unpartition,prune,dedup} from '@gltf-transform/functions';import fs from 'fs';
const [,,base,add,par,out]=process.argv;const io=new NodeIO();const A=await io.read(base);const B=await io.read(add);
const map=mergeDocuments(A,B);const P=Object.fromEntries(JSON.parse(fs.readFileSync(par)));
const R=A.getRoot();const scenes=R.listScenes();const main=scenes[0];
for(const sc of scenes.slice(1)){const top=sc.listChildren();const list=top.length===1&&!top[0].getName()?top[0].listChildren():top;for(const n of list){const pn=P[n.getName()]&&R.listNodes().find(x=>x.getName()===P[n.getName()]&&!x.getName().startsWith('armor'));if(pn)pn.addChild(n);else main.addChild(n)}for(const t of top)if(!t.getName())t.dispose();sc.dispose()}
await A.transform(unpartition(),dedup(),prune());await io.write(out,A);
console.log(R.listNodes().length,'nodes');
