// 강철 돔 "마루 정식전" 전장(정식판, 가상 장소). 이야기는 docs/stages/4.5-steel-dome.md, 치수 근거는 docs/VIRTUAL-PLACES.md.
// 원점 = 경기장 바닥 가운데. x 동쪽, z 남쪽, 단위 m. 배치를 바꾸면 node tools/maps/place-check.mjs prototype/maps/full/virtual/dome.js 로 통로 폭을 잴 것.
// 관중석·지붕은 안쪽 면만 그림: 전투 카메라가 남쪽 관중석 뒤로 물러나도, 위에서 내려다봐도 경기장이 가려지지 않음
import { Q, coverList, makeTools, ringPath } from './kit.js';
export const SIZE = { floor: [148, 128, 30], wall: 7, lower: { rows: 26, d: .85, h: .42 }, suite: 6, upper: { rows: 26, d: .8, h: .54 }, roofY: 54, open: [66, 46], arch: { span: 264, top: 82, w: 5.2, h: 9 } };   // 좌석 한 줄 깊이 .8m 이상
const RISER = [10, 7.2, 9], PIL = [5, 14, 5], WALL = [12, 3.6, 2.4], LOW = [8, 1.8, 2.2], HULK = [7, 3.6, 5];
const OBJ = [
  ['riser', '올라온 승강 단', -20, -17, 0, RISER, 420, 1], ['riser', '올라온 승강 단', 20, 17, 0, RISER, 420, 1],
  ['pillar', '강철 승강 기둥', -3, -36, 0, PIL, 9999, 1, false], ['pillar', '강철 승강 기둥', 3, 36, 0, PIL, 9999, 1, false], ['pillar', '강철 승강 기둥', -48, -6, 0, PIL, 9999, 1, false], ['pillar', '강철 승강 기둥', 48, 6, 0, PIL, 9999, 1, false],
  ['armor', '장갑 방벽', -26, 11, Q, WALL, 260, .85], ['armor', '장갑 방벽', 26, -11, Q, WALL, 260, .85],
  ['low', '낮은 방벽', -12, 24, 0, LOW, 80, .3], ['low', '낮은 방벽', 12, -24, 0, LOW, 80, .3], ['low', '낮은 방벽', -40, -34, .5, LOW, 80, .3], ['low', '낮은 방벽', 40, 34, .5, LOW, 80, .3],
  ['hulk', '패배한 기체 더미', -30, 42, 0, HULK, 200, .7], ['hulk', '패배한 기체 더미', 30, -42, 0, HULK, 200, .7],
];
const AMB = 0xffa23a, STEEL = [.2, .225, .26], DK = [.055, .065, .085];

// 좌석 무늬 한 장 = 좌석 8개(4m) × 8줄. 접힌 빈 의자
const seatTex = K => K.canvasTex(256, 256, g => { const q = K.rnd(9); g.fillStyle = '#10151d'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) { const y = r * 32; g.fillStyle = '#39424f'; g.fillRect(0, y + 26, 256, 6); g.fillStyle = '#5a6675'; g.fillRect(0, y + 26, 256, 1.5); for (let c = 0; c < 8; c++) { const x = c * 32, v = .85 + q() * .3; g.fillStyle = `rgb(${52 * v | 0},${72 * v | 0},${104 * v | 0})`; g.fillRect(x + 4, y + 4, 24, 15); g.fillStyle = `rgb(${92 * v | 0},${118 * v | 0},${156 * v | 0})`; g.fillRect(x + 4, y + 4, 24, 3); g.fillStyle = '#1c2838'; g.fillRect(x + 5, y + 19, 22, 5); } } }, { linear: true, repeat: true });
// 강판 무늬 한 장 = 6m: 판 이음, 볼트, 끌린 자국
const plateTex = K => K.canvasTex(512, 512, g => { const q = K.rnd(21); g.fillStyle = '#8f98a4'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const x = i * 256 + (j % 2) * 128, y = j * 128, v = 132 + q() * 26; for (const o of [0, -512]) { g.fillStyle = `rgb(${v | 0},${v * 1.05 | 0},${v * 1.13 | 0})`; g.fillRect(x + o + 2, y + 2, 252, 124); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x + o + 2, y + 2, 252, 2); g.fillStyle = 'rgba(0,0,0,.6)'; for (const [a, b] of [[10, 10], [246, 10], [10, 118], [246, 118]]) g.fillRect(x + o + a - 2, y + b - 2, 4, 4); } }
  for (let i = 0; i < 70; i++) { g.strokeStyle = q() < .6 ? 'rgba(10,14,20,.28)' : 'rgba(235,242,250,.18)'; g.lineWidth = 1 + q() * 2; const x = q() * 512, y = q() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (q() - .5) * 150, y + (q() - .5) * 40); g.stroke(); } }, { linear: true, repeat: true });
