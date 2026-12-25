"""높은 등급 방패 4종. 파일 좌표. 판은 체험판 방패 벽과 같은 자리(가운데 약 x .62, y .6, z .6)에 살짝 바깥으로 돌아서 있고, 노드 shield·anchor·latch_0~2 도 같게"""
from guns import *
from heads import arcfin
W0=T(.60,.55,.62)@R(Y,-16)   # 판 좌표: 앞 +x, 위 +y, 옆 +z
def frame_(P,h=.9):
    base(P); P.hull([(x,y,z) for x in(-.13,.18) for y in(-.12,.12) for z in(.06,.24)],'metal',.014)
    with P.on('armor_arm',(.1,0,.26)): tile(P,(.02,0,.245),Z,Y,[[-.14,-.10],[.12,-.10],[.16,.0],[.12,.10],[-.14,.10]],.034,deco=('hazard',))
    P.drum((.20,.0,.20),Z,.10,.18,8); 
    for q,y in((.12,.95),(.40,.98),(.30,.10)): cyl2(P,(.20,.04,q*.6+.10),(.53,y,q+.12),.042,.55,Z,'dark')
    P.beam((.20,0,.20),(.54,.45,.50),.14,.12,'metal',.012)
def back(P,poly,t=.05):
    q=np.array(poly,float); P.prism(ccw(q),t,(-.07,0,0),Z,Y,V(-1,0,0),'metal',.008)
    P.box((-.13,.35,0),(.05,.10,.9),'steel',.008); P.box((-.13,-.40,0),(.05,.10,.8),'steel',.008); P.box((-.125,0,-.05),(.05,.9,.14),'dark',.01)
def pan(P,node,poly,x=0.,t=.07,trim='amber',line=None,deco=(),nrm=(1,0,0),lw=.026):
    q=np.array(poly,float); c=q.mean(0)
    with P.on(node,(x,c[1],c[0]),'shield'):
        fin(P,(x,c[1],c[0]),V(0,0,-1),Y,[(-(a-c[0]),b-c[1]) for a,b in q],t,trim)
        s=math.sqrt(area2(ccw(q)))
        G_=lambda p,z,h,mt,b=.003,tp=0: P.prism(ccw(np.array([(-(m-c[0]),n-c[1]) for m,n in p])),h,(x+z,c[1],c[0]),V(0,0,-1),Y,X,mt,b,tp) if p is not None and len(p)>2 else None
        a1=inset2(ccw(q),s*.13); a2=inset2(ccw(q),s*.13+.012)   # 가운데 덧판 한 겹: 어두운 틈 + 짙은 판 + 볼트
        if a2 is not None:
            G_(a1,t*.40,.022,'dark'); G_(a2,t*.40,.040,'paint2',.004,.012)
            if 'bolts' in deco:
                for m,n in a2: m,n=m+(c[0]-m)*.10,n+(c[1]-n)*.10; P.bolt((x+t*.40+.040,n,m),X,.013)
        if line is None and s>.30:
            for k in range(3): P.box((x+t*.40+.044,c[1]+s*.10*(k-1),c[0]),(.012,s*.045,min(s*.34,(q[:,0].max()-q[:,0].min())*.48)),'dark',.002)
        if line is not None: m0,m1=(V(x+t*.40+.040,b,a) for a,b in line); dd=unit(m1-m0); glow(P,(m0+m1)/2,dd,np.cross(X,dd),X,np.linalg.norm(m1-m0),lw)
        for d in deco:
            if d=='hazard': P.hazard((x+t*.80,q[:,1].min()+s*.10,c[0]),V(0,0,-1),Y,X,min(s*.6,(q[:,0].max()-q[:,0].min())*.62),.050,5)
            if d=='bolts':
                r=inset2(ccw(q),.045)
                for a,b in r: P.bolt((x+t*.55,b,a),X,.018)
