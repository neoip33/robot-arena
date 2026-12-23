// 나라 경계선 만들기: node tools/world-map/build-borders.js <ne_50m_admin_0_boundary_lines_land.geojson>
// 원본 Natural Earth(퍼블릭 도메인). 분쟁·휴전선처럼 나라마다 주장이 다른 선은 빼고, 다툼 없는 국경만 씀
'use strict';
const fs = require('fs'), path = require('path'), rings = [];
for (const f of JSON.parse(fs.readFileSync(process.argv[2], 'utf8')).features) {
  if (!/^International/.test(f.properties.FEATURECLA)) continue; const g = f.geometry;
  for (const l of g.type === 'LineString' ? [g.coordinates] : g.coordinates) { if (!l.some(p => p[0] > -34 && p[1] > -34)) continue; const o = []; let x = 0, y = 0; for (const p of l) { const X = Math.round(p[0] * 100), Y = Math.round(p[1] * 100); o.push(X - x, Y - y); x = X; y = Y; } rings.push(o); }
}
const file = path.join(__dirname, '..', '..', 'prototype', 'world-map', 'borders.json'); fs.writeFileSync(file, JSON.stringify({ src: 'Natural Earth 1:50m Admin 0 boundary lines (public domain)', q: 100, rings }));
console.log(rings.length, Math.round(fs.statSync(file).size / 1024) + 'KB');
