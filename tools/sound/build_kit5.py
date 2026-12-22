"""6단계(체험판 첫인상·새 화면) 추가 효과음: Freesound CC0 원본(소리 번호는 sources에 'freesound:번호')."""
import sys, json, random
sys.path.insert(0, '/tmp/work')
from snd import *
random.seed(11)
FSI = sum((json.load(open(f'/tmp/work/{f}')) for f in ('fs_res.json','fs_res2.json','fs_res3.json','fs_res5.json','fs_res6.json')), [])
META = {s['id']: s for s in FSI}
REG = []
def F(i, s=0.0, d=None): return load(f'/tmp/dl/fs/{i}.ogg', s, d)
def src(*ids): return [(f'freesound:{i}', f"{META[str(i)]['title']} — {META[str(i)]['user']}") for i in ids]
def reg(name, cat, ko, ids):
    def deco(fn): REG.append(dict(name=name, cat=cat, ko=ko, srcs=src(*ids), fn=fn)); return fn
    return deco
def fin(x, fo=0.08, peak=-1.0): return norm(fade(trim(x, -48), 0.002, fo), peak)
def weight(x, lo=2, mid=None):
    x = biquad(x, 'lowshelf', 120, gain_db=lo)
    if mid: x = biquad(x, 'peak', mid[0], 1.0, mid[1])
    return comp(norm(x, -3), 0.2)
def simple(name, cat, ko, i, s=0.0, d=None, fo=0.08, r=1.0, w=None, lp=None, hp=None):
    @reg(name, cat, ko, [i])
    def mk():
        x = F(i, s, d)
        if r != 1.0: x = pitch(x, r)
        if hp: x = biquad(x, 'hp', hp)
        if lp: x = biquad(x, 'lp', lp)
        if w: x = weight(x, *w)
        return fin(x, fo)
def mech(x, f=45, amt=.35, bits=None):
    """요괴 소리를 AI 기체 소리로: 낮은 링 변조를 섞고 살짝 거칠게."""
    t = np.arange(len(x)) / SR; y = x * (1 - amt + amt * np.sin(2 * np.pi * f * t))
    if bits: q = 2 ** bits; y = np.round(y * q) / q
    return y
def loopsrc(name, cat, ko, i, s=0.0, d=None, xf=0.5, lp=None, hp=None, peak=-6):
    @reg(name, cat, ko, [i])
    def mk():
        x = F(i, s, d)
        if hp: x = biquad(x, 'hp', hp)
        if lp: x = biquad(x, 'lp', lp)
        return norm(loopify(x, xf), peak)

K = '/tmp/work/kit/ogg/'
def KIT(n): return load(K + n + '.ogg')
def tone(f, d, kind='sin', a=0.002, r=0.08, f2=None):
    t = np.arange(int(d * SR)) / SR; ff = np.full(len(t), float(f)) if f2 is None else np.linspace(f, f2, len(t))
    ph = 2 * np.pi * np.cumsum(ff) / SR
    y = np.sin(ph) if kind == 'sin' else np.sign(np.sin(ph)) * .5 if kind == 'sq' else 2 * ((ph / (2 * np.pi)) % 1) - 1
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r).clip(0); return y * e
def whine(d, f0, f1, curve=2.0):
    """모터 회전음: 기본음과 배음, 주파수가 f0→f1로 곡선 변화."""
    t = np.arange(int(d * SR)) / SR; u = (t / d) ** curve if f1 > f0 else 1 - (1 - t / d) ** curve
    f = f0 + (f1 - f0) * u; ph = 2 * np.pi * np.cumsum(f) / SR
    y = .6 * np.sin(ph) + .3 * np.sin(2 * ph) + .15 * np.sin(3 * ph) + .08 * np.sin(6 * ph)
    return y * (1 + .25 * np.sin(2 * np.pi * 7 * f / f.max() * t))
def scatter(srcs, d, n, seed, gmin=-12, gmax=-2):
    rr = random.Random(seed); y = np.zeros(int(d * SR) + SR)
    for _ in range(n):
        s = rr.choice(srcs); s = pitch(s, rr.uniform(.85, 1.2)); o = int(rr.uniform(0, d) * SR)
        y[o:o + len(s)] += s[:len(y) - o] * 10 ** (rr.uniform(gmin, gmax) / 20)
    return y


