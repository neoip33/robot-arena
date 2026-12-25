"""원거리 무기 0.5~3성(소구경·대구경·미사일). 파일 좌표: 앞 +x, 위 +y, 바깥 +z, 원점 = 붙는 면. 체험판 컬버린·기관포와 같은 크기대"""
from fx import *
kit.SPEC.update(hot=((.62,.13,.015),.5,.1,(.12,.10,.09),.6,.6),toxic=((.20,.50,.04),.45,.05,(.2,.4,.1),.35,.4),frost=((.36,.53,.62),.42,.05,(.75,.85,.9),.35,.35),purp=((.20,.12,.55),.42,.1,(.3,.3,.5),.4,.4))
kit.MATS+=[m for m in ('hot','toxic','frost','purp') if m not in kit.MATS]
CY,CZ=.11,.19
def W(id,name,star,fam,typ=None,**kw):
    def d(f):
        def mk():
            P=P2(id,id,2.5,'x'); P.sty=None; P.sock={}; P.el=typ; P.star=star; f(P)
            P.order=[n for n in P.order if P.nodes[n]['v'] or any(m['parent']==n for m in P.nodes.values()) or n=='base']; P.nodes={n:P.nodes[n] for n in P.order}; return P
        PARTS[id]=mk; INFO[id]=dict(id=id,name=name,star=star,part='weapon',type=typ or {'소구경':'소구경포','대구경':'대구경포'}.get(fam,fam),family=fam,sockets=dict(mount_point=([0,0,0],[1,0,0],.35)),**kw); return f
    return d
def hazard2(P,c,u,v,n,w,h,k=4): P.hazard(c,u,v,n,w,h,k)
def bodybox(P,prof,z0=.07,z1=.30,side=('vent',),top=('slits',),q=0,mat='metal',belly=True,lit=True,nm='body',gold=True,collar=True,pack=True):
    """옆 결합판 + 옆모습 prof 로 뽑은 몸통 + 바깥·위·아래 덧판"""
    P.flange(r=.175,h=.05); P.lathe((0,0,.05),Z,ch([(.05,0),(.150,0),(.150,.03),(.05,.03)],.004),'dark',36); a=np.array(ccw(np.array(prof,float))); c=a.mean(0); zm=(z0+z1)/2
    ins=lambda k:c+(a-c)*k
    P.hull([(x,y,z) for x,y in a for z in(z0+.035,z1-.035)]+[(x,y,z) for x,y in ins(.86) for z in(z0,z1)],mat,.010)
    fx1,bx=a[:,0].max(),a[:,0].min(); fy=[p[1] for p in a if p[0]>fx1-.03]; by=[p[1] for p in a if p[0]<bx+.03]; f0,f1,b0,b1=min(fy),max(fy),min(by),max(by)
    if collar:   # 앞면 목판: 여덟모 판 + 볼트 + 빛줄
        with P.on('armor_%s_front'%nm,(fx1,(f0+f1)/2,zm)): P.prism(cutcorners([[-(z1-z0)*.44,-(f1-f0)*.52],[(z1-z0)*.44,-(f1-f0)*.52],[(z1-z0)*.44,(f1-f0)*.62],[-(z1-z0)*.44,(f1-f0)*.62]],.045),.030,(fx1-.004,(f0+f1)/2,zm),(0,0,-1),Y,X,'paint',.005,taper=.010); [P.bolt((fx1+.026,(f0+f1)/2+q*(f1-f0)*.40,zm+e*(z1-z0)*.33),X,.013) for q in(1,-1) for e in(1,-1)]
    if pack:     # 뒤 상자: 배기 살과 손잡이
        yb=(b0+b1)/2; hb=max(.075,(b1-b0)*.62); P.hull([(bx+.03,yb+q*hb,z) for q in(1,-1) for z in(z0+.03,z1-.03)]+[(bx-.075,yb+q*hb*.72,z) for q in(1,-1) for z in(z0+.05,z1-.05)],'paint',.010); P.vent((bx-.078,yb,zm),(0,0,-1),Y,(-1,0,0),(z1-z0)*.55,hb*1.0,4); P.box((bx-.02,yb,z1-.028),(.05,hb*1.2,.012),'amber',.003)
    for i in range(8):
        w=2*math.pi*i/8+math.pi/8; ca,sa=math.cos(w),math.sin(w); P.box((.170*ca,.170*sa,.028),(.052,.062,.052),'metal',.008,((ca,sa,0),(-sa,ca,0),(0,0,1)))
    with P.on('armor_%s_side'%nm,(c[0],c[1],z1)): tile(P,(c[0],c[1],z1),Z,Y,(a-c)*.97,.042,cut=.35,off=.06,deco=side,clips=(1,3),bolt=.011,gold=gold)
    hi=[p for p in a if p[1]>c[1]+(a[:,1].max()-c[1])*.75]; x0,x1=min(p[0] for p in hi),max(p[0] for p in hi); y=a[:,1].max(); w=(x1-x0)/2; h=(z1-z0)/2-.01
    if w>.05:
        with P.on('armor_%s_top'%nm,((x0+x1)/2,y,zm)): tile(P,((x0+x1)/2,y-.002,zm),Y,Z,cutcorners([[-w,-h],[w,-h],[w,h],[-w,h]],.03),.032,cut=0,off=-.02,deco=top,bolt=.009,gold=False)
    lo=[p for p in a if p[1]<c[1]-(c[1]-a[:,1].min())*.75]; x2,x3=min(p[0] for p in lo),max(p[0] for p in lo); w=(x3-x2)/2
    if belly and w>.05:
        with P.on('armor_%s_belly'%nm,((x2+x3)/2,a[:,1].min(),zm)): tile(P,((x2+x3)/2,a[:,1].min()+.002,zm),(0,-1,0),Z,cutcorners([[-w,-h],[w,-h],[w,h],[-w,h]],.03),.026,raise_=1,gold=False)
    if lit: glow(P,(c[0],a[:,1].min()+.055,z1+.036),X,Y,Z,.11,.016)
    wire(P,[(x0+.03,y-.02,z1-.02),(x0-.05,y-.06,z1+.02),(a[:,0].min()-.01,c[1],z1),(a[:,0].min()+.05,c[1]-.10,z1-.02)],.012,'copper')
