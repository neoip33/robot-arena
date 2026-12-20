// node prototype/battle-test.js [N] [리그N] : 내 조립 × 상대 3종의 승률표(각 N판) + 무기×하체 리그전·거리 유지 확인
const S = require('./battle-sim.js');
const ENEMIES = {
  철벽: { legs: '캐터필러', body: '중장갑', weapon: '대포', ammo: '철갑탄', shield: null },
  돌격기사: { legs: '이족', body: '경량', weapon: '검', ammo: '철갑탄', shield: 'weapon' },
  부식사수: { legs: '이족', body: '표준', weapon: '부식포', ammo: '철갑탄', shield: null },
};
const N = +process.argv[2] || 200, rows = [];
for (const legs of ['이족', '캐터필러']) for (const body of ['경량', '표준', '중장갑']) for (const ammo of ['철갑탄', '고폭탄']) for (const shield of [null, 'head', 'weapon']) {
  const me = { legs, body, weapon: '말벌', ammo, shield };
  const ld = S.loadOf(me), r = { name: `${legs}/${body}/${ammo}/${shield || '방패없음'}`, load: `${ld.tot}/${ld.load}` };
  for (const k in ENEMIES) { let w = 0; for (let i = 0; i < N; i++) if (S.run(me, ENEMIES[k], i * 7919 + 1).winner === 'A') w++; r[k] = Math.round(w / N * 100); }
  rows.push(r);
}
console.table(rows);
const cross = {};
for (const a in ENEMIES) { cross[a] = {}; for (const b in ENEMIES) { let w = 0; for (let i = 0; i < N; i++) if (S.run(ENEMIES[a], ENEMIES[b], i * 104729 + 3).winner === 'A') w++; cross[a][b] = Math.round(w / N * 100); } }
console.log('상대 3종끼리 (행이 이긴 %)'); console.table(cross);
const s = S.run({ legs: '이족', body: '경량', weapon: '말벌', ammo: '철갑탄', shield: null }, ENEMIES.철벽, 5);
console.log('예시 경기', s.winner, s.time.toFixed(1) + '초', S.reasons(s, 'A').map(r => r.title));

// ── 무기 × 하체 리그전(맵 3종) + 원거리의 거리 유지 확인. node prototype/battle-test.js [N] [리그 N=40]
const N2 = +process.argv[3] || 40, WS = ['말벌', '대포', '검', '부식포'], LS = ['이족', '캐터필러'], BL = [];
for (const w of WS) for (const l of LS) BL.push({ n: `${w}/${l}`, b: { legs: l, body: '표준', weapon: w, ammo: '철갑탄', shield: null } });
const lw = Object.fromEntries(BL.map(x => [x.n, 0])), kite = {};
for (const map of [undefined, 'city', 'busan']) for (let i = 0; i < BL.length; i++) for (let j = 0; j < BL.length; j++) { if (i === j) continue;
  for (let k = 0; k < N2; k += 2) {   // 같은 짝을 좌우 바꿔 한 번씩
    const s = S.create(BL[i].b, BL[j].b, k * 7919 + i * 31 + j * 17 + (map ? map.length : 0), { map, ult: true });
    let close = 0, n = 0, dsum = 0;
    while (!s.over) { S.aiOrders(s, 'A'); S.aiOrders(s, 'B'); S.step(s); const d = Math.hypot(s.A.x - s.B.x, s.A.y - s.B.y); dsum += d; n++; if (d <= 3.5) close++; }
    lw[(s.winner === 'A' ? BL[i] : BL[j]).n]++;
    if (BL[i].b.weapon !== '검' && BL[j].b.weapon === '검') { const kk = `${BL[i].n} 대 ${BL[j].n}`, q = kite[kk] || (kite[kk] = { d: 0, c: 0, g: 0 }); q.d += dsum / n; q.c += close / n; q.g++; } } }
const games = 3 * (BL.length - 1) * N2;
console.log(`무기 × 하체 리그전 (돔·서울·부산, 짝마다 ${N2}판, 표준 바디) — 전체 승률 %`);
console.table(Object.fromEntries(BL.map(x => [x.n, { 승률: Math.round(lw[x.n] / games * 100) }])));
console.log('무기별', WS.map(w => `${w} ${Math.round((lw[w + '/이족'] + lw[w + '/캐터필러']) / games / 2 * 100)}%`).join(' · '), '/ 하체별', LS.map(l => `${l} ${Math.round(WS.reduce((s2, w) => s2 + lw[w + '/' + l], 0) / games / 4 * 100)}%`).join(' · '));
console.log('원거리 대 검: 평균 거리(m)와 근접권(3.5m 안) 시간 비율');
console.table(Object.fromEntries(Object.entries(kite).map(([k, v]) => [k, { 평균거리: +(v.d / v.g).toFixed(1), 근접권: Math.round(v.c / v.g * 100) + '%' }])));
