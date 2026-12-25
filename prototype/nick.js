/* 기체 이름 짓기(3탄, 2026-12-25 윤호 "여기도 내가 이름 지을 수 있게 바꿔").
   지은 이름은 편성(S.team)과 따로 저장 값의 S.nicks[0~2]에 둠: 부품을 바꾸거나 노획품을 떼어 처음 편성으로 돌아가도 이름은 그대로.
   이름이 없으면(예전 저장 포함) 빈 글자이고, 화면마다 하던 대로 자동 이름이나 'N호'로 나옴.
   화면 여러 곳이 글자를 태그 자리(innerHTML)에 넣으므로, 태그로 읽히는 글자는 여기서 모양이 같은 전각 글자로 바꿔 둠. 이름은 꼭 nickOf·callOf로 읽을 것 */
export const NICK_MAX = 12;
const SAME = { '<': '＜', '>': '＞', '&': '＆', '"': '”', "'": '’', '`': '‘' };
export const cleanNick = v => typeof v !== 'string' ? '' : [...v.normalize('NFC').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, '').replace(/[\s\u0000-\u001f\u007f-\u009f]+/g, ' ').replace(/[<>&"'`]/g, c => SAME[c]).trim()].slice(0, NICK_MAX).join('').trim();
/** 지은 이름('' = 없음) */
export const nickOf = (S, i) => cleanNick(S && Array.isArray(S.nicks) ? S.nicks[i] : '');
/** 부르는 이름: 지은 이름, 없으면 'N호' */
export const callOf = (S, i) => nickOf(S, i) || `${i + 1}호`;
export const setNick = (S, i, v) => { S.nicks = [0, 1, 2].map(k => k === i ? cleanNick(v) : nickOf(S, k)); };

export const NICK_CSS = `
body.slice .g-top .tabs{position:relative}body.slice .g-top .tabs button.nk{position:relative;padding:0 9px}
.nk .m{flex:1;min-width:0}.nk .m b{overflow:hidden;text-overflow:ellipsis}.nk .r2{display:flex;align-items:center;gap:6px;height:16px}.g-top .tabs .r2 .n{font-size:12px;color:#7fe8ff}.nk .r2 .s{margin-left:auto}.nk svg{flex:none;width:13px;height:13px;margin-left:2px;fill:none;stroke:#7fe8ff;stroke-width:2;stroke-linejoin:round}.nk .r2 .s+svg{margin-left:0}
.nk.on .m b{text-decoration:underline dotted rgba(127,232,255,.55);text-underline-offset:3px}.nk.on:hover .m b{color:#7fe8ff}
#gNick{position:absolute;z-index:3;box-sizing:border-box;margin:0;padding:0 9px;border:1px solid #7fe8ff;border-radius:6px;outline:0;background:#0d1b29;color:#fff;font:600 16px 'IBM Plex Sans KR',sans-serif;letter-spacing:-.02em;box-shadow:0 0 0 3px rgba(127,232,255,.22);user-select:text;-webkit-user-select:text}#gNick::placeholder{color:#6f8598;font-weight:400}`;
export const PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>';

/** 기체 칸 b 위에 입력 칸을 겹쳐 띄움. Enter·바깥 누르기 = 저장, Esc = 그만두기. 글자 16px 아래면 아이폰이 화면을 확대하므로 줄이지 말 것 */
let live = null;
export const nickBusy = () => !!live;
export function editNick(b, { value, auto, n, done }) {
  if (live) live(true);
  const e = document.createElement('input'); e.id = 'gNick'; e.type = 'text'; e.maxLength = NICK_MAX * 2; e.value = value; e.placeholder = auto; e.autocomplete = 'off'; e.spellcheck = false; e.enterKeyHint = 'done'; e.setAttribute('aria-label', `${n}호 이름, ${NICK_MAX}자까지`);
  e.style.cssText = `left:${b.offsetLeft}px;top:${b.offsetTop}px;width:${b.offsetWidth}px;height:${b.offsetHeight}px`; b.parentNode.appendChild(e);
  let mix = false, want = false;   // mix = 한글을 조합하는 중. 그때 자르면 글자가 깨지므로 다 만든 뒤에 자름
  const cut = () => { const a = [...e.value]; if (a.length > NICK_MAX) e.value = a.slice(0, NICK_MAX).join(''); };
  const end = ok => { if (live !== end) return; live = null; removeEventListener('pointerdown', out, true); const v = e.value; e.remove(); scrollTo(0, 0); done(ok ? cleanNick(v) : null); };   // 터치 자판이 밀어 올린 화면을 제자리로
  const out = ev => { if (ev.target !== e) end(true); }; addEventListener('pointerdown', out, true);   // 기체 화면은 터치를 직접 받아 초점이 안 옮겨 가므로 바깥 누름을 따로 봄
  live = end;
  e.addEventListener('compositionstart', () => { mix = true; }); e.addEventListener('compositionend', () => { mix = false; cut(); if (want) setTimeout(() => end(true)); });
  e.addEventListener('input', ev => { if (!mix && !ev.isComposing) cut(); });
  for (const k of ['keydown', 'keyup', 'keypress']) e.addEventListener(k, ev => { ev.stopPropagation(); if (k !== 'keydown') return; if (ev.key === 'Enter') { if (mix || ev.isComposing) want = true; else { ev.preventDefault(); end(true); } } else if (ev.key === 'Escape' && !mix) { ev.preventDefault(); end(false); } });
  e.addEventListener('blur', () => end(true)); e.focus({ preventScroll: true }); e.select();
}
