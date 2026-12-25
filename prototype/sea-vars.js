/* 바다가 바꾸는 싸움: 밀물과 바다 안개 — 2026-12-25, docs/BUSAN-FULL.md "바다 변수"
   전장 파일의 sea 칸을 읽는다(없으면 아무 일도 없음). 지금은 시험장에서만 씀. 켜고 끄기 = SIM.C.sea.on
     sea: { tide: { side, lo, hi, shore } }   밀물. side 바다 쪽(n 위, s 아래, w 왼쪽, e 오른쪽), lo·hi 물이 빠졌을 때·찼을 때 그쪽 끝에서 물 끝까지 m,
                                              shore 전장 밖 물가의 굽은 모양 [[물가를 따라 m, 물 끝에서 뒤로 물러난 m], …] (그림만)
     sea: { fog: { side, w } }                바다 안개. side에서 밀려와 반대쪽으로 빠져나가는 폭 w m의 띠
   규칙(양쪽 기체에 똑같이): 물속은 깊을수록 느려지고(옥상·점프 중은 빼고) 불이 꺼진다. 사선이 안개를 지나면 센서가 덜 멀리 본다(먼지·비와 같은 셈).
   때는 판을 만들 때 S.R로 한 번 정해 같은 씨앗이면 다시 보기도 같다. 피해·명중 숫자는 건드리지 않는다. */
export const SEA_DEF = {
  on: 1,
  tide: { first: [5, 9], gap: [8, 14], rise: 7, hold: 14, fall: 9, slope: .05, full: 1, move: { 이족: .68, '4족': .76, 캐터필러: .8 }, douse: .5 },   // first 첫 물이 들어오기까지, gap 다음 물까지, slope 물 끝에서 1m 들어갈 때 깊어지는 m, full 이 깊이부터 가장 느림, douse 이 깊이부터 불이 꺼짐
  fog: { first: [3, 7], gap: [8, 15], v: 6, occ: .8, path: 16 },   // v 띠가 움직이는 m/초, occ 다 가렸을 때 센서 가림, path 안개 속을 이만큼 지나면 다 가림
  warn: 2.5,
};
const cl = v => Math.max(0, Math.min(1, v)), sm = v => { v = cl(v); return v * v * (3 - 2 * v); };

