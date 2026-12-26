// 첫 5성까지 걸리는 시간 어림: node balance/first-five.js [횟수]
// 정식판 순서대로 이기며 이길 때마다 상자 1개(등급표는 robot-parts.json gachaStages), 엔딩 뒤에는 결승을 다시 돎. 숫자를 바꾸지 않고 재기만 함
const fs = require('fs'), path = require('path'), J = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f)));
const P = J('robot-parts.json'), G = P.gachaStages, E = P.gachaEtc, C = J('config/stages-full.json').도시, N = +process.argv[2] || 20000;
const parts = [...J('prototype/models/full/full.json').parts, ...J('prototype/models/full/high.json').parts].filter(p => /legs|body|head|weapon/.test(p.part) && p.star >= 1);
const by = {}; for (const p of parts) ((by[p.star] ||= {})[p.part] ||= []).push(p.name);
// 이기는 순서: 도시마다 싸우는 칸 수만큼. 보스 칸은 마지막
const order = []; for (const c in G.정식판) { const n = (C[c] ? C[c].칸 : [{ 번호: 1 }]).filter(x => x.번호).length, t = G.정식판[c], has = C[c] && C[c].보스; for (let i = 1; i <= n; i++) order.push(t[has && i === n ? 2 : i > 5 ? 1 : 0]); }
const HOUR = 6.25, MIN = HOUR * 60 / order.length;   // 첫 플레이 6시간 15분(docs/FULL-VERSION-PLAN.md 어림)을 승수로 나눔. 진 판, 이야기, 조립 시간이 들어 있음
const pick = a => a[Math.floor(Math.random() * a.length)];
function draw(t) { for (;;) { let r = Math.random() * 100; for (const s in G.단계[t]) if ((r -= G.단계[t][s]) < 0) { const st = +s, sl = pick(Object.keys(by[st])); return { st, sl, n: pick(by[st][sl]) }; } if ((r -= E['다시 뽑기']) >= 0) return null; } }
// 조합 규칙: 없음 / 같은 부위 3개 → +1성(SPEC 5장) / 같은 부위 3개 → +0.5성 / 똑같은 부품 3개 → +0.5성(FULL-VERSION-PLAN)
const RULE = { '상자만': null, '같은 부위 3개, +1성': [p => p.st + p.sl, 1], '같은 부위 3개, +0.5성': [p => p.st + p.sl, .5], '똑같은 부품 3개, +0.5성': [p => p.st + p.sl + p.n, .5] };
function run(rule, end) {
  const bag = {}; for (let w = 0; w < 5000; w++) {
    let p = draw(order[w] ?? end); while (p) { if (p.st >= 5) return w + 1; if (!rule) break; const k = rule[0](p); bag[k] = (bag[k] || 0) + 1; if (bag[k] < 3) break; bag[k] = 0; const st = Math.min(5, p.st + rule[1]); p = { st, sl: p.sl, n: pick(by[st][p.sl]) }; }
  } return 5000;
}
const END = +process.argv[3] || 10;
console.log(`첫 플레이 ${order.length}승, 1승에 ${MIN.toFixed(1)}분으로 봄. 엔딩 뒤 등급표 ${END}단계\n단계 차례 ${order.join(' ')}`);
for (const k in RULE) { const a = Array.from({ length: N }, () => run(RULE[k], END)).sort((x, y) => x - y), h = q => a[Math.floor(N * q)], f = w => `${w}승 ${(w * MIN / 60).toFixed(1)}시간`; console.log(`${k}: 빠른 10% ${f(h(.1))} · 중간 ${f(h(.5))} · 느린 10% ${f(h(.9))} · 엔딩 전에 얻음 ${Math.round(a.filter(x => x <= order.length).length / N * 100)}%`); }
// 도시 보스를 이겼을 때만 상자를 주는 경우(config/rules.json PVE 일반판_보상 0). 도시 한 바퀴 30분, 엔딩 뒤 상자는 docs/FULL-VERSION-PLAN.md의 5성 8%
{ const T = Object.values(G.정식판).slice(1).map(t => t[2]), a = Array.from({ length: N }, () => { for (let i = 0; i < T.length; i++) { const p = draw(T[i]); if (p && p.st >= 5) return HOUR * (i + 1) / T.length; } let k = 1; while (Math.random() > .08) k++; return HOUR + k * .5; }).sort((x, y) => x - y); console.log(`보스 상자만: 빠른 10% ${a[N * .1 | 0].toFixed(1)}시간 · 중간 ${a[N >> 1].toFixed(1)}시간 · 느린 10% ${a[N * .9 | 0].toFixed(1)}시간`); }
