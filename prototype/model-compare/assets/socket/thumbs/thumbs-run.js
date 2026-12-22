const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const root='/tmp/cmp',outd=process.argv[2];const jobs=JSON.parse(fs.readFileSync(process.argv[3]));
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:600,height:600}});p.on('pageerror',e=>console.log('[err]',e.message));
await p.route('**/*',r=>{const u=r.request().url();let m=u.match(/cdn\.jsdelivr\.net\/npm\/three@[^/]+\/(.*)$/);if(m)return r.fulfill({path:'/tmp/three/node_modules/three/'+m[1],contentType:'text/javascript'});
 m=u.match(/^http:\/\/local\/(.*)$/);if(m){const f=path.join(root,decodeURIComponent(m[1].split('?')[0]));return fs.existsSync(f)?r.fulfill({path:f,contentType:f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'}):r.fulfill({status:404,body:''})}r.continue()});
await p.goto('http://local/thumb.html');await p.waitForFunction('window.__ready',null,{timeout:60000});
for(const j of jobs){const d=await p.evaluate(([f,o])=>window.shot(f,o),[j.file,j.opt||{}]);fs.writeFileSync(path.join(outd,j.out),Buffer.from(d.split(',')[1],'base64'));console.log(j.out)}
await b.close()})();
