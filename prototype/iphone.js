/* 아이폰·아이패드에서만 하는 일 (2026-12-25 윤호 "아이폰은 안되나보네"). 다른 기기에서는 아무것도 안 함
   1. 부품 모델의 그림을 512로 줄여 씀: 조립 화면과 전투가 그래픽 메모리를 900MB 가까이 써서, 아이폰은 화면을 껐다 다시 열거나 멈출 수 있음(slim)
   2. 전화·다른 앱 뒤에 멈춘 소리를 다음 터치 때 되살림. 아이폰은 이때 상태가 suspended가 아니라 interrupted
   3. 두 손가락·두 번 누르기로 화면이 커진 채 굳지 않게 함
   4. 그래픽이 끊기고 스스로 돌아오지 않으면 다시 여는 단추를 보여 줌(진행은 저장돼 있음)
   시험: 주소에 &ios=1 켜기, &ios=0 끄기 */
(() => {
  'use strict';
  if (window.IOS3) return;
  const Q = new URLSearchParams((() => { try { return top.location.search; } catch (e) { return location.search; } })()), U = navigator.userAgent;   // 로비 같은 액자 안에서도 바깥 주소의 값을 따름
  const on = Q.has('ios') ? Q.get('ios') !== '0' : /iPhone|iPad|iPod/.test(U) || /Macintosh/.test(U) && navigator.maxTouchPoints > 1;   // 아이패드 사파리는 맥이라고 말함
  const MAX = 512, KEYS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap'];

  async function shrink(src) {   // 같은 그림을 여러 재질이 나눠 쓰므로 Source마다 한 번만
    const im = src.data, w = im && im.width, h = im && im.height; if (!w || !h || Math.max(w, h) <= MAX) return;
    const k = MAX / Math.max(w, h), W = Math.round(w * k), H = Math.round(h * k); let out;
    try { out = await createImageBitmap(im, { resizeWidth: W, resizeHeight: H, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (out.width !== W) throw 0; }
    catch (e) { out = document.createElement('canvas'); out.width = W; out.height = H; out.getContext('2d').drawImage(im, 0, 0, W, H); }
    src.data = out; src.needsUpdate = true; if (im.close) im.close();
  }
  async function slimScene(g) {
    const S = new Set(); g.scene.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of KEYS) if (m[k]) S.add(m[k].source); });
    for (const s of S) await shrink(s).catch(() => {});
  }
  /** GLTFLoader를 받아, 불러온 모델의 그림을 줄인 뒤 넘겨주게 함 */
  function slim(loader) {
    if (!on) return loader; const load = loader.load.bind(loader);
    loader.load = (url, ok, prog, bad) => load(url, g => slimScene(g).then(() => ok(g)), prog, bad);
    return loader;
  }
  /** 조립 화면용 모델의 그림을 그래픽카드에서 내려놓음. 원본은 남아 있어 조립 화면으로 돌아오면 저절로 다시 올라감. 전투용 모델이 따로 있는 부품만 */
  function free(src) {
    if (on) for (const s of Object.values(src)) if (s.gt) s.g.traverse(o => { for (const m of [].concat(o.material || [])) for (const k of KEYS) if (m[k]) m[k].dispose(); });
  }
  // 아이폰은 브라우저가 전체 화면을 막으므로 제목 화면에 넓게 보는 법을 한 줄로 알려 줌(홈 화면에서 연 것이면 없음)
  const tip = !on || navigator.standalone ? '' : /KAKAOTALK/.test(U) ? '카카오톡 메뉴에서 <b>Safari로 열기</b>를 누르면 화면이 더 넓어집니다.' : /Safari/.test(U) && !/CriOS|FxiOS/.test(U) ? '사파리 공유 단추에서 <b>홈 화면에 추가</b>하면 주소 줄 없이 꽉 찬 화면으로 열립니다.' : '';
  window.IOS3 = { on, slim, free, tip };
  if (!on) return;

  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: 'html{-webkit-text-size-adjust:100%;touch-action:manipulation}#gfxLost{position:fixed;inset:0;z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:rgba(8,13,20,.94);color:#dbe8f2;font:16px/1.5 "IBM Plex Sans KR",sans-serif;text-align:center;word-break:keep-all}#gfxLost b{font-size:22px;color:#f2b134}#gfxLost button{min-height:52px;padding:0 28px;border:0;border-radius:6px;background:#f2b134;color:#14100a;font:700 17px "IBM Plex Sans KR",sans-serif}' }));
  addEventListener('gesturestart', e => e.preventDefault(), { passive: false });

  const wake = () => { const c = window.SND && SND.ctx; if (c && c.state !== 'running' && c.state !== 'closed') c.resume().catch(() => {}); };
  for (const k of ['touchend', 'click']) addEventListener(k, wake, true);

  // 화면에 붙어 있는 캔버스만 여기까지 옴(시험 삼아 만들었다 버리는 것은 안 옴)
  document.addEventListener('webglcontextlost', e => {
    const c = e.target; setTimeout(function look() {
      if (document.hidden) return void setTimeout(look, 3000);
      const g = c.getContext('webgl2') || c.getContext('webgl'); if (!c.isConnected || !c.getClientRects().length || !g || !g.isContextLost() || top.document.getElementById('gfxLost')) return;
      const d = top.document.createElement('div'); d.id = 'gfxLost'; d.setAttribute('role', 'alertdialog'); d.innerHTML = '<b>화면이 멈췄습니다</b><span>폰의 그래픽 메모리가 부족합니다. 다른 앱을 닫고 다시 열어 주세요. 되찾은 스테이지는 저장돼 있습니다.</span><button type="button">다시 열기</button>';
      d.querySelector('button').onclick = () => { top.onbeforeunload = null; top.location.reload(); }; top.document.body.appendChild(d);
    }, 3000);
  }, true);
})();
