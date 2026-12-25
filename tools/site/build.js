// 플레이 판 만들기: node tools/site/build.js
// Cloudflare Pages가 main에 코드가 합쳐질 때마다 이 파일을 실행해서 dist/ 폴더를 인터넷에 올린다.
// 1) 계산 검사(tools/check/checks.js)를 먼저 돌려서, 깨졌으면 올리지 않는다(예전 판이 그대로 남음).
// 2) 게임에 필요한 파일만 dist/로 복사하고, 첫 화면(dist/index.html)에 고를 수 있는 판 목록을 만든다.
'use strict';
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const DIST = path.join(ROOT, 'dist');

if (!process.argv.includes('--skip-check')) execFileSync(process.execPath, [path.join(ROOT, 'tools', 'check', 'checks.js')], { stdio: 'inherit' });

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST);
for (const d of ['prototype', 'reference', 'assets', 'config']) fs.cpSync(path.join(ROOT, d), path.join(DIST, d), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'robot-parts.json'), path.join(DIST, 'robot-parts.json'));
fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(DIST, 'v1.html')); // 예전 2D 게임

// 어느 판인지 알 수 있게: Cloudflare가 넣어 주는 커밋 번호, 없으면 git에서 읽음
let sha = process.env.CF_PAGES_COMMIT_SHA || '';
try { if (!sha) sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT }).toString().trim(); } catch (e) {}
const branch = process.env.CF_PAGES_BRANCH || '';
const when = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'long', timeStyle: 'short' });
let msg = '';
try { msg = execFileSync('git', ['log', '-1', '--format=%s'], { cwd: ROOT }).toString().trim(); } catch (e) {}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 3탄 제목 구석에 언제 올라온 판인지 적음(prototype/build-tag.js)
{ const f = path.join(DIST, 'prototype', 'build-tag.js'), t = fs.readFileSync(f, 'utf8'), at = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  if (!t.includes('/*BUILD*/null')) { console.error('build-tag.js에 판 번호를 적을 자리가 없음'); process.exit(1); }
  fs.writeFileSync(f, t.replace('/*BUILD*/null', JSON.stringify({ sha: sha.slice(0, 7) || 'local', at }))); }

