"""근접 0.5~3성 6종(새 계열: 철퇴, 도검 셋, 도끼, 할버드)과 방패 5종. 한손은 체험판 근접과 같은 팔·끼움 받침(onehand.py), 할버드는 손잡이 자리가 같은 자루(twohand.py)
아래팔 좌표: x = 끝 쪽, y- = 내려칠 때 앞서는 쪽(날)"""
import guns_f, ext
from fx import *
import onehand as H, twohand as T2
from onehand import both as bz,rimmed,tube as tb,sides as sd,bolts,slits,hazard as hz,CUP,tool
Z=(0,0,1)
def one(id,name,star,shape):
    def d(f):
        H.onehand(id,name,f); mk0=ext.PARTS[id]
        def mk(): P=mk0(); P.sty=None; return P
        PARTS[id]=mk; INFO[id]=dict(id=id,name=name,star=star,part='weapon',type='근접',family='근접',shape='한손 근접',form=shape,sockets=dict(mount_point=([0,0,0],[1,0,0],.35))); return f
    return d
q_=lambda p:[[CUP+a,b] for a,b in p]
def root(P,r=.10): P.cyl((CUP-.06,0,0),(CUP+.06,0,0),r,'dark',24); P.ring((0,0,0),CUP+.05,r*1.08,.03,'amber',.05,axis=X)
def arcpts(c,r,a0,a1,n): return [[c[0]+r*math.cos(math.radians(a0+(a1-a0)*i/n)),c[1]+r*math.sin(math.radians(a0+(a1-a0)*i/n))] for i in range(n+1)]
@one('mel-mace','철퇴',.5,'철퇴')
def mace0(P):
    """쇠 자루 끝에 두꺼운 날개판 여섯을 용접한 거친 철퇴"""
    with tool(P):
        root(P); tb(P,CUP,CUP+.72,.060,'metal'); [P.ring((0,0,0),CUP+x,.070,.028,'rubber',.05,axis=X) for x in(.16,.24,.32)]
        P.lathe((CUP+.62,0,0),X,ch([(.01,0),(.11,0),(.15,.06),(.15,.42),(.10,.50),(.01,.50)],.006),'metal',30); [P.ring((0,0,0),CUP+x,.160,.034,'amber',.10,axis=X) for x in(.66,1.02)]
        for i in range(6):
            with P.at(R(X,60*i)): f=q_([[.66,.13],[.74,.27],[.90,.33],[1.04,.25],[1.10,.13]]); P.prism(f,.075,(0,0,-.0375),X,Y,Z,'steel',.008); g=q_([[.74,.15],[.79,.24],[.90,.275],[.99,.22],[1.02,.15]]); [P.prism(g,.016,(0,0,s*.036),X,Y,(0,0,s),'paint',.003,taper=.004) for s in(1,-1)]
        P.lathe((CUP+1.10,0,0),X,[(.085,0),(.004,.17)],'steel',8,False); sd(P,lambda s,n:P.box((CUP+.46,0,s*.062),(.14,.035,.014),'cyan',.002))
    return (CUP+.9,0,0)
