// 서울 5번 칸 "종지기의 호수" 전장: 잠실 석촌호수 서호 남쪽 물가(한낮). 칸 조건은 docs/stages/0-cells.md
// 자리: 전장 가운데 = 동경 127.100327, 북위 37.507283. 지도를 8도 돌려(--rot -8) 북쪽 화면에 놀이섬(왼쪽)과 초고층 탑(오른쪽)이 같이 들어오게 함. 건물끼리의 자리는 그대로
//   둘레 건물·물가·길·탑 윤곽은 실제 지도(seoul-jamsil.json). 다시 굽기: python3 -I tools/maps/place-data.py --lon 127.100327 --lat 37.507283 --rot -8 --r 880 --south 230 --dem 6500 --step 130 … 뒤에
//   같은 지도의 물 자료로 호수·섬·길의 모양(g), 물가 선(shore·old), 나무 자리(trees)를 덧붙였음
// 치수(실측 = 자료에서 찾음, 추정 = 못 찾아 사진 기억과 비율로 맞춤)
//   초고층 탑: 높이 555m·123층·랜턴(107~123층) 120m = 실측(skyscrapercenter.com, 위키백과). 바닥 한 변 70m, 네 귀 홈 1m→10m, 42층 위부터 좁아짐 = 실측(enr.com). 바닥 윤곽·자리(전장에서 616m)는 지도 그대로
//     꼭대기 폭(바닥의 약 42%)과 곡선의 중간값, 벌어진 틈의 각도는 추정. 틈은 실제로 서북서·동남동을 봐서 여기서는 옆모습만 보임 → 탑만 돌려(TURN) 갈라진 꼭대기가 보이게 함. 616m에서는 꼭대기가 화면 밖이라 같은 방향으로 FAR배 멀리 세움(크기는 실제 그대로)
//   호수: 둘레 약 2.5km = 실측(서울시 내 손안에 서울), 윤곽은 지도. 낙하 탑 70m, 물길 열차 21m = 실측(itwiki). 섬의 성(높이 38m)과 레일 모양은 추정이고, 비슷한 새 모양으로 지음
// 지어낸 것: 침공군이 호수 남쪽을 흙으로 메운 둔치와, 그 가운데 남은 웅덩이(엄폐물 pool). 기체는 물에 못 들어가고 탄은 물 위를 지나감 → 북쪽 둑길과 남쪽 산책로, 물가를 도는 길 두 갈래
import { makePlaceKit } from '../kit/place-kit.js';
import station from '../seoul-real/place-station.js';
const Q = Math.PI / 2, V = import.meta.url, TURN = 1.3, FAR = 3, ROAD = .57;   // ROAD: 석촌호수로가 비스듬한 각도
// 부서지는 낮은 건물: [x, z, 가로 칸, 세로 칸, 위층 수, 무늬, 손상] (한 칸 3.2m, 높이 4 + 3.2×위층. 1~2층은 4족이 오름)
const BLD = [[-52, 36, 4, 5, 1, 3, 1], [53, -24, 4, 4, 2, 1, 0], [53, 47, 4, 4, 1, 4, 1]];
const BUS = [11.2, 3.4, 2.7], JER = [8, 1.8, 2.2], CAR = [4.4, 1.6, 2], TWR = [3.4, 13, 3.4], BOX = [6.5, 2.6, 2.6], POOL = [-16, -18, 36, 20];
const OBJ = [
  ['citybus', '멈춰 선 버스', 21.8, 39.6, ROAD, BUS, 220, .85], ['citybus', '멈춰 선 버스', 43.4, 13.6, ROAD + .2, BUS, 220, .85],
  ['rail', '날아온 레일 토막', 8, -17, 0, [12, 6, 8], 9999, .8, false], ['pergola', '산책로 쉼터', 2.4, 50, 0, [9, 3.4, 5], 150, .5], ['pergola', '산책로 쉼터', 21, -0, 0, [9, 3.4, 5], 150, .5],
  ['planter', '벚나무 화단', -31.9, 13.4, 0, [9, 2.4, 6], 9999, .5, false], ['planter', '벚나무 화단', 7, 3.7, 0, [9, 2.4, 6], 9999, .5, false],
  ['lattice', '붉은 감시탑', -48.6, -51.5, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', 32.9, -52.1, 0, TWR, 150, .4], ['lattice', '붉은 감시탑', -17.1, 26.9, 0, TWR, 150, .4],
  ['container', '점령군 컨테이너', -31.8, -56.8, .12, BOX, 300, 1], ['container', '점령군 컨테이너', 1.2, -51.2, -.1, BOX, 300, 1], ['container', '점령군 컨테이너', 35, -23, Q, BOX, 300, 1],
  ['jersey', '콘크리트 방호벽', -15.4, -52.5, 0, JER, 80, .3], ['jersey', '콘크리트 방호벽', 17.7, -53, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -49.2, -15.8, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 16.2, 37.3, .1, JER, 80, .3], ['jersey', '콘크리트 방호벽', -31, 30, Q, JER, 80, .3], ['jersey', '콘크리트 방호벽', 30, 53, 0, JER, 80, .3],
  ['car', '버려진 승용차', 8.5, 53.3, .7, CAR, 80, .45], ['car', '불탄 승용차', 58.1, 5.4, .6, CAR, 80, .45], ['van', '버려진 승합차', -61.4, 5.6, 1.2, [4, 2.4, 2.2], 80, .45], ['crates', '점령군 물자 상자', -58, -30, .2, [4, 1.8, 2], 80, .45],
  // 웅덩이는 맨 끝에: 사선을 볼 때 앞의 엄폐물이 먼저 잡히게. 탄을 막지 않음(block 0)
  ['pool', '메우다 만 호수', POOL[0], POOL[1], 0, [POOL[2], .3, POOL[3]], 9999, 0, false],
];
const covers = () => OBJ.map(([type, name, x, z, rotY, size, hp, block, destructible = true], i) => ({ id: type + (i + 1), type, name, pos: [x, 0, z], rotY, size, hp, block, destructible }));
const city = BLD.map(([x, z, nx, nz, floors, style, hurt], i) => [Math.abs(x) - nx * 1.6, z, nx, nz, floors, { side: x < 0 ? -1 : 1, fix: floors, style, seed: 83 + i * 7, hurt }]);
const STONE = [.6, .58, .53], WOOD = [.5, .34, .2], RAILC = [.86, .5, .12];

function builders(ctx) { const { K, WC } = ctx; return { ...station.builders(ctx),
  // 웅덩이 가: 돌축대와 무너져 내린 흙, 모서리는 돌무더기로 둥글게(물은 build의 P.water 한 장)
  pool(g, c, st, rr) { const [w, , d] = c.size, G = new WC.Geo();
    for (const [L, a, b, ry] of [[w, 0, d / 2, 0], [w, 0, -d / 2, 0], [d, w / 2, 0, Q], [d, -w / 2, 0, Q]]) for (let i = 0, n = Math.round(L / 1.5); i < n; i++) { const t = (i + .5) / n * L - L / 2, k = .8 + rr() * .3, o = (rr() - .5) * .3; G.box(1.46, 1.1 + rr() * .25, .8, a + (ry ? o : t), -.9, b + (ry ? t : o), 'plain', STONE.map(v => v * k), { ry: ry + (rr() - .5) * .16 }); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) for (let i = 0; i < 26; i++) { const u = rr() * 5, v = rr() * (5 - u); G.chunk(.5 + rr() * .7, x * (w / 2 - u), -.8 + rr() * .4, z * (d / 2 - v), rr, STONE.map(q => q * (.6 + rr() * .4))); }
    for (let i = 0; i < 90; i++) { const s = rr() < .5 ? 1 : -1, x = (rr() - .5) * (w - 6), h = .8 + rr() * 1.1; G.box(.05, h, .05, x, -.6, s * (d / 2 - .9 - rr() * 1.2), 'plain', [.55, .47, .24], { rz: (rr() - .5) * .4, rx: (rr() - .5) * .3 }); }
    g.add(G.mesh(WC.wallM)); },
  // 섬의 놀이기구에서 떨어져 나온 레일 한 토막과 받침 기둥
  rail(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), dk = [.2, .24, .3]; K.blob(g, 0, 0, w + 1, d + 1, .45);
    const at = t => [(t - .5) * w * .98, .4 + Math.sin(t * Math.PI) * (h - 1.2), Math.sin(t * 5) * d * .16]; for (let i = 0; i < 16; i++) { const a = at(i / 16), b = at((i + 1) / 16), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), rz = Math.atan2(b[1] - a[1], b[0] - a[0]), ry = -Math.atan2(b[2] - a[2], b[0] - a[0]), m = a.map((v, k) => (v + b[k]) / 2); for (const s of [-.75, .75]) G.box(l + .1, .24, .24, m[0], m[1], m[2] + s, 'plain', RAILC, { rz, ry }); G.box(.16, .16, 1.7, m[0], m[1] - .12, m[2], 'plain', dk, { ry }); G.box(l + .1, .42, .42, m[0], m[1] - .7, m[2], 'plain', dk, { rz, ry }); }
    for (const [x, z, a] of [[-2.6, -1.2, .16], [1.8, 1.6, -.2], [3.6, -1.6, .5]]) { G.box(.42, h * .86, .42, x, 0, z, 'plain', [.78, .8, .8], { rz: a }); G.box(1.3, .3, 1.3, x, 0, z, 'conc', STONE); } G.box(5, .4, .4, -1, .5, d * .36, 'plain', [.78, .8, .8], { ry: .3, rz: .12 }); G.box(4.4, 1.5, 1.7, -3, .15, 2.6, 'plain', [.16, .42, .52], { ry: .5, rz: .2 }); G.box(3.6, .6, 1.2, -3, 1.4, 2.6, 'plain', [.12, .12, .14], { ry: .5, rz: .2 });
    for (let i = 0; i < 26; i++) G.chunk(.2 + rr() * .5, (rr() - .5) * w, 0, (rr() - .5) * d, rr, STONE); g.add(G.mesh(WC.wallM)); },
  // 산책로의 나무 쉼터(지붕 3m, 의자 .45m)
  pergola(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(), k = st ? .7 : 1, wd = WOOD.map(v => v * k); K.blob(g, 0, 0, w + .8, d + .8, .4); G.box(w, .16, d, 0, 0, 0, 'plain', [.42, .3, .2]); if (st === 3) { for (let i = 0; i < 16; i++) G.box(2 + rr() * 3, .14, .14, (rr() - .5) * w * .7, .2 + rr() * .5, (rr() - .5) * d * .8, 'plain', wd, { ry: rr() * 3, rz: (rr() - .5) * .3 }); g.add(G.mesh(WC.wallM)); return; }
    for (const x of [-1, -.33, .33, 1]) for (const z of [-1, 1]) if (!(st === 2 && x > .9)) G.box(.24, h - .4, .24, x * (w / 2 - .3), .1, z * (d / 2 - .3), 'plain', wd, { rz: st * .02 }); for (const z of [-1, 1]) G.box(w, .28, .18, 0, h - .4, z * (d / 2 - .3), 'plain', wd, { rz: st === 2 ? -.08 : 0 }); for (let i = 0; i < 15; i++) if (rr() > st * .25) G.box(.12, .22, d + .5, (i / 14 - .5) * (w - .3), h - .16, 0, 'plain', wd.map(v => v * (.9 + rr() * .3)), { rz: st === 2 ? -.08 : 0 });
    for (const z of [-1, 1]) { G.box(w * .7, .08, .5, 0, .42, z * (d / 2 - .8), 'plain', [.6, .42, .26]); for (const x of [-2.4, 0, 2.4]) G.box(.1, .42, .4, x, 0, z * (d / 2 - .8), 'plain', [.2, .2, .22]); } g.add(G.mesh(WC.wallM)); },
  // 벚나무 화단: 둘레에 앉는 돌턱
  planter(g, c, st, rr) { const [w, h, d] = c.size, G = new WC.Geo(); K.blob(g, 0, 0, w + 1.2, d + 1.2, .4); G.box(w, h - .4, d, 0, 0, 0, 'conc', STONE); G.box(w + .4, .4, d + .4, 0, h - .4, 0, 'conc', STONE.map(v => v * 1.14)); G.box(w - .8, .1, d - .8, 0, h, 0, 'plain', [.28, .22, .13]); G.box(w + 1.2, .45, .6, 0, 0, d / 2 + .6, 'plain', WOOD); for (let i = 0; i < 40; i++) G.box(.06, .4 + rr() * .6, .06, (rr() - .5) * (w - 1.2), h, (rr() - .5) * (d - 1.2), 'plain', [.42, .4, .18], { rz: (rr() - .5) * .8 }); for (let i = 0; i < 9; i++) G.chunk(.2 + rr() * .4, (rr() - .5) * (w + 3), 0, -d / 2 - rr(), rr, STONE); g.add(G.mesh(WC.wallM)); } }; }

