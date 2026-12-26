"""5성 대표 2차(윤호 2026-12-27 기준 그림 docs/references/mechs/mech-50-colossus-rail.png 의 디테일을 1.2배 안에서).
칠한 판과 금테 대신: 긁히고 녹슨 총쇠빛 겹장갑, 가슴 틈의 달아오른 속(호박색)과 청록 관, 등에 세운 방열판, 드러난 유압과 호스, 두 갈래 전자포, 말뚝 발사기.
이미 있는 콜로세움·축지·루시퍼 포의 결합 자리와 뼈대를 그대로 씀. 유료 생성 없음"""
import os
from hero5 import *
import hero5 as H5
from melees import hone,CUP
from guns import base,recv
kit.MATS+=['gm','gm2','gd','edge','lava']
kit.SPEC.update(gd=((.0115,.0115,.0125),.50,.55,(.11,.10,.09),.9,.5),gm=((.030,.0285,.0275),.47,.55,(.34,.31,.27),1.0,.7),gm2=((.052,.049,.046),.50,.50,(.40,.36,.31),1.0,.7),edge=((.060,.040,.026),.52,.50,(.36,.27,.18),1.0,.6),lava=((.90,.30,.035),.4,0,(.1,.1,.1),0,0))
kit.RUST.update(gm=(.80,(.200,.070,.020)),gm2=(.80,(.235,.084,.024)),gd=(.55,(.090,.032,.010)),edge=(.9,(.24,.080,.020)))   # 전투 화면은 색을 약 1.8배 밝히고 푸르게 물들임. 바탕 쇠는 어둡게, 녹은 밝고 붉게 잡아야 멀리서도 얼룩이 보임
kit.SCR.update(gm=.80,gm2=.80)
_m0=kit.materials
def _mats():
    M=_m0(); b=M['lava'].node_tree.nodes['Principled BSDF']
    for l in list(M['lava'].node_tree.links):
        if l.to_node==b: M['lava'].node_tree.links.remove(l)
    b.inputs['Base Color'].default_value=(1,.22,.010,1); b.inputs['Metallic'].default_value=0; b.inputs['Emission Color'].default_value=(1,.27,.02,1); b.inputs['Emission Strength'].default_value=float(os.environ.get('LAVA','2.4')); return M
kit.materials=_mats
def pl(P,c,n,up,q,t=.06,**k): return arm(P,c,n,up,q,t,**{**dict(m='gd',a='gm',b='gm2',rim='edge',k=.86),**k})
def ms(P,pts,m='gm',b=.016): P.hull(pts,m,b)
def rivets(P,c,n,up,xs,ys,r=.009):
    u,v,n=basis(n,up); c=V(c)
    for x in xs:
        for y in ys: P.bolt(c+u*x+v*y,n,r)
def louver(P,c,d,side,w,dep,h,k=4):
    """세워 연 방열판 묶음: 어두운 통 안에 달아오른 심, 그 위로 비스듬한 두꺼운 쇠판 k장. d = 솟는 방향, side = 늘어선 방향"""
    c,d=V(c),unit(d); s=unit(V(side)-d*(V(side)@d)); f=np.cross(s,d); fr=(s,d,f)
    P.box(c+d*h*.16,(w+.05,h*.34,dep+.05),'gd',.014,fr); P.box(c+d*h*.33,(w+.075,.035,dep+.075),'edge',.006,fr)
    P.box(c+d*h*.52,(w*.92,h*.42,dep*.62),'lava',0,fr)
    st=w/k
    for i in range(k):
        o=c+s*(-w/2+st*(i+.5))+d*h*.36; q=np.array([[-dep*.52,0],[dep*.52,0],[dep*.58,h*.50],[dep*.36,h*.66],[-dep*.30,h*.60],[-dep*.58,h*.46]])
        P.prism(q,st*.36,o-s*st*.18,f,d,s if np.cross(f,d)@s>0 else -s,'gm2',.006); P.box(o+d*h*.61+f*dep*.04,(st*.40,.022,dep*.55),'edge',.003,fr)
    for e in(1,-1): P.box(c+s*e*(w/2+.018)+d*h*.40,(.030,h*.50,dep*.70),'gm',.008,fr)