def tube(P,c,x0,x1,r,mat='metal',bore=0,b=.004): c=V(c); P.lathe(c+V(x0,0,0),X,ch([(max(bore,.004),0),(r,0),(r,x1-x0),(max(bore,.004),x1-x0)],b),mat,28)
def bore(P,c,x,r): P.disc(V(c)+V(x,0,0),X,r,.004,'dark',seg=20)
def rg(P,c,x,r,w=.024,mat='amber'): P.ring(c,x,r,w,mat)
def brake(P,c,x,L,r,k=3): 
    c=V(c); tube(P,c,x,x+L,r*.62,'dark'); 
    for i in range(k+1): P.lathe(c+V(x+(L-.03)*i/k,0,0),X,ch([(r*.5,0),(r,0),(r,.028),(r*.5,.028)],.004),'metal',28)
    for i in range(4): a=math.pi/4+i*math.pi/2; o=V(0,math.cos(a),math.sin(a))*r*.80; P.beam(c+V(x,0,0)+o,c+V(x+L,0,0)+o,r*.42,r*.42,'metal',.003)
    bore(P,c,x+L-.002,r*.5)
def drum(P,c,r,w,mat='paint'):
    """옆으로 붙는 원통 탄창(축 z)"""
    c=V(c); P.lathe(c,Z,ch([(.02,0),(r,0),(r,w),(.02,w)],.012),mat,34); P.ring(c,w*.15,r*1.04,.018,'amber',axis=Z); P.ring(c,w*.75,r*1.04,.018,'amber',axis=Z); P.lathe(c+V(0,0,w),Z,ch([(.02,0),(r*.62,0),(r*.55,.02),(.02,.02)],.004),'metal',24); P.boltring(c+V(0,0,w),Z,r*.80,8,.011)
def belt(P,pts,w=.085):
    p=[V(x) for x in pts]; q=[p[i]+(p[i+1]-p[i])*t for i in range(len(p)-1) for t in(0,.34,.67)]+[p[-1]]
    for a,b in zip(q,q[1:]): d=unit(b-a); s=unit(np.cross(d,Z)) if abs(d[2])<.9 else V(1,0,0); P.box((a+b)/2,(w,np.linalg.norm(b-a)*.82,.024),'metal',.003,(np.cross(d,s),d,s)); P.cyl((a+b)/2-np.cross(d,s)*w*.45+s*.02,(a+b)/2+np.cross(d,s)*w*.45+s*.02,.014,'brass',8)
B0=[(-.28,.0),(-.20,-.10),(.10,-.10),(.20,-.01),(.20,.18),(.10,.25),(-.18,.25),(-.28,.17)]
# ================= 소구경 =================
@W('gun-needle','니들',.5,'소구경')
def needle(P):
    """바늘 총열 셋이 삼각으로 묶인 가는 총. 용접한 상자 몸통"""
    bodybox(P,[(-.24,-.06),(.14,-.06),(.18,.0),(.18,.19),(.12,.22),(-.24,.22)],.08,.27,side=('hatch',)); c=(0,.09,.175)
    with P.on('barrel',c):
        tube(P,c,.16,.26,.082); rg(P,c,.25,.088)
        for i in range(3): a=math.pi/2+i*2*math.pi/3; o=V(c)+V(0,math.cos(a),math.sin(a))*.042; tube(P,o,.24,.66+.06*(i==0),.019,'steel'); P.lathe(o+V(.66+.06*(i==0),0,0),X,[(.019,0),(.006,.10),(.002,.12)],'chrome',14,False)
        for x in(.40,.56): P.lathe(V(c)+V(x,0,0),X,ch([(.01,0),(.070,0),(.070,.022),(.01,.022)],.003),'metal',6)
    P.muzzle((.80,.09,.175)); drum(P,(-.05,-.14,.11),.095,.15); P.box((-.05,-.05,.18),(.10,.10,.10),'metal',.008)
