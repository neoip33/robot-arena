// 전투용(만화풍) 기준 부품 가볍게: prototype/models/std/*-toon.glb 의 삼각형을 줄인다. 조립 화면용(-toon 없는 파일)은 건드리지 않음
//   node tools/models/lighten-battle.js [원본 폴더=prototype/models/std] [남길 비율=0.2] [결과 폴더=원본 폴더] [그대로 둘 조각 이름 정규식]
// 준비: npm i meshoptimizer@1.3 @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 (아무 폴더, NODE_PATH로 연결)
// build-std.js 로 모델을 다시 만든 뒤 한 번 더 돌릴 것(이미 줄인 파일에 또 돌리면 더 뭉개지니 원본에서만). 조각 이름·자리·재질·그림은 그대로 둠
'use strict';
const fs = require('fs'), path = require('path');
const { NodeIO } = require('@gltf-transform/core'), { ALL_EXTENSIONS } = require('@gltf-transform/extensions');
const { weld, meshopt } = require('@gltf-transform/functions');
const STD = path.join(__dirname, '..', '..', 'prototype', 'models', 'std');
const SRC = process.argv[2] || STD, RATIO = +(process.argv[3] || .2), OUT = process.argv[4] || SRC, KEEP = process.argv[5] ? new RegExp(process.argv[5]) : null;   // 얇은 판이 촘촘한 조각(4족 돔)은 줄이면 구멍이 나서 그대로 둠
const MIN = 90;          // 이보다 작은 조각은 그대로(볼트·관절 고리)
const MAXERR = .035;     // 조각 크기에 견준 최대 어긋남. 이보다 많이 어긋나면 비율에 못 미쳐도 멈춤
(async () => {
  const { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier: S } = await import(require.resolve('meshoptimizer'));
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, S.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  for (const f of fs.readdirSync(SRC).filter(f => f.endsWith('-toon.glb'))) {
    const doc = await io.read(path.join(SRC, f)), buf = doc.getRoot().listBuffers()[0];
    await doc.transform(weld());
    let a = 0, b = 0;
    const done = new Set(), kept = new Set(KEEP ? doc.getRoot().listNodes().filter(n => n.getMesh() && KEEP.test(n.getName())).map(n => n.getMesh()) : []);
    for (const mesh of doc.getRoot().listMeshes()) for (const p of mesh.listPrimitives()) {
      if (done.has(p)) continue; done.add(p);
      if (kept.has(mesh)) { const c = p.getIndices().getCount() / 3; a += c; b += c; continue; }
      const get = k => { const A = p.getAttribute(k); if (!A) return null; const z = A.getElementSize(), o = new Float32Array(A.getCount() * z), t = []; for (let i = 0; i < A.getCount(); i++) { A.getElement(i, t); for (let j = 0; j < z; j++) o[i * z + j] = t[j]; } return o; };
      const pos = get('POSITION'), nor = get('NORMAL'), uv = get('TEXCOORD_0'), n = pos.length / 3, idx = new Uint32Array(p.getIndices().getArray());
      a += idx.length / 3;
      if (idx.length / 3 < MIN) { b += idx.length / 3; continue; }
      const at = new Float32Array(n * 5);
      for (let i = 0; i < n; i++) { if (nor) at.set(nor.subarray(i * 3, i * 3 + 3), i * 5); if (uv) at.set(uv.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
      const want = Math.max(MIN, Math.round(idx.length / 3 * RATIO)) * 3;
      const [ix] = S.simplifyWithAttributes(idx, pos, 3, at, 5, [.25, .25, .25, .6, .6], null, want, MAXERR, ['Permissive']);
      const map = new Int32Array(n).fill(-1), keep = []; const out = new Uint32Array(ix.length);
      for (let i = 0; i < ix.length; i++) { const v = ix[i]; if (map[v] < 0) { map[v] = keep.length; keep.push(v); } out[i] = map[v]; }
      const put = (k, src, z, type) => { if (!src) return; const o = new Float32Array(keep.length * z); keep.forEach((v, i) => o.set(src.subarray(v * z, v * z + z), i * z)); p.setAttribute(k, doc.createAccessor().setType(type).setArray(o).setBuffer(buf)); };
      for (const k of p.listSemantics()) if (!['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(k)) p.setAttribute(k, null);
      put('POSITION', pos, 3, 'VEC3'); put('NORMAL', nor, 3, 'VEC3'); put('TEXCOORD_0', uv, 2, 'VEC2');
      p.setIndices(doc.createAccessor().setType('SCALAR').setArray(out).setBuffer(buf));
      b += out.length / 3;
    }
    for (const A of doc.getRoot().listAccessors()) if (A.listParents().length < 2) A.dispose();   // 안 쓰는 옛 자료
    await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
    await io.write(path.join(OUT, f), doc);
    console.log(f, '삼각형', a, '→', b, '파일', Math.round(fs.statSync(path.join(OUT, f)).size / 1024) + 'KB');
  }
})();
