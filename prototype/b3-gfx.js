/* 명중 확인 창, 셰이더 미리 만들기, 화질 단계와 빛
   (assembly-3d.html에서 나눔, 2026-12-26. 나눈 파일끼리는 이름을 그대로 같이 씀. 어느 화면이 어느 파일인지는 docs/TRIAL-3.md) */
'use strict';
/* ── 명중 확인 창: 큰 관통·약점·부위 파괴 때 오른쪽 아래에 맞은 곳을 1.3초 가까이 보여 줌(카메라 하나 더, 그 동안만 그림) ── */
function hitcam3(w,p,txt,col,force){const b=B3;if(!force&&((b.hc&&b.hc.t<.6)||b.t-(b.hcLast||-9)<3.5))return;b.hcLast=b.t;b.hc={w,p:p.clone(),txt,col,t:0,dur:force?1.8:1.3,brk:!!force}}
function hcBuf3(b){if(b.hcB)return b.hcB;const rt=new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,samples:b.ren.getPixelRatio()>1?0:2}),sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{map:{value:rt.texture}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D map;varying vec2 u;void main(){gl_FragColor=texture2D(map,u);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;sc.add(m);return b.hcB={rt,sc,cam,m}}
/* 싸우는 도중에 셰이더를 새로 만들며 멈칫하지 않게, 라운드를 시작할 때 장면의 재질을 한 번에 준비 */
function warm3(b){try{const r=b.ren;if(b.useComp&&b.comp){r.setRenderTarget(b.comp.renderTarget2);r.compile(b.scene,b.cam);r.setRenderTarget(null);const B=hcBuf3(b);r.compile(B.sc,B.cam)}else r.compile(b.scene,b.cam)}catch(e){console.warn('셰이더 미리 만들기 실패',e);b.ren.setRenderTarget(null)}}
/* 위와 같지만 그래픽카드가 뒤에서 만드는 동안 기다림(제목 예고편·격납고에서 미리 데우기, 화면이 굳지 않음). many = 한꺼번에 맡길 개수 */
/* 셰이더 하나를 만들 때마다 화면 전체가 굳는 컴퓨터가 있음(윤호 PC 2026-12-23: 로비·격납고에 있는 동안 1.3~4.4초씩). 뒤에서 만들다 0.6초 넘는 틈이 두 번 나면 그만두고 7일 기억함.
   남은 것은 출격할 때 막대를 보여 주며 한 번에 만듦(ready3). 그때 4초 안에 끝나면(브라우저가 기억해 둔 것을 씀) 기억을 지워 다음부터 다시 미리 만듦 */
const SLOWGL3={hit:(()=>{try{return Date.now()<+(localStorage.getItem('robotArena.slowGL')||0)}catch(e){return false}})(),get on(){return this.hit||!PAR3&&!/[?&]heat=1/.test(location.search)},n:0,/* 뒤에서 못 만드는 브라우저는 처음부터 미리 만들지 않음. 시험용 &heat=1은 그래도 만듦 */set(v){this.hit=v;this.n=0;try{v?localStorage.setItem('robotArena.slowGL',Date.now()+7*864e5):localStorage.removeItem('robotArena.slowGL')}catch(e){}}};
async function warmA3(b,dead,many=1){step3('재질 만들기');let run=true,gap=0,at=0;const watch=t=>{if(!run)return;if(at&&!document.hidden)gap=Math.max(gap,t-at);at=t;requestAnimationFrame(watch)};requestAnimationFrame(watch);
 try{await warmB3(b,dead,many,()=>{if(gap>600&&++SLOWGL3.n>=2)SLOWGL3.set(true);gap=0;return SLOWGL3.on})}finally{run=false}return SLOWGL3.on}
async function warmB3(b,dead,many,slow){const r=b.ren,seen=new Set(),L=[];b.scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(!seen.has(m)){seen.add(m);L.push(o)}});
 try{let P=[];for(const o of L){if(dead())return;const n=r.info.programs.length;if(b.useComp&&b.comp)r.setRenderTarget(b.comp.renderTarget2);r.compile(o,b.cam,b.scene);r.setRenderTarget(null);if(r.info.programs.length===n)continue;   // 이미 있는 재질
  P.push(...r.info.programs.slice(n));for(let i=0;i<500&&!dead()&&(P=P.filter(p=>!p.isReady())).length>=many;i++)await new Promise(q=>setTimeout(q,8));await new Promise(q=>requestAnimationFrame(q));await new Promise(q=>requestAnimationFrame(q));if(slow())return}}catch(e){console.warn('셰이더 미리 만들기 실패',e);r.setRenderTarget(null)}}