const PLAYS = [
  ['prototype/lab.html', '전투 시험장', '열면 바로 1대1 전투. 기체·상대·거리·날씨를 고르고, 대시·히트스톱 같은 손맛을 막대로 바꿔 보고, 느리게 다시 볼 수 있어요. 개발 확인용이에요.'],
  ['prototype/assembly-3d.html?slice=3', '체험판 3탄 · 서울 탈환', '팔 달린 인간형, 포탑형, 벽을 타는 4족으로 시작해요. 준비는 처음 한 번에 몰아서 하고, 그 뒤로는 덜 끊기게 고친 판이에요.', true],
  ['prototype/assembly-3d.html?slice=1', '체험판 · 서울 탈환', '기체 3대를 조립해 서울 도심 3판(순찰조 → 종지기 → 어둑시니)을 3D 전멸전으로 돌파해요. 지면 진 이유, 이기면 보급 하나를 골라요.', true],
  ['prototype/assembly-3d.html?slice=2', '체험판 2탄', '원을 눌러 약점을 쏘는 새 조작을 처음 넣은 판. 3탄과 비교해 보라고 남겨 뒀어요.', true],
  ['prototype/lobby.html', '격납고 로비 · 시안', '조립해 둔 기체 세 대를 격납고 턴테이블에서 돌려 보는 첫 화면. 끌면 돌아가고, 1·2·3호를 누르면 바뀌어요. 폰은 가로로.', true],
  ['prototype/supply.html?slice=3&box=5', '보급 · 회수 상자', '3탄에서 이기면 받는 상자를 열어 보는 화면. 확률표가 있고 결제는 없습니다. 여기서는 상자 다섯 개로 시작합니다.', true],
  ['prototype/world-map.html', '월드맵 · 작전 지도', '보수에 점령된 유라시아 지도에서 도시를 골라 출격해요. 지금은 서울만 열려 있어요. 아직 게임과 이어지지 않은 화면 시안.', true],
  ['prototype/world-globe.html', '월드맵 · 지구본 비교안', '같은 내용을 붉은 홀로그램 지구본으로 본 첫 시안. 비교용이에요.'],
  ['prototype/hit-lab.html', '피탄 효과 비교', '같은 자리에 같은 탄을 맞히고 효과만 바꿔 봐요. 지금 게임, 묵직한 금속, 화려한 만화, 고증 네 가지. 느리게 보기와 전투 거리 보기가 있어요.', true],
  ['prototype/mecha-one.html', '로봇 한 대 데모', '기체 A 한 대: 무기 끌어 붙이기 → 조립 연출 → 넓은 경기장 1대1 (부스터 대시·회피·넘어짐)', true],
  ['prototype/assembly-3d.html', '3D 조립 · 전투', '지금 만들고 있는 본편 시험판. 부품을 바꿔 끼우고 3대 전멸전을 3D로 봐요.'],
  ['v1.html', '2D 전투 v1.1', '처음 만든 2D 자동전투 판'],
  ['prototype/model-compare/index.html', '3D 모델 비교', '로봇 모델 품질 시안 비교'],
  ['prototype/toon-compare/index.html', '전투 화풍 비교', '같은 전투와 풍경을 사실풍과 만화풍 칠로 나란히, 용량·속도 숫자 포함'],
  ['reference/assembly-ultimate.html', '조립 궁극기 시안', '부품을 바꿔도 같은 궁극기가 나오는 도트 시안'],
  ['reference/ultimate-demo.html', '신기전 궁극기 시안', '기준 그림체와 신기전 연출'],
  ['reference/ultimate-gumiho.html', '구미호 궁극기 시안', '여우불·꼬리 연출 시안'],
];
const html = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>로봇 투기장 · 플레이 판</title>
<style>
:root{--bg:#0a1422;--line:#22384f;--amber:#f2b134;--teal:#5fe0d0;--txt:#e6f0f8;--sub:#8ea6ba}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--txt);font:15px/1.6 "IBM Plex Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif}
main{max-width:760px;margin:0 auto;padding:40px 20px 60px}
h1{margin:0 0 4px;font-size:26px;font-weight:600;letter-spacing:.02em}h1 span{color:var(--amber)}
.ver{color:var(--sub);font-size:13px;margin:0 0 28px;border-left:2px solid var(--teal);padding-left:10px}
a.card{display:block;border:1px solid var(--line);border-radius:6px;padding:14px 16px;margin:0 0 10px;color:inherit;text-decoration:none;background:rgba(255,255,255,.015)}
a.card:hover,a.card:focus-visible{border-color:var(--amber);outline:none}
a.card b{font-weight:600;font-size:16px}a.card small{display:block;color:var(--sub);font-size:13px}
a.main{border-color:var(--amber)}a.main b{color:var(--amber)}
footer{margin-top:28px;color:var(--sub);font-size:12px}
</style></head><body><main>
<h1>로봇 투기장 <span>플레이 판</span></h1>
<p class="ver">${esc(when)} 판${branch && branch !== 'main' ? ` · 시험 가지 ${esc(branch)}` : ''}${sha ? ` · ${esc(sha.slice(0, 7))}` : ''}${msg ? `<br>${esc(msg.slice(0, 120))}` : ''}</p>
${PLAYS.map(([href, t, d, main]) => `<a class="card${main ? ' main' : ''}" href="${href}"><b>${t}</b><small>${d}</small></a>`).join('\n')}
<footer>개발 중인 비공개 시험판이에요. 주소를 다른 사람에게 알리지 말아 주세요.</footer>
</main></body></html>
`;
fs.writeFileSync(path.join(DIST, 'index.html'), html);
// 검색 엔진이 시험판을 모으지 않게
fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
fs.writeFileSync(path.join(DIST, '_headers'), `/*
  X-Robots-Tag: noindex, nofollow
/prototype/vendor/fonts/files/*
  Cache-Control: public, max-age=31536000, immutable
`);
// 글꼴 조각(50개 넘음)은 바뀌지 않으므로 다시 방문할 때 묻지 않고 바로 씀.
// 코드·모델은 같은 이름으로 내용이 바뀌므로 길게 저장하면 새 코드와 옛 모델이 섞임 → 기본값(매번 바뀌었는지 확인) 그대로 둠

let files = 0, big = [];
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else { files++; if (fs.statSync(p).size > 25 * 1024 * 1024) big.push(path.relative(DIST, p)); } } };
walk(DIST);
// Cloudflare Pages 무료 한도: 파일 2만 개, 파일 하나 25MB
if (files > 20000 || big.length) { console.error(`올릴 수 없음: 파일 ${files}개, 25MB 넘는 파일 ${big.join(', ') || '없음'}`); process.exit(1); }
console.log(`플레이 판 완성: dist/ (파일 ${files}개)`);
