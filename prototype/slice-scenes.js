/* 체험판 사이 장면: 다음 상대 정찰, 서울 탈환 엔딩 (시안 design/slice-ui/v3, UI-SPEC 9·10장)
   - 배경은 미리 구운 그림(prototype/scenes/*.jpg, 만들기 tools/scenes/bake-bg.js), 기체만 그 자리에서 한 번 그려 얹음 → 전장을 또 만들지 않아 바로 뜸
   - 좌표·카메라 단위는 전장 m. 기체 배율은 전투 화면과 같음(1m = SC3) */
import * as T from 'three';
import { cell } from './busan-trial.js';
const SC3 = .41, W = 1600, H = 900;
const SHOT = {
  end: { fov: 38, cam: [-17, 4.6, -.6], at: [20, 8.6, .4], pos: [[4, -5.2, Math.PI / 2 - .1], [1.5, .2, Math.PI / 2 + .05], [5.5, 5.4, Math.PI / 2 + .16]] },
  scout3: { fov: 30, cam: [-25, 5, -.2], at: [7, 2.8, -.2], pos: [[7, -6.6, -Math.PI / 2 + .42], [7.6, -.2, -Math.PI / 2 + .42], [7, 6.4, -Math.PI / 2 + .42]] },   // 3탄: 조금 멀리서, 발이 땅에 닿은 것까지 보이게(굽기 도구와 같은 숫자)
  scout: { fov: 30, cam: [-17, 4.4, -.2], at: [7, 1.7, -.2], pos: [[7, -6.6, -Math.PI / 2 + .42], [7.6, -.2, -Math.PI / 2 + .42], [7, 6.4, -Math.PI / 2 + .42]] } };
