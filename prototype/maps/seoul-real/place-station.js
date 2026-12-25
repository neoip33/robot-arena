// 셋째 스테이지 "어둑시니의 밤" 전장: 서울역 앞 광장과 버스 환승 승강장, 가운데가 끊긴 고가 보행로(2026-12-25 윤호 "저거를 스탠다드로 맵 제작 들어가자").
// 기준 그림: 서울역 실사 시안. 둘레 건물 자리·높이는 실제 지도(place-station-data.json, 굽기 tools/maps/station-data.py), 벽 무늬와 부서진 모습은 새로 그림.
// seoul-real.js 가 places.js 를 거쳐 불러 씀(변형의 land 이름 '빈터'). 단위 m, 원점 = 전장 가운데 바닥, x 동쪽, z 남쪽.
//   배치를 바꿀 때: 아래 OBJ(엄폐물)·BLD(부서지는 건물)·DECK(고가)만 고치고 node tools/maps/station-check.mjs 로 통로 폭을 잴 것(기체 폭 7.8m, 틈 8.6m 이상)
//   옛 역(서쪽, 돔 건물)은 문화재라 싸움터 밖에 두고 부수지 않음. 간판·전광판은 모두 광고 칸(maps/ads/ads.js)
const Q = Math.PI / 2, V = import.meta.url;
const dark3 = [.05, .055, .065];
const DECK = { pts: [[-175, -69], [-64, -58.6], [64, -56], [128, -51]], y: 16.6, w: 10.3, cut: [-14, 12], piers: [-58, -38, -20, 19, 39, 58] };   // y = 상판 윗면. 보스(14.5m)가 밑을 지나감
const deckZ = x => { const P = DECK.pts; let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
// 부서지는 건물: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상]. 한 칸 3.2m, 높이 4 + 3.2×위층. 위층 1~2 는 4족이 오르는 옥상
const BLD = [[-54, -33, 5, 4, 2, 1, 1], [-34, -7, 4, 3, 1, 3, 1], [-30, 53.4, 5, 3, 1, 4, 0], [53, 50, 5, 5, 2, 0, 1], [53, -20, 5, 4, 5, 2, 2]];
// 나머지 엄폐물: [종류, 이름, x, z, 돌림, [가로, 높이, 세로], 내구, 막는 비율, 부서짐]
const CAN = [3.8, 3.7, 12], BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4];
const OBJ = [
  ['canopy', '버스 승강장', 9.5, -18, 0, CAN, 120, .5], ['canopy', '버스 승강장', 9.5, 3, 0, CAN, 120, .5], ['canopy', '버스 승강장', 9.5, 32, 0, CAN, 120, .5],
  ['canopy', '버스 승강장', 33, -3, 0, CAN, 120, .5], ['canopy', '버스 승강장', 33, 20, 0, CAN, 120, .5],
  ['citybus', '멈춰 선 버스', 12.9, 3, Q, BUS, 220, .85], ['citybus', '멈춰 선 버스', 36.4, -3, -Q, BUS, 220, .85],
  ['deckfall', '무너진 고가', -1, -50.6, 0, [17, 4, 9], 9999, .9, false],
  ...DECK.piers.map(x => ['pier', '고가 기둥', x, deckZ(x), 0, [3.4, 15.4, 2.6], 9999, 1, false]),
  ['lattice', '붉은 감시탑', -26, -31, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', 31, -33, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', -52, 24, 0, TWR, 150, .4],
  ['jersey', '콘크리트 방호벽', -34, 24, .12, JER, 80, .3], ['jersey', '콘크리트 방호벽', -8, 34, -.2, JER, 80, .3], ['jersey', '콘크리트 방호벽', -9, -28, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', 50, 18, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', -57, -4, Q, JER, 80, .3],
  ['car', '불탄 승용차', -13, 13, .7, CAR, 80, .45], ['car', '버려진 승용차', 24, 48, .3, CAR, 80, .45], ['car', '버려진 승용차', 49, 2, 1.3, CAR, 80, .45], ['van', '버려진 승합차', -8, -10, 1.1, [4, 2.4, 2.2], 80, .45],
  ['container', '점령군 컨테이너', -51, 41, .3, [6.5, 2.6, 2.6], 300, 1], ['crates', '점령군 물자 상자', -4, 49, .2, [4, 1.8, 2], 80, .45], ['guard', '경비 초소', 8, -36, 0, [2.4, 3, 2.4], 100, .6],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 31 + i * 7, hurt }]);

/* ── 둘레 고층의 벽 무늬 한 장: 가로로 되풀이되는 띠 넷(한 띠 = 16칸 × 8층). 부서진 창·떨어진 외벽·그을음까지 그려 둠 ── */
const BAND = { sq: 0, glass: 1, strip: 2, punch: 3 }, CELL = 64;
function towerTex(K) { return K.canvasTex(1024, 2048, g => { const q = K.rnd(405), C = CELL, S = 1024;
  const pal = [['#6a4437', '#54352b'], ['#565d66', '#3f464f'], ['#7a766c', '#5d5a52'], ['#74695c', '#574e44']];
  for (let b = 0; b < 4; b++) { const y0 = b * 512, [base, dark] = pal[b]; g.fillStyle = base; g.fillRect(0, y0, S, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = q() < .55 ? 'rgba(0,0,0,.1)' : 'rgba(255,240,220,.06)'; g.fillRect(q() * S, y0 + q() * 512, 2 + q() * 26, 2 + q() * 7); }
    const hole = (x, y, w, h) => { const v = q(); g.fillStyle = v < .2 ? '#0a0c10' : v < .75 ? '#141a22' : '#26323e'; g.fillRect(x, y, w, h); if (v > .3 && v < .8) { g.fillStyle = 'rgba(120,150,175,.3)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * q(), y); g.lineTo(x, y + h * q()); g.fill(); } };
    for (let f = 0; f < 8; f++) for (let c = 0; c < 16; c++) { const x = c * C, y = y0 + f * C;
      if (b === 0) { hole(x + 11, y + 15, 42, 38); g.fillStyle = 'rgba(255,225,200,.13)'; g.fillRect(x + 9, y + 53, 46, 4); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 11, y + 11, 42, 4); g.fillStyle = '#1b1f25'; g.fillRect(x + 31, y + 15, 3, 38); }
      else if (b === 1) { const v = q(), k = 26 + q() * 26; g.fillStyle = v < .18 ? '#0b0e13' : v < .3 ? dark : `rgb(${k},${k * 1.2 | 0},${k * 1.42 | 0})`; g.fillRect(x + 2, y + 3, 28, 58); g.fillStyle = q() < .16 ? '#0b0e13' : `rgb(${k * .8 | 0},${k | 0},${k * 1.25 | 0})`; g.fillRect(x + 33, y + 3, 28, 58); g.fillStyle = '#6e7780'; g.fillRect(x, y + 44, 64, 3); }
      else if (b === 2) { g.fillStyle = '#10151b'; g.fillRect(x, y + 16, 64, 30); if (q() < .7) { g.fillStyle = `rgba(${70 + q() * 40},${95 + q() * 40},${115 + q() * 40},.45)`; g.fillRect(x + 3, y + 18, 26 + q() * 30, 26); } g.fillStyle = dark; g.fillRect(x + 62, y + 14, 4, 34); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, y + 47, 64, 3); }
      else { hole(x + 14, y + 13, 36, 40); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + 11, y + 53, 42, 4); if (q() < .25) { g.fillStyle = '#7b8086'; g.fillRect(x + 20, y + 46, 20, 12); g.fillStyle = '#22262b'; g.fillRect(x + 23, y + 48, 9, 8); } }
      const nz = Math.sin(c * 1.18 + b * 2) * Math.sin(f * .785 * 1 + b) + .6 * Math.sin(c * .39 * 2 + f * 1.57); if (q() < (nz > .5 ? .72 : nz > .1 ? .2 : .07)) { g.fillStyle = q() < .7 ? '#0c0d10' : '#17191d'; g.fillRect(x + 1, y + 5, 62, 55); g.fillStyle = '#5b5751'; g.fillRect(x, y + 56, 64, 6); g.fillStyle = '#3a3733'; g.fillRect(x + 6 + q() * 40, y + 5, 7, 52); }   // 벽이 뜯겨 층 바닥이 보이는 칸
      if (q() < .07) { const r = g.createRadialGradient(x + 32, y + 20, 4, x + 32, y, 60); r.addColorStop(0, 'rgba(4,4,6,.85)'); r.addColorStop(1, 'rgba(4,4,6,0)'); g.fillStyle = r; g.fillRect(x - 28, Math.max(y0, y - 60), 120, 104); } }
    for (let f = 0; f < 8; f++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y0 + f * C, S, 3); } for (let i = 0; i < 46; i++) { const x = q() * S, l = 60 + q() * 330, y = y0 + q() * (512 - l); const r = g.createLinearGradient(0, y, 0, y + l); r.addColorStop(0, 'rgba(8,8,10,.5)'); r.addColorStop(1, 'rgba(8,8,10,0)'); g.fillStyle = r; g.fillRect(x, y, 3 + q() * 16, l); } } }, { linear: true, repeat: true }); }

