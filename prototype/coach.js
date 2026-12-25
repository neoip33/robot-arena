/* 처음 하는 사람을 위한 전투 안내 (2026-12-23 윤호: "친구가 해본결과 뭐가뭔지 모르겠어서 어렵대 근데 재미는있데")
   원칙: 한 번에 하나만, 그 일이 실제로 일어나는 순간에, 한두 줄로. 한 번 본 것은 이 브라우저에 기억해 다시 나오지 않음.
     첫 약점 원   고리가 줄어드는 동안 더 느려지고, 겹친 순간 전투가 멈춰 누를 때까지 기다림
     첫 탄 고르기  잘 듣는 탄과 안 듣는 탄 두 장만. 두 번째부터 모두. 처음 보는 탄이 있으면 시간을 재지 않고 추천 탄을 표시(aim-shot.js know)
     부위 파괴    상대·내 부위가 처음 부서질 때 멈추고, 무엇을 못 하게 되는지 한 줄
     화학탄      화학 무기를 단 기체가 나오면 한 라운드에 하나씩(부식액은 coach-chem.js의 맛보기가 가르침)
     상대의 대응   방어·엇박자·회피가 처음 나올 때
   aim-shot.js가 매 프레임 COACH3.tick(b)를 부르고, 배속은 AIM3.time이 COACH3.rate()로 눌림. 탄·부위의 이름과 색은 aim-shot.js의 AMMO_INFO·PART_INFO.
   3탄의 새 기능(스텔스, 저격 레이저, 능동 방어, 직접 조종 …)은 coach-new.js의 쪽지가 맡음. 3탄은 부위 파괴도 처음 한 번만 멈추고 다음부터는 쪽지로 알림
   주소 &coach=0 이면 안 나옴(자동 플레이·측정용), &coach=1 이면 처음부터 다시 */
