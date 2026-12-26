/* 한손 근접무기 휘두르기 (weapon-mace·melee-sword·melee-axe·melee-plasma .glb 의 shoulder·elbow·mace 노드를 움직임. 화면 전용, 승패 계산과 무관)
   const m=MaceArm.bind(무기 GLB 루트, 파일 이름);  매 화면마다 const r=m.pose(k,{y:맞힐 높이(월드 y), v:±1})
   k=0 쉬는 자세 → .42 예비 자세 → .55 맞는 순간(MaceArm.HIT) → 1 다시 쉬는 자세. 쉬는 동안은 pose(0).
   무기마다 동작이 다름(STYLE): 철퇴=머리 위에서 내려찍고 버팀, 도검=비스듬히 베고 다음엔 반대로(v), 도끼=크게 젖혔다 찍고 박힌 날을 뽑음, 플라즈마=곧게 뻗어 대고 지짐
   돌려주는 값: hit = 이번 호출에서 맞는 순간을 지났는지(한 번만 true), boost = 분사구 불꽃 세기 0~1, lean = 몸통 숙임 -1~1, tw = 몸통 비틀기 -1~1(+가 무기 쪽), touch = 대고 지지는 중 0~1
   다리 고장처럼 팔이 고장 나면 pose(0,{limp:1}) 로 늘어뜨림 */
