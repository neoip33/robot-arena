// 베르겐 4 "흰 집 골목": 노르네스 비탈의 불막이 빈터(알멘닝). 아침, 안개. 2026-12-25 베르겐 작업본부
//   배경은 물 건너 브뤼겐 줄(실제 거리 약 350m)과 플뢰이엔. 둘레 집·물가는 nordnes.json. 실제 빈터 폭은 20~40m 이고, 싸움터 128m 에 맞춰 넓히면서 흰 나무집 여섯 채를 엄폐물로 남김
import { putGlb } from './glb.js';
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX, SZ, SLATE, TILE } from './kit.js';
import { bryggen } from './landmarks.js';
const H1 = [9, 10, 12], H2 = [13, 9.4, 9], LOW = [12, 6.2, 8], WALL = [12, 2.6, 1.6];
const OBJ = [['bhouse', '흰 나무집', -46, -34, 0, H1, 460, 1], ['bhouse', '흰 나무집', -46, -4, 0, H1, 460, 1], ['bhouse', '노란 나무집', -44, 28, 0, H2, 460, 1], ['bhouse', '흰 나무집', 46, -28, 0, H1, 460, 1], ['bhouse', '붉은 나무집', 44, 4, 0, H2, 460, 1], ['bhouse', '흰 나무집', 46, 38, 0, H1, 460, 1],
  ['wshed', '낮은 집 가게', -16, -38, 0, LOW, 380, 1], ['wshed', '낮은 집 가게', 14, 36, 0, LOW, 380, 1], ['swall', '계단 돌담', 14, -22, 0, WALL, 300, .65], ['swall', '계단 돌담', -14, 16, 0, WALL, 300, .65], ['swall', '돌담 모서리', 16, 8, 1.2, [9, 2.6, 1.6], 300, .65], ['car', '멈춘 승용차', -18, -8, .4, SZ.car, 80, .45], ['car', '멈춘 승용차', -14, 44, 1.2, SZ.car, 80, .45]];
async function build(ctx) { const wx = WX.안개, D = await loadData('nordnes'), P = makePlaceKit(ctx, { seed: 401, gnd: [.74, .75, .76] }), B = makeBergenKit(ctx, P, D, { seed: 402, haze: wx.haze, hazeAt: wx.hazeAt, dim: wx.dim, lit: .06 }), { X, L } = P, W = [1, .99, .95];
  B.land(); B.sea({ deep: 0x4a585e, mid: 0x6c7a80, sky: 0xb4bcbe, glintK: .1 }); await ctx.br(); B.quay(); B.town({ skip: (x, z) => z < -350 && z > -390 && x > -112 && x < 40, style: (x, z, k) => k === 'g' && Math.hypot(x, z) < 210 ? { col: W.map(v => v * wx.dim * (.94 + P.q() * .08)) } : k === 'p' && z < -84 && z > -165 && x > -40 && x < 60 ? { h: 9 } : null }); await ctx.br(); B.far(); B.forest({ n: 300, minY: 40, r0: 300 }); await ctx.br();
  if (!await putGlb(ctx, ctx.groups.buildings, 'bryggen', { x: -45, z: -353, y: D.sy + 1.6, dim: .94, lit: .8 })) bryggen(ctx, P, B, { o: [-45, -353], dim: .94, y: D.sy + 1.6, lit: .12 });
  // 돌 포장 내리막길과 양쪽 풀밭, 판석 보도
  P.floor('grass', -70, 70, -66, 66, { y: 0, col: [.8, .84, .72] }); P.floor('granite', -26, 28, -66, 66, { y: .03, tile: 5, col: [.7, .7, .7] }); for (const x of [-26, 28]) X.box(.5, .22, 132, x, 0, 0, 'conc', [.66, .65, .62], { back: 1 }); P.floor('paver', -58, -28, -66, 66, { y: .02, col: [.8, .8, .78] }); P.floor('paver', 34, 58, -66, 66, { y: .02, col: [.8, .8, .78] });
  for (const [x, z] of [[-29, -50], [31, -46], [-29, 6], [31, 22], [-29, 54]]) { X.box(.16, 5, .16, x, 0, z, 'plain', [.1, .12, .12]); L.box(.5, .7, .5, x, 5, z, 'plain', [1, .84, .56]); } for (const x of [-60, -20, 20, 60]) { X.box(.1, 1.1, 1, x, 0, -64, 'plain', [.2, .2, .2]); X.box(40, .08, .08, x + 20, 1, -64, 'plain', [.2, .2, .2]); }
  await B.finish(); await P.finish(); }
export default stage('안개', { OBJ, A: [2, 52], B: [0, -52], build });
