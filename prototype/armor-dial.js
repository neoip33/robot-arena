/* 장갑 두께 창 (3탄 조립 화면, 2026-12-25 윤호 "아까 장갑 스크롤로 빠르게 개선해").
   예전 '장갑 분석'(탄 고르기 + 거리 막대)과 바디 칸의 얇게·기본·두껍게 단추를 하나로 합침. 끄기(예전 화면): 주소에 &dial=0
   - 막대 = 바디 정면 두께(mm). 편성에는 mm가 아니라 자리 r.plate(-1 얇게 ~ 0 기본 ~ 1 두껍게)로 저장해 바디를 바꿔도 뜻이 남음. mm로 바꾸는 식은 lab-in-trial.js mmOf
   - 색 = 그 면의 두께(정면·옆·뒤는 battle-sim.js C.side 비율). 빗금 = 고른 상대 무기가 절반 넘게 뚫는 바디 면. 두께를 못 바꾸는 하체·관제 모듈·팔은 같은 색을 어둡게, 무기는 회색. 확률은 전투 step과 같은 식(각도를 뽑아 두께 ÷ cos, 30도 넘으면 튕김)
   계산(무게·장갑)은 SIM.armorStep 하나만 씀. 여기는 화면만 */
const STOP = [[0, 0xff4f42], [40, 0xff8a34], [80, 0xf2d040], [120, 0x57cf82], [160, 0x3ab6e6], [200, 0x4a72f0]], TOP = 200;   // mm → 색. 얇으면 빨강, 두꺼우면 파랑
const hex = c => '#' + c.toString(16).padStart(6, '0');
const colOf = mm => { const m = Math.max(0, Math.min(TOP, mm)); let i = 0; while (i < STOP.length - 2 && m > STOP[i + 1][0]) i++; const [a, p] = STOP[i], [b, q] = STOP[i + 1], t = (m - a) / (b - a), f = s => Math.round((p >> s & 255) + ((q >> s & 255) - (p >> s & 255)) * t); return f(16) << 16 | f(8) << 8 | f(0); };
const FACE = [['정면', '앞', 0], ['측면', '옆', Math.PI / 2], ['후면', '뒤', Math.PI]], HIT = .5;

