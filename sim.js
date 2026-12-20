// 무기 상성 승률 확인: node sim.js
// 기대값: 유리한 무기 약 65~75%, 같은 무기 약 50%, 평균 14~22초
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const src = html.match(/\/\*SIM-START[\s\S]*SIM-END\*\//)[0];
const { W, EL, mk, newFight, step, over, winner } = new Function(src + '; return {W,EL,mk,newFight,step,over,winner};')();
const N = 300, types = Object.keys(W), E = Object.keys(EL);
for (const a of types) {
  let line = W[a].n + ' 기준: ';
  for (const b of types) {
    let win = 0, time = 0;
    for (let i = 0; i < N; i++) {
      const R = [mk(a, E[i % 4]), mk(b, E[(i >> 2) % 4])], F = newFight();
      while (!over(F, R)) step(F, R, 1 / 30, Math.random);
      win += winner(R) === 0 ? 1 : 0; time += F.t;
    }
    line += `${W[b].n} ${Math.round(win / N * 100)}% (${(time / N).toFixed(1)}초)  `;
  }
  console.log(line);
}
