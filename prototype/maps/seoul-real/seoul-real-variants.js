// 서울 청계천 80×24 전장의 판별 변형. 판마다 청계천 북쪽 도로의 다른 구간(실제 자리, 도로 높이에서 싸움) + 날씨·불빛 2가지 + 소품 배치 3가지.
// 사용: const v = pickVariant('판1', { last });  buildSeoulReal(THREE, { ..., field: '80x24', variant: v });
//   v.id 를 저장해 두었다가 다음에 last 로 넘기면 같은 배치·날씨가 바로 되풀이되지 않음. 시험할 때는 pickVariant('판1', { layout: 'b', weather: '물안개' })
// 충돌 자료(m.collision)와 출발 자리(m.layout.fields['80x24'].spawn)는 변형에 맞게 나오므로 전투 계산 쪽 연결은 그대로.
// 배치 규칙: 전장 가운데를 중심으로 반 바퀴 돌리면 같은 모양(두 편이 공평), 사격선 위 엄폐물의 내구·막는 비율 합은 배치끼리 같게 맞춤.

// 엄폐물 종류별 기본값: [이름, 크기 w·h·d, 내구, 막는 비율, 부서짐]
const T = {
  car: ['버려진 승용차', [4.4, 1.6, 2], 80, .45], truck: ['정비 트럭', [5.2, 2.3, 1.9], 200, .8], barrier: ['점령군 바리케이드', [6, 1.8, .9], 70, .45],
  drums: ['연료 드럼통', [2.2, 1.4, 2.6], 50, .45], sentry: ['감시 초소', [2.4, 4.2, 2.4], 100, .6], booth: ['관리 초소', [2.6, 2.8, 2.2], 150, 1],
  container: ['정비 컨테이너', [6.5, 2.6, 2.6], 300, 1], jersey: ['콘크리트 방호벽', [8, 1.8, 2.2], 80, .3], blocks: ['콘크리트 블록', [9, 1.2, 2.4], 9999, .35, false],
  van: ['버려진 승합차', [4, 2.4, 2.2], 80, .45], stripe: ['줄무늬 방호벽', [6, 1.4, 1], 70, .45], kiosk: ['가판대', [2.4, 2.6, 1.8], 150, 1],
  guard: ['경비 초소', [2.6, 4.2, 2.6], 100, .6], wcrates: ['나무 상자 더미', [2, 1.8, 2.2], 50, .45], fallenSign: ['떨어진 간판', [6, 1.8, 1], 70, .45],
  floodlight: ['점령군 작업등', [2.4, 4.2, 2], 100, .6], crates: ['점령군 물자 상자', [4, 1.8, 2], 80, .45], relay: ['감시 중계기', [2, 1.8, 2], 50, .45],
};
let n = 0;
const one = (type, x, z, ry = 0) => { const [name, size, hp, block, d = true] = T[type]; return { id: type + (++n), type, name, pos: [x, 0, z], rotY: +ry.toFixed(4), size, hp, block, destructible: d }; };
const pair = (type, x, z, ry = 0) => [one(type, x, z, ry), one(type, -x, -z, type === 'blocks' ? ry : ry + Math.PI)];
const Q = Math.PI / 2;
// [x, z] 가로등, [x, z, 빨강] 굴러다니는 드럼통: 반대쪽도 짝으로
const mir = a => a.flatMap(([x, z, r]) => r == null ? [[x, z], [-x, -z]] : [[x, z, r], [-x, -z, r]]);

