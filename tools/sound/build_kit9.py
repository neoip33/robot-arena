"""9단계(2026-12-25, 윤호 "승리했을 때 사운드가 너무 오락실 게임같아"): 전투가 끝난 뒤의 소리.
효과음 win_settle(이긴 순간: 강철이 울리고 김이 빠짐), supply_latch(보급 고름: 잠금쇠), round_arm·round_go(라운드 시작)
음악 win_embers(승리 4초대), lose_embers(시험장 패배), after_embers(보급 고르기, 반복 32초)
선율은 우리 주제 동기(레-파-도 … 라)의 앞부분. 진 쪽은 끝 음이 반음 어긋남(라→솔#).
악기는 Freesound CC0 녹음(sgossner의 VSCO 2 CE)을 받아서 연주하고, 강철 울림·김·바람은 코드로 만듦.
쓰기: python3 tools/sound/build_kit9.py [이름 ...] → sfx, music, manifest.json. 그다음 python3 tools/sound/sound_map.py"""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_kit7 import *
import build_kit7 as K7
from scipy.signal import fftconvolve, butter, sosfilt
K7.rng = np.random.default_rng(9); K7.REG.clear(); rng = K7.rng
CACHE = os.environ.get('SND_CACHE', '/tmp/dl/fs')
# 악기: 실제 음 높이(MIDI) → Freesound 번호. brass만 세게 분 호른(작은 스피커에서도 들리는 거친 배음), 나머지는 여리게
INST = {
 'brass': {43: 373267, 50: 373269, 53: 373266, 57: 373261, 60: 373268},
 'horn': {39: 373256, 43: 373259, 46: 373252, 53: 373258, 57: 373253, 60: 373268},
 'tbn': {34: 374013, 39: 374018, 41: 374021, 46: 374014, 50: 374020, 53: 374022, 60: 374017},
 'tuba': {34: 374258, 39: 374261, 41: 374263, 46: 374259, 50: 374262},
 'cello': {43: 372826, 50: 372819, 53: 372824, 57: 372814, 60: 372818, 64: 372823, 67: 372827},
 'bass': {31: 373140, 34: 373128, 38: 373133, 45: 373129},
 'viola': {50: 374444, 55: 374450, 59: 374440, 62: 374445, 65: 374449, 69: 374439, 72: 374443},
}
HIT = {'drum': 373390, 'gong': 373433}
def get(i):
    p = f'{CACHE}/{i}.ogg'
    if not os.path.exists(p) or os.path.getsize(p) < 500:
        os.makedirs(CACHE, exist_ok=True); subprocess.run(['curl', '-sf', '--retry', '3', '-m', '60', '-o', p, f'https://cdn.freesound.org/previews/{i // 1000}/{i}_2475994-hq.ogg'], check=True)
    return p
_c = {}
def smp(i):
    if i not in _c:
        x = load(get(i)); e = np.sqrt(np.convolve(x ** 2, np.ones(441) / 441, 'same')); on = int(np.argmax(e > .06 * e.max())); x = x[max(0, on - 200):]
        k = int(.25 * SR); _c[i] = x / (np.sqrt((x[k:k + SR] ** 2).mean()) + 1e-6)   # 소리 크기를 서로 맞춤
    return _c[i]
def note(inst, m, d, a=.05, r=.3, det=0.0):
    """녹음 하나를 m 높이로 옮겨 d초 연주. 녹음이 짧으면 가운데를 부드럽게 이어 늘림"""
    b = min(INST[inst], key=lambda k: abs(k - m)); x = pitch(smp(INST[inst][b]), 2 ** ((m + det - b) / 12)); L = int((d + r * 4) * SR)
    while len(x) < L:
        s0, xf = int(.5 * SR), int(.5 * SR); body = x[s0:max(s0 + 2 * xf, len(x) - int(.6 * SR))]; w = np.linspace(0, np.pi / 2, xf); end = s0 + len(body); x = np.concatenate([x[:end - xf], x[end - xf:end] * np.cos(w) + body[:xf] * np.sin(w), body[xf:]])
    t = np.arange(L) / SR; return x[:L] * np.minimum(1, t / a) ** 1.3 * np.where(t < d, 1, np.exp(-(t - d) / r))