def molten(P,c,n,up,q,node,tubes=3):
    """판이 벌어진 자리로 보이는 달아오른 속: 깊은 홈, 호박색 심, 갈라진 검은 살, 그 위로 청록 관"""
    u,v,n=basis(n,up); c=V(c); q=ccw(np.array(q,float)); P.prism(grow(q,.034),.050,c-n*.030,u,v,n,'edge',.008); P.prism(grow(q,.012),.030,c+n*.002,u,v,n,'dark',.002); P.prism(scale(q,.93),.034,c+n*.002,u,v,n,'lava',0)
    lo,hi=q.min(0),q.max(0); w,h=hi-lo; rg=np.random.RandomState(7)
    for i in range(9):
        x=lo[0]+w*(.06+.88*rg.rand()); y=lo[1]+h*(.15+.7*rg.rand()); a=rg.rand()*3.1; r=.022+.030*rg.rand(); tri=np.array([[x+math.cos(a+b)*r*k,y+math.sin(a+b)*r*k] for b,k in((0,1),(1.9,.8),(3.2,1.1),(4.6,.7))]); P.prism(ccw(tri),.012,c+n*.036,u,v,n,'gd',.002)
    with P.on('glow_'+node,(0,0,0),node):
        m=(lo+hi)/2
        for i in range(tubes): y=m[1]+(i-(tubes-1)/2)*h*.26; P.cyl(c+u*(m[0]-w*.30+i*.02)+v*y+n*.050,c+u*(m[0]+w*.34-i*.015)+v*y+n*.050,.013,'cyan',10)
    for e in(-1,1): P.box(c+u*(m[0]+e*w*.30)+v*m[1]+n*.052,(.028,h*.80,.040),'metal',.005,(u,v,n))
def hoses(P,a,b,sag,n=3,r=.017,gap=(.0,.04,.0),mat='rubber'):
    a,b,sag,g=map(V,(a,b,sag,gap))
    for i in range(n): m=(a+b)/2+sag+g*(i-1)*1.4; P.hose([a+g*(i-(n-1)/2),a*.7+b*.3+(sag+g*(i-1))*.8,m,a*.3+b*.7+(sag+g*(i-1))*.8,b+g*(i-(n-1)/2)],r,'copper' if i==1 else mat)

BIG=T(0,.58,.10)@S(1.36,1.16,1.26)@T(0,-.58,-.10)   # 떡 벌어진 두꺼운 가슴(윤호 2026-12-27 "좀 더 떡대가 벌어지면", "헬스좀 한")
ARMX=.60   # 어깨 결합 자리: 다른 인간형(.50)보다 바깥. 지름은 같음
def chest6(P,n):
    with P.on('armor_chest_'+n,(.24,.58,.36)):   # 넓은 가슴: 위 판 + 벌어진 틈 + 아래 갈비판
        ms(P,[(.02,.70,.24),(.02,.62,.40),(.02,.34,.40),(.33,.78,.14),(.42,.66,.27),(.36,.42,.28),(.32,.66,.0),(.30,.42,.02),(.02,.34,.10),(.02,.66,.06)],'gd')
        pl(P,(.245,.715,.352),(.34,.70,1),Y,[[-.235,-.10],[.02,-.125],[.25,-.07],[.27,.06],[.12,.135],[-.235,.10]],.080,cut=1.1,off=.03)
        molten(P,(.262,.560,.362),(.42,.04,1),Y,[[-.125,-.060],[.09,-.100],[.195,-.03],[.190,.085],[-.05,.090],[-.145,.030]],'armor_chest_'+n)
        pl(P,(.225,.430,.352),(.36,-.34,1),Y,[[-.19,.075],[.18,.075],[.235,.0],[.10,-.095],[-.10,-.12],[-.19,-.06]],.070,cut=None)

