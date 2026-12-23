"""무기 2차 위에 덧대는 것: 전투 거리(약 40m)에서 읽히게 하는 빛 줄과 밝은 테. two.py 는 그대로 두고 덧붙임"""
from two import *
def also(id):
    def d(f):
        old=PARTS[id]
        def mk(): P=old(); f(P); return P
        PARTS[id]=mk; return f
    return d
@also('weapon-missile')
def missile(P):
    with P.on('armor_pod_side',(.02,.1,.58)):
        glow(P,(.09,.150,.622),X,Y,Z,.24,.016); P.box((.05,.190,.600),(.52,.022,.060),'steel',.004)
    with P.on('fix_pod',(.1,.1,.3)):
        for z in(.20,.42): glow(P,(.12,.296,z),X,(0,0,-1),Y,.18,.015)
        P.box((.545,.252,.30),(.030,.040,.36),'brass',.005); P.box((.545,.030,.30),(.030,.030,.36),'steel',.005)
@also('weapon-shield')
def shield(P):
    for y,z,n,a in((.78,.255,V(.998,0,.07),.75),(.17,.255,V(.998,0,.07),0),(.17,.745,V(.848,0,.53),0),(.74,.77,V(.848,0,.53),-.75)):
        n=unit(n); x=(.601-(z-.25)*.07) if z<.5 else (.451-(z-.75)*.625); u=unit(np.cross(Y,n)); d=u*math.cos(a)+V(Y)*math.sin(a)
        with P.on('armor_'+('R' if z<.5 else 'L')+('T' if y>.5 else 'B'),(x,y,z)): glow(P,V(x,y,z)+n*.072,d,unit(np.cross(n,d)),n,.17,.020)
@also('weapon-acid')
def acid(P):
    with P.on('armor_box_side',(-.1,-.05,.3)): glow(P,(-.10,.030,.345),X,Y,Z,.17,.022)
    with P.on('fix_acid',(-.1,.2,.2)): glow(P,(-.10,.412,.195),X,(0,0,-1),Y,.15,.018)
