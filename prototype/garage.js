/* 데모 조립 공방 (assembly-3d.html?demo=1 일 때만 켜짐)
   Tripo 3D 모델이 있는 0.5~2성 부품 46개(models/parts.json)로 로봇 3대를 조립하고, 상대 팀·경기장을 골라 3D 전멸전으로 보냄.
   전투·연출은 assembly-3d.html의 3D 전투(window.RA)를 그대로 씀. 부품 수치는 robot-parts.json 값을 전투 계산(battle-sim.js) 단위로 옮김 */
import { newWhy, tally, pickWhy } from './win-why.js';
import { newKey, keyTally, keyLine, keyHTML, putReport, KEY_CSS } from './win-key.js';
import { STAGE, BRIEF, eul } from './stage-text.js';
import { BUSAN, cell, cityOf, musicOf, boxOf, busanFoes, ready as bossReady, dress } from './busan-trial.js';
import { AIM, TXT, newAim, tallyAim, aimWin, aimLose, plain, ammoBox, kitOf } from './aim-flow.js';
import STORY from './story-cut.js';
import { todEl, fieldNow, putTod, tint } from './tod-pick.js';
import { SCENE_CSS, scoutHTML, scoutScene, scoutBg, endHTML, endScene, preload as preScene } from './slice-scenes.js';
import { SLICE_CSS, RESULT_CSS, sliceGarage, loseHTML, supplyHTML, whyHTML } from './garage-slice.js';
import { garageFeel } from './garage-feel.js';
import { makeSparks } from './spark-kit.js';
import { armorDial } from './armor-dial.js';
import { garageFire, ammoCol, cssCol } from './garage-fire.js';
import { SLOT, slotOf as armOf, fixSlots } from './garage-mount.js';
import { lootUI } from './loot.js';
import { FLOW_ON, makeFlow } from './flow.js';
import { ammoTip, baseName } from './ammo-tip.js';
import { nickOf, callOf, setNick, cleanNick } from './nick.js';
import { TEAM_KEY, defTeam } from './team-default.js';
import { PICK, stageEl } from './stage-pick.js';
import { storeOn, start as startParts, bind as bindParts, free as freeParts, lack } from './part-store.js';
import { loadScreen } from './load-screen.js';
import { buildTag } from './build-tag.js';
const QS = new URLSearchParams(location.search), SLICE = QS.has('slice'), SLICE_MAP = QS.get('map') === 'city' ? 'city' : 'seoul', DEMO = QS.has('demo') || SLICE;
const PREP3 = !!window.S3 && !QS.has('rec');   // 3탄: 무거운 준비를 불러오기 화면 하나로 모음. &rec=1은 제목 영상을 찍는 도구(tools/title-video)가 옛 방식(실시간 예고편)으로 열 때
// ?slice=1: 체험판 틀(2026-12-22 단기 목표). 부품 목록을 기준(스탠다드) 부품(models/std/std.json)만으로 바꿈. 예전 46개는 숨김만(지우지 않음)
if (DEMO) start();

