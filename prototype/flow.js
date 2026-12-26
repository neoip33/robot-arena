/* 2탄 한 흐름(2026-12-23 윤호 "2탄에 다른거 다 적용 언제되?"): 제목 → 로비 → 격납고 조립·월드맵 → 서울 세 판 → 서울 해방.
   로비(lobby.html)와 월드맵(world-map.html)은 게임 화면을 끄지 않고 그 위에 액자(iframe)로 띄움. 조립 화면과 부품을 다시 받지 않고, 그림 그리는 창(WebGL)은 액자를 닫으면 함께 사라짐.
   로비는 편성이 그대로면 다시 열 때 새로 만들지 않고 재워 둔 것을 깨움(폰은 기억 공간을 아끼려고 매번 새로). 전투에 들어가면 모두 버림
     const F = makeFlow({ on: { hangar, sortie } });  F.open('lobby') · F.open('map', { done: ['seoul'], fresh: true }) · F.curtain('글') · F.close()
   액자 쪽은 inFlow()로 받은 함수로 알림: go('lobby' | 'map' | 'hangar' | 'sortie' | 'supply' | 'store' | 'back'). 혼자 열었을 때는 null이라 예전처럼 주소로 이동
   액자가 열리는 동안에는 격납고 그림(scenes/v3/lobby.jpg)을 깔아 둠. opt.next = 다음에 싸울 판 이름(3탄)
   끄기: &flow=0. 자동 플레이(&coach=0)는 예전 길(제목 → 조립 화면)이 기본이고 &flow=1이면 이 길 */
const Q = new URLSearchParams(location.search);
export const FLOW_ON = !!window.S2 && Q.get('flow') !== '0' && (Q.get('coach') !== '0' || Q.get('flow') === '1');

/** 로비·월드맵 쪽: 게임 안에서 열렸으면 알림 함수, 아니면 null */
export function inFlow() { try { return window.parent !== window && window.parent.__flow ? window.parent.__flow.go : null; } catch (e) { return null; } }   // 다른 주소의 액자 안이면 접근이 막혀 null

/** 게임이 액자를 열 때 준 값(없으면 {}) */
export function flowOpt() { try { return (window.parent !== window && window.parent.__flow && window.parent.__flow.opt) || {}; } catch (e) { return {}; } }

const CSS = `#flow{position:fixed;inset:0;z-index:55;display:none;background:#0a1422;color:#9db4c2;font:16px/1.5 'IBM Plex Sans KR',sans-serif}#flow.on{display:block}html:has(#flow.on){overflow:hidden}#flow.on.over{z-index:65}#flow.nap{display:block;visibility:hidden;pointer-events:none}
#flow iframe.zz{visibility:hidden;pointer-events:none}#flow iframe{position:absolute;inset:0;width:100%;height:100%;border:0}#flow.pic{background:#0a1422 url(scenes/v3/lobby.jpg) center/cover}#flow.sea{background:linear-gradient(rgba(8,14,24,.5),rgba(8,14,24,.5)),url(scenes/scout.jpg) center/cover #0a1422}body.land #flow iframe{width:calc(100%/var(--fk,1));height:calc(100%/var(--fk,1));transform:scale(var(--fk,1));transform-origin:0 0}#flow p{position:absolute;inset:0;display:grid;place-items:center;margin:0;letter-spacing:.02em}`;

