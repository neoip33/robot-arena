// 낡은 밤거리 겉 표면(2026-12-23): 2탄 200×120m 서울 전장의 건물에 입히는 때·얼룩·창 그림과 색.
// 기준은 밤 도심 그림: 회갈색 콘크리트와 벽돌, 창턱 아래로 흘러내린 물때, 어두운 창틀의 넓은 창, 빛은 간판과 몇몇 창에만.
// war-city.js 가 makeWarCity(THREE, K, { skin: NIGHT }) 로 받아 씀. skin 이 없으면(1탄) 예전 그림 그대로.
//   win      한 칸(3.2m) 안의 창 자리        styles  벽 여섯 가지      look  벽 재질에 곱하는 색
//   tint·cover  wet-night.js 가 도시·엄폐물 색에 곱하는 값
//   cap·sill·roof·tank  난간 윗면, 창턱, 옥상, 물탱크 밝기(1 = 원래)   broken·burnt  멀쩡한 벽에서 깨진 창·탄 창 비율
//   paint()  벽 무늬를 그리는 함수들        shade()  벽 전체에 걸친 큰 얼룩과 간판 빛(칸이 되풀이돼 보이지 않게)
const STYLES = [
  { base: '#77736a', trim: '#5f5b53', kind: 'plaster', dirt: '#1b1a16' }, { base: '#70503f', trim: '#54443a', kind: 'brick', dirt: '#17110e' }, { base: '#6a6d6c', trim: '#52555a', kind: 'conc', dirt: '#14171a' },
  { base: '#7a705f', trim: '#5d564a', kind: 'plaster', dirt: '#1c1810' }, { base: '#66463e', trim: '#4e3d38', kind: 'brick', dirt: '#150f0e' }, { base: '#5a6264', trim: '#464d50', kind: 'panel', dirt: '#10161a' },
];
const WIN0 = { x0: .09, x1: .91, y0: .27, y1: .77 };

