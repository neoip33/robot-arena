/* 불똥 한 벌 (2026-12-25 윤호 "이 스파크가 너무 도트 스러운데"): 네모난 점·막대 대신, 날아가는 쪽으로 늘어난 가는 빛줄기.
   머리는 하얗게 달고 꼬리는 가늘어지며, 식으면서 노랑 → 주황 → 검붉은 색으로 어두워짐. 바닥에 닿으면 튀고, 몇 개는 날다가 갈라짐.
     const K = makeSparks(T, { n: 200, gain: 1 }); scene.add(K.mesh);        // 그리기 1번
     K.emit(자리, 속도, { life, w, g, heat, split }); K.tick(dt);
   다른 묶음(전투의 점 묶음, 움직임 줄기)은 아래 GLSL 조각만 가져다 같은 모양으로 칠함.
   화면이 작거나 배율(125%·150%)이 달라도 굵기가 화면 점 하나 밑으로 내려가지 않고, 대신 그만큼 흐려짐(계단·깜빡임 방지). */

/** 칠하기: q = 줄기 자리(굵기 1 기준, y는 꼬리 0 → 머리 len), hot = 심, rim = 번짐. 더해 그릴 빛을 돌려줌 */
export const SPARK_FS = `vec3 spk(vec2 q,float len,vec3 hot,vec3 rim){float t=len>.01?clamp(q.y/len,0.,1.):1.,r=mix(.22,1.,pow(t,.65)),d=length(vec2(q.x,q.y-t*len));
 return hot*exp(-d*d/(r*r)*1.5)*(.25+.75*t)+rim*exp(-d*d*.55)*.34*t*t;}
vec3 heat(float h){return mix(mix(vec3(.42,.045,.01),vec3(1.,.4,.05),smoothstep(0.,.45,h)),vec3(1.,.78,.34),smoothstep(.4,.95,h));}
vec4 lit(vec3 c){float a=clamp(max(c.r,max(c.g,c.b)),1e-4,1.);return vec4(c/a,a);}
`;   // lit: 투명한 화면 위에서도 검은 테가 안 생기게 진하기를 빛 세기에 맞춤

/** 늘이기: 눈 쪽 좌표의 머리 H·꼬리 L 사이에 카메라를 보는 띠를 놓음. px = 그 거리에서 화면 점 하나의 크기 */
export const SPARK_VS = `varying vec2 sQ;varying float sL,sF;
vec3 ribbon(vec3 H,vec3 L,vec2 q,float w,float px){vec3 d=H-L;float l=length(d);vec3 a=l>1e-5?d/l:vec3(0.,1.,0.),s=cross(a,normalize(H));float sl=length(s);s=sl>1e-3?s/sl:vec3(1.,0.,0.);
 float W=max(w,px*.8),R=W*2.6;sF=clamp(w/W,.35,1.);sL=l/W;sQ=vec2(q.x*2.*R,mix(-R,l+R,q.y+.5))/W;return L+a*(sQ.y*W)+s*(sQ.x*W);}
`;

/** o.wrap(vs, fs) = 재질을 직접 만들 때(로비: 깊이를 읽어 물건 뒤로 숨음), o.decl·o.h = 화면 높이 값, o.tail = 꼬리 길이(초), o.rim = 번짐 세기, o.fade = 마지막에 곱할 식(z = 눈에서의 거리) */
export function makeSparks(T, o = {}) {
  const N = o.n || 200, g = new T.InstancedBufferGeometry(), P = new T.PlaneGeometry(1, 1), U = { uH: { value: 900 } }; g.index = P.index; g.setAttribute('position', P.attributes.position); g.instanceCount = 0;
  const mk = k => { const a = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; }, A = mk('a'), B = mk('b');   // a = 머리 자리·굵기, b = 꼬리까지·열
  const vs = `${o.decl || 'uniform float uH;'}attribute vec4 a,b;varying float vH,z;${SPARK_VS}void main(){vec4 h=modelViewMatrix*vec4(a.xyz,1.),l=modelViewMatrix*vec4(a.xyz-b.xyz,1.);vH=b.w;z=-h.z;gl_Position=projectionMatrix*vec4(ribbon(h.xyz,l.xyz,position.xy,a.w,2.*z/(projectionMatrix[1][1]*${o.h || 'uH'})),1.);}`;
  const fs = `varying float vH,z;varying vec2 sQ;varying float sL,sF;${SPARK_FS}void main(){float h=clamp(vH-(1.-clamp(sQ.y/max(sL,.01),0.,1.))*.3,0.,1.);vec3 c=spk(sQ,sL,heat(h)+vec3(.35,.31,.2)*h*h,heat(h*.6)*${(o.rim ?? 1).toFixed(2)})*sF*smoothstep(0.,.18,vH)*${(o.gain || 1).toFixed(2)};gl_FragColor=lit(c${o.fade ? '*' + o.fade : ''});}`;
  const mat = o.wrap ? o.wrap(vs, fs) : new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide });
  const mesh = new T.Mesh(g, mat), sz = new T.Vector2(); mesh.frustumCulled = false; mesh.name = 'sparks';
  if (!o.wrap) mesh.onBeforeRender = r => { const t = r.getRenderTarget(); U.uH.value = t ? t.height : r.getDrawingBufferSize(sz).y; mat.uniformsNeedUpdate = true; };
  let L = []; const R = Math.random, floor = o.floor ?? .02, tail = o.tail || .042;
  function emit(p, v, q = {}) { if (L.length >= N) return; L.push({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, t: 0, life: q.life || .5, w: (q.w || .006) * (.55 + R() * .9), g: q.g ?? 7, k: .7 + R() * .5, split: R() < (q.split ?? .16) ? .3 + R() * .4 : 9 }); }
  function tick(dt) {
    const more = []; let n = 0;
    L = L.filter(s => { s.t += dt; if (s.t >= s.life) return false; const d = Math.max(0, 1 - 1.1 * dt); s.vx *= d; s.vz *= d; s.vy = s.vy * d - s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
      if (s.y < floor && s.vy < 0) { s.y = floor; s.vy *= -.25 - R() * .25; s.vx = s.vx * .6 + (R() - .5) * .5; s.vz = s.vz * .6 + (R() - .5) * .5; s.t += s.life * .1; s.split = 9; }
      if (s.t / s.life > s.split) { s.split = 9; for (let i = 0; i < 3; i++) more.push([s, { x: s.vx * .7 + (R() - .5) * 1.8, y: s.vy * .7 + (R() - .3) * 1.8, z: s.vz * .7 + (R() - .5) * 1.8 }, { life: s.life * .35, w: s.w * .7, g: s.g, split: 0 }]); }
      return true; });
    for (const m of more) emit(...m);
    for (const s of L) { const e = Math.min(tail, s.t + .008), f = 1 - s.t / s.life, i = n++ * 4;   // 꼬리 = 방금 tail초 동안 지나온 길
      A.array[i] = s.x; A.array[i + 1] = s.y; A.array[i + 2] = s.z; A.array[i + 3] = s.w; B.array[i] = s.vx * e; B.array[i + 1] = s.vy * e; B.array[i + 2] = s.vz * e; B.array[i + 3] = Math.min(1, f * s.k * 1.15); }
    g.instanceCount = n; mesh.visible = n > 0; if (n) A.needsUpdate = B.needsUpdate = true;
  }
  return { mesh, emit, tick, get live() { return L.length; } };
}
