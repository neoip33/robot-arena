// 서울 덧칸 "방송국 거리" 전장: 시청 북서쪽, 세종대로 서쪽의 신문사·방송국 거리(밤). 보수가 방송국을 차지하고 전광판으로 방송을 내보냄. 송신탑이 쓰러지거나 본관이 무너지면 방송이 끊김(보이는 것만, 계산과 무관)
// 자리: 전장 가운데 = 동경 126.975305, 북위 37.568378. 지도를 217도 돌림(화면 안쪽 = 실제 남동쪽, 시청 쪽. 카메라는 북서쪽 학교 마당에 섬). 윤호가 지도에 동그라미 친 두 건물이 화면 안쪽에 나란히 섬(2026-12-27)
//   다시 굽기: python3 -I tools/maps/place-data.py --bld bld.parquet --lon 126.975305 --lat 37.568378 --rot 217 --r 620 --south 230 --dem 6500 --step 200 --clear=-64,-60,64,66 (언론사·호텔·시청·의회·성당 자리는 --drop, 구운 뒤 건물 이름 n은 모두 지움)
// 치수: 실측(자료) = 건물 자리·윤곽 Overture 지도 / 호텔 84m / 시의회 시계탑 46.6m, 시계 세 면(자리는 사진대로 남동쪽 모서리)(go.seoul.co.kr 2023-08-24) / 시청 새 청사 44.2m, 옛 청사(도서관) 30m, 프레스 건물 76.6m(지도)
//   거리 사진(2026-12-27 윤호, 지도 거리뷰 두 장)에서 = 본관은 붉은 벽돌에 네모난 창이 줄지은 벽, 위 두 층쯤은 안으로 기운 초록 금속 지붕과 검은 창구멍, 유리 차양 입구, 깃대 셋, 소나무 화단, 경비 초소 / 별관은 짙은 회색 가로 판벽 / 길은 붉은 블록 인도, 노란 선, 검은 볼라드
//   추정 = 본관 높이(지도에 없음, 사진의 창 줄로 어림한 벽 26.4m + 지붕 6.4m, 9~10층쯤), 별관 높이(20m), 송신탑 36m, 시의회 몸체 17m, 성당 높이, 대한문 크기
// 일부러 다르게 한 것: 두 건물은 자리와 바닥 크기(본관 41.6×54.4m, 지도 41.7×55.6 / 별관 38.4×28.8m, 지도 40.3×28.2)를 지키고, 서로 반대로 약 25도씩 비스듬한 방향만 바로 세움(엄폐물 계산이 네모라서). 전광판·옥상 철탑·접시는 실제에 없는 것(보수가 달았다는 설정)
//   두 건물 앞의 낮은 건물 셋은 실제 자리(하나는 4m 옮김), 나머지 앞마당과 담장은 점령군이 밀어내고 중계차 마당으로 씀. 카메라 뒤(실제 북서쪽)의 높은 건물은 안 그림
//   이름은 모두 지어낸 것(미리내방송, 늦달신문: 2026-12-26 웹 검색에서 같은 이름의 회사를 못 찾음). 실제 회사의 간판·상표·색은 쓰지 않음
//   호텔·시청·시의회·성당·도서관·대한문은 싸움터 밖 배경이고 부서지지 않음. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/seoul-broadcast.js
import { makePlaceKit } from '../kit/place-kit.js';
import { NIGHT } from '../kit/war-skin.js';
import station from '../seoul-real/place-station.js';
const Q = Math.PI / 2, V = import.meta.url;
// 부서지는 건물: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상, 더할 값] (한 칸 3.2m, 높이 4 + 3.2×위층. 1~2층은 4족이 오름). 첫 줄 = 방송국 본관(사진의 붉은 벽돌 건물), 둘째 줄 = 별관(회색 판벽 건물)
const ON = { x: 33.6, z: -41, w: 41.6, d: 54.4, h: 26.4, top: 6.4 }, ANX = { x: -34, z: -42, w: 38.4, d: 28.8, h: 20 };
const BLD = [[ON.x, ON.z, 13, 17, 7, 1, 0, { id: 'onair', hp: 760, lit: 2.4, tank: 0, watch: 1, allWin: 1, plain: 1 }], [ANX.x, ANX.z, 12, 9, 5, 2, 0, { id: 'annex', hp: 620, lit: 2, tank: 0, watch: 1, allWin: 1, plain: 1 }],
  [-18, 9, 5, 4, 1, 3, 1], [33, 19.4, 4, 4, 2, 0, 1], [-44, 28, 4, 5, 1, 4, 1]];
// 사진의 외벽: 1번 = 붉은 벽돌과 살구빛 블라인드 창, 2번 = 짙은 회색 가로 판벽
const BRICK = [.5, .22, .16], GRN = [.23, .33, .25], ST0 = NIGHT.styles, WIN = { x0: .2, x1: .8, y0: .17, y1: .83 };
const SKIN = { key: 'broadcast', win: WIN, sill: .3, styles: [ST0[0], { base: '#7d4a3e', trim: '#6e4238', kind: 'brick', dirt: '#1c100c', own: 1 }, { base: '#5d646c', trim: '#535a62', kind: 'panel', dirt: '#14171b', own: 2 }, ST0[3], ST0[4], ST0[5]],
  paint(g, S, q, H) { const B = NIGHT.paint.call(this, g, S, q, H), u = S / 192, W = B.W; let st = null;
    return { ...B, wall(s) { st = s; B.wall(s); if (s.own === 2) for (let y = 0; y < S; y += 16 * u) { g.fillStyle = `rgba(${q() < .5 ? '0,0,0' : '210,222,235'},${q() * .1})`; g.fillRect(0, y, S, 15 * u); g.fillStyle = 'rgba(8,10,14,.5)'; g.fillRect(0, y, S, 1.6 * u); } },
      glassDark(v) { if (!st || !st.own) return B.glassDark(v); const br = st.own === 1, a = br ? [150, 112, 88] : [104, 116, 128], k = .62 + v * .13, gr = g.createLinearGradient(0, W.y, W.w * .3, W.y + W.h); gr.addColorStop(0, `rgb(${a.map(n => n * k | 0)})`); gr.addColorStop(1, `rgb(${a.map(n => n * k * .5 | 0)})`); g.fillStyle = gr; g.fillRect(W.x, W.y, W.w, W.h);
        if (br) for (let y = 0; y < W.h; y += 5 * u) { g.fillStyle = 'rgba(40,24,16,.22)'; g.fillRect(W.x, W.y + y, W.w, 1.6 * u); } g.fillStyle = '#1b1a1a'; g.fillRect(W.x, W.y + W.h * .72, W.w, 4 * u); g.strokeStyle = '#1b1a1a'; g.lineWidth = 6 * u; g.strokeRect(W.x + u, W.y + u, W.w - 2 * u, W.h - 2 * u); } }; } };
const JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4], BUS = [11.2, 3.4, 2.7], OB = [10.4, 3.6, 3], MH = 36;
const OBJ = [
  ['mast', '방송 송신탑', -55, -10, 0, [6, MH, 6], 260, .35],
  ['obvan', '방송 중계차', -38.4, -25, .1, OB, 200, .8], ['obvan', '방송 중계차', 13.9, -11.6, -.12, OB, 200, .8], ['obvan', '방송 중계차', 10.8, 49.4, .08, OB, 200, .8],
  ['dish', '위성 접시', 56.5, -3, 0, [6, 6.4, 6], 140, .5], ['dish', '위성 접시', -33.8, 31.5, 0, [6, 6.4, 6], 140, .5],
  ['ledwall', '거리 전광판', 56, 16, -.4, [14, 11, 2.2], 220, .8],
  ['lattice', '붉은 감시탑', 61.4, 40.2, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', -61.5, 10, 0, TWR, 150, .4],
  ['jersey', '콘크리트 방호벽', -37.5, 57.5, .05, JER, 80, .3], ['jersey', '콘크리트 방호벽', 30.4, 58.5, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', 37.8, 27.8, .2, JER, 80, .3],
  ['container', '점령군 컨테이너', -61.8, -40, Q, [6.5, 2.6, 2.6], 300, 1], ['crates', '점령군 물자 상자', -61.6, 54.9, .1, [4, 1.8, 2], 80, .45],
  ['car', '버려진 승용차', 45.6, 58.4, 0, CAR, 80, .45], ['car', '불탄 승용차', -21.2, 58.4, 0, CAR, 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt, e], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 83 + i * 7, hurt, ...e }]);

const ST = [.34, .36, .4], DK = [.075, .08, .1], RED = [.62, .12, .08], WH = [.72, .72, .7], CC = [.5, .49, .47];
/* 방송 화면 한 장에 네 장면 + 끊긴 화면. 모든 전광판이 같은 그림을 보므로 그림의 자리만 옮기면 한꺼번에 바뀜 */
const NF = 5, LINES = [['속보', '수리는 계획대로 진행 중입니다', '#7a160e'], ['안내', '사람은 건물 밖으로 나오지 마십시오', '#10243c'], ['공지', '고장 난 것은 고칩니다', '#5a2c06'], ['방송 중', '이 방송은 보수가 관리합니다', '#141a26']];
let AIRTEX = null, MAST = null;
function screenTex(K) { const W = 1024, H = 576; return K.canvasTex(W, H * NF, g => { const r = K.rnd(12); g.textBaseline = 'middle';
  for (let k = 0; k < NF; k++) { const y = (NF - 1 - k) * H; g.save(); g.beginPath(); g.rect(0, y, W, H); g.clip(); g.translate(0, y);   // k번째 장면은 아래에서 k칸 위
    if (k === NF - 1) { g.fillStyle = '#07080a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const v = 20 + r() * 60 | 0; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(r() * W, r() * H, 6 + r() * 22, 3); } g.fillStyle = '#8a9096'; g.font = 'bold 84px "Noto Sans KR", sans-serif'; g.textAlign = 'center'; g.fillText('신호 없음', W / 2, H / 2); g.restore(); continue; }
    const [tag, txt, bg] = LINES[k], gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg); gr.addColorStop(1, '#05070b'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // 보수의 주황 정사각 격자 문양
    g.strokeStyle = '#ff8a2a'; g.lineWidth = 9; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = W / 2 - 129 + i * 90, z = 62 + j * 90; if (i === 1 && j === 1) { g.fillStyle = '#ffb060'; g.fillRect(x, z, 78, 78); } else g.strokeRect(x + 5, z + 5, 68, 68); }
    g.fillStyle = '#f3f0e6'; g.fillRect(0, 368, W, 134); g.fillStyle = '#c8341c'; g.fillRect(0, 368, 230, 134); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 62px "Noto Sans KR", sans-serif'; g.fillText(tag, 115, 437, 210); g.fillStyle = '#15181d'; g.textAlign = 'left'; g.font = 'bold 56px "Noto Sans KR", sans-serif'; g.fillText(txt, 252, 437, 752);
    g.fillStyle = '#d8dde2'; g.font = '34px "Noto Sans KR", sans-serif'; g.fillText('미리내방송', 30, 540); g.textAlign = 'right'; g.fillText('생방송', W - 30, 540); g.fillStyle = 'rgba(0,0,0,.2)'; for (let z = 0; z < H; z += 6) g.fillRect(0, z, W, 2); g.restore(); } }, { linear: true }); }

