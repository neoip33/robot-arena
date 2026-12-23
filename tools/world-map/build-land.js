// 월드맵 지구본의 땅 모양 만들기: node tools/world-map/build-land.js <ne_10m_land.geojson>
// 원본: Natural Earth 1:10m Land (퍼블릭 도메인) https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_land.geojson
// 확대해서 보는 한국·일본은 촘촘하게, 나머지는 성글게 줄여 prototype/world-map/land.json 하나로 만든다.
'use strict';
const fs = require('fs'), path = require('path');
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), Q = 100;   // 0.01도 단위 정수
const FINE = [[121, 29, 147, 46.5, .02, .002], [2, 56, 42, 72, .06, .03]];    // [서, 남, 동, 북, 줄이는 정도(도), 가장 작은 섬(제곱도)]
const REST = [.13, .1];
const rule = (x, y) => { for (const [a, b, c, d, t, m] of FINE) if (x >= a && x <= c && y >= b && y <= d) return [t, m]; return REST; };
const area = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]); return Math.abs(s / 2); };
function thin(r) {   // 더글러스-포이커, 허용 오차만 자리마다 다름
  const keep = new Uint8Array(r.length); keep[0] = keep[r.length - 1] = 1;
  const far = r.reduce((b, p, i) => { const d = Math.hypot(p[0] - r[0][0], p[1] - r[0][1]); return d > b[1] ? [i, d] : b; }, [0, 0])[0]; keep[far] = 1;
  const st = [[0, far], [far, r.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); if (b - a < 2) continue; const [ax, ay] = r[a], dx = r[b][0] - ax, dy = r[b][1] - ay, L = Math.hypot(dx, dy); let best = 0, k = -1;
    for (let i = a + 1; i < b; i++) { const px = r[i][0] - ax, py = r[i][1] - ay, d = (L ? Math.abs(px * dy - py * dx) / L : Math.hypot(px, py)) / rule(r[i][0], r[i][1])[0]; if (d > best) { best = d; k = i; } }
    if (best > 1) { keep[k] = 1; st.push([a, k], [k, b]); }
  }
  return r.filter((_, i) => keep[i]);
}
const rings = [];
for (const f of src.features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const ring of poly) {
  if (area(ring) < rule(ring[0][0], ring[0][1])[1]) continue; const t = thin(ring); if (t.length < 4) continue;
  const out = []; let px = 0, py = 0; for (const [x, y] of t) { const X = Math.round(x * Q), Y = Math.round(y * Q); out.push(X - px, Y - py); px = X; py = Y; } rings.push(out);
}
const file = path.join(__dirname, '..', '..', 'prototype', 'world-map', 'land.json');
fs.writeFileSync(file, JSON.stringify({ src: 'Natural Earth 1:10m Land (public domain)', q: Q, rings }));
console.log(rings.length + '개 땅, 점 ' + rings.reduce((s, r) => s + r.length / 2, 0) + '개, ' + Math.round(fs.statSync(file).size / 1024) + 'KB');