export function installSea(SIM) {
  const C = SIM.C; if (!C.sea) C.sea = JSON.parse(JSON.stringify(SEA_DEF));
  const K = C.sea, rr = (S, q) => q[0] + S.R() * (q[1] - q[0]);
  const len = side => side === 'n' || side === 's' ? C.depth : C.arena;
  const from = (side, x, y) => side === 'n' ? y : side === 's' ? C.depth - y : side === 'w' ? x : C.arena - x;   // 바다 쪽 끝에서 몇 m
  const front = (Q, t) => { const T = Q.tide; if (!T) return 0; for (const t0 of T.at) { const u = t - t0; if (u < 0) break; if (u < K.tide.rise) return T.lo + (T.hi - T.lo) * sm(u / K.tide.rise); if (u < K.tide.rise + K.tide.hold) return T.hi; if (u < K.tide.rise + K.tide.hold + K.tide.fall) return T.hi - (T.hi - T.lo) * sm((u - K.tide.rise - K.tide.hold) / K.tide.fall); } return T.lo; };
  const bank = (Q, t) => { const F = Q.fog; if (!F) return null; const L = len(F.side), dur = (L + F.w) / K.fog.v; for (const t0 of F.at) { const u = t - t0; if (u >= 0 && u < dur) return { c: -F.w / 2 + u * K.fog.v, w: F.w, k: cl(u / 3) * cl((dur - u) / 3) }; } return null; };
  const depthAt = (S, x, y) => S.sea && S.sea.tide && K.on ? Math.max(0, (S.sea.front - from(S.sea.tide.side, x, y)) * K.tide.slope) : 0;
  const slowAt = (S, legs, x, y) => { const d = depthAt(S, x, y); return d > 0 ? 1 - (1 - (K.tide.move[legs] ?? 1)) * cl(d / K.tide.full) : 1; };
  const wades = (S, a) => !(a.elev > .3) && !(a.boost && a.boost.hop) && !(a.b && a.b.tall);
  const api = {
    begin(S, spec) {   // 판을 만든 바로 뒤에 한 번. 때를 미리 다 정해 둠
      S.sea = null; if (!spec || !K.on) return null;
      const times = (first, gap, dur) => { const at = [rr(S, first)]; while (at[at.length - 1] < 900) at.push(at[at.length - 1] + dur + rr(S, gap)); return at; }, Q = {};
      if (spec.tide) Q.tide = { ...spec.tide, at: times(K.tide.first, K.tide.gap, K.tide.rise + K.tide.hold + K.tide.fall), n: 0, st: '' };
      if (spec.fog) Q.fog = { w: 46, ...spec.fog, at: times(K.fog.first, K.fog.gap, (len(spec.fog.side) + (spec.fog.w || 46)) / K.fog.v), n: 0, st: '' };
      Q.front = Q.tide ? Q.tide.lo : 0; Q.bank = null; return S.sea = Q;
    },
    step(S) {   // 매 걸음: 물 끝과 안개 자리, 알림 이벤트, 물속에서 불 끄기
      const Q = S.sea; if (!Q || !K.on) return; const t = S.time, say = (k, st) => S.events.push({ t, type: 'sea', k, st });
      if (Q.tide) { Q.front = front(Q, t); const T = Q.tide, t0 = T.at[T.n], D = K.tide; if (!T.st && t >= t0 - K.warn) { T.st = 'warn'; say('tide', 'warn'); } else if (T.st === 'warn' && t >= t0 + D.rise + D.hold) { T.st = 'fall'; say('tide', 'fall'); } else if (T.st === 'fall' && t >= t0 + D.rise + D.hold + D.fall) { T.st = ''; T.n++; }
        for (const a of [S.A, S.B]) { a.wade = wades(S, a) ? depthAt(S, a.x, a.y) : 0; if (a.wade >= D.douse && a.t.burn > 0) { a.t.burn = 0; S.events.push({ t, type: 'sea', k: 'douse', st: 'go', who: a === S.A ? 'A' : 'B' }); } } }
      if (Q.fog) { Q.bank = bank(Q, t); const F = Q.fog, t0 = F.at[F.n]; if (!F.st && t >= t0 - K.warn) { F.st = 'on'; say('fog', 'warn'); } else if (F.st && t > t0 && !Q.bank) { F.st = ''; F.n++; say('fog', 'end'); } }
    },
    move: (S, a) => S.sea && S.sea.tide && K.on && wades(S, a) ? slowAt(S, a.b.legs, a.x, a.y) : 1,
    cost: (S, legs, x, y) => 1 / slowAt(S, legs, x, y) - 1,   // 길 찾기: 물속 칸은 느려지는 만큼 멀게
    occ(S, a, b) {   // 두 기체 사이 사선이 안개 띠를 지나는 길이만큼 가림
      const B = S.sea && K.on && S.sea.bank; if (!B) return 0; const s = S.sea.fog.side, p = from(s, a.x, a.y), q = from(s, b.x, b.y), lo = B.c - B.w / 2, hi = B.c + B.w / 2, L = Math.hypot(a.x - b.x, a.y - b.y), span = Math.abs(p - q);
      const inside = span < .5 ? (p > lo && p < hi ? 1 : 0) : Math.max(0, Math.min(hi, Math.max(p, q)) - Math.max(lo, Math.min(p, q))) / span; return K.fog.occ * B.k * cl(inside * L / K.fog.path); },
    depthAt, from,
  };
  SIM.setSea(api); return api;
}

