"""로봇 투기장 효과음 묶음 만들기.
CC0 원본을 잘라 겹치고(레이어링) 높이·음색을 바꿔 게임용 효과음을 만든다.
원본 목록과 출처는 sources.json, 결과는 kit/ogg, kit/mp3, kit/manifest.json.
"""
import sys, json, random
sys.path.insert(0, '/tmp/work')
from snd import *

random.seed(7)
REG = []
def reg(name, cat, ko, srcs):
    def deco(fn):
        REG.append(dict(name=name, cat=cat, ko=ko, srcs=srcs, fn=fn)); return fn
    return deco

FIRE = 'the-free-firearm-sound-library'
def fa(folder, f): return FA + folder + '/' + f

def shot(path, t, dur=0.9):
    return trim(load(path, max(0, t - 0.02), dur), -45)

# ---------------- 무기: 발사 ----------------
AK_SINGLES = [0.61, 3.256, 6.019, 9.155]
for i, t in enumerate(AK_SINGLES[:3]):
    def mk(t=t, i=i):
        crack = shot(fa('AK-47', 'C_28P.wav'), t, 0.7)
        crack = pitch(crack, [0.82, 0.86, 0.79][i])                 # 낮춰서 20mm 기관포 느낌
        crack = biquad(crack, 'lowshelf', 180, gain_db=2)
        thump = trim(load(P('GunShot.wav')), -40)[:int(0.35 * SR)]  # 함포 소리의 저음만
        thump = biquad(biquad(thump, 'lp', 220), 'lp', 220)
        mech = trim(load(P('lightclunk1.wav')), -40)                # 기계 장전 딸깍
        crack = biquad(crack, 'peak', 2500, q=1.0, gain_db=4)            # 폰에서도 들리게 중고음 '탕'
        y = mix((crack, 0, 0), (thump, 0, -12), (pitch(mech, 0.7), 0.05, -14))
        return norm(fade(comp(y, 0.35), 0.001, 0.12), -1)
    reg(f'sg_fire_{i+1}', '무기', f'소구경 발사 {i+1} (연사 때 번갈아 재생)',
        [(FIRE, 'AK-47 근거리 단발'), ('tiny-naval-battle-sounds-set', 'GunShot'), ('mechanical-sounds', 'lightclunk1')])(mk)

def mk_hc(var):
    cannon = trim(load(P('cannon_fire_1.ogg')), -45)
    cannon = pitch(cannon, [0.92, 0.86][var])
    crack = shot(fa('1917', 'B_24P.wav'), 1.308, 1.2)                  # 소총 근거리 '탕'이 앞머리 타격감
    crack = biquad(crack, 'hp', 300)
    slam = trim(load(P('metal_slam_01.ogg')), -40)                      # 포신 후퇴 금속음
    crack = biquad(crack, 'peak', 1800, q=0.8, gain_db=5)
    cannon = biquad(cannon, 'peak', 600, q=0.7, gain_db=6)        # 포성의 '쾅' 중음을 살림
    y = mix((cannon, 0, -4), (crack, 0, 2), (pitch(slam, 0.6), 0.03, -4))
    y = biquad(y, 'lowshelf', 90, gain_db=2)
    return norm(fade(comp(y, 0.5), 0.001, 0.6), -1)
reg('hc_fire_1', '무기', '대구경 발사 1', [('battle-at-sea', 'cannon_fire_1'), (FIRE, 'Springfield 1917 근거리'), ('100-cc0-metal-and-wood-sfx', 'metal_slam_01')])(lambda: mk_hc(0))
reg('hc_fire_2', '무기', '대구경 발사 2 (더 낮음)', [('battle-at-sea', 'cannon_fire_1'), (FIRE, 'Springfield 1917 근거리'), ('100-cc0-metal-and-wood-sfx', 'metal_slam_01')])(lambda: mk_hc(1))

@reg('missile_launch_1', '무기', '미사일 발사 (한 발)', [('rocket-launch', 'launch'), ('missile-sound', 'missile launch')])
def _():
    a = trim(load(P('launch.wav')), -45)[:int(2.4 * SR)]
    b = trim(load(P('missile launch.ogg')), -45)[:int(1.8 * SR)]
    return norm(fade(mix((a, 0, 0), (b, 0.0, -5)), 0.002, 0.6), -1)

@reg('missile_launch_2', '무기', '미사일 발사 (짧게, 일제 사격용)', [('missile-sound', 'missile launch'), ('Kenney Sci-fi Sounds', 'thrusterFire_000')])
def _():
    b = trim(load(P('missile launch.ogg')), -45)[:int(1.1 * SR)]
    t = trim(load(P('thrusterFire_000.ogg')), -45)[:int(1.0 * SR)]
    return norm(fade(mix((pitch(b, 1.1), 0, 0), (t, 0, -6)), 0.002, 0.35), -1)

@reg('missile_fly_loop', '무기', '미사일 비행 (반복)', [('rocket-engine', 'rocket_engine.001'), ('Kenney Sci-fi Sounds', 'spaceEngineSmall_000')])
def _():
    r = load(P('rocket_engine.001.wav'), 1.0, 3.0)
    s = load(P('spaceEngineSmall_000.ogg'))
    s = np.tile(s, int(3 * SR / len(s)) + 1)[:len(r)]
    return norm(loopify(mix((r, 0, 0), (s, 0, -8)), 0.3), -6)

