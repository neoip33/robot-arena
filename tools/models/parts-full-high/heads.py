"""높은 등급 관제 모듈 12종. 제 좌표(게임이 .35배로 줄임), 바닥 y=0. 얼굴·투구처럼 보이지 않게 좌우를 다르게, 등급이 오르면 센서 수가 늘어남"""
from hi import *
def core_box(P,w=.27,h=.42,d=.27,eyes=((-.10,.30,.055),(.12,.24,.035)),deco='vent'):
    """공용 속: 도는 받침 + 각진 통 + 서로 다른 크기의 렌즈들"""
    P.lathe((0,-.01,0),Y,ch([(.05,0),(.335,0),(.335,.05),(.30,.085),(.30,.11),(.05,.11)],.005),'metal',44); P.boltring((0,.045,0),Y,.318,14,.010)
    P.hull(box8(-w,w,.09,h,-d,d,.07),'dark',.014)
    for s in(1,-1): cyl2(P,(s*(w+.02),.10,-.15),(s*(w-.01),h-.04,-.17),.032,.55,X,'dark'); wire(P,[(s*.18,.10,-d-.02),(s*.26,.18,-d-.05),(s*.22,h-.10,-d-.03)],.018,'copper' if s>0 else 'rubber')
    for i,(x,y,r) in enumerate(eyes):
        P.lathe((x,y,d-.03),Z,ch([(r*.6,0),(r*1.7,0),(r*1.7,.05),(r*1.35,.085),(r*1.05,.075),(r*1.05,.05),(r*.6,.05)],.004),'metal' if i else 'steel',28)
        with P.on('fix_eye',(0,h*.7,d)):
            with P.on('glow_fix_eye',(0,0,0),'fix_eye'): P.disc((x,y,d+.018),Z,r*1.0,.014,'cyan',seg=22)
def cheek(P,x,y,z,n,q,node,deco=('slits',),t=.040,**k):
    with P.on(node,(x,y,z)): tile(P,(x,y,z),n,Y if abs(unit(n)[1])<.8 else Z,q,t,deco=deco,**k)
OCT=lambda w,h,c=.05:[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]]
def shellbox(P,w=.30,h=.44,d=.28,front=True,top=True):
    """바깥 장갑 판들(앞은 렌즈 자리를 비워 위아래로)"""
    for s,n in((1,'R'),(-1,'L')): cheek(P,s*w,h*.60,-.02,(s,.12,0),OCT(d*.78,h*.36,.06),'armor_headside_'+n,('vent',) if s>0 else ('hatch',),flip=s<0)
    if top: cheek(P,0,h+.015,-.03,(0,1,.05),OCT(w*.80,d*.75,.07),'armor_top',('hatch',))
    if front: cheek(P,0,.125,d+.03,(0,-.15,1),[[-.22,-.05],[.22,-.05],[.26,.03],[.20,.06],[-.20,.06],[-.26,.03]],'armor_chin',('hazard',),.034)
    cheek(P,0,h*.60,-d-.035,(0,.1,-1),OCT(w*.62,h*.28,.05),'armor_nape',('vent',),.034)
def mast(P,x,z,y0,y1,r=.030,mat='metal'):
    P.lathe((x,y0,z),Y,ch([(.005,0),(r*2.0,0),(r*2.0,.05),(r*1.3,.09),(r*1.3,(y1-y0)*.5),(r,(y1-y0)*.52),(r,y1-y0),(.005,y1-y0)],.003),mat,18)