INFO.pop('body-colosseum',0)
@hpart('body-colosseum','콜로세움 바디','body','표준',5.0,bodyType='humanoid',sig='#7fe9ff')
def colosseum6(P):
    """콜로세움: 닳은 총쇠빛 겹장갑을 두른 거인. 왼 어깨가 더 크고, 가슴 틈으로 달아오른 속이 보이며, 등 양쪽에 방열판을 세워 엶"""
    torso_h(P)
    def side(n):
        R_=n=='R'; shoulder_post(P,1,.80); P.hull([(x,y,z) for x in(.42,ARMX-.045) for y,z in((SY-.20,SZ-.19),(SY-.20,SZ+.19),(SY+.22,SZ-.19),(SY+.22,SZ+.19))],'gd',.016); side_socket(P,ARMX,SY,SZ,1); k=.95 if R_ else 1.08; X0=.60; DX=.09
        T_=lambda q:[(X0+DX+(x-X0)*k,.98+(y-.98)*k,z*k) for x,y,z in q]
        with P.on('armor_shoulder_'+n,(.80,1.00,-.05)):   # 각진 어깨 덩어리
            ms(P,T_(rows([(.80,.62,1.08,-.30,.24,.06),(.92,.54,1.20,-.42,.35,.10),(1.10,.54,1.18,-.42,.33,.10),(1.23,.64,1.02,-.32,.20,.08)])),'gd')
            c=V(*T_([(.87,1.02,.345)])[0]); pl(P,c,nz(.22,.12,1),Y,np.array([[-.30,-.12],[-.18,-.21],[.22,-.19],[.33,-.02],[.24,.17],[-.20,.20],[-.31,.06]])*k,.075,cut=.5,off=.03)
            if not R_:   # 둥근 호박색 정비등
                q=c+V(.10,-.02,.055); d=nz(.22,.12,1); P.disc(q,d,.066,.024,'edge',seg=20); P.disc(q+d*.02,d,.050,.012,'dark',seg=20); P.disc(q+d*.03,d,.038,.008,'lava',seg=20)
        with P.on('armor_lame_'+n,(.88,.80,.0)):   # 아래 겹판 두 장: 어깨 밑으로 비늘처럼 겹침
            for i,(x,y,w) in enumerate(((1.10,.80,.30),(1.06,.69,.25))): pl(P,V(*T_([(x,y,-.04)])[0]),(1,-.10-.12*i,.06),Y,np.array([[-w,.09],[w,.09],[w*1.05,-.02],[w*.7,-.10],[-w*.7,-.10],[-w*1.05,-.02]])*k,.045,cut=None,slit=0)
        with P.on('armor_pauldron_'+n,(1.16,1.04,-.05)):   # 바깥 큰 판, 왼쪽은 위로 치솟음
            q=np.array([[-.40,-.14],[-.36,.12],[-.06,.30],[.30,.30],[.44,.02],[.30,-.20],[-.24,-.22]] if R_ else [[-.42,-.14],[-.38,.14],[-.08,.36],[.44,.50],[.50,.04],[.32,-.22],[-.26,-.23]]); pl(P,V(*T_([(1.215,1.03,-.05)])[0]),(1,.16,.05),Y,q*k,.085,cut=.9,off=.04,slit=3); pl(P,V(*T_([(1.275,.985,.10)])[0]),(1,.12,.20),Y,np.array([[-.17,-.12],[.13,-.15],[.19,.02],[.08,.15],[-.15,.12]])*k,.050,cut=None)
        with P.on('armor_crown_'+n,(.80,1.24,-.08)): pl(P,V(*T_([(.82,1.255,-.06)])[0]),(.18,1,.22),(0,0,1),np.array([[-.22,-.30],[.22,-.24],[.28,.08],[.15,.27],[-.17,.27],[-.27,.05]])*k,.060,cut=.2,slit=3,b='paint2')
        with P.at(BIG): chest6(P,n)
        with P.on('armor_collar_'+n,(.40,.95,.0)):   # 승모: 목에서 어깨로 두껍게 흘러내리는 덩어리. 관제 모듈이 그 사이에 낮게 묻힘
            ms(P,[(.215,.78,-.34),(.215,1.13,-.28),(.215,1.09,.06),(.215,.80,.22),(.76,.80,-.34),(.76,1.00,-.24),(.76,.97,.10),(.76,.80,.20)],'gd')
            pl(P,(.455,1.075,-.10),(.24,1,.10),(0,0,1),[[-.215,-.18],[.25,-.16],[.28,.05],[.20,.19],[-.17,.20],[-.225,.08]],.070,cut=.5,off=.02,a='paint',b='gm'); pl(P,(.455,.93,.185),(.20,.62,1),Y,[[-.24,-.09],[.26,-.10],[.30,.01],[.20,.105],[-.18,.115],[-.25,.03]],.060,cut=None)
        with P.on('armor_ab_'+n,(.12,.27,.28)):   # 배: 마디마디 겹친 판
            for i,(y,z,w) in enumerate(((.315,.300,.120),(.225,.285,.105))): pl(P,(.120,y,z),(.34,-.12,1),Y,[[-w,.050],[w,.050],[w*1.12,-.01],[w*.55,-.055],[-w,-.055]],.045,cut=None,k=.80,bolts=False)
        for a,b in(((.27,.09,.20),(.40,.44,.22)),((.31,.09,.08),(.43,.44,.06))): cyl2(P,a,b,.030,.5,Z,'steel')   # 허리 유압
        hoses(P,(.38,.46,.30),(.24,.10,.28),(.10,-.02,.07),3,.016,(.030,.0,.010))
        with P.on('armor_skirt_'+n,(.30,.17,.1)):
            for c,nn,q in(((.250,.105,.355),(.45,.38,1),[[-.12,.12],[.13,.12],[.17,.0],[.07,-.135],[-.08,-.135],[-.15,-.01]]),((.430,.105,.02),(1,.42,.05),[[-.15,.11],[.15,.11],[.19,.0],[.10,-.125],[-.10,-.125],[-.19,.0]]),((.300,.105,-.350),(.55,.38,-1),[[-.13,.11],[.12,.11],[.16,.0],[.08,-.13],[-.06,-.13],[-.17,.0]])): pl(P,c,nn,Y,q,.050,cut=None,k=.80)
        with P.on('armor_flank_'+n,(.38,.36,-.34)): pl(P,(.385,.585,-.405),(.35,.10,-1),Y,[[-.10,.15],[.09,.15],[.13,.03],[.08,-.18],[-.06,-.18],[-.12,-.03]],.050,cut=.4)
        with P.on('armor_louver_'+n,(.42,1.0,-.52)):   # 등에서 세워 여는 방열판
            P.beam((.22,.62,-.46),(.40,1.04,-.50),.18,.16,'gd',.012); louver(P,(.41,1.06,-.50),(.10,1,-.20),(1,0,0),.46,.28,.74,4)
        jet(P,n,(.30,.40,-.52),(.35,-.62,-.75),.105,.34); hoses(P,(.30,.70,-.52),(.32,.44,-.56),(.14,0,-.05),2,.018,(.04,0,0))
    sides(P,side)
    with P.at(BIG),P.on('armor_core',(0,.40,.40)):   # 가운데 눈: 여덟 모 쇠 테 + 두 겹 청록 고리
        c=V(0,.440,.425); d=nz(0,-.10,1); P.disc(c-d*.03,d,.125,.050,'gd',seg=8); P.disc(c+d*.015,d,.108,.022,'edge',seg=8); P.disc(c+d*.030,d,.088,.012,'dark',seg=24)
        with P.on('glow_armor_core',(0,0,0),'armor_core'): P.disc(c+d*.040,d,.074,.008,'cyan',seg=24,r0=.050); P.disc(c+d*.040,d,.032,.012,'cyan',seg=18)
        for i in range(3): a=i*2.094+.52; P.box(c+V(math.cos(a),math.sin(a),0)*.062+d*.048,(.030,.016,.014),'metal',.002,(V(math.cos(a),math.sin(a),0),V(-math.sin(a),math.cos(a),0),d))
    with P.on('armor_keel',(0,.24,.32)): ms(P,mir([(.10,.33,.30),(.10,.33,.20),(.12,.16,.33),(.12,.16,.20),(.05,.05,.30),(.05,.05,.22)]),'gd'); pl(P,(0,.135,.360),(0,-.02,1),Y,[[-.095,.10],[.095,.10],[.125,.02],[.050,-.15],[-.050,-.15],[-.125,.02]],.055,cut=None)
    P.sockets_=dict(neck=(0,.79,-.06))

