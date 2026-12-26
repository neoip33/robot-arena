// 화면 검사: node tools/check/smoke.js
// 저장소를 작은 웹 서버로 띄우고 크롬(Playwright)으로 게임 페이지를 하나씩 열어서
// 1) 자바스크립트 오류가 없는지  2) 화면이 실제로 그려지는지  3) 3D 전투가 끝까지 도는지 확인한다.
// 오류가 하나라도 있으면 실패(종료 코드 1). 사진은 tools/check/out/ 에 남는다.
// node tools/check/smoke.js --root=dist  → 인터넷에 올릴 플레이 판(tools/site/build.js 결과)을 그대로 검사
// node tools/check/smoke.js assembly-3d  → 이름에 assembly-3d가 들어간 페이지만
// GitHub 자동 검사용:
//   git diff --name-only … | node tools/check/smoke.js --root=dist --plan  → 바뀐 파일과 상관있는 페이지만 골라 묶음으로 나눈 계획(JSON)
//   node tools/check/smoke.js --root=dist --units=0,3,5                    → 계획에 적힌 번호의 검사만
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..', '..');
const rootArg = process.argv.find(a => a.startsWith('--root='));
const ROOT = rootArg ? path.resolve(REPO, rootArg.slice(7)) : REPO;
const SITE = !!rootArg;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = path.normalize(path.join(ROOT, p));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' });
    res.end(buf);
  });
});

// 열어 볼 페이지. extra = 열고 나서 더 해 볼 일
const PAGES = [
  ...(SITE ? [{ url: '/index.html', name: '플레이 판 첫 화면', wait: 1000 }, { url: '/v1.html', name: '2D 게임(v1.1)', wait: 4000 }] : [{ url: '/index.html', name: '2D 게임(v1.1)', wait: 4000 }]),
  { url: '/prototype/assembly-3d.html', name: '3D 조립 화면', wait: 6000, extra: battle3d },
  { url: '/prototype/mecha-one.html', name: '로봇 한 대 데모', wait: 6000, extra: mechaOne },
  { url: '/prototype/assembly-3d.html?demo=1', name: '조립 공방(Tripo 부품)', wait: 3000, extra: garageSockets },
  { url: '/prototype/assembly-3d.html?slice=1', name: '체험판 조립(기준 부품)', wait: 3000, extra: sliceCheck },
  { url: '/prototype/assembly-3d.html?slice=1', name: '체험판 흐름', wait: 1000, extra: sliceFlow, views: ['pc'], cost: [220] },
  { url: '/prototype/assembly-3d.html?slice=1&aim=1', name: '체험판 약점 타격', wait: 1000, extra: aimFlow, cost: [100, 27] },
  { url: '/prototype/assembly-3d.html?slice=2&flow=0', name: '체험판 2탄', wait: 1000, extra: slice2, cost: [305, 10] },
  { url: '/prototype/assembly-3d.html?slice=2&reel=0&flow=0&ios=1', name: '체험판 2탄 폰 가로', wait: 1000, touch: true, views: ['phone'], extra: landPhone, cost: [20, 25] },
  { url: '/prototype/assembly-3d.html?slice=2&reel=1&heat=1&flow=0', name: '제목 예고편', wait: 1000, extra: titleReel, cost: [105, 12] },
  { url: '/prototype/assembly-3d.html?slice=2&reel=0&flow=1', name: '2탄 한 흐름', wait: 1000, touch: true, extra: flowCheck, cost: [60, 60] },
  { url: '/prototype/assembly-3d.html?slice=3&flow=1&heat=1', name: '체험판 3탄 한 흐름', wait: 1000, touch: 'phone', extra: trial3, cost: [345, 175] },
  { url: '/prototype/assembly-3d.html?slice=3&flow=0&coach=0&notitle=1&again=1', name: '전투 뒤 조립 화면', wait: 1000, extra: garageAgain, cost: [140, 5], views: ['pc'] },
  { url: '/prototype/assembly-3d.html?slice=3&lab=1&flow=0&coach=0&notitle=1', name: '전투 시험장', wait: 1000, extra: labCheck, cost: [180, 5], views: ['pc'] },
  { url: '/prototype/lobby.html', name: '격납고 로비', wait: 1000, extra: lobbyCheck, cost: [56, 25] },
  { url: '/prototype/storage.html?slice=3&start=std', name: '보관함', wait: 500, touch: 'phone', extra: storageCheck, cost: [50, 27] },
  { url: '/prototype/supply.html?slice=3&box=2', name: '보급(뽑기)', wait: 500, touch: 'phone', extra: supplyCheck, cost: [46, 73] },
  { url: '/prototype/world-map.html', name: '월드맵 작전 지도', wait: 1000, extra: worldMap, cost: [25, 10] },
  { url: '/prototype/world-globe.html?intro=0', name: '지구본 비교안', wait: 3000, cost: [25, 20] },
  { url: '/prototype/socket-tool.html', name: '소켓 찍기(개발용)', wait: 5000, extra: async (page, errs) => { const ok = await page.waitForFunction(() => window.__sockTool && Object.keys(__sockTool.get()).length >= 6, null, { timeout: 30000 }).then(() => true, () => false); if (!ok) errs.push('소켓 찍기 도구가 바디 소켓을 못 그림'); } },
  { url: '/prototype/hit-lab.html', name: '피탄 효과 비교', wait: 2000, extra: hitLab, cost: [60, 12] },
  // gen3d.glb는 "있으면 넣는" 선택 파일이라 없어도 정상
  { url: '/prototype/model-compare/index.html', name: '모델 비교', wait: 4000, optional: [/\/assets\/gen3d\.glb$/] },
  { url: '/prototype/toon-compare/index.html', name: '전투 화풍 비교', wait: 15000 },
  { url: '/reference/assembly-ultimate.html', name: '조립 궁극기 시안', wait: 3000 },
  { url: '/reference/ultimate-demo.html', name: '신기전 시안', wait: 3000 },
  { url: '/reference/ultimate-gumiho.html', name: '구미호 시안', wait: 3000 },
];
// 묶음 나누기용 대략 시간(초) [PC, 폰]. GitHub 검사 기계 기록에서 잼. 2026-12-25에 다시 잼: 옛 숫자가 작아 한 묶음에 몰려 20분 제한에 걸렸음. 적지 않으면 [20, 20]
const COST = { '/prototype/assembly-3d.html': [130, 15], '/prototype/assembly-3d.html?slice=1': [20, 12], '/prototype/mecha-one.html': [75, 15], '/prototype/assembly-3d.html?demo=1': [25, 12], '/prototype/socket-tool.html': [10, 10], '/prototype/model-compare/index.html': [12, 12], '/prototype/toon-compare/index.html': [35, 45], '/v1.html': [8, 8], '/index.html': [3, 3] };
// 묶음 하나의 목표 시간(초). 검사 기계 한 대는 켜는 데만 1분쯤 들고 1분 단위로 무료 시간을 씀 → 너무 잘게 나누지 않음
const SHARD_SEC = 270, SHARD_MAX = 4;

// 바뀐 파일 → 다시 봐야 할 페이지. 여기 없는 파일은 안전하게 "전부 검사".
// 지도가 틀리면(페이지가 자기와 상관없다고 적힌 파일을 읽으면) 검사가 실패로 알려 줌: 아래 '검사 지도' 오류
const NOTHING = /\.md$|^docs\/|^client\/|^balance\/|^sim\.js$|^tools\/(models|sound|trial|iphone)\/|^prototype\/battle-test\.js$|^assets\/.*\.(ogg|wav|mp3|txt)$/;   // 플레이 판 화면과 상관없음(계산은 checks.js가 봄)
const ONLY = [
  [/^index\.html$/, ['/v1.html', '/index.html']],
  [/^reference\/([\w-]+)\.html$/, m => ['/reference/' + m[1] + '.html']],
  [/^prototype\/toon-compare\//, ['toon-compare']],
  [/^prototype\/model-compare\//, ['model-compare']],
  [/^prototype\/mecha-one(\.html$|\/)/, ['mecha-one']],
  [/^prototype\/storage\.(js|html|css)$/, ['storage', 'flow=1']],
  [/^prototype\/part-store\.js$/, ['storage', 'supply', 'assembly-3d', 'hit-lab', 'flow=1']],
  [/^prototype\/inv2\.js$/, ['assembly-3d', 'hit-lab']],
  [/^prototype\/lobby[\w-]*\.(js|html|css)$/, ['lobby', 'supply', 'flow=1']],
  [/^prototype\/iphone\.js$/, ['storage', 'lobby', 'world-map', 'supply', 'assembly-3d', 'hit-lab', 'flow=1']],
  [/^prototype\/hud-menu\.js$/, ['storage', 'lobby', 'world-map', 'supply', 'flow=1']],
  [/^prototype\/supply[\w-]*\.(js|html|css)$/, ['supply', 'slice=3']],
  [/^prototype\/coach-new\.js$/, ['supply', 'assembly-3d', 'hit-lab']],
  [/^prototype\/busan-trial\.js$/, ['storage', 'supply', 'lobby', 'world-map', 'assembly-3d', 'hit-lab']],
  [/^prototype\/(stage-pick|team-default)\.js$/, ['storage', 'supply', 'lobby', 'world-map', 'assembly-3d', 'hit-lab', 'flow=1']],
  [/^prototype\/gacha\.js$/, ['storage', 'supply', 'lobby', 'world-map', 'assembly-3d', 'hit-lab']],
  [/^robot-parts\.json$/, ['storage', 'supply', 'assembly-3d', 'index.html', 'v1.html']],
  [/^prototype\/socket-tool\.html$/, ['socket-tool']],
  [/^prototype\/hit-lab\.(html|js)$/, ['hit-lab']],
  [/^prototype\/world-(map|holo)\.(js|css|html)$|^prototype\/world-map\/borders\.json$|^prototype\/world-map\/relief\.webp$/, ['world-map', 'flow=1']],
  [/^prototype\/world-globe\.(js|html)$/, ['world-globe']],
  [/^prototype\/world-map\/land\.json$/, ['world-map', 'world-globe', 'flow=1']],
  [/^prototype\/models\/std\//, ['storage', 'assembly-3d', 'hit-lab', 'world-map', 'lobby', 'supply']],
  [/^prototype\/(stance|biped-gait)\.js$/, ['assembly-3d', 'hit-lab', 'lobby']],   // 이족의 선 자세는 로비 기체도 씀
  [/^prototype\/(b3-[\w-]+|workshop(-asm)?|s3-[\w-]+|slice3|garage-css|title-screen|result-screen)\.(js|css)$/, ['assembly-3d', 'hit-lab']],   // 3탄 본체에서 나눈 화면 파일
  [/^prototype\/(assembly-3d\.html|garage(-slice)?\.js|counter-ring\.js|aim-flow\.js|coach\.js|coach-chem\.js|coach-loot\.js|chem-state\.js|feel3\.js|move-fx\.js|rush-fx\.js|boss-read\.js|support-zone\.js|entry-cut\.js|spot-cut\.js|ammo-fx\.js|hit-fx\.js|blast-fx\.js|wet-night\.js|battle-cut\.js|aim-laser\.js|roof-climb\.js|team-paint\.js|armor-break\.js|aim-shot\.js|follow-cam\.js|ui-hit\.js|last-charge\.js|pilot\.js|quad-gait\.js|city-break\.js|battle-sim\.js|tactics\.js)$|^prototype\/maps\//, ['assembly-3d', 'hit-lab']],
];
// null = 전부, [] = 아무것도 안 봐도 됨, 아니면 페이지 주소 조각들
function pagesOf(file) {
  if (NOTHING.test(file)) return [];
  for (const [re, to] of ONLY) { const m = file.match(re); if (m) return typeof to === 'function' ? to(m) : to; }
  return null;
}
const VIEWS = [{ tag: 'pc', width: 1280, height: 720 }, { tag: 'phone', width: 390, height: 844 }];

// 외부 인터넷 주소(글꼴 등)는 막혀 있어도 게임 오류로 치지 않는다
// 404 같은 "Failed to load resource" 콘솔 줄은 주소가 안 나와서 빼고, 아래 '파일 없음' 검사가 주소와 함께 잡는다
const IGNORE = [/Failed to load resource: the server responded with a status of 404/, /fonts\.googleapis|fonts\.gstatic/i, /net::ERR_(FAILED|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|TUNNEL_CONNECTION_FAILED|PROXY|BLOCKED|CONNECTION_REFUSED)/i, /favicon/i, /GPU stall|GL Driver Message|WebGL.*performance/i, /AudioContext was not allowed/i];
const ignorable = s => IGNORE.some(r => r.test(s));

// 월드맵: 서울만 투입할 수 있고, 잠긴 도시는 막혀 있고, 서울을 되찾으면 부산이 다음 작전지가 되는지
async function worldMap(page, errs) {
  if (await page.isVisible('#t')) errs.push('월드맵 시험용 단추가 플레이하는 사람에게 보임(?test=1 에서만 보여야 함)');
  await page.evaluate(async () => { await __worldMap.ready; await __worldMap.models; });
  const see = () => page.evaluate(() => ({ h: document.querySelector('.wm-pn h2').textContent, off: document.querySelector('.wm-go').disabled, go: document.querySelector('.wm-go').textContent, v: __worldMap.view, s: ['seoul', 'busan', 'murmansk', 'bergen', 'dome', 'tokyo'].map(__worldMap.stateOf).join() }));
  let r = await see(); if (!/서울/.test(r.h) || r.off || r.s !== 'open,lock,lock,lock,lock,lock') errs.push('월드맵 첫 상태가 다름: ' + JSON.stringify(r)); if (!r.v.models) errs.push('월드맵 보스 도면·출전 기체를 못 그림');
  for (const n of ['부산', '도쿄', '무르만스크']) { await page.click(`button[aria-label^="${n}"]`); r = await see(); if (!r.h.includes(n) || !r.off || !/되찾으면 열립니다/.test(r.go)) errs.push(`월드맵 ${n}이 막혀 있지 않음: ` + JSON.stringify(r)); }
  await page.evaluate(() => { __worldMap.pause(true); __worldMap.reclaim('seoul'); for (let i = 0; i < 90; i++) __worldMap.step(.1); __worldMap.pause(false); });
  r = await see(); if (r.s !== 'done,open,lock,lock,lock,lock' || !/부산/.test(r.h) || !r.off || r.v.busy) errs.push('서울을 되찾은 뒤 월드맵 상태가 다름: ' + JSON.stringify(r));
}

// 화면 배치 검사(2026-12-21 윤호 지적 "콘솔 오류만 보지 말고"): 보이는 HUD·배너가 화면 밖으로 잘리는지, 떠오르는 글자끼리 겹치는지
async function layoutCheck(page, errs, sels, where) {
  const r = await page.evaluate(sels => {
    const W = innerWidth, H = innerHeight, out = [];
    for (const sel of sels) for (const el of document.querySelectorAll(sel)) {
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
      if (b.left < -1 || b.top < -1 || b.right > W + 1 || b.bottom > H + 1) out.push(`${sel} 화면 밖으로 잘림 (${Math.round(b.left)},${Math.round(b.top)}~${Math.round(b.right)},${Math.round(b.bottom)}, 화면 ${W}×${H})`);
    }
    const fb = (window.__floatBoxes || []).concat([...document.querySelectorAll('.flt')].map(e => { const b = e.getBoundingClientRect(); return { txt: e.textContent, x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }; }));
    for (let i = 0; i < fb.length; i++) for (let j = i + 1; j < fb.length; j++) {
      const a = fb[i], c = fb[j], ox = Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0), oy = Math.min(a.y1, c.y1) - Math.max(a.y0, c.y0);
      // 살짝 스치는 건 읽을 수 있음 → 작은 쪽 글자 넓이의 절반 넘게 덮일 때만 겹침으로 봄 (한 순간 스침으로 검사가 흔들리던 것 막기)
      const small = Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (c.x1 - c.x0) * (c.y1 - c.y0));
      if (ox > 4 && oy > 4 && ox * oy > small * .5) out.push(`떠오르는 글자 겹침: "${a.txt}" / "${c.txt}"`);
    }
    const pb = window.__plateBox; if (pb && (pb.x0 < -1 || pb.x1 > W + 1)) out.push('기체 이름 배너 잘림');
    return out;
  }, sels);
  for (const m of [...new Set(r)]) errs.push(where + ': ' + m);
}

async function battle3d(page, errs, tag) {
  // "3D 전투 보기" → ×4 배속으로 3대 전멸전이 끝날 때까지 보고 끝 화면을 찍는다.
  // 검사 기계가 느리면 오래 걸리므로 시간 제한 대신 "멈춤"을 본다: 전투 시간·라운드·연출·정비가 45초 동안 하나도 안 바뀌면 멈춤. 최대 8분
  const btn = page.locator('#go3d');
  if (!(await btn.isVisible().catch(() => false))) { errs.push('3D 전투 버튼이 보이지 않음'); return; }
  await btn.click();
  // 부품·경기장 준비 시간은 검사 기계 속도에 따라 다름 → 고정 3초 대신 최대 30초 기다림
  if (!(await page.locator('#b3d').waitFor({ state: 'visible', timeout: 30000 }).then(() => true, () => false))) { errs.push('3D 전투 화면이 30초 안에 열리지 않음'); return; }
  await page.locator('[data-s3="4"]').evaluate(b => b.click()).catch(() => {});   // 체험판은 배속이 단추 하나로 묶여 있어 ×4 단추가 안 보임
  await page.locator('[data-q3="낮음"]').click().catch(() => {});
  await page.screenshot({ path: path.join(OUT, `3d-battle-start-${tag}.png`) });
  const t0 = Date.now();
  let result = '', pits = 0, sig = '', sigAt = Date.now(), stuck = false;
  while (Date.now() - t0 < 480000) {
    await drawRatio(page, .12);
    await page.waitForTimeout(2000);
    // 정비 창이 열리면 첫 번째 '출전/결정' 버튼을 누른다 (사람이 고르는 것처럼)
    const pit = page.locator('#b3pit.open button');
    if (await pit.count().catch(() => 0)) { await pit.first().click().catch(() => {}); pits++; }
    // v0.3: 패턴 예고가 뜨고 추천 버튼이 깜빡이면 눌러 본다 (카운터)
    const hint = page.locator('#b3d .ords button.cue3:not([disabled])');
    if (await hint.count().catch(() => 0)) await hint.first().click().catch(() => {});
    await layoutCheck(page, errs, ['#b3hudA', '#b3hudB', '#b3ult', '#b3ord', '#b3tell'], '3D 전투');
    result = await page.locator('#b3d').getAttribute('data-result').catch(() => '');
    if (result || errs.length) break;
    const now = await page.evaluate(() => { const b = window.RA && RA.B3; return b ? [b.M && b.M.round, b.S && b.S.time && b.S.time.toFixed(1), !!b.cine, !!b.pit].join('|') : 'none'; }).catch(() => 'err');
    if (now !== sig) { sig = now; sigAt = Date.now(); } else if (Date.now() - sigAt > 45000) { stuck = true; break; }
  }
  await battleShot(page, `3d-battle-end-${tag}.png`);
  if (!result && !errs.length) errs.push(stuck ? `3D 전투가 45초 동안 멈춤 (상태 ${sig})` : '3D 전투가 8분 안에 끝나지 않음');
  const V = await page.evaluate(() => window.__v03 || {}).catch(() => ({}));
  if (result && !((V.tellA || 0) + (V.tellB || 0))) errs.push('v0.3 패턴 예비 동작(tell)이 한 번도 안 나옴');
  if (result) console.log(`      v0.3: 예비동작 ${(V.tellA || 0) + (V.tellB || 0)} · 내 예고 ${V.forecastA || 0} · 카운터 ${(V.counterA || 0)}/${(V.counterB || 0)} · 경직 ${(V.staggerA || 0) + (V.staggerB || 0)}`);
  else if (result) console.log(`      3D 전투 끝: ${result === 'win' ? '내 팀 승리' : '내 팀 패배'}, ${Math.round((Date.now() - t0) / 1000)}초, 정비 ${pits}번`);
}

const RA_ALL = 46;   // Tripo 부품 모델 수
async function sliceCheck(page, errs) {
  // 체험판 틀: 기준 부품만 목록에 있고, 바디 B2 + 포 C1 양쪽 직결이 오차 0으로 맞물리는지 (제목·출격·전투·결과는 아래 '체험판 흐름'이 봄)
  const ok = await page.waitForFunction(() => !document.getElementById('gload') && window.RA && RA.P3.std && document.querySelector('#gGo') && !document.querySelector('#gGo').disabled, null, { timeout: 90000 }).then(() => true, () => false);
  if (!ok) { errs.push('체험판 조립 화면이 열리지 않음'); return; }
  const r = await page.evaluate(async () => { const P3 = RA.P3; await P3.need(['캐터필러 하체', '로리카 바디', '중장갑 헤드', '컬버린 대구경 포']); const R = RA.makeRobot3D({ legs: '캐터필러', body: '표준', head: 1, equip: [{ key: '컬버린 대구경 포' }, { key: '컬버린 대구경 포' }], parts: { legs: '캐터필러 하체', body: '로리카 바디', head: '중장갑 헤드' } });
    const g = R.guns.map(gn => gn.g.getWorldPosition(new THREE.Vector3()).x);
    return { list: P3.list.length, std: P3.list.every(p => p.std), sock: RA.sockReport3(R), gx: g }; }).catch(e => ({ err: String(e) }));
  if (r.err) { errs.push('체험판 검사 오류: ' + r.err); return; }
  if (!r.std) errs.push('체험판 부품 목록에 예전 부품이 섞임');
  const bad = r.sock.filter(s => s.d > .001); if (bad.length || r.sock.length < 2) errs.push('체험판 결합 오차: ' + JSON.stringify(r.sock));
  if (!(r.gx[0] * r.gx[1] < 0)) errs.push('체험판 포 2문이 양쪽에 붙지 않음: ' + JSON.stringify(r.gx));
  // 붙은 무기를 기체 밖으로 끌면 떼어지고, 마지막 한 문은 남아야 함
  await page.locator('#gStart').click({ timeout: 5000 }).catch(() => {}); await page.waitForFunction(() => !document.body.classList.contains('titleOn'), null, { timeout: 20000 }).catch(() => {});
  await page.waitForTimeout(500); await page.evaluate(() => { const d = __blueprint.get(); d.weapons = [d.weapons[0], { ...d.weapons[0] }]; __blueprint.set(d); }); await page.waitForTimeout(1500);
  const guns = () => page.evaluate(() => __blueprint.get().weapons.length), cv = await page.locator('#gcv').boundingBox();
  for (const [want, say] of [[1, '놓기 전 안내'], [1, '마지막 무기']]) {
    const [x, y] = await page.evaluate(() => __gunAt(0)), tx = cv.x + 30, ty = cv.y + cv.height * .7;
    await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move((x + tx) / 2, (y + ty) / 2); await page.mouse.move(tx, ty);
    const tag = await page.evaluate(() => { const t = document.getElementById('gOff'); return t && t.classList.contains('on') ? t.innerText : ''; }); await page.mouse.up(); await page.waitForTimeout(800);
    if (!/떼어 냄|뗄 수 없/.test(tag)) errs.push(`체험판 끌어서 떼기(${say}): 안내가 안 보임 "${tag}"`);
    if (await guns() !== want) errs.push(`체험판 끌어서 떼기(${say}): 무기 ${await guns()}문, ${want}문이어야 함`);
  }
  console.log(`      체험판: 부품 ${r.list}종(기준만), 결합 ${r.sock.map(s => s.name + ' ' + s.d).join(' / ')}`);
}

// 검사 기계는 그래픽카드가 없어 그리기가 시간의 대부분임 → 전투 화면을 작게, 네 장에 한 장만 그림.
// 전투 계산·버튼·글자 배치는 매번 그대로 돌고, 사진을 찍을 때는 원래대로(1, 매번) 되돌림
const drawRatio = (page, r) => page.evaluate(r => {
  const ren = window.RA && RA.B3 && RA.B3.ren; if (!ren) return;
  if (!ren.__every) {
    let n = 0; const draw = ren.render, tick = () => { n++; requestAnimationFrame(tick); }; tick();
    ren.render = function (...a) { if (n % ren.__every === 0) return draw.apply(this, a); };
  }
  ren.__every = r < 1 ? 4 : 1;
  if (ren.getPixelRatio() !== r) { ren.setPixelRatio(r); dispatchEvent(new Event('resize')); }
}, r).catch(() => {});
async function battleShot(page, name) {
  await drawRatio(page, 1); await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, name), timeout: 60000 }).catch(() => {});   // 사진은 참고용
}

