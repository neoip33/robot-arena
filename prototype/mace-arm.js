/* 공성 철퇴 휘두르기 (weapon-mace.glb 의 shoulder·elbow·mace 노드를 움직임. 화면 전용, 승패 계산과 무관)
   const m=MaceArm.bind(무기 GLB 루트);  매 화면마다 const r=m.pose(k,{y:맞힐 높이(월드 y)})
   k=0 쉬는 자세 → .42 머리 위로 치켜듦 → .55 맞는 순간(MaceArm.HIT) → 1 다시 쉬는 자세. 쉬는 동안은 pose(0).
   도검·도끼·플라즈마 절단기(melee-*.glb)도 노드 이름이 같아 그대로 움직임
   돌려주는 값: hit = 이번 호출에서 맞는 순간을 지났는지(한 번만 true), boost = 분사구 불꽃 세기 0~1, lean = 몸통을 숙이면 좋은 정도 -1~1
   다리 고장처럼 팔이 고장 나면 pose(0,{limp:1}) 로 늘어뜨림 */
(function(G){
const REST=[-5,45],UP=[80,118],LIMP=[-8,-2];   // [윗팔, 아래팔] 각도(도, 앞이 0, 위가 +)
const L1=.629,L2=1.49,HIT=.55,D=Math.PI/180;    // 어깨~팔꿈치, 팔꿈치~쇠머리 가운데(바디 폭 1 기준)
const mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function bind(root){
  const s=root.getObjectByName('shoulder'),e=root.getObjectByName('elbow'),m=root.getObjectByName('mace');if(!s||!e||!m)return null;
  const s0=s.rotation.z,e0=e.rotation.z,p0=m.position.clone(),c=Math.cos(REST[1]*D),n=Math.sin(REST[1]*D);let last=0;
  function set(u,a,ram){s.rotation.z=s0+(u-REST[0])*D;e.rotation.z=e0+((a-u)-(REST[1]-REST[0]))*D;m.position.set(p0.x+c*ram,p0.y+n*ram,p0.z)}
  // 거의 편 팔로 높이 h(어깨 기준)를 때리는 각도. 팔꿈치는 살짝 위로 굽음
  function reach(h){const bend=16*D,r=Math.sqrt(L1*L1+L2*L2+2*L1*L2*Math.cos(bend)),f=Math.asin(cl(h/r,-.45,.75)),q=Math.asin(L2*Math.sin(bend)/r);return[(f+q)/D,(f+q-bend)/D]}
  function pose(k,o={}){
    k=cl(k,0,1);const hit=last<HIT&&k>=HIT;last=k;
    if(o.limp){set(mix(REST[0],LIMP[0],o.limp),mix(REST[1],LIMP[1],o.limp),0);return{hit:false,boost:0,lean:0}}
    let h=o.h||0;if(o.y!=null){s.updateWorldMatrix(true,false);const w=s.matrixWorld.elements;h=(o.y-w[13])/Math.hypot(w[4],w[5],w[6])}
    const T=reach(h);let u,a,ram=0,boost=0,lean=0;
    if(k<.42){const t=sm(k/.42);u=mix(REST[0],UP[0],t);a=mix(REST[1],UP[1],t);ram=-.07*t;lean=-.6*t}
    else if(k<HIT){const t=(k-.42)/(HIT-.42),q=t*t;u=mix(UP[0],T[0],Math.pow(t,1.5));a=mix(UP[1],T[1],q*t*.4+q*.6);ram=-.07;boost=Math.min(1,t*4);lean=mix(-.6,1,q)}
    else{const x=(k-HIT)/(1-HIT);   // 맞은 뒤: 유압이 한 번 더 밀어 치고, 잠깐 버틴 다음 되돌아옴
      const t=sm(cl((x-.30)/.70,0,1)),sh=Math.exp(-x*22)*Math.cos(x*70)*2.2;u=mix(T[0],REST[0],t)+sh;a=mix(T[1],REST[1],t)+sh;
      ram=x<.07?mix(-.07,.12,x/.07):.12*(1-sm(cl((x-.18)/.5,0,1)));boost=Math.max(0,1-x*9);lean=1-t}
    set(u,a,ram);return{hit,boost,lean}}
  return{pose,reset(){last=0;set(REST[0],REST[1],0)},parts:{shoulder:s,elbow:e,mace:m}}}
G.MaceArm={bind,HIT};
})(typeof window==='undefined'?globalThis:window);
