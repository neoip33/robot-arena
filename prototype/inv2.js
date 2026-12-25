/* 조립 화면 부품 고르기(3탄 기본, 2026-12-25). 윤호 "아이템의 대형 카테고리나 필터를 넣고 트리형식으로 부품 찾게해", "하체 설명은 카테고리 고를때 보이도록 하고"
   - 왼쪽 나무: 하체, 바디, 관제 모듈, 무기 아래에 종류(기관포, 대구경 포…), 그 아래 갈래(한손, 양손). 부품이 늘면 pathOf()가 알아서 가지를 만듦
   - 종류를 고르면 부품 칸 위에 그 종류의 설명(특기, 약점)이 나옴
   - 부품을 작은 칸으로 펼치고, 무게와 "달면 초과"를 고르기 전에 칸마다 보여 줌. 등급, 적재량으로 거르고 정렬
   - 무기는 위쪽 자리 줄(오른팔, 왼팔, 등…)에서 자리를 누르면 그 자리의 무기와 비교. 안 누르면 알맞은 자리를 알아서 고름
   - 아래 비교판: 마우스를 올리거나 누른 부품과 지금 달린 것의 차이, 하중 변화, 달기 단추
   끌어 붙이기·자석·빛나는 자리는 garage-mount.js 그대로 씀. 칸은 .g-pc를 그대로 써서 안내(garage-guide.js)와 집은 표시도 같이 돌아감.
   예전 화면: 주소에 &inv=1 (위쪽 단추로 번갈아 볼 수 있음). 예비 칸(loot.js)도 INV2.on을 읽음 */
import { SLOT, slotOf, slotIdx } from './garage-mount.js';
import { PART_TIP } from './ammo-info.js';
import { ROOT, ORDER, FAM, HEAD, storeOn, idOf, stored } from './part-store.js';

const Q = /[?&]inv=(\d)/.exec(location.search);
export const INV2 = window.INV2 = window.INV2 || { has: !!window.S3, on: !!window.S3 && !(Q && Q[1] < 2), sw: !!Q };

/* 무기 종류 설명(하체, 바디, 관제 모듈은 ammo-info.js PART_TIP). 숫자는 적지 않음 */
const SAY = { 기관포: '가볍고 쉬지 않고 쏩니다. 장갑이 얇은 상대와 옆, 뒤를 노릴 때 좋습니다.', '대구경 포': '한 발이 크고 두꺼운 장갑도 뚫습니다. 무겁고 다시 장전하는 시간이 깁니다.', 미사일: '여러 발이 상대를 따라가 터집니다. 방패와 능동 방어에 막힙니다.', 화학: '두꺼운 장갑을 녹이고 상대의 움직임을 방해합니다.', 근접: '가까이 붙어 크게 때립니다. 포탑형 바디에는 휘두르는 무기를 달 수 없습니다.', '근접/양손': '두 팔로 쥐어 한 방이 크고 멀리 닿습니다. 인간형 바디에만 달 수 있고 방패와 함께 들 수 없습니다.', 방패: '정면에서 오는 탄을 막습니다. 쏘지는 못합니다.' };
const SORT = [['kind', '종류별'], ['light', '가벼운 순'], ['dps', '초당 피해 순'], ['star', '등급 높은 순']];
const short = n => PARTN.of(n);

