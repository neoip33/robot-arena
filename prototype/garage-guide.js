/* 격납고 안내(2탄, 2026-12-23 윤호 친구 "뭐가 뭔지 모르겠어서 어렵대"). 부품 칸 바로 아래 한 자리에 한 번에 하나만 보여 줌:
     ① 처음 넘긴 것 설명(적재량, 별 합계)  ② 처음 온 사람의 다음 할 일  ③ 평소: 이 부위가 하는 일 한 줄
   화면을 가리지 않고, 막지 않음. 안내 단추를 누르면 처음부터 다시 볼 수 있음 */
import { PART_INFO } from './ammo-info.js';

/* 양손 무기를 달면 방패·다른 근접 무기를 내려놓음. 까닭을 이 글로 알림(조립 화면·시험장 같이 씀) */
export const TWO_HAND = '양손 무기는 방패와 함께 들 수 없습니다. 방패를 뗐습니다';

export const GUIDE_CSS = `
#gGuide{display:flex;align-items:center;gap:10px;padding:9px 14px;border-bottom:1px solid rgba(44,74,99,.5);font-size:13px;line-height:1.45;color:#c5d8e6;word-break:keep-all}#gGuide p{flex:1;margin:0}#gGuide b{color:#e3ecf4;font-weight:600}
#garage #gGuide button{flex:none;min-height:32px;padding:0 11px;border:1px solid #2c4a63;border-radius:5px;background:none;color:#c5d8e6;font:500 12px 'IBM Plex Sans KR',sans-serif;cursor:pointer;white-space:nowrap}#garage #gGuide button:hover{border-color:#7fe8ff}
#gGuide.do{padding:11px 14px;background:linear-gradient(90deg,rgba(242,177,52,.2),rgba(242,177,52,.06));box-shadow:inset 4px 0 0 #f2b134;font-size:14px;color:#f3e6c8}#gGuide.do b{color:#ffd27a}#gGuide.do small{display:block;font-size:11px;color:#c9ab6b}#garage #gGuide.do button{border-color:#8a6a2a;color:#ffd27a}#garage #gGuide.do button.x{border-color:transparent;padding:0 4px;color:#c9ab6b}
#gGuide.warn{background:rgba(255,90,74,.12);box-shadow:inset 4px 0 0 #ff5a4a;color:#ffd9d4}#gGuide.warn b{color:#ff9a8c}body.s2m #gHint{display:none!important}#gGuide>p>small{display:block;margin-top:2px;font-size:11.5px;color:#8aa0b4}
body.slice .g-ptabs button.cue{color:#ffd27a;box-shadow:inset 0 -3px 0 #f2b134}#gList.cue .g-pc:not(.on){border-color:#a87d2b}#gList.cue .g-pc:not(.on) .im{animation:guideCue 1s ease-in-out infinite alternate}@keyframes guideCue{to{background-color:rgba(242,177,52,.16)}}
body.slice .g-bot .go.cue{animation:guideGo .7s ease-in-out infinite alternate}@keyframes guideGo{to{box-shadow:0 0 0 3px #fff3d6,0 0 40px rgba(242,177,52,.9)}}
#gCap,.g-stats .load{cursor:help}
.g-pc .pq{display:inline-grid;place-items:center;position:relative;flex:none;width:18px;height:18px;margin:0;border:1px solid #4d7d94;border-radius:50%;color:#7fe8ff;font:600 12px/1 'IBM Plex Sans KR',sans-serif;vertical-align:1px;cursor:help}.g-pc .pq::after{content:'';position:absolute;inset:-12px}.g-pc .pq:hover,.g-pc .pq:focus-visible{background:#7fe8ff;color:#06121a;outline:0}
.g-pc .am{display:flex;flex-wrap:wrap;gap:3px;margin:3px 0 5px;font-size:11px;color:#8aa0b4}.g-pc .am i{padding:0 5px;border:1px solid var(--c);border-radius:3px;color:var(--c);font:600 11px/17px 'IBM Plex Sans KR',sans-serif;cursor:help}.g-pc .am i.later{opacity:.45;border-style:dashed}.g-pc .am i:hover,.g-pc .am i.see{background:var(--c);color:#06121a;opacity:1}
@media (max-width:900px){#gGuide{padding:7px 12px;font-size:12.5px;gap:8px}#gGuide.do{padding:8px 12px;font-size:13.5px}#garage #gGuide button{min-height:40px}.g-pc .am{gap:2px;margin:2px 0}.g-pc .am i{padding:0 3px;font-size:11px;line-height:18px}}
@media (prefers-reduced-motion:reduce){#gList.cue .im,.g-bot .go.cue{animation:none!important}}`;

