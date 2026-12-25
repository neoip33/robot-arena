// 정식판 도시 전장 목록(2026-12-25). 시험장(lab.html?map=주소값)에서만 보이고 3탄에는 안 들어감.
// 도시마다 목록 파일이 하나씩 있으니 자기 파일만 고치면 됨(다른 도시와 합치기 충돌이 안 남). 새 도시는 파일을 만들고 아래 두 줄에 더함.
// 한 곳 = { slug, land, city, name, weather, load }
//   slug     주소 값. lab.html?map=slug, 둘러보기는 &look=1. 영문 소문자, 도시끼리 겹치지 않게(예: busan-gamcheon)
//   land     전장 이름표(코드 안에서만 씀, 겹치지 않게). '골목'·'물길'·'빈터'와 '/' 는 쓰지 말 것
//   city     도시 이름(시험장에서 도시별로 묶어 보임)
//   name     화면에 보이는 이름
//   weather  하늘과 빛의 밑바탕: 낮 | 노을 | 밤비. 장소 파일의 weather·mood 로 덮어씀
//   spots    (선택) 크기 비교용 기체 넷이 설 자리 [[x, z] ×4], 전장 좌표
//   load     () => import('./장소 파일.js'). 열 때만 받으므로 전장이 늘어도 다른 화면이 무거워지지 않음
// 장소 파일이 줄 수 있는 것은 ../seoul-real/places.js 맨 위 설명, 본보기는 ../seoul-real/place-station.js (off.old = 서울 동네를 통째로 안 그림)
import seoul from './seoul.js';
import busan from './busan.js';
import murmansk from './murmansk.js';
import bergen from './bergen.js';
import virtual from './virtual.js';
import tokyo from './tokyo.js';
export const FULL = [...seoul, ...busan, ...murmansk, ...bergen, ...virtual, ...tokyo];