const CSS = `
body.inv2 #gGuide:not(.do):not(.warn):not(.see){display:none}body.inv2 #gHint{display:none!important}
#gBay,#gFil,#gTree,#gKd{display:none}#gTw,#gTr{display:contents}
body.inv2 #gTw{display:flex!important;flex:1 1 0;min-height:70px}body.inv2 #gTr{display:flex;flex-direction:column;flex:1;min-width:0}
body.inv2:not(.land) .g-side .g-ptabs{display:none}
body.inv2 #gTree{display:block;flex:none;width:126px;box-sizing:border-box;padding:8px 0;overflow-y:auto;overscroll-behavior:contain;border-right:1px solid rgba(44,74,99,.6);background:rgba(8,14,22,.55);scrollbar-width:thin}
#garage #gTree button{display:flex;align-items:center;gap:5px;width:100%;min-height:29px;padding:0 8px 0 10px;border:0;border-left:3px solid transparent;border-radius:0;background:none;color:#b9cad8;font:500 13px/1.2 'IBM Plex Sans KR',sans-serif;text-align:left;white-space:nowrap}#garage #gTree button.l1{padding-left:22px}#garage #gTree button.l2{padding-left:36px;font-size:12.5px}#garage #gTree button.r{min-height:38px;color:#e3ecf4;font-size:14px;font-weight:600}
#gTree small{margin-left:auto;font:12px 'Orbit',sans-serif;color:#8aa0b4}#gTree i{width:6px;height:6px;border-radius:50%;background:#7fe8ff}#gTree u{width:9px;font-size:9px;text-decoration:none;color:#8aa0b4}#garage #gTree button:hover{background:rgba(127,232,255,.07);color:#fff}#garage #gTree button.on{border-left-color:#7fe8ff;background:rgba(127,232,255,.13);color:#e3f8ff}#garage #gTree button.cue{border-left-color:#f2b134;color:#ffd27a;background:rgba(242,177,52,.12)}#gTree button:focus-visible{outline:2px solid #7fe8ff;outline-offset:-2px}
body.inv2 #gKd:not(:empty){display:block;flex:none;margin:8px 10px 2px;padding:8px 11px;border-left:3px solid #7fe8ff;border-radius:0 6px 6px 0;background:rgba(20,38,54,.75);font-size:12.5px;line-height:18px;color:#c5d8e6;word-break:keep-all}#gKd b{display:block;font-size:14px;line-height:20px;color:#fff}#gKd p{margin:0}#gKd dl{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;margin:4px 0 0}#gKd dt{color:#7fe8ff;font-weight:600;white-space:nowrap}#gKd dt.n{color:#ff9c90}#gKd dd{margin:0}
#garage #gKd button{display:block;width:100%;min-height:0;padding:3px 0;border:0;background:none;color:#c5d8e6;font:400 12.5px/18px 'IBM Plex Sans KR',sans-serif;text-align:left;white-space:normal}#garage #gKd button b{display:inline;margin-right:7px;font-size:13px;color:#7fe8ff}#garage #gKd button:hover{color:#fff}
#gList.i2 .kd{display:block;font-size:12px;line-height:16px;color:#8fb6c8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#garage #gTree .more{position:sticky;bottom:-8px;min-height:40px;margin-top:8px;padding:0 8px 0 11px;border:0;border-top:1px solid #4d7f94;background:#12303f;color:#c9f3fd;font-weight:600}#garage #gTree .more:hover{background:#1a4457}body.land #garage #gTree .more{bottom:-2px}#gList.i2 .none{grid-column:1/-1;padding:18px 6px;font-size:13.5px;color:#9db1c3;text-align:center}#garage #gList.i2 .none button{display:block;margin:10px auto 0;min-height:36px;padding:0 16px;border:1px solid #7fe8ff;border-radius:6px;background:none;color:#bff2ff}
body.inv2 .g-side{display:flex!important;flex-direction:column;overflow:hidden!important}body.inv2 .g-side>*{flex:none}
body.inv2.i2w #gBay{display:grid;grid-template-columns:repeat(var(--n,4),1fr);gap:6px;padding:10px 12px 8px}
#garage #gBay button{position:relative;min-width:0;height:48px;padding:5px 8px;border:1px solid #2c4a63;border-radius:6px;background:rgba(12,22,33,.9);text-align:left;color:#e3ecf4;font:600 12.5px/1.25 'IBM Plex Sans KR',sans-serif;overflow:hidden}
#gBay small{display:block;font-weight:400;font-size:12px;line-height:16px;color:#9db1c3;white-space:nowrap}#gBay b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#garage #gBay button.no{border-style:dashed;color:#9db1c3}#garage #gBay button.t{border-color:#f2b134;box-shadow:inset 0 0 0 1px #f2b134}#gBay button.t small{color:#f2b134}#garage #gBay button:hover{border-color:#7fe8ff}#gBay button:focus-visible{outline:2px solid #7fe8ff;outline-offset:1px}
#gBay p{grid-column:1/-1;margin:0;font-size:12.5px;line-height:17px;color:#9db1c3}#gBay p b{display:inline;color:#e3ecf4}body.land #gBay p:not(.x){display:none}
body.inv2 #gFil{display:flex;align-items:center;gap:6px;padding:8px 10px 4px}
#garage #gFil button{min-height:32px;padding:0 9px;border:1px solid #2c4a63;border-radius:5px;background:none;color:#9db1c3;font:500 13px 'IBM Plex Sans KR',sans-serif;white-space:nowrap}#gFil button small{margin-left:4px;font:12px 'Orbit',sans-serif}#garage #gFil button.on{border-color:#7fe8ff;color:#e3f8ff;background:rgba(127,232,255,.1)}#garage #gFil button:hover{color:#e3ecf4}
#gFil select{min-width:0;min-height:32px;padding:0 4px;border:1px solid #2c4a63;border-radius:5px;background:#0c1621;color:#c5d8e6;font:500 13px 'IBM Plex Sans KR',sans-serif}#gFil :focus-visible{outline:2px solid #7fe8ff}
body.inv2.slice #gList.i2{flex:1 1 0;display:grid;min-height:70px;overflow-y:auto;overscroll-behavior:contain;gap:6px;padding:2px 12px 8px;grid-auto-rows:minmax(96px,122px);align-content:start;touch-action:pan-y}
body.inv2 #gList.i2{grid-template-columns:repeat(3,1fr);padding:6px 10px 8px!important}body.inv2 #gList.i2:not(.w){grid-auto-rows:minmax(118px,170px)}
body.inv2 #gList.i2 .g-pc{display:flex;flex-direction:column;min-width:0;padding:0;border-radius:6px;flex:none}
body.inv2 #gList.i2 .im{position:relative;flex:1 1 0;min-height:0;height:auto!important;overflow:hidden}body.inv2 #gList.i2 .im img{position:absolute;left:6%;top:6%;width:88%!important;height:88%!important;margin:0!important;object-fit:contain}
body.inv2 #gList.i2 .bd{flex:none;padding:0 7px 5px}body.inv2 #gList.i2 h4{display:block;font-size:12.5px;line-height:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gList.i2 .wt{display:flex;justify-content:space-between;gap:4px;font-size:12px;line-height:16px;color:#9db1c3;white-space:nowrap}#gList.i2 .wt b{font-weight:600;color:#ff8a7c}#gList.i2 .wt em{position:absolute;right:6px;top:3px;font:normal 12px/16px 'Orbit',sans-serif;color:#f2b134;text-shadow:0 0 4px #06101a}#gList.i2 .g-pc.lock .im::after{width:16px;height:16px;right:auto;left:6px;top:5px}#gList.i2 .g-pc.lock .wt{color:#ff8a7c}
#gList.i2 .cnt{position:absolute;left:0;top:0;z-index:1;padding:0 7px;border-radius:0 0 6px 0;background:#7fe8ff;color:#06121a;font:700 12px/18px 'IBM Plex Sans KR',sans-serif}#gList.i2 .lf{position:absolute;right:4px;bottom:2px;z-index:1;padding:0 6px;border-radius:4px;background:rgba(6,14,22,.82);color:#bff2ff;font:600 12px/18px 'IBM Plex Sans KR',sans-serif}#gDet .hd u{font-size:12.5px;text-decoration:none;color:#7fe8ff;white-space:nowrap}#gList.i2 .g-pc.over:not(.on):not(.sel){border-color:rgba(255,106,90,.5)}#gList.i2 .say{display:none}
body.inv2 #gEq{border-top:1px solid rgba(44,74,99,.5);padding:8px 12px;max-height:none}body.inv2.i2w #gEq{display:none}body.inv2.i2w.i2b #gEq{display:block;order:9;border:0;padding:0 14px 12px}body.inv2.i2w.i2b #gEq>*{display:none}body.inv2.i2w.i2b #gEq>.now{display:flex}body.inv2 #gEq .cur>b{display:none}
body.inv2 #gDet{display:flex;flex-direction:column;gap:7px;margin:0;padding:10px 14px 12px;border-top:1px solid #2c4a63;background:rgba(9,16,25,.75);font-size:13px;line-height:1.45}
#gDet .hd{display:flex;align-items:baseline;gap:7px}#gDet .hd h5{margin:0;font-size:16px;line-height:1.25;color:#fff;font-weight:600;white-space:nowrap}#gDet .hd small{font-size:12.5px;color:#8fb6c8;white-space:nowrap}#gDet .hd em{font:normal 13px 'Orbit',sans-serif;color:#f2b134}#gDet .hd span{margin-left:auto;font-size:12.5px;color:#9db1c3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
body.inv2 #gDet .st{padding:0;border:0;background:none;display:grid;grid-template-columns:repeat(4,1fr);gap:4px 10px}#gDet .st div{white-space:nowrap}#gDet .st small{display:block;font-size:12px;line-height:16px;color:#9db1c3}#gDet .st b{font:400 15px/20px 'Orbit',sans-serif;color:#e3ecf4}#gDet .st i{margin-left:4px;font:normal 12px 'Orbit',sans-serif}#gDet .st .up{color:#5fd39a}#gDet .st .dn{color:#ff8a7c}
#gDet .tx{color:#c5d8e6}#gDet .tx.bad{color:#ff9c90}#gDet .tx .am{display:flex;gap:4px}#gDet .am i{padding:0 7px;border:1px solid var(--c);border-radius:3px;color:var(--c);font:600 12px/20px 'IBM Plex Sans KR',sans-serif;cursor:help}
#gDet .go2{display:flex;align-items:center;gap:12px}#gDet .ld2{flex:1;min-width:0;font-size:12.5px;color:#c5d8e6;white-space:nowrap}#gDet .ld2 span{float:right}#gDet .ld2 b{font:400 14px 'Orbit',sans-serif;color:#e3ecf4}#gDet .ld2 p{position:relative;height:6px;margin:5px 0 0;border-radius:3px;background:#1c2c3c;overflow:hidden}#gDet .ld2 p i{position:absolute;top:0;bottom:0;background:#7fe8ff}#gDet .ld2 p i.a{background:#f2b134}#gDet .ld2 p i.m{background:#2f7f73}#gDet .ld2.bad p i.a{background:#ff5a4a}#gDet .ld2.bad p i:only-child{background:#ff5a4a}#gDet .ld2.bad{color:#ff9c90}#gDet .ld2.bad b{color:#ff8a7c}
#garage #gDet .go2 button{flex:none;min-width:148px;min-height:42px;padding:0 14px;border:0;border-radius:6px;background:#f2b134;color:#14100a;font:700 14px 'IBM Plex Sans KR',sans-serif;cursor:pointer}#garage #gDet .go2 button:disabled{background:#1c2c3c;color:#9db1c3;cursor:default;font-weight:500}#gDet .go2 button:focus-visible{outline:2px solid #fff;outline-offset:2px}
body.inv2:not(.land) .g-stats .load .sum{display:none}
#garage #gInvT{min-height:40px;margin-left:auto;padding:0 12px;border:1px solid #7fe8ff;border-radius:6px;background:none;color:#bff2ff;font:600 13px 'IBM Plex Sans KR',sans-serif;white-space:nowrap}#gInvT+#gHome{margin-left:0!important}
#gUndo[hidden],#gAsk[hidden]{display:none!important}
/* 폰 가로: 화면이 약 0.84배로 줄어 보이므로 글자와 단추를 그만큼 크게 */
body.inv2.land #gBay{padding:6px 10px!important;gap:5px!important}body.inv2.land #garage #gBay button{height:46px;padding:2px 8px;font-size:14px}body.land #gBay small{font-size:13px;line-height:16px}
body.inv2.land #gFil,body.inv2.land #gTree .r{display:none!important}body.inv2.land #gTree{width:104px;padding:2px 0}body.land #garage #gTree button{min-height:42px;font-size:14px;padding:0 6px 0 8px}body.land #garage #gTree button.l2{padding-left:18px;font-size:13.5px}body.land #gTree u{display:none}body.inv2.land #gTw{min-height:40px}body.inv2.land #gKd:not(:empty){margin:4px 8px 0;padding:4px 9px;font-size:13px;line-height:17px}body.inv2.land #gKd>b,body.inv2.land #gKd button:nth-child(n+4){display:none}body.inv2.land #gKd dl{margin-top:1px;gap:0 8px}body.land #gList.i2 .kd{display:none}body.land #gList.i2 .lf{left:0;top:0;right:auto;bottom:auto;padding:0 5px;border-radius:0 0 6px 0}body.land #gList.i2 .on .lf{background:#7fe8ff;color:#06121a}body.land #gList.i2 .on .lf::before{content:'장착, '}body.land #gList.i2.w .on .lf::before{content:''}body.land #gList.i2 .cnt:has(+.im .lf){display:none}
body.inv2.land.slice #gList.i2{padding:0 10px 5px;gap:5px;min-height:40px;grid-auto-rows:64px}body.inv2.land.i2b #gDet .go2{display:none}body.inv2.land #gGuide{padding:5px 10px;font-size:13px;line-height:1.35}body.inv2.land #gList.i2{grid-template-columns:repeat(4,1fr)}body.inv2.land #gList.i2:not(.w){grid-template-columns:repeat(3,1fr)}body.inv2.land #gList.i2:not(.w){grid-auto-rows:104px;padding-top:6px;flex:1 1 0}body.inv2.land #gList.i2 h4{font-size:13px;line-height:16px}body.inv2.land #gList.i2 .bd{padding:0 6px 3px}body.inv2.land #gList.i2 .wt{font-size:13px;line-height:15px}
body.inv2.land #gDet{padding:6px 12px 8px;gap:4px;font-size:13.5px}body.land #gDet .hd span,body.land #gDet .st small{font-size:13px}body.land #gDet .st i{font-size:13px}body.land #gDet .ld2{font-size:13.5px}body.inv2.land #gDet .tx{display:none}body.inv2.land #gDet .tx.bad,body.inv2.land:not(.i2w):not(.i2h) #gDet .tx{display:block}body.inv2.land.i2h #gEq .g-hint{display:none}body.land #garage #gDet .go2 button{min-height:46px;font-size:15px}
body.inv2.land.i2w #gDet .hd span{margin-left:auto}body.inv2.land.slice #gEq{padding:6px 10px;max-height:none;flex-wrap:wrap}body.inv2.land.i2b #gEq{padding:0 10px 8px!important}`;

