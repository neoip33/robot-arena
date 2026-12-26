/* 월드맵: 보수 점령지 작전 지도 — 2026-12-23, 윤호 기준 그림과 "로비 · 월드맵 UI 개편 지시문" 2번
     createWorldMap({ el, done, next(다음 판 이름, 없어도 됨), onSortie(id), onMenu(id) }) → { ready, pick, reclaim, set, view, step, pause, dispose }
   도시 순서·보스는 docs/CITIES.md, 보상은 docs/CAMPAIGN-FULL.md 4장. 게임과는 flow.js가 이음(여기서는 onSortie·onMenu로 넘겨주기만 함).
   땅·국경 모양은 Natural Earth, 산맥은 AWS Terrain Tiles로 미리 구운 그림(tools/world-map/, 출처 docs/CREDITS.md) */
import * as THREE from 'three';
import { createHolo, squadNames } from './world-holo.js';
import { hudMenu } from './hud-menu.js';
const HERE = new URL('.', import.meta.url).href;
/* need: 이 도시들을 모두 되찾아야 열림. icon: 지도를 다 볼 때 겹치지 않게 표시를 실제 자리에서 떼어 놓는 거리(px, 확대하면 0). label: 표시에서 이름까지
   강철 돔은 실제 위치가 없는 가상 경기장이라 자리는 제안값 */
import { STAGE } from './stage-text.js';
import { BUSAN, CELLS } from './busan-trial.js';
import { TEASE } from './tease.js';
const full = c => TEASE && !BUSAN && c.id === 'busan';   // 체험판에서 다음 도시: 자물쇠와 '정식판'으로 보이고 못 들어감. 끄기 &off=tease
export const CITIES = [
  { id: 'seoul', name: '서울', lon: 126.98, lat: 37.57, icon: [-38, -30], label: [40, -54], need: [], play: true, boss: '어둑시니', sub: '어둠 속에서 몸집을 키우는 요괴', goal: '어둑시니를 부수고 도심 되찾기', stages: Object.values(STAGE).join(', '), threat: ['높음', '키 14m, 정면 장갑이 아주 두꺼움'], gain: '스테이지 승리마다 보급 1개 선택' },
  { id: 'busan', name: '부산', lon: 129.08, lat: 35.18, icon: [4, 50], label: [38, 2], need: ['seoul'], boss: '이무기', sub: '용이 되지 못하고 물속에 숨은 뱀', goal: '항구를 되찾고 바닷길 열기', threat: ['높음', '지지대를 박고 먼 거리에서 포격'], ...(BUSAN ? { play: true, stages: `${CELLS.부산1.name}에서 ${CELLS.부산10.name}까지 10개 스테이지`, gain: '스테이지 승리마다 보급 1개 선택' } : { stages: '약 50분', box: '2.5~3.5성' }) },
  { id: 'murmansk', name: '무르만스크', lon: 33.08, lat: 68.97, label: [34, -44], need: ['busan'], boss: '즈메이', sub: '머리 셋 달린 용', goal: '얼어붙은 북방 조선소 되찾기', threat: ['매우 높음', '무기 3문 동시 사격'], box: '3~4성' },
  { id: 'bergen', name: '베르겐', lon: 5.32, lat: 60.39, label: [-30, 36], need: ['busan'], boss: '드라우그', sub: '바다에서 돌아오는 뱃사람', goal: '피오르의 나무 부두 되찾기', threat: ['매우 높음', '피해를 견디며 돌진'], box: '3~4성' },
  { id: 'dome', name: '강철 돔', lon: 68, lat: 47.5, label: [34, -14], need: ['murmansk', 'bergen'], boss: '마루', sub: '인류를 배신한 정비감독', goal: '마루의 에이스 기체 꺾기', threat: ['극도로 높음', '에이스 기체 1대의 성능이 압도적'], box: '3.5~4.5성' },
  { id: 'tokyo', name: '도쿄', lon: 139.69, lat: 35.69, icon: [16, -2], label: [36, -20], need: ['dome'], boss: '가마이타치', sub: '셋이 한 조로 움직이는 바람의 요괴', goal: '고가도로 아래 교차로 되찾기', threat: ['극도로 높음', '측면으로 파고들어 연속 공격'], box: '3.5~4.5성' }];
