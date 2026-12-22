// 장갑판 모듈 (STANDARD.md 11장 기준: 각진 두꺼운 판, 45° 경사 베벨, 육각 윤곽, 어두운 테두리 단·뒷면 프레임, 옆 고정 클립, 볼트, 통풍 슬릿, 주황 표식)
// 좌표: 바깥면 +x, 위 +y, 폭 z. 원점 = 판 뒷면 가운데. makeArmorPlate({w,h,t,...}) → THREE.Group (이름 armor_*)
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const sc=(r,g,b)=>new T.Color().setRGB(r,g,b,T.SRGBColorSpace);
export const ARMOR_MAT={
 paint:new T.MeshStandardMaterial({name:'armor_paint',color:sc(0.13,0.165,0.24),roughness:.6,metalness:.15}),
 rim:new T.MeshStandardMaterial({name:'armor_rim',color:sc(0.085,0.09,0.105),roughness:.6,metalness:.55}),
 metal:new T.MeshStandardMaterial({name:'armor_metal',color:sc(0.36,0.37,0.40),roughness:.45,metalness:.8}),
 slit:new T.MeshStandardMaterial({name:'armor_slit',color:sc(0.03,0.035,0.045),roughness:.8,metalness:.2}),
 decal:new T.MeshStandardMaterial({name:'armor_decal',color:sc(0.95,0.48,0.1),roughness:.5,metalness:.1}),
};
// 육각(모서리 깎은) 윤곽. cut = 위·아래 모서리 깎는 비율, taper = 아래쪽 폭 비율
export function hexShape(w,h,cut=0.22,taper=0.85){const s=new T.Shape(),a=w/2,b=a*taper,c=h*cut;
 s.moveTo(-a+c*0.6,h/2);s.lineTo(a-c*0.6,h/2);s.lineTo(a,h/2-c);s.lineTo(b,-h/2+c);s.lineTo(b-c*0.6,-h/2);s.lineTo(-b+c*0.6,-h/2);s.lineTo(-b,-h/2+c);s.lineTo(-a,h/2-c);s.closePath();return s}
