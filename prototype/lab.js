/* 전투 시험장 (2026-12-24 윤호 "연습사격 같은 개발당시 바로 확인가능한 엔진"). 주소 prototype/lab.html
   게임과 같은 계산(battle-sim.js)·같은 3D 화면(RA.open3D)을 그대로 쓰고, 고르는 판과 조절 도구만 얹음. 쓰는 법·단추 더하는 법은 docs/LAB.md
   저장된 팀은 읽지도 쓰지도 않음(열 때마다 같은 기본값) */
import { buildTag } from './build-tag.js';

const LB = '이족 하체', LT = '캐터필러 하체', LQ = '4족 하체', SB = '로리카 바디', TB = '모아이 바디', HA = '중장갑 헤드', HL = '정찰 헤드',
  SC = '컬버린 대구경 포', SM = '다총열 기관포', SR = '4연장 미사일', SH = '팔 방패', MACE = '공성 철퇴', HB = '유압 브레이커';
const PRESETS = [   // [이름, 하체, 바디, 관제 모듈, ...무기]
  ['이족 철퇴+총', LB, SB, HA, MACE, SM],
  ['이족 총+방패', LB, SB, HA, SM, SH],
  ['4족 저격', LQ, SB, HL, SC],
  ['캐터필러 화력', LT, SB, HA, SC, SC, SM, SM],
  ['브레이커', LB, SB, HA, HB, SM],
  ['캐터필러+모아이 무기 6', LT, TB, HA, SC, SC, SC, SM, SM, SM],
];

/* ── 켜고 끄기·조절 막대 목록. 새 시스템은 LAB.addToggle / LAB.addSlider 한 줄로 더함(docs/LAB.md) ──
   ready(env)가 false면 아직 게임에 없는 것: 흐리게 두고 못 누름 */
const TOGGLES = [], SLIDERS = [];
const addToggle = t => TOGGLES.push(t), addSlider = s => SLIDERS.push(s);
const C = e => e.SIM.C;

/* 회피 대시: 하체마다 '읽고 피할 확률'을 0으로 두면 꺼짐(근접 기체와 예전 이족 대시의 확률까지) */
{ let kept = null; const list = e => [C(e).boost, C(e).boost.melee, ...Object.values(C(e).boost.dodge || {})].filter(Boolean);
  addToggle({ id: 'evade', label: '모든 기체 회피 대시', ready: e => !!C(e).boost.dodge, get: () => !kept, set: (e, v) => { if (!v && !kept) { kept = list(e).map(o => [o, o.read]); for (const [o] of kept) o.read = 0; } else if (v && kept) { for (const [o, r] of kept) o.read = r; kept = null; } } }); }
{ let kept = null;
  addToggle({ id: 'melee', label: '근접 대시(붙어 치고 빠지기)', ready: e => !!(C(e).boost.melee || kept), get: e => !!C(e).boost.melee, set: (e, v) => { if (!v) { kept = C(e).boost.melee; C(e).boost.melee = null; } else if (kept) C(e).boost.melee = kept; } }); }
addToggle({ id: 'dash', label: '거리 맞추기 대시(이족)', get: e => C(e).legsMove.이족.dash, set: (e, v) => { C(e).legsMove.이족.dash = v; } });
addToggle({ id: 'hop', label: '부스터 도약(이족)', get: e => C(e).legsMove.이족.hop, set: (e, v) => { C(e).legsMove.이족.hop = v; } });
addToggle({ id: 'roof', label: '4족 옥상 등반', get: e => C(e).roof.on, set: (e, v) => { C(e).roof.on = v; } });
addToggle({ id: 'aim', label: '약점 원·탄 고르기', again: true, value: true });
addToggle({ id: 'last', label: '마지막 기체 행동(자폭·방어 태세)', again: true, value: false });
addToggle({ id: 'cuts', label: '등장 장면 보기', value: false });
addToggle({ id: 'loop', label: '끝나면 바로 다시 시작', value: false });
/* 앵커 록: C.anchor.near(이 거리 안이면 안 박음)를 아주 크게 하면 꺼짐 */
{ let kept = null;
  addToggle({ id: 'anchor', label: '앵커 록(캐터필러)', ready: e => !!C(e).anchor, get: () => kept === null, set: (e, v) => { if (!v && kept === null) { kept = C(e).anchor.near; C(e).anchor.near = 1e9; } else if (v && kept !== null) { C(e).anchor.near = kept; kept = null; } } }); }
