"""8단계 추가 효과음(2026-12-24, 윤호 지시문 "근접무기 8종 타격음 차별화"): 휘두르는 소리와 맞는 소리.
새로 내려받는 원본 없이, 저장소의 CC0 효과음과 코드로 만든 소리만 섞음. 도우미 함수는 build_kit7.py와 같음.
쓰기: python3 tools/sound/build_kit8.py  → assets/sounds/sfx와 manifest.json에 바로 넣음. 그다음 sound_map.py의 EV를 고침"""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_kit7 import *
import build_kit7 as K7
K7.rng = np.random.default_rng(8); K7.REG.clear()

def hz(lo, hi, d, a, b, peak=.4):
    """지나가는 바람: 가운데에서 가장 크고, 낮은 곳(lo)에서 높은 곳(hi)으로 갔다 돌아옴"""
    t = T(d); u = t / d; y = np.zeros(len(t)); n = noise(d)
    for k in range(6): f = lo * (hi / lo) ** (k / 5); y += band(n, f * .75, f * 1.35) * np.exp(-((u - peak) / (.12 + .05 * k)) ** 2 * (1 + .3 * k))
    return norm(y * np.minimum(1, t / a) * np.minimum(1, (d - t) / b), 0)
def scrape(d, f0, f1, tau):
    """날이 철판을 긁으며 지나감: 높이가 미끄러지는 거친 쇳소리"""
    t = T(d); f = f0 + (f1 - f0) * t / d; ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(ph * r + i) / (1 + .5 * i) for i, r in enumerate((1, 1.34, 1.79, 2.41, 3.17)))
    g = .45 + .55 * np.clip(biquad(K7.rng.standard_normal(len(t)), 'lp', 160) * 8, -1, 1); return norm((y * g + band(noise(d), 2500, 12000) * 5) * np.exp(-t / tau) * np.minimum(1, t / .004), 0)
def thud(f0, f1, d, tau): return env_decay(sweep(f0, f1, d), tau)
def click(lo, hi, tau): return env_decay(band(noise(.12), lo, hi), tau)
def hiss(d, lo, hi, tau, a=.01): t = T(d); return norm(band(noise(d), lo, hi) * np.exp(-t / tau) * np.minimum(1, t / a), 0)

# ── 휘두름 ──
reg('swing_sword', '근접', '도검 휘두름: 짧고 높은 쉭', 'melee_swing_light_1')(lambda: fin(mix((hz(1400, 7000, .3, .01, .1, .35), 0, 0), (K('melee_swing_light_1', 1.35), 0, -6)), .08))
reg('swing_axe', '근접', '도끼 휘두름: 묵직한 휙', 'melee_swing_light_2')(lambda: fin(mix((hz(350, 2200, .42, .02, .12, .45), 0, 0), (K('melee_swing_light_2', .75), 0, -5)), .1))
reg('swing_mace', '근접', '철퇴 휘두름: 낮게 훙', 'melee_swing_light_2')(lambda: fin(mix((hz(110, 700, .6, .03, .15, .5), 0, 0), (K('melee_swing_light_2', .5), .05, -4)), .12))
@reg('swing_plasma', '근접', '플라즈마 켜짐: 위잉 하고 지지직')
def _():
    t = T(.6); f = 70 + 160 * np.minimum(1, t / .25); y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.minimum(1, t / .1) * np.exp(-np.maximum(0, t - .3) / .12)
    return fin(mix((band(y, 150, 3200), 0, -3), (hiss(.55, 3500, 11000, .3, .12), .05, -8)), .12)
reg('swing_spear', '근접', '유압 창 뻗음: 밸브 열리고 피스톤이 밀어냄', 'asm_clamp', 'asm_hiss')(lambda: fin(mix((K('asm_clamp', 1.1, .09, .15), 0, -4), (hiss(.32, 900, 7000, .1), .02, 0), (thud(150, 90, .2, .06), .03, -4)), .1))
@reg('swing_lance', '근접', '랜스 돌진: 추진기와 밀려오는 바람', 'melee_swing_heavy_1')
def _():
    t = T(.8); jet = band(noise(.8), 90, 900) * np.minimum(1, t / .25) * np.exp(-np.maximum(0, t - .5) / .1)
    return fin(comp(mix((norm(jet, 0), 0, -1), (hz(250, 3200, .8, .05, .15, .62), 0, -3), (K('melee_swing_heavy_1', .8, 0, .8), 0, -7)), .25), .15)