def nodes(P,poly):
    q=np.array(poly); zi=q[:,0].min()
    for i,y in enumerate((-.42,.02,.46)):
        with P.on('latch_%d'%i,(.05,y,zi+.02),'shield'): P.hull([(x,y+a,z) for x in(.01,.09) for a in(-.05,.05) for z in(zi+.10,zi-.10)],'brass',.008); P.cyl((.05,y,zi-.10),(.05,y+.0,zi-.02),.05,'steel',14); P.bolt((.092,y,zi+.05),X,.022)
    with P.on('anchor',(0,q[:,1].min()+.06,0),'shield'):
        for z in(-.30,0,.30): P.lathe((0,q[:,1].min()+.08,z),V(0,-1,0),ch([(.01,0),(.05,0),(.05,.05),(.006,.20)],.003),'steel',14)
def shield(id,name,star,desc,sig):
    def d(f):
        def g(P):
            frame_(P)
            with P.on('shield',(.30,0,.31)):
                with P.at(W0): f(P)
        g.__doc__=desc; return hpart(id,name,'weapon','방패',star,family='방패',shape='shield',sig=sig)(g)
    return d
@shield('shield-phalanx','팔랑크스',3.5,'팔랑크스: 서로 겹친 좁고 긴 판 넉 장이 부채처럼 어긋나 선 벽, 앞으로 짧은 창끝 셋','#dfeaff')
def _(P):
    O=[(-.62,-.85),(.55,-.85),(.66,-.70),(.66,.75),(.50,.95),(-.50,.95),(-.62,.80)]; back(P,O); nodes(P,O)
    for i in range(4): z=-.47+.315*i; h=.92+.06*(i%2); pan(P,'armor_pan%d'%i,[(z-.175,-.80-.03*(i%2)),(z+.175,-.86+.05*(i%2)),(z+.185,h-.14),(z+.0,h+.05),(z-.185,h-.14)],.015+.045*(i%2),.07,'amber' if i%2==0 else 'steel',((z,-.35),(z,.35)) if i%2==0 else None,('hazard',) if i%2 else ('bolts',))
    for z in(-.31,.0,.31): P.cyl((.03,.12,z),(.20,.12,z),.040,'metal',16); P.lathe((.20,.12,z),X,ch([(.01,0),(.055,0),(.045,.04),(.006,.24)],.003),'steel',16)
@shield('shield-sacheonwang','사천왕',4.0,'사천왕: 서로 다른 모양의 네 큰 판을 가운데 기둥이 물고 있는 벽','#ffcf6a')
def _(P):
    O=[(-.60,-.80),(-.45,-.95),(.45,-.95),(.68,-.72),(.68,.70),(.50,.95),(-.45,.95),(-.60,.80)]; back(P,O); nodes(P,O)
    pan(P,'armor_hi',[(-.60,.09),(-.07,.09),(-.07,.90),(-.20,1.08),(-.48,1.00),(-.62,.78)],.02,.085,'amber',((-.34,.30),(-.34,.75)),('bolts',)); pan(P,'armor_hi2',[(.07,.09),(.70,.09),(.72,.62),(.52,.92),(.07,.86)],.03,.075,'amber',None,('hazard','bolts')); pan(P,'armor_lo',[(-.60,-.09),(-.07,-.09),(-.07,-.92),(-.42,-.92),(-.62,-.70)],.03,.075,'amber',None,('hazard','bolts')); pan(P,'armor_lo2',[(.07,-.09),(.70,-.09),(.70,-.66),(.50,-.98),(.22,-1.02),(.07,-.90)],.02,.085,'amber',((.38,-.30),(.38,-.70)),('bolts',))
    with P.on('armor_boss',(.1,0,0),'shield'): P.box((.06,0,0),(.12,1.9,.10),'metal',.012); P.box((.06,0,0),(.12,.10,1.28),'metal',.012); P.prism(ngon(8,.19,math.pi/8),.10,(.07,0,0),Z,Y,X,'paint2',.012); P.prism(ngon(8,.13,math.pi/8),.03,(.165,0,0),Z,Y,X,'amber',.004); P.prism(ngon(8,.10,math.pi/8),.04,(.17,0,0),Z,Y,X,'dark',.004); glow(P,(.212,0,0),Y,-Z,X,.11,.026)
