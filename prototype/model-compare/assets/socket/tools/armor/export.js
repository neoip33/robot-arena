const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('[err]',e.message));p.on('console',m=>console.log('[c]',m.text()));
await p.route('**/*',r=>{const u=r.request().url();const m=u.match(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/);if(m)return r.fulfill({path:'/tmp/three/node_modules/three/'+m[1],contentType:'text/javascript'});const l=u.match(/^http:\/\/local\/(.*)$/);if(l)return r.fulfill({path:'/tmp/pl/'+l[1],contentType:l[1].endsWith('.js')?'text/javascript':'text/html'});r.continue()});
await p.goto('http://local/build2.html');await p.waitForFunction('window.__ready',null,{timeout:60000});
for(const k of await p.evaluate(()=>window.sets())){fs.writeFileSync(`/tmp/pl/add-${k}.glb`,Buffer.from(await p.evaluate(k=>window.exportGLB(k),k),'base64'));fs.writeFileSync(`/tmp/pl/par-${k}.json`,JSON.stringify(await p.evaluate(k=>window.par(k),k)));console.log(k,fs.statSync(`/tmp/pl/add-${k}.glb`).size)}
await b.close()})();
