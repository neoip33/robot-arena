/* 피격 경보 (2026-12-25 윤호 "경보만 넣자"): 내 기체를 겨눈 미사일·지원 사격이 날아올 때 낮고 거친 버저.
   소리만 냄. 계산(battle-sim.js)의 shot{who,kind:'미사일'}·support{foe,arrive}를 읽기만 하고 승패 숫자는 안 건드림.
   시험장은 단추 '피격 경보', 3탄은 lab-in-trial.js의 alarm('새 기능' 창)으로 켜고 끔. 주소 &alarm=0이면 둘 다 꺼짐. 소리는 tools/sound/build_kit11.py */
(function(){
const Q=location.search,CFG={on:/[?&]alarm=1/.test(Q)||(/[?&]lab\b/.test(Q)&&!/[?&]alarm=0/.test(Q)),
 volley:1.2,     // 앞 미사일에서 이만큼(전투 시간, 초) 지나야 새 일제사격으로 봄
 rest:3,         // 경보와 경보 사이 최소 간격(실제 시간, 초)
 lead:1.7};      // 지원 사격이 떨어지기 몇 초 전에 울림(포탄 떨어지는 소리는 1초 전부터)
let S0=null,ev=0,last=-9,heard=-1e9,sup=null;
const snd=(k,o)=>{const S=window.SND;if(S&&S.play)S.play(k,o)};
const pan=(b,w)=>{const R=b.R&&b.R[w],C=window.RA&&RA.SIM&&RA.SIM.C;return R&&C?Math.max(-1,Math.min(1,R.mirror.position.x/(C.arena/2*.41))):0};
function ring(k,o){const n=performance.now();if(n-heard<CFG.rest*1000)return;heard=n;snd(k,o)}
function tick(b){const S=b&&b.S;if(!S||!S.events)return;
 if(S!==S0){S0=S;ev=0;last=-9;sup=null}
 for(;ev<S.events.length;ev++){const e=S.events[ev];
  if(e.type==='shot'&&e.kind==='미사일'&&e.who==='B'&&!e.bust&&!e.free){const fresh=e.t-last>CFG.volley;last=e.t;if(CFG.on&&fresh&&!b.cine)ring('alarm.lock',{pan:pan(b,'B')})}
  else if(e.type==='support'&&e.foe==='A'&&sup!==e.t){sup=e.t;if(CFG.on)ring('alarm.support',{delay:Math.max(.15,(e.arrive-S.time)/(b.speed||1)-CFG.lead)})}}}
window.ALARM3={CFG,tick,test(){heard=-1e9;snd('alarm.lock');snd('alarm.support',{delay:.9})}};
})();
