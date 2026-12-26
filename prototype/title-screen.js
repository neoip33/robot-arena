/* 체험판 제목 화면: 그림·영상·단추. 조립 화면(garage.js)이 상태와 여는 함수를 넘겨 주고, 여기는 제목만 그린다.
   바로 읽는 값은 처음에 받고, 도중에 바뀌는 값(booted, reel, heat)은 X에서 그때그때 읽는다 */
import { cityOf } from './busan-trial.js';
import STORY from './story-cut.js';
import { buildTag } from './build-tag.js';

export const titleCSS = () => `#gTitle{position:fixed;inset:0;z-index:50;display:none;pointer-events:none;color:#e6f0f8;font:15px/1.6 'IBM Plex Sans KR',sans-serif;background:linear-gradient(90deg,rgba(6,10,18,.92) 0%,rgba(6,10,18,.7) 30%,rgba(6,10,18,0) 55%),linear-gradient(0deg,rgba(6,10,18,.85),rgba(6,10,18,0) 18%)}
body.titleOn #garage button{visibility:hidden}#gTitle .iosTip{position:absolute;right:20px;bottom:14px;max-width:330px;margin:0;padding:6px 12px;border-radius:6px;background:rgba(6,10,18,.78);color:#c8d6e2;font-size:13px;line-height:1.45;word-break:keep-all}@media (orientation:portrait){#gTitle .iosTip{display:none}}
#gTitle.on{display:block;animation:tIn .6s ease-out}@keyframes tIn{from{opacity:0}to{opacity:1}}#gTitle .tbox,#gTitle .tag{pointer-events:auto}
body.titleOn .g-view{position:fixed;inset:0;z-index:40;border:0;background:url(scenes/${window.S2 ? 'v2/' : ''}title.jpg)}
body.titleOn .g-view{background-size:cover;background-position:center bottom}body.titleOn .g-view canvas{left:24%;width:76%;cursor:default}
body.titleOn .g-top,body.titleOn .g-bot,body.titleOn .g-side,body.titleOn .g-stats,body.titleOn .g-name,body.titleOn .g-view>button,body.titleOn #gArm,body.titleOn #gFire,body.titleOn #gNew3,body.titleOn #gArmC{visibility:hidden}
#gTitle .tbox{position:absolute;left:72px;top:50%;transform:translateY(-50%);width:min(440px,calc(100% - 48px))}
#gTitle h1{margin:0;font:400 80px/1.05 'Orbit','IBM Plex Sans KR',sans-serif;letter-spacing:.02em;text-shadow:0 6px 30px rgba(0,0,0,.6)}#gTitle h1 b{font-weight:400;color:#f2b134}
#gTitle .eng{margin:8px 0 0;font:400 14px 'Orbit',sans-serif;letter-spacing:.6em;color:#7fe8ff}#gTitle .line{height:2px;margin:12px 0 16px;width:330px;max-width:100%;background:linear-gradient(90deg,#f2b134,rgba(242,177,52,0))}
#gTitle .lore{margin:0 0 30px;color:#c8d6e2}
#gTitle .mn{display:flex;justify-content:space-between;align-items:center;width:300px;max-width:100%;height:50px;margin:0 0 10px;padding:0 16px;border:1px solid #2c4a63;border-radius:4px;background:rgba(12,19,29,.82);color:#e6f0f8;font:700 17px 'IBM Plex Sans KR',sans-serif;cursor:pointer;text-align:left}
#gTitle .mn small{font:400 11px 'Orbit',sans-serif;color:#8aa0b4;letter-spacing:.1em}#gTitle .mn:hover{border-color:#5fe0d0}
#gTitle .mn.go{height:58px;border:0;background:#f2b134;color:#0c131d;box-shadow:0 0 30px rgba(242,177,52,.35)}#gTitle .mn.go small{color:#5a4210}
#gTitle .sub2{display:none;gap:6px;width:300px;max-width:100%;margin:-4px 0 10px}#gTitle .sub2.on{display:flex}
#gTitle .sub2.many{flex-wrap:wrap;width:420px}#gTitle .sub2 button{flex:1 1 auto;padding:6px 5px;white-space:nowrap;border:1px solid #22384f;border-radius:4px;background:rgba(12,19,29,.82);color:#7f93a8;font:13px 'IBM Plex Sans KR',sans-serif;cursor:pointer}#gTitle .sub2 button.now{border-color:#f2b134;color:#f2b134}#gTitle .sub2 button.done{border-color:#2e6b63;color:#5fe0d0}#gTitle .sub2 button:disabled{opacity:.45;cursor:default}
#gTitle .tag{position:absolute;right:28px;top:24px;padding:6px 12px;border:1px solid #ff5a4a;border-radius:4px;color:#ff8a7a;font-size:12px;background:rgba(40,8,8,.6)}
#gTitle .foot{position:absolute;left:72px;bottom:22px;font-size:12px;color:#7f93a8}#gTitle .ver{position:absolute;right:28px;bottom:22px;font:11px 'Orbit',sans-serif;color:#7f93a8}
#gTitle .em{position:absolute;inset:0;overflow:hidden}#gTitle .em i{position:absolute;bottom:-10px;width:5px;height:5px;border-radius:50%;background:#ffb060;box-shadow:0 0 8px #ff8a30;animation:emb linear infinite;opacity:0}
@keyframes emb{0%{transform:translate(0,0);opacity:0}10%{opacity:.9}100%{transform:translate(var(--dx),-105vh);opacity:0}}
@media (max-width:900px){body.titleOn .g-view canvas{left:0;width:100%;height:58%}#gTitle{background:linear-gradient(0deg,rgba(6,10,18,.96) 42%,rgba(6,10,18,0) 66%)}#gTitle .tbox{left:22px;top:auto;bottom:24px;transform:none}#gTitle h1{font-size:44px}#gTitle .eng{font-size:11px;letter-spacing:.4em}#gTitle .lore{margin-bottom:16px;font-size:13px}#gTitle .mn{width:100%;height:46px}#gTitle .mn.go{height:52px}#gTitle .sub2{width:100%}#gTitle .foot,#gTitle .ver{display:none}#gTitle .tag{right:12px;top:12px}}${window.S2 ? `
/* 2탄 제목 뒤 그림은 예고편 첫 장면(기체까지 그림에 있음)이라 격납고 기체는 숨김 */
${window.S3 ? 'body.titleOn .g-view{background-image:url(scenes/v3/title.jpg)}#gTitleV{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s}#gTitleV.on{opacity:1}@media (max-width:900px){#gTitle .ver{display:block;right:12px;bottom:6px;font-size:10px}}' : ''}body.titleOn .g-view canvas{opacity:0}@media (max-aspect-ratio:1/1){body.titleOn .g-view{background-image:url(scenes/v2/title-m.jpg)}}` : ''}`;

