// 서울 실제 도심 전장: 청계천 수표교 일대(종로와 을지로 사이). 건물 자리·높이·도로·하천은 오픈스트리트맵(오버추어 배포본), 먼 산은 실제 고도.
// 상자형 벽 없음: 전장 둘레는 실제 거리·건물이 이어짐. 남산 위 전망탑은 따로 그린 랜드마크(실제 위치, 단순화한 새 모양).
// 단위 m. 원점 = 고른 전장의 가운데 바닥(field 옵션), x 동쪽 +, z 남쪽 +.
// 사용: const m = await buildSeoulReal(THREE, { dataUrl, layoutUrl, demUrl, field: '80x24' | '100x60', option: 'A' | 'B', state, font });
//       scene.add(m.root); m.applyEnv(scene, lights, M2U); 매 프레임 m.setViewCut(cam.position, 초점(월드), 반지름m); m.tick(dt)
// 라이선스: 건물·도로·하천 © OpenStreetMap contributors (ODbL 1.0) — 게임 크레딧에 표기할 것(README)
import { makeKit } from '../kit/map-kit.js';
import { makeOccupation, MEND } from '../kit/occupation.js';
import { makeStreetKit } from '../kit/street-kit.js';
import { makeWarCity } from '../kit/war-city.js';
import { makeWarScars, roughen } from '../kit/war-scars.js';
import { makeCanal, canalWater, cutGeo } from '../kit/canal-road.js';
import { makeBatch } from '../kit/batch.js';
import { NIGHT } from '../kit/war-skin.js';
import { widePlan, streetPlan, openGaps } from './city-plan.js';
import { placeOf, relight } from './places.js';
import { timeOf } from './seoul-real-variants.js';
import { loadAds } from '../kit/ad-slots.js';
import { addLedges, raiseCovers, raiseStreet, raiseSides } from './height.js';


// 물길 전장(주소 &variant=판1/a/비/물길, 시험장의 지형 고르기). 단위 m, 전장 좌표. 값 뜻은 kit/canal-road.js 맨 위
const CANAL_ROAD = { x0: -11, x1: -2.2, z1: 24.6, zf: -62, z0: -124, decks: [[-21.6, 16]],
  arches: [[7.2, 9, [[6, 10], [7, 9], 0, 0, 0]], [-41, 4.6, [[4, 9], [5, 9], [5, 10], [4, 10], [5, 9]]], [-78, 5], [-102, 5, [[5, 8], [5, 9], [6, 9], [6, 9], [6, 8]]]],
  breach: [[1, 17.4, 5.6], [-1, -5, 5], [1, -36, 6]], blasts: [[-2.4, 15.4, 6.5], [-6, 11.4, 4], [-10.8, -2, 6], [-6, -41, 6], [-2.2, -31, 6], [-10.6, 20, 4]], fires: [[-7.4, 3.6, 2.2], [-6.2, -29, 2.4], [-4.6, 13, 1.2], [-8.6, -46, 1.6]],
  cars: [[-29, -6.2, 1.35, 0], [3.6, -7.4, 1.9, 1], [-5.4, -5, .5, 0, 1]], noRail: [[1, 19, 25], [1, -12.6, -1.8], [1, -39.6, -31.8]], southOpen: true, river: { x: 13, z0: 61.4, z1: 77, w: 6.6, cut: [[6, 10], [6, 9], [7, 9], 0, 0], heaps: [[-19, 6, 3.6], [33, 5, 3], [-52, 5, 3.4]], cars: [[-9, 65.6, .5, -4.35, 0], [27, 66.6, 2.2, -4.6, 1]], fires: [[-15.4, 65.4, -3.6, 2.4], [24, 65.4, -3.7, 1.8]] },
  // 계산에도 들어가는 엄폐물: 무너지다 만 돌난간 + 모래주머니 셋, 물길로 고꾸라진 버스
  covers: [['cnlS', 'bank', '물길 돌난간', [-4.9, 0, 25.1], [7.2, 1.9, 1.3], 160, .45], ['cnlBus', 'busfall', '물길로 떨어진 버스', [-3.7, 0, 21.4], [10.2, 3.2, 2.8], 220, .8], ['cnlE1', 'bank', '물길 돌난간', [-1.8, 0, -7.2], [1.3, 1.9, 10.6], 160, .45], ['cnlE2', 'bank', '물길 돌난간', [-1.8, 0, -35.7], [1.3, 1.9, 7], 160, .45]]
    .map(([id, type, name, pos, size, hp, block]) => ({ id, type, name, pos, rotY: 0, size, hp, block, destructible: true })) };

