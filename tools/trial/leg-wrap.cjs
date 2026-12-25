// 하체 피해 출처 기록 감싸개: REAL=prototype/battle-sim.js 경로, SIM_PATH=이 파일로 trial-wide-measure.mjs N good legsrc
const SIM=require(process.env.REAL);const st=SIM.step;
SIM.step=function(S,dt){const n0=S.events.length,h0={A:S.A.hp.legs,B:S.B.hp.legs},p0={};for(const k of['A','B']){p0[k]={...S[k].hp};}
 const r=st.apply(this,arguments);
 const L=S._lg||(S._lg={A:{src:{},brk:null,first:null},B:{src:{},brk:null,first:null}});
 for(const k of['A','B']){const me=S[k],o=L[k],loss=h0[k]-Math.max(0,me.hp.legs);
  if(o.first==null)for(const p in me.hp){if(p0[k][p]>0&&me.hp[p]<=0&&me.max[p]>0){o.first=p.startsWith('weapon')?'무기':p==='legs'?'하체':p==='body'?'바디':p==='head'?'머리':p==='shield'?'방패':p;break;}}
  if(o.brk==null&&h0[k]>0&&me.hp.legs<=0)o.brk=S.time;
  if(loss<=0)continue;let att=0;const foe=k==='A'?'B':'A';
  for(let i=n0;i<S.events.length;i++){const e=S.events[i];if(e.who!==foe)continue;
   if(e.type==='shot'&&e.part==='legs'&&e.dmg>0){const key=(e.storm?'강철 폭우 ':'')+e.kind+' 직격';o.src[key]=(o.src[key]||0)+e.dmg;att+=e.dmg;}
   if(e.type==='shot'&&e.blast&&e.blast.hit&&e.blast.hit.includes(k)&&e.blast.dmg){const key=(e.storm?'강철 폭우 ':'')+e.kind+' 폭발';o.src[key]=(o.src[key]||0)+e.blast.dmg;att+=e.blast.dmg;}
   if(e.type==='support'&&e.part==='legs'&&e.dmg>0){o.src['지원']=(o.src['지원']||0)+e.dmg;att+=e.dmg;}}
  if(loss-att>.5)o.src['그 밖(과적·불·충격 등)']=(o.src['그 밖(과적·불·충격 등)']||0)+(loss-att);}
 return r;};
module.exports=SIM;
