/* 회수 상자를 여는 공장 연출(2026-12-25, 같은 날 윤호 지적과 참고 그림으로 다시 만듦). 격납고 로비와 같은 공간·그림체(lobby-hangar.js, lobby-look.js)에 깊이 있는 조립 라인을 세움
     낡은 군용 상자가 컨베이어를 타고 들어옴 → 걸쇠 셋이 하나씩 풀리며 틈새 빛이 품질 색까지 올라감 → 벽이 열리고 통짜 강철 소재를 팔 둘이 위에서부터 깎아 부품이 드러남(초기화 칩은 cut: false로 깎지 않고 그대로 올라옴) → 용접 → 터지듯 출고
     const F = makeFactory(canvas, { lite, calm, sound(이름, {vol, rate, loop}) → 멈추는 함수, flash(세기, ms), say(글, 진행 0~1), tint(색), pop(세기) = 부품이 터져 나오는 순간 }); await F.ready
     await F.make(모델 약속(Object3D 또는 null), 세기 0~3, 색, { fast, n: 줄에 남은 상자 수, cut })   끝나면 부품이 받침 위에서 돎. fast = 깎기·용접을 뺌(모두 열기의 둘째 상자부터)
     await F.tune(모델 약속, 세기, 색, 칩 개수)   초기화 칩으로 품질을 다시 정하는 연출. F.chip() = 칩 모양
     F.skip()  F.idle(상자 수)  F.stock(모델들)  F.stop(true|false)
   세기 = 품질(보통 0 · 양호 1 · 우수 2 · 걸작 3). 걸작만 정전과 경보 뒤 금빛. 상자의 색·크기 네 가지는 돌아가며 나오고 내용물과 상관없음. lite = 폰 */
import * as T from 'three';
import { RoomEnvironment } from './vendor/three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from './vendor/three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildHangar, paint as grime } from './lobby-hangar.js';
import { makeLook } from './lobby-look.js';
import { makeSparks } from './spark-kit.js';

const YEL = 0xc98a24, YELD = 0x8f6420, IRON = 0x2a3238, STEEL = 0x8b979a, RUB = 0x1b2023, CY = 0x46d8cc;
const BT = .74, GAP = 2.7, Z1 = -9.2, Z0 = -1.3, SHELF = { x: -4.75, z: -2.35, w: 1.75, y: [.72, 1.42, 2.12] };   // BT = 컨베이어 윗면 높이, GAP = 상자 사이, Z1~Z0 = 컨베이어 앞뒤 끝(그 앞은 가공 받침, 원점)
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), rnd = Math.random, rr = (a, b) => a + (b - a) * rnd();

/** 고정 설비: 안쪽에서 앞으로 오는 컨베이어, 가공 받침, 천장 공구 레일, 빛기둥, 부품 선반. 격납고와 한 덩어리로 합쳐짐 */
function plant({ box, cyl, rod, tube, ibeam, crate, drum, vary, put, C }) {
  const L = Z0 - Z1, cz = (Z0 + Z1) / 2;
  for (const s of [-1, 1]) {
    ibeam([s * .92, BT - .14, Z1], [s * .92, BT - .14, Z0], .26, .14, C.beam); box(.1, .06, L, s * .92, BT + .04, cz, C.steel); box(.04, .035, L, s * .975, BT + .02, cz, CY, 0, 0, 0, 'g'); rod([s * 1.0, BT - .34, Z1], [s * 1.0, BT - .34, Z0], .05, C.dark);
    for (let z = Z0 - .5; z > Z1; z -= 1.35) { box(.13, BT - .24, .13, s * .84, (BT - .24) / 2, z, C.beam); box(.3, .05, .3, s * .84, .03, z, C.beamD); rod([s * .84, .1, z], [s * .84, BT - .3, z - .62], .05, C.beamD); box(.07, .2, .26, s * 1.02, BT - .13, z - .5, vary(C.crane)); cyl(.045, .06, s * 1.06, BT - .13, z - .5, C.dark, 0, Math.PI / 2, .045, 8); }
    for (let z = Z0 - 1.2; z > Z1; z -= GAP) { box(.12, .34, .12, s * 1.0, BT + .2, z, C.beamD); box(.05, .07, .07, s * .94, BT + .3, z, 0xff8a2a, 0, 0, 0, 'g'); }   // 지나가는 상자를 세는 눈
    // 천장 공구 레일과 등, 용수철 공기 호스
    ibeam([s * 1.15, 3.95, Z1], [s * 1.15, 3.95, 1.2], .22, .16, C.crane); box(.09, .05, L * .9, s * .62, 3.72, cz, 0xe9f6ff, 0, 0, 0, 'g'); box(.2, .07, L * .92, s * .62, 3.78, cz, C.beamD);
    for (let z = -2.2; z > Z1 + 1; z -= GAP) { const n = 40, p = []; for (let i = 0; i <= n; i++) { const a = i * 1.25; p.push([s * 1.15 + Math.cos(a) * .07, 3.8 - i * .025, z + Math.sin(a) * .07]); } tube(p, .014, 0xd7a020, 110, 4); cyl(.05, .26, s * 1.15, 2.68, z, C.dark, 0, 0, .05, 8); cyl(.022, .16, s * 1.15, 2.5, z, C.steel, 0, 0, .03, 8); rod([s * 1.15, 3.9, z + 1.3], [s * 3.4, 4.5, z + 1.3], .07, C.beam); }
    // 옆에 늘어선 빛기둥
    for (let i = 0; i < 3; i++) { const z = -2.1 - i * GAP, x = s * 3.55; box(.62, .22, .5, x, .11, z, C.beamD); box(.62, .2, .5, x, 4.3, z, C.beamD); for (const k of [-.19, 0, .19]) { box(.05, 3.9, .05, x + k, 2.2, z, k ? 0x2f9fb0 : 0x9fe6f2, 0, 0, 0, 'g'); box(.02, 3.9, .1, x + k + s * .05, 2.2, z, C.dark); } }
    for (const k of [0, .1]) tube([[s * (1.3 + k), .05, -.2], [s * (1.7 + k), .05, -1.6], [s * (3.0 + k), .05, -1.5], [s * (3.2 + k), .05, -4.3]], .045, C.rubber, 30);
  }
  box(1.7, .12, L, 0, BT - .16, cz, C.dark); for (let z = Z0; z > Z1; z -= .45) box(1.7, .05, .06, 0, BT - .28, z, C.beamD);
  // 안쪽 끝: 상자가 나오는 문
  for (const s of [-1, 1]) { box(.45, 2.1, .9, s * 1.28, 1.05, Z1 + .1, C.blue); box(.46, .8, .1, s * 1.28, .9, Z1 + .58, 0xffffff, 0, 0, 0, 's'); } box(3.0, .55, .9, 0, 2.35, Z1 + .1, C.blue); box(1.4, .12, .06, 0, 2.3, Z1 + .58, CY, 0, 0, 0, 'g'); box(2.1, 2.0, .1, 0, 1.1, Z1 - .3, 0x0a1218);
  // 가공 받침(원점): 여덟 모서리 단상
  const oct = (r, h, y, c, k = 'm', r2 = r) => { const g = new T.CylinderGeometry(r2, r, h, 8); g.rotateY(Math.PI / 8); put(k, g, c, 0, y, 0); }; oct(1.95, .14, .07, C.beamD); oct(1.72, BT - .3, .14 + (BT - .3) / 2, C.beam, 'm', 1.62); oct(1.66, .08, BT - .13, 0xffffff, 's'); oct(1.62, .1, BT - .05, 0x4d5a62);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.sin(a), z = Math.cos(a); box(.7, .3, .1, x * 1.56, .38, z * 1.56, vary(C.blue), a); box(.42, .04, .11, x * 1.57, .44, z * 1.57, i % 2 ? 0xffa53a : CY, a, 0, 0, 'g'); for (const k of [-.24, .24]) cyl(.022, .04, x * 1.62 + z * k, .3, z * 1.62 - x * k, C.steel, Math.PI / 2, 0, .022, 6); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; cyl(.05, .12, Math.sin(a) * 1.5, BT + .04, Math.cos(a) * 1.5, C.steel, 0, 0, .07, 8); }
  // 왼쪽 부품 선반(물건은 stock()에서)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(.09, 2.7, .09, SHELF.x + sx * SHELF.w / 2, 1.35, SHELF.z + sz * .36, C.crane);
  for (const y of SHELF.y) { box(SHELF.w + .1, .07, .84, SHELF.x, y, SHELF.z, C.deck); box(SHELF.w + .1, .09, .04, SHELF.x, y, SHELF.z + .42, C.crane); }
  rod([SHELF.x - SHELF.w / 2, .2, SHELF.z - .36], [SHELF.x + SHELF.w / 2, 2.6, SHELF.z - .36], .035, C.beamD); rod([SHELF.x + SHELF.w / 2, .2, SHELF.z - .36], [SHELF.x - SHELF.w / 2, 2.6, SHELF.z - .36], .035, C.beamD);
  crate(.5, SHELF.x - .35, 0, SHELF.z + .1, .1); drum(-5.95, .5, C.red); drum(-5.5, .15, C.green); drum(3.9, -.9, C.red);
  return { weld: [[.42, BT + .95, -2.35], [-.42, BT + .95, -2.35 - GAP]] };
}

/** 움직이는 물건 하나를 재질별로 합침(m 칠한 쇠, s 경고 줄무늬, g 빛) */
function kit() {
  const buf = { m: [], s: [], g: [] }, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = V(1, 1, 1);
  const put = (k, g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.applyMatrix4(M.compose(V(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), one)); g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), col = new T.Color(c); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); buf[k].push(g); return g; };
  const K = { put, box: (w, h, d, x, y, z, c, rx, ry, rz, k = 'm') => put(k, new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz), cyl: (r, h, x, y, z, c, rx, rz, r2 = r, n = 18, k = 'm') => put(k, new T.CylinderGeometry(r2, r, h, n), c, x, y, z, rx, 0, rz),
    tube: (p, r, c, n = 22) => put('m', new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a => V(...a))), n, r, 7), c),
    /** 옆모습(z, y 점들)을 x 두께만큼 뽑음 */
    side(pts, w, c, holes = [], x = 0, bev = .025) { const s = new T.Shape(pts.map(p => new T.Vector2(...p))); for (const [hx, hy, r] of holes) s.holes.push(new T.Path().absarc(hx, hy, r, 0, Math.PI * 2, true)); const g = new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, -w / 2 + bev); g.rotateY(-Math.PI / 2); return put('m', g, c, x); },
    geo: () => Object.fromEntries(Object.entries(buf).filter(([, a]) => a.length).map(([k, a]) => [k, mergeGeometries(a)])) };
  return K;
}

