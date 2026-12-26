"""모든 부품 모음(굽기 도구가 여기서 부름)"""
import os,sys,importlib; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hi import PARTS,INFO
for f in('legs','bodies','heads','guns','chems','melees','shields',"hero5","hero6"):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),f+'.py')): importlib.import_module(f)
