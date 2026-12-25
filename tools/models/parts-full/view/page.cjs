// node page.cjs 주소경로 결과 폭 높이
const {chromium}=require('playwright');(async()=>{const [,,u,o,w,h]=process.argv,b=await chromium.launch(),p=await b.newPage({viewport:{width:+w,height:+h}});await p.goto('http://localhost:8799/prototype/_v/'+u);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);await p.screenshot({path:o,type:'jpeg',quality:90});await b.close()})()