// 2탄 제목 예고편(title-reel.js): 스스로 켜지고, 출격 준비를 누르면 바로 꺼지고, 그 뒤 진짜 전투가 예고편 흔적 없이 열려야 함 (검사용 브라우저는 재질을 뒤에서 못 만들어 원래 예고편을 안 켜므로 &heat=1로 켬)
async function titleReel(page, errs) {
  const until = (f, ms) => page.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  if (!await until(() => window.REEL3 && REEL3.on && REEL3.state().T > .5, 170000)) {   // 검사 기계가 느린 날은 켜지기까지 90초를 넘김(보통 전체 60~132초, PR 380). 켜지는지만 보는 검사라 넉넉히 기다리고, 안 켜지면 어디까지 왔는지 적음
    errs.push('제목 예고편이 켜지지 않음 ' + await page.evaluate(() => JSON.stringify({ 준비: !!window.REEL3, 켜짐: !!(window.REEL3 && REEL3.on), 시각: window.REEL3 && REEL3.on && REEL3.state().T, 전장: !!(window.RA && RA.B3) })).catch(() => '')); return;
  }
  if (!await page.locator('#gTitle.on #gStart').isVisible().catch(() => false)) errs.push('예고편 중에 제목 버튼이 안 보임');
  await page.click('#gStart', { timeout: 30000 }).catch(() => errs.push('예고편 중에 출격 준비가 안 눌림'));
  if (!await until(() => !REEL3.on && !RA.B3 && !document.body.classList.contains('titleOn'), 20000)) { errs.push('출격 준비를 눌러도 예고편이 안 꺼짐'); return; }
  await until(() => !document.querySelector('#gGo').disabled, 60000); await page.evaluate(() => document.querySelector('#gGo').click());
  if (!await until(() => RA.B3 && !RA.B3.reel && RA.B3.S && RA.B3.S.time > .3, 90000)) errs.push('예고편 뒤에 전투가 안 열림');
  else if (await page.evaluate(() => { const d = document.getElementById('b3d'); return d.classList.contains('reel') || d.style.opacity !== ''; })) errs.push('전투 화면에 예고편 흔적이 남음');
}
// 피탄 효과 비교: 시안 네 가지 × 경우 여덟 가지가 오류 없이 돌고, 시안을 고르면 새 효과가 실제로 그려지는지
async function hitLab(page, errs) {
  if (!await page.waitForFunction(() => window.__labReady, null, { timeout: 120000 }).then(() => true, () => false)) { errs.push('피탄 효과 비교 화면이 안 열림: ' + await page.evaluate(() => document.body.innerText.slice(0, 80))); return; }
  // 화면 그리기는 멈추고 시간만 넘김(검사 기계에서 32가지를 다 그리면 몇 분 걸림)
  const bad = await page.evaluate(() => {
    const A = LAB, out = [], b = RA.B3, r = b.ren, draw = r.render, cp = b.comp && b.comp.render, now = performance.now.bind(performance), raf = window.requestAnimationFrame; let t = now(), q = [];
    window.requestAnimationFrame = f => (q.push(f), q.length); performance.now = () => t; r.render = () => {}; if (cp) b.comp.render = () => {}; A.L.loop = false;
    return new Promise(done => raf(() => raf(() => {
      const step = () => { t += 1000 / 30; const L = q; q = []; for (const f of L) f(t); };
      A.STYLES.forEach((s, i) => A.CASES.forEach((c, j) => { A.pick(i, j); let top = 0; for (let n = 0; n < 60; n++) { step(); const h = HITFX.stats(); top = Math.max(top, h ? h.fx : 0); } if (A.L.t < 1) out.push(s.n + ' ' + c.n + ': 시간이 안 감'); else if ((s.k === 'base') !== (top === 0)) out.push(s.n + ' ' + c.n + ': ' + (top ? '지금 게임에 시안 효과가 섞임' : '효과가 안 그려짐')); }));
      window.requestAnimationFrame = raf; performance.now = now; r.render = draw; if (cp) b.comp.render = cp; for (const f of q) raf(f); done(out);
    })));
  }); errs.push(...bad);
}
// 체험판 흐름: 제목 → 조립(카드 그림, 끌어 붙이기) → 출격 → 판1을 끝까지 → 승리 보급 / 패배 진 이유 카드 → 판2 열림
async function sliceFlow(page, errs) {
  const t0 = Date.now(), took = [], mark = k => took.push(`${k} ${Math.round((Date.now() - t0) / 1000)}초`);
  const W = page.viewportSize().width, H = page.viewportSize().height;
  const ok = await page.waitForFunction(() => !document.getElementById('gload') && window.__garageReady && document.querySelector('#gGo') && !document.querySelector('#gGo').disabled, null, { timeout: 90000 }).then(() => true, () => false);
  if (!ok) { errs.push('체험판 흐름: 첫 화면이 준비되지 않음'); return; }
  // 1) 제목 화면
  if (!(await page.locator('#gTitle.on #gStart').isVisible().catch(() => false))) errs.push('체험판 첫 화면(제목)이 안 뜸');
  await page.screenshot({ path: path.join(OUT, 'slice-1-title.png'), timeout: 60000 }).catch(() => {});
  await page.click('#gStart').catch(() => {});
  if (await page.locator('#gTitle.on').isVisible().catch(() => false)) { errs.push('체험판 첫 화면 시작 버튼이 안 닫힘'); return; }
  mark('조립 화면');
  // 2) 부품 카드 그림: 네 칸 모두 카드가 있고 그림이 실제로 읽혀야 함(깨진 그림은 naturalWidth가 0)
  const tabs = await page.locator('#gPT button').allTextContents();
  if (tabs.length < 4) errs.push('체험판 부품 칸이 4개가 아님: ' + tabs.join(','));
  for (let i = 0; i < tabs.length; i++) {
    await page.locator('#gPT button').nth(i).evaluate(b => b.click());   // 3탄은 이 줄을 나무 목록이 대신해서 화면에는 숨겨져 있음
    const good = await page.waitForFunction(() => { const c = [...document.querySelectorAll('#gList .g-pc')]; return c.length && c.every(x => { const m = x.querySelector('img'); return m && m.complete && m.naturalWidth > 0 && !m.classList.contains('wait'); }); }, null, { timeout: 60000 }).then(() => true, () => false);
    if (!good) errs.push(`체험판 부품 카드 그림이 안 보임(${tabs[i]}): ` + await page.evaluate(() => [...document.querySelectorAll('#gList .g-pc')].filter(x => { const m = x.querySelector('img'); return !m || !m.naturalWidth || m.classList.contains('wait'); }).map(x => x.dataset.part).join(',') || '카드 없음'));
  }
  // 3) 끌어 붙이기: 무기 카드를 마우스로 끌어 기체 위에 놓으면 설계도의 무기가 바뀌어야 함
  const wi = tabs.findIndex(t => t.includes('무기'));
  if (wi >= 0) {
    await page.locator('#gPT button').nth(wi).evaluate(b => b.click());   // 3탄은 이 줄을 나무 목록이 대신해서 화면에는 숨겨져 있음
    const before = await page.evaluate(() => JSON.stringify(__blueprint.get().weapons));
    const card = await page.locator('#gList .g-pc').first().boundingBox(), cv = await page.locator('#gcv').boundingBox();
    if (!card || !cv) errs.push('체험판 끌어 붙이기: 카드나 기체 화면을 못 찾음');
    else {
      await page.mouse.move(card.x + card.width / 2, card.y + card.height / 3); await page.mouse.down();
      await page.mouse.move(cv.x + cv.width * .5, cv.y + cv.height * .5, { steps: 6 });
      if (!(await page.locator('#gGhost').count())) errs.push('체험판 끌어 붙이기: 끄는 동안 부품 그림이 안 따라옴');
      await page.mouse.up();
      if (!(await page.waitForFunction(b => JSON.stringify(__blueprint.get().weapons) !== b, before, { timeout: 20000 }).then(() => true, () => false))) errs.push('체험판 끌어 붙이기: 놓아도 무기가 안 붙음');
      // 싸움은 처음 주는 추천 기체 그대로(방금 붙인 포를 두면 과적 기체로 싸우게 됨)
      await page.evaluate(w => __blueprint.set({ ...__blueprint.get(), weapons: JSON.parse(w) }), before);
      if (!(await page.waitForFunction(b => JSON.stringify(__blueprint.get().weapons) === b, before, { timeout: 20000 }).then(() => true, () => false))) errs.push('체험판: 설계도로 무기를 되돌리지 못함');
    }
  }
  await page.screenshot({ path: path.join(OUT, 'slice-2-garage.png'), timeout: 60000 }).catch(() => {});
  if (errs.length) return;
  mark('끌어 붙이기');

  // 전투를 열고 시간이 흐를 때까지. 등장 연출은 화면을 눌러 건너뜀
  const skip = () => page.mouse.click(W / 2, H * .35).catch(() => {});
  const opened = async name => {
    // 출격 앞에 나올 수 있는 확인: 과적 확인 줄(#gOver), 다음 판 정찰 화면의 출격 단추
    const ask = page.locator('#gOver button:visible, #b3end [data-a="sortie"]:visible').first();
    await page.waitForTimeout(500); if (await ask.count()) await ask.click({ timeout: 10000 }).catch(() => {});
    if (!(await page.locator('#b3d.open').waitFor({ state: 'visible', timeout: 60000 }).then(() => true, () => false))) { errs.push(`${name}: 출격 뒤 3D 전투가 열리지 않음`); return false; }
    await page.evaluate(() => { for (const q of ['[data-s3="4"]', '[data-q3="낮음"]']) { const b = document.querySelector(q); if (b) b.click(); } });
    for (const t = Date.now(); Date.now() - t < 120000 && !errs.length;) {
      await drawRatio(page, .12);
      if (await page.evaluate(() => !!(RA.B3 && RA.B3.S && RA.B3.S.time > 1 && !document.getElementById('b3d').dataset.result))) return true;
      await skip(); await page.waitForTimeout(700);
    }
    if (!errs.length) errs.push(`${name}: 전투 시간이 흐르지 않음`);
    return false;
  };
  // 화질 셋 모두에서 도시 배경이 보이는지: 화질을 바꾼 뒤 게임이 스스로 잰 새까만 점 비율(B3.dark)이 절반보다 작아야 하고, 안전장치(noBake)가 켜지지 않아야 함
  const quals = async name => {
    const got = [];
    for (const q of ['높음', '보통', '낮음']) {
      await page.evaluate(q => { RA.B3.dark = null; document.querySelector(`[data-q3="${q}"]`).click(); }, q);
      let d = null;
      for (const t = Date.now(); Date.now() - t < 60000 && d === null && !errs.length;) { await drawRatio(page, .12); if (await page.evaluate(() => !!RA.B3.cine)) await skip(); await page.waitForTimeout(500); d = await page.evaluate(() => RA.B3.dark ?? null); }
      got.push(`${q} ${d === null ? '못 잼' : Math.round(d * 100) + '%'}`);
      if (d === null || d >= .5) errs.push(`${name}: ${q} 화질에서 배경이 검게 보임(새까만 점 ${d === null ? '못 잼' : Math.round(d * 100) + '%'})`);
    }
    if (await page.evaluate(() => !!RA.B3.noBake)) errs.push(`${name}: 배경이 검어 안전장치가 켜짐`);
    console.log(`        화질별 새까만 점: ${got.join(' · ')}`);
  };
  // 승패가 나고 결과 창이 뜰 때까지. 멈춤 판정은 battle3d와 같음(45초 동안 아무것도 안 바뀜)
  const finish = async name => {
    let sig = '', at = Date.now();
    for (const t = Date.now(); Date.now() - t < 480000 && !errs.length;) {
      const x = await page.evaluate(() => { const b = RA.B3, d = document.getElementById('b3d'), e = document.getElementById('b3end'); return { r: d.dataset.result || '', open: !!(e && e.classList.contains('open')), cine: !!(b && b.cine), sig: b ? [b.M.round, b.S.time.toFixed(1), !!b.cine, !!b.pit, d.dataset.result].join('|') : '' }; });
      if (x.r && x.open) return x.r;
      const pit = page.locator('#b3pit.open button');
      if (await pit.count().catch(() => 0)) await pit.first().click({ timeout: 5000 }).catch(() => {});
      else if (x.cine) await skip();
      await drawRatio(page, .12);
      if (x.sig !== sig) { sig = x.sig; at = Date.now(); } else if (Date.now() - at > 45000) { errs.push(`${name}: 45초 동안 멈춤 (${sig})`); return ''; }
      await page.waitForTimeout(700);
    }
    if (!errs.length) errs.push(`${name}: 8분 안에 끝나지 않음`);
    return '';
  };
  // 반대쪽 결과 화면도 빨리 보려고 한쪽을 "마지막 한 대, 바디 내구도 일부만"으로 만듦. 싸움과 승패 판정은 게임이 그대로 함
  // 질 때는 3할을 남김: 한 발에 끝나면 진 이유가 쌓일 틈이 없음
  const weaken = (side, keep) => page.evaluate(([s, keep]) => { const b = RA.B3, M = b.M, now = M[s][s === 'my' ? M.ia : M.ib]; b.S[s === 'my' ? 'A' : 'B'].hp.body *= keep; for (const r of M[s]) if (r !== now) r.dead = true; }, [side, keep]);
  // 결과 화면 내용
  const lose = async () => {
    const n = await page.locator('#b3end.open .card[data-i]').count();
    if (n < 1 || !(await page.locator('#b3end.open .card[data-i]').first().isVisible())) errs.push('패배 화면에 진 이유 카드가 없음');
    if (!(await page.locator('#b3end.open [data-a="retry"]').isVisible().catch(() => false))) errs.push('패배 화면에 다시 도전 버튼이 없음');
    await battleShot(page, 'slice-4-lose.png'); mark(`패배 화면(진 이유 ${n}장)`);
  };
  const win = async () => {
    const n = await page.locator('#b3end.open [data-b]').count();
    if (n !== 3) errs.push(`승리 화면의 보급 카드가 3장이 아님(${n}장)`);
    await battleShot(page, 'slice-3-win.png'); mark(`승리 화면(보급 ${n}장)`);
    if (n) { await page.locator('#b3end.open [data-b]').first().click(); if (!(await page.locator('#b3end.open [data-b].pick').count())) errs.push('보급 카드를 눌러도 골라지지 않음'); }
    await page.locator('#b3end.open [data-a="next"]').click().catch(() => errs.push('승리 화면에 다음 판 버튼이 없음'));
  };

  // 4) 판1: 손대지 않고 끝까지
  await page.click('#gGo');
  if (!(await opened('체험판 판1'))) return;
  await quals('체험판 판1'); if (errs.length) return;
  // 탄종별 착탄 연출(ammo-fx.js)과 폭발(blast-fx.js): 다섯 탄종 이벤트를 넣어 자국·열·전기·불꽃·연기 꼬리가 실제로 생기는지. 보이는 것만 바뀌고 승패 계산은 그대로
  //   화질을 재는 동안 상대가 부서지면 넣은 이벤트가 사라지므로(다음 기체는 깨끗함), 살아 있고 연출 중이 아닐 때 넣고 기체가 바뀌면 다시 넣음
  await page.evaluate(() => { window.__afx = { n: 0, heat: 0, shock: 0 }; });
  const put = () => page.evaluate(() => { const b = RA.B3, S = b.S; if (b.cine || b.pit || S.over || S.B.dead || window.__afxR === b.R.B) return; window.__afxR = b.R.B; for (const [ammo, fx, part] of [['ap', 'pierce', 'body'], ['he', 'blast', 'legs'], ['emp', 'shock', 'head'], ['acid', 'melt', 'body'], ['fire', 'heat', 'legs']]) S.events.push({ type: 'ammoFx', t: S.time, who: 'B', part, ammo, fx, dur: 4 }); }).catch(() => {});
  const afx = () => page.evaluate(() => { const x = window.AMMO3 && AMMO3.state('B'), g = window.__afx; if (x) { g.n = Math.max(g.n, x.spots.length); g.heat = Math.max(g.heat, x.heat); g.shock = Math.max(g.shock, x.shock); } const y = window.BLAST3 && BLAST3.stats(); if (y) { g.fx = Math.max(g.fx || 0, y.fx); g.puffs = Math.max(g.puffs || 0, y.puffs); } return g.n >= 4 && g.heat > 0 && g.shock > 0 && g.fx > 10 && g.puffs > 50; }).catch(() => false);
  let fxOk = false; for (const t = Date.now(); Date.now() - t < 45000 && !fxOk && !errs.length;) { await put(); fxOk = await afx(); if (!fxOk) await page.waitForTimeout(150); }
  if (!fxOk) errs.push(`탄종별 착탄 연출이 나오지 않음 ${JSON.stringify(await page.evaluate(() => window.__afx).catch(() => null))}`);
  // 반경 폭발: 탄이 닿을 때 이벤트의 blast.r(m)만큼(×0.41칸) 터지는지. 연출 컷·기체 교체 중이거나 같은 장에 진짜 포탄이 함께 터지면 넣은 폭발이 묻히므로, 싸우는 중일 때 다시 넣어 봄(PR 384 뒤 main에서 한 번 실패)
  const area = () => page.evaluate(() => { const b = RA.B3, S = b && b.S; if (!S || b.cine || b.pit || S.over || S.B.dead) return; const to = b.R.B.mirror.position.clone(); to.y = 1.5; AMMO3.arrive({ e: { kind: '대구경', blast: { r: 11, covers: Object.keys(b.map && b.map.covers || {}).slice(0, 1) } }, from: b.R.A.mirror.position.clone(), to }); }).catch(e => errs.push('반경 폭발 오류 ' + e.message));
  let areaOk = null; for (const t = Date.now(); Date.now() - t < 30000 && !areaOk && !errs.length;) { await area(); areaOk = await page.waitForFunction(() => { const y = window.BLAST3 && BLAST3.stats(); return y && Math.abs(y.area - 11 * .41) < .01; }, null, { timeout: 4000 }).catch(() => null); }
  if (!areaOk) errs.push('반경 폭발(blast.r)이 그려지지 않음 ' + JSON.stringify(await page.evaluate(() => ({ 연출: !!(RA.B3 && RA.B3.cine), 끝남: !!(RA.B3 && RA.B3.S && RA.B3.S.over), 크기: window.BLAST3 && BLAST3.stats() && BLAST3.stats().area })).catch(() => null)));
  if (!(await page.evaluate(() => !!(window.WET3 && WET3.stats())).catch(() => false))) errs.push('비 오는 밤(wet-night.js)이 켜지지 않음');
  if (!(await page.evaluate(() => !!window.CUT3).catch(() => false))) errs.push('전투 컷 연출(battle-cut.js)을 못 불러옴');
  if (!(await page.evaluate(() => !!(window.RING3 && window.FEEL3)).catch(() => false))) errs.push('타이밍 반격 링(counter-ring.js) 또는 손맛(feel3.js)을 못 불러옴');
  if (await page.evaluate(() => !window.AIM3 || AIM3.state().on || !!document.getElementById('aim3'))) errs.push('약점 타격이 주소 옵션(aim=1) 없이 켜졌거나 aim-shot.js를 못 불러옴');
  await battleShot(page, 'slice-battle-1280.png'); mark('판1 시작');
  let r = await finish('체험판 판1'); if (!r) return;
  const natural = r;
  if (r === 'lose') {   // 졌으면 진 이유를 보고, 다시 도전해서 이긴 화면까지
    await lose(); await page.locator('#b3end.open [data-a="retry"]').click();
    if (!(await opened('체험판 판1 다시 도전'))) return;
    await weaken('en', .01); r = await finish('체험판 판1 다시 도전'); if (!r) return;
    if (r !== 'win') { errs.push('체험판 판1: 상대를 약하게 해도 이기지 못함'); return; }
  }
  // 5) 이긴 화면 → 보급 고르기 → 판2가 열림
  await win(); if (errs.length) return;
  if (!(await opened('체험판 판2'))) return;
  const cleared = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem('robotArena.sliceTeam.v2')).cleared; } catch (e) { return -1; } });
  if (!(cleared >= 1)) errs.push('판1을 이겼는데 판2 잠금이 풀린 것으로 저장되지 않음: ' + cleared);
  mark('판2 시작');
  // 6) 판1에서 진 이유 화면을 못 봤으면 판2에서 봄
  if (natural === 'win') { await weaken('my', .3); r = await finish('체험판 판2'); if (!r) return; if (r === 'lose') await lose(); else errs.push('체험판 판2: 내 기체를 약하게 해도 지지 않아 패배 화면을 못 봄'); }
  console.log(`      체험판 흐름(판1 실제 결과 ${natural === 'win' ? '승리' : '패배'}): ${took.join(' → ')}`);
}

