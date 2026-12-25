/* 찍는 동안만 바꿔 읽는 전장 값. 게임 파일은 그대로 둠. [파일 이름 끝, 찾을 글, 바꿀 글] */
const ST = 'place-station.js', VR = 'seoul-real-variants.js';
// 점령되기 전 서울역: 건물이 온전하고 불·연기·감시탑이 없고 비가 안 옴
const before = [
  [ST, 'cut: [-14, 12]', 'cut: [900, 901]'], [ST, "'무너진 고가', -1, -50.6", "'무너진 고가', 900, -50.6"],
  [ST, 'const bite = tall ? Math.min(', 'const bite = 0 ? Math.min('], [ST, 'if (q() < lit) {', 'if (q() < .4) {'],
  [ST, 'ticks.push(WC.fire(gb', '0 && ticks.push(WC.fire(gb'], [ST, 'ticks.push(WC.smoke(gb', '0 && ticks.push(WC.smoke(gb'],
  [VR, 'key: 1.95, rain: 1.6', 'key: 1.95, rain: 0']];
const WIN = [ST, 'B.add(L.mesh(WC.glowM));', "{ const w = L.mesh(WC.glowM); w.name = 'windows'; w.userData.keep = 1; B.add(w); }"];   // 창 불빛을 한 칸씩 켜고 끌 수 있게 이름을 붙임
const NIGHT = 'top: 0x07090c, mid: 0x15171a, horizon: 0x353639, ground: 0x0a0c0f, sunDir: [.3, .1, -1], sunColor: 0x2a2a2e, sunSize: 2, sunGlow: .1, stars: 0, clouds: 1, cloudColor: 0x2c2f33', FOG = 'background: 0x25282c, fog: { color: 0x25282c';
before.push([ST, NIGHT, 'top: 0x070c1c, mid: 0x141f3a, horizon: 0x4a4258, ground: 0x0a0c0f, sunDir: [.3, .1, -1], sunColor: 0x2a2a2e, sunSize: 2, sunGlow: .1, stars: .5, clouds: .5, cloudColor: 0x2a2c44'], [ST, FOG, 'background: 0x1c2236, fog: { color: 0x1c2236']);
const noTower = [[ST, 'beam.visible = stage(id) < 2', 'beam.visible = false'], [ST, 'if (!st) { K.glow(g, 0, top', 'if (0) { K.glow(g, 0, top'], [ST, '0x6a1a12 : 0xff3a22', '0x6a1a12 : 0x20242a']];
// 둘러보기에 서는 보통 기체를 점령군 색으로
const FOE = ['lab-look.js', "team: m[6] ? 'B' : 'A', ...(m[6] ? { livery: 'enemy3' } : {})", "team: 'B', ...(m[6] ? { livery: 'enemy3' } : {})"];
module.exports = {   // v = 시험장 전장, p = 바꿀 값
  밤: { v: '판3/a/밤비/빈터', p: [] },
  불켜짐: { v: '판3/a/밤비/빈터', p: [...before, ...noTower, WIN] },
  // 되찾은 서울역의 새벽: 비가 그치고 감시탑이 꺼지고 창에 불이 들어옴
  새벽: { v: '판3/a/밤비/빈터', p: [...noTower, WIN, [ST, 'if (q() < lit) {', 'if (q() < .3) {'],
    [ST, NIGHT, 'top: 0x24324c, mid: 0x7c7484, horizon: 0xf2b27a, ground: 0x3a3438, sunDir: [.22, .05, -1], sunColor: 0xffd090, sunSize: 1400, sunGlow: 1.6, stars: 0, clouds: .75, cloudColor: 0x7a6a74'],
    [ST, FOG, "background: 0xa88878, fog: { color: 0xa88878"],
    [VR, 'look: [.6, .64, .72], tint: [.27, .31, .38], cover: [.46, .5, .58], litWin: .04', 'look: [.95, .84, .78], tint: [.62, .55, .53], cover: [.78, .7, .66], litWin: .3'],
    [VR, 'light: { key: [.8, .92, 1.15], fill: [1.5, .5, .42], amb: [.7, .85, 1.1] }, sun: [-6, 10, 7], key: 1.95, rain: 1.6', 'light: { key: [1.4, 1, .7], fill: [.9, .75, .95], amb: [1, .9, 1] }, sun: [-10, 5, 4], key: 2.3, rain: 0']] },
  을지로: { v: '판1/a/낮/골목', p: [] },
  청계천: { v: '판2/a/노을/물길', p: [] },
};
for (const k in module.exports) module.exports[k].p.push(FOE);
