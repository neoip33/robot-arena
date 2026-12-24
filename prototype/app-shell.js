/* 폰에서 화면 가득 하기 (2026-12-24 윤호 "위에 하양 띠 없애줘": 카카오톡 안에서 열면 위아래에 주소 줄·메뉴 줄이 남음)
   1. 카카오톡 안에서 열리면 가벼운 넘김 쪽(open.html)으로 보내 크롬·사파리로 엶. 무거운 게임 파일을 두 번 받지 않게 head 맨 앞에서 부름. "여기서 그냥 하기"는 주소에 &inapp=1
   2. 첫 터치 때 전체 화면 + 가로 고정. 풀리면 왼쪽 위에 다시 들어가는 단추. 아이폰은 브라우저가 전체 화면을 막아 홈 화면 추가만 됨
   3. 홈 화면에 추가하면 주소 줄 없이 열림(app/slice3.webmanifest, app/lab.webmanifest)
   PC와 자동 검사(navigator.webdriver)에서는 아무것도 안 함. 검사에서 켜 보려면 주소에 &shell=1 */
(() => {
  'use strict';
  const Q = new URLSearchParams(location.search), file = location.pathname.split('/').pop().replace(/\.html$/, '');   // 인터넷(Cloudflare)에서는 주소에 .html이 빠짐
  if (/KAKAOTALK[ /]\d/.test(navigator.userAgent) && !Q.has('inapp')) { location.replace('open.html?to=' + encodeURIComponent(file + '.html' + location.search)); return; }
  if (Q.get('slice') !== '3' && file !== 'lab') return;
  const add = (tag, o) => document.head.appendChild(Object.assign(document.createElement(tag), o)), lab = Q.has('lab') || file === 'lab';
  add('link', { rel: 'manifest', href: `app/${lab ? 'lab' : 'slice3'}.webmanifest` }); add('link', { rel: 'apple-touch-icon', href: 'app/icon-192.png' });
  for (const [name, content] of [['theme-color', '#0a1422'], ['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'black'], ['apple-mobile-web-app-title', lab ? '전투 시험장' : '서울 탈환']]) add('meta', { name, content });

  const root = document.documentElement, app = matchMedia('(display-mode:fullscreen)').matches || matchMedia('(display-mode:standalone)').matches;   // app: 홈 화면에서 연 것
  if (app || window !== top || !matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) > 600 || !root.requestFullscreen || navigator.webdriver && !Q.has('shell')) return;
  let b = null;
  const full = async () => { try { if (!document.fullscreenElement) await root.requestFullscreen({ navigationUI: 'hide' }); if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) {} show(); };
  function show() {
    if (!document.body) return;
    if (!b) { document.head.appendChild(Object.assign(document.createElement('style'), { textContent: `#fullGo{position:fixed;left:0;top:80px;z-index:1500;width:48px;height:48px;padding:0;display:none;place-items:center;border:1px solid #3d6585;border-left:0;border-radius:0 8px 8px 0;background:rgba(10,20,34,.88);color:#7fe8ff;cursor:pointer}body.titleOn #fullGo{top:6px}#fullGo.on{display:grid}#fullGo svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#fullGo:focus-visible{outline:2px solid #fff}` }));
      b = document.createElement('button'); b.id = 'fullGo'; b.type = 'button'; b.setAttribute('aria-label', '전체 화면으로'); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>'; b.onclick = e => { e.stopPropagation(); full(); }; document.body.appendChild(b); }
    b.classList.toggle('on', !document.fullscreenElement);
  }
  // 첫 터치 한 번만 스스로 들어감. 그 뒤에 일부러 풀었으면 단추로만
  const first = e => { if (e.target.closest && e.target.closest('#turn .x')) return; removeEventListener('click', first, true); full(); };
  addEventListener('click', first, true); document.addEventListener('fullscreenchange', show);
})();
