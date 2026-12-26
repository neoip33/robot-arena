/* 무기에 붙인 속성 장치와 속성 게이지가 보이는 것 (2026-12-26 윤호 "속성 색깔로 게이지 채우고 터지는 효과를 제대로 보이면되"). 설명 docs/ELEMENTS.md
   전투 계산(battle-sim.js C.infuse)의 bot.inf·infCap·t·이벤트 infuse를 읽기만 하고 바꾸지 않음. 시험장(lab.js)이 받아서 켬
     1) 장치: 무기를 무는 고리 둘과 빛나는 액체 통. 무기 크기에 맞춰 코드로 그림
     2) 탄: 장치를 단 무기의 탄에 속성 색 빛줄기
     3) 게이지: 이름 옆 막대. 맞을 때마다 차고, 걸려 있는 동안은 남은 시간이 줄어듦
     4) 터짐: 속성 색 고리와 파편, 이름과 효과 글자, 소리 */
const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z);
export const ELEM = {
  acid: { n: '부식', css: '#9dff3a', c: 0x9dff3a, on: '장갑 부식', snd: 'hit.chem.acid', fx: 'melt', say: e => `장갑 ${e.val}mm 녹음` },
  fire: { n: '화염', css: '#ff8a4a', c: 0xff6a2a, on: '불타는 중', snd: 'hit.chem.fire', fx: 'heat', t: 'burn', say: e => `${sec(e.dur)}초 동안 불탐` },
  emp: { n: '전기', css: '#c49dff', c: 0xa67cff, on: '사격 방해', snd: 'hit.chem.emp', fx: 'shock', t: 'mute', say: e => `${sec(e.dur)}초 동안 사격 방해` },
  cold: { n: '빙결', css: '#7fe4ff', c: 0x5fd8ff, on: '둔화', snd: 'hit.chem.slow', t: 'cold', say: e => `${sec(e.dur)}초 동안 속도 -${e.val}%` } };
const sec = v => +v.toFixed(1), CFG = { w: 108, h: 17, gap: 3, ring: .7, shards: 30, say: 1.6 };

let kit = null, SIM = null;
function setup(b) {   // 전투가 새로 열릴 때마다 한 벌
  const add = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }), put = o => { o.frustumCulled = false; o.layers.enableAll(); o.castShadow = false; b.scene.add(o); return o; };
  const line = new T.BoxGeometry(1, 1, 1).translate(0, 0, -.5), ring = new T.RingGeometry(.86, 1, 40).rotateX(-Math.PI / 2), shard = new T.OctahedronGeometry(1, 0).scale(.5, 1.6, .5);
  kit = { b, S: b.S, ev: 0, wait: [], pops: [], say: [], full: { A: {}, B: {} }, shown: { A: {}, B: {} }, E: {}, dev: { metal: new T.MeshToonMaterial({ color: 0x3a4654, gradientMap: b.GRAD }), ring: new T.MeshToonMaterial({ color: 0x8b98a6, gradientMap: b.GRAD }) } };
  for (const k in ELEM) { const m = add(ELEM[k].c); kit.E[k] = { trace: put(new T.InstancedMesh(line, m, 48)), shard: put(new T.InstancedMesh(shard, m, CFG.shards * 3)), ring: [0, 1, 2].map(() => { const o = put(new T.Mesh(ring, add(ELEM[k].c))); o.visible = false; return o; }), foot: ['A', 'B'].map(() => { const x = add(ELEM[k].c); x.opacity = .35; const o = put(new T.Mesh(ring, x)); o.visible = false; return o; }),
    glow: new T.MeshBasicMaterial({ color: ELEM[k].c }) }; kit.E[k].trace.count = kit.E[k].shard.count = 0; }
}