/* 첫 출격이 20초 멈추던 원인: 그래픽카드용 프로그램(셰이더) 약 80개를 첫 장을 그리면서 하나씩 만들고, 그동안 화면이 굳음(윈도우에서 특히 느림).
   dry3 = 한 장을 그리는 순서를 그대로 밟되 그리지는 않고 필요한 것을 한꺼번에 맡김, ready3 = 다 될 때까지 화면을 굳히지 않고 기다림, keep3 = 한 번 만든 것은 판이 끝나도 버리지 않음 */
function dry3(b,dt){const r=b.ren,f=r.render,S=window.SND,mute={};r.render=(s,c)=>{r.compile(s,c)};
 try{if(dt!=null){b.dry=true;for(const k of['play','loop','music','musicNext','duck'])if(S&&typeof S[k]==='function'){mute[k]=S[k];S[k]=()=>true}frame3D(b.last+dt*1000)}   // 소리 없이 장면 시계만 dt초 넘김(0이면 그대로)
  else{if(b.useComp&&window.WET3)WET3.mirror(b);if(b.useComp&&b.comp){b.comp.render(0);r.setRenderTarget(null);const B=hcBuf3(b);r.compile(B.sc,B.cam)}else r.compile(b.scene,b.cam)}}
 catch(e){console.warn('셰이더 미리 맡기기 실패',e)}finally{b.dry=false;Object.assign(S||{},mute);r.render=f;r.setRenderTarget(null)}keep3(r)}
/* 출격 막대 뒤에서 재질을 조금씩 맡김: 한 번에 다 맡기면(dry3) 폰에서 1초 굳음(2026-12-25 윤호 폰 기록). 0.03초마다 화면에 양보하고, 빠진 것은 바로 뒤 dry3이 채움 */
async function slice3(b,dead){step3('재질 맡기기');const r=b.ren,seen=new Set(),L=[];b.scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(!seen.has(m)){seen.add(m);L.push(o);break}});let t=performance.now();
 try{for(const o of L){if(dead())return;if(b.useComp&&b.comp)r.setRenderTarget(b.comp.renderTarget2);r.compile(o,b.cam,b.scene);r.setRenderTarget(null);if(performance.now()-t>30){await new Promise(q=>setTimeout(q));t=performance.now()}}}catch(e){console.warn('재질 나눠 맡기기 실패',e);r.setRenderTarget(null)}}
/* 등장 장면의 첫 장(거울·빛 번짐까지 온전한 한 장)을 막대 뒤에서 미리 그림. 모양 자료 올리기와 처음 쓰는 조합이 여기서 몰리므로, 막대가 걷힌 뒤에는 굳지 않음(2026-12-25 윤호 PC 0.47초·폰 0.46초). 시계와 소리는 그대로 둠 */
async function first3(b){step3('첫 장 그리기');const S=window.SND,mute={};for(const k of['play','loop','music','musicNext','duck'])if(S&&typeof S[k]==='function'){mute[k]=S[k];S[k]=()=>true}
 try{for(let i=0;i<2&&B3===b;i++){frame3D(b.last);await gpuDone3(b.ren)}}catch(e){console.warn('첫 장 미리 그리기 실패',e)}finally{Object.assign(S||{},mute);step3('')}}
