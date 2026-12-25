"""높은 등급 화학 무기 16종. 파일 좌표(앞 +x, 바깥 +z). 노즐이 주력탄을 알려 줌: 소이액=벌어진 버너, 전도 연무=갈래 전극, 부식액=여러 구멍 분사 머리, 점착액=납작한 넓은 분사구.
통 배치는 등급마다, 장식은 이름마다 다름. 이름은 기획 2팀 새 이름표(chem-weapons.json)"""
from guns import *
from heads import arcfin
C=V(0,-.05,.19)
def window(P,a,b,r,node='armor_tank',k=4,span=(10,150)):
    """통 옆면의 약액 창: 세로로 나뉜 빛 조각"""
    a,b=V(a),V(b); d=unit(b-a); L=np.linalg.norm(b-a); u=unit(np.cross(d,Y)) if abs(d[1])<.8 else Z; u=u if u[2]>0 else -u; v=np.cross(d,u)
    with P.on('glow_'+node,(0,0,0),node):
        for i in range(k):
            c=a+d*L*(i+.5)/k; w=L/k*.66
            for j in range(4):
                t=math.radians(-48+j*32); n=u*math.cos(t)+v*math.sin(t); P.box(c+n*(r+.002),(w,r*.50,.012),'cyan',0,(d,np.cross(n,d),n))
def tank(P,a,b,r,node='armor_tank',k=3,cap='paint'):
    a,b=V(a),V(b); d=unit(b-a); L=np.linalg.norm(b-a)
    P.lathe(a,d,ch([(.01,0),(r*.55,0),(r*.92,.05),(r,.09),(r,.10),(r*.95,.105),(r*.95,L-.105),(r,L-.10),(r,L-.09),(r*.92,L-.05),(r*.55,L),(.01,L)],.004),'dark',30)
    for x in(.055,L-.055-.055): P.lathe(a+d*x,d,ch([(r*.8,0),(r*1.05,0),(r*1.05,.055),(r*.8,.055)],.004),cap,30)
    for x in(.105,L-.115): P.lathe(a+d*x,d,[(r*.9,0),(r*1.07,0),(r*1.07,.012),(r*.9,.012)],'amber',30)
    window(P,a+d*.13,b-d*.13,r*.95,node,k)
    P.cyl(b,b+d*.05,r*.30,'steel',16); P.cyl(a-d*.04,a,r*.30,'steel',16)
def body_(P,h=.13): 
    base(P); recv(P,[(-.40,-.16),(-.30,-.22),(.10,-.22),(.20,-.15),(.20,.05),(.10,h),(-.30,h),(-.40,.05)],.07,.31)
    side(P,[(-.35,-.13),(-.27,-.18),(.07,-.18),(.15,-.11),(.15,.03),(.07,.085),(-.27,.085),(-.35,.03)],.315,'armor_box_side',('hatch','2hazard'),.038,cut=.3,off=.07)
    with P.on('armor_box_belly',(-.1,-.22,.19)): tile(P,(-.10,-.222,.19),(0,-1,0),Z,[[-.16,-.09],[.16,-.09],[.16,.09],[-.16,.09]],.026)
def feed(P,a,b,off=(.10,.06,.0),r=.022):
    a,b,o=V(a),V(b),V(off); wire(P,[a,a+o*V(1,.4,1),(a+b)/2+o,b],r,'copper')
