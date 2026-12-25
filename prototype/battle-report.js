/* 전투 결과 보고(3탄·시험장, 2026-12-25 윤호 "작전 결과 보고 카드", "폰 전용과 차이를 두고 만들자").
   승패 요인 한 줄(win-key.js) 아래에 셋을 보여 줌: 최다 피해 무기, 파괴된 부위, 결정적 한 방(언제, 무엇으로).
   전투 기록(S.events)만 읽고 계산은 건드리지 않음. keyTally가 1대1이 끝날 때마다 repTally를 부르고, 결과 화면이 putReport(상자, K, 이겼나)로 붙임.
   PC는 칸 셋(.pc), 폰은 짧은 한 줄(.ph)로 글과 모양이 따로임 */
const BURST = 1;   // 같은 무기로 이 시간(초) 안에 이어 맞힌 것은 한 방으로 침(미사일 일제 사격, 기관포 점사)
const KIND = { 소구경: '기관포', 대구경: '대구경 포', 근접: '돌진 충돌', 미사일: '미사일' }, SUB = { ring: '포탑', head: '관제 모듈', legs: '하체', shield: '방패' }, ORDER = ['무기', '하체', '관제 모듈', '방패', '팔', '포탑'];
export const newRep = () => ({ n: 0, by: { A: {}, B: {} }, lost: { A: {}, B: {} }, best: { A: null, B: null } });
export function repTally(P, S) {
  const round = ++P.n, hits = { A: [], B: [] }, near = (a, b) => Math.abs(a - b) < .04, other = w => w === 'A' ? 'B' : 'A'; let last = null;
  const add = (w, t, name, dmg) => { if (!(dmg > 0)) return null; const h = { t, name, dmg, broke: [] }; hits[w].push(h); P.by[w][name] = (P.by[w][name] || 0) + dmg; return h; };
  for (const e of S.events) {
    if (e.type === 'shot') {   // 엄폐물이나 방패에 막힌 몫은 빼고, 방패를 뚫은 몫과 옆에서 터진 폭발은 넣음
      const g = S[e.who].guns.find(q => q.part === e.gun), n = (/pen|bounce|chem/.test(e.res) ? e.dmg || 0 : 0) + (e.through || 0) + (e.blast && e.blast.dmg || 0);
      last = { w: e.who, t: e.t, h: add(e.who, e.t, (g && g.w.name) || KIND[e.kind] || '화학 무기', n) };
    } else if (e.type === 'support') { if (e.res !== 'miss' && e.arrive <= S.time + .001) add(e.who, e.arrive, '지원 사격', e.dmg); }   // 끝난 뒤에 닿을 탄은 뺌
    else if (e.type === 'ultHit') last = { w: e.who, t: e.t, h: add(e.who, e.t, '궁극기', e.dmg) };
    else if (e.type === 'boom') last = { w: e.who, t: e.t, h: add(e.who, e.t, '자폭 돌진', e.dmg) };
    else if ((e.type === 'titan' || e.type === 'kit') && e.st === 'hit') add(e.who, e.t, '보스의 큰 공격', e.dmg);
    else if (e.type === 'broken' || e.type === 'armLost' || e.type === 'ringLost') {
      const k = e.type === 'armLost' ? '팔' : e.type === 'ringLost' ? '포탑' : SUB[e.part] || '무기', L = P.lost[e.who], foe = other(e.who); L[k] = (L[k] || 0) + 1;
      const h = last && last.w === foe && near(last.t, e.t) ? last.h : [...hits[foe]].reverse().find(q => near(q.t, e.t)); if (h) h.broke.push(k); else (P.wait || (P.wait = [])).push([foe, e.t, k]);
    }
  }
  for (const [w, t, k] of P.wait || []) { const h = hits[w].find(q => near(q.t, t)); if (h) h.broke.push(k); } P.wait = null;   // 피해보다 먼저 적힌 파괴(보스 공격, 자폭)
  for (const w of ['A', 'B']) {
    const H = hits[w].sort((a, b) => a.t - b.t); if (S[other(w)].dead) { const h = H.filter(q => near(q.t, S.time)).pop(); if (h) h.kill = 1; }
    H.forEach((a, i) => { const G = []; for (let j = i; j < H.length && H[j].t - a.t <= BURST; j++) if (H[j].name === a.name) G.push(H[j]);
      const dmg = G.reduce((s, q) => s + q.dmg, 0); if (P.best[w] && P.best[w].dmg >= dmg) return;
      P.best[w] = { round, t: a.t, name: a.name, n: G.length, dmg, broke: [...new Set(G.flatMap(q => q.broke))], kill: G.some(q => q.kill) }; });
  }
  return P;
}
const EXTRA = ['지원 사격', '궁극기', '자폭 돌진', '돌진 충돌'];   // 무기가 아닌 것: 피해 합에는 넣되, 무기로 준 피해가 있으면 '최다 피해 무기'로 뽑지 않음
export const nm = (n, full) => window.PARTN ? PARTN[full ? 'full' : 'of'](n) : n, list = o => ORDER.filter(k => o[k]).map(k => `${k} ${o[k]}`).join(', ') || '없음';
/** 그 쪽(A 나, B 상대)이 가장 많은 피해를 준 무기 { name, dmg, pc }. 승패 요인 한 줄도 같은 숫자를 씀 */
export function topOf(P, w) {
  const all = Object.entries(P.by[w]).sort((a, b) => b[1] - a[1]), t = all.find(q => !EXTRA.includes(q[0])) || all[0];
  return t && { name: t[0], dmg: Math.round(t[1]), pc: Math.round(t[1] / all.reduce((s, q) => s + q[1], 0) * 100) }; }
