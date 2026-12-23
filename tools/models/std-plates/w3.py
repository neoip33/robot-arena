"""무기 2차 위에 덧대는 것: 전투 거리(약 40m)에서 읽히게 하는 빛 줄과 밝은 테. two.py 는 그대로 두고 덧붙임"""
from two import *
# 금색 테는 남기되 전투 화면에서 형광 노랑이 안 되게 깊은 호박색으로
kit.SPEC['amber']=((.46,.19,.012),.50,.20,(.20,.12,.05),.8,.6)
def trim(P,a,b,up,w=.026,h=.016):
    P.beam(a,b,w,h,'amber',.003,up=up)
def loop(P,pts,z_up,w=.026,h=.016):
    for i in range(len(pts)): trim(P,pts[i],pts[(i+1)%len(pts)],z_up,w,h)
def also(id):
    def d(f):
        old=PARTS[id]
        def mk(): P=old(); f(P); return P
        PARTS[id]=mk; return f
    return d
@also('weapon-missile')
def missile(P):
    with P.on('armor_pod_side',(.02,.1,.58)):
        glow(P,(.09,.150,.622),X,Y,Z,.24,.016)
    with P.on('fix_pod',(.1,.1,.3)):
        for z in(.20,.42): glow(P,(.12,.296,z),X,(0,0,-1),Y,.18,.015)
        P.box((.550,.252,.30),(.026,.036,.38),'amber',.005); P.box((.550,.015,.30),(.026,.030,.38),'amber',.005)
        for z in(.108,.492): P.box((.550,.134,z),(.026,.27,.028),'amber',.004)
@also('weapon-shield')
def shield(P):
    for y,z,n,a in((.78,.255,V(.998,0,.07),.75),(.17,.255,V(.998,0,.07),0),(.17,.745,V(.848,0,.53),0),(.74,.77,V(.848,0,.53),-.75)):
        n=unit(n); x=(.601-(z-.25)*.07) if z<.5 else (.451-(z-.75)*.625); u=unit(np.cross(Y,n)); d=u*math.cos(a)+V(Y)*math.sin(a)
        with P.on('armor_'+('R' if z<.5 else 'L')+('T' if y>.5 else 'B'),(x,y,z)): glow(P,V(x,y,z)+n*.072,d,unit(np.cross(n,d)),n,.17,.020)
@also('weapon-acid')
def acid(P):
    with P.on('armor_box_side',(-.1,-.05,.3)):
        glow(P,(-.10,.030,.345),X,Y,Z,.17,.022)
        loop(P,[(-.228,.040,.336),(.015,.040,.336),(.045,-.012,.336),(.045,-.092,.336),(.000,-.125,.336),(-.228,-.125,.336)],Z,.020,.014)
    with P.on('fix_acid',(-.1,.2,.2)): glow(P,(-.10,.412,.195),X,(0,0,-1),Y,.15,.018)
@also('weapon-mace')
def mace(P):
    d=unit(V(.707,.707,0)); tip=V(1.712,1.031,.506)
    with P.on('fix_mace',(1.8,.83,.5)):
        for back,r in((.10,.150),(.36,.175),(.58,.120)): P.ring(tip-d*back,0,r,.040,'amber',axis=d)

# 덧판 둘레의 금색 테(인간형 팔과 같은 방식): 판에 붙어 있어 막대처럼 뜨지 않음
import pl
def gild(id,size):
    old=PARTS[id]
    def mk():
        was=pl.GOLD; pl.GOLD=size
        try: return old()
        finally: pl.GOLD=was
    PARTS[id]=mk
gild('weapon-shield',.14); gild('weapon-missile',.09); gild('weapon-acid',.09)

# 분사포는 연두 테, 철퇴는 머리 둘레 금색 고리를 더해 전투 거리에서 예전만큼 눈에 띄게
kit.SPEC['green']=((.36,.85,.05),.35,.05,(.2,.4,.1),.3,.3)
@also('weapon-acid')
def acid_rim(P):
    with P.on('fix_acid',(-.1,.2,.2)):
        P.ring((.775,-.052,.183),0,.172,.030,'green',axis=X)
        P.ring((.600,-.052,.183),0,.105,.026,'green',axis=X)
@also('weapon-mace')
def mace_rim(P):
    d=unit(V(.707,.707,0)); tip=V(1.712,1.031,.506)
    with P.on('fix_mace',(1.8,.83,.5)): P.ring(tip-d*.19,0,.225,.034,'amber',axis=d)