def nozzle_(P,kind,L=1.,s=1.):
    c=C; x0=.18
    with P.on('barrel',tuple(c+X*.2)):
        P.lathe(c+X*x0,X,ch([(.03,0),(.125*s,0),(.125*s,.06),(.085*s,.10),(.075*s,.30*L),(.03,.30*L)],.004),'metal',30); x=x0+.30*L
        if kind=='fire':      # 벌어진 버너 + 점화구
            P.lathe(c+X*(x-.04),X,ch([(.05,0),(.085*s,0),(.105*s,.12),(.150*s,.32*L),(.132*s,.32*L),(.085*s,.10),(.05,.06)],.004),'steel',30)
            for i in range(7):
                a=2*math.pi*i/7; d=V(0,math.cos(a),math.sin(a)); fin(P,c+X*(x-.02)+d*.098*s,nz(1,d[1]*.14,d[2]*.14),d,[(.0,-.01),(.26*L,.0),(.22*L,.045),(.05,.035)],.018,'steel')
            halo(P,c,x+.12,.092*s,.05,'barrel'); P.disc(c+X*(x+.05),X,.08*s,.02,'cyan',seg=20); 
            P.beam(c+V(x-.02,-.13*s,0),c+V(x+.34*L,-.185*s,0),.04,.035,'metal',.004); P.cyl(c+V(x+.34*L,-.185*s,0),c+V(x+.42*L,-.15*s,0),.018,'brass',12)
            P.ring(c,x-.06,.112*s,.028,'amber')
        elif kind=='elec':    # 세 갈래 전극 + 코일
            for i in range(5): P.lathe(c+X*(x-.22+.065*i),X,ch([(.05,0),(.108*s,0),(.115*s,.013),(.108*s,.026),(.05,.026)],.003),'copper',28)
            for i in range(3):
                a=2*math.pi*i/3+math.pi/2*0; d=V(0,math.cos(a),math.sin(a)); e=np.cross(X,d); P.hull([c+X*x_+d*r_+e*w*q for q in(1,-1) for x_,r_,w in((x-.03,.06*s,.040),(x-.03,.13*s,.040),(x+.18*L,.17*s,.034),(x+.18*L,.11*s,.034),(x+.40*L,.105*s,.012),(x+.36*L,.080*s,.012))],'steel',.006); P.box(c+X*(x+.12*L)+d*.155*s,(.16*L,.030,.045),'amber',.004,(nz(1,d[1]*.22,d[2]*.22),d,e))
            with P.on('glow_barrel',(0,0,0),'barrel'): P.lathe(c+X*(x+.06),X,[(.0,0),(.045,.02),(.055,.06),(.045,.10),(.0,.12)],'cyan',18); P.cyl(c+X*(x+.18),c+X*(x+.34*L),.012,'cyan',8)
        elif kind=='acid':    # 여러 구멍 분사 머리 + 이빨 물림
            P.lathe(c+X*(x-.02),X,ch([(.03,0),(.09*s,0),(.150*s,.10),(.155*s,.20*L),(.140*s,.22*L),(.125*s,.20*L),(.03,.20*L)],.004),'metal',32)
            for i in range(7):
                a=2*math.pi*i/6; d=V(0,math.cos(a),math.sin(a))*(.082*s if i<6 else 0); P.cyl(c+X*(x+.14*L)+d,c+X*(x+.27*L)+d,.024*s,'steel',14)
                with P.on('glow_barrel',(0,0,0),'barrel'): P.disc(c+X*(x+.268*L)+d,X,.016*s,.006,'cyan',seg=12)
            for i in range(4):
                a=math.pi/4+math.pi/2*i; d=V(0,math.cos(a),math.sin(a)); fin(P,c+X*(x+.0)+d*.155*s,nz(1,d[1]*.10,d[2]*.10),np.cross(X,d),[(-.05,-.045),(.24*L,-.040),(.38*L,.0),(.24*L,.040),(-.05,.045)],.034,'amber')
        else:                 # 납작하고 넓은 분사구
            P.hull([c+V(x-.02,y,z) for y in(-.07,.07) for z in(-.07,.07)]+[c+V(x+.30*L,y,z) for y in(-.055,.055) for z in(-.165*s,.165*s)],'metal',.008); P.box(c+X*(x+.31*L),(.03,.150,.36*s),'steel',.006); P.box(c+X*(x+.322*L),(.02,.06,.30*s),'dark',0)
            with P.on('glow_barrel',(0,0,0),'barrel'):
                for i in range(5): P.box(c+V(x+.330*L,0,(-.12+.06*i)*s),(.012,.045,.030),'cyan',0)
            for q in(-1,1): fin(P,c+V(x+.13*L,q*.085,0),(1,-q*.05,0),Z,[(-.13,-.075),(.15*L,-.145*s),(.20*L,-.10*s),(.20*L,.10*s),(.15*L,.145*s),(-.13,.075)],.028,'amber')
    P.muzzle(tuple(c+X*(x+.40*L)))