/** 여섯 축 로봇 팔의 마디(팔 셋이 같은 모양을 나눠 씀). 마디는 +z로 뻗고 관절 축은 x */
const L1 = 1.72, L2 = 1.42, SH = 1.12;
function armParts() {
  const joint = (k, r, w, y = 0, z = 0) => { k.cyl(r, w, 0, y, z, IRON, 0, Math.PI / 2, r, 26); for (const s of [-1, 1]) { k.cyl(r * .74, .05, s * (w / 2 + .02), y, z, STEEL, 0, Math.PI / 2, r * .74, 22); k.cyl(r * .3, .1, s * (w / 2 + .03), y, z, IRON, 0, Math.PI / 2, r * .3, 12); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k.cyl(r * .07, .1, s * (w / 2 + .02), y + Math.sin(a) * r * .55, z + Math.cos(a) * r * .55, IRON, 0, Math.PI / 2, r * .07, 6); } } };
  const base = kit(); base.box(1.15, .12, 1.15, 0, .06, 0, 0x394348); base.box(1.2, .07, 1.2, 0, .035, 0, 0xffffff, 0, 0, 0, 's'); for (const x of [-1, 1]) for (const z of [-1, 1]) base.cyl(.05, .1, x * .47, .15, z * .47, STEEL, 0, 0, .05, 6);
  base.cyl(.46, .34, 0, .28, 0, YELD, 0, 0, .38); base.cyl(.42, .09, 0, .48, 0, IRON, 0, 0, .42, 26); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; base.cyl(.025, .04, Math.cos(a) * .37, .54, Math.sin(a) * .37, STEEL, 0, 0, .025, 6); }
  const tur = kit(); tur.cyl(.36, .16, 0, .6, 0, YEL, 0, 0, .34, 26); for (const s of [-1, 1]) tur.side([[-.34, .62], [.36, .62], [.3, .95], [.16, 1.28], [-.14, 1.28], [-.3, 1.0]], .12, YEL, [], s * .3); tur.box(.5, .4, .3, 0, .85, -.34, IRON); tur.cyl(.15, .34, 0, 1.16, -.42, 0x3c474c, 0, 0, .15); tur.cyl(.165, .05, 0, 1.3, -.42, STEEL); for (let i = 0; i < 5; i++) tur.box(.4, .025, .04, 0, .72 + i * .06, -.5, STEEL); tur.box(.1, .1, .16, 0, .72, .3, IRON);
  tur.tube([[.2, .1, -.62], [.26, .5, -.75], [.2, .95, -.62], [.12, 1.3, -.4], [.1, 1.5, -.15]], .04, RUB); tur.tube([[.1, .1, -.6], [.16, .5, -.82], [.1, 1.0, -.7], [.04, 1.35, -.4], [.0, 1.5, -.15]], .035, 0x6b2f22);
  const up = kit(); joint(up, .27, .46); up.side([[-.1, -.22], [.35, -.21], [1.5, -.15], [L1, -.15], [L1, .15], [1.5, .15], [.3, .24], [-.1, .22]], .34, YEL, [[.62, .01, .1], [.95, .0, .085], [1.24, 0, .07]]); for (const z of [.62, .95, 1.24]) up.cyl(.06, .2, 0, 0, z, IRON, 0, Math.PI / 2);
  up.box(.355, .34, .1, 0, 0, 1.44, 0xffffff, 0, 0, 0, 's'); for (const s of [-1, 1]) up.box(.03, .06, .8, s * .18, .13, .8, YELD); up.box(.12, .16, .14, 0, .3, .5, IRON); up.box(.12, .14, .14, 0, -.26, .72, IRON);
  for (const [x, c] of [[.1, RUB], [0, 0x6b2f22], [-.1, RUB]]) up.tube([[x, .42, -.05], [x, .34, .25], [x, .25, .7], [x, .24, 1.2], [x * 1.1, .4, 1.55], [x, .42, L1 + .1]], .03, c); for (const z of [.85, 1.25]) up.box(.32, .05, .06, 0, .26, z, IRON);
  const fo = kit(); joint(fo, .2, .4); fo.cyl(.13, .34, .2, .02, -.25, 0x3c474c, Math.PI / 2); fo.cyl(.13, .34, -.2, .02, -.25, 0x3c474c, Math.PI / 2); fo.side([[-.2, -.15], [.3, -.18], [.75, -.12], [.75, .12], [.3, .2], [-.2, .17]], .3, YEL, [[.42, 0, .07]]); fo.cyl(.125, .62, 0, 0, 1.0, YEL, Math.PI / 2, 0, .1); fo.cyl(.14, .07, 0, 0, .76, IRON, Math.PI / 2); fo.cyl(.13, .06, 0, 0, 1.2, 0xffffff, Math.PI / 2, 0, .13, 18, 's'); fo.cyl(.115, .06, 0, 0, 1.33, IRON, Math.PI / 2); fo.box(.1, .12, .12, 0, .22, .3, IRON);
  for (const [x, c] of [[.07, RUB], [-.07, 0x6b2f22]]) fo.tube([[x, .42, 0], [x, .4, .25], [x, .22, .55], [x, .17, .95], [x, .24, 1.25], [x, .16, L2 + .02]], .026, c);
  const wr = kit(); wr.cyl(.105, .27, 0, 0, 0, IRON, 0, Math.PI / 2); for (const s of [-1, 1]) wr.cyl(.075, .03, s * .15, 0, 0, STEEL, 0, Math.PI / 2); wr.cyl(.085, .14, 0, 0, .12, STEEL, Math.PI / 2); wr.cyl(.13, .05, 0, 0, .2, IRON, Math.PI / 2);
  const torch = kit(); torch.box(.17, .2, .16, 0, .02, .3, YELD); torch.cyl(.055, .24, 0, 0, .48, IRON, Math.PI / 2, 0, .045); for (let i = 0; i < 4; i++) torch.cyl(.066, .018, 0, 0, .41 + i * .045, 0xa86a3c, Math.PI / 2); torch.cyl(.03, .12, 0, 0, .64, 0xa86a3c, Math.PI / 2, 0, .018); torch.cyl(.1, .16, .15, .1, .3, 0x3c474c, 0, Math.PI / 2, .1);
  const saw = kit(); saw.box(.22, .2, .24, 0, .04, .32, IRON); saw.cyl(.1, .24, -.2, .05, .34, 0x3c474c, 0, Math.PI / 2); saw.put('m', new T.CylinderGeometry(.31, .31, .09, 26, 1, false, 0, Math.PI), YEL, .11, 0, .52, 0, Math.PI * .5, Math.PI / 2);
  const blade = kit(), bs = new T.Shape(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283, r = i % 2 ? .25 : .285; bs[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } bs.holes.push(new T.Path().absarc(0, 0, .03, 0, 6.3, true)); { const g = new T.ExtrudeGeometry(bs, { depth: .02, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -.01); g.rotateY(Math.PI / 2); blade.put('m', g, 0xb8c4c8); } blade.cyl(.09, .05, 0, 0, 0, IRON, 0, Math.PI / 2, .09, 6); for (let i = 0; i < 3; i++) blade.cyl(.03, .035, 0, Math.sin(i * 2.09) * .16, Math.cos(i * 2.09) * .16, IRON, 0, Math.PI / 2);
  const grip = kit(); grip.box(.34, .16, .16, 0, 0, .3, YELD); for (const s of [-1, 1]) { grip.side([[.36, -.06], [.56, -.09], [.74, -.05], [.74, .05], [.56, .09], [.36, .06]], .06, STEEL, [], s * .14); grip.box(.05, .1, .14, s * .1, 0, .68, RUB); }
  // 유압: 통과 막대
  const cy = kit(); cy.cyl(.075, .46, 0, 0, .27, IRON, Math.PI / 2); cy.cyl(.088, .05, 0, 0, .49, STEEL, Math.PI / 2); cy.cyl(.07, .13, 0, 0, 0, STEEL, 0, Math.PI / 2); const rd = kit(); rd.cyl(.038, .62, 0, 0, .31, 0xc4d0d4, Math.PI / 2); rd.cyl(.06, .12, 0, 0, 0, STEEL, 0, Math.PI / 2);
  return Object.fromEntries(Object.entries({ base, tur, up, fo, wr, torch, saw, blade, grip, cy, rd }).map(([k, v]) => [k, v.geo()]));
}

/** 절삭 전의 통짜 강철 소재(가로·높이·깊이 1, 바닥 0). 모서리를 친 기둥이라 어느 높이에서 잘라도 단면이 RAW와 같음 */
const RAW = (() => { const c = .09, h = .5, s = new T.Shape(); [[-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); return s; })();
function rawSteel() {
  const K = kit(), g = new T.ExtrudeGeometry(RAW, { depth: 1, bevelEnabled: false }), CHALK = 0xb9c0b4; g.rotateX(-Math.PI / 2); K.put('m', g, 0x56636c);
  // 겉껍질: 압연 자국과 녹 얼룩
  for (const z of [-1, 1]) { for (let i = 0; i < 9; i++) K.box(rr(.08, .3), rr(.012, .05), .012, rr(-.28, .28), rr(.05, .95), z * .5, rnd() < .5 ? 0x4a3a30 : 0x3f4a52); for (const y of [.33, .66]) K.box(.82, .012, .014, 0, y, z * .5, 0x36414a); }
  for (const x of [-1, 1]) { for (let i = 0; i < 6; i++) K.box(.012, rr(.02, .06), rr(.1, .3), x * .5, rr(.06, .94), rr(-.24, .24), rnd() < .5 ? 0x4a3a30 : 0x3f4a52); for (const y of [.33, .66]) K.box(.014, .012, .82, x * .5, y, 0, 0x36414a); }
  // 앞면의 분필 먹줄: 깎을 자리 표시
  K.box(.007, .9, .008, 0, .5, .503, CHALK); for (const x of [-.3, .3]) { K.box(.006, .8, .008, x, .5, .503, CHALK); for (const y of [.14, .86]) K.box(.07, .008, .008, x, y, .503, CHALK); }
  return K.geo();
}
/** 깎인 단면: 톱날 자국이 남은 쇠, 가장자리는 달아오름 */
function cutFace() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#4b555c'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { g.strokeStyle = rnd() < .5 ? 'rgba(150,164,172,.28)' : 'rgba(20,26,32,.3)'; g.lineWidth = rr(.6, 2.2); g.beginPath(); g.arc(-60, 128, 60 + i * 3.2 + rnd() * 2, -1.2, 1.2); g.stroke(); }
  for (const [w, k] of [[46, .16], [26, .3], [12, .75]]) { g.strokeStyle = `rgba(255,${k > .5 ? 170 : 104},${k > .5 ? 80 : 26},${k})`; g.lineWidth = w; g.strokeRect(0, 0, 256, 256); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.ShapeGeometry(RAW), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide })), u = m.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + .5, u.getY(i) + .5); m.geometry.rotateX(-Math.PI / 2); return m;
}

