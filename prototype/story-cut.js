/* 3탄 이야기 장면(2026-12-25): 오프닝 · 스테이지 사이 두 번 · 엔딩. 그림은 게임 전장을 미리 찍은 영상(만들기 tools/story/record.js), 글과 소리는 여기서 얹음.
     await STORY.play('open' | 'bridge2' | 'bridge3' | 'end')   끝나거나 건너뛰면 풀림. 장면이 꺼져 있으면 바로 풀림
     STORY.once(이름)  저장된 적이 없을 때만 재생      STORY.warm(이름)  영상을 미리 받아 둠      STORY.busy(역할)  장면 중이면 음악 바꾸기를 끝날 때까지 미룸
   영상을 못 틀거나 멈추면(옛 브라우저, 끊긴 연결) 컷마다 있는 정지 그림으로 같은 시각에 이어 감. 움직임 줄이기 설정이면 처음부터 정지 그림.
   STORY.hold = 초   그 시각에서 멈춰 세움(자동 검사용: 저절로 끝나지 않으므로 건너뛰기로 끝난 것이 확실함)
   끄기 &story=0 · 본 장면도 다시 &story=1 · 자동 플레이(&coach=0)에서는 기본으로 꺼짐 */
const Q = new URLSearchParams(location.search), DIR = new URL('./scenes/v3/story/', import.meta.url).href, KEY = 'robotArena.story';
import { TEASE } from './tease.js';
/* 글의 줄기(2026-12-27 윤호 "대사들이 난해해. 공감이나 전율이 안 느껴져"): 저녁상을 두고 사라진 사람들 → 집에 돌아가려 함 → 보수가 "왜 돌아옵니까"라고 물음 → 엔딩에서 "우리 집이니까"로 답함.
   고칠 때 지킬 것: 구역·손실·대응 같은 보고서 말 대신 집·저녁상·불빛처럼 떠올릴 수 있는 말. 한 번 읽고 누가 무엇을 하는지 알 수 있게 */
/** cuts = [정지 그림, 길이(초)], text = [시작, 끝, 자리, 글]. 자리: say 자막 · ai 보수의 기계 글자(가운데) · me 그 물음에 하는 사람의 대답(가운데, 흰 글) · big 큰 제목. fx = [시각, 소리, 세기] */
export const SCENES = {
  open: { music: 'story_open', cuts: [['o1', 9], ['o2', 4.6], ['o3', 4.6], ['o4', 4.2], ['o5', 4.6]],
    text: [[1, 5.2, 'say', "도시를 고치던 AI '보수'가<br>어느 날, 사람을 고장으로 판단했습니다"], [6, 8.9, 'ai', '도시에서 사람을 치웁니다.'], [9.4, 13.4, 'say', '그날 밤 사람들은<br>저녁상을 그대로 둔 채 사라졌습니다'], [14, 17.7, 'say', '집으로 돌아가려던 사람은<br>아무도 <b>어둑시니</b>를 지나지 못했습니다'], [18.4, 22.1, 'say', '그래서 당신은 부서진 기계를 주워<br>싸울 수 있게 고쳤습니다'], [23, 26.4, 'say', '이제 집에 돌아갈 시간입니다']],
    fx: [[4.7, 'ai.down'], [6, 'ai.data'], [7.2, 'ai.beep'], [9.7, 'step.heavy'], [10.8, 'step.heavy'], [11.9, 'step.heavy'], [13, 'step.heavy'], [14.7, 'ai.wake'], [16.1, 'explode.large'], [18.6, 'asm.weld'], [20.3, 'asm.weld'], [22.9, 'asm.lever'], [23.35, 'asm.power'], [23.8, 'asm.power']] },
  bridge2: { music: 'story_bridge', cuts: [['a1', 2.7], ['a2', 3.6]], text: [[.8, 2.6, 'ai', '사람이 돌아왔습니다.'], [3, 5.7, 'ai', '왜 돌아옵니까.']], fx: [[1, 'ai.data'], [2.9, 'ai.scan']] },
  bridge3: { music: 'story_bridge', cuts: [['b1', 2.4], ['b2', 4.8]], text: [[.5, 2.3, 'ai', '여기에는 아무도 없습니다.'], [3.4, 6.2, 'ai', '돌아가십시오.']], fx: [[.7, 'ai.data'], [3.4, 'yokai.growl'], [5.3, 'explode.large']] },
  end: { music: 'story_end', cuts: [['e1', 5], ['e2', 8.5], [null, 3.6], ['e4', 5.2]],
    text: [[5.3, 8.2, 'say', '그날 꺼진 창에<br>다시 불이 켜집니다'], [8.6, 13.3, 'big', '서울 탈환'], [13.8, 15.4, 'ai', '왜 돌아왔습니까.'], [15.7, 17.4, 'me', '우리 집이니까.'], [18.5, 21.9, 'say', '<b>부산</b>에는 아직<br>불이 꺼져 있습니다']], fx: [[3.3, 'ai.down'], [13.8, 'ai.data'], [18.5, 'ai.scan']] } };