class Mix:
    def __init__(s, d): s.n = int(d * SR); s.dry = np.zeros((s.n, 2)); s.wet = np.zeros((s.n, 2))
    def add(s, x, t, db, pan=0.0, wet=-9):
        i = int(t * SR); x = x[:s.n - i]; a = (pan + 1) * np.pi / 4; y = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 10 ** (db / 20); s.dry[i:i + len(x)] += y; s.wet[i:i + len(x)] += y * 10 ** (wet / 20)
    def play(s, inst, t, m, d, db, pan=0.0, wet=-9, n=2, a=.05, r=.3):
        """n명이 음정과 시작을 조금씩 어긋나게"""
        for v in range(n): o = v - (n - 1) / 2; s.add(note(inst, m, d, a, r, o * .07), t + abs(o) * .012 + rng.uniform(0, .008), db - 10 * np.log10(n), float(np.clip(pan + o * .3, -1, 1)), wet)
    def out(s, T=2.6):
        """무너진 도심의 빈 울림"""
        n = int(T * 1.2 * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2)); g = np.random.default_rng(3).standard_normal((n, 2))
        for (lo, hi), k in zip(((90, 400), (400, 1800), (1800, 5000)), (1.1, .9, .5)): ir += sosfilt(butter(2, (lo, hi), 'bandpass', fs=SR, output='sos'), g, axis=0) * np.exp(-6.9 * t / (T * k))[:, None]
        ir *= np.minimum(1, t / .03)[:, None]; ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([fftconvolve(s.wet[:, c], ir[:, c])[:s.n] for c in (0, 1)], 1)
        return s.dry + w
def steel(f0, d, tau):
    """큰 철판이 낮게 우는 울림: 종처럼 맑지 않게 배음이 어긋나고 높은 배음부터 사라짐"""
    t = T(d); y = 0
    for i, (r, a) in enumerate(((1, 1), (1.47, .7), (2.09, .55), (2.56, .4), (3.39, .3), (4.61, .16), (6.13, .08))): y = y + a * np.exp(-t / (tau / (1 + .55 * i))) * (np.sin(2 * np.pi * f0 * r * t + i) + .6 * np.sin(2 * np.pi * f0 * r * 1.004 * t + 2 * i))
    return norm(y * np.minimum(1, t / .004), 0)
def air(d, lo, hi, a, tau): t = T(d); return norm(band(noise(d), lo, hi) * np.minimum(1, t / a) ** 1.5 * np.exp(-np.maximum(0, t - a) / tau), 0)
def drum(db_lp=1800, r=1.0): return norm(biquad(pitch(smp(HIT['drum']), r), 'lp', db_lp), 0)
def gong(lp=900, r=.6): return norm(biquad(pitch(smp(HIT['gong']), r), 'lp', lp), 0)

# ── 효과음 ──
@reg('win_settle', '연출', '이긴 순간: 강철이 낮게 울리고 기체가 김을 내뿜음', 'asm_clamp', 'penetrate_3')
def _():
    return fin(mix((env_decay(sweep(92, 38, 1.2), .25), 0, -4), (drum(), 0, -5), (steel(73.4, 3.0, 1.3), .01, 0), (steel(196, 2.6, 1.0), .015, -5), (K('asm_clamp', .55, .09, .5), .01, -3), (biquad(K('penetrate_3', .5), 'hp', 180), .01, -8), (air(1.7, 700, 5200, .12, .42), .55, -13)), .9)
@reg('supply_latch', '화면', '보급 고름: 잠금쇠가 철컥 물리고 낮게 쿵', 'asm_clamp')
def _():
    return fin(comp(mix((K('asm_clamp', .8, .09, .4), 0, 0), (env_decay(sweep(130, 52, .4), .09), .01, -2), (steel(147, .7, .16), .01, -13)), .2), .15)

@reg('round_arm', '연출', '라운드 시작 1: 관절이 잠기고 동력이 낮게 차오름', 'asm_clamp')
def _():
    t = T(1.0); f = 46 + 60 * (t / 1.0) ** 1.6; ph = 2 * np.pi * np.cumsum(f) / SR; hum = sum(np.sin(ph * k) / k ** 1.1 for k in (1, 2, 3, 5, 7)) * np.minimum(1, t / .7) ** 1.4 * np.minimum(1, (1.0 - t) / .06)
    return fin(mix((norm(biquad(hum, 'lp', 900), 0), 0, -7), (K('asm_clamp', .7, .09, .4), .0, -1), (K('asm_clamp', .55, .09, .4), .3, -2), (air(.9, 300, 2600, .7, .1), .05, -17)), .06)
