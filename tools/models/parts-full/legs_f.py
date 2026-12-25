"""하체 0.5~3성. 원점 = 허리 링 윗면, 옆 x·위 y·앞 z. 관절 자리는 체험판 하체와 같은 언저리(걸음 코드가 노드 자리를 읽어 다시 풂)"""
from fx import *
def L_(id,name,star,typ): return reg(id,name=name,star=star,part='legs',type=typ,sockets=dict(waist_socket=([0,0,0],[0,1,0],.67)))
def seg(P,nm,a,b,secs,keep='FRLB',gold='F',up=Z,deco=None,base='dark',ch_=.45,**k):
    """축 a→b 를 따라 팔각 단면을 이은 꺾인 장갑. secs=[(축 위치, 앞, 뒤, 옆 반폭)]"""
    a,b=V(a),V(b); u=unit(b-a); L=np.linalg.norm(b-a); f=unit(V(up)-u*(V(up)@u)); s=np.cross(f,u); s=s if s[0]>0 else -s; q=[]
    for t,x1,x0,w in secs:
        for e in(1,-1): q+=[a+u*L*t+f*x1+s*e*w*(1-ch_),a+u*L*t+f*x1*ch_+s*e*w,a+u*L*t-f*x0*ch_+s*e*w,a+u*L*t-f*x0+s*e*w*(1-ch_)]
    def g(n,c):
        if abs(n@u)>.86: return None
        return 'F' if n@f>.50 else 'B' if n@f<-.50 else 'R' if n@s>0 else 'L'
    shellset(P,nm,q,keep,gold,base=base,group=g,par=P.cur,**{**dict(t=.030,step=.12,deco=deco or (lambda g,m,sz:[])),**k})
def joint(P,c,r,w,ax=X,bolts=8): P.drum(c,ax,r,w,bolts); 
def ramp(P,a,b,r=.034,side=X): cyl2(P,a,b,r,.55,side,'dark')
def toe(P,x,y,z0,z1,w,h,yaw=0,mat='metal',tip=.45,claw=0):
    """앞이 가늘어지는 발가락. claw>0 이면 끝에 발톱"""
    with P.at(T(x,y,z0),R(Y,yaw)):
        D=abs(z1-z0); s=1 if z1>z0 else -1; P.hull([V(e*w*k,q*h,s*zz*D) for zz,q,k in((0,.0,1),(0,1,.8),(.5,0,1),(.5,.80,.85),(1,0,tip),(1,.40,tip)) for e in(1,-1)],mat,.007); P.hull([V(e*w*k*.92,q,s*zz*D) for zz,k in((.05,1),(.5,1),(.95,tip)) for q in(-.012,.02) for e in(1,-1)],'rubber',0)
        if claw: P.hull([V(e*w*.42,h*q,s*zz*D) for zz,q in((.72,.62),(.72,.15),(1.0,.55)) for e in(1,-1)]+[V(0,.0,s*(D+claw))],'steel',.004)
# ================= 이족 =================
HP,KN,AN=(.41,-.36,0),(.41,-.80,.24),(.41,-1.42,-.03)
def pelvis(P,w=.24,d=.26,plate=None,deco='hazard',guard=True):
    P.waist_top(); P.hull(ring(-.07,w*.9,d*.8,d*.8,.06)+ring(-.20,w,d,d,.07)+ring(-.40,w*.6,d*.62,d*.62,.05),'dark',.010); P.cyl((-.41,-.36,0),(.41,-.36,0),.105,'metal',24); P.cyl((-.27,-.36,0),(.27,-.36,0),.135,'dark',24)
    for s in(1,-1): wire(P,[(s*.13,-.09,-.26),(s*.24,-.14,-.27),(s*.28,-.26,-.20)],.015,'copper'); P.beam((s*.14,-.09,.0),(s*.30,-.30,.0),.17,.07,'metal',.010,up=Z)
    q=plate or [[-.15,.11],[.15,.11],[.17,.02],[.07,-.17],[-.07,-.17],[-.17,.02]]
    with P.on('armor_crotch_F',(0,-.22,d)): tile(P,(0,-.215,d+.005),(0,.05,1),Y,q,.050,deco=(deco,),clips=(0,),gold=True); glow(P,(0,-.155,d+.062),X,Y,Z,.085,.016)
    with P.on('armor_crotch_B',(0,-.22,-d)): tile(P,(0,-.215,-d-.005),(0,.05,-1),Y,q,.040,deco=('vent',),gold=False)
def leg(P,n,kn=KN,an=AN,G=-1.64,thigh=None,shin=None,knee=None,foot=None,extra=None,bone=.10,rams=2,ankr=.085):
    """다리 한 짝 뼈대와 장갑. thigh/shin = seg 단면, knee/foot/extra = 더 그리는 함수"""
    h=V(HP); kn=V(kn); an=V(an); x=h[0]
    with P.on('hip_'+n,tuple(h),'pelvis'):
        joint(P,h,.155,.26); u=unit(kn-h); f=unit(np.cross(X,u)); f=f if f[2]>0 else -f
        P.beam(h+u*.05,kn-u*.03,.17,.16,'metal',.012,up=f)
        for q in((-1,1) if rams>1 else (0,)): ramp(P,h-f*.13+u*.05+V(q*.07,0,0),kn-f*.12-u*.02+V(q*.07,0,0),.036)
        wire(P,[h+V(-.13,.05,.08),h+V(-.19,-.10,.18),kn+V(-.17,.16,.04),kn+V(-.13,.05,.0)],.014,'copper'); joint(P,kn,.115,.27)
        if thigh: thigh(P,n,h,kn)
        with P.on('knee_'+n,tuple(kn),'hip_'+n):
            v=unit(an-kn); e=unit(np.cross(X,v)); e=e if e[2]>0 else -e; P.beam(kn+v*.04,an-v*.02,bone*1.7,bone*1.6,'metal',.012,up=e)
            for q in(-.075,.075): ramp(P,kn-e*.115+v*.10+V(q,0,0),an-e*.10-v*.03+V(q,0,0),.030)
            P.box(kn-e*.10+v*.06,(.20,.07,.07),'metal',.008,(V(1,0,0),v,e)); wire(P,[kn+V(.12,-.05,-.03),kn*.6+an*.4+V(.18,0,-.09),kn*.2+an*.8+V(.13,0,-.05)],.013)
            joint(P,an,ankr,.25)
            if shin: shin(P,n,kn,an)
            if knee: knee(P,n,kn)
            with P.on('ankle_'+n,tuple(an),'knee_'+n): foot(P,n,an,G)
        if extra: extra(P,n)
def foot_std(P,n,an,G,toes=((-.09,-6),(.09,6)),L=.28,w=.075,heel=.17,claw=0,h=.10,plate=True,gold=True):
    x=an[0]; P.beam(an,V(x,G+.09,an[2]+.08),.17,.17,'metal',.010,up=Z,w1=.24,h1=.22); P.hull([V(x+s*a,y,an[2]+z) for s in(1,-1) for a,y,z in((.14,G,-.10),(.14,G,.17),(.11,G+.11,-.07),(.11,G+.12,.12))],'metal',.010)
    for dx,yw in toes: toe(P,x+dx,G+.012,an[2]+.12,an[2]+.12+L,w,h,yw,claw=claw)
    if heel: toe(P,x,G+.012,an[2]-.06,an[2]-.06-heel,.085,h*.9)
    if plate:
        with P.on('armor_foot_'+n,(x,G+.2,an[2]+.16)): tile(P,(x,G+.185,an[2]+.170),(0,1,.62),(0,-.62,1),[[-.13,-.10],[-.15,.05],[-.08,.15],[.08,.15],[.15,.05],[.13,-.10]],.040,deco=('hazard',),clips=(),gold=gold)
