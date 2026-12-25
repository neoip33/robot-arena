// 베르겐 8 "멈춘 산악열차": 플뢰이바넨 궤도와 스칸센. 낮, 갬. 2026-12-25 베르겐 작업본부
//   실제 선로 선이 싸움터를 비스듬히 지나감. 배경(-z)은 서쪽 아래 시내와 보겐 항구, 오른쪽 스칸센 옛 소방서
//   실제로는 약 30% 비탈이지만 싸움터 바닥은 평평하게 깎은 단으로 만들고 둘레만 비탈로 이음. 차가 떨어지거나 부서진 사고 모습은 쓰지 않음(그냥 멈춘 차)
import { makePlaceKit } from '../../kit/place-kit.js';
import { makeBergenKit, loadData, stage, WX } from './kit.js';
import { skansen, bryggen } from './landmarks.js';
const LINE = [[27, -99], [6, -72], [-15, -43], [-41, -6], [-67, 41], [-84, 83], [-105, 160]], CAR = [15, 4, 3], H1 = [9, 10, 12], LOW = [13, 6.2, 9];
const OBJ = [['fcar', '멈춘 붉은 차', -28.5, -24, .958, CAR, 420, .95], ['fcar', '멈춘 푸른 차', -48.7, 8, 1.065, CAR, 420, .95], ['bhouse', '흰 나무집', 38, -42, 0, H1, 460, 1], ['bhouse', '노란 나무집', 42, 6, 0, H1, 460, 1], ['bhouse', '흰 나무집', -22, 42, 0, H1, 460, 1],
  ['wshed', '역 매점 가게', 10, -46, 0, LOW, 380, 1], ['wshed', '역 매점 가게', 38, 42, 0, LOW, 380, 1], ['swall', '돌 옹벽', -8, 4, .5, [12, 2.8, 1.8], 340, .7], ['swall', '돌 옹벽', 18, -16, .5, [12, 2.8, 1.8], 340, .7], ['swall', '돌 옹벽', 10, 26, .5, [12, 2.8, 1.8], 340, .7], ['spruce', '가문비나무', -48, -46, 0, [3.4, 15, 3.4], 160, .5], ['spruce', '가문비나무', 6, 48, 0, [3.4, 15, 3.4], 160, .5], ['rock', '바위', -49, 45, .4, [7, 3, 5.6], 300, .8]];
async function build(ctx) { const wx = WX.갬, D = await loadData('floibanen'), P = makePlaceKit(ctx, { seed: 801, gnd: [.84, .86, .84] }), B = makeBergenKit(ctx, P, D, { seed: 802, haze: wx.haze, hazeAt: wx.hazeAt, dim: wx.dim, lit: .02, fade: 46 }), { X } = P, G = B.G;
  B.land(); B.sea({ deep: 0x1c3c52, mid: 0x3a6078, sky: 0xa8c4d4, glint: 0xffe6c0 }); await ctx.br(); B.quay(); B.town({ skip: (x, z) => Math.hypot(x - 151, z + 154) < 16 || LINE.some(p => Math.hypot(x - p[0], z - p[1]) < 14), style: (x, z) => z > -110 && z < -60 && x > -40 && x < 40 ? { h: 7 } : null }); await ctx.br(); B.far({ hazeAt: 6000 }); B.forest({ n: 700, minY: 8, r0: 80, r1: 260 }); await ctx.br();
  skansen(P, B, 151, -154, G(151, -154), { a: .3 }); bryggen(ctx, P, B, { o: [227, -543], a: Math.atan2(47, -58.6), y: D.sy + 1.6, lit: 0 });
  P.floor('dirt', -70, 70, -66, 66, { y: 0, col: [.8, .82, .78] }); P.floor('grass', -70, 70, -66, 66, { y: .02, col: [.74, .82, .6] }); for (const [a, b, c, d] of [[14, 30, -66, 66], [-36, 66, 28, 36], [-66, 66, -60, -52]]) P.floor('paver', a, b, c, d, { y: .04, col: .9 });
  // 선로: 콘크리트 바닥판, 레일 둘, 가운데 줄 도르래, 정비 계단
  const N = 90, cum = [0]; for (let i = 1; i < LINE.length; i++) cum.push(cum[i - 1] + Math.hypot(LINE[i][0] - LINE[i - 1][0], LINE[i][1] - LINE[i - 1][1])); const at = s => { let i = 1; while (i < LINE.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1]); return [0, 1].map(k => LINE[i - 1][k] + (LINE[i][k] - LINE[i - 1][k]) * t); }, ln = cum[LINE.length - 1];
  for (let i = 0; i < N; i++) { const a = at(ln * i / N), b = at(ln * (i + 1) / N), ya = G(...a), yb = G(...b), l = Math.hypot(b[0] - a[0], b[1] - a[1], yb - ya), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], o = { ry: -Math.atan2(u[1], u[0]), rz: Math.atan2(yb - ya, Math.hypot(b[0] - a[0], b[1] - a[1])), back: 1 }, bx = (t, w, h, y, col, e = l + .2) => X.box(e, h, w, m[0] - u[1] * t, (ya + yb) / 2 + y, m[1] + u[0] * t, 'plain', col, o); bx(0, 5, .1, .02, [.5, .49, .46]); for (const s of [-.5, .5]) bx(s, .09, .14, .12, [.3, .29, .28]); bx(0, .3, .1, .12, [.12, .12, .12], .5); for (let k = 0; k < 2; k++) bx(3.2, 1, .12, .03 + k * .06, [.62, .61, .58], l * (.9 - k * .5)); }
  for (let x = -66; x < 66; x += 4) { const y = G(x, -67); X.box(.12, 1.1, .12, x, y, -66, 'plain', [.2, .22, .22]); X.box(4, .08, .08, x + 2, y + 1, -66, 'plain', [.2, .22, .22]); }
  await B.finish(); await P.finish(); }
export default stage('갬', { OBJ, A: [22, 50], B: [-6, -30], build });
