// 우리 부품 보정용 장갑 공용 도구. 좌표 = 게임 기준(옆 x, 위 y, 앞 z), 단위 = 바디 폭 1. 판의 바깥 = 법선 n
import * as T from 'three';import {ARMOR_MAT} from './armor-kit.js';
const V=(...a)=>new T.Vector3(...a),sr=(r,g,b)=>new T.Color().setRGB(r,g,b,T.SRGBColorSpace);
// 칠은 남색 계열을 지켜야 편 도색(team-paint.js)이 먹음. k = 밝기
const paint=(n,k)=>{const m=ARMOR_MAT.paint.clone();m.name=n;m.userData.k=k;return m},flat=(n,r,g,b,met=.3)=>new T.MeshStandardMaterial({name:n,color:sr(r,g,b),roughness:.5,metalness:met});
export const DK=paint('p_dark',.50),MD=paint('p_mid',1.42),LT=paint('p_light',.98);
export const EDGE=flat('f_edge',.46,.485,.54,.7),GUN=flat('f_gun',.17,.18,.205,.6),BLK=flat('f_blk',.045,.05,.065),STL=flat('f_steel',.36,.375,.41,.8),AMB=flat('f_amber',.92,.50,.12,.1);
export const GLD=flat('f_gold',.93,.60,.20,.7);
export const LIM=flat('f_lime',.66,.95,.14,.1),ORG=flat('f_orange',.98,.42,.12,.1);
export const GLO=new T.MeshStandardMaterial({name:'glow_cyan',color:0,emissive:sr(.38,.93,1),roughness:.4,metalness:0});
const uvf=(g,s=.62)=>{const P=g.attributes.position,N=g.attributes.normal,u=new Float32Array(P.count*2);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Math.abs(N.getX(i)),b=Math.abs(N.getY(i)),c=Math.abs(N.getZ(i));const [p,q]=b>=a&&b>=c?[x,z]:a>=c?[z,y]:[x,y];u[2*i]=.37+p*s;u[2*i+1]=.5+q*s}g.setAttribute('uv',new T.BufferAttribute(u,2));return g};
export const mesh=(g,m,p,r)=>{if(g.index)g=g.toNonIndexed();g.computeVertexNormals();const o=new T.Mesh(uvf(g),m);if(p)o.position.set(...p);if(r)o.rotation.set(...r);return o};
export const box=(P,w,h,d,m,p,r)=>{const o=mesh(new T.BoxGeometry(w,h,d),m,p,r);P.add(o);return o};
export function slab(pts,t,m,bev=.014){const P=T.ShapeUtils.area(pts.map(p=>new T.Vector2(...p)))<0?pts.slice().reverse():pts;bev=Math.min(bev,t*.45);const g=new T.ExtrudeGeometry(new T.Shape(P.map(p=>new T.Vector2(...p))),{depth:Math.max(.002,t-2*bev),bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:1});g.translate(0,0,-t/2+bev);return mesh(g,m)}
const cen=p=>{let a=0,x=0,y=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length],c=p[i][0]*q[1]-q[0]*p[i][1];a+=c;x+=(p[i][0]+q[0])*c;y+=(p[i][1]+q[1])*c}return[x/3/a,y/3/a]};
// 변마다 같은 폭 d 만큼 안으로(음수면 밖으로) 들인 윤곽
export function inset(p,d){const n=p.length,A=T.ShapeUtils.area(p.map(q=>new T.Vector2(...q)))>0?1:-1;return p.map((q,i)=>{const a=p[(i+n-1)%n],b=p[(i+1)%n];const e=(u,w)=>{const x=w[0]-u[0],y=w[1]-u[1],l=Math.hypot(x,y)||1;return[-y/l*A,x/l*A]};const m=e(a,q),k=e(q,b),dd=Math.max(.35,1+m[0]*k[0]+m[1]*k[1]);return[q[0]+(m[0]+k[0])/dd*d,q[1]+(m[1]+k[1])/dd*d]})}
const clip=(p,n,d)=>{const o=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=a[0]*n[0]+a[1]*n[1]-d,v=b[0]*n[0]+b[1]*n[1]-d;if(u>=0)o.push(a);if(u*v<0){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};
export const grp=(P,n,p=[0,0,0])=>{const g=new T.Group();g.name=n;g.position.set(...p);P.add(g);return g};
// 겹장갑 한 장: 검은 뒤판 + 밝은 테 + 어두운 판 + 갈라진 안판. pts = 판 위 좌표(오른쪽 u, 위 v)
export function plate(P,name,c,n,up,pts,o={}){const g=grp(P,name,c),t=o.t||.05,N=V(...n).normalize(),U=V(...up),y=U.addScaledVector(N,-U.dot(N)).normalize(),x=y.clone().cross(N);g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,N));if(o.flip)pts=pts.map(([a,b])=>[-a,b]);
 const add=(q,z)=>{q.position.z=z;g.add(q)};add(slab(inset(pts,.012),t*.7,BLK,0),-t*.35);add(slab(inset(pts,-(o.rim||.005)),t*.42,o.e||EDGE,0),0);add(slab(inset(pts,.004),t,o.m||DK,.013),t*.20);
 if(o.two){add(slab(inset(pts,.02),.02,MD,.006),-t*.7-.008);const [a,b]=o.two;const L=Math.hypot(b[0]-a[0],b[1]-a[1]),f=o.flip?-1:1;box(g,L,.022,.016,GLO,[f*(a[0]+b[0])/2,(a[1]+b[1])/2,-t*.7-.020],[0,0,Math.atan2(b[1]-a[1],f*(b[0]-a[0]))])}
 if(o.in!==0){const p=inset(pts,o.in||.034),k=cen(p),an=(o.a??.5)*(o.flip?-1:1),m=[Math.cos(an),Math.sin(an)],d=k[0]*m[0]+k[1]*m[1]+(o.cut||0);const A=o.whole?p:clip(p,m,d+.007),C=o.whole?[]:clip(p,[-m[0],-m[1]],-d+.007);
  if(A.length>2)add(slab(A,.022,o.m2||MD,.007),t*.70+.007);if(C.length>2)add(slab(C,.016,o.m3||LT,.006),t*.70+.004);const top=t*.70+.018;
  if(o.vent&&A.length>2){const v=cen(A);for(let i=-1;i<2;i++){const s=box(g,o.vent,.009,.006,BLK,[v[0],v[1]+i*.021,top])}}
  if(o.haz&&C.length>2){const v=cen(C);for(let i=-1;i<2;i++)box(g,.011,.032,.006,AMB,[v[0]+i*.021,v[1],top-.004],[0,0,-.45])}}
 if(o.bolt!==0)for(const [a,b] of inset(pts,.020)){const q=new T.ConeGeometry(.0125,.011,4,1,true);q.rotateX(Math.PI/2);const s=mesh(q,STL,[a,b,t*.70+.005]);g.add(s)}
 if(o.glow){const [a,b,w=.023]=o.glow,A=V(o.flip?-a[0]:a[0],a[1],0),B=V(o.flip?-b[0]:b[0],b[1],0),L=A.distanceTo(B),r=Math.atan2(B.y-A.y,B.x-A.x),m=A.clone().add(B).multiplyScalar(.5),z=t*.70+.012;box(g,L+.026,w*1.9,.020,BLK,[m.x,m.y,z],[0,0,r]);box(g,L,w,.020,GLO,[m.x,m.y,z+.006],[0,0,r])}
 return g}
