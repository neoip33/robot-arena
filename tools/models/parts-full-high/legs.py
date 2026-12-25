"""높은 등급 하체 12종. 2.5성 크기로 적고 등급 배율(G)을 곱한다. 허리 고리와 결합 지름은 그대로"""
from hi import *
HIP,KNEE,ANK,FLOOR=V(.41,-.36,0),V(.41,-.79,.26),V(.41,-1.42,-.03),-1.62
def waist(P):
    P.waist_top(.07)
def biped(P,armor,foot='hoof',thick=1.):
    """이족 뼈대: 골반, 허벅지·종아리 뼈대, 유압, 관절 통, 발. armor(n) = 부품마다 다른 장갑"""
    waist(P)
    with P.at(S(P.gs,P.gs,P.gs)):
        with P.on('pelvis',(0,-.2,0)):
            P.hull(mir([(.20,-.09,.20),(.20,-.09,-.22),(.17,-.36,.15),(.17,-.36,-.17),(.27,-.20,.12),(.27,-.20,-.14)]),'metal',.014); P.cyl((-.40,-.30,0),(.40,-.30,0),.105,'dark',28)
            for s in(1,-1):
                P.drum((s*.275,-.31,0),X,.140,.06,10); wire(P,[(s*.13,-.10,-.24),(s*.24,-.13,-.27),(s*.30,-.26,-.20),(s*.33,-.42,-.12)],.015,'copper'); wire(P,[(s*.15,-.12,.20),(s*.27,-.16,.20),(s*.31,-.28,.16)],.013)
        def side(n):
            x=.41; X_=V(1,0,0); d=unit(KNEE-HIP); f=unit(V(0,0,1)-d*d[2]); e=unit(ANK-KNEE); g=unit(V(0,0,1)-e*e[2])
            with P.on('hip_'+n,HIP,'pelvis'):
                P.drum(HIP,X,.150*thick,.27,10); P.beam(HIP+d*.05,KNEE-d*.05,.17*thick,.16*thick,'metal',.012,up=f); 
                for q in(-.105,.105): cyl2(P,HIP+d*.10-f*.115+X_*q*.55,KNEE-d*.03-f*.125+X_*q*.55,.030,.55,X,'dark')
                P.beam(HIP+X_*.0-f*.02-d*.02,HIP+d*.20-f*.13,.20,.08,'metal',.010,up=f)
                for q in(-.125,.125): wire(P,[HIP+X_*q+f*.08,HIP+d*.14+X_*q*1.25+f*.13,HIP+d*.32+X_*q*1.2+f*.13,KNEE+X_*q-d*.02+f*.10],.012,'copper' if q>0 else 'rubber')
            with P.on('knee_'+n,KNEE,'hip_'+n):
                P.drum(KNEE,X,.128*thick,.29,8); P.beam(KNEE+e*.04,ANK-e*.03,.155*thick,.15*thick,'metal',.012,up=g,w1=.13*thick,h1=.12*thick)
                for q in(-.075,.075): cyl2(P,KNEE+e*.13-g*.135+X_*q,ANK-e*.05-g*.105+X_*q,.032,.56,X,'dark')
                P.beam(KNEE-g*.02,KNEE+e*.15-g*.14,.20,.08,'metal',.010,up=g); P.cyl(ANK-e*.10-X_*.10,ANK-e*.10+X_*.10,.055,'steel',20)
                for q in(-.11,.11): wire(P,[KNEE+X_*q-g*.10,KNEE+e*.20+X_*q*1.35-g*.10,KNEE+e*.42+X_*q*1.25-g*.08,ANK-e*.04+X_*q*.8-g*.04],.012,'copper' if q<0 else 'rubber')
            with P.on('ankle_'+n,ANK,'knee_'+n):
                P.drum(ANK,X,.092*thick,.24,8); P.hull([(x+a*.095,y,z) for a in(1,-1) for y,z in((-1.43,-.15),(-1.43,.10),(-1.55,.20),(-1.55,-.22))],'metal',.012); feet(P,x,n,foot)
                for q in(-.07,.07): cyl2(P,(x+q,-1.40,.055),(x+q,-1.525,.185),.022,.5,X,'dark')
            armor(n,x,d,f,e,g)
        sides(P,side)
def feet(P,x,n,kind):
    F=FLOOR
    if kind=='hoof':     # 두 갈래로 갈라진 두꺼운 앞발 + 뒷굽
        for a in(1,-1):
            P.hull([(x+a*u,y,z) for u,y,z in((.012,F+.03,-.05),(.012,F+.03,.36),(.13,F+.03,-.05),(.115,F+.03,.35),(.015,F+.12,-.02),(.015,F+.085,.30),(.125,F+.12,-.02),(.10,F+.085,.29))],'metal',.010); P.box((x+a*.070,F+.018,.16),(.105,.036,.38),'rubber',.006)
        P.hull([(x+a*u,y,z) for a in(1,-1) for u,y,z in((.09,F+.03,-.33),(.10,F+.03,-.14),(.075,F+.13,-.28),(.09,F+.14,-.14))],'metal',.010); P.box((x,F+.018,-.235),(.18,.036,.16),'rubber',.006); P.box((x,F+.07,-.08),(.17,.08,.14),'dark',.01)
    elif kind=='claw':   # 벌어진 앞발톱 셋 + 뒤 발톱
        for a,l in((-24,.36),(0,.42),(24,.36)):
            r=R(Y,a); 
            with P.at(T(x,0,.04),r): P.hull([(u*s_,y,z) for s_ in(1,-1) for u,y,z in((.050,F+.03,.02),(.055,F+.14,.04),(.046,F+.13,l*.62),(.040,F+.03,l*.70),(.012,F+.035,l),(.012,F+.005,l-.02),(.045,F+.0,l*.6),(.045,F,.03))],'steel',.007); P.box((0,F+.145,l*.36),(.080,.030,l*.42),'paint',.008); P.cyl((-.060,F+.09,.07),(.060,F+.09,.07),.030,'metal',14)
        P.hull([(x+a*u,y,z) for a in(1,-1) for u,y,z in((.055,F,-.16),(.055,F+.14,-.13),(.015,F+.02,-.38),(.05,F+.10,-.27))],'steel',.007); P.disc((x,F+.01,.0),Y,.115,.10,'metal',seg=24)
    elif kind=='slab':   # 넓은 접지판
        P.hull([(x+a*u,y,z) for a in(1,-1) for u,y,z in((.17,F+.03,-.26),(.19,F+.03,.24),(.13,F+.03,.40),(.13,F+.13,-.22),(.14,F+.13,.20),(.09,F+.085,.36))],'metal',.012)
        for z in np.linspace(-.22,.34,7): P.box((x,F+.018,z),(.30 if z<.3 else .22,.036,.055),'rubber',.005)
    P.info.setdefault('foot',kind)

