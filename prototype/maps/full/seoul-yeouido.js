// 서울 7번 칸 "빈 마천루" 전장: 여의도 여의대로와 여의도공원 가장자리(비 없는 밤). 칸 조건은 docs/stages/0-cells.md
// 자리: 전장 가운데 = 동경 126.92265, 북위 37.525215 (여의도공원 동쪽 가장자리, 환승센터 바로 남쪽). 지도를 -79.5도 돌려 화면 북쪽 = 실제 동쪽(방위 79.5도).
//   여의대로는 화면에서 26도 비스듬히 왼쪽 위(마포대교 쪽)로 지나감. 이 자리·방향이라야 파크원 두 동이 겹치지 않고 원·쓰리 IFC, 63빌딩까지 한 화면에 들어옴
// 거리: 실제 거리면 318m 꼭대기가 화면 밖(올려보는 각 36도)이라, 전장에서 본 방향은 그대로 두고 190m 밖 건물을 2.4배 멀리 세움(크기는 실제 치수). 63빌딩은 반대로 1663m를 1000m로 당기고 같은 비율로 줄임
//   다시 굽기: python3 -I tools/maps/place-data.py --lon 126.92265 --lat 37.525215 --rot -79.5 --r 700 --south 160 --dem 7000 --step 160 --drop 파크원 --drop NH금융 --drop IFC --drop Conrad --drop 63빌딩 --drop 국회 --drop LG트윈 --drop 신한금융투자타워 --kind 앙사나=fin --kind 에스트레뉴=fin --kind 한화손해=strip --kind 오투타워=fin …
// 고증(실측 = 자료, 추정 = 지도 윤곽이나 사진 느낌으로 정함)
//   파크원 타워1 318m 69층, 타워2 246m 53층, 붉은 바깥 기둥(전통 건축의 붉은 기둥에서 따옴): 실측 rshp.com. 바닥 67×52m: 실측(지도). 기둥 자리와 굵기 4m: 추정(밤에 멀리서도 보이게 굵은 쪽으로)
//   IFC 원 184.5m 32층, 투 176m 29층, 쓰리 284m 55층, 깎은 수정 바위 모양: 실측 skyscrapercenter.com·지도. 깎인 면의 각도: 추정
//   63빌딩 249.6m, 금빛 유리, 사람 인(人)자로 아래가 벌어진 옆모습: 실측 en.wikipedia.org. 아래 깊이 43m → 위 28m: 지도(part). 휘는 정도: 추정
//   더현대 서울 189×100m 8층: 지도. 지붕을 매단 붉은 기둥 여덟: 추정(사진 기억), 높이 40m·기둥 74m 추정
//   LG트윈타워 두 동 136~144m, 바깥쪽 계단꼴: 지도(part). 전경련회관 246m: 지도(화면 뒤쪽 남서 410m, 실제 자리). 콘래드 199m, 앙사나 249m: 지도
//   여의대로 폭 약 60m(본길 10차로 + 옆길): 지도 길 자료와 추정. 차로 3.3m. 여의도공원 약 23만㎡: 실측 encykorea.aks.ac.kr
//   신한 쪽 134m 건물은 전투로 무너져 밑동만 남음(63빌딩이 보이게 낸 틈, 지어낸 설정). 국회의사당은 이 방향에서 등 뒤라 안 보임
import { makePlaceKit } from '../kit/place-kit.js';
import station from '../seoul-real/place-station.js';
const Q = Math.PI / 2, V = import.meta.url, TH = 26 * Math.PI / 180, CT = Math.cos(TH), ST = Math.sin(TH);
const rd = (x, z) => [x * CT + z * ST, -x * ST + z * CT];   // 길 좌표(x 길 오른쪽, z 길 뒤쪽, 길 가운데 x 37) → 전장 좌표
const BLD = [[-57.6, -8, 4, 6, 1, 3, 1], [-57.6, 44, 4, 5, 2, 4, 0], [-21, -53.6, 5, 4, 1, 1, 1]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4], CAN = [3.8, 3.7, 12], GROVE = [9, 2.2, 6];
const OBJ = [
  ['glassfall', '쓰러진 유리 탑 토막', 24, 6, TH + .5, [15, 5.8, 8], 9999, 1, false], ['glassfall', '쓰러진 유리 탑 토막', 27, -33, TH - .75, [14, 5.4, 8], 9999, 1, false], ['glassfall', '쓰러진 유리 탑 토막', -21, 9, .9, [13, 5.4, 7.5], 9999, 1, false],
  ['canopy', '환승센터 승강장', 4.4, -46.9, TH, CAN, 120, .5], ['canopy', '환승센터 승강장', 52.7, -7.2, TH, CAN, 120, .5], ['canopy', '환승센터 승강장', 57, 22, TH, CAN, 120, .5],
  ['citybus', '멈춰 선 버스', 50, -53, TH + Q, BUS, 220, .85], ['citybus', '멈춰 선 버스', 45.5, 32.5, TH + Q + .35, BUS, 220, .85], ['citybus', '멈춰 선 버스', 1.6, -11, TH + Q - .3, BUS, 220, .85], ['citybus', '멈춰 선 버스', 14.3, 52.6, TH - Q, BUS, 220, .85],
  ['lattice', '붉은 감시탑', -42.6, -39.8, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', 56, 50, 0, TWR, 150, .4],
  ['grove', '무너진 흙 둔덕', -37.1, -15.7, .2, GROVE, 9999, .5, false], ['grove', '무너진 흙 둔덕', -29.4, 32, -.3, GROVE, 9999, .5, false],
  ['jersey', '콘크리트 방호벽', -0.2, 29.5, TH + .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -10.3, -23, .3, JER, 80, .3],
  ['container', '점령군 컨테이너', -6.8, 15.3, .5, [6.5, 2.6, 2.6], 300, 1], ['car', '버려진 승용차', 12.6, -20.1, TH + Q, CAR, 80, .45], ['car', '불탄 승용차', 44.4, 8.3, TH + 1.2, CAR, 80, .45],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 31 + i * 7, hurt }]);

