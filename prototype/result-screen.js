/* 체험판 판 결과 화면: 승리 보급 고르기, 패배 원인 카드, 다음 상대 정찰, 마지막 승리(엔딩). 틀은 #b3end 안에 그린다.
   조립 화면(garage.js)이 상태와 함수를 넘겨 주고, 여기는 결과 화면의 글·카드·단추만 다룬다. 엔딩·정찰 그림은 slice-scenes.js */
import { newWhy, tally, pickWhy } from './win-why.js';
import { newKey, keyTally, keyLine, keyHTML, putReport, KEY_CSS } from './win-key.js';
import { eul } from './stage-text.js';
import { cell, cityOf, boxOf } from './busan-trial.js';
import { AIM, TXT, newAim, tallyAim, aimWin, aimLose, plain } from './aim-flow.js';
import STORY from './story-cut.js';
import { todEl, fieldNow, tint } from './tod-pick.js';
import { scoutHTML, scoutScene, scoutBg, endHTML, endScene, preload as preScene } from './slice-scenes.js';
import { teaseHTML, TEASE_CSS } from './tease.js';

// ── 판 결과(패배·보급) 화면. 시안 slice-ui/v2/결과-*.png. #b3end 안에 그림 ──
export const RESULT_CSS = `
#b3d.slice:has(#b3end.open) .bot,#b3d.slice:has(#b3end.open) .ords,#b3d.slice:has(#b3end.open) .ult,#b3d.slice:has(#b3end.open) #b3tell,#b3d.slice:has(#b3end.open) #b3rnd{visibility:hidden}
#b3d.slice #b3end .row .go.wait{opacity:.5}#b3end .cards.need .card{animation:need .5s ease-out 1!important}@keyframes need{40%{box-shadow:0 0 0 2px #f2b134,0 0 30px rgba(242,177,52,.7)}}#b3d.slice #b3end{background:radial-gradient(ellipse at 50% 40%,rgba(10,17,26,.96),rgba(5,9,14,.96));align-items:safe center;overflow:auto;color:#e3ecf4}
#b3end .rs{width:min(1034px,100%);text-align:center}#b3end .rs h3{font:400 54px/1.05 'Orbit','IBM Plex Sans KR',sans-serif;letter-spacing:10px;margin-right:-10px}#b3end .rs h3.lose{text-shadow:0 0 24px rgba(255,90,74,.45)}#b3end .rs h3.win{text-shadow:0 0 24px rgba(242,177,52,.4)}
#b3end .why{display:inline-flex;align-items:center;gap:12px;margin:0 0 14px;padding:9px 18px 9px 10px;border:1px solid #2e6b63;border-radius:6px;background:rgba(14,40,38,.92);color:#e3ecf4;font:600 16px/1.4 'IBM Plex Sans KR',sans-serif;text-align:left;word-break:keep-all;animation:rsIn .4s ease-out}#b3end .why b{flex:none;padding:3px 9px;border-radius:4px;background:#5fe0d0;color:#06121a;font-size:12.5px}@media (max-width:760px){#b3end .why{font-size:14px;margin-bottom:10px}}
#b3end .rs .esub{margin:8px 0 0;font-size:14px;color:#8aa0b4}
.rs .rsRec{display:flex;justify-content:center;gap:28px;margin-top:14px;font-size:12px;color:#8aa0b4}.rs .rsRec b{display:block;font:400 22px/28px 'Orbit','IBM Plex Sans KR',sans-serif;color:#e3ecf4}
#b3end .rs .cards{grid-template-columns:repeat(var(--n,3),minmax(0,330px));justify-content:center;gap:18px;margin:20px 0 0}
#b3end .rs .card{position:relative;padding:0;border:1px solid #2c4a63;border-radius:8px;background:#0f1a27;overflow:hidden;display:flex;flex-direction:column;animation:rsIn .32s ease-out backwards;animation-delay:calc(.12s + var(--i)*.14s)}
@keyframes rsIn{from{opacity:0;transform:translateY(18px)}}#b3end .rs .card:hover{border-color:#7fe8ff}#b3end .rs .card:focus-visible{outline:2px solid #7fe8ff;outline-offset:2px}
.rs .im{height:126px;display:grid;place-items:center;background:linear-gradient(180deg,rgba(255,90,74,.12),rgba(255,90,74,0));border-bottom:1px solid #2c4a63}.rs .im img{height:122px;width:auto;border:0;background:none}.rs .no{position:absolute;left:12px;top:10px;font:13px 'Orbit',sans-serif;color:#ff6a5a}
.rs .bd{flex:1;display:flex;flex-direction:column;padding:12px 16px 14px}.rs h4{margin:0;font-size:17px;font-weight:600;line-height:1.35;word-break:keep-all}.rs .bd p{flex:1;margin:6px 0 10px;font-size:13px;line-height:1.5;color:#b9cad8;word-break:keep-all}.rs .ev{margin-bottom:10px;font-size:12px;color:#f2b134}
.rs .fx{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:38px;padding:0 12px;border:1px solid #2c4a63;border-radius:6px;font-size:13px;font-weight:600}.rs .fx span{font-size:11.5px;font-weight:400;color:#8aa0b4}
.rs.sup .card{--g:#7fe8ff;border-width:2px;border-color:color-mix(in srgb,var(--g) 60%,#0f1a27);transition:transform .15s,box-shadow .15s}.rs.sup .im{height:138px;border:0;background:radial-gradient(ellipse at 50% 60%,color-mix(in srgb,var(--g) 30%,transparent),transparent 70%)}
.rs .ty{position:absolute;right:12px;top:12px;padding:1px 8px;border-radius:3px;background:var(--g);color:#06121a;font-size:11px;font-weight:700}.rs.sup .im img{transform:translateX(-34px)}body.land .rs.sup .im img{transform:translateX(-72px)}.rs .ty i{margin-left:7px;padding-left:7px;border-left:1px solid rgba(6,18,26,.4);font-style:normal;font-weight:500}.rs .ty i.on{font-weight:800}.rs .op{margin:3px 0 10px;font-size:12px;color:var(--g)}
.rs .st{border:0!important;background:none!important;padding:0!important;display:flex;justify-content:space-between;font-size:13px!important;line-height:23px;color:#b9cad8!important}.rs .st b{font:400 13px/23px 'Orbit','IBM Plex Sans KR',sans-serif;color:#8aa0b4}.rs .st b em{font:inherit;color:#5fd39a}
.rs .pk{margin-top:auto;min-height:40px;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--g);border-radius:6px;font-weight:700;color:var(--g)}.rs kbd{font:400 11px 'Orbit',sans-serif;opacity:.75}.rs .sts{padding-bottom:12px}
#b3end .rs.sup .card.pick{border-color:var(--g);box-shadow:0 0 0 1px var(--g),0 0 34px color-mix(in srgb,var(--g) 45%,transparent);transform:translateY(-6px)}.rs .card.pick .pk{background:var(--g);color:#06121a}
#b3end .rs .row{align-items:center;gap:12px;margin-top:20px}#b3end .rs .row button{min-height:50px;margin:0;padding:0 28px;border-radius:6px;font:600 16px 'IBM Plex Sans KR',sans-serif}#b3end .rs .row kbd{margin-left:10px}
@media (max-width:760px){#b3d.slice #b3end{align-items:flex-start;padding:14px 12px 20px}#b3end .rs h3{font-size:38px}.rs .rsRec{gap:18px}.rs .rsRec b{font-size:18px}#b3end .rs .cards{grid-template-columns:1fr;gap:10px}#b3end .rs .card{flex-direction:row}.rs .im,.rs.sup .im{width:92px;height:auto;flex:none;border:0}.rs.sup .im img{transform:none}.rs .im img{width:88px;height:88px;object-fit:contain}.rs .no{left:8px;top:6px;font-size:11px}.rs .bd{padding:10px 12px}.rs h4{font-size:15px}.rs.sup h4{padding-right:44px}.rs .sts{padding-bottom:8px}#b3end .rs .row button{flex:1;padding:0 10px}.rs kbd{display:none}}
@media (prefers-reduced-motion:reduce){#b3end .rs .card{animation:none}}`;