@hpart('legs-chukji','축지 하체','legs','이족',5.0,sig='#7fe9ff')
def chukji(P):
    """축지(땅을 접는 걸음): 아래로 크게 벌어진 세 겹 종아리 갑, 발목 뒤로 치솟는 순간 이동 방출 날 두 쌍, 발뒤꿈치 분사"""
    with P.at(S(P.gs,P.gs,P.gs)):
        with P.on('armor_groin',(0,-.25,.25),'pelvis'):   # 앞 치마 두 겹
            plate_(P,mir([(.13,-.07,.24),(.13,-.07,.33),(.175,-.20,.36),(.175,-.20,.24),(.10,-.36,.36),(.10,-.36,.25),(.03,-.50,.31),(.03,-.50,.25)]),.036,skip=lambda m:m[2]<-.3,deco=lambda m,s,i:[])
            seam(P,(0,-.15,.395),(0,-.30,.405),(0,.05,1),.015)
        with P.on('armor_rear',(0,-.25,-.27),'pelvis'): plate_(P,mir([(.15,-.08,-.22),(.15,-.08,-.31),(.20,-.20,-.35),(.20,-.20,-.24),(.09,-.42,-.33),(.09,-.42,-.24)]),.034,skip=lambda m:m[2]>.3,deco=lambda m,s,i:['vent'])
    def ar(n,x,d,f,e,g):
        X_=V(1,0,0)
        with P.on('armor_hip_'+n,(x+.18,-.30,0),'hip_'+n):   # 골반 옆 날개판: 위로 솟은 방패
            plate_(P,[(x+a,y,z) for a,y,z in((.16,-.10,.16),(.16,-.10,-.18),(.16,-.46,.20),(.16,-.46,-.16),(.27,-.06,.10),(.27,-.06,-.14),(.315,-.24,.17),(.315,-.24,-.19),(.25,-.50,.12),(.25,-.50,-.08),(.24,.02,-.03))],.038,skip=lambda m:m[0]<-.4,deco=lambda m,s,i:['slits'] if s>.16 else [])
            seam(P,(x+.345,-.14,-.01),(x+.340,-.33,-.01),(1,0,0),.014)
        with P.on('armor_thigh_'+n,HIP+d*.25+f*.12,'hip_'+n):
            plate_(P,limb(HIP,KNEE,((.12,-.125,.160,-.02,.17,.04),(.36,-.165,.205,-.05,.235,.05),(.62,-.140,.175,-.02,.205,.05),(.74,-.100,.130,.02,.15,.04))),.040,skip=lambda m:m@f<-.6,group=lambda m,c:0,deco=lambda m,s,i:['slits'])
        with P.on('armor_knee_'+n,KNEE+g*.15,'knee_'+n):   # 무릎: 위로 뾰족한 세모 갑 두 겹
            plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.115,-.70,.36),(.135,-.80,.37),(.10,-.93,.34),(.06,-.62,.41),(.085,-.74,.475),(.07,-.88,.46),(.012,-.545,.43))],.034,skip=lambda m:m[2]<-.3,deco=lambda m,s,i:[])
            seam(P,(x,-.72,.512),(x,-.83,.505),(0,.0,1),.016)
        with P.on('armor_shin_'+n,KNEE+e*.3+g*.1,'knee_'+n):   # 종아리 갑: 아래로 벌어진 세 겹
            L=np.linalg.norm(ANK-KNEE)
            plate_(P,limb(KNEE,ANK,((.27,-.120,.135,.02,.165,.04),(.36,-.150,.170,-.03,.200,.05),(.47,-.155,.180,-.02,.195,.05))),.036,skip=lambda m:m@g<-.5 or m@e>.8,deco=lambda m,s,i:['slits'])
            plate_(P,limb(KNEE,ANK,((.47,-.170,.200,-.06,.225,.05),(.60,-.205,.245,-.10,.268,.06),(.70,-.200,.240,-.10,.250,.06))),.038,skip=lambda m:m@g<-.5 or m@e>.8,deco=lambda m,s,i:['hazard'] if i==1 else [])
        with P.on('armor_greave_'+n,ANK+g*.1,'knee_'+n):
            plate_(P,limb(KNEE,ANK,((.72,-.200,.250,-.13,.285,.06),(.90,-.235,.295,-.17,.340,.07),(1.06,-.225,.285,-.15,.345,.07))),.042,skip=lambda m:m@g<-.5 or m@e>.9,deco=lambda m,s,i:['vent'] if s>.2 else [])
            c=KNEE+e*L*.86; seam(P,c+X_*(x*0+.03-.11)+g*.375,c+X_*.12+g*.375,g+e*-.2,.015)
        with P.on('fix_blink_'+n,ANK-g*.12,'knee_'+n):   # 순간 이동 방출 날: 뒤·바깥으로 두 장
            r=ANK-e*.16-g*.15; P.hull([(x+a*.10,y,z) for a in(1,-1) for y,z in((-1.13,-.12),(-1.13,-.24),(-1.33,-.16),(-1.33,-.27))],'metal',.010)
            for a,b,h in((.11,.60,.86),(-.06,.10,.66)):
                u=nz(b*.55,.92,-.62); w=nz(b*.3,-.45,-.9); fin(P,V(x+a,-1.24,-.20),u,w,[(-.05,-.04),(-.02,.12),(h*.45,.17),(h,.02),(h*.70,-.05)],.045,'amber',((.06,.035),(h*.72,.035)),.018)
            bell(P,(x,-1.30,-.24),nz(0,-.45,-1),.072,'thrust_calf_'+n,'fix_blink_'+n)
        with P.on('armor_foot_'+n,(x,-1.52,.2),'ankle_'+n):
            plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.135,-1.50,.00),(.150,-1.545,.16),(.105,-1.55,.33),(.10,-1.44,.09),(.075,-1.47,.25),(.13,-1.56,.02),(.13,-1.565,.26))],.030,skip=lambda m:m[1]<-.5,deco=lambda m,s,i:[])
    biped(P,ar,'hoof',1.08)
