/* 새 전투 조작(?slice=1&aim=1): 상대 부위의 원을 누르고 → 느려진 동안 탄종을 고른다 (윤호 지시문 2026-12-22 21:41).
   이 파일은 체험판 흐름 쪽만 맡음: 옛 조작(전술 명령·포착 배너·궁극기) 숨기기, 안내 문구, V·Space 배속, 진 이유·이긴 이유, 조립 화면 탄종 줄.
   원·슬로우·탄종 선택은 2팀 파일, 탄종 수치는 battle-sim.js(SIM.C.aim). 문구는 모두 이 파일 위쪽 TXT에 모아 둠 */
import './coach-chem.js';
import './coach-loot.js';
import './coach-new.js';   // 3탄 새 기능 첫 안내(쪽지)
import './coach.js';   // 처음 하는 사람 안내(약점 원·탄·부위 파괴·보스 대응)
export const AIM = !!window.AIM;

export const TXT = {
  help: ['기체 3대가 출격 대기 중입니다. 추천 부품이 달려 있어 <b>바로 출격할 수 있습니다.</b>', '부품 카드를 기체에 끌어다 놓으면 바뀝니다. <b>하중 막대가 빨간색이면</b> 하체가 버티지 못합니다.', '전투 중 상대에게 <b>원이 뜨면</b>, 눌러서 <b>탄을 골라</b> 쏘세요.'],
  tip: { ap: '관통. 두꺼운 장갑에는 <b>철갑탄</b>', he: '부위 파괴. 얇은 부위에는 <b>고폭탄</b>', emp: '마비 성공. 관제 모듈에는 <b>전도 연무</b>', bounce: '튕김. 이 부위에는 <b>다른 탄</b>을 고르세요' },
  /* 정찰: '머리 장갑이 벗겨짐' 같은 낡음 문구는 계산이 들어온 뒤 켬(기획 2팀 aim-cards.json) */
  scout: { 판1: ['낡은 순찰 기체 셋입니다.', ['무기가 하나뿐입니다', '무기가 하나뿐입니다', '포가 둘이라 맞으면 아픕니다. 재장전할 때를 노리세요']], 판2: ['셋 다 캐터필러입니다. 정면이 두껍습니다.', ['포 하나에 기댑니다', '무기가 둘입니다', '포가 둘이지만 관제 모듈이 낡았습니다']], 판3: ['어둑시니가 직접 나옵니다.', ['탄을 쉬지 않고 쏟아냅니다', '빠르게 옆으로 돕니다', '판단이 가장 빠른 기체입니다']] },
  /* 3탄 정찰: 판마다 다른 싸움터(maps/seoul-real/seoul-real-variants.js STAGE3) */
  place3: { 판1: '한낮의 도심 골목에서 싸웁니다. 낮은 가게 건물이 포탄을 막아 줍니다.', 판2: '해 질 녘 물길과 아치 다리 앞에서 싸웁니다. 돌난간과 버스 뒤에 숨을 수 있습니다.', 판3: '비 오는 밤, 서울역 앞 광장에서 싸웁니다. 넓게 트여 있어서 버스와 승강장, 고가 기둥 뒤에만 숨을 수 있습니다.' },
  /* 2탄(?slice=2) 정찰: 상대 구성이 달라 따로 둠. garage.js의 S2 상대 표를 바꾸면 여기도 바꿀 것 */
  scout2: { 판1: ['상대는 두 다리 로봇 2대와 네 다리 로봇 1대입니다.', ['무기가 하나뿐이라 공격이 약한 편입니다.', '재빨리 피하지는 못하지만, 포에 맞아도 잘 밀려나지 않습니다.', '포가 2문이라 맞으면 아픕니다. 쏘고 나서 다시 장전할 때를 노리세요.']], 판2: ['상대는 캐터필러 로봇 2대와 네 다리 로봇 1대입니다.', ['정면 장갑이 아주 두꺼워 멀리서 쏜 대구경 포도 튕겨 냅니다. 화학 분사기의 부식액으로 장갑을 녹이세요.', '팔에 단 방패로 정면을 막습니다. 하체나 옆을 노리세요.', '미사일은 피하기 어렵습니다. 대신 관제 모듈이 낡아서 조준이 서툽니다.']], 판3: ['키가 14m인 보스 어둑시니가 혼자 나옵니다.', ['정면 장갑이 아주 두꺼워 그냥 쏘면 튕깁니다. 2호기로 바디에 부식액을 한두 번 뿌려 녹이고, 녹은 곳에 철갑탄을 쏘세요. 화학 분사기와 공성 철퇴를 한 기체에 달면 더 빨리 부숩니다. 녹인 장갑은 라운드가 바뀌어도 그대로입니다']] },
  /* 옛 진 이유 카드의 조언을 새 조작 말로 바꾼 것: [카드 제목에 든 말, 조언] */
  tips: [['튕겼', '정면 92mm는 기관포로 뚫기 어렵습니다. 대구경 포를 달거나, 약점 원을 눌러 철갑탄으로 쏘세요.'], ['옆·뒤를', '옆은 64mm, 뒤는 41mm로 얇습니다. 상대 하체를 먼저 부수거나 빠른 이족 하체로 바꾸세요.'], ['내 장갑을 뚫', '대구경 포는 정면 장갑도 뚫습니다. 고폭탄으로 상대 포부터 부수세요.'], ['관제 모듈이) 고장', '중장갑 헤드(28mm)가 정찰 헤드(26mm)보다 잘 버팁니다.'], ['재장전', '반대쪽에 무기를 하나 더 달면 재장전 중에도 쏩니다.'], ['관제 모듈이) 부서', '관제 모듈을 잃으면 거의 맞히지 못합니다. 더 튼튼한 중장갑 헤드로 바꾸세요.'], ['못 피했', '대구경 포탄은 빨라서 피하기 어렵습니다. 기관포탄은 이족 기체가 잘 피합니다.']],
  lose: {
    none: ['약점 원을 한 번도 누르지 않음', '상대에게 뜬 원을 누르면 시간이 느려집니다. 그때 탄을 골라 쏘세요.', '원 누르기', '직접 쏜 탄 0발'],
    bounce: ['직접 쏜 {n}발 가운데 {m}발이 튕김', '{t}', '다른 탄 쓰기', '많이 튕긴 탄: {k}'],
    left: ['직접 쏠 탄을 {n}발 남기고 패배', '탄은 기체마다 따로 채워집니다. 아끼지 말고 쓰세요.', '더 자주 쏘기', '직접 쏜 탄 {m}발'] },
  bounceTip: { ap: '기관포 철갑탄은 멀리서 쏘면 정면 장갑에 튕깁니다. 붙어서 쏘거나 대구경 포를 다세요.', he: '고폭탄은 두꺼운 장갑에 통하지 않습니다. 무기를 노리세요.', emp: '전도 연무는 조준을 마비시키는 탄입니다. 피해를 주려면 철갑탄을 쏘세요.', 그밖: '부위마다 효과가 큰 탄이 다릅니다. 다른 탄을 고르세요.' },
  win: { combo: '부식액으로 녹인 장갑을 철갑탄으로 {n}번 관통', blast: '고폭탄으로 상대 부위를 {n}번 파괴', shock: '전도 연무로 상대 관제 모듈을 {n}번 마비', heat: '소이액으로 상대를 {n}초 동안 과열', all: '직접 쏜 {n}발 가운데 {m}발 유효' } };
