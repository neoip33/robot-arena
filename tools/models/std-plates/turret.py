from pl import *
A=kit.Part.armor
def octa(w,f,b,c=.12,y=0):   # 여덟모 바닥: 옆 반폭 w, 앞 f, 뒤 -b
    return [(x,y,z) for x,z in((w,f-c),(w-c,f),(-w+c,f),(-w,f-c),(-w,-b+c),(-w+c,-b),(w-c,-b),(w,-b+c))]
def glowline(P,a,b,n,h=.022):
    a,b,n=V(a),V(b),unit(V(n)); d=unit(b-a); u=np.cross(n,d); m=(a+b)/2; L=np.linalg.norm(b-a)
    P.box(m+n*.002,(L+.02,h*2.0,.012),'dark',.001,(d,u,n))
    with P.on('glow_fix_line',(0,0,0)): P.box(m+n*.008,(L,h,.010),'cyan',0,(d,u,n))
def big(P): return P.at(S(1.14,1.22,1.14))
def base(P,top=.20):
    """포탑 지붕에 묻히는 받침(세 장비 공통): 여덟모 장갑 테 + 금색 띠 + 볼트 + 청록 선"""
    P.hull(octa(.50,.37,.45,.14,-.02)+octa(.50,.37,.45,.14,.09),'metal',.012)
    P.hull(octa(.485,.358,.437,.14,.09)+octa(.485,.358,.437,.14,.115),'amber',.002)
    P.hull(octa(.47,.345,.425,.135,.112)+octa(.39,.285,.355,.12,top),'paint',.010)
    for x in(-.30,.30):
        for z in(.362,-.437): P.bolt((x,.05,z),(0,0,1 if z>0 else -1),.014)
    for s in(1,-1):
        for z in(.16,-.22): P.bolt((s*.50,.05,z),(s,0,0),.014)
        glowline(P,(s*.502,.05,.06),(s*.502,.05,-.10),(s,0,0))
    glowline(P,(-.18,.052,.372),(.18,.052,.372),(0,0,1))
@part('obs-scout')
def scout(P):
    with big(P):
        base(P,.19)
        # 접이식 레이더 접시: 두 팔 멍에 + 경첩
        P.drum((-.10,.215,.02),Y,.145,.07,10)
        c=V(-.10,.47,.05); ax=unit(V(0,.50,1))
        for s in(1,-1):
            P.beam((-.10+s*.11,.22,-.02),(-.10+s*.245,.47,.02),.055,.05,'paint2',.008); P.drum((-.10+s*.250,.47,.03),X,.042,.05,6)
        u,v,n=basis(ax,Y)
        P.lathe(c-n*.06,n,ch([(.01,0),(.07,.0),(.17,.035),(.245,.095),(.232,.105),(.16,.062),(.07,.032),(.01,.030)],.003),'paint2',40)
        P.ring(c+n*.040,.016,.250,.024,'amber',axis=n)
        for i in range(8):
            w=2*math.pi*i/8; e=u*math.cos(w)+v*math.sin(w); P.cyl(c-n*.022,c+n*.040+e*.232,.008,'metal',8)
        for i in range(3):
            w=2*math.pi*i/3+math.pi/2; e=u*math.cos(w)+v*math.sin(w); P.cyl(c+n*.045+e*.22,c+n*.175,.009,'steel',8)
        P.cyl(c+n*.15,c+n*.20,.030,'metal',16)
        with P.on('glow_fix_eye',(0,0,0)): P.disc(c+n*.205,n,.022,.008,'cyan',seg=16)
        # 접힌 옆날개 두 장(접이식 표시)
        for s in(1,-1):
            q=c+u*s*.30-n*.01
            with P.on('armor_wing_'+('R' if s>0 else 'L'),tuple(q)): P.box(q,(.07,.27,.028),'paint',.006,(unit(u+n*s*.55),v,unit(n-u*s*.55)))
            P.cyl(c+u*s*.255-v*.11,c+u*s*.255+v*.11,.016,'steel',10)
        # 가는 안테나 기둥
        x,z=.33,-.27
        P.drum((x,.22,z),Y,.070,.07,6); P.cyl((x,.22,z),(x,.55,z),.040,'metal',14); P.cyl((x,.55,z),(x,.82,z),.028,'steel',12); P.cyl((x,.82,z),(x,1.02,z),.017,'steel',8)
        for y,l in((.66,.10),(.76,.075),(.86,.05)): P.beam((x-l,y,z),(x+l,y,z),.014,.014,'metal',.002); P.box((x+l,y,z),(.018,.05,.018),'brass',.002); P.box((x-l,y,z),(.018,.05,.018),'brass',.002)
        for y in(.55,.82): P.ring((x,y,z),.035,.034,.012,'amber',axis=Y)
        with P.on('glow_fix_line',(0,0,0)): P.disc((x,1.03,z),Y,.034,.05,'cyan',seg=12)
        # 광학 상자
        with P.on('armor_optic',(.25,.25,.10)):
            P.hull([(.25+a,y,.10+b) for a in(-.09,.09) for y,b in((.19,-.09),(.19,.11),(.31,-.08),(.31,.08))],'paint2',.010); P.disc((.25,.25,.195),Z,.052,.03,'metal',seg=24); P.disc((.25,.25,.213),Z,.036,.012,'glass',seg=20)
        with P.on('glow_fix_eye',(0,0,0)): P.disc((.25,.25,.222),Z,.014,.004,'cyan',seg=12)
        P.vent((-.34,.20,-.27),X,(0,0,-1),Y,.14,.10,3); wire(P,[(.30,.21,-.22),(.20,.26,-.24),(.02,.21,-.20)],.016,'rubber')