@W('gun-crossbow','석궁',1,'소구경')
def crossbow(P):
    """넓게 벌어진 판 용수철 활대와 두 줄 시위 봉, 짧은 쌍총열"""
    bodybox(P,[(-.30,.02),(-.22,-.07),(.16,-.07),(.22,.0),(.22,.16),(.12,.21),(-.30,.21)],.08,.29,side=('hazard',)); c=(0,.08,.185)
    with P.on('barrel',c): tube(P,c,.20,.33,.075); [tube(P,V(c)+V(0,s*.036,0),.30,.62,.026,'steel') or brake(P,V(c)+V(0,s*.036,0),.62,.08,.034,2) for s in(1,-1)]; P.box((.50,.08,.185),(.03,.15,.07),'metal',.005)
    P.muzzle((.72,.08,.185))
    with P.on('armor_bow',(.32,.08,.185)):
        P.box((.30,.17,.185),(.12,.07,.12),'metal',.010)
        for s in(1,-1):
            e_=1.15 if s>0 else .46; pts=[V(.36,.18,.185+s*.05),V(.34,.20,.185+s*.20*e_),V(.24,.23,.185+s*.33*e_),V(.09,.26,.185+s*.41*e_)]
            for k,(w,m) in enumerate(((.050,'paint'),(.034,'steel'))):
                for a,b in zip(pts[:3+(k==0)],pts[1:4-(k)]): P.beam(a-V(.028*k,0,0),b-V(.028*k,0,0),.090-.02*k,.026,m,.004,up=unit(np.cross(b-a,Y)))
            e=pts[-1]; P.cyl(e-V(0,.055,0),e+V(0,.055,0),.028,'amber',14); P.cyl(e,(-.20,.24,.185+s*.05),.010,'steel',8)
    P.box((-.18,.245,.185),(.10,.05,.13),'metal',.008); P.handle((-.02,.245,.185),X,Z,Y,.14,.040,.008); drum(P,(-.10,-.13,.12),.085,.14)
@W('gun-repeater','연노',1.5,'소구경')
def repeater(P):
    """몸통 위로 높이 선 상자 탄창과 위아래 총열, 옆 장전 지렛대"""
    bodybox(P,[(-.30,.0),(-.20,-.09),(.14,-.09),(.21,-.02),(.21,.17),(.12,.20),(-.30,.20)],.08,.29,side=('slits','2hazard')); c=(0,.06,.185)
    block(P,'mag',[(x,y,z) for z in(.105,.265) for x,y in((-.16,.20),(.05,.20),(.07,.36),(.03,.52),(-.17,.52),(-.20,.36))],base='metal',deco=lambda m,sz:['hatch'] if m[2]>.8 else []); P.box((-.07,.53,.185),(.16,.03,.12),'metal',.006); glow(P,(-.06,.46,.302),X,Y,Z,.10,.018)
    with P.on('barrel',c): tube(P,c,.19,.32,.080); rg(P,c,.31,.086); [(tube(P,V(c)+V(0,s*.040,0),.30,.68,.028,'steel'),brake(P,V(c)+V(0,s*.040,0),.68,.09,.037,2)) for s in(1,-1)]; P.lathe(V(c)+V(.48,0,0),X,ch([(.01,0),(.080,0),(.080,.03),(.01,.03)],.004),'metal',8)
    P.muzzle((.78,.06,.185)); P.cyl((-.22,.08,.31),(-.22,.08,.36),.040,'metal',18); P.beam((-.22,.08,.35),(-.34,.30,.36),.045,.028,'steel',.006,up=Z); P.cyl((-.34,.30,.33),(-.34,.30,.41),.026,'amber',14)
