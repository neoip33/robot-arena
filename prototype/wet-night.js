/* 비 오는 밤 톤과 젖은 바닥 — 개발 3팀, 2026-12-22 (윤호 지시문 1·2번: 어둡고 차가운 배경, 젖은 바닥 반사)
     WET3.tone(맵 묶음, 0~1)  도시 재질 색을 한 번 어둡고 차갑게(간판·불 켜진 창·빛 번짐은 그대로). 조명을 굽기 전에 부름
     맵이 넓어지면: 맵 묶음에 wetFloor {w,d,x,z}(단위 m)를 주면 거울 바닥이 그 크기가 됨(기본 220×25). holes [[x0,z0,x1,z1]]는 거울을 비울 자리(물길)
     WET3.setup(b)            비 줄기·바닥 물결(그리기 2번), '높음'은 바닥 거울(기체·간판·폭발이 젖은 노면에 비침)
     WET3.mirror(b)           '높음'에서 화면을 그리기 직전에 거울 그림을 한 번 더 그림(가로세로 절반, 바닥·하늘·먼 배경은 뺌) */
(function () {
  const T = window.THREE; if (!T) return;
  const CFG = { tint: [.25, .31, .42], cover: [.42, .48, .58], mark: .36, back: .45, rain: { 높음: 900, 보통: 600, 낮음: 260 }, drops: { 높음: 70, 보통: 40, 낮음: 0 }, res: .5, refl: .95, lights: [1.75, 1.35] };
  const C = new T.Color();
  function tone(root, k = CFG.tint, back) {
    root.traverse(o => { if (!o.isMesh || !o.material) return; for (const m of [].concat(o.material)) { if (m.userData.wet) continue; m.userData.wet = 1; if (!m.color || m.blending === T.AdditiveBlending) continue;
      if (m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshStandardMaterial) { C.setRGB(...k); m.color.multiply(C); if (m.emissive && m.emissiveMap) m.color.multiplyScalar(1) }
      else if (m.isMeshBasicMaterial && !m.transparent) { const n = o.name || ''; if (/^mark/.test(n)) m.color.multiply(C.setRGB(CFG.mark * .9, CFG.mark * .96, CFG.mark * 1.1)); else if (back) m.color.multiplyScalar(CFG.back) } } });
  }
  function city(map, scene) {
    const L = map.look || CFG; CFG.mark = map.mood ? map.mood.mark : .36; CFG.back = map.mood ? map.mood.back : .45;   // 맵 묶음이 look {tint, cover}를 주면 그 색으로(2탄 서울)
    for (const id in map.covers || {}) tone(map.covers[id].group, L.cover); if (map.groups.backdrop) tone(map.groups.backdrop, L.tint, true); tone(map.root, L.tint);
    if (map.mood) return;   // 낮·노을·밤비(seoul-real-variants.js mood)는 하늘과 안개 색을 그대로 씀
    if (map.groups.sky) map.groups.sky.traverse(o => { const m = o.material; if (!m || !m.uniforms) return; for (const u of Object.values(m.uniforms)) if (u.value && u.value.isColor && !m.userData.wet) u.value.multiply(C.setRGB(.5, .6, .72)); m.userData.wet = 1 });
    C.setRGB(.4, .52, .68); scene.background.multiply(C); scene.fog.color.multiply(C);
  }
  /* ── 비 ── */
  const RV = `attribute vec4 iR;uniform float t;uniform vec3 uC;varying vec2 u;varying float vA;void main(){u=position.xy*2.;vec3 B=vec3(34.,13.,20.);vec3 p=iR.xyz*B;p.y=mod(p.y-t*(15.+6.*iR.w),B.y);p.x=mod(p.x+p.y*.16-uC.x,B.x)+uC.x-B.x*.5;p.z=mod(p.z-uC.z,B.z)+uC.z-B.z*.5;
 vec3 a=normalize(vec3(.16,1.,0.)),d=normalize(cameraPosition-p),s=normalize(cross(a,d));float L=.55+.7*iR.w,dist=length(cameraPosition-p);p+=a*position.y*L+s*position.x*(.010+.0011*dist);vA=smoothstep(2.,5.,dist)*(.35+.65*iR.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const RF = `uniform vec3 col;uniform float o;varying vec2 u;varying float vA;void main(){float g=(1.-abs(u.x))*smoothstep(-1.,.6,u.y)*smoothstep(1.,.8,u.y);gl_FragColor=vec4(col,g*vA*o);
 #include <colorspace_fragment>
}`;
  const DV = `attribute vec4 iR;uniform float t;uniform vec3 uC;varying vec2 u;varying float f;void main(){u=position.xy*2.;float T=t*1.5+iR.w*9.,c=floor(T);f=fract(T);vec2 h=fract(sin(vec2(iR.x*91.7+c*3.1,iR.y*57.3+c*7.7))*4375.5);vec3 p=vec3(uC.x+(h.x-.5)*26.,.05,uC.z+(h.y-.5)*9.);p.xz+=position.xy*(.12+.2*iR.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
  const DF = `uniform vec3 col;uniform float o;varying vec2 u;varying float f;void main(){float r=length(u);float g=smoothstep(.13,.0,abs(r-.15-.8*f))+.7*smoothstep(.10,.0,abs(r-.05-.5*f));gl_FragColor=vec4(col,g*(1.-f)*(1.-f)*o);
 #include <colorspace_fragment>
}`;
  /* ── 발이 물을 밟는 순간: 발밑에서 퍼지는 물고리와 튀는 물방울(그리기 1번, 돌려 씀) ── */
  const SN = 10, SV = `attribute vec4 iR;attribute float iS;uniform float t;varying vec2 u;varying float f;varying float k;void main(){u=position.xy*2.;f=clamp((t-iR.w)/.55,0.,1.);k=step(iR.w,t)*step(t,iR.w+.55);vec3 p=vec3(iR.x,.055,iR.y);p.xz+=position.xy*iS*(.55+.45*f);gl_Position=k>.5?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.);}`;
  const SF = `uniform vec3 col;uniform float o;varying vec2 u;varying float f;varying float k;void main(){float r=length(u),a=atan(u.y,u.x),g=smoothstep(.10,.0,abs(r-.3-.6*f))+.5*smoothstep(.06,.0,abs(r-.15-.4*f));float s=step(.72,sin(a*13.+sin(a*5.)*2.))*smoothstep(.16,.0,abs(r-.42-.5*f));gl_FragColor=vec4(col,(g*.6+s)*(1.-f)*(1.-f)*o*step(r,1.));
 #include <colorspace_fragment>
}`;
  function step(R, heavy) { if (!W || !W.step) return; const s = W.step, i = s.i = (s.i + 1) % SN, p = R.mirror.position, a = s.m.geometry.attributes, sd = (R.wetF = -(R.wetF || 1)), y = R.mirror.rotation.y, w = .55 * (R.hk || 1); a.iR.setXYZW(i, p.x + Math.sin(y) * sd * w, p.z + Math.cos(y) * sd * w, 0, W.t); a.iS.setX(i, (heavy ? 2.5 : 2) * (R.hk || 1)); a.iR.needsUpdate = a.iS.needsUpdate = true; }
  function quads(n, vs, fs, U, L3, order) { const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('iR', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: U, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.frustumCulled = false; m.layers.set(L3); m.renderOrder = order; return m }
  /* ── 젖은 노면 거울: 뒤집은 카메라로 절반 크기 그림을 그려 노면 판에 비춤. 세로로 길게 뭉개고 물결로 흔듦 ── */
  const MV = `uniform mat4 tm;varying vec4 q;varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;q=tm*p;gl_Position=projectionMatrix*viewMatrix*p;}`;
  const MF = `uniform sampler2D map;uniform float t,k;uniform vec3 uC;uniform vec4 uH[4];varying vec4 q;varying vec3 w;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.3);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){for(int i=0;i<4;i++)if(w.x>uH[i].x&&w.x<uH[i].z&&w.z>uH[i].y&&w.z<uH[i].w)discard;   // uH = 물길처럼 바닥을 파낸 자리
 vec2 u=q.xy/q.w;float a=n(w.xz*vec2(1.3,5.)+vec2(0.,t*.25)),b=n(w.xz*vec2(3.7,15.)-vec2(t*.2,0.)),pd=smoothstep(.36,.62,n(w.xz*vec2(.42,.8)+7.)*.7+n(w.xz*vec2(1.4,2.7))*.3);   // pd = 물이 고인 자리
 float jx=((a-.5)*.009+(b-.5)*.007)*(1.1-.6*pd),st=mix(.040,.012,pd);vec3 c=vec3(0.);float W=0.;for(int i=0;i<7;i++){float f=float(i)/6.-.5,g=1.-abs(f)*1.2;c+=min(texture2D(map,u+vec2(jx*(1.+f),(f+(b-.5)*.5)*st*2.)).rgb,vec3(3.))*g;W+=g;}c/=W;
 float l=max(c.r,max(c.g,c.b)),br=mix(.55+.75*smoothstep(.35,.65,b*.6+a*.4),1.,pd*.6);vec3 V=normalize(cameraPosition-w);float fr=mix(.42,1.,pow(max(0.,1.-V.y),2.));
 float e=smoothstep(1.,.75,abs(w.x-uC.x)/30.)*k*fr*br*mix(.55,1.,pd);gl_FragColor=vec4(c*(.75+.65*smoothstep(.12,.7,l))*e,.30*pd*k);   // 물이 고인 곳은 노면이 더 어두움
 #include <colorspace_fragment>
}`;
  let W = null;
  function setup(b, L3) {
    if (!b.map || b.mapKey !== 'seoul') { W = null; return } const old = W && W.b === b ? W : null; if (old) { b.scene.remove(old.rain); old.drop && b.scene.remove(old.drop); old.floor && b.scene.remove(old.floor); old.rt && old.rt.dispose() }
    const Q = b.Qn || '보통', MD = b.map.mood, wet = MD ? MD.rain : 1, refl = MD ? MD.refl : 1, U = { t: { value: old ? old.t : 0 }, uC: { value: new T.Vector3() }, col: { value: new T.Color(0xa9c4e6) }, o: { value: .42 } }, U2 = { ...U, col: { value: new T.Color(0x9fb8d8) }, o: { value: .38 } };
    W = { b, t: U.t.value, U, L3, rain: quads(Math.round(CFG.rain[Q] * (wet || 0)) || 1, RV, RF, U, L3, 11), Q }; W.rain.visible = wet > 0; b.scene.add(W.rain); if (CFG.drops[Q] && wet) { W.drop = quads(CFG.drops[Q], DV, DF, U2, L3, 3); b.scene.add(W.drop) }
    if (wet && Q !== '낮음') { const m = quads(SN, SV, SF, { ...U, col: { value: new T.Color(0xc4d6ea) }, o: { value: .75 } }, L3, 3); for (let i = 0; i < SN; i++) m.geometry.attributes.iR.setW(i, -9); m.geometry.setAttribute('iS', new T.InstancedBufferAttribute(new Float32Array(SN).fill(2), 1)); b.scene.add(m); W.step = { m, i: 0 }; }
    b.map.root.traverse(o => { if (o.name === 'rain') o.visible = false });
    if (Q === '높음' && refl) {
      W.rt = new T.WebGLRenderTarget(64, 64, { type: T.HalfFloatType }); W.cam = new T.PerspectiveCamera(); W.cam.layers.set(L3);
      const M = { map: { value: W.rt.texture }, tm: { value: new T.Matrix4() }, t: U.t, k: { value: CFG.refl * refl }, uC: U.uC }, k = b.map.root.scale.x, F = b.map.wetFloor || { w: 220, d: 25, x: 0, z: 0 }, g = new T.PlaneGeometry(F.w * k, F.d * k).rotateX(-Math.PI / 2); W.M = M; M.uH = { value: [0, 1, 2, 3].map(i => { const h = (F.holes || [])[i] || [0, 0, 0, 0]; return new T.Vector4(h[0] * k, h[1] * k, h[2] * k, h[3] * k) }) };   // 맵 묶음이 wetFloor {w,d,x,z}(m)를 주면 그 크기로
      W.floor = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: MV, fragmentShader: MF, uniforms: M, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); W.floor.position.set((F.x || 0) * k, .012, (F.z || 0) * k); W.floor.renderOrder = .95; W.floor.frustumCulled = false; W.floor.layers.set(L3); b.scene.add(W.floor);
    }
  }
  function tick(dt) { if (!W) return; W.U.t.value = W.t = (W.t + dt) % 500; const c = W.b.cam; W.U.uC.value.set(c.position.x, 0, 0) }
  const P = new T.Plane(), CP = new T.Vector4(), QV = new T.Vector4(), LK = new T.Vector3(), SZ = new T.Vector2();
  // 노면에 안 비쳐도 티가 안 나는 것: 길바닥에 깔린 어두운 소품(거리·잔해의 불투명 조각)과 userData.noMirror를 단 것. 간판·불빛·기체·폭발·건물 벽은 비침
  // 거울에는 기체 몸만 비춤: 그림자, 외곽선, 가려진 곳 빗금은 물결에 흐려져 안 보이는데 삼각형은 몸보다 많았음(2026-12-25)
  function bots(b) { const L = []; for (const R of [b.R.A, b.R.B]) if (R) { L.push(R.shadow); if (!WET3.mirrorOutline) for (const q of R.bat || []) if (q.ol) L.push(q.B); } return L }
  function dull(b) { if (W.dull) return W.dull; const L = W.dull = [], G = b.map.groups; b.map.root.traverse(o => { if (o.userData.noMirror) L.push(o) }); for (const g of [G.street, G.detail]) if (g) g.traverse(o => { const m = o.material; if (o.isMesh && m && !Array.isArray(m) && !m.transparent && (m.isMeshToonMaterial || o.userData.bk && o.userData.bk.M.isMeshToonMaterial)) L.push(o) }); return L }
  function mirror(b) {
    if (!W || W.b !== b || !W.floor) return; const c = b.cam, m = W.cam, r = b.ren; if (c.position.y < .15 || WET3.mirrorOff) { W.floor.visible = false; W.fresh = 0; return } W.floor.visible = true;
    // 거울 그림은 두 장에 한 번만 새로 그림(물결에 흐려져 티가 안 남). 비추는 자리(tm)는 그림을 그린 때의 카메라 것을 그대로 씀. 카메라가 홱 바뀐 장면(컷)은 바로 새로 그림
    if (W.fresh && !W.odd && W.at.distanceTo(c.position) < 1.2 && W.look.angleTo(c.quaternion) < .12) { W.odd = 1; return } W.odd = 0; W.fresh = 1; (W.at ||= new T.Vector3()).copy(c.position); (W.look ||= new T.Quaternion()).copy(c.quaternion);
    r.getDrawingBufferSize(SZ); const w = Math.max(64, Math.round(SZ.x * CFG.res)), h = Math.max(64, Math.round(SZ.y * CFG.res)); if (W.rt.width !== w || W.rt.height !== h) W.rt.setSize(w, h);
    c.updateMatrixWorld(); LK.set(0, 0, -1).applyQuaternion(c.quaternion).add(c.position); m.position.set(c.position.x, -c.position.y, c.position.z); m.up.set(0, 1, 0); m.lookAt(LK.x, -LK.y, LK.z); m.near = c.near; m.far = 60; m.projectionMatrix.copy(c.projectionMatrix); m.updateMatrixWorld(); 
    W.M.tm.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
    // 바닥 아래는 잘라 냄(비스듬한 앞 자르기 면)
    P.setComponents(0, 1, 0, -.02).applyMatrix4(m.matrixWorldInverse); CP.set(P.normal.x, P.normal.y, P.normal.z, P.constant); const e = m.projectionMatrix.elements; QV.set((Math.sign(CP.x) + e[8]) / e[0], (Math.sign(CP.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); CP.multiplyScalar(2 / CP.dot(QV)); e[2] = CP.x; e[6] = CP.y; e[10] = CP.z + 1; e[14] = CP.w; m.projectionMatrixInverse.copy(m.projectionMatrix).invert();
    const G = b.map.groups, hide = [G.ground, G.sky, G.backdrop, G.edge, G.water, G.channel, W.rain, W.drop, W.step && W.step.m, W.floor, ...dull(b), ...bots(b)].filter(o => o && o.visible); for (const o of hide) o.visible = false;
    const rt = r.getRenderTarget(), bg = b.scene.background; b.scene.background = null; r.setRenderTarget(W.rt); r.setClearColor(0x000000, 0); r.clear(); r.render(b.scene, m); r.setRenderTarget(rt); b.scene.background = bg; for (const o of hide) o.visible = true;
  }
  window.WET3 = { CFG, tone, city, setup, tick, mirror, step, stats: () => W && { rain: W.rain.geometry.instanceCount, mirror: !!W.floor } };
})();