addToggle({ id: 'hand', label: '사격 통제 직접 누르기', ready: e => !!(C(e).anchor && e.SIM.anchorHit), value: true });
addToggle({ id: 'booster', label: '부스터 부품', ready: () => false });

/* 하체별 대시 숫자(battle-sim.js C.boost.dodge · melee). group = 접어 두는 묶음 이름 */
addSlider({ id: 'multi', group: '여러 무기 동시 사격', label: '무기 하나 늘 때 감속', unit: '', min: 0, max: 2.5, step: .05, get: e => C(e).multiFire, set: (e, v) => { C(e).multiFire = v; }, note: e => `발사 속도: 2개 ${Math.round(100 / (1 + C(e).multiFire))}% · 3개 ${Math.round(100 / (1 + 2 * C(e).multiFire))}% · 4개 ${Math.round(100 / (1 + 3 * C(e).multiFire))}%` });
for (const [leg, key] of [['이족', 'bi'], ['4족', 'quad'], ['캐터필러', 'track']]) {
  for (const [kind, name, fields] of [['dodge', '회피 대시', ['v', 'dur', 'cd', 'read']], ['melee', '근접 대시', ['v', 'dur', 'cd']]]) {
    const at = e => kind === 'dodge' ? (C(e).boost.dodge || {})[leg] : ((C(e).boost.melee || {}).legs || {})[leg];
    for (const f of fields) {
      const [label, unit, min, max, step] = { v: ['속도', 'm/s', 4, 30, .5], dur: ['시간', '초', .15, 1.4, .05], cd: ['다시 쓰기', '초', .5, 10, .1], read: ['읽고 피할 확률', '', 0, 1.5, .05] }[f];
      addSlider({ id: `${kind}_${key}_${f}`, group: `${name} · ${leg}`, label, unit, min, max, step, ready: e => !!at(e), get: e => at(e)[f], set: (e, v) => { at(e)[f] = v; }, note: f === 'dur' ? e => `한 번에 ${(at(e).v * at(e).dur).toFixed(1)}m` : undefined });
    }
  }
}
for (const [f, label, unit, min, max, step] of [['stay', '붙어 있는 시간', '초', .2, 5, .1], ['gap', '이만큼 벌어지면 다시 붙음', 'm', 1, 15, .5]])
  addSlider({ id: 'melee_' + f, group: '근접 대시 · 공통', label, unit, min, max, step, ready: e => !!C(e).boost.melee, get: e => C(e).boost.melee[f], set: (e, v) => { C(e).boost.melee[f] = v; } });
addSlider({ id: 'dashV', group: '거리 맞추기 대시(이족)', label: '속도', unit: 'm/s', min: 4, max: 40, step: 1, get: e => C(e).boost.dash.v, set: (e, v) => { C(e).boost.dash.v = v; } });
addSlider({ id: 'dashT', group: '거리 맞추기 대시(이족)', label: '시간', unit: '초', min: .15, max: 1.2, step: .05, get: e => C(e).boost.dash.dur, set: (e, v) => { C(e).boost.dash.dur = v; }, note: e => `한 번에 ${(C(e).boost.dash.v * C(e).boost.dash.dur).toFixed(1)}m` });
for (const [id, label, unit, min, max, step, at, f] of [['set', '지지대 박는 시간', '초', 0, 3, .1, a => a, 'set'], ['every', '타이밍 원 간격', '초', 1, 12, .5, a => a.ctl, 'every'], ['win', '완벽 판정 폭(앞뒤)', '초', .03, .4, .01, a => a.ctl, 'win'], ['sdur', '강철 폭우 시간', '초', 1, 8, .5, a => a.storm, 'dur'], ['srof', '강철 폭우 발사 속도', '배', 1, 6, .5, a => a.storm, 'rof']])
  addSlider({ id: 'anchor_' + id, group: '앵커 록 · 강철 폭우', label, unit, min, max, step, ready: e => !!C(e).anchor, get: e => at(C(e).anchor)[f], set: (e, v) => { at(C(e).anchor)[f] = v; } });