// 전광판 그림 두 장(위아래): 마루의 얼굴(어깨까지의 그림자 그림 + 별 다섯) / 경기 안내
const boardTex = K => K.canvasTex(1024, 768, g => { const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .42 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } g.fill(); };
  for (let p = 0; p < 2; p++) { const y = p * 384; g.save(); g.beginPath(); g.rect(0, y, 1024, 384); g.clip(); const r = g.createLinearGradient(0, y, 1024, y + 384); r.addColorStop(0, '#0a1424'); r.addColorStop(.55, '#2a2030'); r.addColorStop(1, '#6a3a10'); g.fillStyle = r; g.fillRect(0, y, 1024, 384); g.strokeStyle = 'rgba(255,170,70,.16)'; g.lineWidth = 2; for (let i = -6; i < 24; i++) { g.beginPath(); g.moveTo(i * 60, y + 384); g.lineTo(i * 60 + 190, y); g.stroke(); }
    g.textBaseline = 'middle'; if (!p) { const cx = 300; const P = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.closePath(); g.fill(); };
        P('#ffb04a', () => { g.moveTo(cx - 214, y + 384); g.quadraticCurveTo(cx - 196, y + 268, cx - 60, y + 244); g.lineTo(cx + 74, y + 244); g.quadraticCurveTo(cx + 212, y + 268, cx + 226, y + 384); });   // 주황 테두리 빛
        P('#141a2a', () => { g.moveTo(cx - 220, y + 384); g.quadraticCurveTo(cx - 200, y + 276, cx - 62, y + 250); g.lineTo(cx + 62, y + 250); g.quadraticCurveTo(cx + 200, y + 276, cx + 218, y + 384); });
        P('#e8b48c', () => { g.moveTo(cx - 36, y + 200); g.lineTo(cx + 38, y + 200); g.lineTo(cx + 44, y + 262); g.lineTo(cx, y + 292); g.lineTo(cx - 42, y + 262); }); P('#f2c49c', () => { g.moveTo(cx - 72, y + 104); g.lineTo(cx + 72, y + 104); g.lineTo(cx + 66, y + 190); g.quadraticCurveTo(cx + 40, y + 240, cx, y + 246); g.quadraticCurveTo(cx - 42, y + 240, cx - 66, y + 190); }); P('rgba(90,40,40,.35)', () => { g.moveTo(cx - 72, y + 104); g.lineTo(cx - 24, y + 104); g.lineTo(cx - 30, y + 243); g.quadraticCurveTo(cx - 52, y + 226, cx - 66, y + 190); });
        P('#20222e', () => { g.moveTo(cx - 84, y + 156); g.quadraticCurveTo(cx - 98, y + 40, cx + 4, y + 34); g.quadraticCurveTo(cx + 104, y + 40, cx + 84, y + 152); g.lineTo(cx + 70, y + 112); g.quadraticCurveTo(cx + 10, y + 118, cx - 40, y + 82); g.quadraticCurveTo(cx - 62, y + 112, cx - 68, y + 124); });
        g.strokeStyle = '#20222e'; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 16, y + 146 + 3); g.lineTo(cx + s * 52, y + 138); g.stroke(); g.fillStyle = '#20222e'; g.fillRect(cx + s * 34 - 15, y + 156, 30, 9); g.fillStyle = '#ffb04a'; g.fillRect(cx + s * 34 - 4, y + 157, 7, 7); } g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 20, y + 212); g.quadraticCurveTo(cx + 10, y + 218, cx + 30, y + 203); g.stroke();
        P('#e9edf4', () => { g.moveTo(cx - 44, y + 258); g.lineTo(cx, y + 300); g.lineTo(cx + 46, y + 258); g.lineTo(cx + 24, y + 384); g.lineTo(cx - 22, y + 384); }); g.fillStyle = '#ffc860'; for (let i = 0; i < 5; i++) star(560 + i * 78, y + 92, 28); g.fillStyle = '#fff1d8'; g.font = 'bold 170px sans-serif'; g.fillText('마루', 540, y + 220); g.fillStyle = '#ffc070'; g.font = 'bold 40px sans-serif'; g.fillText('파이브 스타즈', 548, y + 334); }
    else { g.fillStyle = '#fff1d8'; g.font = 'bold 112px sans-serif'; g.textAlign = 'center'; g.fillText('공개 시범 경기', 512, y + 130); g.fillStyle = '#ffb04a'; g.fillRect(90, y + 214, 844, 5); g.font = 'bold 58px sans-serif'; g.fillText('관중 0명 · 구역 점검 완료', 512, y + 292); g.textAlign = 'left'; }
    for (let k = 0; k < 384; k += 6) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, y + k, 1024, 2); } g.restore(); } }, { linear: true });