// 스킨 값 brick [높이, 폭]: 벽돌 한 장 크기(192가 3.2m). 안 주면 13×33cm, 실제 벽돌·타일은 [4.8, 12] = 8×20cm
function paint(g, S, q, H) {
  const { line, spk, blot, crack } = H, WIN = (this && this.win) || WIN0, INK = '#0b0d10', W = { x: WIN.x0 * S, y: (1 - WIN.y1) * S, w: (WIN.x1 - WIN.x0) * S, h: (WIN.y1 - WIN.y0) * S }, u = S / 192;
  const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  // 흘러내린 물때: 위가 진하고 아래로 옅어지며 폭이 조금씩 좁아짐
  const run = (x, y, w, L, c, a) => { const gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(.35, rgba(c, a * .62)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w * (.62 + q() * .2), y + L); g.lineTo(x + w * (.2 + q() * .15), y + L); g.fill(); };
  const wall = st => { g.fillStyle = st.base; g.fillRect(0, 0, S, S);
    if (st.kind === 'brick') { const [bh, bw] = ((this && this.brick) || [8, 20]).map(v => v * u); for (let y = 0, r = 0; y < S; y += bh, r++) for (let x = (r % 2) * -bw / 2; x < S; x += bw) { g.fillStyle = q() < .5 ? `rgba(0,0,0,${q() * .16})` : `rgba(255,214,180,${q() * .09})`; g.fillRect(x, y, bw, bh); g.fillStyle = 'rgba(16,12,10,.2)'; g.fillRect(x, y, bw, u); g.fillRect(x, y, u, bh); } }
    else if (st.kind === 'panel') for (const x of [0, S / 2]) line([[x, 0], [x, S]], 1.6 * u, 'rgba(8,10,12,.4)');
    // 넓은 물 얼룩과 빛바랜 자리
    for (let i = 0; i < 7; i++) { g.save(); g.scale(1, 1.5); blot(q() * S, q() * S / 1.5, (22 + q() * 44) * u, q() < .68 ? st.dirt : '#b9b2a2', .05 + q() * .1); g.restore(); }
    spk(500, '#000', .09, 2 * u); spk(200, '#fff', .05, 2 * u);
    // 층 띠: 벽보다 어두운 얇은 턱과 그 아래 그늘. 턱에서 때가 흘러내림
    g.fillStyle = st.trim; g.fillRect(0, 0, S, 9 * u); g.fillStyle = 'rgba(255,250,235,.09)'; g.fillRect(0, 0, S, 2 * u); g.fillStyle = 'rgba(6,7,8,.55)'; g.fillRect(0, 9 * u, S, 2.4 * u); const gr = g.createLinearGradient(0, 11 * u, 0, 40 * u); gr.addColorStop(0, rgba(st.dirt, .5)); gr.addColorStop(1, rgba(st.dirt, 0)); g.fillStyle = gr; g.fillRect(0, 11 * u, S, 29 * u);
    for (let i = 0; i < 13; i++) run(q() * S, 10 * u, (2 + q() * q() * 16) * u, (36 + q() * 140) * u, st.dirt, .24 + q() * .36);
    for (let i = 0; i < 2; i++) if (q() < .5) run(q() * S, 12 * u, (2 + q() * 3) * u, (40 + q() * 70) * u, '#5a3320', .34);   // 녹물
    // 칠이 벗겨진 자리
    for (let i = 0; i < 2; i++) if (q() < .4) { const x = q() * S, y = (30 + q() * 150) * u; g.fillStyle = st.kind === 'brick' ? 'rgba(150,138,124,.16)' : 'rgba(38,36,34,.2)'; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, r = (4 + q() * 11) * u; g.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r); } g.fill(); } };
  const frame = st => { const b = 5 * u; g.fillStyle = 'rgba(5,6,8,.5)'; g.fillRect(W.x - b, W.y + W.h + 7 * u, W.w + b * 2, 7 * u); g.fillStyle = '#1d2023'; g.fillRect(W.x - b, W.y - b, W.w + b * 2, W.h + b * 2); g.fillStyle = st.trim; g.fillRect(W.x - 9 * u, W.y + W.h + 2 * u, W.w + 18 * u, 6 * u); g.fillStyle = 'rgba(255,250,235,.12)'; g.fillRect(W.x - 9 * u, W.y + W.h + 2 * u, W.w + 18 * u, 1.6 * u);
    // 창턱 양 끝에서 흘러내린 때(가장 눈에 띄는 얼룩)
    for (const [x, w] of [[W.x - 6 * u, 9], [W.x + W.w - 6 * u, 10], [W.x + W.w * (.2 + q() * .6), 7], [W.x + W.w * q(), 14]]) run(x, W.y + W.h + 8 * u, w * u, S - W.y - W.h, st.dirt, .62); };
  const clipWin = f => { g.save(); g.beginPath(); g.rect(W.x, W.y, W.w, W.h); g.clip(); f(); g.restore(); };
  const bars = (c = '#14181c') => { g.fillStyle = c; for (const k of [.25, .5, .75]) g.fillRect(W.x + W.w * k - 2 * u, W.y, 4 * u, W.h); g.fillRect(W.x, W.y + W.h * .3 - 1.5 * u, W.w, 3 * u); g.strokeStyle = c; g.lineWidth = 6 * u; g.strokeRect(W.x + u, W.y + u, W.w - 2 * u, W.h - 2 * u); };
  const pane = (k, f) => f(W.x + W.w * k / 4, W.w / 4);
  // 불 꺼진 창 세 가지: 하늘이 옅게 비침 / 블라인드 / 커튼과 쌓인 짐
  const glassDark = (v = 0) => clipWin(() => { for (let k = 0; k < 4; k++) pane(k, (x, w) => { const gr = g.createLinearGradient(0, W.y, 0, W.y + W.h), t = .75 + q() * .5; gr.addColorStop(0, `rgb(${44 * t},${56 * t},${64 * t})`); gr.addColorStop(.45, `rgb(${26 * t},${34 * t},${40 * t})`); gr.addColorStop(1, '#0f1316'); g.fillStyle = gr; g.fillRect(x, W.y, w, W.h);
      if (v === 1 && k !== 2) for (let y = 0; y < W.h * (.5 + q() * .4); y += 5 * u) { g.fillStyle = 'rgba(120,118,104,.3)'; g.fillRect(x, W.y + y, w, 2.6 * u); } if (v === 2 && k % 3 === 0) { g.fillStyle = 'rgba(98,84,66,.5)'; g.fillRect(x, W.y, w * .8, W.h); g.fillStyle = 'rgba(20,16,12,.4)'; for (let i = 0; i < 4; i++) g.fillRect(x + w * .2 * i, W.y, 2 * u, W.h); } });
    if (v === 2) { g.fillStyle = '#1b1712'; g.fillRect(W.x + W.w * .3, W.y + W.h * .66, W.w * .34, W.h); } g.fillStyle = 'rgba(170,195,205,.09)'; g.beginPath(); g.moveTo(W.x + W.w * .28, W.y); g.lineTo(W.x + W.w * .46, W.y); g.lineTo(W.x + W.w * .2, W.y + W.h); g.lineTo(W.x + W.w * .02, W.y + W.h); g.fill(); bars(); blot(W.x + W.w * q(), W.y + W.h, 40 * u, '#0c0b09', .5); });
  // 불 켜진 창: 새하얀 노랑이 아니라 탁한 등불색. 칸마다 밝기가 다르고 가구 그림자가 비침
  const glassLit = v => clipWin(() => { const C = [[[214, 178, 104], [136, 98, 48]], [[206, 188, 134], [142, 116, 66]], [[186, 142, 78], [96, 62, 30]]][v]; for (let k = 0; k < 4; k++) pane(k, (x, w) => { const t = (v === 2 && k === 1) || (v === 0 && k === 3) ? .3 : .78 + q() * .3, gr = g.createLinearGradient(0, W.y, 0, W.y + W.h); C.forEach((c, i) => gr.addColorStop(i, `rgb(${c.map(n => Math.round(n * t))})`)); g.fillStyle = gr; g.fillRect(x, W.y, w, W.h); if (v === 1 && k < 2) for (let y = 0; y < W.h * .5; y += 5 * u) { g.fillStyle = 'rgba(70,48,22,.4)'; g.fillRect(x, W.y + y, w, 2.4 * u); } });
    g.fillStyle = 'rgba(38,24,12,.62)'; g.fillRect(W.x + W.w * (.12 + v * .2), W.y + W.h * .62, W.w * .24, W.h * .4); g.fillRect(W.x + W.w * .7, W.y + W.h * .46, W.w * .07, W.h * .6); bars('#1a1713'); });
  const broken = () => clipWin(() => { g.fillStyle = '#07080a'; g.fillRect(W.x, W.y, W.w, W.h); g.fillStyle = '#14130f'; g.fillRect(W.x + W.w * .1, W.y + W.h * .42, W.w * .5, W.h); const sh = (x, y, dx, dy) => { g.fillStyle = `rgba(${84 + q() * 36},${100 + q() * 34},${108 + q() * 30},.5)`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y); g.lineTo(x + dx * q(), y + dy); g.fill(); };
    for (let i = 0; i < 10; i++) { sh(W.x + q() * W.w, W.y, (8 + q() * 16) * u, (8 + q() * 26) * u); sh(W.x + q() * W.w, W.y + W.h, (8 + q() * 16) * u, (-8 - q() * 20) * u); } g.fillStyle = '#14181c'; for (const k of [.25, .75]) g.fillRect(W.x + W.w * k, W.y, 4 * u, W.h * (.4 + q() * .6)); g.strokeStyle = '#14181c'; g.lineWidth = 6 * u; g.strokeRect(W.x + u, W.y + u, W.w - 2 * u, W.h - 2 * u); });
  // 창 없는 상처 난 벽: 금, 드문 탄흔, 미장이 떨어져 벽돌이 드러난 자리
  const scarred = (st, bullet) => { for (let k = 0; k < 3; k++) crack(q() * S, (30 + q() * 60) * u, q() * 6, 14, 2); for (let k = 0; k < 8; k++) bullet((40 + q() * 120) * u, (50 + q() * 110) * u, (1.4 + q() * 2) * u); g.save(); g.beginPath(); for (let k = 0; k < 13; k++) { const a = k / 13 * 6.28, r = (20 + q() * 26) * u; g.lineTo(118 * u + Math.cos(a) * r * 1.3, 126 * u + Math.sin(a) * r * .8); } g.closePath(); g.save(); g.clip(); g.fillStyle = '#4c3a31'; g.fillRect(0, 0, S, S); for (let y = 0, k = 0; y < S; y += 8 * u, k++) for (let x = (k % 2) * -10 * u; x < S; x += 20 * u) { g.fillStyle = `rgba(${q() < .5 ? '0,0,0' : '200,150,120'},${q() * .2})`; g.fillRect(x + u, y + u, 18 * u, 6 * u); } g.restore(); g.strokeStyle = 'rgba(10,10,10,.6)'; g.lineWidth = 2 * u; g.stroke(); g.restore(); };
  // 불 켜진 가게 앞 세 가지: 진열장 / 식당(커튼과 식탁) / 문 하나와 반쯤 내린 셔터. 유리에 때가 끼고 아래가 어두움
  const shopLit = v => { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); const x = 16 * u, y = 46 * u, w = S - 32 * u, h = S - 60 * u, C = [['#d9b878', '#6e4a24'], ['#c98f58', '#54301a'], ['#b9b48e', '#4c4a36']][v], gr = g.createLinearGradient(0, y, 0, S); gr.addColorStop(0, C[0]); gr.addColorStop(1, C[1]); g.fillStyle = gr; g.fillRect(x, y, w, h); const D = (a, b, c, d, k = .62) => { g.fillStyle = `rgba(30,18,10,${k})`; g.fillRect(x + a * w, y + b * h, c * w, d * h); };
    if (v === 0) { for (const b of [.3, .56, .82]) { D(.05, b, .4, .025); for (let a = .06; a < .43; a += .035 + q() * .03) D(a, b - .05 - q() * .09, .022, .15, .3 + q() * .4); } D(.62, .5, .3, .5, .5); } if (v === 1) { for (let a = 0; a < 1; a += .125) D(a, 0, .11, .2 + q() * .06, .5); D(.08, .68, .3, .04); D(.2, .7, .05, .3); D(.62, .68, .3, .04); D(.75, .7, .05, .3); D(.7, .42, .1, .28, .55); } if (v === 2) { g.fillStyle = '#23262a'; g.fillRect(x, y, w * .56, h); for (let b = 0; b < h; b += 7 * u) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x, y + b, w * .56, 1.4 * u); } D(.7, .3, .2, .7, .35); }
    g.fillStyle = '#15181b'; for (const k of [0, .5, 1]) g.fillRect(x + w * k - 3.5 * u, y, 7 * u, h); g.fillRect(x, y - 2 * u, w, 5 * u); g.fillRect(x, y + h * .22, w, 3 * u); for (let i = 0; i < 7; i++) run(x + q() * w, y, (4 + q() * 12) * u, h * (.4 + q() * .6), '#14100b', .3); blot(x + w * q(), S - 16 * u, 60 * u, '#0c0906', .45); };
  // 옥상: 방수 칠이 벗겨지고 물이 고인 자국
  const roof = () => { g.fillStyle = '#4b4e4c'; g.fillRect(0, 0, S, S); spk(900, '#000', .16, 2 * u); for (let i = 0; i < 9; i++) blot(q() * S, q() * S, (18 + q() * 40) * u, q() < .7 ? '#15181a' : '#6e6d63', .26); crack(30 * u, 20 * u, .9, 16, 1.6); line([[0, S / 2], [S, S / 2]], 1.6 * u, 'rgba(8,10,12,.45)'); };
  return { W, wall, frame, glassDark, glassLit, broken, roof, scarred, shopLit };
}