function swapSky(W, P) { const f = W.env && W.env.fog, g = P && P.env && P.env.fog; return { ...W, env: f ? { ...W.env, fog: { ...f, near: Math.max(f.near, g ? g.near : 0), far: Math.max(f.far, g ? g.far : 0), backdropFar: Math.max(f.backdropFar || 0, g ? g.backdropFar || g.far : 0) } } : W.env }; }
export async function buildSeoulReal(THREE, opt = {}) {
  // 도시 한 채를 짓는 데 약 1초: 한 번에 붙잡으면 제목·로비가 굳으므로 0.012초 넘게 쓴 자리마다 화면에 차례를 넘김(opt.br이 없으면 그냥 이어서 지음)
  const br = opt.br || (() => {});
  const J = async u => (await fetch(u)).json();
  const PL0 = opt.variant && opt.variant.land ? (opt.place !== undefined ? opt.place : await placeOf(opt.variant.land)) : null, OLD = !(PL0 && PL0.off && PL0.off.old);   // OLD = 청계천 동네(바닥·건물·가로수·먼 산)를 그리는가
  const [data0, layout0] = await Promise.all([opt.data || !OLD && { license: '', channel: [], water: [], bridges: [], roads: [], marks: [], near: [], far: [], origin: {} } || J(opt.dataUrl || './seoul-real-data.json'), opt.layout || J(opt.layoutUrl || './seoul-real-layout.json')]);
  // 판별 변형(seoul-real-variants.js 의 pickVariant 결과): 구간 자리·엄폐물·소품·날씨를 바꿔 끼움. 안 주면 원래 모습
  const VR = opt.variant || null, PL = PL0, SWAP = !!(VR && VR.swap),   // 원래와 다른 시간대를 고른 판(시험장): 장소 파일의 하늘·색보다 고른 시간대가 이김. 안개가 걷히는 거리만 장소 것(먼 산·바다가 사라지지 않게)
    WX = SWAP ? swapSky(VR.weather, PL && PL.weather) : { ...(VR && VR.weather), ...(PL && PL.weather) }, OFF = (PL && PL.off) || {}, fk0 = opt.field || '80x24';
  // 전장 크기: 체험판 2탄(?slice=2)이나 &field=200x120 이면 200x120(교차로·골목·부서지는 건물 30채), 그 밖에는 80x21 거리. 100x60·400x400 은 시험용. 남쪽 가장자리(청계천 난간)는 그대로 두고 북쪽으로 넓힘
  const WIDE = VR ? widePlan(opt.size || (typeof location === 'undefined' ? '' : (q => q.get('field') || (/^[23]$/.test(q.get('slice')) ? '200x120' : ''))(new URLSearchParams(location.search))), VR, PL) : null;
  // 건물 높이: 3탄과 시험장은 실제 서울 도심만큼(height.js 한 곳에서 정함), 2탄은 예전 그대로
  const TALL = !!(WIDE && WIDE.city) && (opt.tall ?? (typeof location === 'undefined' || new URLSearchParams(location.search).get('slice') !== '2')); if (TALL) { raiseCovers(WIDE.covers); addLedges(WIDE.covers); raiseSides(WIDE.sides); }
  const MOOD = WIDE && WIDE.city && WX.mood ? SWAP ? { ...WX.mood } : { ...WX.mood, ...(PL && PL.mood) } : null, SKIN = WIDE && WIDE.city ? MOOD ? SWAP ? { ...NIGHT, ...(PL && PL.skin), ...MOOD.skin } : { ...NIGHT, ...MOOD.skin, ...(PL && PL.skin) } : NIGHT : null;   // 2탄 전장: 낡은 벽과 회갈색 밤거리(kit/war-skin.js)
  // 2탄 전장: 가운데 큰길 왼쪽을 파낸 물길(kit/canal-road.js). 교차로 바로 북쪽에서 시작해 화면 끝까지. 단위 m, 전장 좌표
  const CNL = SKIN && VR.canalRoad ? { ...CANAL_ROAD, ...(PL && PL.canal) } : null;
  const LAND = WIDE && WIDE.city ? VR.land : '', CDZ = WIDE ? WIDE.dz - (LAND === '빈터' ? 27 : 0) : 0, onShop = c => LAND === '골목' && WIDE.covers.some(b => Math.abs(b.pos[0] - c.pos[0]) < (b.size[0] + c.size[0]) / 2 + 5.5 && Math.abs(b.pos[2] - c.pos[2] - CDZ) < (b.size[2] + c.size[2]) / 2 + 5.5);   // 빈터: 거리 엄폐물을 교차로 광장으로 옮김. 골목: 가게와 겹치거나 샛길을 막는 엄폐물은 뺌
  const streetCovers = () => { const L = VR.covers.filter(c => !(WIDE && WIDE.city && (Math.abs(c.pos[0]) > 26 || onShop(c)))); return WIDE && WIDE.s3 ? openGaps(L, [...WIDE.covers, ...(CNL ? CNL.covers : [])], CDZ, { spawn: Object.values(WIDE.field.spawn), block: CNL ? [[(CNL.x0 + CNL.x1) / 2, (CNL.z1 - 60) / 2, (CNL.x1 - CNL.x0) / 2, (CNL.z1 + 60) / 2]] : [] }) : L; };
  const layout = !VR ? layout0 : { ...layout0, fields: { ...layout0.fields, [fk0]: { ...layout0.fields[fk0], st: VR.st, name: VR.name, floorY: .1, ...(WIDE ? WIDE.field : {}) } }, covers: [...(PL && PL.covers ? PL.covers(VR, WIDE) : streetCovers().map(c => WIDE ? { ...c, pos: [c.pos[0], 0, c.pos[2] + CDZ] } : c)), ...(WIDE ? WIDE.covers : []), ...(CNL ? CNL.covers : [])].map(c => ({ ...c, fields: [fk0] })), props: { lamps: { [fk0]: PL && PL.covers ? [] : VR.props.lamps.map(([x, z]) => [x, z + CDZ]) }, drums: { [fk0]: OFF.old ? [] : VR.props.drums.map(([x, z, ...r]) => [x, z + (WIDE ? WIDE.dz : 0), ...r]) } } };
  const NZ = WIDE ? WIDE.tn + 26.6 : 0;   // 넓은 전장: 북쪽 끝 꾸밈을 함께 밀어 놓는 거리
  const TNR = WIDE ? WIDE.tn : -26.6, RXR = WIDE ? WIDE.rx : 76;   // 노면 북쪽 끝, 가로 반폭
  let data = PL && PL.data ? PL.data(data0) : data0;
  const K = makeKit(THREE, { font: opt.font, atlasSize: 2048 }), { toon, basic, box, cyl, rnd } = K;
  const OPT = opt.option || 'B', night = OPT === 'B', r = rnd(opt.seed ?? 31);
  const ST = opt.state || (VR && VR.state) || 'occupied', occ = ST === 'occupied' || ST === 'boss', lib = ST === 'liberated', O = makeOccupation(THREE, K, opt.font);
  // 좌표 세 가지: 실제(world, 자료 그대로) → 거리(s = 청계천 따라 동쪽, t = 남쪽, 원점 = 수표교 아래 물길 가운데) → 전장(원점 = 고른 전장 가운데 바닥)
  const FK = opt.field || '80x24', FIELD = layout.fields[FK], SO = layout.street.origin, SA = layout.street.angleDeg * Math.PI / 180, cA = Math.cos(SA), sA = Math.sin(SA);
  const [FS, FT] = FIELD.st, FY = FIELD.floorY, BED = FY < -1, STREET = !!VR;   // BED: 물길 바닥 전장(원래 맵), STREET: 판별 변형 = 청계천 북쪽 도로 위 전장(물길 북쪽 가장자리는 노면으로 덮음)
  const toWorld = (s, t) => [SO[0] + s * cA - t * sA, SO[1] + s * sA + t * cA], toStreet = (x, z) => { const dx = x - SO[0], dz = z - SO[1]; return [dx * cA + dz * sA, -dx * sA + dz * cA]; };
  const toField = ([x, z]) => { const [s, t] = toStreet(x, z); return [+(s - FS).toFixed(2), +(t - FT).toFixed(2)]; };
  const [FX, FZ] = toWorld(FS, FT);
  /* 변형이 비우라고 한 네모(거리 좌표) 안의 건물은 뺌: 보수가 밀어 버린 빈터 */ if (VR && VR.clear) { const [a, b, c, d] = VR.clear; data = { ...data, near: data.near.filter(q => !q.p.every(v => { const [s, t] = toStreet(...v); return s > a && t > b && s < c && t < d; })) }; }
  /* 도로 전장: 북쪽 길가 첫 줄은 손으로 만든 가게 줄로 바꿔 끼움(골목·물길 자리는 그대로 비움). 그 뒤 실제 건물은 어두운 배경 실루엣 */
  if (STREET) data = { ...data, near: data.near.filter(q => { const P = q.p.map(v => toStreet(...v)); return !(P.some(([s, t]) => t > TNR - 62 && t < 0 && Math.abs(s - FS) < RXR + 14)) && !P.every(([, t]) => t > 70) && !(q.h < 26 && P.every(([, t]) => t < -130)) && !(PL && PL.open && P.some(([s, t]) => t < TNR && s > FS + PL.open[0] && s < FS + PL.open[1])); }) };   // 첫 줄에 가려 안 보이는 먼 낮은 건물도 뺌
  const root = new THREE.Group(); root.name = 'seoulReal';
  const shift = new THREE.Group(); shift.position.set(-FS, -FY, -FT); root.add(shift);                 // 거리 좌표
  const rot = new THREE.Group(); rot.rotation.y = OLD ? SA : 0; shift.add(rot); const world = new THREE.Group(); OLD ? world.position.set(-SO[0], 0, -SO[1]) : world.position.set(FS, 0, FT); rot.add(world);   // 실제 좌표
  const groups = {}; for (const k of ['sky', 'ground', 'channel', 'buildings', 'signs', 'detail', 'street', 'blocks', 'covers', 'backdrop', 'water']) { const g = new THREE.Group(); g.name = k; groups[k] = g; (k === 'sky' || k === 'covers' ? root : k === 'street' || k === 'blocks' ? shift : world).add(g); }
  const ADV = TALL ? await loadAds() : null; if (ADV) ADV.day = !!(MOOD && MOOD.signOff);   // 간판·전광판 광고 칸: maps/ads/ads.js 한 곳에서 바꿈
  const WC = STREET ? makeWarCity(THREE, K, { skin: SKIN, ads: ADV, weather: MOOD && WX.id, fog: MOOD && WX.env.fog.color }) : null, WORDS0 = STREET ? makeStreetKit(THREE, K).WORDS : null; await br();
  const G = groups.ground, CH = groups.channel, B = groups.buildings, S = groups.signs, D = groups.detail, W = groups.water, SG = groups.street;
  const inField = (s, t, m = 1) => Math.abs(s - FS) < FIELD.w / 2 + m && Math.abs(t - FT) < FIELD.h / 2 + m && (!BED || Math.abs(t) < 12);
  const RX = RXR, onRoad = (s, t) => OFF.south || STREET && Math.abs(s - FS) < RX && t > TNR - 2.8 && t < -3;   // 도로 전장이 차지한 자리: 원래 거리 소품을 놓지 않음
  const SLIT = WX.signLit ?? 3, WET = WX.wet ?? 1;   // 켜진 간판 비율(5칸 중), 바닥에 비친 빛 세기
  // 수표교 서쪽은 하천이 조금씩 북쪽으로 휨: 거리 좌표로 놓는 난간 쪽 소품을 그만큼 옮김
  const bend = s => s > -10 ? 0 : s > -80 ? (s + 10) * .028 : -1.96 + (s + 80) * .06;
  const GLW = MOOD ? MOOD.glow : 1;   // 가로등 불빛 세기(낮에는 거의 꺼짐)
  const LIT = STREET ? .2 : occ ? (night ? .06 : .02) : night ? .32 : .1, LAMP = WX.lamp ?? (occ ? (night ? 0xffe2b0 : MEND.cold) : 0xffd8a0), occN = occ && night;   /* 점령된 밤: 창은 거의 꺼지고 가로등·일부 간판만 */

  const sky = K.sky(groups.sky, MOOD ? WX.sky : SKIN && !lib ? { ...(WX.sky || { ground: 0x0a0c10, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .1, stars: .25, clouds: .5 }), ...(WX.id === '붉은안개' ? { mid: 0x2a1c24, horizon: 0x4a2a2e } : { top: 0x0a141f, mid: 0x1b2a36, horizon: 0x344955, cloudColor: 0x263540 }) } : WX.sky ? WX.sky : night
    ? { top: 0x04080f, mid: 0x0c1626, horizon: 0x2a3048, ground: 0x0a0c10, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .2, stars: .25, clouds: .4, cloudColor: 0x1a2030 }
    : occ ? { top: 0x262e44, mid: 0x545066, horizon: 0xc08a70, ground: 0x24242a, sunDir: [-.8, .07, .55], sunColor: 0xd09070, sunSize: 500, sunGlow: .5, clouds: .95, cloudColor: 0x6a6070 }
    : { top: 0x24345e, mid: 0x6a5a8a, horizon: 0xffa878, ground: 0x2a2630, sunDir: [-.8, .07, .55], sunColor: 0xffb070, sunSize: 700, sunGlow: .8, clouds: .7, cloudColor: 0x9a7a8a });

  // ── 평면 다각형 → 삼각형(바닥·지붕). uv 는 m/타일 ──
  const open = a => (a.length > 2 && a[0][0] === a[a.length - 1][0] && a[0][1] === a[a.length - 1][1]) ? a.slice(0, -1) : a;   // 닫는 점 중복 제거(삼각분할이 깨짐)
  const v2 = a => open(a).map(([x, z]) => new THREE.Vector2(x, z));
  const flatGeo = (rings, y, tile = 4, flipNormal = false) => { const outer = v2(rings[0]), holes = rings.slice(1).map(v2);
    if (THREE.ShapeUtils.isClockWise(outer)) outer.reverse(); holes.forEach(h => { if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); });
    const tri = THREE.ShapeUtils.triangulateShape(outer, holes), pts = outer.concat(...holes), pos = [], uv = [];
    for (const t of tri) { const ids = flipNormal ? t : [t[0], t[2], t[1]]; for (const i of ids) { pos.push(pts[i].x, y, pts[i].y); uv.push(pts[i].x / tile, pts[i].y / tile); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
  const merge = (geos) => { let n = 0; for (const g of geos) n += g.attributes.position.count; const P = new Float32Array(n * 3), U = new Float32Array(n * 2), C = geos.some(g => g.attributes.color) ? new Float32Array(n * 3).fill(1) : null; let o = 0;
    for (const g of geos) { P.set(g.attributes.position.array, o * 3); U.set(g.attributes.uv.array, o * 2); if (C && g.attributes.color) C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
    const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(P, 3)); m.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (C) m.setAttribute('color', new THREE.BufferAttribute(C, 3)); m.computeVertexNormals(); return m; };
  const texMat = (tex, o = {}) => new THREE.MeshToonMaterial({ map: tex, gradientMap: K.grad, vertexColors: !!o.vc, color: o.color ?? 0xffffff, side: o.side ?? THREE.FrontSide });

  // 물길 자리의 바닥 그림을 비움(평평한 다리 위는 남김). fromWorld = 실제 지도 좌표로 놓인 바닥
  const holeR = []; if (CNL) { let a = CNL.z0; for (const [c, w] of [...CNL.decks].sort((p, q) => p[0] - q[0])) { holeR.push(new THREE.Vector4(CNL.x0, a, CNL.x1, c - w / 2)); a = c + w / 2; } holeR.push(new THREE.Vector4(CNL.x0, a, CNL.x1, CNL.z1)); }
  const HB = holeR.map(h => [h.x, h.y, h.z, h.w]), holed = (g, fromWorld) => CNL ? cutGeo(THREE, g, HB, fromWorld ? (x, z) => toField([x, z]) : (x, z) => [x - FS, z - FT]) : g;

  // ── 바닥: 보도(넓은 판, 하천 골은 구멍) + 실제 도로 + 차선 ──
  const sideTex = K.groundTex('concrete', { color: SKIN ? 0x55534e : STREET ? 0x3b4454 : occN ? 0x4c566a : night ? 0x5c5e64 : 0x9a9892, panels: 10, seed: 41 }); sideTex.wrapS = sideTex.wrapT = THREE.RepeatWrapping;
  const asphTex = K.groundTex('asphalt', { color: MOOD ? new THREE.Color(MOOD.road).multiplyScalar(.7).getHex() : night ? 0x1c2129 : 0x2b2f35, seed: 42 }); asphTex.wrapS = asphTex.wrapT = THREE.RepeatWrapping;
  const RG = 520, square = [[-RG, -RG], [RG, -RG], [RG, RG], [-RG, RG]];
  if (OLD) G.add(new THREE.Mesh(holed(flatGeo([square, ...data.channel.map(p => p[0])], 0, 3), 1), texMat(sideTex)));
  G.add(new THREE.Mesh(holed(merge(data.roads.map(p => flatGeo(p, .03, 7))), 1), texMat(asphTex))); await br();
  { const geos = [], seg = (x0, z0, x1, z1, w, y) => { const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w / 2, nz = dx / L * w / 2;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0 + nx, y, z0 + nz, x1 + nx, y, z1 + nz, x1 - nx, y, z1 - nz, x0 + nx, y, z0 + nz, x1 - nx, y, z1 - nz, x0 - nx, y, z0 - nz], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(.5), 2)); return g; };
    for (const l of data.marks) for (let i = 0; i < l.length - 1; i++) { const [x0, z0] = l[i], [x1, z1] = l[i + 1], L = Math.hypot(x1 - x0, z1 - z0); for (let s = 0; s < L - 3; s += 9) { const a = s / L, b = (s + 3) / L; if (onRoad(...toStreet(x0 + (x1 - x0) * a, z0 + (z1 - z0) * a))) continue; geos.push(seg(x0 + (x1 - x0) * a, z0 + (z1 - z0) * a, x0 + (x1 - x0) * b, z0 + (z1 - z0) * b, .16, .045)); } }
    G.add(new THREE.Mesh(holed(merge(geos), 1), basic(0xd8dce0, { transparent: true, opacity: .8 })));
    // 건널목(흰 줄무늬): 거리 좌표로 북쪽 도로(t -28~-13), 남쪽 골목(t 12.5~18.5)
    const cw = []; if (OLD) for (const s0 of [-46, 52, 128]) for (let k = -3; k <= 3; k++) { if (!onRoad(s0, -20)) cw.push(seg(s0 + k * 1.1, -27.5, s0 + k * 1.1, -13.2, .55, .046)); cw.push(seg(s0 + k * 1.1, 12.6, s0 + k * 1.1, 18.4, .55, .046)); }
    SG.add(new THREE.Mesh(merge(cw), basic(0xe8ecf0, { transparent: true, opacity: .85 }))); }

  // ── 청계천: 돌벽(4.6m) + 산책로 + 물 + 징검다리 + 난간 ──
  const DEPTH = 4.6, southCutMats = { rail: new THREE.MeshToonMaterial({ color: 0xb8c0c8, gradientMap: K.grad }) };
  const stoneTex = K.canvasTex(128, 64, g => { const q = rnd(3); g.fillStyle = '#8a8274'; g.fillRect(0, 0, 128, 64); for (let y = 0; y < 64; y += 16) for (let x = (y / 16 % 2) * 16; x < 128 + 32; x += 32) { g.fillStyle = `hsl(35,${8 + q() * 8}%,${44 + q() * 14}%)`; g.fillRect(x - 32 + 1, y + 1, 30, 14); } }, { linear: true, repeat: true });
  { const walls = [], wallsS = []; for (const p of data.channel) for (const rg of p) { for (let i = 0; i < rg.length; i++) { const [x0, z0] = rg[i], [x1, z1] = rg[(i + 1) % rg.length], L = Math.hypot(x1 - x0, z1 - z0);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, 0, z0, x1, 0, z1, x1, -DEPTH, z1, x0, 0, z0, x1, -DEPTH, z1, x0, -DEPTH, z0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, DEPTH / 2, L / 4, DEPTH / 2, L / 4, 0, 0, DEPTH / 2, L / 4, 0, 0, 0], 2)); (toStreet((x0 + x1) / 2, (z0 + z1) / 2)[1] > 0 ? wallsS : walls).push(g); } }
    const NC = occN ? 0x5a6c94 : night ? 0x707890 : 0xffffff, wm = texMat(stoneTex, { side: THREE.DoubleSide, color: NC }); CH.add(new THREE.Mesh(merge(walls), wm));
    /* 남쪽 돌벽(카메라 쪽)은 따로: 비우기 셰이더를 이것만 받음 */ if (wallsS.length) CH.add(new THREE.Mesh(merge(wallsS), southCutMats.wall = texMat(stoneTex, { side: THREE.DoubleSide, color: NC })));
    CH.add(new THREE.Mesh(merge(data.channel.map(p => flatGeo(p, -DEPTH + .3, 2))), texMat(K.groundTex('concrete', { color: 0xa09a8a, panels: 8, seed: 44 }), { color: NC })));
    // 난간: 하천 골 가장자리를 따라 1m(도로 쪽). 다리 자리는 비움
    const brs = data.bridges.filter(b => b.w >= 4); const nearBridge = (x, z) => brs.some(b => b.l.some(([bx, bz], i) => i < b.l.length - 1 && Math.hypot(x - bx, z - bz) < b.w / 2 + 6 + Math.hypot(b.l[i + 1][0] - bx, b.l[i + 1][1] - bz)));
    for (const p of data.channel) for (const rg of p) for (let i = 0; i < rg.length; i++) { const [x0, z0] = rg[i], [x1, z1] = rg[(i + 1) % rg.length], L = Math.hypot(x1 - x0, z1 - z0); if (L < .5) continue;
      for (let s = 0; s < L; s += 2.5) { const a = s / L, x = x0 + (x1 - x0) * a, z = z0 + (z1 - z0) * a; if (Math.hypot(x, z) > 470 || nearBridge(x, z) || onRoad(...toStreet(x, z))) continue; box(D, .08, 1, .08, x, 0, z, toon(0x9aa4ac)); }
      if (!nearBridge((x0 + x1) / 2, (z0 + z1) / 2) && !(STREET && toStreet((x0 + x1) / 2, (z0 + z1) / 2)[1] < 0)) { const m = box(CH, L, .07, .1, (x0 + x1) / 2, .95, (z0 + z1) / 2, toStreet((x0 + x1) / 2, (z0 + z1) / 2)[1] > 0 ? southCutMats.rail : toon(0xb8c0c8)); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); } } }
  // 물: 실제 물길을 2m 줄여 산책로가 보이게, 천천히 흐르는 무늬
  let riverT = null; const waveTex = K.canvasTex(256, 256, g => { g.fillStyle = night ? '#0e1e26' : '#2a5868'; g.fillRect(0, 0, 256, 256); const q = rnd(9);
    for (let i = 0; i < 150; i++) { g.fillStyle = q() < .6 ? (night ? 'rgba(30,60,74,.9)' : 'rgba(60,120,130,.9)') : 'rgba(170,210,215,.45)'; g.fillRect(q() * 256, q() * 256, 12 + q() * 40, 2); } }, { linear: true, repeat: true });
  { const wm = new THREE.Mesh(merge(data.water.map(p => flatGeo(p, -DEPTH + .42, 6))), CNL ? canalWater(THREE, { x0: -9, x1: 9, turn: 1 }) : texMat(waveTex)); wm.userData.keep = true; W.add(wm); if (CNL) riverT = wm.material.uniforms.t;
    // 징검다리(청계천의 표지): 물길을 가로지르는 돌 줄 두 곳
    for (const sx of [-28, 46]) { const zc = zAtChannel(sx); if (zc == null) continue; for (let k = -4; k <= 4; k++) box(CH, .9, .45, .6, sx + (k % 2) * .15, -DEPTH + .3, zc + k * 1.05, toon(0xb8b0a0)); } }
  function zAtChannel(x) { let best = null; for (const p of data.water) for (const rg of [p[0]]) { let zs = []; for (let i = 0; i < rg.length; i++) { const [x0, z0] = rg[i], [x1, z1] = rg[(i + 1) % rg.length]; if ((x0 - x) * (x1 - x) <= 0 && x0 !== x1) zs.push(z0 + (z1 - z0) * (x - x0) / (x1 - x0)); } if (zs.length >= 2) best = (Math.min(...zs) + Math.max(...zs)) / 2; } return best; }
  // 다리: 길 높이 바닥판 + 난간 + 아래 받침(수표교·관수교·삼일교 등 실제 자리)
  for (const b of data.bridges) { if (b.w < 4) continue; const l = b.l; for (let i = 0; i < l.length - 1; i++) { const [x0, z0] = l[i], [x1, z1] = l[i + 1], L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ry = -Math.atan2(z1 - z0, x1 - x0);
      if (Math.hypot(cx, cz) > 470) continue;
      box(CH, L, .9, b.w, cx, -.88, cz, toon(0x9a968c), { ry }); box(CH, L, .05, b.w, cx, .0, cz, toon(b.w >= 10 ? 0x34383e : 0xa89a86), { ry });
      for (const s of [-1, 1]) { const ox = Math.sin(ry) * s * (b.w / 2 - .1), oz = Math.cos(ry) * s * (b.w / 2 - .1); // 넓힌 도로 위에 걸친 부분은 빼고 세움(안 빼면 옛 다리 난간이 도로를 가로지르는 회색 덩어리로 보임)
        const n = Math.ceil(L), on = k => { const u = (k + .5) / n - .5; return onRoad(...toStreet(cx + ox + (x1 - x0) * u, cz + oz + (z1 - z0) * u)); };
        for (let k = 0; k < n;) { if (on(k)) { k++; continue; } let e = k; while (e < n && !on(e)) e++; const u = (k + e) / 2 / n - .5; box(CH, L * (e - k) / n, 1.05, .2, cx + ox + (x1 - x0) * u, 0, cz + oz + (z1 - z0) * u, toon(0x7a7468), { ry }); k = e; } }
      box(CH, 1.2, DEPTH - 1, b.w * .8, cx, -DEPTH, cz, toon(0x7a7468), { ry }); } }

  // ── 건물: 실제 자리·높이로 올린 벽(종류별 정면 무늬) + 1층 가게 띠 + 지붕. 재질별로 합쳐 그리기 몇 번 ──
  const T = 256, facade = (kind) => K.canvasTex(T, T, g => { const q = rnd(kind.length * 7 + 1);
    const BAY = 4, FL = 4, bw = T / BAY, fh = T / FL;
    if (kind === 'glass') { g.fillStyle = '#3a4a5a'; g.fillRect(0, 0, T, T); for (let f = 0; f < FL; f++) for (let b = 0; b < BAY * 2; b++) { const lit = q() < LIT; g.fillStyle = lit ? ['#e8d4a0', '#cfe6f0'][q() < .5 ? 0 : 1] : `hsl(205,${20 + q() * 10}%,${22 + q() * 12}%)`; g.fillRect(b * bw / 2 + 2, f * fh + 6, bw / 2 - 3, fh - 14); }
      g.fillStyle = '#5a6a78'; for (let f = 0; f < FL; f++) g.fillRect(0, f * fh, T, 5); }
    else if (kind === 'office') { g.fillStyle = '#9a948a'; g.fillRect(0, 0, T, T); for (let f = 0; f < FL; f++) { g.fillStyle = '#28323c'; g.fillRect(0, f * fh + 18, T, fh - 34); for (let b = 0; b < BAY * 3; b++) { if (q() < LIT) { g.fillStyle = '#e8d4a0'; g.fillRect(b * T / 12 + 2, f * fh + 20, T / 12 - 4, fh - 38); } g.fillStyle = '#7a7468'; g.fillRect(b * T / 12, f * fh + 18, 2, fh - 34); } } }
    else if (kind === 'apt') { g.fillStyle = '#d8d4c8'; g.fillRect(0, 0, T, T); for (let f = 0; f < FL; f++) for (let b = 0; b < BAY; b++) { g.fillStyle = q() < LIT ? '#e8c890' : '#3a4a58'; g.fillRect(b * bw + 6, f * fh + 10, bw - 12, fh - 26); g.fillStyle = '#b8b4a8'; g.fillRect(b * bw + 4, f * fh + fh - 18, bw - 8, 6); } }
    else { // shop/old: 타일 벽 + 창 + 실외기(한국 건물의 표지)
      g.fillStyle = kind === 'old' ? '#8a7a68' : '#a89a88'; g.fillRect(0, 0, T, T); g.globalAlpha = .12; for (let i = 0; i < 400; i++) { g.fillStyle = q() < .5 ? '#fff' : '#000'; g.fillRect(q() * T, q() * T, 6, 3); } g.globalAlpha = 1;
      for (let f = 0; f < FL; f++) for (let b = 0; b < BAY; b++) { g.fillStyle = '#d8d0c0'; g.fillRect(b * bw + 8, f * fh + 10, bw - 16, fh - 24); g.fillStyle = q() < LIT ? '#e8c890' : '#2e3a46'; g.fillRect(b * bw + 11, f * fh + 13, bw - 22, fh - 30); g.fillStyle = '#d8d0c0'; g.fillRect(b * bw + bw / 2 - 1, f * fh + 13, 2, fh - 30);
        if (q() < .35) { g.fillStyle = '#c8c8c0'; g.fillRect(b * bw + 14, f * fh + fh - 14, 22, 12); g.fillStyle = '#5a5a58'; g.beginPath(); g.arc(b * bw + 25, f * fh + fh - 8, 4, 0, 7); g.fill(); } } }
    // 창틀 깊이와 빗물 얼룩(모든 종류): 상자처럼 납작해 보이지 않게
    if (kind !== 'glass') { const img = g.getImageData(0, 0, T, T), d = img.data, at = (x, y) => (y * T + x) * 4; const isWin = (x, y) => { const k = at(x, y); return d[k] + d[k + 1] + d[k + 2] < 260 || (d[k] > 200 && d[k + 2] < 170); };
      const sh = new Uint8Array(T * T); for (let y = 1; y < T - 1; y++) for (let x = 1; x < T - 1; x++) if (!isWin(x, y)) { if (isWin(x + 1, y + 1) || isWin(x + 2, y + 2)) sh[y * T + x] = 1; else if (isWin(x, y - 1)) sh[y * T + x] = 2; }
      for (let i = 0; i < T * T; i++) { const k = i * 4, m = sh[i] === 1 ? .55 : sh[i] === 2 ? 1.25 : 1; if (m !== 1) { d[k] = Math.min(255, d[k] * m); d[k + 1] = Math.min(255, d[k + 1] * m); d[k + 2] = Math.min(255, d[k + 2] * m); } }
      g.putImageData(img, 0, 0); const q2 = rnd(kind.length * 11); g.globalAlpha = .16; for (let i = 0; i < 14; i++) { const x = q2() * T, w = 3 + q2() * 10, gr = g.createLinearGradient(0, 0, 0, T * (.3 + q2() * .7)); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x, 0, w, T); } g.globalAlpha = 1; }
  }, { repeat: true });
  const storeTex = K.canvasTex(256, 64, g => { const q = rnd(77); g.fillStyle = '#3a3a3e'; g.fillRect(0, 0, 256, 64); for (let b = 0; b < 4; b++) { const sh = occ || q() < .25; g.fillStyle = sh ? '#5a6068' : (night ? '#e8d0a0' : '#4a6a80'); g.fillRect(b * 64 + 3, 14, 58, 50); if (sh) for (let k = 0; k < 10; k++) { g.fillStyle = '#3e444c'; g.fillRect(b * 64 + 3, 16 + k * 5, 58, 1); } g.fillStyle = ['#2a6a8a', '#a0503a', '#3a7a5a', '#b08a3a'][b]; g.fillRect(b * 64 + 1, 2, 62, 10); } }, { repeat: true });
  const KINDS = ['glass', 'office', 'shop', 'old', 'apt'], FTX = Object.fromEntries(KINDS.map(k => [k, facade(k)])); await br();
  const TINT = { glass: [[.85, .95, 1.05], [.75, .85, .95]], office: [[1, .96, .9], [.85, .85, .88], [.95, .88, .8]], shop: [[1, .92, .86], [.88, .92, .95], [.95, .85, .8], [.9, .9, .85]], old: [[1, .9, .8], [.85, .82, .78]], apt: [[1, 1, 1], [.95, .95, .9]] };
  const dim = WX.dim ?? (occN ? .5 : occ ? .62 : night ? .5 : .9);   // 배경은 로봇보다 어둡게
  const wallGeo = Object.fromEntries(KINDS.map(k => [k, []])), storeGeo = [], roofGeo = [], roofTops = [];

  for (const b of data.near) { const p = b.p, n = p.length, H = b.h, y0 = b.mh || 0, tint = TINT[b.k][Math.floor(b.s * TINT[b.k].length)].map((v, k) => v * dim * (STREET ? [.34, .44, .66][k] : occN ? [.7, .8, 1.05][k] : 1));   /* 점령된 밤: 갈색 빼고 남색으로 */
    const ground = (b.k === 'shop' || b.k === 'old' || (b.k === 'office' && b.s < .5)) && y0 === 0 && H > 6;
    const pos = [], uv = [], col = [], sp = [], su = [], sc = []; let acc = b.s * 40;
    for (let i = 0; i < n; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % n], L = Math.hypot(x1 - x0, z1 - z0), ya = ground ? 4 : y0, u0 = acc / 12, u1 = (acc + L) / 12; acc += L;
      pos.push(x0, ya, z0, x1, ya, z1, x1, H, z1, x0, ya, z0, x1, H, z1, x0, H, z0); const va = ya / 13.6, vb = H / 13.6; uv.push(u0, va, u1, va, u1, vb, u0, va, u1, vb, u0, vb); for (const lo of [1, 1, 0, 1, 0, 0]) { const m = lo ? (ya < 1 ? .55 : .8) : 1; col.push(tint[0] * m, tint[1] * m, tint[2] * m); }
      if (ground) { const v0 = 0, v1 = 1, a = acc / 16; sp.push(x0, 0, z0, x1, 0, z1, x1, 4, z1, x0, 0, z0, x1, 4, z1, x0, 4, z0); su.push((acc - L) / 16, v0, a, v0, a, v1, (acc - L) / 16, v0, a, v1, (acc - L) / 16, v1); for (let k = 0; k < 6; k++) sc.push(...(STREET ? [dim * .3, dim * .36, dim * .5] : [dim, dim, dim])); } }
    // 바깥쪽을 보게(다각형이 시계 방향이면 뒤집힘)
    let area = 0; for (let i = 0; i < n; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % n]; area += x0 * z1 - x1 * z0; }
    const fix = (P, U, C) => { if (area > 0 && C) for (let i = 0; i < C.length; i += 9) for (let k = 0; k < 3; k++) { const t = C[i + 3 + k]; C[i + 3 + k] = C[i + 6 + k]; C[i + 6 + k] = t; }
      if (area > 0) for (let i = 0; i < P.length; i += 9) { for (let k = 0; k < 3; k++) { const t = P[i + 3 + k]; P[i + 3 + k] = P[i + 6 + k]; P[i + 6 + k] = t; } const j = i / 9 * 6; for (let k = 0; k < 2; k++) { const t = U[j + 2 + k]; U[j + 2 + k] = U[j + 4 + k]; U[j + 4 + k] = t; } } };
    fix(pos, uv, col); fix(sp, su);
    const mk = (P, U, C) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g; };
    wallGeo[b.k].push(mk(pos, uv, col)); if (sp.length) storeGeo.push(mk(sp, su, sc));
    if (H < 80 && Math.hypot(p[0][0] - FX, p[0][1] - FZ) < 320) { const pp = [], pu = [], pc = []; let ac = 0; for (let i = 0; i < n; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % n], L = Math.hypot(x1 - x0, z1 - z0);
        pp.push(x0, H, z0, x1, H, z1, x1, H + .9, z1, x0, H, z0, x1, H + .9, z1, x0, H + .9, z0); pu.push(ac / 3, 0, (ac + L) / 3, 0, (ac + L) / 3, .3, ac / 3, 0, (ac + L) / 3, .3, ac / 3, .3); ac += L; for (let k = 0; k < 6; k++) pc.push(.72 * dim, .72 * dim, .74 * dim); }
      fix(pp, pu, pc); roofGeo.push(mk(pp, pu, pc)); }
    try { const rg = flatGeo([p], H, 6, true); const c = new Float32Array(rg.attributes.position.count * 3).fill(.55 * dim); rg.setAttribute('color', new THREE.BufferAttribute(c, 3)); roofGeo.push(rg); } catch (e) { }
    const cx = p.reduce((a, v) => a + v[0], 0) / n, cz = p.reduce((a, v) => a + v[1], 0) / n; roofTops.push([cx, cz, H, b]); }
  const roofTex = K.groundTex('concrete', { color: 0x8a8a88, panels: 3, seed: 45 }); roofTex.wrapS = roofTex.wrapT = THREE.RepeatWrapping;
  const bMats = [];
  for (const k of KINDS) if (wallGeo[k].length) { const m = texMat(FTX[k], { vc: true }); bMats.push(m); B.add(new THREE.Mesh(merge(wallGeo[k]), m)); }
  if (storeGeo.length) { const m = texMat(storeTex, { vc: true }); bMats.push(m); B.add(new THREE.Mesh(merge(storeGeo), m)); }
  if (roofGeo.length) { const m = texMat(roofTex, { vc: true }); bMats.push(m); B.add(new THREE.Mesh(merge(roofGeo), m)); }
  // 옥상: 물탱크·실외기·옥상 광고판 틀(한국 도심 옥상)
  const redM = basic(0xff2a1a), stairM = toon(0x8a8682), ductM = toon(0x6a6e74);
  for (const [cx, cz, H, b] of roofTops) { const q = b.s; if (Math.hypot(cx - FX, cz - FZ) > 260) continue;
    if (q > .15 && q < .7 && H < 70) box(D, 3, 2.8, 3.2, cx + 2, H, cz - 1.5, stairM);   /* 계단실 */
    if (q > .55) { box(D, 4, .5, .5, cx - 1, H + .6, cz + 2, ductM); box(D, .5, 1.1, .5, cx - 3, H, cz + 2, ductM); }   /* 덕트 */
    if (occ && Math.floor(q * 997) % 7 === 0) { box(D, .12, 3.5, .12, cx, H, cz, toon(0x2a2e34)); box(D, .5, .35, .5, cx, H + 3.5, cz, redM); K.glow(D, cx, H + 3.7, cz, 3.2, 3.2, 0xff2a1a, occN ? .85 : .5); }   /* 보수 감시등 */
    if (q < .45 && H < 40) cyl(D, .8, .8, 1.6, cx + (q - .2) * 4, H, cz, toon(q < .2 ? 0x4a7aa8 : 0xa8a8a0), 10);
    if (q > .3 && q < .8) box(D, 1.1, .8, .8, cx - 1.5, H, cz + 1, toon(0xb8bcc0));
    if (q > .85 && H < 35) { box(D, .15, 3, .15, cx - 3, H, cz, toon(0x3a3e44)); box(D, .15, 3, .15, cx + 3, H, cz, toon(0x3a3e44)); K.sign(S, (ADV ? ADV.list.map(a => a.name) : ['○○빌딩', '임대 문의', '한빛 학원', '대성 상가'])[Math.floor(q * 40) % (ADV ? ADV.list.length : 4)], occ ? '#1a1c20' : '#0c1a2a', occ ? '#4a4a52' : '#7fe8ff', 6, 1.6, cx, H + 3.6, cz + .1, { w: 192, h: 48, glow: occ ? 0 : night ? 10 : 3 }); } }

  // ── 간판 숲(을지로·종로 뒷골목): 전장 쪽을 보는 벽마다 7m 칸 × 층마다 가로 간판, 모서리에 세로 간판. 글자 하나에 색 한 벌(그림 한 장에 다 들어가게) ──
  const SG0 = ['공구', '조명', '인쇄', '전기 자재', '철물', '타일', '페인트', '국밥', '분식', '약국', '열쇠', '커피', '호프', '백반', '복사', '도장', '간판', '을지 상회', '대성 전기', '한일 공구', '중앙 조명', '제일 인쇄', '순댓국', '칼국수', '김밥', '빵집', '꽃집', '안경'];
  const SU = ['치과', '내과', '한의원', '영어 학원', '수학 교실', '당구장', 'PC방', '노래방', '미용실', '태권도', '부동산', '세무사', '법무사', '헬스', '스크린 골프', '사진관', '고시원', '피아노', '독서실', '기원', '디자인', '설계 사무소', '무역', '여행사'];
  const SV = ['노래방', '당구장', '학원', '한의원', 'PC방', '세무사', '인쇄소', '여관', '사우나', '치과'];
  const awnM = (occ ? [0x3a3430, 0x34383e, 0x40342e] : [0xb8402a, 0x2a6a8a, 0x3a7a4a, 0xc89a3a]).map(c => toon(night ? K.shade(c, .7).getHex() : c));
  const SBG_LIT = ['#d89a1a', '#1a6a7a', '#f0e6c8', '#c8302a', '#13304a', '#2a8a9a'];
  const SBG = ['#13304a', '#4a2a14', '#1a3a2a', '#5a1a22', '#2a2a4a', '#f0e6c8', '#c8302a', '#1a5aa0', '#e8e8e0', '#2a6a3a', '#d89a1a'];
  const hashS = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const style = t => { const bg = (occN ? SBG_LIT : SBG)[hashS(t) % (occN ? SBG_LIT : SBG).length], light = bg === '#f0e6c8' || bg === '#e8e8e0' || bg === '#d89a1a'; return occ && !(occN && hashS(t) % 5 < SLIT) ? ['#1a1c20', '#4a4a52'] : [bg, light ? (hashS(t) % 2 ? '#a0201a' : '#1a2a5a') : (hashS(t) % 3 ? '#f4f0e8' : '#ffd24a')]; };
  const gl = occ ? (occN ? 6 : 0) : night ? 8 : 1.5, litSign = t => !occ || (occN && hashS(t) % 5 < SLIT);
  { let si = 0; for (const b of data.near) { if (b.k === 'apt') continue; const p = b.p, n = p.length; if (STREET && (WIDE || toStreet(...p[0])[1] < 0) && Math.abs(toStreet(...p[0])[0] - FS) < 110) continue; let cx = 0, cz = 0; for (const v of p) { cx += v[0]; cz += v[1]; } cx /= n; cz /= n; if (Math.hypot(cx - FX, cz - FZ) > 160) continue;
    let area = 0; for (let i = 0; i < n; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % n]; area += x0 * z1 - x1 * z0; }
    const floors = b.k === 'glass' ? 1 : Math.max(1, Math.min(5, Math.floor(b.h / 3.4) - 1));
    for (let i = 0; i < n; i++) { const [x0, z0] = p[i], [x1, z1] = p[(i + 1) % n], L = Math.hypot(x1 - x0, z1 - z0); if (L < 4) continue;
      let nx = (z1 - z0) / L, nz = -(x1 - x0) / L; if (area < 0) { nx = -nx; nz = -nz; }
      const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if ((FX - mx) * nx + (FZ - mz) * nz < 6) continue;   // 전장 쪽(도로 쪽)을 보는 벽만
      const ry = Math.atan2(nx, nz), segs = Math.max(1, Math.round(L / 7.5)), sl = L / segs;
      for (let j = 0; j < segs; j++) { const a = (j + .5) / segs, px = x0 + (x1 - x0) * a + nx * .16, pz = z0 + (z1 - z0) * a + nz * .16;
        for (let f = 0; f < floors; f++) { si++; const q = ((si * 2654435761) >>> 0) / 4294967296; if (f > 0 && q < .3) continue;
          const t = f === 0 ? SG0[si % SG0.length] : SU[(si * 7) % SU.length], [bg, fg] = style(t), w = Math.min(sl * .86, f === 0 ? 7 : 5.5), h = f === 0 ? 1.15 : .95;
          if (f === 0) {   /* 1층: 간판 뒤 받침(돌출) + 차양 + 젖은 길에 비친 빛 */
            box(D, w + .25, h + .25, .3, px + nx * .0, 4.3 - h / 2 - .12, pz + nz * .0, toon(0x2a2c30), { ry });
            K.sign(S, t, bg, fg, w, h, px + nx * .17, 4.3, pz + nz * .17, { w: 192, h: 40, glow: gl, ry });
            if (night && litSign(t)) K.glow(D, px + nx * .5, 4.3, pz + nz * .5, w * 1.5, h * 2.6, new THREE.Color(bg).lerp(new THREE.Color(0xffffff), .35).getHex(), .3, { ry });
            if (q > .3 && b.k !== 'glass') { const am = awnM[si % awnM.length]; box(D, w * .95, .14, 1.4, px + nx * .7, 3.35, pz + nz * .7, am, { ry }); box(D, w * .95, .45, .06, px + nx * 1.4, 2.95, pz + nz * 1.4, am, { ry }); }
            if (night && litSign(t)) K.pool(D, px + nx * 5, pz + nz * 5, w * .9, 5, new THREE.Color(bg).lerp(new THREE.Color(0xffffff), .3).getHex(), Math.min(.4, .16 * WET), .05);
          } else { K.sign(S, t, bg, fg, w, h, px, 3.4 * f + 4.6, pz, { w: 192, h: 40, glow: gl, ry }); if (night && litSign(t) && q > .6) K.glow(D, px + nx * .4, 3.4 * f + 4.6, pz + nz * .4, w * 1.4, h * 2.4, new THREE.Color(bg).lerp(new THREE.Color(0xffffff), .35).getHex(), .22, { ry }); } } }
      if (b.h > 9 && floors > 1 && Math.abs(i + Math.round(cx)) % 2 === 0) { const t = SV[Math.abs(i + Math.round(cz)) % SV.length], hh = Math.min(7, b.h - 5), sx = x0 + (x1 - x0) * (1.2 / L) + nx * 1, sz = z0 + (z1 - z0) * (1.2 / L) + nz * 1;
        K.sign(S, t, occ && !(occN && SLIT && hashS(t) % 2 === 0) ? '#16161c' : '#1a1030', occ && !(occN && SLIT && hashS(t) % 2 === 0) ? '#3e3a46' : ['#ff7ad0', '#7fe8ff', '#ffd24a', '#ff8a5a'][hashS(t) % 4], 1, hh, sx, 5.2 + hh / 2, sz, { w: 36, h: 160, glow: gl * 2, vertical: true, ry: ry + Math.PI / 2 }); } } } }
  if (night && !occ) for (let k = 0; k < 18; k++) K.glow(SG, FS + (k - 9) * 9, 5, k % 2 ? 17.5 : -26.5, 6, 3, [0xffd0a0, 0xff9ad8, 0x9ae8ff][k % 3], .1);

  // ── 거리 가구(거리 좌표 s, t): 하천 쪽 가로등, 신호등, 가로수, 버스·택시(전장 밖 장식) ──
  const iron = toon(0x4a525c), bedG = new THREE.Group(); bedG.position.y = -DEPTH + .3; SG.add(bedG);
  const nearBr = s => Math.abs(s - 13) < 6 || Math.abs(s - 212) < 10;
  if (OLD) for (let s = -160; s <= 260; s += 20) for (let t of [-12.9, 12.6]) { if (nearBr(s) || onRoad(s, t) || (STREET && t > 0 && Math.abs(s - FS) < 60)) continue; const d = t < 0 ? -1 : 1; t += bend(s);   // 난간 옆 가로등: 팔이 도로 쪽으로
    box(SG, .16, 8.5, .16, s, 0, t, iron); if (occ && Math.round(s / 20) % 3 === 0) { box(SG, .3, .3, .3, s, 6.2, t + d * .2, redM); K.glow(SG, s, 6.35, t + d * .4, 1.6, 1.6, 0xff2a1a, occN ? .7 : .4); } box(SG, .1, .1, 2, s, 8.4, t + d * 1, iron); box(SG, .55, .16, .8, s, 8.3, t + d * 2, toon(0x2a2e34)); K.glow(SG, s, 8.1, t + d * 2, 2.4, 1.6, LAMP, night ? .7 : .16); if (night) K.pool(SG, s, t + d * 4, 9, 7, LAMP, .22); }
  if (OLD) for (const s0 of [-46, 52, 128]) for (const t of [-28, -13.4, 12.9, 18.6]) { if (onRoad(s0, t)) continue; const d = t < -20 || t > 15 ? (t < 0 ? 1 : -1) : (t < 0 ? -1 : 1); box(SG, .14, 4.2, .14, s0 + 3.6, 0, t, iron); box(SG, .3, 1.1, .45, s0 + 3.6, 3.2, t, toon(0x1e2024));
    for (let k = 0; k < 3; k++) box(SG, .05, .22, .22, s0 + 3.6 - .17, 3.35 + k * .32, t, basic([0xff4a3a, 0xffc040, 0x40e080][k], { transparent: true, opacity: k === 2 ? 1 : .35 })); }
  const leafM = (occN ? [0x1c2432, 0x202838, 0x18202c] : occ ? [0x8a8040, 0x7a7038, 0x9a9048] : [0xd8b434, 0xb8a030, 0x9aa83a]).map(c => toon(c)), barkM = toon(occN ? 0x14181f : 0x4a3a2a);
  const ico = new THREE.IcosahedronGeometry(1, 1);
  const ginkgo = (parent, x, z, sc = 1, seed = 0) => { const q = rnd(Math.floor(Math.abs(x * 13 + z * 7)) + seed + 1); cyl(parent, .2 * sc, .3 * sc, 3.4 * sc, x, 0, z, barkM, 6);
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(ico, leafM[k % 3]); const rr = (1.05 + q() * .45) * sc; m.scale.set(rr, rr * (1.1 + q() * .25), rr); m.position.set(x + (q() - .5) * 1.3 * sc, (4.0 + k * .85 + q() * .4) * sc, z + (q() - .5) * 1.4 * sc); m.rotation.set(q() * 3, q() * 3, 0); parent.add(m); } };
  if (OLD) for (let s = -200; s <= 280; s += 8.5) for (const t of [-28.2, 18.8]) { if (inField(s, t, 1) || nearBr(s) || onRoad(s, t) || (STREET && t > 0 && Math.abs(s - FS) < 60) || (VR && VR.theme === 'relay' && t < 0 && Math.abs(s - FS - 14) < 21)) continue; ginkgo(SG, s + (r() - .5), t); }
  // 서울 시내버스·택시(브랜드 없음): 북쪽 도로 위. 점령 때는 버려진 채 먼지
  const vehicle = (parent, kind, s, t, ry = 0) => { const g = new THREE.Group(); g.position.set(s, 0, t); g.rotation.y = ry; parent.add(g); const k = occ ? .55 : 1;
    if (kind === 'bus') { const c = toon(K.shade([0x2a6fd0, 0x3aa04a, 0x2a6fd0][Math.floor(Math.abs(s)) % 3], k).getHex()); box(g, 11, 2.9, 2.5, 0, .45, 0, c); box(g, 10.4, .9, 2.52, 0, 1.75, 0, basic(night && !occ ? 0xf0dca8 : 0x1e2a34)); box(g, 11, .18, 2.5, 0, 3.35, 0, toon(0xd8dce0));
      K.sign(g, String(100 + Math.floor(Math.abs(s * 7)) % 700), '#101418', occ ? '#5a5a60' : '#ffc040', 1.1, .45, 5.51, 2.9, 0, { w: 64, h: 24, glow: occ ? 0 : 4, ry: Math.PI / 2 }); for (const x of [-3.6, 3.4]) for (const z of [-1.15, 1.15]) cyl(g, .5, .5, .3, x, .5, z, toon(0x15171a), 10, { rx: Math.PI / 2 }); }
    else { const c = toon(K.shade(kind === 'taxi' ? 0xe8782a : 0xd8dce0, k).getHex()); box(g, 4.6, .8, 1.8, 0, .35, 0, c); box(g, 2.4, .65, 1.7, -.2, 1.15, 0, c); box(g, 2.3, .5, 1.72, -.2, 1.2, 0, basic(0x1e2a34)); if (kind === 'taxi') box(g, .6, .25, .3, -.2, 1.8, 0, basic(occ ? 0x5a5a60 : 0xfff0c0));
      for (const x of [-1.5, 1.5]) for (const z of [-.85, .85]) cyl(g, .34, .34, .24, x, .34, z, toon(0x15171a), 10, { rx: Math.PI / 2 }); }
    K.blob(g, 0, 0, kind === 'bus' ? 12 : 5.4, 3, .45); };
  if (OLD) for (const [kind, s, t, ry] of [['bus', -30, -22.5, 0], ['taxi', -8, -17, Math.PI], ['car', 3, -23, 0], ['bus', VR && VR.theme === 'market' ? 61 : 62, -17, Math.PI], ['taxi', 84, -23, .05], ['car', 96, -17.5, Math.PI], ['taxi', 70, 15.4, 0], ['car', 108, 15.6, 0], ['bus', 150, -22.5, 0], ['taxi', -70, -17, Math.PI], ['car', -96, 15.5, 0]])
    if (!inField(s, t, 4) && !onRoad(s, t) && !(VR && VR.theme === 'relay' && s > 100)) vehicle(SG, kind, s, t, ry + (occ ? (r() - .5) * .5 : 0));

  // ── 밤: 물길 산책로 볼라드 등과 빛웅덩이(기체가 서는 띠를 한 단계 밝게), 물에 길게 비친 간판 빛 ──
  if (night && OLD) { const bl = basic(WX.lamp ?? 0xffd08a), REF = SLIT === 0 ? [0xff4a30, 0x4a78c8, 0xff6a40, 0x4a78c8, 0xff4a30] : [0xffb040, 0x40d8e8, 0xffc860, 0x3ab8c8, 0xff7a5a];
    for (let s = -150; s <= 300; s += 9) for (let t0 of [-10.9, 10.9]) { if (nearBr(s) || onRoad(s, t0)) continue; const d = -Math.sign(t0); t0 += bend(s);
      box(bedG, .25, .9, .25, s, 0, t0, toon(0x2a3040)); box(bedG, .3, .12, .3, s, .9, t0, bl); K.pool(bedG, s, t0 + d * 3.4, 10, 8, WX.lamp ?? 0xffc070, (occN ? .5 : .4) * GLW, .04); }
    if (!CNL) for (let x = -200; x <= 320; x += 4.5) { const zc = zAtChannel(x); if (zc == null) continue; const k = Math.abs(Math.round(x * 3.7)) % REF.length; if (k === 0) continue;
      for (const sd of [-1, 1]) { const m = K.pool(CH, x + sd * 1.1, zc + sd * 2.2, .9, 4.2, REF[(k + (sd > 0 ? 2 : 0)) % REF.length], SLIT ? Math.min(.75, .45 * WET) : .14, -DEPTH + .46); m.rotation.z = 0; } } }
  // ── 청계천 바닥 꾸밈: 물가 수풀, 돌 테두리 ──
  { const reedM = toon(occ ? 0x5a6040 : 0x6a8a3a), reedM2 = toon(occ ? 0x7a7050 : 0xb8a860), edgeM = toon(0xb0a898);
    if (OLD) for (let s = -190; s <= 470; s += 2.2) for (const t0 of [-4.2, 4.2]) { if (onRoad(s, t0)) continue; if (inField(s, t0, 0) && BED) { if ((s + t0) % 3 < 1.5) continue; }   // 물길 전장 안은 듬성듬성
      const q = (Math.sin(s * 12.9 + t0) + 1) / 2; const tb = t0 + bend(s); box(bedG, 2, .25, .5, s, 0, tb + Math.sign(t0) * .1, edgeM); if (q > .35 && !STREET) cyl(bedG, .2, .55, .7 + q * .6, s + .4, .2, tb + Math.sign(t0) * .9, q > .7 ? reedM2 : reedM, 5); } }

  // 물길 전장: 카메라가 앞쪽 돌벽·도로 판을 비우면 그 아래 빈 땅이 화면 아래에 넓게 보임 → 산책로 돌바닥을 남쪽으로 이어 깔고 배수로 줄과 빛웅덩이를 놓음(평소엔 도로 판에 가려 안 보임)
  // 비우기 셰이더를 받지 않게 거리 묶음(SG) 밖, 거리 좌표 묶음(shift)에 바로 두고, 줄눈·배수로·빛웅덩이는 무늬 한 장(14m)에 그려 그리기 한 번으로 끝냄
  if (BED) { const px = 256, tex = K.canvasTex(px, px, g => { const q = rnd(45), n = 14, c = px / n; g.fillStyle = night ? '#3a4152' : '#8a8478'; g.fillRect(0, 0, px, px);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = `rgba(${night ? '120,140,190' : '255,250,235'},${.03 + q() * .09})`; g.fillRect(x * c + 1, y * c + 1, c - 2, c - 2); }
      g.fillStyle = night ? '#262c3a' : '#5a564e'; g.fillRect(0, px * .06, px, 7);
      if (night) { const gr = g.createRadialGradient(px / 2, px * .55, 4, px / 2, px * .55, px * .4); gr.addColorStop(0, `rgba(255,192,112,${occN ? .2 : .16})`); gr.addColorStop(1, 'rgba(255,192,112,0)'); g.fillStyle = gr; g.fillRect(0, 0, px, px); } }, { linear: true, repeat: true });
    const m = new THREE.Mesh(flatGeo([[[FS - 130, 10.8], [FS + 130, 10.8], [FS + 130, 130], [FS - 130, 130]]], -DEPTH + .27, 14), texMat(tex)); m.name = 'southBed'; shift.add(m); }

  // ── 점령·해방 꾸밈(거리 좌표). 남쪽(카메라 기본 맞은편) 건물 앞에 경고 화면, 하천 양 끝 바리케이드 ──
  const poleScreen = (s, y, t, w, h, k, ry) => { box(SG, .3, y - h / 2, .3, s, 0, t, iron); return [s, y, t, w, h, k, ry]; };
  const bedY = !BED ? 0 : 0;
  if (!OFF.dress) O.dress(SG, SG, ST, { boss: VR ? { name: opt.bossName || '어둑시니', x: FS + 14, y: WIDE ? 8 : 5.6, z: -43.5 + NZ, w: WIDE ? 24 : 17, ry: 0, proj: [FS + 34, -20 + NZ, 16] } : { name: opt.bossName || '어둑시니', x: FS, y: 15, z: 18.4, w: 7, ry: Math.PI, proj: [FS + 30, !BED ? -16 : 14, 16] },
    screens: [...(WIDE ? [] : [poleScreen(FS - 26, 9, 17.6, 4, 2, 0, Math.PI), poleScreen(FS + 22, 10, 17.6, 4, 2, 2, Math.PI)]), ...(STREET ? [poleScreen(FS + VR.screen, 8.6, -30.4, 3.6, 1.8, 1, 0)] : [poleScreen(FS - 6, 10, -27.4, 5, 2.5, 1, 0), poleScreen(FS + 36, 8, -27.4, 3, 1.5, 3, 0)])],
    barricades: STREET ? [[FS - FIELD.w / 2 - 7, FT, 21, Math.PI / 2], [FS + FIELD.w / 2 + 7, FT, 21, Math.PI / 2]] : [[FS - FIELD.w / 2 - 6, -20.5, 13, Math.PI / 2], [FS + FIELD.w / 2 + 6, -20.5, 13, Math.PI / 2], [FS - FIELD.w / 2 - 6, 15.6, 6, Math.PI / 2], [FS + FIELD.w / 2 + 6, 15.6, 6, Math.PI / 2]],
    drones: VR ? [] : [[FS - 12, 16, -6], [FS + 18, 18, 6], [FS + 40, 20, -14]],
    lights: [[FS - 40, FS - 10, 6.4, -27.6], [FS + 6, FS + 38, 6.4, -27.6], [FS - 30, FS + 30, 6, 18.2]], banners: WIDE ? [] : [[FS - 20, 4, -12.7], [FS + 20, 4, -12.7], [FS - 20, 4, 12.4, Math.PI], [FS + 20, 4, 12.4, Math.PI]] });
  if (occ && !STREET) for (const s of [FS - FIELD.w / 2 - 6, FS + FIELD.w / 2 + 6]) { const g = new THREE.Group(); g.position.y = -DEPTH + .3; SG.add(g); O.barricade(g, s, 0, 22, { ry: Math.PI / 2, lampParent: g }); }   // 물길 바닥도 막음

  // ── 도로 전장(판별 변형, 2026-12-22 윤호 기준 그림): 젖은 어두운 아스팔트 + 흰 건널목 + 노란 가운데 선. 북쪽은 인도와 상가, 남쪽은 난간 너머 청계천 물길 ──
  // 노면은 전장 바닥(y 0 = 거리 높이 +0.1)보다 살짝 아래라 그림자·그을음이 그 위에 얹힘. 기체가 서는 가운데는 얼룩 없이, 물에 비친 빛은 뒤쪽 가장자리에만
  if (STREET && OLD) { const TN = TNR, TS = -4.7, MT = -15.5, TE = -3.6, Y = .085, x0 = FS - RX, x1 = FS + RX, X = (WIDE && WIDE.cross) || VR.cross || [-9, 9];
    const roadTex = K.canvasTex(256, 256, g => { const q = rnd(91); g.fillStyle = MOOD ? MOOD.road : SKIN ? '#33322f' : '#222833'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = q(); g.fillStyle = v < .5 ? 'rgba(12,16,24,.35)' : SKIN ? 'rgba(170,165,150,.10)' : 'rgba(120,140,170,.10)'; g.fillRect(q() * 256, q() * 256, 1 + q() * 2, 1); }
      for (let i = 0; i < 7; i++) { const y = q() * 256, gr = g.createLinearGradient(0, y - 14, 0, y + 14); gr.addColorStop(0, 'rgba(120,150,200,0)'); gr.addColorStop(.5, 'rgba(120,150,200,.06)'); gr.addColorStop(1, 'rgba(120,150,200,0)'); g.fillStyle = gr; g.fillRect(0, y - 14, 256, 28); } }, { linear: true, repeat: true });
    const quad = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]], put = (rings, y, tile, mat, name) => { const m = new THREE.Mesh(holed(merge(rings.map(q => flatGeo([q], y, tile)))), mat); m.name = name; m.userData.noMirror = true; shift.add(m); return m; };   // 카메라 앞 비우기 셰이더를 받지 않게 거리 묶음(SG) 밖에
    put([quad(x0, TN, x1, TS)], Y, 12, texMat(roadTex), 'road');
    put([quad(x0, TN - 60, x1, TN), quad(x0, TS, x1, TE)], Y + .13, 3, texMat(sideTex), 'walk');   // 인도와 난간 밑 턱
    const kerb = new THREE.MeshToonMaterial({ color: SKIN ? 0x74716a : 0x6a7488, gradientMap: K.grad }); for (const t of [TN, TS]) box(shift, RX * 2, .15, .22, FS, Y, t, kerb);
    if (!OFF.rail) {
    { const L = RX * 2, g = new THREE.PlaneGeometry(L, DEPTH); const uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) * L / 4, uv.getY(i) * DEPTH / 2); const m = new THREE.Mesh(g, texMat(stoneTex, { color: 0x5a6c94 })); m.position.set(FS, -DEPTH / 2 + .1, TE); shift.add(m); }   // 덮은 노면의 앞면(물길 쪽 돌벽)
    // 난간: 굵은 기둥 + 위아래 가로대 + 살
    const rail = toon(SKIN ? 0x7a7a76 : 0x7f8da6), post = toon(SKIN ? 0x5c5b57 : 0x566278); for (let x = x0; x <= x1; x += 4) box(SG, .3, 1.25, .3, x, Y + .13, TE - .2, post); for (const [y, h] of [[1.12, .14], [.32, .08]]) box(SG, RX * 2, h, .14, FS, y, TE - .2, rail);
    { const n = Math.floor(RX * 2 / .8), im = []; for (let i = 0; i < n; i++) { const x = x0 + i * .8, g = new THREE.PlaneGeometry(.09, .8); g.translate(x, .76, TE - .2); im.push(g.toNonIndexed()); } SG.add(new THREE.Mesh(merge(im), rail)); }
    }
    // 노면 표시: 흰 것과 노란 것을 각각 한 덩어리로
    const wq = [], yq = [], clearX = (x, m) => X.every(c => Math.abs(x - c) > m), r4 = (a, b, c, d) => quad(FS + a, MT + b, FS + c, MT + d);
    if (!OFF.cross) {
    for (const c of X) { for (let z = -10; z <= 9.6; z += 1) wq.push(r4(c - 2.3, z, c + 2.3, z + .5)); for (const d of [-1, 1]) wq.push(d < 0 ? r4(c - 4.1, .5, c - 3.6, 10.2) : r4(c + 3.6, -10.4, c + 4.1, -.5)); }
    for (let x = -RX; x < RX; x += 1) if (clearX(x + .5, 4.2)) for (const z of [-.24, .1]) yq.push(r4(x, z, x + 1, z + .14));
    for (let x = -RX; x < RX; x += 7) if (clearX(x + 1.5, 5.6)) for (const z of [-5.3, 5.3]) wq.push(r4(x, z - .08, x + 3, z + .08));
    for (const z of [-10.7, 10.4]) for (let x = -RX; x < RX; x += 4) if (clearX(x + 2, 5)) yq.push(r4(x, z, x + 4, z + .12));
    }
    if (WIDE && WIDE.city) { const F = (a, b, c, d) => quad(FS + a, b + WIDE.field.st[1], FS + c, d + WIDE.field.st[1]), pads = [], MID = CNL && CNL.x0 + CNL.x1 === 0, CZ = CNL ? Math.max(CNL.z0 + 62, CNL.zf) : 0;   // 전장 좌표로 그림: 건물 둘레 보도, 가운데 대로와 북쪽 길의 차선·횡단보도
      for (const c of WIDE.covers) pads.push(F(c.pos[0] - c.size[0] / 2 - 2.2, c.pos[2] - c.size[2] / 2 - 2.2, c.pos[0] + c.size[0] / 2 + 2.2, c.pos[2] + c.size[2] / 2 + 2.2));
      if (CNL) pads.push(F(CNL.x0 - (MID ? 2.6 : .8), CZ, CNL.x0 - .5, CNL.z1 + 1.8), F(CNL.x1 + .5, CZ, CNL.x1 + (MID ? 2.6 : 2), CNL.z1 + 1.8), F(CNL.x0 - .5, CNL.z1 + .5, CNL.x1 + .5, CNL.z1 + 1.8));   // 물길 양쪽 보도
      put(pads, Y + .1, 3, texMat(sideTex), 'walk'); const kr = [], e = .22; for (const [[a, b], , [c, d]] of pads) kr.push(quad(a - e, b - e, c + e, b), quad(a - e, d, c + e, d + e), quad(a - e, b, a, d), quad(c, b, c + e, d)); put(kr, Y + .05, 1, new THREE.MeshBasicMaterial({ color: SKIN ? 0x4a4842 : 0x59647a }), 'walkEdge');
      const T3 = WIDE.s3, AV = T3 ? T3.av - 2.6 : 10.4, road = z => T3 ? T3.roads.every(c => Math.abs(z - c) > 9) : Math.abs(z + 14) > 9, mids = MID ? [-(CNL.x1 + T3.av) / 2, (CNL.x1 + T3.av) / 2] : [CNL ? T3 ? 7.4 : 5.6 : 0]; /* MID = 물길이 큰길 한가운데(양쪽에 찻길) */ for (const mid of mids) for (let z = -58; z < 27; z += 1) for (const x of [-.24, .1]) if (road(z)) yq.push(F(mid + x, z, mid + x + .14, z + 1)); if (MID) for (const mid of mids) for (let z = -56; z < 26; z += 8) for (const x of [-3.2, 3.2]) if (road(z) && road(z + 3) && T3.walks.every(c => Math.abs(z + 1.5 - c) > 4.5)) wq.push(F(mid + x - .07, z, mid + x + .07, z + 3)); /* 한 방향 두 차선(3.2m) */ if (!CNL) for (let z = -58; z < 26; z += 7) for (const x of (T3 && T3.lanes) || [-5.4, 5.4]) if (road(z)) wq.push(F(x - .08, z, x + .08, z + 3));
      for (const z of T3 ? T3.walks : [29.5, -3.8, -24.5]) for (let x = CNL && !MID && z < 20 ? .4 : -AV - .6; x <= AV; x += 1) if (!MID || x > CNL.x1 + 2.8 || x < CNL.x0 - 3.4) wq.push(F(x, z - 2, x + .5, z + 2)); for (let x = -98; x < 98; x += 7) if (Math.abs(x + 1.5) > (T3 ? T3.av + 2 : 14)) { const [w, y] = T3 ? T3.roads : [10.4, -14.2]; yq.push(F(x, y, x + 4, y + .15)); wq.push(F(x, w, x + 3, w + .12)); } }
    const mk = c => new THREE.MeshBasicMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); put(wq, Y + .006, 1, mk(SKIN ? 0xc2beb2 : 0xb4bece), 'mark'); put(yq, Y + .006, 1, mk(0xa8842e), 'markY');
    // 북쪽 인도 가로등: 팔이 도로 쪽, 불빛은 뒤쪽 가장자리에 옅게
    if (!OFF.lamps) for (let x = -66; x <= 66; x += 19) { const s = FS + x, t = TN - .8; box(SG, .2, 9, .2, s, 0, t, iron); box(SG, .14, .14, 2.6, s, 8.9, t + 1.2, iron); box(SG, .5, .16, 1, s, 8.76, t + 2.4, toon(0x2a2e34)); box(SG, .4, .05, .8, s, 8.7, t + 2.4, basic(LAMP)); K.glow(SG, s, 8.6, t + 2.6, 3.2, 2.2, LAMP, .75 * GLW); K.pool(SG, s, t + 3.4, 11, 7, LAMP, .3 * GLW, Y + .02); }
    if (WIDE && WIDE.city) for (const [x, z] of WIDE.lamps) for (const d of [-1, 1]) { const s = FS + x * d, t = z + WIDE.field.st[1], n = x > (WIDE.s3 ? 16 : 13) ? 0 : 1, k = n ? -d : 0, u = n ? 0 : 1; box(SG, .2, 8.4, .2, s, 0, t, iron); box(SG, n ? 2.4 : .14, .14, n ? .14 : 2.4, s + k * 1.2, 8.3, t + u * 1.2, iron); box(SG, .6, .14, .6, s + k * 2.3, 8.16, t + u * 2.3, basic(LAMP)); K.glow(SG, s + k * 2.3, 8, t + u * 2.3, 3, 2.2, LAMP, .7 * GLW); if (CNL && n && CNL.x0 + CNL.x1 === 0) K.pool(SG, s + d * 3.4, t, 9, 13, LAMP, .2 * GLW, Y + .13); else if (CNL && u && d < 0) K.pool(SG, s - 3.2, t + 2.5, 9.6, 12, LAMP, .2 * GLW, Y + .13); else K.pool(SG, s + k * 3, t + u * 3, 15, 13, LAMP, .2 * GLW, Y + .13); }
    // 젖은 노면에 길게 비친 간판 빛(뒤쪽 가장자리만)
    const RC = SLIT ? [0x38c8d8, 0xff5ab0, 0xffb040, 0x38c8d8, 0xff6a4a] : [0xff4a30, 0x5078c0]; for (let i = 0; i < 15; i++) { const x = -52 + i * 7.6 + (i * 37 % 5) * .5; K.pool(SG, FS + x, TN + 2.2 + (i % 3) * .4, .8, 5, RC[i % RC.length], Math.min(.4, .17 * WET), Y + .02); } }

  // ── 도로 전장 뒷줄: 가게 줄, 갈래 물길과 아치 다리, 버스·승용차, 옥상 감시탑 ──
  const CW3 = 3.2, beams = new THREE.Group(), beamTicks = [], wrecks = []; beams.name = 'beams'; shift.add(beams);
  let SQ = null;   // 거리 도구(옥상 감시탑을 엄폐물 건물에도 세울 때 씀)
  if (STREET) { const Q = SQ = makeStreetKit(THREE, K), g = new THREE.Group(); g.position.set(FS, 0, 0); SG.add(g); const BK = groups.blocks; BK.position.set(FS, 0, 0); const gb = new THREE.Group(); gb.position.x = FS; beams.add(gb); const [c0, c1] = CNL ? [CNL.x0, CNL.x1] : VR.canal;
    const plan = streetPlan(CNL ? { ...VR, canal: [c0, c1] } : VR, TNR, WIDE && WIDE.city ? 112 : RX); if (TALL) raiseStreet(plan);
    if (PL && PL.street) Object.assign(plan, PL.street({ plan, WIDE, TNR, rnd })); if (OFF.front) plan.front = []; if (OFF.back) plan.back = [];
    const lit = SLIT === 0 ? .12 : SLIT * .16, row = plan.front.map(o => { o.signs = ADV ? WC.adsFor(o, ADV.day ? 0 : lit) : WC.signsFor(o, Q.WORDS, lit); if (!SLIT) o.lit = 1; const b = WC.building(BK, o); return { x: o.x, w: b.W, H: b.H, z: o.z + b.D / 2, b }; }); await br();
    { const G1 = new WC.Geo(), L1 = new WC.Geo(); for (const o of [...plan.back, ...(WIDE ? WIDE.sides : [])]) WC.farBlock(G1, L1, SLIT ? o : { ...o, lit: .015 }); g.add(G1.mesh(WC.wallM)); if (!L1.empty) g.add(L1.mesh(WC.glowM)); } await br();
    if (!CNL && !OFF.brook) { const pg = new THREE.Group(); g.add(pg); Q.canal(pg, { x0: c0, x1: c1, z0: TNR - 3, z1: TNR - 60, waterMat: texMat(waveTex), water: beams.parent === shift ? gb : g, bridge: 8 }); WC.paint(pg, { k: 1, seed: 3 }); }
    // 버스와 승용차: 큰 탄이 가까이 떨어지면 터져 불탐(city-break.js). 합치지 않게 건물 묶음에 둠
    const vehicle = (b, x, z, r, hp, s) => { const w = new THREE.Group(); w.add(b); BK.add(w); wrecks.push({ group: b, x, z, r, hp, burn() { b.traverse(o => { if (!o.isMesh) return; if (o.userData.bk) { o.geometry = o.userData.bk.g; delete o.userData.bk; } o.material = Array.isArray(o.material) || o.material.transparent ? o.material : (o.name === 'painted' ? charM : WC.solid); }); b.rotation.x += .1; b.rotation.z += .07; b.position.y += .1; beamTicks.push(WC.fire(w, x + r * .2, 1.6, z + .9, 1.6 + r * .14, x), WC.smoke(w, x, 2.5, z, 2.6, 20, 6, x * .1)); } }); };
    const charM = WC.wallM.clone(); charM.color.multiplyScalar(.28); charM.userData = { wet: 1 };
    if (!OFF.cars) { const bx = CNL && Math.abs(VR.bus - (c0 + c1) / 2) < (c1 - c0) / 2 + 7.5 ? c1 + 8 : VR.bus, b = Q.bus(BK, bx, .12, TNR - 2, { num: ['271', '604', '153'][VR.seed % 3], on: false, ry: .05 }); b.rotation.x = .03; b.rotation.z = -.025; WC.paint(b, { k: 1, soot: .55, seed: VR.seed }); K.mergeStatic(b); vehicle(b, bx, TNR - 2, 6, 60, 1); } if (!OFF.cars) for (const [x, c, ry] of VR.cars) { const b = Q.car(BK, x, .2, TNR - 2.2, { color: c, ry: ry + .16 }); WC.paint(b, { soot: .5, seed: x }); K.mergeStatic(b); vehicle(b, x, TNR - 2.2, 3, 30, 1); }
    if (!OFF.scars) { const q = rnd(VR.seed * 19 + 3), G = new WC.Geo(), DC = new WC.Geo(), T0 = TNR, y = .2, free = x => !(x > c0 - 4 && x < c1 + 4) && !(VR.gaps || []).some(([a, b]) => x > a && x < b), nearBus = x => Math.abs(x - VR.bus) < 8 || VR.cars.some(c => Math.abs(x - c[0]) < 5);
      // 길가: 불탄 차, 뒤집힌 차, 모래주머니, 무너진 벽돌 더미, 쓰러진 전봇대. 싸우는 바닥에는 놓지 않음
      let k = 0; for (let x = -RX + 10; x < RX - 10; x += 7 + q() * 6) { if (!free(x) || nearBus(x)) continue; const t = k++ % 5; if (t === 0) WC.wreck(G, x, T0 - 1.9, (q() - .5) * .8, q, { y, col: [[.42, .2, .16], [.24, .28, .34], [.34, .33, .3]][k % 3] }); else if (t === 1) WC.heap(G, x, T0 - 2.4, 5.5 + q() * 3, 3, .9 + q() * .7, q, 14, [1, 1, 1], y); else if (t === 2) WC.sandbags(G, x, T0 - 1.2, 5, q, y); else if (t === 3) WC.wreck(G, x, T0 - 2.2, q() * 3, q, { y, flip: 1, col: [.34, .36, .4] }); else { G.box(9, .26, .26, x, y + .3, T0 - 1.6, 'pn1', [.42, .42, .42], { ry: .2, rz: .06 }); WC.heap(G, x - 3, T0 - 2.2, 3, 2, .5, q, 8, [1, 1, 1], y); } }
      for (let i = 0; i < 90; i++) { const x = (q() - .5) * RX * 1.9; G.chunk(.1 + q() * q() * .5, x, y + .05, T0 - q() * 4.4, q, [.6 + q() * .3, .6 + q() * .28, .58 + q() * .26]); }
      // 파인 길: 노면 뒤쪽 가장자리와 인도에
      for (let i = 0; i < 11; i++) { const x = -RX + 14 + i * (RX * 2 - 28) / 10 + (q() - .5) * 6; WC.crater(DC, x, T0 + (i % 3 ? 1.6 : -2.6), 1.5 + q() * 1.5, i % 3 ? .1 : .225); } for (const [x, z] of [[-31, -7.4], [28, -8.2], [-14.5, -7], [36, -22]]) WC.crater(DC, x, z, 1.9 + q(), .1);
      // 넓은 전장: 길 곳곳에 파인 자국, 보도 가장자리에 벽돌 더미·불탄 차·모래주머니(보도 위라 기체 길을 막지 않음)
      if (WIDE && WIDE.city) { const zt = WIDE.field.st[1]; for (const [x, z] of [[-44, 34], [38, 36], [-8, 33], [6, 12], [-6, -14], [30, -13], [-50, -17], [64, -12], [-74, 33], [80, 38], [-28, 11], [44, 9], [9, -40], [-88, -14], [-3, 52]]) if (!CNL || !CNL.size || Math.abs(x) > CNL.x1 + 4.5) WC.crater(DC, x, z + zt, 1.8 + q() * 1.9, .1);
        // 빈터: 밀어 버린 건물 터의 벽돌 더미, 가운데 큰 구덩이, 바닥에 박은 붉은 표시등 고리(모두 밟고 지나감)
        if (LAND === '빈터') { WC.crater(DC, -3, 14 + zt, 8.5, .1); WC.crater(DC, 9, 27 + zt, 4.5, .1); WC.crater(DC, -17, 30 + zt, 3.6, .1);
          for (const d of [-1, 1]) for (const [x, z, w, dp, hh] of [[19, 24.5, 9, 5, .75], [24, 17.5, 6, 6, .65], [17, 1, 6, 4.5, .7], [22.5, -1.5, 4, 3, .5]]) WC.heap(G, x * d, z + zt, w, dp, hh, q, 16, [1, 1, 1], .12);
          for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, x = Math.cos(a) * 27, z = 13 + Math.sin(a) * 20; box(SG, .7, .16, .7, FS + x, .1, z + zt, toon(0x171b23)); box(SG, .44, .08, .44, FS + x, .25, z + zt, basic(0xff3a22)); K.pool(SG, FS + x, z + zt, 4.6, 4.6, 0xff2a1a, .24, .24); } K.pool(SG, FS, 13 + zt, 62, 48, 0xff2a1a, .035, .2); }
        let j = 0; for (const c of WIDE.covers) { const [x, , z] = c.pos, zf = z + c.size[2] / 2 + 1.1 + zt, u = x + (q() - .5) * c.size[0] * .6, t = j++ % 5, y2 = .19; if (t === 0) WC.wreck(G, u, zf + .5, (q() - .5) * .5, q, { y: y2, col: [[.42, .2, .16], [.24, .28, .34], [.34, .33, .3]][j % 3] }); else if (t < 3) WC.heap(G, u, zf, 4 + q() * 3.5, 2.6, .7 + q() * .8, q, 10, [1, 1, 1], y2); else if (t === 3) WC.sandbags(G, u, zf + .3, 5, q, y2); else WC.heap(G, u, zf, 3, 2, .5, q, 7, [1, 1, 1], y2); }
        for (let i = 0; i < 150; i++) { const x = (q() - .5) * 190, z = (q() - .5) * 112; if (CNL && x > CNL.x0 - 1 && x < CNL.x1 + 1 && z < CNL.z1 + 1) continue; G.chunk(.08 + q() * q() * .32, x, .1, z + zt, q, [.55 + q() * .25, .55 + q() * .23, .54 + q() * .22]); }
        // 전장 안 옥상 감시탑의 붉은 빛줄기: 탑은 건물과 함께 무너지므로 그때 빛도 끔
        if (occ) for (const c of WIDE.covers) if (c.tower) { const n0 = gb.children.length, f = Q.guardTower(new THREE.Group(), gb, c.pos[0], c.size[1], c.pos[2] - c.size[2] * .2 + zt, { h: 4.6, aim: [c.pos[0] + c.tower, .5, c.pos[2] + 20 + zt], phase: c.pos[0] }), beam = gb.children[n0]; beamTicks.push(t => { beam.visible = !(covers[c.id] && covers[c.id].stage >= 2); f(t); }); }
        const B2 = WIDE.covers.filter(c => c.b.hurt === 2).filter((c, i) => i % 3 === 0).slice(0, 4); for (const c of B2) beamTicks.push(WC.smoke(gb, c.pos[0], c.size[1] - 1, c.pos[2] + zt, 3.6, 24, 6, c.pos[0] * .1)); }
      g.add(G.mesh(WC.wallM)); const dm = DC.mesh(WC.decalM); dm.renderOrder = 1; dm.name = 'markCrater'; dm.userData.noMirror = true; const dg = new THREE.Group(); dg.position.x = FS; dg.add(dm); shift.add(dg);
      // 잔불과 연기 기둥
      for (const b of plan.front.filter(o => o.hurt === 2 && Math.abs(o.x) < 60).slice(0, 3)) beamTicks.push(WC.fire(gb, b.x + (b.seed % 2 ? 1 : -1) * b.nx * CW3 * .3, b.floors * 3.2 + 1.2, b.z + b.nz * 1.6 - 2, 2, b.seed), WC.smoke(gb, b.x + (b.seed % 2 ? 1 : -1) * b.nx * CW3 * .3, b.floors * 3.2 + 3, b.z + b.nz * 1.6 - 3, 4, 24, 7, b.seed * .13)); for (const [x, z, s] of [[-46, -60, 9], [30, -78, 12]]) beamTicks.push(WC.smoke(gb, x, 12, TNR + z + 26, s, 46, 8, x * .1)); }
    const tall = row.filter(b => Math.abs(b.x) < 44), used = new Set(), sc = (b, f) => Math.abs(b.x - f) + b.H * 3, at = f => tall.reduce((a, b) => !used.has(b) && (used.has(a) || sc(b, f) < sc(a, f)) ? b : a);   // 화면 안에 탑이 다 보이게 낮은 건물을 먼저 고름
    if (occ && !OFF.towers && tall.length) for (const [f, dx, k] of VR.towers) { const b = at(f); if (used.has(b)) continue; used.add(b); beamTicks.push(Q.guardTower(g, gb, b.x, b.H, b.z - 5.5, { h: 4.4, aim: [b.x + dx, .5, TNR - .9], phase: k * 2.1 })); } }

  // ── 판별 꾸밈(부딪히지 않는 풍경): 전장 북쪽(게임 카메라에 보이는 쪽) 위주 ──
  if (VR && !OFF.props) { const TH = VR.theme;
    if (TH === 'market') {   // 길을 건너는 전깃줄 다발 
      const wire = toon(0x11141a), ZW = -28.9 + NZ;
      for (let j = 0; j < 6; j++) { const s = FS - 38 + j * 15; box(SG, .3, 10, .3, s, 0, ZW, toon(0x4a4e56)); box(SG, 1.6, .14, .14, s, 9, ZW, toon(0x33373e)); box(SG, .7, 1, .6, s + .4, 7, ZW + .2, toon(0x5a5e66)); for (let w = 0; w < 4; w++) { const y = 9.2 - w * .35, sag = .5 + w * .25; for (let i = 0; i < 4; i++) { const f = u => y - sag * 4 * u * (1 - u), u = i / 4, v = (i + 1) / 4; const m = box(SG, Math.hypot(3.75, f(v) - f(u)), .05, .05, s + (u + .125) * 15, (f(u) + f(v)) / 2, ZW + (w % 2) * .5, wire); m.rotation.z = Math.atan2(f(v) - f(u), 3.75); } } } }
    if (TH === 'relay') {   // 북쪽 빈터에 세운 보수의 지휘 중계소: 층층 덩이 + 큰 문양 + 붉은 띠, 땅에 박은 붉은 표시등 줄
      const hull = toon(0x262c38), dk = toon(0x171b23), rd = basic(0xff3a22), x0 = FS + 14, z0 = -50 + NZ; box(SG, 30, 8, 12, x0, 0, z0, hull); box(SG, 20, 6, 10, x0, 8, z0, dk); box(SG, 10, 9, 8, x0, 14, z0, hull); box(SG, 30.2, .35, 12.2, x0, 7.2, z0, rd); box(SG, 20.2, .3, 10.2, x0, 13.2, z0, rd);
      for (const x of [-13, -8, 8, 13]) { box(SG, 1.2, 8 + Math.abs(x) * .8, 1.2, x0 + x, 8, z0 + 2, dk); K.glow(SG, x0 + x, 16.5 + Math.abs(x) * .8, z0 + 3, 3.4, 3.4, 0xff2a1a, .7); box(SG, .5, .5, .5, x0 + x, 16 + Math.abs(x) * .8, z0 + 2, rd); }
      for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) box(SG, .5, .5, .1, x0 + sx * (10.5 + k * 1), 4, z0 + 6.05, rd);
      for (let s = FS - 44; s <= FS + 44; s += 5.5) { box(SG, .3, .9, .3, s, 0, -28.4 + NZ, dk); box(SG, .34, .16, .34, s, .9, -28.4 + NZ, rd); }
      for (const [x, z] of [[-34, -36], [-27, -40], [-31, -47], [-8, -44], [40, -38]].map(([x, z]) => [x, z + NZ])) { box(SG, 5, 2.4, 2.4, FS + x, 0, z, dk); box(SG, 5.1, .2, 2.5, FS + x, 1.6, z, basic(MEND.orange)); }   /* 줄 맞춘 회수 상자 */ K.glow(SG, x0, 11, z0 + 7, 44, 18, 0xff3a22, .14); } }
  // 비: 선 다발 한 번 그리기, 움직임은 꼭짓점 셰이더(계산 부담 없음)
  let rainU = null;
  if (WX.rain && !SKIN) { const N = 700, q = rnd(77), P = new Float32Array(N * 6), E = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = (q() - .5) * 96, y = q() * 26, z = (q() - .5) * 64; P.set([x, y, z, x, y, z], i * 6); E[i * 2 + 1] = 1; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('end', new THREE.BufferAttribute(E, 1)); rainU = { t: { value: 0 } };
    const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ uniforms: rainU, transparent: true, depthWrite: false, vertexShader: 'uniform float t; attribute float end; varying float vE; void main(){ vec3 p = position; float y = mod(p.y - t * 34.0, 26.0); p.y = y + end * 1.7; p.x += end * .22; vE = end; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }', fragmentShader: 'varying float vE; void main(){ gl_FragColor = vec4(.66, .78, .92, .1 + .24 * vE); }' }));
    m.frustumCulled = false; m.renderOrder = 6; m.name = 'rain'; m.userData.keep = true; root.add(m); }

  // ── 엄폐물(전장 안). 수치는 layout.covers ──
  const rub = [toon(0x8a8070), toon(0x6a6458), toon(0x4a4a4e), toon(0x9a8a78)];
  const concA = toon(0x5f6775), concB = toon(0x525b6a), concD = toon(0x4a5260), concY = toon(0xb8902e);
  const jerseyG = new Map(), jerseyBlock = (g, L, h, x, z, mat, ry = 0) => { const k = L.toFixed(2) + h.toFixed(2); let q = jerseyG.get(k); if (!q) { const sh = new THREE.Shape(); [[-.52, 0], [.52, 0], [.52, .16 * h], [.24, .42 * h], [.17, h], [-.17, h], [-.24, .42 * h], [-.52, .16 * h]].forEach((v, i) => i ? sh.lineTo(...v) : sh.moveTo(...v)); q = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); q.translate(0, 0, -L / 2); q.rotateY(Math.PI / 2); jerseyG.set(k, q); }
    const m = new THREE.Mesh(q, mat); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); return m; };
  // 싸우는 구역 안 건물: 카메라와 기체 사이를 가리면 위쪽을 점무늬로 비움(골목에 들어가도 안 놓치게). 어느 건물을 비울지는 아래 setBlock 이 정함
  const GN = 12, hideU = { uGB: { value: Array.from({ length: GN }, () => new THREE.Vector4()) }, uGK: { value: new Array(GN).fill(0) }, uGY: { value: 1 } };
  const addHide = m => { if (m.userData.hide) return; m.userData.hide = m.userData.cut = 1; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, hideU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPh;').replace('#include <project_vertex>', '#include <project_vertex>\nvWPh = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWPh; uniform vec4 uGB[${GN}]; uniform float uGK[${GN}]; uniform float uGY;`)
        .replace('void main() {', `void main() {\n  { float a = 0.0; for (int i = 0; i < ${GN}; i++) if (uGK[i] > 0.0 && vWPh.x > uGB[i].x && vWPh.x < uGB[i].z && vWPh.z > uGB[i].y && vWPh.z < uGB[i].w) a = max(a, uGK[i] * smoothstep(uGY * 0.55, uGY, vWPh.y)); if (a > fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.75))) * 0.98 + 0.01) discard; }`); };
    m.customProgramCacheKey = () => 'seoulhide'; m.needsUpdate = true; };
  // 가로등과 같이 쓰는 합친 재질(이름 없는 공용 불빛)은 복사해서 표시함. 그대로 표시하면 카메라 앞 가로등 머리만 안 비워지고 공중에 남음
  const hideOwn = new Map(), mine = m => { if (m.userData.hide || (WC && (m === WC.wallM || m === WC.glowM))) return m; let c = hideOwn.get(m.uuid); if (!c) { c = m.clone(); hideOwn.set(m.uuid, c); } return c; };
  const hideAll = g => g.traverse(o => { if (!o.isMesh) return; o.material = Array.isArray(o.material) ? o.material.map(mine) : mine(o.material); [].concat(o.material).forEach(addHide); });
  // 카메라와 두 기체(점 목록 pts) 사이에 선 건물은 통째로 아래층만 남기고 비움(단면 보기). 갑자기 바뀌지 않게 서서히. 매 화면 부름
  const V3S = new THREE.Vector3(), ghost = new Map(), setBlock = (cam, pts, dt = 1 / 60, keep = null) => { if (!WIDE) return; WC.fx.bots(pts); if (canal) { const k = root.getWorldScale(V3S).x; canal.wade(pts.map(p => [p.x / k, p.z / k])); } const s = root.getWorldScale(new THREE.Vector3()).x, o = root.getWorldPosition(new THREE.Vector3()), P = 1.7, on = [];
    const [pa, pb] = pts, mids = pb ? [.25, .5, .75].map(t => ({ x: pa.x + (pb.x - pa.x) * t, y: pa.y + (pb.y - pa.y) * t, z: pa.z + (pb.z - pa.z) * t })) : [], cross = (a, b, B) => { let t0 = 0, t1 = 1; for (const [u, v, l, r] of [[a.x, b.x, B[0], B[1]], [a.z, b.z, B[2], B[3]], [a.y, b.y, -1, B[4]]]) { const d = v - u; if (Math.abs(d) < 1e-6) { if (u < l || u > r) return false; continue; } const m = (l - u) / d, n = (r - u) / d; t0 = Math.max(t0, Math.min(m, n)); t1 = Math.min(t1, Math.max(m, n)); } return t0 < t1; };
    for (const c of WIDE.covers) { const [w, h, d] = c.size, x0 = o.x + (c.pos[0] - w / 2 - P) * s, x1 = o.x + (c.pos[0] + w / 2 + P) * s, zc = c.pos[2], z0 = o.z + (zc - d / 2 - P) * s, z1 = o.z + (zc + d / 2 + P) * s, y1 = (h + (TALL ? c.tower && occ ? 8 : 4.5 : 2)) * s;   // 옥상의 계단실·물탱크·감시탑도 가리므로 그 높이까지
      let hit = false;
      // 가리는 것: 카메라와 기체 사이 / 두 기체 사이로 오가는 탄을 앞에서 덮는 건물(둘 사이에 낀 진짜 엄폐물은 그대로 보임) / 카메라 코앞의 벽과 물탱크
      if (!(keep && keep.includes(c.id))) { const B = [x0, x1, z0, z1, y1]; hit = pts.some(p => cross(cam, p, B)) || (TALL && pb && ((mids.some(p => cross(cam, p, B)) && !cross(pa, pb, B)) || (z1 > pa.z && z1 > pb.z && y1 + 4 * s > cam.y && Math.hypot(Math.max(x0 - cam.x, 0, cam.x - x1), Math.max(z0 - cam.z, 0, cam.z - z1)) < 9 * s))); }
      const k0 = ghost.get(c.id) || 0, k = Math.max(0, Math.min(1, k0 + (hit ? dt * 5 : -dt * 2.2))); ghost.set(c.id, k); if (k > 0) on.push([k, x0, z0, x1, z1]); }
    on.sort((a, b) => b[0] - a[0]); hideU.uGY.value = 4.2 * s; for (let i = 0; i < GN; i++) { const g = on[i]; hideU.uGK.value[i] = g ? g[0] : 0; if (g) hideU.uGB.value[i].set(g[1], g[2], g[3], g[4]); } };

  // 상가의 다음 부서진 모습을 컴퓨터가 쉬는 틈에 한 채씩 미리 만들어 둠(맞는 순간 만들면 5~20ms 멈칫)
  const nextShop = new Map(), todo = []; let idle = 0;
  const soon = f => { if (typeof requestIdleCallback !== 'function') return; todo.push(f); if (!idle) idle = requestIdleCallback(work); }, work = d => { idle = 0; if (d.timeRemaining() > 6) todo.shift()(); if (todo.length) idle = requestIdleCallback(work); };
  const builders = {
    // 물길가 돌난간: 이 빠진 돌 블록 두 단 + 모래주머니. 긴 쪽을 따라 세움
    bank(g, c, st, rr) { const [w, h, d] = c.size, along = d > w, L = along ? d : w, G = new WC.Geo(), P = (a, b) => along ? [b, a] : [a, b], B = (l, hh, t, a, y, b, nm, col, e) => { const [x, z] = P(a, b); G.box(along ? t : l, hh, along ? l : t, x, y, z, nm, col, e); }; K.blob(g, 0, 0, w + .7, d + .7, .45);
      if (st < 3) for (let r = 0; r < 5; r++) for (let a = -L / 2 + (r % 2 ? -.35 : 0); a < L / 2 - .2;) { const l = .62 + rr() * .4, lo = Math.max(a, -L / 2), hi = Math.min(a + l, L / 2), out = r > 3 ? .3 + st * .3 : r > 1 ? .05 + st * .24 : st * .08; a += l; if (hi - lo < .2 || rr() < out) continue; const k = .44 + rr() * .16; B(hi - lo - .04, h / 5 - .025, .62, (lo + hi) / 2, r * h / 5, (rr() - .5) * .12, 'conc', [k, k * .98, k * .94], { ry: (rr() - .5) * .07 * (r + st), back: 1 }); }
      const n = st === 3 ? 26 : 9 + st * 6; for (let i = 0; i < n; i++) { const s = .14 + rr() * rr() * (st === 3 ? .9 : .5), [x, z] = P((rr() - .5) * L, (rr() - .5) * 2); G.chunk(s, x, s * .2, z, rr, [.6, .59, .56]); }
      if (st < 2) for (const f of [-.3, .22]) for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) B(.6, .24, .4, f * L + (i - (6 - r) / 2 + .5) * .62, r * .22, .6, 'pn' + (i % 3), [.5, .46, .36], { ry: (rr() - .5) * .16 });
      if (st < 3) for (let i = 0; i < 5; i++) B(.06, .5 + rr() * .8, .06, (rr() - .5) * L, h * (st ? .4 : .7), 0, 'plain', [.36, .2, .14], { rz: (rr() - .5) * 1.2, rx: (rr() - .5) }); g.add(G.mesh(WC.wallM)); },
    // 난간을 뚫고 물길로 고꾸라진 시내버스(앞머리가 물속)
    busfall(g, c, st, rr) { const G = new WC.Geo(); for (let i = 0; i < 22; i++) { const s = .15 + rr() * .4; G.chunk(s, 1.5 + rr() * 4, .1 + s * .2, (rr() - .5) * 5, rr, [.6, .58, .55]); } g.add(G.mesh(WC.wallM));
      const b = SQ.bus(g, .1, st === 3 ? -.95 : -.35, 0, { num: '143', on: false, color: st > 1 ? 0x2a2622 : 0x2c5a94 }); b.rotation.set(st === 3 ? .5 : .14, .1, CNL.size ? .5 : .36); if (CNL.size) { b.position.y -= 1.75; b.position.x -= 1.5; } if (st === 3) b.scale.y = .55; WC.paint(b, { k: st > 1 ? .5 : .95, soot: .85, seed: 5 }); },
    shop(g, c, st) { const o = { ...c.b }; if (SKIN && !SLIT) o.lit = .5; const lit = SKIN ? (MOOD && MOOD.signOff ? 0 : SLIT ? .62 : .16) : .35; o.signs = ADV ? WC.adsFor(o, lit) : WC.signsFor(o, WORDS0, lit); if (PL && PL.signs) o.signs = PL.signs(o, c, ADV) || o.signs; const kp = c.id + st, ready = nextShop.get(kp); nextShop.delete(kp); const body = ready || WC.buildStage(o, st).g; body.rotation.y = o.turn ? o.turn * Math.PI / 2 : 0; g.add(body); if (st < 3) soon(() => { if (covers[c.id] && covers[c.id].stage === st) nextShop.set(c.id + (st + 1), WC.buildStage(o, st + 1).g); }); if (c.tower && occ && st < 2) { const t = new THREE.Group(); SQ.guardTower(t, new THREE.Group(), 0, c.size[1], -c.size[2] * .2, { h: 4.6, aim: [c.tower, 0, 0] }); WC.paint(t); K.mergeStatic(t); g.add(t); } if (WIDE) hideAll(g); },
    truck(g, c, st, rr) { const col = c.id === 'truckB' ? 0x3a5a8a : c.id === 'truckC' ? 0xd8d8d0 : 0x2a6aa0, body = toon(occ ? K.shade(col, .6).getHex() : col), tire = toon(0x15171a), bed = toon(0x6a7078);
      K.blob(g, 0, 0, 5.6, 2.6, .5); if (st === 3) { box(g, 4.6, .5, 1.8, 0, .1, 0, toon(0x2a2a2e), { rz: .05 }); K.decal(g, 'scorch', 0, 0, 6, 3.4); return; }
      box(g, 1.7, 1.75, 1.85, 1.65, .35, 0, body); box(g, .05, .8, 1.6, 2.51, 1.1, 0, basic(night ? 0x2a3440 : 0x6a8aa0)); box(g, 3.4, .35, 1.9, -.9, .45, 0, bed);
      if (st < 2) { for (const s of [-1, 1]) box(g, 3.4, .5, .06, -.9, .8, s * .92, bed); box(g, .06, .5, 1.9, -2.58, .8, 0, bed); box(g, 2.2, .9, 1.4, -1.1, .8, 0, toon(occ ? 0x5a5040 : 0xb89a6a)); }   // 짐(상자)
      for (const x of [-1.8, 1.6]) for (const z of [-.85, .85]) cyl(g, .38, .38, .26, x, .38, z, tire, 12, { rx: Math.PI / 2 });
      if (st >= 1) K.cracks(g, 1.6, 1.2, .95, 1.2, .8); if (st === 2) box(g, 1.7, .4, 1.85, 1.65, 1.6, 0, toon(0x2a2a2e), { rz: .2 }); },
    busStop(g, c, st, rr) { const stl = toon(0x5a6a78), gl = basic(0x6a9aa8, { transparent: true, opacity: .5 }); K.blob(g, 0, 0, 5, 2, .45);
      if (st === 3) { for (let i = 0; i < 10; i++) box(g, .4 + rr(), .06, .3 + rr() * .5, (rr() - .5) * 4, 0, (rr() - .5) * 1.4, i % 2 ? stl : toon(0x8aa4b0), { ry: rr() * 3 }); return; }
      const h = st === 2 ? 1.7 : 2.8; for (const x of [-2.2, 2.2]) box(g, .1, h, .1, x, 0, -.5, stl); box(g, 4.4, h - .35, .05, 0, .2, -.55, st ? toon(0x2a3a44) : gl);
      box(g, 4.7, .12, 1.6, 0, h, -.1, toon(0x2c3742)); box(g, 4.7, .06, .06, 0, h + .02, .7, basic(occ ? 0x3a4a50 : 0x7fe8ff));
      box(g, 3, .1, .45, 0, .45, -.3, toon(0x8a6a4a)); if (st < 2) { box(g, 1, 1.7, .08, 1.6, .35, -.5, basic(occ ? 0x3a3a40 : night ? 0xdff2ff : 0xb8d4e0)); K.sign(g, '정류장', '#1a5a4a', '#ffffff', .9, .4, -1.6, 2.2, -.46, { w: 64, h: 32, glow: 0 }); }
      if (st === 1) K.cracks(g, -.6, 1.2, -.5, 1.4, 1.4); },
    kiosk(g, c, st, rr) { const wallC = occ ? 0x4a5058 : 0x2a6a5a; K.blob(g, 0, 0, 3, 2.4, .45); if (st === 3) { K.rubble(g, { w: 2.6, d: 2, h: .5, n: 12, mats: rub, rr, size: .5 }); return; }
      const h = st === 2 ? 1.6 : 2.6; box(g, 2.4, h, 1.8, 0, 0, 0, toon(wallC)); box(g, 2.6, .12, 2.1, 0, h, .1, toon(0x2a2e34));
      if (st < 2) { if (occ) O.seal(g, 1.8, 1.4, 0, .6, .91); else { box(g, 1.8, 1.2, .05, 0, .8, .91, basic(night ? 0xf0d8a8 : 0x3a5a6a)); K.sign(g, '가판대', '#f0e6c8', '#1a3a2a', 1.6, .35, 0, 2.25, .93, { w: 96, h: 24, glow: 0 }); } }
      if (st === 1) K.cracks(g, 0, 1, .92, 1.4, 1); },
    vent(g, c, st, rr) { const [w, h, d] = c.size; K.blob(g, 0, 0, w + 1, d + 1, .4); box(g, w, h, d, 0, 0, 0, toon(0x8a8a86)); box(g, w - .3, .06, d - .3, 0, h, 0, toon(0x3a3e44));
      for (let k = 0; k < 10; k++) box(g, .05, .05, d - .4, -w / 2 + .3 + k * (w - .6) / 9, h + .05, 0, toon(0x2a2e34)); K.sign(g, '환기구', '#f2b134', '#1a1a1a', .9, .3, w / 2 - .7, .6, d / 2 + .01, { w: 64, h: 24, glow: 0 }); },
    hoarding(g, c, st, rr) { const [w, h] = c.size; K.blob(g, 0, 0, w + .6, 1.2, .35); if (st >= 2) { box(g, w, .1, h * .6, 0, .05, .9, toon(0x8a8a90), { rx: -.05 }); return; }
      box(g, w, h, .12, 0, 0, 0, toon(occ ? 0x6a6a70 : 0xd8dce0)); for (let k = 0; k < 3; k++) box(g, w, .14, .14, 0, .4 + k * 1, -.12, toon(0x5a6068));
      box(g, w, .18, .14, 0, 0, .02, basic(0xf2b134)); K.sign(g, '안전 제일', occ ? '#5a5a60' : '#1a5aa0', '#ffffff', 2.4, .6, -1.5, 1.6, .07, { w: 128, h: 32, glow: 0 }); if (st === 1) K.cracks(g, 1.2, 1.2, .07, 1.6, 1.2); },
    tentStall(g, c, st, rr) { const tent = toon(occ ? 0x5a4a40 : 0xc8302a); K.blob(g, 0, 0, 4, 3, .4); if (st >= 2) { box(g, 3.2, .1, 2, 0, .05, 0, tent, { rz: .1 }); K.decal(g, 'scorch', 0, 0, 4, 3); return; }
      box(g, 3, .8, 1, 0, 0, -.4, toon(0x6a5a4a)); for (const x of [-1.6, 1.6]) for (const z of [-1, 1]) box(g, .08, 2.2, .08, x, 0, z, toon(0x8a8a8a)); box(g, 3.4, .1, 2.2, 0, 2.2, 0, tent); box(g, 3.4, 1.4, .05, 0, .9, 1.1, basic(occ ? 0x3a3030 : 0xe85a4a, { transparent: true, opacity: .75 }));
      if (!occ && night) K.glow(g, 0, 1.4, .6, 3, 2.2, 0xffb060, .45); },
    stoneSteps(g, c, st, rr) { const [w, h, d] = c.size, m = toon(VR ? 0x868c9c : 0xc0b8a8), m2 = toon(VR ? 0x6c7284 : 0x9a9284); K.blob(g, 0, 0, w + .6, d + .6, .4);   // 벽 아래 화강암 앉음 계단 3단
      for (let k = 0; k < 3; k++) box(g, w, h / 3, d * (1 - k / 3), 0, k * h / 3, -d / 2 + d * (1 - k / 3) / 2 + 0, k % 2 ? m2 : m); },
    reedBed(g, c, st, rr) { const [w, h, d] = c.size; K.blob(g, 0, 0, w + .4, d + .4, .35); box(g, w, .5, d, 0, 0, 0, toon(0x8a8478));
      if (st >= 2) { K.decal(g, 'scorch', 0, 0, w + 1, d + 1); for (let i = 0; i < 18; i++) cyl(g, .05, .08, .4, (rr() - .5) * w, .5, (rr() - .5) * d, toon(0x2a2620), 4); return; }
      const hh = st === 1 ? h * .7 : h; for (let i = 0; i < 26; i++) { const x = (rr() - .5) * (w - .4), z = (rr() - .5) * (d - .3), y = hh * (.5 + rr() * .5); cyl(g, .04, .22, y, x, .5, z, toon(occ ? 0x7a7050 : i % 3 ? 0x7a9a40 : 0xc8b870), 4, { rz: (rr() - .5) * .3 }); } },
    booth(g, c, st, rr) { const [w, h, d] = c.size; K.blob(g, 0, 0, w + .6, d + .6, .45); if (st === 3) { K.rubble(g, { w, d, h: .5, n: 10, mats: rub, rr, size: .5 }); return; }
      const hh = st === 2 ? h * .6 : h; box(g, w, hh, d, 0, 0, 0, toon(occ ? 0x5a5e66 : 0x3a6a8a)); box(g, w + .3, .15, d + .3, 0, hh, 0, toon(0x2a2e34));
      if (st < 2) { box(g, w * .7, .8, .05, 0, 1.3, d / 2 + .01, basic(night ? 0xf0dca8 : 0x2a3a46)); K.sign(g, '관리소', '#f0e6c8', '#1a3a5a', 1.4, .35, 0, 2.3, d / 2 + .02, { w: 96, h: 24, glow: 0 }); } if (st === 1) K.cracks(g, 0, 1, d / 2 + .03, 1.6, 1.2); },
    slab(g, c, st, rr) { const [w, h, d] = c.size; K.blob(g, 0, 0, w + 1, d + 1, .45); if (st === 3) { K.rubble(g, { w, d, h: .7, n: 14, mats: rub, rr, size: .7 }); return; }
      const hh = st === 2 ? h * .6 : h; const m = box(g, w, .6, hh * 1.25, 0, hh * .45, 0, toon(0x9a968c)); m.rotation.x = -1.05; box(g, w * .9, .5, .5, 0, 0, d * .35, toon(0x7a7468));
      for (let k = 0; k < 5; k++) cyl(g, .04, .04, 1.4, -w / 2 + .6 + k * (w - 1.2) / 4, hh * .9, -.3, toon(0x6a4a3a), 4, { rx: .6 }); if (st >= 1) K.cracks(g, 0, hh * .5, .5, w * .6, hh * .5); },
    // 버려진 승용차: 점령 때 두고 간 차. 반파면 지붕이 주저앉고, 잔해는 그을린 차체
    car(g, c, st, rr) { const col = c.id === 'carL' ? 0x9a3a34 : STREET ? (c.pos[0] < 0 ? 0x8a919c : 0x74564e) : 0xb8bcc0, k = occ ? .8 : 1, body = toon(K.shade(col, k).getHex()), dark = toon(0x1a1c20), win = basic(night ? 0x2a3440 : 0x5a7488);
      K.blob(g, 0, 0, 5, 2.4, .5);
      if (st === 3) { box(g, 4, .55, 1.7, 0, .1, 0, toon(0x2a2a2e), { rz: .05 }); box(g, 2, .2, 1.5, -.2, .65, 0, dark); K.decal(g, 'scorch', 0, 0, 5.4, 3.4); return; }
      box(g, 4.3, .62, 1.84, 0, .34, 0, body); box(g, 4.1, .1, 1.7, 0, .96, 0, toon(K.shade(col, k * 1.2).getHex())); for (const x of [-2.16, 2.16]) box(g, .12, .22, 1.7, x, .34, 0, dark);
      const cabH = st === 2 ? .3 : .6; box(g, 2.2, cabH, 1.56, -.25, 1.04, 0, win); box(g, 1.95, .08, 1.5, -.25, 1.04 + cabH, 0, body); for (const x of [-1.3, -.25, .82]) for (const z of [-.79, .79]) box(g, .1, cabH, .04, x, 1.04, z, body);
      for (const x of [-1.35, 1.35]) for (const z of [-.86, .86]) { const flat = st === 2 && x > 0 ? .08 : 0; cyl(g, .36, .36, .24, x, .36 - flat, z, dark, 12, { rx: Math.PI / 2 }); cyl(g, .18, .18, .26, x, .36 - flat, z, toon(0x8a9098), 8, { rx: Math.PI / 2 }); }
      for (const z of [-.62, .62]) { box(g, .05, .16, .4, 2.16, .7, z, basic(st ? 0x4a4a48 : 0xfff2d0)); box(g, .05, .14, .4, -2.16, .7, z, basic(st > 1 ? 0x4a1a18 : 0xff3a2a)); }
      if (st >= 1) for (const z of [-.94, .94]) K.cracks(g, .2, .7, z, 1.8, .6); },
    // 점령군 바리케이드: 콘크리트 받침 셋 + 강철판 + 주황 경고띠·경고등
    barrier(g, c, st, rr) { const [w, h, d] = c.size, n = 3, sw = w / n, conc = toon(0x7a7e86), steel = toon(0x4a525e), warn = basic(occ ? MEND.orange : 0xf2b134), blk = toon(0x1a1c20); K.blob(g, 0, 0, w + .8, d + .8, .45);
      if (st === 3) { K.rubble(g, { w, d: d + .8, h: .5, n: 14, mats: [conc, steel, blk], rr, size: .6 }); return; }
      for (let i = 0; i < n; i++) { const x = -w / 2 + sw * (i + .5), broken = st === 2 && i === 1, hh = broken ? h * .4 : h;
        box(g, sw - .08, .5, d, x, 0, 0, conc); box(g, sw - .08, .28, d * .7, x, .5, 0, conc); if (broken) { box(g, sw * .8, .12, h * .6, x, .12, d * .9, steel, { ry: .3 }); continue; }
        box(g, sw - .14, hh - .78, .16, x, .78, 0, steel, { rx: st === 2 ? (i ? .14 : -.1) : 0 }); for (const z of [-.1, .1]) { box(g, sw - .14, .16, .03, x, hh - .3, z, warn); for (let k = 0; k < 4; k++) box(g, .1, .16, .036, x - sw * .36 + k * sw * .24, hh - .3, z, blk); }
        if (st === 0 || i === 0) { box(g, .16, .14, .16, x, hh, 0, basic(0xff5a2a)); K.glow(g, x, hh + .1, 0, .9, .9, 0xff5a2a, .4); } }
      if (st >= 1) for (const z of [-.12, .12]) K.cracks(g, -w * .3, h * .55, z, 1.4, .8); },
    // 연료 드럼통 더미: 아래 넷 + 위 하나. 빨간 통이 섞여 있어 다 부서지면 터짐
    drums(g, c, st, rr) { const cols = [0xa8302a, 0x2e5288, 0xa8302a, 0x5a6470, 0xd08a2a], rim = toon(0x2a2e34); K.blob(g, 0, 0, 2.8, 3.2, .45);
      if (st === 3) { K.decal(g, 'scorch', 0, 0, 4.4, 4.4); for (const [x, z, r] of [[-.8, .9, .4], [.9, -.7, 1.7]]) cyl(g, .33, .33, 1, x, -.17, z, toon(0x26262a), 10, { rz: Math.PI / 2, ry: r }); return; }
      const P = [[-.45, -.75, 0], [.45, -.7, 0], [-.4, .1, 0], [.5, .15, 0], [-.1, .95, 0]]; P.forEach(([x, z], i) => { if (st === 2 && i > 2) { cyl(g, .33, .33, 1, x * 1.5, -.17, z, toon(K.shade(cols[i], .6).getHex()), 10, { rz: Math.PI / 2, ry: i }); return; }
        cyl(g, .36, .36, 1.1, x, 0, z, toon(st ? K.shade(cols[i], .75).getHex() : cols[i]), 12); for (const y of [.34, .72, 1.08]) cyl(g, .385, .385, .05, x, y, z, rim, 12); });
      if (st < 2) cyl(g, .34, .34, 1, .02, .96, -.3, toon(cols[4]), 12, { rz: Math.PI / 2, ry: .3 }); },
    // 점령군 감시 초소: 네 다리 위 상자 초소 + 탐조등. 반파면 기울고 불이 꺼짐
    sentry(g, c, st, rr) { const [w, h, d] = c.size, leg = toon(0x3a424e), hull = toon(0x5a626e), blk = toon(0x1a1c20), warn = basic(MEND.orange); K.blob(g, 0, 0, w + 1, d + 1, .45);
      if (st === 3) { K.rubble(g, { w: w + .6, d: d + .6, h: .7, n: 14, mats: [hull, leg, blk], rr, size: .7 }); K.decal(g, 'scorch', 0, 0, 4, 4); return; }
      const base = st === 2 ? .5 : h * .42, hh = st === 2 ? h * .5 : h * .5; for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, .22, base + .1, .22, x * w * .42, 0, z * d * .42, leg);
      box(g, w, .22, d, 0, base * .45, 0, leg); box(g, w + .3, .16, d + .3, 0, base, 0, blk);
      const b = box(g, w, hh, d, 0, base + .16, 0, hull); if (st === 2) b.rotation.z = .1;
      if (st < 2) { for (const s of [-1, 1]) { box(g, w * .78, .42, .05, 0, base + .95, s * (d / 2 + .01), basic(st ? 0x3a3230 : 0xffc070)); box(g, .05, .42, d * .78, s * (w / 2 + .01), base + .95, 0, basic(st ? 0x3a3230 : 0xffc070)); box(g, w, .16, .05, 0, base + .4, s * (d / 2 + .015), warn); }
        box(g, w + .35, .16, d + .35, 0, base + .16 + hh, 0, blk); if (st === 0) { K.glow(g, 0, base + 1.1, d / 2 + .3, 3, 1.6, 0xffb060, .4); K.sign(g, '감시 초소', '#ff8a1a', '#15181e', 1.5, .34, 0, base + 1.75, d / 2 + .03, { w: 96, h: 24, glow: 0 }); } }
      if (st >= 1) K.cracks(g, 0, base + .8, d / 2 + .06, 1.6, 1.2); },
    // 등불 조형물(등불 잔치의 흔적): 받침 + 살대 있는 종이 등 셋. 반파면 기울고 꺼짐
    lantern(g, c, st, rr) { const [w, h, d] = c.size, wood = toon(0x3a3230), lit = st === 0, cs = [0xe89a3a, 0x3aa8b0, 0xd8d0b8]; K.blob(g, 0, 0, w + 1, d + 1, .45);
      if (st === 3) { K.rubble(g, { w, d, h: .5, n: 12, mats: [wood, toon(0x8a6a3a), toon(0x2a5a60)], rr, size: .5 }); return; }
      box(g, w, .5, d, 0, 0, 0, toon(0x4a4e58)); const hh = (st === 2 ? h * .6 : h) - .5, y = [0, .4, .72], sz = [1, .78, .55], n = st === 2 ? 2 : 3;
      for (let k = 0; k < n; k++) { const bw = w * sz[k] * .9, bh = hh * [.38, .3, .24][k] * (st === 2 ? 1.2 : 1), by = .5 + hh * y[k] * (st === 2 ? 1.2 : 1), m = box(g, bw, bh, bw * .9, 0, by, 0, lit ? basic(cs[k]) : toon(K.shade(cs[k], .45).getHex())); if (st === 2 && k) m.rotation.z = .2;
        box(g, bw + .2, .12, bw * .9 + .2, 0, by + bh, 0, wood); for (const x of [-1, -.34, .34, 1]) for (const z of [-1, 1]) box(g, .07, bh, .07, x * bw / 2, by, z * bw * .45, wood); }
      if (lit) K.glow(g, 0, h * .45, d / 2 + .3, w * 1.7, h * 1.2, 0xffb060, .28); else K.cracks(g, 0, 1.4, d * .42, 1.4, 1.2); },
    lanternS(g, c, st, rr) { const wood = toon(0x3a3230); K.blob(g, 0, 0, 2.6, 2.8, .4); if (st === 3) { K.rubble(g, { w: 2, d: 2, h: .4, n: 9, mats: [wood, toon(0x8a6a3a)], rr, size: .4 }); return; }
      [[-.5, -.5, 1.8, 0xe89a3a], [.5, .1, 1.35, 0x3aa8b0], [-.35, .75, 1.1, 0xd8d0b8]].forEach(([x, z, h, col], i) => { const hh = st === 2 ? h * .55 : h; box(g, .8, hh - .25, .75, x, .12, z, st === 0 ? basic(col) : toon(K.shade(col, .45).getHex()), { rz: st === 2 ? (i - 1) * .2 : 0 }); for (const y of [0, hh - .15]) box(g, .92, .14, .87, x, y, z, wood); });
      if (st === 0) K.glow(g, 0, .9, 1.3, 3, 2.2, 0xffb060, .25); },
    // 떨어진 대형 간판: 철틀에 붙은 채 비스듬히 선 판. 글자는 지어낸 가게
    fallenSign(g, c, st, rr) { const [w, h] = c.size, fr = toon(0x3a3e46), back = toon(0x565c66); K.blob(g, 0, 0, w + .6, 1.8, .45); if (st === 3) { K.rubble(g, { w, d: 1.4, h: .4, n: 12, mats: [fr, back, toon(0x1a4a54)], rr, size: .5 }); return; }
      const hh = st === 2 ? h * .6 : h, tx = ['달빛 노래방', '한들 당구장'][c.pos[0] < 0 ? 0 : 1]; box(g, w, hh, .3, 0, 0, 0, back, { rx: -.12 });
      if (ADV) { const [t, bg, fg, look] = ADV.slot(ADV.pick(c.pos[0] < 0 ? 3 : 8), 'wide', st ? 'off' : 'day'); for (const s of [-1, 1]) K.sign(g, t, bg, fg, w - .3, hh - .25, 0, hh / 2, s * .3 + .02, { ...look, ry: s < 0 ? Math.PI : 0 }); }
      else for (const s of [-1, 1]) K.sign(g, tx, st ? '#1c2a30' : '#1a6a7a', st ? '#5a6a70' : '#f4f0e8', w - .3, hh - .25, 0, hh / 2, s * .3 + .02, { w: 192, h: 48, glow: 0, ry: s < 0 ? Math.PI : 0 });
      for (const x of [-w / 2, 0, w / 2]) { box(g, .14, hh + .1, .46, x, 0, 0, fr); box(g, .12, .12, 1, x, 0, 0, fr); } if (st === 0) K.glow(g, 0, hh / 2, .7, w * 1.2, h * 1.8, 0x3ab8c8, .22); if (st) K.cracks(g, 0, hh * .5, .36, w * .5, hh * .6); },
    // 점령군 작업등: 발전기 받침 + 기둥 + 등 네 칸
    floodlight(g, c, st, rr) { const [w, h, d] = c.size, hull = toon(0x5a626e), dk = toon(0x23272e); K.blob(g, 0, 0, w + 1, d + 1, .45); if (st === 3) { K.rubble(g, { w: w + .4, d, h: .6, n: 12, mats: [hull, dk], rr, size: .6 }); K.decal(g, 'scorch', 0, 0, 4, 4); return; }
      box(g, w, 1.5, d, 0, .25, 0, hull); box(g, w + .1, .2, d + .1, 0, .7, 0, basic(MEND.orange)); for (const x of [-.8, .8]) box(g, .5, .3, d + .4, x, 0, 0, dk); if (st === 2) { box(g, .3, .3, 2.4, .2, 1.75, .2, dk, { ry: .5 }); return; }
      box(g, .3, h - 2.4, .3, 0, 1.75, 0, dk); box(g, w, .95, .3, 0, h - .95, 0, dk); for (const s of [-1, 1]) for (const x of [-.85, -.28, .28, .85]) box(g, .46, .7, .05, x, h - .83, s * .17, basic(st ? 0x4a3a34 : 0xffc89a)); if (st === 0) K.glow(g, 0, h - .5, .5, 4.4, 2.4, 0xffa070, .4); else K.cracks(g, 0, 1, d / 2 + .02, 1.4, 1); },
    crates(g, c, st, rr) { const [w, h, d] = c.size, a = toon(0x565e6a), b = toon(0x6a7078), dk = toon(0x23272e); K.blob(g, 0, 0, w + .6, d + .6, .45); if (st === 3) { K.rubble(g, { w, d, h: .5, n: 13, mats: [a, b, dk], rr, size: .55 }); return; }
      const k2 = st === 2 ? 1 : 2; for (let k = 0; k < k2; k++) for (let i = 0; i < 2; i++) { const cw = w / 2 - .06, x = (i - .5) * w / 2, ch = h / 2 - .03; if (k && i && st) continue; box(g, cw, ch, d, x, k * h / 2, 0, (i + k) % 2 ? a : b); box(g, cw + .03, .1, d + .03, x, k * h / 2 + ch * .45, 0, dk); for (const s of [-1, 1]) box(g, .5, .16, .04, x, k * h / 2 + ch * .7, s * (d / 2 + .01), basic(MEND.orange)); } if (st) K.cracks(g, 0, .6, d / 2 + .04, 1.8, .7); },
    // 감시 중계기: 낮은 받침 + 붉은 눈
    relay(g, c, st, rr) { const [w, h, d] = c.size, hull = toon(0x3e4652), dk = toon(0x1a1c20); K.blob(g, 0, 0, w + .8, d + .8, .45); if (st === 3) { K.rubble(g, { w, d, h: .4, n: 9, mats: [hull, dk], rr, size: .45 }); return; }
      cyl(g, w * .36, w * .5, h * .5, 0, 0, 0, hull, 8); if (st === 2) return; cyl(g, w * .3, w * .3, .3, 0, h * .5, 0, basic(st ? 0x4a1a18 : 0xff3a22), 12); cyl(g, w * .2, w * .36, h * .3, 0, h * .5 + .3, 0, dk, 8); if (st === 0) K.glow(g, 0, h * .6, w * .5, 2.6, 1.8, 0xff3a22, .4); else K.cracks(g, 0, .6, w * .46, 1, .7); },
    // ── 도로 전장 엄폐물(기준 그림: 콘크리트 방호벽 중심). 크기·내구는 예전 갈대 화단·화분 등과 같음 ──
    jersey(g, c, st, rr) { const [w, h, d] = c.size; K.blob(g, 0, 0, w + .6, d + .5, .45); if (st === 3) { K.rubble(g, { w, d, h: .5, n: 16, mats: [concA, concB], rr, size: .6 }); return; }
      const n = 3, u = w / n; for (let i = 0; i < n; i++) { if (st === 2 && i === 1) { jerseyBlock(g, u - .3, h * .55, (i - 1) * u, .5, concB, .5); continue; } jerseyBlock(g, u - .14, h, (i - 1) * u, (i % 2 ? .28 : -.1), i % 2 ? concB : concA, st === 1 && i === 2 ? .12 : 0); }
      if (st) K.cracks(g, -u, h * .5, .62, 1.6, h * .7); },
    stripe(g, c, st, rr) { const [w, h] = c.size; K.blob(g, 0, 0, w + .5, 1.6, .45); if (st === 3) { K.rubble(g, { w, d: 1.2, h: .4, n: 12, mats: [concA, concY], rr, size: .5 }); return; }
      const n = 2, u = w / n; for (let i = 0; i < n; i++) { const hh = st === 2 && i ? h * .55 : h; jerseyBlock(g, u - .14, hh, (i - .5) * u, 0, concA, st && i ? .1 : 0); if (st === 2 && i) continue; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const m = box(g, .34, h * .52, .04, (i - .5) * u - u * .34 + k * u * .23, h * .4, s * .235, concY, { rz: .5 }); m.rotation.x = s * -.1; } }
      if (st) K.cracks(g, -u / 2, h * .5, .4, 1.4, h * .7); },
    blocks(g, c) { const [w, h, d] = c.size, n = 3, u = w / n; K.blob(g, 0, 0, w + .6, d + .5, .45); for (let i = 0; i < n; i++) { const x = (i - 1) * u, m = i % 2 ? concB : concA; box(g, u - .12, h - .14, d - .1, x, 0, 0, m); box(g, u - .4, .14, d - .4, x, h - .14, 0, m); for (const s of [-1, 1]) box(g, u - .5, .12, .05, x, h * .5, s * (d / 2 - .04), concD); } },
    van(g, c, st, rr) { const [w, h] = c.size, col = c.pos[0] < 0 ? 0x8e949e : 0x4f6680, body = toon(K.shade(col, .85).getHex()), dk = toon(0x15181e), win = basic(0x223040); K.blob(g, 0, 0, w + .8, 2.8, .5);
      if (st === 3) { box(g, w - .3, .6, 1.8, 0, .12, 0, toon(0x26282e), { rz: .04 }); box(g, w * .5, .3, 1.6, -.4, .7, 0, dk); K.decal(g, 'scorch', 0, 0, 5.2, 3.6); return; }
      const top = st === 2 ? .55 : 1; box(g, w, .85, 1.95, 0, .38, 0, body); box(g, w * .8, .92 * top, 1.8, -.36, 1.23, 0, body); box(g, w * .8 + .06, .08, 1.86, -.36, 1.23 + .92 * top, 0, toon(K.shade(col, 1.05).getHex())); box(g, .55, .5 * top, 1.7, w * .4 - .28, 1.2, 0, win, { rz: .5 });
      for (const s of [-1, 1]) { for (const x of [-1.3, -.35, .55]) box(g, .8, .5 * top, .03, x, 1.42, s * .905, win); box(g, w, .1, .04, 0, .72, s * .985, dk); } for (const x of [-1.3, 1.25]) for (const z of [-.92, .92]) { cyl(g, .4, .4, .26, x, .4, z, dk, 12, { rx: Math.PI / 2 }); cyl(g, .2, .2, .28, x, .4, z, toon(0x8a9098), 8, { rx: Math.PI / 2 }); }
      for (const z of [-.7, .7]) { box(g, .05, .22, .34, w / 2 + .01, .82, z, basic(st ? 0x4a4a48 : 0xfff0c8)); box(g, .05, .4, .16, -w / 2 - .01, .8, z, basic(st > 1 ? 0x4a1a18 : 0xff3a2a)); } if (st) K.cracks(g, -.3, .9, 1, 2, .8); },
    guard(g, c, st, rr) { const [w, h, d] = c.size, hull = toon(0x6a5a50), dk = toon(0x23272e), rust = toon(0x7a4a34); K.blob(g, 0, 0, w + .8, d + .8, .45); if (st === 3) { K.rubble(g, { w, d, h: .6, n: 13, mats: [hull, rust, dk], rr, size: .6 }); return; }
      const hh = st === 2 ? h * .55 : h, on = st === 0; box(g, w, .3, d, 0, 0, 0, dk); box(g, w - .2, hh * .42, d - .2, 0, .3, 0, hull); box(g, w - .1, .16, d - .1, 0, .3 + hh * .42, 0, rust); if (st === 2) return;
      const y = .46 + hh * .42, wh = hh * .3; for (const x of [-1, 1]) for (const z of [-1, 1]) box(g, .24, wh, .24, x * (w / 2 - .22), y, z * (d / 2 - .22), hull); box(g, w - .5, wh, d - .5, 0, y, 0, basic(on ? 0xd8b070 : 0x2a2e36)); for (const s of [-1, 1]) { box(g, .08, wh, .06, 0, y, s * (d / 2 - .22), dk); box(g, .06, wh, .08, s * (w / 2 - .22), y, 0, dk); }
      box(g, w + .3, .3, d + .3, 0, y + wh, 0, rust); box(g, w - .5, .3, d - .5, 0, y + wh + .3, 0, dk); if (on) K.glow(g, 0, y + wh / 2, d / 2 + .2, 3.4, 2.2, 0xffc070, .35); else K.cracks(g, 0, 1, d / 2, 1.4, 1.2); },
    wcrates(g, c, st, rr) { const a = toon(0x6e6a48), b = toon(0x7a5e3e), dk = toon(0x33302a); K.blob(g, 0, 0, 2.6, 2.8, .45); if (st === 3) { K.rubble(g, { w: 2, d: 2, h: .4, n: 10, mats: [a, b, dk], rr, size: .45 }); return; }
      const cr = (x, y, z, w, h, d, m, ry = 0) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); box(q, w, h, d, 0, 0, 0, m); for (const yy of [0, h - .12]) box(q, w + .06, .12, d + .06, 0, yy, 0, dk); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(q, .12, h, .12, sx * (w / 2 - .03), 0, sz * (d / 2 - .03), dk); };
      cr(-.5, 0, -.5, .95, .95, 1, a); cr(.5, 0, -.45, .95, .95, 1.05, b); cr(-.05, 0, .62, 1.2, .8, .85, a, .1); if (st < 2) cr(0, .95, -.45, 1, .85, .95, b, .25); },
    container(g, c, st, rr) { const [w, h, d] = c.size, col = c.pos[0] < 0 ? 0x3c5466 : 0x5a4a44, m = toon(col), m2 = toon(K.shade(col, .7).getHex()), dk = toon(0x1a1e25); K.blob(g, 0, 0, w + .8, d + .7, .5); if (st === 3) { K.rubble(g, { w, d, h: .7, n: 14, mats: [m, m2, dk], rr, size: .8 }); return; }
      const hh = st === 2 ? h * .6 : h; box(g, w - .12, hh - .1, d - .12, 0, .05, 0, m); for (const s of [-1, 1]) for (let k = 0; k < 11; k++) box(g, .26, hh - .5, .06, -w / 2 + .5 + k * (w - 1) / 10, .25, s * (d / 2 - .04), m2); for (const y of [0, hh - .2]) for (const s of [-1, 1]) box(g, w, .2, .16, 0, y, s * (d / 2 - .06), dk); for (const x of [-1, 1]) for (const s of [-1, 1]) box(g, .2, hh, .2, x * (w / 2 - .1), 0, s * (d / 2 - .1), dk); for (const s of [-1, 1]) box(g, 1.5, .34, .05, w * .28, hh * .6, s * (d / 2 + .01), basic(MEND.orange)); if (st) K.cracks(g, 0, hh * .5, d / 2 + .03, 2.4, hh * .6); },
    planters(g, c, st, rr) { const [w] = c.size; for (let k = 0; k < 4; k++) { if (st >= 2 && k % 2) continue; const x = -w / 2 + .75 + k * (w - 1.5) / 3; cyl(g, .55, .45, .9, x, 0, 0, toon(0x8a8478), 10); if (st < 3) cyl(g, .5, .6, .5, x, .9, 0, toon(occ ? 0x4a5040 : 0x4a8a3a), 8); } if (st === 3) K.rubble(g, { w, d: 1.2, h: .4, n: 10, mats: rub, rr, size: .4 }); }
  };
  if (PL && PL.builders) Object.assign(builders, PL.builders({ THREE, K, WC, Q: SQ, ADV, SKIN, MOOD, addHide, hideAll, base: { ...builders } }));
  const covDefs = layout.covers.filter(c => c.fields.includes(FK));
  const covLayout = { ...layout, covers: covDefs };
  if (WC) for (const k in builders) { const f = builders[k]; if (k !== 'shop') builders[k] = (g, c, st, rr) => { f(g, c, st, rr); WC.paint(g, { k: 1.1, soot: st * .3 + (k === 'car' || k === 'van' || k === 'truck' ? .35 : 0), seed: c.id.length + st }); }; }
  if (WIDE && WIDE.city) roughen(WIDE.covers);
  const covers = K.makeCovers(groups.covers, covLayout, builders, opt.seed ?? 31); await br();
  // 전쟁 흔적(넓은 전장): 길 위 잔해·밟힌 차·끊긴 전선·깜빡이는 간판·잔불 (kit/war-scars.js)
  const scars = WIDE && WIDE.city && OLD ? makeWarScars(THREE, K, WC, { signOff: MOOD && MOOD.signOff, ads: ADV, seed: VR.seed, lamps: WIDE.lamps, canal: !!CNL, pit: CNL && CNL.size ? [CNL.x0, CNL.x1] : null, zt: WIDE.field.st[1], shops: WIDE.covers, block: [...covDefs.filter(c => c.type !== 'shop'), ...(CNL ? [{ pos: [(CNL.x0 + CNL.x1) / 2, 0, (CNL.z0 + CNL.z1) / 2], size: [CNL.x1 - CNL.x0 + 3, 1, CNL.z1 - CNL.z0 + 3], rotY: 0 }] : [])], hide: addHide, stage: id => covers[id] ? covers[id].stage : 0 }) : null; await br();
  if (scars) { scars.group.position.x = FS; shift.add(scars.group); beamTicks.push(scars.tick); }
  if (MOOD) beams.traverse(o => { if (o.userData.keep && o.material.side === THREE.DoubleSide && !o.material.uniforms) o.material.opacity = .27 * MOOD.beam; });   // 감시탑 빛줄기: 낮에는 옅게
  const canal = CNL ? makeCanal(THREE, K, WC, { ...CNL, zt: WIDE.field.st[1], seed: 11 }) : null; if (canal) { canal.group.position.x = FS; shift.add(canal.group); beamTicks.push(canal.tick); { const gb = new THREE.Group(); gb.position.x = FS; beams.add(gb); for (const [x, z, k] of CNL.fires) beamTicks.push(WC.fire(gb, x, CNL.size ? CNL.size.ledge : -1.7, z + WIDE.field.st[1], k, z), WC.smoke(gb, x, 0, z - .6 + WIDE.field.st[1], k * 1.1, 16, 5, z * .1)); for (const [x, z, y, k] of CNL.river.fires) beamTicks.push(WC.smoke(gb, x, y + 1.4, z - .6 + WIDE.field.st[1], k, 14, 5, x * .1), WC.fire(gb, x, y, z + WIDE.field.st[1], k, x)); } if (riverT) beamTicks.push(t => { riverT.value = t; }); }
  // 장소 파일이 그 장소만의 구조물을 놓는 자리. 모두 전장 좌표(원점 = 전장 가운데, y 0 = 거리 높이). g = 서 있는 것(카메라 코앞에서 비워짐), ground = 바닥에 까는 것, fx = 불·연기
  if (PL && PL.build) { const g = new THREE.Group(), ground = new THREE.Group(), fx = new THREE.Group(); g.name = 'place'; ground.name = 'placeGround'; fx.name = 'placeFx'; for (const o of [g, ground, fx]) o.position.set(FS, 0, WIDE.field.st[1]); SG.add(g); shift.add(ground); beams.add(fx);
    await PL.build({ relight: SWAP ? relight(VR.land, timeOf(VR.weather.id).k) : null, groups, THREE, K, WC, Q: SQ, ADV, VR, WX, WIDE, MOOD, SKIN, g, ground, fx, rnd, addHide, ginkgo, jerseyBlock, vehicle, stage: id => covers[id] ? covers[id].stage : 0, tick: f => beamTicks.push(f), br }); await br(); }
  for (const id in covers) { const c = covers[id].def; covers[id].group.rotation.y = c.rotY || 0; }
  // 엄폐물은 카메라 앞 비우기(아래 addCut)에서 빠져야 함. 합친 재질을 건물과 같이 쓰면 초소·바리케이드 윗부분이 지워지므로 따로 복사한 재질을 씀
  const ownMat = new Map(), own = g => g.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || o.material.userData.own) return; let m = ownMat.get(o.material.uuid);
    if (!m) { m = o.material.clone(); m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => ''; m.userData = { own: 1, wet: o.material.userData.wet }; if (o.material.userData.hide) addHide(m); ownMat.set(o.material.uuid, m); } o.material = m; });
  for (const id in covers) { const c = covers[id], set = c.setStage; own(c.group); c.setStage = st => { if (st !== c.stage) { set(st); own(c.group); } }; }
  for (const [id, st] of Object.entries(opt.stages || {})) covers[id]?.setStage(st);
  // 전투에서 넘어질 수 있는 소품: 산책로 가로등(밑동이 원점, 합치지 않음)과 흩어진 드럼통 자리(전장 좌표 [x, z, 빨강])
  const props = { lamps: [], drums: (layout.props && layout.props.drums && layout.props.drums[FK]) || [] };
  for (const [x, z] of (layout.props && layout.props.lamps && layout.props.lamps[FK]) || []) { const g = new THREE.Group(); g.position.set(x, 0, z); groups.covers.add(g); const s = -Math.sign(z), pole = toon(0x2c3440);
    box(g, .4, .3, .4, 0, 0, 0, pole); cyl(g, .07, .1, 4.4, 0, .3, 0, pole, 8); box(g, .1, .1, .9, 0, 4.6, s * .4, pole); box(g, .3, .14, .5, 0, 4.5, s * .75, basic(LAMP)); K.mergeStatic(g);
    const gl = K.glow(g, 0, 4.4, s * .75, 2, 1.6, LAMP, (night ? .7 : .2) * GLW); props.lamps.push({ group: g, x, z, h: 4.7, glow: gl }); }

  // 전장 안 가로수(줄기만 충돌, 부서지면 쓰러짐)
  const trees = []; for (const [x, z] of layout.trees.pos[FK] || []) { const g = new THREE.Group(); g.position.set(x, 0, z); groups.covers.add(g); ginkgo(g, 0, 0, 1, 5); K.blob(g, 0, 0, 3, 3, .35);
    trees.push({ x, z, group: g, hp: layout.trees.hp, fall(dir = 1) { g.rotation.z = dir * 1.35; g.position.y = .3; } }); }

  // ── 랜드마크: 남산 위 전망탑(실제 위치·높이, 모양은 단순화한 새 그림) ──
  // 600m 밖은 거리를 줄여 당기되 높이도 같은 비율로 줄여, 물길에서 올려다보는 각도는 실제와 같게(남산 전망탑 ≈ 14°)
  const comp = layout.backdrop.compress, cmpF = (x, z) => { const d = Math.hypot(x, z); return d <= comp.R0 ? 1 : (comp.R0 + (d - comp.R0) * comp.k) / d; }, cmp = (x, z) => { const f = cmpF(x, z); return [x * f, z * f]; };
  // ── 먼 배경: 실제 고도(남산·북한산·인왕산), 600m 밖은 거리를 줄여 당김 + 먼 건물(실제 자리, 상자) ──
  let demInfo = null; const BD = groups.backdrop;
  if (OLD && opt.backdrop !== false && (opt.demUrl || opt.dem)) { const dem = opt.dem || await J(opt.demUrl);
    const bd = layout.backdrop, base = bd.groundAsl_m, flatR = bd.flatRadius_m, blend = bd.blend_m, ex = bd.verticalExaggeration, step = 2;
    const w = dem.w, h = dem.h, pos = [], col = [], idx = []; const cLo = new THREE.Color(0x5e7a48), cHi = new THREE.Color(0x8a8a78), cCity = new THREE.Color(0x7a7470), tmp = new THREE.Color();
    for (let j = 0; j < h; j += step) for (let i = 0; i < w; i += step) { const x = (i - (w - 1) / 2) * dem.cx, z = (j - (h - 1) / 2) * dem.cz, d = Math.hypot(x, z); let e = dem.d[j * w + i] - base;
      const t = Math.min(1, Math.max(0, (d - flatR) / blend)); e = Math.max(-2, e) * t * ex * cmpF(x, z) - 1.2 * t - 7 * (1 - t);   /* 도심 안쪽은 하천 바닥(-4.3)보다 낮게 묻음 */ const [px, pz] = cmp(x, z); pos.push(px, e, pz);
      const raw = dem.d[j * w + i]; tmp.copy(cCity).lerp(cLo, Math.min(1, Math.max(0, (raw - 45) / 50))).lerp(cHi, Math.min(1, Math.max(0, (raw - 450) / 350)));   /* 낮은 곳 = 도시 회색, 산 = 숲 초록, 높은 바위 = 회색 */ const k = occ ? .6 : night ? .45 : .9; col.push(tmp.r * k, tmp.g * k, tmp.b * k); }
    const W2 = Math.ceil(w / step), H2 = Math.ceil(h / step); for (let j = 0; j < H2 - 1; j++) for (let i = 0; i < W2 - 1; i++) { const a = j * W2 + i, b2 = a + 1, c = a + W2, d2 = c + 1; idx.push(a, c, b2, b2, c, d2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    // 전장 둘레 1km 안쪽은 실제 건물이 있으니 땅만 아래로(보도 판 아래)
    BD.add(new THREE.Mesh(geo, new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: K.grad })));
    const hAt = (x, z) => { const i = Math.round(x / dem.cx + (w - 1) / 2), j = Math.round(z / dem.cz + (h - 1) / 2); if (i < 0 || j < 0 || i >= w || j >= h) return 0; const d = Math.hypot(x, z), t = Math.min(1, Math.max(0, (d - flatR) / blend)); return Math.max(-2, dem.d[j * w + i] - base) * t * ex * cmpF(x, z); };
    demInfo = { hAt };
    // 먼 건물: 실제 자리의 회전 상자(창 무늬), 거리 줄이기 적용
    const far = KINDS.map(() => new K.BoxBatch(16, 14));
    for (const [cx, cz, e1, e2, ang, H, k] of data.far) { const [px, pz] = cmp(cx, cz), s = Math.hypot(px, pz) / Math.max(1, Math.hypot(cx, cz)); far[k].add(e1 * s, H * s, e2 * s, px, hAt(cx, cz) - 1.2, pz, -ang); } await br();
    far.forEach((b, i) => { if (b.idx.length) BD.add(b.mesh(new THREE.MeshToonMaterial({ map: K.winBase[i], gradientMap: K.grad, color: occ ? 0x5a5860 : night ? 0x8088a0 : 0xa8a4a8 }))); }); await br();
    // 전망탑: 받침 → 원통 몸체 → 전망층(층층 원반) → 안테나(빨강·흰 띠)
    for (const L of layout.landmarks) { const lx = (L.lon - data.origin.lon) * 111320 * Math.cos(data.origin.lat * Math.PI / 180), lz = -(L.lat - data.origin.lat) * 110540, [px, pz] = cmp(lx, lz), y0 = hAt(lx, lz) - 4;
      const tw = new THREE.Group(); tw.position.set(px, y0, pz); tw.scale.setScalar(cmpF(lx, lz)); BD.add(tw); const wc = toon(0xd8dce0), gc = toon(0x5a6a7a), rc = toon(0xc84a3a);
      cyl(tw, 9, 11, 14, 0, 0, 0, toon(0x9aa0a8), 16); cyl(tw, 4.2, 5.6, 120, 0, 14, 0, wc, 16); for (let k = 0; k < 6; k++) cyl(tw, 4.4, 4.4, .8, 0, 30 + k * 18, 0, toon(0xb8bcc4), 16);
      cyl(tw, 13, 9, 6, 0, 132, 0, wc, 24); cyl(tw, 14.5, 14.5, 7, 0, 138, 0, gc, 24); cyl(tw, 13, 14.5, 3, 0, 145, 0, wc, 24); cyl(tw, 11, 13, 6, 0, 148, 0, gc, 24); cyl(tw, 8, 11, 3, 0, 154, 0, wc, 24);
      for (let k = 0; k < 8; k++) cyl(tw, 1.6 - k * .14, 1.7 - k * .14, 10, 0, 157 + k * 10, 0, k % 2 ? wc : rc, 8);
      const lightC = occ ? MEND.orange : night ? 0xffe0a0 : 0xfff0d0; K.glow(tw, 0, 141, 15, 34, 10, lightC, night || occ ? .5 : .15); K.glow(tw, 0, 238, 2, 10, 10, 0xff3a2a, .8);
      if (occ) O.screen(tw, 18, 6, 0, 141.5, 14.8, 0, { glowA: .3 });
      K.mergeStatic(tw); tw.userData.landmark = L.id; }
  }

  // ── 카메라 앞 건물 비우기: 카메라 → 초점 사이 원통 안의 건물 조각을 점무늬로 지움(합친 재질에 셰이더 주입) ──
  const cutU = { uCam: { value: new THREE.Vector3(0, -1e5, 0) }, uFoc: { value: new THREE.Vector3() }, uR: { value: 0 }, uEnd: { value: .92 } };
  // 바닥에 깔린 빛 웅덩이는 기체를 가리지 않으므로 남김(지우면 자로 자른 듯한 가로줄이 보임). 물길 바닥 전장만 도로까지 비움
  const addCut = m => { m.onBeforeCompile = sh => { Object.assign(sh.uniforms, cutU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPc;').replace('#include <project_vertex>', '#include <project_vertex>\nvWPc = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPc; uniform vec3 uCam; uniform vec3 uFoc; uniform float uR; uniform float uEnd;')
        .replace('void main() {', `void main() {
  if (uR > 0.0 && vWPc.y > ${BED ? '-1e4' : '0.14'}) { vec3 ab = uFoc - uCam; float L2 = max(dot(ab, ab), 1e-4); float t = dot(vWPc - uCam, ab) / L2;
    if (t > -0.05 && t < uEnd) { float d = length(vWPc - (uCam + ab * t)); float a = 1.0 - smoothstep(uR * 0.55, uR, d);
      float dz = fract(dot(floor(gl_FragCoord.xy), vec2(0.5, 0.75))); if (a > dz * 0.98 + 0.01) discard; } }`); };
    m.customProgramCacheKey = () => 'seoulcut'; m.needsUpdate = true; };

  const setViewCut = (camW, focW, radiusM = 14) => { if (!camW) { cutU.uR.value = 0; return; } const s = root.getWorldScale(new THREE.Vector3()).x; cutU.uCam.value.copy(camW); cutU.uFoc.value.copy(focW); cutU.uR.value = radiusM * s; cutU.uEnd.value = Math.max(.5, 1 - 1.2 * s / Math.max(1e-3, camW.distanceTo(focW))); };   // 초점 1.2m 앞까지 비움

  for (const k of ['ground', 'channel', 'detail', 'street']) { K.mergeStatic(groups[k]); await br(); } K.mergeStatic(S);
  // 비우기 셰이더: 건물·간판·거리 가구(나무·가로등·차)에만. 바닥·하천·엄폐물·로봇은 그대로
  for (const m of Object.values(southCutMats)) { m.userData.cut = 1; addCut(m); }
  // 장소 파일이 자료를 비우면 점이 없는 그물이 생기므로 치움
  { const empty = []; root.traverse(o => { if (o.isMesh && o.geometry.attributes.position && !o.geometry.attributes.position.count) empty.push(o); }); for (const o of empty) o.removeFromParent(); }
  /* 물길 바닥 전장(80×24)은 도로 판(보도·차도·차선)도 비움: 기체 하체를 가리는 길 가장자리 */ if (BED) G.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (!m.userData.cut) { m.userData.cut = 1; addCut(m); } });
  for (const g of [B, S, D, SG]) g.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) if (!m.userData.cut) { m.userData.cut = 1; addCut(m); } });
  let env = WX.env ? WX.env : occN
    ? { background: 0x0a1322, fog: { color: 0x0e1828, near: 110, far: 620, backdropFar: 2200 }, lighting: { key: { c: 0xa0b4ec, i: 1.25, dir: [-4, 12, 8] }, fill: { c: 0xffa860, i: .42, dir: [4, 6, -8] }, amb: { c: 0x30406a, i: .95 } } }
    : night
    ? { background: 0x0c1626, fog: { color: 0x101a2c, near: 140, far: 700, backdropFar: 2600 }, lighting: { key: { c: 0x8aa0e0, i: .95, dir: [-4, 12, 8] }, fill: { c: 0xff9a50, i: .8, dir: [4, 6, -8] }, amb: { c: 0x26304a, i: .6 } } }
    : { background: 0x7a6a8a, fog: { color: 0xb09a96, near: 180, far: 950, backdropFar: 2600 }, lighting: { key: { c: 0xffc488, i: 2.2, dir: [-10, 6, 6] }, fill: { c: 0x9aa8e0, i: 1.0, dir: [6, 5, -8] }, amb: { c: 0x8a8a9e, i: .85 } } };
  // 게임은 기준 조명(흰빛)을 그대로 쓰므로, 변형의 빛을 "원래 점령된 밤 대비 몇 배"(빛깔별)로 알려 줌. 너무 튀지 않게 .5~1.7배로 묶음
  // 2탄: 뒤로 갈수록 청회색 안개에 묻힘. 안개 색은 하늘 지평선과 이어지게(밤 톤이 하늘과 안개에 서로 다른 값을 곱하는 것까지 셈). 분홍·보라 빛은 회색 쪽으로
  if (SKIN && !lib && !MOOD) { const F = new THREE.Color(WX.id === '붉은안개' ? 0x4a2a2e : 0x344955); F.r *= 1.2; F.g *= 1.1; F.multiplyScalar(1.05); env = { ...env, background: F.getHex(), fog: { ...env.fog, color: F.getHex(), near: 26, far: 330, backdropFar: 760 }, lighting: Object.fromEntries(Object.entries(env.lighting).map(([k, l]) => [k, k === 'fill' ? l : { ...l, c: new THREE.Color(l.c).lerp(new THREE.Color(k === 'key' ? 0xaebccb : 0x3a4654), WX.id === '붉은안개' ? .3 : .6).getHex() }])) }; }
  const lightTint = MOOD ? MOOD.light : !WX.env ? null : (() => { const base = { key: [0xa0b4ec, 1.25], fill: [0xffa860, .42], amb: [0x30406a, .95] }, out = {}; for (const k in base) { const a = new THREE.Color(env.lighting[k].c), b = new THREE.Color(base[k][0]); out[k] = ['r', 'g', 'b'].map(c => Math.min(1.7, Math.max(.5, Math.sqrt(a[c] * env.lighting[k].i / (b[c] * base[k][1]))))); } return out; })();
  let beamT = 0;
  const tick = dt => { waveTex.offset.x += dt * .01; sky.tick(dt); if (beamTicks.length) { beamT += dt; for (const f of beamTicks) f(beamT); if (WC) WC.fx.tick(beamT); } if (rainU) rainU.t.value = (rainU.t.value + dt) % 1000; };
  const setQuality = q => { BD.visible = q !== '낮음'; D.visible = q !== '낮음'; if (WC) WC.fx.quality(q); };
  // 게임 판정용: 전장 좌표(원점 = 전장 가운데 바닥, x = 청계천 따라 동쪽, z = 남쪽)
  const hw = FIELD.w / 2, hh = FIELD.h / 2, near = ([x, z], m) => Math.abs(x) < hw + m && Math.abs(z) < hh + m;
  const chanF = data.channel.map(p => p[0].map(toField));
  const collision = { field: { w: FIELD.w, h: FIELD.h, floor: STREET ? '청계천 북쪽 도로' : !BED ? '도로 높이' : '청계천 바닥(도로보다 4.3m 아래)' },
    noStart: CNL ? [[CNL.x0 - 3.5, CNL.z0 - 3.5, CNL.x1 + 3.5, CNL.z1 + 3.5]] : [],
    covers: covDefs.map(c => ({ id: c.id, type: c.type, name: c.name, pos: [c.pos[0], c.pos[2]], rotY: c.rotY, size: c.size, hp: c.hp, block: c.block, destructible: c.destructible, ...(c.led ? { led: c.led } : {}) })),
    trees: trees.map(t => ({ pos: [t.x, t.z], r: layout.trees.trunkRadius, hp: layout.trees.hp })),
    drop: !BED && !STREET ? chanF.filter(r => r.some(v => near(v, 20))) : [],
    shallow: !BED ? [] : [[-hw, -3.6, hw, 3.6]],
    edgeWalls: !BED ? [] : [-12, 12].map(z => ({ from: [-hw - 20, z], to: [hw + 20, z], h: DEPTH }))   /* 실제 돌벽 자리(싸우는 구역은 이보다 안쪽) */,
    bridges: !BED && !STREET ? data.bridges.filter(b => b.w >= 4).map(b => ({ name: b.n || '수표교', w: b.w, line: b.l.map(toField) })).filter(b => b.line.some(v => near(v, 5))) : [],
    walls: !BED && !STREET ? data.near.map(b => ({ poly: b.p.map(toField), h: b.h })).filter(b => b.poly.some(v => near(v, 1))) : [] };
  // 부서지지 않은 건물·엄폐물은 재질별로 한 번에 그림. 부서지거나 불타는 순간 그 한 채만 묶음에서 빠져 따로 그려짐(kit/batch.js). 차는 피격 때 덜컹거려서 처음부터 뺌
  let batches = null; if (WC && WIDE && !(typeof window !== 'undefined' && window.NOBATCH)) {
    const BC = makeBatch(THREE, groups.covers), BB = makeBatch(THREE, groups.blocks);
    for (const id in covers) { const c = covers[id]; if (/^(car|van|truck)$/.test(c.def.type)) continue; BC.add(id, c.group); const set = c.setStage; c.setStage = st => { if (st !== c.stage) BC.drop(id); set(st); }; }
    for (const b of WC.blocks) { BB.add(b, b.root); const set = b.setStage; b.setStage = function (st) { if (st !== b.stage) BB.drop(b); return set.call(b, st); }; }
    for (const w of wrecks) { BB.add(w, w.group); const burn = w.burn; w.burn = () => { BB.drop(w); burn(); }; }
    await br(); BC.build(); await br(); BB.build(); await br(); batches = [BC, BB]; }
  // 물길 자리(전장 좌표 m): 화면이 기체 발 높이와 잔해 바닥에 씀. 승패 계산에는 안 들어감
  return { canal: canal && { pit: canal.pit, holes: holeR.map(r => [r.x, r.y, r.z, r.w]), floorAt: canal.floorAt, stand: canal.stand }, look: SKIN, mood: MOOD, sky: WX.sky || null, blocks: WC ? WC.blocks : null, shops: WIDE ? WIDE.covers.map(c => ({ id: c.id, x: c.pos[0], z: c.pos[2] + WIDE.field.st[1], W: c.size[0], H: c.size[1], D: c.size[2] })) : null, wrecks, batches, wetFloor: PL && PL.wetFloor ? PL.wetFloor : STREET ? { holes: holeR.map(r => [r.x, r.y, r.z, r.w]), w: RX * 2, d: -4.7 - TNR, x: 0, z: (TNR - 4.7) / 2 - FT } : undefined, root, groups, covers, trees, props, env, layout, data, field: FK, variant: VR && { id: VR.id, name: VR.name, layout: VR.layoutName, weather: WX.id }, lightTint, option: OPT, state: ST, collision, tick, setQuality, fxQuality: q => WC && WC.fx.quality(q), setViewCut, setBlock,
    applyEnv: (scene, lights, Sc = 1) => K.applyEnv(occN ? env : O.envFor(env, ST), scene, lights, Sc), credit: PL && PL.license || data.license, cam: PL && PL.cam || null, credit3: OFF.old && PL.license ? '지도: ' + PL.license : '', virtual: !!(PL && PL.virtual) };
}