/** title() = 제목 화면을 띄움. X는 garage.js의 상태와 함수 */
export function titleScreen(X) {
  const { $, S, N3, FLOW, LS, PREP3, ENEMIES, BU, DONE, keysOf, doneOf, openOf, cityNow, save, bgm, renderAll, firstHelp, background, openGarage } = X;
  function title() {
    let t = $('gTitle'); if (!t) { t = document.createElement('div'); t.id = 'gTitle'; document.body.appendChild(t); }
    const city = cityNow(), n = doneOf(city), ks = keysOf(city), all = n >= ks.length, past = city === 'busan' ? keysOf('seoul') : [];
    t.innerHTML = `<div class="em">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--dx:${((i * 53) % 120) - 60}px;animation-duration:${6 + (i * 7) % 9}s;animation-delay:-${(i * 13) % 14}s;transform:scale(${.5 + (i % 4) * .25})"></i>`).join('')}</div>
  <span class="tag">AI 점령 구역, ${city === 'busan' ? '부산 해안' : '서울 도심'}</span>
  <div class="tbox"><h1>로봇 <b>투기장</b></h1><p class="eng">RECLAIM · ${city === 'busan' ? 'BUSAN' : 'SEOUL'}</p><div class="line"></div>
  <p class="lore">점령 AI '보수'에게 빼앗긴 ${city === 'busan' ? '부산을' : '서울을'} 직접 조립한 기체 3대로 되찾는다.</p>
  <button class="mn go" id="gStart">${n ? (all ? '처음부터 다시' : '이어서 하기: ' + ENEMIES[ks[n]].name) : '출격 준비'}<small>ENTER</small></button>
  <button class="mn" id="gPick">스테이지 고르기<small>1 · 2 · 3</small></button>
  <div class="sub2${past.length ? ' many' : ''}" id="gPicks">${past.map(k => `<button data-k="${k}" class="done">${ENEMIES[k].name}</button>`).join('')}${ks.map((k, i) => `<button data-k="${k}" class="${i < n ? 'done' : i === Math.min(n, ks.length - 1) ? 'now' : ''}" ${openOf(k) ? '' : 'disabled'}>${openOf(k) ? '' : '🔒 '}${ENEMIES[k].name}</button>`).join('')}</div>
  <button class="mn" id="gSet">소리 ${window.SND && SND.on === false ? '끔' : '켬'}<small>설정</small></button></div>
  <span class="foot">${/Firefox/.test(navigator.userAgent) ? '파이어폭스에서는 첫 출격 준비가 오래 걸립니다. 크롬이나 엣지를 권장합니다' : `체험판: ${BU ? '서울과 부산을' : '서울을'} 되찾는 ${Object.keys(ENEMIES).length}개 스테이지`}</span><span class="ver">${window.S3 ? buildTag() : 'DEMO v0.3'}</span>${window.S3 && IOS3.tip ? `<p class="iosTip">${IOS3.tip}</p>` : ''}`;
    if (PREP3 && !/[?&]reel=0/.test(location.search) && !matchMedia('(prefers-reduced-motion:reduce)').matches && innerWidth > innerHeight) {   // 3탄 제목 배경: 게임 장면을 미리 찍은 영상(tools/title-video). 실시간 예고편과 달리 그래픽카드 준비가 필요 없음. 못 틀면 그림 그대로
      const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, autoplay: true, src: 'scenes/v3/title.mp4' }); v.id = 'gTitleV'; v.setAttribute('aria-hidden', 'true'); v.onplaying = () => v.classList.add('on'); $('gcv').parentNode.append(v); v.play().catch(() => {}); }
    t.classList.add('on'); document.body.classList.add('titleOn');
    const close = async start => { if (PREP3 && !X.booted) { if (LS.on) return; removeEventListener('keydown', key); if (start === true && FLOW) { STORY.once('open'); FLOW.go('lobby'); background(); } else await openGarage(); } else if (PREP3 && start === true && FLOW) { STORY.once('open'); FLOW.go('lobby'); }   // 첫 시작이면 오프닝이 로비를 덮고, 그동안 로비와 전투를 준비함
      { const v = $('gTitleV'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } } window.REEL3 && REEL3.stop(); t.classList.remove('on'); document.body.classList.remove('titleOn'); removeEventListener('keydown', key); X.view0(); if (FLOW && start === true) { if (!PREP3) FLOW.go('lobby'); } else { bgm('slice_hangar'); firstHelp(); } if (X.heat && !PREP3) X.heat(); };
    const key = e => { if (STORY.on) return; if (e.key === 'Enter') { e.preventDefault(); $('gStart').click(); } else if (/^[1-3]$/.test(e.key)) { const b = t.querySelectorAll('#gPicks button')[+e.key - 1]; if (b && !b.disabled) b.click(); } };
    if (X.reel) X.reel();
    if (window.SND && SND.warm) SND.warm(['ui.start', 'ui.click'], ['slice_title', 'slice_hangar']);
    addEventListener('keydown', key); if (window.SND && SND.ctx) bgm('slice_title'); else addEventListener('pointerdown', () => { if (document.body.classList.contains('titleOn')) bgm('slice_title'); }, { once: true });
    $('gStart').onclick = () => { try { window.SND && (SND.init(), SND.play('ui.start')); } catch (e) {} if (all) { S[DONE[city]] = 0; S.enemy = ks[0]; save(); if (!PREP3 || X.booted) renderAll(); } close(true); };
    $('gPick').onclick = () => $('gPicks').classList.toggle('on');
    t.querySelectorAll('#gPicks button').forEach(b => b.onclick = () => { S.at = S.enemy = b.dataset.k; S.op = cityOf(S.enemy); save(); if (!PREP3 || X.booted) renderAll(); close(); });
    if (N3 && window.S3) { const b = document.createElement('button'); b.className = 'mn'; b.id = 'gNew'; b.innerHTML = '새 기능 켜고 끄기<small>시험판</small>'; b.onclick = N3.panel; $('gSet').after(b); }
    if (STORY.enabled) { STORY.warm('open'); const b = document.createElement('button'); b.className = 'mn'; b.id = 'gStory'; b.innerHTML = '오프닝 다시 보기<small>27초</small>'; b.onclick = () => STORY.play('open').then(() => { if (document.body.classList.contains('titleOn')) bgm('slice_title'); }); $('gSet').before(b); }
    $('gSet').onclick = () => { if (window.SND) { const on = SND.on === false; if (SND.master) SND.setOn(on); else { SND.on = on; try { localStorage.setItem('ra_snd', JSON.stringify({ on, vol: SND.vol })); } catch (e) {} } } $('gSet').firstChild.textContent = '소리 ' + (window.SND && SND.on === false ? '끔' : '켬'); };
  }
  return title;
}
