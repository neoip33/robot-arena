/* 체험판 3탄 뽑기의 계산과 저장(2026-12-25). 화면은 supply.html·supply.js, 공장 연출은 supply-factory.js.
   확률표와 실제 뽑기가 어긋날 수 없게, 둘 다 build()가 돌려주는 목록 하나만 봄. 숫자는 robot-parts.json(gachaStages·gachaEtc·gachaTrial)에만 적음
     const T = GACHA3.build(robotParts, stdParts, '판2')   스테이지마다 등급표가 다름. T.out = [{ kind, name, part, star, p }] (p = %, 합 100), T.quality = [{ name, pct, up }]
     GACHA3.draw(T, r1, r2) → 뽑힌 것            GACHA3.table(T) → 확률표 숫자
     GACHA3.award('판2') → 받은 상자 수(상자는 받은 스테이지를 기억함)
     GACHA3.chip(T, 부품 이름, 칩 개수, r, 부품 번호) → 초기화 칩으로 그 한 개의 품질을 다시 정함. 많이 넣을수록 걸작 확률이 오름(T.chip)
     가진 부품은 한 개씩 셈(2026-12-25 윤호 "아이템은 하나 장착하면 없어지게"): box().units = [{ id, name, q, up }] 한 줄이 한 개. q가 없으면 기본 지급.
              box().items = 이름마다 가장 좋은 품질 { q, up }. units에서 계산한 읽기 전용 값이고 저장하지 않음. 누가 무엇을 달고 있는지는 part-store.js
              GACHA3.boost(build, 편성) → 가진 부품의 품질을 전투 수치에 더함(내 기체만)
   끄기: 새 기능 창의 '회수 상자', 주소 &off=gacha 또는 &gacha=0
   화면에서는 <script>로, 검사(tools/check/checks.js)에서는 require로 읽음 */
