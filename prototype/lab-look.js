/* 시험장 둘러보기 (2026-12-25 윤호 "시험장에다 맵도 볼 수 있게 하면 어때"). 전투는 멈춰 두고 전장만 보며 크기 비교용 기체를 세워 봄.
   주소 lab.html?map=eulji&look=1 (cheong·station). 게임 화면이 부르는 곳은 assembly-3d.html frame3D의 LASTPRE.cam 하나. 설명은 docs/LAB.md */
const MECHS = [   // [열쇠, 이름, 하체, 바디, 관제 모듈, 무기들, 보스 겉모습]
  ['bi', '이족', '이족 하체', '로리카 바디', '중장갑 헤드', ['다총열 기관포', '다총열 기관포']],
  ['quad', '4족', '4족 하체', '로리카 바디', '정찰 헤드', ['컬버린 대구경 포']],
  ['track', '캐터필러', '캐터필러 하체', '로리카 바디', '중장갑 헤드', ['컬버린 대구경 포', '컬버린 대구경 포']],
  ['boss', '어둑시니', '캐터필러 하체', '로리카 바디', '정찰 헤드', ['컬버린 대구경 포', '4연장 미사일'], { legs: '어둑시니 궤도각', body: '어둑시니 흉갑', head: '어둑시니 투구', weps: ['어둑시니 궤도포', '어둑시니 발사구'] }],
];
const CSS = `
body.labLook #b3d .top,body.labLook #b3d .bot,body.labLook #b3d>.ords,body.labLook #b3ov,body.labLook #b3rnd,body.labLook #b3tell,body.labLook #b3end,body.labLook #b3pit,body.labLook #b3credit{visibility:hidden!important}
body.labLook #cutGate,body.labLook #labAnchor,body.labLook #labRing{display:none!important}
#lab.look #labBar{display:none}
#lookPad{position:absolute;inset:0;pointer-events:auto;touch-action:none;cursor:grab;display:none}#lookPad.drag{cursor:grabbing}#lab.look #lookPad{display:block}
#lab.open #lookPad{right:340px}body.land #lab.open #lookPad{right:min(340px,46vw)}
#lookBar{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);display:none;gap:5px;pointer-events:auto;white-space:nowrap;flex-wrap:wrap;justify-content:center;width:max-content;max-width:calc(100% - 16px)}
#lab.look #lookBar{display:flex}#lab.open #lookBar{left:calc((100% - 340px)/2);max-width:calc(100% - 356px)}body.land #lab.open #lookBar{left:calc((100% - min(340px,46vw))/2);max-width:calc(100% - min(340px,46vw) - 16px)}
#lookBar button{min-height:42px;margin:0}body.land #lab #lookBar button{min-height:44px;padding:0 9px;font-size:14px}
#lookBar span{align-self:center;color:#cfe0ee;text-shadow:0 1px 3px #000;padding:0 2px}
#lookTop{position:absolute;left:18px;top:12px;display:none;text-shadow:0 1px 4px #000}#lab.look #lookTop{display:block}#lookTop b{display:block;font-size:17px;color:#f2b134}#lookTop small{color:#cfe0ee;font-size:12px}#lookTop div{display:flex;gap:5px;margin-top:6px;pointer-events:auto;width:max-content}body.land #lab #lookTop button{min-height:44px}
#lab.look #labTag{top:auto;bottom:62px}body.land #lab.look #labTag{display:none}
#lookTags i{position:absolute;transform:translate(-50%,-100%);font-style:normal;padding:1px 7px;border:1px solid #2f4b66;border-radius:3px;background:rgba(9,18,31,.8);white-space:nowrap;font-size:12px}#lookTags i.sel{border-color:#f2b134;color:#f2b134}
#lookTags{display:none}#lab.look #lookTags{display:block}`;

