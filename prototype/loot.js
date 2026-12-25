/* 전리품 노획(2탄 기본, 주소 &loot=0 이면 예전 수리. 2026-12-23 윤호 "1번 4번이 좋은데", "응 켜줘").
   부순 적 기체의 성한 부품이 모두 예비 칸에 쌓이고, 정비 때마다(교체 창보다 먼저) 골라서 끌어다 붙인다. 몇 개든 됨. 떼어 낸 내 부품도 성하면 예비 칸으로.
   u = 부품 번호(part-store.js). 내 부품을 떼면 번호를 들고 다니고, 회수한 것은 'L'.
   예비 칸은 세 판 동안 이어짐(spare.get/set으로 저장). 같은 이름은 한 칸에 모으고 가장 성한 것부터 씀.
     const L = lootUI({ T, RA, BY, SIM, ren, cv, make, build, isSh, short, snd, lite, UZ, need, taken, spare });
     L.open(M, foe, done)   // M = 경기(my, ia), foe = 이번에 부서진 적 기체(없으면 null). 예비 칸이 비었으면 false. done(알림 글 또는 '')
   격납고의 그리기 화면(ren, cv)을 잠깐 빌려 써서 새 셰이더를 만들지 않음. 닫으면 제자리에 돌려놓음.
   무엇을 가져올 수 있는지는 전투 계산의 SIM.lootParts(build, hp)가 정함(없으면 내구도가 남은 부품 모두) */
import { SLOT, slotOf, slotIdx, fixSlots } from './garage-mount.js';
import { idOf, setId } from './part-store.js';
import { garageFeel } from './garage-feel.js';

const GUN = ['weapon', 'weapon2', 'weapon3', 'weapon4', 'weapon5', 'weapon6'], Q = { body: 0, legs: 1, weapon: 2, head: 3, shield: 4, weapon2: 5, weapon3: 6, weapon4: 7, weapon5: 8, weapon6: 9 };
const KO = { legs: '하체', head: '관제 모듈', ring: '포탑 링', armR: '오른팔', armL: '왼팔' }, SEEN = 'robotArena.lootSeen', TIME = 60, MORE = 30;   // 시간 제한(초). 손을 대면 적어도 MORE초가 남음
const PULL = { reach: 170, phone: 120, pow: 1.7 };   // 자석: 끌리는 거리(화면 칸)와 세기. 격납고(garage-mount.js MAG)와 같은 느낌
const clone = o => JSON.parse(JSON.stringify(o));

/** 부위 이름 → 조립 목록의 무기 번호. 방패는 목록 맨 뒤 */
const wepOf = (asm, part, isSh) => part === 'shield' ? asm.weps.findIndex(w => isSh(w.name)) : GUN.indexOf(part);

/** 부품 하나를 갈아 끼운 새 조립과 내구도. rec = { asm, hp, max }, it = { part, name, hp }, k = 무기 자리 번호. 나머지 부품의 내구도는 그대로 따라감 */
export function graft(rec, it, k, isSh, max = 4) {
  const asm = clone(rec.asm), hp = { ...(rec.hp || rec.max) }, old = p => hp[p] ?? rec.max[p];
  if (it.part === 'legs' || it.part === 'head') { const out = [{ part: it.part, name: asm[it.part], hp: old(it.part), max: rec.max[it.part], u: idOf(asm, it.part) }]; asm[it.part] = it.name; setId(asm, it.part, it.u || 'L'); hp[it.part] = it.hp; return { asm, hp, out }; }
  fixSlots(asm); const N = { name: it.name, ammo: '철갑탄', slot: k, u: it.u || 'L' }, sh = isSh(it.name);
  const L = asm.weps.map((w, i) => { const p = isSh(w.name) ? 'shield' : GUN[i]; return { w, p, hp: old(p) }; }), out = [], off = x => out.push({ part: x.p, name: x.w.name, hp: x.hp, max: rec.max[x.p], u: x.w.u });
  if (sh) { const o = L.findIndex(x => isSh(x.w.name) && x.w.slot !== k); if (o >= 0) off(L.splice(o, 1)[0]); }   // 방패는 하나만
  const i = L.findIndex(x => x.w.slot === k); if (i >= 0) { off(L[i]); L[i] = { w: N, hp: it.hp }; } else L.push({ w: N, hp: it.hp });
  if (window.NEW3 && window.RA) for (const g of NEW3.hands({ weps: L.map(x => x.w) }, RA.P3.by, max, N)) off(L.splice(L.findIndex(x => x.w === g), 1)[0]);   // 양손 무기 규칙(lab-in-trial.js)
  L.sort((a, b) => isSh(a.w.name) - isSh(b.w.name));
  for (const p of [...GUN, 'shield']) delete hp[p];
  L.forEach((x, n) => { hp[isSh(x.w.name) ? 'shield' : GUN[n]] = x.hp; }); asm.weps = L.map(x => x.w); return { asm, hp, out };
}

/** 무기(방패) 하나를 뗀 새 조립과 내구도. n = 조립 목록의 무기 번호. out = 떼어 낸 것 */
export function strip(rec, n, isSh) {
  const asm = clone(rec.asm), hp = { ...(rec.hp || rec.max) }, old = p => hp[p] ?? rec.max[p];
  fixSlots(asm); const L = asm.weps.map((w, i) => { const p = isSh(w.name) ? 'shield' : GUN[i]; return { w, p, hp: old(p) }; }), [x] = L.splice(n, 1);
  for (const p of [...GUN, 'shield']) delete hp[p];
  L.forEach((y, i) => { hp[isSh(y.w.name) ? 'shield' : GUN[i]] = y.hp; }); asm.weps = L.map(y => y.w);
  return { asm, hp, out: { part: x.p, name: x.w.name, hp: x.hp, max: rec.max[x.p], u: x.w.u } };
}