function builders(ctx) { const { K, WC } = ctx; return { ...station.builders(ctx),
  // 옆으로 쓰러진 고층 토막: 층판이 세로로 서고 사이사이 유리와 창살, 한쪽 끝은 찢어짐
  glassfall(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), n = Math.round(w / 3.4), kn = Math.round(h / 1.5), s = w / n, alu = [.3, .37, .44]; K.blob(g, 0, 0, w + 2, d + 2, .5);
    for (let i = 0; i <= n; i++) { const x = -w / 2 + i * s; if (i && i < n) { G.box(.34, h, d, x, 0, 0, 'conc', [.46, .47, .48]); continue; }   // 양 끝은 찢어진 층판: 조각마다 높이가 다르고 철근과 붉은 보가 드러남
      const m = 5; for (let k = 0; k < m; k++) { const e = .35 + rr() * .6; G.box(.34, h * e, d / m - .06, x, 0, (k + .5 - m / 2) * d / m, 'conc', [.36, .37, .4]); for (let j = 0; j < 3; j++) G.box(.07, .8 + rr() * 1.4, .07, x, h * e - .1, (k + .2 + j * .3 - m / 2) * d / m, 'plain', [.42, .24, .15], { rz: (rr() - .5) * 1.2 }); } for (const y of [h * .33, h * .68]) G.box(.5, .5, d - .4, x + (i ? .3 : -.3), y, 0, 'plain', [.17, .13, .13]); for (const z of [-d * .3, d * .05, d * .34]) G.box(.44, h - .6, .44, x + (i ? .3 : -.3), .2, z, 'plain', [.15, .13, .14]); }
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * s, e = i === n - 1 ? .7 : 1, m = Math.round(d / 1.7); G.box(s - .3, h * e - .5, d * e - .7, x, .1, 0, 'plain', [.045, .06, .08]);
      for (const f of [-1, 1]) for (let k = 0; k < kn; k++) { if (rr() < .14 + (i === n - 1 ? .4 : 0)) continue; const v = rr(); G.box(s - .5, h * e / kn - .12, .1, x, .1 + k * h * e / kn, f * (d * e / 2 - .08), 'plain', v < .1 ? [.34, .44, .5] : [.05 + v * .06, .085 + v * .09, .12 + v * .11], { rx: (rr() - .5) * .04 }); }
      for (let k = 0; k < m; k++) if (rr() > .2) G.box(s - .5, .1, d * e / m - .14, x, h * e - .12, (k + .5 - m / 2) * d * e / m, 'plain', [.07, .1 + rr() * .09, .14 + rr() * .11], { rz: (rr() - .5) * .05 });
      for (let k = 0; k <= kn; k++) for (const f of [-1, 1]) G.box(s, .1, .14, x, k * h * e / kn - .02, f * d * e / 2, 'plain', alu); }
    for (let i = 0; i < 12; i++) G.box(1 + rr() * 2.4, .1, .1, w / 2 + rr() * .5, rr() * h * .7, (rr() - .5) * d * .7, 'plain', [.4, .24, .16], { rz: (rr() - .5) * 1.4, ry: (rr() - .5) });
    for (let i = 0; i < 24; i++) G.chunk(.2 + rr() * .55, (rr() - .5) * (w + 3), 0, (rr() > .5 ? 1 : -1) * (d / 2 + rr() * 1.2), rr, [.4, .41, .42]); const m = G.mesh(WC.wallM), H = new WC.Geo(); m.rotation.set(.03, 0, .055); m.position.y = -.2; g.add(m); WC.heap(H, w / 2, 0, 6, d + 2, 2, rr, 10); WC.heap(H, -w / 4, d / 2, 7, 3, 1, rr, 6); g.add(H.mesh(WC.wallM)); },
  // 공원 흙 둔덕: 경계석과 흙, 나무는 build에서 심음
  grove(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1.2, d + 1.2, .4); G.box(w, .7, d, 0, 0, 0, 'conc', [.44, .43, .41]); G.box(w - .5, h - .9, d - .5, 0, .7, 0, 'conc', [.2, .17, .12]); G.box(w - 1.6, .4, d - 1.4, 0, h - .3, 0, 'plain', [.15, .2, .09]); for (let i = 0; i < 40; i++) G.box(.07, .4 + rr() * .7, .07, (rr() - .5) * (w - 1), h - .2, (rr() - .5) * (d - 1), 'plain', [.3, .34, .14], { rz: (rr() - .5) * .9 }); for (let i = 0; i < 10; i++) G.chunk(.2 + rr() * .4, (rr() - .5) * (w + 2), 0, (rr() > .5 ? 1 : -1) * (d / 2 + rr() * .8), rr, [.4, .39, .37]); g.add(G.mesh(WC.wallM)); } }; }