@reg('chem_spray', '무기', '화학 무기 발사 (뿜기, 속성 공용)', [('steam-release-sounds', 'steam hisses #2'), ('40-cc0-water-splash-slime-sfx', 'slime_09')])
def _():
    h = trim(load(P('steam hisses - Marker #2.wav')), -45)[:int(0.9 * SR)]
    s = trim(load(P('slime_09.ogg')), -45)
    y = mix((biquad(h, 'lp', 5000), 0, 0), (pitch(s, 0.8), 0.02, -4))
    return norm(fade(y, 0.01, 0.3), -2)

for i, f in enumerate(['swish-3.wav', 'swish-7.wav']):
    @reg(f'melee_swing_light_{i+1}', '무기', f'근접 한손 휘두름 {i+1}', [('swishes-sound-pack', f.replace('.wav', '')), ('air-whoosh', 'whoosh2_0')])
    def _(f=f, i=i):
        a = trim(load(P(f)), -45)
        w = trim(load(P('whoosh2_0.wav')), -45)[:int(0.5 * SR)]
        return norm(fade(mix((pitch(a, 0.75), 0, 0), (pitch(w, 1.4), 0, -6)), 0.005, 0.1), -3)
for i in range(2):
    @reg(f'melee_swing_heavy_{i+1}', '무기', f'근접 양손 휘두름 {i+1} (무겁게)', [('air-whoosh', 'whoosh2_0'), ('swishes-sound-pack', 'swish-5')])
    def _(i=i):
        w = trim(load(P('whoosh2_0.wav')), -45)[:int(1.3 * SR)]
        a = trim(load(P('swish-5.wav')), -45)
        y = mix((pitch(w, [0.75, 0.68][i]), 0, 0), (pitch(a, 0.5), 0.25, -4))
        return norm(fade(biquad(y, 'lowshelf', 150, gain_db=5), 0.02, 0.25), -2)

# ---------------- 재장전·탄피 ----------------
@reg('sg_reload_out', '재장전', '소구경 탄창 빼기', [('gun-reload-sounds', 'assaultriflereload1')])
def _():
    x = load(P('assaultriflereload1_0.wav')); return norm(fade(trim(x[:int(0.7 * SR)], -40), 0.001, 0.05), -3)
@reg('sg_reload_in', '재장전', '소구경 탄창 넣기·장전 철컥', [('gun-reload-sounds', 'assaultriflereload1')])
def _():
    x = load(P('assaultriflereload1_0.wav')); return norm(fade(trim(x[int(0.7 * SR):], -40), 0.001, 0.08), -3)
@reg('hc_reload', '재장전', '대구경 장전 (무거운 포탄 밀어 넣기)', [('chain-winch-sounds', 'winch #7'), ('100-cc0-metal-and-wood-sfx', 'metal_close_01')])
def _():
    w = trim(load(P('winch - Marker #7.wav')), -40)[:int(0.9 * SR)]
    c = trim(load(P('metal_close_01.ogg')), -40)
    y = mix((pitch(w, 0.8), 0, -6), (pitch(c, 0.7), 0.7, 0))
    return norm(fade(y, 0.01, 0.2), -2)
@reg('hc_ready', '재장전', '대구경 장전 완료 "철컥" (피해라 신호)', [('mechanical-sounds', 'clank1'), ('100-cc0-metal-and-wood-sfx', 'lock_open_01')])
def _():
    a = trim(load(P('clank1.wav')), -40); b = trim(load(P('lock_open_01.ogg')), -40)
    y = mix((pitch(a, 0.75), 0, 0), (pitch(b, 0.85), 0.04, -3))
    return norm(fade(y, 0.001, 0.08), -2)
@reg('empty_click', '재장전', '탄 다 씀 (빈 격발)', [('7-mechanical-clicks-and-buzzes', 'mechanical_clicks-05')])
def _():
    return norm(fade(trim(load(P('mechanical_clicks-05.flac')), -40)), -6)
for i, f in enumerate(['workshop - clink1.wav', 'workshop - clink2.wav', 'workshop - clink3.wav']):
    @reg(f'casing_{i+1}', '재장전', f'탄피 떨어짐 {i+1}', [('68-workshop-sounds', f.replace('.wav', '').replace('workshop - ', ''))])
    def _(f=f, i=i):
        x = trim(load(P(f)), -45)[:int(0.6 * SR)]
        return norm(fade(pitch(x, [0.9, 1.05, 0.95][i]), 0.001, 0.15), -10)
@reg('casing_heavy', '재장전', '대구경 탄피 (큰 놋쇠통이 구름)', [('100-cc0-metal-and-wood-sfx', 'metal_falling_01')])
def _():
    x = trim(load(P('metal_falling_01.ogg')), -45)
    return norm(fade(pitch(x, 0.7), 0.001, 0.3), -6)