addSlider({ id: 'rushV', label: '근접 돌진 속도', unit: 'm/s', min: 5, max: 45, step: 1, get: e => C(e).v03.pat.rushV, set: (e, v) => { C(e).v03.pat.rushV = v; } });
addSlider({ id: 'stop', label: '히트스톱', unit: '초', min: 0, max: .25, step: .01, ready: e => !!e.win.FEEL3, get: e => e.win.FEEL3.CFG.hitstop, set: (e, v) => { e.win.FEEL3.CFG.hitstop = v; } });
{ let base = null, k = 1;
  addSlider({ id: 'shake', label: '화면 흔들림 세기', unit: '배', min: 0, max: 3, step: .1, ready: e => !!e.win.FEEL3, get: () => k, set: (e, v) => { const S = e.win.FEEL3.CFG.shake, K = e.win.FEEL3.CFG.counter.shake, all = [S.fire, S.hit, S.brk, K]; base = base || all.map(a => a[1]); all.forEach((a, i) => { a[1] = base[i] * v; }); k = v; } }); }
addSlider({ id: 'smash', label: '근접 직격 멈칫', unit: '초', min: 0, max: .3, step: .01, ready: e => !!(e.win.MOVE3 && e.win.MOVE3.CFG.smash), get: e => e.win.MOVE3.CFG.smash.stop, set: (e, v) => { e.win.MOVE3.CFG.smash.stop = v; } });
addSlider({ id: 'punch', label: '부스터 때 화각 넓힘', unit: '도', min: 0, max: 10, step: .2, ready: e => !!(e.win.CAM2 && e.win.CAM2.CFG.punch), get: e => e.win.CAM2.CFG.punch.deg, set: (e, v) => { e.win.CAM2.CFG.punch.deg = v; } });
addSlider({ id: 'lean', label: '대시 때 몸 기울기', unit: '', min: 0, max: .8, step: .02, ready: e => !!e.win.MOVE3, get: e => e.win.MOVE3.CFG.dash.lean, set: (e, v) => { e.win.MOVE3.CFG.dash.lean = v; } });

const CSS = `
#lab{position:fixed;inset:0;z-index:60;pointer-events:none;color:#e6f0f8;font:13px/1.45 'IBM Plex Sans KR',sans-serif}
#lab button,#lab select{font:inherit;color:inherit;cursor:pointer;min-height:36px;border:1px solid #2f4b66;border-radius:4px;background:rgba(14,27,44,.92);padding:0 10px}
#lab button.on{border-color:#5fe0d0;color:#5fe0d0}#lab button.go{background:#f2b134;border-color:#f2b134;color:#0c131d;font-weight:600}
#lab button:disabled,#lab select:disabled{opacity:.38;cursor:default}
#labBar{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);display:flex;gap:5px;pointer-events:auto;white-space:nowrap}
#lab.open #labBar{left:calc((100% - 340px)/2)}
#labBar button{min-width:48px}
body.labOpen #b3d{right:340px}body.labOpen.land #b3d{right:400px}body.land #lab.open #labBar{top:54px;bottom:auto}
#labPan{position:absolute;right:0;top:0;bottom:0;width:340px;max-width:100%;box-sizing:border-box;overflow-y:auto;overscroll-behavior:contain;padding:10px 12px 40px;background:rgba(9,18,31,.96);border-left:1px solid #2c4a63;pointer-events:auto;display:none}
#lab.open #labPan{display:block}
#labPan h3{margin:14px 0 6px;font:600 12px 'IBM Plex Sans KR',sans-serif;letter-spacing:.08em;color:#5fe0d0;border-bottom:1px solid #22384f;padding-bottom:4px}
#labPan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#labPan label{display:grid;grid-template-columns:74px 1fr;gap:6px;align-items:center;margin:4px 0;color:#9db4c2}
#labPan label select{width:100%;min-width:0}
#labPan .sl{margin:8px 0}#labPan .sl div{display:flex;justify-content:space-between;gap:8px}#labPan .sl b{color:#f2b134;font-weight:600}#labPan .sl small,#labPan p{color:#8ea6ba;font-size:12px;margin:2px 0}
#labPan input[type=range]{width:100%;height:28px;accent-color:#f2b134}
#labPan summary{cursor:pointer;min-height:36px;display:flex;align-items:center;color:#cfe0ee}#labPan summary::before{content:'▸ ';color:#5fe0d0;white-space:pre}#labPan details[open]>summary::before{content:'▾ '}body.land #labPan summary{min-height:48px}
#labPan textarea{width:100%;box-sizing:border-box;height:120px;background:#0a1422;color:#e6f0f8;border:1px solid #2f4b66;font:12px monospace}
#labPan .tg{display:flex;flex-direction:column;gap:5px}#labPan .tg button{text-align:left}
#labTag{position:absolute;left:18px;top:58px;color:#7f93a8;font-size:11px;text-shadow:0 1px 3px #000}
#labMsg{position:absolute;left:50%;top:64px;transform:translateX(-50%);padding:5px 14px;border:1px solid #f2b134;border-radius:4px;background:rgba(10,20,34,.92);color:#f2b134;white-space:nowrap;display:none}
#b3close{display:none!important}
#lab #labRing{position:absolute;left:18px;top:45%;width:96px;height:96px;border-radius:50%;padding:0;pointer-events:auto;touch-action:none;border:2px solid #f2b134;color:#f2b134;font-weight:600}#lab #labRing[hidden]{display:none}
#labRing i{position:absolute;inset:-2px;border-radius:50%;border:2px solid #5fe0d0;pointer-events:none}
#labAnchor{position:absolute;left:18px;top:80px;color:#f2b134;font-weight:600;text-shadow:0 1px 3px #000}
body.land #lab.open #labAnchor{top:112px}
body.land #lab{font-size:15px}body.land #lab button,body.land #lab select{min-height:50px}body.land #labBar button{min-width:50px;padding:0 6px}body.land #labPan{width:400px}body.land #lab.open #labBar{left:calc((100% - 400px)/2)}body.land #labPan input[type=range]{height:44px}
`;

