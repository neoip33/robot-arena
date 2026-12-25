/* 지원 사격(2탄 기본, 주소 &loot=0 이면 없음. 2026-12-23 윤호 "못 쓰게 된 호기가 지원 포격을 맡는다").
   부서진 내 기체에 성한 원거리 무기가 남아 있으면, 라운드마다 한 번 단추(T)로 뒤에서 쏘게 함. 상대도 같은 기준으로 스스로 씀.
   계산은 battle-sim.js의 supportCan·supportFire. 여기는 누가 쏠지 고르기(pick)·단추·알림·날아오는 탄의 출발점(from)만 맡음 */
(() => {
  if (!window.LOOT) return;
  const css = `#supGo{position:absolute;left:50%;bottom:74px;transform:translateX(-50%);z-index:7;display:none;min-width:200px;padding:10px 20px 9px;border:2px solid #7fe8ff;border-radius:8px;background:rgba(10,34,46,.94);color:#eafcff;font:700 18px/1.25 'IBM Plex Sans KR',sans-serif;text-align:center;cursor:pointer;animation:supGo 1.1s ease-in-out infinite alternate;touch-action:manipulation}
#supGo.on{display:block}#supGo small{display:block;margin-top:2px;font-size:13px;font-weight:500;color:#a9dcea}#supGo:hover,#supGo:focus-visible{background:#14566b}#supGo:has(~#lastGo.on),#lastGo.on~#supGo{bottom:148px}@keyframes supGo{to{box-shadow:0 0 22px rgba(127,232,255,.7)}}
#supSay{position:absolute;left:50%;top:104px;transform:translateX(-50%);z-index:7;display:none;padding:8px 20px;border:1px solid #7fe8ff;border-radius:6px;background:rgba(8,18,28,.92);color:#7fe8ff;font:700 19px/1.3 'IBM Plex Sans KR',sans-serif;white-space:nowrap;pointer-events:none}#supSay.on{display:block;animation:supSay .18s ease-out}#supSay.b{border-color:#ff5a4a;color:#ff8a7a}@keyframes supSay{from{opacity:0;transform:translate(-50%,-8px)}}
#b3d.cinema #supGo,#b3d:has(#b3pit.open) #supGo,#b3d:has(#b3end.open) #supGo,#b3d:has(#aim3.slow) #supGo,#b3d:has(#b3pit.open) #supSay,#b3d:has(#b3end.open) #supSay{display:none}
@media (max-width:760px){#supGo{bottom:196px;font-size:16px;width:max-content}#supGo:has(~#lastGo.on),#lastGo.on~#supGo{bottom:266px}#supSay{font-size:16px;top:118px}}@media (prefers-reduced-motion:reduce){#supGo,#supSay{animation:none}}
#supGo.am{cursor:default;padding:8px 10px 10px}#supGo.am:hover{background:rgba(10,34,46,.94)}#supGo .L{display:grid;grid-template-columns:repeat(var(--n,3),auto);gap:6px;justify-content:center;margin-top:6px}#supGo .L button{min-width:104px;white-space:nowrap;min-height:44px;padding:5px 8px;border:1px solid var(--c);border-radius:6px;background:rgba(6,16,26,.9);color:var(--c);font:700 15px/1.2 'IBM Plex Sans KR',sans-serif;cursor:pointer;touch-action:manipulation}#supGo .L small{margin-top:1px;font-size:12px}#supGo i{font-style:normal}#supGo .amI{width:18px;height:18px;margin-right:5px;vertical-align:-4px}#supGo .L button:hover,#supGo .L button:focus-visible{background:#14566b}#supGo .L button.amR{border-width:2px;box-shadow:0 0 0 2px rgba(127,232,255,.25)}
@media (max-height:480px){#supGo.am:not(:has(~#lastGo.on)){bottom:14px}#supGo.am{padding:5px 8px 7px;font-size:15px}#supGo.am>small{display:none}#supGo .L{margin-top:4px;gap:5px}#supGo .L button{min-width:92px;font-size:15px}#supGo .L button small{display:none}#supGo .L button.amR small{display:inline;margin-left:5px;font-size:12px}#supGo .L button.amR small i{display:none}}`;
  let go, say, off = 0;
  const live = () => { const b = window.RA && RA.B3, S = b && b.S; return S && !b.cine && !b.pit && !b.result && RA.SIM.supportCan(S, 'A') ? S : null; };
  /* 탄 고르기(3탄, C.support.ammo): 남은 무기가 쏠 수 있는 탄마다 단추 하나. 추천 = 상대 AI와 같은 기준(supportPick), T는 추천 탄으로 쏨 */
  const AM = !!window.NEW4, fire = ammo => { const S = live(); if (!S) return; const k = AM ? ammo || RA.SIM.supportPick(S, 'A') : undefined; if (RA.SIM.supportFire(S, 'A', k)) { go.classList.remove('on'); } };
  let list = '';
  function ammos(S) {
    const ks = RA.SIM.supportAmmo(S, 'A'), rec = RA.SIM.supportPick(S, 'A'), k = ks + '|' + rec; if (k === list) return; list = k;
    go.lastChild.style.setProperty('--n', Math.min(3, ks.length)); go.lastChild.innerHTML = ks.map(k => { const a = AMMO_INFO[k]; return `<button type="button" data-am="${k}" data-tip="sup||${k}" class="${k === rec ? 'amR' : ''}" style="--c:${a.col}">${window.AMMO_ICON ? AMMO_ICON(k) : ''}${a.name}<small>${k === rec ? '추천<i> · ' + a.use + '</i>' : a.use}</small></button>`; }).join('');
  }
  function setup() {
    if (go) return true; const st = document.getElementById('b3stage'); if (!st) return false; document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    const key = matchMedia('(pointer:coarse)').matches ? '' : ' (T)'; go = document.createElement(AM ? 'div' : 'button'); go.id = 'supGo'; go.innerHTML = `지원 사격${AM && key ? ' (T 키: 추천 탄)' : key}<small></small>${AM ? '<div class="L"></div>' : ''}`;
    if (AM) { go.className = 'am'; go.setAttribute('role', 'group'); go.setAttribute('aria-label', '지원 사격 탄 고르기'); go.addEventListener('click', e => { const b = e.target.closest('[data-am]'); if (b) fire(b.dataset.am); }); } else { go.type = 'button'; go.addEventListener('click', () => fire()); }
    say = Object.assign(document.createElement('div'), { id: 'supSay' }); say.setAttribute('aria-live', 'polite'); st.append(go, say); return true;
  }
  setInterval(() => { const S = live(); if (!S && !go) return; if (!setup()) return; go.classList.toggle('on', !!S); if (S) { const t = `부서진 ${JO3(S.sup.A.name,'이가')} ${RA.SIM.C.support.barrage.on ? '상대가 있는 자리에 포탄을 쏟아붓습니다' : '뒤에서 지원합니다'}. 라운드마다 한 번 쓸 수 있습니다`; const sm = go.querySelector(':scope>small'); if (sm.textContent !== t) sm.textContent = t; if (AM) ammos(S); } if (off && performance.now() > off) { off = 0; say.classList.remove('on'); } }, 100);
  addEventListener('keydown', e => { if (e.code === 'KeyT' && !e.repeat && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && live()) { e.preventDefault(); fire(); } });
  window.SUP3 = {
    /** 부서진 기체 가운데 남은 원거리 무기의 한 번 피해가 가장 큰 것. 없으면 null */
    pick(L) { let best = null, bs = 0; for (const r of L) { if (!r.dead || !r.build || r.boss) continue; const m = RA.SIM.makeBot(r.build, 0, 1), hp = r.hp || m.max, s = m.guns.reduce((a, g) => a + (g.w.kind !== '근접' && (hp[g.part] ?? m.max[g.part]) > 0 ? g.w.dmg : 0), 0); if (s > bs) { bs = s; best = r; } } return best && { build: best.build, hp: { ...best.hp }, name: best.name }; },
    /** 한 묶음의 첫 발에서 알림 */
    said(e) { if (!setup()) return; say.className = e.who === 'B' ? 'on b' : 'on'; if (e.rain && e.who === 'B') say.textContent = `상대 지원 포격${e.ammo && window.AMMO_INFO ? ' · ' + AMMO_INFO[e.ammo].name : ''} · 원 밖으로 피하세요`; else say.textContent = e.who === 'B' ? `상대 지원 사격 · ${e.name}${e.ammo && window.AMMO_INFO ? ' · ' + AMMO_INFO[e.ammo].name : ''}` : `${e.name} 지원 사격${e.ammo && window.AMMO_INFO ? ' · ' + AMMO_INFO[e.ammo].name : ''}`; off = performance.now() + 2400; },
  };
})();
