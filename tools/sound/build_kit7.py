"""7단계 추가 효과음(2026-12-23): 2탄 피탄(묵직한 금속)·바이퍼 화학탄 네 가지·지원 사격·어둑시니 궤도포.
새로 내려받는 원본 없이, 이미 저장소에 있는 CC0 효과음과 코드로 만든 소리만 섞음.
쓰기: python3 tools/sound/build_kit7.py [이름 ...]   (numpy·scipy·ffmpeg 필요) → assets/sounds/sfx와 manifest.json에 바로 넣음.
그다음 tools/sound/sound_map.py의 배정(EV)을 고치고 데모 묶음을 다시 만듦"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snd import *

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sounds/')
rng = np.random.default_rng(7)
REG = []
def reg(name, cat, ko, *kit):
    def deco(fn): REG.append((name, cat, ko, kit, fn)); return fn
    return deco
def K(name, r=1.0, s=0.0, d=None): x = load(ROOT + f'sfx/ogg/{name}.ogg', s, d); return pitch(x, r) if r != 1 else x
def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR)) * .3
def band(x, lo, hi): return biquad(biquad(x, 'hp', lo), 'lp', hi)
def sweep(f0, f1, d, k=6.0):
    """f0에서 f1로 빠르게 떨어지는 낮은 음(묵직한 쿵)"""
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * k / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def plate(f0, d, tau, bright=1.0, n=14):
    """두꺼운 철판 울림: 배음이 딱 맞지 않는 울림 여러 개. 높은 것일수록 빨리 사라짐"""
    t = T(d); y = np.zeros(len(t)); R = np.array([1, 1.47, 2.09, 2.56, 3.14, 3.89, 4.6, 5.41, 6.3, 7.24, 8.33, 9.6, 11.1, 12.7])[:n]
    for i, r in enumerate(R):
        f = f0 * r * (1 + rng.uniform(-.03, .03))
        if f < 15000: y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / (tau / (1 + .32 * i))) * bright ** i * rng.uniform(.6, 1) / (1 + .15 * i)
    return norm(fade(y, .0008, .03), 0)
def grains(d, n, lo, hi, tau, late=0.0):
    """파편이 튀는 짧은 소리들"""
    y = np.zeros(int(d * SR) + SR // 4)
    for _ in range(n):
        a = min(d - .01, late + rng.exponential(tau)); g = plate(rng.uniform(lo, hi), .09, rng.uniform(.008, .03), .8, 6) * rng.uniform(.2, 1) * np.exp(-a / (tau * 2)); i = int(a * SR); y[i:i + len(g)] += g
    return y[:int(d * SR)]
def fin(x, fo=.08, peak=-1.0): return norm(fade(trim(biquad(x, 'hp', 28), -52), .0008, fo), peak)

# ── 대구경 관통: 쿵(낮은 음) + 철판이 찌그러지며 찢김 + 파편 ──
for i, (f0, a, b) in enumerate([(148, 1, 1), (126, 2, 2), (171, 1, 3)], 1):
    @reg(f'hit_metal_{i}', '피격', f'대구경 관통: 두꺼운 철판이 우그러지며 뚫림 {i}', f'melee_hit_heavy_{a}', f'penetrate_{b}')
    def _(f0=f0, a=a, b=b):
        return fin(comp(mix((env_decay(sweep(120, 42, .5), .13), 0, -3), (plate(f0, .8, .2, .93), 0, -3), (env_decay(band(noise(.25), 300, 3800), .035), 0, 6), (K(f'melee_hit_heavy_{a}', .8), 0, -5),
            (biquad(K(f'penetrate_{b}', .72), 'hp', 250), .025, -4), (grains(.7, 16, 900, 3200, .14, .06), 0, -12)), .3), .2)
# ── 대구경 튕김: 더 높고 길게 우는 '깡' + 스쳐 날아가는 소리 ──
for i, (f0, a) in enumerate([(318, 1), (372, 2), (286, 3)], 1):
    @reg(f'hit_clang_{i}', '피격', f'대구경 튕김: 두꺼운 장갑이 깡 울림 {i}', f'ricochet_{a}', 'prop_drum_hit')
    def _(f0=f0, a=a):
        return fin(mix((plate(f0, 1.3, .42, .97), 0, -2), (plate(f0 * 1.006, 1.3, .36, .95), 0, -6), (env_decay(sweep(150, 65, .25), .06), 0, -5), (env_decay(band(noise(.1), 1500, 9000), .008), 0, 4),
            (biquad(K('prop_drum_hit', .85), 'hp', 120), 0, -10), (biquad(K(f'ricochet_{a}', .8), 'hp', 500), .04, -8)), .3)
# ── 기관포: 한 발은 짧게. 이어지면 철판을 두드리는 연타 ──
for i, f0 in enumerate([420, 505, 372, 460], 1):
    @reg(f'mg_metal_{i}', '피격', f'기관포 관통: 짧고 묵직한 쇳소리 {i}')
    def _(f0=f0): return fin(comp(mix((env_decay(sweep(190, 80, .16), .035), 0, -1), (plate(f0, .22, .05, .9), 0, -3), (env_decay(band(noise(.06), 700, 5000), .009), 0, 5)), .25), .04)
    @reg(f'mg_ping_{i}', '피격', f'기관포 튕김: 짧은 핑 {i}')
    def _(f0=f0): return fin(mix((plate(f0 * 3.1, .34, .11, .9, 8), 0, -2), (env_decay(sweep(240, 120, .06), .015), 0, -8), (env_decay(band(noise(.04), 2500, 11000), .004), 0, 2)), .08)

# ── 바이퍼 발사: 밸브가 열리는 철컥 + 덩어리가 튀어 나가는 '퉁' + 압력 분사 ──
for i, r in enumerate([1.0, .9], 1):
    @reg(f'chem_shot_{i}', '무기', f'화학 분사기 발사: 밸브가 열리고 약액이 뿜어짐 {i}', 'chem_spray', 'asm_clamp')
    def _(r=r):
        s = K('chem_spray', r); s = s[:int(.5 * SR)]
        return fin(comp(mix((biquad(K('asm_clamp', .75 * r, .09, .2), 'lp', 5000), 0, -7), (env_decay(sweep(260 * r, 85, .22), .06), .02, -2), (env_decay(band(noise(.45), 500, 5200), .12), .02, 3), (fade(s, .01, .2), .02, -4)), .3), .15)

def splat(n, lo, hi, d=.3):
    """물기 있는 덩어리가 철퍽 붙는 소리: 짧은 물방울 음(위로 휘는 낮은 음)이 겹침"""
    y = np.zeros(int((d + .2) * SR))
    for _ in range(n):
        f = rng.uniform(lo, hi); e = rng.uniform(.03, .07); t = T(e); g = np.sin(2 * np.pi * (f * t + f * 5 * t * t)) * np.exp(-t / (e / 4)) * rng.uniform(.3, 1); i = int(rng.exponential(d / 4) * SR); i = min(i, len(y) - len(g)); y[i:i + len(g)] += g
    return y
@reg('chem_hit_acid', '피격', '부식액 착탄: 철퍽 붙어 치이익 녹음', 'corrode_hit')
def _():
    t = T(1.5); siz = band(noise(1.5), 3200, 11000) * np.exp(-t / .55) * (1 - np.exp(-t / .06)) * (.55 + .45 * np.clip(biquad(rng.standard_normal(len(t)), 'lp', 22) * 14, -1, 1))
    return fin(mix((splat(12, 260, 900, .2), 0, -4), (env_decay(sweep(170, 70, .2), .05), 0, -3), (env_decay(band(noise(.14), 250, 2200), .03), 0, 2), (siz, .04, 5), (biquad(K('corrode_hit'), 'hp', 1200), .05, -6), (splat(14, 700, 2200, .9), .15, -14)), .4)
@reg('chem_hit_fire', '피격', '소이액 착탄: 화악 불붙고 타닥임', 'fire_ignite')
def _():
    t = T(1.3); wh = band(noise(1.3), 60, 520) * (1 - np.exp(-t / .045)) * np.exp(-t / .3); cr = np.zeros(len(t))
    for _ in range(34):
        i = int(rng.uniform(.18, 1.2) * SR); g = env_decay(band(noise(.02), 1200, 7000), .003) * rng.uniform(.2, 1); cr[i:i + len(g)] += g[:len(cr) - i]
    return fin(comp(mix((wh, 0, 8), (env_decay(sweep(110, 48, .5), .16), .02, -4), (K('fire_ignite'), 0, -2), (cr, 0, 2)), .25), .3)
@reg('chem_hit_emp', '피격', '전도 연무 착탄: 파지직 감전되고 웅 꺼짐', 'elec_hit')
def _():
    t = T(1.1); gate = (biquad(rng.standard_normal(len(t)), 'lp', 45) > 0) * 1.0; arc = np.sign(np.sin(2 * np.pi * 118 * t)) * gate * np.exp(-t / .3); arc = band(arc + band(noise(1.1), 2500, 10000) * gate * np.exp(-t / .28), 180, 9000)
    down = np.sin(2 * np.pi * np.cumsum(90 + 1500 * np.exp(-t / .11)) / SR) * np.exp(-t / .22)
    return fin(mix((arc, 0, -3), (down, 0, -4), (K('elec_hit'), 0, -3), (env_decay(band(noise(.05), 2000, 12000), .006), 0, 5)), .3)
@reg('chem_hit_glue', '피격', '점착액 착탄: 끈적한 덩어리가 철퍽 붙어 늘어남')
def _():
    t = T(1.0); st = np.zeros(len(t))
    for k in range(15):   # 늘어나며 쩌억 뜯기는 소리: 점점 뜸해지는 짧은 울림
        a = .16 + .8 * (k / 15) ** 1.35; i = int(a * SR); f = 210 + 150 * k / 15 + rng.uniform(-20, 20); g = np.sin(2 * np.pi * f * T(.05)) * np.exp(-T(.05) / .011) * (1 - .6 * k / 15); g = g + band(rng.standard_normal(len(g)) * .5, 300, 1300) * np.exp(-T(.05) / .009); g = g[:len(st) - i]; st[i:i + len(g)] += g
    return fin(comp(mix((env_decay(sweep(210, 52, .35, 4), .1), 0, -1), (splat(9, 110, 330, .22), .01, -3), (env_decay(band(noise(.2), 120, 900), .05), 0, 5), (st, 0, -5)), .3), .2)

# ── 지원 사격: 무전 신호와 먼 뒤쪽에서 쏘는 소리 ──
@reg('support_call', '신호', '지원 사격: 치익 무전, 멀리서 쿵', 'base_radio_static', 'explosion_distant')
def _():
    t = T(.09); bp = lambda f: fade(np.sin(2 * np.pi * f * t) * .5, .004, .01)
    return fin(mix((fade(band(K('base_radio_static', 1, .1, .32), 400, 4200), .004, .03), 0, -8), (bp(1240), .06, -12), (bp(1660), .17, -12), (biquad(K('explosion_distant'), 'lp', 900), .3, 0)), .5)

# ── 어둑시니 궤도포: 우리 포보다 낮고 길며, 앞에 전기 찢어지는 소리가 붙음 ──
for i, a in enumerate([1, 5], 1):
    @reg(f'boss_cannon_{i}', '무기', f'어둑시니 궤도포 발사: 낮고 긴 포성 {i}', f'hc_fire_{a}', 'explosion_large_2')
    def _(a=a):
        t = T(.3); rip = band(np.sign(np.sin(2 * np.pi * np.cumsum(2400 * np.exp(-t / .07) + 90) / SR)), 200, 7000) * np.exp(-t / .06)
        return fin(comp(mix((K(f'hc_fire_{a}', .68), 0, -1), (rip, 0, -9), (env_decay(sweep(95, 31, 1.1, 5), .3), 0, -2), (plate(88, 1.4, .4, .85), .01, -10), (fade(biquad(K('explosion_large_2', .6, 0, 1.2), 'lp', 420), .05, .6), .06, -9)), .2), .5)

if __name__ == '__main__':
    only = set(sys.argv[1:]); mp = ROOT + 'manifest.json'; man = json.load(open(mp)); by = {e['name']: e for e in man['sfx']}
    for name, cat, ko, kit, fn in REG:
        x = fn()
        if only and name not in only: continue   # 난수 순서가 같아야 같은 소리가 나오므로 만들기는 모두 함
        save(x, name, ROOT + 'sfx'); src = []
        for k in kit:
            for s in by[k]['sources']:
                if s not in src: src.append(s)
        by[name] = dict(name=name, cat=cat, ko=ko, dur=round(len(x) / SR, 2), sources=src + [['code', 'tools/sound/build_kit7.py (직접 만든 소리)']], loop=False, ogg=f'sfx/ogg/{name}.ogg', mp3=f'sfx/mp3/{name}.mp3')
        print(name, round(len(x) / SR, 2))
    man['sfx'] = list(by.values()); json.dump(man, open(mp, 'w'), ensure_ascii=False, indent=1)