export const LOOT_CSS = `
#loot .foe button.i2{position:relative;padding:5px 10px 7px 66px}#loot .foe button.i2 small{white-space:nowrap}#loot .foe button.i2 img{position:absolute;left:4px;top:4px;width:56px;height:calc(100% - 8px);object-fit:contain}#loot .foe button.i2 .ad{color:#7fe8ff}#loot .foe button.i2 .ad.bad{color:#ff9c90}#loot .foe button.h .ad{color:#2b2310!important}#loot .foe button.good{border-color:#5fe0d0;box-shadow:inset 3px 0 0 #5fe0d0}#loot .foe .rcm{position:absolute;left:4px;top:4px;z-index:1;padding:0 6px;border-radius:3px;background:#5fe0d0;color:#06121a;font-size:12px;line-height:18px;text-decoration:none}
#loot{position:absolute;inset:0;z-index:9;display:none;flex-direction:column;background:radial-gradient(ellipse at 50% 42%,#1b3048 0,#0c1826 55%,#060c15 100%);color:#eef6fc;font:14px 'IBM Plex Sans KR',sans-serif;user-select:none;-webkit-user-select:none}#loot.on{display:flex}
#loot .hd{display:flex;align-items:center;gap:14px;padding:10px 16px;border-bottom:1px solid #22384f;background:rgba(8,15,25,.7)}#loot h3{margin:0;font:600 22px 'Orbit','IBM Plex Sans KR',sans-serif;color:#f2b134;letter-spacing:2px;white-space:nowrap}#loot .hd p{flex:1;margin:0;color:#c5d8e6}#loot .hd b{color:#7fe8ff;font-weight:400;white-space:nowrap}
#loot .vw{position:relative;flex:1;min-height:0;overflow:hidden}#loot .vw canvas{position:absolute;inset:0;width:100%;height:100%}#loot svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#loot .pad{position:absolute;inset:0;touch-action:none;cursor:default}
#loot button{border:1px solid #2f4b66;border-radius:6px;background:rgba(12,24,38,.93);color:#eef6fc;font:600 14px/1.25 'IBM Plex Sans KR',sans-serif;min-height:48px;padding:6px 12px;text-align:left;cursor:pointer}#loot button small{display:block;font-size:12px;font-weight:400;color:#9fc6d6}#loot button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#loot .L{position:absolute;display:flex;gap:10px;pointer-events:none}#loot .L>*{pointer-events:auto}#loot .foe{right:0;top:0;bottom:0;flex-direction:column;justify-content:safe center;width:236px;box-sizing:border-box;padding:8px 14px 8px 6px;gap:7px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;pointer-events:auto;background:linear-gradient(90deg,rgba(6,12,21,0),rgba(6,12,21,.75) 22%)}#loot .foe h4{margin:4px 0 0;font:400 13px 'Orbit','IBM Plex Sans KR',sans-serif;color:#9fb6c8}#loot .gr{font-size:.86em;color:#ffd27a;white-space:nowrap}#loot button.h .gr{color:#2b2310}#loot .foe em{float:right;font-style:normal;color:#ffd27a}#loot .foe button{flex:none;touch-action:pan-y;cursor:grab;-webkit-touch-callout:none}#loot .foe button.w{border-color:#f2b134}#loot .foe button.h{background:#f2b134;color:#0c131d}#loot .foe button.h small{color:#2b2310}#loot .foe i{display:block;height:4px;margin-top:5px;border-radius:2px;background:#22384f;overflow:hidden}#loot .foe i u{display:block;height:100%;background:#3ddc84}#loot .foe i u.m{background:#f2b134}#loot .foe i u.l{background:#ff5a4a}
#loot .mine{left:16px;top:0;bottom:0;flex-direction:column;justify-content:center;width:180px}#loot .mine button{border-color:#7fe8ff;box-shadow:0 0 14px rgba(127,232,255,.3)}#loot .mine button.t{background:#7fe8ff;color:#06222c}#loot .mine button.t small{color:#0d4353}
#loot .mine{pointer-events:auto;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;justify-content:safe center;padding:6px 0;box-sizing:border-box;gap:7px}#loot .mine h4{margin:0;flex:none;font:400 13px 'Orbit','IBM Plex Sans KR',sans-serif;color:#9fb6c8}#loot .mine button{flex:none}#loot .mine button.off{box-shadow:none;border-color:#2f4b66}#loot .mine button.off.rec{border-color:#ff6a58;box-shadow:0 0 14px rgba(255,106,88,.55)}#loot .mine button.off b{float:right;margin-left:6px;font-size:12px;line-height:18px;color:#ff9c90}#loot .mine button.off small{white-space:nowrap}#loot .mine button:disabled{opacity:.45;cursor:default}
#loot .pop{position:absolute;z-index:4;transform:translate(-50%,-120%);white-space:nowrap;border-color:#ff9c90;text-align:center}#loot .drag{pointer-events:none;border-style:dashed}#loot.drop .foe{background:rgba(127,232,255,.16);outline:2px dashed #7fe8ff;outline-offset:-4px}#loot .un{white-space:nowrap}#loot .un[hidden]{display:none}#loot.ok .un{visibility:hidden}
#loot .ft{display:flex;align-items:center;gap:10px;padding:10px 16px;border-top:1px solid #22384f;background:rgba(8,15,25,.8)}#loot .tabs{display:flex;gap:6px}#loot .tabs button.on{border-color:#7fe8ff;background:#12384a}#loot .tabs button:disabled{opacity:.4;cursor:not-allowed}#loot .ld{flex:1;text-align:center;font-size:15px}#loot .ld.bad{color:#ff6a58;font-weight:600;animation:lootBad .5s ease-in-out infinite alternate}@keyframes lootBad{to{opacity:.45}}#loot .no{white-space:nowrap}
#loot.ok .mine,#loot.ok svg{visibility:hidden}#loot.ok .foe{pointer-events:none;opacity:.35}#loot.ok .foe button{pointer-events:none}#loot .no{border-color:#f2b134!important;background:#f2b134!important;color:#0c131d!important;padding:0 26px!important;text-align:center!important}body.land #loot .hd{padding:5px 12px}body.land #loot .ft{padding:5px 12px}body.land #loot button{min-height:46px}#loot.ok .ld{color:#ffd27a;font-size:17px;font-weight:600}#loot.ok .ld.bad{color:#ff6a58}
@media (max-width:760px){#loot .hd{padding:8px 12px;flex-wrap:wrap;gap:2px 10px}#loot h3{flex:1;font-size:19px}#loot .hd p{order:3;flex-basis:100%;font-size:13px}#loot .foe,#loot .mine{left:8px;right:8px;width:auto;flex-direction:row;flex-wrap:wrap;justify-content:center;gap:6px}#loot .foe{left:0;right:0;top:0;bottom:auto;padding:8px;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;overflow-y:hidden;touch-action:pan-x;background:none}#loot .foe h4{display:none}#loot .foe button{touch-action:pan-x}#loot .mine{top:auto;bottom:8px}#loot .L button{flex:1 1 30%;min-width:104px;max-width:180px;padding:5px 8px;font-size:13px}#loot .L button small{font-size:11px}#loot .ft{flex-wrap:wrap;padding:8px 12px;gap:8px}#loot .ld{order:-1;flex-basis:100%;font-size:13px}#loot.ok .ld{font-size:15px}#loot .tabs{flex:1}#loot .tabs button{flex:1;padding:4px 8px}}`;

