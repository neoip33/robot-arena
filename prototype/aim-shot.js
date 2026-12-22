/* 약점 원형 타겟 → 슬로우 모션 → 탄종 선택 (2026-12-22 윤호 "전 탄종 공학 계산 + 약점 슬로우 타격", 2단계)
   흐름: 전투 계산이 aimOpen을 내면 상대 부위 위에 원과 좁혀 오는 고리가 뜸 → 누르면 0.2배속 + 탄종 5칸(1~5) → 고르면 그 부위로 한 발, 배속 복귀.
   맞았는지·얼마나 뚫었는지는 battle-sim.js(SIM.aimShot)가 정하고, 착탄 불꽃은 ammo-fx.js가 맡음. 여기는 조작과 글자만.
   주소 ?slice=1&aim=1 에서만 켜짐. assembly-3d.html frame3D가 AIM3.time(배속)과 AIM3.tick(b)를 매 프레임 부름 */
(function () {
  const QS = new URLSearchParams(location.search);
  if (window.AIM == null) window.AIM = QS.has('slice') && QS.get('aim') === '1';
  const CFG = { rate: .2, pick: 1.5, ease: .09, late: .6, size: 64, sizeM: 56, hit: 1.4, ring: 2.2, hints: 2 };   // 슬로우 배속 · 고르는 시간(실제 초) · 느려지는 데 걸리는 시간 · 늦은 선택 허용(전투 초) · 원 지름(PC/폰) · 누르는 넓이 배율 · 고리 시작 배율 · 도움말 횟수
  const AMMO = {   // 화면 이름·한 일 요약·색. 순서 = 숫자 키 1~5
    ap: ['철갑·경심', '뚫기', '#ffd27a'], he: ['고폭', '부수기', '#ff9a4a'], emp: ['전격', '마비', '#7fc8ff'], acid: ['부식', '녹이기', '#9be36a'], fire: ['화염', '과열', '#ff6a4a'] };
  const KEYS = Object.keys(AMMO), IDX = ['body', 'legs', 'weapon', 'head', 'shield', 'weapon2', 'weapon3', 'weapon4'];
  const PART = p => /^weapon/.test(p) ? '무기' : { body: '바디', legs: '하체', head: '센서', shield: '방패' }[p] || p;
  const css = `
#aim3{position:absolute;inset:0;z-index:6;overflow:hidden;pointer-events:none;font-family:'IBM Plex Sans KR',sans-serif;user-select:none;-webkit-user-select:none}
#b3d.cinema #aim3,#b3d:has(#b3end.open) #aim3,#b3d:has(#b3pit.open) #aim3{display:none}
#aim3 .aimT{position:absolute;left:0;top:0;padding:0;border:0;background:none;pointer-events:auto;cursor:crosshair;touch-action:manipulation;display:grid;place-items:center;will-change:transform}
#aim3 .aimT i,#aim3 .aimT u{position:absolute;left:50%;top:50%;border-radius:50%;box-sizing:border-box}
#aim3 .aimT i{width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);border:2px solid #f2b134;background:radial-gradient(circle,rgba(242,177,52,0) 45%,rgba(242,177,52,.2));box-shadow:0 0 0 1px rgba(5,9,15,.75),0 0 12px rgba(242,177,52,.45)}
#aim3 .aimT i::after{content:'';position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(5,9,15,.7)}
#aim3 .aimT u{width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);border:2px solid #ffe2a0}
#aim3 .aimT.hit i{border-color:#fff;box-shadow:0 0 0 1px rgba(5,9,15,.75),0 0 20px rgba(255,255,255,.75)}#aim3 .aimT.hit u{border-color:#fff}
#aim3 .aimT.late u{border-color:#5fe0d0}#aim3 .aimT:hover i{background:rgba(242,177,52,.25)}
#aim3 .aimT b{position:absolute;left:50%;top:calc(50% + var(--d)/2 + 4px);transform:translateX(-50%);padding:1px 8px;border-radius:3px;background:rgba(12,19,29,.9);color:#ffd27a;font-size:13px;font-weight:600;white-space:nowrap}
#aim3 .aimV{position:absolute;inset:0;opacity:0;transition:opacity .12s;background:radial-gradient(ellipse at center,rgba(6,16,28,0) 35%,rgba(6,16,28,.72))}#aim3.slow .aimV{opacity:1}
#aim3 .aimP{position:absolute;left:0;top:0;display:none}#aim3.slow .aimP{display:block}
#aim3 .aimP svg{position:absolute;left:-46px;top:-46px;width:92px;height:92px;transform:rotate(-90deg)}
#aim3 .aimC{position:absolute;left:-38px;top:-38px;width:76px;height:76px;border-radius:50%;display:grid;place-content:center;text-align:center;background:rgba(12,19,29,.82);color:#fff;font-size:15px;font-weight:700;line-height:1.2}
#aim3 .aimC small{display:block;font-size:12px;font-weight:600;color:#ffd27a}
#aim3 .aimB{position:absolute;box-sizing:border-box;width:88px;height:62px;margin:-31px 0 0 -44px;padding:5px 4px 4px;border:1px solid var(--c);border-radius:6px;background:rgba(12,19,29,.94);color:#eef6fc;font:600 13px/1.2 'IBM Plex Sans KR',sans-serif;pointer-events:auto;cursor:pointer;touch-action:manipulation;text-align:center;animation:aimPop .12s ease-out backwards}
#aim3 .aimB:hover,#aim3 .aimB:focus-visible{background:#1b2c40;box-shadow:0 0 14px var(--c)}
#aim3 .aimB em{position:absolute;left:-7px;top:-8px;min-width:20px;height:20px;border-radius:4px;background:var(--c);color:#0c131d;font:400 12px/20px 'Orbit',sans-serif;text-align:center}
#aim3 .aimB strong{display:block;font-size:14px;color:var(--c)}#aim3 .aimB span{display:block;font-size:12px;color:#b9cad8}
#aim3 .aimB:disabled{opacity:.45;cursor:not-allowed;filter:grayscale(.8)}
#aim3 .aimL{position:absolute;left:0;top:0;height:1px;background:#f2b134;transform-origin:0 0;display:none}
#aim3 .aimH,#aim3 .aimN{position:absolute;left:50%;transform:translateX(-50%);display:none;padding:5px 12px;border-radius:4px;background:rgba(12,19,29,.92);border:1px solid #2c4a63;color:#eef6fc;font-size:14px;font-weight:600;text-align:center;white-space:nowrap}
#aim3 .aimH{bottom:24px}#aim3 .aimN{top:92px;border-color:#ff5a4a;color:#ffb0a6}
#aim3 .aimF{position:absolute;border:2px solid #fff;border-radius:50%;width:64px;height:64px;margin:-32px;animation:aimOut .35s ease-out forwards}
@keyframes aimPop{from{opacity:0;scale:.5}}@keyframes aimOut{to{scale:2;opacity:0}}
@media (max-width:760px){#aim3 .aimB{width:76px;height:58px;margin:-29px 0 0 -38px}#aim3 .aimH{bottom:186px;font-size:13px}}
@media (prefers-reduced-motion:reduce){#aim3 .aimB,#aim3 .aimF{animation-duration:.01s}}`;

  let L, V, P, line, hint, note, H = null, S0 = null, ev = 0, T = new Map(), sel = null, k = 0, tk = 0, hints = 0, busy = null, lastFx = {};
  const sim = () => window.RA && RA.SIM, real = () => !!(sim() && sim().aimShot);
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  const play = (key, o) => window.SND && SND.play && SND.play(key, o);

  function setup() {
    if (L) return true; const st = document.getElementById('b3stage'); if (!st) return false;
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    L = el('div', ''); L.id = 'aim3'; V = el('div', 'aimV'); P = el('div', 'aimP'); line = el('div', 'aimL'); hint = el('div', 'aimH'); note = el('div', 'aimN'); note.setAttribute('aria-live', 'polite');
    L.append(V, line, P, hint, note); st.appendChild(L); return true;
  }
  const armorOf = (S, part) => Math.round((S.B.armor && S.B.armor[part]) || 0);
  const alive = (S, part) => !S.B.dead && (part === 'body' || S.B.hp[part] > 0);

  function open(e) {
    if (T.has(e.id)) return;
    const b = el('button', 'aimT', `<i></i><u></u><b>${PART(e.part)}</b>`); b.type = 'button'; b.tabIndex = -1; b.dataset.part = e.part; b.setAttribute('aria-label', PART(e.part) + ' 약점 타격');
    b.addEventListener('pointerdown', x => { x.preventDefault(); x.stopPropagation(); press(e.id); });
    b.addEventListener('click', () => press(e.id));   // 키보드·보조 기기용. 이미 눌렀으면 아무 일도 안 함
    L.insertBefore(b, P); T.set(e.id, { e, b, x: null, y: null }); play('weak.chance', { gain: .5 }); hints++;
  }
  function close(id) { const t = T.get(id); if (!t) return; t.b.remove(); T.delete(id); if (sel && sel.id === id && !sel.keep) release(); }
  function clear() { release(); for (const t of T.values()) t.b.remove(); T.clear(); }

  function press(id) {
    const t = T.get(id), S = S0; if (!t || sel || !S || S.over) return;
    const at = S.time, pf = Math.abs(at - t.e.act) <= t.e.win;
    sel = { id, e: t.e, at, pf, t0: performance.now(), x: t.x, y: t.y, keep: true };
    if (pf) { const f = el('div', 'aimF'); f.style.left = t.x + 'px'; f.style.top = t.y + 'px'; L.appendChild(f); setTimeout(() => f.remove(), 400); }
    play(pf ? 'counter.perfect' : 'ui.scan'); menu(); L.classList.add('slow');
  }
  function menu() {
    const S = S0, list = API().ammo(S), m = L.clientWidth < 760, R = m ? 94 : 116, mm = armorOf(S, sel.e.part);
    P.innerHTML = `<svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="42" fill="none" stroke="#2c4a63" stroke-width="4"/><circle class="aimR" cx="46" cy="46" r="42" fill="none" stroke="${sel.pf ? '#fff' : '#f2b134'}" stroke-width="4" stroke-dasharray="264"/></svg><div class="aimC">${PART(sel.e.part)}<small>${mm ? '장갑 ' + mm + 'mm' : ''}</small></div>`;
    sel.R = R; sel.hw = m ? 38 : 44;
    list.forEach((a, i) => {
      const A = AMMO[a.k], n = KEYS.indexOf(a.k) + 1, g = -Math.PI / 2 + i / list.length * Math.PI * 2, b = el('button', 'aimB'); b.type = 'button'; b.dataset.ammo = a.k; b.disabled = !a.ok;
      b.style.cssText = `--c:${A[2]};left:${Math.cos(g) * R}px;top:${Math.sin(g) * R}px;animation-delay:${i * .015}s`;
      b.innerHTML = `<em>${n}</em><strong>${a.name || A[0]}</strong><span>${A[1]}</span><span>${a.cd > 0 && a.left > 0 ? '장전 ' + a.cd.toFixed(1) + '초' : a.left > 0 ? '남은 ' + a.left + '발' : '다 씀'}</span>`;
      b.addEventListener('pointerdown', x => { x.preventDefault(); x.stopPropagation(); pick(a.k); }); b.addEventListener('click', () => pick(a.k)); P.appendChild(b);
    });
  }
  function pick(ammo) {
    if (!sel) return; const a = API().ammo(S0).find(x => x.k === ammo);
    if (!a || !a.ok) { play('ui.error'); return; }
    const s = sel, ok = API().shot(S0, { id: s.id, part: s.e.part, ammo, at: s.at });
    if (!ok) { play('ui.error'); release(); return; }
    play('ui.confirm'); hints = 9; release(); close(s.id);
  }
  function release() { if (!sel) return; sel = null; L.classList.remove('slow'); P.innerHTML = ''; line.style.display = 'none'; }

  /* 결과 글자. 부위가 부서지면 '무장 파괴!'(counter-ring.js)가 더 큰 소식이라 양보 */
  function result(e, S) {
    const p = PART(e.part), sec = (e.dur || 0).toFixed(1).replace(/\.0$/, ''), pre = busy && busy.grade === 'perfect' ? '완벽한 순간 · ' : '';
    const T0 = { pierce: ['장갑 관통!', `${p}에 철갑탄 직격`], bounce: ['튕겨 나감', `${p} 장갑이 더 두꺼워요`, ' brk'], blast: ['폭압 직격!', `${p}이(가) 충격으로 뜯겨 나감`], shock: ['회로 마비!', `${sec}초 동안 ${p} 먹통`, ' good'], melt: ['장갑 부식!', `${p} 장갑 ${Math.round(e.val || 0)}mm 녹음`, ' good'], heat: ['과열!', `${sec}초 동안 불타고 발사가 느려짐`] }[e.fx];
    if (!T0) return;
    if (e.who === 'A') { note.textContent = `피격 · 내 ${p} ${{ pierce: '관통', bounce: '방어', blast: '폭압', shock: '마비', melt: '부식', heat: '과열' }[e.fx]}`; note.style.display = 'block'; clearTimeout(note.tm); note.tm = setTimeout(() => note.style.display = 'none', 1500); return; }
    const small = T0[1].replace('이(가)', /[가-힣]$/.test(p) && (p.charCodeAt(p.length - 1) - 0xAC00) % 28 ? '이' : '가');
    setTimeout(() => { if (S !== S0 || S.events.some(x => x.type === 'broken' && x.who === 'B' && Math.abs(x.t - e.t) < .35)) return; window.RING3 && RING3.say(T0[0], pre + small, T0[2] || ''); }, 160);
  }
  function read(S) {
    for (; ev < S.events.length; ev++) {
      const e = S.events[ev];
      if (e.type === 'aimOpen' && e.who === 'A') open(e);
      else if (e.type === 'aimClose' && !(sel && sel.id === e.id)) close(e.id);
      else if (e.type === 'shot' && e.aim && e.who === 'A') busy = e;
      else if (e.type === 'ammoFx') { const key = e.who + e.ammo + e.fx; if (e.t - (lastFx[key] ?? -9) > 1.2) result(e, S); lastFx[key] = e.t; }   // 소구경 점사는 여러 번 나와도 글자는 한 번
    }
  }

  /* ── 임시 계산: SIM.aimShot이 들어오면 저절로 쓰이지 않음(그때 이 덩어리를 지울 것) ── */
  const STUB = {
    init(S) { S._aim = { n: 0, next: 2.2, ord: 0, a: { ap: [6, 6, 0], he: [3, 3, 0], emp: [2, 2, 0], acid: [2, 2, 0], fire: [2, 2, 0] } }; },
    step(S) {
      if (!S._aim) this.init(S); const q = S._aim;
      if (S.time < q.next || S.over) return; const ps = ['head', 'weapon', 'legs', 'body', 'weapon2'].filter(p => S.B.hp[p] != null && alive(S, p)), part = ps[q.ord++ % ps.length];
      q.next = S.time + 3.2; S.events.push({ t: S.time, type: 'aimOpen', who: 'A', foe: 'B', id: 's' + ++q.n, part, why: 'open', lead: 1.2, act: S.time + 1.2, win: .16, until: S.time + 2.2 });
    },
    ammo(S) { if (!S._aim) this.init(S); return KEYS.map(k => { const a = S._aim.a[k], cd = Math.max(0, a[2] - S.time); return { k, name: AMMO[k][0], left: a[0], max: a[1], cd, ok: a[0] > 0 && !cd }; }); },
    shot(S, o) {
      const a = S._aim.a[o.ammo], t = S.time, B = S.B, mm = armorOf(S, o.part), pf = T.get(o.id) && Math.abs(o.at - T.get(o.id).e.act) <= T.get(o.id).e.win; a[0]--; a[2] = t + 3;
      const pen = { ap: 120, he: 35 }[o.ammo], thru = pen == null || pen >= mm, dmg = (pen == null ? 6 : thru ? o.ammo === 'he' ? 34 : 24 : 3) * (pf ? 1.25 : 1);
      B.hp[o.part] = Math.max(o.part === 'body' ? 1 : 0, B.hp[o.part] - dmg);
      S.events.push({ t, arrive: t + .2, type: 'shot', who: 'A', kind: pen == null ? '화학' : '대구경', from: S.A.x, to: B.x, gun: 'weapon', res: pen == null ? 'chem' : thru ? 'pen' : 'bounce', part: o.part, dmg, side: '정면', cell: 0, aim: o.id, ammo: o.ammo, grade: pf ? 'perfect' : 'good' });
      if (o.ammo === 'emp') B.t.head = Math.max(B.t.head, 2); if (o.ammo === 'fire') B.t.burn = Math.max(B.t.burn || 0, 4);
      let val = 0; if (o.ammo === 'acid') { val = Math.round(mm * .3); B.armor[o.part] = mm - val; }
      if (o.part !== 'body' && B.hp[o.part] <= 0) S.events.push({ t, type: 'broken', who: 'B', part: o.part });
      S.events.push({ t, type: 'ammoFx', who: 'B', part: o.part, ammo: o.ammo, fx: { ap: thru ? 'pierce' : 'bounce', he: thru ? 'blast' : 'bounce', emp: 'shock', acid: 'melt', fire: 'heat' }[o.ammo], dur: { emp: 2, acid: 6, fire: 4 }[o.ammo] || 0, val }); return true;
    }
  };
  const API = () => real() ? { ammo: S => sim().aimAmmo(S, 'A'), shot: (S, o) => sim().aimShot(S, 'A', o) } : { ammo: S => STUB.ammo(S), shot: (S, o) => STUB.shot(S, o) };

  /* 부위 위치 → 화면 좌표. 걸음마다 덜컥거리지 않게 조금 부드럽게 따라감 */
  function track(b, t, dt, W, Hh) {
    const v = H.partPoint(b.R.B, IDX.indexOf(t.e.part)).project(b.cam); t.ok = v.z < 1;
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * Hh, q = t.x == null ? 1 : 1 - Math.exp(-dt * 16); t.x = t.x == null ? x : t.x + (x - t.x) * q; t.y = t.y == null ? y : t.y + (y - t.y) * q;
  }

  window.AIM3 = {
    get slow() { return !!sel; },
    bind(h) { H = h; },   // assembly-3d.html의 도구: { partPoint }
    /* 배속 v를 슬로우만큼 눌러 돌려줌. ×2로 보던 중이라도 슬로우는 늘 0.2배속 */
    time(v) { return v + (CFG.rate - v) * k; },
    tick(b) {
      if (!window.AIM || !b || !b.S || !H || !setup()) return; const S = b.S, now = performance.now(), dt = Math.min(.2, (now - (tk || now)) / 1000); tk = now;
      if (S !== S0) { clear(); S0 = S; ev = 0; busy = null; lastFx = {}; note.style.display = 'none'; }
      const off = b.cine || b.pit || b.result || S.over || S.A.dead || S.B.dead; if (off && (sel || T.size)) clear();
      k += (sel ? 1 : -1) * dt / CFG.ease; k = Math.max(0, Math.min(1, k));
      if (!off && !real()) STUB.step(S); read(S); hint.style.display = 'none'; if (off) { clear(); return; }
      const W = L.clientWidth, Hh = L.clientHeight, d = W < 760 ? CFG.sizeM : CFG.size;
      for (const [id, t] of T) if (!(sel && sel.id === id) && (S.time > t.e.until || !alive(S, t.e.part))) close(id);
      const list = [...T.values()]; for (const t of list) track(b, t, dt, W, Hh);
      if (list.length > 1) { const [p, q] = list, dx = q.x - p.x, dy = q.y - p.y, r = Math.hypot(dx, dy) || 1, min = d * 1.45; if (r < min) { const m = (min - r) / 2 / r; p.sx = -(dx || 1) * m; p.sy = -dy * m; q.sx = (dx || 1) * m; q.sy = dy * m; } else p.sx = p.sy = q.sx = q.sy = 0; }
      for (const t of list) {
        const h = d * CFG.hit, x = Math.max(h / 2, Math.min(W - h / 2, t.x + (t.sx || 0))), y = Math.max(h / 2, Math.min(Hh - h / 2, t.y + (t.sy || 0))), rem = t.e.act - S.time, g = Math.max(0, Math.min(1, rem / Math.max(.1, t.e.lead)));
        t.b.style.display = t.ok && !sel ? '' : 'none'; t.b.style.setProperty('--d', d + 'px'); t.b.style.width = t.b.style.height = h + 'px'; t.b.style.transform = `translate(${x - h / 2}px,${y - h / 2}px)`;
        t.b.children[1].style.transform = `scale(${1 + (CFG.ring - 1) * g})`; t.b.className = 'aimT' + (Math.abs(rem) <= t.e.win ? ' hit' : rem < 0 ? ' late' : '');
      }
      if (sel) {
        const left = 1 - (now - sel.t0) / 1000 / CFG.pick, t = T.get(sel.id);
        if (left <= 0 || !t || !alive(S, sel.e.part) || S.time > sel.e.until + CFG.late) { play('ui.back'); release(); return; }
        const mx = sel.R + sel.hw + 6, my = sel.R + 40, cx = Math.max(mx, Math.min(W - mx, t.x)), cy = Math.max(my + (W < 760 ? 50 : 60), Math.min(Hh - my - 30, t.y)), dx = t.x - cx, dy = t.y - cy, r = Math.hypot(dx, dy);
        P.style.transform = `translate(${cx}px,${cy}px)`; P.querySelector('.aimR').style.strokeDashoffset = 264 * (1 - left);
        V.style.background = `radial-gradient(circle at ${cx}px ${cy}px,rgba(6,16,28,0) ${sel.R * .9}px,rgba(6,16,28,.66) ${sel.R * 3.2}px)`;
        line.style.display = r > 50 ? 'block' : 'none'; line.style.width = r + 'px'; line.style.transform = `translate(${cx}px,${cy}px) rotate(${Math.atan2(dy, dx)}rad)`;
        hint.style.display = 'block'; hint.textContent = W < 760 ? '탄을 골라 쏘세요 · 다른 곳을 누르면 취소' : '1~5 탄 고르기 · Space 취소';
      } else if (list.length && hints <= CFG.hints) { hint.style.display = 'block'; hint.textContent = '원을 누르면 시간이 느려지고, 탄을 골라 쏠 수 있어요'; }
    },
    state() { return { on: !!window.AIM, slow: !!sel, k: +k.toFixed(2), stub: !real(), targets: [...T.values()].map(t => ({ id: t.e.id, part: t.e.part, x: Math.round(t.x), y: Math.round(t.y) })) }; }
  };
  /* 슬로우 중에는 숫자 키와 Space를 먼저 가로챔(그 밖의 Space는 배속 전환) */
  addEventListener('keydown', e => {
    if (!sel) return; const n = /^(Digit|Numpad)([1-5])$/.exec(e.code);
    if (n) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) pick(KEYS[+n[2] - 1]); }
    else if (e.code === 'Space' || e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); play('ui.back'); release(); }
  }, true);
  addEventListener('pointerdown', e => { if (sel && !e.target.closest('#aim3 button')) { play('ui.back'); release(); } }, true);
})();
