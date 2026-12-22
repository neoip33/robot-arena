// 장갑판 모듈 (STANDARD.md 11장 기준: 각진 두꺼운 판, 45° 경사 베벨, 육각 윤곽, 어두운 테두리 단·뒷면 프레임, 옆 고정 클립, 볼트, 통풍 슬릿, 주황 표식)
// 좌표: 바깥면 +x, 위 +y, 폭 z. 원점 = 판 뒷면 가운데. makeArmorPlate({w,h,t,...}) → THREE.Group (이름 armor_*)
import * as T from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const sc=(r,g,b)=>new T.Color().setRGB(r,g,b,T.SRGBColorSpace);
// 도장 질감(512px 1장, 코드로 그림): 왼쪽 0~0.75 = 평평한 면(얼룩·흘러내린 때·잔긁힘), 오른쪽 0.78~1 = 모서리(닳아 밝고 군데군데 벗겨짐)
function paintMap(){let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 g.fillStyle='rgb(44,56,80)';g.fillRect(0,0,512,512);
 for(let i=0;i<260;i++){const x=R()*400,y=R()*512,r=12+R()*46,d=R()<.5,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,d?'rgba(26,33,50,.16)':'rgba(72,90,126,.14)');gr.addColorStop(1,'rgba(44,56,80,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<46;i++){const x=R()*384,y=R()*460,h=20+R()*80,gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'rgba(24,28,38,.30)');gr.addColorStop(1,'rgba(24,28,38,0)');g.fillStyle=gr;g.fillRect(x,y,1+R()*4,h)}
 for(let i=0;i<70;i++){g.strokeStyle=R()<.7?'rgba(110,128,160,.35)':'rgba(18,24,38,.4)';g.lineWidth=.6+R()*.8;const x=R()*380,y=R()*512,a=(R()-.5)*1.2+(R()<.3?1.57:0),l=6+R()*26;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
 for(let i=0;i<34;i++){g.fillStyle='rgba(112,114,118,.75)';g.beginPath();const x=R()*380,y=R()*512;for(let k=0;k<6;k++)g.lineTo(x+(R()-.5)*7,y+(R()-.5)*5);g.fill()}
 g.fillStyle='rgb(52,65,92)';g.fillRect(392,0,120,512);
 for(let i=0;i<110;i++){g.fillStyle=R()<.28?'rgba(128,130,134,.85)':'rgba(50,62,88,.6)';g.beginPath();const x=396+R()*116,y=R()*512,w=4+R()*12;for(let k=0;k<7;k++)g.lineTo(x+(R()-.5)*w,y+(R()-.5)*w*1.6);g.fill()}
 const t=new T.CanvasTexture(c);t.name='armor_paint_basecolor';t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.flipY=false;t.userData.mimeType='image/jpeg';return t}
let uvSeed=1;const rnd=()=>(uvSeed=(uvSeed*16807)%2147483647)/2147483647;
// 도장 판의 UV: 바깥·안쪽 평면은 판 좌표 그대로(1단위=512px), 꺾인 모서리는 닳은 칸으로
function paintUV(g){const P=g.attributes.position,N=g.attributes.normal,u=new Float32Array(P.count*2);g.computeBoundingBox();const b=g.boundingBox,wz=b.max.z-b.min.z,hy=b.max.y-b.min.y,k=Math.min(1,.74/Math.max(wz,1e-6)),ou=rnd()*Math.max(0,.74-wz*k),ov=rnd();
 for(let i=0;i<P.count;i++){const f=Math.abs(N.getX(i))>.96;const z=P.getZ(i)-b.min.z,y=b.max.y-P.getY(i);if(f){u[i*2]=ou+z*k;u[i*2+1]=ov+y}else{u[i*2]=.80+.18*((P.getX(i)-b.min.x)/(b.max.x-b.min.x));u[i*2+1]=ov+(y+z)*1.0}}
 g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
export const ARMOR_MAT={
 paint:new T.MeshStandardMaterial({name:'armor_paint',map:paintMap(),roughness:.55,metalness:.2}),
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
 if(bolts){const bg=new T.CylinderGeometry(t*0.16,t*0.16,t*0.18,8);bg.rotateZ(Math.PI/2);const bi=cut>=0.28?0.25:0.33;for(const [y,z] of [[h*0.36,w*bi],[h*0.36,-w*bi],[h*0.06,w*0.36],[h*0.06,-w*0.36],[-h*0.38,w*0.24*taper],[-h*0.38,-w*0.24*taper]]){const m=new T.Mesh(bg,M.metal);m.position.set(fx,y,z);G.add(m)}}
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
  const bg=new T.CylinderGeometry(t*0.14,t*0.14,t*0.16,8);bg.rotateZ(Math.PI/2);const n=Math.max(2,Math.round(w/0.14));for(let i=0;i<n;i++){const m=new T.Mesh(bg,M.metal);m.position.set(t*0.72,fh*0.55,-w*0.32+i*w*0.64/(n-1));pv.add(m)}}
 // 9) 가로 보강 단(ribs 개수): 겉판 위 어두운 띠
 for(let i=0;i<ribs;i++){const y=-h*0.3+i*h*0.22;const m=new T.Mesh(new T.BoxGeometry(t*0.35,h*0.05,w*0.8),M.rim);m.position.set(t*1.3,y,0);G.add(m)}
 // 10) 아래 가장자리 볼트 줄(긴 판용)
 if(boltRow){const bg=new T.CylinderGeometry(t*0.15,t*0.15,t*0.18,8);bg.rotateZ(Math.PI/2);for(let i=0;i<boltRow;i++){const m=new T.Mesh(bg,M.metal);m.position.set(t*1.38,-h*0.36,-w*0.38+i*w*0.76/(boltRow-1));G.add(m)}}
 // 11) 재질별로 합치기(판 1장 = 메시 최대 5개, 그리기 횟수 절약). 판 그룹(armor_*)은 그대로라 판 단위로 떼어 낼 수 있음
 G.updateMatrixWorld(true);const by=new Map();G.traverse(m=>{if(m.isMesh){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();if(m.material===ARMOR_MAT.paint)paintUV(g);else if(g.attributes.uv)g.deleteAttribute('uv');g.applyMatrix4(m.matrixWorld);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(g)}});
 const R=new T.Group();R.name=name;for(const [mat,gs] of by){const mm=new T.Mesh(mergeGeometries(gs,false),mat);mm.name=name+'_'+mat.name.replace('armor_','')+'_part';R.add(mm)}
 return R}

// 임의 메시 묶음을 재질별로 합침(궤도 조각 등에 사용)
export function mergeByMat(G,name){G.updateMatrixWorld(true);const by=new Map();G.traverse(m=>{if(m.isMesh){const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();if(m.material===ARMOR_MAT.paint)paintUV(g);else if(g.attributes.uv)g.deleteAttribute('uv');g.applyMatrix4(m.matrixWorld);(by.get(m.material)||by.set(m.material,[]).get(m.material)).push(g)}});
 const R=new T.Group();R.name=name;for(const [mat,gs] of by){const mm=new T.Mesh(mergeGeometries(gs,false),mat);mm.name=name+'_'+mat.name.replace('armor_','')+'_part';R.add(mm)}return R}