def layout(P,star):
    if star==3.5: P.beam((-.08,.10,.19),(-.08,.20,.19),.30,.16,'metal',.01,up=X); 
    with P.on('armor_tank',(-.1,.28,.19)):
        if star==3.5: tank(P,(-.42,.27,.19),(.20,.27,.19),.145,k=4)
        elif star==4: tank(P,(-.46,.225,.12),(.12,.225,.12),.100); tank(P,(-.40,.265,.30),(.18,.265,.30),.115); P.box((-.12,.33,.20),(.10,.05,.30),'metal',.008)
        elif star==4.5:
            for i in range(3): tank(P,(-.31+.21*i,.07,.20),(-.31+.21*i,.47-.05*i,.20),.098,k=2); 
            P.beam((-.40,.13,.20),(.22,.13,.20),.05,.24,'metal',.008)
        else:
            tank(P,(-.50,.25,.21),(.02,.25,.21),.165,k=4); tank(P,(.10,.10,.21),(.10,.42,.21),.082,k=2); wire(P,[(.02,.25,.21),(.05,.36,.21),(.09,.44,.21)],.025,'copper')
    feed(P,(.10 if star<5 else .14,.14,.30),(.30,.03,.27)); feed(P,(-.38,.12,.31),(-.40,-.06,.31),(-.09,0,.02),.018); feed(P,(.05,.14,.09),(.32,.03,.12),(.12,.05,-.01))
def chem(id,name,old,star,kind,desc,sig,L=1.,s=1.):
    def d(f):
        def g(P): body_(P); layout(P,star); nozzle_(P,kind,L,s); f(P)
        g.__doc__=desc; return hpart(id,name,'weapon','화학',star,family='화학',shape='chem',old=old,sig=sig)(g)
    return d
top_=lambda P,node,o,items:[P.on(node,o).__enter__()]
def fins(P,node,o,items):
    with P.on(node,tuple(o)):
        for u,v,q,t,tr,ln in items: fin(P,o,nz(*u),nz(*v),q,t,tr,ln,.016)
FQ=lambda L,h:[(-.04,-h*.5),(L*.6,-h*.6),(L,-h*.1),(L*.9,h*.25),(L*.5,h*.6),(-.04,h*.5)]
@chem('chem-salamander','살라만더','살라만더',3.5,'fire','살라만더: 통 등줄기를 따라 낮은 방열판 다섯 장','#ff8a4a',.95)
def _(P):
    with P.on('armor_ridge',(-.1,.42,.19)):
        for i in range(5): fin(P,(-.32+.11*i,.41,.19),nz(-.5,1,0),nz(1,.5,0),[(-.02,-.05),(.09,-.045),(.13+.01*(i%2),.0),(.07,.045),(-.02,.05)],.05,'amber' if i%2==0 else 'steel')
@chem('chem-blackmamba','블랙맘바','천둥북',3.5,'elec','블랙맘바: 통을 감은 두 가닥 굵은 전선관과 뒤로 길게 뻗은 접지 날','#a8d8ff')
def _(P):
    for k in range(2): P.hose([V(-.36+.13*i,.27+.165*math.sin(i*1.57+k*3.14),.19+.165*math.cos(i*1.57+k*3.14)) for i in range(5)],.024,'rubber' if k else 'copper')
    fins(P,'armor_tailfin',V(-.40,.10,.20),(((-1,.22,0),(.2,1,0),FQ(.42,.14),.036,'amber',((.04,0),(.30,0))),))
@chem('chem-wanggeomi','왕거미','왕거미',3.5,'acid','왕거미: 분사 머리 둘레로 꺾여 뻗은 여섯 지지 다리','#b7f27a',.9)
def _(P):
    with P.on('armor_struts',(.35,-.05,.19)):
        for i in range(6):
            a=math.pi/3*i+math.pi/6; d=V(0,math.cos(a),math.sin(a)*.75); 
            if d[2]<-.6: continue
            a0=C+X*.24+d*.12; a1=C+X*.34+d*.27; a2=C+X*.66+d*.20; P.beam(a0,a1,.035,.045,'metal',.004); P.beam(a1,a2,.030,.040,'steel',.004,w1=.014,h1=.018); P.cyl(a1-np.cross(X,d)*.03,a1+np.cross(X,d)*.03,.032,'amber',14)