export const SCENE_CSS = `
#b3end:has(.sc){padding:0;overflow:hidden}#b3d.slice #b3end:has(.sc){padding:0;align-items:stretch;background:#05080d}
.sc{position:relative;width:100%;height:100%;overflow:hidden;text-align:left;font-family:'IBM Plex Sans KR',sans-serif;color:#e3ecf4}
.sc .bg{position:absolute;inset:0;transform-origin:50% 60%}.sc .bg canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%}
.sc .ft{position:absolute;left:0;right:0;bottom:0;box-sizing:border-box;background:linear-gradient(0deg,rgba(8,13,21,.97) 70%,rgba(8,13,21,.9));border-top:1px solid #2c4a63;display:grid}
.sc button{min-height:48px;padding:0 14px;border-radius:6px;border:1px solid #2c4a63;background:rgba(18,30,44,.9);color:#e3ecf4;font:600 15px 'IBM Plex Sans KR',sans-serif;cursor:pointer}.sc button:hover{border-color:#7fe8ff}
#b3end .sc button.go{background:#f2b134;border:1px solid #f2b134;color:#14100a;font-size:17px;padding:0 14px}.sc .credit{position:absolute;right:16px;bottom:5px;font-size:11px;color:#8aa0b4}
.sc.end .dim{position:absolute;inset:0;background:#05080d;opacity:0}.sc.end .tt{position:absolute;left:0;right:0;top:0;padding:64px 16px 90px;text-align:center;background:linear-gradient(180deg,rgba(6,10,18,.6) 40%,rgba(6,10,18,0))}
.sc.end .tt h2{margin:0;font:400 84px/1.05 'Orbit','IBM Plex Sans KR',sans-serif;color:#fff;text-shadow:0 2px 24px rgba(5,10,18,.9);white-space:nowrap}.sc.end .tt p{margin:12px 0 0;font-size:18px;color:#ffe2ae;text-shadow:0 1px 10px #05080d,0 0 3px #05080d;word-break:keep-all}
#b3end .sc.end .tt .why{margin:16px 0 0;animation:none}
.sc.end .ft{min-height:176px;grid-template-columns:1fr 1fr 300px;padding:24px 56px 26px}.sc.end .m{font:400 17px/1.75 'Orbit','IBM Plex Sans KR',sans-serif;color:#f2b134;padding-right:32px}.sc.end .m span{display:block;min-height:30px}
.sc.end .n{border-left:1px solid #2c4a63;padding:0 32px}.sc.end .n b{display:block;font:400 26px/1.2 'Orbit','IBM Plex Sans KR',sans-serif;color:#7fe8ff}.sc.end .n p{margin:10px 0 0;font-size:15px;line-height:1.6;word-break:keep-all}.sc.end .b{display:flex;flex-direction:column;gap:8px}
.sc.scout .hd{position:absolute;left:0;right:0;top:0;padding:26px 40px 70px;background:radial-gradient(ellipse 44% 100% at 0 0,rgba(8,13,21,.95) 35%,rgba(8,13,21,0))}.sc.scout .hd small{font-size:14px;color:#8aa0b4}.sc.scout .hd h2{margin:2px 0 0;font:400 44px/1.15 'Orbit','IBM Plex Sans KR',sans-serif;color:#fff}.sc.scout .hd p{margin:6px 0 0;font-size:16px;text-shadow:0 1px 3px #05080d,0 0 10px #05080d;word-break:keep-all}
.sc.scout .ft{min-height:206px;grid-template-columns:repeat(3,1fr) 372px;padding:18px 40px 26px}.sc.scout .ft.one{grid-template-columns:1fr 440px}.sc.scout .e{padding:0 22px;border-left:1px solid #2c4a63}.sc.scout .e:first-child{padding-left:0;border:0}
#b3end .sc .e h3{margin:0;font:600 19px/1.35 'IBM Plex Sans KR',sans-serif;letter-spacing:0;color:#ff8a7c}.sc.scout .e p{margin:6px 0 0;font-size:14px;line-height:1.55;word-break:keep-all}.sc.scout .e p b{margin-right:6px;font-weight:400;color:#8aa0b4}.sc.scout .e p.w{margin-top:8px;color:#f2b134}
.sc.scout .a{padding-left:26px;border-left:1px solid #2c4a63}.sc table{border-collapse:collapse;width:100%;font-size:14px}.sc td,.sc th{padding:5px 0;text-align:center;font-weight:400;color:#8aa0b4}.sc td:first-child,.sc th:first-child{text-align:left;color:#e3ecf4}.sc.scout td,.sc.scout th{white-space:nowrap;padding-left:6px;padding-right:6px}.sc.scout td:first-child,.sc.scout th:first-child{padding-left:0}.sc td.y{color:#5fd39a;font-weight:600}.sc td.x{color:#ff6a5a;font-weight:600}.sc td.m{color:#f2b134;font-weight:600}.sc.scout p.nt{margin:6px 0 0;font-size:12px;line-height:1.45;color:#8aa0b4;word-break:keep-all}.sc tr+tr td{border-top:1px solid rgba(44,74,99,.6)}
.sc .bt{display:flex;gap:8px;margin-top:14px}#b3end .sc .bt button{flex:1;margin:0}
@media (max-width:900px){.sc .bg{bottom:auto;height:56%}.sc.end .tt{padding:26px 14px 40px}.sc.end .tt h2{font-size:48px}.sc.end .tt p{font-size:15px}
.sc.end .ft{grid-template-columns:1fr;align-content:space-between;gap:12px;padding:18px 20px 30px;overflow:auto}.sc.end .m{font-size:15px;padding:0}.sc.end .m span{min-height:26px}.sc.end .n{border-left:0;border-top:1px solid #2c4a63;padding:12px 0 0}.sc.end .n b{font-size:22px}
.sc.end .bg{height:42%}.sc.end .ft{top:42%}.sc.scout .bg{top:116px;height:26%}.sc.scout .hd{padding:18px 16px 10px;background:none}.sc.scout .hd h2{font-size:32px}.sc.scout .hd p{font-size:14px}
.sc.scout .ft{top:calc(26% + 116px);grid-template-columns:1fr;align-content:start;gap:9px;padding:14px 16px 28px;overflow:auto}.sc.scout .ft.one{grid-template-columns:1fr}.sc.scout .e{padding:0 0 9px;border-left:0;border-bottom:1px solid #2c4a63}#b3end .sc .e h3{font-size:16px}.sc.scout .e p,.sc.scout .e p.w{margin-top:2px;font-size:13px;line-height:1.45}.sc.scout .a{padding:0;border:0}.sc.scout .bt{margin-top:10px}}
@media (min-width:901px) and (max-height:620px){.sc.end .tt{padding-top:34px}.sc.end .tt h2{font-size:60px}}`;

const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(`./scenes/${/^(scout-|story\/)/.test(n) ? 'v3/' : window.S2 ? 'v2/' : ''}${n}.jpg`, import.meta.url).href; });
export const preload = n => load(n).catch(() => {});

