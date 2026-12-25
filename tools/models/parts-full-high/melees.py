"""높은 등급 근접 9종. 한손은 체험판 근접과 같은 팔(onehand.py: shoulder > elbow > mace)을, 양손은 같은 손 자리(grip_R 원점, grip_L 앞 .54)를 씀.
파일 이름에 halberd·bardiche·lance·axe 가 들어가면 게임의 동작(two-hand.js, mace-arm.js)이 그대로 붙음"""
from guns import *
from heads import arcfin
_k=(dict(kit.SPEC),dict(kit.SCR)); import onehand as O1; kit.SPEC.clear(); kit.SPEC.update(_k[0]); kit.SCR.clear(); kit.SCR.update(_k[1])   # onehand.py 는 색을 바꾸므로 되돌림
M=O1.M; CUP=O1.CUP; YY=V(0,1,0)
def hone(id,name,star,desc,sig,kind):
    def d(f):
        def g(P):
            K=O1.K
            with P.at(S(K,K,K)):
                with P.at(S(1/K,1/K,1/K)): P.flange()
                fl=P.flange; P.flange=lambda *a,**k:None; M.mount4(P); P.flange=fl
                with P.on('shoulder',tuple(M.S0)):
                    M.shoulder(P); M.upper(P)
                    with P.on('armor_cover',tuple(M.S0),'shoulder'): O1.shoulder_cover(P)
                    with P.on('elbow',tuple(M.E0),'shoulder'):
                        M.elbow(P)
                        with P.at(T(*M.E0),R(Z,M.A0)):
                            O1.cup(P)
                            with P.on('mace',(CUP,0,0),'elbow'): tip=f(P)
                            P.muzzle(tip)
        g.__doc__=desc; return hpart(id,name,'weapon','근접',star,family='근접',shape='melee1',kind=kind,sig=sig)(g)
    return d
XY=lambda P,c,u,v,poly,t,trim='amber',line=None,**k: fin(P,c,u,v,poly,t,trim,line,**k)
def bladeL(P,o,L,w,t,tip=.30,mat='steel',node=None,back_=.42,e=(1,0,0),up=(0,1,0)):
    """곧은 날: 어두운 심 + 갈린 날면 + 칠한 등. o 밑동, 날끝 +e, 날은 -up 쪽"""
    o,e,u=V(o),unit(e),unit(up); n=np.cross(e,u)
    pt=lambda x,y,z:o+e*x+u*y+n*z
    P.hull([pt(x,y,z) for x,y,z in((0,-w,0),(L*(1-tip),-w,0),(L,-w*.05,0),(0,-w*.35,t/2),(0,-w*.35,-t/2),(L*(1-tip*.9),-w*.35,t/2),(L*(1-tip*.9),-w*.35,-t/2),(0,w*back_,t/2),(0,w*back_,-t/2),(L*(1-tip*.7),w*back_,t/2),(L*(1-tip*.7),w*back_,-t/2),(L*.96,w*.10,0))],mat,.003)
    q=[(L*.03,-w*.22),(L*(1-tip*1.0),-w*.22),(L*(1-tip*.8),w*back_*.85),(L*.03,w*back_*.85)]
    for s in(1,-1): P.prism(ccw(np.array([(a,b*s) for a,b in q])),.012,o+n*s*t/2,e,u*s,n*s,'amber',0); P.prism(inset2(ccw(np.array([(a,b*s) for a,b in q])),.012),.020,o+n*s*t/2,e,u*s,n*s,'paint',0,taper=.006)
    return n
def edge(P,pts,t=.02,node='heat_edge',par='mace',mat='cyan'):
    """빛나는 날 줄(게임이 켜고 끄는 heat_edge)"""
    with P.on(node,tuple(pts[0]),par):
        for a,b in zip(pts,pts[1:]): P.beam(a,b,t,t*1.4,mat,0,up=Z)