/* 등장 장면부터 전투 시작까지를 그리지 않고 훑어, 장면 도중에 처음 나오는 불꽃·먼지·테두리 빛의 셰이더도 미리 맡김(격납고에서 미리 데울 때만) */
async function dryRun3(b,dead){nextCine3();for(let i=0;i<160&&!dead()&&B3===b&&(b.cine||b.Q.length||i<4);i++){dry3(b,.1);await new Promise(q=>setTimeout(q,4))}}
async function ready3(r,dead,show){step3('재질 만들기');const P=r.info.programs.slice(),n=P.length;let L=P;const t0=performance.now(),n0=P.filter(p=>!p.isReady()).length;
 while(performance.now()-t0<60000&&!dead()&&(L=L.filter(p=>!p.isReady())).length){if(show)show(1-L.length/Math.max(1,n0));await new Promise(q=>setTimeout(q,30))}
 let t=performance.now(),i=0;for(const p of P){if(dead())return;i++;if(p.program&&p.isReady())p.getUniforms();if(performance.now()-t>12){if(show&&performance.now()-t0>400)await show(i/n);else await new Promise(q=>setTimeout(q));t=performance.now()}}if(show&&!dead())SLOWGL3.set(performance.now()-t0>4000&&SLOWGL3.hit)}   // 다 됐는지 물어볼 수 없는 컴퓨터에서는 여기서 하나씩 기다리므로 막대를 여기서도 움직임
/* 그래픽카드에 일을 조금씩 맡김(2026-12-23 윤호 PC: 제목에서 2.2초 굳음). 셰이더를 다 만들어 둬도, 처음 그리는 한 장에서 그림 파일 수십 장과 처음 쓰는 재질 수십 개가 한꺼번에 몰리면 그래픽카드가 밀려 화면이 굳음.
   ① 그림 파일을 한 장씩 올리고 ② 재질마다 물체 하나씩만 점 하나 크기로 그려 봄. 하나 맡길 때마다 그래픽카드가 끝낼 때까지 기다림. show가 있으면(출격 막대 뒤) 쉬지 않고 이어서 맡김 */
const gpuDone3=async r=>{const g=r.getContext(),f=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);if(!f)return;g.flush();for(const t0=performance.now();performance.now()-t0<3000;){await new Promise(q=>setTimeout(q,4));const v=g.clientWaitSync(f,0,0);if(v!==g.TIMEOUT_EXPIRED)break}g.deleteSync(f)};
const step3=n=>{if(window.FPSM)FPSM.step=n};
async function gentle3(r,scene,cam,{rt=null,dead=()=>false,show=null}={}){const D=[],TX=new Set(),PR=new Set(),sig=o=>{const g=o.geometry,A=g&&g.attributes;let s=o.isInstancedMesh?'I':o.isBatchedMesh?'B':'';for(const k in A){const a=A[k].isInterleavedBufferAttribute?A[k].data:A[k];s+=k[0]+A[k].itemSize+a.array.constructor.name[0]+a.array.BYTES_PER_ELEMENT+(A[k].normalized?'n':'')}return s},rest=async()=>{if(show)return;await gpuDone3(r);await new Promise(q=>requestAnimationFrame(q))};
 scene.traverse(o=>{if(!(o.isMesh||o.isLine||o.isPoints||o.isSprite)||!o.material)return;const ms=[].concat(o.material);let nw=false;for(const m of ms){for(const k in m){const t=m[k];if(t&&t.isTexture&&!t.isRenderTargetTexture&&t.image)TX.add(t)}const p=r.properties.get(m).currentProgram,q=p&&p.id+sig(o);if(p&&!PR.has(q)){PR.add(q);nw=true}/* 같은 재질이라도 모양 자료의 생김새가 다르면 윈도우에서는 새로 만듦 */}if(nw)D.push(o)});
 let n=0;const N=TX.size+D.length,tell=async()=>{n++;if(show&&n%8===0){await gpuDone3(r);await show(n/N)}};
 step3('그림 올리기');for(const t of TX){if(dead())return;try{r.initTexture(t)}catch(e){}await rest();await tell()}
 step3('재질 첫 그리기');const c=cam.clone(),LY=31;c.layers.set(LY);const L=[];scene.traverse(o=>{L.push([o,o.layers.mask]);if(o.isLight&&o.layers.test(cam.layers))o.layers.enable(LY);else o.layers.disable(LY)});   // 31번 층은 지금 그려 볼 물체 하나와 빛만 씀
 const box=rt?[rt.scissor.clone(),rt.scissorTest]:null;
 try{for(const o of D){if(dead())break;const up=[],cul=o.frustumCulled;for(let q=o;q;q=q.parent)if(!q.visible){q.visible=true;up.push(q)}o.layers.enable(LY);o.frustumCulled=false;
   if(rt){rt.scissor.set(0,0,1,1);rt.scissorTest=true}else{r.setScissorTest(true);r.setScissor(0,0,1,1)}
   try{r.setRenderTarget(rt);r.render(scene,c)}catch(e){console.warn('첫 그리기 실패',e)}
   r.setRenderTarget(null);if(rt){rt.scissor.copy(box[0]);rt.scissorTest=box[1]}else r.setScissorTest(false);
   o.layers.disable(LY);o.frustumCulled=cul;for(const q of up)q.visible=false;await rest();await tell()}}
 finally{for(const[o,m]of L)o.layers.mask=m;if(show)await gpuDone3(r);step3('')}}