function builders(ctx) { const { THREE, K, WC, base } = ctx, add = (g, G) => g.add(G.mesh(WC.wallM)); AIRTEX = screenTex(K);
  const live = new THREE.MeshBasicMaterial({ map: AIRTEX }), dead = new THREE.MeshBasicMaterial({ map: AIRTEX, color: 0x33363c }); for (const m of [live, dead]) ctx.addHide && ctx.addHide(m);
  // 전광판 한 장(가로 4 × 세로 4 조각이라 건물이 층째 무너질 때 같이 쪼개짐)
  const screen = (g, w, h, x, y, z, { ry = 0, rz = 0, off } = {}) => { const e = new THREE.PlaneGeometry(w, h, 4, 4), u = e.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, .002 + u.getY(i) * (1 / NF - .004)); const m = new THREE.Mesh(e, off ? dead : live); m.position.set(x, y, z); m.rotation.set(0, ry, rz); g.add(m); return m; };
  ctx.K.airScreen = screen;
  // 네 다리 철탑(붉은색·흰색 띠). s = 밑 너비, y0부터 높이 h
  const tower = (G, x, z, y0, h, s, n) => { for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, wa = s * (1 - a * .82) / 2, wb = s * (1 - b * .82) / 2, col = k % 2 ? WH : RED, H = h / n; for (const i of [-1, 1]) for (const j of [-1, 1]) { const l = Math.hypot(H, wa - wb), t = Math.atan2(wa - wb, H); G.box(.34, l, .34, x + i * (wa + wb) / 2, y0 + a * h, z + j * (wa + wb) / 2, 'plain', col, { rz: i * t, rx: -j * t }); }
      const L = Math.hypot(2 * wa, H), an = Math.atan2(2 * wa, H); for (const j of [-1, 1]) for (const i of [-1, 1]) { G.box(.15, L, .15, x, y0 + a * h - (L - H) / 2, z + j * (wa + wb) / 2, 'plain', col, { rz: i * an, back: 1 }); G.box(.15, L, .15, x + j * (wa + wb) / 2, y0 + a * h - (L - H) / 2, z, 'plain', col, { rx: i * an, back: 1 }); }
      for (const j of [-1, 1]) { G.box(wa * 2, .2, .2, x, y0 + a * h, z + j * wa, 'plain', col); G.box(.2, .2, wa * 2, x + j * wa, y0 + a * h, z, 'plain', col); } } G.cyl(.16, .07, h * .16, x, y0 + h, z, RED, 6); };
  // 위성 접시: 얕은 그릇과 받침. 위로 비스듬히 봄
  const bowl = (G, x, y, z, r, ry, tilt = .8, col = [.8, .81, .82]) => { const N = 16, P = (k, a) => { const q = k / 3 * r, d = (k / 3) ** 2 * r * .34, u = Math.cos(a) * q, v = Math.sin(a) * q, yy = v * Math.cos(tilt) + d * Math.sin(tilt), f = -v * Math.sin(tilt) + d * Math.cos(tilt); return [x + u * Math.cos(ry) + f * Math.sin(ry), y + yy, z - u * Math.sin(ry) + f * Math.cos(ry)]; };
    for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832, s = .72 + .28 * Math.sin(a), c = col.map(v => v * s), d = col.map(v => v * .5); if (k) G.poly([P(k, a), P(k + 1, a), P(k + 1, b), P(k, b)], 'plain', [[0, 0], [1, 0], [1, 1], [0, 1]], c); else G.poly([P(0, a), P(1, a), P(1, b)], 'plain', [[0, 0], [1, 0], [1, 1]], c); G.poly(k ? [P(k, b), P(k + 1, b), P(k + 1, a), P(k, a)] : [P(1, b), P(1, a), P(0, a)], 'plain', k ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [1, 0], [1, 1]], d); }
    const f = [Math.sin(ry) * Math.cos(tilt), Math.sin(tilt), Math.cos(ry) * Math.cos(tilt)]; for (let i = 1; i < 6; i++) G.box(.12, r * .16, .12, x + f[0] * r * .16 * i, y + f[1] * r * .16 * i - r * .08, z + f[2] * r * .16 * i, 'plain', DK); G.box(.4, .4, .4, x + f[0] * r * .9, y + f[1] * r * .9 - .2, z + f[2] * r * .9, 'plain', RED); };
  const rub = (G, w, d, n, rr, col = CC) => { for (let i = 0; i < n; i++) G.chunk(.18 + rr() * .5, (rr() - .5) * w, .05, (rr() - .5) * d, rr, col); };
  // 본관(붉은 벽돌): 벽 위에 안으로 기운 초록 금속 지붕. 한 칸(3.2m)씩 나눠 그려, 반파 때 뜯긴 자리는 비고 무너질 때 층과 함께 떨어짐(collapse-fx.js)
  const sheets = (G, n, W, D, rr) => { for (let i = 0; i < n; i++) { const k = .7 + rr() * .5; G.box(1.6 + rr() * 2.6, .1, 1.4 + rr() * 2, (rr() - .5) * W, .4 + rr() * 2.4, (rr() - .5) * D, 'plain', GRN.map(v => v * k), { ry: rr() * 6.28, rx: (rr() - .5) * .9, rz: (rr() - .5) * .9 }); } };
  const bricks = (G, n, W, D, rr, y = .1) => { for (let i = 0; i < n; i++) { const k = .6 + rr() * .7; G.box(.5 + rr() * .9, .3 + rr() * .5, .4 + rr() * .7, (rr() - .5) * W, y + rr() * rr() * 1.6, (rr() - .5) * D, 'plain', BRICK.map(v => v * k), { ry: rr() * 6.28, rx: rr() * .8, rz: rr() * .8 }); } };
  const hall = (g, c, st, rr) => { const G = new WC.Geo(), { w, d, h, top } = ON, F = d / 2, W = w / 2, IN = 3, sd = c.b.side || 1; if (st === 3) { bricks(G, 170, w * 1.12, d * 1.1, rr); bricks(G, 70, w * .9, 7, rr, .2); for (const e of [F + 2, F - 8, -4]) { const g2 = new WC.Geo(); sheets(g2, 16, w, 9, rr); const m = g2.mesh(WC.wallM); m.position.z = e; g.add(m); } bowl(G, 9, 3, 12, 2.4, .6, .5); for (let i = 0; i < 8; i++) G.box(.3, 5 + i % 3 * 2.4, .3, -8 + i * 1.8, .6, 14 - i * 2, 'plain', i % 2 ? RED : WH, { rz: 1.1 + i * .1, ry: i }); screen(g, 9, 5, -10, 2.2, F + 3, { rz: .3, off: 1 }); return add(g, G); }
    const gone = (x, y, z) => st === 2 && Math.hypot(x + sd * W * .3, y - h - 1, (z - F + 1) * .8) < W * 1.24;   // war-city.js가 반파 때 뜯어내는 자리와 같은 공
    const side = (o, u, n, k) => { const L = k * 3.2, at = (s, t, dz = 0) => { const m = Math.min(L - IN * t, Math.max(IN * t, s)), e = .3 - IN * t + dz; return [o[0] + u[0] * m + n[0] * e, h + .3 + top * t, o[1] + u[1] * m + n[1] * e]; }, col = GRN.map(v => v * (n[1] ? 1 : n[0] > 0 ? .72 : .86));
      for (let i = 0; i < k; i++) { const a = i * 3.2, b = a + 3.2, m = at((a + b) / 2, .5); if (gone(...m)) { const e = at((a + b) / 2, .1); if (!gone(e[0] * .8, e[1], e[2])) G.box(2.4, .1, 1.6, e[0], h - .6, e[2] + n[1] * .5, 'plain', col.map(v => v * .7), { rx: 1.1, ry: i, rz: .4 }); continue; } const kk = .9 + rr() * .2, c2 = col.map(v => v * kk), P4 = (a, b, t0, t1, cc, dz = 0) => G.poly([at(a, t0, dz), at(b, t0, dz), at(b, t1, dz), at(a, t1, dz)], 'plain', [[0, 0], [1, 0], [1, 1], [0, 1]], cc);
        P4(a, b, 0, 1, c2); for (const s of [0, 1.07, 2.13]) P4(a + s, a + s + .14, .04, 1, c2.map(v => v * 1.35), .07);   // 이어 붙인 솔기
        if (i % 2 === 1 && i < k - 1) { P4(a + .5, b - .5, .1, .5, [.03, .034, .038], .1); P4(a + .3, b - .3, .5, .56, col.map(v => v * .6), .5); if (!st && rr() < .3) P4(a + .7, b - .7, .14, .3, [.75, .5, .24], .14); }
        const E = at((a + b) / 2, 0); G.box(n[1] ? 3.2 : .9, .55, n[1] ? .9 : 3.2, E[0], h - .1, E[2], 'plain', [.2, .14, .12]); } };
    side([-W, F], [1, 0], [0, 1], 13); side([W, F], [0, -1], [1, 0], 17); side([-W, -F], [0, 1], [-1, 0], 17); if (st < 2) G.box(w - IN * 2, .3, d - IN * 2, 0, h + top + .2, 0, 'conc', [.4, .42, .42]);
    // 보수가 벽에 건 화면(창 줄 왼쪽), 입구 위 이름
    const t = st === 2 ? .14 : 0, sy = 16.4 - (st === 2 ? 5 : 0); G.box(17, 10, .7, -10.4, sy - 5, F + .5, 'plain', DK, { rz: t }); screen(g, 16, 9, -10.4, sy, F + .92, { rz: t, off: st > 1 }); K.sign(g, '미리내방송', '#1a1210', '#ffe2b0', 11, 1.9, 10, 7.2, F + .3, { w: 512, h: 88, glow: st ? 0 : 3, border: false });
    // 유리 차양 입구, 계단, 깃대 셋, 경비 초소
    G.box(11, 3.8, .3, 10, 0, F + .16, 'plain', [.18, .26, .3]); for (let i = 0; i <= 6; i++) G.box(.14, 3.8, .3, 4.5 + i * 1.83, 0, F + .3, 'plain', [.6, .62, .64]); G.box(14, .3, 4.4, 10, 4.3, F + 2.2, 'plain', [.3, .4, .44], { under: 1, rx: st ? .16 : .04 }); for (const x of [3.6, 10, 16.4]) G.box(.22, 4.3, .22, x, 0, F + 4, 'plain', ST); for (let i = 0; i < 3; i++) G.box(14, .16 * (3 - i), 1 + i * .5, 10, 0, F + .5, 'conc', CC);
    if (st < 2) for (let i = 0; i < 3; i++) { const x = -4.4 + i * 2, hh = 11 + (i === 1 ? 1 : 0); G.cyl(.09, .06, hh, x, 0, F + 3.4, [.7, .72, .74], 6); G.box(1.5, 1, .05, x + .8, hh - 1.3, F + 3.4, 'plain', i === 1 ? [.75, .3, .08] : [.5, .5, .48], { rz: -.12, ry: .3 }); }
    G.box(2.2, 2.6, 2, -18.6, 0, F + 3, 'plain', [.46, .47, .47]); G.box(2.6, .3, 2.4, -18.6, 2.6, F + 3, 'plain', [.4, .12, .09]); G.box(1.7, 1, .1, -18.6, 1.2, F + 4.02, 'plain', DK);
    if (st) { bricks(G, st * 26, w * .9, 6, rr); const g2 = new WC.Geo(); bricks(g2, st * 34, w, 5, rr); if (st > 1) sheets(g2, 14, w, 6, rr); const m = g2.mesh(WC.wallM); m.position.z = F + 2; g.add(m); }
    if (st < 2) { const y = h + top + .5; G.box(9, .8, 9, 7, y, -4, 'conc', CC); tower(G, 7, -4, y + .8, 15, 5.2, 6); bowl(G, -9, y + 3, 8, 2.9, .4); bowl(G, -13, y + 2.6, -2, 2.3, -.6); for (const [x, z] of [[-9, 8], [-13, -2]]) G.box(.5, 2.6, .5, x, y, z, 'plain', ST); K.glow(g, 7, y + 18.4, -4, 5, 5, 0xff3a22, .9); K.glow(g, -10.4, sy, F + 2, 20, 13, 0xffa060, .16); } add(g, G); };
  return { ...station.builders(ctx), 
    // 방송국 두 채: 원래 건물 그림(외벽은 위 SKIN) 위에 지붕·화면·입구를 붙임. 층째 무너질 때(collapse-fx.js) 같이 무너짐
    shop(g, c, st, rr) { base.shop(g, c, st, rr); if (c.key === 'onair') return hall(g, c, st, rr); if (c.key !== 'annex') return; const G = new WC.Geo(), { w, d, h } = ANX, F = d / 2;
      if (st === 3) { for (let i = 0; i < 26; i++) { const k = .7 + rr() * .6; G.box(1.6 + rr() * 2, .12, 1 + rr() * 1.4, (rr() - .5) * w, .4 + rr() * 2, (rr() - .5) * (d + 6), 'plain', [.27 * k, .3 * k, .34 * k], { ry: rr() * 6, rx: rr() - .5, rz: rr() - .5 }); } screen(g, 9, 5, 5, 2.4, F - 3, { rz: .3, off: 1 }); return add(g, G); }
      const t = st === 2 ? .16 : 0, y = st === 2 ? 9 : 13; G.box(20.2, 11.8, .7, 0, y - 5.9, F + .45, 'plain', DK, { rz: t }); screen(g, 19.2, 10.8, 0, y, F + .86, { rz: t, off: st > 1 });
      G.box(15, 3.7, .3, 0, 0, F + .16, 'plain', [.2, .27, .32]); for (let i = 0; i <= 7; i++) G.box(.16, 3.7, .3, -7.5 + i * 2.14, 0, F + .3, 'plain', [.6, .62, .64]); K.sign(g, '미리내방송 별관', '#14181e', '#e8edf2', 13, 1.5, 0, 5.4, F + .3, { w: 512, h: 60, glow: st ? 0 : 2, border: false });
      if (st < 2) { bowl(G, -13, h + 3, 2, 2.8, .5); bowl(G, 12, h + 2.6, 4, 2.2, -.4); for (const [x, z] of [[-13, 2], [12, 4]]) G.box(.5, 2.6, .5, x, h, z, 'plain', ST); K.glow(g, 0, y, F + 2, 24, 15, 0xffa060, .16); } add(g, G); },
    // 땅에 선 송신탑. 다 부서지면 통째로 바깥쪽(왼쪽)으로 쓰러짐(build의 tick이 g를 눕힘)
    mast(g, c, st, rr) { const G = new WC.Geo(); g.rotation.z = 0; MAST = { g, st, t: 0 }; G.box(8, .8, 8, 0, 0, 0, 'conc', CC); for (const i of [-1, 1]) for (const j of [-1, 1]) G.box(1.4, 1.5, 1.4, i * 2.7, 0, j * 2.7, 'conc', CC); tower(G, 0, 0, 1, MH - 5, 5.6, 9); bowl(G, 0, 14, 2.3, 1.5, 0, .3); bowl(G, 1.9, 19, 0, 1.3, Q, .2); bowl(G, -1.6, 22, .4, 1.1, -Q, .2);
      if (st > 0) rub(G, 9, 9, st * 8, rr); add(g, G); K.blob(g, 0, 0, 10, 10, .45); if (st < 3) K.glow(g, 0, MH + .4, 0, 5, 5, 0xff3a22, .9); if (st === 2) g.rotation.z = .05; },
    // 방송 중계차: 흰 상자차, 옆면 색 띠, 지붕 접시
    obvan(g, c, st, rr) { const G = new WC.Geo(), hurt = st > 1, k = hurt ? .45 : 1, body = [.66 * k, .68 * k, .7 * k]; K.blob(g, 0, 0, 12, 4.4, .5); if (st === 3) { G.box(9, .8, 2.6, 0, .3, 0, 'plain', DK); rub(G, 11, 4, 16, rr, [.3, .3, .32]); bowl(G, 2, 1.2, 2, 1.3, .4, .4); return add(g, G); }
      G.box(7.6, 2.9, 2.9, -1.3, .7, 0, 'pn1', body); G.box(2.4, 2.2, 2.7, 3.8, .7, 0, 'plain', body); G.box(.1, 1, 2.3, 5.02, 1.8, 0, 'plain', DK); for (const s of [-1, 1]) { G.box(7.7, .5, .06, -1.3, 1.5, s * 1.47, 'plain', [.75 * k, .32 * k, .08 * k]); G.box(1.5, 1, .06, 3.7, 1.8, s * 1.37, 'plain', DK); for (const x of [-4, -2.7, 3.6]) G.cyl(.5, .5, .3, x, .5, s * 1.35, DK, 10, { axis: 'z' }); } G.box(9.4, .3, 2.4, 0, .5, 0, 'plain', DK);
      G.box(.3, 1, .3, -3, 3.6, 0, 'plain', ST); bowl(G, -3, 4.7, 0, 1.5, .3, hurt ? .2 : .8); G.box(.12, st ? 1.6 : 4.4, .12, .6, 3.6, -.9, 'plain', ST, { rz: st ? .4 : 0 }); add(g, G); for (const s of [0, 1]) K.sign(g, '미리내방송', '#c8cacc', '#223248', 4.4, .8, -1.4, 2.7, s ? 1.49 : -1.49, { w: 320, h: 58, glow: 0, border: false, ry: s ? 0 : Math.PI }); },
    dish(g, c, st, rr) { const G = new WC.Geo(); K.blob(g, 0, 0, 7.4, 7.4, .45); G.box(3.4, .6, 3.4, 0, 0, 0, 'conc', CC); if (st === 3) { bowl(G, .4, 1.1, .6, 2.7, .7, 1.4, [.5, .5, .52]); rub(G, 7, 7, 14, rr); return add(g, G); } G.cyl(.7, .5, 2.8, 0, .6, 0, ST, 8); bowl(G, 0, 3.6, 0, 2.9, .4, st > 1 ? .25 : .75, st ? [.6, .6, .6] : undefined); if (st) rub(G, 7, 7, st * 5, rr); add(g, G); },
    // 길가에 세운 큰 전광판: 화면은 남쪽을 봄
    ledwall(g, c, st, rr) { const G = new WC.Geo(), [w, h, d] = c.size; K.blob(g, 0, 0, w + 1.6, d + 2, .45); if (st === 3) { G.box(w - 1, .6, 7, 0, .2, 0, 'plain', DK, { rx: .08 }); rub(G, w, 7, 20, rr, [.3, .3, .32]); for (const s of [-1, 1]) G.box(.5, 2.6, .5, s * 5, 0, 0, 'plain', ST, { rz: s * .3 }); return add(g, G); }
      for (const s of [-1, 1]) { G.box(.7, h, .7, s * (w / 2 - 1.6), 0, -.5, 'plain', ST); G.box(1.8, .6, d + .8, s * (w / 2 - 1.6), 0, 0, 'conc', CC); } const t = st > 1 ? .1 : 0; G.box(w, 8, .8, 0, h - 8, .1, 'plain', DK, { rz: t, back: 1 }); G.box(w - 3, .3, 1.4, 0, h - 8.6, .2, 'plain', ST, { under: 1 }); add(g, G); screen(g, w - .6, 7.4, 0, h - 4, .54, { rz: t, off: st > 1 }); if (st < 2) K.glow(g, 0, h - 4, 1.2, 18, 12, 0xffa060, .14); },
  }; }

