// 서울 4번 칸 "멈춘 대로" 전장: 강남역 네거리에서 신논현역 쪽으로 곧게 뻗은 강남대로(이른 아침, 맑음). 칸 조건은 docs/stages/0-cells.md
// 자리: 전장 가운데 = 동경 127.027604, 북위 37.497574 (강남역 네거리에서 길을 따라 남쪽 34m, 길 가운데에서 서쪽 14m). 강남대로가 정북에서 서쪽으로 20도 기울어 있어 지도를 시계 방향으로 20도 돌림(화면 안쪽 = 신논현역 쪽)
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 127.027604 --lat 37.497574 --r 620 --rot 20 --south 230 --drop 삼성전자 --drop 삼성생명 --drop 삼성물산 --drop GT타워 --drop 아라타워 --drop 지하쇼핑
// 치수: 실측(자료) = GT타워 높이 130.1m·24층, 층이 대각선으로 최대 3m 밀리는 물결이 48m마다 한 번(2.5번), 파란 유리와 검은 세로 창틀 / 어반하이브 17층·69m, 두께 40cm 흰 노출콘크리트 벽에 지름 약 1m 구멍 약 3300개
//   / 삼성 서초사옥 44층 203m·34층 151m·32층(자료 136m) / 교보타워 118m 쌍둥이 / 미디어폴 22곳, 35m마다 / 건물 윤곽·자리 = Overture 지도
//   추정 = 찻길 폭 40m(10차로)와 보도 10m(지도 건물 사이 폭 58m에서 나눔), 미디어폴 높이 12m, 정류장·역 출입구 크기, 삼성 사옥의 맞물린 덩어리 비율, 외벽 무늬
// 화면을 위해 바꾼 것(차례와 좌우는 그대로): 240m보다 먼 길은 거리만 0.3배로 줄여 신논현 네거리(교보타워·어반하이브)를 당김. GT타워는 동쪽 24m·북쪽 14m로 당기고, 앞을 가리던 67m 건물은 무너진 자리로 둠. 물결은 낮은 카메라에서도 읽히게 폭 1.5배, 어반하이브 구멍은 멀리서 보이게 약 2배
//   이 건물들은 싸움터 밖 배경이고 부서지지 않음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/seoul-gangnam.js
import { makePlaceKit } from '../kit/place-kit.js';
import station from '../seoul-real/place-station.js';
const Q = Math.PI / 2, V = import.meta.url, MID = 14;   // MID = 강남대로 가운데 x
// 부서지는 낮은 건물: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상] (한 칸 3.2m, 높이 4 + 3.2×위층. 1~2층은 4족이 오름)
const BLD = [[-26, -12, 5, 5, 2, 1, 1], [-26, 36, 5, 5, 1, 3, 1], [54, -2, 5, 6, 1, 1, 1], [54, 40, 5, 5, 2, 4, 0], [-57, 22, 4, 5, 1, 3, 1]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4], STOP = [3.4, 3.3, 24], EXIT = [4.4, 4.4, 10], POLE = [1.4, 12, 1];
const OBJ = [
  ['busstop', '중앙 버스 정류장', 19.5, 6, 0, STOP, 260, .6], ['busstop', '중앙 버스 정류장', 8.3, 47, 0, STOP, 260, .6],
  ['citybus', '멈춰 선 버스', 16, 12, Q, BUS, 220, .85], ['citybus', '멈춰 선 버스', 11.9, 19.8, .06, BUS, 220, .85], ['citybus', '멈춰 선 버스', 31, 38, Q - .16, BUS, 220, .85], ['citybus', '멈춰 선 버스', 20, -36, .2, BUS, 220, .85], ['citybus', '멈춰 선 버스', 43, -38, -.12, BUS, 220, .85],
  ['exit', '지하철역 출입구', -15.8, -14, 0, EXIT, 240, .7], ['exit', '지하철역 출입구', 43.8, -2, 0, EXIT, 240, .7],
  ['pole', '디지털 기둥', -6.6, 31, 0, POLE, 120, .3], ['pole', '디지털 기둥', 34.6, 20, 0, POLE, 120, .3], ['pole', '디지털 기둥', 34.6, -17, 0, POLE, 120, .3],
  ['lattice', '붉은 감시탑', -28, -44, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', 62.2, -44, 0, TWR, 150, .4],
  ['jersey', '콘크리트 방호벽', -3, -32, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -47, -33, Q + .2, JER, 80, .3], ['jersey', '콘크리트 방호벽', 31, 2, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -48, 48, .1, JER, 80, .3],
  ['container', '점령군 컨테이너', -57, -14, Q, [6.5, 2.6, 2.6], 300, 1], ['crates', '점령군 물자 상자', 56, 20, .2, [4, 1.8, 2], 80, .45],
  ['car', '버려진 택시', -14, 6, .4, CAR, 80, .45], ['car', '불탄 승용차', 56, -27, 1.2, CAR, 80, .45], ['car', '버려진 승용차', 8, -52, 1.4, CAR, 80, .45], ['van', '버려진 승합차', -43, 2, 1.5, [4, 2.4, 2.2], 80, .45], ['car', '버려진 승용차', -12, 58, .3, CAR, 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 43 + i * 7, hurt }]);

