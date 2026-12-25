// node shot.cjs 작업.json : [{items,opt,out}] 을 차례로 찍음
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const J=JSON.parse(fs.readFileSync(process.argv[2])),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('console',m=>m.type()==='error'&&console.log('!',m.text().slice(0,300)));p.on('pageerror',e=>console.log('!!',e.message));
await p.goto('http://localhost:'+(process.env.PORT||8799)+'/prototype/_v/view.html');await p.waitForFunction('window.ready',null,{timeout:60000});
for(const j of J){try{const r=await p.evaluate(([i,o])=>shot(i,o),[j.items,j.opt||{}]);fs.writeFileSync(j.out,Buffer.from(r.url.split(',')[1],'base64'));fs.writeFileSync(j.out+'.json',JSON.stringify({info:r.info,ppu:r.ppu,px:r.px}));console.log(j.out,JSON.stringify(r.info.map(z=>z.max.map((v,k)=>+(v-z.min[k]).toFixed(2)))))}catch(e){console.log('실패',j.out,e.message.slice(0,400))}}
await b.close()})();
