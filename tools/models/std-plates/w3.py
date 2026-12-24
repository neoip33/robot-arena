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
gild('weapon-missile',.09); gild('weapon-acid',.09)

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

# 미사일 날개: 어제 날개 모양(graft.js 가 옮겨 붙임) 겉면에 겹판·볼트·빛을 더해 민짜가 안 되게
@also('weapon-missile')
def missile_fins(P):
    for node,z,q in(('armor_pod_fin',.585,[(-.20,.262),(-.36,.318),(-.62,.425),(-.52,.215),(-.40,.085)]),
                    ('armor_pod_finb',.145,[(-.14,.270),(-.26,.345),(-.45,.405),(-.36,.235)])):
        c=np.array(q).mean(0)
        with P.on(node,(c[0],c[1],z)):
            pl.tile(P,(c[0],c[1],z),Z,Y,[[x-c[0],y-c[1]] for x,y in q],.030,cut=-.55,off=.02,deco=('vent','2hazard'),bolt=.010,gold=True)



# ── 방패 3차(2026-12-24 윤호 기준 그림 "양팔 방패 요새"): 모서리를 딴 키 큰 직사각형 판. 바탕의 꺾인 방패는 page.html에서 뺌.
# 파일 좌표: 앞 +x, 위 +y, 바깥 +z. 판 좌표 (s, y, d): s = 가로(+ 가 몸 쪽 안쪽 변), d = 판 법선 D 방향 거리.
# 왼팔에는 게임이 모델을 거울로 뒤집어 달아 걸쇠 달린 안쪽 변끼리 마주 봄
D=unit(V(.951,0,.309)); S_=unit(np.cross(Y,D))
def L(s,y,d): return S_*s+V(Y)*y+D*d
S0,S1,Y0,Y1=-1.15,.25,-.31,1.70
OC=[(S0+.22,Y0),(S1-.10,Y0),(S1,Y0+.10),(S1,Y1-.12),(S1-.12,Y1),(S0+.22,Y1),(S0,Y1-.22),(S0,Y0+.22)]
def slab(P,poly,d0,d1,mat,bev=.008,taper=0): P.prism(poly,d1-d0,D*d0,S_,V(Y),D,mat,bev,taper=taper)
def rect(s0,s1,y0,y1,c=0):
    return [(s0+c,y0),(s1-c,y0),(s1,y0+c),(s1,y1-c),(s1-c,y1),(s0+c,y1),(s0,y1-c),(s0,y0+c)] if c else [(s0,y0),(s1,y0),(s1,y1),(s0,y1)]
def plate(P,poly,d,t=.05):
    q=np.array(poly,float); c=q.mean(0); pl.tile(P,L(c[0],c[1],d),D,Y,[[x-c[0],y-c[1]] for x,y in q],t,deco=(),bolt=.017,gold=True)
def bar(P,s,y,w,d): glow(P,L(s,y,d),S_,V(Y),D,w,.022)
def hazard(P,y,h,d):
    slab(P,rect(S0+.07,S1-.07,y-h/2,y+h/2),d,d+.012,'dark',.003)
    x=S0+.09
    while x+h+.085<S1-.08:
        slab(P,[(x,y-h/2+.012),(x+.085,y-h/2+.012),(x+.085+h-.024,y+h/2-.012),(x+h-.024,y+h/2-.012)],d+.012,d+.020,'amber',.001); x+=.19