@part('obs-heavy')
def heavy(P):
    with big(P):
        base(P,.20)
        # 낮고 두꺼운 관측탑
        lo=octa(.385,.300,.345,.13,.19); hi=octa(.335,.250,.310,.12,.47)
        P.hull(lo+hi,'paint',.012)
        P.hull(octa(.362,.278,.335,.125,.466)+octa(.362,.278,.335,.125,.498),'amber',.003)
        P.hull(octa(.35,.266,.323,.12,.495)+octa(.28,.20,.26,.10,.565),'paint2',.012)
        # 잠망경 눈틈: 두꺼운 눈두덩 + 어두운 홈 + 안쪽 가는 빛
        P.box((0,.345,.284),(.50,.085,.045),'dark',.004)
        with P.on('armor_brow',(0,.43,.30)):
            P.hull([(s*x,y,z) for s in(1,-1) for x,y,z in((.30,.470,.27),(.30,.400,.335),(.27,.385,.34),(.27,.388,.26),(.29,.455,.25))],'paint2',.008)
        P.hull([(s*x,y,z) for s in(1,-1) for x,y,z in((.29,.300,.33),(.27,.215,.345),(.27,.215,.27),(.29,.300,.26))],'metal',.008)
        for x in(-.27,0,.27): P.box((x,.345,.305),(.030,.095,.030),'metal',.004)
        with P.on('glow_fix_eye',(0,0,0)):
            for x in(-.135,.135): P.box((x,.343,.309),(.21,.020,.006),'cyan',0)
        for x in(-.20,.20): P.bolt((x,.255,.345),Z,.016)
        # 옆 증가장갑과 작은 옆 눈틈
        for s in(1,-1):
          with P.on('armor_side_'+('R' if s>0 else 'L'),(s*.40,.33,-.05)):
            P.hull([(s*x,y,z) for x,y,z in((.36,.22,.14),(.36,.22,-.24),(.425,.25,.12),(.425,.25,-.22),(.41,.41,.10),(.41,.41,-.20),(.34,.44,.12),(.34,.44,-.22))],'paint2',.012)
            P.box((s*.428,.345,-.05),(.012,.030,.16),'dark',.002)
            with P.on('glow_fix_line',(0,0,0)): P.box((s*.436,.345,-.05),(.006,.014,.13),'cyan',0)
            for z in(.08,-.18): P.bolt((s*.425,.28,z),(s,0,0),.014)
        # 지붕 해치 + 잠망경 두 개
        P.disc((-.02,.575,-.06),Y,.150,.040,'metal',seg=32); P.ring((-.02,.592,-.06),.020,.155,.022,'amber',axis=Y); P.disc((-.02,.600,-.06),Y,.110,.025,'paint',seg=28)
        for a in range(0,360,45): P.bolt((-.02+.128*math.cos(math.radians(a)),.598,-.06+.128*math.sin(math.radians(a))),Y,.012)
        P.handle((-.02,.615,-.06),X,Z,Y,.11,.035,.010)
        for x in(-.16,.14):
            P.hull([(x+a,y,z) for a in(-.055,.055) for y,z in((.545,.19),(.545,.09),(.635,.17),(.635,.10))],'paint2',.008); P.box((x,.605,.192),(.080,.030,.012),'dark',.001)
            with P.on('glow_fix_eye',(0,0,0)): P.box((x,.605,.200),(.060,.010,.004),'cyan',0)
        u,v,n=basis((0,.25,1),Y); P.hazard((0,.450,.300),u,v,n,.16,.035,5); P.vent((0,.33,-.34),(-1,0,0),Y,(0,0,-1),.26,.13,4)