async function build(ctx) {
  const D = await (await fetch(new URL('./seoul-yeouido.json', V))).json(), P = makePlaceKit(ctx, { seed: 724, look: [.5, .56, .7], gnd: [.36, .37, .41], war: .3, dmg: .3, lit: .16, leafK: .62, warm: [[-24, 14, 26, .3], [30, -30, 30, .3], [44, 8, 24, .25]] }), { X, L, T, q } = P, { K, groups } = ctx, SG = groups.detail;
  // 실제 경위도 → 전장. geo(동, 북)은 기준점(126.924, 37.525)에서의 거리(m)
  const ca = Math.cos(-79.5 * Math.PI / 180), sa = Math.sin(-79.5 * Math.PI / 180), geo = ([e, n]) => { const x = e + 119.2, z = 23.8 - n; return [x * ca - z * sa, x * sa + z * ca]; };
  const far = (x, z) => { const d = Math.hypot(x, z); return z > 40 ? 1 : 1 + 1.4 * Math.min(1, Math.max(0, (d - 125) / 65)); }, mid = p => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length];
  const push = p => { const [x, z] = mid(p), k = far(x, z) - 1; return p.map(v => [v[0] + x * k, v[1] + z * k]); }, real = r => push(r.map(geo));
  const near = D.near.map(b => ({ ...b, p: push(b.p) }));
  P.towers(near, { skip: (x, z, b) => (x > -70 && x < 70 && z > -66 && z < 100) || (b.h < 31 && x > -20 && x < 40 && z < -1150 && z > -1400 && b.p.length === 6) || (x > 36 && x < 96 && z < 0 && z > -170 && !/앙사나/.test(b.n)) }); await ctx.br();
  P.hills(D.dem, { near: 1700, far: 9000, haze: 0x232d48, haze0: .35, col: [.05, .07, .1], rock: [.09, .1, .13], rockAt: 400 });

  /* ── 랜드마크 벽: 아래 a→b, 위 d→c 네 점이 저마다 높이가 다른 유리면. 여덟 층씩 잘라 무늬를 잇고 켜진 창을 얹음 ── */
  const BAND = { glass: 1, strip: 2, fin: 6 }, lp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const face = (a, b, c, d, { k = 'glass', col = [1, 1, 1], fh = 4.4, bay = 4, lit = .12, warm = .6, run = .5 } = {}) => {
    const w = Math.hypot(b[0] - a[0], b[2] - a[2]), W2 = Math.hypot(c[0] - d[0], c[2] - d[2]), H = (c[1] + d[1] - a[1] - b[1]) / 2, F = Math.max(1, Math.round(H / fh)), n = Math.max(1, Math.round(Math.max(w, W2) / bay)), vB = 1 - (BAND[k] + 1) / 8, u0 = Math.floor(q() * 16) / 16;
    for (let f = 0; f < F; f += 8) { const e = Math.min(F, f + 8), t0 = f / F, t1 = e / F; P.quad(T, lp(a, d, t0), lp(b, c, t0), lp(b, c, t1), lp(a, d, t1), u0, vB, u0 + n / 16, vB + (e - f) / 64 - .0004, col.map(v => v * (f ? 1 : .8)), col); }
    const nx = -(b[2] - a[2]) / (w || 1), nz = (b[0] - a[0]) / (w || 1), at = (u, v) => { const p = lp(lp(a, b, u), lp(d, c, u), v); return [p[0] + nx * .5, p[1], p[2] + nz * .5]; };
    for (let f = 0; f < F; f++) { const busy = q() < .3 ? 2.4 : .6; for (let j = 0; j < n;) { if (q() > lit * busy) { j++; continue; } let m = 1; while (j + m < n && m < 6 && q() < run) m++; const v0 = (f + .3) / F, v1 = (f + .72) / F, s = .42 + q() * .45, cc = (q() < warm ? [1, .84, .56] : [.66, .86, 1]).map(v => v * s); L.quad(at((j + .06) / n, v0), at((j + m - .06) / n, v0), at((j + m - .06) / n, v1), at((j + .06) / n, v1), 'plain', [.2, .3, .6, .6], cc); j += m; } }
  };
  // 바깥이 보이게 점 순서 맞추기(위에서 보아 시계 반대)
  const ccw = p => { let a = 0; p.forEach((s, i) => { const e = p[(i + 1) % p.length]; a += s[0] * e[1] - e[0] * s[1]; }); return a > 0 ? p.slice().reverse() : p.slice(); };
  const beam = (a, b, r, col) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), u = d.map(v => v / l), up = Math.abs(u[1]) > .9; const s = up ? [1, 0, 0] : [-u[2], 0, u[0]], sl = Math.hypot(...s), e = s.map(v => v / sl * r), f = up ? [0, 0, -r] : [0, r, 0], c = (o, i, j) => o.map((v, m) => v + e[m] * i + f[m] * j), S = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let i = 0; i < 4; i++) { const g = S[i], h = S[(i + 1) % 4], k = [.72, .9, 1.12, 1][i]; L.quad(c(a, ...g), c(a, ...h), c(b, ...h), c(b, ...g), 'plain', [.2, .3, .6, .6], col.map(v => v * k)); L.quad(c(a, ...h), c(a, ...g), c(b, ...g), c(b, ...h), 'plain', [.2, .3, .6, .6], col.map(v => v * k)); } };

  /* ── 파크원: 유리 몸통의 네 모서리를 파내고 붉은 기둥을 바깥에 세움. 기둥은 지붕 위까지 솟고 꼭대기 붉은 틀로 묶임 ── */
  const RED = [.95, .09, .13];
  const parc = (rect, H, fl) => { const R = ccw(real(rect)), fh = H / fl, [cx, cz] = mid(R), G = R.map((a, i) => { const p = R[(i + 3) % 4], n = R[(i + 1) % 4], to = (b, l) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / w * l, (b[1] - a[1]) / w * l]; }; return { a, p: to(p, 1), n: to(n, 1) }; }), off = (g, i, j) => [g.a[0] + g.p[0] * i + g.n[0] * j, g.a[1] + g.p[1] * i + g.n[1] * j], N = 6.5, top = H + 13;
    for (let i = 0; i < 4; i++) { const g = G[i], h = G[(i + 1) % 4], A = off(g, 0, N), B = off(h, N, 0), y = (p, v) => [p[0], v, p[1]], s = [.84, 1.05, 1, .9][i], o = { fh, bay: 3.6, col: [1.15 * s, 1.02 * s, 1.0 * s], lit: .11 };
      face(y(A, 0), y(B, 0), y(B, H), y(A, H), o); const I = off(g, N, N), Bk = off(g, N, 0); face(y(Bk, 0), y(I, 0), y(I, H), y(Bk, H), { ...o, lit: .05 }); face(y(I, 0), y(A, 0), y(A, H), y(I, H), { ...o, lit: .05 });
      for (const p of [off(g, 1.4, N - 1.8), off(g, N - 1.8, 1.4)]) beam(y(p, 0), y(p, top), 2, RED);   // 모서리마다 붉은 기둥 한 쌍
      for (let v = fh * 4; v < H; v += fh * 4) { beam(y(off(g, 1.4, N - 1.8), v), y(off(g, N - 1.8, 1.4), v), .55, RED); }   // 기둥 사이 가로대
      const C = off(g, 1.4, N - 1.8), E = off(h, N - 1.8, 1.4); for (const v of [H + 1, top - 1.6]) beam(y(C, v), y(E, v), .9, RED); for (const f of [.34, .67]) { const v = H * f, m = 6; beam(y(C, v), y(E, v), .6, RED); beam(y(C, v + fh * 2), y(E, v + fh * 2), .6, RED); for (let j = 0; j < m; j++) beam(lp(y(C, v), y(E, v), j / m).map((n, k) => k === 1 && j % 2 ? n + fh * 2 : n), lp(y(C, v), y(E, v), (j + 1) / m).map((n, k) => k === 1 && !(j % 2) ? n + fh * 2 : n), .45, RED); }
      for (let j = 1; j < 5; j++) { const p = lp([...C, 0], [...E, 0], j / 5); beam([p[0], H, p[1]], [p[0], top - 1.6, p[1]], .5, RED); } }
    P.cap(G.flatMap(g => [off(g, N, 0), off(g, N, N), off(g, 0, N)]), H, [.3, .32, .36]); X.box(18, 9, 14, cx, H, cz, 'pn1', [.2, .23, .28]); K.glow(SG, cx, top + 2, cz, 16, 16, 0xff3a30, .8); };
  parc([[280, 232], [322, 179], [290, 138], [248, 191]], 318, 69); parc([[345, 181], [303, 234], [336, 275], [378, 222]], 246, 53);

  // 더현대 서울: 낮고 긴 흰 상자 지붕 위로 붉은 기둥 여덟이 솟아 케이블로 지붕을 매닮
  { const R = ccw(real([[415, -7], [300, 142], [365, 220], [480, 71]])), H = 40, y = (p, v) => [p[0], v, p[1]], l = i => Math.hypot(R[(i + 1) % 4][0] - R[i][0], R[(i + 1) % 4][1] - R[i][1]), i0 = l(0) > l(1) ? 0 : 1, A = R[i0], B = R[(i0 + 1) % 4], C = R[(i0 + 2) % 4], E = R[(i0 + 3) % 4]; for (let i = 0; i < 4; i++) face(y(R[i], 0), y(R[(i + 1) % 4], 0), y(R[(i + 1) % 4], H), y(R[i], H), { k: 'strip', fh: 5, bay: 5, col: [1.25, 1.2, 1.2], lit: .16 }); P.cap(R, H, [.46, .47, .5]);
    for (let k = 0; k < 4; k++) for (const [a, b, c, d] of [[A, B, E, C], [E, C, A, B]]) { const t = (k + .5) / 4, p = lp(a, b, t), o = lp(c, d, t), m = lp(p, o, .1), top = [m[0], H + 34, m[1]]; beam([m[0], 0, m[1]], top, 1.7, RED); beam(top, [...(v => [v[0], H + 1, v[1]])(lp(p, o, .45))], .5, RED); beam(top, [p[0], H + 1, p[1]], .5, RED); for (const s of [-.1, .1]) { const v = lp(lp(a, b, t + s), lp(c, d, t + s), .3); beam(top, [v[0], H + 1, v[1]], .35, RED); } } }

  /* ── IFC 세 동: 모서리를 비스듬히 깎아 올린 수정 바위. 아래 네모 → 위로 가며 두 모서리가 깎이고 꼭대기도 비스듬함 ── */
  const ifc = (rect, H, fl, slope, cut, o = {}) => { const R = ccw(real(rect)), [cx, cz] = mid(R), bot = [], top = [], sh = o.shrink ?? .1; R.forEach((a, i) => { const p = R[(i + 3) % 4], n = R[(i + 1) % 4], m = (b, t, s = 0) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x + (cx - x) * s, z + (cz - z) * s]; }, c0 = i % 2 ? .03 : cut * .75, c1 = i % 2 ? cut : .04; bot.push(m(p, c0), m(n, c0)); top.push(m(p, c1, sh), m(n, c1, sh)); });
    const dir = o.dir ?? 0, dx = Math.cos(dir), dz = Math.sin(dir), rr = Math.max(...top.map(p => Math.abs((p[0] - cx) * dx + (p[1] - cz) * dz))), yt = p => H - slope * (.5 - ((p[0] - cx) * dx + (p[1] - cz) * dz) / rr / 2), n = 8, t3 = top.map(p => [p[0], yt(p), p[1]]);
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, s = [1.3, .6, 1.75, .8, 1.15, .55, 1.5, .7][(i + (o.turn || 0)) % n], b0 = [bot[i][0], 0, bot[i][1]], b1 = [bot[j][0], 0, bot[j][1]]; face(b0, b1, t3[j], t3[i], { fh: H / fl, bay: 3.8, col: (o.tint || [1, 1.32, 1.6]).map(v => v * s), lit: i % 2 ? .09 : .04, warm: .35 }); beam(b0, t3[i], .35, [.34, .5, .66]); beam(t3[i], t3[j], .7, [.72, .92, 1.1]); }
    for (let i = 1; i < n - 1; i++) { X.poly([t3[0], t3[i], t3[i + 1]], 'plain', [[.2, .2], [.6, .2], [.4, .6]], [.3, .42, .55]); X.poly([t3[0], t3[i + 1], t3[i]], 'plain', [[.2, .2], [.6, .2], [.4, .6]], [.3, .42, .55]); } };
  ifc([[172, 144], [215, 93], [195, 66], [152, 118]], 184.5, 32, 32, .4, { dir: 2.6, tint: [.85, 1.35, 1.5] }); ifc([[68, 57], [103, 11], [77, -20], [42, 26]], 176, 29, 34, .42, { dir: .4, turn: 2, tint: [.8, 1.3, 1.6] }); ifc([[200, 10], [144, -35], [126, -1], [182, 44]], 284, 55, 48, .42, { dir: 2.9, turn: 1, shrink: .16, tint: [1.15, 1.55, 1.75] });
  ifc([[242, -11], [191, 53], [225, 95], [276, 30]], 199, 38, 10, .16, { dir: 1, turn: 3, shrink: .05, tint: [1.0, 1.0, 1.05] });   // 같은 단지의 호텔(콘래드 자리)

  /* ── 63빌딩: 금빛 유리. 넓은 앞뒤 면이 아래로 갈수록 휘어 벌어짐(人) ── */
  { const g0 = [[1472, -568], [1418, -610], [1398, -571], [1452, -528]].map(geo), [cx, cz] = mid(g0), d = Math.hypot(cx, cz), k = 1000 / d, ox = cx * k, oz = cz * k, R = ccw(g0), a = [(R[1][0] - R[0][0]), (R[1][1] - R[0][1])], b = [(R[2][0] - R[1][0]), (R[2][1] - R[1][1])], la = Math.hypot(...a), lb = Math.hypot(...b), U = la > lb ? a.map(v => v / la) : b.map(v => v / lb), N = [-U[1], U[0]];
    const ring = y => { const t = y / 249.6, hw = (33 - 1.5 * t) * k, hd = (14 + 8.5 * Math.pow(1 - t, 3.2)) * k; return ccw([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [ox + U[0] * hw * i + N[0] * hd * j, oz + U[1] * hw * i + N[1] * hd * j])).map(p => [p[0], y * k, p[1]]); }, Y = [0, 16, 36, 62, 98, 150, 249.6].map(ring);
    for (let r = 0; r < Y.length - 1; r++) for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, s = [1, .72][i % 2] * (.85 + r * .06); face(Y[r][i], Y[r][j], Y[r + 1][j], Y[r + 1][i], { fh: 4.1 * k, bay: 3.6 * k, col: [4.4 * s, 2.15 * s, .36 * s], lit: .14, warm: 1 }); }
    const t = Y[Y.length - 1]; for (let i = 0; i < 4; i++) { beam(t[i], t[(i + 1) % 4], .9, [1.1, .74, .26]); for (let r = 0; r < Y.length - 1; r++) beam(Y[r][i], Y[r + 1][i], .45, [.9, .56, .16]); } P.cap(t.map(p => [p[0], p[2]]), t[0][1], [.4, .3, .16]); beam([ox, t[0][1], oz], [ox, 274 * k, oz], .5, [.5, .3, .25]); K.glow(SG, ox, 274 * k, oz, 9, 9, 0xff3a30, .8); }

  /* ── LG트윈타워: 갈색 띠창 두 동, 바깥쪽으로 한 단씩 낮아짐 ── */
  { const A = real([[553, 344], [395, 262], [380, 306], [538, 388]]), c = mid(A), g0 = mid([[553, 344], [395, 262], [380, 306], [538, 388]].map(geo)), sh = p => { const v = geo(p); return [v[0] - g0[0] + c[0], v[1] - g0[1] + c[1]]; };
    const box4 = (r, h, i) => { const p = ccw(r.map(sh)); for (let m = 0; m < 4; m++) { const a = p[m], b = p[(m + 1) % 4], s = [1, .8, .95, .75][m]; face([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], { k: 'strip', fh: 4.1, bay: 3.6, col: [1.05 * s, .78 * s, .66 * s], lit: i ? .1 : .18, warm: .8 }); } P.cap(p, h, [.3, .27, .25]); };
    box4([[539, 345], [502, 315], [485, 349], [522, 378]], 144, 0); box4([[389, 302], [427, 330], [443, 297], [406, 268]], 144, 0); for (const [r, h] of [[[[519, 374], [541, 346], [545, 349], [523, 377]], 138], [[[523, 377], [545, 349], [549, 352], [527, 380]], 130], [[[527, 380], [549, 352], [554, 356], [532, 384]], 118], [[[410, 270], [389, 297], [385, 294], [406, 267]], 138], [[[406, 267], [385, 294], [381, 291], [402, 264]], 130], [[[402, 264], [381, 291], [376, 287], [397, 260]], 118]]) box4(r, h, 1); }
  // 전경련회관(남서쪽, 화면 뒤): 접힌 띠가 층마다 도는 유리 탑
  { const p = [[-397, -318], [-339, -272], [-321, -308], [-380, -353]].map(geo); P.prism(p, 0, 246, 'strip', [.8, .95, 1.1]); }

  /* ── 신한 쪽 건물이 주저앉은 밑동(길 건너 모퉁이) ── */
  { const p = ccw([[39, -118], [66, -152], [92, -130], [65, -99]].map(v => [v[0] + 6, v[1] - 6])), [cx, cz] = mid(p); for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4], m = 7; for (let j = 0; j < m; j++) { const h = 7.2 + Math.floor(q() * q() * 5) * 3.6, s = lp([...a, 0], [...b, 0], j / m), e = lp([...a, 0], [...b, 0], (j + 1) / m); face([s[0], 0, s[1]], [e[0], 0, e[1]], [e[0], h, e[1]], [s[0], h, s[1]], { fh: 3.6, col: [.9, 1, 1.1], lit: .03 }); X.box(.5, h + 1 + q() * 3, .5, s[0], 0, s[1], 'conc', [.34, .35, .37]); } } for (let k = 1; k < 4; k++) X.box(34 - k * 4, .4, 26 - k * 3, cx + k, k * 3.6, cz - k, 'conc', [.3, .31, .33], { ry: -.9, rz: k * .03 }); P.heap(cx, cz, 44, 38, 10, 40, [.7, .74, .8]); P.heap(46, -92, 26, 15, 4, 20, [.75, .78, .84]); P.heap(74, -84, 20, 14, 4.5, 16, [.75, .78, .84]); }

  // 탑 발치: 무너진 낮은 건물과 잔해, 나무(빈 땅을 메움)
  for (let i = 0; i < 70; i++) { const x = -60 + q() * 640, z = -190 - q() * 520, [a, b] = [x * CT - z * ST, x * ST + z * CT]; if (a < 92 || Math.hypot(x, z) < 180) continue; const w = 14 + q() * 26, d = 12 + q() * 18, h = 5 + q() * q() * 16; if (q() < .55) { const c = Math.cos(TH), s = Math.sin(TH), p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * w / 2 * c + j * d / 2 * s, z - i * w / 2 * s + j * d / 2 * c]); P.prism(p, 0, Math.ceil(h / 3.6) * 3.6, ['punch', 'strip', 'glass'][i % 3], [.8, .85, .95], { capCol: [.3, .31, .34] }); } else P.heap(x, z, w, d, 2 + h * .25, 8, [.6, .64, .72]); P.tree(x + w * .7, z + d * .8, 8 + q() * 4, { leaf: i % 2 ? 'ginkgo' : 'zelkova', n: 50, bare: .2 }); }

  /* ── 바닥: 길 좌표로 깔고 26도 돌림. 왼쪽 공원, 가운데 여의대로(본길 10차로), 화단, 옆길 3차로, 보도 ── */
  const fl = (...a) => { P.floor(...a).rotation.y = TH; };
  P.floor('asphalt', -1500, 1500, -1900, 340, { y: P.Y - .1, step: 150, col: [.5, .52, .56], name: 'far' });
  fl('grass', -330, 9, -420, 230, { y: P.Y - .05, step: 24, col: [.56, .54, .6], name: 'park' }); fl('granite', 9, 17, -420, 230, { name: 'walkW' }); fl('asphalt', 17, 56, -900, 230, { y: P.Y - .02, step: 20, name: 'road' }); fl('grass', 56.6, 59.4, -420, 230, { col: [.8, .9, .78], step: 20 }); fl('asphalt', 56, 72, -900, 230, { y: P.Y - .03, step: 20, name: 'side' }); fl('granite', 72, 86, -420, 230, { name: 'walkE' });
  fl('paver', -9, -4, -300, 200, { y: P.Y - .01, step: 18, name: 'path' }); fl('concrete', -44, -9, 12, 17, { y: P.Y - .01, name: 'path2' });
  const poly = (x0, z0, x1, z1, c) => P.markPoly([rd(x0, z1), rd(x1, z1), rd(x1, z0), rd(x0, z0)], c), dash = (x, z0, z1, on = 3, gap = 5, c, w = .15) => { for (let z = z0; z < z1; z += on + gap) if (q() > .1) poly(x - w / 2, z, x + w / 2, Math.min(z1, z + on), c); };
  for (const x of [20.4, 23.7, 27, 30.3, 33.6, 40.6, 43.9, 47.2, 50.5, 53.4]) dash(x, -330, 150); for (const x of [36.8, 37.3]) dash(x, -400, 150, 8, 0, P.YELLOW); for (const x of [63, 67.6]) dash(x, -330, 150); for (let x = 18; x < 55; x += 1) if (q() < .93) poly(x, -84, x + .5, -80); for (let x = 58; x < 71; x += 1) poly(x, -84, x + .5, -80);
  poly(38, -78, 55.4, -77.5); poly(17.6, -86.5, 36.4, -86); for (const [x, z, r] of [[22, 20, Math.PI], [28.6, 20, Math.PI], [35.2, 20, Math.PI], [42.2, -20, 0], [48.8, -20, 0], [28.6, -50, Math.PI], [22, -50, Math.PI], [42.2, 34, 0]]) P.arrow(...rd(x, z), TH + r);
  P.roadText('버스', ...rd(65.3, -10), 2.6, 5.4, TH); P.roadText('마포대교', ...rd(45.5, -20), 2.4, 10, TH);
  for (const x of [17, 56.3, 59.6, 72]) { const c = rd(x, -90); X.box(.3, .18, 620, c[0], 0, c[1], 'conc', [.52, .53, .55], { ry: TH }); }

  /* ── 여의도공원 숲: 소나무·느티나무. 싸움터 안은 가장자리와 흙 둔덕 위에만 ── */
  for (const o of OBJ) if (o[0] === 'grove') for (const [a, b, h, l] of [[-2.6, .6, 8, 'pine'], [.4, -.9, 9.5, 'pine'], [2.9, .8, 7, 'zelkova']]) { const c = Math.cos(o[4]), s = Math.sin(o[4]); P.tree(o[2] + a * c + b * s, o[3] - a * s + b * c, h, { y: 2, leaf: l, n: 190, bare: l === 'pine' ? 0 : .3 }); }
  for (const [x, z, h, l] of [[-62, -34, 11, 'pine'], [-60, 14, 9, 'zelkova'], [-62, 24, 10, 'pine'], [-46, -60, 11, 'pine'], [-60, -58, 12, 'pine'], [-52, -30, 9, 'zelkova'], [-61, 60, 10, 'pine'], [-36, -62, 10, 'pine'], [-5, -62, 9, 'zelkova'], [-62, 4, 9, 'pine']]) P.tree(x, z, h, { leaf: l, n: 240, bare: l === 'pine' ? 0 : .3 });
  for (let i = 0; i < 260; i++) { const a = -6 - Math.pow(q(), 1.3) * 190, b = 60 - q() * 330, [x, z] = rd(a, b); if ((x > -68 && z > -66) || z > 62) continue; const l = q() < .55 ? 'pine' : q() < .7 ? 'zelkova' : 'ginkgo'; P.tree(x, z, 8 + q() * 6, { leaf: l, n: Math.hypot(x, z) < 130 ? 120 : 56, bare: l === 'pine' ? 0 : .25 }); }
  for (let i = 0; i < 26; i++) { const z = -66 - i * 13; for (const x of [12.5, 79]) { const p = rd(x, z); P.tree(...p, 7 + q() * 2, { leaf: 'ginkgo', n: 90, bare: .3 }); } }
  P.grass(-62, -14, -56, 58, 420, [.3, .36, .16]);

  // 크기 자와 거리 불빛: 가로등(켜짐), 신호등, 정류장, 볼라드, 의자, 안내판
  for (const [x, z, s, on] of [[16, 34, 1, 1], [16, 2, 1, 0], [16, -30, 1, 1], [16, -62, 1, 1], [16, -94, 1, 1], [16, -130, 1, 1], [16, -170, 1, 1], [73, -20, -1, 1], [73, -52, -1, 0], [73, -88, -1, 1], [73, -124, -1, 1], [73, -166, -1, 1], [58, -36, -1, 1], [58, 10, -1, 0], [58, -110, -1, 1], [58, -150, -1, 1]]) P.lamp(...rd(x, z), { side: s, on });
  for (const [x, z, on] of [[-46, 6, 1], [-42, -48, 1], [-40, 48, 1], [-4, 34, 1], [-8, -34, 0]]) P.lamp(x, z, { side: 1, on, h: 5.2, col: 0xffd8a0 });
  P.signal(...rd(56.6, -79), 1); P.signal(...rd(17, -76), -1, 1); P.busStop(...rd(74, -36), -1); P.busStop(...rd(14.4, -52), 1); for (let z = -60; z < 50; z += 2.4) { const p = rd(16.4, z); P.box(.16, .9, .16, p[0], P.Y, p[1], [.42, .43, .45]); } for (const [x, z, r] of [[-12, 34, TH], [-6, -24, TH + Q], [-46, 26, .3], [-40, -48, Q], [-3, 40, 0]]) P.bench(x, z, r);
  P.roadSign(...rd(28, -78), TH, ['↑ 마포대교', '여의도공원   여의나루 →'], { w: 7, h: 2.6 }); P.roadSign(...rd(66, -64), TH, '환승센터', { col: 'green', w: 3.6, h: 1.1, y: 5.4 });
  // 환승센터: 길 가운데 섬에 이어지는 승강장(실제 자리 북쪽)
  for (const x of [40.6, 57.8]) for (let i = 0; i < 6; i++) { const [a, b] = rd(x, -98 - i * 17); X.box(3, .25, 15, a, 0, b, 'conc', [.42, .42, .44], { ry: TH }); X.box(3.6, .14, 14, a, 3.3, b, 'plain', [.3, .36, .44], { ry: TH }); for (const e of [-5, 0, 5]) { const p = rd(x, -98 - i * 17 + e); X.box(.16, 3.2, .16, p[0], .2, p[1], 'plain', [.36, .4, .46]); } L.box(.16, .08, 12, a, 3.18, b, 'plain', [.8, .95, 1.1], { ry: TH }); K.pool(SG, a, b, 9, 16, 0xbfdcff, .22, P.Y + .03); }

  // 공원 산책로 등불 웅덩이, 낙엽
  for (const [x, z] of [[-46, 6], [-42, -48], [-40, 48], [-4, 34]]) K.pool(SG, x + 1.5, z, 17, 15, 0xffc070, .34, P.Y + .03); for (let i = 0; i < 420; i++) { const x = -63 + q() * 66, z = -58 + q() * 116; X.box(.22, .02, .16, x, P.Y + .01, z, 'plain', [[.5, .34, .08], [.4, .2, .07], [.3, .28, .1]][i % 3], { ry: q() * 3 }); }
  // 전쟁 흔적: 구덩이, 잔해, 불. 유리 토막 사이에 낮게 고이는 연막
  for (const [x, z, r] of [[8, 14, 3.6], [36, -18, 3.4], [-14, 0, 3], [18, 34, 3], [46, 8, 3], [-36, 4, 3], [-4, -46, 3], [44, -58, 3.4]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[24, 11, 9, 4, .6], [36, -28, 7, 4, .6], [-30, 17, 7, 3, .5], [-62, -28, 9, 7, 1.4], [62, -34, 9, 8, 1.6], [62, 36, 8, 7, 1.1], [4, 62, 12, 5, 1], [-44, 60, 9, 4, .8], [32, -66, 12, 6, 1.3]]) P.heap(x, z, w, d, h);
  P.debris(64, 60, 260, .6); for (const [x, z, r, f] of [[22, -72, .2], [32, -96, .1, 1], [46, -92, 3.3], [27, -118, 0], [51, -128, 3.1], [24, -150, .2], [48, -170, 3, 1], [65, -74, .1], [64, -132, .1]]) { const p = rd(x, z); P.wreck(p[0], p[1], TH + r + Q, f, [[.4, .4, .42], [.5, .24, .18], [.36, .42, .5], [.62, .6, .56]][Math.abs(z) % 4]); }
  for (const [x, y, z, s] of [[33, .8, -28, 2], [15, .6, 9, 1.8], [-30, .6, 16, 1.7], [44.4, 1.2, 8.3, 1.8], [62, 1.4, -34, 2.4], [-62, 1.2, -28, 2], [70, 8, -112, 5]]) P.fire(x, y, z, s);
  const t1 = mid(real([[280, 232], [322, 179], [290, 138], [248, 191]])), i1 = mid(real([[172, 144], [215, 93], [195, 66], [152, 118]])); P.fire(i1[0] - 14, 120, i1[1] + 26, 12);
  for (const a of [[70, 10, -114, 7, 70, 12], [33, 2, -28, 2, 18, 6], [i1[0] - 14, 124, i1[1] + 24, 18, 120, 9], [t1[0] - 180, 10, t1[1] + 100, 22, 150, 8]]) P.smoke(...a);
  for (const [x, z] of [[34, 14], [20, -34], [-14, 16], [40, -46], [-40, -26]]) P.smoke(x, .4, z, 4, 6, 8);
  P.ad('kkachi', 1, 'board', 1, 11, 6.2, 80, 22, -34, -Q + .5); P.ad('dokkaebi', 2, 'wide', 1, 12, 3, ...(p => [p[0], 6, p[1]])(rd(82, -70)), TH - .6);
  await P.finish();
}
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-42, 16], B: [47, -32] } }, sides: [], covers, cam: { el: [10.5, 14], lift: [.32, .34] },
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 },
  weather: { sky: { top: 0x0a1228, mid: 0x1a2a50, horizon: 0x4a4a68, ground: 0x0a0c10, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .2, stars: .4, clouds: .4, cloudColor: 0x26304a },
    env: { background: 0x1c2740, fog: { color: 0x26304c, near: 120, far: 2600, backdropFar: 2600 }, lighting: { key: { c: 0xffffff, i: 1, dir: [-4, 12, 8] }, fill: { c: 0xffffff, i: 1, dir: [4, 6, -8] }, amb: { c: 0xffffff, i: 1 } } } },
  license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 산 높이: AWS Terrain Tiles(SRTM, USGS 제공)', builders, build,
};
