/* 이번 판 핵심 승패 요인 한 줄(3탄·시험장, 2026-12-24 윤호 "이번 판 핵심 승패 요인 1줄 요약, 예: 랜스 돌진으로 정면 돌파").
   이긴 쪽이 실제로 준 피해를 까닭별로 나눠, 위에서부터 조건이 맞는 첫 줄만 씀. 전투 기록(S.events)만 읽고 계산은 건드리지 않음.
   쓰는 법: K = newKey(), 1대1이 끝날 때마다 keyTally(K, S), 결과 화면에서 keyLine(K, 이겼나) → { t: 문장, top: 특별한 까닭인지 } 또는 null
   새 무기의 까닭은 RULE에 한 줄 더하면 됨 */
import { newRep, repTally, topOf, nm, REP_CSS } from './battle-report.js';   // 그 아래 전투 결과 보고 카드
export { putReport } from './battle-report.js';
const ro = n => { const c = (n.charCodeAt(n.length - 1) - 44032) % 28; return n + (c > 0 && c !== 8 ? '으로' : '로'); };   // 받침에 맞춘 '로/으로'
const side = () => ({ dmg: 0, front: 0, flank: 0, by: {}, lance: 0, lanceFront: 0, storm: 0, roof: 0, melt: 0, meltPen: 0, acid: 0, acidPen: 0, block: 0, hits: 0, boom: 0 });
export const newKey = () => ({ A: side(), B: side(), rep: newRep() });
export function keyTally(K, S) {
  repTally(K.rep, S);
  K.A.boom = K.B.boom = 0;   // 자폭으로 갈린 것은 마지막 1대1일 때만 까닭이 됨
  const up = { A: 0, B: 0 }, melted = { A: {}, B: {} }, sour = { A: {}, B: {} };   // up: 지금 옥상에 있는지 · melted·sour: 그 쪽이 상대의 어느 부위를 녹였는지
  for (const e of S.events) {
    const me = e.who, k = K[me], foe = me === 'A' ? 'B' : 'A';
    if (e.type === 'roofOn') up[me] = 1; else if (e.type === 'roofDown' || e.type === 'roofFall') up[me] = 0;
    else if (e.type === 'ammoFx' && e.fx === 'melt') { K[foe].acid += e.val || 0; sour[foe][e.part] = 1; }   // ammoFx의 who는 맞은 쪽
    else if (e.type === 'support') { const n = e.dmg || 0; k.dmg += n; k.by['지원 사격'] = (k.by['지원 사격'] || 0) + n; }
    else if (e.type === 'boom' && S.boomWin === me) k.boom = 1;
    if (e.type !== 'shot') continue;
    const n = e.dmg || 0; if (e.melt) { k.melt += e.melt; melted[me][e.part] = 1; }
    if (/pen|bounce|chem|block/.test(e.res)) k.hits++; if (e.res === 'block') { K[foe].block++; continue; } if (!/pen|bounce|chem/.test(e.res) || !n) continue;
    const g = S[me].guns.find(q => q.part === e.gun), name = (g && PARTN.plain(g.w.name)) || { 소구경: '기관포', 대구경: '대구경 포', 근접: '근접 무기', 미사일: '미사일' }[e.kind] || '화학 무기';
    k.dmg += n; k.by[name] = (k.by[name] || 0) + n; if (e.side === '정면') k.front += n; else if (e.side) k.flank += n;
    if (e.lance) { k.lance += n; if (e.side === '정면') k.lanceFront += n; } if (e.storm) k.storm += n; if (up[me]) k.roof += n;
    if (e.res === 'pen') { if (melted[me][e.part]) k.meltPen += n; if (sour[me][e.part]) k.acidPen += n; }
  }
  return K;
}
const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
// [조건(이긴 쪽 w, 진 쪽 l), 이겼을 때 문장, 졌을 때 문장]
const RULE = [
  [w => w.boom, () => '자폭 돌진으로 상대와 함께 파괴', () => '상대의 자폭 돌진에 함께 파괴'],
  [w => w.melt >= 20 && w.meltPen >= w.dmg * .3, w => `플라즈마로 장갑 ${Math.round(w.melt)}mm를 녹이고 격파`, w => `상대 플라즈마에 장갑 ${Math.round(w.melt)}mm가 녹아 관통당함`],
  [w => w.lance >= w.dmg * .3, w => w.lanceFront >= w.lance * .5 ? '랜스 돌진으로 정면 돌파' : '랜스 돌진으로 옆과 뒤를 관통', () => '상대의 랜스 돌진에 관통당함'],
  [w => w.storm >= w.dmg * .3, w => `앵커 록 '강철 폭우'로 격파(피해의 ${pc(w.storm, w.dmg)}%)`, w => `상대의 '강철 폭우'에 격파당함(받은 피해의 ${pc(w.storm, w.dmg)}%)`],
  [w => w.roof >= w.dmg * .35, w => `옥상을 차지하고 사격해 승리(피해의 ${pc(w.roof, w.dmg)}%)`, w => `옥상을 차지한 상대의 사격에 격파당함(받은 피해의 ${pc(w.roof, w.dmg)}%)`],
  [w => w.acid >= 20 && w.acidPen >= w.dmg * .3, w => `부식액으로 장갑 ${Math.round(w.acid)}mm를 녹이고 격파`, w => `상대 부식액에 장갑 ${Math.round(w.acid)}mm가 녹아 관통당함`],
  [w => w.flank >= w.dmg * .5, w => `장갑이 얇은 옆과 뒤를 노려 격파(피해의 ${pc(w.flank, w.dmg)}%)`, w => `장갑이 얇은 옆과 뒤를 공격당함(받은 피해의 ${pc(w.flank, w.dmg)}%)`],
  [(w, l) => w.block >= 8 && w.block >= l.hits * .35, w => `방패로 ${w.block}발을 막아 내고 승리`, w => `상대 방패에 ${w.block}발이 막힘. 하체나 옆을 노리세요`]];