# 기존 축지: 색과 빛 줄을 바꾸고 유압·겹판을 더함
_chuk=H5.chukji
def _wear(P): 
    raw=P.raw; mp={'metal':'gun','amber':'edge','paint':'gm','paint2':'gm2','plate':'gd'}
    def r(vs,fs,mat,*a,**k):
        if mat=='cyan' and 'shin' in P.cur or mat=='cyan' and 'blink' in P.cur and 'thrust' not in P.cur: mat='dark'
        return raw(vs,fs,mp.get(mat,mat),*a,**k)
    P.raw=r; return raw
INFO.pop('legs-chukji',0)
@hpart('legs-chukji','축지 하체','legs','이족',5.0,sig='#7fe9ff')
def chukji6(P):
    """축지(땅을 접는 걸음): 닳은 겹장갑, 드러난 무릎 유압, 종아리 뒤로 접힌 방출 날"""
    raw=_wear(P); bl,ar=H5.blade,H5.arm
    H5.blade=lambda P,o,d,w,L,h,t=.05,**k: bl(P,o,d,w,L*.62,h*.9,t,**k)
    H5.arm=lambda P,c,n,up,q,t=.06,**k: ar(P,c,n,up,q,t,**{**k,'k':max(k.get('k',.80),.84)})
    try: _chuk(P)
    finally: H5.blade,H5.arm=bl,ar; P.raw=raw
    def more(n):
        x=HIP[0]; d=unit(KNEE-HIP); e=unit(ANK-KNEE); g=unit(V(0,0,1)-e*e[2]); f=unit(V(0,0,1)-d*d[2])
        with P.on('armor_thigh_'+n,HIP+d*.25+f*.12,'hip_'+n): pl(P,HIP+d*.13+f*.262+X*.015,f-d*.30,-d,[[-.15,.07],[.15,.07],[.18,-.01],[.10,-.09],[-.10,-.09],[-.18,-.01]],.050,cut=None,bolts=False,a='paint')
        for s in(.13,-.12): cyl2(P,HIP+d*.30+X*s-f*.10,KNEE+e*.10+X*s-g*.13,.034,.5,X,'steel')
        with P.on('armor_shin_'+n,KNEE+e*.3+g*.1,'knee_'+n):   # 정강이 앞판 위에 한 겹 더, 발목 덮개
            L=np.linalg.norm(ANK-KNEE); pl(P,KNEE+e*L*.46+g*.305+X*.02,g*1.0+e*-.16,-e,[[-.075,.13],[.075,.13],[.115,.02],[.09,-.11],[0,-.17],[-.09,-.11],[-.115,.02]],.055,cut=None); pl(P,KNEE+e*L*.93+g*.275+X*.02,g*1.0+e*.10,-e,[[-.15,.05],[.15,.05],[.19,-.02],[.10,-.09],[-.10,-.09],[-.19,-.02]],.050,cut=None,bolts=False)
        with P.on('armor_knee_'+n,KNEE+g*.15,'knee_'+n):
            for s in(1,-1): P.drum((HIP[0]+s*.185,-.80,.18),X,.075,.05,8)
    with P.at(S(P.gs,P.gs,P.gs)): sides(P,more)