(function (root) {
  const KEY = 'robotArena.slice3Box.v1' + (root.location && /[?&]start=low/.test(root.location.search) ? '.low' : ''), PART_KO = { legs: '하체', body: '바디', head: '관제 모듈', weapon: '무기' }, KINDS = Object.keys(PART_KO), AGAIN = '다시 뽑기', LOG = 12;
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), uniq = a => [...new Set(a)];

  /** 정식판 칸의 난이도 단계(1~10). cell = config/stages-full.json의 칸 */
  const tierOf = (rp, city, cell) => rp.gachaStages.정식판[city][cell.종류 === '보스' ? 2 : cell.번호 > 5 ? 1 : 0];
  function build(rp, parts, stage = '판1') {
    const G = rp.gachaTrial, tier = rp.gachaStages.체험판[stage], pool = parts.filter(p => PART_KO[p.part] && p.star && (p.part !== 'weapon' || G.weaponFamilies.includes(p.family)) && p.name !== G.base);
    const stars = uniq(pool.map(p => p.star)).sort((a, b) => a - b), full = Object.entries(rp.gachaStages.단계[tier]).map(([s, p]) => ({ star: +s, p })).sort((a, b) => a.star - b.star);
    // 부품이 없는 등급 → 가장 가까운 등급(같은 거리면 낮은 쪽)
    const near = s => stars.reduce((m, x) => Math.abs(x - s) < Math.abs(m - s) ? x : m), pct = {}; for (const g of full) { g.to = near(g.star); pct[g.to] = (pct[g.to] || 0) + g.p; }
    const out = [];
    // 윤호 2026-12-25: 등급을 먼저 뽑고 → 그 등급에 부품이 있는 부위끼리 똑같이 → 그 부위의 부품끼리 똑같이. 부품 수가 바뀌면 저절로 다시 나뉨
    for (const s of stars) { const at = pool.filter(p => p.star === s), kinds = KINDS.filter(k => at.some(p => p.part === k)); for (const k of kinds) { const ks = at.filter(p => p.part === k); for (const p of ks) out.push({ kind: 'part', name: p.name, part: k, star: s, p: pct[s] / kinds.length / ks.length }); } }
    for (const [n, p] of Object.entries(rp.gachaEtc)) out.push({ kind: n === AGAIN ? 'again' : 'chip', name: n, p });   // 칩 이름은 robot-parts.json gachaEtc의 열쇠 한 곳에만 있음
    return { stage, tier, chipName: out[out.length - 1].name, chip: G.chip, out, full, etc: rp.gachaEtc, quality: G.quality, stat: G.stat, boxes: G.boxes, total: sum(out, o => o.p) };
  }
  const pick = (list, r, key) => { let v = r * sum(list, x => x[key]); for (const x of list) if ((v -= x[key]) < 0) return x; return list[list.length - 1]; };
  /** r1, r2 = 0 이상 1 미만의 무작위 수 */
  function draw(T, r1, r2) { const o = pick(T.out, r1, 'p'); if (o.kind !== 'part') return { ...o }; const q = pick(T.quality, r2, 'pct'); return { ...o, q: q.name, up: q.up }; }
  function table(T) {
    const of = f => sum(T.out.filter(f), o => o.p);
    return { grades: T.full.map(g => ({ star: g.star, full: g.p, to: g.to, now: of(o => o.star === g.star) })), again: of(o => o.kind === 'again'), chip: of(o => o.kind === 'chip'), kinds: KINDS.map(k => ({ part: k, name: PART_KO[k], p: of(o => o.part === k) })),
      parts: T.out.filter(o => o.kind === 'part'), quality: T.quality, total: of(() => true), qTotal: sum(T.quality, q => q.pct), fullTotal: sum(T.full, g => g.p) + sum(Object.values(T.etc), v => v) };
  }

  // ── 저장: 편성(slice3Team)과 따로 둠. 게임과 뽑기 화면이 같은 저장을 쓰므로 할 때마다 새로 읽음 ──
  const LS = () => { try { return root.localStorage; } catch (e) { return null; } };
  function box() { let b = null; try { b = JSON.parse(LS().getItem(KEY)); } catch (e) {} b = b && typeof b === 'object' ? b : {}; const s = Array.isArray(b.stages) ? b.stages.filter(x => BOXES[x]) : Array(Math.min(99, Math.max(0, b.tickets | 0))).fill('판3');   // 스테이지를 적기 전에 받은 상자는 가장 좋은 표로
    return { stages: s, tickets: s.length, chips: Math.max(0, b.chips | 0), first: b.first || {}, ...have(b), start: b.start | 0, log: Array.isArray(b.log) ? b.log : [], n: b.n | 0 }; }
  /** 가진 부품. 이름마다 가장 좋은 품질 하나만 적던 예전 저장(items)은 한 개씩으로 옮겨 읽음 */
  function have(b) {
    const units = Array.isArray(b.units) ? b.units.filter(u => u && u.name && u.id > 0) : Object.entries(b.items || {}).map(([name, i], k) => ({ id: k + 1, name, q: i.q, up: i.up })), items = {};
    for (const u of units) if (u.q && (!items[u.name] || u.up > items[u.name].up)) items[u.name] = { q: u.q, up: u.up }; return { units, items, seq: Math.max(b.seq | 0, 0, ...units.map(u => u.id)) };
  }
  /** 부품 한 개 더하기. 돌려주는 값 = 새 부품(번호가 붙음). 저장은 부른 쪽에서 put */
  const add = (b, name, q, up) => { const u = { id: ++b.seq, name, ...(q ? { q, up } : {}) }; b.units.push(u); return u; };
  const put = b => { const { items, ...o } = b; try { LS().setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } };
  /** 스테이지 승리: 받은 상자 수. boxes = gachaTrial.boxes */
  function award(stage, boxes) { const R = (boxes || BOXES)[stage]; if (!R) return 0; const b = box(), n = b.first[stage] ? R.again : R.first; b.first[stage] = 1; put(give(b, stage, n)); return n; }
  const give = (b, stage, n) => { for (let i = 0; i < n; i++) b.stages.push(stage); b.tickets = b.stages.length; return b; };
  /** T.stage에서 받은 상자 하나 열기. 결과를 먼저 저장하므로 연출 도중에 꺼도 부품을 잃지 않음. 상자가 없으면 null */
  function open(T, r1, r2) {
    const b = box(), at = b.stages.indexOf(T.stage); if (at < 0) return null; const o = draw(T, r1, r2);
    if (o.kind !== 'again') b.stages.splice(at, 1); b.tickets = b.stages.length; b.n++; if (o.kind === 'chip') b.chips++; else if (o.kind === 'part') { o.id = add(b, o.name, o.q, o.up).id; o.count = b.units.filter(u => u.name === o.name).length; }
    b.log.unshift({ name: o.name, star: o.star, q: o.q, up: o.up }); b.log.length = Math.min(b.log.length, LOG); return put(b) ? o : null;
  }
  /** 초기화 칩 n개를 한 번에 씀. 지금보다 낮은 품질이 나오면 지금 품질을 지킴. 칩이나 부품이 없으면 null */
  function chip(T, name, n, r, id) {
    const b = box(), u = b.units.filter(u => u.name === name && u.q && (id == null || u.id === id)).sort((a, b) => b.up - a.up)[0], old = u && { q: u.q, up: u.up }, P = T.chip[n]; if (!old || !P || b.chips < n) return null; const q = pick(T.quality.map((x, i) => ({ ...x, c: P[i] })), r, 'c'), best = q.up > old.up;
    b.chips -= n; if (best) { u.q = q.name; u.up = q.up; } b.log.unshift({ name, q: q.name, up: q.up, chip: n }); b.log.length = Math.min(b.log.length, LOG); return put(b) ? { kind: 'part', name, q: q.name, up: q.up, id: u.id, old, best, chip: n } : null;
  }
  // 이기는 순간에는 robot-parts.json을 받지 않으므로 같은 값을 적어 둠. 두 값이 같은지는 자동 검사가 봄
  const BOXES = { 판1: { first: 1, again: 0 }, 판2: { first: 1, again: 1 }, 판3: { first: 1, again: 1 }, 부산앞: { first: 1, again: 1 }, 부산뒤: { first: 1, again: 1 }, 부산끝: { first: 1, again: 1 } };

  /** 단 부품의 품질을 전투 수치에 더함(자리마다 적힌 번호의 품질, 번호가 없으면 그 이름에서 가장 좋은 것). build = garage.js buildOf(편성), r = 편성. 상대 기체에는 부르지 않음 */
  function boost(b, r) {
    if (!on()) return b; const B = box(), byId = new Map(B.units.map(u => [u.id, u])), k = (name, id) => { const u = id === undefined ? B.items[name] : byId.get(id); return 1 + ((u && u.up) || 0) / 100; }, cnt = !(root.location && /[?&]store=0/.test(root.location.search)), id = v => cnt ? v : undefined, part = p => k(r[p], id(r.u && r.u[p] && r.u[p][0] === r[p] ? r.u[p][1] : undefined));
    if (b.legStat) b.legStat.hp = Math.round(b.legStat.hp * part('legs')); if (b.bodyStat) b.bodyStat = { ...b.bodyStat, hp: Math.round(b.bodyStat.hp * part('body')) }; if (b.detect) b.detect *= part('head');
    const left = [...(r.weps || [])]; for (const w of b.weapons || []) { const i = left.findIndex(x => x.name === w.key), x = i < 0 ? {} : left.splice(i, 1)[0], up = k(w.key, id(x.u)); if (up > 1) w.up = up; }
    if (b.shield) { const sh = left.filter(w => !(b.weapons || []).some(g => g.key === w.name)); if (sh.length) b.shields *= sum(sh, w => k(w.name, id(w.u))) / sh.length; } return b;   // 방패는 내구도가 오름
  }
  const on = () => { const Q = root.location ? root.location.search : ''; return !/[?&]gacha=0/.test(Q) && !!(root.NEW3 && root.NEW3.on('gacha')); };
  const rnd = () => { const a = new Uint32Array(1); root.crypto.getRandomValues(a); return a[0] / 4294967296; };
  const api = { KEY, PART_KO, AGAIN, BOXES, build, draw, table, tierOf, box, give, put, add, award, open, chip, boost, on, rnd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GACHA3 = api;
})(typeof window !== 'undefined' ? window : globalThis);
