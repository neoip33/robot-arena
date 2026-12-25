/* 새 인벤토리 화면(3탄, 주소 &inv=2). 2026-12-25 총괄 안, 윤호가 지금 화면과 번갈아 보고 정함. 기본은 꺼짐.
   - 부품을 작은 칸으로 모두 한눈에 펼치고, 무게와 "달면 초과"를 고르기 전에 칸마다 보여 줌
   - 위쪽 자리 줄(오른팔, 왼팔, 등…)에서 자리를 누르면 그 자리의 무기와 비교. 안 누르면 알맞은 자리를 알아서 고름
   - 아래 비교판: 마우스를 올리거나 누른 부품과 지금 달린 것의 차이, 하중 변화, 달기 단추
   - 되돌리기, 종류별 거르기와 정렬
   끌어 붙이기·자석·빛나는 자리는 garage-mount.js 그대로 씀. 칸은 .g-pc를 그대로 써서 안내(garage-guide.js)와 집은 표시도 같이 돌아감.
   주소에 &inv=가 있을 때만 켜지고(&inv=1은 예전 화면으로 시작), 위쪽 단추로 그 자리에서 번갈아 볼 수 있음. 예비 칸(loot.js)도 INV2.on을 읽음 */
import { SLOT, slotOf, slotIdx } from './garage-mount.js';

const Q = /[?&]inv=(\d)/.exec(location.search);
export const INV2 = window.INV2 = window.INV2 || { has: !!Q && !!window.S3, on: !!Q && Q[1] === '2' && !!window.S3 };

const KIND = [['all', '전체'], ['gun', '사격'], ['chem', '화학'], ['melee', '근접'], ['shield', '방패']], FAM = { 소구경: 'gun', 대구경: 'gun', 미사일: 'gun', 화학: 'chem', 근접: 'melee', 방패: 'shield' }, ORDER = ['소구경', '대구경', '미사일', '화학', '근접', '방패'];
const SORT = [['kind', '종류별'], ['light', '가벼운 순'], ['dps', '초당 피해 순'], ['star', '등급 높은 순']];
const short = n => n.replace('다총열 ', '').replace(/ (대구경 포|화학 분사기|분사포|하체|바디)$/, '');