export function setupLook({ RA, SIM, P3, buildOf, specOf, partsOf, ui, msg, name, spots, fight, fields, go, now }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const cities = [...new Set(fields.map(f => f.city))];
  const box = document.createElement('div'); box.innerHTML = `<div id="lookPad"></div><div id="lookTags"></div><div id="lookTop"><b></b><small></small><div class="fs">${cities.length > 1 ? `<select>${cities.map(c => `<option>${c}</option>`).join('')}</select>` : ''}${fields.map((f, i) => `<button data-f="${i}">${f.short}</button>`).join('')}</div></div><div id="lookBar"><button data-k="all">전체 보기</button><button data-k="cam">전투 카메라로</button>${MECHS.map(m => `<button data-k="m:${m[0]}">${m[1]}</button>`).join('')}<button data-k="menu">전장 고르기</button><button data-k="fight" class="go">여기서 싸우기</button></div>`;
  ui.prepend(...box.childNodes);
  const $ = s => ui.querySelector(s), pad = $('#lookPad'), tags = $('#lookTags'), touch = matchMedia('(pointer:coarse)').matches;
  const want = new Set(MECHS.map(m => m[0])), placed = new Map();   // want = 세워 둘 기체, placed = 지금 전장에 서 있는 것
  const FOV = 42; let on = false, field = null, sel = null, view = null, adding = false, home = null;   // view = null이면 전투 카메라 그대로
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), k = RA.SC3;
  const recipe = m => ({ legs: m[2], body: m[3], head: m[4], weps: m[5].map(n => ({ name: n, ammo: '철갑탄' })), ...(m[6] ? { look: m[6], tall: 14.5, grade: 5 } : {}) });

  /* 빈자리: 바라던 자리에서 가까운 순서로, 엄폐물·다른 기체와 안 겹치는 곳(전투 좌표 m) */
  function free(S, x, y, r, own) {
    const C = SIM.C, ok = (x, y) => x > r && y > r && x < C.arena - r && y < C.depth - r
      && !S.covers.some(c => c.hp > 0 && Math.hypot(Math.max(0, Math.abs(x - c.x) - (c.w || c.r * 2) / 2), Math.max(0, Math.abs(y - c.y) - (c.d || c.r * 2) / 2)) < r)
      && ![...placed].some(([id, p]) => id !== own && Math.hypot(x - p.S.x, y - p.S.y) < r + p.r + 1);
    for (let d = 0; d < 60; d += 2) for (let i = 0, n = d ? 16 : 1; i < n; i++) { const a = i / n * Math.PI * 2, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d; if (ok(u, v)) return [u, v]; }
    return [x, y];
  }
  async function sync() {   // 단추 상태(want)와 전장(placed)을 맞춤
    if (adding || !on || !RA.B3 || !RA.B3.S) return; adding = true;
    try {
      const b = RA.B3;
      if (field !== b) { placed.clear(); field = b; sel = null; home = null; }
      for (const [id, p] of placed) if (!want.has(id)) { RA.drop3(p.R); placed.delete(id); if (sel === id) sel = null; }
      for (const m of MECHS) if (want.has(m[0]) && !placed.has(m[0])) {
        const r = recipe(m), need = partsOf(r); if (m[6] && !P3.by[m[6].body]) continue;
        await P3.needToon(need); if (!on || RA.B3 !== b) return;
        const build = buildOf(r), S = SIM.create(build, build, 1, { map: b.mapKey, quick: true }).A, R = RA.add3({ ...specOf(r), team: m[6] ? 'B' : 'A', ...(m[6] ? { livery: 'enemy3' } : {}) });
        Object.assign(R, { dead3: false, pose: null, dx: 0, dz: 0, dropY: 0, eyeK: 1 }); R.kb.set(0, 0, 0); if (R.hfx) R.hfx.U.hxF.value.set(0, 0, 0, 0);   // 맞은 자국 덧칠(hit-fx.js)은 싸우는 둘만 매 장 고쳐 주므로 처음 값(검정 덮기)을 비움
        R.mirror.rotation.y = 0; R.mirror.updateMatrixWorld(true);
        const V = b.cam.position.constructor, bb = { lo: 1e9, hi: -1e9, w: 0 }, v = new V(); R.root.traverse(o => { if (o.isMesh && o.geometry && o.geometry.attributes.position && o.visible) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const g = o.geometry.boundingBox; for (let i = 0; i < 8; i++) { v.set(i & 1 ? g.max.x : g.min.x, i & 2 ? g.max.y : g.min.y, i & 4 ? g.max.z : g.min.z).applyMatrix4(o.matrixWorld); bb.lo = Math.min(bb.lo, v.y); bb.hi = Math.max(bb.hi, v.y); } } });
        const p = { m, R, S, r: m[6] ? 6 : 4.5, h: (bb.hi - bb.lo) / k }, at = spots(b.S, MECHS.indexOf(m)), [x, y] = free(b.S, at[0], at[1], p.r, m[0]);
        Object.assign(S, { x, y, moving: false }); S.hL = S.hT = Math.PI / 2;   // 카메라가 있는 남쪽을 봄
        placed.set(m[0], p);
      }
    } catch (e) { console.error(e); msg('기체를 세우지 못했습니다: ' + (e.message || e), 4); } finally { adding = false; marks(); }
  }
  /* 전장 전체가 한 화면에 들어오는 높은 시점(열 때 기본) */
  function whole() {
    const b = RA.B3, q = b && b.cam.aspect || 1.8, t = Math.tan(FOV * Math.PI / 360), W = SIM.C.arena * k, H = SIM.C.depth * k, el = .95;
    return { x: 0, y: 0, z: H * .04, d: Math.min(205 * k, Math.max((W / 2 + 4) / (t * q) + H * .22, H * .62 / t)), az: 0, el };
  }
  function marks() { const at = now(); ui.querySelectorAll('#lookTop [data-f]').forEach((b, i) => { b.classList.toggle('on', at === fields[i]); b.hidden = !!at && fields[i].city !== at.city; }); if (at && cities.length > 1) $('#lookTop select').value = at.city; for (const b of ui.querySelectorAll('#lookBar [data-k^="m:"]')) b.classList.toggle('on', want.has(b.dataset.k.slice(2))); $('#lookBar [data-k=cam]').classList.toggle('on', !view); }

  /* 매 장 카메라 자리. null이면 전투 카메라(건물 비우기까지 전투와 같음) */
  function cam(b, ov, dt) {
    if (!on) return ov; const V = b.cam.position.constructor;
    if (field !== b) sync();
    b.stop = 1; b.shake = 0; for (const w of ['A', 'B']) b.R[w].mirror.visible = b.R[w].shadow.visible = false;   // 계산은 세워 두고 싸우는 둘은 감춤. 비·물·연기는 계속 움직임
    for (const p of placed.values()) RA.stand3(p.R, p.S, 0, dt);
    if (b.cine) b.cine.skip = true;
    if (view === 'all') { view = whole(); marks(); }
    if (!view) {   // 전투 카메라가 따라가는 두 자리를 세워 둔 기체들의 양 끝으로 잠깐 옮김(나올 때 되돌림)
      home = home || { S: b.S, at: ['A', 'B'].map(w => [b.S[w].x, b.S[w].y]) }; const L = [...placed.values()].map(p => [p.S.x, p.S.y]).sort((a, c) => a[0] - c[0]);
      if (L.length) ['A', 'B'].forEach((w, i) => { const q = L[i ? L.length - 1 : 0], [x, z] = RA.w3(...q); b.S[w].x = q[0]; b.S[w].y = q[1]; b.R[w].mirror.position.set(x, 0, z); });
      return null;
    }
    const c = Math.cos(view.el), pos = new V(view.x + Math.sin(view.az) * c * view.d, view.y + Math.sin(view.el) * view.d, view.z + Math.cos(view.az) * c * view.d);
    pos.x = cl(pos.x, -185 * k, 185 * k); pos.y = cl(pos.y, .6 * k, 170 * k); pos.z = cl(pos.z, -145 * k, 250 * k);   // 이 밖에서는 안 보이는 면을 덜어 낸 건물(splitMap3)의 뒤가 비어 보임
    if (b.cam.fov !== FOV) { b.cam.fov = FOV; b.cam.updateProjectionMatrix(); }
    if (b.map && b.map.setBlock) b.map.setBlock(pos, [], dt);
    return { pos, look: new V(view.x, view.y, view.z), look3: true, free: true };
  }
  function drawTags() {
    requestAnimationFrame(drawTags); const b = RA.B3; if (!on || !b || field !== b) { if (tags.firstChild) tags.textContent = ''; return; }
    const cv = b.ren.domElement, q = cv.getBoundingClientRect(); while (tags.children.length > placed.size) tags.lastChild.remove(); while (tags.children.length < placed.size) tags.append(document.createElement('i'));
    let i = 0; for (const [id, p] of placed) { const e = tags.children[i++], v = p.R.mirror.position.clone(); v.y += (p.h + .8) * k; v.project(b.cam); const t = view && view.d > 110 * k ? p.m[1] : `${p.m[1]} · 높이 ${p.h.toFixed(1)}m`;   /* 멀리서는 이름만(글자가 겹침) */ if (e.textContent !== t) e.textContent = t; e.className = sel === id ? 'sel' : ''; e.style.display = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1 ? '' : 'none'; e.style.left = q.left + (v.x + 1) / 2 * q.width + 'px'; e.style.top = q.top + (1 - v.y) / 2 * q.height + 'px'; }
  }
  drawTags();

  /* 손: 한 손가락·왼쪽 끌기 = 돌리기, 두 손가락·오른쪽 끌기 = 옮기기, 벌리기·휠 = 당기기, 짧게 누르기 = 기체 고르기·옮기기 */
  function take() {   // 전투 카메라에서 이어받기: 지금 보이는 구도 그대로 시작
    if (view === 'all') view = whole(); if (view || !RA.B3) return; const c = RA.B3.cam, V = c.position.constructor, f = new V(); c.getWorldDirection(f); const d = f.y < -.05 ? Math.min((c.position.y - 1.5 * k) / -f.y, 90 * k) : 40 * k, t = c.position.clone().addScaledVector(f, d);
    view = { x: t.x, y: t.y, z: t.z, d, az: Math.atan2(-f.x, -f.z), el: Math.asin(cl(-f.y, -1, 1)) }; marks();
  }
  const turn = (dx, dy) => { take(); view.az -= dx * .005; view.el = cl(view.el + dy * .004, -.25, 1.5); };
  const pan = (dx, dy) => { take(); const s = 2 * view.d * Math.tan(RA.B3.cam.fov * Math.PI / 360) / pad.clientHeight, c = Math.cos(view.az), n = Math.sin(view.az); view.x = cl(view.x - (dx * c + dy * n) * s, -130 * k, 130 * k); view.z = cl(view.z - (-dx * n + dy * c) * s, -110 * k, 90 * k); };
  const zoom = f => { take(); view.d = cl(view.d * f, 9 * k, 200 * k); };
  function ground(px, py) { const b = RA.B3, q = b.ren.domElement.getBoundingClientRect(), V = b.cam.position.constructor, p = new V((px - q.left) / q.width * 2 - 1, 1 - (py - q.top) / q.height * 2, .5).unproject(b.cam).sub(b.cam.position); if (p.y > -1e-3) return null; const t = -b.cam.position.y / p.y; return [(b.cam.position.x + p.x * t) / k + SIM.C.arena / 2, (b.cam.position.z + p.z * t) / k + SIM.C.depth / 2]; }
  function tap(px, py) {
    const b = RA.B3; if (!b || field !== b) return; let best = null, bd = 1e9; const q = b.ren.domElement.getBoundingClientRect();
    for (const [id, p] of placed) { const at = h => { const v = p.R.mirror.position.clone(); v.y += h * k; v.project(b.cam); return [q.left + (v.x + 1) / 2 * q.width, q.top + (1 - v.y) / 2 * q.height, v.z]; }, a = at(0), c = at(p.h), H = Math.abs(a[1] - c[1]); if (a[2] < 1 && py < a[1] + 8 && py > c[1] - 24 && Math.abs(px - (a[0] + c[0]) / 2) < H * .45 + 6 && a[2] < bd) { bd = a[2]; best = id; } }
    if (best) { sel = sel === best ? null : best; if (sel) msg(`${placed.get(sel).m[1]}: 세울 땅을 ${touch ? '눌러' : '클릭해'} 주세요`, 4); return; }
    if (!sel) return; const g = ground(px, py), p = placed.get(sel); if (!g || g[0] < 0 || g[1] < 0 || g[0] > SIM.C.arena || g[1] > SIM.C.depth) return msg('전장 밖에는 세울 수 없습니다', 2);
    p.S.x = g[0]; p.S.y = g[1]; msg('');   // 건물에 겹쳐도 누른 자리에 그대로 세움(들어가는지 보려는 것이라)
  }
  const pts = new Map(); let moved = 0, multi = false;
  pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('pointerdown', e => { try { pad.setPointerCapture(e.pointerId); } catch (_) {} if (!pts.size) { moved = 0; multi = false; } pts.set(e.pointerId, [e.clientX, e.clientY, e.button === 2 || e.button === 1 || e.shiftKey]); if (pts.size > 1) multi = true; pad.classList.add('drag'); });
  pad.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p || !RA.B3) return; const dx = e.clientX - p[0], dy = e.clientY - p[1];
    if (pts.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved > 6) (p[2] ? pan : multi ? () => {} : turn)(dx, dy); p[0] = e.clientX; p[1] = e.clientY; return; }
    const [a, b] = [...pts.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); p[0] = e.clientX; p[1] = e.clientY; const d1 = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0 > 5 && d1 > 5) zoom(d0 / d1); pan(dx / 2, dy / 2);
  });
  const up = e => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (!pts.size) { pad.classList.remove('drag'); if (p && e.type === 'pointerup' && moved <= 6 && !multi && !p[2]) tap(e.clientX, e.clientY); } };
  pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
  pad.addEventListener('wheel', e => { e.preventDefault(); if (RA.B3) zoom(Math.exp(cl(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * .0008)); }, { passive: false });
  $('#lookBar').onclick = e => { const b = e.target.closest('button'); if (!b) return; const q = b.dataset.k; b.blur();
    if (q === 'all') view = 'all'; else if (q === 'cam') view = null; else if (q === 'fight') fight(); else if (q === 'menu') ui.dispatchEvent(new CustomEvent('lookmenu')); else { const id = q.slice(2); want.has(id) ? want.delete(id) : want.add(id); sync(); } marks(); };

  $('#lookTop').onchange = e => { const f = fields.find(f => f.city === e.target.value); e.target.blur(); if (f) { view = 'all'; go(f); } };
  $('#lookTop').onclick = e => { const b = e.target.closest('button'); if (b) { b.blur(); view = 'all'; go(fields[+b.dataset.f]); } };

  function set(v) {
    if (v === on) { title(); return; } on = v; ui.classList.toggle('look', v); document.body.classList.toggle('labLook', v); view = v ? 'all' : null; sel = null; pts.clear();
    const b = RA.B3; if (!v && b && b.S) { for (const p of placed.values()) if (field === b) RA.drop3(p.R); placed.clear(); field = null; b.stop = 0; if (home && home.S === b.S) ['A', 'B'].forEach((w, i) => { [b.S[w].x, b.S[w].y] = home.at[i]; }); home = null; for (const w of ['A', 'B']) b.R[w].mirror.visible = b.R[w].shadow.visible = true; }
    title();
  }
  function title() { marks(); $('#lookTop b').textContent = name(); $('#lookTop small').textContent = touch ? '한 손가락 돌리기 · 두 손가락 옮기기·당기기 · 기체를 누르고 땅을 누르면 옮김' : '끌기 돌리기 · 오른쪽 끌기 옮기기 · 휠 당기기 · 기체를 클릭하고 땅을 클릭하면 옮김'; }
  return { set, cam, title, name, get on() { return on; }, placed, get view() { return view; }, set view(v) { view = v; } };
}
