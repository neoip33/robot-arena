// node line.cjs 결과.jpg 모드 az el "하체,바디,관제,무기,무기;..." [w h]
const fs=require('fs'),{execFileSync}=require('child_process');const [,,o,mode,az,el,L,w=2000,h=620]=process.argv,F='/tmp/w/view/_n'+process.pid+'.json';
fs.writeFileSync(F,JSON.stringify([{items:L.split(';').map(x=>{const[l,b,hd,...ws]=x.split(',');return{yaw:-24,r:{legs:l,body:b,head:hd,weps:ws.map(n=>{const[a,s]=n.split('@');return s?{name:a,slot:+s}:{name:a}})}}}),opt:{w:+w,h:+h,az:+az,el:+el,mode,gap:.55,bg:0x5d6975},out:o}]));console.log(execFileSync('node',['/tmp/w/view/shot.cjs',F]).toString().slice(0,900));fs.unlinkSync(F)
