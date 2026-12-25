// 베르겐 5 "반장의 광장": 토르알멘닝겐과 선원 기념비(중간 보스). 낮, 비. 2026-12-25 베르겐 작업본부
//   배경(-z)은 북동쪽 플뢰이엔 비탈, 등 뒤(+z)는 순트 건물 탑. 기념비(받침 9.6m, 부서지지 않음)는 실제 자리. 실제 광장 폭은 약 45m 이고, 싸움터에 맞춰 양쪽 상가 줄을 밖으로 밀어 128m 로 넓힘
//   상가 색: 산 쪽을 볼 때 양쪽에 분홍 건물이 마주 보고 왼쪽에 노란 건물, 기념비 뒤 오른쪽은 가파른 초록 구리 지붕의 회색 석조(사진 확인)
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX, SZ, SLATE, TILE } from './kit.js';
const ARC = [16, 6.2, 8], HEAP = [9, 2.4, 6], MON = [9.6, 7.1, 9.6];
const OBJ = [['monument', '선원 기념비', 0, 0, 0, MON, 9999, 1, false], ['wshed', '깨진 유리 회랑 가게', -44, -26, 0, ARC, 420, 1], ['wshed', '깨진 유리 회랑 가게', 44, 26, 0, ARC, 420, 1], ['wshed', '깨진 유리 회랑 가게', 42, -40, 0, ARC, 420, 1], ['wshed', '깨진 유리 회랑 가게', -42, 42, 0, ARC, 420, 1],
  ['swall', '무너진 상가 잔해', -20, -44, .2, HEAP, 300, .75], ['swall', '무너진 상가 잔해', 20, 46, .2, HEAP, 300, .75], ['cbox', '짐 상자', -46, 6, 0, [12.4, 2.6, 2.6], 260, .85], ['cbox', '짐 상자', 46, -8, 0, [12.4, 2.6, 2.6], 260, .85], ['jersey', '방호벽', -22, 18, .5, SZ.jersey, 80, .35], ['jersey', '방호벽', 22, -18, .5, SZ.jersey, 80, .35], ['citybus', '멈춘 시내버스', 10, -42, .1, SZ.bus, 240, .85]];
async function build(ctx) { const wx = WX.낮비, D = await loadData('torgal'), P = makePlaceKit(ctx, { seed: 501, gnd: [.6, .61, .62] }), B = makeBergenKit(ctx, P, D, { seed: 502, haze: wx.haze, hazeAt: wx.hazeAt, dim: wx.dim, lit: .08 }), { X, L } = P, k = c => c.map(v => v * wx.dim);
  B.land(); B.sea(); await ctx.br(); B.quay(); B.town({ skip: (x, z) => Math.abs(x) < 92 && z > -64 && z < 100 || (Math.abs(x) < 34 && z < 0 && z > -170) }); await ctx.br(); B.far(); B.forest({ n: 900, minY: 60, r0: 220 }); await ctx.br();
  // 양쪽 상가 줄(4~5층, 처마 19.5m): 색 차례만 사진대로, 폭은 추정. 1층 유리 진열창
  const PK = [.92, .66, .6], BG = [.9, .84, .72], YE = [.94, .8, .44], GR = [.66, .66, .63], row = (s, cols) => cols.forEach(([c, h, rf], i) => { const z0 = -66 + i * 23, a = s * 68, b = s * 88; B.block({ p: [[a, z0], [b, z0], [b, z0 + 22.8], [a, z0 + 22.8]], h, band: 'stone', col: k(c), roof: k(rf || SLATE), rise: rf ? 7 : 3, down: 1, lit: .1 }); for (let j = 0; j < 4; j++) X.box(.14, 3.2, 4.6, a - s * .08, .4, z0 + 2.9 + j * 5.7, 'plain', [.09, .13, .16], { back: 1 }); X.box(2.2, .2, 22, a - s * 1.1, 4.1, z0 + 11.4, 'plain', [.2, .22, .23], { back: 1, under: 1 }); });
  row(-1, [[BG, 19], [PK, 20], [YE, 18.5], [BG, 19.5], [PK, 19], [BG, 20]]); row(1, [[GR, 21, [.36, .56, .46]], [PK, 19.5], [BG, 19], [BG, 20], [PK, 18.5], [BG, 19.5]]);
  // 순트 건물(1938): 6층 가로 창띠와 모서리 40m 탑, 꼭대기 메르쿠리우스 상
  B.block({ p: [[-34, 84], [30, 84], [30, 112], [-34, 112]], h: 22.4, band: 'stone', col: k([.95, .92, .84]), rise: 0, lit: .1 }); for (let f = 0; f < 6; f++) X.box(64.4, 1.7, .3, -2, 1.4 + f * 3.5, 83.9, 'plain', [.1, .14, .17], { back: 1 }); X.box(4.4, 40, 4.4, 27, 0, 86, 'conc', k([.93, .9, .82]), { back: 1 }); X.box(5, .5, 5, 27, 40, 86, 'conc', k([.93, .9, .82]), { back: 1 }); X.cyl(.5, .3, 3.5, 27, 41, 86, [.2, .42, .38], 8);
  P.floor('granite', -68, 68, -66, 84, { y: 0, tile: 6, col: [.5, .52, .54] }); for (const x of [-48, -24, 24, 48]) P.floor('granite', x - .8, x + .8, -66, 84, { y: .03, col: 1 }); for (let z = -60; z < 84; z += 24) P.floor('granite', -68, 68, z - .6, z + .6, { y: .03, col: 1 }); P.floor('asphalt', -34, 34, -170, -66, { y: .02 });
  for (const s of [-1, 1]) for (let z = -54; z < 60; z += 27) { X.box(.18, 6, .18, s * 64, 0, z, 'plain', [.08, .1, .1]); L.box(.6, .7, .6, s * 64, 6, z, 'plain', [1, .9, .7]); }
  await B.finish(); await P.finish(); }
export default stage('낮비', { OBJ, A: [-20, 32], B: [18, -30], build });
