// 장갑판만 따로 떼어 튕겨 내기 — 2026-12-22 모델링 스레드
// 기준 부품 GLB 규칙: 떼어 낼 수 있는 판 = 이름이 armor_ 로 시작하는 노드(그룹). 그 아래 메시는 이름 끝이 _part
//   legs-biped : armor_thigh_L/R, armor_shin_L/R(큰 덮개), armor_thighside, armor_shinside, armor_calf, armor_knee, armor_foot — hip_/knee_/ankle_ 관절 노드의 자식이라 걸음 따라 움직임. 다 떨어지면 속 뼈대가 드러남
//   legs-tracked: armor_skirt_L0~2, R0~2, armor_glacis_L/R
//   body-2     : armor_shoulder_L/R
//   cap_* (관절 덮개)는 판이 아님(떼지 말 것)
// 사용 예(파손 1단계에서 1~2장, 2단계에서 남은 판 전부):
//   const plates=listPlates(R.glb[1].g); const p=pickPlate(plates); if(p){const f=popPlate(p,scene,hitDir); FLY.push(f)}
import * as T from 'three';
export const isPlate=o=>/^armor_/.test(o.name)&&!/_part$/.test(o.name)&&!/^armor_/.test(o.parent?.name||'');
export function listPlates(root){const out=[];root.traverse(o=>{if(isPlate(o)&&o.visible&&!o.userData.popped)out.push(o)});return out}
// 맞은 점에 가장 가까운 판(없으면 아무거나)
export function pickPlate(plates,hitPoint){if(!plates.length)return null;if(!hitPoint)return plates[(Math.random()*plates.length)|0];
 const w=new T.Vector3();let best=null,bd=1e9;for(const p of plates){p.getWorldPosition(w);const d=w.distanceToSquared(hitPoint);if(d<bd){bd=d;best=p}}return best}
// 판을 월드(scene)로 옮겨 붙이고(보이는 위치·크기 그대로), 날아갈 속도·회전을 돌려줌. 원래 자리는 restorePlate로 되돌림(수리)
export function popPlate(p,scene,dir,{speed=2.2,up=2.4,spin=6}={}){
 p.userData.popped={parent:p.parent,pos:p.position.clone(),quat:p.quaternion.clone(),scl:p.scale.clone()};
 const out=new T.Vector3();p.getWorldPosition(out);const c=new T.Vector3();p.parent.getWorldPosition(c);
 const d=(dir?dir.clone():out.clone().sub(c)).setY(0).normalize();scene.attach(p);
 const r=()=>(Math.random()*2-1)*spin;return {g:p,v:d.multiplyScalar(speed).add(new T.Vector3(0,up,0)),r:new T.Vector3(r(),r(),r()),t:0}}
export function restorePlate(p){const u=p.userData.popped;if(!u)return;u.parent.add(p);p.position.copy(u.pos);p.quaternion.copy(u.quat);p.scale.copy(u.scl);p.visible=true;delete p.userData.popped}
