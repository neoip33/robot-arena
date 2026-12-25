// 베르겐 2 "다리 밑 물가": 푸데피오르 다리와 담스고르. 낮, 비. 2026-12-25 베르겐 작업본부
//   실제 다리 선(나란한 콘크리트 아치 둘, 긴 경간 150m, 가운데 높이 31m)이 싸움터 오른쪽 위를 지나감. 물 건너는 담스고르 물가와 뢰브스타켄 산, 14층 나무 아파트(높이 51m)
//   둘레 건물·물가는 puddefjord.json. 창고와 짐 상자 자리는 지어냄. 상판 높이는 싸움터 위에서 약 15~22m
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX, SZ, SLATE, TILE } from './kit.js';
import { twinBridge } from './landmarks.js';
const AX = [[-32, -175, 1.228], [-25, -196, 1.228]].map(([x, z, a]) => [x, z, a]), SHED = [15, 6.4, 11], BOX = [12.4, 5.2, 5], LOW = [12.4, 2.6, 2.6], PIER = [8.4, 16, 2.2], RUB = [6, 2.2, 5];
const onAxis = (s, k = 0) => [AX[k][0] + Math.cos(1.228) * s, AX[k][1] + Math.sin(1.228) * s], PS = [[135, 0], [159, 0], [183, 0], [207, 0]];
const OBJ = [...PS.map(([s]) => { const p = onAxis(s); return ['bpier', '다리 기둥', +(p[0] + 4).toFixed(1), +p[1].toFixed(1), -1.228 + Math.PI / 2, PIER, 9999, .9, false]; }),
  ['wshed', '물가 나무 창고', -44, -32, 0, SHED, 420, 1], ['wshed', '물가 나무 창고', -40, 38, 0, SHED, 420, 1], ['cbox', '짐 상자 더미', -8, -42, 0, BOX, 520, 1], ['cbox', '짐 상자 더미', 4, 42, 0, BOX, 520, 1], ['cbox', '짐 상자', 14, 2, 0, LOW, 260, .85], ['cbox', '짐 상자', -26, 6, 0, LOW, 260, .85], ['swall', '부서진 돌 부스러기', -6, -14, .4, RUB, 240, .7], ['swall', '부서진 돌 부스러기', 18, -26, -.3, RUB, 240, .7], ['fishbox', '상자 더미', -8, 22, .1, [6.4, 2.4, 2.8], 90, .55], ['van', '버려진 짐차', -52, 2, 1.3, SZ.van, 90, .5]];
async function build(ctx) { const wx = WX.낮비, D = await loadData('puddefjord'), P = makePlaceKit(ctx, { seed: 201, gnd: [.62, .64, .66] }), B = makeBergenKit(ctx, P, D, { seed: 202, haze: wx.haze, hazeAt: wx.hazeAt, dim: wx.dim, lit: .04 }), { X } = P;
  B.land(); B.sea({ deep: 0x1e2c32, mid: 0x3a4c54, sky: 0x9aa8ae, glintK: .2 }); await ctx.br(); B.quay(); const COL = [[.92, .7, .34], [.68, .24, .18], [.96, .92, .8], [.94, .84, .5], [.5, .62, .7], [1, .98, .94], [.52, .66, .5]]; B.town({ skip: (x, z, h) => h === 51, style: (x, z) => z < -110 && z > -330 ? { col: COL[Math.abs(Math.round(x * .7 + z)) % 7].map(v => v * wx.dim) } : null }); await ctx.br(); B.far(); B.forest({ n: 1300, minY: 40, r0: 260 }); await ctx.br();
  // 14층 나무 아파트: 유리와 나무 옷, 겉에 보이는 큰 빗대
  { const a = -.33, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [-89 + u * c - v * s, -234 + u * s + v * c], W = [.56, .4, .24]; B.block({ p: [[-11.5, 11], [11.5, 11], [11.5, -11], [-11.5, -11]].map(v => at(...v)), h: 49, band: 'stone', col: [.6, .52, .44], rise: 0, lit: .06 }); for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u0 = -11.5 + j * 5.75, up = (i + j) % 2, p = at(u0, sd * 11.4), q = at(u0 + 5.75, sd * 11.4), y0 = i * 12.2, y1 = y0 + 12.2; P.tube([[p[0], up ? y0 : y1, p[1]], [q[0], up ? y1 : y0, q[1]]], .36, W, 4); } }
  P.floor('asphalt', -68, 68, -64, 64, { y: .02 }); P.floor('granite', -68, 68, -64, -52, { y: .05 }); for (const z of [-47, -45.6]) X.box(136, .04, .09, 0, .05, z, 'plain', [.34, .28, .24]); P.lane(-30, -44, 60, { dash: 3, gap: 5 });
  twinBridge(P, B, AX, 0, { skipAt: (x, z) => Math.abs(x) < 66 && Math.abs(z) < 62 }); for (let x = -60; x < 66; x += 12) X.cyl(.28, .34, .7, x, .05, -62.6, [.1, .1, .11], 8);
  await B.finish(); await P.finish(); }
export default stage('낮비', { OBJ, A: [-20, 52], B: [-28, -52], build });