@fpart('weapon-shield')
def shield_wall(P):
    mid=(S0+S1)/2
    with P.on('shield',(0,0,0)): pass
    with P.on('fix_wall',(.6,.6,.6),'shield'):
        slab(P,OC,.56,.70,'dark',.02)                                   # 두꺼운 속판
        slab(P,[(x+(mid-x)*.055,y+(.67-y)*.040) for x,y in OC],.70,.735,'paint',.006)
        for i in range(len(OC)):                                         # 굵은 테 + 금색 띠 + 큰 볼트
            a,b=L(*OC[i],.70),L(*OC[(i+1)%len(OC)],.70); d=unit(b-a); o=unit(np.cross(D,d)); n_=np.linalg.norm(b-a)
            P.beam(a-d*.02,b+d*.02,.095,.20,'metal',.016,up=D)
            P.beam(a+D*.106,b+D*.106,.036,.022,'amber',.003,up=D)
            for j in range(max(1,int(n_/.22))):
                m=a+(b-a)*((j+.5)/max(1,int(n_/.22)))
                for sg in(1,-1): P.bolt(m+D*.102+o*.033*sg,D,.021)
        hazard(P,1.19,.15,.735); hazard(P,-.11,.15,.735)
        # 위쪽 방탄 관측창
        sc,vy=mid+.02,1.445
        slab(P,rect(sc-.44,sc+.44,vy-.135,vy+.135,.05),.73,.805,'metal',.012)
        slab(P,rect(sc-.37,sc+.37,vy-.075,vy+.075,.03),.805,.815,'dark',.002)
        for sx in(-.40,.40):
            for sy in(-.095,.095): P.bolt(L(sc+sx,vy+sy,.806),D,.019)
    with P.on('glow_fix_wall',(0,0,0),'fix_wall'): slab(P,rect(mid-.29,mid+.33,1.425,1.470,.015),.815,.822,'cyan',.001)
    with P.on('fix_scar',(.6,.6,.6),'shield'):                            # 덧판이 떨어지면 드러나는 금·뚫린 자국
        def crack(pts,w):
            Q=[L(x,y,.740) for x,y in pts]
            for i,(a,b) in enumerate(zip(Q,Q[1:])):
                k=1-.55*i/max(1,len(Q)-2); d=unit(b-a); o=unit(np.cross(D,d))
                P.beam(a-d*.012,b+d*.012,w*k,.010,'dark',0,up=D); P.beam(a+o*w*k*.62+D*.004,b+o*w*k*.62+D*.004,.016,.008,'amber',0,up=D)
        crack([(-.95,1.04),(-.80,.90),(-.86,.78),(-.68,.66),(-.73,.50),(-.55,.38)],.060)
        crack([(-.80,.90),(-.66,.95),(-.55,.86)],.036)
        crack([(-.12,.96),(-.28,.80),(-.18,.68),(-.35,.52),(-.27,.42),(-.45,.24),(-.38,.06)],.052)
        crack([(-.90,.40),(-.74,.26),(-.82,.14),(-.66,.02)],.040)
        for x,y,r in((-.78,.66,.085),(-.24,.30,.10),(-.60,.12,.06),(-.12,.82,.055)):
            c=L(x,y,.741); P.lathe(c,D,[(r*.55,0),(r,0),(r*.82,.016),(r*.6,.008)],'steel',9); P.disc(c,D,r*.58,.009,'dark',seg=9); P.lathe(c+D*.004,D,[(r*.60,0),(r*.74,0),(r*.74,.012),(r*.60,.012)],'amber',9)
    # 볼트로 덧댄 판 (armor_ = 파손 때 떨어짐: 패임 → 깨짐)
    for name,poly,gy in(('armor_hi',[(mid+.015,.60),(S1-.09,.60),(S1-.09,1.085),(mid+.015,1.085)],.98),
                        ('armor_hi2',[(S0+.09,.60),(mid-.015,.60),(mid-.015,1.085),(S0+.09,1.085)],.98),
                        ('armor_lo',[(mid+.015,-.035),(S1-.09,-.035),(S1-.09,.57),(mid+.015,.57)],.07),
                        ('armor_lo2',[(S0+.09,-.035),(mid-.015,-.035),(mid-.015,.57),(S0+.09,.57)],.07)):
        q=np.array(poly); c=q.mean(0)
        with P.on(name,tuple(L(c[0],c[1],.76)),'shield'):
            plate(P,poly,.755,.058)
            s0,s1=q[:,0].min(),q[:,0].max(); y0,y1=q[:,1].min(),q[:,1].max()
            plate(P,rect(s0+.11,s1-.11,(y0+y1)/2-.11,(y0+y1)/2+.11,.045),.815,.040)
            bar(P,c[0],(y0+y1)/2,(s1-s0)*.34,.872)
    # 안쪽 변의 걸쇠 세 개. 고정 받침은 판에, 걸쇠 혀(latch_n)는 축(S_)으로 180° 돌 수 있게 따로 둠.
    # 평소에는 좌우 모두 위쪽 반. 벽을 만들 때 한쪽만 180° 돌리면 아래쪽 반이 되어 서로 끼워짐(shield-wall.js)
    for i,y in enumerate((.12,.66,1.20)):
        with P.on('fix_wall',(.6,.6,.6),'shield'):
            slab(P,rect(S1-.36,S1-.17,y-.098,y+.098,.02),.735,.848,'metal',.012)
            for sx in(S1-.32,S1-.21):
                for sy in(-.055,.055): P.bolt(L(sx,y+sy,.849),D,.018)
        with P.on('latch_%d'%i,tuple(L(S1-.17,y,.79)),'shield'):
            slab(P,rect(S1-.17,S1+.26,y+.006,y+.095,.012),.742,.838,'steel',.010)
            slab(P,rect(S1+.17,S1+.26,y+.006,y+.095,.012),.732,.848,'brass',.006)
            P.cyl(L(S1-.155,y+.008,.79),L(S1-.155,y+.093,.79),.050,'dark')
            for d_,n_ in((.839,D),(.741,-D)):
                for sx in(S1-.06,S1+.09): P.bolt(L(sx,y+.050,d_),n_,.022)
            P.beam(L(S1-.10,y+.090,.842),L(S1+.15,y+.090,.842),.012,.010,'amber',.001,up=D)
    # 바깥 변 경첩 덩어리
    for y in(.20,1.10):
        with P.on('fix_wall',(.6,.6,.6),'shield'): slab(P,rect(S0-.045,S0+.07,y-.11,y+.11,.02),.60,.83,'metal',.012); P.cyl(L(S0-.045,y-.13,.79),L(S0-.045,y+.13,.79),.030,'brass')
    # 아래 땅에 박는 스파이크 (끝이 판 아래 끝보다 내려가지 않음)
    with P.on('anchor',tuple(L(mid,-.27,.80)),'shield'):
        for s_ in(S0+.30,mid,S1-.22):
            slab(P,rect(s_-.075,s_+.075,-.315,-.235,.015),.70,.84,'metal',.010)
            a=L(s_,-.27,.83); b=L(s_,-.352,.93); d=unit(b-a); n_=np.linalg.norm(b-a)
            P.lathe(a,d,ch([(.01,0),(.048,0),(.048,n_*.25),(.004,n_)],.003),'steel',8); P.ring(a,n_*.2,.052,.022,'amber',axis=d)
    # 뒷면: 손잡이, 받침대, 유압 버팀대
    with P.on('fix_back',(0,0,0),'shield'):
        slab(P,rect(-.62,-.12,.14,.62,.06),.47,.57,'metal',.015)
        for y in(.02,.76): P.cyl(L(-.66,y,.45),L(-.08,y,.45),.034,'dark'); [P.box(L(s_,y,.51),(.07,.08,.14),'metal',.01,(S_,V(Y),D)) for s_ in(-.66,-.08)]
        for s_,y in((-.55,1.15),(-.20,1.05),(-.45,-.18)):
            a=V(.10,.12 if y>0 else -.02,.16); b=L(s_,y,.56); m=a+(b-a)*.55; d=unit(b-a)
            P.cyl(a,m,.050,'dark'); P.cyl(m,b,.030,'steel'); P.ring(m,-.02,.056,.036,'brass',axis=d); P.disc(b-d*.03,d,.068,.045,'metal')