/** C = garage-slice.js가 넘기는 도구 묶음. 돌려주는 list(칸)이 false면 예전 목록을 그림 */
export function inv2(C) {
  const { X, MU, GD, rec, clone, load, ROWS, f1, wide, maxW, strain } = C, { S, BY, P3 } = X, $ = id => document.getElementById(id), B = document.body, el = (id, tag = 'div') => Object.assign(document.createElement(tag), { id });
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const bay = el('gBay'), fil = el('gFil'); $('gEq').before(bay);
  const tw = el('gTw'), tr = el('gTr'), tree = el('gTree', 'nav'), kd = el('gKd'); tree.setAttribute('aria-label', '부품 종류'); $('gList').before(tw); tr.append(fil, kd, $('gList')); tw.append(tree, tr);
  let tab = '', pick = null, hov = null, sort = 'kind', cur = -1, star = 0, fit = false; const at0 = { legs: '', body: '', head: '', weapon: '' }, shut = new Set();   // pick = 손으로 고른 자리(없으면 알아서), hov = 마우스를 올린 부품

  // ── 위쪽 단추: 번갈아 보기, 되돌리기, 안내 ──
  const sw = el('gInvT', 'button'); $('gHome').before(sw); sw.hidden = !INV2.sw; sw.onclick = () => { if (MU.held) MU.drop(); INV2.on = !INV2.on; X.snd('ui.click'); X.renderAll(); };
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

  // ── 나무: 큰 분류 → 종류 → 갈래 ──
  // 격납고에 남은 부품과 지금 기체에 단 것만 보임(한 개씩 셈, part-store.js). 나머지는 보관함(storage.html)에 있음. 보관함으로 갈 길(flow.js)이 없으면 모두 보임
  const store = () => !!window.__flow && storeOn(), mine = t => { const L = P3.list.filter(p => p.part === t); if (!store()) return L; const F = X.left(), r = rec(); return L.filter(p => F.has(p.name) || (t === 'weapon' ? r.weps.some(w => w.name === p.name) : r[t] === p.name)); };
  const leftOf = p => store() ? (X.left().get(p.name) || []).length : -1;   // -1 = 세지 않음
  /** 이 부품을 달면 쓰일 한 개의 품질. 이미 달고 있으면 달린 것의 품질 */
  const qual = (p, on, k) => { if (!store()) return null; const r = rec(), w = on && p.part === 'weapon' ? at(r, k) : 0, id = !on ? 0 : w ? w.u : idOf(r, p.part), u = on ? GACHA3.box().units.find(u => u.id === id) : (X.left().get(p.name) || [])[0]; return u && u.q ? u : null; };
  /** 부품이 들어갈 가지. 갈래가 하나뿐인 종류는 grow()가 접어 버리므로 여기서는 늘 끝까지 적음 */
  const pathOf = p => p.part === 'legs' ? [p.type] : p.part === 'body' ? [(C.kindOf(p) || {}).name || p.type] : p.part === 'head' ? [p.full ? p.form : HEAD[p.type] || p.type] : [FAM[p.family] || p.type, ...(p.family === '근접' ? [two(p) ? '양손' : '한손'] : p.family === '화학' && p.stats.속성 ? [p.stats.속성] : [])];
  function grow(t) {
    const R = new Map(); for (const p of mine(t).sort(byKind)) { const [a, b] = pathOf(p); let n = R.get(a); if (!n) R.set(a, n = { k: a, t: a, L: [], sub: new Map() }); n.L.push(p); if (b) { let m = n.sub.get(b); if (!m) n.sub.set(b, m = { k: `${a}/${b}`, t: b, L: [], sub: new Map() }); m.L.push(p); } }
    for (const n of R.values()) if (n.sub.size < 2) n.sub.clear(); return [...R.values()];
  }
  const inNode = (p, k) => !k || pathOf(p).join('/') === k || pathOf(p)[0] === k, goTab = t => { const b = $('gPT').querySelector(`[data-k=${t}]`); if (b) b.click(); };
  function drawTree(t) {
    const r = rec(), has = p => p.part === 'weapon' ? r.weps.some(w => w.name === p.name) : r[p.part] === p.name, top = tree.scrollTop; tree.innerHTML = '';
    const row = (cls, key, text, L, open, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.dataset.n = key; b.innerHTML = `${open == null ? '' : `<u>${open ? '▼' : '▶'}</u>`}<span>${text}</span>${cls !== 'r' && L.some(has) ? '<i title="장착 중"></i>' : ''}<small>${L.length}</small>`; if (open != null) b.setAttribute('aria-expanded', open); b.onclick = () => { MU.drop(); X.snd('ui.click'); fn(); }; tree.appendChild(b); return b; };
    const go = k => { at0[t] = k; hov = null; list(t); };
    for (const [k, name] of ROOT) {
      const L = mine(k), on = k === t, b = row('r' + (on && !at0[t] ? ' on' : ''), k, name, L, on, () => { if (on) go(''); else { at0[k] = ''; goTab(k); } }); if (!on) continue; if (!at0[t]) b.setAttribute('aria-current', 'true');
      if (B.classList.contains('land')) row('l1' + (at0[t] ? '' : ' on'), 'all', '전체', L, null, () => go(''));
      for (const n of grow(k)) { const kids = n.sub.size ? !shut.has(n.k) : null; row('l1' + (at0[t] === n.k ? ' on' : ''), n.k, n.t, n.L, kids, () => { if (n.sub.size && at0[t] === n.k) shut.has(n.k) ? shut.delete(n.k) : shut.add(n.k); go(n.k); }); if (kids) for (const m of n.sub.values()) row('l2' + (at0[t] === m.k ? ' on' : ''), m.k, m.t, m.L, null, () => go(m.k)); } }
    if (store()) { const n = stored(t, BY), b = document.createElement('button'); b.type = 'button'; b.className = 'more'; b.title = '보관함에서 부품 가져오기'; b.innerHTML = `<span>＋ 보관함</span><small>${n || ''}</small>`; b.onclick = () => { MU.drop(); X.snd('ui.click'); window.__flow.go('store', t); }; tree.appendChild(b); }
    tree.scrollTop = top; cue();
  }
  // 첫 안내가 다음에 열 분류를 알려 줄 때(#gPT의 cue) 나무에도 같은 표시
  const cue = () => { for (const b of $('gPT').children) { const q = tree.querySelector(`.r[data-n=${b.dataset.k}]`); if (q) q.classList.toggle('cue', b.classList.contains('cue')); } }; new MutationObserver(cue).observe($('gPT'), { subtree: true, attributes: true, attributeFilter: ['class'] });
  /** 고른 종류의 설명. 하체 전체를 볼 때는 세 종류를 한 줄씩 */
  function drawKind(t, ps) {
    const k = at0[t], tip = p => PART_TIP[p.name] && PART_TIP[p.name](X.SIM.C); kd.innerHTML = '';
    if (!k) { if (t === 'legs') for (const n of grow(t)) { const i = tip(n.L[0]); if (!i) continue; const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${n.t}</b>${i.line}`; b.onclick = () => { MU.drop(); at0[t] = n.k; list(t); }; kd.appendChild(b); } return; }
    if (t === 'weapon') { const s = SAY[k] || SAY[k.split('/')[0]]; if (s) kd.innerHTML = `<b>${k.replace('/', ' ')}</b><p>${s}</p>`; return; }
    const p = P3.list.find(p => p.part === t && inNode(p, k) && tip(p)), i = p && tip(p); if (i) kd.innerHTML = `<b>${k}</b><p>${i.line}.</p><dl>${i.rows.map(([a, b]) => `<dt${/약점|한계/.test(a) ? ' class="n"' : ''}>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
  }

  // ── 거르기와 정렬 ──
  function drawFil(t, ps) {
    fil.innerHTML = ''; const pickOne = (name, L, v, fn) => { const s = document.createElement('select'); s.setAttribute('aria-label', name); s.innerHTML = L.map(([k, t]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${t}</option>`).join(''); s.onchange = () => { MU.drop(); fn(s.value); hov = null; list(tab); }; fil.appendChild(s); };
    const stars = [...new Set(mine(t).map(p => p.star))].sort((a, b) => a - b); if (star && !stars.includes(star)) star = 0;
    pickOne('등급', [[0, '모든 등급'], ...stars.map(s => [s, `★${s}`])], star, v => { star = +v; });
    pickOne('정렬', SORT.filter(([k]) => t === 'weapon' || k !== 'dps'), t === 'weapon' || sort !== 'dps' ? sort : 'kind', v => { sort = v; });
    const b = document.createElement('button'); b.type = 'button'; b.textContent = '적재량 안'; b.title = '달아도 적재량을 넘지 않는 부품만 봅니다'; b.className = fit ? 'on' : ''; b.setAttribute('aria-pressed', fit); b.onclick = () => { MU.drop(); fit = !fit; hov = null; list(tab); }; fil.appendChild(b);
  }
  const wt = p => p.stats.무게 || 0, power = p => p.family === '방패' ? 0 : C.dps(p), byKind = (a, b) => ORDER.indexOf(a.family) - ORDER.indexOf(b.family) || (a.family === '근접' ? two(a) - two(b) : 0) || a.star - b.star || wt(a) - wt(b);
  const arrange = ps => [...ps].sort({ kind: byKind, light: (a, b) => wt(a) - wt(b), dps: (a, b) => power(b) - power(a), star: (a, b) => b.star - a.star || byKind(a, b) }[sort === 'dps' && tab !== 'weapon' ? 'kind' : sort]);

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
    if (!on) { if (tab) { tab = ''; B.classList.remove('i2w', 'i2b', 'i2h'); box.className = 'g-list'; } return false; }
    const r = rec(), w = t === 'weapon', top = tab === t && cur === S.cur ? box.scrollTop : 0; if (tab !== t || cur !== S.cur) { pick = null; hov = null; } if (pick != null && pick >= maxW(r)) pick = null; tab = t; cur = S.cur;
    B.classList.toggle('i2w', w); B.classList.toggle('i2h', t === 'head'); if (!w || pick == null || slotIdx(r, pick) < 0) B.classList.remove('i2b'); equip($('gEq'));
    const cue = box.classList.contains('cue'); box.className = 'g-list i2' + (w ? ' w' : '') + (cue ? ' cue' : '');
    if (w) drawBay(r); const all = mine(t); if (at0[t] && !all.some(p => inNode(p, at0[t]))) at0[t] = ''; drawTree(t); drawFil(t, all); drawKind(t);
    const own = p => w ? r.weps.some(q => q.name === p.name) : r[t] === p.name, land = B.classList.contains('land'), okFit = p => { if (own(p)) return true; const a = aimFor(r, p); return !a.no && !(a.l.over > 0); }; const ps = arrange(all.filter(p => inNode(p, at0[t]) && (land || (!star || p.star === star) && (!fit || okFit(p)))));   // 폰은 거르기 줄이 없으므로 종류로만
    if (!ps.length) { box.innerHTML = '<div class="none">맞는 부품이 없습니다<button type="button">필터 풀기</button></div>'; box.querySelector('button').onclick = () => { star = 0; fit = false; list(t); }; det(t); return true; }
    const has = p => w ? r.weps.filter(q => q.name === p.name).length : +(r[t] === p.name);
    if (!ps.some(p => p.name === C.sel)) { const fit = p => { const a = aimFor(r, p); return !a.no && !(a.l.over > 0); }; C.sel = (ps.find(p => !has(p) && fit(p)) || ps.find(p => !has(p)) || ps[0]).name; }
    box.innerHTML = ''; for (const p of ps) {
      const n = has(p), a = aimFor(r, p), over = !a.no && !a.same && a.l.over > 0, c = document.createElement('div'), im = C.pic(p); c.className = 'g-pc' + (n ? ' on' : '') + (C.sel === p.name ? ' sel' : '') + (a.no ? ' lock' : '') + (over ? ' over' : ''); c.tabIndex = 0; c.dataset.part = p.name; c.setAttribute('role', 'button');
      c.innerHTML = `${n ? `<span class="cnt">${n > 1 ? `${n}개 장착` : '장착'}</span>` : ''}<div class="im"><img alt="" data-n="${im}" class="${P3.src[im] ? '' : 'wait'}" src="${X.thumbOf(im)}">${leftOf(p) < 0 ? '' : `<span class="lf">남은 ${leftOf(p)}</span>`}</div><div class="bd"><h4>${short(p.name)}</h4><span class="kd">${PARTN.kind(p.name) || pathOf(p).join(' ')}</span><div class="wt">${a.no ? '장착 불가' : over ? `<b>${f1(a.l.over)} 초과</b>` : p.part === 'legs' ? `적재 ${p.stats.적재}` : wt(p) ? `무게 ${f1(wt(p))}` : `장갑 ${p.stats.장갑_mm}mm`}<em>★${p.star}</em></div></div>`;
      c.setAttribute('aria-label', `${PARTN.full(p.name)} ${c.querySelector('.wt').textContent.replace('★', ', 등급 ')}`);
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
    const qu = qual(p, !!a.same, a.k); D.innerHTML = `<div class="hd"><h5>${short(p.name)}</h5><small>${PARTN.kind(p.name)}</small><em>★${p.star}</em>${qu ? `<u>${qu.q} +${qu.up}%</u>` : ''}<span>${head}</span></div><div class="st">${st}</div>${text}<div class="go2">${bar}${eq ? '' : `<button type="button"${a.no || a.same ? ' disabled' : ''}>${a.no ? '장착 불가' : a.same ? '장착 중' : !w ? '바꿔 달기' : q ? `${spot} 무기와 바꾸기` : `${spot}에 달기`}</button>`}</div>`;
    const b = D.querySelector('.go2 button'); if (b) b.onclick = () => { if (b.disabled) return; pick = null; hov = null; MU.mount(p, a.k); };
    return true;
  }
  return { list, det, equip, mine };
}
