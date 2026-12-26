// 체험판 3탄 스테이지별 승률: 진짜 게임 화면을 열어 그 전장·상대 조립·새 기능 그대로 계산만 여러 판 돌림(그리기 없음).
//   NODE_PATH=$(npm root -g) node tools/trial/city-measure.cjs 부산1,부산2 [판 수=20] [good|perfect|off] [추가 주소, 예 &off=busan]
//   good = 약점 원에 보통으로 맞춤, perfect = 딱 맞춤, off = 손을 안 댐. 내 팀은 기본 팀(강화·보급·노획 없음), 라운드 사이 내구도는 이어지고 바디 35% 아래면 성한 기체로 교체
//   TOD=night 처럼 주면 그 시간대를 고른 것으로(day·dusk·night, 안 주면 원래 시간대. 보스 스테이지는 고정)
//   기본은 0.5성 시작 팀. 예전 추천 팀은 추가 주소에 &start=std. TEAM='[["피스톤","모노코크 바디","투견","니들"],[…],[…]]' 처럼 주면 그 팀으로(하체, 바디, 관제 모듈, 무기…)
//   SUP=0 지원 사격 없이. TUNE='{"부산1":{"worn":0.9,"grade":3}}' 스테이지 값만 바꿔 보기(worn 바디 내구 몫, grade 판단 단계, hp 보스 내구 배율, C 계산 숫자, 예 {"kits.imugi.wave.dmg":60})
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '..', '..');
const [, , KEYS = '부산1', N = '20', MODE = 'good', Q = ''] = process.argv, MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const key of KEYS.split(',')) {
    const c = await b.newContext({ viewport: { width: 640, height: 360 } }), p = await c.newPage(), t0 = Date.now();
    await p.addInitScript(() => { localStorage.setItem('robotArena.q3', JSON.stringify({ lv: 0, top: 0, pick: 1 })); localStorage.setItem('robotArena.coach.v1', JSON.stringify({ seen: {}, off: true })); });
    const U = `http://localhost:${srv.address().port}/prototype/assembly-3d.html?slice=3&flow=0&notitle=1&reel=0&coach=0${key.startsWith('부산') ? '&busan=1' : ''}${Q}`;
    try {
      await p.goto(U); await p.waitForFunction(() => window.__garageReady && window.__partsAll, null, { timeout: 90000 });
      await p.evaluate(({ k, tod, team }) => { __blueprint.set(__blueprint.get()); const K = GACHA3.KEY.replace('slice3Box', 'slice3Team'), S = JSON.parse(localStorage.getItem(K) || 'null'); if (!S) throw new Error('저장이 없음'); S.enemy = k; S.freed = ['seoul']; if (team) S.team = team.map(([legs, body, head, ...w]) => ({ legs, body, head, weps: w.map(name => ({ name, ammo: '철갑탄' })) })); if (tod) S.tods = { [k]: tod }; localStorage.setItem(K, JSON.stringify(S)); }, { k: key, tod: process.env.TOD || '', team: JSON.parse(process.env.TEAM || 'null') }); await p.reload();
      await p.waitForFunction(() => window.__garageReady && window.__partsAll, null, { timeout: 90000 }); await p.evaluate(() => document.getElementById('gGo').click());
      await p.waitForFunction(() => window.RA && RA.B3 && RA.B3.M && RA.B3.S, null, { timeout: 90000 });
      if (await p.evaluate(k => k === '부산10' && !RA.B3.M.en[0].build.boss, key)) throw new Error('보스 숫자를 못 읽음(models/boss/full/full.json 확인). 이대로 재면 보통 기체로 잼');
      const r = await p.evaluate(async ({ n, mode, sup, tune }) => {
        const b = RA.B3, SIM = RA.SIM, C = SIM.C, key = b.mapKey, M0 = b.M, rad = { A: [b.S.A.rad, b.S.A.wr], B: [b.S.B.rad, b.S.B.wr] }; b.hold = true; cancelAnimationFrame(0); window.requestAnimationFrame = () => 0;
        const T = tune || {}; for (const k in T.C || {}) { const q = k.split('.'), l = q.pop(); q.reduce((o, x) => o[x], C)[l] = T.C[k]; } const en = M0.en.map(e => { const d = { ...e.build }; if (T.grade) d.headGrade = T.grade; if (T.hp) { d.bodyStat = { ...d.bodyStat, hp: d.bodyStat.hp * T.hp }; d.legStat = { ...d.legStat, hp: d.legStat.hp * T.hp }; } const w = T.worn != null ? T.worn : null; return { name: e.name, build: d, boss: e.boss, hp0: w != null && !e.boss ? { body: d.bodyStat.hp * w } : e.hp }; });
        const mx = x => SIM.makeBot(x.build, 0, 1).max, pct = x => { const m = mx(x); return ((x.hp || m).body ?? m.body) / m.body; }, out = { win: 0, t: 0, left: 0, cap: 0, r: 0, lost: en.map(() => 0), sup: 0 };
        for (let g = 0; g < n; g++) {
          const A = M0.my.map(r => ({ ...r, hp: null, dead: false })), B = en.map(r => ({ ...r, hp: r.hp0 && { ...r.hp0 }, dead: false })); let i = 0, j = 0, r = 0;
          while (r++ < 15) { const a = A[i], e = B[j];
            if (!sup) C.support.autoA = 0; const S = SIM.create(a.build, e.build, g * 7919 + r * 31 + 5, { map: key, ult: false, aim: true, quick: true, last: { A: A.filter(x => !x.dead).length === 1, B: B.filter(x => !x.dead).length === 1 }, support: window.SUP3 ? { A: sup ? SUP3.pick(A) : null, B: SUP3.pick(B) } : undefined });
            for (const [w, x] of [['A', a], ['B', e]]) { if (x.hp) for (const k in x.hp) S[w].hp[k] = Math.min(S[w].hp[k], x.hp[k]); [S[w].rad, S[w].wr] = rad[w]; } S.tod = b.S.tod;
            while (!S.over) { S.aimMode = { A: mode }; SIM.aiOrders(S, 'A'); SIM.aiOrders(S, 'B'); if (sup && mode !== 'off' && SIM.supportCan(S, 'A') && S.A.spot !== false && (S.time >= C.support.ai.t || S.B.hp.body / S.B.max.body < C.support.ai.body)) { SIM.supportFire(S, 'A'); } SIM.step(S); } if (sup && S.sup && S.sup.A && S.sup.A.used) out.sup++;
            out.t += S.time; out.r++; if (S.time >= C.maxT - .5) out.cap++; a.hp = { ...S.A.hp }; e.hp = { ...S.B.hp }; a.dead = S.A.dead; e.dead = S.B.dead; if (S.A.dead) out.lost[j]++;
            if (A.every(x => x.dead) || B.every(x => x.dead)) break;
            const best = L => L.map((x, k) => [x, k]).filter(([x]) => !x.dead).sort((p, q) => pct(q[0]) - pct(p[0]))[0][1];
            if (a.dead || pct(a) < .35) i = best(A); if (e.dead) j = B.findIndex(x => !x.dead); else if (pct(e) < .35 && !e.boss) j = best(B); }
          if (B.every(x => x.dead) && !A.every(x => x.dead)) { out.win++; out.left += A.filter(x => !x.dead).length; } await new Promise(q => setTimeout(q)); }
        return { ...out, variant: b.map && b.map.variant.id, en: en.map(e => e.name + ' ' + Math.round((e.hp0 || mx(e)).body || mx(e).body) + '/' + Math.round(mx(e).body)) };
      }, { n: +N, mode: MODE, sup: process.env.SUP !== '0', tune: JSON.parse(process.env.TUNE || '{}')[key] });
      console.log(`${key} ${MODE} 승 ${r.win}/${N} (${Math.round(r.win / N * 100)}%) 이길 때 남은 기체 ${(r.left / (r.win || 1)).toFixed(1)} 한 판 ${Math.round(r.t / N)}초 라운드 ${(r.r / N).toFixed(1)} 시간끝 ${r.cap} 지원 ${r.sup} 상대별로 부순 내 기체 ${r.lost} [${r.en.join(', ')}] ${r.variant} ${Math.round((Date.now() - t0) / 1000)}초 걸림`);
    } catch (e) { console.log(key, '오류', String(e).slice(0, 300)); }
    await c.close(); }
  await b.close(); srv.close(); });
