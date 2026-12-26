// PC 데모 클라이언트 만들기: cd client && npm install && node build.js
// 1) 저장소의 본편 시험판 파일을 client/game/ 으로 복사 (조립·3D 전투·전투 계산·소리·글꼴·설정)
// 2) Electron으로 윈도우용 프로그램을 만들어 client/out/로봇투기장-데모-윈도우.zip 으로 묶음
// 옵션: --stage-only  복사만 (npm start로 바로 켜 볼 때)
//       --platform=linux|darwin|win32  다른 운영체제용 (기본 win32)
//       --webview  작은 윈도우판(약 40MB): 윈도우에 들어 있는 Edge WebView2로 띄움. Go 1.22 이상 필요(webview/main.go)
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const HERE = __dirname, ROOT = path.join(HERE, '..'), GAME = path.join(HERE, 'game'), OUT = path.join(HERE, 'out');
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const platform = arg('platform') || 'win32';

// 1) 게임 파일 복사. 개발용 시안(model-compare, maps)과 큰 원본 소리는 넣지 않는다
fs.rmSync(GAME, { recursive: true, force: true });
const copy = (from, to = from) => fs.cpSync(path.join(ROOT, from), path.join(GAME, to), { recursive: true });
// prototype의 js와 css는 모두 넣음(파일 이름을 하나씩 적었더니 새로 나눈 feel3.js 등이 PC 판에서 빠졌음)
for (const f of ['assembly-3d.html', ...fs.readdirSync(path.join(ROOT, 'prototype')).filter(x => /\.(js|css)$/.test(x) && x !== 'battle-test.js'), 'mecha-one.html', 'mecha-one', 'vendor', 'models', 'maps', 'scenes']) copy('prototype/' + f);
copy('config');
copy('robot-parts.json');
copy('assets/sounds/sound-map.json');
fs.cpSync(path.join(ROOT, 'assets/sounds/demo'), path.join(GAME, 'assets/sounds/demo'), { recursive: true, filter: f => path.basename(f) !== 'mp3' }); // 프로그램 안 크롬은 ogg를 읽으므로 mp3는 뺌
copy('docs/CREDITS.md', 'CREDITS.md');

let sha = '', when = new Date().toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long' });
try { sha = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT }).toString().trim(); } catch (e) {}
const start = fs.readFileSync(path.join(HERE, 'start.html'), 'utf8').replace('__BUILD_INFO__', `${when} 판${sha ? ' · ' + sha : ''} · 개발 중인 비공개 시험판`);
fs.writeFileSync(path.join(GAME, 'start.html'), start);

let n = 0, bytes = 0;
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; } } };
walk(GAME);
console.log(`게임 파일 복사: client/game/ (파일 ${n}개, ${(bytes / 1048576).toFixed(1)}MB)`);
if (process.argv.includes('--stage-only')) process.exit(0);

// 2-가) 작은 윈도우판: 게임 파일을 exe 안에 넣음. 크롬을 통째로 넣지 않아 Electron판(약 175MB)보다 훨씬 작음
if (process.argv.includes('--webview')) {
  const WV = path.join(HERE, 'webview'), wg = path.join(WV, 'game'), dir = path.join(OUT, 'RobotArena-Demo-small');
  fs.rmSync(wg, { recursive: true, force: true }); fs.cpSync(GAME, wg, { recursive: true });
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  execFileSync('go', ['build', '-trimpath', '-ldflags', `-H windowsgui -s -w -X main.version=${sha}`, '-o', path.join(dir, 'RobotArena.exe'), '.'],
    { cwd: WV, stdio: 'inherit', env: { ...process.env, GOOS: 'windows', GOARCH: 'amd64', CGO_ENABLED: '0' } });
  fs.writeFileSync(path.join(dir, '읽어 주세요.txt'), '로봇 투기장 데모 (작은 판)\r\n\r\nRobotArena.exe 를 두 번 누르면 시작해요.\r\n윈도우 10·11에 들어 있는 Microsoft Edge WebView2로 화면을 띄워요. 없으면 내려받는 페이지가 열려요.\r\n저장한 기체는 %LOCALAPPDATA%\\RobotArenaDemo 에 남아요.\r\nF11 전체 화면, F1 첫 화면.\r\n');
  const zip = path.join(OUT, '로봇투기장-데모-윈도우-작은판.zip'); fs.rmSync(zip, { force: true });
  execFileSync('zip', ['-qry', zip, path.basename(dir)], { cwd: OUT });
  fs.rmSync(wg, { recursive: true, force: true });
  console.log(`완성: ${path.relative(ROOT, zip)} (${(fs.statSync(zip).size / 1048576).toFixed(0)}MB)`);
  process.exit(0);
}

// 2) 프로그램 만들기
(async () => {
  const { packager } = require('@electron/packager');
  fs.mkdirSync(OUT, { recursive: true }); fs.rmSync(path.join(OUT, 'RobotArena-Demo-' + platform + '-x64'), { recursive: true, force: true });
  const [dir] = await packager({
    dir: HERE, out: OUT, name: 'RobotArena-Demo', platform, arch: 'x64', overwrite: true, asar: true, prune: true,
    executableName: 'RobotArena', appCopyright: '로봇 투기장',
    win32metadata: { ProductName: '로봇 투기장 데모', FileDescription: '로봇 투기장 데모' },
    ignore: [/^\/out($|\/)/, /^\/webview($|\/)/, /^\/build\.js$/, /^\/start\.html$/, /^\/README\.md$/],
  });
  // 언어 파일은 한국어·영어만 남김 (프로그램 크기 줄이기)
  const loc = path.join(dir, 'locales');
  if (fs.existsSync(loc)) for (const f of fs.readdirSync(loc)) if (!/^(ko|en-US)\.pak$/.test(f)) fs.rmSync(path.join(loc, f));
  const name = { win32: '윈도우', linux: '리눅스', darwin: '맥' }[platform] || platform;
  const zip = path.join(OUT, `로봇투기장-데모-${name}.zip`);
  execFileSync('zip', ['-qry', zip, path.basename(dir)], { cwd: OUT });
  console.log(`완성: ${path.relative(ROOT, zip)} (${(fs.statSync(zip).size / 1048576).toFixed(0)}MB)`);
})().catch(e => { console.error('만들기 실패:', e.message); process.exit(1); });