const CSS = `
#gDial{position:absolute;left:16px;top:14px;z-index:3;width:318px;box-sizing:border-box;padding:12px 14px 13px;border:1px solid #2c4a63;border-radius:6px;background:rgba(9,17,27,.97);color:#e3ecf4;font:13px/1.45 'IBM Plex Sans KR',sans-serif;word-break:keep-all}
#gDial[hidden],body.titleOn #gDial,body.gHold #gDial{display:none}
#gDial .hd{display:flex;align-items:baseline;gap:8px}#gDial .hd b{font:400 26px/1.1 'Orbit',sans-serif}#gDial .hd b small{font-size:14px;color:#9db1c3}#gDial .hd span{color:#9db1c3}#garage #gDial .x{margin:-4px -6px 0 auto;min-width:36px;min-height:36px;border:0;background:none;color:#9db1c3;font-size:16px}
#gDial .bar{position:relative;height:34px;margin-top:6px}#gDial .bar::before{content:'';position:absolute;left:0;right:0;top:12px;height:10px;border-radius:5px;background:var(--g)}
#gDial .bar input{position:absolute;inset:0;width:100%;height:34px;margin:0;background:none;-webkit-appearance:none;appearance:none;cursor:ew-resize;touch-action:none}
#gDial .bar input::-webkit-slider-runnable-track{height:34px;background:none}#gDial .bar input::-moz-range-track{height:34px;background:none}
#gDial .bar input::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:26px;margin-top:4px;border:2px solid #06121a;border-radius:5px;background:#fff;box-shadow:0 0 0 1px #fff}#gDial .bar input::-moz-range-thumb{width:12px;height:22px;border:2px solid #06121a;border-radius:5px;background:#fff;box-shadow:0 0 0 1px #fff}
#gDial .bar input:focus-visible{outline:2px solid #7fe8ff;border-radius:5px}
#gDial .tk{position:relative;height:30px}#garage #gDial .tk button{position:absolute;top:0;min-height:30px;padding:0 6px;border:0;background:none;color:#9db1c3;font-size:12.5px;white-space:nowrap}#garage #gDial .tk button.on{color:#7fe8ff;font-weight:600}
#gDial .nm{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 10px;padding:8px 0;border:solid #22384f;border-width:1px 0}#gDial .nm small{display:block;color:#9db1c3;font-size:12px}#gDial .nm b{font:400 16px/1.3 'Orbit',sans-serif}#gDial .nm i{margin-left:5px;font:normal 12px 'Orbit',sans-serif}#gDial .up{color:#5fd39a}#gDial .dn{color:#ff8a7c}
#gDial .foe{display:flex;align-items:center;gap:8px;margin-bottom:4px}#gDial .foe span{flex:none;color:#9db1c3}#gDial select{flex:1;min-width:0;min-height:34px;padding:0 6px;border:1px solid #2c4a63;border-radius:5px;background:#0c1621;color:#e3ecf4;font:inherit}
#garage #gDial .fc{display:grid;grid-template-columns:14px 24px 58px 1fr auto;align-items:center;gap:7px;width:100%;min-height:32px;padding:0 4px;border:0;border-radius:4px;background:none;text-align:left}#garage #gDial .fc:hover,#garage #gDial .fc.on{background:rgba(127,232,255,.1)}
#gDial .fc i{width:14px;height:14px;border-radius:3px}#gDial .fc i.h{background-image:repeating-linear-gradient(135deg,rgba(4,8,14,.75) 0 2px,transparent 2px 5px)}#gDial .fc b{font:400 14px 'Orbit',sans-serif}#gDial .fc p{height:4px;margin:0;border-radius:2px;background:#1c2c3c;overflow:hidden}#gDial .fc p u{display:block;height:100%;background:#ff8a7c}#gDial .fc em{font-style:normal;color:#c5d8e6;white-space:nowrap}
#gDial .lg{display:flex;align-items:center;gap:7px;margin-top:8px;color:#9db1c3;font-size:12px}#gDial .lg i{flex:1;height:6px;border-radius:3px;background:var(--a)}#gDial .lg u{flex:none;width:14px;height:12px;border-radius:2px;background:repeating-linear-gradient(135deg,#06101a 0 2px,#8aa0b4 2px 5px)}
body.land.dialOn .g-stats,body.land.dialOn #gAsk,body.land.dialOn #gUndo{visibility:hidden}body.land #gDial{left:10px;top:8px;width:300px;padding:8px 12px 9px}body.land #gDial .nm{margin:2px 0 5px;padding:4px 0}body.land #gDial .lg{display:none}body.land #gDial .foe{margin-bottom:0}body.land #gDial .bar{margin-top:0}
@media (max-width:900px){body:not(.land) #gDial{left:8px;right:8px;top:auto;bottom:8px;width:auto}body:not(.land) #gDial .lg{display:none}}`;

