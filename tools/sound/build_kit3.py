"""3단계 추가 효과음: Freesound CC0 원본(소리 번호는 sources에 'freesound:번호')."""
import sys, json, random
sys.path.insert(0, '/tmp/work')
from snd import *
random.seed(11)
FSI = sum((json.load(open(f'/tmp/work/{f}')) for f in ('fs_res.json','fs_res2.json','fs_res3.json')), [])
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
# ---- 점령된 도시 분위기 (반복) ----
loopsrc('amb_city_ruins', '분위기', '점령된 도시: 폐허 바람 (반복)', 69509, xf=1.0)
loopsrc('amb_eerie_wind', '분위기', '점령된 도시: 으스스한 바람 (반복)', 269591, xf=1.5)
loopsrc('amb_abandoned', '분위기', '점령된 도시: 버려진 구역 웅웅 (반복)', 708957, xf=1.0)
loopsrc('amb_war_distant', '분위기', '점령된 도시: 먼 전투 소리 (반복)', 840492, xf=1.5)
simple('siren_air_raid', '분위기', '공습 사이렌 (AI 습격 경보)', 45933, fo=1.0)
# ---- 저항군 기지 ----
loopsrc('amb_bunker', '분위기', '저항군 기지: 벙커 (반복)', 576115, xf=1.5)
loopsrc('amb_base_hum', '분위기', '저항군 기지: 설비 웅웅 (반복)', 619320, xf=1.0)
loopsrc('amb_generator', '분위기', '저항군 기지: 발전기 (반복)', 452768, 0, 20, xf=1.5)
loopsrc('amb_underground', '분위기', '저항군 기지: 지하 통로 (반복)', 789913, 0, 20, xf=2.0)
loopsrc('amb_camp', '분위기', '저항군 기지: 야영지 (반복)', 842151, 5, 30, xf=2.0)
simple('base_klaxon', '분위기', '기지 경보 (출격)', 584001, fo=0.4)
simple('base_radio_static', '분위기', '무전 잡음', 58932, fo=0.4)
simple('base_morse', '분위기', '모스 신호', 88469, fo=0.2)
# ---- 양산형 AI 기체 ----
simple('ai_beep_1', 'AI 기체', 'AI 기체 삐빅 1', 363251, fo=0.1)
simple('ai_beep_2', 'AI 기체', 'AI 기체 삐빅 2 (연속)', 431901, 0, 2.0, 0.3)
simple('ai_wake', 'AI 기체', 'AI 기체 깨어남', 746988, fo=0.2)
simple('ai_power_up', 'AI 기체', 'AI 기체 출력 상승', 557593, fo=0.3)
simple('ai_power_down', 'AI 기체', 'AI 기체 꺼짐 (격파)', 348249, fo=0.5)
simple('ai_shutdown', 'AI 기체', 'AI 기체 정지 (길게)', 207321, 0, 4.0, 1.0)
simple('ai_scan', 'AI 기체', 'AI 탐색 스캔', 665822, fo=0.4)
simple('ai_lock', 'AI 기체', 'AI 조준 고정 레이저', 702803, fo=0.3)
simple('ai_glitch_1', 'AI 기체', 'AI 오류 지직 1', 434657, fo=0.2)
simple('ai_glitch_2', 'AI 기체', 'AI 오류 지직 2', 392602, 0, 2.5, 0.3)
simple('ai_malfunction', 'AI 기체', 'AI 기체 고장', 414495, 0, 3.0, 0.5)
simple('ai_data', 'AI 기체', 'AI 데이터 전송', 199939, fo=0.2)
simple('ai_data_whoosh', 'AI 기체', 'AI 데이터 휙 (화면 전환)', 222493, 0, 2.5, 0.5)
simple('ai_signal', 'AI 기체', 'AI 통제 신호 (불길함)', 814045, 0, 4.0, 1.0)
simple('ai_interference', 'AI 기체', '전파 방해', 347698, fo=0.3)
simple('ai_drone_flyby', 'AI 기체', '정찰 드론 지나감', 854352, fo=0.6)
loopsrc('ai_drone_loop', 'AI 기체', '정찰 드론 떠 있음 (반복)', 509249, xf=0.5)
simple('ai_core_heartbeat', 'AI 기체', 'AI 핵심부 고동', 232481, fo=0.5)
# ---- 요괴 보스 (AI 기체 버전: 기계 링 변조) ----
def yok(name, ko, i, s=0, d=None, fo=0.6, r=0.9, f=40, amt=.3, bits=None):
    @reg(name, '요괴 보스', ko, [i])
    def mk():
        x = pitch(F(i, s, d), r); return fin(weight(mech(x, f, amt, bits), 2, (900, 2)), fo)
