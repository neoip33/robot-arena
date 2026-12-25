/* 보관함(3탄, 2026-12-25 윤호 "인벤토리가 없네. 아이템 보관장소가"): 가진 부품과 재료를 모아 보고, 조립에 쓸 것만 격납고로 옮김
   부품은 한 개씩 셈: 이름과 품질이 같은 것끼리 한 칸에 모아 ×개수로 보이고, 한 번에 한 개씩 옮김. 기체에 단 것은 여기 안 나옴(조립에서 떼면 격납고에 다시 나옴)
   무엇이 격납고에 있는지는 part-store.js, 품질·칩·상자는 gacha.js(읽기만 함), 이름은 part-name.js. 게임 안에서는 flow.js가 액자로 띄움
   윤호 규칙: 커서를 올리면 능력치, 이름 색 = 품질(걸작은 무지개), 좋은 것이 맨 위 */
import * as T from 'three';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from './vendor/three/examples/jsm/environments/RoomEnvironment.js';
import { hudMenu } from './hud-menu.js';
import { inFlow, flowOpt } from './flow.js';
import { ROOT, ORDER, FAM, HEAD, hangar, move, usedBy, saved } from './part-store.js';

const $ = (s, r = document) => r.querySelector(s), G = window.GACHA3, FLOW = inFlow(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ui = $('#ui');
const leave = (to, a) => { if (FLOW) return FLOW(to, a); location.href = { map: 'world-map.html?slice=3', supply: 'supply.html?slice=3' + (a ? '&pick=' + encodeURIComponent(a) : ''), hangar: 'assembly-3d.html?slice=3' }[to] || 'lobby.html?slice=3'; };
// 소리: 로비의 소리 끄기를 같이 씀. 화면이 바로 바뀌어도 끊기지 않게 게임 쪽에서 냄
const play = (n, v = .5) => { try { if (localStorage.getItem('robotArena.lobbySound') === '0') return; const a = new (FLOW ? parent : window).Audio(`../assets/sounds/sfx/mp3/${n}.mp3`); a.volume = v; a.play().catch(() => {}); } catch (e) {} };
const eul = w => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? '을' : '를');

ui.innerHTML = `<header><h1>보관함</h1><p>조립할 부품을 골라 격납고로 옮기세요</p><select id="fq" aria-label="품질"></select><select id="so" aria-label="정렬"><option value="q">품질 좋은 순</option><option value="s">등급 높은 순</option><option value="k">종류별</option></select></header>
<nav id="tree" class="pn" aria-label="부품 종류"></nav><div id="grid" class="pn"></div><aside id="det" class="pn"></aside>
<div id="shelf" class="pn"><div>격납고<small></small></div><ul></ul><button id="go">기체 조립하기</button></div><p id="msg" role="status"></p>`;
let msgT = 0; const say = t => { const m = $('#msg'); m.textContent = t; m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), 2200); };
const menu = hudMenu({ el: ui, active: 'store', locked: ['versus'], onPick(id) { if (id === 'store') return; if (id === 'versus') { play('ui_error', .35); return say('대전은 정식판에서 열립니다'); } play('ui_tap'); leave(id === 'hangar' ? 'lobby' : id); } }); menu.badge('supply', G.box().tickets);