INFO.pop('cannon-lucifer',0)
@hpart('cannon-lucifer','루시퍼 포','weapon','대구경',5.0,family='대구경',shape='cannon',sig='#7fe9ff')
def lucifer6(P):
    """루시퍼(떨어진 빛): 위아래 두 갈래 전자포. 톱니 진 안쪽 레일 사이로 빛이 흐르고, 뿌리에 빛나는 굵은 감개 두 벌"""
    base(P); c=V(0,.11,.20)
    ms(P,[(x,y,z) for x,y in((-.46,.0),(-.34,-.14),(.20,-.16),(.30,-.06),(.30,.28),(.18,.38),(-.30,.36),(-.46,.24)) for z in(.06,.34)],'gd')
    for s,n in((1,'T'),(-1,'B')):
        rail=np.array([[.30,.080],[.30,.215],[.44,.240],[1.52,.215],[1.66,.165],[1.66,.085]])*[1,s]; P.prism(rail,.190,c-Z*.095,X,Y,Z,'gd',.014)
        for i in range(8): P.box(c+V(.62+i*.128,s*.070,0),(.070,.050,.130),'metal',.006)   # 안쪽 톱니
        with P.on('armor_rail_'+n,(.6,c[1]+s*.12,.19)):
            for z in(1,-1):
                for a,b,m in((.34,.74,'gm'),(.76,1.16,'gm2'),(1.18,1.58,'gm')): P.prism(np.array([[a,.105],[a,.205],[b,.198],[b,.105]])*[1,s],.024,c+Z*(.090 if z>0 else -.114),X,Y,Z,m,.006)
                for x in(.42,.66,.84,1.08,1.26,1.50): P.bolt(c+V(x,s*.155,z*.114),(0,0,z),.010)
            P.prism(np.array([[.44,.232],[.52,.272],[1.10,.256],[1.18,.222]])*[1,s],.120,c-Z*.060,X,Y,Z,'gm2',.008)
        P.prism(np.array([[1.56,.075],[1.56,.226],[1.70,.180],[1.72,.075]])*[1,s],.212,c-Z*.106,X,Y,Z,'edge',.008)
        with P.on('glow_rail_'+n,(0,0,0),'armor_rail_'+n): P.box(c+V(1.64,s*.13,0),(.030,.030,.218),'cyan',0)
    for x,r in((.34,.275),(.50,.300)):   # 감개: 두꺼운 고리 + 안쪽 빛 고리
        P.lathe(c+X*x,X,ch([(r*.72,0),(r,0),(r,.075),(r*.72,.075)],.008),'gd',28)
        for i in range(8): a=i*math.pi/4+.39; P.box(c+V(x+.037,math.cos(a)*r*1.0,math.sin(a)*r*1.0),(.090,.060,.070),'gm2',.008,(X,V(0,math.cos(a),math.sin(a)),V(0,-math.sin(a),math.cos(a))))
    with P.on('glow_core',(0,0,0)):
        P.box(c+V(1.02,0,0),(1.24,.060,.060),'cyan',0)
        for x,r in((.425,.262),(.29,.292)): P.lathe(c+X*x,X,[(r*.80,0),(r,0),(r,.050),(r*.80,.050)],'cyan',28)
    with P.on('armor_cannon_side',(-.05,.1,.34)): pl(P,(-.085,.105,.352),(0,.05,1),Y,[[-.32,-.09],[-.22,-.215],[.17,-.225],[.29,-.08],[.26,.14],[.14,.23],[-.20,.22],[-.32,.10]],.075,cut=.6,off=.02,slit=3)
    with P.on('armor_cannon_top',(-.05,.38,.2)): pl(P,(-.07,.395,.20),(.0,1,.10),X,[[-.12,-.24],[.12,-.24],[.14,.14],[.0,.25],[-.14,.14]],.055,cut=None,slit=2)
    P.drum((-.34,.17,.20),Z,.14,.27,8); hoses(P,(-.44,.18,.26),(.10,-.12,.32),(-.12,-.24,.05),3,.018,(.03,0,.02))
    P.muzzle((1.72,.11,.20))