@one('mel-khopesh','케페시',1,'도검')
def khopesh(P):
    """곧은 밑동에서 낫처럼 크게 휘어 나간 넓은 칼"""
    o=[[.55,-.02],[.66,-.14],[.82,-.25],[1.02,-.30],[1.22,-.27],[1.38,-.17],[1.50,-.02],[1.56,.16]]; i=[[1.44,.10],[1.32,.02],[1.18,-.05],[1.02,-.07],[.86,-.03],[.74,.05],[.62,.09]]; m=[[.62,.0],[.74,-.08],[.88,-.17],[1.02,-.21],[1.18,-.19],[1.31,-.11],[1.42,.00],[1.47,.10]]
    with tool(P):
        root(P); bz(P,q_([[.02,-.09],[.58,-.05],[.66,.09],[.02,.09]]),.046,'metal',.008); bz(P,q_(o+m[::-1]),.026,'steel',.020); bz(P,q_(m+i),.036,'metal',.006)
        for a,b,c,d in zip(m,m[1:],i[::-1],i[::-1][1:]):
            k=.18; q=[[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k],[b[0]+(d[0]-b[0])*k,b[1]+(d[1]-b[1])*k],[d[0]+(b[0]-d[0])*k,d[1]+(b[1]-d[1])*k],[c[0]+(a[0]-c[0])*k,c[1]+(a[1]-c[1])*k]]; bz(P,q_(q),.046,'paint',.004)
        z=rimmed(P,q_([[.08,-.10],[.40,-.085],[.52,-.01],[.42,.09],[.08,.10]]),.044,'paint',.030,.018); hz(P,(CUP+.20,0),z,(1,0),.15,.10,4); sd(P,lambda s,n:P.box((CUP+.37,.0,s*(z+.002)),(.09,.030,.008),'cyan',.002)); bolts(P,q_([[.12,.07],[.12,-.07],[.40,.055]]),z,.014)
    return (CUP+1.0,-.2,0)
@one('mel-vikingaxe','바이킹 도끼',1.5,'도끼')
def vikingaxe(P):
    """아래로 길게 처진 반달 날과 뒤쪽 작은 망치"""
    with tool(P):
        root(P); tb(P,CUP,CUP+1.22,.062,'dark'); [P.ring((0,0,0),CUP+x,.074,.026,'metal',.05,axis=X) for x in(.14,.22,.30,.38)]
        ed=[[1.30,-.40],[1.20,-.55],[1.02,-.64],[.80,-.66],[.60,-.60],[.44,-.48]]; mi=[[1.23,-.36],[1.14,-.46],[1.00,-.53],[.82,-.55],[.66,-.50],[.52,-.40]]; inn=[[.70,-.30],[.80,-.18],[.82,-.05],[1.16,-.05],[1.18,-.20]]
        bz(P,q_(ed+mi[::-1]),.030,'steel',.024); bz(P,q_(mi+inn),.044,'metal',.008); z=rimmed(P,q_([[1.15,-.34],[1.06,-.42],[.92,-.46],[.78,-.45],[.68,-.39],[.80,-.30],[.90,-.16],[1.10,-.16]]),.042,'paint',.020,.016); slits(P,(CUP+.94,-.32),z,(1,0),.012,.12,3,.055); bolts(P,q_([[1.08,-.20],[.93,-.20]]),z,.014)
        bz(P,q_([[.80,-.10],[1.18,-.10],[1.18,.10],[.80,.10]]),.095,'metal',.012); z=rimmed(P,q_([[.83,-.075],[1.15,-.075],[1.15,.075],[.83,.075]]),.094,'paint2',.022,.016); sd(P,lambda s,n:P.box((CUP+.99,0,s*(z+.002)),(.16,.030,.008),'cyan',.002))
        bz(P,q_([[.86,.09],[1.12,.09],[1.10,.22],[.88,.22]]),.060,'metal',.008); bz(P,q_([[.83,.21],[1.15,.21],[1.15,.30],[.83,.30]]),.085,'amber',.010); P.lathe((CUP+1.20,0,0),X,[(.062,0),(.045,.05),(.004,.16)],'steel',12,False)
    return (CUP+.85,-.5,0)