def aps(P,n,x,y=.75,z=0,barrels=2,w=.30,h=.24,pitch=0,shape='box'):
    """요격 포탑 하나: 받침 + 상자 + 포구 묶음 + 조준등"""
    s=1 if n=='R' else -1
    with P.on('fix_aps_base_'+n,(x,y,z)): P.lathe((x,y-.13,z),Y,ch([(.03,0),(.145,0),(.145,.04),(.115,.075),(.115,.115),(.03,.115)],.004),'metal',28); P.beam((x*.55,y-.20,z),(x,y-.10,z),.15,.09,'metal',.010,up=Z)
    with P.on('aps_turret_'+n,(x,y,z)):
        P.disc((x,y-.015,z),Y,.11,.03,'steel',seg=26); P.hull(box8(x-w/2,x+w/2,y+.03,y+.03+h,z-.17,z+.12,.035),'dark',.010)
        tile(P,(x+s*(w/2+.006),y+.03+h/2,z-.03),(s,0,0),Y,OCT(.13,h*.42,.03),.028,flip=s<0,deco=('vent_s',),bolt=.007); tile(P,(x,y+h+.036,z-.03),Y,Z,OCT(w*.42,.125,.03),.028,bolt=.007,deco=('slits',))
        cols={2:[(-.5,0),(.5,0)],3:[(-.55,-.35),(.55,-.35),(0,.5)],4:[(-.5,-.5),(.5,-.5),(-.5,.5),(.5,.5)],1:[(0,0)]}[barrels]; r={1:.085,2:.055,3:.046,4:.044}[barrels]
        for a,b in cols: c=V(x+a*w*.42,y+.03+h/2+b*h*.42,z+.10); P.lathe(c,Z,ch([(r*.62,0),(r,0),(r,.10),(r*1.18,.105),(r*1.18,.135),(r*.72,.135),(r*.62,.08)],.003),'steel',20); P.disc(c+V(0,0,.05),Z,r*.64,.02,'dark',seg=14)
        with P.on('aps_muzzle_'+n,(x,y+.03+h/2,z+.245),'aps_turret_'+n): P.box((x,y+.03+h/2,z+.10),(.02,.02,.02),'steel',.002)
        with P.on('aps_lamp_'+n,(x,y+.07+h,z),'aps_turret_'+n):
            P.box((x+s*.05,y+.085+h,z-.02),(.07,.05,.09),'metal',.006)
            with P.on('glow_aps_lamp_'+n,(0,0,0),'aps_lamp_'+n): P.box((x+s*.05,y+.09+h,z+.028),(.05,.026,.012),'cyan',0); P.box((x+s*(w/2+.04),y+.05+h*.30,z+.03),(.014,.03,.11),'cyan',0)
def visor(P,w=.36,h=.17,d=.13,lens=((0,0,.10),),rim='amber',poly=None):
    """가슴에 박히는 렌즈. 자리(0,-.24,.5)는 체험판과 같음"""
    c=V(0,-.21,.56); q=np.array(poly if poly is not None else OCT(w,h,.09),float)
    with P.on('glass',(0,-.24,.5)):
        P.prism(q*1.02,.20,c-V(0,0,.20),X,Y,Z,'dark',.006); P.prism(q*1.0,.05,c-V(0,0,.05),X,Y,Z,rim,.003); P.prism(q*.93,.06,c-V(0,0,.035),X,Y,Z,'paint',0,taper=.020); q2=inset2(ccw(q*.93),.075)
        P.prism(q2,.035,c+V(0,0,.010),X,Y,Z,'dark',.002)
        for x,y,r in lens: P.lathe(c+V(x,y,.03),Z,ch([(r*.70,0),(r*1.15,0),(r*1.15,.03),(r*.95,.05),(r*.80,.03)],.003),'steel',32)
        for i in(-1,1): P.bolt(c+V(i*(np.ptp(q[:,0])/2-.055),0,.025),Z,.014)
        with P.on('glow_glass',(0,0,0),'glass'):
            for x,y,r in lens: P.disc(c+V(x,y,.032),Z,r*.80,.022,'cyan',seg=26)