/* 기체 셋을 투명 바탕에 한 번씩(조명 looks마다) 그려 캔버스로 돌려줌 */
function shoot(RA, shot, specs, team, looks) {
  const Q = SHOT[shot], ren = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ren.setSize(W, H, false);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(Q.fov, W / H, .1, 200), v = a => new T.Vector3(...a).multiplyScalar(SC3);
  cam.layers.enableAll(); cam.position.copy(v(Q.cam)); cam.lookAt(v(Q.at));
  const key = new T.DirectionalLight(0xffffff, 1), rim = new T.DirectionalLight(0x9fd8ff, 1), amb = new T.AmbientLight(0xffffff, 1);
  key.position.set(-20, 26, -10); rim.position.set(30, 18, 6); sc.add(key, rim, amb);
  const g = document.createElement('canvas'); g.width = g.height = 64; { const c = g.getContext('2d'), q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.75)'); q.addColorStop(.6, 'rgba(0,0,0,.45)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); }
  const sh = new T.MeshBasicMaterial({ map: new T.CanvasTexture(g), transparent: true, depthWrite: false });
  const env0 = RA.P3.env, toon0 = RA.P3.toon; RA.P3.env = null; RA.P3.toon = true;
  const bots = specs.map((s, i) => { const R = RA.makeRobot3D({ ...s, team }), [x, z, ry] = Q.pos[specs.length === 1 && /^scout/.test(shot) ? 1 : i]; R.mirror.position.set(x * SC3, 0, z * SC3); R.root.rotation.y = ry;
    const m = new T.Mesh(new T.PlaneGeometry(3.6, 3), sh); m.rotation.x = -Math.PI / 2; m.position.set(x * SC3, .02, z * SC3); m.renderOrder = -1; sc.add(R.mirror, m);
    R.mirror.traverse(o => { if (o.userData && o.userData.xray) o.visible = false; });
    // 정찰: 키 큰 이족은 머리가 화면 위로 잘리므로, 머리가 보일 때까지 카메라에서 뒤로 물림
    if (/^scout/.test(shot)) { cam.updateMatrixWorld(); const back = new T.Vector3(x * SC3 - cam.position.x, 0, z * SC3 - cam.position.z).normalize().multiplyScalar(.4);
      for (let k = 0; k < 60; k++) { R.mirror.updateMatrixWorld(true); const b = new T.Box3().setFromObject(R.mirror), top = b.getCenter(new T.Vector3()); top.y = b.max.y; if (top.project(cam).y < (R.hk > 1 ? 1 : .62)) break; R.mirror.position.add(back); m.position.add(back); } }
    return R; });
  RA.P3.env = env0; RA.P3.toon = toon0;
  const out = looks.map(L => { key.color.set(L.key[0]); key.intensity = L.key[1]; rim.intensity = L.rim; amb.color.set(L.amb[0]); amb.intensity = L.amb[1]; ren.render(sc, cam);
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(ren.domElement, 0, 0); return c; });
  bots.forEach(R => R.mirror.traverse(o => { if (o.isMesh && o.material && o.userData.glbSlot != null) o.material.dispose(); })); ren.dispose(); ren.forceContextLoss();
  return out;
}
const mix = (bg, bot) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(bg, 0, 0, W, H); if (bot) g.drawImage(bot, 0, 0); return c; };
const safeShoot = (...a) => { try { return shoot(...a); } catch (e) { console.warn('사이 장면 기체를 그리지 못함', e); return a[4].map(() => null); } };   // 그림이 안 돼도 다음 버튼은 눌려야 함

