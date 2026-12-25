/* 체험판(?slice=1) 격납고 조립 화면. 디자인 시안 v2(slice-ui/v2/조립화면.png, UI-SPEC 5장)를 옮긴 것.
   garage.js가 상태(팀·부품)와 3D 기체를 들고 있고, 여기는 격납고 배경·지시선·부품 카드·막대만 그린다.
   수치는 모두 전투 계산(SIM.C.weapons, SIM.loadOf)과 부품 데이터에서 읽는다(시안의 예시 숫자는 쓰지 않음) */
import { keyHTML } from './win-key.js';
import { reportHTML, REPORT_CSS } from './stage-text.js';
import { cityOf } from './busan-trial.js';
import { mountUI, MOUNT_CSS, SLOT, slotOf, slotIdx } from './garage-mount.js';
import { garageGuide } from './garage-guide.js';
import { nickOf, setNick, editNick, nickBusy, NICK_CSS, PEN } from './nick.js';
import { AMMO_INFO, AMMO_FROM, BASE_INFO, aimOf, PART_TIP } from './ammo-info.js';
import { baseName, baseLine } from './ammo-tip.js';
import { INV2, inv2 } from './inv2.js';
export const SLICE_CSS = MOUNT_CSS + NICK_CSS + REPORT_CSS + `
body.slice #garage{background:#0a111b;--pn:rgba(14,24,36,.92);--ln:#2c4a63;--am:#f2b134;--cy:#7fe8ff;--mu:#8aa0b4}
body.slice .g-top{height:58px;box-sizing:border-box;padding:0 16px;background:#0a111b;border-color:var(--ln);z-index:2}
body.slice .g-top h1{font-size:22px;white-space:nowrap}body.slice .g-top .tabs{gap:8px;margin-left:10px}
body.slice .g-top .tabs button{display:flex;align-items:center;gap:10px;width:178px;height:42px;padding:0 10px;border:1px solid var(--ln);border-radius:6px;color:#e3ecf4;text-align:left;white-space:nowrap}
body.slice .g-top .tabs button.on{color:#e3ecf4;border-color:var(--am);box-shadow:inset 0 -3px 0 var(--am),0 0 14px rgba(242,177,52,.25)}
.g-top .tabs .n{font:15px 'Orbit',sans-serif}.g-top .tabs .m{font-size:11px;color:#8aa0b4;line-height:1.35}.g-top .tabs .m b{display:block;font-size:12px;font-weight:600;color:#e3ecf4}.g-top .tabs .s{margin-left:auto;font:12px 'Orbit',sans-serif;color:#f2b134}
#gCap{width:230px;margin-left:8px;font-size:11px;color:#8aa0b4}#gCap div{display:flex;justify-content:space-between;align-items:baseline}#gCap b{font:400 13px 'Orbit',sans-serif;color:#e3ecf4}#gCap.over b{color:#ff6a5a}
#gCap p{display:flex;gap:2px;height:7px;margin:4px 0 0}#gCap i{flex:1;border-radius:1px;background:#1c2c3c}#gCap i.a{background:#f2b134}#gCap i.h{background:linear-gradient(90deg,#f2b134 50%,#1c2c3c 50%)}#gCap.over i{background:#ff5a4a}
body.slice .g-body{display:block;position:relative;overflow:hidden}
body.slice:not(.titleOn) .g-view{position:absolute;inset:0;border:0}
body.slice .g-name{display:none}
body.slice #gArmBox{right:476px!important;top:14px!important}
.g-view>#gChip{position:absolute;right:476px;top:58px;z-index:1;display:flex;align-items:center}.g-view>#gChip b{margin-right:10px;font-size:12.5px;font-weight:500;color:#9db1c3;text-shadow:0 0 6px #06101a}#garage #gChip button{min-height:34px;padding:0 11px;border:1px solid #2c4a63;border-radius:0;margin-left:-1px;background:rgba(12,22,33,.9);color:#c5d8e6;font-size:13px;white-space:nowrap}#garage #gChip button:first-of-type{border-radius:6px 0 0 6px}#garage #gChip button:last-child{border-radius:0 6px 6px 0}#garage #gChip button.on{position:relative;z-index:1;border-color:#7fe8ff;background:#12384a;color:#e3f8ff;font-weight:600}
#gChip.cue button{animation:guideCue2 .5s ease-in-out 6 alternate}@keyframes guideCue2{to{border-color:#f2b134;background:rgba(242,177,52,.3)}}body.titleOn #gChip,body.gHold #gChip{visibility:hidden}
body.slice .g-stats{left:16px;right:auto;bottom:14px;display:flex;gap:8px}
body.slice .g-stats div{min-width:104px;height:68px;box-sizing:border-box;padding:8px 12px;border-color:var(--ln);border-radius:6px;background:var(--pn)}
body.slice .g-stats b{font-size:17px;font-weight:400}body.slice .g-stats b span{font-size:13px;color:var(--mu)}
body.slice .g-stats .load{width:236px}.g-stats .load p{position:relative;height:6px;margin:5px 0 3px;border-radius:3px;background:#1c2c3c;overflow:hidden}.g-stats .load p i{position:absolute;inset:0 auto 0 0;border-radius:3px;background:linear-gradient(90deg,#7fe8ff,#9ff0ff)}.g-equip .cur button.on[style*='--am']{border-color:var(--am);color:var(--am);box-shadow:inset 0 0 10px color-mix(in srgb,var(--am) 35%,transparent)}body.gHold #gFire{visibility:hidden}#gCo,#gLines{transition:opacity .15s}body.gFiring #gCo,body.gFiring #gLines{opacity:0}.g-stats .load .sum{display:block;margin-top:2px;opacity:.8}body.slice .g-stats .load{height:auto}.g-stats .load.bad p i{background:#ff5a4a}.g-stats .load.over p i{animation:heavy 1.5s ease-in-out infinite}.g-stats .load.warn{animation:heavyWarn .25s ease-out 4;border-color:#ff5a4a!important}@keyframes heavy{50%{opacity:.45}}@keyframes heavyWarn{0%{background:rgba(255,90,74,.5)}}
body.slice .g-side{position:absolute;right:16px;top:14px;bottom:14px;width:440px;display:flex;flex-direction:column;border:1px solid var(--ln);border-radius:6px;background:var(--pn);overflow:hidden}
body.slice .g-ptabs button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:0 4px;flex:1 1 auto;white-space:nowrap;font-size:14px;font-weight:600;color:var(--mu)}body.slice .g-ptabs button.on{color:#e3ecf4}
.g-ptabs svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.6}.g-ptabs small{font:11px 'Orbit',sans-serif}
#gHint{padding:9px 14px;font-size:12px;color:#8aa0b4;border-bottom:1px solid rgba(44,74,99,.5)}#gHint b{color:#e3ecf4;font-weight:600}
body.slice .g-equip{min-height:0;padding:7px 14px;max-height:190px;overflow-y:auto;flex:none}body.slice .g-equip:empty{display:none}body.slice .g-equip .cur{font-size:12px;flex-wrap:wrap;padding:2px 3px 2px 10px}body.slice .g-equip .cur button{min-height:28px;min-width:28px}body.slice #gChip{border:0;padding:0;background:none}body.slice #gChip button{padding:0 8px}
body.slice .g-list{flex:1;grid-template-columns:1fr 1fr;gap:10px;padding:12px 14px;min-height:0;grid-auto-rows:max-content}#gList.t1 .im{height:58px!important}#gList.t1 .im img{height:56px!important}#gList.t2 .im{height:40px!important}#gList.t2 .im img{height:38px!important}#gList.t2:not(.hd) .ty:not(.on){display:none}#gList.t2 .g-pc .r{line-height:1.3}
.g-pc{position:relative;border:1px solid #2c4a63;border-radius:6px;background:rgba(12,22,33,.9);overflow:hidden;cursor:pointer;touch-action:pan-y;user-select:none;text-align:left}
.g-pc:hover{border-color:#5f87a5}.g-pc:focus-visible{outline:2px solid #7fe8ff;outline-offset:1px}
.g-pc .im{height:118px;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 70%,rgba(127,232,255,.16),transparent 70%)}#gList.wp .im{height:86px}#gList.wp .im img{height:84px}.g-pc .im img{height:114px;width:114px;object-fit:contain;pointer-events:none}.g-pc img.wait{animation:gwait 1.1s ease-in-out infinite alternate}
.g-pc .bd{padding:6px 11px 10px}.g-pc h4{display:flex;align-items:baseline;gap:6px;margin:0;font-size:14px}.g-pc h4 em{margin-left:auto;font:normal 11px 'Orbit',sans-serif;color:#f2b134;white-space:nowrap}
.g-pc .ty{margin:1px 0 5px;font-size:11px;color:#8aa0b4}.g-pc .r{display:flex;justify-content:space-between;font-size:12px;line-height:19px;color:#b9cad8}.g-pc .r b{font:400 12px/19px 'Orbit',sans-serif}.g-pc .up{color:#5fd39a}.g-pc .dn{color:#ff6a5a}
.g-pc .bg{position:absolute;left:8px;top:8px;padding:1px 7px;border-radius:3px;background:#7fe8ff;color:#06121a;font-size:11px;font-weight:700}
.g-pc .tag{display:inline-block;margin-right:6px;padding:0 6px;border:1px solid #7fe8ff;border-radius:3px;color:#bff2ff;font-size:11px;font-weight:600;line-height:17px}.g-pc .tag.turret{border-color:#f2b134;color:#ffd890}.g-pc .tag.core{border-color:#5fd39a;color:#b6f3d4}.g-pc .pc{margin:3px 0 4px;font-size:11.5px;line-height:1.45;color:#b9cad8;word-break:keep-all}.g-pc .pc b{color:#5fd39a;font-weight:600}.g-pc .pc.n b{color:#ff8a7c}
.g-pc.lock .im img{opacity:.35;filter:grayscale(1)}.g-pc.lock .im::after{content:'';position:absolute;right:10px;top:9px;width:20px;height:20px;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ff8a7c' stroke-width='2'%3E%3Crect x='5' y='11' width='14' height='9' rx='1.5'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3'/%3E%3C/svg%3E")}.g-pc .why{margin:2px 0 4px;font-size:11.5px;line-height:1.4;color:#ff8a7c;word-break:keep-all}
.g-pc.on{border-color:#7fe8ff;box-shadow:0 0 0 1px #7fe8ff}.g-pc.sel{border-color:#f2b134;box-shadow:0 0 0 1px #f2b134,0 0 22px rgba(242,177,52,.25)}.g-pc.sel:not(.on) .bg{background:#f2b134;color:#1a1205}
#garage .g-pc button{display:block;width:100%;min-height:32px;margin-top:8px;border:0;border-radius:5px;background:#f2b134;color:#1a1205;font-size:13px;font-weight:700}#garage .g-pc button.sw{margin-top:6px;background:none;border:1px solid #2c4a63;color:#e3ecf4;font-weight:500;font-size:12px}
#gDet{margin:0 14px;padding:10px 0 12px;border-top:1px solid rgba(44,74,99,.5);font-size:12px;line-height:1.55;color:#b9cad8;word-break:keep-all}#gDet b{color:#f2b134}
body.slice .g-bot{height:70px;box-sizing:border-box;flex-wrap:nowrap;gap:10px;padding:0 16px;background:#0a111b;border-color:var(--ln)}
body.slice #gAsm{display:none}body.slice .g-bot .msg:not(:empty){flex:0 1 auto}body.slice .g-bot .msg.ok{color:#ffd27a}
#gHelp{position:fixed;right:30px;bottom:94px;z-index:30;box-sizing:border-box;width:412px;max-width:calc(100vw - 24px);padding:11px 16px;border:1px solid #2c4a63;border-left:3px solid #f2b134;border-radius:6px;background:rgba(18,30,44,.97);color:#e3ecf4;font:14px/1.5 'IBM Plex Sans KR',sans-serif;word-break:keep-all;pointer-events:none;animation:rsIn .3s ease-out}#gHelp b{color:#ffd27a;font-weight:600}#gHelp p{margin:0 0 5px}#gHelp small{display:block;margin-top:4px;font-size:11.5px;color:#8aa0b4}
#gOver{position:fixed;right:16px;bottom:80px;z-index:30;display:flex;align-items:center;gap:14px;padding:10px 10px 10px 16px;border:1px solid #ff5a4a;border-radius:6px;background:rgba(18,12,16,.96);color:#e3ecf4;font:14px/1.4 'IBM Plex Sans KR',sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.5)}#gOver b{color:#ff8a7c}#gOver button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:6px;background:#f2b134;color:#14100a;font:600 14px 'IBM Plex Sans KR',sans-serif;cursor:pointer}
@media (max-width:900px){#gHelp{left:12px;right:12px;width:auto;bottom:88px;font-size:13px}#gOver{left:12px;right:12px;bottom:84px;justify-content:space-between}}
@media (min-width:901px) and (max-width:1220px){body.slice #gTabs .s{display:none}}.g-bot .lab{white-space:nowrap}body.slice .g-bot .grp{flex-wrap:nowrap}body.slice .g-bot #gSave,body.slice .g-bot #gLoad{min-height:36px;border-radius:6px;background:none;font-size:12px;white-space:nowrap}
body.slice .g-bot .go{flex:none;width:200px;height:52px;padding:0;border:0;border-radius:6px;font:700 22px 'IBM Plex Sans KR',sans-serif;box-shadow:0 0 26px rgba(242,177,52,.35)}.g-bot .go small{margin-left:10px;font:400 11px 'Orbit',sans-serif;color:#5a3e08}
#gLines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#gCo{position:absolute;inset:0;pointer-events:none}body.titleOn #gLines,body.titleOn #gCo{display:none}
#gCo div{position:absolute;left:0;top:0;padding:5px 10px 6px;border:1px solid #2c4a63;border-left:3px solid #7fe8ff;border-radius:4px;background:rgba(10,18,28,.88);font-size:11px;line-height:1.45;color:#8aa0b4;white-space:nowrap}
#gCo b{display:block;font-size:13px;font-weight:600;color:#e3ecf4}#gCo em{margin-left:6px;font:normal 11px 'Orbit',sans-serif;color:#f2b134}#gCo .empty{border:1px dashed #f2b134;border-left:3px solid #f2b134;background:rgba(40,28,6,.8)}#gCo .empty b{color:#f2b134}
#gGhost{position:fixed;left:0;top:0;z-index:30;width:110px;height:110px;margin:-55px 0 0 -55px;pointer-events:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6))}
@media (max-width:1180px) and (min-width:901px){body.slice .g-top .tabs button{width:136px}body.slice .g-side{width:380px}body.slice #gArmBox,.g-view>#gChip{right:416px!important}.g-stats .load~div:last-child{display:none}}
@media (max-width:900px){body.slice .g-top{height:auto;padding:8px 12px}body.slice .g-top .tabs{margin:0;gap:6px}body.slice .g-top .tabs button{width:auto;height:46px;gap:6px;padding:0 7px}.g-top .tabs .n{font-size:13px}.g-top .tabs .m{font-size:11px;overflow:hidden}.g-top .tabs .m b{font-size:11px;letter-spacing:-.03em}.g-top .tabs .s{display:none}
#gCap{order:4;width:100%;margin:0}body.slice:not(.titleOn) .g-view{position:relative}#gLines,#gCo{display:none}body.slice #gArmBox,.g-view>#gChip{right:12px!important}
body.slice .g-stats{position:static;display:grid;grid-template-columns:1fr 1fr 1fr;padding:8px 12px 10px}body.slice .g-stats div{min-width:0;height:auto}body.slice .g-stats .load{grid-column:1/-1;width:auto}
body.slice .g-side{position:static;width:auto;border-width:1px 0;border-radius:0}body.slice .g-ptabs button{min-height:48px}#garage .g-pc button{min-height:44px}#gHint{display:none}.g-bot .go small{display:none}body.slice .g-equip .cur button{min-height:40px;min-width:40px}
body.slice .g-bot{height:auto;flex-wrap:wrap;padding:10px 12px 80px}body.slice .g-bot .grp{width:100%}body.slice .g-bot #gSave,body.slice .g-bot #gLoad{flex:1;min-height:44px}#gScout{width:100%}body.slice .g-bot .go{width:auto}}
@media (prefers-reduced-motion:reduce){.g-pc img.wait{animation:none}}
/* 2탄 폰 격납고: 기체는 위에 붙어 있고 부품은 바로 아래 가로 한 줄(옆으로 밀면 넘기기, 위로 끌면 집기) */
.g-pc .say{display:none}.g-pc.held .say{display:block}#gStats2{display:none}
@media (max-width:900px){body.s2m .g-top{gap:6px 10px;padding:6px 12px}body.s2m .g-top h1{font-size:16px;letter-spacing:0}body.s2m .g-top .home{min-height:40px;padding:0 10px;font-size:13px}body.s2m #gCap{order:0;flex:1;width:auto;min-width:0}body.s2m #gCap p{height:4px;gap:1px}
body.s2m .g-top .tabs button{height:44px}body.s2m:not(.titleOn) .g-view{position:sticky;top:0;z-index:2;background:#0a111b}body.s2m .g-view canvas{height:clamp(220px,39vh,360px);touch-action:pan-y}
body.s2m .g-stats{position:absolute;left:10px;right:auto;bottom:8px;display:block;padding:0}body.s2m .g-stats>:not(.load){display:none}body.s2m .g-stats .load{width:150px;height:auto;padding:5px 10px 6px}body.s2m .g-stats .load b{font-size:15px}
body.s2m .g-side{display:flex}body.s2m .g-ptabs button{min-height:44px;font-size:13px}body.s2m #gHint{display:block;padding:6px 12px;font-size:12px;border:0}
body.s2m .g-list{order:0;display:flex;gap:8px;padding:2px 12px 8px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:none;-webkit-overflow-scrolling:touch}body.s2m .g-pc{flex:0 0 142px;touch-action:pan-x;-webkit-touch-callout:none}body.s2m .g-pc .im,body.s2m #gList.wp .im{height:54px}body.s2m .g-pc .im img,body.s2m #gList.wp .im img{height:54px;width:90px}
body.s2m .g-pc .bd{padding:3px 9px 7px}body.s2m .g-pc h4{font-size:13px;white-space:nowrap}body.s2m .g-pc .ty{margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.s2m .g-pc .r{line-height:16px;font-size:11.5px}body.s2m .g-pc .r b{font-size:11.5px;line-height:16px}body.s2m .g-pc .bg{left:5px;top:5px;font-size:10px}body.s2m .g-pc .say{display:none}
body.s2m #gDet{order:1;padding:7px 0;min-height:36px}body.s2m .g-equip{order:2;padding:6px 12px}body.s2m #gStats2{order:3;display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:4px 12px 10px}body.s2m #gStats2 div{border:1px solid var(--ln);border-radius:6px;padding:8px 10px;background:rgba(14,24,36,.92)}body.s2m #gStats2 b{display:block;font:400 16px 'Orbit',sans-serif}body.s2m #gStats2 small{color:#8aa0b4;font-size:11px}}`;

