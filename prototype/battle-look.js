/* 전투 기체를 로비 기체처럼(2026-12-25 윤호 "인게임에서도 이렇게 표현 가능해?"). 체험판 3탄(시험장 포함)은 기본으로 켜짐(같은 날 윤호 "기본으로 켜기"), 화질 '높음'에서만. 끄기 &ink=0, 1·2탄에서 켜 보기 &ink=1
     ① 칠: 만화풍 3단 칠은 그대로 두고 색 대비·쇠의 하늘 반사·모서리 반짝임만 더함(재질 종류를 안 바꾸니 batchRobot3 묶음도 그대로)
     ② 먹선·틈새 그늘: 로비(lobby-look.js)와 같은 식. 기체만 깊이 그림을 한 번 더 그려 두고, 화면에서 기체가 차지하는 네모에만 덧칠함.
        장면 속 투명 물체 가운데 맨 먼저 그리므로 연기·불꽃·폭발은 먹선 위에 그대로 얹히고, 건물에 가린 곳에는 안 그려짐
     LOOK3.mat(m)   기체 재질을 만들 때(glbClone3) · LOOK3.setup(b,L3,화질)  화질이 바뀔 때(setupFx3) · LOOK3.pre(b)  한 장을 그리기 직전
     느려지면: applyLite3가 LV3.lite를 올릴 때 LOOK3.off로 먹선·그늘부터 끔(빛 번짐보다 먼저). 칠은 값 하나(U.k)라 셰이더를 다시 만들지 않음 */
