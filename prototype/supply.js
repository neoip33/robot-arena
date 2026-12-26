/* 보급 화면(3탄, 2026-12-25): 스테이지를 되찾고 받은 회수 상자를 열어 부품을 얻음. 결제·광고 없음.
   계산과 저장 gacha.js, 공장 연출 supply-factory.js, 왼쪽 메뉴 hud-menu.js. 게임 안에서는 flow.js가 액자로 띄우고(로비 메뉴 '보급', 승리 화면 단추), 혼자 열면 주소로 이동
   확률 보기의 숫자는 전부 GACHA3.table()에서 옴: 여기에 숫자를 적지 말 것
   주소 값(혼자 열 때만): &box=3 상자 셋(스테이지마다 하나씩), &chip=5 초기화 칩 다섯을 더 받고 시작(시험용), &lite=1 가벼운 그림 */
import * as T from 'three';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import { makeFactory } from './supply-factory.js';
import { hudMenu } from './hud-menu.js';
import { inFlow, flowOpt } from './flow.js';
import { storeOn, saved, usedBy } from './part-store.js';
import { BUSAN, BOX_NAME } from './busan-trial.js';

const Q = new URLSearchParams(location.search), $ = (s, r = document) => r.querySelector(s), G = window.GACHA3, FLOW = inFlow(), OVER = !!flowOpt().over;   // OVER = 승리 화면 위에 뜬 것: 돌아가면 그 화면 그대로
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, lite = Q.has('lite') || matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 520;
const QC = ['#9fb6c8', '#5fe0d0', '#6fb8ff', '#ffc44d'], fmt = p => +p.toFixed(2) + '%';
const HI = 2, MANY = 20;   // HI = 이 품질부터는 여러 개 열 때도 줄이지 않고 보여 줌, MANY = 한 번에 이어 여는 최대 수
const PLACE = { 판1: '잿빛 골목', 판2: '끊어진 다리', 판3: '어둑시니의 밤', ...BOX_NAME };   // 부산은 등급표가 같은 스테이지끼리 한 종류(busan-trial.js boxOf)