const KEPT3=new WeakSet(),KEPTM3=new Map();
function keep3(r){for(const p of r.info.programs)if(!KEPT3.has(p)){KEPT3.add(p);p.usedTimes++}}
// 직접 쓴 셰이더(ShaderMaterial)는 재질을 버리면 번호가 바뀌어 다시 만들게 되므로, 같은 글마다 하나는 남겨 둠
function dropMat3(m){if(m.isShaderMaterial){const k=m.vertexShader+m.fragmentShader;if(!KEPTM3.has(k))KEPTM3.set(k,m);if(KEPTM3.get(k)===m)return}m.dispose()}
function renderHitcam(dt){const b=B3,h=b.hc;if(!h)return;if(QUAL3==='낮음'){b.hc=null;return}/* 작은 창은 장면을 한 번 더 그리므로 느린 컴퓨터에서는 뺌(글자·멈칫·흔들림은 그대로) */h.t+=dt;if(h.t>h.dur){b.hc=null;return}
 const W=b3cv.clientWidth,H=b3cv.clientHeight,sl=b3dEl.classList.contains('slice'),iw=Math.round(Math.min(W<500?W*.5:W*.34,sl?216:300)),ih=Math.round(iw*.62);
 // 맞은 로봇의 반대쪽 위 구석에 띄워 로봇을 가리지 않음(대사 창이 있으면 그 아래)
 if(h.side==null){_p.copy(h.p).project(b.cam);h.side=_p.x>0?0:1}const x=h.side?W-iw-10:10,y=sl&&W>=760?(b.bk&&b.bk.cur.some(c=>c.react)?114:62):10+(b.bk&&b.bk.cur.length?Math.min(70,Math.max(56,H*.11))+8:0)+(document.querySelector('#pilot.t3')?62:0);/* 3탄: 자동·수동 단추 아래로 */
 if(!b.hcam){b.hcam=new T.PerspectiveCamera(28,1,.05,60);b.hcam.layers.set(L3)}const c=b.hcam;c.aspect=iw/ih;c.updateProjectionMatrix();
 const R=b.R[h.w],o=R.mirror.position,k=Math.min(1,h.t/.25);c.position.set(h.p.x-(o.x<0?-1:1)*.8,h.p.y+.7,h.p.z+5.4-k*.8);c.lookAt(h.p.x,h.p.y-.2,h.p.z);
 const r=b.ren;const oth=b.R[h.w==='A'?'B':'A'];b.hcHide=[...b.domeObjs.slice(1),...b.covers].filter(o=>o.visible);if(oth.mirror.visible)b.hcHide.push(oth.mirror);for(const o of b.hcHide)o.visible=false;   // 작은 창에는 맞은 로봇과 바닥·불꽃만 그려 그리기 횟수를 줄임
 const U=P3A.material.uniforms,V=P3S.material.uniforms,uS0=U.uS.value,uM0=U.uMax.value,uS1=ih*r.getPixelRatio()/(2*Math.tan(c.fov*Math.PI/360));U.uS.value=V.uS.value=uS1;U.uMax.value=V.uMax.value=ih*r.getPixelRatio()*.2;   // 작은 창 카메라 기준으로 불꽃 점 크기를 다시 계산(안 하면 확대 화면에서 불꽃이 하얀 덩어리로 커짐)
 const pr=r.getPixelRatio(),B=b.useComp?hcBuf3(b):null,win=()=>{r.setScissorTest(true);r.setScissor(x,H-y-ih,iw,ih);r.setViewport(x,H-y-ih,iw,ih)};
 // '높음'은 큰 화면과 같은 중간 그림판에 먼저 그림. 화면에 바로 그리면 색 설정이 달라 셰이더 50개를 그 순간 새로 만들어 멈칫했음(개발 4팀이 찾음)
 if(B){const bw=Math.round(iw*pr),bh=Math.round(ih*pr);if(!h.n||h.n&1||B.rt.width!==bw||B.rt.height!==bh){B.rt.setSize(bw,bh);r.setRenderTarget(B.rt);r.render(b.scene,c);r.setRenderTarget(null)}h.n=(h.n||0)+1;/* 장면은 두 장에 한 번만 새로 그리고 사이 장은 그대로 씀(처음 두 장은 이어 그림). 맞는 순간에 장면을 통째로 두 번 그려 가장 무거웠음(2026-12-25) */win();r.render(B.sc,B.cam)}else{win();r.render(b.scene,c)}U.uS.value=V.uS.value=uS0;U.uMax.value=V.uMax.value=uM0;for(const o of b.hcHide||[])o.visible=true;r.setScissorTest(false);r.setViewport(0,0,W,H);
 h.box=[x,y,iw,ih]}
