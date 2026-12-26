/* 시험장 기능을 체험판 3탄에 켜는 한 곳 (2026-12-25 윤호 "우선 시험장에 있는거 전부 넣어줘. 종합적으로 한 번 해볼게").
   - 3탄(?slice=3)에서는 모두 켜짐. LIST에 있는 것은 게임 안 '새 기능' 단추로 끌 수 있음(저장됨). 나머지는 굳혀서 주소 &off=knock,smoke 로만(그때만, 측정용). 전부 끄기 &new4=0
   - 1·2탄은 그대로 꺼짐. 시험장(&lab=1)은 lab.js가 따로 켜고 끔
   - 전투 숫자는 battle-sim.js에 있는 값을 켜기만 함. 여기서 정하는 숫자는 시험장 값(넉백 6·관통 .3, 다리 몫 .18, 점프 7m, 동시 사격 감속 0, 스텔스 .55)과 미사일 탄막 BARRAGE뿐
   - 로비(lobby-robot.js)와 작전 지도(world-holo.js)도 부품 목록을 여기 parts()로 맞춤
   보통 <script>로도, import './lab-in-trial.js'로도 읽을 수 있게 export 없이 window.NEW3에 둠 */
(function () {
  if (window.NEW3) return;
  const Q = location.search, S3 = /[?&]slice=3/.test(Q), LAB = /[?&]lab\b/.test(Q), ALL = S3 && !LAB && !/[?&]new4=0/.test(Q), KEY = 'robotArena.new3.off.v1';
  /* 굳힌 기능: 윤호가 확정했거나 직접 넣으라고 한 것. 늘 켜져 있고 창에서 끌 수 없음(예전에 꺼 둔 저장도 안 봄). 주소 &off=열쇠는 견주어 재는 용도로 남김.
     근거는 docs/TRIAL-3.md "굳힌 기능과 남긴 기능"
     tod 전투 시간대 고르기, drive 직접 조종, melee 근접 무기 다섯 가지, crush 장갑을 부수는 철퇴, smash 근접 무기의 약점 공격, feel 무기마다 다른 타격감
     knock 방패로 막으면 밀려남, gacha 회수 상자, more 부품 96종 더, armor 바디 장갑 두께 고르기, stealth 스텔스 몸, barrage 미사일 탄막
     boom 큰 폭발과 무너지는 건물, jump4 네 다리 로봇의 점프, seek 네 다리 로봇이 높은 곳 찾기, high 네 다리 로봇의 고층 등반, legblast 폭발에 덜 부서지는 하체, size 커진 하체, 작아진 관제 모듈
     bust 숨은 상대는 건물째 부수기, ammo 지원 사격 탄 고르기, rain 탄막으로 쏟아지는 지원 사격, fire6 여러 무기를 달아도 안 느려짐, tactic 상식적으로 움직이는 로봇, stance 전투 자세
     cover 방패로 몸 가리기, pen 방패를 뚫는 탄, supauto 지원 사격 저절로 쏘기, plasma 플라즈마 절단기, live 부서진 로봇의 연기와 불꽃, ink 로비처럼 칠한 전투 기체
     rush 붙으면 몰아치는 근접, apblast 철갑탄은 관통, 고폭탄은 폭압, fast 빠른 이족·4족, film 불타는 타격, tank 전차 같은 피격 폭발, glue 발이 붙는 점착액
     tease 정식판 예고(tease.js: 높은 등급 부품, 지도의 잠긴 부산, 엔딩 끝 이무기) */
  const LIST = [   // 창에서 켜고 끄는 것: 아직 해 보고 정할 것과 무거울 때 끌 것. [열쇠, 이름, 설명]. 확정되면 여기서 지우고 위 글로 옮김
    ['busan', '부산 작전', '서울을 되찾으면 부산 10개 스테이지가 열립니다. 마지막에 보스 이무기가 나옵니다'],
    ['titan', '사냥하는 어둑시니', '어둑시니가 건물을 부수며 쫓아오고, 예고가 있는 큰 공격을 합니다'],
    ['hunt', '오래 숨어 있으면 들키기', '서로 못 찾는 시간이 길어지면 점점 잘 찾아냅니다'],
    ['smoke', '스텔스 연막', '숨어 있던 알바트로스가 들키면 연막을 터뜨립니다'],
    ['booster', '등 부스터', '바디 칸에서 답니다. 대시가 빠르고 잦아지는 대신 무거워집니다'],
    ['anchor', '지지대 펴는 장면', '캐터필러가 지지대를 펼 때 카메라가 다가갑니다'],
    ['alarm', '미사일·지원 사격 경보', '나를 노린 미사일이나 지원 사격이 날아올 때 낮은 경보음이 울립니다'],
    ['night', '밤 전투의 불빛', '밤에는 불과 포구 섬광이 안개와 젖은 바닥을 물들입니다. 화질이 높음일 때만 보입니다'],
  ];
  // 점착액 세게(윤호 12-25 "거의 못 움직이는 수준이 돼야"): 이동 35% → 12%, 한 번 8초 → 5초(다시 맞으면 이어짐, 최대 10초). 대시·회피·4족 점프는 원래 막힘
  const glue = C => { Object.assign(C.aim.phys.chem.slow, { spd: .12, dur: 5 }); C.aim.ammo.slow.desc = '발이 바닥에 붙어 5초 동안 거의 못 움직임(속도 12%), 대시·회피·점프 못 함. 돌고 쏘기는 됨. 화학 무기 전용'; };
  const BARRAGE = { 일제사격_발: 8, 탄창: 8, 일제사격_간격: .25, 재장전초: 12, 피해: 25, 엄폐물피해_배율: 3 };   // 12-25: 10발·12피해·10초 → 8발·25피해·12초(윤호 시험 설정을 보고 쏟아붓는 탄막으로)
  let saved = []; try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(a)) saved = a.filter(k => LIST.some(x => x[0] === k)); } catch (e) {}
  const url = (/[?&]off=([\w,]*)/.exec(Q) || [, ''])[1].split(',').filter(Boolean), off = new Set([...saved, ...url]);
  if (!/[?&]busan=1/.test(Q)) off.add('busan');   // 부산은 기본으로 잠김(2026-12-26 윤호 "총 3스테이지까지 열어두고"). 열기 &busan=1
  const on = id => ALL && !off.has(id), DIAL = on('armor') && !/[?&]dial=0/.test(Q);   // DIAL = 장갑 두께를 창의 막대로(armor-dial.js). &dial=0이면 예전 단추 셋
  const LOW = on('more') && !/[?&]start=std/.test(Q);   // 0.5성 기본 부품으로 시작(team-default.js·part-store.js·gacha.js가 읽음). 예전 추천 팀은 &start=std

  // 전투 계산에 켜기(battle-sim.js 다음에 읽힘. 로비처럼 계산이 없는 화면에서는 건너뜀)
  const SIM = window.BattleSim;
  if (SIM && ALL) { const C = SIM.C;
    if (on('jump4')) { C.jump4.on = 1; C.jump4.h = C.jump4.over = 7; } if (on('smash')) C.aim.smash.trait = 1; if (on('ammo')) C.support.ammo = 1; if (!on('rain')) C.support.barrage.on = 0;
    if (on('knock')) C.shield.knock = 6; if (on('pen')) C.shield.pen = .3; if (on('supauto')) C.support.autoA = 1; if (on('seek')) C.roof.seek = 1; if (on('high')) C.roof.high = 1; if (on('legblast')) C.blast.k = .18; if (on('fire6')) C.multiFire = 0; if (on('size')) C.size.on = 1; if (!on('bust') && C.bust) C.bust.on = 0; if (!on('hunt') && C.sensor.hunt) C.sensor.hunt.on = 0;
    if (on('glue')) glue(C); if (on('fast') && SIM.fastOn) SIM.fastOn(); if (on('apblast')) C.ammoHE.on = 1; if (on('rush')) C.rush.on = 1; if (on('titan') && C.titan) C.titan.on = 1;
    if (on('tactic') && C.tactic) C.tactic.on = 1; if (on('tod')) C.tod.on = 1;
    if (on('stealth')) { C.bodyType.core.stealth = .55; if (on('smoke')) C.stealth.smoke.on = 1; } }
  window.NEW4 = LAB ? S3 && !/[?&]new4=0/.test(Q) : on('ammo');   // support-fire.js·coach.js가 읽음(지원 사격 탄 고르기)

  /** std.json을 받은 뒤 부품 목록 맞추기. d = std.json 전체, d.parts를 고쳐 돌려줌 */
  function parts(d) {
    for (const p of d.melee8 || []) {
      if (!LAB && !on(p.id === 'std-plasma' ? 'plasma' : 'melee')) continue;
      const m = { 랜스: 'lance', 할버드: 'halberd', 바디시: 'bardiche' }[p.name];
      if (m && !p.file) Object.assign(p, { file: `melee-${m}.glb`, toon: `melee-${m}-toon.glb`, sockets: { mount_point: { p: [0, -.12, 0], n: [0, 1, 0], w: .35 }, muzzle: { p: [0, 0, 3], n: [0, 0, 1] } } });
      if (!LAB && p.id === 'std-mace-crush') continue;   // 3탄은 철퇴 하나가 장갑 파괴를 맡음(아래). 시험장은 둘을 나란히 비교
      if (!d.parts.some(q => q.name === p.name)) d.parts.push(p);
    }
    const by = n => d.parts.find(p => p.name === n), mace = by('공성 철퇴'), cr = (d.melee8 || []).find(p => p.id === 'std-mace-crush'), ms = by('4연장 미사일');
    if (on('crush') && mace && cr) { mace.stats = { ...cr.stats }; mace.desc = '느리지만 맞은 자리의 장갑을 찌그러뜨려 깎음'; }
    if (on('barrage') && ms) { Object.assign(ms.stats, BARRAGE); ms.desc = `한꺼번에 ${BARRAGE.일제사격_발}발을 쏟아부음. 건물을 잘 부숨`; }
    return d;
  }
  /** 정식판 0.5~3성 부품(models/full/full.json)을 목록 뒤에 더함(윤호 12-25 "보상으로 주는 부품도 다양화"). 체험판 부품과 모델·등급이 같은 12종은 뺌. 능력치는 임시값 */
  function more(d, F) {
    const KIND = { humanoid: '인간형', turret: '포탑형', core: '코어형' }, GUN = { 소구경: '기관포', 대구경: '대구경 포', 미사일: '미사일' }, STDS = [...d.parts], ms = STDS.find(p => p.name === '4연장 미사일');
    for (const p of F.parts) {
      if (STDS.some(q => q.file === p.file && q.star === p.star) || STDS.some(q => q.name === p.name)) continue;
      if (p.family === '미사일' && on('barrage') && ms) for (const k in BARRAGE) if (k !== '피해') p.stats[k] = ms.stats[k];   // 탄막은 모든 미사일이 같이 씀
      d.parts.push(p); if (!window.PARTN) continue;
      const same = STDS.some(q => PARTN.of(q.name) === p.name);   // 같은 이름의 체험판 부품이 있으면 등급을 붙임
      PARTN.NAMES[p.name] = [SHIELD[p.name] || (same ? `${p.name} ${p.star}성` : p.name.replace(/ 바디$| \(\d.*\)$/, '')), p.part === 'legs' ? p.type : p.part === 'body' ? KIND[p.bodyType] : p.part === 'head' ? p.form : p.family === '근접' ? p.form : p.family === '화학' ? p.type + ' 분사기' : GUN[p.family] || '방패'];
    }
    return d;
  }
  const SHIELD = { '방패 (0.5성)': '버클러', '방패 (1성)': '카이트', '방패 (1.5성)': '타지', '방패 (2.5성)': '호플론', '방패 (3성)': '철옹성' };
  /** 부품 목록 받기: std.json + (3탄) 정식판 부품. 조립·로비·작전 지도·보급·보관함이 모두 이것 하나를 부름.
      정식판 목록을 못 받으면 오류를 냄: 빠진 채로 열면 새 부품을 단 편성이 지워지기 때문 */
  async function load() {
    const get = async u => { for (let i = 0; ; i++) try { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return await r.json(); } catch (e) { if (i > 1) throw e; await new Promise(r => setTimeout(r, 400)); } };
    const [d, F] = await Promise.all([get('models/std/std.json'), on('more') ? get('models/full/full.json') : null]); parts(d); return F ? more(d, F) : d;
  }
  /** 조립 화면에 늘어놓을 부품: 새 부품은 얻었거나 달고 있는 것만(전부 받으면 50MB). 0.5성부터 시작(LOW)이면 모든 부품이 그렇음 */
  function mine(L, team) { const T = new Set(window.GACHA3 ? GACHA3.box().units.map(u => u.name) : []); for (const n of (team || []).flatMap(r => r ? [r.legs, r.body, r.head, ...(r.weps || []).map(w => w.name)] : [])) T.add(n); return L.filter(p => !p.full && !LOW || T.has(p.name)); }
  /** 화면 연출 켜기(연출 파일이 다 읽힌 뒤 garage.js가 한 번 부름) */
  function apply() { if (!ALL) return; if (window.ANC3) ANC3.CFG.show = on('anchor') ? 1 : 0; if (window.MELEE3) MELEE3.feel = on('feel'); if (window.ALARM3) ALARM3.CFG.on = on('alarm') && !/[?&]alarm=0/.test(Q); }

  // ── 양손 무기 규칙(시험장 rig()와 같음): 두 팔로 잡으므로 0번(오른팔)에 두고 1번(왼팔)을 비움. 방패·다른 근접 무기와 같이 못 닮 ──
  const two = p => !!(p && p.part === 'weapon' && p.stats.손 === '양손');
  /** 편성 r을 규칙에 맞춤. max = 무기 칸 수, keep = 방금 단 무기(그것을 살림). 돌려주는 값 = 떼어 낸 무기들 */
  function hands(r, BY, max, keep) {
    const W = r && r.weps; if (!Array.isArray(W) || !W.some(w => two(BY[w.name]))) return [];
    W.forEach((w, i) => { w.slot = w.slot ?? i; });
    const T = keep && two(BY[keep.name]) ? keep : W.find(w => two(BY[w.name])), out = [];
    if (keep && T !== keep && /근접|방패/.test(BY[keep.name].family)) { for (const w of [...W]) if (two(BY[w.name])) { W.splice(W.indexOf(w), 1); out.push(w); } return out; }
    for (const w of [...W]) if (w !== T && /근접|방패/.test(BY[w.name].family)) { W.splice(W.indexOf(w), 1); out.push(w); }
    for (const w of [...W]) if (w !== T && (w.slot < 2 || w.slot === T.slot)) { const f = [2, 3, 4, 5].find(k => k < max && !W.some(q => q !== w && q !== T && q.slot === k)); if (f == null) { W.splice(W.indexOf(w), 1); out.push(w); } else { w.slot = f; delete w.at; } }
    T.slot = 0; delete T.at; return out;
  }
  /** 꺼 둔 무기가 저장된 편성에 남아 있으면 비슷한 것으로 바꿈(편성이 통째로 처음 값으로 돌아가지 않게) */
  function mend(r, BY) { if (r && Array.isArray(r.weps)) for (const w of r.weps) if (w && !BY[w.name] && /^(도검|도끼|랜스|할버드|바디시|플라즈마 절단기)$/.test(w.name)) { w.name = '유압 브레이커'; w.ammo = '철갑탄'; } }
  /** 로비처럼 전투 계산이 없는 화면에서 더할 무게(battle-sim.js C.armorStep·C.booster와 같은 식) */
  const RANGE = { 92: [60, 160], 144: [100, 200], 29: [20, 60] };   // 전투 계산이 없는 화면용. battle-sim.js C.armorStep.mm과 같은 값
  /** 바디 장갑 두께: [가장 얇게, 기본, 가장 두껍게] mm */
  const plateRange = st => { const mm = st.정면_유효_mm, K = SIM && SIM.C.armorStep, T = (K && K.mm || RANGE)[mm]; return T ? [T[0], mm, T[1]] : [Math.round(mm * .4), mm, Math.round(mm * 1.6)]; };
  /** 편성 r의 바디 정면 두께(mm). r.plate = 막대 자리(-1~1, armor-dial.js), r.armor = 예전 세 단계(저장된 옛 팀과 상대 편성) */
  function mmOf(r, st) { const [lo, base, hi] = plateRange(st); if (!on('armor')) return base; const t = typeof r.plate === 'number' ? Math.max(-1, Math.min(1, r.plate)) : r.armor === 'thin' ? -1 : r.armor === 'thick' ? 1 : 0; return t ? Math.round(base + t * (t < 0 ? base - lo : hi - base)) : base; }
  function extraWt(r, st) { return .22 * (st.앞면적 || 1) * (mmOf(r, st) - st.정면_유효_mm) + (on('booster') && r.booster ? 10 : 0); }   // battle-sim.js C.armorStep(PR 409)과 같은 식

  // ── 상대도 새 부품을 들고나옴. 끈 기능은 원래 편성으로 ──
  function foes(E, TXT, BRIEF) {
    if (!ALL || !E.판1) return; const [a1, a2, a3] = E.판1.team, [b1, b2, b3] = E.판2.team, W = (name, slot) => ({ name, ammo: '철갑탄', slot }), S1 = TXT && TXT.scout2 && TXT.scout2.판1[1], S2 = TXT && TXT.scout2 && TXT.scout2.판2[1];
    const say = (L, i, t) => { if (L) L[i] = t; };
    if (on('melee')) { a1.weps = [W('도검', 0), W('다총열 기관포', 1)]; say(S1, 0, '도검을 들고 빠르게 파고듭니다. 붙기 전에 하체를 노리세요.'); }
    if (on('booster')) a1.booster = 1;
    if (on('armor')) { a2.armor = 'thin'; b3.armor = 'thick'; }
    if (on('stealth')) { a3.body = '알바트로스 바디'; a3.weps = [W('컬버린 대구경 포', 0)]; say(S1, 2, '숨어서 다가오는 스텔스 로봇입니다. 포를 쏘고 나면 잠깐 모습이 드러납니다.'); if (BRIEF && BRIEF.판1) BRIEF.판1[2] = "'순찰 포수'는 모습을 숨기는 스텔스 로봇입니다. 포를 쏘고 나면 잠깐 드러나니 그때를 노리세요."; }
    if (on('melee')) { b3.weps = [W('할버드', 0), W('4연장 미사일', 2)]; b3.worn = .4;   /* 할버드 피해 38→56이 된 만큼 바디를 더 낡게(.6→.4): 기본 팀 1대1 승률 평균 84→65%를 79%로 */ say(S2, 2, '두 손으로 할버드를 휘두르고 미사일도 쏩니다. 멀리서는 건물 뒤에 숨고, 붙으면 옆으로 도세요.'); }
  }

  // ── 켜고 끄는 창 ──
  const CSS = `#new3{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(4,8,14,.72);color:#e3ecf4;font:14px/1.5 'IBM Plex Sans KR',sans-serif;word-break:keep-all}
#new3 .bx{display:flex;flex-direction:column;box-sizing:border-box;width:min(760px,94vw);max-height:92%;padding:16px 18px;border:1px solid #2c4a63;border-radius:8px;background:#0c1521}#new3 h2{margin:0;font-size:18px}#new3 p{margin:4px 0 10px;color:#9db0c0;font-size:13px}
#new3 .ls{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));grid-auto-rows:max-content;gap:8px}
#new3 .ls button{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border:1px solid #2c4a63;border-radius:6px;background:rgba(14,24,36,.92);color:inherit;font:inherit;text-align:left;cursor:pointer}#new3 .ls span{flex:1}#new3 .ls b{display:block;font-weight:600}#new3 .ls small{color:#8aa0b4;font-size:12px}
#new3 .ls i{flex:none;min-width:44px;padding:4px 0;border-radius:4px;text-align:center;font-style:normal;font-size:12px;background:#22303f;color:#8aa0b4}#new3 .ls [aria-pressed=true]{border-color:#3d8f86}#new3 .ls [aria-pressed=true] i{background:#5fe0d0;color:#06222c;font-weight:700}
#new3 .ft{display:flex;gap:8px;margin-top:12px}#new3 .ft button{min-height:46px;padding:0 16px;border:1px solid #2c4a63;border-radius:6px;background:none;color:inherit;font:inherit;cursor:pointer}#new3 .ft .go{flex:1;border:0;background:#f2b134;color:#14100a;font-weight:700}#new3 button:focus-visible{outline:2px solid #fff;outline-offset:2px}
#garage .g-equip .n3{display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%}#garage .g-equip .n3 b{min-width:34px;font-weight:600;font-size:13px}#garage .g-equip .n3 button{flex:1 1 0;min-height:44px;padding:3px 6px;border:1px solid #2c4a63;border-radius:6px;background:rgba(14,24,36,.92);font-size:13px;line-height:1.3;white-space:nowrap}#garage .g-equip .n3 button small{display:block;color:#8aa0b4;font-size:11px}#garage .g-equip .n3 button.on{border-color:#5fe0d0;color:#5fe0d0}`;
  const css = () => { if (document.getElementById('new3css')) return; const s = document.createElement('style'); s.id = 'new3css'; s.textContent = CSS; document.head.appendChild(s); };
  function panel() {
    css(); const cur = new Set(off), open = LIST.filter(([k]) => k !== 'busan' || on('busan')), d = document.createElement('div'), back = document.activeElement; d.id = 'new3'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', '새 기능 켜고 끄기');
    d.innerHTML = `<div class="bx"><h2>새 기능 켜고 끄기</h2><p>원하지 않는 기능만 눌러서 끄세요. 조립한 로봇은 그대로 남습니다.</p><div class="ls">${open.map(([k, n, t]) => `<button type="button" data-k="${k}"><span><b>${n}</b><small>${t}</small></span><i></i></button>`).join('')}</div><div class="ft"><button type="button" data-a="all">모두 켜기</button><button type="button" data-a="no">닫기</button><button type="button" class="go" data-a="ok">적용하고 다시 열기</button></div></div>`;
    const draw = () => d.querySelectorAll('[data-k]').forEach(b => { const v = !cur.has(b.dataset.k); b.setAttribute('aria-pressed', v); b.lastChild.textContent = v ? '켬' : '끔'; }), close = () => { d.remove(); if (back && back.focus) back.focus(); };
    d.onclick = e => { const b = e.target.closest('button'); if (!b) { if (e.target === d) close(); return; } const k = b.dataset.k, a = b.dataset.a; if (k) { cur.has(k) ? cur.delete(k) : cur.add(k); draw(); } else if (a === 'all') { cur.clear(); draw(); } else if (a === 'no') close(); else { try { localStorage.setItem(KEY, JSON.stringify([...cur].filter(k => k !== 'busan' || on('busan') || saved.includes(k)))); } catch (x) {} const u = new URL(location.href); u.searchParams.delete('off'); if (u.href === location.href) location.reload(); else location.replace(u.href); } };
    d.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); }); draw(); document.body.appendChild(d); d.querySelector('[data-k]').focus();
  }
  /** 조립 화면 바디 칸: 등 부스터(막대를 껐을 때는 장갑 두께 셋도). el = 넣을 자리, r = 편성, body = 바디 부품, done = 바꾼 뒤 부를 것 */
  function bodyRow(el, r, body, done) {
    if ((!on('armor') || DIAL) && !on('booster')) return; css(); const d = document.createElement('div'); d.className = 'n3';
    const btn = (t, small, sel, fn) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `${t}<small>${small}</small>`; b.className = sel ? 'on' : ''; b.setAttribute('aria-pressed', !!sel); b.onclick = () => { fn(); done(); }; d.appendChild(b); return b; };
    if (on('armor') && !DIAL) { d.insertAdjacentHTML('beforeend', '<b data-tip="part|장갑 두께">장갑</b>'); for (const [k, n] of [['thin', '얇게'], ['base', '기본'], ['thick', '두껍게']]) { const a = SIM.armorStep(body.stats, k); const q = btn(n, `${a.mm}mm · 무게 ${Math.round(a.wt)}`, (r.armor || 'base') === k, () => { delete r.plate; if (k === 'base') delete r.armor; else r.armor = k; }); q.dataset.armor = k; q.dataset.tip = 'part|장갑 두께'; } }
    if (on('booster')) Object.assign(btn('등 부스터', r.booster ? '달았음' : `무게 ${SIM.C.booster.wt}`, r.booster, () => { if (r.booster) delete r.booster; else r.booster = 1; }).dataset, { booster: 1, tip: 'part|등 부스터' });
    el.appendChild(d);
  }
  window.NEW3 = { all: ALL, on, low: LOW, LIST, parts, more, load, mine, apply, two, hands, mend, extraWt, plateRange, mmOf, dial: DIAL, foes, panel, bodyRow };
})();
