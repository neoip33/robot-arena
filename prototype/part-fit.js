/* 등급이 다른 부품을 섞어도 한 기체로 보이게 (2026-12-27 윤호 확정: 소켓 전 등급 통일, 본체는 1성 대비 1.2배까지, 접합부 덮개 + ±10% 자동 맞춤, 혼합 벌점 없음). 표와 잰 값은 docs/PART-FIT.md
   모양만 바꿈. 맞는 면·내구·무게·발밑 반지름 같은 전투 숫자는 그대로(footRad3은 원래 크기로 잼)
     PARTFIT.of(하체, 바디) → { legs, body } 모델에 곱하는 배율. 결합 자리도 바디와 같이 움직여 오차 0
     PARTFIT.covers(T, R) → 허리·어깨 덮개들 [{ on: 'legs'|'body', g }]. 별이 GAP 이상 차이 날 때 높은 쪽 부품에 붙음
   시험장은 기본 켜짐: 시스템 탭 '크기 맞춤'·'접합부 덮개', 주소 &fit=0 이면 둘 다 끔. 3탄은 꺼 둠(켜 보기 &fit=1) */
(function (G) {
  const Q = new URLSearchParams(G.location ? G.location.search : ''), q = Q.get('fit'), dflt = q == null ? Q.has('lab') : q !== '0';
  const CFG = { size: dflt, cover: dflt, max: .1, gap: 1.5 };
  // 등급 크기. BAKED = 정식판 모델을 만들 때 곱해 둔 값, WANT = 확정안(5성 ÷ 1성 = 1.198). 체험판 부품(full 아님)은 손대지 않음
  const ST = [.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5], tab = a => Object.fromEntries(ST.map((s, i) => [s, a[i]]));
  const BAKED = tab([.88, .91, .94, .97, 1, 1.03, 1.06, 1.09, 1.12, 1.15]), WANT = tab([.88, .91, .94, .97, 1, 1.02, 1.04, 1.055, 1.075, 1.09]);
  const EXTRA = { '오요로이 바디': .985 };   // 표대로 줄여도 1.2배를 넘는 것
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ok = p => !!(p && (p.std || p.sockets) && !p.boss && WANT[p.star]);
  const trim = p => ok(p) && p.full ? WANT[p.star] / BAKED[p.star] * (EXTRA[p.name] || 1) : 1;
  function of(L, B) {
    if (!CFG.size || !ok(L) || !ok(B)) return { legs: 1, body: 1 };
    const k = cl(Math.sqrt(WANT[L.star] / WANT[B.star]), 1 - CFG.max, 1 + CFG.max);   // 서로 반씩 다가감
    return { legs: trim(L) / k, body: trim(B) * k };
  }
  /* 덮개 = 겹친 장갑판을 둥글게 두른 것. 두 고리(위 r0·y0, 아래 r1·y1) 사이에 모서리를 친 판 n장. 판마다 금테 + 어두운 강판 + 도색한 덧판 + 볼트 */
  function ring(T, M, { r0, y0, r1, y1, n, skip = 0, from = 0, to = 1 }) {
    const g = new T.Group(), L = Math.hypot(r1 - r0, y1 - y0), w = 2 * Math.PI / n * (r0 + r1) / 2 * .5, tilt = Math.atan2(r1 - r0, y0 - y1);
    const plate = (w, h, d, bev) => { const s = new T.Shape(), c = h * .3; s.moveTo(-w, h / 2 - c * .4); s.lineTo(-w + c, h / 2); s.lineTo(w - c, h / 2); s.lineTo(w, h / 2 - c * .4); s.lineTo(w * .8, -h / 2 + c * .5); s.lineTo(w * .8 - c, -h / 2); s.lineTo(-w * .8 + c, -h / 2); s.lineTo(-w * .8, -h / 2 + c * .5); s.closePath(); const x = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, steps: 1 }); x.type = 'CoverGeometry'; return x; };
    const A = plate(w, L, .018, .006), P = plate(w * .88, L * .8, .02, .008), F = plate(w * .6, L * .5, .014, .006), bolt = new T.CylinderGeometry(.011, .011, .012, 6); bolt.rotateX(Math.PI / 2);
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n; if (u < from || u > to || skip && i % skip === 0) continue; const a = u * Math.PI * 2, h = new T.Group();
      h.position.set(Math.sin(a) * (r0 + r1) / 2, (y0 + y1) / 2, Math.cos(a) * (r0 + r1) / 2); h.rotation.set(-tilt, a, 0, 'YXZ'); g.add(h);
      const rim = new T.Mesh(A, M.rim), pl = new T.Mesh(P, M.plate); pl.position.z = .014; const fc = new T.Mesh(F, M.face); fc.position.set(0, -L * .03, .034); h.add(rim, pl, fc);
      for (const sx of [-1, 1]) { const b = new T.Mesh(bolt, M.bolt); b.position.set(sx * w * .7, L * .27, .044); h.add(b); }
    }
    const band = new T.Mesh(new T.CylinderGeometry(r0 - .012, r0 - .012, .035, 24), M.bolt); band.position.y = y0; g.add(band);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
  }
  /** R = { legs, body, weps:[{p, slot}], socks:{arm_R, arm_L…} , mk(색, 이름) }. 좌표는 붙을 부품의 모델 좌표(배율 1) */
  function covers(T, { legs, body, weps = [], socks = {}, slots = [], lk = 1, mk }) {
    const out = []; if (!CFG.cover || !ok(body)) return out;
    const M = { rim: mk(0xd9902c, 'amber'), plate: mk(0x1c222c, 'plate'), face: mk(0x36558f, 'face'), bolt: mk(0x4a5462, 'metal') }, wide = body.bodyType === 'turret';
    if (ok(legs) && Math.abs(legs.star - body.star) >= CFG.gap) {
      const up = body.star > legs.star;   // 바디가 크면 치마처럼 내려와 골반을, 하체가 크면 깃처럼 올라와 바디 밑동을 감쌈
      if (up) out.push({ on: 'body', at: '허리', g: ring(T, M, wide ? { r0: .60, y0: .04, r1: .67, y1: -.13, n: 12 } : { r0: .42, y0: .06, r1: .49, y1: -.16, n: 8 }) });
      else { const g = ring(T, M, /* 이족은 앞에 자기 골반 덮개가 있어 앞을 비움 */ wide ? { r0: .70, y0: .02, r1: .78, y1: -.13, n: 12 } : { r0: .44, y0: .11, r1: .51, y1: -.09, n: 8, ...(legs.type === '이족' ? { from: .1, to: .9 } : {}) }); g.scale.setScalar(1 / lk); out.push({ on: 'legs', at: '허리', g }); }
    }
    const seen = {};
    for (const { p, slot } of weps) { const k = slots[slot], s = socks[k]; if (!s || slot > 1 || seen[k] || !ok(p) || Math.abs(p.star - body.star) < CFG.gap) continue; seen[k] = 1;
      const g = ring(T, M, { r0: .185, y0: .035, r1: .235, y1: -.055, n: 7 }), n = new T.Vector3().fromArray(s.n);
      g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), n); g.position.fromArray(s.p).addScaledVector(n, .02); out.push({ on: 'body', at: '어깨', g }); }
    return out;
  }
  G.PARTFIT = { CFG, BAKED, WANT, of, trim, covers };
})(typeof window === 'undefined' ? globalThis : window);
