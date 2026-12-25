/* 로비 그림체: 사실적인 금속 위에 잉크 외곽선을 얹는 후처리.
   ① 물건을 그리고(깊이 저장) ② 깊이가 꺾이는 곳에 먹선 + 틈새 그늘 + 색 다듬기 ③ 김·불꽃·빛줄기를 얹고 ④ 빛 번짐 ⑤ 화면으로
     첫 장이 굳지 않게: await L.warm(scene, cam, { fx, bots, clip }) 를 덮개 뒤에서 한 번
     const L = makeLook(ren); L.size(w, h, 배율); L.render(scene, fx, cam, U) */
import * as T from 'three';
import { FullScreenQuad } from './vendor/three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from './vendor/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/three/examples/jsm/postprocessing/OutputPass.js';

export function makeLook(ren, { lite = false } = {}) {
  const A = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: lite ? 2 : 4 }); A.depthTexture = new T.DepthTexture(4, 4, T.FloatType);
  const B = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false });
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .3, .5, 1.05), out = new OutputPass(); out.renderToScreen = true;
  const ink = new FullScreenQuad(new T.ShaderMaterial({
    uniforms: { tC: { value: A.texture }, tD: { value: A.depthTexture }, px: { value: new T.Vector2() }, nf: { value: new T.Vector2() }, lw: { value: 1 }, fpx: { value: 1000 } },
    defines: { TAPS: lite ? 6 : 12 },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D tC,tD;uniform vec2 px,nf;uniform float lw,fpx;
 float iw(vec2 p){float d=texture2D(tD,p).r*2.-1.;return (nf.y+nf.x-d*(nf.y-nf.x))/(2.*nf.x*nf.y);}   // 1/거리: 평평한 면에서는 화면에서 곧은 값이라, 꺾인 곳만 걸림
 void main(){
  vec3 c=texture2D(tC,v).rgb;float w=iw(v),z=1./w;vec2 o=px*lw;
  float l=iw(v-vec2(o.x,0.)),r=iw(v+vec2(o.x,0.)),u=iw(v+vec2(0.,o.y)),d=iw(v-vec2(0.,o.y));
  float lx=l+r-2.*w,ly=u+d-2.*w,k=max(abs(lx),abs(ly))/w*fpx/lw;                       // 꺾임(면과 면의 각도)
  float crease=smoothstep(.55,1.5,k)*.62,sil=smoothstep(8.,26.,max(-lx,-ly)*0.+max(max(w-l,w-r),max(w-u,w-d))/w*fpx/lw);   // 물건 가장자리
  float e=max(crease,sil)*(1.-smoothstep(11.,24.,z)*.65);
  // 틈새 그늘: 같은 면을 늘여 본 것보다 앞에 있는 이웃이 많으면 어둡게
  vec2 g=vec2(abs(r-w)<abs(w-l)?r-w:w-l,abs(u-w)<abs(w-d)?u-w:w-d)/o;
  float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,ao=0.,R=.42*fpx*w;
  for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),a=an+float(i)*2.39996;vec2 q=vec2(cos(a),sin(a))*R*sqrt(f)*px;float dz=(iw(v+q)-(w+dot(g,q)))*z*z;ao+=smoothstep(.02,.16,dz)*(1.-smoothstep(.5,1.3,dz));}
  c*=mix(vec3(1.),vec3(.20,.25,.30),clamp(ao/float(TAPS)*1.5,0.,1.)*(1.-smoothstep(14.,26.,z)*.6));
  float lum=dot(c,vec3(.3,.59,.11));
  c=mix(c,c*vec3(.05,.07,.09),e*(1.-smoothstep(1.4,3.,lum)));
  c=mix(vec3(lum)*vec3(.96,1.02,1.),c,.80);vec2 q=v-.5;c*=1.-dot(q,q)*.7;c=c*vec3(.97,1.,.97)+vec3(.0075,.0098,.0100);   // 그림자를 새까맣지 않은 청회색으로
  gl_FragColor=vec4(c,1.);}`, depthTest: false, depthWrite: false }));
  const raw = new T.MeshBasicMaterial(), cut = new T.MeshBasicMaterial(), dot = new T.Mesh(new T.PlaneGeometry(.001, .001), raw), dotS = new T.Scene(), dotC = new T.OrthographicCamera(-1, 1, 1, -1, -1, 1); dotS.add(dot); dot.frustumCulled = false;
  return {
    A, bloom, ink,
    size(w, h) { A.setSize(w, h); B.setSize(w, h); bloom.setSize(w, h); ink.material.uniforms.px.value.set(1 / w, 1 / h); ink.material.uniforms.lw.value = Math.max(1, h / 900); this.h = h; this.w = w; },
    /* 셰이더를 미리 만듦. three는 '어디에 그리는지'와 '자르는 면 수'에 따라 다른 셰이더를 쓰므로 실제로 그릴 때와 똑같이 맞춰야 함(안 맞추면 만들어도 못 쓰고 첫 장에서 다시 만듦) */
    async warm(scene, cam, { fx, bots = [], clip = null, only = false }) {   // only = 공간은 이미 됐고 기체만
      this.planes(clip);   // 이 점 두 개의 재질부터: 뒤에 줄을 세우면 앞의 것이 다 될 때까지 화면이 굳음
      const from = bots.map(b => b.parent), jobs = [], at = (rt, s, target) => { ren.setRenderTarget(rt); jobs.push(ren.compileAsync(s, cam, target || null)); };
      bots.forEach(b => b.removeFromParent()); this.planes(null); if (!only) at(A, scene); if (fx) at(B, fx);
      const post = new T.Scene(), g = new T.PlaneGeometry(); g.deleteAttribute('normal');   // 후처리 판(FullScreenQuad)에는 법선이 없어 다른 셰이더가 됨
      for (const m of [ink.material, bloom.materialHighPassFilter, bloom.compositeMaterial, bloom.blendMaterial, ...(bloom.separableBlurMaterials || [])]) if (m) post.add(new T.Mesh(g, m)); if (!only) at(B, post);
      if (bots.length) { this.planes(clip); for (const b of bots) at(A, b, scene); bots.forEach((b, i) => from[i].add(b)); }
      ren.setRenderTarget(null); await Promise.all(jobs);
    },
    /* 다음에 만들 셰이더의 자르는 면 수를 정함(three는 바로 앞에 그린 물건의 값을 씀): 점 하나를 그려 맞춤 */
    planes(clip) { dot.material = clip ? cut : raw; cut.clippingPlanes = clip; ren.setRenderTarget(B); ren.render(dotS, dotC); ren.setRenderTarget(null); },
    render(scene, fx, cam, U) {
      const u = ink.material.uniforms; u.nf.value.set(cam.near, cam.far); u.fpx.value = this.h / 2 / Math.tan(cam.fov * Math.PI / 360);
      if (U) { U.tDepth.value = A.depthTexture; U.res.value.set(this.w, this.h); U.nf.value.set(cam.near, cam.far); }
      ren.autoClear = true; ren.setRenderTarget(A); ren.render(scene, cam);
      ren.setRenderTarget(B); ink.render(ren);
      ren.autoClear = false; ren.render(fx, cam); ren.autoClear = true;
      bloom.render(ren, null, B, 0, false); out.render(ren, null, B); ren.setRenderTarget(null);
    } };
}
