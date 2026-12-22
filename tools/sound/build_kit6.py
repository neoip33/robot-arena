"""5단계(체험판) 추가 효과음: Freesound CC0 원본(소리 번호는 sources에 'freesound:번호')."""
import sys, json, random
sys.path.insert(0, '/tmp/work')
from snd import *
random.seed(11)
FSI = sum((json.load(open(f'/tmp/work/{f}')) for f in ('fs_res.json','fs_res2.json','fs_res3.json','fs_res5.json')), [])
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

# ---- 회전식 다총열 소구경 ----
@reg('rot_spin_up', '무기', '회전식 소구경: 총열 회전 시작(0.9초)', [424917])
def _():
    w = whine(0.9, 60, 520, 1.6); w = biquad(w, 'lp', 3000)
    r = pitch(F(424917, 0.6, 1.2), 1.3)[:int(.9 * SR)]
    return fin(mix((w, 0, -6), (r, 0, -4)), 0.05)
@reg('rot_fire_loop', '무기', '회전식 소구경: 연사 반복(묵직하게)', [153492])
def _():
    x = F(153492, 1.0, 6.0); x = weight(x, 4, (180, 3)); return norm(loopify(x, 0.3), -2)
@reg('rot_fire_loop_2', '무기', '회전식 소구경: 연사 반복 2(더 빠름)', [557595])
def _():
    x = F(557595, 0.4, 3.0); x = weight(x, 4, (160, 3)); return norm(loopify(x, 0.25), -2)
@reg('rot_burst', '무기', '회전식 소구경: 짧은 연사 한 번', [239596])
def _():
    x = F(239596, 0, 2.2); x = weight(x, 3, (150, 2)); return fin(x, 0.35)
@reg('rot_spin_down', '무기', '회전식 소구경: 멈춤(총열이 서서히 섬)', [424917, 151288])
def _():
    w = whine(1.4, 520, 40, 1.4); w = biquad(w, 'lp', 2500)
    a = F(424917, 5.0, 2.0); b = F(151288, 0.2, 2.0)
    return fin(mix((w, 0, -7), (a, 0, -6), (b, 0.05, -8)), 0.4)
@reg('casing_shower_loop', '무기', '회전식 소구경: 탄피가 쏟아짐(반복)', [210102, 834236])
def _():
    srcs = [trim(F(210102, 9.85, .5)), trim(F(210102, 10.15, .5)), trim(F(834236, 1.85, .4)), trim(F(834236, 3.25, .5)), trim(F(834236, 12.4, .4))]
    srcs += [trim(KIT(n)) for n in ('casing_1', 'casing_2', 'casing_3')]
    y = scatter(srcs, 3.0, 70, 5)[:int(3.0 * SR)]
    return norm(loopify(biquad(y, 'hp', 300), 0.3), -4)
@reg('casing_shower_end', '무기', '회전식 소구경: 마지막 탄피 몇 개', [834236])
def _():
    srcs = [trim(F(834236, 1.85, .4)), trim(F(834236, 3.25, .5))] + [trim(KIT(n)) for n in ('casing_1', 'casing_2', 'casing_3')]
    return fin(scatter(srcs, 0.9, 9, 9, -14, -3), 0.2)
@reg('rot_overheat', '무기', '회전식 소구경: 과열(김 빠짐+쇳소리)', [266102, 881270, 211096])
def _():
    a = F(266102); b = F(881270); c = F(211096, 0.3, 2.0)
    return fin(mix((a, 0, -3), (b, 0.15, -4), (c, 0.4, -9)), 0.5)
@reg('rot_overheat_tick', '무기', '회전식 소구경: 과열 뒤 식는 똑딱', [881270])
def _():
    t = [tone(2600 + 300 * k, 0.03, 'sin', r=0.025) for k in range(4)]
    tail = biquad(F(881270, 1.4, 1.0), 'hp', 2000)
    return fin(mix((t[0], 0, -10), (t[1], .35, -12), (t[2], .8, -14), (t[3], 1.3, -16), (tail, 0, -12)), 0.2)

# ---- 대구경 포 ----
@reg('hc_recoil_return', '무기', '대구경: 주퇴 복귀(유압으로 포신이 돌아오며 철컥)', [739197, 795432])
def _():
    a = pitch(F(739197, 0.3, 1.9), .75); a = weight(a, 4, (220, 3))
    k = weight(trim(F(795432, 3.75, .6)), 3, (300, 2))
    return fin(mix((a, 0, -3), (k, len(a) / SR - 0.25, -2)), 0.25)
@reg('backblast', '무기', '후폭풍 배기(뒤로 뿜는 불길)', [540091, 393663])
def _():
    a = weight(F(540091), 3); b = biquad(F(393663, 0, 2.0), 'hp', 200)
    return fin(mix((a, 0, -1), (b, 0.02, -8)), 0.5)

