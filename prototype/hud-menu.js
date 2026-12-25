/* 왼쪽 메뉴(로비·월드맵 공용). 윤호 기준 그림의 떠 있는 판 모양: 왼쪽 끝에 붙고 오른쪽 모서리가 비스듬히 깎임
     hudMenu({ el, active: 'hangar', onPick(id) })   id = hangar | map | supply | store | versus (store는 supply가 잠기지 않은 3탄에만 나옴)
   el(position:fixed/absolute로 화면을 덮는 요소) 안에 판을 하나 넣음. 크기는 CSS 변수 --u(1344×756 기준 1px)를 따르고, 없으면 여기서 정함 */
const I = {
  hangar: '<path d="M3 13.2 16 5l13 8.2V28h-4V16H7v12H3z" fill="currentColor"/><path d="M9.5 18.5h13V21h-13zM9.5 22.4h13V25h-13zM9.5 26.3h13V28h-13z" fill="currentColor"/>',
  map: '<circle cx="16" cy="16" r="12.4" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 9.5c2-2.6 5-3.6 7.600-3.500l1.400 2-2 1.400.6 2-2.600 1.200-.4 2.400-2.800-.6L7.600 16l2.400 1.600 2.800.8 1 2.400-1.600 2-.6 3.200-2-2.600-.8-3.600-3-2.800C5.300 14 6.200 11.600 8 9.500zM20 7.200l4.200 2.600 2.800 4.600-1 1.600-2.400-.6-1.200 1.800 1.600 2.200-1.400 3.200-2.200 2-1.400-3.400.4-2.600-2.200-1.600.4-3 2.200-1.400-.8-2.600z" fill="currentColor"/>',
  supply: '<path d="M11 9V6.500h10V9h7a1.500 1.500 0 0 1 1.500 1.500V16h-10v-1.800h-7V16h-10v-5.500A1.500 1.500 0 0 1 4 9zm2.200 0h5.600V8.300h-5.600z" fill="currentColor"/><path d="M2.500 17.600h10v2.200h7v-2.200h10V26a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 26z" fill="currentColor"/><path d="M14.200 15.600h3.600v2.800h-3.600z" fill="currentColor"/>',
  store: '<path d="M4 5h24v6.500H4zM5.500 13h21v14h-21zM12.500 16h7v2.600h-7z" fill="currentColor" fill-rule="evenodd"/>',
  versus: '<path d="M4 4l5 1.200 13.200 14.400 2.200-1.600 1.400 1.600-3 2.800 4.200 4.600-2 2-4.600-4.400-2.800 3-1.600-1.400 1.600-2.200L5.200 9z" fill="currentColor"/><path d="M28 4l-5 1.200-5.400 5.900 3.200 3.500L26.800 9zM14.200 14.800 9.800 19.600 7.600 18l-1.400 1.600 3 2.800L5 27l2 2 4.600-4.400 2.800 3 1.600-1.400-1.600-2.200 3-3z" fill="currentColor"/>' };
const ITEMS = [['hangar', '격납고'], ['map', '작전 지도'], ['supply', '보급'], ['store', '보관함'], ['versus', '대전']];
const LOCK = '<svg class="lk" viewBox="0 0 12 14" aria-hidden="true"><path d="M3 6V4a3 3 0 0 1 6 0v2h1.200v7H1.800V6zm1.500 0h3V4a1.500 1.500 0 0 0-3 0z" fill="currentColor"/></svg>';
const CSS = `
.hm{--hu:var(--u,clamp(.72px,min(100vw/1344,100vh/756),1.7px));position:absolute;left:0;top:50%;transform:translateY(-50.5%);width:calc(91*var(--hu));padding:calc(12*var(--hu)) 0 calc(6*var(--hu));background:#3d6375;clip-path:polygon(0 0,86% 0,100% calc(14*var(--hu)),100% calc(100% - 16*var(--hu)),84% 100%,0 100%);pointer-events:auto;font-family:'IBM Plex Sans KR',sans-serif}
.hm::before{content:'';position:absolute;inset:1px 1px 1px 0;background:linear-gradient(180deg,#0d1a27f5,#0a1422f5);clip-path:polygon(0 0,86% 0,100% calc(14*var(--hu)),100% calc(100% - 16*var(--hu)),84% 100%,0 100%)}
.hm button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(5*var(--hu));width:100%;height:calc(88*var(--hu));min-height:44px;padding:0;border:0;background:none;color:#9db4c2;font:600 calc(15*var(--hu))/1.2 'IBM Plex Sans KR',sans-serif;cursor:pointer;transition:color .15s,background .15s}
.hm button+button::before{content:'';position:absolute;left:14%;right:14%;top:0;height:1px;background:#2b4a5e}
.hm button>svg:first-child{width:calc(36*var(--hu));height:calc(36*var(--hu))}
.hm button:hover{color:#dce8f0;background:rgba(95,224,208,.07)}.hm button:focus-visible{outline:2px solid #5fe0d0;outline-offset:-3px}
.hm button.on{color:#eafffb;background:linear-gradient(90deg,rgba(95,224,208,.42),rgba(95,224,208,.12));box-shadow:inset calc(4*var(--hu)) 0 0 #5fe0d0,inset 0 0 calc(18*var(--hu)) rgba(95,224,208,.28)}.hm button.on>svg:first-child{color:#a9fff1;filter:drop-shadow(0 0 calc(6*var(--hu)) rgba(95,224,208,.8))}.hm button.on::before,.hm button.on+button::before{display:none}
.hm .lk{position:absolute;right:calc(17*var(--hu));top:calc(12*var(--hu));width:calc(11*var(--hu));height:calc(13*var(--hu));color:#f2b134}
/* 열지 않은 회수 상자 수 */
.hm button[data-n]::after{content:attr(data-n);position:absolute;right:calc(14*var(--hu));top:calc(8*var(--hu));min-width:18px;padding:0 4px;background:#f2b134;color:#1a1203;font:700 12px/18px 'IBM Plex Sans KR',sans-serif;text-align:center}
@media (max-height:520px){.hm button{font-size:12px}}
@media (max-height:400px){.hm{padding:6px 0 4px}.hm button{height:49px;gap:2px}.hm button>svg:first-child{width:22px;height:22px}.hm .lk{top:5px}}
@media (prefers-reduced-motion:reduce){.hm button{transition:none}}`;
export function hudMenu({ el, active = 'hangar', onPick, locked = ['supply', 'versus'] }) {
  if (!document.getElementById('hmCss')) { const s = document.createElement('style'); s.id = 'hmCss'; s.textContent = CSS; document.head.appendChild(s); }
  const n = document.createElement('nav'); n.className = 'hm'; n.setAttribute('aria-label', '주 메뉴');
  n.innerHTML = ITEMS.filter(([id]) => id !== 'store' || !locked.includes('supply')).map(([id, t]) => `<button data-id="${id}"${id === active ? ' class="on" aria-current="page"' : ''}${locked.includes(id) ? ' aria-label="' + t + ' (잠김)"' : ''}><svg viewBox="0 0 32 32" aria-hidden="true">${I[id]}</svg>${t}${locked.includes(id) ? LOCK : ''}</button>`).join('');
  n.addEventListener('click', e => { const b = e.target.closest('button'); if (b && onPick) onPick(b.dataset.id); });
  n.badge = (id, v) => { const b = n.querySelector(`[data-id=${id}]`); if (v) b.dataset.n = v; else delete b.dataset.n; };   // 단추 모서리 숫자(0이면 지움)
  el.appendChild(n); return n;
}
