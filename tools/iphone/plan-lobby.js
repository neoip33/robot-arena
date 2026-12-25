module.exports=async({A,L,sl,cap,find,tap,wait,ev,mem})=>{await wait(`()=>!!document.getElementById('gStart')`,60000,'제목');await sl(2500);await tap('#gStart');await sl(1500);if(await find('건너뛰기'))await tap('건너뛰기');
await wait(`()=>{const f=document.querySelector('#flow.on iframe');return f&&f.contentWindow.__lobby&&f.contentWindow.__lobby.full}`,90000,'로비');await sl(1000);await cap('로비');await mem('로비');
await tap('기체 조립');await wait(`()=>!document.querySelector('#flow.on')&&window.__garageReady&&!document.getElementById('s3load')?.classList.contains('on')`,90000,'격납고');await sl(2500);await cap('격납고');await mem('격납고');
for(let i=0;i<10;i++){const b=await find('#gGuide button');if(!b)break;await tap('#gGuide button')}
await tap('#gGo');await sl(1500);if(await find('#gOver button'))await tap('#gOver button');await sl(4000);await cap('출격누름');await mem('출격누름');
for(let i=0;i<3;i++){for(const q of['서울','작전 시작|출격'])if(await find(q)){await tap(q,0,500);await sl(1200)}if(await ev(`()=>!!(window.RA&&RA.B3&&RA.B3.S)`))break}
await cap('출격뒤');await wait(`()=>window.RA&&RA.B3&&RA.B3.S`,120000,'전투');await sl(3000);await cap('전투');await mem('전투');await sl(12000);await cap('전투2');await mem('전투2')};