// 2탄 한 흐름(flow.js): 제목 → 로비 → 격납고 → 로비 → 월드맵 서울 투입 → 전투가 열리고 액자가 사라짐. 첫 해방 뒤 지도에 서울이 남음. 전투 자체는 '체험판 2탄'이 봄
// 체험판 3탄: 제목에서는 조립·전투를 준비하지 않고, 시작을 누르면 로비부터 열림. 새 저장 자리와 새 기본 팀인지도 봄. 그다음은 2탄과 같은 길
// 전투 시험장(docs/LAB.md): 바로 전투가 시작되고, 기체를 바꾸면 다시 시작하고, '방금 장면'이 같은 자리로 돌아오는지
async function labCheck(page, errs) {
  const E = m => errs.push('시험장: ' + m), wait = (f, t = 90000) => page.waitForFunction(f, null, { timeout: t }).then(() => true, () => false);
  if (!await wait(() => window.LAB && LAB.ready)) return E('전투가 안 시작됨');
  // 한 장에 전투 시간이 0.1초까지만 흘러서, 1초에 한 장 그리는 검사 기계(그래픽카드 없음)에서는 전투 6초가 1~2분이 됨. 시험장 배속을 4로 올려 그리는 장 수를 줄임(계산 걸음은 그대로)
  await page.evaluate(() => { LAB.rate = 4; });
  if (!await wait(() => LAB.stepN > 40)) return E('전투 계산이 안 흐름');
  await page.evaluate(() => document.querySelector('[data-b=menu]').click()); await page.evaluate(() => document.querySelector('[data-pre="me:3"]').click());
  if (!await wait(() => RA.B3.S.A.b.legs === '캐터필러' && LAB.stepN > 80)) return E('기체를 바꿔도 다시 시작하지 않음: ' + await page.evaluate(() => [RA.B3.S.A.b.legs, LAB.stepN, document.querySelector('#labLoad').hidden, document.querySelector('#labMsg').textContent].join()));
  const staged = await page.evaluate(async () => { const pick = v => { const s = document.querySelector('[data-part="me:head"]'); s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); };
    const n = LAB.stepN; pick('정찰 헤드'); await new Promise(r => setTimeout(r, 1500)); const kept = LAB.stepN >= n && !!document.querySelector('[data-apply].wait'); window.__labOld = RA.B3.S; document.querySelector('[data-apply]').click(); return kept; });
  if (!staged) E('부품을 고르기만 했는데 다시 시작함');
  if (!await wait(() => RA.B3 && RA.B3.S !== window.__labOld && RA.B3.S.A.b.headHitMul !== undefined && !document.querySelector('[data-apply].wait') && LAB.stepN > 40)) E('적용 후 다시가 안 먹음');
  for (const k of ['sys', 'num']) await page.evaluate(k => document.querySelector(`[data-tab="${k}"]`).click(), k);
  if (!await page.evaluate(() => !!document.querySelector('#labPan [data-sl]'))) E('수치 조절 탭이 비었음');
  // 직접 조종(pilot.js): 수동이면 손을 떼고 서 있고, D를 누르면 화면 오른쪽(경기장 +x)으로 감. 다시 Tab이면 자동
  await page.evaluate(() => { document.querySelector('#labPan [data-close]').click(); document.activeElement.blur(); }); await page.keyboard.press('Tab');
  if (!await wait(() => RA.B3.S.drive && RA.B3.S.drive.A)) E('Tab을 눌러도 수동으로 안 바뀜');
  const x0 = await page.evaluate(() => RA.B3.S.A.x); await page.keyboard.down('KeyD'); if (!await page.waitForFunction(x => RA.B3.S.over || RA.B3.S.A.x > x + 1, x0, { timeout: 60000 }).then(() => true, () => false)) E('수동에서 D를 눌러도 안 움직임: ' + await page.evaluate(x => { const S = RA.B3.S, A = S.A; return JSON.stringify({ t: S.time, dx: A.x - x, 지지대: A.anchor && A.anchor.ph, 하체: A.hp.legs, 입력: S.drive && S.drive.A, 걸음: LAB.stepN }); }, x0));
  await page.keyboard.up('KeyD'); await page.keyboard.press('Tab');
  const at = () => page.evaluate(() => { LAB.paused = true; const S = RA.B3.S; return [LAB.stepN, S.A.x, S.B.x, S.A.hp.body, S.B.hp.body]; });
  const a = await at(); await page.evaluate(() => { LAB.paused = false; LAB.startReplay(); });
  // 끝나기 0.8초(16걸음) 전부터만 배속을 1보다 낮추고(느린 기계는 한 장에 열 걸음을 넘김. 더 일찍 낮추면 그릴 장이 80장을 넘어 5분 안에 안 끝남), 끝나는 장에서 바로 멈춤(배속이 높으면 그 사이 전투가 더 흘러 자리가 달라 보임)
  // 느린 기계에서도 걸음이 늘고 있으면 더 기다리고, 60초 동안 한 걸음도 안 늘면 멈춘 것으로 봄(그래도 모두 합쳐 5분까지만)
  let done = false, last = -1;
  for (const t0 = Date.now(); !done && Date.now() - t0 < 300000;) {
    done = await page.waitForFunction(end => { if (LAB.stepN > end - 16) LAB.rate = .5; if (!LAB.replaying) LAB.paused = true; return !LAB.replaying; }, a[0], { timeout: 60000 }).then(() => true, () => false);
    const n = await page.evaluate(() => LAB.stepN); if (!done && n === last) break; last = n;
  }
  if (!done) return E('방금 장면이 안 끝남: ' + JSON.stringify(await page.evaluate(() => [LAB.stepN, RA.B3.calls, __b3.Q])) + ' / ' + a[0]);
  const b = await at(); if (b[0] - a[0] > 8 || Math.abs(b[1] - a[1]) > 8 || Math.abs(b[2] - a[2]) > 8) E('방금 장면이 다른 전투가 됨: ' + JSON.stringify([a, b]));
  // 다리가 부서진 이족이 움츠림·방패 세우기를 되풀이해도 땅속으로 꺼지지 않는지(2026-12-26 윤호 '버그발견')
  const sink = await page.evaluate(() => { const b = RA.B3, w = ['A', 'B'].find(k => b.R[k].gait && !b.R[k].glide && !b.R[k].dead3); if (!w) return null; const R = b.R[w], B = b.S[w], hp = B.hp.legs; B.hp.legs = 0; for (let i = 0; i < 30; i++) { R.crouch = (R.crouch || 0) + .3; RA.stand3(R, B, b.t, .016); } B.hp.legs = hp; return R.root.position.y; });
  if (sink !== null && sink < -.5) E('다리가 부서진 기체가 땅속으로 꺼짐: ' + sink.toFixed(2)); if (sink === null) console.log('  (이족 기체가 없어 땅속 꺼짐은 못 봄)');
}

