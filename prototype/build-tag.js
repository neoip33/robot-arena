/* 지금 보고 있는 판이 언제 올라온 것인지(3탄, 2026-12-24 윤호 "내 체험판은 다른느낌인데").
   tools/site/build.js가 올릴 때 아래 null을 { sha, at }으로 바꿔 적음. 내 컴퓨터에서 바로 열면 '작업 중'.
   창을 오래 열어 두면 옛 판을 계속 보게 되므로, 다시 돌아왔을 때 새 판이 있으면 새로 고침을 권함(전투 중에는 안 뜸) */
const BUILD = /*BUILD*/null;
export const buildTag = () => '3탄 · ' + (BUILD ? `${BUILD.at} 버전 · ${BUILD.sha}` : '작업 중');

let asked = 0, shown = false;
async function check() {
  if (!BUILD || shown || document.hidden || Date.now() - asked < 60000) return; asked = Date.now();
  try { const m = (await (await fetch(import.meta.url, { cache: 'no-store' })).text()).match(/"sha":"(\w+)"/); if (m && m[1] !== BUILD.sha) offer(); } catch (e) {}   // 인터넷이 끊겼으면 다음에
}
function offer() {
  const b3 = document.getElementById('b3d'); if (b3 && b3.classList.contains('open')) { asked = 0; return; }
  shown = true; const d = document.createElement('div'); d.setAttribute('role', 'status');
  d.style.cssText = "position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:80;display:flex;gap:14px;align-items:center;padding:10px 12px 10px 18px;border:1px solid #f2b134;border-radius:4px;background:#0a1422;color:#e6f0f8;font:14px 'IBM Plex Sans KR',sans-serif;white-space:nowrap";
  d.innerHTML = '새 버전이 있습니다 <button style="min-height:40px;padding:0 16px;border:0;border-radius:4px;background:#f2b134;color:#0c131d;font:600 14px \'IBM Plex Sans KR\',sans-serif;cursor:pointer">새로 고침</button>';
  d.querySelector('button').onclick = () => location.reload(); document.body.appendChild(d);
}
if (BUILD) { document.addEventListener('visibilitychange', check); setInterval(check, 5 * 60000); }
