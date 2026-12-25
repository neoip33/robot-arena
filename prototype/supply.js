/* 보급 화면(3탄, 2026-12-25): 스테이지를 되찾고 받은 회수 상자를 열어 부품을 얻음. 결제·광고 없음.
   계산과 저장 gacha.js, 공장 연출 supply-factory.js, 왼쪽 메뉴 hud-menu.js. 게임 안에서는 flow.js가 액자로 띄우고(로비 메뉴 '보급', 승리 화면 단추), 혼자 열면 주소로 이동
   확률 보기의 숫자는 전부 GACHA3.table()에서 옴: 여기에 숫자를 적지 말 것
   주소 값(혼자 열 때만): &box=3 상자 셋을 더 받고 시작(시험용), &lite=1 가벼운 그림 */
import * as T from 'three';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import { makeFactory } from './supply-factory.js';
import { hudMenu } from './hud-menu.js';
import { inFlow, flowOpt } from './flow.js';

const Q = new URLSearchParams(location.search), $ = (s, r = document) => r.querySelector(s), G = window.GACHA3, FLOW = inFlow(), OVER = !!flowOpt().over;   // OVER = 승리 화면 위에 뜬 것: 돌아가면 그 화면 그대로
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, lite = Q.has('lite') || matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 520;
const QC = ['#9fb6c8', '#5fe0d0', '#6fb8ff', '#ffc44d'], fmt = p => +p.toFixed(2) + '%', RECOVER = '팔 방패';
const PLACE = { 판1: '잿빛 골목', 판2: '끊어진 다리', 판3: '어둑시니의 밤' };

