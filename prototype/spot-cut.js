/* 레이더 포착 — 개발 2팀, 2026-12-23 (윤호 지시문 "식별 등급 · 접근 가속" 3번: 긴 적 등장 컷을 빼고 레이더 포착 · 선제/경계 알림으로 바로 이어지게)
   2탄에서만. 적의 짧은 등장 장면(1초 안쪽)은 entry-cut.js의 콘티 'spot'이고, 여기는 언제 틀지와 알림 글자를 맡음. 누가 언제 포착하는지는 battle-sim.js가 정함.
   읽는 이벤트: spot{who, foe, first(true 선제·false 나중·null 동시), by('radar'|'flash'|'hit'), lead}  ·  읽는 상태: S.A.spot
   계산에 포착이 아직 없으면(S.A.spot이 없음) 우리 기체 출격 바로 뒤에 짧은 등장과 알림만 이어서 보여 줌.
   assembly-3d.html startRound3이 plan()을, entry-cut.js tick이 tick()을 부름 */
(function () {
  const CFG = { len: .95, hold: 1.7, tall: 1.4, late: 6, read: .9 };   // 짧은 등장 길이(초) · 알림이 떠 있는 시간(초) · 이보다 큰 기체는 보스 컷 · 이만큼(전투 초) 지나도 신호가 없으면 그냥 드러냄 · 경계 알림을 읽을 시간(초, 이보다 빨리 역탐지하면 다음 알림이 기다림)
  const TXT = {
    lead: ['레이더 포착', '선제', '#5fe0d0', '먼저 찾았습니다. 자리를 잡고 먼저 쏩니다'],
    warn: ['경계', '노출', '#ff7a68', '상대가 먼저 찾았습니다. 기습에 대비하세요'],
    late: ['레이더 포착', '반격', '#f2b134', '상대 위치 확인'],
    flash: ['역탐지', '반격', '#f2b134', '총구 섬광으로 상대 위치를 찾았습니다'],
    hit: ['역탐지', '반격', '#f2b134', '탄이 날아온 방향으로 상대 위치를 찾았습니다'],
    same: ['레이더 포착', '동시', '#5fe0d0', '서로를 동시에 찾았습니다'],
    plain: ['레이더 포착', '교전', '#5fe0d0', '상대 위치 확인'],
    lost: ['신호 놓침', '수색', '#8fa6c4', '마지막 확인 위치를 표시합니다. 다시 찾아야 쏠 수 있습니다'],
    slip: ['추적 벗어남', '은폐', '#5fe0d0', '상대가 우리를 놓쳤습니다'],
    again: ['다시 포착', '재조준', '#5fe0d0', '숨은 상대를 다시 찾았습니다'] };
  const css = `#spot3{position:absolute;left:50%;top:96px;z-index:8;width:max-content;transform:translateX(-50%);display:flex;align-items:center;gap:14px;max-width:92vw;box-sizing:border-box;padding:9px 20px 10px 12px;border:1px solid var(--c);border-radius:6px;background:rgba(8,14,22,.9);color:#eef6fc;font-family:'IBM Plex Sans KR',sans-serif;pointer-events:none;animation:spotIn .16s ease-out both;will-change:transform}
#spot3.spotOut{opacity:0;transition:opacity .2s}#spot3 svg{flex:none;width:44px;height:44px;color:var(--c)}#spot3 .spotS{transform-origin:22px 22px;will-change:transform;animation:spotTurn .8s linear infinite}
#spot3 b{font:700 23px/1.2 'IBM Plex Sans KR',sans-serif;white-space:nowrap}#spot3 em{margin-left:9px;padding:1px 9px 2px;border-radius:3px;background:var(--c);color:#0a121c;font:700 15px/1.4 'IBM Plex Sans KR',sans-serif;vertical-align:3px}#spot3 span{display:block;margin-top:2px;font-size:14px;font-weight:500;color:#cfe0ec;word-break:keep-all}
#b3d:has(#spot3) #aimTip,#b3d:has(#b3end.open) #spot3,#b3d:has(#b3pit.open) #spot3{visibility:hidden}
#spotQ{will-change:transform;position:absolute;left:0;top:0;z-index:5;pointer-events:none;color:#ff8a7c;font:600 13px 'IBM Plex Sans KR',sans-serif;text-align:center;white-space:nowrap}#spotQ i{display:block;width:34px;height:34px;margin:0 auto 4px;box-sizing:border-box;border:2px dashed currentColor;border-radius:50%;font:700 18px/30px 'IBM Plex Sans KR',sans-serif;animation:spotBlink .7s ease-in-out infinite alternate}
@keyframes spotIn{from{opacity:0;transform:translate(-50%,-10px)}}@keyframes spotTurn{to{transform:rotate(360deg)}}@keyframes spotBlink{to{opacity:.35}}
@media (max-width:760px){#spot3{top:190px;gap:10px;padding:7px 14px 8px 9px}#spot3 svg{width:36px;height:36px}#spot3 b{font-size:19px}#spot3 em{font-size:13px;vertical-align:2px}#spot3 span{font-size:13px}}
@media (prefers-reduced-motion:reduce){#spot3 .spotS,#spotQ i{animation:none}}`;
  let kit = null, S0 = null, ev = 0, wait = null, box = null, tm = 0, mark = null, plain = null, last = '', next = null, lostA = null;
  const host = () => document.getElementById('b3d'), near = S => Math.round(Math.hypot(S.A.x - S.B.x, S.A.y - S.B.y));
  function style() { if (!style.on) { style.on = 1; document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })); } }
  function clear() { next = null; if (box) { box.remove(); box = null; } if (mark) { mark.remove(); mark = null; } }
  function say(k, S) {
    const t = TXT[k], h = host(); if (!t || !h) return; if (box && last === 'warn' && k !== 'warn' && CFG.hold - tm < CFG.read) { next = k; return; } next = null; style(); if (box) box.remove(); last = k;
    box = document.createElement('div'); box.id = 'spot3'; box.setAttribute('role', 'status'); box.style.setProperty('--c', t[2]);
    box.innerHTML = `<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="22" cy="22" r="20" stroke-width="1.5"/><circle cx="22" cy="22" r="11" stroke-width="1" opacity=".55"/><path class="spotS" d="M22 22V2A20 20 0 0 1 36.1 7.9Z" fill="currentColor" stroke="none" opacity=".5"/><circle cx="30" cy="14" r="3" fill="currentColor" stroke="none"/></svg><div><b>${t[0]}<em>${t[1]}</em></b><span>${k === 'warn' ? '' : near(S) + 'm · '}${t[3]}</span></div>`;
    h.appendChild(box); tm = CFG.hold; if (kit) kit.snd(k === 'warn' ? 'forecast' : 'ui.confirm', { vol: .9 });
  }
  const show = (b, v) => { const R = b.R.B; if (R) R.mirror.visible = R.shadow.visible = v; };
  const cut = (b, sit) => ({ k: 'entry', w: 'B', sit, board: 'spot', len: CFG.len });
  /* 아직 못 찾은 적이 있는 쪽 표시 */
  function unknown(b, on) {
    const st = document.getElementById('b3stage'); if (!on || !st) { if (mark) { mark.remove(); mark = null; } return; } style();
    if (!mark) { mark = document.createElement('div'); mark.id = 'spotQ'; mark.innerHTML = '<i>?</i>미확인 신호'; st.appendChild(mark); }
    const p = b.R.B.mirror.position.clone().setY(1.8).project(b.cam), W = st.clientWidth, H = st.clientHeight, m = Math.max(44, Math.min(W - 44, (p.x + 1) / 2 * W)), y = Math.max(90, Math.min(H - 190, (1 - p.y) / 2 * H)); mark.style.display = p.z < 1 ? '' : 'none'; mark.style.transform = `translate(${m}px,${y}px) translate(-50%,-50%)`;
  }
  window.SPOT3 = {
    CFG, bind(k) { kit = k; },
    get on() { const b = window.__B3 && window.__B3(); return !!window.S2 && !(b && b.reel); },
    /* 새 적이 나올 때 등장 줄(Q)에 무엇을 넣을지. 맡았으면 true, 보스·1탄·예고편은 false(예전 등장 컷) */
    plan(b, S, Q) {
      wait = null; if (!this.on || !b.R.B || (b.R.B.hk || 1) > CFG.tall) return false; const sit = b.M.round === 1 ? 'round_start' : 'swap'; show(b, false);
      if (S.A.spot === undefined) Q.push(cut(b, sit)); else wait = { S, sit }; return true;
    },
    tick(b, dt) {
      const S = b.S; if (!S || !this.on) return; const c = b.cine; if (S !== S0) { S0 = S; ev = 0; plain = null; clear(); }
      if (box && (tm -= dt) <= 0) { const o = box; box = null; o.classList.add('spotOut'); setTimeout(() => o.remove(), 220); }
      if (c && c.board === 'spot' && !wait && plain !== c && S.A.spot === undefined) { plain = c; say('plain', S); }
      if (next && (!box || CFG.hold - tm >= CFG.read)) say(next, S);
      let go = null; for (; ev < S.events.length; ev++) { const e = S.events[ev]; if (e.type === 'lost' && !S.over) { if (S.A.ttDark) continue;   // 어둑시니가 불을 끄는 동안은 그쪽 글자만 띄움(boss-fx.js)
        if (e.who === 'A') lostA = S; if (e.who === 'A' || !S.events.some(o => o.type === 'lost' && o.who === 'A' && o.t === e.t)) say(e.who === 'A' ? 'lost' : 'slip', S); continue; } if (e.type !== 'spot') continue; if (e.who === 'A') { go = e; say(lostA === S ? 'again' : e.by === 'flash' || e.by === 'hit' ? e.by : e.first === true ? 'lead' : e.first === false ? 'late' : 'same', S); } else if (e.first === true) say('warn', S); }
      if (wait && wait.S === S) {
        const end = S.over || S.B.dead || b.result; if (end) { show(b, true); wait = null; }
        else if (!c && (go || S.A.spot || S.A.spot === undefined && S.time > CFG.late)) { const q = cut(b, wait.sit); wait = null; if (kit) kit.cine(q); else show(b, true); }
        else show(b, false);
      } else if (wait) wait = null;
      unknown(b, !!wait && !c);
    },
    state() { return { wait: !!wait, box: !!box, mark: !!mark, last }; }
  };
})();
