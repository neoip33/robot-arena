/* 로비에 세우는 기체: 게임과 같은 부품 모델(models/std)과 결합 좌표(std.json)로 조립.
   결합 계산은 sockets.js의 mate()로 garage.js 조립 화면(assembly-3d.html skin3)과 같음. 겉모습 전용
     const P = await loadParts(); const R = await P.build(기체, 재질 손질); R.root 를 장면에 넣기
     P.scar(번호) → 지난 전투에서 남은 내구도 { legs, body, head, weps[] } 또는 null, P.looted(번호) → 노획해 단 무기 번호들
     P.info(기체) → { load, cap, stars, parts, over, legs, body, weps } */
import * as T from 'three';
import { GLTFLoader } from './vendor/three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import { mate, seatHead, LEG_K, WEAPON_SLOTS, slotsOf } from './sockets.js';
import { nickOf } from './nick.js';
import { TEAM_KEY, defTeam } from './team-default.js';
import './body-arm.js';
import './part-name.js';
import './shield-pose.js';
import './lab-in-trial.js';
import './iphone.js';
import './stance.js';
import './part-fit.js';
import './biped-gait.js';

const SP = ShieldPose(T);
const HEAD_WT = 5, SHIELD_WT = 10;   // garage.js headStat.wt, battle-sim.js C.shield.wt
const ownArm = p => p.family === '근접';   // 자기 관절 팔이 달린 무기는 어깨에 바로(assembly-3d.html ownArm3)
const KEY = TEAM_KEY, DEF = defTeam();   // 저장 열쇠와 추천 팀은 team-default.js
export const CAP = 45, CLEAR = 3;   // 팀 별 상한(garage.js CAP), 서울 판 수

