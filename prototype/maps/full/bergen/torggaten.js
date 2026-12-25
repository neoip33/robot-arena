// 베르겐 6 "젖은 언덕길": 베스트레 토르가텐과 요한 교회. 밤, 비. 2026-12-25 베르겐 작업본부
//   배경(-z)은 남서쪽 언덕 위 요한 교회(높이 61m, 실제 자리·땅 높이 약 +20m)로 오르는 돌계단. 계산하는 바닥은 평평하고 비탈과 계단은 배경에만 있음
//   실제 길 폭은 약 26m. 싸움터에 맞춰 양쪽 집 줄을 밖으로 밀고, 길가 집 몇 채를 엄폐물로 남겨 가운데 길과 옆 골목 둘을 만듦
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX, SZ } from './kit.js';
import { johannes } from './landmarks.js';
import { putGlb } from './glb.js';
const H = [13, 13, 14], LOW = [14, 6.2, 9], WALL = [11, 2.6, 1.6];
const OBJ = [['bhouse', '흰 나무집', -34, -40, 0, H, 620, 1], ['bhouse', '황토 나무집', -34, 6, 0, H, 620, 1], ['bhouse', '붉은 나무집', 34, -10, 0, H, 620, 1], ['bhouse', '흰 나무집', 34, 38, 0, H, 620, 1], ['wshed', '1층 가게', 34, -42, 0, LOW, 400, 1], ['wshed', '1층 가게', -34, 42, 0, LOW, 400, 1],
  ['swall', '계단참 돌담', -6, -34, 0, WALL, 300, .65], ['swall', '계단참 돌담', 8, 30, 0, WALL, 300, .65], ['swall', '무너진 집 잔해', 4, -10, .4, [8, 2.4, 5], 300, .75], ['car', '멈춘 승용차', -8, 12, .5, SZ.car, 80, .45], ['van', '멈춘 짐차', 10, 8, 1.3, SZ.van, 90, .5], ['jersey', '방호벽', -16, 28, .2, SZ.jersey, 80, .35]];
async function build(ctx) { const wx = WX.밤비, D = await loadData('torggaten'), P = makePlaceKit(ctx, { seed: 601, gnd: [.44, .46, .5] }), B = makeBergenKit(ctx, P, D, { seed: 602, haze: wx.haze, hazeAt: wx.hazeAt, dim: wx.dim, lit: .16 }), { X, L } = P, G = B.G;
  B.land(); B.sea({ deep: 0x05090d, mid: 0x0c161e, sky: 0x22303a }); await ctx.br(); B.town({ skip: (x, z) => Math.abs(x) < 25 && z < -60 && z > -190 || Math.hypot(x, z + 150) < 30 }); await ctx.br(); B.far(); await ctx.br();
  // 요한 교회: 줄 끝 언덕 위. 앞면 조명
  const cy = G(0, -141); if (!await putGlb(ctx, ctx.groups.buildings, 'johannes', { x: 0, y: cy - .3, z: -152, a: Math.PI / 2, dim: .64, lit: .9 })) johannes(P, B, 0, -152, cy - .3, { a: Math.PI / 2, dim: .62 }); for (const x of [-9, 9]) L.box(1, .4, 1, x, cy + .3, -132, 'plain', [1, .86, .6]);
  // 돌계단 두 줄과 가운데 풀 단
  let z = -67; const st = (cy - .2) / 60; for (let i = 0; i < 60; i++) { const y = (i + 1) * st; for (const x of [-6.2, 6.2]) X.box(5.2, .7, 1.06, x, y - .7, z - i, 'plain', i % 2 ? [.34, .34, .34] : [.27, .27, .28], { back: 1 }); X.box(6.6, .7, 1.06, 0, y - .5, z - i, 'plain', [.12, .17, .1], { back: 1 }); for (const x of [-10.6, 10.6]) X.box(3, .9, 1.06, x, y - .3, z - i, 'plain', [.2, .2, .2], { back: 1 }); if (i % 12 === 5) for (const x of [-9.2, 9.2]) { X.box(.14, 4, .14, x, y, z - i, 'plain', [.08, .1, .1]); L.box(.5, .6, .5, x, y + 4, z - i, 'plain', [1, .78, .46]); } }
  P.floor('asphalt', -70, 70, -66, 66, { y: 0 }); P.floor('granite', -12, 14, -66, 66, { y: .03, tile: 4, col: .9 }); for (const s of [-12, 14]) X.box(.4, .2, 132, s, 0, 0, 'conc', [.3, .3, .3], { back: 1 }); for (const x of [-20, 21]) P.floor('paver', x - 6, x + 6, -66, 66, { y: .02 });
  for (const x of [-13.4, 15.4]) for (let v = -54; v < 60; v += 27) { X.box(.16, 6, .16, x, 0, v, 'plain', [.08, .1, .1]); L.box(.5, .7, .5, x, 6, v, 'plain', [1, .78, .46]); }
  await B.finish(); await P.finish(); }
export default stage('밤비', { OBJ, A: [0, 40], B: [2, -48], build });