# 유압 브레이커: 회색 쇠 위에 남색 덧판 + 호박색 테 + 청록 빛 선 (tools/models/breaker/breaker_std.py 좌표)
@fpart('weapon-breaker')
def breaker_plates(P):
    import pl
    K=.86; ZC,UL,UA,A0=.52,.60,-122,-10
    S0=V(0,0,ZC); DU=V(math.cos(math.radians(UA)),math.sin(math.radians(UA)),0); SD=V(DU[1],-DU[0],0); SD=SD if SD[0]<0 else -SD; E0=S0+DU*UL
    def side(q,z,n,o,u,v,line=None,gold=True):
        n=V(n); c2=np.mean(np.array(q,float),0); c=V(o)+V(u)*c2[0]+V(v)*c2[1]+n*z
        B=basis(n,v); uu,vv=V(u),V(v)
        qq=[[(uu*(x-c2[0])+vv*(y-c2[1]))@B[0],(uu*(x-c2[0])+vv*(y-c2[1]))@B[1]] for x,y in q]
        pl.tile(P,c,n,v,qq,.040,bolt=.012,gold=gold,mat='paint',m2='paint2',slot_=True)
    with P.at(S(K,K,K)):
        with P.on('fix_sled',(.6,0,.3)):
            with P.at(T(*E0),R(Z,A0)):
                for s_ in(1,-1):
                    side([[.48,-.19],[.55,-.24],[.93,-.24],[1.01,-.17],[1.01,.07],[.94,.14],[.55,.14],[.48,.08]],.238,(0,0,s_),(0,0,0),X,Y)
                    glow(P,(.74,-.045,s_*.304),V(s_,0,0),Y,V(0,0,s_),.30,.026)
                P.ring((.715,0,0),.300,.108,.030,'amber',axis=Y,r0=.09); glow(P,(.715,.215,.118),X,Y,Z,.14,.022)
        d,sd=DU,SD; a=S0+d*.225; L=UL-.34
        with P.on('fix_upper',a+d*.1):
            for s_ in(1,-1):
                n=V(0,0,s_)
                side([[-.07,-.19],[L+.03,-.16],[L+.03,.09],[.22,.17],[-.07,.17]],.200,n,a,d,sd)
                c=a+d*.10-sd*.02+n*.268; glow(P,c,d,np.cross(n,d),n,.17,.024)
        with P.on('fix_upper',a+d*.1):   # 어깨 바깥 육각 덮개와 앞 덩어리 옆판
            n=Z
            hexq=[[.205*math.cos(math.radians(60*i)),.205*math.sin(math.radians(60*i))] for i in range(6)]
            side(hexq,.232,n,S0,X,Y)
            glow(P,S0+V(0,0,.300),X,Y,Z,.15,.026)
        with P.on('fix_sled',(.6,0,.3)):
            with P.at(T(*E0),R(Z,A0)):
                for s_ in(1,-1): side([[1.045,-.145],[1.20,-.135],[1.20,.175],[1.09,.205],[1.045,.17]],.222,(0,0,s_),(0,0,0),X,Y)
