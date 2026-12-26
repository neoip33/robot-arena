/* 전투 카메라: 거리, 벽에 가릴 때, 흔들림
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
// 안개는 가까운 카메라 기준으로 잡힌 거리라, 카메라가 물러난 만큼 안개도 뒤로 민다(2탄. 안 밀면 '물안개' 날씨에서 로봇과 건물이 통째로 안 보임)
function fogAt3(d){const f=B3.scene.fog;if(!f)return;const o=B3.fog0||(B3.fog0=[f.near,f.far]),s=Math.max(0,d-14);f.near=o[0]+s;f.far=o[1]+s*1.6}
function stdCam3(){const c=B3.cam,S=B3.S,asp=c.aspect,tv=Math.tan((B3.fov0||c.fov)*Math.PI/360),full=(SIM.C.arena/2+4.5)*SC3;let hw=full,cx=0,cz=0;let ty=asp>1.6?2.2:1.7;const big=SIM.C.arena>40;
 {const [xa,za]=w3(S.A.x,S.A.y),[xb,zb]=w3(S.B.x,S.B.y),dx=Math.abs(xa-xb);   // 두 기체 거리에 따라 당기고 밂(폰 세로는 원래 숫자, PC는 feel3.js 숫자)
  hw=asp<1.1?Math.min(full,Math.max(3,dx/2+1.7)):window.FEEL3?FEEL3.follow(dx,full,asp):full;cx=Math.max(-(full-hw),Math.min(full-hw,(xa+xb)/2));
  if(big){const hz=SIM.C.depth/2*SC3;cz=Math.max(-hz*.8,Math.min(hz*.8,(za+zb)/2*.35+Math.max(za,zb)*.65));hw=Math.min(full,Math.max(hw,dx/2+(asp<1.1?1.5:2.4)+Math.abs(za-zb)*(asp<1.1?.3:.6)))}
  if(asp<1.1)ty+=hw*.35}   // 폰 세로: 기체를 화면 가운데보다 아래(체력 판 바로 위)에 두어 빈 앞바닥을 줄임
  // 넓은 전장(실제 지도 80×24): 앞뒤로도 따라가고, 앞쪽 기체에 더 맞춰 발이 아래 명령 버튼에 가리지 않게, 깊이가 벌어지면 물러남
 const d=hw/(tv*asp)+.8,el=15*Math.PI/180,up=big&&asp>=1.1?.12*tv*d*Math.max(0,Math.min(1,(hw-6.5)/3.5)):0;return{hw,cx,cz,ty:ty+up,tv,asp,pos:new T.Vector3(cx,ty+up+Math.sin(el)*d,cz+Math.cos(el)*d),look:new T.Vector3(cx,ty+up,cz)}}   // up: 넓은 전장 PC에서 앞쪽 빈 바닥 대신 거리와 하늘이 더 보이게 화면의 6%만 올려다봄
// 연출 카메라가 건물·엄폐물 속으로 들어가지 않게: 보는 곳→카메라 사이를 막는 상자가 있으면 그 앞으로 당기고, 너무 가까우면 상자 위로 올림
function camBoxes3(){const b=B3;if(b.camBox&&b.t-b.camBoxT<.5)return b.camBox;const out=[];
 const add=g=>{if(!g||!g.visible)return;const bx=new T.Box3().setFromObject(g);if(!bx.isEmpty())out.push(bx.expandByScalar(.2))};
 if(b.map)for(const id in b.map.covers)add(b.map.covers[id].group);for(const g of b.covers||[])add(g);b.camBox=out;b.camBoxT=b.t;return out}
const _ray=new T.Ray(),_hit=new T.Vector3(),_up3=new T.Vector3(0,1,0);
// 맵 구조물(끝 벽·창고·크레인·건물 줄)도 연출 카메라를 가리지 않게 광선으로 검사
const _rc3=new T.Raycaster();_rc3.layers.enableAll();
function camMeshes3(){const b=B3;if(b.camMesh)return b.camMesh;const out=[],src=b.map?[b.map.groups.edge]:(b.domeObjs||[]);
 for(const g of src)if(g)g.traverse(o=>{if(!o.isMesh||o.material&&o.material.transparent)return;const bx=new T.Box3().setFromObject(o);if(!bx.isEmpty()&&bx.max.y>.3)out.push(o)});return b.camMesh=out}
function camHit3(pos,look){const ms=camMeshes3();const d=pos.clone().sub(look),L=d.length();if(L<.5||!ms.length)return null;d.divideScalar(L);_rc3.set(look,d);_rc3.near=.3;_rc3.far=L;
 const h=_rc3.intersectObjects(ms,false).find(x=>x.object.visible);return h?{h,d}:null}
function camRay3(pos,look){let r=camHit3(pos,look);if(!r)return pos;
 if(r.h.point.y<1.8){const up=pos.clone();up.y=Math.max(up.y,r.h.point.y+1.6);if(!camHit3(up,look))return up}   // 낮은 난간·끝 벽은 카메라를 위로 올려 넘김
 return look.clone().addScaledVector(r.d,Math.max(.8,r.h.distance-.4))}   // 높은 벽·크레인은 그 앞으로 당김
// 보는 곳은 안 막혀도 카메라 바로 옆 건물이 화면 한쪽을 덮을 때: 좌우 방향으로도 광선을 쏴 가까이 걸리면 경기장 가운데·앞쪽으로 옮김
function camSides3(ov){const ms=camMeshes3();if(!ms.length)return ov;const c=B3.cam,hw=Math.atan(Math.tan(c.fov*Math.PI/360)*c.aspect)*.85,pos=ov.pos.clone(),L=pos.distanceTo(ov.look);
 const blocked=()=>{const f=ov.look.clone().sub(pos).setY(0).normalize();for(const s of[-1,1]){const d=f.clone().applyAxisAngle(new T.Vector3(0,1,0),s*hw);_rc3.set(pos,d);_rc3.near=0;_rc3.far=L*.75;if(_rc3.intersectObjects(ms,false).some(h=>h.object.visible))return true}return false};
 for(let k=0;k<5&&blocked();k++){pos.x*=.8;pos.lerp(ov.look,.08)}return{pos,look:ov.look}}
function camGuard3(ov){ov={pos:camRay3(ov.pos,ov.look),look:ov.look};ov=camSides3(ov);const bx=camBoxes3();if(!bx.length)return ov;const pos=ov.pos.clone(),look=ov.look;
 for(let k=0;k<2;k++){const dir=pos.clone().sub(look),L=dir.length();if(L<1e-3)break;dir.divideScalar(L);_ray.set(look,dir);let best=null,bd=L;
  for(const b of bx){if(b.containsPoint(look))continue;if(_ray.intersectBox(b,_hit)){const d=_hit.distanceTo(look);if(d<bd){bd=d;best=b}}}
  if(!best)break;if(bd>2.2)pos.copy(look).addScaledVector(dir,bd-.3);else if(best.max.y-look.y<5)pos.y=Math.max(pos.y,best.max.y+.9);else{   // 높은 건물은 위로 넘지 않고(하늘에서 내려다보게 됨) 옆으로 돌아 트인 쪽에서 봄
   let to=null,far=0;for(const a of[.5,-.5,1,-1,1.6,-1.6,2.3,-2.3]){const d=dir.clone().applyAxisAngle(_up3,a);_ray.set(look,d);let f=L;for(const b of bx)if(!b.containsPoint(look)&&_ray.intersectBox(b,_hit))f=Math.min(f,_hit.distanceTo(look));if(f>far+.4){far=f;to=d}if(f>=L)break}
   if(to)pos.copy(look).addScaledVector(to,Math.max(.8,far-(far<L?.3:0)))}}
 return{pos,look}}
function camera3(dt,ov){const c=B3.cam,st=stdCam3();if(ov&&!ov.free)ov=camGuard3(ov);B3.shake=Math.max(0,B3.shake-dt);const s=B3.shake*.25,jit=()=>(Math.random()-.5)*s;
 if(ov){c.position.copy(ov.pos);c.position.x+=jit();c.position.y+=jit();c.lookAt(ov.look);B3.hw=st.hw;B3.cx=st.cx;B3.cz=st.cz;if(ov.look3){if(B3.map&&B3.map.setViewCut)B3.map.setViewCut(null);CAM2.reset();fogAt3(ov.pos.distanceTo(ov.look));return}/* 둘러보기: 건물을 비우지 않고 있는 그대로 */window.FEEL3&&FEEL3.cam(c,B3,dt,true);viewCut3(c,ov.look);if(window.S2){CAM2.reset();fogAt3(0)}return}
 if(window.S2){const S=B3.S,fp=window.SENSE3&&SENSE3.camB(S)||S.B,k=CAM2.tick(c,w3(S.A.x,S.A.y),w3(fp.x,fp.y),dt,{asp:st.asp,tv:st.tv,sc3:SC3,rh:3.3*Math.max(B3.R.A.hk||1,B3.R.B.hk||1),half:[SIM.C.arena/2*SC3,SIM.C.depth/2*SC3],slow:window.AIM3&&AIM3.slow,ey:[B3.R.A.ey||0,B3.R.B.ey||0],cam:B3.map&&B3.map.cam});B3.hw=k.hw;B3.cx=k.x;B3.cz=k.z;c.position.x+=jit();c.position.y+=jit();fogAt3(CAM2.now.d);window.FEEL3&&FEEL3.cam(c,B3,dt,false,new T.Vector3(k.x,k.y,k.z));viewCut3(c);if(B3.map&&B3.map.setBlock){const e=w=>B3.R[w].mirror.position.clone().setY((B3.R[w].ey||0)+1.2*(B3.R[w].hk||1));B3.map.setBlock(c.position,[e('A'),e('B')],dt,window.ROOF3?ROOF3.keep(S):null)}return}
 const a=1-Math.exp(-dt*2.5);B3.hw+=(st.hw-B3.hw)*a;B3.cx+=(st.cx-B3.cx)*a;B3.cz=(B3.cz||0)+(st.cz-(B3.cz||0))*a;const d=B3.hw/(st.tv*st.asp)+.8,el=15*Math.PI/180;
 B3.punch=Math.max(0,(B3.punch||0)-dt*7);const pk=B3.punch*B3.punch;   /* 대구경 발사: 화면이 짧게 앞으로 툭 밀렸다 돌아옴 */
 c.position.set(B3.cx+jit(),st.ty+Math.sin(el)*d+jit()-pk*.12,B3.cz+Math.cos(el)*d-pk*.45);c.lookAt(B3.cx,st.ty-pk*.05,B3.cz);window.FEEL3&&FEEL3.cam(c,B3,dt,false,new T.Vector3(B3.cx,st.ty-pk*.05,B3.cz));viewCut3(c)}
// 실제 지도 전장: 카메라와 기체 사이 건물·간판·가로수를 점무늬로 비움. 반지름(m)은 두 기체가 멀수록 넓게
function viewCut3(c,foc){const b=B3;if(!b.map||!b.map.setViewCut||!b.R.A||!b.R.B)return;const pa=b.R.A.mirror.position,pb=b.R.B.mirror.position;b.map.setViewCut(c.position,foc||pa.clone().add(pb).multiplyScalar(.5),Math.max(16,pa.distanceTo(pb)/SC3/2+10))}