@W('gun-robin','로빈 후드',2.5,'소구경')
def robin(P):
    """큰 조준경과 세로로 선 활 모양 완충 팔, 길고 가는 한 줄 총열"""
    bodybox(P,[(-.36,.05),(-.26,-.08),(.12,-.10),(.22,-.02),(.22,.17),(.10,.23),(-.26,.23),(-.36,.18)],.07,.29,side=('vent','2hazard')); c=(0,.08,.18)
    with P.on('barrel',c):
        P.hull([V(x,.08+y,.18+z) for x,r in((.20,.085),(.38,.058)) for y,z in ngon(8,r,math.pi/8)],'metal',.005); tube(P,c,.36,.88,.034,'metal')
        for i in range(6): a=i*math.pi/3; P.box(V(c)+V(.54,math.cos(a)*.036,math.sin(a)*.036),(.26,.014,.014),'steel',0,(V(X),V(0,math.cos(a),math.sin(a)),V(0,-math.sin(a),math.cos(a))))
        rg(P,c,.70,.046,.022); brake(P,c,.86,.13,.050,3)
    P.muzzle((1.0,.08,.18))
    with P.on('armor_limb',(.30,.08,.18)):
        for s in(1,-1):
            p=[V(.26,.08+s*.07,.18),V(.33,.08+s*.20,.18),V(.28,.08+s*.31,.18),V(.16,.08+s*.40,.18)]
            for a,b,w in zip(p,p[1:],(.085,.075,.060)): P.beam(a,b,.070,w*.55,'paint',.006,up=unit(np.cross(b-a,Z)))
            P.cyl(p[-1]-V(0,0,.05),p[-1]+V(0,0,.05),.026,'amber',14); cyl2(P,p[-1],(-.08,.08+s*.16,.18),.020,.45,Z,'dark'); P.disc(p[0]-V(0,0,.055),Z,.045,.11,'metal',seg=18)
    c2=(0,.335,.18); P.box((-.06,.265,.18),(.16,.06,.06),'metal',.008); tube(P,c2,-.24,.10,.050,'paint2'); P.lathe((.10,.335,.18),X,ch([(.004,0),(.052,0),(.072,.05),(.072,.10),(.060,.10),(.056,.07),(.004,.07)],.003),'metal',28); P.disc((.165,.335,.18),X,.056,.008,'cyan',seg=22); rg(P,c2,-.10,.055,.02); P.cyl((-.05,.385,.18),(-.05,.42,.18),.022,'steel',12)
    drum(P,(-.08,-.10,.10),.080,.16,'paint2')
@W('gun-pyeonjeon','편전',3,'소구경')
def pyeonjeon(P):
    """두 줄 긴 가속 레일 사이로 짧은 화살이 떠 있고, 바깥에 큰 회전 탄창"""
    bodybox(P,[(-.38,.04),(-.28,-.11),(.10,-.11),(.22,.0),(.22,.18),(.08,.26),(-.28,.26),(-.38,.20)],.07,.28,side=('slits',),lit=False); c=(0,.09,.175)
    with P.on('barrel',c):
        tube(P,c,.20,.30,.092); rg(P,c,.285,.098,.022)
        for s in(1,-1):
            P.beam((.28,.09+s*.062,.175),(1.0,.09+s*.050,.175),.070,.034,'metal',.006,up=Y); P.beam((.34,.09+s*.090,.175),(.92,.09+s*.076,.175),.046,.026,'paint',.005,up=Y); glow(P,(.64,.09+s*.034,.175),X,Z,(0,-s,0),.52,.022)
            P.hull([(x,.09+s*y,.175+z) for x,y in((.96,.035),(.96,.085),(1.05,.045),(1.05,.070)) for z in(-.038,.038)],'amber',.004)
        for x in(.42,.62,.82): [P.box((x,.09,.175+z),(.045,.19,.014),'metal',.004) for z in(-.044,.044)]
        P.cyl((.50,.09,.175),(.72,.09,.175),.012,'steel',10); P.lathe((.72,.09,.175),X,[(.022,0),(.003,.07)],'amber',8,False)
    P.muzzle((1.06,.09,.175))
    with P.on('armor_drum',(-.12,.06,.36)): drum(P,(-.10,.065,.285),.150,.12); [P.cyl((-.10+.105*math.cos(a),.065+.105*math.sin(a),.40),(-.10+.105*math.cos(a),.065+.105*math.sin(a),.425),.020,'brass',10) for a in np.linspace(0,2*math.pi,9)[:8]]; glow(P,(-.10,.065,.426),X,Y,Z,.07,.018)
    fin(P,'armor_fin',[[-.14,-.05],[.12,-.05],[.05,.10],[-.10,.20],[-.20,.18]],(-.16,.30,.175),Z,Y,.026,line=((-.08,.0),(-.10,.13),.014)); P.box((-.12,.262,.175),(.20,.03,.07),'metal',.005)
# ================= 대구경 =================
@W('can-sling','투석구',.5,'대구경')
def sling(P):
    """짧고 뚱뚱한 단포신과 뒤에 드러난 둥근 장전 고리(포탄 다섯)"""
    bodybox(P,[(-.20,-.13),(.18,-.13),(.20,.22),(.12,.27),(-.20,.27)],.07,.31,side=('hazard',),pack=False); c=(0,.08,.19)
    P.hull([V(x,.08+y,.19+z) for x,r in((.16,.150),(.32,.128)) for y,z in ngon(8,r,math.pi/8)],'metal',.008); tube(P,c,.30,.66,.105,'paint'); [rg(P,c,x,.116,.030,'metal') for x in(.36,.50)]; P.lathe(V(c)+V(.62,0,0),X,ch([(.075,0),(.125,0),(.140,.05),(.140,.11),(.075,.11)],.005),'metal',34); rg(P,c,.655,.146,.026); bore(P,c,.655,.10)
    P.muzzle((.75,.08,.19))
    with P.on('armor_ring',(-.30,.08,.19)): P.lathe((-.36,.08,.19),X,ch([(.05,0),(.185,0),(.185,.13),(.05,.13)],.008),'metal',36); [(P.cyl((-.40,.08+.125*math.cos(a),.19+.125*math.sin(a)),(-.20,.08+.125*math.cos(a),.19+.125*math.sin(a)),.048,'brass',16)) for a in np.linspace(0,2*math.pi,6)[:5]]; rg(P,(-.36,.08,.19),.05,.192,.028)
    cyl2(P,(.10,.30,.19),(.48,.22,.19),.032,.55,Z,'dark')