function extr(shape,depth,bev){const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:1,curveSegments:1});g.computeVertexNormals();return g}
// 모양 좌표(x=폭, y=높이, z=두께) → 판 좌표(z=폭, y=높이, x=두께) 로 돌림
const toPlate=g=>{g.rotateY(Math.PI/2);return g};
export function makeArmorPlate(o={}){const {w=0.32,h=0.45,t=0.05,cut=0.22,taper=0.85,vents=3,decal=true,clips=true,bolts=true,name='armor_plate',layered=true,fold=0,ribs=0,boltRow=0}=o;
 const G=new T.Group();G.name=name;const M=ARMOR_MAT;
 // 1) 어두운 바탕판(테두리 단 + 뒷면 프레임)
 const base=toPlate(extr(hexShape(w,h,cut,taper),t*0.55,t*0.18));G.add(new T.Mesh(base,M.rim));
 // 2) 칠한 겉판 (45° 베벨) — 바탕보다 조금 작게, 위에 얹음
 const top=toPlate(extr(hexShape(w*0.88,h*0.9,cut,taper),t*0.5,t*0.3));top.translate(t*0.55,0,0);const P=new T.Mesh(top,M.paint);G.add(P);
 // 3) 겹친 작은 판(아래쪽 층)
 if(layered){const s2=toPlate(extr(hexShape(w*0.7,h*0.38,0.3,0.9),t*0.35,t*0.2));s2.translate(t*1.2,-h*0.22,0);G.add(new T.Mesh(s2,M.paint));
  const sep=new T.Mesh(new T.BoxGeometry(t*0.2,t*0.25,w*0.62),M.rim);sep.position.set(t*1.25,-h*0.02,0);G.add(sep)}
 const fx=t*1.38;// 겉면 높이
 // 4) 볼트
 if(bolts){const bg=new T.CylinderGeometry(t*0.16,t*0.16,t*0.18,8);bg.rotateZ(Math.PI/2);for(const [y,z] of [[h*0.36,w*0.33],[h*0.36,-w*0.33],[h*0.06,w*0.36],[h*0.06,-w*0.36],[-h*0.4,w*0.26],[-h*0.4,-w*0.26]]){const m=new T.Mesh(bg,M.metal);m.position.set(fx,y,z);G.add(m)}}
 // 5) 통풍 슬릿
 for(let i=0;i<vents;i++){const m=new T.Mesh(new T.BoxGeometry(t*0.12,h*0.025,w*0.22),M.slit);m.position.set(fx,h*0.22-i*h*0.055,-w*0.12);G.add(m)}
 // 6) 주황 표식(빗금 3줄)
 if(decal)for(let i=0;i<3;i++){const m=new T.Mesh(new T.BoxGeometry(t*0.06,h*0.07,w*0.03),M.decal);m.position.set(fx+t*0.02,h*0.3,w*0.12+i*w*0.05);m.rotation.x=0.5;G.add(m)}
 // 7) 옆 고정 클립(위·아래, 양옆) + 뒷면 클립
 if(clips){for(const s of [-1,1])for(const y of [h*0.25,-h*0.25]){const c=new T.Mesh(new T.BoxGeometry(t*1.1,h*0.08,t*0.5),M.rim);c.position.set(t*0.4,y,s*(w*0.45+t*0.1));G.add(c);const k=new T.Mesh(new T.BoxGeometry(t*0.5,h*0.05,t*0.25),M.metal);k.position.set(t*0.9,y,s*(w*0.45+t*0.3));G.add(k)}
  for(const y of [h*0.25,-h*0.25]){const c=new T.Mesh(new T.BoxGeometry(t*0.9,h*0.09,w*0.3),M.rim);c.position.set(-t*0.4,y,0);G.add(c)}}
 // 8) 꺾인 윗면(fold 라디안): 위 가장자리에서 안쪽으로 꺾인 띠판 + 꺾임선 어두운 단
 if(fold){const fh=h*0.34;const pv=new T.Group();pv.position.set(t*0.55,h*0.45,0);pv.rotation.z=fold;G.add(pv);
  const fb=toPlate(extr(hexShape(w*0.92,fh,0.25,0.92),t*0.5,t*0.22));fb.translate(-t*0.1,fh*0.5,0);pv.add(new T.Mesh(fb,M.paint));
  const ln=new T.Mesh(new T.BoxGeometry(t*0.5,t*0.35,w*0.86),M.rim);ln.position.set(t*0.7,0,0);pv.add(ln);
  const bg=new T.CylinderGeometry(t*0.14,t*0.14,t*0.16,8);bg.rotateZ(Math.PI/2);const n=Math.max(2,Math.round(w/0.14));for(let i=0;i<n;i++){const m=new T.Mesh(bg,M.metal);m.position.set(t*0.72,fh*0.55,-w*0.4+i*w*0.8/(n-1));pv.add(m)}}
 // 9) 가로 보강 단(ribs 개수): 겉판 위 어두운 띠
 for(let i=0;i<ribs;i++){const y=-h*0.3+i*h*0.22;const m=new T.Mesh(new T.BoxGeometry(t*0.35,h*0.05,w*0.8),M.rim);m.position.set(t*1.3,y,0);G.add(m)}
 // 10) 아래 가장자리 볼트 줄(긴 판용)
 if(boltRow){const bg=new T.CylinderGeometry(t*0.15,t*0.15,t*0.18,8);bg.rotateZ(Math.PI/2);for(let i=0;i<boltRow;i++){const m=new T.Mesh(bg,M.metal);m.position.set(t*1.38,-h*0.36,-w*0.38+i*w*0.76/(boltRow-1));G.add(m)}}
 // 11) 재질별로 합치기(판 1장 = 메시 최대 5개, 그리기 횟수 절약). 판 그룹(armor_*)은 그대로라 판 단위로 떼어 낼 수 있음
 G.updateMatrixWorld(true);const by=new Map();G.traverse(m=>{if(m.isMesh){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(g)}});
 const R=new T.Group();R.name=name;for(const [mat,gs] of by){const mm=new T.Mesh(mergeGeometries(gs,false),mat);mm.name=name+'_'+mat.name.replace('armor_','')+'_part';R.add(mm)}
 return R}