// ── 소리 ── 로비의 소리 끄기를 같이 씀. 자주 겹치므로 미리 풀어 둔 소리로 냄
const SFX = ['asm_factory_loop', 'asm_power', 'asm_arm', 'asm_drop_heavy', 'asm_hiss', 'servo_2', 'asm_weld', 'asm_buzzer', 'hydraulic_1', 'ult_impact_1', 'jingle_gacha_low', 'jingle_gacha_mid', 'jingle_gacha_high', 'gacha_reveal', 'asm_crane', 'asm_clamp', 'asm_lock_two', 'debris_2', 'rot_fire_loop', 'ai_power_down', 'ai_power_up', 'base_klaxon', 'ult_impact_2', 'ult_riser', 'ult_braam', 'gacha_legend', 'ui_click', 'ui_confirm', 'ui_error'];
let ctx = null, sndOn = true; const buf = {}, live = new Set(); try { sndOn = localStorage.getItem('robotArena.lobbySound') !== '0'; } catch (e) {}
function wake() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; } for (const n of SFX) fetch(`../assets/sounds/sfx/mp3/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { buf[n] = b; }).catch(() => {}); } if (ctx.state === 'suspended') ctx.resume().catch(() => {}); }
addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
function sound(n, { vol = 1, rate = 1, loop = false } = {}) { if (!sndOn || !ctx || !buf[n] || document.hidden) return () => {}; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; s.loop = loop; g.gain.value = vol * .8; s.connect(g).connect(ctx.destination); s.start(); let done = false;
  const stop = () => { if (done) return; done = true; live.delete(stop); g.gain.setTargetAtTime(0, ctx.currentTime, .08); s.stop(ctx.currentTime + .4); }; live.add(stop); s.onended = () => live.delete(stop); return stop; }

// ── 화면 틀 ──
const ui = $('#ui'), star = s => `${s}성`;
ui.innerHTML = `<header><h1>보급</h1><p>스테이지를 되찾고 받은 회수 상자를 엽니다</p></header>
<div class="tr"><button id="snd"></button>${OVER ? '<button id="back">돌아가기</button>' : ''}</div>
<div id="line" aria-hidden="true"><span></span><i><b></b></i></div>
<aside id="side"><section id="res" aria-live="polite" hidden></section><section id="own"></section></aside>
<div id="act"><button id="odds">확률 보기</button><button id="go" disabled><b>상자 열기</b><small></small></button><button id="skip" hidden>건너뛰기</button></div><p id="msg" role="status"></p>
<div id="tab" role="dialog" aria-modal="true" aria-label="확률표" hidden></div>`;
let msgT = 0; const say = t => { const m = $('#msg'); m.textContent = t; m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), 2600); };
const leave = to => { if (F) F.stop(true); for (const s of [...live]) s(); if (FLOW) return FLOW(to); location.href = (to === 'map' ? 'world-map.html' : 'lobby.html') + '?slice=3'; };
if (!OVER) hudMenu({ el: ui, active: 'supply', locked: ['versus'], onPick(id) { if (id === 'supply') return; if (id === 'versus') return say('대전은 정식판에서 열립니다'); sound('ui_confirm', { vol: .5 }); leave(id === 'map' ? 'map' : 'lobby'); } });
else { document.body.classList.add('over'); $('#back').onclick = () => { sound('ui_confirm', { vol: .5 }); leave('back'); }; }
const spk = () => { const b = $('#snd'); b.textContent = sndOn ? '소리 켜짐' : '소리 꺼짐'; b.setAttribute('aria-pressed', sndOn); }; spk(); $('#snd').onclick = () => { sndOn = !sndOn; try { localStorage.setItem('robotArena.lobbySound', sndOn ? '1' : '0'); } catch (e) {} if (!sndOn) for (const s of [...live]) s(); spk(); };

let D = null, V = null, F = null, busy = false; const qi = n => D.quality.findIndex(q => q.name === n), upTxt = o => `${D.stat[o.part]} +${o.up}%`, partOf = {};
/** 오른쪽 목록: 부품마다 가장 좋은 품질 하나 */
function own() {
  const B = G.box(), have = V.parts.filter(p => B.items[p.name]).sort((a, b) => B.items[b.name].up - B.items[a.name].up), n = B.tickets;
  $('#go small').textContent = n ? `회수 상자 ${n}개` : '회수 상자가 없습니다'; $('#go').disabled = busy || !n;
  $('#own').innerHTML = `<h2>보유 부품 <em>${have.length}/${V.parts.length}</em></h2>${have.length ? `<ul>${have.map(p => { const i = B.items[p.name]; return `<li class="q${qi(i.q)}"><b>${p.name}</b><span>${star(p.star)} ${i.q}</span><small>${upTxt({ part: p.part, up: i.up })}</small></li>`; }).join('')}</ul><p>같은 부품은 가장 좋은 품질이 내 기체에 저절로 적용됩니다.</p>` : '<p>아직 얻은 부품이 없습니다. 얻은 부품의 품질은 내 기체에 저절로 적용됩니다.</p>'}
<h2>상자 얻는 곳</h2><dl>${Object.entries(D.boxes).map(([k, b]) => `<dt>${PLACE[k]}</dt><dd>${b.again ? `승리할 때마다 ${b.again}개` : B.first[k] ? '받았습니다' : `첫 승리에 ${b.first}개`}</dd>`).join('')}</dl><p>결제와 광고는 없습니다.</p>`;
}
function result(o) {
  const r = $('#res'), part = o.kind === 'part', i = part ? qi(o.q) : 0; r.className = 'q' + i;
  r.innerHTML = part ? `<div class="k">${G.PART_KO[o.part]} · ${star(o.star)}</div><h3>${o.name}</h3><div class="ql">${o.q}</div><p>${upTxt(o)}</p><small>${!o.old ? '새로 얻은 부품입니다' : o.best ? `${o.old.q}보다 좋아 바꿨습니다` : `가진 부품(${o.old.q})이 같거나 더 좋아 그대로 둡니다`}</small>`
    : `<div class="k">회수 상자</div><h3>${G.AGAIN}</h3><p>상자를 하나 돌려받았습니다</p>`;
  r.hidden = false; $('#side').scrollTop = 0;
}

// ── 확률 보기 ──
function odds() {
  const t = $('#tab'), row = (a, p, c = '') => `<tr class="${p ? '' : 'z'}"><th>${a}</th>${c}<td>${fmt(p)}</td></tr>`, moved = V.grades.filter(g => g.to !== g.star);
  const groups = [...new Set(V.parts.map(p => p.part))].map(k => [k, V.parts.filter(p => p.part === k)]), again = Object.entries(D.etc);
  t.innerHTML = `<div class="bx"><div class="hd"><h2>확률표</h2><p>실제로 뽑을 때 쓰는 값입니다. 결제 없이 플레이로만 엽니다.</p><button id="tx">닫기</button></div><div class="sc">
<section><h3>등급별 <em>합계 ${fmt(V.total)}</em></h3><table><tr><td></td><td>정식판</td><td>체험판</td></tr>${V.grades.map(g => row(star(g.star), g.now, `<td class="f">${fmt(g.full)}</td>`)).join('')}${again.map(([n, p]) => row(n, n === G.AGAIN ? V.again : 0, `<td class="f">${fmt(p)}</td>`)).join('')}</table>
<p>체험판에는 2성과 2.5성 부품만 있습니다. ${moved.filter(g => g.to < g.star).length ? `${star(Math.min(...moved.filter(g => g.to < g.star).map(g => g.star)))} 이상은 2.5성으로, ` : ''}2성보다 낮은 등급은 2성으로 바뀌어 나옵니다. 능력치 재추첨권은 정식판에서만 나오며, 그 확률은 ${G.AGAIN}에 더했습니다.</p></section>
<section><h3>부위별 <em>합계 ${fmt(V.total)}</em></h3><table>${V.kinds.map(k => row(k.name, k.p)).join('')}${row(G.AGAIN, V.again)}</table>
<h3>품질별 <em>합계 ${fmt(V.qTotal)}</em></h3><table>${V.quality.map(q => row(q.name, q.pct, `<td class="f">+${q.up}%</td>`)).join('')}</table><p>부품이 나오면 품질을 한 번 더 정합니다. 품질은 ${Object.values(D.stat).join(', ')}를 올립니다.</p></section>
<section class="w"><h3>부품별</h3>${groups.map(([k, L]) => `<h4>${G.PART_KO[k]}</h4><table>${L.map(p => row(`${p.name} <i>${star(p.star)}</i>`, p.p)).join('')}${k === 'weapon' ? row(RECOVER, 0) : ''}</table>`).join('')}<p>소수 셋째 자리에서 반올림한 값입니다.</p></section></div></div>`;
  t.hidden = false; $('#tx').onclick = shut; $('#tx').focus(); sound('ui_click', { vol: .4 });
}
const shut = () => { $('#tab').hidden = true; $('#odds').focus(); };
$('#odds').onclick = odds; $('#tab').onclick = e => { if (e.target.id === 'tab') shut(); };

// ── 부품 모델 ──
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const model = (n, small) => { const p = partOf[n], f = p && (small ? p.toon || p.file : p.file || p.toon); if (!f) return Promise.resolve(null); return loader.loadAsync('models/std/' + f).then(g => { const w = new T.Group(); g.scene.rotation.y = p.fwd === 'x' ? -Math.PI / 2 : 0; w.add(g.scene); return w; }); };

async function openBox() {
  if (busy || !G.box().tickets) return; const o = G.open(D, G.rnd(), G.rnd()); if (!o) return say('상자를 열지 못했습니다. 브라우저의 저장 공간을 확인해 주세요');   // 결과는 여기서 이미 저장됨
  $('.cNote')?.remove(); busy = true; document.body.classList.add('run'); $('#res').hidden = true; $('#go').hidden = $('#odds').hidden = true; $('#skip').hidden = false; $('#skip').focus({ preventScroll: true }); const part = o.kind === 'part', i = part ? qi(o.q) : 0;
  try { if (F) await F.make(part ? model(o.name) : null, i, QC[i]); } catch (e) { console.warn('공장 연출을 보여 주지 못함', e); }
  busy = false; document.body.classList.remove('run'); sound('gacha_reveal', { vol: .5 }); $('#skip').hidden = true; $('#go').hidden = $('#odds').hidden = false; own(); result(o); if (!$('#go').disabled) $('#go').focus({ preventScroll: true });
}
$('#go').onclick = openBox; const skip = () => { if (busy && F) F.skip(); }; $('#skip').onclick = skip; $('#cv').onclick = skip;
addEventListener('keydown', e => { if (e.key === 'Escape') { if (!$('#tab').hidden) shut(); else if (busy) skip(); else if (OVER) leave('back'); } else if (busy && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); if (!e.repeat) skip(); } });

/** 뒤쪽 컨베이어와 선반에 실제 부품을 하나씩 채움(화면이 뜬 뒤) */
async function stock() { for (const n of ['컬버린 대구경 포', '중장갑 헤드', '다총열 기관포', '공성 철퇴', '4연장 미사일', '정찰 헤드'].slice(0, lite ? 3 : 6)) { const m = await model(n, true).catch(() => null); if (m && F) F.stock(m); await new Promise(r => setTimeout(r, 120)); } }

async function main() {
  const [rp, std] = await Promise.all(['../robot-parts.json', 'models/std/std.json'].map(u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }))); NEW3.parts(std); for (const p of std.parts) partOf[p.name] = p;
  D = G.build(rp, std.parts); V = G.table(D); if (!FLOW && Q.has('box')) { const b = G.box(); b.tickets += Math.min(20, Math.max(0, Q.get('box') | 0)); try { localStorage.setItem(G.KEY, JSON.stringify(b)); } catch (e) {} }
  own(); const line = $('#line'), flashEl = $('#flash');
  try { await document.fonts.load('600 24px "IBM Plex Sans KR"', '회수').catch(() => {});
    F = makeFactory($('#cv'), { lite, calm, sound, tint: c => ui.style.setProperty('--tc', c), flash: (o, ms) => { if (!calm) flashEl.animate([{ opacity: o * .7 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); }, say: (t, p) => { const s = line.firstChild; if (s.textContent !== t) s.textContent = t; $('b', line).style.width = p * 100 + '%'; } });
    F.idle(G.box().tickets); await F.ready; stock();
  } catch (e) { F = null; console.warn('3D 화면을 열지 못함. 연출 없이 결과만 보여 줌', e); }
  if (window.COACHN) COACHN.once('gacha', ui);   // 처음 한 번 안내(coach-new.js가 있을 때만)
  document.body.classList.add('ok');
}
window.__supply = { ready: false, get busy() { return busy; }, get F() { return F; }, get V() { return V; }, open: openBox, skip };
main().then(() => { __supply.ready = true; }).catch(e => { console.error(e); $('#own').innerHTML = '<p>보급 화면을 열지 못했습니다. 새로 고침해 주세요</p>'; });