@one('mel-katana','카타나',2,'도검')
def katana(P):
    """길고 가늘게 휜 외날, 둥근 손 보호판"""
    f=lambda x:-.075*math.sin(math.pi*min(1,(x-.18)/1.62)*.5)*0+.16*((x-.18)/1.62)**2; xs=np.linspace(.18,1.72,12); lo=[[x,f(x)-.085+.02*(x/1.72)] for x in xs]; mi=[[x,f(x)-.040] for x in xs]; hi=[[x,f(x)+.055-.012*(x/1.72)] for x in xs]; tip=[1.88,f(1.88)+.045]
    with tool(P):
        root(P,.085)
        for a,b,mt,t,tp in((lo,mi,'steel',.020,.016),(mi,hi,'metal',.030,.004)):
            for i in range(11): bz(P,q_([a[i],a[i+1],b[i+1],b[i]]),t,mt,tp)
        bz(P,q_([lo[-1],tip,hi[-1]]),.022,'steel',.014)
        for i in range(0,11,2): c=lambda j,k:[mi[j][0]+(hi[j][0]-mi[j][0])*k,mi[j][1]+(hi[j][1]-mi[j][1])*k]; e=min(i+2,11); g=.012; q=[c(i,.15),c(e,.15),c(e,.85),c(i,.85)]; q=[[q[0][0]+g,q[0][1]],[q[1][0]-g,q[1][1]],[q[2][0]-g,q[2][1]],[q[3][0]+g,q[3][1]]]; bz(P,q_(q),.036,'paint',.003)
        P.lathe((CUP+.13,0,0),X,ch([(.03,0),(.185,0),(.185,.040),(.03,.040)],.008),'amber',36); P.lathe((CUP+.120,0,0),X,ch([(.03,0),(.150,0),(.150,.060),(.03,.060)],.004),'metal',30)
        z=rimmed(P,q_([[.19,-.075],[.46,-.060],[.52,.02],[.44,.075],[.19,.075]]),.036,'paint2',.026,.014); sd(P,lambda s,n:P.box((CUP+.33,.005,s*(z+.002)),(.13,.026,.008),'cyan',.002)); 
        cyl2(P,(CUP+.20,.125,0),(CUP+.72,.125,0),.026,.5,Z,'metal')
    return (CUP+1.3,0,0)
@one('mel-muramasa','무라마사',2.5,'도검')
def muramasa(P):
    """물결 무늬 날이 달아오르는 넓은 칼, 등에 갈고리 두 개"""
    n=9; xs=np.linspace(.22,1.62,n*2+1); ed=[[x,-.20-(.045 if i%2 else 0)+.05*((x-.22)/1.4)] for i,x in enumerate(xs)]; up=[[1.86,-.02],[1.66,.085],[1.30,.10],[1.18,.20],[1.12,.10],[.84,.105],[.72,.21],[.66,.11],[.22,.11]]
    with tool(P):
        root(P); core=[[x,-.105] for x in(.22,.7,1.2,1.62)]
        bz(P,q_([[.20,-.12],[1.64,-.10],[1.86,-.02],[1.66,.085],[.20,.10]]),.040,'dark',.010); bz(P,q_([[1.12,.08],[1.30,.08],[1.18,.24]]),.026,'steel',.010); bz(P,q_([[.66,.08],[.84,.08],[.72,.25]]),.026,'steel',.010)
        for a,b in((.52,.86),(.89,1.23),(1.26,1.58)): z=rimmed(P,q_([[a,-.070],[b-.04,-.066],[b,.0],[b-.03,.070],[a,.072],[a+.035,.0]]),.038,'paint',.020,.013); slits(P,(CUP+(a+b)/2,0),z,(1,0),.012,.07,2,.05,20)
        bz(P,q_([[.02,-.16],[.42,-.16],[.52,-.02],[.42,.15],[.02,.15]]),.070,'metal',.012); z=rimmed(P,q_([[.06,-.13],[.40,-.13],[.48,-.02],[.40,.12],[.06,.12]]),.068,'paint2',.032,.020); hz(P,(CUP+.20,0),z,(1,0),.16,.16,4); bolts(P,q_([[.38,-.09],[.38,.08]]),z,.016); sd(P,lambda s,n:P.box((CUP+.36,0,s*(z+.002)),(.045,.09,.008),'cyan',.002))
        with P.on('heat_edge',(CUP+.6,-.12,0),'mace'): 
            for i in range(0,len(ed)-1): bz(P,q_([ed[i],ed[i+1],[ed[i+1][0],-.112],[ed[i][0],-.112]]),.026,'fire',.020)
            bz(P,q_([ed[-1],[1.86,-.02],[1.62,-.10]]),.024,'fire',.018)
    return (CUP+1.2,-.1,0)