def arcfin(P,c,u,v,r0,r1,a0,a1,t=.03,seg=12,mat='paint',taper=1.,line=True,bend=0.):
    """휘어 가늘어지는 날(쉼표 모양). r0 안쪽, r1 바깥쪽, 끝으로 갈수록 폭이 taper 만큼 줄어듦"""
    c,u,v=V(c),unit(u),unit(v); n=np.cross(u,v)
    def pts(a,b,k0=0.,k1=1.):
        o=[]; 
        for i in range(seg+1):
            q=k0+(k1-k0)*i/seg; w=math.radians(a0+(a1-a0)*q); m=(r0+r1)/2*(1+bend*q); h=(r1-r0)/2*(1-taper*q); o.append((c+(u*math.cos(w)+v*math.sin(w))*(m-h*a),c+(u*math.cos(w)+v*math.sin(w))*(m+h*b)))
        return o
    def strip(a,b,h,m,k0=0.,k1=1.,b_=0.):
        vs=[]; fs=[]; 
        for p,q in pts(a,b,k0,k1): vs+=[p-n*h/2,q-n*h/2,q+n*h/2,p+n*h/2]
        for i in range(seg):
            for k in range(4): j=(k+1)%4; fs.append([4*i+k,4*i+j,4*i+4+j,4*i+4+k])
        fs+=[[0,3,2,1],[4*seg+k for k in range(4)]]; P.raw(vs,fs,m,b_)
    strip(1,1,t*.6,'dark',b_=.002); strip(.95,.95,t*.9,'amber',.0,.985); strip(.70,.70,t*1.2,mat,.02,.93); strip(.42,.42,t*1.45,'paint2',.06,.74)
    if line:
        k=P.cur
        with P.on('glow_'+k,(0,0,0),k): strip(.10,.10,t*1.62,'cyan',.10,.62)

# ── 정찰 ──
@hpart('head-jegal','제갈 관제 모듈','head','정찰',3.5,form='정찰',sig='#9fe8ff')
def jegal(P):
    """제갈: 한쪽만 활짝 편 부채꼴 전파 판 일곱 장"""
    core_box(P,eyes=((-.10,.30,.060),(.10,.22,.034),(.17,.33,.026))); shellbox(P)
    with P.on('armor_ear_R',(.30,.44,-.14)):
        P.drum((.33,.46,-.16),nz(.3,0,1),.095,.12,8); c=V(.33,.46,-.15); n=nz(.25,0,1); u=unit(np.cross(V(Y),n))
        for i in range(7):
            a=math.radians(128-i*21); d=u*math.cos(a)+V(Y)*math.sin(a); L=(.62,.70,.74,.72,.66,.58,.50)[i]; fin(P,c+n*(.012*(i%2)),d,np.cross(n,d),[(.10,-.030),(L*.72,-.062),(L,-.030),(L,.030),(L*.72,.062),(.10,.030)],.026,'amber' if i%2==0 else 'steel',((L*.40,0),(L*.86,0)) if i%2==0 else None,.016)
    with P.on('armor_ear_L',(-.32,.44,-.18)): mast(P,-.33,-.18,.36,.98,.030); P.box((-.33,.80,-.18),(.10,.16,.09),'paint',.012); P.box((-.33,.62,-.18),(.13,.05,.12),'metal',.008); glow(P,(-.33,.80,-.132),Y,X,Z,.09,.018)
