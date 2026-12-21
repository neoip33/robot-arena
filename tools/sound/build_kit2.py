"""3단계 추가 효과음: Freesound CC0 원본(소리 번호는 sources에 'freesound:번호')."""
import sys, json, random
sys.path.insert(0, '/tmp/work')
from snd import *
random.seed(11)
FSI = json.load(open('/tmp/work/fs_res.json'))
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
# ---- 대포 ----
@reg('hc_fire_3', '무기', '대구경 발사 3 (중포, 묵직한 꼬리)', [441373, 853281])
def _(): return fin(weight(mix((F(441373), 0, 0), (pitch(trim(F(853281), -45), .95), 0.01, -4)), 2, (900, 3)), 0.3)
@reg('hc_fire_4', '무기', '대구경 발사 4 (곡사포)', [175430, 702245])
def _(): return fin(weight(mix((pitch(F(175430), .9), 0, 0), (trim(F(702245), -45), 0.02, -6)), 2, (700, 2)), 0.3)
simple('hc_fire_5', '무기', '대구경 발사 5 (전차포)', 127845, 0, 2.6, 0.5, w=(1, (1500, 2)))
simple('hc_fire_6', '무기', '대구경 발사 6 (야포)', 239137, 0, 3.0, 0.6, w=(1, (1200, 2)))
# ---- 폭발 ----
simple('explosion_large_3', '폭발', '큰 폭발 3', 587193, fo=0.4, w=(2, None))
@reg('explosion_large_4', '폭발', '큰 폭발 4 (낮고 길게)', [182429, 587194])
def _(): return fin(weight(mix((F(182429), 0, 0), (F(587194), 0.0, -3)), 2, (1500, 2)), 0.6)
simple('explosion_huge', '폭발', '아주 큰 폭발 (결정타·탄약고 유폭)', 189779, 0, 4.5, 1.2, w=(1, (1200, 3)))
simple('explosion_distant_2', '폭발', '먼 곳 폭발 2', 372086, fo=0.6, w=(0, (800, 4)))
# ---- 건물 4단계 ----
@reg('building_crack_3', '건물', '건물 금감 3 (온전→흠집: 돌 조각 떨어짐)', [105287, 232137])
def _(): return fin(mix((F(105287), 0, 0), (trim(F(232137), -45), 0.08, -3)), 0.2)
simple('building_half_1', '건물', '건물 반파 1 (흠집→반파: 벽이 무너져 내림)', 829103, 0.2, None, 0.4, w=(2, (900, 3)))
@reg('building_half_2', '건물', '건물 반파 2 (큰 덩어리 + 벽돌)', [703248, 418861])
def _(): return fin(mix((F(703248), 0, 0), (F(418861), 0.15, -6)), 0.4)
@reg('building_collapse_3', '건물', '건물 무너짐 3 (반파→잔해)', [712918, 703247])
def _(): return fin(weight(mix((F(712918), 0, 0), (F(703247), 0.05, -4)), 2, (1000, 2)), 0.6)
simple('building_collapse_4', '건물', '건물 무너짐 4 (길게)', 845932, 0, 6.0, 1.5, w=(2, None))
simple('building_collapse_5', '건물', '건물 무너짐 5 (폭발과 함께)', 132929, 0, 6.0, 1.5, w=(2, (900, 3)))
simple('debris_3', '건물', '잔해 떨어짐 3', 567251, fo=0.3)
simple('debris_4', '건물', '잔해 떨어짐 4', 567249, fo=0.3)
simple('glass_break_1', '건물', '유리 깨짐 1', 221528, fo=0.3)
simple('glass_break_2', '건물', '유리 깨짐 2 (창문)', 448004, 0, 2.6, 0.5)
simple('glass_break_3', '건물', '콘크리트와 유리 와르르', 321143, fo=0.5)
simple('dust_settle_2', '건물', '무너진 뒤 돌 부스러짐 (길게)', 155934, 3.0, 10.0, 2.0, lp=7000)
# ---- 미사일 ----
simple('missile_launch_3', '무기', '미사일 발사 3 (다연장)', 854476, 0, 3.6, 0.8, w=(1, None))
simple('missile_launch_4', '무기', '미사일 발사 4', 151858, 0, None, 0.6, w=(1, None))
@reg('missile_launch_5', '무기', '미사일 발사 5 (짧고 날카롭게)', [521377, 259285])
def _(): return fin(mix((F(521377), 0, 0), (trim(F(259285), -45), 0.0, -6)), 0.4)
def salvo(n, gap):
    srcs = [trim(F(854476, 0, 1.6), -45), trim(F(151858, 0, 1.6), -45), trim(F(521377), -45)]
    L = []
    for k in range(n):
        x = pitch(srcs[k % 3], random.uniform(.92, 1.08)); x = fade(x, 0.002, 0.4)
        L.append((x / max(1e-9, np.max(np.abs(x))), k * gap + random.uniform(0, .03), -5 - k * .3))
    return fin(mix(*L), 0.8)
