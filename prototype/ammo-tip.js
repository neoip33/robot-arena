/* 탄 설명 말풍선 (2026-12-25 윤호 "여기 탄약들 마우스 올리면 설명나오게 해줘")
   조립 화면 무기 목록의 탄 단추·무기 카드의 탄 이름, 전투의 지원 사격·약점 원 탄 단추가 함께 씀.
   글은 ammo-info.js, 숫자는 모두 전투 계산(SIM.C)과 부품 값에서 그때그때 읽음 → 수치를 바꾸면 설명도 따라 바뀜. 여기에 숫자를 적지 말 것
   붙이는 법: 단추에 data-tip="base|무기 이름|탄종" 또는 data-tip="aim|무기 이름|탄 열쇠"(약점 원), "part|부품 이름"(부품 특기, ammo-info.js PART_TIP), "sup||탄 열쇠"(지원 사격, 여러 무기가 함께 쏘므로 숫자 없이 글만)
   마우스는 올리면, 손가락은 누르면 뜸. 말풍선은 누름을 받지 않아 아래 단추를 막지 않음 */
import { AMMO_INFO, BASE_INFO, PART_TIP, TIP } from './ammo-info.js';

const f1 = v => String(Math.round(v * 10) / 10), pct = v => Math.round(v * 100) + '%', esc = s => String(s).replace(/[<>&"]/g, c => `&#${c.charCodeAt(0)};`);
const CSS = `#amTip{position:fixed;left:0;top:0;z-index:9000;display:none;box-sizing:border-box;width:300px;padding:12px 14px;border:1px solid #2c4a63;border-left:3px solid var(--c);border-radius:6px;background:rgba(9,16,27,.97);color:#d3dfe9;font:400 13px/1.5 'IBM Plex Sans KR',sans-serif;text-align:left;word-break:keep-all;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.45)}#amTip.on{display:block}
#amTip h5{margin:0;font-size:16px;line-height:1.3;font-weight:700;color:var(--c)}#amTip h5 small{margin-left:8px;font-size:12px;font-weight:400;color:#9db2c4}#amTip p{margin:4px 0 8px;color:#fff}
#amTip dl{display:grid;grid-template-columns:auto 1fr;gap:3px 12px;margin:0;padding:8px 0;border-top:1px solid #22384c}#amTip dt{color:#9db2c4;white-space:nowrap}#amTip dd{margin:0;text-align:right;color:#fff}
#amTip .w{border-top:1px solid #22384c;padding-top:8px}#amTip .w dt{font-weight:700}#amTip .w dd{text-align:left;color:#d3dfe9}#amTip .g{color:#5fd39a}#amTip .b{color:#ff8a7c}
#amTip.sm{width:max-content;max-width:min(340px,90vw);padding:3px 9px 4px;border-width:0 0 0 2px;font-size:12px;line-height:1.35;background:rgba(9,16,27,.8);box-shadow:none}#amTip.sm h5{display:inline;margin-right:7px;font-size:13px}#amTip.sm h5 small,#amTip.sm dl{display:none}#amTip.sm p{display:inline;margin:0}
body.land #amTip:not(.sm){width:340px;padding:10px 14px;font-size:14.5px;line-height:1.45}`;

/** 저절로 쏘는 탄: 줄마다 [이름, 값]. shoot()이 쓰는 값과 같은 식 */
export function baseRows(C, w, key, bodies = []) {
  const a = C.ammo[key], R = []; if (!w || !a) return R;
  R.push(['피해', w.kind === '미사일' ? `${f1(w.dmg * a.dmg)}씩 ${w.mag}발` : `한 발 ${f1(w.dmg * a.dmg)}`]);
  if (w.pen) {
    const n = a.near || [1, 1], p0 = w.pen[0] * a.pen * n[0], p1 = w.pen[1] * a.pen * n[1];
    R.push(['관통', Math.round(p0) === Math.round(p1) ? `${Math.round(p0)}mm` : `가까이 ${Math.round(p0)}mm, 멀리 ${Math.round(p1)}mm`]);
    for (const b of bodies) R.push([`${b.name} 정면 ${b.mm}mm`, p1 >= b.mm ? '<span class="g">뚫음</span>' : p0 >= b.mm ? '근거리에서만 뚫음' : '<span class="b">못 뚫음</span>']);
    if (a.fail >= .3) R.push(['못 뚫어도', `피해 ${pct(a.fail)}는 들어감`]);
  }
  if (a.breaker > 1) R.push(['하체·무기·방패', `피해 ${a.breaker}배`]);
  if (a.splash) R.push(['뚫으면', `옆 부위 2곳에 피해 ${pct(a.splash)}`]);
  if (a.tandem) R.push(['방패', '뚫고 뒤쪽 부위에 맞음']);
  if (w.kind === '화학' && (!w.elem || w.elem === '부식')) {
    R.push(['장갑 약해짐', pct(C.corrode.pct[Math.round(w.grade * 2) - 1])], ['약해진 장갑', a.perm ? '전투가 끝날 때까지 그대로' : `${C.corrode.hold}초 뒤부터 회복`]);
    if (w.stack) R.push(['맞을 때마다', `받는 피해 +${pct(w.stack)} (최대 ${pct(w.stack * w.stackMax)})`]);
  }
  const kg = w.he ?? C.blast.he[w.kind]; if (kg) R.push(['폭발 범위', `반경 ${f1(C.blast.Z * Math.cbrt(kg))}m`]);
  return R;
}
/** 약점 원을 눌러 골라 쏘는 탄. aimEffect()가 쓰는 표(C.aim.phys)와 같은 값 */
export function aimRows(C, w, key) {
  const A = C.aim.ammo[key], R = [], P = w && (C.aim.phys[w.kind === '소구경' ? 'small' : w.kind === '화학' ? 'chem' : 'big'] || {})[key];
  if (P) {
    const n = C.aim.burst[w.kind] || 1; R.push(['피해', n > 1 ? `${f1(w.dmg * P.dmg)}씩 ${n}발` : f1(w.dmg * P.dmg)]);
    if (key === 'ap') R.push(['관통', `가까이 ${P.near}mm, 멀리 ${P.far}mm`]);
    if (key === 'he') R.push(['관통', `${P.pen}mm`], ['못 뚫어도', `피해 ${pct(P.fail)}는 들어감`]);
    if (P.splash) R.push(['뚫으면', `옆 부위 2곳에 피해 ${pct(P.splash)}`]);
    if (key === 'acid') R.push(['녹이는 장갑', `${P.mm}mm`]);
    if (key === 'fire') R.push(['불타는 시간', `${P.burn}초`]);
    if (key === 'emp') R.push(['마비 시간', `${C.headStun.dur}초`]);
    if (key === 'slow') R.push(['이동 방해 시간', `${P.dur}초`], ['그동안 속도', `평소의 ${pct(P.spd)}`]);
  }
  if (A) R.push(['쏠 수 있는 횟수', `${A.max}번, 다시 쏘기까지 ${A.cool}초`]);
  return R;
}
export const baseName = (key, family) => (TIP[`${key}:${family}`] || {}).name || key;
export const baseLine = (key, family) => (TIP[`${key}:${family}`] || {}).line || BASE_INFO[key];

/** 화면에 하나만 만듦. C = SIM.C(전투 숫자), parts() = 부품 목록 */
export function ammoTip({ C, parts = () => [], color = () => '#7fe8ff' }) {
  if (window.AMMO_TIP) return window.AMMO_TIP;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: CSS }));
  const el = Object.assign(document.createElement('div'), { id: 'amTip' }); el.setAttribute('role', 'tooltip'); document.body.appendChild(el);
  let cur = '', tm = 0, off = 0, watch = 0;
  const hide = () => { clearTimeout(tm); clearTimeout(off); clearInterval(watch); off = 0; cur = ''; el.classList.remove('on'); };
  function html(tip) {
    const [mode, wn, key] = tip.split('|'); if (mode === 'part') { const p = PART_TIP[wn] && PART_TIP[wn](C); el.style.setProperty('--c', '#7fe8ff'); return p ? `<h5>${PARTN.of(wn)}${PARTN.on ? `<small>${PARTN.kind(wn)}</small>` : ''}</h5><p>${p.line}.</p><dl class="w">${p.rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''; }
    const w = C.weapons[wn], aim = mode !== 'base', fam = w ? w.kind : '', I = aim ? AMMO_INFO[key] : null, T = aim ? TIP[key] : TIP[`${key}:${fam}`] || TIP[key]; if (!T || aim && !I) return '';
    const bodies = parts().filter(p => p.part === 'body' && p.stats.정면_유효_mm).map(p => ({ name: p.name.replace(/ 바디$/, ''), mm: p.stats.정면_유효_mm })), rows = mode === 'sup' ? [] : aim ? aimRows(C, w, key) : baseRows(C, w, key, bodies);
    el.style.setProperty('--c', aim ? I.col : color(fam, key));
    return `<h5>${aim ? I.name : baseName(key, fam)}<small>${esc(w ? PARTN.of(wn) : '')}</small></h5><p>${aim ? I.good : baseLine(key, fam)}.</p>${rows.length ? `<dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}<dl class="w"><dt class="g">유리한 상대</dt><dd>${T.good}</dd><dt class="b">불리한 상대</dt><dd>${T.bad}</dd></dl>`;
  }
  /* 자리: 부품 칸·탄 고르기 판의 왼쪽 → 오른쪽 → 위 → 아래. 넷 다 좁으면 왼쪽 끝. 단추를 가리지 않는 곳을 먼저 고르고 화면 밖으로는 나가지 않음 */
  function place(t) {
    const z = document.body.currentCSSZoom || 1, W = document.documentElement.clientWidth / z, H = Math.min(innerHeight, document.documentElement.clientHeight) / z, q = r => ({ l: r.left / z, r: r.right / z, t: r.top / z, b: r.bottom / z }), ring = t.closest('#aim3') ? [...t.parentNode.querySelectorAll('.aimB')].map(e => e.getBoundingClientRect()) : null,
      a = q(ring ? { left: Math.min(...ring.map(r => r.left)), right: Math.max(...ring.map(r => r.right)) } : (t.closest('.g-side,#supGo') || t).getBoundingClientRect()), b = q(t.getBoundingClientRect()), w = el.offsetWidth, h = el.offsetHeight, g = 10;
    let x, y = (b.t + b.b - h) / 2; if (a.l - g - w >= 6) x = a.l - g - w; else if (a.r + g + w <= W - 6) x = a.r + g; else { x = (b.l + b.r - w) / 2; y = b.t - g - h >= 6 ? b.t - g - h : b.b + g; }
    if (inFight(t)) { const top = ring ? Math.min(...ring.map(r => r.top)) / z : b.t, low = ring ? Math.max(...ring.map(r => r.bottom)) / z : b.b; x = (a.l + a.r - w) / 2; y = top - g - h >= 6 ? top - g - h : low + g; }
    el.style.left = Math.max(6, Math.min(W - w - 6, x)) + 'px'; el.style.top = Math.max(6, Math.min(H - h - 6, y)) + 'px';
  }
  const inFight = t => !!t.closest('#b3d') && !t.closest('#b3pit,#b3end,#loot');   // 싸우는 동안에는 이름과 한 줄만 단추 위에 작게(윤호 2026-12-25 "너무 방해된다"). 숫자까지 다 적힌 말풍선은 조립·정비 화면에서
  function show(t) { const h = html(t.dataset.tip); if (!h) return hide(); clearTimeout(off); off = 0; cur = t.dataset.tip; el.innerHTML = h; el.classList.toggle('sm', inFight(t)); el.classList.add('on'); place(t); clearInterval(watch); if (inFight(t)) watch = setInterval(() => { if (!t.isConnected || !t.getClientRects().length) hide(); }, 80); }   // 탄을 쏘면 단추가 사라지는데 마우스가 가만있으면 창만 남아 싸움을 덮던 것
  const at = e => e.target.closest && e.target.closest('[data-tip]');
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const t = at(e); clearTimeout(tm); if (!t) { if (cur) hide(); return; } if (cur) { if (cur !== t.dataset.tip) show(t); } else tm = setTimeout(() => { if (t.isConnected) show(t); }, inFight(t) ? 450 : 120); });
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('pointerdown', e => { const t = at(e); if (e.pointerType !== 'mouse' || t && inFight(t)) hide(); }, true);
  document.addEventListener('click', e => { if (!e.isTrusted || e.pointerType === 'mouse' || !e.pointerType) return; const t = at(e); if (t && !t.closest('#b3d')) { show(t); off = setTimeout(hide, 6000); } }, true);   // 손가락: 조립 화면에서 누르면 뜨고, 다른 곳을 누르거나 6초가 지나면 사라짐. 전투 단추는 누르면 바로 쏘므로 띄우지 않음. 누르면 무기 목록을 다시 그려 스크롤·초점 이벤트가 나므로 그동안(off) 그 둘로는 지우지 않음
  document.addEventListener('scroll', () => { if (cur && !off) hide(); }, true); addEventListener('resize', hide);
  document.addEventListener('focusin', e => { const t = at(e); if (t && t.matches(':focus-visible')) show(t); }); document.addEventListener('focusout', () => { if (cur && !off) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  return window.AMMO_TIP = { show, hide, html };
}