export async function loadParts() {
  const std = await NEW3.load(), BY = {}; for (const p of [...std.parts, ...(std.arms || [])]) BY[p.name] = p;
  for (const p of std.parts) if (p.obs) BY[p.name + ' (포탑)'] = { ...p, file: p.obs.file };   // 포탑형에 얹은 관제 모듈의 겉모습
  const loader = IOS3.slim(new GLTFLoader()); loader.setMeshoptDecoder(MeshoptDecoder);
  const src = {}, get = n => src[n] || (src[n] = loader.loadAsync('models/std/' + BY[n].file).then(g => { const w = new T.Group(); g.scene.rotation.y = BY[n].fwd === 'x' ? -Math.PI / 2 : 0; w.add(g.scene); w.updateMatrixWorld(true); return { g: w, box: new T.Box3().setFromObject(w) }; }));
  // 조립 화면에서 저장한 내 팀. 없거나 모르는 부품이 있으면 추천 조립
  let S = null; try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (S && Array.isArray(S.team)) S.team.forEach(r => NEW3.mend(r, BY));
  const ok = r => r && BY[r.legs] && BY[r.body] && BY[r.head] && r.weps && r.weps.length && r.weps.every(w => BY[w.name]);
  const saved = !!(S && Array.isArray(S.team) && S.team.length === 3 && S.team.every(ok)); if (!saved) S = { team: DEF, cur: 0 };
  const pick = i => { S.cur = i; if (saved) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  function info(r) {
    const all = [r.legs, r.body, r.head, ...r.weps.map(w => w.name)].map(n => BY[n]), cap = BY[r.legs].stats.적재;
    const arms = r.weps.reduce((s, w) => s + (BY[w.name].family === '방패' ? SHIELD_WT * BY[w.name].stats.sim_shields : BY[w.name].stats.무게), 0), load = BY[r.body].stats.무게 + HEAD_WT + arms + NEW3.extraWt(r, BY[r.body].stats);
    return { load: Math.round(load * 10) / 10, cap, over: load > cap, stars: all.reduce((s, p) => s + p.star, 0), avg: all.reduce((s, p) => s + p.star, 0) / all.length, legs: BY[r.legs], body: BY[r.body], weps: r.weps.map(w => BY[w.name]) };
  }
  /** 지난 전투에서 깎인 정도(garage.js scarsOf). 그 뒤 조립을 바꿔 다른 부품이 된 자리는 새것으로 봄. 멀쩡하면 null */
  function scar(i) {
    const c = saved && S.scars && S.scars[i], r = S.team[i]; if (!c) return null; const v = (x, n) => x && x[0] === n ? x[1] : 1;
    const o = { legs: v(c.legs, r.legs), body: v(c.body, r.body), head: v(c.head, r.head), weps: r.weps.map((w, k) => v(c.weps && c.weps[k], w.name)) }; return Math.min(o.legs, o.body, o.head, ...o.weps) < .9 ? o : null;
  }
  /** 이번 작전에서 적에게 빼앗아 단 무기 번호들(S.base = 노획 전 편성) */
  function looted(i) { const b = saved && S.base && S.base[i]; if (!b) return []; const left = b.weps.map(w => w.name); return S.team[i].weps.map((w, k) => { const j = left.indexOf(w.name); if (j < 0) return k; left.splice(j, 1); return -1; }).filter(k => k >= 0); }
  async function build(r, fix) {
    const [L, B, H, ...Ws] = await Promise.all([r.legs, r.body, BY[r.body].bodyType === 'turret' && BY[r.head].obs ? r.head + ' (포탑)' : r.head, ...r.weps.map(w => w.name)].map(get)), armSrc = BY[r.body].arm ? await get(BY[r.body].arm) : null, V = a => new T.Vector3().fromArray(a), up = V([0, 1, 0]), root = new T.Group();
    const inst = S => { const g = S.g.clone(true); g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.castShadow = o.receiveShadow = !/^glow_/.test(o.material.name); fix && fix(o); } }); return g; };
    const part = { weps: [] }, legs = part.legs = inst(L), ws = BY[r.legs].sockets.waist_socket.p, fit = PARTFIT.of(BY[r.legs], BY[r.body]), lk = (LEG_K[BY[r.legs].type] || 1) * fit.legs; const up2 = BY[r.legs].type === '이족' ? STANCE3.legs(legs, T) : 0;   // up2 = 전투 자세(stance.js)로 두꺼워진 발만큼 올림
    legs.scale.setScalar(lk); legs.position.set(-ws[0] * lk, (up2 - L.box.min.y) * lk, -ws[2] * lk); root.add(legs);
    const gait = STANCE3.gait && BY[r.legs].type === '이족' && BipedGait.bind(legs); if (gait) gait.reset();   // 전투와 같은 선 자세(무릎 굽힘). 발 높이는 맨 끝에서 바닥에 맞춤
    if (!gait) for (const [n, k] of [['L', -1], ['R', 1]]) { const h = legs.getObjectByName('hip_' + n), a = legs.getObjectByName('ankle_' + n); if (h && a && legs.getObjectByName('knee_' + n)) { h.rotation.x += k * .12; a.rotation.order = 'ZXY'; a.rotation.x -= k * .12; } }   // 이족은 다리를 조금 벌려 듬직하게 섬
    const torso = new T.Group(); torso.position.y = (ws[1] - L.box.min.y + up2) * lk; root.add(torso);
    const bs = BY[r.body].sockets, body = part.body = inst(B), Vs = a => V(a).multiplyScalar(fit.body); body.scale.setScalar(fit.body); mate(body, bs.waist_mount, { p: new T.Vector3(), n: up }, true); torso.add(body);
    if (r.booster && NEW3.on('booster') && BY['등 부스터']) { const g = inst(await get('등 부스터')); g.position.copy(V(BY['등 부스터'].at[BY[r.body].bodyType] || [0, .5, -.7])); body.add(g); }   // 등 부스터: 바디 등판에(assembly-3d.html skin3과 같은 자리)
    const neck = new T.Group(); neck.position.copy(Vs(bs.neck_socket.p)).add(body.position); torso.add(neck);
    const head = part.head = inst(H); seatHead(head, BY[r.head].sockets.neck_mount, BY[r.body].bodyType === 'turret' && !!BY[r.head].obs); neck.add(head);
    // 인간형 바디: 어깨에 팔을 달고, 그 자리의 무기는 아래팔 받침에(철퇴처럼 자기 팔이 달린 무기는 어깨에 바로)
    const arms = [], pose = { a: -.2, p: -.45 };   // body-arm.js의 늘어뜨린 자세
    if (armSrc) for (const [k, sd] of [[0, -1], [1, 1]]) {
      const s = bs[WEAPON_SLOTS[k]], i = r.weps.findIndex((w, i) => (w.slot ?? i) === k); if (!s || i >= 0 && ownArm(BY[r.weps[i].name])) continue;
      const A = BodyArm.bind(inst(armSrc), Vs(s.p).add(body.position), sd, 1); if (!A) continue; A.set(pose.a, pose.p, .22 * sd); torso.add(A.g); arms[k] = A;
    }
    r.weps.forEach((w, i) => {
      const g = part.weps[i] = inst(Ws[i]), pv = new T.Group(), SL = slotsOf(bs), k = w.slot ?? i, s = bs[SL[k % SL.length]] || bs[WEAPON_SLOTS[i % 2]], m = BY[w.name].sockets.mount_point;
      const p = w.at && w.at.p ? V(w.at.p) : Vs(s.p).add(body.position), arm = !w.at && arms[w.slot ?? i], sn = w.at && w.at.n ? V(w.at.n).normalize() : V(s.n);
      pv.position.copy(p); if (w.at && w.at.rot) pv.rotation.y = w.at.rot; g.scale.setScalar(w.at ? 1 : STANCE3.gun(BY[w.name], k)); if (V(m.n).dot(sn) > 0) g.scale.x *= -1; mate(g, m, { p: new T.Vector3(), n: sn }, true); pv.add(g); if (arm) { arm.gun = { g: pv }; arm.set(pose.a, pose.p, .22 * arm.sd); } torso.add(pv);
    });
    for (const c of PARTFIT.covers(T, { legs: BY[r.legs], body: BY[r.body], lk: lk / fit.legs, socks: bs, slots: slotsOf(bs), weps: r.weps.map((w, i) => ({ p: BY[w.name], slot: w.at ? 9 : w.slot ?? i })), mk: (c, n) => new T.MeshStandardMaterial({ color: c, metalness: .7, roughness: .5, name: 'cover_' + n }) })) { if (fix) c.g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); fix(o); } }); (c.on === 'legs' ? legs : body).add(c.g); }   // 접합부 덮개(part-fit.js)
    // 방패는 몸 옆 앞쪽에 붙여 듦. 로비는 기체를 보여 주는 곳이라 가슴은 보이게(shield-pose.js stand)
    torso.updateMatrixWorld(true); const bb = SP.boxIn(body, torso), hb = SP.boxIn(head, torso);
    r.weps.forEach((w, i) => { if (BY[w.name].family !== '방패' || w.at) return; const pv = part.weps[i].parent, arm = arms[w.slot ?? i], s = Object.assign(SP.read(part.weps[i], pv, BY[w.name].sockets.guard), { arm: arm && arm.gun && arm.gun.g === pv ? arm : null });
      SP.place(s, { kb: 1, legs: BY[r.legs].type, body: bb, head: hb, sets: [ShieldPose.stand] });
      const P = s.P[0]; if (s.arm) s.arm.set(...s.sol[0]); const from = pv.position.clone(); pv.position.copy(SP.mountAt(s, P, 0)); pv.rotation.set(0, P.yaw - s.N, 0); SP.link(s, torso, from, SP.back(s, P, 0), 1); });
    root.updateMatrixWorld(true); const box = new T.Box3().setFromObject(root); root.children.forEach(c => { c.position.y -= box.min.y; }); box.translate(new T.Vector3(0, -box.min.y, 0));
    return { root, torso, neck, legs, part, box, ty: torso.position.y };
  }
  return { S, nick: i => saved ? nickOf(S, i) : '', BY, get, info, build, pick, scar, looted };
}