const recHTML = c => `<div class="rsRec"><div><b>${Math.round(c.dealt)}</b>준 피해</div><div><b>${Math.round(c.taken)}</b>받은 피해</div>${c.aim ? `<div><b>${c.aim.n ? `${c.aim.n - c.aim.bounce} / ${c.aim.n}` : '안 씀'}</b>직접 쏜 탄 명중</div>` : `<div><b>${c.cnt} / ${Math.max(c.cnt, c.fore)}</b>카운터 성공</div>`}<div><b>${c.weak}</b>고장 낸 횟수</div></div>`;
const S3 = () => !!window.S3;   // 3탄 결과 화면: 승패 요인 한 줄을 맨 위에, 단추는 크게(win-key.js KEY_CSS)
const whyHTML = t => t ? `<div class="why"><b>승리한 조립</b>${t}</div>` : '';
const loseHTML = (sub, rec, cards, key) => `<div class="rs">${S3() ? keyHTML(key, false) : ''}<h3 class="lose">패배</h3><div class="esub">${sub}</div>${recHTML(rec)}
<div class="cards" style="--n:${cards.length || 1}">${cards.map((c, i) => `<button class="card" data-i="${i}" style="--i:${i}"><div class="no">패배 원인 ${i + 1}</div><div class="im"><img alt="" src="${c.img}"></div><div class="bd"><h4>${c.title}</h4><p>${c.tip}</p><div class="ev">${c.ev}</div><div class="fx">${c.go}<span>${c.hint}</span></div></div></button>`).join('') || '<div class="esub">조립을 바꿔 다시 도전하세요</div>'}</div>
<div class="row"><button class="go" data-a="retry">${S3() ? '다시 싸우기' : '다시 싸우기'}<kbd>ENTER</kbd></button><button class="alt" data-a="garage">${S3() ? '기체 조립' : '격납고에서 고치기'}<kbd>G</kbd></button></div></div>`;
const supplyHTML = (sub, why, cards, tz) => `<div class="rs sup">${S3() ? keyHTML(why, true) : whyHTML(why)}<h3 class="win">보급</h3><div class="esub">${sub}</div>
<div class="cards">${cards.map((c, i) => `<button class="card" data-b="${c.k}" style="--i:${i};--g:${c.col}"><div class="ty">${c.ty}${c.gr ? `<i class="${c.top ? 'on' : ''}">${c.gr}</i>` : ''}</div><div class="im"><img alt="" src="${c.img}"></div><div class="bd"><h4>${c.t}</h4><div class="op">${c.d}</div><div class="sts">${c.rows.map(([k, a, b]) => `<div class="st">${k}<b>${a} → <em>${b}</em></b></div>`).join('')}</div><div class="pk">고르기<kbd>${i + 1}</kbd></div></div></button>`).join('')}</div>
<div class="esub" style="margin-top:16px">숫자는 지금 우리 팀과 비교한 값입니다. 보급은 다음 스테이지에서 한 번만 쓸 수 있습니다.</div>${tz}
<div class="row"><button class="go" data-a="next">다음 상대 보기<kbd>ENTER</kbd></button>${S3() ? '<button class="alt" data-a="refight">다시 싸우기</button>' : ''}<button class="alt" data-a="garage">${S3() ? '기체 조립' : '격납고에서 손보기'}<kbd>G</kbd></button></div></div>`;