/** 초기화 칩: 모서리를 친 강철 테 안에 회로판, 가운데 되돌림 표시를 새긴 방열판, 아래는 납작한 금도금 접점. 높이 약 .9(바닥 0) */
let chipArt = null;
function chipTextures() {
  if (chipArt) return chipArt; const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const W = 768, H = 640, [bc, b] = mk(W, H), [ec, e] = mk(W, H); b.fillStyle = '#0c1f27'; b.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { b.fillStyle = `rgba(${rnd() < .5 ? '30,74,82' : '6,14,20'},.5)`; b.fillRect(rnd() * W, rnd() * H, rr(40, 170), rr(20, 90)); }
  // 가운데에서 네 변으로 뻗는 배선: 곧게 가다 45도로 꺾임
  const line = (g, p, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...q)); g.stroke(); }, via = (x, y, c) => { b.fillStyle = c; b.beginPath(); b.arc(x, y, 6, 0, 7); b.fill(); b.fillStyle = '#081318'; b.beginPath(); b.arc(x, y, 2.6, 0, 7); b.fill(); };
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) for (let i = 0; i < 9; i++) {
    const hot = i % 4 === 1, c = hot ? '#5fe0d0' : i % 3 ? '#2e6f74' : '#a8823c', side = i < 5, o = 16 + (side ? i : i - 5) * 22, r = 60 + rnd() * 50, q = 46 + (i % 3) * 22;
    const p = side ? [[150, o], [150 + r, o], [150 + r + q, o + q], [360 - (i % 3) * 26, o + q]] : [[o, 150], [o, 150 + r * .5], [o + q, 150 + r * .5 + q], [o + q, 300 - (i % 2) * 28]], P = p.map(([x, y]) => [W / 2 + sx * x, H / 2 + sy * y]);
    line(b, P, hot ? 5 : 4, c); via(...P[3], c); if (hot) { line(e, P, 5, '#48c8bb'); e.fillStyle = '#7ff0e2'; e.beginPath(); e.arc(...P[3], 6, 0, 7); e.fill(); }
  }
  b.fillStyle = '#c9d6d2'; b.font = '600 22px "IBM Plex Sans KR",sans-serif'; b.fillText('RA-07', 40, 48); b.textAlign = 'right'; b.fillText('재생 공정용', W - 44, H - 34);
  const [dc, d] = mk(384, 384), [gc, g] = mk(384, 384); d.fillStyle = '#2b353b'; d.fillRect(0, 0, 384, 384); for (let i = 0; i < 150; i++) { d.fillStyle = `rgba(${rnd() < .5 ? '230,240,244' : '30,40,46'},.07)`; d.fillRect(0, rnd() * 384, 384, rr(1, 4)); } g.fillStyle = '#000'; g.fillRect(0, 0, 384, 384);
  d.strokeStyle = '#8a979c'; d.lineWidth = 4; d.strokeRect(20, 20, 344, 344);
  const arrow = (c, col, w, rad = 82) => { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.arc(192, 176, rad, -.95, 4.1); c.stroke(); const a = -.95, x = 192 + Math.cos(a) * rad, y = 176 + Math.sin(a) * rad; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-w * 1.25, 4); c.lineTo(w * 1.25, 4); c.lineTo(0, -w * 1.9); c.closePath(); c.fill(); c.restore(); };
  arrow(d, '#0e1519', 34); arrow(d, '#4fcfc0', 16); arrow(g, '#46c4b6', 16); d.fillStyle = '#aebabd'; d.font = '700 40px "IBM Plex Sans KR",sans-serif'; d.textAlign = 'center'; d.fillText('초기화', 192, 336);
  return chipArt = [tex(bc), tex(ec), tex(dc), tex(gc)];
}
function chipModel() {
  const G = new T.Group(), K = kit(), CX = .46, DARK = 0x2f3a42, GOLD = 0xb8892f, [bt, be, dt, de] = chipTextures();
  const rim = (w, h, c, m, z, d, hole, bev = .012) => { const s = new T.Shape(), a = w / 2, b = h / 2; [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c * 2.1], [a - c * 2.1, b], [-a + c, b], [-a, b - c], [-a, -b + c]].forEach((p, i) => s[i ? 'lineTo' : 'moveTo'](...p)); if (hole) { const p = new T.Path(), [u, v] = hole, r = .035; [[-u + r, -v], [-u, -v + r], [-u, v - r], [-u + r, v], [u - r, v], [u, v - r], [u, -v + r], [u - r, -v]].forEach((q, i) => p[i ? 'lineTo' : 'moveTo'](...q)); s.holes.push(p); } const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1 }); K.put('m', g, m, 0, CX, z); };
  rim(.96, .8, .07, DARK, -.045, .1, [.375, .3]); rim(.985, .825, .075, GOLD, -.012, .026, [.4, .32], .006); rim(.8, .66, .03, 0x0c1a21, -.04, .045, null, .002); rim(.785, .635, .02, GOLD, .062, .012, [.375, .3], .003);   // 테 · 금띠 · 바탕 · 창틀
  for (const s of [-1, 1]) { K.box(.3, .012, .012, 0, CX + s * .352, .07, 0x55626a); for (let i = 0; i < 3; i++) K.box(.034, .016, .012, s * (.2 + i * .05), CX + .352, .07, i ? 0x55626a : CY); }
  for (const x of [-.427, .427]) for (const y of [.15, .72]) { K.cyl(.022, .02, x, y, .07, 0x9aa6a8, Math.PI / 2, 0, .022, 6); K.box(.03, .006, .004, x, y, .082, 0x1b2226, 0, 0, .6); }
  for (const s of [-1, 1]) { K.box(.02, .24, .03, s * .492, CX, .005, 0x55626a); for (let i = 0; i < 5; i++) K.box(.034, .014, .05, s * .492, CX - .09 + i * .045, .005, DARK); }
  // 가운데 방열판과 받침, 둘레의 다리
  K.box(.36, .36, .03, 0, CX, .022, 0x141c21); K.box(.29, .29, .03, 0, CX, .045, 0x55626a); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const o = -.14 + i * .035; K.box(.014, .03, .012, o, CX + s * .192, .016, GOLD); K.box(.03, .014, .012, s * .192, CX + o, .016, GOLD); }
  // 작은 소자: 메모리 넷, 콘덴서, 저항
  for (const x of [-.292, .292]) for (const y of [-.195, .195]) { K.box(.115, .075, .03, x, CX + y, .02, 0x12181c); K.box(.1, .003, .032, x, CX + y + .024, .02, 0x4a565c); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) K.box(.009, .014, .012, x - .044 + i * .022, CX + y + s * .043, .012, 0xa9b4b6); }
  for (const [x, y] of [[-.3, .05], [-.3, -.035], [.3, .035], [.3, -.05]]) { K.cyl(.024, .05, x, CX + y, .03, 0x2c3a44, Math.PI / 2, 0, .024, 14); K.cyl(.019, .004, x, CX + y, .056, 0xaab6b8, Math.PI / 2, 0, .019, 14); }
  for (let i = 0; i < 6; i++) K.box(.026, .014, .014, -.12 + i * .048, CX + (i % 2 ? .262 : -.262), .013, i % 3 ? 0x6d5a3c : 0x1b2226);
  // 접점: 얇은 기판 끝에 납작한 금도금 띠, 한쪽에 홈
  K.box(.44, .1, .035, -.13, .025, 0, 0x10262d); K.box(.19, .1, .035, .247, .025, 0, 0x10262d); for (const z of [-1, 1]) for (let i = 0; i < 16; i++) { const x = -.325 + i * .0435; if (x > .08 && x < .15) continue; K.box(.028, .075, .006, x, .02, z * .019, 0xd9a840); }
  for (let i = 0; i < 9; i++) K.box(.6, .02, .03, 0, .2 + i * .065, -.065, 0x46535b);   // 뒷면 방열 날
  for (const [k, geo] of Object.entries(K.geo())) { const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xa0a0a0, vertexColors: true, roughness: .58, metalness: .35 })); m.name = 'chip_' + k; G.add(m); }
  const face = (w, h, z, map, emissiveMap) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ color: 0x9a9a9a, map, emissiveMap, emissive: 0xffffff, emissiveIntensity: .6, roughness: .7, metalness: .1 })); m.position.set(0, CX, z); G.add(m); }; face(.75, .6, .0085, bt, be); face(.28, .28, .061, dt, de);
  return G;
}