/* 장치 모양: 무기 윗면에 얹힌 통(+z = 총구 쪽), 앞뒤 고리가 무기를 물고 짧은 관이 앞으로 이어짐 */
function boxOf(g) { const inv = g.matrixWorld.clone().invert(), B = new T.Box3(), q = new T.Box3(); g.traverse(o => { if (!o.isMesh || !o.geometry || o.userData.infuse || !o.visible) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); B.union(q.copy(o.geometry.boundingBox).applyMatrix4(inv.clone().multiply(o.matrixWorld))); }); return B; }
function device(els, L, W, H) {
  const g = new T.Group(), r = Math.max(.05, Math.min(.12, Math.max(W, H) * .22)), len = Math.max(.24, Math.min(.62, L * .34)), n = els.length, { metal, ring } = kit.dev;
  const cyl = (a, h, m, x, y, z, o = {}) => { const e = new T.Mesh(new T.CylinderGeometry(a, o.b || a, h, 14), m); e.rotation.x = Math.PI / 2; e.position.set(x, y, z); g.add(e); return e; };
  els.forEach((k, i) => { const x = n > 1 ? (i ? 1 : -1) * r * 1.15 : 0, y = r * 1.05;
    cyl(r * .82, len * .74, kit.E[k].glow, x, y, 0); for (const s of [-1, 1]) { cyl(r * 1.08, len * .17, metal, x, y, s * len * .42); cyl(r * .55, len * .1, ring, x, y, s * len * .55); }   // 빛나는 통과 양 끝 뚜껑
    for (const a of [0, 2.09, 4.19]) { const b = new T.Mesh(new T.BoxGeometry(r * .16, r * .16, len * .8), metal); b.position.set(x + Math.cos(a + .5) * r * .95, y + Math.sin(a + .5) * r * .95, 0); g.add(b); }   // 통을 지키는 살대
    const pipe = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(x, y, len * .58), V(x, y * .9, len * .8), V(x * .5, -r * .2, len * 1.05)]), 10, r * .2, 6), ring); g.add(pipe); });
  for (const s of [-1, 1]) { const c = new T.Mesh(new T.BoxGeometry(Math.max(r * 2.4 * n, W * .72), r * .35, len * .13), ring); c.position.set(0, 0, s * len * .3); g.add(c); }   // 무기를 무는 받침
  g.traverse(o => { o.userData.infuse = 1; o.layers.enableAll(); o.castShadow = false; }); return g;
}
function mount(R, bot) {
  if (R.infOf === bot && R.infSet && R.infSet.every(o => o.parent)) return;
  for (const o of R.infSet || []) { o.parent && o.parent.remove(o); o.traverse(m => m.geometry && m.geometry.dispose()); } R.infSet = []; R.infOf = bot;
  for (const g of bot.guns) { const G = R.guns[SIM.GUN_PARTS.indexOf(g.part)]; if (!G || !g.w.inf || !g.w.inf.length) continue; G.g.updateWorldMatrix(true, true); const B = boxOf(G.g); if (B.isEmpty()) continue; const s = B.getSize(V(0, 0, 0)), c = B.getCenter(V(0, 0, 0)), d = device(g.w.inf, s.z, s.x, s.y); d.position.set(c.x, B.max.y - s.y * .06, c.z - s.z * .12); G.g.add(d); R.infSet.push(d); }
}

