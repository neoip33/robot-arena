/* 작전 지도에서 서울 세 스테이지 가운데 싸울 곳 고르기(2026-12-26 윤호 "총 3스테이지까지 열어두고 아이템 모으고 뽑기하고 조립하는 재미를 열어두고 싶어").
   되찾은 스테이지는 언제든 다시 들어가 회수 상자를 모을 수 있고, 아직 안 간 스테이지는 앞 스테이지를 되찾아야 열림(서울을 한 번 다 되찾으면 셋 다 열림).
   받는 상자 수는 robot-parts.json gachaTrial.boxes. 규칙은 garage.js(openOf·aimKey)에, 여기는 단추만 그림. 끄기 &pick=0 */
export const PICK = !!window.S3 && !/[?&]pick=0/.test(location.search);
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z"/></svg>';
const CSS = `.stp{display:flex;flex:none;flex-wrap:wrap;margin-top:8px;font:13px/1.4 'IBM Plex Sans KR',sans-serif}.stp button{all:unset;box-sizing:border-box;flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:4px;min-height:42px;padding:2px 5px;border:1px solid #2c4a63;background:rgba(14,24,36,.92);color:#b9cad8;font:600 13px/1.25 'IBM Plex Sans KR',sans-serif;text-align:center;word-break:keep-all;cursor:pointer}
.stp button+button{margin-left:-1px}.stp button:first-child{border-radius:6px 0 0 6px}.stp button:nth-child(3){border-radius:0 6px 6px 0}.stp button[aria-pressed=true]{position:relative;border-color:#f2b134;color:#ffd27a;background:rgba(242,177,52,.14)}.stp button:not(:disabled):hover{color:#fff}.stp button:focus-visible{outline:2px solid #7fe8ff;outline-offset:1px;z-index:1}
.stp button:disabled{color:#7f93a5;cursor:default}.stp svg{flex:none;width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2}.stp p{flex:1 1 100%;margin:5px 0 0;font-size:12.5px;color:#9db1c3}@media (max-height:560px){.stp{margin-top:5px}.stp button{min-height:40px;font-size:12px}.stp p{display:none}}`;

/** doc = 작전 지도 문서(액자 안), list = [{ k, name, open, box }], cur = 지금 고른 열쇠, on(k) = 바꾼 뒤 부를 것, under(k) = 스테이지마다 달라지는 아래 칸(전투 시간대) */
export function stageEl(doc, list, cur, on, under) {
  if (!doc.getElementById('stpcss')) { const s = doc.createElement('style'); s.id = 'stpcss'; s.textContent = CSS; doc.head.appendChild(s); }
  const el = doc.createElement('div'), row = doc.createElement('div'); el.style.flex = 'none'; row.className = 'stp'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', '스테이지'); el.append(row); let sub = null;
  row.innerHTML = list.map(x => `<button type="button" data-stage="${x.k}"${x.open ? '' : ' disabled title="앞 스테이지를 되찾으면 열립니다"'}>${x.open ? '' : LOCK}${x.name}</button>`).join('') + '<p aria-live="polite"></p>';
  const draw = () => { const x = list.find(x => x.k === cur); row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.stage === cur)); row.querySelector('p').textContent = x.box ? `이기면 회수 상자 ${x.box}개를 받습니다` : '';
    if (sub) sub.remove(); sub = under(cur); if (sub) el.append(sub); const go = doc.querySelector('.wm-go small'); if (go) go.textContent = x.name; };
  row.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled || b.dataset.stage === cur) return; cur = b.dataset.stage; on(cur); draw(); };
  draw(); return el;
}
