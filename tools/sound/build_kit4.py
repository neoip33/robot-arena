"""5단계: 격납고 조립 소리(asm_*). Freesound CC0 원본 + 이미 만든 소리 겹치기.
원본은 /tmp/dl/fs/<번호>.ogg (tools/sound/freesound_search.py로 받음, 각 페이지에서 CC0 확인).
실행: python3 tools/sound/build_kit4.py  → assets/sounds/sfx/{ogg,mp3}/asm_*.{ogg,mp3},
      manifest.json·sources.json·sound-map.json(asm.* 이벤트)·demo/ 폴더·docs/CREDITS.md 갱신."""
import sys, os, json, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from snd import *
ROOT = os.path.join(HERE, '..', '..'); S = os.path.join(ROOT, 'assets', 'sounds')
META = {  # 번호: (제목, 올린 사람)
 '123253': ('MechanicalClamp.wav', 'Skullsmasha'), '815493': ('Mechanical switch (latch) 02', 'xkeril'),
 '349398': ('Air Impact Wrench', 'sevenbsb'), '466716': ('1 Inch Impact Gun.wav', 'dudebrobrodude'),
 '386209': ('Ratchet drill - Unbranded - Tighten fast and short', 'ldezem'), '551497': ('ratchet socket wrench tool', 'AlaskaRobotics'),
 '234782': ('Steam/hiss', 'wubitog'), '396240': ('Welding_Electric Sparks.wav', 'weaveofkev'),
 '875419': ('MOTRSrvo_Robotic Servo Short Arm Movement', 'harrisonlace'), '395042': ('Turn crank_Old_Metal_Machine_Loop.wav', 'AslakHostaker'),
 '375925': ('Machine Charge.wav', 'Glitchedtones'), '832414': ('Factory Warning Buzzer', 'qubodup'),
 '271096': ('Industrial Factory/Fans Loop', 'IanStarGem'), '843093': ('Steel Levers and Cranks Steampunk/Dieselpunk', 'SoundsofTheMachine'),
}
def F(i, s=0.0, d=None): return load(f'/tmp/dl/fs/{i}.ogg', s, d)
def K(name): return load(os.path.join(S, 'sfx', 'ogg', name + '.ogg'))   # 이미 만든 소리
def fin(x, fo=0.08, peak=-1.0): return norm(fade(trim(x, -48), 0.002, fo), peak)
REG = []
def reg(name, ko, ids, mine=()):
    def deco(fn): REG.append(dict(name=name, ko=ko, ids=ids, mine=list(mine), fn=fn)); return fn
    return deco

@reg('asm_drop_heavy', '조립: 큰 부품이 내려와 꽉 물림 (쿵-철컥)', ['123253'], ['hitstop_thump'])
def _():
    c = biquad(F(123253, 2.22, 1.7), 'lowshelf', 110, gain_db=5)
    return fin(comp(norm(mix((K('hitstop_thump'), 0, -5), (c, .01, 0)), -2), .25), .25)
@reg('asm_clamp', '조립: 작은 부품 잠금 (철컥)', ['815493'], ['part_attach'])
def _():
    return fin(mix((K('part_attach'), 0, -7), (biquad(F(815493, 0.0, 0.7), 'lowshelf', 200, gain_db=3), .0, 0)), .12)
@reg('asm_bolt', '조립: 볼트 조이기 (임팩트 렌치 짧게 드르륵)', ['349398'])
def _(): return fin(biquad(F(349398, 0.0, 0.55), 'hp', 120), .08)
@reg('asm_bolt_long', '조립: 볼트 조이기 (길게, 큰 부품)', ['466716'])
def _(): return fin(biquad(F(466716, 0.0, 1.35), 'hp', 90), .3)
@reg('asm_ratchet', '조립: 라쳇 조임 (짧게)', ['386209'])
def _(): return fin(F(386209), .1)
@reg('asm_twist', '조립: 머리 돌려 잠그기 (드르륵-탁)', ['551497'], ['part_attach'])
def _(): return fin(mix((F(551497, 0.0, 0.5), 0, 0), (K('part_attach'), .42, -9)), .12)
@reg('asm_hiss', '조립: 압축 공기 빠짐 (치익)', ['234782'])
def _(): return fin(biquad(F(234782), 'hp', 280), .35, -3)
@reg('asm_weld', '조립: 용접 불꽃 (지직)', ['396240'])
def _(): return fin(F(396240, 0.05, 1.25), .25, -2)
@reg('asm_arm', '조립: 로봇팔 움직임 (위잉)', ['875419'])
def _(): return fin(F(875419), .15, -2)
@reg('asm_crane', '조립: 크레인 내려옴 (윈치)', ['395042'])
def _(): return fin(biquad(pitch(F(395042, 0.0, 2.0), .85), 'lp', 3500), .4, -3)
@reg('asm_power', '조립: 동력 차오름 (부웅↗)', ['375925'], ['hitstop_thump'])
def _(): return fin(mix((F(375925), 0, 0), (K('hitstop_thump'), 2.38, -4)), .35)
@reg('asm_buzzer', '조립: 공장 시작 부저', ['832414'])
def _(): return fin(F(832414, 0.0, 1.5), .35, -3)
@reg('asm_lever', '조립: 쇠 레버 (등급 바꿀 때)', ['843093'])
def _(): return fin(F(843093, 0.05, 0.65), .1, -2)
@reg('asm_factory_loop', '조립: 공장 웅웅 (반복)', ['271096'])
def _(): return norm(loopify(biquad(F(271096), 'lp', 4000), 0.6), -8)

