/* 타이밍 반격 링 (docs/TRIAL-v0.md 7-2, 디자인 slice-ui/UI-SPEC.md 3장)
   예고(forecast)가 뜨면 추천 버튼과 같은 모양의 테두리가 1.5배에서 좁혀 오고, 버튼과 겹치는 순간이 PERFECT.
   판정은 battle-sim.js가 하고 여기서는 이벤트와 S.time만 읽어 그린다(배속·히트스톱에도 판정과 어긋나지 않게).
   assembly-3d.html의 tick3D에서 RING3.tick(b)를 매 프레임 부른다 */
(function () {
  const CFG = { from: 1.5, sndPeak: 1.0, hintMax: 3 };   // 시작 배율 · 소리 파일의 PERFECT 지점(초) · 도움말 보여 줄 횟수
  const css = `
#ring3{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:7}
#b3d:has(#b3end.open) #ring3{display:none}
#ring3 .rg{position:absolute;box-sizing:border-box;border:3px solid #ffd27a;border-radius:8px;display:none}
#ring3 .rg.hit{border-color:#fff;box-shadow:0 0 12px rgba(255,255,255,.55)}
#ring3 .rg.late{border-color:#5fe0d0;opacity:.7!important}
#ring3 .ringTip{position:absolute;display:none;transform:translate(-50%,-100%);padding:3px 9px;border-radius:4px;background:rgba(12,19,29,.92);border:1px solid #f2b134;color:#ffd27a;font:600 12px 'IBM Plex Sans KR',sans-serif;white-space:nowrap}@media (max-width:760px){#ring3 .ringTip span{display:none}}
#ring3 .rp{position:absolute;box-sizing:border-box;border:2px solid #ffd24a;border-radius:8px;animation:ringOut .35s ease-out forwards}
#ring3 .rp.good{border-color:#5fe0d0}
#ring3 .tx{position:absolute;left:50%;top:17%;transform:translateX(-50%);text-align:center;white-space:nowrap;animation:ringTx 1.33s linear forwards}
#ring3 .tx b{display:block;font:400 46px/1.1 'Orbit',sans-serif;color:#ffd24a;-webkit-text-stroke:7px #2a1800;paint-order:stroke fill}
#ring3 .tx.good b{font-size:42px;color:#5fe0d0;-webkit-text-stroke-color:#04211f}
#ring3 .tx.brk b{color:#ff7a5c;-webkit-text-stroke-color:#2a0905}
#ring3 .tx small{display:block;margin-top:4px;font:600 15px 'IBM Plex Sans KR',sans-serif;color:#eef6fc;-webkit-text-stroke:4px #0c131d;paint-order:stroke fill}
#b3d [data-o3].ringPress{transform:scale(.94)}
@keyframes ringOut{to{transform:scale(1.8);opacity:0}}
@keyframes ringTx{0%{transform:translateX(-50%) scale(1.4);opacity:0}13.5%{transform:translateX(-50%) scale(1);opacity:1}81%{transform:translateX(-50%) scale(1);opacity:1}100%{transform:translateX(-50%) scale(1);opacity:0}}
@media (max-width:760px){#ring3 .tx{top:25%}#ring3 .tx b{font-size:32px;-webkit-text-stroke-width:5px}#ring3 .tx.good b{font-size:28px}#ring3 .tx small{font-size:12px}}`;
  let L = null, ring, hint, cur = null, S0 = null, ev = 0, hints = 0;

  function setup() {
    if (L) return true; const d = document.getElementById('b3d'); if (!d) return false;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    L = document.createElement('div'); L.id = 'ring3'; L.setAttribute('aria-live', 'polite');
    ring = Object.assign(document.createElement('div'), { className: 'rg' });
    hint = Object.assign(document.createElement('div'), { className: 'ringTip', innerHTML: '테두리가 버튼에 겹치는 순간 누르세요.<span> 딱 맞으면 완벽 반격, 상대 약점이 열려요.</span>' });
    L.append(ring, hint); d.appendChild(L); return true;
  }
  const btnOf = k => document.querySelector(`#b3d [data-o3="${k}"]`);
  function boxOf(btn) { const r = btn.getBoundingClientRect(), o = L.getBoundingClientRect(); const z = window.UZ ? UZ() : 1; return { x: (r.left - o.left) / z, y: (r.top - o.top) / z, w: r.width / z, h: r.height / z }; }
  function place(el, b, w, h) { el.style.left = b.x + b.w / 2 - w / 2 + 'px'; el.style.top = b.y + b.h / 2 - h / 2 + 'px'; el.style.width = w + 'px'; el.style.height = h + 'px'; }
  function hide() { ring.style.display = hint.style.display = 'none'; }
  function stop() { if (cur && cur.src) { try { cur.src.stop(); } catch (x) {} } cur = null; hide(); }

  /* 소리 파일의 1.0초 지점이 PERFECT 순간. 예고가 1초보다 짧으면 앞부분을 건너뛰고 시작 */
  function sound(rem, speed) {
    const left = rem / speed; if (cur.snd || left > CFG.sndPeak) return; cur.snd = true;
    if (window.SND && SND.play) cur.src = SND.play('counter.ring', { offset: Math.max(0, CFG.sndPeak - left) });
  }
  function judge(e) {
    const btn = btnOf(e.order), pf = e.grade === 'perfect', c = window.BattleSim.C.v03;
    if (btn) {
      const b = boxOf(btn), r = document.createElement('div'); r.className = 'rp' + (pf ? '' : ' good'); place(r, b, b.w, b.h); L.appendChild(r); setTimeout(() => r.remove(), 400);
      btn.classList.add('ringPress'); setTimeout(() => btn.classList.remove('ringPress'), 120);
    }
    const when = pf ? '' : e.off < 0 ? '조금 빨랐어요 · ' : '조금 늦었어요 · ';
    say(pf ? '완벽 반격!' : '반격 성공', `${when}반격 사격 · 궁극기 +${pf ? c.ultCounter : c.ultGood}%${pf ? ' · 약점 노출' : ''}`, pf ? '' : ' good');
  }
  /* 큰 타격 글자는 화면 위쪽 한 자리에 한 줄만: 새 글자가 앞 글자를 바로 바꿈. 기체 위에는 겹치지 않음 */
  let pend = null, last = null;
  function say(big, small, cls) {
    if (!setup()) return; const b = window.__b3 && window.__b3.B; if (b && b.cine) { pend = [big, small, cls]; return; }   // 궁극기 같은 연출 중에는 미뤘다가 끝나면 보여 줌
    L.querySelectorAll('.tx').forEach(x => x.remove()); last = [performance.now(), [big, small, cls]];
    const t = document.createElement('div'); t.className = 'tx' + (cls || ''); t.innerHTML = `<b>${big}</b><small>${small || ''}</small>`;
    L.appendChild(t); setTimeout(() => t.remove(), 1400);
  }
  const BROKE = { legs: ['다리 파괴!', '상대 이동이 크게 느려짐'], head: ['관제 모듈 파손!', '상대 명중·회피 떨어짐'], shield: ['방패 파괴!', '막아 줄 것이 없음'] };

  window.RING3 = {
    tick(b) {
      if (!b || !b.S || !setup()) return; const S = b.S;
      if (S !== S0) { S0 = S; ev = 0; pend = null; stop(); }
      if (b.cine) { const t = L.querySelector('.tx'); if (t) { if (last && performance.now() - last[0] < 400) pend = last[1]; t.remove(); } }   // 연출 화면 위에 글자가 겹치지 않게
      else if (pend) { const p = pend; pend = null; if (!S.over) say(...p); }
      for (; ev < S.events.length; ev++) {
        const e = S.events[ev];
        if (window.AIM) continue;   // 새 조작에서는 예고 고리와 반격 판정이 없음
        if (e.type === 'forecast' && e.who === 'A') { stop(); if (S.A.ordersLeft > 0) { cur = { act: e.act, until: e.until, win: e.win, lead: Math.max(.1, e.lead), key: e.counter[0], hint: hints++ < CFG.hintMax }; } }
        else if (e.type === 'counter' && e.who === 'A') { stop(); judge(e); }
        else if (e.type === 'patEnd' && e.who === 'B') stop();
      }
      if (!cur) return;
      if (S.over || S.A.dead || S.B.dead || S.time > cur.until || S.A.ordersLeft <= 0) return stop();
      const btn = btnOf(cur.key); if (b.cine || !btn || !btn.offsetWidth) return hide();
      const rem = cur.act - S.time, k = Math.max(0, Math.min(1, 1 - rem / cur.lead)), s = 1 + (CFG.from - 1) * (1 - k * k), bx = boxOf(btn);
      sound(rem, b.speed || 1);
      ring.className = 'rg' + (Math.abs(rem) <= cur.win ? ' hit' : rem < 0 ? ' late' : '');
      ring.style.display = 'block'; ring.style.opacity = .55 + .4 * k; place(ring, bx, bx.w * s + 4, bx.h * s + 4);
      hint.style.display = cur.hint && rem > -cur.win ? 'block' : 'none';
      if (cur.hint) { const half = hint.offsetWidth / 2 + 6; hint.style.left = Math.max(half, Math.min(L.clientWidth - half, bx.x + bx.w / 2)) + 'px'; hint.style.top = bx.y - 26 + 'px'; }
    },
    /* 상대 부위 파괴(assembly-3d.html events3). 바디 파괴는 격파 컷이 맡으므로 false */
    broke(part) { if (part === 'body') return false; const t = /^weapon/.test(part) ? ['무장 파괴!', '상대 무기 하나를 못 쓰게 함'] : BROKE[part]; if (!t) return false; say(t[0], t[1], ' brk'); return true; },
    say,
    /* 지금 예고 원이 떠 있는지 */
    state() { return cur ? { rem: +(cur.act - S0.time).toFixed(3), win: cur.win, key: cur.key } : null; }
  };
})();