/* 같은 모양을 엄폐물(부서짐)과 배경(P.X)에 함께 씀. G = 모양 묶음, (x, z) = 자리 */
const ST = [.3, .32, .35], DK = [.09, .1, .12], GL = [.2, .32, .38], CC = [.6, .58, .55];
// 중앙 정류장: 턱 위에 쇠기둥, 살짝 들린 유리 지붕, 등받이 유리, 긴 의자, 노선 안내판. side = 문이 열리는 쪽(버스 쪽)
function stopShape(G, x, z, len, side, rr, hurt = 0) { G.box(3.3, .28, len, x, 0, z, 'conc', CC); for (const s of [-1, 1]) G.box(.18, .3, len, x + s * 1.62, 0, z, 'plain', [.62, .5, .12]); const n = Math.round(len / 4);
  for (let i = 0; i < n; i++) { const c = z - len / 2 + (i + .5) * len / n, gone = rr() < .1 + hurt * .4, L = len / n; for (const e of [-1, 1]) G.box(.16, 2.75, .16, x - side * 1.1, .28, c + e * (L / 2 - .1), 'plain', ST, { rx: gone ? (rr() - .5) * .4 : 0 });
    if (!gone) { G.box(3.1, .1, L - .12, x, 2.98, c, 'plain', GL, { rz: side * .07, under: 1, back: 1 }); G.box(3.2, .16, .12, x, 2.9, c + L / 2, 'plain', ST, { rz: side * .07, back: 1 }); G.box(.05, 1.7, L - .5, x - side * 1.12, .75, c, 'plain', [.26, .36, .42]); } else G.box(3, .1, L - .6, x + side * .3, .9, c, 'plain', GL, { rz: .7, ry: .2, under: 1, back: 1 });
    if (i % 2) { G.box(.42, .08, 2.6, x - side * .6, .72, c, 'plain', [.5, .36, .22]); for (const e of [-1, 1]) G.box(.34, .44, .07, x - side * .6, .28, c + e, 'plain', DK); } else { G.box(.1, 2, 1.1, x - side * .95, .5, c, 'plain', DK); G.box(.12, 1.6, .9, x - side * .93, .7, c, 'plain', [.55, .6, .64]); } }
  for (const e of [-1, 1]) { G.box(.9, 1.1, .4, x, .28, z + e * (len / 2 - .4), 'conc', [.72, .6, .12]); G.box(.9, .25, .42, x, .6, z + e * (len / 2 - .4), 'plain', DK); } }
// 역 출입구: 화강암 난간, 내려가는 계단 구멍, 앞이 높은 유리 지붕, 노란 출구 번호 기둥
function exitShape(G, x, z, dir, rr, hurt = 0) { const w = 4.2, d = 9.6, F = z + dir * d / 2, st = [.66, .64, .6]; G.box(w, .3, d, x, 0, z, 'conc', st); G.box(w - .9, .06, d - 1.4, x, .3, z + dir * .4, 'plain', [.04, .045, .05]); for (let k = 0; k < 6; k++) G.box(w - .9, .05, .3, x, .37, F - dir * (.5 + k * .55), 'plain', [.5 - k * .07, .49 - k * .07, .47 - k * .07]);
  for (const s of [-1, 1]) { G.box(.4, 1.1, d, x + s * (w / 2 - .2), .3, z, 'conc', st); for (let k = 0; k < 4; k++) { if (hurt && rr() < .5) continue; const t = k / 3, h = 2.9 + t * .9; G.box(.14, h - 1, .14, x + s * (w / 2 - .2), 1.4, z + dir * (t - .5) * (d - .3), 'plain', [.7, .72, .74]); if (k < 3 && rr() > .12) G.box(.05, h - 1.05, d / 3 - .3, x + s * (w / 2 - .2), 1.4, z + dir * (t - .5 + 1 / 6) * (d - .3), 'plain', [.3, .44, .5]); } } G.box(w, 1.9, .3, x, 1.2, z - dir * (d / 2 - .15), 'plain', [.3, .44, .5]);
  for (let k = 0; k < 6; k++) { if (hurt && rr() < .5) continue; const t = (k + .5) / 6; G.box(w + .5, .1, d / 6 - .08, x, 3.26 + t * .95, z + dir * (t - .5) * d, 'plain', k % 2 ? [.3, .46, .54] : [.36, .52, .6], { rx: -dir * .1, under: 1, back: 1 }); } for (const s of [-1, 1]) G.box(.16, .26, d + .3, x + s * (w / 2 + .1), 3.56, z, 'plain', [.74, .76, .78], { rx: -dir * .1 });
  G.box(w + .5, .75, .16, x, 3.55, F + dir * .1, 'plain', [.12, .13, .16], { back: 1 }); }
