// 화면 검사: node tools/check/smoke.js
// 저장소를 작은 웹 서버로 띄우고 크롬(Playwright)으로 게임 페이지를 하나씩 열어서
// 1) 자바스크립트 오류가 없는지  2) 화면이 실제로 그려지는지  3) 3D 전투가 끝까지 도는지 확인한다.
// 오류가 하나라도 있으면 실패(종료 코드 1). 사진은 tools/check/out/ 에 남는다.
// node tools/check/smoke.js --root=dist  → 인터넷에 올릴 플레이 판(tools/site/build.js 결과)을 그대로 검사
// node tools/check/smoke.js assembly-3d  → 이름에 assembly-3d가 들어간 페이지만
// node tools/check/smoke.js --root=dist --shard=2/4  → 검사 묶음을 4개로 나눈 것 중 2번째만 (GitHub에서 4대가 동시에 돌림)
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const REPO = path.join(__dirname, '..', '..');
const rootArg = process.argv.find(a => a.startsWith('--root='));
const ROOT = rootArg ? path.resolve(REPO, rootArg.slice(7)) : REPO;
const SITE = !!rootArg;
const OUT = path.join(__dirname, 'out');
fs.mkdirSync(OUT, { recursive: true });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream' };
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
  { url: '/prototype/socket-tool.html', name: '소켓 찍기(개발용)', wait: 5000, extra: async (page, errs) => { const ok = await page.waitForFunction(() => window.__sockTool && Object.keys(__sockTool.get()).length >= 6, null, { timeout: 30000 }).then(() => true, () => false); if (!ok) errs.push('소켓 찍기 도구가 바디 소켓을 못 그림'); } },
  // gen3d.glb는 "있으면 넣는" 선택 파일이라 없어도 정상
  { url: '/prototype/model-compare/index.html', name: '모델 비교', wait: 4000, optional: [/\/assets\/gen3d\.glb$/] },
  { url: '/prototype/toon-compare/index.html', name: '전투 화풍 비교', wait: 15000 },
  { url: '/reference/assembly-ultimate.html', name: '조립 궁극기 시안', wait: 3000 },
  { url: '/reference/ultimate-demo.html', name: '신기전 시안', wait: 3000 },
  { url: '/reference/ultimate-gumiho.html', name: '구미호 시안', wait: 3000 },
];
// 묶음 나누기용 대략 시간(초) [PC, 폰]. GitHub 검사 기계 기록에서 잼. 새 페이지는 기본 [20, 20]
const COST = { '/prototype/assembly-3d.html': [240, 20], '/prototype/assembly-3d.html?slice=1': [100, 50], '/prototype/mecha-one.html': [70, 30], '/prototype/assembly-3d.html?demo=1': [35, 20], '/prototype/toon-compare/index.html': [35, 45], '/v1.html': [8, 20], '/index.html': [3, 3] };
const VIEWS = [{ tag: 'pc', width: 1280, height: 720 }, { tag: 'phone', width: 390, height: 844 }];

// 외부 인터넷 주소(글꼴 등)는 막혀 있어도 게임 오류로 치지 않는다
// 404 같은 "Failed to load resource" 콘솔 줄은 주소가 안 나와서 빼고, 아래 '파일 없음' 검사가 주소와 함께 잡는다
const IGNORE = [/Failed to load resource: the server responded with a status of 404/, /fonts\.googleapis|fonts\.gstatic/i, /net::ERR_(FAILED|NAME_NOT_RESOLVED|INTERNET_DISCONNECTED|TUNNEL_CONNECTION_FAILED|PROXY|BLOCKED|CONNECTION_REFUSED)/i, /favicon/i, /GPU stall|GL Driver Message|WebGL.*performance/i, /AudioContext was not allowed/i];
const ignorable = s => IGNORE.some(r => r.test(s));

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
  await page.screenshot({ path: path.join(OUT, `3d-battle-end-${tag}.png`) });
  if (!result && !errs.length) errs.push(stuck ? `3D 전투가 45초 동안 멈춤 (상태 ${sig})` : '3D 전투가 8분 안에 끝나지 않음');
  const V = await page.evaluate(() => window.__v03 || {}).catch(() => ({}));
  if (result && !((V.tellA || 0) + (V.tellB || 0))) errs.push('v0.3 패턴 예비 동작(tell)이 한 번도 안 나옴');
  if (result) console.log(`      v0.3: 예비동작 ${(V.tellA || 0) + (V.tellB || 0)} · 내 예고 ${V.forecastA || 0} · 카운터 ${(V.counterA || 0)}/${(V.counterB || 0)} · 경직 ${(V.staggerA || 0) + (V.staggerB || 0)}`);
  else if (result) console.log(`      3D 전투 끝: ${result === 'win' ? '내 팀 승리' : '내 팀 패배'}, ${Math.round((Date.now() - t0) / 1000)}초, 정비 ${pits}번`);
}