(function () {
  'use strict';
  const KEY = 'robotArena.coach.v1', Q = new URLSearchParams(location.search).get('coach');
  const CFG = {
    ring: .2,                 // 첫 원: 고리가 줄어드는 동안 배속(글을 읽을 시간)
    wait: 14,                 // 겹친 채로 이만큼(실제 초) 안 누르면 그냥 지나가고 다음 원에서 다시
    hold: 7, guard: .5,       // 멈춤 카드: 이만큼(실제 초) 지나면 저절로 이어짐 · 뜬 직후 이 시간의 누름은 무시(원을 누르던 손이 카드를 닫지 않게)
    delay: .5, late: 8 };     // 부위가 부서진 뒤 카드까지(폭발이 보이게) · 이만큼(실제 초) 못 띄우면 버림
  const T = {
    ring: ['약점 포착', '고리가 줄어듭니다. <b>원과 겹칠 때</b>까지 기다리세요'], now: ['지금 누르세요', '<b>원을 누르세요.</b> 겹치는 순간에 쏜 탄은 빗나가지 않습니다'],
    hid: '상대가 건물 뒤에 있습니다. 지금 쏘면 <b class="r">건물에 막힙니다.</b> 취소하고 다음 원을 노리세요',
    early: '고리가 겹치기 전이라 <b>빗나가기 쉽습니다.</b> 다음에는 겹칠 때 누르세요',
    menu: '<b class="g">추천</b>이 붙은 탄을 누르세요. <b class="r">튕김</b>은 장갑에 막힙니다', none: '장갑이 두꺼워 지금 가진 탄으로는 뚫기 어렵습니다. 다음에는 이름 옆에 <b>색 점</b>이 있는 원을 노리세요',
    foe: { weapon: ['상대 무기 파괴', '그 무기는 더 쏘지 못합니다. 무기를 모두 잃은 기체는 <b>달려들어 자폭</b>하니 주의하세요'], legs: ['상대 하체 파괴', '이제 <b>느리게만</b> 움직입니다. 달아나거나 달려들기 어렵습니다'], head: ['상대 관제 모듈 파괴', '조준이 흐려져 탄이 <b>자주 빗나가고</b>, 쏘는 속도도 느려집니다'], shield: ['상대 방패 파괴', '이제 탄이 <b>기체에 바로</b> 맞습니다'] },
    my: { weapon: ['내 무기 파괴', '그 무기는 더 쏘지 못합니다. 남은 무기로 싸웁니다'], legs: ['내 하체 파괴', '<b>느려져서</b> 피하기 어렵습니다. 상대 무기부터 부수면 덜 맞습니다'], head: ['내 관제 모듈 파괴', '조준이 흐려졌습니다. 약점 원을 눌러 직접 쏘는 탄으로 만회하세요'], shield: ['내 방패 파괴', '이제 탄이 기체에 바로 맞습니다'] },
    boss: { guard: ['눈이 청록색: 방어 중', '지금 쏘면 피해가 크게 줄어듭니다. <b>철퇴가 있으면 1번 강타</b>로 깨고, 없으면 다음 원을 노리세요'], shift: ['눈이 보라색: 박자를 속임', '고리가 줄다가 <b>한 번 다시 벌어집니다.</b> 끝까지 보고 누르세요'], dodge: ['눈이 하얀색: 회피 준비', '조금만 어긋나도 피합니다. 고리가 <b>정확히 겹칠 때만</b> 맞습니다'] },
    shieldFoe: ['상대 방패 전개', '정면으로 쏘면 방패에 막힙니다. <b>하체</b>를 노리면 방패 밑으로 들어갑니다. 옆이나 뒤에서 맞히거나 <b>부식액</b>으로 녹이는 방법도 있습니다'],
    support: n => ['지원 사격 가능', `쓰러진 <b>${n}</b>에 무기가 남아 있어 뒤에서 한 번 쏠 수 있습니다. ${window.NEW4 ? '<b>탄을 골라</b> 누르세요' : '급할 때 누르세요'}`],
    // 3탄 새 규칙(2026-12-24 윤호): 처음 나온 순간에 한 번만. 양손·플라즈마·방패+창은 그 무기를 단 기체가 나와야 뜨므로, 무기가 3탄에 들어오면 저절로 켜짐
    roof: { A: ['옥상 점거', '4족 기체는 건물 위로 올라갑니다. 높은 곳에서는 <b>더 멀리 보고, 더 멀리 쏩니다</b>'], B: ['상대가 옥상 점거', '높은 곳에서 더 멀리 보고 쏩니다. <b>건물을 무너뜨리면</b> 땅으로 떨어뜨릴 수 있습니다'] },
    anchor: { A: ['앵커 록: 지지대로 차체 고정', '멈춰 서서 <b>모든 포를 한꺼번에</b> 쏩니다. 상대 위에 고리가 뜨면 <b>겹칠 때 누르세요.</b> 정확히 맞추면 <b>강철 폭우</b>가 나갑니다'], B: ['상대 앵커 록', '멈춰 서서 모든 포를 한꺼번에 쏩니다. <b>움직이지 못하는 지금</b> 약점을 노리세요'] },
    two: ['양손 무기', '방패는 함께 들 수 없습니다. 대신 무기가 두꺼워 <b>잘 부서지지 않습니다</b>'],
    plasma: { A: ['플라즈마 절삭', '닿을수록 장갑이 녹아 얇아집니다. <b>같은 곳을 이어서</b> 노리세요'], B: ['상대 플라즈마 주의', '닿을수록 내 장갑이 녹아 얇아집니다. <b>상대 무기부터</b> 부수면 막을 수 있습니다'] },
    spear: ['방패와 창', '정면은 방패가 막고, 창은 <b>먼저 닿습니다.</b> 붙어 싸울 때 강합니다'],
    sensor: ['상대를 찾아야 쏠 수 있습니다', '건물에 가리면 보이지 않습니다. <b>레이더에 잡히면</b> 약점 원이 뜹니다'],
    glue: n => `하체에 <b>엉겨 붙어</b> ${n}초 동안 거의 움직이지 못하게 합니다. 빠르게 달아나는 상대에게 효과가 큽니다`,
    off: '안내 그만 보기', go: '아무 데나 누르면 계속' };
  const css = `
#coach3{position:absolute;inset:0;z-index:9;pointer-events:none;font-family:'IBM Plex Sans KR',sans-serif;user-select:none;-webkit-user-select:none}
#b3d.cinema #coach3>:not(.cSheet),#b3d:has(#b3end.open) #coach3>:not(.cSheet),#b3d:has(#b3pit.open) #coach3>:not(.cSheet){visibility:hidden}
#coach3 .cVeil{position:absolute;inset:0;background:rgba(5,9,15,.42);pointer-events:auto;cursor:pointer;will-change:transform}
#coach3 .cCard{will-change:transform;position:absolute;left:0;top:0;box-sizing:border-box;width:max-content;max-width:min(360px,calc(100% - 32px));padding:14px 18px 12px;border:1px solid var(--c,#f2b134);border-radius:8px;background:rgba(12,19,29,.96);color:#e3ecf4;font-size:16px;line-height:1.5;word-break:keep-all;animation:cIn .18s ease-out}
#coach3 .cCard h4{margin:0 0 3px;font-size:19px;font-weight:700;line-height:1.35;color:var(--c,#f2b134)}#coach3 .cCard p{margin:0}#coach3 .cCard.big h4{font-size:34px;line-height:1.2}#coach3 b{color:#fff;font-weight:700}#coach3 b.g{color:#7ff0b4}#coach3 b.r{color:#ff9c90}
#coach3 .cFt{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-top:8px;font-size:13px;color:#9fb4c6}
#coach3 .cOff{min-height:32px;padding:0 2px;border:0;background:none;color:#9fb4c6;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer;pointer-events:auto}#coach3 .cOff:hover{color:#fff}
#coach3 .cPin{will-change:transform;position:absolute;left:0;top:0;width:72px;height:72px;margin:-36px;border:2px solid var(--c,#f2b134);border-radius:50%;box-shadow:0 0 0 1px rgba(5,9,15,.7)}
#coach3 .cCap{will-change:transform;position:absolute;left:0;top:0;box-sizing:border-box;width:max-content;max-width:calc(100% - 28px);padding:8px 16px;border-radius:6px;border:1px solid #f2b134;background:rgba(12,19,29,.96);color:#e3ecf4;font-size:16px;font-weight:600;line-height:1.45;text-align:center;word-break:keep-all}
#coach3 .cSheet{position:absolute;inset:0;display:grid;place-items:center;padding:14px;background:rgba(5,8,13,.74);pointer-events:auto}
#coach3 .cBox{box-sizing:border-box;width:min(760px,100%);max-height:100%;overflow:auto;padding:20px 24px 16px;border:1px solid #2c4a63;border-radius:8px;background:#0e1826;color:#d5e2ec;font-size:15px;line-height:1.5;word-break:keep-all}
#coach3 .cBox h3{margin:0 0 4px;font-size:21px;color:#fff}#coach3 .cBox h4{margin:16px 0 6px;font-size:15px;color:#f2b134}#coach3 .cBox p{margin:0}
#coach3 .cTwo{display:grid;grid-template-columns:1.25fr 1fr;gap:0 28px}#coach3 dl{display:grid;grid-template-columns:auto 1fr;gap:5px 14px;margin:0}#coach3 dt{font-weight:700;color:var(--c,#fff);white-space:nowrap}#coach3 dd{margin:0}#coach3 dt .amI{width:18px;height:18px;margin-right:7px;vertical-align:-4px}
#coach3 .cBt{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}#coach3 .cBt button{min-height:44px;padding:0 18px;border:1px solid #2c4a63;border-radius:6px;background:transparent;color:#e3ecf4;font:600 15px 'IBM Plex Sans KR',sans-serif;cursor:pointer}#coach3 .cBt button:hover{border-color:#8aa0b4}#coach3 .cBt .go{border-color:#f2b134;background:#f2b134;color:#1a1204}
#b3d.slice #b3help{color:#f2b134;font-family:'Orbit',sans-serif}#b3d:has(#coach3 .cVeil) #aimTip,#b3d:has(#coach3 .cCard) #aimTip,#b3d:has(#coach3 .cCap) #aimTip{visibility:hidden}
@keyframes cIn{from{opacity:0;translate:0 6px}}
@media (max-width:760px){#b3d.slice #b3help{position:absolute;right:8px;top:58px}#coach3 .cCard{max-width:calc(100% - 28px);font-size:15px;padding:12px 14px 10px}#coach3 .cCard h4{font-size:17px}#coach3 .cCap{font-size:14px;padding:7px 12px}#coach3 .cTwo{grid-template-columns:1fr}#coach3 .cBox{padding:16px 16px 14px;font-size:14px}#coach3 .cBox h4{margin-top:12px}}
@media (prefers-reduced-motion:reduce){#coach3 .cCard{animation:none}}`;

  let st = { seen: {}, off: false }; try { if (Q !== '1') st = Object.assign(st, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (x) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (x) {} };
  const seen = k => { if (!st.seen[k]) { st.seen[k] = 1; save(); } };
  const live = () => Q !== '0' && !st.off;
  let L = null, S0 = null, ev = 0, queue = [], stop = null, ring = null, cap = '', capEl = null, sheet = null, ammoSaid = false, good = true, missed = false, hid = false;   // good: 지금 고르는 원에 잘 듣는 탄이 있는지(없으면 다음 원에서 다시 가르침)
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  const snd = (k, o) => window.SND && SND.play && SND.play(k, o);
  const partKey = p => /^weapon/.test(p) ? 'weapon' : p, IDX = { body: 0, legs: 1, weapon: 2, head: 3, shield: 4, weapon2: 5, weapon3: 6, weapon4: 7 };

  function setup() {
    if (L) return true; const s = document.getElementById('b3stage'); if (!s) return false;
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css })); L = el('div', ''); L.id = 'coach3'; L.setAttribute('aria-live', 'polite'); s.appendChild(L);
    const set = document.getElementById('b3set'); if (set) { const b = el('button', '', '?'); b.id = 'b3help'; b.title = '도움말'; b.setAttribute('aria-label', '도움말'); b.onclick = () => sheet ? shut() : help(); set.before(b); }
    return true;
  }
  const off = () => { window.CHEM3 && window.CHEM3.stop(); st.off = true; save(); clear(); };
  const offBtn = () => { const b = el('button', 'cOff', T.off); b.type = 'button'; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); off(); }); b.addEventListener('click', off); return b; };
  function clear() { if (window.COACHN) window.COACHN.clear(); if (stop) { stop.nodes.forEach(n => n.remove()); stop = null; } endRing(); setCap(''); queue = []; }

  /* 화면 좌표: 카드를 (x,y)의 옆에 두되 화면 안으로. 좁으면 아래나 위 */
  function beside(card, x, y, gap) {
    const W = L.clientWidth, H = L.clientHeight, w = card.offsetWidth, h = card.offsetHeight, cl = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v)); let cx, cy;
    if (x + gap + w < W - 16) { cx = x + gap; cy = y - h / 2; } else if (x - gap - w > 16) { cx = x - gap - w; cy = y - h / 2; } else { cx = x - w / 2; cy = y + gap + h < H - 190 ? y + gap : y - gap - h; }
    cx = cl(cx, 14, W - w - 14); cy = cl(cy, 64, H - h - (W < 760 ? 180 : window.S3 && window.LAND && LAND() ? 152 : 24));
    // 적 발견 알림(spot-cut.js)을 덮지 않게 그 아래로. 내리면 원을 가리거나 자리가 없으면 원 반대쪽 옆으로
    const n = document.getElementById('spot3'); if (n) { const q = n.getBoundingClientRect(), o = L.getBoundingClientRect(), z = o.width / W || 1, l = (q.left - o.left) / z - 8, r = (q.right - o.left) / z + 8, b = (q.bottom - o.top) / z + 8;
      if (cx < r && cx + w > l && cy < b) { const at = [[cx, b], [r, cy], [l - w, cy], [x - w / 2, y + gap]].map(([u, v]) => [cl(u, 14, W - w - 14), v]).find(([u, v]) => !(u < r && u + w > l && v < b) && v + h < H - 14 && !(x > u - gap * .6 && x < u + w + gap * .6 && y > v - gap * .6 && y < v + h + gap * .6)); if (at) [cx, cy] = at; } }
    card.style.transform = `translate(${cx}px,${cy}px)`;
  }
  function spot(b, who, part) { const v = b.R[who] && AIM3.partAt(b.R[who], IDX[part] ?? 0); if (!v) return null; v.project(b.cam); return v.z < 1 && Math.abs(v.x) < .96 && Math.abs(v.y) < .9 ? [(v.x + 1) / 2 * L.clientWidth, (1 - v.y) / 2 * L.clientHeight] : null; }

  /* 멈춘 동안에도 카메라가 움직이면 원이 카드 밑으로 들어감: 닿을 때만 카드를 다시 옆으로 */
  function keep(q) {
    const p = q.at(), m = /translate\(([-\d.]+)px, *([-\d.]+)px\)/.exec(q.card.style.transform), r = q.gap * .6; if (!m) return;
    if (p[0] > +m[1] - r && p[0] < +m[1] + q.card.offsetWidth + r && p[1] > +m[2] - r && p[1] < +m[2] + q.card.offsetHeight + r) beside(q.card, p[0], p[1], q.gap);
  }

  /* 멈춤 카드 */
  function show(b, q) {
    seen(q.key); const veil = el('div', 'cVeil'), card = el('div', 'cCard' + (q.big ? ' big' : ''), `<h4>${q.t[0]}</h4><p>${q.t[1]}</p>`), ft = el('div', 'cFt', `<span>${T.go}</span>`); ft.appendChild(offBtn()); card.appendChild(ft); card.setAttribute('role', 'status'); if (q.c) card.style.setProperty('--c', q.c);
    veil.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); next(); }); const nodes = [veil]; const at = q.at ? q.at() : q.part ? spot(b, q.who, q.part) : null;
    if (at && q.part && !q.at) { const p = el('i', 'cPin'); if (q.c) p.style.setProperty('--c', q.c); p.style.transform = `translate(${at[0]}px,${at[1]}px)`; nodes.push(p); }
    nodes.push(card); L.append(...nodes); stop = { nodes, t0: performance.now(), key: q.key, at: q.at, gap: q.gap || 60, card }; at ? beside(card, at[0], at[1], q.gap || 60) : beside(card, L.clientWidth / 2 - card.offsetWidth / 2 - 60, L.clientHeight * .42, 60); snd('ui.scan');
  }
  function next() { if (!stop || performance.now() - stop.t0 < CFG.guard * 1000) return; stop.nodes.forEach(n => n.remove()); stop = null; snd('ui.confirm', { vol: .5 }); }
  const add = q => { if (!st.seen[q.key] && !queue.some(x => x.key === q.key)) queue.push({ ...q, born: performance.now() }); };

  /* 첫 약점 원 */
  function endRing() { if (ring) { ring.card.remove(); ring = null; } }
  function ringTick(b, v) {
    const t = v.targets.find(t => ring ? t.id === ring.id : t.ok && t.ready && !t.resp && (t.act > v.now || chem(t.id)) && (st.seen.ring ? chem(t.id) : true)); if (!t || v.slow) { endRing(); return; }   // 이미 겹친 때가 지난 평소 원에서는 새로 가르치지 않음("지금 누르세요"에 눌러도 딱 맞지 않으므로)
    if (!ring) { const card = el('div', 'cCard'); L.appendChild(card); ring = { id: t.id, card, step: '', hit: 0, rate: CFG.ring }; }
    const rem = t.act - v.now, step = rem <= t.win * .4 ? 'now' : 'ring';
    if (step !== ring.step) { ring.step = step; const X = step === 'ring' && chem(ring.id) ? window.CHEM3.text() : T[step]; ring.card.style.setProperty('--c', chem(ring.id) ? window.CHEM3.color() : ''); ring.card.innerHTML = `<h4>${X[0]}</h4><p>${X[1]}</p>`; const f = el('div', 'cFt', '<span></span>'); f.appendChild(offBtn()); ring.card.appendChild(f); if (step === 'now') { ring.hit = performance.now(); snd('weak.chance', { rate: 1.2 }); } }
    ring.rate = step === 'now' ? (performance.now() - ring.hit > CFG.wait * 1000 ? null : 0) : CFG.ring; if (ring.rate == null) { ring.card.style.display = 'none'; return; }
    beside(ring.card, t.x, t.y, 86);
  }
  const chem = id => !!window.CHEM3 && window.CHEM3.owns(id);   // 화학 무기 맛보기의 원(coach-chem.js)
  function setCap(html) { if (html === cap) return; cap = html; if (capEl) capEl.remove(); capEl = null; if (html) { capEl = el('div', 'cCap', html); L.appendChild(capEl); } }

  /* 도움말 한 장: 누르면 언제든 다시 봄. 전투는 멈춤 */
  function help() {
    if (!setup()) return; const A = window.AMMO_INFO, P = window.PART_INFO, row = (n, d, c) => `<dt${c ? ` style="--c:${c}"` : ''}>${n}</dt><dd>${d}</dd>`;
    sheet = el('div', 'cSheet', `<div class="cBox" role="dialog" aria-label="도움말"><h3>싸우는 법</h3><p>상대에게 약점 원이 뜨면, 고리가 원과 <b>겹칠 때</b> 누르고 <b class="g">효과 큼</b>이 적힌 탄을 고르세요. 원 이름 옆의 색 점은 효과가 큰 탄의 색입니다. 붉은 원은 치명 약점이라 고리가 더 빨리 줄어듭니다.</p><div class="cTwo"><div><h4>탄의 효과</h4><dl>${Object.entries(A).map(([k, a]) => row(`${window.AMMO_ICON ? AMMO_ICON(k) : ''}${a.name}`, a.good, a.col)).join('')}</dl></div><div><h4>부위 파괴 효과</h4><dl>${Object.values(P).map(p => row(p.name, p.broke)).join('')}</dl></div></div><h4>무기마다 쏠 수 있는 탄</h4><dl>${row('기관포', '철갑탄, 고폭탄. 고폭탄은 약해서 상대 무기에만 통합니다')}${row('대구경 포, 미사일', '철갑탄, 고폭탄. 고폭탄은 넓게 터져 얇은 하체까지 부숩니다')}${row('화학 분사기', '부식액, 소이액, 전도 연무, 점착액. <b>이 무기를 달아야</b> 쏠 수 있습니다')}${row('철퇴', '탄 대신 돌진해 내려치는 <b>강타</b>')}</dl>${window.S3 && window.COACHN ? `<h4>기술과 장비</h4><dl>${window.COACHN.help().map(q => row(...q)).join('')}</dl>` : ''}<div class="cBt"><button class="go" data-c="x">계속 싸우기</button><button data-c="again">처음 안내 다시 켜기</button>${live() ? '<button data-c="off">안내 그만 보기</button>' : ''}</div></div>`);
    sheet.addEventListener('pointerdown', e => e.stopPropagation()); sheet.addEventListener('click', e => { const k = e.target.dataset.c; if (e.target === sheet || k === 'x') shut(); else if (k === 'again') { COACH3.reset(); shut(); } else if (k === 'off') { off(); shut(); } });
    L.appendChild(sheet); sheet.querySelector('.go').focus({ preventScroll: true }); snd('ui.scan');
  }
  function shut() { if (sheet) { sheet.remove(); sheet = null; snd('ui.back'); } }

  window.COACH3 = {
    CFG, get on() { return live(); }, help, off,
    reset() { clear(); window.AIM3 && AIM3.relearn && AIM3.relearn(); window.COACHN && window.COACHN.resetOnce(); window.CHEM3 && window.CHEM3.reset(); st = { seen: {}, off: false }; save(); ammoSaid = false; },   // 처음부터 다시 안내
    know(...k) { k.forEach(seen); },   // 이미 아는 것으로 표시(검사용)
    /* 전투 배속 상한. null이면 간섭 안 함 */
    rate() { return stop || sheet ? 0 : ring && ring.rate != null ? ring.rate : null; },
    get hold() { return !!(stop || sheet); },   // 이 동안 조준 화면은 누름과 숫자 키를 받지 않음
    /* 첫 탄 고르기에서 보여 줄 탄: 가장 잘 듣는 것 하나와 가장 안 듣는 것 하나. j = 탄마다 good·half·bad */
    only(list, j, id) {
      good = true; const one = live() && chem(id) && window.CHEM3.ammo(id); if (one) return list.filter(a => a.k === one); if (!live()) return list;
      const ok = list.filter(a => a.ok), q = a => { const v = j(a) || []; return v[2] || v[1]; }; hid = ok.length > 0 && ok.every(a => q(a) === 'block'); missed = !hid && ok.some(a => { const v = (j(a) || [])[2]; return v && v !== 'block'; }); if (st.seen.menu) return list; good = ok.some(a => q(a) === 'good'); if (ok.length < 3 || !good) return list; const V = { good: 2, half: 1, bad: 0 }, s = ok.map(a => [V[q(a)] ?? 1, a]).sort((a, b) => b[0] - a[0]), two = [s[0][1], s[s.length - 1][1]]; return s[0][0] === s[s.length - 1][0] ? ok.slice(0, 2) : list.filter(a => two.includes(a)); },
    fired(pf, id) { if (!live()) return; if (pf) seen('ring'); if (chem(id)) { window.CHEM3.fired(id, S0); return; } if (hid) { seen('hid'); return; } if (missed && !st.seen.early) { seen('early'); return; } if (!good) return; seen('menu'); },   // 탄을 실제로 쏜 순간. 첫 원은 딱 맞게 누를 때까지 다시 가르침
    tick(b, idle) {
      if (!setup()) return; const S = b.S, now = performance.now(); if (S !== S0) { clear(); S0 = S; ev = 0; ammoSaid = false; }
      if (idle) { if (stop || ring || cap) clear(); for (; ev < S.events.length; ev++); return; }
      if (stop && stop.at) keep(stop);
      if (stop) { if (now - stop.t0 > CFG.hold * 1000) next(); return; } if (sheet) return;
      if (!live()) { ev = S.events.length; if (ring || cap) clear(); return; }
      const v = AIM3.view();
      if (!ammoSaid && S.time > .3) { ammoSaid = true; const L = RA.SIM.aimAmmo(S, 'A'), k = st.seen.chem && ['fire', 'slow', 'emp'].find(k => !st.seen['new-' + k] && L.some(a => a.k === k && a.ok)), i = k && window.AMMO_INFO[k]; if (i) add({ key: 'new-' + k, c: i.col, t: ['화학탄: ' + i.name, k === 'slow' && window.NEW3 && NEW3.on('glue') ? T.glue(RA.SIM.C.aim.phys.chem.slow.dur) : i.long] }); }
      if (!st.seen.sensor && RA.SIM.C.sensor && RA.SIM.C.sensor.mode === 'sensor' && S.A.spot === false && S.time > .6) add({ key: 'sensor', c: '#5fe0d0', t: T.sensor });   // 첫 판: 서로 찾는 싸움(PR 348)
      for (; ev < S.events.length; ev++) { const e = S.events[ev];
        if (e.type === 'broken' && e.part !== 'body') { const p = partKey(e.part), mine = e.who === 'A', t = T[mine ? 'my' : 'foe'][p]; const k = (mine ? 'my-' : 'foe-') + p, c = mine ? '#ff8a7a' : ''; if (t && window.S3 && window.COACHN && !st.seen[k] && Object.keys(st.seen).some(q => /^(my|foe)-/.test(q))) window.COACHN.push({ key: k, t, c, must: 1 }); else if (t) add({ key: k, t, who: e.who, part: e.part, c }); }
        else if (window.S3 && e.type === 'roofOn' && (e.who === 'A' || S.A.spot !== false)) add({ key: 'roof', c: '#7fe8ff', t: T.roof[e.who], who: e.who, part: 'legs' });
        else if (window.S3 && e.type === 'anchor' && e.ph === 'set' && (e.who === 'A' || S.A.spot !== false)) add({ key: 'anchor', c: '#f2b134', t: T.anchor[e.who], who: e.who, part: 'legs' });
        else if (window.S3 && e.type === 'shot' && e.melt) add({ key: 'plasma', c: '#c9adff', t: T.plasma[e.who], who: e.who === 'A' ? 'B' : 'A', part: e.part });
        else if (e.type === 'bossRead' && e.who === 'B' && T.boss[e.k]) add({ key: 'boss-' + e.k, boss: e.id, t: T.boss[e.k], c: { guard: '#5fe0d0', shift: '#c9adff', dodge: '#f4ffd0' }[e.k] }); }
      if (!st.seen.shieldFoe && S.time > 2 && RA.SIM.shAlive && RA.SIM.shAlive(S.B)) add({ key: 'shieldFoe', c: '#6fb6ff', t: T.shieldFoe });
      if (window.S3 && S.time > 2 && !(st.seen.two && st.seen.spear)) { const G = S.A.guns.filter(g => g.w.kind === '근접' && S.A.hp[g.part] > 0);
        if (G.some(g => g.w.hands === 2)) add({ key: 'two', c: '#ffd27a', t: T.two }); if (G.some(g => g.w.thrust && g.w.hands !== 2) && RA.SIM.shAlive && RA.SIM.shAlive(S.A)) add({ key: 'spear', c: '#6fb6ff', t: T.spear }); }
      const go = !st.seen.support && S.time > 2.5 && S.A.spot !== false && S.sup && S.sup.A && document.querySelector('#supGo.on');   // 지원 사격 단추(support-fire.js)가 처음 뜬 때
      if (go) add({ key: 'support', c: '#7fe8ff', t: T.support(S.sup.A.name), el: go });
      queue = queue.filter(q => now - q.born < CFG.late * 1000 && (!q.boss || now - q.born < 1500 || v.targets.some(t => t.id === q.boss)));   // 원은 이벤트보다 몇 프레임 늦게 그려지므로 바로 버리지 않음
      // 원이 떠 있거나 탄을 고르는 중에는 다른 카드로 끊지 않음(상대의 대응은 그 원 이야기라 바로)
      const i = queue.findIndex(q => q.boss ? !v.slow && v.targets.some(t => t.id === q.boss) : !v.slow && !v.targets.length && now - q.born > CFG.delay * 1000);
      if (i >= 0) { const q = queue.splice(i, 1)[0]; if (q.boss) { const t = v.targets.find(t => t.id === q.boss); let l = [t.x, t.y]; q.at = () => { const n = AIM3.view().targets.find(t => t.id === q.boss); return l = n ? [n.x, n.y] : l; }; q.gap = 96; } if (q.el) { const w = q.el.offsetWidth, h = q.el.offsetHeight, x = L.clientWidth / 2, y = q.el.offsetTop + h / 2; q.at = () => [x, y]; q.gap = L.clientWidth > 760 ? w / 2 + 20 : h / 2 + 16; } show(b, q); return; }
      if (live() && !st.seen.chem && window.CHEM3) window.CHEM3.tick(b, v, { show: q => show(b, q), done: () => seen('chem'), seen: k => !!st.seen[k], busy: !!queue.length || v.slow });
      if (window.S3 && window.COACHN) window.COACHN.tick(b, { L, seen: k => !!st.seen[k], know: seen, card: add, quiet: !stop && !ring && !v.slow && !queue.length });
      if (stop) return; if (!st.seen.ring || v.targets.some(t => chem(t.id))) ringTick(b, v); else endRing();
      setCap(v.slow ? chem(v.sel && v.sel.id) ? window.CHEM3.cap() : hid && !st.seen.hid ? T.hid : missed && !st.seen.early ? T.early : !good ? T.none : !st.seen.menu ? T.menu : '' : '');
      if (capEl && v.sel) { const h = capEl.offsetHeight, w = capEl.offsetWidth, top = v.sel.y - v.sel.R - 56 - h; capEl.style.transform = `translate(${Math.max(14, Math.min(L.clientWidth - w - 14, v.sel.x - w / 2))}px,${top > 62 ? top : Math.min(L.clientHeight - h - 8, v.sel.y + v.sel.R + 52)}px)`; }
    },
    state() { return { on: live(), stop: stop && stop.key, ring: ring && ring.step, cap, sheet: !!sheet, seen: Object.keys(st.seen) }; }
  };
  addEventListener('keydown', e => {
    if (!stop && !sheet) return; if (e.target.closest && e.target.closest('#coach3 button') && (e.code === 'Enter' || e.code === 'Space')) { e.stopImmediatePropagation(); return; } if (/^F\d|Tab/.test(e.key)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat || !/^(Space|Enter|Escape)$/.test(e.code)) return; sheet ? shut() : next();
  }, true);
})();