// 하늘·빛. 붉은색은 위험 표식과 보스 판에만
const SKY = { mid: 0x0c1626, ground: 0x0a0c10, sunDir: [.3, .1, -1], sunColor: 0x2a2a3a, sunSize: 2, sunGlow: .2, clouds: .5, cloudColor: 0x1a2030 };
const env = (background, fogC, near, far, key, fill, amb) => ({ background, fog: { color: fogC, near, far, backdropFar: far }, lighting: { key: { c: key[0], i: key[1], dir: [-4, 12, 8] }, fill: { c: fill[0], i: fill[1], dir: [4, 6, -8] }, amb: { c: amb[0], i: amb[1] } } });
const W = {
  해진직후: { note: '해가 막 진 남색 하늘, 지평선에 남은 노을', sky: { ...SKY, top: 0x0c1a3a, mid: 0x2c3f70, horizon: 0xb8704e, ground: 0x141a28, clouds: .7, cloudColor: 0x3a3a5c, stars: .08 }, env: env(0x2c3a66, 0x4a4a74, 60, 900, [0xf4aeb0, 1.5], [0x7c94f0, .9], [0x50588c, 1.3]), signLit: 2, dim: .8 },
  물안개: { note: '물안개가 껴 먼 건물이 흐릿함', sky: { ...SKY, top: 0x101c2e, mid: 0x1e2e44, horizon: 0x2c3e56, stars: 0, clouds: .2 }, env: env(0x2c4058, 0x344a62, 34, 185, [0xa8c0ea, 1.3], [0xffb070, .4], [0x3a4e70, 1.0]), signLit: 3 },
  비: { note: '비 오는 밤, 젖은 바닥에 간판 빛이 번짐', sky: { ...SKY, top: 0x060a12, mid: 0x0e1828, horizon: 0x1a2840, stars: 0, clouds: .9 }, env: env(0x101b2c, 0x16243a, 55, 620, [0x9cb4ec, 1.2], [0x58c8d8, .5], [0x30446c, 1.0]), signLit: 4, rain: 1, wet: 1.7 },
  갠밤: { note: '맑게 갠 밤, 간판 절반이 켜짐', sky: null, env: null, signLit: 3 },
  붉은안개: { note: '감시등 빛에 물든 안개', sky: { ...SKY, top: 0x0a0a14, mid: 0x1a1220, horizon: 0x3a1a22, stars: 0, clouds: .6, cloudColor: 0x2a1820 }, env: env(0x24141e, 0x3c1a22, 40, 260, [0xb0b4e4, 1.35], [0xff5a3c, .6], [0x3a3a60, .95]), signLit: 0, lamp: 0xff7a4a },
  정전: { note: '도시 불이 모두 꺼지고 달빛과 감시등만', sky: { ...SKY, top: 0x050a16, mid: 0x101e38, horizon: 0x22345a, stars: .6, clouds: .25 }, env: env(0x0c1730, 0x122040, 70, 900, [0xc0d4ff, 1.7], [0x4a78c8, .55], [0x283c6c, .85]), signLit: 0, lamp: 0xbcd4ff },
  // 3탄 세 판의 시간대. mood = 밤 톤 대신 쓸 값: skin(벽 색 kit/war-skin.js 덮어쓰기), light(기준 조명에 곱할 빛깔: 해, 보조, 전체), sun(해 자리), key(기체를 비추는 해 세기), rain, refl(젖은 바닥 반사), mark(길 자국 밝기), glow(가로등 불빛), beam(감시탑 빛줄기), road(노면 색), signOff(간판 불 끔)
  낮: { note: '연기 낀 흐린 한낮', sky: { top: 0x5f7d96, mid: 0x93a6ad, horizon: 0xc4c8c2, ground: 0x6a665c, sunDir: [-.5, .62, -.6], sunColor: 0xfff0d0, sunSize: 420, sunGlow: .5, stars: 0, clouds: .85, cloudColor: 0xb9bab4 }, env: env(0xb4bcbd, 0xb4bcbd, 70, 620, [0xffffff, 1], [0xffffff, 1], [0xffffff, 1]), signLit: 0, wet: 0, lamp: null,
    mood: { skin: { look: [1.3, 1.27, 1.2], tint: [1.35, 1.32, 1.24], cover: [1.3, 1.26, 1.18], cap: .6, neon: .5, litWin: 0, shopLit: .3 }, light: { key: [1.5, 1.4, 1.2], fill: [.7, .85, 1], amb: [1.2, 1.3, 1.45] }, sun: [-6, 12, 6], key: 2.5, rain: 0, refl: 0, mark: .9, back: 1, glow: .12, beam: .35, signOff: 1, road: '#4c4b47' } },
  노을: { note: '해가 지는 저녁, 붉은 하늘이 물길에 비침', sky: { top: 0x3a3340, mid: 0x8a5844, horizon: 0xe08a42, ground: 0x4a3830, sunDir: [0, .075, -1], sunColor: 0xffb050, sunSize: 1500, sunGlow: 1.5, stars: 0, clouds: .9, cloudColor: 0x6e4a40 }, env: env(0xc07a50, 0xc07a50, 45, 420, [0xffffff, 1], [0xffffff, 1], [0xffffff, 1]), signLit: 1, wet: .8, lamp: 0xffc890,
    mood: { skin: { look: [1.05, .9, .8], tint: [.85, .68, .58], cover: [.86, .74, .66], cap: .48, neon: 1, litWin: .06, shopLit: .6 }, light: { key: [1.45, .95, .58], fill: [.9, .72, .95], amb: [1.05, .85, .95] }, sun: [-10, 5, 4], key: 2.4, rain: 0, refl: .5, mark: .6, back: .8, glow: .6, beam: .8, road: '#40372f',
      // 기체만 비추는 빛(assembly-3d.html botLight3): [빛깔, 세기, 자리]. 해가 북쪽(화면 안쪽) 지평선에 있어 뒤에서 주황빛이 감돌고 앞은 하늘빛으로 가라앉음. cast = 긴 그림자 [폭, 길이, 기울기, 진하기]
      bot: { key: [[1, .8, .62], 1.75, [-9, 6, 3]], fill: [[1, .56, .24], 3.4, [3, 3.4, -9]], amb: [[1, .86, .84], .78], rim: [0xffa052, .75], cast: [3.6, 6.4, .06, .85] } } },
  밤비: { note: '비 쏟아지는 밤, 어둑시니의 붉은 감시등만 켜짐', sky: { ...SKY, top: 0x04070d, mid: 0x0c1520, horizon: 0x1d2c3a, stars: 0, clouds: .95, cloudColor: 0x141c28 }, env: env(0x182632, 0x182632, 22, 260, [0xffffff, 1], [0xffffff, 1], [0xffffff, 1]), signLit: 1, wet: 1.7, lamp: 0xff5a3a,
    mood: { skin: { look: [.6, .64, .72], tint: [.27, .31, .38], cover: [.46, .5, .58], litWin: .04 }, light: { key: [.8, .92, 1.15], fill: [1.5, .5, .42], amb: [.7, .85, 1.1] }, sun: [-6, 10, 7], key: 1.95, rain: 1.6, refl: 1, mark: .34, back: .42, glow: 1, beam: 1.5, road: '#2c2f33' } },
  // 정식판 도시(maps/cities/)에서 더 쓰는 시간대. 장소 파일의 weather·mood로 덮어쓸 수 있음
  아침: { note: '해가 막 오른 맑은 아침', sky: { top: 0x4f86b8, mid: 0x9cc0d4, horizon: 0xf0d8b0, ground: 0x6a6a64, sunDir: [-.7, .28, -.6], sunColor: 0xffe2b0, sunSize: 700, sunGlow: .9, stars: 0, clouds: .45, cloudColor: 0xf0e4d8 }, env: env(0xc4d0d4, 0xc4d0d4, 90, 900, [0xffffff, 1], [0xffffff, 1], [0xffffff, 1]), signLit: 0, wet: .2, lamp: null,
    mood: { skin: { look: [1.35, 1.27, 1.14], tint: [1.32, 1.26, 1.14], cover: [1.28, 1.22, 1.12], cap: .6, neon: .5, litWin: .03, shopLit: .3 }, light: { key: [1.65, 1.42, 1.08], fill: [.7, .88, 1.12], amb: [1.12, 1.22, 1.42] }, sun: [-10, 8, 4], key: 2.6, rain: 0, refl: .15, mark: .9, back: 1, glow: .12, beam: .35, signOff: 1, road: '#4b4c4c' } },
  밤: { note: '비 없는 맑은 밤, 간판과 창 불빛', sky: { ...SKY, top: 0x060b18, mid: 0x101c34, horizon: 0x2c3454, stars: .35, clouds: .45, cloudColor: 0x1c2438 }, env: env(0x1c2740, 0x1c2740, 60, 620, [0xffffff, 1], [0xffffff, 1], [0xffffff, 1]), signLit: 4, wet: .5, lamp: 0xffd8a0,
    mood: { skin: { look: [.72, .74, .84], tint: [.4, .42, .5], cover: [.6, .62, .7], litWin: .2, neon: 1, shopLit: .8 }, light: { key: [.95, 1, 1.2], fill: [1.1, .8, .75], amb: [.85, .92, 1.2] }, sun: [-6, 10, 7], key: 2.1, rain: 0, refl: .4, mark: .5, back: .6, glow: 1, beam: 1, road: '#303236' } },
};
// 3탄(?slice=3) 서울 세 판: 판마다 시간대와 지형이 다름. land: 골목(큰길에 낮은 가게 줄), 물길(파낸 물길과 아치 다리), 빈터(교차로 건물을 밀어 버린 광장)
export const STAGE3 = { 판1: { weather: '낮', land: '골목', name: '도심 골목' }, 판2: { weather: '노을', land: '물길', name: '물길 다리 앞' }, 판3: { weather: '밤비', land: '빈터', name: '어둑시니 빈터' } };
// 시간대(전투 계산 battle-sim.js C.tod): 날씨 이름 → 낮·노을·밤. wx = 비·안개(센서 가림 C.sensor.occ)
const TIME = { 낮: 'day', 아침: 'day', 노을: 'dusk', 해진직후: 'dusk' }, RAIN = { 비: 'rain', 밤비: 'rain', 물안개: 'fog', 붉은안개: 'fog' };
export const TIMES = [['낮', 'day'], ['노을', 'dusk'], ['밤', 'night']];
export function timeOf(id, sky) { const k = TIME[id] || 'night', d = sky && sky.sunDir, l = d && Math.hypot(d[0], d[2]); return { k, wx: RAIN[id] || null, sun: l ? [d[0] / l, d[2] / l] : null }; }   // sun = 전장 좌표에서 해가 있는 쪽(화면의 x, z가 계산의 x, y)
export const LANDS = ['골목', '물길', '빈터'];

