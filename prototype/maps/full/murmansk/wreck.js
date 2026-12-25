// 무르만스크 8 "배들의 무덤": 아브람곶 갯벌에 버려진 배들, 만 건너로 시내와 항만이 보임. 물가·언덕·건너편 건물은 wreck-data.json, 배의 자리와 모양은 추정
import { coverList } from '../virtual/kit.js';
import { Q, OFF, LICENSE, WHITE, STEEL, DK, TIME, plan, loadData, winterTools, winterBuilders } from './kit.js';
import { YEL, BLUE, RED, beam, crane, trawler, hull, harborTools, harborBuilders } from './ships.js';
const RB = [20, 4.6, 7], HB = [10, 9.5, 8], CT = [12.2, 2.6, 2.5], SB = [9, 2.6, 4.4], CR = [4, 3, 3], BW = [19, 9.5, 10], CAB = [6, 4, 5];
const OBJ = [
  ['bow', '반쯤 묻힌 뱃머리', -30, -30, .5, BW, 9999, 1, false], ['bow', '반쯤 묻힌 뱃머리', 36, 26, 3.6, BW, 9999, 1, false],
  ['ribs', '갈비뼈만 남은 나무배', -6, 8, .4, RB, 220, .7], ['ribs', '갈비뼈만 남은 나무배', 28, -26, -.5, RB, 220, .7], ['ribs', '갈비뼈만 남은 나무배', -40, 40, .1, RB, 220, .7],
  ['container', '녹슨 컨테이너', 54, -6, 1.3, CT, 200, 1], ['container', '녹슨 컨테이너', -56, 4, 1.8, CT, 200, 1], ['boiler', '떨어진 보일러', 6, -44, .2, [8, 4, 4], 300, .8], ['boiler', '떨어진 보일러', 10, 40, 1, [8, 4, 4], 300, .8], ['boiler', '떨어진 보일러', -28, 2, 1.2, [8, 4, 4], 300, .8],
  ['crates', '건져 낸 상자', 14, -8, .4, CR, 100, .6], ['crates', '건져 낸 상자', 54, 48, .4, CR, 100, .6], ['ibox', '점령군 상자', -52, -48, .3, [6.1, 2.6, 2.5], 300, 1], ['snowbank', '밀린 눈더미', 56, -46, .2, SB, 120, .7],
];
const builders = ctx => { const { K, WC } = ctx; return { ...winterBuilders(ctx), ...harborBuilders(ctx),
  bow(g, c) { const G = new WC.Geo(), [w, h, d] = c.size, q = K.rnd(8); K.blob(g, 0, 0, w + 2, d + 3, .5); const G2 = new WC.Geo(); hull(G2, w * 2, d, h + 3, [.36, .18, .11], { cut: [.52, 1], q, n: 8, wl: 4, red: [.3, .12, .08], open: 1, sheer: 1.5 }); const m = G2.mesh(WC.wallM); m.position.set(-w / 2, -3.4, 0); m.rotation.set(.08, 0, .06); g.add(m); WC.heap(G, 0, 0, w + 1, d + 3, 1.5, q, 6, WHITE); g.add(G.mesh(WC.wallM)); },
  boiler(g, c, st, rr) { const G = new WC.Geo(), [w, h] = c.size, k = [1, .9, .75, .4][st], r = [.4, .2, .13].map(v => v * (1 - st * .12)); K.blob(g, 0, 0, w + 1, h + 1, .45); G.cyl(h / 2 * k, h / 2 * k, w, 0, h / 2 * k - .3, 0, r, 14, { axis: 'x' }); for (let i = 0; i < 4; i++) G.box(.2, h * k * 1.02, h * k * .74, -w / 2 + 1 + i * (w - 2) / 3, -.3, 0, 'plain', r.map(v => v * .7), { back: 1 }); G.box(w * .8, .3, h * .5, 0, h * k - .5, 0, 'plain', WHITE); if (st) for (let i = 0; i < st * 6; i++) G.chunk(.3 + rr() * .5, (rr() - .5) * w * 1.3, .1, (rr() - .5) * 7, rr, r); g.add(G.mesh(WC.wallM)); } }; };
async function build(ctx) { const { THREE, K, WC, groups, ground, br } = ctx, T = winterTools(ctx), H = harborTools(ctx, T), X = new WC.Geo(), q = K.rnd(88), D = await loadData('wreck', import.meta.url), S = groups.signs;
  // 갯벌: 검은 펄 위에 눈이 얇게. 물가로 갈수록 젖음
  T.floor(ground, T.tone(T.snowT, [.42, .45, .5]), -190, 190, -92, 120, 4, 8, .065, (x, z) => { const n = Math.sin(x * .07 + Math.sin(z * .09) * 2) * .5 + Math.sin(z * .1 - x * .04) * .5 + Math.sin(x * .31) * Math.sin(z * .27) * .3, e = Math.max(0, (-z - 40) / 52), w = Math.max(0, Math.min(1, n * .7 + .5 + e)), v = 1 - w * .72; return [v, v * (.985 - w * .03), v * (1 - w * .08)]; }, 'mud');
  H.water({ ice: .25, z: 200, y: -.25 }); T.hill(D.hill, { cut: (x, z) => z > -120 && Math.abs(x) < 220, lift: -.6 }); T.far(D.far, { lit: .42, dim: .95 }); await br();
  const wood = [.36, .2, .13]; H.put(G => trawler(G, 66, [.3, .16, .1], q, { rust: .85 }), -34, -1.6, -78, .15, .2); H.put(G => trawler(G, 54, [.12, .2, .26], q, { rust: .6 }), 46, -2, -84, 2.8, -.3); H.put(G => trawler(G, 72, [.3, .16, .1], q, { rust: .95 }), 118, -3, -130, .5, .1, .06); H.put(G => trawler(G, 48, [.2, .24, .22], q, { rust: .7 }), -116, -1.4, -60, 1.1, .34); H.put(G => trawler(G, 60, [.3, .16, .1], q, { rust: .9 }), 106, -1.2, -10, 1.4, -.24); H.put(G => hull(G, 44, 9, 6, wood, { q, open: 1, red: RED }), -108, -1, 26, 1.5, .16);
  // 건너편 항만 크레인(실제 부두 쪽, 약 0.9~1.1km 앞)
  for (let i = 0; i < 9; i++) crane(X, -330 + i * 78 + q() * 20, -900 - q() * 90, .2, q() * 6, [YEL, BLUE, RED][i % 3], { y: 1, reach: 26 }); for (let i = 0; i < 5; i++) K.glow(S, -300 + i * 150, 60, -920, 240, 90, 0xffc890, .1);
  for (let i = 0; i < 50; i++) { const x = (q() - .5) * 240, z = -66 - q() * 26; X.chunk(.4 + q() * 1.2, x, 0, z, q, q() < .6 ? WHITE : [.16, .14, .13]); } for (let i = 0; i < 16; i++) { const x = -150 + i * 20; beam(X, [x, -.5, -64 + Math.sin(i) * 3], [x + q() - .5, 2 + q() * 2, -64 + Math.sin(i) * 3], .5, [.2, .16, .13]); }
  groups.buildings.add(X.mesh(WC.wallM)); T.snowfall({ n: 900 }); }
export default { field: { w: 136, h: 116 }, plan: plan([-44, 22], [40, -12]), sides: [], covers: coverList(OBJ), off: OFF, wetFloor: { holes: [], w: 220, d: 170, x: 0, z: 0 }, license: LICENSE, ...TIME.새벽, builders, build };
