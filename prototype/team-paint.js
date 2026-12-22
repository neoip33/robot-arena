// 편 구분 도색 (텍스처 추가 없음, 셰이더에서 칠 영역만 색 바꿈) — 2026-12-22 모델링 스레드
// 사용: import {applyTeamPaint} from './team-paint.js'; applyTeamPaint(robotRoot,'enemy');
//  - 만화풍(MeshToonMaterial)으로 재질을 바꾸는 경우, 바꾼 "뒤에" 부를 것
//  - 기본은 재질을 복제(같은 GLB를 두 편이 같이 써도 안 섞임). 이미 로봇마다 새 재질이면 {clone:false}
//  - 앞에 걸린 onBeforeCompile(예: 다리 흔들기)은 먼저 실행하고 이어 붙임. 뒤에 거는 코드도 앞 것을 이어 불러야 함
// 칠 영역 판정: 기본 색 화소(sRGB)가 남색 계열(색상 185~270°, 채도 0.14 이상)이면 칠, 건메탈·맨 금속·호박색 표식은 그대로
// 텍스처 없는 재질(코드 장갑판 armor_paint 등)은 색이 남색이면 같은 밝기 비율로 편 색. 발광은 청록만 편 강조색으로(렌즈 호박색 유지)
import * as T from 'three';
export const TEAM={
 ally :{paint:[0.146,0.182,0.259],accent:[0.10,0.85,0.90],name:'내 편 남색+청록'},
 enemy:{paint:[0.25,0.095,0.085],accent:[1.00,0.22,0.12],name:'상대 검붉은색+적색'},
 // 체험판 판마다 다른 상대(spec.livery): 판1 순찰조는 위의 검붉은색
 enemy2:{paint:[0.33,0.225,0.075],accent:[1.00,0.70,0.15],name:'판2 종지기 청동색+호박색'},
 enemy3:{paint:[0.235,0.095,0.32],accent:[1.00,0.20,0.85],name:'판3 어둑시니 먹보라+자홍색'},
};
const NAVY_LUM=0.146*0.3+0.182*0.59+0.259*0.11;
const HSV=`vec3 tp_hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);float e=1.0e-10;return vec3(abs(q.z+(q.w-q.y)/(6.*d+e)),d/(q.x+e),q.x);}
uniform vec3 tpPaint;uniform vec3 tpBase;uniform vec3 tpAccent;uniform float tpOn;`;
const MAPF=`#include <map_fragment>
  {vec3 dk=min(diffuse/max(tpBase,vec3(1e-3)),vec3(1.));   // 파손 그을림(재질 색을 어둡게 한 만큼)은 칠을 바꾼 뒤에 곱함: 밝기 상한에 묻히지 않게
   vec3 c=diffuseColor.rgb/max(dk,vec3(1e-3));vec3 cs=pow(max(c,vec3(0.)),vec3(1./2.2));vec3 hs=tp_hsv(cs);float hue=hs.x*360.;
   float w=smoothstep(0.14,0.24,hs.y)*smoothstep(185.,200.,hue)*(1.-smoothstep(255.,270.,hue));
   float lum=dot(cs,vec3(0.3,0.59,0.11));vec3 nc=pow(clamp(tpPaint*clamp(lum/${NAVY_LUM.toFixed(4)},0.,2.4),0.,1.),vec3(2.2));
   diffuseColor.rgb=mix(c,nc,w*tpOn)*dk;}`;
const EMF=`#include <emissivemap_fragment>
  {vec3 e=totalEmissiveRadiance;float mx=max(e.r,max(e.g,e.b));if(mx>0.02){vec3 hs=tp_hsv(pow(e/mx,vec3(1./2.2)));float hue=hs.x*360.;
   float w=smoothstep(0.25,0.4,hs.y)*smoothstep(160.,175.,hue)*(1.-smoothstep(215.,230.,hue));
   totalEmissiveRadiance=mix(e,pow(tpAccent,vec3(2.2))*mx,w*tpOn);}}`;
const isNavy=col=>{const c=col.clone().convertLinearToSRGB(),hsl={};c.getHSL(hsl);const h=hsl.h*360,mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b);return h>185&&h<270&&(mx-mn)/(mx+1e-6)>0.14};
export function patchMaterial(mat,team,{clone=true}={}){
 const t=typeof team==='string'?TEAM[team]:team;const m=clone?mat.clone():mat;m.userData.team=t;
 if(!m.map){if(m.color&&isNavy(m.color)){const c=m.color.clone().convertLinearToSRGB();const k=Math.min(2.4,(c.r*0.3+c.g*0.59+c.b*0.11)/NAVY_LUM);m.color.setRGB(...t.paint.map(v=>Math.min(1,v*k)),T.SRGBColorSpace)}return m}
 const base=new T.Vector3(m.color.r,m.color.g,m.color.b),prev=m.onBeforeCompile,prevKey=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):()=>'';
 m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);
  sh.uniforms.tpBase={value:base};sh.uniforms.tpPaint={value:new T.Vector3(...t.paint)};sh.uniforms.tpAccent={value:new T.Vector3(...t.accent)};sh.uniforms.tpOn={value:1};
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+HSV).replace('#include <map_fragment>',MAPF).replace('#include <emissivemap_fragment>',EMF)};
 m.customProgramCacheKey=()=>prevKey()+'|tp_'+t.paint.join()+t.accent.join();m.needsUpdate=true;
 return m}
export function applyTeamPaint(root,team,opt={}){const cache=new Map();
 root.traverse(o=>{if(!o.isMesh||o.userData.outline||(o.material&&o.material.side===T.BackSide&&o.material.isMeshBasicMaterial))return;
  const one=mat=>{if(!cache.has(mat))cache.set(mat,patchMaterial(mat,team,opt));return cache.get(mat)};
  o.material=Array.isArray(o.material)?o.material.map(one):one(o.material)});return root}
