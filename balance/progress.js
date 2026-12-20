// 성장·뽑기 시뮬레이션: node balance/progress.js [--players=2000] [--step=0.5|1]
// 승리마다 뽑기 1회 → 같은 부위·같은 등급 3개 합성 → 33성 팀을 갖추기까지 몇 승이 걸리는지 잰다.
'use strict';
const fs = require('fs'), path = require('path');
const E = require('./engine');
const P = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'robot-parts.json'), 'utf8'));
const R = E.loadRules();
const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const PLAYERS = +(args.players || 2000), MAXW = 4000;

const TIERS = Object.entries(P.gachaPct).map(([s, p]) => [+s, p]);
const PCT = { tiers: TIERS, again: 8, ticket: 5 }; // 다시 뽑기 8%, 능력치 재추첨권 5% (robot-parts.json 규칙과 CLAUDE.md)
const SLOTS = ['하체', '바디', '머리', '무기'];
const SUB = { 하체: ['이족', '4족', '캐터필러'], 바디: ['경량', '표준', '중장갑'], 머리: ['저격수', '해체자', '돌격대장', '유격대', '사냥꾼'], 무기: ['근접', '소구경', '대구경', '화학'] };
const OPT_N = s => (s <= 1 ? 0 : s <= 2.5 ? 1 : s <= 4 ? 2 : 3); // statModel.옵션_개수

function draw(rnd) { // 뽑기 1회 → 부품 또는 재추첨권
  for (;;) {
    let k = rnd() * 100;
    for (const [s, p] of PCT.tiers) { if ((k -= p) < 0) return part(rnd, s); }
    if ((k -= PCT.again) < 0) continue;
    return { ticket: true };
  }
}
function part(rnd, star, slot, sub) {
  slot = slot || SLOTS[Math.floor(rnd() * 4)];
  sub = sub || SUB[slot][Math.floor(rnd() * SUB[slot].length)];
  const n = OPT_N(star), opts = [];
  while (opts.length < n) { const o = Math.floor(rnd() * 6); if (!opts.includes(o)) opts.push(o); }
  return { slot, sub, star, roll: rnd() * 2 - 1, opts, optVal: opts.map(() => rnd()) };
}
// "원하는 옵션" = 부위마다 6개 중 정해 둔 n개. 완벽 = 원하는 옵션이 다 붙고 값이 위 20%
const perfectOpts = p => p.opts.every(o => o < OPT_N(p.star)) && p.optVal.every(v => v >= 0.8);

function fuse(rnd, inv, step, want) {
  // 같은 부위·같은 등급 3개 → 다음 등급. 원하는 조립의 부품(want)은 같은 종류끼리만 합쳐 종류를 지킨다.
  let did = true;
  while (did) {
    did = false;
    for (const slot of SLOTS) for (const [s] of TIERS) {
      if (s >= 5) continue;
      const pool = inv.filter(p => p.slot === slot && p.star === s);
      if (pool.length < 3) continue;
      // 같은 종류 3개가 있으면 그걸로, 아니면 원하지 않는 종류가 섞인 3개
      let pick = null;
      for (const sub of SUB[slot]) { const g = pool.filter(p => p.sub === sub).sort((a, b) => a.roll - b.roll); if (g.length >= 3) { pick = g.slice(0, 3); break; } }
      if (!pick) { const wl = want && want[slot]; const junk = pool.filter(p => !wl || !wl.includes(p.sub)).sort((a, b) => a.roll - b.roll); if (junk.length >= 3) pick = junk.slice(0, 3); }
      if (!pick) continue;
      for (const p of pick) inv.splice(inv.indexOf(p), 1);
      const sub = pick[Math.floor(rnd() * 3)].sub; // 섞으면 넣은 것 중 랜덤
      const np = part(rnd, Math.min(5, s + step), slot, sub);
      const best = Math.max(...pick.map(p => p.roll));
      np.roll = Math.max(np.roll, best - 0.3); // 바닥 = 재료 최고치의 95% (굴림 폭 ±1 ≈ 한 등급의 ±5%로 환산)
      inv.push(np); did = true;
    }
  }
}

// 33성 팀을 만들 수 있나: 부위마다 3개(원하는 조립이면 종류 지정)를 골라 별 합이 33 이상
function teamStars(inv, want, minRoll = -9, needPerfect = false) {
  let t = 0;
  for (const slot of SLOTS) {
    const ok = inv.filter(p => p.slot === slot && p.roll >= minRoll && (!needPerfect || perfectOpts(p)));
    if (!want || slot === '머리') { const s = ok.map(p => p.star).sort((a, b) => b - a); if (s.length < 3) return 0; t += s[0] + s[1] + s[2]; }
    else { for (const sub of want[slot]) { const s = ok.filter(p => p.sub === sub).map(p => p.star); if (!s.length) return 0; t += Math.max(...s); } }
  }
  return t;
}
const aceRobot = inv => SLOTS.every(s => inv.some(p => p.slot === s && p.star === 5));
const all5 = inv => SLOTS.every(s => inv.filter(p => p.slot === s && p.star === 5).length >= 3);

