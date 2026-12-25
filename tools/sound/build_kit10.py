"""10단계(2026-12-25, 윤호 "오락실 코인넣는듯한 사운드가 있는데", "총소리 포탄소리는 너무 좋은데"): 무기 말고 신호·화면 소리.
맑은 전자음(사각파·사인파의 두 음, 띠링, 삑)을 빼고 낮은 딸깍, 래칫, 유압, 두꺼운 철판으로 바꿈. 총·포·폭발·피격 소리는 안 건드림.
새로 내려받는 원본 없이 저장소에 있는 CC0 효과음과 코드로 만든 소리만 섞음.
쓰기: python3 tools/sound/build_kit10.py [이름 ...] → sfx, manifest.json. 그다음 python3 tools/sound/sound_map.py"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_kit7 import *
import build_kit7 as K7
K7.rng = np.random.default_rng(10); K7.REG.clear()

def tick(f=420, d=.07, tau=.012, body=95):
    """톱니 하나가 걸리는 낮은 딸깍: 짧은 잡음 + 두꺼운 쇠 + 낮은 몸통. 음 높이가 들리기 전에 사라지게 아주 짧게"""
    return mix((plate(f, d, tau, .8, 7), 0, -4), (env_decay(band(noise(d), 350, 2600), .006), 0, 5), (env_decay(sweep(body * 1.7, body, d), .02), 0, -5))
def thud(f0, f1, d, tau): return env_decay(sweep(f0, f1, d), tau)
def clank(f=190, d=.5, tau=.09): return mix((plate(f, d, tau, .82, 9), 0, -4), (env_decay(band(noise(.12), 250, 2200), .018), 0, 4))
def steam(d, a, tau, lo=350, hi=2600): t = T(d); return norm(band(noise(d), lo, hi) * np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / tau), 0)
def motor(d, f0, f1, lp=900):
    """유압 펌프가 힘을 받는 낮은 웅: 거친 배음, 끝에서 뚝"""
    t = T(d); f = f0 + (f1 - f0) * (t / d) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(ph * k + k) / k for k in (1, 2, 3, 4, 6, 7)) * (1 + .25 * np.sin(2 * np.pi * 27 * t))
    return norm(biquad(y, 'lp', lp) * np.minimum(1, t / (d * .4)) * np.minimum(1, (d - t) / .03), 0)
def voice(x, lp): return biquad(comp(norm(biquad(biquad(biquad(x, 'lowshelf', 170, gain_db=-9), 'peak', 520, .6, 8), 'peak', 1300, .8, 6), 0), .5), 'lp', lp)   # 노트북·폰 스피커에서도 들리게 300~1500Hz의 쇳소리를 올리고, 반짝이는 위쪽은 누름
def out(x, fo=.05, peak=-1.0, lp=5200): return fin(voice(x, lp), fo, peak)
clampK = lambda r=.7, d=.45: K('asm_clamp', r, .09, d)

# ── 화면 ──
@reg('ui_tap', '화면', '단추 누름: 두꺼운 스위치가 낮게 철컥', 'asm_clamp')
def _(): return out(mix((tick(330, .12, .02, 80), 0, 0), (clampK(.75, .22), .004, -9), (thud(150, 70, .16, .04), 0, -4)), .04)
@reg('ui_rel', '화면', '단추에서 손을 뗌: 작은 되돌림 딸깍')
def _(): return out(tick(480, .06, .009, 120), .02, -3)
@reg('ui_tick', '화면', '단추 위에 올림: 톱니 한 칸')
def _(): return out(tick(560, .04, .006, 150), .015, -6, 4200)
@reg('ui_lock', '화면', '확인: 잠금쇠가 물리고 낮게 쿵', 'asm_clamp')
def _(): return out(mix((tick(300, .1, .018, 80), 0, -3), (clampK(.62, .4), .07, -3), (thud(120, 48, .35, .08), .075, -2)), .12)
@reg('ui_sweep', '화면', '안내·정보가 뜸: 릴레이가 붙고 낮은 기계 숨', 'asm_clamp')
def _(): return out(mix((tick(360, .08, .014), 0, -2), (steam(.4, .12, .09, 250, 1500), .02, -13), (motor(.32, 70, 105, 600), .02, -13), (tick(420, .07, .01), .3, -8)), .08, -3, 4000)
@reg('ui_slide', '화면', '창이 열림·지시: 판이 밀려 나와 걸림', 'asm_clamp')
def _(): return out(mix((steam(.2, .1, .04, 300, 1800), 0, -10), (tick(340, .1, .018, 85), .13, 0), (clampK(.8, .25), .135, -8)), .06, -2)

# ── 전투 신호 ──
@reg('sig_brace', '연출', '상대가 큰 공격을 준비: 유압이 차오르고 관절이 두 번 잠김', 'asm_clamp', 'hydraulic_1')
def _(): return out(mix((motor(.5, 62, 118), 0, -7), (clank(170, .4, .07), .0, -2), (clampK(.6, .35), .0, -5), (clank(150, .45, .1), .21, 0), (thud(130, 50, .35, .09), .21, -2), (steam(.35, .02, .1), .25, -15)), .12)
@reg('sig_read', '연출', '관제 모듈이 상대 공격을 읽음: 릴레이 둘이 붙고 낮은 웅', 'asm_clamp')
def _(): return out(mix((tick(380, .09, .016), 0, -1), (tick(300, .1, .022, 85), .085, 0), (motor(.45, 95, 82, 700), .06, -11), (plate(230, .4, .09, .7, 5), .085, -12)), .12, -2, 4200)
@reg('ring_ratchet', '연출', '반격 테두리가 좁혀 옴: 래칫이 점점 빨리 감기고 1.0초(정확한 순간)에 잠김', 'asm_clamp')
def _():
    n = 11; at = [1 - (1 - i / n) ** 1.7 for i in range(n)]
    L = [(tick(300 + 12 * i, .07, .013, 90), a * .97, -9 + .5 * i) for i, a in enumerate(at)]
    y = mix(*L, (motor(1.0, 55, 120, 700), 0, -14), (clampK(.75, .2), 1.0, -3), (thud(140, 60, .2, .05), 1.0, -4)); return norm(fade(biquad(voice(y, 4600), 'hp', 28), .0008, .05), -2)   # 앞을 자르지 않음(1.0초 자리를 지키려고)
@reg('parry_good', '연출', '반격 성공: 쇠가 맞물려 받아침', 'asm_clamp')
def _(): return out(comp(mix((clank(210, .5, .1), 0, 0), (thud(140, 52, .35, .09), 0, -2), (clampK(.7, .4), .02, -5), (steam(.4, .01, .1), .06, -15)), .2), .15, -1.5)
@reg('parry_perfect', '연출', '완벽 반격: 두꺼운 강철이 크게 울리고 유압이 터짐', 'asm_clamp', 'penetrate_2')
def _(): return out(comp(mix((thud(125, 36, .8, .2), 0, -1), (plate(118, 1.3, .32, .84, 10), 0, -2), (clank(196, .7, .16), .004, -3), (biquad(K('penetrate_2', .6), 'hp', 160), .01, -7), (clampK(.55, .5), .09, -5), (steam(.9, .03, .25), .12, -14)), .3), .35, -.5, 4800)
@reg('parry_foe', '연출', '반격당하거나 막힘: 낮게 부딪혀 밀림', 'asm_clamp', 'knockback_scrape')
def _(): return out(comp(mix((thud(115, 40, .55, .14), 0, 0), (clank(155, .6, .13), 0, -2), (biquad(K('knockback_scrape', .75, 0, .8), 'lp', 2200), .04, -11)), .25), .2)
@reg('weak_throb', '연출', '약점이 열림(0.4초마다 세 번): 달아오른 장갑이 낮게 고동침', 'asm_hiss')
def _(): return out(mix(*[(mix((thud(105, 58, .3, .075), 0, 0), (plate(165, .3, .055, .74, 6), 0, -6), (steam(.22, .04, .05, 300, 1700), .03, -14)), .4 * i, -i) for i in range(3)]), .12, -1.5, 3600)
@reg('ult_locked', '연출', '궁극기 준비됨: 탄창이 물리고 동력이 낮게 차오름', 'hc_reload', 'asm_clamp')
def _(): return out(comp(mix((motor(.95, 48, 128, 1000), 0, -5), (clank(180, .4, .07), 0, -4), (clampK(.55, .5), .82, -1), (thud(120, 40, .7, .17), .84, 0), (plate(131, .9, .2, .8, 8), .84, -6), (steam(.6, .03, .16), .95, -14)), .2), .25)
@reg('count_ratchet', '연출', '궁극기 피해 숫자가 쌓임: 낮은 래칫이 드르륵')
def _(): return out(mix(*[(tick(300 - 6 * k, .07, .013, 90), .045 * k, -5 + .3 * k) for k in range(13)], (thud(130, 52, .3, .07), .6, 0), (clank(170, .3, .06), .6, -3)), .1, -3, 4200)
@reg('barrel_cool', '무기', '과열된 총열이 식음: 쇠가 줄어들며 띄엄띄엄 톡', 'asm_hiss')
def _(): return out(mix(*[(tick(f, .08, .014, 110), a, g) for f, a, g in ((430, 0, -2), (370, .31, -4), (460, .74, -5), (350, 1.22, -7))], (steam(1.3, .05, .5, 400, 2400), 0, -17)), .2, -3, 4200)
@reg('ai_relay', 'AI', '침략 기계의 신호: 낮은 릴레이가 불규칙하게 끊김', 'asm_clamp')
def _(): return out(mix(*[(mix((motor(d, f, f * .97, 650), 0, -6), (tick(300, .06, .012), 0, -4), (tick(260, .06, .012), d, -6)), a, 0) for a, d, f in ((0, .16, 82), (.27, .07, 98), (.4, .07, 98), (.62, .34, 73))]), .1, -3, 3800)

# ── 회수 상자(보급 화면) ──
@reg('box_reveal', '뽑기', '내용물 공개: 덮개가 젖혀지고 강철이 낮게 울림', 'asm_clamp')
def _(): return out(mix((clank(165, .6, .12), 0, -1), (thud(120, 46, .4, .1), 0, -1), (steam(.7, .05, .2), .04, -12), (plate(147, 1.1, .28, .8, 8), .02, -7)), .25)

if __name__ == '__main__':
    mp = ROOT + 'manifest.json'; man = json.load(open(mp)); by = {e['name']: e for e in man['sfx']}; only = set(sys.argv[1:])
    for name, cat, ko, kit, fn in K7.REG:
        x = fn()
        if only and name not in only: continue   # 난수 순서를 지키려고 만들기는 모두 함
        save(x, name, ROOT + 'sfx'); by[name] = dict(name=name, cat=cat, ko=ko, dur=round(len(x) / SR, 2), sources=[s for k in kit for s in by[k]['sources']] + [['code', 'tools/sound/build_kit10.py (직접 만든 소리)']], loop=False, ogg=f'sfx/ogg/{name}.ogg', mp3=f'sfx/mp3/{name}.mp3'); print(name, round(len(x) / SR, 2))
    man['sfx'] = list(by.values()); json.dump(man, open(mp, 'w'), ensure_ascii=False, indent=1)
