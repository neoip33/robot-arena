/* 로비 기체의 지난 전투 흔적(3탄, 2026-12-25): 깎인 만큼 그을음과 긁힌 자국, 부서진 부품은 까맣게 타고 빛이 꺼짐, 연기와 용접 불꽃.
   겉모습 전용. 다음 출격은 온전하게 시작하므로 로비에는 '수리 중'이라고 함께 적음
     const s = scarLook(bot, { legs, body, head, weps })   // 값은 남은 내구도 0~1
     s.tick(dt, H, still)   // H = lobby-hangar.js */
import * as T from 'three';

const NOISE = `varying vec3 vSc;uniform float uSc;float sh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
float sn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sh(i),sh(i+vec3(1,0,0)),f.x),mix(sh(i+vec3(0,1,0)),sh(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh(i+vec3(0,0,1)),sh(i+vec3(1,0,1)),f.x),mix(sh(i+vec3(0,1,1)),sh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n`;
/* 무늬 자리는 만들 때의 자세로 고정(턴테이블이 돌아도 자국이 미끄러지지 않게) */
function burn(o, hurt) {
  const m = o.material, dead = hurt >= 1; if (/^glow_/.test(m.name)) { if (dead) { m.emissiveIntensity = 0; m.color.multiplyScalar(.12); } else m.emissiveIntensity *= 1 - hurt * .6; return; }
  const u = { uSc: { value: dead ? 1.25 : hurt }, uAt: { value: o.matrixWorld.clone() } }; m.roughness = Math.min(1, m.roughness + hurt * .3);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'varying vec3 vSc;uniform mat4 uAt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSc=(uAt*vec4(position,1.)).xyz;');
    s.fragmentShader = NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
 {float a=sn(vSc*2.3)*.55+sn(vSc*5.1+7.)*.3+sn(vSc*12.)*.15,k=smoothstep(.72-uSc*.62,.80-uSc*.55,a);   // 그을음: 다칠수록 넓게
  float l=smoothstep(.965-uSc*.05,.99,sn(vec3(vSc.x*4.+vSc.y*3.,vSc.y*26.-vSc.x*14.,vSc.z*5.)));             // 긁혀 드러난 쇠
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.10+vec3(.012,.010,.009),k*.93);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.40,.37),l*(1.-k)*.8);}`);
  };
  m.customProgramCacheKey = () => 'scar'; m.needsUpdate = true;
}

export function scarLook(b, v) {
  b.root.updateMatrixWorld(true); const bad = [];
  const at = (g, x) => { if (!g || x >= .97) return; g.traverse(o => { if (o.isMesh) burn(o, 1 - x); }); if (x < .6) { const c = new T.Box3().setFromObject(g).getCenter(new T.Vector3()); bad.push({ g, p: g.worldToLocal(c), x }); } };
  at(b.part.body, v.body); at(b.part.legs, v.legs); at(b.part.head, v.head); v.weps.forEach((x, i) => at(b.part.weps[i], x)); bad.sort((p, q) => p.x - q.x);
  if (v.body <= 0) { b.torso.rotation.x = .09; b.neck.rotation.x = .3; }   // 완전히 부서졌던 기체는 고개를 떨굼
  const p = new T.Vector3(), OFF = new T.Vector3(0, -9, 0); let t = 1.2, on = 0, w = null;
  return { tick(dt, H, still) {
    for (let i = 0; i < 2; i++) { const s = bad[i]; if (!s || s.x > .25) { H.smoke(i, OFF, 0); continue; } H.smoke(i, s.g.localToWorld(p.copy(s.p)).setY(p.y + .25), .62); }
    if (still || !bad.length) return; t -= dt; if (t <= 0 && on <= 0) { on = .5 + Math.random() * .8; t = on + 1 + Math.random() * 2.2; w = bad[Math.floor(Math.random() * bad.length)]; }
    if (on > 0) { on -= dt; w.g.localToWorld(p.copy(w.p)); p.z += .25; for (let n = dt * 30 + Math.random(); n >= 1; n--) H.spark(p); }
  } };
}