@W('can-catapult','투석기',1,'대구경')
def catapult(P):
    """뒤로 뻗어 오른 균형추 팔이 반동을 받는 포"""
    bodybox(P,[(-.26,.0),(-.18,-.14),(.14,-.14),(.22,-.04),(.22,.18),(.12,.25),(-.26,.25)],.07,.31,side=('hatch',)); c=(0,.08,.19)
    P.hull([V(x,.08+y,.19+z) for x,r in((.20,.125),(.34,.098)) for y,z in ngon(8,r,math.pi/8)],'metal',.006); tube(P,c,.32,.80,.074); [rg(P,c,x,.084,.026,m) for x,m in((.42,'steel'),(.60,'amber'))]; brake(P,c,.80,.14,.104,2); P.muzzle((.95,.08,.19))
    with P.on('armor_arm',(-.1,.28,.19)):
        P.drum((.02,.30,.19),Z,.070,.25,8)
        for z in(.105,.275): P.beam((.10,.24,z),(-.44,.50,z),.040,.075,'paint',.007,up=unit(V(.26,.54,0)))
        P.hull([(x,y,z) for z in(.075,.305) for x,y in((-.36,.38),(-.52,.40),(-.58,.52),(-.50,.64),(-.36,.62),(-.32,.50))],'paint2',.014); P.box((-.45,.51,.19),(.055,.20,.245),'amber',.004); P.hazard((-.50,.50,.309),X,Y,Z,.07,.12,3)
    for z in(.13,.25): cyl2(P,(-.40,.42,z),(-.16,.20,z),.030,.5,Z,'dark')
@W('can-bulranggi','불랑기포',1.5,'대구경')
def bulranggi(P):
    """등이 열린 포미에 손잡이 달린 약실 통을 갈아 끼우는 포"""
    bodybox(P,[(-.40,.0),(-.32,-.13),(.16,-.13),(.24,-.03),(.24,.12),(-.40,.12)],.07,.31,side=('slits','2hazard')); c=(0,.10,.19)
    for z in(.085,.295): P.hull([(x,y,z+s*.018) for s in(1,-1) for x,y in((-.40,.10),(.24,.10),(.20,.25),(-.02,.20),(-.30,.20),(-.40,.27))],'paint',.008); P.beam((-.38,.275,z),(-.29,.215,z),.05,.018,'amber',.003,up=Y); P.beam((-.29,.215,z),(-.02,.215,z),.05,.018,'amber',.003,up=Y); P.beam((-.02,.215,z),(.19,.262,z),.05,.018,'amber',.003,up=Y)
    with P.on('armor_chamber',(-.15,.2,.19)): P.lathe((-.33,.19,.19),X,ch([(.004,0),(.050,0),(.082,.03),(.082,.40),(.060,.46),(.004,.46)],.006),'brass',30); [rg(P,(-.33,.19,.19),x,.088,.026,'metal') for x in(.08,.32)]; bars(P,[(-.24,.25,.19),(-.24,.36,.19),(-.04,.36,.19),(-.04,.25,.19)],.018,'steel')
    P.hull([V(x,.10+y,.19+z) for x,r in((.18,.135),(.34,.095)) for y,z in ngon(8,r,math.pi/8)],'metal',.006); tube(P,c,.32,.90,.070); [rg(P,c,x,.080,.028,m) for x,m in((.40,'steel'),(.54,'amber'),(.68,'steel'),(.82,'steel'))]; P.lathe(V(c)+V(.88,0,0),X,ch([(.05,0),(.080,0),(.105,.05),(.105,.08),(.05,.08)],.004),'metal',30); bore(P,c,.93,.056); P.muzzle((.98,.10,.19))