@chem('chem-taipan','타이판','동장군',3.5,'ice','타이판: 두툼한 단열 덮개를 두른 통과 넓은 분사구','#cfeaff')
def _(P):
    with P.on('armor_jacket',(-.1,.27,.36)): 
        for i,x in enumerate((-.27,.05)): tile(P,(x,.40,.21),(0,1,.12),X,[[-.10,-.11],[.10,-.11],[.13,-.05],[.13,.06],[.10,.11],[-.10,.11],[-.13,.06],[-.13,-.05]],.045,deco=('vent_s',) if i else ('hazard',))
@chem('chem-mandragora','만드라고라','이프리트',4.0,'fire','만드라고라: 뒤에서 여러 갈래로 갈라져 나온 굵은 배기 관','#ff7a3a',1.0,1.08)
def _(P):
    with P.on('armor_stacks',(-.45,.2,.2)):
        for i,(y,z,h) in enumerate(((.10,.10,.40),(.05,.20,.55),(.12,.30,.36))): P.hose([V(-.38,y-.05,z),V(-.50,y,z),V(-.56,y+.14,z),V(-.60,y+h*.62,z+.01)],.042,'steel'); P.lathe((-.60,y+h*.60,z+.01),nz(-.15,1,0),ch([(.03,0),(.055,0),(.062,.08),(.05,.09),(.03,.02)],.003),'amber' if i==1 else 'metal',20)
@chem('chem-jimsae','짐새','뇌룡',4.0,'elec','짐새: 위로 비스듬히 겹친 좁은 깃 판 넉 장','#9fd8ff',.95)
def _(P): fins(P,'armor_plume',V(-.30,.34,.21),[((-1,.35+.32*i,.0),(.3,1,0),FQ(.50-.06*i,.10),.030,'amber' if i%2==0 else 'steel',((.05,0),(.34-.04*i,0)) if i%2==0 else None) for i in range(4)])
@chem('chem-jeongal','전갈','전갈',4.0,'acid','전갈: 뒤에서 위로 휘어 앞을 겨누는 마디 관과 그 끝의 보조 분사침','#c8f07a',.95,1.1)
def _(P):
    with P.on('armor_boom',(-.4,.2,.2)):
        p=[V(-.42+.0,.04,.21)]+[V(-.36-.20*math.sin(math.radians(t)),.34-.30*math.cos(math.radians(t))*1.0,.21) for t in(40,85,130)]+[V(-.36,.66,.21),V(-.16,.68,.21)]
        for i in range(len(p)-1): a,b=p[i],p[i+1]; d=b-a; P.beam(a+d*.06,b-d*.06,.095-.010*i,.12-.012*i,'paint2' if i%2 else 'metal',.010,up=Z); P.cyl(a-Z*.065,a+Z*.065,.045,'amber' if i==2 else 'steel',16)
        P.lathe(p[-1],X,ch([(.02,0),(.045,0),(.040,.08),(.012,.24),(.008,.24)],.002),'steel',16)
@chem('chem-basilisk','바실리스크','설인',4.0,'ice','바실리스크: 노즐 위로 솟은 삼각 방열 볏과 긴 노즐','#cfe3ff',1.2)
def _(P): fins(P,'armor_crest',V(.24,.10,.19),[((-.35-.5*i,1,0),(1,.3,0),[(-.03,-.07),(.20+.06*i,-.05),(.32+.05*i,.0),(.16,.06),(-.03,.07)],.040,'amber' if i==1 else 'steel',((.0,0),(.20,0)) if i==1 else None) for i in range(3)])
@chem('chem-apophis','아포피스','불사조',4.5,'fire','아포피스: 세 약액 통을 휘감아 앞으로 넘어가는 굵은 관','#ffb03a',.95)
def _(P):
    P.hose([V(-.42,.02,.33),V(-.30,.26,.34),V(-.14,.12,.33),V(.02,.30,.34),V(.18,.12,.33),V(.30,.06,.28)],.036,'steel'); fins(P,'armor_backfin',V(-.40,.34,.20),(((-.6,1,0),(1,.5,0),FQ(.40,.18),.044,'amber',((.04,0),(.29,0))),((-1,.40,0),(.4,1,0),FQ(.34,.14),.036,'steel',None)))