async function start() {
  const RA = window.RA, T = window.THREE, SIM = RA.SIM;
  document.body.classList.add('demo');
  const css = document.createElement('style');
  css.textContent = `
body.demo>header,body.demo>main,body.demo #battle{display:none!important}
#gOff{position:fixed;left:0;top:0;z-index:31;display:none;pointer-events:none;padding:7px 12px;border:1px solid #7fe8ff;border-radius:6px;background:rgba(8,16,26,.94);color:#dff6ff;font-size:13px;text-align:center;white-space:nowrap}
#gOff.on{display:block} #gOff.off{border-color:#f2b134;color:#ffd27a} #gOff.no{border-color:#e5533d;color:#ffb3a6} #gOff img{display:none;width:84px;height:84px;margin:0 auto 4px} #gOff.far img{display:block}
body.gOffOn #gSideBox{outline:2px dashed #f2b134;outline-offset:-3px}
#garage{position:fixed;inset:0;display:grid;grid-template-rows:auto 1fr auto;background:#0a1422;color:#e6f0f8;font:14px/1.5 'IBM Plex Sans KR',sans-serif;
 background-image:linear-gradient(rgba(95,224,208,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(95,224,208,.04) 1px,transparent 1px);background-size:48px 48px}
#garage button{font:inherit;color:inherit;cursor:pointer}
.g-top{display:flex;align-items:center;gap:14px;padding:10px 18px;border-bottom:1px solid #22384f}
.g-top h1{margin:0;font:400 20px 'Orbit',sans-serif;letter-spacing:2px}.g-top h1 b{color:#f2b134;font-weight:400}
.g-top .tabs{display:flex;gap:6px;margin-left:12px}
.g-top .tabs button{min-height:40px;padding:0 14px;border:1px solid #2f4b66;border-radius:4px;background:rgba(14,27,44,.8)}
.g-top .tabs button.on{border-color:#f2b134;color:#f2b134}.g-top .tabs small{display:block;font-size:11px;color:#8ea6ba;line-height:1.1}
.g-top .home{margin-left:auto;min-height:40px;padding:0 14px;border:1px solid #2f4b66;border-radius:4px;background:none}
.g-body{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(360px,1fr);min-height:0}
.g-view{position:relative;min-height:0;border-right:1px solid #22384f}
.g-view canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab}
.g-name{position:absolute;left:18px;right:120px;top:14px;font:400 15px 'Orbit',sans-serif;color:#5fe0d0;letter-spacing:1px;pointer-events:none}
.g-stats{position:absolute;left:14px;right:14px;bottom:12px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;pointer-events:none}
.g-stats div{background:rgba(10,20,34,.86);border:1px solid #22384f;border-radius:4px;padding:6px 8px}
.g-stats b{display:block;font:500 16px 'Orbit','IBM Plex Sans KR',sans-serif;color:#eef6fc}.g-stats small{color:#8ea6ba;font-size:11px}
.g-stats .bad b{color:#ff6a5a}
.g-side{display:grid;grid-template-rows:auto auto 1fr;min-height:0}
.g-ptabs{display:flex;gap:0;border-bottom:1px solid #22384f}
.g-ptabs button{flex:1;min-height:44px;border:0;border-bottom:2px solid transparent;background:none;color:#8ea6ba;font-weight:500}
.g-ptabs button.on{color:#f2b134;border-bottom-color:#f2b134}
.g-equip{padding:8px 14px;border-bottom:1px solid #22384f;display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:52px}
.g-equip .cur{display:flex;align-items:center;gap:6px;border:1px solid #2f4b66;border-radius:4px;padding:3px 4px 3px 10px;background:rgba(14,27,44,.8)}
.g-equip .cur b{font-weight:500}.g-equip .cur small{color:#8ea6ba}
.g-equip .cur button{min-height:32px;min-width:32px;border:1px solid #2f4b66;border-radius:3px;background:none;font-size:12px;padding:0 6px}
.g-equip .cur button.on{border-color:#5fe0d0;color:#5fe0d0}
.g-equip .g-hint{color:#8ea6ba;font-size:12px}#gFireN b{color:#e3ecf4}
.g-list{overflow:auto;padding:12px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;align-content:start}
.g-card{display:block;text-align:left;border:1px solid #22384f;border-radius:5px;background:rgba(14,27,44,.75);padding:6px 8px 8px}
.g-card:hover,.g-card:focus-visible{border-color:#5fe0d0;outline:none}
.g-card.on{border-color:#f2b134;background:rgba(242,177,52,.07)}
.g-card img{display:block;width:100%;aspect-ratio:1;object-fit:contain;background:radial-gradient(circle at 50% 60%,#1a2d44,#0d1828 70%);border-radius:3px;margin-bottom:5px}
.g-card img.wait{animation:gwait 1.1s ease-in-out infinite alternate}@keyframes gwait{from{opacity:.35}to{opacity:.8}}
.g-card b{font-weight:600;font-size:14px}.g-card .st{color:#f2b134;font-size:12px;margin-left:4px;border:0;padding:0;background:none}
.g-card small{display:block;color:#8ea6ba;font-size:11.5px;line-height:1.35}
.g-bot{display:flex;align-items:center;gap:14px;padding:10px 18px;border-top:1px solid #22384f;flex-wrap:wrap}
.g-bot .grp{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.g-bot .lab{color:#8ea6ba;font-size:12px;margin-right:2px}
.g-bot .grp button{min-height:40px;padding:0 12px;border:1px solid #2f4b66;border-radius:4px;background:rgba(14,27,44,.8);font-size:13px}
.g-bot .grp button.on{border-color:#5fe0d0;color:#5fe0d0}
.g-bot .go{margin-left:auto;min-height:48px;padding:0 28px;border:1px solid #f2b134;border-radius:4px;background:#f2b134;color:#0c131d!important;font-weight:600;font-size:16px}
.g-bot .go:disabled{opacity:.45;cursor:not-allowed}
.g-bot .msg{color:#ff8a7a;font-size:12px}.g-bot .msg.scout{color:#9fd8e8}.g-bot .grp button.done{color:#8ea6ba}
.g-flash{animation:gflash .5s 4 alternate}@keyframes gflash{to{box-shadow:0 0 0 3px #ff5a4a;color:#ff5a4a}}
#gload{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0a1422;color:#8ea6ba;font:15px 'IBM Plex Sans KR',sans-serif;z-index:5}
@media (max-width:900px){#garage{display:block;overflow-y:auto}.g-top{flex-wrap:wrap;gap:8px;padding:8px 12px}.g-top h1{font-size:17px}.g-top .tabs{margin-left:0;order:3;width:100%}.g-top .tabs button{flex:1;padding:0 6px}.g-body{display:block}.g-view{border-right:0;border-bottom:1px solid #22384f}.g-view canvas{position:relative;height:340px}.g-stats{position:static;grid-template-columns:repeat(3,1fr);padding:0 12px 10px}.g-side{display:block}.g-list{overflow:visible;grid-template-columns:repeat(2,1fr)}.g-bot{gap:8px;padding:8px 12px 76px}.g-bot .go{position:fixed;left:12px;right:12px;bottom:10px;z-index:3;margin:0;box-shadow:0 -8px 20px #0a1422}}
`;
  document.head.appendChild(css);
  const ld = document.createElement('div'); ld.id = 'gload'; ld.textContent = '부품 모델 불러오는 중…'; document.body.appendChild(ld);
  // 지연 로딩: 부품 목록만 받고, 지금 보이는 1호 기체의 부품 GLB만 먼저(약 1MB). 나머지는 화면이 뜬 뒤 뒤에서 받음
  await RA.loadParts3D([]);
  const P3 = RA.P3, BY = P3.by;
  const TITLE_CSS = `#gTitle{position:fixed;inset:0;z-index:50;display:none;pointer-events:none;color:#e6f0f8;font:15px/1.6 'IBM Plex Sans KR',sans-serif;background:linear-gradient(90deg,rgba(6,10,18,.92) 0%,rgba(6,10,18,.7) 30%,rgba(6,10,18,0) 55%),linear-gradient(0deg,rgba(6,10,18,.85),rgba(6,10,18,0) 18%)}
body.titleOn #garage button{visibility:hidden}#gTitle .iosTip{position:absolute;right:20px;bottom:14px;max-width:330px;margin:0;padding:6px 12px;border-radius:6px;background:rgba(6,10,18,.78);color:#c8d6e2;font-size:13px;line-height:1.45;word-break:keep-all}@media (orientation:portrait){#gTitle .iosTip{display:none}}
#gTitle.on{display:block;animation:tIn .6s ease-out}@keyframes tIn{from{opacity:0}to{opacity:1}}#gTitle .tbox,#gTitle .tag{pointer-events:auto}
body.titleOn .g-view{position:fixed;inset:0;z-index:40;border:0;background:url(scenes/${window.S2 ? 'v2/' : ''}title.jpg)}
body.titleOn .g-view{background-size:cover;background-position:center bottom}body.titleOn .g-view canvas{left:24%;width:76%;cursor:default}
body.titleOn .g-top,body.titleOn .g-bot,body.titleOn .g-side,body.titleOn .g-stats,body.titleOn .g-name,body.titleOn .g-view>button,body.titleOn #gArm,body.titleOn #gFire,body.titleOn #gNew3,body.titleOn #gArmC{visibility:hidden}
#gTitle .tbox{position:absolute;left:72px;top:50%;transform:translateY(-50%);width:min(440px,calc(100% - 48px))}
#gTitle h1{margin:0;font:400 80px/1.05 'Orbit','IBM Plex Sans KR',sans-serif;letter-spacing:.02em;text-shadow:0 6px 30px rgba(0,0,0,.6)}#gTitle h1 b{font-weight:400;color:#f2b134}
#gTitle .eng{margin:8px 0 0;font:400 14px 'Orbit',sans-serif;letter-spacing:.6em;color:#7fe8ff}#gTitle .line{height:2px;margin:12px 0 16px;width:330px;max-width:100%;background:linear-gradient(90deg,#f2b134,rgba(242,177,52,0))}
#gTitle .lore{margin:0 0 30px;color:#c8d6e2}
#gTitle .mn{display:flex;justify-content:space-between;align-items:center;width:300px;max-width:100%;height:50px;margin:0 0 10px;padding:0 16px;border:1px solid #2c4a63;border-radius:4px;background:rgba(12,19,29,.82);color:#e6f0f8;font:700 17px 'IBM Plex Sans KR',sans-serif;cursor:pointer;text-align:left}
#gTitle .mn small{font:400 11px 'Orbit',sans-serif;color:#8aa0b4;letter-spacing:.1em}#gTitle .mn:hover{border-color:#5fe0d0}
#gTitle .mn.go{height:58px;border:0;background:#f2b134;color:#0c131d;box-shadow:0 0 30px rgba(242,177,52,.35)}#gTitle .mn.go small{color:#5a4210}
#gTitle .sub2{display:none;gap:6px;width:300px;max-width:100%;margin:-4px 0 10px}#gTitle .sub2.on{display:flex}
#gTitle .sub2.many{flex-wrap:wrap;width:420px}#gTitle .sub2 button{flex:1 1 auto;padding:6px 5px;white-space:nowrap;border:1px solid #22384f;border-radius:4px;background:rgba(12,19,29,.82);color:#7f93a8;font:13px 'IBM Plex Sans KR',sans-serif;cursor:pointer}#gTitle .sub2 button.now{border-color:#f2b134;color:#f2b134}#gTitle .sub2 button.done{border-color:#2e6b63;color:#5fe0d0}#gTitle .sub2 button:disabled{opacity:.45;cursor:default}
#gTitle .tag{position:absolute;right:28px;top:24px;padding:6px 12px;border:1px solid #ff5a4a;border-radius:4px;color:#ff8a7a;font-size:12px;background:rgba(40,8,8,.6)}
#gTitle .foot{position:absolute;left:72px;bottom:22px;font-size:12px;color:#7f93a8}#gTitle .ver{position:absolute;right:28px;bottom:22px;font:11px 'Orbit',sans-serif;color:#7f93a8}
#gTitle .em{position:absolute;inset:0;overflow:hidden}#gTitle .em i{position:absolute;bottom:-10px;width:5px;height:5px;border-radius:50%;background:#ffb060;box-shadow:0 0 8px #ff8a30;animation:emb linear infinite;opacity:0}
@keyframes emb{0%{transform:translate(0,0);opacity:0}10%{opacity:.9}100%{transform:translate(var(--dx),-105vh);opacity:0}}
@media (max-width:900px){body.titleOn .g-view canvas{left:0;width:100%;height:58%}#gTitle{background:linear-gradient(0deg,rgba(6,10,18,.96) 42%,rgba(6,10,18,0) 66%)}#gTitle .tbox{left:22px;top:auto;bottom:24px;transform:none}#gTitle h1{font-size:44px}#gTitle .eng{font-size:11px;letter-spacing:.4em}#gTitle .lore{margin-bottom:16px;font-size:13px}#gTitle .mn{width:100%;height:46px}#gTitle .mn.go{height:52px}#gTitle .sub2{width:100%}#gTitle .foot,#gTitle .ver{display:none}#gTitle .tag{right:12px;top:12px}}${window.S2 ? `
/* 2탄 제목 뒤 그림은 예고편 첫 장면(기체까지 그림에 있음)이라 격납고 기체는 숨김 */
${window.S3 ? 'body.titleOn .g-view{background-image:url(scenes/v3/title.jpg)}#gTitleV{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s}#gTitleV.on{opacity:1}@media (max-width:900px){#gTitle .ver{display:block;right:12px;bottom:6px;font-size:10px}}' : ''}body.titleOn .g-view canvas{opacity:0}@media (max-aspect-ratio:1/1){body.titleOn .g-view{background-image:url(scenes/v2/title-m.jpg)}}` : ''}`;
  if (SLICE) { await P3.loadStd(true); for (const p of P3.std) if (p.part === 'body' && p.stats.측면_mm) for (const [k, q] of [['측면', '측면_mm'], ['후면', '후면_mm']]) p.stats[q] = Math.round(p.stats.정면_유효_mm * RA.SIM.C.side[k].armor);   /* 옆·뒤 장갑 글자는 전투가 실제로 쓰는 값(정면 × 방향 배율)으로 */ document.title = '로봇 투기장 체험판'; const st = document.createElement('style'); st.textContent = 'body.slice main .sub,body.slice header .sub,body.slice details.dev,body.slice .note,body.slice #b3again{display:none}'+SLICE_CSS+RESULT_CSS+SCENE_CSS+TITLE_CSS; document.head.appendChild(st); document.body.classList.add('slice'); }   // 체험판: 시제품 안내·개발용 도구 숨김
  const N3 = window.NEW3; if (N3) N3.apply();   // 시험장 기능 켜기(lab-in-trial.js)
  if (N3 && N3.on('drive')) import('./pilot.js').then(m => { window.PILOT3 = m.startPilot({ RA, root: document.getElementById('b3stage'), trial: true, busy: () => !!document.getElementById('b3quit'), say: t => window.RING3 && RING3.say('직접 조종', t) }); if (QS.has('drive')) window.PILOT3.set(true); });   // 직접 조종(기본은 자동)
  const lookOf = r => r.look && P3.by[r.look.body] ? r.look : null;   // 보스 모델 목록을 못 받으면 원래 부품 모습으로
  const boostOf = r => r && r.booster && !lookOf(r) && (QS.has('lab') || N3 && N3.on('booster')) && P3.by['등 부스터'] ? '등 부스터' : null;   // 등 부스터 겉모습(std.json arms)
  const partsOf = r => r ? [...(boostOf(r) ? [boostOf(r)] : []), r.legs, r.body, r.head, ...(r.weps || []).map(w => w.name), ...(lookOf(r) ? [r.look.legs, r.look.body, r.look.head, ...r.look.weps] : [])] : [];   // look = 보스 전용 겉모습(수치는 원래 부품)

  // ── 부품 수치 → 전투 계산 단위 ──
  const isSh = n => !!BY[n] && BY[n].family === '방패', shMax = r => r && BY[r.body] && (SIM.C.bodyType[BY[r.body].bodyType] || {}).arm ? 2 : 1,   // 방패 개수: 팔 달린 인간형은 팔마다 하나씩 두 개(윤호 2026-12-24), 나머지 하나
    gunsOf = r => r.weps.filter(w => !isSh(w.name)), shLast = r => { r.weps.sort((a, b) => isSh(a.name) - isSh(b.name)); };   // 방패는 무기 자리를 하나 쓰지만 쏘지 않으므로 목록 맨 뒤에 둠(무기 번호와 전투 계산의 총 번호를 맞춤)
  const qOf = (r, i) => r.weps[i] && isSh(r.weps[i].name) ? 4 : i ? 4 + i : 2;   // 무기 번호 → 부위 번호(assembly-3d.html DSLOT)
  const TPL = { 소구경: '말벌', 대구경: '대포', 근접: '검', 화학: '부식포' };
  for (const p of [...(SLICE ? P3.std : P3.list), ...(P3.boss || [])]) if (p.part === 'weapon' && p.family !== '방패') {
    const st = p.stats, fam = p.family;
    const b = fam === '미사일' ? { kind: '미사일', range: 45, speed: 28, acc: .85, pref: 22 } : { ...SIM.C.weapons[TPL[fam]] };
    const w = { ...b, name: p.name, kind: fam, grade: p.star, wt: st.무게, hp: st.무기내구도, dmg: st.피해, rof: 1 / st.발사간격, range: st.사거리 ?? b.range, mag: st.탄창 ?? b.mag, reload: st.재장전초 ?? b.reload };
    if (fam === '근접') { w.hands = st.손 === '양손' ? 2 : 1; w.mag = 0; w.reload = 0; w.pen = [st.관통_mm, st.관통_mm]; if (st.미는힘) w.ram = st.미는힘; if (st.둔기) w.shieldMul = st.둔기.방패피해; Object.assign(w, { thrust: st.찌르기, partMul: st.부위파괴, melt: st.용해_mm, meltMax: st.용해최대_mm, meltRush: st.돌진용해, lance: st.돌진배율, halberd: st.할버드, sweep: st.횡베기 }); }   // 근접 8종 특수 효과(TRIAL-v0 44장)
    else if (fam === '화학') { w.pen = null; w.elem = st.속성; w.headGauge = st.머리게이지배율 || 2; if (st.탄속) w.speed = st.탄속; if (st.누적) { w.stack = st.누적; w.stackMax = st.누적최대; } }
    else w.pen = [st.관통_mm, Math.round(st.관통_mm * (st.먼거리_관통배율 || 1))];
    if (st.엄폐물피해_배율) w.coverMul = st.엄폐물피해_배율;   // 건물·엄폐물에 주는 폭발 피해 배율(미사일 탄막, 윤호 12-24 "지형을 박살내야")
    if (fam === '미사일') { w.mag = st.일제사격_발; w.rof = 1 / st.일제사격_간격; w.reload = st.재장전초; if (p.std) Object.assign(w, { range: st.사거리, speed: st.탄속, pref: st.선호거리 }); }
    SIM.C.weapons[p.name] = w;
  }
  // v0.3 머리 성향 칩(docs/COMBAT-ACTION.md 8-1): 기본값은 머리 성향에서
  const CHIPS = [['무기', '무기 우선'], ['하체', '하체 우선'], ['카이팅', '거리 유지'], ['돌격', '근접 돌격']];
  const CHIP_DEF = { 해체자: '무기', 사냥꾼: '하체', 저격수: '카이팅', 유격대: '카이팅', 돌격대장: '돌격' };
  const CFG_SPD = { 이족: 18, '4족': 14, 캐터필러: 10 }, CFG_STR = { 이족: 1, '4족': .8, 캐터필러: .55 };
  const codeLegs = t => t === '캐터필러' ? '캐터필러' : '이족';
  const CAP = window.S2 ? 45 : 33;   // 팀 별 합계 상한. 2탄 45 = 가장 비싼 조립 세 대(한 대 15성: 하체 2 + 바디 2.5 + 관제 모듈 2.5 + 무기 네 개 8)까지 들어감. 대가는 하중이 맡음(2026-12-23 윤호 "별 합계가 너무 타이트해, 무기를 여러 종류 달기 힘들네")
  const wepMax = r => SIM.wepSlots(BY[r.body] && BY[r.body].stats, BY[r.legs] && BY[r.legs].stats);   // 무기 칸: 바디 장착 자리 + 포탑형이면 캐터필러 차체 자리(캐터필러+포탑형 6칸, 윤호 2026-12-24)
  const starsOf = r => [r.legs, r.body, r.head, ...r.weps.map(w => w.name)].reduce((s, n) => s + (BY[n] ? BY[n].star : 0), 0);
  const AREA0 = 1.31;   // 로리카 바디의 앞면적(맞는 크기의 기준 1). 그림에서 잰 값, docs/BODY-TYPES.md
  const slotNo = (r, w) => w.slot ?? r.weps.indexOf(w);   // 0 오른팔 1 왼팔 2 등 오른쪽 3 등 왼쪽
  function buildOf(r) {
    const boss = lookOf(r); if (boss) r = { ...r, legs: boss.legs, body: boss.body, head: boss.head, weps: boss.weps.map(n => ({ name: n, ammo: '철갑탄' })) };   // 보스는 수치도 보스 부품(boss.json, docs/TRIAL-WIDE.md 6장)
    const L = BY[r.legs], B = BY[r.body], H = BY[r.head], tl = SIM.C.legs[L.type], shs = r.weps.filter(w => isSh(w.name)), sh = shs[0], bodyArea = B.stats.앞면적 && B.bodyType ? B.stats.앞면적 / AREA0 : 1, SHB = SIM.shieldBuild(shs.map(w => BY[w.name].stats), bodyArea, shs.map(w => slotNo(r, w))), cov = sh ? 1 - Math.pow(1 - Math.min(1, SHB.shieldCov), shs.length) : 0;   // 같은 방패라도 덩치가 크면 덮는 몫이 작아짐
      // 방패: 맞는 면적의 일부(맞는면적_몫)를 덮고 나머지 부위는 그만큼 덜 맞음(TRIAL-WIDE 4장)
    return { legs: L.type, body: B.type, weapon: r.weps[0].name, bodyType: B.bodyType, bodyArea, ...SHB, weapons: gunsOf(r).map(w => ({ key: w.name, grade: 3, ammo: w.ammo || '철갑탄', slot: slotNo(r, w) })), ammo: r.weps[0].ammo || '철갑탄',
      extra: 0, headGrade: r.grade || (H.star >= 4.5 ? 5 : H.star >= 1.5 ? 3 : 1), chip: r.chip || CHIP_DEF[H.type] || '카이팅', tall: boss ? r.tall : 0, prefMul: r.prefMul || 1, aimAmmo: r.aimAmmo, stars: starsOf(r), area: sh ? [...tl.area.map(a => a * (1 - cov)), cov] : tl.area,
      headHitMul: H.stats.피탄_계수 || 1, headLead: H.stats.예고_초 || 0, headGauge: H.stats.약점게이지_배율 || 1, coreSensor: H.stats.정면관통_센서피해 || 0, detect: H.stats.탐지_m, senseGrade: H.stats.식별등급, accFall: H.stats.명중감소_m, aps: H.stats.능동방어 ? 1 : 0, ...(r.booster && N3 && N3.on('booster') ? { booster: 1 } : {}), apsReact: H.stats.요격_반응초, apsV: H.stats.요격체_속도, apsAcc: H.stats.요격_명중, apsN: H.stats.요격_충전, sensePen: H.stats.가림뚫기, rangeMul: H.stats.사거리_배율,   // 관제 모듈 형태별 특화(std.json, TRIAL-v0 15장)
      legStat: { load: L.stats.적재, hp: L.stats.내구도, spd: tl.spd * L.stats.속도 / CFG_SPD[L.type], strafe: tl.strafe * (L.stats.횡이동 / CFG_STR[L.type]), armor: L.stats.장갑_mm || Math.round(tl.armor * Math.max(.6, Math.min(1.5, L.stats.적재 / 80))) },   // 하체 장갑도 적재량(등급·크기)에 비례(2026-12-22 윤호: 등급이 높으면 기본 장갑도 두꺼워야)
      bodyStat: SIM.armorStep(B.stats, N3 && N3.all ? N3.mmOf(r, B.stats) : r.armor || 'base'),   // 3탄: 막대 자리 r.plate(옛 저장은 r.armor 세 단계)를 mm로
      headStat: { hp: H.stats.내구도, armor: H.stats.장갑_mm, wt: 5 } };
  }
  const specOf = r => ({ legs: codeLegs(BY[r.legs].type), legsKo: BY[r.legs].type, body: BY[r.body].type, head: 1, equip: r.weps.map((w, i) => ({ key: lookOf(r) ? r.look.weps[i] : w.name, at: w.at || null, ...(w.slot != null ? { slot: w.slot } : {}) })), parts: lookOf(r) ? { legs: r.look.legs, body: r.look.body, head: r.look.head } : { legs: r.legs, body: r.body, head: r.head, ...(boostOf(r) ? { booster: boostOf(r) } : {}) }, legBulk: Math.max(.85, Math.min(1.15, .65 + .4 * (BY[r.legs].stats.적재 / 100))) });   // 하체 크기 = 적재량 비례
  const R_ = (legs, body, head, ...weps) => ({ legs, body, head, weps: weps.map(n => ({ name: n, ammo: '철갑탄' })) });
  if (QS.has('lab')) { ld.remove(); return (await import('./lab.js')).startLab({ RA, BY, P3, buildOf, specOf, partsOf, isSh }); }   // 전투 시험장(lab.html, docs/LAB.md): 조립 화면 대신
  const DEF0 = [R_('랩터', '두정갑', '도깨비', '석궁'), R_('눈사태', '현무', '아르주나', '컬버린'), R_('켄타우로스', '사슬갑옷', '브레이커', '독침', '머스킷')];
  const ENEMIES0 = {
    철벽: { name: '철벽 팀', sub: '캐터필러 · 중장갑 · 대구경', team: [R_('드라카르', '용광로', '파수꾼', '불랑기포'), R_('만리', '벙커', '코요테', '컬버린'), R_('토크', '토치카', '스캐빈저', '클러스터')] },
    돌격: { name: '돌격 팀', sub: '이족 · 경량 · 근접과 소구경', team: [R_('치타', '에어포일', '투견', '케페시', '머스킷'), R_('사마귀', '케찰', '바바야가', '케페시'), R_('피스톤', '칼새', '자이로', '석궁')] },
    속성: { name: '속성 팀', sub: '4족 · 표준 · 화염·빙결·전기', team: [R_('스카라브', '툰드라', '포수', '불화살'), R_('멧돼지', '허니콤', '콰우틀리', '얼음송곳'), R_('하이에나', '모노코크', '사냥개', '쿨롱')] } };
  // 체험판(docs/TRIAL-v0.md 3·4장): 기준 부품 7종. 추천 조립 3대 = 말벌·토치카·파수꾼, 상대 = 서울 3판(순찰조 → 종지기 → 어둑시니)
  const LIVERY = { 판2: 'enemy2', 판3: 'enemy3', 부산10: 'enemy2' };   // 판마다 다른 상대 도색(team-paint.js). 없으면 검붉은색
  const SB = '로리카 바디', SC = '컬버린 대구경 포', SM = '다총열 기관포', LB = '이족 하체', LT = '캐터필러 하체', HL = '정찰 헤드', HA = '중장갑 헤드';
  const BOSS = window.S2 && { legs: '어둑시니 궤도각', body: '어둑시니 흉갑', head: '어둑시니 투구', weps: ['어둑시니 궤도포', '어둑시니 발사구'] };   // models/boss/boss.json
  const G_ = (g, r) => Object.assign(r, { grade: g });   // 상대 머리 판단 단계(1·3·5) 직접 지정
  const DEF = window.S3 ? defTeam() : SLICE ? [R_(LB, SB, HA, SM, SM), R_(LT, SB, HA, SC, window.S2 ? '바이퍼 화학 분사기' : SM), R_(LB, SB, HL, SC, SM)] : DEF0;   // 무기 2개가 기본(2026-12-22 윤호, TRIAL-v0 17장). 2탄 2호기는 포+분사기(윤호 2026-12-23 16:50 "2호기 기본 조립에 넣어 두면 돼", 하중 99/130)
  const DEF2 = [R_(LB, SB, HA, SM, SM), R_(LT, SB, HA, SC, SM), R_(LB, SB, HL, SC, SM)];   // 2탄 예전 추천(분사기 없음). 저장된 팀이 이것 그대로면 새 추천으로
  const DEF1 = [R_(LB, SB, HA, SM), R_(LT, SB, HA, SC), R_(LB, SB, HL, SM)];   // 예전 추천(1개씩). 저장된 팀이 이것 그대로면 새 추천으로 바꿔 줌
  const ENEMIES = SLICE ? {
    판1: { name: STAGE.판1, sub: BRIEF.판1.join(' '), names: ['순찰 1', '순찰 2', '순찰 포수'], team: [G_(1, R_(LB, SB, HL, SM)), G_(1, R_(LB, SB, HL, SM)), G_(1, R_(LB, SB, HL, SC, SC))].map(r => Object.assign(r, { worn: .6 })) },   // TRIAL-v0 14장: 손을 안 대도(궁극기 안 누름) 판1은 대체로 이김 63→89%
    판2: { name: STAGE.판2, sub: BRIEF.판2.join(' '), names: ['종지기 경비', '종지기 포병', '종지기'], team: [R_(LT, SB, HA, SC), R_(LT, SB, HL, SC, SM), G_(1, R_(LT, SB, HA, SC, SC))] },   // TRIAL-v0 7-4 가: 종지기는 머리가 낡음(판2 추천 31→47%)
    판3: { name: STAGE.판3, sub: BRIEF.판3.join(' '), names: ['방패막이', '호위', '어둑시니 기함'], team: [R_(LT, SB, HA, SM, SM), R_(LB, SB, HA, SM, SM), G_(5, R_(LT, SB, HL, SC, SM))] } } : ENEMIES0;
  // 2탄(200×120m): 새 부품을 단 상대. 판마다 하나씩 먼저 보여 줌(docs/TRIAL-WIDE.md 3장)
  if (window.S2) { const LQ = '4족 하체', SR = '4연장 미사일', SH = '팔 방패', T = (k, team) => { ENEMIES[k].team = team; };
    T('판1', [G_(3, R_(LB, SB, HL, SM)), G_(3, R_(LQ, SB, HL, SM)), G_(3, R_(LB, SB, HL, SC, SC))].map(r => Object.assign(r, { worn: .8 })));   // 윤호 2026-12-22 "봇 난이도를 전체적으로 올려도": 낡음 60→80%, 판단 1→3단계. 추천 판1 손 놓기 100→62%, 보통 100→88%(TRIAL-v0 27장)
    T('판2', [R_(LT, '모아이 바디', HA, SC), R_(LQ, SB, HL, SC, SM, SH), G_(1, R_(LT, SB, HA, SC, SR))].map(r => Object.assign(r, { worn: .6 })));   // 2026-12-23 윤호 "보통탄으로 못 뚫을 장갑": 첫 기체는 중장갑 모아이(정면 144mm, 27m 밖 컬버린 철갑이 튕김 → 바이퍼 부식액으로 녹여야 뚫림), 방패는 둘째로   // PR 237(방패·부식 강화) 뒤 다시 맞춤: 추천 보통 68·손 놓기 37%   // 2026-12-23 무작위 출발 자리·순항이 들어가며 판2가 어려워져(추천 보통 73→53%) 낡음 75%로 되돌림(보통 62·손 놓기 36, TRIAL-v0 30장)
    T('판3', [Object.assign(G_(5, R_(LT, SB, HL, SC, SR)), { look: BOSS, chip: '돌격', tall: 14.5 })]); ENEMIES.판3.names = ['어둑시니']; if (N3) N3.foes(ENEMIES, TXT, BRIEF); }
  // 부산(3탄, busan-trial.js): 서울을 되찾으면 이어지는 10개 스테이지. 끄면(&off=busan) 아래 도시 계산이 모두 서울 셋만 있던 때와 같은 값을 냄
  const BU = !!(SLICE && window.S3 && BUSAN); if (BU) Object.assign(ENEMIES, busanFoes(P3, BY, N3));
  const keysOf = c => Object.keys(ENEMIES).filter(k => !SLICE || cityOf(k) === c), DONE = { seoul: 'cleared', busan: 'busan' }, doneOf = c => S[DONE[c]] || 0, freed = c => (S.freed || []).includes(c);   // 도시마다 깬 스테이지 수를 따로 저장
  /** 지금 작전 중인 도시: 마지막에 싸운 도시. 서울을 다 되찾았으면 부산 */
  const cityNow = () => !BU || !freed('seoul') ? 'seoul' : S.op === 'seoul' && doneOf('seoul') < 3 ? 'seoul' : 'busan', nextKey = (c = cityNow()) => { const ks = keysOf(c); return ks[doneOf(c) % ks.length]; };
  /** 작전 지도에서 고른 스테이지(stage-pick.js, 저장 S.at). 이기고 다음 스테이지로 넘어가면(S.enemy가 바뀌면) 고른 것이 풀림. openOf = 들어갈 수 있는가 */
  const openOf = k => { const c = cityOf(k); return freed(c) || keysOf(c).indexOf(k) <= doneOf(c); }, aimKey = (c = cityNow()) => PICK && S.at && S.at === S.enemy && cityOf(S.at) === c && openOf(S.at) ? S.at : nextKey(c);
  // 새 조작(&aim=1)에서 상대가 골라 쏘는 탄종: 판이 오를수록 늘어남. 호위는 판단 5단계(TRIAL-v0 18장)
  if (AIM && SLICE) { const all = ['ap', 'he', 'emp', 'acid', 'fire'], K = { 판1: [['ap'], ['ap'], ['ap']], 판2: [['ap'], ['ap', 'he'], ['ap', 'he']], 판3: [all, all, all] };
    for (const k in K) ENEMIES[k].team.forEach((r, i) => { r.aimAmmo = K[k][i]; }); if (!window.S2) ENEMIES.판3.team[1].grade = 5; }
  const LOADW = window.S2 && /[?&]load=wide/.test(location.search);   // 비교판: 하체별 적재량 격차를 넓힘(std.json 적재_넓게). 이족 80에는 포+기관포(91)가 과적이라 셋째 추천을 4족으로
  if (LOADW && !window.S3) DEF[2] = R_('4족 하체', SB, HL, SC, SM);
  const KEY = LOADW ? 'robotArena.slice2Team.wide.v1' : window.S2 ? TEAM_KEY : SLICE ? 'robotArena.sliceTeam.v2' : 'robotArena.demoTeam.v1';
  let S = null; try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (S && S.base && !window.LOOT) { S.team = S.base; delete S.base; delete S.spare; }   // 노획을 끄고(&loot=0) 열면 노획품을 붙이기 전 편성으로
  // 옛 저장: 관제 모듈 이름이 바뀜(2026-12-22)
  const OLD_HEAD = { '렌즈형 머리': HL, '장갑형 머리': HA };
  if (SLICE && S && Array.isArray(S.team)) for (const r of S.team) if (r && OLD_HEAD[r.head]) r.head = OLD_HEAD[r.head];
  const OLD_BODY = { '콘도르 바디': '알바트로스 바디', '앙코르 바디': '모아이 바디' };   // 이름 확정(2026-12-23 윤호). 3탄에는 같은 이름의 다른 부품이 있어 바꾸지 않음
  if (SLICE && !window.S3 && S && Array.isArray(S.team)) for (const r of S.team) if (r && OLD_BODY[r.body]) r.body = OLD_BODY[r.body];
  // 포탑형 바디는 팔이 없어 휘두르는 무기를 못 닮(전투 계산 noSwing). 달려 있으면 같은 자리의 유압 브레이커로 바꿔 둠: 유형이 나뉘기 전에 저장한 팀, 설계도, 바디를 갈아 끼울 때. 돌려주는 값 = 바꿨는지
  const HB = '유압 브레이커';
  const noSwing = (r, n) => !!(window.S2 && BY[r.body] && (SIM.C.bodyType[BY[r.body].bodyType] || {}).noSwing && BY[n] && BY[n].family === '근접' && !BY[n].stats.미는힘 || window.S2 && BY[r.body] && N3 && N3.two(BY[n]) && !(SIM.C.bodyType[BY[r.body].bodyType] || {}).arm);   // 유압 브레이커는 휘두르지 않고 앞으로 밀어 치므로 포탑형도 닮
  // 부품을 한 개씩 셀 때는(part-store.js) 남은 유압 브레이커가 없으면 그 무기를 떼어 둠. 돌려주는 값 = 바꿨으면 true, 뗀 것이 있으면 'off'
  const COUNT = SLICE && FLOW_ON && storeOn(); let hbLeft = () => 9;
  const fixType = r => { let n = 0, off = 0; if (r && Array.isArray(r.weps)) for (const w of [...r.weps]) if (noSwing(r, w.name)) { n++; delete w.u; if (n - off > hbLeft() && r.weps.some(x => x !== w && !isSh(x.name))) { r.weps.splice(r.weps.indexOf(w), 1); off++; } else { w.name = BY[HB] ? HB : SM; w.ammo = '철갑탄'; } } if (N3) N3.hands(r, BY, wepMax(r)); return off ? 'off' : n > 0; };
  if (S && N3) { for (const t of [S.team, S.base]) if (Array.isArray(t)) t.forEach(r => N3.mend(r, BY)); if (Array.isArray(S.spare)) S.spare = S.spare.filter(x => BY[x.name]); }
  if (S && Array.isArray(S.team)) S.team.forEach(r => r && BY[r.body] && BY[r.legs] && fixType(r));
  const ok = r => r && BY[r.legs] && BY[r.body] && BY[r.head] && r.weps && r.weps.length && r.weps.every(w => BY[w.name]);
  // 체험판 전장: 실제 지도 서울 청계천(80×24). 주소에 &map=city 를 붙이면 예전 서울 도심(40×8.4)으로 비교
  if (!S || !Array.isArray(S.team) || S.team.length !== 3 || !S.team.every(ok)) S = { team: DEF.map(r => JSON.parse(JSON.stringify(r))), cur: 0, enemy: SLICE ? '판1' : '철벽', map: SLICE ? 'city' : 'dome' };
  if (SLICE && !window.S3 && (JSON.stringify(S.team) === JSON.stringify(DEF1) || window.S2 && JSON.stringify(S.team) === JSON.stringify(DEF2))) S.team = DEF.map(r => JSON.parse(JSON.stringify(r)));
  if (!ENEMIES[S.enemy]) S.enemy = Object.keys(ENEMIES)[0];
  if (!RA.MAPS3[S.map]) S.map = 'dome';
  // 저장할 때마다 자리에 부품 번호를 채움(part-store.js). 전투 중 예비 칸(loot.js)은 번호를 스스로 들고 다니므로 raw로 그대로 적음
  let LEFT = null, WAS = null; const left = () => LEFT || (LEFT = freeParts(S));
  const save = raw => { if (COUNT && raw !== true) { bindParts(S, { was: WAS, item: lootItem }); WAS = JSON.parse(JSON.stringify(S.team)); } LEFT = null; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  /** 회수한 부품을 조립 화면에서 뗐을 때 예비 칸에 넣을 모양(loot.js keepOf와 같음) */
  const lootItem = (r, s) => { const b = buildOf(r), part = s.part !== 'weapon' ? s.part : isSh(s.name) ? 'shield' : ['weapon', 'weapon2', 'weapon3', 'weapon4', 'weapon5', 'weapon6'][s.i], max = SIM.makeBot(b, 0, 1).max[part] || 1; return { part, name: s.name, hp: max, max, src: { asm: JSON.parse(JSON.stringify(r)), spec: specOf(r), team: 'A' } }; };
  if (COUNT) { startParts(S); bindParts(S, { grant: true }); save(); hbLeft = () => (left().get(HB) || []).length; }
  /** 조립 화면 목록 새로 고치기: 상자에서 새 부품을 얻었으면 넣고, 그 그림을 다시 찍게 함 */
  const restock = () => { if (!window.S3 || !N3) return; const L = N3.mine(P3.std, [...S.team, ...(S.base || [])]), add = L.some(p => !P3.list.includes(p)); P3.list = L; if (add && booted) picsOk = false; };
  if (window.S3 && N3) P3.list = N3.mine(P3.std, [...S.team, ...(S.base || [])]);
  ld.textContent = '기체 불러오는 중…'; await P3.need(partsOf(S.team[S.cur]));

  // ── 화면 ──
  const G = document.createElement('div'); G.id = 'garage';
  G.innerHTML = `<div class="g-top"><h1>${SLICE ? '기체 <b>조립</b>' : '조립 <b>공방</b>'}</h1><div class="tabs" id="gTabs"></div>${SLICE ? '<div id="gCap"></div>' : ''}<button class="home" id="gHome">첫 화면</button></div>
<div class="g-body"><div class="g-view"><canvas id="gcv"></canvas><div class="g-name" id="gName"></div>${SLICE ? '<svg id="gLines" aria-hidden="true"></svg><div id="gCo"></div>' : ''}<div class="g-stats" id="gStats"></div></div>
<div class="g-side" id="gSideBox"><div class="g-ptabs" id="gPT"></div>${SLICE ? '<div id="gHint"><b>끌어서 붙이기</b> 카드를 기체 위로 · <b>끌어서 떼기</b> 붙은 무기를 기체 밖으로</div>' : ''}<div class="g-equip" id="gEq"></div><div class="g-list" id="gList"></div>${SLICE ? '<div id="gDet"></div>' : ''}</div></div>
<div class="g-bot">${SLICE ? '<div id="gScout"></div>' : '<div class="grp"><span class="lab">상대</span><span id="gEn" class="grp"></span></div>'}<div class="grp"><span class="lab">경기장</span><span id="gMap" class="grp"></span></div><span class="msg" id="gMsg"></span><div class="grp"><button id="gAsm" title="하체부터 소켓 축을 따라 결합하는 조립 연출(약 5초)">기체 확정</button><button id="gSave" title="지금 기체를 설계도 파일로 저장">설계도 저장</button><button id="gLoad" title="설계도 파일 불러오기">불러오기</button><input type="file" id="gFile" accept=".json,application/json" hidden></div><button class="go" id="gGo">출격</button></div><button id="gSkip" style="position:fixed;right:18px;top:64px;display:none;min-height:40px;padding:0 16px;border:1px solid #f2b134;border-radius:4px;background:#0a1422d0;color:#f2b134;z-index:4">건너뛰기 ▶</button>`;
  document.body.appendChild(G);
  const $ = id => document.getElementById(id);
  const NM = i => callOf(S, i), JO = (i, p) => window.JO3(NM(i), p);   // 지은 이름, 없으면 'N호'(nick.js)
  $('gHome').onclick = () => { if (FLOW) return FLOW.go('lobby'); if (SLICE) return title(); if (window.RA_CLIENT) window.RA_CLIENT.home(); else location.href = '../index.html'; };
  // 로비·월드맵까지 한 흐름(flow.js). 조립 화면은 그 뒤에 그대로 살아 있음
  const FLOW = SLICE && FLOW_ON ? makeFlow({ on: {
    lobby() { save(); FLOW.open('lobby', lobbyOpt()); bgm('slice_hangar'); },
    store(part) { save(); FLOW.open('store', { part }); bgm('slice_hangar'); },   // 보관함(storage.html). part = 먼저 펼칠 부위
    supply(chip) { save(); FLOW.open('supply', { chip }); bgm('slice_hangar'); }, back() { FLOW.close(); boxBtn(); },   // 회수 상자 열기(supply.html). back = 승리 화면 위에서 열었을 때 그 화면으로
    map(fresh) { save(); FLOW.open('map', { done: (S.freed || []).filter(c => BU || c === 'seoul'), fresh, next: BU ? { seoul: nextOp('seoul'), busan: nextOp('busan') } : nextOp(), tod: mapRow }); bgm('slice_map'); },
    async hangar(part) { restock(); if (!booted) await boot(true); else if (!picsOk) { FLOW.hush(); await LS.show(); await LS.to(.05, '조립 화면을 여는 중'); bootFast = true; bootSkip = false; await pics(); } try { const c = JSON.parse(localStorage.getItem(KEY)).cur; if (S.team[c]) S.cur = c; } catch (e) {} if (window.S3) S.enemy = aimKey(); if (COUNT) save(); FLOW.close(); if (part) ptab = part; renderAll(); if (LS) LS.hide(); bgm('slice_hangar'); firstHelp(); },   // 로비에서 보던 기체 그대로
    // 작전 투입: 다음에 싸울 판으로. 서울을 다 되찾은 뒤면 첫 판부터 다시
    async sortie(city) {
      if (!booted) { await boot('sortie'); LS.hide(); }
      const c = BU && city === 'busan' && freed('seoul') ? 'busan' : 'seoul', at = aimKey(c); if (doneOf(c) >= keysOf(c).length) S[DONE[c]] = 0; S.op = c; S.enemy = at; save(); renderAll();
      if ($('gGo').disabled) return FLOW.go('hangar');
      FLOW.curtain(''); $('gGo').click(); const t0 = performance.now();
      (function wait() { if ($('b3d').classList.contains('open')) return FLOW.close(); if ($('gOver') || performance.now() - t0 > 60000 || (!$('gGo').disabled && performance.now() - t0 > 1500)) return FLOW.close(); requestAnimationFrame(wait); })(); } } }) : null;
  if (FLOW) $('gHome').textContent = '로비';
  // 3탄은 결과가 어떻든 로비로 돌아옴(2026-12-25 윤호 "승리/패배 결과 → 로비 복귀"). 로비를 먼저 띄우고, 가려진 조립 화면은 그 뒤에 맞춤
  const LOOP = !!(FLOW && window.S3), nextOp = c => window.S3 ? ENEMIES[aimKey(c)].name : '';
  // 작전 지도 브리핑의 출격 단추 위: 스테이지 고르기(서울)와 전투 시간대
  function mapRow(doc, c) {
    const time = k => todEl(doc, S, k, () => save()), city = BU && c === 'busan' ? 'busan' : 'seoul'; if (!PICK || c !== 'seoul') return time(nextKey(city));
    const B = BOX ? GACHA3.BOXES : {}, got = BOX ? GACHA3.box().first : {};
    return stageEl(doc, keysOf('seoul').map(k => ({ k, name: ENEMIES[k].name, open: openOf(k), box: B[k] ? got[k] ? B[k].again : B[k].first : 0 })), aimKey('seoul'), k => { S.at = S.enemy = k; save(); }, time);
  }
  const lobbyOpt = () => ({ key: JSON.stringify([S.team, S.cleared, S.freed, S.scars, S.nicks, S.busan, cityNow(), nextOp()]), next: nextOp(), city: cityNow() });
  const toLobby = () => { FLOW.go('lobby'); RA.close3D(); setTimeout(renderAll, 60); };
  /** 전투가 끝난 기체마다 부품별 남은 내구도(0~1)를 적어 둠: 로비 기체에 그을음과 '수리 중'으로 보임. 겉모습 전용이고 다음 출격은 온전하게 시작 */
  const scarsOf = my => my.map(m => { const max = SIM.makeBot(m.build, 0, 1).max, r = m.asm, v = p => { const x = max[p] ? Math.max(0, Math.min(1, ((m.hp || max)[p] ?? max[p]) / max[p])) : 1; return Math.round(x * 100) / 100; };
    return { legs: [r.legs, v('legs')], body: [r.body, m.dead ? 0 : v('body')], head: [r.head, v('head')], weps: r.weps.map((w, i) => [w.name, v(isSh(w.name) ? 'shield' : 'weapon' + (i ? i + 1 : ''))]) }; });
  // 격납고 첫 방문 안내 세 줄(TRIAL-v0 9-2): 한 번만, 아무 곳이나 누르면 닫힘(누른 것은 그대로 먹힘)
  function firstHelp() {
    if (SG && SG.guide) return SG.guide.start();   // 2탄은 한 번에 하나씩 짚어 주는 안내(garage-guide.js)
    const hk = AIM ? 'helpedAim' : 'helped'; if (S[hk]) return; S[hk] = 1; save();
    const d = document.createElement('div'); d.id = 'gHelp'; d.innerHTML = AIM ? TXT.help.map(t => `<p>${t}</p>`).join('') + '<small>화면을 누르면 닫힙니다</small>' : '<p>기체 세 대가 출격 대기 중입니다. 추천 조립이라 <b>바로 출격해도 됩니다.</b></p><p>부품 카드를 기체에 끌어 놓으면 바뀝니다. <b>하중 막대가 빨개지면</b> 하체가 버티지 못합니다.</p><p>지면 <b>패배 원인</b>이 나옵니다. 가리킨 칸을 바꿔 다시 출격하세요.</p><small>화면을 누르면 닫힙니다</small>'; document.body.appendChild(d);
    const off = () => { d.remove(); removeEventListener('pointerdown', off, true); removeEventListener('keydown', off, true); }; setTimeout(() => { addEventListener('pointerdown', off, true); addEventListener('keydown', off, true); }, 0);
  }
  // 체험판 첫 화면: 제목·한 줄 배경·시작 (뒤에 조립 화면이 흐리게 보임)
  let reel = null;   // 제목 화면 예고편을 켜는 함수(부품을 받은 뒤 정해짐)
  let heat = null;   // 조립하는 동안 전투 화면을 미리 준비하는 함수(아래에서 정해짐)
  /* 3탄 불러오기(2026-12-25 윤호 "로딩이 너무 길어"): 시작을 누르면 로비만 열고, 조립 화면과 전투 준비는 로비·작전 지도를 보는 동안 뒤에서 조금씩 함.
     전에는 셋을 모두 끝낸 뒤에야 로비가 나왔음. 준비가 덜 됐을 때 조립·출격을 누르면 남은 만큼만 불러오기 화면이나 출격 막대로 기다림.
     뒤에서 재질을 못 만드는 컴퓨터(RA.slowGL3)와 폰은 화면이 굳거나 기억 공간이 모자라므로 미리 하지 않고 필요할 때 함 */
  const LS = PREP3 ? loadScreen() : null, PHONE = matchMedia('(pointer:coarse)').matches; let booted = !PREP3, bootRun = null, bootFast = false, bootSkip = false, picsOk = !PREP3 || QS.has('notitle'), bootGo = null;   // bootSkip = 바로 출격: 조립 화면에만 쓰는 부품 그림은 나중에
  const bootWait = new Promise(r => { bootGo = r; }); let bootDone = null; const bootEnd = new Promise(r => { bootDone = r; });
  const calmBg = () => !PHONE && !RA.slowGL3(), nextFrame = () => new Promise(r => { const t = setTimeout(r, 100); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
  // 조립 화면 열기. fast = 사람이 기다리는 중: 불러오기 화면을 덮고 쉬지 않고 끝냄('sortie'면 출격에 필요한 것만)
  async function boot(fast) { if (fast) { bootFast = true; bootSkip = fast === 'sortie'; if (!booted) { if (FLOW) FLOW.hush(); await LS.show(); await LS.to(.05, bootSkip ? '출격 준비 중' : '조립 화면을 여는 중'); } } if (!bootRun) { bootRun = bootEnd.then(() => { booted = true; }); bootGo(); } await bootRun; if (fast) await LS.to(1, '준비 끝'); }
  let bgOn = false;
  async function background() {
    if (bgOn || !calmBg()) return; bgOn = true;
    for (let i = 0; !FLOW.lobbyUp; i++) { if (i > 600 || FLOW.at !== 'lobby') return; await new Promise(r => setTimeout(r, 100)); }   // 로비가 나머지 그림까지 다 채운 뒤에 시작
    await new Promise(r => setTimeout(r, 200)); bootSkip = true; await boot(false); if (FLOW.at !== 'curtain' && !/[?&]heat=0/.test(location.search)) await heat(0);   // 오래 걸리는 전투부터, 조립 화면의 부품 그림은 그다음
    if (!picsOk && FLOW.at && FLOW.at !== 'curtain') { bootSkip = false; await pics(); }
  }
  async function openGarage() { await boot(true); LS.hide(); }
  function title() {
    let t = $('gTitle'); if (!t) { t = document.createElement('div'); t.id = 'gTitle'; document.body.appendChild(t); }
    const city = cityNow(), n = doneOf(city), ks = keysOf(city), all = n >= ks.length, past = city === 'busan' ? keysOf('seoul') : [];
    t.innerHTML = `<div class="em">${Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--dx:${((i * 53) % 120) - 60}px;animation-duration:${6 + (i * 7) % 9}s;animation-delay:-${(i * 13) % 14}s;transform:scale(${.5 + (i % 4) * .25})"></i>`).join('')}</div>
<span class="tag">AI 점령 구역, ${city === 'busan' ? '부산 해안' : '서울 도심'}</span>
<div class="tbox"><h1>로봇 <b>투기장</b></h1><p class="eng">RECLAIM · ${city === 'busan' ? 'BUSAN' : 'SEOUL'}</p><div class="line"></div>
<p class="lore">점령 AI '보수'에게 빼앗긴 ${city === 'busan' ? '부산을' : '서울을'} 직접 조립한 기체 3대로 되찾는다.</p>
<button class="mn go" id="gStart">${n ? (all ? '처음부터 다시' : '이어서 하기: ' + ENEMIES[ks[n]].name) : '출격 준비'}<small>ENTER</small></button>
<button class="mn" id="gPick">스테이지 고르기<small>1 · 2 · 3</small></button>
<div class="sub2${past.length ? ' many' : ''}" id="gPicks">${past.map(k => `<button data-k="${k}" class="done">${ENEMIES[k].name}</button>`).join('')}${ks.map((k, i) => `<button data-k="${k}" class="${i < n ? 'done' : i === Math.min(n, ks.length - 1) ? 'now' : ''}" ${i > n ? 'disabled' : ''}>${i > n ? '🔒 ' : ''}${ENEMIES[k].name}</button>`).join('')}</div>
<button class="mn" id="gSet">소리 ${window.SND && SND.on === false ? '끔' : '켬'}<small>설정</small></button></div>
<span class="foot">${/Firefox/.test(navigator.userAgent) ? '파이어폭스에서는 첫 출격 준비가 오래 걸립니다. 크롬이나 엣지를 권장합니다' : `체험판: ${BU ? '서울과 부산을' : '서울을'} 되찾는 ${Object.keys(ENEMIES).length}개 스테이지`}</span><span class="ver">${window.S3 ? buildTag() : 'DEMO v0.3'}</span>${window.S3 && IOS3.tip ? `<p class="iosTip">${IOS3.tip}</p>` : ''}`;
    if (PREP3 && !/[?&]reel=0/.test(location.search) && !matchMedia('(prefers-reduced-motion:reduce)').matches && innerWidth > innerHeight) {   // 3탄 제목 배경: 게임 장면을 미리 찍은 영상(tools/title-video). 실시간 예고편과 달리 그래픽카드 준비가 필요 없음. 못 틀면 그림 그대로
      const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, autoplay: true, src: 'scenes/v3/title.mp4' }); v.id = 'gTitleV'; v.setAttribute('aria-hidden', 'true'); v.onplaying = () => v.classList.add('on'); $('gcv').parentNode.append(v); v.play().catch(() => {}); }
    t.classList.add('on'); document.body.classList.add('titleOn');
    const close = async start => { if (PREP3 && !booted) { if (LS.on) return; removeEventListener('keydown', key); if (start === true && FLOW) { STORY.once('open'); FLOW.go('lobby'); background(); } else await openGarage(); } else if (PREP3 && start === true && FLOW) { STORY.once('open'); FLOW.go('lobby'); }   // 첫 시작이면 오프닝이 로비를 덮고, 그동안 로비와 전투를 준비함
      { const v = $('gTitleV'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); } } window.REEL3 && REEL3.stop(); t.classList.remove('on'); document.body.classList.remove('titleOn'); removeEventListener('keydown', key); yaw = YAW0; pitch = .1; dist = fitD; if (FLOW && start === true) { if (!PREP3) FLOW.go('lobby'); } else { bgm('slice_hangar'); firstHelp(); } if (heat && !PREP3) heat(); };
    const key = e => { if (STORY.on) return; if (e.key === 'Enter') { e.preventDefault(); $('gStart').click(); } else if (/^[1-3]$/.test(e.key)) { const b = t.querySelectorAll('#gPicks button')[+e.key - 1]; if (b && !b.disabled) b.click(); } };
    if (reel) reel();
    if (window.SND && SND.warm) SND.warm(['ui.start', 'ui.click'], ['slice_title', 'slice_hangar']);
    addEventListener('keydown', key); if (window.SND && SND.ctx) bgm('slice_title'); else addEventListener('pointerdown', () => { if (document.body.classList.contains('titleOn')) bgm('slice_title'); }, { once: true });
    $('gStart').onclick = () => { try { window.SND && (SND.init(), SND.play('ui.start')); } catch (e) {} if (all) { S[DONE[city]] = 0; S.enemy = ks[0]; save(); if (!PREP3 || booted) renderAll(); } close(true); };
    $('gPick').onclick = () => $('gPicks').classList.toggle('on');
    t.querySelectorAll('#gPicks button').forEach(b => b.onclick = () => { S.enemy = b.dataset.k; S.op = cityOf(S.enemy); save(); if (!PREP3 || booted) renderAll(); close(); });
    if (N3 && window.S3) { const b = document.createElement('button'); b.className = 'mn'; b.id = 'gNew'; b.innerHTML = '새 기능 켜고 끄기<small>시험판</small>'; b.onclick = N3.panel; $('gSet').after(b); }
    if (STORY.enabled) { STORY.warm('open'); const b = document.createElement('button'); b.className = 'mn'; b.id = 'gStory'; b.innerHTML = '오프닝 다시 보기<small>27초</small>'; b.onclick = () => STORY.play('open').then(() => { if (document.body.classList.contains('titleOn')) bgm('slice_title'); }); $('gSet').before(b); }
    $('gSet').onclick = () => { if (window.SND) { const on = SND.on === false; if (SND.master) SND.setOn(on); else { SND.on = on; try { localStorage.setItem('ra_snd', JSON.stringify({ on, vol: SND.vol })); } catch (e) {} } } $('gSet').firstChild.textContent = '소리 ' + (window.SND && SND.on === false ? '끔' : '켬'); };
  }


  // 3D 미리보기
  const cv = $('gcv'), ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); ren.setPixelRatio(Math.min(devicePixelRatio, 2) * UZ());
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const kl = new T.DirectionalLight(0xffffff, 2.4); kl.position.set(-5, 8, 6); const rl = new T.DirectionalLight(0x9fc4ff, 1.6); rl.position.set(5, 3, -7);
  sc.add(kl, rl, new T.AmbientLight(0xffffff, .55));
  for (const l of sc.children) l.layers.enableAll();
  const disk = new T.Mesh(new T.CircleGeometry(2.4, 48), new T.MeshBasicMaterial({ color: 0x10305e, transparent: true, opacity: .35 })); disk.rotation.x = -Math.PI / 2; sc.add(disk);
  const grid = new T.PolarGridHelper(2.6, 16, 5, 64, 0x3f7fa8, 0x1e4466); grid.position.y = .004; sc.add(grid);
  cam.layers.enableAll();
  if (SLICE) disk.visible = grid.visible = false;
  let env = PREP3 && !/[?&]notitle/.test(location.search) ? null : RA.envFor3(ren);   // 3탄은 시작을 누른 뒤에 구움(제목이 빨리 뜨고 안 굳음)
  const YAW0 = .62;   // 격납고에서 기체를 보는 각(빈 왼쪽 자리가 보이게)
  var SG = null;   // 체험판 격납고 화면(garage-slice.js)
  let robot = null, yaw = -.9, pitch = .12, dist = 9.5, auto = true, camY = 1.75, fitD = 9.5;
  const pts = new Map();
  // 무기 자유 배치: 붙은 무기를 눌러 끌면 바디 표면 어디든(누른 지점과 그 면의 방향) 옮겨 붙음. 빈 곳을 끌면 돌려 보기
  const ray = new T.Raycaster(); ray.layers.enableAll(); let wdrag = null;
  const ndc = e => { const r = cv.getBoundingClientRect(); return new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); };
  const hitOf = (e, test) => { if (!robot) return null; ray.setFromCamera(ndc(e), cam); const ms = []; robot.mirror.traverse(o => { if (o.isMesh && !o.userData.outline && !o.userData.collar && o.visible && test(o)) ms.push(o); }); return ray.intersectObjects(ms, false)[0] || null; };
  const slotOf = o => { while (o && o.userData.glbSlot == null) o = o.parent; return o ? o.userData.glbSlot : null; };
  // 붙은 무기를 기체 밖(빈 곳이나 부품 목록)에 놓으면 떼어 냄. 무기는 커서를 따라오고, 놓기 전에 어떻게 되는지 글로 보여 줌
  const offTag = document.createElement('div'); offTag.id = 'gOff'; offTag.innerHTML = '<img alt=""><b></b>'; document.body.appendChild(offTag);
  const wEnd = () => { wdrag = null; cv.style.cursor = ''; offTag.className = ''; document.body.classList.remove('gOffOn'); if (SG && SG.mu) SG.mu.drop(); };
  function wMove(e) {
    const gn = robot && robot.guns[wdrag.i], r = S.team[S.cur], w = r.weps[wdrag.i]; if (!gn || !w) return;
    if (!wdrag.on) { if (Math.hypot(e.clientX - wdrag.x, e.clientY - wdrag.y) < 8) return; wdrag.on = true; if (SG && SG.mu) SG.mu.hold(BY[w.name], wdrag.i); wdrag.z = gn.g.getWorldPosition(new T.Vector3()).project(cam).z; offTag.firstChild.src = thumbOf(w.name); }
    const oe = document.elementFromPoint(e.clientX, e.clientY), over = oe === cv || !!(oe && oe.closest('#gSlots')), own = o => { const q = slotOf(o); return q != null && q !== qOf(r, wdrag.i); };
    const h = over && hitOf(e, o => slotOf(o) === 0), par = gn.g.parent; par.updateMatrixWorld(true);
    const tk = SG && SG.mu ? SG.mu.aimAt(e.clientX, e.clientY, 64) : null; wdrag.k = tk ? tk.k : null;   // 다른 자리 가까이: 그 자리로 달라붙음
    if (tk) wdrag.at = null;   // 자리로 끌려가는 움직임은 garage-mount.js magnet()
    else if (h) { const p = par.worldToLocal(h.point.clone()), n = h.face.normal.clone().transformDirection(h.object.matrixWorld).transformDirection(new T.Matrix4().copy(par.matrixWorld).invert()).normalize();
      wdrag.at = { p: p.toArray().map(x => +x.toFixed(4)), n: n.toArray().map(x => +x.toFixed(4)), rot: 0 }; gn.g.position.copy(p).addScaledVector(n, .15); }
    else { const q = ndc(e); wdrag.at = null; gn.g.position.copy(par.worldToLocal(new T.Vector3(q.x, q.y, wdrag.z).unproject(cam))); }
    wdrag.off = !tk && !h && !(over && hitOf(e, own));   // 머리·하체 위는 '밖'이 아님: 놓으면 제자리로
    const last = !isSh(w.name) && gunsOf(r).length < 2, z = UZ();
    offTag.className = 'on' + (wdrag.off ? last ? ' no' : ' off' : '') + (over ? '' : ' far'); document.body.classList.toggle('gOffOn', wdrag.off && !last);
    offTag.lastChild.textContent = tk ? `${SLOT[tk.k]}${tk.i >= 0 ? ' 무기와 자리 바꾸기' : '로 옮기기'}` : h ? '여기로 옮겨 달기' : !wdrag.off ? '놓으면 제자리로' : last ? '마지막 무기는 뗄 수 없습니다' : '여기 놓으면 떼어 냄';
    offTag.style.transform = `translate(${Math.min(innerWidth / z - offTag.offsetWidth - 8, Math.max(8, e.clientX / z - offTag.offsetWidth / 2))}px,${Math.max(8, e.clientY / z - offTag.offsetHeight - 26)}px)`;
  }
  cv.addEventListener('pointerdown', e => {
    if (wdrag) return;
    cv.setPointerCapture(e.pointerId); auto = false;
    const gunHit = (dx, dy) => hitOf({ clientX: e.clientX + dx, clientY: e.clientY + dy }, o => { const q = slotOf(o); return q === 2 || q >= 4; });
    let h = gunHit(0, 0); if (!h && e.pointerType === 'touch') for (const [x, y] of [[-14, 0], [14, 0], [0, -14], [0, 14]]) if (h = gunHit(x, y)) break;   // 손가락은 굵어서 조금 빗나가도 잡힘
    if (h) { const q = slotOf(h.object); wdrag = { i: q === 2 ? 0 : q === 4 ? S.team[S.cur].weps.findIndex(w => isSh(w.name)) : q - 4, at: null, id: e.pointerId, x: e.clientX, y: e.clientY }; cv.style.cursor = 'grabbing'; return; }
    pts.set(e.pointerId, [e.clientX, e.clientY]);
  });
  cv.addEventListener('touchstart', e => { if (wdrag) e.preventDefault(); }, { passive: false });   // 무기를 잡았을 때만 화면 밀기를 막음(다른 곳은 그대로 스크롤)
  cv.addEventListener('pointermove', e => {
    if (wdrag) { if (e.pointerId === wdrag.id) wMove(e); return; }
    const p = pts.get(e.pointerId); if (!p) return; yaw -= (e.clientX - p[0]) * .01; pitch = Math.max(-.2, Math.min(1, pitch + (e.clientY - p[1]) * .006)); pts.set(e.pointerId, [e.clientX, e.clientY]); });
  const up = e => {
    pts.delete(e.pointerId); if (!wdrag || e.pointerId !== wdrag.id) return;
    const d = wdrag, r = S.team[S.cur], w = r.weps[d.i]; wEnd(); if (!d.on) return;
    if (e.type === 'pointerup' && w) { if (d.k != null) { SG.mu.move(r, d.i, d.k); shLast(r); save(); BOUNCE = { kind: 'w', i: r.weps.indexOf(w) }; } else if (d.at && !(N3 && N3.two(BY[w.name]))) { w.at = d.at; save(); if (FEEL) BOUNCE = { kind: 'w', i: d.i }; else SND3('asm.clamp'); } else if (d.off && (isSh(w.name) || gunsOf(r).length > 1)) { if (SG && SG.mu) fixSlots(r); r.weps.splice(d.i, 1); save(); if (FEEL) FEEL.off(); else SND3('asm.bolt'); } }
    shown = null; renderAll();
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const bgm = k => { if (!SLICE || !window.SND || STORY.busy(k)) return; try { SND.init(); SND.music(k); } catch (e) {} };   // 체험판 배경 음악(sound-map의 slice_*·seoul_*). 브라우저는 한 번 누른 뒤에만 소리를 냄
  const SND3 = (k, o) => { try { window.SND && SND.play(k, o); } catch (e) {} };
  // 체험판 버튼 소리: 따로 소리가 없는 버튼만(장착·보급 카드·제목 출격·전투 명령은 자기 소리가 있음)
  if (SLICE) document.addEventListener('click', e => { const b = e.isTrusted !== false && e.target.closest && e.target.closest('button'); if (!b || b.disabled || b.id === 'gStart' || b.id === 'gFire' || b.matches('.eq,.sw,[data-b],[data-o3],[data-tac],#b3ult') || b.closest('#b3pit')) return;
    if (window.SND) SND.init(); SND3(b.id === 'gGo' || b.dataset.a === 'sortie' || b.dataset.a === 'retry' ? 'ui.confirm' : b.dataset.a === 'garage' || b.id === 'b3close' ? 'ui.back' : 'ui.click'); }, true);
  cv.addEventListener('wheel', e => { e.preventDefault(); dist = Math.max(fitD * .5, Math.min(fitD * 1.7, dist * 1.08 ** Math.sign(e.deltaY))); }, { passive: false });
  function showRobot() {
    if (DIAL) DIAL.strip();
    if (typeof ASMG !== "undefined" && ASMG) { ASMG = null; $("gSkip").style.display = "none"; $("gAsm").disabled = false; }
    if (robot) { sc.remove(robot.mirror); robot.mirror.traverse(o => { if (o.isMesh && o.material && o.userData.glbSlot != null) o.material.dispose(); }); }
    RA.P3.env = env; RA.P3.toon = false; robot = RA.makeRobot3D({ ...specOf(S.team[S.cur]), team: 'A' }); RA.P3.env = null; RA.P3.toon = true; robot.bd0 = robot.bd.g.position.y;
    sc.add(robot.mirror);
    // 기체 전체가 보이게: 키에 맞춰 바라보는 높이·거리(아래 능력치 카드에 하체가 가리지 않게 조금 위로 올려 보이게)
    { robot.mirror.updateMatrixWorld(true); const bx = new T.Box3(); robot.mirror.traverse(o => { if (o.isMesh && o.visible && !o.userData.outline) bx.expandByObject(o); });
      if (!bx.isEmpty()) { const h = bx.max.y - Math.max(0, bx.min.y); const nd = Math.max(8.6, h * 2.58);   /* 거리는 하체 종류와 상관없이 거의 같게: 덩치 큰 하체일수록 화면을 더 채움(2026-12-25). 키 큰 이족만 날개가 안 잘리게 조금 물러남. 넓은 기체가 이름표에 가리는 것은 garage-slice.js가 이름표를 바깥으로 밀어 막음 */ camY = Math.max(1, h * .385); dist *= nd / fitD; fitD = nd;   /* 늘 새 거리에 맞춤: 차이가 작을 때 옛 거리를 두면 앞서 본 기체·모델 도착 순서에 따라 같은 기체가 다른 크기로 보임 */ } }
    if (SG) SG.onRobot(robot); if (FIRE) FIRE.tint(robot, gunList());
    BNC = null; if (BOUNCE) { startBounce(BOUNCE); BOUNCE = null; }   // 꽂히는 동안 되돌리기로 기체가 바뀌면 옛 연출은 버림(사라진 무기를 찾다 멈추던 것)
  }
  // 부품을 바꿀 때 손맛: 위에서 내려앉아(0.12초) 눌렸다 튀어 오르는 0.15초 탄성 바운스 + 결합 지점 스파크 + 철컥 소리
  let BOUNCE = null, BNC = null;
  // 2탄 손맛(garage-feel.js): 꽂히는 시간 0.15초, 닿으면 기체가 움찔하고 용접 불꽃. 느린 기기(화질 낮음)는 불꽃 수만 줄임
  const lowQ = () => { try { const q = JSON.parse(localStorage.getItem('robotArena.q3') || 'null'); if (q && q.lv >= 3) return true; } catch (e) {} return ren.getPixelRatio() < Math.min(devicePixelRatio, 2) * UZ() - .1; };
  const FEEL = window.S2 ? garageFeel({ T, sc, cam, snd: SND3, lite: lowQ }) : null, HITT = FEEL ? .15 : .12, FAR = FEEL ? { legs: .5, body: .7, head: .7, w: .75 } : null; if (FEEL) window.__feel = FEEL;
  // 탄종 색·시험 사격(2탄). 발사 효과는 단추를 처음 누를 때 만듦
  let armUp = null;
  const FIRE = FEEL ? garageFire({ T, sc, cam, snd: SND3, feel: FEEL, lite: lowQ }) : null, gunList = () => S.team[S.cur].weps.map(w => ({ fam: isSh(w.name) ? '방패' : BY[w.name].family, ammo: w.ammo })); if (FIRE) window.__fire = FIRE;
  let SKT = null;   // 끼울 때 튀는 불똥(spark-kit.js): 처음 쓸 때 만듦
  function sparks(at, n = 26) {
    if (!SKT) { SKT = makeSparks(T, { n: 120 }); SKT.mesh.layers.enableAll(); sc.add(SKT.mesh); }
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = .6 + Math.random() * 2.6; SKT.emit(at, { x: Math.cos(a) * u, y: 1 + Math.random() * 2.4, z: Math.sin(a) * u }, { life: .25 + Math.random() * .4, w: .006, g: 9 }); }
  }
  const tickSparks = dt => { if (SKT) SKT.tick(dt); };
  function startBounce(b) {
    const R = robot; let o = null, ax = new T.Vector3(0, 1, 0), h = .45;
    if (b.kind === 'legs') { o = R.mirror; h = .3; } else if (b.kind === 'body') o = null; else if (b.kind === 'head') o = R.hd;
    else if (b.kind === 'w') { const w = (R.asmW || []).find(x => x.i === b.i), gn = R.guns[b.i]; if (!gn) return; o = gn.g; if (w) ax = w.sn.clone(); h = .3; }
    if (FAR) h = FAR[b.kind];
    BNC = { kind: b.kind, i: b.i, o, base: o ? o.position.clone() : null, ax, h, t: 0, hit: false };
  }
  function bounceOff(t, h) { return t < HITT ? h * (1 - (t / HITT) ** 2) : -.06 * Math.sin(Math.PI * 2 * Math.min(1, (t - HITT) / .15)) * (1 - Math.min(1, (t - HITT) / .15)); }
  function tickBounce(dt) {
    if (!BNC || !robot) return 0; BNC.t += dt; const t = BNC.t, END = HITT + .15, off = t >= END ? 0 : bounceOff(t, BNC.h);
    if (BNC.o) BNC.o.position.copy(BNC.base).addScaledVector(BNC.ax, off / (BNC.o.parent ? BNC.o.parent.getWorldScale(new T.Vector3()).y : 1));
    if (!BNC.hit && t >= HITT) { BNC.hit = true; const R = robot; R.root.updateMatrixWorld(true);
      const at = BNC.kind === 'legs' ? R.bd.g.getWorldPosition(new T.Vector3()) : BNC.kind === 'body' ? R.bd.g.getWorldPosition(new T.Vector3()) : BNC.kind === 'head' ? R.hd.getWorldPosition(new T.Vector3()) : BNC.o.getWorldPosition(new T.Vector3());
      window.__bounceN = (window.__bounceN || 0) + 1;
      if (FEEL) { sparks(at, lowQ() ? 8 : 18); const r = S.team[S.cur], p = BY[BNC.kind === 'w' ? r.weps[BNC.i].name : r[BNC.kind]]; FEEL.hit(BNC.kind, at, { wt: p.stats.무게 || (p.part === 'legs' ? 60 : 8), dir: BNC.kind === 'w' ? BNC.ax : null }); if (BNC.kind === 'w') FEEL.lock(r, r.weps[BNC.i].name, BY); }
      else { sparks(at); SND3('asm.clamp'); if (BNC.kind === 'w') SND3('asm.bolt'); } }
    const kind = BNC.kind; if (t >= END) BNC = null; return kind === 'body' ? off : 0;
  }
  // 조립 완료 연출(분해도 결합, 약 5초) · 건너뛰기
  let ASMG = null;
  function playAsm() { if (!robot) return; robot.asmPlan = null; ASMG = { t: 0 }; $('gSkip').style.display = ''; $('gAsm').disabled = true; RA.asmPose3(robot, 0); }
  function endAsm() { if (!ASMG) return; ASMG = null; RA.asmPose3(robot, 99); $('gSkip').style.display = 'none'; $('gAsm').disabled = false; }
  window.__gasm = { play: () => playAsm(), skip: () => endAsm(), at: t => { if (!ASMG) playAsm(); ASMG.t = t; RA.asmPose3(robot, t); }, get on() { return !!ASMG; } };
  let last = performance.now(), tt = 0;
  let gN = 0, gT = 0, gD = 0;
  let GOING = false, gWarm = !PREP3;   // GOING = 출격 준비 중(가려진 조립 화면은 그리지 않음: 안 보이는 첫 그리기가 출격을 약 2초 막았음), gWarm = 조립 화면 재질이 다 만들어짐
  let gCut = 0;   // 느릴 때 낮춘 해상도 배율(다음 장에 되돌아가지 않게 따로 기억)
  (function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; tt += dt;
    if (!document.getElementById('b3d').classList.contains('open') && G.style.display !== 'none' && !(FLOW && FLOW.at) && env && robot && !GOING) {
      const w = cv.clientWidth, h = cv.clientHeight, pr = Math.max(1, Math.min(devicePixelRatio, 2) * UZ() - gCut); let sized = false; if (ren.getPixelRatio() !== pr) { ren.setPixelRatio(pr); sized = true; }
      // three.js는 캔버스 크기를 내림으로 정함. 올림·반올림으로 비교하면 배율이 1.25·1.5인 화면에서 매 장 다시 크기를 잡아 지워지고, 안 그리는 장에 검게 깜빡였음(2026-12-24 윤호)
      if (cv.width !== Math.floor(w * pr) || cv.height !== Math.floor(h * pr)) { ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); sized = true; }
      if (auto && (!SLICE || document.body.classList.contains('titleOn'))) yaw = SLICE ? .75 + Math.sin(tt * .35) * .22 : yaw + dt * .25;   // 제목 화면: 글자 쪽(왼쪽)을 보며 천천히 흔들림
      const onT = document.body.classList.contains('titleOn'), camY0 = camY, dist0 = dist; if (onT) { camY += fitD * .035; dist = fitD * .93; } kl.intensity = onT ? 2.6 : SLICE ? 3.5 : 2.4; if (SLICE) { rl.color.set(onT ? 0xff9a5a : 0x9fc4ff); rl.intensity = onT ? 3.2 : 2.2; }
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, camY + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist); cam.lookAt(0, camY, 0); camY = camY0; dist = dist0;
      if (robot && ASMG) { ASMG.t += dt; if (RA.asmPose3(robot, ASMG.t, st => SND3(st.key === 'legs' ? 'asm.drop' : st.key === 'body' ? 'asm.clamp' : st.key === 'head' ? 'asm.twist' : 'asm.bolt'))) endAsm(); }
      else if (robot) { robot.bd.g.position.y = robot.bd0 + Math.sin(tt * 1.6) * .015 + tickBounce(dt); }
      if (FEEL) FEEL.tick(dt, ASMG ? null : robot);
      if (FIRE) FIRE.tick(dt, ASMG || wdrag ? null : robot);
      if (armUp && !FIRE.busy) { if (armUp === robot) (robot.arms || []).forEach(A => A && BodyArm.hang(A)); armUp = null; }   // 시험 사격 동안 앞으로 든 팔을 다시 내림
      tickSparks(dt);
      if (SG) SG.frame(robot, tt, yaw, !!ASMG);
      // 격납고 부담 줄이기: 움직임이 작은 화면이라 초당 30번만 그리고, 그래도 밀리면 해상도를 낮춤
      gN++; if (now - gT > 2000) { if (gT && SLICE && document.visibilityState === 'visible' && gN / (now - gT) * 1000 < 22 && ren.getPixelRatio() > 1) gCut += .5; gT = now; gN = 0; }
      if (!SLICE || sized || pts.size || BNC || (FEEL && FEEL.busy) || (FIRE && FIRE.busy) || now - gD > 30) { gD = now; if (gWarm === false) { gWarm = null; ren.compileAsync(sc, cam).catch(() => {}).then(() => { gWarm = true; }); }   // 처음 한 번은 재질이 다 된 뒤에 그림(전투에서 바로 온 때 화면이 굳지 않게)
         if (gWarm && !(onT && window.S2)) ren.render(sc, cam); }   // 2탄 제목 화면에서는 이 그림이 안 보이므로(투명) 그리지 않음
      placeArmTags();
    }
    requestAnimationFrame(frame);
  })(last);

  // 부품 사진(한 번만 찍음)
  // 부품 사진: 모델을 받는 대로 한 장씩 찍어 카드에 채움(받기 전에는 빈 칸)
  const THUMB = {}, BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const r2 = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r2.setSize(160, 160); let e2 = null;
  const s2 = new T.Scene(); { const d2 = new T.DirectionalLight(0xffffff, 2.2); d2.position.set(-3, 5, 4); s2.add(d2, new T.AmbientLight(0xffffff, .5)); }
  ren.debug.checkShaderErrors = r2.debug.checkShaderErrors = !!navigator.webdriver;   // 재질 오류를 하나씩 되묻는 일은 자동 검사에서만(물을 때마다 화면이 기다림)
  const c2 = new T.PerspectiveCamera(28, 1, .01, 100);
  function thumbOf(name) {
    if (THUMB[name]) return THUMB[name]; if (!picsOk && !thumbOf.go) return BLANK;   // 아직 안 찍은 그림은 pics()가 채움
    {
      const p = BY[name], src = P3.src[p.name]; if (!src) return BLANK; const g = src.g.clone(true); g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.envMap = e2 || (e2 = RA.envFor3(r2)); o.material.envMapIntensity = .8; } });
      const b = src.box, c = b.getCenter(new T.Vector3()), sz = b.getSize(new T.Vector3()), R = Math.max(sz.x, sz.y, sz.z);
      s2.add(g); const d = R * 2.3; c2.position.set(c.x + d * .62, c.y + d * .32, c.z + d * .72); c2.lookAt(c); r2.render(s2, c2); RA.keep3(r2); THUMB[p.name] = r2.domElement.toDataURL('image/png'); s2.remove(g);
      g.traverse(o => { if (o.isMesh) o.material.dispose(); });
    }
    return THUMB[name];
  }
  const rest = async () => { if (!bootFast) { await nextFrame(); await nextFrame(); } };
  async function thumbSoft(name) {
    const src = P3.src[name]; if (THUMB[name] || !src) return; const g = src.g.clone(true); if (!e2) { e2 = RA.envFor3(r2); await rest(); }
    g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.envMap = e2; o.material.envMapIntensity = .8; } });
    try { await r2.compileAsync(g, c2, s2); RA.keep3(r2); } catch (e) {} g.traverse(o => { if (o.isMesh) o.material.dispose(); }); await rest(); thumbOf.go = true; try { const u = thumbOf(name); for (const im of document.querySelectorAll('#gList img[data-n]')) if (im.dataset.n === name) { im.src = u; im.classList.remove('wait'); } } finally { thumbOf.go = false; } await rest();
  }
  // 부품을 셀 때는 조립 화면 목록에 나올 것(남은 부품과 기체에 단 것)만 미리 찍음. 나중에 가져온 부품은 목록에 처음 나올 때 thumbOf가 찍음
  const picList = () => { if (!COUNT) return P3.list; const on = new Set([...left().keys(), ...S.team.flatMap(partsOf)]); return P3.list.filter(p => on.has(p.name)); };
  let picsRun = null; const pics = () => picsRun || (picsRun = (async () => { if (bootSkip) return; if (booted) await P3.need(picList().map(p => p.name)).catch(() => {}); if (bootFast) await softAll(); for (const p of picList()) { if (bootSkip) return; await thumbSoft(p.name); } picsOk = true; })().finally(() => { picsRun = null; }));
  // 기다리는 사람이 있으면 부품 그림의 재질을 한꺼번에 맡김
  async function softAll(names = picList().map(p => p.name)) { if (!e2) e2 = RA.envFor3(r2); const g = new T.Group(); for (const n of names) if (P3.src[n] && !THUMB[n]) g.add(P3.src[n].g.clone(true)); g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.envMap = e2; } }); try { await r2.compileAsync(g, c2, s2); RA.keep3(r2); } catch (e) {} g.traverse(o => { if (o.isMesh) o.material.dispose(); }); }
  // 조립 화면의 첫 기체도 재질부터 뒤에서 만들고 그림을 한 장씩 올림
  async function softRobot() { shown = JSON.stringify(S.team[S.cur]); showRobot(); await rest(); try { await ren.compileAsync(sc, cam); await RA.gentle3(ren, sc, cam, bootFast ? { show: async () => {} } : {}); } catch (e) { console.warn('조립 화면 미리 맡기기 실패', e); } }
  P3.onLoad = name => { for (const im of document.querySelectorAll('#gList img[data-n]')) if (im.dataset.n === name) { im.src = thumbOf(name); im.classList.remove('wait'); } };

  // 탄종(무기군별 대표 1개씩 추가, battle-sim C.ammo). '철갑탄'은 화학·미사일에선 기본 탄
  const AMMO = { 소구경: ['철갑탄', '고폭탄', '초경심탄'], 대구경: ['철갑탄', '고폭탄', '지연작약탄'], 화학: ['철갑탄', '용해부식액'], 미사일: ['철갑탄', '이중관통탄두'] };
  const AMMO_KO = { 철갑탄: '철갑', 고폭탄: '고폭', 초경심탄: '초경심', 지연작약탄: '지연작약', 용해부식액: '용해', 이중관통탄두: '이중' };

  ammoTip({ C: SIM.C, parts: () => P3.list, color: (f, a) => cssCol(ammoCol(f, a)) });   // 탄 단추에 마우스를 올리면 설명

  // ── 장갑 보기: 고른 공격 무기·탄종·거리로 부위마다 초록(관통)·노랑(각도 따라 튕김)·빨강(못 뚫음). 색 말고 글자로도 표시 ──
  const THREAT = [['소구경', '철갑탄'], ['소구경', '초경심탄'], ['대구경', '철갑탄'], ['대구경', '지연작약탄'], ['미사일', '이중관통탄두']];
  const THREAT_W = { 소구경: '말벌', 대구경: '대포' }; var ARM = null;   // var: 그리기 반복이 이 줄보다 먼저 시작돼도 읽을 수 있게
  const armUI = document.createElement('div'); armUI.id = 'gArmBox'; armUI.style.cssText = 'position:absolute;right:12px;top:10px;display:flex;flex-direction:column;align-items:flex-end;gap:4px;z-index:2';
  armUI.innerHTML = `<button id="gArm" style="min-height:36px;padding:0 12px;border:1px solid #2f4b66;border-radius:4px;background:rgba(14,27,44,.85)">장갑 분석</button><div id="gArmC" style="display:none;background:rgba(10,20,34,.9);border:1px solid #22384f;border-radius:4px;padding:6px 8px;font-size:12px;text-align:right"><select id="gArmW" style="font:inherit;color:inherit;background:#0e1b2c;border:1px solid #2f4b66;border-radius:3px">${THREAT.map((t, i) => `<option value="${i}">${t[0]} · ${t[1]}</option>`).join('')}</select><br><label>거리 <input id="gArmD" type="range" min="3" max="60" value="15" style="vertical-align:middle;width:110px"> <b id="gArmDv">15m</b></label><br><span style="color:#3ddc84">■ 관통</span> <span style="color:#ffc83a">▲ 각도에 따라 튕김</span> <span style="color:#ff5a4a">✕ 못 뚫음</span></div>`;
  const armTags = document.createElement('div'); armTags.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1';
  function armorRows() {
    const r = S.team[S.cur], bot = SIM.makeBot(buildOf(r), 0, 1), [fam, ammoK] = THREAT[+$('gArmW').value], d = +$('gArmD').value;
    const wn = THREAT_W[fam] || ((SLICE ? P3.std : P3.list).find(p => p.family === fam) || {}).name, w = SIM.C.weapons[wn], am = SIM.C.ammo[ammoK] || SIM.C.ammo.철갑탄;
    if (!w || !w.pen) return [];
    let pen = (w.pen[0] + (w.pen[1] - w.pen[0]) * Math.min(1, d / w.range)) * am.pen; if (am.near) pen *= am.near[0] + (am.near[1] - am.near[0]) * Math.min(1, d / w.range);
    const t0 = SIM.C.ang.ricFrom * (am.ric || 1), k0 = 1 / Math.cos(t0 * Math.PI / 180);
    const QS = { body: 0, legs: 1, head: 3, weapon: 2, weapon2: 5, weapon3: 6, weapon4: 7 }, KO = { body: '바디', legs: '하체', head: '관제 모듈', weapon: '무기', weapon2: '무기2', weapon3: '무기3', weapon4: '무기4' };
    return Object.keys(QS).filter(k => bot.armor[k] != null).map(k => { const a = bot.armor[k], c = !am.angle ? (pen >= a ? 'g' : 'r') : pen >= a * k0 ? 'g' : pen >= a ? 'y' : 'r'; return { k, q: QS[k], ko: KO[k], a: Math.round(a), pen: Math.round(pen), c }; });
  }
  const ARMC = { g: 0x3ddc84, y: 0xffc83a, r: 0xff5a4a }, ARMS = { g: '■ 관통', y: '▲ 각도', r: '✕ 못 뚫음' };
  let DIAL = null;   // 3탄 장갑 두께 창(armor-dial.js). 있으면 예전 장갑 분석 대신 씀
  function renderArmor() {
    if (DIAL) return DIAL.draw();
    if (!robot) return; const on = !!ARM; $('gArmC').style.display = on ? '' : 'none'; $('gArm').style.borderColor = on ? '#f2b134' : '';
    for (const q in robot.glb || {}) { const G = robot.glb[q]; for (const [m, c] of G.cols) m.color.copy(c); }
    armTags.innerHTML = ''; if (!on) return; $('gArmDv').textContent = $('gArmD').value + 'm';
    ARM = armorRows(); for (const x of ARM) { const G = robot.glb[x.q]; if (!G) continue; for (const [m] of G.cols) m.color.setHex(ARMC[x.c]);
      const t = document.createElement('div'); t.style.cssText = `position:absolute;transform:translate(-50%,-50%);font-size:11px;padding:1px 5px;border-radius:3px;background:rgba(8,14,24,.85);border:1px solid #${ARMC[x.c].toString(16).padStart(6, '0')};white-space:nowrap`; t.textContent = `${x.ko} ${ARMS[x.c]} ${x.a}mm`; t.dataset.q = x.q; armTags.appendChild(t); }
  }
  function placeArmTags() { if (!ARM || !robot) return; const r = { width: cv.clientWidth, height: cv.clientHeight }; for (const t of armTags.children) { const G = robot.glb[t.dataset.q]; if (!G) continue; const c = new T.Box3().setFromObject(G.g).getCenter(new T.Vector3()).project(cam); t.style.left = (c.x + 1) / 2 * r.width + 'px'; t.style.top = (1 - c.y) / 2 * r.height + 'px'; }
    // 글 상자끼리 겹치면 아래로 밀어 냄
    const done = []; for (const t of [...armTags.children].sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top))) { const x = parseFloat(t.style.left), w = t.offsetWidth, h = t.offsetHeight; let y = parseFloat(t.style.top); for (const d of done) if (Math.abs(x - d.x) < (w + d.w) / 2 + 2 && Math.abs(y - d.y) < h + 2) y = d.y + h + 2; t.style.top = y + 'px'; done.push({ x, y, w }); } }

  // ── 목록·장착·능력치 ──
  const PART_T = [['legs', '하체'], ['body', '바디'], ['head', '관제 모듈'], ['weapon', '무기']];
  let ptab = 'legs';
  const fmt = v => Math.round(v * 10) / 10;
  function cardSub(p) {
    const s = p.stats;
    if (p.part === 'legs') return `${p.type} · 속도 ${fmt(s.속도)} · 적재 ${s.적재}<br>내구도 ${s.내구도} · ${s.형상}`;
    if (p.part === 'body') return `${p.type} · ${p.shape || ''} · 무게 ${s.무게}<br>정면 장갑 ${s.정면_유효_mm}mm · 내구도 ${s.내구도}`;
    if (p.part === 'head') return `${p.type} · ${s.단계}<br>명중 ${Math.round(s.명중 * 100)}% · 내구도 ${s.내구도}`;
    const w = SIM.C.weapons[p.name];
    return `${p.type.replace('포', '')} · 무게 ${s.무게}<br>피해 ${fmt(s.피해)} · ${w.kind === '화학' ? s.속성 : '관통 ' + s.관통_mm + 'mm'}`;
  }
  function renderTabs() {
    if (SG) return SG.tabs(PART_T, ptab, k => { ptab = k; renderTabs(); renderEquip(); renderList(); });
    $('gTabs').innerHTML = ''; S.team.forEach((r, i) => { const b = document.createElement('button'); b.className = i === S.cur ? 'on' : ''; b.innerHTML = `${i + 1}호<small>${starsOf(r)}성 · ${BY[r.legs].type}</small>`; b.onclick = () => { S.cur = i; BOUNCE = { kind: 'legs' }; save(); renderAll(); }; $('gTabs').appendChild(b); });
    $('gPT').innerHTML = ''; for (const [k, n] of PART_T) { const b = document.createElement('button'); b.textContent = n; b.className = k === ptab ? 'on' : ''; b.onclick = () => { ptab = k; renderTabs(); renderList(); }; $('gPT').appendChild(b); }
  }
  /* 한 번에 쏘는 무기 수(사격 통제). 관제 모듈 등급이 정하고 전투(battle-sim.js step의 slots)와 같은 값. 방패는 쏘지 않으므로 세지 않음 */
  function fireSay(r) { const n = SIM.C.headGrade[buildOf(r).headGrade].guns, k = gunsOf(r).length; return `한 번에 쏘는 무기 <b>${n}개</b>${k > n ? `. 무기 ${k}개를 달아서, 나머지는 앞 무기가 재장전할 때 쏩니다` : ''}`; }
  /* 3탄: 전투 성향은 어느 부품 칸을 열어도 보이게 기체 옆 단추 줄 아래에(2026-12-25 윤호 "이 전투성향은 눈에 보이는곳에 두면 좋겠다"). 고른 성향은 위쪽 기체 칸에도 적힘(garage-slice.js tabs) */
  const chipOf = r => r.chip || CHIP_DEF[BY[r.head].type] || '카이팅', chipKo = r => CHIPS.find(c => c[0] === chipOf(r))[1];
  const CHIP_SAY = { 무기: '상대의 무기부터 부숩니다', 하체: '상대의 하체부터 부숩니다', 카이팅: '거리를 벌리며 싸웁니다', 돌격: '빠르게 다가가 붙어서 싸웁니다' };
  function renderChip() {
    let d = $('gChip'); if (!d) { d = document.createElement('div'); d.id = 'gChip'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', '전투 성향'); $('gcv').parentNode.append(d); }
    const r = S.team[S.cur], cur = chipOf(r); d.innerHTML = '<b>전투 성향</b>';
    for (const [k, n] of CHIPS) { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.title = CHIP_SAY[k]; b.dataset.chip = k; b.className = cur === k ? 'on' : ''; b.setAttribute('aria-pressed', cur === k); b.onclick = () => { r.chip = k; save(); renderChip(); renderTabs(); }; d.appendChild(b); }
  }
  function renderEquip() {
    const r = S.team[S.cur], el = $('gEq'); el.innerHTML = '';
    if (ptab === 'head') {   // 머리 탭: 전술 성향 칩 1개 + 머리 등급이 정하는 명령 횟수·예고 시간
      const H = BY[r.head], g = H.star >= 4.5 ? 5 : H.star >= 1.5 ? 3 : 1, cur = r.chip || CHIP_DEF[H.type] || '카이팅', V = SIM.C.v03;
      if (!window.S3) { const d = document.createElement('span'); d.className = 'cur'; d.id = 'gChip'; d.innerHTML = '<b>전투 성향</b>';
      for (const [k, n] of CHIPS) { const b = document.createElement('button'); b.textContent = n; b.dataset.chip = k; b.className = cur === k ? 'on' : ''; b.onclick = () => { r.chip = k; save(); renderEquip(); }; d.appendChild(b); }
      el.appendChild(d); }
      const h = document.createElement('span'); h.className = 'g-hint'; { const q = SIM.C.headGrade[g]; h.textContent = AIM ? `관제 모듈 ${H.star}성: 명중 ${q.acc < 0 ? '' : '+'}${Math.round(q.acc * 100)}% · 회피 ${Math.round(q.dodge * 100)}% · 한 번에 쏘는 무기 ${q.guns}개` : `관제 모듈 ${H.star}성 → 판단 ${g}성: 명령 ${V.uses[g]}회 · 상대 패턴 예고 ${V.lead[g]}초 전 · 알아챔 ${Math.round(V.detect[g] * 100)}%`; } el.appendChild(h);
      return; }
    if (ptab === 'body' && N3 && N3.all) N3.bodyRow(el, r, BY[r.body], () => { save(); renderAll(); });   // 장갑 두께·등 부스터
    if (SLICE && ptab !== 'weapon') return;
    r.weps.forEach((w, i) => {
      const p = BY[w.name], d = document.createElement('span'); d.className = 'cur'; d.innerHTML = `<b>${N3 && N3.two(p) ? '두 팔' : SG && SG.mu ? SLOT[armOf(r, i)] : i ? '무기' + (i + 1) : '주무기'}</b> ${PARTN.of(p.name)}<small>${PARTN.on ? PARTN.kind(p.name) + ' ' : ''}${p.star}성</small>`;
      for (const a of AMMO[p.family] || []) { const b = document.createElement('button'); b.textContent = a === '철갑탄' && /화학|미사일/.test(p.family) ? '기본' : AMMO_KO[a] || a.slice(0, 2); b.dataset.tip = `base|${p.name}|${a}`; b.setAttribute('aria-label', baseName(a, p.family)); b.setAttribute('aria-pressed', (w.ammo || '철갑탄') === a); b.className = (w.ammo || '철갑탄') === a ? 'on' : ''; if (FIRE) b.style.setProperty('--am', cssCol(ammoCol(p.family, a))); b.onclick = () => { w.ammo = a; save(); renderEquip(); renderArmor(); if (SG) SG.baseSay(a, p.family); if (FIRE && robot) FIRE.tint(robot, gunList(), i); }; d.appendChild(b); }
      if (r.weps.length > 1) { const x = document.createElement('button'); x.textContent = '✕'; x.title = '떼기'; x.onclick = () => { if (SG && SG.mu) fixSlots(r); r.weps.splice(i, 1); save(); if (FEEL) FEEL.off(); renderAll(); }; d.appendChild(x); }
      el.appendChild(d);
    });
    if (SLICE) { if (r.weps.length) { const h = document.createElement('span'); h.className = 'g-hint'; h.id = 'gFireN'; h.innerHTML = fireSay(r); el.prepend(h); } if (SG && SG.inv) SG.inv.equip(el); return; }
    const h = document.createElement('span'); h.className = 'g-hint'; h.textContent = ptab === 'weapon' ? (r.weps.length < wepMax(r) ? (SLICE ? '카드를 누르면 무기를 장착합니다. 장착한 무기는 끌어서 옮기고, 기체 밖으로 끌면 뗍니다' : '카드를 누르면 무기를 장착합니다(최대 4개). 장착한 무기는 끌어서 옮깁니다') : '무기는 4개까지 답니다. ✕로 떼고 바꾸세요') : '무기 탭에서 무기를 달고 뗍니다'; el.appendChild(h);
  }
  function renderList() {
    if (SG) return SG.list(ptab);
    const r = S.team[S.cur], el = $('gList'); el.innerHTML = '';
    const list = P3.list.filter(p => p.part === ptab).sort((a, b) => (a.type < b.type ? -1 : a.type > b.type ? 1 : a.star - b.star));
    for (const p of list) {
      const on = ptab === 'weapon' ? r.weps.some(w => w.name === p.name) : r[ptab] === p.name;
      const b = document.createElement('button'); b.className = 'g-card' + (on ? ' on' : '');
      b.innerHTML = `<img alt="" data-n="${p.name}" class="${P3.src[p.name] || !p.file ? '' : 'wait'}" src="${thumbOf(p.name)}"><b>${PARTN.plain(p.name)}</b><span class="st">${p.star}성</span><small>${p.placeholder ? '임시 모델<br>' : ''}${cardSub(p)}</small>`;
      b.title = `${PARTN.plain(p.name)} · ${p.origin}`;
      // 카드를 누르면 바로 장착: 무기는 비어 있는 다음 추천 자리(오른팔→왼팔→등 오른쪽→등 왼쪽)에. 붙은 뒤 끌어서 위치 미세 조정
      b.onclick = async () => {
        if (ptab === 'weapon' && r.weps.length >= wepMax(r)) return;
        if (!P3.src[p.name]) { $('gMsg').textContent = PARTN.of(p.name) + ' 불러오는 중…'; await P3.need([p.name]); $('gMsg').textContent = ''; }
        if (ptab === 'weapon') { fixSlots(r); r.weps.push({ name: p.name, ammo: '철갑탄', slot: [0, 1, 2, 3, 4, 5].find(k => !r.weps.some(w => w.slot === k)) }); BOUNCE = { kind: 'w', i: r.weps.length - 1 }; }
        else { r[ptab] = p.name; BOUNCE = { kind: ptab }; }
        save(); renderAll();
      };
      el.appendChild(b);
    }
  }
  function renderStats() {
    const r = S.team[S.cur], b = buildOf(r), ld = SIM.loadOf(b), L = BY[r.legs], B = BY[r.body], H = BY[r.head];
    const tot = S.team.reduce((s, x) => s + starsOf(x), 0);
    $('gName').textContent = `${NM(S.cur)} · ${[L, B, H].map(p => PARTN.of(p.name)).join(' · ')}`;
    const cell = (v, k, bad) => `<div class="${bad ? 'bad' : ''}"><b>${v}</b><small>${k}</small></div>`;
    $('gStats').innerHTML = cell(`${starsOf(r)}성`, `팀 합계 ${tot} / ${CAP}`, tot > CAP) + cell(`${ld.tot} / ${ld.load}`, ld.over > 0 ? `과적: 속도 -${Math.round(ld.spdCut * 100)}%` : '무게 / 적재량', ld.over > 0)
      + cell(B.stats.정면_유효_mm + 'mm', '바디 정면 장갑') + cell(`${B.stats.내구도}·${L.stats.내구도}·${H.stats.내구도}`, '내구도 바디·하체·관제') + cell(fmt(L.stats.속도), `속도 · ${L.type}`);
    if (SG) SG.stats(); if (AIM) ammoBox(b, kitOf(S.enemy, S.cleared)); if (SG && SG.split) SG.split();
    const over = tot > CAP && !S.base; $('gGo').disabled = over; $('gMsg').textContent = over ? `팀 등급 합계 ${tot}성. ${CAP}성 이하로 낮추세요` : SLICE && !S.fought && !S.cleared && JSON.stringify(S.team) === JSON.stringify(DEF) ? (window.S3 ? '추천 기체 준비 완료 ▶' : '추천 기체 3대 준비 완료. 바로 출격할 수 있습니다 ▶') : ''; $('gMsg').classList.toggle('ok', !over);
  }
  function renderBottom() {
    if (SG) { SG.bottom(ENEMIES, BONUS); const old = G.querySelector('.g-bot .tod3'), t = todEl(document, S, S.enemy, () => save()); if (old) old.remove(); if (t) $('gGo').before(t); return; }   // 작전 지도: 서울 3판. 앞 판을 이겨야 다음 칸이 열림
    $('gEn').innerHTML = ''; for (const k in ENEMIES) { const E = ENEMIES[k], b = document.createElement('button'); b.textContent = E.name; b.title = E.sub; b.className = S.enemy === k ? 'on' : ''; b.onclick = () => { S.enemy = k; save(); renderBottom(); }; $('gEn').appendChild(b); }
    $('gMap').innerHTML = ''; for (const k in RA.MAPS3) { const M = RA.MAPS3[k], b = document.createElement('button'); b.textContent = M.name; b.title = M.sub; b.className = S.map === k ? 'on' : ''; b.onclick = () => { S.map = k; save(); renderBottom(); }; $('gMap').appendChild(b); }
  }
  // 조립 화면을 거치지 않고 로비에서 바로 출격하면 정비·보급 화면의 부품 그림이 비어 있던 것: 거기 나올 것만 출격 준비 때 찍음
  async function picsFor(names) { const L = [...new Set(names)].filter(n => P3.src[n] && !THUMB[n]); if (!L.length) return; if (picsRun) await picsRun; await softAll(L); const f = bootFast; bootFast = true; try { for (const n of L) await thumbSoft(n); } finally { bootFast = f; } }
  let shown = null;
  function renderAll() { restock(); renderTabs(); if (window.S3) renderChip(); renderEquip(); renderList(); renderStats(); renderBottom();
    const miss = partsOf(S.team[S.cur]).filter(n => !P3.src[n] && P3.by[n] && P3.by[n].file); if (miss.length) { P3.need(miss).then(renderAll); return; }   // 아직 안 받은 부품이면 받은 뒤 다시 그림
    const key = JSON.stringify(S.team[S.cur]); if (key !== shown) { shown = key; showRobot(); } else if (BOUNCE) { if (robot) startBounce(BOUNCE); BOUNCE = null; }   // 같은 부품으로 바꿔도 꽂히는 느낌은 나게
    if (ARM) renderArmor();
    if (!picsOk && booted) setTimeout(() => { if (picsOk || GOING || (FLOW && FLOW.at) || $('b3d').classList.contains('open') || document.body.classList.contains('titleOn')) return; bootSkip = false; bootFast = false; pics().catch(() => {}); }); }   // 결과 화면에서 바로 조립으로 온 때: 카드를 보이는 동안 채움
  // 체험판 판 결과: 이기면 다음 판으로 바로, 지면 진 이유 카드 → 누르면 그 부품 칸이 깜빡이는 격납고
  const SLOT_OF = { legs: 'legs', body: 'body', head: 'head', weapon: 'weapon', ammo: 'weapon', shield: 'weapon', order: 'head' };
  function flashSlot(k) { if (k === 'order' && window.S3) { renderAll(); const c = $('gChip'); c.classList.remove('cue'); void c.offsetWidth; c.classList.add('cue'); setTimeout(() => c.classList.remove('cue'), 3200); return; } ptab = SLOT_OF[k] || 'weapon'; renderAll(); const i = PART_T.findIndex(([q]) => q === ptab), btn = $('gPT').children[i]; if (btn) { btn.classList.remove('g-flash'); void btn.offsetWidth; btn.classList.add('g-flash'); } }
  // 판 승리 보상(다음 판 한 번만): 이미 있는 탄종·성향 칩·머리 판단 단계를 그대로 씀(새 규칙 없음)
  const BONUS = {
    탄약: { t: '강화탄 보급', d: '다음 스테이지를 더 센 탄으로 시작합니다. 대구경 포는 안에서 터지는 지연작약탄, 기관포는 잘 뚫는 초경심탄을 씁니다.', ap: b => { for (const w of b.weapons) { const k = (SIM.C.weapons[w.key] || {}).kind; if (k === '대구경') w.ammo = '지연작약탄'; else if (k === '소구경') w.ammo = '초경심탄'; } b.ammo = b.weapons[0].ammo; } },
    제압: { t: '전술 지시: 무기 우선', d: '다음 스테이지에서 우리 로봇 세 대가 모두 상대 무기를 먼저 노립니다.', ap: b => { b.chip = '무기'; } },
    지휘: { t: '지휘 모듈', d: '다음 스테이지에서 1호의 관제 모듈이 가장 똑똑해집니다. 명령을 4번 쓰고, 상대 공격을 2초 먼저 알아챕니다.', ap: (b, i) => { if (i === 0 && !b.coreSensor) b.headGrade = 5; } } };
  if (AIM) BONUS.지휘.d = '다음 스테이지에서 1호의 관제 모듈이 최고 성능으로 작동합니다. 더 잘 맞히고 더 잘 피합니다.';
  // 보급 카드: 지금 우리 팀 값과 받은 뒤 값을 전투 계산에서 그대로 읽어 비교
  function supplyCards() {
    const A = SIM.C.ammo, V = SIM.C.v03, g = buildOf(S.team[0]).headGrade, CN = k => (CHIPS.find(c => c[0] === k) || [, k])[1], big = BY[SC].stats.관통_mm, sm = BY[SM].stats.관통_mm;
    return [
      { k: '탄약', ty: '탄약', gr: '한 번만 사용', col: '#7fe8ff', img: thumbOf(SC), rows: [['기관포 관통(근거리)', `${sm}mm`, `${Math.round(sm * A.초경심탄.near[0])}mm`], ['대구경 피해', '100%', `${Math.round(A.지연작약탄.dmg * 100)}%`], ['대구경 폭발 피해(옆 부위)', '없음', `${Math.round(A.지연작약탄.splash * 100)}%`]] },
      { k: '제압', ty: '전술 지시', gr: '한 번만 사용', col: '#5fd39a', img: thumbOf(SM), rows: S.team.map((r, i) => [`${NM(i)} 성향`, CN(buildOf(r).chip).replace(/ (노림|봉쇄|카이팅|파쇄)$/, ''), '무기 우선']) },
      { k: '지휘', ty: '관제 모듈', gr: '4.5성급 성능', top: 1,   // 판단 5단계는 ★4.5 이상 관제 모듈의 값(buildOf headGrade)
        col: '#f2b134', img: thumbOf(S.team[0].head), rows: AIM ? [[`${NM(0)} 명중 보정`, g, 5].map((x, i) => i ? `+${Math.round(SIM.C.headGrade[x].acc * 100)}%` : x), [`${NM(0)} 회피`, g, 5].map((x, i) => i ? `${Math.round(SIM.C.headGrade[x].dodge * 100)}%` : x)] : [[`${NM(0)} 전술 명령`, `${V.uses[g]}번`, `${V.uses[5]}번`], ['상대 예고', `${V.lead[g]}초 전`, `${V.lead[5]}초 전`], ['예고 알아챔', `${Math.round(V.detect[g] * 100)}%`, `${Math.round(V.detect[5] * 100)}%`]] }
    ].map(c => ({ ...c, t: BONUS[c.k].t, d: BONUS[c.k].d }));
  }
  // 결과 화면 단축키: 1~3 보급 고르기, ENTER 다음/다시, G 격납고
  if (SLICE) addEventListener('keydown', e => { const be = $('b3end'); if (!be.classList.contains('open') || e.repeat) return; const q = /^[1-3]$/.test(e.key) ? be.querySelectorAll('[data-b]')[+e.key - 1] : e.key === 'Enter' ? (document.activeElement && be.contains(document.activeElement) ? null : be.querySelector('.go')) : /^[gGㅎ]$/.test(e.key) ? be.querySelector('[data-a=garage]') : null; if (q) { e.preventDefault(); e.stopImmediatePropagation(); q.click(); } });
  // 다음 상대 정찰(보급 뒤): 상대 셋의 모습과 무장, 내 무기가 뚫는 곳만 보여 줌. 정답 조립은 알려 주지 않음
  const FOE = { 판1: ['셋 다 이족입니다. 빠르지만 관제 모듈이 둔합니다.', ['빠르게 다가와 쏩니다', '빠르게 다가와 쏩니다', '하중을 넘겨 느립니다']], 판2: ['셋 다 캐터필러입니다. 느리고, 정면만 두껍습니다.', ['과열 김이 오르면 포가 멈춥니다', '무기가 둘이라 한쪽을 부숴도 계속 쏩니다', '포가 둘이지만 느리고, 머리 판단이 1단계입니다']], 판3: ['기함은 내 카운터를 읽습니다.', ['느리지만 붙으면 탄을 쏟아냅니다', '빠르게 돌아 옆을 노립니다', '머리 판단이 5단계입니다']] };
  if (AIM) Object.assign(FOE, window.S2 ? TXT.scout2 : TXT.scout);
  if (BU) for (const k in ENEMIES) if (cell(k)) FOE[k] = [cell(k).intro, cell(k).foes.map(f => f[5])];
  const BRIDGE = () => cell(S.enemy) ? '' : 'bridge' + S.enemy.slice(1);   // 판2 → bridge2. 부산은 사이 장면이 아직 없음
  function showScout() {
    if (S.enemy === '판3') STORY.warm('end');
    bgm('slice_map'); const E = ENEMIES[S.enemy], F = FOE[S.enemy], b = BY[(lookOf(E.team[0]) || E.team[0]).body].stats, A = SIM.C.ammo, my = [...new Set(S.team.flatMap(r => gunsOf(r).map(w => w.name)))];
    const rows = L => L.map(([k, v]) => `<b>${k}</b> ${v}`).join('<br>'), arm = r => { if (window.S2) { const L = lookOf(r); const sg = h => `식별\u00a0${BY[h].stats.식별등급 || 1}등급`; if (L) return rows([['무기', L.weps.join(', ')], ['바디', L.body], ['머리', sg(L.head)]]); const n = r.weps.map(w => w.name); return rows([['하체', r.legs], ['무기', n.length > 1 && n[0] === n[1] ? n[0] + ' 2문' : n.join(', ')], ['머리', `${r.head}(${sg(r.head)})`]]); }
      const n = r.weps.map(w => w.name), s = x => x === SC ? '대구경 포' : '기관포'; return (n.length > 1 ? (n[0] === n[1] ? `${s(n[0])} 두 문` : `${s(n[0])}와 ${s(n[1])}`) : s(n[0])) + ', ' + r.head; };
    const pen = n => BY[n].stats.관통_mm * (S.bonus === '탄약' && n === SM ? A.초경심탄.near[0] : 1);   // 가까운 거리 관통. 강화탄 보급을 골랐으면 그 값으로
    // 2탄은 실제로 싸우는 거리(약 40m)로 계산. 전투와 같은 식: 거리에 따라 줄어든 관통 ≥ 정면 장갑 × 방향 배율. 10m 안에서만 뚫리면 '가까이서만'
    const penAt = (n, d) => { const w = SIM.C.weapons[n], t = Math.min(1, d / w.range), sp = S.bonus === '탄약' && n === SM ? A.초경심탄.near : [1, 1]; return (w.pen[0] + (w.pen[1] - w.pen[0]) * t) * (sp[0] + (sp[1] - sp[0]) * t); };
    // 새 조작은 플레이어가 고르는 철갑 조준탄 기준(전투의 aimPreview와 같은 관통). 비껴 맞으면 더 두꺼워지므로 '뚫림'은 흔한 각도에서도 뚫릴 때만
    const slant = 1 / Math.cos(SIM.C.ang.maxDeg * Math.pow(.5, SIM.C.ang.skew) * Math.PI / 180), aimAt = (n, d) => { const w = SIM.C.weapons[n], P = SIM.C.aim.phys[w.kind === '소구경' ? 'small' : 'big'].ap; return P.near + (P.far - P.near) * Math.min(1, d / w.range); };
    const cells = n => BY[n].family === '화학' ? [3, 3, 3] : AIM && window.S2 && BY[n].family !== '근접' ? ['정면', '측면', '후면'].map(k => { const a = b.정면_유효_mm * SIM.C.side[k].armor; return aimAt(n, 40) >= a * slant ? 2 : aimAt(n, 10) >= a ? 1 : 0; }) : window.S2 ? ['정면', '측면', '후면'].map(k => { const a = b.정면_유효_mm * SIM.C.side[k].armor; return BY[n].family !== '근접' && penAt(n, 40) >= a ? 2 : penAt(n, 10) >= a ? 1 : 0; }) : [b.정면_유효_mm, b.측면_mm, b.후면_mm].map(a => pen(n) >= a ? 2 : 0);
    const sh = window.S2 ? E.team.map((r, i) => r.weps.some(w => isSh(w.name)) && E.names[i]).filter(Boolean) : [], note = window.S2 ? `40m 떨어진 곳에서 ${AIM ? '철갑탄을 ' : ''}쏠 때의 결과입니다.${sh.length ? ` ${sh.join(', ')}의 정면은 방패가 일부 막습니다` : ''}` : '';
    const be = RA.endPanel(scoutHTML(E.name, (window.S3 && TXT.place3[S.enemy] ? TXT.place3[S.enemy] + ' ' : '') + F[0], E.team.map((r, i) => ({ n: E.names[i], l: arm(r), w: F[1][i] })), my.map(n => [n === SC ? '대구경 포' : n === SM ? '기관포' : n.replace(/^바이퍼 /, ''), ...cells(n)]), note));
    be.querySelector('[data-a=garage]').onclick = () => { RA.close3D(); renderAll(); };
    { const t = todEl(document, S, S.enemy, () => { save(); tint(be.querySelector('.bg'), S, S.enemy); }); if (t) be.querySelector('.bt').before(t); tint(be.querySelector('.bg'), S, S.enemy); }
    be.querySelector('[data-a=sortie]').onclick = () => { hop(); };
    P3.needToon(E.team.flatMap(partsOf)).then(() => scoutScene(be, RA, E.team.map(r => ({ ...specOf(r), livery: LIVERY[S.enemy] })), S.enemy)).catch(() => {});
  }
  let AW = newAim();   // 조준 사격 기록(새 조작)
  let WHY = newWhy(), WK = newKey();   // 이 판의 기록(이긴 이유 한 줄 · 3탄 승패 요인)
  if (window.S3) document.head.appendChild(Object.assign(document.createElement('style'), { textContent: KEY_CSS }));
  // 결과·정찰 화면에서 바로 다음 출격으로: 문이 닫히는 동안에도 가려진 조립 화면은 그리지 않음
  const hop = () => { GOING = bootSkip = true; RA.close3D(); renderAll(); if ($('gGo').disabled) { GOING = false; return; } $('gGo').click(); };
  const refight = k => { S.enemy = k; save(); hop(); };
  // 회수 상자(gacha.js): 이기면 받고, 뽑은 부품의 품질을 내 기체에만 더함
  const BOX = !!(FLOW && window.S3 && window.GACHA3 && GACHA3.on()), tune = (b, r) => BOX ? GACHA3.boost(b, r) : b;
  const boxBtn = () => { const b = document.querySelector('#b3end [data-a=box]'), n = GACHA3.box().tickets; if (b) { b.textContent = n ? `회수 상자 열기 (${n})` : '보급 보기'; } };
  function sliceEnd(r) {
    if (BOX && r.won) GACHA3.award(boxOf(S.enemy));
    if (LOOP && r.my.every(m => m.asm)) { S.scars = scarsOf(r.my); save(); }
    const city = cityOf(S.enemy), ks = SLICE ? keysOf(city) : Object.keys(ENEMIES), i = ks.indexOf(S.enemy), E = ENEMIES[S.enemy], rest = cell(S.enemy) && cell(S.enemy).rest, key = window.S3 ? keyLine(WK, r.won) : null;
    if (r.won) { S[DONE[city]] = Math.max(doneOf(city), i + 1); if (BU) S.op = city; const last = i >= ks.length - 1, st = BY[SB].stats, why = (key && key.top && key.t) || (AIM && aimWin(AW)) || (key && key.t) || pickWhy(WHY, { fast: S.team.some(t => t.legs === LB), front: st.정면_유효_mm, side: st.측면_mm, back: st.후면_mm }); if (!last) S.enemy = ks[i + 1]; else lootBack(); const first = last && !freed(city); if (last) S.freed = [...new Set([...(S.freed || []), city])]; save();
      if (window.SND && SND.musicNext) SND.musicNext('slice_supply');   // 승리 곡(5초)이 끝나면 이어서
      if (!last) { SND3('supply.in'); preScene(scoutBg(S.enemy)); if (BRIDGE()) STORY.warm(BRIDGE()); if (PREP3 && calmBg()) setTimeout(() => RA.city3(SLICE_MAP, fieldNow(S, ks[i + 1])), 1200); }   // 3탄: 보급·정찰 화면을 보는 동안 다음 도시를 뒤에서 조금씩 지어 출격을 앞당김
      const be = RA.endPanel(last ? endHTML(window.S3 ? keyHTML(why, true) : whyHTML(why), city, BU)
        : supplyHTML(`${eul(E.name)} 되찾았습니다. ${rest ? '사직야구장 정비소에 들러 기체를 모두 수리했습니다. ' : ''}다음 스테이지에서 쓸 보급을 하나 고르세요`, why, supplyCards()));
      if (window.S3) putReport(be, WK, true);
      if (last && FLOW) { const m = document.createElement('button'), g = be.querySelector('.b .go'); m.className = 'go'; m.dataset.a = 'map'; m.textContent = '작전 지도로'; g.className = ''; g.before(m); m.onclick = () => { RA.close3D(); renderAll(); FLOW.go('map', first && city); }; }   // 첫 해방이면 지도가 청록으로 바뀌는 장면부터
      if (LOOP) be.querySelector('[data-a=garage]').firstChild.textContent = '로비로';
      if (BOX && GACHA3.box().tickets) { const m = document.createElement('button'), g = be.querySelector('[data-a=garage]'); m.className = last ? '' : 'alt'; m.dataset.a = 'box'; g.before(m); m.onclick = () => FLOW.open('supply', { over: true }); boxBtn(); }
      if (last) { const st = city === 'seoul' ? STORY.play('end') : null; endScene(be, RA, S.team.map(specOf), STORY.enabled ? st : null, city); }
      be.querySelectorAll('[data-b]').forEach(c => { c.onmouseenter = () => SND3('supply.hover'); c.onclick = () => { S.bonus = c.dataset.b; save(); SND3('supply.pick'); be.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('pick', x === c)); be.querySelector('[data-a=next]').classList.remove('wait'); }; });
      // 보급을 고르기 전에 나가면 보급을 잃으므로, 카드만 한 번 반짝이고 기다림
      const needPick = f => () => { if (last || S.bonus) return f(); const c = be.querySelector('.cards'); c.classList.remove('need'); void c.offsetWidth; c.classList.add('need'); };
      be.querySelector('[data-a=garage]').onclick = needPick(LOOP ? toLobby : () => { RA.close3D(); renderAll(); });
      const nx = be.querySelector('[data-a=next]'); if (nx) { nx.classList.add('wait'); nx.onclick = needPick(() => { const st = BRIDGE() ? STORY.once(BRIDGE()) : null; showScout(); return st; }); }   // 다음 스테이지로 가는 짧은 장면이 정찰 화면을 덮고 시작해, 끝나면 같은 자리의 정찰 그림으로 이어짐
      const ag = be.querySelector('[data-a=again]'); if (ag) ag.onclick = () => { S[DONE[city]] = 0; S.op = city; S.enemy = ks[0]; save(); if (LOOP) return toLobby(); RA.close3D(); renderAll(); };
      const rf = be.querySelector('[data-a=refight]'); if (rf) rf.onclick = needPick(() => refight(ks[i]));   // 방금 이긴 상대와 한 번 더(3탄)
      return; }
    // 체험판엔 방패가 없어 방패 추천은 무기 칸으로 돌림(TRIAL-v0 0장 6번)
    // 진 이유 카드(TRIAL-v0 7-1, 14장): 순위대로, 같은 칸은 한 장만, 최대 3장. 조언은 체험판 7종으로 할 수 있는 일만
    const num = t => (t.match(/[\d.]+/) || [''])[0];
    // 고칠 수 있는 원인이 먼저, '무기·머리가 부서짐' 같은 결과는 뒤(거의 모든 패배에 나와 늘 같은 카드가 되므로)
    const FIX = [
      [/과적/, 'legs', t => t, null, '캐터필러'],
      [/궁극기를 한 번도/, 'ult', t => t, '전투 중 궁극기 버튼이 빛나면 누르세요. 한 번만 써도 승률이 크게 오릅니다.', '빛날 때 누르기'],
      [/튕겼/, 'weapon', t => t, '상대 정면 장갑은 92mm라 기관포(관통 73mm)로는 뚫리지 않습니다. 대구경 포(관통 167mm)를 다세요.', '대구경 포'],
      [/옆·뒤를/, 'legs', t => t, '옆은 64mm, 뒤는 41mm로 얇습니다. 빠른 이족 하체로 바꾸거나 상대 하체를 먼저 부수세요.', '이족'],
      [/내 장갑을 뚫/, 'order', t => t, '대구경 포는 정면 92mm도 뚫습니다. 상대가 과열됐을 때 전진 압박으로 끊으세요.', '근접 돌격'],
      [/예고를 .*놓쳤/, 'retry', t => t, '예고 창의 고리가 끝까지 줄었을 때 추천 버튼을 누르면 반격하고 궁극기가 25% 찹니다.', '예고에 맞추기'],
      [/(머리가|관제 모듈이) 고장/, 'head', t => `관제 모듈이 고장 나 ${num(t)}초 동안 예고를 못 봤습니다`, '고장 난 동안에는 성능이 1단계로 떨어집니다. 더 튼튼한 중장갑 헤드로 바꾸세요.', '중장갑 헤드'],
      [/재장전하는 동안/, 'weapon', t => t, '반대쪽에 무기를 하나 더 달면 재장전 중에도 쏩니다.', '하나 더'],
      [/무기가 (모두 )?부서져|내 무기가 부서져/, 'weapon', () => '무기를 모두 잃고 몸으로 부딪쳐 싸움', '무기 장갑은 5mm로 얇습니다. 양쪽에 하나씩 달면 하나가 부서져도 계속 쏩니다.', '양쪽에 하나씩'],
      [/(머리\(통제 장치\)가|관제 모듈이) 부서/, 'head', () => '관제 모듈 파괴', '관제 모듈이 없으면 예고도 명령도 쓸 수 없습니다. 중장갑 헤드(28mm)가 정찰 헤드(26mm)보다 잘 버팁니다.', '중장갑 헤드'],
      [/못 피했/, 'legs', t => t, '대구경 포탄은 빨라서 피하기 어렵습니다. 기관포탄은 이족 기체가 잘 피합니다.', '이족']];
    if (AIM) for (const f of FIX) { const t = TXT.tips.find(([k]) => f[0].source.includes(k)); if (t) f[3] = t[1]; }
    // 추천할 부품을 이미 달고 있으면 다른 칸을 추천
    const two = t => t.weps.length > 1, big2 = t => t.weps.some(w => w.name === SC), HAS = { '중장갑 헤드': t => t.head === HA, 캐터필러: t => t.legs === LT, 이족: t => t.legs === LB, '대구경 포': big2, '양쪽에 하나씩': two, '하나 더': two };
    const ALT = { '중장갑 헤드': ['order', '관제 모듈은 이미 튼튼한 부품입니다. 전투 성향을 거리 유지로 바꿔 덜 맞게 하세요.', '거리 두기'], 캐터필러: ['weapon', '하체는 이미 적재량이 가장 큰 부품입니다. 무기를 하나 떼거나 가벼운 기관포로 바꾸세요.', '무게 덜기'], 이족: ['order', '하체는 이미 빠른 부품입니다. 전투 성향을 바꾸세요.', '성향 바꾸기'], '대구경 포': ['order', '관통력은 충분합니다. 전투 성향을 근접 돌격으로 바꿔 가까이에서 쏘세요.', '붙어 싸우기'], '양쪽에 하나씩': ['legs', '무기는 이미 2문입니다. 오래 버티는 캐터필러나 피하기 쉬운 이족 하체로 바꾸세요.', '다른 하체'], '하나 더': ['order', '무기는 이미 2문입니다. 전투 성향을 거리 유지로 바꿔 재장전 중에 덜 맞게 하세요.', '거리 두기'] };
    // 추천대로 바꿨다가 더 나빠지는 조언 막기: 이족에 실으면 하중을 넘기는 기체, 이미 쓰고 있는 성향
    const WANT = { '거리 두기': '카이팅', '근접 돌격': '돌격', '붙어 싸우기': '돌격' };
    const better = (t, y, bounced) => {
      const chip = t.chip || CHIP_DEF[BY[t.head].type], heavy = n => SIM.loadOf(buildOf(n)).over > 0;
      // '튕겼어요' 카드인데 이미 대구경 포가 있을 때: '관통은 충분해요'라고 하면 앞뒤가 안 맞음. 무엇이 왜 튕겼는지를 말함
      if (bounced && y[2] === '붙어 싸우기') y = chip === '돌격' ? ['order', '정면 92mm는 기관포가 뚫지 못하고, 포도 비스듬히 맞으면 튕깁니다. 전투 성향을 무기 우선으로 바꾸면 장갑이 5mm인 무기를 노립니다.', '무기 우선'] : ['order', t.weps.some(w => w.name === SM) ? '포는 뚫었지만 함께 쏜 기관포가 정면 92mm에 튕겼습니다. 전투 성향을 근접 돌격으로 바꾸면 기관포도 옆 장갑을 뚫습니다.' : '포는 92mm를 뚫지만 비스듬히 맞으면 튕깁니다. 전투 성향을 근접 돌격으로 바꿔 옆을 노리세요.', '붙어 싸우기'];
      // 무기 둘이 다 부서졌을 때: 탄이 튕겨서 졌으면 포부터, 아니면 캐터필러. 이족과 캐터필러를 번갈아 권하지 않음
      if (y[2] === '다른 하체') {
        if (!big2(t) && (r.reasons || []).some(q => /튕겼/.test(q.title))) y = ['weapon', '무기가 2문인데도 탄이 정면 장갑(92mm)에 튕겼습니다. 한쪽을 대구경 포(관통 167mm)로 바꾸세요.', '대구경 포'];
        else if (t.legs === LT) y = ['order', '무기는 이미 2문이고 하체도 튼튼합니다. 전투 성향을 거리 유지로 바꿔 덜 맞게 하세요.', '거리 두기'];
        else y = ['legs', '무기는 이미 2문입니다. 더 오래 버티는 캐터필러로 바꾸세요.', '캐터필러']; }
      if (y[2] === '이족' && heavy({ ...t, legs: LB })) y = ['order', '지금 무기는 이족 하체의 적재량을 넘어 더 느려집니다. 하체는 그대로 두고 전투 성향을 거리 유지로 바꾸세요.', '거리 두기'];
      if (y[0] === 'order' && WANT[y[2]] === chip) y = ['order', '이미 그 성향입니다. 무기 우선으로 바꿔 상대 화력부터 줄이세요.', '무기 우선'];
      return y; };
    const li = Math.max(0, r.last), rs = [], used = new Set();
    // 바로 앞 패배에서 보여 준 이유는 뒤로 미뤄 다른 이유부터 보여 줌. 과적만은 고칠 때까지 맨 앞
    const seen = S.seenWhy || [], late = f => f !== FIX[0] && f[1] !== 'ult' && seen.includes(String(f[0])) ? 1 : 0, shown = [];
    for (const f of [...FIX].sort((a, b) => late(a) - late(b))) { const [re, slot, ttl, tip, hint] = f; if (rs.length >= 3) break; if (used.has(slot)) continue; const x = (r.reasons || []).find(y => re.test(y.title) && !(/고장 나/.test(y.title) && +num(y.title) < 1)); /* 1초도 안 되는 고장은 진 이유가 아님 */ if (!x) continue; const ia = x.ia ?? li, has = HAS[hint] && HAS[hint](S.team[ia]), y = better(S.team[ia], has ? ALT[hint] : [slot, tip || x.tip || '', hint], /튕겼/.test(x.title)); if (used.has(y[0])) continue; used.add(y[0]); shown.push(String(re)); rs.push({ ...x, slot: y[0], ia, title: `${NM(ia)}: ${ttl(x.title)}`, tip: y[1], hint: y[2] }); }
    S.seenWhy = shown; save();
    const PART = (k, T0) => k === 'legs' ? T0.legs : k === 'weapon' ? T0.weps[0].name : T0.head, GO = { legs: '하체 바꾸기', head: '관제 모듈 바꾸기', order: '전투 성향 바꾸기', weapon: '무기 바꾸기', ult: '다시 싸우기', retry: '다시 싸우기', aim: '다시 싸우기' };
    const now = (k, T0) => k === 'weapon' ? T0.weps.map(w => PARTN.of(w.name)).join(' + ') : k === 'order' ? `전투 성향 ${(CHIPS.find(c => c[0] === (T0.chip || CHIP_DEF[BY[T0.head].type])) || ['', '거리 유지'])[1]}` : PART(k, T0);
    if (!rs.length) rs.push({ slot: 'order', ia: li, title: `${JO(li, '이가')} ${r.round}라운드에 먼저 쓰러짐`, tip: '상대에게 약점 원이 뜨면 바로 누르고 탄을 고르세요. 전투 성향을 바꾸면 싸우는 거리가 달라집니다.', hint: '성향 바꾸기' });   // 너무 빨리 져서 기록이 모자라도 한 장은 보여 줌
    if (AIM) { const c = aimLose(AW); rs.forEach(x => { x.title = plain(x.title); x.tip = plain(x.tip); }); if (c) rs.splice(rs[0].slot === 'legs' && /과적/.test(rs[0].title) ? 1 : 0, 0, { ...c, ia: li }); rs.length = Math.min(3, rs.length); r.rec = { ...r.rec, aim: AW }; }
    // 2탄 보스: 정면이 두꺼워 포만으로는 거의 못 이기고, 분사포와 철퇴는 한 기체에 함께 달아야 세짐(기획 2팀 측정: 1호에 함께 45%, 다른 기체에 나누면 2~15%) → 맨 앞에서 권함
    const bossB = lookOf(E.team[0]);
    if (bossB && E.team[0].kit) { rs.unshift({ slot: 'order', ia: li, title: `${E.names[0]}의 정면을 뚫지 못함`, tip: '지지대를 박은 동안 앞은 단단하고 옆과 뒤는 약합니다. 전투 성향을 근접 돌격으로 바꿔 붙으면 지지대를 풀고, 그때 크게 다칩니다.', hint: '붙어 싸우기' }); const u = new Set(); rs.splice(0, rs.length, ...rs.filter(x => !/92mm|64mm/.test(x.tip || '') && !u.has(x.slot) && u.add(x.slot)).slice(0, 3)); }
    else if (bossB) {
      const ACID = '바이퍼 화학 분사기', MACE = '공성 철퇴', LQ = '4족 하체', SH = '팔 방패', has = (t, f) => t.weps.some(w => BY[w.name].family === f && !BY[w.name].stats.미는힘), who = f => S.team.findIndex(t => has(t, f)), both = S.team.findIndex(t => has(t, '화학') && has(t, '근접')), a = who('화학'), m = who('근접');
      const front = `어둑시니 정면 장갑 ${BY[bossB.body].stats.정면_유효_mm}mm`; let c = null;
      if (both < 0) {
        const ia = a < 0 && m < 0 ? 0 : m >= 0 ? m : a, need = m >= 0 ? ACID : MACE;
        c = a < 0 && m < 0 ? { slot: 'weapon', ia, pic: ACID, title: front, tip: `${NM(0)}의 무기를 ${ACID}와 ${MACE}로 모두 바꾸세요. 장갑을 녹이면서 붙어서 부수는 방법이 가장 빠릅니다.`, hint: '둘을 함께 달기' }
          : { slot: 'weapon', ia, pic: need, title: front, tip: `${NM(ia)}에 ${need}도 함께 다세요. 한 기체가 장갑을 녹이면서 부수는 방법이 가장 빠릅니다.`, hint: `${need} 달기` };
      } else {
        const t = S.team[both], quad = t.legs === LQ, sh = t.weps.some(w => isSh(w.name));
        if (!quad || !sh) {   // 둘 다 있는데 졌으면 버티는 쪽: 4족 + 방패. 하중을 실제로 계산해 넘으면 표준 바디까지 권함
          const n = b => { const r = { ...t, legs: LQ, body: b, weps: [{ name: ACID }, { name: MACE }, { name: SH }] }; return SIM.loadOf(buildOf(r)); }, own = n(t.body), sb = own.over > 0 && t.body !== SB, l = sb ? n(SB) : own;
          c = { slot: quad ? 'weapon' : 'legs', ia: both, pic: quad ? SH : LQ, title: `${JO(both, '이가')} 장갑을 녹이기 전에 쓰러짐`, tip: `${quad ? '' : '4족 하체로 바꾸고 '}${sb ? `${SB}와 ` : ''}방패, 철퇴, 화학 분사기를 함께 다세요(무게 ${Math.round(l.tot)}, 적재 ${BY[LQ].stats.적재}).`, hint: quad ? '방패 달기' : '4족 하체' }; }
      }
      // 보통 상대의 장갑(정면 92·옆 64mm)을 말하는 조언은 보스와 안 맞으므로 뺌
      const keep = rs.filter(x => !/92mm|64mm/.test(x.tip || '') && !(c && (x.slot === 'weapon' || x.slot === c.slot)));
      if (!c && !keep.length) c = { slot: 'order', ia: both, title: `${JO(both, '이가')} ${r.round}라운드까지 교전`, tip: '조립은 이미 가장 효과적인 구성입니다. 녹인 장갑은 다음 라운드에도 남으니, 바디를 먼저 녹이고 같은 곳을 이어서 부수세요.', hint: '성향 바꾸기' };
      rs.length = 0; if (c) rs.push(c); rs.push(...keep.slice(0, 3 - rs.length));
    }
    // 마지막 기체끼리 상대의 자폭으로 함께 쓰러진 패배: 왜 졌는지부터 말해 줌(자폭한 쪽 승리 규칙)
    if (r.boom) { rs.unshift({ slot: 'retry', ia: li, title: `${lookOf(E.team[0]) ? E.names[0] : '상대'}의 자폭에 함께 쓰러짐`, tip: '함께 쓰러지면 자폭한 쪽이 승리합니다. 달려오는 동안 맞혀 넘어뜨리면 자폭을 막을 수 있습니다.', hint: '돌진 막기' }); rs.length = Math.min(3, rs.length); }
    SND3('defeat.hit'); rs.forEach((x, i) => setTimeout(() => SND3('reason.flip'), 120 + i * 140));
    const be = RA.endPanel(loseHTML(`${E.name}에서 졌습니다. ${r.round}라운드에 ${JO(li, '이가')} 쓰러졌습니다`, r.rec, rs.map(x => ({ title: x.title, tip: x.tip, img: thumbOf(x.pic || PART(x.slot, S.team[x.ia])), ev: x.slot === 'aim' ? x.ev : x.slot === 'retry' ? '부품은 바꾸지 않아도 됩니다' : x.slot === 'ult' ? '궁극기 사용 0번' : `지금 ${NM(x.ia)}: ${now(x.slot, S.team[x.ia])}`, go: GO[x.slot], hint: x.hint })), key && key.t));
    if (window.S3) putReport(be, WK, false);
    be.querySelectorAll('.card').forEach(c => c.onclick = () => { const x = rs[+c.dataset.i]; if (/ult|aim|retry/.test(x.slot)) return be.querySelector('[data-a=retry]').click(); S.cur = x.ia; save(); RA.close3D(); flashSlot(x.slot); });
    if (FLOW) { const l = document.createElement('button'); l.className = 'alt'; l.dataset.a = 'lobby'; l.textContent = '로비로'; be.querySelector('.row').appendChild(l); l.onclick = toLobby; }
    be.querySelector('[data-a=garage]').onclick = () => { RA.close3D(); renderAll(); };
    be.querySelector('[data-a=retry]').onclick = () => { hop(); };
  }
  // 하중을 넘긴 채 출격하면 막지 않고 한 줄만 확인. 같은 조립은 한 번만 물음. 출격 문 연출(battle-cut.js)보다 먼저 받아야 해서 window 에서 잡음
  let okLoad = ''; const overs = () => S.team.map((r, i) => [NM(i), SIM.loadOf(buildOf(r))]).filter(([, l]) => l.over > 0 && Math.round(l.spdCut * 100) > 0), hideOver = () => { const d = $('gOver'); if (d) d.remove(); };
  if (SLICE) addEventListener('click', e => { const go = e.target.closest && e.target.closest('#gGo'); if (!go) { if (!(e.target.closest && e.target.closest('#gOver'))) hideOver(); return; } const o = overs(), k = JSON.stringify(S.team); if (go.disabled || !o.length || k === okLoad) return;
    e.stopImmediatePropagation(); e.preventDefault(); hideOver(); GOING = false;   /* 정찰·결과 화면에서 바로 출격(hop)하다 여기서 멈추면 조립 화면이 다시 보이므로 그리기를 되살림. 안 그러면 정비 창의 마지막 그림이 남고 이름표가 한곳에 겹치고 휠도 안 먹음(2026-12-25 윤호) */
    const d = document.createElement('div'); d.id = 'gOver'; d.setAttribute('role', 'alertdialog');
    d.innerHTML = `<span>${o.map(([n, l]) => `${n} 지금 속도 <b>-${Math.round(l.spdCut * 100)}%</b>`).join(' · ')}</span><button>그래도 출격</button>`; document.body.appendChild(d); const b = d.querySelector('button'); b.focus(); b.onclick = () => { okLoad = k; d.remove(); $('gGo').click(); }; }, true);
  // 전리품 노획(2탄). 노획품은 세 판 동안만: 처음 붙이기 전 편성을 S.base에 적어 두고, 판1을 새로 시작하거나 판3을 이기면 되돌림
  let RUNB = null; const LOOT = window.LOOT ? lootUI({ T, RA, BY, SIM, ren, cv, isSh, wepMax: r => wepMax(r), thumb: n => thumbOf(n), cant: noSwing, snd: SND3, lite: lowQ, UZ, partsOf, need: a => P3.need(a), short: n => window.S3 ? PARTN.of(n) : n.replace('다총열 ', '').replace('4연장 미사일', '미사일').replace(/ (화학 분사기|대구경 포|분사포|미사일|하체|바디)$/, ''),
    make: (r, spec, team) => { RA.P3.env = env; RA.P3.toon = false; try { return RA.makeRobot3D({ ...spec, team }); } finally { RA.P3.env = null; RA.P3.toon = true; } },
    build: r => buildOf(r), rebuild: (r, i) => { const b = tune(buildOf(r), r); if (BONUS[RUNB]) BONUS[RUNB].ap(b, i); return { spec: specOf(r), build: b }; },
    taken: (i, r) => { if (!S.base) S.base = JSON.parse(JSON.stringify(S.team)); S.team[i] = JSON.parse(JSON.stringify(r)); save(true); },
    spare: { get: () => S.spare || [], set: L => { if (!S.base) S.base = JSON.parse(JSON.stringify(S.team)); S.spare = JSON.parse(JSON.stringify(L)); WAS = null; save(true); } } }) : null;
  const lootBack = () => { if (LOOT && S.base) { S.team = S.base; delete S.base; delete S.spare; shown = null; save(); renderAll(); } }; if (LOOT) window.__loot = LOOT;
  // 지금 편성과 고른 상대로 한 판에 나올 기체들(bon = 이번 판 보급)
  const matchOf = bon => { const E = ENEMIES[S.enemy]; return {
      my: S.team.map((r, i) => { const b = tune(buildOf(r), r); if (SLICE && BONUS[bon]) BONUS[bon].ap(b, i); return { name: NM(i), spec: specOf(r), build: b, hp: null, dead: false, ...(LOOT ? { asm: JSON.parse(JSON.stringify(r)) } : {}) }; }),
      en: E.team.map((r, i) => ({ key: S.enemy, name: E.names ? E.names[i] : `${E.name.replace(' 팀', '')} ${i + 1}`, spec: { ...specOf(r), livery: LIVERY[S.enemy] }, build: dress(SIM, r, buildOf(r)), boss: !!lookOf(r), hp: r.worn ? { body: Math.round(buildOf(r).bodyStat.hp * r.worn) } : null, dead: false, ...(LOOT ? { asm: r } : {}) })) }; };   // worn = 낡은 기체(바디를 깎인 채 출격)
  $('gGo').onclick = async () => {
    { const c = cityOf(S.enemy), ks = keysOf(c); if (LOOP && doneOf(c) >= ks.length && S.enemy === ks[0]) S[DONE[c]] = 0; }   // 다 되찾은 뒤 첫 스테이지부터 다시(위 sortie와 같음)
    if (FLOW) FLOW.free();   // 재워 둔 로비까지 버리고 전투에 자리를 내줌
    GOING = true; bootSkip = true; const b = $('gGo'); b.disabled = true; const t0 = b.innerHTML; b.textContent = '경기장 준비 중…';
    WHY = newWhy(); WK = newKey(); AW = newAim(); window.__aimStage = cell(S.enemy) ? '판3' : S.enemy; const kit = AIM ? kitOf(S.enemy, S.cleared) : null; S.fought = 1; delete S.scars; const E = ENEMIES[S.enemy], bon = S.bonus; if (SLICE && bon) { S.bonus = null; save(); }   // 보급은 한 판만(승패가 나기 전에 나가면 돌려줌: onClose)
    if (S.enemy === '판1' || S.enemy === '부산1') lootBack(); if (LOOT && S.spare) { for (const x of S.spare) { x.hp = x.max; delete x.tag; } save(); } RUNB = bon; const make = () => matchOf(bon);
    await P3.needToon([...S.team, ...E.team].flatMap(partsOf)).catch(e => { GOING = false; throw e; }); if (SLICE && !picsOk) await P3.need([SC, SM]).then(() => picsFor([...S.team, ...E.team].flatMap(partsOf).concat(SC, SM))).catch(e => console.warn(e)); IOS3.free(P3.src);   // 경기에 나올 부품은 모두 받은 뒤 시작. 아이폰은 조립 화면 그림을 그래픽카드에서 내려놓음
    if (LOOT) LOOT.warm(E.team[0], { ...specOf(E.team[0]), livery: LIVERY[S.enemy] });
    if (BU) await bossReady(S.enemy, SIM).catch(e => console.warn('보스 행동을 못 받음', e));
    try { await RA.open3D(SLICE ? { map: SLICE_MAP, variant: fieldNow(S, S.enemy), onSim: (sim, map) => putTod(S, sim, S.enemy, map), make, slice: true, aimKit: kit, ...(LOOT ? { loot: LOOT.open } : {}), title: E.name, onRound: st => { tally(WHY, st); keyTally(WK, st); if (AIM) tallyAim(AW, st); }, onEnd: sliceEnd, onClose: () => { if (bon && !S.bonus && !$('b3d').dataset.result) { S.bonus = bon; save(); renderBottom(); } bgm('slice_hangar'); if (LOOP && !$('b3d').dataset.result && !FLOW.at) FLOW.go('lobby'); }, music: { battle: musicOf(S.enemy), final: musicOf(S.enemy), win: 'slice_win', lose: 'slice_lose' } } : { map: S.map, make }); } finally { GOING = false; b.innerHTML = t0; renderStats(); }
  };
  // 설계도(JSON): 부품 id + 무기마다 부착점(바디 기준)·면 방향·회전. 형식은 docs/BLUEPRINT.md
  const ID = {}; for (const p of SLICE ? P3.std : P3.list) ID[p.id] = p;
  const toBlueprint = (r, nick) => ({ format: 'robot-arena.blueprint', version: 1, ...(nick ? { nick } : {}), name: [r.legs, r.body, r.head].map(PARTN.of).join('·'),
    parts: { legs: BY[r.legs].id, body: BY[r.body].id, head: BY[r.head].id },
    ...(r.armor ? { armor: r.armor } : {}), ...(r.plate ? { plate: r.plate } : {}), ...(r.booster ? { booster: 1 } : {}),
    weapons: r.weps.map(w => ({ id: BY[w.name].id, ammo: w.ammo || '철갑탄', at: w.at || null, ...(w.slot != null ? { slot: w.slot } : {}) })) });
  const fromBlueprint = d => {
    if (!d || d.format !== 'robot-arena.blueprint') throw new Error('설계도 파일이 아닙니다');
    if (d.version > 1) throw new Error('최신 버전에서 만든 설계도입니다(v' + d.version + ')');
    const nm = (id, part) => { const p = ID[id]; if (!p || p.part !== part) throw new Error('게임에 없는 부품입니다: ' + id); return p.name; };
    const r = { legs: nm(d.parts.legs, 'legs'), body: nm(d.parts.body, 'body'), head: nm(d.parts.head, 'head'), weps: (d.weapons || []).slice(0, 6).map(w => ({ name: nm(w.id, 'weapon'), ammo: w.ammo || '철갑탄', ...(w.at ? { at: w.at } : {}), ...(w.slot >= 0 && w.slot < 4 ? { slot: w.slot | 0 } : {}) })) };
    if (/^(thin|thick)$/.test(d.armor)) r.armor = d.armor; if (typeof d.plate === 'number' && d.plate) r.plate = Math.max(-1, Math.min(1, d.plate)); if (d.booster) r.booster = 1;
    if (!r.weps.length) throw new Error('무기가 없는 설계도입니다'); return r; };
  window.__blueprint = { get: () => toBlueprint(S.team[S.cur], nickOf(S, S.cur)), set: d => { const r = fromBlueprint(d), no = (fixType(r), COUNT && lack(left(), S.team[S.cur], r)); if (no) throw new Error(`${PARTN.of(no)} 부품이 모자랍니다`); S.team[S.cur] = r; if (cleanNick(d.nick)) setNick(S, S.cur, d.nick); save(); shown = null; if (FEEL) BOUNCE = { kind: 'legs' }; renderAll(); } };
  $('gAsm').onclick = playAsm; $('gSkip').onclick = endAsm;
  $('gcv').parentNode.append(armUI, armTags); if (N3 && window.S3) { const b = document.createElement('button'); b.id = 'gNew3'; b.textContent = '새 기능'; b.title = '새 기능을 하나씩 켜고 끕니다'; b.style.cssText = $('gArm').style.cssText; b.onclick = N3.panel; armUI.append(b); }
  if (FIRE) { const b = document.createElement('button'); b.id = 'gFire'; b.textContent = '시험 사격'; b.title = '장착한 무기를 한 번씩 쏩니다. 방패는 앞으로 펼칩니다. (T 키)'; b.style.cssText = $('gArm').style.cssText; armUI.prepend(b); armUI.style.flexDirection = 'row'; armUI.style.alignItems = 'flex-start'; $('gArmC').style.cssText += ';position:absolute;top:44px;right:0;white-space:nowrap';
    const go = () => { if (!robot || ASMG || BNC || wdrag || (SG.mu && SG.mu.held)) return; armUp = robot; (robot.arms || []).forEach(A => A && BodyArm.ready(A)); FIRE.fire(robot, gunList()); }; b.onclick = go; addEventListener('keydown', e => { if ((e.key === 't' || e.key === 'T' || e.key === 'ㅅ') && !e.repeat && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement?.tagName) && !document.body.classList.contains('titleOn') && !$('b3d').classList.contains('open')) go(); }); }
  if (N3 && N3.dial && window.S3) { let spin = 0;   // 장갑 두께 창: 막대를 끄는 동안은 숫자와 색만, 닫을 때 이름표까지 새로
    DIAL = window.__dial = armorDial({ T, SIM, N3, BY, ren, qOf, isSh, host: $('gcv').parentNode, btn: $('gArm'), rec: () => S.team[S.cur], build: buildOf, robot: () => robot, foe: () => ENEMIES[S.enemy], live: renderStats,
      look: a => { const from = yaw, d = Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw)), t0 = performance.now(), id = ++spin; auto = false; (function go() { if (id !== spin || pts.size) return; const u = Math.min(1, (performance.now() - t0) / 350); yaw = from + d * u * u * (3 - 2 * u); if (u < 1) requestAnimationFrame(go); })(); },
      done: () => { shown = JSON.stringify(S.team[S.cur]); save(); renderAll(); }, shut: d => { ARM = null; if (d) { shown = null; renderAll(); } } }); }
  $('gArm').onclick = DIAL ? () => { ARM = DIAL.open ? null : []; DIAL.set(!DIAL.open); } : () => { ARM = ARM ? null : []; renderArmor(); }; $('gArmW').onchange = renderArmor; $('gArmD').oninput = renderArmor;
  window.__armor = { on: () => { ARM = []; renderArmor(); return ARM; }, set: (i, d) => { $('gArmW').value = i; $('gArmD').value = d; renderArmor(); return ARM; } };
  $('gSave').onclick = () => { const d = window.__blueprint.get(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(d, null, 2)], { type: 'application/json' })); a.download = `설계도-${(d.nick || d.name).replace(/[\\/:*?|]/g, '_')}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  $('gLoad').onclick = () => $('gFile').click();
  $('gFile').onchange = async () => { const f = $('gFile').files[0]; $('gFile').value = ''; if (!f) return; try { window.__blueprint.set(JSON.parse(await f.text())); $('gMsg').textContent = '설계도를 불러왔습니다'; } catch (e) { $('gMsg').textContent = '불러오기 실패: ' + (e instanceof SyntaxError ? '설계도 파일이 아닙니다' : e.message); } };
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('b3d').classList.contains('open')) document.getElementById('b3close').click(); });
  if (SLICE) SG = sliceGarage({ wepMax, foe: () => { const E = ENEMIES[S.enemy], r = E.team[0]; return { name: E.name, head: (lookOf(r) || r).head }; }, CAP, kit: () => kitOf(S.enemy, S.cleared), isSh, shMax, noSwing, fixType, ...(COUNT ? { left, lack: (now, next) => lack(left(), now, next) } : {}), gunsOf, shLast, qOf, T, SIM, S, BY, P3, cv, cam, sc, buildOf, starsOf, chipKo, save, renderAll, named: () => { const g = $('gName'); g.textContent = [NM(S.cur), ...g.textContent.split(' · ').slice(-3)].join(' · '); }, thumbOf, bounce: b => { BOUNCE = b; }, snd: SND3, feel: FEEL, armor: () => ARM });
  // 제목부터 띄우고, 가려져 안 보이는 부품 카드 그림(가장 느린 일)은 그 뒤에 그림
  if (SLICE && !/[?&]notitle/.test(location.search)) { title(); ld.remove(); await new Promise(r => setTimeout(r, 60)); }
  if (PREP3 && document.body.classList.contains('titleOn')) {   // 3탄 제목: 파일만 받아 두고, 화면에 그리는 일은 시작을 누른 뒤에
    P3.loadAll([...S.team.flatMap(partsOf), ...ENEMIES[S.enemy].team.flatMap(partsOf)]).catch(() => {}); if (RA.preMap3) RA.preMap3(SLICE_MAP); window.__titleReady = true;
    if (FLOW && !RA.slowGL3()) setTimeout(() => { if (!bootRun && document.body.classList.contains('titleOn')) FLOW.preload(lobbyOpt()); }, 300);   // 제목을 보는 동안 로비를 미리 열어 둠
    await bootWait; }
  if (!env) env = RA.envFor3(ren);
  else if (PREP3) booted = true;
  // 부품 카드 그림은 한 장씩: 재질을 뒤에서 만들어 두고 찍어 로비가 굳지 않게
  if (PREP3 && !booted) { if (!bootFast) await P3.need(P3.list.map(p => p.name)).catch(() => {}); await pics(); if (!bootSkip) await softRobot(); }
  renderAll(); ld.remove(); window.__firstParts = Object.keys(P3.src).length;   // 검사용: 첫 화면에 받은 부품 수
  // 화면이 뜬 뒤 뒤에서: 우리 팀 나머지 → 고른 상대 팀 → 남은 부품 전부
  P3.loadAll([...S.team.flatMap(partsOf), ...ENEMIES[S.enemy].team.flatMap(partsOf)]).then(() => { window.__partsAll = true; return P3.needToon([...S.team, ...ENEMIES[S.enemy].team].flatMap(partsOf)); }).catch(() => {});
  if (SLICE && RA.preMap3) RA.preMap3(SLICE_MAP);
  reel = () => { if (!window.REEL3 || !BOSS) return; const N = ENEMIES.판1.team[0], Z = ENEMIES.판3.team[0], bot = (r, k) => ({ name: '', spec: { ...specOf(r), livery: LIVERY[k] }, build: buildOf(r), hp: null, dead: false });   // 제목 화면 예고편(title-reel.js): 내 1호, 순찰 이족, 어둑시니
    P3.needToon([S.team[0], N, Z].flatMap(partsOf)).then(() => REEL3.ready({ map: SLICE_MAP, variant: '판3', make: () => ({ my: [bot(S.team[0])], en: [bot(N, '판1'), bot(Z, '판3')] }) })).then(() => { if (!REEL3.on) heat(); }).catch(e => console.warn('예고편 준비 실패', e)); };
  // 조립하는 동안 전투용 셰이더를 뒤에서 미리 만들어 첫 출격이 멈추지 않게(1초 뒤, 출격을 누르면 바로 그만둠)
  heat = (ms = 1000) => { if (RA.heat3) return new Promise(r => setTimeout(r, ms)).then(() => P3.needToon([...S.team, ...ENEMIES[S.enemy].team].flatMap(partsOf)).then(() => BU && bossReady(S.enemy, SIM)).then(() => { if (!$('gGo').disabled) return RA.heat3({ map: SLICE_MAP, variant: fieldNow(S, S.enemy), make: () => matchOf(null), slice: true, keep: PREP3 }); })).catch(() => {}); };
  // 2탄: 제목 뒤에서 조립 화면의 그림과 재질을 조금씩 그래픽카드에 맡겨 둔 다음 예고편을 준비(한꺼번에 몰리면 제목이 굳음)
  const onTitle = () => document.body.classList.contains('titleOn'), calm = async () => { if (window.S2 && RA.gentle3 && robot) { try { await ren.compileAsync(sc, cam); await RA.gentle3(ren, sc, cam, { dead: () => !onTitle() }); } catch (e) { console.warn('조립 화면 미리 맡기기 실패', e); } } if (onTitle()) reel(); };
  if (PREP3) bootDone(); else if (onTitle()) setTimeout(calm, 400); else if (SLICE) heat();
  window.__gunAt = i => { const c = cv.getBoundingClientRect(), v = new T.Box3().setFromObject(robot.guns[i].g).getCenter(new T.Vector3()).project(cam); return [c.left + (v.x + 1) / 2 * c.width, c.top + (1 - v.y) / 2 * c.height]; };   // 검사용: 붙은 무기의 화면 자리
  window.__gspec = i => specOf(S.team[i]); window.__gcam = (y, p, d) => { yaw = y; pitch = p; dist = d; auto = false; }; window.__gcam.at = () => [dist, fitD, camY, yaw, pitch].map(v => +v.toFixed(3)).join(' '); window.__garageReady = true;
}