reg('swing_halberd', '근접', '할버드 휘두름: 긴 자루의 후웅', 'melee_swing_heavy_2')(lambda: fin(mix((hz(200, 1700, .6, .03, .15, .5), 0, 0), (K('melee_swing_heavy_2', 1, 0, .7), 0, -7)), .12))
reg('swing_bardiche', '근접', '바디시 옆으로 베기: 넓게 지나가는 슈우웅', 'melee_swing_heavy_1')(lambda: fin(mix((hz(420, 4200, .75, .04, .2, .55), 0, 0), (K('melee_swing_heavy_1', 1.15, 0, .8), 0, -8)), .15))

# ── 맞음 ──
for i, r in enumerate((1, 1.1), 1):
    reg(f'melee_sword_{i}', '맞음', f'도검: 날카롭게 베고 챙 울림 {i}', 'melee_hit_light_1')(lambda r=r: fin(mix((scrape(.2, 3400 * r, 1900 * r, .08), 0, 0), (plate(1250 * r, .6, .16, .96, 9), .005, -4), (click(3000, 13000, .006), 0, 3), (K('melee_hit_light_1', 1.3 * r), 0, -7), (thud(210, 110, .12, .03), 0, -8)), .15))
    reg(f'melee_axe_{i}', '맞음', f'도끼: 콱 찍혀 쪼개짐 {i}', 'melee_hit_heavy_1', 'penetrate_2')(lambda r=r: fin(comp(mix((thud(190, 62, .28, .07), 0, 0), (click(500, 5200, .016), 0, 6), (plate(430 * r, .5, .1, .92), 0, -4), (K('melee_hit_heavy_1', 1.15 * r), 0, -5), (biquad(K('penetrate_2', 1.1), 'hp', 500), .05, -8), (grains(.45, 10, 1300, 3600, .1, .07), 0, -11)), .25), .15))
    reg(f'melee_mace_{i}', '맞음', f'철퇴: 낮게 쿵 하고 우그러짐 {i}', 'melee_hit_heavy_2', 'hitstop_heavy')(lambda r=r: fin(comp(mix((thud(115 * r, 34, .7, .2), 0, 1), (click(120, 1100, .03), 0, 6), (biquad(plate(96 * r, .9, .22, .84), 'lp', 1500), 0, -3), (biquad(fade(K('melee_hit_heavy_2', .62, 0, .55), .001, .3), 'lp', 2200), 0, -3)), .35), .2))
@reg('melee_plasma', '맞음', '플라즈마: 치이익 녹아내림', 'corrode_hit')
def _():
    t = T(1.3); arc = np.sign(np.sin(2 * np.pi * (118 + 9 * np.sin(2 * np.pi * 7 * t)) * t)) * (biquad(K7.rng.standard_normal(len(t)), 'lp', 60) > -.02) * np.exp(-t / .35)
    boil = np.clip(biquad(K7.rng.standard_normal(len(t)), 'lp', 30) * 12, -1, 1); sz = band(noise(1.3), 2600, 12500) * (.65 + .35 * boil) * np.exp(-t / .5) * np.minimum(1, t / .02)
    return fin(mix((norm(sz, 0), 0, 0), (norm(band(arc, 300, 5000), 0), 0, -6), (click(1500, 9000, .01), 0, 1), (splat(16, 180, 620, 1.0), .2, -9), (thud(150, 80, .15, .04), 0, -6)), .4)