/* 옛 역 벽: 붉은 벽돌, 흰 돌띠, 아래는 네모 창 위는 반원 창. 한 장 = 4칸(13.6m) × 높이 11.5m */
function brickTex(K) { return K.canvasTex(512, 432, g => { const q = K.rnd(88), HH = 432; g.fillStyle = '#7c3f30'; g.fillRect(0, 0, 512, HH);
  for (let y = 0, r = 0; y < HH; y += 6, r++) for (let x = (r % 2) * -7; x < 512; x += 14) { g.fillStyle = q() < .5 ? `rgba(0,0,0,${q() * .22})` : `rgba(255,190,150,${q() * .13})`; g.fillRect(x, y, 13, 5); }
  const stone = (y, h) => { g.fillStyle = '#b9b0a0'; g.fillRect(0, y, 512, h); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y, 512, 2); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y + h, 512, 4); };
  for (let c = 0; c < 4; c++) { const x = c * 128 + 34; for (const [y, h, arch] of [[92, 96, 1], [256, 104, 0]]) { const p = e => { g.beginPath(); if (arch) { g.moveTo(x - e, y + h + e); g.lineTo(x - e, y); g.arc(x + 30, y, 30 + e, Math.PI, 0); g.lineTo(x + 60 + e, y + h + e); } else g.rect(x - e, y - e, 60 + e * 2, h + e * 2); g.closePath(); }; p(8); g.fillStyle = '#b3a998'; g.fill(); p(0); g.fillStyle = '#121820'; g.fill(); g.fillStyle = '#8d8476'; g.fillRect(x + 28, y - (arch ? 28 : 0), 4, h + (arch ? 28 : 0)); g.fillRect(x, y + h * .4, 60, 4); } }
  stone(0, 26); stone(222, 12); g.fillStyle = '#8f8778'; g.fillRect(0, 390, 512, 42); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 390, 512, 3);
  for (let i = 0; i < 40; i++) { const x = q() * 512, l = 40 + q() * 150, y = q() < .5 ? 28 : 234, r = g.createLinearGradient(0, y, 0, y + l); r.addColorStop(0, 'rgba(10,8,8,.42)'); r.addColorStop(1, 'rgba(10,8,8,0)'); g.fillStyle = r; g.fillRect(x, y, 3 + q() * 14, l); } }, { linear: true, repeat: true }); }