def kneecap(P,n,kn,w=.13,h=.17,d=.15,lit=True,gold=True):
    x,y,z=kn
    with P.on('armor_kneecap_'+n,(x,y,z+.1)):
        A(P,[(x+s*a,y+b,z+c) for s in(1,-1) for a,b,c in((w*.85,h,d*.55),(w*.55,h*1.15,d*.85),(w,h*.2,d*.75),(w*.55,h*.3,d*1.35),(w*.5,-h*.5,d*1.30),(w*.8,-h*.9,d*.6),(w*.4,-h*1.1,d*.85))],gold=gold,skip=lambda m:m[2]<-.2,overlay=0,step=.13,deco=lambda m,sz,i:[],core='metal')
        if lit: glow(P,(x,y+h*.05,z+d*1.36+.034),X,Y,(0,.05,1),.075,.018)
def biped(P,**k):
    o=dict(pel={}); pel=k.pop('pel',{})
    with P.on('pelvis',(0,0,0)): pelvis(P,**pel); sides(P,lambda n:leg(P,n,**k))
def outer(P,nm,c,q,n=(1,.03,.08),up=Y,deco=('vent',),t=.040,**k):
    """바깥 옆판(금색 테)"""
    with P.on(nm,tuple(c)): tile(P,c,n,up,q,t,deco=deco,gold=True,**k)
@L_('legs-piston','피스톤',.5,'이족')
def piston(P):
    """곧게 선 기둥 다리. 굵은 유압 원통이 그대로 드러나고 장갑은 네모 상자 네 장뿐. 둥근 발판"""
    def th(P,n,h,k):
        seg(P,'thigh_'+n,h,k,[(.12,.16,.02,.17),(.90,.15,.02,.15)],keep='FRL',gold='F',deco=lambda g,m,sz:['hatch'] if g=='F' else ['slits'])
    def sh(P,n,k,a):
        for s in(1,-1): x=.41+s*.155; P.lathe((x,-.90,.10),(0,-1,0),ch([(.004,0),(.062,0),(.068,.03),(.068,.27),(.050,.30),(.004,.30)],.004),'paint2',26); P.cyl((x,-1.18,.10),(x,-1.45,.06),.036,'chrome',18); P.ring((x,-.90,.10),.05,.074,.022,'amber',axis=(0,-1,0)); P.ring((x,-.90,.10),.235,.074,.022,'steel',axis=(0,-1,0))
        seg(P,'shin_'+n,k,a,[(.16,.15,.02,.11),(.80,.13,.02,.10)],keep='F',gold='F',deco=lambda g,m,sz:['hazard'])
    def ft(P,n,a,G):
        P.beam(a,(.41,G+.12,.04),.17,.17,'metal',.01,up=Z); P.lathe((.41,G,.04),Y,ch([(.02,0),(.245,0),(.255,.05),(.20,.095),(.02,.095)],.006),'metal',36); P.lathe((.41,G-.012,.04),Y,[(.02,0),(.235,0),(.235,.02),(.02,.02)],'rubber',36); P.boltring((.41,G+.085,.04),Y,.175,8,.012)
        for s in(1,-1): P.gusset((.41+s*.08,G+.09,.04),(s,0,0),(0,1,0),.10)
    biped(P,kn=(.41,-.84,.14),an=(.41,-1.40,.02),thigh=th,shin=sh,foot=ft,knee=lambda P,n,k:joint(P,k,.13,.34),pel=dict(plate=[[-.15,.11],[.15,.11],[.15,-.12],[-.15,-.12]]))
@L_('legs-raptor','랩터',1,'이족')
def raptor(P):
    """앞으로 많이 굽은 무릎, 높은 뒤꿈치, 갈고리 발가락 셋. 허벅지만 두껍고 종아리는 가늘게"""
    def th(P,n,h,k): seg(P,'thigh_'+n,h,k,[(-.05,.17,.13,.15),(.35,.21,.15,.18),(.88,.11,.09,.12)],keep='FRLB',gold='FR',deco=lambda g,m,sz:['slits'] if g in'RL' else [])
    def sh(P,n,k,a): seg(P,'shin_'+n,k,a,[(.12,.13,.05,.11),(.45,.15,.06,.12),(.95,.07,.05,.08)],keep='FR',gold='F',deco=lambda g,m,sz:['vent_s'] if g=='R' else [])
    def ft(P,n,a,G):
        b=V(.41,G+.12,.14); P.beam(a,b,.13,.15,'metal',.010,up=Z,w1=.17,h1=.17); ramp(P,a+V(0,.0,-.10),b+V(0,.03,-.12),.028); joint(P,b,.075,.26)
        seg(P,'instep_'+n,a,b,[(.15,.11,.02,.10),(.85,.10,.02,.12)],keep='F',gold='F')
        for dx,yw in((-.09,-20),(0,0),(.09,20)): toe(P,.41+dx,G+.012,.16,.40,.052,.10,yw,claw=.12)
        toe(P,.41,G+.012,.10,-.10,.06,.09,claw=.07)
    def ex(P,n):
        fin(P,'armor_hipfin_'+n,[[-.12,-.10],[.12,-.10],[.14,.02],[-.10,.20],[-.26,.22],[-.16,.05]],(.60,-.24,-.03),(1,0,0),Y,.030,line=((-.08,.0),(.06,-.03),.016))
    biped(P,kn=(.41,-.76,.36),an=(.41,-1.17,-.16),thigh=th,shin=sh,foot=ft,extra=ex,knee=lambda P,n,k:kneecap(P,n,k,.10,.12,.13),bone=.085,ankr=.10,pel=dict(w=.21,plate=[[-.10,.11],[.10,.11],[.14,.0],[.0,-.22],[-.14,.0]]))
