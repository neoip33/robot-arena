/* 월드맵 지구본 — 2026-12-23 (윤호 "제일 간단한 건 지구본", "다른 스테이지를 막아두자")
   AI에 점령된 지구를 홀로그램으로 띄우고, 도시를 골라 출격하는 화면. 시험 화면은 world-globe.html.
   비교용: 기본은 평면 작전 지도(world-map.js, 윤호 기준 그림 2026-12-23).
     createWorldMap({ el, done, extras, intro, onSortie }) → { ready, pick, home, reclaim, set, setExtras, step, dispose }
   도시 순서·잠금은 docs/CITIES.md 4장, docs/CAMPAIGN-FULL.md 1장. 게임 흐름에는 아직 연결하지 않음(onSortie로 넘겨주기만 함).
   땅 모양은 Natural Earth(퍼블릭 도메인), 줄이는 법은 tools/world-map/build-land.js */
import * as THREE from 'three';
import { EffectComposer } from './vendor/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/three/examples/jsm/postprocessing/OutputPass.js';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';

const HERE = new URL('.', import.meta.url).href;
/* need: 먼저 되찾아야 하는 곳(전부). free: 되찾았을 때 켜지는 반지름(도). at: 이름표가 점에서 떨어지는 방향(px)
   강철 돔과 중앙 정돈 구역은 실제 위치가 없는 가상 장소라 자리는 제안값 */
export const CITIES = [
  { id: 'seoul', name: '서울', lon: 126.98, lat: 37.57, free: 1.75, at: [-74, -78], need: [], boss: '어둑시니', bossSub: '바라볼수록 커지는 어둠', stages: ['순찰조', '종지기', '어둑시니'] },
  { id: 'busan', name: '부산', lon: 129.08, lat: 35.18, free: 1.3, at: [-70, 66], need: ['seoul'] },
  { id: 'murmansk', name: '무르만스크', lon: 33.08, lat: 68.97, free: 9, at: [-26, -62], need: ['busan'] },
  { id: 'bergen', name: '베르겐', lon: 5.32, lat: 60.39, free: 7, at: [-60, 34], need: ['busan'] },
  { id: 'dome', name: '강철 돔', lon: 68, lat: 47, free: 9, at: [-70, -40], need: ['murmansk', 'bergen'] },
  { id: 'tokyo', name: '도쿄', lon: 139.69, lat: 35.69, free: 3.2, at: [78, -46], need: ['dome'] },
  { id: 'final', name: '중앙 정돈 구역', short: '결승', lon: 163, lat: 21, free: 8, at: [46, 66], need: ['tokyo'], hub: true },
];
export const EXTRAS = [
  { id: 'newyork', name: '뉴욕', lon: -74, lat: 40.71, free: 8, at: [60, -50] }, { id: 'mexico', name: '멕시코시티', lon: -99.13, lat: 19.43, free: 8, at: [-60, 50] },
  { id: 'cairo', name: '카이로', lon: 31.24, lat: 30.04, free: 8, at: [-58, 46] }, { id: 'athens', name: '아테네', lon: 23.73, lat: 37.98, free: 6, at: [-66, -30] },
  { id: 'beijing', name: '베이징', lon: 116.4, lat: 39.9, free: 6, at: [-92, -14] },
].map(c => ({ ...c, extra: true, need: ['final'] }));
const BATCHIM = s => (s.charCodeAt(s.length - 1) - 0xAC00) % 28 > 0, EUL = s => s + (BATCHIM(s) ? '을' : '를'), EUN = s => s + (BATCHIM(s) ? '은' : '는');

const RAD = Math.PI / 180, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, t) => a + (b - a) * t;
const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, turn = d => ((d + 540) % 360 + 360) % 360 - 180;
const dirOf = (lon, lat) => new THREE.Vector3(Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD));
const C = h => new THREE.Color(h);
const BOX = { w: 118, s: 28, e: 150, n: 48 };   // 확대해서 보는 곳만 촘촘한 땅 그림을 따로 씀
const NFREE = 12;

/* 셰이더 공통: 점령 여부(occ)와 되찾은 정도(fre), 정사각 격자 */
const COMMON = `
uniform float uT,uInf,uZoom,uCalm; uniform vec3 uHub; uniform vec4 uFree[${NFREE}]; uniform vec4 uBurst;
float angTo(vec3 a,vec3 b){return 2.*asin(clamp(length(a-b)*.5,0.,1.));}
float freeAt(vec3 d){float f=0.;for(int i=0;i<${NFREE};i++){float r=uFree[i].w;if(r>0.)f=max(f,1.-smoothstep(r-.004,r+.0015,angTo(d,uFree[i].xyz)));}return f;}
float edgeAt(vec3 d){float f=0.;for(int i=0;i<${NFREE};i++){float r=uFree[i].w;if(r>0.)f=max(f,1.-smoothstep(0.,.0032,abs(angTo(d,uFree[i].xyz)-r)));}return f;}
float occAt(vec3 d){return 1.-smoothstep(uInf-.07,uInf,angTo(d,uHub));}
float frontAt(vec3 d){float a=angTo(d,uHub)-uInf;return exp(-a*a*260.)*step(uInf,3.4);}
float waveAt(vec3 d){float a=fract(angTo(d,uHub)/1.05-uT*.085);return pow(a,14.)*uCalm;}
float burstAt(vec3 d){float a=angTo(d,uBurst.xyz)-uBurst.w;return uBurst.w>0.?exp(-a*a*2600.)*(1.-smoothstep(.1,.75,uBurst.w)):0.;}
`;

