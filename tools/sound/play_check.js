/* 체험판 소리 점검: 사람 귀 대신, 한 판을 자동으로 돌리며 "언제 무슨 소리가 실제로 울렸는지" 적고 같은 소리를 파일로 다시 만듦
 쓰기: node tools/sound/play_check.js [나올 폴더] [--fast] [--part=1|2|3|4|5|6|7|8]  (3 = 판3 보스 승리와 엔딩만. 4·5는 2탄(?slice=2): 4 = 격납고 부품 장착, 5 = 판3 어둑시니 등장, 6 = 소리 시험대, 7 = 시험장에서 근접 8종, 8 = 시험장에서 한 번 이기고 한 번 지기. 각각 1분 안.
     6 = 소리 시험대: 판3에서 계산을 멈추고 관통·튕김·연사·화학탄·지원 사격·보스 포를 2.5초마다 하나씩 울림. 무엇이 몇 초에 났는지는 log.json의 '화면' 줄)
   (판1 쪽과 판2 쪽을 따로 동시에 돌리면 빠름. --part 없이 부르면 둘을 동시에 돌려 하나로 이어 붙임)
   → log.json(재생 기록표) · mix.wav(게임과 같은 음량·겹침으로 만든 소리) · 요약은 화면에 출력
 방법: 화면 시계를 가짜 시계로 바꿔 1/60초씩 넘기고(기계가 느려도 실제 빠르기와 같은 소리), 3D 그리기는 끔.
   소리 장치(AudioContext) 대신 명령을 받아 적는 가짜를 끼웠다가, 끝나고 진짜 오프라인 장치에 그대로 되풀이함
 조종: 예고 원이 겹치면 완벽 반격, 궁극기는 차면 1초 뒤 누름. 판1 승리 → 보급 → 정찰 → 판2 패배 → 진 이유 → 격납고 */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../..'), args = process.argv.slice(2), OUT = path.resolve(args.find(a => !a.startsWith('--')) || '/tmp/sound-check'), FAST = args.includes('--fast'), PART = +((args.find(a => a.startsWith('--part=')) || '').slice(7)), S2 = PART > 3, SAVE = S2 ? 'robotArena.slice2Team.v1' : 'robotArena.sliceTeam.v2', STAGE = PART === 4 ? 1 : Math.min(3, PART);
fs.mkdirSync(OUT, { recursive: true });
if (!PART) {   // 두 판을 동시에 돌리고 이어 붙임
  const { spawn } = require('child_process'), go = n => new Promise(r => { const p = spawn(process.execPath, [__filename, path.join(OUT, 'part' + n), '--part=' + n, ...(FAST ? ['--fast'] : [])]); let t = ''; p.stdout.on('data', d => t += d); p.stderr.on('data', d => t += d); p.on('close', c => { console.log(`\n════ ${n}부 ════\n` + t); r(c); }); });
  Promise.all([go(1), go(2)]).then(c => { const w = [1, 2].map(n => fs.readFileSync(path.join(OUT, 'part' + n, 'mix.wav'))), L = [1, 2].map(n => JSON.parse(fs.readFileSync(path.join(OUT, 'part' + n, 'log.json')))), off = (w[0].length - 44) / 176400;
    const h = Buffer.from(w[0].subarray(0, 44)), n = w[0].length + w[1].length - 88; h.writeUInt32LE(36 + n, 4); h.writeUInt32LE(n, 40); fs.writeFileSync(path.join(OUT, 'mix.wav'), Buffer.concat([h, w[0].subarray(44), w[1].subarray(44)]));
    fs.writeFileSync(path.join(OUT, 'log.json'), '[\n' + [...L[0], ...L[1].map(e => ({ ...e, t: +(e.t + off).toFixed(2) }))].map(e => JSON.stringify(e)).join(',\n') + '\n]\n'); process.exit(Math.max(...c)); });
  return;
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, path.normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))); fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });

