/* 이긴 이유 한 줄: 판이 끝날 때 "이번 조립에서 실제로 먹힌 것" 하나를 전투 기록(S.events)에서 골라 줌.
   규칙: 라운드마다 tally로 기체별 숫자를 모으고, pick이 몫(share)이 가장 큰 것을 고름. 지어낸 문구 없음 — 문구 속 숫자는 모두 기록에서 셈.
   문구와 기준은 아래 WHY 표만 고치면 됨 */
export const newWhy = () => ({ dealt: 0, bots: [0, 1, 2].map(() => ({ big: 0, bigD: 0, small: 0, smallD: 0, flank: 0, flankD: 0, chance: 0, chanceD: 0, guns: 0, shots: 0, dodge: 0, hit: 0, bounce: 0, cnt: 0, two: 0, twoD: 0, over: 0, room: 0, load: 0 })) });
export function tally(W, S, ia) {
  const o = W.bots[ia]; if (!o) return W; const A = S.A;
  for (const e of S.events) {
    if (e.type === 'shot' && e.who === 'A' && e.dmg && e.res !== 'cover' && e.res !== 'block') {
      W.dealt += e.dmg; if (e.chance) { o.chance++; o.chanceD += e.dmg; }
      if (e.res === 'pen') { if (e.side && e.side !== '정면') { o.flank++; o.flankD += e.dmg; } else if (e.part === 'body') { if (e.kind === '대구경') { o.big++; o.bigD += e.dmg; } else if (e.kind === '소구경') { o.small++; o.smallD += e.dmg; } } }
    } else if (e.type === 'shot' && e.who === 'B') { o.shots++; if (e.res === 'dodge') o.dodge++; else if (e.res === 'bounce') { o.bounce++; o.hit++; } else if (e.res === 'pen') o.hit++; }
    else if (e.type === 'ultHit' && e.who === 'A') W.dealt += e.dmg;
    else if (e.type === 'counter' && e.who === 'A') o.cnt++;
    else if (e.type === 'broken' && e.who === 'B' && /^weapon/.test(e.part)) o.guns++;
  }
  o.over = A.ld.over; o.room = A.ld.load - A.ld.tot; o.load = A.ld.load; return W;
}
const pc = x => Math.round(x * 100);
/* 표: 조건을 넘은 것 가운데 몫이 가장 큰 줄을 씀. o=기체 기록, D=준 피해 합계, i=이름(문구 앞에 붙는 "2호") */
const WHY = [
  { ok: o => o.big >= 2, share: (o, D) => o.bigD / D * 1.5, txt: (o, i, D, m) => `${i} 대구경 포가 적 ${m.front}mm 정면 장갑을 ${o.big}번 관통했어요` },
  { ok: o => o.small >= 5, share: (o, D) => o.smallD / D * 1.5, txt: (o, i, D, m) => `${i} 다총열이 바짝 붙어 적 ${m.front}mm 정면 장갑을 ${o.small}발 뚫었어요` },
  { ok: o => o.flank >= 5, share: (o, D) => o.flankD / D * 1.2, txt: (o, i, D, m) => `${i}가 얇은 옆과 뒤(${m.side}·${m.back}mm)로 ${o.flank}발을 꽂았어요` },
  { ok: o => o.chance >= 1, share: (o, D) => o.chanceD / D * 1.5, txt: (o, i, D) => `${i}가 열린 약점을 ${o.chance}번 정확히 때렸어요 · 피해의 ${pc(o.chanceD / D)}%` },
  { ok: o => o.guns >= 1, share: o => .07 * o.guns, txt: (o, i) => `${i}가 적 무기 ${o.guns}개를 부숴 화력을 끊었어요` },
  { ok: o => o.hit >= 15 && o.bounce / o.hit > .4, share: o => o.bounce / o.shots * .35, txt: (o, i, D, m) => `${i} 장갑이 맞은 탄 ${o.hit}발 중 ${o.bounce}발을 튕겨 냈어요` },
  { ok: (o, r) => o.shots >= 15 && o.dodge / o.shots > .2 && r.biped, share: o => o.dodge / o.shots * .6, txt: (o, i) => `${i} 이족 하체가 적탄 ${o.shots}발 중 ${o.dodge}발을 피했어요` },
  { ok: o => o.cnt >= 3, share: o => .02 * o.cnt, txt: (o, i) => `${i}가 상대 공격을 ${o.cnt}번 읽고 되받아쳤어요` },
  { ok: o => o.load && !o.over, share: o => .02 + o.room / 5000, txt: (o, i) => `${i} 적재량이 ${Math.round(o.room)} 남아 속도를 잃지 않고 싸웠어요` }];
export function pickWhy(W, bots, m) {
  const D = Math.max(1, W.dealt), L = []; W.bots.forEach((o, i) => { for (const w of WHY) if (w.ok(o, bots[i])) L.push([w.share(o, D), w.txt(o, `${i + 1}호`, D, m)]); });
  L.sort((a, b) => b[0] - a[0]); return L.length ? L[0][1] : '';
}