@reg('round_go', '연출', '라운드 시작 2: 큰북과 강철, 낮은 금관 한 음', 'asm_clamp')
def _():
    b = norm(note('tbn', 38, .5, .03, .22) + note('tuba', 38, .5, .03, .22) + .6 * note('tbn', 45, .5, .03, .22), 0)
    return fin(comp(mix((env_decay(sweep(110, 42, .8), .16), 0, -3), (drum(2600), 0, -2), (steel(147, 1.4, .4), .005, -5), (K('asm_clamp', .6, .09, .4), 0, -5), (b, .01, -6)), .2), .35)

# ── 음악 (바탕음은 레. 셋째 음을 거의 비워 밝지도 슬프지도 않게) ──
D2, F2, A2, Bb1, D3, F3, G3, Gs3, A3, Bb3, C4, D4, F4, A4 = 38, 41, 45, 34, 50, 53, 55, 56, 57, 58, 60, 62, 65, 69
def win():
    m = Mix(5.0)
    m.add(gong(), 0, -13, 0, -6)
    for i, n in (('bass', D2), ('tuba', D2)): m.play(i, .02, n, 1.35, -17, .1, a=.12)
    m.play('tbn', .05, A2, 1.35, -19, .25, a=.15)
    m.play('brass', .3, D3, .52, -11, -.2, n=3, a=.06, r=.12); m.play('brass', .86, F3, .24, -11, -.2, n=3, a=.04, r=.1); m.play('brass', 1.12, C4, .95, -8, -.2, n=3, a=.05, r=.18)
    m.play('bass', 1.1, Bb1, 1.0, -17, .1, a=.1); m.play('tuba', 1.1, Bb1, 1.0, -18, .1, a=.1); m.play('tbn', 1.12, F2, .95, -19, .25, a=.1); m.play('viola', 1.1, F3, 1.0, -25, .35, a=.25)
    t = 2.12   # 라로 내려앉아 숨을 고름
    m.play('brass', t, A3, 1.2, -11, -.2, n=3, a=.06, r=.45); m.play('bass', t, D2, 1.5, -16, .1, a=.08, r=.5); m.play('tuba', t, D2, 1.2, -16, .1, a=.1, r=.4)
    m.play('cello', t, D3, 1.5, -16, .3, a=.15, r=.5); m.play('viola', t, A3, 1.5, -20, .4, a=.3, r=.5); m.add(drum(500, .9), t, -14, 0, -6)
    m.add(steel(73.4, 2.6, 1.0), t, -27, -.3, -4)
    return m.out(), 1.3
def lose():
    m = Mix(5.2)
    m.add(drum(700, .8), 0, -6, 0, -8); m.add(gong(600, .5), 0, -11, 0, -5); m.add(steel(55, 3.4, 1.3), 0, -17, .2, -5)
    for i, n in (('bass', Bb1), ('tuba', Bb1)): m.play(i, .05, n, 1.7, -17, .1, a=.15)
    m.play('brass', .45, Bb3, .62, -13, -.2, n=3, a=.08, r=.15); m.play('brass', 1.12, G3, .62, -13, -.2, n=3, a=.08, r=.15); m.play('viola', .45, D3, 1.3, -20, .35, a=.3)
    t = 1.82   # 주제가 라에 닿지 못하고 솔#에서 멈춤
    m.play('brass', t, Gs3, 1.4, -14, -.2, n=3, a=.1, r=.5); m.play('bass', t, D2, 1.9, -16, .1, a=.12, r=.5); m.play('cello', t, D3, 1.7, -18, .3, a=.2, r=.5); m.play('viola', t, Gs3, 1.8, -23, .4, a=.4, r=.5)
    m.add(air(3.0, 200, 900, 1.0, .8), 1.6, -27, 0, -8)
    return m.out(), 1.5
