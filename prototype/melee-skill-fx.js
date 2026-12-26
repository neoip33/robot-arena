/* 근접 무기 기술의 동작과 타격 연출(2026-12-26), 계산은 melee-skill.js, 설명은 docs/MELEE-SKILLS.md. 화면 전용이라 승패 계산을 바꾸지 않음
   b3-act.js 가 frame(기술 자세)·body(멈춘 몸)를, move-fx.js 가 hit(닿는 순간)·tick(남는 효과)을 부른다. 기술이 꺼져 있으면 모두 바로 돌아감 */
const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
const OR = [1.3, .55, .14], WH = [1.3, 1.2, 1], RED = [1.1, .22, .06], GOLD = [1.3, .95, .3], BLU = [.5, .85, 1.3];
const line = (p, v, o) => window.MOVE3 && MOVE3.line(p, v, o), puff = (...a) => window.FEEL3 && FEEL3.puff && FEEL3.puff(...a), shards = (...a) => window.FEEL3 && FEEL3.shards && FEEL3.shards(...a), glow = (...a) => window.BLAST3 && BLAST3.glow(...a);
const bar = (p, dir, len, w, life, col, a = 1) => line(p, V(0, 0, 0), { life, w, len, dir: dir.clone().normalize(), col, a });
const Q = ['body', 'legs', 'weapon', 'head', 'shield', 'weapon2', 'weapon3', 'weapon4', 'ring', 'armR', 'armL'];
const at = (R, part) => { const q = Q.indexOf(part); return window.TANK3 && TANK3.point ? TANK3.point(R, q < 0 ? 0 : q) : R.mirror.getWorldPosition(V(0, 0, 0)).add(V(0, 2, 0)); };
const foot = R => R.mirror.position.clone().setY((R.ey || 0) + .1);

/* 자세 표. 한 칸 = [초, 각도, 밀기, 몸 숙임, 몸 비틀기, 제자리 돌기(바퀴), 뜀(높이)], 각도 = [윗팔, 아래팔, 바깥 벌림](도), 'T'로 시작하면 맞힐 자리를 겨눈 각도에 더함
   양손 랜스는 각도 자리에 two-hand.js 자세 한 칸을 씀. 칸 사이는 부드럽게, 'q'가 붙은 칸으로 갈 때는 점점 빠르게(내려치는 순간) */