/** 낡은 군용 보급 상자 네 가지. 가로 1.9 · 높이 .98 · 깊이 1.2(바닥 0). 벽 넷·뚜껑·걸쇠를 따로 돌려줌: 열릴 때 따로 움직임 */
const CW = 1.9, CH = .98, CD = 1.2, LID = .26, TYPES = [{ c: 0x566038, b: 0xd9a02a, k: [1, 1, 1] }, { c: 0x36526a, b: 0x4fd0c4, k: [.86, 1.12, .95] }, { c: 0x9a4a28, b: 0xe6dcc0, k: [.94, .9, 1] }, { c: 0x6a5138, b: 0xc8503a, k: [1.02, .84, 1.04] }];
function boxParts({ c, b }) {
  const dk = new T.Color(c).multiplyScalar(.72), hi = new T.Color(c).multiplyScalar(1.18), RUST = 0x6e4128, BARE = 0x8f8a7c, HB = CH - LID;
  /** 옆판 하나: 바닥 모서리가 원점, 바깥이 +z */
  const wall = (w, front) => { const K = kit(); K.box(w, HB, .06, 0, HB / 2, -.03, c); for (const y of [.05, HB - .04]) { K.box(w + .02, .07, .05, 0, y, .015, dk); K.box(w + .02, .014, .054, 0, y + .035, .016, rnd() < .5 ? RUST : BARE); } const n = front ? 3 : 2; for (let i = 0; i <= n; i++) { const x = -w / 2 + .05 + i * (w - .1) / n; K.box(.075, HB, .055, x, HB / 2, .018, hi); if (i === 0 || i === n) { for (const y of [.09, HB - .09]) { K.box(.15, .16, .062, x, y, .02, IRON); for (const q of [-.04, .04]) K.cyl(.012, .03, x + q, y + q, .055, STEEL, Math.PI / 2, 0, .012, 6); } } }
    if (front) { K.box(.62, .035, .07, 0, HB * .3, .04, 0x3a4236); K.box(w * .985, .05, .056, 0, HB * .84, .018, b); for (let i = 0; i < 7; i++) K.box(rr(.03, .11), rr(.008, .02), .066, rr(-.85, .85), rr(.1, HB - .1), .0, rnd() < .5 ? RUST : BARE, 0, 0, rr(-.6, .6)); }
    else { for (const s of [-1, 1]) K.box(.06, .1, .09, s * .2, HB * .62, .05, IRON); K.tube([[-.2, HB * .62, .09], [-.18, HB * .48, .13], [0, HB * .44, .14], [.18, HB * .48, .13], [.2, HB * .62, .09]], .022, 0x4a4438, 16); } return K.geo(); };
  const K = kit(); K.box(CW + .06, LID - .06, CD + .06, 0, (LID - .06) / 2, 0, c); K.box(CW + .1, .06, CD + .1, 0, .03, 0, dk); K.box(CW - .04, .05, CD - .04, 0, LID - .045, 0, hi); for (const x of [-.62, 0, .62]) K.box(.1, .05, CD - .02, x, LID - .02, 0, dk); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.box(.18, LID - .03, .18, sx * (CW / 2 - .045), (LID - .03) / 2, sz * (CD / 2 - .045), IRON); K.cyl(.02, .03, sx * (CW / 2 - .05), LID - .01, sz * (CD / 2 - .05), STEEL, 0, 0, .02, 6); }
  for (let i = 0; i < 8; i++) K.box(rr(.05, .2), .01, rr(.02, .05), rr(-.8, .8), LID - .018, rr(-.5, .5), rnd() < .6 ? RUST : BARE, 0, rr(-1, 1)); K.box(CW * .9, .04, .064, 0, LID * .45, CD / 2 + .002, b); for (const x of [-.6, 0, .6]) K.box(.14, .08, .05, x, .07, CD / 2 + .045, IRON);
  const la = kit(); la.box(.13, .2, .035, 0, -.1, .02, STEEL); la.box(.09, .05, .06, 0, -.17, .035, IRON); la.cyl(.022, .17, 0, 0, .02, 0xb4bfc2, 0, Math.PI / 2, .022, 8); for (const s of [-1, 1]) la.cyl(.009, .12, s * .045, .05, .025, 0xb4bfc2, 0, 0, .009, 6);
  const bt = kit(); bt.box(CW - .06, .05, CD - .06, 0, .025, 0, dk); return { front: wall(CW, true), side: wall(CD - .08, false), lid: K.geo(), latch: la.geo(), base: bt.geo() };
}
/** 옆면 스텐실(품명·번호·무게는 지어낸 것) */
function stencil(i) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 330; const g = c.getContext('2d'), Y = i % 2 ? '#e9e4cf' : '#e8c65a', T4 = [['회수 장갑판', '탈환-07-3', 'RA-0417-SE-22'], ['구동 부품 뭉치', '탈환-12-1', 'RA-0926-SE-08'], ['파손 무장', '탈환-03-9', 'RA-0533-SE-41'], ['관제 기판 묶음', '탈환-18-4', 'RA-0711-SE-15']][i], W4 = [412, 368, 455, 290][i];
  g.fillStyle = Y; g.textBaseline = 'middle'; g.font = '700 60px "IBM Plex Sans KR",sans-serif'; g.textAlign = 'center'; g.fillText(T4[0], 512, 74); g.font = '600 44px "IBM Plex Sans KR",sans-serif'; g.fillText(T4[1], 512, 142); g.fillText(T4[2], 512, 200);
  g.textAlign = 'left'; g.font = '600 32px "IBM Plex Sans KR",sans-serif'; [['수량', '1 점'], ['중량', W4 + ' kg'], ['부피', '2.2 ㎥']].forEach(([a, b], k) => { g.fillText(a, 52, 86 + k * 50); g.textAlign = 'right'; g.fillText(b, 262, 86 + k * 50); g.textAlign = 'left'; });
  g.fillText('재생 공정용', 770, 86); g.fillText('로트 ' + (240 + i * 17), 770, 136); g.beginPath(); g.moveTo(800, 170); g.lineTo(838, 236); g.lineTo(762, 236); g.closePath(); g.lineWidth = 7; g.strokeStyle = Y; g.stroke(); g.fillText('!', 795, 214);
  g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 520; k++) { g.fillStyle = `rgba(0,0,0,${rr(.2, .9)})`; g.fillRect(rnd() * 1024, rnd() * 330, rr(1, 14), rr(1, 4)); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function makeFactory(canvas, { lite, calm, sound, flash, say, tint, pop = () => {} }) {
  const ren = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  ren.debug.checkShaderErrors = !!navigator.webdriver; ren.toneMapping = T.ACESFilmicToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.localClippingEnabled = true;
  const H = buildHangar({ lite, extra: plant }), LK = makeLook(ren, { lite }), S = H.scene, FX = H.fx, U = H.U, cam = new T.PerspectiveCamera(39, 16 / 9, .3, 60), TOP = BT, WHITE = '#cfe2ee';
  const pm = new T.PMREMGenerator(ren), env = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
  let scale = Math.min(devicePixelRatio || 1, lite ? 1.4 : 1.75);
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; ren.setPixelRatio(scale); ren.setSize(w, h, false); cam.aspect = w / h; const a = 16 / 9; cam.fov = cam.aspect >= a ? 39 : 2 * Math.atan(Math.tan(19.5 * Math.PI / 180) * a / cam.aspect) * 180 / Math.PI; view(); LK.size(Math.round(w * scale), Math.round(h * scale)); }
  let shift = .05; const view = () => { const w = canvas.clientWidth, h = canvas.clientHeight; cam.setViewOffset(w, h, w * shift, 0, w, h); cam.updateProjectionMatrix(); };   // 오른쪽 목록을 피해 조금 왼쪽에

  S.background.set(0x08111c); S.fog.color.set(0x142a3e); S.traverse(o => { if (o.isHemisphereLight) { o.color.set(0x9cc0de); o.intensity = 2.0; } });   // 로비보다 푸른 밤 공장

  // ── 달아오름 ── 깎는 높이(hY) 바로 아래의 부품과 바로 위의 묶음이 빛남
  const HU = { y: { value: -9 }, a: { value: 0 }, c: { value: new T.Color(1, .5, .16) } };
  const heated = (m, raw) => { const was = m.onBeforeCompile, k = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { was.call(m, s, r); Object.assign(s.uniforms, { hY: HU.y, hA: HU.a, hC: HU.c }); s.vertexShader = 'varying float hW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n hW=(modelMatrix*vec4(transformed,1.)).y;'); s.fragmentShader = 'varying float hW;uniform float hY,hA;uniform vec3 hC;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n {float d=${raw ? 'hY-hW' : 'hW-hY'},q=exp(-max(d,0.)*${raw ? '9.' : '3.2'})*hA;totalEmissiveRadiance+=mix(vec3(.55,.05,.01),hC*2.6+vec3(.5),q*q)*q;}`); }; m.customProgramCacheKey = () => k + 'heat' + raw; return m; };
  const std = (k, o = {}) => grime(new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .2, ...o }), H.G, { k: .8, local: true, stripe: k === 's' ? 1 : 0 });
  const mats = { m: std('m'), s: std('s'), g: new T.MeshBasicMaterial({ vertexColors: true }) }, cutRaw = new T.Plane(V(0, -1, 0), 99), cutPart = new T.Plane(V(0, 1, 0), 99);
  const bm = { m: heated(std('m', { clippingPlanes: [cutRaw], side: T.DoubleSide, clipShadows: true, roughness: .55, metalness: .35 }), true) };
  const solid = (geo, p, set = mats) => { for (const k in geo) { const o = new T.Mesh(geo[k], set[k]); o.castShadow = o.receiveShadow = k !== 'g'; p.add(o); } return p; }, grp = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };

  // ── 로봇 팔 여섯 ── 마디마다 여섯 개를 한 번에 그림
  const PT = armParts(), seg = {}, solidI = (k, p) => { (seg[k] = seg[k] || []).push(p); return p; };
  function arm(x, z, tool, home, dip = -.35) {
    const g = grp(S, x, 0, z), tur = grp(g); solidI('base', g); solidI('tur', tur); const sh = grp(tur, 0, SH, 0); solidI('up', sh); const el = grp(sh, 0, 0, L1); solidI('fo', el); const w = grp(el, 0, 0, L2); solidI('wr', w); solidI(tool, w);
    let bl = null; if (tool === 'saw') bl = solidI('blade', grp(w, 0, 0, .52));
    const cy = [solidI('cy', grp(tur, 0, .74, .32)), solidI('rd', grp(tur)), solidI('cy', grp(sh, 0, .34, .5)), solidI('rd', grp(sh))], a = { o: g.position, tur, sh, el, w, bl, cy, tip: tool === 'saw' ? .78 : .72, home, dip }; aim(a, home); return a;
  }
  const link = (a, b, y, z) => { a.rotation.x = -Math.atan2(y - a.position.y, z - a.position.z); b.position.set(0, y, z); b.rotation.x = a.rotation.x + Math.PI; };
  function aim(a, P, dip = a.dip) {   // dip = 공구가 숙인 각도
    const dx = P.x - a.o.x, dz = P.z - a.o.z, r = Math.hypot(dx, dz) - Math.cos(dip) * a.tip, y = P.y - Math.sin(dip) * a.tip - SH, d = Math.min(L1 + L2 - .02, Math.max(.55, Math.hypot(r, y))), ac = v => Math.acos(Math.max(-1, Math.min(1, v)));
    a.tur.rotation.y = Math.atan2(dx, dz); a.sh.rotation.x = -(Math.atan2(y, r) + ac((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))); a.el.rotation.x = Math.PI - ac((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2)); a.w.rotation.x = -dip - a.sh.rotation.x - a.el.rotation.x; a.cur = P.clone();
    let s = Math.sin(a.sh.rotation.x), c = Math.cos(a.sh.rotation.x); link(a.cy[0], a.cy[1], SH - s * .72 - c * .26, c * .72 - s * .26); s = Math.sin(a.el.rotation.x); c = Math.cos(a.el.rotation.x); link(a.cy[2], a.cy[3], c * .24 - s * .3, L1 + s * .24 + c * .3);
  }
  const AL = arm(-2.55, -.75, 'saw', V(-1.5, 2.75, .3)), AR = arm(2.55, -.75, 'torch', V(1.5, 2.85, .25)), W1 = -2.35, ARMS = [AL, AR],
    LINE = [arm(2.3, W1 - .5, 'torch', V(.42, BT + 1.0, W1), -.7), arm(-2.3, W1 - .5, 'grip', V(-.55, BT + 1.3, W1), -.8), arm(-2.3, W1 - .5 - GAP, 'torch', V(-.42, BT + 1.0, W1 - GAP), -.7), arm(2.3, W1 - .5 - GAP, 'saw', V(.55, BT + 1.2, W1 - GAP), -.6)];
  const inst = []; for (const k in seg) for (const q in PT[k]) { const m = new T.InstancedMesh(PT[k][q], mats[q], seg[k].length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.add(m); inst.push([m, seg[k]]); }
  const pose = () => { S.updateMatrixWorld(); for (const [m, L] of inst) { L.forEach((o, i) => m.setMatrixAt(i, o.matrixWorld)); m.instanceMatrix.needsUpdate = true; } };

  // ── 컨베이어 띠와 상자 ──
  const bc0 = document.createElement('canvas'); bc0.width = bc0.height = 128; { const g = bc0.getContext('2d'); g.fillStyle = '#20282d'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = '#0c1114'; g.fillRect(i * 32 + 5 + (j % 2) * 8, j * 32 + 8, 17, 15); g.fillStyle = '#5c686c'; g.fillRect(i * 32, j * 32 + 1, 32, 3); } }
  const beltT = new T.CanvasTexture(bc0); beltT.colorSpace = T.SRGBColorSpace; beltT.wrapS = beltT.wrapT = T.RepeatWrapping; beltT.repeat.set(4, 20); beltT.anisotropy = 4; const beltM = new T.Mesh(new T.PlaneGeometry(1.7, Z0 - Z1 + .3).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: beltT, roughness: .6, metalness: .3 })); beltM.position.set(0, BT, (Z0 + Z1) / 2 + .1); beltM.receiveShadow = true; S.add(beltM);
  const cmat = { m: grime(new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: .15 }), H.G, { k: 1.35, local: true }), s: mats.s, g: mats.g };
  const KINDS = TYPES.map((t, i) => { const P = boxParts(t), g = new T.Group(), inn = grp(g), W = [], tx = new T.MeshStandardMaterial({ map: stencil(i), transparent: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }); g.scale.set(...t.k); solid(P.base, inn, cmat);
    for (const [q, x, z, ry] of [['front', 0, CD / 2, 0], ['front', 0, -CD / 2, Math.PI], ['side', CW / 2, 0, Math.PI / 2], ['side', -CW / 2, 0, -Math.PI / 2]]) { const h = grp(inn, x, .02, z); h.rotation.order = 'YXZ'; h.rotation.y = ry; solid(P[q], h, cmat); if (q === 'front') { const d = new T.Mesh(new T.PlaneGeometry(1.62, .52), tx); d.position.set(0, (CH - LID) * .46, .05); d.receiveShadow = true; h.add(d); } W.push(h); }
    const lid = grp(inn, 0, CH - LID, 0); solid(P.lid, lid, cmat); const LA = [-.6, 0, .6].map(x => { const l = grp(inn, x, CH - LID + .05, CD / 2 + .06); solid(P.latch, l, cmat); return l; }); S.add(g); g.visible = false; return { g, inn, W, lid, LA }; });
  // 줄에 선 상자(닫힌 채): 종류마다 같은 물건을 하나씩만 두고 자리만 옮김
  const queue = [], Qn = 3; let qn = 0, turnN = 0, off0 = 0;
  for (let i = 0; i < Qn; i++) queue.push(KINDS.map(K => { const c = K.g.clone(true); c.visible = false; S.add(c); return c; }));
  const parts = []; let box0 = KINDS[0];
  const lineUp = () => { for (let i = 0; i < Qn; i++) { const z = W1 - .1 - i * GAP + off0, t = (turnN + 1 + i) % 4; queue[i].forEach((c, k) => { c.visible = i < qn && k === t && z > Z1 + .1; c.position.set(0, BT + .01, z); c.rotation.y = [.05, -.06, .03][(i + turnN) % 3]; }); if (parts[i]) { parts[i].visible = i >= qn && z > Z1 + .1; parts[i].position.z = z; } } beltT.offset.y = off0 * 2.4 + turnN * GAP * 2.4; };
  const shut = () => { for (const K of KINDS) { K.g.visible = false; K.inn.position.set(0, 0, 0); K.inn.rotation.set(0, 0, 0); K.W.forEach(w => { w.rotation.x = 0; }); K.lid.visible = true; K.lid.position.set(0, CH - LID, 0); K.lid.rotation.set(0, 0, 0); K.LA.forEach(l => { l.visible = true; l.rotation.x = 0; l.position.z = CD / 2 + .06; }); } };
  /** 다음 상자가 한 칸 나와 가공 받침에 섬 */
  async function ride(D) { turnN++; shut(); box0 = KINDS[turnN % 4]; box0.g.visible = true; playSfx('track_start', { vol: .3 }); const t0 = turnN; turnN--; await tween(D, k => { off0 = k * GAP; lineUp(); queue[0].forEach(c => { c.visible = false; }); box0.g.position.set(0, BT + .01, (W1 - .1) * (1 - k)); }, IO); turnN = t0; off0 = 0; qn = Math.max(0, qn - 1); lineUp(); playSfx('land', { vol: .4 }); }
  const pack = grp(S), face = cutFace(); solid(rawSteel(), pack, bm); S.add(face); pack.visible = face.visible = false;
  // 떠 있는 화면판: 푸른 도면과 막대
  const holo = (x, y, z, ry, w, h, sd) => { const c = document.createElement('canvas'); c.width = 512; c.height = 300; const g = c.getContext('2d'); g.strokeStyle = g.fillStyle = '#6fe6ff'; g.lineWidth = 2; g.strokeRect(6, 6, 500, 288); g.globalAlpha = .18; g.fillRect(6, 6, 500, 288); g.globalAlpha = .85; g.fillRect(22, 20, 130, 10); g.fillRect(22, 38, 80, 5); const X = sd % 2 ? 370 : 150; for (const q of [84, 62, 34]) { g.beginPath(); g.arc(X, 165, q, q * .05, q * .05 + 4.6); g.stroke(); } for (let i = 0; i < 12; i++) { const a = i * .5236; g.beginPath(); g.moveTo(X + Math.cos(a) * 90, 165 + Math.sin(a) * 90); g.lineTo(X + Math.cos(a) * 100, 165 + Math.sin(a) * 100); g.stroke(); } for (let i = 0; i < 9; i++) { const q = 30 + ((i * 37 + sd * 53) % 90); g.globalAlpha = .7; g.fillRect((sd % 2 ? 30 : 290) + i * 21, 262 - q, 12, q); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, color: 0x8cc8ff })); m.position.set(x, y, z); m.rotation.y = ry; S.add(m); return m; };
  const HOLO = [holo(-3.1, 3.05, -3.6, .6, 1.7, 1.0, 1), holo(3.2, 3.0, -4.9, -.6, 1.7, 1.0, 2), holo(-3.0, 2.9, -6.6, .5, 1.5, .9, 3)];
  // 튀는 조각
  const CN = 18, chip = kit(); chip.put('m', new T.ExtrudeGeometry(new T.Shape([[-.1, -.07], [.06, -.09], [.12, .02], [.03, .1], [-.08, .06]].map(p => new T.Vector2(...p))), { depth: .02, bevelEnabled: false }), 0x7c868a); const chips = new T.InstancedMesh(chip.geo().m, mats.m, CN), cs = Array.from({ length: CN }, () => ({ l: 0, p: V(), v: V(), r: new T.Euler(), w: V() })); chips.castShadow = true; chips.frustumCulled = false; S.add(chips); let ci = 0; const cm = new T.Matrix4(), cq = new T.Quaternion(), cz = V();
  const fling = (p, d) => { const c = cs[ci++ % CN]; c.l = 1.6; c.s = rr(.6, 1.5); c.p.copy(p); c.v.set(d * rr(1, 2.4), rr(1.5, 3.2), rr(.6, 2.2)); c.w.set(rr(-9, 9), rr(-9, 9), rr(-9, 9)); };

  // ── 빛: 자르는 불빛, 부품 위 조명, 꽃처럼 퍼지는 빛살, 바닥 고리와 물결, 용접 섬광, 김 ──
  const pt = (c, d) => { const l = new T.PointLight(c, 0, d, 1.7); S.add(l); return l; }, wL = pt(0xffb060, 5), wR = pt(0xa8dcff, 6), topL = pt(0xffffff, 9); topL.position.set(-.8, 3.4, 2.8);
  const rimL = new T.SpotLight(0xffffff, 0, 14, .6, .7, 1.6); rimL.position.set(1.2, 5, -4); rimL.target.position.set(0, 1.2, 0); S.add(rimL, rimL.target);
  Object.assign(U, { col: { value: new T.Color(WHITE) }, ray: { value: 0 }, leak: { value: 0 }, bow: { value: 0 }, ring: { value: .6 }, wr: { value: V(9, 9, 9) }, wa: { value: V() }, f0: { value: new T.Vector4(0, -9, 0, 0) }, f1: { value: new T.Vector4(0, -9, 0, 0) } });
  const HUE = 'vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}', PASS = 'varying vec2 v;varying float z;void main(){v=uv*2.-1.;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}';
  const rays = new T.Mesh(new T.PlaneGeometry(11, 11), H.fmat(PASS, `uniform float t,ray,bow;uniform vec3 col;varying vec2 v;varying float z;${HUE}float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.9)*4375.5),fract(sin((i+1.)*12.9)*4375.5),f);}
 void main(){float r=length(v),a=atan(v.y,v.x)/6.2832+.5,k=0.;for(int i=0;i<2;i++){float q=float(i),s=(q*2.-1.)*t*.018;float A=fract(a+s)*(18.+q*13.);k+=smoothstep(.5,1.,mix(n(A),n(0.),smoothstep(17.+q*13.,18.+q*13.,A)));}
 vec3 c=mix(col,mix(col,hue(a*2.+t*.06)*1.2,.62),bow);gl_FragColor=vec4(c*ray*(k*.5*pow(max(0.,1.-r),1.7)+.55*pow(max(0.,1.-r*1.5),2.6))*soft(z,.5),1.);}`)); rays.position.set(0, 1.9, -1.5); rays.frustumCulled = false; FX.add(rays);
  const floorFx = new T.Mesh(new T.PlaneGeometry(18, 18).rotateX(-Math.PI / 2), H.fmat(PASS, `uniform float t,ring,bow;uniform vec3 col,wr,wa;varying vec2 v;varying float z;${HUE}void main(){float r=length(v)*9.,a=atan(v.y,v.x)/6.2832;vec3 c=mix(col,hue(a+t*.12)*1.3,bow*.7);float e=exp(-abs(r-1.62)*46.)*1.6+exp(-abs(r-1.62)*7.)*.22;float w=0.;for(int i=0;i<3;i++){float d=r-wr[i];w+=wa[i]*(exp(-abs(d)*16.)*1.3+exp(min(d,0.)*2.2)*step(d,0.)*.22);}gl_FragColor=vec4(c*(e*ring+w)*clamp(soft(z-.12,.1),0.,1.),1.);}`, true, T.DoubleSide)); floorFx.position.y = TOP + .03; floorFx.frustumCulled = false; FX.add(floorFx);
  // 상자 틈으로 새는 빛: 가는 틈 + 위아래로 갈라지는 빛살
  const leak = new T.Mesh(new T.PlaneGeometry(5.4, 4.2), H.fmat(PASS, `uniform float t,leak;uniform vec3 col;varying vec2 v;varying float z;float n(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.9)*4375.5),fract(sin((i+1.)*12.9)*4375.5),f);}void main(){vec2 p=v*vec2(2.7,2.1);float w=1.-smoothstep(.75,1.08,abs(p.x)),s=exp(-abs(p.y)*26.)*w*2.4,a=p.x/(.35+abs(p.y)),r=smoothstep(.42,1.,n(a*9.+t*.9))*.7+smoothstep(.5,1.,n(a*17.-t*1.3))*.5;r*=exp(-abs(p.y)*1.15)*(1.-smoothstep(.7,1.9,abs(p.x)))*(1.-smoothstep(1.4,2.1,abs(p.y)))*(p.y>0.?1.:.45);gl_FragColor=vec4((col*(s+r*.8)+vec3(1.)*s*.35)*leak,1.);}`)); leak.frustumCulled = false; FX.add(leak);
  { const P = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = P.index; g.setAttribute('position', P.attributes.position); g.setAttribute('id', new T.InstancedBufferAttribute(new Float32Array([0, 1]), 1)); const m = new T.Mesh(g, H.fmat('attribute float id;uniform vec4 f0,f1;varying vec2 v;varying float z,k,q;void main(){vec4 f=id<.5?f0:f1;q=id;k=f.w;v=position.xy*2.;vec4 p=modelViewMatrix*vec4(f.xyz,1.);p.xy+=position.xy*1.7;z=-p.z;gl_Position=projectionMatrix*p;}', 'uniform float t;varying vec2 v;varying float z,k,q;void main(){float r=length(v),s=(atan(v.y,v.x)/6.2832+.5)*15.,i=floor(s),n=fract(sin(i*41.3+floor(t*24.)*17.7)*4375.85),L=.1+.7*n*n,y=smoothstep(.3*(1.-r/L),0.,abs(fract(s)-.5))*step(r,L)*(1.-r/L);vec3 c=q<.5?vec3(1.,.55,.2):vec3(.6,.85,1.);gl_FragColor=vec4((c*(pow(max(0.,1.-r),4.)*1.1+y)+vec3(1.)*exp(-r*r*150.)*2.6)*k*soft(z-.5,.5),1.);}')); m.frustumCulled = false; FX.add(m); }
  const FN = lite ? 16 : 30, puffA = new Float32Array(FN * 4), puffB = new Float32Array(FN * 4), puffC = new Float32Array(FN * 3), pg = new T.InstancedBufferGeometry(); let fi = 0;
  { const P = new T.PlaneGeometry(1, 1); pg.index = P.index; pg.setAttribute('position', P.attributes.position); pg.setAttribute('a', new T.InstancedBufferAttribute(puffA, 4)); pg.setAttribute('b', new T.InstancedBufferAttribute(puffB, 4)); pg.setAttribute('c', new T.InstancedBufferAttribute(puffC, 3)); puffB.fill(-99);
    const m = new T.Mesh(pg, H.fmat('attribute vec4 a,b;attribute vec3 c;uniform float t;varying vec2 v;varying vec3 q;varying float z;void main(){float k=(t-b.x)/b.y;v=position.xy*2.;q=vec3(k,b.z,b.w);if(k<0.||k>1.){gl_Position=vec4(9.);return;}float e=1.-exp(-k*3.);vec4 p=modelViewMatrix*vec4(a.xyz+c*e,1.);p.xy+=position.xy*a.w*(.35+e*1.1);z=-p.z;gl_Position=projectionMatrix*p;}',
      'uniform float t;uniform vec3 col;varying vec2 v;varying vec3 q;varying float z;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.28+n(p*4.3+9.)*.22;}void main(){float r=length(v);if(r>1.)discard;vec2 p=v*1.6+q.z;float f=fb(p+vec2(0.,-t*.3)+fb(p*1.3)*.9),a=smoothstep(.3,.75,f+(1.-r)*.5-.18)*(1.-smoothstep(.5,1.,r));a*=smoothstep(0.,.1,q.x)*pow(1.-q.x,1.4)*q.y*soft(z,.5);gl_FragColor=vec4(mix(vec3(.30,.36,.39),vec3(.74,.80,.82),smoothstep(.3,.8,f)+v.y*.2)*mix(vec3(1.),col,.35),a);}', false)); m.frustumCulled = false; FX.add(m); }
  let clock = 0; const puff = (x, y, z, vx, vy, vz, s, life, al) => { if (calm) return; const i = fi++ % FN; puffA.set([x, y, z, s], i * 4); puffB.set([clock, life, al, rnd() * 50], i * 4); puffC.set([vx, vy, vz], i * 3); for (const k of 'abc') pg.attributes[k].needsUpdate = true; };
  const steam = (k = 1) => { for (let i = 0; i < 6; i++) { const a = (i + .5) * Math.PI / 3, x = Math.sin(a), z = Math.cos(a); puff(x * 1.5, BT + .1, z * 1.5, -x * 1.5, 1.1 * k, -z * 1.5, 1.5 * k, 1.5, .8); if (!lite) puff(x * 1.6, BT, z * 1.6, x * .7, .8, z * .7, 1.3, 1.9, .5); } };

  // 불똥: 앞쪽 큰 것은 여기서, 뒤쪽 용접 문틀은 격납고 것
  const SP = makeSparks(T, { n: lite ? 180 : 420, gain: 2.2, tail: .075, rim: .5, floor: .03 }); S.add(SP.mesh); const sv = V();
  const sparks = (n, p, dx, sp = 3, o = {}) => { if (calm) return; for (let i = lite ? n * .5 : n; i > rnd(); i--) { const a = rnd() * 6.283, big = rnd() < .25, u = sp * (big ? rr(.7, 1.3) : rr(.15, .7)); sv.set(Math.cos(a) * u * .6 + dx * u, rr(-.2, .9) * u + (o.up || 0), Math.sin(a) * u * .5 + u * .3); SP.emit(p, sv, { life: big ? rr(.5, 1) : rr(.2, .6), w: big ? .009 : .006, g: o.g ?? 6 }); } };
  // 이음매: 용접한 자국이 식어 사라짐
  const BN = 22, beads = new T.InstancedMesh(new T.SphereGeometry(.026, 8, 6), new T.MeshBasicMaterial(), BN), bh = new Float32Array(BN); beads.frustumCulled = false; beads.visible = false; const bc = new T.Color(); let bi = 0;

  // ── 시간 ── 건너뛰기는 시간을 30배로. 움직임 줄이기면 바로 끝으로
  let speed = 1, now = 0, shakeA = 0, held = null, busy = false, off = false, spin = 0, light = 1, hot = 0, rain = 0, sawV = 0, here = false; const tw = [], HOME = { x: 2.1, y: 2.75, d: 6.9, lx: -.15, ly: 1.4 }, C = { ...HOME };
  const IO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, IN = x => x * x * x, OUT = x => 1 - Math.pow(1 - x, 3), BACK = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
  const tween = (D, f, e = x => x) => new Promise(r => tw.push({ a: now, T: calm ? .01 : D, f, e, r })), wait = D => tween(D, () => {}), shake = a => { if (!calm) shakeA = Math.max(shakeA, a); }, playSfx = (n, o = {}) => speed > 4 ? () => {} : sound(n, o);
  const armTo = (a, P, D, dip = a.dip) => { const f = a.cur.clone(); return tween(D, k => aim(a, f.clone().lerp(P, k), dip), IO); }, shot = (to, D, e = IO) => { const f = { ...C }; return tween(D, k => { for (const q in to) C[q] = f[q] + (to[q] - f[q]) * k; }, e); };
  const jolt = (K, a) => { K.inn.position.x = (rnd() - .5) * a; K.inn.rotation.z = (rnd() - .5) * a * .6; };
  const waves = []; let wi = 0; const wave = (to = 7, D = .8) => { if (!calm) waves.push({ i: wi++ % 3, t: 0, to, D }); };
  const LT = []; S.traverse(o => { if (o.isLight && ![wL, wR, topL, rimL].includes(o) && !H.weld.some(w => w.light === o)) LT.push([o, o.intensity]); });
  const dim = k => { light = k; for (const [l, v] of LT) l.intensity = v * k; H.glow.color.setScalar(2.3 * Math.max(.04, k)); FX.children[0].visible = FX.children[1].visible = k > .5; for (const w of H.weld) { if (k < .5) { w.on = -1; w.rest = 1e9; } else if (w.rest > 99) w.rest = null; } };
  const paint = c => { U.col.value.set(c); topL.color.set(c); rimL.color.set(c); tint(c); };
  const cutH = y => { cutRaw.constant = y; cutPart.constant = -y; HU.y.value = y; }, whole = () => { cutPart.constant = 99; };   // 자르는 높이: 위는 부품, 아래는 아직 소재

  const drop = () => { if (!held) return; S.remove(held); held.traverse(o => { if (o.isMesh && o !== beads) o.material.dispose(); }); held = null; beads.visible = false; };
  const calmDown = () => { U.ray.value = U.bow.value = U.leak.value = 0; U.ring.value = .6; topL.intensity = rimL.intensity = 0; rain = 0; dim(1); paint(WHITE); };
  /** n = 남은 상자 수. 하나는 받침 위에, 나머지는 줄에 */
  function idle(n = 0) { drop(); shut(); here = n > 0; box0.g.visible = here; box0.g.position.set(0, BT + .01, 0); qn = Math.max(0, n - 1); off0 = 0; lineUp(); pack.visible = face.visible = false; cutH(-9); whole(); hot = 0; for (const a of ARMS) aim(a, a.home); calmDown(); Object.assign(C, HOME); }

  /** 깎는 두 팔: 왼쪽 톱은 앞 모서리를 오가고, 오른쪽 불꽃은 반대로 */
  function carve(y, W, D) { const s = Math.sin(now * 6.4), l = V(-W * (.42 - Math.max(0, s) * .3), y, D * .5 + .03 - Math.max(0, -s) * D * .5), r = V(W * (.42 - Math.max(0, -s) * .3), y, D * .5 + .03 - Math.max(0, s) * D * .5); aim(AL, l, -.2); aim(AR, r, -.45); U.f0.value.set(l.x, y, l.z + .05, .13 + rnd() * .08); U.f1.value.set(r.x, y, r.z + .05, .16 + rnd() * .1); wL.position.set(l.x - .5, y + .5, l.z + .8); wR.position.set(r.x + .5, y + .5, r.z + .8); wL.intensity = 1.6 + rnd() * 1.2; wR.intensity = 1.4 + rnd() * 1.4; return [l, r]; }
  const dark = () => { U.f0.value.w = U.f1.value.w = 0; wL.intensity = wR.intensity = 0; };
  const ray = new T.Raycaster(); function surf(x, y) { ray.set(V(x, y, 6), V(0, 0, -1)); const h = ray.intersectObject(held, true).find(h => h.object !== beads); return h ? h.point : null; }

  const LV = ['#dfeaf2', '#5fe0d0', '#6fb8ff', '#ffc44d'];   // 걸쇠가 풀릴 때마다 한 단계씩 올라가는 빛
  /** 부품을 받침 위에 세움. 가로·깊이·높이를 돌려줌 */
  function mount(obj) { let W = 1.5, D = .9, HT = .72; if (obj) { held = new T.Group(); held.add(obj); const b = new T.Box3().setFromObject(held), s = b.getSize(V()), c = b.getCenter(V()), k = Math.min(2.35 / Math.max(s.x, s.z, .01), 1.9 / Math.max(s.y, .01)); obj.position.sub(V(c.x, b.min.y, c.z)); held.scale.setScalar(k);
        held.traverse(o => { if (!o.isMesh) return; const m = o.material = o.material.clone(); o.castShadow = o.receiveShadow = !/^glow_/.test(m.name); if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = .7; m.color.multiplyScalar(1.55); m.roughness = Math.max(.45, m.roughness); if (/^glow_/.test(m.name)) m.emissiveIntensity = 1.1; heated(m, false); } m.clippingPlanes = [cutPart]; m.clipShadows = true; });
        held.position.y = TOP + .04; held.rotation.y = -.5; LK.warm(S, cam, { bots: [held], clip: [cutPart], only: true }).catch(() => {}); S.add(held); const w = s.x * k, d = s.z * k, q = Math.cos(.5), z = Math.sin(.5); W = w * q + d * z + .12; D = w * z + d * q + .12; HT = s.y * k + .08; } return [W, D, HT]; }
  /** 불이 낮아졌다가 품질만큼 터짐. 걸작은 카메라가 아래에서 돌아 올라가며 따로 비춤 */
  async function burst(power, color, fast, stops, shown = () => {}) {
      // 6) 뜸: 불이 낮아지고 김이 차오름
      say('출고', .92); if (!fast) playSfx('hydraulic_1', { vol: .6 }); playSfx('asm_hiss', { vol: .8 }); for (const a of ARMS) armTo(a, a.home.clone().add(V(Math.sign(a.o.x) * .6, .2, -.4)), .35); steam(1.1); shot({ x: .35, d: 5.9, y: 1.7, lx: 0, ly: 1.6 }, .3); const L0 = light; if (power) tween(.28, k => dim(L0 + ([1, .7, .4, .1][power] - L0) * k)); if (power > 1 && !fast) playSfx('ai_core_heartbeat', { vol: .8 }); await wait(fast ? .22 : .38 + power * .12);
      // 7) 터짐
      shown(); say('출고', 1); paint(color); pop(power); playSfx('asm_lock_two', { vol: .7 }); playSfx(['jingle_gacha_low', 'jingle_gacha_low', 'jingle_gacha_mid', 'jingle_gacha_high'][power], { vol: .75, rate: power ? 1 : .92 }); playSfx(['ult_impact_3', 'ult_impact_3', 'ult_impact_1', 'ult_impact_2'][power], { vol: .25 + power * .2 }); if (power === 2) playSfx('gacha_rare', { vol: .6 }); if (power > 2) { playSfx('ult_braam', { vol: .75 }); playSfx('gacha_legend', { vol: .7 }); playSfx('explosion_large_1', { vol: .45 }); }
      flash([.25, .45, .75, 1][power], [260, 380, 560, 950][power]); shake([.03, .07, .15, .3][power]); topL.position.set(-.8, 3.4, 2.8); for (let i = 0; i < [1, 2, 3, 3][power]; i++) wait(i * .14).then(() => wave([5, 7, 9, 13][power], .8 + power * .15)); steam([.35, .4, .45, .5][power]); sparks([24, 70, 140, 260][power], V(0, TOP + .5, .4), 0, 4 + power * 1.3, { up: 2 + power * .6 });
      if (power > 1) wait(.32).then(() => { sparks(80 * (power - 1), V(-1.7, BT, .3), .2, 3.4, { up: 5.5 }); sparks(80 * (power - 1), V(1.7, BT, .3), -.2, 3.4, { up: 5.5 }); }); if (power === 3) { rain = 80; wait(.75).then(() => { playSfx('ult_shockwave', { vol: .5 }); wave(13, 1.1); sparks(140, V(0, TOP + 1.2, .4), 0, 6, { up: 2 }); }); wait(2).then(() => { if (held && !busy) rain = 8; }); }
      const R1 = [.14, .34, .75, 1.35][power], g1 = [.8, 1.3, 2, 3][power], l1 = [11, 14, 19, 28][power], d1 = [1, .8, .6, .4][power]; tween(.4, k => { U.ray.value = R1 * (k + Math.sin(k * Math.PI) * .9); U.bow.value = power > 2 ? k * .55 : 0; U.ring.value = .6 + (g1 - .6) * k; topL.intensity = l1 * (k + Math.sin(k * Math.PI) * .8); rimL.intensity = (40 + power * 50) * k; dim(Math.max(light, d1 * k)); }, OUT); tween(1, k => { hot = 1 - k; });
      if (power === 3) { Object.assign(C, { x: -1.5, y: 1.0, d: 3.9, lx: 0, ly: 1.75 }); shot({ x: .6, y: 2.0, d: 5.1, ly: 1.75 }, 1.9, OUT); } else { C.d = 4.4 - power * .15; shot({ x: .5, y: 1.95, d: 5.1, lx: 0, ly: 1.72 }, .7, OUT); }
      for (const s of stops) s(); await tween(power === 3 ? 1.5 : .6, k => { if (held) { held.position.y = TOP + .04 + Math.min(1.12, k * (power === 3 ? 1.6 : 1)) * .3; held.rotation.y = -.5 + (k - 1) * (power + 1) * 1.6; } }, power === 3 ? OUT : BACK); spin = 1;
  }
  const reset = stops => { for (const s of stops) s(); U.leak.value = 0; dark(); sawV = 0; busy = false; speed = 1; pack.visible = face.visible = chipM.visible = false; box0.g.visible = false; whole(); if (light < .1) dim(1); };
  /** 초기화 칩 모양. 상자에서 나온 칩과 끼우는 칩이 같은 물건 */
  const chipM = chipModel(); chipM.scale.setScalar(.45); chipM.visible = false; S.add(chipM);
  /** 초기화 칩 n개를 하나씩 끼워 품질을 다시 정함. 끼울 때마다 빛과 소리가 올라감 */
  async function tune(model, power, color, n) {
    busy = true; speed = 1; const stops = []; try {
      const obj = await Promise.resolve(model).catch(() => null), s0 = playSfx('asm_factory_loop', { vol: .3, loop: true }); stops.push(s0); spin = 0; const q = qn + (here ? 1 : 0); drop(); shut(); here = false; qn = q; lineUp(); calmDown(); HU.c.value.set(.4, .9, 1); const [W, D, HT] = mount(obj); whole(); HU.y.value = TOP; topL.position.set(0, TOP + 1.6, 2.4);
      Object.assign(C, { x: -.9, y: 2.2, d: 5.6, lx: 0, ly: 1.5 }); shot({ x: .7, d: 4.7, y: 1.95, ly: 1.4 }, .5 + n * .42); chipM.visible = true; if (held) held.updateMatrixWorld(true);
      for (let i = 0; i < n; i++) { const x = ((i % 2) * 2 - 1) * W * .13, y = TOP + HT * (.35 + (i % 3) * .16), hit = held ? surf(x, y) || V(x, y, D * .4) : V(x, y, .3), a = i % 2 ? AR : AL, from = V(x * 6, y + .7, 1.9); say(`초기화 칩 ${i + 1}개째`, (i + 1) / (n + 1)); chipM.scale.setScalar(.8); armTo(a, hit.clone().add(V((i % 2 ? 1 : -1) * .7, .7, .2)), .26);
        hit.z = Math.max(hit.z, D * .3) + .06; const near = V(hit.x * 1.3, hit.y + .05, Math.max(hit.z, D * .5) + .8); await tween(.24, k => { chipM.position.lerpVectors(from, near, k); chipM.position.y -= .37; chipM.rotation.set(0, (1 - k) * (i % 2 ? -1.3 : 1.3), 0); }, OUT); await tween(.14, k => { const z = .8 - k * .36; chipM.scale.setScalar(z); chipM.position.lerpVectors(near, hit, k); chipM.position.y -= z * .46; }, k => k * k);   // 앞에서 한 번 보이고 눌러 박힘
        playSfx('supply_latch', { vol: .8, rate: .85 + i * .12 }); playSfx('ult_ready', { vol: .3, rate: .8 + i * .15 }); const up = Math.min(i, 2); paint(LV[up]); wave(3 + i, .5); shake(.03 + i * .015); sparks(20 + i * 12, hit, 0, 3 + i * .4); const r0 = U.ring.value, l0 = topL.intensity; hot = .12 + i * .07; await tween(.12, k => { U.ring.value = r0 + .3 * k; topL.intensity = l0 + 3 * k; }); }
      chipM.visible = false; for (const a of ARMS) armTo(a, a.home, .3); if (power === 3) { playSfx('ai_power_down', { vol: .8 }); playSfx('ult_riser', { vol: .5 }); }
      await tween(power === 3 ? 1 : .5, k => { if (held) held.position.x = (rnd() - .5) * .03 * k; hot = .4 + k * .25; }); if (held) held.position.x = 0; await burst(power, color, false, stops);
    } finally { if (held) held.position.x = 0; reset(stops); }
  }
  async function make(model, power, color, { fast = false, n = 0, cut: mill = true } = {}) {
    busy = true; speed = 1; const stops = [], loop = (nm, o) => { const s = playSfx(nm, { ...o, loop: true }); stops.push(s); return s; }; HU.c.value.set(...[[1, .5, .16], [1, .5, .16], [.75, .7, .8], [1, .72, .2]][power]);
    try {
      const src = Promise.resolve(model).catch(() => null); loop('asm_factory_loop', { vol: .3 }); spin = 0;
      // 1) 들어옴: 받침이 비었으면 줄에서 한 칸
      if (!here) { drop(); calmDown(); say('상자 투입', .05); if (!fast) Object.assign(C, { x: 1.5, y: 2.2, d: 4.6, lx: 0, ly: 1.2 }); shot(HOME, fast ? .45 : .8, OUT); for (const a of ARMS) armTo(a, a.home, .3); qn = Math.max(qn, 1); await ride(fast ? .42 : .75); shake(.05); sparks(8, V(0, BT, .6), 0, 2); }
      here = false; qn = n; lineUp(); const K = box0, kh = K.g.scale.y, seam = BT + (CH - LID) * kh; leak.position.set(0, seam, CD / 2 * K.g.scale.z + .08); topL.position.set(0, seam + .3, 1.4);
      // 2) 걸쇠 셋: 풀릴 때마다 빛이 한 단계씩, 품질까지만 올라감
      say('봉인 해제', .15); shot({ x: .7, y: 2.0, d: 4.7, lx: 0, ly: 1.25 }, fast ? .5 : .9); await wait(fast ? .12 : .3); let level = 0;
      for (let i = 0; i < 3; i++) {
        const l = K.LA[[0, 2, 1][i]], up = Math.min(i, power, 2), rise = up > level; level = up; playSfx('supply_latch', { vol: .8, rate: .9 + i * .1 }); playSfx('asm_bolt', { vol: .5 }); if (rise) playSfx('ult_ready', { vol: .35, rate: .9 + up * .2 }); paint(LV[up]); sparks(rise ? 16 : 7, V(l.position.x * K.g.scale.x, seam, CD / 2 + .1), 0, 2.4); if (rise) wave(3 + up * 2, .5); shake(.02 + up * .02);
        tween(.16, k => { l.rotation.x = -k * 2.3; }, BACK); const a = U.leak.value, b = .35 + i * .3 + up * .5; await tween(fast ? .16 : .3 + i * .05, k => { U.leak.value = a + (b - a) * Math.min(1, k * 3); topL.intensity = U.leak.value * 7; K.lid.position.y = CH - LID + (i + Math.min(1, k * 3)) * .014; jolt(K, (1 - k) * (.02 + up * .02)); });
      }
      const heart = fast ? .2 : .45 + power * .12; if (power === 3) {   // 걸작: 불이 모두 나가고 경보, 그 뒤 금빛
        playSfx('ai_power_down', { vol: .9 }); playSfx('base_klaxon', { vol: .5 }); dim(.05); say('출력 한계 초과', .3); paint('#ff2a18'); shot({ x: .3, y: 1.7, d: 4.1, ly: 1.2 }, 1.2);
        await tween(1.25, k => { const q = Math.pow(Math.abs(Math.sin(k * Math.PI * 3)), 2); U.leak.value = .3 + q * .8; topL.intensity = 2 + 22 * q; U.ring.value = .4 + q * 1.6; jolt(K, .02 + k * .05); K.lid.position.y = CH - LID + .042 + q * .03; });
        playSfx('ult_impact_2', { vol: .8 }); playSfx('ai_power_up', { vol: .7 }); flash(.7, 500); paint(color); dim(.5); wave(8, .8); shake(.12);
      } else playSfx('ult_charge', { vol: .25 + power * .15 });
      say('개방', .35); const q0 = U.leak.value; await tween(heart, k => { U.leak.value = q0 + k * k * (.8 + power * .7); topL.intensity = U.leak.value * 8; jolt(K, .015 + k * k * (.03 + power * .02)); K.lid.position.y = CH - LID + .05 + k * k * .06; });
      // 3) 열림: 뚜껑이 날아가고 네 벽이 넘어감
      playSfx('explosion_small_1', { vol: .5 + power * .1 }); playSfx('part_break', { vol: .6 }); flash(.35 + power * .12, 320); shake(.1 + power * .04); wave(5 + power * 2, .7); sparks(40 + power * 25, V(0, seam, .3), 0, 4 + power, { up: 2 }); steam(.8); K.LA.forEach(l => { l.visible = false; }); jolt(K, 0); const f0 = K.lid.position.y, lk = U.leak.value;
      tween(.75, k => { K.lid.position.set(-.8 * k, f0 + 6 * k * (1.25 - k * .5), -1.8 * k); K.lid.rotation.set(-k * 4.4, k, k * 1.6); if (k >= 1) K.lid.visible = false; }); tween(.34, k => { K.W.forEach(w => { w.rotation.x = k * 1.5; }); }, x => x < .72 ? Math.pow(x / .72, 2) : 1 - Math.sin((x - .72) / .28 * Math.PI) * .09).then(() => playSfx('land', { vol: .6 })); tween(.3, k => { U.leak.value = lk * (1 - k); });
      const obj = await src; const [W, D, HT] = mount(obj), TL = topL.intensity, P0 = topL.position.clone(); if (!fast) tween(.3, k => { topL.intensity = TL + (2.5 - TL) * k; topL.position.lerpVectors(P0, V(-.8, 3.4, 2.8), k); });
      const y0 = TOP + .04;
      if (!fast) { const g0 = K.g.position.y; wait(.45).then(() => tween(.4, k => { K.g.position.y = g0 - k * .16; if (k >= 1) K.g.visible = false; })); }   // 넘어진 벽은 받침 속으로 내려감
      if (!mill && !fast) {
        // 칩: 깎지 않고 상자 바닥에서 그대로 들어 올림
        whole(); say('회수', .6); playSfx('servo_2', { vol: .5 }); armTo(AL, V(-W * .75, TOP + .7, D * .5), .5, -.2); armTo(AR, V(W * .75, TOP + .7, D * .5), .5, -.45); shot({ x: -.7, d: 5.2, y: 2.1, lx: 0, ly: 1.45 }, .9);
        await tween(.75, k => { if (held) held.position.y = TOP + .04 - HT * .9 * (1 - k); }, OUT);
      } else if (!fast) {
        // 4) 깎기: 통짜 강철이 올라오고, 위에서 아래로 깎아 내려가며 안의 부품이 드러남
        cutH(TOP + HT); pack.visible = true; pack.scale.set(W, HT, D); face.scale.set(W, 1, D); playSfx('servo_2', { vol: .5 }); shot({ x: -1.0, d: 6.3, y: 2.7, lx: 0, ly: 1.5 }, .75);
        armTo(AL, V(-W * .5, TOP + HT + .25, D * .5), .42, -.2); armTo(AR, V(W * .5, TOP + HT + .25, D * .5), .42, -.45); await tween(.42, k => { pack.position.y = TOP - HT * (1 - k); }, OUT);
        say('절삭', .5); hot = .7; sawV = 1; const cut = [loop('asm_weld', { vol: .45 }), loop('rot_fire_loop', { vol: .1, rate: 1.4 })]; let last = 0; face.visible = true;
        await tween(1.05 + power * .12, k => { const y = TOP + (1 - k) * HT, [l, r] = carve(y, W, D); cutH(y); face.position.y = y - .004; say('절삭', .5 + k * .25); sparks(5 + power, l, -.8, 4.2); sparks(3, r, .7, 3); if (k - last > .09) { last = k; fling(rnd() < .5 ? l : r, rnd() < .5 ? -1 : 1); if (!lite) puff(l.x, y + .1, l.z, -.3, .7, .3, .7, 1, .3); } });
        pack.visible = face.visible = false; whole(); cut.forEach(s => s()); dark(); sawV = 0;
        // 5) 용접: 겉면을 따라 이음매
        say('용접', .78); armTo(AL, AL.home, .4); const seams = []; if (held && !calm) { held.updateMatrixWorld(true); const m = 7; for (const [x0, a0, x1, a1] of [[.08, .3, .3, .42], [-.28, .62, -.02, .56]].slice(0, power > 1 ? 2 : 1)) { const L = []; for (let i = 0; i < m; i++) { const p = surf((x0 + (x1 - x0) * i / (m - 1)) * W, TOP + (a0 + (a1 - a0) * i / (m - 1)) * HT); if (p) L.push(p); } if (L.length > 2) seams.push(L); } }
        if (held) { held.add(beads); beads.visible = true; bh.fill(0); bi = 0; } shot({ x: .9, d: 5.6, y: 2.1, ly: 1.55 }, .6); const arc = loop('asm_weld', { vol: .6, rate: 1.25 });
        for (const L of seams) { await armTo(AR, L[0].clone().add(V(.02, .01, .04)), .14, -.55); let j = -1; await tween(.34, k => { const f = k * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), p = L[i].clone().lerp(L[i + 1], f - i); aim(AR, p.clone().add(V(.01, .01, .02)), -.55); U.f1.value.set(p.x, p.y, p.z + .06, .5 + rnd() * .3); wR.position.set(p.x, p.y + .1, p.z + .5); wR.intensity = 5 + rnd() * 5; sparks(4, p, .3, 3, { up: .6 }); const q = Math.floor(k * 9.99); if (q !== j) { j = q; const e = bi++ % BN; bh[e] = 1; beads.setMatrixAt(e, cm.makeTranslation(held.worldToLocal(p.clone()))); beads.instanceMatrix.needsUpdate = true; } }); dark(); }
        arc(); dark();
      } else { whole(); hot = 1; HU.y.value = TOP; HU.a.value = 1; }
      await burst(power, color, fast, stops, () => { K.g.visible = false; });
    } finally { reset(stops); }
  }

  // ── 선반과 줄에 놓이는 실제 부품: 화면이 뜬 뒤에 하나씩 채움. 줄에서 상자가 없는 칸에 보임 ──
  let sn = 0;
  function stock(obj) {
    const b = new T.Box3().setFromObject(obj), s = b.getSize(V()), c = b.getCenter(V()), i = sn++; obj.traverse(o => { if (!o.isMesh) return; const m = o.material = o.material.clone(); if (m.isMeshStandardMaterial) { m.envMap = env; m.envMapIntensity = .6; m.color.multiplyScalar(1.35); m.roughness = Math.max(.5, m.roughness); } });
    const put = (p, k, ry) => { const g = new T.Group(), q = obj.clone(true); q.position.sub(V(c.x, b.min.y, c.z)); g.add(q); g.scale.setScalar(k); g.rotation.y = ry; g.position.copy(p); S.add(g); return g; };
    if (i < Qn) { parts[i] = put(V(0, BT + .02, 0), Math.min(1.5 / Math.max(s.x, s.z), 1.0 / s.y), .4); lineUp(); } if (!lite) put(V(SHELF.x + (i % 2 ? .42 : -.42), SHELF.y[i / 2 | 0] + .04, SHELF.z + .04), Math.min(.78 / Math.max(s.x, s.z), .56 / s.y), .7);
  }
  let last = performance.now(), slow = 0, cnt = 0;
  function step(rd) {
    now += rd * speed; clock += rd; for (let i = tw.length - 1; i >= 0; i--) { const w = tw[i], k = w.T ? Math.min(1, (now - w.a) / w.T) : 1; w.f(w.e(k)); if (k >= 1) { tw.splice(i, 1); w.r(); } }
    H.tick(rd, clock); SP.tick(rd); U.wa.value.set(0, 0, 0); for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i], k = (w.t += rd) / w.D; if (k >= 1) { waves.splice(i, 1); continue; } U.wr.value.setComponent(w.i, 1 + OUT(k) * w.to); U.wa.value.setComponent(w.i, 1 - k); }
    HU.a.value += (hot - HU.a.value) * Math.min(1, rd * 9 * Math.max(1, speed / 8)); if (AL.bl) AL.bl.rotation.x += sawV * rd * 40; HOLO.forEach((h, i) => { h.material.opacity = (light < .3 ? .15 : .62) + (calm ? 0 : Math.sin(clock * (1.1 + i * .3)) * .1); });
    if (!calm) LINE.forEach((a, i) => { const s = clock * (1.1 + i * .17) + i * 2, up = Math.sin(clock * .31 + i * 1.9) > .72 || off0 > 0 ? .5 : 0; a.up = (a.up || 0) + (up - (a.up || 0)) * Math.min(1, rd * 4); aim(a, V(a.home.x + Math.sin(s) * .22, a.home.y + a.up + Math.sin(s * 1.7) * .04, a.home.z + Math.cos(s * .8) * .22)); if (a.bl) a.bl.rotation.x += rd * 22; });
    if (rain) for (let n = rain * rd * (lite ? .5 : 1) + rnd() * .5; n > .5; n--) { sv.set(rr(-.2, .2), rr(-1.5, 0), rr(-.2, .2)); SP.emit(V(rr(-4, 4), 5.2, rr(-2.5, 1)), sv, { life: rr(.9, 1.7), w: .007, g: 4 }); }
    let any = false; for (const c of cs) { if (c.l <= 0) continue; any = true; c.l -= rd; c.v.y -= 9 * rd; c.p.addScaledVector(c.v, rd); if (c.p.y < .06) { c.p.y = .06; c.v.y *= -.3; c.v.x *= .6; c.v.z *= .6; c.w.multiplyScalar(.5); } c.r.x += c.w.x * rd; c.r.y += c.w.y * rd; c.r.z += c.w.z * rd; } if (any || !step.on) { step.on = 1; cs.forEach((c, i) => chips.setMatrixAt(i, cm.compose(c.p, cq.setFromEuler(c.r), cz.setScalar(c.l > 0 ? c.s * Math.min(1, c.l * 3) : 0)))); chips.instanceMatrix.needsUpdate = true; } chips.visible = any;
    if (beads.visible) { let on = 0; for (let i = 0; i < BN; i++) { bh[i] = Math.max(0, bh[i] - rd * .75); if (bh[i] > 0) on = 1; const h = bh[i]; beads.setColorAt(i, bc.setRGB(3 * h * h + .2 * h, 1.6 * h * h * h, .8 * h * h * h * h)); if (h <= 0) beads.setMatrixAt(i, cm.makeScale(0, 0, 0)); } beads.instanceColor.needsUpdate = beads.instanceMatrix.needsUpdate = true; if (!on && !busy) beads.visible = false; }
    if (held && !busy && !calm) held.rotation.y += rd * .5 * spin;
    if (!busy && !calm) ARMS.forEach((a, i) => { const s = clock * (.5 + i * .13) + i * 2; aim(a, V(a.home.x + Math.sin(s) * .1, a.home.y + Math.sin(s * 1.3) * .07 + (held ? .25 : 0), a.home.z + Math.cos(s) * .08)); }); pose();
    shakeA *= Math.pow(.015, rd); const j = () => (rnd() - .5) * shakeA; cam.position.set(C.x + (calm ? 0 : Math.sin(clock * .2) * .1) + j(), C.y + j(), C.d); cam.lookAt(C.lx + j() * .5, C.ly, -.3);
  }
  const draw = () => LK.render(S, FX, cam, U);
  const loop = t => { if (off) return; requestAnimationFrame(loop); const ms = t - last; last = t; if (document.hidden) return; step(Math.min(.1, ms / 1000)); draw(); if (++cnt > 30) { slow += ((ms > 24 ? 1 : 0) - slow) * .03; if (slow > .7 && scale > .7) { scale = Math.max(.7, scale * .8); slow = 0; cnt = 0; size(); } } };   // 느리면 해상도를 낮춤(로비와 같은 방식)
  new ResizeObserver(size).observe(canvas); size(); idle(1); pack.visible = face.visible = beads.visible = true; S.add(beads);
  const ready = (async () => { step(.001); await LK.warm(S, cam, { fx: FX, clip: [cutRaw] }).catch(() => {}); S.remove(beads); pack.visible = face.visible = false; for (let i = 0; i < 60; i++) H.tick(1 / 30, clock += 1 / 30); step(1 / 60); draw(); last = performance.now(); requestAnimationFrame(loop); })();
  return { make, tune, chip: chipModel, idle, step, draw, stock, ready, cam, C, U, ren, skip() { if (busy) speed = 30; }, get busy() { return busy; }, stop(v) { const was = off; off = v; if (was && !v) { last = performance.now(); requestAnimationFrame(loop); } } };
}
