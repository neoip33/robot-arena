"""정식판 낮은·중간 부품 공용 조립 도구. 좌표는 게임 기준(옆 x, 위 y, 앞 z), 길이 1 = 바디 폭 1 = 2.4m.
pl.py(체험판 겉모습 도구) 위에 큰 덩어리 장갑, 날개, 배기통, 방열판, 탱크 같은 묶음을 얹는다"""
from pl import *
_A=kit.Part.armor; kit.SCR.update(paint=.34,paint2=.40)
SZ={.5:.88,1:.91,1.5:.94,2:.97,2.5:1.0,3:1.03}
INFO={}
def reg(id,**kw):
    """부품 등록. kw = 이름, 성, 부위, 종류, 결합 자리"""
    def d(f):
        def mk():
            P=P2(id,id,2.5,'x'); P.sty=None; P.sock={}
            with P.at(G2F): f(P)
            P.order=[n for n in P.order if P.nodes[n]['v'] or any(m['parent']==n for m in P.nodes.values()) or n=='base']; P.nodes={n:P.nodes[n] for n in P.order}
            return P
        PARTS[id]=mk; INFO[id]=dict(id=id,**kw); return f
    return d
def A(P,pts,gold=True,**k):
    old=getattr(P,'rimmat','dark'); P.rimmat='amber' if gold else 'dark'; k={**dict(t=.032,layers=1,overlay=1,rim=.012 if gold else .010,bolt=.010,step=.14),**k}; _A(P,pts,**k); P.rimmat=old
def ring(y,w,f,b,c=.08,cb=None,z0=0):
    """높이 y의 여덟모 단면: 옆 반폭 w, 앞 f, 뒤 -b, 모서리 c"""
    cb=c if cb is None else cb; f+=z0; b-=z0
    return [(s*x,y,z) for s in(1,-1) for x,z in((w,f-c),(w-c,f),(w-cb,-b),(w,-b+cb))]
def grp5(n,c):
    if n[1]>.80: return 'T'
    if n[1]<-.80: return None
    if n[2]>.62: return 'F'
    if n[2]<-.62: return 'B'
    return 'R' if n[0]>0 else 'L'
def shellset(P,nm,pts,keep='FBLRT',gold='FBLR',base='dark',group=grp5,par='base',deco=None,inner=.965,**k):
    """볼록 덩어리를 어두운 속 + 떼어지는 판(armor_이름_F/B/L/R/T)으로 감쌈"""
    Q=np.array(pts,float); c=Q.mean(0); P.hull(c+(Q-c)*inner,base,.008)
    vs,fs,ns=facets(pts); cur=P.cur
    for g in keep:
        F=[i for i,(f,n) in enumerate(zip(fs,ns)) if group(n,vs[f].mean(0))==g]
        if not F: continue
        cc=np.mean([vs[fs[i]].mean(0) for i in F],0)
        with P.on('armor_%s_%s'%(nm,g),tuple(cc),cur):
            P.rng.seed(7 if g in 'LR' else ord(g)); A(P,pts,gold=g in gold,core=None,group=lambda n,c:g if group(n,c)==g else None,**{**({'deco':(lambda m,sz,i,g=g:deco(g,m,sz))} if deco else {}),**k})
def fin(P,name,poly,c,n,up,t=.030,line=None,par='base',clamp=None,both=True,mat='paint'):
    """날개판: 밝은 쇠 테 + 양면 칠 + 빛 줄. poly는 (오른쪽, 위) 좌표"""
    u,v,n=basis(n,up); c=V(c); q=ccw(np.array(poly,float))
    with P.on(name,tuple(c),par):
        P.prism(q,t*.9,c-n*t*.45,u,v,n,'steel',.004); r=inset2(q,.014)
        for s in((1,-1) if both else(1,)):
            P.prism(r if s>0 else r*[-1,1],t*.42,c+n*s*t*.38,u*s,v,n*s,mat,0,taper=t*.25)
            r2=inset2(r,.034)
            if r2 is not None and area2(r2)>.004: P.prism(r2 if s>0 else r2*[-1,1],t*.20,c+n*s*t*.80,u*s,v,n*s,'paint2',0,taper=t*.12)
            if line:
                a,b,h=line; a,b=V(a),V(b); d=unit(b-a); m=(a+b)/2; du=u*d[0]+v*d[1]; glow(P,c+u*m[0]+v*m[1]+n*s*t*.98,du,np.cross(n*s,du),n*s,np.linalg.norm(b-a),h)
        if clamp:
            for k in clamp: p=c+u*k[0]+v*k[1]; P.disc(p-n*t*1.1,n,k[2],t*2.2,'metal',seg=20); P.bolt(p+n*t*1.1,n,k[2]*.45); P.bolt(p-n*t*1.1,-n,k[2]*.45)