const CSS = `
.wm{position:absolute;inset:0;overflow:hidden;background:#070c15;color:#d8e6f2;font-family:'IBM Plex Sans KR',system-ui,sans-serif;font-size:15px;line-height:1.5;user-select:none;-webkit-user-select:none}
.wm *{box-sizing:border-box}.wm button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
.wm button:focus-visible{outline:2px solid #7fe8ff;outline-offset:3px;border-radius:4px}
.wm-cv{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}.wm-cv.drag{cursor:grabbing}
.wm-ln{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.wm-hd{position:absolute;left:36px;top:30px;pointer-events:none;transition:opacity .4s}
.wm-hd h1{margin:0;font:400 34px/1.2 'Orbit',sans-serif;letter-spacing:.04em;color:#f3f8fc}
.wm-hd p{margin:8px 0 0;color:#9fb4c6}.wm-hd p b{font:400 17px 'Orbit',sans-serif;color:#ff7a68}.wm-hd p b.on{color:#7fe8ff}
.wm-mk{position:absolute;left:0;top:0;display:flex;align-items:center;gap:6px;white-space:nowrap;min-height:32px;padding:0 9px!important;border-radius:4px!important;background:rgba(9,15,25,.82)!important;border:1px solid rgba(255,90,74,.34)!important;color:#c9b4b4!important;font-size:13px!important;transition:opacity .25s;will-change:transform}
.wm-mk svg{width:12px;height:12px;flex:none}.wm-mk:hover{border-color:#ff8d7e!important;color:#f0dcdc!important}
.wm-mk.open{border-color:#f2b134!important;color:#ffdf9c!important;font:400 17px 'Orbit',sans-serif!important;min-height:38px;padding:0 13px!important}
.wm-mk.open:hover{background:#f2b134!important;color:#141006!important}
.wm-mk.done{border-color:#7fe8ff!important;color:#d6f7ff!important;font:400 17px 'Orbit',sans-serif!important;min-height:38px}
.wm-mk.extra{border-style:dashed!important;opacity:.75}
.wm-rail{position:absolute;left:36px;right:36px;bottom:26px;display:flex;justify-content:center;transition:opacity .35s,transform .35s}
.wm-rail ol{display:flex;margin:0;padding:0;list-style:none;position:relative}
.wm-rail li{position:relative;width:112px;text-align:center}
.wm-rail li+li::before{content:'';position:absolute;top:11px;right:calc(50% + 15px);width:calc(100% - 30px);height:1px;background:rgba(255,90,74,.38)}
.wm-rail li.after::before{background:#7fe8ff}.wm-rail li.pair::before{background:repeating-linear-gradient(90deg,rgba(255,90,74,.5) 0 3px,transparent 3px 7px)}
.wm-rail button{display:flex;flex-direction:column;align-items:center;gap:7px;width:100%;min-height:48px;font-size:13px;color:#8d9fb0}
.wm-rail i{width:22px;height:22px;border-radius:50%;border:1px solid rgba(255,90,74,.5);display:grid;place-items:center;color:#d8705f;background:#0b111c}.wm-rail i svg{width:10px;height:10px}
.wm-rail button:hover{color:#e4eef6}.wm-rail .open button{color:#ffd27a}.wm-rail .open i{border-color:#f2b134;background:#f2b134;color:#141006;box-shadow:0 0 16px rgba(242,177,52,.55)}
.wm-rail .done button{color:#c9f4ff}.wm-rail .done i{border-color:#7fe8ff;background:#7fe8ff;color:#06222b}
.wm-rail li.extra{width:84px}.wm-rail li.extra i{border-style:dashed}.wm-rail li.extra.first{margin-left:14px}.wm-rail li.extra.first::before{display:none}
.wm-msg{position:absolute;left:50%;bottom:112px;transform:translate(-50%,8px);max-width:calc(100% - 32px);padding:10px 18px;border-radius:6px;background:rgba(10,16,27,.94);border:1px solid #ff5a4a;color:#ffd9d3;opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;text-align:center;word-break:keep-all}
.wm-msg.on{opacity:1;transform:translate(-50%,0)}
.wm-pn{position:absolute;right:44px;top:50%;width:340px;transform:translate(24px,-50%);padding:26px 28px 28px;border-radius:6px;background:rgba(10,17,29,.86);border:1px solid #2c4a63;opacity:0;visibility:hidden;transition:opacity .3s,transform .3s,visibility 0s .3s}
.wm-pn.on{opacity:1;visibility:visible;transform:translate(0,-50%);transition:opacity .35s,transform .35s}
.wm-pn h2{margin:0;font:400 44px/1.15 'Orbit',sans-serif;color:#fff}.wm-pn .st{margin:4px 0 0;color:#ff7a68}.wm-pn.done .st{color:#7fe8ff}
.wm-pn dl{margin:20px 0 0;padding:0}.wm-pn dt{color:#8ea6ba;font-size:13px}.wm-pn dd{margin:1px 0 0}.wm-pn dd b{font:400 23px/1.3 'Orbit',sans-serif;color:#f3f8fc;margin-right:8px}
.wm-pn dd+dt{margin-top:16px}.wm-pn dd small{font-size:14px;color:#9fb4c6}
.wm-pn .sg{display:flex;gap:6px;margin:10px 0 0}.wm-pn .sg span{flex:1;padding-top:7px;border-top:3px solid #ff5a4a;font-size:13px;color:#c4d2de}.wm-pn.done .sg span{border-color:#7fe8ff}
.wm-pn .go{width:100%;min-height:54px;margin-top:26px;border-radius:6px;background:#f2b134;color:#141006;font:400 21px 'Orbit',sans-serif;letter-spacing:.12em}.wm-pn .go:hover{background:#ffc75a}
.wm-pn .cl{width:100%;min-height:44px;margin-top:8px;color:#9fb4c6}.wm-pn .cl:hover{color:#fff}
.wm-win{position:absolute;left:0;right:0;top:15%;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s}.wm-win.on{opacity:1}
.wm-win b{display:block;font:400 clamp(40px,7vw,84px)/1.1 'Orbit',sans-serif;letter-spacing:.08em;color:#eafcff;text-shadow:0 0 34px rgba(127,232,255,.55)}.wm-win span{display:block;margin-top:10px;color:#ffd27a;font-size:18px}
.wm-out{position:absolute;inset:0;background:#f7fbff;opacity:0;pointer-events:none;transition:opacity .45s}.wm-out.on{opacity:1}
.wm-ld{position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;background:#070c15;color:#9fb4c6;transition:opacity .6s;word-break:keep-all}.wm-ld.off{opacity:0;pointer-events:none}
@media(max-width:760px){
 .wm-hd{left:20px;top:20px}.wm-hd h1{font-size:27px}.wm-hd p{margin-top:4px}
 .wm-rail{left:4px;right:4px;bottom:20px}.wm-rail ol{width:100%}.wm-rail li{flex:1;width:auto;min-width:0}.wm-rail button{font-size:11px;gap:5px;letter-spacing:-.04em;white-space:nowrap}.wm-rail li+li::before{right:calc(50% + 13px);width:calc(100% - 26px)}
 .wm-rail li.extra{display:none}
 .wm-mk{font-size:12px!important;padding:0 7px!important}.wm-mk.open,.wm-mk.done{font-size:15px!important}
 .wm-msg{bottom:98px;width:max-content}
 .wm.pick .wm-rail{opacity:0;pointer-events:none}
 .wm-pn{right:12px;left:12px;width:auto;top:auto;bottom:12px;padding:18px 20px 12px;transform:translate(0,24px)}.wm-pn.on{transform:none}
 .wm-pn h2{font-size:34px}.wm-pn dl{margin-top:12px}.wm-pn dd+dt{margin-top:10px}.wm-pn .go{margin-top:16px;min-height:52px}.wm-pn .cl{margin-top:2px}
}
@media(prefers-reduced-motion:reduce){.wm *{transition-duration:.01s!important}}`;
const LOCK = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="1.7" y="5.2" width="8.6" height="5.8" rx="1" fill="currentColor" stroke="none"/><path d="M3.6 5.2V3.6a2.4 2.4 0 0 1 4.8 0v1.6"/></svg>';
const CHECK = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 6.4 4.8 9 10 3"/></svg>';
const GOI = '<svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path d="M3 1.5 10 6l-7 4.5z"/></svg>';