def halberd(P):
    """3성 할버드: 끝 창, 두 겹 반달 날, 뒤 송곳 망치"""
    sh=T2.shaft; sh(P,-1.05,2.35,.080,'dark'); sh(P,1.95,2.45,.092,'metal'); T2.longshaft(P,1.00,1.95,.080,.112,'amber')
    for a,b in((-.22,.22),(.36,.74)): T2.wrap(P,a,b,.090,7)
    for x in(-.30,.28,.80): T2.clampring(P,x-.045,x+.045,.115)
    T2.loft(P,T2.Draw(1,0,0,(0,0),False),[(1.32,.002,.002),(1.24,.07,.07),(1.05,.10,.10)],'steel') if 0 else P.lathe((-1.05,0,0),(-1,0,0),[(.10,0),(.115,.05),(.09,.12),(.004,.34)],'steel',8,False)
    T2.clampring(P,-1.02,-.90,.125); T2.dgrip(P,[(.30,.09),(.36,.24),(.70,.24),(.78,.09)],'amber')
    P.hull([(x,s*y,0) for x,y in((2.62,.12),(2.75,.17),(3.30,.004)) for s in(1,-1)]+[(x,0,s*z) for x,z in((2.62,.06),(2.78,.07)) for s in(1,-1)],'steel',.004); T2.clampring(P,2.46,2.60,.120)
    ed=[[2.66,-.62],[2.48,-.78],[2.24,-.86],[1.98,-.84],[1.74,-.72],[1.58,-.54]]; mi=[[2.56,-.58],[2.42,-.68],[2.23,-.74],[2.02,-.72],[1.82,-.63],[1.68,-.49]]; inn=[[1.90,-.38],[1.98,-.22],[1.98,-.08],[2.36,-.08],[2.38,-.26]]
    bz(P,T2.serrate(ed,10,.045,(2.15,-.3))+mi[::-1],.034,'steel',.022); bz(P,mi+inn,.050,'metal',.008); z=rimmed(P,[[2.46,-.54],[2.36,-.61],[2.20,-.655],[2.04,-.64],[1.88,-.56],[1.98,-.42],[2.06,-.24],[2.28,-.24]],.048,'paint',.026,.020); hz(P,(2.16,-.50),z,(1,0),.26,.10,5); bolts(P,[(2.30,-.30),(2.08,-.30)],z,.018)
    bz(P,[[1.92,-.13],[2.42,-.13],[2.42,.13],[1.92,.13]],.125,'metal',.012); z=rimmed(P,[[1.96,-.10],[2.38,-.10],[2.38,.10],[1.96,.10]],.122,'paint',.036,.020); sd(P,lambda s,n:P.box((2.17,0,s*(z+.002)),(.22,.045,.010),'cyan',.002)); bolts(P,[(2.0,.07),(2.0,-.07),(2.34,.07),(2.34,-.07)],z,.016)
    bz(P,[[2.0,.12],[2.34,.12],[2.30,.32],[2.04,.32]],.075,'metal',.010); bz(P,[[1.98,.30],[2.36,.30],[2.36,.40],[1.98,.40]],.105,'amber',.012); P.hull([(2.17+a,.40,b) for a in(.11,-.11) for b in(.07,-.07)]+[(2.12,.74,0)],'steel',.004)
    for s in(1,-1): cyl2(P,(1.62,.115*s,0),(1.98,.115*s,0),.034,.5,Z,'metal')
def hal(id,name,star):
    H.part(id,name,2.0,'무기','근접')(halberd); PARTS[id]=ext.PARTS[id]; INFO[id]=dict(id=id,name=name,star=star,part='weapon',type='근접',family='근접',shape='양손 근접',form='할버드',grips=dict(grip_R=[0,0,0],grip_L=[.54,0,0]),sockets=dict(mount_point=([0,0,0],[1,0,0],.35)))
