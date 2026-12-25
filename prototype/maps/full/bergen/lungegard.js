// 베르겐 7 "갈고리": 릴레 룽에고르 호수와 음악당(정예). 새벽, 안개. 2026-12-25 베르겐 작업본부
//   배경(-z)은 남동쪽: 여덟모 호수와 분수, 오른쪽 미술관 줄, 멀리 울리켄. 음악당(1888, 지름 8.1m)은 실제 자리이고 부서지지 않음
//   실제 호수는 싸움터 위쪽 끝(z=-75)부터라 물에 빠질 일은 없음
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX } from './kit.js';
import { ulrikenMast } from './landmarks.js';
const KIOSK = [12, 6.2, 8], HEAP = [8, 2.4, 5];
const OBJ = [['pavilion', '음악당', 48, 36, 0, [9.2, 10.6, 9.2], 9999, .75, false], ['wshed', '공원 매점 가게', -42, -30, 0, KIOSK, 380, 1], ['wshed', '공원 매점 가게', 40, -34, 0, KIOSK, 380, 1], ['cbox', '짐 상자 더미', -44, 30, 0, [5, 5.2, 12.4], 520, 1], ['cbox', '짐 상자 더미', 2, -46, 0, [12.4, 5.2, 5], 520, 1],
  ['truck', '부서진 작업차', -14, -14, .5, [9, 3.6, 2.8], 220, .85], ['truck', '부서진 작업차', 16, 18, .4, [9, 3.6, 2.8], 220, .85], ['swall', '돌 더미', 16, -16, .2, HEAP, 300, .75], ['swall', '돌 더미', -16, 14, .2, HEAP, 300, .75], ['spruce', '공원 나무', -20, 46, 0, [3, 13, 3], 160, .5], ['spruce', '공원 나무', 20, 46, 0, [3, 13, 3], 160, .5], ['spruce', '공원 나무', -48, 0, 0, [3, 13, 3], 160, .5], ['spruce', '공원 나무', 48, 0, 0, [3, 13, 3], 160, .5]];
async function build(ctx) { const wx = WX.안개, D = await loadData('lungegard'), P = makePlaceKit(ctx, { seed: 701, gnd: [.66, .7, .74] }), B = makeBergenKit(ctx, P, D, { seed: 702, haze: wx.haze, hazeAt: 5200, dim: wx.dim * .9, lit: .14 }), { X, L, q } = P;
  B.land(); B.sea({ deep: 0x3c4c56, mid: 0x5c6e78, sky: 0xb4c0c6, glintK: .15 }); await ctx.br(); B.quay({ tyre: 0 }); B.town(); await ctx.br(); B.far(); B.forest({ n: 500, minY: 40, r0: 260 }); await ctx.br();
  // 호수 가운데 큰 분수: 물줄기와 물안개 고리
  const [fx, fz] = [6, -165], wy = D.sy; X.cyl(5, 5, .8, fx, wy - .2, fz, [.55, .55, .53], 12); for (let i = 0; i < 12; i++) { const a = i * .5236; P.tube([0, .3, .6, .85, 1].map(t => [fx + Math.cos(a) * t * 7, wy + 1 + 11 * (4 * t * (1 - t)) * .62, fz + Math.sin(a) * t * 7]), .14, [.86, .92, .95], 4); } P.tube([[fx, wy, fz], [fx, wy + 14, fz]], .3, [.88, .93, .96], 5);
  // 울리켄 꼭대기 송신탑(실제 방향, 당겨 그린 산 위)
  { const x = -774, z = -3215, r = Math.hypot(x, z), k = B.pull(r); ulrikenMast(P, B, x * k, z * k, 604 * k, { k, dim: 1, far: 1 }); }
  P.floor('granite', -70, 70, -72, 66, { y: 0, tile: 5, col: [.72, .72, .7] }); for (const [a, b, c, d] of [[-66, -36, 8, 62], [28, 66, 14, 58], [-66, -30, -60, -8], [28, 66, -60, -6]]) P.floor('grass', a, b, c, d, { y: .03, col: [.72, .8, .62] }); P.pad('paver', Array.from({ length: 24 }, (_, i) => [48 + Math.cos(i * .2618) * 9, 36 + Math.sin(i * .2618) * 9]), { y: .05 });
  for (let x = -62; x < 66; x += 31) { X.box(.16, 5, .16, x, 0, -69, 'plain', [.1, .12, .12]); L.box(.5, .7, .5, x, 5, -69, 'plain', [1, .86, .6]); } for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; P.tree(s * (72 + q() * 14), (q() - .5) * 120, 9 + q() * 5, { leaf: 'maple', n: 90 }); }
  await B.finish(); await P.finish(); }
export default stage('안개', { OBJ, A: [-8, 32], B: [6, -32], build });
