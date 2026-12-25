// 베르겐 상징물의 블렌더 모델(GLB). 2026-12-25 베르겐 작업본부
//   만드는 법: tools/maps/bergen-glb/README.md. 파일 prototype/models/bergen/<이름>.glb, 이어 붙는 그림은 같은 폴더 tex/ 를 함께 씀
//   재질 이름: board 널벽, rtile 기와, brick 벽돌, slate 슬레이트, ashlar 다듬은 돌, plaster 칠, plain 민색, metal 쇠, glass 유리, lit 불 켜진 창, clear 비치는 유리
//   점 색에 물건 색과 가려짐이 이미 담겨 있어 그림은 밝기와 요철만 맡음. 못 받으면 null 을 돌려주니 부르는 쪽이 코드로 그린 모양을 씀
const DIR = new URL('../../../models/bergen/', import.meta.url).href, TEX = ['board', 'rtile', 'brick', 'slate', 'ashlar', 'plaster'];
const OFF = /[?&]glb=0/.test(globalThis.location?.search || ''); // 주소에 &glb=0 을 붙이면 예전 코드 그림으로 견줘 볼 수 있음
let loader; const files = new Map(), tex = new Map();
// 줄여 담은 정수 자리값을 m 단위 실수로 풂. 전장을 합칠 때(applyMatrix4) 정수 자리값은 넘쳐서 모양이 망가짐
const real = o => { const T = window.THREE, g = new T.BufferGeometry(), a = o.geometry.attributes; for (const k in a) { const s = a[k], n = s.itemSize, d = new Float32Array(s.count * n); for (let i = 0; i < s.count; i++) for (let j = 0; j < n; j++) d[i * n + j] = s.getComponent(i, j); g.setAttribute(k, new T.BufferAttribute(d, n)); } g.setIndex(o.geometry.index); g.applyMatrix4(o.matrixWorld); g.computeBoundingSphere(); return g; };
const load = n => { if (!files.has(n)) files.set(n, (async () => { const T = window.THREE; if (!loader) { loader = new T.GLTFLoader(); loader.setMeshoptDecoder(T.MeshoptDecoder); } const r = await loader.loadAsync(DIR + n + '.glb'), out = []; r.scene.updateMatrixWorld(true); r.scene.traverse(o => { if (o.isMesh) out.push({ kind: o.material.name, geo: real(o) }); }); return out; })().catch(e => (console.warn('베르겐 모델을 못 받음', n, e), null))); return files.get(n); };
const map = (THREE, n) => { if (!tex.has(n)) { const t = new THREE.TextureLoader().load(DIR + 'tex/' + n + '.jpg'); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (!n.endsWith('_n')) t.colorSpace = THREE.SRGBColorSpace; tex.set(n, t); } return tex.get(n); };
const mats = new WeakMap();
// 재질: 전장마다 밝기(dim)와 창 불빛(lit)만 다름
function mat(ctx, kind, dim, lit) { const { THREE, K } = ctx; let M = mats.get(ctx); if (!M) mats.set(ctx, M = {}); const key = kind + dim + lit; if (M[key]) return M[key]; const d = dim * 1.12, col = new THREE.Color(d, d, d); let m;
  if (kind === 'lit') m = lit ? new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(lit, lit, lit) }) : new THREE.MeshToonMaterial({ color: new THREE.Color(.05 * d, .065 * d, .08 * d), gradientMap: K.grad });
  else { m = new THREE.MeshToonMaterial({ vertexColors: true, color: col, gradientMap: K.grad }); if (TEX.includes(kind)) { m.map = map(THREE, kind); m.normalMap = map(THREE, kind + '_n'); m.normalScale.set(.8, .8); } if (kind === 'clear') { m.transparent = true; m.opacity = .42; m.depthWrite = false; m.side = THREE.DoubleSide; } }
  if (kind === 'glass' || kind === 'lit') { m.polygonOffset = true; m.polygonOffsetFactor = 0; m.polygonOffsetUnits = 4; } // 멀리서 창살이 유리에 먹히지 않게
  m.userData.wet = 1; return M[key] = m; }
const ready = new Map(); // 이미 받은 모델: 이름 → 조각들
/** 이미 받은 모델을 그 자리에서 바로 붙임(부서진 모양으로 바뀔 때는 바로 붙어야 게임이 이어서 층·빛을 맞춤). 아직 못 받았으면 null */
export function glbNow(ctx, g, name, { x = 0, y = 0, z = 0, a = 0, k = 1, dim = 1, lit = 0 } = {}) { const parts = ready.get(name); if (!parts || OFF) return null; const { THREE } = ctx, o = new THREE.Group(); o.name = 'glb-' + name; o.position.set(x, y, z); o.rotation.y = -a; o.scale.setScalar(k);
  // merged: 게임이 엄폐물을 합칠 때 점 색(물건 색)을 지우지 않게 이미 합친 것으로 표시
  for (const p of parts) { const m = new THREE.Mesh(p.geo, mat(ctx, p.kind, dim, lit)); m.name = o.name + '-' + p.kind; m.userData.merged = true; if (p.kind === 'clear') m.renderOrder = 2; o.add(m); } g.add(o); return o; }
/** g 에 모델 하나를 붙임(필요하면 받아 온 뒤). a = +x 가 향하는 방향(라디안, x→z), k 크기, dim 둘레 밝기, lit 창 불빛 세기(0 꺼짐). 못 받으면 null */
export async function putGlb(ctx, g, name, opt) { if (OFF) return null; if (!ready.has(name)) { const parts = await load(name); if (!parts) return null; ready.set(name, parts); } return glbNow(ctx, g, name, opt); }
