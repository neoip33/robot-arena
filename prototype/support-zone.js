/* 지원 포격의 바닥 예고(2026-12-25 윤호 "말 그대로 포격이니 탄막 형성으로"). 화면 전용: 승패 계산은 battle-sim.js supBarrage·supLand
   supZone 이벤트의 원 = 포탄이 떨어지는 구역(첫 발까지 안쪽이 차오름), 작은 원 = 큰 포탄 하나가 곧 떨어질 자리. 내가 부른 것은 청록, 상대가 부른 것은 붉은색
   assembly-3d.html 이 매 화면 tick(b, dt)를 부름 */
(function () {
  const T = window.THREE; if (!T) return;
  const CFG = { mine: 0x5fe6ff, foe: 0xff3a22, white: 0xfff2e0, lead: .75, sub: { 대구경: 1, 미사일: 1, 화학: 1 } };   // lead = 작은 원이 미리 뜨는 시간(초)
  const VS = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FS = `varying vec2 u;uniform float uF,uO,uT,uS;uniform vec3 uA,uB;
void main(){vec2 q=u-.5;float r=length(q)*2.;if(r>1.)discard;float w=mix(.02,.09,uS),e=smoothstep(1.-w*2.,1.-w,r),f=step(r,uF),l=smoothstep(w*1.5,0.,abs(r-uF))*step(uF,.99);
 float h=smoothstep(.62,.5,abs(fract((u.x+u.y)*mix(26.,5.,uS)-uT*.5)-.5)*2.)*.3;
 float a=(e*.95+l*.7+f*(.14+h*.5)+.05)*uO;gl_FragColor=vec4(mix(uA,uB,e*uF*.4)*(1.+e*.5),a);}`;
  const cl = v => Math.max(0, Math.min(1, v));
  let F = null;
  function mark(col, s) {
    let m = F.pool.find(o => !o.visible);
    if (!m) {
      m = new T.Mesh(F.geo, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uF: { value: 0 }, uO: { value: 0 }, uT: { value: 0 }, uS: { value: 0 }, uA: { value: new T.Color() }, uB: { value: new T.Color(CFG.white) } } }));
      m.layers.set(window.FEEL3 && FEEL3.L3 || 5); m.renderOrder = 41; m.frustumCulled = false; F.b.scene.add(m); F.pool.push(m);
    }
    m.visible = true; const U = m.material.uniforms; U.uA.value.set(col); U.uS.value = s; U.uF.value = 0; U.uO.value = 0; return m;
  }
  function tick(b, dt) {
    if (!b || !b.scene || !b.S) return; const S = b.S, C = window.BattleSim.C, SC = .41;
    if (!F || F.b !== b) F = { b, geo: new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pool: [], L: [], S: null, ev: 0, t: 0 };
    if (F.S !== S) { F.S = S; F.ev = 0; F.L.forEach(o => { if (o.m) o.m.visible = false; }); F.L = []; }
    for (; F.ev < S.events.length; F.ev++) { const e = S.events[F.ev]; if (e.type === 'supZone') F.L.push({ x: e.x, y: e.y, r: e.r, from: e.t, at: e.t0, end: e.t1 + .25, col: e.who === 'A' ? CFG.mine : CFG.foe, s: 0 }); else if (e.type === 'support' && e.rain && CFG.sub[e.kind]) F.L.push({ x: e.x, y: e.y, r: e.r, from: e.arrive - CFG.lead, at: e.arrive, end: e.arrive, col: e.who === 'A' ? CFG.mine : CFG.foe, s: 1 }); }
    if (!F.L.length) return; F.t += dt; const now = S.time + (b.acc || 0), hide = !!(b.cine || b.pit || b.result);
    F.L = F.L.filter(o => {
      if (now < o.from) return true;
      if (now > o.end + .2 || S.over) { if (o.m) o.m.visible = false; return false; }
      if (!o.m) { o.m = mark(o.col, o.s); o.m.position.set((o.x - C.arena / 2) * SC, o.s ? .085 : .07, (o.y - C.depth / 2) * SC); o.m.scale.set(o.r * 2 * SC, 1, o.r * 2 * SC); }
      const U = o.m.material.uniforms; U.uT.value = F.t; U.uF.value = cl((now - o.from) / Math.max(.1, o.at - o.from)); U.uO.value = hide ? 0 : cl((now - o.from) / .15) * cl((o.end + .2 - now) / .2) * (o.s ? .85 : 1); return true; });
  }
  window.SUPZ3 = { CFG, tick, count: () => F ? F.L.filter(o => o.m).length : 0 };
})();