async function trial3(page, errs, tag) {
  const E = m => errs.push('3탄: ' + m); await page.evaluate(() => { Element.prototype.requestFullscreen = undefined; });
  if (!await page.waitForFunction(() => window.__titleReady, null, { timeout: 60000 }).then(() => true, () => false)) return E('제목이 안 뜸');
  const t = await page.evaluate(() => ({ ver: document.querySelector('#gTitle .ver').textContent, early: !!window.__garageReady || !!RA.B3, vid: !!document.getElementById('gTitleV') }));
  if (!/^3탄 · /.test(t.ver)) E('제목 구석에 판 번호가 없음: ' + t.ver); if (t.early) E('시작을 누르기 전에 조립·전투 화면을 만들기 시작함'); if (tag === 'pc' && !t.vid) E('제목 배경 영상이 없음');
  // 시작을 누르면 전투 준비를 기다리지 않고 로비부터 열림(2026-12-25 윤호 "로딩이 너무 길어"). 전투 준비가 로비 앞에 다시 끼어들면 걸림
  await page.evaluate(() => { STORY.hold = 3; document.getElementById('gStart').click(); });   // 오프닝을 첫 글에서 세워 둠: 화면이 몇 초씩 굳는 기계에서 글을 놓치거나, 저절로 끝난 것을 건너뛴 것으로 잘못 보지 않게
  if (!await page.waitForFunction(() => { try { return __flow.at === 'lobby' && __flow.frame.contentWindow.__lobby.ready; } catch (e) { return false; } }, null, { timeout: 90000, polling: 50 }).then(() => true, () => false)) return E('시작을 눌러도 로비가 안 열림');
  // 첫 시작이면 오프닝이 로비를 덮음: 글이 나오고, ESC로 건너뛰면 사라지고, 다시 누르면 안 나옴(저장)
  if (!await page.waitForFunction(() => document.querySelector('#story .t.on'), null, { timeout: 60000 }).then(() => true, () => false)) E('오프닝 장면이나 글이 안 나옴');
  await page.keyboard.press('Escape'); if (!await page.waitForFunction(() => !document.getElementById('story') && !STORY.on, null, { timeout: 90000 /* 그래픽카드 없는 기계는 로비와 전투를 준비하는 동안 한 번에 10초 안팎씩 굳음. 장면을 세워 뒀으므로 사라졌다면 ESC가 먹힌 것 */ }).then(() => true, () => false)) E('오프닝이 ESC로 안 넘어감');
  if (!await page.evaluate(() => JSON.parse(localStorage.getItem('robotArena.story') || '{}').open)) E('오프닝을 본 기록이 안 남음'); await page.evaluate(() => { delete STORY.hold; });
  if (await page.evaluate(() => !!(RA.B3 || document.querySelector('#s3load.on')))) E('로비가 열리기 전에 전투 준비를 하거나 불러오기 화면이 남음');
  if (await page.evaluate(() => !!document.getElementById('gTitleV') || document.body.classList.contains('titleOn'))) E('로비로 왔는데 제목이 남아 있음');
  const k = await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('robotArena.slice3Team.v1.low') || 'null'); return o && o.team.map(r => r.legs + '/' + r.body + '/' + r.weps.map(w => w.name).join('+')); });
  if (!k || !/철퇴/.test(k[0]) || !/토치카/.test(k[1]) || !/하이에나/.test(k[2])) E('기본 팀이 다름: ' + JSON.stringify(k));
  await flowCheck(page, errs, tag, true);
}
async function flowCheck(page, errs, tag, started) {
  if (tag === 'phone') await page.setViewportSize({ width: 844, height: 390 }); const E = m => errs.push('한 흐름: ' + m);
  await page.evaluate(() => { localStorage.setItem('robotArena.coach.v1', JSON.stringify({ seen: {}, off: true })); Element.prototype.requestFullscreen = undefined; });
  if (!started) await page.waitForFunction(() => window.__garageReady && window.__partsAll && window.__flow, null, { timeout: 120000 });   // 3탄은 조립 화면을 처음 열 때 준비함
  // 액자 안 화면이 다 열릴 때까지 기다렸다가 그 틀을 돌려줌
  const frame = async (k, ready) => { const end = Date.now() + 60000; while (Date.now() < end) { const f = page.frames().find(q => q.url().includes(k)); if (f && await f.evaluate(ready).catch(() => false)) return f; await page.waitForTimeout(200); } E(k + ' 화면이 안 열림'); return null; };
  const lobby = () => frame('lobby.html', () => !!(window.__lobby && __lobby.ready)), map = () => frame('world-map.html', () => !!(window.__worldMap && __worldMap.view && __worldMap.view.pick)), press = (f, q) => f.evaluate(q => document.querySelector(q).click(), q).catch(() => {});   // 누르는 순간 액자가 사라질 수 있음
  if (!started) await page.evaluate(() => document.getElementById('gStart').click());
  let f = await lobby(); if (!f) return;
  await page.keyboard.press('Enter'); await page.waitForTimeout(300); if (await page.evaluate(() => document.getElementById('b3d').classList.contains('open'))) return E('로비에서 ENTER를 눌렀는데 뒤의 조립 화면이 출격함');
  // 3탄 회수 상자: 로비 메뉴 '보급'에서 열고 로비로 돌아옴
  const supply = () => frame('supply.html', () => !!(window.__supply && __supply.ready));
  if (started) { await page.evaluate(() => localStorage.setItem(GACHA3.KEY, JSON.stringify({ tickets: 1 }))); await press(f, '.hm [data-id=supply]'); f = await supply(); if (!f) return; await press(f, '#go'); await press(f, '#skip');
    if (!await f.waitForFunction(() => !__supply.busy && GACHA3.box().n === 1, null, { timeout: 60000 }).then(() => true, () => false)) E('로비에서 연 보급에서 상자가 안 열림'); await press(f, '.hm [data-id=hangar]'); f = await lobby(); if (!f) return;
    // 보관함: 도끼를 격납고로 옮기면 조립 화면 목록에 나오고, 안 옮긴 랜스는 안 나와야 함. 도끼를 달면 남은 수가 0이 되고 저장에 번호가 적히며, 되돌리면 돌아옴
    await page.evaluate(() => { const b = GACHA3.box(); for (const n of ['도끼', '랜스']) GACHA3.add(b, n, '양호', 2); GACHA3.put(b); }); await press(f, '.hm [data-id=store]'); f = await frame('storage.html', () => !!(window.__store && __store.ready)); if (!f) return E('로비에서 보관함이 안 열림'); await f.evaluate(() => { document.querySelector('#grid [data-i^="도끼|"]').click(); document.querySelector('#det [data-m]').click(); }); await press(f, '.hm [data-id=hangar]'); f = await lobby(); if (!f) return; }
  await press(f, '.hm [data-id=hangar]'); /* 그래픽카드 없는 검사 기계는 로비 한 장에 1초 가까이 걸려 5초로는 모자랐음. 60초도 4배 느린 기계에서는 약 50초가 걸려 빠듯했음(2026-12-25) */ if (!await page.waitForFunction(() => !__flow.at, null, { timeout: 120000, polling: 100 }).then(() => true, () => false)) return E('로비의 격납고를 눌러도 조립 화면으로 안 감 ' + await page.evaluate(() => JSON.stringify({ 화면: __flow.at, 불러오기: (document.querySelector('#s3load.on .s3st') || {}).textContent ?? '안 뜸', 조립준비: !!window.__garageReady })).catch(() => ''));
  if (started) { const L = await page.evaluate(() => { document.querySelector('#gPT [data-k=weapon]').click(); const L = [...document.querySelectorAll('#gList .g-pc')].map(c => c.dataset.part); document.querySelector('#gPT [data-k=legs]').click(); return L; }); if (!L.includes('도끼') || L.includes('랜스')) E('보관함에서 옮긴 부품만 조립 화면에 나와야 함: ' + L.join(', '));
    const k = await page.evaluate(async () => { const q = s => document.querySelector(s), W = f => new Promise(r => { const t0 = performance.now(), go = () => f() ? r(true) : performance.now() - t0 > 30000 ? r(false) : setTimeout(go, 100); go(); }), lf = () => (q('#gList [data-part="도끼"] .lf') || {}).textContent, on = () => JSON.parse(localStorage.getItem('robotArena.slice3Team.v1.low')).team[0].weps.some(w => w.name === '도끼' && w.u > 0);
      q('#gPT [data-k=weapon]').click(); if (lf() !== '남은 1') return '처음 ' + lf(); q('#gList [data-part="도끼"]').click(); q('#gDet .go2 button').click(); if (!await W(() => on() && lf() === '남은 0')) return '달아도 ' + lf(); q('#gUndo').click(); if (!await W(() => !on() && lf() === '남은 1')) return '되돌려도 ' + lf(); q('#gPT [data-k=legs]').click(); return ''; }); if (k) E('부품 개수가 틀림: ' + k); }
  // 3탄은 인물 대사가 없음(2026-12-24 윤호)
  if (await page.evaluate(() => window.S3 && document.getElementById('b3bark').textContent !== '대사 끄기')) E('3탄에 인물 대사가 켜져 있음');
  // 기체 이름 짓기(2026-12-25 윤호): 고른 칸을 눌러 쓰고 Enter로 저장. 태그 글자는 글로만, 이름은 전투까지 이어짐(아래에서 확인)
  if (started) { await page.locator('#gTabs button.on').click(); await page.keyboard.type('<b>불곰'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
    const n = await page.evaluate(() => { const k = document.querySelector('#gTabs button.on'); return [k.querySelector('.m b').textContent, k.querySelectorAll('b').length, !!document.getElementById('gNick'), document.getElementById('b3d').classList.contains('open')].join(); }); if (n !== '＜b＞불곰,1,false,false') E('기체 이름을 지었는데 칸이 다름: ' + n); }
  // 장갑 두께 창(2026-12-25 윤호): 막대를 끝까지 밀면 두께·무게가 늘고 저장되며, 기본으로 돌리면 편성에서 지워지고, 닫으면 기체 재질이 돌아옴
  if (started) { const m = await page.evaluate(() => { const T = () => JSON.parse(localStorage.getItem('robotArena.slice3Team.v1.low')).team, i = T().length && document.querySelector('#gDial input'), wt = () => parseFloat(document.querySelector('#gDial .nm b').textContent); if (!i || !window.__dial) return '창이 없음';
      document.getElementById('gArm').click(); const w0 = wt(), base = i.value; i.value = i.max; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change')); const w1 = wt(), p = T().some(r => r.plate === 1); i.value = base; i.dispatchEvent(new Event('input')); i.dispatchEvent(new Event('change'));
      const left = T().some(r => r.plate != null), eq = wt() === w0; document.getElementById('gArm').click(); return !(w1 > w0) ? `무게가 안 늘어남(${w0} → ${w1})` : !p ? '저장이 안 됨' : left || !eq ? '기본으로 안 돌아옴' : __dial.open ? '창이 안 닫힘' : ''; }); if (m) E('장갑 두께: ' + m); }
  // 화면 배율 125%(윈도우)에서 조립 화면 캔버스를 매 장 다시 잡지 않는지: 다시 잡으면 검게 깜빡임(2026-12-24)
  if (started) { const n = await page.evaluate(async () => { const c = document.getElementById('gcv'), d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'), dpr = window.devicePixelRatio; Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => 1.3333 });
      await new Promise(r => setTimeout(r, 1500)); let n = 0; Object.defineProperty(c, 'width', { configurable: true, get() { return d.get.call(this); }, set(v) { n++; d.set.call(this, v); } }); await new Promise(r => setTimeout(r, 2500)); delete c.width; Object.defineProperty(window, 'devicePixelRatio', { configurable: true, get: () => dpr }); return n; });
    if (n > 3) E('조립 화면 캔버스를 계속 다시 잡음(검게 깜빡임): 2.5초에 ' + n + '번'); }
  await page.evaluate(() => document.getElementById('gHome').click()); f = await lobby(); if (!f) return;
  await press(f, '#go'); f = await map(); if (!f) return;
  if (await f.evaluate(() => __worldMap.view.pick) !== 'seoul') E('월드맵이 서울 작전부터 열리지 않음');
  await f.evaluate(() => [...document.querySelectorAll('button')].find(b => /작전 투입/.test(b.textContent)).click()).catch(() => {});
  if (!await page.waitForFunction(() => document.getElementById('b3d').classList.contains('open') && !__flow.at && !document.querySelector('#flow iframe'), null, { timeout: 60000 }).then(() => true, () => false)) return E('작전 투입 뒤 전투가 안 열리거나 액자가 남음');
  // 첫 스테이지가 새 을지로(건물 18채와 시내버스, place-eulji.js)로 열리는지. 예전에는 엄폐물이 30개를 넘는지로 봤는데 을지로는 28개
  if (started && !await page.waitForFunction(() => window.RA.B3 && RA.B3.S && RA.B3.map && /^판1\//.test((RA.B3.map.variant || {}).id) && RA.B3.S.covers.filter(c => /^shop/.test(c.id)).length >= 12 && RA.B3.S.covers.some(c => c.id === 'cityBus'), null, { timeout: 60000 }).then(() => true, () => false)) E('3탄 전투가 서울 큰 전장으로 열리지 않음');
  if (started && !await page.evaluate(() => RA.B3.M.my.some(r => r.name === '＜b＞불곰'))) E('지은 기체 이름이 전투에 안 나옴');
  // 새 기능 첫 안내(coach-new.js, 2026-12-25): 글이 비지 않고, 쪽지가 화면 안에 뜨고, 누르면 닫히는지. 전투를 멈추지 않으므로 여기서 직접 띄워 봄
  if (started) { const n = await page.evaluate(() => { const b = RA.B3, C = RA.SIM.C, L = document.getElementById('coach3') || document.getElementById('b3d'), api = { L, seen: () => true, know() {}, card() {}, quiet: true }, bad = [];
      for (const q of COACHN.LIST) for (const who of ['A', 'B']) { const t = typeof q.t === 'function' ? q.t(C, { who }, b.S) : q.t; if (!t || !t[0] || !t[1] || /undefined|NaN|null/.test(t.join())) bad.push(q.key); } for (const h of COACHN.help()) if (/undefined|NaN|null/.test(h.join())) bad.push('도움말 ' + h[0]);
      if (bad.length) return '글이 이상함: ' + bad.join(); COACHN.tick(b, api); COACHN.push({ key: '_t', must: 1, c: '#fff', t: ['검사', '두 줄이 될 만큼 긴 글을 넣어 화면 밖으로 나가지 않는지 봅니다. 폰 가로에서도 같습니다'] }); COACHN.tick(b, api);
      const e = document.querySelector('.cNote'); if (!e) return '쪽지가 안 뜸'; const r = e.getBoundingClientRect(); if (!r.width || r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return '쪽지가 화면 밖: ' + [r.left, r.top, r.right, r.bottom].map(Math.round);
      e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); const shut = COACHN.now === null && e.classList.contains('out'); COACHN.clear(); return shut ? '' : '쪽지를 눌러도 안 닫힘'; }); if (n) E('새 기능 안내 ' + n); }
  // 직접 조종(pilot.js): 처음에는 자동, Tab이면 수동으로 계산에 입력이 들어가고 다시 Tab이면 자동
  if (started) { const drv = v => page.waitForFunction(v => { const b = RA.B3; if (b && b.cine) b.cine.skip = true; return !!(b && b.S && window.PILOT3 && !!(b.S.drive && b.S.drive.A) === v); }, v, { timeout: 60000 }).then(() => true, () => false);
    if (!await drv(false) || await page.evaluate(() => PILOT3.man)) E('직접 조종이 없거나 처음부터 수동임'); else { await page.keyboard.press('Tab'); if (!await drv(true)) E('Tab을 눌러도 수동으로 안 바뀜');
      else { const sp = () => page.evaluate(() => (document.querySelector('[data-s3].on') || {}).dataset?.s3), v0 = await sp(); await page.keyboard.press('Space'); if (await sp() !== v0) E('수동에서 Space(점프)를 눌렀는데 배속이 바뀜'); }   // 윤호 2026-12-25 "점프는 스페이스로"
      await page.keyboard.press('Tab'); if (!await drv(false)) E('다시 Tab을 눌러도 자동으로 안 돌아옴'); } }
  // 이기면 회수 상자를 받고, 승리 화면 위에서 열었다가 그 화면으로 돌아옴. 뽑은 부품의 품질은 그 한 개를 단 기체의 전투 수치에만 들어감(안 단 하체 걸작은 안 들어감)
  if (started) { await page.waitForFunction(() => !document.getElementById('cutGate'), null, { timeout: 60000 }).catch(() => E('출격 문이 안 열림'));
    const q = await page.evaluate(() => { const r = JSON.parse(localStorage.getItem('robotArena.slice3Team.v1.low')).team[0], b = { legStat: { hp: 100 }, bodyStat: { hp: 100 }, detect: 100, weapons: [{ key: r.weps[0].name }] }; localStorage.setItem(GACHA3.KEY, JSON.stringify({ tickets: 0, start: 1, units: [{ id: r.u.body[1], name: r.body, q: '걸작', up: 5 }, { id: r.weps[0].u, name: r.weps[0].name, q: '걸작', up: 5 }, { id: 9999, name: r.legs, q: '걸작', up: 5 }] })); GACHA3.boost(b, r);
      const w = BattleSim.makeBot({ ...RA.B3.M.my[0].build, weapons: [{ ...RA.B3.M.my[0].build.weapons[0], up: 1.05 }] }, 0, 1), w0 = BattleSim.makeBot({ ...RA.B3.M.my[0].build, weapons: [{ ...RA.B3.M.my[0].build.weapons[0], up: 0 }] }, 0, 1); RA.B3.Q = [{ k: 'end', won: true }]; RA.B3.cine = { k: 'round', t: 0, dur: .01, fired: {}, at: performance.now() }; return [b.bodyStat.hp, b.legStat.hp, b.weapons[0].up, +(w.guns[0].w.dmg / w0.guns[0].w.dmg).toFixed(3)].join(); });
    if (q !== '105,100,1.05,1.05') E('뽑은 품질이 전투 수치에 안 들어감: ' + q);
    if (!await page.waitForFunction(() => /\(3\)/.test((document.querySelector('#b3end.open [data-a=box]') || {}).textContent || ''), null, { timeout: 60000 }).then(() => true, () => false)) E('이겼는데 회수 상자 단추가 없음');
    else { await page.evaluate(() => document.querySelector('#b3end [data-a=box]').click()); f = await supply(); if (!f) return; const top = await page.evaluate(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return e === __flow.frame ? '' : e ? e.tagName + '#' + e.id + '.' + e.className : '없음'; }); if (top) E('승리 화면 위로 보급이 안 올라옴: 맨 위가 ' + top);
      await press(f, '#back'); if (!await page.waitForFunction(() => !__flow.at && document.getElementById('b3end').classList.contains('open'), null, { timeout: 20000 }).then(() => true, () => false)) E('보급에서 돌아가기를 눌러도 승리 화면으로 안 돌아옴'); }
    await page.evaluate(() => { delete document.getElementById('b3d').dataset.result; }); }
  // 불러올 때 지은 도시를 첫 판에 다시 쓸 때 하늘·안개가 기본값(거의 검정)으로 돌아가지 않는지(2026-12-25)
  if (started && await page.evaluate(() => { const c = RA.B3 && RA.B3.scene, d = 0x05090f; return !!c && (c.background.getHex() === d || c.fog.color.getHex() === d); })) E('첫 판의 하늘이나 안개가 기본값이라 먼 건물이 까맣게 묻힘');
  // 3탄: 전투를 그만두면 조립 화면이 아니라 로비로 돌아옴(2026-12-25 윤호 "승리/패배 결과 → 로비 복귀")
  if (started) { await page.evaluate(() => { const K = 'robotArena.slice3Team.v1.low', S = JSON.parse(localStorage.getItem(K)); S.scars = S.team.map((r, i) => ({ legs: [r.legs, 1], body: [r.body, i ? 1 : 0], head: [r.head, 1], weps: r.weps.map(w => [w.name, 1]) })); RA.close3D(); localStorage.setItem(K, JSON.stringify(S)); });
    f = await lobby(); if (!f) return; const L = await f.evaluate(() => [document.getElementById('nx')?.textContent || '', document.getElementById('dm').hidden ? '' : document.getElementById('dm').textContent]);
    if (!/끊어진 다리/.test(L[0])) E('로비에 다음 스테이지 이름이 없음: ' + L[0]); if (!/수리 중/.test(L[1])) E('로비 기체에 지난 전투 손상이 안 보임'); }
  await page.evaluate(() => { RA.close3D(); __flow.open('map', { done: ['seoul'], fresh: true }); }); f = await map(); if (!f) return;
  if (!await f.waitForFunction(() => __worldMap.view.done.includes('seoul'), null, { timeout: 30000 }).then(() => true, () => false)) E('첫 해방 뒤 지도에서 서울이 해방으로 안 바뀜');
  // 되찾은 스테이지를 작전 지도에서 다시 고름(stage-pick.js, 2026-12-26 윤호): 첫 스테이지만 이긴 상태라 앞의 둘이 열려 있고, 고르면 출격 단추 이름과 저장이 바뀜. 부산은 기본으로 잠김
  if (started) { await page.evaluate(() => __flow.go('map')); f = await map(); if (!f) return; const p = await f.evaluate(() => { const q = s => document.querySelector(s); __worldMap.pick('busan'); const lock = q('.wm-go').disabled && /정식판/.test(q('.wm-mk.full .wm-lb span')?.textContent) && /정식판에서 열립니다/.test(q('.wm-go').textContent); __worldMap.pick('seoul'); const B = [...document.querySelectorAll('[data-stage]')], open = B.filter(b => !b.disabled).length; B[0].click(); const r = q('.wm-pn').getBoundingClientRect(), g = q('.wm-go').getBoundingClientRect(); return [lock, B.length, open, q('.wm-go small').textContent, g.height > 20 && g.bottom <= r.bottom + 1 && g.bottom <= innerHeight].join(); });
    if (p !== 'true,3,2,잿빛 골목,true') E('스테이지 고르기가 다름(부산이 정식판 표시로 잠김, 단추 수, 열린 수, 출격 이름, 단추가 화면 안): ' + p); if (await page.evaluate(() => JSON.parse(localStorage.getItem('robotArena.slice3Team.v1.low')).enemy) !== '판1') E('고른 스테이지가 저장되지 않음'); }
  // 3탄 부산(busan-trial.js, 2026-12-25 윤호 "부산까지 넣어줄래?"): 서울을 되찾은 저장이면 제목·지도가 부산을 다음 작전으로 고르고, 투입하면 부산 첫 스테이지가 광안리 전장에서 열리고, 이기면 부산 진행만 오름
  if (started) { await page.evaluate(() => { const K = 'robotArena.slice3Team.v1.low', S = JSON.parse(localStorage.getItem(K)); S.cleared = 3; S.freed = ['seoul']; S.op = 'seoul'; localStorage.setItem(K, JSON.stringify(S)); }); await page.goto(page.url() + '&busan=1');   // 부산은 기본으로 잠겨 있음(2026-12-26)
    if (!await page.waitForFunction(() => window.__titleReady, null, { timeout: 60000 }).then(() => true, () => false)) return E('부산: 제목이 안 뜸'); if (await page.evaluate(() => document.querySelectorAll('#gPicks button').length) !== 13) E('부산: 제목에 스테이지가 13개가 아님');
    await page.evaluate(() => document.getElementById('gStart').click()); f = await lobby(); if (!f) return; if (!/빈 해변/.test(await f.evaluate(() => document.getElementById('nx').textContent))) E('부산: 로비의 다음 스테이지가 부산이 아님');
    await press(f, '#go'); f = await map(); if (!f) return; if (await f.evaluate(() => __worldMap.view.pick + document.querySelector('.wm-go').disabled) !== 'busanfalse') E('부산: 지도에서 부산에 투입할 수 없음'); await press(f, '.wm-go');
    if (!await page.waitForFunction(() => document.getElementById('b3d').classList.contains('open') && !__flow.at && RA.B3 && RA.B3.S && RA.B3.map.variant.id === '판3/a/아침' && RA.B3.M.en[0].name === '해변 포수', null, { timeout: 90000 }).then(() => true, () => false)) return E('부산 첫 스테이지가 안 열림');
    await page.waitForFunction(() => !document.getElementById('cutGate'), null, { timeout: 60000 }).catch(() => {}); await page.evaluate(() => { RA.B3.Q = [{ k: 'end', won: true }]; RA.B3.cine = { k: 'round', t: 0, dur: .01, fired: {}, at: performance.now() }; });
    if (!await page.waitForFunction(() => document.querySelector('#b3end.open [data-a=next]'), null, { timeout: 60000 }).then(() => true, () => false)) return E('부산 첫 스테이지를 이겼는데 보급 화면이 안 뜸');
    const v = await page.evaluate(() => { const S = JSON.parse(localStorage.getItem('robotArena.slice3Team.v1.low')); return [S.cleared, S.busan, S.enemy, GACHA3.box().stages.at(-1)].join(); }); if (v !== '3,1,부산2,부산앞') E('부산: 이긴 뒤 저장이 다름: ' + v); }
}

// 폰 가로(phone-land.js): 손가락으로 쓰는 폰을 가로로 들면 기체 왼쪽·목록 오른쪽, 카드를 왼쪽으로 끌면 집히고 위아래로 밀면 안 집힘. 세로로 들면 돌려 달라는 안내
/* 처음 조립 화면과 전투 뒤 다시 온 조립 화면이 같은가(2026-12-25 윤호 "이어지는 조립하는곳은 깨지는게 많네"): 세 스테이지, 창 폭 1920과 1366에서
   이름표와 지시선(카메라 자리)이 처음과 같은 자리인지, 마우스 휠이 먹는지. 과적인 채 정찰 화면에서 바로 출격하면 확인 줄이 뜨며 조립 화면으로 돌아오는 길을 씀 */
/* 조립 화면 나무 목록(inv2.js)·고유 이름(part-name.js)·전투 성향 줄: 가지마다 부품이 나오고, 하체는 고르면 설명이 나오고, 모든 부품에 고유 이름이 있고, 성향 줄이 늘 보이고 눌리는지 */
async function partTree(page, errs) {
  const bad = await page.evaluate(async () => {
    const q = s => document.querySelector(s), out = [], cnt = () => document.querySelectorAll('#gList .g-pc').length, seen = new Set(), wait = () => new Promise(r => setTimeout(r, 60)), see = e => { const r = e && e.getBoundingClientRect(); return !!r && r.width > 20 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; };
    if (!window.INV2 || !INV2.on) return ['나무 목록이 안 켜짐'];
    for (const t of ['legs', 'body', 'head', 'weapon']) {
      q(`#gPT [data-k=${t}]`).click(); await wait(); const all = cnt(), keys = [...document.querySelectorAll('#gTree .l1, #gTree .l2')].filter(b => b.dataset.n !== 'all').map(b => [b.dataset.n, b.classList.contains('l1')]); let sum = 0;
      document.querySelectorAll('#gList h4').forEach(h => { if (seen.has(h.textContent)) out.push('이름이 겹침: ' + h.textContent); seen.add(h.textContent); }); document.querySelectorAll('#gList .g-pc').forEach(c => { if (!PARTN.kind(c.dataset.part)) out.push('고유 이름 없음: ' + c.dataset.part); });
      if (keys.length < 2) out.push(t + ' 가지가 없음'); if (!see(q('#gChip'))) out.push(t + '에서 전투 성향이 안 보임');
      for (const [k, top] of keys) { q(`#gTree [data-n="${k}"]`).click(); await wait(); const n = cnt(); if (!n) out.push(k + '에 부품이 없음'); if (top) sum += n; if ((t === 'legs' || t === 'weapon') && !q('#gKd').textContent) out.push(k + ' 설명이 없음'); }
      if (sum !== all) out.push(`${t} 가지 합계 ${sum}개가 전체 ${all}개와 다름`);
    }
    const c = q('#gChip button:not(.on)'), k = c.textContent; c.click(); await wait(); if (!/on/.test([...document.querySelectorAll('#gChip button')].find(b => b.textContent === k).className)) out.push('전투 성향이 안 바뀜'); return out;
  });
  bad.forEach(m => errs.push('부품 나무 목록: ' + m));
}

async function garageAgain(page, errs) {
  const E = m => errs.push('전투 뒤 조립 화면: ' + m), SIZE = [[1920, 1080], [1366, 768]], was = page.viewportSize(); await page.waitForFunction(() => window.__garageReady, null, { timeout: 120000 }); await partTree(page, errs);
  const heavy = ammo => page.evaluate(ammo => { const d = __blueprint.get(); d.weapons = [0, 1, 2, 3].map(slot => ({ id: 'std-cannon-1', ammo, slot })); __blueprint.set(d); }, ammo);
  const look = async () => { const out = []; for (const [width, height] of SIZE) { await page.setViewportSize({ width, height }); await page.waitForTimeout(500);
    out.push(await page.evaluate(async () => { const co = document.getElementById('gCo'), ln = document.getElementById('gLines'), cv = document.getElementById('gcv'), wait = ms => new Promise(r => setTimeout(r, ms)), at = () => [...co.children].flatMap(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right]; }).concat([...ln.querySelectorAll('circle')].flatMap(c => [+c.getAttribute('cx'), +c.getAttribute('cy')])), calm = async () => { const t0 = performance.now(); await Promise.race([document.fonts.ready, wait(20000)]); let a = '', n = 0; while (n < 3 && performance.now() - t0 < 25000) { await wait(200); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const b = at().join() + __gcam.at() + cv.width; n = b === a ? n + 1 : 0; a = b; } return n >= 3; },   // 느린 검사 기계에서는 창 크기를 바꾸고 1.5초 뒤에도 자리가 덜 잡혀 옛 자리를 재던 것: 세 번 내리 같을 때까지 기다림
        still = await calm(), pos = at(), txt = `글꼴 ${document.fonts.status} ${[...document.fonts].filter(f => f.status === 'loaded').length}개, 이름표 폭 ${[...co.children].map(e => e.offsetWidth).join(' ')}`, cam = __gcam.at() + ' 화면 ' + cv.width + 'x' + cv.height + (still ? '' : ' (자리가 안 멈춤)'), turn = async d => { const a = ln.innerHTML; cv.dispatchEvent(new WheelEvent('wheel', { deltaY: d, bubbles: true, cancelable: true })); for (let i = 0; i < 40; i++) { await wait(100); if (ln.innerHTML !== a) return true; } return false; };
      const zoom = await turn(-100); await turn(100); await calm(); return { pos, n: co.children.length, cam, txt, zoom, bot: (r => r.scrollHeight > r.clientHeight + 1)(document.querySelector('.g-bot')) }; })); } return out; };
  await heavy('철갑탄'); await page.waitForTimeout(1500); const first = await look();
  // 이름표는 기체 쪽 끝(지시선이 붙는 곳)이 제자리인지 봄: 왼쪽 이름표는 오른쪽 끝, 오른쪽 이름표는 왼쪽 끝. 바깥쪽 끝은 글자 폭(글꼴이 언제 왔는지)에 따라 움직이는 것이 맞음
  const gap = (f, q) => { const d = q.pos.map((v, k) => Math.abs(v - f.pos[k])), out = []; for (let i = 0; i < q.n; i++) out.push(Math.min(d[i * 3], d[i * 3 + 2]), d[i * 3 + 1]); return out.concat(d.slice(q.n * 3)); };
  const same = async where => { (await look()).forEach((q, i) => { const w = SIZE[i][0], f = first[i], off = f.pos.length !== q.pos.length ? 999 : Math.max(...gap(f, q)); if (off <= 12 && f.txt !== q.txt) console.log(`      (참고) ${where}, 폭 ${w}: 처음 ${f.txt} / 지금 ${q.txt}`); if (off > 12) E(`${where}, 폭 ${w}: 이름표나 기체 자리가 처음과 ${Math.round(off)}칸 다름 (카메라 거리·기준·높이·방향: 처음 ${f.cam}, 지금 ${q.cam}, ${f.txt} / ${q.txt}, 칸별 ${gap(f, q).map(Math.round).join(',')})`); if (!q.zoom) E(`${where}, 폭 ${w}: 휠로 확대가 안 됨`); if (q.bot) E(`${where}, 폭 ${w}: 정찰 보고가 아래 띠를 넘침`); }); };
  const go = () => page.evaluate(() => { const b = document.querySelector('#gOver button'); (b || document.getElementById('gGo')).click(); }), fight = () => page.waitForFunction(() => window.RA && RA.B3 && RA.B3.M && !document.getElementById('cutGate'), null, { timeout: 120000 });
  await go(); await go();
  for (const [n, name] of [[1, '첫 스테이지 뒤'], [2, '둘째 스테이지 뒤']]) { await fight(); await page.evaluate(() => { RA.B3.Q = [{ k: 'end', won: true }]; RA.B3.cine = { k: 'round', t: 0, dur: .01, fired: {}, at: performance.now() }; });
    await page.waitForSelector('#b3end.open [data-b]', { state: 'attached', timeout: 60000 }); await heavy(n === 1 ? '고폭탄' : '철갑탄');
    await page.evaluate(() => { document.querySelector('#b3end [data-b]').click(); document.querySelector('#b3end [data-a=next]').click(); }); await page.waitForSelector('#b3end [data-a=sortie]', { state: 'attached', timeout: 60000 }); await page.evaluate(() => { delete document.getElementById('b3d').dataset.result; document.querySelector('#b3end [data-a=sortie]').click(); });
    if (!await page.waitForSelector('#gOver', { timeout: 20000 }).then(() => true, () => false)) { E(`${name}: 과적 확인 줄이 안 뜸`); break; } await same(name); await go(); }
  await fight(); await page.evaluate(() => RA.close3D()); await same('셋째 스테이지를 그만둔 뒤'); await page.setViewportSize(was);
}

