// 정식판 전장의 통로 폭 재기: node tools/maps/place-check.mjs prototype/maps/full/virtual/dome.js (서울역용 station-check.mjs 를 아무 장소 파일이나 받게 한 것)
// 엄폐물 사이 틈이 8.6m(기체 폭 7.8m + 여유)보다 좁은 곳, 두 대가 엇갈릴 16m 길로 이어지는지, 기체 한 대로 못 가는 빈 곳을 보여 줌
import { pathToFileURL } from 'node:url';
const S = (await import(pathToFileURL(process.argv[2]).href)).default;
const { field: F, plan } = S, R = [];
for (const c of S.covers()) R.push({ id: c.id, x: c.pos[0], z: c.pos[2], w: c.size[0], d: c.size[2], ry: c.rotY || 0, h: c.size[1] });
plan.city.forEach(([x, z, nx, nz, fl, o], i) => R.push({ id: 'shop' + (i + 1), x: o.side * (x + nx * 1.6), z, w: nx * 3.2, d: nz * 3.2, ry: 0, h: 4 + fl * 3.2 }));
const pts = r => { const c = Math.cos(r.ry), s = Math.sin(r.ry); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const x = a * r.w / 2, z = b * r.d / 2; return [r.x + x * c + z * s, r.z - x * s + z * c]; }); };
const inside = (r, x, z) => { const c = Math.cos(r.ry), s = Math.sin(r.ry), dx = x - r.x, dz = z - r.z, a = dx * c - dz * s, b = dx * s + dz * c; return Math.hypot(Math.max(0, Math.abs(a) - r.w / 2), Math.max(0, Math.abs(b) - r.d / 2)); };
const edge = r => { const p = pts(r), o = []; for (let i = 0; i < 4; i++) for (let k = 0; k < 40; k++) o.push([p[i][0] + (p[(i + 1) % 4][0] - p[i][0]) * k / 40, p[i][1] + (p[(i + 1) % 4][1] - p[i][1]) * k / 40]); return o; };
let bad = 0; for (let i = 0; i < R.length; i++) { const E = edge(R[i]); for (let j = i + 1; j < R.length; j++) { const g = Math.min(...E.map(p => inside(R[j], ...p))); if (g > .6 && g < 8.6) { bad++; console.log('좁은 틈', R[i].id, R[j].id, g.toFixed(1)); } }
  const w = Math.min(...pts(R[i]).flatMap(([x, z]) => [F.w / 2 - Math.abs(x), F.h / 2 - Math.abs(z)])); if (w > .6 && w < 8.6) { bad++; console.log('가장자리 틈', R[i].id, w.toFixed(1)); } }
const flood = r => { const W = Math.floor(F.w), H = Math.floor(F.h), ok = new Uint8Array(W * H), id = new Int32Array(W * H); for (let i = 0; i < W * H; i++) { const x = i % W - F.w / 2 + .5, z = Math.floor(i / W) - F.h / 2 + .5; ok[i] = Math.abs(x) < F.w / 2 - r && Math.abs(z) < F.h / 2 - r && R.every(o => inside(o, x, z) >= r); }
  const sz = []; for (let i = 0; i < W * H; i++) if (ok[i] && !id[i]) { const q = [i]; id[i] = sz.length + 1; let n = 0; while (q.length) { const k = q.pop(); n++; for (const d of [1, -1, W, -W]) { const m = k + d; if (ok[m] && !id[m] && !(d === 1 && m % W === 0) && !(d === -1 && k % W === 0)) { id[m] = sz.length + 1; q.push(m); } } } sz.push(n); } return sz.sort((a, b) => b - a); };
console.log('한 대(반지름 4.3) 덩어리', flood(4.3).join(' '), '/ 두 대 엇갈림(반지름 8)', flood(8).join(' '), '/ 좁은 틈', bad);
