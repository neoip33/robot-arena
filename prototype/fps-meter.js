/* 속도 표시 (주소에 &perf=1 또는 &fps=1, 전투 화면 설정의 "속도 표시" 단추. 기본은 꺼짐)
   화면 왼쪽에 지금 속도를 작게 띄우고, "기록 복사"를 누르면 최근 30초의 가장 느린 순간과 그때 장면을 글로 복사함. 윤호가 자기 PC·폰에서 잰 글을 보내면 원인을 가를 수 있게 함.
   - 초당 장수: 60에 가까우면 부드러움
   - 계산 / 그래픽카드: 한 장에 든 시간. 둘 중 16.7ms를 넘는 쪽이 느린 까닭(그래픽카드 시간은 브라우저가 알려 줄 때만 나옴)
   - 멈칫: 0.08초 넘게 화면이 안 바뀐 순간. 그때 무엇을 하던 중인지, 재질을 새로 만들었는지(재질 +n)도 적음
     끝의 '계산'은 게임 코드가 붙잡은 것, '그래픽카드'는 그래픽카드 쪽을 기다린 것
   assembly-3d.html의 frame3D가 그리기 앞뒤로 FPSM.start(ren)·FPSM.end()를 부름. 꺼져 있으면 window.FPSM이 없어 아무 일도 안 함.
   &fps=1은 예전처럼 멈칫 목록까지 화면에 펼쳐 둠 */
