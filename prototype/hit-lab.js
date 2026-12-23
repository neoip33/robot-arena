/* 피탄 효과 비교 화면의 진행 (hit-lab.html). 제목 예고편(title-reel.js) 자리에 들어가 같은 손잡이(REEL3)로 실제 전장과 기체를 연다.
   단추를 누르면 같은 자리에 같은 탄이 맞고, 효과만 바뀐다. 시안 그리기는 hit-fx.js, '지금 게임'은 게임 코드 그대로 */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const STYLES = [
    { k: 'base', n: '가. 원래 효과', d: '처음 2탄에 있던 효과예요. 지금 2탄은 고폭·전기·부위 파손만 이 효과를 써요.' },
    { k: 'metal', n: '나. 묵직한 금속', d: '긴 쇳불꽃과 뜯겨 나가는 장갑 조각, 찌그러진 자국. 기체가 크게 밀려요. 지금 2탄의 관통·튕김·연사·부식이 이 효과예요.' },
    { k: 'toon', n: '다. 화려한 만화', d: '굵은 선의 번쩍임과 충격 고리. 어디를 맞았는지 멀리서도 바로 보여요.' },
    { k: 'real', n: '라. 고증', d: '작은 구멍 하나, 뒤로 빠지는 파편, 구멍에서 새는 불꽃과 연기 줄기.' }];
  const CASES = [
    { k: 'pen', n: '관통', s: '대구경 한 발', len: 3.4 }, { k: 'ric', n: '튕김', s: '대구경 한 발', len: 2.2 },
    { k: 'mgpen', n: '연사 관통', s: '소구경 14발', len: 3 }, { k: 'mgric', n: '연사 튕김', s: '소구경 14발', len: 2.6 },
    { k: 'he', n: '고폭', s: '대구경 폭발', len: 3.4 }, { k: 'acid', n: '부식', s: '화학', len: 3.8 },
    { k: 'emp', n: '전기', s: '화학', len: 3 }, { k: 'brk', n: '부위 파손', s: '무기가 떨어짐', len: 3.8 }];
  const RATE = [[1, '보통'], [.35, '느리게'], [.12, '아주 느리게']];
  let kit = null, K3 = null, on = null, L = { st: 0, ca: 0, rate: 0, loop: true, far: false, tour: false, hold: false, t: 9, fired: 0, yaw: -.62, pit: .1, dist: 8.6, px: 145 };

  /* 연출 엔진이 쓰는 손잡이를 같이 받아 둠 */
  const ini = AMMO3.init, btk = BLAST3.tick; AMMO3.init = k => { K3 = k; ini(k); };   // HITFX의 준비와 매 화면 진행은 게임이 부름

  const CSS = `#gTitle,#garage,#gload,#gHelp,#cutGate{display:none!important}body{overflow:hidden!important;background:#0a1422}
#b3d.reel{z-index:45;opacity:1}#b3d.reel>:not(#b3stage),#b3d.reel #b3stage>:not(#b3cv){display:none!important}#b3cv{touch-action:none;cursor:grab}
#lab{position:fixed;inset:0;z-index:60;pointer-events:none;color:#e6f0f8;font:14px/1.45 'IBM Plex Sans KR','Malgun Gothic',sans-serif}#lab button{font:inherit;color:inherit;cursor:pointer;pointer-events:auto}
#lab button:focus-visible{outline:2px solid #5fe0d0;outline-offset:2px}
.lb-t{position:absolute;left:16px;right:16px;top:12px}.lb-st{display:grid;grid-template-columns:repeat(4,minmax(0,168px));gap:6px}
.lb-st button,.lb-ca button,.lb-op button{border:1px solid #2c4a63;border-radius:4px;background:rgba(10,20,34,.84)}
.lb-st button{min-height:44px;padding:0 12px;text-align:left;font-weight:600;font-size:15px;white-space:nowrap}
#lab .on{border-color:#f2b134;color:#f2b134;background:rgba(30,26,18,.9)}
.lb-d{margin:8px 0 0;max-width:660px;color:#c8d6e2;text-shadow:0 1px 4px #05080f,0 0 10px #05080f}
.lb-b{position:absolute;left:16px;right:16px;bottom:14px;display:flex;flex-direction:column;gap:8px}
.lb-ca{display:grid;grid-template-columns:repeat(8,minmax(0,104px));gap:6px}.lb-ca button{min-height:52px;padding:4px 10px;text-align:left}.lb-ca b{display:block;font-weight:600}.lb-ca small{display:block;color:#9fb4c6;font-size:12px;white-space:nowrap}
.lb-op{display:flex;gap:6px;flex-wrap:wrap;}.lb-op button{min-height:44px;padding:0 12px;white-space:nowrap}
#lbM{position:absolute;right:16px;top:12px;width:330px;max-width:calc(100% - 32px);padding:12px 14px;border:1px solid #2c4a63;border-radius:4px;background:rgba(10,20,34,.94);pointer-events:auto;display:none}#lbM.on{display:block;color:#e6f0f8;border-color:#2c4a63;background:rgba(10,20,34,.94)}
#lbM table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}#lbM td,#lbM th{padding:4px 0;text-align:right;font-weight:400;border-top:1px solid #22384f}#lbM td:first-child,#lbM th:first-child{text-align:left}#lbM th{color:#8ea6ba;border:0}#lbM p{margin:8px 0 0;color:#a9bccc;font-size:13px}
#lbW{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:#0a1422;color:#8ea6ba;font:15px/1.6 'IBM Plex Sans KR','Malgun Gothic',sans-serif}
@media(max-height:480px){.lb-t{left:10px;right:10px;top:8px}.lb-b{left:10px;right:10px;bottom:8px;gap:6px}.lb-st button{min-height:36px;padding:0 8px;font-size:13px}.lb-ca button{min-height:38px;padding:0 6px;text-align:center;font-size:13px}.lb-ca small{display:none}.lb-op button{min-height:34px;padding:0 9px;font-size:13px}.lb-d{margin-top:5px;font-size:13px}}
@media(max-width:640px){.lb-st{grid-template-columns:repeat(2,minmax(0,1fr))}.lb-ca{grid-template-columns:repeat(4,minmax(0,1fr))}.lb-ca small{display:none}.lb-ca button{padding:0 4px;text-align:center;min-height:44px}}
#lab.bare .lb-t,#lab.bare .lb-b{display:none}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const wait = Object.assign(document.createElement('div'), { id: 'lbW', textContent: '서울 전장과 기체를 준비하는 중이에요. 처음에는 10초쯤 걸려요.' }); document.body.appendChild(wait);

  function ui() {
    const d = document.createElement('div'); d.id = 'lab';
    d.innerHTML = `<div class="lb-t"><div class="lb-st" role="group" aria-label="시안">${STYLES.map((s, i) => `<button data-st="${i}">${s.n}</button>`).join('')}</div><p class="lb-d" id="lbD"></p></div>