@hpart('head-daedalus','다이달로스 관제 모듈','head','정찰',4.0,form='정찰',sig='#8fd0ff')
def daedalus(P):
    """다이달로스: 모서리가 겹겹이 꺾인 미로 무늬 전파 판과 반대쪽의 뼈대만 남은 날개 돛대"""
    core_box(P,eyes=((-.12,.27,.050),(.02,.33,.034),(.13,.24,.050))); shellbox(P)
    with P.on('armor_ear_R',(.33,.50,-.14)):
        P.beam((.24,.42,-.12),(.40,.60,-.16),.12,.10,'metal',.010); c=V(.42,.86,-.14); n=nz(.5,.05,1); u,v,n=basis(n,Y); q=np.array(OCT(.21,.29,.06)); P.prism(q,.045,c-n*.03,u,v,n,'dark',.005); P.prism(q*.97,.040,c-n*.012,u,v,n,'amber',.003); P.prism(q*.90,.044,c-n*.006,u,v,n,'paint',0,taper=.010)
        z=c+n*.040; r=1.0
        for k,(w,h) in enumerate(((.155,.225),(.105,.165),(.055,.105))):   # 한 곳씩 끊긴 겹 네모
            for j,(a,b) in enumerate((((-w,-h),(w,-h)),((w,-h),(w,h)),((w,h),(-w,h)),((-w,h),(-w,-h)))):
                a,b=V(a),V(b); 
                if j==k: b=a+(b-a)*.62
                d=(b-a)/np.linalg.norm(b-a); m=(a+b)/2; dd=u*d[0]+v*d[1]; L=np.linalg.norm(b-a)
                if (k+j)%2==0: glow(P,z+u*m[0]+v*m[1],dd,np.cross(n,dd),n,L*.8,.013)
                else: P.box(z+u*m[0]+v*m[1],(L,.020,.030),'paint2',.003,(dd,np.cross(n,dd),n))
    with P.on('armor_ear_L',(-.33,.46,-.16)):
        o=V(-.31,.42,-.15); P.drum(o,X,.075,.10,8); t=V(-.52,1.12,-.36); P.beam(o,t,.045,.045,'steel',.005)
        for i in range(5): a=o+(t-o)*(.25+.17*i); e=a+V(-.05,-.10,-.26+.03*i); P.beam(a,e,.024,.024,'metal',.003); fin(P,(a+e)/2,nz(-.05,-.10,-.26),nz(-.28,.95,-.25),[(-.11,-.032),(.12,-.045),(.15,.02),(-.09,.035)],.020,'steel')
@hpart('head-tell','윌리엄 텔 관제 모듈','head','정찰',4.5,form='정찰',sig='#ffd27a')
def tell(P):
    """윌리엄 텔: 위로 세운 활대 모양 안테나와 그 가운데를 지나는 긴 조준 통"""
    core_box(P,eyes=((-.13,.26,.045),(-.02,.33,.030),(.08,.24,.026))); shellbox(P,top=False)
    with P.on('armor_top',(.05,.50,0)):
        P.hull(box8(-.12,.20,.42,.60,-.26,.22,.04),'metal',.010); tile(P,(.04,.60,-.03),Y,Z,OCT(.13,.20,.04),.030,deco=('slits',)); P.barrel((.04,.52,0),[(.18,.085),(.40,.085),(.41,.070),(.62,.070),(.63,.092),(.70,.092)],.055,'steel',axis=(0,0,1)); P.lathe((.04,.52,.34),Z,ch([(.072,0),(.100,0),(.100,.05),(.072,.05)],.003),'amber',28)
        with P.on('glow_armor_top',(0,0,0),'armor_top'): P.disc((.04,.52,.655),Z,.054,.016,'cyan',seg=22)
    for s,n in((1,'R'),(-1,'L')):
        with P.on('armor_ear_'+n,(s*.26,.52,-.08)):
            k=1. if s>0 else .74; o=V(s*.30,.52,-.06); P.drum(o,Z,.085,.13,8); P.beam((s*.16,.52,-.05),o,.10,.09,'metal',.010,up=Y)
            arcfin(P,(s*-.10,.52,-.06),(s,0,0),Y,.40*k**.3,.56*k**.3,4,86*k,.055,12,taper=.72)
            P.cyl((s*.33,.60,-.06),(s*(-.10+.47*math.cos(math.radians(84*k))),.52+.47*math.sin(math.radians(84*k)),-.06),.010,'chrome',8)
    P.box((0,.30,-.33),(.20,.16,.05),'metal',.01)