/** 화면에 쓸 값. 기록이 없으면 null */
export function repOf(P, won) {
  const top = topOf(P, 'A'), b = P.best[won ? 'A' : 'B']; if (!top && !b) return null;
  return { top, foe: list(P.lost.B), mine: list(P.lost.A),
    hit: b && { at: `${P.n > 1 ? `${b.round}라운드 ` : ''}${Math.max(1, Math.round(b.t))}초`, name: b.name, n: b.n, dmg: Math.round(b.dmg), end: b.kill ? '격파' : b.broke.length ? `${b.broke.join(', ')} 파괴` : '' } };
}
export function repHTML(P, won) {
  const r = repOf(P, won); if (!r) return ''; const { top, hit } = r, who = won ? '' : '상대 ', cell = (k, b, s, bad) => `<div${bad ? ' class="bad"' : ''}><small>${k}</small><b>${b}</b><span>${s}</span></div>`;
  const pc = (top ? cell('최다 피해 무기', nm(top.name, 1), `피해 ${top.dmg}, 전체의 ${top.pc}%`) : cell('최다 피해 무기', '없음', '준 피해가 없습니다'))
    + (won ? cell('파괴한 부위', r.foe, `잃은 부위: ${r.mine}`) : cell('잃은 부위', r.mine, `파괴한 부위: ${r.foe}`, 1))
    + (hit ? cell(won ? '결정적 한 방' : '결정적 피격', hit.at, `${who}${nm(hit.name)}${hit.n > 1 ? ` ${hit.n}회 연속 명중` : ''}, 피해 ${hit.dmg}${hit.end ? `<em>${won ? '상대' : '내'} ${hit.end === '격파' ? '기체 격파' : hit.end}</em>` : ''}`, !won) : '');
  const ph = `${top ? `<i>최다 피해</i><b>${nm(top.name)} ${top.pc}%</b>` : ''}<i>${won ? '파괴한 부위' : '잃은 부위'}</i><b>${won ? r.foe : r.mine}</b>`
    + (hit ? `<i>${won ? '결정적 한 방' : '결정적 피격'}</i><b>${hit.at}, ${who}${nm(hit.name)} 피해 ${hit.dmg}</b>` : '');
  return `<div class="rep pc">${pc}</div><div class="rep ph">${ph}</div>`;
}
/** 결과 화면 상자에서 승패 요인 한 줄 바로 아래에 붙임 */
export function putReport(be, K, won) {
  const h = K && K.rep ? repHTML(K.rep, won) : '', key = be.querySelector('.why.key'), box = be.querySelector('.rs,.sc .tt'); if (!h || !box) return;
  if (key) key.insertAdjacentHTML('afterend', h); else box.insertAdjacentHTML(box.classList.contains('rs') ? 'afterbegin' : 'beforeend', h);
}
export const REP_CSS = `
#b3end .rep{animation:rsIn .4s .15s ease-out backwards;text-align:left;color:#e3ecf4;font-family:'IBM Plex Sans KR',sans-serif;word-break:keep-all}#b3end .rep.ph{display:none}
#b3end .rep.pc{display:grid;grid-template-columns:repeat(3,1fr);width:min(860px,100%);margin:0 auto 14px;border:1px solid #2c4a63;border-radius:6px;background:rgba(12,22,33,.92)}
#b3end .rep.pc>div{padding:9px 16px 10px;border-left:1px solid #22384f;min-width:0}#b3end .rep.pc>div:first-child{border-left:0}
#b3end .rep small{display:block;font-size:12px;color:#7fe8ff}#b3end .rep.pc b{display:block;margin:1px 0 2px;font-size:17px;font-weight:600;line-height:1.35}#b3end .rep.pc span{font-size:12.5px;line-height:1.4;color:#9db1c3}#b3end .rep.pc em{display:block;font-style:normal;color:#f2b134}#b3end .rep.pc .bad small,#b3end .rep.pc .bad em{color:#ff8a7a}
#b3end .sc.end .rep.pc{margin:12px auto 0}
body.land #b3end .rep.pc{display:none}body.land #b3end .rep.ph{display:block;width:fit-content;max-width:100%;margin:0 auto 3px;padding:1px 12px;border-radius:6px;background:rgba(12,22,33,.92);font-size:15px;line-height:1.5}
body.land #b3end .rs:has(.rep):has(.cards) h3{display:inline-block;margin-right:14px;vertical-align:middle}body.land #b3end .rs:has(.rep):has(.cards) h3+.esub{display:inline-block;margin:0;vertical-align:middle}
#b3end .rep.ph i{margin-right:7px;font-style:normal;color:#7fe8ff}#b3end .rep.ph b{font-weight:600}#b3end .rep.ph b+i{margin-left:16px}
@media (max-width:760px){#b3end .rep.pc{display:none}#b3end .rep.ph{display:block;margin:0 0 10px;padding:7px 12px;border:1px solid #2c4a63;border-radius:6px;background:rgba(12,22,33,.92);font-size:14px;line-height:1.55}}
@media (min-width:761px) and (max-height:860px){body:not(.land) #b3end .rs:has(.rep):has(.cards) h3{font-size:36px}body:not(.land) #b3end .rs:has(.rep) .im{height:104px}body:not(.land) #b3end .rs:has(.rep) .im img{height:100px}body:not(.land) #b3end .rs:has(.rep) .cards{margin-top:12px}body:not(.land) #b3end .rs:has(.rep) .row{margin-top:14px}body:not(.land) #b3end .rs:has(.cards) .rep.pc{margin-bottom:10px}body:not(.land) #b3end .rs:has(.cards) .rep.pc>div{padding:6px 14px 7px}body:not(.land) #b3end .rs:has(.cards) .rep.pc :is(small,b){display:inline}body:not(.land) #b3end .rs:has(.cards) .rep.pc small{margin-right:9px}body:not(.land) #b3end .rs:has(.cards) .rep.pc b{font-size:15.5px}body:not(.land) #b3end .rs:has(.cards) .rep.pc span{display:block}body:not(.land) #b3end .rs:has(.cards) .rep.pc em{display:inline;margin-left:7px}}   /* 낮은 PC 화면(노트북): 단추가 화면 밖으로 밀리지 않게 칸과 그림을 줄임 */
@media (prefers-reduced-motion:reduce){#b3end .rep{animation:none}}`;