async function landPhone(page, errs) {
  await page.waitForFunction(() => window.__garageReady && window.__blueprint, null, { timeout: 90000 }); const E = m => errs.push('폰 가로: ' + m);
  await page.evaluate(() => { Element.prototype.requestFullscreen = undefined; document.getElementById('gStart').click(); }); await page.waitForTimeout(1500);
  const big = await page.evaluate(() => { let n = 0; for (const s of Object.values(RA.P3.src)) s.g.traverse(o => { for (const m of [].concat(o.material || [])) if (m.map && m.map.image && m.map.image.width > 512) n++; }); return IOS3.on ? n : 0; }); if (big) E(`아이폰인데 안 줄어든 부품 그림 ${big}장(iphone.js)`);
  const box = await page.evaluate(() => { document.querySelector('#gPT [data-k=weapon]').click(); const c = document.querySelectorAll('#gList .g-pc')[0]; c.scrollIntoView({ block: 'center' }); const r = q => { const b = (q.nodeType ? q : document.querySelector(q)).getBoundingClientRect(); return { x: b.left, y: b.top, r: b.right, b: b.bottom }; }; return { side: r('.g-side'), go: r('#gGo'), c: r(c), w: innerWidth, h: innerHeight, land: !!(window.LAND && LAND()) }; });
  if (!box.land) return E('가로 배치가 안 켜짐'); if (box.side.x < box.w * .45 || box.side.b > box.go.y + 1 || box.go.b > box.h) return E('목록이나 출격 단추 자리가 틀림 ' + JSON.stringify(box));
  const cd = await page.context().newCDPSession(page), x = (box.c.x + box.c.r) / 2, y = (box.c.y + box.c.b) / 2, t = (type, a, b) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: a, y: b, id: 1 }] });
  const pull = async (dx, dy) => { await t('touchStart', x, y); for (let i = 1; i <= 8; i++) { await t('touchMove', x + dx * i, y + dy * i); await page.waitForTimeout(40); } const on = await page.evaluate(() => document.querySelector('#gSlots.on') ? 1 : 0); await t('touchEnd'); await page.waitForTimeout(400); return on; };
  if (await pull(0, 6)) return E('위아래로 밀었는데 부품이 집힘'); if (!(await pull(-12, 1))) return E('왼쪽으로 끌어도 안 집힘');
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(600); if (!(await page.evaluate(() => document.querySelector('#turn.on') && window.__b3hold))) E('세로로 들어도 안내가 안 뜨거나 전투가 안 멈춤');
}

