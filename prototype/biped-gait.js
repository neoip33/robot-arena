/* 이족 하체 걸음 — 개발 2팀, 2026-12-23. 발 자리를 먼저 정하고 다리 관절(hip·knee·ankle_L/R)을 거꾸로 풀어 맞춘다(4족 quad-gait.js와 같은 방식).
   디딘 발은 땅에 붙어 있고 몸이 그 위를 지나간다. 화면 전용(승패 계산과 무관).
     const g=BipedGait.bind(하체 GLB 그룹);            // 관절이 없으면 null
     const o=g.step(dt,{side,fwd,turn,free,crouch});   // 매 화면마다. o.y = 몸 높이, o.sway = 몸을 디딘 발 쪽으로 옮긴 양(왼쪽 +)
   side·fwd = 로봇 기준 속도(게임 좌표: 옆 +x, 앞 +z, 1칸 = 2.4m, 칸/초), turn = 초당 라디안, free = 발이 땅에 없음(대시·도약·다리 부서짐: 기본 자세로 돌아감)
   관절에는 rotation.z를 더해도 되는 꼴로 적어 둠(대시·자폭 돌진·보스 대응 자세가 그 위에 얹힘). crouch = 무릎을 굽혀 몸을 낮추는 깊이(칸, 착지) */
