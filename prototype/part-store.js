/* 보관함과 조립 화면이 함께 읽는 것(2026-12-25 윤호 "아이템 보관하는 인벤토리에서 조립할 거만 조립공간으로 가져가면 될거같은데", "아이템은 하나 장착하면 없어지게")
   부품은 한 개씩 셈. 가진 것은 gacha.js box().units(번호, 이름, 품질)에, 누가 달고 있는지는 편성에 번호로 적음:
     하체·바디·관제 모듈 r.u = { legs: [이름, 번호], … }, 무기 r.weps[i].u = 번호. 'L' = 전투에서 회수한 것(이번 도시에서만 쓰고 가진 것으로 세지 않음)
   편성이 바뀔 때마다 bind()가 번호 없는 자리에 남은 것 가운데 가장 좋은 한 개를 채움. 떼면 그 번호가 비므로 저절로 돌아옴
   격납고(조립 화면 목록)에 있는 것은 robotArena.slice3Store.v1 = { ids: [번호] }. 기체에 달린 것은 늘 격납고에 있음
   처음 주는 것: 추천 팀(team-default.js)이 쓰는 만큼 + EXTRA. 표는 docs/TRIAL-3.md "보관함"
   끄기: 주소 &store=0(모든 부품을 몇 개든 달 수 있음), 뽑기를 끄거나 한 흐름(flow.js)이 없으면 저절로 꺼짐 */
import { TEAM_KEY, LOW, LOW_KEY, defTeam } from './team-default.js';
const KEY = 'robotArena.slice3Store.v1' + LOW_KEY, BODY = ['legs', 'body', 'head'], LOOT = 'L';
/** 추천 팀이 쓰는 것 말고 더 주는 부품: 첫 상자를 열기 전에도 바꿔 볼 것이 있게. 하체·바디·관제 모듈은 뗄 수 없어서, 남는 것이 하나는 있어야 기체끼리 맞바꿀 수 있음 */
/** 0.5성 시작: 0.5성 부품을 모든 종류 다 줌(2026-12-26 윤호 "기본 부품은 전체 카테고리를 전부 기본제공하고 뽑기나 보상으로 받는 부품은 1성부터"). 숫자는 종류마다 주는 개수.
    기체 세 대를 어떤 하체·바디·관제 모듈로든 짤 수 있게 3개씩, 무기는 2개씩, 가장 많이 다는 기관포만 4개 [제안] */
export const BASIC = { 피스톤: 3, 하이에나: 3, 만리: 3, '모노코크 바디': 3, '케찰 바디': 3, '토치카 바디': 3, 투견: 3, 코요테: 3, 자이로: 3, 니들: 4, 투석구: 2, 클러스터: 2, 철퇴: 2, '방패 (0.5성)': 2, 산성비: 2, 플레어: 2, 스파크: 2, 아이스픽: 2 };
const basicExtra = () => { const n = {}; for (const r of defTeam()) for (const x of [r.legs, r.body, r.head, ...r.weps.map(w => w.name)]) n[x] = (n[x] || 0) + 1; return Object.entries(BASIC).flatMap(([k, c]) => Array(Math.max(0, c - (n[k] || 0))).fill(k)); };
export const EXTRA = LOW ? basicExtra() : ['이족 하체', '캐터필러 하체', '4족 하체', '로리카 바디', '중장갑 헤드', '다총열 기관포', '도검'];
export const ROOT = [['legs', '하체'], ['body', '바디'], ['head', '관제 모듈'], ['weapon', '무기']], ORDER = ['소구경', '대구경', '미사일', '화학', '근접', '방패'];
export const FAM = { 소구경: '기관포', 대구경: '대구경 포', 미사일: '미사일', 화학: '화학', 근접: '근접', 방패: '방패' }, HEAD = { 저격수: '정찰', 돌격대장: '능동 방어', 유격대: '코어 바이저' };

const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, count = L => { const m = {}; for (const n of L) m[n] = (m[n] || 0) + 1; return m; }, G = () => window.GACHA3;
export const storeOn = () => /[?&]slice=3/.test(location.search) && !/[?&]store=0/.test(location.search) && !!(window.GACHA3 && GACHA3.on());
/** 기체 한 대의 자리들. id를 읽고 쓰면 편성에 바로 적힘 */
const slots = r => [...BODY.map(p => ({ part: p, name: r[p], get id() { return idOf(r, p); }, set id(v) { r.u = { ...r.u, [p]: [r[p], v] }; } })), ...r.weps.map((w, i) => ({ part: 'weapon', i, name: w.name, get id() { return w.u; }, set id(v) { w.u = v; } }))];
/** 하체·바디·관제 모듈 자리에 적힌 번호. 부품이 바뀌었으면 없음 */
export const idOf = (r, part) => r.u && r.u[part] && r.u[part][0] === r[part] ? r.u[part][1] : undefined;
export const setId = (r, part, id) => { r.u = { ...r.u, [part]: [r[part], id] }; };
const names = T => T.flatMap(slots).map(s => s.name), own = x => typeof x === 'number', isLoot = it => !own(it.u);

/** 격납고에 있는 번호(Set) */
export function hangar() {
  const v = read(KEY); if (v && Array.isArray(v.ids)) return new Set(v.ids); const U = G().box().units;
  return new Set(U.filter(u => v && Array.isArray(v.out) ? v.out.includes(u.name) : !u.q).map(u => u.id));   // 이름으로 적던 예전 저장
}
const keep = s => { try { localStorage.setItem(KEY, JSON.stringify({ ids: [...s] })); return true; } catch (e) { return false; } };