function builders({ K, WC }) {
  const add = (g, G) => { if (!G.empty) g.add(G.mesh(WC.wallM)); }, scrap = (G, w, d, n, rr, col = STEEL) => { for (let i = 0; i < n; i++) { const s = .16 + rr() * .45; G.chunk(s, (rr() - .5) * w, s * .2, (rr() - .5) * d, rr, col, 'plain'); } };
  // 바닥에서 솟은 자리의 틀: 어두운 홈과 주황 표시등
  const socket = (g, G, w, d) => { G.box(w + 1.2, .14, d + 1.2, 0, 0, 0, 'plain', DK); for (const a of [-1, 1]) for (const b of [-1, 1]) K.box(g, .5, .1, .5, a * (w / 2 + .3), .14, b * (d / 2 + .3), K.basic(AMB)); };
  const strip = (g, w, d, y, on, h = .16) => { if (!on) return; for (const s of [-1, 1]) { K.box(g, w * .8, h, .05, 0, y, s * (d / 2 + .03), K.basic(AMB)); K.box(g, .05, h, d * .8, s * (w / 2 + .03), y, 0, K.basic(AMB)); } };
  return {
    riser(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 3, d + 3, .5); socket(g, G, w, d);
      if (st === 3) { for (let i = 0; i < 12; i++) G.box(2 + rr() * 3, .16, 1.6 + rr() * 2.4, (rr() - .5) * w * .8, .2 + rr() * 1.1, (rr() - .5) * d * .8, 'pn' + (i % 3), STEEL, { ry: rr() * 3, rz: (rr() - .5) * .7, rx: (rr() - .5) * .5 }); scrap(G, w, d, 26, rr); return add(g, G); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) G.cyl(.55, .55, h - .9, a * (w / 2 - 1.3), .1, b * (d / 2 - 1.3), [.42, .46, .5], 10);   // 들어 올리는 유압 기둥
      const n = 4, m = 3, ph = (h - 1.1) / 2; for (const [L, D, ax] of [[w, d, 0], [d, w, 1]]) for (const s of [-1, 1]) for (let i = 0; i < (ax ? m : n); i++) for (let r = 0; r < 2; r++) { if (st && rr() < st * .2) continue; const N = ax ? m : n, l = L / N, u = -L / 2 + (i + .5) * l, o = s * (D / 2 - .14), t = st ? (rr() - .5) * .1 * st : 0; ax ? G.box(.2, ph - .1, l - .12, o, .15 + r * ph, u, 'pn' + ((i + r) % 3), STEEL, { rz: t }) : G.box(l - .12, ph - .1, .2, u, .15 + r * ph, o, 'pn' + ((i + r) % 3), STEEL, { rx: t }); }
      G.box(w - .8, h - 1.4, d - .8, 0, .1, 0, 'plain', DK); G.box(w, .75, d, 0, h - .75, 0, 'pn1', [.27, .3, .34], { back: 1 }); G.box(w - 1, .04, d - 1, 0, h - .02, 0, 'pn2', [.17, .19, .22]); strip(g, w, d, h - .5, st < 2);
      for (let i = 0; i < 5; i++) G.box(.9, .45, .04, -w / 2 + 1.4 + i * 1.8, .5, d / 2 + .01, 'plain', i % 2 ? [.7, .46, .1] : [.08, .08, .09]); if (st) scrap(G, w + 3, d + 3, 8 * st, rr); add(g, G); },
    pillar(g, c) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 3, d + 3, .5); socket(g, G, w, d); G.box(w - .9, h, d - .9, 0, 0, 0, 'pn0', [.16, .18, .21]); for (let k = 0; k < 4; k++) { const y = .3 + k * (h - .5) / 4, p = (h - .5) / 4 - .25; for (const s of [-1, 1]) { G.box(w * .72, p, .35, 0, y, s * (d / 2 - .28), 'pn' + (k % 3), STEEL); G.box(.35, p, d * .72, s * (w / 2 - .28), y, 0, 'pn' + ((k + 1) % 3), STEEL); } } G.box(w, .5, d, 0, h - .5, 0, 'pn1', [.27, .3, .34]); strip(g, w * .8, d - .1, 7.9, 1, .22); add(g, G); },
    armor(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), n = 4, l = w / n; K.blob(g, 0, 0, w + 1.5, d + 1.5, .45); G.box(w + .6, .14, d + .6, 0, 0, 0, 'plain', DK);
      if (st === 3) { for (let i = 0; i < 6; i++) G.box(2.4, .2, 1.6 + rr(), (rr() - .5) * w, .15 + rr() * .3, (rr() - .5) * d, 'pn1', STEEL, { ry: rr() * 3, rz: (rr() - .5) * .3 }); scrap(G, w, d + 1, 14, rr); return add(g, G); }
      for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * l, lost = st === 2 && (i === 1 || i === 2), H = lost ? h * .45 : h - (st && i === 2 ? .8 : 0); G.box(l - .1, H, .5, x, .1, 0, 'pn' + (i % 3), [.24, .27, .31], { rz: st ? (rr() - .5) * .05 * st : 0 }); for (const s of [-1, 1]) G.box(l * .5, H * .86, .22, x, .1, s * .72, 'pn0', STEEL, { rx: -s * .16 }); if (!lost) { G.box(l - .1, .3, .9, x, H - .15, 0, 'plain', [.33, .36, .4]); K.box(g, l * .5, .12, .04, x, H - .6, .3, K.basic(AMB)); K.box(g, l * .5, .12, .04, x, H - .6, -.3, K.basic(AMB)); } }
      if (st) scrap(G, w, d + 2, 7 * st, rr); add(g, G); },
    low(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1, d + .8, .4); if (st === 3) { scrap(G, w, d, 24, rr, [.4, .4, .4]); return add(g, G); } for (let i = 0; i < 4; i++) { const x = -w / 2 + (i + .5) * w / 4, r = st ? (rr() - .5) * .16 * st : 0; if (st === 2 && i === 2) { scrap(G, 2, 2, 8, rr); continue; } G.box(w / 4 - .08, .5, 1.6, x, 0, 0, 'conc', [.36, .37, .39], { ry: r }); G.box(w / 4 - .08, h - .5, .8, x, .5, 0, 'conc', [.42, .43, .45], { ry: r }); G.box(w / 4 - .5, .3, .82, x, h - .62, 0, 'plain', i % 2 ? [.72, .47, .1] : [.09, .09, .1], { ry: r }); } add(g, G); },
    // 보수가 "정돈"해 포개 둔 패배한 기체: 몸통·다리·포신이 반듯하게 묶임
    hulk(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), cols = [[.3, .2, .16], [.18, .24, .3], [.28, .27, .23]], k = st === 3 ? .35 : 1; K.blob(g, 0, 0, w + 1.4, d + 1.4, .45); G.box(w, .3, d, 0, 0, 0, 'pn1', DK);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3 - (r > 1 ? 1 : 0); i++) { const j = st ? (rr() - .5) * .4 * st : 0, y = .3 + r * 1.1 * k, x = (i - (r > 1 ? .5 : 1)) * w / 3; G.box(w / 3 - .25, 1 * k, d * .42, x + j, y, -d * .22, 'pn' + (i % 3), cols[(i + r) % 3], { ry: j * .4, rz: j * .2 }); G.box(w / 3 - .5, .85 * k, d * .36, x - j, y, d * .24, 'pn' + ((i + 1) % 3), cols[(i + r + 1) % 3], { ry: -j * .5 }); G.cyl(.24, .24, 1.6, x, y + .5 * k, d * .46, [.1, .11, .12], 8, { axis: 'z' }); }
      if (st < 2) for (const x of [-w / 4, w / 4]) { K.box(g, .22, .06, d + .1, x, h - .3, 0, K.basic(AMB)); K.box(g, .22, h - .3, .06, x, 0, d / 2 + .05, K.basic(AMB)); } else scrap(G, w + 2, d + 2, 12, rr); add(g, G); },
  };
}

