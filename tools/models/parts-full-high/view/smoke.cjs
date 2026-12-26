// 시험장을 실제로 돌려 방열판 김이 보이는 장면을 찍음
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('!!',e.message.slice(0,300)));
await p.goto('http://localhost:8811/prototype/assembly-3d.html?slice=3&lab=1&flow=0&coach=0&notitle=1&map=station&me=32&foe=4');await p.waitForFunction(()=>window.LAB&&LAB.ready&&RA.B3&&RA.B3.R&&RA.B3.R.B&&LAB.stepN>0,null,{timeout:100000});
await p.evaluate(()=>{window.PN=0;const f=FEEL3.puff;FEEL3.puff=(...a)=>{if(a[4]&&a[4].er0===.16&&a[4].er1===.5)PN++;return f(...a)}});
for(let i=0;i<5;i++){await p.waitForTimeout(5000);await p.screenshot({path:`/tmp/lab/s${i}.jpg`,type:'jpeg',quality:88});console.log(i,await p.evaluate(()=>[PN,+RA.B3.t.toFixed(1),RA.B3.R.A.vents,RA.B3.R.B.vents]))}
await b.close()})()
