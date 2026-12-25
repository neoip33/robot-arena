/* 이긴 이유 한 줄(docs/TRIAL-v0.md 11장): 한 판 동안 내 1대1 전부의 전투 기록을 합친 뒤, 아래 표를 위에서부터 보고 조건이 맞는 첫 줄만 띄움.
   지어낸 문구 없음 — 문장 속 숫자는 모두 기록이나 부품 값에서 읽음 */
export const newWhy = () => ({ bigHit: 0, bigPen: 0, bigFront: 0, bigMm: 0, hits: 0, pens: 0, flank: 0, eHits: 0, ePens: 0, eShots: 0, dodge: 0, perfect: 0, chance: 0, fin: 0, twin: 0, over: 0 });
export function tally(W, S) {   // 1대1 하나가 끝날 때마다 부름
  const A = S.A, s = A.st;
  for (const e of S.events) {
    if (e.who !== 'A') continue;
    if (e.type === 'shot' && e.kind === '대구경' && (e.res === 'pen' || e.res === 'bounce')) { W.bigHit++; if (e.res === 'pen') { W.bigPen++; if (e.part === 'body' && e.side === '정면') W.bigFront++; } }
    if (e.type === 'ultHit' && e.fin) W.fin++;
  }
  for (const g of A.guns) if (g.w && g.w.kind === '대구경') W.bigMm = Math.round(g.w.pen[0]);
  W.hits += s.hits; W.pens += s.pens; W.flank += s.flank || 0; W.eHits += s.enemyHits; W.ePens += s.enemyPens; W.eShots += s.enemyShots; W.dodge += s.iDodged; W.perfect += s.perfect || 0; W.chance += s.chanceHits || 0;
  if (A.guns.length >= 2) W.twin++; if (A.ld.over > 0) W.over++; return W;
}
const pc = (a, b) => b ? Math.round(a / b * 100) : 0;
// [이름, 조건, 문장]. m = 바디 장갑 값(front·side·back mm), fast = 우리 팀에 이족이 있음
const WHY = [
  ['대구경 관통', w => w.bigHit >= 4 && w.bigPen / w.bigHit >= .7 && w.bigFront > 0, (w, m) => `대구경 포(관통 ${w.bigMm}mm)가 상대 정면 ${m.front}mm를 뚫었습니다. 맞힌 포탄의 ${pc(w.bigPen, w.bigHit)}%가 관통했습니다.`],
  ['옆·뒤 공략', w => w.flank >= 8 && w.flank / w.hits >= .25, (w, m) => `${m.fast ? '빠른 하체로 돌아 들어가 ' : ''}얇은 옆(${m.side}mm)과 뒤(${m.back}mm)를 ${w.flank}번 맞혔습니다.`],
  ['장갑이 버팀', w => w.eHits >= 15 && w.ePens / w.eHits <= .3, (w, m) => `정면 ${m.front}mm 장갑이 상대 공격의 ${100 - pc(w.ePens, w.eHits)}%를 튕겨 냈습니다.`],
  ['완벽 반격', w => w.perfect >= 2, w => `완벽 반격 ${w.perfect}번${w.chance ? `, 약점 명중 ${w.chance}번` : ''}으로 흐름을 뒤집었습니다.`],
  ['약점 명중', w => w.chance >= 1, w => `열린 약점을 ${w.chance}번 정확히 맞혔습니다.`],
  ['회피', w => w.eShots >= 20 && w.dodge / w.eShots >= .15, w => `상대 탄의 ${pc(w.dodge, w.eShots)}%를 피했습니다.`],
  ['궁극기 결정타', w => w.fin >= 1, w => `궁극기로 ${w.fin}대를 마무리했습니다.`],
  ['하중 여유 2문', w => w.twin >= 2 && !w.over, () => '적재량 안에서 무기 2문을 달아 속도와 화력을 모두 지켰습니다.'],
  // 마지막 줄들: 숫자가 정말 앞섰을 때만 '앞섰다'고 말함
  ['기본', w => w.hits > 0 && pc(w.pens, w.hits) > pc(w.ePens, w.eHits), w => `관통 ${pc(w.pens, w.hits)}%, 받은 관통 ${pc(w.ePens, w.eHits)}%로 화력에서 앞섰습니다.`],
  ['관통탄 수', w => w.pens > w.ePens, w => `관통탄 ${w.pens}발을 넣어, 받은 ${w.ePens}발보다 더 많이 뚫었습니다.`],
  ['먼저 멈춤', w => w.pens > 0, w => `관통탄 ${w.pens}발로 상대를 먼저 쓰러뜨렸습니다.`]];
export function pickWhy(W, m) { const r = WHY.find(x => !(window.AIM && /반격|약점|궁극기/.test(x[0])) && x[1](W)); return r ? r[2](W, m) : ''; }
