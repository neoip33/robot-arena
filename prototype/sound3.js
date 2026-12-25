/* 3D 전투 소리 (Web Audio). 배정표 = assets/sounds/sound-map.json (음향 스레드가 관리, 파일 이름은 바뀌지 않음)
 SND.play('shot.소구경',{pan,far}) 한 번 재생 · SND.loop(id,key,on,{rate}) 반복 소리 켜고 끄기 · SND.music('battle') 배경 음악 · SND.musicNext(역할) 지금 곡(한 번짜리)이 끝나면 이어서
 규칙(sound-map rules): 동시 최대 16개, 키마다 max개, ×2·×4 배속이면 같은 키 0.06초 안 재호출 무시·발걸음/탄피 끔.
 소리가 겹쳐도 찌그러지지 않게 마지막에 제한기(limiter)를 둠. 점검: node tools/sound/play_check.js
 브라우저는 사용자가 한 번 누른 뒤에만 소리를 낼 수 있어서, 3D 전투 버튼을 누를 때 init()을 부름 */
(function () {
  const BASE = (window.SND_BASE || '../assets/sounds/');
  const st = JSON.parse(localStorage.getItem('ra_snd') || '{"on":true,"vol":0.8}');
  const S = { ctx: null, map: null, buf: {}, loading: {}, voices: [], last: {}, loops: {}, mus: null, musRole: null, musN: 0, after: null, raw: {}, wait: [], speed: 1, on: st.on, vol: st.vol, ext: 'ogg', ready: false };
  function save() { localStorage.setItem('ra_snd', JSON.stringify({ on: S.on, vol: S.vol })); }
  const bytes = url => S.raw[url] || (S.raw[url] = fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); }));
  // 배경 음악 고르기: 'new' = 2026-12-25에 다시 편곡한 곡, 'old' = 그 전 곡(배정표 music의 old). 주소 끝에 &bgm=old를 붙여도 됨
  const MUSIC_SET = 'new', musicSet = m => { if ((new URLSearchParams(location.search).get('bgm') || MUSIC_SET) === 'old') for (const k in m.music) if (m.music[k].old) m.music[k] = m.music[k].old; return m; };
  // 신호·화면 소리 고르기: 'new' = 2026-12-25에 바꾼 낮은 기계음, 'old' = 그 전 전자음(배정표 events의 old). 주소 끝에 &sfx=old를 붙여도 됨. 로비 액자는 게임 주소를 봄
  const SFX_SET = 'new'; S.oldSfx = (new URLSearchParams(location.search).get('sfx') || SFX_SET) === 'old';
  const sfxSet = m => { if (S.oldSfx) for (const k in m.events) if (m.events[k].old) Object.assign(m.events[k], m.events[k].old); return m; };
  const getMap = () => S.mapP || (S.mapP = fetch(BASE + 'sound-map.json').then(r => r.json()).then(musicSet).then(sfxSet).catch(() => { S.mapP = null; return null; }));
  // 지금 화면들이 안 쓰는 소리는 처음에 받지 않고, 부를 때 받음(그래서 첫 번째는 안 들림). 화면에 새로 쓰면 뒤의 빼는 목록에 넣을 것. checks.js '화면이 부르는 소리'가 지켜봄
  const LATER = /^(nation|yokai|gacha|merge|crowd|amb|base|ai|tree)\.(?!(roar|growl|core|lock|wake|glitch|klaxon)$)/;
  const oggOK = () => new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
  // 첫 클릭 전에 미리 받아 두기(소리는 안 냄): 첫 버튼 소리와 첫 곡이 늦지 않게
  S.warm = async function (keys, roles) {
    S.ext = oggOK(); const m = await getMap(); if (!m || S.ctx) return; const get = (kind, n) => n && bytes(BASE + 'demo/' + kind + '/' + S.ext + '/' + n + '.' + S.ext).catch(() => {});
    for (const k of keys) for (const f of (m.events[k] || { files: [] }).files) get('sfx', f); for (const r of roles) if (m.music[r]) { get('music', m.music[r].file); get('music', m.music[r].intro); }
  };
  function load(name, kind) {
    const k = kind + '/' + name; if (S.buf[k] || S.loading[k]) return S.loading[k];
    const url = BASE + 'demo/' + kind + '/' + S.ext + '/' + name + '.' + S.ext;
    return (S.loading[k] = bytes(url).then(a => { delete S.raw[url]; return a; }).then(a => new Promise((ok, no) => S.ctx.decodeAudioData(a, ok, no))).then(b => (S.buf[k] = b)).catch(() => null));
  }
  // 다 쓴 곡은 메모리에서 뺌(한 곡을 풀면 20~50MB). 지금 곡과 파일이 같으면 둠
  function drop(role) { const f = r => { const m = S.map && S.map.music[r]; return m ? [m.file, m.intro].filter(Boolean) : []; }, keep = [...f(S.musRole), ...f(S.after)]; for (const n of f(role)) if (!keep.includes(n)) { delete S.buf['music/' + n]; delete S.loading['music/' + n]; } }
  S.init = async function () {
    if (S.ctx) { if (S.ctx.state === 'suspended') S.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    S.ctx = new AC();
    S.ext = oggOK();
    // 제한기: 큰 소리가 겹치면 전체를 순간 눌러 줌(문턱 -4dB). 그래도 넘치는 뾰족한 끝은 부드럽게 둥글림(한계 0.98)
    S.master = S.ctx.createGain(); const pre = S.ctx.createGain(), lim = S.ctx.createDynamicsCompressor(), post = S.ctx.createGain(), sh = S.ctx.createWaveShaper(), N = 4097, cv = new Float32Array(N);
    pre.gain.value = .6; lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08; post.gain.value = .48;   // 앞에서 조금 낮춰(.6) 평소에는 안 눌리고, 여러 소리가 겹칠 때만 눌리게. .48 = 제한기가 저절로 올리는 크기 되돌림 + 곡선 입력 폭(±2) 맞춤
    for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 2, a = Math.abs(x); cv[i] = Math.sign(x) * (a < .75 ? a : .75 + .23 * Math.tanh((a - .75) / .23)); }
    sh.curve = cv; S.master.connect(pre); pre.connect(lim); lim.connect(post); post.connect(sh); sh.connect(S.ctx.destination);
    // 다른 창으로 가면 화면(전투)이 멈추므로 소리도 같이 멈춤(연사 반복음이 혼자 울리던 것)
    document.addEventListener('visibilitychange', () => { if (document.hidden) S.ctx.suspend(); else S.ctx.resume(); });
    S.busM = S.ctx.createGain(); S.busS = S.ctx.createGain(); S.busU = S.ctx.createGain();
    for (const b of [S.busM, S.busS, S.busU]) b.connect(S.master);
    S.apply();
    S.map = await getMap(); if (!S.map) return;
    const R = S.map.rules.busVol; S.busM.gain.value = R.music; S.busS.gain.value = R.sfx; S.busU.gain.value = R.ui; S.duckV = 1;
    // 음악과 방금 누른 버튼 소리가 먼저, 나머지 효과음은 그다음
    if (S.wantMusic) S.music(S.wantMusic);
    const W = S.wait; S.wait = []; for (const w of W) { const e = S.map.events[w.key]; if (e) await Promise.all(e.files.map(n => load(n, 'sfx'))); if (performance.now() - w.t < 1500) S.play(w.key, w.o); }
    const names = new Set(); for (const k in S.map.events) if (!LATER.test(k)) for (const f of S.map.events[k].files) names.add(f);
    // 220개를 한꺼번에 풀면 첫 클릭 뒤 화면이 0.2초쯤 멈칫함. 받기는 한꺼번에, 풀기는 넷씩
    for (const n of names) { const k = 'sfx/' + n; if (!S.buf[k] && !S.loading[k]) bytes(BASE + 'demo/sfx/' + S.ext + '/' + n + '.' + S.ext).catch(() => {}); }
    const Q = [...names]; await Promise.all([0, 1, 2, 3].map(async () => { while (Q.length) await load(Q.shift(), 'sfx'); })); S.ready = true;
  };
  S.apply = function () { if (S.master) S.master.gain.setTargetAtTime(S.on ? S.vol : 0, S.ctx.currentTime, .03); save(); };
  S.setOn = v => { S.on = v; S.apply(); };
  S.setVol = v => { S.vol = v; S.apply(); };
  const cut = (v, now) => { S.voices = S.voices.filter(x => x !== v); try { v.g.gain.setTargetAtTime(0, now, .025); v.src.stop(now + .15); } catch (x) {} };
  // 한 방에 여러 신호(약점·반격·경직·파괴·쿵)가 같이 울리면 뒤에 온 것일수록 작게: 1 → 0.65 → 0.45 → 0.35
  let hitT = -9, hitN = 0; const HIT = (key, now) => { if (!/^(weak|broken|counter\.(perfect|good)|counter$|stagger|hitstop|explode|backblast)/.test(key)) return 1; if (now - hitT > .08) { hitT = now; hitN = 0; } return [1, .65, .45, .35][Math.min(3, hitN++)]; };
  // 한 번 재생. o.pan -1~1(화면 좌우), o.far(카메라에서 먼 로봇: ×0.6), o.vol 배율, o.rate 배율, o.delay 초, o.file 특정 파일, o.dur 이만큼 울리고 줄어듦(초), o.offset 파일 앞을 건너뜀(기본은 배정표 skip)
  S.play = function (key, o = {}) {
    if (!S.on || !S.ctx) return null; if (!S.map) { if (/^ui\./.test(key)) S.wait.push({ key, o, t: performance.now() }); return null; }
    const e = S.map.events[key]; if (!e) return null;
    const now = S.ctx.currentTime;
    // 같은 순간에 같은 소리가 두 번 불리면 하나만(두 배로 커지기만 함). 시간차·파일을 정해 부른 것은 그대로
    if (!o.delay && !o.file && now - (S.last[key] == null ? -9 : S.last[key]) < .03) return null;
    if (S.speed > 1) { if (/^(step|casing)/.test(key)) return null; if (now - (S.last[key] || -9) < .06) return null; }
    S.voices = S.voices.filter(v => v.end > now);
    // 자리가 없으면: 같은 소리 중 0.35초 넘게 울린 것을 줄여 끄고 새 소리를 냄(꼬리가 긴 소리가 다음 소리를 막던 것). 전체가 꽉 차면 가장 작은 소리를 끔
    const same = S.voices.filter(v => v.key === key); if (same.length >= (e.max || 4)) { if (now - same[0].t < .35) return null; cut(same[0], now); }
    if (S.voices.length >= S.map.rules.maxVoices) cut(S.voices.reduce((a, v) => v.vol < a.vol ? v : a), now);
    S.last[key] = now;
    const files = o.file ? [o.file] : (o.all ? e.files : [e.files[(S.last['#' + key] = ((S.last['#' + key] || 0) + 1) % e.files.length)]]);
    let first = null;
    files.forEach((f, i) => {
      const b = S.buf['sfx/' + f]; if (!b) { const p = load(f, 'sfx'), t0 = performance.now(); if (!o.late && /^(ui|supply|asm)\./.test(key)) p.then(() => { if (performance.now() - t0 < 600) S.play(key, { ...o, file: f, late: 1 }); }); return; }   // 아직 받는 중: 버튼 소리는 곧 받아지면 그때 냄
      const src = S.ctx.createBufferSource(); src.buffer = b;
      src.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (e.pitch || 0));
      const g = S.ctx.createGain(), V = g.gain.value = (e.vol == null ? 1 : e.vol) * (o.vol == null ? 1 : o.vol) * (o.far ? .6 : 1) * (e.trim && e.trim[f] || 1) * HIT(key, now);
      let node = g; if (S.ctx.createStereoPanner) { const p = S.ctx.createStereoPanner(); p.pan.value = Math.max(-.6, Math.min(.6, o.pan || 0)); g.connect(p); node = p; }
      src.connect(g); node.connect(/^ui\./.test(key) ? S.busU : S.busS);
      const t = now + (o.delay || 0) + (o.all ? i * (o.gap || 0) : 0); const off = o.offset != null ? o.offset : e.skip && e.skip[f] || 0; src.start(t, off);
      if (off) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(V, t + .006); }   // 중간부터 틀 때 '틱' 소리가 안 나게
      let end = t + (b.duration - off) / src.playbackRate.value; if (o.dur && t + o.dur < end) { g.gain.setTargetAtTime(0, t + o.dur, .08); end = Math.min(end, t + o.dur + .5); src.stop(end); }
      S.voices.push({ key, src, g, t, vol: V, end }); first = first || src;
    });
    return first;
  };
  // 울리고 있는 소리를 c초쯤에 걸쳐 줄여 끔
  S.fade = function (key, c = .1) { if (!S.ctx) return; const now = S.ctx.currentTime; for (const v of S.voices) if (v.key === key && v.end > now) { v.g.gain.setTargetAtTime(0, now, c); try { v.src.stop(now + c * 6); } catch (x) {} v.end = now; } };
  // 반복 소리(캐터필러·미사일 비행·속성 불 등). id마다 하나. on=false면 줄여서 끔
  S.loop = function (id, key, on, o = {}) {
    if (!S.ready) return; let L = S.loops[id];
    if (on && S.on) {
      if (!L) { const e = S.map.events[key]; if (!e) return; const b = S.buf['sfx/' + e.files[0]]; if (!b) return;
        const src = S.ctx.createBufferSource(); src.buffer = b; src.loop = true; const g = S.ctx.createGain(); g.gain.value = 0;
        let node = g; if (S.ctx.createStereoPanner) { const p = S.ctx.createStereoPanner(); g.connect(p); node = p; L = { p }; } else L = {};
        src.connect(g); node.connect(S.busS); src.start(); Object.assign(L, { src, g, vol: e.vol || .5 }); S.loops[id] = L; }
      L.g.gain.setTargetAtTime(L.vol * (o.vol == null ? 1 : o.vol), S.ctx.currentTime, .08);
      if (o.rate) L.src.playbackRate.setTargetAtTime(o.rate, S.ctx.currentTime, .1);
      if (L.p && o.pan != null) L.p.pan.setTargetAtTime(Math.max(-.6, Math.min(.6, o.pan)), S.ctx.currentTime, .05);
    } else if (L) L.g.gain.setTargetAtTime(0, S.ctx.currentTime, .1);
  };
  S.stopLoops = function () { for (const id in S.loops) { try { S.loops[id].src.stop(); } catch (x) {} } S.loops = {}; };
  // 배경 음악: 역할 이름(battle/boss/final/win/lose/result/title/assembly). 1초 반쯤 겹쳐 바꿈. boss는 앞부분(intro) 다음 반복
  S.music = async function (role) {
    S.wantMusic = role; if (S.musRole !== role) S.after = null; if (!S.ctx || !S.map) return; if (S.musRole === role) return; S.musRole = role; const n = ++S.musN;   // n: 받는 동안 다른 곡으로 바뀌었다 돌아와도 두 번 틀지 않게
    const m = S.map.music[role]; if (!m) { out(S.mus); S.mus = null; return; }
    if (S.mus && S.mus.file === m.file && !!m.loop === S.mus.src.loop) { S.mus.role = role; return; }   // 같은 곡이면 처음부터 다시 틀지 않고 그대로 이어 감
    const [b, bi] = await Promise.all([load(m.file, 'music'), m.intro ? load(m.intro, 'music') : null]); if (S.musN !== n) return; if (!b) { out(S.mus); S.mus = null; return; }
    out(S.mus);   // 새 곡이 준비된 뒤에야 옛 곡을 줄임: 받는 동안 조용해지지 않고 두 곡이 겹쳐 넘어감
    const g = S.ctx.createGain(); g.gain.value = 0; g.connect(S.busM); g.gain.setTargetAtTime(S.duckV, S.ctx.currentTime, m.loop ? .45 : .02);   // 승리 팡파르처럼 한 번짜리는 첫 소리가 묻히지 않게 바로
    const src = S.ctx.createBufferSource(); src.buffer = b; src.loop = !!m.loop; src.connect(g);
    let t = S.ctx.currentTime + .05, intro = null;
    if (bi) { intro = S.ctx.createBufferSource(); intro.buffer = bi; intro.connect(g); intro.start(t); t += bi.duration; }
    src.start(t); S.mus = { src, g, intro, role, file: m.file };
    if (!m.loop) setTimeout(() => { if (S.musN === n && S.after) S.music(S.after); }, Math.max(0, b.duration - .5) * 1000);
  };
  // 곡을 약 1초 반에 걸쳐 줄여 끄고 메모리에서 뺌
  function out(m) { if (!m) return; m.g.gain.setTargetAtTime(0, S.ctx.currentTime, .4); setTimeout(() => { try { m.src.stop(); if (m.intro) m.intro.stop(); } catch (x) {} if (!S.mus || S.mus.file !== m.file) drop(m.role); }, 2200); }
  S.musicNext = function (role) { const m = S.map && S.map.music[S.musRole]; if (!m || m.loop) return S.music(role); S.after = role; };   // 승리 곡처럼 한 번짜리가 끝까지 울린 뒤 다음 곡
  // 끄기. 화면이 바뀔 때는 끄자마자 다음 곡을 부르는 일이 많아 반 초 기다려 봄: 그사이 새 곡이 불리면 겹쳐 넘어가고, 안 불리면 줄여 끔
  S.stopMusic = function () { S.musRole = null; S.wantMusic = null; S.after = null; S.musN++; const m = S.mus; if (!m) { S.duckV = 1; return; } S.duck(1); setTimeout(() => { if (S.musRole === null && S.mus === m) { out(m); S.mus = null; } }, 500); };
  // 궁극기·대사 동안 음악을 낮춤(1=원래, 0.35=낮춤)
  S.duck = function (v) { S.duckV = v; if (S.mus) S.mus.g.gain.setTargetAtTime(v, S.ctx.currentTime, .15); };
  window.SND = S;
})();