/** 처음 한 번 기본 부품을 줌. 이 규칙이 생기기 전부터 하던 사람은 달고 있던 만큼도 함께 받음. S = { team, base } 또는 없음 */
export function start(S) {
  const b = G().box(), VER = LOW ? 2 : 1; if (b.start >= VER) return;
  if (b.start) {   // 0.5성 시작을 시험하던 예전 저장(기본 부품이 일부만 있던 때): 모자란 기본 부품만 채움
    const h = hangar(), have = count(b.units.filter(u => !u.q).map(u => u.name)); for (const n in BASIC) for (let i = BASIC[n] - (have[n] || 0); i > 0; i--) h.add(G().add(b, n).id); b.start = VER; if (G().put(b)) keep(h); return; }
  const old = S && (S.base || S.team), need = count([...names(defTeam()), ...EXTRA]), used = old ? count(names(old)) : {}, ids = hangar();
  const have = count(b.units.map(u => u.name)); for (const u of b.units) if (used[u.name]) ids.add(u.id);   // 전에 뽑아 달고 쓰던 것은 품질이 그대로 이어지게 격납고로
  for (const n of new Set([...Object.keys(need), ...Object.keys(used)])) for (let i = Math.max(need[n] || 0, (used[n] || 0) - (have[n] || 0)); i > 0; i--) ids.add(G().add(b, n).id);
  b.start = VER; if (G().put(b)) keep(ids);
}
/** 편성의 자리마다 번호를 맞춤. opt.grant = 가진 것이 없는데 달려 있으면 한 개 줌(처음 읽을 때만).
    opt.was = 바꾸기 전 편성, opt.item(기체, 자리) = 예비 칸에 넣을 모양: 회수한 부품을 떼면 예비 칸으로 돌아감 */
export function bind(S, opt = {}) {
  const b = G().box(), U = new Map(b.units.map(u => [u.id, u])), H = hangar(), used = new Set(), L = S.team.flatMap(slots), n0 = H.size; let more = false;
  for (const s of L) { const u = own(s.id) && U.get(s.id); if (u && u.name === s.name && !used.has(s.id)) used.add(s.id); else if (s.id !== LOOT || !S.base) s.id = undefined; }
  for (const s of L) if (s.id === undefined) {
    const u = b.units.filter(u => u.name === s.name && !used.has(u.id)).sort((x, y) => H.has(y.id) - H.has(x.id) || (y.up || 0) - (x.up || 0))[0], k = u || !S.base ? -1 : (S.spare || []).findIndex(it => it.name === s.name && isLoot(it));
    if (u) { s.id = u.id; used.add(u.id); } else if (k >= 0) { S.spare.splice(k, 1); s.id = LOOT; } else if (S.base) s.id = LOOT; else if (opt.grant) { s.id = G().add(b, s.name).id; used.add(s.id); more = true; }
  }
  if (S.base && opt.was && opt.item) { const now = count(L.filter(s => s.id === LOOT).map(s => s.name)); for (const r of opt.was) for (const s of slots(r)) if (s.id === LOOT && (now[s.name] = (now[s.name] || 0) - 1) < 0) (S.spare = S.spare || []).push({ ...opt.item(r, s), u: LOOT }); }
  if (S.spare) S.spare = S.spare.filter(it => !own(it.u) || U.has(it.u) && !used.has(it.u));   // 예비 칸에 둔 내 부품을 조립 화면에서 다시 달았으면 예비 칸에서 뺌
  if (more) G().put(b); for (const id of used) H.add(id); if (H.size !== n0 || !read(KEY)) keep(H);
}
/** 조립 화면에서 지금 달 수 있는 것: 이름 → [부품 …](좋은 것부터). 격납고에 있고 아무도 안 단 것 + 이번 도시에서 회수해 예비 칸에 둔 것 */
export function free(S) {
  const H = hangar(), used = new Set(S.team.flatMap(slots).map(s => s.id)), m = new Map(), put = (n, u) => { if (!m.has(n)) m.set(n, []); m.get(n).push(u); };
  for (const u of G().box().units.filter(u => H.has(u.id) && !used.has(u.id)).sort((a, b) => (b.up || 0) - (a.up || 0))) put(u.name, u); for (const it of S.base && S.spare || []) if (isLoot(it)) put(it.name, { loot: 1 }); return m;
}
/** 보관함에 있는(격납고로 안 옮긴) 그 부위 부품 수. BY = 이름 → 부품 */
export function stored(part, BY) { const H = hangar(); return G().box().units.filter(u => !H.has(u.id) && BY[u.name] && BY[u.name].part === part).length; }
/** 기체 하나를 now에서 next로 바꾸는 데 모자라는 부품 이름(없으면 ''). F = free(S) */
export function lack(F, now, next) { const a = count(names([now])), c = count(names([next])); return Object.keys(c).find(n => c[n] - (a[n] || 0) > (F.get(n) || []).length) || ''; }

// ── 보관함 화면(storage.js) ──
/** 저장된 편성을 읽어 번호를 맞춘 것. 저장하지는 않음(편성은 조립 화면이 저장함) */
export function saved() { const S = read(TEAM_KEY), ok = S && Array.isArray(S.team) && S.team.length === 3 ? S : { team: defTeam() }; start(ok); bind(ok, { grant: true }); return ok; }
/** 번호 → 달고 있는 기체(1, 2, 3) */
export const usedBy = S => new Map(S.team.flatMap((r, i) => slots(r).filter(s => own(s.id)).map(s => [s.id, i + 1])));
export function move(id, toHangar) { const s = hangar(); if (toHangar) s.add(id); else s.delete(id); return keep(s); }