@L_('legs-mantis','사마귀',1.5,'이족')
def mantis(P):
    """무릎 위로 솟은 긴 칼날 덮개와 뒤로 접힌 톱니 발톱판"""
    def th(P,n,h,k): seg(P,'thigh_'+n,h,k,[(.0,.15,.12,.15),(.50,.18,.10,.16),(.92,.13,.07,.13)],keep='FRL',gold='F',deco=lambda g,m,sz:['hazard'] if g=='R' else [])
    def sh(P,n,k,a):
        seg(P,'shin_'+n,k,a,[(.10,.14,.06,.12),(.40,.17,.10,.13),(.92,.10,.06,.11)],keep='FRL',gold='F',deco=lambda g,m,sz:['slits'] if g in'RL' else [])
        fin(P,'armor_scythe_'+n,[[-.06,-.24],[.05,-.22],[.10,-.04],[.12,.22],[.03,.10],[-.02,.16],[-.05,.02],[-.09,.06],[-.10,-.10]],(.60,-1.10,-.10),(1,0,0),(0,1,.1),.030,line=((.01,-.14),(.05,.06),.014))
    def kc(P,n,k):
        kneecap(P,n,k,.12,.12,.15)
        with P.on('armor_kneeblade_'+n,(.41,-.70,.42)): P.hull([(.41+s*a,y,z) for s in(1,-1) for a,y,z in((.05,-.86,.44),(.06,-.72,.43),(.045,-.72,.33),(.012,-.72,.52),(.004,-.38,.47),(.010,-.46,.40))],'paint',.006); P.hull([(.41+s*a,y,z) for s in(1,-1) for a,y,z in((.004,-.84,.475),(.006,-.72,.548),(.002,-.35,.485),(.010,-.72,.50),(.006,-.42,.455))],'steel',0)
    biped(P,kn=(.41,-.80,.28),an=(.41,-1.40,-.06),thigh=th,shin=sh,knee=kc,foot=lambda P,n,a,G:foot_std(P,n,a,G,((-.075,-8),(.075,8)),.32,.062,.20,claw=.07),pel=dict(w=.22))
@L_('legs-ninja','닌자',2.5,'이족')
def ninja(P):
    """바깥으로 넓게 퍼진 허벅지 덮개, 종아리 뒤 도약 원통 둘, 앞뒤로 갈라진 납작한 발"""
    def th(P,n,h,k):
        seg(P,'thigh_'+n,h,k,[(.10,.15,.10,.14),(.90,.13,.07,.13)],keep='FL',gold='',deco=lambda g,m,sz:[])
        block(P,'skirt_'+n,[(x,y,z) for x,y,z in((.52,-.20,.17),(.52,-.20,-.17),(.62,-.24,.20),(.62,-.24,-.22),(.75,-.66,.26),(.73,-.66,-.18),(.62,-.76,.16),(.60,-.74,-.08),(.56,-.66,.24),(.55,-.66,-.17))],par='hip_'+n,skip=lambda m:m[0]<-.4,deco=lambda m,sz:['slits','2hazard'] if m[0]>.8 else [],base=None,t=.034); glow(P,(.700,-.40,.23),(0,-1,.12),Z,(1,.25,.2),.10,.016)
    def sh(P,n,k,a):
        seg(P,'shin_'+n,k,a,[(.08,.15,.05,.12),(.38,.19,.08,.15),(.90,.11,.05,.12)],keep='FRL',gold='FR',deco=lambda g,m,sz:['vent'] if g=='R' else [])
        for s in(1,-1): x=.41+s*.085; P.lathe((x,-.90,-.09),(0,-1,-.15),ch([(.004,0),(.060,.0),(.060,.30),(.045,.33),(.004,.33)],.004),'paint2',22); P.cyl((x,-1.20,-.135),(x,-1.45,-.165),.030,'chrome',14); P.ring((x,-.90,-.09),.10,.066,.020,'amber',axis=unit(V(0,-1,-.15)))
        for y in(-1.18,-1.27): P.box((.41,y,.07),(.27,.035,.20),'rubber',.008)
    def ft(P,n,a,G):
        P.beam(a,V(.41,G+.07,.05),.16,.17,'metal',.01,up=Z,w1=.24,h1=.22); [toe(P,.41+s*.075,G+.012,.07,.42,.070,.075,s*5,'metal',.7) for s in(1,-1)]; toe(P,.41,G+.012,.02,-.28,.10,.07,0,'metal',.6)
        with P.on('armor_foot_'+n,(.41,G+.17,.14)): tile(P,(.41,G+.155,.16),(0,1,.55),(0,-.55,1),[[-.13,-.08],[-.15,.03],[-.11,.13],[.11,.13],[.15,.03],[.13,-.08]],.036,deco=('slits',),gold=True)
    biped(P,kn=(.41,-.80,.28),an=(.41,-1.42,-.02),thigh=th,shin=sh,foot=ft,knee=lambda P,n,k:kneecap(P,n,k,.12,.16,.16),pel=dict(w=.23,plate=[[-.16,.11],[.16,.11],[.10,-.04],[.04,-.24],[-.04,-.24],[-.10,-.04]]))
@L_('legs-wolf','늑대',3,'이족')
def wolf(P):
    """굵고 낮은 돌격형. 엉덩이 덮개, 아래로 퍼지는 통짜 정강이, 발톱 넷"""
    def th(P,n,h,k):
        seg(P,'thigh_'+n,h,k,[(.05,.20,.12,.18),(.50,.25,.15,.21),(.92,.17,.09,.17)],keep='FRB',gold='F',deco=lambda g,m,sz:['slits'] if g=='R' else ['hazard'] if g=='F' else ['vent_s'])
    def ex(P,n):
        block(P,'hipguard_'+n,[(x,y,z) for x,y,z in((.36,-.07,.16),(.36,-.07,-.16),(.52,-.04,.19),(.52,-.04,-.19),(.72,-.16,.25),(.72,-.16,-.25),(.80,-.40,.20),(.80,-.40,-.22),(.70,-.52,.12),(.70,-.52,-.12),(.45,-.14,.24),(.45,-.14,-.24))],par='hip_'+n,skip=lambda m:m[0]<-.3 or m[1]<-.6,deco=lambda m,sz:['hatch'] if m[1]>.6 else ['vent'] if m[0]>.8 else [],t=.040); glow(P,(.64,-.150,.262),X,Y,(0.1,.1,1),.10,.018)
    def sh(P,n,k,a):
        seg(P,'shin_'+n,k,a,[(.06,.17,.08,.15),(.45,.23,.13,.20),(.98,.25,.20,.25)],keep='FRLB',gold='FRB',deco=lambda g,m,sz:['hatch','2hazard'] if g=='F' else ['vent'] if g=='B' else ['slits'],t=.036)
        for q in(-.10,.10): stack(P,(.41+q,-.95,-.16),(.41+q,-.74,-.25),.045)
    biped(P,kn=(.41,-.78,.28),an=(.41,-1.36,-.02),thigh=th,shin=sh,extra=ex,knee=lambda P,n,k:kneecap(P,n,k,.16,.19,.19),bone=.12,ankr=.11,foot=lambda P,n,a,G:foot_std(P,n,a,G,((-.16,-16),(-.055,-4),(.055,4),(.16,16)),.27,.055,.20,claw=.11,h=.12),pel=dict(w=.27,d=.29,plate=[[-.18,.11],[.18,.11],[.20,-.02],[.09,-.20],[-.09,-.20],[-.20,-.02]]))