hal('mel-halberd','할버드',3)
# ================= 방패 =================
import w3 as W3
from w3 import L,slab,rect,plate,bar,S0,S1,D,S_
def ring_(P,OC,d,w=.085,t=.16,gold=True,step=.24):
    """두꺼운 테 + 금색 띠 + 볼트"""
    c=np.mean(np.array(OC),0)
    for i in range(len(OC)):
        a,b=L(*OC[i],d),L(*OC[(i+1)%len(OC)],d); e=unit(b-a); n=np.linalg.norm(b-a); P.beam(a-e*.02,b+e*.02,w,t,'metal',.014,up=D)
        if gold: P.beam(a+D*(t*.52),b+D*(t*.52),w*.40,.020,'amber',.003,up=D)
        for j in range(max(1,int(n/step))): m=a+(b-a)*((j+.5)/max(1,int(n/step))); P.bolt(m+D*(t*.5)+unit(np.cross(D,e))*w*.32,D,.018)
def back(P,s0=-.62,s1=-.12,ys=((-.55,1.05),(-.20,.98),(-.45,-.10)),latch=True):
    with P.on('fix_back',(0,0,0),'shield'):
        slab(P,rect(s0,s1,.14,.62,.06),.47,.57,'metal',.015)
        for y in(.02,.76): P.cyl(L(s0-.04,y,.45),L(s1+.04,y,.45),.034,'dark'); [P.box(L(s,y,.51),(.07,.08,.14),'metal',.01,(S_,V(Y),D)) for s in(s0-.04,s1+.04)]
        for s,y in ys: a=V(.10,.12 if y>0 else -.02,.16); b=L(s,y,.58); m=a+(b-a)*.55; d=unit(b-a); P.cyl(a,m,.050,'dark'); P.cyl(m,b,.030,'steel'); P.ring(m,-.02,.056,.036,'brass',axis=d); P.disc(b-d*.03,d,.068,.045,'metal')
    P.flange(r=.175,h=.05); P.lathe((0,0,.05),Z,ch([(.05,0),(.150,0),(.150,.06),(.05,.06)],.004),'dark',36); P.hull([(x,y,z) for x in(-.09,.13) for y in(-.09,.15) for z in(.08,.20)],'metal',.014)
    if latch:
        for i,y in enumerate((.12,.66,1.20)):
            with P.on('fix_wall',(.6,.6,.6),'shield'): slab(P,rect(S1-.36,S1-.17,y-.098,y+.098,.02),.735,.848,'metal',.012)
            with P.on('latch_%d'%i,tuple(L(S1-.17,y,.79)),'shield'): slab(P,rect(S1-.17,S1+.26,y+.006,y+.095,.012),.742,.838,'steel',.010); slab(P,rect(S1+.17,S1+.26,y+.006,y+.095,.012),.732,.848,'brass',.006); P.cyl(L(S1-.155,y+.008,.79),L(S1-.155,y+.093,.79),.050,'dark')
def Sh(id,star,w,h):
    def d(f):
        def mk():
            P=P2(id,id,2.5,'x'); P.sty=None; P.sock={}
            with P.on('shield',(0,0,0)): pass
            f(P); back(P); P.order=[n for n in P.order if P.nodes[n]['v'] or any(m['parent']==n for m in P.nodes.values()) or n=='base']; P.nodes={n:P.nodes[n] for n in P.order}; return P
        PARTS[id]=mk; INFO[id]=dict(id=id,name='방패',star=star,part='weapon',type='방패',family='방패',sockets=dict(mount_point=([0,0,0],[1,0,0],.35),guard=([-.688,.67,.66],[-.309,0,.951],None,dict(폭=w,높이=h)))); return f
    return d
def wall(P): return P.on('fix_wall',(.6,.6,.6),'shield')
def pp(P,nm,poly,d,t=.055):
    c=np.mean(np.array(poly),0)
    with P.on(nm,tuple(L(c[0],c[1],d)),'shield'): plate(P,poly,d,t)
def feet(P,ss,y,d=.80):
    with P.on('anchor',tuple(L(-.45,y+.05,d)),'shield'):
        for s in ss: slab(P,rect(s-.07,s+.07,y-.0,y+.09,.015),.68,.82,'metal',.010); a=L(s,y+.04,.81); b=L(s,y-.04,.91); e=unit(b-a); P.lathe(a,e,ch([(.01,0),(.044,0),(.044,.03),(.004,.13)],.003),'steel',8)