@hone('melee-spear-vajra','바즈라',5.0,'바즈라(말뚝 발사기): 팔뚝을 감싼 유압통 네 개가 굵은 쇠말뚝을 한 번에 밀어 냄','#ffb45a','찌르기')
def _(P):
    P.cyl((CUP-.10,0,0),(1.62,0,0),.085,'gd',24)
    P.lathe((.58,0,0),X,ch([(.06,0),(.155,0),(.175,.05),(.175,.14),(.150,.18),(.06,.18)],.008),'gm',12); P.lathe((1.46,0,0),X,ch([(.06,0),(.190,0),(.200,.05),(.200,.13),(.140,.24),(.06,.24)],.008),'gm',12)
    for i in range(12): a=i*math.pi/6; P.bolt((1.53,math.cos(a)*.198,math.sin(a)*.198),(0,math.cos(a),math.sin(a)),.010)
    for i in range(4):
        a=i*math.pi/2+.785; o=V(0,math.cos(a),math.sin(a))*.150; P.cyl(o+X*.72,o+X*1.10,.062,'edge',18); P.lathe(o+X*1.08,X,ch([(.02,0),(.072,0),(.072,.05),(.02,.05)],.005),'gm2',18); P.cyl(o+X*1.10,o+X*1.50,.036,'chrome',16)
        for x in(.76,.92): P.lathe(o+X*x,X,ch([(.05,0),(.070,0),(.070,.028),(.05,.028)],.003),'gd',18)
    with P.on('armor_collar',(.9,0,0),'mace'):
        for s in(1,-1): pl(P,(1.00,0,s*.232),(0,0,s),Y,[[-.24,-.085],[.18,-.10],[.24,0],[.18,.10],[-.24,.085]],.045,cut=None,slit=0)
    r=[(1.66,.120),(1.95,.128),(2.12,.095),(2.46,.004)]   # 네모난 쇠말뚝
    for (x0,a),(x1,b) in zip(r,r[1:]): P.hull([(x,y*q,z*q) for x,q in((x0,a),(x1,b)) for y,z in((1,0),(0,1),(-1,0),(0,-1))],'steel',0)
    edge_=[V(1.70,.0,.122),V(1.95,0,.130)]
    with P.on('heat_edge',(1.7,0,0),'mace'):
        for i in range(4): a=i*math.pi/2; o=V(0,math.cos(a),math.sin(a)); P.beam(X*1.70+o*.118,X*1.94+o*.126,.016,.020,'cyan',0,up=(.0,.7,.7))
    return (2.46,0,0)

