/* 4족 하체 걸음: 발 자리를 먼저 정하고 다리 관절(hip·knee·ankle_FL/FR/BL/BR)을 거꾸로 풀어 맞춘다. 디딘 발은 땅에 붙어 있어 미끄러지지 않는다.
   앞뒤·옆(게걸음)·제자리 돌기를 섞어 쓸 수 있고, 대각선 두 발씩 번갈아 디딘다. 화면 전용(승패 계산과 무관).
     const q=QuadGait.bind(하체 GLB 그룹);            // 관절이 없으면 null
     const y=q.step(dt,{side,fwd,turn,crouch,brace,limp});   // 매 화면마다. 돌려준 y만큼 로봇 전체를 위아래로 옮김
   side·fwd = 로봇 기준 속도(게임 좌표: 옆 +x, 앞 +z, 1칸 = 2.4m, 칸/초), turn = 초당 라디안
   crouch 0~1 = 몸 낮추기(도약 직전·착지), brace 0~1 = 네 발 벌려 버티기(대구경 사격), limp = 'FL' 등 고장 난 다리(끌고 다님) */
(function(root){'use strict';
const LEGS=['FL','FR','BL','BR'],PHASE={FL:0,BR:0,FR:.5,BL:.5};   // 대각선 짝
const REACH=.27,DUTY=.56,LIFT=.08,DROP=.1;   // 한 발이 기본 자리에서 벗어나는 최대 거리, 땅에 붙어 있는 비율, 발 드는 높이, 몸 낮추는 깊이(바디 폭 = 1)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=u=>u*u*(3-2*u);
function bind(g){
 const L=[];
 for(const n of LEGS){const hip=g.getObjectByName('hip_'+n),knee=g.getObjectByName('knee_'+n),ank=g.getObjectByName('ankle_'+n);if(!hip||!knee||!ank)return null;
  const k=knee.position,a=ank.position,ax=k.x+a.x,ay=k.y+a.y,az=k.z+a.z,ph=Math.atan2(az,ax);   // 모델 좌표: 앞 +x, 위 +y, 왼쪽 +z
  const kr=k.x*Math.cos(ph)+k.z*Math.sin(ph),ar=a.x*Math.cos(ph)+a.z*Math.sin(ph);
  L.push({n,hip,knee,ank,h:hip.position,ax,ay,az,ph,L1:Math.hypot(kr,k.y),L2:Math.hypot(ar,a.y),d1:Math.atan2(k.y,kr),d2:Math.atan2(a.y,ar),
   axis:{x:-Math.sin(ph),y:0,z:Math.cos(ph)},q0:[hip,knee,ank].map(o=>o.quaternion.clone()),ox:0,oy:0,oz:0,lx:0,lz:0,air:false})}
 const Q=L[0].hip.quaternion.constructor,qa=new Q(),qb=new Q(),UP={x:0,y:1,z:0};
 // 발목을 기본 자리에서 (dx,dy,dz)만큼 옮기는 관절 각도
 function solve(l,dx,dy,dz){
  const x=l.ax+dx,y=l.ay+dy,z=l.az+dz,r=Math.hypot(x,z),D=clamp(Math.hypot(r,y),Math.abs(l.L1-l.L2)+.01,l.L1+l.L2-.004),dir=Math.atan2(y,r);
  let yaw=Math.atan2(z,x)-l.ph;yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));
  const c=Math.acos(clamp((l.L1*l.L1+D*D-l.L2*l.L2)/(2*l.L1*D),-1,1)),n1=dir+c,kx=l.L1*Math.cos(n1),ky=l.L1*Math.sin(n1),n2=Math.atan2(D*Math.sin(dir)-ky,D*Math.cos(dir)-kx);   // 무릎은 늘 위로
  const a=n1-l.d1,b=n2-l.d2;
  l.hip.quaternion.setFromAxisAngle(UP,-yaw).multiply(qa.setFromAxisAngle(l.axis,a)).multiply(l.q0[0]);
  l.knee.quaternion.setFromAxisAngle(l.axis,b-a).multiply(l.q0[1]);
  // 발바닥은 늘 바닥과 나란히, 방향은 몸과 같이
  l.ank.quaternion.copy(l.hip.quaternion).multiply(qb.copy(l.knee.quaternion)).invert().multiply(l.q0[2])}
 const S={phase:0,mv:0,crouch:0,brace:0};
 return{legs:L,solve,state:S,
  reset(){S.phase=S.mv=S.crouch=S.brace=0;for(const l of L){l.ox=l.oy=l.oz=l.lx=l.lz=0;l.air=false;solve(l,0,0,0)}},
  step(dt,o={}){dt=Math.min(.05,dt);
   const vx=o.fwd||0,vz=-(o.side||0),w=o.turn||0;let top=0;   // 게임 좌표(옆 x, 앞 z) → 모델 좌표(앞 x, 왼쪽 z)
   for(const l of L){l.vx=vx+w*(l.h.z+l.az+l.oz);l.vz=vz-w*(l.h.x+l.ax+l.ox);top=Math.max(top,Math.hypot(l.vx,l.vz))}
   const go=top>.04,tg=go?1:0;S.mv+=(tg-S.mv)*Math.min(1,dt*12);
   S.crouch+=((o.crouch||0)-S.crouch)*Math.min(1,dt*14);S.brace+=((o.brace||0)-S.brace)*Math.min(1,dt*14);
   // 느리면 보폭을 줄이고, 빠르면 발놀림을 빠르게: 디딘 동안 발이 뒤로 밀리는 거리 = 속도 × 시간
   const hz=go?Math.max(1.1,top*DUTY/(2*REACH)):0,stance=go?DUTY/hz:0;S.phase=(S.phase+hz*dt)%1;
   const down=-S.crouch*DROP,bob=go?Math.sin(S.phase*Math.PI*4)*.012*S.mv:0,body=down+bob;
   for(const l of L){const p=(S.phase+PHASE[l.n])%1,dead=o.limp===l.n,out=S.brace*.12+S.crouch*.05,bx=Math.cos(l.ph)*out,bz=Math.sin(l.ph)*out;
    if(go){const half=stance/2;
     if(p<DUTY||dead){   // 디딤: 몸이 가는 만큼 발은 몸 기준으로 뒤로
      if(l.air){l.air=false;l.oy=0}
      l.ox-=l.vx*dt;l.oz-=l.vz*dt;if(dead){const m=Math.hypot(l.ox,l.oz);if(m>REACH){l.ox*=REACH/m;l.oz*=REACH/m}}
      else{const m=Math.hypot(l.ox,l.oz),M=REACH*1.5;if(m>M){l.ox*=M/m;l.oz*=M/m}}}
     else{const u=(p-DUTY)/(1-DUTY);if(!l.air){l.air=true;l.lx=l.ox;l.lz=l.oz}
      const e=ease(u),tx=bx+l.vx*half,tz=bz+l.vz*half;l.ox=l.lx+(tx-l.lx)*e;l.oz=l.lz+(tz-l.lz)*e;l.oy=Math.sin(u*Math.PI)*LIFT}}
    else{const k=Math.min(1,dt*9),d=Math.hypot(l.ox-bx,l.oz-bz);l.ox+=(bx-l.ox)*k;l.oz+=(bz-l.oz)*k;l.oy+=((d>.05?.05:0)-l.oy)*Math.min(1,dt*16);l.air=false}
    solve(l,l.ox,l.oy-body,l.oz)}
   return body}}}
root.QuadGait={bind};
})(typeof window!=='undefined'?window:globalThis);