@hone('melee-spear-jangpal','장팔사모',3.5,'장팔사모(한손창): 물결처럼 굽은 창날과 짧은 신축 봉','#dfe8ff','찌르기')
def _(P):
    P.cyl((CUP-.06,0,0),(1.62,0,0),.070,'dark',22); P.lathe((.76,0,0),X,ch([(.05,0),(.115,0),(.115,.30),(.09,.36),(.05,.36)],.005),'metal',26)
    with P.on('armor_collar',(.9,0,0),'mace'):
        for s in(1,-1): tile(P,(.94,0,s*.112),(0,0,s),Y,[[-.15,-.075],[.12,-.075],[.17,0],[.12,.075],[-.15,.075]],.028,deco=('hazard',),flip=s<0)
    for x in(1.20,1.36,1.52): P.ring((0,0,0),x,.082,.024,'amber',.05,axis=X)
    for i,(x,y,l,w) in enumerate(((1.58,.0,.34,.155),(1.80,-.055,.32,.135),(2.00,.045,.36,.110))): P.hull([(x+a,y+b*(1 if i%2 else -1),z) for a,b,z in((0,-w*.6,0),(l*.45,-w,0),(l,-.02,0),(l*.5,w*.75,0),(0,w*.6,0),(.04,0,.045),(l*.75,0,.022),(.04,0,-.045),(l*.75,0,-.022))],'steel',.003)
    for s in(1,-1): XY(P,(1.56,s*.06,0),nz(-.6,s*1.,0),nz(1,s*.6,0),[(-.02,-.05),(.18,-.03),(.26,.02),(.10,.06),(-.02,.05)],.05)
    edge(P,[V(1.64,.0,.050),V(1.86,-.045,.040),V(2.06,.03,.034),V(2.26,.05,.020)],.018)
    return (2.36,.03,0)
@hone('melee-axe-parashu','파라슈',4.0,'파라슈(도끼): 달처럼 크게 벌어진 도끼날과 뒤쪽 짧은 망치 머리','#ffb45a','베기')
def _(P):
    P.cyl((CUP-.06,0,0),(1.95,0,0),.068,'dark',22)
    for x in(.80,.95,1.10): P.ring((0,0,0),x,.080,.026,'amber',.05,axis=X)
    P.hull([(x,y,z) for x,y in((1.36,-.16),(1.36,.18),(1.86,-.16),(1.86,.18)) for z in(-.115,.115)],'metal',.016)
    with P.on('armor_head',(1.6,0,0),'mace'):
        for s in(1,-1): tile(P,(1.61,.01,s*.112),(0,0,s),Y,[[-.20,-.13],[.20,-.13],[.23,0],[.20,.14],[-.20,.14],[-.23,0]],.036,deco=('hatch',),flip=s<0)
    pts=[(math.cos(math.radians(a))*.52,math.sin(math.radians(a))*.52) for a in range(-152,-27,14)]; c=V(1.61,.02,0)
    out=[c+V(x*1.06,y,0) for x,y in pts]; inn=[c+V(x*.72,y*.74,0) for x,y in pts]
    for i in range(len(pts)-1): P.hull([out[i],out[i+1]]+[q+V(0,0,z) for q in(inn[i],inn[i+1]) for z in(-.045,.045)],'steel',.0)
    ii=[c+V(x*.60,y*.62,0) for x,y in pts]
    for i in range(len(pts)-1): P.hull([q+V(0,0,z) for q in(inn[i],inn[i+1],ii[i],ii[i+1]) for z in(-.055,.055)],'amber' if i in(0,len(pts)-2) else 'paint',.004)
    P.hull([(x,y,z) for x,y in((1.40,-.14),(1.82,-.14),(1.48,-.36),(1.74,-.36)) for z in(-.050,.050)],'paint2',.01)
    P.hull([(x,y,z) for x,y in((1.46,.17),(1.76,.17),(1.46,.34),(1.76,.34)) for z in(-.13,.13)],'steel',.02); P.box((1.61,.36,0),(.24,.05,.22),'metal',.01); P.ring((1.61,0,0),.20,.16,.03,'amber',.10,axis=Y)
    edge(P,[c+V(x*.865,y*.875,.034) for x,y in pts],.016); edge(P,[c+V(x*.865,y*.875,-.034) for x,y in pts],.016)
    P.lathe((1.86,.01,0),X,ch([(.01,0),(.07,0),(.05,.05),(.006,.28)],.003),'steel',16); return (1.62,-.50,0)