const REST = 0, t = (a = 0, b = 0, c = 0) => ({ a, b, c });
const POSE = {
  'mace.deep': [[0, REST, 0, 0, 0, 0, 0], [.26, [58, 108, 74], -.07, -.5, 1, 0, 0], [.62, t(0, 0, 4), .1, 1.1, -.1, 1, 0, 'q'], [.76, t(-6, -16, -52), .06, .9, -1, 1, 0], [.95, t(-6, -16, -52), 0, .8, -.9, 1, 0], [1.2, REST, 0, 0, 0, 1, 0]],
  'mace.shake': [[0, REST, 0, 0, 0, 0, 0], [.4, [112, 174, 4], -.07, -1, 0, 0, 0], [.6, [116, 178, 4], -.07, -.8, 0, 0, .95], [.82, t(-24, -58, 0), .13, 1.7, 0, 0, 0, 'q'], [1.16, t(-24, -58, 0), .1, 1.6, 0, 0, 0], [1.5, REST, 0, 0, 0, 0, 0]],
  'sword.deep': [[0, REST, 0, 0, 0, 0, 0], [.32, [-52, 14, 26], -.12, -.7, 1.1, 0, 0], [.5, t(-3, 2, 0), .16, 1.3, -.7, 0, 0, 'q'], [.62, t(-3, 2, 0), .2, 1.4, -.8, 0, 0], [.78, t(-3, 2, 0), .16, 1.3, -.7, 0, 0], [1.05, REST, 0, 0, 0, 0, 0]],
  'sword.shake': [[0, REST, 0, 0, 0, 0, 0], [.2, [62, 122, 56], 0, -.3, 1, 0, 0], [.34, t(), 0, .8, 0, 0, 0, 'q'], [.42, t(-32, -50, -46), 0, .8, -1, 0, 0], [.5, [30, 40, -56], 0, .3, -1, 0, 0], [.6, t(), 0, .8, 0, 0, 0, 'q'], [.67, t(10, 24, 50), 0, .6, 1, 0, 0], [.82, [104, 164, 8], 0, -.7, 0, 0, .35], [.95, t(), .06, 1.4, 0, 0, 0, 'q'], [1.06, t(-34, -72, 0), .06, 1.5, 0, 0, 0], [1.35, REST, 0, 0, 0, 0, 0]],
  'lance.shake': [[0, REST, 0, 0, 0, 0, 0], [.28, [66, -.44, -.02, .30, 34, 10, 0], 0, -.9, 0, 0, 0], [.46, [-16, -.16, .04, .76, 76, 4, 0], 0, 1.5, 0, 0, 0, 'q'], [.7, [-16, -.16, .04, .80, 76, 4, 0], 0, 1.4, 0, 0, 0], [1.05, REST, 0, 0, 0, 0, 0]],
  'lance.back': [[0, REST, 0, 0, 0, 0, 0], [.38, [70, -.52, .02, .08, 0, 3, 0], 0, -1, 0, 0, 0]],
  'lance.charge': [[0, [70, -.52, .02, .08, 0, 3, 0], 0, -1, 0, 0, 0], [.12, [38, -.42, .03, .50, 0, 1, 0], 0, 1.5, 0, 0, 0], [2, [38, -.42, .03, .50, 0, 1, 0], 0, 1.5, 0, 0, 0]],
  'lance.end': [[0, [16, -.30, .06, .84, 0, null, 0], 1, 1.7, 0, 0, 0], [.3, [16, -.30, .06, .84, 0, null, 0], .8, 1.5, 0, 0, 0], [.55, REST, 0, 0, 0, 0, 0]],
};
/* 불타는 타격(film-hit.js)의 불덩이는 줄이고 벤 금만 기술에 맞춤: 기술마다 다른 타격이 불에 묻히지 않게 */
const FILM = { 'mace.deep': { ball: .3, cut: 0, core: .8 }, 'mace.shake': { ball: .2, cut: 0, core: .7 }, 'sword.deep': { ball: .1, cut: 7, core: .6 }, 'sword.shake': { ball: .1, cut: 4.6, core: .5 }, 'lance.deep': { ball: .4, cut: 8, core: .9 }, 'lance.shake': { ball: .1, cut: 0, core: .5 } };
const NAME = { 'mace.deep': '파쇄', 'mace.shake': '내려찍기', 'sword.deep': '찌르기', 'sword.shake': '연속 베기', 'lance.deep': '관통 돌격', 'lance.shake': '들이받기', dash: '돌진 적중' };
const mix = (a, b, u) => a + (b - a) * u, part3 = p => window.PART_INFO && PART_INFO[/^weapon/.test(p) ? 'weapon' : p] ? PART_INFO[/^weapon/.test(p) ? 'weapon' : p].name : '';
function sample(L, x) { let i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; const a = L[i], b = L[i + 1], u = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1))); return [a, b, b[7] === 'q' ? u * u : u * u * (3 - 2 * u)]; }