function drawHitcamFrame(g){const h=B3.hc;if(!h||!h.box)return;const[x,y,w,hh]=h.box,a=Math.min(1,(h.dur-h.t)/.2);g.globalAlpha=a;
 g.strokeStyle=h.col;g.lineWidth=2;g.strokeRect(x+.5,y+.5,w-1,hh-1);g.fillStyle='rgba(5,9,15,.85)';g.fillRect(x,y,w,20);
 g.textAlign='left';g.font='600 '+(w<220?11:12)+'px "IBM Plex Sans KR",sans-serif';g.fillStyle=h.col;let ht=(w<220?'':'명중: ')+h.txt;while(g.measureText(ht).width>w-14&&ht.length>3)ht=ht.slice(0,-2)+'…';g.fillText(ht,x+8,y+14);
 // 맞은 곳 표시 십자
 if(h.brk){const pu=.5+.5*Math.sin(h.t*14),cx2=x+w/2,cy2=y+hh/2+4;g.strokeStyle=h.col;g.globalAlpha=a*(.35+.5*pu);g.lineWidth=3;g.beginPath();g.arc(cx2,cy2,22+pu*6,0,6.283);g.stroke();g.globalAlpha=a;g.lineWidth=2;
  g.fillStyle='rgba(5,9,15,.85)';g.fillRect(x,y+hh-22,w,22);g.fillStyle=h.col;g.font='600 '+(w<220?12:14)+'px "IBM Plex Sans KR",sans-serif';g.textAlign='center';g.fillText('관통, 고장',x+w/2,y+hh-7);g.textAlign='left'}
 const cx=x+w/2,cy=y+hh/2+4,s=10+6*Math.max(0,1-h.t/.3);g.strokeStyle=h.col;g.beginPath();g.moveTo(cx-s-6,cy);g.lineTo(cx-s,cy);g.moveTo(cx+s,cy);g.lineTo(cx+s+6,cy);g.moveTo(cx,cy-s-6);g.lineTo(cx,cy-s);g.moveTo(cx,cy+s);g.lineTo(cx,cy+s+6);g.stroke();g.globalAlpha=1;g.textAlign='center'}

/* ── 빛(참고 화면 반영): 포구 화염·폭발·명중·날아가는 포탄이 스스로 빛나 주변 로봇·바닥·엄폐물을 비춤 + 빛 번짐 + 오래 남아 퍼지는 연기 궤적 ──
 화질: 높음 = 빛 6개 + 빛 번짐 + 연기 길게 / 보통 = 빛 3개 / 낮음 = 빛 없음, 연기 짧게. 빛 개수는 화질을 바꿀 때만 바뀜(그 사이 셰이더 다시 만들지 않음) */