for i, r in enumerate((1, .92), 1):
    reg(f'melee_spear_{i}', '맞음', f'유압 창: 텅 뚫고 압력이 빠짐 {i}', 'penetrate_1', 'asm_hiss')(lambda r=r: fin(comp(mix((thud(230, 75, .22, .05), 0, 1), (click(900, 7500, .008), 0, 5), (plate(720 * r, .4, .08, .93, 10), 0, -3), (biquad(K('penetrate_1', 1.25 * r), 'hp', 300), .02, -5), (hiss(.6, 1800, 9000, .16, .03), .1, -7), (K('asm_clamp', 1.2, .09, .12), .09, -8)), .25), .2), )
    reg(f'melee_lance_{i}', '맞음', f'랜스: 온몸으로 들이받는 큰 충돌 {i}', 'explosion_large_2', 'penetrate_3', 'melee_hit_heavy_1')(lambda r=r: fin(comp(mix((thud(135 * r, 30, 1.0, .26), 0, 1), (click(200, 4200, .04), 0, 7), (plate(150 * r, 1.1, .3, .94), 0, -3), (K('melee_hit_heavy_1', .7), 0, -4), (biquad(K('penetrate_3', .7 * r), 'hp', 250), .04, -3), (fade(biquad(K('explosion_large_2', .9, 0, .9), 'lp', 700), .02, .4), .02, -8), (grains(.9, 22, 700, 2800, .2, .08), 0, -11)), .35), .3))
    reg(f'melee_bardiche_{i}', '맞음', f'바디시: 길게 가르고 지나감 {i}', 'melee_hit_light_2')(lambda r=r: fin(mix((scrape(.55, 2100 * r, 620 * r, .22), 0, 0), (plate(560 * r, 1.0, .28, .95), .01, -5), (thud(170, 60, .25, .07), 0, -2), (click(900, 8000, .012), 0, 3), (K('melee_hit_light_2', .75), .02, -8)), .25))
reg('melee_halberd_chop', '맞음', '할버드 내려치기: 콰직', 'melee_hit_heavy_1', 'penetrate_2')(lambda: fin(comp(mix((thud(160, 45, .5, .13), 0, 1), (click(350, 4200, .024), 0, 6), (plate(300, .9, .2, .94), 0, -3), (K('melee_hit_heavy_1', .9), 0, -4), (biquad(K('penetrate_2', .85), 'hp', 350), .04, -6), (grains(.7, 14, 900, 3000, .15, .08), 0, -11)), .3), .25))
reg('melee_halberd_thrust', '맞음', '할버드 찌르기: 푹 꿰뚫음', 'penetrate_1')(lambda: fin(comp(mix((thud(210, 70, .25, .06), 0, 0), (click(900, 6500, .009), 0, 5), (plate(610, .7, .16, .95, 11), 0, -3), (scrape(.22, 1500, 900, .07), .03, -6), (biquad(K('penetrate_1', 1.05), 'hp', 300), .02, -5)), .25), .2))

# ── 격납고: 양손 무기가 두 칸을 잠금 / 방패와 창이 한 벌로 맞물림 ──
reg('asm_lock_two', '조립', '양손 무기: 잠금쇠 둘이 차례로 철컥, 쿵', 'asm_clamp', 'asm_drop_heavy', 'asm_hiss')(lambda: fin(comp(mix((K('asm_drop_heavy', .85, .1, .9), 0, 0), (K('asm_clamp', .8, .09), .16, -1), (K('asm_clamp', .68, .09), .36, 0), (thud(105, 42, .4, .11), .36, -2), (hiss(.45, 1500, 8000, .14, .02), .46, -10)), .25), .2))
reg('asm_pair', '조립', '방패와 창: 레일이 맞물려 드르륵 철컥', 'asm_ratchet', 'asm_clamp', 'shield_block_1')(lambda: fin(comp(mix((K('asm_ratchet', .85), 0, -3), (K('asm_clamp', .85, .09), .3, 0), (K('shield_block_1', .75), .31, -4), (thud(130, 55, .3, .08), .31, -2)), .25), .2))

if __name__ == '__main__':
    only = set(sys.argv[1:]); mp = ROOT + 'manifest.json'; man = json.load(open(mp)); by = {e['name']: e for e in man['sfx']}
    for name, cat, ko, kit, fn in REG:
        x = fn()
        if only and name not in only: continue   # 난수 순서가 같아야 같은 소리가 나오므로 만들기는 모두 함
        save(x, name, ROOT + 'sfx'); src = []
        for k in kit:
            for s in by[k]['sources']:
                if s not in src: src.append(s)
        by[name] = dict(name=name, cat=cat, ko=ko, dur=round(len(x) / SR, 2), sources=src + [['code', 'tools/sound/build_kit8.py (직접 만든 소리)']], loop=False, ogg=f'sfx/ogg/{name}.ogg', mp3=f'sfx/mp3/{name}.mp3')
        print(name, round(len(x) / SR, 2))
    man['sfx'] = list(by.values()); json.dump(man, open(mp, 'w'), ensure_ascii=False, indent=1)