@Sh('shd-hatch',.5,1.4,1.72)
def hatch(P):
    """용접한 철판 한 장에 엑스자 보강대와 손잡이 바퀴"""
    O=[(S0+.14,-.16),(S1-.06,-.16),(S1,-.08),(S1,1.40),(S1-.10,1.52),(S0+.14,1.52),(S0,1.38),(S0,-.02)]; m=(S0+S1)/2
    with wall(P):
        slab(P,O,.58,.68,'dark',.015); slab(P,[(x+(m-x)*.06,y+(.68-y)*.05) for x,y in O],.68,.715,'paint',.006); ring_(P,O,.68,.085,.13,gold=False)
        for a,b in(((S0+.14,-.02),(S1-.12,1.38)),((S0+.14,1.38),(S1-.12,-.02))): P.beam(L(*a,.745),L(*b,.745),.105,.055,'metal',.008,up=D); P.beam(L(*a,.776),L(*b,.776),.036,.012,'amber',.002,up=D)
        P.lathe(L(m,.68,.76),D,ch([(.03,0),(.20,0),(.20,.05),(.03,.05)],.006),'metal',34); P.lathe(L(m,.68,.86),D,ch([(.135,0),(.165,0),(.165,.03),(.135,.03)],.005),'steel',34); [P.beam(L(m,.68,.875),L(m+.15*math.cos(a),.68+.15*math.sin(a),.875),.028,.022,'steel',.003,up=D) for a in(0.5,2.6,4.7)]; P.cyl(L(m,.68,.80),L(m,.68,.89),.04,'metal',16)
    for i,p in enumerate(([(m-.30,1.08),(m+.30,1.08),(m+.14,.95),(m-.14,.95)],[(m-.30,.28),(m-.14,.41),(m+.14,.41),(m+.30,.28)])): pp(P,'armor_%s'%('hi','lo')[i],p if i else p[::-1],.715,.05)
    for i,s in enumerate((S0+.23,S1-.22)): pp(P,'armor_%s2'%('hi','lo')[i],[(s-.10,.50),(s+.10,.50),(s+.10,.86),(s-.10,.86)],.715,.05); 
    with wall(P): bar(P,m,1.28,.30,.730)
    feet(P,(S0+.32,S1-.26),-.20)
@Sh('shd-blade',1,1.4,1.80)
def blade(P):
    """굴착기 삽날처럼 위아래가 앞으로 말린 판, 아래에 흙 파는 이빨"""
    rows=[(-.24,.92),(-.04,.78),(.26,.69),(.66,.66),(1.06,.69),(1.36,.78),(1.56,.92)]; m=(S0+S1)/2
    with wall(P):
        for (y0,d0),(y1,d1) in zip(rows,rows[1:]): P.hull([L(s,y,d-t) for s in(S0,S1) for y,d in((y0,d0),(y1,d1)) for t in(0,.075)],'metal',.008)
        for s in(S0+.03,S1-.03,): 
            for (y0,d0),(y1,d1) in zip(rows,rows[1:]): P.beam(L(s,y0,d0+.02),L(s,y1,d1+.02),.075,.07,'amber',.006,up=unit(np.cross(L(0,y1,d1)-L(0,y0,d0),S_)))
        for s in np.linspace(S0+.13,S1-.13,6): P.hull([L(s+a,y,d) for a in(-.075,.075) for y,d in((-.22,.86),(-.22,.96),(-.12,.86))]+[L(s+a,-.34,1.0) for a in(-.045,.045)],'steel',.006)
        P.beam(L(S0,1.56,.92),L(S1,1.56,.92),.07,.07,'metal',.01,up=D)
    for i,(y0,d0,y1,d1) in enumerate(((.02,.76,.30,.690),(.36,.685,.94,.685),(1.00,.690,1.32,.77))):
        for j,(a,b) in enumerate(((S0+.10,m-.02),(m+.02,S1-.40 if 0 else S1-.10))):
            n=unit(np.cross(S_,L(0,y1,d1)-L(0,y0,d0))); n=n if n@D>0 else -n; c=(L((a+b)/2,y0,d0)+L((a+b)/2,y1,d1))/2; w=(b-a)/2; h=np.linalg.norm(L(0,y1,d1)-L(0,y0,d0))/2; 
            with P.on('armor_p%d%d'%(i,j),tuple(c),'shield'): tile(P,c,n,Y,cutcorners([[-w,-h],[w,-h],[w,h],[-w,h]],.05),.052,deco=('hazard',) if i==1 and j==0 else ('slits',) if i==1 else (),bolt=.016,gold=True)
    with wall(P): bar(P,m,1.10,.26,.835)