/** 기술을 쓰는 동안의 무기와 몸. 이 화면을 맡았으면 true */
function frame(R, b, g, tg, part, dt) {
  const s = b.sk, M = g.mace; if (!M.raw) return false;
  if (!s || s.g.part !== part || b.dead) { if (g.skA && !b.dead) { g.skO = (g.skO || 0) + dt / .16; if (g.skO < 1) { const u = g.skO; put(R, b, g, tg, g.skA.map((v, i) => mix(v, (M.rest[i] ?? g.skA[i]), u)), g.skR * (1 - u), 0, 0, 0, 0, null); return true; } } g.skA = null; g.skO = 0; return false; }
  if (g.skS !== s) { g.skS = s; g.skT = s.t; g.skP = s.ph; } if (g.skP !== s.ph) { g.skP = s.ph; g.skT = s.t; }
  g.skT = Math.max(s.t - .03, Math.min(s.t + .06, g.skT + dt)); g.skO = 0; g.swing = null; g.mcU = 0;
  const id = s.f + '.' + (s.k === 'deep' && s.f === 'lance' ? s.ph === 'back' ? 'back' : s.ph === 'charge' ? 'charge' : 'end' : s.k), L = POSE[id]; if (!L) return false;
  const y = Math.max(1.3, Math.min(2.6, at(tg, s.part).y)), low = M.two ? null : M.aim(y), res = v => v === 0 ? M.rest : v.a != null ? [low[0] + v.a, low[1] + v.b, v.c] : v;
  const step = x => { const [a, c, u] = sample(L, x), A = res(a[1]), B = res(c[1]); return { A: A.map((v, i) => v == null || B[i] == null ? (u > .5 ? B[i] : v) : mix(v, B[i], u)), o: [2, 3, 4, 5, 6].map(i => mix(a[i], c[i], u)) }; };
  const now = step(g.skT); g.skA = g.skA || now.A; const hot = id !== 'sword.deep' && (sample(L, g.skT)[1][7] === 'q' || L.some(v => v[7] === 'q' && g.skT >= v[0] && g.skT < v[0] + .12)), N = hot ? 7 : 1; for (let i = N - 1; i >= 0; i--) { const q = i ? step(Math.max(0, g.skT - dt * i / N)) : now; put(R, b, g, tg, q.A, q.o[0], i ? 0 : q.o[1], i ? 0 : q.o[2], i ? 0 : q.o[3], i ? 0 : q.o[4], y); if (hot && window.MELEE3 && dt > 0) MELEE3.trail(window.__B3(), g); }
  g.skA = now.A.map(v => v ?? 0); g.skR = now.o[0]; wind(R, b, g, s, dt); return true;
}
function put(R, b, g, tg, A, ram, lean, tw, spin, hop, y) {
  const M = g.mace, m = R.mirror, dx = tg.mirror.position.x - m.position.x, dz = tg.mirror.position.z - m.position.z, face = Math.atan2(dx * (m.scale.x < 0 ? -1 : 1), dz) - m.rotation.y - R.root.rotation.y, B = R.bd.g;
  if (M.two) { const phi = M.raw(A.map((v, i) => i === 5 && v == null && y == null ? 0 : v), y ?? 2, ram); B.rotation.y = face - phi; if (R.bd.J.neck) R.bd.J.neck.rotation.y = phi; for (const o of R.guns) if (o !== g && !o.arm && !o.mace) o.g.rotation.y = phi; }
  else { M.raw(A, ram); B.rotation.y = face + tw * .42 * (g.g.position.x < 0 ? -1 : 1) + spin * 6.283 * (g.g.position.x < 0 ? 1 : -1); }
  B.rotation.x += lean * .15; m.position.y += hop;
  const l = Math.hypot(dx, dz) || 1, w = Math.max(0, Math.min(1, lean)), go = (M.two ? Math.max(-.7, Math.min(1.9, l - M.reach)) : Math.max(0, Math.min(1.3, l - 1.9))) * w; m.position.x += dx / l * go; m.position.z += dz / l * go;   // 치는 순간 그림만 한 걸음 더 들어가 날이 닿게
}
/* 치기 전: 무기마다 다른 예비 불빛과 바람 */
function wind(R, b, g, s, dt) {
  const f = foot(R), h = Math.hypot(b.vx || 0, b.vy || 0); if (!(dt > 0)) return;
  const tip = MSKFX.tip(g), v = R.mirror.position.clone().sub(R.skLast || R.mirror.position).setY(0); R.skLast = R.mirror.position.clone(); const d = v.lengthSq() > 1e-6 ? v.normalize() : V(0, 0, 1);
  if (s.f === 'lance' && s.ph === 'charge') { window.MELEE3 && MELEE3.jet(g, 1.5, dt);
    for (let i = Math.round(dt * 130); i-- > 0;) line(R.mirror.position.clone().add(V(rnd(-1.6, 1.6), rnd(.4, 4), rnd(-1.6, 1.6))), d.clone().multiplyScalar(-rnd(6, 16)), { life: rnd(.12, .26), w: .04, len: .13, col: i % 3 ? WH : OR });
    if (Math.random() < dt * 45) puff(f.clone().addScaledVector(d, -.6).add(V(rnd(-.7, .7), 0, rnd(-.7, .7))), d.clone().multiplyScalar(-rnd(2, 5)).setY(.4), rnd(.2, .34), rnd(.5, .9), { pal: 1, flat: .6, wide: 1.3, drag: 3, er0: .16, er1: .42, op: .8, grow: 2.6 }); }
  else if (h > 4 && Math.random() < dt * 22) puff(f.clone(), d.clone().multiplyScalar(-2), .18, .5, { pal: 1, flat: .6, wide: 1.3, drag: 3, er0: .16, er1: .42, op: .7, grow: 2 });
  if (s.i === 0 && s.f !== 'lance' && s.P.hits[0] - s.t < .3 && s.P.hits[0] > s.t) for (let i = Math.round(dt * 70); i-- > 0;) { const o = V(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); line(tip.clone().addScaledVector(o, 1.1), o.multiplyScalar(-5), { life: .18, w: .035, len: .08, col: s.f === 'sword' ? OR : GOLD }); }   // 무기 끝으로 모이는 불빛
}

