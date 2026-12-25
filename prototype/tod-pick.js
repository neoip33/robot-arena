/* 3탄 전투 시간대 고르기(2026-12-25 윤호 "전투 시간을 고를수 있게 하면 어떨까?", 3탄 반영 "다 반영해도 좋을것같아"). 숫자와 까닭은 docs/TIME-OF-DAY.md
   - 고르는 자리 셋: 조립 화면 아래 띠, 다음 상대 정찰 화면, 작전 지도의 브리핑. 모두 출격 단추 바로 옆이고 같은 값을 씀(저장 S.tods[스테이지] = 'day'|'dusk'|'night', 원래 시간이면 지움)
   - 어둑시니의 밤(판3)과 보스 스테이지는 이야기에 묶여 고정. 이때는 시간대 효과도 걸지 않아 보스전 난이도가 예전 그대로
   - 끄기: 새 기능 창의 '전투 시간대 고르기' 또는 주소 &off=tod
   읽는 곳: garage.js · garage-slice.js · world-map.js */
import './lab-in-trial.js';
import { cell, fieldOf } from './busan-trial.js';
import { STAGE3, TIMES, timeOf } from './maps/seoul-real/seoul-real-variants.js';

export const TOD = !!(window.NEW3 && NEW3.on('tod'));
const NAME = { day: '낮', dusk: '노을', night: '밤' }, SKY = Object.fromEntries(TIMES.map(([w, k]) => [k, w]));
const TIP = { day: '멀리까지 보이고 먼 사격이 잘 맞습니다. 스텔스는 잘 들킵니다.', dusk: '해를 등진 쪽이 먼저 찾습니다. 긴 그림자 덕에 파고드는 근접 로봇이 덜 맞습니다.', night: '보이는 거리가 짧습니다. 스텔스가 잘 숨고, 쏘면 불빛에 드러납니다.' };
const ICON = { day: '<circle cx="12" cy="12" r="4.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>', dusk: '<path d="M6.5 16a5.5 5.5 0 0 1 11 0M2.5 16h19M6 20h12M12 5v2.5M4.5 9l1.7 1.5M19.5 9l-1.7 1.5"/>', night: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>' };

const weatherOf = k => cell(k) ? cell(k).weather : STAGE3[k].weather;
/** 그 스테이지의 원래 시간대 */
export const baseOf = k => timeOf(weatherOf(k)).k;
export const fixed = k => k === '판3' || !!(cell(k) && cell(k).boss);
/** 지금 고른 시간대(안 골랐거나 고정이면 원래 시간대) */
export const timeNow = (S, k) => !TOD || fixed(k) ? baseOf(k) : NAME[(S.tods || {})[k]] ? S.tods[k] : baseOf(k);
/** 전장 이름. 원래 시간대면 예전 그대로, 다르면 하늘만 바꾼 변형(판/배치/날씨/장소/1) */
export function fieldNow(S, k) { const t = timeNow(S, k); return t === baseOf(k) ? fieldOf(k) : cell(k) ? `판3/a/${SKY[t]}/${cell(k).land}/1` : `${k}//${SKY[t]}/${STAGE3[k].land}/1`; }
/** 전투 계산에 시간대 넣기. 새 라운드마다 부름 */
export function putTod(S, sim, k, map) { if (TOD && !fixed(k)) { const t = timeNow(S, k); sim.tod = { k: t, sun: timeOf(SKY[t], map && map.sky).sun }; } }

const CSS = `.tod3{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font:13px/1.45 'IBM Plex Sans KR',sans-serif;color:#9db1c3;word-break:keep-all}.tod3 .sg{display:flex;flex:none}.tod3>span{flex:none}.tod3 p{flex:1 1 100%;margin:0!important;font-size:12.5px!important;line-height:1.45!important;color:#9db1c3!important}
.tod3 .sg button,#b3end .tod3 .sg button,#garage .tod3 .sg button{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:5px;min-width:58px;min-height:44px;padding:0 9px;border:1px solid #2c4a63;background:rgba(14,24,36,.92);color:#b9cad8;font:600 13.5px 'IBM Plex Sans KR',sans-serif;white-space:nowrap;cursor:pointer}
.tod3 .sg button+button{margin-left:-1px!important}.tod3 .sg button:first-child{border-radius:6px 0 0 6px!important}.tod3 .sg button:last-child{border-radius:0 6px 6px 0!important}.tod3 .sg button[aria-pressed=true]{position:relative;border-color:#f2b134!important;color:#ffd27a!important;background:rgba(242,177,52,.14)!important}.tod3 .sg button:hover{color:#fff}.tod3 .sg button:focus-visible{outline:2px solid #7fe8ff!important;outline-offset:1px;z-index:1}
.tod3 svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.tod3 .fx{display:flex;align-items:center;gap:6px;min-height:32px;color:#d3dfe9}
.g-bot .tod3{position:relative;flex:none;flex-wrap:nowrap}.g-bot .tod3>span{display:none}.g-bot .tod3 p{display:none;position:absolute;right:0;bottom:calc(100% + 18px);width:max-content;max-width:340px;box-sizing:border-box;padding:9px 13px;border:1px solid #2c4a63;border-left:3px solid #f2b134;border-radius:6px;background:rgba(12,20,30,.98);color:#e3ecf4!important;z-index:32}.g-bot .tod3 .sg:hover+p,.g-bot .tod3 .sg:focus-within+p,.g-bot .tod3.say p{display:block}
.sc .tod3{margin-top:12px}.wm-pn .tod3{flex:none;margin-top:8px}.wm-pn .tod3>span{display:none}.wm-pn .tod3 .sg{flex:1 1 100%}.wm-pn .tod3 .sg button{flex:1;min-width:0;min-height:40px}
@media (max-height:560px){.wm-pn .tod3{margin-top:5px}.wm-pn .tod3 p{display:none}.sc .tod3{margin-top:6px}.sc .tod3 p{display:none}.wm-pn .tod3 .fx{min-height:24px}}
body.land .g-bot:has(.tod3) #gScout .sm{display:none}body.land .g-bot .tod3 .sg svg{display:none}body.land #garage .g-bot .tod3 .sg button{min-width:48px;padding:0 8px} /* 폰 가로: 자리가 모자라 정찰 한 줄은 '자세히' 안에서 봄 */
@media (max-width:900px) and (orientation:portrait){.g-bot .tod3{justify-content:center}}
.sc .bg.tod-day{filter:brightness(1.25) saturate(.95)}.sc .bg.tod-dusk{filter:sepia(.45) saturate(1.35) hue-rotate(-12deg) brightness(.86)}.sc .bg.tod-night{filter:brightness(.42) saturate(.75) hue-rotate(8deg)}`;

/** 고르는 단추 셋(고정이면 글만). doc = 넣을 문서(작전 지도는 액자 안이라 다름), done(시간대) = 바꾼 뒤 부를 것. 꺼져 있으면 null */
export function todEl(doc, S, k, done) {
  if (!TOD || !(cell(k) || STAGE3[k])) return null;
  if (!doc.getElementById('tod3css')) { const s = doc.createElement('style'); s.id = 'tod3css'; s.textContent = CSS; doc.head.appendChild(s); }
  const el = doc.createElement('div'), svg = t => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[t]}</svg>`; el.className = 'tod3';
  if (fixed(k)) { el.innerHTML = `<div class="fx">${svg(baseOf(k))}<b>${NAME[baseOf(k)]}</b>시간대 고정</div>`; return el; }
  el.innerHTML = `<span>전투 시간</span><div class="sg" role="group" aria-label="전투 시간">${Object.keys(NAME).map(t => `<button type="button" data-tod="${t}">${svg(t)}${NAME[t]}</button>`).join('')}</div><p aria-live="polite"></p>`;
  const draw = () => { const n = timeNow(S, k); el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tod === n)); el.querySelector('p').textContent = TIP[n]; }; let hush = 0;
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (e.detail) b.blur();   // 마우스로 고른 뒤 ENTER가 출격으로 이어지게
    const t = b.dataset.tod; el.classList.add('say'); clearTimeout(hush); hush = setTimeout(() => el.classList.remove('say'), 3500); if (t === timeNow(S, k)) return;
    S.tods = { ...S.tods }; if (t === baseOf(k)) delete S.tods[k]; else S.tods[k] = t; draw(); done(t); };
  draw(); return el;
}
/** 정찰 화면 배경은 원래 시간대로 구워 둔 그림이라, 다른 시간을 고르면 색만 입힘 */
export const tint = (bg, S, k) => { if (!bg) return; const t = timeNow(S, k); bg.className = 'bg' + (t === baseOf(k) ? '' : ' tod-' + t); };
