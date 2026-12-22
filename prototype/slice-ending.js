/* 서울 탈환 엔딩(체험판 3판을 모두 이긴 뒤, 7.2초 뒤 버튼에서 멈춤). 시안: 디자인팀 slice-ui v3, UI-SPEC 9장
   배경은 미리 찍은 두 장(탈환 전·뒤, tools/ending/bg.html), 기체 3대는 플레이어가 조립한 것을 그 자리에서 한 번 그려 겹침. 지도를 두 번 띄우지 않아 가벼움.
   ENDING.play({specs, again, garage}) · 화면을 누르면 끝으로 건너뜀 */
(function () {
  const CAM = { fov: 38, asp: 16 / 9, pos: [-17, 4.6, -.6], look: [20, 8.6, .4] }, H = 8,   // 배경을 찍은 카메라, 기체 키(m)
    AT = [[4, -5.2], [1.5, .2], [5.5, 5.4]], END = 7.2, CW = 32, CH = 18;
  const css = `
#b3d #b3end.endOn,#b3d.slice #b3end.endOn{display:block;padding:0;background:#05080d;overflow:hidden}
#sEnd{position:absolute;inset:0;overflow:hidden;background:#05080d;color:#dbe8f2;font-family:'IBM Plex Sans KR',sans-serif;text-align:left;word-break:keep-all}
#sEnd .seBg{position:absolute;inset:0;transform-origin:50% 60%}#sEnd .seBg canvas{position:absolute;inset:0;width:100%;height:100%}
#sEnd .seDim{position:absolute;inset:0;background:#05080d;opacity:0}
#sEnd .seSh{position:absolute;left:0;right:0;top:0;height:42%;background:linear-gradient(180deg,rgba(6,10,18,.6) 40%,rgba(6,10,18,0))}
#sEnd .seT{position:absolute;left:0;right:0;top:9%;text-align:center}
#sEnd .seT h3{margin:0;padding:0;border:0;font:400 84px/1.05 'Orbit','IBM Plex Sans KR',sans-serif;color:#fff;text-shadow:0 2px 24px rgba(5,10,18,.9)}
#sEnd .seT p{margin:12px 0 0;font-size:18px;color:#ffe2ae;text-shadow:0 1px 10px #05080d,0 0 3px #05080d}
#sEnd .seF{position:absolute;left:0;right:0;bottom:0;min-height:176px;box-sizing:border-box;background:linear-gradient(0deg,rgba(8,13,21,.97) 70%,rgba(8,13,21,.9));border-top:1px solid #2c4a63;display:grid;grid-template-columns:1fr 1fr 300px;padding:24px 56px 28px}
#sEnd .seM{font:400 17px/1.75 'Orbit','IBM Plex Sans KR',sans-serif;color:#f2b134;padding-right:32px}#sEnd .seM span{display:block;min-height:30px}
#sEnd .seN{border-left:1px solid #2c4a63;padding:0 32px}#sEnd .seN b{display:block;font:400 26px/1.2 'Orbit','IBM Plex Sans KR',sans-serif;color:#7fe8ff}#sEnd .seN p{margin:10px 0 0;font-size:15px;line-height:1.6;color:#dbe8f2}
#sEnd .seB{display:flex;flex-direction:column;gap:8px}
#sEnd .seB button{margin:0;width:100%;height:46px;border-radius:6px;border:1px solid #2c4a63;background:rgba(18,30,44,.9);color:#dbe8f2;font:600 15px 'IBM Plex Sans KR',sans-serif;cursor:pointer}
#sEnd .seB button.go{height:52px;border-color:#f2b134;background:#f2b134;color:#14100a;font-size:17px}#sEnd .seB button:focus-visible{outline:2px solid #7fe8ff;outline-offset:2px}
#sEnd .seC{position:absolute;right:16px;bottom:6px;font-size:11px;color:#8fa9bf}#sEnd .seK{position:absolute;right:16px;top:14px;font-size:12px;color:#a9bccb}
@media (max-width:760px){#sEnd .seT h3{font-size:46px}#sEnd .seT p{font-size:15px}#sEnd .seF{grid-template-columns:1fr;gap:14px;padding:18px 20px 30px}#sEnd .seM{font-size:15px;padding:0}#sEnd .seM span{min-height:26px}#sEnd .seN{border:0;padding:0}#sEnd .seN b{font-size:21px}#sEnd .seN p{margin-top:4px;font-size:14px}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const cl = x => Math.min(1, Math.max(0, x)), seg = (t, a, b) => cl((t - a) / (b - a)), eo = k => 1 - Math.pow(1 - k, 3);
  const TX = ['서울 구역에 이상 발생.', '원인: 사람.', '대응 기체를 학습합니다.'];
  const img = s => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = s; });

  /* 조립한 기체 3대의 뒷모습을 투명 바탕에 한 장 그림(배경과 같은 카메라) */
  function mechs(cv, specs, w, h) {
    const T = window.THREE, ren = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true }); ren.setPixelRatio(1); ren.setSize(w, h, false);
    const sc = new T.Scene(), asp = w / h, cam = new T.PerspectiveCamera(CAM.fov, asp, .3, 400);
    if (asp > CAM.asp) cam.fov = 2 * Math.atan(Math.tan(CAM.fov * Math.PI / 360) * CAM.asp / asp) * 180 / Math.PI;   // 배경이 화면을 꽉 채우며 위아래가 잘리는 만큼
    cam.updateProjectionMatrix(); cam.position.set(...CAM.pos); cam.lookAt(...CAM.look); cam.layers.enableAll();
    const add = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); l.layers.enableAll(); sc.add(l); };
    add(0xffd9a8, 2.3, -20, 26, -10); add(0x9fd8ff, 1.5, 30, 18, 6); const am = new T.AmbientLight(0x9fb2d8, .9); am.layers.enableAll(); sc.add(am);
    const narrow = asp < 1 ? .5 : 1;   // 폰 세로는 양옆 기체를 안쪽으로 모음
    specs.slice(0, 3).forEach((sp, i) => {
      const R = RA.makeRobot3D({ ...sp, team: 'A' }), g = new T.Group(), bx = new T.Box3(); g.add(R.mirror); g.updateMatrixWorld(true);
      R.mirror.traverse(o => { if (o.isMesh && o.visible && !o.userData.outline) bx.expandByObject(o); });
      const hh = Math.max(.1, bx.max.y - bx.min.y), k = H / 3.4, x = AT[i][0] + (narrow < 1 && i !== 1 ? 3 : 0), z = AT[i][1] * narrow; g.scale.setScalar(k); g.position.set(x, -bx.min.y * k, z); g.rotation.y = Math.PI / 2 + [-.1, .05, .16][i]; sc.add(g);
      const sh = new T.Mesh(new T.CircleGeometry(hh * k * .3, 32), new T.MeshBasicMaterial({ color: 0x04070c, transparent: true, opacity: .5, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(x, .03, z); sh.layers.enableAll(); sc.add(sh);
    });
    ren.render(sc, cam); const out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d').drawImage(cv, 0, 0); ren.dispose(); ren.forceContextLoss(); return out;
  }

  async function play(o) {
    const be = RA.endPanel(`<div id="sEnd"><div class="seBg"><canvas></canvas><canvas></canvas></div><div class="seDim"></div><div class="seSh"></div>
<div class="seT"><h3>서울 탈환</h3><p>간판에 불이 돌아왔습니다</p></div><div class="seK">화면을 누르면 건너뛰기</div>
<div class="seF"><div class="seM"><span></span><span></span><span></span></div><div class="seN"><b>다음 작전 부산</b><p>회수전은 정식판에서 계속됩니다.</p></div>
<div class="seB"><button class="go" data-a="again">서울 다시 작전하기</button><button data-a="garage">격납고로</button></div></div><div class="seC">지도 © OpenStreetMap contributors</div></div>`);
    be.classList.add('endOn'); const E = be.querySelector('#sEnd'), q = s => E.querySelector(s), [ca, cb] = E.querySelectorAll('canvas'), out = f => () => { be.classList.remove('endOn'); f(); };
    q('[data-a=again]').onclick = out(o.again); q('[data-a=garage]').onclick = out(o.garage);
    const w = Math.min(1920, Math.round(E.clientWidth * Math.min(2, devicePixelRatio || 1))) || 1280, h = Math.round(w * (E.clientHeight || 720) / (E.clientWidth || 1280));
    for (const c of [ca, cb]) { c.width = w; c.height = h; }
    let A = null, Bk = null, M = null, t0 = 0, skip = 0; const lines = [...E.querySelectorAll('.seM span')];
    const mk = document.createElement('canvas'); mk.width = CW; mk.height = CH; const mg = mk.getContext('2d'), D = []; let s = 7; const rn = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) D.push(Math.hypot((x - 15.5) / 16, (y - 10) / 12) * .95 + rn() * .28);   // 길 안쪽에서 바깥으로, 칸마다 조금씩 어긋나게
    const cover = (g, im) => { const k = Math.max(w / im.width, h / im.height); g.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k); };
    const full = im => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); cover(g, im); if (M) g.drawImage(M, 0, 0); return c; };
    let mp = -1; const mask = p => { if (p === mp || !Bk) return; mp = p; const g = cb.getContext('2d'), d = mg.createImageData(CW, CH); D.forEach((v, i) => { d.data[i * 4 + 3] = 255 * cl((p * 1.5 - v) / .14); }); mg.putImageData(d, 0, 0);
      g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.imageSmoothingQuality = 'high'; g.drawImage(mk, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.drawImage(Bk, 0, 0); };
    const draw = t => {
      mask(seg(t, 1.2, 2.9)); q('.seDim').style.opacity = t < .7 ? 0 : t < 1.2 ? .62 * seg(t, .7, .8) : .62 * (1 - seg(t, 1.2, 2.2)); q('.seBg').style.transform = `scale(${1.05 - .05 * eo(seg(t, 0, 6))})`;
      const h3 = q('.seT h3'); q('.seSh').style.opacity = h3.style.opacity = seg(t, 2.6, 3); h3.style.letterSpacing = (1 - eo(seg(t, 2.6, 3.5))) * 14 - 1 + 'px'; q('.seT p').style.opacity = seg(t, 3.1, 3.5);
      q('.seF').style.transform = `translateY(${(1 - eo(seg(t, 4.4, 4.8))) * 104}%)`; TX.forEach((x, i) => { lines[i].textContent = x.slice(0, Math.round(x.length * seg(t, 4.8 + i * .55, 5.2 + i * .55))); });
      q('.seN').style.opacity = q('.seB').style.opacity = seg(t, 6.4, 6.8); q('.seB').style.pointerEvents = t < 6.4 ? 'none' : ''; q('.seK').style.opacity = t < 6.4 ? 1 : 0; };
    draw(0);
    try { const [a, b] = await Promise.all([img('ending/seoul-before.jpg'), img('ending/seoul-after.jpg'), RA.P3.need(o.specs.flatMap(x => [x.parts.legs, x.parts.body, x.parts.head, ...x.equip.map(e => e.key)]))]);
      try { M = mechs(document.createElement('canvas'), o.specs, w, h); } catch (e) { console.warn('엔딩 기체 그리기 실패', e); }
      A = full(a); Bk = full(b); ca.getContext('2d').drawImage(A, 0, 0); } catch (e) { console.warn('엔딩 배경을 못 불러옴', e); }   // 그림이 없어도 글자와 버튼은 나옴
    E.addEventListener('click', e => { if (!e.target.closest('button')) skip = 1; });
    t0 = performance.now(); (function loop() { if (!E.isConnected) return; const t = skip ? END : (performance.now() - t0) / 1000; draw(Math.min(END, t)); if (t < END) requestAnimationFrame(loop); })();
  }
  window.ENDING = { play };
})();
