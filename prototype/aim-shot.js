/* 약점 원형 타겟 → 슬로우 모션 → 탄종 선택 (2026-12-22 윤호 "전 탄종 공학 계산 + 약점 슬로우 타격", 2단계)
   흐름: 전투 계산이 aimOpen을 내면 상대 부위 위에 원과 좁혀 오는 고리가 뜸 → 원이 떠 있는 동안 0.5배속 → 누르면 0.08배속 + 가진 탄종 칸(1~5) → 고르면 그 부위로 한 발, 배속 복귀.
   맞았는지·얼마나 뚫었는지는 battle-sim.js(SIM.aimShot, docs/TRIAL-v0.md 16장)가 정하고, 착탄 불꽃은 ammo-fx.js가 맡음. 여기는 조작과 글자만.
   주소 ?slice=1&aim=1 에서만 켜짐. assembly-3d.html frame3D가 AIM3.time(배속)과 AIM3.tick(b)를 매 프레임 부름 */
(function () {
  const QS = new URLSearchParams(location.search);
  if (window.AIM == null) window.AIM = QS.has('slice') && QS.get('aim') === '1';
  /* 조작 템포(윤호 2026-12-23 "나. 불릿 타임형"). 해 보고 바꿀 숫자는 모두 여기 */
  const CFG = {
    see: .5, seeEase: .25,          // 원이 떠 있는 동안 배속 · 느려지고 돌아오는 데 걸리는 시간(실제 초)
    rate: .08, pick: 4, more: .75, ease: .12,  // 탄 고르는 동안 배속 · 고르는 시간(실제 초) · 탄이 두 가지보다 많으면 하나마다 더 주는 시간 · 느려지는 데 걸리는 시간
    free: 2, know: 2,               // 처음 이만큼(발)은 완전히 멈추고 시간 제한 없이 기다림 · 처음 보는 탄이 있어도 멈춤: 그 탄을 쏘았거나 이만큼 보고 골랐으면 아는 탄(윤호 2026-12-25 "여러탄종이 있는데 설명 읽기전에 끝난데")
    again: .5, tap: .25,            // 탄 칸이 뜬 직후 이 시간(실제 초) 안의 누름은 원을 연달아 누른 것으로 보고 취소하지 않음 · 탄을 고르지도 않음
    late: .6,                       // 늦은 선택 허용(전투 초)
    size: 64, sizeM: 56, hit: 1.55, ring: 2.2,   // 원 지름(PC/폰) · 누르는 넓이 배율 · 고리 시작 배율
    side: 28, top: 64, bottom: 110, label: 42, tip: 46,   // 화면 가장자리 여백 · 원 아래 이름표 높이 · 그 밑 상대 대응 글자 높이(px)
    critKick: [.3, .2], critStop: .14,         // 치명 약점 명중: 흔들림[초, 세기] · 멈칫(초)
    shiftOut: .1,                               // 엇박자: 고리가 다시 벌어지는 데 걸리는 시간(전투 초)
    good: .5, half: .2 };           // 뚫릴 확률이 이 이상이면 '효과 큼' · '튕길 수 있음', 그 아래는 '튕김'
  /* 탄과 부위의 이름·색·한 줄 설명. 전투 카드, 처음 안내(coach.js), 격납고 탄 줄(aim-flow.js)이 모두 이 표를 읽음 → 말이 어긋나지 않게 여기만 고칠 것. 순서 = 숫자 키 1~5
     use 카드의 짧은 말 · good 한 줄 · long 새 탄 안내 */
  const INFO = window.AMMO_INFO = {
    ap: { name: '철갑탄', col: '#4fdcff', use: '장갑 뚫기', good: '두꺼운 장갑을 뚫습니다' },
    he: { name: '고폭탄', col: '#ff9a40', use: '얇은 곳 부수기', good: '무기처럼 얇은 부위를 부숩니다' },
    acid: { name: '부식액', col: '#9dff3a', use: '장갑 녹이기', good: '장갑을 녹여 다음 탄이 뚫리게 합니다', long: '두꺼운 장갑을 <b>녹입니다.</b> 녹은 곳은 다음 탄에 쉽게 뚫립니다' },
    fire: { name: '소이액', col: '#ff6a40', use: '사격 늦추기', good: '과열시켜 상대의 사격을 늦춥니다', long: '불을 붙여 피해를 주고, 상대의 <b>사격을 늦춥니다.</b> 쉬지 않고 쏘는 상대에게 효과가 큽니다' },
    emp: { name: '전도 연무', col: '#b98cff', use: '조준 흐리기', good: '관제 모듈을 잠시 마비시킵니다', long: '어디에 맞혀도 상대의 <b>관제 모듈</b>이 4초 동안 마비되어 조준이 흐려집니다' },
    slow: { name: '점착액', col: '#e8d24a', use: '이동 늦추기', good: '하체에 엉겨 붙어 이동을 늦춥니다', long: '하체에 <b>엉겨 붙어</b> 8초 동안 이동이 크게 느려집니다. 빠르게 달아나는 상대에게 효과가 큽니다' } };   // 2026-12-23 윤호: 화학탄 넷은 바이퍼 화학 분사기에서만(battle-sim aimGunFor)
  /* 탄 그림: 글을 읽지 않아도 하는 일이 보이게. 색은 글자색을 따라감 */
  const svg = d => `<svg class="amI" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    ap: '<path d="M1.5 12H21M16.5 7.5 21 12l-4.5 4.5"/><path stroke-width="4" d="M11 3v3.5M11 17.5V21"/>',
    he: '<path fill="currentColor" stroke-width="1" d="m12 1 2.200 6.200L20 4l-3.200 5.800L23 12l-6.200 2.200L20 20l-5.800-3.200L12 23l-2.200-6.200L4 20l3.200-5.800L1 12l6.200-2.200L4 4l5.800 3.200z"/>',
    acid: '<path fill="currentColor" stroke-width="1" d="M12 1.500c3 4 4.200 5.800 4.200 7.800a4.200 4.200 0 0 1-8.400 0c0-2 1.200-3.800 4.200-7.800z"/><path stroke-width="3" d="M2 18h4c1 0 1.500 3.500 6 3.500s5-3.500 6-3.500h4"/>',
    fire: '<path fill="currentColor" stroke-width="1" d="M13 1.500c.5 4.500 6.500 7 6.500 13a7.500 7.500 0 0 1-15 0c0-3 1.500-5 3-6.500.3 2 1 3 2 3.500C9 7.500 10 4 13 1.500z"/>',
    emp: '<circle cx="12" cy="12" r="7"/><path d="M12 1.500V6M12 18v4.500M1.500 12H6M18 12h4.500"/><path stroke-width="3" d="M4 20 20 4"/>',
    slow: '<path d="M8 2v11h7l3 3"/><path d="M14 2v6"/><path fill="currentColor" stroke-width="1" d="M1.500 22c0-4 3-5 5-4s3 1.500 5.500 0 4-1.500 6 0 4.500 1 4.500 4z"/>',
    smash: '<path stroke-width="4" d="M4 5h9v7H4z"/><path stroke-width="3" d="m13 12 8 9"/>',
    // 근접 기술(melee-skill.js): 돌진, 그리고 무기별 깊게·흔들기
    dash: '<path stroke-width="3" d="m12 4 8 8-8 8"/><path d="M2 7h7M4 12h10M2 17h7"/>',
    'mace.deep': '<path stroke-width="3" d="M4 3h16v8c0 5-4 8-8 10-4-2-8-5-8-10z"/><path d="m13 3-3 6 5 3-4 9"/>',
    'mace.shake': '<path stroke-width="4" d="M12 1.500V12M7.500 8 12 12.500 16.500 8"/><path d="M8 17c-3 .5-5 1.500-6 3M16 17c3 .5 5 1.500 6 3M12 17v5"/>',
    'sword.deep': '<path stroke-width="3" d="M2 22 14 10"/><path fill="currentColor" d="m21 3-2 8-6-6z"/><path d="M4 14l6 6"/>',
    'sword.shake': '<path stroke-width="3" d="M3 9C8 8 13 5 16 2M4 16c7-1 13-5 17-10M8 22c6-1 11-4 14-8"/>',
    'lance.deep': '<path fill="currentColor" stroke-width="1" d="m23 12-11-4v8z"/><path stroke-width="3" d="M2 12h11"/><path d="M15 3v4M15 17v4"/>',
    'lance.shake': '<path stroke-width="4" d="M6 3v18"/><path d="M10 12h6m-3-3 3 3-3 3"/><path stroke-width="3" d="M21 3v18"/>' };
  window.AMMO_ICON = k => ICON[k] ? svg(ICON[k]) : '';
  window.PART_INFO = { body: { name: '바디', broke: '기체가 쓰러짐. 이 부위를 부수면 승리', tag: '부수면 쓰러짐' }, legs: { name: '하체', broke: '느려짐', tag: '부수면 느려짐' }, head: { name: '관제 모듈', broke: '조준이 흐려지고 느리게 쏨', tag: '부수면 조준 흐려짐' }, weapon: { name: '무기', broke: '그 무기를 못 쏨', tag: '부수면 못 쏨' }, shield: { name: '방패', broke: '막아 주지 못함', tag: '부수면 못 막음' }, ring: { name: '포탑 링', broke: '포탑이 거의 안 돌아감', tag: '부수면 포탑이 굳음' } };
  const AMMO = Object.fromEntries(Object.entries(INFO).map(([k, a]) => [k, [a.name, a.use, a.col]]));
  const KEYS = Object.keys(AMMO), IDX = ['body', 'legs', 'weapon', 'head', 'shield', 'weapon2', 'weapon3', 'weapon4', 'ring', 'armR', 'armL'];
  const PART = p => /^weapon/.test(p) ? '무기' : { body: '바디', legs: '하체', head: '관제 모듈', shield: '방패', ring: '포탑 링', armR: '오른팔', armL: '왼팔' }[p] || p;
  const css = `
#aim3{position:absolute;inset:0;z-index:6;overflow:hidden;pointer-events:none;font-family:'IBM Plex Sans KR',sans-serif;user-select:none;-webkit-user-select:none}
#b3d.cinema #aim3,#b3d:has(#b3end.open) #aim3,#b3d:has(#b3pit.open) #aim3{display:none}
#aim3 .aimT{position:absolute;left:0;top:0;padding:0;border:0;background:none;pointer-events:auto;cursor:crosshair;touch-action:manipulation;display:grid;place-items:center;will-change:transform}
#aim3 .aimT i,#aim3 .aimT u{position:absolute;left:50%;top:50%;border-radius:50%;box-sizing:border-box}
#aim3 .aimT i{width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);border:2px solid #f2b134;background:radial-gradient(circle,rgba(242,177,52,0) 45%,rgba(242,177,52,.2));box-shadow:0 0 0 1px rgba(5,9,15,.75),0 0 12px rgba(242,177,52,.45)}
#aim3 .aimT i::after{content:'';position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(5,9,15,.7)}
#aim3 .aimT u{width:var(--d);height:var(--d);margin:calc(var(--d)/-2) 0 0 calc(var(--d)/-2);border:2px solid #ffe2a0;will-change:transform}
#aim3 .aimT.hit i{border-color:#fff;box-shadow:0 0 0 1px rgba(5,9,15,.75),0 0 20px rgba(255,255,255,.75)}#aim3 .aimT.hit u{border-color:#fff}
#aim3 .aimT.crit i{border:3px solid #ff3d5e;background:radial-gradient(circle,rgba(255,61,94,.05) 40%,rgba(255,61,94,.38));box-shadow:0 0 0 1px rgba(5,9,15,.75),0 0 22px rgba(255,61,94,.85)}#aim3 .aimT.crit u{border:3px solid #ff8a9c}#aim3 .aimT.crit b{background:#7a1226;color:#fff}
#aim3 .aimT.crit.hit i,#aim3 .aimT.crit.hit u{border-color:#fff}
#aim3 .aimT.late u{border-color:#5fe0d0}#aim3 .aimT:hover i{background:rgba(242,177,52,.25)}
#aim3 .aimT.off i,#aim3 .aimT.off u{border-color:#8aa0b4;box-shadow:none;opacity:.6}#aim3 .aimT.off b{color:#b9cad8}
#aim3 .aimT b{position:absolute;left:50%;top:calc(50% + var(--d)/2 + 4px);transform:translateX(-50%);padding:1px 8px 2px;border-radius:3px;background:rgba(12,19,29,.9);color:#ffd27a;font-size:13px;font-weight:600;line-height:18px;white-space:nowrap;text-align:center}
#aim3 .aimT b small{display:block;font-size:12px;font-weight:600;line-height:16px;color:#cfdde8}#aim3 .aimT b s{display:inline-block;width:9px;height:9px;margin-left:4px;border-radius:50%;background:var(--k);text-decoration:none}
#aim3 .aimT em{position:absolute;left:50%;top:calc(50% + var(--d)/2 + 45px);transform:translateX(-50%);display:none;padding:3px 9px 4px;border:1px solid var(--rc);border-radius:4px;background:rgba(12,19,29,.94);color:var(--rc);font:700 14px/1.25 'IBM Plex Sans KR',sans-serif;white-space:nowrap;text-align:center;pointer-events:none;animation:aimPop .16s ease-out}
#aim3 .aimT em small{display:block;font-size:12px;font-weight:600;color:#eef6fc}
#aim3 .aimT.rd em{display:block}#aim3 .aimT.rd:not(.hit) i,#aim3 .aimT.rd:not(.hit) u{border-color:var(--rc)}#aim3 .aimT.rd i{box-shadow:0 0 0 1px rgba(5,9,15,.75),0 0 16px var(--rc)}
#aim3 .aimT.rd-guard:not(.crit) i{border-style:double;border-width:6px}
#aim3 .aimV{position:absolute;left:0;top:0;opacity:0;transition:opacity .12s;will-change:transform,opacity}#aim3.slow .aimV{opacity:1}
#aim3 .aimP{position:absolute;left:0;top:0;display:none;will-change:transform}#aim3.slow .aimP{display:block}
#aim3 .aimP>svg{position:absolute;left:-46px;top:-46px;width:92px;height:92px;transform:rotate(-90deg);will-change:transform}
#aim3 .aimC{position:absolute;left:-38px;top:-38px;width:76px;height:76px;border-radius:50%;display:grid;place-content:center;text-align:center;background:rgba(12,19,29,.82);color:#fff;font-size:15px;font-weight:700;line-height:1.2}
#aim3 .aimC small{display:block;font-size:12px;font-weight:600;color:#ffd27a}
#aim3 .aimB{position:absolute;box-sizing:border-box;width:96px;height:80px;margin:-40px 0 0 -48px;padding:6px 4px 4px;border:1px solid var(--c);border-radius:6px;background:rgba(12,19,29,.94);color:#eef6fc;font:600 13px/1.2 'IBM Plex Sans KR',sans-serif;pointer-events:auto;cursor:pointer;touch-action:manipulation;text-align:center;animation:aimPop .12s ease-out backwards}
#aim3 .aimB:hover,#aim3 .aimB:focus-visible{background:#1b2c40;box-shadow:0 0 14px var(--c)}
#aim3 .aimB em{position:absolute;left:-7px;top:-8px;min-width:20px;height:20px;border-radius:4px;background:var(--c);color:#0c131d;font:400 12px/20px 'Orbit',sans-serif;text-align:center}
#aim3 .aimB strong{display:flex;align-items:center;justify-content:center;gap:4px;height:26px;font-size:14px;white-space:nowrap;color:var(--c)}#aim3 .aimB .amI{flex:none;width:24px;height:24px}#aim3 .aimB span{display:block;font-size:13px;white-space:nowrap;color:#eef6fc}
#aim3 .aimB u{position:absolute;right:-7px;top:-8px;padding:0 5px;height:18px;border:1px solid var(--c);border-radius:4px;background:#0c131d;color:#d5e2ec;font-size:12px;font-weight:600;line-height:18px;text-decoration:none}
#aim3 .aimB.rec{border-width:2px;background:#16283a;box-shadow:0 0 0 2px rgba(255,255,255,.8),0 0 18px var(--c)}#aim3 .aimB.rec::after{content:'추천';position:absolute;left:50%;bottom:-17px;transform:translateX(-50%);padding:0 9px;border-radius:4px;background:#fff;color:#0c131d;font-size:13px;font-weight:700;line-height:20px}
#aim3 .aimB .aimJ{margin:1px auto 2px;padding:0 6px;width:max-content;border-radius:3px;font-size:13px;font-weight:700;line-height:18px}#aim3 .aimJ.good{background:#1f6b4a;color:#c9ffe2}#aim3 .aimJ.half{background:#5d4a17;color:#ffe2a0}#aim3 .aimJ.bad{background:#6b2424;color:#ffc9c2}
#aim3 .aimB:disabled{opacity:.45;cursor:not-allowed;filter:grayscale(.8)}
#aim3 .aimL{position:absolute;left:0;top:0;width:100px;height:1px;background:#f2b134;transform-origin:0 0;display:none;will-change:transform}
#aim3 .aimH,#aim3 .aimN{position:absolute;left:50%;transform:translateX(-50%);display:none;padding:5px 12px;border-radius:4px;background:rgba(12,19,29,.92);border:1px solid #2c4a63;color:#eef6fc;font-size:14px;font-weight:600;text-align:center;white-space:nowrap}
#aim3 .aimH{bottom:24px}#aim3 .aimN{top:150px;border-color:#ff5a4a;color:#ffb0a6}
#aim3 .aimF{position:absolute;border:2px solid #fff;border-radius:50%;width:64px;height:64px;margin:-32px;animation:aimOut .35s ease-out forwards}
#aim3 .aimX{position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(255,61,94,0) 58%,rgba(255,61,94,.6));will-change:opacity;animation:aimFade .45s ease-out forwards}@keyframes aimFade{to{opacity:0}}
@keyframes aimPop{from{opacity:0;scale:.5}}@keyframes aimOut{to{scale:2;opacity:0}}
@media (max-width:760px){#aim3 .aimB{width:80px;height:78px;margin:-39px 0 0 -40px;padding:5px 2px 3px}#aim3 .aimB strong{gap:2px;font-size:13px}#aim3 .aimB .amI{width:18px;height:18px}#aim3 .aimB span{font-size:12px}#aim3 .aimH{bottom:186px;font-size:13px}}
@media (prefers-reduced-motion:reduce){#aim3 .aimB,#aim3 .aimF{animation-duration:.01s}}`;

  /* 마지막 기체의 대응(bossRead). 색은 boss-read.js의 눈빛과 같음 */
  const READ = { guard: ['방어 태세', '#5fe0d0'], shift: ['엇박자', '#c9adff'], dodge: ['회피 노림', '#f4ffd0'] };
  const readTip = (k, S) => k === 'guard' ? (hasMelee(S) ? '강타로 깨세요' : '지금은 피해가 줄어듦') : k === 'shift' ? '고리를 끝까지 볼 것' : '정확히 겹칠 때만 명중';
  let COACH = null;   // 처음 하는 사람 안내(coach.js). 없어도 돌아감
  let L, V, P, line, hint, note, H = null, S0 = null, ev = 0, T = new Map(), sel = null, k = 0, hk = 0, rate = CFG.rate, fired = 0, box = [], solid = [], way = {}, boxT = 0, tk = 0, cut = 0, smash = 0, shots = {}, dodgeOut = 0, smashId = 0;
  /* 처음 보는 탄: 이 브라우저에 기억. 값 = 보고 고른 횟수. 자동 플레이(&coach=0)는 예전 그대로 */
  const LK = 'robotArena.ammoKnown.v1', LEARN = QS.get('coach') !== '0'; let known = {}; try { if (QS.get('coach') !== '1') known = JSON.parse(localStorage.getItem(LK) || '{}') || {}; } catch (x) {}
  const isNew = k => LEARN && !(known[k] >= CFG.know);
  function learn(list, shot) { if (!LEARN || !list.some(isNew)) return; for (const k of list) known[k] = k === shot ? CFG.know : (known[k] || 0) + 1; try { localStorage.setItem(LK, JSON.stringify(known)); } catch (x) {} }
  const ammoOf = S => RA.SIM.aimAmmo(S, 'A');
  const el = (tag, cls, html) => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
  const play = (key, o) => window.SND && SND.play && SND.play(key, o);

  function setup() {
    if (L) return true; const st = document.getElementById('b3stage'); if (!st) return false;
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    L = el('div', ''); L.id = 'aim3'; V = el('canvas', 'aimV'); P = el('div', 'aimP'); line = el('div', 'aimL'); hint = el('div', 'aimH'); note = el('div', 'aimN'); note.setAttribute('aria-live', 'polite');
    L.append(V, line, P, hint, note); st.appendChild(L); return true;
  }
  /* 화면이 바뀐 글자판만 다시 칠하게: 같은 값이면 쓰지 않음(한 장마다 다시 쓰면 큰 화면에서 통째로 다시 칠함) */
  const put = (e, k, v) => { const c = e._p || (e._p = {}); if (c[k] !== v) { c[k] = v; if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else e.style.setProperty(k, v); } };
  /* 고르는 동안 둘레를 어둡게: 작은 그림(화면의 16분의 1) 한 장을 한 번만 그려 두고 자리만 옮김. 화면의 두 배 크기라 어디로 옮겨도 가장자리가 안 비침 */
  function shade(W, Hh, R) {
    const key = [W, Hh, R].join(); if (V._k === key) return; V._k = key; const w = V.width = Math.ceil(W / 8), h = V.height = Math.ceil(Hh / 8), g = V.getContext('2d'), q = g.createRadialGradient(w / 2, h / 2, R * .9 / 16, w / 2, h / 2, R * 3.2 / 16); V.style.width = W * 2 + 'px'; V.style.height = Hh * 2 + 'px';
    q.addColorStop(0, 'rgba(6,16,28,0)'); q.addColorStop(1, 'rgba(6,16,28,.66)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  }
  const armorOf = (S, part) => Math.round((S.B.armor && S.B.armor[part]) || 0);
  const alive = (S, part) => !S.B.dead && (part === 'body' || S.B.hp[part] > 0);

  function open(e) {
    if (T.has(e.id)) return;
    const b = el('button', 'aimT', `<i></i><u></u><b>${PART(e.part)}</b>`); b.type = 'button'; b.tabIndex = -1; b.dataset.part = e.part; b.setAttribute('aria-label', PART(e.part) + ' 약점 타격');
    b.addEventListener('pointerdown', x => { x.preventDefault(); x.stopPropagation(); press(e.id); });
    b.addEventListener('click', () => press(e.id));   // 키보드·보조 기기용. 이미 눌렀으면 아무 일도 안 함
    const t = { e, b, x: null, y: null };
    L.insertBefore(b, P); T.set(e.id, t); play('weak.chance', { rate: e.crit ? 1.35 : 1 }); if (e.crit) play('weak.crit');   // 치명 약점은 붉은 원과 다른 소리
  }
  function close(id) { const t = T.get(id); if (!t) return; t.b.remove(); T.delete(id); if (sel && sel.id === id && !sel.keep) release(); }
  function clear() { release(); for (const t of T.values()) t.b.remove(); T.clear(); }

  function bossRead(e, S) {
    const t = T.get(e.id), r = READ[e.k]; if (!t || !r) return; t.resp = e.k;
    const m = el('em', '', `${r[0]}<small>${readTip(e.k, S)}</small>`); t.b.style.setProperty('--rc', r[1]); t.b.appendChild(m); t.b.setAttribute('aria-label', `${PART(t.e.part)} 약점 타격, 상대 ${r[0]}`);
  }
  /* 엇박자: 고리가 줄다가 다시 벌어짐. 판정 시각(act)도 함께 옮겨 고리와 판정이 늘 같게 */
  function shift(e) { const t = T.get(e.id); if (!t) return; t.e = Object.assign(t.e, { act: e.act, until: e.until }); t.sh = { t: e.t, by: e.by }; const m = t.b.querySelector('em small'); if (m) m.textContent = '고리가 다시 벌어짐'; }

  function press(id) {
    const t = T.get(id), S = S0; if (!t || sel || !S || S.over || COACH && COACH.hold) return;
    if (!ammoOf(S).some(a => a.ok)) { play('ui.error'); return; }
    const at = RA.B3 && RA.B3.now != null ? RA.B3.now : S.time, pf = Math.abs(at - t.e.act) <= t.e.win;
    sel = { id, free: fired < CFG.free, resp: t.resp, e: t.e, at, pf, t0: performance.now(), x: t.x, y: t.y, keep: true };
    if (pf) { const f = el('div', 'aimF'); if (t.e.crit) f.style.cssText = `width:${CFG.size * 1.7}px;height:${CFG.size * 1.7}px;margin:${-CFG.size * .85}px;border:4px solid #ff3d5e;`; f.style.left = (t.px ?? t.x) + 'px'; f.style.top = (t.py ?? t.y) + 'px'; L.appendChild(f); setTimeout(() => f.remove(), 400); }
    play(pf ? 'counter.perfect' : 'ui.scan'); menu();   // 'slow' 표시는 tick이 자리를 잡은 뒤 붙임(앞 자리에서 한 장 번쩍 보이지 않게)
  }
  /* 이 탄이 이 부위에 들을지: 철갑·고폭은 지금 거리·맞는 면·비스듬한 각도까지 넣은 뚫릴 확률, 나머지는 남은 효과로 */
  function judge(S, part, a, pv) {
    if (!pv) return null; const B = S.B, G = ['효과 큼', 'good'], N = ['보통', 'half'], X = ['효과 없음', 'bad'];
    if (pv.chance != null) return pv.chance >= CFG.good ? G : pv.chance >= CFG.half ? ['튕길 수 있음', 'half'] : ['튕김', 'bad'];   // 맞았을 때 이야기. 맞을 확률은 verdict가 더함
    if (a === 'emp') return !(B.hp.head > 0) ? X : B.t.head > 0 ? N : part === 'head' || RA.SIM.C.aim.phys.chem.emp.off >= 1 ? G : ['효과 적음', 'bad'];   // 전도 연무는 어디에 맞아도 관제 모듈이 멈춤(PR 281)
    if (a === 'acid') { if (!(pv.armor > 0)) return X; const p = RA.SIM.aimPreview(S, 'A', part, 'ap'); return p && p.chance < CFG.good ? G : N; }   // 장갑 녹이기는 철갑이 잘 안 뚫는 두꺼운 곳에서 값을 함
    if (a === 'slow') return B.t.stick > 2 || !(B.hp.legs > 0) ? N : G;   // 다리가 이미 부서졌으면 더 늦춰도 이득이 적음
    return B.t.burn >= RA.SIM.C.aim.burnMax - 1 ? N : G;
  }
  /* 살아 있는 무기가 근접(철퇴)뿐이면 철갑 자리가 돌진해서 때리는 강타가 됨 */
  const MCOL = '#ffd27a', numOf = (L, i) => L.some(a => a.melee) ? i + 1 : KEYS.indexOf(L[i].k) + 1;   // 근접 칸이 있으면 보이는 순서대로 1번부터
  const melee = S => { const g = S.A.guns.filter(g => S.A.hp[g.part] > 0); return g.length > 0 && g.every(g => g.w.kind === '근접'); };
  /* 방어 태세인 원에서는 포를 함께 달았어도 철갑 자리가 근접 무기 강타가 됨(battle-sim.js aimShot과 같은 조건) */
  const hasMelee = S => S.A.guns.some(g => g.w.kind === '근접' && !g.w.ram && S.A.hp[g.part] > 0), breaks = (S, resp) => resp === 'guard' && !!S.B.guard && hasMelee(S);
  /* 강타가 돌진으로 닿는 거리(m): 돌진 속도 × 돌진 시간 + 팔 길이 */
  const smashFar = S => { const C = RA.SIM.C; return Math.hypot(S.A.x - S.B.x, S.A.y - S.B.y) > C.v03.pat.rushV * C.aim.smash.t + 4; };
  /* 고리에 딱 맞추지 못하면 빗나갈 수 있음: 맞고 뚫릴 확률이 절반이 안 되면 '잘 들음'이라고 하지 않음. 기관포와 화학탄은 건물에 가려도 못 닿음.
     셋째 값(coach.js가 씀) = 맞기만 하면 어떤지, 가렸으면 'block' */
  const missy = (S, k, pv, j) => { if (j && RA.SIM.aimBlock(S, 'A', k) >= .5) return ['건물에 막힘', 'bad', 'block']; if (!j || j[1] === 'bad' || sel.pf) return j; const h = RA.SIM.aimHit(S, 'A', k); return h == null || h * (pv && pv.chance != null ? pv.chance : 1) >= CFG.good ? j : ['빗나가기 쉬움', 'half', j[1]]; };
  /* 탄 카드의 판정: 상대의 대응과 강타까지 넣음 */
  function verdict(S, k, pv = RA.SIM.aimPreview(S, 'A', sel.e.part, k)) {
    const mk = RA.SIM.melee && RA.SIM.melee(); if (mk && mk.has(k)) return !mk.can(S, 'A', k) ? ['거리 밖', 'bad'] : sel.resp === 'guard' && S.B.guard ? ['방어 깨기', 'good'] : sel.resp === 'dodge' && !sel.pf && S.B.hp.legs > 0 ? ['회피 가능성', 'bad'] : ['효과 큼', 'good'];
    const brk = k === 'ap' && breaks(S, sel.resp), hit = brk || k === 'ap' && melee(S);
    return brk ? ['방어 깨기', 'good'] : hit && smashFar(S) ? ['거리 밖', 'bad'] : sel.resp === 'dodge' && !sel.pf && S.B.hp.legs > 0 ? ['회피 가능성', 'bad'] : sel.resp === 'guard' && S.B.guard ? ['막힘', 'bad'] : missy(S, k, pv, judge(S, sel.e.part, k, pv));
  }
  /* 원 이름표의 색 점: 지금 이 부위에 '잘 들음'인 탄 */
  const dots = (S, part) => ammoOf(S).filter(a => a.ok && !a.melee && !(a.k === 'ap' && melee(S)) && RA.SIM.aimBlock(S, 'A', a.k) < .5 && (judge(S, part, a.k, RA.SIM.aimPreview(S, 'A', part, a.k)) || [])[1] === 'good').map(a => `<s style="--k:${AMMO[a.k][2]}"></s>`).join('');
  /* 추천 탄(처음 보는 탄이 있어 멈춘 동안만): 상대 AI가 고르는 기준(aimPick)이 카드의 판정과 어긋나면 판정이 가장 좋은 탄. 모두 안 통하면 추천하지 않음 */
  function best(S, list, V) {
    const val = k => ({ good: 2, half: 1 })[(V[k] || [])[1]] || 0, ks = list.filter(a => a.ok).map(a => a.k), top = Math.max(0, ...ks.map(val)); if (!top) return '';
    const p = RA.SIM.aimPick(S, 'A', sel.e.part); return ks.includes(p) && val(p) === top ? p : ks.find(k => val(k) === top);
  }
  function menu() {
    const S = S0, all = ammoOf(S), list = COACH ? COACH.only(all, a => verdict(S, a.k), sel.id) : all, m = L.clientWidth < 760, R = m ? 98 : 120, mm = armorOf(S, sel.e.part);
    P.innerHTML = `<svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="42" fill="none" stroke="#2c4a63" stroke-width="4"/><circle class="aimR" cx="46" cy="46" r="42" fill="none" stroke="${sel.pf ? '#fff' : '#f2b134'}" stroke-width="4" stroke-dasharray="264"/></svg><div class="aimC">${PART(sel.e.part)}<small>${mm ? '장갑 ' + mm + 'mm' : ''}</small></div>`;
    sel.fresh = list.some(a => a.ok && isNew(a.k)); sel.free = sel.free || sel.fresh; rate = sel.free ? 0 : CFG.rate; sel.time = CFG.pick + CFG.more * Math.max(0, list.length - 2);
    const V = Object.fromEntries(list.map(a => [a.k, verdict(S, a.k)])), rec = sel.free ? best(S, list, V) : '';
    sel.R = R; sel.hw = m ? 40 : 48; sel.keys = list.map((a, i) => numOf(list, i)); sel.list = list.map(a => a.k);
    list.forEach((a, i) => {
      const brk = a.k === 'ap' && breaks(S, sel.resp), hit = brk || a.k === 'ap' && melee(S), A = a.melee ? [a.name, a.desc || '근접 무기 파괴', MCOL] : hit ? ['강타', '돌진 타격', MCOL] : AMMO[a.k], pv = RA.SIM.aimPreview(S, 'A', sel.e.part, a.k), n = sel.keys[i], g = -Math.PI / 2 + i / list.length * Math.PI * 2, j = V[a.k], b = el('button', 'aimB' + (a.k === rec ? ' rec' : '')); b.type = 'button'; b.dataset.ammo = a.k; if (!hit && !a.melee && pv && pv.gun) b.dataset.tip = `aim|${pv.gun}|${a.k}`; b.disabled = !a.ok;
      b.style.cssText = `--c:${A[2]};left:${Math.cos(g) * R}px;top:${Math.sin(g) * R}px;animation-delay:${i * .015}s`;
      b.innerHTML = `<em>${n}</em>${a.left > 0 && !a.melee ? `<u>${a.left}발</u>` : ''}<strong>${AMMO_ICON(a.melee ? a.k === 'dash' ? 'dash' : a.fam + '.' + a.k : hit ? 'smash' : a.k)}${A[0]}</strong>${j ? `<span class="aimJ ${j[1]}">${j[0]}</span>` : ''}<span>${a.left <= 0 ? a.melee ? '무기 파괴' : '탄 없음' : a.cd > 0 ? (a.melee ? '준비 ' : '장전 ') + a.cd.toFixed(1) + '초' : a.k === 'acid' && !sel.free && pv && pv.val && pv.armor > 0 ? `장갑 -${Math.round(Math.min(pv.val, pv.armor))}mm` : A[1]}</span>`;
      const tap = () => { if (sel && performance.now() - sel.t0 >= CFG.tap * 1000) pick(a.k); }; b.addEventListener('pointerdown', x => { x.preventDefault(); x.stopPropagation(); tap(); }); b.addEventListener('click', tap); P.appendChild(b);
    });
  }
  function pick(ammo) {
    if (!sel) return; const a = ammoOf(S0).find(x => x.k === ammo);
    if (!a || !a.ok || !sel.list.includes(ammo)) { play('ui.error'); return; }
    const s = sel; if (ammo === 'ap' && breaks(S0, s.resp)) smashId = s.id; const ok = RA.SIM.aimShot(S0, 'A', { id: s.id, part: s.e.part, ammo, at: s.at });
    if (!ok) { play('ui.error'); release(); return; }
    play('ui.confirm'); fired++; learn(s.list, ammo); if (COACH) COACH.fired(s.pf, s.id); release(); close(s.id);
  }
  function release() { if (!sel) return; sel = null; L.classList.remove('slow'); P.innerHTML = ''; put(line, 'display', 'none'); put(hint, 'display', 'none'); }

  /* 결과 글자. 부위가 부서지면 '무장 파괴!'(counter-ring.js)가 더 큰 소식이라 양보 */
  function result(e, S, g) {
    const p = PART(e.fx === 'shock' ? 'head' : e.part), sec = (e.dur || 0).toFixed(1).replace(/\.0$/, ''), pre = g && g.cut ? '상대 동작 차단, ' : g && g.beat ? '회피 전에 명중, ' : g && g.guard ? '' : g && g.grade === 'perfect' ? '정확한 타이밍, ' : '';
    const T0 = { pierce: ['장갑 관통', `${p}에 철갑탄 직격`], bounce: ['튕김', g && g.pen >= g.arm ? `${p}에 비스듬히 맞아 미끄러짐` : g && g.arm > 300 ? `${p}에 너무 비스듬히 맞아 미끄러짐` : g && g.arm ? `관통 ${g.pen}mm, ${p} 장갑 ${armorOf(S, e.part)}mm${g.arm > armorOf(S, e.part) + 2 ? `(비스듬히 맞아 ${g.arm}mm)` : ''}` : `${p} 장갑에 막힘`, ' brk'], blast: ['폭발 직격', `${p} 안쪽까지 충격`], shock: ['조준 마비', `${sec}초 동안 ${p} 마비`, ' good'], melt: ['장갑 부식', `${p} 장갑 ${Math.round(e.val || 0)}mm 녹음`, ' good'], heat: ['과열', `${sec}초 동안 피해, 사격 느려짐`], stick: ['이동 방해', `${sec}초 동안 느리게 움직임`, ' good'] }[e.fx];
    if (!T0) return;
    if (e.who === 'A') { note.textContent = `피격 · 내 ${p} ${{ pierce: '관통', bounce: '방어', blast: '폭압', shock: '마비', melt: '부식', heat: '과열', stick: '점착' }[e.fx]}`; note.style.display = 'block'; clearTimeout(note.tm); note.tm = setTimeout(() => note.style.display = 'none', 1500); return; }
    if (g && g.guard) { T0[0] = '방어에 막힘'; T0[1] = `${p} 피해가 크게 줄었습니다. 막는 자세가 풀린 뒤 노리세요`; T0[2] = ' brk'; }
    const crit = g && g.crit && e.fx !== 'bounce'; if (crit) { T0[0] = '치명타 ' + T0[0]; T0[2] = ' brk'; critHit(); }
    setTimeout(() => {
      if (S !== S0 || !window.RING3) return; const brk = S.events.some(x => x.type === 'broken' && x.who === 'B' && Math.abs(x.t - e.t) < .35);
      if (!brk) RING3.say(T0[0], pre + T0[1], T0[2] || ''); else if (crit) RING3.say('치명타', `${p} 파괴`, ' brk');
    }, 160);
  }
  /* 치명 약점 명중: 한 발에 한 번, 보통 명중보다 한 단계 센 멈칫·흔들림·붉은 테 */
  function critHit() {
    play('hitstop.heavy'); play('weak.hit'); window.FEEL3 && FEEL3.kick && FEEL3.kick(...CFG.critKick); const b = window.__B3 && window.__B3(); if (b) b.stop = Math.max(b.stop || 0, CFG.critStop);
    const v = el('div', 'aimX'); L.appendChild(v); setTimeout(() => v.remove(), 450);
  }
  function read(S) {
    for (; ev < S.events.length; ev++) {
      const e = S.events[ev];
      if (e.type === 'aimOpen' && e.who === 'A') open(e);
      else if (e.type === 'bossRead' && e.who === 'B') bossRead(e, S);
      else if (e.type === 'aimShift' && e.who === 'A') shift(e);
      else if (e.type === 'aimDodge' && e.who === 'B') { if (e.ok) { smash = 0; if (window.RING3) RING3.say('상대가 회피', '고리가 원과 겹칠 때 누르면 피하지 못합니다', ' brk'); play('stagger'); } else dodgeOut = e.id; }
      else if (e.type === 'guardBreak' && e.who === 'B') setTimeout(() => S === S0 && window.RING3 && RING3.say('방어 해제', '근접 무기로 자세를 무너뜨림', ' good'), 60);
      else if (e.type === 'aimClose' && e.who === 'A' && (e.used === 'dash' || e.used === 'ap' && (melee(S) || smashId === e.id))) { smash = S.time; if (!(sel && sel.id === e.id)) close(e.id); }
      else if (e.type === 'shot' && e.rush && e.who === 'A' && smash) { smash = 0; if (e.res === 'pen' && !e.skill) setTimeout(() => S === S0 && window.RING3 && RING3.say('강타 적중', `${PART(e.part)}에 직격`), 160); }
      else if (e.type === 'aimClose' && !(sel && sel.id === e.id)) close(e.id);
      else if (e.type === 'shot' && e.aim && e.who === 'A') { const g = shots[e.aim] || (shots[e.aim] = { done: e.dodged ? 1 : 0, beat: dodgeOut === e.aim && e.grade === 'perfect', t: e.t, grade: e.grade, crit: e.crit, fx: '', dmg: 0, cover: 0, cut, big: e.kind === '대구경' }); cut = 0; if (e.guard) g.guard = 1; if (e.res === 'bounce') { g.pen = e.pen; g.arm = e.armor; } g.dmg += /pen|chem|bounce|block/.test(e.res) ? e.dmg || .1 : 0; if (e.res === 'cover') g.cover++; }
      else if (e.type === 'counter' && e.aim && e.who === 'A') cut = 1;
      else if (e.type === 'ammoFx') { const g = shots[e.aim + e.who] || (shots[e.aim + e.who] = { t: e.t }), a = shots[e.aim]; if (a && e.who === 'B') a.fx = e.fx; if (g.fx === e.fx || (g.fx === 'pierce' && e.fx === 'bounce')) continue; g.fx = e.fx; if (e.fx === 'bounce' && e.who === 'B' && a && !a.big) a.wait = e; else { if (a && e.who === 'B') a.wait = null; result(e, S, a); } }   // 소구경 점사는 여러 번 나와도 글자는 한 번, 한 발이라도 뚫으면 튕김은 알리지 않음(점사가 끝날 때까지 기다렸다가 알림)
    }
    if (smash && S.time - smash > RA.SIM.C.aim.smash.t + .2) { smash = 0; window.RING3 && RING3.say('거리 밖', `${RA.SIM.melee && RA.SIM.melee() ? '돌진은' : '강타는'} 가까이 있을 때 쓰세요`, ' brk'); }
    // 효과 없이 끝난 사격: 왜 아무 일도 없었는지 알려 줌
    for (const k in shots) { const g = shots[k]; if (g.wait && S.time - g.t > 1.05) { result(g.wait, S, g); g.wait = null; } if (g.grade && !g.fx && !g.done && S.time - g.t > 1.3) { g.done = 1; if (g.dmg < .1 && window.RING3) RING3.say(g.cover ? '건물에 막힘' : '빗나감', '고리가 원과 겹칠 때 누르면 빗나가지 않습니다', ' brk'); } }
  }

  /* 부위 위치 → 화면 좌표. 걸음마다 덜컥거리지 않게 조금 부드럽게 따라감 */
  function track(b, t, dt, W, Hh) {
    const v = H.partPoint(b.R.B, IDX.indexOf(t.e.part)).project(b.cam); t.ok = v.z < 1;
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * Hh, q = t.x == null ? 1 : 1 - Math.exp(-dt * 10); t.x = t.x == null ? x : t.x + (x - t.x) * q; t.y = t.y == null ? y : t.y + (y - t.y) * q;
  }

  /* 원의 가운데가 있어도 되는 자리: 화면 가장자리 여백 안쪽 + 아래 내구도 칸(#b3hudA·B)과 겹치지 않는 높이 */
  function safe(x, y, h, d, W, Hh, now, lw, lh) {   // lw = 원 아래 이름표 폭(원보다 넓으면 그 폭으로 내구도 칸을 피함)
    const half = Math.max(h / 2, (lw || 0) / 2 + 2);
    if (now - boxT > 120) { boxT = now; const o = L.getBoundingClientRect(), z = o.width / L.clientWidth || 1; box = ['b3hudA', 'b3hudB'].map(id => document.getElementById(id)).filter(e => e && e.offsetWidth).map(e => rect(e, o, z)).filter(q => q.t > Hh / 2); solid = pads(o, z, W, Hh); }   // 폰 가로 3탄은 내구도 칸이 위에 있어 아래로는 비킬 것이 없음
    const cl = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v));
    x = cl(x, h / 2 + CFG.side, W - h / 2 - CFG.side); let low = Hh - h / 2 - CFG.bottom;
    for (const q of box) if (x + half > q.l && x - half < q.r) low = Math.min(low, q.t - d / 2 - Math.max(CFG.label, (lh || 0) + 8) - 4 - ([...T.values()].some(t => t.resp) ? CFG.tip : 0));
    y = cl(y, h / 2 + CFG.top, low);
    // 폰: 엄지가 놓이는 단추(이동 패드, 대시·하체 특기, 사격 통제 원)와 겹치면 위나 화면 안쪽 가운데 가까운 쪽으로 비킴. 한 번 고른 쪽은 40px 넘게 손해일 때만 바꿈(원이 이리저리 튀지 않게)
    const up = d / 2 + Math.max(CFG.label, (lh || 0) + 8) + 4;
    for (const q of solid) { if (x + half <= q.l || x - half >= q.r || y + up <= q.t || y - h / 2 >= q.b) { continue; }
      const sx = q.l + q.r < W ? q.r + half + 6 : q.l - half - 6, sy = q.t - up, a = Math.abs(sx - x) + (way[q.k] === 'y' ? 40 : 0), c = sy < h / 2 + CFG.top ? 1e6 : Math.abs(sy - y) + (way[q.k] === 'x' ? 40 : 0);
      if (a < c) { way[q.k] = 'x'; x = sx; } else { way[q.k] = 'y'; y = sy; } }
    return [x, y];
  }
  const rect = (e, o, z) => { const q = e.getBoundingClientRect(); return { l: (q.left - o.left) / z, r: (q.right - o.left) / z, t: (q.top - o.top) / z, b: (q.bottom - o.top) / z }; };
  /* 폰에서 손가락이 쓰는 자리. 앵커 록 중에는 사격 통제 원이 뜰 자리까지 미리 비워 둠 */
  function pads(o, z, W, Hh) {
    const L2 = [['md', '#pilot.touch .md'], ['st', '#pilot.touch.man .st'], ['tb', '#pilot.touch.man .tb']].map(([k, q]) => { const e = document.querySelector(q); return e && e.offsetWidth ? { k, ...rect(e, o, z) } : null; }).filter(Boolean);
    const p = S0 && S0.A.anchor && window.ANC3 && ANC3.pad(W, Hh); if (p) { const tb = L2.find(q => q.k === 'tb'), r = p.r + 4, a = { k: 'tb', l: p.x - r, r: p.x + r, t: p.y - r - 52, b: p.y + r }; if (tb) Object.assign(tb, { l: Math.min(tb.l, a.l), r: Math.max(tb.r, a.r), t: a.t }); else L2.push(a); }
    return L2;
  }
  /* 원 두 개가 겹치면 벌린 뒤 다시 안전한 자리로. 가장자리에 막혀 못 벌어지면 옆으로 비킴 */
  function place(list, h, d, W, Hh, now) {
    for (const t of list) { if (!t.lw) { t.lw = t.b.children[2].offsetWidth; t.lh = t.b.children[2].offsetHeight; } [t.px, t.py] = safe(t.x, t.y, h, d, W, Hh, now, t.lw, t.lh); }
    if (list.length < 2) return; const [p, q] = list, min = h + 4;
    for (let i = 0; i < 4; i++) {
      let dx = q.px - p.px, dy = q.py - p.py, r = Math.hypot(dx, dy); if (r >= min) return; if (r < 1 || i > 1) { dx = dx < 0 ? -1 : 1; dy = 0; r = i > 1 ? Math.abs(q.px - p.px) : 0; }
      const n = Math.hypot(dx, dy), m = (min - r) / 2 / n; [p.px, p.py] = safe(p.px - dx * m, p.py - dy * m, h, d, W, Hh, now, p.lw, p.lh); [q.px, q.py] = safe(q.px + dx * m, q.py + dy * m, h, d, W, Hh, now, q.lw, q.lh);
    }
  }

  window.AIM3 = {
    get slow() { return !!sel; },
    relearn() { known = {}; try { localStorage.removeItem(LK); } catch (x) {} },   // 처음 안내 다시 켜기(coach.js reset)
    bind(h) { H = h; },   // assembly-3d.html의 도구: { partPoint }
    partAt(R, q) { return H ? H.partPoint(R, q) : null; },   // 부위 자리(0 바디, 1 하체, 2 무기, 3 관제 모듈). rush-fx.js도 씀
    /* 배속 v를 슬로우만큼 눌러 돌려줌. ×2로 보던 중이라도 원이 뜨면 0.5배속, 고르는 동안 0.08배속(처음 두 번과 처음 보는 탄이 있을 때는 멈춤) */
    time(v) { const u = v + (Math.min(v, CFG.see) - v) * hk * hk * (3 - 2 * hk); const r = u + (rate - u) * k, c = COACH && COACH.rate(); return c == null ? r : Math.min(r, c); },
    tick(b) {
      if (!window.AIM || !b || !b.S || !b.S.aim || !H || !setup()) return; const S = b.S, now = performance.now(), dt = Math.min(.2, (now - (tk || now)) / 1000); tk = now;
      if (S !== S0) { clear(); S0 = S; ev = 0; cut = 0; smash = 0; smashId = 0; shots = {}; note.style.display = 'none'; }
      const off = b.cine || b.pit || b.result || S.over || S.A.dead || S.B.dead; if (off && (sel || T.size)) clear();
      if (!COACH && window.COACH3) COACH = window.COACH3; if (COACH) COACH.tick(b, !!off);
      k += (sel ? 1 : -1) * dt / CFG.ease; k = Math.max(0, Math.min(1, k));
      const hov = !off && !sel && [...T.values()].some(t => t.ok) && ammoOf(S).some(a => a.ok); hk = Math.max(0, Math.min(1, hk + (hov ? 1 : -1) * dt / CFG.seeEase));
      read(S); if (off) { clear(); return; }
      const ready = T.size && ammoOf(S).some(a => a.ok), gun = S.A.guns.some(g => S.A.hp[g.part] > 0); if (!gun && (sel || T.size)) clear();   // 쏠 무기가 부서지면 원도 치움
      for (const w of ['A', 'B']) if (k > 0 && b.R[w].flash > 0) b.R[w].flash = Math.max(0, b.R[w].flash - dt * k);   // 느린 동안 피격 번쩍임이 몇 배로 늘어져 로봇이 하얗게 보이지 않게
      const W = L.clientWidth, Hh = L.clientHeight, d = W < 760 ? CFG.sizeM : CFG.size;
      for (const [id, t] of T) if (!(sel && sel.id === id) && (S.time > t.e.until || !alive(S, t.e.part))) close(id);
      const list = [...T.values()]; for (const t of list) track(b, t, dt, W, Hh);
      const h = d * CFG.hit; place(list, h, d, W, Hh, now);
      for (const t of list) {
        const x = t.px, y = t.py, nowT = b.now ?? S.time, rem = t.e.act - nowT, back = t.sh ? t.sh.by * Math.max(0, Math.min(1, 1 - (nowT - t.sh.t) / CFG.shiftOut)) : 0, g = Math.max(0, Math.min(1, (rem - back) / Math.max(.1, t.e.lead))), cr = t.e.crit && t.resp !== 'guard';   // 방어 태세에는 치명타가 없음
        put(t.b, 'display', t.ok && !sel ? 'grid' : 'none'); put(t.b, '--d', d + 'px'); put(t.b, 'width', h + 'px'); put(t.b, 'height', h + 'px'); if (sel) continue;   // 고르는 동안 원은 안 보이므로 자리도 안 옮김
        t.b.style.transform = `translate(${x - h / 2}px,${y - h / 2}px)`;
        t.b.children[1].style.transform = `scale(${1 + (CFG.ring - 1) * g})`; put(t.b, 'class', 'aimT' + (cr ? ' crit' : '') + (t.resp ? ' rd rd-' + t.resp : '') + (Math.abs(rem) <= t.e.win ? ' hit' : rem < 0 ? ' late' : '') + (ready ? '' : ' off')); if (now - (t.lbT || 0) > 350) { t.lbT = now; const lb = ready ? (cr ? '치명 약점 ' : '') + PART(t.e.part) + (t.resp === 'guard' ? '' : dots(S, t.e.part)) + `<small>${PART_INFO[/^weapon/.test(t.e.part) ? 'weapon' : t.e.part].tag}</small>` : '장전 중'; if (t.lb !== lb) { t.b.children[2].innerHTML = t.lb = lb; t.lw = 0; } }
      }
      if (sel) {
        const left = sel.free ? 1 : 1 - (now - sel.t0) / 1000 / sel.time, t = T.get(sel.id);
        if (left <= 0 || !t || !alive(S, sel.e.part) || S.time > sel.e.until + CFG.late) { play('ui.back'); release(); if (left <= 0) { if (LEARN) fired = Math.min(fired, CFG.free - 1); window.RING3 && RING3.say('시간 초과', LEARN ? '다음에는 고를 때까지 멈춰서 기다립니다' : '다음 원에서 다시 고르세요', ' brk'); } return; }   // 시간 안에 못 골랐으면 아직 읽을 시간이 필요한 사람 → 다음 한 번은 멈춤
        const mx = sel.R + sel.hw + 6, my = sel.R + 48, cx = Math.max(mx, Math.min(W - mx, t.x)), cy = Math.max(my + (W < 760 ? 50 : 60), Math.min(Hh - my - (W < 760 ? 100 : 30), t.y)), dx = t.x - cx, dy = t.y - cy, r = Math.hypot(dx, dy);
        sel.cx = cx; sel.cy = cy; P.style.transform = `translate(${cx}px,${cy}px)`; L.classList.add('slow'); P.querySelector('.aimR').style.strokeDashoffset = 264 * (1 - left);
        shade(W, Hh, sel.R); V.style.transform = `translate(${cx - W}px,${cy - Hh}px)`;
        put(line, 'display', r > 50 ? 'block' : 'none'); line.style.transform = `translate(${cx}px,${cy}px) rotate(${Math.atan2(dy, dx)}rad) scaleX(${r / 100})`;
        if (window.S3 && window.LAND && LAND()) put(hint, 'left', Math.abs(cx - W / 2) > 260 ? '50%' : cx < W / 2 ? '76%' : '24%');   // 폰 가로: 가운데에서 고르면 안내 글이 아래쪽 탄 단추를 덮어 옆으로 비킴
        put(hint, 'display', 'block'); put(hint, 'text', W < 760 || (window.LAND && LAND()) ? (sel.free ? '전투를 멈췄습니다. 천천히 고르세요' : '탄을 골라 쏘세요. 다른 곳을 누르면 취소됩니다') : (sel.fresh ? '처음 보는 탄이 있어 전투를 멈췄습니다. ' : sel.free ? '전투를 멈췄습니다. ' : '') + `${sel.keys.length > 1 && sel.keys.every((n, i) => n === i + 1) ? '1~' + sel.keys.length : sel.keys.join(' 또는 ')} 키로 탄을 고릅니다. Space를 누르면 취소됩니다`);
      }
    },
    /* 안내(coach.js)가 읽는 것: 뜬 원의 화면 자리와 판정 시각, 고르는 중인 탄 칸의 자리 */
    view() { const b = RA.B3, ready = S0 && ammoOf(S0).some(a => a.ok); return { now: b.now ?? b.S.time, slow: !!sel, targets: [...T.values()].filter(t => t.px != null).map(t => ({ id: t.e.id, ok: t.ok, ready, resp: t.resp, act: t.e.act, win: t.e.win, x: t.px, y: t.py })), sel: sel && sel.cx != null ? { id: sel.id, x: sel.cx, y: sel.cy, R: sel.R } : null }; },
    state() { return { on: !!window.AIM, slow: !!sel, k: +k.toFixed(2), see: +hk.toFixed(2), free: !!(sel && sel.free), fresh: !!(sel && sel.fresh), targets: [...T.values()].map(t => ({ id: t.e.id, part: t.e.part, crit: !!t.e.crit, resp: t.resp || '', act: t.e.act, lead: t.e.lead, x: Math.round(t.x), y: Math.round(t.y) })) }; }
  };
  /* 슬로우 중에는 숫자 키와 Space를 먼저 가로챔(그 밖의 Space는 배속 전환) */
  addEventListener('keydown', e => {
    if (!sel) return; const n = /^(Digit|Numpad)([1-6])$/.exec(e.code);
    if (n) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) pick(sel.list[sel.keys.indexOf(+n[2])]); }
    else if (e.code === 'Space' || e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); play('ui.back'); release(); }
  }, true);
  /* 다른 곳을 누르면 취소. 단, 원을 빠르게 두 번 누르거나 탄 칸 사이를 누른 것은 취소로 보지 않음(윤호 2026-12-23 "발동이 잘 안 되네") */
  addEventListener('pointerdown', e => {
    if (!sel || e.target.closest('#aim3 button') || performance.now() - sel.t0 < CFG.again * 1000) return;
    const o = L.getBoundingClientRect(), z = o.width / L.clientWidth || 1;   // 큰 화면에서는 화면 전체가 확대되어(1.25배 등) 마우스 자리와 단위가 다름
    if (sel.cx != null && Math.hypot((e.clientX - o.left) / z - sel.cx, (e.clientY - o.top) / z - sel.cy) < sel.R + sel.hw) return;
    play('ui.back'); release();
  }, true);
})();