export const cyl=(P,r,h,m,p,ax='y',n=12,r2=r)=>{const g=new T.CylinderGeometry(r2,r,h,n);if(ax==='z')g.rotateX(Math.PI/2);if(ax==='x')g.rotateZ(Math.PI/2);const o=mesh(g,m,p);P.add(o);return o};
export const rod=(P,a,b,r,m,n=10)=>{const A=V(...a),C=V(...b),o=mesh(new T.CylinderGeometry(r,r,A.distanceTo(C),n),m);o.position.copy(A).add(C).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),C.sub(A).normalize());P.add(o);return o};
export const ram=(P,a,b,r)=>{const m=a.map((v,i)=>v+(b[i]-v)*.55);rod(P,a,m,r,GUN);rod(P,m,b,r*.6,STL)};
// 앞뒤(z)로 이어진 각기둥: 단면 [[z,[x,y]...]]
export function hull(P,pts,m){// 볼록 덩어리는 옆모습 윤곽(z,y)을 폭 w 로 밀어서 만듦
 const {side,w,x=0,bev=.014}=pts;const o=slab(side.map(([z,y])=>[z,y]),w,m,bev);o.rotation.y=-Math.PI/2;o.position.x=x;P.add(o);return o}

// 관절 n에 붙는 판 묶음 / 게임 좌표로 판 달기
export const JP=(G,n,j,p)=>{const g=grp(G,n,p);g.userData.j=j;return g};
export const at=(g,c,n,up,pts,o)=>plate(g,'l',c.map((v,i)=>v-g.position.getComponent(i)),n,up,pts,o);
// 칼날: 옆모습(앞뒤 z, 위 y) 윤곽 + 테 + 빛 줄. x = 자리, ry = 바깥으로 벌림(p 를 축으로)
export function fin(g,pts,{x=0,t=.036,e=EDGE,w=.018,m=DK,glow,gm=GLO,ry=0,p}={}){const H=new T.Group(),o0=p||pts[0];H.position.set(x-g.position.x,o0[1]-g.position.y,o0[0]-g.position.z);H.rotation.y=ry;g.add(H);const I=new T.Group();I.rotation.y=-Math.PI/2;H.add(I);const q=pts.map(([z,y])=>[z-o0[0],y-o0[1]]);I.add(slab(q,t,m,.008));I.add(slab(inset(q,-w),t*.45,e,0));
 if(glow){const [a,b,k=.024]=glow,L=Math.hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[1]-a[1],b[0]-a[0]);box(I,L,k,t*1.4,gm,[(a[0]+b[0])/2-o0[0],(a[1]+b[1])/2-o0[1],0],[0,0,r])}return H}
