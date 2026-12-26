// 3탄 스테이지의 실제 장소를 고르는 한 곳. 장소마다 파일 하나(place-*.js)이고, 값이 null이면 예전 서울 거리 그대로.
// 장소 파일이 줄 수 있는 것(모두 없어도 됨):
//   field   { w, h }                 전장 크기(m). 기본 200×120
//   plan    { av, roads, walks, cross, city, alley, tower, lamps, lanes, spawn }   city-plan.js S3PLAN을 덮어씀. lanes = 가운데 대로의 흰 차선 x 자리. city를 주면 tower는 [건물 id, 빛 방향]
//   sides   []                       동서쪽 바깥 건물(farBlock 목록, 거리 좌표). 안 주면 저절로
//   data(d) → d                      지도 자료 바꿔 끼우기(channel, water, bridges, roads, marks, near, far). 빈 배열도 됨
//   covers(VR, WIDE) → []            거리 엄폐물을 직접 줌(전장 좌표, pos [x, 0, z]). 안 주면 변형 a·b·c의 엄폐물
//   skin, mood                       벽 스킨과 하늘·안개·빛에 덮어쓸 값. skin.key를 새로 지으면 벽 무늬 판이 따로 생김
//   off     { front, back, towers, lamps, rail, scars, dress, props, cars, brook, cross, south }
//                                    true면 예전 거리의 그 부분을 안 놓음(앞줄 상가, 뒷줄, 앞줄 감시탑, 북쪽 가로등, 남쪽 난간과 돌벽, 길가 잔해, 점령 꾸밈, 변형 소품, 버스와 차, 갈래 물길, 남쪽 동서 도로의 차선, 전장 밖 남쪽 가로등·가로수·차)
//           off.old = true면 청계천 동네(바닥과 도로, 지도 건물, 가로수, 버스, 먼 산)를 통째로 안 그림. 이때 groups.ground·buildings·signs·detail 의 원점이 전장 가운데가 되니 build에서 바닥부터 직접 지을 것
//   wetFloor { w, d, x, z, holes }    젖은 바닥 거울의 자리와 크기(전장 좌표)
//   weather {}                       날씨 값(하늘 sky, 안개 env)에 덮어쓸 것
//   signs(o, 엄폐물, ADV) → 목록      건물 한 채의 간판을 더하거나 바꿈
//   canal   {}                       물길 숫자(seoul-real.js CANAL_ROAD)를 덮어씀. 물길 스테이지만
//   street(ctx) → { front, back }    앞줄·뒷줄 건물 목록을 직접 줌(streetPlan과 같은 모양)
//   builders(ctx) → { 종류: fn }     새 엄폐물 그림. ctx.base = 원래 그림들(건물 shop 위에 덧붙일 때)
//   open    [왼쪽 x, 오른쪽 x]        북쪽 지평선까지 비워 둘 길(지도 자료의 먼 건물을 뺌)
//   cam     { el, lift }             전투 카메라의 내려다보는 각도와 위쪽 여백(follow-cam.js CFG). 먼 산·탑이 전투 중에도 보이게. 기본 el [18, 25], lift [.1, .2]
//   virtual  true                    가상 장소: 전투 화면에 실제 지도 출처를 적지 않음
//   build(ctx)                       그 장소만의 구조물. ctx.g에 담으면 전장 좌표. ctx 전체는 seoul-real.js에서 PL.build를 부르는 자리
import eulji from './place-eulji.js';
import cheong from './place-cheong.js';
import station from './place-station.js';
import { FULL } from '../full/index.js';
import { timeOf } from './seoul-real-variants.js';
// 잿빛 골목(을지로)을 예전 서울 거리로 되돌려 보기: 주소에 &oldmap=1
const OLD_STREET = typeof location !== 'undefined' && /[?&]oldmap\b/.test(location.search);
// 정식판 전장(maps/full)은 열 때만 받는 함수로 들어감. 실제 장소 파일은 placeOf(이름)로 꺼낼 것
export const PLACES = { 골목: OLD_STREET ? null : eulji, 물길: cheong, 빈터: station, ...Object.fromEntries(FULL.map(f => [f.land, f.load])) };
/** 정식판 장소는 땅·벽·물 색이 그 장소의 원래 시간대에 맞춰 칠해져 있음. 다른 시간대를 고르면 곱할 값(빨강, 초록, 파랑). 같은 시간대나 서울 세 장소면 null */
const TONE = { day: [1, .98, .94], dusk: [.95, .74, .62], night: [.44, .48, .64] };
export function relight(land, k) { const f = FULL.find(x => x.land === land), b = f && timeOf(f.weather).k; return !f || b === k ? null : TONE[k].map((v, i) => Math.min(1.7, v / TONE[b][i])); }
export const placeOf = async land => { const p = PLACES[land]; return typeof p === 'function' ? (await p()).default : p; };