@Sh('shd-riot',1.5,1.4,1.95)
def riot(P):
    """위가 넓고 아래로 좁아지는 진압 방패, 가로로 긴 관측창"""
    O=[(S0+.34,-.28),(S1-.22,-.28),(S1,.10),(S1,1.52),(S1-.14,1.66),(S0+.14,1.66),(S0,1.52),(S0,.42)]; m=(S0+S1)/2
    with wall(P):
        slab(P,O,.57,.69,'dark',.018); slab(P,[(x+(m-x)*.055,y+(.68-y)*.04) for x,y in O],.69,.725,'paint',.006); ring_(P,O,.69,.090,.17)
        slab(P,rect(m-.54,m+.50,1.24,1.50,.05),.72,.80,'metal',.012); slab(P,rect(m-.47,m+.43,1.30,1.44,.03),.80,.812,'dark',.002); W3.hazard.__defaults__
    with P.on('glow_fix_wall',(0,0,0),'fix_wall'): slab(P,rect(m-.40,m+.36,1.345,1.395,.015),.812,.820,'cyan',.001)
    pp(P,'armor_hi',[(S0+.10,.70),(m-.02,.70),(m-.02,1.17),(S0+.10,1.17)],.725); pp(P,'armor_hi2',[(m+.02,.70),(S1-.09,.70),(S1-.09,1.17),(m+.02,1.17)],.725)
    pp(P,'armor_lo',[(S0+.42,-.18),(S1-.28,-.18),(S1-.10,.14),(S1-.10,.30),(S0+.16,.30),(S0+.16,.24)],.725); pp(P,'armor_lo2',[(S0+.10,.36),(S1-.09,.36),(S1-.09,.64),(S0+.10,.64)],.725,.07)
    with wall(P): bar(P,m-.02,.50,.44,.800)
    feet(P,(S0+.50,S1-.36),-.32)
@Sh('shd-fold',2.5,1.4,2.05)
def fold(P):
    """가운데 등줄기에서 뒤로 꺾인 두 쪽 경사판, 옆 덧날개"""
    m=(S0+S1)/2; k=lambda s:.90-.26*abs(s-m)/.70
    def half(P,s0,s1,e): return [(s0,-.30),(s0,1.70),(s1-e*.16,1.62),(s1,1.44),(s1,-.04),(s1-e*.18,-.24)]
    with wall(P):
        for e in(1,-1):
            s1=S1 if e>0 else S0; q=half(P,m,s1,e); P.hull([L(s,y,k(s)-t) for s,y in q for t in(.0,.11)],'dark',.012)
            o=[L(s,y,k(s)) for s,y in q]; n=unit(np.cross(o[1]-o[0],o[3]-o[0])); n=n if n@D>0 else -n
            for a,b in zip(o[1:],o[2:]+o[:1]): u=unit(b-a); P.beam(a-u*.02,b+u*.02,.085,.17,'metal',.014,up=n); P.beam(a+n*.09,b+n*.09,.034,.020,'amber',.003,up=n)
        P.beam(L(m,-.34,.93),L(m,1.76,.93),.15,.14,'metal',.02,up=D); P.beam(L(m,-.28,1.006),L(m,1.70,1.006),.050,.016,'amber',.003,up=D); [P.bolt(L(m,y,1.012),D,.026) for y in np.linspace(-.1,1.5,6)]
    for e in(1,-1):
        s1=S1 if e>0 else S0; a=L(m,.7,k(m)); b=L(s1,.7,k(s1)); u=unit(b-a); n=unit(np.cross(Y,u)); n=n if n@D>0 else -n; W_=np.linalg.norm(b-a)
        for i,(y0,y1) in enumerate(((-.14,.42),(.47,1.03),(1.08,1.50))):
            c=(a+b)/2+V(0,(y0+y1)/2-.7,0)+u*.035; w=W_/2-.115; h=(y1-y0)/2
            with P.on('armor_%s%d'%('R' if e>0 else 'L',i),tuple(c),'shield'):
                tile(P,c+n*.012,n,Y,cutcorners([[-w,-h],[w,-h],[w,h],[-w,h]],.07),.060,deco=(('slits',),('hatch',),())[i],bolt=.016,gold=True)
                if i==2: glow(P,c+n*.135,u,Y,n,.24,.050)
    feet(P,(S0+.34,S1-.28),-.30)