const Q3={높음:{lights:6,bloom:true,trail:1},보통:{lights:2,bloom:false,trail:.7},낮음:{lights:0,bloom:false,trail:.4}};
/* 화질 사다리: 숫자가 클수록 가벼움. 처음은 1(보통). 느리면 내려가고, 넉넉하면 다음 전투에서 한 칸 올라감. 고른 화질은 이 기기에 기억 */
const LAD3=[['높음',1],['보통',1],['낮음',1],['낮음',.8],['낮음',.64],['낮음',.5]],PIX3={높음:2.1e6,보통:1.3e6,낮음:.75e6};   // PIX3: 그리는 화소 수 상한(큰 화면·촘촘한 화면에서 폭주하지 않게, 글자는 따로 그려 그대로 또렷함)
// 그래픽 카드 없이 CPU로 그리는 컴퓨터(원격 접속 PC 등)인지. 그러면 처음부터 가벼운 칸에서 시작하고 가장자리 다듬기(MSAA)를 끔
let PAR3=false;   // 셰이더를 뒤에서 만들 수 있는 브라우저인지(크롬·엣지·사파리는 됨, 파이어폭스는 안 됨: 만드는 동안 화면이 통째로 굳음)
const SOFT3=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),e=g&&g.getExtension('WEBGL_debug_renderer_info'),n=g?String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)):'';PAR3=!!(g&&g.getExtension('KHR_parallel_shader_compile'));const x=g&&g.getExtension('WEBGL_lose_context');x&&x.loseContext();return/swiftshader|llvmpipe|software|basic render|warp/i.test(n)}catch(e){return false}})();
let LV3=(()=>{try{const v=JSON.parse(localStorage.getItem('robotArena.q3')||'null');if(v&&LAD3[v.lv])return v}catch(e){}return SOFT3?{lv:3,top:2}:{lv:1,top:0}})();
const saveLv3=()=>{try{localStorage.setItem('robotArena.q3',JSON.stringify(LV3))}catch(e){}};
let QUAL3=LAD3[LV3.lv][0];
/* 전투 도중에 느려지면 재질을 새로 만들지 않는 것만 줄임(2026-12-23 윤호 "너무 끊긴다"): LV3.lite 1 = 바닥 거울 끔, 2 = 빛 번짐도 끔, 3 = 그림을 더 작게. 숫자는 그림 크기 배율.
   '높음'·'보통'·'낮음'을 바꾸는 일은 재질 약 50개를 새로 만들어 윈도우에서 몇 초씩 굳으므로, 다음 경기를 열 때나 라운드 사이 정비 때만 함(swap3) */
const LITE3=[1,.88,.75,.6];
function applyLite3(){const b=B3,l=LV3.lite||0;if(!b)return;if(window.WET3)WET3.mirrorOff=l>0;if(window.LOOK3)LOOK3.off=l>0;/* 먹선·그늘은 거울과 함께 가장 먼저 끔 */if(b.bloom)b.bloom.enabled=l<2;applyPx3()}
/* 전투 도중 화질 바꾸기: 새 재질을 그래픽카드에 맡기고 다 될 때까지 그 자리에서 멈춘 그림을 보여 줌(화면과 단추는 굳지 않음) */
async function swap3(q){const b=B3;if(!b||b.reel||b.hold){setQual3(q);return}if(b.swap){b.swapQ=q;return}b.swap=true;
 try{setQual3(q);dry3(b);await ready3(b.ren,()=>B3!==b)}catch(e){console.warn('화질 바꾸기 실패',e)}b.swap=false;if(B3!==b)return;applyPx3();b.last=performance.now();if(b.cine)b.cine.at=b.last;if(b.aq){b.aq.v=[];b.aq.t=b.last+1500}const n=b.swapQ;b.swapQ=null;if(n&&n!==QUAL3)swap3(n)}