let P = [], BY = {}, QL = [], STAT = {}, CHIP = '', node = '', sel = '', hov = '', fresh = '', last = ''; const PIC = {};
const two = p => p.stats.손 === '양손', kindOf = p => p.part === 'legs' ? p.type : p.part === 'body' ? PARTN.kind(p.name) || p.type : p.part === 'head' ? HEAD[p.type] || p.type : FAM[p.family] || p.type;
// 칸 하나 = 이름과 품질이 같은 부품 묶음 { k: '이름|품질 번호'(선반은 끝에 @h), p, i: { q, up } 또는 없음, qi, ids }
let KEPT = [], SHELF = [], USED = new Map(), TEAM = null; const cellOf = k => [...KEPT, ...SHELF].find(c => c.k === k), num = L => L.reduce((s, c) => s + c.ids.length, 0);
function count() {
  if (!TEAM) TEAM = saved(); USED = usedBy(TEAM); const H = hangar(), A = new Map(), B = new Map();
  for (const u of G.box().units) { const p = BY[u.name]; if (!p || USED.has(u.id)) continue; const h = H.has(u.id), M = h ? B : A, q = u.q ? QL.indexOf(u.q) : -1, k = `${u.name}|${q}${h ? '@h' : ''}`; if (!M.has(k)) M.set(k, { k, p, i: u.q ? { q: u.q, up: u.up } : null, qi: q, ids: [] }); M.get(k).ids.push(u.id); }
  KEPT = [...A.values()]; SHELF = [...B.values()];
}
const name = n => `<span class="rb">${PARTN.of(n)}</span>`;
/** 능력치 줄. 조립 화면(garage-slice.js ROWS)과 같은 값·같은 이름만 */
const rows = p => { const s = p.stats, w = ['무게', s.무게]; return p.part === 'legs' ? [['속도', s.속도], ['적재', s.적재], ['내구도', s.내구도], ['장갑', s.장갑_mm + 'mm']] : p.part === 'body' ? [['정면 장갑', s.정면_유효_mm + 'mm'], ['내구도', s.내구도], w] : p.part === 'head' ? [['식별 등급', s.식별등급 + '등급'], ['탐지 거리', s.탐지_m + 'm'], ['장갑', s.장갑_mm + 'mm'], ['내구도', s.내구도]]
  : p.family === '방패' ? [['방어율', Math.round(s.막는_비율 * 100) + '%'], ['장갑', s.장갑_mm + 'mm'], ['내구도', s.내구도], w] : [['한 발 피해', s.피해], s.누적 ? ['장갑 약화 최대', Math.round(s.누적 * s.누적최대 * 100) + '%'] : ['관통', s.관통_mm + 'mm'], ['사거리', s.사거리 + 'm'], w]; };

// ── 재료: 초기화 칩과 열지 않은 회수 상자 ──
const MAT = { chip: { get t() { return CHIP; }, n: () => G.box().chips, say: '부품의 품질을 다시 정하는 재료입니다. 한 번에 많이 넣을수록 걸작 확률이 오릅니다. 품질이 있는 부품을 고르면 넣을 수 있습니다.', svg: '<path d="M14 14h36v36H14z" fill="#1d5a5c" stroke="#5fe0d0" stroke-width="2"/><path d="M24 24h16v16H24z" fill="#dffaf5"/><path d="M20 14V7m8 7V7m8 7V7m8 7V7M20 57v-7m8 7v-7m8 7v-7m8 7v-7M14 20H7m7 8H7m7 8H7m7 8H7m50-24h-7m7 8h-7m7 8h-7m7 8h-7" stroke="#f2b134" stroke-width="3"/>' },
  box: { t: '회수 상자', n: () => G.box().tickets, say: '스테이지를 되찾고 받은 상자입니다. 보급에서 열면 부품이나 초기화 칩이 나옵니다.', svg: '<path d="M6 22 32 11l26 11v26L32 58 6 48z" fill="#4c5b45" stroke="#93a987" stroke-width="2"/><path d="M6 22l26 11 26-11M32 33v25" fill="none" stroke="#93a987" stroke-width="2"/><path d="M26 30l12 5v9l-12-5z" fill="#f2b134"/>' } };
const icon = m => `<svg viewBox="0 0 64 64" aria-hidden="true">${m.svg}</svg>`;

function tree() {
  const kept = KEPT, t = $('#tree'), row = (c, k, x, n) => `<button class="${c}${k === node ? ' on' : ''}" data-n="${k}"${k === node ? ' aria-current="true"' : ''}><span>${x}</span><small>${n}</small></button>`, top = t.scrollTop;
  t.innerHTML = row('r', '', '전체', num(kept)) + ROOT.map(([k, x]) => { const L = kept.filter(c => c.p.part === k), open = node.split('/')[0] === k, ks = [...new Set(P.filter(p => p.part === k).sort(byKind).map(kindOf))]; return row('r', k, x, num(L)) + (open ? ks.map(q => row('l1', `${k}/${q}`, q, num(L.filter(c => kindOf(c.p) === q)))).join('') : ''); }).join('') + row('r', 'mat', '재료', MAT.chip.n() + MAT.box.n());
  t.scrollTop = top; for (const b of t.children) b.onclick = () => { node = b.dataset.n; hov = ''; play('ui_tap', .4); draw(); $('#grid').scrollTop = 0; };
}
const byKind = (a, b) => ROOT.findIndex(r => r[0] === a.part) - ROOT.findIndex(r => r[0] === b.part) || ORDER.indexOf(a.family) - ORDER.indexOf(b.family) || two(a) - two(b) || a.star - b.star;
const SORT = { q: (a, b) => b.qi - a.qi || b.p.star - a.p.star || byKind(a.p, b.p), s: (a, b) => b.p.star - a.p.star || b.qi - a.qi || byKind(a.p, b.p), k: (a, b) => byKind(a.p, b.p) || b.qi - a.qi };
const img = n => `<img alt="" data-p="${n}"${PIC[n] ? ` src="${PIC[n]}"` : ' hidden'}>`;

