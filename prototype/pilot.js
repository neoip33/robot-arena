/* 직접 조종 (2026-12-25 윤호 "피씨판 기준 이동키는 wsad", "자동이랑 수동 버튼 넣어주고")
   자동 = 지금처럼 알아서 싸움, 수동 = 사람이 몰고 손을 떼면 그 자리에 서 있음. 사격은 자동 조준이 기본이고 mouse를 켜면 마우스로 겨눠 쏨.
   계산은 battle-sim.js drive(S, 'A', 입력) 하나만 부름(빠르기·대시·끼임은 자동과 같은 값). 시험장(lab.js)과 3탄(garage.js, lab-in-trial.js의 'drive')이 startPilot으로 켬. 키를 바꾸려면 KEYS만 고치면 됨.
   3탄 전투가 이미 쓰는 키라 피할 것: V(배속. 자동일 때는 Space도 배속), T(지원 사격), R(자폭), 숫자 1~6(탄 고르기), Enter·Esc. 정비 창의 1·2·3(내보낼 기체)은 여기서 받음 */
export const KEYS = {
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  dash: ['ShiftLeft', 'ShiftRight'], act: ['Space'], ring: ['KeyE'], aim: ['KeyQ'], mode: ['Tab'] };
const AIM_KEY = 'robotArena.pilotAim.v1';   // 조준 방식(1 = 마우스) 기억
const CSS = `
#pilot{position:absolute;inset:0;pointer-events:none;font:14px/1.4 'IBM Plex Sans KR',sans-serif;color:#e6f0f8;user-select:none;-webkit-user-select:none}#pilot[hidden]{display:none}
body.labOpen #pilot{right:340px}body.labOpen.land #pilot{right:min(340px,46vw)}
#pilot#pilot .md{position:absolute;left:18px;top:112px;display:flex;pointer-events:auto;border:1px solid #2f4b66;border-radius:6px;overflow:hidden;background:rgba(9,18,31,.92)}
#pilot#pilot .md button{min-width:72px;min-height:44px;border:0;border-radius:0;background:none;color:#9db4c2;font-size:16px;font-weight:600}
#pilot#pilot .md button[aria-pressed=true]{background:#5fe0d0;color:#06222c}#pilot#pilot.man .md button[aria-pressed=true]{background:#f2b134;color:#14100a}#pilot#pilot .md button:focus-visible{outline:2px solid #fff;outline-offset:-3px}
#pilot .pA{position:absolute;left:18px;top:164px;display:block;pointer-events:auto}#pilot#pilot .pA button{min-height:36px;padding:0 12px;border:1px solid #2f4b66;border-radius:6px;background:rgba(9,18,31,.92);color:#e6f0f8;font-size:13px;white-space:nowrap}#pilot#pilot .pA button[aria-pressed=true]{border-color:#f2b134;color:#f2b134}#pilot#pilot .pA button:focus-visible{outline:2px solid #fff;outline-offset:1px}
#pilot.t3 .md{top:74px!important;left:16px!important}#pilot.t3 .pA{top:126px;left:16px}
#pilot .ft{position:absolute;left:50%;bottom:58px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:5px;max-width:calc(100% - 620px);width:max-content}#pilot.t3 .ft{bottom:12px}
#pilot .wp{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}#pilot .wp span{position:relative;display:flex;gap:7px;align-items:center;padding:2px 8px 5px;border-radius:4px;background:rgba(9,18,31,.84);font-size:12px;line-height:17px;white-space:nowrap}
#pilot .wp em{font-style:normal;color:#5fe0d0;font-variant-numeric:tabular-nums}#pilot .wp i{position:absolute;left:0;right:0;bottom:0;height:3px;border-radius:0 0 4px 4px;background:#5fe0d0;transform-origin:0 0}#pilot .wp .ld em{color:#f2b134}#pilot .wp .ld i{background:#f2b134}#pilot .wp .no{color:#8296a9}#pilot .wp .no em{color:#ff8a7a}#pilot .wp .no i{display:none}
#pilot .gd{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 10px;padding:3px 10px;border-radius:4px;background:rgba(9,18,31,.66);font-size:12px;line-height:18px}#pilot .gd span{white-space:nowrap}#pilot .gd b{margin-right:4px;color:#f2b134;font-weight:600}#pilot .gd .off{opacity:.42}
#pilot:not(.man) .ft,#pilot:not(.man) .pA,#pilot:not(.man) .st,#pilot:not(.man) .tb,#pilot.touch .gd,#pilot.touch .pA,#b3d:has(#aim3.slow) #pilot .ft,body.land #b3d:has(#supGo.on,#lastGo.on) #pilot .ft{display:none}
#pilot .st{position:absolute;left:18px;bottom:86px;width:132px;height:132px;border:2px solid rgba(95,224,208,.55);border-radius:50%;background:rgba(9,18,31,.4);pointer-events:auto;touch-action:none}
#pilot .st i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px;border-radius:50%;background:rgba(95,224,208,.75)}
#pilot .tb{position:absolute;right:18px;bottom:92px;display:flex;gap:12px}#pilot#pilot .tb button{width:76px;height:76px;min-width:0;padding:4px;border-radius:50%;pointer-events:auto;touch-action:none;font-size:14px;font-weight:600;line-height:1.2;border:2px solid #f2b134;background:rgba(9,18,31,.7)}#pilot#pilot .tb .off{opacity:.42}
#pilot:not(.touch) .st,#pilot:not(.touch) .tb{display:none}
body.land #pilot .st{bottom:148px}body.land #pilot .tb{bottom:156px}/* 폰 가로: 아래 기체 정보판을 가리지 않게 */
#pilot .ar{position:absolute;left:0;top:0;padding:3px 9px;border:1px solid #ff5a4a;border-radius:4px;background:rgba(40,12,14,.86);color:#ffc2b8;font-size:13px;white-space:nowrap}#pilot .ar[hidden]{display:none}
#pilot .cr{position:absolute;left:0;top:0;width:0;height:0;color:#f2b134}#pilot .cr[hidden]{display:none}#pilot .cr svg{position:absolute;left:-32px;top:-32px;width:64px;height:64px;overflow:visible;transition:scale .12s ease-out}#pilot .cr.fire svg{scale:1.16;transition:none}#pilot .cr circle,#pilot .cr path{fill:none;stroke:currentColor;stroke-width:2}#pilot .cr .bg{stroke:rgba(6,14,24,.7);stroke-width:5}#pilot .cr .ld{opacity:.55}#pilot .cr .dot{fill:currentColor;stroke:#0a121d;stroke-width:1}
#pilot .cr.lock{color:#ff5a4a}#pilot .cr.far{color:#9db4c2}#pilot .cr .hit{stroke:#fff;stroke-width:3;opacity:0}#pilot .cr.got .hit{opacity:1}#pilot .cr small{position:absolute;top:34px;left:0;transform:translateX(-50%);padding:1px 6px;border-radius:3px;background:rgba(9,18,31,.8);color:#e6f0f8;font-size:12px;white-space:nowrap}
body.pilotAim #b3stage{cursor:none}
#b3pit button[data-n]::before{content:attr(data-n);display:inline-block;min-width:18px;margin-right:7px;border:1px solid #47637d;border-radius:4px;text-align:center;font-size:12px;line-height:17px}
`;
/** RA 게임, root 화면을 얹을 자리, busy() 키를 받지 않을 때(다시 보기·둘러보기), say(글, 초) 짧은 알림, onMode(수동?), trial 3탄 전투 화면(자리만 다름) */
export function startPilot({ RA, root, busy = () => false, say = () => {}, onMode = () => {}, trial = false }) {
  const SIM = RA.SIM, held = new Set(), P = { man: false, mouse: false }, cds = new WeakMap();
  try { P.mouse = localStorage.getItem(AIM_KEY) === '1'; } catch (e) {}
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const el = Object.assign(document.createElement('div'), { id: 'pilot' });
  el.innerHTML = `<div class="md" role="group" aria-label="조종 방식"><button type="button" data-m="0">자동</button><button type="button" data-m="1">수동</button></div><div class="pA"><button type="button"></button></div><div class="ft"><div class="wp"></div><div class="gd"></div></div>
    <div class="st"><i></i></div><div class="tb"><button type="button" data-t="act"></button><button type="button" data-t="dash">대시</button></div><div class="ar" hidden></div><div class="cr" hidden><svg viewBox="-32 -32 64 64"><g></g><circle class="dot" r="2.5"/><path class="hit" d="M-13-13l6 6M13-13l-6 6M-13 13l6-6M13 13l-6-6"/></svg><small></small></div>`;
  if (trial) el.classList.add('t3');
  root.appendChild(el);
  const $ = q => el.querySelector(q), stick = { x: 0, y: 0, id: null }, mouse = { x: 0, y: 0, in: false, down: false };
  let dash = false, act = false, sentS = null, sent = '', hintT = 0, guide = '', wasStuck = false, pinned = false;   // pinned = 사람이 Space로 직접 박음(누르고 있던 이동 키로는 안 풀고, 새로 눌러야 풂)
  const is = (k, code) => KEYS[k].includes(code), down = k => KEYS[k].some(c => held.has(c));
  const live = () => { const b = RA.B3, S = b && b.S; return S && !b.reel && !b.pit && !b.result && !S.over && !S.A.dead ? S : null; };
  function set(v) { P.man = !!v; release(); pinned = false; el.classList.toggle('man', P.man); for (const b of el.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', String((b.dataset.m === '1') === P.man)); onMode(P.man); }
  function setMouse(v) { P.mouse = !!v; mouse.down = false; try { localStorage.setItem(AIM_KEY, P.mouse ? '1' : '0'); } catch (e) {} aimLabel(); }
  function aimLabel() { const b = $('.pA button'); b.textContent = P.mouse ? '조준: 마우스 (Q)' : '조준: 자동 (Q)'; b.setAttribute('aria-pressed', String(P.mouse)); }
  function release() { held.clear(); dash = act = false; mouse.down = false; stick.x = stick.y = 0; stick.id = null; $('.st i').style.transform = ''; }

  // ── 키 ──
  const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || ''), slow = () => !!(window.AIM3 && AIM3.slow);
  addEventListener('keydown', e => {
    const pd = /^(?:Digit|Numpad)([1-3])$/.exec(e.code), pit = pd && !e.repeat && !typing(e) && !e.ctrlKey && !e.metaKey && !e.altKey && !busy() && document.querySelector(`#b3pit.open button[data-n="${pd[1]}"]`); if (pit) { e.preventDefault(); pit.click(); return; }   // 정비: 내보낼 기체 고르기
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e) || busy() || !live()) return;
    if (is('mode', e.code)) { e.preventDefault(); if (!e.repeat) set(!P.man); return; }
    const mv = ['up', 'down', 'left', 'right'].some(k => is(k, e.code));
    if (!P.man) { if (mv && !e.repeat && performance.now() - hintT > 6000) { hintT = performance.now(); say('Tab을 누르면 수동으로 바뀝니다. 직접 움직일 수 있습니다', 3); } return; }
    if (!mv && !is('dash', e.code) && !is('act', e.code) && !is('ring', e.code) && !is('aim', e.code)) return;
    if (is('act', e.code) && RA.B3.cine) return;   // 연출 중 Space는 건너뛰기
    e.preventDefault(); if (e.repeat) return;
    if (mv) { held.add(e.code); unpin(); } else if (is('dash', e.code)) dash = true; else if (is('act', e.code)) act = pinned = true; else if (is('aim', e.code)) setMouse(!P.mouse);
    else { const S = live(), b = trial ? document.querySelector('.ancRing') : document.getElementById('labRing'); if (S && S.A.anchor && S.A.anchor.ring && b && !b.hidden && b.style.display !== 'none') b.onpointerdown(e); }
  });
  addEventListener('keyup', e => { held.delete(e.code); if (P.man && is('act', e.code) && !typing(e) && !busy() && live()) e.preventDefault(); });   // 방금 누른 단추가 Space로 또 눌리지 않게
  addEventListener('blur', release);
  const pinPh = S => S && S.A.anchor && /^(set|on)$/.test(S.A.anchor.ph);
  const unpin = () => { pinned = false; if (pinPh(live())) act = true; };   // 박는 중이거나 박혀 있을 때 움직이려 하면 지지대부터 풂

  // ── 단추·조이스틱(폰) ──
  el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { set(b.dataset.m === '1'); b.blur(); } const q = e.target.closest('.pA button'); if (q) { setMouse(!P.mouse); q.blur(); } });
  for (const b of el.querySelectorAll('[data-t]')) b.addEventListener('pointerdown', e => { e.preventDefault(); if (busy()) return; if (b.dataset.t === 'dash') dash = true; else act = pinned = true; });
  const st = $('.st'), drag = e => { const r = st.getBoundingClientRect(), R = r.width / 2, dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R, n = Math.max(1, Math.hypot(dx, dy)), l = Math.hypot(dx, dy) / n;
    stick.x = l < .18 ? 0 : dx / n; stick.y = l < .18 ? 0 : dy / n; $('.st i').style.transform = `translate(${dx / n * 40}px,${dy / n * 40}px)`; };
  st.addEventListener('pointerdown', e => { e.preventDefault(); if (busy()) return; stick.id = e.pointerId; try { st.setPointerCapture(e.pointerId); } catch (x) {} drag(e); unpin(); });
  st.addEventListener('pointermove', e => { if (e.pointerId === stick.id) drag(e); });
  for (const k of ['pointerup', 'pointercancel']) st.addEventListener(k, e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('.st i').style.transform = ''; } });
  if (matchMedia('(pointer:coarse)').matches) el.classList.add('touch');
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') el.classList.add('touch'); }, true);

  // ── 마우스 조준(고를 때만) ──
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.x = e.clientX; mouse.y = e.clientY; const cv = document.getElementById('b3cv'), r = cv && cv.getBoundingClientRect(); mouse.in = !!r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
  addEventListener('pointerdown', e => { if (P.man && P.mouse && e.pointerType === 'mouse' && e.button === 0 && !slow() && mouse.in && !e.target.closest('button,input,select,textarea,a,#labPan,#supGo,#coach3')) mouse.down = true; });
  addEventListener('pointerup', () => { mouse.down = false; });

  const screen = (b, p) => { const r = document.getElementById('b3cv').getBoundingClientRect(), v = p.clone().project(b.cam); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, back: v.z > 1, r }; };
  const foe = (b, up) => { const R = b.R.B, p = R.mirror.position.clone(); p.y = (R.ey || 0) + 3.3 * (R.hk || 1) * up; return p; };
  function pointer(b) {   // 커서가 가리키는 바닥 자리(경기장 좌표). 상대 몸 위면 lock
    const C = SIM.C, cv = document.getElementById('b3cv').getBoundingClientRect(), V = b.cam.position, q = V.clone().set((mouse.x - cv.left) / cv.width * 2 - 1, 1 - (mouse.y - cv.top) / cv.height * 2, .5).unproject(b.cam).sub(V);
    const sc = .41, t = q.y < -1e-3 ? -V.y / q.y : 1e3, x = V.x + q.x * t, z = V.z + q.z * t;   // sc = assembly-3d.html SC3(1m가 3D 몇 칸인지)
    const lo = screen(b, foe(b, 0)), hi = screen(b, foe(b, 1)), h = Math.abs(lo.y - hi.y), my = (lo.y + hi.y) / 2;
    const cl = (v, m) => Math.max(0, Math.min(m, v));
    return { x: cl(x / sc + C.arena / 2, C.arena), y: cl(z / sc + C.depth / 2, C.depth), lock: b.S.A.spot !== false && !lo.back && Math.abs(mouse.y - my) < h * .6 && Math.abs(mouse.x - (lo.x + hi.x) / 2) < Math.max(16, h * .45) }; }

  // ── 무기 상태: 이름, 남은 탄, 다시 쏠 때까지 ──
  const wpn = (A, g) => { if (A.hp[g.part] <= 0) return { p: 0, st: 'no', t: '파괴' }; if (g.jam > 0) return { p: 0, st: 'no', t: '걸림' };
    if (g.reloadT > 0) return { p: 1 - g.reloadT / (g.w.reload || g.reloadT), st: 'ld', t: g.reloadT.toFixed(1) + '초' };
    const c = Math.max(0, g.cd || 0), m = cds.get(g) || { last: 0, max: 1 }; if (c > m.last) m.max = c; m.last = c; cds.set(g, m);
    if (c > 0 && m.max > .6) return { p: 1 - c / m.max, st: 'ld', t: c.toFixed(1) + '초' }; return { p: 1, st: '', t: g.w.mag ? g.ammo + '발' : '준비' }; };
  let gunS = null, evN = 0, fireT = 0, gotT = 0;
  function guns(S) {
    const A = S.A, L = A.guns, wp = $('.wp'), g0 = $('.cr g'), n = L.length;
    if (gunS !== S || wp.children.length !== n) { gunS = S; evN = S.events.length; wp.replaceChildren(...L.map(g => { const e = document.createElement('span'); e.append(PARTN.plain(g.w.name || '무기'), document.createElement('em'), document.createElement('i')); return e; }));
      const R = 24, gap = n > 1 ? .16 : .001, arc = i => { const a0 = -Math.PI / 2 + i / n * 2 * Math.PI + gap, a1 = -Math.PI / 2 + (i + 1) / n * 2 * Math.PI - gap, f = v => `${(Math.cos(v) * R).toFixed(2)} ${(Math.sin(v) * R).toFixed(2)}`; return `M${f(a0)}A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(a1)}`; };
      g0.innerHTML = L.map((g, i) => `<path class="bg" d="${arc(i)}"/><path pathLength="100" d="${arc(i)}"/>`).join(''); }
    L.forEach((g, i) => { const w = wpn(A, g), e = wp.children[i], a = g0.children[i * 2 + 1], p = Math.max(0, Math.min(1, w.p)), k = w.st + w.t + p.toFixed(2); if (e._k === k) return; e._k = k; e.className = w.st; e.children[0].textContent = w.t; e.children[1].style.transform = `scaleX(${p})`; a.setAttribute('stroke-dasharray', `${(p * 100).toFixed(1)} 200`); a.setAttribute('class', w.st === 'ld' ? 'ld' : ''); });
    for (; evN < S.events.length; evN++) { const e = S.events[evN]; if (e.type !== 'shot' || e.who !== 'A') continue; fireT = performance.now() + 70; if (e.res === 'pen' || e.res === 'chem') gotT = performance.now() + 220; }
  }
  // 정비 창: 다음에 내보낼 기체 단추에 1·2·3(기체 번호) 붙이기. 방금 싸운 기체의 번호 = 그대로 계속
  function pitKeys(b) { const pit = document.querySelector('#b3pit.open'); if (!pit || !b || !b.M || el.classList.contains('touch')) return; for (const x of pit.querySelectorAll('[data-pit]:not([data-n])')) { const k = x.dataset.pit, n = k[0] === 's' ? +k.slice(1) + 1 : k === 'keep' ? b.M.ia + 1 : 0; if (n) x.dataset.n = n; } }

  function tick() {
    requestAnimationFrame(tick); if (RA.B3 && RA.B3.pit) pitKeys(RA.B3);
    const S = live(), b = RA.B3, cine = b && b.cine, on = !!S && !busy(); el.hidden = !S || !!cine || !!(window.LAB && LAB.touring);
    if (window.CAM2 && CAM2.pilot) CAM2.pilot(on && P.man); document.body.classList.toggle('pilotAim', on && P.man && P.mouse && !slow() && !el.classList.contains('touch'));
    if (!on) { if (!S) { sentS = null; sent = ''; } $('.ar').hidden = $('.cr').hidden = true; return; }
    if (S !== sentS) { sentS = S; sent = 'auto'; }
    if (!P.man) { if (sent !== 'auto') { SIM.drive(S, 'A', null); sent = 'auto'; } $('.ar').hidden = $('.cr').hidden = true; return; }
    // 화면에서 본 방향 → 경기장 방향
    const m = b.cam.matrixWorld.elements, fl = Math.hypot(m[8], m[10]) || 1, f = [-m[8] / fl, -m[10] / fl], rt = [-f[1], f[0]];
    let sx = down('right') - down('left') + stick.x, sy = down('up') - down('down') - stick.y; if (slow()) sx = sy = 0; if ((sx || sy) && !pinned && pinPh(S)) act = true;   // 자동이 박던 지지대: 키를 누른 채여도 풂
    const o = { x: +(rt[0] * sx + f[0] * sy).toFixed(2), y: +(rt[1] * sx + f[1] * sy).toFixed(2) };
    const aim = P.mouse && !el.classList.contains('touch') && mouse.in ? pointer(b) : null;
    if (aim) Object.assign(o, { aim: { x: +aim.x.toFixed(1), y: +aim.y.toFixed(1) }, lock: aim.lock, fire: mouse.down && !slow() });
    if (dash) o.dash = 1; if (act) o.act = 1; dash = act = false;
    const k = JSON.stringify(o); if (k !== sent) { SIM.drive(S, 'A', o); delete o.dash; delete o.act; sent = JSON.stringify(o); }
    guns(S); const er = el.getBoundingClientRect(), zm = er.width / el.clientWidth || 1, now = performance.now(), cr = $('.cr'), show = aim && !slow(); cr.hidden = !show;   // zm = 큰 화면에서 화면 전체가 확대되는 배율
    if (show) { const far = Math.max(0, ...S.A.guns.filter(g => S.A.hp[g.part] > 0 && g.w.speed > 0).map(g => g.w.range)), m = Math.hypot(aim.x - S.A.x, aim.y - S.A.y), out = !aim.lock && m > far;
      cr.classList.toggle('lock', aim.lock); cr.classList.toggle('far', out); cr.classList.toggle('fire', now < fireT); cr.classList.toggle('got', now < gotT); const t = !far ? '쏠 무기 없음' : `${Math.round(m)}m${out ? ' · 사거리 밖' : ''}`, sm = cr.lastChild; if (sm.textContent !== t) sm.textContent = t;
      cr.style.transform = `translate(${(mouse.x - er.left) / zm}px,${(mouse.y - er.top) / zm}px)`; }
    // 화면 밖 상대가 있는 쪽
    const p = screen(b, foe(b, .5)), r = p.r, out = p.back || p.x < r.left || p.x > r.right || p.y < r.top || p.y > r.bottom, ar = $('.ar'); ar.hidden = !(out && S.A.spot !== false);
    if (!ar.hidden) { const sg = p.back ? -1 : 1, dx = (p.x - (r.left + r.width / 2)) * sg, dy = (p.y - (r.top + r.height / 2)) * sg, q = Math.min((r.width / 2 - 70) / Math.max(1, Math.abs(dx)), (r.height / 2 - 60) / Math.max(1, Math.abs(dy)));
      ar.textContent = `상대 ${Math.round(Math.hypot(S.A.x - S.B.x, S.A.y - S.B.y))}m`; ar.style.transform = `translate(${(r.left - er.left + r.width / 2 + dx * q) / zm}px,${(r.top - er.top + r.height / 2 + dy * q) / zm}px) translate(-50%,-50%)`; }
    // 키 안내
    const A = S.A, leg = A.b.legs, legs = A.hp.legs > 0, an = A.anchor, ready = legs && !(A.boostCD > 0) && !an && !(A.t.stick > 0), pin = an && an.ph !== 'off';
    const skill = leg === '캐터필러' ? pin ? '지지대 풀기' : '앵커 록' : leg === '4족' ? SIM.onRoof(A) ? '내려오기' : '점프 · 옥상 오르기' : '도약', sOk = leg === '캐터필러' ? legs && (pin || !an && !(A.anchorCD > 0)) : SIM.onRoof(A) || ready;
    const stuck = !legs && !((leg === '이족' ? SIM.C.move.bipedDrag : SIM.C.v03.legBroken) > 0);
    if (stuck && !wasStuck) say('하체가 파괴되어 움직일 수 없습니다. 사격은 계속합니다', 4); wasStuck = stuck;
    const g = [['WASD', legs ? '이동' : stuck ? '하체 파괴로 이동 불가' : '이동(하체 파괴로 느림)', !stuck], ['Shift', '대시 · 회피', ready], ['Space', skill, sOk], ...(leg === '캐터필러' ? [['E', '사격 통제 맞추기', an && an.ring]] : []), ...(P.mouse ? [['왼쪽 버튼', '누르는 동안 사격', 1]] : []), ['Q', '조준', 1], ...(trial ? [['V', '배속', 1]] : []), ['Tab', '자동', 1]].map(([k, t, ok]) => `<span class="${ok ? '' : 'off'}"><b>${k}</b>${t}</span>`).join('');
    if (g !== guide) { guide = g; $('.gd').innerHTML = g; const ta = $('[data-t=act]'); ta.textContent = skill.replace(' · 옥상 오르기', ''); ta.classList.toggle('off', !sOk); $('[data-t=dash]').classList.toggle('off', !ready); }
  }
  aimLabel(); set(false); tick();
  return Object.assign(P, { set, setMouse });
}