const UZ=window.UZ=()=>document.body.currentCSSZoom||1;   // 큰 화면에서 화면 글자판을 키운 배율(--uz). 마우스 좌표(화면 기준)를 글자판 좌표로 바꿀 때 나눔
function pxr3(){const w=b3cv.clientWidth||innerWidth,h=b3cv.clientHeight||innerHeight,k=(LAD3[LV3.lv][0]===QUAL3?LAD3[LV3.lv][1]:1)*(QUAL3==='낮음'?1:LITE3[LV3.lite||0]);return Math.min(devicePixelRatio*UZ(),innerWidth<760?1.5:2*UZ(),Math.sqrt(PIX3[QUAL3]/Math.max(1,w*h)))*k}
/* 숫자가 아닌 값(NaN)이 한 점이라도 나오면 빛 번짐이 화면 전체로 퍼뜨려 통째로 비어 보임. 번짐에 넣기 전과 화면에 내보내기 전에 걸러 그 점만 검게 남김 */
function safePx3(m,line,v){if(!m.fragmentShader.includes(line)){console.warn('셰이더 거르개를 못 끼움',line);return}m.fragmentShader=m.fragmentShader.replace(line,`${line}\n${v}=vec4(min(max(${v}.rgb,vec3(0.)),vec3(1000.)),1.);`);m.needsUpdate=true}
function applyPx3(){const v=pxr3();if(B3&&Math.abs(B3.ren.getPixelRatio()-v)>.01){B3.ren.setPixelRatio(v);resize3D()}}
let LREQ=[];
const LCAP3=16;
function light3(p,col,int,life){int=Math.min(int,45);if(!B3||!B3.lp||!B3.lp.length)return;LREQ.push({p:p.clone?p.clone():new T.Vector3(p.x,p.y,p.z),col,int,life,t:0})}
function lightsTick(dt){const L=B3.lp||[];LREQ=LREQ.filter(r=>(r.t+=dt)<r.life);const now=LREQ.map(r=>({r,k:r.int*(1-r.t/r.life)})).sort((a,b)=>b.k-a.k);
 if(window.S3){let sum=0;for(let i=0;i<L.length&&now[i];i++)sum+=now[i].k;const c=LCAP3/sum;if(c<1)for(const q of now)q.k*=c}   // 폭발이 겹쳐도 빛의 합은 LCAP3까지: 미사일이 한꺼번에 터질 때 등불 여섯이 겹쳐 기체와 땅이 하얗게 타던 것(윤호 2026-12-25)
 L.forEach((l,i)=>{const q=now[i];if(!q){l.intensity=window.LIVE3?LIVE3.idle(l,i,dt):0;return}l.position.copy(q.r.p);l.color.set(q.r.col);l.intensity=q.k;l.userData.idle=0})}
// 연기 궤적: 지난 자리부터 지금 자리까지 촘촘히 남김. 오래 남고 천천히 커지며 위로 흩어짐
function trail3(f,p,kind){const lp=f.lp||f.from;const d=lp.distanceTo(p),n=Math.min(kind==='대구경'?Math.round(30*Q3[QUAL3].trail):12,Math.ceil(d/(.14*(kind==='미사일'&&window.VOLLEY3?VOLLEY3.thin():1)))),tk=kind==='미사일'&&window.VOLLEY3?Math.sqrt(VOLLEY3.thin()):1,tq=Q3[QUAL3].trail;
 const dm=window.LIVE3?LIVE3.dim:1;/* 밤에는 연기 줄기도 어둡게 */for(let i=1;i<=n;i++){const q=lp.clone().lerp(p,i/n);part3(P3S,{x:q.x,y:q.y,z:q.z,vx:(Math.random()-.5)*.12,vy:.12+Math.random()*.1,vz:(Math.random()-.5)*.12,g:0,t:0,life:(kind==='미사일'?4:2.6)*tq*(.8+Math.random()*.4),size:kind==='미사일'?.26*tk:.22,grow:kind==='미사일'?4:3.2,col:[[.85*dm,.86*dm,.88*dm],[.55*dm,.58*dm,.62*dm]],a:kind==='미사일'?.55:.45})}
 f.lp=p.clone()}