function grid() {
  const g = $('#grid'), [part, kind] = node.split('/'), fq = $('#fq').value, top = g.scrollTop, base = KEPT.filter(c => (!part || c.p.part === part) && (!kind || kindOf(c.p) === kind)), L = base.filter(c => fq === '' || c.qi === +fq).sort(SORT[$('#so').value]);
  const mats = part === 'mat' || !part && fq === '' ? Object.keys(MAT).filter(k => part === 'mat' || MAT[k].n()) : [];
  g.innerHTML = L.map(({ k, p, i, qi, ids: { length: n } }) => { return `<button class="it q${qi}${sel === k ? ' sel' : ''}" data-i="${k}" aria-label="${PARTN.full(p.name)}, ${p.star}성${i ? ', 품질 ' + i.q : ''}, ${n}개"><div class="im">${img(p.name)}</div>${i ? `<span class="ql"><span class="rb">${i.q}</span></span>` : ''}<span class="st">★${p.star}</span>${n > 1 ? `<span class="nn">×${n}</span>` : ''}<div class="bd"><h3>${name(p.name)}</h3><small>${PARTN.kind(p.name) || kindOf(p)}</small></div></button>`; }).join('')
    + mats.map(k => `<button class="it q-1${sel === k ? ' sel' : ''}" data-i="${k}"><div class="im">${icon(MAT[k])}</div><div class="bd"><h3>${MAT[k].t}</h3><small>${MAT[k].n()}개</small></div></button>`).join('')
    || `<p class="none">${base.length ? '이 품질의 부품이 없습니다<button>모든 품질 보기</button>' : KEPT.length ? '이 종류는 보관함에 없습니다' : '보관 중인 부품이 없습니다.<br>회수 상자를 열면 나온 부품이 여기에 쌓입니다<button data-s>보급으로 가기</button>'}</p>`;
  const nb = $('.none button', g); if (nb) nb.onclick = 's' in nb.dataset ? () => { play('ui_lock'); leave('supply'); } : () => { $('#fq').value = ''; draw(); }; g.scrollTop = top; g.querySelectorAll('.it').forEach(bind);
}
function bind(b) { const n = b.dataset.i; b.onclick = () => { sel = n; hov = ''; play('ui_tap', .35); mark(); det(); }; b.ondblclick = () => { if (cellOf(n)) shift(n); }; b.onpointerenter = e => { if (e.pointerType === 'mouse') { hov = n; det(); } }; b.onpointerleave = () => { if (hov === n) { hov = ''; det(); } }; }
const mark = () => { for (const b of document.querySelectorAll('[data-i]')) b.classList.toggle('sel', b.dataset.i === sel); };

/** 아래 선반: 격납고에 있고 아직 아무도 안 단 부품 */
function shelf() {
  const L = SHELF.sort(SORT.k), u = $('#shelf ul'), x = u.scrollLeft; $('#shelf small').textContent = `남은 부품 ${num(L)}개`; $('#shelf small').title = `기체에 장착 중 ${USED.size}개`;
  u.innerHTML = L.map(c => `<li><button class="q${c.qi}${sel === c.k ? ' sel' : ''}${fresh === c.k ? ' in' : ''}" data-i="${c.k}" aria-label="${PARTN.full(c.p.name)}${c.i ? ', 품질 ' + c.i.q : ''}, ${c.ids.length}개">${img(c.p.name)}${c.ids.length > 1 ? `<small>×${c.ids.length}</small>` : ''}</button></li>`).join('') || '<li class="none">남은 부품이 없습니다. 보관함에서 옮기거나 조립에서 떼면 여기에 나옵니다</li>';
  u.querySelectorAll('button').forEach(bind); u.scrollLeft = x; if (fresh) { const f = $('.in', u); if (f) f.scrollIntoView({ inline: 'nearest', block: 'nearest' }); fresh = ''; }
}