yok('yokai_roar_1', '요괴 기체 포효 1', 469123, 0, 5.0, 1.2)
yok('yokai_roar_2', '요괴 기체 포효 2', 398908, fo=1.0, f=55)
yok('yokai_roar_3', '요괴 기체 포효 3 (짧게)', 489901, fo=0.5, r=.85)
yok('yokai_growl', '요괴 기체 으르렁', 222523, fo=0.8, r=.95, f=30)
yok('yokai_awaken', '요괴 보스 깨어남', 414498, fo=1.0, f=35, amt=.25)
yok('yokai_laugh', '요괴 보스 비웃음', 221520, fo=0.8, r=.92, f=60, amt=.25, bits=6)
yok('witch_laugh', '마녀 웃음 (바바야가 보스)', 179924, 0, 4.0, 0.6, r=.96, f=70, amt=.2, bits=7)
yok('ghost_whisper', '귀신 속삭임', 234044, fo=0.8, r=1.0, f=25, amt=.2)
yok('ghost_groan', '귀신 신음', 414136, 0, 5.0, 1.2, r=.95, f=20, amt=.2)
yok('undead_groan', '되살아난 시체 신음 (강시·드라우그)', 559558, fo=0.8, r=.9)
simple('ghost_choir', '요괴 보스', '귀신 합창 (보스 등장)', 126543, 0, 8.0, 2.0)
loopsrc('horror_drone', '요괴 보스', '요괴 보스 무대 저음 (반복)', 567220, xf=1.0)
simple('death_whistle', '요괴 보스', '죽음의 휘파람 (멕시코 보스)', 876650, fo=0.6)
# ---- 나라별 악기 (도시 입장·보스 컷인용 짧은 소리) ----
simple('kr_gayageum', '나라', '한국: 가야금', 24551, 0, 5.0, 1.5)
simple('kr_daegeum', '나라', '한국: 대금', 94934, fo=1.0)
simple('kr_dagu', '나라', '한국 북 대신: 큰북 (임시)', 856560, fo=0.4, r=.9)
simple('jp_taiko_1', '나라', '일본: 타이코 1', 486140, fo=0.4)
simple('jp_taiko_2', '나라', '일본: 타이코 2', 486141, fo=0.4)
loopsrc('jp_taiko_loop', '나라', '일본: 타이코 장단 (반복)', 491277, xf=0.05, peak=-3)
simple('jp_shakuhachi', '나라', '일본: 샤쿠하치', 157759, fo=0.8)
simple('jp_temple_bell', '나라', '일본: 절 종', 668647, 0, 8.0, 3.0)
simple('jp_koto', '나라', '일본: 고토', 200423, fo=0.8)
simple('cn_gong', '나라', '중국: 징', 406109, fo=1.5)
simple('cn_erhu', '나라', '중국: 얼후', 569841, fo=0.8)
simple('cn_guzheng', '나라', '중국: 구정', 847157, 0, 6.0, 2.0)
simple('ru_balalaika', '나라', '러시아: 발랄라이카', 382985, fo=0.8)
simple('no_war_horn', '나라', '노르웨이: 전투 뿔나팔', 482686, 0, 6.0, 1.5)
simple('no_deep_horn', '나라', '노르웨이: 낮은 뿔나팔', 328541, 0, 6.0, 1.5)
simple('eg_oud', '나라', '이집트: 우드', 550880, fo=0.8)
simple('eg_snake_melody', '나라', '이집트: 뱀 피리 가락', 260873, fo=0.8)
loopsrc('eg_darbuka_loop', '나라', '이집트: 다르부카 장단 (반복)', 853615, xf=0.05, peak=-3)
simple('gr_bouzouki', '나라', '그리스: 부주키', 553599, fo=0.8)
simple('gr_lyre', '나라', '그리스: 리라', 722897, fo=0.3)
simple('mx_pan_flute', '나라', '멕시코: 팬플루트', 441387, fo=1.0)
simple('mx_maracas', '나라', '멕시코: 마라카스', 204658, fo=0.4)
simple('us_banjo', '나라', '미국: 밴조', 399523, fo=1.0)
simple('us_harmonica', '나라', '미국: 하모니카', 369292, fo=1.0)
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