(function(root){'use strict';
const CFG={fwd:.5,side:.26,      // 한 발이 기본 자리에서 벗어나는 최대 거리(앞뒤, 옆). 바디 폭 = 1
 duty:[.6,.5],fast:3.4,          // 땅에 붙어 있는 비율(걸을 때, fast 속도로 달릴 때)
 lift:[.13,.24],hz:[1,2.7],rush:4.5,      // 발 드는 높이(걸을 때, 달릴 때), 1초에 몇 걸음 주기인지의 아래위 한계, 발이 모자랄 때 서두르는 한계
 toe:[.5,.3],                    // 발끝으로 밀고 나감, 뒤꿈치부터 내려놓음(라디안)
 sink:.035,bob:.03,sway:.05,     // 걸을 때 낮아지는 몸, 출렁임, 좌우 무게 옮기기
 go:.1,fix:.05,fixT:.24};        // 이 속도(칸/초)부터 걸음, 멈춘 뒤 발을 고쳐 디디는 기준 거리와 시간
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>u*u*(3-2*u),mix=(a,b,k)=>a+(b-a)*k;
function bind(g){
 const L=[];
 for(const n of['L','R']){const hip=g.getObjectByName('hip_'+n),knee=g.getObjectByName('knee_'+n),ank=g.getObjectByName('ankle_'+n);if(!hip||!knee||!ank)return null;
  const k=knee.position,a=ank.position;   // 모델 좌표: 앞 +x, 위 +y, 왼쪽 +z
  L.push({n,hip,knee,ank,hx:hip.position.x,hz:hip.position.z,ax:k.x+a.x,ay:k.y+a.y,L1:Math.hypot(k.x,k.y),L2:Math.hypot(a.x,a.y),d1:Math.atan2(k.y,k.x),d2:Math.atan2(a.y,a.x),z0:[hip,knee,ank].map(o=>o.rotation.z),ox:0,oy:0,oz:0,lx:0,lz:0,air:false,fix:0,p:0});
  ank.rotation.order='ZXY'}
 // 발목을 기본 자리에서 (dx,dy,dz)만큼 옮기고 발바닥을 pitch만큼 기울임
 function solve(l,dx,dy,dz,pitch,yaw=0){
  if(yaw){const c=Math.cos(yaw),s=Math.sin(yaw),X=l.ax+dx;dx=X*c-dz*s-l.ax;dz=X*s+dz*c}   // 다리 전체를 바깥으로 돌린 만큼 발 자리를 되돌려 풂
  const x=l.ax+dx,y=-Math.hypot(l.ay+dy,dz),roll=-Math.atan2(dz,-(l.ay+dy)),D=cl(Math.hypot(x,y),Math.abs(l.L1-l.L2)+.01,l.L1+l.L2-.004),dir=Math.atan2(y,x),
   c=Math.acos(cl((l.L1*l.L1+D*D-l.L2*l.L2)/(2*l.L1*D),-1,1)),n1=dir+c,n2=Math.atan2(D*Math.sin(dir)-l.L1*Math.sin(n1),D*Math.cos(dir)-l.L1*Math.cos(n1)),a=n1-l.d1,b=n2-l.d2;   // 무릎은 늘 앞으로
  l.hip.rotation.set(roll,yaw,l.z0[0]+a,yaw?'YXZ':'XYZ');l.knee.rotation.set(0,0,l.z0[1]+b-a);l.ank.rotation.set(-roll,0,l.z0[2]-b+pitch)}
 const S={phase:0,mv:0,free:0,steps:0,y:0,sway:0,go:false,crouch:0,fly:0};
 /* 서는 자세(stance.js, 없으면 0): 벌린 발 자리(bx, bz)와 여는 각. 자세가 바뀌는 동안 디딘 발은 제자리에 두고(ox·oz로 되갚음) 걸음이 한 발씩 고쳐 디디게 함.
    발끝을 숙일 때는 커진 발이 땅에 안 묻히게 그만큼 더 듦(.13) */
 const Q=()=>root.STANCE3&&root.STANCE3.gait;let low=0;
 function stand(snap){const q=Q(),m=S.mv,k=n=>q?q[n]*(1+(q.run[n]-1)*m)*(1-q.fly*S.fly):0;low=k('squat');for(const l of L){const sd=l.n==='L'?1:-1,x=sd*k('stag'),z=sd*k('spread');if(!snap&&l.bx!=null){l.ox-=x-l.bx;l.oz-=z-l.bz}l.bx=x;l.bz=z;l.yaw=-sd*k('yaw')}}
 stand(true);
 const apply=()=>{for(const l of L)solve(l,l.ox+l.bx,l.oy-S.y+S.crouch+(low?.13*Math.abs(Math.sin(l.p)):0),l.oz+l.bz-S.sway,l.p,l.yaw);return S};
 function tick(dt,vx,vz,w,free){
  let top=0;for(const l of L){l.vx=vx+w*(l.hz+l.oz+l.bz);l.vz=vz-w*(l.hx+l.ax+l.ox+l.bx);top=Math.max(top,Math.hypot(l.vx,l.vz))}
  S.free+=((free?1:0)-S.free)*Math.min(1,dt*30);S.fly+=((free?1:0)-S.fly)*Math.min(1,dt*10);
  if(free){S.go=false;S.mv*=Math.max(0,1-dt*14);S.y*=Math.max(0,1-dt*14);S.sway*=Math.max(0,1-dt*14);const k=Math.max(0,1-dt*14);for(const l of L){l.ox*=k;l.oz*=k;l.oy*=k;l.p*=k;l.air=false;l.fix=0}return}
  const go=top>CFG.go;if(go&&!S.go){const a=L[0],b=L[1];S.phase=(a.ox*vx+a.oz*vz)<(b.ox*vx+b.oz*vz)?.56:.06}S.go=go;   // 뒤에 처진 발부터 내디딤
  S.mv+=((go?1:0)-S.mv)*Math.min(1,dt*10);const run=cl(top/CFG.fast,0,1),duty=mix(...CFG.duty,run);
  if(go){let hz=CFG.hz[0];for(const l of L){const v=Math.hypot(l.vx,l.vz)||1,R=1/Math.hypot(l.vx/v/CFG.fwd,l.vz/v/CFG.side);hz=Math.max(hz,v*duty/(2*R))}hz=Math.min(hz,CFG.hz[1]);
   L.forEach((l,i)=>{const p=(S.phase+i*.5)%1,v=Math.hypot(l.vx,l.vz);if(p<duty&&!l.air&&v>.2){const R=1/Math.hypot(l.vx/v/CFG.fwd,l.vz/v/CFG.side),t=((l.ox*l.vx+l.oz*l.vz)/v+R*1.1)/v;hz=Math.max(hz,Math.min(CFG.rush,(duty-p)/Math.max(.04,t)))}});   // 방향이 갑자기 바뀌어 발이 뒤로 다 밀렸으면 다음 발을 서둘러 내디딤
   const st=duty/hz,o=S.phase;S.phase=(S.phase+hz*dt)%1;
   L.forEach((l,i)=>{const p=(S.phase+i*.5)%1;l.fix=0;
    if(p<duty){if(l.air){l.air=false;l.oy=0;S.steps++}l.ox-=l.vx*dt;l.oz-=l.vz*dt;const M=Math.hypot(l.ox/(CFG.fwd*1.25),l.oz/(CFG.side*1.5));if(M>1){l.ox/=M;l.oz/=M}l.p=-CFG.toe[0]*.35*ease(cl((p/duty-.8)/.2,0,1))*run}
    else{const u=(p-duty)/(1-duty);if(!l.air){l.air=true;l.lx=l.ox;l.lz=l.oz;l.lp=l.p}const e=ease(u);l.ox=mix(l.lx,l.vx*st/2,e);l.oz=mix(l.lz,l.vz*st/2,e);l.oy=Math.sin(Math.pow(u,.8)*Math.PI)*mix(...CFG.lift,run);
     const f=cl(Math.abs(l.vx)/(Math.hypot(l.vx,l.vz)||1),0,1)*(l.vx<0?-.5:1);l.p=mix(l.lp,0,cl(u*3,0,1))+f*(.4+.6*run)*(-CFG.toe[0]*Math.sin(cl(u/.6,0,1)*Math.PI)+CFG.toe[1]*Math.sin(cl((u-.55)/.45,0,1)*Math.PI))}})}
  else{   // 멈춤: 디딘 발은 그대로 두고, 벗어난 발을 한 발씩 들어 고쳐 디딤
   for(const l of L){if(l.air){l.air=false;l.fix=l.fix||1e-4;l.lx=l.ox;l.lz=l.oz;l.ly=l.oy}l.p*=Math.max(0,1-dt*12);if(!l.fix){l.ox-=l.vx*dt;l.oz-=l.vz*dt}}
   if(!L.some(l=>l.fix)){const l=L.reduce((a,b)=>Math.hypot(a.ox,a.oz)>Math.hypot(b.ox,b.oz)?a:b);if(Math.hypot(l.ox,l.oz)>CFG.fix){l.fix=1e-4;l.lx=l.ox;l.lz=l.oz;l.ly=0}}
   for(const l of L)if(l.fix){l.fix=Math.min(1,l.fix+dt/CFG.fixT);const e=ease(l.fix);l.ox=l.lx*(1-e);l.oz=l.lz*(1-e);l.oy=(l.ly||0)*(1-l.fix)+Math.sin(l.fix*Math.PI)*.05;if(l.fix>=1){l.fix=0;l.oy=0;S.steps++}}}
  const a=S.phase*Math.PI*2,want=-CFG.sink*S.mv-CFG.bob*(1+run)*Math.cos(a*2-.6)*S.mv;let y=S.y+(want-S.y)*Math.min(1,dt*22);
  S.sway+=(Math.sin(a+.3)*CFG.sway*(1-.5*run)*S.mv-S.sway)*Math.min(1,dt*16);
  for(const l of L){const M=(l.L1+l.L2)*.988,q=M*M-(l.ax+l.ox+l.bx)**2-(l.oz+l.bz-S.sway)**2;y=Math.min(y,low+l.ay+l.oy+Math.sqrt(Math.max(.2,q)))}S.y=y}   // 다리가 다 펴져도 발이 안 닿으면 몸을 낮춤
 return{legs:L,state:S,
  reset(){S.phase=S.mv=S.free=S.fly=S.y=S.sway=0;S.go=false;for(const l of L){l.ox=l.oy=l.oz=l.p=l.fix=0;l.air=false}stand(true);S.crouch=low;return apply()},
  step(dt,o={}){const n=Math.max(1,Math.ceil(dt/.02));if(dt>0)for(let i=0;i<n;i++){stand();tick(dt/n,o.fwd||0,-(o.side||0),o.turn||0,!!o.free)}S.crouch=(o.crouch||0)+low;return apply()}}}
root.BipedGait={bind,CFG};
})(typeof window!=='undefined'?window:globalThis);