/* 엔딩 끝 이무기 예고(2026-12-27): 영상 end.mp4의 맨 뒤 5.6초. &off=tease면 그 앞 부산 글에서 끝남 */
if (TEASE) { const E = SCENES.end; E.cuts.push(['e5', 5.6]); E.text.push([22.6, 24.1, 'ai', '기다리고 있었습니다.'], [26.1, 27.4, 'say', '<b>이무기</b>']); E.fx.push([22.6, 'ai.data'], [23.3, 'yokai.growl'], [25.9, 'ai.wake'], [27.4, 'explode.large']); }
const ON = !!window.S3 && Q.get('story') !== '0' && !Q.has('lab') && (Q.get('coach') !== '0' || Q.get('story') === '1');
const CSS = `#story{position:fixed;inset:0;z-index:85;background:#05080d;overflow:hidden;color:#e3ecf4;font-family:'IBM Plex Sans KR',sans-serif;outline:0;user-select:none;-webkit-user-select:none;animation:stIn .35s}#story.out{opacity:0;transition:opacity .45s;pointer-events:none}@keyframes stIn{from{opacity:0}}
#story .pic,#story .pic video,#story .pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#story .pic img{opacity:0;transition:opacity .3s}#story .pic img.on{opacity:1}#story.still .pic video{display:none}
#story .shade{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(0deg,rgba(5,8,13,.82),rgba(5,8,13,.45) 45%,rgba(5,8,13,0));opacity:0;transition:opacity .4s}#story .shade.on{opacity:1}
#story .t{position:absolute;left:0;right:0;text-align:center;padding:0 24px;opacity:0;transition:opacity .35s;word-break:keep-all;text-shadow:0 2px 14px #05080d,0 0 4px #05080d}#story .t.on{opacity:1}
#story .say{bottom:9%;font-size:clamp(19px,2.3vw,34px);line-height:1.5;font-weight:500}#story .say b{color:#f2b134;font-weight:600}
#story .ai::before{content:'';position:absolute;inset:-60px 18%;background:radial-gradient(closest-side,rgba(5,8,13,.72),rgba(5,8,13,0));z-index:-1}#story .ai{top:50%;transform:translateY(-50%);font:400 clamp(20px,2.5vw,38px)/1.5 'Orbit','IBM Plex Sans KR',sans-serif;color:#f2b134;transition-duration:.05s}
#story .me{top:50%;transform:translateY(-50%);font-size:clamp(24px,3.1vw,46px);line-height:1.5;font-weight:600;color:#fff;transition-duration:.5s}
#story .big{top:16%;font:400 clamp(44px,7.4vw,112px)/1.1 'Orbit','IBM Plex Sans KR',sans-serif;color:#fff;transition-duration:1s}
#story button{position:absolute;right:max(20px,env(safe-area-inset-right));top:max(18px,env(safe-area-inset-top));min-height:44px;padding:0 18px;border:1px solid #3d6585;border-radius:6px;background:rgba(10,20,34,.72);color:#e3ecf4;font:500 15px 'IBM Plex Sans KR',sans-serif;cursor:pointer}#story button small{margin-left:8px;color:#8aa0b4}#story button.hey{border-color:#f2b134;color:#f2b134}
@media (pointer:coarse){#story button small{display:none}}`;
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches, seen = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }, warmed = {};
const sound = f => { try { if (window.SND) f(window.SND); } catch (e) {} };

