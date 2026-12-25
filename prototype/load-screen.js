/* 불러오기 화면(3탄, 2026-12-24 윤호 "끊김 등 최적화해서"): 제목에서 출격 준비를 누르면 한 번만 뜸.
   전에는 제목·로비·격납고에 있는 동안 뒤에서 몰래 준비하느라 화면이 여기저기서 굳었음. 이제 무거운 준비를 여기 한 곳에 모아 끝내고, 그 뒤 화면에서는 새로 만들지 않음.
   움직이는 줄은 CSS transform이라 계산이 바쁜 동안에도 계속 움직임
     const L = loadScreen(); L.show(); await L.to(0~1, '하는 일'); L.hide() */
const CSS = `#s3load{position:fixed;inset:0;z-index:70;display:none;background:#0a1422 linear-gradient(rgba(95,224,208,.045) 1px,transparent 1px) 0 0/48px 48px;color:#e6f0f8;font:15px/1.6 'IBM Plex Sans KR',sans-serif}
#s3load.on{display:block}html:has(#s3load.on) #uiHit{visibility:hidden}#s3load.out{opacity:0;transition:opacity .35s ease-out}
#s3load .s3in{position:absolute;left:72px;right:72px;bottom:64px;max-width:760px}
#s3load h2{margin:0 0 6px;font:400 30px/1.2 'Orbit','IBM Plex Sans KR',sans-serif;letter-spacing:.02em}#s3load .s3st{margin:0;color:#9db4c2;min-height:1.6em}
#s3load .s3bar{position:relative;height:4px;margin:14px 0 10px;background:#1a2d44;overflow:hidden}
#s3load .s3bar i{position:absolute;inset:0;background:#f2b134;transform-origin:0 50%;transform:scaleX(0);transition:transform .3s linear}
#s3load .s3bar b{position:absolute;top:0;bottom:0;left:0;width:22%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:s3run 1.5s linear infinite;will-change:transform}@keyframes s3run{from{transform:translateX(-110%)}to{transform:translateX(560%)}}
#s3load .s3tip{margin:0;color:#c8d6e2}
@media (max-width:900px){#s3load .s3in{left:24px;right:24px;bottom:32px}#s3load h2{font-size:22px}}`;
/* 처음 하는 사람이 꼭 알아야 할 것만. 글은 전투 안내(coach.js)와 같은 말 */
const TIPS = ['상대에게 뜬 약점 원을 누르면 시간이 느려집니다. 그때 탄을 골라 약점을 쏘세요.', '탄이 튕기면 다른 탄을 쓰세요. 부식액은 두꺼운 장갑을 녹입니다.', '유압 브레이커는 가까이 붙은 상대를 밀쳐 냅니다.', '4족 기체는 건물 벽을 타고 옥상에 올라가 사격합니다.'];
export function loadScreen() {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const el = document.createElement('div'); el.id = 's3load'; el.setAttribute('role', 'status');
  el.innerHTML = '<div class="s3in"><h2>출격 준비 중</h2><p class="s3st"></p><div class="s3bar"><i></i><b></b></div><p class="s3tip"></p></div>'; document.body.appendChild(el);
  const q = s => el.querySelector(s); let k = 0, n = 0, timer = 0;
  const tip = () => { q('.s3tip').textContent = TIPS[n++ % TIPS.length]; };
  const paint = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(t); r(); })); });   // 글이 화면에 나온 뒤 다음 일을 시작
  return { el, get on() { return el.classList.contains('on'); },
    show() { k = 0; el.classList.remove('out'); el.classList.add('on'); tip(); clearInterval(timer); timer = setInterval(tip, 4200); q('.s3bar i').style.transform = 'scaleX(0)'; return paint(); },
    to(v, txt) { k = Math.max(k, Math.min(1, v)); q('.s3bar i').style.transform = `scaleX(${k.toFixed(3)})`; if (txt) q('.s3st').textContent = txt; return paint(); },
    hide() { clearInterval(timer); el.classList.add('out'); setTimeout(() => el.classList.remove('on', 'out'), 360); } };
}