const PEN = y => `<td class="${['x', 'm', 'y', 'y'][y]}">${['막힘', '근거리만', '뚫림', '녹임'][y]}</td>`;
/* 3탄 관통 표는 눕힘(무기가 칸, 방향이 줄): 무기가 늘어도 높이가 그대로라 전장 그림을 덜 가림(윤호 2026-12-25 "이것도 크기 줄이고"). 무기가 여섯을 넘으면 폭이 모자라 세움 */
const flat = rows => `<table class="fl"><tr><th>내 무기의 관통 범위</th>${rows.map(r => `<th>${r[0]}</th>`).join('')}</tr>${['정면', '옆', '뒤'].map((d, i) => `<tr><td>${d}</td>${rows.map(r => PEN(r[i + 1])).join('')}</tr>`).join('')}</table>`;
export const scoutHTML = (name, line, foes, rows, note = '') =>   /* rows: [무기, 정면, 옆, 뒤], 값 3=녹임 2=뚫림 1=근거리만 0=막힘 */
  `<div class="sc scout"><div class="bg"></div><div class="hd"><small>다음 상대 정찰</small><h2>${name}</h2><p>${line}</p></div>
<div class="ft${foes.length === 1 ? ' one' : foes.length === 2 ? ' two' : ''}">${foes.map(f => `<div class="e"><h3>${f.n}</h3><p>${f.l}</p><p class="w">${f.w}</p></div>`).join('')}
<div class="a">${window.S3 && rows.length <= 6 && innerWidth > 900 && innerHeight > 520 ? flat(rows) : `<table><tr><th>내 무기의 관통 범위</th><th>정면</th><th>옆</th><th>뒤</th></tr>${rows.map(([n, ...v]) => `<tr><td>${n}</td>${v.map(PEN).join('')}</tr>`).join('')}</table>`}${note ? `<p class="nt">${note}</p>` : ''}
<div class="bt"><button data-a="garage">기체 조립</button><button class="go" data-a="sortie">출격</button></div></div></div><span class="credit">지도 © OpenStreetMap contributors</span></div>`;
/* 3탄은 판마다 전장이 다름: 배경 그림(v3/scout-1~3.jpg, 굽기 tools/scenes/bake-stages.js)과 기체 빛도 그 판의 시간대로 */
const SCOUT3 = { 판1: { key: [0xfff2dc, 2.7], rim: 1.4, amb: [0xdfe8f0, 1.15] }, 판2: { key: [0xffa864, 2.6], rim: 1.3, amb: [0xe0b8b0, .85] }, 판3: { key: [0xff8a78, 1.9], rim: 2.6, amb: [0x9fb4dc, .75] } };
/* 부산: 빛은 전장의 시간대로 */
const SKY3 = { 아침: { key: [0xffe6c0, 2.7], rim: 1.4, amb: [0xd8e6f4, 1.1] }, 낮: SCOUT3.판1, 노을: SCOUT3.판2, 밤: { key: [0xc8d8ff, 2], rim: 2.4, amb: [0xa8b8e0, .85] } }, lightOf = k => cell(k) ? SKY3[cell(k).weather] : SCOUT3[k];
export const scoutBg = k => cell(k) ? `scout-b${cell(k).no}` : window.S3 && SCOUT3[k] ? `scout-${k.slice(1)}` : 'scout';
export async function scoutScene(be, RA, specs, stage) {
  const root = be.querySelector('.sc'), bg = await load(scoutBg(stage)).catch(() => null); if (!bg || !root.isConnected) return;
  const el = root.querySelector('.bg'); el.appendChild(mix(bg)); await new Promise(r => setTimeout(r, 30)); if (!root.isConnected) return;   // 배경과 글자를 먼저 보여 준 뒤 기체를 그림
  el.replaceChildren(mix(bg, safeShoot(RA, window.S3 && lightOf(stage) ? 'scout3' : 'scout', specs, 'B', [window.S3 && lightOf(stage) || { key: [0xffd8c0, 2.4], rim: 2.2, amb: [0xc4ccff, .8] }])[0]));
}

const DAWN = { key: [0xffc890, 1.5], rim: 3, amb: [0xc8b4c0, .7] };   // 되찾은 서울역의 새벽 빛
const END = { seoul: { h: '서울 탈환', p: '어둑시니가 멈췄습니다. 사람들이 집으로 돌아오고 있습니다.', ai: ['서울을 잃었습니다.', '사람은 또 돌아올 것입니다.', '다음에는 지나갈 수 없습니다.'], next: '부산', more: "점령 AI '보수'는 아직 다른 도시를 장악하고 있습니다. 탈환 작전은 정식판에서 부산부터 이어집니다.", open: "점령 AI '보수'는 아직 다른 도시를 장악하고 있습니다. 작전 지도에서 부산 작전이 열렸습니다." },
  busan: { h: '부산 탈환', p: '이무기가 멈췄습니다. 안개가 걷히고 사람들이 바다로 돌아왔습니다.', ai: ['부산도 잃었습니다.', '사람들이 서로를 찾고 있습니다.', '북쪽 바닷길을 막습니다.'], next: '무르만스크', more: '바닷길이 열렸습니다. 탈환 작전은 정식판에서 무르만스크와 베르겐으로 이어집니다.' } };