export function keyLine(K, won) {
  const w = K[won ? 'A' : 'B'], l = K[won ? 'B' : 'A'], r = RULE.find(q => (w.dmg > 0 || w.boom) && q[0](w, l)); if (r) return { t: r[won ? 1 : 2](w, l), top: true };
  const T = topOf(K.rep, won ? 'A' : 'B'); if (!T) return null; const n = nm(T.name), s = T.pc;   // 아래 결과 보고 카드와 같은 이름, 같은 숫자
  if (s >= 99) return { t: won ? `${ro(n)} 피해 전부를 입혀 승리` : `상대 ${n}에 격파당함`, top: false };
  return { t: won ? `${ro(n)} 피해의 ${s}%를 입혀 승리` : `가장 큰 피해: 상대 ${n}(받은 피해의 ${s}%)`, top: false };
}
/** 결과 화면 맨 위의 한 줄 */
export const keyHTML = (t, won) => t ? `<div class="why key${won ? '' : ' bad'}"><b>${won ? '승리 요인' : '패배 요인'}</b><span>${t}</span></div>` : '';
/** 큰 단추와 한 줄의 모양(3탄 결과 화면·시험장 끝 화면이 같이 씀) */
export const KEY_CSS = REP_CSS + `
html.s3 #b3end .why.key{padding:11px 22px 11px 12px;font-size:20px}html.s3 #b3end .why.key b{font-size:14px;padding:4px 11px}html.s3 #b3end .why.bad{border-color:#7a3a36;background:rgba(52,20,22,.92)}html.s3 #b3end .why.bad b{background:#ff7a6a;color:#1c0604}
html.s3 #b3end .rs .row{flex-wrap:nowrap;justify-content:center}html.s3 #b3end .rs .row button{min-width:210px;min-height:60px;font-size:19px;white-space:nowrap}html.s3 #b3end .rs .row .go,html.s3 #b3end .rs .row .big{border:1px solid #f2b134;background:#f2b134;color:#14100a;font-weight:700}
html.s3 body.land #b3end .rs .rsRec{display:none}html.s3 body.land #b3end .why.key{margin:0 0 6px;padding:5px 14px 5px 7px;font-size:17px}html.s3 body.land #b3end .rs .row button{min-width:190px;min-height:54px;font-size:18px}
@media (max-width:760px){html.s3 #b3end .why.key{font-size:15px;padding:7px 12px 7px 8px}html.s3 body:not(.land) #b3end .rs .row{flex-wrap:wrap}html.s3 body:not(.land) #b3end .rs .row button{min-width:0;flex:1 1 40%;font-size:16px;min-height:54px}}`;