function inject() {
  const now = () => performance.now() / 1000, Real = window.OfflineAudioContext, dec = new Real(2, 1, 44100), urls = new WeakMap(), ops = [], ev = []; let id = 0;
  const ab = Response.prototype.arrayBuffer; Response.prototype.arrayBuffer = async function () { const b = await ab.call(this); urls.set(b, this.url); return b; };
  const op = (...a) => ops.push([now(), ...a]);
  const param = (n, k, v0) => { let v = v0; return { get value() { return v; }, set value(x) { v = x; op('set', n, k, x); }, setTargetAtTime(x, t, c) { v = x; op('target', n, k, x, t, c); return this; }, setValueAtTime(x, t) { v = x; op('at', n, k, x, t); return this; }, linearRampToValueAtTime(x, t) { v = x; op('ramp', n, k, x, t); return this; }, cancelScheduledValues(t) { op('cancel', n, k, t); return this; } }; };
  class Ctx {
    constructor() { this.destination = { __id: 0 }; this.sampleRate = 44100; this.state = navigator.userActivation.hasBeenActive ? 'running' : 'suspended'; ev.push({ t: now(), what: '장치', key: this.state }); }
    get currentTime() { return now(); }
    resume() { this.state = 'running'; ev.push({ t: now(), what: '장치', key: 'resume' }); return Promise.resolve(); } suspend() { this.state = 'suspended'; ev.push({ t: now(), what: '장치', key: 'suspend' }); return Promise.resolve(); }
    addEventListener() {}
    decodeAudioData(b, ok, no) { const u = urls.get(b); const p = dec.decodeAudioData(b).then(x => { x.__url = u; ok && ok(x); return x; }); if (no) p.catch(no); return p; }
    node(kind, ps) { const n = { __id: ++id, connect(t) { op('connect', n.__id, t.__id); return t; }, disconnect() {} }; op('new', n.__id, kind); for (const k in ps) n[k] = param(n.__id, k, ps[k]); return n; }
    createGain() { return this.node('Gain', { gain: 1 }); } createStereoPanner() { return this.node('StereoPanner', { pan: 0 }); }
    createWaveShaper() { const n = this.node('WaveShaper', {}); Object.defineProperty(n, 'curve', { set: v => op('curve', n.__id, v) }); return n; }
    createDynamicsCompressor() { return this.node('DynamicsCompressor', { threshold: -24, knee: 30, ratio: 12, attack: .003, release: .25 }); }
    createBufferSource() { const n = this.node('BufferSource', { playbackRate: 1 }); let buf = null, loop = false;
      Object.defineProperties(n, { buffer: { get: () => buf, set: b => { buf = b; op('buffer', n.__id, b.__url); } }, loop: { get: () => loop, set: v => { loop = v; op('loop', n.__id, v); } } });
      n.start = (t = now(), o = 0) => op('start', n.__id, t, o); n.stop = (t = now()) => op('stop', n.__id, t); return n; }
  }
  window.AudioContext = window.webkitAudioContext = Ctx;
  // 게임이 부른 소리 이름 기록(안 난 것도 이유와 함께)
  let S; Object.defineProperty(window, 'SND', { configurable: true, get: () => S, set: v => { S = v; const w = (k, f) => { const o = S[k]; S[k] = function (...a) { return f(o, a); }; };
    const at = () => { const b = window.RA && RA.B3; return b && b.S ? { bt: +b.S.time.toFixed(2), cine: b.cine ? b.cine.k : '' } : {}; };
    w('play', (o, a) => { const r = o.apply(S, a), e = S.map && S.map.events[a[0]]; ev.push({ t: now(), what: '효과', key: a[0], ok: !!r, vol: (e && e.vol != null ? e.vol : 1) * ((a[1] || {}).vol == null ? 1 : a[1].vol), delay: (a[1] || {}).delay || 0, why: r ? '' : !S.ctx ? '장치 없음' : !S.on ? '소리 끔' : !S.map ? '배정표 전' : !e ? '키 없음' : !S.ready ? '준비 전' : '겹침 제한', ...at() }); return r; });
    const L = {}; w('loop', (o, a) => { const r = o.apply(S, a), on = !!(a[2] && S.loops[a[0]]); if (!!L[a[0]] !== on) { L[a[0]] = on; ev.push({ t: now(), what: '반복', key: a[1], id: a[0], ok: true, on, ...at() }); } return r; });
    w('stopLoops', (o, a) => { for (const k in L) if (L[k]) { L[k] = 0; ev.push({ t: now(), what: '반복', key: k, id: k, ok: true, on: false }); } return o.apply(S, a); });
    w('music', (o, a) => { ev.push({ t: now(), what: '음악', key: a[0], ok: true, same: S.musRole === a[0], ...at() }); return o.apply(S, a); }); w('stopMusic', (o, a) => { ev.push({ t: now(), what: '음악', key: '(끔)', ok: true }); return o.apply(S, a); });
    w('duck', (o, a) => { ev.push({ t: now(), what: '음악 낮춤', key: String(a[0]), ok: true }); return o.apply(S, a); }); } });
  // 그리기 끄기
  for (const G of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) if (G && G.prototype[k]) { const o = G.prototype[k]; G.prototype[k] = function (...a) { if (!window.__nodraw) return o.apply(this, a); }; }
  setInterval(() => { const b = window.RA && RA.B3, no = o => { if (o && !o.__no) { o.__no = 1; const f = o.render; o.render = function (...a) { if (!window.__nodraw) return f.apply(this, a); }; } }; if (b) { no(b.ren); no(b.comp); } }, 50);
  window.__snd = { ev, ops, mark: k => ev.push({ t: now(), what: '화면', key: k }) };
  // 자동 조종
  let rdy = 0, seen = 0, S1 = null; const once = {}; setInterval(() => { const b = window.RA && RA.B3; if (!b || !b.S || !window.__auto) return;
    if (b.S !== S1) { S1 = b.S; seen = 0; } for (; seen < b.S.events.length; seen++) { const e = b.S.events[seen]; if (e.type !== 'shot') ev.push({ t: now(), what: '전투', key: e.type, who: e.who, part: e.part, kind: e.kind || e.grade, bt: +b.S.time.toFixed(2) }); }
    const r = window.RING3 && RING3.state(); if (r && window.__auto === 'win' && !b.cine && r.rem <= .03) { const q = document.querySelector(`#b3d [data-o3="${r.key}"]`); if (q && !q.disabled) q.click(); }
    const u = document.getElementById('b3ult'); if (u && !u.disabled) { if (!rdy) rdy = now(); else if (now() - rdy > 1) { rdy = 0; u.click(); } } else rdy = 0; }, 16);
  // 되풀이해서 소리 파일로(16비트 스테레오)
  window.__render = async (t0, t1) => {
    const SR = 44100, c = new Real(2, Math.ceil((t1 - t0) * SR), SR), N = { 0: c.destination }, bufs = {}, u = [...new Set(ops.filter(o => o[1] === 'buffer').map(o => o[3]))];
    await Promise.all(u.map(async x => { bufs[x] = await dec.decodeAudioData(await ab.call(await fetch(x))); })); const T = t => Math.max(0, t - t0);
    for (const [t, k, n, ...a] of ops) { const x = N[n];
      if (k === 'new') N[n] = c['create' + a[0]](); else if (k === 'connect') x.connect(N[a[0]]); else if (k === 'buffer') x.buffer = bufs[a[0]]; else if (k === 'loop') x.loop = a[0]; else if (k === 'curve') x.curve = a[0];
      else if (k === 'set') { if (T(t) === 0 || /Compressor/.test(x.constructor.name)) x[a[0]].value = a[1]; else x[a[0]].setValueAtTime(a[1], T(t)); } else if (k === 'target') x[a[0]].setTargetAtTime(a[1], T(a[2]), a[3]); else if (k === 'at') x[a[0]].setValueAtTime(a[1], T(a[2])); else if (k === 'ramp') x[a[0]].linearRampToValueAtTime(a[1], T(a[2])); else if (k === 'cancel') x[a[0]].cancelScheduledValues(T(a[1]));
      else if (k === 'start') x.start(T(a[0]), a[1]); else if (k === 'stop') x.stop(T(a[0])); }
    const b = await c.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), o = new Int16Array(b.length * 2); let clip = 0; const over = {};
    for (let i = 0; i < b.length; i++) { for (const [j, v] of [[0, L[i]], [1, R[i]]]) { if (Math.abs(v) > 1) { clip++; const s = Math.floor(i / SR * 10) / 10; over[s] = Math.max(over[s] || 0, Math.abs(v)); } o[i * 2 + j] = Math.max(-1, Math.min(1, v)) * 32767; } }
    window.__pcm = new Uint8Array(o.buffer); return { bytes: window.__pcm.length, clip, over };
  };
}