# ---------------- 맞는 소리 ----------------
RIC = ['pings and scrapes - Marker #25.wav', 'pings and scrapes - Marker #26.wav', 'bing1.wav']
for i, f in enumerate(RIC):
    @reg(f'ricochet_{i+1}', '맞음', f'튕김 {i+1} (관통 실패: 높은 깡 + 튀어 나가는 소리)', [('31-pings-and-metal-filing-sounds' if 'pings' in f else 'metal-impact-sounds', f.split('/')[-1].replace('.wav', '')), ('Kenney Sci-fi Sounds', 'impactMetal'), ('swishes-sound-pack', 'swish-11')])
    def _(f=f, i=i):
        ping = trim(load(P(f)), -45)[:int(0.8 * SR)]
        hit = trim(load(P(f'impactMetal_00{i}.ogg')), -45)
        whiz = pitch(trim(load(P('swish-11.wav')), -45), 1.6)
        y = mix((biquad(hit, 'hp', 600), 0, 0), (ping, 0.005, -3), (whiz, 0.06, -8))
        return norm(fade(y, 0.001, 0.2), -2)
for i in range(3):
    @reg(f'penetrate_{i+1}', '맞음', f'관통 {i+1} (낮은 쿵 + 금속 찢김)', [('impact', 'qubodupImpactMetal'), ('33-metal-clang-sounds-cast-iron-pans', 'clang #5/#7/#4'), ('scrapes', 'scrape-1'), ('100-cc0-metal-and-wood-sfx', 'metal_slam_01')])
    def _(i=i):
        thud = trim(load(P('qubodupImpactMetal.flac')), -45)
        clang = trim(load(P(['cast iron clangs - Marker #5.wav', 'cast iron clangs - Marker #7.wav', 'cast iron clangs - Marker #4.wav'][i])), -45)[:int(0.9 * SR)]
        tear = trim(load(P('scrape-1.wav')), -45)[:int(0.5 * SR)]
        slam = trim(load(P('metal_slam_01.ogg')), -45)
        r = [1.0, 0.9, 1.12][i]
        y = mix((pitch(thud, 0.8 * r), 0, 0), (pitch(clang, r), 0, 0), (pitch(slam, 0.75 * r), 0.005, -6), (biquad(tear, 'hp', 800), 0.04, -6))
        return norm(fade(comp(y, 0.3), 0.001, 0.25), -1)
for i, f in enumerate(['sword_clash.2.ogg', 'sword_clash.4.ogg']):
    @reg(f'melee_hit_light_{i+1}', '맞음', f'근접 한손 명중 "챙" {i+1}', [('20-sword-sound-effects-attacks-and-clashes', f.replace('.ogg', '')), ('impact', 'qubodupImpactMetal')])
    def _(f=f):
        a = trim(load(P(f)), -45); b = trim(load(P('qubodupImpactMetal.flac')), -45)
        return norm(fade(mix((pitch(a, 0.8), 0, 0), (b, 0, -2)), 0.001, 0.2), -1)
for i, f in enumerate(['Harder Metal Hits.wav', 'Hard Metal Hits.wav']):
    @reg(f'melee_hit_heavy_{i+1}', '맞음', f'근접 양손 명중 "쾅" {i+1}', [('hit-sounds', f.replace('.wav', '')), ('moving-boulder', 'boulder_drop')])
    def _(f=f):
        a = trim(load(P(f)), -45)[:int(0.6 * SR)]; b = trim(load(P('boulder_drop.ogg')), -45)
        return norm(fade(comp(mix((pitch(a, 0.7), 0, 0), (b, 0, -2)), 0.5), 0.001, 0.25), -1)
for i, f in enumerate(['cast iron clangs - Marker #22.wav', 'cast iron clangs - Marker #27.wav']):
    @reg(f'shield_block_{i+1}', '맞음', f'방패 막기 "텅" {i+1}', [('33-metal-clang-sounds-cast-iron-pans', f.split(' - ')[1].replace('.wav', '')), ('metal-impact-sounds', 'thud2')])
    def _(f=f):
        a = trim(load(P(f)), -45)[:int(1.4 * SR)]; b = trim(load(P('thud2.wav')), -45)
        return norm(fade(mix((pitch(a, 0.85), 0, 0), (b, 0, -1)), 0.001, 0.5), -1)
@reg('shield_break', '맞음', '방패 파괴', [('75-cc0-breaking-falling-hit-sfx', 'bfh1_metal_falling_01'), ('100-cc0-metal-and-wood-sfx', 'metal_falling_01'), ('Kenney Sci-fi Sounds', 'explosionCrunch_000')])
def _():
    a = trim(load(P('explosionCrunch_000.ogg')), -45); b = trim(load(P('bfh1_metal_falling_01.ogg')), -45); c = trim(load(P('metal_falling_01.ogg')), -45)
    return norm(fade(mix((a, 0, 0), (pitch(b, 0.8), 0.05, -3), (pitch(c, 0.75), 0.15, -6)), 0.001, 0.4), -1)

# ---------------- 폭발 ----------------
@reg('explosion_small_1', '폭발', '작은 폭발 1 (미사일 착탄)', [('tiny-naval-battle-sounds-set', 'ExplosionMetal'), ('Kenney Sci-fi Sounds', 'explosionCrunch_002')])
def _():
    a = trim(load(P('ExplosionMetal.wav')), -45); b = trim(load(P('explosionCrunch_002.ogg')), -45)
    return norm(fade(comp(mix((a, 0, 0), (b, 0, -4)), 0.4), 0.001, 0.4), -1)