# sound-map 이벤트 (조립 화면 prototype/assembly-3d.html 에서 씀)
def v(files, vol=1.0, pitch=0.05, max=2, loop=False, note=''):
    d = {'files': files, 'vol': vol, 'pitch': pitch, 'max': max}
    if loop: d['loop'] = True
    if note: d['note'] = note
    return d
EV = {
 'asm.drop':  v(['asm_drop_heavy'], .9, .05, 2, note='하체·바디가 내려와 닿는 순간. 무거울수록 높이 낮춤'),
 'asm.clamp': v(['asm_clamp'], .8, .06, 3, note='무기·방패·머리가 닿는 순간'),
 'asm.bolt':  v(['asm_bolt', 'asm_bolt_long'], .55, .06, 2, note='닿은 뒤 0.12초, 볼트 조이기'),
 'asm.ratchet': v(['asm_ratchet'], .5, .08, 2), 'asm.twist': v(['asm_twist'], .7, .05, 1, note='머리 돌려 잠그기'),
 'asm.hiss':  v(['asm_hiss'], .45, .08, 2, note='조립 끝에 압축 공기'), 'asm.weld': v(['asm_weld'], .55, .05, 2, note='용접 불꽃'),
 'asm.arm':   v(['asm_arm', 'servo_4', 'servo_5'], .45, .08, 2, note='로봇팔이 부품을 들고 올 때'),
 'asm.crane': v(['asm_crane'], .5, .04, 1, note='공장 조립: 큰 부품이 위에서 내려올 때'),
 'asm.power': v(['asm_power'], .8, 0, 1, note='공장 조립 마지막: 동력이 차오르고 눈이 켜짐'),
 'asm.wake':  v(['ai_wake'], .6, 0, 1, note='눈 불빛 켜짐'), 'asm.buzzer': v(['asm_buzzer'], .45, 0, 1, note='공장 조립 시작'),
 'asm.lever': v(['asm_lever'], .55, .06, 2, note='등급·탄 바꿀 때'), 'asm.stomp': v(['land', 'step_mech_1'], .9, .03, 1, note='완성 후 한 발 구르기'),
 'asm.cut':   v(['cutin_whoosh'], .35, .1, 2, note='공장 조립 장면 전환'),
 'asm.factory': v(['asm_factory_loop'], .3, 0, 1, loop=True, note='공장 조립 중 배경'),
 'asm.detach': v(['part_detach'], .7, .06, 2, note='부품 떼기'),
}

if __name__ == '__main__':
    man = json.load(open(os.path.join(S, 'manifest.json'))); by = {e['name']: e for e in man['sfx']}
    src = json.load(open(os.path.join(HERE, 'sources.json'))); fs = {e['id']: e for e in src['freesound']}
    for r in REG:
        x = r['fn'](); save(x, r['name'], os.path.join(S, 'sfx'))
        by[r['name']] = dict(name=r['name'], cat='조립', ko=r['ko'], dur=round(len(x) / SR, 2),
            sources=[[f'freesound:{i}', f'{META[i][0]} — {META[i][1]}'] for i in r['ids']] + [[f'kit:{m}', '이미 만든 소리 겹침'] for m in r['mine']],
            loop=r['name'].endswith('_loop'), ogg=f'sfx/ogg/{r["name"]}.ogg', mp3=f'sfx/mp3/{r["name"]}.mp3')
        for i in r['ids']:
            e = fs.setdefault(i, dict(id=i, title=META[i][0], author=META[i][1], license='CC0', url=f'https://freesound.org/people/{META[i][1]}/sounds/{i}/', used_in=[]))
            if r['name'] not in e['used_in']: e['used_in'].append(r['name'])
        print('OK', r['name'], round(len(x) / SR, 2))
    man['sfx'] = list(by.values()); json.dump(man, open(os.path.join(S, 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
    src['freesound'] = list(fs.values()); json.dump(src, open(os.path.join(HERE, 'sources.json'), 'w'), ensure_ascii=False, indent=1)
    # 배정표와 데모 묶음: 음악은 건드리지 않고 asm.* 이벤트와 그 파일만 더함
    for p in (os.path.join(S, 'sound-map.json'), os.path.join(S, 'demo', 'sound-map.json')):
        sm = json.load(open(p)); sm['events'].update(EV); json.dump(sm, open(p, 'w'), ensure_ascii=False, indent=1)
    for e in EV.values():
        for n in e['files']:
            for ext in ('ogg', 'mp3'): shutil.copy(os.path.join(S, 'sfx', ext, f'{n}.{ext}'), os.path.join(S, 'demo', 'sfx', ext, f'{n}.{ext}'))
    cr = os.path.join(ROOT, 'docs', 'CREDITS.md'); t = open(cr).read(); rows = []
    for r in REG:
        for i in r['ids']:
            line = f'| 효과음: {META[i][0]} — {META[i][1]} (Freesound https://freesound.org/people/{META[i][1]}/sounds/{i}/) |'
            if line not in t and not any(x.startswith(line) for x in rows): rows.append(f'{line} {", ".join(q["name"] for q in REG if i in q["ids"])} | CC0 |')
    if rows:
        L = t.split('\n'); k = max(j for j, l in enumerate(L) if l.startswith('| 효과음')); L[k + 1:k + 1] = rows; open(cr, 'w').write('\n'.join(L))
    print(len(REG), '개, 크레딧', len(rows), '줄 추가')