/* 광장 바닥: 어긋나게 깐 보도블록. 군데군데 빠지고 깨짐. 한 장 = 4m(블록 50×25cm) */
function paverTex(K) { return K.canvasTex(512, 512, g => { const q = K.rnd(61); g.fillStyle = '#1c1c1d'; g.fillRect(0, 0, 512, 512);
  for (let y = 0, r = 0; y < 512; y += 32, r++) for (let x = (r % 2) * -32; x < 512; x += 64) { const v = 92 + q() * 34, lost = q() < .035; g.fillStyle = lost ? '#262523' : `rgb(${v},${v * .975 | 0},${v * .93 | 0})`; g.fillRect(x + 1.5, y + 1.5, 61, 29); if (x < 0) g.fillRect(x + 513.5, y + 1.5, 61, 29); if (lost) continue; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, y + 2, 60, 2); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + 2, y + 27, 60, 3);
    if (q() < .14) { g.strokeStyle = 'rgba(12,12,14,.7)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + q() * 60, y + 2); g.lineTo(x + q() * 60, y + 15); g.lineTo(x + q() * 60, y + 30); g.stroke(); } }
  for (let i = 0; i < 1500; i++) { g.fillStyle = q() < .7 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.08)'; g.fillRect(q() * 512, q() * 512, 1 + q() * 4, 1 + q() * 3); } }, { linear: true, repeat: true }); }

/* ── 새 엄폐물 그림. (g, 엄폐물, 부서진 단계 0~3, 난수) ── */
function builders({ K, WC, Q: SQ, ADV }) {
  const steel = [.2, .22, .24], dark = [.06, .065, .075], conc = [.4, .39, .37], add = (g, G) => { if (!G.empty) g.add(G.mesh(WC.wallM)); };
  const scrap = (G, w, d, n, rr) => { for (let i = 0; i < n; i++) { const s = .16 + rr() * .42; G.chunk(s, (rr() - .5) * w, s * .2, (rr() - .5) * d, rr, conc); } };
  return {
    canopy(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), n = 3; K.blob(g, 0, 0, w + 1, d + 1, .4);
      G.box(w - .5, .22, d, 0, 0, 0, 'conc', [.42, .41, .39]);   // 승강장 턱
      if (st === 3) { for (let i = 0; i < 9; i++) G.box(1.8 + rr() * 1.6, .1, 1.2 + rr() * 2, (rr() - .5) * 2.4, .25 + rr() * .5, (rr() - .5) * d * .9, 'pn1', steel, { ry: rr() * 3, rz: (rr() - .5) * .6 }); for (let i = 0; i < 4; i++) G.box(.18, .18, 3, (rr() - .5) * 2, .4, (rr() - .5) * d * .7, 'plain', dark, { ry: rr() * 3 }); scrap(G, w, d, 14, rr); return add(g, G); }
      for (let i = 0; i < n; i++) { const z = (i - 1) * d / n, fell = st === 2 && i !== (c.id.length % 2 ? 0 : 2), y = fell ? 1.1 : h - .75, L = d / n;
        if (!fell) { G.box(.24, y, .24, 0, .2, z, 'plain', steel); for (const s of [-1, 1]) G.box(1.75, .12, .14, s * .88, y + .3, z, 'plain', steel, { rz: s * .33 }); }
        for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { if (st === 1 && rr() < .35 || !st && rr() < .08) continue; G.box(1.85, .07, L / 2 - .08, s * .93, y + .42, z + (k - .5) * L / 2, k ? 'pn0' : 'pn1', [.13, .15, .18], { rz: s * .33 + (fell ? (rr() - .5) * .7 : 0), rx: fell ? (rr() - .5) * .5 : 0, under: 1 }); }
        if (!fell) { G.box(.16, .1, L - .6, .3, y - .02, z, 'plain', dark); if (st === 0 || i === 1) { K.box(g, .12, .05, L * .5, .3, y - .06, z, K.basic(0xf2f6ff)); K.glow(g, .3, y - .1, z, 2.6, 1.5, 0xcfe2ff, .5); } }
        G.box(.5, .12, 2, -.7, .62, z, 'pn1', [.42, .3, .2]); for (const e of [-.8, .8]) G.box(.4, .42, .1, -.7, .2, z + e, 'plain', dark); }
      if (ADV && st < 2) { const a = (c.pos[2] > 20 && ADV.list.find(b => b.id === 'horong')) || ADV.pick(c.id.length * 5 + Math.round(c.pos[2])), [t, bg, fg, look] = ADV.slot(a, 'tall', st ? 'off' : 'on'); G.box(.18, 2.9, 1.05, 0, .2, d / 2 - .7, 'plain', dark); G.box(1, 3, .16, 0, .2, d / 2 - .1, 'plain', dark); K.sign(g, t, bg, fg, .8, 2.7, 0, 1.72, d / 2 + .01, { ...look, glow: st ? 0 : 4 }); }
      add(g, G); },
    citybus(g, c, st) { const b = SQ.bus(g, 0, 0, 0, { num: c.pos[0] < 20 ? '143' : '604', on: false, color: st > 1 ? 0x2a2622 : c.pos[0] < 20 ? 0x2c5a94 : 0x3f7a4c }); if (st === 3) { b.scale.y = .5; b.rotation.x = .1; } else b.rotation.z = .02 + st * .02; WC.paint(b, { k: st > 1 ? .4 : .62, soot: .6 + st * .15, seed: c.id.length }); },
    // 고가 기둥: 위로 벌어지는 콘크리트 기둥. 상판은 배경 쪽(build)에서 그림
    pier(g, c) { const G = new WC.Geo(), y = DECK.y - 2.2; K.blob(g, 0, 0, 5, 4, .5); G.box(3.4, .5, 2.6, 0, 0, 0, 'conc', [.36, .35, .33]); G.box(1.7, y - 1.6, 1.9, 0, .5, 0, 'conc', [.42, .41, .39]); G.box(2.3, 1.1, 5.6, 0, y - 1.5, 0, 'conc', [.4, .39, .37]); G.box(2.3, .9, 8.8, 0, y - .5, 0, 'conc', [.43, .42, .4]); for (let k = 0; k < 3; k++) G.box(1.76, .5, 1.96, 0, .7 + k * .9, 0, 'pn' + k, k % 2 ? [.75, .56, .1] : [.14, .14, .15]); add(g, G); },
    // 땅에 떨어진 고가 상판 둘이 서로 기댄 모습 + 잔해
    deckfall(g, c, st, rr) { const G = new WC.Geo(), slab = (x, y, z, L, rz, ry) => { G.box(L, .6, 9.4, x, y, z, 'conc', [.43, .42, .4], { rz, ry, under: 1, back: 1 }); const cs = Math.cos(rz); for (const o of [-3.4, 0, 3.4]) G.box(L * .98, .9, .6, x + Math.sin(rz) * .7, y - .75 * cs, z + o, 'conc', [.3, .29, .28], { rz, ry }); };
      K.blob(g, 0, 0, 20, 13, .5); slab(-4.6, 1.5, 0, 10.5, .3, .05); slab(4.9, 1.1, -.3, 9.5, -.24, -.12); WC.heap(G, 0, 3.4, 13, 5, 1.5, rr, 18); WC.heap(G, -1, -3.4, 12, 4, 1.6, rr, 8); for (let i = 0; i < 16; i++) G.box(.07, 1.2 + rr() * 2, .07, (rr() - .5) * 5, 1.8, (rr() - .5) * 8.4, 'plain', [.4, .22, .14], { rz: (rr() - .5) * 2, rx: rr() - .5 }); add(g, G); },
    // 격자 철탑 감시탑: 꼭대기에 붉은 눈
    lattice(g, c, st, rr) { const [w, h] = c.size, G = new WC.Geo(), col = [.065, .07, .08]; K.blob(g, 0, 0, w + 1.6, w + 1.6, .45); G.box(w, .5, w, 0, 0, 0, 'conc', conc);
      if (st === 3) { for (let i = 0; i < 9; i++) G.box(.18, .18, 3 + rr() * 3, (rr() - .5) * 3, .5 + rr() * .6, (rr() - .5) * 3, 'plain', col, { ry: rr() * 3, rx: (rr() - .5) * .4 }); scrap(G, 5, 5, 10, rr); return add(g, G); }
      const top = st === 2 ? h * .45 : h - 2, N = st === 2 ? 3 : 6, r = y => 1.45 - y / h * .75;
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (let k = 0; k < N; k++) { const y0 = .5 + (top - .5) * k / N, m = r(y0 + top / N / 2); G.box(.2, top / N + .05, .2, a * m, y0, b * m, 'plain', col); }
      for (let k = 0; k < N; k++) { const y0 = .5 + (top - .5) * k / N, s = (top - .5) / N, R = r(y0 + s / 2), L = Math.hypot(R * 2, s), t = Math.atan2(s, R * 2); for (const f of [-1, 1]) { G.box(R * 2, .1, .1, 0, y0 + s, f * R, 'plain', col, { back: 1 }); G.box(.1, .1, R * 2, f * R, y0 + s, 0, 'plain', col); G.box(L, .09, .09, 0, y0 + s / 2, f * R, 'plain', col, { rz: k % 2 ? t : -t, back: 1 }); G.box(.09, .09, L, f * R, y0 + s / 2, 0, 'plain', col, { rx: k % 2 ? t : -t }); } }
      if (st < 2) { G.box(2.3, .2, 2.3, 0, top, 0, 'plain', dark); G.box(1.5, 1.2, 1.5, 0, top + .2, 0, 'pn1', [.12, .13, .15]); K.box(g, .9, .5, .1, 0, top + .55, .8, K.basic(st ? 0x6a1a12 : 0xff3a22)); K.box(g, .1, .5, .9, .8, top + .55, 0, K.basic(st ? 0x6a1a12 : 0xff3a22)); if (!st) { K.glow(g, 0, top + .8, .9, 4.6, 4.6, 0xff2a1a, .9); K.glow(g, 0, top + .8, .95, 1.5, 1.5, 0xffc0a0, .9); } G.box(.08, 1.6, .08, .5, top + 1.4, -.4, 'plain', dark); }
      add(g, G); },
  };
}

/* ── 전장 밖과 바닥 ── */
async function build({ THREE, K, WC, Q: SQ, ADV, groups, ground: shift, fx: gb, tick, stage, br }) {
  const B = groups.buildings, S = groups.signs, D = groups.detail, SG = groups.detail, q = K.rnd(777), C = THREE.Color, D0 = await (await fetch(new URL('./place-station-data.json', V))).json(), ticks = { push: (...f) => f.forEach(tick) }, Y = .085;
  const tone = (tex, col, o = {}) => { const m = new THREE.MeshToonMaterial({ map: tex, gradientMap: K.grad, vertexColors: true, color: new C(...col), ...o }); m.userData.wet = 1; return m; };
  const bufs = () => ({ P: [], U: [], C: [], I: [] }), quad = (M, a, b, c, d, u0, v0, u1, v1, lo, hi = lo) => { const n = M.P.length / 3; M.P.push(...a, ...b, ...c, ...d); M.U.push(u0, v0, u1, v0, u1, v1, u0, v1); M.C.push(...lo, ...lo, ...hi, ...hi); M.I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const mesh = (M, mat) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(M.P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(M.U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(M.C, 3)); g.setIndex(M.I); g.computeVertexNormals(); return new THREE.Mesh(g, mat); };
  const ad = (id, n) => ADV && (ADV.list.find(a => a.id === id) || ADV.pick(n)), sign = (id, n, kind, on, w, h, x, y, z, ry = 0, glow = 5) => { if (!ADV) return; const [t, bg, fg, look] = ADV.slot(ad(id, n), kind, on ? 'on' : 'off'); K.sign(S, t, bg, fg, w, h, x, y, z, { ...look, glow: on ? glow : 0, ry }); };

  // 고층: 여덟 층씩 무늬 한 장. 꼭대기 몇 층은 두 칸씩 따로 세워 들쭉날쭉하게 부서짐
  const T = bufs(), L = new WC.Geo(), X = new WC.Geo(), FH = 3.6, TINT = { sq: [1, .95, .9], glass: [.9, .95, 1], strip: [.9, .92, .95], punch: [.92, .9, .88] };
  for (const [bi, b] of D0.near.entries()) { const p = b.p, n = p.length, cx = p.reduce((a, v) => a + v[0], 0) / n, cz = p.reduce((a, v) => a + v[1], 0) / n, newSt = Math.hypot(cx + 189, cz - 37) < 25;   // newSt = 옛 역 뒤에 붙은 새 역(낮고 넓은 유리 건물, docs/cities/서울/고증.md)
    if (cx > -66 && cx < 66 && cz > -80 && cz < 70) continue;   // 고가가 지나갈 자리
    let ar = 0; for (let i = 0; i < n; i++) { const a = p[i], c = p[(i + 1) % n]; ar += a[0] * c[1] - c[0] * a[1]; } const R = ar > 0 ? p.slice().reverse() : p, F = Math.max(2, Math.round(b.h / FH)), H1 = F * FH, tall = b.h > 38, dist = Math.hypot(cx, cz), band = BAND[newSt ? 'glass' : b.k], v = .8 + q() * .4, col = newSt ? [1.5, 1.85, 2.05] : TINT[b.k].map(t => t * v), vB = 1 - (band + 1) / 4, side = q() * 6.28;
    const bite = tall ? Math.min(F - 6, 4 + Math.floor(q() * 7)) : 0, F0 = F - bite - (tall ? 1 : 0), rad = Math.sqrt(Math.abs(ar) / 2);
    const topAt = (x, z) => tall ? F - Math.min(bite + 1, Math.floor(Math.max(0, ((x - cx) * Math.cos(side) + (z - cz) * Math.sin(side)) / rad) * (bite + 1) * 1.3 + q() * 2.6)) : F;
    for (let i = 0; i < n; i++) { const a = R[i], c = R[(i + 1) % n], Lw = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = -(c[1] - a[1]) / Lw, nz = (c[0] - a[0]) / Lw, bays = Math.max(1, Math.round(Lw / FH)); if (nx * -a[0] + nz * (20 - a[1]) < 0 && nx * -c[0] + nz * (20 - c[1]) < 0 && dist > 200) continue;   // 전장에서 등 돌린 먼 벽
      const at = t => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t], wall = (t0, t1, f0, f1, u0) => { const A = at(t0), E = at(t1), g0 = f0 === 0 ? .55 : 1, vv = [f0 % 8 / 32, (f0 % 8 + f1 - f0) / 32]; quad(T, [A[0], f0 * FH, A[1]], [E[0], f0 * FH, E[1]], [E[0], f1 * FH, E[1]], [A[0], f1 * FH, A[1]], u0, vB + vv[0], u0 + (t1 - t0) * bays / 16, vB + vv[1], col.map(k => k * g0), col); };
      // 사람 크기를 알려 주는 1층 출입문(높이 2.2m)과 차양: 싸움터에 가까운 벽만
      if (dist < 170 && Lw > 9) { const ry = -Math.atan2(c[1] - a[1], c[0] - a[0]), n = Math.max(1, Math.floor(Lw / 15)); for (let k = 0; k < n; k++) { const [x, z] = at((k + .5) / n), bx = (w, h, y, o, col) => X.box(w, h, .12, x + nx * o, y, z + nz * o, 'plain', col, { ry }); bx(5.4, 2.9, 0, .05, [.2, .2, .21]); bx(4.9, 2.6, .1, .1, dark3); for (const e of [-1.2, 0, 1.2]) X.box(.1, 2.2, .1, x + nx * .2 + e * Math.cos(ry), .1, z + nz * .2 - e * Math.sin(ry), 'plain', [.3, .31, .33]); X.box(6.2, .22, 1.5, x + nx * .8, 3, z + nz * .8, 'plain', [.16, .165, .18], { ry, under: 1 }); } }
      for (let f = 0; f < F0; f += 8) wall(0, 1, f, Math.min(F0, f + 8), Math.floor(q() * 16) / 16);
      if (tall) { const m = Math.max(1, Math.round(bays / 2)); for (let k = 0; k < m; k++) { const mid = at((k + .5) / m), t = topAt(...mid); for (let f = F0; f < t;) { const e = Math.min(t, (Math.floor(f / 8) + 1) * 8); wall(k / m, (k + 1) / m, f, e, Math.floor(q() * 16) / 16); f = e; } if (dist < 260 && q() < .3) X.box(.35, 2 + q() * 5, .35, mid[0] - nx, t * FH, mid[1] - nz, 'plain', [.2, .19, .18]); } }
      // 드문드문 켜진 창
      const lit = newSt ? .2 : dist < 420 ? tall ? .055 : .09 : .03; for (let f = 1; f < F0; f++) for (let k = 0; k < bays; k++) if (q() < lit) { const A = at((k + .24) / bays), E = at((k + .74) / bays), y = f * FH, e = .12, w = q(), cc = w < .72 ? [.95, .84, .62] : [.75, .88, 1]; L.quad([A[0] + nx * e, y + .75, A[1] + nz * e], [E[0] + nx * e, y + .75, E[1] + nz * e], [E[0] + nx * e, y + 2.7, E[1] + nz * e], [A[0] + nx * e, y + 2.7, A[1] + nz * e], 'lit' + Math.floor(q() * 3), [.2, .3, .8, .75], cc); } }
    if (tall) { const r = rad * .62; X.box(r, H1 - 4 - F0 * FH + 6, r * .8, cx, F0 * FH - 6, cz, 'conc', [.2, .2, .21]); }   // 안쪽 승강기 기둥
    const tri = THREE.ShapeUtils.triangulateShape(R.map(v2 => new THREE.Vector2(...v2)), []); if (dist < 300 && b.h < 30) for (const t of tri) { const o = t.map(i => [R[i][0], F * FH, R[i][1]]); X.poly([o[0], o[2], o[1]], 'roof', [[0, 0], [1, 0], [0, 1]], [.4, .41, .43]); X.poly([o[0], o[1], o[2]], 'roof', [[0, 0], [1, 0], [0, 1]], [.4, .41, .43]); } if (bi % 24 === 0) await br(); }
  B.add(mesh(T, tone(towerTex(K), [.5, .49, .5]))); await br();

  // 옛 역: 실제 윤곽의 벽돌 몸체 + 가운데 돔 + 네 귀퉁이 작은 탑
  { const M = bufs(), R0 = D0.old; let ar = 0; for (let i = 0; i < R0.length; i++) { const a = R0[i], c = R0[(i + 1) % R0.length]; ar += a[0] * c[1] - c[0] * a[1]; } const R = ar > 0 ? R0.slice().reverse() : R0, H0 = 12.4, w = [1, 1, 1], lo = [.6, .6, .62]; let u = 0;
    const st = [.36, .345, .315], cop = [.085, .2, .16], brick = [.62, .42, .37], dx = -77, dz = 6;
    for (let i = 0; i < R.length; i++) { const a = R[i], c = R[(i + 1) % R.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]), nb = Math.max(.25, Math.round(l / 3.4)) / 4, nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l; quad(M, [a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], H0, c[1]], [a[0], H0, a[1]], u, 0, u + nb, 1, lo, w);
      const ry = -Math.atan2(c[1] - a[1], c[0] - a[0]); X.box(l + .5, .7, .7, (a[0] + c[0]) / 2, H0 - .1, (a[1] + c[1]) / 2, 'plain', st, { ry }); X.box(l + .2, .35, .4, (a[0] + c[0]) / 2, 5.5, (a[1] + c[1]) / 2, 'plain', st, { ry });
      if (nx > .5 || nz > .5) for (let k = 0; k < nb * 4 - .5; k++) for (const [y0, y1] of [[7.2, 10], [2.3, 5]]) if (q() < .3) { const t0 = (k + .27) / (nb * 4), t1 = (k + .73) / (nb * 4), P = (t, y) => [a[0] + (c[0] - a[0]) * t + nx * .06, y, a[1] + (c[1] - a[1]) * t + nz * .06]; L.quad(P(t0, y0), P(t1, y0), P(t1, y1), P(t0, y1), 'lit' + Math.floor(q() * 3), [.15, .3, .85, .78], [1, .82, .52]); } }
    const tri = THREE.ShapeUtils.triangulateShape(R.map(v => new THREE.Vector2(...v)), []); for (const t of tri) { const o = t.map(i => [R[i][0], H0 + .1, R[i][1]]); for (const s of [[0, 2, 1], [0, 1, 2]]) X.poly(s.map(i => o[i]), 'roof', [[0, 0], [1, 0], [0, 1]], [.34, .36, .37]); }
    // 벽돌 무늬 한 장을 1.5m 칸마다 깔아 벽돌이 실제 크기에 가깝게(한 장을 3m로 늘이면 벽돌이 문짝만 해 보임). 보이는 동·남쪽 면과 북쪽 면만
    const bricks = (w, h, d, x, y, z) => { const S1 = 3, face = (L, at) => { const n = Math.ceil(L / S1), m = Math.ceil(h / S1); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u0 = i * S1, u1 = Math.min(L, u0 + S1), v0 = j * S1, v1 = Math.min(h, v0 + S1); X.quad(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1), 'b1', [.14, .14, .14 + .72 * (u1 - u0) / S1, .14 + .72 * (v1 - v0) / S1], brick); } };
      face(w, (u, v) => [x - w / 2 + u, y + v, z + d / 2]); face(d, (u, v) => [x + w / 2, y + v, z + d / 2 - u]); face(w, (u, v) => [x + w / 2 - u, y + v, z - d / 2]); };
    bricks(18, 5, 18, dx, 11.5, dz); X.box(19, .9, 19, dx, 16.3, dz, 'plain', st, { back: 1 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const x = dx + a * 9, z = dz + b * 9; bricks(4.2, 18.6, 4.2, x, 0, z); X.box(4.9, .8, 4.9, x, 18.4, z, 'plain', st, { back: 1 }); X.box(4.5, .5, 4.5, x, 12.2, z, 'plain', st, { back: 1 }); X.cyl(2.3, .25, 3, x, 19.2, z, cop, 8); }
    const N = 24, ring = (r0, y0, r1, y1, col) => { for (let k = 0; k < N; k++) { const a = k / N * 6.2832, b = (k + 1) / N * 6.2832, f = k % 3 ? 1 : 1.18; X.quad([dx + Math.cos(a) * r0, y0, dz - Math.sin(a) * r0], [dx + Math.cos(b) * r0, y0, dz - Math.sin(b) * r0], [dx + Math.cos(b) * r1, y1, dz - Math.sin(b) * r1], [dx + Math.cos(a) * r1, y1, dz - Math.sin(a) * r1], 'plain', [k % 4 / 4, 0, k % 4 / 4 + .25, .3], col.map(c => c * f)); } };
    ring(8, 17.2, 8, 20.4, st); for (let k = 0; k < 7; k++) { const a = k * Math.PI / 15, b = (k + 1) * Math.PI / 15; ring(8.3 * Math.cos(a), 20.4 + 7.6 * Math.sin(a), 8.3 * Math.cos(b), 20.4 + 7.6 * Math.sin(b), cop); } X.cyl(1.3, 1.1, 2.2, dx, 27.8, dz, cop, 10); X.cyl(1.4, .1, 1.6, dx, 30, dz, cop, 10);
    // 정면 큰 반원 창(불 켜짐)
    const ax = dx + 9.9; bricks(1, 15, 13, ax - .5, 0, dz); X.box(1.3, .7, 13.6, ax - .5, 15, dz, 'plain', st); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 12, b = (k + 1) * Math.PI / 12, P = (t, r) => [ax + .06, 8.2 + Math.sin(t) * r, dz - Math.cos(t) * r]; X.quad(P(b, 4.7), P(b, 5.5), P(a, 5.5), P(a, 4.7), 'plain', undefined, st); X.quad(P(a, 4.7), P(a, 5.5), P(b, 5.5), P(b, 4.7), 'plain', undefined, st); const o = [ax + .05, 8.2, dz], c = k % 3 === 2 ? [.55, .4, .22] : [1, .78, .46]; L.poly([o, P(b, 4.6), P(a, 4.6)], 'lit1', [[.5, .35], [.3, .7], [.7, .7]], c); L.poly([o, P(a, 4.6), P(b, 4.6)], 'lit1', [[.5, .35], [.3, .7], [.7, .7]], c); }
    B.add(mesh(M, tone(brickTex(K), [.33, .33, .37]))); K.glow(D, ax + 1.4, 10, dz, 13, 10, 0xffa850, .2, { ry: Q }); K.pool(SG, ax + 8, dz, 16, 15, 0xffa850, .2, Y + .03); } await br();

  // 고가 보행로: 가운데가 끊기고 양 끝이 처짐
  { const seg = 5, y = DECK.y, cc = [.46, .455, .44], pq = K.rnd(17), GL = bufs(); for (let x = -172; x < 126; x += seg) { const m = x + seg / 2; if (m > DECK.cut[0] && m < DECK.cut[1]) continue; const z0 = deckZ(x), z1 = deckZ(x + seg), z = (z0 + z1) / 2, l = Math.hypot(seg, z1 - z0) + .06, ry = -Math.atan2(z1 - z0, seg), e = Math.min(Math.abs(m - DECK.cut[0]), Math.abs(m - DECK.cut[1])), dy = e < 4 ? -1.1 : e < 8 ? -.25 : 0, rz = e < 4 ? (m < 0 ? -.22 : .22) : 0, o = { ry, rz };
      X.box(l, .55, DECK.w, m, y - .55 + dy, z, 'conc', cc, { ...o, under: 1, back: 1 }); for (const k of [-3.6, 0, 3.6]) X.box(l, 1.3, .7, m, y - 1.85 + dy, z + k, 'conc', [.25, .245, .235], { ...o, under: 1 }); X.box(l, .5, .35, m, y + dy, z + DECK.w / 2 - .2, 'conc', [.4, .39, .37], o);
      if (e > 5) { X.box(l, .09, .09, m, y + 1.6, z + DECK.w / 2 - .2, 'plain', [.5, .53, .55], { ry }); X.box(l, .85, .04, m, y + .6, z + DECK.w / 2 - .2, 'plain', [.2, .26, .29], { ry }); X.box(.1, 1.6, .1, x, y, z0 + DECK.w / 2 - .2, 'plain', [.4, .42, .44]); }
      // 걷는 공원(2017년부터): 둥근 콘크리트 화분과 나무, 흰 원통 가로등. 전기가 남은 화분은 밑이 파랑·보라로 빛남
      if (e > 7) { const n = Math.round(x / seg), big = n % 2 === 0, pr = big ? 1.75 : 1.1, px = m, pz = z + (big ? 2.7 : 3.4), on = pq() < .6; X.cyl(pr, pr * .94, big ? 1.15 : .8, px, y + .16, pz, [.62, .61, .58], 12); X.cyl(pr - .2, pr - .25, .06, px, y + (big ? 1.29 : .94), pz, [.16, .12, .09], 10);
        if (on) { const c = n % 4 < 2 ? [.25, .42, 1] : [.62, .3, 1], R1 = pr + .06; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.2832, b = (k + 1) / 12 * 6.2832; quad(GL, [px + Math.cos(b) * R1, y + .02, pz + Math.sin(b) * R1], [px + Math.cos(a) * R1, y + .02, pz + Math.sin(a) * R1], [px + Math.cos(a) * R1, y + .3, pz + Math.sin(a) * R1], [px + Math.cos(b) * R1, y + .3, pz + Math.sin(b) * R1], 0, 0, 1, 1, c); }
          // 유리 난간에 번진 화분 불빛
          const gl = [m - pr, m, m + pr].map(v => [v, z + (v - m) * (z1 - z0) / seg + DECK.w / 2 - .17]), dim = c.map(v => v * .2), mid = c.map(v => v * .85), qd = (a, b, ca, cb) => { const n = GL.P.length / 3; GL.P.push(a[0], y + .56, a[1], b[0], y + .56, b[1], b[0], y + 1.42, b[1], a[0], y + 1.42, a[1]); GL.U.push(0, 0, 1, 0, 1, 1, 0, 1); GL.C.push(...ca, ...cb, ...cb.map(v => v * .4), ...ca.map(v => v * .4)); GL.I.push(n, n + 1, n + 2, n, n + 2, n + 3); }; qd(gl[0], gl[1], dim, mid); qd(gl[1], gl[2], mid, dim); }
        if (big) { const kind = pq(), h = 2.6 + pq() * 1.4, y1 = y + 1.3; if (kind < .45) { X.cyl(.1, .08, h, px, y1, pz, [.16, .12, .09], 5); for (let k = 0; k < 46; k++) { const t = pq(), R = (1 - t) * 1.35 + .12, a = pq() * 6.28; X.chunk(.2 + pq() * .3 * (1.2 - t), px + Math.cos(a) * R * Math.sqrt(pq()), y1 + .5 + t * (h + .3), pz + Math.sin(a) * R * .8, pq, [.07 + pq() * .05, .13 + pq() * .07, .08], 'plain'); } } else { X.cyl(.11, .07, h, px, y1, pz, [.17, .13, .1], 5); for (let k = 0; k < 7; k++) X.box(.07, 1.7, .07, px + (pq() - .5) * .7, y1 + h * .55, pz + (pq() - .5) * .6, 'plain', [.15, .12, .1], { rz: (pq() - .5) * 1.5, rx: (pq() - .5) * 1.2 }); if (kind > .7) for (let k = 0; k < 22; k++) X.chunk(.16 + pq() * .24, px + (pq() - .5) * 2.4, y1 + h * .7 + pq() * 1.5, pz + (pq() - .5) * 1.8, pq, [.36, .24, .1], 'plain'); } }
        else { for (let k = 0; k < 9; k++) X.chunk(.22 + pq() * .3, px + (pq() - .5) * 1.4, y + 1 + pq() * .5, pz + (pq() - .5) * 1.4, pq, [.13, .22, .13], 'plain'); if (n % 4 === 1) { X.cyl(.13, .13, 5.2, px + 2.1, y, pz, [.8, .8, .78], 8); if (pq() < .55) for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, b = (k + 1) / 8 * 6.2832, lx = px + 2.1; quad(GL, [lx + Math.cos(b) * .16, y + 4, pz + Math.sin(b) * .16], [lx + Math.cos(a) * .16, y + 4, pz + Math.sin(a) * .16], [lx + Math.cos(a) * .16, y + 5.1, pz + Math.sin(a) * .16], [lx + Math.cos(b) * .16, y + 5.1, pz + Math.sin(b) * .16], 0, 0, 1, 1, [1, .95, .84]); } } } } }
    { const m = mesh(GL, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.name = 'parkGlow'; B.add(m); }
    for (const [x, s] of [[DECK.cut[0], 1], [DECK.cut[1], -1]]) for (let k = 0; k < 14; k++) X.box(1.6 + q() * 2.2, .07, .07, x + s * .8, y - 1.6 - q() * .8, deckZ(x) + (q() - .5) * 9, 'plain', [.42, .24, .16], { rz: -s * (.4 + q() * .9), ry: (q() - .5) * .8 });
    for (const x of [-154, -134, -114, -94, -76, 78, 98, 118]) X.box(1.7, y - 1.8, 2, x, 0, deckZ(x), 'conc', [.36, .35, .33]); }

  // 바닥: 보도블록 광장(서) + 아스팔트 버스길(동). 얼룩은 꼭짓점 색으로 깔아 무늬가 되풀이돼 보이지 않게
  const warm = [[-61, 6, 15, .5], [-1, -46, 20, .7], [-13, 13, 7, .35]], shadeAt = (x, z) => { const n = Math.sin(x * .11 + 1.3) * Math.sin(z * .13 + .4) + .6 * Math.sin(x * .31 - z * .23), k = .82 + n * .17, o = [k, k, k]; for (const [a, b, r, p] of warm) { const e = Math.max(0, 1 - Math.hypot(x - a, z - b) / r) * p; o[0] += e; o[1] += e * .55; o[2] += e * .15; } return o; };
  const RD = [-9, 62], floor = (x0, x1, z0, z1, st, tile, y, mat, name) => { const M = bufs(); for (let x = x0; x < x1; x += st) for (let z = z0; z < z1; z += st) { const a = Math.min(x1, x + st), b = Math.min(z1, z + st), n = M.P.length / 3; for (const [u, v] of [[x, b], [a, b], [a, z], [x, z]]) { M.P.push(u, y, v); M.U.push(u / tile, -v / tile); M.C.push(...shadeAt(u, v)); } M.I.push(n, n + 1, n + 2, n, n + 2, n + 3); } const m = mesh(M, mat); m.name = name; m.userData.noMirror = true; shift.add(m); return m; };
  const pave = tone(paverTex(K), [.27, .26, .25]), asT = K.groundTex('asphalt', { color: 0x3a3c40, seed: 42 }); asT.wrapS = asT.wrapT = THREE.RepeatWrapping; const asph = tone(asT, [.35, .335, .325]);
  floor(-104, RD[0], -110, 100, 7, 4, Y, pave, 'plaza'); floor(RD[0], RD[1], -220, 110, 8, 7, Y - .02, asph, 'road'); floor(RD[1], 70, -110, 110, 8, 4, Y, pave, 'walk'); { const far = tone(asT, [.26, .25, .25]); floor(-420, 420, -560, -110, 70, 9, Y - .06, far, 'far'); floor(-420, -104, -110, 230, 60, 9, Y - .06, far, 'farW'); floor(70, 420, -110, 230, 60, 9, Y - .06, far, 'farE'); floor(-104, 70, 100, 230, 40, 9, Y - .06, far, 'farS'); }
  { const M = bufs(), V = bufs(), put = (N, x0, z0, x1, z1) => quad(N, [x0, Y + .01, z1], [x1, Y + .01, z1], [x1, Y + .01, z0], [x0, Y + .01, z0], 0, 0, 1, 1, [1, 1, 1]); for (let z = -200; z < 100; z += 7) for (const x of [-4.3, -1, 2.3, 17.9, 24.5, 27.8, 38.9, 42.2, 50.6, 53.9, 57.2]) if (q() < .84) put(M, x - .075, z, x + .075, z + 3); for (const x of [-7.6, 21.1, 21.4, 47.1, 47.4, 60.5]) for (let z = -200; z < 100; z += 9) if (q() < .9) put(V, x - .08, z, x + .08, z + 8.6); for (let x = -7; x < 60; x += 1) if (q() < .9) put(M, x, 43.4, x + .5, 47.4);
    for (const [N, c, nm] of [[M, 0xb9b6ac, 'mark'], [V, 0xa8842e, 'markY']]) { const m = mesh(N, new THREE.MeshBasicMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.name = nm; m.userData.noMirror = true; shift.add(m); }
    for (const x of RD) X.box(.3, .16, 210, x, 0, -5, 'conc', [.42, .41, .39]); } await br();

  // 구덩이·잔해·모래주머니·버려진 차(밟고 지나가거나 싸움터 밖)
  { const DC = new WC.Geo(), G = new WC.Geo(); for (const [x, z, r] of [[-20, 12, 3.6], [-41, -20, 3], [-3, 21, 4.2], [-46, 36, 2.6], [22, -26, 3], [43, 10, 2.8], [24, 30, 2.4], [-14, -40, 3.4], [46, 32, 2.2], [-60, 14, 2.8]]) WC.crater(DC, x, z, r, .1); const dm = DC.mesh(WC.decalM); dm.renderOrder = 1; dm.name = 'markCrater'; dm.userData.noMirror = true; shift.add(dm);
    for (const [x, z, w, d, h] of [[-20, 15.5, 6, 3, .5], [-3, 25, 7, 3, .55], [-41, -16.6, 6, 3, .5], [-61.5, 7, 7, 6, .9], [-50, -23.6, 9, 4, .8], [-34, .4, 7, 3, .5], [45, -9.6, 8, 3.4, .8], [6, -43, 8, 5, .6], [-12, -45, 7, 5, .6], [-40, 12, 8, 4, .5], [-22, 31, 7, 3, .45], [18, -22, 6, 3, .45], [40, 41, 8, 4, .5], [-20, -22, 7, 4, .5], [2, 6, 5, 2.4, .4]]) WC.heap(G, x, z, w, d, h, q, 12, [1, 1, 1], .1);
    for (let i = 0; i < 190; i++) G.chunk(.07 + q() * q() * .34, (q() - .5) * 126, .1, (q() - .5) * 116, q, [.6 + q() * .2, .58 + q() * .2, .56 + q() * .2]);
    for (const [x, z, r, f] of [[-66, 50, .4], [66, 10, 1.4], [-62, -50, .2, 1], [-28, -70, .5], [30, -72, 2.2, 1], [50, -78, 1.2], [8, -88, .3], [-52, -84, 1.9]]) WC.wreck(G, x, z, r, q, { y: .1, flip: f, col: [[.34, .3, .28], [.4, .2, .16], [.3, .34, .4]][Math.abs(x) % 3] }); for (const [x, z] of [[-62, -20], [-26, 44.6], [61, 34]]) WC.sandbags(G, x, z, 5, q, .1);
    // 앙상한 나무
    for (const [x, z] of [[-60, 33], [-43, 57], [-62, -46], [-16, -66], [-46, -72], [-66, 70]]) { X.box(.34, 5, .34, x, 0, z, 'plain', [.12, .1, .09], { rz: (q() - .5) * .1 }); for (let k = 0; k < 13; k++) { const y = 2.6 + q() * 3.4, a = q() * 6.28, l = 1.6 + q() * 2, r = l * .35; X.box(.09, l, .09, x + Math.cos(a) * r, y, z + Math.sin(a) * r, 'plain', [.11, .1, .09], { rz: -Math.cos(a) * .8, rx: Math.sin(a) * .8 }); } }
    // 가로등: 몇은 꺼짐
    for (const [x, z, s, on] of [[-10.4, 42, 1, 1], [-10.4, 22, 1, 0], [-10.4, 1, 1, 1], [-10.4, -20, 1, 1], [-10.4, -38, 1, 0], [62.6, 30, -1, 1], [62.6, 4, -1, 0], [62.6, -34, -1, 1], [-62.6, -14, 1, 1], [-40, 45, 1, 1], [-62.6, 40, 1, 0], [-34, -66, 1, 1], [28, -68, -1, 1], [2, -84, 1, 1]]) { X.box(.2, 9.4, .2, x, 0, z, 'plain', [.06, .065, .075]); X.box(2.6, .13, .13, x + s * 1.2, 9.3, z, 'plain', [.06, .065, .075]); X.box(.9, .14, .4, x + s * 2.4, 9.16, z, 'plain', [.06, .065, .075]); if (on) { K.box(SG, .8, .05, .3, x + s * 2.4, 9.1, z, K.basic(0xffe0b0)); K.glow(SG, x + s * 2.4, 9, z, 3.4, 2.4, 0xffc888, .75); K.pool(SG, x + s * 3.4, z, 15, 13, 0xffb468, .2, Y + .03); } }
    SG.add(G.mesh(WC.wallM)); }

  // 광고 칸: 서울스퀘어 자리 벽, 북쪽 고층 벽, 광장 전광판. 전투 카메라는 낮은 곳만 보므로 아래쪽에도 검
  sign('dokkaebi', 1, 'board', 1, 25, 14, 75.6, 52, -109.4, -.95, 3); sign('kkachi', 2, 'board', 0, 25, 14, 66.4, 46, 30, -Q); sign('kkachi', 2, 'board', 1, 9.6, 5.4, 66.5, 11, 8, -Q); sign('coffee', 3, 'wide', 1, 13, 3.4, 66.5, 5.6, 26, -Q); sign('bandit', 4, 'wide', 0, 13, 3.4, 66.5, 5.6, 44, -Q);
  { const x = -69, z = -46, a = .42; for (const e of [-1, 1]) X.box(.55, 11.5, .55, x + e * 4.4 * Math.cos(a) - .4 * Math.sin(a), 0, z - e * 4.4 * Math.sin(a) - .4 * Math.cos(a), 'plain', dark3); X.box(14.4, 8.3, .5, x - .4 * Math.sin(a), 10.9, z - .4 * Math.cos(a), 'plain', dark3, { ry: a }); sign('yeoubi', 5, 'board', 1, 14, 7.9, x, 15.05, z, a, 4); }
  B.add(X.mesh(WC.wallM)); B.add(L.mesh(WC.glowM)); await br();

  // 감시탑 빛줄기(탑이 반 넘게 부서지면 꺼짐), 불과 연기
  for (const [x, z, ax, az, id] of OBJ.map((o, i) => [o[2], o[3], 0, 0, o[0] + (i + 1), o[0]]).filter(o => o[5] === 'lattice').map((o, i) => [o[0], o[1], ...[[-8, -6], [12, 2], [-26, 34]][i], o[4]])) { const n0 = gb.children.length, f = SQ.guardTower(new THREE.Group(), gb, x, 6.6, z, { h: 4.6, aim: [ax, .5, az], phase: x, width: 4.6 }), beam = gb.children[n0]; ticks.push(t => { beam.visible = stage(id) < 2; f(t); }); }
  for (const [x, y, z, s] of [[1, 2.4, -46, 3.6], [-5, 1, -47, 2.2], [-61.5, .8, 8, 2.4], [-13.4, 1.3, 13, 1.7], [30, .9, -71.4, 2], [66, 1, 11, 1.6]]) ticks.push(WC.fire(gb, x, y, z, s, x, { floor: 0 }));
  ticks.push(WC.smoke(gb, 1, 5, -52, 11, 58, 16, .1), WC.smoke(gb, 16, 40, -60, 20, 80, 12, .33), WC.smoke(gb, -61.5, 2.4, 6, 4, 34, 12, .4), WC.smoke(gb, -13.4, 2, 12.6, 1.8, 16, 5, .7), WC.smoke(gb, 104, 96, -118, 14, 70, 7, .3));
  K.pool(SG, 0, -42, 34, 24, 0xff8a38, .38, Y + .03); K.pool(SG, -58, 8, 24, 18, 0xff8a38, .34, Y + .03); K.pool(SG, -13, 13, 9, 8, 0xff7a28, .3, Y + .03);
}

export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-30, 38], B: [26, -44] } }, sides: [], covers,
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 },
  wetFloor: { holes: [], w: 170, d: 190, x: 0, z: -25 }, license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation',
  // 하늘: 비구름에 덮인 잿빛 밤. 안개는 옅게 해서 뒤쪽 고층의 부서진 윤곽과 켜진 창이 보이게
  weather: { lamp: 0xffc888, sky: { top: 0x07090c, mid: 0x15171a, horizon: 0x353639, ground: 0x0a0c0f, sunDir: [.3, .1, -1], sunColor: 0x2a2a2e, sunSize: 2, sunGlow: .1, stars: 0, clouds: 1, cloudColor: 0x2c2f33 },
    env: { background: 0x25282c, fog: { color: 0x25282c, near: 45, far: 620, backdropFar: 620 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  builders, build,
};