@hpart('head-odysseus','오디세우스 관제 모듈','head','정찰',5.0,form='정찰',sig='#7fe9ff')
def odysseus(P):
    """오디세우스: 바람을 안은 돛처럼 휜 큰 전파 판, 반대쪽의 가로대 달린 돛대, 도는 레이더"""
    core_box(P,eyes=((-.13,.29,.048),(-.02,.22,.028),(.06,.33,.028),(.15,.25,.040))); shellbox(P)
    with P.on('armor_ear_R',(.30,.44,-.16)):
        o=V(.30,.40,-.18); P.drum(o,X,.095,.14,8); P.beam(o,(.34,1.24,-.26),.055,.055,'steel',.006)
        for i,(y0,y1,w0,w1,b) in enumerate(((.50,.70,.30,.36,.02),(.715,.93,.37,.32,.0),(.945,1.16,.31,.14,-.02))):   # 돛 세 폭: 뒤로 배부른 판
            for j,(a0,a1) in enumerate(((0,.48),(.52,1.))):
                f=lambda t,y:(V(.345+.10*math.sin(math.pi*t*.9),y,.10-(w0+(w1-w0)*(y-y0)/(y1-y0))*t*1.5-b)); p=[f(a0,y0),f(a1,y0),f(a1,y1),f(a0,y1)]; c=sum(p)/4; m=unit(np.cross(p[2]-p[0],p[3]-p[1])); m=m if m[0]>0 else -m; u,v,m=basis(m,Y); q=[((x-c)@u,(x-c)@v) for x in p]
                fin(P,c,u,v,cutcorners(ccw(np.array(q)),.025),.036,'amber',((-.05,0),(.05,0)) if (i+j)%2==0 else None,.020)
        for y in(.70,.94): P.beam((.33,y,-.24),(.40,y,.12),.030,.030,'metal',.003)
    with P.on('armor_ear_L',(-.32,.44,-.14)):
        mast(P,-.33,-.16,.36,1.16,.034); P.box((-.33,.70,-.16),(.12,.10,.12),'paint',.012)
        for y,w in((.82,.34),(.96,.24),(1.08,.15)): P.beam((-.33,y,-.16-w/2),(-.33,y,-.16+w/2),.028,.034,'steel',.004); P.box((-.36,y,-.16),(.03,.05,.05),'amber',.003); glow(P,(-.350,y,-.16+w*.30),Z,Y,(-1,0,0),w*.25,.014)
    with P.on('spin_radar',(0,.50,-.05)): P.cyl((0,.47,-.05),(0,.56,-.05),.045,'steel',18); P.hull([(x,y,z) for x,y,z in((-.17,.55,-.03),(.17,.55,-.03),(-.17,.55,-.09),(.17,.55,-.09),(-.15,.66,-.02),(.15,.66,-.02),(-.15,.66,-.06),(.15,.66,-.06))],'paint2',.006); glow(P,(0,.605,-.022),X,Y,(0,-.1,1),.20,.018)
# ── 능동 방어 ──
@hpart('head-spartacus','스파르타쿠스 관제 모듈','head','능동 방어',3.5,form='능동 방어',sig='#ffb45a')
def spartacus(P):
    """스파르타쿠스: 왼쪽 포탑을 감싸는 각진 작은 방패와 오른쪽의 그물처럼 갈라진 방출 판"""
    core_box(P,eyes=((.10,.29,.050),(-.10,.24,.030))); shellbox(P); aps(P,'R',.34,barrels=2); aps(P,'L',-.34,barrels=2)
    with P.on('armor_headfin_L',(-.50,.80,.06)):
        P.beam((-.30,.62,.0),(-.58,.84,.08),.06,.06,'metal',.006); c=V(-.585,.86,.06); u,v,n=basis((-1,.1,.35),Y)
        for i in range(8):
            if i in(5,): continue
            a=math.pi/4*i+math.pi/8; d=u*math.cos(a)+v*math.sin(a); e=np.cross(n,d); fin(P,c+d*.155+n*.012,d,e,[(-.085,-.030),(.065,-.082),(.065,.082),(-.085,.030)],.036,'amber')
        P.disc(c+n*.02,n,.072,.055,'steel',seg=20); P.bolt(c+n*.075,n,.03)
    with P.on('armor_headfin_R',(.40,.52,-.26)):
        for i in range(3): fin(P,(.30+.05*i,.62,-.26-.03*i),nz(.42+.2*i,.9,-.25),nz(.3,-.2,-.9),[(-.10,-.06),(.34-.05*i,-.03),(.38-.05*i,.02),(.28-.05*i,.06),(-.10,.06)],.026,'amber' if i==1 else 'steel',((.0,0),(.26,0)) if i==1 else None,.016)
