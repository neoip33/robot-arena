// 옥상과 건물 옆면 꾸밈(2026-12-23, 윤호 기준 그림: 높은 곳에서 비스듬히 내려다보면 옥상이 보임).
// war-city.js 의 buildStage 가 옥상 설비를 놓는 자리에서 한 번 부름. 같은 덩어리(G)에 삼각형만 더하므로 그리기 횟수는 늘지 않음.
//   roofExtras(G, { W, D, H, GH, FH, side, up, gone, h3, seed })   up(x, z) = 그 자리 지붕이 남아 있는지, gone(x, y, z) = 그 자리가 부서졌는지
const PIPE = [.2, .23, .28], WOOD = [.42, .33, .25], JAR = [.34, .2, .15];
export function roofExtras(G, o) {
  const { W, D, H, GH, FH, side, up, gone, h3, seed } = o, r = k => h3(k, 7.3, 2.1), kind = Math.floor(r(1) * 5), box = (w, h, d, x, y, z, c, e, n = 'plain') => G.box(w, h, d, x, y, z, n, c, e);
  // 난간: 앞과 양옆 담 위로 둘러진 파이프. 부서진 칸은 건너뜀
  const rail = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.6)), al = Math.abs(x1 - x0) > .1; for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u; if (!up(x * .92, z * .9)) continue; const s = L / n; for (const y of [.42, .85]) box(al ? s : .07, .07, al ? .07 : s, x, H + .95 + y, z, PIPE); box(.08, .9, .08, x - (al ? s / 2 : 0), H + .95, z - (al ? 0 : s / 2), PIPE); } };
  if (r(2) < .62) { const x = W / 2 - .1, z = D / 2 - .1; rail(-x, z, x, z); rail(-x, z, -x, -z); rail(x, z, x, -z); }
  // 초록 방수 칠: 서울 낮은 건물 옥상의 흔한 모습. 어둡고 바랜 색
  if (kind < 2) for (let x = -W / 2 + 1.6; x < W / 2; x += 3.2) for (let z = -D / 2 + 1.6; z < D / 2; z += 3.2) if (up(x, z) && up(x + 1.4, z) && up(x - 1.4, z)) { const k = .8 + h3(x, 1, z) * .35; G.quad([x - 1.5, H + .03, z + 1.5], [x + 1.5, H + .03, z + 1.5], [x + 1.5, H + .03, z - 1.5], [x - 1.5, H + .03, z - 1.5], 'roof', undefined, (o.green || [.34, .62, .44]).map(v => v * k)); }
  const fx = side * W * .12, fz = D * .08;
  if (kind === 0 && up(fx, fz)) { // 빨랫줄
    for (const s of [-1, 1]) box(.09, 2.1, .09, fx + s * 2.1, H, fz, PIPE); for (const z of [-.25, .25]) box(4.2, .03, .03, fx, H + 2, fz + z, [.5, .5, .5]); [[-1.4, .95, [.62, .6, .55]], [-.35, .8, [.5, .3, .27]], [.75, 1.1, [.36, .44, .52]], [1.6, .5, [.6, .56, .44]]].forEach(([x, w, c], i) => box(w, .9 + r(i + 20) * .5, .04, fx + x, H + .75, fz + (i % 2 ? .25 : -.25), c));
  } else if (kind === 1 && up(fx, fz)) { // 평상과 장독
    box(2.4, .4, 1.7, fx, H + .1, fz, WOOD, undefined, 'pn0'); for (let i = 0; i < 6; i++) { const s = .7 + r(i + 30) * .5; G.cyl(.3 * s, .24 * s, .75 * s, fx - side * (2.1 + (i % 3) * .75), H, fz - .5 + Math.floor(i / 3) * .8, JAR, 8); }
  } else if (kind === 2 && up(0, D * .2) && W > 9) { // 옥상 광고판 뼈대: 불 꺼지고 찢어진 판
    const z = D / 2 - 1.1, w = W * .55; for (const s of [-1, 0, 1]) { box(.14, 4.3, .14, s * w / 2, H, z, PIPE); box(.1, 3.6, .1, s * w / 2, H, z - 1, PIPE, { rx: -.32 }); } for (let i = 0; i < 4; i++) if (r(i + 40) < .8) box(w / 4 - .06, 2.5, .1, -w / 2 + (i + .5) * w / 4, H + 1.6, z + .1, [.34, .33, .33], { rz: (r(i + 50) - .5) * .08 }, 'pn' + i % 3); for (const y of [1.5, 4.1]) box(w, .1, .1, 0, H + y, z, PIPE);
  } else if (up(fx, fz)) { // 환기 덕트와 배기구
    box(3.2, .55, .6, fx, H + .35, fz, [.5, .52, .55], undefined, 'pn1'); box(.6, .55, 2, fx + side * 1.4, H + .35, fz - 1, [.5, .52, .55], undefined, 'pn0'); for (const s of [-1, 1]) { G.cyl(.24, .24, 1.3, fx + s, H + .9, fz, [.42, .44, .48], 8); G.cyl(.4, .12, .3, fx + s, H + 2.2, fz, [.36, .38, .42], 8); }
  }
  // 위성 접시
  if (r(6) < .55 && up(-side * W * .3, D * .3)) { const x = -side * W * .3, z = D / 2 - 1; box(.07, 1.3, .07, x, H, z, PIPE); G.cyl(.5, .5, .08, x, H + 1.45, z + .1, [.62, .63, .64], 10, { axis: 'z' }); }
  // 옆벽 철제 비상계단: 층마다 지그재그
  if (r(8) < .5 && D > 6 && H > GH + FH) { const s = r(9) < .5 ? -1 : 1, x = s * (W / 2 + .62), L = 4, z0 = -.2; for (let f = 0; f < Math.round((H - GH) / FH); f++) { const y = GH + f * FH, d = f % 2 ? 1 : -1, a = Math.atan2(FH, L); if (gone(s * W / 2, y + FH / 2, z0)) break;
      box(1.15, .09, 1.2, x, y - .05, z0 - d * (L / 2 + .55), PIPE); box(.95, .1, Math.hypot(L, FH), x, y + FH / 2 - .05, z0, [.26, .29, .34], { rx: -d * a }); for (const e of [.45, .95]) box(.05, .05, Math.hypot(L, FH), x + s * .5, y + FH / 2 + e, z0, PIPE, { rx: -d * a }); for (let i = 0; i < 4; i++) { const u = (i + .5) / 4 - .5; box(.05, 1, .05, x + s * .5, y + FH / 2 + d * u * FH, z0 + d * u * L, PIPE); } for (const e of [0, .95]) box(.05, .05, 1.2, x + s * .55, y + e, z0 - d * (L / 2 + .55), PIPE); } }
}