def ticks(d, n, f=3200, curve=2.0, seed=1):
    """d초 동안 n개의 똑딱이 점점 빨라짐(ease-in)."""
    y = np.zeros(int(d * SR) + SR // 10)
    for k in range(n):
        t = d * (1 - (1 - (k + 1) / n) ** (1 / curve)) if False else d * ((k + 1) / n) ** (1 / curve)
        c = tone(f * (1 + .15 * k / n), .025, 'sin', r=.02); i = int(t * SR) - len(c)
        y[i:i + len(c)] += c * (.4 + .6 * k / n)
    return y
def pulse(d, per, f1, f2):
    y = np.zeros(int(d * SR)); k = 0
    while k * per < d - .05:
        a = tone(f1, per * .45, 'sin', a=.01, r=per * .3) + .5 * tone(f2, per * .45, 'sin', a=.01, r=per * .3)
        i = int(k * per * SR); y[i:i + len(a)] += a[:len(y) - i]; k += 1
    return y

# ---- 첫인상: 제목·출격 ----
@reg('ui_start', '화면', '출격 버튼: 묵직하게 눌리고 쿵', [878235, 222517, 879797])
def _():
    p = F(878235); h = weight(F(222517, 0, 2.0), 4, (90, 3)); s = F(879797)
    return fin(comp(mix((p, 0, -2), (h, .05, -3), (s, .08, -12)), .25), 0.6)
# ---- 타이밍 카운터 ----
@reg('counter_ring', '연출', '카운터 링이 좁혀 옴(1.0초, 끝 = PERFECT 순간)', [685256])
def _():
    tk = ticks(1.0, 9, 2400, 2.0); r = F(685256, 0, 3.05); r = pitch(r, 3.05)[:int(1.0 * SR)]
    r = biquad(r, 'hp', 500); ping = tone(3520, .12, 'sin', r=.1)
    y = mix((tk, 0, -6), (r, 0, -10), (ping, 1.0, -8)); return norm(fade(y, .002, .05), -3)
@reg('counter_perfect', '연출', 'PERFECT COUNTER: 번쩍+칼날+묵직한 쾅', [879797, 529019, 512389])
def _():
    ch = F(879797); sh = F(529019); bi = weight(F(512389, 0, 1.6), 5, (70, 4))
    chord = mix(*[(tone(f, .7, 'sin', a=.005, r=.6), 0, -9) for f in (1046.5, 1318.5, 1568, 2093)])
    return fin(comp(mix((bi, 0, -2), (sh, 0, -3), (chord, .02, -4), (ch, .05, -8)), .25), 0.5)
@reg('counter_good', '연출', 'GOOD: 가볍게 맞받아침', [657945, 529019])
def _():
    a = F(657945); sh = F(529019)
    t = mix((tone(880, .25, 'sin', r=.2), 0, -8), (tone(1318.5, .3, 'sin', r=.25), .05, -9))
    return fin(mix((a, 0, -6), (sh, 0, -10), (t, 0, -4)), 0.3, -3)
@reg('weak_chance', '연출', '약점 찬스 열림: 0.4초마다 빛나는 박동(1.2초)', [886117])
def _():
    p = pulse(1.2, .4, 660, 990); o = F(886117)
    return fin(mix((o, 0, -4), (p, .02, -6)), 0.15, -3)
@reg('weak_hit', '연출', 'WEAKPOINT HIT: 관통+쇠 깨짐+번쩍+저음', [512389, 562196, 529019])
def _():
    bi = weight(F(512389, 0, 1.8), 5, (80, 4)); pen = KIT('penetrate_1'); gl = F(562196); sh = F(529019)
    return fin(comp(mix((bi, 0, -2), (pen, 0, -3), (sh, .01, -4), (gl, .03, -7)), .3), 0.5)
@reg('hitstop_heavy', '연출', '히트스톱 순간의 묵직한 한 방(쿵)', [102130, 530486])
def _():
    k = F(102130); m = weight(F(530486, 0, .6), 6, (100, 5)); sub = tone(48, .45, 'sin', a=.002, r=.4)
    return fin(comp(mix((k, 0, -1), (m, 0, -6), (sub, 0, -3)), .35), 0.3)
# ---- 결과·보급 ----
@reg('supply_cards_in', '화면', '보급 카드 3장이 미끄러져 나옴', [571581, 886117])
def _():
    c = F(571581); o = F(886117)
    return fin(mix((o, 0, -8), (c, .05, -3), (pitch(c, 1.06), .2, -3), (pitch(c, 1.12), .35, -3)), 0.2)
@reg('supply_hover', '화면', '보급 카드 위에 올림', [878248])
def _(): return fin(F(878248), 0.05, -6)
@reg('supply_pick', '화면', '보급 카드 고름(승인+반짝)', [523763, 879797])
def _(): return fin(mix((F(523763), 0, -2), (F(879797), .05, -6)), 0.6)
@reg('supply_reroll', '화면', '보급 다시 뽑기(카드 섞기)', [765097, 878246])
def _(): return fin(mix((F(765097, 2.8, .9), 0, -3), (F(878246), .85, -6)), 0.2)
@reg('reason_flip', '화면', '진 이유 카드가 넘어가며 나타남', [84322, 886117])
def _(): return fin(mix((F(84322), 0, -2), (F(886117), .03, -10)), 0.2)
@reg('defeat_hit', '연출', '패배 순간: 낮고 무거운 쿵', [222517, 856174])
def _():
    return fin(mix((weight(F(222517, 0, 3.0), 3), 0, -2), (F(856174, 0, 3.0), 0, -6)), 1.0)
if __name__ == '__main__':
    only = set(sys.argv[1:]); man = json.load(open('/tmp/work/kit/manifest.json')); byname = {e['name']: e for e in man}
    for r in REG:
        if only and r['name'] not in only: continue
        try:
            x = r['fn'](); save(x, r['name'])
            byname[r['name']] = dict(name=r['name'], cat=r['cat'], ko=r['ko'], dur=round(len(x) / SR, 2), sources=[list(s) for s in r['srcs']])
            print('OK', r['name'], round(len(x) / SR, 2))
        except Exception as e: print('FAIL', r['name'], e)
    json.dump(list(byname.values()), open('/tmp/work/kit/manifest.json', 'w'), ensure_ascii=False, indent=1)
