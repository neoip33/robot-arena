/* 4족 벽 등반·옥상 점유의 화면 몫 (체험판 2탄, 윤호 지시문 2026-12-23 23:07)
   계산(battle-sim.js C.roof)이 정한 bot.elev(발 높이 m)·bot.pitch(0 바닥 ~ 1 벽에 수직)·bot.roof(벽 방향 nx,ny)를 읽어 그리기만 한다. 승패에는 손대지 않음.
     ROOF3.tilt(R,B)      기체를 벽 쪽으로 세움(move-fx.js가 자세를 다 잡은 뒤 부름)
     ROOF3.ring(R,B)      발밑 편 고리의 높이(3D 칸). 벽에 붙은 동안은 null = 기체에 붙어 같이 기움
     ROOF3.gait(R,B,dt)   벽을 타는 동안의 걸음 속도(3D 칸/초). 바닥이면 null
     ROOF3.event(e)       climb·roofOn·roofDown·roofFall·roofLand의 먼지·소리·글자
     ROOF3.aim(b,dt)      옥상에 올라선 동안의 저격 모습: 붉은 조준선과 조준경 반짝임(윤호 기준 그림 "옥상 저격")
     ROOF3.keep(S)        카메라 앞 비우기에서 뺄 건물(기체가 매달리거나 올라선 건물) id 목록
   먼지는 전투가 이미 쓰는 알갱이(kit.smoke3·burst3)만 써서 전투 중 새 셰이더를 만들지 않음 */
(function () {
  'use strict';
  let kit = null, q = null, ax = null, n = null, up = null;
  const CFG = { dust: 9, chips: 7, land: [16, 26], shake: { on: .12, land: .22, fall: .5 }, col: { on: '#7fe8ff', fall: '#ff5a4a' } };   // dust = 벽 타는 동안 1초에 떨어지는 먼지 수
  const at = R => R.mirror.position, rnd = k => (Math.random() - .5) * k;
  window.ROOF3 = { CFG,
    init(k) { kit = k; const X = k.T; q = new X.Quaternion(); ax = new X.Vector3(); n = new X.Vector3(); up = new X.Vector3(0, 1, 0); },
    tilt(R, B) { if (R.slope && !(B.elev > 0)) { R.mirror.rotation.x += R.slope[0]; R.mirror.rotation.z += R.slope[1]; }   /* 물길 둑·아치 다리 위(maps/kit/canal-road.js stand) */
      const p = window.QJUMP3 && QJUMP3.leap(B) ? 0 : B.pitch || 0, r = B.roof; if (!q || p < .001 || !r) return; n.set(r.nx, 0, r.ny); ax.crossVectors(up, n).normalize(); R.mirror.quaternion.premultiply(q.setFromAxisAngle(ax, p * Math.PI / 2)); },
    ring(R, B) { if (window.QJUMP3 && QJUMP3.leap(B)) return 0; return B.pitch > .02 ? null : (B.roof && B.roof.ph === 'on' ? R.ey || 0 : R.sinkY || 0); },
    gait(R, B, dt) { const r = B.roof; if (!r || r.ph !== 'up' || r.jump) { R.ey0 = null; return null; } const y = R.ey || 0, v = R.ey0 == null || !(dt > 0) ? 0 : (y - R.ey0) / dt; R.ey0 = y;
      if (kit && B.pitch > .6 && Math.random() < dt * CFG.dust) { const p = at(R); kit.burst3(p.x + rnd(1.6), y + rnd(1.2), p.z + rnd(1.6) * (r.nx ? 1 : .2), 1, 'debris'); kit.smoke3(p.x + rnd(1.6), y - .8, p.z + r.ny * .2, 0, .3, .7); }
      return Math.max(0, Math.min(3, v)); },
    event(e) { if (!kit) return; const b = kit.B, R = b.R[e.who]; if (!R) return; const p = at(R), y = R.ey || 0, puffs = (k, s, h) => { for (let i = 0; i < k; i++) { const a = i / k * 6.283; kit.smoke3(p.x + Math.cos(a) * s, h + .15, p.z + Math.sin(a) * s, 0, .42, .9); } };
      if (window.QJUMP3 && QJUMP3.event(e)) return;   // 4족 점프는 먼지·소리를 따로 냄
      if (e.type === 'climb') { puffs(6, .9, 0); kit.snd('push', e.who, { vol: .8 }); }
      else if (e.type === 'roofOn') { puffs(8, 1.1, e.h * kit.SC3); kit.snd('land', e.who, { vol: .6 }); b.shake = Math.max(b.shake, CFG.shake.on); kit.float3(e.who, '옥상 점거!', CFG.col.on, 1); }
      else if (e.type === 'roofFall') { puffs(12, 1.4, y); kit.burst3(p.x, y, p.z, 20, 'debris'); kit.snd('cover.dust', e.who, {}); b.shake = Math.max(b.shake, CFG.shake.land); }
      else if (e.type === 'roofLand') { puffs(CFG.land[0], 1.2, 0); if (e.fall) { kit.burst3(p.x, .2, p.z, CFG.land[1], 'debris'); kit.float3(e.who, '추락!' + (e.dmg > 0 ? ' 하체 -' + e.dmg : ''), CFG.col.fall, 1); } kit.snd('land', e.who, { vol: e.fall ? 1 : .7 }); b.shake = Math.max(b.shake, e.fall ? CFG.shake.fall : CFG.shake.land); } },
    aim(b, dt) { const T = window.THREE, M = window.MOVE3; if (!T || !M || !M.line || !b.S || b.cine || b.S.over) return;
      for (const w of ['A', 'B']) { const R = b.R[w], B = b.S[w], E = b.R[w === 'A' ? 'B' : 'A']; if (!R || !E || !B || B.dead || !(B.roof && B.roof.ph === 'on')) continue;
        const g = (R.guns || []).find(x => x.g.visible); if (!g) continue; const hk = R.hk || 1, f = new T.Vector3(Math.cos(B.hT), 0, Math.sin(B.hT)), m = g.g.getWorldPosition(new T.Vector3()).addScaledVector(f, .9 * hk);
        const to = E.mirror.position.clone(); to.y += 2 * (E.hk || 1); const d = to.clone().sub(m), len = d.length(); if (len < 2) continue; d.divideScalar(len);
        M.line(m.clone().addScaledVector(d, len / 2), new T.Vector3(), { life: .05, w: .05, len, dir: d, col: [1.25, .12, .07], a: .85 });
        M.line(to.clone(), new T.Vector3(), { life: .05, w: .14, len: .14, dir: d, col: [1.4, .2, .1], a: .9 });   // 조준점
        R.gl = (R.gl || 0) - dt; if (R.gl <= 0) { R.gl = 1.1; const s = new T.Vector3(-f.z, 0, f.x), up = new T.Vector3(0, 1, 0);   // 조준경 반짝임
          for (const [dir, l] of [[s, 1.5], [up, .9]]) M.line(m.clone(), new T.Vector3(), { life: .14, w: .09, len: l * hk, dir, col: [1.2, 1.25, 1.35], a: 1 }); } } },
    keep(S) { const o = []; for (const w of ['A', 'B']) { const r = S[w].roof; if (r && r.ph !== 'go') o.push(r.id); } return o; } };
})();
