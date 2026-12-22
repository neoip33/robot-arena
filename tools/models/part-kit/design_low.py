# 저등급 디자인 코드(grade-low/code)를 변환기가 읽는 PARTS 목록으로. 환경변수 LOW = grade-low 폴더
import os, sys, json
LOW = os.environ.get('LOW', '/mnt/project-files/design/parts-v2/grade-low')
sys.path.insert(0, LOW + '/code')
import kit, low_legs_bodies as A, low_heads_weapons as C
TABLE = json.load(open(os.environ.get('PARTS_TABLE', '/mnt/project-files/design/parts-spec-v2/parts-v2.json')))
LIST = json.load(open(LOW + '/parts.json'))['parts']
def make(name, part, star):
    def f():
        kit._M = None
        P = kit.Part(name); P.sty = A.STY[star]
        s = next(x for x in TABLE if x['부위'] == part and (x['등급'] == star if part == '방패' else x['이름'] == name))   # 방패는 규격표에 이름이 모두 '방패'
        (C.PARTS.get(name) or A.PARTS[name])(P, s); return P
    return f
PARTS = {x['이름']: make(x['이름'], x['부위'], x['등급']) for x in LIST}