/* ── 그림 ── */
const FSW = `varying vec2 q;varying float h;uniform float F,t,k,sl;uniform vec3 cD,cM,cF;
float r(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+vec2(1,1)),f.x),f.y);}
void main(){float w=n(q*vec2(.12,.2)+t*.18)*3.2+n(q*vec2(.5,.8)-t*.3)*1.1,d=h-w+1.6;if(d<0.)discard;float a=n(q*vec2(.35,1.1)+vec2(t*.25,-t*.35)),b=n(q*vec2(1.1,3.1)-vec2(t*.3,t*.5));
vec3 c=mix(cM,cD,clamp(d*.035,0.,1.));c*=.86+.3*a;float e=smoothstep(2.4,0.,d)*(.55+.6*b),l=smoothstep(.62,.7,n(vec2(q.x*.09,d*.42-t*.55)))*smoothstep(26.,2.,d)*step(.42,b)*.8;
gl_FragColor=vec4(mix(c,cF,clamp(e+l,0.,1.)),clamp(.5+d*.03,0.,.84)*k+e*.3);
#include <colorspace_fragment>
}`;
export function seaView(SIM) {
  const T = window.THREE, SC = .41; let G = null;
  const K = () => SIM.C.sea, say = (a, b) => window.RING3 && RING3.say(a, b, ' brk'), snd = (k, o) => window.SND && SND.play && SND.play(k, o);
  const puff = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 30 * Math.sqrt(i / 26), x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r * .7, R = 20 + (i * 7) % 13, G2 = g.createRadialGradient(x, y, 0, x, y, R); G2.addColorStop(0, 'rgba(255,255,255,.17)'); G2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G2; g.fillRect(0, 0, 128, 128); } return new T.CanvasTexture(c); };
  function drop() { if (!G) return; for (const o of G.all) { o.removeFromParent(); if (o.geometry && !o.isSprite) o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } G = null; }
  function setup(b) { drop(); const L = window.FEEL3 && FEEL3.L3 || 5, all = [], add = (o, ord) => { o.layers.set(L); o.renderOrder = ord; o.frustumCulled = false; b.scene.add(o); all.push(o); return o; }, Q = b.S.sea, C = SIM.C; G = { b, S: b.S, all, ev: 0, t: 0, last: performance.now(), seen: {}, rings: [] };
    if (Q.tide) { const s = Q.tide.side, W = 300, D = Q.tide.hi + 14, geo = new T.PlaneGeometry(W, D, 60, 40), P = geo.attributes.position, d = new Float32Array(P.count), sh = Q.tide.shore || [[0, 0]], back = u => { let i = 0; while (i < sh.length - 2 && u > sh[i + 1][0]) i++; const a = sh[i], c = sh[i + 1] || a; return a[1] + (c[1] - a[1]) * cl((u - a[0]) / ((c[0] - a[0]) || 1)); };
      const X = C.arena / 2, Y = C.depth / 2; for (let i = 0; i < P.count; i++) { const u = P.getX(i), e = P.getY(i) + D / 2, x = s === 'w' ? e - X : s === 'e' ? X - e : u, z = s === 'n' ? e - Y : s === 's' ? Y - e : u; P.setXYZ(i, x * SC, 0, z * SC); d[i] = e + back(u); } geo.setAttribute('dd', new T.BufferAttribute(d, 1));
      const c = Q.tide.col || [0x2c7d90, 0x6bb4b6, 0xf2f6f2]; G.sea = add(new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { F: { value: 0 }, t: { value: 0 }, k: { value: 1 }, sl: { value: K().tide.slope * SC }, cD: { value: new T.Color(c[0]) }, cM: { value: new T.Color(c[1]) }, cF: { value: new T.Color(c[2]) } },
        vertexShader: `attribute float dd;varying vec2 q;varying float h;uniform float F,t,sl;void main(){h=F-dd;vec3 p=position;q=p.xz/${SC};p.y=.05+clamp(h*sl,0.,.42)+sin(q.x*.21+t*1.3)*.012+sin(q.y*.33-t*1.7)*.012;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`, fragmentShader: FSW })), 3);
      const rg = new T.RingGeometry(.72, 1, 28).rotateX(-Math.PI / 2); G.rings = Array.from({ length: 10 }, () => { const m = add(new T.Mesh(rg.clone(), new T.MeshBasicMaterial({ color: 0xf4faf8, transparent: true, depthWrite: false, opacity: 0 })), 4); m.visible = false; m.userData.t = 9; return m; }); G.gait = { A: 0, B: 0 }; }
    if (Q.fog) { const tex = puff(), col = new T.Color(Q.fog.col ?? 0xc4ced4); G.puffs = Array.from({ length: 34 }, (_, i) => { const m = add(new T.Sprite(new T.SpriteMaterial({ map: tex, color: col, transparent: true, depthWrite: false, opacity: 0 })), 40), f = n => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); }; m.userData = { u: (i % 17 + f(1) * .8) / 17 - .5, d: (i < 17 ? -.24 : .24) + (f(2) - .5) * .34, y: f(3) * 1.5, s: 11 + f(4) * 6, p: f(5) * 6 }; m.center.set(.5, .16); m.scale.set(m.userData.s, m.userData.s * .42, 1); return m; }); } }
  function read() { const S = G.S; for (; G.ev < S.events.length; G.ev++) { const e = S.events[G.ev]; if (e.type !== 'sea') continue; const id = e.k + e.st, n = G.seen[id] = (G.seen[id] || 0) + 1;
      if (e.k === 'tide' && e.st === 'warn') { snd('ult.riser', { all: true, vol: .5, rate: .6 }); if (n < 3) say('밀물이 들어옵니다', '물속에서는 느려집니다. 도로 쪽으로 올라가세요'); }
      else if (e.k === 'fog' && e.st === 'warn') { snd('ult.freeze', { all: true, vol: .5, rate: .7 }); if (n < 3) say('바다 안개가 몰려옵니다', '안개 너머는 센서가 잘 찾지 못합니다'); }
      else if (e.k === 'douse' && e.who === 'A' && n < 3) say('불이 꺼졌습니다', '바닷물이 불길을 식혔습니다'); } }
  return { get state() { return G && { front: G.S.sea && G.S.sea.front, bank: G.S.sea && G.S.sea.bank }; }, drop,
    tick(b) { if (!b || !b.scene || !b.S) return drop(); const S = b.S; if (!S.sea || !K().on) return drop(); if (!G || G.S !== S || G.b !== b) setup(b); const now = performance.now(), dt = Math.min(.1, (now - G.last) / 1000); G.last = now; G.t += dt; read(); const Q = S.sea, C = SIM.C;
      if (G.sea) { const U = G.sea.material.uniforms; U.F.value = Q.front; U.t.value = G.t;
        for (const w of ['A', 'B']) { const a = S[w], R = b.R && b.R[w]; if (!R || !R.mirror || !(a.wade > .12) || a.dead) continue; G.gait[w] -= dt * (.6 + Math.min(2, Math.hypot(a.vx || 0, a.vy || 0) / 4)); if (G.gait[w] > 0) continue; G.gait[w] = .5; const m = G.rings.find(o => o.userData.t > 1); if (!m) continue; m.userData.t = 0; m.visible = true; m.position.set(R.mirror.position.x, .09 + Math.min(.42, a.wade * SC), R.mirror.position.z); }
        for (const m of G.rings) { if (!m.visible) continue; const u = m.userData.t += dt / 1.1; if (u >= 1) { m.visible = false; m.userData.t = 9; continue; } const s = .7 + 1.7 * Math.sqrt(u); m.scale.set(s, 1, s); m.material.opacity = .6 * (1 - u); } }
      if (G.puffs) { const B = Q.bank, s = Q.fog.side, X = C.arena / 2, Y = C.depth / 2, along = s === 'n' || s === 's' ? 230 : 210; for (const m of G.puffs) { m.visible = !!B; if (!B) continue; const o = m.userData, e = B.c + o.d * B.w * 1.2, u = o.u * along + Math.sin(G.t * .13 + o.p) * 5, x = s === 'w' ? e - X : s === 'e' ? X - e : u, z = s === 'n' ? e - Y : s === 's' ? Y - e : u;
          m.position.set(x * SC, o.y + Math.sin(G.t * .3 + o.p) * .15, z * SC); const cd = b.cam ? m.position.distanceTo(b.cam.position) : 20; m.material.opacity = .85 * B.k * cl((cd - 3) / 7); } } } };
}