export const VARIANTS = {
  판1: { name: '수표교 다리 앞', st: [-32, -15.5], cross: [-20, 8], seed: 4, canal: [-15, -4], bus: 13, cars: [[-34, 0x7a828e, 0], [31, 0x6a4a44, Math.PI]], towers: [[-26, 15, 0], [6, -13, 1], [32, -15, 2]], screen: 21, state: 'occupied', theme: 'bridge', weather: ['해진직후', '물안개'], layouts: {
    a: { name: '초소 앞 건널목', covers: () => [one('guard', 0, 0), ...pair('van', -12, 1.8, .2), ...pair('stripe', -6.5, -5.8, Q), ...pair('wcrates', -18, -5), ...pair('blocks', -25, -9.2), ...pair('jersey', 9, -8.6), one('booth', -31, 7.8), one('truck', 31, -7.8)], lamps: [[-20, 9.2], [-3, -9.6], [-34, -9]], drums: [] },
    b: { name: '엇갈린 방호벽', covers: () => [one('guard', 0, -.6), ...pair('wcrates', -7, 1.6), ...pair('van', -14.5, 6.6), ...pair('stripe', -10.5, -2.6, .9), ...pair('jersey', -23, -8.6), ...pair('blocks', 4, -9.2), one('kiosk', -32, 5), one('container', 32, -5, .4)], lamps: [[-10, 9.6], [-27, 9.2], [-15, -9.6]], drums: [] },
    c: { name: '빈 사거리', covers: () => [...pair('wcrates', -3.2, -2.4), one('guard', 0, 6.4), ...pair('van', -11, -.6, Q), ...pair('stripe', -19, 2, Q), ...pair('jersey', -6, 8.8), ...pair('blocks', -27, 9.2), one('truck', -30, -6, .3), one('booth', 29, 6.5)], lamps: [[-13, 9.4], [-22, -9.4], [-35, 8.6]], drums: [] } } },
  판2: { name: '간판 상가 앞', st: [75, -15.5], cross: [-9, 9], seed: 9, canal: [-26, -17], bus: 4, cars: [[-38, 0x46586e, 0], [22, 0x7a828e, Math.PI]], towers: [[-6, 13, 0], [16, -14, 1], [40, -15, 2]], screen: 31, state: 'occupied', theme: 'market', weather: ['비', '갠밤'], layouts: {
    a: { name: '버려진 찻길', covers: () => [one('sentry', 0, 0), ...pair('car', -13, 2.2, .35), ...pair('barrier', -7, -5.6, Q), ...pair('drums', -18, -5.4), ...pair('blocks', -24, -9.2), ...pair('jersey', -6, 7.8), one('truck', -30, 7.6), one('booth', 32, -8)], lamps: [[-20, 9.2], [-4, -9.4], [-32, -9.2]], drums: [] },
    b: { name: '무너진 간판', covers: () => [one('sentry', 0, 5.2), ...pair('fallenSign', -5.4, -2.2, 1.2), ...pair('car', -13, 7.6, -.2), ...pair('drums', -9.5, 1.8), ...pair('jersey', -24, -8.6), ...pair('blocks', 5, -9.2), one('container', -31, 3, .3), one('kiosk', 31, -4)], lamps: [[-10.4, 9.6], [-29, 9.2], [-15, -9.6]], drums: [] },
    c: { name: '막힌 도로', covers: () => [one('sentry', 0, 0), ...pair('car', -5.2, -5.4, 1.2), ...pair('fallenSign', -11.5, 1, Q), ...pair('drums', -19, 2.4), ...pair('blocks', -8, 9.2), ...pair('jersey', -26, 8.6), one('kiosk', -32, -3), one('truck', 30, 2, Q)], lamps: [[-17, 9.4], [-1.5, -9.4], [-34, 8.8]], drums: [] } } },
  판3: { name: '관수교 앞 빈터', st: [164, -15.5], cross: [-24, 24], seed: 14, canal: [-12, -4], gaps: [[-2, 32]], bus: -25, cars: [[36, 0x7a828e, 0]], towers: [[-34, 14, 0], [-20, 14, 1], [38, -15, 2]], screen: -33, state: 'boss', theme: 'relay', clear: [165, -66, 204, -30], weather: ['붉은안개', '정전'], layouts: {
    a: { name: '감시 광장', covers: () => [one('floodlight', 0, 0), ...pair('crates', -12, 2.6, .15), ...pair('barrier', -6, 6.2, Q), ...pair('relay', -18.5, -4.6), ...pair('container', -28, 7.6, .2), ...pair('blocks', -26, -9.2)], lamps: [[-36, 9], [-10, -9.6]], drums: [] },
    b: { name: '이중 방벽', covers: () => [...pair('barrier', -4.6, -1.6, Q), one('floodlight', 0, 7), ...pair('crates', -13.5, 5.4, Q), ...pair('relay', -9.6, -6.6), ...pair('container', -30, -5, 1.2), ...pair('blocks', -25, 9.2)], lamps: [[-20, 9.4], [-34, 9]], drums: [] },
    c: { name: '물자 집결지', covers: () => [one('floodlight', 0, -.4), ...pair('crates', -6.4, 3, .5), ...pair('relay', -11, -1.4), ...pair('barrier', -18.5, 3.6, Q), ...pair('container', -30, 0, Q), ...pair('blocks', 4, 9.2)], lamps: [[-14, 9.6], [-24, -9.4]], drums: [] } } },
};