(function(G){
const REST=[-5,45],LIMP=[-8,-2];   // [윗팔, 아래팔] 각도(도, 앞이 0, 위가 +). 만든 자세가 REST
const L1=.629,L2=1.49,HIT=.55,D=Math.PI/180;    // 어깨~팔꿈치, 팔꿈치~쇠머리 가운데(바디 폭 1 기준)
/* up = 예비 자세 [윗팔, 아래팔, 바깥쪽으로 벌림](도). dn 내려오는 시간, back 되돌아오는 시간, lift 예비 동작 시간(초). 간격이 짧은 무기는 부르는 쪽이 줄임 */
const STYLE={
  mace:  {up:[92,138,8],  dn:.19,back:1.0, lift:.85,lean:1.15},
  sword: {up:[58,116,52], dn:.09,back:.42, lift:.3, lean:.55},
  axe:   {up:[98,160,14], dn:.14,back:.8,  lift:.55,lean:1},
  plasma:{up:[-46,14,6],  dn:.16,back:.85, lift:.45,lean:.8}};
const mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const kindOf=(root,file)=>/axe/.test(file||'')?'axe':root.getObjectByName('heat_edge')||/sword|khopesh|katana|muramasa/.test(file||'')?'sword':root.getObjectByName('plasma_coil')?'plasma':'mace';
function bind(root,file){
  const s=root.getObjectByName('shoulder'),e=root.getObjectByName('elbow'),m=root.getObjectByName('mace');if(!s||!e||!m)return null;
  const style=kindOf(root,file),K=STYLE[style],arc=root.getObjectByName('plasma_arc')||null,R0=[REST[0],REST[1],0];
  const s0=s.rotation.z,y0=s.rotation.y,e0=e.rotation.z,p0=m.position.clone(),c=Math.cos(REST[1]*D),n=Math.sin(REST[1]*D);let last=0,cur=R0,from=null;
  function set(A,ram){cur=A;s.rotation.z=s0+(A[0]-REST[0])*D;s.rotation.y=y0-A[2]*D;e.rotation.z=e0+((A[1]-A[0])-(REST[1]-REST[0]))*D;m.position.set(p0.x+c*ram,p0.y+n*ram,p0.z)}
  // 거의 편 팔로 높이 h(어깨 기준)를 때리는 각도. 팔꿈치는 살짝 위로 굽음
  function reach(h,b){const bend=b*D,r=Math.sqrt(L1*L1+L2*L2+2*L1*L2*Math.cos(bend)),f=Math.asin(cl(h/r,-.45,.75)),q=Math.asin(L2*Math.sin(bend)/r);return[(f+q)/D,(f+q-bend)/D]}
  function pose(k,o={}){
    k=cl(k,0,1);const hit=last<HIT&&k>=HIT,v=o.v<0?-1:1;
    if(arc)arc.visible=false;
    if(o.limp){last=k;set(mix3(R0,[LIMP[0],LIMP[1],0],o.limp),0);return{hit:false,boost:0,lean:0,tw:0,touch:0}}
    let h=o.h||0;if(o.y!=null){s.updateWorldMatrix(true,false);const w=s.matrixWorld.elements;h=(o.y-w[13])/Math.hypot(w[4],w[5],w[6])}
    const T=[...reach(h,style==='plasma'?26:16),0],U=[K.up[0],K.up[1],style==='sword'?(v>0?K.up[2]:-34):K.up[2]];
    let A,ram=0,boost=0,lean=0,tw=0,touch=0;
    if(k<.42){const t=sm(k/.42);A=mix3(R0,U,t);ram=(style==='plasma'?-.1:-.07)*t;lean=-.6*t;tw=t*U[2]/52;if(arc)arc.visible=k>.3&&Math.random()<.6}
    else if(k<HIT){
      if(!(last>=.42&&last<HIT&&from))from=mix3(cur,U,.6);   // 치켜들 틈 없이 불리면 지금 자세에서 이어서 휘두름(툭 끊기지 않게)
      const t=(k-.42)/(HIT-.42),q=t*t;
      if(style==='sword'){A=mix3(from,T,Math.pow(t,1.25));tw=mix(from[2]/52,0,t)}
      else if(style==='plasma'){A=mix3(from,T,sm(t));ram=mix(-.1,.04,q)}
      else{A=[mix(from[0],T[0],Math.pow(t,1.5)),mix(from[1],T[1],q*t*.4+q*.6),mix(from[2],0,q)];ram=-.07}
      if(arc)arc.visible=true;boost=style==='sword'?0:Math.min(1,t*4);lean=mix(-.6,1,q)}
    else{const x=(k-HIT)/(1-HIT);from=null;
      if(style==='sword'){   // 멈추지 않고 비스듬히 지나가며 벰
        const F=[T[0]-34,T[1]-52,-46*v];if(x<.3){const t=1-(1-x/.3)**2;A=mix3(T,F,t);tw=F[2]/52*t;lean=1}else{const t=sm((x-.3)/.7);A=mix3(F,R0,t);tw=F[2]/52*(1-t);lean=1-t}}
      else if(style==='axe'){  // 박힌 채 버티다가(떨림) 위로 확 뽑아냄
        const J=Math.exp(-x*16)*Math.cos(x*60)*2.4,P=[T[0]+34,T[1]+48,6];if(x<.38){const t=x/.38;A=[T[0]-5+J,T[1]-9+J,0];ram=.05;lean=1;if(t>.7){const w=(t-.7)/.3;A[1]+=Math.sin(w*20)*1.6}}
        else if(x<.52){const t=1-(1-(x-.38)/.14)**2;A=mix3([T[0]-5,T[1]-9,0],P,t);ram=.05*(1-t);lean=mix(1,-.35,t)}else{const t=sm((x-.52)/.48);A=mix3(P,R0,t);lean=-.35*(1-t)}}
      else if(style==='plasma'){  // 집게를 댄 채 떨며 밀어 넣고, 다 녹이면 물러남
        const t=sm(cl((x-.52)/.48,0,1)),w=x<.52?1:0,j=w*Math.sin(x*190)*1.1;A=mix3(T,R0,t);A[0]+=j;A[1]-=j;ram=mix(.04,.16,cl(x/.4,0,1))*(1-t);touch=w;lean=(1+.25*cl(x/.4,0,1))*(1-t);if(arc)arc.visible=x<.6&&Math.random()<.8;boost=0}
      else{ // 철퇴: 유압이 한 번 더 밀어 치고, 오래 눌러 버틴 다음 무겁게 되돌아옴
        const t=sm(cl((x-.38)/.62,0,1)),J=Math.exp(-x*20)*Math.cos(x*66)*3;A=mix3([T[0]-3,T[1]-6,0],R0,t);A[0]+=J;A[1]+=J;ram=x<.06?mix(-.07,.13,x/.06):.13*(1-sm(cl((x-.25)/.45,0,1)));lean=1-t}
      if(style!=='plasma')boost=style==='sword'?0:Math.max(0,1-x*9)}
    last=k;set(A,ram);return{hit,boost,lean:lean*K.lean,tw,touch}}
  /* 근접 기술(melee-skill-fx.js)이 자세를 직접 정할 때: aim(y) = 높이 y를 때리는 각도, raw(각도, 밀기) */
  const aim=(y,b=16)=>{s.updateWorldMatrix(true,false);const w=s.matrixWorld.elements;return reach((y-w[13])/Math.hypot(w[4],w[5],w[6]),b)};
  return{aim,rest:R0,raw(A,ram){last=0;from=null;set(A,ram||0)},style,dn:K.dn,back:K.back,lift:K.lift,pose,reset(){last=0;from=null;set(R0,0);if(arc)arc.visible=false},parts:{shoulder:s,elbow:e,mace:m}}}
G.MaceArm={bind,HIT,STYLE};
})(typeof window==='undefined'?globalThis:window);