def hull_pl(P,pts,t=.036,cutn=None,**k): plate_(P,pts,t,skip=cutn,**k)
nodeco=lambda m,s,i:[]
def D(*n): return lambda m,s,i:[n[i%len(n)]] if n[i%len(n)] else []
@hpart('legs-durumi','두루미 하체','legs','이족',3.5,sig='#dff1ff')
def durumi(P):
    """두루미: 골반 뒤로 겹쳐 접힌 긴 판 여섯 장, 가는 무릎과 크게 벌어진 발톱"""
    with P.at(S(P.gs,P.gs,P.gs)):
        with P.on('armor_groin',(0,-.25,.25),'pelvis'): plate_(P,mir([(.10,-.08,.23),(.10,-.08,.31),(.14,-.20,.34),(.14,-.20,.23),(.07,-.40,.33),(.07,-.40,.24)]),.034,skip=lambda m:m[2]<-.3,deco=D('slits'))
        for s,n in((1,'R'),(-1,'L')):
            with P.on('armor_tail_'+n,(s*.12,-.16,-.22),'pelvis'):
                P.beam((s*.05,-.14,-.18),(s*.30,-.12,-.26),.12,.09,'metal',.010,up=Z)
                for i in range(3): fin(P,(s*(.07+.10*i),-.14+.012*i,-.27-.012*i),nz(s*(.10+.24*i),-.86+.10*i,-.62),nz(1,.2*s,0),[(-.05,-.055),(.44-.05*i,-.075),(.66-.07*i,-.02),(.62-.07*i,.045),(.40-.05*i,.065),(-.05,.055)],.032,'amber' if i==1 else 'steel',((.08,0),(.46,-.008)) if i==1 else None,.016)
    def ar(n,x,d,f,e,g):
        X_=V(1,0,0)
        with P.on('armor_hip_'+n,(x+.18,-.30,0),'hip_'+n): plate_(P,[(x+a,y,z) for a,y,z in((.15,-.16,.14),(.15,-.16,-.16),(.15,-.50,.12),(.15,-.50,-.10),(.26,-.13,.09),(.26,-.13,-.12),(.29,-.30,.13),(.29,-.30,-.15),(.22,-.56,.02))],.034,skip=lambda m:m[0]<-.4,deco=D('hatch','slits'))
        with P.on('armor_thigh_'+n,HIP+d*.25+f*.12,'hip_'+n): plate_(P,limb(HIP,KNEE,((.20,-.125,.155,-.02,.165,.04),(.45,-.150,.185,-.04,.205,.05),(.74,-.110,.140,.0,.17,.04))),.036,skip=lambda m:m@f<-.6,group=lambda m,c:0,deco=D('slits'))
        with P.on('armor_knee_'+n,KNEE+g*.15,'knee_'+n): plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.10,-.72,.36),(.115,-.80,.38),(.08,-.92,.35),(.07,-.69,.42),(.075,-.80,.455),(.05,-.90,.43))],.030,skip=lambda m:m[2]<-.3,deco=nodeco)
        with P.on('armor_shin_'+n,KNEE+e*.3+g*.1,'knee_'+n):
            plate_(P,limb(KNEE,ANK,((.26,-.125,.140,.0,.180,.04),(.45,-.160,.185,-.03,.225,.05),(.70,-.155,.180,-.03,.215,.05),(.98,-.115,.135,.0,.165,.04))),.038,skip=lambda m:m@g<-.5 or m@e>.8,deco=D('vent','slits')); c=KNEE+e*np.linalg.norm(ANK-KNEE)*.58; seam(P,c+X_*.012+g*.258-e*.08,c+X_*.012+g*.250+e*.10,g,.016)
        with P.on('armor_calf_'+n,ANK-g*.12-e*.3,'knee_'+n): 
            r=KNEE+e*.30-g*.14; fin(P,r+X_*.0,nz(0,-.95,-.42),X_,[(-.06,-.08),(.30,-.105),(.46,-.03),(.46,.03),(.30,.105),(-.06,.08)],.034,'amber',((.04,0),(.34,0)),.018); P.beam(r+g*.10,r,.08,.10,'metal',.006,up=e)
        with P.on('armor_foot_'+n,(x,-1.50,.1),'ankle_'+n): plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.10,-1.46,-.04),(.125,-1.50,.10),(.07,-1.50,.24),(.08,-1.41,.04),(.05,-1.45,.17))],.026,skip=lambda m:m[1]<-.5,deco=nodeco)
    biped(P,ar,'claw',.98)
@hpart('legs-idaten','이다텐 하체','legs','이족',4.0,sig='#ffb45a')
def idaten(P):
    """이다텐(가장 빠른 발): 종아리 뒤 큰 분사통 한 쌍과 앞으로 숙인 칼 같은 정강이, 발 옆 구동륜"""
    with P.at(S(P.gs,P.gs,P.gs)):
        with P.on('armor_groin',(0,-.25,.25),'pelvis'): plate_(P,mir([(.15,-.08,.22),(.15,-.08,.31),(.18,-.22,.34),(.18,-.22,.22),(.05,-.40,.35),(.05,-.40,.24)]),.034,skip=lambda m:m[2]<-.3,deco=D(None,'hazard'))
        with P.on('armor_rear',(0,-.25,-.27),'pelvis'): plate_(P,mir([(.16,-.09,-.20),(.16,-.09,-.29),(.18,-.26,-.31),(.18,-.26,-.20),(.08,-.38,-.29),(.08,-.38,-.20)]),.032,skip=lambda m:m[2]>.3,deco=D('vent'))
    def ar(n,x,d,f,e,g):
        X_=V(1,0,0); L=np.linalg.norm(ANK-KNEE)
        with P.on('armor_hip_'+n,(x+.18,-.30,0),'hip_'+n): fin(P,(x+.235,-.30,-.01),(0,-.25,-1),(0,1,-.25),[(-.24,-.10),(.10,-.16),(.34,-.02),(.26,.10),(-.08,.17),(-.24,.10)],.060,'amber',((-.14,.02),(.18,.0)),.020); P.drum((x+.19,-.31,-.01),X,.09,.08,6)
        with P.on('armor_thigh_'+n,HIP+d*.25+f*.12,'hip_'+n): plate_(P,limb(HIP,KNEE,((.14,-.130,.160,-.03,.18,.04),(.40,-.160,.195,-.08,.245,.05),(.72,-.120,.150,-.02,.19,.04))),.038,skip=lambda m:m@f<-.6,group=lambda m,c:0,deco=D('hazard'))
        with P.on('armor_knee_'+n,KNEE+g*.15,'knee_'+n): plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.11,-.70,.35),(.12,-.86,.36),(.07,-.95,.36),(.03,-.60,.47),(.05,-.76,.50),(.03,-.92,.47))],.032,skip=lambda m:m[2]<-.3,deco=nodeco)
        with P.on('armor_shin_'+n,KNEE+e*.3+g*.1,'knee_'+n):   # 앞날이 선 정강이
            rows=((.24,.150,.07,.265),(.45,.180,.03,.300),(.75,.175,.02,.290),(1.02,.130,.02,.215)); pts=[]
            for t,w,b,fr in rows:
                for a in(1,-1): c=KNEE+e*L*t+X_*.012; pts+=[c+X_*a*w+g*b,c+X_*a*w*.92+g*(b+.10),c+X_*a*.018+g*fr]
            plate_(P,pts,.040,skip=lambda m:m@g<-.5 or m@e>.8,deco=D('slits',None,'hazard'))
            c=KNEE+e*L*.5; 
            for a in(1,-1): seam(P,c+X_*(a*.075+.012)+g*.285-e*.12,c+X_*(a*.075+.012)+g*.283+e*.12,g+X_*a*.8,.014)
        with P.on('fix_jet_'+n,ANK-g*.2-e*.25,'knee_'+n):
            for a in(1,-1):
                o=KNEE+e*.10-g*.215+X_*(a*.095+.01); q=unit(e*1.0-g*.22); P.lathe(o,q,ch([(.03,0),(.060,0),(.092,.07),(.092,.33),(.078,.39),(.03,.39)],.004),'metal',26); P.lathe(o+q*.10,q,ch([(.05,0),(.099,0),(.099,.03),(.05,.03)],.003),'amber',26); bell(P,o+q*.375,q,.078,'thrust_calf%s_%s'%('a' if a>0 else 'b',n),'fix_jet_'+n)
            P.box(tuple(KNEE+e*.24-g*.13+X_*.01),(.24,.10,.10),'metal',.01,(X_,e,np.cross(X_,e)))
        with P.on('armor_jet_'+n,KNEE+e*.25-g*.3,'knee_'+n): c=KNEE+e*.27-g*.330+X_*.01; tile(P,c,-g-e*.10,-e,[[-.17,-.12],[.17,-.12],[.19,.02],[.12,.15],[-.12,.15],[-.19,.02]],.034,deco=('vent',))
        with P.on('armor_foot_'+n,(x,-1.52,.2),'ankle_'+n): plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.15,-1.52,-.02),(.16,-1.55,.18),(.09,-1.56,.36),(.11,-1.43,.05),(.03,-1.47,.27),(.15,-1.575,.02),(.14,-1.58,.26))],.030,skip=lambda m:m[1]<-.5,deco=nodeco)
        with P.on('fix_wheel_'+n,(x+.2,-1.53,-.12),'ankle_'+n): P.drum((x+.205,-1.525,-.13),X,.092,.08,8,'rubber','steel'); P.drum((x-.205,-1.525,-.13),X,.092,.08,8,'rubber','steel')
    biped(P,ar,'slab',1.02)