def stack(P,a,b,r,cap=0,shield=True):
    """배기통: 그을린 관 + 구멍 뚫린 덮개 + 놋쇠 고리"""
    a,b=V(a),V(b); d=unit(b-a); L=np.linalg.norm(b-a); P.lathe(a,d,ch([(r*.70,0),(r,0),(r,L),(r*.70,L)],.004),'metal',26); P.disc(a+d*L*.88,d,r*.72,.006,'rubber',seg=20)
    P.ring(a,L*.04,r*1.16,.030,'brass',axis=d); P.ring(a,L-.022,r*1.12,.022,'steel',axis=d)
    if shield:
        u,v,_=frame(d)
        for i in range(8):
            w=2*math.pi*i/8; e=u*math.cos(w)+v*math.sin(w); P.box(a+d*L*.52+e*r*1.08,(r*.52,L*.62,.012),'steel',.003,(np.cross(d,e),d,e)); P.box(a+d*L*.52+e*(r*1.08+.007),(r*.20,L*.44,.004),'rubber',0,(np.cross(d,e),d,e))
def tank(P,a,b,r,mat='paint2',bands=2):
    a,b=V(a),V(b); d=unit(b-a); L=np.linalg.norm(b-a); P.lathe(a,d,ch([(.01,0),(r*.6,.004),(r*.92,r*.28),(r,r*.55),(r,L-r*.55),(r*.92,L-r*.28),(r*.6,L-.004),(.01,L)],.003),mat,30)
    for i in range(bands): x=L*(i+1)/(bands+1); P.ring(a,x-.016,r*1.05,.032,'metal',axis=d); P.ring(a,x-.005,r*1.075,.010,'amber',axis=d)
    P.cyl(b-d*.004,b+d*r*.35,r*.28,'brass',14)
def radiator(P,c,n,up,w,h,k=8,t=.05,line=True):
    """방열판: 두꺼운 틀 안에 세로 날"""
    u,v,n=basis(n,up); c=V(c); P.box(c-n*t*.3,(w,h,t*.6),'dark',.004,(u,v,n))
    for s in(1,-1): P.box(c+v*s*(h/2-.014),(w+.02,.028,t),'metal',.004,(u,v,n)); P.box(c+u*s*(w/2-.004),(.024,h+.006,t*1.08),'amber',.003,(u,v,n))
    for i in range(k): P.box(c+u*((i+.5)/k-.5)*(w-.05)+n*t*.12,(.012,h-.05,t*.7),'steel',0,(u,v,n))
    if line: glow(P,c-v*(h/2-.014)+n*t*.5,u,v,n,w*.55,.010)
def bars(P,pts,r=.022,mat='metal',nodes=True):
    """둥근 보호대(관을 이어 붙인 우리)"""
    for a,b in zip(pts,pts[1:]): P.cyl(a,b,r,mat,12)
    for p in pts[(0 if nodes else 1):(None if nodes else -1)]: P.lathe(V(p)-V(0,r*1.25,0),Y,[(.004,0),(r*.9,r*.25),(r*1.3,r*1.25),(r*.9,r*2.25),(.004,r*2.5)],'steel',12,False)
def hexcore(P,c,n,r=.10,kind=0):
    """가슴 동력부. 0 세모 격자, 1 가로 살, 2 벌집, 3 세로 홈, 4 겹 고리(작게)"""
    n=unit(V(n)); u,v,n=basis(n,Y); c=V(c); P.prism(ngon(8,r*1.32,math.pi/8),.030,c,u,v,n,'metal',.005); P.prism(ngon(8,r*1.16,math.pi/8),.010,c+n*.028,u,v,n,'amber',.002); P.prism(ngon(8,r*1.02,math.pi/8),.012,c+n*.030,u,v,n,'dark'); k=P.cur
    with P.on('glow_'+k,(0,0,0),k): P.prism(ngon(8,r*.90,math.pi/8),.004,c+n*.042,u,v,n,'cyan')
    z=c+n*.048
    if kind==0:
        for i in range(3): a=math.pi*i/3; e=u*math.cos(a)+v*math.sin(a); P.box(z,(r*1.9,r*.16,.012),'metal',.002,(e,np.cross(n,e),n))
        P.disc(z,n,r*.30,.016,'steel',seg=18)
    if kind==1:
        for i in range(4): P.box(z+v*(i-1.5)*r*.46,(r*1.8*(1-.08*abs(i-1.5)),r*.24,.014),'metal',.002,(u,unit(v+n*.5),np.cross(u,unit(v+n*.5))))
    if kind==2:
        for i in range(-1,2):
            for j in range(-1,2):
                p=z+u*(i*r*.56+(j%2)*r*.28)+v*j*r*.50
                if np.linalg.norm(p-z)<r*.85: P.lathe(p,n,[(r*.20,0),(r*.29,0),(r*.29,.012),(r*.20,.012)],'metal',6)
    if kind==3:
        for i in range(5): P.box(z+u*(i-2)*r*.40,(r*.17,r*1.7*(1-.08*abs(i-2)),.014),'metal',.002,(u,v,n))
    if kind==4: P.lathe(z,n,[(r*.42,0),(r*.60,0),(r*.60,.014),(r*.42,.014)],'metal',24); P.disc(z,n,r*.22,.014,'steel',seg=16)
    P.boltring(c+n*.030,n,r*1.24,8,.008)
