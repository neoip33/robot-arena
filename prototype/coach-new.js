/* 새 기능 첫 안내 (2026-12-25 총괄: 처음 하는 사람용 안내를 3탄의 새 기능에 맞추기. 윤호 "뭐가 뭔지 모르겠어서 어렵대"에서 이어짐)
   - 전투를 멈추지 않는 쪽지. 그 기능이 화면에서 처음 일어난 순간에 한 번만 뜨고, 누르면 닫힘. card:1인 것만 coach.js의 멈춤 카드로 뜸
   - 한꺼번에 쏟지 않게: 쪽지 사이 CFG.gap초, 라운드마다 CFG.round개, 스테이지마다 CFG.stage개까지. 넘친 것은 다음에 그 일이 일어날 때. must:1(모르면 위험한 것)은 수를 세지 않음
   - from: 2면 두 번째 스테이지부터(첫 스테이지는 약점 원과 부위 파괴만으로도 많음)
   - 본 것과 끄기는 coach.js와 같이 기억함(&coach=0 끔, &coach=1 처음부터). coach.js가 매 프레임 COACHN.tick을 부름
   새 안내를 더하려면 LIST에 한 줄. 다른 파일에서는 COACHN.add({...}). 전투 밖 화면(뽑기 등)은 COACHN.once('열쇠', 넣을 요소)
   글은 docs/WORDING.md를 따르고, 숫자는 전투 계산(C)에서 읽을 것 */
