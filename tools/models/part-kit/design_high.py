# 고등급 디자인 코드(grade-high/code)를 변환기가 읽는 PARTS 목록으로. 환경변수 HIGH = code 폴더
import os, sys, importlib
HIGH = os.environ.get('HIGH', '/mnt/project-files/design/parts-v2/grade-high/code')
sys.path.insert(0, HIGH)
import kit, studio, registry
def make(r):
    def f():
        studio.mats(); P = kit.Bits(r['id']); getattr(importlib.import_module(r['mod']), r['fn'])(P)
        if hasattr(P, 'grade'): P.grade(getattr(registry, 'G', {}).get(r['star'], 1))   # 등급별 크기 배율
        return P
    return f
PARTS = {r['id']: make(r) for r in registry.R}