def bodybase(P,sock,yk=1):
    """바디 공통: 허리 톱니 링, 목 링, 옆 결합판"""
    P.waist_bottom()
    with P.at(T(0,0,-.06)): P.neck(.79)
    P.cyl((0,.05,-.02),(0,.78,-.05),.17,'dark',24)
    for s in(1,-1):
        x,y,z=sock
        with P.at(T(s*x,y,z),R(Y,90*s)): P.side_mount((0,0,0),1)
def B(id,name,star,kind,side,**kw):
    k={'humanoid':'인간형','turret':'포탑형','core':'스텔스형'}[kind]
    so=dict(waist_mount=([0,0,0],[0,-1,0],.67),neck_socket=([0,.79,-.06],[0,1,0],.38))
    for n,s in(('R',-1),('L',1)):
        so['arm_'+n]=([s*side[0],side[1],side[2]],[s,0,0],.35)
        if kind=='turret': so['roof_'+n]=([s*kw.get('roof',(.46,1.5,-.16))[0],*kw.get('roof',(.46,1.5,-.16))[1:]],[s,0,0],.35); so['aux_'+n]=([s*.66,.2,.3],[s,0,0],.35)
    return reg(id,name=name,star=star,part='body',type={'humanoid':'표준','turret':'중장갑','core':'경량'}[kind],bodyType=kind,sockets=so)

def waistgear(P,y1,w=.30,f=.26,b=.26,n=3):
    """드러난 허리: 어두운 기둥, 겹 고리, 버티는 유압, 전선"""
    P.lathe((0,.07,0),Y,ch([(.02,0),(.235,0),(.215,y1-.07),(.02,y1-.07)],.004),'dark',40)
    for i in range(n): y=.10+(y1-.12)*(i+.5)/n; P.lathe((0,y,0),Y,ch([(.20,0),(.250,0),(.250,.026),(.20,.026)],.004),'metal',44)
    for s in(1,-1):
        for z in(f*.72,-b*.72): cyl2(P,(s*w*.72,.07,z),(s*w*.86,y1+.06,z*1.12),.030,.5,X,'dark')
        wire(P,[(s*.10,.08,f*.86),(s*.15,(y1+.07)/2,f*1.05),(s*.10,y1+.05,f*.95)],.014,'copper')
def block(P,nm,pts,gold=True,base='metal',par='base',deco=None,group=None,skip=None,**k):
    """덩어리 하나 = 떼어지는 판 하나(금색 테가 가장자리를 한 바퀴 돎)"""
    c=np.mean(np.array(pts,float),0)
    with P.on('armor_'+nm,tuple(c),par): A(P,pts,gold=gold,core=base,group=group,skip=skip,deco=(lambda m,sz,i:deco(m,sz)) if deco else None,**k)
def pecs(P,n,x=(.045,.45),y=(.42,.72),z=.44,slope=.14,back=.02,deco=None,gold=True,**k):
    """가슴 반쪽: 가운데가 앞으로 나온 쐐기. n 쪽 x>0에서 부름"""
    x0,x1=x; y0,y1=y; ym=y0+(y1-y0)*.42
    pts=[(x0,ym,z),(x0+.02,y0,z-.07),(x1*.62,y0-.02,z-.10),(x1,ym-.02,z-.17),(x1,ym+.05,z-.18),(x1-.04,y1,z-slope-.12),(x0+.03,y1+.02,z-slope),(x0,ym+.08,z),(x1*.55,ym+.03,z-.02),(x0,y0,back),(x1-.05,y0,back),(x1,ym,back),(x1-.05,y1,back),(x0,y1+.02,back)]
    block(P,'chest_'+n,pts,gold,skip=lambda m:m[2]<-.3 or m[0]<-.6 or (m[1]<-.75 and m[2]<.3),deco=deco,**k)