/* 판마다 주는 탄종(기획 2팀 표). &ammo=all 이거나 판3을 이긴 뒤에는 모두 */
const KIT = { 판1: ['ap', 'he', 'acid', 'fire', 'emp', 'slow'], 판2: ['ap', 'he', 'acid', 'fire', 'emp', 'slow'], 판3: ['ap', 'he', 'acid', 'fire', 'emp', 'slow'] };   // 2026-12-23 윤호: 판마다 주던 탄 대신 "달린 무기가 쏠 수 있는 탄"(포 = 철갑·고폭, 화학 분사기 = 부식액·소이액·전도 연무·점착액, battle-sim aimGunFor)
export const kitOf = (stage, cleared) => /[?&]ammo=all/.test(location.search) || cleared >= 3 ? KIT.판3 : KIT[stage] || KIT.판3;
const fill = (t, o) => t.replace(/\{(\w)\}/g, (m, k) => o[k]);
const nameOf = k => (window.AMMO_INFO[k] || { name: '조준탄' }).name;

export const AIM_CSS = `
#b3d.aim .ords,#b3d.aim #b3tell,#b3d.aim #b3ult{display:none!important}
#aimTip{position:absolute;left:50%;top:92px;transform:translateX(-50%);z-index:6;padding:9px 18px;border:1px solid #f2b134;border-radius:6px;background:rgba(12,19,29,.92);color:#e3ecf4;font:600 16px/1.45 'IBM Plex Sans KR',sans-serif;text-align:center;word-break:keep-all;pointer-events:none;animation:aimTip .3s ease-out}#aimTip b{color:#f2b134}@keyframes aimTip{from{opacity:0}}
#b3d.cinema #aimTip,#b3d:has(#b3pit.open) #aimTip,#b3d:has(#b3end.open) #aimTip{visibility:hidden}
body.slice .g-stats #gAmmo{flex:0 1 auto;min-width:0;max-width:226px;padding:8px 10px}#gAmmo span{font-size:12px;line-height:1.45;color:#e3ecf4;word-break:keep-all}#gAmmo span i{font:normal 12px 'Orbit',sans-serif;color:#f2b134;margin:0 7px 0 3px}#gAmmo small{display:block}
@media (max-width:760px){#aimTip{top:62px;width:max-content;max-width:calc(100% - 40px);font-size:14px;padding:7px 12px}body.slice .g-stats #gAmmo{grid-column:1/-1;max-width:none}}`;

