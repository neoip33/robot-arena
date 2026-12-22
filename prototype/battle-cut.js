/* 전투 컷 연출: 출격 문(격납고→전장), 등장 근접 컷, ROUND 글자, 파괴 마무리 느린 화면, 승리·패배 글자
   순서와 길이는 assembly-3d.html의 연출 줄(b.Q, CDUR)이 정하고, 여기서는 카메라 자리와 화면 위 글자만 맡는다.
   고리: cineTick3(entry·slow), overlay3(글자는 이 파일이 있으면 생략), tick3D(tick) */
(function () {
  const CFG = {
    gate: { close: 320, open: 420, giveUp: 45000 },          // 출격 문 닫힘·열림(ms), 이만큼 지나도 전투가 안 열리면 문을 치움
    entry: { front: 5.3, y: .85, z: 3.2, push: .12, tilt: .1 }, // 등장 카메라: 기체 앞쪽 옆·무릎 높이에서 올려다봄(3D 칸). 등 뒤에는 두지 않음(윤호 지적)
    slow: { kill: [1.3, 1.85, .35], final: [2, 2.8, .3] },    // 큰 폭발 직후 느린 화면 [시작, 끝, 배율]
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
#cut3 .cutOut{transition:opacity .16s;opacity:0}
@keyframes cutBand{from{transform:scaleX(.2);opacity:0}}@keyframes cutSlam{from{transform:scale(1.7);opacity:0}}@keyframes cutSub{from{transform:translateY(8px);opacity:0}}
@media (max-width:760px){#cut3 b{font-size:42px}#cut3 .cutEnd b{font-size:64px}#cut3 small{font-size:14px}#cut3 .cutUp{margin-top:48%}#cut3 .cutLow,#cut3 .cutEnd.cutLow{margin-bottom:52%}}
#cutGate{position:fixed;inset:0;z-index:90;overflow:hidden}
#cutGate i{position:absolute;left:0;right:0;height:50.5%;background:linear-gradient(#101c2a,#0a121c);transition:transform .28s cubic-bezier(.5,0,.8,.6)}
#cutGate i:first-child{top:0;border-bottom:2px solid #f2b134;transform:translateY(-101%)}#cutGate i:nth-child(2){bottom:0;border-top:2px solid #f2b134;transform:translateY(101%)}
#cutGate.on i{transform:none}#cutGate.off i{transition:transform .38s cubic-bezier(.3,.1,.2,1)}
#cutGate div{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;opacity:0;transition:opacity .15s .16s}#cutGate.on div{opacity:1}#cutGate.off div{transition:none;opacity:0}
#cutGate b{display:inline-block;padding:8px 34px;background:#0c131d;border:1px solid #f2b134;font:400 44px 'Orbit','IBM Plex Sans KR',sans-serif;color:#f2b134;letter-spacing:.14em}#cutGate small{display:block;margin-top:12px;font:600 15px 'IBM Plex Sans KR',sans-serif;color:#cfe4f2}`;
  const GOLD = '#f2b134', RED = '#ff5a4a', WHITE = '#eef6fc';
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const B = () => window.__B3 && window.__B3();

  /* ── 출격 문: 격납고 "출격"을 누르면 닫히고, 전투 첫 화면이 그려지면 열림(불러오는 시간을 가림) ── */
  let gate = null, gateT = 0, pass = false;
  function gateClose(sub) {
    gateDrop(); gate = document.createElement('div'); gate.id = 'cutGate'; gate.innerHTML = '<i></i><i></i><div><b>출격</b><small></small></div>'; gate.querySelector('small').textContent = sub;
    document.body.appendChild(gate); gate.offsetHeight; gate.classList.add('on'); gateT = performance.now();
    const g = gate, iv = setInterval(() => {   // 전투가 안 열리고 격납고로 돌아왔거나 너무 오래 걸리면 문을 치움
      if (gate !== g) return clearInterval(iv);
      const go = document.getElementById('gGo'), t = performance.now() - gateT; if (!B() && (t > CFG.gate.giveUp || t > 1500 && go && !go.disabled)) { clearInterval(iv); gateOpen(); } }, 400);
  }
  function gateOpen() { if (!gate) return; const g = gate; gate = null; g.classList.add('off'); g.classList.remove('on'); setTimeout(() => g.remove(), CFG.gate.open + 60); }
  function gateDrop() { if (gate) { gate.remove(); gate = null; } }
  document.addEventListener('click', e => {
    const go = e.target.closest && e.target.closest('#gGo'); if (!go || pass || go.disabled || !document.body.classList.contains('slice') && !/[?&]slice/.test(location.search)) return;
    e.stopImmediatePropagation(); e.preventDefault(); if (gate) return;
    gateClose('서울 · ' + ((document.querySelector('#gEn .on b') || {}).textContent || '전투'));
    setTimeout(() => { pass = true; try { go.click(); } finally { pass = false; } }, CFG.gate.close);   // 문이 닫힌 화면이 먼저 그려진 뒤 무거운 준비를 시작
  }, true);

  /* ── 화면 가운데 글자 ── */
  let L = null, now = '', b0 = null, last = null, lastB = null;
  function show(key, big, col, sub, cls) {
    if (now === key) return; clear(); now = key; if (!key) return;
    if (!L) { L = document.createElement('div'); L.id = 'cut3'; document.getElementById('b3d').appendChild(L); }
    const d = document.createElement('div'); d.className = 'cutBox ' + (cls || ''); d.style.setProperty('--c', col);
    const x = document.createElement('b'), y = document.createElement('small'); x.textContent = big; y.textContent = sub || ''; d.append(x, y); L.appendChild(d);
  }
  function clear() { now = ''; if (L) for (const d of [...L.children]) { if (d.classList.contains('cutOut')) continue; d.classList.add('cutOut'); setTimeout(() => d.remove(), 180); } }
  const left = l => l.filter(r => !r.dead).length;
  function endText(b, won) {
    show('end', won ? '승리' : '패배', won ? GOLD : RED, won ? `상대 ${b.M.en.length}대를 모두 부쉈어요` : `내 ${b.M.my.length}대가 모두 쓰러졌어요`, 'cutEnd' + (won ? ' cutLow' : ''));
    document.getElementById('b3d').classList.toggle('cutLose', !won);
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
    CFG,
    /* 등장 카메라: 들어오는 기체의 앞쪽 옆, 무릎 높이에서 올려다보며 천천히 다가감. 떨어지는 동안은 시선이 따라 내려옴 */
    entry(c, R, x, z, side, K) {
      const b = window.RA && RA.B3; if (b && b.beam) b.beam.visible = false;   // 가까이서 보면 단색 기둥처럼 보여 이 컷에서는 뺌
      const E = CFG.entry, T = window.THREE, q = Math.min(1, c.t / Math.max(.6, c.dur)), k = K * (1 - E.push * q);
      return { pos: new T.Vector3(x + side * E.front * k, E.y, z + E.z * k), look: new T.Vector3(x + side * .35 + R.dx * .5, 1.6 + R.dropY * E.tilt, z) };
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
      const q = Math.min(1, c.t / Math.max(.6, c.dur)), e = 1 - Math.pow(1 - q, 3), d = std.pos.clone().sub(std.look);
      return { pos: std.look.clone().addScaledVector(d, .86 + .14 * e), look: std.look.clone() };
    },
    slow(c) { const s = CFG.slow[c.k]; return s && !c.skip && c.t >= s[0] && c.t < s[1] ? s[2] : 1; },
    /* 승패가 난 뒤 결과 창이 열릴 때까지 마지막 장면의 카메라를 그대로 둠(넓은 화면으로 튀지 않게) */
    hold(b, ov) { const c = b.cine; if (c && c.k === 'final' && ov) { last = ov; lastB = b; } return ov || (b.result && lastB === b ? last : null); },
    tick(b) {
      const el = document.getElementById('b3d'), c = b.cine, M = b.M;
      if (b !== b0) { b0 = b; clear(); el.classList.remove('cutLose'); requestAnimationFrame(() => requestAnimationFrame(gateOpen)); }
      if (c && (c.k === 'kill' || c.k === 'final') && !c.fired.cutClean) { c.fired.cutClean = 1; b.FX = []; b.hc = null; }   // 계산이 멈춘 동안 탄 줄기와 약점 확대창이 허공에 굳어 있던 것 치움
      el.classList.toggle('cutting', !!(c && !(c.k === 'round' && c.t > CFG.text.round) || b.result));
      if (c && c.k === 'round') {
        if (c.t < CFG.text.round) { const last = left(M.my) === 1 && left(M.en) === 1; show('r' + M.round, 'ROUND ' + M.round, WHITE, (last ? '마지막 대결 · ' : '') + `${M.my[M.ia].name}  VS  ${M.en[M.ib].name}`, 'cutUp'); }
        else show('go' + M.round, '전투 개시', GOLD, '', 'cutUp');
      } else if (c && c.k === 'kill' && c.t >= CFG.text.kill) {
        const mine = c.w === 'A', me = left(M.my), en = left(M.en);
        show('k' + M.round + c.w, c.both ? '동시 파괴' : mine ? '기체 상실' : '격파', mine ? RED : GOLD, `${mine ? M.my[M.ia].name : M.en[M.ib].name} 파괴 · 남은 기체 ${me} 대 ${en}`, 'cutLow');
      } else if (c && c.k === 'final' && c.t >= (c.won ? CFG.text.final : CFG.text.lose)) endText(b, c.won);
      else if (b.result && b.result.panel && !document.querySelector('#b3end.open')) endText(b, b.result.won);
      else if (now) clear();
    }
  };
})();
