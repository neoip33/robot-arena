/* 격납고 장착 방식(2탄, 2026-12-23 윤호 "장착 구조가 이해가 어려워"). 방법은 하나: 부품을 집으면 붙을 자리가 빛나고, 거기 놓거나 누르면 붙는다.
   - PC: 카드를 기체로 끌기, 또는 카드를 누르고 빛나는 자리를 누르기
   - 폰: 카드 줄은 옆으로 밀면 넘어가고, 위로 끌면 집힘(스크롤과 안 부딪힘). 누르고 → 자리 누르기도 같음
   무기마다 붙은 자리 번호(w.slot 0 오른팔·1 왼팔·2 등 오른쪽·3 등 왼쪽)를 저장함. 없으면 예전처럼 목록 순서 = 자리 */
export const SLOT = ['오른팔', '왼팔', '등 오른쪽', '등 왼쪽', '차체 오른쪽', '차체 왼쪽'];   // 5·6번은 캐터필러+포탑형만
export const NONE = '남은 부품 없음';
const PART = { legs: '하체 자리', body: '바디 자리', head: '관제 모듈 자리' };
export const slotOf = (r, i) => r.weps[i].slot ?? i;
export const slotIdx = (r, k) => r.weps.findIndex((w, i) => slotOf(r, i) === k);
export const freeSlot = r => [0, 1, 2, 3].find(k => slotIdx(r, k) < 0);
export const fixSlots = r => { r.weps.forEach((w, i) => { w.slot = slotOf(r, i); }); };   // 순서대로 하나씩 적어도 겹치지 않음(번호가 없는 무기는 자기 순서를 씀)

export const MOUNT_CSS = `
#gSlots{position:absolute;inset:0;z-index:3;pointer-events:none;display:none}#gSlots.on{display:block}#gSlots svg{position:absolute;inset:0;width:100%;height:100%}
#garage #gSlots button{position:absolute;left:0;top:0;min-width:96px;max-width:150px;min-height:48px;padding:5px 12px;border:1.5px solid #7fe8ff;border-radius:7px;background:rgba(8,26,38,.93);color:#e3f8ff;font:600 14px/1.25 'IBM Plex Sans KR',sans-serif;text-align:left;pointer-events:auto;box-shadow:0 0 16px rgba(127,232,255,.35);white-space:nowrap}
#garage #gSlots button small{display:block;font-size:11px;font-weight:400;color:#9fc6d6;overflow:hidden;text-overflow:ellipsis}#garage #gSlots button.t{background:#7fe8ff;color:#06222c;box-shadow:0 0 26px rgba(127,232,255,.8)}#garage #gSlots button.t small{color:#0d4353}
#garage #gSlots button:disabled{border-color:#4a5f70;color:#8aa0b4;box-shadow:none;cursor:not-allowed}#gSlots button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#gSlots p{position:absolute;left:50%;top:10px;transform:translateX(-50%);margin:0;padding:6px 14px;border-radius:14px;background:rgba(8,20,30,.92);color:#bff2ff;font-size:13px;white-space:nowrap}
.g-pc.held{border-color:#7fe8ff!important;box-shadow:0 0 0 2px #7fe8ff,0 0 22px rgba(127,232,255,.45)!important}.g-pc .say{margin-top:8px;font-size:12px;color:#7fe8ff}.g-pc:not(.held) .say{color:#8aa0b4}
body.gHold #gArmBox{visibility:hidden}#gGhost{transition:opacity .08s}#gGhost.snap{opacity:0}`;