const CSS = `
body.inv2 #gGuide:not(.do):not(.warn):not(.see){display:none}body.inv2 #gHint{display:none!important}
#gBay,#gFil{display:none}
body.inv2 .g-side{display:flex!important;flex-direction:column;overflow:hidden!important}body.inv2 .g-side>*{flex:none}
body.inv2.i2w #gBay{display:grid;grid-template-columns:repeat(var(--n,4),1fr);gap:6px;padding:10px 12px 8px}
#garage #gBay button{position:relative;min-width:0;height:48px;padding:5px 8px;border:1px solid #2c4a63;border-radius:6px;background:rgba(12,22,33,.9);text-align:left;color:#e3ecf4;font:600 12.5px/1.25 'IBM Plex Sans KR',sans-serif;overflow:hidden}
#gBay small{display:block;font-weight:400;font-size:12px;line-height:16px;color:#9db1c3;white-space:nowrap}#gBay b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#garage #gBay button.no{border-style:dashed;color:#9db1c3}#garage #gBay button.t{border-color:#f2b134;box-shadow:inset 0 0 0 1px #f2b134}#gBay button.t small{color:#f2b134}#garage #gBay button:hover{border-color:#7fe8ff}#gBay button:focus-visible{outline:2px solid #7fe8ff;outline-offset:1px}
#gBay p{grid-column:1/-1;margin:0;font-size:12.5px;line-height:17px;color:#9db1c3}#gBay p b{display:inline;color:#e3ecf4}body.land #gBay p:not(.x){display:none}
body.inv2.i2w #gFil{display:flex;align-items:center;gap:4px;padding:0 12px 8px}
#garage #gFil button{min-height:32px;padding:0 9px;border:1px solid transparent;border-radius:5px;background:none;color:#9db1c3;font:500 13px 'IBM Plex Sans KR',sans-serif;white-space:nowrap}#gFil button small{margin-left:4px;font:12px 'Orbit',sans-serif}#garage #gFil button.on{border-color:#7fe8ff;color:#e3f8ff;background:rgba(127,232,255,.1)}#garage #gFil button:hover{color:#e3ecf4}
#gFil select{margin-left:auto;min-height:32px;padding:0 6px;border:1px solid #2c4a63;border-radius:5px;background:#0c1621;color:#c5d8e6;font:500 13px 'IBM Plex Sans KR',sans-serif}#gFil :focus-visible{outline:2px solid #7fe8ff}
body.inv2.slice #gList.i2{flex:1 1 0;display:grid;min-height:70px;overflow-y:auto;overscroll-behavior:contain;gap:6px;padding:2px 12px 8px;grid-auto-rows:minmax(64px,112px);align-content:start;touch-action:pan-y}
body.inv2 #gList.i2.w{grid-template-columns:repeat(4,1fr)}body.inv2 #gList.i2:not(.w){grid-template-columns:repeat(3,1fr);grid-auto-rows:minmax(112px,210px);padding-top:10px}
body.inv2 #gList.i2 .g-pc{display:flex;flex-direction:column;min-width:0;padding:0;border-radius:6px;flex:none}
body.inv2 #gList.i2 .im{position:relative;flex:1 1 0;min-height:0;height:auto!important;overflow:hidden}body.inv2 #gList.i2 .im img{position:absolute;left:6%;top:6%;width:88%!important;height:88%!important;margin:0!important;object-fit:contain}
body.inv2 #gList.i2 .bd{flex:none;padding:0 7px 5px}body.inv2 #gList.i2 h4{display:block;font-size:12.5px;line-height:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gList.i2 .wt{display:flex;justify-content:space-between;gap:4px;font-size:12px;line-height:16px;color:#9db1c3;white-space:nowrap}#gList.i2 .wt b{font-weight:600;color:#ff8a7c}#gList.i2 .wt em{position:absolute;right:6px;top:3px;font:normal 12px/16px 'Orbit',sans-serif;color:#f2b134;text-shadow:0 0 4px #06101a}#gList.i2 .g-pc.lock .im::after{width:16px;height:16px;right:auto;left:6px;top:5px}#gList.i2 .g-pc.lock .wt{color:#ff8a7c}
#gList.i2 .cnt{position:absolute;left:0;top:0;z-index:1;padding:0 7px;border-radius:0 0 6px 0;background:#7fe8ff;color:#06121a;font:700 12px/18px 'IBM Plex Sans KR',sans-serif}#gList.i2 .g-pc.over:not(.on):not(.sel){border-color:rgba(255,106,90,.5)}#gList.i2 .say{display:none}
body.inv2 #gEq{border-top:1px solid rgba(44,74,99,.5);padding:8px 12px;max-height:none}body.inv2.i2w #gEq{display:none}body.inv2.i2w.i2b #gEq{display:block;order:9;border:0;padding:0 14px 12px}body.inv2.i2w.i2b #gEq>*{display:none}body.inv2.i2w.i2b #gEq>.now{display:flex}body.inv2 #gEq .cur>b{display:none}
body.inv2 #gDet{display:flex;flex-direction:column;gap:7px;margin:0;padding:10px 14px 12px;border-top:1px solid #2c4a63;background:rgba(9,16,25,.75);font-size:13px;line-height:1.45}
#gDet .hd{display:flex;align-items:baseline;gap:7px}#gDet .hd h5{margin:0;font-size:16px;line-height:1.25;color:#fff;font-weight:600;white-space:nowrap}#gDet .hd em{font:normal 13px 'Orbit',sans-serif;color:#f2b134}#gDet .hd span{margin-left:auto;font-size:12.5px;color:#9db1c3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.inv2 #gDet .st{padding:0;border:0;background:none;display:grid;grid-template-columns:repeat(4,1fr);gap:4px 10px}#gDet .st div{white-space:nowrap}#gDet .st small{display:block;font-size:12px;line-height:16px;color:#9db1c3}#gDet .st b{font:400 15px/20px 'Orbit',sans-serif;color:#e3ecf4}#gDet .st i{margin-left:4px;font:normal 12px 'Orbit',sans-serif}#gDet .st .up{color:#5fd39a}#gDet .st .dn{color:#ff8a7c}
#gDet .tx{color:#c5d8e6}#gDet .tx.bad{color:#ff9c90}#gDet .tx .am{display:flex;gap:4px}#gDet .am i{padding:0 7px;border:1px solid var(--c);border-radius:3px;color:var(--c);font:600 12px/20px 'IBM Plex Sans KR',sans-serif;cursor:help}
#gDet .go2{display:flex;align-items:center;gap:12px}#gDet .ld2{flex:1;min-width:0;font-size:12.5px;color:#c5d8e6;white-space:nowrap}#gDet .ld2 span{float:right}#gDet .ld2 b{font:400 14px 'Orbit',sans-serif;color:#e3ecf4}#gDet .ld2 p{position:relative;height:6px;margin:5px 0 0;border-radius:3px;background:#1c2c3c;overflow:hidden}#gDet .ld2 p i{position:absolute;top:0;bottom:0;background:#7fe8ff}#gDet .ld2 p i.a{background:#f2b134}#gDet .ld2 p i.m{background:#2f7f73}#gDet .ld2.bad p i.a{background:#ff5a4a}#gDet .ld2.bad p i:only-child{background:#ff5a4a}#gDet .ld2.bad{color:#ff9c90}#gDet .ld2.bad b{color:#ff8a7c}
#garage #gDet .go2 button{flex:none;min-width:148px;min-height:42px;padding:0 14px;border:0;border-radius:6px;background:#f2b134;color:#14100a;font:700 14px 'IBM Plex Sans KR',sans-serif;cursor:pointer}#garage #gDet .go2 button:disabled{background:#1c2c3c;color:#9db1c3;cursor:default;font-weight:500}#gDet .go2 button:focus-visible{outline:2px solid #fff;outline-offset:2px}
body.inv2:not(.land) .g-stats .load .sum{display:none}
#garage #gInvT{min-height:40px;margin-left:auto;padding:0 12px;border:1px solid #7fe8ff;border-radius:6px;background:none;color:#bff2ff;font:600 13px 'IBM Plex Sans KR',sans-serif;white-space:nowrap}#gInvT+#gHome{margin-left:0!important}
#gUndo[hidden],#gAsk[hidden]{display:none!important}
/* 폰 가로: 화면이 약 0.84배로 줄어 보이므로 글자와 단추를 그만큼 크게 */
body.inv2.land #gBay{padding:6px 10px!important;gap:5px!important}body.inv2.land #garage #gBay button{height:46px;padding:2px 8px;font-size:14px}body.land #gBay small{font-size:13px;line-height:16px}
body.inv2.land #gFil{padding:0 10px 5px!important}body.land #garage #gFil button,body.land #gFil select{min-height:40px;font-size:14px}body.land #garage #gFil button{padding:0 8px}body.land #gFil button small{display:none}
body.inv2.land.slice #gList.i2{padding:0 10px 5px;gap:5px;min-height:40px;grid-auto-rows:64px}body.inv2.land.i2b #gDet .go2{display:none}body.inv2.land #gGuide{padding:5px 10px;font-size:13px;line-height:1.35}body.inv2.land.i2few #gFil{display:none!important}body.inv2.land #gList.i2.w{grid-template-columns:repeat(5,1fr)}body.inv2.land #gList.i2:not(.w){grid-auto-rows:104px;padding-top:6px;flex:0 0 auto}body.inv2.land #gList.i2 h4{font-size:13px;line-height:16px}body.inv2.land #gList.i2 .bd{padding:0 6px 3px}body.inv2.land #gList.i2 .wt{font-size:13px;line-height:15px}
body.inv2.land #gDet{padding:6px 12px 8px;gap:4px;font-size:13.5px}body.land #gDet .hd span,body.land #gDet .st small{font-size:13px}body.land #gDet .st i{font-size:13px}body.land #gDet .ld2{font-size:13.5px}body.inv2.land #gDet .tx{display:none}body.inv2.land #gDet .tx.bad,body.inv2.land:not(.i2w):not(.i2h) #gDet .tx{display:block}body.inv2.land.i2h #gEq .g-hint{display:none}body.land #garage #gDet .go2 button{min-height:46px;font-size:15px}
body.inv2.land.i2w #gDet .hd span{margin-left:auto}body.inv2.land.slice #gEq{padding:6px 10px;max-height:none;flex-wrap:wrap}body.inv2.land.i2b #gEq{padding:0 10px 8px!important}`;