(function () {
  'use strict';
  const CFG = { gap: 5, round: 2, stage: 5, late: 5, base: 3.2, per: .06, wait: 1 };   // 쪽지 사이(실제 초) · 라운드와 스테이지마다 개수 · 이만큼 못 띄우면 버림 · 떠 있는 시간 = base + 글자 수 × per · 라운드 시작 뒤 이만큼(전투 초) 지나서
  const KEY = 'robotArena.coach.once.v1', RED = '#ff8a7a', TEAL = '#5fe0d0', SKY = '#7fe8ff', GOLD = '#f2b134';
  const touch = () => { const p = document.getElementById('pilot'); return p ? p.classList.contains('touch') : matchMedia('(pointer:coarse)').matches; };
  const vis = q => { const e = document.querySelector(q); return e && e.offsetWidth ? e : null; };
  const laser = w => { const s = window.LASER3 && LASER3.state && LASER3.state(); return s && s[w] && s[w].seen && !s[w].blind ? 1 : 0; };
  const two = B => B.guns.some(g => g.w.kind === '근접' && g.w.hands === 2 && B.hp[g.part] > 0);
  const see = S => S.A.spot !== false;   // 내가 상대를 보고 있을 때만(숨은 상대의 일을 미리 알려 주지 않음)

  /* key 기억하는 이름 · on(사건, 전투) 또는 is(전투, 화면)이 참이면 뜸. t = 글 [제목, 한 줄] 또는 (전투 숫자, 사건, 전투) => 글 · c 색 · help 도움말(?)에 다시 적는 이름 */
  const LIST = [
    { key: 'stealth', card: 1, must: 1, c: TEAL, help: '스텔스', is: S => S.time > CFG.wait && S.B.hid && S.A.spot === false, t: C => ['상대는 스텔스 기체', `숨은 동안에는 <b>가까이 와야 보입니다.</b> 탄을 쏘면 ${C.stealth.reveal}초 동안 모습이 드러납니다`] },
    { key: 'laserB', must: 1, c: RED, help: '붉은 조준선', is: () => laser('B'), t: ['붉은 선은 상대의 조준선', '상대가 옥상에서 <b>내 기체를 겨누고</b> 있습니다. 고리가 다 조여들면 곧 쏩니다'] },
    { key: 'twoB', must: 1, c: RED, is: S => see(S) && S.time > 2 && two(S.B), t: ['상대 양손 무기', '붙으면 한 방이 큽니다. 다가오기 전에 <b>하체나 무기</b>를 부수세요'] },
    { key: 'drive', c: GOLD, is: (S, b, seen) => S.time > 3 && seen('menu') && vis('#pilot .md') && !vis('#pilot.man .md'), help: '직접 조종', t: () => ['직접 조종할 수 있습니다', touch() ? '<b>수동</b>을 누르면 조이스틱으로 움직입니다. <b>자동</b>을 누르면 다시 스스로 싸웁니다' : '<b>Tab</b>을 누르면 수동입니다. <b>W A S D</b>로 움직이고 <b>Shift</b>로 대시합니다. 다시 누르면 자동으로 돌아갑니다'] },
    { key: 'drive2', must: 1, c: GOLD, is: () => vis('#pilot.man .md'), t: (C, e, S) => { const k = { 이족: '도약', '4족': '점프와 옥상 오르기', 캐터필러: '앵커 록' }[S.A.b.legs] || '하체 특기'; return ['수동 조종 중', touch() ? `손을 떼면 그 자리에 섭니다. 오른쪽 단추는 대시와 하체 특기(<b>${k}</b>)입니다` : `키에서 손을 떼면 그 자리에 섭니다. <b>Space</b>는 하체 특기(<b>${k}</b>)입니다`]; } },
    { key: 'supBlind', c: SKY, help: '지원 사격', is: S => S.A.spot === false && S.sup && S.sup.A && S.time > 2.5 && RA.SIM.C.support.blind && RA.SIM.C.support.blind.on && vis('#supGo.on'), t: ['지금 부르면 빗나가기 쉬운 지원 사격', '포탄은 상대를 <b>마지막으로 본 자리</b>에 쏟아집니다. 상대를 찾은 뒤에 부르세요'] },
    { key: 'bust', c: GOLD, help: '건물째 사격', on: (e, S) => e.type === 'bust' && (e.who === 'A' || see(S)), t: (C, e) => e.who === 'A' ? ['건물째 사격', '숨은 상대를 가린 <b>건물을 부숩니다.</b> 건물이 무너지면 숨을 곳이 사라집니다'] : ['상대가 건물을 부수는 중', '내 기체를 놓친 상대가 <b>가린 건물</b>을 쏩니다. 무너지면 다시 들킵니다'] },
    { key: 'smoke', c: '#b9cad8', help: '연막', on: e => e.type === 'smoke', t: C => ['스텔스 연막', `들킨 스텔스 기체가 터뜨립니다. 약 ${C.stealth.smoke.dur}초 동안 연기 너머가 <b>잘 보이지 않습니다</b>`] },
    { key: 'decoy', c: TEAL, on: e => e.type === 'shot' && e.res === 'decoy' && e.who === 'A', t: ['잔상에 맞은 탄', '스텔스 기체는 피하면서 <b>잔상</b>을 남깁니다. 본체는 이미 다른 곳에 있습니다'] },
    { key: 'boosterB', c: RED, on: (e, S) => e.type === 'boost' && e.booster && e.who === 'B' && see(S), t: ['상대 등 부스터', '대시가 길고 잦습니다. <b>하체를 부수면</b> 대시하지 못합니다'] },
    { key: 'apsA', c: SKY, help: '능동 방어', on: e => e.type === 'aps' && e.ok && e.who === 'A', t: ['능동 방어 작동', '관제 모듈이 날아오는 <b>대구경 포탄과 미사일</b>을 쏘아 떨어뜨립니다. 기관포탄은 막지 못합니다'] },
    { key: 'apsB', from: 2, c: RED, on: e => e.type === 'aps' && e.ok && e.who === 'B', t: ['상대 능동 방어', '<b>대구경 포탄과 미사일</b>이 공중에서 막힙니다. 기관포로 쏘거나 상대 관제 모듈을 부수세요'] },
    { key: 'laserA', from: 2, c: SKY, is: () => laser('A'), t: ['푸른 선은 내 조준선', '옥상에 오른 내 기체가 <b>상대를 겨누는</b> 선입니다. 고리가 다 조여들면 곧 쏩니다'] },
    { key: 'barrage', from: 2, c: '#ff9a40', on: (e, S) => e.type === 'shot' && e.kind === '미사일' && (e.who === 'A' || see(S)), t: (C, e) => e.who === 'A' ? ['미사일 일제 발사', '여러 발이 상대를 따라가 터집니다. <b>가까운 건물도</b> 부서집니다'] : ['상대 미사일 일제 발사', '여러 발이 내 기체를 따라와 터집니다. <b>가까운 건물도</b> 부서집니다'] },
    { key: 'knock', from: 2, c: '#6fb6ff', on: e => e.type === 'shove' && e.shield, t: ['방패에 남는 충격', '방패는 포탄을 막지만 충격까지 없애지는 못합니다. 막은 기체는 <b>뒤로 밀립니다</b>'] },
    { key: 'stickA', must: 1, c: '#e8d24a', is: S => S.A.t.stick > 0, t: ['점착액에 붙잡힘', '잠시 거의 움직이지 못합니다. <b>회전과 사격은 됩니다</b>'] },
    { key: 'stickB', from: 2, c: '#e8d24a', help: '점착액', on: e => e.type === 'ammoFx' && e.fx === 'stick' && e.who === 'B', t: C => ['점착액 명중', `상대가 ${C.aim.phys.chem.slow.dur}초 동안 거의 움직이지 못합니다. <b>대시와 점프도</b> 막힙니다`] },
    { key: 'stormA', c: GOLD, help: '강철 폭우', on: e => e.type === 'storm' && e.who === 'A', t: ['강철 폭우', '고리를 정확히 맞춰 <b>모든 포가 연달아</b> 쏩니다. 앵커 록 중에만 나갑니다'] },
    { key: 'stormB', must: 1, c: RED, on: (e, S) => e.type === 'storm' && e.who === 'B' && see(S), t: ['상대 강철 폭우', '모든 포가 연달아 쏟아집니다. 상대는 그동안 <b>움직이지 못합니다</b>'] },
    { key: 'wall', from: 2, c: '#6fb6ff', on: (e, S) => e.type === 'wall' && e.on && (e.who === 'A' || see(S)), t: ['방패 벽', '앵커 록 중에 <b>방패 두 개</b>를 맞물려 정면을 막습니다. 옆과 뒤는 비어 있습니다'] },
    { key: 'jump4', from: 2, c: SKY, on: e => e.jump && e.who === 'A' && (e.type === 'climb' || e.type === 'boost'), t: ['4족 점프', '4족 기체는 <b>옥상으로 뛰어오르고</b> 길을 뛰어 건넙니다'] }];
  const ONCE = { gacha: ['회수 상자', '스테이지를 되찾으면 회수 상자를 받습니다. 등급별 확률은 <b>확률 보기</b>에서 언제든 볼 수 있습니다'] };

  const css = `
.cNote{position:absolute;left:50%;bottom:18px;z-index:2;box-sizing:border-box;width:max-content;max-width:min(400px,calc(100% - 28px));transform:translateX(-50%);padding:10px 16px 11px;border:1px solid #2c4a63;border-left:3px solid var(--c,#f2b134);border-radius:6px;background:rgba(10,17,27,.94);color:#e3ecf4;font:400 15px/1.45 'IBM Plex Sans KR',sans-serif;text-align:left;word-break:keep-all;cursor:pointer;pointer-events:auto;touch-action:manipulation;animation:cNote .2s ease-out}
.cNote h4{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin:0 0 2px;font-size:16px;font-weight:700;line-height:1.35;color:var(--c,#f2b134)}.cNote h4 small{flex:none;font-size:12px;font-weight:400;color:#9fb4c6}.cNote p{margin:0}.cNote b{color:#fff;font-weight:700}
.cNote.wait{visibility:hidden}.cNote.out{opacity:0;transition:opacity .2s}.cNote:focus-visible{outline:2px solid #fff;outline-offset:2px}
@keyframes cNote{from{opacity:0;translate:0 8px}}
body.land .cNote{bottom:10px;max-width:min(322px,calc(100% - 28px));padding:7px 12px 8px;font-size:14px;line-height:1.4}body.land .cNote h4{font-size:15px}
@media (prefers-reduced-motion:reduce){.cNote{animation:none}}`;
  let cssOn = false, S0 = null, ev = 0, queue = [], note = null, last = -1e9, nRound = 0, nStage = 0, stage = '', M0 = null;
  const style = d => { if (d === document ? cssOn : false) return; if (d === document) cssOn = true; d.head.appendChild(Object.assign(d.createElement('style'), { textContent: css })); };
  const text = (q, e, S) => typeof q.t === 'function' ? q.t(RA.SIM.C, e || {}, S) : q.t;
  function make(t, c, shut) {
    const n = document.createElement('div'); n.className = 'cNote'; n.tabIndex = 0; n.setAttribute('role', 'button'); n.style.setProperty('--c', c || GOLD);
    n.innerHTML = `<h4><span>${t[0]}</span><small>닫기</small></h4><p>${t[1]}</p>`;
    n.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); shut(); }); n.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); e.stopPropagation(); shut(); } });
    return n;
  }
  function drop(now) { if (!note) return; const n = note.el; note = null; last = now; n.classList.add('out'); setTimeout(() => n.remove(), 200); }
  /* 아래쪽에 지원 사격·자폭 단추나 수동 조종의 무기 줄이 떠 있으면 그 위로 비켜 줌 */
  function seat() { const L = note.el.parentNode.getBoundingClientRect(), z = L.height / note.el.parentNode.clientHeight || 1, up = Math.max(0, ...['#supGo.on', '#lastGo.on', '#pilot.man .ft'].map(vis).filter(Boolean).map(e => L.bottom - e.getBoundingClientRect().top)); note.el.style.bottom = up ? up / z + 10 + 'px' : ''; }
  const once = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (x) { return {}; } };

  window.COACHN = {
    CFG, LIST, get now() { return note && note.key; },
    /** 다른 파일이 자기 기능의 안내를 더할 때. 모양은 LIST와 같음 */
    add(q) { if (!LIST.some(o => o.key === q.key)) LIST.push(q); },
    /** 이미 아는 열쇠가 아니면 쪽지로 줄 세움(coach.js가 두 번째 부위 파괴부터 씀) */
    push(q) { if (note && note.key === q.key || queue.some(o => o.key === q.key)) return; queue.push({ ...q, born: performance.now() }); },
    clear() { if (note) note.el.remove(); note = null; queue = []; },
    /** 도움말(?)에 넣을 줄 [이름, 설명] */
    help() { return LIST.filter(q => q.help && (q.key !== 'drive' || document.getElementById('pilot'))).map(q => [q.help, text(q, { who: 'A' }, { A: { b: {} } })[1], q.c]); },
    /** 전투 밖 화면: 처음 한 번만 쪽지를 붙임. 돌려주는 값 = 붙였는지 */
    once(k, host) {
      const t = ONCE[k], o = once(); let q = location.search; try { q += '&' + parent.location.search.slice(1); } catch (x) {} let off = false; try { off = JSON.parse(localStorage.getItem('robotArena.coach.v1') || '{}').off; } catch (x) {}
      if (!t || !host || off || o[k] || /[?&]coach=0/.test(q)) return false; style(document); o[k] = 1; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (x) {}
      const n = make(t, GOLD, () => n.remove()); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(n); return true; },
    resetOnce() { try { localStorage.removeItem(KEY); } catch (x) {} },
    /** api: { L 넣을 자리, seen(열쇠), know(열쇠), card(멈춤 카드로), quiet(지금 다른 안내가 없음) } */
    tick(b, api) {
      const S = b.S, now = performance.now(), st = String(window.__aimStage || ''), n = +st.slice(-1) || 1; if (st !== stage || b.M !== M0) { stage = st; M0 = b.M; nStage = 0; }
      if (S !== S0) { S0 = S; ev = 0; nRound = 0; this.clear(); }
      const ok = q => !api.seen(q.key) && !(q.from > n) && !queue.some(o => o.key === q.key) && !(note && note.key === q.key), put = (q, e) => { const t = text(q, e, S); if (q.card) { api.card({ key: q.key, c: q.c, t }); return; } queue.push({ key: q.key, c: q.c, must: q.must, t, born: now }); };
      for (; ev < S.events.length; ev++) { const e = S.events[ev]; for (const q of LIST) if (q.on && ok(q) && q.on(e, S)) put(q, e); }
      if (S.time > .3) for (const q of LIST) if (q.is && ok(q) && q.is(S, b, api.seen)) put(q);
      if (note) { note.el.classList.toggle('wait', !api.quiet); if (!api.quiet) note.end += Math.max(0, now - note.at); note.at = now; if (now > note.end) drop(now); else seat(); }   // 다른 안내가 떠 있는 동안에는 숨고, 그 시간만큼 뒤로 미룸(한 번에 하나)
      queue = queue.filter(q => now - q.born < CFG.late * 1000); if (!api.quiet) { if (!note) last = Math.max(last, now - (CFG.gap - 1.5) * 1000); return; }   // 멈춤 카드가 닫힌 바로 뒤에는 1.5초 쉼
      if (note || now - last < CFG.gap * 1000) return;
      const i = [queue.findIndex(q => q.must), queue.findIndex(q => nRound < CFG.round && nStage < CFG.stage)].find(i => i >= 0); if (i == null) return;
      const q = queue.splice(i, 1)[0]; if (!q.must) { nRound++; nStage++; } api.know(q.key); style(document);
      const len = (q.t[0] + q.t[1]).replace(/<[^>]+>/g, '').length; note = { key: q.key, at: now, end: now + (CFG.base + len * CFG.per) * 1000, el: make(q.t, q.c, () => drop(performance.now())) }; api.L.appendChild(note.el); seat(); if (window.SND && SND.play) SND.play('ui.scan', { vol: .5 });
    } };
})();