@chem('chem-jormungandr','요르문간드','묠니르',4.5,'elec','요르문간드: 무기 전체를 크게 감싸 도는 마디진 고리관(한 곳이 끊겨 있음)','#8fc8ff',1.05,1.1)
def _(P):
    with P.on('armor_coil',(-.1,.15,.2)):
        k=15
        for i in range(k):
            a=math.radians(-60+i*19.5); c=V(-.10+.44*math.cos(a),.17+.36*math.sin(a),.335); d=V(-.44*math.sin(a),.36*math.cos(a),0); d=unit(d); n=np.cross(d,Z); s=.60+.40*math.sin(math.pi*min(1,(i+2)/k)); P.box(c,(.098,.085*s,.075*s),'paint' if i%3 else 'amber',.012,(d,n,Z)); 
            if i%3==1: glow(P,c+Z*.0385*s,d,n,Z,.045,.016)
        for a in(20,100,195): a=math.radians(a); P.beam((-.10+.28*math.cos(a),.17+.22*math.sin(a),.25),(-.10+.42*math.cos(a),.17+.34*math.sin(a),.33),.05,.05,'metal',.005)
@chem('chem-hydra','히드라','히드라',4.5,'acid','히드라: 큰 분사 머리 하나와 관으로 이어진 작은 분사 머리 넷','#a8f07a',.9)
def _(P):
    with P.on('armor_heads',(.3,.1,.2)):
        for i,(y,z,L) in enumerate(((.36,.13,.74),(.30,.33,.64),(.16,.43,.56),(-.30,.25,.60))):
            P.hose([V(.12,y*.45,z*.7+.05),V(.24,y*.95,z),V(.38,y*1.05,z),V(L-.10,y,z)],.030,'metal'); c=V(L-.10,y,z); P.lathe(c,X,ch([(.02,0),(.045,0),(.072,.06),(.072,.12),(.05,.13),(.02,.10)],.003),'paint2',20); P.ring(c,.07,.076,.018,'amber')
            with P.on('glow_armor_heads',(0,0,0),'armor_heads'): P.disc(c+X*.115,X,.044,.012,'cyan',seg=16)
@chem('chem-nidhogg','니드호그','이미르',4.5,'ice','니드호그: 노즐을 위아래로 문 톱니 물림판','#cfeaff',1.05)
def _(P):
    for s in(1,-1):
        with P.on('armor_jaw_'+('T' if s>0 else 'B'),(.3,-.05+s*.16,.19)):
            fin(P,C+V(.26,s*.150,0),(1,s*.10,0),Z,[(-.06,-.10),(.40,-.13),(.52,-.04),(.52,.04),(.40,.13),(-.06,.10)],.040,'amber',((.0,0),(.36,0)) if s>0 else None,.018)
            for i in range(4):
                for z in(-.085,.085): P.hull([C+V(.44+.085*i+a,s*(.155+.008*i),z+b) for a in(-.026,.026) for b in(-.018,.018)]+[C+V(.47+.085*i,s*.095,z)],'steel',.003)
@chem('chem-yeomra','염라','염라',5.0,'fire','염라: 통을 두른 각진 테와 뒤로 넓게 펼친 판결문 같은 세로 판 여섯 장','#ff6a3a',1.1,1.2)
def _(P):
    with P.on('armor_slats',(-.45,.3,.2)):
        P.beam((-.50,.05,.20),(-.56,.32,.20),.20,.08,'metal',.01,up=X)
        for i in range(6): L=(.36,.46,.52,.50,.42,.32)[i]; z=.05+.062*i; fin(P,(-.55-.012*(i%2),.22,z),nz(-.08,1,(z-.2)*1.1),nz(1,.3,0),[(-.16,-.06),(L*.85,-.06),(L,.0),(L*.85,.06),(-.16,.06)],.026,'amber' if i%2==0 else 'steel',((-.02,0),(L*.70,0)) if i%2==0 else None)