export async function startLab(X) {
  const { RA, BY, P3, buildOf, specOf, partsOf, isSh } = X, SIM = RA.SIM;
  const env = { SIM, RA, win: window };
  const def = () => ({ me: fromPreset(0), foe: fromPreset(1), mode: 'fight', immortal: false, dist: 45, place: 'mid', stage: '판1', layout: 'a', weather: '' });
  function fromPreset(i) { const [, legs, body, head, ...w] = PRESETS[i]; return { legs, body, head, weps: [0, 1, 2, 3, 4, 5].map(k => w[k] || '') }; }
  const cfg = def();
  const V = await import('./maps/seoul-real/seoul-real-variants.js');

  // 부품 조합 → 게임의 기체. 포탑형은 휘두르는 무기를 못 달아 브레이커로 바꿈(조립 화면과 같은 규칙)
  const wepMax = r => SIM.wepSlots(BY[r.body].stats, BY[r.legs].stats);   // 무기 칸: 캐터필러+포탑형이면 6
  const rig = r => {
    const turret = (SIM.C.bodyType[BY[r.body].bodyType] || {}).noSwing;
    let w = r.weps.slice(0, wepMax(r)).filter(n => BY[n]).map(n => turret && BY[n].family === '근접' && !BY[n].stats.미는힘 ? HB : n);
    if (!w.some(n => !isSh(n))) w = [SM, ...w].slice(0, wepMax(r));
    w.sort((a, b) => isSh(a) - isSh(b));
    return { legs: r.legs, body: r.body, head: r.head, weps: w.map(name => ({ name, ammo: '철갑탄' })) };
  };
  const make = () => {
    const one = (r, name, extra) => { const q = rig(r); return { name, spec: specOf(q), build: buildOf(q), hp: null, dead: false, ...extra }; };
    const foe = one(cfg.foe, '상대'); foe.spec = { ...foe.spec, livery: 'enemy2' };
    return { my: [one(cfg.me, '내 기체')], en: [foe] };
  };

  // ── 한 판 차리기 ──
  let seed = 1, stepN = 0, log = [], replay = null, rate = 1, paused = false, closing = false, busy = false, shownVariant = null, anchor = null;
  const variant = () => `${cfg.stage}/${cfg.layout}/${cfg.weather || V.VARIANTS[cfg.stage].weather[0]}`;
  const simOpt = () => ({ aim: !!window.AIM && on('aim'), ult: !window.AIM, last: on('last') ? { A: true, B: true } : undefined, support: undefined });
  const on = id => TOGGLES.find(t => t.id === id).value;

  function place(S) {   // 시작 거리·자리. 게임 무작위를 고르면 계산이 정한 자리를 그대로 씀
    const A = S.A, B = S.B;
    if (cfg.place !== 'random') {
      const W = SIM.C.arena, D = SIM.C.depth, d = Math.min(cfg.dist, W - 10);
      const cx = cfg.place === 'left' ? d / 2 + 8 : cfg.place === 'right' ? W - d / 2 - 8 : W / 2;
      A.x = cx - d / 2; B.x = cx + d / 2; A.y = B.y = D / 2; A.hL = A.hT = 0; B.hL = B.hT = Math.PI;
    }
    A.spot = B.spot = true;   // 바로 서로 알아본 상태에서 시작
    if (cfg.immortal) for (const bot of [B]) for (const k in bot.max) { bot.max[k] *= 1000; bot.hp[k] *= 1000; }
    anchor = { x: B.x, y: B.y };
  }
  function hold(S) {   // 서 있는 상대: 안 움직이고 안 쏨
    const B = S.B; B.t.stag = 1e9; B.pat.next = 1e9; B.x = anchor.x; B.y = anchor.y; B.vx = B.vy = 0;
  }
  const apply = e => { replayCall = true; try { SIM0[e.fn](RA.B3.S, ...e.args); } finally { replayCall = false; } };
  const onStep = S => {
    if (replay) { while (replay.i < replay.log.length && replay.log[replay.i].n <= stepN) apply(replay.log[replay.i++]); if (stepN >= replay.end) endReplay(); }
    if (cfg.mode === 'still') hold(S);
    stepN++;
  };

  // 사람이 누른 조작(탄 쏘기·지원·자폭·명령)을 적어 두어야 '다시 보기'가 같은 장면이 됨
  const SIM0 = {}; let replayCall = false;
  for (const fn of ['anchorHit', 'aimShot', 'order', 'supportFire', 'selfDestruct', 'ult']) {
    SIM0[fn] = SIM[fn];
    SIM[fn] = (S, ...args) => { const live = RA.B3 && S === RA.B3.S; if (live && replay && !replayCall && args[0] !== 'B') return false; if (live && !replay && !replayCall && args[0] !== 'B') log.push({ n: stepN, fn, args }); return SIM0[fn](S, ...args); };
  }

  const pre = () => ({
    map: 'seoul', variant: variant(), make, slice: true, title: '전투 시험장', seed, simOpt: simOpt(), onStep,
    onStart: (S, b) => {
      place(S);
      S.anchorUI = { A: on('hand') };
      if (cfg.mode === 'still') hold(S);
      stepN = 0;
      if (replay) {   // 다시 보기: 화면 없이 그 앞까지 계산만 돌린 뒤 천천히 보여 줌
        const from = Math.max(0, replay.end - Math.round(6 / SIM.C.dt));
        while (stepN < from && !S.over) { SIM.aiOrders(S, 'B'); onStep(S); SIM.step(S); }
        b.evIdx = S.events.length;
      }
    },
    onEnd: () => {
      if (on('loop')) return setTimeout(() => restart(), 600);
      const be = RA.endPanel(`<div class="rs"><h3>${RA.B3.S.winner === 'A' ? '내 기체 승리' : '상대 승리'}</h3><div class="row"><button class="pk" data-l="again">다시 시작</button><button class="alt" data-l="replay">마지막 장면 다시 보기</button></div></div>`);
      be.querySelector('[data-l=again]').onclick = () => restart(); be.querySelector('[data-l=replay]').onclick = () => startReplay();
    },
    onClose: () => { if (!closing) { open(true); msg('전투를 닫았어요. 다시 시작을 눌러 주세요'); } },
    timeScale: () => paused ? 0 : replay ? .5 * rate : rate,
  });

  async function start(full) {
    if (busy) return; busy = true; msg('준비하는 중…');
    try {
      window.FEEL3; await P3.needToon([...partsOf(rig(cfg.me)), ...partsOf(rig(cfg.foe))]);
      document.body.classList.remove('titleOn');
      if (!full && RA.B3 && shownVariant === variant()) RA.restart3(pre());
      else { closing = true; if (RA.B3) RA.close3D(); closing = false; shownVariant = variant(); await RA.open3D(pre()); }
      msg(replay ? '다시 보기 (절반 빠르기)' : '', replay ? 0 : 1);
    } catch (e) { console.error(e); msg('못 열었어요: ' + (e.message || e)); }
    busy = false; render();
  }
  function restart() { replay = null; log = []; seed = 1 + Math.floor(Math.random() * 1e9); paused = false; return start(); }
  function startReplay() { if (!RA.B3 || busy) return; const end = replay ? replay.end : stepN; replay = { log: replay ? replay.log : log, i: 0, end }; paused = false; start(); }
  function endReplay() { log = replay.log.slice(); replay = null; msg('다시 보기 끝 · 이어서 진행', 2); render(); }

  // ── 화면 ──
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const ui = document.createElement('div'); ui.id = 'lab';
  ui.innerHTML = `<div id="labBar"><button data-b="menu">설정</button><button data-b="again" class="go">다시</button><button data-b="pause">멈춤</button><button data-b="r.25">×¼</button><button data-b="r.5">×½</button><button data-b="r1">×1</button><button data-b="replay">방금 장면</button></div><div id="labPan"></div><button id="labRing" hidden><i></i><span>사격 통제</span></button><div id="labAnchor"></div><div id="labMsg"></div><div id="labTag"></div>`;
  document.body.appendChild(ui);
  const $ = s => ui.querySelector(s);
  $('#labTag').textContent = buildTag().replace(/^3탄/, '시험장');
  let msgT = 0;
  function msg(t, sec) { const m = $('#labMsg'); clearTimeout(msgT); m.textContent = t; m.style.display = t ? 'block' : 'none'; if (t && sec) msgT = setTimeout(() => { m.style.display = 'none'; }, sec * 1000); }
  $('#labBar').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const k = b.dataset.b; b.blur();
    if (k === 'menu') { open(!ui.classList.contains('open')); } else if (k === 'again') restart(); else if (k === 'replay') startReplay();
    else if (k === 'pause') paused = !paused; else if (k[0] === 'r') { rate = +k.slice(1); paused = false; }
    marks();
  };
  function marks() { for (const b of ui.querySelectorAll('#labBar button')) { const k = b.dataset.b; b.classList.toggle('on', k === 'pause' ? paused : k === 'menu' ? ui.classList.contains('open') : k[0] === 'r' && k !== 'replay' && !paused && rate === +k.slice(1)); } }
  function open(v) { ui.classList.toggle('open', v); document.body.classList.toggle('labOpen', v); dispatchEvent(new Event('resize')); render(); marks(); }   // 고르는 판이 열리면 전투 화면을 그만큼 좁혀 가리지 않음
  // 게임의 단축키(스페이스·숫자)가 고르는 칸의 키 조작을 가로채지 않게
  $('#labPan').addEventListener('keydown', e => e.stopPropagation());

  const parts = (part) => P3.list.filter(p => p.part === part && p.std && !p.boss);
  const opts = (list, cur, none) => (none ? `<option value="">${none}</option>` : '') + list.map(p => `<option value="${p.name}"${p.name === cur ? ' selected' : ''}>${p.name}</option>`).join('');
  function side(key, title) {
    const r = cfg[key], q = rig(r), l = SIM.loadOf(buildOf(q));
    return `<h3>${title}</h3><div class="row">${PRESETS.map((p, i) => `<button data-pre="${key}:${i}">${p[0]}</button>`).join('')}</div>`
      + [['legs', '하체'], ['body', '바디'], ['head', '관제 모듈']].map(([k, n]) => `<label>${n}<select data-part="${key}:${k}">${opts(parts(k), r[k])}</select></label>`).join('')
      + Array.from({ length: wepMax(r) }, (_, i) => i).map(i => `<label>무기 ${i + 1}<select data-wep="${key}:${i}">${opts(parts('weapon'), r.weps[i], '없음')}</select></label>`).join('')
      + `<p>무게 ${Math.round(l.tot)} / 적재 ${l.load}${l.over > 0 ? ` · 과적 속도 -${Math.round(l.spdCut * 100)}%` : ''}</p>`;
  }
  const num = (s, v) => +v.toFixed(s.step < 1 ? 2 : 0);
  let defaults = null; const opened = new Set(['여러 무기 동시 사격']);
  const shown = () => SLIDERS.filter(s => !s.ready || s.ready(env)), groups = () => { const m = new Map(); for (const s of shown()) { const g = s.group || ''; if (!m.has(g)) m.set(g, []); m.get(g).push(s); } return [...m].sort((a, b) => !a[0] - !b[0]); };
  const slider = s => { const v = num(s, s.get(env)); return `<div class="sl"><div><span>${s.label}</span><b data-out="${s.id}">${v}${s.unit}</b></div><input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${v}" data-sl="${s.id}">${s.note ? `<small data-note="${s.id}">${s.note(env)}</small>` : ''}</div>`; };
  function render() {
    if (!ui.classList.contains('open') || !RA.B3) return;
    const pan = $('#labPan'), top = pan.scrollTop, V1 = V.VARIANTS[cfg.stage], sel = (k, list) => `<select data-cfg="${k}">${list.map(([v, n]) => `<option value="${v}"${String(cfg[k]) === String(v) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
    pan.innerHTML = side('me', '내 기체') + side('foe', '상대')
      + `<label>상대 행동${sel('mode', [['fight', '싸움(게임과 같음)'], ['still', '가만히 서 있음']])}</label><div class="row"><button data-imm class="${cfg.immortal ? 'on' : ''}">쓰러지지 않는 상대</button></div>`
      + `<h3>전장</h3><label>구역${sel('stage', Object.entries(V.VARIANTS).map(([k, v]) => [k, `${k} ${v.name}`]))}</label><label>배치${sel('layout', Object.entries(V1.layouts).map(([k, v]) => [k, v.name]))}</label><label>날씨${sel('weather', V1.weather.map(w => [w, w]))}</label>`
      + `<label>시작 위치${sel('place', [['mid', '가운데'], ['left', '왼쪽 끝'], ['right', '오른쪽 끝'], ['random', '게임처럼 무작위']])}</label>`
      + `<div class="sl"><div><span>시작 거리</span><b data-out="dist">${cfg.dist}m</b></div><input type="range" min="5" max="120" step="5" value="${cfg.dist}" data-dist></div>`
      + `<h3>켜고 끄기</h3><div class="tg">${TOGGLES.map(t => { const ok = !t.ready || t.ready(env), v = ok && (t.get ? t.get(env) : t.value); return `<button data-tg="${t.id}" class="${v ? 'on' : ''}"${ok ? '' : ' disabled'}>${v ? '켬' : '끔'} · ${t.label}${ok ? '' : ' (만드는 중)'}</button>`; }).join('')}</div>`
      + `<h3>느낌 조절 (바로 적용)</h3>${groups().map(([g, list]) => { const h = list.map(slider).join(''); return g ? `<details data-g="${g}"${opened.has(g) ? ' open' : ''}><summary>${g}</summary>${h}</details>` : h; }).join('')}`
      + `<div class="row"><button data-copy class="go">값 복사</button><button data-reset>처음 값으로</button></div><textarea data-text hidden readonly></textarea>`;
    pan.scrollTop = top;
  }
  function text() {
    const rigT = r => { const q = rig(r); return [q.legs, q.body, q.head, ...q.weps.map(w => w.name)].join(' / '); };
    return [`[전투 ${$('#labTag').textContent}]`, `내 기체: ${rigT(cfg.me)}`, `상대: ${rigT(cfg.foe)}`, `전장: ${variant()} · 거리 ${cfg.dist}m`,
      ...shown().map(s => { const v = num(s, s.get(env)), d = defaults[s.id]; return `${s.group ? s.group + ' · ' : ''}${s.label}: ${v}${s.unit}${v !== d ? ` (원래 ${d}${s.unit})` : ''}`; }),
      `끈 것: ${TOGGLES.filter(t => t.get && !t.get(env)).map(t => t.label).join(', ') || '없음'}`].join('\n');
  }
  const pan = $('#labPan');
  pan.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.sl) { const s = SLIDERS.find(x => x.id === t.dataset.sl); s.set(env, +t.value); pan.querySelector(`[data-out="${s.id}"]`).textContent = num(s, +t.value) + s.unit; for (const q of shown()) if (q.note) { const n = pan.querySelector(`[data-note="${q.id}"]`); if (n) n.textContent = q.note(env); } }
    if (t.dataset.dist !== undefined) { cfg.dist = +t.value; pan.querySelector('[data-out=dist]').textContent = cfg.dist + 'm'; }
  });
  pan.addEventListener('toggle', e => { const g = e.target.dataset.g; if (g) e.target.open ? opened.add(g) : opened.delete(g); }, true);
  pan.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.part) { const [k, p] = d.part.split(':'); cfg[k][p] = t.value; }
    else if (d.wep) { const [k, i] = d.wep.split(':'); cfg[k].weps[+i] = t.value; }
    else if (d.cfg) { cfg[d.cfg] = t.value; if (d.cfg === 'stage') { cfg.layout = 'a'; cfg.weather = V.VARIANTS[cfg.stage].weather[0]; } }
    else if (d.dist === undefined) return;
    restart();
  });
  pan.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.pre) { const [k, i] = d.pre.split(':'); cfg[k] = fromPreset(+i); restart(); }
    else if (d.imm !== undefined) { cfg.immortal = !cfg.immortal; restart(); }
    else if (d.tg) { const t = TOGGLES.find(x => x.id === d.tg), v = !(t.get ? t.get(env) : t.value); if (t.set) t.set(env, v); else t.value = v; if (t.id === 'hand' && RA.B3) RA.B3.S.anchorUI = { A: v }; if (t.again) restart(); else render(); }
    else if (d.copy !== undefined) { const s = text(), box = pan.querySelector('[data-text]'); const show = () => { box.hidden = false; box.value = s; box.focus(); box.select(); msg('아래 글을 길게 눌러 복사해 주세요', 4); };
      if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => msg('복사했어요. 채팅에 붙여 넣으면 돼요', 3), show); else show(); }
    else if (d.reset !== undefined) location.reload();
  });
  // 앵커 록 상태 글과 사격 통제 단추(전투 화면에 아직 연출이 없어 시험장이 보여 줌)
  const ring = $('#labRing'), note = $('#labAnchor'), GRADE = { perfect: '완벽! 강철 폭우', good: '좋음 · 명중 상승', miss: '빗나감' };
  ring.onpointerdown = e => { e.preventDefault(); if (!RA.B3 || replay || paused) return; const g = SIM.anchorHit(RA.B3.S, 'A'); if (g) msg(GRADE[g], 1.5); };
  const watch = () => {
    const S = RA.B3 && RA.B3.S, A = S && !S.over && S.A, an = A && A.anchor, r = an && an.ring;
    ring.hidden = !(r && S.anchorUI && S.anchorUI.A && !replay);
    if (!ring.hidden) ring.firstChild.style.transform = `scale(${1 + Math.max(0, r.act - S.time) / SIM.C.anchor.ctl.lead})`;
    const say = (bot, name) => bot && bot.anchor ? `${name}: ${bot.storm > 0 ? '강철 폭우!' : { set: '지지대 박는 중', on: '앵커 록', off: '지지대 푸는 중' }[bot.anchor.ph]}` : '';
    const t = S && !S.over ? [say(S.A, '내 기체'), say(S.B, '상대')].filter(Boolean).join(' · ') : '';
    if (note.textContent !== t) note.textContent = t;
    requestAnimationFrame(watch);
  };
  // 등장 장면을 끄면 바로 넘김
  const skip = () => { const b = RA.B3; if (b && !on('cuts') && b.cine && /^(entry|round|spot)$/.test(b.cine.k)) b.cine.skip = true; requestAnimationFrame(skip); };

  window.LAB = { addToggle: t => { addToggle(t); render(); }, addSlider: s => { addSlider(s); if (defaults && (!s.ready || s.ready(env))) defaults[s.id] = num(s, s.get(env)); render(); }, restart, startReplay, cfg, env, text, get stepN() { return stepN; }, get replaying() { return !!replay; }, set paused(v) { paused = v; }, set rate(v) { rate = v; } };
  SIM.C.maxT = 900;   // 시험장은 90초 시간 끝이 없음
  skip(); watch();
  await restart();
  defaults = {}; for (const s of SLIDERS) if (!s.ready || s.ready(env)) defaults[s.id] = num(s, s.get(env));
  marks(); window.LAB.ready = true;
}