@hpart('legs-jaguar','재규어 하체','legs','이족',4.5,sig='#ffd76a')
def jaguar(P):
    """재규어: 육각 비늘판이 흩어져 붙은 넓은 허벅지, 앞으로 튀어나온 이단 무릎, 갈고리 발"""
    with P.at(S(P.gs,P.gs,P.gs)):
        with P.on('armor_groin',(0,-.25,.25),'pelvis'): plate_(P,mir([(.14,-.07,.23),(.14,-.07,.32),(.19,-.17,.35),(.19,-.17,.23),(.12,-.33,.36),(.12,-.33,.24)]),.036,skip=lambda m:m[2]<-.3,deco=D(None,'slits')); tile(P,(0,-.42,.31),(0,-.25,1),Y,[[-.09,.09],[.09,.09],[.05,-.09],[0,-.13],[-.05,-.09]],.030)
        with P.on('armor_rear',(0,-.25,-.27),'pelvis'): plate_(P,mir([(.16,-.08,-.21),(.16,-.08,-.31),(.21,-.22,-.34),(.21,-.22,-.22),(.08,-.40,-.32),(.08,-.40,-.22)]),.034,skip=lambda m:m[2]>.3,deco=D('vent'))
    def ar(n,x,d,f,e,g):
        X_=V(1,0,0); L=np.linalg.norm(ANK-KNEE)
        with P.on('armor_hip_'+n,(x+.18,-.30,0),'hip_'+n): 
            plate_(P,[(x+a,y,z) for a,y,z in((.17,-.08,.17),(.17,-.08,-.22),(.17,-.44,.19),(.17,-.44,-.22),(.29,-.05,.12),(.29,-.05,-.17),(.33,-.22,.16),(.33,-.22,-.22),(.27,-.48,.13),(.27,-.48,-.16))],.036,skip=lambda m:m[0]<-.4,deco=nodeco,over=0)
            u,v,m=basis((1,-.02,0),Y); 
            for i,(a,b,r) in enumerate(((.0,.0,.062),(.10,.055,.048),(-.10,.06,.050),(.085,-.075,.044),(-.075,-.085,.052),(-.01,.115,.040),(.01,-.135,.036))): c=V(x+.350,-.245,-.02)+u*a+v*b; P.prism(ngon(6,r),.020,c-m*.008,u,v,m,'amber' if i in(0,4) else 'dark',.002); P.prism(ngon(6,r*.82),.024,c,u,v,m,'paint2',0,taper=.008)
        with P.on('armor_thigh_'+n,HIP+d*.25+f*.12,'hip_'+n): plate_(P,limb(HIP,KNEE,((.10,-.145,.170,-.03,.19,.05),(.38,-.175,.215,-.10,.255,.06),(.70,-.130,.160,-.03,.205,.05))),.040,skip=lambda m:m@f<-.6,group=lambda m,c:0,deco=D('slits'))
        with P.on('armor_knee_'+n,KNEE+g*.15,'knee_'+n):
            plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.125,-.68,.35),(.140,-.80,.37),(.11,-.94,.34),(.08,-.64,.44),(.09,-.76,.50),(.07,-.88,.47))],.034,skip=lambda m:m[2]<-.3,deco=nodeco)
            for a in(1,-1): fin(P,(x+a*.075,-.69,.45),nz(a*.18,.92,.36),nz(0,-.36,.92),[(-.10,-.045),(.13,-.04),(.24,.01),(.10,.045),(-.10,.045)],.034,'amber')
        with P.on('armor_shin_'+n,KNEE+e*.3+g*.1,'knee_'+n):
            plate_(P,limb(KNEE,ANK,((.28,-.135,.150,.0,.185,.04),(.48,-.180,.210,-.06,.245,.06),(.70,-.185,.215,-.07,.240,.06))),.038,skip=lambda m:m@g<-.5 or m@e>.8,deco=D('vent','slits')); plate_(P,limb(KNEE,ANK,((.68,-.165,.195,-.06,.260,.05),(.86,-.190,.225,-.08,.285,.06),(1.03,-.150,.185,-.04,.240,.05))),.036,skip=lambda m:m@g<-.5 or m@e>.8,deco=D('hazard',None)); c=KNEE+e*L*.52; seam(P,c+X_*-.08+g*.286,c+X_*.11+g*.286,g,.016)
        with P.on('armor_calf_'+n,ANK-g*.12-e*.3,'knee_'+n):
            for i in range(2): r=KNEE+e*(.16+.17*i)-g*.15; fin(P,r,nz(0,.10-.35*i,-1),X_,[(-.06,-.09),(.18,-.075),(.32-.05*i,.0),(.18,.075),(-.06,.09)],.036,'amber' if i==0 else 'steel',((.0,0),(.20,0)) if i==0 else None,.016)
        with P.on('armor_foot_'+n,(x,-1.50,.1),'ankle_'+n): plate_(P,[(x+a*u,y,z) for a in(1,-1) for u,y,z in((.13,-1.47,-.08),(.155,-1.50,.10),(.10,-1.50,.26),(.11,-1.39,.02),(.06,-1.44,.19))],.030,skip=lambda m:m[1]<-.5,deco=nodeco)
    biped(P,ar,'claw',1.05)