@hone('melee-sword-asura','아수라',4.5,'아수라(베기): 한 손잡이에서 부채처럼 갈라진 세 칼날','#ff8aa0','베기')
def _(P):
    P.lathe((CUP-.04,0,0),X,ch([(.05,0),(.13,0),(.16,.10),(.16,.22),(.05,.22)],.005),'metal',28); P.hull([(x,y,z) for x,y in((.84,-.20),(.84,.20),(1.10,-.27),(1.10,.27),(1.18,0)) for z in(-.10,.10)],'metal',.016)
    with P.on('armor_guard',(1.,0,0),'mace'):
        for s in(1,-1): tile(P,(.98,0,s*.098),(0,0,s),Y,[[-.13,-.15],[.08,-.20],[.17,0],[.08,.20],[-.13,.15]],.036,deco=('vent_s',),flip=s<0)
    for a,y,L,w in((-22,-.18,1.02,.125),(0,.0,1.22,.140),(20,.19,.92,.115)):
        e=nz(math.cos(math.radians(a)),math.sin(math.radians(a)),0); u=np.cross(Z,e); bladeL(P,(1.06,y,0),L,w,.060,.30,e=e,up=u); o=V(1.06,y,0); edge(P,[o+e*L*t-u*w*.80+Z*.0 for t in(.06,.70)]+[o+e*L*.93-u*w*.24],.022); P.cyl(o-Z*.07,o+Z*.07,.060,'amber',18)
    return (2.28,0,0)
@hone('melee-mace-mjolnir','묠니르',4.5,'묠니르(둔기): 한쪽이 더 무거운 짧은 자루 쇠망치, 머리 속에서 새는 번개 빛','#9fd8ff','둔기')
def _(P):
    P.cyl((CUP-.06,0,0),(1.50,0,0),.080,'dark',22)
    for x in(.80,.93,1.06): P.ring((0,0,0),x,.094,.030,'amber' if x!=.93 else 'steel',.05,axis=X)
    c=V(1.66,-.05,0); P.hull([c+V(a*x,y,b*z) for a in(1,-1) for b in(1,-1) for x,y,z in((.20,-.30,.20),(.20,.34,.20),(.17,-.36,.17),(.17,.40,.17))],'metal',.012)
    for y0,y1,r in((-.52,-.30,.29),(.34,.48,.25)):
        P.hull([c+V(a*x,y,b*z) for a in(1,-1) for b in(1,-1) for y in(y0,y1) for x,z in((r,r*.62),(r*.62,r))],'steel',.016); P.hull([c+V(a*x,y,b*z) for a in(1,-1) for b in(1,-1) for y in((y0+y1)/2-.018,(y0+y1)/2+.018) for x,z in((r*1.05,r*.65),(r*.65,r*1.05))],'amber',.006)
    P.hull([c+V(a*x,-.56,b*z) for a in(1,-1) for b in(1,-1) for x,z in((.20,.12),(.12,.20))]+[c+V(a*x,-.50,b*z) for a in(1,-1) for b in(1,-1) for x,z in((.26,.16),(.16,.26))],'metal',.01)
    with P.on('armor_head',tuple(c),'mace'):
        for s in(1,-1): tile(P,c+V(0,.02,s*.198),(0,0,s),Y,[[-.17,-.24],[.17,-.24],[.17,.24],[-.17,.24]],.040,deco=(),line=((0,-.15),(0,.15),.030),flip=s<0)
        tile(P,c+V(.198,.02,0),X,Y,[[-.15,-.23],[.15,-.23],[.15,.23],[-.15,.23]],.040,deco=('hatch',))
    for z in(.13,-.13): P.hose([(1.10,.06,z*.6),(1.22,.24,z),(1.38,.28,z),(1.47,.16,z)],.020,'copper')
    for s in(1,-1): P.beam((1.20,.0,s*.06),(1.46,.10,s*.13),.05,.05,'metal',.006)
    return (1.70,-.62,0)