/* 라운드 기록 모으기. 상대 AI도 조준 사격을 하므로 내 것만(ammoFx.who='B'는 맞은 쪽).
   다총열은 한 번 누르면 6발이 나가 사건도 여러 번 → 누른 번호(aim)로 묶어 '한 번 쏜 것'으로 셈 */
export const newAim = () => ({ n: 0, ok: 0, bounce: 0, byB: {}, combo: 0, blast: 0, shock: 0, heat: 0, left: 0, most: 0, open: 0 });
export const brokeBy = (E, e) => E.some(x => x.type === 'broken' && x.who === e.who && x.part === e.part && Math.abs(x.t - e.t) < .02);   // 고폭이 '뚫음'과 '떼어 냄'은 다름
export function tallyAim(W, S) {
  const st = S.A.st.aim, melted = {}, P = new Map(); let hot = 0; W.n += st ? st.n : 0; W.open += S.events.filter(e => e.type === 'aimOpen' && e.who === 'A').length;
  for (const e of S.events) {
    if (e.type !== 'ammoFx' || e.who !== 'B') continue;
    const p = P.get(e.aim) || P.set(e.aim, { ammo: e.ammo, fx: new Set() }).get(e.aim); p.fx.add(e.fx);
    if (e.fx === 'melt') melted[e.part] = 1;
    else if (e.fx === 'pierce' && melted[e.part]) p.combo = 1;
    else if (e.fx === 'blast' && brokeBy(S.events, e)) W.blast++;
    else if (e.fx === 'heat') { const end = e.t + (e.dur || 0); W.heat += Math.max(0, end - Math.max(hot, e.t)); hot = Math.max(hot, end); }
  }
  for (const p of P.values()) { if (p.combo) W.combo++; if (p.fx.has('shock')) W.shock++; if (p.fx.size === 1 && p.fx.has('bounce')) { W.bounce++; W.byB[p.ammo] = (W.byB[p.ammo] || 0) + 1; } else W.ok++; }
  if (S.aim && S.A.dead && RA.SIM.aimAmmo) for (const a of RA.SIM.aimAmmo(S, 'A')) { W.left += a.left; W.most += a.max; }
  return W;
}
const top = o => Object.entries(o).sort((a, b) => b[1] - a[1])[0];
/* 이긴 이유 한 줄: 위에서부터 조건이 맞는 첫 줄. 없으면 '' (옛 표가 대신 고름) */
export function aimWin(W) {
  const w = TXT.win;
  if (W.combo >= 2) return fill(w.combo, { n: W.combo });
  if (W.blast >= 2) return fill(w.blast, { n: W.blast });
  if (W.shock >= 2) return fill(w.shock, { n: W.shock });
  if (W.heat >= 6) return fill(w.heat, { n: Math.round(W.heat) });
  return W.n >= 4 && W.ok / W.n >= .5 ? fill(w.all, { n: W.n, m: W.ok }) : '';
}
/* 진 이유 카드 한 장(없으면 null): 안 누름 → 튕김 → 탄을 반 넘게 남김 */
export function aimLose(W) {
  const card = (k, o) => { const [title, tip, hint, ev] = TXT.lose[k].map(t => fill(t, o)); return { slot: 'aim', title, tip, hint, ev }; };
  if (!W.n) return W.open ? card('none', {}) : null;   // 원이 한 번도 안 떴으면 '안 눌렀어요'라고 하지 않음
  if (W.bounce >= 2 && W.bounce / W.n >= .5) { const k = top(W.byB)[0]; return card('bounce', { n: W.n, m: W.bounce, k: nameOf(k), t: TXT.bounceTip[k] || TXT.bounceTip.그밖 }); }
  if (W.left > W.most / 2) return card('left', { n: W.left, m: W.n });
  return null;
}
/* 옛 명령·예고를 말하는 조언을 새 조작 말로 바꿈 */
const SWAP = [[/, 예고가 뜨면 긴급 회피로 떨어지세요/, ' 덜 맞아 보세요'], [/긴급 회피를 예고에 맞춰 쓰거나 /, ''], [/, 약점이 열렸을 때 쏘게 전진 압박을 써 보세요/, ' 원을 더 자주 노려 보세요'], [/성향과 긴급 회피로/, '성향으로'], [/초 동안 예고를 못 봤습니다/, '초 동안 둔해졌습니다'], [/예고가 뜨면 테두리가 겹치는 순간 추천 버튼을 눌러 끊으세요\./, '상대에게 원이 뜨면 바로 누르고 탄을 고르세요.']];
export const plain = t => SWAP.reduce((s, [a, b]) => s.replace(a, b), t);