@Sh('shd-ridge',3,1.45,2.15)
def ridge(P):
    """아래가 뾰족한 방패꼴 두 겹, 가운데 돌출 충각과 모서리 갈고리"""
    m=(S0+S1)/2; O=[(m,-.42),(S1-.10,.10),(S1,.40),(S1,1.50),(S1-.16,1.70),(m+.20,1.62),(m,1.74),(m-.20,1.62),(S0+.16,1.70),(S0,1.50),(S0,.40),(S0+.10,.10)]
    H_=[(m,-.30),(S1-.10,.16)]
    with wall(P):
        P.hull([L(x,y,d) for x,y in[O[i] for i in(0,1,2,3,4,8,9,10,11)] for d in(.56,.69)],'dark',.016); slab(P,[(x+(m-x)*.06,y+(.70-y)*.045) for x,y in[O[i] for i in(0,1,2,3,4,8,9,10,11)]],.69,.725,'paint',.006); ring_(P,O,.69,.095,.18)
        for e in(1,-1): x=m+e*.70; P.hull([L(x+e*a,y,d) for a,y,d in((-.10,1.62,.62),(-.10,1.62,.82),(.03,1.44,.62),(.03,1.44,.82),(.10,1.84,.72))],'steel',.006)
    ins=[(m,-.16),(S1-.24,.24),(S1-.18,.46),(S1-.18,1.36),(S1-.28,1.50),(S0+.28,1.50),(S0+.18,1.36),(S0+.18,.46),(S0+.24,.24)]
    pp(P,'armor_hi',[(m-.03,.72),(m-.03,1.50),(S0+.24,1.50),(S0+.13,1.36),(S0+.13,.72)],.725,.07); pp(P,'armor_hi2',[(m+.03,.72),(S1-.13,.72),(S1-.13,1.36),(S1-.24,1.50),(m+.03,1.50)],.725,.07)
    pp(P,'armor_lo',[(m-.03,-.22),(m-.03,.66),(S0+.13,.66),(S0+.13,.44),(S0+.22,.18)],.725,.07); pp(P,'armor_lo2',[(m+.03,-.22),(S1-.22,.18),(S1-.13,.44),(S1-.13,.66),(m+.03,.66)],.725,.07)
    c=L(m,.70,.80)
    with P.on('armor_boss',tuple(c),'shield'):
        A(P,[L(m+x,.70+y,d) for x,y,d in((-.19,0,.78),(.19,0,.78),(0,-.34,.78),(0,.34,.78),(-.09,0,1.0),(.09,0,1.0),(0,-.17,1.0),(0,.17,1.0))],core='metal',skip=lambda n:n@D<-.5,overlay=0,deco=lambda *a:[]); P.lathe(L(m,.70,1.0),D,[(.055,0),(.004,.15)],'steel',8,False)
    with wall(P): [bar(P,m+e*.36,1.10,.26,.835) for e in(1,-1)]
    feet(P,(S0+.36,S1-.30),-.10)