function builders(ctx) { const { K, WC, ADV } = ctx, dark = [.055, .06, .07], add = (g, G) => g.add(G.mesh(WC.wallM));
  const fall = (g, c, rr) => { const [w, h, d] = c.size, G = new WC.Geo(); for (let i = 0; i < 12; i++) G.box(.3 + rr() * 1.6, .08, .4 + rr() * 1.8, (rr() - .5) * w, .1 + rr() * .5, (rr() - .5) * d * .9, 'plain', rr() < .5 ? GL : ST, { ry: rr() * 3, rz: (rr() - .5) * .6 }); for (let i = 0; i < 14; i++) G.chunk(.15 + rr() * .4, (rr() - .5) * w, .05, (rr() - .5) * d, rr, CC); add(g, G); };
  return { ...station.builders(ctx),
    busstop(g, c, st, rr) { if (st === 3) return fall(g, c, rr); const G = new WC.Geo(), s = c.pos[0] > MID ? -1 : 1; K.blob(g, 0, 0, 4.4, 25, .4); stopShape(G, 0, 0, c.size[2], s, rr, st > 1 ? 1 : 0); add(g, G); for (const [e, r] of [[1, 0], [-1, Math.PI]]) K.sign(g, '강남역', '#1f3f8a', '#f4f6f8', 2.4, .5, 0, 2.6, e * (c.size[2] / 2 + .02), { w: 192, h: 40, glow: 0, border: false, ry: r }); },
    exit(g, c, st, rr) { if (st === 3) return fall(g, c, rr); const G = new WC.Geo(); K.blob(g, 0, 0, 5.6, 11, .4); exitShape(G, 0, 0, 1, rr, st > 1 ? 1 : 0); add(g, G); K.sign(g, (c.pos[0] < 0 ? '8' : '4') + '  강남역', '#1b1d22', '#f3c21c', 3.6, .62, 0, 3.93, 5.02, { w: 256, h: 44, glow: 0, border: false }); },
    // 길가 디지털 기둥: 검은 판에 화면. 전기가 끊겨 어둡고 일부만 켜짐
    pole(g, c, st, rr) { const G = new WC.Geo(), [w, h, d] = c.size; if (st === 3) { G.box(w, .9, h * .7, .4, 0, 1, 'plain', dark, { ry: .5 }); G.box(w, 1.2, d, 0, 0, 0, 'plain', dark); return add(g, G); } K.blob(g, 0, 0, 2.6, 2.2, .5); G.box(w + .4, .3, d + .4, 0, 0, 0, 'conc', CC); G.box(w, h - .3, d, 0, .3, 0, 'plain', dark); G.box(w + .06, .1, d + .06, 0, h - .1, 0, 'plain', [.6, .62, .64]); if (st > 1) g.rotation.z = .08; add(g, G);
      if (ADV) { const a = ADV.pick(Math.round(Math.abs(c.pos[2]) + 3)), [t, bg, fg, lk] = ADV.slot(a, 'tall', 'on'); K.sign(g, t, bg, fg, 1.16, 4.2, 0, 8.6, d / 2 + .04, { ...lk, glow: st ? 0 : 2 }); } for (let i = 0; i < 9; i++) K.box(g, .2 + rr() * .8, .16, .03, -.08, 2 + i * .42, d / 2 + .02, K.basic(i % 4 ? 0x2a8aa0 : 0xc85030)); },
  }; }

