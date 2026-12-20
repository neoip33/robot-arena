// 맵 묶음 공용 도구: 재질, 간판, 상자, 상자 합치기(BoxBatch), 엄폐물 단계, 실제 고도 먼 배경.
// city-korea, busan-port 가 같이 씀. 단위 m.
export function makeKit(THREE, opt = {}) {
  const font = opt.font || 'sans-serif';
  const rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 130, 190, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const cache = new Map();
  const toon = (c, o = {}) => { const k = 't' + c + JSON.stringify(o); if (!cache.has(k)) cache.set(k, new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o })); return cache.get(k); };
  const basic = c => { const k = 'b' + c; if (!cache.has(k)) cache.set(k, new THREE.MeshBasicMaterial({ color: c })); return cache.get(k); };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; };
  // 창문 무늬 16x16 = 4x4 창. 한 장이 가로 W m, 세로 H m 를 덮음(uv 를 m 단위로 넣어 반복)
  const winTex = (s, lit, face) => { const q = rnd(s); const t = canvasTex(16, 16, g => { g.fillStyle = face; g.fillRect(0, 0, 16, 16); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = q() < lit ? ['#e8c27a', '#cfe6f0', '#f2b134'][Math.floor(q() * 3)] : '#0c121a'; g.fillRect(x * 4 + 1, y * 4 + 1, 2, 2); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const FACES = ['#1b2430', '#222a34', '#1a2028', '#262c33', '#1d2530', '#20262e'];
  const winBase = FACES.map((f, i) => winTex(10 + i, .3 + i * .05, f));
  // 가까운 건물: 상자 하나에 재질 하나(창 크기 9m x 10.5m 반복)
  const bldMat = (w, h, i) => { const t = winBase[i % 6].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 9), Math.max(1, h / 10.5)); return new THREE.MeshToonMaterial({ map: t, gradientMap: grad }); };
  const signMat = (txt, bg, fg) => { const k = 's' + txt + bg + fg; if (!cache.has(k)) cache.set(k, new THREE.MeshBasicMaterial({ map: canvasTex(64, 16, g => { g.fillStyle = bg; g.fillRect(0, 0, 64, 16); g.fillStyle = fg; g.font = `bold 12px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 32, 9); }) })); return cache.get(k); };
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const box = (parent, w, h, d, x, y, z, mat, o = {}) => { const m = new THREE.Mesh(BOX, mat); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.rx) m.rotation.x = o.rx; parent.add(m); return m; };
  const cyl = (parent, rt, rb, h, x, y, z, mat, seg = 12, o = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y + h / 2, z); if (o.rz) m.rotation.z = o.rz; if (o.rx) m.rotation.x = o.rx; parent.add(m); return m; };

  // 상자 여러 개를 한 덩어리로 합침 → 그리기 호출 1번. uv 는 m 단위(창 무늬 반복)
  class BoxBatch {
    constructor(tileW = 16, tileH = 14) { this.p = []; this.n = []; this.uv = []; this.idx = []; this.tw = tileW; this.th = tileH; }
    add(w, h, d, x, y, z, ry = 0) {
      const c = Math.cos(ry), s = Math.sin(ry), hw = w / 2, hd = d / 2, b = this.p.length / 3;
      const T = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c], N = (nx, ny, nz) => [nx * c + nz * s, ny, -nx * s + nz * c];
      const face = (pts, nrm, uw, vh) => { const o = this.p.length / 3; for (const [px, py, pz, u, v] of pts) { this.p.push(...T(px, py, pz)); this.n.push(...N(...nrm)); this.uv.push(u * uw / this.tw, v * vh / this.th); } this.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); };
      face([[-hw, 0, hd, 0, 0], [hw, 0, hd, 1, 0], [hw, h, hd, 1, 1], [-hw, h, hd, 0, 1]], [0, 0, 1], w, h);
      face([[hw, 0, -hd, 0, 0], [-hw, 0, -hd, 1, 0], [-hw, h, -hd, 1, 1], [hw, h, -hd, 0, 1]], [0, 0, -1], w, h);
      face([[hw, 0, hd, 0, 0], [hw, 0, -hd, 1, 0], [hw, h, -hd, 1, 1], [hw, h, hd, 0, 1]], [1, 0, 0], d, h);
      face([[-hw, 0, -hd, 0, 0], [-hw, 0, hd, 1, 0], [-hw, h, hd, 1, 1], [-hw, h, -hd, 0, 1]], [-1, 0, 0], d, h);
      face([[-hw, h, hd, 0, 0], [hw, h, hd, 0, 0], [hw, h, -hd, 0, 0], [-hw, h, -hd, 0, 0]], [0, 1, 0], 0, 0);
      return b;
    }
    mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); g.computeBoundingSphere(); return new THREE.Mesh(g, mat); }
  }

  // 엄폐물: layout 의 covers 를 builders[type] 로 단계별 다시 지음. hp 로 단계 계산
  function makeCovers(parent, layout, builders, seed = 5) {
    const covers = {};
    for (const c of layout.covers) {
      const g = new THREE.Group(); g.name = c.id; g.position.set(...c.pos); if (c.ry) g.rotation.y = c.ry; parent.add(g);
      const cov = covers[c.id] = { def: c, group: g, hp: c.hp, stage: -1,
        setStage(st) { if (st === cov.stage) return; cov.stage = st; while (g.children.length) g.remove(g.children[0]); builders[c.type](g, c, st, rnd(seed * 31 + c.id.length * 7 + st)); g.userData.coverHeight = cov.height(); },
        height() { return cov.stage === 3 ? 0 : cov.stage === 2 ? c.size[1] * layout.stages.halfHeight : c.size[1]; },
        updateStage() { const f = Math.max(0, cov.hp) / c.hp, th = layout.stages.thresholds; cov.setStage(f <= th[3] ? 3 : f <= th[2] ? 2 : f <= th[1] ? 1 : 0); } };
      cov.setStage(0);
    }
    return covers;
  }

  // 실제 고도 먼 배경 + 임의 도시. 구역 둘레 flatR m 는 평평, blend m 에 걸쳐 실제 높이로.
  // 건물은 합쳐서 그림(창 무늬 6종 x 가까움/멀리 = 그리기 호출 최대 12번)
  function backdrop(parent, dem, bd, o = {}) {
    // 땅 격자 성기게(terrainStep 칸마다 1점). 2 면 삼각형이 1/4 로 줄어 폰에서 가벼움
    const step = o.terrainStep ?? bd.terrainStep ?? 1;
    if (step > 1) { const w = Math.ceil(dem.w / step), h = Math.ceil(dem.h / step), d = new Array(w * h); for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) d[r * w + c] = dem.d[Math.min(dem.h - 1, r * step) * dem.w + Math.min(dem.w - 1, c * step)];
      dem = { w, h, cx: dem.cx * step, cz: dem.cz * step, d }; bd = { ...bd, viewpoint_cell: bd.viewpoint_cell.map(v => Math.round(v / step)) }; }
    const ex = bd.verticalExaggeration ?? 1, [ar, ac] = bd.viewpoint_cell, vp = dem.d[ar * dem.w + ac], flatR = bd.flatRadius_m ?? 300, blend = bd.blend_m ?? 500;
    const sea = bd.seaLevel_m ?? 0.5, rot = (bd.rotationDeg ?? 0) * Math.PI / 180;
    const flat = (i, v) => { const cx = i % dem.w, cz = Math.floor(i / dem.w), dd = Math.hypot((cx - ac) * dem.cx, (cz - ar) * dem.cz); const t = Math.min(1, Math.max(0, (dd - flatR) / blend)); return vp + (v - vp) * t; };
    const geo = new THREE.PlaneGeometry((dem.w - 1) * dem.cx, (dem.h - 1) * dem.cz, dem.w - 1, dem.h - 1); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, col = [], pal = bd.colors || {}, cHi = new THREE.Color(pal.rock ?? 0x5a6470), cMid = new THREE.Color(pal.forest ?? 0x34443c), cLow = new THREE.Color(pal.town ?? 0x3a4048);
    for (let i = 0; i < pos.count; i++) { const raw = dem.d[i], v = flat(i, raw); const front = bd.cutFront && Math.floor(i / dem.w) > ar - 1; pos.setY(i, (bd.hasSea && raw <= sea) || front ? -6 : v * ex); const c = raw > (bd.rockAbove ?? 380) ? cHi : (raw > (bd.forestAbove ?? 90) ? cMid : cLow); col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const grp = new THREE.Group(); grp.rotation.y = rot; parent.add(grp);
    const terr = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }));
    const ox = -(ac - (dem.w - 1) / 2) * dem.cx, oz = -(ar - (dem.h - 1) / 2) * dem.cz, base = -(vp * ex) - (bd.groundOffset_m ?? .5);
    terr.position.set(ox, base, oz); grp.add(terr);
    if (bd.hasSea) { const w = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshToonMaterial({ color: pal.sea ?? 0x0c1e30, gradientMap: grad, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 })); w.rotation.x = -Math.PI / 2; w.position.y = bd.seaPlaneY_m ?? (base - 1.1); grp.add(w); }
    const hAt = (x, z) => { const c = Math.round((x - ox) / dem.cx + (dem.w - 1) / 2), r = Math.round((z - oz) / dem.cz + (dem.h - 1) / 2); if (c < 0 || r < 0 || c >= dem.w || r >= dem.h) return null; const i = r * dem.w + c; return { raw: dem.d[i], v: flat(i, dem.d[i]) }; };
    const near = FACES.map(() => new BoxBatch(16, 14)), far = FACES.map(() => new BoxBatch(16, 14));
    const q = rnd(o.seed ?? 99), city = bd.city || {}; let n = 0; const want = o.cityCount ?? city.count ?? 2600;
    for (let i = 0; i < want * 4 && n < want; i++) {
      const z = -((city.minDist ?? 40) + Math.pow(q(), 1.6) * (city.maxDist ?? 5000)), x = (q() - .5) * (-z * 1.3 + 120), hg = hAt(x, z);
      if (!hg || hg.raw <= sea || hg.raw > (city.maxGround_m ?? 75)) continue;
      const fd = -z, h = fd < 400 ? (8 + q() * 14) : fd > 900 ? (6 + q() * (city.farH ?? 14)) : (10 + q() * 34) * (q() < .06 ? 2.4 : 1), w = 10 + q() * 22;
      (fd > 1500 ? far : near)[i % 6].add(w, h, w * (.6 + q() * .6), x, hg.v * ex + base, z, (q() - .5) * .3); n++;
    }
    near.forEach((b, i) => { if (b.idx.length) grp.add(b.mesh(new THREE.MeshToonMaterial({ map: winBase[i], gradientMap: grad }))); });
    far.forEach((b, i) => { if (b.idx.length) grp.add(b.mesh(new THREE.MeshBasicMaterial({ map: winBase[i] }))); });
    return { group: grp, buildings: n, base };
  }
  return { rnd, grad, toon, basic, canvasTex, winBase, bldMat, signMat, box, cyl, BoxBatch, makeCovers, backdrop };
}