async function build({ THREE, K, WC, groups, ground, fx: gb, tick, stage, br }) {
  const { bufs, quad, mesh, tone, flat, floor } = makeTools({ THREE, K }), B = groups.buildings, S = groups.signs, SG = groups.street, X = new WC.Geo(), q = K.rnd(451), Y = .085;
  const [fw, fd, fr] = SIZE.floor, R = ringPath(fw / 2, fd / 2, fr, 4.7), lo = SIZE.lower, up = SIZE.upper, W0 = SIZE.wall, y1 = W0 + lo.rows * lo.h, d1 = 1 + lo.rows * lo.d, y2 = y1 + SIZE.suite, d2 = d1 - 3, y3 = y2 + up.rows * up.h, d3 = d2 + up.rows * up.d;
  const band = (M, dA, yA, dB, yB, tu, tv, cA, cB, v0 = 0) => { for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], P = (r, d, y) => { const [x, z] = r.at(d); return [x, y, z]; }; quad(M, P(a, dA, yA), P(b, dA, yA), P(b, dB, yB), P(a, dB, yB), a.s / tu, v0, b.s / tu, v0 + tv, cA, cB); } };
  // 바닥: 강판 + 가운데 큰 육각 문양과 얇은 주황·청록 선
  const plate = plateTex(K), spots = [[-38, 22], [38, -22], [0, 0]], shade = (x, z) => { let k = .72 + .08 * Math.sin(x * .13) * Math.sin(z * .17 + 1); for (const [a, b] of spots) k += Math.max(0, 1 - Math.hypot(x - a, z - b) / 34) * .42; return [k * .96, k, k * 1.06]; };
  floor(ground, tone(plate, [.15, .17, .215]), -fw / 2, fw / 2, -fd / 2, fd / 2, 6, 6, Y, shade, 'arena');
  floor(ground, tone(K.groundTex('asphalt', { color: 0x2a2f38, seed: 5 }), [.3, .32, .38]), -420, 420, -420, 420, 60, 9, -.4, () => [.2, .22, .27], 'outside');
  const M0 = new THREE.MeshBasicMaterial({ color: 0x9a5e1e }), M1 = new THREE.MeshBasicMaterial({ color: 0x236a6c }), mark = (geo, m, x = 0, z = 0, r = 0) => { const o = new THREE.Mesh(geo, m); o.rotation.x = -Q; o.rotation.z = r; o.position.set(x, Y + .02, z); o.userData.noMirror = true; ground.add(o); }, line = (w, h, x, z, m = M0) => mark(new THREE.PlaneGeometry(w, h), m, x, z);
  mark(new THREE.RingGeometry(15.6, 16, 6), M0, 0, 0, Math.PI / 6); mark(new THREE.RingGeometry(13.6, 13.75, 6), M1, 0, 0, Math.PI / 6); for (const s of [-1, 1]) { line(15, .5, 0, s * 6.4); line(128, .3, 0, s * 54); line(.3, 108, s * 64, 0); line(.18, 100, s * 32, 0, M1); mark(new THREE.RingGeometry(5.6, 5.9, 40), M1, -s * 38, s * 22); }
  await br();
  // 관중석 그릇: 장갑 벽 → 아래 관중석(26줄) → 유리 방 → 위 관중석(26줄) → 뒷벽 → 지붕
  const seat = tone(seatTex(K), [.62, .66, .74]), steel = tone(plate, [.3, .33, .39]), T = bufs(), U = bufs();
  band(U, 0, 0, 0, W0, 6, W0 / 6, [.55, .56, .6], [1, 1, 1.02]); band(U, 0, W0, 1, W0, 6, .2, [1.3, 1.3, 1.3], [1, 1, 1]);
  band(T, 1, W0, d1, y1, 4, lo.rows / 8, [1.25, 1.2, 1.15], [.7, .72, .8]); band(T, d2, y2, d3, y3, 4, up.rows / 8, [.72, .74, .82], [.3, .32, .4]);
  band(U, d1, y1, d2, y2, 6, 1, [.3, .32, .36], [.2, .22, .26]); band(U, d3, y3, d3, SIZE.roofY - 5, 6, 2, [.25, .27, .32], [.16, .17, .22]);
  B.add(mesh(T, seat, 'seats'));
  // 통로 계단: 좌석 28개(14m)마다. 줄마다 단이 보이게
  { let next = 7; for (let i = 0; i < R.length - 1; i++) while (R[i + 1].s > next) { const a = R[i], b = R[i + 1], t = (next - a.s) / (b.s - a.s), mix = d => { const p = a.at(d), r = b.at(d); return [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]; }, ry = Math.atan2(-a.nx, -a.nz); for (const [d0, y0, T0, k] of [[1, W0, lo, 1], [d2, y2, up, .5]]) for (let r = 0; r < T0.rows; r++) { const e = .75, tx = Math.cos(ry), tz = -Math.sin(ry), P = (o, f) => { const [x, z] = mix(d0 + (r + f) * T0.d); return [x + tx * o - a.nx * .12, y0 + (r + f) * T0.h + .12, z + tz * o - a.nz * .12]; }; quad(U, P(-e, .1), P(e, .1), P(e, .72), P(-e, .72), 0, 0, .1, .1, [1.5 * k, 1.6 * k, 1.75 * k]); } next += 14; } } await br();
  // 유리 방 안의 불빛과 벽 위 주황 띠 전광판
  const L = bufs(); for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], P = (r, d, y) => { const [x, z] = r.at(d); return [x, y, z]; }; quad(L, P(a, -.06, W0 - 1.5), P(b, -.06, W0 - 1.5), P(b, -.06, W0 - .6), P(a, -.06, W0 - .6), 0, 0, 1, 1, i % 6 === 5 ? [.12, .07, .02] : [.95, .55, .16]); if (q() < .4) quad(L, P(a, d1 - .9, y1 + 1.4), P(b, d1 - .9, y1 + 1.4), P(b, d1 - 1.9, y1 + 3.6), P(a, d1 - 1.9, y1 + 3.6), 0, 0, 1, 1, [.35, .45, .5], [.2, .27, .32]); }
  S.add(mesh(L, flat(null), 'ribbon'));
  // 지붕: 가운데가 네모로 뚫리고(실제 개폐 지붕처럼) 움직이는 지붕판 두 장이 반쯤 닫힘
  const [ox, oz] = SIZE.open, ry0 = SIZE.roofY, RF = bufs(), inner = r => { const [x, z] = r.at(0), k = Math.min(ox / Math.max(1e-6, Math.abs(x)), oz / Math.max(1e-6, Math.abs(z))); return [x * k, ry0 + 6, z * k]; }; for (let i = 0; i < R.length - 1; i++) { const a = R[i], b = R[i + 1], [ax, az] = a.at(d3), [bx, bz] = b.at(d3); quad(RF, [ax, ry0 - 5, az], [bx, ry0 - 5, bz], inner(b), inner(a), a.s / 8, 0, b.s / 8, 6, [.2, .22, .27], [.36, .38, .44]); }
  for (const s of [-1, 1]) { const x0 = s * 22, x1 = s * (ox + 14), a = Math.min(x0, x1), b = Math.max(x0, x1), y = ry0 + 7; quad(RF, [a, y, -oz - 3], [b, y, -oz - 3], [b, y, oz + 3], [a, y, oz + 3], a / 8, 0, b / 8, 12, [.3, .32, .37]); for (let k = 0; k <= 4; k++) X.box(b - a, 1.6, .7, (a + b) / 2, y - 1.8, -oz + k * oz / 2, 'plain', [.14, .155, .18]); X.box(1.2, 2.4, oz * 2 + 6, x0, y - 2.2, 0, 'pn1', [.3, .33, .38], { back: 1 }); }
  B.add(mesh(RF, steel, 'roof')); B.add(mesh(U, steel, 'bowl')); await br();
  // 큰 아치 트러스(경간 264m, 꼭대기 82m, 단면 5.2×9m). 지붕 위로 나온 부분만, 그리고 위에서 볼 때 경기장을 가리지 않게 북쪽 것만 그림
  const A = SIZE.arch, tr = [.23, .255, .3], bar = (p, r, t) => { const dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], h = Math.hypot(dx, dz), l = Math.hypot(h, dy); if (h > .01 && Math.abs(dz) < .01) X.box(l, t, t, (p[0] + r[0]) / 2, (p[1] + r[1]) / 2 - t / 2, p[2], 'plain', tr, { rz: Math.atan2(dy, dx), under: 1, back: 1 }); else X.box(h < .01 ? t : l, h < .01 ? l : t, t, (p[0] + r[0]) / 2, (p[1] + r[1]) / 2 - (h < .01 ? l : t) / 2, (p[2] + r[2]) / 2, 'plain', tr, { ry: h < .01 ? 0 : -Math.atan2(dz, dx), under: 1, back: 1 }); };
  for (const s of [-1]) { const N = 22, at = (i, o) => { const u = i / N * 2 - 1; return [u * A.span / 2, A.top * (1 - u * u) - o * A.h, 0]; }; for (let i = 0; i < N; i++) for (const e of [-1, 1]) { if (Math.min(at(i, 1)[1], at(i + 1, 1)[1]) < ry0 + 7) continue; const z = s * (oz + 6) + e * A.w / 2, P = (j, o) => { const p = at(j, o); return [p[0], p[1], z]; }; bar(P(i, 0), P(i + 1, 0), .8); bar(P(i, 1), P(i + 1, 1), .8); bar(P(i, i % 2), P(i + 1, 1 - i % 2), .4); if (e > 0) for (const o of [0, 1]) { const p = at(i, o); X.box(.45, .45, A.w, p[0], p[1], s * (oz + 6), 'plain', tr); } } 
  }
  // 지붕 가장자리 조명 줄
  for (const s of [-1, 1]) { for (let k = -3; k <= 3; k++) { const x = k * 17, z = s * (oz - 1), y = ry0 + 1; X.box(7, 1, 1.2, x, y, z, 'plain', DK); K.box(S, 6.4, .5, .3, x, y - .4, z - s * .5, K.basic(0xeaf3ff)); if (s < 0) K.glow(S, x, y - .2, z + 1, 13, 6, 0xcfe2ff, .5); } }
  // 북쪽 큰 전광판(44×16.5m): 마루의 얼굴 ↔ 경기 안내
  { const w = 44, h = 16.5, y = 8.4 + h / 2, z = -fd / 2 - .6, bt = boardTex(K), mk = (w, h, x, y, z, ry) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, .5 + uv.getY(i) * .5); const m = new THREE.Mesh(g, bm); m.position.set(x, y, z); m.rotation.y = ry; m.name = 'board'; m.userData.keep = true; S.add(m); }; bt.wrapT = THREE.RepeatWrapping; const bm = new THREE.MeshBasicMaterial({ map: bt }); mk(w, h, 0, y, z, 0);
    X.box(w + 1.6, h + 1.6, 1.2, 0, y - h / 2 - .8, z - .8, 'pn1', DK); for (const x of [-15, 0, 15]) X.box(1.2, 9, 1.2, x, 0, z - .6, 'pn0', STEEL); K.glow(S, 0, y, z + 1.5, w * 1.5, h * 1.9, 0xffa04a, .2); K.pool(SG, 0, z + 15, 60, 30, 0xffa04a, .3, Y + .03);
    for (const s of [-1, 1]) { mk(21.3, 8, s * (fw / 2 + .6), 13, 0, -s * Q); X.box(1, 9, 22.4, s * (fw / 2 + 1.3), 8.5, 0, 'pn1', DK); }
    tick(t => { bt.offset.y = Math.floor(t / 7) % 3 === 2 ? .5 : 0; }); }
  // 드나드는 문 두 곳(폭 14m, 높이 12m보다 낮은 벽이라 문틀이 관중석 위로 솟음)
  for (const [x, z, ry] of [[-fw / 2, 36, Q], [fw / 2, -36, Q]]) { const s = Math.sign(x); X.box(14, 11, 1.4, x + s * .4, 0, z, 'pn1', [.14, .16, .19], { ry }); for (const e of [-1, 1]) { X.box(1.2, 12, 2.4, x - s * .1, 0, z + e * 7.4, 'pn0', STEEL, { ry }); K.box(S, .1, 10, .3, x - s * 1.4, .6, z + e * 7.4, K.basic(AMB)); } X.box(16, 1.6, 2.4, x - s * .1, 11, z, 'pn0', STEEL, { ry }); for (let k = 0; k < 6; k++) X.box(.12, .16, 13.6, x - s * .36, 1.4 + k * 1.6, z, 'plain', [.3, .33, .37]); }
  B.add(X.mesh(WC.wallM)); for (const [x, z] of spots) K.pool(SG, x, z, 56, 50, 0xbcd2ff, .16, Y + .03);
}

export default {
  field: { w: 128, h: 108 }, plan: { city: [], tower: [], lamps: [], spawn: { A: [-40, 24], B: [40, -24] } }, sides: [], covers: coverList(OBJ),
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 146, d: 126, x: 0, z: 0 }, license: '가상 장소(직접 그림)', virtual: true,
  mood: { rain: 0, refl: .55, light: { key: [.95, 1.02, 1.15], fill: [1.35, .8, .45], amb: [.8, .92, 1.15] }, sun: [-5, 13, 6], key: 2.1, bot: { rim: [0xffb46a, .6] } },
  weather: { lamp: 0xcfe2ff, sky: { top: 0x05080f, mid: 0x0b1220, horizon: 0x1a2436, ground: 0x07090d, sunDir: [.3, .4, -1], sunColor: 0x2a3040, sunSize: 2, sunGlow: .1, stars: 1, clouds: .4, cloudColor: 0x18202e },
    env: { background: 0x0a101b, fog: { color: 0x0c1422, near: 90, far: 700, backdropFar: 700 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  builders, build,
};