const video = n => { const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: `${DIR}${n}.mp4` }); v.setAttribute('aria-hidden', 'true'); return v; };
const STORY = window.STORY = { enabled: ON, on: null,
  warm(n) { if (!ON || warmed[n] || (Q.get('story') !== '1' && n !== 'end' && seen()[n])) return; const S = SCENES[n], pics = S.cuts.filter(c => c[0]).map(c => Object.assign(new Image(), { src: `${DIR}${c[0]}.jpg` })); warmed[n] = { v: calm() ? null : video(n), pics }; sound(s => s.warm && s.warm(S.fx.map(f => f[1]), [S.music])); },
  once(n) { if (!ON || (Q.get('story') !== '1' && seen()[n])) return Promise.resolve(false); return STORY.play(n); },
  /** 장면 중에 다른 화면이 음악을 바꾸려 하면 끝난 뒤로 미룸 */
  busy(role) { if (!STORY.on) return false; STORY.on.after = role; return true; },
  play(n) {
    if (!ON || STORY.on) return Promise.resolve(false);
    const S = SCENES[n], len = S.cuts.reduce((a, c) => a + c[1], 0); STORY.warm(n); const W = warmed[n] || { v: calm() ? null : video(n), pics: S.cuts.filter(c => c[0]).map(c => Object.assign(new Image(), { src: `${DIR}${c[0]}.jpg` })) }; delete warmed[n];
    try { localStorage.setItem(KEY, JSON.stringify({ ...seen(), [n]: 1 })); } catch (e) {}
    if (!document.getElementById('storyCss')) document.head.appendChild(Object.assign(document.createElement('style'), { id: 'storyCss', textContent: CSS }));
    const el = Object.assign(document.createElement('div'), { id: 'story', tabIndex: -1 }); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '이야기 장면');
    el.innerHTML = `<div class="pic"></div><div class="shade"></div>${S.text.map(t => `<div class="t ${t[2]}">${t[3]}</div>`).join('')}<button type="button">건너뛰기<small>ESC</small></button>`;
    const pic = el.firstChild, shade = el.children[1], T = [...el.querySelectorAll('.t')], btn = el.querySelector('button'), flow = document.getElementById('flow'); let still = !W.v, v = W.v;
    for (const p of W.pics) { p.alt = ''; pic.append(p); } if (v) pic.append(v); el.classList.toggle('still', still);
    return new Promise(done => {
      let t = 0, last = performance.now(), stuck = 0, vt = -1, fxi = 0, over = false; const from = last;
      const toStill = () => { if (still) return; still = true; el.classList.add('still'); v.pause(); };
      const me = STORY.on = { name: n, after: null, get t() { return t; }, get still() { return still; }, skip: () => end(true) };
      function end(cut) {
        if (over) return; over = true; clearInterval(tm); clearInterval(foc); removeEventListener('keydown', key, true); for (const d of inner) try { d.defaultView.removeEventListener('keydown', key, true); } catch (e) {} STORY.on = null; if (hushed) try { hushed.sleep(false); } catch (e) {} if (flow) flow.inert = false;
        sound(s => { if (me.after) s.music(me.after); else if (n !== 'end') s.stopMusic(); });   // 엔딩 곡은 끝 화면까지 여운으로 이어짐
        el.classList.add('out'); setTimeout(() => { if (v) { v.pause(); v.removeAttribute('src'); v.load(); } el.remove(); }, 500);
        if (flow) try { const f = flow.querySelector('iframe:not(.zz)'); if (f) f.contentWindow.focus(); } catch (e) {} done({ cut });
      }
      const key = e => { e.stopImmediatePropagation(); if (e.repeat || performance.now() - from < 500) return; if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); end(true); } };
      const step = () => {
        const now = performance.now(), dt = Math.min(.25, (now - last) / 1000); last = now; if (document.hidden) { if (v && !still) v.pause(); return; }
        if (t >= STORY.hold) { if (v && !still) v.pause(); } else if (still) t += dt; else { if (v.paused && !v.ended) v.play().catch(toStill); if (v.currentTime !== vt) { vt = v.currentTime; stuck = 0; t = Math.max(t, vt); } else if (v.ended) t += dt; else if ((stuck += dt) > (t ? 2 : 3)) toStill(); }
        if (t > STORY.hold) t = STORY.hold;
        let a = 0, ci = 0; while (ci < S.cuts.length - 1 && t >= a + S.cuts[ci][1]) a += S.cuts[ci++][1];
        if (still) W.pics.forEach(p => p.classList.toggle('on', !!S.cuts[ci][0] && p.src.endsWith(`/${S.cuts[ci][0]}.jpg`)));
        let sh = false; S.text.forEach((x, i) => { const o = t >= x[0] && t < x[1]; T[i].classList.toggle('on', o); sh = sh || (o && x[2] === 'say'); }); shade.classList.toggle('on', sh);
        while (fxi < S.fx.length && t >= S.fx[fxi][0]) { const f = S.fx[fxi++]; if (t - f[0] < .5) sound(s => s.play(f[1])); }
        if (t >= len - .05) end(false);
      };
      // 뒤에서 열리는 로비 액자가 초점을 가져가도 건너뛰기 키가 먹히게, 액자 안에서도 같은 키를 받음
      // 다 열린 로비는 장면이 가리는 동안 그리기를 쉼(영상이 끊기지 않게)
      let hushed = null; const inner = new Set(), grab = () => { if (flow) for (const f of flow.querySelectorAll('iframe')) try { const w = f.contentWindow; if (w.document.readyState !== 'loading' && !inner.has(w.document)) { inner.add(w.document); w.addEventListener('keydown', key, true); } if (!f.classList.contains('zz') && !hushed && w.__lobby && w.__lobby.full) { hushed = w.__lobby; hushed.sleep(true); } } catch (e) {} };
      const tm = setInterval(() => { grab(); step(); }, 50), foc = setInterval(() => { if (document.activeElement !== el && document.activeElement !== btn) el.focus({ preventScroll: true }); }, 250);
      addEventListener('keydown', key, true); btn.onclick = e => { e.stopPropagation(); if (performance.now() - from > 500) end(true); }; el.onpointerdown = e => { if (e.target !== btn && !btn.contains(e.target)) { btn.classList.add('hey'); setTimeout(() => btn.classList.remove('hey'), 700); } };
      if (flow) flow.inert = true; document.body.append(el); el.focus({ preventScroll: true }); if (v) { v.onerror = toStill; v.play().catch(e => { if (e.name !== 'AbortError') toStill(); }); }
      sound(s => { s.init(); s.music(S.music); }); step();
    });
  } };
export default STORY;
