/* 폰 가로 화면(2탄, 2026-12-23 윤호 "가로로 하는게 좋을거같아. 폰으로 다들 하는거같음").
   폰을 가로로 들면 화면 폭을 1000칸으로 정해 PC와 같은 배치로 그리고(body.land), 높이가 낮은 만큼만 아래 CSS로 줄임.
   세로로 들면 돌려 달라는 안내를 띄우고 전투를 멈춤. 안드로이드는 시작할 때 전체 화면 + 가로 고정을 시도하고, 안 되는 기기(아이폰)는 그대로 둠.
   글꼴·카메라·판정은 건드리지 않음. 손가락으로 쓰는 작은 화면에서만 켜짐 */
(() => {
  if (!window.S2 || !matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) > 600) return;
  const W = 1000, meta = document.querySelector('meta[name=viewport]'), css = document.createElement('style'); css.textContent = `
body.land{overflow:hidden;overscroll-behavior:none}
/* 제목 */
body.land #gTitle .tbox{left:44px;top:50%;bottom:auto}body.land #gTitle h1{font-size:54px}body.land #gTitle .eng{margin-top:2px;font-size:12px}body.land #gTitle .line{margin:8px 0 8px}body.land #gTitle .lore{margin:0 0 12px;font-size:15px}body.land #gTitle .mn{height:48px;margin-bottom:8px}body.land #gTitle .mn.go{height:56px}body.land #gTitle .mn small{display:none}body.land #gTitle .foot,body.land #gTitle .ver{display:none}body.land #gTitle .sub2 button{min-height:44px}
@media (max-height:440px){body.land #gTitle .tbox{display:flex;flex-wrap:wrap;gap:8px;width:452px}body.land #gTitle .tbox>:not(.mn){width:100%}body.land #gTitle h1{font-size:46px}body.land #gTitle .eng,body.land #gTitle .line,body.land #gTitle .sub2{margin:0}body.land #gTitle .lore{margin:0 0 4px}body.land #gTitle .mn{width:222px;margin:0}body.land #gTitle .mn.go{width:452px}body.inv2.land #gKd:has(button){display:none}html body.land #b3end .rs .im{height:44px!important}html body.land #b3end .rs .im img{max-height:42px}}   /* 낮은 화면(아이폰 카카오톡·사파리 가로 410 안팎): 제목 단추는 두 줄로, 부품 목록 위 설명은 빼서 카드가 보이게 */
/* 격납고: 기체는 왼쪽, 부품 목록은 오른쪽(위아래로 넘기고 왼쪽으로 끌면 집힘) */
body.land.slice .g-top{height:48px;padding:0 10px;gap:8px}body.land.slice .g-top h1{display:none}body.land.slice .g-top .tabs{margin:0;flex:none}body.land.slice .g-top .tabs button{width:156px;height:42px}body.land.slice #gTabs .s{display:none}body.land #gCap{flex:1;max-width:230px}body.land .g-top .home{min-height:42px}
body.land.slice .g-side{right:8px;top:6px;bottom:6px;width:452px;display:block;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}body.land.slice .g-ptabs{position:sticky;top:0;z-index:3;background:#0e1824}body.land.slice .g-ptabs button{min-height:44px;font-size:15px}
body.land.slice .g-list{overflow:visible;padding:8px 10px;gap:8px}body.land.slice .g-equip{padding:4px 10px 10px}body.land.slice .g-equip .cur button{min-height:40px;min-width:40px;font-size:13px}body.land.slice #gEq{display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;gap:8px;padding:5px 10px;scrollbar-width:none;touch-action:pan-x pan-y}body.land.slice #gEq>*{flex:none;margin:0}
body.land #gGuide{padding:5px 12px;font-size:14px}body.land #garage #gGuide button,body.land #gGuide button{min-height:40px}body.land #gGuide>p>small{font-size:12.5px}
body.land .g-pc .im,body.land #gList.wp .im{height:62px!important}body.land .g-pc .im img,body.land #gList.wp .im img{height:60px!important}body.land #gList.wp{padding-top:4px}body.land #gList.wp .im{height:46px!important}body.land #gList.wp .im{text-align:right}body.land #gList.wp .im img{height:46px!important;display:inline-block;margin:0 10px 0 auto}body.land #gList.wp .bd{padding:2px 11px 7px}body.land #gList.wp .ty{margin:0 0 3px}body.land .g-pc h4{font-size:15px}body.land .g-pc .r,body.land .g-pc .r b{font-size:13px;line-height:20px}body.land .g-pc .ty{font-size:12px}body.land .g-pc .bg{font-size:12px}body.land .g-pc .am i{font-size:12.5px;line-height:24px;padding:0 6px}body.land #gDet{font-size:13px;margin:0 12px;padding:8px 0}body.land .g-pc{-webkit-touch-callout:none}
body.land.slice .g-stats{left:10px;bottom:8px;gap:6px}body.land.slice .g-stats>:not(.load):not(#gAmmo){display:none}body.land.slice .g-stats .load{width:180px}body.land #gStats2{display:none}body.land.slice #gArmBox{right:468px!important;top:8px!important}body.land .g-view>#gChip{right:468px!important;top:56px}body.land #gChip b,body.land.dialOn #gChip{display:none}body.land #garage #gChip button{min-height:40px;padding:0 9px}body.land #gLines,body.land #gCo{display:none}
body.land.slice .g-bot{height:60px;padding:0 10px 2px;align-items:center}body.land.slice .g-bot>*{margin-top:0;margin-bottom:0}body.land .g-bot .lab,body.land #gMsg:not(:empty).ok,body.land #gSave,body.land #gLoad{display:none!important}body.land.slice .g-bot .go{width:300px;height:48px}body.land .g-bot .go small{display:none}body.land #gOver{bottom:66px}
body.land #garage #gSlots button{min-width:112px;font-size:15px;min-height:50px}body.land #garage #gSlots button small{font-size:12px}
/* 전투·정비·결과: 글자는 그대로 두고 빈칸만 줄임. 다음 단추는 늘 아래에 보이게 */
body.land #b3pit{width:640px;padding:10px 14px}body.land #b3pit button.best{padding:9px 14px;margin:2px 0 8px}body.land #b3pit h4{margin:7px 0 4px}body.land #b3pit button,body.land #b3pit summary{font-size:14px}body.land #b3pit button small,body.land #b3pit .sub{font-size:12.5px}
body.land #b3d.slice #b3end:not(:has(.sc)){padding:8px 12px 0}body.land #b3end .why{margin:0 0 6px;padding:5px 12px 5px 6px;font-size:14px}body.land #b3end .rs h3{font-size:32px}body.land #b3end .rs .esub{margin:2px 0 0}body.land #b3end .rs .cards{margin:10px 0 0;gap:12px}
body.land #b3end .rs .im{height:66px!important}body.land #b3end .rs .im img{max-height:64px}body.land #b3end .rs .bd{padding:8px 14px 10px}body.land #b3end .rs .op{margin:2px 0 5px}body.land #b3end .rs .pk{min-height:36px}body.land #b3end kbd{display:none}body.land #coach3 .cCap{font-size:14.5px;padding:5px 14px}body.land #b3end .rs .row{position:sticky;bottom:0;z-index:4;margin:8px -12px 0;padding:6px 12px;background:rgba(8,13,20,.94);border-top:1px solid #2c4a63}
body.land #b3d:has(#coach3 .cCap) .aimH{visibility:hidden}
/* 세로 안내 */
#turn{position:fixed;inset:0;z-index:2000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:#0a111b;color:#e3ecf4;font:16px/1.5 'IBM Plex Sans KR',sans-serif;text-align:center;word-break:keep-all}#turn.on{display:flex}
#turn i{display:block;width:62px;height:112px;border:3px solid #f2b134;border-radius:12px;box-shadow:0 0 30px rgba(242,177,52,.3);animation:turnP 2.2s ease-in-out infinite}@keyframes turnP{0%,25%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}#turn b{font-size:22px;color:#f2b134}#turn p{margin:0;color:#9fb6c8;font-size:14px}
#turn button{min-height:52px;padding:0 26px;border:0;border-radius:6px;background:#f2b134;color:#14100a;font:700 17px 'IBM Plex Sans KR',sans-serif}#turn button.x{min-height:44px;background:none;color:#8aa0b4;font-weight:400;font-size:14px;text-decoration:underline}@media (prefers-reduced-motion:reduce){#turn i{animation:none;transform:rotate(-90deg)}}`;
  document.head.appendChild(css);
  const canFull = !!(document.documentElement.requestFullscreen && screen.orientation && screen.orientation.lock);
  const full = async () => { try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch (e) {} };
  /* 안드로이드 크롬은 전체 화면이 되면 위 viewport 폭을 무시함(폭이 다시 폰 크기로). 그때는 화면 전체를 zoom으로 줄이고, 폭을 묻는 @media를 1000칸 기준으로 다시 판정함 */
  const MQ = new Map(); let fit = 0;
  function media() {
    const ok = q => q.split(',').some(p => [...p.matchAll(/\((min|max)-(width|height):\s*([\d.]+)px\)/g)].every(([, m, a, v]) => { const n = a === 'width' ? W : innerHeight / fit; return m === 'min' ? n >= +v : n <= +v; }));
    const walk = L => { for (const r of L) { if (r.media && r.cssRules) { const q = MQ.get(r) || r.media.mediaText; if (/^[^a-z]*(\((min|max)-(width|height):[^)]*\)( and |, )?)+$/i.test(q)) { MQ.set(r, q); const t = !fit ? q : ok(q) ? 'all' : 'not all'; if (r.media.mediaText !== t) r.media.mediaText = t; } walk(r.cssRules); } } };
    for (const s of document.styleSheets) try { walk(s.cssRules); } catch (e) {}
  }
  function zoom() {
    const z = window.LAND() && innerWidth < W * .97 ? innerWidth / W : 0; if (z === fit) return; fit = z;
    if (z) document.documentElement.style.setProperty('--uz', z); else document.documentElement.style.removeProperty('--uz'); media(); dispatchEvent(new Event('resize'));
  }
  new MutationObserver(L => { if (fit && L.some(m => [...m.addedNodes].some(n => n.nodeName === 'STYLE'))) media(); }).observe(document.head, { childList: true });
  let el = null, keep = false, held = false;
  function tick() {
    const up = matchMedia('(orientation:portrait)').matches, land = !up, B = document.body; if (!B) return;
    const want = land ? `width=${W}${window.S3 ? ',viewport-fit=cover' : ''}` : 'width=device-width,initial-scale=1';   // cover: 전체 화면에서 카메라 구멍 옆에 남던 흰 띠까지 채움(3탄)
    if (meta.content !== want) meta.content = want;
    if (B.classList.contains('land') !== land) { B.classList.toggle('land', land); setTimeout(() => dispatchEvent(new Event('resize')), 60); }
    if (!el) { el = document.createElement('div'); el.id = 'turn'; el.setAttribute('role', 'dialog'); el.innerHTML = `<i aria-hidden="true"></i><b>폰을 가로로 돌려 주세요</b><p>${canFull ? '버튼을 누르면 전체 화면으로 바뀝니다.' : '화면이 돌아가지 않으면 폰의 회전 잠금을 풀어 주세요.'}</p>${canFull ? '<button class="f">가로로 시작</button>' : ''}<button class="x">세로로 계속하기</button>`; B.appendChild(el);
      if (canFull) el.querySelector('.f').onclick = full; el.querySelector('.x').onclick = () => { keep = true; tick(); }; }
    const on = up && !keep; el.classList.toggle('on', on);
    if (on && !held) { held = true; window.__b3hold = true; } else if (!on && held) { held = false; window.__b3hold = false; }   // 돌리는 동안 전투를 멈춤
  }
  window.LAND = () => !!document.body && document.body.classList.contains('land');
  let zt = 0; tick(); addEventListener('resize', () => { tick(); clearTimeout(zt); zt = setTimeout(zoom, 120); }); setTimeout(zoom, 300); if (screen.orientation) screen.orientation.addEventListener('change', tick);
  addEventListener('click', e => { if (canFull && !window.S3 && document.body.classList.contains('land') && e.target.closest && e.target.closest('#gStart,#gPicks button')) full(); });   // 주소 줄을 숨겨 화면을 넓게
})();
