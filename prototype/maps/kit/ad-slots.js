// 광고 칸 그리기: ads/ads.js 의 광고를 간판 그림 한 장(map-kit atlas)이나 다른 화판에 그려 줌. 고칠 때는 ads/ads.js 만.
//   const A = await loadAds()          그림 파일을 미리 읽음(전장을 짓기 전). ADS.on 이 false 면 null
//   A.pick(n)                          n 번째 자리에 걸 광고(같은 n 이면 늘 같은 광고)
//   A.draw(g, W, H, 광고, 칸, 모습)    칸 = wide | tall | board, 모습 = on(불 켜짐) | off(꺼짐) | day(낮, 칠만 보임)
//   A.slot(광고, 칸, 모습)             map-kit K.sign 에 넘길 [글자 자리, 바탕, 글자색, 설정]
import { ADS } from '../ads/ads.js';
export const AD_PX = { wide: [224, 66], tall: [64, 224], board: [256, 144] };
const FONT = '"Noto Sans KR", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

const MARK = {   // 표시 그림: 가운데 (0,0), 반지름 1
  bowl: g => { g.beginPath(); g.arc(0, 0, .9, 0, Math.PI); g.fill(); g.fillRect(-.45, .8, .9, .18); for (const x of [-.4, 0, .4]) { g.beginPath(); g.moveTo(x, -.2); g.quadraticCurveTo(x + .3, -.5, x, -.9); g.stroke(); } },
  nut: g => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * 1.0472) * .95, Math.sin(i * 1.0472) * .95); g.closePath(); g.arc(0, 0, .42, 0, 6.3, true); g.fill('evenodd'); },
  moon: g => { g.beginPath(); g.arc(0, 0, .9, .6, 5.1); g.quadraticCurveTo(-.35, -.1, .74, .5); g.fill(); },
  plus: g => { g.fillRect(-.3, -.9, .6, 1.8); g.fillRect(-.9, -.3, 1.8, .6); },
  note: g => { g.beginPath(); g.ellipse(-.4, .6, .4, .3, -.3, 0, 6.3); g.fill(); g.fillRect(-.12, -.9, .16, 1.5); g.beginPath(); g.moveTo(.04, -.9); g.quadraticCurveTo(.8, -.5, .5, .2); g.quadraticCurveTo(.5, -.25, .04, -.3); g.fill(); },
  star: g => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.5708, r = i % 2 ? .4 : 1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); },
  drop: g => { g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(.3, -.4, .75, 0, .7, .4); g.arc(0, .35, .7, 0, Math.PI); g.bezierCurveTo(-.7, 0, -.3, -.4, 0, -1); g.fill(); },
  flame: g => { g.beginPath(); g.moveTo(.1, -1); g.bezierCurveTo(.2, -.4, .9, -.1, .7, .5); g.bezierCurveTo(.5, 1.1, -.6, 1.1, -.7, .4); g.bezierCurveTo(-.75, 0, -.4, -.1, -.35, -.5); g.bezierCurveTo(-.1, -.3, .1, -.6, .1, -1); g.fill(); },
  wave: g => { for (const y of [-.45, .05, .55]) { g.beginPath(); g.moveTo(-.95, y); g.bezierCurveTo(-.5, y - .55, -.35, y + .5, 0, y); g.bezierCurveTo(.35, y - .5, .5, y + .55, .95, y); g.stroke(); } },
  leaf: g => { g.beginPath(); g.arc(0, -.25, .72, 0, 6.3); g.fill(); g.fillRect(-.1, .3, .2, .7); },
};
const mark = (g, k, x, y, r, c) => { if (!MARK[k]) return; g.save(); g.translate(x, y); g.scale(r, r); g.fillStyle = g.strokeStyle = c; g.lineWidth = .2; g.lineCap = 'round'; MARK[k](g); g.restore(); };
const fit = (g, t, x, y, w, px) => { g.font = `900 ${px}px ${FONT}`; const m = g.measureText(t).width; if (m > w) g.font = `900 ${Math.floor(px * w / m)}px ${FONT}`; g.fillText(t, x, y); };

const lum = (r, g, b) => (r * .3 + g * .59 + b * .11) / 255, hexLum = h => { const n = parseInt(h.slice(1), 16); return lum(n >> 16, n >> 8 & 255, n & 255); };

