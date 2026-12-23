/* 지원 사격(2탄 기본, 주소 &loot=0 이면 없음. 2026-12-23 윤호 "못 쓰게 된 호기가 지원 포격을 맡는다").
   부서진 내 기체에 성한 원거리 무기가 남아 있으면, 라운드마다 한 번 단추(T)로 뒤에서 쏘게 함. 상대도 같은 기준으로 스스로 씀.
   계산은 battle-sim.js의 supportCan·supportFire. 여기는 누가 쏠지 고르기(pick)·단추·알림·날아오는 탄의 출발점(from)만 맡음 */
(() => {
  if (!window.LOOT) return;
  const css = `#supGo{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);z-index:7;display:none;min-width:200px;padding:10px 20px 9px;border:2px solid #7fe8ff;border-radius:8px;background:rgba(10,34,46,.94);color:#eafcff;font:700 18px/1.25 'IBM Plex Sans KR',sans-serif;text-align:center;cursor:pointer;animation:supGo 1.1s ease-in-out infinite alternate;touch-action:manipulation}
#supGo.on{display:block}#supGo small{display:block;margin-top:2px;font-size:13px;font-weight:500;color:#a9dcea}#supGo:hover,#supGo:focus-visible{background:#14566b}#supGo:has(~#lastGo.on),#lastGo.on~#supGo{bottom:148px}@keyframes supGo{to{box-shadow:0 0 22px rgba(127,232,255,.7)}}
#supSay{position:absolute;left:50%;top:104px;transform:translateX(-50%);z-index:7;display:none;padding:8px 20px;border:1px solid #7fe8ff;border-radius:6px;background:rgba(8,18,28,.92);color:#7fe8ff;font:700 19px/1.3 'IBM Plex Sans KR',sans-serif;white-space:nowrap;pointer-events:none}#supSay.on{display:block;animation:supSay .18s ease-out}#supSay.b{border-color:#ff5a4a;color:#ff8a7a}@keyframes supSay{from{opacity:0;transform:translate(-50%,-8px)}}
#b3d.cinema #supGo,#b3d:has(#b3pit.open) #supGo,#b3d:has(#b3end.open) #supGo,#b3d:has(#aim3.slow) #supGo,#b3d:has(#b3pit.open) #supSay,#b3d:has(#b3end.open) #supSay{display:none}
@media (max-width:760px){#supGo{bottom:196px;font-size:16px;width:max-content}#supGo:has(~#lastGo.on),#lastGo.on~#supGo{bottom:266px}#supSay{font-size:16px;top:118px}}@media (prefers-reduced-motion:reduce){#supGo,#supSay{animation:none}}`;
  let go, say, off = 0;
  const live = () => { const b = window.RA && RA.B3, S = b && b.S; return S && !b.cine && !b.pit && !b.result && RA.SIM.supportCan(S, 'A') ? S : null; };
  const fire = () => { const S = live(); if (S && RA.SIM.supportFire(S, 'A')) go.classList.remove('on'); };
  function setup() {
    if (go) return true; const st = document.getElementById('b3stage'); if (!st) return false; document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    const key = matchMedia('(pointer:coarse)').matches ? '' : ' (T)'; go = Object.assign(document.createElement('button'), { id: 'supGo', type: 'button', innerHTML: `지원 사격${key}<small></small>` }); go.addEventListener('click', fire);
    say = Object.assign(document.createElement('div'), { id: 'supSay' }); say.setAttribute('aria-live', 'polite'); st.append(go, say); return true;
  }
  setInterval(() => { const S = live(); if (!S && !go) return; if (!setup()) return; go.classList.toggle('on', !!S); if (S) { const t = `부서진 ${S.sup.A.name}가 뒤에서 쏴요 · 라운드마다 한 번`; if (go.lastChild.textContent !== t) go.lastChild.textContent = t; } if (off && performance.now() > off) { off = 0; say.classList.remove('on'); } }, 100);
  addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && live()) { e.preventDefault(); fire(); } });
  window.SUP3 = {
    /** 부서진 기체 가운데 남은 원거리 무기의 한 번 피해가 가장 큰 것. 없으면 null */
    pick(L) { let best = null, bs = 0; for (const r of L) { if (!r.dead || !r.build || r.boss) continue; const m = RA.SIM.makeBot(r.build, 0, 1), hp = r.hp || m.max, s = m.guns.reduce((a, g) => a + (g.w.kind !== '근접' && (hp[g.part] ?? m.max[g.part]) > 0 ? g.w.dmg : 0), 0); if (s > bs) { bs = s; best = r; } } return best && { build: best.build, hp: { ...best.hp }, name: best.name }; },
    /** 한 묶음의 첫 발에서 알림 */
    said(e) { if (!setup()) return; say.className = e.who === 'B' ? 'on b' : 'on'; say.textContent = e.who === 'B' ? `적 지원 사격 · ${e.name}` : `${e.name} 지원 사격`; off = performance.now() + 2400; },
  };
})();