const RA_ALL = 46;   // Tripo 부품 모델 수
async function sliceCheck(page, errs) {
  // 체험판 틀: 기준 부품만 목록에 있고, 바디 B2 + 포 C1 양쪽 직결이 오차 0으로 맞물리는지, 3D 전투가 열리는지
  const ok = await page.waitForFunction(() => !document.getElementById('gload') && window.RA && RA.P3.std && document.querySelector('#gGo') && !document.querySelector('#gGo').disabled, null, { timeout: 90000 }).then(() => true, () => false);
  if (!ok) { errs.push('체험판 조립 화면이 열리지 않음'); return; }
  const r = await page.evaluate(async () => { const P3 = RA.P3; await P3.need(['캐터필러 하체', '로리카 바디', '장갑형 머리', '컬버린 대구경 포']); const R = RA.makeRobot3D({ legs: '캐터필러', body: '표준', head: 1, equip: [{ key: '컬버린 대구경 포' }, { key: '컬버린 대구경 포' }], parts: { legs: '캐터필러 하체', body: '로리카 바디', head: '장갑형 머리' } });
    const g = R.guns.map(gn => gn.g.getWorldPosition(new THREE.Vector3()).x);
    return { list: P3.list.length, std: P3.list.every(p => p.std), sock: RA.sockReport3(R), gx: g }; }).catch(e => ({ err: String(e) }));
  if (r.err) { errs.push('체험판 검사 오류: ' + r.err); return; }
  if (!r.std) errs.push('체험판 부품 목록에 예전 부품이 섞임');
  const bad = r.sock.filter(s => s.d > .001); if (bad.length || r.sock.length < 2) errs.push('체험판 결합 오차: ' + JSON.stringify(r.sock));
  if (!(r.gx[0] * r.gx[1] < 0)) errs.push('체험판 포 2문이 양쪽에 붙지 않음: ' + JSON.stringify(r.gx));
  // 첫 화면(제목)이 떠 있어야 하고, 시작을 누르면 닫혀야 함
  if (!(await page.locator('#gTitle.on #gStart').isVisible().catch(() => false))) errs.push('체험판 첫 화면(제목)이 안 뜸');
  await page.screenshot({ path: path.join(OUT, `slice-title-${page.viewportSize().width}.png`), timeout: 60000 }).catch(() => {});   // 느린 검사 기계에선 사진이 늦을 수 있음(사진은 참고용)
  await page.click('#gStart').catch(() => {});
  if (await page.locator('#gTitle.on').isVisible().catch(() => false)) errs.push('체험판 첫 화면 시작 버튼이 안 닫힘');
  // 출전 → 3D 전투가 열리고 몇 초 돌아가는지(끝까지는 3D 조립 화면 검사가 봄)
  await page.click('#gGo');
  if (!(await page.locator('#b3d').waitFor({ state: 'visible', timeout: 60000 }).then(() => true, () => false))) { errs.push('체험판 출전 뒤 3D 전투가 열리지 않음'); return; }
  // 등장 연출 뒤 전투 시간이 1초 넘게 흐를 때까지(느린 검사 기계는 오래 걸려 최대 45초)
  // 느린 검사 기계(소프트웨어 그리기)는 한 화면이 오래 걸려 등장 연출이 길어짐 → 화면을 눌러 연출을 건너뛰며 최대 약 2분
  let ran = false;
  for (let i = 0; i < 40 && !ran; i++) { ran = await page.evaluate(() => !!(RA.B3 && RA.B3.S && RA.B3.S.time > 1)); if (!ran) { await page.mouse.click(page.viewportSize().width / 2, page.viewportSize().height * .35).catch(() => {}); await page.waitForTimeout(3000); } }
  if (!(await page.evaluate(() => !!(window.CUT3 && window.ENDING)).catch(() => false))) errs.push('전투 컷 연출(battle-cut.js) 또는 서울 탈환 엔딩(slice-ending.js)을 못 불러옴');
  if (!(await page.evaluate(() => !!(window.RING3 && window.FEEL3)).catch(() => false))) errs.push('타이밍 반격 링(counter-ring.js) 또는 손맛(feel3.js)을 못 불러옴');
  await page.screenshot({ path: path.join(OUT, `slice-battle-${page.viewportSize().width}.png`), timeout: 60000 }).catch(() => {});
  if (!ran) errs.push('체험판 전투 시간이 흐르지 않음');
  console.log(`      체험판: 부품 ${r.list}종(기준만), 결합 ${r.sock.map(s => s.name + ' ' + s.d).join(' / ')}`);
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
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
  // 검사할 (페이지, 화면) 목록. --shard=k/n 이면 대략 시간이 고르게 n묶음으로 나눠 k번째만
  let units = [];
  for (const P of PAGES) if (!only.length || only.some(o => P.url.includes(o))) VIEWS.forEach((V, vi) => units.push({ P, V, cost: (COST[P.url] || [20, 20])[vi] }));
  const sh = (process.argv.find(a => a.startsWith('--shard=')) || '').slice(8).split('/').map(Number);
  if (sh.length === 2 && sh[1] > 1) {
    const bins = Array.from({ length: sh[1] }, () => ({ t: 0, u: [] }));
    for (const u of [...units].sort((a, b) => b.cost - a.cost)) { const b = bins.reduce((x, y) => (y.t < x.t ? y : x)); b.u.push(u); b.t += u.cost; }
    const mine = new Set(bins[sh[0] - 1].u);
    units = units.filter(u => mine.has(u));
    console.log(`묶음 ${sh[0]}/${sh[1]}: ${units.length}개 (예상 ${bins[sh[0] - 1].t}초)`);
  }
  if (process.argv.includes('--dry')) { for (const u of units) console.log(`  ${u.P.name} [${u.V.tag}] ~${u.cost}초`); process.exit(0); }
  let fail = 0;
  for (const { P, V } of units) {
    {
      // 3D 전투는 PC 화면에서만 끝까지 본다 (시간 절약)
      const ctx = await browser.newContext({ viewport: { width: V.width, height: V.height } });
      const page = await ctx.newPage();
      // 소프트웨어로 3D를 그리는 검사 기계는 사진 한 장도 오래 걸릴 때가 있음(30초 넘어서 실패한 적 있음)
      page.setDefaultTimeout(90000);
      const errs = [];
      page.on('pageerror', e => errs.push('오류: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' / ')));
      page.on('console', m => { if (m.type() === 'error' && !ignorable(m.text())) errs.push('콘솔 오류: ' + m.text().slice(0, 300)); });
      page.on('requestfailed', r => { const u = r.url(); if (u.startsWith(base) && !ignorable(u)) errs.push('파일 못 받음: ' + u.replace(base, '')); });
      const opt = u => (P.optional || []).some(r => r.test(u));
      page.on('response', r => { const u = r.url(); if (u.startsWith(base) && r.status() >= 400 && !ignorable(u) && !opt(u)) errs.push(`파일 없음(${r.status()}): ` + u.replace(base, '')); });
      try {
        await page.goto(base + P.url, { waitUntil: 'load', timeout: 60000 });
        await page.waitForTimeout(P.wait);
        // 화면이 비어 있지 않은지: 보이는 글자나 그림(canvas)이 있어야 함
        const shown = await page.evaluate(() => (document.body.innerText || '').trim().length + document.querySelectorAll('canvas').length);
        if (!shown) errs.push('화면이 비어 있음');
        // 시작 실패 안내 화면이 떴는지
        const failBox = await page.evaluate(() => /시작하다가 문제가 생겼어요|불러오지 못했어요/.test(document.body.innerText || ''));
        if (failBox) errs.push('게임의 "시작 실패" 안내가 화면에 뜸');
        await page.screenshot({ path: path.join(OUT, `${P.url.replace(/[^A-Za-z0-9-]/g, '_').replace(/^_/, '')}-${V.tag}.png`) });
        if (P.extra && V.tag === 'pc' && !errs.length) await P.extra(page, errs, V.tag);
      } catch (e) { errs.push('열기 실패: ' + e.message.split('\n')[0]); }
      await ctx.close();
      const ok = !errs.length;
      if (!ok) fail++;
      console.log(`${ok ? '통과' : '실패'}  ${P.name} [${V.tag}]`);
      for (const e of [...new Set(errs)].slice(0, 10)) console.log('      ' + e);
    }
  }
  await browser.close(); server.close();
  console.log(fail ? `\n화면 검사 실패 ${fail}건` : '\n화면 검사 모두 통과');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