@reg('explosion_small_2', '폭발', '작은 폭발 2', [('mechanical-explosion', 'mechanical_explosion'), ('Kenney Sci-fi Sounds', 'lowFrequency_explosion_000')])
def _():
    a = trim(load(P('mechanical_explosion.mp3')), -45); b = trim(load(P('lowFrequency_explosion_000.ogg')), -45)
    return norm(fade(comp(mix((a, 0, 0), (b, 0, -3)), 0.4), 0.001, 0.4), -1)
@reg('explosion_large_1', '폭발', '큰 폭발 1 (대구경 착탄)', [('battle-at-sea', 'cannon_hit_ship_short'), ('chunky-explosion', 'Chunky Explosion')])
def _():
    a = trim(load(P('cannon_hit_ship_short.ogg')), -45)[:int(2.6 * SR)]; b = trim(load(P('Chunky Explosion.mp3')), -45)[:int(2.6 * SR)]
    return norm(fade(comp(mix((a, 0, 0), (b, 0, -4)), 0.5), 0.001, 0.9), -1)
@reg('explosion_large_2', '폭발', '큰 폭발 2', [('battle-at-sea', 'cannon_hit_1'), ('Kenney Sci-fi Sounds', 'lowFrequency_explosion_001')])
def _():
    a = trim(load(P('cannon_hit_1.ogg')), -45)[:int(3.0 * SR)]; b = trim(load(P('lowFrequency_explosion_001.ogg')), -45)
    return norm(fade(comp(mix((a, 0, 0), (b, 0, -2)), 0.5), 0.001, 1.0), -1)
@reg('explosion_distant', '폭발', '먼 폭발 (화면 밖)', [('explosion-somewhere-far', 'explosion_somewhere_far')])
def _():
    return norm(fade(trim(load(P('explosion_somewhere_far.mp3')), -45), 0.01, 0.8), -4)
@reg('miss_ground', '폭발', '빗나간 탄이 바닥에 맞음', [('impact', 'qubodupImpactStone'), ('breaking-rock', 'rock_break')])
def _():
    a = trim(load(P('qubodupImpactStone.flac')), -45); b = trim(load(P('rock_break.ogg')), -45)
    return norm(fade(mix((a, 0, 0), (b, 0.01, -5)), 0.001, 0.2), -4)

# ---------------- 화학 속성 ----------------
@reg('fire_ignite', '속성', '화염: 불붙음 "화르륵"', [('flare-ignition', 'ignition'), ('catching-fire', 'flame')])
def _():
    a = trim(load(P('ignition.flac')), -45); b = trim(load(P('flame.ogg')), -45)
    return norm(fade(mix((a, 0, 0), (pitch(b, 0.8), 0, -2)), 0.005, 0.3), -2)
@reg('fire_loop', '속성', '화염: 타는 동안 (반복)', [('fire-crackling', 'fire-1')])
def _():
    return norm(loopify(load(P('fire-1.ogg')), 0.4), -8)
@reg('elec_hit', '속성', '전기: 방전 "찌직"', [('electricity-game-sound-pack', 'hit / groundhit')])
def _():
    a = trim(load(P('hit.wav')), -45)[:int(1.0 * SR)]; b = trim(load(P('groundhit.wav')), -45)
    return norm(fade(mix((a, 0, 0), (b, 0, -3)), 0.001, 0.3), -2)
@reg('elec_loop', '속성', '전기: 머리 고장 중 지직거림 (반복)', [('electricity-game-sound-pack', 'crackleelectricityloop'), ('electric-buzz', 'buzz')])
def _():
    a = load(P('crackleelectricityloop.wav')); a = np.tile(a, 5)
    b = load(P('buzz.ogg')); b = np.tile(b, 3)[:len(a)]
    return norm(loopify(mix((a, 0, 0), (b, 0, -6))[:len(a)], 0.1), -10)
@reg('corrode_hit', '속성', '부식: 맞음 "치익"', [('40-cc0-water-splash-slime-sfx', 'slime_10'), ('steam-release-sounds', 'steam hisses #1')])
def _():
    a = trim(load(P('slime_10.ogg')), -45); h = trim(load(P('steam hisses - Marker #1.wav')), -45)[:int(1.0 * SR)]
    return norm(fade(mix((a, 0, 0), (biquad(h, 'lp', 4000), 0.05, -6)), 0.002, 0.4), -2)
@reg('corrode_loop', '속성', '부식: 녹는 동안 보글보글 (반복)', [('40-cc0-water-splash-slime-sfx', 'loop_bubbles_02')])
def _():
    return norm(loopify(biquad(load(P('loop_bubbles_02.ogg')), 'lp', 2500), 0.3), -12)
@reg('ice_hit', '속성', '빙결: 얼어붙음 "쩡"', [('freeze-spell-0', 'freeze'), ('ice-breakingshattering', 'LedasLuzta')])
def _():
    a = trim(load(P('freeze.wav')), -45)[:int(1.2 * SR)]; b = trim(load(P('LedasLuzta.ogg')), -45)
    return norm(fade(mix((b, 0, 0), (a, 0.02, -4)), 0.001, 0.4), -2)
