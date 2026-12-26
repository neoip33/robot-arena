/* 효과 파일(탄·피격·옥상 등)에 전투 장면의 손잡이를 넘기는 곳. 넘기는 함수가 모두 읽힌 뒤여야 해서 맨 뒤
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
{const kit={L3,get B(){return B3},get Q(){return QUAL3}};window.BLAST3&&BLAST3.init(kit)}
if(window.AMMO3)AMMO3.init({L3,get B(){return B3},get Q(){return QUAL3},get A(){return P3A},get S(){return P3S},part3,partPoint,slotMeshes,listPlates,nodeOff3,boom3,chips3,scorch3,phyBlast3,light3,stop3,snd:(k,w,o)=>SND.play(k,{pan:pan3(w),...o})});
if(window.TANK3)TANK3.point=partPoint;if(window.LIVE3)LIVE3.init({L3,partPoint,part3,light3,get A(){return P3A}});
if(window.ROOF3)ROOF3.init({T,SC3,get B(){return B3},smoke3,burst3,float3,snd:(k,w,o)=>SND.play(k,{pan:pan3(w),...o})});
if(window.HITFX)HITFX.init({L3,get B(){return B3},get Q(){return QUAL3},partPoint,slotMeshes,scorch3,light3,stop3,snd:(k,w,o)=>SND.play(k,{pan:pan3(w),...o})});