# 말뚝 발사기의 팔과 관제 모듈도 같은 쇠빛으로
def _worn(id):
    f=PARTS[id]
    def run():
        raw=kit.Part.raw; mp={'metal':'gun','amber':'edge','paint':'gm','paint2':'gm2','plate':'gd'}
        def r(s,vs,fs,mat,*a,**k): return raw(s,vs,fs,mp.get(mat,mat),*a,**k)
        kit.Part.raw=r
        try: return f()
        finally: kit.Part.raw=raw
    PARTS[id]=run
for _i in('melee-spear-vajra','head-susanoo'): _worn(_i)

# 굵은 팔: 말뚝 발사기의 윗팔·아래팔을 축 둘레로 굵힘
def _thick(id,ku,kf):
    f=PARTS[id]
    def run():
        P=f(); K=O1_K; A=math.radians(M_.A0)
        for ns,o,d,k in((('shoulder','armor_cover'),M_.S0*K,M_.DU,ku),(('elbow',),M_.E0*K,V(math.cos(A),math.sin(A),0),kf)):
            for n in ns:
                if n not in P.nodes: continue
                v=np.array(P.nodes[n]['v']); t=((v-o)@d)[:,None]*d; P.nodes[n]['v']=(o+t+(v-o-t)*k).tolist()
        return P
    PARTS[id]=run
import onehand as _O; O1_K=_O.K; M_=_O.M
_thick('melee-spear-vajra',1.24,1.22)