@W('can-hercules','헤라클레스',2.5,'대구경')
def hercules(P):
    """두꺼운 띠를 두른 몽둥이 같은 포신. 앞으로 갈수록 굵어짐"""
    bodybox(P,[(-.34,-.04),(-.24,-.17),(.12,-.17),(.24,-.07),(.24,.18),(.12,.27),(-.24,.27),(-.34,.16)],.07,.33,side=('hatch','2hazard')); c=(0,.06,.20)
    P.hull([V(x,.06+y,.20+z) for x,r in((.20,.145),(.36,.105)) for y,z in ngon(8,r,math.pi/8)],'metal',.008); tube(P,c,.34,.62,.088)
    with P.on('armor_club',(.8,.06,.20)):
        secs=[(.58,.100),(.70,.135),(1.02,.158),(1.12,.130)]; pts=[(x,.06+y,.20+z) for x,r in secs for y,z in ngon(8,r,math.pi/8)]; A(P,pts,core='metal',gold=True,skip=lambda m:abs(m[0])>.8,group=lambda n,c:'a' if c[0]>.70 and c[0]<1.02 else 'b' if c[0]<.70 else 'c',deco=lambda m,sz,i:[],overlay=0)
        for i in range(8):
            a=i*math.pi/4; o=V(0,math.cos(a),math.sin(a)); [P.hull([V(x,.06,.20)+o*(.150+.02*(x>.8))+q for q in(V(.03,0,0),V(-.03,0,0),np.cross(o,X)*.03,-np.cross(o,X)*.03,o*.050)],'steel',.004) for x in((.78,) if i%2 else (.94,))]
    bore(P,c,1.122,.085); rg(P,c,1.10,.120,.03); P.muzzle((1.14,.06,.20))
    for s in(1,-1): cyl2(P,(.18,.06+s*.185,.20),(.62,.06+s*.125,.20),.042,.58,Z,'dark')
@W('can-mortar','박격포',3,'대구경')
def mortar(P):
    """비스듬히 든 굵은 곡사포신 둘레를 겹판이 감싸고, 뒤에 받침 발톱"""
    bodybox(P,[(-.30,-.08),(-.20,-.18),(.16,-.18),(.26,-.08),(.26,.10),(.14,.20),(-.20,.20),(-.30,.10)],.07,.33,side=('vent',)); d=unit(V(.80,.60,0)); o=V(-.16,.06,.20); u=np.cross(Z,d)
    P.drum((0,.10,.20),Z,.150,.36,10); P.lathe(o-d*.04,d,ch([(.004,0),(.10,0),(.135,.05),(.135,.30),(.115,.34),(.115,.86),(.085,.86),(.085,.60),(.004,.60)],.006),'metal',36)
    pts=[o+d*x+u*(y*r)+V(0,0,z*r) for x,r in((.30,.150),(.44,.178),(.74,.165)) for y,z in ngon(8,1,math.pi/8)]
    with P.on('armor_barrel',tuple(o+d*.5)): A(P,pts,core=None,skip=lambda m:abs(m@d)>.8,group=lambda n,c:'u' if n@u>.3 else 'd' if n@u<-.3 else ('o' if n[2]>0 else 'i'),deco=lambda m,sz,i:['slits'] if m[2]>.8 else [])
    P.ring(o,.80,.140,.036,'amber',axis=d); P.ring(o,.845,.132,.02,'steel',axis=d); P.muzzle(tuple(o+d*.88),tuple(d)); glow(P,o+d*.58+V(0,0,.207),d,u,Z,.16,.020)
    for s in(.09,.31): cyl2(P,(.24,-.02,s),tuple(o+d*.62-u*.14+V(0,0,s-.20)),.034,.52,Z,'dark')
    for s in(.12,.28): P.beam((-.22,-.08,s),(-.46,-.20,s),.08,.06,'paint',.008,up=Y); P.hull([(x,y,s+z) for x,y in((-.42,-.16),(-.46,-.24),(-.60,-.34),(-.52,-.16)) for z in(-.035,.035)],'steel',.005)
# ================= 미사일 =================
def cell(P,c,r,L=.05,tip='amber',k=20):
    c=V(c); P.ring(c,-L*.3,r,L,'metal'); P.disc(c-V(.02,0,0),X,r*.80,.012,'dark',seg=k); P.lathe(c-V(.012,0,0),X,[(r*.56,0),(r*.50,L*.5),(r*.22,L*1.3),(.003,L*1.55)],tip,k,False)
def podshell(P,prof,z0,z1,deco=lambda m,sz:[],nm='pod',**k):
    pts=[(x,y,z) for x,y in prof for z in(z0,z1)]; c=np.mean(np.array(pts),0)
    def g(m,c): return 'F' if m[0]>.75 else 'B' if m[0]<-.75 else 'O' if m[2]>.7 else 'I' if m[2]<-.7 else 'T' if m[1]>0 else 'D'
    shellset(P,nm,pts,'OTDB','OTD',group=g,par='pod',t=.034,step=.13,deco=lambda q,m,sz:deco(m,sz),**k)
def missmount(P,y=.04):
    P.flange(r=.175,h=.05); P.lathe((0,0,.05),Z,ch([(.05,0),(.150,0),(.150,.04),(.05,.04)],.004),'dark',36); P.beam((0,0,.06),(.0,y,.18),.20,.16,'metal',.012,up=Y); P.drum((0,y,.12),Z,.095,.12,8); cyl2(P,(-.14,-.10,.10),(-.20,y+.02,.24),.030,.5,Z,'dark')