@part('obs-core')
def core(P):
    with big(P):
        base(P,.18)
        P.lathe((0,.17,-.02),Y,ch([(.02,0),(.36,0),(.36,.07),(.32,.09),(.02,.09)],.008),'metal',48)
        P.ring((0,.255,-.02),.028,.350,.035,'amber',axis=Y)
        # 반쯤 묻힌 감지 돔
        pr=[(.02,0)]+[(.29*math.cos(a),.27*math.sin(a)) for a in np.linspace(0,math.pi/2*.97,12)]+[(.01,.27)]
        P.lathe((0,.245,-.02),Y,pr,'dark',48)
        P.ring((0,.335,-.02),.030,.284,.022,'metal',axis=Y)
        with P.on('glow_fix_line',(0,0,0)): P.ring((0,.335,-.02),.014,.292,.010,'cyan',axis=Y)
        # 돔을 감싸는 장갑 꽃잎 네 장
        for ang in(45,135,225,315):
            t=math.radians(ang); e=V(math.sin(t),0,math.cos(t)); s=V(math.cos(t),0,-math.sin(t)); o=V(0,0,-.02)
            with P.on('armor_petal_%d'%ang,tuple(o+e*.34+V(0,.30,0))):
                P.hull([o+e*r+s*w+V(0,y,0) for r,y,w0 in((.315,.21,.13),(.375,.21,.14),(.335,.36,.11),(.285,.355,.10),(.215,.470,.055),(.250,.465,.060)) for w in(-w0,w0)],'paint',.012)
                P.beam(o+e*.338+V(0,.368,0),o+e*.253+V(0,.474,0),.050,.014,'amber',.002,up=e)
                P.bolt(o+e*.362+V(0,.27,0),unit(e+V(0,.25,0)),.018)
        # 정면 렌즈와 꼭대기 마개
        d=unit(V(0,.42,1)); c=V(0,.245,-.02)+d*.275
        P.disc(c-d*.015,d,.095,.055,'metal',seg=28); P.ring(c+d*.014,.018,.088,.018,'amber',axis=d); P.disc(c+d*.016,d,.062,.016,'glass',seg=24)
        with P.on('glow_fix_eye',(0,0,0)): P.disc(c+d*.030,d,.030,.006,'cyan',seg=16)
        P.disc((0,.515,-.02),Y,.085,.040,'metal',seg=24); P.disc((0,.545,-.02),Y,.050,.026,'paint2',seg=20)
        with P.on('glow_fix_line',(0,0,0)): P.disc((0,.565,-.02),Y,.022,.008,'cyan',seg=12)
