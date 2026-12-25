// 게임 저장소를 그대로 띄우되, 새 부품을 목록(std.json)과 모델 폴더에 덧씌움. node serve.cjs 저장소 새부품폴더 [포트]
const http=require('http'),fs=require('fs'),path=require('path');const [,,REPO,OUT,PORT=8799]=process.argv,HERE=__dirname;
const T={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(REPO,u);
 if(u.startsWith('/prototype/_v/'))f=path.join(HERE,u.slice(14));
 if(u.endsWith('/models/std/std.json')){const d=JSON.parse(fs.readFileSync(f)),x=path.join(OUT,'parts-std.json');if(fs.existsSync(x))d.parts.push(...JSON.parse(fs.readFileSync(x)).parts);s.writeHead(200,{'content-type':T['.json']});return s.end(JSON.stringify(d))}
 if(u.startsWith('/_v_/'))f=path.join(HERE,'shots',path.basename(u));if(u.startsWith('/raw/'))f=path.join(HERE,'../raw',path.basename(u));if(u.startsWith('/out/'))f=path.join(OUT,path.basename(u));
 if(u.includes('/models/std/')&&!fs.existsSync(f))f=path.join(OUT,path.basename(u));
 if(!f.startsWith(REPO)&&!f.startsWith(path.join(HERE,'..'))&&!f.startsWith(OUT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
 s.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)}).listen(+PORT,()=>console.log('ok',PORT));