def backblock(P,y0=.36,y1=.74,w=.38,z=-.40,deco=('vent',)):
    pts=[(s*q,y,zz) for s in(1,-1) for q,y,zz in((w,y0+.06,z+.12),(w-.08,y0,z+.06),(w-.06,y0+.05,z),(w-.06,y1-.10,z-.02),(w,y1-.08,z+.12),(w-.08,y1,z+.10),(w-.08,y0,-.02),(w,y0+.06,-.02),(w,y1-.08,-.02),(w-.08,y1,-.02))]
    block(P,'back',pts,skip=lambda m:m[2]>.4,deco=lambda m,sz:list(deco) if m[2]<-.8 else ['slits'] if abs(m[0])>.8 else [])
def spine(P,w=.34,y0=.30,y1=.78,f=.22,b=.24):
    """가슴 안쪽 어두운 뼈대와 갈비"""
    P.hull(ring(y0,w*.82,f*.9,b*.9,.07)+ring((y0+y1)/2,w,f,b,.08)+ring(y1-.02,w*.86,f*.8,b*.9,.07),'dark',.008)
    for s in(1,-1):
        for i in range(3): y=y0+.09+i*(y1-y0-.14)/2.6; P.box((s*w*1.0,y,0),(.05,.030,(f+b)*.8),'metal',.005)
def tasset(P,n,x=.225,y=.10,z=.285,w=.15,h=.10,yaw=.42,deco=('slits',),nm='tasset'):
    with P.on('armor_%s_%s'%(nm,n),(x,y,z)): tile(P,(x,y,z),(yaw,.05,1),Y,[[-w*.88,h*.9],[w*.88,h*.9],[w,0],[w*.55,-h],[-w*.72,-h],[-w,0]],.040,deco=deco,clips=(0,),gold=True)
def housing(P,c,r=.10,kind=0,n=(0,.02,1),d=.10):
    """가운데 동력부 받침"""
    c=V(c); n=unit(V(n)); u,v,_=basis(n,Y)
    with P.on('armor_core',tuple(c)): P.prism(ngon(8,r*1.55,math.pi/8),d,c-n*d,u,v,n,'dark',.006); P.prism(ngon(8,r*1.60,math.pi/8),.024,c-n*.030,u,v,n,'metal',.004); hexcore(P,c,n,r,kind)
def backtiles(P,y=.10,z=-.27,w=.13,plate=None):
    """뒤 허리 덮개 두 장, 등 가운데 덧판"""
    def side(n):
        with P.on('armor_tassetb_'+n,(.21,y,z)): tile(P,(.205,y,z),(.45,.05,-1),Y,[[-w*.88,.08],[w*.88,.08],[w,0],[w*.55,-.09],[-w*.72,-.09],[-w,0]],.036,deco=('slits',),gold=True)
    sides(P,side)
    if plate:
        yy,zz,ww,hh=plate
        with P.on('armor_pack',(0,yy,zz)): tile(P,(0,yy,zz),(0,.05,-1),Y,[[-ww,hh*.55],[-ww*.7,hh],[ww*.7,hh],[ww,hh*.55],[ww,-hh*.55],[ww*.7,-hh],[-ww*.7,-hh],[-ww,-hh*.55]],.044,deco=('vent',),clips=(1,5),gold=True)
def finish_mount(P,sock,L=.0):
    """포탑형 옆·지붕·보조 받침"""
def mountpad(P,p,n,r=.175,arm=None,up=Y):
    """무기 받침 하나: 어두운 바닥 + 볼트 링. arm = 뻗어 나오는 팔의 시작점"""
    p=V(p); n=unit(V(n)); 
    if arm is not None: a=V(arm); P.beam(a,p-n*.05,.17,.15,'metal',.010,up=up,w1=.20,h1=.20); P.cyl((a+p)/2-V(0,.09,0),(a+p)/2+V(0,.09,0),.04,'steel',12)
    P.disc(p-n*.075,n,r*1.10,.035,'dark',seg=36); P.disc(p-n*.045,n,r,.045,'metal',seg=40,r0=r*.38); P.boltring(p,n,r*.80,10,.012); P.disc(p-n*.045,n,r*.36,.02,'dark',seg=20)
def turretbase(P,roof=(.46,1.5,-.16)):
    P.waist_bottom()
    with P.at(T(0,0,-.06)): P.neck(.79)