# ================= 4족 =================
def deck(P,r=.60,y0=-.13,y1=-.33,n=8,k=.80,gold='all',split=8,rz=1.0):
    """허리 링 둘레 겹판 몸통(여덟모). 판은 앞뒤 옆 네 장으로 떼어짐"""
    P.waist_top(); pl=lambda R_,y:[V(math.cos(math.pi/8+i*math.pi/4)*R_,y,math.sin(math.pi/8+i*math.pi/4)*R_*rz) for i in range(8)]; hi=pl(.42,-.045); md=pl(r,y0); lo=pl(r*k,y1); P.hull([p*V(.96,1,.96)-V(0,.01,0) for p in hi+md+lo],'dark',.012); P.hull(pl(r*.55,y1-.10)+pl(r*.75,y1),'metal',.012)
    def g(m,c):
        if m[1]>.93 or m[1]<-.45: return None
        a=math.degrees(math.atan2(m[2],m[0]))%360; i=int(((a+45)%360)//90); return 'RFLB'[i]
    shellset(P,'deck',hi+md+lo,'FBLR','FBLR' if gold else '',group=g,t=.040,step=.13,deco=lambda q,m,sz:['hatch','2hazard'] if q=='F' else ['vent'] if q=='B' else ['slits'])
HR,KR,AR,GQ=.70,1.00,1.10,-1.314
def quad(P,body,fr={},bk=None,**k):
    """다리 넷. 다리 안쪽 좌표는 z=바깥(대각), x=가로"""
    with P.on('pelvis',(0,0,0)): body(P)
    for sx,xn in((1,'R'),(-1,'L')):
        for sz,zn in((1,'F'),(-1,'B')):
            P.rng.seed(5)
            with P.at(S(sx,1,sz),R(Y,45)): qleg(P,zn+xn,**{**k,**(fr if sz>0 else (bk or {}))})
def qleg(P,n,hy=-.21,kr=KR,ky=-.18,ar=AR,ay=-1.13,shin=None,thigh=None,foot=None,extra=None,bone=.11,kd=.15):
    h=V(0,hy,HR); kn=V(0,ky,kr); an=V(0,ay,ar); g=GQ
    P.beam((0,-.22,.40),(0,hy,HR),.24,.22,'metal',.014,up=Y); P.disc(h-V(0,.13,0),Y,.135,.26,'metal',seg=32); P.disc(h+V(0,.13,0),Y,.095,.03,'steel',seg=26); P.boltring(h+V(0,.13,0),Y,.115,8,.010)
    with P.on('hip_'+n,tuple(h),'pelvis'):
        for q in(1,-1): P.beam(h+V(q*.10,0,.02),kn+V(q*.10,0,0),.055,.20,'metal',.010,up=Y)
        P.drum(kn,X,kd,.30,10); wire(P,[h+V(-.10,.10,-.05),h+V(-.13,.17,.10),kn+V(-.13,.13,-.03)],.016,'copper')
        if thigh: thigh(P,n,h,kn)
        with P.on('knee_'+n,tuple(kn),'hip_'+n):
            v=unit(an-kn); P.beam(kn+v*.05,an-v*.02,bone*1.6,bone*1.7,'metal',.012,up=Z)
            for q in(1,-1): ramp(P,kn+V(q*.10,-.13,-.10),an+V(q*.085,.10,-.09),.034); 
            wire(P,[kn+V(.12,-.08,.02),kn*.6+an*.4+V(.17,0,-.06),kn*.15+an*.85+V(.12,0,-.02)],.014)
            P.drum(an,X,.095,.24,8)
            if shin: shin(P,n,kn,an)
            with P.on('ankle_'+n,tuple(an),'knee_'+n): foot(P,n,an,g)
        if extra: extra(P,n,h,kn)
def qfoot(P,n,an,g,kind='pad',claw=.08,plate=True):
    z=an[2]
    if kind=='pad':
        P.beam(an,(0,g+.08,z+.02),.15,.15,'metal',.010,up=Z,w1=.20,h1=.20); P.lathe((0,g,z+.02),Y,ch([(.02,0),(.225,0),(.235,.04),(.17,.085),(.02,.085)],.006),'metal',32); P.lathe((0,g-.010,z+.02),Y,[(.02,0),(.215,0),(.215,.02),(.02,.02)],'rubber',32); P.boltring((0,g+.075,z+.02),Y,.15,6,.012)
    elif kind=='hoof':
        P.hull([V(s*a,y,z+c) for s in(1,-1) for a,y,c in((.17,g,.20),(.19,g,-.02),(.14,g,-.16),(.10,g+.17,.08),(.11,g+.17,-.09))],'metal',.014); P.box((0,g+.03,z+.12),(.025,.10,.20),'dark',.004)
        for s in(1,-1): P.hull([V(s*a,y,z+c) for a,y,c in((.015,g-.010,.20),(.015,g-.010,.02),(.165,g-.010,.19),(.185,g-.010,-.02),(.015,g+.02,.215),(.175,g+.02,.205),(.195,g+.02,-.02),(.015,g+.02,.02))],'steel',.004)
        P.ring((0,g+.155,z),0,.13,.03,'amber',axis=Y)
    else:
        P.beam(an,(0,g+.09,z),.16,.16,'metal',.010,up=Z,w1=.22,h1=.20)
        for yw in((-42,0,42) if kind=='claw3' else (-55,-18,18,55)): toe(P,0,g+.012,z+.02,z+.24,.058,.11,yw,claw=claw)
        toe(P,0,g+.012,z-.02,z-.20,.07,.09,claw=claw*.7)
    if plate:
        with P.on('armor_foot_'+n,(0,g+.2,z+.12)): tile(P,(0,g+.200,z+.125),(0,.65,1),Y,[[-.10,.09],[.10,.09],[.14,-.03],[.09,-.10],[-.09,-.10],[-.14,-.03]],.040,deco=('hazard',),gold=True)
@L_('legs-hyena','하이에나',.5,'4족')
def hyena(P):
    """앞다리가 길고 어깨가 솟은 마른 뼈대. 감은 용수철과 관이 그대로 보임"""
    def body(P): deck(P,.54,-.14,-.30,k=.85); bars(P,[(-.30,-.30,.62),(-.26,-.10,.70),(.26,-.10,.70),(.30,-.30,.62)],.030)
    def th(P,n,h,k):
        P.spring(h+V(0,.12,.05),k+V(0,.14,-.02),.050,.012,6)
        with P.on('armor_cap_'+n,tuple(k)): tile(P,k+V(.175,0,0),X,Y,ngon(6,.13),.036,gold=True); tile(P,k+V(-.175,0,0),(-1,0,0),Y,ngon(6,.13),.036,gold=True)
    def sh(P,n,k,a): seg(P,'shin_'+n,k,a,[(.18,.13,.01,.11),(.62,.12,.01,.10)],keep='F',gold='F',deco=lambda g,m,sz:['slits']); P.spring(k*.45+a*.55+V(0,0,-.05),a+V(0,.10,-.05),.075,.014,5)
    quad(P,body,fr=dict(ky=-.02,hy=-.19),bk=dict(ky=-.22),thigh=th,shin=sh,foot=lambda P,n,a,g:qfoot(P,n,a,g,'claw3',.05,plate=False),bone=.085)
@L_('legs-boar','멧돼지',1,'4족')
def boar(P):
    """짧고 굵은 다리, 앞으로 뻗은 들이받이 기둥 둘, 옆 공구 상자"""
    def body(P):
        deck(P,.62,-.13,-.36)
        for s,n in((1,'R'),(-1,'L')):
            with P.on('armor_tusk_'+n,(s*.24,-.25,.6)): P.beam((s*.22,-.30,.46),(s*.25,-.26,.74),.11,.11,'paint',.010); P.hull([(s*.25+a*.05,-.26+b*.05,.74) for a in(1,-1) for b in(1,-1)]+[(s*.27+a*.045,-.18+b*.045,.90) for a in(1,-1) for b in(1,-1)],'steel',.006); P.lathe((s*.27,-.18,.89),unit(V(0,.9,.5)),[(.050,0),(.028,.10),(.004,.16)],'steel',16,False); P.ring((s*.25,-.262,.72),0,.075,.03,'amber',axis=Z)
            with P.on('armor_box_'+n,(s*.66,-.2,0)): P.box((s*.645,-.20,0),(.16,.20,.42),'paint2',.014); P.box((s*.650,-.115,0),(.175,.030,.44),'amber',.005); [P.latch((s*.730,-.13,z),Z,Y,(s,0,0),.035,.07) for z in(-.13,.13)]; P.handle((s*.65,-.098,0),Z,X,Y,.14,.036,.008)
    def th(P,n,h,k): block(P,'knee_'+n,[(s*a,k[1]+b,k[2]+c) for s in(1,-1) for a,b,c in((.19,.05,-.14),(.19,.05,.10),(.12,.19,-.10),(.11,.19,.08),(.17,-.10,.17),(.10,.04,.22))],par='hip_'+n,skip=lambda m:m[1]<-.5 or m[2]<-.6,deco=lambda m,sz:['hatch'] if m[1]>.7 else [],base=None)
    def sh(P,n,k,a): seg(P,'shin_'+n,k,a,[(.20,.20,.03,.17),(.55,.22,.05,.19),(.92,.15,.03,.15)],keep='FRL',gold='F',deco=lambda g,m,sz:['hazard'] if g=='F' else ['slits'])
    quad(P,body,thigh=th,shin=sh,foot=lambda P,n,a,g:qfoot(P,n,a,g,'pad'),bone=.13)
@L_('legs-centaur','켄타우로스',1.5,'4족')
def centaur(P):
    """앞이 솟은 뱃머리 몸통, 곧고 긴 다리, 둥근 말굽"""
    def body(P):
        deck(P,.58,-.13,-.34)
        block(P,'prow',[(s*x,y,z) for s in(1,-1) for x,y,z in((.24,-.08,.42),(.17,.03,.56),(.10,.05,.74),(.24,-.20,.62),(.12,-.16,.84),(.12,-.36,.68),(.22,-.36,.44))],skip=lambda m:m[2]<-.5 or m[1]<-.8,deco=lambda m,sz:['hazard'] if m[1]>.7 else ['slits'] if abs(m[0])>.6 else [],t=.040); glow(P,(0,-.055,.846),X,Y,unit(V(0,.35,1)),.13,.020)
        fin(P,'armor_tail',[[-.17,-.10],[.17,-.10],[.12,.10],[.06,.22],[-.06,.22],[-.12,.10]],(0,-.02,-.62),(0,.3,-1),(0,1,-.6),.034,line=((0,-.04),(0,.12),.018))
    def th(P,n,h,k):
        block(P,'knee_'+n,[(s*a,k[1]+b,k[2]+c) for s in(1,-1) for a,b,c in((.17,.0,-.18),(.18,.02,.10),(.12,.17,-.12),(.09,.20,.06),(.15,-.12,.18),(.07,.06,.23))],par='hip_'+n,skip=lambda m:m[1]<-.5 or m[2]<-.6,base=None,deco=lambda m,sz:['slits'] if m[1]>.7 else [])
    def sh(P,n,k,a): seg(P,'shin_'+n,k,a,[(.18,.15,.05,.12),(.40,.19,.07,.14),(.90,.09,.04,.10)],keep='FRL',gold='FR',deco=lambda g,m,sz:['vent_s'] if g in'RL' else [])
    quad(P,body,fr=dict(ky=-.10),thigh=th,shin=sh,foot=lambda P,n,a,g:qfoot(P,n,a,g,'hoof',plate=False))
@L_('legs-pegasus','페가수스',2.5,'4족')
def pegasus(P):
    """무릎마다 위로 펼친 겹날개판, 가는 정강이, 날렵한 몸통"""
    def body(P):
        deck(P,.60,-.12,-.30,k=.70)
        for s in(1,-1): stack(P,(s*.18,-.22,-.52),(s*.20,-.16,-.78),.070); fin(P,'armor_side_'+('R' if s>0 else 'L'),[[-.26,-.06],[.22,-.08],[.30,.02],[.10,.09],[-.34,.12]],(s*.66,-.13,0),(s,.35,0),Y,.032,line=((-.14,.03),(.12,-.0),.016))
    def th(P,n,h,k):
        block(P,'knee_'+n,[(s*a,k[1]+b,k[2]+c) for s in(1,-1) for a,b,c in((.16,.0,-.14),(.17,.02,.08),(.11,.16,-.12),(.08,.17,.06),(.13,-.12,.18),(.05,.04,.24))],par='hip_'+n,skip=lambda m:m[1]<-.5 or m[2]<-.6,base=None)
        for i,(a,L,dz) in enumerate(((0,.46,0),(.0,.33,.10))): s=1; fin(P,'armor_wing%d_%s'%(i,n),[[-.08,-.08],[.08,-.08],[.10,.10],[.02,L],[-.05,L*.72],[-.10,.12]],k+V((.20 if i==0 else .235),.10,-.06+dz),(1,.15,0),(.18,1,-.75),.026,line=((0,.02),(-.005,L*.62),.016),par='hip_'+n)
    def sh(P,n,k,a): seg(P,'shin_'+n,k,a,[(.16,.13,.05,.11),(.42,.18,.07,.13),(.94,.06,.04,.08)],keep='FRL',gold='FRL',deco=lambda g,m,sz:['slits'] if g in'RL' else ['hazard']); 
    quad(P,body,thigh=th,shin=sh,foot=lambda P,n,a,g:qfoot(P,n,a,g,'claw3',.10),bone=.095)
@L_('legs-tiger','백호',3,'4족')
def tiger(P):
    """어깨처럼 부푼 무릎 덮개, 사선 줄무늬 정강이 통판, 발톱 넷, 앞 가슴 겹판"""
    def body(P):
        deck(P,.66,-.12,-.40,k=.78)
        for i,(w,y,z) in enumerate(((.26,-.15,.68),(.20,-.29,.70))):
            with P.on('armor_chest%d'%i,(0,y,z)): tile(P,(0,y,z),(0,.45-.5*i,1),Y,[[-w,.05],[-w*.7,.10],[w*.7,.10],[w,.05],[w*.6,-.09],[-w*.6,-.09]],.052,deco=('hazard',) if i==0 else ('slits',),clips=(1,),gold=True)
        for s in(1,-1): stack(P,(s*.16,-.10,-.56),(s*.20,.06,-.82),.075)
    def th(P,n,h,k):
        block(P,'knee_'+n,[(s*a,k[1]+b,k[2]+c) for s in(1,-1) for a,b,c in((.23,-.02,-.20),(.25,.02,.10),(.18,.22,-.16),(.15,.27,.05),(.22,-.16,.20),(.12,.08,.28),(.10,-.14,.28))],par='hip_'+n,skip=lambda m:m[1]<-.5 or m[2]<-.6,base=None,t=.042,deco=lambda m,sz:['hatch'] if m[1]>.7 else ['vent_s'] if abs(m[0])>.8 else []); glow(P,k+V(0,-.035,.330),X,Y,(0,0,1),.10,.020)
        fin(P,'armor_kspike_'+n,[[-.09,-.08],[.09,-.08],[.06,.10],[0,.30],[-.06,.10]],k+V(0,.27,-.10),(0,.5,-1),(0,1,.35),.034)
    def sh(P,n,k,a):
        seg(P,'shin_'+n,k,a,[(.17,.19,.06,.17),(.50,.24,.10,.21),(.95,.18,.08,.18)],keep='FRL',gold='FRL',t=.038,deco=lambda g,m,sz:['vent'] if g in'RL' else [])
        with P.on('armor_stripe_'+n,tuple((k+a)/2)):
            u=unit(a-k); f=unit(V(0,.05,1)); o=k+(a-k)*.52+V(0,0,.272); w=np.cross(u,f)
            for i in range(3): P.prism([[-.10,-.02],[.0,-.075],[.10,-.02],[.10,.015],[.0,-.04],[-.10,.015]],.014,o+u*(i-1)*.115,X,Y,unit(V(0,.08 if i==0 else -.12,1)),'amber',.002)
    quad(P,body,thigh=th,shin=sh,foot=lambda P,n,a,g:qfoot(P,n,a,g,'claw4',.12),bone=.14,kd=.17)
# ================= 캐터필러 =================
def tread(P,n,x=.80,tw=.40,gr=-.724,ht=.52,zf=1.08,zb=-1.08,yf=-.40,yb=-.42,rf=.15,rb=.16,wh=5,wr=.145,gear_=True,rubber=True):
    """궤도 한 줄을 세 토막(앞·가운데·뒤)으로 나눔. 토막이 떨어져 나갈 수 있게 바퀴와 고리도 같이 나눔"""
    th=.040; y0=gr+th; zc1,zc0=zf-rf,zb+rb; b1,b0=zf-.40,zb+.40; r=wr
    cs=[((b0,y0+r),r),((b1,y0+r),r),((zc1,yf),rf),((zc1*.5,gr+ht-.08),.04),((zc0*.5,gr+ht-.08),.04),((zc0,yb),rb)]; pts=[]
    for i in range(6):
        (c0,r0),(c1,r1)=cs[i],cs[(i+1)%6]; c0,c1=V(*c0),V(*c1); d=c1-c0; D=np.linalg.norm(d); a=math.atan2(d[1],d[0]); q=math.asin(max(-1,min(1,(r0-r1)/D))); an=a-math.pi/2+q; m=V(math.cos(an),math.sin(an)); pts.append((c0+m*r0,c1+m*r1,an))
    path=[]
    for i,(p,q,an) in enumerate(pts):
        path+=[p,q]; (c,rr)=cs[(i+1)%6]; da=(pts[(i+1)%6][2]-an)%(2*math.pi)
        if da<math.pi*1.2:
            K=max(2,int(da*4))
            for k in range(1,K): a=an+da*k/K; path.append(V(*c)+V(math.cos(a),math.sin(a))*rr)
    path=np.array(path); sg=np.linalg.norm(np.roll(path,-1,0)-path,axis=1); cum=np.r_[0,np.cumsum(sg)]; tot=cum[-1]; N=int(tot/.092); pit=tot/N
    def at(s): s%=tot; i=min(np.searchsorted(cum,s,'right')-1,len(path)-1); return path[i]+(path[(i+1)%len(path)]-path[i])*((s-cum[i])/max(sg[i],1e-9))
    zz={'0':(.36,9),'1':(-.36,.36),'2':(-9,-.36)}
    for k,(lo,hi) in zz.items():
        with P.on('track_%s_%s'%(n,k),(x,(gr+ht*.45),{'0':.72,'1':0,'2':-.72}[k]),'base'):
            for i in range(N):
                a,b=at(i*pit),at((i+1)*pit); m=(a+b)/2
                if not lo<=m[0]<hi: continue
                d=V(0,b[1]-a[1],b[0]-a[0]); d=unit(d); nn=np.cross(d,X); nn=nn if nn@(V(0,m[1]-(gr+ht*.5),m[0]*.05))>0 else -nn; fr=(X,nn,np.cross(X,nn)); c=V(x,m[1],m[0])
                P.box(c+nn*th*.30,(tw,th*.65,pit*.86),'metal',0,fr); P.box(c+nn*th*.85,(tw*.94,th*.55,pit*.34),'rubber' if rubber else 'steel',0,fr); P.box(c-nn*.020,(.05,.045,pit*.4),'metal',0,fr)
            for i in range(wh):
                z=b0+(b1-b0)*i/(wh-1)
                if not lo<=z<hi: continue
                P.lathe((x-tw*.42,y0+r,z),X,[(r*.78,0),(r*.985,.004),(r*.985,tw*.84),(r*.78,tw*.84)],'rubber',26); P.lathe((x-tw*.36,y0+r,z),X,[(.004,0),(r*.80,0),(r*.80,tw*.80),(r*.66,tw*.80),(r*.56,tw*.70),(r*.34,tw*.74),(r*.30,tw*.84),(.004,tw*.84)],'metal',24,False); P.boltring((x+tw*.34,y0+r,z),X,r*.46,6,r*.065); P.beam((x-tw*.48,y0+r+.16,z-.10),(x-tw*.48,y0+r,z),.075,.04,'metal',.006,up=X)
            for z,y,rr,g in((zc1,yf,rf,False),(zc0,yb,rb,True)):
                if not lo<=z<hi: continue
                P.lathe((x-tw*.40,y,z),X,[(.004,0),(rr*.86,0),(rr*.86,tw*.84),(rr*.62,tw*.84),(rr*.46,tw*.74),(rr*.28,tw*.78),(rr*.24,tw*.88),(.004,tw*.88)],'metal',26,False); P.boltring((x+tw*.44,y,z),X,rr*.72,8,.011)
                if g and gear_: [P.gear((x+q*tw,y,z),X,rr*1.06,.035,14,.030,'steel',rr*.5) for q in(-.30,.26)]
def chassis(P,w=.58,y0=-.62,y1=-.10,zf=.98,zb=-.98,nose=.26):
    P.waist_top(); P.hull([(s*w,y,z) for s in(1,-1) for y,z in((y0,zf-.42),(y0,zb+.30),(y0+.18,zf-.04),(y0+.18,zb),(y1-.03,zf-nose-.18),(y1-.03,zb+.04))],'dark',.014)
def topdeck(P,w=.98,y=-.10,zf=.60,zb=-.92,drop=.10,gold=True,zn=1.10,yn=-.40,deco=None):
    """위 갑판과 앞 경사판"""
    d=deco or {}
    pts=[(s*a,b,c) for s in(1,-1) for a,b,c in((w*.62,y,zf),(w*.62,y,zb+.05),(w,y-drop,zf+.06),(w,y-drop,zb),(w*.98,y-drop-.06,zf+.10),(w*.98,y-drop-.06,zb-.02),(w*.60,yn,zn),(w*.60,yn-.10,zn-.03))]
    def g(m,c):
        if m[1]<-.3: return None
        if m[2]<-.6: return 'B'
        if m[2]>.42: return 'F' if abs(c[0])<w*.55 else None
        if m[1]>.97: return 'T'
        return 'R' if c[0]>0 else 'L'
    shellset(P,'hull',pts,'FRLBT','FRL' if gold else '',group=g,t=.036,step=.15,inner=.97,deco=lambda q,m,sz:list(d.get(q,{'F':[],'B':['vent'],'T':[],'R':['slits'],'L':['slits']}.get(q,[]))))
def trackkit(P,w=.60,zf=.60,q=0,lamps=True,glacis=True):
    """차대 겉장비: 앞 경사 덧판 둘, 전조등, 견인 고리, 갑판 덮개와 전선. q 로 모양을 바꿈"""
    nn=unit(V(0,1.10-zf,.30)); up=unit(np.cross(nn,X)); up=up if up[1]>0 else -up; m=V(0,-.25,(zf+1.10)/2)
    G=[[[-.17,.15],[.13,.17],[.20,.06],[.17,-.15],[.05,-.20],[-.17,-.18]],[[-.19,.17],[.19,.17],[.19,-.10],[.09,-.20],[-.19,-.20]],[[-.19,.18],[.10,.18],[.20,.04],[.20,-.20],[-.10,-.20],[-.19,-.10]]][q%3]
    def side(n):
        if glacis:
            with P.on('armor_glacis_'+n,(.3,-.25,m[2])): tile(P,m+V(.27,0,0)+nn*.032,nn,up,G,.050,deco=(('hatch','2hazard'),('vent','hazard'),('hazard','slits'))[q%3],clips=(0,3),gold=True,bolt=.012)
        with P.on('armor_deck_'+n,(.5,-.06,0)): tile(P,(w*.80,-.075,.02),Y,Z,[[-.10,.30],[.05,.30],[.11,.20],[.11,-.24],[.03,-.30],[-.10,-.22]],.034,deco=(('slits',),('hatch',),('vent',))[q%3],gold=False)
        if lamps: P.hull([(x,y,z) for x in(w*.72,w*.72+.17) for y,z in((-.10,zf-.14),(-.10,zf+.02),(-.02,zf-.01),(-.01,zf-.12))],'paint2',.010); glow(P,(w*.72+.085,-.058,zf+.012),X,Y,unit(V(0,.25,1)),.11,.030)
        P.box((.30,-.50,1.06),(.06,.12,.08),'metal',.008); P.eye((.30,-.52,1.10),(0,-.3,1),X,.040)
        wire(P,[(w*.55,-.07,-.36),(w*.70,-.01,-.46),(w*.72,-.02,-.66),(w*.55,-.08,-.80)],.017,'copper'); wire(P,[(w*.45,-.07,-.40),(w*.55,-.0,-.55),(w*.45,-.03,-.78)],.014); P.vent((w*.42,-.080,-.66),X,Z,Y,.22,.24,4); P.eye((w*.92,-.09,-.80),Y,Z,.028)
    sides(P,side)
def skirts(P,n,x=1.03,y=-.24,h=.17,cuts=((.36,1.0),(-.34,.34),(-.98,-.36)),deco=(('hazard',),('vent',),('slits',)),tilt=.14,shape=0,t=.046):
    for i,(a,b) in enumerate(cuts):
        c=(a+b)/2; w=(b-a)/2-.008
        q={0:[[-w,h*.65],[w,h*.65],[w,-h*.35],[w*.80,-h],[-w*.80,-h],[-w,-h*.35]],1:[[-w,h*.65],[w,h*.65],[w,-h*.2],[w*.55,-h*.85],[0,-h*1.1],[-w*.55,-h*.85],[-w,-h*.2]],2:[[-w,h*.65],[w,h*.65],[w,-h],[-w,-h]]}[shape]
        with P.on('armor_skirt_%s%d'%(n,i),(x,y,c)): tile(P,(x,y,c),(1,tilt,0),Y,q,t,deco=deco[i%3],clips=(0,1),gold=True)
def exhaust(P,s,x=.45,y=-.18,z=-.98): stack(P,(s*x,y,z+.05),(s*x,y+.05,z-.14),.062)
@L_('legs-manri','만리',.5,'캐터필러')
def manri(P):
    """덮개 없는 긴 궤도와 드러난 바퀴 일곱, 흙받이 위 연료통"""
    chassis(P); topdeck(P,.92,zf=.52,zn=1.02); trackkit(P,.60,.52,1)
    def side(n):
        tread(P,n,.80,.40,wh=7,wr=.112,zf=1.14,zb=-1.14)
        with P.on('armor_tank_'+n,(.86,-.06,-.1)):
            for z in(-.72,-.16): tank(P,(.88,-.055,z),(.88,-.055,z+.48),.085)
        with P.on('armor_fender_'+n,(.86,-.2,.75)): tile(P,(.82,-.165,.78),(0,1,.25),(0,-.25,1),[[-.18,-.26],[.18,-.26],[.18,.22],[.10,.28],[-.18,.28]],.032,deco=('hazard',),gold=True)
        P.beam((.60,-.17,-.95),(.60,-.17,.55),.05,.05,'metal',.006); P.box((.86,-.155,-.35),(.30,.025,1.05),'metal',.005)
    sides(P,side); [exhaust(P,s,.30) for s in(1,-1)]; bars(P,[(-.42,-.46,1.08),(-.38,-.20,1.10),(.38,-.20,1.10),(.42,-.46,1.08)],.030)
@L_('legs-drakkar','드라카르',1,'캐터필러')
def drakkar(P):
    """높이 말려 올라간 뱃머리와 배꼬리, 둥근 물결 옆판"""
    chassis(P); topdeck(P,.94,zf=.55); trackkit(P,.60,.55,0)
    with P.on('armor_ram',(0,-.2,1.05)):
        for s in(1,-1):
            pr=[[.62,-.44],[1.10,-.48],[1.24,-.30],[1.29,-.02],[1.25,.26],[1.10,.40],[.96,.38],[1.09,.24],[1.12,.05],[1.06,-.10],[.94,-.22],[.62,-.18]]; P.prism([[a,b] for a,b in pr],.055,(s*.030,0,0),Z,Y,(s,0,0),'paint',.006); q=inset2(ccw(np.array(pr)),.040); P.prism(q,.020,(s*.085,0,0),Z,Y,(s,0,0),'paint2',.003) if q is not None else None
        P.prism([[.60,-.47],[1.12,-.51],[1.275,-.31],[1.325,-.02],[1.28,.28],[1.11,.44],[.95,.42],[.96,.38],[1.10,.40],[1.25,.26],[1.29,-.02],[1.24,-.30],[1.10,-.48],[.62,-.44]],.14,(-.07,0,0),Z,Y,X,'amber',.003); glow(P,(.108,-.18,1.16),Y,Z,X,.16,.020); glow(P,(-.108,-.18,1.16),Y,Z,(-1,0,0),.16,.020)
    fin(P,'armor_stern',[[-.10,-.16],[.18,-.16],[.20,.05],[.06,.24],[-.06,.30],[.02,.06]],(0,.02,-1.02),(1,0,0),Y,.05,line=((.10,-.08),(.08,.10),.018))
    def side(n):
        tread(P,n,.80,.40,wh=5); skirts(P,n,shape=1,h=.20,deco=(('slits',),('hazard',),('slits',)))
        for z in(-.67,0,.68): P.disc((1.09,-.235,z),(1,.14,0),.060,.030,'metal',seg=22); P.bolt((1.12,-.231,z),(1,.14,0),.022)
    sides(P,side); [exhaust(P,s,.42) for s in(1,-1)]
@L_('legs-torque','토크',1.5,'캐터필러')
def torque(P):
    """뒤가 높은 큰 구동 바퀴, 짐칸 난간, 큰 바퀴 넷"""
    chassis(P); topdeck(P,.94,zf=.55,drop=.07); trackkit(P,.60,.55,2)
    def side(n):
        tread(P,n,.80,.42,ht=.56,wh=4,wr=.170,rb=.245,yb=-.36,rf=.15,yf=-.44,zb=-1.18)
        with P.on('armor_hub_'+n,(1.05,-.36,-.93)): P.prism(ngon(8,.215,math.pi/8),.045,(1.025,-.36,-.935),Z,Y,X,'paint',.006); P.prism(ngon(8,.230,math.pi/8),.022,(1.015,-.36,-.935),Z,Y,X,'amber',.004); P.disc((1.07,-.36,-.935),X,.10,.035,'metal',seg=28); P.boltring((1.07,-.36,-.935),X,.155,8,.013)
        skirts(P,n,cuts=((.42,.98),(-.12,.40),(-.62,-.14)),shape=2,h=.15,deco=(('hazard',),('slits',),('hatch',)))
        with P.on('armor_rail_'+n,(.82,0,-.4)):
            P.beam((.86,.06,-1.02),(.86,.06,.16),.05,.09,'paint',.008); P.beam((.86,-.055,-1.02),(.86,-.055,.16),.05,.06,'paint2',.008)
            for z in(-1.0,-.62,-.24,.14): P.box((.86,-.03,z),(.075,.25,.055),'amber' if z in(-1.0,.14) else 'metal',.006)
        with P.on('armor_crate_'+n,(.6,-.0,-.7)): P.box((.63,-.01,-.72),(.30,.17,.34),'paint2',.014); P.box((.63,.075,-.72),(.32,.026,.36),'metal',.005); P.latch((.785,.04,-.72),Z,Y,X,.04,.07)
    sides(P,side); P.beam((-.86,.06,-1.04),(.86,.06,-1.04),.05,.09,'paint',.008); [exhaust(P,s,.30) for s in(1,-1)]; P.cyl((-.20,-.40,1.10),(.20,-.40,1.10),.075,'metal',24); [P.disc((s*.20,-.40,1.10),(s,0,0),.11,.03,'amber',seg=24) for s in(1,-1)]
@L_('legs-armadillo','아르마딜로',2.5,'캐터필러')
def armadillo(P):
    """궤도 위를 덮는 둥근 겹껍데기 다섯 장"""
    chassis(P); topdeck(P,.72,zf=.60,drop=.06); trackkit(P,.50,.60,0)
    def side(n):
        tread(P,n,.80,.40,wh=5)
        for i in range(5):
            z0=.86-i*.40; k=1-.05*abs(i-2); 
            sec=lambda z,g:[(.60,-.09+g,z),(.80*k+.02,-.02+g,z),(1.00*k+.04,-.09+g*.8,z),(1.10*k+.04,-.26+g*.4,z),(1.12*k+.03,-.42,z),(.70,-.12,z),(1.0,-.42,z)]
            block(P,'shell%d_%s'%(i,n),sec(z0,.050)+sec(z0-.43,.0)+[(.62,-.12,z0-.2)],par='base',skip=lambda m:m[1]<-.6 or m[0]<-.5 or m[2]<-.6,deco=(lambda m,sz,i=i:(['vent_s'] if i==4 else ['hazard'] if i==0 else ['slits'] if i==2 else []) if m[0]>.8 else []),t=.034,base='dark'); 
        glow(P,(.93,-.105,.905),X,Y,(0,.2,1),.13,.020)
    sides(P,side); [exhaust(P,s,.36) for s in(1,-1)]
    with P.on('armor_bumper',(0,-.45,1.1)): tile(P,(0,-.47,1.08),(0,-.2,1),Y,[[-.46,.05],[-.36,.11],[.36,.11],[.46,.05],[.36,-.10],[-.36,-.10]],.055,deco=('hazard',),clips=(1,2),gold=True)
@L_('legs-turtle','거북선',3,'캐터필러')
def turtle(P):
    """배처럼 닫힌 옆구리와 경사 지붕, 짧은 쇠못, 들이받는 뱃머리, 옆 포문"""
    chassis(P); topdeck(P,.70,zf=.62,drop=.05); trackkit(P,.50,.62,1,glacis=False)
    def side(n):
        tread(P,n,.80,.42,wh=5)
        cuts=((.34,1.02),(-.36,.32),(-1.06,-.38))
        for i,(a,b) in enumerate(cuts):
            t=.10 if i==0 else 0; t2=.08 if i==2 else 0
            block(P,'roof%d_%s'%(i,n),[(.56,.0,a+t2),(.56,.0,b-t),(1.06,-.20,a+t2*.5),(1.06-t,-.20,b),(1.12,-.27,a+t2*.5),(1.12-t,-.27,b),(1.05,-.46,a+t2),(1.05-t,-.46,b-.03),(.60,-.10,a),(.60,-.10,b),(.95,-.44,a+t2),(.95,-.44,b)],par='base',skip=lambda m:m[1]<-.6 or m[0]<-.5 or abs(m[2])>.75,t=.040,base='dark',deco=(lambda m,sz,i=i:(['hazard'] if i==0 else ['vent'] if i==2 else []) if m[0]>.8 else []))
            with P.on('armor_roof%d_%s'%(i,n)):
                nn=unit(V(.37,.93,0))
                for z in np.linspace(a+.16,b-.18,2):
                    for x in(.70,.88): p=V(x,-.0-(x-.56)*.40+.030,z); P.disc(p,nn,.036,.016,'metal',seg=12); P.lathe(p+nn*.014,nn,[(.026,0),(.014,.05),(.003,.10)],'steel',10,False)
        for z in(-.02,): P.lathe((1.10,-.345,z),X,ch([(.03,0),(.075,0),(.075,.05),(.045,.05),(.045,.02),(.03,.02)],.004),'metal',24)
        for z in(-.70,.62): P.lathe((1.08,-.345,z),X,ch([(.03,0),(.062,0),(.062,.05),(.038,.05),(.038,.02),(.03,.02)],.004),'metal',20)
    sides(P,side); [exhaust(P,s,.36) for s in(1,-1)]
    block(P,'ram',[(s*x,y,z) for s in(1,-1) for x,y,z in((.34,-.16,.90),(.20,-.10,1.04),(.10,-.16,1.26),(.34,-.40,1.06),(.10,-.34,1.32),(.16,-.54,1.10),(.30,-.50,.92))],skip=lambda m:m[2]<-.4 or m[1]<-.85,t=.044,deco=lambda m,sz:['hazard'] if m[1]>.6 else ['slits'] if abs(m[0])>.6 else []); glow(P,(0,-.245,1.345),X,Y,(0,.2,1),.12,.022)
