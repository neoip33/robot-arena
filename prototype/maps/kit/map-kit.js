// 맵 묶음 공용 도구 v2: 재질·무늬, 상자 합치기, 엄폐물 단계, 실제 고도 먼 배경,
// 그리고 v2 에서 더한 것: 하늘(그리기 1번), 조명 묶음(applyEnv), 바닥 재질, 건물 정면 무늬,
// 접지 그림자, 빛 번짐·바닥 빛 웅덩이, 잔해 더미, 정적 물체 합치기(mergeStatic).
// 모든 맵 묶음(steel-dome, city-korea, busan-port, russia-yard, norway-fjord)이 같이 씀. 단위 m.
/* 큰 그림(벽·간판·바닥)은 계산 쪽에서 그림: 그래픽카드에 맡기면 수만 번의 붓질이 밀려 전투 전 화면이 몇 초씩 굳음(2026-12-25 윤호 PC 기록 4.8초). 비교는 주소에 &cpu2d=0 */
export const CPU2D = { willReadFrequently: !/[?&]cpu2d=0/.test(globalThis.location ? location.search : '') };
export function makeKit(THREE, opt = {}) {
  const font = opt.font || 'sans-serif';
  const rnd = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 130, 190, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
  const cache = new Map();
  const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  // 색 한 장(palette): 무늬 없는 단색 재질은 색 칸 하나로 바꿔, 합칠 때 모두 재질 1개(그리기 1번)가 됨
  const PAL = (() => { const N = 256, C = 8, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', CPU2D); const tex = new THREE.CanvasTexture(cv);
    tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace; const idx = new Map();
    const cell = c => { const k = new THREE.Color(c).getHexString(); if (!idx.has(k)) { const i = idx.size, x = (i % (N / C)) * C, y = Math.floor(i / (N / C)) * C; g.fillStyle = '#' + k; g.fillRect(x, y, C, C); tex.needsUpdate = true; idx.set(k, [(x + C / 2) / N, 1 - (y + C / 2) / N]); } return idx.get(k); };
    return { cell, toon: new THREE.MeshToonMaterial({ map: tex, gradientMap: grad }), basic: new THREE.MeshBasicMaterial({ map: tex }) }; })();
  const toon = (c, o = {}) => memo('t' + c + JSON.stringify(o), () => { const m = new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o }); if (!Object.keys(o).length) m.userData.pal = ['toon', c]; return m; });
  const basic = (c, o = {}) => memo('b' + c + JSON.stringify(o), () => { const m = new THREE.MeshBasicMaterial({ color: c, ...o }); if (!Object.keys(o).length) m.userData.pal = ['basic', c]; return m; });
  // linear=true: 가까이서 보는 바닥·벽(부드럽게), 아니면 도트처럼 또렷하게
  const canvasTex = (w, h, draw, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', CPU2D), w, h); const t = new THREE.CanvasTexture(c);
    if (o.linear) { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; } else t.magFilter = t.minFilter = THREE.NearestFilter;
    if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } t.colorSpace = THREE.SRGBColorSpace; return t; };
  const hex = c => '#' + new THREE.Color(c).getHexString();
  const shade = (c, k) => { const o = new THREE.Color(c); return k < 1 ? o.multiplyScalar(k) : o.lerp(new THREE.Color(0xffffff), k - 1); };
  const speckle = (g, w, h, q, n, cols, s0 = 1, s1 = 2, a = 1) => { g.globalAlpha = a; for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(q() * cols.length)]; const s = s0 + q() * (s1 - s0); g.fillRect(q() * w, q() * h, s, s); } g.globalAlpha = 1; };

  // ── 창문 무늬(먼 배경용, 16x16 = 4x4 창) ──
  const winTex = (s, lit, face) => { const q = rnd(s); const t = canvasTex(16, 16, g => { g.fillStyle = face; g.fillRect(0, 0, 16, 16); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = q() < lit ? ['#e8c27a', '#cfe6f0', '#f2b134'][Math.floor(q() * 3)] : '#0c121a'; g.fillRect(x * 4 + 1, y * 4 + 1, 2, 2); } }, { repeat: true }); return t; };
  const FACES = ['#1b2430', '#222a34', '#1a2028', '#262c33', '#1d2530', '#20262e'];
  const winBase = FACES.map((f, i) => winTex(10 + i, .3 + i * .05, f));
  const bldMat = (w, h, i) => { const t = winBase[i % 6].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 9), Math.max(1, h / 10.5)); return new THREE.MeshToonMaterial({ map: t, gradientMap: grad }); };

  // ── 가까운 건물 정면(v2): 층 띠, 창틀, 유리 반사, 켜진 창, 실외기, 빗물 자국, 아래쪽 어둡게 ──
  // 한 장 = bays 칸 × floors 층. uv 를 m 로 넣고 tileW = bays*bayW, tileH = floors*floorH 로 반복
  const facadeTex = (o = {}) => memo('fa' + JSON.stringify(o), () => {
    const q = rnd(o.seed ?? 3), B = o.bays ?? 4, F = o.floors ?? 4, S = 64, W = B * S, H = F * S;
    return canvasTex(W, H, g => {
      const wall = new THREE.Color(o.wall ?? 0x5a6068);
      g.fillStyle = hex(wall); g.fillRect(0, 0, W, H);
      speckle(g, W, H, q, W * H / 40, [hex(shade(wall, .9)), hex(shade(wall, 1.06))], 1, 3, .5);
      for (let i = 0; i < W / 6; i++) { g.fillStyle = `rgba(0,0,0,${.05 + q() * .08})`; g.fillRect(q() * W, q() * H, 1 + q() * 2, 8 + q() * 40); }   // 빗물 자국
      for (let f = 0; f < F; f++) {
        const y0 = f * S;
        g.fillStyle = hex(shade(o.trim ?? wall, o.trim ? 1 : .78)); g.fillRect(0, y0 + S - 5, W, 5);   // 층 띠
        g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, y0 + S - 5, W, 1);
        for (let b = 0; b < B; b++) {
          const x0 = b * S, ty = o.type || 'grid';
          if (ty === 'shop' && f === F - 1) continue;
          const ww = ty === 'band' ? S : S * .62, wh = S * (ty === 'band' ? .46 : .5), wx = x0 + (S - ww) / 2, wy = y0 + S * .18;
          const lit = q() < (o.lit ?? .25);
          g.fillStyle = hex(shade(o.frame ?? 0x23282e, 1)); g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
          const gr = g.createLinearGradient(0, wy, 0, wy + wh);
          if (lit) { const lc = ['#ffd9a0', '#ffe9c4', '#cfe8ff', '#ffc070'][Math.floor(q() * 4)]; gr.addColorStop(0, lc); gr.addColorStop(1, hex(shade(lc, .7))); }
          else { gr.addColorStop(0, hex(shade(o.glass ?? 0x3c5a70, 1.25))); gr.addColorStop(.45, hex(o.glass ?? 0x3c5a70)); gr.addColorStop(1, hex(shade(o.glass ?? 0x3c5a70, .55))); }
          g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
          if (!lit) { g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(wx + ww * .15, wy); g.lineTo(wx + ww * .35, wy); g.lineTo(wx + ww * .1, wy + wh); g.lineTo(wx - ww * .1 + 2, wy + wh); g.fill(); }
          else if (q() < .5) { g.fillStyle = 'rgba(80,50,20,.25)'; for (let k = 0; k < wh; k += 4) g.fillRect(wx, wy + k, ww, 1.5); }   // 블라인드
          g.fillStyle = hex(shade(o.frame ?? 0x23282e, 1)); g.fillRect(wx + ww / 2 - 1, wy, 2, wh);
          g.fillStyle = hex(shade(wall, 1.15)); g.fillRect(wx - 4, wy + wh + 2, ww + 8, 3);   // 창턱
          if (o.ac !== false && q() < (o.ac ?? .22)) { const ax = x0 + S * (.2 + q() * .5); g.fillStyle = '#c9ccd0'; g.fillRect(ax, wy + wh + 8, 14, 10); g.fillStyle = '#7d8288'; g.beginPath(); g.arc(ax + 7, wy + wh + 13, 3.5, 0, 7); g.fill(); }
        }
      }
      const dk = g.createLinearGradient(0, H - S * .9, 0, H); dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(0,0,0,.28)');   // 맨 아래층 그늘(땅에 닿은 느낌)
      if (o.groundDark !== false) { g.fillStyle = dk; g.fillRect(0, H - S * .9, W, S * .9); }
    }, { linear: true, repeat: true });
  });
  const facadeMat = (o = {}) => memo('fm' + JSON.stringify(o), () => { const t = facadeTex(o); t.flipY = true; return new THREE.MeshToonMaterial({ map: t, gradientMap: grad, color: o.tint ?? 0xffffff }); });

  // ── 바닥 재질(v2) ──
  // kind: asphalt(도로), deck(강판), concrete(콘크리트 판), steelDark(돔 바닥), wood(목재 부두), snow(눈 덮인 콘크리트)
  const groundTex = (kind, o = {}) => memo('g' + kind + JSON.stringify(o), () => {
    const q = rnd(o.seed ?? 11), N = o.px ?? 256;
    return canvasTex(N, N, (g, w, h) => {
      const base = new THREE.Color(o.color ?? { asphalt: 0x2c3036, deck: 0x4a4f56, concrete: 0x6a6c6e, steelDark: 0x14263a, wood: 0x5a4632, snow: 0xc8d2dc }[kind] ?? 0x444444);
      g.fillStyle = hex(base); g.fillRect(0, 0, w, h);
      if (kind === 'asphalt') {
        speckle(g, w, h, q, 9000, [hex(shade(base, .8)), hex(shade(base, 1.18)), hex(shade(base, 1.35))], 1, 2, .7);
        for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(0,0,0,${.06 + q() * .08})`; const x = q() * w, y = q() * h; g.beginPath(); g.ellipse(x, y, 20 + q() * 50, 10 + q() * 30, q() * 3, 0, 7); g.fill(); }
        g.strokeStyle = 'rgba(10,10,12,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 4; i++) { let x = q() * w, y = q() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (q() - .5) * 30; y += (q() - .3) * 18; g.lineTo(x, y); } g.stroke(); }
        g.fillStyle = hex(shade(base, .86)); g.fillRect(w * .1, h * .62, w * .3, h * .18);   // 땜질 자국
      } else if (kind === 'deck' || kind === 'steelDark') {
        speckle(g, w, h, q, 3000, [hex(shade(base, .9)), hex(shade(base, 1.08))], 1, 2, .6);
        const P = o.panels ?? 2; for (let i = 0; i < P; i++) for (let j = 0; j < P; j++) { const x = i * w / P, y = j * h / P;
          const pg = g.createLinearGradient(x, y, x + w / P, y + h / P); pg.addColorStop(0, `rgba(255,255,255,${.03 + q() * .04})`); pg.addColorStop(1, 'rgba(0,0,0,.06)'); g.fillStyle = pg; g.fillRect(x, y, w / P, h / P);
          g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y, w / P, 2); g.fillRect(x, y, 2, h / P); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(x, y + 2, w / P, 1);
          g.fillStyle = 'rgba(0,0,0,.4)'; for (const [a, b] of [[8, 8], [w / P - 10, 8], [8, h / P - 10], [w / P - 10, h / P - 10]]) { g.beginPath(); g.arc(x + a, y + b, 2.2, 0, 7); g.fill(); } }
        for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(${kind === 'deck' ? '20,18,15' : '127,232,255'},${.05 + q() * .06})`; g.lineWidth = 1 + q() * 2; g.beginPath(); const x = q() * w, y = q() * h; g.moveTo(x, y); g.lineTo(x + (q() - .5) * 90, y + (q() - .5) * 20); g.stroke(); }   // 끌린 자국
        if (kind === 'deck') for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(90,50,20,${.12 + q() * .1})`; g.beginPath(); g.ellipse(q() * w, q() * h, 8 + q() * 20, 6 + q() * 12, q() * 3, 0, 7); g.fill(); }   // 녹
      } else if (kind === 'concrete' || kind === 'snow') {
        speckle(g, w, h, q, kind === 'snow' ? 2500 : 6000, [hex(shade(base, .94)), hex(shade(base, 1.04))], 1, 2, kind === 'snow' ? .35 : .6);
        const P = o.panels ?? 2; g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i <= P; i++) { g.fillRect(i * w / P - 1, 0, 2, h); g.fillRect(0, i * h / P - 1, w, 2); }
        for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(0,0,0,${.04 + q() * .06})`; g.beginPath(); g.ellipse(q() * w, q() * h, 20 + q() * 40, 12 + q() * 20, q() * 3, 0, 7); g.fill(); }
        if (kind === 'snow') { g.filter = 'blur(3px)'; for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(225,232,240,${.1 + q() * .12})`; g.beginPath(); g.ellipse(q() * w, q() * h, 20 + q() * 40, 8 + q() * 16, q() * 3, 0, 7); g.fill(); } g.filter = 'none'; g.fillStyle = 'rgba(230,236,242,.35)'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 6, h); }
      } else if (kind === 'wood') {
        const pl = o.planks ?? 8; for (let i = 0; i < pl; i++) { const y = i * h / pl; g.fillStyle = hex(shade(base, .85 + q() * .3)); g.fillRect(0, y, w, h / pl);
          g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y, w, 2); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y + 4 + q() * (h / pl - 8), w, 1); }
          const cut = q() * w; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(cut, y, 2, h / pl); g.fillStyle = 'rgba(30,30,30,.7)'; g.fillRect(cut - 6, y + h / pl / 2 - 1, 2, 2); g.fillRect(cut + 6, y + h / pl / 2 - 1, 2, 2); }
        speckle(g, w, h, q, 1500, ['rgba(0,0,0,.25)', 'rgba(255,240,220,.12)'], 1, 2, 1);
      }
    }, { linear: true, repeat: true });
  });
  const groundMat = (kind, tileM = 8, o = {}) => memo('gm' + kind + tileM + JSON.stringify(o), () => { const t = groundTex(kind, o).clone(); t.needsUpdate = true; t.repeat.set(1, 1); return { mat: new THREE.MeshToonMaterial({ map: t, gradientMap: grad, color: o.tint ?? 0xffffff }), tileM }; });
  // 바닥 판: uv 를 m/tileM 으로 넣은 평면(반복 무늬가 크기에 맞게)
  const floor = (parent, kind, w, d, x, y, z, tileM = 8, o = {}) => { const { mat } = groundMat(kind, tileM, o); const geo = new THREE.PlaneGeometry(w, d); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tileM + (o.u0 ?? 0), uv.getY(i) * d / tileM); geo.rotateX(-Math.PI / 2); const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

  // ── 간판(빛나는 글자 + 테두리) ──
  const signMat = (txt, bg, fg, o = {}) => memo('s' + txt + bg + fg + JSON.stringify(o), () => { const W = o.w ?? 128, H = o.h ?? 32;
    return new THREE.MeshBasicMaterial({ map: canvasTex(W, H, g => { g.fillStyle = bg; g.fillRect(0, 0, W, H); if (o.border !== false) { g.strokeStyle = o.border || fg; g.globalAlpha = .55; g.lineWidth = 2; g.strokeRect(2, 2, W - 4, H - 4); g.globalAlpha = 1; }
      g.fillStyle = fg; g.font = `bold ${Math.round(H * .62)}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = fg; g.shadowBlur = o.glow ?? 6; g.fillText(txt, W / 2, H * .55); }, { linear: true }) }); });

  // ── 간판 한 장 그림(atlas): 간판이 수십 개여도 재질 1개 → 합치면 그리기 1번 ──
  const atlas = (() => { const N = opt.atlasSize ?? 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', CPU2D); g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex }); let x = 0, y = 0, top = 0; const slots = new Map(), shelves = new Map();
    const slot = (txt, bg, fg, o) => { const { ry, rx, rz, paint, ...look } = o, k = txt + bg + fg + JSON.stringify(look); if (slots.has(k)) return slots.get(k); const W = o.w ?? 128, H = o.h ?? 32;
      let sh = shelves.get(H); if (!sh || sh.x + W > N) { sh = { x: 0, y: top }; top += H + 2; shelves.set(H, sh); } x = sh.x; y = sh.y; sh.x += W + 2;   // 높이별 선반: 세로 간판이 섞여도 칸 낭비 없음
      if (y + H > N) { if (!slot.full) console.warn('sign atlas full', slots.size); slot.full = (slot.full || 0) + 1; return slots.get(slots.keys().next().value); }
      if (paint) { g.save(); g.translate(x, y); paint(g, W, H); g.restore(); const r = { u0: x / N, v0: 1 - (y + H) / N, u1: (x + W) / N, v1: 1 - y / N }; slots.set(k, r); tex.needsUpdate = true; return r; }   // 광고 칸(kit/ad-slots.js): 글자 대신 그림을 직접 그림
      g.save(); g.translate(x, y); g.fillStyle = bg; g.fillRect(0, 0, W, H); if (o.border !== false) { g.strokeStyle = o.border || fg; g.globalAlpha = .55; g.lineWidth = 2; g.strokeRect(2, 2, W - 4, H - 4); g.globalAlpha = 1; }
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = fg; g.shadowBlur = o.glow ?? 6;
      if (o.vertical) { const ch = [...txt], fs = Math.min(W * .7, H / ch.length * .86); g.font = `bold ${Math.round(fs)}px ${font}`; ch.forEach((c, i) => g.fillText(c, W / 2, (i + .55) * H / ch.length)); }
      else { let fs = H * .62; g.font = `bold ${Math.round(fs)}px ${font}`; const tw = g.measureText(txt).width; if (tw > W * .9) { fs *= W * .9 / tw; g.font = `bold ${Math.round(fs)}px ${font}`; } g.fillText(txt, W / 2, H * .55); }
      g.restore(); const r = { u0: x / N, v0: 1 - (y + H) / N, u1: (x + W) / N, v1: 1 - y / N }; slots.set(k, r); tex.needsUpdate = true; return r; };
    return { mat, slot, slots }; })();
  // 카메라 쪽(+z)을 보는 간판 판. ry 로 돌릴 수 있음
  const sign = (parent, txt, bg, fg, w, h, x, y, z, o = {}) => { const r = atlas.slot(txt, bg, fg, o), geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? r.u1 : r.u0, uv.getY(i) ? r.v1 : r.v0);
    const m = new THREE.Mesh(geo, atlas.mat); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.rx) m.rotation.x = o.rx; parent.add(m); return m; };

  // ── 빛 번짐·바닥 빛 웅덩이·접지 그림자 (더하기/곱하기 반투명 판) ──
  const radialTex = memo('radial', () => canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, { linear: true }));
  const shadowTex = memo('shadow', () => canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,1)'); r.addColorStop(.6, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }, { linear: true }));
  const glowMat = (c, a = 1) => memo('gl' + c + a, () => new THREE.MeshBasicMaterial({ color: c, map: radialTex, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const shadowMat = (a = .5) => memo('sh' + a, () => new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: a, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const PLANE = new THREE.PlaneGeometry(1, 1);
  // 카메라 쪽(+z)을 보는 빛 번짐 판
  const glow = (parent, x, y, z, w, h, c, a = 1, o = {}) => { const m = new THREE.Mesh(PLANE, glowMat(c, a)); m.scale.set(w, h, 1); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; m.renderOrder = 3; parent.add(m); if (a >= .3 && globalThis.NIGHT3 && NIGHT3.CFG.on) (window.GLOW3 ||= []).push({ parent, x, y, z, w, h, c, a }); return m; };   // GLOW3 = 등불 자리 목록: 밤 화면의 안개와 젖은 바닥이 읽음(night-look.js)
  const pool = (parent, x, z, w, d, c, a = .5, y = .03) => { const m = new THREE.Mesh(PLANE, glowMat(c, a)); m.scale.set(w, d, 1); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 2; parent.add(m); return m; };
  const blob = (parent, x, z, w, d, a = .5, y = .02) => { const m = new THREE.Mesh(PLANE, shadowMat(a)); m.scale.set(w, d, 1); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.renderOrder = 1; parent.add(m); return m; };
  // 빛줄기(조명탑 아래 원뿔). 더하기라 겹쳐도 하얗게 타지 않게 약하게
  const beamMat = c => memo('beam' + c, () => new THREE.MeshBasicMaterial({ color: c, map: canvasTex(4, 64, g => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); }, { linear: true }), transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  const beam = (parent, x, y, z, rTop, rBot, h, c) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 16, 1, true), beamMat(c)); m.position.set(x, y - h / 2, z); m.renderOrder = 4; parent.add(m); return m; };

  // ── 기본 도형 ──
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const box = (parent, w, h, d, x, y, z, mat, o = {}) => { const m = new THREE.Mesh(BOX, mat); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; if (o.rx) m.rotation.x = o.rx; parent.add(m); return m; };
  const cylGeo = new Map();
  const cyl = (parent, rt, rb, h, x, y, z, mat, seg = 12, o = {}) => { const k = rt + ':' + rb + ':' + h + ':' + seg + ':' + (o.open ? 1 : 0); if (!cylGeo.has(k)) cylGeo.set(k, new THREE.CylinderGeometry(rt, rb, h, seg, 1, !!o.open)); const m = new THREE.Mesh(cylGeo.get(k), mat); m.position.set(x, y + h / 2, z); if (o.rz) m.rotation.z = o.rz; if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; parent.add(m); return m; };
  // uv 를 m 단위로 넣은 상자(벽 무늬가 크기와 상관없이 같은 크기로 보임). tileW/H = 무늬 한 장의 m
  const mbox = (parent, w, h, d, x, y, z, mat, tileW = 8, tileH = 8, o = {}) => { const b = new BoxBatch(tileW, tileH); b.add(w, h, d, 0, 0, 0, 0, o); const m = b.mesh(mat); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; parent.add(m); return m; };

  // 상자 여러 개를 한 덩어리로 합침 → 그리기 호출 1번. uv 는 m 단위(무늬 반복)
  class BoxBatch {
    constructor(tileW = 16, tileH = 14) { this.p = []; this.n = []; this.uv = []; this.idx = []; this.tw = tileW; this.th = tileH; }
    add(w, h, d, x, y, z, ry = 0, o = {}) {
      const c = Math.cos(ry), s = Math.sin(ry), hw = w / 2, hd = d / 2, b = this.p.length / 3, u0 = o.u0 ?? 0, v0 = o.v0 ?? 0;
      const T = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c], N = (nx, ny, nz) => [nx * c + nz * s, ny, -nx * s + nz * c];
      const face = (pts, nrm, uw, vh) => { const o2 = this.p.length / 3; for (const [px, py, pz, u, v] of pts) { this.p.push(...T(px, py, pz)); this.n.push(...N(...nrm)); this.uv.push(u0 + u * uw / this.tw, v0 + v * vh / this.th); } this.idx.push(o2, o2 + 1, o2 + 2, o2, o2 + 2, o2 + 3); };
      face([[-hw, 0, hd, 0, 0], [hw, 0, hd, 1, 0], [hw, h, hd, 1, 1], [-hw, h, hd, 0, 1]], [0, 0, 1], w, h);
      if (!o.noBack) face([[hw, 0, -hd, 0, 0], [-hw, 0, -hd, 1, 0], [-hw, h, -hd, 1, 1], [hw, h, -hd, 0, 1]], [0, 0, -1], w, h);
      face([[hw, 0, hd, 0, 0], [hw, 0, -hd, 1, 0], [hw, h, -hd, 1, 1], [hw, h, hd, 0, 1]], [1, 0, 0], d, h);
      face([[-hw, 0, -hd, 0, 0], [-hw, 0, hd, 1, 0], [-hw, h, hd, 1, 1], [-hw, h, -hd, 0, 1]], [-1, 0, 0], d, h);
      if (!o.noTop) { const tu = o.topUV ? 1 : 0; face([[-hw, h, hd, 0, 0], [hw, h, hd, tu, 0], [hw, h, -hd, tu, tu], [-hw, h, -hd, 0, tu]], [0, 1, 0], w * tu, d * tu); }
      return b;
    }
    mesh(mat) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setIndex(this.idx); g.computeBoundingSphere(); return new THREE.Mesh(g, mat); }
  }

  // ── 정적 물체 합치기: group 아래 메쉬를 재질별로 한 덩어리로(그리기 호출 = 재질 수) ──
  // userData.keep 이 있는 메쉬(움직이는 것)는 그대로 둠
  function mergeStatic(group) {
    if (typeof window !== 'undefined' && window.NOMERGE) return group;
    group.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), buckets = new Map(), victims = [];
    group.traverse(o => { if (!o.isMesh || o.userData.keep || o === group || Array.isArray(o.material)) return; let p = o.parent, kept = false; while (p && p !== group) { if (p.userData.keep) kept = true; p = p.parent; } if (kept) return;
      const pal = o.material.userData.pal, k = (pal ? 'PAL' + pal[0] : o.material.uuid) + (o.renderOrder || 0); if (!buckets.has(k)) buckets.set(k, { mat: pal ? PAL[pal[0]] : o.material, pal: !!pal, ro: o.renderOrder || 0, list: [] }); buckets.get(k).list.push(o); victims.push(o); });
    const m4 = new THREE.Matrix4(), n3 = new THREE.Matrix3(), v = new THREE.Vector3();
    for (const { mat, ro, list, pal } of buckets.values()) {
      if (list.length < 2 && !pal) continue;
      let P = [], N = [], U = [], I = [], C = null, off = 0;
      const hasCol = list.every(o => o.geometry.attributes.color);
      if (hasCol) C = [];
      for (const o of list) {
        const g = o.geometry, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, ca = g.attributes.color;
        m4.multiplyMatrices(inv, o.matrixWorld); n3.getNormalMatrix(m4);
        const flip = m4.determinant() < 0;
        for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(m4); P.push(v.x, v.y, v.z); if (na) { v.fromBufferAttribute(na, i).applyMatrix3(n3).normalize(); N.push(v.x, v.y, v.z); } else N.push(0, 1, 0); if (pal) U.push(...PAL.cell(o.material.userData.pal[1])); else if (ua) U.push(ua.getX(i), ua.getY(i)); else U.push(0, 0); if (C) C.push(ca.getX(i), ca.getY(i), ca.getZ(i)); }
        const idx = g.index ? g.index.array : null, cnt = idx ? idx.length : pa.count;
        for (let i = 0; i < cnt; i += 3) { const a = idx ? idx[i] : i, b = idx ? idx[i + 1] : i + 1, c = idx ? idx[i + 2] : i + 2; if (flip) I.push(a + off, c + off, b + off); else I.push(a + off, b + off, c + off); }
        off += pa.count;
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (C) geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      geo.setIndex(off > 65535 ? new THREE.Uint32BufferAttribute(I, 1) : new THREE.Uint16BufferAttribute(I, 1)); geo.computeBoundingSphere();
      const mm = new THREE.Mesh(geo, mat); mm.renderOrder = ro; mm.name = 'merged'; group.add(mm);
      for (const o of list) o.parent.remove(o);
    }
    return group;
  }

  // ── 잔해 더미: 깨진 덩어리(정이십면체 찌그러뜨림) + 철근. heap 모양(가운데 높게) ──
  const ICO = new THREE.IcosahedronGeometry(1, 0);
  function rubble(parent, o) {
    const { w = 4, d = 2, h = 1.2, n = 18, mats, rr = Math.random, x = 0, z = 0, rebar = 0, rebarMat } = o;
    for (let i = 0; i < n; i++) { const u = (rr() - .5), v = (rr() - .5), fall = 1 - Math.min(1, Math.hypot(u * 2, v * 2)); const s = (.25 + rr() * .6) * (o.size ?? 1);
      const m = new THREE.Mesh(ICO, mats[i % mats.length]); m.scale.set(s * (1 + rr()), s * (.5 + rr() * .5), s * (1 + rr() * .6)); m.position.set(x + u * w, Math.max(s * .3, fall * h * (.4 + rr() * .6)), z + v * d); m.rotation.set(rr() * 3, rr() * 3, rr() * 3); parent.add(m); }
    for (let i = 0; i < rebar; i++) { const m = new THREE.Mesh(BOX, rebarMat || toon(0x6a3a2a)); m.scale.set(.06, 1 + rr() * 1.6, .06); m.position.set(x + (rr() - .5) * w * .8, h * .6, z + (rr() - .5) * d * .8); m.rotation.set((rr() - .5) * 1.4, rr() * 3, (rr() - .5) * 1.4); parent.add(m); }
  }
  // 바닥 자국(그을음·금·기름). 위에서 보는 판
  const decalTex = kind => memo('dc' + kind, () => canvasTex(64, 64, g => { const q = rnd(kind.length * 13);
    if (kind === 'scorch') { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(8,6,5,.95)'); r.addColorStop(.55, 'rgba(20,14,10,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
    else if (kind === 'crack') { g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.4; for (let k = 0; k < 6; k++) { let x = 32, y = 32; g.beginPath(); g.moveTo(x, y); const a = k / 6 * Math.PI * 2 + q(); for (let j = 0; j < 6; j++) { x += Math.cos(a + (q() - .5)) * 5; y += Math.sin(a + (q() - .5)) * 5; g.lineTo(x, y); } g.stroke(); } }
    else if (kind === 'oil') { g.fillStyle = 'rgba(5,5,8,.55)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(20 + q() * 24, 20 + q() * 24, 6 + q() * 12, 4 + q() * 8, q() * 3, 0, 7); g.fill(); } }
  }, { linear: true }));
  const decal = (parent, kind, x, z, w, d, ry = 0, y = .025) => { const m = new THREE.Mesh(PLANE, memo('dm' + kind, () => new THREE.MeshBasicMaterial({ map: decalTex(kind), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }))); m.scale.set(w, d, 1); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, y, z); m.renderOrder = 1; parent.add(m); return m; };
  // 벽에 붙이는 금·탄흔(흠집 단계). 카메라 쪽 면에 붙임
  const crackMat = memo('crackWall', () => new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, g => { const q = rnd(77); g.strokeStyle = 'rgba(10,10,12,.85)'; g.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) { let x = 10 + q() * 44, y = 6 + q() * 20; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 9; j++) { x += (q() - .5) * 10; y += 3 + q() * 4; g.lineTo(x, y); } g.stroke(); }
    for (let k = 0; k < 7; k++) { const x = q() * 64, y = q() * 64; g.fillStyle = 'rgba(0,0,0,.8)'; g.beginPath(); g.arc(x, y, 1.6 + q() * 1.6, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.stroke(); } }, { linear: true }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const cracks = (parent, x, y, z, w, h, ry = 0) => { const m = new THREE.Mesh(PLANE, crackMat); m.scale.set(w, h, 1); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 2; parent.add(m); return m; };

  // ── 하늘: 방향만 보고 그리는 구(그리기 1번, 안개 안 탐). 해·별·오로라·구름 띠 ──
  function sky(parent, s = {}) {
    const C = c => new THREE.Color(c);
    const u = { cTop: { value: C(s.top ?? 0x0a1626) }, cMid: { value: C(s.mid ?? 0x1d3550) }, cHor: { value: C(s.horizon ?? 0x5a6e88) }, cGnd: { value: C(s.ground ?? 0x141a22) },
      sunDir: { value: new THREE.Vector3(...(s.sunDir ?? [-.5, .12, -1])).normalize() }, sunCol: { value: C(s.sunColor ?? 0xffc890) }, sunSize: { value: s.sunSize ?? 900 }, sunGlow: { value: s.sunGlow ?? .45 },
      stars: { value: s.stars ?? 0 }, aurora: { value: s.aurora ?? 0 }, clouds: { value: s.clouds ?? 0 }, cloudCol: { value: C(s.cloudColor ?? 0x8a96a8) }, time: { value: 0 } };
    const mat = new THREE.ShaderMaterial({ uniforms: u, depthWrite: false, depthTest: false, fog: false, side: THREE.BackSide,
      vertexShader: 'varying vec3 vD;void main(){vD=normalize((modelMatrix*vec4(position,0.)).xyz);vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*vD*10.,1.);gl_Position=p.xyww;gl_Position.z=p.w*.99999;}',
      fragmentShader: `uniform vec3 cTop,cMid,cHor,cGnd,sunDir,sunCol,cloudCol;uniform float sunSize,sunGlow,stars,aurora,clouds,time;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=mix(cHor,cMid,smoothstep(0.,.22,h));c=mix(c,cTop,smoothstep(.22,.8,h));c=mix(c,cGnd,smoothstep(0.,-.08,h));
float sd=max(dot(d,sunDir),0.);c+=sunCol*(pow(sd,sunSize)*1.2+pow(sd,10.)*sunGlow*.6+pow(sd,3.)*sunGlow*.15);
if(clouds>0.){vec2 q=vec2(atan(d.x,-d.z)*3.,h*18.);float n=vn(q*vec2(1.,1.))*.6+vn(q*2.3+3.1)*.3+vn(q*5.+7.)*.1;float band=smoothstep(.02,.07,h)*(1.-smoothstep(.16,.32,h));c=mix(c,cloudCol+sunCol*pow(sd,4.)*.35,smoothstep(.55,.75,n)*band*clouds);}
if(stars>0.){vec2 g=vec2(atan(d.x,-d.z),asin(clamp(h,-1.,1.)))*220.;vec2 id=floor(g);float r=h21(id);float s=step(.985,r)*smoothstep(.06,.35,h);float tw=.6+.4*sin(time*2.+r*40.);c+=vec3(.85,.92,1.)*s*stars*tw*(1.-length(fract(g)-.5)*1.6);}
if(aurora>0.){float a=atan(d.x,-d.z);float w=sin(a*5.+sin(a*11.+time*.3)*.8+time*.15)*.5+.5;float band=smoothstep(.10,.22,h)*(1.-smoothstep(.30,.55,h+w*.08));float curt=pow(vn(vec2(a*40.,time*.2)),2.);c+=mix(vec3(.15,.95,.55),vec3(.35,.55,1.),smoothstep(.2,.45,h))*band*(.35+curt*.9)*aurora*(.4+w*.6);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` });
    const m = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), mat); m.frustumCulled = false; m.renderOrder = -10; m.name = 'sky'; m.userData.keep = true; parent.add(m);
    return { mesh: m, uniforms: u, tick(dt) { u.time.value += dt; } };
  }

  // ── 조명 묶음: 게임의 빛 3개(주광·보조광·주변광)를 맵 분위기로 바꿈 ──
  // env.lighting = {key:{c,i,dir}, fill:{c,i,dir}, amb:{c,i}}, env.fog = {color, near, far(m)}
  // 사용(게임): map.applyEnv(scene, lights, SC3)  // lights = [주광 DirectionalLight, 보조광 DirectionalLight, AmbientLight]
  function applyEnv(env, scene, lights, S = 1) {
    if (env.background != null) scene.background = new THREE.Color(env.background);
    if (env.fog) scene.fog = new THREE.Fog(env.fog.color, env.fog.near * S, (env.fog.backdropFar ?? env.fog.far) * S);
    const L = env.lighting; if (!L || !lights) return;
    const set = (l, s) => { if (!l || !s) return; l.color.set(s.c); l.intensity = s.i; if (s.dir && l.position) l.position.set(...s.dir); };
    set(lights[0], L.key); set(lights[1], L.fill); set(lights[2], L.amb);
  }

  // 엄폐물: layout 의 covers 를 builders[type] 로 단계별 다시 지음. hp 로 단계 계산. 다 지은 뒤 재질별로 합침
  function makeCovers(parent, layout, builders, seed = 5, o = {}) {
    const covers = {};
    for (const c of layout.covers) {
      const g = new THREE.Group(); g.name = c.id; g.position.set(...c.pos); if (c.ry) g.rotation.y = c.ry; parent.add(g);
      const cov = covers[c.id] = { def: c, group: g, hp: c.hp, stage: -1,
        setStage(st) { if (st === cov.stage) return; cov.stage = st; while (g.children.length) g.remove(g.children[0]); builders[c.type](g, c, st, rnd(seed * 31 + c.id.length * 7 + st)); if (o.merge !== false) mergeStatic(g); g.userData.coverHeight = cov.height(); },
        height() { return cov.stage === 3 ? 0 : cov.stage === 2 ? c.size[1] * layout.stages.halfHeight : c.size[1]; },
        updateStage() { const f = Math.max(0, cov.hp) / c.hp, th = layout.stages.thresholds; cov.setStage(f <= th[3] ? 3 : f <= th[2] ? 2 : f <= th[1] ? 1 : 0); } };
      cov.setStage(0);
    }
    return covers;
  }

  // 실제 고도 먼 배경 + 임의 도시. 구역 둘레 flatR m 는 평평, blend m 에 걸쳐 실제 높이로.
  // 건물은 합쳐서 그림(창 무늬 6종 x 가까움/멀리 = 그리기 호출 최대 12번)
  function backdrop(parent, dem, bd, o = {}) {
    const step = o.terrainStep ?? bd.terrainStep ?? 1;
    if (step > 1) { const w = Math.ceil(dem.w / step), h = Math.ceil(dem.h / step), d = new Array(w * h); for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) d[r * w + c] = dem.d[Math.min(dem.h - 1, r * step) * dem.w + Math.min(dem.w - 1, c * step)];
      dem = { w, h, cx: dem.cx * step, cz: dem.cz * step, d }; bd = { ...bd, viewpoint_cell: bd.viewpoint_cell.map(v => Math.round(v / step)) }; }
    // horizontalScale: 먼 산이 게임 카메라 끝(약 20km)보다 멀 때 가로 거리만 줄여 당겨 옴(멕시코 두 화산 60km → 15km). 높이는 실제 값
    if (bd.horizontalScale) dem = { ...dem, cx: dem.cx * bd.horizontalScale, cz: dem.cz * bd.horizontalScale };
    const ex = bd.verticalExaggeration ?? 1, [ar, ac] = bd.viewpoint_cell, vp = bd.viewpointHeight_m ?? dem.d[ar * dem.w + ac], flatR = bd.flatRadius_m ?? 300, blend = bd.blend_m ?? 500;
    const sea = bd.seaLevel_m ?? 0.5, rot = (bd.rotationDeg ?? 0) * Math.PI / 180;
    const flat = (i, v) => { const cx = i % dem.w, cz = Math.floor(i / dem.w), dd = Math.hypot((cx - ac) * dem.cx, (cz - ar) * dem.cz); const t = Math.min(1, Math.max(0, (dd - flatR) / blend)); return vp + (v - vp) * t; };
    const geo = new THREE.PlaneGeometry((dem.w - 1) * dem.cx, (dem.h - 1) * dem.cz, dem.w - 1, dem.h - 1); geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position, col = [], pal = bd.colors || {}, cHi = new THREE.Color(pal.rock ?? 0x5a6470), cMid = new THREE.Color(pal.forest ?? 0x34443c), cLow = new THREE.Color(pal.town ?? 0x3a4048), cSnow = new THREE.Color(pal.snow ?? 0xdfe8f0);
    const snowAbove = bd.snowAbove ?? 1e9, tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { const raw = dem.d[i], v = flat(i, raw); const front = bd.cutFront && Math.floor(i / dem.w) > ar - 1; pos.setY(i, (bd.hasSea && raw <= sea) || front ? sea * ex - 6 : v * ex);
      let c = raw > (bd.rockAbove ?? 380) ? cHi : (raw > (bd.forestAbove ?? 90) ? cMid : cLow);
      if (raw > snowAbove) { tmp.copy(c).lerp(cSnow, Math.min(1, (raw - snowAbove) / 160)); c = tmp; }
      col.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    // 가파른 비탈은 바위색(숲·눈이 붙지 않음), 눈은 완만한 높은 곳만
    if (bd.slopeRock !== false) { const nr = geo.attributes.normal, ca = geo.attributes.color; for (let i = 0; i < pos.count; i++) { const steep = 1 - nr.getY(i); if (steep > .3 && dem.d[i] > (bd.forestAbove ?? 90) * .5) { const k = Math.min(1, (steep - .3) * 2.5) * .8; ca.setXYZ(i, ca.getX(i) + (cHi.r - ca.getX(i)) * k, ca.getY(i) + (cHi.g - ca.getY(i)) * k, ca.getZ(i) + (cHi.b - ca.getZ(i)) * k); } } }
    if (snowAbove < 1e9) { const nr = geo.attributes.normal, ca = geo.attributes.color; for (let i = 0; i < pos.count; i++) { if (dem.d[i] <= snowAbove) continue; const steep = 1 - nr.getY(i); if (steep > .35) { const k = Math.min(1, (steep - .35) * 3); ca.setXYZ(i, ca.getX(i) + (cHi.r - ca.getX(i)) * k, ca.getY(i) + (cHi.g - ca.getY(i)) * k, ca.getZ(i) + (cHi.b - ca.getZ(i)) * k); } } }
    const grp = new THREE.Group(); grp.rotation.y = rot; parent.add(grp);
    const terr = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: grad }));
    const ox = -(ac - (dem.w - 1) / 2) * dem.cx, oz = -(ar - (dem.h - 1) / 2) * dem.cz, base = -(vp * ex) - (bd.groundOffset_m ?? .5);
    terr.position.set(ox, base, oz); grp.add(terr);
    if (bd.hasSea) { const w = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), new THREE.MeshToonMaterial({ color: pal.sea ?? 0x0c1e30, gradientMap: grad, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 })); w.rotation.x = -Math.PI / 2; w.position.y = bd.seaPlaneY_m ?? (base + sea * ex - .3); grp.add(w); }
    const hAt = (x, z) => { const c = Math.round((x - ox) / dem.cx + (dem.w - 1) / 2), r = Math.round((z - oz) / dem.cz + (dem.h - 1) / 2); if (c < 0 || r < 0 || c >= dem.w || r >= dem.h) return null; const i = r * dem.w + c; return { raw: dem.d[i], v: flat(i, dem.d[i]) }; };
    const near = FACES.map(() => new BoxBatch(16, 14)), far = FACES.map(() => new BoxBatch(16, 14));
    const q = rnd(o.seed ?? 99), city = bd.city || {}; let n = 0; const want = o.cityCount ?? city.count ?? 2600;
    const style = city.style || 'city';   // city(빌딩) | village(낮은 집, 지붕 색)
    for (let i = 0; i < want * 4 && n < want; i++) {
      const z = -((city.minDist ?? 40) + Math.pow(q(), 1.6) * (city.maxDist ?? 5000)), x = (q() - .5) * (-z * 1.3 + 120), hg = hAt(x, z);
      if (!hg || hg.raw <= sea || hg.raw > (city.maxGround_m ?? 75) || hg.raw < (city.minGround_m ?? -1e9)) continue;
      const fd = -z; let h, w;
      if (style === 'village') { h = 5 + q() * 6; w = 8 + q() * 10; } else { h = fd < 400 ? (8 + q() * 14) : fd > 900 ? (6 + q() * (city.farH ?? 14)) : (10 + q() * 34) * (q() < .06 ? 2.4 : 1); w = 10 + q() * 22; }
      (fd > 1500 ? far : near)[i % 6].add(w, h, w * (.6 + q() * .6), x, hg.v * ex + base, z, (q() - .5) * .3); n++;
    }
    const tint = bd.cityTint ?? 0xffffff;
    near.forEach((b, i) => { if (b.idx.length) grp.add(b.mesh(new THREE.MeshToonMaterial({ map: winBase[i], gradientMap: grad, color: tint }))); });
    far.forEach((b, i) => { if (b.idx.length) grp.add(b.mesh(new THREE.MeshBasicMaterial({ map: winBase[i], color: tint }))); });
    return { group: grp, buildings: n, base, hAt: (x, z) => { const r = hAt(x, z); return r ? r.v * ex + base : null; } };
  }
  return { rnd, grad, toon, basic, canvasTex, hex, shade, speckle, winBase, bldMat, facadeTex, facadeMat, groundTex, groundMat, floor, signMat, sign, atlas, glow, pool, blob, beam, glowMat, box, cyl, mbox, BoxBatch, mergeStatic, rubble, decal, cracks, sky, applyEnv, makeCovers, backdrop };
}