@W('msl-cluster','클러스터',.5,'미사일')
def cluster(P):
    """굵은 발사관 넷을 띠로 묶은 다발"""
    missmount(P)
    with P.on('pod',(0,.04,.3)):
        for i,(y,z) in enumerate(((.13,.23),(.13,.43),(-.07,.23),(-.07,.43))):
            tube(P,(0,y,z),-.42,.42,.092,'paint' if i in(0,3) else 'paint2',.0); cell(P,(.425,y,z),.080,tip=('amber','hot')[i%2]); P.lathe((-.46,y,z),X,ch([(.03,0),(.070,0),(.085,.05),(.03,.05)],.004),'metal',20); P.muzzle((.50,y,z)); rg(P,(0,y,z),.38,.098,.030)
        P.box((0,.03,.33),(.70,.06,.06),'metal',.006)
        for x in(-.24,.16):
            with P.on('armor_band%d'%(x>0),(x,.03,.33),'pod'): P.prism(cutcorners([[-.215,-.215],[.215,-.215],[.215,.215],[-.215,.215]],.09),.075,(x-.037,.03,.33),(0,0,-1),Y,X,'metal',.008); P.prism(cutcorners([[-.221,-.221],[.221,-.221],[.221,.221],[-.221,.221]],.09),.022,(x-.011,.03,.33),(0,0,-1),Y,X,'amber',.003); P.latch((x,.03,.553),X,Y,Z,.05,.09)
@W('msl-swarm','스웜',1,'미사일')
def swarm(P):
    """벌집처럼 채운 여섯모 칸 열"""
    missmount(P)
    with P.on('pod',(0,.04,.3)):
        prof=[(-.30,-.14),(-.24,-.20),(.30,-.20),(.34,-.17),(.34,.25),(.30,.28),(-.18,.28),(-.30,.18)]; podshell(P,prof,.13,.60,deco=lambda m,sz:['hazard'] if m[2]>.8 else ['vent'] if m[0]<-.8 else ['handle'] if m[1]>.9 else [])
        P.hull([(x,y,z) for x in(.28,.345) for y,z in((-.19,.15),(-.19,.58),(.27,.15),(.27,.58))],'metal',.008); n=0
        for r in range(4):
            for k in range(3-(r%2)):
                y=.215-r*.117; z=.232+k*.133+(r%2)*.066; P.lathe((.335,y,z),X,ch([(.040,0),(.064,0),(.064,.040),(.050,.040),(.040,.01)],.003),'paint2',6,True); P.disc((.340,y,z),X,.046,.006,'dark',seg=12); P.lathe((.345,y,z),X,[(.032,0),(.022,.03),(.003,.055)],'amber' if (r+k)%2 else 'hot',12,False); n+=1; P.muzzle((.41,y,z))
        glow(P,(.0,-.12,.640),X,Y,Z,.18,.018)
@W('msl-hwacha','화차',1.5,'미사일')
def hwacha(P):
    """앞이 들린 네모 살창 틀에 로켓 열여섯, 뒤에 작은 바퀴 덮개"""
    missmount(P,.0)
    with P.on('pod',(0,.0,.34)):
        with P.at(T(0,.02,.0),R(Z,18)):
            podshell(P,[(-.34,-.12),(.16,-.12),(.16,.30),(-.34,.30)],.13,.60,deco=lambda m,sz:['hatch'] if m[2]>.8 else ['slits'] if abs(m[1])>.8 else ['vent'])
            for i in range(4):
                for j in range(4):
                    y=-.055+i*.100; z=.205+j*.107; tube(P,(0,y,z),.14,.46,.030,'steel' if (i+j)%2 else 'brass'); P.lathe((.46,y,z),X,[(.036,0),(.030,.05),(.003,.11)],'hot' if (i+j)%2 else 'amber',12,False); P.muzzle((.56,y,z))
            for x in(.20,.36):
                for y in(-.115,.295): P.box((x,y,.365),(.040,.035,.50),'paint',.006)
                for z in(.130,.600): P.box((x,.09,z),(.040,.44,.035),'paint',.006)
                for y in(-.005,.095,.195): P.box((x,y,.365),(.018,.016,.46),'metal',0)
                for z in(.258,.365,.472): P.box((x,.09,z),(.018,.42,.016),'metal',0)
            P.box((.385,-.115,.365),(.014,.040,.51),'amber',.003); P.box((.385,.295,.365),(.014,.040,.51),'amber',.003)
        with P.on('armor_wheel',(-.24,-.12,.60),'pod'): P.lathe((-.20,-.14,.585),Z,ch([(.05,0),(.155,0),(.155,.05),(.125,.05),(.115,.02),(.05,.02)],.005),'metal',34); [P.beam((-.20,-.14,.612),(-.20+.125*math.cos(a),-.14+.125*math.sin(a),.612),.026,.022,'paint',.003,up=Z) for a in np.linspace(0,2*math.pi,9)[:8]]; P.disc((-.20,-.14,.60),Z,.045,.045,'amber',seg=20)