const ROUTES = [['seoul', 'busan', .5], ['busan', 'murmansk', -.14], ['murmansk', 'bergen', .3], ['bergen', 'dome', -.16], ['dome', 'tokyo', .26]];   // 무르만스크와 베르겐은 순서를 바꿔 가도 됨
const NAMES = [['바렌츠해', 30, 75.3], ['랍테프해', 126, 75.6], ['오호츠크해', 148, 55], ['동해', 134.6, 40.2], ['아라비아해', 63, 15], ['벵골만', 88, 14], ['지중해', 18, 35], ['남중국해', 113.5, 14], ['몽골', 103, 46.6, 1], ['인도', 78, 22, 1], ['중국', 101, 34.5, 1], ['러시아', 96, 62, 1]];
const WORD = { done: '탈환', open: '작전 중', lock: 'AI 점령', full: '정식판' }, COL = { done: '#5fe0d0', open: '#f2b134', lock: '#e5533d', full: '#f2b134' };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const Y = lat => 138.3 * Math.tan(lat * Math.PI / 360), LAT = y => Math.atan(y / 138.3) * 360 / Math.PI;   // 갈 입체도법. 가로 1 = 경도 1도
const X0 = -33.75, X1 = 191.25, Y1 = Y(82), Y0 = Y(-30), eun = s => s + ((s.charCodeAt(s.length - 1) - 0xAC00) % 28 ? '은' : '는'), eul = s => s + ((s.charCodeAt(s.length - 1) - 0xAC00) % 28 ? '을' : '를');
const I = (b, v = 24) => `<svg viewBox="0 0 ${v} ${v}" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${b}</svg>`;
const LOCK = '<rect x="7.5" y="11" width="9" height="7" rx="1" fill="currentColor" stroke="none"/><path d="M9.3 11V8.9a2.7 2.7 0 0 1 5.4 0V11"/>', SHIELD = '<path d="M12 3.5 19 6v5.6c0 4.3-2.9 7.3-7 8.9-4.1-1.6-7-4.6-7-8.9V6z"/>', TARGET = '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4"/>';
const RING = { // 72×72 안에 그린 도시 표시
  done: '<g stroke-width="2.4"><path fill="rgba(95,224,208,.26)" d="M36 17 52 22.500v12.300C52 45 45.600 51.600 36 55.500 26.400 51.600 20 45 20 34.800V22.500z"/></g><path fill="currentColor" stroke="none" d="M36 24.500 45.500 28v7.200c0 5.900-3.700 9.800-9.500 12.400-5.800-2.600-9.500-6.500-9.500-12.400V28z"/><circle cx="36" cy="36" r="27" stroke-opacity=".35" stroke-dasharray="30 12"/>',
  open: '<circle class="pl" cx="36" cy="36" r="30" stroke-width="2"/><circle cx="36" cy="36" r="16" stroke-width="2.6"/><circle cx="36" cy="36" r="8.500" fill="#ffd36e" stroke="none"/><g class="sp" stroke-width="2"><circle cx="36" cy="36" r="25" stroke-dasharray="27 12.270"/><path d="M36 5v8M36 59v8M5 36h8M59 36h8"/></g>',
  lock: '<circle cx="36" cy="36" r="17" stroke-width="2.200" fill="rgba(229,83,61,.20)"/><g class="sp" stroke-width="1.800"><circle cx="36" cy="36" r="23.500" stroke-dasharray="37 12.220"/></g><g class="sp r" stroke-width="1.200" stroke-opacity=".7"><circle cx="36" cy="36" r="30" stroke-dasharray="20 11.400"/></g><g transform="translate(21.600 20.500) scale(1.200)" stroke="#ff9d8c" color="#ff9d8c">' + LOCK + '</g>' };
RING.full = '<circle cx="36" cy="36" r="19" stroke-width="2.600" fill="rgba(10,20,34,.82)"/><circle cx="36" cy="36" r="27" stroke-opacity=".45" stroke-dasharray="30 12"/><g transform="translate(18 16.500) scale(1.500)">' + LOCK + '</g>';