@chem('chem-zeus','제우스','제우스',5.0,'elec','제우스: 노즐 위아래로 번개처럼 꺾인 긴 전극 두 줄, 뒤의 큰 절연 고리 탑','#8fd8ff',1.1,1.15)
def _(P):
    for s in(1,-1):
        with P.on('armor_bolt_'+('T' if s>0 else 'B'),(.3,s*.2,.19)):
            p=[C+V(.20,s*.17,0),C+V(.42,s*.30,0),C+V(.50,s*.21,0),C+V(.72,s*.31,0),C+V(.78,s*.22,0),C+V(1.02,s*.19,0)]
            for i in range(5): a,b=p[i],p[i+1]; d=unit(b-a); P.beam(a-d*.02,b+d*.02,.050-.004*i,.070-.008*i,'paint2' if i%2==0 else 'steel',.006,up=Z); 
            for i in(0,2): m=(p[i]+p[i+1])/2; d=unit(p[i+1]-p[i]); glow(P,m+Z*.028,d,np.cross(Z,d),Z,.12,.018)
            for q in p[1:4]: P.cyl(q-Z*.035,q+Z*.035,.032,'amber',14)
    with P.on('armor_tower',(-.40,.4,.2)):
        for i in range(5): P.lathe((-.33-.0*i,.42+.062*i,.21),nz(-.25,1,0),ch([(.02,0),(.105-.012*i,0),(.115-.012*i,.016),(.105-.012*i,.032),(.02,.032)],.003),'copper' if i%2==0 else 'paint2',26)
        P.cyl((-.31,.40,.21),(-.40,.76,.21),.030,'steel',14)
        with P.on('glow_armor_tower',(0,0,0),'armor_tower'): P.lathe((-.405,.75,.21),Y,[(.0,0),(.04,.015),(.05,.045),(.04,.075),(.0,.09)],'cyan',18)
@chem('chem-beelzebub','벨제붑','벨제붑',5.0,'acid','벨제붑: 육각 구멍이 뚫린 넓은 두 장 겹날개와 부푼 분사 머리','#d0ff6a',.95,1.25)
def _(P):
    for s,z in((1,.32),(-1,.10)):
        with P.on('armor_wing_'+('O' if s>0 else 'I'),(-.30,.34,z)):
            for i,(L,a) in enumerate(((.66,.62),(.50,.10))):
                d=nz(-1,a,s*.22); v=nz(*np.cross(V(0,0,1),d))*-1; o=V(-.28,.34-.04*i,z); fin(P,o,d,v,[(-.04,-.05),(L*.40,-.13),(L*.85,-.12),(L,-.02),(L*.80,.08),(L*.3,.07),(-.04,.05)],.026,'amber' if i==0 else 'steel'); n=np.cross(d,v)
                for x,y,r in((.30,-.03,.050),(.50,-.045,.055),(.70,-.03,.048),(.85,-.03,.026)):
                    for sg in(1,-1): P.prism(ngon(6,r*L/.66),.004,o+d*L*x+v*y+n*sg*.0185,d*1.,v*sg,n*sg,'dark',0)
                    with P.on('glow_armor_wing_'+('O' if s>0 else 'I'),(0,0,0),'armor_wing_'+('O' if s>0 else 'I')):
                        for sg in(1,-1): P.prism(ngon(6,r*.62*L/.66),.006,o+d*L*x+v*y+n*sg*.0185,d*1.,v*sg,n*sg,'cyan',0)
@chem('chem-medusa','메두사','메두사',5.0,'ice','메두사: 통에서 앞으로 굽이쳐 쏟아지는 일곱 갈래 냉각관과 넓은 분사구','#bff0ff',1.1,1.1)
def _(P):
    with P.on('armor_tubes',(.0,.4,.2)):
        for i in range(7):
            z=.04+.052*i; h=(.46,.58,.52,.66,.56,.60,.44)[i]; e=(.42,.56,.50,.66,.54,.60,.40)[i]; w=.045*(-1)**i; P.hose([V(-.30+.03*i,.34,.08+.036*i),V(-.20+.03*i,h+.02,z),V(.05,h,z+w*.4),V(e*.55,h*.62,z-w*.4),V(e*.8,h*.72,z),V(e,h*.52,z)],.021,'steel' if i%2 else 'copper'); c=V(e,h*.52,z); P.lathe(c-X*.02,nz(1,-.5,0),ch([(.01,0),(.030,0),(.034,.05),(.014,.09),(.01,.09)],.002),'amber' if i%2==0 else 'metal',14)