export function lootUI(X) {
  const { T, RA, BY, SIM, ren, cv, isSh, snd } = X;
  const css = document.createElement('style'); css.textContent = LOOT_CSS; document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'loot'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '정비 · 예비 칸');
  el.innerHTML = '<div class="hd"><h3>예비 칸</h3><p></p><b></b></div><div class="vw"><div class="pad"></div><svg aria-hidden="true"></svg><div class="L foe"></div><div class="L mine"></div></div><div class="ft"><div class="tabs"></div><div class="ld"></div><button class="un" hidden>↶ 되돌리기</button><button class="no">정비 마치기</button></div>';
  document.getElementById('b3d').appendChild(el);
  const $ = q => el.querySelector(q), vw = $('.vw'), pad = $('.pad'), svg = $('svg'), tip = $('.hd p'), clock = $('.hd b'), ld = $('.ld'), V = () => new T.Vector3();
  let sc = null, cam, F, G = null, raf = 0;
  const guide = k => window.LOOTTIP && window.LOOTTIP(el, k);   // 처음 보는 사람 안내(coach-loot.js)

  function stage() {   // 처음 열 때 한 번
    sc = new T.Scene(); cam = new T.PerspectiveCamera(30, 1, .1, 100); cam.layers.enableAll();
    const a = new T.DirectionalLight(0xffffff, 3.2), b = new T.DirectionalLight(0x9fc4ff, 2.2); a.position.set(-5, 8, 6); b.position.set(5, 3, -7); sc.add(a, b, new T.AmbientLight(0xffffff, .6)); for (const l of sc.children) l.layers.enableAll();
    F = garageFeel({ T, sc, cam, snd, lite: X.lite });
  }
  const plate = c => { const g = new T.Group(); const m = (geo, o) => { const q = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide })); q.rotation.x = -Math.PI / 2; g.add(q); }; m(new T.CircleGeometry(2.1, 48), .16); m(new T.RingGeometry(2.05, 2.1, 64), .8); g.traverse(o => o.layers.enableAll()); return g; };
  const wide = () => innerWidth > 760 || !!(window.LAND && LAND());

  const boxOf = g => { const b = new T.Box3(), q = new T.Box3(); g.traverseVisible(o => { if (!o.isMesh || o.userData.outline) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (!o.geometry.boundingBox.isEmpty()) b.union(q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); }); return b; };
  // ── 부품 그림 ──
  const objOf = (R, part, asm) => part === 'legs' ? R.lg.g : part === 'head' ? R.hd : (R.guns[wepOf(asm, part, isSh)] || {}).g;
  const matsOf = (R, part) => ((R.glb && R.glb[Q[part]] || {}).cols || []).map(c => c[0]);
  function burnt(R, hp, max) { for (const p in max) if (max[p] > 0 && (hp[p] ?? max[p]) <= 0) for (const m of matsOf(R, p)) { m.color.multiplyScalar(.16); if (m.emissive) m.emissive.setScalar(0); } }   // 부서진 부품은 까맣게 탄 채로
  function wipe(R) { R.mirror.removeFromParent(); R.mirror.traverse(o => { if (o.isMesh && o.material && o.userData.glbSlot != null) o.material.dispose(); }); }
  function showMine() {
    if (G.R) { G.my.remove(G.R.mirror); wipe(G.R); } const r = G.M.my[G.i]; G.rec = { asm: r.asm, hp: r.hp, max: SIM.makeBot(r.build, 0, 1).max };
    G.R = X.make(r.asm, r.spec, 'A'); G.R.mirror.rotation.y = wide() ? .5 : .35; G.my.add(G.R.mirror); burnt(G.R, r.hp || G.rec.max, G.rec.max); G.over = SIM.loadOf(r.build); G.my.updateMatrixWorld(true); G.mh = boxOf(G.R.mirror).max.y - G.my.position.y + .3; pop(); F.load(G.over.over / G.over.load);
    if (window.INV2 && INV2.on && G.cards) labels();   // 견준 글은 지금 기체 기준이라 다시 씀
  }

  // ── 열기 ──
  const keepOf = it => ({ part: it.part, name: it.name, hp: it.hp, max: it.max, src: it.src, tag: it.tag, u: it.u }), save = () => X.spare.set(G.items.map(keepOf));
  function open(M, foe, done) {
    const i = !M.my[M.ia].dead ? M.ia : M.my.findIndex(r => !r.dead), items = X.spare.get().map(it => ({ ...it })); let max = null, hp = null, got = 0;
    if (foe) {
      max = SIM.makeBot(foe.build, 0, 1).max; hp = foe.hp || max; const src = { asm: clone(foe.asm), spec: clone(foe.spec), team: 'B' };
      const can = SIM.lootParts ? SIM.lootParts(foe.build, hp) : Object.keys(max).filter(p => p !== 'body' && max[p] > 0 && (hp[p] ?? max[p]) > 0).map(part => ({ part, hp: hp[part] ?? max[part], max: max[part] }));
      for (const c of can) { const name = c.part === 'legs' || c.part === 'head' ? foe.asm[c.part] : c.part === 'body' ? '' : (foe.asm.weps[wepOf(foe.asm, c.part, isSh)] || {}).name; if (name) { items.push({ part: c.part, name, hp: c.hp, max: c.max, src, wreck: true, tag: M.en.indexOf(foe) }); got++; } }
    }
    if (!items.length || i < 0) return false;
    let first = false; try { first = !localStorage.getItem(SEEN) && !/[?&]coach=0/.test(location.search); } catch (e) {}   // 처음에는 시간 제한 없음. 자동 플레이(&coach=0)는 기다리지 않게 처음부터 30초
    G = { M, foe, done, items, i, got, t: first ? Infinity : TIME, tt: 0, fall: [], srcs: [], did: [], hist: [], mh: 4.3, held: null, aim: null, u: 1 }; save();
    X.need([...M.my.flatMap(r => X.partsOf(r.asm)), ...items.flatMap(it => X.partsOf(it.src.asm))]).then(() => { if (G) begin(max, hp); });
    return true;
  }
  /** 이 화면에서만 쓰는 셰이더를 출격 준비 화면이 떠 있는 동안 미리 만듦(열리는 순간 3~4개를 만들며 멈칫하던 것) */
  let warmed = false;
  function warm(asm, spec) {
    if (warmed) return; warmed = true; if (!sc) stage(); const R = X.make(asm, spec, 'B'), p = plate(0x7fe8ff); sc.add(R.mirror, p);
    try { ren.compile(sc, cam); RA.keep3(ren); } catch (e) { console.warn('예비 칸 미리 만들기 실패', e); } wipe(R); p.removeFromParent();
  }
  function begin(max, hp) {
    if (!sc) stage(); G.home = [cv.parentNode, cv.nextSibling]; vw.insertBefore(cv, pad); el.classList.add('on'); el.classList.remove('ok');
    G.my = plate(0x7fe8ff); G.en = plate(0xf2b134); sc.add(G.my, G.en);
    if (G.foe) { const W = G.W = X.make(G.foe.asm, G.foe.spec, 'B'), g = new T.Group(); burnt(W, hp, max); W.mirror.rotation.y = .25; g.add(W.mirror); g.rotation.set(-.22, 0, -1.32); G.en.add(g);   // 옆으로 쓰러진 자세
    G.en.updateMatrixWorld(true); const bx = boxOf(g), c = bx.getCenter(V()); g.position.set(-c.x, -bx.min.y, -c.z); G.eh = bx.max.y - bx.min.y;
    for (const it of G.items) if (it.wreck) { it.o = objOf(W, it.part, G.foe.asm); it.mats = matsOf(W, it.part).filter(m => m.emissive).map(m => [m, m.emissive.clone(), m.emissiveIntensity]); } } else { G.eh = 0; G.en.visible = false; }
    place(); showMine(); labels(); tabs(); renderMine(); info(); guide('open'); snd('ui.open'); G.last = performance.now(); raf = requestAnimationFrame(loop); const b = $('.foe button'); if (b) b.focus({ preventScroll: true });
  }
  // 넓은 화면은 좌우로, 폰은 위(적 기체)아래(내 기체)로. 글자판이 놓일 자리를 뺀 만큼 물러나 봄
  function place() {
    const w = vw.clientWidth, h = vw.clientHeight, W = wide(), as = w / h; cam.aspect = as; G.my.position.set(W && G.W ? -1.72 : 0, 0, 0); G.en.position.set(W ? 2.2 : 0, W ? 0 : Math.max(4.15, G.mh - .15), 0); const mt = Math.max(4.3, G.mh), top = W ? mt : mt + G.eh, bw = W ? 8.6 * (1 + 420 / Math.max(500, w - 420)) * .86 : 4.6, bh = W ? top * 1.12 : top * 1.42, d = Math.max(bh / 2, bw / 2 / as) / Math.tan(Math.PI / 12), cy = W ? mt * .41 : top / 2 + .1; const cx = W && G.W ? .45 : 0; cam.position.set(cx, cy + d * .13, d); cam.lookAt(cx, cy, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function shut() {
    const g = G; if (!g) return; pop(); pull = null; el.classList.remove('drop'); guide(''); const msg = g.did.join(' · '); G = null; drag = null; cancelAnimationFrame(raf); el.classList.remove('on'); try { localStorage.setItem(SEEN, '1'); } catch (e) {}
    wipe(g.R); if (g.W) wipe(g.W); for (const R of g.srcs.values()) wipe(R); for (const f of g.fall) f.o.removeFromParent(); sc.remove(g.my, g.en); if (g.held) g.held.o.removeFromParent(); F.load(0); if (g.home) g.home[0].insertBefore(cv, g.home[1]); g.done(msg);
  }

  // ── 글자판 ──
  const star = n => ` <span class="gr">★${BY[n].star}</span>`;
  const stat = n => { const p = BY[n], s = p.stats; return p.part === 'legs' ? `적재 ${s.적재}` : p.part === 'head' ? p.type : isSh(n) ? `무게 ${s.무게}` : `피해 ${Math.round(s.피해 * 10) / 10} · 무게 ${s.무게}`; };
  const pct = (h, m) => Math.max(h > 0 ? 1 : 0, Math.round(100 * Math.max(0, h) / m));
  const kind = p => p === 'legs' || p === 'head' ? p : 'w', ORD = { w: 0, legs: 1, head: 2 };
  function labels() {
    const box = $('.foe'), top = box.scrollTop, left = box.scrollLeft; box.innerHTML = '<h4>예비 칸</h4>'; G.cards = [];
    for (const it of [...G.items].sort((a, b) => b.hp / b.max - a.hp / a.max)) { const c = G.cards.find(c => c.name === it.name); if (c) c.all.push(it); else G.cards.push({ name: it.name, part: it.part, all: [it] }); }
    if (window.INV2 && INV2.on && X.thumb) for (const c of G.cards) c.ad = advise(c.all[0]);
    const good = c => c.ad && c.ad.good ? 0 : 1; G.cards.sort((a, b) => good(a) - good(b) || ORD[kind(a.part)] - ORD[kind(b.part)]); for (const c of G.cards) { const it = c.all[0], b = document.createElement('button'), v = pct(it.hp, it.max); b.dataset.loot = it.part; b.className = it.wreck ? 'w' : ''; const ad = c.ad; if (ad) { b.classList.add('i2'); if (ad.good) b.classList.add('good'); }
      b.innerHTML = `${ad ? `<img alt="" src="${X.thumb(it.name)}">${ad.good ? '<u class="rcm">추천</u>' : ''}` : ''}${c.all.length > 1 ? `<em>×${c.all.length}</em>` : ''}${X.short(it.name)}${star(it.name)}<small>${window.PARTN && PARTN.on ? PARTN.kind(it.name) + ', ' : ''}내구도 ${v}%${ad && BY[it.name].part === 'weapon' ? `, 무게 ${BY[it.name].stats.무게}` : `, ${stat(it.name)}`}</small>${ad ? `<small class="ad${ad.bad ? ' bad' : ''}">${ad.t}</small>` : ''}<i><u class="${v > 60 ? '' : v > 25 ? 'm' : 'l'}" style="width:${v}%"></u></i>`; for (const x of c.all) x.b = b; box.appendChild(b);
      b.addEventListener('pointerdown', e => { if (e.button > 0) return; if (e.pointerType !== 'touch') e.preventDefault(); b.focus({ preventScroll: true }); grab(e, it, true); }); b.onclick = e => { if (!e.detail) pick(it); }; }   // detail 0 = 자판으로 누름
    box.scrollTop = top; box.scrollLeft = left;
  }
  /** 새 인벤토리 화면(inv2.js): 고르기 전에 지금 고른 기체와 견줌. 같은 부위가 더 상했으면 추천, 무기는 달았을 때 하중(빈자리 먼저) */
  function advise(it) {
    const r = G.M.my[G.i], M = G.rec.max, H = G.rec.hp || M, max = X.wepMax ? X.wepMax(G.rec.asm) : 4, v = pct(it.hp, it.max), l = k => SIM.loadOf(X.build(graft(G.rec, it, k, isSh, max).asm, G.i));
    if (it.part === 'legs' || it.part === 'head') { const c = pct(H[it.part] ?? M[it.part], M[it.part]), q = l(it.part), bad = q.over > 0; return { good: v >= c + 20 && !bad, bad, t: bad ? `바꾸면 적재량 ${f1(q.over)} 초과` : `지금 ${X.short(G.rec.asm[it.part])} ${c ? c + '%' : '파괴됨'}` }; }
    if (X.cant && X.cant(G.rec.asm, it.name)) return { bad: true, t: '이 바디에는 장착 불가' };
    const W = G.rec.asm.weps.map((w, n) => { const p = isSh(w.name) ? 'shield' : GUN[n]; return { n, w, v: pct(H[p] ?? M[p], M[p]) }; }), low = W.filter(x => x.w.name === it.name || !x.v).sort((a, b) => a.v - b.v)[0];
    if (low && v >= low.v + 20) { const q = l(slotOf(G.rec.asm, low.n)); if (q.over <= 0) return { good: true, t: `${where(low.n)} ${low.v ? low.v + '%' : '파괴됨'}, 교체하면 ${v}%` }; }
    const free = Array.from({ length: max }, (_, k) => k).find(k => slotIdx(G.rec.asm, k) < 0), q = l(free ?? 0), bad = q.over > 0; return { bad, t: `${free == null ? `${SLOT[0]} 무기와 바꾸면` : '더 달면'} ${bad ? `적재 ${f1(q.over)} 초과` : `적재 ${f1(q.load - q.tot)} 남음`}` };
  }
  /** 예비 칸 부품의 3D 그림: 그 부품이 달려 있던 기체를 한 번 만들어 그 부위만 꺼냄 */
  function fetchObj(it) {
    if (it.o) return; const R = X.make(it.src.asm, it.src.spec, it.src.team); G.srcs.push(R);
    sc.add(R.mirror); R.mirror.updateMatrixWorld(true); it.o = objOf(R, it.part, it.src.asm); sc.attach(it.o); R.mirror.removeFromParent(); it.o.removeFromParent(); it.loose = { q: it.o.quaternion.clone(), s: it.o.scale.clone() }; it.mats = [];
  }
  /* 3탄 기체 칸: 기체 그림 + 부위별 막대. 그림은 이 화면의 그리기를 한 장 빌려 찍고(부서진 부위는 까맣게) 같은 조립이면 다시 안 찍음 */
  const FACE = new Map(), faceKey = r => JSON.stringify([r.asm, Object.keys(r.hp || {}).filter(p => r.hp[p] <= 0)]);
  function face(r, im) {
    const k = faceKey(r); if (FACE.has(k)) { im.src = FACE.get(k); return; }
    setTimeout(() => { if (!G || !im.isConnected || FACE.has(k)) { if (FACE.has(k)) im.src = FACE.get(k); return; } if (drag || G.held || G.drop) return face(r, im);
      const R = X.make(r.asm, r.spec, 'A'), hid = sc.children.filter(o => o.visible && !o.isLight), c = cam.clone(), src = ren.domElement, out = document.createElement('canvas'); out.width = out.height = 112;
      try { hid.forEach(o => { o.visible = false; }); sc.add(R.mirror); R.mirror.rotation.y = .5; R.mirror.updateMatrixWorld(true); burnt(R, r.hp || {}, SIM.makeBot(r.build, 0, 1).max);
        const b = boxOf(R.mirror), q = b.getCenter(V()), s = b.getSize(V()), d = Math.max(s.x, s.y) * .47 / Math.tan(Math.PI / 12); c.position.set(q.x, q.y + d * .12, q.z + d); c.lookAt(q); c.updateMatrixWorld();
        ren.render(sc, c); const h = src.height, a = Math.min(h, src.width); const g2 = out.getContext('2d'); g2.filter = 'brightness(1.35)'; g2.drawImage(src, (src.width - a) / 2, (h - a) / 2, a, a, 0, 0, 112, 112); FACE.set(k, im.src = out.toDataURL()); if (FACE.size > 24) FACE.delete(FACE.keys().next().value);
      } catch (e) { console.warn('기체 그림을 찍지 못함', e); } finally { wipe(R); hid.forEach(o => { o.visible = true; }); ren.render(sc, cam); } }, 260);
  }
  function tabs3() {
    const box = $('.tabs'); box.innerHTML = ''; G.M.my.forEach((r, i) => { const b = document.createElement('button'), mx = SIM.makeBot(r.build, 0, 1).max, hp = r.dead ? {} : r.hp || mx, v = p => r.dead ? 0 : pct(hp[p] ?? mx[p], mx[p]), ps = Object.keys(mx).filter(p => mx[p] > 0), g = ps.filter(p => GUN.includes(p)), sum = o => g.reduce((s, p) => s + Math.max(0, o(p)), 0);
      const row = [['바디', v('body')], ['하체', v('legs')], ['무기', r.dead || !g.length ? 0 : pct(sum(p => hp[p] ?? mx[p]), sum(p => mx[p]))], ['관제', v('head')]], w = ps.map(p => [p === 'body' ? '바디' : KO[p] || (p === 'shield' ? '방패' : '무기'), v(p)]).sort((x, y) => x[1] - y[1])[0], cl = x => x > 60 ? '' : x > 25 ? 'm' : 'l';
      b.className = i === G.i ? 'on' : ''; b.disabled = r.dead; b.dataset.mech = i; b.setAttribute('aria-pressed', String(i === G.i));
      b.innerHTML = `<img alt=""><span class="nm"><b>${r.name}</b><small class="${r.dead ? 'l' : w[1] >= 95 ? 'k' : cl(w[1])}">${r.dead ? '부서짐' : w[1] >= 95 ? '정상' : `${w[0]} ${w[1] ? w[1] + '%' : '부서짐'}`}</small></span><span class="ps">${row.map(([k, x]) => `<span class="${x ? '' : 'x'}">${k}<i><u class="${cl(x)}" style="width:${x}%"></u></i></span>`).join('')}</span>`;
      b.onclick = () => choose(i); box.appendChild(b); face(r, b.firstChild); });
  }
  const choose = i => { if (G.ok || i === G.i) return; const h = G.held; if (h) letGo(true); G.i = i; showMine(); tabs(); renderMine(); info(); snd('ui.click'); if (h) pick(h); };
  function tabs() {
    if (window.S3) return tabs3();
    $('.tabs').innerHTML = ''; G.M.my.forEach((r, i) => { const b = document.createElement('button'), mx = SIM.makeBot(r.build, 0, 1).max, hp = r.hp || mx, w = Object.keys(mx).filter(p => p !== 'body' && mx[p] > 0).map(p => [p, pct(hp[p] ?? mx[p], mx[p])]).sort((a, b) => a[1] - b[1])[0];
      b.className = i === G.i ? 'on' : ''; b.disabled = r.dead; b.dataset.mech = i; b.innerHTML = `${r.name}<small>${r.dead ? '부서짐' : w[1] >= 95 ? '정상' : `${KO[w[0]] || (w[0] === 'shield' ? '방패' : '무기')} ${w[1] ? w[1] + '%' : '부서짐'}`}</small>`;
      b.onclick = () => choose(i); $('.tabs').appendChild(b); });
  }
  const f1 = v => Math.round(v * 10) / 10;   // 격납고와 같은 자리까지(64.5를 65로 보이던 것)
  const loadTxt = l => `하중 ${f1(l.tot)} / ${f1(l.load)}${l.spdCut > 0 ? ` · 속도 -${Math.round(l.spdCut * 100)}%` : l.over > 0 ? ' · 적재량 초과' : ''}`;
  /** 하중: 3탄은 글자 아래 막대(지금 청록, 집은 부품을 달면 늘어나는 몫 호박, 적재량을 넘으면 빨강). 색은 조립 화면(inv2.js)과 같음 */
  function load(pre, l, was) {
    if (!window.S3) { ld.textContent = pre + loadTxt(l); return; } const w = v => Math.min(100, 100 * v / l.load), a = w(Math.min(was.tot, l.tot)), b = w(l.tot);
    ld.innerHTML = `<p>${pre}하중 <b>${f1(l.tot)}</b> / ${f1(l.load)}${loadTxt(l).split(' · ').slice(1).map(t => ` · ${t}`).join('')}</p><i><u style="width:${a}%"></u><u class="up" style="width:${b - a}%"></u></i>`;
  }
  function info() {
    const h = G.held, r = G.M.my[G.i]; let l = G.over; if (h && G.aim) l = SIM.loadOf(X.build(graft(G.rec, h, G.aim.k, isSh, X.wepMax ? X.wepMax(G.rec.asm) : 4).asm, G.i));
    ld.className = 'ld' + (l.over > 0 ? ' bad' : ''); load(`${r.name} `, l, G.over);
    const fix = !h && l.over > 0 ? lighten() : null; for (const b of el.querySelectorAll('.mine button.off')) b.classList.toggle('rec', !!fix && +b.dataset.off === fix.n);
    tip.textContent = h ? '빛나는 자리에 놓으면 장착됩니다. 떼어 낸 부품도 부서지지 않았으면 예비 칸에 남습니다.' : l.over > 0 ? (fix ? `적재량 초과. 표시된 무기(${X.short(fix.name)})를 떼면 ${loadTxt(fix.load)}` : G.hist.length ? '적재량 초과. 되돌리기를 누르면 장착하기 전으로 돌아갑니다.' : '적재량 초과. 더 가벼운 부품으로 바꾸세요.') : (G.got ? `${G.foe.name}에게서 부품 ${G.got}개를 회수했습니다. ` : '') + '부품을 기체로 끌면 장착되고, 무기를 누르거나 예비 칸으로 끌면 떼어집니다.';
    $('.un').hidden = !G.hist.length;
  }
  // ── 떼기 · 되돌리기 ──
  /** 뗄 수 있는 무기인지: 쏠 무기 하나는 남김 */
  const canOff = n => { const w = G.M.my[G.i].asm.weps; return isSh(w[n].name) || w.filter(x => !isSh(x.name)).length > 1; };
  /** 과적일 때 권할 것: 하나만 떼어 과적이 풀리는 것 중 가장 가벼운 것, 없으면 가장 무거운 것 */
  function lighten() {
    const L = G.rec.asm.weps.map((w, n) => canOff(n) ? { n, name: w.name, wt: BY[w.name].stats.무게 || 0 } : null).filter(Boolean).map(c => ({ ...c, load: SIM.loadOf(X.build(strip(G.rec, c.n, isSh).asm, G.i)) }));
    return L.filter(c => c.load.over <= 0).sort((a, b) => a.wt - b.wt)[0] || L.sort((a, b) => b.wt - a.wt)[0] || null;
  }
  const where = n => SLOT[slotOf(G.rec.asm, n)] || '무기';
  function renderMine() {
    const box = $('.mine'), asm = G.M.my[G.i].asm; if (G.held) return; box.innerHTML = '<h4>지금 달린 무기</h4>';
    asm.weps.forEach((w, n) => { const p = isSh(w.name) ? 'shield' : GUN[n], v = pct((G.rec.hp || G.rec.max)[p] ?? G.rec.max[p], G.rec.max[p]), ok = canOff(n), b = document.createElement('button');
      b.className = 'off'; b.dataset.off = n; b.disabled = !ok; b.innerHTML = `<b>${ok ? '떼기' : '마지막 무기'}</b>${X.short(w.name)}${star(w.name)}<small>${where(n)} · ${v ? v + '%' : '부서짐'} · 무게 ${BY[w.name].stats.무게}</small>`; b.onclick = () => detach(n); box.appendChild(b); });
  }
  const snap = () => ({ i: G.i, asm: clone(G.M.my[G.i].asm), hp: G.M.my[G.i].hp && { ...G.M.my[G.i].hp }, items: [...G.items], foes: G.M.en.map(r => r.hp && { ...r.hp }), did: G.did.length });
  function detach(n) {
    if (!G || G.ok || G.held || !canOff(n)) return; const r = G.M.my[G.i], was = r.spec, c = strip(G.rec, n, isSh), o = (G.R.guns[n] || {}).g; G.hist.push(snap());
    if (o) { G.my.updateMatrixWorld(true); sc.attach(o); G.fall.push({ o, v: V().set(-.9, 2, 1), w: V().set(2.4, 1, -2), t: 0 }); }
    const src = { asm: clone(G.rec.asm), spec: clone(was), team: 'A' }; if (c.out.hp > 0) G.items.push({ ...c.out, src });
    r.asm = c.asm; r.hp = c.hp; Object.assign(r, X.rebuild(c.asm, G.i)); X.taken(G.i, c.asm); save(); snd('asm.detach'); G.did.push(`${r.name}에서 ${X.short(c.out.name)} 뗌`);
    labels(); showMine(); tabs(); renderMine(); info();
  }
  function undo() {
    if (!G || G.ok || !G.hist.length) return; if (G.held) letGo(true); const h = G.hist.pop(), r = G.M.my[h.i]; G.i = h.i; r.asm = h.asm; r.hp = h.hp; Object.assign(r, X.rebuild(h.asm, h.i)); X.taken(h.i, h.asm);
    G.items = h.items; h.foes.forEach((hp, k) => { G.M.en[k].hp = hp; }); G.did.length = h.did; for (const it of G.items) { if (it.wreck && !it.o.parent && it.home) seat(it); it.back = null; }
    save(); snd('asm.arm'); labels(); showMine(); tabs(); renderMine(); info();
  }
  $('.un').onclick = undo;
  // 내 기체의 무기를 누르면 "떼기" 단추가 뜨고, 잡아서 예비 칸으로 끌면 떼어짐
  let popB = null, pull = null;
  function pop(n, x, y) {
    if (popB) popB.remove(); popB = null; if (n == null) return; const c = vw.getBoundingClientRect(), z = X.UZ(), b = popB = document.createElement('button');
    b.className = 'pop'; b.disabled = !canOff(n); b.textContent = `${X.short(G.rec.asm.weps[n].name)} ${b.disabled ? '· 마지막 무기' : '떼기'}`; b.style.left = `${(x - c.left) / z}px`; b.style.top = `${(y - c.top) / z}px`; b.onclick = () => detach(n); vw.appendChild(b);
  }
  const mineAt = (x, y) => { ray.setFromCamera(ndc(x, y), cam); let best = null; G.rec.asm.weps.forEach((w, n) => { const g = (G.R.guns[n] || {}).g, h = g && ray.intersectObject(g, true).find(q => seen(q.object)); if (h && (!best || h.distance < best.d)) best = { n, d: h.distance }; }); return best && best.n; };
  const overBin = (x, y) => { const r = $('.foe').getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  function endPull(e) {
    const p = pull; if (!p || e.pointerId !== p.id) return; pull = null; el.classList.remove('drop'); if (p.tag) p.tag.remove(); if (!G || e.type !== 'pointerup') return;
    if (!p.tag) pop(p.n, e.clientX, e.clientY); else if (overBin(e.clientX, e.clientY)) detach(p.n);
  }
  addEventListener('pointermove', e => {
    if (!G || !pull || e.pointerId !== pull.id) return; if (!pull.tag) { if (Math.hypot(e.clientX - pull.x, e.clientY - pull.y) < 8 || !canOff(pull.n)) return; pull.tag = document.createElement('button'); pull.tag.className = 'pop drag'; pull.tag.textContent = `${X.short(G.rec.asm.weps[pull.n].name)}, 예비 칸에 놓기`; vw.appendChild(pull.tag); snd('asm.detach'); }
    const c = vw.getBoundingClientRect(), z = X.UZ(); pull.tag.style.left = `${(e.clientX - c.left) / z}px`; pull.tag.style.top = `${(e.clientY - c.top) / z}px`; el.classList.toggle('drop', overBin(e.clientX, e.clientY));
  });
  addEventListener('pointerup', endPull); addEventListener('pointercancel', endPull);
  el.addEventListener('pointerdown', () => { if (G && G.t !== Infinity) G.t = Math.max(G.t, MORE); }, true);

  // ── 집기 · 놓기 ──
  let drag = null; const ray = new T.Raycaster(); ray.layers.enableAll();
  const ndc = (x, y) => { const r = cv.getBoundingClientRect(); return new T.Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - r.top) / r.height * 2); };
  const seen = o => { if (o.userData.outline) return false; for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const under = (x, y) => { ray.setFromCamera(ndc(x, y), cam); let best = null; for (const it of G.items) { if (it === G.held || !it.wreck || !it.o.parent) continue; const h = ray.intersectObject(it.o, true).find(q => seen(q.object)); if (h && (!best || h.distance < best.d)) best = { it, d: h.distance }; } return best && best.it; };
  function grab(e, it, card) { if (G.ok || drag) return; drag = { card, id: e.pointerId, x: e.clientX, y: e.clientY, it, was: G.held === it, touch: e.pointerType === 'touch' }; }
  pad.addEventListener('pointerdown', e => { if (!G || !G.R) return; if (G.ok) return; let it = under(e.clientX, e.clientY); if (!it) for (const [a, b] of [[-18, 0], [18, 0], [0, -18], [0, 18]]) if (it = under(e.clientX + a, e.clientY + b)) break;
    pop(); if (it) return grab(e, it); if (!G.held) { const n = mineAt(e.clientX, e.clientY); if (n != null) { e.preventDefault(); pull = { n, id: e.pointerId, x: e.clientX, y: e.clientY }; } return; } if (G.held) { const t = near(e.clientX, e.clientY, 60); if (t) { G.aim = t; mount(t); } else letGo(); } });
  addEventListener('pointermove', e => {
    if (!G || !G.R) return; if (!drag) { pad.style.cursor = e.target === pad && !G.ok && under(e.clientX, e.clientY) ? 'grab' : ''; return; } if (e.pointerId !== drag.id) return;
    if (!drag.on) { const dx = Math.abs(e.clientX - drag.x), dy = Math.abs(e.clientY - drag.y); if (Math.hypot(dx, dy) < 8) return; if (drag.card && drag.touch && (wide() ? dx < dy : dy < dx)) { drag = null; return; } drag.on = true; if (G.held !== drag.it) hold(drag.it); }
    drag.cx = e.clientX; drag.cy = e.clientY - (drag.touch ? 40 : 0); const t = near(drag.cx, drag.cy, wide() ? PULL.reach : PULL.phone); aim(t); });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!G) return; if (!d.on) return d.was ? letGo() : pick(d.it); if (e.type === 'pointerup' && G.aim) mount(G.aim); else letGo(); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  addEventListener('keydown', e => { if (!G || !G.R || e.key !== 'Escape') return; e.stopPropagation(); if (G.held) letGo(); }, true);
  $('.no').onclick = () => { if (G && G.R) { snd('ui.click'); shut(); } };

  function pick(it) { if (!G || G.ok) return; hold(it); }
  function hold(it) {
    guide('hold');
    pop(); if (G.held) letGo(true); G.held = it; if (!it.wreck) { fetchObj(it); const c = it.b.getBoundingClientRect(), q = G.my.position.clone().project(cam), n = ndc(c.left + c.width / 2, c.top + c.height / 2); it.o.position.set(n.x, n.y, q.z).unproject(cam); it.o.quaternion.copy(it.loose.q); it.o.scale.copy(it.loose.s); sc.add(it.o); it.home = null; } else it.home = it.home || { p: it.o.parent, m: it.o.matrix.clone(), pos: it.o.position.clone(), q: it.o.quaternion.clone(), s: it.o.scale.clone() };
    G.en.updateMatrixWorld(true); if (it.wreck) sc.attach(it.o); it.from = it.o.getWorldPosition(V()); it.fq = it.o.quaternion.clone(); it.v = V(); snd('asm.detach'); F.weld(it.from, .8); it.b.classList.add('h');
    // 붙일 수 있는 자리: 무기는 네 자리 어디든, 하체·관제 모듈은 제자리
    const wp = GUN.includes(it.part) || it.part === 'shield', swing = wp && !!(SIM.C.bodyType[(BY[G.rec.asm.body] || {}).bodyType] || {}).noSwing && BY[it.name].family === '근접' && !BY[it.name].stats.미는힘, two = n => !!window.NEW3 && NEW3.two(BY[n]), held2 = wp && G.rec.asm.weps.some(w => two(w.name)), ks = swing || held2 && isSh(it.name) || wp && two(it.name) && !(SIM.C.bodyType[(BY[G.rec.asm.body] || {}).bodyType] || {}).arm ? [] : wp && two(it.name) ? [0] : wp ? [0, 1, 2, 3, 4, 5].filter(k => (G.R.slotAt || [])[k] && !(held2 && k === 1) && (!X.wepMax || k < X.wepMax(G.rec.asm) || slotIdx(G.rec.asm, k) >= 0)) : [it.part], box = $('.mine'); box.innerHTML = '';
    G.tg = ks.map(k => { const b = document.createElement('button'), i = wp ? slotIdx(G.rec.asm, k) : -1, p = !wp ? k : i < 0 ? null : isSh(G.rec.asm.weps[i].name) ? 'shield' : GUN[i], n = !wp ? G.rec.asm[k] : i < 0 ? '' : G.rec.asm.weps[i].name, v = p && pct((G.rec.hp || G.rec.max)[p] ?? G.rec.max[p], G.rec.max[p]);
      b.dataset.at = k; b.innerHTML = `${wp ? SLOT[k] : KO[k] + ' 자리'}<small>${p ? `지금 ${X.short(n)}${star(n)} ${v ? v + '%' : '부서짐'}` : '비어 있음'}</small>`; box.appendChild(b); const t = { k, b, i, part: p }; b.onclick = () => { if (G && G.held === it) mount(t); }; b.onpointerenter = b.onfocus = () => { if (!drag && G && G.held) { G.hover = t; aim(t); } }; b.onpointerleave = () => { if (!drag && G) aim(null); }; return t; })
      .filter(t => { const last = it.part === 'shield' && t.part && t.part !== 'shield' && G.rec.asm.weps.filter(w => !isSh(w.name)).length < 2; if (last) t.b.remove(); return !last; });   // 쏠 무기 하나는 남김
    if (RA.slotUse3) RA.slotUse3(G.R, wp ? it.name : null); if (!wp) aim(G.tg[0]); info(); if (swing) tip.textContent = '포탑형 바디에는 휘두르는 무기를 달 수 없습니다. 위에서 다른 기체를 고르세요.'; else if (wp && !ks.length) tip.textContent = held2 ? '양손 무기를 든 기체에는 방패를 달 수 없습니다.' : '양손 무기는 두 팔이 있는 바디에만 달 수 있습니다.';
  }
  function letGo(now) { const it = G.held; if (!it) return; guide('open'); aim(null); G.held = null; if (!it.wreck) now = true; it.b.classList.remove('h'); $('.mine').innerHTML = ''; G.tg = null; F.tug(null); if (now) seat(it); else { it.back = 0; it.bp = it.o.position.clone(); it.bq = it.o.quaternion.clone(); snd('asm.arm'); } renderMine(); info(); }
  function seat(it) { if (!it.wreck) { it.o.removeFromParent(); return; } const h = it.home; h.p.add(it.o); it.o.position.copy(h.pos); it.o.quaternion.copy(h.q); it.o.scale.copy(h.s); it.back = null; }
  function aim(t) { if (G.aim === t) return; if (G.aim) { G.aim.b.classList.remove('t'); if (G.gh) { G.gh.removeFromParent(); G.gh = null; } if (drag && !t) F.letGo(); F.tug(null); } G.aim = t; G.u = 1; G.lock = false; if (t) { t.b.classList.add('t'); snd('ui.hover'); if (typeof t.k === 'number') G.gh = RA.ghost3(G.R, G.held.name, t.k); } info(); }
  const anchor = t => typeof t.k === 'number' ? G.R.bd.g.localToWorld(V().copy(G.R.slotAt[t.k].p)) : (t.k === 'legs' ? G.R.lg.g : G.R.hd).getWorldPosition(V());
  const scr = p => { const r = cv.getBoundingClientRect(), q = p.clone().project(cam); return [r.left + (q.x + 1) / 2 * r.width, r.top + (1 - q.y) / 2 * r.height]; };
  function near(x, y, reach) {
    if (!G.tg) return null; let b = null, bd = reach; for (const t of G.tg) { const [ax, ay] = scr(anchor(t)), r = t.b.getBoundingClientRect(), dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom); let d = Math.hypot(ax - x, ay - y); if (typeof t.k !== 'number') d *= .6; if (dx + dy === 0) d = Math.min(d, reach * .3); if (t === G.aim) d = d / 1.18 - 6; if (d < bd) { bd = d; b = t; } }
    if (b) G.nu = Math.max(0, bd) / reach; return b;
  }

  // ── 붙이기: 원래 부품이 떨어져 나가고, 새 부품이 꽂히며 불꽃과 쿵 ──
  function mount(t) {
    const it = G.held; if (!it || G.ok) return; G.hist.push(snap()); const r = G.M.my[G.i], n = graft(G.rec, it, t.k, isSh, X.wepMax ? X.wepMax(G.rec.asm) : 4); aim(null); it.b.classList.remove('h'); $('.mine').innerHTML = ''; G.tg = null; G.held = null; F.tug(null);
    let o = null; if (t.part) o = objOf(G.R, t.part, G.rec.asm); const old = G.R, out = typeof t.k === 'number' ? old.slotAt[t.k].n.clone().transformDirection(old.bd.g.matrixWorld) : V().set(-.5, t.k === 'head' ? .4 : 0, .8);
    if (o) { G.my.updateMatrixWorld(true); sc.attach(o); G.fall.push({ o, v: out.multiplyScalar(t.k === 'legs' ? 2.6 : 1.7).add(V().set(0, t.k === 'legs' ? .6 : 1.9, .7)), w: V().set(2 + Math.random() * 2, Math.random() * 2, -2.5), t: 0 }); }
    const was = r.spec; r.asm = n.asm; r.hp = n.hp; Object.assign(r, X.rebuild(n.asm, G.i)); it.o.removeFromParent(); X.taken(G.i, n.asm); const src = { asm: clone(G.rec.asm), spec: clone(was), team: 'A' }; const wr = it.tag >= 0 && G.M.en[it.tag]; if (wr) wr.hp = { ...(wr.hp || SIM.makeBot(wr.build, 0, 1).max), [it.part]: 0 };   // 떼어 온 무기는 상대가 지원 사격에 못 씀
    G.items = G.items.filter(x => x !== it); for (const c of n.out) if (c.hp > 0) G.items.push({ ...c, src }); save(); labels(); showMine();
    const wi = typeof t.k === 'number' ? slotIdx(n.asm, t.k) : -1, ob = wi >= 0 ? G.R.guns[wi].g : t.k === 'head' ? G.R.hd : null, ax = wi >= 0 ? G.R.slotAt[t.k].n.clone() : V().set(0, 1, 0);
    G.drop = { ob: ob || G.R.mirror, base: (ob || G.R.mirror).position.clone(), ax, h: wi >= 0 ? .6 : .55, t: 0, kind: wi >= 0 ? 'w' : t.k, wt: BY[it.name].stats.무게 || 60, name: it.name };
    tabs(); renderMine(); info(); G.ok = `${r.name} ${typeof t.k === 'number' ? SLOT[t.k] : KO[t.k]}에 ${X.short(it.name)}`; el.classList.add('ok'); G.did.push(G.ok); tip.textContent = '장착 완료'; load(`${G.ok} · `, G.over, G.over); G.okT = 0; for (const x of [it, ...G.items]) for (const [m, c, k] of x.mats || []) { m.emissive.copy(c); m.emissiveIntensity = k; }
  }

  // ── 매 화면 ──
  const wq = new T.Quaternion(), want = V(), tmp = V();
  function loop(now) {
    if (!G) return; raf = requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(0, (now - G.last) / 1000)); G.last = now; G.tt += dt; const w = vw.clientWidth, h = vw.clientHeight;
    if (ren.domElement.width !== Math.floor(w * ren.getPixelRatio()) || ren.domElement.height !== Math.floor(h * ren.getPixelRatio())) ren.setSize(w, h, false);   // three.js는 내림
    place();
    const R = G.R; R.bd.g.position.y = (R.bd0 ?? (R.bd0 = R.bd.g.position.y)) + Math.sin(G.tt * 1.6) * .015; F.tick(dt, R); R.mirror.updateMatrixWorld(true);
    if (!G.ok) { const k = .5 + .5 * Math.sin(G.tt * 4.5); for (const it of G.items) if (it.wreck) for (const [m] of it.mats) { m.emissive.setHex(it === G.held ? 0x7fe8ff : 0xf2a020); m.emissiveIntensity = it === G.held ? .14 : .03 + k * .26; } }
    // 부서진 기체에서 이따금 튀는 불꽃
    if ((G.sp = (G.sp ?? .6) - dt) <= 0) { G.sp = 1.1 + Math.random() * 1.8; if (G.W) F.weld(G.W.bd.g.getWorldPosition(V()), .45); }
    if (G.held) carry(dt); for (const it of G.items) if (it.back != null) { it.back = Math.min(1, it.back + dt * 5); const u = it.back * (2 - it.back); it.home.p.updateWorldMatrix(true, false); it.o.position.lerpVectors(it.bp, it.from, u); it.o.quaternion.slerpQuaternions(it.bq, it.fq, u); if (it.back >= 1) seat(it); }
    for (const f of G.fall) { f.t += dt; if (f.rest) { if (f.t > 2.4) f.o.visible = false; continue; } f.v.y -= 9.8 * dt; f.o.position.addScaledVector(f.v, dt); f.o.rotation.x += f.w.x * dt; f.o.rotation.y += f.w.y * dt; f.o.rotation.z += f.w.z * dt; const lo = f.o.position.y - .25; if (lo < 0 && f.v.y < 0) { f.o.position.y = .25; if (!f.hit) snd('asm.drop', { rate: 1.3, vol: .8 }); f.hit = 1; f.v.y *= -.3; f.v.x *= .5; f.v.z *= .5; f.w.multiplyScalar(.4); if (Math.abs(f.v.y) < .5) f.rest = 1; } }
    const D = G.drop; if (D) { D.t += dt; const u = Math.min(1, D.t / .15), off = D.h * (1 - u * u) / (D.ob.parent ? D.ob.parent.getWorldScale(tmp).y : 1); D.ob.position.copy(D.base).addScaledVector(D.ax, off); if (u >= 1) { D.ob.position.copy(D.base); R.mirror.updateMatrixWorld(true); const at = D.kind === 'legs' ? R.bd.g.getWorldPosition(V()) : D.ob.getWorldPosition(V()); F.hit(D.kind, at, { wt: D.wt, dir: D.kind === 'w' ? D.ax : null }); if (D.kind === 'w' && D.name) F.lock(G.rec.asm, D.name, BY); try { navigator.vibrate && navigator.vibrate(25); } catch (e) {} G.drop = null; } }
    lines(); ren.render(sc, cam); if (ren.info.programs.length !== G.pn) { RA.keep3(ren); G.pn = ren.info.programs.length; }
    if (G.ok) { if ((G.okT += dt) > 1.3) { G.ok = null; el.classList.remove('ok'); info(); guide('done'); } return; }
    const stop = G.did.length && G.over.over > 0; if (G.t !== Infinity && !G.held && !pull && !stop) G.t -= dt; const s = G.t === Infinity ? '시간 제한 없음' : stop ? '시간 멈춤' : Math.max(0, Math.ceil(G.t)) + '초'; if (clock.textContent !== s) clock.textContent = s; if (G.t <= 0) shut();
  }
  /** 집은 부품: 손끝을 따라오다가 자리에 가까우면 자석처럼 끌려감. 누르기로 집었으면 그 자리에 떠 있음 */
  function carry(dt) {
    const it = G.held, t = G.aim; let k = 0;
    if (t) { const wp = typeof t.k === 'number', a = anchor(t); if (drag) G.u += (Math.min(1, G.nu ?? 1) - G.u) * Math.min(1, dt * 18); else G.u += (.45 - G.u) * Math.min(1, dt * 8); k = 1 - G.u;
      const n = wp ? tmp.copy(G.R.slotAt[t.k].n).transformDirection(G.R.bd.g.matrixWorld) : tmp.set(0, t.k === 'head' ? 1 : 0, t.k === 'head' ? .2 : 2.4); a.addScaledVector(n, wp ? .34 : .5);
      if (drag) { const c = ndc(drag.cx, drag.cy); want.copy(a).project(cam); want.set(c.x, c.y, want.z).unproject(cam).sub(a).multiplyScalar(G.u ** (PULL.pow - 1)).add(a); } else want.copy(a).addScaledVector(n, .5 * G.u).add(V().set(0, Math.sin(G.tt * 4) * .04, .3));
      const near = drag ? k : .5; F.arc(dt, anchor(t), it.o.position.clone(), near); F.tug(wp ? G.R.slotAt[t.k].n : null, near); G.zap = (G.zap || 0) - dt; if (G.zap <= 0) { G.zap = .34 - near * .2; snd('asm.weld', { rate: 1.5 + near * .5, vol: .1 + near * .2 }); }
      if (drag && !G.lock && G.u < .22) { G.lock = true; snd('asm.ratchet', { rate: 1.2, vol: .6 }); } else if (G.lock && G.u > .45) { G.lock = false; snd('asm.lever', { rate: 1.3, vol: .5 }); }
      (wp ? G.R.bd.g : t.k === 'head' ? G.R.hd : G.R.lg.g).getWorldQuaternion(wq);
    } else { if (drag && drag.on) { const c = ndc(drag.cx, drag.cy); want.copy(it.from).project(cam); want.set(c.x, c.y, want.z - .003).unproject(cam); } else want.copy(it.from).add(V().set(0, .35 + Math.sin(G.tt * 3) * .05, .6)); wq.copy(it.fq); }
    it.o.position.lerp(want, Math.min(1, dt * (t ? 16 : 24))); it.o.quaternion.slerp(wq, Math.min(1, dt * 9)); if (k > .3) { it.o.position.x += (Math.random() - .5) * k * .025; it.o.position.y += (Math.random() - .5) * k * .025; }
  }
  function lines() {
    const z = X.UZ(), c = vw.getBoundingClientRect(), W = wide(); let s = ''; const ln = (b, p, col, on) => { const r = b.getBoundingClientRect(), foe = col === '#f2b134'; const x = W ? (foe ? r.left : r.right) : r.left + r.width / 2, y = W ? r.top + r.height / 2 : foe ? r.bottom : r.top, [px, py] = scr(p); s += `<line x1="${((x - c.left) / z).toFixed(1)}" y1="${((y - c.top) / z).toFixed(1)}" x2="${((px - c.left) / z).toFixed(1)}" y2="${((py - c.top) / z).toFixed(1)}" stroke="${col}" stroke-width="${on ? 2.4 : 1.2}" stroke-opacity="${on ? 1 : .55}"/><circle cx="${((px - c.left) / z).toFixed(1)}" cy="${((py - c.top) / z).toFixed(1)}" r="${on ? 6 : 4}" fill="${col}"/>`; };
    if (!G.ok) { if (!G.held) for (const it of G.items) if (it.wreck && it.o.parent && it.back == null && G.cards.some(c => c.all[0] === it)) ln(it.b, mid(it), '#f2b134'); if (G.tg) for (const t of G.tg) ln(t.b, anchor(t), '#7fe8ff', t === G.aim); } svg.innerHTML = s;
  }
  const mid = it => { if (!it.c) { G.en.updateMatrixWorld(true); it.c = it.o.worldToLocal(boxOf(it.o).getCenter(V())); } return it.o.localToWorld(V().copy(it.c)); };

  return { open, warm, get on() { return !!G; }, get state() { return G && { items: G.items.map(i => i.part), bin: G.items.map(i => `${i.name} ${Math.round(i.hp)}/${i.max}`), held: G.held && G.held.part, aim: G.aim && G.aim.k, ok: G.ok, t: G.t, i: G.i, at: i => scr(mid(G.items[i])), slot: k => { const t = G.tg && G.tg.find(t => t.k === k); return t && scr(anchor(t)); } }; } };
}
