// 캐터필러 앵커 지지대 4개(legs-tracked.glb의 outrig_* 노드, 만들기 tools/models/std-plates/outrig.py).
// 모델은 접은 자세. Outrig.bind(하체 그룹).set(펼친 정도 0~1)로 펴서 박음. Outrig.amount(bot.anchor) = 계산 상태 → 0~1
(() => {
  const F = [.46, -.49, .47], EXT = .16;   // 편 방향(파일 좌표, 앞 +x), 유압 다리가 더 빠지는 길이
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  function bind(g) {
    const list = [];
    for (const k of ['FL', 'FR', 'BL', 'BR']) {
      const arm = g.getObjectByName('outrig_' + k), leg = arm && arm.getObjectByName('outrig_' + k + '_leg'), foot = leg && leg.getObjectByName('outrig_' + k + '_foot');
      if (!foot) continue;
      const V = arm.position.constructor, Q = arm.quaternion.constructor, p = arm.position, sx = Math.sign(p.x), sz = Math.sign(p.z);
      const fold = leg.position.clone().normalize(), dep = new V(F[0] * sx, F[1], F[2] * sz).normalize(), q = new Q().setFromUnitVectors(fold, dep);
      const side = new V(0, 0, sz), down = new V(0, -1, 0), qf = q.clone().invert().multiply(new Q().setFromUnitVectors(side, down));   // 발판: 접으면 옆면에 세우고, 펴면 바닥에 눕힘
      list.push({ arm, leg, foot, q, qf, fold, p0: leg.position.clone() });
    }
    if (!list.length) return null;
    let last = -1;
    return {
      set(t) {
        t = Math.max(0, Math.min(1, t || 0)); if (Math.abs(t - last) < 1e-3) return; last = t;
        const a = ease(t / .65), b = ease((t - .4) / .6);
        for (const o of list) {
          o.arm.quaternion.identity().slerp(o.q, a); o.foot.quaternion.identity().slerp(o.qf, a);
          o.leg.position.copy(o.p0).addScaledVector(o.fold, EXT * b);
        }
      }
    };
  }
  // 계산 쪽 상태 bot.anchor {ph, t, dur}: set = 펴는 중(t는 남은 초), on = 박힘, off = 접는 중
  const amount = an => !an ? 0 : an.ph === 'on' ? 1 : an.ph === 'set' ? 1 - an.t / (an.dur || 1) : an.ph === 'off' ? an.t / (an.dur || 1) : 0;
  window.Outrig = { bind, amount };
})();