/** 내려찍기를 맞고 멈춘 몸: 고개를 떨군 채 흔들림 */
function body(R, b, dt, tt) { const on = b.t && b.t.stag > .46 && !b.dead ? 1 : 0; R.stunK = (R.stunK || 0) + (on - (R.stunK || 0)) * Math.min(1, dt * 9); if (R.stunK < .02) return; const B = R.bd.g; B.rotation.x += .3 * R.stunK; B.rotation.z += Math.sin(tt * 5) * .07 * R.stunK; B.position.y -= .14 * R.stunK; }

const live = [];   // 몸에 남는 효과 {R, k, part, t, T}
const keep = (R, k, part, dur, o = {}) => { const i = live.findIndex(x => x.R === R && x.k === k && x.part === part); if (i >= 0) live.splice(i, 1); live.push({ R, k, part, t: dur, T: dur, n: 0, ...o }); };
/** 닿는 순간(move-fx.js smash에서) */
function hit(b, f, p, d, pen) {
  const e = f.e, id = e.skill, R = b.R[f.tw], s = V(-d.z, 0, d.x), up = V(0, 1, 0), g = foot(R), F = window.FEEL3, w = e.grade === 'perfect' ? 1.25 : 1; if (!pen) return;
  if (id === 'mace.deep') { shards(p, d.clone().multiplyScalar(-.7).add(V(0, .8, 0)), 22); shards(p, s.clone().add(V(0, .5, 0)), 12); shards(p, s.clone().negate().add(V(0, .5, 0)), 12);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + rnd(-.2, .2), u = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a)); bar(p.clone().addScaledVector(u, .9), u, rnd(1.2, 2.1), .09, .22, i % 2 ? OR : WH); } b.stop = .15; b.punch = Math.max(b.punch || 0, 2 * w); F && F.kick(.3, .5); }
  else if (id === 'mace.shake') { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, u = V(Math.cos(a), 0, Math.sin(a)); puff(g.clone().addScaledVector(u, .8), u.clone().multiplyScalar(rnd(9, 13)).setY(rnd(.2, 1.4)), rnd(.28, .46), rnd(.7, 1.1), { pal: 1, flat: .6, wide: 1.5, drag: 3.4, rise: .2, er0: .16, er1: .42, op: .9, grow: 2.8 }); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + rnd(-.2, .2), u = V(Math.cos(a), 0, Math.sin(a)); bar(g.clone().addScaledVector(u, 1.6), u, rnd(1.6, 3), .13, .5, OR); shards(g.clone().addScaledVector(u, 1.4), u.clone().multiplyScalar(.4).setY(1.2), 3); }
    bar(p.clone().add(V(0, 1.2, 0)), up, 4, .3, .14, WH); b.stop = .17; b.punch = Math.max(b.punch || 0, 2.4 * w); F && F.kick(.5, .85); }
  else if (id === 'sword.deep') { bar(p.clone().addScaledVector(d, .8), d, 5.5, .2, .24, WH); bar(p.clone().addScaledVector(d, 1.2), d, 7, .08, .34, OR);
    for (let i = 0; i < 34; i++) line(p.clone().addScaledVector(d, .8), d.clone().multiplyScalar(rnd(8, 22)).add(V(rnd(-2, 2), rnd(-1, 2.5), rnd(-2, 2))), { life: rnd(.2, .5), w: .045, len: .08, g: 12, col: i % 3 ? OR : WH }); b.stop = .12; b.punch = Math.max(b.punch || 0, 1.5 * w); F && F.kick(.16, .3); }
  else if (id === 'sword.shake') { const n = e.sn || 0, c = n === 2 ? up.clone().negate() : s.clone().multiplyScalar(n ? 1 : -1).add(V(0, n ? .55 : -.55, 0)).normalize(), k = n === 2 ? 1.5 : 1;
    bar(p, c, 4 * k, .17 * k, .24, OR); bar(p, c, 3.4 * k, .07 * k, .3, WH); for (let i = 0; i < 18 * k; i++) line(p.clone().addScaledVector(c, rnd(-1.2, 1)), c.clone().multiplyScalar(rnd(7, 17)).addScaledVector(d, rnd(-2, 3)), { life: rnd(.18, .4), w: .04, len: .08, g: 12, col: i % 3 ? OR : WH }); shards(p, c, 5 * k); b.stop = n === 2 ? .12 : .045; b.punch = Math.max(b.punch || 0, n === 2 ? 1.7 : .5); F && F.kick(.12 * k, .2 * k); }
  else if (id === 'lance.deep') { for (let r = 0; r < 4; r++) { const c = p.clone().addScaledVector(d, r * 1.1 - .4), rr = .7 + r * .45; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, u = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a)); bar(c.clone().addScaledVector(u, rr), s.clone().multiplyScalar(-Math.sin(a)).addScaledVector(up, Math.cos(a)), rr * .5, .08, .16 + r * .07, r % 2 ? OR : WH); } }
    bar(p.clone().addScaledVector(d, 1.5), d, 9, .38, .26, WH); shards(p.clone().addScaledVector(d, 1), d.clone().multiplyScalar(1.8), 26); b.stop = .19; b.punch = Math.max(b.punch || 0, 3 * w); F && F.kick(.45, .8); }
  else if (id === 'lance.shake') { for (let i = -8; i <= 8; i++) { const a = i / 8 * 1.25, u = d.clone().multiplyScalar(Math.cos(a)).addScaledVector(s, Math.sin(a)); bar(p.clone().addScaledVector(u, 1.3), s.clone().multiplyScalar(Math.cos(a)).addScaledVector(d, -Math.sin(a)), .8, .14, .22, i % 2 ? WH : BLU); puff(g.clone().addScaledVector(u, .8), u.clone().multiplyScalar(rnd(7, 11)), rnd(.22, .36), rnd(.5, .9), { pal: 1, flat: .6, wide: 1.4, drag: 3, er0: .16, er1: .42, op: .85, grow: 2.6 }); } b.stop = .1; b.punch = Math.max(b.punch || 0, 1.6 * w); F && F.kick(.3, .5); }
  else if (id === 'dash') { for (let i = 0; i < 12; i++) bar(p.clone().add(V(rnd(-1.4, 1.4), rnd(-1.2, 1.4), rnd(-1.4, 1.4))), d, rnd(1.2, 2.6), .05, .16, WH); b.punch = Math.max(b.punch || 0, 1.2); }
}
const TXT = { crack: x => `${part3(x.part)} 장갑 -${x.val}mm, ${sec(x.dur)}초 동안`, stun: x => `${sec(x.dur)}초 동안 못 움직임`, joint: x => ({ legs: '하체 느려짐', head: '조준 흐려짐', body: '출력 저하' }[x.part] || '무기 멈춤') + `, ${sec(x.dur)}초 동안`, jam: () => '상대 무기 잠시 멈춤', pierce: x => `${x.val}m 달려 관통` };
const sec = v => +v.toFixed(1), say = (...a) => window.RING3 && RING3.say(...a);
let EV = 0, SS = null, SUM = 0;
function tick(b, dt) {
  const S = b.S; if (SS !== S) { SS = S; EV = S.events.length; live.length = 0; }
  for (; EV < S.events.length; EV++) { const e = S.events[EV], R = b.R[e.who];
    if (e.type === 'skill') { SUM = 0; if (window.SND && e.k !== 'dash') SND.play('ult.charge', { vol: .35, rate: 1.5 }); }
    else if (e.type === 'shot' && e.skill) { SUM += e.dmg || 0; if ((e.res === 'miss' || e.res === 'dodge') && e.last && !SUM && e.who === 'A') say(e.res === 'dodge' ? '상대가 회피' : '빗나감', e.res === 'dodge' ? '고리가 원과 겹칠 때 누르면 피하지 못합니다' : '상대가 무기 거리 밖으로 벗어남', ' brk'); else if (e.skill === 'dash' && e.res === 'pen') note(e, null); else if (e.last && e.res === 'pen' && !S.events.slice(EV + 1).some(x => x.type === 'skillFx' && x.t === e.t)) note(e, null); }
    else if (e.type === 'skillEnd' && e.cut && e.who === 'A') say('기술 끊김', '맞아서 자세가 무너짐', ' brk');
    else if (e.type === 'skillFx') { if (e.fx === 'crack') keep(R, 'crack', e.part, e.dur, { seed: Array.from({ length: 7 }, () => [rnd(0, 6.28), rnd(.5, 1.1), rnd(-.5, .5)]) }); else if (e.fx === 'stun') keep(R, 'stun', 'head', e.dur); else if (e.fx === 'joint') keep(R, 'joint', e.part, e.dur); else if (e.fx === 'jam') keep(R, 'joint', e.part, e.dur);
      if (e.fx === 'crash') crash(b, R, e); else { const h = S.events.slice(0, EV).reverse().find(x => x.type === 'shot' && x.skill && x.who === e.by); if (h) note(h, e); } } }
  for (let i = live.length - 1; i >= 0; i--) { const x = live[i]; if ((x.t -= dt) <= 0 || x.R.dead3 || !x.R.mirror.parent || x.k === 'stun' && !(S[x.R === b.R.A ? 'A' : 'B'].t.stag > 0)) { live.splice(i, 1); continue; } if (!(dt > 0) || !x.R.mirror.visible) continue; stay(b, x, dt); }
  for (const w of ['A', 'B']) { const a = S[w], R = b.R[w]; if (!(a.pat.mk && a.pat.ph === 'act' && !a.pat.hit) || !(dt > 0)) continue; const h = Math.hypot(a.vx, a.vy) || 1, d = V(a.vx / h, 0, a.vy / h), g = foot(R);   // 돌진: 뒤로 뻗는 바람 줄과 흙먼지
    for (let i = Math.round(dt * 80); i-- > 0;) line(R.mirror.position.clone().add(V(rnd(-1.5, 1.5), rnd(.4, 3.8), rnd(-1.5, 1.5))), d.clone().multiplyScalar(-rnd(4, 10)), { life: rnd(.14, .28), w: .035, len: .12, col: i % 3 ? WH : OR });
    if (Math.random() < dt * 34) puff(g.clone().addScaledVector(d, -.7), d.clone().multiplyScalar(-rnd(2, 4)).setY(.4), rnd(.18, .3), rnd(.5, .8), { pal: 1, flat: .6, wide: 1.3, drag: 3, er0: .16, er1: .42, op: .8, grow: 2.4 }); }
}
function note(e, x) { if (e.skN) return; e.skN = 1; say((e.who === 'B' ? '상대 ' : '') + (e.skill === 'dash' && e.who === 'B' ? '돌진' : NAME[e.skill]), `피해 ${Math.round(e.skill === 'sword.shake' ? SUM : e.dmg)}` + (x && TXT[x.fx] ? ' · ' + TXT[x.fx](x) : e.skill === 'lance.shake' ? ' · 멀리 밀어냄' : ''), ' brk'); }
/* 몸에 남는 효과 */
function stay(b, x, dt) { const p = at(x.R, x.part), u = x.t / x.T; x.n -= dt;
  if (x.k === 'crack') { if (x.n <= 0) { x.n = .05; const cam = b.camera || b.cam, n = cam ? cam.position.clone().sub(p).normalize() : V(0, 0, 1), s = V(-n.z, 0, n.x).normalize(), c = p.clone().addScaledVector(n, .75), col = u > .75 ? GOLD : u > .3 ? OR : RED; for (const [a, l, k] of x.seed) { const d1 = s.clone().multiplyScalar(Math.cos(a)).add(V(0, Math.sin(a), 0)), d2 = s.clone().multiplyScalar(Math.cos(a + k)).add(V(0, Math.sin(a + k), 0)), m = c.clone().addScaledVector(d1, l * .5); bar(c.clone().addScaledVector(d1, l * .25), d1, l * .5, .06, .075, col); bar(m.addScaledVector(d2, l * .22), d2, l * .45, .04, .075, col); } }
    if (Math.random() < dt * 5) line(p.clone(), V(rnd(-2, 2), rnd(0, 3), rnd(-2, 2)), { life: .5, w: .05, len: .06, g: 12, col: OR }); }
  else if (x.k === 'stun') { const T0 = (x.T - x.t) * 6; for (let i = 0; i < 3; i++) { const a = T0 + i * 2.09, q = p.clone().add(V(Math.cos(a) * 1.1, .9, Math.sin(a) * 1.1)); bar(q, V(-Math.sin(a), 0, Math.cos(a)), .55, .11, .09, GOLD); } if (Math.random() < dt * 16) line(p.clone(), V(rnd(-4, 4), rnd(1, 5), rnd(-4, 4)), { life: .25, w: .04, len: .09, g: 10, col: BLU }); }
  else { if (Math.random() < dt * 26) line(p.clone().add(V(rnd(-.3, .3), rnd(-.3, .3), rnd(-.3, .3))), V(rnd(-4, 4), rnd(-1, 4), rnd(-4, 4)), { life: rnd(.15, .4), w: .04, len: .08, g: 14, col: Math.random() < .4 ? BLU : OR }); if (Math.random() < dt * 5) puff(p.clone(), V(rnd(-.4, .4), rnd(1, 2), rnd(-.4, .4)), rnd(.16, .26), rnd(.6, 1), { pal: 2, grow: 2.2, drag: 2, er0: .18, er1: .45, op: .5 }); } }