// 축 둘레 칼날: c = 축 위의 점, ax = 축 방향, ang = 각도, pts = [축 방향, 반지름]
export function radial(g,c,ax,ang,pts,{t=.03,e=EDGE,w=.012,m=DK,glow,gm=GLO}={}){const H=new T.Group(),A=V(...ax).normalize(),X=V(1,0,0),Y=A.clone().cross(X).normalize();H.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,A));H.position.set(...c).sub(g.position);g.add(H);const R=new T.Group();R.rotation.z=ang;H.add(R);const S=new T.Group();S.rotation.y=-Math.PI/2;R.add(S);S.add(slab(pts,t,m,.007));S.add(slab(inset(pts,-w),t*.45,e,0));
 if(glow){const [a,b,k=.02]=glow,L=Math.hypot(b[0]-a[0],b[1]-a[1]);box(S,L,k,t*1.45,gm,[(a[0]+b[0])/2,(a[1]+b[1])/2,0],[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])])}return R}
export const ring=(g,c,r,k,m,ax='z',n=12)=>{const q=new T.TorusGeometry(r,k,4,n);if(ax==='x')q.rotateY(Math.PI/2);if(ax==='y')q.rotateX(Math.PI/2);const o=mesh(q,m,c.map((v,i)=>v-g.position.getComponent(i)));g.add(o);return o};
// 빛나는 육각 동력핵
export function core(G,c,k=1,rx=.08,ry=0,name='armor_core',arms=1){const R=grp(G,name,c);R.rotation.set(rx,ry,0);const hx=r=>[0,1,2,3,4,5].map(i=>{const a=Math.PI/6+i*Math.PI/3;return[Math.cos(a)*r*k,Math.sin(a)*r*k]});
 for(const [r,t,z,m] of [[.150,.05,-.01,EDGE],[.138,.05,.008,DK],[.108,.05,.022,GLD],[.092,.05,.028,BLK],[.074,.04,.040,GLO]]){const q=slab(hx(r),t*k,m,.008);q.position.z=z*k;R.add(q)}for(let i=0;i<3;i++)box(R,.150*k,.012,.012,BLK,[0,0,.062*k],[0,0,i*Math.PI/3+Math.PI/6]);
 if(arms)for(const s of [1,-1]){const q=slab([[.10,.03],[.36,.150],[.375,.108],[.12,-.03]].map(([x,y])=>[s*x*k,y*k]),.03,GLD,.006);q.position.set(0,.02*k,.012);q.rotation.y=s*.36;R.add(q)}return R}