// 실제 자리(동경 126.9760, 북위 37.5684에서 동쪽 X, 북쪽 Y m) → 전장 좌표
const C0 = -.7986, S0 = .6018, G2 = (X, Y) => [C0 * (X + 61.3) - S0 * (Y + 2.4), -S0 * (X + 61.3) - C0 * (Y + 2.4)], dirRy = (nx, ny) => Math.atan2(C0 * nx - S0 * ny, -S0 * nx - C0 * ny);
async function build(ctx) {
  const { K, groups, stage, tick, THREE, WC } = ctx, D = await (await fetch(new URL('./seoul-broadcast.json', V))).json(), P = makePlaceKit(ctx, { seed: 521, look: [.54, .56, .66], gnd: [.36, .37, .42], war: .3, dmg: .32, lit: .15, leafK: .5, white: 0x85868a, yellow: 0x7c6530, warm: [[-34, -18, 24, .45], [40, 26, 16, .4], [30, -8, 18, .3]] }), { X, q } = P, Y = P.Y, scr = K.airScreen, SG = groups.signs, poly = l => l.map(v => G2(...v));
  P.towers(D.near, { skip: (x, z, b) => Math.abs(x) < 110 && z > 56 && b.h > 10 }); P.hills(D.dem, { near: 620, haze: 0x26304c, haze0: .5, far: 9000 }); await ctx.br();

  /* ── 왼쪽 뒤 고층 호텔(실제 자리·84m) ── */
  { P.prism(poly([[47, 11], [48, -49], [68, -49], [67, 12]]), 0, 84, 'strip', [.86, .84, .82]); const ry = dirRy(-1, 0), [x, z] = G2(46.4, -22), [nx, nz] = [Math.sin(ry), Math.cos(ry)]; X.box(27, 15.6, .6, x, 38, z, 'plain', DK, { ry }); scr(SG, 26, 14.6, x + nx * .5, 45.8, z + nz * .5, { ry }); K.sign(SG, '늦달신문', '#f0ece0', '#1c2a3c', 22, 5, x + nx * .5, 72, z + nz * .5, { w: 512, h: 116, glow: 2, border: false, ry }); }
  // 세종대로 건너편 프레스 건물의 화면
  { const ry = dirRy(-1, 0), [x, z] = G2(144.2, -110), [nx, nz] = [Math.sin(ry), Math.cos(ry)]; X.box(31, 18, .8, x, 44, z, 'plain', DK, { ry }); scr(SG, 30, 16.9, x + nx * .6, 53, z + nz * .6, { ry }); }

  /* ── 배경 랜드마크(안 부서짐): 시의회 시계탑, 성당, 시청 새 청사, 대한문 ── */
  // 시의회 본관(윤호 사진 2026-12-27): 흰 몸체, 남동쪽 모서리에 세로 홈이 난 높은 흰 탑과 시계. 밤에도 방향을 알 수 있게 탑만 밝게
  { const c = [.98, .97, .93], [tx, tz] = G2(69, -106), w = c.map(v => v * 1.35); P.prism(poly([[53, -89], [25, -89], [25, -99], [17, -107], [49, -136], [59, -136], [58, -113], [75, -112], [74, -53], [52, -54]]), 0, 17, 'stone', c.map(v => v * .95));
    for (const [r, y, h, k] of [[4.8, 0, 44.6, 1], [5.5, 43.4, 1, .8], [5.1, 44.6, 2, 1]]) X.box(r * 2, h, r * 2, tx, y, tz, 'plain', w.map(v => v * k), { ry: dirRy(0, 1) });
    for (const [nx, ny] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const ry = dirRy(nx, ny), at = (u, d) => G2(69 + nx * (4.8 + d) - ny * u, -106 + ny * (4.8 + d) + nx * u), B = (u, y, bw, bh, col, d = .06) => { const [x, z] = at(u, d); X.box(bw, bh, .16, x, y, z, 'plain', col, { ry }); }; for (const u of [-1.7, 1.7]) B(u, 3, .9, 31, [.1, .1, .12]); if (nx < 0) continue;   // 시계는 세 면
      const [cx, cz] = at(0, .08); K.sign(SG, ' ', '#fff6dc', '#20242a', 5.4, 5.4, cx, 38.8, cz, { w: 32, h: 32, glow: 2, border: false, ry }); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; B(Math.sin(a) * 2.2, 38.8 + Math.cos(a) * 2.2 - .28, i % 3 ? .3 : .56, .56, [.08, .08, .1], .2); } B(0, 38.8, .34, 1.9, [.06, .06, .08], .26); B(.7, 38.6, 1.5, .4, [.06, .06, .08], .26); }
    K.glow(SG, tx, 39, tz + 8, 16, 16, 0xfff0c8, .22); }
  // 성당(윤호 사진): 밝은 화강암 벽, 둥근 아치 창, 주황 기와, 네모 큰 탑과 둥근 탑. 실제 자리는 본관 바로 뒤라 안 보여서 오른쪽으로 17m 옮김(두 건물 사이로 보이게)
  { const [cx0, cz] = G2(1.5, -151), cx = cx0 - 17, s = [.86, .78, .64], r = [.66, .27, .16], roof = (x, z, w, d, y, h) => { const p = [[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]], t = [x, y + h, z]; for (let i = 0; i < 4; i++) X.poly([p[i], p[(i + 1) % 4], t], 'plain', [[0, 0], [1, 0], [.5, 1]], r.map(v => v * [1, .9, .6, .7][i])); },
      arch = (x, y, z, w, h, lit) => { const n = 8, p = [[x - w / 2, y, z], [x + w / 2, y, z]]; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI; p.push([x + Math.cos(a) * w / 2, y + h - w / 2 + Math.sin(a) * w / 2, z]); } X.poly(p, 'plain', p.map(() => [.5, .5]), lit ? [1.1, .72, .32] : [.07, .07, .09]); };
    X.box(14, 15, 44, cx, 0, cz, 'conc', s); X.box(34, 12, 12, cx, 0, cz - 2, 'conc', s); for (const e of [-1, 1]) X.box(8.6, .5, 44.6, cx + e * 3.6, 16.6, cz, 'plain', r, { rz: -e * .5 }); X.poly([[cx - 7, 15, cz + 22], [cx + 7, 15, cz + 22], [cx, 19, cz + 22]], 'plain', [[0, 0], [1, 0], [.5, 1]], s); X.box(12, 27, 12, cx, 0, cz, 'conc', s); X.box(12.8, .8, 12.8, cx, 26.6, cz, 'plain', s.map(v => v * .8)); roof(cx, cz, 13.6, 13.6, 27.4, 6);
    for (const x of [-3.6, 0, 3.6]) arch(cx + x, 19.6, cz + 6.06, 2, 5.4, x === 0); for (const x of [-4, 0, 4]) arch(cx + x, 4, cz + 22.06, 2, x ? 6 : 8.6, !x); for (const x of [-14, -10.6, 10.6, 14]) arch(cx + x, 4, cz + 4.06, 1.7, 5.6, x === 14);
    for (const e of [-1, 1]) { const x = cx + e * 9.4, z = cz + 19; X.cyl(2.7, 2.7, 19, x, 0, z, s, 12); X.cyl(3.2, .1, 5, x, 19, z, r, 12); X.box(5.6, .4, 5.6, x, 18.6, z, 'plain', s.map(v => v * .8)); arch(x, 13, z + 2.72, 1.2, 3.6); arch(x, 7, z + 2.72, 1.2, 3.6); } K.glow(SG, cx, 10, cz + 26, 40, 26, 0xffb060, .14); }
  // 시청 새 청사: 위로 갈수록 앞으로 밀려 나오는 유리 물결
  { const M = P.bufs(), N = 18, [cx, cz] = G2(213, -189), x0 = cx - 53, x1 = cx + 53, prof = [[0, 0], [8, -2], [18, -4], [28, 0], [36, 7], [41, 10], [44.2, 5]], at = (i, k) => { const t = i / N, w = Math.sin(t * Math.PI); return [x0 + (x1 - x0) * t, prof[k][0] * (.72 + .28 * w), cz + 20 + prof[k][1] - (1 - w) * 9]; };
    for (let i = 0; i < N; i++) for (let k = 0; k < prof.length - 1; k++) { const s = .7 + .12 * k + (i % 2) * .05; P.quad(M, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), i / 4, k / 2, (i + 1) / 4, (k + 1) / 2, [s * .8, s * .95, s * 1.05]); }
    const t = K.canvasTex(256, 256, g => { const r = K.rnd(4); g.fillStyle = '#3c5262'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = r(); g.fillStyle = v > .84 ? '#d8b878' : `rgb(${50 + v * 40 | 0},${80 + v * 50 | 0},${100 + v * 60 | 0})`; g.fillRect(i * 32 + 2, j * 32 + 2, 29, 29); } }, { linear: true, repeat: true }), m = P.mesh(M, P.tone(t, [.8, .84, .95], { side: THREE.DoubleSide })); m.name = 'cityhall'; groups.buildings.add(m); X.box(100, 28, 30, cx, 0, cz, 'plain', [.12, .16, .2]); }
  // 대한문(정면 3칸, 우진각)
  { const [x, z] = G2(79, -343); X.box(17, .8, 11, x, 0, z, 'plain', [.5, .49, .46]); P.dancheong(x, z, 13, 6, .8, 4.6, 3); P.giwa({ x, z, w: 19, d: 12, y: 5.2, h: 5, ridge: .56 }); } await ctx.br();

  /* ── 바닥: 두 건물 사이로 빠지는 골목길(실제 자리)과 앞마당, 뒤로 비스듬히 지나는 세종대로 ── */
  P.floor('paver', -72, 72, -66, 90, { y: Y - .01, name: 'yard' }); for (const [a, b, c, d] of [[-460, 460, -560, -66], [-460, -72, -66, 260], [72, 460, -66, 260], [-72, 72, 90, 260]]) P.floor('concrete', a, b, c, d, { y: Y - .06, step: 60, col: .74 });
  const strip = (a, b, w, o0, col, y = 0, dash = 6, gap = 0) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, p = (u, k) => [a[0] + dx / l * u + nx * (o0 + k), a[1] + dz / l * u + nz * (o0 + k)]; for (let t = 0; t < l; t += dash + gap) { if (q() < .1) continue; const e = Math.min(l, t + dash); P.markPoly([p(t, -w), p(e, -w), p(e, w), p(t, w)], col); } };
  const road = (pts, w, line = 1) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * w / 2, nz = dx / l * w / 2; P.pad('asphalt', [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], { name: 'lane', y: Y + .004 + i * .001 }); P.pad('asphalt', P.ngon(...b, w / 2, 14), { name: 'lane', y: Y + .003 }); if (line) for (const s of [-1, 1]) strip(a, b, .07, s * (w / 2 - .5), P.YELLOW); } };
  const LN = poly([[98, -139], [48, -139], [-6, -98], [-40, -23], [2, 48], [16, 74], [90, 74]]); for (let i = 0; i < LN.length - 1; i++) { const [a, b] = [LN[i], LN[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * 9.4, nz = dx / l * 9.4, col = [1.05, .62, .54]; P.pad('paver', [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]], { name: 'walk', y: Y + .0015, col }); P.pad('paver', P.ngon(...b, 9.4, 18), { name: 'walk', y: Y + .001, col }); for (let u = 4; u < l; u += 5) for (const e of [-.67, .67]) { const x = a[0] + dx / l * u + nx * e, z = a[1] + dz / l * u + nz * e; if (q() < .75) X.cyl(.2, .11, .85, x, Y, z, [.07, .07, .08], 8); } }   // 붉은 블록 인도와 검은 볼라드(사진)
  road(poly([[98, -139], [48, -139], [-6, -98], [-40, -23], [2, 48], [16, 74], [90, 74]]), 11); road(poly([[-22, 114], [12, 72]]), 9); road([[-1, 24], [6, 60], [6, 130]], 11);
  { const N = [99, 260], S = [99, -430], a = G2(...N), b = G2(...S); road([a, b], 38, 0); for (const s of [-1, 1]) { strip(a, b, .08, s * .16, P.YELLOW, 0, 8); for (const o of [3.6, 6.9, 10.2, 13.5]) strip(a, b, .07, s * o, P.WHITE, 0, 3, 5); strip(a, b, .15, s * 18.8, 0x9a9890, 0, 8); } for (const y of [-30, -170]) for (const o of [2, 5.2, 8.5, 11.8, 15.5]) { P.arrow(...G2(99 + o, y), dirRy(0, 1) + Math.PI); P.arrow(...G2(99 - o, y + 24), dirRy(0, 1)); } }
  // 앞마당: 화강암 판, 붉은 블록 인도, 방송 케이블
  P.pad('granite', [[-54, -27], [-14, -27], [-14, -17], [-54, -17]], { name: 'fore' }); P.pad('granite', [[13, -13], [54, -13], [54, -7], [13, -7]], { name: 'fore' }); for (const p of [[[-33, .2, -15], [-38, .2, -21], [-40, .2, -27]], [[4, .2, -2], [-8, .2, -12], [-18, .2, -26]], [[-52, .2, -11], [-46, .2, -18], [-44, .2, -27]], [[-20, .2, 33], [-6, .2, 22], [2, .2, 2]]]) for (const o of [0, .35]) P.tube(p.map(v => [v[0] + o, v[1], v[2]]), .05, DK, 5);

  /* ── 크기 자: 신호등·가로등·정류장·볼라드·의자 ── */
  { const [x, z] = G2(76, -40); P.busStop(x, z, -1); } P.roadSign(-3, -62, 0, ['↑ 시청  서울역', '← 광화문'], { w: 5.6, h: 2.4 }); for (let x = 14; x < 54; x += 2) X.box(.16, .9, .16, x, Y, -6.6, 'plain', [.45, .45, .44]); for (let x = -53; x < -15; x += 2) X.box(.16, .9, .16, x, Y, -16.6, 'plain', [.45, .45, .44]); for (const [x, z, r] of [[-30, 14, Q], [44, 8, 0], [22, 30, Q], [-34, 46, 0]]) P.bench(x, z, r);
  for (const [x, z, s, on] of [[-13.2, -20, 1, 1], [11.6, -34, -1, 1], [-13, -56, 1, 0], [22, 8, -1, 1], [-31, 4, 1, 0], [-6, 56, 1, 1], [46, 46, -1, 1], [-56, 26, 1, 1]]) P.lamp(x, z, { side: s, on }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const [x, z] = G2(99 + s * 20.6, 90 - i * 42); if (Math.hypot(x, z) > 70) P.lamp(x, z, { side: s < 0 ? 1 : -1, on: i % 3 ? 1 : 0 }); }
  for (let i = 0; i < 16; i++) { const [x, z] = G2(99 + (i % 2 ? -23 : 23), 60 - i * 17); if (Math.hypot(x, z) > 76) P.tree(x, z, 8 + q() * 2, { n: 120, bare: .4 }); } for (const [x, z] of [[60, -12], [61, 2], [-60, 34], [-8, 46], [60, 52], [68, -30], [69, -52], [66, -70]]) P.tree(x, z, 8, { n: 260, bare: .5 });   // 본관 옆 작은 공원
  for (const [x, z, h] of [[18.6, -9.4, 7.5], [23, -10, 8], [27, -9.2, 7], [50.6, -9.6, 7.6], [55.6, -20, 8], [56, -34, 7.4]]) P.tree(x, z, h, { leaf: 'pine', n: 230, bare: 0 });   // 본관 앞 소나무 화단(사진)

  /* ── 침공 흔적 ── */
  for (const [x, z, r] of [[14, 14, 3.4], [-6, -22, 3], [20, 46, 2.8], [-34, 0, 3], [-30, 48, 2.8], [46, 30, 2.6], [2, -48, 3], [-4, 32, 2.6]]) P.crater(x, z, r); for (const [x, z, w, d, h] of [[14, 17.6, 7, 3, .5], [-34, 3, 6, 3, .45], [60, 60, 8, 6, 1], [-60, -56, 8, 8, 1.2], [-58, 44, 8, 6, 1], [-14, -72, 14, 7, 2], [66, -14, 8, 6, 1]]) P.heap(x, z, w, d, h);
  P.debris(64, 60, 250); for (const [X0, Y0, r, f] of [[90, -40, .5], [108, -70, .6], [88, -110, .6, 1], [104, 10, .5], [94, 40, .7], [110, -150, .6, 1]]) { const [x, z] = G2(X0, Y0); P.wreck(x, z, r, f, [[.42, .38, .35], [.5, .24, .18], [.36, .42, .5]][Math.abs(X0) % 3]); }
  for (const [x, y, z, s] of [[60, 1, 60, 2], [-60, 1.2, -56, 2.4], [-14, 2, -72, 3], [67, 1.2, -14, 2]]) P.fire(x, y, z, s); for (const a of [[60, 2, 60, 4, 34, 10], [-60, 3, -57, 2.4, 14, 4], [118, 3, -110, 6, 40, 9], [210, 60, -160, 14, 80, 9]]) P.smoke(...a);

  /* ── 방송: 3.4초마다 다음 장면. 송신탑이 쓰러지거나 본관이 무너지면 모든 화면이 꺼진 신호로 ── */
  // 두 건물은 반파되면 불이 붙고, 다 무너지면 잔해에서 큰 불과 검은 연기가 오름(처음에는 꺼 둠)
  for (const [id, { x, z, w, d, h }] of [['shop1', ON], ['shop2', ANX]]) { const lv = [2, 3].map(() => { const g = new THREE.Group(); ctx.fx.add(g); return { g, on: true }; });
    for (const [i, a, y, b, s] of [[0, -.2, h * .7, .3, 4.5], [0, .18, h * .62, .38, 3.4], [1, -.28, 2.2, .4, 5.5], [1, .25, 2, .15, 6.5], [1, 0, 2.6, -.25, 5]]) WC.fire(lv[i].g, x + a * w, y, z + b * d, s, x + a, { floor: 0 }); WC.smoke(lv[0].g, x, h * .8, z + 6, 8, 40, 12, .2); WC.smoke(lv[1].g, x, 4, z, 15, 78, 18, .4); WC.smoke(lv[1].g, x + 8, 3, z + 9, 8, 40, 10, .7);
    tick(() => { const s = stage(id); lv.forEach((l, i) => { const on = s === i + 2; if (on !== l.on) WC.fx.show(l.g, l.on = on); }); }); }
  const mid = OBJ.findIndex(o => o[0] === 'mast') + 1; let last = 0, cut = -1; tick(t => { const dt = Math.min(.1, Math.max(0, t - last)); last = t; const m = stage('mast' + mid) === 3, off = m || stage('shop1') === 3; if (off && cut < 0) cut = t; if (!off) cut = -1; const k = off ? (t - cut < 1.2 && Math.sin(t * 40) > 0 ? 0 : NF - 1) : Math.floor(t / 3.4) % (NF - 1); AIRTEX.offset.y = k / NF;
    if (MAST && MAST.st === 3 && MAST.t < 3) { MAST.t += dt; const u = Math.min(1, (MAST.t / 2.1) ** 2.6), b = MAST.t > 2.1 ? Math.exp(-(MAST.t - 2.1) * 5) * Math.abs(Math.sin((MAST.t - 2.1) * 9)) * .05 : 0; MAST.g.rotation.z = 1.5 * u - b; } });
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-4, 52], B: [-1, -51] } }, sides: [], skin: SKIN, covers, signs: (o, c) => c.key ? [] : null, cam: { el: [11, 15], lift: [.2, .34] },
  weather: { sky: { top: 0x0a1228, mid: 0x1c2848, horizon: 0x584a5c, ground: 0x0a0c10, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .2, stars: .3, clouds: .5, cloudColor: 0x2a3048 },
    env: { background: 0x1e2740, fog: { color: 0x262e48, near: 120, far: 1900, backdropFar: 1900 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 },
  license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 산 높이: AWS Terrain Tiles(SRTM, USGS 제공)', builders, build,
};