@reg('ice_shatter', '속성', '빙결: 풀릴 때 깨짐', [('ice-breakingshattering', 'LedasLuzta33')])
def _():
    return norm(fade(trim(load(P('LedasLuzta33.ogg')), -45), 0.001, 0.3), -3)

# ---------------- 파손·상태 ----------------
@reg('weakpoint_break', '파손', '약점 게이지 터짐 (경고음 + 큰 스파크)', [('short-alarm', 'alarm'), ('electricity-game-sound-pack', 'death_1'), ('impact', 'qubodupImpactMetal')])
def _():
    al = trim(load(P('alarm.ogg')), -45)[:int(0.8 * SR)]; sp = trim(load(P('death_1.wav')), -45); th = trim(load(P('qubodupImpactMetal.flac')), -45)
    return norm(fade(mix((th, 0, 0), (sp, 0, -3), (al, 0.05, -6)), 0.001, 0.3), -1)
@reg('part_break', '파손', '부위 완전 파손 (금속이 떨어져 나감)', [('75-cc0-breaking-falling-hit-sfx', 'bfh1_metal_falling_02'), ('100-cc0-metal-and-wood-sfx', 'metal_slam_01')])
def _():
    a = trim(load(P('metal_slam_01.ogg')), -45); b = trim(load(P('bfh1_metal_falling_02.ogg')), -45)
    return norm(fade(mix((pitch(a, 0.7), 0, 0), (pitch(b, 0.75), 0.08, -2)), 0.001, 0.4), -1)
@reg('head_glitch', '파손', '머리 고장 (잡음 + 삐비빅 경보)', [('Kenney Interface Sounds', 'glitch_002'), ('50-cc0-sci-fi-sfx', 'retro_beep_02')])
def _():
    g = trim(load(P('glitch_002.ogg')), -45); b = trim(load(P('retro_beep_02.ogg')), -45)
    y = mix((g, 0, 0), (b, 0.05, -5), (b, 0.2, -5), (b, 0.35, -5))
    return norm(fade(y, 0.001, 0.15), -3)
@reg('robot_down', '파손', '로봇 전투 불능 (큰 폭발 → 기계가 꺼짐)', [('electricity-game-sound-pack', 'deathboom'), ('machine-shutting-down', 'MachinePowerOff'), ('battle-at-sea', 'cannon_hit_ship_short')])
def _():
    a = trim(load(P('cannon_hit_ship_short.ogg')), -45)[:int(2.5 * SR)]; b = trim(load(P('MachinePowerOff.ogg')), -45); c = trim(load(P('deathboom.wav')), -45)[:int(3 * SR)]
    return norm(fade(comp(mix((a, 0, 0), (c, 0, -4), (b, 0.6, -2)), 0.4), 0.001, 1.0), -1)
@reg('overload_creak', '파손', '과적 삐걱 (하중 초과로 금속이 신음)', [('31-pings-and-metal-filing-sounds', 'scrape #19'), ('chain-winch-sounds', 'winch #9')])
def _():
    a = trim(load(P('pings and scrapes - Marker #19.wav')), -45)[:int(1.6 * SR)]; b = trim(load(P('winch - Marker #9.wav')), -45)[:int(1.2 * SR)]
    return norm(fade(mix((pitch(a, 0.55), 0, 0), (pitch(b, 0.5), 0.2, -8)), 0.05, 0.4), -4)
@reg('splash_sink', '파손', '침수 (풍덩 + 거품 + 합선)', [('tiny-naval-battle-sounds-set', 'WaterSurfaceExplosion01'), ('40-cc0-water-splash-slime-sfx', 'splash_04, bubble_01'), ('electricity-game-sound-pack', 'powerdown')])
def _():
    a = trim(load(P('WaterSurfaceExplosion01.wav')), -45); b = trim(load(P('splash_04.ogg')), -45); c = trim(load(P('bubble_01.ogg')), -45); d = trim(load(P('powerdown.wav')), -45)
    return norm(fade(mix((b, 0, 0), (a, 0, -2), (c, 0.7, -6), (c, 1.0, -8), (d, 0.5, -10)), 0.001, 0.6), -1)
@reg('knockback_scrape', '파손', '밀려남 (발이 바닥을 긁음)', [('68-workshop-sounds', 'dragging metal')])
def _():
    x = load(P('workshop - dragging metal.wav'), 2.0, 0.8)
    return norm(fade(pitch(x, 0.8), 0.02, 0.3), -4)
@reg('hitstop_thump', '파손', '적중 멈춤 순간의 짧은 저음 (큰 한 방에만)', [('직접 생성', '사인파 55Hz')])
def _():
    t = np.arange(int(0.18 * SR)) / SR
    y = np.sin(2 * np.pi * (70 - 120 * t) * t) * np.exp(-t / 0.05)
    return norm(y, -3)

