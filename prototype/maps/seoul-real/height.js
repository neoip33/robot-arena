// 서울 전장의 건물 높이를 정하는 한 곳(3탄·시험장). 2탄(?slice=2)과 1탄 거리는 예전 높이 그대로.
// 층수 = 1층 위에 얹는 층(1층 4m, 위층 3.2m). 예: 6 → 4 + 6×3.2 = 23m. 기체 키는 약 8m.
//   배치 표(city-plan.js)에서 위층이 low 이하인 건물은 낮은 채로 둠 → 4족이 오르는 옥상(battle-sim C.roof.h 6~11m. 고층 등반 C.roof.high를 켜면 hi 31m까지)
//   내구도는 배치 표의 낮은 층수로 이미 정해져 있어, 여기서 높여도 부서지는 데 드는 화력은 그대로임
export const HEIGHT = {
  low: 2,                                     // 이 층수까지는 높이지 않음(4족 옥상)
  cover: [5, 9],                              // 싸우는 구역 안의 부서지는 건물: 가장 낮은 층 ~ 가장 높은 층
  front: [6, 11],                             // 구역 바로 뒤 앞줄 상가
  back: [[9, 15], [11, 19], [13, 23], [15, 26], [16, 28], [16, 28]],   // 그 뒤 여섯 줄(가까운 줄부터)
  side: { near: [7, 13], far: [12, 24], from: 135 },                    // 동서쪽 바깥. from(m)보다 멀면 far
  tower: { every: 9, floors: [34, 44], row: 2 },                        // 먼 고층: 뒤 row 번째 줄부터 every 채에 하나
};
// 저층부 턱: 지붕이 over(m)보다 높아 4족이 옥상까지 못 오르는 건물은 위층 f개 위에서 앞쪽 m칸(한 칸 3.2m)만큼 물러나 올라설 자리를 만듦.
//   over 는 battle-sim.js C.roof.hi 와 같은 값. 그림은 kit/war-city.js o.step, 계산은 엄폐물의 led { nx, ny, d 깊이, h 높이 }(정면 쪽)
export const LEDGE = { over: 31, f: 3, m: 2 };
export function addLedges(covers, L = LEDGE) {
  for (const c of covers) { const b = c.b; if (!b || c.size[1] <= L.over || b.nz <= L.m) continue; b.step = { f: L.f, m: L.m }; c.led = { nx: b.turn || 0, ny: b.turn ? 0 : 1, d: L.m * 3.2, h: +(4 + L.f * 3.2).toFixed(1) }; }
}
const mix = (seed, [a, b]) => { const v = Math.sin(seed * 91.7 + 13.1) * 43758.5; return a + Math.floor((v - Math.floor(v)) * (b - a + 1)); };

export function raiseCovers(covers, H = HEIGHT) {
  for (const c of covers) if (c.b && !c.fix && c.b.floors > H.low) { c.b.floors = mix(c.b.seed, H.cover); c.size[1] = 4 + c.b.floors * 3.2; }
}
export function raiseStreet({ front, back }, H = HEIGHT) {
  for (const o of front) o.floors = mix(o.seed, H.front);
  const rows = [...new Set(back.map(o => o.z))].sort((a, b) => b - a); let n = 0;
  for (const o of back) { const r = rows.indexOf(o.z); o.floors = mix(o.seed, H.back[Math.min(r, H.back.length - 1)]); if (r >= H.tower.row && ++n % H.tower.every === 4) { o.floors = mix(o.seed + 5, H.tower.floors); o.ruin = 0; } }
}
export function raiseSides(sides, H = HEIGHT) { for (const o of sides) o.floors = mix(o.seed, Math.abs(o.x) > H.side.from ? H.side.far : H.side.near); }