@hone('melee-sword-excalibur','엑스칼리버',5.0,'엑스칼리버(베기): 빛이 흐르는 갈라진 틈을 가운데 둔 폭 넓은 두 날 큰 칼, 위아래가 다른 날밑','#fff0b0','베기')
def _(P):
    P.lathe((CUP-.04,0,0),X,ch([(.05,0),(.13,0),(.17,.08),(.17,.20),(.05,.20)],.005),'metal',28); P.hull([(x,y,z) for x,y in((.82,-.17),(.82,.17),(1.12,-.20),(1.12,.20)) for z in(-.105,.105)],'metal',.014)
    with P.on('armor_guard',(1.,0,0),'mace'):
        for s in(1,-1): tile(P,(.98,0,s*.102),(0,0,s),Y,ngon(8,.155,math.pi/8),.036,flip=s<0,line=((-.06,0),(.06,0),.03))
        XY(P,(1.02,.16,0),nz(.28,1,0),nz(-1,.28,0),[(-.04,-.08),(.24,-.075),(.36,-.01),(.24,.055),(-.04,.08)],.085,line=((.02,0),(.23,0)),lw=.022); XY(P,(1.02,-.16,0),nz(.35,-1,0),nz(1,.35,0),[(-.04,-.08),(.16,-.065),(.26,.0),(.14,.06),(-.04,.08)],.085)
    L=1.42
    for s in(1,-1):
        P.hull([(1.10+x,s*y,z) for x,y,z in((0,.030,.038),(0,.030,-.038),(0,.130,.038),(0,.130,-.038),(0,.205,0),(L*.70,.030,.036),(L*.70,.030,-.036),(L*.68,.105,.034),(L*.68,.105,-.034),(L*.66,.190,0),(L*.90,.030,.02),(L*.90,.030,-.02),(L*(1. if s>0 else .955),.026,0))],'steel',.003)
        for k in(1,-1):
            q=ccw(np.array([(.05,.045*s*k),(L*.64,.045*s*k),(L*.60,.112*s*k),(.05,.122*s*k)])); P.prism(q,.008,(1.10,0,k*.037),X,Y*k,Z*k,'amber',0); P.prism(inset2(q,.011),.016,(1.10,0,k*.037),X,Y*k,Z*k,'paint',0,taper=.005)
    edge(P,[V(1.12,0,0),V(1.10+L*.90,0,0)],.034); 
    for x in(.30,.58,.86): P.box((1.10+x,0,0),(.05,.10,.085),'metal',.005)
    return (1.10+L,0,0)
def two(id,name,star,desc,sig,kind,x0=-.62,x1=2.75,r=.060):
    def d(f):
        def g(P):
            P.cyl((x0,0,0),(x1,0,0),r,'dark',20)
            for a in(-.18,.18,.36,.72): P.ring((0,0,0),a,r*1.32,.034,'amber' if a in(-.18,.72) else 'steel',r*.8,axis=X)
            for a,b in((-.12,.12),(.42,.68)):
                for q in np.arange(a,b,.036): P.ring((0,0,0),q,r*1.10,.020,'rubber',r*.8,axis=X)
            for q in np.arange(1.0,x1-.45,.42): P.lathe((q,0,0),X,ch([(r*.8,0),(r*1.22,0),(r*1.22,.16),(r*.8,.16)],.004),'metal',20); P.box((q+.08,0,r*1.2),(.09,.020,.012),'cyan',0); P.box((q+.08,0,-r*1.2),(.09,.020,.012),'cyan',0)
            with P.on('grip_R',(0,0,0)): P.ring((0,0,0),-.02,r*1.12,.02,'steel',r*.8,axis=X)
            with P.on('grip_L',(.54,0,0)): P.ring((0,0,0),.53,r*1.12,.02,'steel',r*.8,axis=X)
            f(P)
        g.__doc__=desc; return hpart(id,name,'weapon','근접',star,family='근접',shape='melee2',kind=kind,sig=sig)(g)
    return d