# ── 4족 ──
QH,QK,QA,QF=.694,1.020,1.129,-1.314; Q_ANG={'FR':-43.3,'BR':43.3,'BL':136.7,'FL':-136.7}
def quad(P,armor,deck,foot='claw',thick=1.,twin=False,tw=.15):
    """4족 뼈대. 다리마다 바깥쪽이 +x 인 제 좌표에서 그리고 45도 가까이 돌려 놓음. 넓이는 규격 상한 때문에 조금만 키움"""
    waist(P); k=1+(P.gs-1)*.25
    with P.at(S(k,P.gs,k)):
        P.lathe((0,-.33,0),Y,ch([(.05,0),(.40,0),(.56,.08),(.60,.15),(.52,.24),(.05,.24)],.01),'metal',8*4)
        P.cyl((0,-.40,0),(0,-.32,0),.24,'dark',28); deck(P)
        for n,a in Q_ANG.items():
            P.rng.seed(5); back=n[0]=='B'
            with P.at(R(Y,a)):
                P.beam((.40,-.215,0),(QH+.02,-.215,0),.22,.20,'metal',.012)
                with P.on('hip_'+n,(QH,-.218,0)):
                    P.drum((QH,-.218,0),Z,.115*thick,.27,8); P.beam((QH,-.218,0),(QK,-.196,0),.18*thick,.17*thick,'metal',.012)
                    for z in(-.115,.115): cyl2(P,(QH+.03,-.10,z*.9),(QK-.01,-.09,z*.9),.030,.55,Z,'dark')
                    wire(P,[(.60,-.13,.15),(.74,-.03,.19),(.92,-.05,.19),(1.0,-.16,.16)],.014,'copper')
                with P.on('knee_'+n,(QK,-.196,0),'hip_'+n):
                    P.drum((QK,-.196,0),Z,.140*thick,.30,10); K,An=V(QK,-.196,0),V(QA,-1.155,0); e=unit(An-K); o=unit(np.cross(V(Z),e)); o=o if o[0]>0 else -o
                    for z in((-tw,tw) if twin else (0,)):
                        w=.60 if twin else 1.; P.beam(K+V(0,0,z)+e*.05,An+V(0,0,z)-e*.02,.155*thick*w,.16*thick,'metal',.012,up=o,w1=.12*w)
                        for q in(-.085*w,.085*w): cyl2(P,K+e*.16-o*.145+V(0,0,z+q),An-e*.08-o*.115+V(0,0,z+q),.034 if not twin else .026,.58,Z,'dark')
                        P.beam(K+e*.04+V(0,0,z),K+e*.18-o*.15+V(0,0,z),.22*w,.08,'metal',.008,up=o)
                    wire(P,[K-o*.10+V(0,0,.13),K+e*.25-o*.10+V(0,0,.17),K+e*.6-o*.06+V(0,0,.15),An-e*.06+V(0,0,.09)],.014)
                with P.on('ankle_'+n,(QA,-1.155,0),'knee_'+n):
                    for z in((-tw,tw) if twin else (0,)):
                        with P.at(T(0,0,z)): qfoot(P,foot,.62 if twin else 1.)
                    if twin: P.cyl((QA,-1.155,-tw-.09),(QA,-1.155,tw+.09),.06,'dark',18)
                armor(P,n,back,K,An,e,o)
def qfoot(P,kind,w=1.):
    P.drum((QA,-1.155,0),Z,.085,.22*w,8); P.hull([(QA+a,y,z*w) for z in(-.10,.10) for a,y in((-.09,-1.17),(.09,-1.17),(-.13,-1.25),(.14,-1.25))],'metal',.010)
    if kind=='claw':
        for a in(-38,0,38) if w==1 else(-12,12):
            with P.at(T(QA,0,0),R(Y,a)): P.hull([(u,y,z*w) for z in(-1,1) for u,y,z in((.05,QF+.02,.05),(.06,QF+.12,.05),(.20,QF+.11,.042),(.27,QF,.030),(.05,QF,.05))]+[(.36,QF+.01,0)],'steel',.007); P.box((.15,QF+.125,0),(.15,.026,.070*w),'paint',.006)
        with P.at(T(QA,0,0)): P.hull([(u,y,z*w) for z in(-.05,.05) for u,y in((-.05,QF),(-.05,QF+.12),(-.20,QF+.07),(-.25,QF))],'steel',.007)
    elif kind=='hoof':
        P.lathe((QA,QF,0),Y,ch([(.02,0),(.20*w,0),(.20*w,.03),(.155*w,.11),(.02,.11)],.006),'metal',28); P.lathe((QA,QF+.028,0),Y,ch([(.10*w,0),(.207*w,0),(.200*w,.026),(.10*w,.026)],.003),'steel',28)
        for i in range(8): a=math.pi/4*i; P.box((QA+.165*w*math.cos(a),QF+.012,.165*w*math.sin(a)),(.07*w,.024,.07*w),'rubber',.004,((math.cos(a),0,math.sin(a)),(0,1,0),(-math.sin(a),0,math.cos(a))))
    elif kind=='pad':
        P.hull([(QA+a*math.cos(t),y,a*math.sin(t)*w) for t in [math.pi/4*i+math.pi/8 for i in range(8)] for a,y in((.23,QF+.02),(.23,QF+.05),(.12,QF+.13))],'metal',.008); P.disc((QA,QF,0),Y,.215*w,.03,'rubber',seg=8)
