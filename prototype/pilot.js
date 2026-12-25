/* 직접 조종 (2026-12-25 윤호 "피씨판 기준 이동키는 wsad", "자동이랑 수동 버튼 넣어주고")
   자동 = 지금처럼 알아서 싸움, 수동 = 사람이 몰고 손을 떼면 그 자리에 서 있음. 사격은 자동 조준이 기본이고 mouse를 켜면 마우스로 겨눠 쏨.
   계산은 battle-sim.js drive(S, 'A', 입력) 하나만 부름(빠르기·대시·끼임은 자동과 같은 값). 시험장(lab.js)이 startPilot으로 켬. 키를 바꾸려면 KEYS만 고치면 됨 */
export const KEYS = {
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  dash: ['ShiftLeft', 'ShiftRight'], act: ['KeyF'], ring: ['KeyE'], mode: ['Tab'] };
const CSS = `
#pilot{position:absolute;inset:0;pointer-events:none;font:14px/1.4 'IBM Plex Sans KR',sans-serif;color:#e6f0f8;user-select:none;-webkit-user-select:none}#pilot[hidden]{display:none}
body.labOpen #pilot{right:340px}body.labOpen.land #pilot{right:min(340px,46vw)}
#lab #pilot .md{position:absolute;left:18px;top:112px;display:flex;pointer-events:auto;border:1px solid #2f4b66;border-radius:6px;overflow:hidden;background:rgba(9,18,31,.92)}
#lab #pilot .md button{min-width:72px;min-height:44px;border:0;border-radius:0;background:none;color:#9db4c2;font-size:16px;font-weight:600}
#lab #pilot .md button[aria-pressed=true]{background:#5fe0d0;color:#06222c}#lab #pilot.man .md button[aria-pressed=true]{background:#f2b134;color:#14100a}#lab #pilot .md button:focus-visible{outline:2px solid #fff;outline-offset:-3px}
#pilot .gd{position:absolute;left:18px;top:166px;display:grid;grid-template-columns:auto 1fr;gap:5px 10px;align-items:center;padding:9px 12px;border-left:2px solid #f2b134;background:rgba(9,18,31,.78)}
#pilot .gd b{justify-self:start;padding:1px 7px;border:1px solid #47637d;border-radius:4px;font-weight:600;font-size:12px;white-space:nowrap}#pilot .gd span{white-space:nowrap;font-size:13px}#pilot .gd .off{opacity:.42}
#pilot:not(.man) .gd,#pilot:not(.man) .st,#pilot:not(.man) .tb,#pilot.touch .gd{display:none}
#pilot .st{position:absolute;left:18px;bottom:86px;width:132px;height:132px;border:2px solid rgba(95,224,208,.55);border-radius:50%;background:rgba(9,18,31,.4);pointer-events:auto;touch-action:none}
#pilot .st i{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px;border-radius:50%;background:rgba(95,224,208,.75)}
#pilot .tb{position:absolute;right:18px;bottom:92px;display:flex;gap:12px}#lab #pilot .tb button{width:76px;height:76px;min-width:0;padding:4px;border-radius:50%;pointer-events:auto;touch-action:none;font-size:14px;font-weight:600;line-height:1.2;border:2px solid #f2b134;background:rgba(9,18,31,.7)}#lab #pilot .tb .off{opacity:.42}
#pilot:not(.touch) .st,#pilot:not(.touch) .tb{display:none}
body.land #pilot .st{bottom:148px}body.land #pilot .tb{bottom:156px}/* 폰 가로: 아래 기체 정보판을 가리지 않게 */
#pilot .ar{position:absolute;left:0;top:0;padding:3px 9px;border:1px solid #ff5a4a;border-radius:4px;background:rgba(40,12,14,.86);color:#ffc2b8;font-size:13px;white-space:nowrap}#pilot .ar[hidden]{display:none}
#pilot .cr{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px;border:2px solid #f2b134;border-radius:50%}#pilot .cr::after{content:'';position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:currentColor;color:#f2b134}#pilot .cr.lock{border-color:#ff5a4a;box-shadow:0 0 10px #ff5a4a}#pilot .cr[hidden]{display:none}
`;
/** RA 게임, root 화면을 얹을 자리, busy() 키를 받지 않을 때(다시 보기·둘러보기), say(글, 초) 짧은 알림, onMode(수동?) */
export function startPilot({ RA, root, busy = () => false, say = () => {}, onMode = () => {} }) {
  const SIM = RA.SIM, held = new Set(), P = { man: false, mouse: false };
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const el = Object.assign(document.createElement('div'), { id: 'pilot' });
  el.innerHTML = `<div class="md" role="group" aria-label="조종 방식"><button type="button" data-m="0">자동</button><button type="button" data-m="1">수동</button></div><div class="gd"></div>
    <div class="st"><i></i></div><div class="tb"><button type="button" data-t="act"></button><button type="button" data-t="dash">대시</button></div><div class="ar" hidden></div><div class="cr" hidden></div>`;
  root.appendChild(el);
  const $ = q => el.querySelector(q), stick = { x: 0, y: 0, id: null }, mouse = { x: 0, y: 0, in: false, down: false };
  let dash = false, act = false, sentS = null, sent = '', hintT = 0, guide = '', wasStuck = false;
  const is = (k, code) => KEYS[k].includes(code), down = k => KEYS[k].some(c => held.has(c));
  const live = () => { const b = RA.B3, S = b && b.S; return S && !b.reel && !b.result && !S.over && !S.A.dead ? S : null; };
  function set(v) { P.man = !!v; release(); el.classList.toggle('man', P.man); for (const b of el.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', String((b.dataset.m === '1') === P.man)); onMode(P.man); }
  function release() { held.clear(); dash = act = false; mouse.down = false; stick.x = stick.y = 0; stick.id = null; $('.st i').style.transform = ''; }

  // ── 키 ──
  const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || ''), slow = () => !!(window.AIM3 && AIM3.slow);
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e) || busy() || !live()) return;
    if (is('mode', e.code)) { e.preventDefault(); if (!e.repeat) set(!P.man); return; }
    const mv = ['up', 'down', 'left', 'right'].some(k => is(k, e.code));
    if (!P.man) { if (mv && !e.repeat && performance.now() - hintT > 6000) { hintT = performance.now(); say('Tab을 누르면 수동으로 바뀝니다. 직접 움직일 수 있습니다', 3); } return; }
    if (!mv && !is('dash', e.code) && !is('act', e.code) && !is('ring', e.code)) return;
    e.preventDefault(); if (e.repeat) return;
    if (mv) { held.add(e.code); unpin(); } else if (is('dash', e.code)) dash = true; else if (is('act', e.code)) act = true;
    else { const S = live(), b = document.getElementById('labRing'); if (S && S.A.anchor && S.A.anchor.ring && b && !b.hidden) b.onpointerdown(e); }
  });
  addEventListener('keyup', e => { held.delete(e.code); });
  addEventListener('blur', release);
  const unpin = () => { const S = live(); if (S && S.A.anchor && S.A.anchor.ph === 'on') act = true; };   // 박혀 있을 때 움직이려 하면 지지대부터 풂

  // ── 단추·조이스틱(폰) ──
  el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { set(b.dataset.m === '1'); b.blur(); } });
  for (const b of el.querySelectorAll('[data-t]')) b.addEventListener('pointerdown', e => { e.preventDefault(); if (busy()) return; if (b.dataset.t === 'dash') dash = true; else act = true; });
  const st = $('.st'), drag = e => { const r = st.getBoundingClientRect(), R = r.width / 2, dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R, n = Math.max(1, Math.hypot(dx, dy)), l = Math.hypot(dx, dy) / n;
    stick.x = l < .18 ? 0 : dx / n; stick.y = l < .18 ? 0 : dy / n; $('.st i').style.transform = `translate(${dx / n * 40}px,${dy / n * 40}px)`; };
  st.addEventListener('pointerdown', e => { e.preventDefault(); if (busy()) return; stick.id = e.pointerId; try { st.setPointerCapture(e.pointerId); } catch (x) {} drag(e); unpin(); });
  st.addEventListener('pointermove', e => { if (e.pointerId === stick.id) drag(e); });
  for (const k of ['pointerup', 'pointercancel']) st.addEventListener(k, e => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('.st i').style.transform = ''; } });
  if (matchMedia('(pointer:coarse)').matches) el.classList.add('touch');
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') el.classList.add('touch'); }, true);

  // ── 마우스 조준(고를 때만) ──
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.x = e.clientX; mouse.y = e.clientY; const cv = document.getElementById('b3cv'), r = cv && cv.getBoundingClientRect(); mouse.in = !!r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; });
  addEventListener('pointerdown', e => { if (P.man && P.mouse && e.pointerType === 'mouse' && e.button === 0 && !slow() && mouse.in && !e.target.closest('button,input,select,textarea,a,#labPan')) mouse.down = true; });
  addEventListener('pointerup', () => { mouse.down = false; });

  const screen = (b, p) => { const r = document.getElementById('b3cv').getBoundingClientRect(), v = p.clone().project(b.cam); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, back: v.z > 1, r }; };
  const foe = (b, up) => { const R = b.R.B, p = R.mirror.position.clone(); p.y = (R.ey || 0) + 3.3 * (R.hk || 1) * up; return p; };
  function pointer(b) {   // 커서가 가리키는 바닥 자리(경기장 좌표). 상대 몸 위면 lock
    const C = SIM.C, cv = document.getElementById('b3cv').getBoundingClientRect(), V = b.cam.position, q = V.clone().set((mouse.x - cv.left) / cv.width * 2 - 1, 1 - (mouse.y - cv.top) / cv.height * 2, .5).unproject(b.cam).sub(V);
    const sc = .41, t = q.y < -1e-3 ? -V.y / q.y : 1e3, x = V.x + q.x * t, z = V.z + q.z * t;   // sc = assembly-3d.html SC3(1m가 3D 몇 칸인지)
    const lo = screen(b, foe(b, 0)), hi = screen(b, foe(b, 1)), h = Math.abs(lo.y - hi.y), my = (lo.y + hi.y) / 2;
    const cl = (v, m) => Math.max(0, Math.min(m, v));
    return { x: cl(x / sc + C.arena / 2, C.arena), y: cl(z / sc + C.depth / 2, C.depth), lock: b.S.A.spot !== false && !lo.back && Math.abs(mouse.y - my) < h * .6 && Math.abs(mouse.x - (lo.x + hi.x) / 2) < Math.max(16, h * .45) }; }

  function tick() {
    requestAnimationFrame(tick);
    const S = live(), b = RA.B3, cine = b && b.cine, on = !!S && !busy(); el.hidden = !S || !!cine || !!(window.LAB && LAB.touring);
    if (window.CAM2 && CAM2.pilot) CAM2.pilot(on && P.man);
    if (!on) { if (!S) { sentS = null; sent = ''; } $('.ar').hidden = $('.cr').hidden = true; return; }
    if (S !== sentS) { sentS = S; sent = 'auto'; }
    if (!P.man) { if (sent !== 'auto') { SIM.drive(S, 'A', null); sent = 'auto'; } $('.ar').hidden = $('.cr').hidden = true; return; }
    // 화면에서 본 방향 → 경기장 방향
    const m = b.cam.matrixWorld.elements, fl = Math.hypot(m[8], m[10]) || 1, f = [-m[8] / fl, -m[10] / fl], rt = [-f[1], f[0]];
    let sx = down('right') - down('left') + stick.x, sy = down('up') - down('down') - stick.y; if (slow()) sx = sy = 0;
    const o = { x: +(rt[0] * sx + f[0] * sy).toFixed(2), y: +(rt[1] * sx + f[1] * sy).toFixed(2) };
    const aim = P.mouse && !el.classList.contains('touch') && mouse.in ? pointer(b) : null;
    if (aim) Object.assign(o, { aim: { x: +aim.x.toFixed(1), y: +aim.y.toFixed(1) }, lock: aim.lock, fire: mouse.down && !slow() });
    if (dash) o.dash = 1; if (act) o.act = 1; dash = act = false;
    const k = JSON.stringify(o); if (k !== sent) { SIM.drive(S, 'A', o); delete o.dash; delete o.act; sent = JSON.stringify(o); }
    const cr = $('.cr'), er = el.getBoundingClientRect(); cr.hidden = !aim; if (aim) { cr.classList.toggle('lock', aim.lock); cr.style.transform = `translate(${mouse.x - er.left}px,${mouse.y - er.top}px)`; }
    // 화면 밖 상대가 있는 쪽
    const p = screen(b, foe(b, .5)), r = p.r, out = p.back || p.x < r.left || p.x > r.right || p.y < r.top || p.y > r.bottom, ar = $('.ar'); ar.hidden = !(out && S.A.spot !== false);
    if (!ar.hidden) { const sg = p.back ? -1 : 1, dx = (p.x - (r.left + r.width / 2)) * sg, dy = (p.y - (r.top + r.height / 2)) * sg, q = Math.min((r.width / 2 - 70) / Math.max(1, Math.abs(dx)), (r.height / 2 - 60) / Math.max(1, Math.abs(dy)));
      ar.textContent = `상대 ${Math.round(Math.hypot(S.A.x - S.B.x, S.A.y - S.B.y))}m`; ar.style.transform = `translate(${r.left - er.left + r.width / 2 + dx * q}px,${r.top - er.top + r.height / 2 + dy * q}px) translate(-50%,-50%)`; }
    // 키 안내
    const A = S.A, leg = A.b.legs, legs = A.hp.legs > 0, an = A.anchor, ready = legs && !(A.boostCD > 0) && !an && !(A.t.stick > 0), pin = an && an.ph !== 'off';
    const skill = leg === '캐터필러' ? pin ? '지지대 풀기' : '앵커 록' : leg === '4족' ? SIM.onRoof(A) ? '내려오기' : '점프 · 옥상 오르기' : '도약', sOk = leg === '캐터필러' ? legs && (pin || !an && !(A.anchorCD > 0)) : SIM.onRoof(A) || ready;
    const stuck = !legs && !((leg === '이족' ? SIM.C.move.bipedDrag : SIM.C.v03.legBroken) > 0);
    if (stuck && !wasStuck) say('하체가 파괴되어 움직일 수 없습니다. 사격은 계속합니다', 4); wasStuck = stuck;
    const g = [['W A S D', legs ? '이동' : stuck ? '하체 파괴로 이동 불가' : '이동(하체 파괴로 느림)', !stuck], ['Shift', '대시 · 회피', ready], ['F', skill, sOk], ...(leg === '캐터필러' ? [['E', '사격 통제 맞추기', an && an.ring]] : []), ...(P.mouse ? [['왼쪽 단추', '누르는 동안 사격', 1]] : []), ['Tab', '자동으로', 1]].map(([k, t, ok]) => `<b class="${ok ? '' : 'off'}">${k}</b><span class="${ok ? '' : 'off'}">${t}</span>`).join('');
    if (g !== guide) { guide = g; $('.gd').innerHTML = g; const ta = $('[data-t=act]'); ta.textContent = skill.replace(' · 옥상 오르기', ''); ta.classList.toggle('off', !sOk); $('[data-t=dash]').classList.toggle('off', !ready); }
  }
  set(false); tick();
  return Object.assign(P, { set, setMouse(v) { P.mouse = !!v; mouse.down = false; } });
}
