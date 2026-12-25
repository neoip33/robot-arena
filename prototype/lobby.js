/* 격납고 로비(윤호 기준 그림·지시문 2026-12-23). 공간 lobby-hangar.js, 그림체 lobby-look.js, 기체 lobby-robot.js, 왼쪽 메뉴 hud-menu.js.
   기체는 조립 화면(?slice=2)에서 저장한 내 팀. 2탄 안에서는 flow.js가 띄움(격납고 → 조립, 출격·월드맵 → 작전 지도). 혼자 열면 주소로 이동
   주소 값: &lite=1 가벼운 그림, &still=1 멈춘 그림(사진 비교용), &yaw=도 */
import * as T from 'three';
import { RoomEnvironment } from './vendor/three/examples/jsm/environments/RoomEnvironment.js';
import { buildHangar } from './lobby-hangar.js';
import { makeLook } from './lobby-look.js';
import { loadParts, CAP, CLEAR } from './lobby-robot.js';
import { hudMenu } from './hud-menu.js';
import { scarLook } from './lobby-scar.js';
import { inFlow, flowOpt } from './flow.js';
import { GAME_URL, TAN } from './team-default.js';
import { BUSAN, BUSAN_KEYS } from './busan-trial.js';
import './gacha.js';

const Q = new URLSearchParams(location.search), still = Q.has('still'), $ = (s, r = document) => r.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const phone = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 520, lite = Q.has('lite') || phone;
const cv = $('#cv'), loadEl = $('#load'), prog = p => loadEl.style.setProperty('--p', p + '%');
const GAME = GAME_URL, FLOW = inFlow();   // 게임 안에서 열렸으면 FLOW(어디로)로 알리고, 혼자 열었으면 주소로 이동

// ── 화면 글자 ──
const EM = '<svg class="em" viewBox="0 0 42 50" aria-hidden="true"><path d="M21 1.5 40 8v20.500L21 48.5 2 28.500V8z" fill="#0d1b29" stroke="currentColor" stroke-width="1.8"/><path d="M21 8.5 26 12v5l-5 3.500L16 17v-5z" fill="currentColor"/><path d="M7 13l6.5 2.500v7.500L21 28l7.5-5V15.500L35 13v13l-6.5 7v-5L21 33l-7.5-5v5L7 26z" fill="currentColor"/><path d="M17.5 35 21 37.5 24.5 35v5L21 43.5 17.5 40z" fill="currentColor"/></svg>';
const STAR = f => `<svg viewBox="0 0 12 12" aria-hidden="true"><defs><linearGradient id="s${f * 2}"><stop offset="${f}" stop-color="#f2b134"/><stop offset="${f}" stop-color="#2a3d4d"/></linearGradient></defs><path d="M6 .6 7.7 4.200l3.9.5-2.9 2.7.8 3.900L6 9.400l-3.5 1.9.8-3.900L.4 4.700l3.9-.5z" fill="url(#s${f * 2})"/></svg>`;
const stars = v => { v = Math.round(v * 2) / 2; return Array.from({ length: 5 }, (_, i) => STAR(Math.max(0, Math.min(1, v - i)))).join(''); };
const bar = (n, v, c = '') => `<div class="br ${c}">${Array.from({ length: n }, (_, i) => `<i class="${v * n >= i + .75 ? 'a' : v * n >= i + .25 ? 'h' : ''}"></i>`).join('')}</div>`;
const TOPSVG = '<svg viewBox="0 0 1344 82" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H1344V50H1090L1050 0H292L250 58 234 72H0z" fill="#0a1422" fill-opacity=".0"/><path d="M0 0H290L236 58 222 71H0z" fill="#0a1422" fill-opacity=".9"/><path d="M290 0 236 58 222 71H0" fill="none" stroke="#37596c"/><path d="M1344 0H1054l44 50H1344z" fill="#0a1422" fill-opacity=".9"/><path d="M1054 0l44 50H1344" fill="none" stroke="#37596c"/><path d="M290 0H1054L1022 33 926 52H418L322 33z" fill="#0a1422" fill-opacity=".72"/><path d="M270 33H384L402 52H440M1074 33H960L942 52H904" fill="none" stroke="#4d7488"/><g fill="#5fe0d0"><path d="M386 38h6l6 9h-6zM396 38h6l6 9h-6zM406 38h6l6 9h-6zM958 38h-6l-6 9h6zM948 38h-6l-6 9h6zM938 38h-6l-6 9h6z"/></g></svg>';
const GOSVG = '<svg viewBox="0 0 250 84" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc552"/><stop offset=".5" stop-color="#f2a52e"/><stop offset="1" stop-color="#d9821a"/></linearGradient></defs><path d="M0 16V6L6 0H54M196 0h48l6 6v14M250 64v14l-6 6H190M60 84H6l-6-6V62" fill="none" stroke="#ffb640" stroke-width="2.5"/><path d="M14 6H236l8 8V70l-8 8H14l-8-8V14z" fill="url(#gg)" stroke="#ffe0a0" stroke-width="1.5"/><path d="M18 10H232l8 6V68l-8 6H18l-8-6V16z" fill="none" stroke="#9a5a10" stroke-opacity=".55"/><g fill="#fff0c4"><path class="ch" d="M16 28h8l11 14-11 14h-8l11-14z"/><path class="ch" d="M31 28h8l11 14-11 14h-8l11-14z"/><path class="ch" d="M234 28h-8l-11 14 11 14h8l-11-14z"/><path class="ch" d="M219 28h-8l-11 14 11 14h8l-11-14z"/></g></svg>';
const SPK = on => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 9.500h3.500L12 5.500v13l-4.5-4H4z" fill="currentColor"/>${on ? '<path d="M15 9a4 4 0 0 1 0 6M17.5 6.500a8 8 0 0 1 0 11"/>' : '<path d="m15.5 9.5 5 5m0-5-5 5"/>'}</svg>`;

