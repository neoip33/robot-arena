// node prototype/battle-test.js : 내 조립 × 상대 3종의 승률표 (각 200판)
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
