/* 이야기 장면 찍기. 게임 전장을 손으로 넘기는 시계로 한 장씩 찍어 mp4로 묶음(소리 없음, 소리는 게임이 냄).
   찍기   node tools/story/record.js 찍기 o1 o3 …      → 장면별 영상 $STORY_TMP/o1.mp4 (한 번에 한 전장씩, 여러 개를 나눠 동시에 돌리면 빠름)
   보기   node tools/story/record.js 보기 o1 0.5,2 …   → 그 시각의 그림만 $STORY_TMP/o1-0.5.jpg
   묶기   node tools/story/record.js 묶기              → prototype/scenes/v3/story/ 의 open·bridge2·bridge3·end.mp4와 정지 그림
   장면 자리·길이는 shots.js(전장), extra.js(격납고·부산), 전장 바꿔 읽기는 patches.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { spawn, execFileSync } = require('child_process'), open = require('./open-lab.js'), P = require('./patches.js');
const FPS = 24, TMP = process.env.STORY_TMP || '/tmp/story', OUT = path.join(__dirname, '../../prototype/scenes/v3/story'), X264 = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-movflags', '+faststart', '-an'];
/** 묶음: 이름 → [장면들, 화질(작을수록 좋음)] */
const CUTS = { open: [['o1', 'o2', 'o3', 'o4', 'o5'], 27], bridge2: [['a1', 'a2'], 28], bridge3: [['b1', 'b2'], 27], end: [['e1', 'e2', '검정', 'e4', 'e5'], 26] };
const EXTRA = { o4: 'lobby.html?slice=3', o5: 'lobby.html?slice=3', e4: '../tools/story/busan.html', e5: '../tools/story/busan.html' };
const js = f => path.join(__dirname, f), jpg = v => Buffer.from(v.split(',')[1], 'base64');

/** 장면 하나를 열어 { len, frame(t, dt) → jpg } 를 줌 */
async function stage(on) {
  const { pg, close } = await open({ url: `assembly-3d.html?slice=3&lab=1&look=1&flow=0&coach=0&notitle=1&variant=${encodeURIComponent(P[on].v)}`, patch: P[on].p });
  await pg.waitForFunction(() => window.LAB && LAB.ready && LAB.look && LAB.look.placed.size >= 4, null, { timeout: 180000, polling: 500 });
  await pg.addScriptTag({ path: js('shots.js') }); await pg.addScriptTag({ path: js('stage.js') }); await pg.waitForTimeout(1500); await pg.evaluate(() => __vc.start());
  return { close, async play(n) { await pg.evaluate(n => { STAGE.play(n); for (let i = 0; i < 3; i++) STAGE.step(.01); STAGE.play(n); }, n); },
    async frame(n, t, dt) { const [e, v] = await pg.evaluate(ms => { const e = STAGE.step(ms); return [e, STAGE.grab()]; }, dt * 1000); if (e) throw new Error(e); return jpg(v); } };
}
async function extra(n) {
  const lobby = !EXTRA[n].includes('busan'), { pg, close } = await open({ url: EXTRA[n] });
  await pg.waitForFunction(lobby ? () => window.__lobby && __lobby.full : () => document.title === 'ready', null, { timeout: 150000, polling: 300 });
  if (lobby) await pg.evaluate(() => __lobby.sleep(true)); await pg.addScriptTag({ path: js('extra.js') });
  return { close, async play() {}, async frame(n, t, dt) { return jpg(await pg.evaluate(a => EXSTEP(...a), [n, t, dt])); } };
}
function lengths() { const w = { document: { createElement: () => ({ getContext: () => ({}) }) } }; w.window = w; vm.runInNewContext(fs.readFileSync(js('shots.js')) + '\n' + fs.readFileSync(js('extra.js')), w); return { ...w.SHOTS, ...w.EXTRA }; }

async function shoot(names, look) {
  const S = lengths(), groups = {}; for (const n of names) (groups[EXTRA[n] || S[n].on] ||= []).push(n); fs.mkdirSync(TMP, { recursive: true });
  for (const k in groups) {
    const p = EXTRA[groups[k][0]] ? await extra(groups[k][0]) : await stage(k);
    for (const n of groups[k]) {
      const t0 = Date.now(); await p.play(n);
      if (look) { let c = 0; for (const t of look) { let v; const m = Math.max(1, Math.ceil((t - c) / .1)), d = (t - c) / m; for (let i = 0; i < m; i++) v = await p.frame(n, c += d, d); fs.writeFileSync(path.join(TMP, `${n}-${t}.jpg`), v); } continue; }
      const N = Math.round(S[n].len * FPS), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', path.join(TMP, n + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok, no) => ff.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()));
      for (let i = 0; i < N; i++) if (!ff.stdin.write(await p.frame(n, (i + 1) / FPS, 1 / FPS))) await new Promise(r => ff.stdin.once('drain', r));
      ff.stdin.end(); await done; console.log(n, N + '장', Math.round((Date.now() - t0) / 1000) + '초');
    }
    await p.close();
  }
}
function pack(only) {
  fs.mkdirSync(OUT, { recursive: true }); const S = lengths();
  for (const c in CUTS) { if (only.length && !only.includes(c)) continue; const [names, crf] = CUTS[c], out = path.join(OUT, c + '.mp4'), list = path.join(TMP, c + '.txt'); if (names.includes('검정')) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', `color=0x05080d:s=1280x720:r=${FPS}:d=3.6`, '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', path.join(TMP, '검정.mp4')]);
    fs.writeFileSync(list, names.map(n => `file '${path.join(TMP, n + '.mp4')}'`).join('\n'));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, ...X264, '-crf', crf, '-g', '48', out]);
    for (const n of names.filter(n => S[n])) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(S[n].still || S[n].len * .5), '-i', path.join(TMP, n + '.mp4'), '-frames:v', '1', '-q:v', '5', path.join(OUT, n + '.jpg')]);
    console.log(c, (fs.statSync(out).size / 1e6).toFixed(2) + 'MB', names.map(n => S[n] ? S[n].len : 3.6).join('+')); }
  const bg = path.join(TMP, 'bg-0.3.jpg'); if (fs.existsSync(bg)) fs.copyFileSync(bg, path.join(OUT, 'end-bg.jpg'));   // 끝 화면 바탕: 먼저 '보기 bg 0.3'
}
const [, , cmd, ...a] = process.argv;
(cmd === '찍기' ? shoot(a) : cmd === '보기' ? shoot([a[0]], a[1].split(',').map(Number)) : cmd === '묶기' ? Promise.resolve(pack(a)) : Promise.reject(new Error('찍기 | 보기 | 묶기'))).then(() => process.exit(0), e => { console.error(e); process.exit(1); });