/* 조립 화면: 내가 가진 조준 탄종과 발수 */
export function ammoBox(build, kit) {
  const SIM = RA.SIM; if (!SIM.C.aim) return; let d = document.getElementById('gAmmo');
  if (!d) { d = document.createElement('div'); d.id = 'gAmmo'; } document.getElementById('gStats').appendChild(d);
  const C = SIM.C, ar = C.arena, dp = C.depth;   // SIM.create는 경기 구역 크기를 기본(40×8.4m)으로 되돌림 → 싸우는 중에 부르면 전장이 쪼그라들므로 꼭 되돌려 놓음
  const L = SIM.aimAmmo(SIM.create(build, build, 1, { aim: true, ult: false, aimKit: kit }), 'A').filter(a => kit.includes(a.k)); C.arena = ar; C.depth = dp;
  d.innerHTML = `<span>${L.map(a => `<em style="font-style:normal;color:${AMMO_INFO[a.k].col}">${AMMO_INFO[a.k].name.replace('탄', '')}</em><i>${a.max}</i>`).join(' ')}</span><small>직접 쏠 탄(발)</small>`;
}

/* 쏜 결과의 뜻: 그 탄이 처음 통하거나 튕겼을 때 한 번씩만, 전투는 멈추지 않음. 누르는 법·새 탄·부위 파괴는 coach.js가 맡음 */
const told = {}; let S0 = null, ev = 0, now = null;   // now = [열쇠, 끝나는 시각]
function tipTick() {
  const b = window.RA && RA.B3, S = b && b.S, el = document.getElementById('aimTip');
  if (!S || !S.aim || S.over) { if (el) el.remove(); return; }
  const say = (k, ms) => { if (told[k] || !TXT.tip[k]) return; told[k] = 1; now = [k, performance.now() + ms]; };
  if (S !== S0) { S0 = S; ev = 0; now = null; }
  if (b.cine) return;
  if (window.COACH3 && !COACH3.on) { if (el) el.remove(); ev = S.events.length; now = null; return; }
  for (; ev < S.events.length; ev++) { const e = S.events[ev]; if (e.type === 'ammoFx' && e.who === 'B') { if (e.fx === 'bounce') say('bounce', 2600); else if (e.ammo !== 'he' || brokeBy(S.events, e)) say(e.ammo, 2600); } }
  if (now && performance.now() > now[1]) now = null;
  if (!now) { if (el) el.remove(); return; }
  if (el && el.dataset.k === now[0]) return;
  const d = el || Object.assign(document.createElement('div'), { id: 'aimTip' }); d.dataset.k = now[0]; d.innerHTML = TXT.tip[now[0]]; if (!el) document.getElementById('b3stage').appendChild(d);
}
if (AIM) {
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: AIM_CSS }));
  setInterval(tipTick, 120);
  // V = ×1/×2. Space도 같지만 직접 조종(수동) 중에는 점프·하체 특기라 비켜 줌(pilot.js). 슬로우 중에는 2팀 파일이 취소로 씀. 연출 중에는 원래대로 건너뛰기
  addEventListener('keydown', e => { const b = window.RA && RA.B3; if (!(e.code === 'KeyV' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '') || e.code === 'Space' && !document.querySelector('#pilot.man')) || e.repeat || !b || b.cine || b.pit || b.result || document.getElementById('b3quit') || (window.AIM3 && AIM3.slow)) return;
    e.preventDefault(); const on = document.querySelector('[data-s3].on'); document.querySelector(`[data-s3="${on && on.dataset.s3 === '2' ? 1 : 2}"]`).click(); });
}