let msgT = 0; const say = t => { const m = $('#msg'); m.textContent = t; m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), 2400); };
// ── 소리 ── 첫 누름 뒤에만 남
const SFX = '../assets/sounds/sfx/mp3/', snd = { on: true, amb: null }; try { snd.on = localStorage.getItem('robotArena.lobbySound') !== '0'; } catch (e) {}
// 누름 소리는 게임 쪽에서 냄(이 액자가 바로 치워져도 끊기지 않게)
const OLD = /[?&]sfx=old/.test((FLOW ? parent : window).location.search), MECH = { ui_confirm: 'ui_lock', ui_click: 'ui_tap' };   // 2026-12-25 낮은 기계음. &sfx=old면 예전 소리
const play = (n, v = .5) => { if (!snd.on || !snd.amb) return; if (!OLD) n = MECH[n] || n; const a = new (FLOW ? parent : window).Audio(SFX + n + '.mp3'); a.volume = v; a.play().catch(() => {}); };
function wake() { if (!snd.amb) { snd.amb = new Audio(SFX + 'amb_base_hum.mp3'); snd.amb.loop = true; snd.amb.volume = .28; } if (snd.on && !document.hidden) snd.amb.play().catch(() => {}); else snd.amb.pause(); }
addEventListener('pointerdown', wake); addEventListener('keydown', wake); document.addEventListener('visibilitychange', () => snd.amb && wake());