def butt(P,x,kind='spike',r=.10):
    P.lathe((x,0,0),V(-1,0,0),ch([(.03,0),(r,0),(r,.08),(r*.75,.13),(.012,.30 if kind=='spike' else .15),(.01,.30 if kind=='spike' else .15)],.004),'steel',18); P.ring((0,0,0),x,.105,.035,'amber',.05,axis=X)
def moonblade(P,c,r,a0,a1,w,t=.05,k=9,node='mace',edge_=True,mid=.42):
    """휜 도끼날. c 중심, 바깥이 날"""
    A=[math.radians(a0+(a1-a0)*i/k) for i in range(k+1)]; c=V(c)
    W=[w*(1-abs(2*i/k-1)**3*.75) for i in range(k+1)]; o=[c+V(math.cos(a),math.sin(a),0)*r for a in A]; m=[c+V(math.cos(a),math.sin(a),0)*(r-W[i]*mid) for i,a in enumerate(A)]; n=[c+V(math.cos(a),math.sin(a),0)*(r-W[i]) for i,a in enumerate(A)]
    for i in range(k):
        P.hull([o[i],o[i+1]]+[q+Z*z for q in(m[i],m[i+1]) for z in(-t/2,t/2)],'steel',0); P.hull([q+Z*z for q in(m[i],m[i+1],n[i],n[i+1]) for z in(-t*.62,t*.62)],'amber' if i in(0,k-1) else 'paint',.003)
    if edge_:
        for s in(1,-1): edge(P,[m[i]*.45+o[i]*.55+Z*s*t*.30 for i in range(k+1)],.014,'glow_edge','base')
def head2(P,x0,x1,h=.12,w=.10,node='armor_head',deco='hatch'):
    P.hull([(x,y,z) for x,y in((x0,-h),(x0,h),(x1,-h),(x1,h),(x0-.10,0),(x1+.05,0)) for z in(-w,w)],'metal',.014)
    with P.on(node,((x0+x1)/2,0,0)):
        for s in(1,-1): L=(x1-x0)/2; tile(P,((x0+x1)/2,0,s*(w-.002)),(0,0,s),Y,[[-L,-h*.8],[L,-h*.8],[L*1.15,0],[L,h*.8],[-L,h*.8],[-L*1.15,0]],.036,deco=(deco,),flip=s<0,line=((-L*.5,0),(L*.5,0),.018) if deco is None else None)
@two('melee-halberd-bangcheon','방천화극',3.5,'방천화극: 곧은 창끝 옆에 초승달 날을 단 극. 뒤쪽엔 작은 갈고리','#ff9a6a','긴 자루')
def _(P):
    butt(P,-.62); head2(P,2.42,2.72,.10,.085); moonblade(P,(2.62,.05,0),.62,-142,-42,.17); 
    for y,x in((-.10,2.46),(-.10,2.70)): P.beam((x,y,0),(x+(.0-.02)*0,-.42,0),.05,.06,'metal',.006)
    P.hull([(2.74,y,z) for y in(-.09,.09) for z in(-.03,.03)]+[(2.95,-.115,0),(2.95,.115,0),(2.95,0,.035),(2.95,0,-.035),(3.55,0,0)],'steel',.003); P.ring((0,0,0),2.76,.105,.035,'amber',.05,axis=X)
    XY(P,(2.56,.10,0),nz(-.25,1,0),nz(1,.25,0),[(-.02,-.08),(.20,-.05),(.34,.05),(.14,.06),(-.02,.08)],.055); P.muzzle((3.55,0,0))
