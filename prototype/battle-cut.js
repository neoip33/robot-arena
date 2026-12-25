/* 전투 컷 연출: 출격 문(격납고→전장), 등장 근접 컷, ROUND 글자, 파괴 마무리 느린 화면, 승리·패배 글자
   순서와 길이는 assembly-3d.html의 연출 줄(b.Q, CDUR)이 정하고, 여기서는 카메라 자리와 화면 위 글자만 맡는다.
   고리: cineTick3(entry·slow), overlay3(글자는 이 파일이 있으면 생략), tick3D(tick) */
(function () {
  const CFG = {
    gate: { close: 320, open: 420, giveUp: 45000 },          // 출격 문 닫힘·열림(ms), 이만큼 지나도 전투가 안 열리면 문을 치움
    entry: { front: 5.3, y: .85, z: 3.2, push: .12, tilt: .1 }, // 등장 카메라: 기체 앞쪽 옆·무릎 높이에서 올려다봄(3D 칸). 등 뒤에는 두지 않음(윤호 지적)
    slow: { kill: [1.3, 1.85, .35], final: [2, 2.8, .3] },    // 큰 폭발 직후 느린 화면 [시작, 끝, 배율]
    again: { entry: 1.15, round: [.95, .5], kill: [.5, 2.25], final: 4.8 }, // 같은 경기 두 번째부터 짧게(감사 지시문 2번): 등장 끝 · ROUND 끝과 글자 바뀌는 때 · 파괴 시작과 끝(폭발은 1.3 그대로). 처음 한 번은 원래 길이. final = 승리 장면 전체(글자 뒤 1.3초 + 결과 창까지 1.1초)
    text: { round: .7, kill: 1.45, final: 3.5, lose: 2.5 } };
  const css = `
#b3d.slice .ords,#b3d.slice .bot,#b3d.slice #b3rnd{transition:opacity .22s}
#b3d.slice.cutting .ords,#b3d.slice.cutting .bot,#b3d.slice.cutting #b3rnd{opacity:0;pointer-events:none}
#b3d.slice.cutting .ords *{pointer-events:none!important}
#b3d.cutLose #b3cv{filter:grayscale(.85) brightness(.7);transition:filter .7s}
#cut3{position:absolute;inset:0;z-index:8;pointer-events:none;overflow:hidden;display:grid;place-items:center}
#cut3 .cutBox{grid-area:1/1;position:relative;width:100%;text-align:center;padding:14px 0 16px}
#cut3 .cutBox::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,14,22,0),rgba(8,14,22,.86) 28%,rgba(8,14,22,.86) 72%,rgba(8,14,22,0));border:solid var(--c);border-width:1px 0;border-image:linear-gradient(90deg,transparent,var(--c) 30%,var(--c) 70%,transparent) 1;animation:cutBand .22s ease-out both}
#cut3 b{position:relative;display:block;font:400 76px/1.05 'Orbit','IBM Plex Sans KR',sans-serif;letter-spacing:.04em;color:var(--c);animation:cutSlam .24s cubic-bezier(.2,.9,.3,1) both}
#cut3 small{position:relative;display:block;margin-top:6px;font:600 17px 'IBM Plex Sans KR',sans-serif;color:#eef6fc;animation:cutSub .3s .14s ease-out both}
#cut3 .cutUp{align-self:start;margin-top:13%}
#cut3 .cutLow{align-self:end;margin-bottom:11%}
#cut3 .cutEnd.cutLow{margin-bottom:5%}
#cut3 .cutEnd b{font-size:112px;letter-spacing:.12em;text-indent:.12em}
#cut3 .cutSide{place-self:end stretch;text-align:left;padding:60px 40px 74px 84px;margin:0}
#cut3 .cutSide::before{border:0;background:linear-gradient(90deg,rgba(6,10,16,.88),rgba(6,10,16,.5) 40%,rgba(6,10,16,0) 68%);-webkit-mask:linear-gradient(0deg,#000 60%,transparent);mask:linear-gradient(0deg,#000 60%,transparent)}
#cut3 .cutSide::after{content:'';position:absolute;left:62px;top:66px;bottom:78px;width:3px;background:var(--c);animation:cutSub .2s both}
#cut3 .cutSide b{font-size:58px;letter-spacing:0;color:#fff}#cut3 .cutSide small em{font-style:normal;color:#f2b134}
#cut3 .cutPips{position:absolute;right:56px;bottom:84px;text-align:right;font:500 14px 'IBM Plex Sans KR',sans-serif;color:#a9bccb}
#cut3 .cutPips div{display:flex;gap:12px;justify-content:flex-end;margin-bottom:12px}#cut3 .cutPips i{width:18px;height:18px;border-radius:3px;transform:rotate(45deg);background:var(--c)}
#cut3 .cutPips i.cutGone{opacity:.18}#cut3 .cutPips i.cutNow{animation:cutPip .5s .3s ease-in both}
#cut3 .cutWin b{font-size:72px}#cut3 .cutWin .cutPre{display:block;position:relative;margin-bottom:8px;font:400 22px 'Orbit','IBM Plex Sans KR',sans-serif;color:var(--c)}
#cut3 .cutHp{position:relative;display:flex;gap:24px;margin-top:16px;font:500 14px 'IBM Plex Sans KR',sans-serif;color:#a9bccb}#cut3 .cutHp div{width:124px}#cut3 .cutHp s{text-decoration:none;color:#eef6fc;font-weight:600}
#cut3 .cutHp u{display:block;height:4px;margin-top:7px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}#cut3 .cutHp u i{display:block;height:100%;background:#7fe8ff;transform-origin:left;animation:cutFill .4s .35s ease-out both}#cut3 .cutHp .cutDead{color:#ff8a7c}
@keyframes cutPip{0%,40%{opacity:1;filter:brightness(2.2)}100%{opacity:.18}}@keyframes cutFill{from{transform:scaleX(0)}}
#cut3 .cutOut{transition:opacity .16s;opacity:0}
@keyframes cutBand{from{transform:scaleX(.2);opacity:0}}@keyframes cutSlam{from{transform:scale(1.7);opacity:0}}@keyframes cutSub{from{transform:translateY(8px);opacity:0}}
@media (max-width:760px){#cut3 b{font-size:42px}#cut3 .cutEnd b{font-size:64px}#cut3 small{font-size:14px}#cut3 .cutUp{margin-top:48%}#cut3 .cutSide{padding:40px 16px 96px 34px}#cut3 .cutSide::after{left:18px;top:44px;bottom:100px}#cut3 .cutSide b{font-size:36px}#cut3 .cutWin b{font-size:52px}#cut3 .cutPips{right:18px;bottom:62px;font-size:12px}#cut3 .cutPips i{width:13px;height:13px}#cut3 .cutHp{gap:12px;font-size:12px}#cut3 .cutHp div{width:30%}#cut3 .cutLow,#cut3 .cutEnd.cutLow{margin-bottom:52%}}
#cutGate{position:fixed;inset:0;z-index:90;overflow:hidden}
#cutGate i{position:absolute;left:0;right:0;height:50.5%;background:linear-gradient(#101c2a,#0a121c);transition:transform .28s cubic-bezier(.5,0,.8,.6)}
#cutGate i:first-child{top:0;border-bottom:2px solid #f2b134;transform:translateY(-101%)}#cutGate i:nth-child(2){bottom:0;border-top:2px solid #f2b134;transform:translateY(101%)}
#cutGate.on i{transform:none}#cutGate.off i{transition:transform .38s cubic-bezier(.3,.1,.2,1)}
#cutGate div{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;opacity:0;transition:opacity .15s .16s}#cutGate.on div{opacity:1}#cutGate.off div{transition:none;opacity:0}
#cutGate b{display:inline-block;padding:8px 34px;background:#0c131d;border:1px solid #f2b134;font:400 44px 'Orbit','IBM Plex Sans KR',sans-serif;color:#f2b134;letter-spacing:.14em}#cutGate small{display:block;margin-top:12px;font:600 15px 'IBM Plex Sans KR',sans-serif;color:#cfe4f2}
#cutGate.quick i{transition:transform .2s cubic-bezier(.5,0,.8,.6)}#cutGate.quick.off i{transition:transform .26s cubic-bezier(.3,.1,.2,1)}#cutGate.quick div{transition-delay:.1s}#cutGate.quick b{font-size:34px;letter-spacing:.08em}
@media (max-width:760px){#cutGate.quick b{font-size:24px;padding:8px 18px}}`;
  const GOLD = '#f2b134', RED = '#ff5a4a', WHITE = '#eef6fc';
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const B = () => window.__B3 && window.__B3();

  /* ── 출격 문: 격납고 "출격"을 누르면 닫히고, 전투 첫 화면이 그려지면 열림(불러오는 시간을 가림) ── */
  let gate = null, gateT = 0, pass = false;
  function gateClose(sub) {
    gateDrop(); gate = document.createElement('div'); gate.id = 'cutGate'; gate.innerHTML = '<i></i><i></i><div><b>출격</b><small></small></div>'; gate.querySelector('small').textContent = sub;
    document.body.appendChild(gate); gate.offsetHeight; gate.classList.add('on'); gateT = performance.now(); if (window.SND) SND.play('ui.confirm'), SND.play('asm.drop', { delay: CFG.gate.close / 1000 * .75 });   // 문이 맞닿는 순간 쿵
    const g = gate, iv = setInterval(() => {   // 전투가 안 열리고 격납고로 돌아왔거나 너무 오래 걸리면 문을 치움
      if (gate !== g) return clearInterval(iv);
      const go = document.getElementById('gGo'), t = performance.now() - gateT; if (!B() && (t > CFG.gate.giveUp || t > 1500 && go && !go.disabled)) { clearInterval(iv); gateOpen(); } }, 400);
  }
  function gateOpen() { if (!gate) return; const g = gate; gate = null; g.classList.add('off'); g.classList.remove('on'); setTimeout(() => g.remove(), CFG.gate.open + 60); }
  function gateDrop() { if (gate) { gate.remove(); gate = null; } }
  /* 정비(교체·수리) 뒤 전환: 문이 닫힌 동안(mid) 기체와 자리를 바꾸고 다시 엶. 모두 약 0.9초 */
  function wipe(big, sub, mid) {
    const g = document.createElement('div'); g.id = 'cutGate'; g.className = 'quick'; g.innerHTML = '<i></i><i></i><div><b></b><small></small></div>'; g.querySelector('b').textContent = big; g.querySelector('small').textContent = sub;
    document.body.appendChild(g); g.offsetHeight; g.classList.add('on');
    setTimeout(() => { try { mid(); } finally { setTimeout(() => { g.classList.add('off'); g.classList.remove('on'); setTimeout(() => g.remove(), 300); }, 60); } }, 560);
  }
  document.addEventListener('click', e => {
    const go = e.target.closest && e.target.closest('#gGo'); if (!go || pass || go.disabled || !document.body.classList.contains('slice') && !/[?&]slice/.test(location.search)) return;
    e.stopImmediatePropagation(); e.preventDefault(); if (gate) return;
    gateClose((document.querySelector('#gScout strong') || {}).textContent || '전투');
    setTimeout(() => { pass = true; try { go.click(); } finally { pass = false; } }, CFG.gate.close);   // 문이 닫힌 화면이 먼저 그려진 뒤 무거운 준비를 시작
  }, true);

  /* ── 화면 가운데 글자 ── */
  let L = null, now = '', b0 = null, last = null, lastB = null;
  function show(key, big, col, sub, cls) {
    if (now === key) return; clear(); now = key; if (!key) return;
    if (!L) { L = document.createElement('div'); L.id = 'cut3'; document.getElementById('b3d').appendChild(L); }
    L.replaceChildren();   // 앞 글자가 사라지는 중에 새 글자와 겹치지 않게
    const d = document.createElement('div'); d.className = 'cutBox ' + (cls || ''); d.style.setProperty('--c', col);
    const x = document.createElement('b'), y = document.createElement('small'); x.textContent = big; y.textContent = sub || ''; d.append(x, y); L.appendChild(d); return d;
  }
  function clear() { now = ''; if (L) for (const d of [...L.children]) { if (d.classList.contains('cutOut')) continue; d.classList.add('cutOut'); setTimeout(() => d.remove(), 180); } }
  const left = l => l.filter(r => !r.dead).length;
  /* 파괴 원인: 마지막으로 바디·머리에 피해를 준 사건을 계산 기록에서 그대로 읽음(지어내지 않음). 모르면 빈 글 */
  const GUN = { 소구경: '기관포', 대구경: '대구경 포', 미사일: '미사일', 근접: '근접 무기', 화학: '화학 무기' };
  function cause(b, w) {
    const S = b.S, M = b.M, by = w === 'A' ? M.en[M.ib].name : M.my[M.ia].name, ev = S.events;
    for (let i = ev.length - 1; i >= 0; i--) { const e = ev[i]; if (e.who === w || !(e.dmg > 0)) continue;
      if (e.type === 'ultHit') return [by + '의 궁극기 ', e.name || '', ' 명중'];
      if (e.type !== 'shot' || e.part !== 'body' || !GUN[e.kind]) continue;   // 기체는 바디가 0이 되면 부서짐
      const at = (window.BattleSim && BattleSim.PART_KO[e.part] || '바디') + ' ' + ({ 측면: '옆', 후면: '뒤' }[e.side] || e.side || '');
      return [`${by}의 ${GUN[e.kind]}, `, at.trim(), e.res === 'pen' ? ' 관통' : ' 명중']; }
    return null;
  }
  function killText(b, c) {
    const M = b.M, mine = c.w === 'A', team = mine ? M.my : M.en, idx = mine ? M.ia : M.ib, nm = team[idx].name, n = left(team);
    const d = show('k' + M.round + c.w, c.both ? '동시 파괴' : nm + ' 파괴', mine ? '#7fe8ff' : RED, '', 'cutSide'); if (!d) return;
    const cs = c.both ? null : cause(b, c.w), sm = d.querySelector('small'); if (cs) { const em = document.createElement('em'); em.textContent = cs[1]; sm.append(cs[0], em, cs[2]); }
    const p = document.createElement('div'); p.className = 'cutPips'; const row = document.createElement('div');
    team.forEach((r, i) => { const x = document.createElement('i'); if (r.dead) x.className = i === idx ? 'cutNow' : 'cutGone'; row.append(x); });
    p.append(row, `${mine ? '내' : '상대'} 남은 기체 ${n}대`); d.append(p);
  }
  function endText(b, won) {
    document.getElementById('b3d').classList.toggle('cutLose', !won);
    if (!won) return show('end', '패배', RED, `내 기체 ${b.M.my.length}대 전멸`, 'cutEnd');
    const d = show('end', '승리', GOLD, '', 'cutSide cutWin'); if (!d) return;
    const pre = document.createElement('span'); pre.className = 'cutPre'; pre.textContent = (document.querySelector('#b3d .top h2') || {}).textContent || ''; d.prepend(pre); d.querySelector('small').remove();
    const h = document.createElement('div'); h.className = 'cutHp';   // 바디 내구도: 경기 끝난 순간의 실제 값
    b.M.my.forEach(r => { const max = r.cutMax, v = r.dead ? 0 : r.hp && max ? Math.max(0, Math.min(1, r.hp.body / max)) : 1, x = document.createElement('div'), nm = document.createElement('s'), u = document.createElement('u'), f = document.createElement('i');
      nm.textContent = r.name; f.style.width = Math.round(v * 100) + '%'; u.append(f); if (r.dead) x.className = 'cutDead'; x.append(nm, r.dead ? ' 파괴' : ` 바디 ${Math.ceil(v * 100)}%`, u); h.append(x); });
    d.append(h);
  }

  /* 부서지는 기체가 건물이나 이긴 기체에 가장 덜 가려지는 각도(0=정면, +는 오른쪽). 이긴 기체 반대쪽을 먼저 봄 */
  function pick(f, w, away, K, boxes) {
    const T = window.THREE, ray = new T.Ray(), hit = new T.Vector3(); let best = null, bs = 1e9, i = 0;
    for (const y0 of [1.7, 3.6, 5.2]) for (const k of [.64, .3, 0, -.3, -.64, 1.05, -1.05]) {   // 낮은 자리가 모두 막히면 지붕 너머로 내려다봄
      const a = away * k, r = (y0 > 2 ? 5 : 5.5) * K, cam = new T.Vector3(f.x + Math.sin(a) * r, y0, f.z + Math.cos(a) * r); let s = i++ * .06;
      for (const dx of [-.6, .6]) for (const y of [.6, 1.7, 2.8]) { const p = new T.Vector3(f.x + dx, y, f.z), d = cam.clone().sub(p), L = d.length(); ray.set(p, d.divideScalar(L)); for (const b of boxes) if (!b.containsPoint(p) && ray.intersectBox(b, hit) && hit.distanceTo(p) < L) { s += 1; break; } }
      if (w) { const vx = cam.x - f.x, vz = cam.z - f.z, q = Math.max(0, Math.min(1, ((w.x - f.x) * vx + (w.z - f.z) * vz) / (vx * vx + vz * vz))); if (Math.hypot(f.x + vx * q - w.x, f.z + vz * q - w.z) < 1.5) s += y0 > 4 ? 1.5 : 4; }
      if (s < bs) { bs = s; best = { a, y: y0 }; } }
    return best;
  }

  window.CUT3 = {
    CFG, wipe,
    /* 등장 카메라: 들어오는 기체의 앞쪽 옆, 무릎 높이에서 올려다보며 천천히 다가감. 떨어지는 동안은 시선이 따라 내려옴 */
    entry(c, R, x, z, side, K, guard) {
      const b = window.RA && RA.B3; if (b && b.beam) b.beam.visible = false;   // 가까이서 보면 단색 기둥처럼 보여 이 컷에서는 뺌
      const E = CFG.entry, T = window.THREE, q = Math.min(1, c.t / Math.max(.6, c.dur));
      const at = (v, k) => ({ pos: new T.Vector3(x + side * v[0] * k, v[1], z + v[2] * k), look: new T.Vector3(x + side * .35 + R.dx * .5, 1.6 + R.dropY * E.tilt, z) });
      // 새 엄폐물이 카메라 앞에 있으면 카메라가 앞으로 당겨져 머리가 잘림 → 막히지 않는 자리를 처음 한 번 골라 끝까지 씀
      if (!c.eye) { let best = -1; for (const v of [[E.front, E.y, E.z], [4.6, E.y, 4.2], [3.4, E.y, 5.2], [5.9, E.y, 1.9], [E.front, 2.1, E.z], [3.4, 2.1, 5.2], [4.6, 3, 4.2]]) {
        const o = at(v, K); o.look.x = x + side * .35; o.look.y = 1.6; const L = o.pos.distanceTo(o.look), p = guard ? guard(o).pos : o.pos, s = p.distanceTo(o.pos) < .1 ? 9 : p.distanceTo(o.look) / L; if (s > best) { best = s; c.eye = v; } if (s === 9) break; } }
      return at(c.eye, K * (1 - E.push * q));
    },
    /* 파괴 카메라: 이긴 기체의 반대쪽으로 돌아 들어가 부서지는 기체가 가려지지 않게(예전엔 이긴 기체 등 뒤로 갈 때가 있었음)
       f=부서지는 기체 자리, w=이긴 기체 자리(같이 부서졌으면 null), big=큰 폭발 시각, std=평소 카메라 */
    kill(c, f, w, big, K, std, boxes) {
      const T = window.THREE, side = f.x < 0 ? -1 : 1, away = w && Math.abs(f.x - w.x) > .2 ? Math.sign(f.x - w.x) : side, fin = c.k === 'final';
      if (c.dir == null) c.dir = pick(f, w, away, K, boxes || []);   // 처음 한 번만 정하고 컷이 끝날 때까지 유지
      const a0 = c.dir.a, y0 = c.dir.y, sx = Math.sign(a0) || away, R0 = (y0 > 2 ? 5.4 : 6) * K;
      const near = { pos: new T.Vector3(f.x + Math.sin(a0) * R0, y0, f.z + Math.cos(a0) * R0), look: new T.Vector3(f.x - sx * .3, 1.95, f.z) };
      if (c.t < .4) { const e = c.t / .4, k = 1 - Math.pow(1 - e, 3); return { pos: std.pos.clone().lerp(near.pos, k), look: std.look.clone().lerp(near.look, k) }; }
      if (fin) { const u = Math.min(1, c.t / 3.4), a = a0 * (1 - u * .35), r = (5.5 + u * 1.6) * K; return { pos: new T.Vector3(f.x + Math.sin(a) * r, y0 + u * .8, f.z + Math.cos(a) * r), look: near.look }; }
      const q = Math.max(0, Math.min(1, (c.t - big) / .7)), e = 1 - Math.pow(1 - q, 3);   // 폭발 뒤에는 물러나며 두 기체를 함께 보여 줌
      return { pos: near.pos.lerp(new T.Vector3(f.x + Math.sin(a0) * 7.8 * K, y0 + 1, f.z + Math.cos(a0) * 7.8 * K), e), look: near.look.lerp(new T.Vector3(f.x - sx * .9, 1.4, f.z), e) };
    },
    /* ROUND 카메라: 평소 자리보다 조금 다가간 곳에서 뒤로 물러나 두 기체가 처음부터 끝까지 함께 보이게(옛 자리는 넓은 전장에서 바닥만 보였음) */
    round(c, std) {
      if (window.ENTRY3) return ENTRY3.back(c, B(), std);   // 등장이 끝난 자리에서 전투 카메라까지 한 번에 물러남
      const q = Math.min(1, c.t / Math.max(.6, c.dur)), e = 1 - Math.pow(1 - q, 3), d = std.pos.clone().sub(std.look);
      return { pos: std.look.clone().addScaledVector(d, .86 + .14 * e), look: std.look.clone() };
    },
    /* 머리 위 이름과 바디 내구도(1호 청록, 상대 빨강). 판정 글자가 이 자리를 피하도록 boxes에 자리를 적어 둠 */
    plates(g, b, scr, boxes) {
      if (b.cine || b.result || !b.M || !document.getElementById('b3d').classList.contains('slice')) return;
      for (const w of ['A', 'B']) { const B = b.S[w], R = b.R[w]; if (B.dead || R.dead3 || !B.max || w === 'B' && window.SPOT3 && SPOT3.state().wait || window.SENSE3 && SENSE3.hidden(w)) continue;
        const p = R.mirror.position.clone(); p.y = (R.ey || 0) + .4 + 3.3 * (R.hk || 1); const [x, y, ok] = scr(p); if (!ok) continue; const col = w === 'A' ? '#7fe8ff' : RED, nm = (w === 'A' ? b.M.my[b.M.ia] : b.M.en[b.M.ib]).name, k = Math.max(0, Math.min(1, B.hp.body / B.max.body));
        g.font = '600 12px "IBM Plex Sans KR",sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#05090f'; g.strokeText(nm, x, y - 9); g.fillStyle = col; g.fillText(nm, x, y - 9);
        g.fillStyle = '#05090f'; g.fillRect(x - 27, y - 6, 54, 5); g.fillStyle = col; g.fillRect(x - 26, y - 5, 52 * k, 3); boxes.push({ x0: x - 40, x1: x + 40, y0: y - 22, y1: y + 4 }); }
    },
    slow(c) { const s = CFG.slow[c.k]; return s && !c.skip && c.t >= s[0] && c.t < s[1] ? s[2] : 1; },
    /* 승패가 난 뒤 결과 창이 열릴 때까지 마지막 장면의 카메라를 그대로 둠(넓은 화면으로 튀지 않게) */
    hold(b, ov) { const c = b.cine;
      if (c && c.k === 'final' && c.won && !c.titan && c.t >= 3.5 && ov && b.cam.aspect > 1.1) { const d = ov.look.clone().sub(ov.pos), n = Math.hypot(d.x, d.z) || 1; ov.look.x += d.z / n * 1.7; ov.look.z -= d.x / n * 1.7; }   // 보는 곳을 왼쪽으로 옮겨 이긴 기체는 오른쪽, 글자는 왼쪽
      if (c && c.k === 'final' && ov) { last = ov; lastB = b; } return ov || (b.result && lastB === b ? last : null); },
    tick(b, dt) {
      if (window.ENTRY3) ENTRY3.tick(b, dt);
      const el = document.getElementById('b3d'), c = b.cine, M = b.M;
      if (c && M && !c.fired.cutLen) { c.fired.cutLen = 1; const G = CFG.again, n = b.cutN || (b.cutN = {}), k = c.k; n[k] = (n[k] || 0) + 1;
        if (c.k === 'final' && c.won && !c.titan) c.dur = G.final;
        if (c.k === 'round' && window.SPOT3 && SPOT3.state().wait) { c.dur = G.round[0]; c.go = G.round[1]; }   // 적을 찾기 전에는 곧바로 수색으로 이어지게 짧게
        if (n[k] > 1) { if (c.k === 'entry') { if (!/boss|titan|spot/.test(c.board)) c.dur = G.entry; } else if (c.k === 'round') { c.dur = G.round[0]; c.go = G.round[1]; } else if (c.k === 'kill') { c.t = Math.max(c.t, G.kill[0]); c.dur = G.kill[1]; } } }
      if (M && b.S && b.S.A.max && b.S.A.max.body) M.my[M.ia].cutMax = b.S.A.max.body;   // 승리 화면의 바디 내구도 막대 기준(출전한 기체만, 안 나간 기체는 100%)
      if (b !== b0) { b0 = b; clear(); el.classList.remove('cutLose'); requestAnimationFrame(() => requestAnimationFrame(gateOpen)); }
      if (c && (c.k === 'kill' || c.k === 'final') && !c.fired.cutClean) { c.fired.cutClean = 1; b.FX = []; b.hc = null; }   // 계산이 멈춘 동안 탄 줄기와 약점 확대창이 허공에 굳어 있던 것 치움
      // 탐조등 빛기둥은 가까이서 보면 주황 판이 기체를 덮으므로 컷 동안 숨김(map-kit.js beamMat의 값으로 찾음, 맵이 도형을 합쳐서 이름이 없음)
      if (b.map && !b.mapBeams) { b.mapBeams = []; b.scene.traverse(o => { if (o.isMesh && o.material.transparent && o.material.opacity === .16 && o.material.side === window.THREE.DoubleSide && o.material.blending === window.THREE.AdditiveBlending) b.mapBeams.push(o); }); }
      if (b.mapBeams) { const hide = !!(c && /^(entry|kill|final|ult)$/.test(c.k)); if (hide !== b.beamHid) { b.beamHid = hide; for (const o of b.mapBeams) o.visible = !hide; } }
      el.classList.toggle('cutting', !!(c && !(c.k === 'round' && c.t > (c.go || CFG.text.round)) || b.result));
      if (c && c.k === 'round') {
        if (c.t < (c.go || CFG.text.round)) { const last = left(M.my) === 1 && left(M.en) === 1; show('r' + M.round, 'ROUND ' + M.round, WHITE, (last ? '최종전 · ' : '') + `${M.my[M.ia].name}  VS  ${M.en[M.ib].name}`, 'cutUp'); }
        else show('go' + M.round, '전투 개시', GOLD, '', 'cutUp');
      } else if (c && c.k === 'kill' && c.t >= CFG.text.kill) {
        killText(b, c);
      } else if (c && c.k === 'final' && c.t >= (c.textAt || (c.won ? CFG.text.final : CFG.text.lose))) endText(b, c.won);
      else if (b.result && b.result.panel && !document.querySelector('#b3end.open')) endText(b, b.result.won);
      else if (now) clear();
    }
  };
})();