export function makeFlow({ on }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const el = document.createElement('div'); el.id = 'flow'; document.body.appendChild(el);
  // 폰 가로는 게임 폭을 1000칸으로 잡아 화면이 약 0.8배로 줄어 보임. 액자 안은 폰 전용 배치가 따로 있어 한 번 더 줄면 글자가 8px대가 되므로, 액자는 폰 실제 폭으로 그려서 키움
  el.style.setProperty('--fk', Math.min(1.28, Math.max(1, 1000 / Math.max(screen.width, screen.height))).toFixed(3));
  const pics = [];
  let cur = null, fr = null, nap = null, opt = {}; const phone = matchMedia('(pointer:coarse)').matches;
  const wake = (f, v, hold = true) => { f.classList.toggle('zz', !v); try { f.contentWindow.__lobby.sleep(!v, hold); return true; } catch (e) { return false; } };
  // 지금 액자를 치움. 다 열린 로비는 재워 두고, all이면 그것까지 버림
  const drop = all => { const p = el.querySelector('p'); if (p) p.remove(); if (fr && !all && cur === 'lobby' && !phone && wake(fr, false)) nap = { f: fr, key: opt.key }; else if (fr) fr.remove(); fr = null; if (all) free(); }, free = () => { if (nap) { nap.f.remove(); nap = null; } };
  const frame = src => { const f = document.createElement('iframe'); f.title = '로비'; f.allow = 'autoplay; fullscreen'; f.src = src; el.appendChild(f); return f; };
  const query = (o = {}) => { const s = new URLSearchParams({ ...(window.S3 ? { slice: 3 } : {}), ...(Q.has('lite') ? { lite: 1 } : {}), ...(Q.has('off') ? { off: Q.get('off') } : {}), ...(Q.has('gacha') ? { gacha: Q.get('gacha') } : {}), ...(Q.has('start') ? { start: Q.get('start') } : {}), ...(Q.has('busan') ? { busan: Q.get('busan') } : {}), ...(Q.has('store') ? { store: Q.get('store') } : {}), ...o }).toString(); return s ? '?' + s : ''; };
  const show = v => { el.classList.toggle('on', v); el.classList.toggle('nap', !v && !!nap); document.body.classList.toggle('flowOn', v); };
  function open(k, o = {}) {
    drop(); cur = k; opt = o; if (document.activeElement) document.activeElement.blur();
    if (k === 'lobby' && nap) { const n = nap; nap = null; if (n.key === o.key && (wake(n.f, true) || n.early)) { fr = n.f; el.classList.add('pic'); el.classList.remove('sea'); show(true); if (!(window.STORY && STORY.on)) fr.contentWindow.focus(); return; } n.f.remove(); }
    el.classList.toggle('over', !!o.over); show(true); el.classList.toggle('pic', k === 'lobby'); el.classList.remove('sea');   // over = 승리 화면(z 60) 위에 뜸
    const done = (o.done || []).join(','); fr = frame(k === 'supply' ? 'supply.html' + query() : k === 'store' ? 'storage.html' + query() : k === 'map' ? 'world-map.html' + query(o.fresh ? { fresh: o.fresh === true ? done : o.fresh, ...(o.fresh !== true && o.done.length > 1 ? { done: o.done.filter(c => c !== o.fresh).join() } : {}) } : done ? { done } : {}) : 'lobby.html' + query()); fr.title = { map: '작전 지도', supply: '보급', store: '보관함' }[k] || '로비';
    const f = fr; f.onload = () => { try { fr === f && !(window.STORY && STORY.on) && f.contentWindow.focus(); } catch (e) {} };
  }
  if (window.S3) for (const u of ['scenes/v3/lobby.jpg', 'scenes/scout.jpg']) { const i = new Image(); i.src = u; i.decode().catch(() => {}); pics.push(i); }   // 바탕 그림은 미리 받아 둠: 누른 순간 검은 화면이 안 보이게
  /* 제목이 떠 있는 동안 로비를 안 보이게 미리 열어 둠(3탄): 시작을 누르면 바로 보임. 덜 됐을 때 누르면 만들던 것을 그대로 이어서 씀 */
  function preload(o) { if (cur || nap) return; opt = o; const n = nap = { f: frame('lobby.html' + query()), key: o.key, early: true }; n.f.classList.add('zz'); show(false); const t = setInterval(() => { if (nap !== n || wake(n.f, false, false)) clearInterval(t); }, 60); }
  const lobbyUp = () => { try { return cur === 'lobby' && fr.contentWindow.__lobby.full; } catch (e) { return false; } };
  const api = { open, preload, hush() { if (cur === 'lobby' && fr) wake(fr, false); },   // 불러오기 화면이 덮는 동안 로비 그리기를 쉼
     get lobbyUp() { return lobbyUp(); }, close() { drop(); cur = null; show(false); }, curtain(t) { drop(true); cur = 'curtain'; show(true); el.classList.remove('pic'); el.classList.toggle('sea', !!window.S3); const p = document.createElement('p'); p.textContent = t; el.appendChild(p); },
    go(k, a) { on[k](a); }, free, get at() { return cur; }, get frame() { return fr; }, get opt() { return opt; } };
  // 액자가 떠 있는 동안 뒤의 조립 화면 단축키(ENTER 출격 등)가 눌리지 않게
  addEventListener('keydown', e => { if (cur && !(window.STORY && STORY.on)) e.stopImmediatePropagation(); }, true);
  return window.__flow = api;
}