# ---- v0.3 신호 (애니풍) ----
@reg('sig_tell', '연출', '패턴 예고: 상대가 큰 공격을 준비(짧은 경고 2음)', [189327])
def _():
    b1 = tone(988, .11, 'sq', r=.04); b2 = tone(1480, .16, 'sq', r=.08)
    l = biquad(F(189327, 0.75, .6), 'hp', 600)
    y = mix((b1, 0, -6), (b2, .13, -6), (l, 0, -16)); return fin(biquad(y, 'lp', 6000), 0.1, -3)
@reg('sig_forecast', '연출', '머리가 상대 패턴을 읽음(맑은 분석 소리)', [])
def _():
    ns = [1046.5, 1568, 2093]; L = [(tone(f, .5, 'sin', r=.45), i * .06, -6 - 2 * i) for i, f in enumerate(ns)]
    y = mix(*L); d = np.zeros(len(y) + int(.18 * SR)); d[:len(y)] += y; d[int(.18 * SR):] += y * .35
    return fin(d, 0.2, -4)
@reg('sig_counter', '연출', '카운터 성공: 번쩍이는 칼날 소리+묵직한 쾅', [529019, 275159, 530486])
def _():
    sh = F(529019); cl = F(275159); im = weight(F(530486, 0, 1.0), 5, (120, 4))
    th = tone(70, .35, 'sin', r=.3) * 1.0
    return fin(comp(mix((im, 0, -3), (cl, 0, -5), (th, 0, -4), (sh, .03, -2)), .3), 0.4)
@reg('sig_stagger', '연출', '경직: 쇳덩이 충격 뒤 출력이 꺼졌다 켜짐', [530486, 886836, 330367])
def _():
    im = weight(F(530486, 0, 1.0), 4, (150, 3)); pdn = F(886836, 0, 3.0); pdn = pitch(pdn, 1.8)[:int(1.2 * SR)]
    gl = biquad(F(330367, 0, 1.0), 'hp', 400)
    return fin(mix((im, 0, -2), (pdn, .05, -4), (gl, .25, -14)), 0.3)
@reg('ult_full', '연출', '궁극기 게이지 가득(힘이 차오르고 번쩍)', [193610, 529019])
def _():
    ch = F(193610, 1.6, 1.3); sh = F(529019)
    chord = mix(*[(tone(f, 1.0, 'sin', a=.05, r=.8), 0, -10) for f in (523.3, 659.3, 784, 1046.5)])
    return fin(mix((ch, 0, -5), (chord, .9, -4), (sh, .9, -3)), 0.6)

# ---- 서울 도심 소품 ----
@reg('prop_car_crash', '건물', '소품: 승용차가 부서짐(금속+유리)', [592388, 151624])
def _():
    return fin(weight(mix((F(592388), 0, -1), (pitch(F(151624), .7), 0, -4)), 4, (160, 3)), 0.4)
@reg('prop_car_alarm_loop', '건물', '소품: 부서진 차 경보(반복, 작게)', [150981])
def _():
    return norm(loopify(F(150981, 1.0, 6.0), 0.3), -8)
@reg('prop_bus_stop', '건물', '소품: 버스 정류장 유리벽이 깨짐', [349905, 321482])
def _():
    return fin(mix((F(349905, 0, 3.2), 0, -2), (weight(F(321482), 3), 0, -4)), 0.6)
@reg('prop_barrier_1', '건물', '소품: 콘크리트 방벽이 깨짐 1', [843339, 703247])
def _():
    return fin(weight(mix((F(843339, 3.0, 1.6), 0, -1), (F(703247, 0, 2.0), 0.1, -8)), 4, (140, 3)), 0.5)
@reg('prop_barrier_2', '건물', '소품: 콘크리트 방벽이 깨짐 2', [843339, 703248])
def _():
    return fin(weight(mix((F(843339, 5.95, 1.6), 0, -1), (F(703248, 0, 2.0), 0.1, -8)), 4, (140, 3)), 0.5)
@reg('prop_crate_1', '건물', '소품: 나무 상자 부서짐 1', [66780])
def _(): return fin(weight(pitch(F(66780), .8), 3), 0.3)
@reg('prop_crate_2', '건물', '소품: 나무 상자 부서짐 2', [500902])
def _(): return fin(weight(pitch(F(500902), .85), 3), 0.3)
@reg('prop_drum_hit', '건물', '소품: 드럼통이 맞음(텅)', [795432])
def _(): return fin(weight(F(795432, 3.75, 1.2), 3, (200, 2)), 0.4)
@reg('prop_drum_burst', '건물', '소품: 드럼통이 터짐', [795432])
def _():
    return fin(comp(mix((weight(F(795432, 9.75, 1.5), 3), 0, -2), (KIT('explosion_small_1'), 0.04, -3)), .3), 0.5)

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