const _M = new T.Matrix4(), _q = new T.Quaternion(), _s = V(1, 1, 1), _z = V(0, 0, 1), _a = V(0, 0, 0), _d = V(0, 0, 0);
const infOfShot = (S, e) => { const g = S[e.who].guns.find(g => g.part === (e.gun || 'weapon')); return g && g.w.inf && g.w.inf.length ? g.w.inf : null; };
function pop(b, e) {
  const E = ELEM[e.k], R = b.R[e.who], p = R.mirror.position, hk = R.hk || 1; kit.pops.push({ k: e.k, w: e.who, t: 0, res: e.res, hk, i: kit.pops.length, L: Array.from({ length: e.res ? 10 : CFG.shards }, () => { const a = Math.random() * 6.283, u = Math.random(), v = (1.6 + Math.random() * 3.6) * hk; return { p: V(p.x, (R.ey || 0) + (.8 + u * 1.2) * hk, p.z), v: V(Math.cos(a) * v, (1 + Math.random() * 3) * (e.k === 'fire' ? 1.6 : 1), Math.sin(a) * v), r: Math.random() * 6 }; }) });
  kit.say.push({ w: e.who, t: 0, k: e.k, a: e.leak ? `${E.n} 장치 파손` : `${E.n} 발동`, b: E.say(e) + (e.res ? ' (속성 장갑이 막음)' : '') });
  const pan = { vol: e.res ? .5 : 1 }; window.SND && (SND.play(E.snd, pan), e.res || SND.play('ult.shockwave', { vol: .35 }));
  if (E.fx && !e.res && window.AMMO3) AMMO3.hit({ who: e.who, part: 'body', fx: E.fx, dur: e.dur, val: e.val });
}
function tick(b, dt) {
  if (!SIM.C.infuse.on || !b || !b.S || !b.R) return; if (!kit || kit.b !== b) setup(b); const S = b.S;
  if (kit.S !== S) { kit.S = S; kit.ev = 0; kit.wait = []; kit.pops = []; kit.say = []; kit.shown = { A: {}, B: {} }; }
  for (const w of ['A', 'B']) if (!b.R[w].dead3) mount(b.R[w], S[w]);
  for (; kit.ev < S.events.length; kit.ev++) { const e = S.events[kit.ev]; if (e.type === 'infuse') kit.wait.push(e); }
  kit.wait = kit.wait.filter(e => S.time < Math.min(e.arrive, e.t + .35) || (pop(b, e), false));
  const n = {}; for (const k in ELEM) n[k] = 0;
  for (const f of b.FX) { if (f.done || f.e.kind === '근접' || !f.seen && S.time < f.t0) continue; const L = infOfShot(S, f.e); if (!L) continue; const tt = (S.time - f.t0) / (f.t1 - f.t0); if (tt <= 0 || tt >= 1) continue;
    const k = L[(f.infN ??= Math.floor(Math.random() * L.length))], X = kit.E[k].trace; if (n[k] >= 48) continue; const big = f.e.kind !== '소구경'; if (f.ctrl) { const u = 1 - tt; _a.set(0, 0, 0).addScaledVector(f.from, u * u).addScaledVector(f.ctrl, 2 * u * tt).addScaledVector(f.to, tt * tt); } else _a.lerpVectors(f.from, f.to, tt); _d.copy(f.to).sub(f.from).normalize(); _q.setFromUnitVectors(_z, _d); const l = Math.min(big ? 5 : 3.2, f.from.distanceTo(_a)); _s.set(big ? .34 : .15, big ? .34 : .15, l); X.setMatrixAt(n[k]++, _M.compose(_a, _q, _s)); }
  for (const k in ELEM) { const X = kit.E[k]; X.trace.count = n[k]; X.trace.instanceMatrix.needsUpdate = true; let m = 0; X.ring.forEach(o => { o.visible = false; });
    kit.pops.filter(q => q.k === k).slice(-3).forEach((q, i) => { const R = b.R[q.w], u = q.t / CFG.ring, o = X.ring[i]; if (u < 1) { o.visible = true; o.position.set(R.mirror.position.x, .12 + u * 1.1 * q.hk, R.mirror.position.z); const s = (q.res ? 1.6 : 3.6) * q.hk * (1 - (1 - u) * (1 - u)) + .4; o.scale.set(s, 1, s); o.material.opacity = .9 * (1 - u); }
      for (const h of q.L) { if (m >= CFG.shards * 3) break; h.v.y -= 6 * dt; h.p.addScaledVector(h.v, dt); if (h.p.y < .05) h.p.y = .05; const z = Math.max(0, 1 - q.t / 1.1) * .11 * Math.sqrt(q.hk); _q.setFromAxisAngle(_z, h.r + q.t * 5); X.shard.setMatrixAt(m++, _M.compose(h.p, _q, _s.set(z, z, z))); } });
    X.shard.count = m; X.shard.instanceMatrix.needsUpdate = true;
    X.foot.forEach((o, i) => { const w = 'AB'[i], B = S[w], R = b.R[w], on = ELEM[k].t && B.t[ELEM[k].t] > 0 && !B.dead && !R.dead3 && !b.cine; o.visible = !!on; if (on) { const s = 1.5 * (R.hk || 1) * (1 + .05 * Math.sin(b.t * 6)); o.position.set(R.mirror.position.x, .06 + (R.ey || 0), R.mirror.position.z); o.scale.set(s, 1, s); } }); }
  kit.pops = kit.pops.filter(q => (q.t += dt) < 1.1); kit.say = kit.say.filter(q => (q.t += dt) < CFG.say);
}

/* 이름 옆 막대. 상대가 단 장치의 속성은 비어 있어도 보여 줘서 차오르는 것이 보임 */
function rows(b, w) {
  const S = b.S, B = S[w], R = b.R[w]; if (!B || B.dead || R.dead3 || b.cine || b.result) return []; const foe = S[w === 'A' ? 'B' : 'A'], has = new Set(foe.guns.flatMap(g => g.w.inf || []));
  return Object.keys(ELEM).map(k => { const t = ELEM[k].t ? B.t[ELEM[k].t] || 0 : 0, m = kit.shown[w], v = Math.min(1, B.inf[k] / B.infCap); m[k] = t > 0 ? 0 : (m[k] || 0) + (v - (m[k] || 0)) * .25; if (t > 0) kit.full[w][k] = Math.max(kit.full[w][k] || 0, t); else kit.full[w][k] = 0; return { k, t, u: t > 0 ? t / kit.full[w][k] : m[k], see: has.has(k) || t > 0, arm: B.b.elArmor === k }; }).filter(r => r.see || r.arm); }