@hpart('head-berserk','베르세르크 관제 모듈','head','능동 방어',4.0,form='능동 방어',sig='#ff9a6a')
def berserk(P):
    """베르세르크: 길이가 제각각인 부서진 판 조각이 앞으로 쏟아지는 거친 볏, 4연장 요격포"""
    core_box(P,eyes=((-.12,.30,.036),(.0,.24,.036),(.13,.31,.036))); shellbox(P,top=False); aps(P,'R',.35,barrels=4,h=.26); aps(P,'L',-.35,barrels=2,h=.20,y=.70)
    with P.on('armor_crest',(0,.46,-.05)):
        for i,(x,l,a,b) in enumerate(((-.15,.44,38,-24),(-.075,.62,52,-12),(.01,.54,66,2),(.09,.74,58,12),(.17,.46,44,26))):
            d=nz(math.sin(math.radians(b))*.7,math.sin(math.radians(a)),-math.cos(math.radians(a))); w=unit(np.cross(d,X)); fin(P,(x,.44,.16),d,w,[(-.05,-.06),(l*.70,-.075),(l*.80,-.02),(l,-.035),(l*.86,.045),(-.02,.06)],.044,'amber' if i%2 else 'steel',((.08,-.005),(l*.60,-.005)) if i%2 else None,.018)
@hpart('head-sphinx','스핑크스 관제 모듈','head','능동 방어',4.5,form='능동 방어',sig='#ffd76a')
def sphinx(P):
    """스핑크스: 층층이 넓어지는 계단 덮개가 두 포탑을 감싸 내려옴(왼쪽이 한 층 더 김)"""
    core_box(P,h=.46,eyes=((-.10,.31,.046),(.06,.31,.030),(.14,.22,.030))); shellbox(P,h=.46); aps(P,'R',.32,y=.72,barrels=3,h=.25); aps(P,'L',-.32,y=.72,barrels=3,h=.25)
    for s,n,k in((1,'R',4),(-1,'L',5)):
        with P.on('armor_headfin_'+n,(s*.45,.66,-.12)):
            P.beam((s*.24,.50,-.12),(s*.50,.62,-.14),.14,.07,'metal',.008)
            for i in range(k):
                y=1.02-.155*i; x=.525+.018*i; w=.15+.022*i; u,v,m=basis((s,.18,.0),Y); c=V(s*x,y,-.12); fin(P,c,v,u*(1 if s>0 else -1),[(-.070,-w),(.055,-w*.88),(.055,w*.88),(-.070,w)],.046,'amber' if i%2==0 else 'steel',((-.008,-w*.6),(-.008,w*.6)) if i%2==0 else None,.018)
    with P.on('armor_crest',(0,.52,-.10)): plate_(P,mir([(.10,.47,.12),(.10,.47,-.26),(.055,.68,-.02),(.055,.68,-.22),(.02,.80,-.14),(.02,.80,-.20)]),.03,skip=lambda m:m[1]<-.6,over=0); seam(P,(0,.55,.095),(0,.72,-.075),(0,.5,1),.018)