// 약점 타격(?slice=1&aim=1): 전투를 열고 → 원이 뜨면 가장자리를 눌러 슬로우 → 1번 탄 → 한 발이 나가고 배속 복귀. 처음 두 발은 고를 때까지 멈춰 있는지도 봄
// 체험판 2탄(?slice=2): 약점 타격 흐름에 더해, 따라가는 카메라가 두 기체를 화면 안에 담는지와 버튼 손맛이 켜져 있는지
async function slice2(page, errs, tag) {
  // 장착 방식(garage-mount.js): 무기 카드를 누르면 자리 네 곳이 뜨고, 빈 등 자리를 누르면 그 자리에 하나 더 붙어야 함
  await page.waitForFunction(() => window.__garageReady && window.__blueprint, null, { timeout: 90000 }).catch(() => {});
  const mt = await page.evaluate(async () => {
    const d = __blueprint.get(), n = d.weapons.length, w = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('#gPT button')[3].click(); await w(100); [...document.querySelectorAll('#gList .g-pc')].find(c => /바이퍼 화학 분사기/.test(c.textContent)).click(); await w(300);
    const B = [...document.querySelectorAll('#gSlots button')]; if (B.length !== 4) return '자리가 네 곳이 아님(' + B.length + ')'; B.find(b => b.dataset.slot === '2').click();
    for (let i = 0; i < 200 && __blueprint.get().weapons.length === n; i++) await w(100); const r = __blueprint.get().weapons; __blueprint.set(d); return r.length === n + 1 && r[n].slot === 2 ? '' : '등 오른쪽 자리에 안 붙음 ' + JSON.stringify(r.map(x => x.slot)); });
  if (mt) { errs.push('2탄 장착: ' + mt); return; }
  // 처음 온 사람 안내(garage-guide.js)와 무기 카드의 탄 표시: 제목을 지나면(여기서는 직접 부름) 안내가 뜨고, 건너뛰면 부위 설명으로 바뀌고, 탄을 누르면 설명이 나와야 함
  const gd = await page.evaluate(() => { const q = s => document.querySelector(s); if (!window.__guide) return '안내 없음'; while (__guide.state.note) q('#gGuide button').click(); if (__guide.state.at < 0) __guide.start(); if (__guide.state.at < 0) return '첫 안내가 안 뜸'; [...document.querySelectorAll('#gGuide button')].pop().click(); if (__guide.state.at >= 0) return '건너뛰기가 안 됨';
    q('#gPT [data-k=weapon]').click(); const i = q('.am [data-a=he]'); if (!i) return '탄 표시 없음'; i.click(); return /고폭탄/.test(q('#gDet').textContent) ? '' : '탄 설명이 안 나옴: ' + q('#gDet').textContent; });
  if (gd) { errs.push('2탄 격납고 안내: ' + gd); return; }
  // 시험 사격(garage-fire.js): 누르면 쏘기 시작하고, 끝나면 이름표가 돌아와야 함
  const fr = await page.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 100 && (__feel.busy || !document.getElementById('gFire')); i++) await w(100); for (let i = 0; i < 50 && !__fire.firing; i++) { document.getElementById('gFire').click(); await w(100); } if (!__fire.state()) return '눌러도 안 쏨'; for (let i = 0; i < 300 && __fire.firing; i++) await w(100); return __fire.firing ? '안 끝남' : ''; });
  if (fr) { errs.push('2탄 시험 사격: ' + fr); return; }
  await aimFlow(page, errs, '2-' + tag); if (errs.length) return;
  await slice2Cam(page, errs); if (errs.length) return;
  // 맞는 순간(hit-fx.js, 윤호가 고른 "가+나 섞기"): 철갑 관통·튕김·연사·부식은 금속 효과가 맡고 고폭·전기는 예전 효과로 넘기는지
  const hx = await page.evaluate(() => { if (!window.HITFX || HITFX.style !== 'mix') return '섞기가 안 켜짐'; const b = RA.B3, w = ['A', 'B'].find(w => b.R[w] && !b.R[w].dead3); if (!w) return ''; const to = b.R[w].mirror.position.clone().setY(2), from = to.clone(); from.x += 12;
    const L = [['대구경', 'pen', 'ap', 1], ['대구경', 'bounce', 'ap', 1], ['소구경', 'pen', '', 1], ['화학', 'chem', 'acid', 1], ['대구경', 'pen', 'he', 0], ['화학', 'chem', 'emp', 0], ['미사일', 'pen', '', 0]], out = L.filter(([kind, res, ammo, ok]) => HITFX.take({ e: { kind, res, ammo, part: 'body' }, tw: w, from, to }) !== !!ok).map(x => x.slice(0, 3).join(' '));
    HITFX.tick(.03); if (!(HITFX.stats().fx > 20)) out.push('불꽃이 안 그려짐'); HITFX.clear(); return out.join(' / '); });
  if (hx) { errs.push('2탄 피탄 효과: ' + hx); return; }
  const gt = await page.evaluate(() => {   // 이족 걸음(biped-gait.js): 걷기·달리기·옆걸음·후진에서 디딘 발이 땅에 붙어 있고 높이가 그대로인지, 관절을 직접 재서 봄
    const R = ['A', 'B'].map(w => RA.B3.R[w]).find(R => R.gait && !R.glide && !(R.lv[1] >= 2)); if (!R) return ''; const G = R.gait, out = [];
    const at = l => { const h = l.hip.parent; h.updateWorldMatrix(true, true); return h.worldToLocal(l.ank.getWorldPosition(new THREE.Vector3())); };   // 하체 기준 발목 자리(앞 +x, 왼쪽 +z)
    G.reset(); const y0 = at(G.legs[0]).y;
    for (const [n, fwd, side] of [['걷기', 1.8, 0], ['달리기', 3.6, 0], ['옆걸음', 0, 1], ['후진', -1.6, 0]]) { G.reset(); let slip = 0, go = 0, dy = 0, last = null, steps = G.state.steps; const dt = 1 / 60;
      for (let i = 0; i < 240; i++) { G.step(dt, { fwd, side }); const now = G.legs.map(l => { const p = at(l); return { x: p.x + fwd * dt * i, z: p.z + G.state.sway - side * dt * i, y: p.y + G.state.y, air: l.air }; }); if (last && i > 30) now.forEach((q, k) => { if (q.air || last[k].air) return; go += Math.hypot(fwd, side) * dt; slip += Math.hypot(q.x - last[k].x, q.z - last[k].z); dy = Math.max(dy, Math.abs(q.y - y0)); }); last = now; }
      if (!go || slip / go > .08 || dy > .03 || G.state.steps - steps < 5) out.push(`${n} 미끄러짐 ${(slip / go * 100).toFixed(0)}% 높이 ${dy.toFixed(3)} 걸음 ${G.state.steps - steps}`); }
    G.reset(); return out.join(' / '); });
  if (gt) errs.push('이족 걸음: ' + gt);
  // 판2로 이어서: 판1을 이긴 저장 상태로 다시 열어 원 → 탄종 → 사격을 한 번 더
  await page.evaluate(() => { const K = 'robotArena.slice2Team.v1', o = JSON.parse(localStorage.getItem(K) || 'null'); if (o) { o.cleared = 1; o.enemy = '판2'; localStorage.setItem(K, JSON.stringify(o)); } });
  await page.reload({ waitUntil: 'load' }); await aimFlow(page, errs, '2b-' + tag); if (errs.length) return;
  const co = await coach(page); if (co) { errs.push('처음 안내: ' + co); return; }
  const cm = await chemTaste(page); if (cm) { errs.push('화학 무기 맛보기: ' + cm); return; }
  const lt = await lootPit(page); if (lt) { errs.push('노획: ' + lt); return; }
  const ttl = await page.evaluate(() => document.querySelector('#b3d .top h2').textContent); if (!/끊어진 다리/.test(ttl)) errs.push('2탄: 둘째 스테이지가 열리지 않음(' + ttl + ')');
}
/* 전리품 노획(loot.js, 2탄 기본): 상대가 부서지면 예비 칸이 먼저 열리고 부품이 쌓여 있으며, "정비 마치기"를 누르면 교체 창으로 넘어가는지 */
async function lootPit(page) {
  return page.evaluate(async () => {
    if (!window.LOOT) return '기본 2탄에서 안 켜짐'; const C3 = () => { const c = window.COACH3 && COACH3.state(); return c && [c.stop, c.ring, c.cap, c.sheet, c.seen]; }, b = RA.B3, L = document.getElementById('loot'), wait = async (f, s) => { for (const t = Date.now(); Date.now() - t < s * 1000;) { const r = f(); if (r) return r; await new Promise(r => setTimeout(r, 100)); } return null; }, veil = () => { const v = document.querySelector('#coach3 .cVeil'); if (v) v.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); };
    const at = await wait(() => { veil(); if (b.result) return 'end'; if (L.classList.contains('on')) return 'loot'; if (b.cine) b.cine.skip = true; else if (b.pit) { const p = document.querySelector('#b3pit.open [data-pit]'); if (p) p.click(); }   // 내 기체가 먼저 쓰러졌으면 교체부터
      else if (!b.S.over) { b.S.B.hp.body = Math.min(b.S.B.hp.body, .01); for (const p in b.S.A.hp) if (!b.S.A.dead) b.S.A.hp[p] = b.S.A.max[p]; } return ''; }, 240);   // 검사 넷이 함께 돌면 전투 10초에 실제 80초가 넘게 걸려 넉넉히
    if (at === 'end') return ''; if (at !== 'loot') return '상대가 부서져도 예비 칸이 안 열림 ' + JSON.stringify({ t: +b.S.time.toFixed(1), over: b.S.over, dead: [b.S.A.dead, b.S.B.dead], hp: [b.S.A.hp, b.S.B.hp], cine: b.cine && b.cine.k, pit: !!b.pit, slow: AIM3.slow, aim: AIM3.state().targets.length, coach: C3(), ev: b.S.events.slice(-6).map(e => [+e.t.toFixed(1), e.type, e.who || '', e.res || '']) }); if (!await wait(() => L.querySelector('.foe button'), 10)) return '예비 칸이 비어 있음';
    // 붙인 노획품을 다시 떼고(떼기 단추), 되돌리기 두 번이면 처음으로 (윤호 2026-12-24 "노획한거 뺄수가없네")
    const q = x => L.querySelector(x), all = x => [...L.querySelectorAll(x)], guns = () => all('.mine button.off').map(b => b.innerText.split('\n')[0]).join(), free = () => !L.classList.contains('ok') && all('.mine button.off').length;
    const loot = all('.foe button').find(b => b.dataset.loot.startsWith('weapon'));
    if (loot && await wait(free, 30)) {
      const before = guns(); loot.click(); const slot = await wait(() => all('.mine button[data-at]').find(b => /비어 있음/.test(b.innerText)) || q('.mine button[data-at]'), 30); if (!slot) return '노획품을 집어도 붙일 자리가 안 뜸'; const at = +slot.dataset.at; slot.click();
      if (!await wait(free, 30)) return '붙인 뒤에 달린 무기 목록이 안 돌아옴'; const after = guns(), n = all('.mine button.off').length;
      const off = all('.mine button.off:not(:disabled)').pop(); if (!off) return '떼기 단추가 모두 꺼져 있음 ' + after; off.click();
      if (!await wait(() => all('.mine button.off').length === n - 1, 30)) return '떼기를 눌러도 무기가 안 떼어짐 ' + at; if (q('.un').hidden) return '되돌리기 단추가 없음';
      q('.un').click(); if (guns() !== after) return '되돌리기 한 번이 떼기 전과 다름 ' + guns(); q('.un').click(); if (guns() !== before) return '되돌리기 두 번이 처음과 다름 ' + before + ' / ' + guns();
    }
    if (!await wait(() => { if (L.classList.contains('on')) L.querySelector('.no').click(); return document.querySelector('#b3pit.open [data-pit]'); }, 30)) return '정비 마치기를 눌러도 교체 창으로 안 넘어감'; return '';
  });
}
/* 화학 무기 맛보기(coach-chem.js): 두꺼운 장갑 앞에서 철갑 → 부식액 → 철갑을 차례로 하나씩만 고르게 하고, 튕김·녹음·뚫림을 실제 결과로 알려 주는지. 포·분사기와 144mm 장갑을 넣어 흐름만 봄 */
async function chemTaste(page) {
  return page.evaluate(async () => {
    const b = RA.B3, S = b.S, C = window.COACH3, W = RA.SIM.C.weapons; if (!window.CHEM3) return '파일을 못 불러옴'; if (!S.A.aim || S.A.guns.length < 2 || S.over || S.A.dead || S.B.dead || b.pit || b.result) return '';
    const g = S.A.guns, old = g.map(x => x.w), arm = S.B.armor.body, last = S.last, hp = S.covers.map(c => c.hp), log = [], tap = e => e && e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })), full = () => { for (const w of ['A', 'B']) for (const p in S[w].hp) S[w].hp[p] = S[w].max[p]; };
    C.reset(); C.know('menu', 'menu2', 'foe-legs', 'foe-head', 'foe-weapon', 'foe-shield', 'my-legs', 'my-head', 'my-weapon', 'my-shield'); g[0].w = W['컬버린 대구경 포']; g[1].w = W['바이퍼 화학 분사기']; S.A.aim = null; RA.SIM.aimAmmo(S, 'A'); S.B.armor.body = 144; S.last = {}; S.covers.forEach(c => c.hp = 0);
    const t0 = Date.now(), T0 = S.time; let glue = 0, dry = 0; const ang = RA.SIM.C.ang, ric = ang.on; full(); S.B.t.stick = 2;   // 점착 덩어리와 남은 시간(chem-state.js)도 함께 봄
   
    // 맛보기는 '지금은 안 뚫리고 녹이면 뚫리는' 거리·면에서만 시작함. 144mm는 가깝거나 옆·뒤를 보이면 그냥 뚫려, 그런 전투가 이어지면 45초 동안 시작을 못 했음. 시작 전에는 지금 거리·면에 맞는 두께를 넣고, 마지막 걸음에서는 처음과 같은 두께(144-120)로 맞춤
    const thick = () => { if (CHEM3.step === 'ap2') { S.B.armor.body = Math.min(S.B.armor.body, 24); return; } if (CHEM3.step || CHEM3.info.shot) return; const p = mm => { S.B.armor.body = mm; const v = RA.SIM.aimPreview(S, 'A', 'body', 'ap'); return v ? v.chance : 1; }; const mm = [144, 170, 200, 240, 300, 400].find(m => p(m) < .2 && p(m - 120) > .6) || 144; S.B.armor.body = mm; };
    try {
      // 제한은 게임 시간으로 잼(그래픽카드 없는 검사 기계는 1게임초가 몇 초씩 걸려, 빗나가 다시 쏘기만 해도 70초를 넘었음). 벽시계는 멈춤 방지용
      while (S.time - T0 < 45 && Date.now() - t0 < 180000) {
        await new Promise(r => setTimeout(r, 40)); if (S !== b.S || S.over || S.A.dead || S.B.dead) return ''; full(); ang.on = CHEM3.step === 'ap2' ? false : ric; thick();   // 마지막 '뚫기' 한 발은 비스듬히 튕기는 난수를 끔(맛보는 흐름을 보는 검사) if (!dry && CHEM3.step === 'ap1' && !AIM3.slow && !S.A.aim.T.length) { dry = 1; S.A.aim.left.ap = 0; S.aimNext = null; }   // 첫 철갑탄이 빗나가 다 떨어진 경우에도 이어지는지(원이 이미 떠 있으면 기다림)
        if (window.CHEMST && CHEMST.kit && CHEMST.kit.B.g.visible && CHEMST.list(S.B).some(x => x[0] === '이동 방해')) glue = 1; const st = C.state();
        if (st.stop) { if (log[log.length - 1] !== st.stop) log.push(st.stop); if (st.stop === 'chem-ap1' && !st.seen.includes('ring')) return '맛보기 원을 딱 맞게 눌렀는데 기억하지 않음'; if (st.stop === 'chem') return log.join() === 'chem-ap1,chem-acid,chem' ? glue ? '' : '점착 덩어리가 안 보임' : '순서가 다름 ' + log.join(); await new Promise(r => setTimeout(r, 600)); tap(document.querySelector('#coach3 .cVeil')); continue; }
        if (AIM3.slow) { await new Promise(r => setTimeout(r, 350)); const L = [...document.querySelectorAll('#aim3 .aimB')]; const q = AIM3.view().sel; if (CHEM3.step && q && CHEM3.owns(q.id) && L.length !== 1) return CHEM3.step + ' 걸음에 탄이 ' + L.length + '장'; tap(L[0]); continue; }
        if (st.ring === 'now') tap(document.querySelector('#aim3 .aimT'));
      }
      return '맛보기가 안 끝남(게임 45초) ' + JSON.stringify([log, CHEM3.step, CHEM3.info, C.state().seen.join(), C.state().ring, S.time - T0, RA.SIM.aimAmmo(S, 'A').map(a => [a.k, a.left, +(+a.cd).toFixed(1)]), S.aimNext || '', AIM3.state().targets.length, S.events.filter(e => e.t >= T0 && /^(aim|ammoFx)/.test(e.type) && e.who !== undefined).slice(-14).map(e => [+(e.t - T0).toFixed(1), e.type, e.who, e.fx || e.used || e.part || '', e.forced ? '맛보기' : ''])]);
    } finally { ang.on = ric; g.forEach((x, i) => x.w = old[i]); S.B.armor.body = arm; S.last = last; S.covers.forEach((c, i) => c.hp = hp[i]); }
  });
}
/* 처음 하는 사람 안내(coach.js): 첫 원에서 고리가 겹치면 멈춰 기다리고, 첫 탄 고르기는 두 장만, 부위가 부서지면 멈춤 카드가 떴다가 누르면 이어지고, 도움말 단추가 전투를 멈춰야 함 */
async function coach(page) {
  return page.evaluate(async () => {
    const b = RA.B3, S = b.S, C = window.COACH3, A = RA.SIM.C.aim, crit = A.target.crit.p, last = S.last; if (!C) return '파일을 못 불러옴'; if (S.over || S.A.dead || S.B.dead || !S.A.aim) return '';
    const wait = f => new Promise(r => { const t = Date.now(), h = setInterval(() => { if (f() || Date.now() - t > 30000) { clearInterval(h); r(f()); } }, 40); }), gone = () => S !== b.S || S.A.dead || S.B.dead || S.over, tap = e => e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    try {
      if (!await wait(() => gone() || !b.cine)) return '앞 장면이 안 끝남'; if (gone()) return '';
      S.last = {}; A.target.crit.p = 0; C.reset(); C.know('chem'); /* 두꺼운 상대면 화학 맛보기 원이 먼저 떠서 첫 원 안내와 섞임. 그것은 chemTaste()가 따로 봄 */ for (const w of ['A', 'B']) for (const p in S[w].hp) S[w].hp[p] = S[w].max[p];
      for (const t of S.A.aim.T) t.until = -9; S.A.aim.last = -99; S.A.aim.next = 0; for (const k in S.A.aim.left) { S.A.aim.left[k] = 3; S.A.aim.cd[k] = 0; }
      const next = () => { const v = document.querySelector('#coach3 .cVeil'); if (v) tap(v); return false; };
      if (!await wait(() => gone() || C.state().ring === 'now' || (C.state().stop && next()))) return '첫 원에서 안 기다림 ' + JSON.stringify([C.state(), AIM3.state()]); if (gone()) return '';
      if (AIM3.time(1) !== 0) return '고리가 겹쳤는데 전투가 안 멈춤'; const hit = document.querySelector('#aim3 .aimT.hit') || document.querySelector('#aim3 .aimT'), ring0 = JSON.stringify([hit.className, document.querySelectorAll('#aim3 .aimT').length, AIM3.state()]); tap(hit);
      if (!await wait(() => C.state().cap)) return '첫 탄 고르기 안내가 없음'; const n = document.querySelectorAll('#aim3 .aimB').length; if (n !== 2 && document.querySelector('#aim3 .aimJ.good')) return '첫 탄 고르기가 두 장이 아님(' + n + ')';
      await new Promise(r => setTimeout(r, 400)); tap(document.querySelector('#aim3 .aimB:not(:disabled)')); if (AIM3.slow) return '안내 중에 탄을 골라도 안 쏨'; if (!C.state().seen.includes('ring')) return '딱 맞게 눌렀는데 기억하지 않음 ' + ring0;
      for (const t of S.A.aim.T) t.until = -9; S.events.push({ t: S.time, type: 'broken', who: 'B', part: 'legs' });
      if (!await wait(() => gone() || C.state().stop === 'foe-legs' || (C.state().stop && next()))) return '부위가 부서져도 카드가 안 뜸 ' + JSON.stringify(C.state()); if (gone()) return '';
      const t0 = S.time; await new Promise(r => setTimeout(r, 700)); if (S.time - t0 > .06) return '카드가 떴는데 전투가 안 멈춤'; next(); if (C.state().stop) return '눌러도 카드가 안 닫힘';
      const h = document.getElementById('b3help'); if (!h || !h.offsetWidth) return '도움말 단추가 안 보임'; h.click(); if (!C.state().sheet || AIM3.time(1) !== 0) return '도움말이 안 열리거나 전투가 안 멈춤'; h.click(); return C.state().sheet ? '도움말이 안 닫힘' : '';
    } finally { A.target.crit.p = crit; S.last = last; }
  });
}
async function slice2Cam(page, errs) {
  // 타격 순간 확대로 잠깐 잘릴 수 있어, 10초 안에 두 기체가 다시 함께 들어오는지를 봄
  let seen = false;
  // 재는 순간이 엇갈리지 않게(연출이 막 끝나 카메라가 돌아오는 중에 재던 일) 평소 화면에서 둘이 보이는 장면이 나오는지를 한 번에 봄
  await page.waitForFunction(() => { const b = RA.B3, c = b.cam; if (AIM3.slow || b.cine) return false; c.updateMatrixWorld(); return ['A', 'B'].every(w => { const v = b.R[w].mirror.position.clone(); v.y += 1.6; v.project(c); return Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && v.z < 1; }); }, null, { timeout: 10000, polling: 30 }).then(() => { seen = true; }, () => {});
  const r = await page.evaluate(() => { const b = RA.B3, c = b.cam; c.updateMatrixWorld(); const on = ['A', 'B'].map(w => { const v = b.R[w].mirror.position.clone(); v.y += 1.6; v.project(c); return Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 && v.z < 1; }); return { on, cam: window.CAM2 && CAM2.now, hit: !!window.UIHIT, slow: AIM3.slow, cine: !!b.cine, arena: RA.SIM.C.arena }; });
  if (r.arena !== 200) errs.push('2탄: 싸우는 중에 전장 크기가 바뀜(200m여야 함): ' + r.arena); if (!r.hit) errs.push('2탄: 버튼 손맛(ui-hit.js)이 안 켜짐'); if (!r.cam) errs.push('2탄: 따라가는 카메라가 안 돎'); else if (!seen && !r.slow && !r.cine && r.on.includes(false)) errs.push('2탄: 기체가 화면 밖에 있음 ' + JSON.stringify(r));
}
async function aimFlow(page, errs, tag) {
  await page.evaluate(() => localStorage.setItem('robotArena.coach.v1', JSON.stringify({ seen: {}, off: true })) || localStorage.removeItem('robotArena.ammoKnown.v1')).catch(() => {}); await page.reload({ waitUntil: 'load' });   // 처음 안내는 전투를 멈추므로 여기서는 끔. 안내 자체는 coach()가 봄
  const W = page.viewportSize().width, H = page.viewportSize().height;
  const ok = await page.waitForFunction(() => !document.getElementById('gload') && window.__garageReady && document.querySelector('#gGo') && !document.querySelector('#gGo').disabled, null, { timeout: 90000 }).then(() => true, () => false);
  if (!ok) { errs.push('약점 타격: 첫 화면이 준비되지 않음'); return; }
  await page.evaluate(() => { if (window.RA && RA.SIM && RA.SIM.C.sensor) RA.SIM.C.sensor.mode = 'timer'; }).catch(() => {});   // 이 검사는 슬로우·원 누르기 화면만 봄. 서로 찾는 시간(센서 포착, TRIAL-v0 41장)은 계산 검사가 잼
  await page.click('#gStart').catch(() => {}); await page.click('#gGo');
  if (!(await page.locator('#b3d.open').waitFor({ state: 'visible', timeout: 60000 }).then(() => true, () => false))) { errs.push('약점 타격: 전투가 열리지 않음'); return; }
  await page.evaluate(() => document.querySelector('[data-q3="낮음"]').click());
  // 원 한가운데가 아니라 보이는 원의 바깥(반지름 1.2배)을 누름: 넉넉한 누르는 넓이 확인. 찾기와 누르기를 화면 안에서 한 번에 해서 원이 움직여도 놓치지 않음
  const press = async () => {
    for (const t = Date.now(); Date.now() - t < 120000 && !errs.length;) {
      await drawRatio(page, .12); if (await page.evaluate(() => !!(RA.B3 && RA.B3.cine))) await page.mouse.click(W / 2, H * .3).catch(() => {});
      const got = await page.evaluate(() => {
        const b = [...document.querySelectorAll('#aim3 .aimT')].find(x => x.offsetWidth); if (!b) return null;
        const r = b.getBoundingClientRect(), L = document.getElementById('aim3').getBoundingClientRect(), lb = b.children[2].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const hud = ['b3hudA', 'b3hudB'].filter(id => { const h = document.getElementById(id).getBoundingClientRect(); return h.width && lb.bottom > h.top && lb.right > h.left && lb.left < h.right; });
        if (hud.length || r.left < L.left + 27 || r.right > L.right - 27 || r.top < L.top + 63) return { bad: '화면 가장자리·내구도 칸과 겹침 ' + JSON.stringify([hud, r.left | 0, r.top | 0, r.right | 0, L.width | 0, L.height | 0]) };
        const d = b.children[0].getBoundingClientRect().width, hit = document.elementFromPoint(x + d * .6, y);
        if (!hit || hit.closest('.aimT') !== b) return { bad: hit ? hit.id || hit.className || hit.tagName : '없음' };
        hit.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x + d * .6, clientY: y })); const slow = AIM3.slow; document.getElementById('b3cv').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y }));   // 바로 이어 한 번 더
        return { part: b.dataset.part, slow, dbl: AIM3.slow, n: document.querySelectorAll('#aim3 .aimB').length, time: RA.B3.S.time };
      }).catch(() => null);
      if (got) return got; await page.waitForTimeout(150);
    }
    return null;
  };
  const old = await page.evaluate(() => ['.ords', '#b3ult', '#b3tell', '#ring3 .rg'].filter(q => [...document.querySelectorAll('#b3d ' + q)].some(e => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden')));
  if (old.length) errs.push('약점 타격: 옛 명령 버튼·배너·궁극기가 남아 보임: ' + old.join(', '));
  const seen = await page.evaluate(() => ['#b3d>.ords', '#b3ult'].filter(q => { const e = document.querySelector(q); return e && !(e.hidden && getComputedStyle(e).display === 'none'); })); if (seen.length) errs.push('약점 타격: 궁극기·명령 칸이 완전히 숨겨지지 않음: ' + seen.join(', '));
  const field = await page.evaluate(() => [RA.SIM.C.arena, RA.SIM.C.depth]); if (field[0] < 60 || field[1] < 18) errs.push(`약점 타격: 싸우는 중 전장 크기가 줄어듦(${field.join('×')}). 서울 전장은 80×21 이상`);
  // 불릿 타임: 원이 떠 있고 쏠 수 있으면 누르기 전에도 0.5배속
  await drawRatio(page, .12);   // 다른 전투 검사처럼 덜 그림. 전부 그리면 원이 뜨는 전투 3초까지 느린 검사 기계에서 100초를 넘기도 했음(2026-12-25)
  const see = await page.waitForFunction(() => AIM3.state().see === 1 && Math.abs(AIM3.time(1) - .5) < .01, null, { timeout: 100000, polling: 50 }).then(() => true, () => false);
  if (!see) { errs.push('약점 타격: 원이 떠도 0.5배속으로 안 느려짐 ' + await page.evaluate(() => JSON.stringify({ 전투초: +RA.B3.S.time.toFixed(1), 끝: RA.B3.S.over, 장면: !!RA.B3.cine, 원: AIM3.state() })).catch(() => '')); return; }
  let a = await press(); if (!a) { if (!errs.length) errs.push('약점 타격: 2분 동안 원이 안 뜸'); return; }
  if (a.bad) { errs.push('약점 타격: 원을 다른 것이 가림(' + a.bad + ')'); return; }
  if (!a.slow || a.n < 1) { errs.push(`약점 타격: 눌러도 슬로우·탄종 선택이 안 뜸(탄종 ${a.n}칸)`); return; }
  // 원을 연달아 두 번 눌러도 취소되지 않아야 함(2026-12-23 윤호 "발동이 잘 안 되네": 두 번째 누름이 '다른 곳 누름'으로 읽혀 바로 닫혔음)
  if (a.dbl === false) errs.push('약점 타격: 원을 두 번 누르면 바로 취소됨');
  await page.screenshot({ path: path.join(OUT, `aim-${tag}.png`), timeout: 60000 }).catch(() => {});
  // 탄 카드마다 잘 들음·튕김 표시, 숫자 안내는 가진 탄까지만. 처음 두 발은 시간이 지나도 취소되지 않고 전투가 멈춰 있어야 함
  const card = await page.evaluate(() => ({ j: [...document.querySelectorAll('#aim3 .aimB')].map(b => (b.querySelector('.aimJ') || {}).textContent || ''), n: document.querySelectorAll('#aim3 .aimB').length, hint: document.querySelector('#aim3 .aimH').textContent, fresh: AIM3.state().fresh, pic: [...document.querySelectorAll('#aim3 .aimB')].every(b => { const s = b.querySelector('.amI'), r = s && s.getBoundingClientRect(), q = b.getBoundingClientRect(); return r && r.width > 10 && r.left >= q.left && r.right <= q.right && r.top >= q.top && r.bottom <= q.bottom; }) }));
  if (!card.pic) errs.push('약점 타격: 탄 카드에 그림이 없거나 카드 밖으로 나감'); if (!/coach=0/.test(page.url()) && !card.fresh) errs.push('약점 타격: 처음 보는 탄인데 처음 보는 것으로 치지 않음');
  if (card.j.some(x => !x)) errs.push('약점 타격: 탄 카드에 잘 들음·튕김 표시가 없음'); if (W >= 760 && !card.hint.includes(`1~${card.n} `)) errs.push('약점 타격: 숫자 안내가 탄 수와 다름: ' + card.hint);
  const w0 = await page.evaluate(() => RA.B3.S.time); await page.waitForTimeout(6000);
  const w1 = await page.evaluate(() => ({ slow: AIM3.slow, t: RA.B3.S.time })); if (!w1.slow || w1.t - w0 > .3) { errs.push(`약점 타격: 첫 원인데 고를 때까지 멈춰 있지 않음(${JSON.stringify(w1)})`); return; }
  const r = await page.evaluate(() => { const S = RA.B3.S, n = S.events.length; dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit1', key: '1', bubbles: true })); return { slow: AIM3.slow, now: S.events.slice(n).map(e => e.type) }; });
  if (r.slow) errs.push('약점 타격: 탄을 골라도 슬로우가 안 풀림');
  if (!(await page.waitForFunction(() => RA.B3.S.events.some(e => e.type === 'shot' && e.aim && e.who === 'A'), null, { timeout: 40000 }).then(() => true, () => false))) errs.push('약점 타격: 1번 탄을 골라도 발사가 안 됨');
  // 고폭이 장갑판을 떼어 낸 뒤에도 부위 위치에 떨어진 조각이 섞이지 않아야 함(섞이면 조준 원이 로봇 밖으로 밀려남)
  const stray = await page.evaluate(async () => {
    const b = RA.B3, R = b.R.B; for (const part of ['body', 'head', 'legs']) b.S.events.push({ type: 'ammoFx', t: b.S.time, who: 'B', part, ammo: 'he', fx: 'blast', dur: 0 });
    await new Promise(r => setTimeout(r, 2500)); const on = o => { for (; o; o = o.parent) if (o === R.root) return true; return false; };
    return Object.entries(R.slotCache).filter(([, a]) => a.some(o => !on(o))).map(x => x[0]);
  });
  if (stray.length) errs.push('약점 타격: 떨어진 조각이 부위 위치 계산에 남음(부위 ' + stray.join(',') + ')');
  // 움직임 연출(move-fx.js): 대시 상태가 들어오면 노즐 불꽃과 빛줄기가 나오고, 끝나면 불꽃이 꺼져야 함
  const mv = await page.evaluate(async () => {
    const S = RA.B3.S, a = S.A; if (!window.MOVE3) return '파일을 못 불러옴'; if (RA.B3.R.A.spec.legs !== '이족' || a.hp.legs <= 0 || a.dead) return '';
    const wait = f => new Promise(r => { const t = Date.now(), h = setInterval(() => { if (f() || Date.now() - t > 20000) { clearInterval(h); r(f()); } }, 60); });
    const own = Object.getOwnPropertyDescriptor(a, 'boost'); Object.defineProperty(a, 'boost', { configurable: true, get: () => ({ k: 'dash', t: .1, dur: .4, dx: 1, dy: 0, h: 0 }), set() {} });
    const on = await wait(() => S !== RA.B3.S || a.dead || a.hp.legs <= 0 || MOVE3.stats().flames > 0 && MOVE3.stats().lines > 0); delete a.boost; if (own) Object.defineProperty(a, 'boost', own); a.boost = null;
    if (!on) return '대시 불꽃이 안 나옴'; return await wait(() => S !== RA.B3.S || !!RA.B3.cine || !MOVE3.stats().flames) ? '' : '대시가 끝나도 불꽃이 안 꺼짐';
  });
  if (mv) errs.push('움직임 연출: ' + mv);
  // 자폭 돌진 연출(rush-fx.js): 상대가 돌진하면 경고 글자와 붉은 빛이 켜지고, 다리가 끊기면 넘어지고, 끝나면 모두 꺼져야 함
  const ru = await page.evaluate(async () => {
    const S = RA.B3.S, a = S.B; if (!window.RUSH3) return '파일을 못 불러옴'; if (a.dead || a.hp.legs <= 0 || S.over) return '';
    const wait = f => new Promise(r => { const t = Date.now(), h = setInterval(() => { if (f() || Date.now() - t > 20000) { clearInterval(h); r(f()); } }, 60); });
    const gone = () => S !== RA.B3.S || a.dead || S.over || !!RA.B3.cine, legs = a.hp.legs;
    // 계산은 그대로 두고 화면에만 돌진 상태를 보여 줌
    const pose = RUSH3.pose, tick = RUSH3.tick, show = f => { const v = a.boom; a.boom = { t: 1 }; try { f(); } finally { a.boom = v; } };
    RUSH3.pose = (...x) => x[2] === 'B' ? show(() => pose(...x)) : pose(...x); RUSH3.tick = (...x) => show(() => tick(...x)); const mp = MOVE3.pose; MOVE3.pose = (R, dt) => R === RA.B3.R.B ? show(() => mp(R, dt)) : mp(R, dt);
    const on = await wait(() => gone() || RUSH3.state().banner && RUSH3.state().glow); let fell = true; if (on && !gone()) { a.hp.legs = 0; fell = await wait(() => gone() || RUSH3.state().trip); a.hp.legs = legs; }
    RUSH3.pose = pose; RUSH3.tick = tick; MOVE3.pose = mp;
    if (!on) return '경고 글자나 붉은 빛이 안 나옴'; if (!fell) return '다리가 끊겨도 안 넘어짐'; return await wait(() => gone() || !RUSH3.state().banner && !RUSH3.state().glow) ? '' : '돌진이 끝나도 경고가 안 꺼짐';
  });
  if (ru) errs.push('자폭 돌진 연출: ' + ru);
  // 마지막 기체의 대응(boss-read.js·aim-shot.js): 세 가지 모두 원 위 글자와 눈빛이 나오고, 엇박자는 고리 시각이 늦춰지고, 원이 닫히면 꺼져야 함
  const br = await page.evaluate(async () => {
    const S = RA.B3.S, C = RA.SIM.C.aim, B = C.boss; if (!window.BOSS3) return '파일을 못 불러옴'; if (S.over || S.A.dead || S.B.dead || !S.A.aim) return '';
    const wait = f => new Promise(r => { const t = Date.now(), h = setInterval(() => { if (f() || Date.now() - t > 20000) { clearInterval(h); r(f()); } }, 40); });
    const gone = () => S !== RA.B3.S || S.A.dead || S.B.dead || S.over || !!RA.B3.cine, keep = { p: B.p, k: B.k, last: S.last };
    const pick = () => AIM3.state().targets.find(t => t.resp); let bad = '';
    try {
      B.p = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }; S.last = { ...S.last, B: true };
      for (const k of ['guard', 'shift', 'dodge']) {
        B.k = { 이족: [k], 다른: [k] }; for (const t of S.A.aim.T) t.until = -9; if (!await wait(() => gone() || !AIM3.state().targets.length && !BOSS3.state().on)) { bad = k + ' 앞의 원이 안 닫힘'; break; } if (gone()) break;
        S.B.bossT = -99; S.A.aim.last = -99; S.A.aim.next = 0;
        if (!await wait(() => gone() || pick() && BOSS3.state().on === k && BOSS3.state().k > .3 && (S.B.hp.head <= 0 || BOSS3.state().eye))) { bad = k + ' 신호가 안 나옴 ' + JSON.stringify([AIM3.state().targets, BOSS3.state()]); break; } if (gone()) break;
        // 글자(.rd)는 AIM3의 다음 화면 갱신 때 붙음. 신호 직후에 바로 읽으면 느린 기기에서 아직 없어 기다려서 확인
        const label = () => { const e = document.querySelector('#aim3 .aimT.rd em'); return e && e.offsetWidth; }; if (!await wait(() => gone() || !pick() || label())) { bad = k + ' 글자가 안 보임'; break; } if (gone()) break;
        if (k === 'shift') { const id = S.events.filter(e => e.type === 'bossRead').pop().id, ok = await wait(() => { const s = S.events.find(e => e.type === 'aimShift' && e.id === id), t = AIM3.state().targets.find(t => t.id === id); return gone() || s && (!t || Math.abs(t.act - s.act) < .001); }); if (!ok) { bad = '엇박자인데 고리 시각이 안 바뀜'; break; } }
      }
      if (!bad) { for (const t of S.A.aim.T) t.until = -9; if (!await wait(() => gone() || !BOSS3.state().on && !BOSS3.state().eye)) bad = '원이 닫혀도 눈빛이 안 꺼짐'; }
    } finally { B.p = keep.p; B.k = keep.k; S.last = keep.last; } return bad;
  });
  if (br) errs.push('마지막 기체의 대응: ' + br);
  // 등장 장면(entry-cut.js): 두 편의 콘티가 나오고, 카메라 앞이 안 막히고, 끝나면 두 기체가 모두 보이는 전투 화각으로 돌아와야 함
  const en = await page.evaluate(async () => {
    const b = RA.B3, S = b.S; if (!window.ENTRY3) return '파일을 못 불러옴'; if (S.over || S.A.dead || S.B.dead) return '';
    const wait = f => new Promise(r => { const t = Date.now(), h = setInterval(() => { if (f() || Date.now() - t > 45000) { clearInterval(h); r(f()); } }, 40); }), gone = () => b !== RA.B3 || S !== b.S || S.over;
    if (!await wait(() => gone() || !b.cine)) return '앞 장면이 안 끝남'; if (gone()) return '';
    const go = c => { c.t = 0; c.at = performance.now(); c.dur = 1.6; c.fired = {}; return c; }, seen = {};
    const z = RA.SIM.create(b.M.my[0].build, b.M.en[0].build, undefined, { map: b.mapKey }); for (const w of ['A', 'B']) { S[w].x = z[w].x; S[w].y = z[w].y; }   // 등장 장면은 늘 출발 자리에서 나오므로 그 자리에서 잼(싸우던 자리에서 재면 판마다 달라짐)
    b.Q = [{ k: 'entry', w: 'B', sit: 'round_start' }, { k: 'round' }]; b.cine = go({ k: 'entry', w: 'A', sit: 'round_start' });
    const done = await wait(() => { const e = ENTRY3.state(); if (e && b.cine && b.cine.w) seen[b.cine.w] = e; return gone() || !b.cine; }); if (gone()) return '';
    if (!done) return '45초가 지나도 안 끝남'; if (!seen.A || seen.A.board !== 'slide') return '내 기체 콘티가 안 나옴'; if (!seen.B || !/prowl|boss|titan|spot/.test(seen.B.board)) return '적 콘티가 안 나옴';
    for (const w of ['A', 'B']) if (seen[w].score < 7) return `${w} 카메라 앞이 막힘(${seen[w].score})`;
    const fv = () => window.S2 && window.CAM2 && CAM2.fov() || b.fov0;   // 2탄 PC는 거리에 따라 화각이 바뀜(follow-cam.js)
    const back = await wait(() => gone() || b.cine || !document.getElementById('entry3') && Math.abs(b.cam.fov - fv()) < .1 && ['A', 'B'].every(w => { const v = b.R[w].mirror.position.clone().setY(1).project(b.cam); return Math.abs(v.x) < 1 && Math.abs(v.y) < 1; }));
    return back ? '' : `끝난 뒤 두 기체가 한 화면에 안 들어오거나 화각·이름표가 안 돌아옴(화각 ${b.cam.fov.toFixed(1)}, 전투 화각 ${fv().toFixed(1)}, 원래 ${b.fov0}, 이름표 ${!!document.getElementById('entry3')}, 자리 ${['A', 'B'].map(w => { const v = b.R[w].mirror.position.clone().setY(1).project(b.cam); return v.x.toFixed(2) + ',' + v.y.toFixed(2); }).join(' / ')})`;
  });
  if (en) errs.push('등장 장면: ' + en);
  // 레이더 포착(spot-cut.js, 2탄): 찾기 전에는 적이 안 보이고, 신호가 오면 알림과 짧은 컷이 나온 뒤 적이 보이며 전투로 돌아와야 함
  const sp = await page.evaluate(async () => {
    const b = RA.B3, S = b.S; if (!window.S2) return ''; if (!window.SPOT3) return '파일을 못 불러옴'; if (S.over || S.A.dead || S.B.dead || (b.R.B.hk || 1) > SPOT3.CFG.tall) return '';
    const wait = (f, ms = 30000) => new Promise(r => { const t = Date.now(), h = setInterval(() => { if (f() || Date.now() - t > ms) { clearInterval(h); r(f()); } }, 30); }), gone = () => b !== RA.B3 || S !== b.S || S.over;
    if (!await wait(() => gone() || !b.cine)) return '앞 장면이 안 끝남'; if (gone()) return '';
    const late = SPOT3.CFG.late, shown = () => b.R.B.mirror.visible, bs = S.B.spot; S.A.spot = false; S.A.spotT = 1e9; if (bs !== undefined) { S.B.spot = false; S.B.spotT = 1e9; } SPOT3.CFG.late = 1e9;
    for (const w of ['A', 'B']) if (S[w].aim) { S[w].aim.T.length = 0; S[w].aim.q.length = 0; } if (S.supQ) S.supQ.length = 0;   // 이미 걸어 둔 점사·지원 사격이 뒤늦게 나가면 섬광으로 알아봄(출격 때는 없는 상태)   // 계산이 진짜로 다시 알아보지 않게(상대가 쏘면 총구 섬광으로 알아봄) 둘 다 잠시 못 알아본 상태로
    try {
      if (!SPOT3.plan(b, S, [])) return '포착 차례를 안 맡음'; if (!await wait(() => gone() || !shown() && SPOT3.state().mark)) return `찾기 전인데 적이 보이거나 미확인 표시가 없음(찾음 ${S.A.spot}, 장면 ${b.cine && (b.cine.board || b.cine.k)}, ${JSON.stringify(SPOT3.state())}, 새 신호 ${JSON.stringify(S.events.filter(e => e.type === 'spot').slice(-2))})`; if (gone()) return '';
      S.A.spot = true; S.events.push({ t: S.time, type: 'spot', who: 'A', foe: 'B', first: true, by: 'radar', lead: .8 });
      if (!await wait(() => gone() || b.cine && b.cine.board === 'spot' && SPOT3.state().last === 'lead')) return '선제 신호에 알림·컷이 안 나옴'; if (gone()) return '';
      const len = b.cine.dur; if (len > 1.2) return '포착 컷이 너무 김 ' + len;
      return await wait(() => gone() || !b.cine && shown() && !SPOT3.state().mark && !document.getElementById('entry3')) ? '' : '포착 컷 뒤 적이 안 보이거나 전투로 안 돌아옴';
    } finally { SPOT3.CFG.late = late; if (bs !== undefined) S.B.spot = true; }
  });
  if (sp) errs.push('레이더 포착: ' + sp);
}

async function garageSockets(page, errs) {
  // 부품 소켓 검사: 하체·바디·머리·무기를 바꿔 끼워도 맞물린 두 점 사이 거리가 0이어야 함(떠 있는 부품 없음)
  const ok = await page.waitForFunction(() => !document.getElementById('gload') && window.RA && RA.P3.list.length, null, { timeout: 90000 }).then(() => true, () => false);
  if (!ok) { errs.push('조립 공방이 열리지 않음'); return; }
  // 첫 화면 지연 로딩: 1호 부품만 먼저 받았는지(46개 전부가 아님) 확인하고, 검사할 조합 부품을 받음
  const first = await page.evaluate(() => window.__firstParts);
  if (first >= RA_ALL) errs.push(`조립 공방이 처음부터 부품 ${first}개를 다 받음(지연 로딩 안 됨)`);
  const r = await page.evaluate(async () => {
    const BY = RA.P3.by, out = [];
    const C = [['랩터', '두정갑', '도깨비', '석궁', '머스킷'], ['켄타우로스', '사슬갑옷', '브레이커', '독침', '머스킷', '석궁'], ['눈사태', '현무', '아르주나', '컬버린'], ['스카라브', '툰드라', '포수', '불화살', '얼음송곳', '쿨롱']];
    await RA.P3.need(C.flat());
    for (const [l, b, h, ...w] of C) {
      if (!BY[l] || !BY[b] || !BY[h]) { out.push({ c: l + b + h, miss: 1 }); continue; }
      const R = RA.makeRobot3D({ legs: BY[l].type === '캐터필러' ? '캐터필러' : '이족', body: BY[b].type, head: 1, team: 'A', equip: w.map(key => ({ key })), parts: { legs: l, body: b, head: h } });
      const rep = RA.sockReport3(R);
      out.push({ c: [l, b, h].join('·'), n: rep.length, max: Math.max(0, ...rep.map(x => x.d)), want: 2 + w.length });
    }
    return out;
  });
  for (const x of r) {
    if (x.miss) errs.push('소켓 검사 부품 없음: ' + x.c);
    else if (x.n !== x.want) errs.push(`소켓 검사: ${x.c} 맞물린 곳 ${x.n}개(기대 ${x.want})`);
    else if (x.max > 1e-3) errs.push(`소켓 검사: ${x.c} 틈 ${x.max}`);
  }
  console.log('      소켓 검사: ' + r.map(x => `${x.c} ${x.n}곳 최대 ${x.max}`).join(' / '));
  // 분해도 조립 연출(재생 → 건너뛰기)과 설계도 저장·불러오기 왕복
  const g = await page.evaluate(async () => {
    if (!window.__gasm || !window.__blueprint) return '조립 공방 시험 고리 없음';
    __gasm.play(); await new Promise(r => setTimeout(r, 500)); if (!__gasm.on) return '조립 연출이 시작되지 않음'; __gasm.skip(); if (__gasm.on) return '건너뛰기가 안 됨';
    const d = __blueprint.get(); d.weapons[0].at = { p: [0, 1, .3], n: [0, 0, 1], rot: 0 }; __blueprint.set(JSON.parse(JSON.stringify(d)));
    const d2 = __blueprint.get(); return JSON.stringify(d2.weapons[0].at) === JSON.stringify(d.weapons[0].at) && d2.parts.body === d.parts.body ? '' : '설계도 왕복 결과가 다름';
  });
  if (g) errs.push(g);
  // 장갑 보기: 부위마다 관통·각도·불가 판정이 나와야 함
  const arm = await page.evaluate(() => window.__armor ? __armor.on() : null);
  if (!arm || arm.length < 3 || !arm.every(x => 'gyr'.includes(x.c))) errs.push('장갑 보기 판정이 안 나옴');
  // 카드 클릭 장착 + 바운스: 무기 탭에서 카드를 누르면 무기가 하나 늘고, 바운스(스파크·소리)가 한 번 터져야 함. 서브 파츠(터렛 링·마운트 암)도 붙어 있어야 함
  const ck = await page.evaluate(async () => {
    const n0 = __blueprint.get().weapons.length, b0 = window.__bounceN || 0;
    if (n0 >= 4) return '';
    [...document.querySelectorAll('#gPT button')].find(b => b.textContent === '무기').click(); await new Promise(r => setTimeout(r, 100));
    document.querySelector('#gList .g-card:not(.on)').click();
    for (let i = 0; i < 100 && (window.__bounceN || 0) === b0; i++) await new Promise(r => setTimeout(r, 100));
    if (__blueprint.get().weapons.length !== n0 + 1) return '카드를 눌러도 무기가 안 붙음';
    if ((window.__bounceN || 0) === b0) return '장착 바운스가 안 터짐';
    const R = RA.makeRobot3D({ ...__gspec(0), team: 'A' }); const subs = (R.rings || []).length;
    return subs >= 2 + R.guns.filter(g => g.g.parent).length ? '' : '서브 파츠가 모자람(' + subs + ')';
  });
  if (ck) errs.push(ck);
}

// 로비: 기체 세 대가 서고, 편성 카드를 누르면 바뀌고, 글자판이 화면 밖으로 안 나가는지. 폰은 세로면 안내, 가로면 화면
// 보급(뽑기): 확률표가 gacha.js 계산과 같고 합이 100%인지, 상자를 열어 건너뛰면 결과가 나오고 상자가 줄고 부품이 저장되는지
/* 보관함: 부품을 한 개씩 격납고로 옮기고 되돌리기, 달린 것은 안 보이기, 품질 거르기. 개수 세기(part-store.js): 달면 줄고 떼면 돌아오기, 회수품, 예전 저장 옮기기 */
async function storageCheck(page, errs) {
  const E = m => errs.push('보관함: ' + m), ready = () => page.waitForFunction(() => window.__store && __store.ready, null, { timeout: 60000 }).then(() => true, () => false); if (!await ready()) return E('화면이 60초 안에 안 열림');
  await page.evaluate(() => { const b = GACHA3.box(); GACHA3.add(b, '도끼', '걸작', 5); GACHA3.add(b, '도끼', '걸작', 5); GACHA3.add(b, '랜스', '보통', 1); b.chips = 3; GACHA3.put(b); }); await page.reload(); if (!await ready()) return E('다시 안 열림'); await layoutCheck(page, errs, ['.hm', '#tree', '#grid', '#det', '#shelf'], '보관함');
  const bad = await page.evaluate(() => { const q = s => document.querySelector(s), out = [], n = (w, k) => (__store[w].find(c => c.k === k) || { ids: [] }).ids.length, G = k => q(`#grid [data-i="${k}"]`), S = k => q(`#shelf [data-i="${k}"]`), A = '도끼|3', H = A + '@h', go = () => q('#det [data-m]').click();
    if (q('#grid .it').dataset.i !== A || !/×2/.test(G(A).textContent)) out.push('걸작 두 개가 맨 위 한 칸에 안 모임'); if (!G('chip')) out.push('초기화 칩이 안 보임');
    G(A).click(); go(); if (n('kept', A) !== 1 || n('shelf', H) !== 1) out.push('격납고로 한 개만 옮겨져야 함'); go(); if (G(A) || n('shelf', H) !== 2) out.push('남은 한 개가 이어서 안 옮겨짐'); S(H).click(); go(); if (n('kept', A) !== 1 || !G(A)) out.push('보관함으로 안 돌아옴');
    if (S('컬버린 대구경 포|-1@h')) out.push('기체에 다 달린 부품이 격납고에 남은 것으로 보임'); q('#fq').value = '3'; q('#fq').onchange(); if (document.querySelectorAll('#grid .it').length !== 1) out.push('품질 거르기가 안 됨'); return out; });
  bad.forEach(E); if (!await page.waitForFunction(() => [...__store.kept, ...__store.shelf].every(c => __store.PIC[c.p.name]), null, { timeout: 60000 }).then(() => true, () => false)) E('부품 그림이 다 안 나옴');
  const cnt = await page.evaluate(async () => { const P = await import('/prototype/part-store.js'), { defTeam } = await import('/prototype/team-default.js'), out = [], J = o => JSON.parse(JSON.stringify(o)), n = (S, k) => (P.free(S).get(k) || []).length, item = (r, s) => ({ part: 'weapon', name: s.name }), must = (c, m) => c || out.push(m), SM = '다총열 기관포';
    localStorage.clear(); let S = { team: defTeam() }; P.start(S); P.bind(S, { grant: true }); must(GACHA3.box().units.length === S.team.reduce((a, r) => a + 3 + r.weps.length, 0) + P.EXTRA.length, '기본 지급 수가 추천 팀 + 여분과 다름'); const g = n(S, SM), all = GACHA3.box().units.length;
    let was = J(S.team); S.team[0].weps.push({ name: SM }); P.bind(S, { was, item }); must(n(S, SM) === g - 1, '달아도 남은 수가 안 줄어듦'); const r = J(S.team[1]); r.weps[0] = { name: '도끼' }; must(P.lack(P.free(S), S.team[1], r) === '도끼', '없는 부품을 달 수 있음'); was = J(S.team); S.team[0].weps.pop(); P.bind(S, { was, item }); must(n(S, SM) === g, '떼어도 안 돌아옴');
    S.base = J(S.team); S.spare = [{ part: 'weapon', name: '랜스', u: 'L' }]; must(n(S, '랜스') === 1, '회수한 부품이 안 세어짐'); was = J(S.team); S.team[0].weps.push({ name: '랜스' }); P.bind(S, { was, item }); must(!S.spare.length && !n(S, '랜스'), '회수한 부품을 달아도 예비 칸에 남음'); was = J(S.team); S.team[0].weps.pop(); P.bind(S, { was, item }); must(S.spare.length === 1 && n(S, '랜스') === 1, '회수한 부품을 떼면 예비 칸으로 안 돌아감');
    S.team = S.base; delete S.base; delete S.spare; P.bind(S, {}); must(!n(S, '랜스') && GACHA3.box().units.length === all, '도시를 마친 뒤 회수한 부품이 남거나 부품 수가 달라짐');
    localStorage.clear(); localStorage.setItem(GACHA3.KEY, JSON.stringify({ items: { 도끼: { q: '걸작', up: 5 } } })); S = { team: defTeam() }; S.team[0].weps[1] = { name: '도끼' }; P.start(S); P.bind(S, { grant: true }); const u = GACHA3.box().units.filter(u => u.name === '도끼'); must(u.length === 1 && u[0].q === '걸작' && S.team[0].weps[1].u === u[0].id, '예전 저장의 품질이 달고 있던 부품에 안 이어짐'); return out; });
  cnt.forEach(m => E('개수 세기: ' + m));
}

async function supplyCheck(page, errs, tag) {
  const E = m => errs.push('보급: ' + m); if (!await page.waitForFunction(() => window.__supply && __supply.ready, null, { timeout: 60000 }).then(() => true, () => false)) return E('화면이 60초 안에 안 열림');
  if (!await page.evaluate(() => !!__supply.F)) return E('공장 화면을 못 만듦'); await layoutCheck(page, errs, ['.hm', '#go', '#odds', '#side', '#snd'], '보급');
  const basic = await page.evaluate(async () => { const P = await import('/prototype/part-store.js'), H = (await NEW3.load()).parts.filter(p => p.star === .5 && p.part).map(p => p.name), b = GACHA3.box(); localStorage.removeItem(GACHA3.KEY); P.saved(); const n = {}; for (const u of GACHA3.box().units) n[u.name] = (n[u.name] || 0) + 1; GACHA3.put(b); return H.length < 18 ? '0.5성 부품이 ' + H.length + '종뿐' : H.filter(x => n[x] !== P.BASIC[x]).concat(Object.keys(P.BASIC).filter(x => !H.includes(x))).join(); }); if (basic) E('0.5성 기본 지급이 목록과 다름(2026-12-26 윤호 "전체 카테고리를 전부 기본제공"): ' + basic);
  await page.click('#odds'); const o = await page.evaluate(() => { const n = t => parseFloat(t.lastElementChild.textContent), T = [...document.querySelectorAll('#tab table:not(.x)')].map(t => [...t.rows].filter(r => r.querySelector('th'))), s = R => R.reduce((a, r) => a + n(r), 0), g = T[0];
    return { sums: [s(g), s(T[1]), s(T[2]), T.slice(3).reduce((a, R) => a + s(R), 0) + __supply.V.again + __supply.V.chip], five: n(g.find(r => /^5성/.test(r.textContent))), dim: g.filter(r => r.className === 'z').length, em: [...document.querySelectorAll('#tab h3 em')].map(e => e.textContent), now: g.slice(0, 10).map(n), want: __supply.V.grades.map(x => +x.now.toFixed(2)) }; });
  if (o.sums.some(x => Math.abs(x - 100) > .1) || o.em.length !== 3 || o.em.some(t => !/ 100%$/.test(t))) E('확률표 합이 100%가 아님 ' + JSON.stringify(o)); if (o.five !== 0 || o.dim !== o.want.filter(x => !x).length || o.now.join() !== o.want.join()) E('등급표가 계산과 다름 ' + JSON.stringify(o));
  if (await page.evaluate(() => { const a = [...document.querySelectorAll('#tab table.x')]; return a.length !== 2 || a.some(t => t.closest('section').clientHeight < t.offsetHeight); })) E('정식판 스테이지별 표나 칩 확률표가 안 보임');
  await page.click('#tx'); const box = () => page.evaluate(() => GACHA3.box()), a = await box(); await page.click('#go'); await page.click('#skip');
  if (!await page.waitForFunction(() => !__supply.busy && !document.getElementById('res').hidden, null, { timeout: 60000 }).then(() => true, () => false)) return E('상자를 열고 건너뛰어도 결과가 안 나옴');
  const b = await box(), l = b.log[0]; if (b.n !== a.n + 1 || b.tickets !== a.tickets - (l.name === '다시 뽑기' ? 0 : 1) || l.star && b.units.length !== a.units.length + 1) E('열고 난 저장이 틀림 ' + JSON.stringify(b)); if (!(await page.textContent('#res')).includes(await page.evaluate(n => PARTN.of(n), l.name))) E('결과 글이 저장과 다름');
  await layoutCheck(page, errs, ['#res', '#go'], '보급 결과');
  if (tag !== 'phone') return;   // 초기화 칩: 다섯 개를 넣으면 걸작이 확정되고 칩이 줄어듦. 그리기가 빠른 폰 크기에서만 봄
  const nm = await page.evaluate(() => { const g = GACHA3.box(), n = __supply.V.parts[0].name; const u = GACHA3.add(g, n, '보통', 1); g.chips = 5; GACHA3.put(g); __supply.chip(u.id, 5); return u.id; }); await page.click('#skip');
  if (!await page.waitForFunction(() => !__supply.busy && !document.getElementById('res').hidden, null, { timeout: 60000 }).then(() => true, () => false)) return E('칩을 넣어도 결과가 안 나옴'); const c = await box(); if (c.chips !== 0 || c.units.find(u => u.id === nm).q !== '걸작') E('칩 다섯 개인데 걸작이 아님 ' + JSON.stringify(c));
}

async function lobbyCheck(page, errs, tag) {
  if (!(await page.waitForFunction(() => window.__lobby && __lobby.ready, null, { timeout: 60000 }).then(() => true, () => false))) { errs.push('로비가 60초 안에 열리지 않음'); return; }
  if (tag === 'phone') { if (!(await page.locator('#turnPhone').isVisible())) errs.push('로비: 폰 세로에서 돌려 달라는 안내가 안 보임'); await page.setViewportSize({ width: 844, height: 390 }); if (await page.locator('#turnPhone').isVisible()) errs.push('로비: 폰 가로에서도 안내가 안 사라짐'); }
  await page.locator('.tabs button').nth(1).click();
  if (!(await page.waitForFunction(() => __lobby.cur === 1 && __lobby.bots.filter(b => b.root.visible).length === 1, null, { timeout: 60000 }).then(() => true, () => false))) errs.push('로비: 2호를 눌러도 기체가 안 바뀜');
  await page.locator('.hm button[data-id=versus]').click(); if (!(await page.locator('#msg').textContent())) errs.push('로비: 잠긴 메뉴를 눌러도 안내가 없음');
  await layoutCheck(page, errs, ['.hm', '.tabs button', '.bl', '#go', '.cap', '#snd'], '로비');
  const cut = await page.evaluate(() => [...document.querySelectorAll('.tabs .tx, .nm h2, .rw')].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)); if (cut.length) errs.push('로비: 글자 잘림 ' + cut.join(' / '));
}

async function mechaOne(page, errs, tag) {
  // 무기 붙이기 → 조립 연출 건너뛰기 → 전투 15초 → 몸통을 부숴 결과 화면 → 다시 싸우기
  const ok = await page.waitForFunction(() => window.__M && __M.mode === 'hangar', null, { timeout: 60000 }).then(() => true, () => false);
  if (!ok) { errs.push('한 대 데모 격납고가 열리지 않음'); return; }
  await page.evaluate(() => __M.snap());
  // 붙이는 움직임이 끝나야(조립 완료 버튼이 켜져야) 조립을 시작할 수 있음. 느린 검사 컴퓨터에서는 1.5초보다 오래 걸림
  const snapped = await page.waitForFunction(() => !document.getElementById('go').disabled, null, { timeout: 30000 }).then(() => true, () => false);
  if (!snapped) { errs.push('한 대 데모 무기가 붙지 않음'); return; }
  await page.evaluate(() => { __M.assemble(); __M.skip(); });
  const built = await page.waitForFunction(() => __M.mode === 'hangar2', null, { timeout: 30000 }).then(() => true, () => false);
  if (!built) { errs.push('한 대 데모 조립이 끝나지 않음'); return; }
  await page.locator('#go').click();
  const f = await page.waitForFunction(() => __M.mode === 'fight', null, { timeout: 60000 }).then(() => true, () => false);
  if (!f) { errs.push('한 대 데모 전투가 시작되지 않음'); return; }
  for (let i = 0; i < 5; i++) { await page.waitForTimeout(3000); await layoutCheck(page, errs, ['#hA', '#hB', '.arw', '#state'], '한 대 데모'); }
  await page.screenshot({ path: path.join(OUT, `mecha-one-fight-${tag}.png`) });
  await page.evaluate(() => __M.hit('B', 'torso', 999, true));
  const r = await page.waitForFunction(() => __M.mode === 'result', null, { timeout: 30000 }).then(() => true, () => false);
  if (!r) { errs.push('한 대 데모 결과 화면이 안 나옴'); return; }
  await page.locator('#again').click();
  const again = await page.waitForFunction(() => __M.mode === 'fight' && !__M.B.dead, null, { timeout: 60000 }).then(() => true, () => false);
  if (!again) errs.push('다시 싸우기가 안 됨');
  else console.log('      한 대 데모: 붙이기·조립·전투·결과·다시 싸우기 통과');
}

(async () => {
  const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
  // 검사할 (페이지, 화면) 목록. --shard=k/n 이면 대략 시간이 고르게 n묶음으로 나눠 k번째만
  let units = [];
  for (const P of PAGES) if (!only.length || only.some(o => P.url.includes(o) || P.name.includes(o))) VIEWS.forEach((V, vi) => { if (!P.views || P.views.includes(V.tag)) units.push({ P, V, cost: (P.cost || COST[P.url] || [20, 20])[vi] }); });
  if (process.argv.includes('--plan')) {   // 바뀐 파일 목록을 표준 입력으로 받음. 비어 있으면 전부 검사
    const files = fs.readFileSync(0, 'utf8').split('\n').map(f => f.trim()).filter(Boolean);
    const maps = files.map(pagesOf), all = !files.length || maps.includes(null), keys = maps.flat();
    const pick = units.map((u, i) => ({ i, u })).filter(({ u }) => all || keys.some(k => u.P.url.includes(k)));
    const n = Math.min(SHARD_MAX, Math.ceil(pick.reduce((t, x) => t + x.u.cost, 0) / SHARD_SEC));
    const bins = Array.from({ length: n }, (_, k) => ({ k: k + 1, sec: 0, ids: [] }));
    for (const x of pick.sort((a, b) => b.u.cost - a.u.cost)) { const b = bins.reduce((p, q) => (q.sec < p.sec ? q : p)); b.ids.push(x.i); b.sec += x.u.cost; }
    console.log(JSON.stringify(bins.map(b => ({ k: `${b.k}/${n}`, id: b.k, sec: b.sec, units: b.ids.sort((x, y) => x - y).join(',') }))));
    process.exit(0);
  }
  const ids = process.argv.find(a => a.startsWith('--units='));
  if (ids) { const want = ids.slice(8).split(',').map(Number); units = units.filter((u, i) => want.includes(i)); if (units.length !== want.length || !units.length) throw new Error('--units 번호가 검사 목록과 안 맞음: ' + ids); }
  if (process.argv.includes('--dry')) { for (const u of units) console.log(`  ${u.P.name} [${u.V.tag}] ~${u.cost}초`); process.exit(0); }
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await require('playwright').chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  let fail = 0;
  for (const { P, V } of units) {
    {
      const u0 = Date.now();
      // 3D 전투는 PC 화면에서만 끝까지 본다 (시간 절약)
      const touch = P.touch === 'phone' ? V.tag === 'phone' : P.touch;   // 'phone' = 폰 화면만 손가락 흉내(PC는 가로 그대로)
      const ctx = await browser.newContext(touch ? { viewport: { width: V.height, height: V.width }, hasTouch: true, isMobile: true } : { viewport: { width: V.width, height: V.height } });
      const page = await ctx.newPage();
      // 소프트웨어로 3D를 그리는 검사 기계는 사진 한 장도 오래 걸릴 때가 있음(30초 넘어서 실패한 적 있음)
      page.setDefaultTimeout(90000);
      const errs = [];
      page.on('pageerror', e => errs.push('오류: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')));
      page.on('console', m => { if (m.type() === 'error' && !ignorable(m.text())) errs.push('콘솔 오류: ' + m.text().slice(0, 300)); });
      // 액자(로비·월드맵)를 닫으면 그 안에서 받던 모델이 끊기는데, 이것은 고장이 아님: 끝에 그 액자가 없어졌으면 뺌(남아 있는 화면에서 끊긴 것은 그대로 실패)
      const cut = [];
      page.on('requestfailed', r => { const u = r.url(); if (u.startsWith(base) && !ignorable(u) && !(/\.mp4$/.test(u) && /ABORTED/.test(r.failure()?.errorText || ''))) { const m = '파일 못 받음: ' + u.replace(base, ''), f = r.frame(); if (f !== page.mainFrame() && /ABORTED/.test(r.failure()?.errorText || '')) cut.push([f, m]); else errs.push(m); } });
      page.on('request', q => {   // 검사 지도 확인: 이 페이지가 읽는 파일이 바뀌면 이 페이지도 검사 대상이어야 함
        const u = new URL(q.url()); if (u.origin !== base) return;
        const f = decodeURIComponent(u.pathname).slice(1); if (f === 'index.html' || f === 'v1.html') return;
        const to = pagesOf(f); if (to && !NOTHING.test(f) && !to.some(k => P.url.includes(k))) errs.push(`검사 지도(smoke.js ONLY)가 틀림: ${P.name}가 ${f}를 읽는데 그 파일이 바뀌어도 검사 대상이 아님`);
      });
      const opt = u => (P.optional || []).some(r => r.test(u));
      page.on('response', r => { const u = r.url(); if (u.startsWith(base) && r.status() >= 400 && !ignorable(u) && !opt(u)) errs.push(`파일 없음(${r.status()}): ` + u.replace(base, '')); });
      try {
        await page.goto(base + P.url, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(P.wait);
        // 화면이 비어 있지 않은지: 보이는 글자나 그림(canvas)이 있어야 함
        const shown = await page.evaluate(() => (document.body.innerText || '').trim().length + document.querySelectorAll('canvas').length);
        if (!shown) errs.push('화면이 비어 있음');
        // 시작 실패 안내 화면이 떴는지
        const failBox = await page.evaluate(() => /시작하지 못했습니다|불러오지 못했습니다|불러오지 못했어요/.test(document.body.innerText || ''));
        if (failBox) errs.push('게임의 "시작 실패" 안내가 화면에 뜸');
        await page.screenshot({ path: path.join(OUT, `${P.url.replace(/[^A-Za-z0-9-]/g, '_').replace(/^_/, '')}-${V.tag}.png`) });
        if (P.extra && (P.touch || V.tag === 'pc') && !errs.length) await P.extra(page, errs, V.tag);
      } catch (e) { errs.push('열기 실패: ' + e.message.split('\n')[0]); }
      for (const [f, m] of cut) if (!f.isDetached()) errs.push(m);
      await ctx.close();
      const ok = !errs.length;
      if (!ok) fail++;
      console.log(`${ok ? '통과' : '실패'}  ${P.name} [${V.tag}] ${Math.round((Date.now() - u0) / 1000)}초`);
      for (const e of [...new Set(errs)].slice(0, 10)) console.log('      ' + e);
    }
  }
  await browser.close(); server.close();
  console.log(fail ? `\n화면 검사 실패 ${fail}건` : '\n화면 검사 모두 통과');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