/* 밀려가다 건물에 부딪힘 */
function crash(b, R, e) { const g = foot(R), c = R.mirror.position.clone().add(V(0, 2.2, 0)); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; puff(c.clone().add(V(rnd(-1, 1), rnd(-1.8, 1.8), rnd(-1, 1))), V(Math.cos(a) * rnd(4, 9), rnd(0, 4), Math.sin(a) * rnd(4, 9)), rnd(.34, .6), rnd(.8, 1.4), { pal: 1, drag: 3, rise: .3, er0: .16, er1: .42, op: .9, grow: 2.6 }); }
  for (let i = 0; i < 6; i++) shards(c, V(rnd(-1, 1), rnd(.4, 1.4), rnd(-1, 1)), 6); glow(g, OR, 1.1, 1.6, .3); b.stop = .15; b.punch = Math.max(b.punch || 0, 2.2); window.FEEL3 && FEEL3.kick(.5, .9); window.SND && SND.play('explode.small'); say((e.who === 'A' ? '상대가 ' : '') + '건물에 들이받음', `추가 피해 ${e.val} · 건물 파손`, ' brk'); }

/* 닿는 자리: 맞은 부위에서 친 쪽으로 조금 나온 겉면 */
function contact(sh, tg, e) { const p = at(tg, e.part || 'body'), d = sh.mirror.position.clone().sub(tg.mirror.position).setY(0).normalize(); return p.addScaledVector(d, .55); }
const MSKFX = window.MSKFX = { POSE, FILM, contact, frame, body, hit, tick, live, tip: g => window.MELEE3 ? MELEE3.tip(g) : g.mace.parts.mace.getWorldPosition(V(0, 0, 0)) };