@hpart('head-susanoo','스사노오 관제 모듈','head','능동 방어',5.0,form='능동 방어',sig='#7fe9ff')
def susanoo(P):
    """스사노오(폭풍): 두 포탑 위로 소용돌이처럼 감겨 올라가는 휜 날 넷(크기가 모두 다름), 네 개의 눈"""
    core_box(P,eyes=((-.14,.32,.040),(-.04,.23,.030),(.05,.34,.026),(.14,.25,.046))); shellbox(P); aps(P,'R',.36,y=.74,barrels=4,w=.30,h=.27); aps(P,'L',-.36,y=.74,barrels=3,w=.28,h=.25)
    with P.on('armor_crest',(0,.50,-.18)):
        P.drum((0,.56,-.20),Z,.12,.14,8); glow(P,(0,.56,-.126),X,Y,Z,.09,.020)
        arcfin(P,(-.02,.90,-.22),(-.2,-1,0),(1,.0,-.18),.30,.46,-14,172,.055,16,taper=.86,bend=.12)
        arcfin(P,(.03,.80,-.27),(.3,-1,0),(-1,.0,-.22),.22,.34,-10,150,.045,14,taper=.86,bend=.15)
    for s,n,r,a in((1,'R',.30,150),(-1,'L',.24,125)):
        with P.on('armor_headfin_'+n,(s*.44,.50,-.20)): P.beam((s*.22,.36,-.16),(s*.46,.46,-.20),.12,.08,'metal',.008); arcfin(P,(s*.44,.46+r,-.18),(0,-1,.05),(s*.35,0,-1),r*.72,r*1.22,-20,a,.050,14,taper=.88,bend=.20)
# ── 코어 바이저 ──
def hood(P,h=.20,w=.30):
    """목 위 낮은 덮개"""
    P.lathe((0,-.01,0),Y,ch([(.05,0),(.33,0),(.33,.045),(.29,.075),(.05,.075)],.005),'metal',44); P.hull(box8(-w+.03,w-.03,.05,h-.03,-.24,.24,.06),'dark',.012)
    for s,n in((1,'R'),(-1,'L')): cheek(P,s*(w-.01),h*.52,-.02,(s,.45,0),OCT(.20,.075,.03),'armor_hood_'+n,('slits',),.034,flip=s<0)
    cheek(P,0,h*.50,.235,(0,.45,1),OCT(.21,.075,.035),'armor_hood_F',('slits',),.034); cheek(P,0,h*.52,-.25,(0,.4,-1),OCT(.20,.07,.03),'armor_nape',('vent_s',),.030)
@hpart('head-villa','판초 비야 관제 모듈','head','코어 바이저',3.5,form='코어 바이저',sig='#ffc27a')
def villa(P):
    """판초 비야: 넓게 퍼진 차양판과 탄띠처럼 줄지은 센서 통"""
    hood(P); visor(P,lens=((-.10,0,.075),(.13,.02,.050)))
    with P.on('armor_crest',(0,.20,0)):
        P.lathe((0,.17,0),Y,ch([(.05,0),(.20,0),(.17,.12),(.13,.16),(.05,.16)],.006),'paint',8)
        for i in range(8):
            if i in(5,): continue
            a=2*math.pi*(i+.5)/8; d=V(math.sin(a),.10,math.cos(a)); L=.50 if i%2 else .46; e=unit(np.cross(d,Y)); fin(P,V(0,.19,0),unit(d),e,[(.18,-.060),(L*.82,-.155),(L,-.12),(L,.12),(L*.82,.155),(.18,.060)],.036,'amber',((L*.50,0),(L*.86,0)) if i in(0,3,6) else None,.018)
        for i in range(9): a=math.radians(-70+i*17.5); P.cyl((.185*math.sin(a),.235,.185*math.cos(a)),(.185*math.sin(a),.305,.185*math.cos(a)),.018,'brass',10)
