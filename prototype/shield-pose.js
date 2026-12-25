/* 방패를 몸 앞에 드는 자리와 팔 각도(화면 전용). 전투(shield-fx.js)와 로비(lobby-robot.js)가 같이 씀 — 2026-12-25 윤호 "그게 방패의 핵심이야"(기준 사진: 몸통과 무기 든 팔이 드러나지 않게)
   방패의 가운데와 앞쪽은 부품 목록 sockets.guard에서 읽어, guard가 있는 방패는 모두 같은 자세가 붙음(없으면 모델 크기로 어림).
   모델에서 'shield' 노드 밖의 것은 옆으로 들던 때의 받침이라 감추고, 팔에서 방패 뒷면까지 지지대로 이음 */
(function(G){
const TOP=.12,LOW={이족:-.28,'4족':.15,캐터필러:.02},BACK=.14,FIST=.42;   // 관제 모듈보다 위로 나오는 높이, 방패 밑의 한계(허리 기준, 다리·궤도와 안 겹치게), 판 가운데에서 뒷면까지, 손목에서 주먹 끝까지(판을 뚫고 나오지 않게)
function make(T){const V=(x,y,z)=>new T.Vector3(x,y,z),Y=V(0,1,0);
const boxIn=(g,host)=>{const B=new T.Box3(),b=new T.Box3(),M=new T.Matrix4(),I=host.matrixWorld.clone().invert();g.traverse(o=>{if(!o.isMesh||o.userData.outline||!o.geometry)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();B.union(b.copy(o.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(I,o.matrixWorld)))});return B};
/* g = 방패 모델, w = 그 모델을 담은 무기 묶음, gd = sockets.guard */
function read(g,w,gd){const own=boxIn(g,w),z=own.getSize(V(0,0,0));let C,N;if(gd){g.updateMatrix();C=V(...gd.p).applyMatrix4(g.matrix);N=V(...gd.n).transformDirection(g.matrix)}else{C=own.getCenter(V(0,0,0));N=z.x<z.z?V(Math.sign(C.x)||1,0,0):V(0,0,1)}
  const br=[];if(g.getObjectByName('shield'))g.traverse(o=>{if(!o.isMesh||o.userData.outline)return;for(let p=o;p&&p!==g;p=p.parent)if(p.name==='shield')return;br.push(o)});
  return{w,C,N:Math.atan2(N.x,N.z),h:z.y/2,cy:(own.max.y+own.min.y)/2,br}}
/* sets = 자세 목록 {x,y,z,yaw}. s.P = 방패 가운데 자리와 각, s.sol = 그때의 팔 각도 */
function place(s,{kb,legs,body,head,sets}){const sd=s.sd=s.arm?s.arm.sd:Math.sign(s.w.position.x)||1,lim=q=>((legs==='이족'?q.low:null)??LOW[legs]??-.3)*kb+s.h,top=Math.max(body.max.y,head?Math.min(head.max.y,body.max.y+.5*kb):0),y=Math.max(top+TOP*kb-s.h,lim({}));
  s.P=sets.map(q=>({at:V(sd*q.x*kb,Math.max(y+q.y*kb,lim(q)),body.max.z+q.z*kb),yaw:-sd*q.yaw}));if(!s.arm)return s;
  s.sol=s.P.map(P=>{const m=back(s,P,0),H=G.BodyArm.hand;let best=1e9,r;   // 손목이 방패 뒷면에 닿는 팔 각도(높이는 어디든 됨)
    for(let a=-.5;a<=.55;a+=.1)for(let p=-.1;p<=.7;p+=.1)for(let q=-.4;q<=1.65;q+=.1){const h=H(s.arm.sock,sd,kb,a,p,-sd*q),tip=Math.max(0,h[2]+FIST*Math.cos(p)*Math.cos(q)*kb-m.z+.34*kb),dx=Math.max(0,Math.abs(h[0]-m.x)-.12*kb),dz=h[2]-(m.z-.06*kb),d=dx*dx+dz*dz*1.5+tip*tip*12+.05*(h[1]-m.y)**2+.004*(a*a+p*p);if(d<best){best=d;r=[a,p,-sd*q]}}return r});return s}
/* 방패가 그 자리에 왔을 때 무기 묶음의 자리(바디 기준), 방패 뒷면의 자리 */
const mountAt=(s,P,turn)=>{const o=s.C.clone();o.y=s.cy;return P.at.clone().applyAxisAngle(Y,turn).sub(o.applyAxisAngle(Y,P.yaw+turn-s.N))};
const back=(s,P,turn)=>P.at.clone().applyAxisAngle(Y,turn).addScaledVector(V(0,0,1).applyAxisAngle(Y,P.yaw+turn),-BACK);
const rod=new T.CylinderGeometry(1,1,1,10),knob=new T.SphereGeometry(1,12,8),steel=new T.MeshToonMaterial({color:0x4b5666});
/* 지지대: 팔이 있으면 손목에서 뒷면까지 짧은 봉 하나, 없으면 옆구리 받침에서 뻗는 두 마디 접이식 팔 */
function link(s,host,from,to,kb){let L=s.links;for(const o of s.br)o.visible=!from;if(!from){if(L)L.visible=false;return}
  if(!L){L=s.links=new T.Group();for(const g of[rod,rod,knob,knob])L.add(new T.Mesh(g,steel));L.traverse(o=>o.layers.enableAll());host.add(L)}L.visible=true;
  const r=.075*kb,d=to.clone().sub(from),m=from.clone().addScaledVector(d,.5),K=L.children;if(!s.arm)m.x+=s.sd*Math.max(.05,.5*kb-d.length()*.25);else{to=to.clone();to.y=from.y}
  if(s.arm)m.copy(from).lerp(to,.5);[[from,m],[m,to]].forEach(([p,q],i)=>{const o=K[i],v=q.clone().sub(p),l=v.length()||.01;o.position.copy(p).addScaledVector(v,.5);o.scale.set(r*(i?.8:1),l,r*(i?.8:1));o.quaternion.setFromUnitVectors(Y,v.divideScalar(l))});
  K[2].visible=!s.arm;K[2].position.copy(m);K[3].position.copy(from);K[2].scale.setScalar(r*1.45);K[3].scale.setScalar(r*1.5)}
return{boxIn,read,place,mountAt,back,link}}
make.carry={x:.32,y:-.16,z:.2,yaw:-.12};   // 전투에서 걷거나 상대를 못 찾았을 때
make.stand={x:1.06,y:-.46,z:-.02,yaw:-.6,low:-.75};   // 로비에 서 있을 때: 가슴 옆부터 허벅지까지
G.ShieldPose=make;
})(typeof window==='undefined'?globalThis:window);