async function build(ctx) {
  const { K, WC, THREE, groups } = ctx, D = await (await fetch(new URL('./seoul-gangnam.json', V))).json(), P = makePlaceKit(ctx, { seed: 404, look: [.98, .96, .93], gnd: [.6, .59, .58], war: .4, dmg: .24, lit: .012, leafK: 1, sun: [.6, -.3] }), { X, q } = P;
  // 먼 길 줄이기: 240m 너머는 거리만 0.3배. 줄이다 겹치는 채는 뺌
  const far = z => z < -240 ? -240 + (z + 240) * .3 : z, box = p => { const a = p.map(v => v[0]), b = p.map(v => v[1]); return [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)]; }, kept = [], L0 = [];
  const TONE = [['glass', [.95, 1.05, 1.15]], ['fin', [1, 1, 1]], ['glass', [.82, .98, .98]], ['glass', [1.05, .92, .74]], ['glass', [1.12, 1.02, .9]], ['fin', [.9, .98, 1.08]]];
  for (const b of D.near.slice().sort((a, c) => box(c.p)[3] - box(a.p)[3])) { let r = box(b.p); const cx = (r[0] + r[1]) / 2, cz = (r[2] + r[3]) / 2; if (cx > -67 && cx < 67 && cz > -66 && cz < 64 || cx > -40 && cx < 50 && cz > 0 && cz < 110 || cx > -140 && cx < -62 && cz > -150 && cz < 146) continue;
    const s = far(cz) - cz; if (s) { r = [r[0], r[1], r[2] + s, r[3] + s]; if (r[2] < -352 && Math.abs(cx - MID) < 110 || kept.some(k => r[0] < k[1] + 2 && r[1] > k[0] - 2 && r[2] < k[3] + 3 && r[3] > k[2] - 3)) continue; } if (cz < -200) kept.push(r);
    if (cx > -60 && cx < -14 && cz < -60 && r[1] > -15) continue; const e = { ...b, p: b.p.map(v => [v[0], v[1] + s]) }; if (b.h > 30 && b.k !== 'apt') [e.k, e.c] = TONE[Math.abs(Math.round(cx * 3 + cz)) % 6]; L0.push(e); }
  // 네거리 북쪽 모퉁이의 낮은 상가(추정: 지도에 높이가 없는 자리)
  L0.push({ p: [[-42, -61], [-20, -61], [-20, -77], [-42, -77]], h: 10.8, k: 'glass', c: [.95, .95, .95] }, { p: [[46, -62], [60, -62], [60, -79], [46, -79]], h: 18, k: 'punch' }, { p: [[92, -60], [122, -60], [122, -66], [92, -66]], h: 14, k: 'fin' }); P.towers(L0); await ctx.br();

  /* ── 랜드마크 무늬 ── */
  const put = (M, tex, col, name) => { const m = P.mesh(M, P.tone(tex, col)); m.name = name; groups.buildings.add(m); return m; }, wallQ = (M, a, b, y0, y1, u, v, lo, hi = lo, a1 = a, b1 = b) => P.quad(M, [a[0], y0, a[1]], [b[0], y0, b[1]], [b1[0], y1, b1[1]], [a1[0], y1, a1[1]], u[0], v[0], u[1], v[1], lo, hi);
  // 파란 반사 유리와 검은 세로 창틀(16칸 × 8층)
  const blue = (g1, line, vert) => K.canvasTex(512, 512, g => { const r = K.rnd(17); for (let f = 0; f < 8; f++) for (let c = 0; c < 16; c++) { const v = .82 + r() * .3, dead = r() < .035; g.fillStyle = dead ? '#141a20' : `rgb(${g1.map(k => k * v | 0)})`; g.fillRect(c * 32, f * 64, 32, 64); if (!dead && r() < .5) { g.fillStyle = 'rgba(230,242,250,.16)'; g.beginPath(); g.moveTo(c * 32, f * 64); g.lineTo(c * 32 + 26, f * 64); g.lineTo(c * 32, f * 64 + 50); g.fill(); } g.fillStyle = vert; g.fillRect(c * 32, f * 64, 5, 64); g.fillStyle = line; g.fillRect(c * 32, f * 64 + 52, 32, 12); } }, { linear: true, repeat: true });

  /* ── GT타워: 네모난 층이 대각선으로 최대 3m씩 밀리며 48m마다 한 번 물결침 ── */
  { const M = P.bufs(), cx = -119.2 + 24, cz = -101 - 14, w = 15.9, d = 20.2, H = 130, N = 52, off = y => { const s = Math.sin(y / 48 * 6.2832) * 4.5; return [s * .72, s * .72]; }, at = (i, y) => { const [sx, sz] = [[-1, 1], [1, 1], [1, -1], [-1, -1]][i % 4], o = off(y); return [cx + sx * w + o[0], cz + sz * d + o[1]]; };
    const nrm = [[0, 1], [1, 0], [0, -1], [-1, 0]]; for (let f = 0; f < N; f++) { const y0 = f / N * H, y1 = (f + 1) / N * H, m = (y0 + y1) / 2, sl = Math.cos(m / 48 * 6.2832); for (let i = 0; i < 4; i++) { const lean = -sl * (nrm[i][0] + nrm[i][1]), k = .88 + lean * .62 + (i === 1 ? .12 : 0), c = [k * .92, k, k * 1.06], n = i % 2 ? 16 : 12; wallQ(M, at(i, y0), at(i + 1, y0), y0, y1, [0, n / 16], [y0 / 4.2 / 8, y1 / 4.2 / 8], c, c, at(i, y1), at(i + 1, y1)); } }
    put(M, blue([84, 126, 150], '#46626f', '#0e1318'), [1, 1, 1], 'gt'); P.cap([0, 1, 2, 3].map(i => at(i, H)), H, [.3, .33, .36]);
    X.box(38, .5, 7, cx, 5.2, cz + d + 3.4, 'plain', [.7, .73, .75], { under: 1 }); for (let i = 0; i < 7; i++) X.box(.5, 5.2, .5, cx - 16.5 + i * 5.5, 0, cz + d + 6, 'plain', [.7, .73, .75]); }

  /* ── 삼성 서초사옥 세 동 자리: 높이가 다른 각진 유리 덩어리가 서로 맞물림 ── */
  { const M = P.bufs(), vol = (x0, x1, z0, z1, y0, y1, t = 1) => { const p = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4], L = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]), k = [.95, 1.16, .8, .7][i] * t; wallQ(M, a, b, y0, y1, [0, L / 2.4 / 16], [y0 / 4.2 / 8, y1 / 4.2 / 8], [k, k, k]); } P.cap(p, y1, [.36, .39, .42]); if (y0 > 1) P.cap(p, y0, [.2, .22, .25], 1); };
    vol(-121, -98, 64, 143, 0, 203); vol(-98, -72, 70, 143, 0, 172, .92); vol(-100, -70, 63, 118, 34, 122, 1.12); vol(-123, -104, 90, 145, 70, 160, 1.06); vol(-119, -76, 23, 60, 0, 17, .9);
    vol(-172, -155, 5, 63, 0, 136); vol(-198, -172, 1, 60, 0, 150, .92); vol(-176, -153, 20, 65, 30, 92, 1.12); vol(-206, -156, 112, 147, 0, 150); vol(-186, -152, 109, 140, 40, 108, 1.1);
    put(M, blue([82, 110, 122], '#74868d', '#46545c'), [1, 1, 1], 'seocho'); }

  /* ── 신논현 네거리(당겨 놓음): 서쪽 교보타워 쌍둥이, 동쪽 어반하이브 ── */
  { const M = P.bufs(), tex = K.canvasTex(256, 512, g => { const r = K.rnd(5); g.fillStyle = '#96513c'; g.fillRect(0, 0, 256, 512); for (let y = 0; y < 512; y += 10) { g.fillStyle = y % 20 ? '#7e4030' : '#a45e46'; g.fillRect(0, y, 256, 5); } for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(40,14,8,.14)'; g.fillRect(r() * 256, r() * 512, 20, 3); } g.fillStyle = '#26323c'; g.fillRect(112, 0, 32, 512); for (const x of [34, 74, 172, 212]) for (let f = 0; f < 25; f++) { g.fillStyle = '#1c242c'; g.fillRect(x, f * 20.48 + 5, 12, 11); } for (let f = 0; f < 25; f++) { g.fillStyle = '#7d929e'; g.fillRect(112, f * 20.48, 32, 3); } }, { linear: true });
    for (const z of [-384, -424]) { const p = [[-78, z + 10.7], [-30.5, z + 10.7], [-30.5, z - 10.7], [-78, z - 10.7]]; for (let i = 0; i < 4; i++) wallQ(M, p[i], p[(i + 1) % 4], 0, 118, [0, i % 2 ? .44 : 1], [0, 1], Array(3).fill([1, 1.25, .8, .8][i])); P.cap(p, 118, [.4, .3, .26]); } put(M, tex, [.68, .62, .6], 'kyobo'); X.box(26, 108, 20, -54, 0, -404, 'plain', [.2, .27, .32]); }
  { const M = P.bufs(), tex = K.canvasTex(512, 1024, g => { const r = K.rnd(8); g.fillStyle = '#e6e3da'; g.fillRect(0, 0, 512, 1024); for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(90,86,78,.07)'; g.fillRect(r() * 512, r() * 1024, 4 + r() * 40, 10 + r() * 80); } const nx = 9, s = 512 / nx, sy = 1024 / 27; for (let j = 0; j < 25; j++) for (let i = 0; i < nx; i++) { const x = (i + .5 + (j % 2) * .5) * s, y = (j + 1) * sy; if (x > 500) continue; g.fillStyle = '#b5b2a8'; g.beginPath(); g.arc(x, y, 19, 0, 7); g.fill(); g.fillStyle = r() < .8 ? '#232a31' : '#4c5a66'; g.beginPath(); g.arc(x + 1.5, y + 2, 16, 0, 7); g.fill(); } g.fillStyle = '#20272d'; g.fillRect(0, 996, 512, 28); }, { linear: true });
    const p = [[27.5, -412], [50, -412], [50, -435], [27.5, -435]]; for (let i = 0; i < 4; i++) wallQ(M, p[i], p[(i + 1) % 4], 0, 69, [0, 1], [0, 1], Array(3).fill([1.12, 1.1, .8, .86][i])); P.cap(p, 69, [.8, .79, .76]); put(M, tex, [1.1, 1.1, 1.08], 'hive'); }
  // 신논현 네거리 둘레와 그 너머(논현동 언덕길)의 낮은 채움 건물(추정)
  P.towers([[-60, -470, 60, 44], [62, -462, 40, 52], [70, -400, 34, 62], [-20, -520, 40, 34], [34, -530, 36, 40], [-110, -430, 40, 58], [110, -440, 50, 46], [-70, -520, 40, 50], [80, -520, 44, 66]].map(([x, z, w, h], i) => ({ p: [[x - w / 2, z + 14], [x + w / 2, z + 14], [x + w / 2, z - 14], [x - w / 2, z - 14]], h, k: TONE[i % 6][0], c: TONE[i % 6][1] })), { war: .2, doors: false }); await ctx.br();

  /* ── 바닥: 강남대로(폭 40m), 테헤란로·서초대로, 보도 ── */
  const W0 = MID - 20, W1 = MID + 20, N0 = -56, N1 = -24, Y = P.Y; P.floor('asphalt', W0, W1, -470, 230, { name: 'road', y: Y - .01, step: 14 }); P.floor('asphalt', -330, 330, N0, N1, { name: 'road2', y: Y - .02, step: 14 });
  for (const [a, b] of [[-17.4, W0], [W1, 45]]) { P.floor('paver', a, b, N1, 230, { step: 12 }); P.floor('paver', a, b, -400, N0, { step: 14 }); } P.floor('paver', -70, -17.4, N1, 100, { y: Y - .01 }); P.floor('paver', 45, 72, N1, 100, { y: Y - .01 }); P.floor('asphalt', -51, -35, N1, 100, { y: Y + .004, col: 1.05, name: 'alley' });
  for (const [a, b, c, d] of [[-460, -17.4, -560, N0], [45, 460, -560, N0], [-460, -70, N1, 260], [72, 460, N1, 260], [W0 - 10, W1 + 10, -560, -470]]) P.floor('concrete', a, b, c, d, { y: Y - .06, step: 60, col: .78 });
  const BL = 0x35589c, seg = [[N1 + 6, 200], [-400, N0 - 6]]; for (const [a, b] of seg) { for (const s of [-1, 1]) { P.lane(MID + s * .16, a, b, { gap: 0, col: P.YELLOW, w: .13 }); for (const o of [3.55, 3.9]) P.lane(MID + s * o, a, b, { gap: 0, col: BL, w: .16 }); for (const o of [7.3, 10.5, 13.7, 16.9]) P.lane(MID + s * o, a, b); P.lane(MID + s * 19.6, a, b, { gap: 0, col: P.YELLOW, w: .12 }); } }
  for (const [a, b] of [[-300, W0 - 6], [W1 + 6, 300]]) { for (const o of [-.16, .16]) P.lane(-40 + o, a, b, { across: 1, gap: 0, col: P.YELLOW }); for (const o of [3.4, 6.7, 10, 13.2]) for (const s of [-1, 1]) P.lane(-40 + s * o, a, b, { across: 1 }); }
  P.zebra(W0 + .6, W1 - .4, N1 + .4, N1 + 4.6); P.zebra(W0 + .6, W1 - .4, N0 - 4.6, N0 - .4); P.zebra(W0 - 5, W0 - .8, N0 + 1, N1 - 1, 1); P.zebra(W1 + .8, W1 + 5, N0 + 1, N1 - 1, 1); P.mark(MID + .4, N1 + 6.2, W1 - .6, N1 + 6.7); P.mark(W0 + .6, N0 - 6.7, MID - .4, N0 - 6.2);
  for (const o of [5.6, 9, 12.1, 15.3, 18.2]) { P.arrow(MID + o, -10, 0); P.arrow(MID - o, 27, Math.PI); } for (const z of [28, -84]) { P.roadText('버스', MID + 1.9, z, 1.9, 5); P.roadText('버스', MID - 1.9, z - 6, 1.9, 5, Math.PI); }
  for (const x of [W0, W1]) for (const [a, b] of [[N1, 200], [-400, N0]]) X.box(.3, .17, b - a, x, 0, (a + b) / 2, 'conc', [.72, .7, .67]);

  /* ── 네거리 북쪽으로 이어지는 정류장·기둥·출입구·버스 ── */
  stopShape(X, MID - 5.5, -84, 40, 1, q); stopShape(X, MID + 5.5, -150, 40, -1, q); stopShape(X, MID - 5.5, -224, 40, 1, q); exitShape(X, -14, -66, -1, q); exitShape(X, 42, -68, -1, q);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { const x = s < 0 ? W0 - .9 : W1 + .9, z = -66 - i * 35 - (s > 0 ? 14 : 0); if (z < -330) continue; X.box(1.4, 11.8, 1, x, .2, z, 'plain', [.055, .06, .07]); X.box(1.8, .3, 1.4, x, 0, z, 'conc', CC); if (i < 5) P.ad('', i * 2 + (s > 0 ? 1 : 0), 'tall', 1, 1.16, 4.2, x, 8.6, z + .54, 0, 1); for (let k = 0; k < 9; k++) P.L.quad([x - .5, 2 + k * .42, z + .53], [x - .2 + q() * .7, 2 + k * .42, z + .53], [x - .2 + q() * .7, 2.16 + k * .42, z + .53], [x - .5, 2.16 + k * .42, z + .53], 'lit1', [.2, .3, .8, .75], [.2, .62, .72]); }
  const bus = (x, z, ry, col) => { const c = Math.cos(ry), s = Math.sin(ry), b = (w, h, d, a, y, o, k) => X.box(w, h, d, x + a * c + o * s, y, z - a * s + o * c, 'plain', k, { ry }); b(2.5, 2.7, 11, 0, .5, 0, col); b(2.54, 1.1, 10.4, 0, 1.6, .1, [.1, .13, .16]); b(2.3, 1.3, .1, 0, 1.4, 5.5, [.1, .13, .16]); b(2.2, .3, 7, 0, 3.2, 0, [.7, .7, .68]); for (const e of [-3.4, 3.2]) for (const f of [-1, 1]) b(.3, 1, 1, f * 1.15, 0, e, [.05, .05, .055]); };
  const BC = [[.12, .27, .56], [.2, .46, .24], [.66, .13, .1]]; for (const [x, z, r, k] of [[MID - 1.9, -74, .03, 0], [MID - 2, -88, 0, 1], [MID + 1.9, -142, 0, 0], [MID + 8, -98, .3, 2], [MID + 2, -156, 0, 0], [MID - 9, -128, -.2, 2], [MID - 1.9, -214, 0, 0], [MID + 14, -178, .1, 1], [MID - 2, -230, 0, 1], [MID + 9, -240, .2, 0], [70, -46, 1.5, 1], [-72, -34, 1.65, 0], [MID + 7, 84, .1, 0]]) bus(x, z, r, BC[k]);
  for (let i = 0; i < 30; i++) { const z = -66 - q() * 230, o = [8.9, 12.1, 15.3, 18][Math.floor(q() * 4)] * (q() < .5 ? -1 : 1); P.wreck(MID + o, z, Q + (q() - .5) * .5, q() < .06 ? 1 : 0, [[.62, .3, .1], [.6, .6, .58], [.12, .13, .15], [.36, .4, .46], [.7, .7, .68]][i % 5]); }

  /* ── 가로수(은행나무)·가로등·신호등·안내판·사람 크기 소품 ── */
  for (const [x, z] of [[-9, -20], [-9, 22], [-9, 44], [-10, 64], [37.5, 30], [37.5, 55], [38, -21], [39, 70]]) P.tree(x, z, 7.5 + q() * 1.5, { n: 460, bare: .3 }); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1; P.tree(s < 0 ? W0 - 3.4 : W1 + 3.4, -74 - i * 9 - q() * 3, 7 + q() * 2.4, { n: 150, bare: .3, leaf: q() < .8 ? 'ginkgo' : 'zelkova' }); }
  for (const z of [4, 40, 62]) { P.lamp(W0 - .8, z, { side: 1 }); P.lamp(W1 + .8, z + 6, { side: -1 }); } for (let z = -72; z > -330; z -= 34) { P.lamp(W0 - .8, z, { side: 1 }); P.lamp(W1 + .8, z, { side: -1 }); }
  P.signal(W1 + 1.4, N1 + 2, 1); P.signal(W0 - 1.4, N0 - 2, -1); P.signal(W0 - 1.4, N1 + 2, -1); P.signal(W1 + 1.4, N0 - 2, 1); P.roadSign(MID + 11, -62, 0, ['↑ 신논현역  한남대교', '← 서초역   역삼역 →'], { w: 6.4, h: 2.6 }); P.roadSign(-24, -58, 0, ['강남대로  Gangnam-daero'], { w: 4.4, h: 1, y: 4.6 });
  P.bollards(W0 - .7, -22, 60, 2.4); P.bollards(W1 + .7, -22, 60, 2.4); for (const [x, z, r] of [[-15.6, 20, Q], [-15.6, 25, Q], [43.6, 18, -Q], [43.6, 24, -Q], [-53, 4, 0], [48, 27, 0]]) P.bench(x, z, r); for (const [x, z] of [[-15.8, 1], [43.8, 12], [-53, 36]]) { X.box(1.1, 1.85, .8, x, .1, z, 'plain', [.62, .12, .1]); X.box(.9, 1.1, .06, x, .7, z + .42, 'plain', [.2, .26, .3]); }

  /* ── 침공 흔적 ── */
  for (const [x, z, r] of [[25, -8, 3.6], [-1, -2, 3], [27, 22, 2.8], [6, 27, 2.6], [4, -44, 4.2], [-16, -40, 3], [-44, 26, 2.6], [48, -40, 3], [23, 56, 2.8], [-52, -30, 2.4]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[4, -40, 6, 3, .45], [26, -4.6, 6, 3, .45], [-26, -1, 12, 4, .9], [-26, 26, 11, 4, .9], [54, 11, 11, 4, .9], [-60, 4, 7, 6, .8], [58, -20, 9, 6, 1], [-60, 50, 8, 8, 1.1], [-80, -84, 34, 30, 5], [-86, -62, 16, 10, 2.4], [-44, -62, 9, 8, 1.6], [62, -64, 10, 8, 1.8], [38, -92, 8, 9, 1.4]]) P.heap(x, z, w, d, h, w > 20 ? 34 : 12);
  for (let i = 0; i < 7; i++) X.box(1, 6 + q() * 12, 1, -92 + i * 4.4, 0, -98 + q() * 26, 'conc', [.5, .49, .47], { rz: (q() - .5) * .16 }); X.box(20, .6, 13, -78, 8, -92, 'conc', [.5, .49, .47], { rz: .3, under: 1, back: 1 });   // 무너진 건물의 남은 기둥과 바닥판
  P.debris(64, 60, 260); for (const [x, z, r, f] of [[-68, -44, .2], [72, -36, 1.6], [66, -50, 1.4, 1], [26, 72, 1.5], [0, 74, 1.7], [-30, -62, .5]]) P.wreck(x, z, r, f, [[.62, .3, .1], [.5, .5, .5], [.2, .24, .3]][Math.abs(x) % 3]);
  for (const [x, y, z, s] of [[56, 1.2, -27, 1.7], [-78, 4, -82, 3], [58, .9, -20, 2], [47, 44, -124, 4]]) P.fire(x, y, z, s); for (const a of [[56, 2, -27, 1.6, 16, 5], [-78, 6, -84, 6, 60, 12], [66, 58, -140, 8, 70, 11], [-150, 60, -300, 18, 120, 9]]) P.smoke(...a);
  // 광고 칸
  P.ad('kkachi', 1, 'board', 0, 11, 6.2, -34.5, 24, -80.6); P.ad('', 4, 'board', 1, 12, 6.8, 74, 40, -81.6, 0, 2); P.ad('dokkaebi', 2, 'wide', 0, 14, 3.4, -28, 60, -111.6); P.ad('', 7, 'wide', 0, 13, 3.2, 55, 22, -128.6);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-5, 45], B: [24, -50] } }, sides: [], covers, cam: { el: [11, 15], lift: [.18, .32] },
  // 해는 동쪽(화면 오른쪽 안)에서 낮게
  weather: { sky: { top: 0x4a86c0, mid: 0x9cc4dc, horizon: 0xf6d9ac, ground: 0x6a6a64, sunDir: [.72, .24, -.6], sunColor: 0xffe0a8, sunSize: 800, sunGlow: 1, stars: 0, clouds: .3, cloudColor: 0xf4e6d8 } }, mood: { sun: [10, 8, 5] },
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 },
  license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation', builders, build,
};
