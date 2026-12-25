// 베르겐 10 "돌아온 뱃사람": 브뤼겐 앞 보겐 항구의 강철 부교(보스 드라우그). 밤 폭풍우. 2026-12-25 베르겐 작업본부
//   브뤼겐 17채·담쟁이 빈틈·마리아 교회는 부서지지 않는 배경, 부교와 그 위 물건은 지어낸 것. 자료: vagen.json(실제 물가·건물·산)
//   배치: 가운데 넓은 부교 + 왼쪽·오른쪽 옆 잔교 둘(드라우그가 닻을 내려칠 때 옆으로 빠질 자리) + 카메라 쪽 물러날 긴 부두
//   머리 위 18m 안에는 아무것도 없음(드라우그 14.9m, 닻 도끼까지 약 17m)
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX, SZ } from './kit.js';
import { bryggen, mariakirken } from './landmarks.js';
import { putGlb } from './glb.js';
const DOL = [3.2, 7, 3.2], SHED = [15, 6.4, 9], BOX2 = [5, 5.2, 12.4], FISH = [6.4, 2.4, 2.8], BOAT = [17, 6.6, 5.4];
const OBJ = [
  // 옆 잔교: 앞은 트이고 옆·뒤가 막힌 자리(앵커 록)
  ['wshed', '부두 나무 창고', -46, -36, 0, SHED, 420, 1], ['wshed', '부두 나무 창고', 45, 36, 0, SHED, 420, 1],
  ['cbox', '짐 상자 더미', -48, 2, 0, BOX2, 520, 1], ['cbox', '짐 상자 더미', 48, -4, 0, BOX2, 520, 1],
  ['ship', '밀려 올라온 어선', 14, -42, .22, BOAT, 460, .9], ['ship', '밀려 올라온 어선', -18, 44, -.2, BOAT, 460, .9],
  // 가운데는 낮은 것만: 보스의 닻에 부서짐
  ['container', '짐 상자', -18, -20, .35, SZ.box20, 200, .8], ['container', '짐 상자', 20, 20, .35, SZ.box20, 200, .8],
  ['fishbox', '생선 상자 더미', -20, 14, .1, FISH, 90, .55], ['fishbox', '생선 상자 더미', 22, -14, -.2, FISH, 90, .55], ['fishbox', '생선 상자 더미', 0, 0, .7, FISH, 90, .55],
  ['dolphin', '나무 말뚝 묶음', -26, -49, 0, DOL, 9999, .9, false], ['dolphin', '나무 말뚝 묶음', 42, -44, 0, DOL, 9999, .9, false], ['dolphin', '나무 말뚝 묶음', -48, 40, 0, DOL, 9999, .9, false], ['dolphin', '나무 말뚝 묶음', 18, 48, 0, DOL, 9999, .9, false],
];
async function build(ctx) { const wx = WX.밤비, D = await loadData('vagen'), P = makePlaceKit(ctx, { seed: 1010, gnd: [.42, .46, .52] }), B = makeBergenKit(ctx, P, D, { seed: 1011, float: 1, haze: wx.haze, hazeAt: wx.hazeAt, dim: wx.dim, lit: .16 }), { X, L } = P;
  B.land(); B.sea({ deep: 0x05090d, mid: 0x0c161e, sky: 0x22303a, glint: 0xffc080, glintK: .5 }); await ctx.br();
  B.quay({ col: .8 }); B.town({ skip: (x, z) => z < -88 && z > -146 && x > -92 && x < 66 || z < -78 && z > -120 && x > 60 && x < 172 || Math.hypot(x + 117, z + 243) < 22 }); await ctx.br(); B.far(); B.forest({ n: 800, minY: 45 }); await ctx.br();
  // 세 모델 모두 줄 원점을 함께 씀: 앞줄 17채와 뒤채, 오른쪽 벽돌 상가, 마리아 교회
  const at = { x: -15, z: -98, dim: .62, lit: .95 }, bg = ctx.groups.buildings;
  if (!await putGlb(ctx, bg, 'bryggen', at)) bryggen(ctx, P, B, { o: [-15, -98], dim: .62, lit: .3 }); if (!await putGlb(ctx, bg, 'church', { ...at, lit: .7 })) mariakirken(P, B, -117, -243, B.G(-117, -243), { a: 0 });
  await putGlb(ctx, bg, 'brick', at);
  // 부두 찻길과 가로등
  P.floor('asphalt', -150, 130, -96, -84, { y: .03 }); for (let x = -96; x < 100; x += 24) { X.box(.16, 7, .16, x, 0, -80, 'plain', [.08, .1, .1]); L.box(.5, .7, .5, x, 7, -80, 'plain', [1, .78, .46]); }
  // 강철 부교: 32×20m 판을 이어 붙임. 판 사이 틈은 그림만(발이 빠지지 않음)
  P.floor('concrete', -66, 66, -62, 62, { y: 0, col: [.62, .66, .7] }); for (let x = -64; x <= 64; x += 32) X.box(.5, .02, 124, x, .02, 0, 'plain', [.02, .03, .04]); for (let z = -60; z <= 60; z += 20) X.box(132, .02, .5, 0, .02, z, 'plain', [.02, .03, .04]);
  for (const s of [-1, 1]) { X.box(132.6, 1.9, .5, 0, -1.85, s * 62, 'plain', [.2, .11, .08], { back: 1 }); X.box(.5, 1.9, 124, s * 66, -1.85, 0, 'plain', [.2, .11, .08], { back: 1 }); X.box(132, .3, .4, 0, 0, s * 61.8, 'plain', [.5, .4, .08], { back: 1 }); X.box(.4, .3, 123, s * 65.8, 0, 0, 'plain', [.5, .4, .08], { back: 1 }); } for (let x = -58; x <= 58; x += 16) for (const s of [-1, 1]) { X.cyl(.35, .3, .7, x, 0, s * 60.6, [.09, .09, .1], 8); }
  // 부두로 건너가는 다리판 둘과 물에 박힌 말뚝
  for (const x of [-40, 40]) { X.box(7, .3, 13, x, -.25, -67.5, 'plain', [.2, .22, .24], { back: 1 }); for (const s of [-1, 1]) X.box(.1, 1, 13, x + s * 3.4, .05, -67.5, 'plain', [.5, .42, .1], { back: 1 }); } for (const [x, z] of [[-72, -30], [-72, 20], [72, -26], [72, 28], [-20, 68], [30, 68]]) X.cyl(.6, .5, 9, x, -5, z, [.09, .08, .07], 8);
  // 배경에 매인 배 두 척(모양은 지어냄)
  for (const [x, z, c] of [[-108, -66, [.16, .05, .04]], [108, -64, [.05, .1, .16]]]) { X.box(26, 3, 7, x, -1.6, z, 'plain', c); X.box(9, 3.4, 5, x - 6, 1.4, z, 'plain', [.36, .37, .37]); X.box(.2, 9, .2, x + 5, 1.4, z, 'plain', [.2, .2, .2]); L.box(.4, .4, .4, x - 6, 5.4, z, 'plain', [1, .75, .4]); }
  await B.finish(); await P.finish(); }
export default stage('밤비', { OBJ, A: [-6, 24], B: [6, -26], build });