@shield('shield-hyeonmu','현무',4.5,'현무: 크기가 다른 육각 판이 겹겹이 물려 불룩하게 솟은 벽','#8fe8c8')
def _(P):
    O=[(-.60,-.62),(-.30,-.98),(.35,-.98),(.70,-.60),(.70,.62),(.35,.98),(-.30,.98),(-.60,.62)]; back(P,O); nodes(P,O)
    P.lathe((-.03,0,.05),X,[(.0,0),(.60,0),(.40,.07),(.0,.09)],'dark',8)
    H=((.05,.02,.34,.10,'amber'),(-.33,.40,.29,.05,'amber'),(.44,.40,.29,.05,'steel'),(-.33,-.38,.29,.05,'steel'),(.44,-.38,.29,.05,'amber'),(.05,.76,.25,.02,'steel'),(.05,-.74,.25,.02,'amber'))
    for i,(z,y,r,x,t) in enumerate(H): pan(P,'armor_hex%d'%i,[(z+a,y+b) for a,b in ngon(6,r)],x,.085,t,((z-r*.45,y),(z+r*.45,y)) if i in(0,1,4) else None,('bolts',),lw=.030 if i==0 else .022)
@shield('shield-achilles','아킬레우스',5.0,'아킬레우스: 가운데 높은 능선에서 좌우로 접힌 다섯 겹 판, 위로 솟은 두 뿔 같은 모서리(바깥쪽이 더 높음), 약점처럼 비워 둔 아래 모서리','#ffe08a')
def _(P):
    O=[(-.58,-.70),(-.30,-1.00),(.30,-1.00),(.62,-.55),(.70,.60),(.45,.95),(-.45,.95),(-.60,.65)]; back(P,O); nodes(P,O)
    pan(P,'armor_wingI',[(-.64,-.55),(-.12,-.80),(-.12,.95),(-.46,1.22),(-.70,.70)],.01,.08,'amber',((-.40,-.20),(-.40,.70)),('bolts',)); pan(P,'armor_wingO',[(.12,-.80),(.52,-.42),(.78,.60),(.72,1.42),(.12,.95)],.01,.08,'amber',((.44,-.05),(.52,.85)),('bolts',))
    pan(P,'armor_midI',[(-.50,-.30),(-.08,-.62),(-.08,.80),(-.34,.90),(-.54,.45)],.075,.07,'steel'); pan(P,'armor_midO',[(.08,-.62),(.42,-.25),(.58,.46),(.42,.90),(.08,.80)],.075,.07,'steel')
    with P.on('armor_ridge',(.15,0,0),'shield'): plate_(P,[(.06,y,z) for y,z in((-.86,0),(-.40,.20),(-.40,-.20),(.66,.22),(.66,-.22),(1.08,0))]+[(.24,-.30,0),(.27,.45,0),(.16,.86,0)],.050,skip=lambda m:m[0]<-.3,deco=lambda m,s,i:['slits'] if i<2 else []); 
    with P.on('armor_ridge',(.15,0,0),'shield'): seam(P,(.316,-.10,0),(.322,.40,0),X,.034)
@hpart('mount-back','등 무기 받침','weapon','받침',3.5,family='받침',shape='mount',sig='#cfd8e6')
def back_mount(P):
    """인간형·스텔스형 바디의 등 무기 받침 기둥. 원점 = 무기 붙는 면(바깥 +z), 아래 끝은 몸통 속으로 들어감. 무기를 달았을 때만 보이면 됨"""
    P.side_mount((0,0,0),1,.165,.05); P.hull([(x,y,z) for x in(-.13,.13) for y in(-.13,.13) for z in(-.15,-.045)],'metal',.016)
    P.beam((0,-.10,-.10),(-.03,-.92,-.07),.17,.11,'metal',.012,up=Z); P.beam((.02,-.16,-.10),(-.01,-.60,-.08),.20,.07,'paint2',.010,up=Z)
    cyl2(P,(.12,-.02,-.10),(.10,-.66,-.08),.030,.5,Z,'dark')
    with P.on('armor_post',(-.0,-.35,-.02)): tile(P,(.0,-.36,-.035),Z,Y,[[-.075,-.20],[.075,-.20],[.10,.10],[.05,.18],[-.05,.18],[-.10,.10]],.032,deco=('hazard',))
    P.drum((0,0,-.10),X,.085,.30,8)
