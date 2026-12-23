/* 속도 숫자판 (주소에 &fps=1, 2026-12-23 최적화 스레드)
   왼쪽 아래에 지금 속도와 멈칫 기록을 띄움. 윤호가 자기 PC에서 본 숫자를 사진으로 보내면 원인을 가를 수 있게 함.
   - 초당 장수: 60에 가까우면 부드러움
   - 계산 / 그래픽카드: 한 장에 든 시간. 둘 중 16.7ms를 넘는 쪽이 느린 까닭(그래픽카드 시간은 브라우저가 알려 줄 때만 나옴)
   - 멈칫: 0.08초 넘게 화면이 안 바뀐 순간. 그때 무엇을 하던 중인지, 재질을 새로 만들었는지(재질 +n)도 적음
   assembly-3d.html의 frame3D가 그리기 앞뒤로 FPSM.start(ren)·FPSM.end()를 부름. 주소에 &fps=1이 없으면 아무 일도 안 함 */
(function () {
  if (!/[?&]fps=1/.test(location.search)) return;
  const el = document.createElement('div'); el.id = 'fpsm';
  el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;pointer-events:none;background:rgba(5,9,15,.86);border:1px solid #2c4a63;color:#d8e6f2;font:12px/1.5 "IBM Plex Sans KR",sans-serif;padding:6px 10px;white-space:pre;border-radius:3px;font-variant-numeric:tabular-nums';
  const put = () => document.body ? document.body.appendChild(el) : addEventListener('DOMContentLoaded', () => document.body.appendChild(el)); put();
  const M = { stalls: [], n: 0, worst: 0, cpu: 0, cn: 0, gpu: null };
  let last = 0, t0 = 0, progs = 0, prevProgs = 0, c0 = 0, gl = null, ext = null, open = false, waitQ = [], gs = 0, gn = 0, card = '';
  const ren = () => window.RA && RA.B3 && RA.B3.ren;
  function where() { const b = window.RA && RA.B3; if (!b) return document.getElementById('gStart') ? '제목' : '격납고';
    if (b.reel) return b.heat ? '격납고(전투 준비)' : '제목'; if (b.hold) return '출격 준비'; if (b.pit) return '정비'; if (b.result) return '결과';
    const r = b.M ? b.M.round + '라운드 ' : ''; if (b.cine) return r + ({ entry: '등장', round: '시작 글자', kill: '파괴 장면', final: '마지막 장면', ult: '궁극기' }[b.cine.k] || '장면'); return r + (b.S ? b.S.time.toFixed(0) + '초' : ''); }
  M.start = r => { c0 = performance.now(); const g = r.getContext();
    if (g !== gl) { gl = g; ext = g.getExtension('EXT_disjoint_timer_query_webgl2'); waitQ = []; const i = g.getExtension('WEBGL_debug_renderer_info'); card = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER)).replace(/^ANGLE \(|\)$/g, '').split(',').slice(0, 2).join(',').replace(/ Direct3D.*/, '').slice(0, 60); }
    if (ext && !open && waitQ.length < 4) { const q = g.createQuery(); g.beginQuery(ext.TIME_ELAPSED_EXT, q); waitQ.push(q); open = true; } };
  M.end = () => { M.cpu += performance.now() - c0; M.cn++; if (open) { gl.endQuery(ext.TIME_ELAPSED_EXT); open = false; }
    while (waitQ.length && !open && gl.getQueryParameter(waitQ[0], gl.QUERY_RESULT_AVAILABLE)) { const q = waitQ.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) { gs += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gn++; } gl.deleteQuery(q); } };
  function tick(now) { requestAnimationFrame(tick); const r = ren(); progs = r ? r.info.programs.length : prevProgs; const d = last ? now - last : 0; last = now; if (!t0) t0 = now;
    if (document.hidden || d > 60000) { t0 = now; M.n = M.worst = 0; return; }
    M.n++; M.worst = Math.max(M.worst, d);
    if (d > 80) { const add = Math.max(0, progs - prevProgs); M.stalls.push({ s: +(d / 1000).toFixed(2), at: where(), add }); if (M.stalls.length > 200) M.stalls.shift(); }
    prevProgs = progs;
    if (now - t0 < 500) return;
    const f = M.n / (now - t0) * 1000, b = window.RA && RA.B3, q = document.querySelector('[data-q3].on');
    M.fps = Math.round(f); M.gpu = gn ? gs / gn : null; M.cpuMs = M.cn ? M.cpu / M.cn : null;
    const big = M.stalls.slice().sort((x, y) => y.s - x.s).slice(0, 4);
    el.textContent = `초당 ${M.fps}장 (60이면 부드러움) · 가장 긴 틈 ${Math.round(M.worst)}ms\n`
      + (b ? `한 장: 계산 ${M.cpuMs == null ? '-' : M.cpuMs.toFixed(1)}ms · 그래픽카드 ${M.gpu == null ? '못 잼' : M.gpu.toFixed(1) + 'ms'}\n화질 ${q ? q.dataset.q3 : '-'} · 그리기 ${b.calls || 0}번 · ${r ? r.domElement.width + '×' + r.domElement.height : ''}\n` : '')
      + (card ? card + '\n' : '') + `멈칫 ${M.stalls.length}번` + big.map(x => `\n  ${x.s}초 · ${x.at}${x.add ? ' · 재질 +' + x.add : ''}`).join('');
    t0 = now; M.n = M.worst = M.cpu = M.cn = gs = gn = 0; }
  requestAnimationFrame(tick); window.FPSM = M;
})();