async function build(ctx) {
  const D = await (await fetch(new URL('./seoul-jamsil.json', V))).json(), P = makePlaceKit(ctx, { seed: 505, look: [.98, .98, .98], gnd: [.66, .65, .61], war: .4, dmg: .2, lit: 0, leafK: 1.05, sun: [-.5, .6] }), { X, q, Y } = P, W = -.55;
  const rot = (p, a) => p.map(([x, z]) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)]);
  P.towers(D.near, { skip: (x, z, b) => (x > -68 && x < 68 && z > -66 && z < 66) || (z > 40 && Math.abs(x) < 120 && b.h > 9) || (z > 62 && b.h > 14 && Math.abs(x) < 170) }); await ctx.br();
  P.hills(D.dem, { near: 900, haze: 0xc3d3da, haze0: .1, far: 11000, col: [.27, .34, .2], rock: [.6, .58, .52], rockAt: 260 });

  /* ── 바닥과 물 ── */
  P.water({ x0: -260, x1: 460, z0: -760, z1: 60, y: W, deep: 0x1f4340, mid: 0x3c6a62, sky: 0x8fb6c6, sun: [-.35, .5, -1], glint: 0xfff4d8, glintK: .1 });
  for (const p of D.g.city) P.pad('paver', p, { y: Y - .06, col: [.86, .9, .96] }); for (const p of D.g.park) P.pad('grass', p, { y: Y - .045, col: [1.02, .84, .66] }); for (const p of D.g.road) P.pad('asphalt', p, { y: Y - .02 });
  for (const p of D.g.walk) P.pad('paver', p, { y: Y + .01, col: [1, .82, .72] }); for (const p of D.g.fill) P.pad('dirt', p, { y: Y, col: [.74, .84, .96] }); for (const p of D.g.isle) P.pad('paver', p, { y: Y + .5, col: [1, .96, .9] });
  P.floor('concrete', -900, -250, -760, 240, { y: Y - .08, step: 90, tile: 14, col: .75 }); P.floor('concrete', 440, 900, -760, 240, { y: Y - .08, step: 90, tile: 14, col: .75 }); P.floor('concrete', -900, 900, -1500, -760, { y: Y - .08, step: 120, tile: 14, col: .75 });
  // 석촌호수로: 차선(비스듬함)
  { const c = Math.cos(ROAD), s = Math.sin(ROAD), at = (t, o) => [37.4 + t * c + o * s, 29.2 - t * s + o * c], seg = (t0, t1, o, w, col) => P.markPoly([at(t0, o - w / 2), at(t1, o - w / 2), at(t1, o + w / 2), at(t0, o + w / 2)], col); for (let t = -100; t < 90; t += 8) { for (const o of [-3.4, 3.4]) if (q() > .12) seg(t, t + 3, o, .15); for (const o of [-.2, .2]) seg(t, t + 7.9, o, .14, P.YELLOW); } for (let i = 0; i < 13; i++) seg(-31, -27, -6.2 + i, .5); }
  // 물가: 돌축대와 난간. 메운 자리에는 옛 물가 돌이 줄로 남음
  const along = (L, st, fn) => { for (const l of L) for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]], w = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(w / st)), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const t = (k + .5) / n; fn(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, ry, w / n); } } };
  along(D.shore, 3, (x, z, ry, w) => { const k = .85 + q() * .25; X.box(w + .05, 1.35, .9, x, -1, z, 'plain', STONE.map(v => v * k), { ry }); if (z > -300) { X.box(.1, 1.1, .1, x, .3, z, 'plain', [.24, .26, .28], { ry }); X.box(w, .08, .1, x, 1.36, z, 'plain', WOOD, { ry }); X.box(w, .05, .05, x, .85, z, 'plain', [.24, .26, .28], { ry }); } });
  along(D.old, 1.6, (x, z, ry, w) => { if (q() < .72) X.box(w - .1, .3 + q() * .2, .8, x, 0, z, 'plain', STONE.map(v => v * (.8 + q() * .3)), { ry: ry + (q() - .5) * .2 }); });
  for (const p of D.g.isle) along([[...p, p[0]]], 5, (x, z, ry, w) => X.box(w + .05, 1.7, .6, x, -1, z, 'plain', STONE.map(v => v * (.85 + q() * .2)), { ry }));
  for (const p of D.g.fill) along([[...p, p[0]]], 2.4, (x, z) => { if (x < -66 || z < -58) for (let k = 0; k < 2; k++) X.chunk(.7 + q() * .9, x + (q() - .5) * 2, -1 + q() * .5, z + (q() - .5) * 2, q, [.5 + q() * .12, .45 + q() * .1, .4 + q() * .08]); });

  /* ── 초고층 탑: 바닥 윤곽은 지도, 층마다 줄어드는 곡선. 두 귀의 홈이 위로 갈수록 벌어지고 랜턴(435m 위)에서 둘로 갈라짐 ── */
  { const [tx, tz] = D.towerAt.map(v => v * FAR), foot = D.tower, a0 = Math.atan2(11.5, 45), rad = a => { let r = 0; for (let i = 0; i < foot.length; i++) { const [x0, z0] = foot[i], [x1, z1] = foot[(i + 1) % foot.length], dx = x1 - x0, dz = z1 - z0, c = Math.cos(a), s = Math.sin(a), k = c * dz - s * dx; if (Math.abs(k) < 1e-6) continue; const t = (x0 * dz - z0 * dx) / k, u = Math.abs(dx) > Math.abs(dz) ? (t * c - x0) / dx : (t * s - z0) / dz; if (t > 0 && u >= -.001 && u <= 1.001) r = Math.max(r, t); } return r || 40; };
    const F = [[0, 1], [60, .992], [120, .965], [190, .92], [250, .88], [310, .815], [370, .745], [435, .65], [475, .585], [515, .515], [540, .465], [555, .425]], N = 13, M = P.bufs();
    // 은빛 유리와 흰 세로살, 층 띠(4.5m). 벽 무늬 한 장에 8층 × 4칸
    const tex = ctx.K.canvasTex(256, 512, g => { const r = ctx.K.rnd(12); for (let f = 0; f < 8; f++) for (let c = 0; c < 4; c++) { const x = c * 64, y = f * 64, v = r(); g.fillStyle = `rgb(${134 + v * 26 | 0},${160 + v * 24 | 0},${178 + v * 22 | 0})`; g.fillRect(x, y, 64, 64); g.fillStyle = 'rgba(70,96,116,.55)'; g.fillRect(x, y + 48, 64, 16); g.fillStyle = 'rgba(236,244,248,.5)'; g.fillRect(x, y + 45, 64, 4); g.fillStyle = '#eef2f2'; g.fillRect(x, y, 9, 64); g.fillStyle = 'rgba(40,60,76,.45)'; g.fillRect(x + 9, y, 5, 64); } }, { linear: true, repeat: true });
    for (const side of [0, 1]) { const rings = F.map(([y, f]) => { const g = y / 555, hw = (.5 + 4.6 * g * g + (y > 435 ? (y - 435) / 120 * 5.4 : 0)) / (45 * f), dep = 1 - .035 - .16 * g, out = []; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = a0 + side * Math.PI + hw + u * (Math.PI - 2 * hw), r = rad(a) * f; out.push([Math.cos(a) * r, Math.sin(a) * r]); }
        // 안쪽 면: 랜턴부터는 가운데가 비어 하늘이 보임
        const open = y > 435 ? (y - 435) / 120 * 9 + 1.5 : 0, ax = [Math.cos(a0 + side * Math.PI + Q), Math.sin(a0 + side * Math.PI + Q)], b = out[N - 1], e = out[0]; for (const p of [b, e]) { const m = [p[0] * dep * (y > 435 ? .8 : 1), p[1] * dep * (y > 435 ? .8 : 1)], d = m[0] * ax[0] + m[1] * ax[1]; out.push([m[0] + ax[0] * (open - d), m[1] + ax[1] * (open - d)]); }
        return [y, rot(out, TURN).map(([x, z]) => [tx + x, tz + z]).reverse()]; });
      for (let k = 0; k < rings.length - 1; k++) { const [y0, A] = rings[k], [y1, B] = rings[k + 1], n = A.length; let u = 0; for (let i = 0; i < n; i++) { const j = (i + 1) % n, w = Math.max(1, Math.round(Math.hypot(rings[0][1][j][0] - rings[0][1][i][0], rings[0][1][j][1] - rings[0][1][i][1]) / 3)) / 4, nx = -(A[j][1] - A[i][1]), nz = A[j][0] - A[i][0], l = Math.hypot(nx, nz) || 1, li = .8 + .3 * Math.max(-.6, (-nx * .55 + nz * .6) / l), c = i === 1 ? [.3, .36, .42] : i === 0 || i === n - 1 || i === 2 && 0 ? [li * .62, li * .66, li * .7] : [li, li * 1.01, li * 1.03]; P.quad(M, [A[i][0], y0, A[i][1]], [A[j][0], y0, A[j][1]], [B[j][0], y1, B[j][1]], [B[i][0], y1, B[i][1]], u, y0 / 36, u + w, y1 / 36, c); u += w; } }
      if (side) { const m = P.mesh(M, P.tone(tex, [.74, .8, .86], { side: ctx.THREE.DoubleSide, fog: false })); m.name = 'tower'; ctx.groups.buildings.add(m); }
      // 귀를 따라 흐르는 흰 테
      for (const e of [0, 2, N, N + 1]) if (e >= 2 && e <= N + 1) P.tube(rings.map(([y, p]) => [p[Math.min(e, N + 1)][0], y, p[Math.min(e, N + 1)][1]]), .9, [.95, .96, .95], 4);
      P.tube(rings[F.length - 1][1].slice(2).map(([x, z]) => [x, 555, z]), .8, [.95, .96, .95], 4); }
    // 랜턴 속 전망층(500m까지)과 저층부 처마
    P.prism(rot(P.ngon(0, 0, 13, 12), 0).map(([x, z]) => [tx + x, tz + z]), 430, 500, 'glass', [.9, .95, 1]); P.prism(rot(foot, TURN).map(([x, z]) => [tx + x * 1.12, tz + z * 1.12]), 0, 14, 'fin', [1.1, 1.12, 1.14]);
    for (const [y, a, r, h] of [[300, 1.1, 34, 26], [405, 2, 28, 18], [182, 1.9, 40, 16]]) for (let i = 0; i < 16; i++) { const b = a + (q() - .5) * .5, s = 3 + q() * 7; X.box(s, s * .8, 2, tx + Math.cos(b) * r, y + (q() - .5) * h, tz + Math.sin(b) * r, 'plain', [.09, .09, .1], { ry: Q - b }); }
    P.smoke(tx + 26, 312, tz + 26, 13, 190, 9); P.smoke(tx + 8, 492, tz + 6, 8, 120, 7); }
  await ctx.br();

  /* ── 놀이섬: 뾰족탑 성, 레일, 낙하 탑, 도는 원반 ── */
  const cone = (x, y, z, r, h, c, n = 10) => X.cyl(r, .05, h, x, y, z, c, n), IV = [.9, .86, .76], IV2 = [.8, .74, .64], RF = [.14, .4, .52], RF2 = [.72, .3, .24], GD = [.86, .66, .22];
  { const x = -55, z = -171, y = .5, spire = (a, b, r, h, rh, c = RF) => { X.cyl(r, r * .94, h, x + a, y, z + b, IV, 12); X.cyl(r * 1.22, r * 1.22, 1.1, x + a, y + h - .6, z + b, IV2, 12); cone(x + a, y + h + .5, z + b, r * 1.32, rh, c, 12); X.box(.16, 2.4, .16, x + a, y + h + rh, z + b, 'plain', GD); X.box(1.3, .7, .06, x + a + .7, y + h + rh + 1.6, z + b, 'plain', RF2); for (let k = 0; k < 3; k++) for (const t of [-.5, .5]) if (h > 7 + k * 4.4) X.box(.8, 1.7, .2, x + a + Math.sin(t) * r, y + 3.4 + k * 4.4, z + b + Math.cos(t) * r, 'plain', [.16, .2, .28], { ry: t }); };
    X.box(30, 6.5, 18, x, y, z, 'plain', IV); for (let i = 0; i < 15; i++) X.box(1.1, 1.1, 1, x - 14.4 + i * 2.06, y + 6.5, z + 8.6, 'plain', IV2); X.box(18, 13, 12, x, y, z - 1, 'plain', IV); X.box(18.8, .8, 12.8, x, y + 12.6, z - 1, 'plain', IV2); X.box(10, 19, 9, x, y, z - 2, 'plain', IV);
    for (const [w, h, d, yy] of [[10.6, 7.5, 9.6, 19]]) { const b = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]].map(([a, c]) => [x + a, y + yy, z - 2 + c]), t = [x, y + yy + h, z - 2]; for (let i = 0; i < 4; i++) X.poly([b[i], b[(i + 1) % 4], t], 'plain', [[0, 0], [1, 0], [.5, 1]], RF.map(v => v * (1 - i * .12))); }
    for (const [a, b, r, h, rh, c] of [[-15, 9, 2.7, 10, 7.5], [15, 9, 2.7, 10, 7.5], [-15, -9, 2.5, 11, 7], [15, -9, 2.5, 11, 7], [-8.6, 4.6, 1.9, 17, 7.5, RF2], [8.6, 4.6, 1.9, 17, 7.5, RF2], [-4.4, -5, 1.7, 23, 8], [4.8, -3, 2.1, 26, 9.6], [0, -7, 1.4, 21, 7, RF2]]) spire(a, b, r, h, rh, c);
    X.box(5.6, 5, .5, x, y, z + 9.1, 'plain', IV2); X.box(3.8, 4.2, .3, x, y, z + 9.4, 'plain', [.2, .14, .1]); X.cyl(1.5, 1.5, .3, x, y + 14.6, z + 2.6, [.95, .93, .86], 14, { rx: Q }); for (const k of [-3, 3]) X.box(1.2, 2.6, .2, x + k, y + 9, z + 5.1, 'plain', [.16, .2, .28]);
    P.crater(x + 20, z + 22, 3); P.smoke(x + 13, 12, z - 6, 3.4, 46, 8); }
  // 섬의 작은 건물: 지도 윤곽 그대로, 놀이공원다운 옅은 색 벽과 색 지붕
  { const wc = [[1, .82, .7], [.82, .96, 1], [1, .95, .74], [.95, .8, .88]], rc = [RF2, RF, [.3, .5, .3], [.76, .54, .2]]; D.park.forEach(([p, h], i) => { const cx = p.reduce((a, v) => a + v[0], 0) / p.length, cz = p.reduce((a, v) => a + v[1], 0) / p.length; if (Math.hypot(cx + 55, cz + 171) < 26 || p.length < 3) return; P.prism(p, .5, h, 'stone', wc[i % 4].map(v => v * 1.05), { fh: 3.4, cap: false }); P.cap(p, h, rc[i % 4]); const r = Math.min(7, Math.sqrt(Math.abs(p.reduce((a, v, k) => { const n = p[(k + 1) % p.length]; return a + v[0] * n[1] - n[0] * v[1]; }, 0)) / 2) * .4); if (r > 2) cone(cx, h, cz, r, r * .9, rc[i % 4], 8); }); }
  // 레일: 섬 남쪽 물가를 도는 물길 열차(가장 높은 곳 21m)
  { const K0 = [[-128, 6, -150], [-112, 21, -132], [-92, 20, -112], [-76, 5, -98], [-58, 14, -96], [-42, 18, -106], [-26, 7, -114], [-8, 12, -122], [6, 19, -140], [20, 13, -160], [30, 5, -178], [24, 11, -200], [8, 16, -212], [-10, 8, -204], [-22, 5, -186], [-24, 12, -160], [-40, 15, -128], [-66, 9, -118], [-94, 6, -134], [-116, 5, -156]], n = K0.length, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), pts = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) pts.push([0, 1, 2].map(m => cr(K0[(i + n - 1) % n][m], K0[i][m], K0[(i + 1) % n][m], K0[(i + 2) % n][m], k / 7))); pts.push(pts[0]);
    const cut = [36, 41], L = pts.map((p, i) => { const e = pts[Math.min(i + 1, pts.length - 1)], b = pts[Math.max(0, i - 1)], d = [e[0] - b[0], e[2] - b[2]], l = Math.hypot(...d) || 1; return [-d[1] / l, d[0] / l]; }); for (const [a, b] of [[0, cut[0]], [cut[1], pts.length]]) { for (const s of [-.9, .9]) P.tube(pts.slice(a, b).map((p, i) => [p[0] + L[a + i][0] * s, p[1], p[2] + L[a + i][1] * s]), .2, RAILC, 4); P.tube(pts.slice(a, b).map(p => [p[0], p[1] - .8, p[2]]), .34, [.2, .3, .4], 5); for (let i = a; i < b; i += 1) X.box(.2, .2, 2.1, pts[i][0], pts[i][1] - .2, pts[i][2], 'plain', [.2, .3, .4], { ry: Math.atan2(L[i][0], L[i][1]) }); }
    for (let i = 0; i < pts.length; i += 4) if (i < cut[0] || i >= cut[1]) { const p = pts[i]; X.cyl(.34, .28, p[1] - .2, p[0], -.6, p[2], [.82, .84, .84], 6); if (p[1] > 11) for (const s of [-1, 1]) P.tube([[p[0] + L[i][0] * s * 4, 0, p[2] + L[i][1] * s * 4], [p[0], p[1] - 2, p[2]]], .2, [.82, .84, .84], 5); } }
  // 낙하 탑 70m, 도는 원반
  { const x = 14, z = -232, c = [.88, .88, .86]; for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]]) X.box(.6, 66, .6, x + a, .5, z + b, 'plain', c); for (let i = 0; i < 16; i++) { X.box(3.4, .35, 3.4, x, 3 + i * 4, z, 'plain', i % 2 ? RF2 : c); for (const s of [-1, 1]) X.box(.24, 5, .24, x, 3 + i * 4, z + s * 1.5, 'plain', c, { rz: i % 2 ? .66 : -.66 }); } X.cyl(4.4, 4.4, 1.4, x, 43, z, [.2, .4, .5], 14); X.cyl(5.2, 4.6, .7, x, 42.3, z, GD, 14); X.cyl(3.6, 1.2, 3.5, x, 66.5, z, RF2, 10); X.box(.2, 4, .2, x, 70, z, 'plain', c);
    const u = 36, v = -190; for (const s of [-1, 1]) for (const t of [-1, 1]) P.tube([[u + s * 9, 0, v + t * 4], [u + s * 1.6, 20, v]], .5, [.86, .5, .12], 6); X.cyl(1.2, 1.2, 4, u, 19, v, GD, 10); P.tube([[u, 20, v], [u + 8, 7, v]], .45, c, 6); P.tube(P.ngon(0, 0, 4.6, 16).concat([[4.6, 0]]).map(([a, b]) => [u + 8 + a * .85, 7 - a * -.52, v + b]), .6, RF, 6); }
  // 큰 유리 지붕(실내 놀이공원): 둥근 유리 둘
  for (const [x, z, L, R, a] of [[-190, -400, 130, 26, .42], [-270, -372, 90, 22, .42]]) { const c = Math.cos(a), s = Math.sin(a), at = (u, t) => [x + u * c + Math.cos(t) * R * s, 17 + Math.sin(t) * R * .72, z - u * s + Math.cos(t) * R * c]; for (let i = 0; i < 10; i++) { const u0 = (i / 10 - .5) * L, u1 = ((i + 1) / 10 - .5) * L; for (let k = 0; k < 8; k++) { const t0 = k / 8 * Math.PI, t1 = (k + 1) / 8 * Math.PI; X.quad(at(u0, t0), at(u1, t0), at(u1, t1), at(u0, t1), 'plain', [0, 0, .3, .3], [.4 + (i + k) % 2 * .07, .56, .62]); } P.tube(Array.from({ length: 9 }, (_, k) => at(u0, k / 8 * Math.PI)), .5, [.9, .92, .92], 4); } }
  await ctx.br();

  /* ── 벚나무 산책로(잎이 붉게 물들어 지는 때)와 물가 소품 ── */
  let nT = 0; for (const [x, z] of D.trees) { const d = Math.hypot(x, z); if (d > 460 || (z > -30 && x > 56 && x < 90) || (z > 50 && Math.abs(x) < 80)) continue; nT++; const n = d < 120 ? 200 : d < 240 ? 90 : 36; if (d > 240 && q() < .3) continue; P.tree(x, z, 7 + q() * 3, { leaf: q() < .72 ? 'maple' : 'zelkova', n, bare: .3 }); }
  for (const [x, z, h] of [[-32, 13, 6.5], [2, 12, 6.5]]) for (const k of [-2.4, 2.4]) P.tree(x + k, z, h, { leaf: 'maple', n: 380, bare: .88, y: 2.4 });
  for (const [x, z] of [[-68, 20], [-69, 44], [66, -44]]) P.tree(x, z, 8.5, { leaf: 'maple', n: 380, bare: .35 });
  for (let i = 0; i < 26; i++) { const x = -120 + i * 6 + q() * 4, z = -200 - q() * 60; if (Math.hypot(x + 55, z + 171) > 26 && x < 30) P.tree(x, z, 6 + q() * 4, { leaf: q() < .5 ? 'pine' : 'zelkova', n: 80, bare: 0, y: .6 }); } P.grass(-64, 60, 40, 60, 160);
  for (const [x, z, r] of [[-20, 38, .5], [-44, 20, .5], [14, 20, .5], [34, 5, .5], [38, -8, .5], [-8, 55, 0]]) P.bench(x, z, r); for (const [x, z] of [[-42, 26], [-22, 16], [-4, 22], [18, 14], [32, -8], [58, 16], [-20, 56]]) P.lamp(x, z, { h: 5, side: q() < .5 ? 1 : -1 }); P.busStop(40, 44, 1); P.signal(18, 50, 1); P.bollards(-40, 40, 58, 2.2);
  P.roadSign(59, 30, -.5, ['↑ 잠실역', '← 석촌호수로'], { w: 5, h: 2.1 }); P.roadSign(-40, 14, .2, '석촌호수 산책로 2.5km', { col: 'brown', w: 3.4, h: .7, y: 2 });
  // 둔치에 묶인 문보트(노란 초승달)와 나루
  for (const [x, z, r] of [[-20, -23, .4], [-8, -13, 2.2], [40, -92, 1], [54, -84, 2.4], [70, -102, .2]]) { const c = Math.cos(r), s = Math.sin(r); X.box(3.2, .5, 1.7, x, W - .1, z, 'plain', [.88, .86, .78], { ry: r }); for (let i = 0; i < 9; i++) { const t = -1.9 + i / 8 * 3.8, w = .5 * Math.cos(t / 2.3) + .12, u = Math.cos(t + Math.PI) * 1.4, v = 1.9 + Math.sin(t + Math.PI) * 1.4; X.box(w, .62, .34, x + u * c, W + v, z - u * s, 'plain', [1, .8, .2], { ry: r, rz: t }); } }
  for (let i = 0; i < 9; i++) { X.box(2.6, .16, 2.3, 34 + i * .5, .1, -68 - i * 2.4, 'plain', WOOD.map(v => v * (.85 + q() * .3)), { ry: .2 }); for (const s of [-1.2, 1.2]) X.cyl(.12, .12, 2, 34 + i * .5 + s, -1.4, -68 - i * 2.4, [.3, .24, .18], 5); }

  /* ── 전쟁 흔적 ── */
  for (const [x, z, r] of [[-40, -30, 3.6], [16, -52, 3.2], [40, -38, 3], [-22, 6, 2.8], [12, 6, 2.6], [-14, 52, 3], [38, 28, 3.2], [-48, 8, 3], [50, 32, 2.6], [22, 18, 3]]) P.crater(x, z, r);
  for (const [x, z, w, d, h] of [[-40, -26, 7, 3, .6], [16, -56, 8, 3, .6], [58, -40, 9, 6, 1.2], [-60, 18, 7, 6, 1], [60, 38, 7, 5, .9], [-62, -52, 9, 7, 1.4], [38, 32, 6, 3, .5], [-14, 56, 7, 3, .5]]) P.heap(x, z, w, d, h);
  P.debris(62, 58, 210); for (const [x, z, r, f] of [[-6, 62, .5, 1], [64, 20, -.5], [84, -4, -.6], [-30, 78, .5], [-62, 92, .4]]) P.wreck(x, z, r, f, [[.42, .38, .35], [.5, .24, .18], [.36, .42, .5]][Math.abs(x) % 3]);
  for (const [x, y, z, s] of [[58, 1.2, 5, 1.8], [-62, 1.2, -52, 2.2]]) P.fire(x, y, z, s); for (const a of [[58, 2, 5, 1.8, 18, 5], [-63, 2, -53, 3.4, 42, 10], [-150, 80, -470, 14, 110, 8], [300, 40, -420, 16, 110, 9]]) P.smoke(...a);
  P.ad('kkachi', 1, 'board', 0, 8, 4.5, 68.5, 6, -30, -Q + .4);
  await P.finish();
}
// 맑은 한낮: 탑 꼭대기까지 또렷하게 안개를 멀리 밀어 둠
const w1 = [0xffffff, 1], lit = d => ({ c: w1[0], i: w1[1], dir: d }), HZ = 0xc3d3da;
export default {
  field: { w: 128, h: 120 }, plan: { city, tower: [], lamps: [], spawn: { A: [-26, 46], B: [40, -40] } }, sides: [], covers, cam: { el: [10, 13], lift: [.28, .34] },
  weather: { note: '맑은 한낮, 멀리 연기', sky: { top: 0x3f86bd, mid: 0x86b6d2, horizon: 0xcfdde0, ground: 0x6a665c, sunDir: [-.5, .7, -.5], sunColor: 0xfff6e0, sunSize: 300, sunGlow: .4, stars: 0, clouds: .5, cloudColor: 0xf0f2f0 }, env: { background: HZ, fog: { color: HZ, near: 260, far: 2600, backdropFar: 2600 }, lighting: { key: lit([-4, 12, 8]), fill: lit([4, 6, -8]), amb: lit() } } },
  off: { old: 1, front: 1, back: 1, towers: 1, lamps: 1, rail: 1, scars: 1, dress: 1, props: 1, cars: 1, brook: 1 }, wetFloor: { holes: [], w: 10, d: 10, x: 0, z: 400 },
  license: '© OpenStreetMap contributors (ODbL 1.0), Overture Maps Foundation. 산 높이: AWS Terrain Tiles(SRTM, USGS 제공)', builders, build,
};
