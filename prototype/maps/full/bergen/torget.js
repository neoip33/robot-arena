// 베르겐 9 "비어 있는 어시장": 토르게트(중간 보스). 저녁, 비. 2026-12-25 베르겐 작업본부
//   배경(-z)은 북쪽 보겐 항구: 오른쪽 물 건너 브뤼겐 줄과 플뢰이엔 비탈, 가운데 자카리아스 부두, 오른쪽 계단 박공 쇠고기 장터
//   어시장 건물(마트할렌)은 실제 자리(-53, -49)가 싸움터 안이라 약 40m 왼쪽 뒤로 물려 세움
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX, TILE } from './kit.js';
import { putGlb } from './glb.js';
import { bryggen, mathallen, kjott } from './landmarks.js';
const ST = [14, 4.2, 3.6], KIO = [12, 6.2, 8];
const OBJ = [...[[-36, -40], [-13, -40], [30, 24], [30, 46]].map(([x, z]) => ['stall', '생선 천막 줄', x, z, 0, ST, 90, .4]), ['stall', '생선 천막 줄', -36, 20, 0, ST, 90, .4], ['stall', '생선 천막 줄', -36, 44, 0, ST, 90, .4],
  ['wshed', '물가의 붉은 집 창고', 36, -40, 0, KIO, 400, 1], ['wshed', '유리 베란다 가게', -46, -10, 0, KIO, 400, 1], ['wshed', '유리 베란다 가게', 46, 0, 0, KIO, 400, 1], ['truck', '부서진 냉동차', -12, -14, .5, [9, 3.6, 2.8], 220, .85], ['truck', '부서진 냉동차', 12, 6, .5, [9, 3.6, 2.8], 220, .85], ['fishbox', '생선 상자 더미', 12, -24, .1, [6.4, 2.4, 2.8], 90, .55], ['fishbox', '생선 상자 더미', -14, 12, .1, [6.4, 2.4, 2.8], 90, .55], ['dolphin', '검은 말뚝 묶음', 10, -49, 0, [3, 6, 3], 9999, .9, false], ['swall', '무너진 상가 잔해', 0, 44, .2, [9, 2.4, 5], 300, .75]];
async function build(ctx) { const wx = WX.저녁비, D = await loadData('torget'), P = makePlaceKit(ctx, { seed: 901, gnd: [.6, .6, .62] }), B = makeBergenKit(ctx, P, D, { seed: 902, haze: wx.haze, hazeAt: wx.hazeAt, dim: wx.dim, lit: .16 }), { X, L } = P;
  B.land(); B.sea({ deep: 0x0c1218, mid: 0x1c2832, sky: 0x5a606c, glint: 0xc09070, glintK: .12 }); await ctx.br(); B.quay(); const A = Math.atan2(60.1, 44.8), u = [Math.cos(A), Math.sin(A)]; B.town({ skip: (x, z) => { const dx = x + 26.6, dz = z + 343, s = dx * u[0] + dz * u[1], t = dx * u[1] - dz * u[0]; return s > -76 && s < 76 && t > -4 && t < 42 || Math.hypot(x - 28, z + 107) < 20 || Math.hypot(x - 136, z + 149) < 16; } }); await ctx.br(); B.far(); B.forest({ n: 500, minY: 60, r0: 260 }); await ctx.br();
  const bg = ctx.groups.buildings, night = { dim: .74, lit: 1 };
  if (!await putGlb(ctx, bg, 'bryggen', { x: -26.6, z: -343, a: A, ...night })) bryggen(ctx, P, B, { o: [-26.6, -343], a: A, dim: .8, lit: .35 }); if (!await putGlb(ctx, bg, 'mathallen', { x: -86, z: -80, a: .852, ...night })) mathallen(P, B, -82, -78, 0, { l: 48, d: 18, a: .72, dim: .72 }); if (!await putGlb(ctx, bg, 'kjott', { x: 136, z: -149, a: -.539, ...night })) kjott(P, B, 136, -149, 0, { a: 2.7, dim: .7 });
  // 자카리아스 부두: 나란한 박공 네 채(색·박공 수는 추정)와 앞 유리 베란다
  if (!await putGlb(ctx, bg, 'zacharias', { x: 28, z: -107, a: .686, ...night })) { const a = .56, c = Math.cos(a), s = Math.sin(a), at = (p, v) => [28 + p * c - v * s, -107 + p * s + v * c]; [[1, .98, .92], [.6, .2, .14], [.86, .58, .22], [1, .98, .92]].forEach((col, i) => { const [x, z] = at(-18.6 + i * 12.6, 0); B.house({ x, z, w: 12.4, l: 30, an: a + Math.PI / 2, h: 9.2, col: col.map(v => v * .72), roof: TILE.map(v => v * wx.dim), band: 'wharf', chim: 0, pitch: .9, lit: .25 }); }); const [x, z] = at(0, 17); X.box(48, 3.2, 3, x, 0, z, 'plain', [.1, .13, .15], { ry: -a, back: 1 }); L.box(46, 1.4, .1, ...[at(0, 18.6)].flatMap(p => [p[0], .9, p[1]]), 'plain', [.9, .66, .38], { ry: -a, back: 1 }); }
  P.floor('granite', -70, 70, -62, 66, { y: 0, tile: 5, col: [.7, .7, .7] }); P.floor('asphalt', -70, 70, 56, 66, { y: .02 }); for (const z of [-52, 34]) P.floor('paver', -66, 66, z - 1, z + 1, { y: .03 }); X.box(140, 1.8, .6, 0, -1.8, -62, 'conc', [.4, .39, .37], { back: 1 }); X.box(140, .3, .7, 0, 0, -62, 'conc', [.5, .49, .46], { back: 1 });
  for (let x = -58; x < 66; x += 29) { X.box(.16, 6, .16, x, 0, -59, 'plain', [.1, .1, .1]); L.box(.5, .7, .5, x, 6, -59, 'plain', [1, .78, .46]); } for (let x = -60; x < 62; x += 10) X.cyl(.26, .32, .7, x, 0, -60.6, [.08, .08, .09], 8);
  await B.finish(); await P.finish(); }
export default stage('저녁비', { OBJ, A: [0, 28], B: [8, -36], build });