function det() {
  const n = hov || sel, d = $('#det'), m = MAT[n], c = cellOf(n), p = c && c.p; if (!d.firstChild) d.innerHTML = '<canvas></canvas><div class="tx"></div>'; const x = $('.tx', d); view(p ? p.name : ''); $('canvas', d).hidden = !p;
  if (m) { x.className = 'tx q-1'; x.innerHTML = `<div class="k">재료</div><h2>${m.t}<em>${m.n()}개</em></h2><p class="say" style="display:block">${m.say}</p>${n === 'box' ? '<div class="b"><button class="bigGo">보급에서 열기</button></div>' : ''}`; const b = $('.bigGo', x); if (b) b.onclick = () => { play('ui_lock'); leave('supply'); }; return; }
  if (!p) { x.innerHTML = '<p class="say" style="display:block">부품을 고르면 능력치가 나옵니다.</p>'; return; }
  const i = c.i, out = n.endsWith('@h'), can = i && G.box().chips && i.q !== QL.at(-1);
  x.className = 'tx q' + c.qi; x.innerHTML = `<div class="k">${ROOT.find(r => r[0] === p.part)[1]} · ${PARTN.kind(p.name) || kindOf(p)}</div><h2>${name(p.name)}<em>★${p.star}</em></h2><div class="up">${i ? `<b class="rb">${i.q}</b> ${STAT[p.part]} +${i.up}%` : '기본 지급 부품'} · ${c.ids.length}개</div>
<dl>${rows(p).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${p.pro && p.con ? `<p class="say">${p.pro}. ${p.con}.</p>` : ''}<div class="b">${i ? `<button data-c${can ? '' : ' disabled'}>${i.q === QL.at(-1) ? '최고 품질' : can ? '초기화 칩 넣기' : '초기화 칩 없음'}</button>` : ''}<button data-m${out ? '' : ' class="bigGo"'}>${out ? '보관함에 넣기' : '격납고로 이동'}</button></div>`;
  $('[data-m]', x).onclick = () => shift(n); const b = $('[data-c]', x); if (b) b.onclick = () => { play('ui_lock'); leave('supply', String(c.ids[0])); };
}
/** 격납고와 보관함 사이로 한 개 옮기기. 그 칸에 남은 것이 있으면 고른 칸을 그대로 두어 이어서 옮길 수 있음 */
function shift(k) {
  const c = cellOf(k); if (!c) return; const out = k.endsWith('@h'), nm = PARTN.of(c.p.name), at = [...document.querySelectorAll('#grid [data-i]')].map(b => b.dataset.i), x = at.indexOf(k);
  if (!move(c.ids[0], !out)) return say('옮기지 못했습니다. 브라우저의 저장 공간을 확인해 주세요');
  if (!out) { fresh = k + '@h'; last = c.p.part; } play(out ? 'ui_tap' : 'asm_lock_two', .5); say(out ? `${eul(nm)} 보관함에 넣었습니다` : `${eul(nm)} 격납고로 옮겼습니다`); hov = ''; if (c.ids.length < 2) sel = out ? k.slice(0, -2) : at.length > 1 ? at[x + 1] || at[x - 1] : fresh; draw();
}
function draw() { count(); tree(); grid(); shelf(); det(); }
$('#go').onclick = () => { play('ui_lock'); leave('hangar', last || undefined); };
$('#fq').onchange = $('#so').onchange = () => { hov = ''; grid(); };