@two('melee-halberd-cheongryong','청룡언월도',4.0,'청룡언월도: 등에 물결 날개판이 선 넓고 휜 외날 큰 칼','#8fe8c8','긴 자루',x1=2.5)
def _(P):
    butt(P,-.62,r=.115); head2(P,2.20,2.46,.12,.095)
    B=[(2.46,-.13,.12),(2.62,-.27,.14),(2.84,-.36,.15),(3.08,-.36,.16),(3.32,-.26,.17),(3.52,-.06,.17),(3.66,.22,.215)]   # x, 날 y, 등 y
    for i in range(6):
        a,b=B[i],B[i+1]; f=lambda q,k:q[1]+(q[2]-q[1])*k
        P.hull([(a[0],a[1],0),(b[0],b[1],0)]+[(q[0],f(q,.36),z) for q in(a,b) for z in(-.034,.034)],'steel',0); P.hull([(q[0],f(q,k),z) for q in(a,b) for k in(.36,1) for z in(-.042*(1-.12*i),.042*(1-.12*i))],'paint' if i<5 else 'amber',.003)
        if i<5:
            for s in(1,-1): P.beam((a[0],f(a,.40),s*.045),(b[0],f(b,.40),s*.042),.012,.022,'amber',0,up=Z)
    for s in(1,-1): edge(P,[V(q[0],q[1]+(q[2]-q[1])*.20,s*.020) for q in B[:6]],.014,'glow_edge','base')
    with P.on('armor_ridge',(3.,.2,0)):
        for i in range(4): XY(P,(2.66+.22*i,.13,0),nz(-.55,1,0),nz(1,.55,0),[(-.02,-.09),(.12,-.07),(.22-.02*i,-.01),(.10,.07),(-.02,.09)],.050,'amber' if i%2==0 else 'steel')
    P.muzzle((3.66,.2,0))
@two('melee-halberd-crusher','분쇄기',4.0,'분쇄기(양손 둔기): 앞뒤가 다른 큰 쇠머리. 앞은 돌기 여덟, 뒤는 분사통','#ffb45a','둔기',x1=2.7,r=.070)
def _(P):
    butt(P,-.62,'flat',.13); c=V(2.72,0,0); head2(P,2.50,2.94,.20,.16,deco='vent')
    P.hull([c+V(a*x,y,b*z) for a in(1,-1) for b in(1,-1) for y in(-.20,-.44) for x,z in((.27,.16),(.18,.24))],'metal',.016); P.hull([c+V(a*x,y,b*z) for a in(1,-1) for b in(1,-1) for y in(-.27,-.32) for x,z in((.29,.175),(.195,.26))],'amber',.006)
    for i in range(3):
        for j in(-1,0,1):
            if i!=1 and j!=0 and 0: continue
            P.lathe(c+V(-.16+.16*i,-.44,.13*j),V(0,-1,0),ch([(.01,0),(.062,0),(.050,.05),(.012,.12),(.01,.12)],.003),'steel',10)
    P.lathe(c+V(0,.18,0),Y,ch([(.05,0),(.17,0),(.19,.06),(.17,.24),(.05,.24)],.006),'paint2',28); P.lathe(c+V(0,.24,0),Y,ch([(.1,0),(.197,0),(.197,.035),(.1,.035)],.004),'amber',28); bell(P,c+V(0,.40,0),(0,1,0),.115,'thruster_0','base')
    for s in(1,-1): cyl2(P,(2.20,0,s*.10),(2.50,.0,s*.15),.034,.55,Y,'dark')
    P.muzzle((2.72,-.56,0))