# ---------------- 움직임 ----------------
STEPS = ['metal_steps_03.wav', 'metal_steps_09.wav', 'metal_steps_14.wav', 'metal_steps_22.wav']
for i, f in enumerate(STEPS):
    @reg(f'step_biped_{i+1}', '움직임', f'이족 발소리 {i+1}', [('metal-footsteps-on-concrete', f.replace('.wav', '')), ('mech-stomp-step-sound', 'stomp')])
    def _(f=f, i=i):
        a = trim(load(P(f)), -45); s = trim(load(P('stomp.ogg')), -45)
        y = mix((pitch(a, 0.7), 0, 0), (pitch(s, [1.1, 1.0, 1.15, 1.05][i]), 0, -4))
        return norm(fade(y, 0.001, 0.12), -4)
for i in range(2):
    @reg(f'step_heavy_{i+1}', '움직임', f'무거운 발소리 (4족·큰 기체) {i+1}', [('mech-stomp-step-sound', 'stomp'), ('moving-boulder', 'boulder_drop'), ('metal-footsteps-on-concrete', 'metal_steps_25')])
    def _(i=i):
        s = trim(load(P('stomp.ogg')), -45); b = trim(load(P('boulder_drop.ogg')), -45); m = trim(load(P('metal_steps_25.wav')), -45)
        y = mix((pitch(s, [0.8, 0.72][i]), 0, 0), (b, 0, -5), (pitch(m, 0.6), 0, -3))
        return norm(fade(y, 0.001, 0.2), -3)
@reg('track_loop', '움직임', '캐터필러 굴러감 (반복) — 금속 덜컥임과 엔진 저음을 겹쳐 만듦', [('metal-footsteps-on-concrete', 'metal_steps_01~12'), ('steam-boiler-sound-loop', 'generator_loop'), ('chain-winch-sounds', 'winch #8')])
def _():
    L = 3.0; n = int(L * SR); y = np.zeros(n)
    eng = load(P('generator_loop.wav'), 3.0, L); eng = biquad(eng, 'lp', 300)
    w = load(P('winch - Marker #8.wav'))[:n]; w = np.pad(w, (0, max(0, n - len(w))))[:n]
    clicks = [pitch(trim(load(P(f'metal_steps_{k:02d}.wav')), -45), 1.2) for k in range(1, 13)]
    t = 0.0; k = 0
    while t < L - 0.1:
        c = clicks[k % 12]; i0 = int(t * SR); y[i0:i0 + len(c)] += c[:max(0, n - i0)] * (0.6 + 0.4 * random.random())
        t += 0.085 + 0.01 * random.random(); k += 1
    out = mix((y, 0, -2), (eng, 0, 0), (biquad(w, 'lp', 2000), 0, -12))[:n]
    return norm(loopify(out, 0.25), -6)
for i, (f, r) in enumerate([('motor_looping.mp3', 0.7), ('sci-fi 1_2.wav', 0.8), ('fan_interval.wav', 1.3)]):
    @reg(f'servo_{i+1}', '움직임', f'관절 모터 "위잉" {i+1}', [({'motor_looping.mp3': 'motor-sound-effect', 'sci-fi 1_2.wav': 'sci-fi-vehicle-sound', 'fan_interval.wav': 'defect-motor-loop'}[f], f.rsplit('.', 1)[0])])
    def _(f=f, r=r):
        x = trim(load(P(f)), -45)[:int(0.9 * SR)]
        return norm(fade(biquad(pitch(x, r), 'hp', 120), 0.05, 0.2), -9)
@reg('turret_turn_loop', '움직임', '몸통 회전 (반복, 느린 기체는 낮게 재생)', [('motor-sound-effect', 'motor_looping'), ('Kenney Sci-fi Sounds', 'engineCircular_001')])
def _():
    m = load(P('motor_looping.mp3')); m = np.tile(m, 3)
    e = load(P('engineCircular_001.ogg')); e = np.tile(e, int(len(m) / len(e)) + 1)[:len(m)]
    return norm(loopify(mix((pitch(m, 0.55), 0, 0), (e[:int(len(m) / 0.55)], 0, -6)), 0.2), -10)
@reg('land', '움직임', '착지·넘어짐 "쿵"', [('jump-landing', 'Jump 1'), ('100-cc0-metal-and-wood-sfx', 'metal_slam_01'), ('metal-footsteps-on-concrete', 'metal_steps_25')])
def _():
    a = trim(load(P('Jump 2.wav')), -45); b = trim(load(P('metal_slam_01.ogg')), -45); c = trim(load(P('metal_steps_25.wav')), -45)
    return norm(fade(comp(mix((a, 0, 0), (pitch(b, 0.6), 0, -3), (pitch(c, 0.5), 0.01, -4)), 0.4), 0.001, 0.3), -1)
@reg('entrance', '움직임', '등장 (기동 → 증기 → 착지)', [('electricity-game-sound-pack', 'powerup'), ('steam-release-sounds', 'steam hisses #3'), ('mech-stomp-step-sound', 'stomp')])
def _():
    p = trim(load(P('powerup.wav')), -45); h = trim(load(P('steam hisses - Marker #3.wav')), -45); s = trim(load(P('stomp.ogg')), -45)
    return norm(fade(mix((p, 0, 0), (biquad(h, 'lp', 5000), 1.0, -8), (pitch(s, 0.7), 1.6, 0)), 0.01, 0.4), -1)

