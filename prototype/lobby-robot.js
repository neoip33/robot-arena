/* 로비에 세우는 기체: 게임과 같은 부품 모델(models/std)과 결합 좌표(std.json)로 조립.
   결합 계산은 sockets.js의 mate()로 garage.js 조립 화면(assembly-3d.html skin3)과 같음. 겉모습 전용
     const P = await loadParts(); const R = await P.build(기체, 재질 손질); R.root 를 장면에 넣기
     P.info(기체) → { load, cap, stars, parts, over, legs, body, weps } */
import * as T from 'three';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import { mate, WEAPON_SLOTS } from './sockets.js';
import './body-arm.js';

const HEAD_K = .7, HEAD_WT = 5, SHIELD_WT = 10;   // assembly-3d.html STD_HEAD, garage.js headStat.wt, battle-sim.js C.shield.wt
const CARRY = { humanoid: 130, turret: 180, core: 50 };   // 바디가 버티는 무장 무게(battle-sim.js C.bodyType의 carry)
const ownArm = p => p.family === '근접';   // 자기 관절 팔이 달린 무기는 어깨에 바로(assembly-3d.html ownArm3)
const KEY = 'robotArena.slice2Team.v1', LB = '이족 하체', SB = '로리카 바디', HA = '중장갑 헤드', SC = '컬버린 대구경 포', SM = '다총열 기관포';
const mk = (legs, body, head, ...w) => ({ legs, body, head, weps: w.map(name => ({ name })) });
const DEF = [mk(LB, SB, HA, SM, SM), mk('캐터필러 하체', SB, HA, SC, SM), mk(LB, SB, '정찰 헤드', SC, SM)];   // garage.js 2탄 추천 조립과 같음
export const CAP = 45, CLEAR = 3;   // 팀 별 상한(garage.js CAP), 서울 판 수

export async function loadParts() {
  const std = await (await fetch('models/std/std.json')).json(), BY = {}; for (const p of [...std.parts, ...(std.arms || [])]) BY[p.name] = p;
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const src = {}, get = n => src[n] || (src[n] = loader.loadAsync('models/std/' + BY[n].file).then(g => { const w = new T.Group(); g.scene.rotation.y = BY[n].fwd === 'x' ? -Math.PI / 2 : 0; w.add(g.scene); w.updateMatrixWorld(true); return { g: w, box: new T.Box3().setFromObject(w) }; }));
  // 조립 화면에서 저장한 내 팀. 없거나 모르는 부품이 있으면 추천 조립
  let S = null; try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  const ok = r => r && BY[r.legs] && BY[r.body] && BY[r.head] && r.weps && r.weps.length && r.weps.every(w => BY[w.name]);
  const saved = !!(S && Array.isArray(S.team) && S.team.length === 3 && S.team.every(ok)); if (!saved) S = { team: DEF, cur: 0 };
  const pick = i => { S.cur = i; if (saved) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  function info(r) {
    const all = [r.legs, r.body, r.head, ...r.weps.map(w => w.name)].map(n => BY[n]), cap = BY[r.legs].stats.적재;
    const arms = r.weps.reduce((s, w) => s + (BY[w.name].family === '방패' ? SHIELD_WT * BY[w.name].stats.sim_shields : BY[w.name].stats.무게), 0), load = BY[r.body].stats.무게 + HEAD_WT + arms;
    return { load: Math.round(load), cap, over: load > cap || arms > (CARRY[BY[r.body].bodyType] || Infinity), stars: all.reduce((s, p) => s + p.star, 0), avg: all.reduce((s, p) => s + p.star, 0) / all.length, legs: BY[r.legs], body: BY[r.body], weps: r.weps.map(w => BY[w.name]) };
  }
  async function build(r, fix) {
    const [L, B, H, ...Ws] = await Promise.all([r.legs, r.body, r.head, ...r.weps.map(w => w.name)].map(get)), armSrc = BY[r.body].arm ? await get(BY[r.body].arm) : null, V = a => new T.Vector3().fromArray(a), up = V([0, 1, 0]), root = new T.Group();
    const inst = S => { const g = S.g.clone(true); g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.castShadow = o.receiveShadow = !/^glow_/.test(o.material.name); fix && fix(o); } }); return g; };
    const legs = inst(L), ws = BY[r.legs].sockets.waist_socket.p; legs.position.set(-ws[0], -L.box.min.y, -ws[2]); root.add(legs);
    for (const [n, k] of [['L', -1], ['R', 1]]) { const h = legs.getObjectByName('hip_' + n), a = legs.getObjectByName('ankle_' + n); if (h && a && legs.getObjectByName('knee_' + n)) { h.rotation.x += k * .12; a.rotation.order = 'ZXY'; a.rotation.x -= k * .12; } }   // 이족은 다리를 조금 벌려 듬직하게 섬
    const torso = new T.Group(); torso.position.y = ws[1] - L.box.min.y; root.add(torso);
    const bs = BY[r.body].sockets, body = inst(B); mate(body, bs.waist_mount, { p: new T.Vector3(), n: up }, true); torso.add(body);
    const neck = new T.Group(); neck.position.copy(V(bs.neck_socket.p)).add(body.position); torso.add(neck);
    const head = inst(H); head.scale.setScalar(HEAD_K); mate(head, BY[r.head].sockets.neck_mount, { p: new T.Vector3(), n: up }, true); neck.add(head);
    // 인간형 바디: 어깨에 팔을 달고, 그 자리의 무기는 아래팔 받침에(철퇴처럼 자기 팔이 달린 무기는 어깨에 바로)
    const arms = [], pose = { a: -.2, p: -.45 };   // body-arm.js의 늘어뜨린 자세
    if (armSrc) for (const [k, sd] of [[0, -1], [1, 1]]) {
      const s = bs[WEAPON_SLOTS[k]], i = r.weps.findIndex((w, i) => (w.slot ?? i) === k); if (!s || i >= 0 && ownArm(BY[r.weps[i].name])) continue;
      const A = BodyArm.bind(inst(armSrc), V(s.p).add(body.position), sd, 1); if (!A) continue; A.set(pose.a, pose.p, .22 * sd); torso.add(A.g); arms[k] = A;
    }
    r.weps.forEach((w, i) => {
      const g = inst(Ws[i]), pv = new T.Group(), n = i >= 4 ? null : WEAPON_SLOTS[(w.slot ?? i) % 4], s = bs[n] || bs[WEAPON_SLOTS[i % 2]], m = BY[w.name].sockets.mount_point;
      const p = w.at && w.at.p ? V(w.at.p) : V(s.p).add(body.position), arm = !w.at && arms[w.slot ?? i], sn = w.at && w.at.n ? V(w.at.n).normalize() : V(s.n);
      pv.position.copy(p); if (w.at && w.at.rot) pv.rotation.y = w.at.rot; if (V(m.n).dot(sn) > 0) g.scale.x = -1; mate(g, m, { p: new T.Vector3(), n: sn }, true); pv.add(g); if (arm) { arm.gun = { g: pv }; arm.set(pose.a, pose.p, .22 * arm.sd); } torso.add(pv);
    });
    root.updateMatrixWorld(true); const box = new T.Box3().setFromObject(root); root.children.forEach(c => { c.position.y -= box.min.y; }); box.translate(new T.Vector3(0, -box.min.y, 0));
    return { root, torso, neck, legs, box, ty: torso.position.y };
  }
  return { S, BY, get, info, build, pick };
}