const ICON = { legs: '<path d="M7 3v8l-2 9h5M17 3v8l2 9h-5"/>', body: '<path d="M5 7l7-4 7 4v8l-7 5-7-5z"/>', head: '<rect x="6" y="6" width="12" height="11" rx="2"/><circle cx="12" cy="11" r="2.4"/>', weapon: '<path d="M3 10h13v4H3zM16 11h5M16 13h5M6 14v4"/>' };
const SLOT_KO = ['오른쪽', '왼쪽', '등 오른쪽', '등 왼쪽', '차체 오른쪽', '차체 왼쪽'];
const ROLE = { 저격수: '저격형', 돌격대장: '돌격형', 사냥꾼: '추적형', 해체자: '해체형', 유격대: '유격형' };
const SHORT = { 소구경: '기관포', 대구경: '대구경' };

export function sliceGarage(X) {
  const { T, SIM, S, BY, P3, cv, cam, sc } = X, $ = id => document.getElementById(id), f1 = v => Math.round(v * 10) / 10;
  const frontMm = r => { const a = X.buildOf(r).bodyStat; return a.mm ?? BY[r.body].stats.정면_유효_mm; };   // 고른 장갑 두께까지 넣은 값
  const rec = () => S.team[S.cur], titleOn = () => document.body.classList.contains('titleOn'), wide = () => innerWidth > 900 || !!(window.LAND && LAND());
  let sel = null, selTab = null;   // 고른 부품(아직 안 붙임)
  // 2탄: 집으면 자리가 빛나는 장착(garage-mount.js). 1탄은 예전 단추 방식 그대로
  let aimA = null, lastT = 0; const MU = window.S2 ? mountUI({ ...X, RA: window.RA, UZ, placed: p => { sel = p.name; if (GD) GD.placed(p.part); }, twoHand: () => GD && GD.twoHand(), aimed: a => { aimA = a; if (selTab) det(selTab); } }) : null;
  const kOf = (r, i) => MU ? slotOf(r, i) : i, koOf = (r, i) => window.NEW3 && NEW3.two(BY[r.weps[i].name]) ? '두 팔' : MU ? SLOT[slotOf(r, i)] : SLOT_KO[i];
  if (MU) { document.body.classList.add('s2m'); const d = document.createElement('div'); d.id = 'gStats2'; $('gSideBox').appendChild(d); let w0 = wide(); addEventListener('resize', () => { if (wide() !== w0) { w0 = wide(); MU.drop(); hint(); X.renderAll(); } }); }
  function hint() { if (MU) $('gHint').innerHTML = window.LAND && LAND() ? '카드를 <b>왼쪽으로 끌면</b> 장착, 무기를 <b>기체 밖으로 끌면</b> 해제' : wide() ? '카드를 <b>빛나는 자리로 끌면</b> 장착, 무기를 <b>기체 밖으로 끌면</b> 해제' : '카드를 <b>위로 끌면</b> 장착, 무기를 <b>기체 밖으로 끌면</b> 해제'; }
  hint();
  let setT = null; const GD = MU ? garageGuide({ S, save: X.save, wide, CAP: X.CAP, setTab: k => setT && setT(k) }) : null; if (GD) window.__guide = GD;

  // ── 격납고 배경 ── 뒷벽·갠트리는 카메라를 따라 돌아 언제나 기체 뒤에 있음(정비대 위 기체가 도는 느낌)
  const hang = new T.Group(), back = new T.Group(); hang.add(back); sc.add(hang);
  const lam = c => new T.MeshLambertMaterial({ color: c }), flat = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: o != null, opacity: o ?? 1, toneMapped: false });
  const add = (p, g, m, x, y, z, rx) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; p.add(o); return o; };
  add(hang, new T.CircleGeometry(40, 48), lam(0x121a25), 0, -.17, 0, -Math.PI / 2);
  add(hang, new T.CylinderGeometry(2.6, 2.75, .16, 64), lam(0x2a394c), 0, -.085, 0);
  add(hang, new T.TorusGeometry(2.62, .025, 8, 96), flat(0x7fe8ff), 0, .002, 0, Math.PI / 2);
  { const m = new T.InstancedMesh(new T.BoxGeometry(.18, .01, .04), flat(0x7fe8ff, .5), 24), o = new T.Object3D(); for (let i = 0; i < 24; i++) { const a = i / 12 * Math.PI; o.position.set(Math.cos(a) * 2.35, .004, Math.sin(a) * 2.35); o.rotation.y = -a; o.updateMatrix(); m.setMatrixAt(i, o.matrix); } hang.add(m); }
  { const n = 72, m = new T.InstancedMesh(new T.BoxGeometry(.26, .01, .12), flat(0xf2b134, .5), n), o = new T.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.position.set(Math.cos(a) * 3.18, -.16, Math.sin(a) * 3.18); o.rotation.y = -a + .6; o.updateMatrix(); m.setMatrixAt(i, o.matrix); } hang.add(m); }
  { // 발밑 그늘: 가운데만 어두운 둥근 그림
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 6, 64, 64, 64); r.addColorStop(0, 'rgba(4,8,14,.75)'); r.addColorStop(1, 'rgba(4,8,14,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    add(hang, new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }), 0, .003, 0, -Math.PI / 2); }
  { const w = new T.BoxGeometry(1.3, 9, .3); for (let i = -14; i <= 14; i++) add(back, w, lam(i % 2 ? 0x18222f : 0x1f2a39), i * 1.36, 4.3, -6); }
  add(back, new T.BoxGeometry(40, .12, .05), flat(0xb98a2c), 0, 2.2, -5.82); add(back, new T.BoxGeometry(40, .04, .05), flat(0x4fa9bd), 0, 5.4, -5.82);
  for (const x of [-3.9, 3.9]) { const g = new T.Group(), gm = lam(0x2b3645), gl = lam(0x3a4859); g.position.set(x, 0, -2.6); back.add(g);
    for (const z of [-.5, .5]) add(g, new T.BoxGeometry(.22, 6.4, .22), gm, 0, 3, z);
    for (let y = .8; y < 6; y += 1.1) { add(g, new T.BoxGeometry(.12, .12, 1.1), gl, 0, y, 0); add(g, new T.BoxGeometry(.06, 1.3, .06), gl, 0, y + .55, 0, .7); }
    const s = -Math.sign(x); add(g, new T.BoxGeometry(1.4, .16, .16), gm, s * .7, 4.6, 0); add(g, new T.BoxGeometry(.3, .06, .18), flat(0xfff1dc), s * 1.3, 4.5, 0); }
  hang.traverse(o => o.layers.enableAll());
  const fog = new T.Fog(0x070c13, 13, 32);

  // ── 빈 무기 자리: 호박 고리 + 화살표 ──
  const ring = new T.Group(); { const m = flat(0xf2b134, .95); add(ring, new T.TorusGeometry(.24, .022, 8, 40), m, 0, 0, .03); const d = add(ring, new T.CircleGeometry(.24, 40), flat(0xf2b134, .28), 0, 0, .032); d.material.side = T.DoubleSide; d.material.depthWrite = false; const a = add(ring, new T.ConeGeometry(.08, .18, 4), m, 0, 0, .46, -Math.PI / 2); ring.arrow = a; ring.traverse(o => o.layers.enableAll()); }
  let anchors = [], rad = 1.2;   // rad = 기체를 한 바퀴 돌렸을 때 옆으로 차지하는 반지름(하체, 팔 달린 바디는 팔까지)(이름표를 그 바깥에 둠)
  function onRobot(R) {   // 새 기체를 만들 때마다: 빈 자리 고리와 지시선이 닿을 점을 한 번만 계산
    if (MU) MU.onRobot(R); ring.removeFromParent(); anchors = []; const r = rec(), root = R.mirror; root.updateMatrixWorld(true);
    { const b = R.glb[1] && R.glb[1].box; rad = b ? Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) / 2 : 1.2; for (const a of R.arms || []) if (a) rad = Math.max(rad, 1.55); }
    const loc = v => root.worldToLocal(v.clone()), mid = Gq => loc(new T.Box3().setFromObject(Gq.slot === 3 && Gq.g.getObjectByName('glass') || Gq.g).getCenter(new T.Vector3())), pt = (k, Gq, ko, name, star, extra) => { if (Gq) anchors.push({ k, p: mid(Gq), h: `${ko}<b>${name}<em>★${star}</em></b>`, ...extra }); }, WHAT = n => window.PARTN && PARTN.on && PARTN.kind(n);   // 이름표 첫 줄에 종류를 적어 고유 이름만으로는 모를 때도 알아보게
    const H = BY[r.head], B = BY[r.body], L = BY[r.legs];
    pt('head', R.glb[3], `관제 모듈 · ${window.S2 ? '식별 ' + gradeKo(H) : H.type + ' 성향'}`, PARTN.of(H.name), H.star); pt('body', R.glb[0], `바디 · 정면 장갑 ${frontMm(r)}mm`, PARTN.of(B.name), B.star); pt('legs', R.glb[1], `하체 · ${L.type}`, PARTN.of(L.name), L.star);
    r.weps.forEach((w, i) => pt('w' + i, R.glb[X.qOf(r, i)], X.isSh(w.name) ? `${koOf(r, i)} · 방패` : `${koOf(r, i)} ${WHAT(w.name) || '무기'} · ${{ 근접: meleeOf(w.name)[0], 화학: BY[w.name].stats.속성 }[BY[w.name].family] || w.ammo || '철갑탄'}`, PARTN.of(w.name), BY[w.name].star, { side: true }));
    const ek = window.NEW3 && r.weps.some(w => NEW3.two(BY[w.name])) ? null : MU ? [0, 1].find(k => slotIdx(r, k) < 0) : r.weps.length < 2 ? r.weps.length : null, e = ek != null && (R.slotAt || [])[ek]; if (e) { R.bd.g.add(ring); ring.position.copy(e.p); ring.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), e.n); ring.updateWorldMatrix(true, false);
      anchors.push({ k: 'empty', p: loc(ring.getWorldPosition(new T.Vector3())), h: `${(MU ? SLOT : SLOT_KO)[ek]} 자리 비어 있음<b>무기를 끌어다 놓으세요</b>`, side: true, empty: true }); }
    $('gCo').innerHTML = anchors.map(a => `<div class="${a.empty ? 'empty' : ''}">${a.h}</div>`).join(''); seeW.disconnect(); anchors.forEach((a, i) => { a.el = $('gCo').children[i]; a.w = 0; seeW.observe(a.el); });
  }
  const seeW = new ResizeObserver(es => { for (const e of es) for (const a of anchors) if (a.el === e.target) a.w = 0; });   // 글꼴이 늦게 오면 이름표 폭이 달라지므로 다시 잼(옛 폭으로 두면 이름표와 지시선이 최대 20칸 어긋남)
  const v = new T.Vector3(); let lineKey = '';
  function frame(R, tt, yaw, busy) {   // 그리기 직전마다
    const t = titleOn(), w = cv.clientWidth, h = cv.clientHeight, side = wide() ? $('gSideBox').offsetWidth + 16 : 0;
    if (R && R.radar) R.radar.rotation.y = tt * .9;
    hang.visible = !t; sc.fog = t ? null : fog; back.rotation.y = yaw;
    if (!t && side) cam.setViewOffset(w, h, (side - (window.__dial ? __dial.width : 0)) / 2, 0, w, h); else if (cam.view) cam.clearViewOffset();
    ring.arrow.position.z = .46 + Math.sin(tt * 4) * .05; ring.scale.setScalar(drag && drag.on && drag.part === 'weapon' ? 1.25 + Math.sin(tt * 10) * .12 : 1); ring.visible = !busy && !t && !(MU && MU.held); if (MU) MU.frame(Math.min(.05, tt - lastT), tt); lastT = tt;
    if (t || !side || !R) return; cam.updateMatrixWorld(); const cx = (w - side) / 2, L = [], Q = [];
    $('gCo').style.visibility = $('gLines').style.visibility = busy || X.armor() || (MU && MU.held) ? 'hidden' : '';
    for (const a of anchors) { if (!a.w) { a.w = a.el.offsetWidth; a.hh = a.el.offsetHeight; } v.copy(a.p); R.mirror.localToWorld(v); v.project(cam); a.x = (v.x + 1) / 2 * w; a.y = (1 - v.y) / 2 * h; (a.side && a.x > cx ? Q : L).push(a); }
    const out = Math.max(185, rad * .92 / Math.max(1, Math.hypot(cam.position.x, cam.position.z)) / Math.tan(cam.fov * Math.PI / 360) * h / 2 + 24);
    const place = (A, right) => { A.sort((a, b) => a.y - b.y); let y0 = right ? window.S3 ? 106 : 62 : 14; for (const a of A) { a.ly = Math.max(y0, a.y - a.hh / 2 - 26); y0 = a.ly + a.hh + 12; } let y1 = h - 96; for (const a of [...A].reverse()) { a.ly = Math.min(a.ly, y1 - a.hh); y1 = a.ly - 12; } for (const a of A) a.lx = right ? Math.min(cx + out, w - side - a.w - 14) : Math.max(16, cx - out - a.w); };
    place(L, false); place(Q, true); let svg = '';
    for (const a of anchors) { a.el.style.transform = `translate(${a.lx.toFixed(1)}px,${a.ly.toFixed(1)}px)`; const rt = Q.includes(a), sx = rt ? a.lx : a.lx + a.w, sy = a.ly + a.hh / 2, c = a.empty ? '#f2b134' : '#7fe8ff';
      svg += `<polyline points="${sx.toFixed(1)},${sy.toFixed(1)} ${(sx + (rt ? -22 : 22)).toFixed(1)},${sy.toFixed(1)} ${a.x.toFixed(1)},${a.y.toFixed(1)}" fill="none" stroke="${c}" stroke-width="1.2" stroke-opacity=".85"${a.empty ? ' stroke-dasharray="4 3"' : ''}/><circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="3.5" fill="${c}"/><circle cx="${a.x.toFixed(1)}" cy="${a.y.toFixed(1)}" r="8" fill="none" stroke="${c}" stroke-opacity=".5"/>`; }
    if (svg !== lineKey) { lineKey = svg; $('gLines').innerHTML = svg; }
  }

  // ── 부품 붙이기 ──
  const clone = r => ({ ...r, weps: r.weps.map(w => ({ ...w })) });
  const maxW = r => X.wepMax ? X.wepMax(r) : 4;   // 무기 칸 수. 포탑형 + 캐터필러는 6칸이라 4로 못 박으면 미리 보는 하중이 어긋남
  function put(r, p, at) {   // at: 바꿀 무기 번호(없으면 빈 자리에 추가, 자리가 없으면 첫 무기와 교체). 돌려주는 값 = 손맛 연출
    if (p.part !== 'weapon') { r[p.part] = p.name; return { kind: p.part }; }
    const sh = X.isSh(p.name), N = { name: p.name, ammo: '철갑탄' };
    if (sh) { const n = r.weps.filter(w => X.isSh(w.name)).length, o = r.weps.findIndex(w => X.isSh(w.name)); if (o >= 0 && n >= (X.shMax ? X.shMax(r) : 1)) return { kind: 'w', i: o }; if (at != null && X.gunsOf(r).length < 2) at = null; }   // 방패 개수 한도(인간형 둘), 쏠 무기는 하나 남김
    if (at == null && r.weps.length < maxW(r)) r.weps.push(N); else r.weps[at || 0] = N;
    X.shLast(r); return { kind: 'w', i: r.weps.indexOf(N) };
  }
  async function equip(p, at) {
    if (!P3.src[p.name]) { $('gMsg').textContent = PARTN.of(p.name) + ' 불러오는 중…'; await P3.need([p.name]); $('gMsg').textContent = ''; }
    X.bounce(put(rec(), p, at)); sel = null; X.save(); X.renderAll();
  }
  // 카드를 끌어 기체 위에 놓기. 조금(8px) 움직이기 전에는 그냥 누르기
  let drag = null;
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; if (!drag.on) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.on = true; const im = document.createElement('img'); im.id = 'gGhost'; im.alt = ''; im.src = X.thumbOf(drag.p.name); document.body.appendChild(im); drag.im = im; } drag.im.style.transform = `translate(${e.clientX / UZ()}px,${e.clientY / UZ()}px)`; });
  const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.on) return; d.im.remove(); noClick = performance.now(); if (e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY) === cv) equip(d.p); };
  let noClick = 0; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  // ── 글자·막대 ──
  const dps = p => { const w = SIM.C.weapons[p.name], m = w.mag || 1; return w.dmg * m / (m / w.rof + w.reload); };   // 재장전까지 넣은 초당 피해
  const load = r => SIM.loadOf(X.buildOf(r));
  // 식별 등급(2탄): 높은 쪽이 상대를 먼저 찾음. 판정은 battle-sim.js senseGrade, 여기는 이름과 안내 글만
  const gradeOf = p => Math.min(3, (p.stats.식별등급 || 1) + ((SIM.C.bodyType[(BY[rec().body] || {}).bodyType] || {}).sense || 0)), gradeKo = p => `${gradeOf(p)}등급 ${['일반', '정찰', '전술 레이더'][gradeOf(p) - 1]}`;
  const spotSay = p => { const g = gradeOf(p), E = X.foe(), e = BY[E.head].stats.식별등급 || 1; return `식별 <b>${gradeKo(p)}</b>입니다. ${E.name}의 첫 상대(${e}등급)${g > e ? '보다 <b>먼저</b> 찾습니다. 먼저 쏘는 첫 발은 더 잘 맞고 더 깊이 뚫습니다.' : g < e ? '보다 <b>늦게</b> 찾습니다. 상대가 쏘거나 탄에 맞으면 바로 위치가 드러납니다.' : '과 <b>동시에</b> 서로를 찾습니다.'}`; };
  const ROWS = {
    legs: p => [['속도', p.stats.속도], ['적재', p.stats.적재], ['내구도', p.stats.내구도]],
    body: p => [['정면 장갑', p.stats.정면_유효_mm, 'mm'], ['옆 장갑', p.stats.측면_mm, 'mm'], ['내구도', p.stats.내구도], ...(window.S2 ? [['무게', p.stats.무게, '', true]] : [])],
    head: p => [...(window.S2 ? [['식별 등급', gradeOf(p), '등급']] : []), ['피격 면적', Math.round((p.stats.피탄_계수 || 1) * 100), '%', true], ['장갑', p.stats.장갑_mm, 'mm'], ['내구도', p.stats.내구도], ...(window.S2 && p.stats.탐지_m ? [['탐지 거리', p.stats.탐지_m, 'm']] : []), ...(window.S2 && p.stats.가림뚫기 != null ? [['장애물 투시', Math.round(p.stats.가림뚫기 * 100), '%'], ['원거리 사거리', p.stats.사거리_배율 || 1, '배']] : [])],
    weapon: p => X.isSh(p.name) ? [['방어율', Math.round(p.stats.막는_비율 * 100), '%'], ['방어 각도', ((SIM.C.bodyType[(BY[rec().body] || {}).bodyType] || {}).shieldArc || p.stats.정면각_도) * 2, '°'], ['장갑', p.stats.장갑_mm, 'mm'], ['내구도', p.stats.내구도]] : [['초당 피해', f1(dps(p))], ['한 발 피해', f1(p.stats.피해)], p.stats.누적 ? ['장갑 약화 최대', Math.round(p.stats.누적 * p.stats.누적최대 * 100), '%'] : ['관통', p.stats.관통_mm, 'mm'], ['사거리', p.stats.사거리, 'm']] };
  // 바디 유형(2탄): 이름은 전투 계산 표에서, 장단점 한 줄은 std.json에서
  // 근접 무기마다 [이름표에 적는 동작, 카드 한 줄]. std.json의 실제 동작(찌르기·부위파괴·돌진배율·할버드·횡베기·용해)에 맞춤
  const MELEE = { '공성 철퇴': ['둔기', '방패와 장갑을 강하게 타격', '느리지만 강하게 내려칩니다. 방패를 빨리 부수고, 맞은 자리의 장갑을 얇게 만듭니다.'],
    '유압 브레이커': ['찌르기', '깊게 찌르고 밀쳐 냄', '두꺼운 장갑도 깊게 찌르고, 맞은 상대를 밀쳐 냅니다. 일직선 공격이라 상대가 옆으로 피하기 쉽습니다.'],
    '플라즈마 절단기': ['절삭', '장갑을 녹여 얇게 만듦', '한 번의 피해는 작지만 닿은 자리의 장갑을 녹입니다. 같은 곳을 이어서 맞힐수록 다음 공격이 잘 뚫립니다.'],
    도검: ['베기', '빠른 연속 베기', '공격이 가장 빠릅니다. 장갑이 얇은 상대의 약점을 연달아 노립니다.'],
    도끼: ['찍기', '하체와 무기에 큰 피해', '팔, 하체, 무기를 찍으면 더 큰 피해를 줍니다.'],
    랜스: ['돌진 찌르기', '돌진하며 멀리서 찌름', '근접 무기 가운데 가장 멀리 닿고 한 번의 피해가 가장 큽니다. 돌진하며 찌르면 더 깊이 뚫고 상대를 크게 밀쳐 냅니다. 대신 다음 공격까지 오래 걸립니다.'],
    할버드: ['찌르기·찍기', '찌르기와 내려치기 반복', '찌르기는 장갑을 깊게 뚫고, 내려치기는 팔, 하체, 무기에 큰 피해를 줍니다. 두 공격을 번갈아 합니다.'],
    바디시: ['횡베기', '하체와 무기를 한 번에 절단', '옆으로 넓게 베어 방패를 피해 들어갑니다. 팔, 하체, 무기에 맞으면 한 번에 잘라 낼 만큼 피해가 큽니다.'] }, meleeOf = n => MELEE[n] || ['근접', '가까이에서 타격', '가까이 붙어서 공격합니다.'];
  const kindOf = p => p.bodyType && SIM.C.bodyType[p.bodyType], tagOf = p => kindOf(p) ? `<span class="tag ${p.bodyType}">${kindOf(p).name}</span>` : '', prosOf = p => kindOf(p) && wide() ? `<div class="pc"><b>장점</b> ${p.pro}</div><div class="pc n"><b>단점</b> ${p.con}</div>` : '';
  const typeOf = p => p.part === 'weapon' ? `${PARTN.on && PARTN.kind(p.name) || p.type.replace('포', '')} · 무게 ${p.stats.무게}` : p.part === 'legs' ? `${p.type} · ${p.stats.형상}` : p.part === 'body' ? window.S2 ? p.type : `${p.type} · 무게 ${p.stats.무게}` : p.desc || `${p.type} 성향 · ${p.stats.단계}`;
  function tabs(PART_T, ptab, setTab) {
    setT = k => { if (MU) MU.drop(); setTab(k); };
    if (nickBusy()) document.activeElement.blur();   // 이름을 쓰던 중에 다시 그리면 쓴 데까지 저장
    $('gTabs').innerHTML = ''; S.team.forEach((r, i) => { const b = document.createElement('button'), w = BY[r.weps[0].name], L = BY[r.legs]; b.className = i === S.cur ? 'on' : '';
      b.innerHTML = `<span class="n">${i + 1}호</span><span class="m"><b>${L.type} · ${SHORT[w.family] || w.family}</b>${L.type === '캐터필러' && w.family === '대구경' ? '포격형' : ROLE[BY[r.head].type]}</span><span class="s">${X.starsOf(r).toFixed(1)}</span>`;
      if (window.S3) {   // 3탄: 이름(지은 이름, 없으면 자동 이름)을 크게, 순번은 작게. 고른 칸을 한 번 더 누르면 이름을 씀
        const m = b.querySelector('.m'), auto = m.firstChild.textContent, role = X.chipKo(r); b.classList.add('nk'); m.firstChild.textContent = nickOf(S, i) || auto;
        m.lastChild.replaceWith(Object.assign(document.createElement('span'), { className: 'r2', innerHTML: `<span class="n">${i + 1}호</span>${role}<span class="s">${X.starsOf(r).toFixed(1)}</span>${i === S.cur ? PEN : ''}` })); b.lastChild.remove(); b.firstChild.remove();
        if (i === S.cur) { b.title = '눌러서 이름 짓기'; b.onclick = () => { if (MU) MU.drop(); /* 저장할 때 칸을 다시 만들지 않음: 다른 칸을 눌러 저장하면 그 누름이 사라지므로 글자만 바꿈 */ editNick(b, { value: nickOf(S, i), auto, n: i + 1, done: v => { if (v != null && v !== nickOf(S, i)) { setNick(S, i, v); X.save(); m.firstChild.textContent = v || auto; X.named(); } } }); }; $('gTabs').appendChild(b); return; }
      }
      b.onclick = () => { if (MU) MU.drop(); S.cur = i; sel = null; X.bounce({ kind: 'legs' }); X.save(); X.renderAll(); }; $('gTabs').appendChild(b); });
    $('gPT').innerHTML = ''; for (const [k, n] of PART_T) { const b = document.createElement('button'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${n}<small>${INV && INV.mine ? INV.mine(k).length : P3.list.filter(p => p.part === k).length}</small>`; b.className = k === ptab ? 'on' : ''; b.dataset.k = k; b.onclick = () => { if (MU) MU.drop(); setTab(k); }; $('gPT').appendChild(b); }
    const tot = S.team.reduce((s, r) => s + X.starsOf(r), 0), c = $('gCap'); c.className = tot > X.CAP ? 'over' : '';
    c.innerHTML = `<div>팀 등급 합계<b>${tot.toFixed(1)} / ${X.CAP}</b></div><p>${Array.from({ length: X.CAP }, (_, i) => `<i class="${i + 1 <= tot ? 'a' : i < tot ? 'h' : ''}"></i>`).join('')}</p>`; if (GD) { GD.onTab(ptab); GD.stars(tot); }
  }
  // 무기 카드의 으뜸 단추: 하나 더 달면 하중을 넘고, 있는 것과 바꾸면 안 넘으면 '바꾸기'를 앞세움. 돌려주는 값 = 바꿀 번호(없으면 추가)
  function bestAt(r, p) {
    if (p.part !== 'weapon') return; const over = at => { const n = clone(r); put(n, p, at); return load(n).over; };
    if (r.weps.length < maxW(r) && !over()) return; return r.weps.map((w, i) => i).slice(0, 2).find(i => r.weps[i].name !== p.name && !over(i));
  }
  // 포탑형 바디에 달면 관제 모듈이 관측 장비로 보이므로 카드 그림도 그 모습으로
  const INV = MU && INV2.has ? inv2({ X, MU, GD, rec, clone, load, ROWS, f1, wide, maxW, dps, kindOf, meleeOf, spotSay, pic: p => pic(p), ammoRow: p => ammoRow(p), strain: (l, look) => strain(l, look), gauge: (b, l) => gauge(b, l), get sel() { return sel; }, set sel(v) { sel = v; }, get aim() { return aimA; } }) : null;   // 새 인벤토리 화면(&inv=2). 꺼져 있으면 list·det이 false를 돌려줌
  const pic = p => p.part === 'head' && (P3.by[S.team[S.cur].body] || {}).bodyType === 'turret' && (P3.by[p.name] || {}).obsName || p.name;
  function list(ptab) {
    if (INV && INV.list(ptab)) { selTab = ptab; return; }
    const r = rec(), el = $('gList'), ps = INV ? INV.mine(ptab) : P3.list.filter(p => p.part === ptab), has = p => ptab === 'weapon' ? r.weps.some(w => w.name === p.name) : r[ptab] === p.name; const sx = el.scrollLeft, keepX = selTab === ptab; el.innerHTML = ''; el.classList.toggle('wp', ptab === 'weapon' || ptab === 'head'); el.classList.toggle('hd', ptab === 'head');
    if (selTab !== ptab) { sel = null; selTab = ptab; } if (!ps.some(p => p.name === sel)) { const fits = p => { if (ptab === 'weapon' && (r.weps.length >= maxW(r) || MU && X.noSwing(r, p.name))) return false; const n = clone(r); put(n, p); return !load(n).over; }, nw = ps.filter(p => !has(p)), o = nw.find(fits) || (ptab === 'weapon' && ps.find(fits)) || nw[0]; sel = o ? o.name : ptab === 'weapon' ? ps[0].name : null; }   // 처음 골라 두는 카드는 적재량 안에 드는 것부터(진 이유에서 넘어왔을 때 그대로 달아도 느려지지 않게)
    const cur = BY[ptab === 'weapon' ? r.weps[0].name : r[ptab]];
    for (const p of ps) {
      const on = has(p), s = sel === p.name, no = MU && p.part === 'weapon' && X.noSwing(r, p.name), c = document.createElement('div'); c.className = 'g-pc' + (on ? ' on' : '') + (s ? ' sel' : '') + (no ? ' lock' : ''); c.tabIndex = 0; c.dataset.part = p.name;
      const at = r.weps.map((w, i) => w.name === p.name ? koOf(r, i) : '').filter(Boolean), base = p === cur || X.isSh(p.name) ? null : ROWS[ptab](cur);
      let rows = ROWS[ptab](p).map(([k, val, u = '', low], i) => { const o = base && base.find(q => q[0] === k), d = o ? f1(val - o[1]) : 0; return `<div class="r">${k}<b>${typeof val === 'number' ? f1(val) : val}${u}${d ? ` <span class="${(d > 0) !== !!low ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d}</span>` : ''}</b></div>`; }).join('');
      if (no) rows = '<div class="why">' + MU.cant(p.name)[0] + '</div>' + rows; else if (s && (!on || ptab === 'weapon')) { const n = clone(r), wp = ptab === 'weapon', full = wp && r.weps.length >= maxW(r), at1 = bestAt(r, p) ?? (full ? 0 : undefined);   // 이미 단 무기의 카드는 '하나 더' 달았을 때라고 밝힘(2026-12-24 윤호 "적재 계산이 잘못된듯": 두 개 단 포의 카드에 '붙이면 193'만 보였음)
        if (!(full && r.weps[at1].name === p.name)) { put(n, p, at1); const l = load(n); rows += `<div class="r">${at1 != null ? wp ? `${koOf(r, at1)}과 바꾸면` : '바꾸면' : on ? '하나 더 달면' : wp ? '달면' : '바꾸면'} 하중<b class="${l.over ? 'dn' : ''}">${f1(l.tot)} / ${f1(l.load)}</b></div>`; } }
      c.innerHTML = `${on || s ? `<span class="bg">${on ? '장착 중' + (ptab === 'weapon' ? ' · ' + at.join('·') : '') : '고른 부품'}</span>` : ''}<div class="im"><img alt="" data-n="${pic(p)}" class="${P3.src[pic(p)] ? '' : 'wait'}" src="${X.thumbOf(pic(p))}"></div><div class="bd"><h4>${PARTN.of(p.name)}${window.S3 && PART_TIP[p.name] ? `<i class="pq" role="button" tabindex="0" aria-label="${PARTN.of(p.name)} 특기 보기" data-tip="part|${p.name}">?</i>` : ''}<em>★${p.star}</em></h4><div class="ty${kindOf(p) ? ' on' : ''}">${tagOf(p)}${typeOf(p)}</div>${prosOf(p)}${MU && p.part === 'weapon' ? ammoRow(p) : ''}${rows}${MU ? '<div class="say" data-t=""></div>' : ''}</div>`;
      const bd = c.lastChild, btn = (t, k, fn) => { const b = document.createElement('button'); b.textContent = t; b.className = k; b.onclick = e => { e.stopPropagation(); fn(); }; bd.appendChild(b); };
      if (MU); else if (s && ptab === 'weapon' && !(on && X.isSh(p.name))) { const b1 = bestAt(r, p), add = () => { if (r.weps.length < maxW(r)) btn(`${SLOT_KO[r.weps.length]} 자리에 ${on ? '하나 더' : '장착'}`, b1 == null ? 'eq' : 'sw', () => equip(p)); }, sw = i => btn(`${SLOT_KO[i]} 무기와 바꾸기`, i === b1 ? 'eq' : 'sw', () => equip(p, i)); if (b1 == null) add(); else sw(b1); r.weps.forEach((w, i) => { if (w.name !== p.name && i < 2 && i !== b1) sw(i); }); if (b1 != null) add(); }
      else if (s && !on) btn('장착', 'eq', () => equip(p));
      const pick = key => { if (MU) { if (MU.tapped()) return; const again = MU.held && MU.held.p === p; if (sel !== p.name) { sel = p.name; list(ptab); } if (again) MU.drop(); else MU.pick(p, on, key); return; }
        if (performance.now() - noClick < 60) return; if (sel !== p.name) { sel = p.name; X.snd('supply.hover'); list(ptab); } };
      if (MU) for (const a of c.querySelectorAll('.am i')) { a.onclick = e => { e.stopPropagation(); see(a); }; a.onpointerenter = e => { if (e.pointerType === 'mouse') see(a); }; a.onpointerleave = e => { if (e.pointerType === 'mouse' && !MU.held) det(ptab); }; }
      c.onclick = () => pick(); c.onkeydown = e => { if (e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); pick(true); } };
      const pq = c.querySelector('.pq'); if (pq) { pq.onclick = e => e.stopPropagation(); pq.onpointerdown = e => e.stopPropagation(); }   // ?는 특기만 보여 주고 부품은 고르지 않음(말풍선은 ammo-tip.js)
      c.onpointerdown = MU ? e => MU.down(e, p, on) : e => { if (e.target.tagName === 'BUTTON' || (e.pointerType === 'touch')) return; drag = { id: e.pointerId, p, part: p.part, x: e.clientX, y: e.clientY }; };
      el.appendChild(c); }
    det(ptab); el.classList.remove('t1', 't2'); if (MU && !wide()) { el.scrollLeft = keepX ? sx : 0; }
    if (wide()) { for (const t of ['t1', 't2']) if (el.scrollHeight > el.clientHeight + 1) { el.classList.add(t); } const on = el.querySelector('.sel'); if (on && el.scrollHeight > el.clientHeight + 1) el.scrollTop = on.offsetTop + on.offsetHeight - el.offsetTop - el.clientHeight + 12; }   // 낮은 창: 그림부터 줄이고, 그래도 넘치면 고른 카드의 단추가 보이게 내림
  }
  // 무기 카드의 탄 줄(2탄): 약점 원을 눌렀을 때 이 무기로 쏠 수 있는 탄. 올리거나 누르면 아래 한 줄에 무엇에 좋은지
  const ammoRow = p => { const L = aimOf(p.family), kit = X.kit(); return `<div class="am">${L.length ? L.map(k => `<i data-a="${k}" data-tip="aim|${p.name}|${k}" style="--c:${AMMO_INFO[k].col}" class="${kit.includes(k) ? '' : 'later'}">${wide() ? AMMO_INFO[k].name.slice(0, -1) : AMMO_INFO[k].name[0]}</i>`).join('') : X.isSh(p.name) ? '정면 사격 방어' : meleeOf(p.name)[1]}</div>`; };
  const line = (col, name, t) => { const h = `<b style="color:${col}">${name}</b> ${t}`; $('gDet').innerHTML = h; if (GD && !wide()) GD.see(h); };
  function see(a) { const k = a.dataset.a, A = AMMO_INFO[k]; document.querySelectorAll('.am i.see').forEach(q => q.classList.remove('see')); a.classList.add('see'); line(A.col, A.name, `${A.good}. ${a.classList.contains('later') ? `${AMMO_FROM[k]}부터 쓸 수 있습니다.` : '전투에서 약점 원을 누르면 골라 쏠 수 있습니다.'}`); }
  // 과적(2탄): 넘는 순간 짧은 경고음과 함께 게이지가 붉게 깜빡이고 다리가 주저앉음. 겨누기만 해도 미리 보여 줌. 막지는 않음
  let heavy = null;
  function strain(l, look) {
    if (!X.feel) return; const o = l.over > 0 ? l.over / l.load : 0, was = heavy && heavy.cur === S.cur ? heavy.o : null, box = $('gStats').querySelector('.load'); const low = X.feel.state.sit; X.feel.load(o); heavy = { cur: S.cur, o };
    if (box) { box.classList.toggle('look', !!look); if (look) gauge(box, l); box.classList.toggle('over', o > 0); if (o > 0 && was === 0) { box.classList.add('warn'); setTimeout(() => box.classList.remove('warn'), 1000); } }
    if (GD && !look) GD.over(l);
    if (o > 0 && was === 0 && low < .04) X.snd('asm.buzzer', { vol: .55, rate: 1.25 });
  }
  const gauge = (box, l) => { box.classList.toggle('bad', l.over > 0); box.innerHTML = `<b>${f1(l.tot)} <span>/ ${l.load} 적재</span></b><p><i style="width:${Math.min(100, l.tot / l.load * 100)}%"></i></p><small>${l.over ? `${f1(l.over)} 초과 · ${l.spdCut ? `속도 -${Math.round(l.spdCut * 100)}%` : '속도 그대로'}` : `${f1(l.load - l.tot)} 남음`}</small><small class="sum">바디·관제 ${f1(l.tot - l.arms)} + 무기 ${f1(l.arms)}</small>`; };
  function det(ptab) {
    if (INV && INV.det(ptab)) return;
    document.querySelectorAll('.am i.see').forEach(q => q.classList.remove('see'));
    if (aimA) {   // 겨눈 자리에 놓으면 하중이 얼마가 되는지
      const n = clone(rec()); MU.put(n, aimA.p, aimA.k); const l = load(n); strain(l, true); const at = typeof aimA.k === 'number' ? `${SLOT[aimA.k]}에 ` : ''; $('gDet').innerHTML = `${at}<b>${PARTN.of(aimA.p.name)}</b>${eul(PARTN.of(aimA.p.name))} 달면 하중 <b>${f1(l.tot)} / ${f1(l.load)}</b>${l.over ? l.spdCut ? ` · 초과로 속도 -${Math.round(l.spdCut * 100)}%` : ' · 적재량 초과' : ''}`; MU.say(`하중 ${f1(l.tot)} / ${f1(l.load)}${l.over ? l.spdCut ? ` · 속도 -${Math.round(l.spdCut * 100)}%` : ' · 적재량 초과' : ''}`); return; }
    if (MU) { MU.say(); const box = $('gStats').querySelector('.load.look'), l = load(rec()); if (box) gauge(box, l); strain(l); }   // 아래 한 줄: 고른 부품을 붙이면 어떻게 되는지. 막지는 않음
    const r = rec(), p = sel && BY[sel], n = clone(r), use = p && (ptab === 'weapon' ? r.weps.length < maxW(r) : r[ptab] !== p.name); const at1 = use ? bestAt(r, p) : null; if (use) put(n, p, at1); const l = load(n), who = use ? `${PARTN.of(p.name)}${eul(PARTN.of(p.name))} ${at1 == null ? '달면' : `${SLOT_KO[at1]} 무기와 바꾸면`} ` : '지금 기체는 ';
    if (window.S2 && ptab === 'head' && !l.over) { $('gDet').innerHTML = `${use ? PARTN.of(p.name) + eul(PARTN.of(p.name)) + ' 달면 ' : '지금 기체는 '}${spotSay(use ? p : BY[r.head])}`; return; }
    if (use && MU && ptab === 'weapon' && X.noSwing(r, p.name)) { $('gDet').innerHTML = `<b>${PARTN.of(p.name)}</b>${eul(PARTN.of(p.name)) === '을' ? '은' : '는'} ${MU.cant(p.name)[1]}`; return; }
    if (MU && ptab === 'body' && kindOf(BY[use ? p.name : r.body])) { const q = BY[use ? p.name : r.body], K = kindOf(q); $('gDet').innerHTML = `<b>${PARTN.of(q.name)}</b> ${K.name}. ${q.pro}. ${q.con}.${l.over ? ` ${use ? '달면 ' : ''}적재량을 ${f1(l.over)} ${l.spdCut ? `넘어 속도가 ${Math.round(l.spdCut * 100)}% 떨어집니다.` : '넘지만 속도는 그대로입니다.'}` : ''}`; return; }
    if (use && MU && p.family === '근접' && !l.over) { $('gDet').innerHTML = `<b>${PARTN.of(p.name)}</b>. ${meleeOf(p.name)[2]} 달면 적재량이 <b>${f1(l.load - l.tot)}</b> 남습니다.`; return; }
    if (!l.over) { $('gDet').innerHTML = `${who}적재량이 <b>${f1(l.load - l.tot)}</b> 남습니다. 속도는 그대로입니다.`; return; }
    const alt = P3.list.filter(q => q.part === 'legs' && q.name !== n.legs).find(q => !load({ ...n, legs: q.name }).over);
    $('gDet').innerHTML = `${who}적재량을 <b>${f1(l.over)}</b> 넘어 ${l.spdCut ? `속도가 <b>${Math.round(l.spdCut * 100)}%</b> 떨어${l.self > 0 ? '지고, ' : '집니다. '}` : ''}${l.self > 0 ? '움직일 때 하체가 손상됩니다. ' : '하체는 손상되지 않습니다. '}장착은 할 수 있습니다.${alt ? ` ${alt.type} 하체(적재 ${alt.stats.적재})를 쓰면 느려지지 않습니다.` : ''}`;
  }
  const eul = s => (s.charCodeAt(s.length - 1) - 44032) % 28 ? '을' : '를';
  function stats() {
    const r = rec(), l = load(r), L = BY[r.legs], B = BY[r.body], sp = L.stats.속도 * (1 - l.spdCut), cell = (b, k) => `<div><b>${b}</b><small>${k}</small></div>`;
    $('gStats').innerHTML = `<div class="load${l.over && X.feel ? ' over' : ''}"></div>` + cell(`${frontMm(r)}<span>mm</span>`, '바디 정면 장갑') + cell(B.stats.내구도, '바디 내구도') + cell(f1(sp), `속도 · ${sp >= 16 ? '빠름' : sp >= 11 ? '보통' : '느림'}`); gauge($('gStats').querySelector('.load'), l);
  }
  // 정찰 보고에 적을 상대 한 줄씩: 이름, 하체, 무기, 남은 내구도(실제 상대 편성에서 읽음)
  const foesOf = E => E.team.map((r, i) => { const m = {}; for (const w of r.weps) { const p = BY[w.name], n = { 소구경: '기관포', 대구경: '대구경 포', 미사일: '미사일', 화학: '화학 분사기', 방패: '방패' }[p.family] || p.name; m[n] = (m[n] || 0) + 1; }
    return { n: E.names ? E.names[i] : `${i + 1}번`, l: r.tall ? `키 ${Math.floor(r.tall)}m 보스` : BY[r.legs].type, w: Object.entries(m).map(([k, c]) => c > 1 ? `${k} ${c}` : k).join(', '), hp: Math.round((r.worn || 1) * 100) }; });
  let foldScout = () => {}; addEventListener('pointerdown', e => { if (!e.target.closest('#gScout')) foldScout(); }); addEventListener('keydown', e => { if (e.key === 'Escape') foldScout(); });
  function bottom(ENEMIES, BONUS) {
    // 아직 못 가는 스테이지 단추는 두지 않고, 지금 싸울 스테이지의 정찰 보고 하나만(2026-12-25 윤호). 지난 스테이지는 첫 화면의 '스테이지 고르기'에서
    const ks = Object.keys(ENEMIES).filter(k => cityOf(k) === cityOf(S.enemy)), box = $('gScout'); box.classList.remove('open'); box.innerHTML = reportHTML(S.enemy, ks.indexOf(S.enemy), ks.length, S.bonus && BONUS[S.bonus] ? BONUS[S.bonus].t : '', foesOf(ENEMIES[S.enemy]));
    const more = box.querySelector('.more'), fold = on => { box.classList.toggle('open', on); more.setAttribute('aria-expanded', on); more.textContent = on ? '닫기' : '자세히'; }; more.onclick = () => fold(!box.classList.contains('open')); foldScout = () => fold(false);
    $('gGo').innerHTML = '출격<small>ENTER</small>'; $('gMap').parentElement.style.display = 'none';
  }
  addEventListener('keydown', e => { if (e.key !== 'Enter' || e.defaultPrevented || titleOn() || $('b3d').classList.contains('open') || /^(BUTTON|INPUT|SELECT)$/.test(document.activeElement?.tagName)) return; if (!$('gGo').disabled) $('gGo').click(); });
  return { guide: GD, inv: INV, baseSay: (a, f) => { if (MU && BASE_INFO[a]) line('#ffd27a', baseName(a, f), `${baseLine(a, f)}. 평소에 자동으로 쏘는 탄입니다.`); }, onRobot, frame, tabs, list, stats, bottom, mu: MU, split() { if (MU && !wide()) $('gStats2').replaceChildren(...[...$('gStats').children].filter(e => !e.classList.contains('load'))); } };
}

// ── 판 결과(패배·보급) 화면. 시안 slice-ui/v2/결과-*.png. #b3end 안에 그림 ──
export const RESULT_CSS = `
#b3d.slice:has(#b3end.open) .bot,#b3d.slice:has(#b3end.open) .ords,#b3d.slice:has(#b3end.open) .ult,#b3d.slice:has(#b3end.open) #b3tell,#b3d.slice:has(#b3end.open) #b3rnd{visibility:hidden}
#b3d.slice #b3end .row .go.wait{opacity:.5}#b3end .cards.need .card{animation:need .5s ease-out 1!important}@keyframes need{40%{box-shadow:0 0 0 2px #f2b134,0 0 30px rgba(242,177,52,.7)}}#b3d.slice #b3end{background:radial-gradient(ellipse at 50% 40%,rgba(10,17,26,.96),rgba(5,9,14,.96));align-items:safe center;overflow:auto;color:#e3ecf4}
#b3end .rs{width:min(1034px,100%);text-align:center}#b3end .rs h3{font:400 54px/1.05 'Orbit','IBM Plex Sans KR',sans-serif;letter-spacing:10px;margin-right:-10px}#b3end .rs h3.lose{text-shadow:0 0 24px rgba(255,90,74,.45)}#b3end .rs h3.win{text-shadow:0 0 24px rgba(242,177,52,.4)}
#b3end .why{display:inline-flex;align-items:center;gap:12px;margin:0 0 14px;padding:9px 18px 9px 10px;border:1px solid #2e6b63;border-radius:6px;background:rgba(14,40,38,.92);color:#e3ecf4;font:600 16px/1.4 'IBM Plex Sans KR',sans-serif;text-align:left;word-break:keep-all;animation:rsIn .4s ease-out}#b3end .why b{flex:none;padding:3px 9px;border-radius:4px;background:#5fe0d0;color:#06121a;font-size:12.5px}@media (max-width:760px){#b3end .why{font-size:14px;margin-bottom:10px}}
#b3end .rs .esub{margin:8px 0 0;font-size:14px;color:#8aa0b4}
.rs .rsRec{display:flex;justify-content:center;gap:28px;margin-top:14px;font-size:12px;color:#8aa0b4}.rs .rsRec b{display:block;font:400 22px/28px 'Orbit','IBM Plex Sans KR',sans-serif;color:#e3ecf4}
#b3end .rs .cards{grid-template-columns:repeat(var(--n,3),minmax(0,330px));justify-content:center;gap:18px;margin:20px 0 0}
#b3end .rs .card{position:relative;padding:0;border:1px solid #2c4a63;border-radius:8px;background:#0f1a27;overflow:hidden;display:flex;flex-direction:column;animation:rsIn .32s ease-out backwards;animation-delay:calc(.12s + var(--i)*.14s)}
@keyframes rsIn{from{opacity:0;transform:translateY(18px)}}#b3end .rs .card:hover{border-color:#7fe8ff}#b3end .rs .card:focus-visible{outline:2px solid #7fe8ff;outline-offset:2px}
.rs .im{height:126px;display:grid;place-items:center;background:linear-gradient(180deg,rgba(255,90,74,.12),rgba(255,90,74,0));border-bottom:1px solid #2c4a63}.rs .im img{height:122px;width:auto;border:0;background:none}.rs .no{position:absolute;left:12px;top:10px;font:13px 'Orbit',sans-serif;color:#ff6a5a}
.rs .bd{flex:1;display:flex;flex-direction:column;padding:12px 16px 14px}.rs h4{margin:0;font-size:17px;font-weight:600;line-height:1.35;word-break:keep-all}.rs .bd p{flex:1;margin:6px 0 10px;font-size:13px;line-height:1.5;color:#b9cad8;word-break:keep-all}.rs .ev{margin-bottom:10px;font-size:12px;color:#f2b134}
.rs .fx{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:38px;padding:0 12px;border:1px solid #2c4a63;border-radius:6px;font-size:13px;font-weight:600}.rs .fx span{font-size:11.5px;font-weight:400;color:#8aa0b4}
.rs.sup .card{--g:#7fe8ff;border-width:2px;border-color:color-mix(in srgb,var(--g) 60%,#0f1a27);transition:transform .15s,box-shadow .15s}.rs.sup .im{height:138px;border:0;background:radial-gradient(ellipse at 50% 60%,color-mix(in srgb,var(--g) 30%,transparent),transparent 70%)}
.rs .ty{position:absolute;right:12px;top:12px;padding:1px 8px;border-radius:3px;background:var(--g);color:#06121a;font-size:11px;font-weight:700}.rs.sup .im img{transform:translateX(-34px)}body.land .rs.sup .im img{transform:translateX(-72px)}.rs .ty i{margin-left:7px;padding-left:7px;border-left:1px solid rgba(6,18,26,.4);font-style:normal;font-weight:500}.rs .ty i.on{font-weight:800}.rs .op{margin:3px 0 10px;font-size:12px;color:var(--g)}
.rs .st{border:0!important;background:none!important;padding:0!important;display:flex;justify-content:space-between;font-size:13px!important;line-height:23px;color:#b9cad8!important}.rs .st b{font:400 13px/23px 'Orbit','IBM Plex Sans KR',sans-serif;color:#8aa0b4}.rs .st b em{font:inherit;color:#5fd39a}
.rs .pk{margin-top:auto;min-height:40px;display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--g);border-radius:6px;font-weight:700;color:var(--g)}.rs kbd{font:400 11px 'Orbit',sans-serif;opacity:.75}.rs .sts{padding-bottom:12px}
#b3end .rs.sup .card.pick{border-color:var(--g);box-shadow:0 0 0 1px var(--g),0 0 34px color-mix(in srgb,var(--g) 45%,transparent);transform:translateY(-6px)}.rs .card.pick .pk{background:var(--g);color:#06121a}
#b3end .rs .row{align-items:center;gap:12px;margin-top:20px}#b3end .rs .row button{min-height:50px;margin:0;padding:0 28px;border-radius:6px;font:600 16px 'IBM Plex Sans KR',sans-serif}#b3end .rs .row kbd{margin-left:10px}
@media (max-width:760px){#b3d.slice #b3end{align-items:flex-start;padding:14px 12px 20px}#b3end .rs h3{font-size:38px}.rs .rsRec{gap:18px}.rs .rsRec b{font-size:18px}#b3end .rs .cards{grid-template-columns:1fr;gap:10px}#b3end .rs .card{flex-direction:row}.rs .im,.rs.sup .im{width:92px;height:auto;flex:none;border:0}.rs.sup .im img{transform:none}.rs .im img{width:88px;height:88px;object-fit:contain}.rs .no{left:8px;top:6px;font-size:11px}.rs .bd{padding:10px 12px}.rs h4{font-size:15px}.rs.sup h4{padding-right:44px}.rs .sts{padding-bottom:8px}#b3end .rs .row button{flex:1;padding:0 10px}.rs kbd{display:none}}
@media (prefers-reduced-motion:reduce){#b3end .rs .card{animation:none}}`;

export const recHTML = c => `<div class="rsRec"><div><b>${Math.round(c.dealt)}</b>준 피해</div><div><b>${Math.round(c.taken)}</b>받은 피해</div>${c.aim ? `<div><b>${c.aim.n ? `${c.aim.n - c.aim.bounce} / ${c.aim.n}` : '안 씀'}</b>직접 쏜 탄 명중</div>` : `<div><b>${c.cnt} / ${Math.max(c.cnt, c.fore)}</b>카운터 성공</div>`}<div><b>${c.weak}</b>고장 낸 횟수</div></div>`;
const S3 = () => !!window.S3;   // 3탄 결과 화면: 승패 요인 한 줄을 맨 위에, 단추는 크게(win-key.js KEY_CSS)
export const whyHTML = t => t ? `<div class="why"><b>승리한 조립</b>${t}</div>` : '';
export const loseHTML = (sub, rec, cards, key) => `<div class="rs">${S3() ? keyHTML(key, false) : ''}<h3 class="lose">패배</h3><div class="esub">${sub}</div>${recHTML(rec)}
<div class="cards" style="--n:${cards.length || 1}">${cards.map((c, i) => `<button class="card" data-i="${i}" style="--i:${i}"><div class="no">패배 원인 ${i + 1}</div><div class="im"><img alt="" src="${c.img}"></div><div class="bd"><h4>${c.title}</h4><p>${c.tip}</p><div class="ev">${c.ev}</div><div class="fx">${c.go}<span>${c.hint}</span></div></div></button>`).join('') || '<div class="esub">조립을 바꿔 다시 도전하세요</div>'}</div>
<div class="row"><button class="go" data-a="retry">${S3() ? '다시 싸우기' : '다시 싸우기'}<kbd>ENTER</kbd></button><button class="alt" data-a="garage">${S3() ? '기체 조립' : '격납고에서 고치기'}<kbd>G</kbd></button></div></div>`;
export const supplyHTML = (sub, why, cards) => `<div class="rs sup">${S3() ? keyHTML(why, true) : whyHTML(why)}<h3 class="win">보급</h3><div class="esub">${sub}</div>
<div class="cards">${cards.map((c, i) => `<button class="card" data-b="${c.k}" style="--i:${i};--g:${c.col}"><div class="ty">${c.ty}${c.gr ? `<i class="${c.top ? 'on' : ''}">${c.gr}</i>` : ''}</div><div class="im"><img alt="" src="${c.img}"></div><div class="bd"><h4>${c.t}</h4><div class="op">${c.d}</div><div class="sts">${c.rows.map(([k, a, b]) => `<div class="st">${k}<b>${a} → <em>${b}</em></b></div>`).join('')}</div><div class="pk">고르기<kbd>${i + 1}</kbd></div></div></button>`).join('')}</div>
<div class="esub" style="margin-top:16px">숫자는 지금 우리 팀과 비교한 값입니다. 보급은 다음 스테이지에서 한 번만 쓸 수 있습니다.</div>
<div class="row"><button class="go" data-a="next">다음 상대 보기<kbd>ENTER</kbd></button>${S3() ? '<button class="alt" data-a="refight">다시 싸우기</button>' : ''}<button class="alt" data-a="garage">${S3() ? '기체 조립' : '격납고에서 손보기'}<kbd>G</kbd></button></div></div>`;