@two('melee-lance-gungnir','궁니르',5.0,'궁니르(랜스): 세 갈래로 갈라져 회전하는 긴 송곳과 손을 가리는 꺾인 덮개, 뒤 분사구','#a8e0ff','긴 자루',x0=-.70,x1=1.7,r=.075)
def _(P):
    P.lathe((1.05,0,0),X,ch([(.06,0),(.13,0),(.23,.16),(.23,.30),(.17,.38),(.06,.38)],.006),'metal',32); P.ring((0,0,0),1.24,.245,.05,'amber',.18,axis=X)
    with P.on('armor_guard',(.95,0,0)):
        for i in range(5):
            a=math.radians(90+72*i); d=V(0,math.cos(a),math.sin(a)); fin(P,d*.18+X*1.24,nz(-1,d[1]*.55,d[2]*.55),np.cross(X,d),[(-.06,-.10),(.30,-.13),(.44,-.05),(.44,.05),(.30,.13),(-.06,.10)],.034,'amber' if i%2==0 else 'steel',((.02,0),(.30,0)) if i%2==0 else None)
    with P.on('pile',(1.42,0,0)):
        P.cyl((1.40,0,0),(2.95,0,0),.040,'cyan',10); P.lathe((1.42,0,0),X,ch([(.03,0),(.17,0),(.17,.07),(.03,.07)],.004),'steel',28)
        for i in range(3):
            tw=lambda t:2*math.pi*i/3+t*1.5; n=9; pr=None
            for j in range(n):
                t0,t1=j/n,(j+1)/n; q=[]
                for t in(t0,t1):
                    a=tw(t); d=V(0,math.cos(a),math.sin(a)); e=np.cross(X,d); x=1.47+1.95*t; k=(1-t)**.85; q+=[V(x,0,0)+d*.055*k+e*.05*k,V(x,0,0)+d*.055*k-e*.05*k,V(x,0,0)+d*(.168*k+.004)+e*.012*k,V(x,0,0)+d*(.150*k+.004)-e*.055*k]
                P.hull(q,'steel' if j%3 else 'paint2',0)
        for x,r in((1.80,.125),(2.25,.095)): P.lathe((x,0,0),X,ch([(.03,0),(r,0),(r,.035),(.03,.035)],.003),'amber',24)
    P.lathe((-.98,0,0),X,ch([(.05,0),(.14,0),(.16,.08),(.13,.30),(.05,.30)],.005),'metal',28); P.ring((0,0,0),-.86,.166,.03,'amber',.12,axis=X)
    with P.on('thruster',(-.98,0,0)): bell(P,(-.96,0,0),(-1,0,0),.12,'thruster_0','thruster')
    P.muzzle((3.42,0,0))
@two('melee-bardiche-thanatos','타나토스',5.0,'타나토스(낫): 앞으로 크게 휘어 내려온 긴 날과 등 뒤 겹깃 추, 날 목이 꺾임','#c9a0ff','긴 자루',x1=2.55)
def _(P):
    butt(P,-.62); 
    with P.on('neck',(2.62,0,0)):
        P.drum((2.62,0,0),Z,.15,.22,10); P.hull([(x,y,z) for x,y in((2.56,.10),(2.86,.10),(2.60,-.22),(2.84,-.16)) for z in(-.08,.08)],'metal',.014)
        with P.on('armor_neck',(2.7,0,0),'neck'):
            for s in(1,-1): tile(P,(2.71,.0,s*.112),(0,0,s),Y,[[-.13,-.13],[.12,-.13],[.17,.02],[.08,.13],[-.10,.13]],.034,deco=('slits',),flip=s<0)
        c=V(1.86,-.30,0); n=11; R0=1.02
        for i in range(n):
            f=lambda t:(math.radians(24-98*t),.26*(1-t)**.75+.012)
            a,w=f(i/n); b,w1=f((i+1)/n); D=lambda a:V(math.cos(a),math.sin(a)*.92,0); r=R0
            P.hull([c+D(a)*(r-w),c+D(b)*(r-w1)]+[c+D(t)*(r-q*.45)+Z*z for t,q in((a,w),(b,w1)) for z in(-.034*(1-i/n*.5),.034*(1-i/n*.5))],'steel',0)
            P.hull([c+D(t)*(r-q*k)+Z*z for t,q in((a,w),(b,w1)) for k in(.45,0) for z in(-.042*(1-i/n*.5),.042*(1-i/n*.5))],'amber' if i in(0,n-1) else 'paint',.002)
        for s in(1,-1): edge(P,[c+V(math.cos(math.radians(24-98*t)),math.sin(math.radians(24-98*t))*.92,0)*(R0-.26*(1-t)**.75*.66)+Z*s*.020 for t in np.linspace(.03,.9,9)],.014,'glow_edge','neck')
        for i in range(3): XY(P,(2.66-.02*i,.10,0),nz(-.25-.45*i,1-.1*i,0),nz(1,.3+.4*i,0),[(-.03,-.06),(.30-.05*i,-.055),(.46-.06*i,.0),(.26-.04*i,.055),(-.03,.06)],.045,'amber' if i%2==0 else 'steel',((.03,0),(.28-.05*i,0)) if i%2==0 else None)
    P.muzzle((2.75,-1.2,0))