// ── 소리 ── 로비의 소리 끄기를 같이 씀. 자주 겹치므로 미리 풀어 둔 소리로 냄
const SFX = ['asm_factory_loop', 'asm_power', 'asm_arm', 'asm_drop_heavy', 'asm_hiss', 'servo_2', 'asm_weld', 'asm_buzzer', 'hydraulic_1', 'ult_impact_1', 'jingle_gacha_low', 'jingle_gacha_mid', 'jingle_gacha_high', 'gacha_reveal', 'gacha_rare', 'supply_latch', 'asm_bolt', 'ult_ready', 'ult_charge', 'ult_impact_3', 'ult_shockwave', 'explosion_small_1', 'explosion_large_1', 'part_break', 'land', 'track_start', 'ai_core_heartbeat', 'asm_crane', 'asm_clamp', 'asm_lock_two', 'debris_2', 'rot_fire_loop', 'ai_power_down', 'ai_power_up', 'base_klaxon', 'ult_impact_2', 'ult_riser', 'ult_braam', 'gacha_legend', 'ui_click', 'ui_confirm', 'ui_error'];
const MECH = /[?&]sfx=old/.test(location.search) ? {} : { gacha_reveal: 'box_reveal', gacha_rare: 'box_reveal', ult_ready: 'ult_locked', ui_confirm: 'ui_lock', ui_click: 'ui_tap' };   // 2026-12-25 윤호: 동전 소리 같은 맑은 신호음 대신 낮은 기계음. &sfx=old면 예전 소리(혼자 열 때)
let ctx = null, sndOn = true; const buf = {}, live = new Set(); try { sndOn = localStorage.getItem('robotArena.lobbySound') !== '0'; } catch (e) {}
function wake() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } for (const n of SFX) fetch(`../assets/sounds/sfx/mp3/${MECH[n] || n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { buf[n] = b; }).catch(() => {}); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); }
addEventListener('pointerdown', wake, true); addEventListener('click', wake, true); addEventListener('keydown', wake, true);
function sound(n, { vol = 1, rate = 1, loop = false } = {}) { if (!sndOn || !ctx || !buf[n] || document.hidden) return () => {}; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; s.loop = loop; g.gain.value = vol * .8; s.connect(g).connect(ctx.destination); s.start(); let done = false;
  const stop = () => { if (done) return; done = true; live.delete(stop); g.gain.setTargetAtTime(0, ctx.currentTime, .08); s.stop(ctx.currentTime + .4); }; live.add(stop); s.onended = () => live.delete(stop); return stop; }

// ── 화면 틀 ──
const ui = $('#ui'), star = s => `${s}성`;
ui.innerHTML = `<header><h1>보급</h1><p>스테이지를 되찾고 받은 회수 상자를 엽니다</p></header>
<div class="tr"><button id="snd"></button>${OVER ? '<button id="back">돌아가기</button>' : ''}</div>
<div id="line" aria-hidden="true"><span></span><i><b></b></i></div>
<aside id="side"><section id="res" aria-live="polite" hidden></section><section id="own"></section></aside>
<div id="pop" aria-hidden="true"></div><ol id="got" hidden></ol>
<div id="stg" role="group" aria-label="열 상자"></div><div id="act"><button id="odds">확률 보기</button><button id="go" class="bigGo" disabled><b>상자 열기</b><small></small></button><button id="all" hidden>모두 열기</button><button id="skip" hidden>건너뛰기</button><button id="end" hidden>모두 건너뛰기</button></div><p id="msg" role="status"></p>
<div id="tab" role="dialog" aria-modal="true" aria-label="확률표" hidden></div><div id="chip" role="dialog" aria-modal="true" aria-label="초기화 칩" hidden></div>`;
let msgT = 0; const say = t => { const m = $('#msg'); m.textContent = t; m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), 2600); };
const leave = to => { if (F) F.stop(true); for (const s of [...live]) s(); if (FLOW) return FLOW(to); location.href = (to === 'map' ? 'world-map.html' : to === 'store' ? 'storage.html' : 'lobby.html') + '?slice=3'; };
if (!OVER) hudMenu({ el: ui, active: 'supply', locked: ['versus'], onPick(id) { if (id === 'supply') return; if (id === 'versus') return say('대전은 정식판에서 열립니다'); sound('ui_confirm', { vol: .5 }); leave(id === 'map' || id === 'store' ? id : 'lobby'); } });
else { document.body.classList.add('over'); $('#back').onclick = () => { sound('ui_confirm', { vol: .5 }); leave('back'); }; }
const spk = () => { const b = $('#snd'); b.textContent = sndOn ? '소리 켜짐' : '소리 꺼짐'; b.setAttribute('aria-pressed', sndOn); }; spk(); $('#snd').onclick = () => { sndOn = !sndOn; try { localStorage.setItem('robotArena.lobbySound', sndOn ? '1' : '0'); } catch (e) {} if (!sndOn) for (const s of [...live]) s(); spk(); };

let RP = null, STD = null, ST = '판1', D = null, V = null, F = null, busy = false; const qi = n => D.quality.findIndex(q => q.name === n), upTxt = o => `${D.stat[o.part]} +${o.up}%`, partOf = {};
const STAGES = Object.keys(PLACE), OPEN = STAGES.filter(k => BUSAN || !BOX_NAME[k]), use = k => { ST = k; D = G.build(RP, STD, k); V = G.table(D); }, hi = o => o.kind === 'chip' ? 2 : o.kind === 'part' ? qi(o.q) : 0;
/** 여는 상자의 스테이지 고르기. 가진 상자가 있는 곳만 누를 수 있음 */
function pickStage() { const B = G.box(), n = k => B.stages.filter(x => x === k).length; if (!n(ST)) { const k = [...STAGES].reverse().find(n); if (k) use(k); }
  $('#stg').innerHTML = STAGES.filter(k => !BOX_NAME[k] || n(k)).map(k => `<button data-k="${k}" aria-pressed="${k === ST}"${n(k) ? '' : ' disabled'}>${PLACE[k]} <b>${n(k)}</b></button>`).join(''); for (const b of $('#stg').children) b.onclick = () => { use(b.dataset.k); sound('ui_click', { vol: .4 }); own(); }; $('#stg').hidden = busy || !B.tickets; }
/** 뽑은 부품 묶음 [{ id, name, q, up, n: 개수, by: 달고 있는 기체 }]. 이름·품질·달린 기체가 같은 것끼리 */
function groups(B) { const by = storeOn() ? usedBy(saved()) : new Map(), M = new Map(); for (const u of B.units) { if (!u.q || !partOf[u.name]) continue; const k = [u.name, u.q, by.get(u.id)].join(), g = M.get(k); if (g) g.n++; else M.set(k, { ...u, n: 1, by: by.get(u.id) }); } return [...M.values()].sort((a, b) => b.up - a.up || (a.by || 9) - (b.by || 9)); }
/** 오른쪽 목록: 뽑은 부품. 누르면 그 한 개에 칩을 넣음 */
function own() {
  pickStage(); const B = G.box(), have = groups(B), n = B.tickets, top = D.quality.at(-1).name;
  $('#go small').textContent = n ? `${PLACE[ST]} 상자` : '회수 상자가 없습니다'; $('#go').disabled = busy || !n; $('#all').hidden = busy || n < 2; $('#all').textContent = `모두 열기 (${Math.min(n, MANY)})`;
  $('#own').innerHTML = `<h2>${D.chipName} <em>${B.chips}개</em></h2><p>${B.chips ? '아래에서 부품을 고르면 칩을 넣어 품질을 다시 정합니다.' : '부품의 능력치를 다시 뽑는 칩입니다. 상자에서 나옵니다.'}</p><h2>뽑은 부품 <em>${have.reduce((s, g) => s + g.n, 0)}개</em></h2>${have.length ? `<ul>${have.map(i => { const p = partOf[i.name], can = B.chips && i.q !== top; return `<li class="q${qi(i.q)}"><button data-n="${i.id}"${can ? '' : ' disabled'}><b>${PARTN.full(p.name)}${i.n > 1 ? ` ×${i.n}` : ''}</b><span>${star(p.star)} ${i.q}</span><small>${upTxt({ part: p.part, up: i.up })}${i.by ? ` · ${i.by}호 장착 중` : ''}</small>${can ? '<u>품질 다시 정하기</u>' : ''}</button></li>`; }).join('')}</ul><p>뽑은 부품은 보관함에 한 개씩 쌓입니다. 격납고로 옮겨 기체에 장착하면 품질이 적용됩니다.</p>` : '<p>아직 얻은 부품이 없습니다. 상자를 열면 나온 부품이 보관함에 쌓입니다.</p>'}
<h2>상자 얻는 곳</h2><dl>${Object.entries(D.boxes).filter(([k]) => OPEN.includes(k)).map(([k, b]) => `<dt>${PLACE[k]}</dt><dd>${b.again ? `${b.first > b.again && !B.first[k] ? `첫 승리에 ${b.first}개, 다음부터 ` : '승리할 때마다 '}${b.again}개` : B.first[k] ? '받았습니다' : `첫 승리에 ${b.first}개`}</dd>`).join('')}</dl><p>어려운 스테이지의 상자일수록 높은 등급이 잘 나옵니다. 결제와 광고는 없습니다.</p>`;
  for (const b of $('#own').querySelectorAll('li button')) b.onclick = () => chipPanel(+b.dataset.n);
}
function result(o) {
  const r = $('#res'), part = o.kind === 'part', i = hi(o); r.className = 'q' + i;
  const note = o.chip ? (o.best ? `${o.old.q}에서 올랐습니다` : `${o.q} 품질이 나와 지금 품질(${o.old.q})을 지켰습니다`) : o.count > 1 ? `보관함에 넣었습니다. 이제 ${o.count}개 있습니다` : '새로 얻은 부품입니다. 보관함에 넣었습니다', sh = o.chip && !o.best ? { ...o, ...o.old } : o;
  r.innerHTML = part ? `<div class="k">${G.PART_KO[o.part]} · ${star(o.star)}</div><h3>${PARTN.full(o.name)}</h3><div class="ql">${sh.q}</div><p>${upTxt(sh)}</p><small>${note}</small>`
    : o.kind === 'chip' ? `<div class="k">재료</div><h3>${o.name}</h3><p>부품의 능력치를 다시 뽑습니다</p><small>여러 개를 한 번에 넣을수록 ${D.quality.at(-1).name} 확률이 오릅니다</small>` : `<div class="k">회수 상자</div><h3>${G.AGAIN}</h3><p>상자를 하나 돌려받았습니다</p>`;
  r.hidden = false; $('#side').scrollTop = 0;
}
/** 부품이 터져 나오는 순간의 큰 글자 */
function pop(o) { const p = $('#pop'), i = hi(o); p.className = 'q' + i; p.innerHTML = o.kind === 'part' ? `<b>${o.q}</b><span>${star(o.star)} ${PARTN.full(o.name)}</span>` : `<b>${o.name}</b>`; p.getAnimations().forEach(a => a.cancel()); p.animate(calm ? [{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [{ opacity: 0, transform: `translateX(-50%) scale(${1.6 + i * .5})` }, { opacity: 1, transform: 'translateX(-50%) scale(1)', offset: .1 }, { opacity: 1, transform: 'translateX(-50%) scale(1.03)', offset: .82 }, { opacity: 0, transform: 'translateX(-50%) scale(1.05)' }], { duration: [1100, 1300, 1900, 3200][i], easing: 'cubic-bezier(.2,.9,.3,1)' }); }

// ── 초기화 칩 ── 넣을 개수를 고르면 그 개수의 품질 확률을 쓰기 전에 보여 줌
function chipPanel(id, n = 1) {
  const c = $('#chip'), B = G.box(), it = B.units.find(u => u.id === id), name = it.name, max = Math.min(B.chips, Math.max(...Object.keys(D.chip))); n = Math.max(1, Math.min(max, n));
  c.innerHTML = `<div class="bx"><h2>${PARTN.full(name)}</h2><p>지금 품질 <b class="q${qi(it.q)}">${it.q}</b> · ${upTxt({ part: partOf[name].part, up: it.up })}</p>
<div class="n"><button data-d="-1" aria-label="하나 빼기"${n > 1 ? '' : ' disabled'}>−</button><output>${n}개</output><button data-d="1" aria-label="하나 더 넣기"${n < max ? '' : ' disabled'}>+</button></div><p>가진 ${D.chipName} ${B.chips}개 · 한 번에 최대 ${Math.max(...Object.keys(D.chip))}개</p>
<table>${D.quality.map((q, i) => `<tr class="q${i}"><th>${q.name}</th><td class="bar"><i style="width:${D.chip[n][i]}%"></i></td><td>${fmt(D.chip[n][i])}</td></tr>`).join('')}</table><p>부품의 능력치를 다시 뽑습니다. 지금보다 낮은 품질이 나오면 지금 품질을 지킵니다. 넣은 칩은 사라집니다.</p>
<div class="b"><button data-x>취소</button><button data-ok class="bigGo">${n}개 넣기</button></div></div>`;
  c.hidden = false; for (const b of c.querySelectorAll('[data-d]')) b.onclick = () => { sound('ui_click', { vol: .5, rate: 1 + n * .08 }); chipPanel(id, n + +b.dataset.d); };
  $('[data-x]', c).onclick = chipShut; $('[data-ok]', c).onclick = () => { chipShut(); useChip(id, n); }; $('[data-ok]', c).focus({ preventScroll: true });
}
const chipShut = () => { $('#chip').hidden = true; }; $('#chip').onclick = e => { if (e.target.id === 'chip') chipShut(); };
async function useChip(id, n) { if (busy) return; const u = G.box().units.find(u => u.id === id), name = u && u.name, o = u && G.chip(D, name, n, G.rnd(), id); if (!o) return say('칩을 넣지 못했습니다. 브라우저의 저장 공간을 확인해 주세요'); Object.assign(o, { part: partOf[name].part, star: partOf[name].star }); await run(() => show(o, i => F.tune(model(name), i, QC[i], n))); result(o); }

// ── 확률 보기 ──
function odds() {
  const basic = s => s === .5 ? ' <small>기본 제공</small>' : '', t = $('#tab'), row = (a, p, c = '', d = 2) => `<tr class="${p ? '' : 'z'}"><th>${a}</th>${c}<td>${+p.toFixed(d)}%</td></tr>`, SR = [...new Set(V.parts.filter(p => p.p > 0).map(p => p.star))].sort((a, b) => a - b), hiG = V.grades.filter(g => g.full && g.to < g.star), loG = V.grades.filter(g => g.full && g.to > g.star);
  const groups = [...new Set(V.parts.map(p => p.part))].map(k => [k, V.parts.filter(p => p.part === k && p.p > 0)]), again = Object.entries(D.etc);
  const GS = RP.gachaStages, tiers = Object.keys(GS.단계), grade = (k, st) => Object.entries(GS.단계[k]).find(([a]) => +a === st)[1], TI = tiers.map(k => Object.entries(GS.정식판).filter(([c]) => c !== '오프닝').flatMap(([c, L]) => { const w = ['1~5', '6~9', '보스'].filter((_, i) => L[i] === +k); return w.length ? [w.length === 3 ? c : `${c} ${w.join('·')}`] : []; }));
  t.innerHTML = `<div class="bx"><div class="hd"><h2>확률표</h2><div class="st" role="group" aria-label="스테이지">${OPEN.map(k => `<button data-k="${k}" aria-pressed="${k === ST}">${PLACE[k]}</button>`).join('')}</div><button id="tx">닫기</button></div><div class="sc">
<section><h3>등급별 <em>합계 ${fmt(V.total)}</em></h3><table><tr><td></td><td>정식판</td><td>체험판</td></tr>${V.grades.map(g => row(star(g.star) + basic(g.star), g.now, `<td class="f">${fmt(g.full)}</td>`)).join('')}${again.map(([n, p]) => row(n, n === G.AGAIN ? V.again : V.chip, `<td class="f">${fmt(p)}</td>`)).join('')}</table>
<p>등급을 먼저 정하고, 그 등급에 부품이 있는 부위끼리 똑같이, 그 부위의 부품끼리 똑같이 나눕니다. 이 상자에서는 ${star(SR[0])}부터 ${star(SR.at(-1))}까지 나옵니다. 0.5성 부품은 종류마다 처음부터 가지고 있어 상자에서 나오지 않습니다. ${hiG.length ? `${star(hiG[0].star)} 이상은 ${star(SR.at(-1))}으로 바뀌어 나옵니다. ` : ''}${loG.length ? `${star(SR[0])}보다 낮은 등급은 ${star(SR[0])}으로 바뀌어 나옵니다.` : ''}</p></section>
<section><h3>부위별 <em>합계 ${fmt(V.total)}</em></h3><table>${V.kinds.map(k => row(k.name, k.p)).join('')}${row(G.AGAIN, V.again)}${row(D.chipName, V.chip)}</table>
<h3>품질별 <em>합계 ${fmt(V.qTotal)}</em></h3><table>${V.quality.map(q => row(q.name, q.pct, `<td class="f">+${q.up}%</td>`)).join('')}</table><p>부품이 나오면 품질을 한 번 더 정합니다. 품질은 ${Object.values(D.stat).join(', ')}를 올립니다.</p></section>
<section class="w"><h3>부품별</h3>${groups.map(([k, L]) => `<h4>${G.PART_KO[k]}</h4><table>${[...L].sort((a, b) => a.star - b.star).map(p => row(`${PARTN.full(p.name)} <i>${star(p.star)}</i>`, p.p, '', 3)).join('')}</table>`).join('')}<p>소수 넷째 자리에서 반올림한 값입니다.</p></section>
<section class="all"><h3>정식판 스테이지별 등급 확률</h3><table class="x"><tr><td></td>${TI.map(t => `<td>${t.map(x => `<span>${x}</span>`).join('')}</td>`).join('')}</tr>${V.grades.map(g => `<tr><th>${star(g.star)}${basic(g.star)}</th>${tiers.map(k => { const p = grade(k, g.star); return `<td class="${p ? g.star >= 4 ? 'hi' : '' : 'z'}">${p ? fmt(p) : '-'}</td>`; }).join('')}</tr>`).join('')}</table><p>어려운 스테이지일수록 4성과 5성이 잘 나옵니다. 나머지는 모든 스테이지가 같습니다: ${again.map(([n, p]) => `${n} ${fmt(p)}`).join(', ')}.</p></section>
<section class="all"><h3>${D.chipName} 품질 확률</h3><table class="x"><tr><td></td>${Object.keys(D.chip).map(n => `<td>${n}개</td>`).join('')}</tr>${D.quality.map((q, i) => `<tr><th>${q.name}</th>${Object.values(D.chip).map(p => `<td class="${p[i] ? '' : 'z'}">${fmt(p[i])}</td>`).join('')}</tr>`).join('')}</table><p>한 번에 넣은 개수로 정해집니다. 지금보다 낮은 품질이 나오면 지금 품질을 지킵니다.</p></section></div></div>`;
  t.hidden = false; $('#tx').onclick = shut; $('#tx').focus(); for (const b of t.querySelectorAll('.st button')) b.onclick = () => { use(b.dataset.k); odds(); };
  sound('ui_click', { vol: .4 });
}
const shut = () => { $('#tab').hidden = true; own(); $('#odds').focus(); };
$('#odds').onclick = odds; $('#tab').onclick = e => { if (e.target.id === 'tab') shut(); };

// ── 부품 모델 ──
const loader = IOS3.slim(new GLTFLoader()); loader.setMeshoptDecoder(MeshoptDecoder);
const model = (n, small) => { const p = partOf[n], f = p && (small ? p.toon || p.file : p.file || p.toon); if (!f) return Promise.resolve(null); return loader.loadAsync('models/std/' + f).then(g => { const w = new T.Group(); g.scene.rotation.y = p.fwd === 'x' ? -Math.PI / 2 : 0; w.add(g.scene); return w; }); };

/** 연출이 도는 동안의 화면: 단추를 건너뛰기로 바꾸고 끝나면 되돌림 */
async function run(f, many) { $('.cNote')?.remove(); busy = true; document.body.classList.add('run'); $('#res').hidden = $('#got').hidden = true; for (const k of ['#go', '#odds', '#all', '#stg']) $(k).hidden = true; $('#skip').hidden = false; $('#end').hidden = !many; $('#skip').focus({ preventScroll: true });
  try { return await f(); } finally { busy = false; document.body.classList.remove('run'); $('#skip').hidden = $('#end').hidden = true; $('#go').hidden = $('#odds').hidden = false; own(); if (!$('#go').disabled) $('#go').focus({ preventScroll: true }); } }
/** 결과 하나를 보여 줌. play(세기) = 공장 연출 */
let onPop = null; async function show(o, play) { onPop = () => { pop(o); onPop = null; }; try { if (F) await play(hi(o)); } catch (e) { console.warn('공장 연출을 보여 주지 못함', e); } if (onPop) onPop(); sound('gacha_reveal', { vol: .5 }); }
/** 저장까지 끝난 결과를 돌려줌: 연출 도중에 꺼도 잃지 않음 */
const draw = () => { const o = G.open(D, G.rnd(), G.rnd()); if (!o) say('상자를 열지 못했습니다. 브라우저의 저장 공간을 확인해 주세요'); return o; };
const factory = (o, fast) => i => F.make(o.kind === 'part' ? model(o.name) : o.kind === 'chip' ? F.chip() : null, i, QC[i], { fast, n: G.box().tickets, cut: o.kind !== 'chip' });
async function openBox() { if (busy || !G.box().tickets) return; const o = draw(); if (!o) return; await run(() => show(o, factory(o, false))); result(o); }
/** 쉬운 스테이지 상자부터 하나씩 이어 열기. 좋은 품질은 줄이지 않고 보여 주고, 끝나면 모아서 보여 줌 */
let quit = false; async function openAll() {
  if (busy) return; const L = [], max = Math.min(MANY, G.box().tickets); quit = false; await run(async () => { for (let k = 0; k < max; k++) { const B = G.box(), st = STAGES.find(s => B.stages.includes(s)); if (!st) break; use(st); const o = draw(); if (!o) break; L.push(o); if (!quit) { await show(o, factory(o, k > 0 && hi(o) < HI)); if (!quit) await new Promise(r => setTimeout(r, 250 + hi(o) * 300)); } } }, true);
  if (!L.length) return; if (quit && F) F.idle(G.box().tickets); const g = $('#got'), best = L.reduce((a, o) => hi(o) > hi(a) ? o : a); g.innerHTML = L.map((o, i) => `<li class="q${hi(o)}" style="--i:${i}"><b>${o.kind === 'part' ? PARTN.full(o.name) : o.name}</b><span>${o.kind === 'part' ? `${star(o.star)} ${o.q}` : ''}</span></li>`).join(''); g.hidden = false; result(best); }
$('#go').onclick = openBox; $('#all').onclick = openAll; const skip = () => { if (busy && F) F.skip(); }; $('#skip').onclick = skip; $('#cv').onclick = skip; $('#end').onclick = () => { quit = true; skip(); };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#chip').hidden) chipShut(); else if (!$('#tab').hidden) shut(); else if (busy) skip(); else if (OVER) leave('back'); } else if (busy && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) skip(); } });

/** 뒤쪽 컨베이어와 선반에 실제 부품을 하나씩 채움(화면이 뜬 뒤) */
async function stock() { for (const n of ['컬버린 대구경 포', '중장갑 헤드', '다총열 기관포', '공성 철퇴', '4연장 미사일', '정찰 헤드'].slice(0, lite ? 3 : 6)) { const m = await model(n, true).catch(() => null); if (m && F) F.stock(m); await new Promise(r => setTimeout(r, 120)); } }

async function main() {
  const [rp, std] = await Promise.all([fetch('../robot-parts.json').then(r => { if (!r.ok) throw new Error('robot-parts.json ' + r.status); return r.json(); }), NEW3.load()]); for (const p of std.parts) partOf[p.name] = p;
  RP = rp; STD = std.parts; use(ST);
  if (!FLOW && (Q.has('box') || Q.has('chip'))) { const b = G.box(), n = k => Math.min(20, Math.max(0, Q.get(k) | 0)); for (let i = 0; i < n('box'); i++) G.give(b, STAGES[i % STAGES.length], 1); b.chips += n('chip'); G.put(b); }
  own(); const line = $('#line'), flashEl = $('#flash');
  try { await document.fonts.load('600 24px "IBM Plex Sans KR"', '회수').catch(() => {});
    F = makeFactory($('#cv'), { lite, calm, sound, pop: () => { if (onPop) onPop(); }, tint: c => ui.style.setProperty('--tc', c), flash: (o, ms) => { if (!calm) flashEl.animate([{ opacity: o * .7 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); }, say: (t, p) => { const s = line.firstChild; if (s.textContent !== t) s.textContent = t; $('b', line).style.width = p * 100 + '%'; } });
    F.idle(G.box().tickets); await F.ready; stock();
  } catch (e) { F = null; console.warn('3D 화면을 열지 못함. 연출 없이 결과만 보여 줌', e); }
  if (window.COACHN) COACHN.once('gacha', ui);   // 처음 한 번 안내(coach-new.js가 있을 때만)
  const pk = +(flowOpt().chip || Q.get('pick')); if (G.box().units.some(u => u.id === pk && u.q) && G.box().chips) chipPanel(pk);   // 보관함에서 '초기화 칩 넣기'를 누르고 온 것
  document.body.classList.add('ok');
}
window.__supply = { ready: false, get busy() { return busy; }, get F() { return F; }, get V() { return V; }, open: openBox, openAll, chip: useChip, get D() { return D; }, skip };
main().then(() => { __supply.ready = true; }).catch(e => { console.error(e); $('#own').innerHTML = '<p>보급 화면을 열지 못했습니다. 새로 고침해 주세요</p>'; });