/** C = garage-slice.js가 넘기는 도구 묶음. 돌려주는 list(칸)이 false면 예전 목록을 그림 */
export function inv2(C) {
  const { X, MU, GD, rec, clone, load, ROWS, f1, wide, maxW, strain } = C, { S, BY, P3 } = X, $ = id => document.getElementById(id), B = document.body, el = (id, tag = 'div') => Object.assign(document.createElement(tag), { id });
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const bay = el('gBay'), fil = el('gFil'); $('gEq').before(bay); $('gList').before(fil);
  let tab = '', pick = null, hov = null, kind = 'all', sort = 'kind', cur = -1;   // pick = 손으로 고른 자리(없으면 알아서), hov = 마우스를 올린 부품

  // ── 위쪽 단추: 번갈아 보기, 되돌리기, 안내 ──
  const sw = el('gInvT', 'button'); $('gHome').before(sw); sw.onclick = () => { if (MU.held) MU.drop(); INV2.on = !INV2.on; X.snd('ui.click'); X.renderAll(); };
  const undoB = el('gUndo', 'button'), ask = el('gAsk', 'button'); undoB.textContent = '↶ 되돌리기'; ask.textContent = '안내'; ask.onclick = () => GD.open(); setTimeout(() => { const b = $('gArmBox'); if (b) b.prepend(undoB, ask); });

  // ── 되돌리기: 편성이 바뀔 때마다 앞 모습을 쌓음. 회수품이 오간 뒤에는 부품이 사라지거나 늘지 않게 비움 ──
  let hist = [], last = null, sig = ''; const say = () => { undoB.hidden = !INV2.on || !hist.length; ask.hidden = !INV2.on; };
  function note() { const t = JSON.stringify(S.team), g = JSON.stringify([!!S.base, S.spare || 0]); if (last == null || g !== sig) hist = []; else if (t !== last) { hist.push(last); if (hist.length > 30) hist.shift(); } last = t; sig = g; say(); }
  undoB.onclick = () => { if (!hist.length) return; MU.drop(); const T = JSON.parse(hist.pop()), i = T.findIndex((r, n) => JSON.stringify(r) !== JSON.stringify(S.team[n])); T.forEach((r, n) => { S.team[n] = r; }); if (i >= 0) S.cur = i; last = JSON.stringify(S.team); pick = null; B.classList.remove('i2b'); X.snd('asm.arm'); X.save(); X.renderAll(); };

  // ── 어느 자리에 달지 ──
  const two = p => !!(window.NEW3 && NEW3.two(p)), slots = r => Array.from({ length: maxW(r) }, (_, k) => k), at = (r, k) => { const i = slotIdx(r, k); return i < 0 ? null : r.weps[i]; };
  const withPart = (r, p, k) => { const n = clone(r); MU.put(n, p, k); return n; };
  /** { k: 자리, no: 못 다는 까닭, same: 이미 그것, l: 달았을 때 하중 }. 고른 자리가 없으면 적재량 안에 드는 빈자리 → 바꾸면 드는 자리 → 빈자리 → 덜 넘치는 자리 */
  function aimFor(r, p) {
    if (p.part !== 'weapon') return { k: p.part, same: r[p.part] === p.name, l: load(withPart(r, p, p.part)) };
    if (X.noSwing(r, p.name)) return { k: 0, no: MU.cant(p.name)[0], l: load(r) };
    const see = k => { const w = at(r, k), no = MU.why(r, p, k), same = !!w && w.name === p.name; return { k, no, same, empty: !w, l: same || no ? load(r) : load(withPart(r, p, k)) }; };
    if (pick != null && pick < maxW(r)) return see(two(p) ? 0 : pick);
    const L = (two(p) ? [0] : slots(r)).map(see), ok = L.filter(o => !o.no && !o.same), v = o => (o.l.over > 0 ? 2 : 0) + (o.empty ? 0 : 1);
    return ok.sort((a, b) => v(a) - v(b) || (a.l.over > 0 ? a.l.over - b.l.over : 0) || a.k - b.k)[0] || L.find(o => o.same) || L[0];
  }
  const where = (p, k) => typeof k !== 'number' ? '' : two(p) ? '두 팔' : SLOT[k];

  // ── 자리 줄 ──
  function drawBay(r) {
    bay.style.setProperty('--n', maxW(r) > 4 ? 6 : 4); bay.innerHTML = ''; const h2 = r.weps.some(w => two(BY[w.name]));
    for (const k of slots(r)) { const w = at(r, k), b = document.createElement('button'), i = slotIdx(r, k), hand = h2 && k === 1; b.type = 'button'; b.dataset.k = k; b.className = (w ? '' : 'no') + (pick === k ? ' t' : '');
      b.innerHTML = `<small>${w && two(BY[w.name]) ? '두 팔' : SLOT[k]}</small><b>${w ? short(w.name) : hand ? '함께 쥠' : '비어 있음'}</b>`; b.setAttribute('aria-pressed', pick === k); b.title = w ? '눌러서 탄을 고르거나 떼기, 이 자리와 비교하기' : '눌러서 이 자리에 달 무기 고르기';
      b.onclick = () => { MU.drop(); const off = pick === k; pick = off ? null : k; hov = null; B.classList.toggle('i2b', !off && i >= 0); X.snd('ui.click'); list(tab); }; bay.appendChild(b); }
    fire();
  }
  /** 자리 줄 아래 한 줄: 한 번에 쏘는 무기 수(글은 garage.js fireSay). 폰에서는 다 못 쏠 때만 */
  function fire() { const f = $('gFireN'); let p = bay.querySelector('p'); if (!f) { if (p) p.remove(); return; } if (!p) bay.appendChild(p = document.createElement('p')); p.innerHTML = f.innerHTML; p.classList.toggle('x', /나머지/.test(f.textContent)); }
  /** renderEquip 뒤: 고른 자리의 무기 줄(탄, 떼기)만 보이게 */
  function equip(box) { note(); if (!INV2.on || !wide()) return; const r = rec(), i = pick == null ? -1 : slotIdx(r, pick); fire(); [...box.querySelectorAll('.cur')].forEach((d, n) => { d.classList.toggle('now', n === i); const x = d.querySelector('button[title="떼기"]'); if (x) { x.textContent = '떼기'; x.style.marginLeft = 'auto'; x.style.padding = '0 14px'; } }); }

  // ── 거르기와 정렬 ──
  const kOf = p => FAM[p.family] || 'gun';
  function drawFil(ps) {
    fil.innerHTML = ''; for (const [k, t] of KIND) { const n = k === 'all' ? ps.length : ps.filter(p => kOf(p) === k).length; if (!n) continue; const b = document.createElement('button'); b.type = 'button'; b.dataset.f = k; b.innerHTML = `${t}<small>${n}</small>`; b.className = kind === k ? 'on' : ''; b.setAttribute('aria-pressed', kind === k); b.onclick = () => { MU.drop(); kind = k; hov = null; list(tab); }; fil.appendChild(b); }
    const s = document.createElement('select'); s.setAttribute('aria-label', '정렬'); s.innerHTML = SORT.map(([k, t]) => `<option value="${k}"${k === sort ? ' selected' : ''}>${t}</option>`).join(''); s.onchange = () => { sort = s.value; list(tab); }; fil.appendChild(s);
  }
  const wt = p => p.stats.무게 || 0, power = p => p.family === '방패' ? 0 : C.dps(p), byKind = (a, b) => ORDER.indexOf(a.family) - ORDER.indexOf(b.family) || wt(a) - wt(b);
  const arrange = ps => [...ps].sort({ kind: byKind, light: (a, b) => wt(a) - wt(b), dps: (a, b) => power(b) - power(a), star: (a, b) => b.star - a.star || byKind(a, b) }[sort]);

  // 무기는 가늘어 네모 그림 가운데 조그맣게 찍힘: 빈 둘레를 잘라 칸에 꽉 차게(그림마다 한 번만)
  const CUT = new Map();
  function trim(im) {
    const src = im.src; if (!im.naturalWidth || im.classList.contains('wait') || src === im.dataset.cut) return; let u = CUT.get(src);
    if (!u) { const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return; const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height); u = o.toDataURL(); CUT.set(src, u); }
    im.dataset.cut = u; im.src = u;
  }

  // ── 부품 칸 ──
  function list(t) {
    const box = $('gList'), on = INV2.on && wide(); note(); sw.textContent = INV2.on ? '예전 화면 보기' : '새 화면 보기'; B.classList.toggle('inv2', on);
    if (!on) { if (tab) { tab = ''; B.classList.remove('i2w', 'i2b', 'i2h', 'i2few'); box.className = 'g-list'; } return false; }
    const r = rec(), w = t === 'weapon', top = tab === t && cur === S.cur ? box.scrollTop : 0; if (tab !== t || cur !== S.cur) { pick = null; hov = null; } if (pick != null && pick >= maxW(r)) pick = null; tab = t; cur = S.cur;
    B.classList.toggle('i2w', w); B.classList.toggle('i2h', t === 'head'); if (!w || pick == null || slotIdx(r, pick) < 0) B.classList.remove('i2b'); equip($('gEq'));
    const cue = box.classList.contains('cue'); box.className = 'g-list i2' + (w ? ' w' : '') + (cue ? ' cue' : '');
    let ps = P3.list.filter(p => p.part === t); if (w) { const few = ps.length <= 15; B.classList.toggle('i2few', few); if (few && B.classList.contains('land')) kind = 'all'; drawBay(r); drawFil(ps); if (kind !== 'all') ps = ps.filter(p => kOf(p) === kind); ps = arrange(ps); }
    const has = p => w ? r.weps.filter(q => q.name === p.name).length : +(r[t] === p.name);
    if (!ps.some(p => p.name === C.sel)) { const fit = p => { const a = aimFor(r, p); return !a.no && !(a.l.over > 0); }; C.sel = (ps.find(p => !has(p) && fit(p)) || ps.find(p => !has(p)) || ps[0]).name; }
    box.innerHTML = ''; for (const p of ps) {
      const n = has(p), a = aimFor(r, p), over = !a.no && !a.same && a.l.over > 0, c = document.createElement('div'), im = C.pic(p); c.className = 'g-pc' + (n ? ' on' : '') + (C.sel === p.name ? ' sel' : '') + (a.no ? ' lock' : '') + (over ? ' over' : ''); c.tabIndex = 0; c.dataset.part = p.name; c.setAttribute('role', 'button');
      c.innerHTML = `${n ? `<span class="cnt">${n > 1 ? `${n}개 장착` : '장착'}</span>` : ''}<div class="im"><img alt="" data-n="${im}" class="${P3.src[im] ? '' : 'wait'}" src="${X.thumbOf(im)}"></div><div class="bd"><h4>${short(p.name)}</h4><div class="wt">${a.no ? '장착 불가' : over ? `<b>${f1(a.l.over)} 초과</b>` : p.part === 'legs' ? `적재 ${p.stats.적재}` : wt(p) ? `무게 ${f1(wt(p))}` : `장갑 ${p.stats.장갑_mm}mm`}<em>★${p.star}</em></div></div>`;
      c.setAttribute('aria-label', `${p.name} ${c.querySelector('.wt').textContent.replace('★', ', 등급 ')}`);
      const take = key => { if (MU.tapped()) return; const again = MU.held && MU.held.p === p; B.classList.remove('i2b'); if (pick != null && a.same) pick = null; if (C.sel !== p.name || !again) { C.sel = p.name; hov = null; list(t); } if (again) MU.drop(); else MU.pick(p, !!n, key); };
      c.onclick = () => take(); c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); take(true); } }; c.onpointerdown = e => MU.down(e, p, !!n);
      c.onpointerenter = e => { if (e.pointerType === 'mouse' && !MU.held && !MU.dragging && !B.classList.contains('i2b')) { hov = p.name; det(t); } }; box.appendChild(c); }
    box.onpointerleave = () => { if (hov) { hov = null; det(t); } }; box.scrollTop = top; const s = box.querySelector('.sel'); if (s && !top && s.offsetTop + s.offsetHeight > box.offsetTop + box.clientHeight) s.scrollIntoView({ block: 'nearest' });
    for (const i of box.querySelectorAll('.im img')) { i.onload = () => trim(i); if (i.complete) trim(i); }
    det(t); return true;
  }

  // ── 비교판 ──
  function det(t) {
    if (!INV2.on || !wide()) return false; const r = rec(), D = $('gDet'), w = t === 'weapon', A = C.aim, now = load(r);
    const eq = B.classList.contains('i2b') ? at(r, pick) : null, p = BY[A ? A.p.name : eq ? eq.name : hov || C.sel], a = A ? { k: A.k, l: load(withPart(r, A.p, A.k)) } : eq ? { k: pick, same: true, l: now } : aimFor(r, p);
    if (A) { strain(a.l, true); MU.say(`하중 ${f1(a.l.tot)} / ${f1(a.l.load)}${a.l.over > 0 ? a.l.spdCut ? `, 속도 -${Math.round(a.l.spdCut * 100)}%` : ', 적재량 초과' : ''}`); }
    else { MU.say(); const g = $('gStats').querySelector('.load.look'); if (g) C.gauge(g, now); strain(now); }
    // 견줄 상대: 그 자리의 무기(방패와 무기는 서로 견줄 값이 없음), 다른 부위는 지금 단 것
    const q0 = w ? at(r, a.k) : { name: r[t] }, q = q0 && BY[q0.name], vs = q && q !== p && !a.no && (!w || X.isSh(q.name) === X.isSh(p.name)) ? ROWS[t](q) : null;
    const st = ROWS[t](p).map(([k, v, u = '', low]) => { const o = vs && vs.find(x => x[0] === k), d = o ? f1(v - o[1]) : 0; return `<div><small>${k}</small><b>${typeof v === 'number' ? f1(v) : v}${u}</b>${d ? `<i class="${d > 0 !== !!low ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d}</i>` : ''}</div>`; }).join('');
    const spot = where(p, a.k), K = C.kindOf(p), head = eq ? `${spot}에 장착 중` : a.no ? '' : a.same ? '지금 장착 중' : !w ? `지금 ${short(q.name)}와 비교`.replace(/([가-힣])와/, (m, c) => c + ((c.charCodeAt(0) - 44032) % 28 ? '과' : '와')) : !q ? `${spot} 빈자리` : `${spot} ${short(q.name)}${(short(q.name).charCodeAt(short(q.name).length - 1) - 44032) % 28 ? '과' : '와'} 비교`;
    const text = a.no ? `<div class="tx bad">${a.no}.</div>` : p.part === 'body' && K ? `<div class="tx">${K.name}. ${p.pro}. ${p.con}.</div>` : p.part === 'head' ? `<div class="tx">${C.spotSay(p)}</div>` : p.family === '근접' ? `<div class="tx">${C.meleeOf(p.name)[1]}</div>` : w && !X.isSh(p.name) ? `<div class="tx">${C.ammoRow(p)}</div>` : '';
    const l = a.l, m = Math.max(l.load, l.tot, now.tot), pc = v => `${Math.max(0, v / m * 100).toFixed(1)}%`, lo = Math.min(now.tot, l.tot), ch = !a.same && !a.no && (l.tot !== now.tot || l.load !== now.load);
    const bar = `<div class="ld2${l.over > 0 ? ' bad' : ''}">하중 <b>${ch ? `${f1(now.tot)} → ` : ''}${f1(l.tot)} / ${f1(l.load)}</b><span>${l.over > 0 ? l.spdCut ? `속도 -${Math.round(l.spdCut * 100)}%` : `${f1(l.over)} 초과` : `${f1(l.load - l.tot)} 남음`}</span><p><i style="left:0;width:${pc(lo)}"></i>${ch ? `<i class="${l.tot >= now.tot ? 'a' : 'm'}" style="left:${pc(lo)};width:${pc(Math.abs(l.tot - now.tot))}"></i>` : ''}</p></div>`;
    D.innerHTML = `<div class="hd"><h5>${p.name}</h5><em>★${p.star}</em><span>${head}</span></div><div class="st">${st}</div>${text}<div class="go2">${bar}${eq ? '' : `<button type="button"${a.no || a.same ? ' disabled' : ''}>${a.no ? '장착 불가' : a.same ? '장착 중' : !w ? '바꿔 달기' : q ? `${spot} 무기와 바꾸기` : `${spot}에 달기`}</button>`}</div>`;
    const b = D.querySelector('.go2 button'); if (b) b.onclick = () => { if (b.disabled) return; pick = null; hov = null; MU.mount(p, a.k); };
    return true;
  }
  return { list, det, equip };
}