// 판 이름이 표에 없으면 null(원래 모습). last = 지난번 v.id
export function pickVariant(key, o = {}) {
  const V = VARIANTS[key]; if (!V) return null; const rand = o.rand || Math.random, [, lastL, lastW] = (o.last || '').split('/');
  if (o.s3 && STAGE3[key]) o = { ...o, weather: STAGE3[key].weather, land: STAGE3[key].land };
  const pick = (list, avoid) => { const l = list.length > 1 ? list.filter(x => x !== avoid) : list; return l[Math.floor(rand() * l.length) % l.length]; };
  const lk = o.layout || pick(Object.keys(V.layouts), o.last && o.last.startsWith(key + '/') ? lastL : null), wk = o.weather || pick(V.weather, o.last && o.last.startsWith(key + '/') ? lastW : null), L = V.layouts[lk]; n = 0;
  return { id: `${key}/${lk}/${wk}`, key, name: V.name, layoutName: L.name, st: V.st, state: V.state, theme: V.theme, clear: V.clear, cross: V.cross, seed: V.seed, canal: V.canal, gaps: V.gaps, bus: V.bus, cars: V.cars, towers: V.towers, screen: V.screen, land: o.land || '', swap: o.swap ? 1 : 0, canalRoad: o.land === '물길' ? 1 : 0, weather: { id: wk, ...W[wk] }, covers: L.covers(), props: { lamps: mir(L.lamps), drums: mir(L.drums) } };
}
export const variantIds = () => Object.keys(VARIANTS).flatMap(k => Object.keys(VARIANTS[k].layouts).flatMap(l => VARIANTS[k].weather.map(w => `${k}/${l}/${w}`)));