// ── 3D ── 그리는 창 하나로 작은 그림과 오른쪽 큰 그림을 모두 만들어 옮겨 그림
const loader = IOS3.slim(new GLTFLoader()), got = {}; loader.setMeshoptDecoder(MeshoptDecoder); let ren = null, env = null, yaw = .6, big = '', drag = 0;
const cam = new T.PerspectiveCamera(26, 1, .01, 100), sc = new T.Scene(); sc.add(new T.HemisphereLight(0xcfe4ee, 0x302a24, 2.6)); { const d = new T.DirectionalLight(0xffffff, 4); d.position.set(-3, 5, 4); sc.add(d); }
function start3D() { ren = new T.WebGLRenderer({ antialias: true, alpha: true }); ren.toneMapping = T.ACESFilmicToneMapping; const pm = new T.PMREMGenerator(ren); env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); }
const model = n => got[n] || (got[n] = loader.loadAsync('models/std/' + BY[n].file).then(g => { const w = new T.Group(); g.scene.rotation.y = BY[n].fwd === 'x' ? -Math.PI / 2 : 0; g.scene.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.envMap = env; o.material.envMapIntensity = .7; if (o.material.color) o.material.color.multiplyScalar(1.55); } }); w.add(g.scene); const b = new T.Box3().setFromObject(w); w.userData = { c: b.getCenter(new T.Vector3()), r: b.getSize(new T.Vector3()).length() / 2 }; return got[n].w = w; }));
/** 한 장 찍기. 꽉 차게: 여덟 모서리가 화면에 드는 거리 */
function shoot(w, W, H, a) { const { c, r } = w.userData; ren.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); const d = r * .92 / Math.sin(cam.fov * Math.PI / 360) / Math.min(1, W / H * 1.05); cam.position.set(c.x + Math.sin(a) * d * .95, c.y + d * .3, c.z + Math.cos(a) * d * .95); cam.lookAt(c); sc.add(w); ren.render(sc, cam); sc.remove(w); return ren.domElement; }
function cut(cv) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 <= x0) return ''; const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height); return o.toDataURL(); }
async function pics() { const own = new Set([...KEPT, ...SHELF].map(c => c.p.name)); for (const p of [...own].map(n => BY[n])) { try { const w = await model(p.name); ren.setPixelRatio(1); PIC[p.name] = cut(shoot(w, 260, 220, p.part === 'weapon' ? 1.05 : .6)); for (const m of document.querySelectorAll('img[data-p]')) if (m.dataset.p === p.name) { m.src = PIC[p.name]; m.hidden = false; } } catch (e) { console.warn('부품 그림을 못 만듦', p.name, e); } await new Promise(r => setTimeout(r, 16)); } }
const view = n => { if (big !== n) { big = n; yaw = .6; if (n && ren) model(n).catch(() => {}); } };
let t0 = 0; function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - t0) / 1000); t0 = t; const c = $('#det canvas'); if (!c || document.hidden) return; const w = big && got[big] && got[big].w, k = Math.min(devicePixelRatio, 2), W = Math.round(c.clientWidth * k), H = Math.round(c.clientHeight * k); if (!W || !H) return; if (!drag && !calm) yaw += dt * .5;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'); if (!w) return g.clearRect(0, 0, W, H); ren.setPixelRatio(1); const s = shoot(w, W, H, yaw); g.clearRect(0, 0, W, H); g.drawImage(s, 0, 0); }
addEventListener('pointerdown', e => { if (e.target.matches('#det canvas')) drag = e.clientX || 1; }); addEventListener('pointermove', e => { if (drag) { yaw -= (e.clientX - drag) * .01; drag = e.clientX || 1; } }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { drag = 0; });

async function main() {
  const [rp, std] = await Promise.all(['../robot-parts.json', 'models/std/std.json'].map(u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }))); NEW3.parts(std);
  P = std.parts.filter(p => ROOT.some(r => r[0] === p.part) && p.file); for (const p of P) BY[p.name] = p; QL = rp.gachaTrial.quality.map(q => q.name); STAT = rp.gachaTrial.stat; CHIP = Object.keys(rp.gachaEtc).find(k => k !== G.AGAIN);
  $('#fq').innerHTML = '<option value="">모든 품질</option>' + [...QL].map((q, i) => `<option value="${i}">${q}</option>`).reverse().join('') + '<option value="-1">기본 지급</option>';
  count(); const o = flowOpt().part; if (ROOT.some(r => r[0] === o)) { last = o; if (KEPT.some(c => c.p.part === o)) node = o; } const f = KEPT.filter(c => !node || c.p.part === node).sort(SORT.q)[0]; sel = f ? f.k : ''; draw();
  try { start3D(); requestAnimationFrame(loop); pics(); view(''); det(); } catch (e) { console.warn('3D 그림을 만들지 못함', e); }
}
window.__store = { ready: false, PIC, shift, get P() { return P; }, get kept() { return KEPT; }, get shelf() { return SHELF; } };
main().then(() => { __store.ready = true; }).catch(e => { console.error(e); $('#grid').innerHTML = '<p class="none">보관함을 열지 못했습니다. 새로 고침해 주세요</p>'; });