const how = w => window.LAND && LAND() ? '카드를 왼쪽으로 끌면' : w ? '카드를 기체로 끌면' : '카드를 위로 끌면';
const STEPS = [
  ['legs', w => `<b>하체부터</b> 고르세요. ${how(w)} 장착됩니다.${!window.S3 ? '' : window.INV2 && INV2.on ? ' 종류를 누르면 특기가 나옵니다.' : ' 이름 옆 <b>?</b>에서 특기를 볼 수 있습니다.'}`],
  ['body', () => '다음은 <b>바디</b>입니다. 장갑이 두꺼울수록 잘 버티지만 무겁습니다.' + (window.NEW3 && NEW3.on('armor') ? (NEW3.dial ? ' 두께는 <b>장갑 두께</b> 단추에서 막대로 고릅니다.' : ' 장갑 두께와 등 부스터도 여기서 고릅니다.') : '')],
  ['head', () => '<b>관제 모듈</b>은 상대를 찾고 조준합니다. 식별 등급이 높으면 먼저 찾습니다.'],
  ['weapon', () => '<b>무기</b>를 빛나는 자리에 놓으세요. 색 글자는 전투에서 골라 쏠 수 있는 탄입니다.'],
  ['go', () => '준비가 끝났습니다. <b>출격</b>한 뒤 상대에게 <b>약점 원이 뜨면 눌러서</b> 탄을 고르세요.']];
const NOTE = {
  load: ['noteLoad', l => `<b>적재량</b>은 하체가 버티는 무게입니다. ${l ? '지금 초과해서' : '초과하면'} 느려지고 하체가 손상됩니다(캐터필러는 느려지기만 합니다). 출격은 할 수 있습니다.`],
  star: ['noteStar', (n, cap) => `<b>팀 등급 합계</b>는 기체 3대에 단 부품 등급을 모두 더한 값입니다. ${cap}성까지만 출격할 수 있습니다.`] };

/** S = 저장 상태(coach: 끝냈으면 1), setTab(칸) = 부품 칸 열기 */
export function garageGuide({ S, save, setTab, wide, CAP }) {
  const $ = id => document.getElementById(id), box = document.createElement('div'); box.id = 'gGuide'; box.setAttribute('aria-live', 'polite'); $('gHint').before(box);
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: GUIDE_CSS }));
  let tab = 'legs', at = -1, note = null, timer = 0, seeT = 0;
  const btn = (t, fn, c = '') => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.className = c; b.onclick = fn; box.appendChild(b); };
  function draw() {
    const st = !note && STEPS[at]; box.className = note ? note.k === 'see' ? 'see' : 'warn' : st ? 'do' : ''; $('gList').classList.toggle('cue', !!st && st[0] === tab); $('gGo').classList.toggle('cue', !!st && st[0] === 'go');
    for (const b of $('gPT').children) b.classList.toggle('cue', !!st && b.dataset.k === st[0]);
    if (note && note.k === 'see') box.innerHTML = `<p>${note.t}</p>`;
    else if (note) { box.innerHTML = `<p>${note.t}</p>`; btn('확인', () => { note = null; draw(); }); }
    else if (st) { box.innerHTML = `<p>${st[1](wide())}<small>${at + 1} / ${STEPS.length}</small></p>`; if (st[0] !== 'go') { btn('다음', () => go(at + 1)); btn('건너뛰기', stop, 'x'); } else btn('확인', stop); }
    else { const p = PART_INFO[tab]; box.innerHTML = `<p><b>${p.name}</b>${p.does}. 부서지면 ${p.broke}.<small>${$('gHint').innerHTML}</small></p>`; btn('안내', () => go(0)); }
  }
  function go(i) { clearTimeout(timer); at = i; const k = STEPS[i][0]; if (k !== 'go' && k !== tab) setTab(k); else draw(); }
  function stop() { clearTimeout(timer); at = -1; if (!S.coach) { S.coach = 1; save(); } draw(); }
  function tell(k, always, ...a) { const [key, f] = NOTE[k]; if (!always && S[key]) return; if (!S[key]) { S[key] = 1; save(); } note = { k, t: f(...a) }; draw(); }
  $('gCap').addEventListener('click', () => tell('star', true, 0, CAP)); $('gStats').addEventListener('click', e => { if (e.target.closest('.load')) tell('load', true, false); });
  $('gGo').addEventListener('click', () => { if (at >= 0) stop(); });
  return {
    /** 첫 방문이면 하체부터 */
    start() { if (!S.coach) go(0); }, open() { go(0); },
    onTab(k) { tab = k; const i = STEPS.findIndex(s => s[0] === k); if (at >= 0 && i >= 0 && i !== at) { clearTimeout(timer); at = i; } draw(); }   /* 안내 중에 다른 칸을 직접 열면 안내도 그 칸을 따라감 */,
    /** 부품을 붙인 뒤: 지금 단계의 부위면 다음으로(붙는 모습을 본 다음) */
    placed(part) { if (at < 0 || STEPS[at][0] !== part) return; const n = at; clearTimeout(timer); timer = setTimeout(() => { if (at === n) go(n + 1); }, 900); },
    over(l) { if (l.over > 0) tell('load', false, true); else if (note && note.k === 'load') { note = null; draw(); } },
    /** 양손 무기를 달아 방패가 빠졌을 때 */
    twoHand() { this.see(`<b>${TWO_HAND.split('. ')[0]}.</b> ${TWO_HAND.split('. ')[1]}.`); },
    /** 탄 설명: 폰은 아래 한 줄이 화면 밖이라 이 자리에 잠깐 보여 줌 */
    see(t) { clearTimeout(seeT); note = { k: 'see', t }; draw(); seeT = setTimeout(() => { if (note && note.k === 'see') { note = null; draw(); } }, 5000); },
    stars(tot) { if (tot > CAP) tell('star', false, 0, CAP); else if (note && note.k === 'star') { note = null; draw(); } },
    get state() { return { at, note: note && note.k, tab }; } };
}
