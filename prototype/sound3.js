/* 3D 전투 소리 (Web Audio). 배정표 = assets/sounds/sound-map.json (음향 스레드가 관리, 파일 이름은 바뀌지 않음)
 SND.play('shot.소구경',{pan,far}) 한 번 재생 · SND.loop(id,key,on,{rate}) 반복 소리 켜고 끄기 · SND.music('battle') 배경 음악
 규칙(sound-map rules): 동시 최대 16개, 키마다 max개, ×2·×4 배속이면 같은 키 0.06초 안 재호출 무시·발걸음/탄피 끔.
 브라우저는 사용자가 한 번 누른 뒤에만 소리를 낼 수 있어서, 3D 전투 버튼을 누를 때 init()을 부름 */
(function () {
  const BASE = (window.SND_BASE || '../assets/sounds/');
  const st = JSON.parse(localStorage.getItem('ra_snd') || '{"on":true,"vol":0.8}');
  const S = { ctx: null, map: null, buf: {}, loading: {}, voices: [], last: {}, loops: {}, mus: null, musRole: null, speed: 1, on: st.on, vol: st.vol, ext: 'ogg', ready: false };
  function save() { localStorage.setItem('ra_snd', JSON.stringify({ on: S.on, vol: S.vol })); }
  function load(name, kind) {
    const k = kind + '/' + name; if (S.buf[k] || S.loading[k]) return S.loading[k];
    const url = BASE + 'demo/' + kind + '/' + S.ext + '/' + name + '.' + S.ext;
    return (S.loading[k] = fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })
      .then(a => new Promise((ok, no) => S.ctx.decodeAudioData(a, ok, no))).then(b => (S.buf[k] = b)).catch(() => null));
  }
  S.init = async function () {
    if (S.ctx) { if (S.ctx.state === 'suspended') S.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    S.ctx = new AC();
    S.ext = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? 'ogg' : 'mp3';
    S.master = S.ctx.createGain(); S.master.connect(S.ctx.destination);
    S.busM = S.ctx.createGain(); S.busS = S.ctx.createGain(); S.busU = S.ctx.createGain();
    for (const b of [S.busM, S.busS, S.busU]) b.connect(S.master);
    S.apply();
    try { S.map = await (await fetch(BASE + 'sound-map.json')).json(); } catch (e) { S.map = null; return; }
    const R = S.map.rules.busVol; S.busM.gain.value = R.music; S.busS.gain.value = R.sfx; S.busU.gain.value = R.ui; S.duckV = 1;
    const names = new Set(); for (const k in S.map.events) for (const f of S.map.events[k].files) names.add(f);
    await Promise.all([...names].map(n => load(n, 'sfx'))); S.ready = true;
    if (S.wantMusic) S.music(S.wantMusic);
  };
  S.apply = function () { if (S.master) S.master.gain.setTargetAtTime(S.on ? S.vol : 0, S.ctx.currentTime, .03); save(); fmSync(); };
  S.setOn = v => { S.on = v; S.apply(); };
  S.setVol = v => { S.vol = v; S.apply(); };
  // 한 번 재생. o.pan -1~1(화면 좌우), o.far(카메라에서 먼 로봇: ×0.6), o.vol 배율, o.rate 배율, o.delay 초, o.file 특정 파일
  S.play = function (key, o = {}) {
    if (!S.ready || !S.on) return null; const e = S.map.events[key]; if (!e) return null;
    const now = S.ctx.currentTime;
    if (S.speed > 1) { if (/^(step|casing)/.test(key)) return null; if (now - (S.last[key] || -9) < .06) return null; }
    S.voices = S.voices.filter(v => v.end > now);
    if (S.voices.filter(v => v.key === key).length >= (e.max || 4)) return null;
    if (S.voices.length >= S.map.rules.maxVoices) { const v = S.voices.shift(); try { v.src.stop(); } catch (x) {} }
    S.last[key] = now;
    const files = o.file ? [o.file] : (o.all ? e.files : [e.files[(S.last['#' + key] = ((S.last['#' + key] || 0) + 1) % e.files.length)]]);
    let first = null;
    files.forEach((f, i) => {
      const b = S.buf['sfx/' + f]; if (!b) return;
      const src = S.ctx.createBufferSource(); src.buffer = b;
      src.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (e.pitch || 0));
      const g = S.ctx.createGain(); g.gain.value = (e.vol == null ? 1 : e.vol) * (o.vol == null ? 1 : o.vol) * (o.far ? .6 : 1);
      let node = g; if (S.ctx.createStereoPanner) { const p = S.ctx.createStereoPanner(); p.pan.value = Math.max(-.6, Math.min(.6, o.pan || 0)); g.connect(p); node = p; }
      src.connect(g); node.connect(/^ui\./.test(key) ? S.busU : S.busS);
      const t = now + (o.delay || 0) + (o.all ? i * (o.gap || 0) : 0); src.start(t);
      S.voices.push({ key, src, end: t + b.duration / src.playbackRate.value }); first = first || src;
    });
    return first;
  };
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
  // 배경 음악: 역할 이름(battle/boss/final/win/lose/result/title/assembly). 1초 동안 겹쳐 바꿈. boss는 앞부분(intro) 다음 반복
  S.music = async function (role) {
    S.wantMusic = role; if (!S.ready) return; if (S.musRole === role) return; S.musRole = role;
    const m = S.map.music[role]; const old = S.mus; S.mus = null;
    if (old) { old.g.gain.setTargetAtTime(0, S.ctx.currentTime, .35); setTimeout(() => { try { old.src.stop(); if (old.intro) old.intro.stop(); } catch (x) {} }, 1500); }
    if (!m) return;
    const [b, bi] = await Promise.all([load(m.file, 'music'), m.intro ? load(m.intro, 'music') : null]); if (!b || S.musRole !== role) return;
    const g = S.ctx.createGain(); g.gain.value = 0; g.connect(S.busM); g.gain.setTargetAtTime(S.duckV, S.ctx.currentTime, .3);
    const src = S.ctx.createBufferSource(); src.buffer = b; src.loop = !!m.loop; src.connect(g);
    let t = S.ctx.currentTime + .05, intro = null;
    if (bi) { intro = S.ctx.createBufferSource(); intro.buffer = bi; intro.connect(g); intro.start(t); t += bi.duration; }
    src.start(t); S.mus = { src, g, intro };
  };
  S.stopMusic = function () { S.musRole = null; S.wantMusic = null; if (S.mus) { const m = S.mus; m.g.gain.setTargetAtTime(0, S.ctx.currentTime, .3); setTimeout(() => { try { m.src.stop(); if (m.intro) m.intro.stop(); } catch (x) {} }, 1200); S.mus = null; } };
  // 궁극기·대사 동안 음악을 낮춤(1=원래, 0.35=낮춤)
  S.duck = function (v) { S.duckV = v; if (S.mus) S.mus.g.gain.setTargetAtTime(v, S.ctx.currentTime, .15); fmSync(); };
  // 파일 배경 음악(HTMLAudioElement): Web Audio 배정표 밖에서 만든 곡(서울 도심 전투 BGM 등)을 반복 재생한다.
  // 소리 켬(S.on)·소리 크기(S.vol)·궁극기 낮춤(S.duckV)을 그대로 따라가고, 브라우저가 누른 뒤에만 소리를 허락하면 다음 누름에서 다시 시작한다.
  const FM = { el: null, src: '', on: false, gain: .35, armed: false };
  function fmSync() {
    const el = FM.el; if (!el) return;
    el.volume = Math.max(0, Math.min(1, S.on ? S.vol * FM.gain * (S.duckV == null ? 1 : S.duckV) : 0));
    if (!FM.on) return;
    if (!S.on || el.volume <= 0) { if (!el.paused) el.pause(); return; }
    if (el.paused) { const p = el.play(); if (p && p.catch) p.catch(() => { FM.armed = true; }); }
  }
  function fmRetry() { if (FM.armed) { FM.armed = false; fmSync(); } }
  addEventListener('pointerdown', fmRetry, true); addEventListener('keydown', fmRetry, true);
  // o.gain = 소리 크기(0~1)에 곱할 배율. 기본 0.35라 효과음이 묻히지 않는다
  S.fileMusic = function (src, o = {}) {
    FM.gain = o.gain == null ? .35 : o.gain;
    if (!FM.el) { const el = new Audio(); el.loop = true; el.preload = 'auto'; FM.el = el; }
    if (FM.src !== src) { FM.src = src; FM.el.src = src; FM.el.load(); }
    FM.on = true; FM.el.loop = true; fmSync();
  };
  // 멈추고 처음으로 되돌림(전투 닫기·승부 확정 때)
  S.stopFileMusic = function () {
    FM.on = false; FM.armed = false; const el = FM.el; if (!el) return;
    el.pause(); try { el.currentTime = 0; } catch (x) {}
  };
  // 검사·디버그용 상태
  S.fileMusicState = function () { const el = FM.el; return el ? { on: FM.on, src: FM.src, paused: el.paused, volume: el.volume, time: el.currentTime, gain: FM.gain } : null; };
  window.SND = S;
})();