@reg('missile_salvo_4', '무기', '미사일 일제사격 4발', [854476, 151858, 521377])
def _(): return salvo(4, 0.16)
@reg('missile_salvo_8', '무기', '미사일 일제사격 8발', [854476, 151858, 521377])
def _(): return salvo(8, 0.11)
simple('missile_incoming', '무기', '미사일 날아옴 (휘익)', 719426, 0.1, 1.9, 0.3)
simple('missile_smoke', '무기', '미사일 연기 쉭 (발사 뒤 꼬리)', 416080, 0, 2.5, 1.2, lp=5000, w=(0, (2500, 3)))
# ---- 움직임 ----
for k, i in enumerate([813053, 813054, 813055, 813056, 211957, 213041]):
    on = {813053: .25, 813054: .34, 813055: .44, 813056: .55}.get(i, 0)
    simple(f'step_mech_{k+1}', '움직임', f'큰 로봇 발걸음 {k+1} (이족)', i, max(0, on - .03), 1.1, 0.25, r=.92, w=(2, (900, 2)))
for k, t in enumerate([0.14, 0.62, 1.55, 1.99]):
    simple(f'step_quad_{k+1}', '움직임', f'4족 발걸음 {k+1} (가볍고 빠름)', 557594, max(0, t - .03), .45, 0.12, r=.85, lp=6000, w=(3, (700, 3)))
@reg('track_loop_2', '움직임', '캐터필러 굴러감 2 (실제 궤도 녹음, 반복)', [329800])
def _(): return norm(loopify(biquad(F(329800, 1.0, 11.0), 'lowshelf', 120, gain_db=2), 0.4), -3)
simple('track_start', '움직임', '캐터필러 출발', 849062, fo=0.5)
simple('servo_4', '움직임', '관절 모터 4 (짧게)', 264592, fo=0.1)
simple('servo_5', '움직임', '로봇 몸 움직임 (철컥 위잉)', 505670, fo=0.1)
simple('hydraulic_1', '움직임', '유압 피스톤', 212941, 0.25, 0.9, 0.1)
simple('hydraulic_2', '움직임', '유압 해치 쉬익', 402500, fo=0.3, lp=8000)
# ---- 궁극기 ----
simple('ult_charge_2', '연출', '궁극기 모으기 2 (애니풍)', 676451, fo=0.2)
simple('ult_charge_3', '연출', '궁극기 모으기 3 (길게 차오름)', 610361, 0, 3.2, 0.3)
simple('ult_impact_1', '연출', '궁극기 결정타 1 (극적인 쾅)', 222517, 0, 4.5, 1.2)
simple('ult_impact_2', '연출', '궁극기 결정타 2 (금관 쾅)', 427803, fo=1.0)
simple('ult_impact_3', '연출', '궁극기 결정타 3 (영화풍)', 177242, 1.1, 5.0, 1.2)
simple('ult_braam', '연출', '궁극기 시작 "부와앙"', 431316, 0.7, 4.5, 1.2)
simple('ult_riser', '연출', '궁극기 차오름 → 쾅', 685256, fo=0.5)
simple('ult_shockwave', '연출', '충격파', 366091, fo=0.6)
simple('ult_emp', '연출', '전기 궁극기 펑', 881278, fo=0.5)
# ---- 화면·뽑기 ----
simple('ui_hover', '화면', '버튼 위에 올림', 237422, fo=0.02)
simple('ui_confirm', '화면', '확인 (미래형 차임)', 886119, fo=0.1)
simple('ui_click_2', '화면', '부드러운 클릭', 528561, fo=0.02)
simple('ui_notify', '화면', '알림 (미래형)', 657945, fo=0.2)
simple('ui_scan', '화면', '정보 보기 (미래형)', 367997, fo=0.1)
simple('gacha_open', '뽑기', '뽑기 상자 열림', 771164, fo=0.2)
simple('gacha_reveal', '뽑기', '부품 공개 반짝', 715067, fo=0.3)
simple('gacha_rare', '뽑기', '희귀 부품 (3~4성)', 659677, fo=0.3)
simple('gacha_legend', '뽑기', '전설 부품 (4.5~5성)', 475889, fo=0.6)
simple('gacha_success', '뽑기', '합성 성공', 456965, fo=0.4)
# ---- 관중 ----
simple('crowd_cheer_1', '경기', '관중 함성 1 (승리·결정타)', 365132, 0, 6.0, 2.0)
simple('crowd_cheer_2', '경기', '관중 함성 2 (박수)', 221567, 0, 6.0, 2.0)
simple('crowd_gasp', '경기', '관중 놀람 (약점 파손·역전)', 324898, fo=0.6)
@reg('crowd_loop', '경기', '경기장 관중 웅성 (반복)', [424295])
def _(): return norm(loopify(F(424295, 2.0, 20.0), 1.0), -6)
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