(async () => {
  await new Promise(r => server.listen(0, r)); const url = `http://localhost:${server.address().port}/prototype/assembly-3d.html?${PART >= 7 ? 'slice=3&lab=1&flow=0&notitle=1' : 'slice=' + (S2 ? 2 : 1)}${PART >= 7 ? '&coach=0' : S2 ? '&coach=0&flow=0' : ''}`;
  const br = await require('playwright').chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), pg = await (await br.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); pg.setDefaultTimeout(120000);
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('response', r => { if (r.status() >= 400 && /sounds/.test(r.url())) errs.push('파일 없음 ' + r.url()); });
  await pg.addInitScript(inject); await pg.clock.install({ time: 0 });
  await pg.goto(url); if (PART >= 7) await pg.waitForFunction(() => window.LAB && LAB.ready); else if (PART > 1) { await pg.waitForFunction(() => window.__garageReady); await pg.evaluate(() => document.querySelector('#gStart').click()); await pg.evaluate(([PART, k, guns]) => { const s = JSON.parse(localStorage.getItem(k) || '{}'); if (guns) { const r = { legs: '캐터필러 하체', body: '로리카 바디', head: '정찰 헤드', weps: guns.map((name, slot) => ({ name, ammo: '철갑탄', slot })) }; Object.assign(s, { team: [r, r, r].map(q => JSON.parse(JSON.stringify(q))), cur: 0 }); } localStorage.setItem(k, JSON.stringify({ ...s, cleared: PART - 1, enemy: '판' + PART })); }, [STAGE, SAVE, PART > 4 ? ['컬버린 대구경 포', '다총열 기관포', '바이퍼 화학 분사기'] : null]); await pg.reload(); } if (PART < 7) await pg.waitForFunction(() => window.__garageReady && !document.querySelector('#gGo').disabled);
  await pg.evaluate(() => { window.__nodraw = true; }); await pg.clock.pauseAt(await pg.evaluate(() => Date.now() + 1500));
  const mark = k => { console.log(k); return pg.evaluate(k => __snd.mark(k), k); }, ev = f => pg.evaluate(f);
  // 초 단위로 시계를 넘김. 파일 받기는 진짜 시간이 걸리므로 넘길 때마다 조금 쉼
  const run = async (s, stop) => { for (let i = 0; i < s * 4; i++) { await pg.clock.runFor(250); await new Promise(r => setTimeout(r, 15)); if (stop && await pg.evaluate(stop)) return true; } return !stop; };
  const at = async s => { const p = await pg.evaluate(s => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s); if (!p) throw new Error('없음 ' + s); return p; };
  const click = async s => pg.mouse.click(...await at(s));   // 진짜 마우스 클릭(버튼 소리는 사람이 누른 것만 남)
  const t0 = await ev(() => performance.now() / 1000), bp0 = PART < 7 && await ev(() => __blueprint.get());
  if (PART === 1) {
    await mark('제목'); await run(3); await mark('첫 클릭 = 출격 준비'); await click('#gStart'); await run(8);
    for (let i = 0; i < 4; i++) { await mark('부품 칸 ' + (i + 1)); await click(`#gPT button:nth-child(${i + 1})`); await run(1); if (await pg.locator('#gList .g-pc:not(.on)').count()) { await click('#gList .g-pc:not(.on) h4'); await run(1); if (await pg.locator('#gList .eq').count()) await click('#gList .eq'); await run(1.5); } }
    await pg.evaluate(() => { for (const b of document.querySelectorAll('#gTabs button')) if (/1호/.test(b.textContent)) b.dataset.t = 1; });
    await pg.evaluate(b => __blueprint.set(b), bp0);
  } else if (PART < 7) { await click('#gPick'); await run(.3); await click('#gPicks button:nth-child(' + STAGE + ')'); await run(3); }
  const battle = async (name, auto, weak) => {
    await mark(name + ' 전투'); await ev(auto === 'win' ? () => { window.__auto = 'win'; } : () => { window.__auto = 'lose'; }); let ok = false;
    for (let i = 0; i < 600 && !ok; i++) { await run(.25); ok = await ev(() => !!(RA.B3 && RA.B3.S)); if (!ok && await pg.locator('#gOver button').count()) await pg.evaluate(() => document.querySelector('#gOver button').click()); await new Promise(r => setTimeout(r, 200)); }
    if (!ok) throw new Error('전투가 안 열림'); let done = false;
    for (let i = 0; i < 700 && !done; i++) { await run(1); const x = await ev(() => ({ r: document.getElementById('b3d').dataset.result, o: document.getElementById('b3end').classList.contains('open'), t: RA.B3 && RA.B3.S.time, rd: RA.B3 && RA.B3.M.round })); done = x.r && x.o;
      if (x.t > weak && !done) await pg.evaluate(s => { const b = RA.B3; if (b.cine) return; const h = b.S[s].hp; h.body = Math.min(h.body, 5); }, auto === 'win' ? 'B' : 'A');
      if (await pg.locator('#b3pit.open button').count()) await pg.evaluate(() => document.querySelector('#b3pit button').click()); }
    if (!done) throw new Error('전투가 안 끝남'); await mark(name + ' 결과: ' + await ev(() => document.getElementById('b3d').dataset.result));
  };
  // 2탄 장착: 카드를 누르고 빛나는 자리를 누름(사람이 하는 그대로). 무기는 마지막에 하나 떼어 봄
  const attach = async () => {
    for (const [i, n] of ['하체', '바디', '관제 모듈', '무기'].entries()) { await mark(n + ' 칸'); await click(`#gPT button:nth-child(${i + 1})`); await run(1);
      for (let j = 1; j <= 2; j++) { const c = `#gList .g-pc:nth-child(${j}) h4`; if (!await pg.locator(c).count()) break; await click(c); await run(.6); const b = pg.locator('#gSlots button:not(:disabled)'); if (!await b.count()) { console.log('자리 없음', n, j); continue; }
        await mark(`${n} ${j} 장착`); await click('#gSlots button:not(:disabled)'); await run(2.5); } }
    if (await pg.locator('button[title=떼기]').count()) { await mark('무기 떼기'); await click('button[title=떼기]'); await run(2); }
  };
  const entrance = async () => { await mark('판3 출격'); let on = 0;
    for (let i = 0; i < 900; i++) { await run(.25); const x = await ev(() => { const c = RA.B3 && RA.B3.cine, t = window.ENTRY3 && ENTRY3.state(); return { k: c && c.k, b: c && c.k === 'entry' && c.w === 'B' && !RA.B3.dry && c.t > 0 && t && t.board, S: !!(RA.B3 && RA.B3.S) }; }); if (x.b === 'titan' && !on) { on = 1; await mark('어둑시니 등장'); } if (on === 1 && x.b !== 'titan') { on = 2; await mark('등장 끝'); await run(6); return; }
      if (!x.S) { if (await pg.locator('#gOver button').count()) await pg.evaluate(() => document.querySelector('#gOver button').click()); await new Promise(r => setTimeout(r, 200)); } }
    throw new Error('어둑시니 등장이 안 나옴'); };
  // 소리 시험대: 계산(SIM.step)을 멈춰 두고 사건을 하나씩 넣음. 화면과 소리는 게임 코드 그대로
  const bench = async () => {
    for (let i = 0; i < 900; i++) { await run(.25); if (await ev(() => !!(RA.B3 && RA.B3.S && !RA.B3.hold && !RA.B3.cine && !RA.B3.Q.length && RA.B3.t > 1))) break; if (await pg.locator('#gOver button').count()) await pg.evaluate(() => document.querySelector('#gOver button').click()); await new Promise(r => setTimeout(r, 100)); }
    await ev(() => { const M = RA.SIM, S = RA.B3.S; M.step = q => { q.time += M.C.dt; }; M.aiOrders = () => {}; SND.stopMusic(); for (const w of 'AB') S[w].moving = false;
      window.__shot = (d, o, fx) => setTimeout(() => { const w = o.who || 'A', f = w === 'A' ? 'B' : 'A'; S.events.push({ t: S.time, arrive: S.time + .12, type: 'shot', who: w, part: 'body', dmg: 12, from: S[w].x, fromY: S[w].y, to: S[f].x, gun: 'weapon', ...o }); if (fx) S.events.push({ t: S.time, type: 'ammoFx', who: f, part: 'body', ammo: fx[0], fx: fx[1], dur: 2, val: 1, r: o.blast && o.blast.r }); }, d * 1000);
      window.__sup = (kind, n) => { for (let i = 0; i < n; i++) S.events.push({ t: S.time, type: 'support', who: 'A', foe: 'B', name: '1호기', kind, part: 'body', res: kind === '화학' ? 'chem' : i ? 'pen' : 'bounce', dmg: 8, arrive: S.time + 1.2 + i * .15 }); }; });
    await run(2.5);
    const J = [['대구경 관통', () => __shot(0, { kind: '대구경', res: 'pen', dmg: 70 }, ['ap', 'pierce'])], ['대구경 튕김', () => __shot(0, { kind: '대구경', res: 'bounce', dmg: 3 }, ['ap', 'bounce'])],
      ['기관포 연사 관통', () => { for (let i = 0; i < 14; i++) __shot(i * .09, { kind: '소구경', gun: 'weapon2', res: 'pen', dmg: 4 }); }], ['기관포 연사 튕김', () => { for (let i = 0; i < 14; i++) __shot(i * .09, { kind: '소구경', gun: 'weapon2', res: 'bounce', dmg: 1 }); }],
      ['고폭', () => { const b = RA.B3.S.B; __shot(0, { kind: '대구경', ammo: 'he', res: 'pen', dmg: 50, blast: { x: b.x, y: b.y, r: 6.5, covers: [], hit: true } }, ['he', 'blast']); }],
      ['바이퍼 보통 사격', () => { for (let i = 0; i < 2; i++) __shot(i * 1.1, { kind: '화학', gun: 'weapon3', res: 'chem' }); }],
      ...[['부식액', 'acid', 'melt'], ['소이액', 'fire', 'heat'], ['전도 연무', 'emp', 'shock'], ['점착액', 'slow', 'stick']].map(([n, a, f]) => [n, `__shot(0,{kind:'화학',gun:'weapon3',ammo:'${a}',res:'chem'},['${a}','${f}'])`]),
      ['지원 사격 포', () => __sup('대구경', 3)], ['지원 사격 기관포', () => __sup('소구경', 6)], ['지원 사격 화학', () => __sup('화학', 2)],
      ['우리 대구경 포(빗나감)', () => __shot(0, { kind: '대구경', res: 'dodge' })], ['어둑시니 궤도포(빗나감)', () => __shot(0, { who: 'B', kind: '대구경', res: 'dodge' })], ['어둑시니 발사구 4연장', () => { for (let i = 0; i < 4; i++) __shot(i * .12, { who: 'B', gun: 'weapon2', kind: '미사일', res: 'dodge' }); }]];
    for (const [n, f] of J) { await mark('▶ ' + n); await pg.evaluate(f); await run(2.5); }
    // 노획: 2호기와 똑같은 기체를 부순 적으로 삼아 정비 화면을 열고, 부품마다 집어서 붙임
    await ev(() => { const M = RA.B3.M; window.__loot.open(M, { ...M.my[1], hp: null, name: '적' }, () => {}); });
    for (let i = 0; i < 150 && !await pg.locator("#loot .foe button").count(); i++) { await run(.05); await new Promise(r => setTimeout(r, 200)); }
    for (const [n, q] of [['노획 하체', 'legs'], ['노획 관제 모듈', 'head'], ['노획 무기', 'weapon']]) {
      if (!await pg.evaluate(q => { const b = document.querySelector(`#loot .foe button[data-loot^=${q}]`); if (b) b.click(); return !!b; }, q)) { console.log('노획 단추 없음', n); continue; }
      await run(.8); await mark('▶ ' + n); await ev(() => document.querySelector('#loot .mine button').click()); await run(2.5); }
  };
  // 근접 8종: 시험장의 철퇴 기체로 이름만 바꿔 가며 휘두르고 맞힘. 소리는 이름으로 고르므로 동작은 철퇴 것(관통 두 번, 방패 막음 한 번)
  const melee = async () => {
    await pg.mouse.click(640, 300); await ev(() => { SND.init(); Object.assign(LAB.cfg, { place: 'mid', dist: 5, mode: 'still' }); window.__b0 = RA.B3.S; LAB.cfg.me.body = '로리카 바디'; LAB.cfg.me.weps = ['공성 철퇴']; LAB.restart(); }); for (let i = 0; i < 200 && await ev(() => RA.B3.S === __b0); i++) { await run(.25); await new Promise(r => setTimeout(r, 50)); }
    for (let i = 0; i < 400; i++) { await run(.25); if (await ev(() => { const b = RA.B3; if (b && b.cine) b.cine.skip = true; return !!(b && b.S && b.S.time > .3); })) break; await new Promise(r => setTimeout(r, 60)); }
    await ev(() => { const M = RA.SIM, S = RA.B3.S; M.step = q => { q.time += M.C.dt; }; M.aiOrders = () => {}; SND.stopMusic(); S.B.x = S.A.x + 4; }); await run(1);
    for (const n of ['도검', '도끼', '공성 철퇴', '플라즈마 절단기', '유압 브레이커', '랜스', '할버드', '바디시']) {
      await mark('▶ ' + n); let k = 0;
      for (const res of ['pen', 'pen', 'block']) { await pg.evaluate(([n, res, h]) => { const S = RA.B3.S; RA.B3.R.A.spec.equip[0].key = n; S.events.push({ t: S.time, arrive: S.time, type: 'shot', who: 'A', kind: '근접', gun: 'weapon', part: 'body', dmg: 20, res, from: S.A.x, fromY: S.A.y, to: S.B.x, ...(h ? { halberd: h } : {}) }); }, [n, res, n === '할버드' && (k++ % 2 ? 'chop' : 'thrust')]); await run(1.25); } }
  };
  // 시험장 승패: 시작하자마자 한쪽 내구를 5로 낮춰 끝내고, 결과 뒤 7초까지 들음
  const labEnd = async () => {
    await pg.mouse.click(640, 300); await ev(() => SND.init());
    for (const [n, w] of [['승리', 'B'], ['패배', 'A']]) {
      await ev(() => { window.__b0 = RA.B3.S; delete document.getElementById('b3d').dataset.result; LAB.restart(); }); for (let i = 0; i < 200 && await ev(() => RA.B3.S === __b0); i++) { await run(.25); await new Promise(r => setTimeout(r, 50)); }
      await mark('▶ ' + n); let r = null;
      for (let i = 0; i < 400 && !r; i++) { await run(.5); r = await pg.evaluate(w => { const b = RA.B3; if (!b || !b.S) return null; if (b.cine && b.cine.k !== 'final') b.cine.skip = true; if (b.S.time > 1 && !b.cine) { const o = w === 'A' ? 'B' : 'A'; for (const k in b.S[w].hp) b.S[w].hp[k] = Math.min(b.S[w].hp[k], 5); b.S[o].hp.body = Math.max(b.S[o].hp.body, 200); } return document.getElementById('b3d').dataset.result; }, w); }
      await mark('결과 ' + r); await run(7); }
  };
  let fail = null;
  try {
    if (PART === 7) await melee(); else if (PART === 8) await labEnd(); else if (PART === 4) await attach(); else if (PART === 5) { await click('#gGo'); await entrance(); } else if (PART === 6) { await click('#gGo'); await bench(); }
    else if (PART === 1) { await click('#gGo'); await battle('판1', 'win', FAST ? 8 : 25); await run(14);
      await pg.mouse.move(...await at('#b3end [data-b]')); await run(.5); await click('#b3end [data-b]'); await run(1.5);
      await mark('정찰'); await click('#b3end [data-a=next]'); await run(5); }
    else if (PART === 3) { await click('#gGo'); await battle('판3', 'win', FAST ? 8 : 20); await run(20); }
    else { await click('#gGo'); await battle('판2', 'lose', FAST ? 8 : 20); await run(6); await mark('격납고로'); await click('#b3end [data-a=garage]'); await run(5); }
  } catch (e) { fail = e; console.log('중단:', e.message); await pg.screenshot({ path: path.join(OUT, 'fail.png') }).catch(() => {}); }
  const t1 = await ev(() => performance.now() / 1000), log = (await ev(() => __snd.ev)).map(e => ({ ...e, t: +(e.t - t0).toFixed(2) }));
  fs.writeFileSync(path.join(OUT, 'log.json'), '[\n' + log.map(e => JSON.stringify(e)).join(',\n') + '\n]\n');
  await pg.clock.resume(); const R = await pg.evaluate(([a, b]) => __render(a, b), [t0, t1]), ch = []; for (let i = 0; i < R.bytes; i += 6e6) ch.push(Buffer.from(await pg.evaluate(([i, n]) => { let s = ''; const p = __pcm.subarray(i, i + n); for (let k = 0; k < p.length; k += 32766) s += btoa(String.fromCharCode(...p.subarray(k, k + 32766))); return s; }, [i, 6e6]), 'base64'));
  const pcm = Buffer.concat(ch), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40); fs.writeFileSync(path.join(OUT, 'mix.wav'), Buffer.concat([h, pcm]));
  await br.close(); server.close();
  // 요약
  const n = {}; for (const e of log) if (e.what === '효과') { const q = n[e.key] || (n[e.key] = { 남: 0 }); if (e.ok) q.남++; else q[e.why] = (q[e.why] || 0) + 1; }
  console.log('\n[효과음]'); for (const k of Object.keys(n).sort()) console.log(' ', k, JSON.stringify(n[k]));
  console.log('[음악·화면]'); for (const e of log) if (/음악|화면|장치/.test(e.what)) console.log(' ', e.t, e.what, e.key, e.same ? '(그대로)' : '');
  console.log(`[찌그러짐] 넘친 표본 ${R.clip}개, 넘친 순간(초:크기)`, Object.entries(R.over).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([t, v]) => t + ':' + v.toFixed(2)).join(' '));
  if (errs.length) console.log('[오류]', [...new Set(errs)].join('\n')); process.exit(fail || errs.length ? 1 : 0);
})();
