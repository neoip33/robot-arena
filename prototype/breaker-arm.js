/* 유압 브레이커(한손 유압 창) 찌르기 (weapon-breaker.glb 의 shoulder·elbow·sled·bit 노드를 움직임. 창날 spike 는 bit 의 자식, 김 자리 steam_0·1 은 sled 의 자식. 화면 전용, 승패 계산과 무관)
   쓰는 법은 mace-arm.js와 같음: const m=BreakerArm.bind(무기 GLB 루트); 매 화면마다 m.pose(k,{y:맞힐 높이(월드 y), limp})
   k=0 쉬는 자세 → .42 팔을 뒤로 당겨 압력을 채움 → .55 정이 닿는 순간(BreakerArm.HIT) → 뻗은 채 밀어붙이고 → 1 다시 쉬는 자세 */
(function(G){
const D=Math.PI/180,HIT=.55,A0=-10*D,SLED=.258,BIT=.47;   // 팔 방향(만든 자세), 타격 통이 앞으로 가는 거리, 정이 나가는 거리(바디 폭 1 기준)
const mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function bind(root){
  const s=root.getObjectByName('shoulder'),e=root.getObjectByName('elbow'),d=root.getObjectByName('sled'),b=root.getObjectByName('bit');if(!s||!e||!d||!b)return null;
  const s0=s.rotation.z,e0=e.rotation.z,d0=d.position.clone(),b0=b.position.clone(),c=Math.cos(A0),n=Math.sin(A0);let last=0;
  // u = 윗팔을 앞(+)뒤(-)로, a = 아래팔 각도(만든 자세 기준, 위가 +), sl·bt = 통과 정이 나간 몫 0~1
  function set(u,a,sl,bt){s.rotation.z=s0+u*D;e.rotation.z=e0+(a-u)*D;d.position.set(d0.x+c*SLED*sl,d0.y+n*SLED*sl,d0.z);b.position.set(b0.x+c*BIT*bt,b0.y+n*BIT*bt,b0.z)}
  function pose(k,o={}){
    k=cl(k,0,1);const hit=last<HIT&&k>=HIT;last=k;
    if(o.limp){set(-6*o.limp,-34*o.limp,0,.12*o.limp);return{hit:false,boost:0,lean:0}}
    let aim=6;if(o.y!=null){e.updateWorldMatrix(true,false);const w=e.matrixWorld.elements,h=(o.y-w[13])/Math.hypot(w[4],w[5],w[6]);aim=cl(Math.asin(cl(h/1.7,-.5,.6))/D-A0/D,-8,34)}   // 정 끝이 맞힐 높이로 가는 각도
    let u,a,sl,bt,boost=0,lean=0;
    if(k<.42){const t=sm(k/.42);u=-24*t;a=aim*.8*t;sl=0;bt=-.10*t;lean=-.5*t}
    else if(k<HIT){const t=(k-.42)/(HIT-.42),q=t*t;u=mix(-24,30,q);a=mix(aim*.8,aim,t);sl=q;bt=mix(-.10,1,t*t*t);boost=Math.min(1,t*4);lean=mix(-.5,1,q)}
    else{const x=(k-HIT)/(1-HIT),t=sm(cl((x-.34)/.66,0,1)),ps=x<.34?Math.sin(x/.34*Math.PI):0,sh=Math.exp(-x*20)*Math.cos(x*75)*2;
      u=mix(30,0,t)+sh+8*ps;a=mix(aim,0,t)+sh;sl=1-t;bt=1-t;boost=Math.max(0,1-x*8);lean=(1-t)*(1+.8*ps)}   // 창을 꽂은 채 몸을 실어 밀어냄
    set(u,a,sl,bt);return{hit,boost,lean}}
  return{ram:true,HIT,pose,reset(){last=0;set(0,0,0,0)},parts:{shoulder:s,elbow:e,mace:b}}}
G.BreakerArm={bind,HIT};
})(typeof window==='undefined'?globalThis:window);