def after():
    """보급을 고르는 동안: 불이 꺼져 가는 거리. 60BPM 8마디, 북 없이 낮은 현과 멀리서 부는 호른"""
    L, tail = 32.0, 5.0; m = Mix(L + tail)
    for b, (r, up) in enumerate(((D2, (A2 + 12, D4)), (D2, (A2 + 12, F4)), (Bb1, (F3, D4)), (Bb1, (F3, C4)), (31, (G3, D4)), (31, (G3, Bb3)), (33, (A3, D4)), (33, (A3, 64)))):
        t = b * 4.0; m.play('bass', t, r, 4.0, -13, .1, a=.5, r=.6)
        for j, n in enumerate(up): m.play('viola', t, n, 4.0, -20, -.35 + .7 * j, -6, a=.9, r=.7)
    for t, n, d in ((0, D3, 2.6), (3, F3, .9), (4, C4, 3.4), (8, Bb3, 1.8), (10, G3, 1.8), (12, A3, 3.4), (16, D3, 2.6), (19, F3, .9), (20, D4, 3.0), (24, C4, 1.8), (26, Bb3, 1.8), (28, A3, 3.2)): m.play('cello' if t < 16 else 'horn', t, n, d, -14 if t < 16 else -17, -.15, -5, a=.18, r=.45)
    for b in range(0, 32, 4): m.add(drum(260, .8), b, -17, 0, -8); m.add(drum(260, .8), b + .75, -22, 0, -8)
    for t, f, p in ((6.5, 110, -.6), (14, 82, .6), (22.5, 98, -.5), (30, 73, .5)): m.add(steel(f, 4.0, 1.4) * np.minimum(1, T(4.0) / .6), t, -30, p, 0)
    x = m.out(3.0); k = int(L * SR); y = x[:k].copy(); y[:len(x) - k] += x[k:]   # 끝의 여운을 앞에 겹쳐 이음매 없이 반복
    wind = np.stack([band(rng.standard_normal(k + SR), 180, 700) for _ in (0, 1)], 1); w = np.linspace(0, 1, SR)[:, None]; wind[:SR] = wind[:SR] * np.sqrt(w) + wind[k:] * np.sqrt(1 - w)
    return y + wind[:k] * .012, None
SONGS = [('win_embers', '승리', 'Embers (win)', False, '승리 5초. 호른이 주제 동기 앞부분(레-파-도)을 불고 라로 내려앉음', win), ('lose_embers', '패배', 'Embers (lose)', False, '패배 5초. 주제가 라에 닿지 못하고 솔#에서 멈춤', lose), ('after_embers', '결과', 'Embers (after)', True, '보급 고르기 32초 반복. 낮은 현과 먼 호른, 드럼 없음', after)]

if __name__ == '__main__':
    mp = ROOT + 'manifest.json'; man = json.load(open(mp)); by = {e['name']: e for e in man['sfx']}; only = set(sys.argv[1:]); ids = lambda *k: [[f'freesound:{i}', 'VSCO 2 CE — sgossner'] for n in k for i in (INST[n].values() if n in INST else [HIT[n]])]
    for name, cat, ko, kit, fn in REG:
        x = fn()
        if only and name not in only: continue   # 난수 순서를 지키려고 만들기는 모두 함
        save(x, name, ROOT + 'sfx'); src = [s for k in kit for s in by[k]['sources']] + (ids('drum') if name == 'win_settle' else ids('drum', 'tbn', 'tuba') if name == 'round_go' else [])
        by[name] = dict(name=name, cat=cat, ko=ko, dur=round(len(x) / SR, 2), sources=src + [['code', 'tools/sound/build_kit9.py (직접 만든 소리)']], loop=False, ogg=f'sfx/ogg/{name}.ogg', mp3=f'sfx/mp3/{name}.mp3'); print(name, round(len(x) / SR, 2))
    man['sfx'] = list(by.values()); mus = {e['name']: e for e in man['music']}
    for name, role, title, loop, ko, fn in SONGS:
        if only and name not in only: continue
        x, fo = fn(); x = np.stack([biquad(x[:, c], 'hp', 30) for c in (0, 1)], 1) if not loop else x
        if fo: n = int(fo * SR); x[-n:] *= (np.linspace(1, 0, n) ** 2)[:, None]
        x *= .84 / np.abs(x).max(); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', '5', ROOT + f'music/{name}.ogg'], input=x.astype(np.float32).tobytes(), check=True)
        mus[name] = dict(name=name, role=role, title=title, author='로봇 투기장 (직접 만듦, 악기 녹음 VSCO 2 CE — sgossner)', license='CC0', url='https://freesound.org/people/sgossner/', loop=loop, ko=ko, ogg=f'music/{name}.ogg'); print(name, round(len(x) / SR, 2))
    man['music'] = list(mus.values()); json.dump(man, open(mp, 'w'), ensure_ascii=False, indent=1)