(function () {
  const KEY = 'robotArena.perf', LIST = /[?&]fps=1\b/.test(location.search); let saved = false; try { saved = localStorage.getItem(KEY) === '1'; } catch (e) {}
  let run = null;
  window.PERF3 = { get on() { return !!run; }, set(v) { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch (e) {} if (v && !run) run = meter(); else if (!v && run) { run.stop(); run = null; } const b = document.getElementById('b3perf'); if (b) b.classList.toggle('on', !!run); } };
  if (LIST || saved || /[?&]perf=1\b/.test(location.search)) run = meter();
  function meter() {
  const box = document.createElement('div'); box.id = 'fpsm'; box.innerHTML = '<div></div><button type="button" data-c>기록 복사</button><button type="button" data-x>끄기</button>'; const el = box.firstChild;
  const phone = matchMedia('(pointer:coarse)').matches;
  box.style.cssText = `position:fixed;left:${phone ? 6 : 12}px;top:${phone ? 64 : 92}px;z-index:99999;pointer-events:none;background:rgba(5,9,15,.8);border:1px solid #2c4a63;color:#d8e6f2;font:${phone ? 10 : 12}px/1.5 "IBM Plex Sans KR",sans-serif;padding:5px 9px;white-space:pre;border-radius:3px;font-variant-numeric:tabular-nums`;
  for (const b of box.querySelectorAll('button')) b.style.cssText = 'pointer-events:auto;margin:5px 6px 1px 0;padding:5px 10px;font:inherit;color:#d8e6f2;background:#12263a;border:1px solid #3d6485;border-radius:3px;cursor:pointer';
  for (const k of ['pointerdown', 'mousedown', 'touchstart', 'click']) box.addEventListener(k, e => e.stopPropagation());   // 뒤에 있는 게임 단추가 같이 눌리지 않게
  const put = () => document.body.appendChild(box); if (document.body) put(); else addEventListener('DOMContentLoaded', put);
  const M = { step: '', stalls: [], n: 0, worst: 0, cpu: 0, cn: 0, gpu: null };
  let last = 0, t0 = 0, progs = 0, prevProgs = 0, c0 = 0, gl = null, ext = null, open = false, waitQ = [], gs = 0, gn = 0, card = '', dead = false, raf = 0, calls = 0, tris = 0, dc = 0, dt3 = 0, boomT = -9; const LOG = [];   // LOG: 최근 30초의 모든 장(시각, 걸린 시간, 장면, 그리기, 삼각형)
  // 카드 이름과 "뒤에서 만들기"(KHR_parallel_shader_compile)를 쓸 수 있는지는 그리기 전에도 보이게 켤 때 한 번 물어봄
  const nameOf = g => { const i = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER)).replace(/^ANGLE \(|\)$/g, '').split(',').slice(0, 2).join(',').replace(/ Direct3D.*/, '').slice(0, 60); };
  let par = ''; try { const g = document.createElement('canvas').getContext('webgl2'); if (g) { card = nameOf(g); par = g.getExtension('KHR_parallel_shader_compile') ? '' : ' · 재질을 뒤에서 못 만듦'; g.getExtension('WEBGL_lose_context').loseContext(); } } catch (e) {}
  // 멈칫이 게임 계산 때문인지(브라우저의 longtask 기록) 그래픽카드를 기다린 것인지 가름
  // 파이어폭스·사파리는 longtask를 안 알려 주므로 원인 글자를 빼고 적음
  const UA = navigator.userAgent, br = (UA.match(/Firefox\/\d+/) || UA.match(/Edg\/\d+/) || UA.match(/Chrome\/\d+/) || UA.match(/Version\/\d+.*Safari/) || ['?'])[0].replace('Firefox/', '파이어폭스 ').replace('Edg/', '엣지 ').replace('Chrome/', '크롬 ').replace(/Version\/(\d+).*/, '사파리 $1');
  const LTOK = !!(window.PerformanceObserver && (PerformanceObserver.supportedEntryTypes || []).includes('longtask'));
  const LT = []; if (LTOK) try { new PerformanceObserver(l => { for (const e of l.getEntries()) { LT.push([e.startTime, e.startTime + e.duration]); for (const s of M.stalls) if (e.startTime < s.b && e.startTime + e.duration > s.a) s.js += Math.min(s.b, e.startTime + e.duration) - Math.max(s.a, e.startTime); } if (LT.length > 60) LT.splice(0, 30); }).observe({ type: 'longtask' }); } catch (e) {}
  const ren = () => window.RA && RA.B3 && RA.B3.ren;
  function where() { const fl = window.__flow && __flow.at; if (fl === 'lobby' || fl === 'map') return (fl === 'map' ? '작전 지도' : '로비') + (window.RA && RA.B3 && RA.B3.heat ? '(전투 준비)' : ''); const b = window.RA && RA.B3; if (!b) return document.getElementById('gStart') ? '제목' : '격납고';
    if (b.reel) return b.heat ? '격납고(전투 준비)' : '제목'; if (b.hold || M.step && b.cine) return '출격 준비'; if (b.pit) return '정비'; if (b.result) return '결과';
    const r = b.M ? b.M.round + '라운드 ' : ''; const x = busy(b); if (b.cine) return r + ({ entry: '등장', round: '시작 글자', kill: '파괴 장면', final: '마지막 장면', ult: '궁극기' }[b.cine.k] || '장면') + x; return r + (b.S ? b.S.time.toFixed(0) + '초' : '') + x; }
  // 무거울 만한 일이 벌어지는 중인지: 폭발(터진 뒤 0.8초), 무너지는 건물, 미사일 떼
  function busy(b) { if (!b.S) return ''; const n = b.S.time, w = []; if (n < boomT - 5) boomT = -9; for (const f of b.FX || []) if (f.e && f.e.blast && f.t1 <= n + .05) boomT = Math.max(boomT, f.t1);
    if (n - boomT < .8) w.push('폭발'); if (window.FALL3 && FALL3.falling && FALL3.falling(Infinity)) w.push('건물 붕괴'); const v = window.VOLLEY3 && VOLLEY3.stats().fly; if (v > 5) w.push('미사일 ' + v + '발'); return w.length ? ' · ' + w.join('·') : ''; }
  // 전투 밖(격납고·로비·작전 지도)은 저마다 그리는 곳이 달라, 그래픽카드에 보내는 그리기 명령을 직접 셈. 로비와 지도는 안쪽 창(iframe)이라 그 창 것도 셈
  const undo = [], seen = new WeakSet(); let held = {}, step0 = '';
  function tap(w) { let P; try { P = w.WebGL2RenderingContext && w.WebGL2RenderingContext.prototype; } catch (e) { return; } if (!P || seen.has(P)) return; seen.add(P);
    for (const [k, n, i] of [['drawElements', 1, 0], ['drawArrays', 2, 0], ['drawElementsInstanced', 1, 4], ['drawArraysInstanced', 2, 3]]) { const o = P[k]; P[k] = function (...a) { dc++; if (a[0] === 4) dt3 += a[n] / 3 * (i ? a[i] : 1); return o.apply(this, a); }; undo.push(() => { P[k] = o; }); }
    // 답을 받아야 넘어가는 물음과 자료 올리기: 앞에 밀린 일이 있으면 여기서 화면이 굳으므로, 한 장 안에서 쓴 시간을 종류별로 모아 멈칫 기록에 붙임
    for (const [name, ks] of Object.entries({ '그래픽카드 대답': ['getParameter', 'getExtension', 'getError', 'checkFramebufferStatus'], '재질 확인': ['getProgramParameter', 'getProgramInfoLog', 'getShaderInfoLog', 'getActiveUniform', 'getUniformLocation', 'getActiveAttrib', 'getAttribLocation'], '점 읽기': ['readPixels'], '재질 맡기기': ['compileShader', 'linkProgram'], '그림 올리기': ['texImage2D', 'texSubImage2D', 'generateMipmap'], '모양 올리기': ['bufferData', 'bufferSubData'] }))
      for (const k of ks) { const o = P[k]; if (!o) continue; P[k] = function (...a) { const t = performance.now(), v = o.apply(this, a), d = performance.now() - t; if (d > .5) held[name] = (held[name] || 0) + d; return v; }; undo.push(() => { P[k] = o; }); } }
  tap(window);
  function level() { try { const v = JSON.parse(localStorage.getItem('robotArena.q3') || 'null') || { lv: 1 }; return ['높음', '보통', '낮음', '낮음 (선명도 80%)', '낮음 (선명도 64%)', '낮음 (선명도 50%)'][v.lv] + (v.lite ? ' · 덜어내기 ' + v.lite : '') + (v.pick ? ' · 직접 고름' : ' · 자동'); } catch (e) { return '-'; } }
  M.start = r => { c0 = performance.now(); const g = r.getContext();
    if (g !== gl) { gl = g; ext = g.getExtension('EXT_disjoint_timer_query_webgl2'); waitQ = []; card = nameOf(g); }
    if (ext && !open && waitQ.length < 4) { const q = g.createQuery(); g.beginQuery(ext.TIME_ELAPSED_EXT, q); waitQ.push(q); open = true; } };
  M.end = () => { const I = gl && ren() && ren().info.render; if (I) { calls = I.calls; tris = I.triangles; } M.cpu += performance.now() - c0; M.cn++; if (open) { gl.endQuery(ext.TIME_ELAPSED_EXT); open = false; }
    while (waitQ.length && !open && gl.getQueryParameter(waitQ[0], gl.QUERY_RESULT_AVAILABLE)) { const q = waitQ.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) { gs += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gn++; } gl.deleteQuery(q); } };
  function tick(now) { if (dead) return; raf = requestAnimationFrame(tick); const r = ren(); progs = r ? r.info.programs.length : prevProgs; const d = last ? now - last : 0; last = now; if (!t0) t0 = now;
    const C = calls || dc, K = calls ? tris : dt3; calls = tris = dc = dt3 = 0;   // 전투 그림은 묶음 그리기까지 세는 three.js의 숫자를 씀
    if (document.hidden || d > 60000) { t0 = now; M.n = M.worst = 0; return; }
    if (d) { LOG.push([now, d, where(), C, K]); while (LOG.length && LOG[0][0] < now - 3e4) LOG.shift(); }
    M.n++; M.worst = Math.max(M.worst, d);
    if (d > 80) { const add = Math.max(0, progs - prevProgs); const a = now - d, st = step0 && M.step !== step0 ? step0 + (M.step ? '~' + M.step : '') : M.step, h = Object.entries(held).sort((x, y) => y[1] - x[1])[0]; M.stalls.push({ s: +(d / 1000).toFixed(2), at: where() + (st ? '(' + st + ')' : ''), add, held: h && h[1] > d * .2 ? h[0] + ' ' + (Math.min(h[1], d) / 1000).toFixed(2) + '초' : '', a, b: now, js: LT.reduce((n, [p, q]) => n + Math.max(0, Math.min(q, now) - Math.max(p, a)), 0) }); if (M.stalls.length > 200) M.stalls.shift(); }
    prevProgs = progs; held = {}; step0 = M.step;
    if (now - t0 < 500) return;
    for (const f of document.querySelectorAll('iframe')) try { tap(f.contentWindow); } catch (e) {}
    const f = M.n / (now - t0) * 1000; M.fps = Math.round(f); M.gpu = gn ? gs / gn : null; M.cpuMs = M.cn ? M.cpu / M.cn : null;
    const h = LOG.filter(x => x[0] > t0 && x[3]), av = i => h.length ? h.reduce((n, x) => n + x[i], 0) / h.length : 0;
    el.textContent = `초당 ${M.fps}장 · 가장 긴 틈 ${Math.round(M.worst)}ms\n` + (M.cn ? `계산 ${M.cpuMs.toFixed(1)}ms · 그래픽카드 ${M.gpu == null ? '못 잼' : M.gpu.toFixed(1) + 'ms'}\n` : '')
      + `그리기 ${Math.round(av(3))}번 · 삼각형 ${man(av(4))}\n화질 ${level()}\n${card + (LIST ? par : '')}` + (LIST ? `\n${br}\n` + stalls(4) : '');
    t0 = now; M.n = M.worst = M.cpu = M.cn = gs = gn = 0; }
  const man = n => n >= 1e4 ? (n / 1e4).toFixed(1) + '만' : String(Math.round(n));
  const stalls = n => `멈칫 ${M.stalls.length}번, 모두 ${M.stalls.reduce((a, x) => a + x.s, 0).toFixed(1)}초` + M.stalls.slice().sort((x, y) => y.s - x.s).slice(0, n).map(x => `\n  ${x.s}초 · ${x.at}${x.add ? ' · 재질 +' + x.add : ''}${!LTOK ? '' : x.js > x.s * 500 ? ' · 계산' : ' · 그래픽카드'}${x.held ? ' · ' + x.held : ''}`).join('');
  /* 복사할 글: 기기, 최근 30초 전체와 장면별 속도, 가장 느린 순간 다섯, 켠 뒤로 쌓인 멈칫 */
  M.report = () => { const now = performance.now(), all = LOG.slice(), T = all.reduce((n, x) => n + x[1], 0) || 1, r = ren(), by = new Map(), top = [];
    for (const x of all) { const k = x[2].replace(/^\d+라운드 /, '').replace(/^\d+초/, '전투').replace(/ · 미사일 \d+발|·미사일 \d+발/, ' · 미사일').replace(/\(.*/, ''), g = by.get(k) || by.set(k, [0, 0, 0, 0, 0]).get(k); g[0]++; g[1] += x[1]; g[2] = Math.max(g[2], x[1]); g[3] += x[3]; g[4] += x[4]; }
    for (const x of all.slice().sort((a, b) => b[1] - a[1])) { if (top.length > 4) break; if (!top.some(y => Math.abs(y[0] - x[0]) < 400)) top.push(x); }
    const h = document.querySelector('#b3d .top h2'), st = r && h ? h.textContent.trim() : '';
    return [`[로봇 투기장 속도 기록] ${/[?&]lab\b/.test(location.search) ? '전투 시험장' : window.S3 ? '3탄' : window.S2 ? '2탄' : '게임'}${st ? ' · ' + st : ''}`,
      `기기: ${card || '?'}${par} · ${br} · 화면 ${innerWidth}×${innerHeight}(배율 ${+devicePixelRatio.toFixed(2)})${r ? ` · 그린 크기 ${r.domElement.width}×${r.domElement.height}` : ''}${phone ? ' · 터치' : ''}`,
      `화질: ${level()}`, `최근 ${Math.round(T / 1000)}초: 평균 초당 ${Math.round(all.length / T * 1000)}장${M.cpuMs == null ? '' : ` · 마지막 한 장 계산 ${M.cpuMs.toFixed(1)}ms, 그래픽카드 ${M.gpu == null ? '못 잼' : M.gpu.toFixed(1) + 'ms'}`}`, '',
      '장면별 속도', ...[...by].sort((a, b) => b[1][1] - a[1][1]).slice(0, 10).map(([k, g]) => `  ${k}: 초당 ${Math.round(g[0] / g[1] * 1000)}장, 가장 긴 틈 ${Math.round(g[2])}ms, 그리기 ${Math.round(g[3] / g[0])}번, 삼각형 ${man(g[4] / g[0])}`), '',
      '가장 느린 순간', ...top.map(x => `  ${Math.round(x[1])}ms · ${x[2]} · 그리기 ${x[3]}번 · 삼각형 ${man(x[4])} · ${((now - x[0]) / 1000).toFixed(0)}초 전`), '', '켠 뒤로 ' + stalls(8)].join('\n'); };
  const cb = box.querySelector('[data-c]'), say = t => { cb.textContent = t; setTimeout(() => { cb.textContent = '기록 복사'; }, 2000); };
  cb.onclick = async () => { const t = M.report(); try { await navigator.clipboard.writeText(t); return say('복사했습니다'); } catch (e) {}
    const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;inset:10% 10%;z-index:99999;font:13px/1.5 sans-serif;padding:10px;background:#0a1422;color:#d8e6f2'; document.body.appendChild(a); a.focus(); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    if (ok) { a.remove(); return say('복사했습니다'); } say('글을 길게 눌러 복사'); a.addEventListener('blur', () => a.remove()); };   // 복사를 막은 브라우저에서는 글을 화면에 펼쳐 줌
  box.querySelector('[data-x]').onclick = () => PERF3.set(false);
  raf = requestAnimationFrame(tick); window.FPSM = M;
  return { stop() { dead = true; cancelAnimationFrame(raf); if (open) M.end(); window.FPSM = null; box.remove(); for (const f of undo) f(); } };
  }
})();
