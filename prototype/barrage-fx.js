/* 미사일 탄막 화면 — 개발 2팀, 2026-12-24 (윤호 "탄막으로 가자")
   화면 전용. 몇 발인지, 어디에 떨어지는지(빗나간 탄의 e.blast)는 전투 계산이 정하고, 여기는 날아가는 모습과 그리는 양만 맡는다.
     VOLLEY3.launch(f)          발사 순간: 앞뒤로 조금씩 어긋나게 쏘고 저마다 다른 궤적을 줌
     VOLLEY3.weave(f, tt, out)  날아가는 자리에 꼬불거림을 더함(처음과 끝은 0이라 떨어지는 자리는 그대로)
     VOLLEY3.thin()             한꺼번에 나는 발수에 맞춘 연기 간격 배율(많을수록 성기고 굵게)
     VOLLEY3.merge(p, r)        같은 순간 몰린 폭발을 묶음. true면 큰 폭발 대신 가벼운 폭발을 그렸음 */
(function () {
  const T = window.THREE; if (!T) return;
  const CFG = {
    link: .7,                                 // 이 시간 안에 이어 쏘면 한 묶음(초)
    gap: .045, late: .5,                      // 한꺼번에 쏜 탄을 어긋나게 하는 간격(초), 비행 시간의 이 몫까지만
    fan: 5.5, lift: [1.2, 6.5], wob: [.18, .6], turns: [1.1, 2.4],   // 옆으로 벌어짐, 솟는 높이, 꼬불거림 폭과 바퀴 수
    big: { 높음: 2, 보통: 2, 낮음: 1 }, win: .3,   // win초 안에 온전히 그리는 큰 폭발 수. 넘치면 가벼운 폭발
    ring: .8,                                 // 반경을 알려 주는 큰 고리와 먼지 벽은 이 시간에 한 번만
    calm: .9,                                 // 건물이 무너지는 동안(초)은 모두 가벼운 폭발: 섬광이 무너지는 모습과 떨어지는 기체를 가리지 않게
    thinFrom: 4,                              // 이 발수가 넘으면 연기를 줄임
  };
  const rnd = (a, b) => a + Math.random() * (b - a), Q = () => (window.__b3 && window.__b3.Q) || '높음', on = () => !!(window.BOOM3 && BOOM3.on);
  const d = new T.Vector3(), s = new T.Vector3(), u = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  const last = {}; const ok = { t: -1, p: new T.Vector3() }; let recent = [], fly = 0, light = 0, full = 0;

  function launch(f) {
    if (!on()) return; const e = f.e, q = last[e.who], i = last[e.who] = q && f.t0 >= q.t && f.t0 - q.t < CFG.link ? { t: f.t0, n: q.n + 1, same: f.t0 - q.t < .02 ? q.same + 1 : 0 } : { t: f.t0, n: 0, same: 0 };
    const D = f.t1 - f.t0, w = Math.min(i.same * CFG.gap, D * CFG.late); f.t0 += w; f.t1 = Math.max(f.t1, Math.min(f.t0 + D * .85, Math.max(f.t1, e.arrive || 0)));
    d.copy(f.to).sub(f.from); const len = d.length(), k = Math.min(1, len / 14); d.divideScalar(len || 1); s.crossVectors(d, UP).normalize(); const side = (i.n % 2 ? 1 : -1) * rnd(.25, 1);
    f.ctrl = f.from.clone().lerp(f.to, rnd(.35, .62)).addScaledVector(s, side * CFG.fan * k); f.ctrl.y += rnd(...CFG.lift) * k;
    f.wv = { s: s.clone(), a: rnd(...CFG.wob) * k, w: rnd(...CFG.turns) * 6.283, p: rnd(0, 6.283) };
  }
  function weave(f, tt, out) { const w = f.wv; if (!w) return out; const a = w.a * Math.sin(Math.PI * Math.min(1, Math.max(0, tt))), h = w.w * tt + w.p; out.addScaledVector(w.s, a * Math.cos(h)); out.y += a * Math.sin(h) * .8; return out; }
  const thin = () => on() && fly > CFG.thinFrom ? Math.min(3, fly / CFG.thinFrom) : 1;
  function merge(p, r) {
    if (!on() || !window.__B3) return false; const t = window.__B3().t || 0; recent = recent.filter(o => t - o < CFG.win && t >= o); if (ok.t === t && ok.p.distanceToSquared(p) < .01) return false;   // 방금 허락한 바로 그 폭발
    if (recent.length < (CFG.big[Q()] || 2) && !(window.FALL3 && FALL3.falling(CFG.calm))) { recent.push(t); full++; ok.t = t; ok.p.copy(p); return false; }
    light++; const B = window.BLAST3, M = window.MOVE3, n = Q() === '낮음' ? 4 : 9; if (B) { B.glow(u.copy(p).clone(), [1.35, .6, .15], .9 * r + .3, 2 * r + .8, .22); }
    if (M && M.line) for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(3, 9); M.line(p.clone(), new T.Vector3(Math.cos(a) * v, rnd(1, 6), Math.sin(a) * v), { life: rnd(.25, .6), w: .07, len: .06, g: 12, col: i % 2 ? [1.35, .85, .3] : [1.35, .5, .1] }); }
    if (window.TANK3 && TANK3.CFG.on && window.FILM3 && FILM3.burst(p, Math.min(1.5, .35 + r * .45))) return true;   // 전차 피격 폭발이 켜져 있으면 커다란 살구색 덩이 대신 불덩이
    if (window.FEEL3 && FEEL3.puff) for (let i = 0; i < 2; i++) FEEL3.puff(p.clone(), new T.Vector3(rnd(-1, 1), rnd(.4, 1.4), rnd(-1, 1)), rnd(.25, .4) * r + .1, rnd(.7, 1.2), { pal: 2, grow: 2.4, drag: 2, er0: .2, er1: .5, op: .5 });
    return true;
  }
  /* 피탄·건물·지원 사격 등 어디서 부른 큰 폭발이든 한 곳에서 세어 묶음(강철 폭우와 화학탄, 요격은 그대로) */
  let hooked = null, ring = null; function hook() { const B = window.BLAST3; if (!B || hooked === B) return; hooked = B; const boom = B.boom; B.boom = (p, r, o) => r >= .5 && !(o && (o.chem || o.solo)) && merge(p, r) ? undefined : boom.call(B, p, r, o);
    const blast = B.blast; B.blast = (p, RR, o = {}) => { const t = window.__B3 ? window.__B3().t || 0 : 0; if (!on() || RR <= 0) return blast.call(B, p, RR, o); if ((ring != null && t >= ring && t - ring < CFG.ring) || window.FALL3 && FALL3.falling(CFG.calm)) { merge(p, 1.1); B.smash(p, .55, .35); for (const q of (o.at || []).slice(0, 2)) B.smash(q, .7, .4); return; } ring = t; blast.call(B, p, RR, o); }; }
  window.VOLLEY3 = { CFG, launch, weave, thin, merge, count(n) { fly = n; hook(); }, stats: () => ({ fly, full, light }) };
})();