/** 결과 화면. 돌려주는 값: end(r) = 판이 끝났을 때, fresh·log = 이 판의 기록, BONUS = 보급 세 가지. X는 garage.js의 상태와 함수 */
export function resultScreen(X) {
  const { SLICE, SLICE_MAP, PREP3, S, BY, SIM, RA, P3, $, FLOW, BOX, BU, LOOP, SB, SC, SM, LB, LT, HA, ENEMIES, LIVERY, CHIPS, CHIP_DEF, DONE, keysOf, doneOf, freed, save, NM, JO, bgm, SND3, calmBg, renderAll, toLobby, scarsOf, thumbOf, buildOf, specOf, lookOf, partsOf, gunsOf, isSh, hop, flashSlot, lootBack } = X;
  // 판 승리 보상(다음 판 한 번만): 이미 있는 탄종·성향 칩·머리 판단 단계를 그대로 씀(새 규칙 없음)
  const BONUS = {
    탄약: { t: '강화탄 보급', d: '다음 스테이지를 더 센 탄으로 시작합니다. 대구경 포는 안에서 터지는 지연작약탄, 기관포는 잘 뚫는 초경심탄을 씁니다.', ap: b => { for (const w of b.weapons) { const k = (SIM.C.weapons[w.key] || {}).kind; if (k === '대구경') w.ammo = '지연작약탄'; else if (k === '소구경') w.ammo = '초경심탄'; } b.ammo = b.weapons[0].ammo; } },
    제압: { t: '전술 지시: 무기 우선', d: '다음 스테이지에서 우리 로봇 세 대가 모두 상대 무기를 먼저 노립니다.', ap: b => { b.chip = '무기'; } },
    지휘: { t: '지휘 모듈', d: '다음 스테이지에서 1호의 관제 모듈이 가장 똑똑해집니다. 명령을 4번 쓰고, 상대 공격을 2초 먼저 알아챕니다.', ap: (b, i) => { if (i === 0 && !b.coreSensor) b.headGrade = 5; } } };
  if (AIM) BONUS.지휘.d = '다음 스테이지에서 1호의 관제 모듈이 최고 성능으로 작동합니다. 더 잘 맞히고 더 잘 피합니다.';
  // 보급 카드: 지금 우리 팀 값과 받은 뒤 값을 전투 계산에서 그대로 읽어 비교
  function supplyCards() {
    const A = SIM.C.ammo, V = SIM.C.v03, g = buildOf(S.team[0]).headGrade, CN = k => (CHIPS.find(c => c[0] === k) || [, k])[1], big = BY[SC].stats.관통_mm, sm = BY[SM].stats.관통_mm;
    return [
      { k: '탄약', ty: '탄약', gr: '한 번만 사용', col: '#7fe8ff', img: thumbOf(SC), rows: [['기관포 관통(근거리)', `${sm}mm`, `${Math.round(sm * A.초경심탄.near[0])}mm`], ['대구경 피해', '100%', `${Math.round(A.지연작약탄.dmg * 100)}%`], ['대구경 폭발 피해(옆 부위)', '없음', `${Math.round(A.지연작약탄.splash * 100)}%`]] },
      { k: '제압', ty: '전술 지시', gr: '한 번만 사용', col: '#5fd39a', img: thumbOf(SM), rows: S.team.map((r, i) => [`${NM(i)} 성향`, CN(buildOf(r).chip).replace(/ (노림|봉쇄|카이팅|파쇄)$/, ''), '무기 우선']) },
      { k: '지휘', ty: '관제 모듈', gr: '4.5성급 성능', top: 1,   // 판단 5단계는 ★4.5 이상 관제 모듈의 값(buildOf headGrade)
        col: '#f2b134', img: thumbOf(S.team[0].head), rows: AIM ? [[`${NM(0)} 명중 보정`, g, 5].map((x, i) => i ? `+${Math.round(SIM.C.headGrade[x].acc * 100)}%` : x), [`${NM(0)} 회피`, g, 5].map((x, i) => i ? `${Math.round(SIM.C.headGrade[x].dodge * 100)}%` : x)] : [[`${NM(0)} 전술 명령`, `${V.uses[g]}번`, `${V.uses[5]}번`], ['상대 예고', `${V.lead[g]}초 전`, `${V.lead[5]}초 전`], ['예고 알아챔', `${Math.round(V.detect[g] * 100)}%`, `${Math.round(V.detect[5] * 100)}%`]] }
    ].map(c => ({ ...c, t: BONUS[c.k].t, d: BONUS[c.k].d }));
  }
  // 결과 화면 단축키: 1~3 보급 고르기, ENTER 다음/다시, G 격납고
  if (SLICE) addEventListener('keydown', e => { const be = $('b3end'); if (!be.classList.contains('open') || e.repeat) return; const q = /^[1-3]$/.test(e.key) ? be.querySelectorAll('[data-b]')[+e.key - 1] : e.key === 'Enter' ? (document.activeElement && be.contains(document.activeElement) ? null : be.querySelector('.go')) : /^[gGㅎ]$/.test(e.key) ? be.querySelector('[data-a=garage]') : null; if (q) { e.preventDefault(); e.stopImmediatePropagation(); q.click(); } });
  // 다음 상대 정찰(보급 뒤): 상대 셋의 모습과 무장, 내 무기가 뚫는 곳만 보여 줌. 정답 조립은 알려 주지 않음
  const FOE = { 판1: ['셋 다 이족입니다. 빠르지만 관제 모듈이 둔합니다.', ['빠르게 다가와 쏩니다', '빠르게 다가와 쏩니다', '하중을 넘겨 느립니다']], 판2: ['셋 다 캐터필러입니다. 느리고, 정면만 두껍습니다.', ['과열 김이 오르면 포가 멈춥니다', '무기가 둘이라 한쪽을 부숴도 계속 쏩니다', '포가 둘이지만 느리고, 머리 판단이 1단계입니다']], 판3: ['기함은 내 카운터를 읽습니다.', ['느리지만 붙으면 탄을 쏟아냅니다', '빠르게 돌아 옆을 노립니다', '머리 판단이 5단계입니다']] };
  if (AIM) Object.assign(FOE, window.S2 ? TXT.scout2 : TXT.scout);
  if (BU) for (const k in ENEMIES) if (cell(k)) FOE[k] = [cell(k).intro, cell(k).foes.map(f => f[5])];
  const BRIDGE = () => cell(S.enemy) ? '' : 'bridge' + S.enemy.slice(1);   // 판2 → bridge2. 부산은 사이 장면이 아직 없음
  function showScout() {
    if (S.enemy === '판3') STORY.warm('end');
    bgm('slice_map'); const E = ENEMIES[S.enemy], F = FOE[S.enemy], b = BY[(lookOf(E.team[0]) || E.team[0]).body].stats, A = SIM.C.ammo, my = [...new Set(S.team.flatMap(r => gunsOf(r).map(w => w.name)))];
    const rows = L => L.map(([k, v]) => `<b>${k}</b> ${v}`).join('<br>'), arm = r => { if (window.S2) { const L = lookOf(r); const sg = h => `식별\u00a0${BY[h].stats.식별등급 || 1}등급`; if (L) return rows([['무기', L.weps.join(', ')], ['바디', L.body], ['머리', sg(L.head)]]); const n = r.weps.map(w => w.name); return rows([['하체', r.legs], ['무기', n.length > 1 && n[0] === n[1] ? n[0] + ' 2문' : n.join(', ')], ['머리', `${r.head}(${sg(r.head)})`]]); }
      const n = r.weps.map(w => w.name), s = x => x === SC ? '대구경 포' : '기관포'; return (n.length > 1 ? (n[0] === n[1] ? `${s(n[0])} 두 문` : `${s(n[0])}와 ${s(n[1])}`) : s(n[0])) + ', ' + r.head; };
    const pen = n => BY[n].stats.관통_mm * (S.bonus === '탄약' && n === SM ? A.초경심탄.near[0] : 1);   // 가까운 거리 관통. 강화탄 보급을 골랐으면 그 값으로
    // 2탄은 실제로 싸우는 거리(약 40m)로 계산. 전투와 같은 식: 거리에 따라 줄어든 관통 ≥ 정면 장갑 × 방향 배율. 10m 안에서만 뚫리면 '가까이서만'
    const penAt = (n, d) => { const w = SIM.C.weapons[n], t = Math.min(1, d / w.range), sp = S.bonus === '탄약' && n === SM ? A.초경심탄.near : [1, 1]; return (w.pen[0] + (w.pen[1] - w.pen[0]) * t) * (sp[0] + (sp[1] - sp[0]) * t); };
    // 새 조작은 플레이어가 고르는 철갑 조준탄 기준(전투의 aimPreview와 같은 관통). 비껴 맞으면 더 두꺼워지므로 '뚫림'은 흔한 각도에서도 뚫릴 때만
    const slant = 1 / Math.cos(SIM.C.ang.maxDeg * Math.pow(.5, SIM.C.ang.skew) * Math.PI / 180), aimAt = (n, d) => { const w = SIM.C.weapons[n], P = SIM.C.aim.phys[w.kind === '소구경' ? 'small' : 'big'].ap; return P.near + (P.far - P.near) * Math.min(1, d / w.range); };
    const cells = n => BY[n].family === '화학' ? [3, 3, 3] : AIM && window.S2 && BY[n].family !== '근접' ? ['정면', '측면', '후면'].map(k => { const a = b.정면_유효_mm * SIM.C.side[k].armor; return aimAt(n, 40) >= a * slant ? 2 : aimAt(n, 10) >= a ? 1 : 0; }) : window.S2 ? ['정면', '측면', '후면'].map(k => { const a = b.정면_유효_mm * SIM.C.side[k].armor; return BY[n].family !== '근접' && penAt(n, 40) >= a ? 2 : penAt(n, 10) >= a ? 1 : 0; }) : [b.정면_유효_mm, b.측면_mm, b.후면_mm].map(a => pen(n) >= a ? 2 : 0);
    const sh = window.S2 ? E.team.map((r, i) => r.weps.some(w => isSh(w.name)) && E.names[i]).filter(Boolean) : [], note = window.S2 ? `40m 떨어진 곳에서 ${AIM ? '철갑탄을 ' : ''}쏠 때의 결과입니다.${sh.length ? ` ${sh.join(', ')}의 정면은 방패가 일부 막습니다` : ''}` : '';
    const be = RA.endPanel(scoutHTML(E.name, (window.S3 && TXT.place3[S.enemy] ? TXT.place3[S.enemy] + ' ' : '') + F[0], E.team.map((r, i) => ({ n: E.names[i], l: arm(r), w: F[1][i] })), my.map(n => [n === SC ? '대구경 포' : n === SM ? '기관포' : n.replace(/^바이퍼 /, ''), ...cells(n)]), note));
    be.querySelector('[data-a=garage]').onclick = () => { RA.close3D(); renderAll(); };
    { const t = todEl(document, S, S.enemy, () => { save(); tint(be.querySelector('.bg'), S, S.enemy); }); if (t) be.querySelector('.bt').before(t); tint(be.querySelector('.bg'), S, S.enemy); }
    be.querySelector('[data-a=sortie]').onclick = () => { hop(); };
    P3.needToon(E.team.flatMap(partsOf)).then(() => scoutScene(be, RA, E.team.map(r => ({ ...specOf(r), livery: LIVERY[S.enemy] })), S.enemy)).catch(() => {});
  }
  let AW = newAim();   // 조준 사격 기록(새 조작)
  let WHY = newWhy(), WK = newKey();   // 이 판의 기록(이긴 이유 한 줄 · 3탄 승패 요인)
  if (window.S3) document.head.appendChild(Object.assign(document.createElement('style'), { textContent: KEY_CSS + TEASE_CSS }));
  const fresh = () => { WHY = newWhy(); WK = newKey(); AW = newAim(); }, log = st => { tally(WHY, st); keyTally(WK, st); if (AIM) tallyAim(AW, st); };
  const refight = k => { S.enemy = k; save(); hop(); };
  // 회수 상자(gacha.js): 이기면 받음
  const boxBtn = () => { const b = document.querySelector('#b3end [data-a=box]'), n = GACHA3.box().tickets; if (b) { b.textContent = n ? `회수 상자 열기 (${n})` : '보급 보기'; } };
  function sliceEnd(r) {
    if (BOX && r.won) GACHA3.award(boxOf(S.enemy));
    if (LOOP && r.my.every(m => m.asm)) { S.scars = scarsOf(r.my); save(); }
    const city = cityOf(S.enemy), ks = SLICE ? keysOf(city) : Object.keys(ENEMIES), i = ks.indexOf(S.enemy), E = ENEMIES[S.enemy], rest = cell(S.enemy) && cell(S.enemy).rest, key = window.S3 ? keyLine(WK, r.won) : null;
    if (r.won) { S[DONE[city]] = Math.max(doneOf(city), i + 1); if (BU) S.op = city; const last = i >= ks.length - 1, st = BY[SB].stats, why = (key && key.top && key.t) || (AIM && aimWin(AW)) || (key && key.t) || pickWhy(WHY, { fast: S.team.some(t => t.legs === LB), front: st.정면_유효_mm, side: st.측면_mm, back: st.후면_mm }); if (!last) S.enemy = ks[i + 1]; else lootBack(); const first = last && !freed(city); if (last) S.freed = [...new Set([...(S.freed || []), city])]; save();
      if (window.SND && SND.musicNext) SND.musicNext('slice_supply');   // 승리 곡(5초)이 끝나면 이어서
      if (!last) { SND3('supply.in'); preScene(scoutBg(S.enemy)); if (BRIDGE()) STORY.warm(BRIDGE()); if (PREP3 && calmBg()) setTimeout(() => RA.city3(SLICE_MAP, fieldNow(S, ks[i + 1])), 1200); }   // 3탄: 보급·정찰 화면을 보는 동안 다음 도시를 뒤에서 조금씩 지어 출격을 앞당김
      const be = RA.endPanel(last ? endHTML(window.S3 ? keyHTML(why, true) : whyHTML(why), city, BU, BU ? '' : teaseHTML(ks[i]))
        : supplyHTML(`${eul(E.name)} 되찾았습니다. ${rest ? '사직야구장 정비소에 들러 기체를 모두 수리했습니다. ' : ''}다음 스테이지에서 쓸 보급을 하나 고르세요`, why, supplyCards(), BU ? '' : teaseHTML(ks[i])));
      if (window.S3) putReport(be, WK, true);
      if (last && FLOW) { const m = document.createElement('button'), g = be.querySelector('.b .go'); m.className = 'go'; m.dataset.a = 'map'; m.textContent = '작전 지도로'; g.className = ''; g.before(m); m.onclick = () => { RA.close3D(); renderAll(); FLOW.go('map', first && city); }; }   // 첫 해방이면 지도가 청록으로 바뀌는 장면부터
      if (LOOP) be.querySelector('[data-a=garage]').firstChild.textContent = '로비로';
      if (BOX && GACHA3.box().tickets) { const m = document.createElement('button'), g = be.querySelector('[data-a=garage]'); m.className = last ? '' : 'alt'; m.dataset.a = 'box'; g.before(m); m.onclick = () => FLOW.open('supply', { over: true }); boxBtn(); }
      if (last) { const st = city === 'seoul' ? STORY.play('end') : null; endScene(be, RA, S.team.map(specOf), STORY.enabled ? st : null, city); }
      be.querySelectorAll('[data-b]').forEach(c => { c.onmouseenter = () => SND3('supply.hover'); c.onclick = () => { S.bonus = c.dataset.b; save(); SND3('supply.pick'); be.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pick', x === c)); be.querySelector('[data-a=next]').classList.remove('wait'); }; });
      // 보급을 고르기 전에 나가면 보급을 잃으므로, 카드만 한 번 반짝이고 기다림
      const needPick = f => () => { if (last || S.bonus) return f(); const c = be.querySelector('.cards'); c.classList.remove('need'); void c.offsetWidth; c.classList.add('need'); };
      be.querySelector('[data-a=garage]').onclick = needPick(LOOP ? toLobby : () => { RA.close3D(); renderAll(); });
      const nx = be.querySelector('[data-a=next]'); if (nx) { nx.classList.add('wait'); nx.onclick = needPick(() => { const st = BRIDGE() ? STORY.once(BRIDGE()) : null; showScout(); return st; }); }   // 다음 스테이지로 가는 짧은 장면이 정찰 화면을 덮고 시작해, 끝나면 같은 자리의 정찰 그림으로 이어짐
      const ag = be.querySelector('[data-a=again]'); if (ag) ag.onclick = () => { S[DONE[city]] = 0; S.op = city; S.enemy = ks[0]; save(); if (LOOP) return toLobby(); RA.close3D(); renderAll(); };
      const rf = be.querySelector('[data-a=refight]'); if (rf) rf.onclick = needPick(() => refight(ks[i]));   // 방금 이긴 상대와 한 번 더(3탄)
      return; }
    // 체험판엔 방패가 없어 방패 추천은 무기 칸으로 돌림(TRIAL-v0 0장 6번)
    // 진 이유 카드(TRIAL-v0 7-1, 14장): 순위대로, 같은 칸은 한 장만, 최대 3장. 조언은 체험판 7종으로 할 수 있는 일만
    const num = t => (t.match(/[\d.]+/) || [''])[0];
    // 고칠 수 있는 원인이 먼저, '무기·머리가 부서짐' 같은 결과는 뒤(거의 모든 패배에 나와 늘 같은 카드가 되므로)
    const FIX = [
      [/과적/, 'legs', t => t, null, '캐터필러'],
      [/궁극기를 한 번도/, 'ult', t => t, '전투 중 궁극기 버튼이 빛나면 누르세요. 한 번만 써도 승률이 크게 오릅니다.', '빛날 때 누르기'],
      [/튕겼/, 'weapon', t => t, '상대 정면 장갑은 92mm라 기관포(관통 73mm)로는 뚫리지 않습니다. 대구경 포(관통 167mm)를 다세요.', '대구경 포'],
      [/옆·뒤를/, 'legs', t => t, '옆은 64mm, 뒤는 41mm로 얇습니다. 빠른 이족 하체로 바꾸거나 상대 하체를 먼저 부수세요.', '이족'],
      [/내 장갑을 뚫/, 'order', t => t, '대구경 포는 정면 92mm도 뚫습니다. 상대가 과열됐을 때 전진 압박으로 끊으세요.', '근접 돌격'],
      [/예고를 .*놓쳤/, 'retry', t => t, '예고 창의 고리가 끝까지 줄었을 때 추천 버튼을 누르면 반격하고 궁극기가 25% 찹니다.', '예고에 맞추기'],
      [/(머리가|관제 모듈이) 고장/, 'head', t => `관제 모듈이 고장 나 ${num(t)}초 동안 예고를 못 봤습니다`, '고장 난 동안에는 성능이 1단계로 떨어집니다. 더 튼튼한 중장갑 헤드로 바꾸세요.', '중장갑 헤드'],
      [/재장전하는 동안/, 'weapon', t => t, '반대쪽에 무기를 하나 더 달면 재장전 중에도 쏩니다.', '하나 더'],
      [/무기가 (모두 )?부서져|내 무기가 부서져/, 'weapon', () => '무기를 모두 잃고 몸으로 부딪쳐 싸움', '무기 장갑은 5mm로 얇습니다. 양쪽에 하나씩 달면 하나가 부서져도 계속 쏩니다.', '양쪽에 하나씩'],
      [/(머리\(통제 장치\)가|관제 모듈이) 부서/, 'head', () => '관제 모듈 파괴', '관제 모듈이 없으면 예고도 명령도 쓸 수 없습니다. 중장갑 헤드(28mm)가 정찰 헤드(26mm)보다 잘 버팁니다.', '중장갑 헤드'],
      [/못 피했/, 'legs', t => t, '대구경 포탄은 빨라서 피하기 어렵습니다. 기관포탄은 이족 기체가 잘 피합니다.', '이족']];
    if (AIM) for (const f of FIX) { const t = TXT.tips.find(([k]) => f[0].source.includes(k)); if (t) f[3] = t[1]; }
    // 추천할 부품을 이미 달고 있으면 다른 칸을 추천
    const two = t => t.weps.length > 1, big2 = t => t.weps.some(w => w.name === SC), HAS = { '중장갑 헤드': t => t.head === HA, 캐터필러: t => t.legs === LT, 이족: t => t.legs === LB, '대구경 포': big2, '양쪽에 하나씩': two, '하나 더': two };
    const ALT = { '중장갑 헤드': ['order', '관제 모듈은 이미 튼튼한 부품입니다. 전투 성향을 거리 유지로 바꿔 덜 맞게 하세요.', '거리 두기'], 캐터필러: ['weapon', '하체는 이미 적재량이 가장 큰 부품입니다. 무기를 하나 떼거나 가벼운 기관포로 바꾸세요.', '무게 덜기'], 이족: ['order', '하체는 이미 빠른 부품입니다. 전투 성향을 바꾸세요.', '성향 바꾸기'], '대구경 포': ['order', '관통력은 충분합니다. 전투 성향을 근접 돌격으로 바꿔 가까이에서 쏘세요.', '붙어 싸우기'], '양쪽에 하나씩': ['legs', '무기는 이미 2문입니다. 오래 버티는 캐터필러나 피하기 쉬운 이족 하체로 바꾸세요.', '다른 하체'], '하나 더': ['order', '무기는 이미 2문입니다. 전투 성향을 거리 유지로 바꿔 재장전 중에 덜 맞게 하세요.', '거리 두기'] };
    // 추천대로 바꿨다가 더 나빠지는 조언 막기: 이족에 실으면 하중을 넘기는 기체, 이미 쓰고 있는 성향
    const WANT = { '거리 두기': '카이팅', '근접 돌격': '돌격', '붙어 싸우기': '돌격' };
    const better = (t, y, bounced) => {
      const chip = t.chip || CHIP_DEF[BY[t.head].type], heavy = n => SIM.loadOf(buildOf(n)).over > 0;
      // '튕겼어요' 카드인데 이미 대구경 포가 있을 때: '관통은 충분해요'라고 하면 앞뒤가 안 맞음. 무엇이 왜 튕겼는지를 말함
      if (bounced && y[2] === '붙어 싸우기') y = chip === '돌격' ? ['order', '정면 92mm는 기관포가 뚫지 못하고, 포도 비스듬히 맞으면 튕깁니다. 전투 성향을 무기 우선으로 바꾸면 장갑이 5mm인 무기를 노립니다.', '무기 우선'] : ['order', t.weps.some(w => w.name === SM) ? '포는 뚫었지만 함께 쏜 기관포가 정면 92mm에 튕겼습니다. 전투 성향을 근접 돌격으로 바꾸면 기관포도 옆 장갑을 뚫습니다.' : '포는 92mm를 뚫지만 비스듬히 맞으면 튕깁니다. 전투 성향을 근접 돌격으로 바꿔 옆을 노리세요.', '붙어 싸우기'];
      // 무기 둘이 다 부서졌을 때: 탄이 튕겨서 졌으면 포부터, 아니면 캐터필러. 이족과 캐터필러를 번갈아 권하지 않음
      if (y[2] === '다른 하체') {
        if (!big2(t) && (r.reasons || []).some(q => /튕겼/.test(q.title))) y = ['weapon', '무기가 2문인데도 탄이 정면 장갑(92mm)에 튕겼습니다. 한쪽을 대구경 포(관통 167mm)로 바꾸세요.', '대구경 포'];
        else if (t.legs === LT) y = ['order', '무기는 이미 2문이고 하체도 튼튼합니다. 전투 성향을 거리 유지로 바꿔 덜 맞게 하세요.', '거리 두기'];
        else y = ['legs', '무기는 이미 2문입니다. 더 오래 버티는 캐터필러로 바꾸세요.', '캐터필러']; }
      if (y[2] === '이족' && heavy({ ...t, legs: LB })) y = ['order', '지금 무기는 이족 하체의 적재량을 넘어 더 느려집니다. 하체는 그대로 두고 전투 성향을 거리 유지로 바꾸세요.', '거리 두기'];
      if (y[0] === 'order' && WANT[y[2]] === chip) y = ['order', '이미 그 성향입니다. 무기 우선으로 바꿔 상대 화력부터 줄이세요.', '무기 우선'];
      return y; };
    const li = Math.max(0, r.last), rs = [], used = new Set();
    // 바로 앞 패배에서 보여 준 이유는 뒤로 미뤄 다른 이유부터 보여 줌. 과적만은 고칠 때까지 맨 앞
    const seen = S.seenWhy || [], late = f => f !== FIX[0] && f[1] !== 'ult' && seen.includes(String(f[0])) ? 1 : 0, shown = [];
    for (const f of [...FIX].sort((a, b) => late(a) - late(b))) { const [re, slot, ttl, tip, hint] = f; if (rs.length >= 3) break; if (used.has(slot)) continue; const x = (r.reasons || []).find(y => re.test(y.title) && !(/고장 나/.test(y.title) && +num(y.title) < 1)); /* 1초도 안 되는 고장은 진 이유가 아님 */ if (!x) continue; const ia = x.ia ?? li, has = HAS[hint] && HAS[hint](S.team[ia]), y = better(S.team[ia], has ? ALT[hint] : [slot, tip || x.tip || '', hint], /튕겼/.test(x.title)); if (used.has(y[0])) continue; used.add(y[0]); shown.push(String(re)); rs.push({ ...x, slot: y[0], ia, title: `${NM(ia)}: ${ttl(x.title)}`, tip: y[1], hint: y[2] }); }
    S.seenWhy = shown; save();
    const PART = (k, T0) => k === 'legs' ? T0.legs : k === 'weapon' ? T0.weps[0].name : T0.head, GO = { legs: '하체 바꾸기', head: '관제 모듈 바꾸기', order: '전투 성향 바꾸기', weapon: '무기 바꾸기', ult: '다시 싸우기', retry: '다시 싸우기', aim: '다시 싸우기' };
    const now = (k, T0) => k === 'weapon' ? T0.weps.map(w => PARTN.of(w.name)).join(' + ') : k === 'order' ? `전투 성향 ${(CHIPS.find(c => c[0] === (T0.chip || CHIP_DEF[BY[T0.head].type])) || ['', '거리 유지'])[1]}` : PART(k, T0);
    if (!rs.length) rs.push({ slot: 'order', ia: li, title: `${JO(li, '이가')} ${r.round}라운드에 먼저 쓰러짐`, tip: '상대에게 약점 원이 뜨면 바로 누르고 탄을 고르세요. 전투 성향을 바꾸면 싸우는 거리가 달라집니다.', hint: '성향 바꾸기' });   // 너무 빨리 져서 기록이 모자라도 한 장은 보여 줌
    if (AIM) { const c = aimLose(AW); rs.forEach(x => { x.title = plain(x.title); x.tip = plain(x.tip); }); if (c) rs.splice(rs[0].slot === 'legs' && /과적/.test(rs[0].title) ? 1 : 0, 0, { ...c, ia: li }); rs.length = Math.min(3, rs.length); r.rec = { ...r.rec, aim: AW }; }
    // 2탄 보스: 정면이 두꺼워 포만으로는 거의 못 이기고, 분사포와 철퇴는 한 기체에 함께 달아야 세짐(기획 2팀 측정: 1호에 함께 45%, 다른 기체에 나누면 2~15%) → 맨 앞에서 권함
    const bossB = lookOf(E.team[0]);
    if (bossB && E.team[0].kit) { rs.unshift({ slot: 'order', ia: li, title: `${E.names[0]}의 정면을 뚫지 못함`, tip: '지지대를 박은 동안 앞은 단단하고 옆과 뒤는 약합니다. 전투 성향을 근접 돌격으로 바꿔 붙으면 지지대를 풀고, 그때 크게 다칩니다.', hint: '붙어 싸우기' }); const u = new Set(); rs.splice(0, rs.length, ...rs.filter(x => !/92mm|64mm/.test(x.tip || '') && !u.has(x.slot) && u.add(x.slot)).slice(0, 3)); }
    else if (bossB) {
      const ACID = '바이퍼 화학 분사기', MACE = '공성 철퇴', LQ = '4족 하체', SH = '팔 방패', has = (t, f) => t.weps.some(w => BY[w.name].family === f && !BY[w.name].stats.미는힘), who = f => S.team.findIndex(t => has(t, f)), both = S.team.findIndex(t => has(t, '화학') && has(t, '근접')), a = who('화학'), m = who('근접');
      const front = `어둑시니 정면 장갑 ${BY[bossB.body].stats.정면_유효_mm}mm`; let c = null;
      if (both < 0) {
        const ia = a < 0 && m < 0 ? 0 : m >= 0 ? m : a, need = m >= 0 ? ACID : MACE;
        c = a < 0 && m < 0 ? { slot: 'weapon', ia, pic: ACID, title: front, tip: `${NM(0)}의 무기를 ${ACID}와 ${MACE}로 모두 바꾸세요. 장갑을 녹이면서 붙어서 부수는 방법이 가장 빠릅니다.`, hint: '둘을 함께 달기' }
          : { slot: 'weapon', ia, pic: need, title: front, tip: `${NM(ia)}에 ${need}도 함께 다세요. 한 기체가 장갑을 녹이면서 부수는 방법이 가장 빠릅니다.`, hint: `${need} 달기` };
      } else {
        const t = S.team[both], quad = t.legs === LQ, sh = t.weps.some(w => isSh(w.name));
        if (!quad || !sh) {   // 둘 다 있는데 졌으면 버티는 쪽: 4족 + 방패. 하중을 실제로 계산해 넘으면 표준 바디까지 권함
          const n = b => { const r = { ...t, legs: LQ, body: b, weps: [{ name: ACID }, { name: MACE }, { name: SH }] }; return SIM.loadOf(buildOf(r)); }, own = n(t.body), sb = own.over > 0 && t.body !== SB, l = sb ? n(SB) : own;
          c = { slot: quad ? 'weapon' : 'legs', ia: both, pic: quad ? SH : LQ, title: `${JO(both, '이가')} 장갑을 녹이기 전에 쓰러짐`, tip: `${quad ? '' : '4족 하체로 바꾸고 '}${sb ? `${SB}와 ` : ''}방패, 철퇴, 화학 분사기를 함께 다세요(무게 ${Math.round(l.tot)}, 적재 ${BY[LQ].stats.적재}).`, hint: quad ? '방패 달기' : '4족 하체' }; }
      }
      // 보통 상대의 장갑(정면 92·옆 64mm)을 말하는 조언은 보스와 안 맞으므로 뺌
      const keep = rs.filter(x => !/92mm|64mm/.test(x.tip || '') && !(c && (x.slot === 'weapon' || x.slot === c.slot)));
      if (!c && !keep.length) c = { slot: 'order', ia: both, title: `${JO(both, '이가')} ${r.round}라운드까지 교전`, tip: '조립은 이미 가장 효과적인 구성입니다. 녹인 장갑은 다음 라운드에도 남으니, 바디를 먼저 녹이고 같은 곳을 이어서 부수세요.', hint: '성향 바꾸기' };
      rs.length = 0; if (c) rs.push(c); rs.push(...keep.slice(0, 3 - rs.length));
    }
    // 마지막 기체끼리 상대의 자폭으로 함께 쓰러진 패배: 왜 졌는지부터 말해 줌(자폭한 쪽 승리 규칙)
    if (r.boom) { rs.unshift({ slot: 'retry', ia: li, title: `${lookOf(E.team[0]) ? E.names[0] : '상대'}의 자폭에 함께 쓰러짐`, tip: '함께 쓰러지면 자폭한 쪽이 승리합니다. 달려오는 동안 맞혀 넘어뜨리면 자폭을 막을 수 있습니다.', hint: '돌진 막기' }); rs.length = Math.min(3, rs.length); }
    SND3('defeat.hit'); rs.forEach((x, i) => setTimeout(() => SND3('reason.flip'), 120 + i * 140));
    const be = RA.endPanel(loseHTML(`${E.name}에서 졌습니다. ${r.round}라운드에 ${JO(li, '이가')} 쓰러졌습니다`, r.rec, rs.map(x => ({ title: x.title, tip: x.tip, img: thumbOf(x.pic || PART(x.slot, S.team[x.ia])), ev: x.slot === 'aim' ? x.ev : x.slot === 'retry' ? '부품은 바꾸지 않아도 됩니다' : x.slot === 'ult' ? '궁극기 사용 0번' : `지금 ${NM(x.ia)}: ${now(x.slot, S.team[x.ia])}`, go: GO[x.slot], hint: x.hint })), key && key.t));
    if (window.S3) putReport(be, WK, false);
    be.querySelectorAll('.card').forEach(c => c.onclick = () => { const x = rs[+c.dataset.i]; if (/ult|aim|retry/.test(x.slot)) return be.querySelector('[data-a=retry]').click(); S.cur = x.ia; save(); RA.close3D(); flashSlot(x.slot); });
    if (FLOW) { const l = document.createElement('button'); l.className = 'alt'; l.dataset.a = 'lobby'; l.textContent = '로비로'; be.querySelector('.row').appendChild(l); l.onclick = toLobby; }
    be.querySelector('[data-a=garage]').onclick = () => { RA.close3D(); renderAll(); };
    be.querySelector('[data-a=retry]').onclick = () => { hop(); };
  }
  return { end: sliceEnd, fresh, log, BONUS, boxBtn };
}