# ---------------- 건물·기물 ----------------
for i, (f, r) in enumerate([('crack03.mp3.flac', 0.8), ('rock_break.ogg', 0.7)]):
    @reg(f'building_crack_{i+1}', '건물', f'균열 {i+1}', [('35-wooden-crackshitsdestructions' if 'crack' in f else 'breaking-rock', f.split('.')[0]), ('impact', 'qubodupImpactStone')])
    def _(f=f, r=r):
        a = trim(load(P(f)), -45)[:int(1.4 * SR)]; b = trim(load(P('qubodupImpactStone.flac')), -45)
        return norm(fade(mix((pitch(a, r), 0, 0), (b, 0, -4)), 0.001, 0.3), -2)
@reg('building_collapse_1', '건물', '건물 붕괴 (크게)', [('cave-in', 'cave_in'), ('battle-at-sea', 'cannon_hit_wall_no_splash'), ('electricity-game-sound-pack', 'deathboom')])
def _():
    a = trim(load(P('cave_in_-_starninjas.ogg')), -45); b = trim(load(P('cannon_hit_wall_no_splash.ogg')), -45); c = trim(load(P('deathboom.wav')), -45)[:int(2.5 * SR)]
    return norm(fade(comp(mix((b, 0, 0), (pitch(a, 0.75), 0.05, 0), (biquad(c, 'lp', 200), 0, -4)), 0.4), 0.001, 1.2), -1)
@reg('building_collapse_2', '건물', '벽 무너짐 (작게)', [('battle-at-sea', 'cannon_hit_wall_1'), ('75-cc0-breaking-falling-hit-sfx', 'bfh1_falling_04')])
def _():
    a = trim(load(P('cannon_hit_wall_no_splash.ogg')), -45); b = trim(load(P('bfh1_falling_04.ogg')), -45)
    return norm(fade(mix((pitch(a, 0.9), 0, 0), (pitch(b, 0.7), 0.25, -3)), 0.001, 0.6), -2)
for i, (f, r) in enumerate([('bfh1_falling_01.ogg', 0.6), ('stone rock or wood moved sound.wav', 0.8)]):
    @reg(f'debris_{i+1}', '건물', f'잔해 떨어짐 {i+1}', [('75-cc0-breaking-falling-hit-sfx' if 'bfh' in f else 'stone-rock-or-wood-moved-sound', f.rsplit('.', 1)[0])])
    def _(f=f, r=r):
        try: x = trim(load(P(f)), -45)
        except KeyError: x = trim(load(P('move_boulder.ogg')), -45)
        return norm(fade(pitch(x, r)[:int(1.5 * SR)], 0.001, 0.3), -4)
@reg('dust_settle', '건물', '먼지 가라앉음 (무너진 뒤 여운)', [('cave-in', 'cave_in 뒷부분')])
def _():
    x = load(P('cave_in_-_starninjas.ogg'), 1.8, 2.4)
    return norm(fade(biquad(x, 'lp', 1500), 0.3, 1.0), -10)
@reg('tree_fire', '건물', '나무·숲에 불 번짐', [('synthesized-fire-sound-effect', 'fire_sound_effect')])
def _():
    return norm(fade(load(P('fire_sound_effect.mp3'), 0.5, 3.0), 0.3, 0.8), -6)

# ---------------- 연출·화면 ----------------
@reg('cutin_whoosh', '연출', '대사·궁극기 컷인 "샥"', [('air-whoosh', 'whoosh2_0'), ('63-digital-sound-effects-lasers-phasers-space-etc', 'phaserUp2')])
def _():
    w = trim(load(P('whoosh2_0.wav')), -45)[:int(0.7 * SR)]; p = trim(load(P('phaserUp2.mp3')), -45)
    return norm(fade(mix((pitch(w, 1.6), 0, 0), (p, 0.05, -8)), 0.005, 0.15), -2)
@reg('ult_ready', '연출', '궁극기 준비됨 "띠링"', [('Kenney Interface Sounds', 'confirmation_002'), ('63-digital-sound-effects-lasers-phasers-space-etc', 'pepSound3')])
def _():
    a = trim(load(P('confirmation_002.ogg')), -45); b = trim(load(P('pepSound3.mp3')), -45)
    return norm(fade(mix((a, 0, 0), (b, 0.08, -6)), 0.001, 0.2), -3)
@reg('ult_charge', '연출', '궁극기 접근·기 모으기', [('electricity-game-sound-pack', 'chargestart'), ('Kenney Sci-fi Sounds', 'thrusterFire_003')])
def _():
    a = trim(load(P('chargestart.wav')), -45)[:int(2.0 * SR)]; b = trim(load(P('thrusterFire_003.ogg')), -45)[:int(1.4 * SR)]
    return norm(fade(mix((a, 0, 0), (b, 0.6, -4)), 0.05, 0.3), -2)
@reg('ult_freeze', '연출', '흑백 정지 "키잉" (모든 소리를 끊고 이것만)', [('직접 생성', '사인파 3.2kHz + 6.4kHz')])
def _():
    t = np.arange(int(1.0 * SR)) / SR
    y = (np.sin(2 * np.pi * 3200 * t) + 0.3 * np.sin(2 * np.pi * 6400 * t)) * np.minimum(1, t / 0.01) * np.exp(-t / 0.45)
    return norm(y, -9)
