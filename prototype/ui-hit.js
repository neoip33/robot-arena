/* 버튼 손맛: 누르면 탄에 맞는 느낌 (윤호 2026-12-22 22:54 "대포나 총알에 피탄되는 느낌으로"). 체험판 2탄(?slice=2)에서만 켜짐
   버튼마다 따로 달지 않고 여기 한 곳에서 화면 전체의 누름을 받는다. 새 버튼은 저절로 적용됨
   보통 버튼 = 소구경 한 발(스파크, 탄흔, 금속음) · 큰 결정(BIG) = 대구경 직격(섬광, 충격파, 포성, 흔들림) · 못 누르는 버튼 = 도탄 · 커서 올림 = 조준 */
(function () {
  'use strict';
  if (!window.S2) return;
  const CFG = { vol: .5, big: .55, hover: .16, push: 2.2, shake: 4 };          // 소리 크기(전투보다 작게), 밀림·흔들림(px)
  const HOT = 'button,.g-pc,select,label.btn,[role=button]', BIG = '.bigGo,#gGo,#lastGo,#loot .no,#b3pit .best,#gStart,#gAsm,.go,[data-b],[data-a=retry],[data-a=sortie],[data-a=next]';
  const LOAD = { ap: ['reload.대구경', 1.15], he: ['reload.대구경', .85], emp: ['rot.spinUp', 1.5], acid: ['hit.chem', .9], fire: ['asm.hiss', .8] };   // 탄종마다 다른 장전음
  const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas'); cv.id = 'uiHit'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000;display:none'; document.documentElement.appendChild(cv);
  const g = cv.getContext('2d'); let P = [], on = false, last = 0, W = 0, H = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ── 소리: 전투 소리를 작게. 원래 나던 버튼 소리는 겹치지 않게 잠깐 막음 ──
  let mute = 0, raw = null;
  function hook() { if (raw || !window.SND || !SND.play) return; raw = SND.play; SND.play = function (k, o) { if (performance.now() < mute && /^ui\.(click|confirm|open|back)$/.test(k)) return null; return raw.call(SND, k, o); }; }
  const old = () => window.SND && SND.oldSfx;   // 주소 &sfx=old: 예전 단추 소리
  function snd(k, vol, rate, delay) { try { hook(); raw && raw.call(SND, k, { vol, rate: rate * rnd(.94, 1.06), delay }); } catch (e) {} }

  // ── 그리기: 조각이 있을 때만 돎 ──
  function wake() { if (on) return; on = true; last = performance.now(); const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); cv.style.display = 'block'; requestAnimationFrame(draw); }
  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    P = P.filter(p => (p.t += dt) < p.dur);
    for (const p of P) { if (p.t < 0) continue; const k = p.t / p.dur, a = 1 - k; g.globalAlpha = a;
      if (p.k === 'spark') { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.5 * dt; const x = p.x - p.vx * .022, y = p.y - p.vy * .022, l = Math.hypot(p.vx, p.vy) || 1, w = p.w * a * .5 + .3, nx = -p.vy / l * w, ny = p.vx / l * w;   // 머리는 둥글고 꼬리는 뾰족한 줄기
        g.fillStyle = p.c; g.beginPath(); g.moveTo(x, y); g.lineTo(p.x + nx, p.y + ny); g.arc(p.x, p.y, w, 0, 6.3); g.lineTo(p.x - nx, p.y - ny); g.fill(); g.globalAlpha = a * .22; g.beginPath(); g.arc(p.x, p.y, w * 3.2, 0, 6.3); g.fill(); }
      else if (p.k === 'flash') { const r = p.r * (.6 + k * .6), G = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); G.addColorStop(0, 'rgba(255,250,232,1)'); G.addColorStop(.3, 'rgba(255,196,96,.7)'); G.addColorStop(1, 'rgba(242,120,40,0)'); g.fillStyle = G; g.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
      else if (p.k === 'ring') { const e = 1 - Math.pow(1 - k, 3); g.strokeStyle = p.c; g.lineWidth = 7 * a + .5; g.beginPath(); g.arc(p.x, p.y, 12 + p.r * e, 0, 6.3); g.stroke(); }
      else if (p.k === 'scar') { g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(8,10,14,.85)'; g.beginPath(); g.arc(p.x, p.y, 3.2, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(255,170,70,.9)'; g.lineWidth = 1.4; g.beginPath(); g.arc(p.x, p.y, 4.6, 0, 6.3); g.stroke(); g.globalCompositeOperation = 'lighter'; }
      else if (p.k === 'aim') { const m = Math.min(1, p.t / .08), o = 9 * (1 - m) + 2, L = 9, b = p.b; g.globalAlpha = Math.min(1, a * 1.6); g.strokeStyle = '#7fe8ff'; g.lineWidth = 2; g.beginPath();
        for (const [x, y, sx, sy] of [[b.left - o, b.top - o, 1, 1], [b.right + o, b.top - o, -1, 1], [b.left - o, b.bottom + o, 1, -1], [b.right + o, b.bottom + o, -1, -1]]) { g.moveTo(x + sx * L, y); g.lineTo(x, y); g.lineTo(x, y + sy * L); } g.stroke(); } }
    g.globalAlpha = 1; if (P.length) requestAnimationFrame(draw); else { on = false; cv.style.display = 'none'; } }
  const add = (k, dur, o) => { P.push({ k, t: 0, dur, ...o }); if (P.length > 160) P.splice(0, P.length - 160); };
  const sparks = (x, y, n, sp, dir, spread) => { for (let i = 0; i < n; i++) { const a = dir + rnd(-spread, spread), v = rnd(.35, 1) * sp; add('spark', rnd(.14, .34), { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: rnd(1.2, 2.6), c: Math.random() < .35 ? '#fff4d6' : '#ffae42' }); } };

  // ── 맞는 반응 ──
  const move = (el, f, ms) => { try { el.animate(f, { duration: ms, easing: 'cubic-bezier(.2,.9,.3,1)' }); } catch (e) {} };
  function shot(el, x, y) { const b = el.getBoundingClientRect(), dx = Math.sign(b.left + b.width / 2 - x) || 1, big = b.width > 220 ? .985 : .96;
    sparks(x, y, 11, 430, -Math.PI / 2, 1.5); add('flash', .1, { x, y, r: 26 }); add('scar', .3, { x, y }); wake();
    move(el, [{ scale: big, translate: `${dx * CFG.push}px 1.5px`, filter: 'brightness(1.5)' }, { scale: 1.02, translate: '0 0', filter: 'brightness(1.12)', offset: .55 }, window.S3 ? { offset: 1 } : { scale: 1, translate: '0 0', filter: 'none' }], 170);
    old() ? snd('hit.block', CFG.vol * .8, 1.5) : snd('ui.tap', CFG.vol, 1); snd('shot.소구경', CFG.vol * .35, old() ? 1.25 : .9); }   // 쇠를 높게 올려 틀면 동전 소리처럼 들려서 낮은 철컥으로(2026-12-25)
  function boom(el, x, y) {
    sparks(x, y, 34, 900, -Math.PI / 2, 2.4); add('ring', .42, { x, y, r: 210, c: '#ffd38a' }); add('ring', .3, { x, y, r: 120, c: '#ffffff' }); if (!CALM) add('flash', .2, { x, y, r: 150 }); wake();
    move(el, [{ scale: .93, translate: '0 3px', filter: 'brightness(2)' }, { scale: .93, translate: '0 3px', filter: 'brightness(1.8)', offset: .2 }, { scale: 1.05, translate: '0 -1px', filter: 'brightness(1.2)', offset: .6 }, window.S3 ? { offset: 1 } : { scale: 1, translate: '0 0', filter: 'none' }], 260);   // 앞 0.05초는 맞은 채 멈춤
    if (!CALM) { const s = CFG.shake; for (const q of document.querySelectorAll('#garage,#gTitle.on,#b3end.open')) move(q, [{ translate: '0 0' }, { translate: `${s}px ${-s * .6}px` }, { translate: `${-s * .7}px ${s * .5}px` }, { translate: `${s * .3}px 0` }, { translate: '0 0' }], 190); }
    snd('shot.대구경', CFG.big, 1.05); snd('hit.block', CFG.big * .7, .8, .03); }
  let tip = null;
  function ric(el, x, y) { const b = el.getBoundingClientRect(), d = x < b.left + b.width / 2 ? -1 : 1;
    sparks(x, y, 9, 620, d > 0 ? -.5 : Math.PI + .5, .28); wake(); move(el, [{ translate: '0 0' }, { translate: '-4px 0' }, { translate: '4px 0' }, { translate: '-2px 0' }, { translate: '0 0' }], 190); snd('hit.bounce', CFG.vol * .7, 1.1);
    if (tip) tip.remove(); const t = tip = document.createElement('div'); t.textContent = el.dataset.why || el.title || '지금은 누를 수 없습니다'; t.style.cssText = `position:fixed;left:${Math.max(8, Math.min(innerWidth - 268, b.left))}px;top:${Math.max(8, b.top - 34)}px;max-width:260px;padding:5px 10px;border:1px solid #ff6a5a;border-radius:4px;background:rgba(12,19,29,.96);color:#ffd9d2;font:600 13px "IBM Plex Sans KR",sans-serif;pointer-events:none;z-index:2147483001`; document.documentElement.appendChild(t); setTimeout(() => t.remove(), 1300); }
  function load(el, x, y) { const k = LOAD[el.dataset.ammo] || LOAD.ap; sparks(x, y, 8, 360, -Math.PI / 2, 1.2); add('flash', .12, { x, y, r: 40 }); wake(); move(el, [{ scale: .94, filter: 'brightness(1.9)' }, { scale: 1, filter: 'none' }], 150); snd(k[0], CFG.vol, k[1]); }

  function hit(el, x, y) { mute = performance.now() + 450; hook();
    if (el.disabled || el.classList.contains('off') && el.closest('#aim3')) ric(el, x, y); else if (el.dataset.ammo && el.closest('#aim3')) load(el, x, y); else if (el.matches(BIG)) boom(el, x, y); else shot(el, x, y); }
  let downT = -9e9, downEl = null;
  addEventListener('pointerdown', e => { if (e.button) return; const t = document.elementFromPoint(e.clientX, e.clientY), el = t && t.closest && t.closest(HOT); if (!el) return; if (window.SND && SND.init) SND.init(); downT = performance.now(); downEl = el; if (e.pointerType === 'touch' && el.matches('.g-pc')) return; hit(el, e.clientX, e.clientY); }, true);
  // 3탄: 뗄 때도 딸깍(큰 단추는 묵직하게). 누르는 동안의 모양은 ui-press.css
  if (window.S3) addEventListener('pointerup', e => { const el = downEl; if (!el || !el.isConnected || el.disabled || e.button || performance.now() - downT < 60) return; const b = el.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) return; if (el.matches(BIG)) snd('asm.clamp', CFG.vol * .7, .85); else if (old()) snd('asm.lever', CFG.vol * .45, 1.5); else snd('ui.release', CFG.vol * .5, 1); }, true);
  // 단축키(ENTER, 1~5)로 눌린 것: 누른 자리가 없으니 버튼 가운데에 맞음
  addEventListener('click', e => { const el = e.target.closest && e.target.closest(HOT); if (!el || !e.isTrusted && !el.offsetWidth || performance.now() - downT < 700 && (downEl === el || e.isTrusted)) return; const b = el.getBoundingClientRect(); if (b.width) hit(el, b.left + b.width / 2, b.top + b.height / 2); }, true);
  addEventListener('keydown', e => { if (!/^[1-5]$/.test(e.key) || e.repeat || !window.AIM3 || !AIM3.state().slow) return; const el0 = document.querySelectorAll('#aim3 [data-ammo]'); const el = [...el0].find(b => (b.querySelector('em') || {}).textContent === e.key); if (el) { const b = el.getBoundingClientRect(); hit(el, b.left + b.width / 2, b.top + b.height / 2); } }, true);

  // ── 커서 올림 = 조준, 부품 카드는 커서 쪽으로 기울기 ──
  let over = null, overT = 0;
  addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest && e.target.closest(HOT); if (el === over) return; over = el; if (!el || el.closest('#aim3')) return; const now = performance.now(), b = el.getBoundingClientRect();
    P = P.filter(p => p.k !== 'aim'); add('aim', .32, { b }); wake(); if (!el.disabled && now - overT > 60) { overT = now; old() ? snd('asm.ratchet', CFG.hover, 1.7) : snd('ui.hover', CFG.hover * 1.4, 1); } }, true);
  const lay = c => { c.style.transform = ''; };
  addEventListener('pointermove', e => { if (CALM || e.pointerType !== 'mouse' || e.buttons) return; const c = e.target.closest && e.target.closest('.g-pc'); for (const q of document.querySelectorAll('.g-pc[style*="rotate"]')) if (q !== c) lay(q); if (!c) return; const b = c.getBoundingClientRect(), u = (e.clientX - b.left) / b.width - .5, v = (e.clientY - b.top) / b.height - .5; c.style.transform = `perspective(700px) rotateX(${(-v * 6).toFixed(1)}deg) rotateY(${(u * 7).toFixed(1)}deg) translateY(-2px)`; }, { passive: true });
  const st = document.createElement('style'); st.textContent = '.g-pc{transition:transform .09s ease-out}#gGhost{transition:transform .07s ease-out}'; document.head.appendChild(st);
  window.UIHIT = { CFG, state: () => ({ on, n: P.length, kinds: [...new Set(P.map(p => p.k))] }) };
})();
