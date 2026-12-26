/* 로봇의 상식적인 움직임 (2026-12-25 윤호 "전략전술을 상식적으로 행동하게, 스텔스가 대놓고 개활지로 오거나, 포착당하면 다른 경로를 찾는다거나")
   battle-sim.js 다음에 읽힘. 어디로 갈지만 정하고 피해·명중·내구·센서 숫자는 건드리지 않음. 켜고 끄기 = SIM.C.tactic.on, 설명 docs/TACTICS.md
   반칙 없음: 상대 자리는 내 센서가 잡고 있을 때(a.spot !== false)만 읽고, 놓치면 마지막 본 자리(a.last)와 내가 둘러본 기록만 씀.
   "들켰다"는 것도 내가 알 수 있는 것(맞음, 상대가 나를 보고 겨누는 것이 보임)으로만 판단.
   계산량: 길 찾기는 기체마다 K.gap초에 한 번, 한 걸음에 전체 한 번만. */
(function (root) {
  const SIM = typeof module !== 'undefined' && module.exports ? require('./battle-sim.js') : root.BattleSim;
  if (!SIM || !SIM.setTactics) return;
  const C = SIM.C, K = C.tactic, U = SIM.tacticKit, { coverBetween, dist, wrap, angTo, prefOf, chaseW, ramOnly } = U;
  const cl = (v, l, h) => Math.max(l, Math.min(h, v)), P1 = { x: 0, y: 0 }, P2 = { x: 0, y: 0 };
  const alive = a => a.guns.filter(g => a.hp[g.part] > 0);

  /* ── 지도 칸: 막힌 칸, 상대에게 보이는 칸 ── */
  function grid(S) {
    let n = 0; for (const c of S.covers) if (c.hp > 0) n++;
    let G = S.tacG; if (G && G.n === n) return G;
    const s = K.cell, w = Math.ceil(C.arena / s), h = Math.ceil(C.depth / s), bad = new Uint8Array(w * h), slow = new Float32Array(w * h).fill(0);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (i + .5) * s, y = (j + .5) * s, k = j * w + i;
      if (x < 2 || y < 2 || x > C.arena - 2 || y > C.depth - 2) bad[k] = 1;
      for (const c of S.covers) if (c.hp > 0 && (c.w ? Math.abs(x - c.x) < c.w / 2 + K.body && Math.abs(y - c.y) < c.d / 2 + K.body : Math.hypot(x - c.x, y - c.y) < c.r + K.body)) { bad[k] = 1; break; }
      if (S.rubble) for (const c of S.rubble) if (Math.abs(x - c.x) < c.rubble.w / 2 && Math.abs(y - c.y) < c.rubble.d / 2) { slow[k] = 1; break; } }
    return S.tacG = { n, s, w, h, bad, slow, ver: (G ? G.ver : 0) + 1 };
  }
  const at = (G, x, y) => cl(Math.floor(y / G.s), 0, G.h - 1) * G.w + cl(Math.floor(x / G.s), 0, G.w - 1);
  const cx = (G, k) => (k % G.w + .5) * G.s, cy = (G, k) => (Math.floor(k / G.w) + .5) * G.s;
  function free(G, k) {   // 막힌 칸이면 가장 가까운 빈 칸
    if (!G.bad[k]) return k; const x = k % G.w, y = Math.floor(k / G.w); let b = -1, bs = 1e9;
    for (let j = Math.max(0, y - 5); j <= Math.min(G.h - 1, y + 5); j++) for (let i = Math.max(0, x - 5); i <= Math.min(G.w - 1, x + 5); i++) { const q = j * G.w + i, d = (i - x) ** 2 + (j - y) ** 2; if (!G.bad[q] && d < bs) { bs = d; b = q; } }
    return b; }
  function clear(S, x0, y0, x1, y1, e0) { P1.x = x0; P1.y = y0; P1.elev = e0 || 0; P2.x = x1; P2.y = y1; return !coverBetween(S, P1, P2); }
  function seen(S, a, E, G) {   // 상대 자리 E에서 보이는 칸. 상대가 6m 넘게 옮겼거나 건물이 무너졌을 때만 다시 셈
    const T = a.tac, V = T.vis; if (V && V.ver === G.ver && Math.hypot(V.x - E.x, V.y - E.y) < 6) return V.m;
    const m = V && V.m.length === G.bad.length ? V.m : new Uint8Array(G.bad.length);
    for (let k = 0; k < m.length; k++) m[k] = !G.bad[k] && clear(S, E.x, E.y, cx(G, k), cy(G, k), E.elev) ? 1 : 0;
    T.vis = { m, x: E.x, y: E.y, ver: G.ver }; return m; }

  /* ── 길 찾기(A*): 상대에게 보이는 칸은 expo배 멀게, 들켰던 길은 더 멀게, 판마다 조금씩 다른 길 ── */
  const HEAP = [];
  function push(f, k) { let i = HEAP.length; HEAP.push([f, k]); while (i) { const p = (i - 1) >> 1; if (HEAP[p][0] <= HEAP[i][0]) break; const t = HEAP[p]; HEAP[p] = HEAP[i]; HEAP[i] = t; i = p; } }
  function pop() { const r = HEAP[0], l = HEAP.pop(); if (HEAP.length) { HEAP[0] = l; let i = 0; for (;;) { let m = i, c = 2 * i + 1; if (c < HEAP.length && HEAP[c][0] < HEAP[m][0]) m = c; c++; if (c < HEAP.length && HEAP[c][0] < HEAP[m][0]) m = c; if (m === i) break; const t = HEAP[m]; HEAP[m] = HEAP[i]; HEAP[i] = t; i = m; } } return r; }
  function route(S, a, tx, ty, expo, vis) {
    const G = grid(S), T = a.tac, s0 = free(G, at(G, a.x, a.y)), g0 = free(G, at(G, tx, ty)); if (s0 < 0 || g0 < 0) return null;
    const N = G.bad.length, cost = new Float64Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), rub = 1 / (C.rubble.move[a.b.legs] || 1) - 1, W = G.w, gx = cx(G, g0), gy = cy(G, g0), sea = S.sea && S.sea.tide && SIM.sea ? SIM.sea() : null;
    HEAP.length = 0; cost[s0] = 0; push(0, s0); T.plans = (T.plans || 0) + 1;
    while (HEAP.length) { const [, k] = pop(); if (k === g0) break; if (done[k]) continue; done[k] = 1; const x = k % W, y = (k - x) / W, c0 = cost[k];
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i = x + di, j = y + dj; if (i < 0 || j < 0 || i >= W || j >= G.h) continue; const q = j * W + i;
        if (G.bad[q] || done[q] || (di && dj && (G.bad[y * W + i] || G.bad[j * W + x]))) continue;
        let m = 1 + (vis && vis[q] ? expo : 0) + G.slow[q] * rub + (sea ? sea.cost(S, a.b.legs, cx(G, q), cy(G, q)) : 0) + K.vary * ((Math.imul((j / 5 | 0) * 997 + (i / 5 | 0) + 1, T.salt) >>> 16) & 255) / 255;   // 판마다 다른 길은 15m 덩어리로(칸마다 다르면 갈지자로 걸음)
        for (const u of T.burn) if ((cx(G, q) - u.x) ** 2 + (cy(G, q) - u.y) ** 2 < K.burnR * K.burnR) m += K.burn;
        const c = c0 + (di && dj ? 1.414 : 1) * m; if (c < cost[q]) { cost[q] = c; from[q] = k; push(c + Math.hypot(cx(G, q) - gx, cy(G, q) - gy) / G.s, q); } } }
    if (cost[g0] > 1e8) return null; const L = []; for (let k = g0; k !== s0 && k >= 0; k = from[k]) L.push([cx(G, k), cy(G, k)]); return L.reverse(); }
  /** 길을 따라갈 다음 자리. 목적지가 바뀌었거나 시간이 지났을 때만 다시 찾음 */
  function follow(S, a, tx, ty, expo, E) {
    const T = a.tac, G = grid(S); let R = T.path;
    const stale = !R || Math.hypot(R.tx - tx, R.ty - ty) > 7 || R.ver !== G.ver || S.time > R.until;
    if (stale && S.time >= (T.planAt || 0) && S.tacStep !== S.time) { S.tacStep = S.time; T.planAt = S.time + K.gap;
      const L = route(S, a, tx, ty, expo, E ? seen(S, a, E, G) : null); R = T.path = L && { L, i: 0, tx, ty, ver: G.ver, until: S.time + K.keep * (.8 + S.R() * .4) }; }
    if (!R || !R.L.length) return [tx, ty];
    while (R.i < R.L.length - 1 && Math.hypot(R.L[R.i][0] - a.x, R.L[R.i][1] - a.y) < K.cell * 1.1) R.i++;
    { let bj = R.i, bd = Math.hypot(R.L[R.i][0] - a.x, R.L[R.i][1] - a.y); for (let j = R.i + 1; j < Math.min(R.L.length, R.i + 7); j++) { const d = Math.hypot(R.L[j][0] - a.x, R.L[j][1] - a.y); if (d <= bd) { bd = d; bj = j; } } if (bj > R.i) R.i = Math.min(R.L.length - 1, bj + 1); }   // 대시로 지나친 칸은 버림(되돌아가지 않게)
    if (!(S.time < R.lookT)) { R.lookT = S.time + .3; const V = T.vis && T.vis.ver === G.ver ? T.vis.m : null; let seenN = 0, to = R.i;   // 곧게 질러갈 수 있는 가장 먼 칸으로: 막히지 않고, 길보다 더 보이지 않을 때만
      for (let j = R.i; j < Math.min(R.L.length, R.i + 9); j++) { const [x, y] = R.L[j]; if (V && V[at(G, x, y)]) seenN++; const n = Math.ceil(Math.hypot(x - a.x, y - a.y) / (G.s * .5)); let ok = 1, e = 0; for (let k = 1; k <= n && ok; k++) { const q = at(G, a.x + (x - a.x) * k / n, a.y + (y - a.y) * k / n); if (G.bad[q]) ok = 0; else if (V && V[q]) e++; } if (ok && e / 2 <= seenN + (T.role === 'ghost' ? 0 : .5)) to = j; }
      R.i = to; }
    return R.i >= R.L.length - 1 && Math.hypot(R.L[R.i][0] - a.x, R.L[R.i][1] - a.y) < K.cell ? [tx, ty] : R.L[R.i]; }

  /* ── 기체의 역할: 조립에서 저절로 나옴 ── */
  function roleOf(a) {
    const g = alive(a); if (!g.length) return 'melee'; if (g.some(x => chaseW(x.w)) || g.every(x => ramOnly(x.w))) return 'melee';
    const TB = C.bodyType[a.b.bodyType]; if (a.b.legs === '캐터필러') return 'track';
    if (TB && (TB.stealth || a.b.bodyType === 'core')) return 'ghost';
    if (U.shAlive(a) > 0) return 'shield';
    if (g.some(x => x.w.kind === '대구경' || x.w.kind === '미사일') && (a.b.rangeMul > 1 || a.b.legs === '4족')) return 'sniper';
    return 'line'; }

  function peeks(a) { return alive(a).some(g => g.w.kind !== '소구경'); }   // 한 발 쏘고 숨을 수 있는 무기인가. 기관포만 들면 계속 겨눠야 해서 숨어 쏘기가 손해

  function init(S, a) { return a.tac = { salt: Math.floor(S.R() * 65535) * 2 + 40503, side: S.R() < .5 ? 1 : -1, burn: [], seenAt: {}, patience: .8 + S.R() * .5 }; }

  /* ── 상대를 못 찾았을 때 어디를 볼지: 마지막 본 자리 둘레 → 아직 안 둘러본 구역. 둘러본 구역은 기억함 ── */
  function ghost(S, a, b) {
    const T = a.tac || init(S, a), q = K.sector, nx = Math.ceil(C.arena / q), ny = Math.ceil(C.depth / q);
    if (!(S.time < T.lookAt)) { T.lookAt = S.time + .5; const r = U.senseOf(a).det * .8;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i + .5) * q, y = (j + .5) * q, d = Math.hypot(x - a.x, y - a.y); if (d < q * .6 || d < r && clear(S, a.x, a.y, x, y, a.elev)) T.seenAt[j * nx + i] = S.time; }
      if (a.last) { T.hint = { x: a.last.x, y: a.last.y, t: S.time }; const d = Math.hypot(a.last.x - a.x, a.last.y - a.y); if (d < 6 || d < r && clear(S, a.x, a.y, a.last.x, a.last.y, a.elev)) { T.empty = (T.empty || 0) + 1; if (T.empty >= 3) { a.last = null; T.empty = 0; } } else T.empty = 0; }   // 마지막 본 자리가 훤히 보이는데 없으면 거기는 그만 봄
      const k = T.look && T.look.k; if (!a.last && (!T.look || T.seenAt[k] === S.time || S.time > T.look.until)) { let bs = -1e9, best = 0;
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i + .5) * q, y = (j + .5) * q, u = j * nx + i, h = T.hint;
          const sc = Math.min(45, S.time - (T.seenAt[u] ?? -45)) - Math.hypot(x - a.x, y - a.y) * .25 + (h ? 30 * Math.exp(-Math.hypot(x - h.x, y - h.y) / (18 + (S.time - h.t) * 2)) : 0) + S.R() * 14 - Math.hypot(x - C.arena / 2, y - C.depth / 2) * .1; if (sc > bs) { bs = sc; best = u; } }
        T.look = { k: best, x: (best % nx + .5) * q, y: (Math.floor(best / nx) + .5) * q, until: S.time + 14 }; } }
    const p = a.last || T.look || { x: C.arena / 2, y: C.depth / 2 }, g = Object.create(b); g.x = p.x; g.y = p.y; g.vx = g.vy = 0; g.elev = 0; g.roof = null; return g; }

  /* ── 자리 고르기 ── */
  function ray(S, x, y, th, max) {   // 그 방향으로 큰 건물에 막히기까지의 거리
    const dx = Math.cos(th), dy = Math.sin(th); let m = max;
    for (const c of S.covers) { if (c.hp <= 0 || !c.w || (c.block != null && c.block < 1)) continue; let t0 = 0, t1 = m;
      for (const [o, d, lo, hi] of [[x, dx, c.x - c.w / 2, c.x + c.w / 2], [y, dy, c.y - c.d / 2, c.y + c.d / 2]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) t1 = -1; } else { const u = (lo - o) / d, v = (hi - o) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } }
      if (t0 < t1) m = t0; }
    if (dx) m = Math.min(m, dx > 0 ? (C.arena - x) / dx : -x / dx); if (dy) m = Math.min(m, dy > 0 ? (C.depth - y) / dy : -y / dy); return Math.max(0, m); }
  /** 앵커 록 자리: 앞(상대 쪽 부채꼴)은 넓게 트이고 옆·뒤는 막힌 곳(윤호 12-25 "최대한 개활지로 가서", 옆·뒤 가림은 총괄 안). 큰 포는 뒤로 후폭풍이 나가므로 바로 뒤가 막힌 곳은 피함 */
  function siteScore(S, x, y, E) { const th = Math.atan2(E.y - y, E.x - x), A = K.site; let open = 0, back = 0;
    for (const u of [-35, -17, 0, 17, 35]) open += Math.min(A.far, ray(S, x, y, th + u * Math.PI / 180, A.far)) / A.far / 5;
    for (const u of [100, 140, 180, 220, 260]) { const r = ray(S, x, y, th + u * Math.PI / 180, 30); if (r < 14) back += .2; if (u === 180 && r < C.mount.backRange + 1.5) back -= .6; }
    return { open, back, sc: open * A.open + back * A.back }; }
  function pickSite(S, a, E, near, far) { const G = grid(S), r = K.site.reach; let best = null, bs = -1e9;
    for (let y = a.y - r; y <= a.y + r; y += G.s * 1.5) for (let x = a.x - r; x <= a.x + r; x += G.s * 1.5) { const go = Math.hypot(x - a.x, y - a.y); if (go > r || x < 3 || y < 3 || x > C.arena - 3 || y > C.depth - 3 || G.bad[at(G, x, y)]) continue;
      const d = Math.hypot(E.x - x, E.y - y); if (d < near || d > far || !clear(S, x, y, E.x, E.y)) continue; const q = siteScore(S, x, y, E), sc = q.sc - go * K.site.walk; if (sc > bs) { bs = sc; best = { x, y, open: q.open, back: q.back }; } }
    return best; }
  /** 상대를 칠 자리: 상대에게서 r쯤 떨어지고 사선이 트인 곳. want 'back' = 상대 몸통이 안 보는 쪽 먼저 */
  function pickSpot(S, a, E, r, want) { const G = grid(S), T = a.tac, me = angTo(E, a); let best = null, bs = 1e9;
    for (let i = 0; i < 20; i++) for (const m of [.75, 1]) { const th = i / 20 * Math.PI * 2, x = E.x + Math.cos(th) * r * m, y = E.y + Math.sin(th) * r * m; if (x < 3 || y < 3 || x > C.arena - 3 || y > C.depth - 3 || G.bad[at(G, x, y)] || !clear(S, x, y, E.x, E.y)) continue;
      const turn = wrap(th - me); let sc = Math.hypot(x - a.x, y - a.y) + S.R() * 8 - (T.act && T.act.x != null && Math.hypot(x - T.act.x, y - T.act.y) < 6 ? 10 : 0);   // 가던 자리를 먼저(생각할 때마다 목적지가 흔들리지 않게)
      if (S.tod && C.tod.on && S.tod.sun && (C.tod[S.tod.k] || {}).glare) sc -= C.tod[S.tod.k].back * (Math.cos(th) * S.tod.sun[0] + Math.sin(th) * S.tod.sun[1]);   // 노을: 해를 등진 자리(상대가 역광으로 보게)
      if (want === 'back') { sc = sc * .5 + (E.hT != null ? (Math.cos(wrap(th - E.hT)) + 1) * 22 : 0) + (turn * T.side < 0 ? 10 : 0); for (const u of T.burn) if (Math.hypot(x - u.x, y - u.y) < K.burnR * 1.5) sc += 25; }
      if (T.role === 'ghost' && K.nook && peeks(a)) { const V = seen(S, a, E, G), k = at(G, x, y); let nk = 0; for (const u of [-1, 1, -G.w, G.w, -2, 2, -2 * G.w, 2 * G.w]) if (V[k + u] === 0 && !G.bad[k + u]) nk = 1; if (!nk) sc += K.nook; }   // 숨는 몸은 한두 걸음 옆이 가려진 자리에서 쏨
      if (sc < bs) { bs = sc; best = { x, y }; } }
    return best; }
  /** 상대 눈에서 벗어날 자리: 가까우면서 상대 쪽으로 가지 않고, 들킨 길과 다른 쪽 */
  function pickHide(S, a, E, minD) { const G = grid(S), V = seen(S, a, E, G), T = a.tac, me = angTo(E, a); let best = null, bs = 1e9;
    for (let k = 0; k < V.length; k++) { if (V[k] || G.bad[k]) continue; const x = cx(G, k), y = cy(G, k), go = Math.hypot(x - a.x, y - a.y); if (go > K.hideR) continue; const d = Math.hypot(x - E.x, y - E.y);
      const sc = go + Math.max(0, minD - d) * 1.2 + (wrap(Math.atan2(y - E.y, x - E.x) - me) * T.side < 0 ? 5 : 0); if (sc < bs) { bs = sc; best = { x, y }; } }
    return best; }

  /* ── 까닭과 위험 (2026-12-25 윤호 "어떤 행동을 하기전에 해야하는 이유와 했을때 리스크를 계산해서 반영해") ──
     모든 행동 후보를 같은 자로 잼: 얻는 것 = 앞으로 H초 동안 상대 바디를 깎을 몫, 위험 = 그동안 내 바디가 깎일 몫. 어림이고 실제 피해 계산은 그대로.
     하던 행동을 바꾸려면 점수가 K.margin 넘게 나아야 함 */
  function dps(S, x, y, d, o) {   // x가 거리 d에서 y를 쏠 때 초당 피해 어림. o.anc = 앵커 록 중, o.side = 맞는 쪽 장갑 비율, o.wait = 장전 남은 시간을 셈(내 것만 앎)
    const g = alive(x), n = x.guns.length; let D = 0; const A = o.anc, slots = A ? 99 : (C.headGrade[x.b.headGrade || 3] || { guns: 2 }).guns, L = [];
    for (const q of g) { const w = q.w, m = w.kind === '근접'; if (m ? d > w.range + 5 : d > w.range * 2.2 * (A ? C.anchor.range : 1)) continue;
      const cyc = w.mag ? w.mag / (w.mag / w.rof + w.reload) : w.rof, arm = (y.armor.body || 1) * (o.side || 1), p = w.pen ? Math.min(1, Math.pow((d < w.range * .5 ? w.pen[0] : w.pen[1]) / arm, 3)) : .8;
      const left = o.wait ? Math.max(0, 1 - Math.max(0, q.reloadT || 0) / K.H) : 1; L.push(w.dmg * cyc * w.acc * (m ? 1 : Math.max(.2, 1 - d / C.accFall)) * Math.max(.12, p) * left * (A ? C.anchor.acc : 1)); }
    L.sort((p, q) => q - p); for (let i = 0; i < L.length && i < slots; i++) D += L[i]; return D / (1 + C.multiFire * (A ? C.anchor.multi : 1) * (n - 1)); }
  /** 후보 하나의 얻는 것·위험. q: {x, y, t 가는 초, los 닿은 자리의 사선 몫(내가 쏘는 몫), exp 닿은 자리에서 맞는 몫, way 가는 길에 보이는 몫, anc, back 등을 보이고 감} */
  function weigh(S, a, b, E, q) {
    const T = a.tac, H = K.H, t = Math.min(H, q.t || 0), d0 = Math.hypot(E.x - a.x, E.y - a.y), d1 = q.d ?? Math.hypot(E.x - q.x, E.y - q.y), rest = H - t;
    const off = E.hT == null ? 0 : Math.abs(wrap(Math.atan2(q.y - E.y, q.x - E.x) - E.hT)), side = off > 2.36 ? C.side.후면.armor : off > .79 ? C.side.측면.armor : 1, turn = off > 1 ? (off - 1) / 1.3 : 0;   // 상대가 몸을 돌리는 데 걸리는 초
    const quiet = 1 + Math.max(0, S.time - (S.lastHurt ?? 0) - 4) / 8;   // 오래 조용하면 싸우는 쪽으로
    let gain = (dps(S, a, b, d0, { wait: 1 }) * (q.way || 0) * t * .7 + dps(S, a, b, d1, { wait: 1, anc: q.anc, side }) * q.los * rest) / Math.max(20, b.hp.body) * quiet;
    const aware = S.time - (T.caughtAt ?? -99) < 5 ? 1 : .45, foe = T.met ? 1 : .7;   // 들키지 않았으면 덜 맞음
    let risk = (dps(S, b, a, d0, {}) * (q.way || 0) * t * (q.back ? 1.35 : 1) + dps(S, b, a, d1, {}) * q.exp * Math.max(0, rest - turn)) * aware * foe / Math.max(20, a.hp.body);
    if (q.anc) risk += (1 - (q.cover || 0)) * .06;   // 박은 동안은 돌아 들어오는 상대를 못 피함
    if (T.role === 'ghost' && peeks(a)) { const rdy = alive(a).some(g => !(g.reloadT > 0)), hid = S.time - (T.caughtAt ?? -99) > 5; risk += K.open * ((q.way || 0) * t + q.exp * rest * (rdy ? .4 : 1)) / H * (hid ? 1 : .5); }   // 숨는 몸은 훤히 드러나는 것 자체가 위험. 쏠 수 있을 때는 덜
    gain = Math.min(1, gain); risk = Math.min(1.2, risk); return { gain, risk, sc: gain - risk + (q.plus || 0) }; }
  function speedOf(a) { const L = a.L, dash = (C.legsMove[a.b.legs] || {}).dash && a.hp.legs > 0 ? 2 : 0; return Math.max(.3, L.spd * ((a.T && a.T.move) || C.bodyMove[a.b.body] || 1) * (1 - a.ld.spdCut) * (a.hp.legs > 0 ? 1 : .35) + dash); }
  function way(S, a, E, x, y, G) { const V = seen(S, a, E, G); let n = 0; for (let i = 1; i <= 5; i++) n += V[at(G, a.x + (x - a.x) * i / 6, a.y + (y - a.y) * i / 6)]; return n / 5; }

  /** 들켰는가: 최근에 맞았거나, 상대가 나를 똑바로 겨누고 있는 것이 보임 */
  function caught(S, a, b, see) { const T = a.tac; let c = S.time - (a.hitAt ?? -9) < 1; if (!see) T.gaze = 0; else { T.gaze = Math.abs(wrap(angTo(b, a) - b.hT)) < .25 ? (T.gaze || 0) + C.dt : 0; if (T.gaze > .8) c = true; }
    if (c) { if (S.time - (T.caughtAt ?? -99) > 5) { T.burn.push({ x: a.x, y: a.y, t: S.time }); if (T.burn.length > 4) T.burn.shift(); T.side = -T.side; T.fresh = 1; } T.caughtAt = S.time; } }   // 새로 들킴: 그 자리를 기억하고 다음엔 반대쪽으로

  /** 후보를 모두 재서 고름. 돌려줌 = 고른 후보 */
  function decide(S, a, b, E, X, see) {
    const T = a.tac, G = grid(S), v = speedOf(a), pref = X.pref, d = dist(a, b), L = [], melee = T.role === 'melee', legs = a.hp.legs > 0;
    const add = (k, x, y, q) => { const go = Math.hypot(x - a.x, y - a.y); L.push(Object.assign({ k, x, y, t: go * 1.2 / v, way: way(S, a, E, x, y, G) }, q)); };
    if (see || melee) L.push({ k: '교전', x: a.x, y: a.y, t: melee ? Math.max(0, d - 6) / 8 : 0, way: see ? 1 : .3, d: melee ? 5 : d > pref ? (d + pref) / 2 : d, los: 1, exp: 1, why: melee ? '붙어야 때릴 수 있음' : '지금 쏘는 것이 이득' });
    const far = melee ? 0 : pref;
    if (melee) { if (d > 14) { const u = Math.max(0, d - 6); L.push({ k: '접근', x: b.x, y: b.y, t: u * 1.35 / 7, way: way(S, a, E, b.x, b.y, G) * .75, d: 5, los: 1, exp: 1, why: '가려진 길로 붙음' }); } }
    else { if (!see || d > pref * 1.15) { const s = pickSpot(S, a, E, far); if (s) add('접근', s.x, s.y, { los: 1, exp: 1, why: see ? '쏘기 좋은 거리로' : '쏠 수 있는 자리로' }); }
      if (legs && a.b.legs !== '캐터필러') { const s = pickSpot(S, a, E, Math.min(pref, K.ghostR), 'back'); if (s) add('우회', s.x, s.y, { los: 1, exp: 1, way: way(S, a, E, s.x, s.y, G) * .5, t: Math.hypot(s.x - a.x, s.y - a.y) * 1.5 / v, plus: T.role === 'ghost' ? K.ghostPlus : 0, why: '옆과 뒤는 장갑이 얇고 늦게 돌아봄' }); }
      if (legs && d < pref * .65) { const s = pickBack(S, a, E, pref); if (s) add('후퇴', s.x, s.y, { los: 1, exp: 1, back: 1, why: '내 무기는 멀수록 유리' }); } }
    const best = () => Math.max(0, ...L.map(q => q.sc ?? (Object.assign(q, weigh(S, a, b, E, q)), q.sc)));
    { const h = U.hideSpot(S, a, b); if (h && !melee && Math.hypot(h[0] - a.x, h[1] - a.y) < 18) add('엄폐', h[0], h[1], { los: .5, exp: .32, corner: h[2] || 0, why: legs ? '가리고 나와 쏘기' : '다리가 부서져 엄폐에서 버팀' }); }
    if (T.role === 'track' && legs && X.maxR && !X.noAnchor) { const near = C.anchor.near;
      if (see && d >= near && d <= X.maxR && !(a.anchorCD > 0)) { const s = siteScore(S, a.x, a.y, E); L.push({ k: '앵커 록', x: a.x, y: a.y, t: 1, way: 0, los: .45 + .55 * s.open, exp: 1, anc: 1, cover: s.back, why: `앞이 ${Math.round(s.open * 100)}% 트임` }); }
      if (!(S.time < T.ancAt)) { T.ancAt = S.time + 2.5; T.site = pickSite(S, a, E, near + 8, X.maxR * .9); T.siteE = { x: E.x, y: E.y }; }
      const s = T.site; if (s && Math.hypot(T.siteE.x - E.x, T.siteE.y - E.y) < 16 && Math.hypot(s.x - a.x, s.y - a.y) > 4) add('자리 찾기', s.x, s.y, { t: Math.hypot(s.x - a.x, s.y - a.y) * 1.2 / v + 1, los: .45 + .55 * s.open, exp: 1, anc: 1, cover: s.back, why: `앞이 ${Math.round(s.open * 100)}% 트인 자리` }); }
    // 몰아치기(C.rush): 근접은 다칠 대로 다치기 전엔 숨지 않고 붙으러 감
    const B0 = best(); { const h = melee && C.rush.on && a.hp.body > a.max.body * C.rush.low ? null : pickHide(S, a, E, pref * .5); if (h) { const ld = alive(a).filter(g => g.w.mag), rl = ld.length > 0 && ld.every(g => g.reloadT > 0); add('은신', h.x, h.y, { los: 0, exp: 0, back: 1, plus: B0 * K.later + (T.role === 'ghost' && S.time - (T.caughtAt ?? -99) < 3 && !(T.debt > 2) ? K.ghostPlus : 0) - Math.max(0, S.time - (S.lastHurt ?? 0) - 5) * .05 - (T.debt || 0) * K.debt, why: rl ? '재장전하는 동안 가림' : T.fresh ? '들켜서 시야를 끊음' : '지금은 맞는 것이 더 큼' }); } }
    best(); let top = L[0], cur = null; for (const q of L) { if (!top || q.sc > top.sc) top = q; if (T.act && q.k === T.act.k) cur = q; }
    const hold = S.time - (T.actAt || 0) < K.commit && !T.fresh;   // 방금 고른 행동은 잠깐 밀고 나감
    T.fresh = 0; if (cur && top !== cur && (hold || top.sc < cur.sc + K.margin)) { if (Math.hypot((T.act.x ?? cur.x) - cur.x, (T.act.y ?? cur.y) - cur.y) < 9 || cur.k !== '우회' && cur.k !== '접근') Object.assign(T.act, cur); else Object.assign(T.act, { gain: cur.gain, risk: cur.risk, sc: cur.sc }); return T.act; }
    if (top && (!T.act || top.k !== T.act.k)) { T.actAt = S.time; T.path = null; T.swaps = (T.swaps || 0) + 1; say(S, a, X.aw, top, cur || T.act); } return T.act = top || null; }
  function pickBack(S, a, E, pref) { const G = grid(S), me = angTo(E, a); let best = null, bs = 1e9;   // 물러날 자리: 상대 반대쪽 부채꼴에서 사선이 트인 곳
    for (let i = -4; i <= 4; i++) for (const m of [.75, 1]) { const th = me + i * .28, x = E.x + Math.cos(th) * pref * m, y = E.y + Math.sin(th) * pref * m; if (x < 3 || y < 3 || x > C.arena - 3 || y > C.depth - 3 || G.bad[at(G, x, y)] || !clear(S, x, y, E.x, E.y)) continue; const sc = Math.hypot(x - a.x, y - a.y); if (sc < bs) { bs = sc; best = { x, y }; } } return best; }
  /** 왜 그렇게 움직였는지: 이벤트 think {who, act, why, gain, risk, from}. 시험장이 읽어 보여 줌 */
  function pct(v) { return v == null ? null : Math.round(v * 100); }   // null = 점수를 매기지 않고 규칙으로 고른 행동(찾기). 지어낸 숫자를 보여 주지 않음
  function say(S, a, who, q, was) { const T = a.tac; T.why = { act: q.k, why: q.why, gain: pct(q.gain), risk: pct(q.risk), t: S.time }; if (was && was.sc != null) T.why.was = was.k; S.events.push({ t: S.time, type: 'think', who, act: q.k, why: q.why, gain: T.why.gain, risk: T.why.risk, was: T.why.was }); }

  /* ── 이번 걸음의 목적지. null이면 원래 규칙(거리 두고 돌기, 근접 대시 등)대로 ──
     돌려줌 {x, y, mode, dash, face, stop}: dash = 이족 대시를 그쪽으로, face = 정면을 상대에게 둔 채 걸음 */
  function goal(S, a, b, X) {
    const T = a.tac || init(S, a), dt = C.dt, known = a.spot !== false, d = dist(a, b), legs = a.hp.legs > 0;
    T.role = roleOf(a); if (T.burn.length && S.time - T.burn[0].t > K.burnT) T.burn.shift();
    const see = known && !coverBetween(S, a, b); if (known) { T.hT = b.hT; T.met = 1; } caught(S, a, b, see);
    const E = { x: b.x, y: b.y, elev: b.elev || 0, hT: known ? b.hT : T.hT }, to = (x, y, expo, mode, o) => { const p = follow(S, a, x, y, expo, E); if (T.role === 'ghost' && mode !== '은신' && crossWait(S, a, E, p)) return { x: a.x, y: a.y, mode: '틈 보기', stop: 1 }; return { x: p[0], y: p[1], mode, ...o }; }, shield = U.shAlive(a) > 0;
    T.debt = T.act && T.act.k === '은신' || T.find === '은신' ? (T.debt || 0) + dt : Math.max(0, (T.debt || 0) - dt * .3);   // 숨어 있던 시간: 숨기만 해서는 못 이기므로 쌓일수록 숨는 이득이 줄어듦
    if (!known) return search(S, a, b, E, d, X, to, legs);
    T.watch = null; T.find = null; T.seek = null;
    if (!(S.time < T.thinkAt) || T.fresh || !T.act) { T.thinkAt = S.time + K.think * (.85 + S.R() * .3); decide(S, a, b, E, X, see); }
    const q = T.act; if (!q) return null; if (T.why && T.why.act === q.k) { T.why.why = q.why; T.why.gain = pct(q.gain); T.why.risk = pct(q.risk); } const go = q.x != null ? Math.hypot(q.x - a.x, q.y - a.y) : 0, ex = K.expo[T.role];
    switch (q.k) {
      case '교전': case '앵커 록': return { std: 1 };
      case '엄폐': return { x: q.x, y: q.y, mode: '엄폐', corner: q.corner };
      case '접근': return T.role === 'melee' ? (d > 14 ? to(b.x, b.y, ex, '접근', { dash: 1 }) : { std: 1 }) : go < 4 ? { std: 1 } : to(q.x, q.y, ex, '접근', { face: shield && see ? 1 : 0 });
      case '우회': return go < 4 ? { std: 1 } : to(q.x, q.y, K.expo.ghost, '우회');
      case '후퇴': return go < 4 ? { std: 1 } : to(q.x, q.y, 1, '후퇴', { dash: 1, face: shield ? 1 : 0 });
      case '은신': return to(q.x, q.y, K.expo.ghost, '은신', { dash: go > 5 ? 1 : 0 });
      case '자리 찾기': return to(q.x, q.y, ex, '자리 찾기'); }
    return null; }

  /** 숨는 몸: 가려진 곳에서 훤한 곳으로 나서기 직전, 상대가 이쪽을 보고 있으면 고개를 돌릴 때까지 K.cross초까지 기다림 */
  function crossWait(S, a, E, p) { const T = a.tac, G = grid(S), V = T.vis && T.vis.ver === G.ver ? T.vis.m : null; if (!V || !K.cross || E.hT == null) return false;
    const n = Math.hypot(p[0] - a.x, p[1] - a.y) || 1, k = at(G, a.x + (p[0] - a.x) / n * 4, a.y + (p[1] - a.y) / n * 4), out = !V[at(G, a.x, a.y)] && V[k];
    if (!out || Math.abs(wrap(angTo(E, a) - E.hT)) > .9) { T.crossT = Math.max(0, (T.crossT || 0) - C.dt * .3); return false; }
    return (T.crossT = (T.crossT || 0) + C.dt) < K.cross; }

  /** 상대를 모를 때: 하체에 맞는 찾기(4족은 roofStep이 옥상으로 올림). 캐터필러는 "기다리면 올 것 같은 몫"이 "가서 찾는 몫"보다 클 때만 길목을 지킴 */
  function search(S, a, b, E, d, X, to, legs) {
    const T = a.tac, tell = (k, why) => { if (T.find !== k) { T.find = k; say(S, a, X.aw, { k, why }, null); } }; T.act = null;
    if (a.last && T.met && S.time - (T.caughtAt ?? -99) < 4 && T.role === 'ghost' && !(T.debt > 5)) { const h = pickHideQ(S, a, E); if (h) { tell('은신', '들켜서 다른 길을 찾음'); return to(h.x, h.y, K.expo.ghost, '은신', { dash: 1 }); } } else T.hq = null;
    if (T.role === 'track' && (!T.watch || Math.hypot(T.watch.ex - E.x, T.watch.ey - E.y) > 12)) { const s = S.time >= (T.ancAt || 0) ? (T.ancAt = S.time + 2, pickSite(S, a, E, 14, 80)) : null; T.watch = { ...(s || E), ok: !!s, ex: E.x, ey: E.y, t: 0 }; }
    const w = T.role === 'track' && T.watch.ok ? T.watch : null, near = w && Math.hypot(w.x - a.x, w.y - a.y) < 4; if (near) w.t += C.dt;
    if (!legs && !w) return null;
    if (!(S.time < T.findAt) || !T.seek) { T.findAt = S.time + K.think * 2; const v = speedOf(a), G = grid(S), L = [], sure = a.last ? .7 : .4;   // sure = 거기 있을 가능성 어림. 마주치면 20m쯤에서 싸운다고 보고 얻는 것·위험을 교전과 같은 식으로 잼
      const add = (k, x, y, los, exp, q) => { const go = Math.hypot(x - a.x, y - a.y); L.push(Object.assign({ k, x, y, t: Math.min(K.H * .7, go / v), d: 20, los, exp, way: way(S, a, E, x, y, G) * sure * .3 }, q)); };
      if (legs) { add('수색', E.x, E.y, sure, sure, { how: 'go', why: a.last ? '마지막 본 자리로' : '안 둘러본 곳으로' });
        if (a.b.legs !== '캐터필러' && T.role !== 'melee' && d > 26) { const o = T.seek && T.seek.how === 'side' && Math.hypot(T.seek.ex - E.x, T.seek.ey - E.y) < 8 && Math.hypot(T.seek.x - a.x, T.seek.y - a.y) > 5 ? T.seek : null, th = angTo(E, a) + T.side * K.flank;   // 가던 옆자리가 있으면 그대로
          add('수색', o ? o.x : cl(E.x + Math.cos(th) * 22, 4, C.arena - 4), o ? o.y : cl(E.y + Math.sin(th) * 22, 4, C.depth - 4), sure, sure * .6, { how: 'side', ex: o ? o.ex : E.x, ey: o ? o.ey : E.y, why: '정면 말고 옆에서 확인' }); } }   // 옆에서 보면 상대가 돌아볼 때까지 덜 맞음
      if (w) { const come = Math.exp(-w.t / (K.watch * T.patience)); add('길목 지키기', w.x, w.y, come * (.45 + .55 * w.open), come * .7, { how: 'watch', way: 0, why: '느려서 쫓기보다 트인 길을 겨눔' }); }   // 기다린 만큼 올 가능성을 낮게 봄
      let top = null, cur = null; for (const q of L) { Object.assign(q, weigh(S, a, b, E, q)); if (!top || q.sc > top.sc) top = q; if (T.seek && q.how === T.seek.how) cur = q; }
      if (cur && top !== cur && top.sc < cur.sc + K.margin) top = cur; T.seek = top; const key = top.how + top.why; if (T.find !== key) { T.find = key; say(S, a, X.aw, top, null); } else if (T.why) { T.why.gain = pct(top.gain); T.why.risk = pct(top.risk); } }
    const q = T.seek; if (q.how === 'watch' && w) return near ? { x: a.x, y: a.y, mode: '길목 지키기', stop: 1 } : to(w.x, w.y, 1, '길목으로');
    if (q.how === 'side') return to(q.x, q.y, K.expo[T.role] * .6, '수색', { dash: 1 });
    return to(E.x, E.y, K.expo[T.role] * .6, '수색', { dash: d > 26 ? 1 : 0 }); }
  function pickHideQ(S, a, E) { const T = a.tac; if (!T.hq) T.hq = pickHide(S, a, E, 20); return T.hq; }

  /** 앵커 록을 여기서 박을까: 점수를 재서 '앵커 록'을 골랐을 때만. 자리 찾기로 다 왔으면 그 자리에서 */
  function anchorOk(S, a) { const q = a.tac && a.tac.act; return !!q && (q.k === '앵커 록' || q.k === '자리 찾기' && Math.hypot(q.x - a.x, q.y - a.y) < 4); }
  /** 박힌 채로 있을까(윤호 12-25 "앵커락이 너무 움직여", "푸는 이유가 명확할때만 풀어야지"). 돌려줌 = 푸는 까닭 또는 null
      버틸 때 얻는 것 = 박힌 화력 × 상대가 다시 겨눔 안에 들어올 가능성, 풀 때 얻는 것 = 옮긴 뒤의 보통 화력 − 풀고 다시 박는 동안(약 6초) 못 쏘는 몫 */
  function anchorStay(S, a, b, c) { const T = a.tac || init(S, a), N = a.anchor, A = C.anchor, TT = a.T || {}, rel = Math.abs(wrap(angTo(a, b) - N.hull)) * 180 / Math.PI, reach = TT.waist ? TT.waist + TT.arc : 180;
    const fire = c.los && rel <= reach && c.d <= c.maxR * A.range * 1.6; N.bad = fire ? Math.max(0, (N.bad || 0) - C.dt * 3) : (N.bad || 0) + C.dt; if (rel > reach) N.bad += C.dt * 2;   // 뒤를 잡혀 겨눌 수 없으면 세 배 빨리
    if (N.bad < .5) return null; const back = Math.exp(-N.bad / K.stay), on = dps(S, a, b, Math.min(c.d, c.maxR), { anc: 1 }), offD = dps(S, a, b, Math.min(c.d, c.maxR), {}), cost = A.off + A.set + 4;
    const keep = on * back * K.H, move = offD * .8 * Math.max(0, K.H - 2) - on * back * cost * .5; if (move < keep * 1.25) return null;
    const why = rel > reach ? 'flank' : !c.los ? 'los' : 'far'; T.act = null; T.thinkAt = 0; say(S, a, c.aw, { k: '앵커 풀기', why: why === 'flank' ? '뒤를 잡혀 겨눌 수 없음' : why === 'los' ? `${N.bad.toFixed(0)}초째 쏠 상대가 안 보임` : '상대가 사거리 밖', gain: move / Math.max(20, b.hp.body), risk: keep / Math.max(20, b.hp.body) }, null); return why; }
  /** 4족이 지붕에 오를까: 지금 자리와 지붕 자리의 점수를 견줌. 상대를 모르면 높은 곳에서 찾는 것이 늘 이득 */
  function roofOk(S, a, b, n) { const T = a.tac || init(S, a), who = S.A === a ? 'A' : 'B'; if (a.spot === false) { say(S, a, who, { k: '옥상', why: '높은 곳에서 찾음' }, null); return true; }
    const E = { x: b.x, y: b.y, elev: b.elev || 0, hT: b.hT }, see = !coverBetween(S, a, b), up = { x: n.c.x, y: n.c.y, t: Math.hypot(n.hx - a.x, n.hy - a.y) / speedOf(a) + (n.up || 1.2), los: 1, exp: .75, way: see ? .6 : .2 }, now = { x: a.x, y: a.y, t: 0, way: 0, los: see ? 1 : .35, exp: see ? 1 : .35 };
    const u = weigh(S, a, b, E, up), w = weigh(S, a, b, E, now); if (u.sc < w.sc + K.margin * .5) return false; say(S, a, who, { k: '옥상', why: see ? '다리를 가리고 멀리 쏨' : '막힌 사선을 위에서 엶', ...u }, null); return true; }

  SIM.setTactics({ ghost, goal, anchorOk, anchorStay, roofOk, roleOf, siteScore, dps });
})(typeof window !== 'undefined' ? window : globalThis);