function simulate(opts) {
  const { step = R.합성.등급_상승, drawsPerWin = 1, want = null } = opts;
  const rnd = E.rng32(opts.seed || 1);
  const res = { any33: [], want33: [], ace: [], all5: [], good33: [], perfect33: [], tickets: [] };
  for (let pl = 0; pl < PLAYERS; pl++) {
    const inv = []; let tickets = 0; const got = {};
    // 처음 지급: 부위마다 이름 없는 1성 기본 부품 3개 (CLAUDE.md 제안)
    for (const slot of SLOTS) for (let k = 0; k < 3; k++) inv.push(part(rnd, 1, slot, SUB[slot][k % SUB[slot].length]));
    for (let w = 1; w <= MAXW; w++) {
      for (let d = 0; d < drawsPerWin; d++) { const x = draw(rnd); if (x.ticket) tickets++; else inv.push(x); }
      // 재추첨권: 팀에 쓰는 가장 높은 등급 부품 중 굴림이 가장 낮은 것을 다시 굴림
      while (tickets > 0) { const top = inv.filter(p => p.star >= 2.5).sort((a, b) => a.roll - b.roll)[0]; if (!top) break; tickets--; top.roll = Math.max(top.roll, rnd() * 2 - 1); }
      fuse(rnd, inv, step, want);
      const mark = (k, c) => { if (!got[k] && c) { got[k] = w; res[k].push(w); } };
      mark('any33', teamStars(inv) >= 33);
      if (want) mark('want33', teamStars(inv, want) >= 33);
      mark('good33', teamStars(inv, null, 0.6) >= 33);
      mark('ace', aceRobot(inv));
      mark('all5', all5(inv));
      if (w % 10 === 0) mark('perfect33', teamStars(inv, null, 0.6, true) >= 33);
      if (got.all5 && got.perfect33) break;
    }
  }
  const q = (a, f) => { if (a.length < PLAYERS * f) return `${MAXW}+`; const s = [...a].sort((x, y) => x - y); return s[Math.floor(PLAYERS * f) - 1] || s[s.length - 1]; };
  const summary = k => `중간 ${q(res[k], 0.5)}승 · 운 나쁜 10% ${q(res[k], 0.9)}승`;
  return { res, summary };
}

const out = [];
const log = s => { console.log(s); out.push(s); };
const WANT = { 하체: ['4족', '캐터필러', '이족'], 바디: ['중장갑', '표준', '경량'], 무기: ['화학', '소구경', '근접'] };

log('\n## 14. 성장: 33성 팀을 갖추기까지 몇 승?');
log(`플레이어 ${PLAYERS}명 모의. 승리마다 뽑기 1회, 같은 부위·같은 등급 3개 합성. 처음에 1성 기본 부품 12개 지급.`);
log('| 목표 | 합성 +0.5성 | 합성 +1성 |'); log('|---|---|---|');
const A = simulate({ step: 0.5, want: WANT, seed: 3 }), B = simulate({ step: 1, want: WANT, seed: 3 });
for (const [k, nm] of [['any33', '아무 33성 팀 (종류 상관없이)'], ['want33', '원하는 33성 팀 (하체·바디·무기 종류 지정)'], ['good33', '33성 팀 + 능력치 모두 상위 20%'], ['perfect33', '33성 팀 + 능력치 상위 20% + 원하는 옵션 전부 최고값'], ['ace', '5성 에이스 1대 (4부위 5성)'], ['all5', '12칸 전부 5성']])
  log(`| ${nm} | ${A.summary(k)} | ${B.summary(k)} |`);

log('\n### 과금(뽑기 2배)과 하루 첫 승 보너스의 영향 (합성 +' + R.합성.등급_상승 + '성)');
const C = simulate({ drawsPerWin: 2, want: WANT, seed: 5 });
log(`- 뽑기 2배: 아무 33성 ${C.summary('any33')}, 원하는 33성 ${C.summary('want33')}, 12칸 5성 ${C.summary('all5')}`);
log('- 33성 상한 때문에, 2배로 뽑아도 경기에 들고 나가는 힘은 같다. 빨라지는 것은 "도달 시간"뿐.');

// 장식 뽑기 따로: 장식 60종, 승리마다 장식 토큰 1개
log('\n## 15. 장식 뽑기를 따로 둘 때 (장식 60종 예시)');
const rnd = E.rng32(9), N = 60, T = 3000;
const coll = (dupProtect) => { const r = []; for (let k = 0; k < T; k++) { const have = new Set(); let n = 0; while (have.size < N) { n++; if (dupProtect) have.add(have.size); else have.add(Math.floor(rnd() * N)); if (!dupProtect && n % 3 === 0 && dupProtect === 'shard') {} } r.push(n); } r.sort((a, b) => a - b); return [r[T / 2], r[Math.floor(T * 0.9)]]; };
const shard = () => { const r = []; for (let k = 0; k < T; k++) { const have = new Set(); let n = 0, sh = 0; while (have.size < N) { n++; const x = Math.floor(rnd() * N); if (have.has(x)) { sh++; if (sh >= 5) { sh -= 5; for (let i = 0; i < N; i++) if (!have.has(i)) { have.add(i); break; } } } else have.add(x); } r.push(n); } r.sort((a, b) => a - b); return [r[T / 2], r[Math.floor(T * 0.9)]]; };
const [a1, a2] = coll(false), [b1, b2] = shard(), [c1] = coll(true);
log(`- 그냥 무작위(중복 있음): 다 모으기 중간 ${a1}회, 운 나쁜 10% ${a2}회`);
log(`- 중복 5개 = 원하는 장식 1개 교환: 중간 ${b1}회, 운 나쁜 10% ${b2}회`);
log(`- 중복 없음(가진 것 제외하고 뽑기): ${c1}회 고정`);

fs.writeFileSync(path.join(__dirname, '결과_성장.md'), '# 성장·뽑기 시뮬레이션 결과\n\n다시 만들기: `node balance/progress.js`\n' + out.join('\n') + '\n');