// 파편: 맞은 곳에서 튀는 어두운 쇳조각
let CHIPS=[];
function chips3(p,dir,n){for(let i=0;i<n;i++)CHIPS.push({p:p.clone(),v:new T.Vector3(dir.x*-2+(Math.random()-.5)*4,1.5+Math.random()*3,dir.z*-2+(Math.random()-.5)*4),r:new T.Vector3(Math.random()*6,Math.random()*6,Math.random()*6),rv:new T.Vector3(Math.random()*15,Math.random()*15,0),t:0,s:.04+Math.random()*.06})}
function chipsTick(dt,X,n){CHIPS=CHIPS.filter(c=>{c.t+=dt;if(c.t>1.6)return false;if(!c.rest){c.v.y-=12*dt;c.p.addScaledVector(c.v,dt);c.r.addScaledVector(c.rv,dt);if(c.p.y<.03){c.p.y=.03;if(Math.abs(c.v.y)<.8)c.rest=1;else{c.v.y*=-.3;c.v.x*=.5;c.v.z*=.5}}}
  _q.setFromEuler(new T.Euler(c.r.x,c.r.y,c.r.z));_s.setScalar(c.s*(c.t>1.3?1-(c.t-1.3)/.3:1));_M.compose(c.p,_q,_s);if(n.chip<160)X.chip.setMatrixAt(n.chip++,_M);return true})}
function setQual3(q){QUAL3=q;edgeMat.visible=q!=='낮음';if(B3&&B3.map){B3.map.groups.backdrop.visible=q!=='낮음';B3.dk=10;if(B3.map.baked)bakeSet3(B3.map.root,q!=='높음'&&!B3.noBake)}if(!(B3&&B3.swap))applyPx3();   // 낮음: 먼 배경 도시도 뺌
    // 낮음: 로봇 가는 선(외곽 선분)을 빼서 그리기 횟수를 줄임
 document.querySelectorAll('[data-q3]').forEach(b=>b.classList.toggle('on',b.dataset.q3===q));if(B3)setupFx3()}
function setupFx3(){const b=B3,Q=Q3[QUAL3];b.map&&b.map.fxQuality&&b.map.fxQuality(QUAL3);/* 전장 불·연기 양 */for(const l of b.lp||[])b.scene.remove(l);b.lp=[];
 for(let i=0;i<Q.lights;i++){const l=new T.PointLight(0xffb060,0,7,2);l.layers.enable(L3);b.scene.add(l);b.lp.push(l)}
 b.lights[2].intensity=Q.lights?.62:.85;   // 빛이 보이게 바탕 조명을 조금 낮춤
 if(Q.bloom&&!b.comp){const C=new T.EffectComposer(b.ren);C.renderTarget1.samples=C.renderTarget2.samples=b.ren.getPixelRatio()>1?0:2;/* 빛 번짐을 켜면 기본 가장자리 다듬기가 꺼져 외곽선이 계단처럼 깨지던 것. 촘촘한 화면은 티가 안 나므로 끔(속도) */C.addPass(new T.RenderPass(b.scene,b.cam));{const nl=window.NIGHT3&&NIGHT3.pass(C);if(nl)C.addPass(nl)}/* 어둠 속 불빛(night-look.js) */b.bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.85,.45,.82);C.addPass(b.bloom);const O=new T.OutputPass();safePx3(b.bloom.materialHighPassFilter,'vec4 texel = texture2D( tDiffuse, vUv );','texel');safePx3(O.material,'gl_FragColor = texture2D( tDiffuse, vUv );','gl_FragColor');C.addPass(O);b.comp=C;resize3D()}
 b.useComp=!!Q.bloom;b.Qn=QUAL3;window.WET3&&WET3.setup(b,L3);window.LOOK3&&LOOK3.setup(b,L3,QUAL3);applyLite3()}
document.querySelectorAll('[data-q3]').forEach(b=>b.onclick=()=>{AUTOQ3=false;const lv=LAD3.findIndex(l=>l[0]===b.dataset.q3);LV3={lv,top:lv,pick:1};if(B3)B3.wantQ=false;saveLv3();swap3(b.dataset.q3)});

/* 적중 멈춤: 큰 한 방·약점·부위 파괴 때 아주 잠깐 전투와 동작을 멈춰 무게감을 줌(불꽃·연기는 계속 움직임) */
function stop3(t){if(B3&&!B3.cine)B3.stop=Math.max(B3.stop||0,t)}