(function () {
  const T = window.THREE; if (!T) return;
  const QS = new URLSearchParams(location.search), on = +(QS.get('ink') ?? (QS.get('slice') === '3' && !(window.NEW3 && NEW3.all && !NEW3.on('ink')) ? 1 : 0)) > 0;
  const CFG = { grade: 1, env: 1, line: .85, ao: 1.5, aoR: .42, r: 2.9, far: [42, 100], min: 38 };   // far = 기체 1칸(약 2.4m)이 화면 몇 점일 때 먹선이 가장 옅고(왼쪽)·가장 진한지. min보다 작으면 아예 안 그림
  const U = { k: { value: 0 } };

  /* ── ① 칠 ── */
  const OUT = 'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;';
  function mat(m) {
    if (!on || !m || m.userData.look3) return; m.userData.look3 = 1; const prev = m.onBeforeCompile, key = m.customProgramCacheKey, worn = !!m.userData.worn;   // worn = 녹슨 쇠 부품(부품 목록의 worn): 붉은 기가 황동이 아니라 녹이라서 그 자리만 광택 없이 붉게 둠
    m.onBeforeCompile = (sh, r) => {
      prev && prev.call(m, sh, r); if (!sh.fragmentShader.includes(OUT)) { console.warn('기체 칠을 못 끼움'); return; } sh.uniforms.lkK = U.k;
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', (worn ? '#define LK_WORN\n' : '') + 'uniform float lkK;\nvoid main() {').replace(OUT, `
 vec3 lkL = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
 { vec3 V=normalize(vViewPosition),N=normalize(normal),R=inverseTransformDirection(reflect(-V,N),viewMatrix),Nw=inverseTransformDirection(N,viewMatrix);
   float l=dot(lkL,vec3(.3,.59,.11)),a=dot(diffuseColor.rgb,vec3(.3,.59,.11)),f=pow(1.-clamp(dot(N,V),0.,1.),3.);
   float gold=0.;
   #ifdef USE_MAP
   { vec3 t=texture2D(map,vMapUv).rgb;float o=(t.r-t.b)/max(.03,t.r);
    #ifdef LK_WORN
    gold=smoothstep(.40,.62,o)*smoothstep(.018,.06,t.r);
    #else
    gold=smoothstep(.45,.75,o)*smoothstep(.06,.20,t.r)*step(t.b,t.g);
    #endif
   }   // 금색 테: 주황 형광 대신 바랜 황동색. 편 색을 칠하기 전의 원래 그림으로 가려 상대 기체의 청동색 칠은 그대로 둠
   #endif
   #ifdef LK_WORN
   float dull=.62-.55*gold;vec3 c=mix(mix(vec3(l),lkL,.84),min(l*1.1+.025,.6)*vec3(1.62,.76,.34),gold);
   #else
   float dull=1.;vec3 c=mix(mix(vec3(l),lkL,.84),min(l,.8)*vec3(1.50,1.00,.42),gold);
   #endif
   c*=mix(.32,1.10,smoothstep(.02,.40,l));                                                // 어두운 곳은 더 눌러 대비를 줌
   c*=mix(.58,1.12,smoothstep(-.7,.65,Nw.y));                                             // 아래를 보는 면은 어둡게
   float sky=smoothstep(.22,.34,R.y)*(1.-smoothstep(.55,.78,R.y))*.7+smoothstep(.84,.92,R.y)*1.,gnd=smoothstep(-.12,-.02,R.y)*(1.-smoothstep(.02,.10,R.y));   // 하늘 띠·지평선 한 줄: 쇠에 비친 것처럼
   c+=(vec3(.80,.90,1.)*sky+vec3(1.,.84,.62)*gnd*.4)*(.05+.34*a+.35*f)*.8*dull;
   #if NUM_DIR_LIGHTS > 0
   { vec3 H=normalize(directionalLights[0].direction+V);c+=vec3(1.,.97,.9)*smoothstep(.955,.985,dot(N,H))*(.10+.75*a)*dull; }
   #endif
   lkL=mix(lkL,min(c,vec3(1.05)),lkK); }
 vec3 outgoingLight = lkL + totalEmissiveRadiance;`);
    };
    m.customProgramCacheKey = () => (key ? key.call(m) : '') + '|look' + (worn ? 'w' : '');
  }

  /* ── ② 먹선·틈새 그늘 ── */
  const VS = 'uniform vec4 rc;varying vec2 v;void main(){vec2 p=mix(rc.xy,rc.zw,uv);v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `varying vec2 v;uniform sampler2D tD;uniform vec2 px,nf;uniform float lw,fpx,aoK,aoR,ln;uniform vec2 fr;
 float iw(vec2 p){float d=texture2D(tD,p).r*2.-1.;return (nf.y+nf.x-d*(nf.y-nf.x))/(2.*nf.x*nf.y);}   // 1/거리. 평평한 면에서는 화면에서 곧은 값이라 꺾인 곳만 걸림
 void main(){
  float d0=texture2D(tD,v).r;if(d0>=1.)discard;float w=iw(v),z=1./w;vec2 o=px*lw;
  float l=iw(v-vec2(o.x,0.)),r=iw(v+vec2(o.x,0.)),u=iw(v+vec2(0.,o.y)),d=iw(v-vec2(0.,o.y));
  float k=max(abs(l+r-2.*w),abs(u+d-2.*w))/w*fpx/lw;
  float crease=smoothstep(.55,1.5,k)*.62,sil=smoothstep(8.,26.,max(max(w-l,w-r),max(w-u,w-d))/w*fpx/lw),s=smoothstep(fr.x,fr.y,fpx*w);
  float e=max(crease,sil)*mix(.35,1.,s)*ln;
  vec2 g=vec2(abs(r-w)<abs(w-l)?r-w:w-l,abs(u-w)<abs(w-d)?u-w:w-d)/o;
  float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,ao=0.,R=aoR*fpx*w;
  for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),a=an+float(i)*2.39996;vec2 q=vec2(cos(a),sin(a))*R*sqrt(f)*px;float dz=(iw(v+q)-(w+dot(g,q)))*z*z;ao+=smoothstep(.035,.17,dz)*(1.-smoothstep(.5,1.3,dz));}
  vec3 c=mix(vec3(1.),vec3(.20,.25,.30),clamp(ao/float(TAPS)*aoK,0.,1.));
  c*=mix(vec3(1.),vec3(.05,.07,.09),e);
  gl_FragColor=vec4(c,1.);float wd=w*1.006;gl_FragDepth=clamp(((nf.y+nf.x)-2.*nf.x*nf.y*wd)/(nf.y-nf.x)*.5+.5,0.,1.);   // 장면의 깊이와 견주어, 건물 뒤에 있으면 안 그려짐
 }`;
  let W = null; const SZ = new T.Vector2(), P = new T.Vector3(), Q = new T.Vector3(), C0 = new T.Color();
  function drop() { if (!W) return; W.q.forEach(q => { q.removeFromParent(); q.material.dispose(); }); W.q[0].geometry.dispose(); W.rt.dispose(); W.dm.dispose(); W = null; }
  function setup(b, L3, q) {
    U.k.value = on && q === '높음' ? CFG.grade : 0; if (W && (W.b !== b || !U.k.value)) drop(); if (!U.k.value || W) return;
    const rt = new T.WebGLRenderTarget(64, 64, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); rt.depthTexture = new T.DepthTexture(64, 64, T.UnsignedIntType);
    const u = { tD: { value: rt.depthTexture }, px: { value: new T.Vector2() }, nf: { value: new T.Vector2() }, lw: { value: 1 }, fpx: { value: 1 }, aoK: { value: CFG.ao }, aoR: { value: CFG.aoR }, ln: { value: CFG.line }, fr: { value: new T.Vector2(...CFG.far) } };
    const geo = new T.PlaneGeometry(2, 2), mk = () => { const m = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { ...u, rc: { value: new T.Vector4() } }, defines: { TAPS: 12 }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor })); m.frustumCulled = false; m.renderOrder = -5; m.layers.set(L3); m.userData.noMirror = true; b.scene.add(m); return m; };
    const sc = new T.Scene(), dm = new T.MeshBasicMaterial({ colorWrite: false }); sc.matrixWorldAutoUpdate = false; sc.overrideMaterial = dm; W = { b, L3, rt, u, sc, dm, q: [mk(), mk()], cam: new T.PerspectiveCamera() };
  }
  /** 기체만 깊이를 그려 두고, 화면에서 기체가 차지하는 네모를 맞춤 */
  function pre(b, cam = b.cam) {
    if (!W || W.b !== b) return; const [q0, q1] = W.q, bots = []; q0.visible = q1.visible = false; if (LOOK3.off) return;
    b.ren.getDrawingBufferSize(SZ); const f = SZ.y / 2 / Math.tan(cam.fov * Math.PI / 360);
    for (const w of ['A', 'B']) {
      const R = b.R[w]; if (!R || !R.mirror.visible || R.dead3) continue; const k = R.hk || 1, r = CFG.r * k; P.copy(R.mirror.position); P.y += 1.6 * k;
      const dist = P.distanceTo(cam.position), near = Math.max(.3, dist - r); if (f / Math.max(1, dist) < CFG.min) continue;
      Q.copy(P).applyMatrix4(cam.matrixWorldInverse); if (Q.z > r) continue; P.project(cam); const s = f * r / near / SZ.y * 2, sx = s * SZ.y / SZ.x, rc = dist < r * 1.4 ? [-1, -1, 1, 1] : [Math.max(-1, P.x - sx), Math.max(-1, P.y - s), Math.min(1, P.x + sx), Math.min(1, P.y + s)];
      if (rc[0] >= rc[2] || rc[1] >= rc[3]) continue; bots.push({ R, rc });
    }
    if (!bots.length) return; let rs = bots.map(o => o.rc);
    if (rs.length > 1 && rs[0][0] < rs[1][2] && rs[1][0] < rs[0][2] && rs[0][1] < rs[1][3] && rs[1][1] < rs[0][3]) rs = [[Math.min(rs[0][0], rs[1][0]), Math.min(rs[0][1], rs[1][1]), Math.max(rs[0][2], rs[1][2]), Math.max(rs[0][3], rs[1][3])]];   // 겹치면 하나로(두 번 칠하지 않게)
    const r = b.ren, w = SZ.x, h = SZ.y, u = W.u; if (W.rt.width !== w || W.rt.height !== h) W.rt.setSize(w, h);
    u.px.value.set(1 / w, 1 / h); u.nf.value.set(cam.near, cam.far); u.lw.value = Math.max(1, h / 900); u.fpx.value = f;
    // 외곽선 껍질·빗금·투명한 것은 빼고 기체 몸만
    const hide = []; for (const { R } of bots) { for (const c of R.mirror.children) if (c.isBatchedMesh && R.bat && R.bat.some(x => x.B === c && x.ol) && c.layers.mask) { hide.push([c, c.layers.mask]); c.layers.mask = 0; } if (R.teamRing && R.teamRing.visible) { R.teamRing.visible = false; hide.push([R.teamRing, null]); } }
    if (b.dry) { const B = ((bots[0].R.bat || []).find(x => !x.ol) || {}).B; if (B) { const m = B.material; B.material = W.dm; r.setRenderTarget(W.rt); r.compile(B, cam, W.sc); r.setRenderTarget(null); B.material = m; } for (const [o, m] of hide) if (m === null) o.visible = true; else o.layers.mask = m; return; }   // 셰이더만 미리 만드는 때
    W.sc.children = bots.map(o => o.R.mirror); const t0 = r.getRenderTarget(), ac = r.autoClear, ca = r.getClearAlpha(); r.getClearColor(C0);
    r.autoClear = true; r.setClearColor(0, 0); r.setRenderTarget(W.rt); r.render(W.sc, cam); r.setRenderTarget(t0); r.setClearColor(C0, ca); r.autoClear = ac; W.sc.children = [];
    for (const [o, m] of hide) if (m === null) o.visible = true; else o.layers.mask = m;
    rs.forEach((rc, i) => { W.q[i].material.uniforms.rc.value.set(...rc); W.q[i].visible = true; });
  }
  window.LOOK3 = { on, off: false, CFG, U, mat, setup, pre, drop, hide() { if (W) W.q.forEach(q => { q.visible = false; }); }, get W() { return W; } };
})();