/* 여는 순서(2026-12-25 윤호 "로딩이 너무 길어"): 공간과 지금 고른 기체만 준비되면 바로 보여 주고, 나머지 두 대와 작은 그림은 보이는 동안 하나씩 채움 */
async function main() {
  const ren = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
  ren.debug.checkShaderErrors = !!navigator.webdriver;   // 재질 오류를 하나씩 되묻는 일은 자동 검사에서만(물을 때마다 화면이 기다림)
  ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.0; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.localClippingEnabled = true;
  await document.fonts.load('600 20px "IBM Plex Sans KR"', '03').catch(() => {}); prog(15);
  const P = await loadParts(), S = P.S; prog(25);
  const H = buildHangar({ lite }), L = makeLook(ren, { lite }), cam = new T.PerspectiveCamera(39, 16 / 9, .3, 60); prog(45);
  const pm = new T.PMREMGenerator(ren), env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  const wipe = new T.Plane(new T.Vector3(0, -1, 0), 99);   // 기체를 바꿀 때 위아래로 훑는 면
  const fix = o => { const m = o.material; if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = .7; m.color.multiplyScalar(1.55); m.roughness = Math.max(.45, m.roughness); if (/^glow_/.test(m.name)) m.emissiveIntensity = 1.1; } m.clippingPlanes = [wipe]; m.clipShadows = true; };
  const bots = []; let nap = false, halt = false, cur = Math.max(0, Math.min(2, S.cur | 0)); prog(50);
  const hurt = S.team.map((r, i) => P.scar(i)), stand = async i => { const b = await P.build(S.team[i], fix); b.root.visible = false; b.root.userData.clip = true; b.root.position.y = H.discY; H.turn.add(b.root); b.scar = hurt[i] && scarLook(b, hurt[i]); bots[i] = b; };   // scar = 지난 전투의 그을음
  await stand(cur); prog(70);

  // ── 작은 그림(편성 카드·무기 칸): 실제 모델을 한 번씩 찍음 ──
  const shot = async (obj, w, h, dir, fit) => {
    const sc = new T.Scene(); sc.environment = env; sc.add(new T.HemisphereLight(0xcfe4ee, 0x302a24, 2.6)); const d = new T.DirectionalLight(0xffffff, 4.5); d.position.set(-3, 5, 4); sc.add(d, obj);
    const b = new T.Box3().setFromObject(obj), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); if (fit.top) { c.y = b.max.y - s.y * fit.top; } const k = fit.top ? s.y * fit.zoom : Math.max(s.y * .8, s.z * .96 / (w / h)) * .5, cm = new T.OrthographicCamera(-k * w / h, k * w / h, k, -k, .1, 50); cm.position.copy(c).addScaledVector(dir.normalize(), 12); cm.lookAt(c);
    L.planes(obj.userData.clip ? [wipe] : null); await ren.compileAsync(sc, cm).catch(() => {}); L.planes(obj.userData.clip ? [wipe] : null); ren.setPixelRatio(1); ren.setSize(w, h, false); ren.setClearColor(0, 0); ren.setRenderTarget(null); ren.render(sc, cm); const o = document.createElement('canvas'); o.width = w; o.height = h; o.getContext('2d').drawImage(cv, 0, 0); size(); if (!nap) draw(); return o; };   // 찍고 나서 같은 순간에 로비를 다시 그려 깜빡이지 않음
  const wepPic = {};
  const copy = c => { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o; };

  // ── 화면 틀 ──
  const ui = $('#ui'), I = S.team.map(P.info), total = I.reduce((s, x) => s + x.stars, 0), NEXT = flowOpt().next || '', SEA = flowOpt().city === 'busan' || BUSAN && !FLOW && (S.freed || []).includes('seoul'), GOAL = SEA ? BUSAN_KEYS.length : CLEAR, clr = (S.freed || []).includes(SEA ? 'busan' : 'seoul') ? GOAL : Math.min(GOAL, (SEA ? S.busan : S.cleared) || 0);
  ui.innerHTML = `<div class="tb">${TOPSVG}<div class="l">${EM}<div class="pg"><p><span>${SEA ? '부산' : '서울'} 탈환</span><b>${clr}/${GOAL}</b></p>${bar(GOAL, clr / GOAL)}</div></div>
<div class="cap" title="기체 3대에 단 부품 등급을 모두 더한 값"><p><span>팀 등급 합계</span><b>${total}/${CAP}</b></p>${bar(15, total / CAP, total > CAP ? 'bad' : 'am')}</div><button id="snd"></button></div>
<ul class="tabs" style="margin:0;padding:0">${I.map((x, i) => `<li><button data-i="${i}" aria-label="${i + 1}호 ${P.nick(i)} 보기"><span class="im"></span><span class="tx"><b${P.nick(i) ? ' class="nk"' : ''}>${P.nick(i) || i + 1 + '호'}</b><span class="st" title="부품 평균 등급 ${x.avg.toFixed(1)}성">${stars(x.avg)}</span><small class="${x.over ? 'bad' : ''}"><em>★${x.stars}</em>${x.over ? '적재 초과' : hurt[i] ? '수리 중' : '완성'}</small></span></button></li>`).join('')}</ul>
<div id="dm" hidden></div><div class="bl"><div class="pn nm">${EM}<div id="nm"></div></div><div class="pn wp" id="wp"></div></div>
${NEXT ? `<p id="nx">다음 스테이지 <b>${NEXT}</b></p>` : ''}${TAN === 3 ? '<button id="asm">기체 조립 <b>▶</b></button>' : ''}<button id="go">${GOSVG}<span>출격</span><small>SORTIE</small></button><div id="msg" role="status"></div><div id="fade"></div>`;
  const go = to => { $('#fade').classList.add('on'); setTimeout(() => { if (FLOW) FLOW(to); else location.href = to === 'supply' ? 'supply.html?slice=3' : to === 'store' ? 'storage.html?slice=3' : to === 'map' ? 'world-map.html' + (TAN === 3 ? '?slice=3' : '') : GAME; }, FLOW ? 260 : 480); };
  const BOX = GACHA3.on(), menu = hudMenu({ el: ui, active: 'hangar', locked: BOX ? ['versus'] : ['supply', 'versus'], onPick(id) { if (id === 'hangar' || id === 'map' || BOX && (id === 'supply' || id === 'store')) { play('ui_confirm'); go(id); } else { play('ui_error', .35); say({ supply: '보급은 정식판에서 열립니다', versus: '대전은 정식판에서 열립니다' }[id]); } } });
  const badge = () => BOX && menu.badge('supply', GACHA3.box().tickets); badge();   // 열지 않은 회수 상자
  if ($('#asm')) $('#asm').onclick = () => { play('ui_confirm'); go('hangar'); };
  $('#go').onclick = () => { if (total > CAP) { play('ui_error', .4); return say(`팀 등급 합계가 ${CAP}성을 넘었습니다. 기체 조립에서 낮추세요`); } play('ui_start', .7); go(FLOW ? 'map' : 'hangar'); };
  const sb = () => { $('#snd').innerHTML = SPK(snd.on); $('#snd').setAttribute('aria-label', snd.on ? '소리 끄기' : '소리 켜기'); }; sb(); $('#snd').onclick = () => { snd.on = !snd.on; try { localStorage.setItem('robotArena.lobbySound', snd.on ? '1' : '0'); } catch (e) {} wake(); sb(); };
  function show(i) {
    const x = I[i], r = S.team[i]; ui.querySelectorAll('.tabs li').forEach((e, k) => { e.classList.toggle('on', k === i); e.firstChild.classList.toggle('on', k === i); e.firstChild.setAttribute('aria-pressed', k === i); });
    $('#nm').innerHTML = `<h2><em>${i + 1}호</em>${P.nick(i) || `${r.body.replace(/ 바디$/, '')} · ${x.legs.type}`}</h2><div class="rw ${x.over ? 'bad' : ''}"><span>적재</span>${bar(10, x.load / x.cap, x.over ? 'bad' : 'am')}<b>${x.load}/${x.cap}</b></div><div class="rw"><span>등급</span>${bar(10, x.stars / 15)}<b>${x.stars}/15</b></div>`;   // 15 = 한 대에 달 수 있는 가장 비싼 조립
    const h = hurt[i], won = P.looted(i), dm = $('#dm'), pc = v => Math.max(1, Math.round(v * 100)) + '%'; dm.hidden = !h;
    if (h) { const wr = h.weps.filter(v => v <= 0).length, L = [h.body <= 0 ? '<b>크게 파손</b>' : h.body < .9 && `바디 ${pc(h.body)}`, h.legs <= 0 ? '<b>하체 부서짐</b>' : h.legs < .9 && `하체 ${pc(h.legs)}`, h.head <= 0 ? '<b>관제 모듈 부서짐</b>' : h.head < .9 && `관제 모듈 ${pc(h.head)}`, wr && `<b>무기 ${wr}개 부서짐</b>`].filter(Boolean); dm.innerHTML = `<em>수리 중</em>${(L.length ? L : ['무기 손상']).join(', ')}<small>출격 전에 수리가 끝납니다</small>`; }
    const w = $('#wp'); w.innerHTML = ''; for (let k = 0; k < Math.max(3, r.weps.length); k++) { const d = document.createElement('div'); if (r.weps[k]) { d.title = PARTN.full(r.weps[k].name) + (won.includes(k) ? ' (회수품)' : ''); if (won.includes(k)) d.className = 'lt'; if (h && h.weps[k] <= 0) d.classList.add('bk'); d.dataset.w = r.weps[k].name; if (wepPic[r.weps[k].name]) d.appendChild(copy(wepPic[r.weps[k].name])); } else { d.className = 'no'; d.title = '빈 무기 자리'; } w.appendChild(d); }
  }

  // ── 기체 바꾸기: 청록 빛이 위에서 아래로 훑어 사라지고 다시 올라오며 나타남 ──
  const ringM = new T.MeshBasicMaterial({ color: new T.Color(.5, 2.6, 2.3), transparent: true, blending: T.AdditiveBlending, depthTest: false, side: T.DoubleSide }), ring = new T.Mesh(new T.RingGeometry(1.5, 1.56, 72).rotateX(-Math.PI / 2), ringM); ring.visible = false; H.fx.add(ring);
  let sw = null, pend = null; const top = b => b.box.max.y + H.discY + .15;
  function select(i, now) { if (i === cur && !now && pend == null) return; play('ui_click', .5); show(i); P.pick(i); pend = null; if (!bots[i] || !bots[i].ok) { pend = i; return; } if (i === cur && !now) return; /* 아직 준비 중인 기체는 다 되면 바뀜 */ if (now || calm || still) { bots[cur].root.visible = false; cur = i; bots[i].root.visible = true; sw = null; wipe.constant = 99; ring.visible = false; return; } play('hydraulic_1', .4); sw = { from: sw && sw.u >= .5 ? sw.to : cur, to: i, u: 0 }; if (bots[cur] && !bots[sw.from].root.visible) bots[sw.from].root.visible = true; }
  ui.querySelector('.tabs').onclick = e => { const b = e.target.closest('button'); if (b) select(+b.dataset.i); };
  addEventListener('keydown', e => { if ('123'.includes(e.key) && e.key) select(+e.key - 1); });

  // ── 카메라·크기 ── 기준 그림 구도: 눈높이가 가슴께, 발판이 납작한 타원으로 보이는 정면
  const FOV = 39, D = 8.05, EYE = 1.55; let dist = D, want = D, mx = 0, my = 0, px = 0, py = 0;
  const frame = b => { const h = b.box.max.y - b.box.min.y; want = D * Math.max(.82, Math.min(1.1, h / 3.3)); };
  let scale = Math.min(devicePixelRatio, lite ? 1.5 : 2);
  function size() { const w = innerWidth, h = innerHeight; ren.setPixelRatio(scale); ren.setSize(w, h, false); cam.aspect = w / h; const a = 16 / 9; cam.fov = cam.aspect >= a ? FOV : 2 * Math.atan(Math.tan(FOV / 2 * Math.PI / 180) * a / cam.aspect) * 180 / Math.PI; cam.setViewOffset(w, h, 0, -h * .082, w, h); cam.updateProjectionMatrix(); L.size(Math.round(w * scale), Math.round(h * scale)); }
  addEventListener('resize', size); size();
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });

  // ── 돌리기 ── 가만히 두면 천천히 돌고, 끌면 손을 따라 돎
  let yaw = -(Q.has('yaw') ? +Q.get('yaw') : 27) * Math.PI / 180, vel = 0, hold = null, t = 0; const SPIN = calm ? 0 : .11;   // 한 바퀴 약 57초
  cv.addEventListener('pointerdown', e => { hold = { x: e.clientX }; vel = 0; cv.classList.add('drag'); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!hold) return; const d = (e.clientX - hold.x) * .008; hold.x = e.clientX; yaw += d; vel = d * 60; }); const off = () => { hold = null; cv.classList.remove('drag'); }; cv.addEventListener('pointerup', off); cv.addEventListener('pointercancel', off);
  const OFF = new T.Vector3(0, -9, 0); let quiet = true;
  function step(dt) {
    t += dt; H.tick(dt, t);
    if (!hold) { vel += (SPIN - vel) * Math.min(1, dt * 1.6); if (!still) yaw += vel * dt; } H.turn.rotation.y = yaw;
    if (sw) { sw.u += dt / 1.15; const A = bots[sw.from], B = bots[sw.to]; if (sw.u < .5) wipe.constant = top(A) * (1 - sw.u * 2); else { if (cur !== sw.to || !B.root.visible) { for (const b of bots) if (b) b.root.visible = false; cur = sw.to; B.root.visible = true; frame(B); } wipe.constant = top(B) * (sw.u * 2 - 1); } ring.visible = true; ring.position.y = Math.max(.2, wipe.constant); if (sw.u >= 1) { sw = null; wipe.constant = 99; ring.visible = false; play('land', .35); } }
    const b = bots[cur], br = Math.sin(t * 1.3); b.torso.position.y = b.ty + br * .006; if (b.scar) b.scar.tick(dt, H, still); else if (!quiet) { H.smoke(0, OFF, 0); H.smoke(1, OFF, 0); } quiet = !b.scar; b.neck.rotation.y = still ? 0 : Math.sin(t * .37) * .16 * (Math.sin(t * .11) > -.3 ? 1 : .3);
    dist += (want - dist) * Math.min(1, dt * 3); px += (mx - px) * Math.min(1, dt * 2); py += (my - py) * Math.min(1, dt * 2);
    cam.position.set(px * .5 + (still ? 0 : Math.sin(t * .13) * .05), EYE - py * .22, dist); cam.lookAt(px * .2, EYE, -2);
  }
  const draw = () => L.render(H.scene, H.fx, cam, H.U);
  show(cur); bots[cur].root.visible = true; frame(bots[cur]); dist = want;
  await L.warm(H.scene, cam, { fx: H.fx, bots: [bots[cur].root], clip: [wipe] }).catch(() => {}); bots[cur].ok = true;   // 셰이더를 미리 만들어 첫 장이 굳지 않게
  for (let i = 0; i < 90; i++) H.tick(1 / 30, t += 1 / 30);
  step(1 / 60); draw(); prog(100); loadEl.classList.add('off');

  // 그리기: 느리면 해상도를 낮춰 매끄러움을 먼저 지킴
  let last = performance.now(), slow = 0, cnt = 0, stop = false;
  const loop = now => { if (stop) return; requestAnimationFrame(loop); if (nap) { last = now; return; } const ms = now - last; last = now; if (document.hidden || matchMedia('(orientation:portrait) and (max-width:900px)').matches) return; step(Math.min(.05, ms / 1000)); draw(); if (++cnt > 30) { slow += ((ms > 24 ? 1 : 0) - slow) * .03; if (slow > .7 && scale > .7) { scale = Math.max(.7, scale * .8); slow = 0; cnt = 0; size(); draw(); } } };
  requestAnimationFrame(loop);
  // 보인 뒤에 채우는 것: 나머지 두 대 → 편성 카드 얼굴 → 무기 그림. 하나마다 화면에 차례를 넘김
  // 다른 화면으로 간 동안(halt)에는 여기서 멈췄다가 돌아오면 이어서 함: 조립 화면을 여는 중에 로비 그림까지 찍느라 늦어지던 것(2026-12-25)
  const rest = async () => { await new Promise(r => { const t = setTimeout(r, 100); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r(); })); }); while (halt) await new Promise(r => setTimeout(r, 100)); };
  const fill = async () => {
    const im = ui.querySelectorAll('.tabs .im'), face = async i => { const f = bots[i].root.clone(true); f.traverse(o => { o.visible = true; }); f.position.y = 0; f.userData.clip = false; im[i].appendChild(await shot(f, 180, 174, new T.Vector3(-.55, .22, 1), { top: .3, zoom: .33 })); await rest(); };
    const guns = async r => { for (const w of r.weps) if (!wepPic[w.name]) { const c = wepPic[w.name] = await shot((await P.get(w.name)).g.clone(true), 138, 144, new T.Vector3(-1, .3, .25), {}); ui.querySelectorAll('#wp [data-w]').forEach(d => { if (d.dataset.w === w.name && !d.firstChild) d.appendChild(copy(c)); }); await rest(); } };
    await rest(); await face(cur); await guns(S.team[cur]);
    for (let i = 0; i < 3; i++) if (!bots[i]) { await stand(i); await rest(); const b = bots[i]; b.root.visible = true; const w = L.warm(H.scene, cam, { bots: [b.root], clip: [wipe], only: true }).catch(() => {}); b.root.visible = false; await w; b.ok = true; if (pend === i) { pend = null; select(i); } await rest(); await face(i); await guns(S.team[i]); }
  };
  window.__lobby = { ready: true, full: false, H, L, cam, ren, bots, select, step, draw, size, get cur() { return cur; }, stop() { stop = true; }, sleep(v, hold) { nap = v; halt = !!(v && hold); if (!v) badge(); $('#fade').classList.remove('on'); if (snd.amb) { if (v) snd.amb.pause(); else wake(); } },   // 게임 안에서 다른 화면으로 간 동안 재워 둠(flow.js). hold = 남은 그림 채우기도 멈춤
    set yaw(v) { yaw = v; }, set scale(v) { scale = v; size(); } };   // 검사·사진용
  fill().catch(e => console.warn('로비 나머지 준비 실패', e)).then(() => { __lobby.full = true; });
}
main().catch(e => { console.error(e); loadEl.classList.add('err'); $('p', loadEl).textContent = '격납고를 열지 못했습니다. 새로 고침해 주세요'; });