@hpart('head-anubis','아누비스 관제 모듈','head','코어 바이저',4.0,form='코어 바이저',sig='#8fffd8')
def anubis(P):
    """아누비스: 저울처럼 한쪽은 높고 한쪽은 낮은 두 측정 기둥(뾰족한 돌기둥 모양)"""
    hood(P); visor(P,lens=((0,.0,.085),(-.20,.0,.036),(.20,.0,.036)),poly=[[-.36,-.02],[-.24,-.17],[.24,-.17],[.36,-.02],[.30,.15],[-.30,.15]])
    for s,n,h in((1,'R',.62),(-1,'L',.40)):
        with P.on('armor_ear_'+n,(s*.21,.18,-.10)):
            x,z=s*.21,-.10; P.hull([(x+a*u,y,z+b*w) for a in(1,-1) for b in(1,-1) for u,y,w in((.075,.15,.095),(.050,.18+h*.82,.060))]+[(x,.18+h,z)],'metal',.008)
            for m,sg in(((s,.05,0),1),((0,.05,1),1),((0,.05,-1),1)): c=V(x,.18+h*.44,z)+V(m)*(.072 if m[0] else .088); tile(P,c,m,Y,[[-.060,-h*.36],[.060,-h*.36],[.045,h*.34],[-.045,h*.34]],.024,line=((0,-h*.24),(0,h*.24),.014) if m[2]>=0 else None,bolt=.007,raise_=0,gold=True)
    with P.on('armor_crest',(0,.22,0)): P.beam((-.20,.30,-.10),(.20,.36,-.10),.05,.05,'steel',.006); P.drum((0,.33,-.10),Z,.06,.09,6)
@hpart('head-honggildong','홍길동 관제 모듈','head','코어 바이저',4.5,form='코어 바이저',sig='#b7f27a')
def honggildong(P):
    """홍길동(분신술): 같은 모양이 뒤로 겹겹이 어긋나 서 있는 잔상 판 다섯 장"""
    hood(P,.20); visor(P,lens=((-.17,0,.048),(-.04,0,.048),(.09,0,.048),(.21,0,.030)),poly=[[-.36,-.10],[-.28,-.16],[.36,-.10],[.36,.08],[.22,.15],[-.36,.10]])
    with P.on('armor_crest',(0,.20,-.05)):
        P.beam((-.03,.18,.16),(.10,.22,-.28),.12,.08,'metal',.008)
        for i in range(5): k=1-.11*i; fin(P,(-.10+.070*i,.20+.02*i,.13-.105*i),nz(.10+.10*i,1,-.35),X,[(-.03,-.17*k),(.30*k+.06*i,-.20*k),(.44*k+.06*i,.02),(.33*k+.06*i,.13*k),(-.03,.15*k)],.034,'amber' if i%2==0 else 'steel',((.06,-.04),(.30*k+.05*i,-.05)) if i in(0,2,4) else None,.018)
@hpart('head-artemis','아르테미스 관제 모듈','head','코어 바이저',5.0,form='코어 바이저',sig='#cfe3ff')
def artemis(P):
    """아르테미스: 달이 이지러지듯 두께가 줄어드는 비스듬한 활 모양 판 한 쌍과 다섯 렌즈"""
    hood(P,.21); visor(P,lens=((0,.02,.080),(-.155,.055,.034),(-.215,-.035,.026),(.155,.055,.034),(.225,-.03,.022)),poly=[[-.40,.04],[-.28,-.14],[0,-.19],[.28,-.14],[.40,.04],[.30,.15],[-.30,.15]])
    with P.on('armor_crest',(0,.24,-.08)):
        P.drum((.02,.26,-.10),Z,.10,.16,8); arcfin(P,(.02,.50,-.10),(.35,-1,0),(1,.35,-.22),.22,.44,-34,140,.055,18,taper=.90)
        arcfin(P,(.02,.46,-.17),(-.35,-1,0),(-1,.35,-.22),.19,.33,-30,100,.045,14,taper=.88)
        P.cyl((.02,.30,.10),(.02,.30,.26),.034,'steel',18)
        with P.on('glow_armor_crest',(0,0,0),'armor_crest'): P.disc((.02,.30,.262),Z,.024,.01,'cyan',seg=16)
