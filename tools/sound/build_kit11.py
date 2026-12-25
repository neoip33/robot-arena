"""11단계(2026-12-25, 윤호 "음 폰 전용과 차이를 두고 만들자 / 무전음은 일단 소스만 만들어두고 경보만넣자"): 피격 경보와 무전 치직음.
경보는 삑 소리가 아니라 거친 버저. 같은 높이만 되풀이해(위로 올라가지 않음) 동전 소리처럼 들리지 않게 함.
무전음(radio_*)은 소리 파일만 두고 게임에는 잇지 않음(sound_map.py에 이름이 없음). 사람 목소리 없음.
내려받은 원본 없이 코드로만 만듦.
쓰기: python3 tools/sound/build_kit11.py [이름 ...] → sfx, manifest.json. 그다음 python3 tools/sound/sound_map.py"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_kit10 import *
import build_kit7 as K7
K7.rng = np.random.default_rng(11); K7.REG.clear()

def saw(f, d, n=24): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, n + 1))
def buzz(f, d, am=43, lp=2400):
    """거친 버저 한 번: 낮은 톱니파 둘을 살짝 어긋나게 겹치고 빠르게 떨어 쇳소리로"""
    t = T(d); y = (saw(f, d) + .7 * saw(f * 1.06, d)) * (.62 + .38 * np.sign(np.sin(2 * np.pi * am * t)))
    y = np.tanh(1.6 * y) * np.minimum(1, t / .004) * np.minimum(1, (d - t) / .012)
    return norm(biquad(y, 'lp', lp), 0)

@reg('alarm_lock', '연출', '미사일이 날아옴: 낮고 거친 버저 세 번(같은 높이)')
def _(): return out(mix(*[(buzz(172, .085), .13 * i, -1) for i in range(3)], (tick(300, .08, .015, 90), 0, -6), (thud(120, 70, .2, .05), 0, -8)), .04, -1.5, 3200)
@reg('alarm_support', '연출', '지원 사격이 떨어지기 직전: 더 낮고 긴 버저 두 번(같은 높이)')
def _(): return out(mix(*[(buzz(128, .24, 31, 2000), .36 * i, -1) for i in range(2)], (thud(105, 55, .3, .08), 0, -5), (thud(105, 55, .3, .08), .36, -5)), .06, -1.5, 2800)

# ── 무전 치직음: 소리 파일만(게임에 잇지 않음) ──
def static(d, lo=500, hi=3200, crack=60):
    """좁은 대역의 거친 잡음 + 드문드문 튀는 잡음"""
    r = K7.rng; n = len(T(d)); g = np.interp(np.arange(n), np.arange(0, n + 400, 400), r.uniform(.35, 1, len(np.arange(0, n + 400, 400))))
    p = np.zeros(n); at = r.integers(0, n, max(1, int(crack * d))); p[at] = r.uniform(-1, 1, len(at)) * 9
    return norm(band(np.tanh(2.2 * (noise(d) * g + p)), lo, hi), 0)
def gate(x, d): t = T(d); return x * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .006)
@reg('radio_static_1', '무전', '무전 치직(짧게): 켜짐, 잡음, 끊김')
def _(): return out(mix((tick(420, .05, .008, 140), 0, -4), (gate(static(.26), .26), .015, -3), (tick(360, .05, .01, 120), .275, -3)), .03, -2, 3600)
@reg('radio_static_2', '무전', '무전 치직(두 번 끊기며)')
def _(): return out(mix((gate(static(.12, 600, 3000), .12), 0, -3), (gate(static(.07, 700, 2600), .07), .16, -6), (gate(static(.2, 450, 2800), .2), .27, -4), (tick(350, .05, .01, 120), .47, -3)), .03, -2, 3600)
@reg('radio_drop', '무전', '무전이 끊김: 거친 잡음이 가늘어지다 뚝')
def _(): d = .62; x = static(d, 380, 2600, 110) * np.exp(-1.6 * T(d) / d); return out(mix((gate(x, d), 0, -2), (buzz(96, .4, 27, 900), .05, -14), (tick(300, .07, .014, 90), d, -2)), .04, -2, 3200)

if __name__ == '__main__':
    mp = ROOT + 'manifest.json'; man = json.load(open(mp)); by = {e['name']: e for e in man['sfx']}; only = set(sys.argv[1:])
    for name, cat, ko, kit, fn in K7.REG:
        x = fn()
        if only and name not in only: continue   # 난수 순서를 지키려고 만들기는 모두 함
        save(x, name, ROOT + 'sfx'); by[name] = dict(name=name, cat=cat, ko=ko, dur=round(len(x) / SR, 2), sources=[['code', 'tools/sound/build_kit11.py (직접 만든 소리)']], loop=False, ogg=f'sfx/ogg/{name}.ogg', mp3=f'sfx/mp3/{name}.mp3')
        f = np.abs(np.fft.rfft(x)); q = np.fft.rfftfreq(len(x), 1 / SR); print(name, round(len(x) / SR, 2), '초, 중심', int((f * q).sum() / f.sum()), 'Hz')
    man['sfx'] = list(by.values()); json.dump(man, open(mp, 'w'), ensure_ascii=False, indent=1)