def dome(P,node='armor_dome',q=.15,skip=(),deco=('slits',),amb=(0,2)):
    """허리 고리 둘레 덮개 판(앞뒤·옆 네 장 + 사이 네 장)"""
    for i in range(8):
        if i in skip or i%2==1: continue
        a=math.pi/4*i; d=V(math.sin(a),0,math.cos(a)); nd='%s_%s'%(node,'FRBL'[i//2])
        with P.on(nd,tuple(d*.55+V(0,-.18,0))): tile(P,d*.545+V(0,-.165,0),d+V(0,.55,0),Y,[[-.20,-.10],[.20,-.10],[.17,.085],[.11,.12],[-.11,.12],[-.17,.085]],.040,deco=deco)
def qshin(P,n,K,An,rows,node='armor_shin_',z=0,**k):
    """종아리 갑: rows=(t, 반폭, 뒤, 앞, 모따기)"""
    pts=[]; e=An-K; L=np.linalg.norm(e); e=e/L; o=unit(np.cross(V(Z),e)); o=o if o[0]>0 else -o
    for t,w,b,f,c in rows:
        for a,q in((w-c,b),(w,b+c),(w,f-c),(w-c,f)): pts+=[K+e*L*t+o*q+V(0,0,z+s*a) for s in(1,-1)]
    with P.on(node+n,tuple(K+e*L*.5),'knee_'+n): plate_(P,pts,k.pop('t',.038),skip=k.pop('skip',lambda m:m@o<-.55 or abs(m@e)>.8),**k)
@hpart('legs-buffalo','버팔로 하체','legs','4족',3.5,sig='#d9a066')
def buffalo(P):
    """버팔로: 앞다리 쪽에 산처럼 몰린 두꺼운 어깨 덩어리, 뒷다리는 간결. 둥근 굽"""
    def ar(P,n,back,K,An,e,o):
        k=.80 if back else 1.
        with P.on('armor_thigh_'+n,(.86,-.1,0),'hip_'+n):
            plate_(P,[(x,y,s*z) for s in(1,-1) for x,y,z in((.70,-.07,.15*k),(.72,-.20,.20*k),(1.12,-.26,.20*k),(1.20,-.12,.17*k),(.80,.06+.12*(not back),.10*k),(1.04,.05+.13*(not back),.12*k),(1.16,.0+.04*(not back),.12*k))],.042,skip=lambda m:m[1]<-.6 or m[0]<-.8,deco=D('hatch','slits',None))
        if not back: seam_y=.0; 
        qshin(P,n,K,An,((.18,.155*k,-.02,.185,.05),(.45,.200*k,-.06,.245*k,.06),(.72,.185*k,-.05,.225*k,.06),(.90,.135*k,-.02,.165,.04)),deco=D('hazard' if not back else 'slits','vent'))
        c=K+e*.42+o*(.245*k+.05); 
        with P.on('armor_shin_'+n,(0,0,0),'knee_'+n): seam(P,c-e*.09,c+e*.09,o,.016)
    def deck(P): dome(P)
    quad(P,ar,deck,'hoof',1.06)
@hpart('legs-manticore','만티코어 하체','legs','4족',4.0,sig='#ff8a6a')
def manticore(P):
    """만티코어: 무릎 위에서 뒤로 휘어 넘어간 굵은 가시 판과 마디진 종아리"""
    from heads import arcfin
    def ar(P,n,back,K,An,e,o):
        with P.on('armor_thigh_'+n,(.86,-.1,0),'hip_'+n):
            plate_(P,[(x,y,s*z) for s in(1,-1) for x,y,z in((.72,-.08,.14),(.74,-.22,.17),(1.10,-.26,.18),(1.17,-.14,.14),(.84,.02,.09),(1.06,.0,.10))],.038,skip=lambda m:m[1]<-.6 or m[0]<-.8,deco=D('slits'))
            arcfin(P,(.80,-.02,0),(1,0,0),Y,.21,.35,-18,96,.075,12,taper=.90,bend=.10)
        for i,(a,b,w) in enumerate(((.17,.40,.165),(.38,.63,.175),(.61,.88,.155))): qshin(P,n,K,An,((a,w*.82,-.03,.165,.04),((a+b)/2+.05,w,-.06,.235,.05),(b,w*.92,-.05,.215,.05)),'armor_seg%d_'%i,deco=D('slits' if i==1 else None),t=.034,over=1 if i==1 else 0)
        with P.on('armor_seg1_'+n,(0,0,0),'knee_'+n):
            for s in(1,-1): fin(P,K+e*.52+o*.06+V(0,0,s*.20),nz(*(o*.4-e*.35+V(0,0,s*1.0))),o,[(-.03,-.06),(.13,-.035),(.24,.02),(.10,.05),(-.03,.06)],.030,'steel')
    def deck(P): dome(P,deco=('vent_s',))
    quad(P,ar,deck,'claw',1.0)
@hpart('legs-griffin','그리핀 하체','legs','4족',4.5,sig='#9fd8ff')
def griffin(P):
    """그리핀: 앞무릎 바깥으로 넓게 편 넉 장 겹판 날개, 뒷다리는 짧은 두 장"""
    def ar(P,n,back,K,An,e,o):
        with P.on('armor_thigh_'+n,(.86,-.1,0),'hip_'+n): plate_(P,[(x,y,s*z) for s in(1,-1) for x,y,z in((.70,-.08,.14),(.72,-.22,.18),(1.12,-.27,.19),(1.20,-.15,.15),(.82,.03,.09),(1.08,.02,.10))],.040,skip=lambda m:m[1]<-.6 or m[0]<-.8,deco=D('hatch','slits'))
        k=2 if back else 4; sd=1 if n in('FL','BR') else -1   # 날개는 진행 방향 바깥 옆으로
        with P.on('armor_wing_'+n,(1.04,-.10,sd*.17),'hip_'+n):
            P.drum((1.03,-.12,sd*.18),Z,.10,.10,8)
            for i in range(k):
                a=math.radians(98-24*i if not back else 80-30*i); d=nz(math.cos(a)*.55-.10,math.sin(a),sd*.10); w=nz(*np.cross(V(0,0,sd),d)); Lw=(.44,.54,.50,.40)[i]*(.72 if back else 1); fin(P,V(1.02,-.12,sd*(.205+.022*i)),d,w,[(-.03,-.050),(Lw*.62,-.072),(Lw,-.030),(Lw*.94,.030),(Lw*.55,.060),(-.03,.050)],.028,'amber' if i%2==0 else 'steel',((.08,-.006),(Lw*.74,-.010)) if i%2==0 else None,.016)
        qshin(P,n,K,An,((.18,.150,-.01,.185,.05),(.42,.190,-.05,.245,.06),(.62,.185,-.05,.235,.06)),deco=D('hazard','slits')); qshin(P,n,K,An,((.58,.165,-.04,.250,.05),(.78,.190,-.06,.270,.06),(.93,.150,-.03,.215,.05)),'armor_greave_',deco=D('vent'))
        c=K+e*.40+o*.292
        with P.on('armor_shin_'+n,(0,0,0),'knee_'+n): seam(P,c+V(0,0,-.08),c+V(0,0,.08),o,.018)
    def deck(P): dome(P,deco=('hatch',))
    quad(P,ar,deck,'claw',1.04)
@hpart('legs-sleipnir','슬레이프니르 하체','legs','4족',5.0,sig='#7fe9ff')
def sleipnir(P):
    """슬레이프니르(여덟 다리): 다리마다 종아리와 굽이 둘로 갈라져 모두 여덟 발. 무릎 위로 뒤로 눕는 큰 겹판"""
    def ar(P,n,back,K,An,e,o):
        with P.on('armor_thigh_'+n,(.86,-.1,0),'hip_'+n):
            plate_(P,[(x,y,s*z) for s in(1,-1) for x,y,z in((.70,-.07,.18),(.72,-.22,.24),(1.13,-.28,.27),(1.23,-.15,.23),(.80,.05,.12),(1.08,.05,.15))],.042,skip=lambda m:m[1]<-.6 or m[0]<-.8,deco=D('hatch','slits'))
            for i in range(2 if back else 3): L=(.37,.31,.25)[i]; fin(P,(1.10-.12*i,.0+.02*i,0),nz(.06-.16*i,.92,0),V(0,0,1),[(-.06,-.14+.02*i),(L*.55,-.15+.03*i),(L*.86,-.07),(L,.0),(L*.86,.07),(L*.55,.15-.03*i),(-.06,.14-.02*i)],.036,'amber' if i%2==0 else 'steel',((.06,0),(L*.78,0)) if i%2==0 else None,.018)
        for j,z in enumerate((-.15,.15)):
            for nm,rows in(('armor_shin%d_'%j,((.20,.095,.0,.185,.03),(.42,.120,-.05,.240,.04),(.60,.115,-.05,.235,.04))),('armor_greave%d_'%j,((.57,.105,-.04,.255,.03),(.80,.135,-.09,.300,.04),(.99,.125,-.08,.290,.04)))): qshin(P,n,K,An,rows,nm,z,t=.034,deco=D('slits' if 'shin' in nm else 'vent_s',None),over=1)
            c=K+e*.80+o*.330+V(0,0,z)
            with P.on('armor_greave%d_'%j+n,(0,0,0),'knee_'+n): seam(P,c-e*.07,c+e*.07,o,.014)
    def deck(P):
        dome(P,deco=('vent',))
        for s in(1,-1): bell(P,(s*.18,-.24,-.60),(0,-.12,-1),.075,'thrust_deck_%s'%('R' if s>0 else 'L'),'base') if 0 else None
    quad(P,ar,deck,'hoof',1.02,True,.15)

# ── 캐터필러 ──
TF=-.724
def belt(P,n,path,x0,x1,pitch=.075,cuts=(.45,-.45),lug=.022):
    """궤도 한 줄. path = (z,y) 닫힌 고리(시계 반대). 앞 0, 가운데 1, 뒤 2 노드로 나눔"""
    p=[V(0,b,a) for a,b in path]; seg=[]; tot=0
    for i in range(len(p)): a,b=p[i],p[(i+1)%len(p)]; l=np.linalg.norm(b-a); seg.append((a,b,l)); tot+=l
    k=int(round(tot/pitch)); st=tot/k; cen=sum(p)/len(p); xm=(x0+x1)/2; w=x1-x0
    for j in range(k):
        s=(j+.5)*st
        for a,b,l in seg:
            if s<=l: break
            s-=l
        c=a+(b-a)/l*s; d=(b-a)/l; m=np.cross(V(X),d); m=m if m@(c-cen)>0 else -m; i=0 if c[2]>cuts[0] else 2 if c[2]<cuts[1] else 1
        with P.on('track_%s_%d'%(n,i),(xm,-.67 if i==1 else -.49,(.74,0,-.73)[i])):
            c=c-m*.018; P.box((xm,c[1],c[2]),(w,st*.86,.036),'metal',.004,(X,d,m)); P.box((xm+m[0],c[1]+m[1]*.022,c[2]+m[2]*.022),(w*.92,st*.34,lug),'rubber',.003,(X,d,m))
            for q in(-1,1): P.box((xm+q*w*.30,c[1]-m[1]*.020,c[2]-m[2]*.020),(w*.16,st*.95,.022),'dark',0,(X,d,m))
def wheels(P,zs,y,r,x0,x1,cap='steel'):
    for z in zs:
        for a,b in((x0+.02,(x0+x1)/2-.02),((x0+x1)/2+.02,x1-.02)): P.cyl((a,y,z),(b,y,z),r,'dark',22)
        P.cyl((x1-.03,y,z),(x1+.012,y,z),r*.62,cap,18); P.bolt((x1+.012,y,z),X,r*.22)
def tracked(P,armor,deck,path=None,x0=.40,x1=.72,roll=None,gw=None):
    """캐터필러 뼈대: 차체 상자, 궤도(노드 셋), 바퀴"""
    waist(P); k=1+(P.gs-1)*.25
    with P.at(S(k,P.gs,k)):
        kk=TF/ (TF)  # 바닥은 등급 배율만큼 내려감
        P.hull([(s*x,y,z) for s in(1,-1) for x,y,z in((.38,-.10,.80),(.38,-.10,-.90),(.30,-.55,.70),(.30,-.55,-.80),(.38,-.35,1.02),(.38,-.30,-1.0),(.36,-.08,.0))],'metal',.02); P.lathe((0,-.11,0),Y,ch([(.05,0),(.44,0),(.40,.05),(.05,.05)],.006),'dark',40); deck(P)
        pth=path or [(-.70,TF+.022),(.70,TF+.022),(.98,-.52),(1.02,-.42),(.94,-.31),(.80,-.27),(-.80,-.27),(-.94,-.31),(-1.0,-.42),(-.96,-.52)]
        def side(n):
            for q in(pth if isinstance(pth[0],list) else [pth]): belt(P,n,q,x0,x1)
            (roll or (lambda P:(wheels(P,np.linspace(-.62,.62,6),TF+.135,.098,x0,x1),wheels(P,(.90,-.89),-.415,.10,x0,x1),wheels(P,(-.4,0,.4),-.32,.035,x0,x1))))(P); P.beam((x0-.03,-.40,-.80),(x0-.03,-.40,.80),.10,.18,'dark',.01,up=X); armor(P,n)
        sides(P,side)
def fender(P,n,z0,z1,x0=.36,x1=.80,y=-.22,h=.07,t=.036,node='armor_deck_',deco=D('slits'),lo=0,**k):
    with P.on(node+n,((x0+x1)/2,y,(z0+z1)/2)): plate_(P,[(x,yy,z) for x,yy in((x0,y),(x0,y+h),(x1-.06,y+h),(x1,y+h*.3),(x1,y-lo)) for z in(z0,z1)],t,skip=lambda m:m[1]<-.6 or m[0]<-.7,deco=deco,**k)
def skirts(P,n,zs,x=.80,y=-.33,hh=.13,deco=('hazard','slits','vent'),glow_=0,tilt=.10):
    for i,(a,b) in enumerate(zs):
        w=abs(b-a)/2-.012
        with P.on('armor_skirt_%s%d'%(n,i),(x,y,(a+b)/2)): tile(P,(x,y,(a+b)/2),(1,-tilt,0),Y,[[-w,-hh*.6],[-w+.06,-hh],[w-.06,-hh],[w,-hh*.6],[w,hh],[-w,hh]],.044,deco=(deco[i%len(deco)],),line=((-w*.5,hh*.0),(w*.5,hh*.0),.016) if i==glow_ else None)
def nose(P,pts,node='armor_glacis',**k):
    with P.on(node,(0,-.3,1.05)): plate_(P,mir(pts),k.pop('t',.042),skip=k.pop('skip',lambda m:m[2]<-.3 or m[1]<-.8),**k)
def tail(P,deco='vent'):
    with P.on('armor_rear',(0,-.28,-1.0)): plate_(P,mir([(.36,-.12,-.86),(.36,-.40,-.92),(.30,-.14,-1.02),(.30,-.36,-1.08)]),.036,skip=lambda m:m[2]>.3 or m[1]<-.8,deco=D(deco))
    for s,n in((1,'R'),(-1,'L')): bell(P,(s*.23,-.25,-1.09),(0,.10,-1),.062,'thrust_tail_'+n,'base')
@hpart('legs-mammoth','매머드 하체','legs','캐터필러',3.5,sig='#cfe3ff')
def mammoth(P):
    """매머드: 앞으로 길게 휘어 오른 굵은 두 충각과 높은 앞 차체"""
    from heads import arcfin
    def deck(P): nose(P,[(.37,-.09,.74),(.37,-.30,1.04),(.33,-.50,.92),(.16,-.05,.78),(.16,-.24,1.14),(.14,-.48,1.02)],deco=D('hazard',None,'vent')); tail(P)
    def ar(P,n):
        fender(P,n,.10,1.04,x1=.82,h=.14,deco=D('hatch','slits')); fender(P,n,-1.0,.06,node='armor_deckb_',deco=D('vent')); skirts(P,n,((.36,1.02),(-.36,.34),(-1.0,-.38)),x=.815,glow_=1)
        with P.on('armor_ram_'+n,(.56,-.36,1.02)):
            P.beam((.52,-.36,.86),(.56,-.40,1.10),.18,.16,'metal',.012,up=Y); P.drum((.56,-.40,1.10),X,.10,.17,8)
            for a in(-.035,.035): arcfin(P,(.56+a,-.16,1.02),(0,-1,0),(0,0,1),.155,.285,-6,100,.055,12,taper=.72,bend=.22,line=a>0)
    tracked(P,ar,deck)
@hpart('legs-bulgom','불곰 하체','legs','캐터필러',4.0,sig='#ff9a6a')
def bulgom(P):
    """불곰: 앞을 통째로 막는 두꺼운 밀판과 다섯 갈래 긁개, 부푼 옆 덮개"""
    def deck(P):
        nose(P,[(.37,-.09,.72),(.37,-.30,.94),(.33,-.50,.84),(.20,-.05,.74),(.20,-.26,1.0)],deco=D('slits','vent')); tail(P,'hatch')
        for s in(1,-1): cyl2(P,(s*.24,-.30,.90),(s*.30,-.40,1.13),.05,.55,X,'dark'); P.beam((s*.36,-.50,.70),(s*.40,-.52,1.13),.10,.10,'metal',.01)
        with P.on('armor_blade',(0,-.42,1.18)):
            plate_(P,mir([(.62,-.22,1.10),(.66,-.60,1.12),(.60,-.22,1.18),(.64,-.42,1.15),(.66,-.60,1.24),(.20,-.18,1.12),(.20,-.18,1.21),(.20,-.42,1.18),(.20,-.60,1.27)]),.040,skip=lambda m:m[2]<-.3,deco=D('hazard',None,'slits'))
            for i in range(5): x=-.50+.25*i; P.hull([(x+a*.045,y,z) for a in(1,-1) for y,z in((-.56,1.20),(-.56,1.29),(-.66,1.26))]+[(x,-.70,1.33)],'steel',.006)
    def ar(P,n):
        with P.on('armor_haunch_'+n,(.62,-.12,-.4)): plate_(P,[(x,y,z) for x,y,z in((.40,-.20,.30),(.40,-.20,-1.0),(.42,-.08,.16),(.42,-.03,-.40),(.42,-.06,-.86),(.70,-.09,.16),(.72,-.05,-.40),(.70,-.08,-.86),(.84,-.18,.26),(.86,-.18,-.96),(.84,-.27,.26),(.85,-.27,-.96))],.042,skip=lambda m:m[1]<-.6 or m[0]<-.7,deco=D('hatch','vent','slits'))
        fender(P,n,.36,1.02,x1=.82,h=.08,deco=D('hazard')); skirts(P,n,((.10,1.0),(-1.0,.06)),x=.82,hh=.12,deco=('vent','hazard'),glow_=0)
    tracked(P,ar,deck)
@hpart('legs-golem','골렘 하체','legs','캐터필러',4.5,sig='#9ff0c0')
def golem(P):
    """골렘: 높이와 크기가 제각각인 두꺼운 덩어리를 쌓아 올린 옆구리, 덩어리 틈으로 새는 빛"""
    def deck(P): nose(P,[(.37,-.08,.70),(.37,-.28,1.0),(.34,-.50,.94),(.12,-.05,.74),(.12,-.22,1.10),(.12,-.50,1.06)],t=.048,deco=D('slits',None)); tail(P)
    def ar(P,n):
        B=((.62,1.06,-.32,-.12,.84),(.28,.59,-.32,-.05,.87),(-.14,.25,-.32,-.11,.85),(-.50,-.17,-.32,-.04,.88),(-1.02,-.53,-.32,-.10,.85))
        for i,(a,b,y0,y1,x) in enumerate(B):
            with P.on('armor_block_%s%d'%(n,i),(.62,(y0+y1)/2,(a+b)/2)): c=.05; plate_(P,[(.42,y0+.06,a+c),(.42,y0+.06,b-c),(.44,y1,a+c),(.44,y1,b-c),(x-.10,y1,a+c),(x-.10,y1,b-c),(x,y1-.10,a),(x,y1-.10,b),(x,y0-.12+.03*(i%2),a+.02),(x,y0-.12+.03*(i%2),b-.02)],.044,skip=lambda m:m[1]<-.6 or m[0]<-.7,deco=D('hatch' if i%2 else 'vent',None,'slits'),over=1)
            if i<4: seam(P,(.862,-.10,B[i+1][1]+.015),(.862,-.32,B[i+1][1]+.015),(1,0,0),.022)
        P.box((.84,-.20,.02),(.02,.30,1.9),'dark',.004)
    tracked(P,ar,deck)
@hpart('legs-behemoth','베헤모스 하체','legs','캐터필러',5.0,sig='#ffb45a')
def behemoth(P):
    """베헤모스: 앞뒤로 따로 선 네 개의 세모 궤도와 그 위로 겹쳐 덮은 거대한 덮개, 가운데 낮은 배"""
    def tri(z,s=1): return [(z-.34,TF+.022),(z+.34,TF+.022),(z+.46,-.62),(z+.44,-.54),(z+.11,-.17),(z,-.13),(z-.11,-.17),(z-.44,-.54),(z-.46,-.62)]
    mid=[(-.10,TF+.022),(.10,TF+.022),(.16,-.64),(.10,-.55),(-.10,-.55),(-.16,-.64)]
    def roll(P):
        for z in(.62,-.62): wheels(P,(z-.30,z-.10,z+.10,z+.30),TF+.11,.080,.42,.80); wheels(P,(z,),-.275,.115,.42,.80,'amber'); P.drum((.40,-.42,z),X,.15,.12,8); P.beam((.41,-.42,z-.22),(.41,-.42,z+.22),.10,.14,'metal',.01,up=X); P.hull([(x,y,z+a) for x in(.44,.78) for y,a in((-.30,0),(-.55,-.28),(-.55,.28))],'dark',.01)
        wheels(P,(-.06,.06),TF+.09,.055,.42,.80)
    def deck(P):
        nose(P,[(.38,-.06,.66),(.38,-.26,1.0),(.32,-.52,.92),(.20,-.03,.70),(.24,-.20,1.16),(.20,-.50,1.06)],t=.048,deco=D('vent',None,'hazard')); tail(P)
        with P.on('armor_prow',(0,-.25,1.15)): fin(P,(0,-.30,1.06),(0,.30,1),(0,1,-.30),[(-.14,-.12),(.14,-.14),(.26,.0),(.10,.17),(-.14,.14)],.10,'amber',((-.02,.02),(.14,.0)),.022)
    def ar(P,n):
        for i,z in enumerate((.62,-.62)):
            f=1 if z>0 else -1; nm='FB'[i]
            with P.on('armor_hood%s_'%nm+n,(.62,-.06,z)): plate_(P,[(x,y,z+f*q) for x,y,q in((.40,-.05,-.30),(.40,-.03,.12),(.40,-.17,.36),(.74,-.06,-.30),(.76,-.03,.10),(.74,-.17,.36),(.90,-.12,-.26),(.92,-.08,.06),(.90,-.24,.30))],.046,skip=lambda m:m[1]<-.6 or m[0]<-.7,deco=D('hatch','slits','vent'))
            with P.on('armor_side%s_'%nm+n,(.88,-.36,z)): tile(P,(.885,-.36,z),(1,-.12,0),Y,[[-.13,.17],[.13,.17],[.30,-.10],[.24,-.18],[-.24,-.18],[-.30,-.10]],.046,deco=('hazard',),line=((-.12,.02),(.12,.02),.018))
            with P.on('armor_fin%s_'%nm+n,(.80,.02,z)): fin(P,(.77,-.04,z-f*.02),nz(.28,.62,-f*.9 if i else -.9),nz(.2,.9,.5),[(-.08,-.07),(.22,-.08),(.36,-.01),(.20,.07),(-.08,.07)],.044,'amber' if i==0 else 'steel',((.0,0),(.22,-.004)),.018)
        with P.on('armor_mid_'+n,(.6,-.2,0)): plate_(P,[(x,y,z) for z in(-.24,.24) for x,y in((.40,-.12),(.40,-.05),(.66,-.06),(.78,-.16),(.78,-.40),(.72,-.46))],.040,skip=lambda m:m[1]<-.8 or m[0]<-.7,deco=D('vent','slits'))
    tracked(P,ar,deck,[tri(.62),tri(-.62),mid],.42,.80,roll)
