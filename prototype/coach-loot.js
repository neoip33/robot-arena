/* 예비 칸(loot.js)을 처음 보는 사람 안내 (2026-12-23 윤호가 노획을 기본 2탄에 켜면서).
   화면을 막지 않는 쪽지 두 장: 처음 열렸을 때 왜 하는지, 하나 붙인 뒤 어떻게 끝내는지. 끌어다 놓는 법은 예비 칸 위쪽 글이 맡으므로 여기서 되풀이하지 않음.
   본 것과 끄기는 전투 안내(coach.js)와 같이 기억함(열쇠 loot, loot-done). loot.js가 때마다 LOOTTIP(화면, 'open' | 'hold' | 'done' | '')을 부름 */
(function () {
  'use strict';
  const T = {
    loot: ['부순 적의 부품을 써 보세요', '이제 수리 대신, <b>망가진 내 부품</b>을 이걸로 바꿔 달아요. 몇 개든 돼요'],
    'loot-done': ['잘 붙었어요', '더 붙여도 되고, 다 했으면 <b>정비 마치기</b>를 누르세요'] };
  const css = `
#cLoot{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:3;box-sizing:border-box;width:max-content;max-width:min(380px,calc(100% - 24px));padding:12px 16px 8px;border:1px solid #f2b134;border-radius:8px;background:rgba(12,19,29,.96);color:#e3ecf4;font:16px/1.5 'IBM Plex Sans KR',sans-serif;word-break:keep-all;animation:cLoot .18s ease-out}
#cLoot h4{margin:0 0 2px;font-size:18px;line-height:1.35;color:#f2b134}#cLoot p{margin:0}#cLoot b{color:#fff}
#loot #cLoot button{display:block;min-height:32px;margin:2px 0 0 auto;padding:0 2px;border:0;background:none;color:#9fb4c6;font-size:13px;font-weight:400;text-decoration:underline;text-underline-offset:3px}
body.land #cLoot{left:12px;top:12px;bottom:auto;transform:none;max-width:222px;font-size:15px;padding:10px 12px 4px}
@keyframes cLoot{from{opacity:0}}@media (max-width:760px){#cLoot{font-size:15px;padding:10px 14px 6px}}@media (prefers-reduced-motion:reduce){#cLoot{animation:none}}`;
  let box = null, key = '';
  const hide = () => { if (box) box.remove(); box = null; key = ''; };
  function show(root, k) {
    if (key === k) return; hide(); if (!document.getElementById('cLootCss')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'cLootCss', textContent: css }));
    key = k; box = Object.assign(document.createElement('div'), { id: 'cLoot', innerHTML: `<h4>${T[k][0]}</h4><p>${T[k][1]}</p>` }); box.setAttribute('role', 'status');
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: '안내 그만 보기' }); b.onclick = () => { window.COACH3.off(); hide(); }; box.appendChild(b); root.querySelector('.vw').appendChild(box);
  }
  window.LOOTTIP = (root, when) => {
    const c = window.COACH3; if (!when || !c || !c.on) return hide(); const seen = c.state().seen;
    if (when === 'hold') { if (key === 'loot-done') c.know('loot-done'); return hide(); }   // 집으면 비켜 줌. 놓치면 아직 못 붙인 것이라 다시 나옴
    if (when === 'open') { if (!seen.includes('loot')) show(root, 'loot'); return; }
    c.know('loot'); if (!seen.includes('loot-done')) { show(root, 'loot-done'); c.know('loot-done'); }
  };
})();
