/* 작전 도면 홀로그램 — 월드맵 브리핑 패널의 보스 도면과 출전 기체 그림 (2026-12-23)
   게임에 쓰는 모델을 그대로 조립해 청록 도면으로 그림. 무기만 호박색. 화면은 하나의 렌더러로 그려 2D 캔버스에 옮겨 담음 */
import './lab-in-trial.js'; import './iphone.js';
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import { callOf } from './nick.js';
import { TEAM_KEY, defTeam } from './team-default.js';
import { seatHead, LEG_K } from './sockets.js';
const HERE = new URL('.', import.meta.url).href;
const get = u => fetch(HERE + u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

/** 출전 3대의 이름(지은 이름, 없으면 N호) */
export function squadNames() { let S = null; try { S = JSON.parse(localStorage.getItem(TEAM_KEY) || 'null'); } catch (e) {} return [0, 1, 2].map(i => callOf(S, i)); }

export function createHolo() {
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 200), ld = IOS3.slim(new GLTFLoader()); ld.setMeshoptDecoder(MeshoptDecoder); R.setPixelRatio(1); R.setClearColor(0, 0);
  const uT = { value: 0 }, CY = new THREE.Color('#5fe0d0'), AM = new THREE.Color('#f2b134'), glbs = new Map();
  const depth = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const face = c => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: c }, uT }, vertexShader: 'varying vec3 n,v;varying float y;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);y=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'varying vec3 n,v;varying float y;uniform vec3 uC;uniform float uT;void main(){float f=pow(1.-abs(dot(normalize(n),v)),1.6),l=max(dot(normalize(n),normalize(vec3(-.5,.7,.6))),0.),s=.86+.14*sin(gl_FragCoord.y*2.2),w=smoothstep(.05,0.,abs(fract(y*.12-uT*.16)-.5));gl_FragColor=vec4(uC*(.05+l*.17+f*.42+w*.14)*s,1.);}' });
  const edge = c => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending });
  const M = { b: [face(CY), edge(CY)], w: [face(AM), edge(AM)] };
  const mesh = (url, k) => { const id = url + k; if (!glbs.has(id)) glbs.set(id, ld.loadAsync(HERE + url).then(g => { const o = new THREE.Group(); g.scene.rotation.y = -Math.PI / 2; g.scene.updateMatrixWorld(true); /* 모델은 앞이 +x, 소켓은 앞이 +z */ g.scene.traverse(m => { if (!m.isMesh) return; const put = (x, i) => { x.matrixAutoUpdate = false; x.matrix.copy(m.matrixWorld); x.renderOrder = i; o.add(x); };
    put(new THREE.Mesh(m.geometry, depth), 0); put(new THREE.Mesh(m.geometry, M[k][0]), 1); put(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 32), M[k][1]), 2); }); return o; })); return glbs.get(id).then(o => o.clone()); };
  /* 하체 위에 바디, 바디 소켓에 머리와 무기. 왼팔 무기는 좌우를 뒤집음 */
  async function assemble(dir, P) {
    const g = new THREE.Group(), so = P.body.sockets, fix = P.weps.filter(Boolean).slice(0, 2), [legs, body, head, ...w] = await Promise.all([mesh(dir + P.legs.file, 'b'), mesh(dir + P.body.file, 'b'), P.head ? mesh(dir + (P.body.bodyType === 'turret' && P.head.obs || P.head).file, 'b') : null, ...fix.map(p => mesh(dir + p.p.file, 'w'))]);
    const std = dir.includes('/std/'), tur = P.body.bodyType === 'turret' && P.head && P.head.obs;
    if (head) { const n = new THREE.Group(); n.position.fromArray(so.neck_socket.p); if (std) seatHead(head, P.head.sockets.neck_mount, !!tur); n.add(head); g.add(n); } if (std) { const w = P.legs.sockets.waist_socket.p, lk = LEG_K[P.legs.type] || 1; legs.scale.setScalar(lk); legs.position.fromArray(w).multiplyScalar(1 - lk); }   /* 비율은 전투와 같음, 보스는 그대로 */ g.add(legs, body); w.forEach((o, i) => { const left = fix[i].slot === 1; o.position.fromArray(so[left ? 'arm_L' : 'arm_R'].p); if (left && fix[i].flip) o.scale.x = -1; o.name = 'w' + i; g.add(o); });
    g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); g.userData = { b, legs, weps: w }; return g;
  }
  function draw(g, cv, yaw, zoom = 1, up = .5, ink = .5) {
    M.b[1].opacity = ink; M.w[1].opacity = ink * 1.3;
    const W = cv.width, H = cv.height; if (!W || !H) return null; const q = W < 420 ? 2 : 1; R.setSize(W * q, H * q, false);   /* 작은 그림은 두 배로 그려 줄임 */ scene.clear(); scene.add(g); g.rotation.y = yaw; const { b } = g.userData, h = b.max.y - b.min.y, cy = b.min.y + h * up, d = h / zoom / (2 * Math.tan(12 * Math.PI / 180)); cam.aspect = W / H; cam.position.set(0, cy + h * .10, d); cam.lookAt(0, cy, 0); cam.near = d * .2; cam.far = d * 3; cam.updateProjectionMatrix(); R.render(scene, cam);
    const x = cv.getContext('2d'); x.clearRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(R.domElement, 0, 0, W, H); return p => { const q = p.clone().applyMatrix4(g.matrixWorld).project(cam); return [(q.x + 1) / 2, (1 - q.y) / 2]; };
  }
  return { uT, draw,
    async boss(who) { if (who) { const J = await get('models/boss/full/full.json'), P = k => J.parts.find(p => p.id === `boss-${who}-${k}`); return assemble('models/boss/full/', { legs: P('legs'), body: P('body'), head: P('head'), weps: [{ p: P('weapon-r'), slot: 0 }, { p: P('weapon-l'), slot: 1 }] }); }   /* 정식판 보스 */
      const J = await get('models/boss/boss.json'), P = k => J.parts.find(p => p.id === 'boss-lord-' + k); return assemble('models/boss/', { legs: P('legs'), body: P('body'), head: P('helm'), weps: [{ p: P('rail'), slot: 0 }, { p: P('launcher'), slot: 1 }] }); },
    /* 저장된 편성을 읽음. 못 읽으면 garage.js의 추천 편성(DEF)과 같은 것 */
    async squad() { const J = NEW3.parts(await get('models/std/std.json')), N = n => J.parts.find(p => p.name === n && p.file), D = defTeam();
      let t = null; try { t = JSON.parse(localStorage.getItem(TEAM_KEY) || 'null')?.team; } catch (e) {} if (!Array.isArray(t) || t.length !== 3) t = D;
      return Promise.all(t.map(async (r, i) => { if (!r || !N(r.legs) || !N(r.body)) r = D[i]; const P = { legs: N(r.legs), body: N(r.body), head: N(r.head), weps: (r.weps || []).map((w, j) => N(w.name) && { p: N(w.name), slot: w.slot ?? j, flip: true }).filter(w => w && w.slot < 2) }; return { g: await assemble('models/std/', P), star: [P.legs, P.body, P.head, ...P.weps.map(w => w.p)].reduce((s, p) => s + (p ? p.star : 0), 0), legs: P.legs.type }; })); },
    dispose() { R.dispose(); } };
}