<div class="lb-b"><div class="lb-ca" role="group" aria-label="맞는 경우">${CASES.map((c, i) => `<button data-ca="${i}"><b>${c.n}</b><small>${c.s}</small></button>`).join('')}</div>
<div class="lb-op"><button id="lbTour">네 시안 이어 보기</button><button id="lbRate"></button><button id="lbLoop">반복</button><button id="lbFar"></button><button id="lbSnd"></button><button id="lbPerf">내 컴퓨터에서 재기</button></div></div><div id="lbM" role="status"></div>`;
    document.body.appendChild(d);
    d.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { L.tour = false; pick(+b.dataset.st, L.ca); });
    d.querySelectorAll('[data-ca]').forEach(b => b.onclick = () => pick(L.st, +b.dataset.ca));
    $('lbTour').onclick = () => { L.tour = !L.tour; if (L.tour) pick(0, L.ca); else draw(); };
    $('lbRate').onclick = () => { L.rate = (L.rate + 1) % RATE.length; fire(); draw(); };
    $('lbLoop').onclick = () => { L.loop = !L.loop; if (L.loop) fire(); draw(); };
    $('lbFar').onclick = () => { L.far = !L.far; place(); fire(); draw(); };
    $('lbSnd').onclick = () => { SND.init(); SND.setOn(!SND.on); draw(); };
    $('lbPerf').onclick = () => PERF.go();
    addEventListener('pointerdown', () => { try { SND.init(); } catch (e) {} }, { once: true });
    // 빈 곳을 끌면 돌려 보기, 휠이나 두 손가락으로 당기기
    const cv = $('b3cv'), P = new Map(); let pin = 0;
    cv.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); pin = 0; });
    cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; if (P.size === 1) { L.yaw = cl(L.yaw - (e.clientX - p[0]) * .006, -1.5, 1.5); L.pit = cl(L.pit + (e.clientY - p[1]) * .004, -.04, .8); } P.set(e.pointerId, [e.clientX, e.clientY]);
      if (P.size === 2) { const [a, b] = [...P.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) L.dist = cl(L.dist * pin / q, 4.5, 16); pin = q; } });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => { P.delete(e.pointerId); pin = 0; });
    cv.addEventListener('wheel', e => { e.preventDefault(); L.dist = cl(L.dist * (1 + Math.sign(e.deltaY) * .08), 4.5, 16); }, { passive: false }); draw();
  }
  function draw() {
    if (!$('lab')) return; document.querySelectorAll('#lab [data-st]').forEach((b, i) => { b.classList.toggle('on', i === L.st); b.setAttribute('aria-pressed', i === L.st); }); document.querySelectorAll('#lab [data-ca]').forEach((b, i) => { b.classList.toggle('on', i === L.ca); b.setAttribute('aria-pressed', i === L.ca); });
    $('lbD').textContent = STYLES[L.st].d; $('lbRate').textContent = '빠르기: ' + RATE[L.rate][1]; $('lbLoop').classList.toggle('on', L.loop); $('lbTour').classList.toggle('on', L.tour); $('lbFar').textContent = L.far ? '전투 거리에서 보는 중' : '가까이서 보는 중'; $('lbSnd').textContent = SND.on ? '소리 켬' : '소리 끔';
  }
  addEventListener('keydown', e => {   // 뒤에 깔린 게임 제목 화면이 단추를 가로채지 않게 먼저 받음
    if (!on) { if (/^(Enter|[1-9])$/.test(e.key)) e.stopImmediatePropagation(); return; } if (e.key === 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return; const n = +e.key, s = 'qwer'.indexOf(e.key.toLowerCase());
    e.stopImmediatePropagation(); if (n >= 1 && n <= 8) pick(L.st, n - 1); else if (s >= 0) { L.tour = false; pick(s, L.ca); } else if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); fire(); } else if (e.key === 'h') $('lab').classList.toggle('bare');
  }, true);

  /* ── 자리와 발사 ── */
  const B = () => kit.B(), ROAD = 103;
  function place() {
    const S = B().S, d = L.far ? [[L.px - 30, ROAD + 3], [L.px + 12, ROAD]] : [[L.px - 30, ROAD + 5], [L.px, ROAD]], a = Math.atan2(d[0][1] - d[1][1], d[0][0] - d[1][0]);
    Object.assign(S.A, { x: d[0][0], y: d[0][1], hL: a + Math.PI, hT: a + Math.PI, vx: 0, vy: 0, moving: false }); Object.assign(S.B, { x: d[1][0], y: d[1][1], hL: a, hT: a, vx: 0, vy: 0, moving: false }); B().pv3 = null; CAM2.reset();
  }
  function pick(st, ca) { L.st = st; L.ca = ca; HITFX.style = STYLES[st].k; fire(); draw(); }
  function clean() {   // 앞 발의 자국과 부서진 부위를 모두 되돌림
    const b = B(), S = b.S; HITFX.clear(); btk(4); for (const w of ['A', 'B']) { const s = S[w], R = b.R[w]; for (const k in s.hp) s.hp[k] = s.max[k]; s.dead = false; R.kb.set(0, 0, 0); R.reel = R.flash = 0; if (R.afx) { Object.assign(R.afx, { spots: [], heat: 0, heatT: 0, sh: 0, frz: 0 }); R.afx.U.afE.value.x = 0; } } S.over = false; b.evIdx = S.events.length; b.FX = []; b.stop = 0; b.shake = 0;
     }
  function fire() { if (!on) return; clean(); L.t = 0; L.fired = 0; L.hit = 0; HITFX.style = STYLES[L.st].k; }
  function shot(o) {
    const S = B().S, a = S.A; S.events.push({ t: S.time, arrive: S.time + .12, type: 'shot', who: 'A', gun: o.kind === '소구경' ? 'weapon2' : 'weapon', part: 'body', dmg: 40, from: a.x, fromY: a.y, to: S.B.x, ...o });
    if (o.fx) S.events.push({ t: S.time, type: 'ammoFx', who: 'B', part: o.part || 'body', ammo: o.fx[0], fx: o.fx[1], dur: o.fx[2] || 0, val: 1, r: o.blast && o.blast.r });
  }
  function script(t) {
    const S = B().S, c = CASES[L.ca].k, one = q => t >= q && !L.fired ? (L.fired = 1) : 0;
    if (c === 'pen' && one(.35)) shot({ kind: '대구경', res: 'pen', dmg: 70, fx: ['ap', 'pierce'] });
    if (c === 'ric' && one(.35)) shot({ kind: '대구경', res: 'bounce', dmg: 6, fx: ['ap', 'bounce'] });
    if (c === 'he' && one(.35)) shot({ kind: '대구경', res: 'pen', dmg: 50, ammo: 'he', fx: ['he', 'blast'], blast: { x: S.B.x, y: S.B.y, r: 6.5, covers: [], hit: true } });
    if (c === 'acid' && one(.35)) shot({ kind: '화학', ammo: 'acid', res: 'chem', dmg: 12, fx: ['acid', 'melt', 3] });
    if (c === 'emp' && one(.35)) shot({ kind: '화학', ammo: 'emp', res: 'chem', dmg: 12, fx: ['emp', 'shock', 2] });
    if (c === 'mgpen' || c === 'mgric') { const n = Math.min(14, Math.floor((t - .3) / .09) + 1); while (L.fired < n) { L.fired++; const p = c === 'mgpen'; shot({ kind: '소구경', res: p ? 'pen' : 'bounce', dmg: p ? 5 : 1, part: L.fired % 5 === 3 ? 'legs' : 'body', fx: L.fired % 6 === 1 ? ['ap', p ? 'pierce' : 'bounce'] : null }); } }
    if (c === 'brk') { if (one(.35)) shot({ kind: '대구경', res: 'pen', dmg: 80, part: 'weapon', fx: ['ap', 'pierce'] }); if (t >= .5 && L.fired === 1) { L.fired = 2; S.B.hp.weapon = 0; if (L.st === 0) S.events.push({ t: S.time, type: 'broken', who: 'B', part: 'weapon' }); } }
  }

  /* ── 엔진이 부르는 손잡이(title-reel.js와 같은 이름) ── */
  function hush() { const S = window.SND; for (const n of ['music', 'musicNext', 'loop']) if (typeof S[n] === 'function') S[n] = () => {}; }
  async function ready(o) {
    if (on) return; const d = $('b3d'); d.classList.add('reel'); hush();
    try { await kit.open({ map: o.map, variant: '판1', slice: true, reel: true, dead: () => false, make: () => { const m = o.make(); return { my: [m.my[0]], en: [m.en[0]] }; }, prep() {} }); } catch (e) { console.error(e); wait.textContent = '전장을 열지 못했어요. 새로 고침해 주세요.'; return; }
    const b = B(); b.Q = []; b.cine = null; for (const w of ['A', 'B']) { const R = b.R[w]; R.mirror.visible = R.shadow.visible = true; if (R.teamRing) R.teamRing.visible = false; HITFX.warm(R); }
    on = { n: 0 }; place(); ui(); const q = new URLSearchParams(location.search); pick(Math.max(0, STYLES.findIndex(s => s.k === q.get('style'))), Math.max(0, CASES.findIndex(c => c.k === q.get('case')))); wait.remove(); window.__labReady = true;
  }
  function frame(b, dt) {
    if (!on) return 0; const C = CASES[L.ca], r = RATE[L.rate][0]; b.slow = r; b.hc = null; b.FL = []; b.toast = null; b.whiteT = 0;
    if (!L.hold) { if (!(b.stop > 0)) { b.S.time += dt * r; } L.t += dt * r; script(L.t); if (L.t > C.len) { if (PERF.next()) {} else if (L.tour) pick((L.st + 1) % STYLES.length, L.ca); else if (L.loop) fire(); } }
    return 0;
  }
  const V = (x, y, z) => kit.V(x, y, z); let c0 = null;
  function cam(b, ov, dt) {
    const c = b.cam; for (const w of ['A', 'B']) for (const m of (b.R[w].xrs || (b.R[w].xrs = (() => { const s = new Set(); b.R[w].mirror.traverse(q => q.userData.xray && s.add(q.material)); return s; })()))) m.visible = false;
    b.hc = null; if (!on || L.far) return null; const [x, z] = kit.w3(b.S.B.x, b.S.B.y), y = L.yaw, p = L.pit, D = L.dist * Math.max(1, 1.25 / Math.max(.4, c.aspect)), fv = 34; if (c.fov !== fv) { c.fov = fv; c.updateProjectionMatrix(); }
    return { pos: V(x - .5 + Math.sin(y) * Math.cos(p) * D, 1.75 + Math.sin(p) * D, z + Math.cos(y) * Math.cos(p) * D), look: V(x - .5, 1.65, z), free: 1 };
  }

  /* ── 이 컴퓨터에서 재기: 시안마다 관통·고폭·연사 관통·파손을 보통 빠르기로 돌리며 한 장 그리는 데 걸린 시간을 잼 ──
     크롬 PC에서는 그래픽카드가 실제로 일한 시간, 안 되는 기기에서는 화면 사이 간격 */
  const PERF = { q: null, live: [], ext: null,
    go() { if (this.q) return; const g = B().ren.getContext(); this.ext = g.getExtension('EXT_disjoint_timer_query_webgl2'); this.sv = { ...L }; this.q = []; for (let s = 0; s < 4; s++) for (const c of [0, 4, 2, 7]) this.q.push([s, c]); this.r = STYLES.map(() => []); this.i = -1; L.rate = 0; L.tour = false; this.next(); },
    next() { if (!this.q) return false; if (++this.i >= this.q.length) { this.end(); return true; } const [s, c] = this.q[this.i]; pick(s, c); const m = $('lbM'); m.classList.add('on'); m.innerHTML = `<b>재는 중 ${this.i + 1} / ${this.q.length}</b><p>${STYLES[s].n} · ${CASES[c].n}. 40초쯤 걸려요.</p>`; return true; },
    begin(b) { if (!this.q) return; const g = b.ren.getContext(), now = performance.now(); if (this.last && !this.ext) this.r[L.st].push(now - this.last); this.last = now; if (!this.ext) return;
      this.live = this.live.filter(o => { if (!g.getQueryParameter(o.q, g.QUERY_RESULT_AVAILABLE)) return true; if (!g.getParameter(this.ext.GPU_DISJOINT_EXT) && this.r[o.s]) this.r[o.s].push(g.getQueryParameter(o.q, g.QUERY_RESULT) / 1e6); g.deleteQuery(o.q); return false; });
      const q = g.createQuery(); g.beginQuery(this.ext.TIME_ELAPSED_EXT, q); this.cur = { q, s: L.st }; },
    done(b) { if (!this.cur) return; b.ren.getContext().endQuery(this.ext.TIME_ELAPSED_EXT); this.live.push(this.cur); this.cur = null; },
    end() { const R = this.r.map(a => { a.sort((x, y) => x - y); return a.length ? { m: a[a.length >> 1], p: a[Math.floor(a.length * .97)] } : { m: 0, p: 0 }; }), f = v => v.toFixed(1); this.q = null; this.last = 0; Object.assign(L, { rate: this.sv.rate, tour: this.sv.tour }); window.__perf = R;
      $('lbM').innerHTML = `<b>한 장 그리는 시간(천분의 1초)</b><table><tr><th>시안</th><th>보통 때</th><th>가장 바쁠 때</th></tr>${STYLES.map((s, i) => `<tr><td>${s.n}</td><td>${f(R[i].m)}</td><td>${f(R[i].p)}</td></tr>`).join('')}</table><p>16.7보다 작으면 1초에 60장이 나와요.${this.ext ? '' : ' 이 기기는 그래픽카드 시간을 알려 주지 않아 화면 간격으로 쟀어요.'}</p><p><button id="lbX" style="min-height:40px;padding:0 14px;border:1px solid #2c4a63;border-radius:4px;background:none">닫기</button></p>`;
      $('lbX').onclick = () => $('lbM').classList.remove('on'); pick(this.sv.st, this.sv.ca); } };

  window.REEL3 = { bind(k) { kit = k; }, ready, stop() {}, jump() {}, frame, cam, get on() { return !!on; }, wait(b) { if (on) PERF.begin(b); return false; }, drawn(b) { if (on) PERF.done(b); }, state: () => on && { scene: CASES[L.ca].k, t: L.t, T: 9 } };
  window.LAB = { L, STYLES, CASES, RATE, pick, fire, place, clean, draw, get kit() { return K3; } };
})();
