/* 보관함과 조립 화면이 함께 읽는 것(2026-12-25 윤호 "아이템 보관하는 인벤토리에서 조립할 거만 조립공간으로 가져가면 될거같은데", "격납고로 이동 이런식으로")
   부품은 모두 보관함에 있고, 격납고로 옮긴 것만 조립 화면 목록에 보임. 기체에 달려 있는 부품은 늘 격납고에 있음
     저장 robotArena.slice3Store.v1 = { out: [부품 이름] }   이름은 std.json의 name. 품질은 뽑기 저장(gacha.js box().items)에만 있음
     처음에는 추천 팀(team-default.js)이 쓰는 부품만 격납고에 있음
   끄기: 주소 &store=0(조립 화면에 모든 부품), 뽑기를 끄거나 한 흐름(flow.js)이 없으면 저절로 꺼짐 */
import { TEAM_KEY, LOW_KEY, defTeam } from './team-default.js';
const KEY = 'robotArena.slice3Store.v1' + LOW_KEY;
export const ROOT = [['legs', '하체'], ['body', '바디'], ['head', '관제 모듈'], ['weapon', '무기']], ORDER = ['소구경', '대구경', '미사일', '화학', '근접', '방패'];
export const FAM = { 소구경: '기관포', 대구경: '대구경 포', 미사일: '미사일', 화학: '화학', 근접: '근접', 방패: '방패' }, HEAD = { 저격수: '정찰', 돌격대장: '능동 방어', 유격대: '코어 바이저' };

const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, used = T => T.flatMap(r => [r.legs, r.body, r.head, ...r.weps.map(w => w.name)]);
export const storeOn = () => /[?&]slice=3/.test(location.search) && !/[?&]store=0/.test(location.search) && !!(window.GACHA3 && GACHA3.on());
const team = () => { const S = read(TEAM_KEY); return S && Array.isArray(S.team) && S.team.length === 3 ? S.team : defTeam(); };
/** 몇 호가 달고 있는지: [1, 3] */
export const usedBy = name => team().map((r, i) => used([r]).includes(name) ? i + 1 : 0).filter(Boolean);
/** 격납고에 있는 부품 이름(Set). T = 지금 편성(조립 화면은 저장 전 값을 넘김). 한 번 단 부품은 떼어도 격납고에 남음 */
export function hangar(T = team()) {
  const v = read(KEY), old = v && Array.isArray(v.out) ? v.out : used(defTeam()), s = new Set([...old, ...used(T)]); if (!v || s.size > old.length) put(s); return s;
}
const put = s => { try { localStorage.setItem(KEY, JSON.stringify({ out: [...s] })); return true; } catch (e) { return false; } };
export function move(name, toHangar) { const s = hangar(); if (toHangar) s.add(name); else { if (usedBy(name).length) return false; s.delete(name); } return put(s); }
