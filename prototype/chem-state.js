/* 화학탄이 걸려 있는 동안 보이는 것 — 개발 2팀, 2026-12-23 (윤호 "화학탄이 아직 너무 약한데?", "점착은 효과가 아예 미미")
   맞는 순간은 ammo-fx.js가 그리고, 여기서는 걸려 있는 내내 보이는 것을 맡음. 전투 계산의 값(t.stick, t.burn, t.head, armor)을 읽기만 하고 바꾸지 않음
     1) 이름 옆 꼬리표: 무엇이 걸렸고 몇 초 남았는지
     2) 점착액: 발에 엉긴 노란 덩어리와 바닥에서 늘어지는 줄기
   재질은 이미 쓰는 꼴(만화풍 칠)이라 새 셰이더가 생기지 않음. prep은 출격 전에 불림 */
(function () {
  'use strict';
  const T = window.THREE; if (!T) return;
  const CFG = { melt: 40, sink: .11, lag: 5, pull: .42, w: 92, h: 18 };   // 이만큼(mm) 녹으면 꼬리표 · 덩어리가 땅에 잠기는 깊이 · 바닥 덩어리가 따라오는 빠르기 · 줄기가 늘어나는 한도(이보다 멀면 끊김) · 꼬리표 크기(px)
  const FULL = { stick: 8, burn: 10, head: 4 }, V = (x, y, z) => new T.Vector3(x, y, z);
  const C = () => window.RA && window.RA.SIM.C;
  let b = null, kit = null;

  /* 걸린 것 목록 [이름, 색, 남은 초, 막대 0~1] */
  function list(B) {
    const t = B.t || {}, o = [], full = B.b && B.b.bodyStat ? B.b.bodyStat.armor : 0, now = B.armor ? B.armor.body : 0;
    if (t.stick > 0 && B.hp.legs > 0) o.push(['다리 묶임', '#ffd84a', t.stick, t.stick / FULL.stick]);
    if (t.burn > 0) o.push(['불붙음', '#ff7a45', t.burn, t.burn / FULL.burn]);
    if (t.head > 0 && B.hp.head > 0) o.push(['조준 마비', '#c49dff', t.head, t.head / FULL.head]);
    if (full - now >= CFG.melt) o.push(['장갑 ' + Math.round(now) + 'mm', '#9dff3a', 0, 0]);
    return o;
  }
  const show = (b, w) => { const B = b.S[w]; return B && !B.dead && !b.R[w].dead3 && !b.cine && !b.result ? list(B) : []; };
  /* 꼬리표 자리: 머리 위 이름의 바깥쪽. 화면 밖이면 반대쪽 */
  function at(b, w, x, y, W, n) { const out = x + 52 + CFG.w < W - 6, l = out ? x + 52 : x - 52 - CFG.w; return { x0: Math.max(6, l), x1: Math.max(6, l) + CFG.w, y0: y - 30, y1: y - 30 + n * (CFG.h + 3) }; }

  /* 점착 덩어리 한 벌: 발마다 덩어리, 바닥 덩어리, 둘을 잇는 줄기 */
  function lump(r, flat, seed) {
    const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + .22 * Math.sin(x * 5 + seed) * Math.cos(z * 4.3 + seed * 2) + .12 * Math.sin(y * 7 + x * 3 + seed); p.setXYZ(i, x * k * r, Math.max(-.02, y * k * r * flat), z * k * r); }
    g.computeVertexNormals(); return g;
  }
  function prep(B3) {
    if (kit && kit.b === B3) return; const grad = B3.GRAD, tone = c => new T.MeshToonMaterial({ color: c, emissive: 0x141000, gradientMap: grad }), M = [tone(0x9c8420), tone(0x54450c), tone(0x7d6a16)], G = [lump(.36, .66, 1), lump(.5, .24, 4), new T.CylinderGeometry(.045, .11, 1, 7, 1, true).translate(0, .5, 0)];
    kit = { b: B3, A: null, B: null }; for (const w of ['A', 'B']) { const g = new T.Group(); g.visible = false; const F = []; for (let i = 0; i < 4; i++) { const s = G.map((x, j) => { const o = new T.Mesh(x, M[j]); o.renderOrder = 3;   /* 가려진 로봇의 빗금(renderOrder 1)이 덩어리 위에 생기지 않게 나중에 그림 */ o.castShadow = false; o.layers.enableAll(); g.add(o); return o; }); s[0].rotation.y = i * 1.7; s[1].rotation.y = i * 2.3; F.push({ s, p: V(0, 0, 0), on: false }); } B3.scene.add(g); kit[w] = { g, F, k: 0 }; }
  }
  const v = V(0, 0, 0), up = V(0, 1, 0), d = V(0, 0, 0), HALF = [[-.55, .42], [.55, -.42], [.55, .42], [-.55, -.42]];
  /* 발 자리: 관절 이름(ankle_)이 있으면 그 자리, 없으면(캐터필러) 차체 둘레 네 곳 */
  function feet(R) {
    if (R.csFeet && R.csRoot === R.mirror) return R.csFeet; const L = []; R.mirror.traverse(o => { if (/^ankle_/.test(o.name)) L.push(o); }); R.csRoot = R.mirror; return R.csFeet = L.slice(0, 4);
  }
  function foot(R, i, out) { const L = feet(R); if (L.length) { if (!L[i]) return false; let o = L[i]; for (; o; o = o.parent) if (o === R.mirror) break; if (!o) return false; L[i].getWorldPosition(out); } else { const a = R.mirror.rotation.y, [x, z] = HALF[i]; out.set(x * Math.cos(a) + z * Math.sin(a), .14, z * Math.cos(a) - x * Math.sin(a)).add(R.mirror.position); } return true; }

  window.CHEMST = {
    CFG, list, prep, get kit() { return kit; },
    tick(B3, dt) {
      if (!kit || kit.b !== B3 || !B3.S) return;
      for (const w of ['A', 'B']) {
        const K = kit[w], B = B3.S[w], R = B3.R[w], on = B && !B.dead && !R.dead3 && B.t.stick > 0 && !B3.cine; if (!on && K.k <= 0) { if (K.g.visible) K.g.visible = false; continue; }
        const was = K.k; K.k = Math.max(0, Math.min(1, K.k + (on ? dt * 5 : -dt * 2.5))); if (B3.cine || R.dead3) K.k = 0; K.g.visible = K.k > 0; if (!K.g.visible) continue;
        K.F.forEach((f, i) => {
          const ok = foot(R, i, v); for (const o of f.s) o.visible = ok; if (!ok) return; const y = Math.max(.1, v.y), k = K.k;
          if (was <= 0) f.p.set(v.x, 0, v.z); f.p.x += (v.x - f.p.x) * Math.min(1, dt * CFG.lag); f.p.z += (v.z - f.p.z) * Math.min(1, dt * CFG.lag);
          f.s[0].position.set(v.x, y - CFG.sink, v.z); f.s[0].scale.setScalar(k); f.s[1].position.set(f.p.x, .015, f.p.z); f.s[1].scale.set(k * 1.15, k, k * 1.15);
          d.set(v.x - f.p.x, y - .06, v.z - f.p.z); const len = d.length(); f.s[2].visible = len > .1 && len < CFG.pull * 3; f.s[2].position.set(f.p.x, .03, f.p.z); f.s[2].quaternion.setFromUnitVectors(up, d.divideScalar(len || 1)); const thin = k * Math.max(.35, 1.5 - len * 1.1); f.s[2].scale.set(thin, len, thin);
        });
      }
    },
    /** 떠오르는 숫자가 피해 갈 자리를 boxes에 넣음 */
    boxes(b, scr, W, out) { for (const w of ['A', 'B']) { const L = show(b, w); if (!L.length) continue; const R = b.R[w], [x, y] = scr(R.mirror.position.clone().setY((R.ey || 0) + .4 + 3.3 * (R.hk || 1))); out.push(at(b, w, x, y, W, L.length)); } },
    draw(g, b, scr, W) {
      for (const w of ['A', 'B']) {
        const L = show(b, w); if (!L.length) continue; const R = b.R[w], [x, y, ok] = scr(R.mirror.position.clone().setY((R.ey || 0) + .4 + 3.3 * (R.hk || 1))); if (ok === false) continue; const q = at(b, w, x, y, W, L.length); g.save(); g.textBaseline = 'alphabetic';
        L.forEach(([n, c, s, k], i) => {
          const y0 = q.y0 + i * (CFG.h + 3); g.fillStyle = 'rgba(8,14,22,.86)'; g.fillRect(q.x0, y0, CFG.w, CFG.h); g.fillStyle = c; g.fillRect(q.x0, y0, 3, CFG.h); if (s > 0) g.fillRect(q.x0 + 3, y0 + CFG.h - 2, (CFG.w - 3) * Math.min(1, k), 2);
          g.font = '600 12px "IBM Plex Sans KR",sans-serif'; g.textAlign = 'left'; g.fillText(n, q.x0 + 8, y0 + 13); if (s > 0) { g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(Math.ceil(s) + '초', q.x1 - 5, y0 + 13); }
        }); g.restore();
      }
    } };
})();