// 벽 전체 얼룩: 꼭짓점마다 곱하는 색. 칸 무늬가 되풀이돼도 건물마다·자리마다 달라 보이게 함
const n2 = (x, y, s) => { const h = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + s * 17.3) * 43758.5; return v - Math.floor(v); }, i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, a = f * f * (3 - 2 * f), b = k * k * (3 - 2 * k); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
function shade(p, H, seed) { const s = p[0] + p[2] * 1.3, blob = .66 + .5 * n2(s / 5.5, p[1] / 6, seed), top = p[1] < H + .05 ? 1 - .34 * Math.max(0, 1 - (H - p[1]) / 3.4) * n2(s / 2.6, 3, seed + 5) : 1, low = .55 + .45 * Math.min(1, p[1] / 5); return blob * top * low; }

export const NIGHT = { key: 'night', cell: 256, win: WIN0, styles: STYLES, look: [.7, .69, .68], tint: [.375, .366, .361], cover: [.6, .56, .5], cap: .34, sill: .48, roof: .72, roofKit: .6, tank: .46, ac: .62, awn: .62, shopLit: .82, broken: .1, burnt: .96, neon: 1.5, litWin: .13, paint, shade };

// 유리 고층(2026-12-25, 청계천·서울역 전장): 통유리 벽 세 가지(푸른 회색·청록·구릿빛)와 벽돌·미장 세 가지.
//   glass = 통유리 벽 번호. war-city.js 가 이 번호의 벽은 창을 파지 않고 한 장으로 그림(높아도 가벼움)
//   쓰는 법: 장소 파일(seoul-real/places.js)의 skin 에 넣고, 층수가 많은 건물의 style 을 glass 번호로
const GLASS_STYLES = [
  { base: '#33424d', trim: '#59646b', kind: 'glass', dirt: '#12171b', pane: [[74, 96, 112], [30, 42, 52]], rib: '#6d767b' }, STYLES[1], { base: '#2b4245', trim: '#4f5d5c', kind: 'glass', dirt: '#101614', pane: [[66, 100, 104], [22, 40, 44]], rib: '#262d30' },
  STYLES[3], STYLES[4], { base: '#463c33', trim: '#6b5f52', kind: 'glass', dirt: '#17120e', pane: [[112, 92, 72], [44, 36, 30]], rib: '#80715f' },
];
function paintGlass(g, S, q, H) {
  const B = paint(g, S, q, H), u = S / 192, { line, crack, blot, spk } = H; let st = null; const is = () => st && st.kind === 'glass', N = 3, SP = .24;   // 한 층 = 위 유리 + 아래 띠판(SP), 가로 N칸
  const P = (k, f) => f(S * k / N, 0, S / N, S * (1 - SP)), dark = t => { P(t, (x, y, w, h) => { g.fillStyle = '#07090b'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(70,62,52,.55)'; g.fillRect(x, y + h * .06, w, 4 * u); g.fillStyle = 'rgba(40,36,32,.8)'; g.fillRect(x + w * .2, y + h * .62, w * .5, h * .38); for (let i = 0; i < 6; i++) { const X = x + q() * w, up = q() < .5, L = (10 + q() * 26) * u; g.fillStyle = 'rgba(120,140,150,.5)'; g.beginPath(); g.moveTo(X, up ? y : y + h); g.lineTo(X + 14 * u, up ? y : y + h); g.lineTo(X + 14 * u * q(), up ? y + L : y + h - L); g.fill(); } }); };
  const ribs = () => { for (let k = 0; k <= N; k++) { const x = S * k / N; g.fillStyle = st.rib; g.fillRect(x - 2.4 * u, 0, 4.8 * u, S); g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 2.4 * u, 0, 1.6 * u, S); } for (const y of [0, S * (1 - SP), S]) { g.fillStyle = st.rib; g.fillRect(0, y - 2.6 * u, S, 5.2 * u); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y + 2.6 * u, S, 2 * u); } };
  const wall = s => { st = s; if (!is()) return B.wall(s); g.fillStyle = s.base; g.fillRect(0, 0, S, S); const [a, b] = s.pane;
    for (let k = 0; k < N; k++) P(k, (x, y, w, h) => { const t = .72 + q() * .55, gr = g.createLinearGradient(x, y, x + w * .5, y + h); gr.addColorStop(0, `rgb(${a.map(v => v * t | 0)})`); gr.addColorStop(.55, `rgb(${a.map((v, i) => (v + b[i]) / 2 * t | 0)})`); gr.addColorStop(1, `rgb(${b.map(v => v * t | 0)})`); g.fillStyle = gr; g.fillRect(x, y, w, h); if (q() < .4) { g.fillStyle = 'rgba(200,215,220,.10)'; g.beginPath(); g.moveTo(x + w * .3, y); g.lineTo(x + w * .62, y); g.lineTo(x + w * .3, y + h); g.lineTo(x, y + h); g.fill(); } if (q() < .35) { g.fillStyle = 'rgba(150,140,118,.22)'; g.fillRect(x, y, w, h * (.2 + q() * .4)); } });
    g.fillStyle = s.trim; g.globalAlpha = .55; g.fillRect(0, S * (1 - SP), S, S * SP); g.globalAlpha = 1; for (let i = 0; i < 5; i++) blot(q() * S, q() * S, (20 + q() * 40) * u, s.dirt, .12 + q() * .14); spk(200, '#000', .1, 2 * u); ribs(); };
  const glassDark = v => { if (!is()) return B.glassDark(v); if (v === 2) dark(q() * N | 0); if (v) crack(q() * S, S * .2, q() * 6, 5, 1.2); ribs(); };
  const broken = () => { if (!is()) return B.broken(); const s = q() * N | 0; for (let k = 0; k < N; k++) if (k !== s) dark(k); g.fillStyle = 'rgba(8,8,9,.35)'; g.fillRect(0, S * (1 - SP), S, S * SP); ribs(); for (let i = 0; i < 3; i++) { const x = q() * S; line([[x, 0], [x + (q() - .5) * 30 * u, (30 + q() * 60) * u]], 2.4 * u, '#2a2d30'); } };
  const scarred = (s, bullet) => { if (!is()) return B.scarred(s, bullet); dark(q() * N | 0); for (let k = 0; k < 7; k++) bullet(q() * S, q() * S, (1.4 + q() * 2) * u); for (let k = 0; k < 2; k++) crack(q() * S, q() * S * .6, q() * 6, 9, 1.4); ribs(); };
  return { ...B, wall, frame: s => { if (s.kind !== 'glass') B.frame(s); }, glassDark, broken, scarred };
}
export const GLASS = { key: 'glass', styles: GLASS_STYLES, glass: [0, 2, 5], paint: paintGlass };