const place = (x, y, W, n) => { const out = x + 52 + CFG.w < W - 6, l = Math.max(6, out ? x + 52 : x - 52 - CFG.w); return { x0: l, x1: l + CFG.w, y0: y - 30, y1: y - 30 + n * (CFG.h + CFG.gap) }; };
const head = (b, w, scr) => { const R = b.R[w]; return scr(R.mirror.position.clone().setY((R.ey || 0) + .4 + 3.3 * (R.hk || 1))); };
function layout(b, scr, W) {   // 두 기체의 막대 자리. 붙어 싸워 겹치면 뒤엣것을 아래로 내림
  const out = []; for (const w of ['A', 'B']) { const L = rows(b, w), [x, y, ok] = head(b, w, scr); if (ok === false || !L.length) continue; const q = place(x, y, W, L.length), o = out[0] && out[0].q; if (o && q.x0 < o.x1 && q.x1 > o.x0 && q.y0 < o.y1 && q.y1 > o.y0) { const d = o.y1 - q.y0; q.y0 += d; q.y1 += d; } out.push({ L, q }); } return out; }
function draw(g, b, scr, W) {
  g.save(); g.textBaseline = 'alphabetic';
  for (const { L, q } of layout(b, scr, W)) {
    L.forEach((r, i) => { const y0 = q.y0 + i * (CFG.h + CFG.gap), E = ELEM[r.k], on = r.t > 0; g.fillStyle = 'rgba(8,14,22,.86)'; g.fillRect(q.x0, y0, CFG.w, CFG.h); g.globalAlpha = on ? .55 + .2 * Math.sin(b.t * 12) : .5; g.fillStyle = E.css; g.fillRect(q.x0, y0, CFG.w * r.u, CFG.h); g.globalAlpha = 1; g.fillRect(q.x0, y0, 3, CFG.h); if (r.arm) { g.strokeStyle = E.css; g.lineWidth = 1.5; g.strokeRect(q.x0 + .75, y0 + .75, CFG.w - 1.5, CFG.h - 1.5); }
      g.font = '600 12px "IBM Plex Sans KR",sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(5,9,15,.9)'; const txt = (s, a, X) => { g.textAlign = a; g.strokeText(s, X, y0 + 13); g.fillStyle = '#fff'; g.fillText(s, X, y0 + 13); }; txt(on ? E.on : E.n, 'left', q.x0 + 8); txt(on ? Math.ceil(r.t) + '초' : r.arm ? '장갑' : Math.round(r.u * 100) + '%', 'right', q.x1 - 6); }); }
  kit.say.forEach(s => { const [x, y, ok] = head(b, s.w, scr); if (ok === false || b.cine) return; const E = ELEM[s.k], u = s.t / CFG.say, z = 1 + .5 * Math.max(0, 1 - s.t * 7), a = Math.min(1, (1 - u) * 3), Y0 = y - 84 < 100 ? y + 46 : y - 84, Y = Y0 - u * 16 + (Y0 > y ? 34 : -34) * kit.say.filter(q => q.w === s.w && q.t < s.t).length, X = Math.max(90, Math.min(W - 90, x)); /* 위쪽 라운드 창에 가릴 만큼 높으면 이름 아래에 씀 */ g.globalAlpha = a; g.textAlign = 'center'; g.strokeStyle = '#05090f'; g.lineWidth = 5; g.font = `700 ${Math.round(24 * z)}px "IBM Plex Sans KR",sans-serif`; g.strokeText(s.a, X, Y); g.fillStyle = E.css; g.fillText(s.a, X, Y); g.font = '600 13px "IBM Plex Sans KR",sans-serif'; g.lineWidth = 4; g.strokeText(s.b, X, Y + 17); g.fillStyle = '#fff'; g.fillText(s.b, X, Y + 17); });
  g.restore(); }

/* 걸린 상태 꼬리표(chem-state.js) 자리를 이어받음. 속성 장치를 끄면 예전 꼬리표 그대로 */
export function startInfuse(sim) {
  SIM = sim; const old = window.CHEMST, on = () => SIM.C.infuse.on; if (!old) return;
  window.CHEMST = { ...old, get kit() { return old.kit; }, tick(b, dt) { old.tick(b, dt); tick(b, dt); },
    boxes(b, scr, W, out) { if (!on() || !kit || kit.b !== b) return old.boxes(b, scr, W, out); for (const { q } of layout(b, scr, W)) out.push(q); },
    draw(g, b, scr, W) { if (!on() || !kit || kit.b !== b) return old.draw(g, b, scr, W); draw(g, b, scr, W); } };
}