export function createWorldMap(opt = {}) {
  const host = opt.el || document.body, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!document.getElementById('wm-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'wm-css', textContent: CSS }));
  const root = document.createElement('div'); root.className = 'wm';
  root.innerHTML = `<canvas class="wm-cv" aria-label="점령된 지구. 끌어서 돌리기"></canvas><svg class="wm-ln" aria-hidden="true"></svg><div class="wm-mks"></div>
<header class="wm-hd"><h1>빼앗긴 지구</h1><p>되찾은 곳 <b></b></p></header><nav class="wm-rail" aria-label="탈환 순서"><ol></ol></nav>
<section class="wm-pn" aria-label="도시 정보"></section><div class="wm-win"><b></b><span></span></div><div class="wm-msg" role="status"></div><div class="wm-out"></div><div class="wm-ld">지구를 비추는 중…</div>`;
  host.append(root); const $ = s => root.querySelector(s), cv = $('.wm-cv'), pn = $('.wm-pn');
  const st = { done: new Set(opt.done || []), extras: !!opt.extras, pick: null, t: 0, inf: opt.intro === false || still ? 9 : 0, dead: false, paused: false };
  const list = () => st.extras ? [...CITIES, ...EXTRAS] : CITIES, byId = id => [...CITIES, ...EXTRAS].find(c => c.id === id);
  // 지금 만들어진 도시(stages가 있는 곳)만 열린다. 나머지는 앞 도시를 되찾아도 정식판까지 잠김
  const stateOf = c => st.done.has(c.id) ? 'done' : c.stages && c.need.every(n => st.done.has(n)) ? 'open' : 'lock';
  const next = () => CITIES.find(c => !st.done.has(c.id)) || CITIES[0];
  const why = c => {
    if (c.extra) return st.done.has('final') ? `${EUN(c.name)} 나중에 열립니다` : '엔딩을 본 뒤에 열립니다';
    const left = c.need.filter(n => !st.done.has(n)).map(n => byId(n).name);
    return left.length ? `앞 도시 ${left.slice(0, -1).map(n => n + (BATCHIM(n) ? '과 ' : '와 ')).join('')}${EUL(left[left.length - 1])} 되찾으면 열립니다` : `${EUN(c.name)} 정식판에서 이어집니다`;
  };

  /* ── 3D ── */
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); } catch (e) {
    $('.wm-ld').textContent = '이 기기에서는 3D 지구본을 띄울 수 없어요. 크롬이나 엣지 최신판에서 열어 주세요.'; return { ready: Promise.reject(e), dispose() { root.remove(); } }; }
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .02, 20), globe = new THREE.Group(); scene.add(globe);
  const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .5, .55, .32); comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
  const hub = CITIES.find(c => c.hub), U = { uT: { value: 0 }, uInf: { value: 0 }, uZoom: { value: 0 }, uCalm: { value: still ? 0 : 1 }, uHub: { value: dirOf(hub.lon, hub.lat) }, uFree: { value: Array.from({ length: NFREE }, () => new THREE.Vector4(0, 0, 1, 0)) }, uBurst: { value: new THREE.Vector4(0, 0, 1, 0) } };
  const mat = (o, u = {}) => new THREE.ShaderMaterial({ transparent: true, ...o, uniforms: { ...U, ...u } }), ADD = { blending: THREE.AdditiveBlending, depthWrite: false };
  const add = (geo, m, order, to = globe) => { const o = new (m.isLine ? THREE.LineSegments : THREE.Mesh)(geo, m); o.renderOrder = order; o.frustumCulled = false; to.add(o); return o; };
  const line = m => (m.isLine = true, m);

  // 배경: 남색 어둠과 옅은 격자, 지구 뒤로 번지는 붉은 기운
  const bg = add(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...U, uC: { value: new THREE.Vector2(.5, .5) }, uAsp: { value: 1 }, uPx: { value: 720 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: COMMON + `varying vec2 v;uniform vec2 uC;uniform float uAsp,uPx;void main(){vec2 p=(v-uC)*vec2(uAsp,1.);float r=length(p);vec3 c=mix(vec3(.0052,.0112,.0235),vec3(.0016,.0030,.0068),smoothstep(.1,1.05,r));
      c+=vec3(.060,.0085,.0070)*exp(-r*r*4.2)*smoothstep(0.,3.,uInf)*(1.-.75*uZoom);vec2 g=abs(fract((v-uC)*vec2(uAsp,1.)*uPx/44.)-.5);float l=smoothstep(.485,.5,max(g.x,g.y));c+=vec3(.0040,.0100,.0145)*l*(1.-smoothstep(.2,1.,r))*(1.-uZoom);gl_FragColor=vec4(c,1.);}` }), -10, scene);

  // 지구 뒤 받침: 빛을 쏘아 올리는 투영기
  const base = new THREE.Group(); base.position.y = -1.2; scene.add(base);
  { const p = [], ring = (r, y, a0 = 0, a1 = 360) => { for (let a = a0; a < a1; a += 3) p.push(r * Math.cos(a * RAD), y, r * Math.sin(a * RAD), r * Math.cos((a + 3) * RAD), y, r * Math.sin((a + 3) * RAD)); };
    ring(.40, 0); ring(.62, -.02); ring(.66, -.02, 20, 110); ring(.66, -.02, 200, 290); for (let a = 0; a < 360; a += 5) { const k = a % 30 ? .59 : .55; p.push(k * Math.cos(a * RAD), -.02, k * Math.sin(a * RAD), .62 * Math.cos(a * RAD), -.02, .62 * Math.sin(a * RAD)); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    base.lines = add(g, line(new THREE.LineBasicMaterial({ color: C('#7fe8ff'), transparent: true, opacity: .5, depthWrite: false })), 0, base);
    base.cone = add(new THREE.CylinderGeometry(.86, .38, .62, 64, 1, true).translate(0, .31, 0), mat({ ...ADD, side: THREE.DoubleSide, vertexShader: 'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: COMMON + 'varying float h;void main(){float f=pow(1.-h,1.7)*.10*(1.-uZoom);gl_FragColor=vec4(vec3(.28,.78,1.)*f,1.);}' }), 0, base); }
  // 지구를 두른 눈금 고리
  const orbit = new THREE.Group(); orbit.rotation.set(.30, 0, -.24); scene.add(orbit);
  { const p = [], r = 1.17; for (let a = 0; a < 360; a += 2) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), d = Math.cos((a + 2) * RAD), e = Math.sin((a + 2) * RAD); if (a % 120 < 104) p.push(r * c, 0, r * s, r * d, 0, r * e); const k = a % 10 ? 1.012 : 1.03; if (a % 120 < 104) p.push(r * c, 0, r * s, r * k * c, 0, r * k * s); }
    orbit.line = add(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), line(new THREE.LineBasicMaterial({ color: C('#7fe8ff'), transparent: true, opacity: .34, depthWrite: false })), 7, orbit); }

  const cities3 = {}, arcs = []; let boss = null, towers = [], built = false;
  function build(land) {
    // 땅 그림(흑백): 온 지구 하나, 한국·일본 확대용 하나
    const q = land.q, rings = land.rings.map(r => { let x = 0, y = 0; const o = []; for (let i = 0; i < r.length; i += 2) o.push([(x += r[i]) / q, (y += r[i + 1]) / q]); return o; });
    const paint = (W, H, b) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.beginPath(); for (const r of rings) { r.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - b.w) / (b.e - b.w) * W, (b.n - y) / (b.n - b.s) * H)); g.closePath(); } g.fill('evenodd');
      const s = g.getImageData(0, 0, W, H).data, d = new Uint8Array(W * H); for (let i = 0; i < d.length; i++) d[i] = s[i * 4 + 3]; const t = new THREE.DataTexture(d, W, H, THREE.RedFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.wrapS = b.e - b.w === 360 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.needsUpdate = true; t.at = (x, y) => d[cl(Math.floor((b.n - y) / (b.n - b.s) * H), 0, H - 1) * W + cl(Math.floor((x - b.w) / (b.e - b.w) * W), 0, W - 1)] > 127; return t; };
    const all = paint(4096, 2048, { w: -180, e: 180, s: -90, n: 90 }), near = paint(2048, 1280, BOX), L = { uAll: { value: all }, uNear: { value: near } };
    const LANDF = `uniform sampler2D uAll,uNear; varying vec3 vD;
      float landAt(vec3 d,vec2 ll,float px){float a=textureLod(uAll,vec2(ll.x/360.+.5,.5-ll.y/180.),max(0.,log2(px*11.4))).r;vec2 b=vec2((ll.x-${BOX.w}.)/${BOX.e - BOX.w}.,(${BOX.n}.-ll.y)/${BOX.n - BOX.s}.);
        if(b.x>0.&&b.x<1.&&b.y>0.&&b.y<1.){float w=smoothstep(0.,.06,min(min(b.x,1.-b.x),min(b.y,1.-b.y)));a=mix(a,textureLod(uNear,b,max(0.,log2(px*64.))).r,w);}return smoothstep(.38,.62,a);}
      vec2 cell(vec2 ll,float s,out float lc){float b=floor(ll.y/s);lc=cos((b+.5)*s*.0174533);float n=max(1.,floor(360.*lc/s+.5));return vec2(fract((ll.x/360.+.5)*n),fract(ll.y/s));}
      float grid(vec2 ll,float s,float px){float lc;vec2 c=cell(ll,s,lc);vec2 e=(.5-abs(c-.5))*s;return (1.-smoothstep(px*.5,px*1.5,min(e.x,e.y)))*(1.-smoothstep(.16,.42,px/s));}`;
    const VS = 'varying vec3 vD,vN,vV;void main(){vD=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*position);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}';
    const HEAD = COMMON + LANDF + 'varying vec3 vN,vV;void main(){vec3 d=normalize(vD);vec2 ll=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)))*57.29578;float px=length(fwidth(d))*40.;float land=landAt(d,ll,px),occ=occAt(d);';
    const ball = new THREE.SphereGeometry(1, 128, 80);
    // 반대편 땅이 홀로그램 너머로 비침
    add(ball, mat({ side: THREE.BackSide, ...ADD, vertexShader: VS, fragmentShader: HEAD + `float g=max(grid(ll,3.,px),.16);vec3 c=mix(vec3(.05,.20,.25),vec3(.42,.045,.03),occ)*g*land*.5;gl_FragColor=vec4(c*(1.-uZoom),1.);}` }, L), 1);
    add(ball, mat({ vertexShader: VS, fragmentShader: HEAD + `
      float f=freeAt(d),nv=clamp(dot(vN,vV),0.,1.),rim=pow(1.-nv,3.2),wave=waveAt(d),front=frontAt(d),sea=1.-land;
      float g3=grid(ll,1.5,px)*(1.-.7*uZoom),gf=grid(ll,.3,px)*smoothstep(.25,.9,uZoom),g15=grid(ll,15.,px);
      vec3 red=vec3(.105,.0085,.0075)+vec3(.85,.075,.045)*(g3*.34+gf*.26)+vec3(1.,.13,.06)*wave*.34;
      vec3 blue=vec3(.008,.040,.055)+vec3(.12,.55,.68)*(g3*.16+gf*.2);
      vec3 mine=vec3(.012,.105,.125)+vec3(.30,.86,1.)*(g3*.3+gf*.34)+vec3(1.,.55,.10)*.10;
      vec3 c=land*mix(mix(blue,red,occ),mine,f);
      c+=sea*(vec3(.0030,.0072,.0150)+vec3(.05,.16,.22)*g15*.30+vec3(.10,.008,.006)*(wave*.5+.10)*occ*(1.-f));
      c+=mix(vec3(.10,.42,.55),vec3(.95,.10,.06),occ*.86)*rim*.62;
      c+=vec3(1.,.20,.09)*front*(land*1.6+.35)+mix(vec3(.45,.95,1.),vec3(1.,.70,.22),.45)*(burstAt(d)*(land*1.1+.45)+edgeAt(d)*.75*step(.001,uFree[0].w+uFree[1].w+uFree[2].w+uFree[3].w));
      c*=.93+.07*sin(gl_FragCoord.y*1.6+uT*3.*uCalm);
      gl_FragColor=vec4(c,mix(.80,.97,max(uZoom,rim)));}` }, L), 2);
    // 해안선
    { const p = []; for (const r of rings) for (let i = 1; i < r.length; i++) { const [a, b] = r[i - 1], [c, d] = r[i]; if ((Math.abs(a) > 179.9 && Math.abs(c) > 179.9) || (b < -89 && d < -89)) continue; const u = dirOf(a, b).multiplyScalar(1.0012), v = dirOf(c, d).multiplyScalar(1.0012); p.push(u.x, u.y, u.z, v.x, v.y, v.z); }
      add(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), line(mat({ ...ADD, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: COMMON + 'varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=mix(mix(vec3(.16,.62,.75),vec3(1.,.13,.075),occAt(d)),vec3(.62,.96,1.),freeAt(d));gl_FragColor=vec4(c*(.62+waveAt(d)*.8+burstAt(d)),1.);}' })), 3); }
    // 점령지 위로 솟은 보수의 구조물: 격자 칸마다 하나. 멀리서는 큰 칸, 가까이서는 촘촘한 칸
    const rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j); return mix(mix(rnd(i, j), rnd(i + 1, j), u), mix(rnd(i, j + 1), rnd(i + 1, j + 1), u), v); };
    const field = (s, tex, keep, fine) => {
      const D = [], P = []; for (let b = Math.ceil(-60 / s); b < 84 / s; b++) { const lat = (b + .5) * s, n = Math.max(1, Math.round(360 * Math.cos(lat * RAD) / s)); for (let i = 0; i < n; i++) { const lon = ((i + .5) / n - .5) * 360; if (!keep(lon, lat) || !tex.at(lon, lat)) continue;
        const k = fine ? 5 : 1, m = noise(lon * .16 * k + 40, lat * .2 * k + 9), z = rnd(i, b), h = fine ? .0014 + .0100 * Math.pow(m, 2.4) * z + (z > .972 ? .014 * m : 0) : .003 + .046 * Math.pow(m, 2.2) * z + (z > .965 ? .050 * m : 0); const d = dirOf(lon, lat); D.push(d.x, d.y, d.z); P.push(h, s * RAD * .33, z, fine ? 1 : 0); } }
      const g = new THREE.InstancedBufferGeometry(), bx = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); g.index = bx.index; g.attributes.position = bx.attributes.position; g.attributes.normal = bx.attributes.normal; g.setAttribute('aD', new THREE.InstancedBufferAttribute(new Float32Array(D), 3)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); g.instanceCount = D.length / 3;
      const o = add(g, towerMat, 4); towers.push(o); return o; };
    const near0 = dirOf(131, 37);
    const towerMat = mat({ vertexShader: COMMON + `attribute vec3 aD;attribute vec4 aP;varying float vH,vF,vG,vK,vS;void main(){
        vec3 e=normalize(vec3(aD.z,0.,-aD.x)),n=cross(aD,e);float nr=angTo(aD,vec3(${near0.x.toFixed(4)},${near0.y.toFixed(4)},${near0.z.toFixed(4)}));vF=freeAt(aD);float occ=occAt(aD),w=waveAt(aD);
        float lod=aP.w>.5?smoothstep(.45,.95,uZoom)*(1.-smoothstep(.20,.235,nr)):mix(1.,smoothstep(.20,.26,nr)*.45,smoothstep(.35,.9,uZoom));
        float breath=1.+uCalm*(.16*sin(uT*1.3+aP.z*6.28)+w*.5),h=aP.x*breath*lod*mix(1.,.16,vF)*occ;vK=lod*occ;
        vH=position.y;vG=clamp(aP.x*(aP.w>.5?70.:18.),0.,1.);vS=.55+.45*abs(normal.x)+normal.y*.4;
        vec3 p=aD*(1.0004+position.y*h)+(e*position.x+n*position.z)*aP.y*2.*(.35+.65*lod)*mix(1.,.72,position.y*vG);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying float vH,vF,vG,vK,vS;uniform float uZoom;void main(){if(vK<.02)discard;vec3 r=mix(vec3(.16,.012,.010),vec3(1.,.115,.055)*(.42+1.05*vG),pow(vH,1.6))*vS;vec3 b=mix(vec3(.02,.16,.19),mix(vec3(.42,.92,1.),vec3(1.,.66,.20),step(.62,fract(vG*7.3))),vH)*vS;gl_FragColor=vec4(mix(r,b,vF),1.);}` });
    field(1.5, all, () => true, false); field(.3, near, (x, y) => x > BOX.w && x < BOX.e && y > BOX.s && y < BOX.n && dirOf(x, y).angleTo(near0) < .235, true);
    // 중앙 정돈 구역에서 뻗는 지배 신호선
    const arc = (a, b, id, amp) => { const u = dirOf(a.lon, a.lat), v = dirOf(b.lon, b.lat), w = u.angleTo(v), P = [], T = [], N = 96, at = t => u.clone().multiplyScalar(Math.sin((1 - t) * w) / Math.sin(w)).addScaledVector(v, Math.sin(t * w) / Math.sin(w)).multiplyScalar(1.001 + Math.sin(Math.PI * t) * (.03 + w * .15));
      for (let i = 0; i < N; i++) { const p = at(i / N), q2 = at((i + 1) / N); P.push(p.x, p.y, p.z, q2.x, q2.y, q2.z); T.push(i / N, (i + 1) / N); } const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)).setAttribute('aT', new THREE.Float32BufferAttribute(T, 1));
      const m = line(mat({ ...ADD, vertexShader: 'attribute float aT;varying float t;void main(){t=aT;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying float t;uniform float uT,uOn,uAmp,uCut,uCalm;void main(){float p=fract(t*1.6-uT*.32*uCalm);float a=(.20+.95*pow(p,9.))*uAmp*step(t,uOn);a*=1.-smoothstep(uCut-.02,uCut,1.-t+.0001)*0.-step(1.-uCut,t);gl_FragColor=vec4(vec3(1.,.17,.09)*max(a,0.),1.);}` }, { uOn: { value: 0 }, uAmp: { value: amp }, uCut: { value: 0 } })); arcs.push({ id, m, w, extra: b.extra }); return add(g, m, 6); };
    for (const c of CITIES) if (!c.hub) arc(hub, c, c.id, 1);
    for (const c of EXTRAS) arc(hub, c, c.id, .5);
    for (const [a, b] of [[[121, 31], [77, 28]], [[37, 55], [103, 1]], [[3, 46], [-46, -23]], [[151, -33], [103, 1]], [[-118, 34], [-46, -23]], [[28, -26], [77, 28]], [[104, 52], [37, 55]]]) arc({ lon: a[0], lat: a[1] }, { lon: b[0], lat: b[1] }, '', .38);
    // 열린 도시의 빛기둥과 고리
    for (const c of CITIES.filter(c => c.stages)) {
      const g = new THREE.Group(), d = dirOf(c.lon, c.lat); g.position.copy(d); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); globe.add(g); const K = { value: C('#f2b134') }, V = { value: 1 };
      const beam = add(new THREE.CylinderGeometry(.0042, .0042, 1, 16, 1, true).translate(0, .5, 0), mat({ ...ADD, side: THREE.DoubleSide, vertexShader: 'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;uniform vec3 uK;uniform float uV;void main(){gl_FragColor=vec4(uK*pow(1.-h,1.5)*1.5*uV,1.);}' }, { uK: K, uV: V }), 8, g);
      const rings = [0, 1].map(() => add(new THREE.RingGeometry(.93, 1, 72).rotateX(-Math.PI / 2), mat({ ...ADD, side: THREE.DoubleSide, depthTest: false, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 uK;uniform float uV;void main(){gl_FragColor=vec4(uK*uV,1.);}' }, { uK: K, uV: { value: 1 } }), 8, g));
      cities3[c.id] = { g, beam, rings, K, V };
    }
    built = true; paintFree();
  }
  function paintFree() { CITIES.forEach((c, i) => { const d = dirOf(c.lon, c.lat); U.uFree.value[i].set(d.x, d.y, d.z, st.done.has(c.id) ? c.free * RAD : 0); if (cities3[c.id]) cities3[c.id].K.value.set(st.done.has(c.id) ? '#8fecff' : '#f2b134'); }); for (const a of arcs) { a.m.uniforms.uCut.value = st.done.has(a.id) ? 1.01 : 0; } }

  // 서울 위에 서는 어둑시니: 게임에 쓰는 보스 모델 그대로를 붉은 투영으로
  async function loadBoss() {
    const dir = HERE + 'models/boss/', J = await (await fetch(dir + 'boss.json')).json(), ld = new GLTFLoader(); ld.setMeshoptDecoder(MeshoptDecoder); const P = Object.fromEntries(J.parts.map(p => [p.id.replace('boss-lord-', ''), p]));
    const g = new THREE.Group(), glb = async k => (await ld.loadAsync(dir + P[k].file)).scene, [legs, body, helm, rail, lau] = await Promise.all(['legs', 'body', 'helm', 'rail', 'launcher'].map(glb)), so = P.body.sockets;
    helm.position.fromArray(so.neck_socket.p); rail.position.fromArray(so.arm_R.p); lau.position.fromArray(so.arm_L.p); for (const o of [legs, body, helm, rail, lau]) o.rotation.y = -Math.PI / 2; g.add(legs, body, helm, rail, lau); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), H = b.max.y - b.min.y;
    const u = { uShow: { value: 0 }, uDie: { value: 0 }, uY: { value: new THREE.Vector2(b.min.y, H) } }, vs = `uniform vec2 uY;uniform float uDie,uT;varying vec3 vN,vV;varying float vY,vR;uniform mat4 uLoc;
      float rn(vec3 p){return fract(sin(dot(floor(p*5.),vec3(12.9,78.2,37.7)))*43758.5);}void main(){vec4 q=uLoc*vec4(position,1.);vY=(q.y-uY.x)/uY.y;vR=rn(q.xyz);q.y+=uDie*uDie*(.6+3.*vR)*uY.y*.5;q.x+=uDie*(vR-.5)*1.6;float gl=step(.985,fract(sin(floor(uT*9.))*91.7))*step(.5,fract(vY*3.+uT));q.x+=gl*.12;
      vec4 p=modelViewMatrix*q;vN=normalize(normalMatrix*mat3(uLoc)*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`;
    const wrap = new THREE.Group(), parts = []; g.traverse(m => { if (m.isMesh) parts.push(m); });
    for (const m of parts) { const loc = { uLoc: { value: m.matrixWorld.clone() } }, CLIP = 'if(vY>uShow||vR<uDie*1.05)discard;';
      add(m.geometry, mat({ vertexShader: vs, fragmentShader: `uniform float uShow,uDie;varying float vY,vR;void main(){${CLIP}gl_FragColor=vec4(.030,.0035,.004,.90);}` }, { ...u, ...loc }), 9, wrap);
      add(m.geometry, mat({ ...ADD, vertexShader: vs, fragmentShader: `uniform float uShow,uDie,uT;varying vec3 vN,vV;varying float vY,vR;void main(){${CLIP}float f=pow(1.-abs(dot(normalize(vN),vV)),1.7),s=.72+.28*sin(gl_FragCoord.y*1.9-uT*7.);float top=smoothstep(uShow-.05,uShow,vY)*step(uShow,.999);
        float lit=max(dot(normalize(vN),normalize(vec3(-.5,.7,.5))),0.);gl_FragColor=vec4((vec3(1.,.12,.06)*(f*1.25+.05+lit*.26)*s+vec3(1.,.45,.25)*top),1.);}` }, { ...u, ...loc }), 10, wrap); }
    const c = byId('seoul'), d = dirOf(c.lon - .1, c.lat + .75), east = new THREE.Vector3(d.z, 0, -d.x).normalize(), north = d.clone().cross(east), k = .100 / H;
    wrap.matrixAutoUpdate = false; wrap.matrix.makeBasis(east, d, north.clone().negate()).scale(new THREE.Vector3(k, k, k)).setPosition(d.clone().multiplyScalar(1.002 - b.min.y * k)); globe.add(wrap); wrap.visible = false; boss = { wrap, u };
  }

  /* ── 카메라: 지구를 돌려 도시를 앞으로 가져오고, z가 1이면 그 땅 위로 내려가 비스듬히 봄 ── */
  const hm = () => { const c = next(); return { lon: c.lon - 14, lat: cl(c.lat - 13, -20, 30), z: 0 }; }, h0 = hm();
  const v = { lon: st.inf < 9 ? h0.lon + 150 : h0.lon, lat: st.inf < 9 ? 8 : h0.lat, z: 0 }; let fly = null, idle = 0, drag = null, spin = 0, W = 1, H = 1, tall = false, off = [0, 0], offTo = [0, 0], fx = null, msgT = 0;
  const go = (to, sec, done) => { const s = { ...v }; fly = { s, d: { lon: turn(to.lon - s.lon), lat: to.lat - s.lat, z: (to.z ?? 0) - s.z }, t: 0, T: still ? .3 : sec, done }; spin = 0; };
  const mid = c => tall ? { lon: c.lon + .2, lat: c.lat - .5, z: 1 } : { lon: c.lon + .3, lat: c.lat + .4, z: 1 };
  function place() {
    globe.rotation.set(v.lat * RAD, -v.lon * RAD, 0); const z = v.z, k = sm(0, 1, z), T = Math.tan(cam.fov / 2 * RAD), rpx = tall ? W * .42 : Math.min(H * .365, W * .3), D0 = 1 / Math.sin(Math.atan(rpx * T * 2 / H)), D1 = tall ? .60 : .40, d = Math.exp(mix(Math.log(D0 - 1), Math.log(D1), z)), a = .90 * sm(.35, 1, z);
    cam.position.set(0, -Math.sin(a) * d, 1 + Math.cos(a) * d); cam.up.set(0, 1, 0); cam.lookAt(0, 0, 1); cam.near = Math.max(.01, d * .1); cam.far = d + 4;
    offTo = tall ? [0, st.pick ? H * .20 : H * .045] : [st.pick ? W * .15 : 0, st.pick ? -H * .10 : H * .03]; cam.setViewOffset(W, H, off[0], off[1], W, H); cam.updateMatrixWorld(); globe.updateMatrixWorld();
    U.uZoom.value = k; const m = bg.material.uniforms; m.uC.value.set(.5 - off[0] / W, .5 + off[1] / H); base.visible = orbit.visible = z < .6; base.lines.material.opacity = .5 * (1 - sm(0, .5, z)); orbit.line.material.opacity = .34 * (1 - sm(0, .5, z));
  }
  function resize() { W = root.clientWidth || 1; H = root.clientHeight || 1; tall = W < 760; const pr = Math.min(devicePixelRatio || 1, 2) * lowK, p2 = Math.min(pr, Math.sqrt(3.2e6 / (W * H))); R.setPixelRatio(p2); R.setSize(W, H, false); comp.setPixelRatio(p2); comp.setSize(W, H); bloom.setSize(W * p2 / 2, H * p2 / 2); cam.aspect = W / H; bg.material.uniforms.uAsp.value = W / H; bg.material.uniforms.uPx.value = H; $('.wm-ln').setAttribute('viewBox', `0 0 ${W} ${H}`); }
  let lowK = 1;

  /* ── 이름표 ── */
  const marks = new Map();
  function labels() {
    const box = $('.wm-mks'), ln = $('.wm-ln'), ol = $('.wm-rail ol'); box.textContent = ln.textContent = ol.textContent = ''; marks.clear();
    for (const c of list()) {
      const s = stateOf(c), b = document.createElement('button'); b.className = `wm-mk ${s}${c.extra ? ' extra' : ''}`; b.innerHTML = (s === 'lock' ? LOCK : s === 'done' ? CHECK : '') + `<span>${c.name}</span>`; b.setAttribute('aria-label', c.name + (s === 'lock' ? ' 잠김' : s === 'done' ? ' 되찾음' : ' 고르기')); b.onclick = () => pick(c.id); b.tabIndex = -1; box.append(b);
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'path'), o = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), col = s === 'lock' ? '#ff6a58' : s === 'done' ? '#7fe8ff' : '#f2b134'; l.setAttribute('stroke', col); l.setAttribute('fill', 'none'); l.setAttribute('stroke-opacity', s === 'lock' ? .5 : .9); o.setAttribute('r', s === 'lock' ? 2.6 : 3.6); o.setAttribute('fill', s === 'lock' ? '#0b111c' : col); o.setAttribute('stroke', col); ln.append(l, o);
      marks.set(c.id, { c, b, l, o, d: dirOf(c.lon, c.lat), s, w: b.offsetWidth, h: b.offsetHeight });
      const li = document.createElement('li'), ix = CITIES.indexOf(c); li.className = [s, c.extra ? 'extra' : '', c === EXTRAS[0] ? 'first' : '', ix > 0 && st.done.has(CITIES[ix - 1].id) ? 'after' : '', c.id === 'bergen' ? 'pair' : ''].join(' '); const rb = document.createElement('button'); rb.innerHTML = `<i>${s === 'lock' ? LOCK : s === 'done' ? CHECK : GOI}</i>${c.short || c.name}`; rb.onclick = () => pick(c.id); if (s === 'lock') rb.setAttribute('aria-label', (c.short || c.name) + ' 잠김'); li.append(rb); ol.append(li);
    }
    const n = CITIES.filter(c => st.done.has(c.id)).length, b = $('.wm-hd b'); b.textContent = `${n} / ${CITIES.length}`; b.className = n ? 'on' : '';
  }
  const P = new THREE.Vector3(), Nn = new THREE.Vector3();
  function track() {
    const show = st.inf > 3.2 ? 1 : 0, k = tall ? .62 : 1, placed = [];
    for (const m of [...marks.values()].sort((a, b) => (a.s === 'lock') - (b.s === 'lock') || !!a.c.extra - !!b.c.extra)) {
      Nn.copy(m.d).applyMatrix4(globe.matrixWorld); const face = Nn.clone().sub(cam.position).normalize().dot(Nn); P.copy(Nn).multiplyScalar(1.001).project(cam); const x = (P.x + 1) / 2 * W, y = (1 - P.y) / 2 * H;
      let a = show * sm(-.10, -.24, face); if (m.c.id === 'seoul' && st.pick === 'seoul') a = 0; if (fx) a *= m.c.id === fx.id ? 0 : .25; if (x < -40 || x > W + 40 || y < -40 || y > H + 40) a = 0; if (tall && st.pick && y > H * .55) a = 0;
      let dx = m.c.at[0] * k, dy = m.c.at[1] * k; const left = dx < 0; let lx = x + dx - (left ? m.w : 0), ly = y + dy - m.h / 2; const x0 = lx; lx = cl(lx, 8, W - m.w - 8); ly = cl(ly, tall ? 92 : 20, H - m.h - (tall ? 100 : 104));
      const hit = placed.some(q => lx < q[0] + q[2] + 4 && lx + m.w + 4 > q[0] && ly < q[1] + q[3] + 4 && ly + m.h + 4 > q[1]); if (hit) a = 0; if (a > .05) placed.push([lx, ly, m.w, m.h]);
      m.b.style.opacity = m.c.extra ? a * .8 : a; m.b.style.pointerEvents = a > .4 ? '' : 'none'; m.b.style.visibility = a > .02 ? '' : 'hidden'; m.b.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;
      const ex = left ? lx + m.w : lx, ey = ly + m.h / 2, bend = ex + (left ? 12 : -12); m.l.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)}L${bend.toFixed(1)} ${ey.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`); m.o.setAttribute('cx', x.toFixed(1)); m.o.setAttribute('cy', y.toFixed(1)); m.l.style.opacity = a; m.o.style.opacity = a; m.xy = [x, y, a];
    }
  }

  /* ── 고르기 ── */
  const say = t => { const m = $('.wm-msg'); m.textContent = t; m.classList.add('on'); msgT = 3.2; };
  function pick(id) {
    const c = byId(id); if (!c || fx || !built) return; idle = 0; st.inf = 9; const s = stateOf(c);
    if (s === 'lock') { if (st.pick) close(false); say(why(c)); go({ lon: c.lon - (c.id === 'busan' ? 10 : 0), lat: cl(c.lat * .7, -40, 46), z: 0 }, 1.3); return; }
    $('.wm-msg').classList.remove('on'); st.pick = id; root.classList.add('pick'); pn.classList.toggle('done', s === 'done');
    pn.innerHTML = `<h2>${c.name}</h2><p class="st">${s === 'done' ? '되찾은 도시' : 'AI 점령 중'}</p><dl><dt>보스</dt><dd><b>${c.boss}</b><small>${c.bossSub}</small></dd><dt>스테이지</dt><dd><b>${c.stages.length}판</b><div class="sg">${c.stages.map(n => `<span>${n}</span>`).join('')}</div></dd></dl><button class="go">${s === 'done' ? '다시 출격' : '출격'}</button><button class="cl">지구 전체 보기</button>`;
    pn.querySelector('.go').onclick = () => sortie(c); pn.querySelector('.cl').onclick = () => close(); pn.classList.add('on'); go(mid(c), 2);
  }
  function close(back = true) { st.pick = null; root.classList.remove('pick'); pn.classList.remove('on'); idle = 0; if (back) go(hm(), 1.5); }
  function sortie(c) { if (st.leaving) return; st.leaving = true; $('.wm-out').classList.add('on'); setTimeout(() => { opt.onSortie && opt.onSortie(c.id, c); st.leaving = false; }, still ? 0 : 480); }
  /* 되찾는 장면: 도시로 내려감 → 어둑시니가 흩어짐 → 빛이 퍼지며 켜짐 → 물러나 붉은 지구에 켜진 한 점을 봄 */
  function reclaim(id = 'seoul') { const c = byId(id); if (!built || fx || !c || st.done.has(id)) return; st.inf = 9; $('.wm-msg').classList.remove('on'); pn.classList.remove('on'); st.pick = null; root.classList.remove('pick'); $('.wm-rail').style.opacity = 0; fx = { id, c, i: CITIES.indexOf(c), t: 0 }; go(mid(c), v.z > .9 ? .5 : 1.8); }
  function runFx(dt) {
    const f = fx, z0 = 2.1; f.t += dt; const t = f.t - z0, d = U.uFree.value[f.i], c3 = cities3[f.id], w = $('.wm-win');
    if (boss && f.id === 'seoul') boss.u.uDie.value = cl((t - .3) / 1.3); const arc = arcs.find(a => a.id === f.id); if (arc) arc.m.uniforms.uCut.value = cl((t - .9) / .9) * 1.01;
    if (t > 1.1) { d.w = f.c.free * RAD * (1 - Math.pow(1 - cl((t - 1.1) / 1.5), 3)); U.uBurst.value.set(d.x, d.y, d.z, (t - 1.1) * .26); if (c3) c3.K.value.set('#8fecff'); if (!f.say) { f.say = 1; w.children[0].textContent = f.c.name + ' 탈환'; w.children[1].textContent = '첫 불이 켜졌다'; w.classList.add('on'); st.done.add(f.id); labels(); } }
    if (t > 4.2 && !f.out) { f.out = 1; w.classList.remove('on'); go(hm(), 2.6); }
    if (t > 6.6) { fx = null; idle = 0; U.uBurst.value.w = 0; $('.wm-rail').style.opacity = ''; paintFree(); opt.onReclaimed && opt.onReclaimed(f.id); }
  }

  /* ── 돌리기 ── */
  const on = (e, n, f, o) => { e.addEventListener(n, f, o); offs.push(() => e.removeEventListener(n, f, o)); }, offs = [];
  on(cv, 'pointerdown', e => { if (fx) return; if (st.inf < 3.4) st.inf = 3.4; cv.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, m: 0 }; fly = null; spin = 0; cv.classList.add('drag'); });
  on(cv, 'pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = mix(tall ? .34 : .22, .022, sm(0, 1, v.z)); drag.x = e.clientX; drag.y = e.clientY; drag.m += Math.abs(dx) + Math.abs(dy); v.lon -= dx * k; v.lat = cl(v.lat + dy * k, -70, 75); spin = -dx * k; idle = 0; });
  const up = e => { if (!drag) return; const tap = drag.m < 6 && e.type === 'pointerup'; drag = null; cv.classList.remove('drag'); if (tap) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let b = null, bd = tall ? 26 : 20; for (const m of marks.values()) if (m.xy && m.xy[2] > .4) { const d = Math.hypot(m.xy[0] - x, m.xy[1] - y); if (d < bd) { bd = d; b = m; } } if (b) pick(b.c.id); } };
  on(cv, 'pointerup', up); on(cv, 'pointercancel', up); on(cv, 'wheel', e => { e.preventDefault(); if (fx) return; if (st.pick) { if (e.deltaY > 0) close(); return; } fly = null; idle = 0; v.z = cl(v.z - Math.sign(e.deltaY) * .06, 0, .5); }, { passive: false });
  on(window, 'keydown', e => { if (e.key === 'Escape' && st.pick) close(); });
  const ro = new ResizeObserver(() => { resize(); labels(); }); ro.observe(root);

  /* ── 매 장 ── */
  function step(dt) {
    st.t += dt; U.uT.value = st.t; if (st.inf < 9) { st.inf = Math.min(9, st.inf + dt * (st.inf < 3.4 ? .95 : 6)); } U.uInf.value = st.inf;
    if (msgT > 0 && (msgT -= dt) <= 0) $('.wm-msg').classList.remove('on');
    if (fly) { const f = fly; f.t += dt; const u = ease(cl(f.t / f.T)); v.lon = f.s.lon + f.d.lon * u; v.lat = f.s.lat + f.d.lat * u; v.z = f.s.z + f.d.z * u; if (f.t >= f.T) { fly = null; f.done && f.done(); } }
    else if (!drag && !st.pick && !fx) { v.lon += spin; spin *= Math.pow(.04, dt); idle += dt; const h = hm(); if (idle > 6 && (Math.abs(turn(v.lon - h.lon)) > 24 || Math.abs(v.lat - h.lat) > 14 || v.z > .02)) { idle = 0; go(h, 2.6); } else if (idle > .6 && !still && v.z < .02) v.lon += dt * 1.5 * Math.cos(st.t * .16); }
    if (fx) runFx(dt); const e = 1 - Math.pow(.02, dt); off = [mix(off[0], offTo[0], e), mix(off[1], offTo[1], e)]; place();
    for (const a of arcs) { a.m.uniforms.uOn.value = cl((st.inf - .2) / Math.max(.4, a.w)); if (a.extra) a.m.visible = st.extras; }
    for (const id in cities3) { const c = cities3[id], z = U.uZoom.value, sc = mix(1, .2, z), dn = st.done.has(id); c.g.visible = st.inf > 3.2; c.beam.scale.set(mix(1.15, .5, z), mix(dn ? .30 : .24, .16, z), mix(1.15, .5, z)); c.V.value = st.pick === id && !dn ? .35 : 1; c.rings.forEach((r, i) => { const p = still ? (i + 1) / 2 : (st.t * .42 + i * .5) % 1; r.scale.setScalar(mix(.012, .085, p) * sc); r.material.uniforms.uV.value = (1 - p) * .9; }); c.g.updateMatrixWorld(); }
    if (boss) { const want = (st.pick === 'seoul' && !st.done.has('seoul')) || (fx && fx.id === 'seoul') ? 1 : 0, u = boss.u; if (!fx && !want && u.uShow.value <= 0) u.uDie.value = 0; u.uShow.value = cl(u.uShow.value + (want && v.z > .6 ? dt / 1.1 : -dt / .5)); boss.wrap.visible = u.uShow.value > 0 && u.uDie.value < 1; }
    track(); comp.render(dt);
  }
  let last = 0, ft = [], raf = 0;
  const loop = now => { raf = requestAnimationFrame(loop); if (st.paused || !built) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000 || .016), real = now - last; last = now; step(dt);
    if (ft && real < 1000) { ft.push(real); if (ft.length === 90) { const m = ft.sort((a, b) => a - b)[45]; if (m > 28 && lowK > .5) { lowK = lowK > .8 ? .72 : .5; if (lowK === .5) bloom.enabled = false; resize(); ft = []; } else ft = null; } } };   // 느린 기기는 그리는 점 수를 줄임
  const ready = (async () => {
    const land = fetch(HERE + 'world-map/land.json').then(r => { if (!r.ok) throw new Error('land.json ' + r.status); return r.json(); }); await Promise.all([land.then(build), document.fonts ? Promise.race([Promise.all([document.fonts.load("20px Orbit", '서울'), document.fonts.load("15px 'IBM Plex Sans KR'", '서울')]).catch(() => {}), new Promise(r => setTimeout(r, 1500))]) : 0]);
    if (st.dead) return; resize(); labels(); place(); off = [...offTo]; if (st.inf < 9) go(hm(), 3.6); step(.001); $('.wm-ld').classList.add('off'); raf = requestAnimationFrame(loop);
    api.boss = loadBoss().catch(e => console.warn('어둑시니 투영을 못 띄움', e));   // 없어도 화면은 그대로 씀
  })();
  ready.catch(e => { console.error(e); $('.wm-ld').textContent = '지구본을 불러오지 못했어요. 새로고침해 주세요.'; });
  const api = { ready, pick, home: () => close(), reclaim, step, stateOf: id => stateOf(byId(id)), pause: p => { st.paused = p; }, get view() { return { ...v, pick: st.pick, busy: !!(fly || fx), done: [...st.done], boss: !!boss }; },
    set(done) { if (fx) return; st.done = new Set(done); if (boss) boss.u.uDie.value = boss.u.uShow.value = 0; if (built) { paintFree(); labels(); close(); } },
    setExtras(b) { st.extras = !!b; if (built) labels(); },
    dispose() { st.dead = true; cancelAnimationFrame(raf); ro.disconnect(); offs.forEach(f => f()); scene.traverse(o => { o.geometry && o.geometry.dispose(); if (o.material) { for (const k of ['uAll', 'uNear']) o.material.uniforms?.[k]?.value.dispose(); o.material.dispose(); } }); comp.dispose(); R.dispose(); root.remove(); } };
  return api;
}
