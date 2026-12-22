// 서울 청계천 80×24 전장의 판별 변형. 판마다 청계천의 다른 구간(실제 자리) + 날씨·불빛 2가지 + 소품 배치 3가지.
// 사용: const v = pickVariant('판1', { last });  buildSeoulReal(THREE, { ..., field: '80x24', variant: v });
//   v.id 를 저장해 두었다가 다음에 last 로 넘기면 같은 배치·날씨가 바로 되풀이되지 않음. 시험할 때는 pickVariant('판1', { layout: 'b', weather: '물안개' })
// 충돌 자료(m.collision)와 출발 자리(m.layout.fields['80x24'].spawn)는 변형에 맞게 나오므로 전투 계산 쪽 연결은 그대로.
// 배치 규칙: 전장 가운데를 중심으로 반 바퀴 돌리면 같은 모양(두 편이 공평), 사격선 위 엄폐물의 내구·막는 비율 합은 배치끼리 같게 맞춤.

// 엄폐물 종류별 기본값: [이름, 크기 w·h·d, 내구, 막는 비율, 부서짐]
const T = {
  car: ['버려진 승용차', [4.4, 1.6, 2], 80, .45], truck: ['정비 트럭', [5.2, 2.3, 1.9], 200, .8], barrier: ['점령군 바리케이드', [6, 1.8, .9], 70, .45],
  drums: ['연료 드럼통', [2.2, 1.4, 2.6], 50, .45], sentry: ['감시 초소', [2.4, 4.2, 2.4], 100, .6], booth: ['관리 초소', [2.6, 2.8, 2.2], 150, 1],
  slab: ['무너진 보행판', [6.5, 2.6, 2.6], 300, 1], reedBed: ['갈대 화단', [8, 1.8, 2.2], 80, .3], stoneSteps: ['화강암 계단석', [9, 1.2, 2.4], 9999, .35, false],
  tentStall: ['포장마차', [4, 2.4, 2.2], 80, .45], planters: ['화분 볼라드 줄', [6, 1.4, 1], 70, .45], kiosk: ['가판대', [2.4, 2.6, 1.8], 150, 1],
  lantern: ['등불 조형물', [2.6, 4.2, 2.6], 100, .6], lanternS: ['작은 등불', [2, 1.8, 2.2], 50, .45], fallenSign: ['떨어진 간판', [6, 1.8, 1], 70, .45],
  floodlight: ['점령군 작업등', [2.4, 4.2, 2], 100, .6], crates: ['점령군 물자 상자', [4, 1.8, 2], 80, .45], relay: ['감시 중계기', [2, 1.8, 2], 50, .45],
};
let n = 0;
const one = (type, x, z, ry = 0) => { const [name, size, hp, block, d = true] = T[type]; return { id: type + (++n), type, name, pos: [x, 0, z], rotY: +ry.toFixed(4), size, hp, block, destructible: d }; };
const pair = (type, x, z, ry = 0) => [one(type, x, z, ry), one(type, -x, -z, type === 'stoneSteps' ? ry : ry + Math.PI)];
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
};

