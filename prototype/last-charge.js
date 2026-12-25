/* 자폭 돌진 단추(체험판 2탄). 내 기체가 무기를 모두 잃으면 화면 아래 가운데에 나타남. 경기당 한 번.
   판정은 battle-sim.js의 SIM.selfDestruct, 폭발 그림은 assembly-3d.html의 boom 사건이 맡음 */
(() => {
  if (!window.S2) return;
  const css = `#lastGo{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);z-index:7;display:none;min-width:210px;padding:11px 20px 10px;border:2px solid #ff5a4a;border-radius:8px;background:rgba(40,12,14,.94);color:#fff;font:700 18px/1.25 'IBM Plex Sans KR',sans-serif;text-align:center;cursor:pointer;animation:lastGo 1s ease-in-out infinite alternate}
#lastGo.far{border-color:#7a5a58;background:rgba(28,22,26,.94);color:#cdbfbd;animation:none}#lastGo small{display:block;margin-top:2px;font-size:13px;font-weight:500;color:#ffc2b8}#lastGo.on{display:block}#lastGo:hover,#lastGo:focus-visible{background:#6d1c1c}
@keyframes lastGo{to{box-shadow:0 0 22px rgba(255,90,74,.75)}}
#b3d.cinema #lastGo,#b3d:has(#b3pit.open) #lastGo,#b3d:has(#b3end.open) #lastGo{display:none}
@media (max-width:760px){#lastGo{bottom:196px;font-size:16px;width:max-content}}@media (prefers-reduced-motion:reduce){#lastGo{animation:none}}`;
  let el;
  const live = () => { const b = window.RA && RA.B3, S = b && b.S; return S && !b.cine && !b.pit && !b.result && !S.over && !S.A.dead && !S.A.boom && !S.A.boomUsed && !RA.SIM.armed(S.A) ? S : null; };
  const go = () => { const S = live(); if (S && RA.SIM.selfDestruct(S, 'A')) el.classList.remove('on'); };
  setInterval(() => {
    const S = live();
    if (!el) { const st = S && document.getElementById('b3stage'); if (!st) return;
      document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
      el = Object.assign(document.createElement('button'), { id: 'lastGo', type: 'button', innerHTML: '자폭 돌진 (R)<small></small>' });
      el.addEventListener('click', go); st.appendChild(el); }
    el.classList.toggle('on', !!S);
    if (S) {   // 다리가 성하면 65m에서도 닿음. 부서지면 느려서 40m 안팎부터 못 닿음(개발 4팀 자동 플레이로 잼)
      const d = Math.hypot(S.A.x - S.B.x, S.A.y - S.B.y), far = S.A.hp.legs <= 0 && d > 38;
      el.classList.toggle('far', far); const t = `상대까지 ${Math.round(d)}m · ` + (far ? '하체가 부서져 닿지 못할 수 있음' : '내 기체도 함께 파괴'); if (el.lastChild.textContent !== t) el.lastChild.textContent = t; }
  }, 100);
  addEventListener('keydown', e => { if (e.code === 'KeyR' && !e.repeat && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && live()) { e.preventDefault(); go(); } });
})();
