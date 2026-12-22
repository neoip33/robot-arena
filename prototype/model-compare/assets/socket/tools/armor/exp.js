const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('[err]',e.message));
await p.route('**/*',r=>{const u=r.request().url();const m=u.match(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/);if(m)return r.fulfill({path:'/tmp/three/node_modules/three/'+m[1],contentType:'text/javascript'});if(u.startsWith('http://local/'))return r.fulfill({path:'/tmp/pl/build.html',contentType:'text/html'});r.continue()});
await p.goto('http://local/build.html');await p.waitForFunction('window.__ready',null,{timeout:60000});
fs.writeFileSync('/tmp/pl/addon.glb',Buffer.from(await p.evaluate(()=>window.exportGLB()),'base64'));fs.writeFileSync('/tmp/pl/parents.json',JSON.stringify(await p.evaluate(()=>window.parents())));await b.close()})();