export function createWorldMap(opt = {}) {
  const host = opt.el || document.body, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!document.getElementById('wmap-css')) document.head.append(Object.assign(document.createElement('link'), { id: 'wmap-css', rel: 'stylesheet', href: HERE + 'world-map.css' }));
  const root = document.createElement('div'); root.className = 'wmap';
  root.innerHTML = `<canvas class="wm-cv" aria-label="작전 지도. 끌어서 옮기고 휠로 확대"></canvas><div class="wm-vg"></div><svg class="wm-ov" aria-hidden="true"></svg><div class="wm-names" aria-hidden="true"></div><div class="wm-mks"></div>
<div class="wm-bot"><div class="wm-pos">${I('<path d="M4 20 10 14M8 9l7 7M14 4l6 6-3 3-6-6zM5 12l3-3 7 7-3 3z"/>')}<div><b>유라시아 작전 구역</b><span></span></div></div><div class="wm-zm"><button data-z="1" aria-label="확대">＋</button><button data-z="-1" aria-label="축소">－</button><button data-z="0">전체 보기</button></div></div>
<header class="wm-top"><div class="wm-id">${I('<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>')}<div><h1>작전 지도</h1><p>AI 점령지 탈환</p></div></div><div class="wm-cnt"></div><div class="wm-ph"><svg viewBox="0 0 348 48" preserveAspectRatio="none"><path d="M0 0h348l-34 47H34z" fill="#12293b" stroke="#47748a"/><path d="M-14 0l32 45M362 0l-32 45" stroke="#2b4a5e" fill="none" stroke-width="3"/></svg><b></b><div class="wm-bar"></div></div></header>
<section class="wm-pn" aria-label="작전 브리핑"></section><div class="wm-win"><b></b></div><div class="wm-msg" role="status"></div><div class="wm-out"></div><div class="wm-ld">작전 지도를 펼치는 중…</div>
<div class="wm-turn">${I('<rect x="4" y="2.500" width="8" height="14" rx="1.500" stroke-opacity=".45"/><rect x="7" y="13" width="14" height="8" rx="1.500" fill="#0a1422"/><path d="M15 4.500a5 5 0 0 1 4.500 5M17.500 8l2 2 2-2" stroke-width="1.300"/>')}<span>폰을 가로로 돌려 주세요</span></div>`;
  host.append(root); const $ = s => root.querySelector(s), cv = $('.wm-cv'), ov = $('.wm-ov'), pn = $('.wm-pn'), by = id => CITIES.find(c => c.id === id);
  const st = { done: new Set(opt.done || []), pick: null, t: 0, paused: false, dead: false, built: false };
  const stateOf = c => st.done.has(c.id) ? 'done' : c.need.every(n => st.done.has(n)) ? 'open' : 'lock', look = c => full(c) ? 'full' : stateOf(c), now = () => CITIES.find(c => stateOf(c) === 'open') || CITIES[CITIES.length - 1];

  /* ── 지도 그리기 ── */
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('.wm-ld').textContent = '이 기기에서는 작전 지도를 표시할 수 없습니다. 크롬이나 엣지 최신판에서 열어 주세요.'; const p = Promise.reject(e); p.catch(() => {}); return { ready: p, dispose() { root.remove(); } }; }
  R.outputColorSpace = THREE.LinearSRGBColorSpace;   // 구운 그림 색을 그대로 씀
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10), U = { uT: { value: 0 }, uPx: { value: .2 }, uMap: { value: null }, uC: { value: CITIES.map(() => new THREE.Vector4()) }, uK: { value: CITIES.map(() => new THREE.Vector3()) }, uW: { value: new THREE.Vector4(0, 0, 0, 0) }, uIn: { value: 0 } };
  const lineMat = (rgb, a) => new THREE.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { uIn: U.uIn, uA: { value: a }, uRGB: { value: new THREE.Color().setRGB(...rgb) } }, vertexShader: 'varying float x;void main(){x=position.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float x;uniform float uA,uIn;uniform vec3 uRGB;void main(){gl_FragColor=vec4(uRGB,uA*uIn*(1.-smoothstep(178.,190.,x)));}' });
  function build(land, borders, tex) {
    tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; U.uMap.value = tex;
    const g = new THREE.PlaneGeometry(1200, 900); scene.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ depthTest: false, uniforms: U, vertexShader: 'varying vec2 p;void main(){p=(modelMatrix*vec4(position,1.)).xy;gl_Position=projectionMatrix*viewMatrix*vec4(p,0.,1.);}', fragmentShader: `
      varying vec2 p;uniform sampler2D uMap;uniform float uT,uPx,uIn;uniform vec4 uC[${CITIES.length}],uW;uniform vec3 uK[${CITIES.length}];
      float ln(float v,float s){float d=abs(fract(v/s+.5)-.5)*s;return 1.-smoothstep(uPx*.4,uPx*1.25,d);}
      void main(){vec2 q=vec2((p.x-(${X0}))/${(X1 - X0).toFixed(1)},(p.y-(${Y0.toFixed(4)}))/${(Y1 - Y0).toFixed(4)});vec3 sea=vec3(.043,.090,.135),c=texture2D(uMap,clamp(q,.001,.999)).rgb;
        float e=smoothstep(1.,.955,q.x)*smoothstep(0.,.02,q.x)*smoothstep(0.,.05,q.y)*smoothstep(1.,.96,q.y);c=mix(sea,c,e);
        float maj=max(ln(p.x,10.),ln(p.y,10.));c+=vec3(.16,.42,.47)*maj*.085;
        float cr=step(abs(fract(p.x/10.+.5)-.5)*10.,uPx*5.)*step(abs(fract(p.y/10.+.5)-.5)*10.,uPx*5.);c+=vec3(.3,.7,.75)*maj*cr*.20;
        float fine=max(ln(p.x,1.25),ln(p.y,1.25))*smoothstep(.5,.1,uPx);
        for(int i=0;i<${CITIES.length};i++){float d=length(p-uC[i].xy)/uC[i].z,h=exp(-d*d*2.6)*uC[i].w,b=.88+.12*sin(uT*1.7+float(i)*2.);vec3 k=uK[i];c=mix(c,c*(vec3(.42)+k*.9),h*.75);c+=k*h*b*(.13+fine*.30);}
        float a=length(p-uW.xy)-uW.z;c+=vec3(.37,.88,.82)*(exp(-a*a*1.2)*.9+exp(min(a,0.)*.22)*step(a,0.)*.22)*uW.w;
        float s=fract(uT*.045)*320.-70.,sw=p.x-s;c+=vec3(.25,.65,.68)*exp(min(sw,0.)*.16)*step(sw,0.)*.045;
        c*=mix(.0,1.,uIn);gl_FragColor=vec4(c,1.);}` })));
    const seg = (J, m, o) => { const P = []; for (const r of J.rings) { let x = 0, y = 0, l = null; const pts = []; for (let i = 0; i < r.length; i += 2) pts.push([(x += r[i]) / J.q, (y += r[i + 1]) / J.q]); const sh = pts.every(p => p[0] < -160) ? 360 : 0; for (const [a, b] of pts) { const n = [a + sh, Y(Math.max(-60, b))]; if (l && !(Math.abs(Math.abs(a) - 180) < .02 && Math.abs(Math.abs(l[2]) - 180) < .02)) P.push(l[0], l[1], 0, n[0], n[1], 0); l = [n[0], n[1], a]; } } const k = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), m); k.frustumCulled = false; k.renderOrder = o; scene.add(k); };
    seg(borders, lineMat([.74, .80, .82], .5), 1); seg(land, lineMat([.62, .82, .84], .62), 2); st.built = true;
  }

  /* ── 보는 자리: s = 경도 1도의 화면 길이(px) ── */
  const menu = hudMenu({ el: root, active: 'map', ...(opt.locked ? { locked: opt.locked } : {}), onPick(id) { if (id !== 'map' && !(opt.onMenu && opt.onMenu(id))) say({ supply: '보급은 정식판에서 열립니다', versus: '대전은 정식판에서 열립니다' }[id] || '준비 중입니다'); } });
  let W = 1, H = 1, small = false, L = { l: 90, r: 310, t: 56, b: 46 }; const v = { x: 72, y: 60, s: 5 }; let fly = null, drag = null, wave = null, fx = null, msgT = 0, moved = false;
  const css = n => parseFloat(getComputedStyle(root).getPropertyValue(n)) || 0;
  function fit() { const lk = small ? .62 : 1, s = Math.max((W - L.l - L.r - (small ? 34 + 108 : L.t > 60 ? 70 + 212 : 62 + 168)) / 134.4, (H - L.t) / (Y(80) - Y(-28))), left = L.l + (small ? 30 : 60); const top = small ? L.t + 44 : L.t + H * .135; return { x: 5.3 + (W / 2 - left) / s, y: Y(68.97) - (H / 2 - top) / s, s }; }
  const bound = o => { const f = fit(); o.s = cl(o.s, f.s, Math.max(f.s * 1.5, 30)); o.x = cl(o.x, Math.min(f.x, X0 + 10 + W / 2 / o.s), 168 - (W / 2 - L.r) / o.s + (f.s / o.s) * 0); if (o.s <= f.s * 1.001) o.x = f.x; o.y = o.s <= f.s * 1.001 ? f.y : cl(o.y, Y(-25) + H / 2 / o.s, Math.max(f.y, Y(82) - (H / 2 - L.t) / o.s)); return o; };
  const go = (to, sec) => { fly = { a: { ...v }, b: bound({ ...to }), t: 0, T: still ? .01 : sec }; };
  const near = (c, s) => ({ x: c.lon + (L.r - L.l) / 2 / s, y: Y(c.lat) - (L.t - L.b) / 2 / s * -1, s });
  function resize() { W = root.clientWidth || 1; H = root.clientHeight || 1; small = css('--top') < 50; const mw = menu.offsetWidth; root.style.setProperty('--menu', mw + 'px'); L = { l: mw, r: css('--pw') || pn.offsetWidth, t: css('--top'), b: css('--bot') }; L.r = pn.offsetWidth + 26; const pr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (W * H))); R.setPixelRatio(pr); R.setSize(W, H, false); ov.setAttribute('viewBox', `0 0 ${W} ${H}`); if (!moved || fly) { fly = null; Object.assign(v, fit()); } else bound(v); sizeFig(); st.dirty = true; }

  /* ── 도시 표시 ── */
  const mk = new Map(), rt = [], S = (n, o, to = ov) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in o) e.setAttribute(k, o[k]); to.append(e); return e; };
  function marks() {
    ov.textContent = $('.wm-mks').textContent = $('.wm-names').textContent = ''; mk.clear(); rt.length = 0;
    const act = CITIES.filter(c => stateOf(c) === 'open'); for (const c of act.slice(0, 1)) for (const km of [500, 1000, 2000]) rt.push({ ring: km, c, e: S('path', { class: 'rg' }) });
    for (const [a, b, k] of ROUTES) { const s = st.done.has(b) && st.done.has(a) ? 'done' : stateOf(by(b)) === 'open' ? 'open' : 'lock'; rt.push({ a: by(a), b: by(b), k, e: S('path', { class: 'rt ' + s }) }); }
    for (const [n, x, y, land] of NAMES) { const e = document.createElement('div'); e.className = 'wm-geo' + (land ? ' land' : ''); e.textContent = n; $('.wm-names').append(e); rt.push({ geo: e, x, y: Y(y), w: 0 }); }
    for (const c of CITIES) { const s = look(c), e = document.createElement('div'); e.className = `wm-mk ${stateOf(c)}${s === 'full' ? ' full' : ''}`; e.innerHTML = `<button class="ic" aria-label="${c.name} ${WORD[s]}"><svg viewBox="0 0 72 72" fill="none" stroke="currentColor">${RING[s]}</svg></button><div class="wm-lb"><b>${c.name}</b><span>${WORD[s]}</span></div>`; e.querySelector('button').onclick = () => pick(c.id); $('.wm-mks').append(e);
      mk.set(c.id, { c, e, lb: e.querySelector('.wm-lb'), ln: S('path', { stroke: COL[s], 'stroke-width': 1.5 }), dot: S('circle', { r: small ? 2.4 : 3.2, fill: COL[s] }), tick: S('path', { stroke: COL[s], 'stroke-opacity': .9, 'stroke-width': 1.2 }) }); }
    CITIES.forEach((c, i) => { const s = stateOf(c); U.uC.value[i].set(c.lon, Y(c.lat), s === 'lock' ? (c.id === 'tokyo' ? 6.5 : 10) : s === 'open' ? 5 : 5, s === 'lock' ? 1 : .8); const k = new THREE.Color(COL[s]).convertLinearToSRGB(); U.uK.value[i].set(k.r, k.g, k.b); });
    const n = { done: 0, open: 0, lock: 0 }; for (const c of CITIES) n[full(c) ? 'lock' : stateOf(c)]++; const cur = now(), ph = CITIES.indexOf(cur) + 1;
    $('.wm-cnt').innerHTML = [['done', SHIELD], ['open', TARGET], ['lock', LOCK]].map(([k, d]) => `<div style="color:${COL[k]}" title="${WORD[k]}">${I(d)}<span>${k === 'lock' ? 'AI 점령' : WORD[k]}<b>${n[k]}곳</b></span></div>`).join('');
    $('.wm-ph b').textContent = n.lock + n.open ? `${ph}단계: ${cur.name} 탈환 작전${full(cur) ? '(정식판)' : ''}` : '모든 도시 탈환'; $('.wm-bar').innerHTML = CITIES.map(c => `<i class="${stateOf(c)}"></i>`).join(''); st.dirty = true;
  }
  const sx = x => (x - v.x) * v.s + W / 2, sy = y => H / 2 - (y - v.y) * v.s, at = c => { const f = fit().s, k = (small ? .62 : L.t > 60 ? 1.2 : 1) * (1 - sm(f * 1.15, f * 3.2, v.s)), o = c.icon || [0, 0]; return [sx(c.lon) + o[0] * k, sy(Y(c.lat)) + o[1] * k]; };
  function layout() {
    const k = small ? .62 : L.t > 60 ? 1.15 : 1;
    for (const m of mk.values()) { const [x, y] = at(m.c), px = sx(m.c.lon), py = sy(Y(m.c.lat)), d = Math.hypot(px - x, py - y), r = 18 * k; m.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; m.ln.setAttribute('d', d > r + 4 ? `M${x + (px - x) / d * r} ${y + (py - y) / d * r}L${px} ${py}` : ''); m.dot.setAttribute('cx', px); m.dot.setAttribute('cy', py); m.dot.style.opacity = d > r ? 1 : 0;
      const lx = m.c.label[0] * k, ly = m.c.label[1] * k; m.lb.style.left = lx + 'px'; m.lb.style.top = ly + 'px'; const big = m.e.classList.contains('open'), cy = ly + (big ? 15 : 12) * k; m.tick.setAttribute('d', Math.abs(cy) > 14 ? `M${x + Math.sign(lx) * 15 * k} ${y + Math.sign(cy) * 17 * k}L${x + lx - 12 * k} ${y + cy}h${8 * k}` : ''); }
    for (const q of rt) {
      if (q.geo) { q.w ||= q.geo.offsetWidth; q.geo.style.transform = `translate(${(sx(q.x) - q.w / 2).toFixed(1)}px,${(sy(q.y) - 8).toFixed(1)}px)`; continue; }
      if (q.ring) { const r = q.ring / 111.2; let d = ''; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, la = q.c.lat + r * Math.sin(a), lo = q.c.lon + r * Math.cos(a) / Math.cos(la * Math.PI / 180); d += (i ? 'L' : 'M') + sx(lo).toFixed(1) + ' ' + sy(Y(la)).toFixed(1); } q.e.setAttribute('d', d); continue; }
      const [ax, ay] = at(q.a), [bx, by_] = at(q.b), dx = bx - ax, dy = by_ - ay, D = Math.hypot(dx, dy) || 1, r = 25 * k, mx = (ax + bx) / 2 - dy * q.k, my = (ay + by_) / 2 + dx * q.k, cut = (x, y) => { const e = Math.hypot(mx - x, my - y) || 1; return [x + (mx - x) / e * Math.min(r, D * .3), y + (my - y) / e * Math.min(r, D * .3)]; }, p = cut(ax, ay), z = cut(bx, by_); q.e.setAttribute('d', `M${p[0].toFixed(1)} ${p[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${z[0].toFixed(1)} ${z[1].toFixed(1)}`);
    }
  }

  /* ── 브리핑 ── */
  let holo = null, bosses = null, squad = null, fig = null;
  const why = c => { const l = c.need.filter(n => !st.done.has(n)).map(n => by(n).name); return `${l.slice(0, -1).map(n => n + '와 ').join('')}${eul(l[l.length - 1])} 되찾으면 열립니다`; };
  const nextOf = c => opt.next && typeof opt.next === 'object' ? opt.next[c.id] : opt.next, GUN = { seoul: ['궤도포', '미사일 발사구'], busan: ['해안포', '쌍열포'] };   // next = 다음 스테이지 이름(도시마다 다르면 { seoul, busan })
  function brief(c) {
    const s = stateOf(c), F = full(c), go_ = F ? [0, `${eun(c.name)} 정식판에서 열립니다`] : s === 'lock' ? [0, why(c)] : c.play ? [1, (s === 'done' ? '다시 투입' : '작전 투입') + (nextOf(c) ? `<small>${nextOf(c)}</small>` : '')] : [0, `${eun(c.name)} 정식판에서 이어집니다`], ns = c.lat >= 0 ? '북위' : '남위';
    pn.className = 'wm-pn ' + (F ? 'full' : s); pn.innerHTML = `<div class="hd">작전 브리핑</div><h2>목표: ${c.name}</h2><p class="xy">${WORD[look(c)]}${c.id === 'dome' ? '' : `, ${ns} ${c.lat.toFixed(1)}° 동경 ${c.lon.toFixed(1)}°`}</p>
<div class="wm-fig">${c.play || F ? `<canvas></canvas><svg><path stroke="#f2b134" fill="none"/><path stroke="#f2b134" fill="none"/></svg><em class="c0">${GUN[c.id][0]}</em><em class="c1">${GUN[c.id][1]}</em>` : '<div class="no">보스 정보 없음</div>'}</div>
<dl><div><dt>보스</dt><dd><em>${c.boss}</em> <small>${c.sub}</small></dd></div><div><dt>작전 목표</dt><dd>${c.goal}${c.stages ? `<br class="ds"><small class="ds">${c.stages}</small>` : ''}</dd></div><div class="ds"><dt>위협 수준</dt><dd><em>${c.threat[0]}</em> <small>${c.threat[1]}</small></dd></div>
<div><dt>예상 보상</dt><dd class="rw">${I(c.gain ? '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 8v8M8 12h8"/>' : '<path d="M3 9h18v11H3zM5 4h14l2 5H3zM12 9v5"/>')}<span>${c.gain || '보스 상자 ' + c.box}</span></dd></div><div><dt>출격 편성</dt><dd class="wm-sq">${squadNames().map(n => `<figure><canvas></canvas><figcaption title="${n}">${n}</figcaption></figure>`).join('')}</dd></div></dl><button class="wm-go"${go_[0] ? '' : ' disabled'}>${go_[1]}</button>`;
    const go_b = pn.querySelector('.wm-go'); go_b.onclick = () => sortie(c); const td = go_[0] && opt.tod && opt.tod(document, c.id); if (td) go_b.before(td); fig = pn.querySelector('.wm-fig canvas'); sizeFig(); squadDraw(); if (F) nextBoss();
  }
  const nextBoss = () => { if (bosses && !bosses.busan && !nextBoss.on) { nextBoss.on = 1; holo.boss('imugi').then(b => { bosses.busan = b; }).catch(e => { nextBoss.on = 0; console.warn('도면 모델을 못 불러옴', e); }); } };   // 부산을 골랐을 때만 받음
  function sizeFig() { const d = Math.min(devicePixelRatio || 1, 2); if (fig) { fig.width = Math.round(fig.clientWidth * d); fig.height = Math.round(fig.clientHeight * d); } for (const c of pn.querySelectorAll('.wm-sq canvas')) { c.width = Math.round(c.clientWidth * d); c.height = Math.round(c.clientHeight * d); } if (squad) squadDraw(); }
  function squadDraw() { if (squad) pn.querySelectorAll('.wm-sq canvas').forEach((c, i) => holo.draw(squad[i].g, c, -.5, .9, .5, .12)); }
  const pa = new THREE.Vector3(), pb = new THREE.Vector3();
  function figDraw() {
    const boss = bosses && bosses[st.pick]; if (!fig || !boss || !fig.width) return; holo.uT.value = st.t; const pj = holo.draw(boss, fig, -.42 + (still ? 0 : Math.sin(st.t * .5) * .3), 1.06, .52), w = fig.clientWidth, h = fig.clientHeight, ls = fig.parentNode.querySelectorAll('svg path'), [r, l] = boss.userData.weps; if (!pj) return;
    const a = pj(pa.copy(r.position).add(new THREE.Vector3(-.3, .2, 1.6))), b = pj(pb.copy(l.position).add(new THREE.Vector3(.45, .9, .5))); ls[0].setAttribute('d', `M8 ${small ? 21 : 24}h34L${(a[0] * w).toFixed(1)} ${(a[1] * h).toFixed(1)}`); ls[1].setAttribute('d', `M${w - 8} ${small ? 21 : 24}h-66L${(b[0] * w).toFixed(1)} ${(b[1] * h).toFixed(1)}`);
  }

  /* ── 조작 ── */
  const say = t => { const m = $('.wm-msg'); m.textContent = t; m.classList.add('on'); msgT = 2.6; };
  function pick(id) { const c = by(id); if (!c || fx || !st.built) return; st.pick = id; for (const [k, m] of mk) m.e.classList.toggle('sel', k === id); brief(c); if (v.s > fit().s * 1.3) go(near(c, v.s), .7); }
  function sortie(c) { if (st.leaving) return; st.leaving = true; $('.wm-out').classList.add('on'); setTimeout(() => { opt.onSortie && opt.onSortie(c.id); st.leaving = false; }, still ? 0 : 420); }
  /* 되찾는 장면: 도시로 다가감 → 붉은 점령이 걷히고 청록이 퍼짐 → 물러나며 다음 작전지로 */
  function reclaim(id = 'seoul') { const c = by(id); if (!st.built || fx || !c || st.done.has(id)) return; fx = { c, t: 0 }; moved = true; root.classList.add('fx'); go(near(c, Math.max(20, fit().s * 3.2)), 1.5); }
  function runFx(dt) { const f = fx, t = (f.t += dt) - 1.6, w = $('.wm-win'); if (t > 0 && !f.a) { f.a = 1; st.done.add(f.c.id); marks(); w.firstChild.textContent = f.c.name + ' 탈환'; w.classList.add('on'); wave = { c: f.c, t: 0 }; } if (t > 2.4 && !f.b) { f.b = 1; w.classList.remove('on'); moved = false; go(fit(), 1.6); } if (t > 4) { fx = null; root.classList.remove('fx'); pick(now().id); opt.onReclaimed && opt.onReclaimed(f.c.id); } }
  const offs = [], on = (e, n, f, o) => { e.addEventListener(n, f, o); offs.push(() => e.removeEventListener(n, f, o)); };
  const zoom = (k, x = (L.l + W - L.r) / 2, y = H / 2) => { if (fx) return; const s = cl(v.s * k, fit().s, 30), gx = v.x + (x - W / 2) / v.s, gy = v.y - (y - H / 2) / v.s; moved = s > fit().s * 1.001; fly = null; Object.assign(v, bound({ x: gx - (x - W / 2) / s, y: gy + (y - H / 2) / s, s })); st.dirty = true; };
  const pts = new Map(); let pin = 0;
  on(cv, 'pointerdown', e => { if (fx) return; cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = 1; pin = 0; fly = null; cv.classList.add('drag'); });
  on(cv, 'pointermove', e => { const r = cv.getBoundingClientRect(), lo = v.x + (e.clientX - r.left - W / 2) / v.s, la = LAT(v.y - (e.clientY - r.top - H / 2) / v.s); if (!small) $('.wm-pos span').textContent = `${la >= 0 ? '북위' : '남위'} ${Math.abs(la).toFixed(1)}° ${lo > 180 ? `서경 ${(360 - lo).toFixed(1)}` : lo < 0 ? `서경 ${(-lo).toFixed(1)}` : `동경 ${lo.toFixed(1)}`}°`;
    const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pin) zoom(d / pin, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pin = d; return; } v.x -= dx / v.s; v.y += dy / v.s; moved = true; bound(v); st.dirty = true; });
  const up = e => { pts.delete(e.pointerId); pin = 0; if (!pts.size) { drag = null; cv.classList.remove('drag'); } }; on(cv, 'pointerup', up); on(cv, 'pointercancel', up);
  on(root, 'wheel', e => { if (e.target.closest('.wm-pn')) return; e.preventDefault(); const r = cv.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * .0013), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  root.querySelectorAll('[data-z]').forEach(b => { b.onclick = () => { if (fx) return; const z = +b.dataset.z; if (!z) { moved = false; go(fit(), .7); return; } const s = v.s * (z > 0 ? 1.7 : 1 / 1.7), c = by(st.pick) || now(); if (s <= fit().s) { moved = false; go(fit(), .5); } else { moved = true; go(v.s < fit().s * 1.2 ? near(c, s) : { x: v.x, y: v.y, s }, .5); } }; });
  const ro = new ResizeObserver(() => { if (st.built) resize(); }); ro.observe(root);

  /* ── 매 장 ── */
  function step(dt) {
    st.t += dt; U.uT.value = still ? 0 : st.t; U.uIn.value = still ? 1 : sm(0, .9, st.t); if (msgT > 0 && (msgT -= dt) <= 0) $('.wm-msg').classList.remove('on');
    if (fly) { const f = fly; f.t += dt; const u = ease(cl(f.t / f.T)), s = Math.exp(mix(Math.log(f.a.s), Math.log(f.b.s), u)), k = Math.abs(f.b.s - f.a.s) < .01 ? u : (1 / f.a.s - 1 / s) / (1 / f.a.s - 1 / f.b.s); v.s = s; v.x = mix(f.a.x, f.b.x, k); v.y = mix(f.a.y, f.b.y, k); if (f.t >= f.T) fly = null; st.dirty = true; }
    if (fx) runFx(dt); if (wave) { wave.t += dt; U.uW.value.set(wave.c.lon, Y(wave.c.lat), wave.t * 9, 1 - sm(.8, 2.6, wave.t)); if (wave.t > 2.6) wave = null; }
    cam.left = -W / 2 / v.s; cam.right = W / 2 / v.s; cam.top = H / 2 / v.s; cam.bottom = -H / 2 / v.s; cam.position.set(v.x, v.y, 0); cam.updateProjectionMatrix(); U.uPx.value = 1 / v.s; if (st.dirty) { layout(); st.dirty = false; } R.render(scene, cam); figDraw();
  }
  let last = 0, raf = 0; const loop = t => { raf = requestAnimationFrame(loop); if (st.paused) { last = t; return; } const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (H > W && W <= 700) return; step(dt); };
  const J = f => fetch(HERE + 'world-map/' + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
  const cssOk = new Promise(r => { const l = document.getElementById('wmap-css'); if (l.sheet) r(); else { l.addEventListener('load', r); l.addEventListener('error', r); } });
  const ready = (async () => {
    const [land, borders, tex] = await Promise.all([J('land.json'), J('borders.json'), new THREE.TextureLoader().loadAsync(HERE + 'world-map/relief.webp'), cssOk, document.fonts ? Promise.race([Promise.all(["600 19px 'IBM Plex Sans KR'", "14px 'IBM Plex Sans KR'", '20px Orbit'].map(f => document.fonts.load(f, '서울'))).catch(() => {}), new Promise(r => setTimeout(r, 1500))]) : 0]);
    if (st.dead) return; build(land, borders, tex); $('.wm-pos span').textContent = '마우스를 올리면 좌표 표시'; marks(); st.pick = now().id; brief(now()); mk.get(st.pick).e.classList.add('sel'); resize(); step(.001); $('.wm-ld').classList.add('off'); raf = requestAnimationFrame(loop);
    api.models = (async () => { holo = createHolo(); const [seoul, busan, team] = await Promise.all([holo.boss(), BUSAN ? holo.boss('imugi') : null, holo.squad()]); bosses = { seoul, busan }; squad = team; squadDraw(); if (full(by(st.pick))) nextBoss(); })().catch(e => console.warn('도면 모델을 못 불러옴', e));   // 없어도 지도는 그대로 씀
  })();
  ready.catch(e => { console.error(e); $('.wm-ld').textContent = '작전 지도를 불러오지 못했습니다. 새로 고침해 주세요.'; });
  const api = { ready, pick, reclaim, step, pause: p => { st.paused = p; }, stateOf: id => stateOf(by(id)), get view() { return { ...v, fit: fit().s, pick: st.pick, busy: !!(fly || fx), done: [...st.done], models: !!(bosses && squad) }; },
    set(done) { if (fx || !st.built) return; st.done = new Set(done); marks(); moved = false; go(fit(), .4); pick(now().id); },
    dispose() { st.dead = true; cancelAnimationFrame(raf); ro.disconnect(); offs.forEach(f => f()); scene.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose(); }); U.uMap.value && U.uMap.value.dispose(); holo && holo.dispose(); R.dispose(); root.remove(); } };
  return api;
}
