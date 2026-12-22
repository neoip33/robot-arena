const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('[err]',e.message));p.on('console',m=>console.log('[c]',m.text()));
await p.route('**/*',r=>{const u=r.request().url();const m=u.match(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/);if(m)return r.fulfill({path:'/tmp/three/node_modules/three/'+m[1],contentType:'text/javascript'});if(u.startsWith('http://local/'))return r.fulfill({path:'/tmp/ph/build.html',contentType:'text/html'});r.continue()});
await p.goto('http://local/build.html');await p.waitForFunction('window.__ready',null,{timeout:60000});
const map={biped:'legs-biped',tracked:'legs-tracked',headLens:'head-lens',headArmored:'head-armored',minigun:'weapon-minigun'};
for(const [k,n] of Object.entries(map)){const s=await p.evaluate(k=>window.exportGLB(k),k);fs.writeFileSync('/tmp/ph/out/'+n+'.glb',Buffer.from(s,'base64'));console.log(n,fs.statSync('/tmp/ph/out/'+n+'.glb').size)}
await b.close()})();