export async function loadAds(cfg = ADS) {
  if (!cfg || !cfg.on) return null; const list = cfg.brands.filter(b => (b.weight ?? 1) > 0); if (!list.length) return null;
  const pics = new Map(), base = new URL('../ads/', import.meta.url);
  await Promise.all(list.flatMap(b => Object.entries(b.img || {}).map(([kind, file]) => new Promise(ok => { const im = new Image(), end = () => { clearTimeout(t); ok(); }, t = setTimeout(ok, 6000); im.onload = () => { pics.set(b.id + kind, im); const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 1, 1); im.lum = lum(...x.getImageData(0, 0, 1, 1).data); end(); }; im.onerror = () => { console.warn('광고 그림을 못 읽음:', file); end(); }; im.src = new URL(file, base).href; }))));
  const bag = list.flatMap(b => Array(Math.max(1, Math.round((b.weight ?? 1) * 2))).fill(b));
  const pick = n => bag[Math.abs(Math.imul(n | 0, 2654435761) >>> 7) % bag.length];

  function draw(g, W, H, b, kind, mode) {
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip(); const im = pics.get(b.id + kind), u = Math.min(W, H);
    if (im) g.drawImage(im, 0, 0, W, H);
    else { g.fillStyle = b.bg; g.fillRect(0, 0, W, H); g.fillStyle = b.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (kind === 'wide') { mark(g, b.mark, H * .55, H * .5, H * .27, b.fg); g.fillStyle = b.fg; fit(g, b.name, (W + H * .85) / 2, H * .54, W - H * 1.25, Math.round(H * .56)); }
      else if (kind === 'tall') { const ch = [...(b.tall || b.name).replace(/\s/g, '')], top = W * 1.05, st = (H - top - W * .1) / ch.length, px = Math.floor(Math.min(W * .78, st * .92)); mark(g, b.mark, W / 2, W * .56, W * .27, b.fg); g.fillStyle = b.fg; g.font = `900 ${px}px ${FONT}`; ch.forEach((c, i) => g.fillText(c, W / 2, top + (i + .52) * st)); }
      else { g.globalAlpha = .16; mark(g, b.mark, W * .82, H * .46, H * .52, b.fg); g.globalAlpha = 1; mark(g, b.mark, W * .13, H * .28, H * .13, b.fg); g.fillStyle = b.fg; fit(g, b.name, W / 2, H * .54, W * .86, Math.round(H * .34)); if (b.sub) { g.globalAlpha = .78; g.fillRect(0, H * .78, W, H * .22); g.globalAlpha = 1; g.fillStyle = b.bg; fit(g, b.sub, W / 2, H * .895, W * .86, Math.round(H * .13)); } } }
    g.strokeStyle = 'rgba(8,9,12,.55)'; g.lineWidth = Math.max(2, u * .04); g.strokeRect(0, 0, W, H);
    // 전쟁터라 모두 낡음: 흘러내린 때와 긁힌 자국
    if (mode !== 'on') { let s = b.id.length * 97 + W; const q = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) { const x = q() * W, w = 2 + q() * W * .05, L = H * (.3 + q() * .7), k = g.createLinearGradient(0, 0, 0, L); k.addColorStop(0, 'rgba(24,20,14,.42)'); k.addColorStop(1, 'rgba(24,20,14,0)'); g.fillStyle = k; g.fillRect(x, 0, w, L); } g.fillStyle = 'rgba(40,36,30,.5)'; for (let i = 0; i < 7; i++) g.fillRect(q() * W, q() * H, 2 + q() * 9, 1 + q() * 3); }
    if (mode === 'on') { const v = im ? im.lum : hexLum(b.bg); if (v > .45) { g.fillStyle = `rgba(16,18,22,${Math.min(.52, (v - .45) * 1.15)})`; g.fillRect(0, 0, W, H); } }   // 흰 바탕은 빛 번짐에 글자가 묻히므로 어둡게 눌러 줌
    if (mode === 'off') { g.fillStyle = 'rgba(10,12,16,.72)'; g.fillRect(0, 0, W, H); } else if (mode === 'day') { g.fillStyle = 'rgba(20,20,20,.2)'; g.fillRect(0, 0, W, H); }
    g.restore();
  }
  const slot = (b, kind, mode) => { const [w, h] = AD_PX[kind]; return ['광고:' + b.id + ':' + kind + ':' + mode, b.bg, b.fg, { w, h, paint: (g, W, H) => draw(g, W, H, b, kind, mode) }]; };
  return { list, amount: cfg.amount, pick, draw, slot };
}
