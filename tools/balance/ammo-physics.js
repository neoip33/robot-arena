// 탄종 공학 계산(BALANCE.md 31장). node tools/balance/ammo-physics.js
// 기준: 실제 30mm 기관포·120mm 전차포 탄의 질량·속도·작약으로 에너지를 내고, 게임 관통(mm)은 "단면적당 운동 에너지(E/A)"에 비례하도록
// 지금 게임의 철갑탄 관통(다총열 73mm)에 한 번만 맞춘다(눈금 k). 그러면 대구경 관통도 계산으로 나온다(지금 167mm와 비교).
const TNT = 4.184e6;   // J/kg, 작약(TNT 환산) 화학 에너지
const CAL = {
  소구경: { name: '다총열 기관포(30mm)', d: .030, m: .40, v: 1000, he: .035, core: { d: .020, m: .20, v: 1150 }, range: 44 },
  대구경: { name: '컬버린 대구경 포(120mm)', d: .120, m: 18, v: 900, he: 2.2, core: { d: .027, m: 4.6, v: 1650 }, range: 62 } };
const A = d => Math.PI * d * d / 4, E = (m, v) => .5 * m * v * v;
const s = CAL.소구경, k = 73 / (E(s.m, s.v) / A(s.d) / 1e6);   // mm per (MJ/m²)
const out = {};
for (const key in CAL) { const c = CAL[key], ek = E(c.m, c.v), ea = ek / A(c.d) / 1e6, sd = c.m / A(c.d);
  const L = 127 * sd / (s.m / A(s.d));   // 감속 거리(게임 m): 단면 밀도(m/A)에 비례. 소구경 먼거리 관통 0.5배(지금 값)에 맞춘 127m
  const farAP = Math.exp(-2 * c.range / L);
  const ck = c.core, eC = E(ck.m, ck.v), eaC = eC / A(ck.d) / 1e6, LC = 127 * (ck.m / A(ck.d)) / (s.m / A(s.d)) * .55;   // 경심: 가벼운 탄심이라 감속이 빠름(공기저항이 큰 운반통 몫 0.55)
  const he = c.he * TNT;
  out[key] = { 이름: c.name, '질량_kg': c.m, '포구속도_m/s': c.v, '운동에너지_kJ': Math.round(ek / 1e3), '단면적당_MJ/m²': Math.round(ea),
    철갑_관통_mm: Math.round(k * ea), '철갑_최대사거리_배율': +farAP.toFixed(2),
    '경심_탄심': `${ck.d * 1000}mm ${ck.m}kg ${ck.v}m/s`, '경심_단면적당_MJ/m²': Math.round(eaC), 경심_관통_mm_계산: Math.round(k * eaC), '경심_최대사거리_배율': +Math.exp(-2 * c.range / LC).toFixed(2),
    '작약_kg': c.he, '폭압에너지_MJ': +(he / 1e6).toFixed(2), '고폭_관통_mm': Math.round(4.5 * Math.cbrt(c.he / .035) * (c.d / .03) ** 0),   // 폭압 관통 ≈ 작약의 세제곱근(30mm 고폭 약 4~5mm)
    '부식_mm/발': +(3 * c.d / .03).toFixed(1),   // 도포량 ∝ 구경³, 덮는 넓이 ∝ 구경² → 두께 깎임 ∝ 구경
    '방전_머리고장/발': +Math.min(1, .25 * (c.d / .03) ** 1.5).toFixed(2),   // 축전량 ∝ 탄 부피, 방전은 표면으로 흩어져 1.5제곱
    '소이_발열_MJ': +(c.he * 4.0).toFixed(2), '소이_불_초/발': +Math.min(6, 1 + 4 * Math.cbrt(c.he / 2.2)).toFixed(1) }; }
if (require.main === module) { console.log('눈금 k =', k.toFixed(4), 'mm / (MJ/m²)'); console.table(out); }
module.exports = { CAL, out, k };