const VS = `varying vec3 vN;varying vec2 vU;
#include <common>
#include <skinning_pars_vertex>
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
vN=mat3(modelMatrix)*objectNormal;
#ifdef HM
vU=uv;
#endif
#include <begin_vertex>
#include <skinning_vertex>
#include <project_vertex>
}`;
const FS = `uniform float uMm,uFlat,uPx,uDim;uniform vec3 uK,uHit,uC[6];uniform sampler2D uMap;varying vec3 vN;varying vec2 vU;
vec3 ramp(float m){float t=clamp(m,0.,${TOP}.)/40.;vec3 c=uC[0];for(int i=1;i<6;i++)c=mix(c,uC[i],clamp(t-float(i-1),0.,1.));return c;}
void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
float h=length(n.xz),a=degrees(acos(clamp(n.z/max(h,1e-4),-1.,1.)));
float s1=smoothstep(41.,49.,a),s2=smoothstep(131.,139.,a),k=mix(mix(uK.x,uK.y,s1),uK.z,s2),hit=mix(mix(uHit.x,uHit.y,s1),uHit.z,s2);
float up=smoothstep(.45,.2,h);k=mix(k,uK.y,up);hit=mix(hit,uHit.y,up);if(uFlat>.5){k=1.;hit=0.;}
vec3 c=uMm<0.?vec3(.07,.095,.13):ramp(uMm*k);
#ifdef HM
vec3 t=texture2D(uMap,vU).rgb;c*=.62+1.1*sqrt(dot(t,vec3(.3,.6,.1)));
#endif
c*=.42+.62*max(0.,dot(n,normalize(vec3(-.35,.75,.6))))+.3*max(0.,dot(n,normalize(vec3(.7,.2,-.5))));
c*=uDim;if(uDim>.9&&uMm>=0.&&hit>.5&&mod(gl_FragCoord.x+gl_FragCoord.y,9.*uPx)<3.2*uPx)c*=.16;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;

/** D = garage.js가 넘기는 도구: { T, SIM, N3, BY, ren, host(그릴 자리), btn(여는 단추), rec, build, robot, qOf, isSh, foe() → {name, team}, look(각도), live(막대를 끄는 동안), done(놓았을 때), shut(닫을 때) } */
export function armorDial(D) {
  const { T, SIM, N3, BY } = D, C = SIM.C, el = document.createElement('div'), $ = s => el.querySelector(s), K = FACE.map(f => C.side[f[0]].armor);
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  el.id = 'gDial'; el.hidden = true; el.setAttribute('role', 'group'); el.setAttribute('aria-label', '장갑 두께');
  el.innerHTML = `<div class="hd"><b></b><span></span><button type="button" class="x" aria-label="장갑 두께 창 닫기">✕</button></div><div class="bar"><input type="range" step="1" aria-label="바디 정면 장갑 두께"></div><div class="tk"></div><div class="nm"></div><label class="foe"><span>상대 무기</span><select></select></label><div class="fs"></div><div class="lg">얇음<i></i>두꺼움<u></u>쉽게 뚫림</div>`;
  el.style.setProperty('--a', `linear-gradient(90deg,${STOP.map(s => `${hex(s[1])} ${s[0] / TOP * 100}%`).join(',')})`); D.host.append(el);
  const inp = $('input'), sel = $('select'); let open = false, guns = [], foeKey = '', worn = null, mats = [], dirty = false;
  const body = () => BY[D.rec().body], range = () => N3.plateRange(body().stats);

  // ── 이번 상대의 무기: 관통이 있는 것만(화학은 두께와 상관없이 녹임) ──
  function foes() {
    const F = D.foe(), key = JSON.stringify(F.team.map(r => [r.body, r.weps])); if (key === foeKey) return; foeKey = key; const M = new Map();
    for (const r of F.team) { const G = SIM.makeBot(D.build(r), 1, -1).guns; for (const g of G) if (g.w.pen && g.w.kind !== '화학' && !M.has(g.w.name)) M.set(g.w.name, { w: g.w, am: C.ammo[g.w.ammoKey] || C.ammo.철갑탄 }); }
    guns = [...M].map(([n, g]) => ({ n, ...g, d: g.w.kind === '근접' ? 0 : Math.min(40, g.w.range) })); guns.forEach(g => { const u = Math.min(1, g.d / g.w.range), near = g.am.near || [1, 1]; g.pen = (g.w.pen[0] + (g.w.pen[1] - g.w.pen[0]) * u) * (g.d ? g.am.pen * (near[0] + (near[1] - near[0]) * u) : 1); });
    guns.sort((a, b) => b.pen - a.pen); sel.innerHTML = guns.map((g, i) => `<option value="${i}">${PARTN.on && PARTN.kind(g.n) ? `${PARTN.of(g.n)} ${PARTN.kind(g.n)}` : PARTN.plain(g.n)} (관통 ${Math.round(g.pen)}mm)</option>`).join(''); $('.foe').hidden = !guns.length;
  }
  /** 두께 a(mm)인 면이 뚫릴 확률. battle-sim.js의 정밀 각도 식을 그대로 평균 냄 */
  function chance(g, a) {
    if (!g) return 0; const A = C.ang; if (g.w.kind === '근접' || !A.on) return g.pen >= a ? 1 : 0; let s = 0; const N = 80;
    for (let i = 0; i < N; i++) { const th = A.maxDeg * Math.pow((i + .5) / N, A.skew); if (g.pen >= a / Math.cos(th * Math.PI / 180)) s += 1 - Math.max(0, Math.min(1, (th - A.ricFrom) / (A.ricTo - A.ricFrom))); } return s / N;
  }

  // ── 기체 겉면: 재질을 잠깐 두께 색으로 바꿔 끼움. 닫거나 기체를 새로 만들기 전에 되돌림 ──
  const cols = STOP.map(s => new T.Color(s[1])), uK = { value: new T.Vector3(...K) }, uPx = { value: 1 };
  function strip() { if (!worn) return; for (const [m, o] of worn) m.material = o; for (const m of mats) m.dispose(); worn = null; mats = []; }
  function dress(R) {
    strip(); worn = []; const r = D.rec(), P = { 0: 'body', 1: 'legs', 3: 'head', 9: 'armR', 10: 'armL' }; r.weps.forEach((w, i) => { P[D.qOf(r, i)] = D.isSh(w.name) ? 'shield' : 'gun'; });
    for (const q in R.glb) { const G = R.glb[q], own = new Set(G.cols.map(c => c[0])), part = P[q] || 'gun', uMm = { value: -1 }, uHit = { value: new T.Vector3() };
      G.g.traverse(o => { if (!o.isMesh || !own.has(o.material)) return; const map = o.geometry.attributes.uv && o.material.map, m = new T.ShaderMaterial({ defines: map ? { HM: 1 } : {}, uniforms: { uMm, uHit, uK, uPx, uDim: { value: part === 'body' ? 1 : .42 }, uFlat: { value: part === 'shield' ? 1 : 0 }, uC: { value: cols }, uMap: { value: map || null } }, vertexShader: VS, fragmentShader: FS, side: o.material.side, toneMapped: false });
        m.userData.dial = { part, uMm, uHit }; worn.push([o, o.material]); mats.push(m); o.material = m; }); }
  }
  function paint() {
    const R = D.robot(); if (!R) return; if (!worn) dress(R); const A = SIM.makeBot(D.build(D.rec()), 0, 1).armor, g = guns[+sel.value]; uPx.value = D.ren.getPixelRatio();
    for (const m of mats) { const u = m.userData.dial, mm = u.part === 'gun' ? -1 : A[u.part] ?? -1; u.uMm.value = mm; if (mm >= 0) u.uHit.value.set(...K.map(k => chance(g, mm * k) > HIT ? 1 : 0)); }
  }

  // ── 글자와 숫자 ──
  const f1 = v => Math.round(v * 10) / 10, sum = r => { const b = D.build(r), l = SIM.loadOf(b); return { wt: b.bodyStat.wt, left: l.load - l.tot, spd: BY[r.legs].stats.속도 * (1 - l.spdCut) }; };
  function text() {
    const r = D.rec(), st = body().stats, [lo, base, hi] = range(), mm = Math.round(N3.mmOf(r, st)), g = guns[+sel.value], now = sum(r), was = sum({ ...r, plate: 0, armor: undefined }), W = hi - lo, pc = v => (v - lo) / W;
    $('.hd b').innerHTML = `${mm}<small>mm</small>`; $('.hd span').textContent = '바디 정면 장갑'; inp.min = lo; inp.max = hi; inp.value = mm; inp.setAttribute('aria-valuetext', `${mm}밀리미터`);
    $('.bar').style.setProperty('--g', `linear-gradient(90deg,${Array.from({ length: 9 }, (_, i) => hex(colOf(lo + W * i / 8))).join(',')})`);
    $('.tk').innerHTML = [['얇게', lo], ['기본', base], ['두껍게', hi]].map(([n, v]) => `<button type="button" data-mm="${v}" class="${v === mm ? 'on' : ''}" style="${v === lo ? 'left:-6px' : v === hi ? 'right:-6px' : `left:${8 + pc(v) * (el.clientWidth - 44)}px;transform:translateX(-50%)`}">${n} ${v}</button>`).join('');
    const cell = (k, a, b, low, u = '') => { const d = f1(a - b); return `<div><small>${k}</small><b>${f1(a)}${u}</b>${d ? `<i class="${d > 0 !== !!low ? 'up' : 'dn'}">${d > 0 ? '+' : ''}${d}</i>` : ''}</div>`; };
    $('.nm').innerHTML = cell('바디 무게', now.wt, was.wt, true) + (now.left < 0 ? `<div><small>적재 초과</small><b class="dn">${f1(-now.left)}</b></div>` : cell('남는 적재', now.left, was.left)) + cell('속도', now.spd, was.spd);
    $('.fs').innerHTML = FACE.map(([, n, a], i) => { const m = mm * K[i], p = chance(g, m); return `<button type="button" class="fc" data-a="${a}" title="기체를 돌려 ${n}쪽 보기"><i class="${p > HIT ? 'h' : ''}" style="background-color:${hex(colOf(m))}"></i><span>${n}</span><b>${Math.round(m)}mm</b><p><u style="width:${Math.round(p * 100)}%"></u></p><em>${!g ? '' : p < .005 ? '못 뚫음' : `뚫릴 확률 ${Math.round(p * 100)}%`}</em></button>`; }).join('');
  }
  function draw() { if (!open) return; foes(); text(); paint(); }
  function put(mm) { const r = D.rec(), [lo, base, hi] = range(), t = mm < base ? (mm - base) / (base - lo) : mm > base ? (mm - base) / (hi - base) : 0; delete r.armor; if (t) r.plate = Math.max(-1, Math.min(1, +t.toFixed(4))); else delete r.plate; dirty = true; text(); paint(); D.live(); }
  inp.oninput = () => put(+inp.value); inp.onchange = () => D.done(); sel.onchange = () => { text(); paint(); };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.mm) { put(+b.dataset.mm); D.done(); } else if (b.dataset.a) D.look(+b.dataset.a); else if (b.className === 'x') set(false); });
  el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); set(false); D.btn.focus(); } else if (e.key !== 'Tab') e.stopPropagation(); });
  function set(v) { if (open === v) return; open = v; el.hidden = !v; document.body.classList.toggle('dialOn', v); D.btn.classList.toggle('on', v); D.btn.style.borderColor = v ? '#f2b134' : ''; D.btn.setAttribute('aria-expanded', v); if (v) { draw(); D.look(.55); } else { strip(); const d = dirty; dirty = false; D.shut(d); } }
  D.btn.textContent = '장갑 두께'; D.btn.title = '바디 장갑 두께를 고르고 기체 겉면에서 색으로 봅니다'; D.btn.setAttribute('aria-expanded', false);
  return { get open() { return open; }, get width() { return open ? el.offsetWidth + 16 : 0; }, set, draw, strip, put: mm => { put(mm); D.done(); }, chance: i => K.map(k => chance(guns[i || 0], N3.mmOf(D.rec(), body().stats) * k)) };
}