export const VARIANTS = {
  판1: { name: '수표교 다리 앞', st: [-32, -.9], state: 'occupied', theme: 'lantern', weather: ['해진직후', '물안개'], layouts: {
    a: { name: '등불 자리', covers: () => [one('lantern', 0, 0), ...pair('tentStall', -12, 1.8, .2), ...pair('planters', -6.5, -5.8, Q), ...pair('lanternS', -18, -5), ...pair('stoneSteps', -25, -9.2), ...pair('reedBed', 9, -8.6), one('booth', -31, 7.8), one('truck', 31, -7.8)], lamps: [[-20, 9.2], [-3, -9.6], [-34, -9]], drums: [[-14.5, 6, 0]] },
    b: { name: '버드나무 산책로', covers: () => [one('lantern', 0, -.6), ...pair('lanternS', -7, 1.6), ...pair('tentStall', -14.5, 6.6), ...pair('planters', -10.5, -2.6, .9), ...pair('reedBed', -23, -8.6), ...pair('stoneSteps', 4, -9.2), one('kiosk', -32, 5), one('slab', 32, -5, .4)], lamps: [[-10, 9.6], [-27, 9.2], [-15, -9.6]], drums: [[-18.5, -3.4, 0]] },
    c: { name: '물 위의 등불', covers: () => [...pair('lanternS', -3.2, -2.4), one('lantern', 0, 6.4), ...pair('tentStall', -11, -.6, Q), ...pair('planters', -19, 2, Q), ...pair('reedBed', -6, 8.8), ...pair('stoneSteps', -27, 9.2), one('truck', -30, -6, .3), one('booth', 29, 6.5)], lamps: [[-13, 9.4], [-22, -9.4], [-35, 8.6]], drums: [[-8, -7.6, 0]] } } },
  판2: { name: '간판 상가 앞', st: [75, .3], state: 'occupied', theme: 'market', weather: ['비', '갠밤'], layouts: {
    a: { name: '버려진 찻길', covers: () => [one('sentry', 0, 0), ...pair('car', -13, 2.2, .35), ...pair('barrier', -7, -5.6, Q), ...pair('drums', -18, -5.4), ...pair('stoneSteps', -24, -9.2), ...pair('reedBed', -6, 7.8), one('truck', -30, 7.6), one('booth', 32, -8)], lamps: [[-20, 9.2], [-4, -9.4], [-32, -9.2]], drums: [[-15.2, -7.4, 1], [-20, -3, 0]] },
    b: { name: '무너진 간판', covers: () => [one('sentry', 0, 5.2), ...pair('fallenSign', -5.4, -2.2, 1.2), ...pair('car', -13, 7.6, -.2), ...pair('drums', -9.5, 1.8), ...pair('reedBed', -24, -8.6), ...pair('stoneSteps', 5, -9.2), one('slab', -31, 3, .3), one('kiosk', 31, -4)], lamps: [[-10.4, 9.6], [-29, 9.2], [-15, -9.6]], drums: [[-18.6, 1.4, 1], [-19.4, 2.2, 0]] },
    c: { name: '막힌 물길', covers: () => [one('sentry', 0, 0), ...pair('car', -5.2, -5.4, 1.2), ...pair('fallenSign', -11.5, 1, Q), ...pair('drums', -19, 2.4), ...pair('stoneSteps', -8, 9.2), ...pair('reedBed', -26, 8.6), one('kiosk', -32, -3), one('truck', 30, 2, Q)], lamps: [[-17, 9.4], [-1.5, -9.4], [-34, 8.8]], drums: [[-22, -7.8, 1], [-22.9, -7.2, 0]] } } },
  판3: { name: '관수교 앞 빈터', st: [164, -.1], state: 'boss', theme: 'relay', clear: [165, -66, 204, -30], weather: ['붉은안개', '정전'], layouts: {
    a: { name: '감시 광장', covers: () => [one('floodlight', 0, 0), ...pair('crates', -12, 2.6, .15), ...pair('barrier', -6, 6.2, Q), ...pair('relay', -18.5, -4.6), ...pair('slab', -28, 7.6, .2), ...pair('stoneSteps', -26, -9.2)], lamps: [[-36, 9], [-10, -9.6]], drums: [[-20, 7.6, 1]] },
    b: { name: '이중 방벽', covers: () => [...pair('barrier', -4.6, -1.6, Q), one('floodlight', 0, 7), ...pair('crates', -13.5, 5.4, Q), ...pair('relay', -9.6, -6.6), ...pair('slab', -30, -5, 1.2), ...pair('stoneSteps', -25, 9.2)], lamps: [[-20, 9.4], [-34, 9]], drums: [[-20.5, .6, 1]] },
    c: { name: '물자 집결지', covers: () => [one('floodlight', 0, -.4), ...pair('crates', -6.4, 3, .5), ...pair('relay', -11, -1.4), ...pair('barrier', -18.5, 3.6, Q), ...pair('slab', -30, 0, Q), ...pair('stoneSteps', 4, 9.2)], lamps: [[-14, 9.6], [-24, -9.4]], drums: [[-23, 6.4, 1], [-23.8, 5.6, 1]] } } },
};

// 판 이름이 표에 없으면 null(원래 모습). last = 지난번 v.id
export function pickVariant(key, o = {}) {
  const V = VARIANTS[key]; if (!V) return null; const rand = o.rand || Math.random, [, lastL, lastW] = (o.last || '').split('/');
  const pick = (list, avoid) => { const l = list.length > 1 ? list.filter(x => x !== avoid) : list; return l[Math.floor(rand() * l.length) % l.length]; };
  const lk = o.layout || pick(Object.keys(V.layouts), o.last && o.last.startsWith(key + '/') ? lastL : null), wk = o.weather || pick(V.weather, o.last && o.last.startsWith(key + '/') ? lastW : null), L = V.layouts[lk]; n = 0;
  return { id: `${key}/${lk}/${wk}`, key, name: V.name, layoutName: L.name, st: V.st, state: V.state, theme: V.theme, clear: V.clear, weather: { id: wk, ...W[wk] }, covers: L.covers(), props: { lamps: mir(L.lamps), drums: mir(L.drums) } };
}
export const variantIds = () => Object.keys(VARIANTS).flatMap(k => Object.keys(VARIANTS[k].layouts).flatMap(l => VARIANTS[k].weather.map(w => `${k}/${l}/${w}`)));