@reg('dmg_count', '연출', '피해 숫자 쌓이는 "다다닥"', [('Kenney Interface Sounds', 'click_002')])
def _():
    c = trim(load(P('click_002.ogg')), -45)
    return norm(mix(*[(pitch(c, 1 + k * 0.04), k * 0.045, -k * 0.3) for k in range(14)]), -6)
@reg('ui_click', '화면', '버튼 누름', [('Kenney Interface Sounds', 'click_001')])
def _(): return norm(trim(load(P('click_001.ogg')), -45), -6)
@reg('ui_back', '화면', '뒤로 가기', [('Kenney Interface Sounds', 'back_002')])
def _(): return norm(trim(load(P('back_002.ogg')), -45), -6)
@reg('ui_error', '화면', '안 되는 버튼 / 33성 초과', [('Kenney Interface Sounds', 'error_004')])
def _(): return norm(trim(load(P('error_004.ogg')), -45), -6)
@reg('ui_open', '화면', '창 열기', [('Kenney Interface Sounds', 'maximize_003')])
def _(): return norm(trim(load(P('maximize_003.ogg')), -45), -6)
@reg('ui_close', '화면', '창 닫기', [('Kenney Interface Sounds', 'close_002')])
def _(): return norm(trim(load(P('close_002.ogg')), -45), -6)
@reg('part_attach', '조립', '부품 끼우기 "철컹"', [('mechanical-sounds', 'clank1'), ('100-cc0-metal-and-wood-sfx', 'metal_close_01')])
def _():
    a = trim(load(P('clank1.wav')), -45); b = trim(load(P('metal_close_01.ogg')), -45)
    return norm(fade(mix((pitch(b, 0.8), 0, 0), (a, 0.01, -3)), 0.001, 0.15), -3)
@reg('part_detach', '조립', '부품 빼기', [('100-cc0-metal-and-wood-sfx', 'metal_open_01')])
def _(): return norm(fade(pitch(trim(load(P('metal_open_01.ogg')), -45), 0.85), 0.001, 0.15), -4)
@reg('overload_alarm', '조립', '하중 초과 경고 (한 번만)', [('short-alarm', 'alarm'), ('31-pings-and-metal-filing-sounds', 'scrape #19')])
def _():
    a = trim(load(P('alarm.ogg')), -45); b = trim(load(P('pings and scrapes - Marker #19.wav')), -45)[:int(1.2 * SR)]
    return norm(fade(mix((pitch(a, 0.8), 0, 0), (pitch(b, 0.5), 0, -10)), 0.005, 0.3), -4)
@reg('round_start_bell', '경기', '라운드 시작 공', [('100-cc0-sfx', 'gong_02'), ('Kenney Fighter voice', 'fight')])
def _():
    g = trim(load(P('gong_02.ogg')), -45)
    return norm(fade(pitch(g, 0.9), 0.001, 0.4), -2)

VOICE = {'voice_ready': ('ready.ogg', '아나운서 "Ready"'), 'voice_fight': ('fight.ogg', '아나운서 "Fight!"'),
         'voice_round_1': ('round_1.ogg', '아나운서 "Round 1"'), 'voice_round_2': ('round_2.ogg', '아나운서 "Round 2"'),
         'voice_final_round': ('final_round.ogg', '아나운서 "Final round"'), 'voice_winner': ('winner.ogg', '아나운서 "Winner"')}
for k, (f, ko) in VOICE.items():
    @reg(k, '목소리', ko + ' (영어, 임시)', [('voiceover-pack-fighter-40-taunts', f.replace('.ogg', ''))])
    def _(f=f):
        c = [p for p in FILES.get(f, []) if 'fighter' in p] if FILES else []
        if not c: P(f); c = [p for p in FILES[f] if 'fighter' in p]
        return norm(trim(load(c[0]), -45), -2)
for k, f, ko in [('jingle_gacha_low', 'jingles_HIT01.ogg', '뽑기 공개 0.5~2성'), ('jingle_gacha_mid', 'jingles_HIT11.ogg', '뽑기 공개 2.5~4성'), ('jingle_gacha_high', 'jingles_HIT15.ogg', '뽑기 공개 4.5~5성')]:
    @reg(k, '경기', ko, [('85-short-music-jingles', f.replace('.ogg', ''))])
    def _(f=f): return norm(trim(load(P(f)), -50), -2)

if __name__ == '__main__':
    only = set(sys.argv[1:])
    man = []
    for r in REG:
        if only and r['name'] not in only: continue
        try:
            x = r['fn']()
            save(x, r['name'])
            man.append(dict(name=r['name'], cat=r['cat'], ko=r['ko'], dur=round(len(x) / SR, 2), sources=r['srcs']))
            print('ok', r['name'], round(len(x) / SR, 2))
        except Exception as e:
            print('FAIL', r['name'], repr(e))
    if not only:
        json.dump(man, open('/tmp/work/kit/manifest.json', 'w'), ensure_ascii=False, indent=1)
