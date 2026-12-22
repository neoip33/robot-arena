// 정식 주소 점검: node tools/site/live-check.js
// 1) 인터넷에 올라간 판이 main 최신 커밋인지  2) 체험판 첫 화면이 뜨는 데 몇 초 걸리는지, 얼마나 내려받는지
// 최신이 아니거나 첫 화면이 안 뜨면 종료 코드 1. 시간은 이 스크립트를 돌린 컴퓨터 기준이라 참고용(그래픽카드가 없으면 훨씬 느림)
// 다른 주소를 보려면 --url=https://…  /  합친 직후라면 --wait (최대 8분 동안 갱신을 기다림)
'use strict';
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const arg = k => (process.argv.find(a => a.startsWith(`--${k}=`)) || '').slice(k.length + 3);
const URL_ = (arg('url') || 'https://robot-arena-ceb.pages.dev').replace(/\/$/, '');
const TRIAL = '/prototype/assembly-3d.html?slice=1';
const git = (...a) => execFileSync('git', a, { cwd: __dirname }).toString().trim();
const sec = ms => (ms / 1000).toFixed(1) + '초';

(async () => {
  let bad = 0;
  git('fetch', '-q', 'origin', 'main');
  const want = git('rev-parse', 'origin/main');
  const live = async () => { const r = await fetch(URL_ + '/?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error('첫 화면 응답 ' + r.status); return ((await r.text()).match(/class="ver">[^<]*· ([0-9a-f]{7})</) || [])[1] || '모름'; };
  let got = await live();
  for (const t = Date.now(); process.argv.includes('--wait') && !want.startsWith(got) && Date.now() - t < 480000;) { await new Promise(r => setTimeout(r, 20000)); got = await live(); }
  const same = want.startsWith(got);
  if (!same) bad = 1;
  console.log(`${same ? '최신' : '옛 판'}  인터넷 ${got} / main ${want.slice(0, 7)}` + (same ? '' : ` (main 최신 커밋이 ${Math.round((Date.now() - new Date(git('log', '-1', '--format=%cI', 'origin/main'))) / 60000)}분 전. 보통 몇 분 안에 바뀌니, 오래 지났으면 Cloudflare 빌드 실패를 확인)`));

  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const kind of ['처음 여는 사람', '다시 여는 사람']) {   // 두 번째는 같은 브라우저라 받아 둔 파일을 다시 씀
    const ctx = browser.contexts()[0] || await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page); let bytes = 0;
    await cdp.send('Network.enable'); cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; });
    const t0 = Date.now();
    try {
      await page.goto(URL_ + TRIAL, { waitUntil: 'commit', timeout: 60000 }); const first = Date.now() - t0;
      await page.waitForSelector('#gTitle.on #gStart', { state: 'visible', timeout: 90000 }); const title = Date.now() - t0;
      await page.waitForFunction(() => window.__garageReady && !document.getElementById('gload'), null, { timeout: 90000 }); const ready = Date.now() - t0;
      console.log(`${kind}: 서버 응답 ${sec(first)} → 제목 화면 ${sec(title)} → 조립 준비 끝 ${sec(ready)}, 내려받은 양 ${(bytes / 1e6).toFixed(1)}MB`);
    } catch (e) { bad = 1; console.log(`${kind}: 첫 화면이 안 뜸 (${e.message.split('\n')[0]})`); }
    await page.close();
  }
  await browser.close();
  process.exit(bad);
})().catch(e => { console.error('점검 실패: ' + e.message); process.exit(1); });