def missile(P,c,L,r,tip='hot',wing=.075,mat='frost',eye=False):
    c=V(c); tube(P,c,0,L*.78,r,mat); P.lathe(c+V(L*.78,0,0),X,[(r,0),(r*.86,L*.07),(r*.5,L*.16),(.004,L*.22)],tip,20,False); rg(P,c,L*.70,r*1.03,.018,'metal'); rg(P,c,L*.12,r*1.03,.02,'amber'); P.lathe(c-V(.03,0,0),X,[(r*.5,0),(r*.8,0),(r*.7,.03),(r*.5,.03)],'metal',18)
    for i in range(4):
        a=math.pi/4+i*math.pi/2; e=V(0,math.cos(a),math.sin(a)); [P.prism([[x0,0],[x0+w*1.2,0],[x0+w*.5,h],[x0,h]],.010,c+e*r*.9-np.cross(X,e)*.005,X,e,np.cross(X,e),'paint2',0) for x0,w,h in((.01,.09,wing),(L*.45,.07,wing*.55))]
@W('msl-icarus','이카로스',2.5,'미사일')
def icarus(P):
    """덮개 없는 발사 레일에 날개 달린 유도탄 넷, 양옆 큰 날개판"""
    missmount(P)
    with P.on('pod',(0,.04,.3)):
        with P.at(T(0,.0,0),R(Z,8)):
            P.hull([(x,y,z) for x,y in((-.36,-.05),(.22,-.05),(.28,.03),(.22,.10),(-.36,.10)) for z in(.16,.56)],'metal',.012); block(P,'cradle',[(x,y,z) for x,y in((-.38,-.10),(.18,-.12),(.26,-.05),(.26,.0),(-.38,.0)) for z in(.14,.58)],par='pod',base=None,skip=lambda m:m[1]>.6 or m[0]>.9,deco=lambda m,sz:['slits'] if abs(m[2])>.8 else [])
            for i,(y,z) in enumerate(((.19,.25),(.19,.47),(-.175,.25),(-.175,.47))):
                s=1 if y>0 else -1; P.beam((-.34,.02+s*.095,z),(.30,.02+s*.095,z),.045,.040,'steel',.005,up=Y); missile(P,(-.34,y,z),.92,.056,'hot' if i%3 else 'amber'); P.muzzle((.62,y,z))
            fin(P,'armor_wing_O',[[-.30,-.06],[.16,-.06],[.20,.04],[-.06,.26],[-.34,.40],[-.26,.14]],(-.04,.08,.62),(0,-.25,1),(0,1,.25),.028,line=((-.12,.02),(-.20,.24),.018),par='pod')
    glow(P,(.0,-.085,.31),X,Y,(0,-1,.2),.12,.016)
@W('msl-falcon','매사냥',3,'미사일')
def falcon(P):
    """큰 추적 유도탄 둘을 옆구리에 안은 납작한 몸통, 위에 도는 추적 눈"""
    missmount(P)
    with P.on('pod',(0,.04,.3)):
        podshell(P,[(-.44,-.02),(-.34,-.14),(.22,-.14),(.36,-.04),(.36,.12),(.22,.20),(-.30,.20),(-.44,.12)],.22,.50,deco=lambda m,sz:['hazard'] if m[2]>.8 else ['vent'] if m[1]>.8 else [])
        for i in range(2):
            for j in range(2): cell(P,(.365,-.0+i*.085,.295+j*.125),.038); P.muzzle((.42,.0+i*.085,.295+j*.125))
        for z in(.14,.60): P.box((-.02,.05,(z+.36)/2),(.34,.05,abs(z-.36)),'metal',.006); missile(P,(-.42,.03,z),1.10,.078,'hot',.105,'paint'); P.muzzle((.72,.03,z)); rg(P,(-.42,.03,z),.42,.090,.045,'metal')
    with P.on('armor_eye',(-.08,.24,.36)): P.drum((-.08,.235,.36),Y,.080,.05,8); P.hull([(x,y,z) for x,y in((-.18,.27),(.03,.27),(.05,.33),(.0,.42),(-.16,.42),(-.20,.34)) for z in(.27,.45)],'paint',.012); P.lathe((.03,.345,.36),X,ch([(.004,0),(.052,0),(.052,.04),(.066,.055),(.066,.075),(.050,.075),(.046,.05),(.004,.05)],.003),'metal',26); P.disc((.082,.345,.36),X,.044,.008,'cyan',seg=20)
    fin(P,'armor_tail',[[-.08,-.05],[.08,-.05],[.0,.16],[-.10,.26],[-.12,.12]],(-.32,.24,.36),Z,Y,.024,line=((-.01,.0),(-.06,.15),.014))