let LINES = END.seoul.ai;
/** city = 방금 되찾은 도시, open = 다음 도시(부산)가 체험판에 열려 있음 */
export const endHTML = (why, city = 'seoul', open, tz = '') => { const X = END[city]; LINES = X.ai; return `<div class="sc end"><div class="bg"><canvas width="${W}" height="${H}"></canvas><canvas width="${W}" height="${H}"></canvas></div><div class="dim"></div>
<div class="tt"><h2>${X.h}</h2><p>${X.p}</p>${why}</div>
<div class="ft">${tz}<div class="m">${LINES.map(() => '<span></span>').join('')}</div><div class="n"><b>다음 작전 ${X.next}</b><p>${open && X.open || X.more}</p></div>
<div class="b"><button class="go" data-a="again">${city === 'busan' ? '부산' : '서울'} 작전 다시 하기</button><button data-a="garage">격납고로</button></div></div><span class="credit">지도 © OpenStreetMap contributors</span></div>`; };
/* 7.2초: 점령된 거리 → 정전 → 길 안쪽부터 불이 돌아옴 → 제목 → 보수의 글자 세 줄 → 다음 작전. 아무 곳이나 누르면 끝으로 */
/* story = 엔딩 이야기 장면(story-cut.js)이 끝나는 약속. 있으면 정전과 불빛 회복은 그 장면이 보여 줬으므로, 되찾은 새벽 서울역에 내 팀이 선 그림에서 제목부터 시작 */
export async function endScene(be, RA, specs, story, city) { const sea = city === 'busan';   // 부산: 아침 광안리에 내 팀이 선 그림 하나로(정전 장면 없음)
  const root = be.querySelector('.sc'), $ = q => root.querySelector(q), seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), eo = k => 1 - (1 - k) ** 3;
  const [ca, cb] = root.querySelectorAll('.bg canvas'), ga = ca.getContext('2d'), gb = cb.getContext('2d'), sp = [...root.querySelectorAll('.m span')], ft = $('.ft'), hd = $('.tt'), wy = $('.why'), tz = $('.tz');
  let B = null; const CW = 32, CH = 18, mk = document.createElement('canvas'); mk.width = CW; mk.height = CH; const mg = mk.getContext('2d'), D = []; let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) D.push(Math.hypot((x - 15.5) / 16, (y - 10) / 12) * .95 + rn() * .28);
  let lp = -1; const mask = p => { if (!B || p === lp) return; lp = p; gb.globalCompositeOperation = 'source-over'; gb.clearRect(0, 0, W, H); if (p >= 1) return gb.drawImage(B, 0, 0); if (p <= 0) return;
    const d = mg.createImageData(CW, CH); D.forEach((v, i) => { d.data[i * 4 + 3] = 255 * seg(p * 1.5 - v, 0, .14); }); mg.putImageData(d, 0, 0); gb.imageSmoothingQuality = 'high'; gb.drawImage(mk, 0, 0, W, H); gb.globalCompositeOperation = 'source-in'; gb.drawImage(B, 0, 0); };
  const draw = t => { mask(story || sea ? 1 : seg(t, 1.2, 2.9)); $('.dim').style.opacity = story || sea || t < .7 ? 0 : t < 1.2 ? .62 * seg(t, .7, .8) : .62 * (1 - seg(t, 1.2, 2.2)); $('.bg').style.transform = `scale(${1.05 - .05 * eo(seg(t, 0, 6))})`;
    hd.style.opacity = seg(t, 2.6, 3); $('.tt h2').style.letterSpacing = (1 - eo(seg(t, 2.6, 3.5))) * 14 - 1 + 'px'; $('.tt p').style.opacity = seg(t, 3.1, 3.5); if (wy) wy.style.opacity = seg(t, 3.6, 4); if (tz) tz.style.opacity = seg(t, 6.6, 7.1);
    const f = eo(seg(t, 4.4, 4.8)); ft.style.transform = `translateY(${(1 - f) * 102}%)`; ft.style.visibility = f ? '' : 'hidden'; LINES.forEach((x, i) => { sp[i].textContent = x.slice(0, Math.round(x.length * seg(t, 4.8 + i * .55, 5.2 + i * .55))); });
    $('.n').style.opacity = $('.b').style.opacity = seg(t, 6.4, 6.8); $('.b').style.visibility = t < 6.4 ? 'hidden' : ''; };
  draw(0); const [A0, B0] = await Promise.all(sea ? [load('scout-b1'), load('scout-b1')] : story ? [load('story/end-bg'), load('story/end-bg')] : [load('end-before'), load('end-after')]).catch(() => []); if (!root.isConnected) return;
  let t0 = null; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (A0) { const [a, b] = safeShoot(RA, sea ? 'scout3' : 'end', specs, 'A', sea ? [SKY3.아침, SKY3.아침] : story ? [DAWN, DAWN] : [{ key: [0xcfe0ff, 1.1], rim: 2, amb: [0x9fb0e0, .6] }, { key: [0xffd9a8, 2], rim: 2.4, amb: [0xffeedd, .8] }]); B = mix(B0, b); ga.drawImage(mix(A0, a), 0, 0); }
  if (story) { await story; if (!root.isConnected) return; }
  let skip = calm || !A0; root.addEventListener('pointerdown', () => { skip = true; }, { once: true });
  const loop = now => { if (!root.isConnected) return; if (t0 == null) t0 = now - (story || sea ? 2500 : 0); const t = skip ? 7.2 : (now - t0) / 1000; draw(t); if (t < 7.2) requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}