export function mountUI(X) {
  const { T, S, BY, P3, cv, cam, RA } = X, $ = id => document.getElementById(id), UZ = X.UZ;
  const box = document.createElement('div'); box.id = 'gSlots'; box.innerHTML = '<svg aria-hidden="true"></svg><p></p>'; cv.parentNode.appendChild(box);
  const svg = box.children[0], say = box.children[1], rec = () => S.team[S.cur], wide = () => innerWidth > 900 || !!(window.LAND && LAND());
  let held = null, R = null, B = [], aim = null, ghost = null, veil = null, gk = null, gd = .6, drag = null, noClick = -1e9;
  // 자리 고리: 묶어서 한 번만 만들고 돌려 씀. 몸에 가려도 보이게
  const RG = [0, 1, 2, 3, 4, 5].map(() => { const g = new T.Group(), m = o => new T.MeshBasicMaterial({ color: 0x7fe8ff, transparent: true, opacity: o, toneMapped: false, depthTest: false, depthWrite: false, side: T.DoubleSide }); g.add(new T.Mesh(new T.TorusGeometry(.24, .02, 8, 40), m(.95)), new T.Mesh(new T.CircleGeometry(.24, 40), m(.18))); g.traverse(o => { o.layers.enableAll(); o.renderOrder = 8; }); g.visible = false; return g; });
  // 자석 밀당(윤호 2026-12-23): 가까이 가면 파지직하며 끌려가고, 마우스를 뒤로 빼면 끌림을 이기고 떨어져 나옴. 손을 놓기 전에는 붙지 않음
  const MAG = { reach: 150, phone: 105, out: 1.18, pow: 1.7, w: 30, z: .42 }, mq = new T.Vector3(), mv = new T.Vector3(), mt = new T.Vector3(), wa = new T.Vector3(), wb = new T.Vector3(); let mOn = null, mU = 1, cur = null, zap = 0, lock = false;
  const v = new T.Vector3(), Z = new T.Vector3(0, 0, 1);

  /** 집은 부품을 k번 자리(무기) 또는 제자리(하체·바디·관제 모듈)에 붙임. 돌려주는 값 = 손맛 연출 */
  const two = n => !!(BY[n] && BY[n].stats.손 === '양손');   // 양손 무기는 방패·다른 근접 무기와 함께 못 듦(3탄 목록에 양손 무기가 들어오면 쓰임)
  function put(r, p, k) {
    if (p.part !== 'weapon') { r[p.part] = p.name; const swap = p.part === 'body' && X.fixType(r); return { kind: p.part, swap }; }
    fixSlots(r); const N = { name: p.name, ammo: '철갑탄', slot: k };
    if (X.isSh(p.name)) { const o = r.weps.findIndex(w => X.isSh(w.name)), two = X.shMax && X.shMax(r) > 1 && k < 2 && o >= 0 && r.weps[o].slot < 2;   // 방패는 하나(다른 자리에 놓으면 옮겨 감). 인간형은 두 팔에 하나씩 둘까지
      if (o >= 0 && !two) { if (r.weps[o].slot === k) return { kind: 'w', i: o }; r.weps.splice(o, 1); } }
    const i = slotIdx(r, k); let offSh = false; if (i >= 0) { offSh = two(p.name) && X.isSh(r.weps[i].name); r.weps[i] = N; } else r.weps.push(N);
    if (window.NEW3) for (const w of NEW3.hands(r, BY, X.wepMax(r), N)) offSh = offSh || X.isSh(w.name);   // 양손 무기: 오른팔 자리에 잡고 왼팔을 비움(lab-in-trial.js)
    X.shLast(r); return { kind: 'w', i: r.weps.indexOf(N), offSh };
  }
  // 못 다는 까닭 [카드, 자세한 설명(무기 이름 뒤에 이어짐), 자리 단추, 집었을 때]. 양손 무기는 자기 팔이 없어 바디의 두 팔로 쥐고, 포탑형은 휘두르는 무기를 못 닮(윤호 2026-12-23)
  const cant = n => two(n) ? ['양손 무기입니다. 두 팔이 있는 로리카 바디에만 달 수 있습니다', '양손 무기입니다. 바디를 <b>로리카</b>로 바꾸면 달 수 있습니다. 도끼와 도검은 무기에 팔이 붙어 있어 다른 바디에도 달 수 있습니다.', '두 팔 필요', '양손 무기입니다. 로리카 바디에만 달 수 있습니다']
    : ['포탑형 바디에는 휘두르는 무기를 달 수 없습니다', '휘두르는 무기라 포탑형 바디에는 달 수 없습니다. 근접 상대에 대비하려면 <b>유압 브레이커</b>를 다세요.', '포탑형은 장착 불가', '포탑형 바디에는 휘두르는 무기를 달 수 없습니다. 유압 브레이커는 달 수 있습니다'];
  const why = (r, p, k) => no1(r, p, k) || (X.lack && X.lack(r, trial(r, p, k)) ? NONE : ''), trial = (r, p, k) => { const n = JSON.parse(JSON.stringify(r)); put(n, p, k); return n; };   // 남은 개수(part-store.js)
  const no1 = (r, p, k) => { if (p.part === 'weapon' && X.noSwing(r, p.name)) return cant(p.name)[2]; if (p.part === 'weapon' && X.isSh(p.name) && r.weps.some(w => two(w.name))) return '양손 무기와 함께 장착 불가'; if (p.part === 'weapon' && k === 1 && !two(p.name) && BY[p.name].family !== '근접' && r.weps.some(w => two(w.name))) return '양손 무기 사용 중'; const i = slotIdx(r, k); return p.part === 'weapon' && X.isSh(p.name) && i >= 0 && !X.isSh(r.weps[i].name) && X.gunsOf(r).length < 2 ? '마지막 무기' : ''; };   // 쏠 무기 하나는 남김
  async function mount(p, k) {   // 부품이 하나 줄고, 떼어 낸 것은 다시 남은 부품이 됨
    if (!P3.src[p.name]) { $('gMsg').textContent = p.name + ' 불러오는 중…'; await P3.need([p.name]); $('gMsg').textContent = ''; }
    const r = rec(); if (why(r, p, k)) return; drop(); const o = put(r, p, k); X.bounce(o); X.placed(p); X.save(); X.renderAll(); if (o.offSh && X.twoHand) X.twoHand(); if (o.swap) $('gMsg').textContent = o.swap === 'off' ? '이 바디에 달 수 없는 근접 무기를 뗐습니다' : '이 바디에 달 수 없는 근접 무기를 유압 브레이커로 바꿨습니다';
  }

  // ── 집기·내려놓기 ──
  function hold(p, move) {   // move = 이미 붙은 무기를 집은 것(그 번호)
    drop(true); held = { p, move }; if (R && RA.slotUse3) RA.slotUse3(R, p.part === 'weapon' ? p.name : null); const r = rec(), wp = p.part === 'weapon', ks = wp ? [0, 1, 2, 3, 4, 5].filter(k => R && k < X.wepMax(r) && (R.slotAt || [])[k] && (!two(p.name) || k === 0) && !(move != null && slotOf(r, move) === k)) : [p.part];
    B = ks.map((k, n) => { const b = document.createElement('button'), i = wp ? slotIdx(r, k) : -1, no = move == null && why(r, p, k), now = wp ? i < 0 ? '비어 있음' : `지금 ${short(r.weps[i].name)}` : `지금 ${r[p.part]}`; b.innerHTML = `${wp ? two(p.name) ? '두 팔' : SLOT[k] : PART[k]}<small>${no || now}</small>`; b.disabled = !!no; b.dataset.slot = k;
      b.onclick = e => { e.stopPropagation(); if (held && held.move == null) mount(p, k); }; b.onpointerenter = () => { if (!drag && !b.disabled) target(o); }; b.onfocus = () => target(o); box.appendChild(b);
      const o = { b, k, i, x: 0, y: 0, w: 0, h: 0 }; return o; });
    say.textContent = TIP(); if (wp && X.noSwing(r, p.name)) say.textContent = cant(p.name)[3]; box.classList.add('on'); document.body.classList.add('gHold'); aim = null; if (!wp) target(B[0]); mark(); place();
  }
  const TIP = () => held.p.part === 'weapon' && X.noSwing(rec(), held.p.name) ? cant(held.p.name)[3] : held.p.part === 'weapon' ? '빛나는 자리에 놓거나 누르세요' : '기체에 놓거나 자리를 누르세요';
  const short = n => n.replace('다총열 ', '').replace(/ (대구경 포|화학 분사기|분사포|미사일)$/, '');
  function drop(quiet) { if (!held) return; release(true); cur = null; held = null; for (const o of B) o.b.remove(); B = []; aim = null; box.classList.remove('on'); document.body.classList.remove('gHold'); for (const g of RG) { g.visible = false; g.removeFromParent(); } clearGhost(); mark(); if (!quiet) X.aimed(null); }
  const mark = () => document.querySelectorAll('#gList .g-pc').forEach(c => { const on = !!held && held.move == null && c.dataset.part === held.p.name; c.classList.toggle('held', on); const s = c.querySelector('.say'); if (s) s.textContent = on && !c.classList.contains('lock') ? '선택됨. 빛나는 자리를 고르세요' : s.dataset.t; });
  function target(o) { if (aim === o) return; aim = o; for (const q of B) q.b.classList.toggle('t', q === o); if (held && held.move == null) X.aimed(o ? { p: held.p, k: o.k } : null); if (o && held.p.part === 'weapon') X.snd('ui.hover'); }

  // ── 반투명 미리 보기: 겨눈 자리에 실제로 붙을 모습. 가까울수록 자리로 빨려 들어감 ──
  function clearGhost() { if (veil) { veil.visible = true; veil = null; } if (ghost) { ghost.removeFromParent(); ghost = null; } gk = null; }
  function showGhost(k) { if (gk === k) return; clearGhost(); if (k == null || !P3.src[held.p.name] || !RA.ghost3) return; ghost = RA.ghost3(R, held.p.name, k); gk = k; gd = .8; const i = slotIdx(rec(), k); if (ghost && i >= 0 && R.guns[i]) { veil = R.guns[i].g; veil.visible = false; } }   // 바꿔 달 자리면 지금 무기는 잠깐 숨겨 새 무기만 보이게

  // ── 자리 글자판 놓기: 화면에서 보이는 쪽(왼쪽·오른쪽)에 세우고 자리까지 선으로 이음 ──
  function place() {
    if (!held || !R) return; const w = cv.clientWidth, h = cv.clientHeight, side = wide() ? $('gSideBox').offsetWidth + 16 : 0, cx = (w - side) / 2; cam.updateMatrixWorld(); R.mirror.updateMatrixWorld(true);
    for (const o of B) { if (!o.w) { o.w = o.b.offsetWidth; o.h = o.b.offsetHeight; }
      if (typeof o.k === 'number') { const g = o.i >= 0 && R.guns[o.i] && !(held.move != null) ? R.guns[o.i].g : null; if (g) g.getWorldPosition(v); else R.bd.g.localToWorld(v.copy(R.slotAt[o.k].p)); }
      else (o.k === 'legs' ? R.lg.g : o.k === 'head' ? R.hd : R.bd.g).getWorldPosition(v), v.y += o.k === 'legs' ? -.75 : o.k === 'body' ? .55 : .15;
      v.project(cam); o.x = (v.x + 1) / 2 * w; o.y = (1 - v.y) / 2 * h; }
    // 팔은 자기가 보이는 쪽, 등은 그 바깥 위쪽. 한쪽에 셋이 몰리면 가장 가운데 것을 반대로
    const L = [], Q = []; for (const o of [...B].sort((a, b) => a.x - b.x)) (o.x < cx ? L : Q).push(o); while (L.length > 2) Q.unshift(L.pop()); while (Q.length > 2) L.push(Q.shift());
    let s = ''; const gap = wide() ? 118 : 66;
    for (const [A, rt] of [[L, 0], [Q, 1]]) { A.sort((a, b) => a.y - b.y || (b.k > 1) - (a.k > 1)); let y = wide() ? 60 : 42; for (const o of A) { o.ty = Math.max(y, o.y - o.h / 2 - (o.k > 1 ? 34 : 0)); y = o.ty + o.h + 10; } let bot = h - (wide() ? 96 : 58); for (const o of [...A].reverse()) { o.ty = Math.min(o.ty, bot - o.h); bot = o.ty - 10; }
      for (const o of A) { o.tx = rt ? Math.min(w - side - o.w - 8, Math.max(cx + gap, o.x + 30)) : Math.max(8, Math.min(cx - gap - o.w, o.x - 30 - o.w)); o.b.style.transform = `translate(${o.tx.toFixed(1)}px,${o.ty.toFixed(1)}px)`; const ax = rt ? o.tx : o.tx + o.w, ay = o.ty + o.h / 2; s += `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${o.x.toFixed(1)}" y2="${o.y.toFixed(1)}" stroke="#7fe8ff" stroke-width="${o === aim ? 2.4 : 1.2}" stroke-opacity="${o.b.disabled ? .2 : o === aim ? 1 : .55}"/>`; } }
    svg.innerHTML = s; say.style.left = cx + 'px';
  }
  function frame(dt, tt) {
    if (!held || !R) return; place(); magnet(dt);
    if (held.p.part === 'weapon') { B.forEach(o => { const g = RG[o.k]; if (!o.b.disabled) { if (g.parent !== R.bd.g) { R.bd.g.add(g); g.position.copy(R.slotAt[o.k].p).addScaledVector(R.slotAt[o.k].n, .03); g.quaternion.setFromUnitVectors(Z, R.slotAt[o.k].n); } g.visible = true; g.scale.setScalar(o === aim ? 1.35 + Math.sin(tt * 12) * .1 : 1 + Math.sin(tt * 5) * .06); g.children[1].material.opacity = o === aim ? .5 : .18; } });
      showGhost(aim && held.move == null ? aim.k : null);
      if (ghost && !cur) { gd += (.12 + Math.sin(tt * 4) * .05 - gd) * Math.min(1, dt * 16); ghost.position.copy(ghost.userData.p).addScaledVector(ghost.userData.n, gd); } }
  }
  // 마우스 자리를 자석 깊이의 공간 점으로 바꾸고, 가까울수록 그 거리를 더 많이 줄임(u=1 그대로, u=.5면 약 .3배). 용수철로 따라가 살짝 지나쳤다 돌아옴
  function magnet(dt) {
    const o = cur && aim, wp = held.p.part === 'weapon'; if (!o) { if (mOn != null) release(); return; }
    const u = Math.min(1, mU), k = 1 - u, z = UZ(), obj = held.move != null ? R.guns[held.move] && R.guns[held.move].g : ghost;
    if (wp) R.bd.g.localToWorld(wa.copy(R.slotAt[o.k].p)); else (o.k === 'legs' ? R.lg.g : o.k === 'head' ? R.hd : R.bd.g).getWorldPosition(wa);
    const c = cv.getBoundingClientRect(); wb.copy(wa).project(cam); wb.set((cur.x - c.left) / c.width * 2 - 1, 1 - (cur.y - c.top) / c.height * 2, wb.z).unproject(cam).sub(wa).clampLength(0, 1.6).multiplyScalar(u ** (MAG.pow - 1)).add(wa);
    if (wp) { R.bd.g.worldToLocal(mt.copy(wb)).sub(R.slotAt[o.k].p).addScaledVector(R.slotAt[o.k].n, .05 + u * .12);
      if (mOn !== o.k) { mq.copy(mt).multiplyScalar(1.15); mv.set(0, 0, 0); mOn = o.k; lock = false; X.snd('asm.arm', { rate: 1.4, vol: .5 }); }
      for (let n = 3, h = Math.min(.05, dt) / 3; n--;) { mv.addScaledVector(mt, MAG.w * MAG.w * h).addScaledVector(mq, -MAG.w * MAG.w * h).multiplyScalar(Math.max(0, 1 - 2 * MAG.z * MAG.w * h)); mq.addScaledVector(mv, h); }
      if (obj) { const j = k * .012; obj.position.copy(R.slotAt[o.k].p).add(mq); obj.position.x += (Math.random() - .5) * j; obj.position.y += (Math.random() - .5) * j; wb.copy(R.slotAt[o.k].p).add(mq); R.bd.g.localToWorld(wb); } }
    else { mOn = o.k; if (drag && drag.im) { drag.pull = u ** MAG.pow; drag.sx = c.left + o.x * z; drag.sy = c.top + o.y * z; ghostAt(); } if (u >= 1) { X.feel && X.feel.tug(null); return; } }
    if (!X.feel) return; X.feel.arc(dt, wa, wb, k); X.feel.tug(wp ? mt.copy(R.slotAt[o.k].n) : null, k);
    zap -= dt; if (zap <= 0) { zap = .32 - k * .2 + Math.random() * .06; X.snd('asm.weld', { rate: 1.5 + k * .5 + Math.random() * .2, vol: .12 + k * .22 }); }
    if (!lock && u < .22) { lock = true; X.snd('asm.ratchet', { rate: 1.2, vol: .6 }); try { drag && drag.touch && navigator.vibrate && navigator.vibrate(12); } catch (e) {} } else if (lock && u > .45) { lock = false; X.snd('asm.lever', { rate: 1.3, vol: .5 }); }   // 다 들어가면 '착', 도로 빼면 '툭'
  }
  function release(quiet) { if (mOn == null) return; const w = typeof mOn === 'number'; mOn = null; lock = false; if (X.feel) { X.feel.tug(null); if (w && !quiet) X.feel.letGo(); } }
  function ghostAt() { const d = drag, z = UZ(), x = d.cx, y = d.cy, f = d.pull ?? 1; d.im.style.transform = `translate(${(d.sx == null ? x : d.sx + (x - d.sx) * f) / z}px,${(d.sy == null ? y : d.sy + (y - d.sy) * f) / z}px)`; }
  /** 화면 좌표에서 가장 가까운 자리. 고리나 글자판에서 reach 안이면 그 자리로 달라붙음 */
  function aimAt(cx, cy, reach) {
    const c = cv.getBoundingClientRect(), z = UZ(), x = (cx - c.left) / z, y = (cy - c.top) / z; let best = null, bd = 1e9;
    if (x >= 0 && y >= 0 && x <= c.width / z && y <= c.height / z) for (const o of B) { if (o.b.disabled) continue; const dx = Math.max(o.tx - x, 0, x - o.tx - o.w), dy = Math.max(o.ty - y, 0, y - o.ty - o.h), r = Math.hypot(o.x - x, o.y - y), near = drag && wide() ? 12 : 52, d = Math.min(r, reach * (.5 + .5 * Math.hypot(dx, dy) / near));   // 글자판 위나 바로 옆에 놓아도 그 자리로(손가락은 넉넉히). PC에서 카드를 끌 때는 자석 밀당이 풀리게 좁게
      const e = o === aim ? d / MAG.out - 6 : d; if (e < bd) { bd = e; best = o; } }
    if (bd > reach) best = null; bd = Math.max(0, bd); reach = Math.min(reach, 999); if (best) { mU = typeof best.k === 'number' ? bd / reach : Math.min(1, Math.hypot(best.x - x, best.y - y) / 170); cur = { x: cx, y: cy }; } else cur = null; target(best); return best;
  }

  const onTag = (cx, cy) => { const c = cv.getBoundingClientRect(), z = UZ(), x = (cx - c.left) / z, y = (cy - c.top) / z; return B.some(o => !o.b.disabled && x >= o.tx && x <= o.tx + o.w && y >= o.ty && y <= o.ty + o.h); };

  // ── 카드에서 끌기. 폰은 위로, PC와 태블릿은 아무 쪽(손가락이면 옆)으로 8칸 움직이면 집힘 ──
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) < 8) return; if (drag.touch && (wide() ? Math.abs(dx) < Math.abs(dy) : -dy < Math.abs(dx))) { drag = null; return; }
      drag.on = true; hold(drag.p); const im = document.createElement('img'); im.id = 'gGhost'; im.alt = ''; im.src = X.thumbOf(drag.p.name); document.body.appendChild(im); drag.im = im; X.snd('asm.arm'); }
    const lift = drag.touch && !onTag(e.clientX, e.clientY) ? 46 : 0;   // 손끝이 자리 글자판 위면 그 자리를 고른 것
    drag.at = aimAt(e.clientX, e.clientY - lift, drag.p.part === 'weapon' ? wide() ? MAG.reach : MAG.phone : 1e4); drag.cx = e.clientX; drag.cy = e.clientY - (drag.touch ? 46 : 0); if (!drag.at) drag.sx = drag.sy = null; ghostAt(); drag.im.classList.toggle('snap', !!drag.at && drag.p.part === 'weapon');   // 손가락은 부품을 가리므로 그림을 손끝 위에 띄움
  });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.on) return; d.im.remove(); noClick = performance.now(); if (e.type === 'pointerup' && d.at) mount(d.p, d.at.k); else drop(); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  addEventListener('keydown', e => { if (e.key === 'Escape' && held) { drop(); e.stopPropagation(); } });

  return {
    say(t) { if (held) say.textContent = t || TIP(); },
    put, mount, drop, hold, frame, aimAt, why, cant, get held() { return held; }, get dragging() { return !!drag && drag.on; }, tapped: () => performance.now() - noClick < 60,
    onRobot(q) { drop(); R = q; },
    /** 카드 누르기: 집기 ↔ 내려놓기. 이미 붙어 있는 하체·바디·관제 모듈은 집을 까닭이 없음 */
    pick(p, on, key) { if (held && held.move == null && held.p === p) return drop(); if (on && p.part !== 'weapon') return drop(); hold(p); X.snd('asm.arm'); if (key && B[0]) (B.find(o => !o.b.disabled) || B[0]).b.focus(); },
    down(e, p, on) { if (e.button > 0 || (on && p.part !== 'weapon')) return; drag = { id: e.pointerId, p, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }; },
    /** 붙은 무기를 다른 자리로: 그 자리에 무기가 있으면 서로 바꿈 */
    move(r, i, k) { fixSlots(r); const w = r.weps[i], j = slotIdx(r, k); if (j >= 0) { r.weps[j].slot = w.slot; delete r.weps[j].at; } w.slot = k; delete w.at; if (window.NEW3) NEW3.hands(r, BY, X.wepMax(r)); } };
}
