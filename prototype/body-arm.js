/* 인간형 바디의 팔(models/std/arm-humanoid.glb). 화면 전용: 승패 계산(팔 내구, 조준 각)은 battle-sim.js.
   어깨(shoulder)와 팔꿈치(elbow) 두 관절을 굽히고, 무기는 아래팔 바깥 받침에 붙어 같이 움직인다.
   각도: a = 윗팔을 앞으로 든 각, p = 아래팔이 위를 보는 각(0이면 수평), y = 어깨에서 옆으로 돌린 각(라디안) */
(function (G) {
  const L1 = .496, OUT = .416, FW = .32, UP = -.008;     // 윗팔 길이, 무기 받침 자리(어깨 결합점에서 바깥·팔꿈치에서 앞·위). arm_std.py 규격과 같은 값
  const GUARD = { a: .55, p: .12 }, BLOCK = { a: 1.0, p: .3 }, AIM = { a: .15, p: 0 }, REST = { a: -.15, p: -.45 }, RELOAD = { a: -.05, p: .34 }, FIST = { a: .3, p: .3 }, LIMP = { a: -.12, p: -1.25 };
  const ROLL = .24, HANG = { a: -.2, p: -.45, y: .22 };   // HANG = 가만히 서 있는 자세(y는 바깥쪽). 팔꿈치가 드러나게 늘어뜨림   // 팔을 몸에서 옆으로 벌리는 각. 0이면 윗팔이 몸통에 붙어 팔이 안 보임
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  /** 무기 받침의 자리(바디 기준). sock = 어깨 결합점, sd = 바깥 방향(-1 오른팔, 1 왼팔), kb = 바디 배율 */
  function hand(sock, sd, kb, a = HANG.a, p = HANG.p, y = HANG.y * sd) {
    const f = L1 * Math.sin(a) + FW * Math.cos(p) - UP * Math.sin(p), u = -L1 * Math.cos(a) + FW * Math.sin(p) + UP * Math.cos(p), o = OUT * sd, c = Math.cos(y), s = Math.sin(y), cr = Math.cos(ROLL * sd), sr = Math.sin(ROLL * sd), x = o * cr - u * sr, h = o * sr + u * cr;
    return [sock.x + (x * c + f * s) * kb, sock.y + h * kb, sock.z + (-x * s + f * c) * kb];
  }
  function bind(g, sock, sd, kb) {
    const S = g.getObjectByName('shoulder'), E = g.getObjectByName('elbow'); if (!S || !E) return null;
    const s0 = S.rotation.z, e0 = E.rotation.z; g.scale.set(sd > 0 ? -kb : kb, kb, kb); g.position.copy(sock); g.rotation.set(0, 0, ROLL * sd, 'YZX');
    const A = { g, sock: sock.clone(), sd, kb, gun: null, a: 0, p: 0, y: 0, blockT: 0, jolt: 0,
      bend(a, p) { S.rotation.z = s0 + a; E.rotation.z = e0 + p - a; },   // 두 손으로 쥘 때(two-hand.js): 굽힘만 정하고 어깨 방향은 부르는 쪽이
      set(a, p, y) { A.bend(a, p); g.rotation.set(0, y, ROLL * sd, 'YZX'); const n = A.gun; if (n) { n.g.position.fromArray(hand(A.sock, sd, kb, a, p, y)); n.g.rotation.set(-p, y, n.g.rotation.z, 'YXZ'); } } };
    return A;
  }
  /** 매 장면: st = { dt, t, mv 걷는 중, foeYaw 몸통 앞에서 상대까지의 각, near 붙음, dead, calm 상대를 아직 못 찾음, gun(k) → { shield, live, jam, reload } 또는 null } */
  function tick(arms, st) {
    for (let k = 0; k < arms.length; k++) {
      const A = arms[k]; if (!A || !A.g.parent) continue; if (A.live2) { A.live2 = false; continue; }   // 이번 화면에 양손 무기가 이미 움직임
      const w = st.gun(k), walk = st.mv ? Math.sin(st.t * 7 + (k ? 0 : Math.PI)) : 0;
      A.blockT = Math.max(0, A.blockT - st.dt); A.jolt = Math.max(0, A.jolt - st.dt * 9);
      const on = w && w.live && !st.dead; let q = st.dead ? LIMP : !on ? st.near ? FIST : REST : w.jam ? LIMP : w.shield ? A.blockT > 0 ? BLOCK : st.calm ? REST : GUARD : st.calm ? REST : w.reload ? RELOAD : AIM;
      const N = G.STANCE3 && G.STANCE3.gait; if (N) { if (q === AIM) q = N.arm; else if (q === REST && on && !w.shield) q = N.low; }   // 전투 자세(stance.js)
      const free = q === REST || q === LIMP, sw = walk * (q === REST ? .16 : .03), rate = 1 - Math.exp(-st.dt * (q === BLOCK ? 22 : 7));
      let y = q === REST ? A.sd * HANG.y : q === LIMP ? 0 : cl(wrap(st.foeYaw) + (q === GUARD || q === BLOCK ? -A.sd * .22 : 0), A.sd > 0 ? -.35 : -.95, A.sd > 0 ? .95 : .35);
      A.a += (q.a + sw - A.a) * rate; A.p += (q.p + sw * .6 - A.p) * rate; A.y += (y - A.y) * rate;
      const n = A.gun, ck = n && n.kick > 0 ? n.kick > .85 ? (1 - n.kick) / .15 : Math.pow(n.kick / .85, 2) : 0;   // 포를 쏘면 팔꿈치가 뒤로 접히며 반동을 먹음
      A.set(A.a - ck * .62 - A.jolt * .06 - (A.blockT > .4 ? .12 : 0), A.p + ck * .2 + A.jolt * .025, A.y);
    }
  }
  const hang = A => A.set(HANG.a, HANG.p, HANG.y * A.sd), ready = A => A.set(AIM.a, AIM.p, 0);
  G.BodyArm = { bind, tick, hand, hang, ready };
})(typeof window === 'undefined' ? globalThis : window);
