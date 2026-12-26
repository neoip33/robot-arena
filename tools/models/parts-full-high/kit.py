"""로봇 투기장 부품 제작 도구 (무료 Blender 파이썬, 크레딧 0)
좌표: 앞 +x, 위 +y, 왼쪽 +z, 단위 = 바디 폭 1. 원점 = 주 결합 자리.
Part 에 도형을 쌓고 build() 하면 노드(관절·장갑판)별 오브젝트가 된다."""
import bpy, bmesh, math, random, contextlib
import numpy as np
from scipy.spatial import ConvexHull
V=lambda *a: np.array(a if len(a)>1 else a[0],float)
def unit(v): v=V(v); n=np.linalg.norm(v); return v/n if n>1e-12 else v
def frame(n,up=(0,1,0)):
    """n 을 앞으로 하는 축 (u 오른쪽, v 위, n)"""
    n=unit(n); up=V(up)
    if abs(np.dot(n,unit(up)))>.97: up=V(1,0,0)
    u=unit(np.cross(up,n)); return u,np.cross(n,u),n
def T(x=0,y=0,z=0): m=np.eye(4); m[:3,3]=(x,y,z); return m
def S(x=1,y=1,z=1): return np.diag([x,y,z,1.])
def R(axis,deg):
    a=unit(axis); t=math.radians(deg); c,s=math.cos(t),math.sin(t); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
    m=np.eye(4); m[:3,:3]=np.eye(3)*c+s*K+(1-c)*np.outer(a,a); return m
MATS=['worn','bare','rust','copper','green','ice','fire','white','paint','paint2','metal','dark','steel','chrome','rubber','amber','cyan','brass','glass']
# ---------- 2D 다각형 ----------
def area2(p): p=np.asarray(p); x,y=p[:,0],p[:,1]; return .5*np.sum(x*np.roll(y,-1)-y*np.roll(x,-1))
def ccw(p): p=np.asarray(p,float); return p if area2(p)>0 else p[::-1]
def clip2(p,o,n):
    """n·(x-o)>=0 쪽만 남김"""
    out=[]; k=len(p); d=[(q-o)@n for q in p]
    for i in range(k):
        a,b,da,db=p[i],p[(i+1)%k],d[i],d[(i+1)%k]
        if da>=0: out.append(a)
        if da*db<0: out.append(a+(b-a)*da/(da-db))
    r=[]
    for q in out:
        if not r or np.linalg.norm(q-r[-1])>1e-5: r.append(q)
    if len(r)>1 and np.linalg.norm(r[0]-r[-1])<1e-5: r.pop()
    return np.array(r)
def inset2(p,m):
    """볼록 다각형을 m 만큼 안으로"""
    p=ccw(p); q=p.copy()
    for i in range(len(p)):
        a,b=p[i],p[(i+1)%len(p)]; e=b-a; L=np.linalg.norm(e)
        if L<1e-9: continue
        n=V(-e[1],e[0])/L
        if len(q)<3: return None
        q=clip2(q,a+n*m,n)
    return q if len(q)>=3 and area2(q)>1e-6 else None
def cutcorners(p,c,which=None):
    """모서리를 c 만큼 잘라 각진 팔각 느낌"""
    p=ccw(p); o=[]; k=len(p)
    for i in range(k):
        a,b,d=p[i-1],p[i],p[(i+1)%k]
        if which is not None and i not in which: o.append(b); continue
        la,ld=np.linalg.norm(a-b),np.linalg.norm(d-b); ca,cd=min(c,la*.35),min(c,ld*.35)
        o+= [b+(a-b)/la*ca, b+(d-b)/ld*cd]
    return np.array(o)
def ngon(n,r,ph=0): return np.array([[r*math.cos(2*math.pi*i/n+ph),r*math.sin(2*math.pi*i/n+ph)] for i in range(n)])

class Part:
    def __init__(s,name,seed=0):
        s.name=name; s.nodes={}; s.order=[]; s.M=[np.eye(4)]; s.cur=None; s.sty=None; s.rng=random.Random(name+str(seed)); s.node('base',(0,0,0),None)
    # ---- 노드 / 변환 ----
    def node(s,name,pivot=(0,0,0),parent='base'):
        if name not in s.nodes:
            pv=(s.M[-1]@np.append(V(pivot),1))[:3]; s.nodes[name]=dict(pivot=pv,parent=parent,v=[],f=[],m=[],s=[]); s.order.append(name)
        s.cur=name; return name
    @contextlib.contextmanager
    def on(s,name,pivot=(0,0,0),parent='base'):
        old=s.cur; s.node(name,pivot,parent); yield; s.cur=old
    @contextlib.contextmanager
    def at(s,*Ms):
        m=s.M[-1]
        for a in Ms: m=m@a
        s.M.append(m); yield; s.M.pop()
    # ---- 원시 추가 ----
    def raw(s,vs,fs,mat,bev=0,seg=1,ang=25,smooth=True):
        vs=np.asarray(vs,float)
        if bev>0:
            bm=bmesh.new(); bv=[bm.verts.new(v) for v in vs]
            for f in fs:
                try: bm.faces.new([bv[i] for i in f])
                except ValueError: pass
            bm.normal_update()
            es=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(ang)]
            bmesh.ops.bevel(bm,geom=es,offset=bev,segments=seg,affect='EDGES',profile=.5,clamp_overlap=True)
            bm.verts.index_update(); vs=np.array([v.co[:] for v in bm.verts]); fs=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
        m=s.M[-1]; w=vs@m[:3,:3].T+m[:3,3]; flip=np.linalg.det(m[:3,:3])<0
        nd=s.nodes[s.cur]; o=len(nd['v']); nd['v'].extend(w.tolist())
        for f in fs: nd['f'].append([o+i for i in (reversed(f) if flip else f)]); nd['m'].append(MATS.index(mat)); nd['s'].append(smooth)
    def prism(s,poly,depth,o,u,v,n,mat,bev=0,taper=0):
        """2D 다각형(u,v) 을 n 방향으로 depth 만큼. taper>0 이면 윗면을 안으로 줄임(경사 모서리)"""
        p=ccw(poly); o,u,v,n=map(V,(o,u,v,n)); k=len(p)
        top=p
        if taper>0:
            c=p.mean(0); q=[]
            for i in range(k):
                a,b,d=p[i-1],p[i],p[(i+1)%k]; e1=unit(b-a); e2=unit(d-b); n1=V(-e1[1],e1[0]); n2=V(-e2[1],e2[0]); den=1+n1@n2
                q.append(b+(n1+n2)/max(den,.3)*taper)
            top=np.array(q)
        A=[o+u*a+v*b for a,b in p]; B=[o+u*a+v*b+n*depth for a,b in top]
        fs=[list(range(k))[::-1],list(range(k,2*k))]+[[i,(i+1)%k,k+(i+1)%k,k+i] for i in range(k)]
        s.raw(A+B,fs,mat,bev)
    def box(s,c,size,mat='metal',bev=.006,fr=None):
        u,v,n=(V(1,0,0),V(0,1,0),V(0,0,1)) if fr is None else fr
        a,b,d=size; s.prism([[-a/2,-b/2],[a/2,-b/2],[a/2,b/2],[-a/2,b/2]],d,V(c)-V(n)*d/2,u,v,n,mat,bev)
    def beam(s,p0,p1,w,h,mat='metal',bev=.006,up=(0,1,0),cut=.25,w1=None,h1=None):
        """p0→p1 팔각 단면 보. w=옆 폭, h=위아래. w1,h1 = 끝 단면"""
        p0,p1=V(p0),V(p1); u,v,n=frame(p1-p0,up); w1=w1 or w; h1=h1 or h
        def sec(w,h): c=min(w,h)*cut; return [(-w/2+c,-h/2),(w/2-c,-h/2),(w/2,-h/2+c),(w/2,h/2-c),(w/2-c,h/2),(-w/2+c,h/2),(-w/2,h/2-c),(-w/2,-h/2+c)]
        vs=[p0+u*a+v*b for a,b in sec(w,h)]+[p1+u*a+v*b for a,b in sec(w1,h1)]
        s.raw(vs,[list(range(8))[::-1],list(range(8,16))]+[[i,(i+1)%8,8+(i+1)%8,8+i] for i in range(8)],mat,bev)
    def lathe(s,c,axis,prof,mat='metal',seg=32,closed=True):
        """(반지름, 높이) 단면을 축 둘레로 돌림. closed=False 면 양끝을 막음(원판)"""
        c=V(c); u,v,n=frame(axis,(0,1,0) if abs(unit(axis)[1])<.9 else (1,0,0)); k=len(prof); vs=[];fs=[]; rm=max(r for r,h in prof); seg=min(seg,max(8,int(13+rm*130)))
        for i in range(seg):
            a=2*math.pi*i/seg; d=u*math.cos(a)+v*math.sin(a)
            for r,h in prof: vs.append(c+d*r+n*h)
        rng=range(k) if closed else range(k-1)
        for i in range(seg):
            j=(i+1)%seg
            for q in rng: r2=(q+1)%k; fs.append([i*k+q,j*k+q,j*k+r2,i*k+r2])
        if not closed: fs.append([i*k for i in range(seg)][::-1]); fs.append([i*k+k-1 for i in range(seg)])
        s.raw(vs,fs,mat)
    def disc(s,c,axis,r,h,mat='metal',b=None,seg=32,r0=0):
        """모따기한 원판 (중심 c 에서 axis 로 h). r0>0 이면 가운데 구멍"""
        b=min(r,h)*.18 if b is None else b
        if r0>0: s.lathe(c,axis,[(r0+b,0),(r-b,0),(r,b),(r,h-b),(r-b,h),(r0+b,h),(r0,h-b),(r0,b)],mat,seg)
        else: s.lathe(c,axis,[(r-b,0),(r,b),(r,h-b),(r-b,h)],mat,seg,False)
    def cyl(s,p0,p1,r,mat='steel',seg=16,b=None): p0,p1=V(p0),V(p1); s.disc(p0,p1-p0,r,np.linalg.norm(p1-p0),mat,b if b is not None else r*.12,seg)
    def bolt(s,p,n,r=.011,mat='steel'):
        p=V(p); u,v,n=frame(n); a=s.rng.random()
        s.prism(ngon(10,r*1.35),r*.35,p,u,v,n,'dark'); s.prism(ngon(6,r,a),r*.95,p,u,v,n,mat,taper=r*.14)
    def boltring(s,c,axis,rad,n,r=.011,mat='steel',ph=0):
        u,v,a=frame(axis,(0,1,0) if abs(unit(axis)[1])<.9 else (1,0,0))
        for i in range(n): t=2*math.pi*(i+ph)/n; s.bolt(V(c)+(u*math.cos(t)+v*math.sin(t))*rad,a,r,mat)
    def gear(s,c,axis,r,h,teeth,d=.02,mat='metal',r0=None,inner=False):
        """톱니 링. r = 이끝 반지름, r0 = 안쪽 반지름. inner=True 면 안쪽에 이"""
        c=V(c); u,v,n=frame(axis,(0,1,0) if abs(unit(axis)[1])<.9 else (1,0,0)); vs=[];fs=[]; r0=r0 or r*.8
        out=[];inn=[]
        for i in range(teeth):
            for f,q in ((0,0),(.18,1),(.5,1),(.68,0)):
                a=2*math.pi*(i+f)/teeth
                if inner: out.append((r,a)); inn.append((r0-(d if q else 0),a))
                else: out.append((r-(0 if q else d),a)); inn.append((r0,a))
        k=len(out)
        for h0,ls in ((0,out),(h,out),(h,inn),(0,inn)):
            for rr,a in ls: vs.append(c+(u*math.cos(a)+v*math.sin(a))*rr+n*h0)
        for i in range(k):
            j=(i+1)%k
            for q in range(4): w=(q+1)%4; fs.append([q*k+i,q*k+j,w*k+j,w*k+i])
        s.raw(vs,fs,mat)
    def hose(s,pts,r=.012,mat='rubber',seg=8,sub=6):
        P=[V(p) for p in pts]; Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; C=[]
        for i in range(1,len(Q)-2):
            a,b,c,d=Q[i-1:i+3]
            for k in range(sub): t=k/sub; C.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        C.append(P[-1]); s._tube(C,r,mat,seg)
        for e,f in ((0,1),(-1,-2)): d=unit(C[f]-C[e]); s.cyl(C[e]-d*r*.6,C[e]+d*r*2.2,r*1.5,'steel',8)
    def _tube(s,C,r,mat,seg):
        vs=[];fs=[]; u=frame(C[1]-C[0])[0]
        for i,c in enumerate(C):
            t=unit(C[min(i+1,len(C)-1)]-C[max(i-1,0)]); u=unit(u-t*(u@t)); v=np.cross(t,u)
            for k in range(seg): a=2*math.pi*k/seg; vs.append(c+(u*math.cos(a)+v*math.sin(a))*r)
        for i in range(len(C)-1):
            for k in range(seg): j=(k+1)%seg; fs.append([i*seg+k,i*seg+j,(i+1)*seg+j,(i+1)*seg+k])
        fs+= [list(range(seg))[::-1],[(len(C)-1)*seg+k for k in range(seg)]]; s.raw(vs,fs,mat)
    def spring(s,p0,p1,R_,r,turns=7,mat='amber'):
        p0,p1=V(p0),V(p1); u,v,n=frame(p1-p0); L=np.linalg.norm(p1-p0); N=turns*12
        s._tube([p0+n*L*i/N+(u*math.cos(i*math.pi/6)+v*math.sin(i*math.pi/6))*R_ for i in range(N+1)],r,mat,6)
    def ram(s,p0,p1,r,split=.55,side=None,band=True,mat='metal'):
        """유압 실린더: 몸통 + 목 + 크롬 막대 + 양끝 핀. side = 핀 축"""
        p0,p1=V(p0),V(p1); d=unit(p1-p0); L=np.linalg.norm(p1-p0); q=p0+d*L*split
        s.lathe(p0+d*r*.9,d,[(r*.75,0),(r,r*.25),(r,L*split-r*1.6),(r*1.14,L*split-r*1.5),(r*1.14,L*split-r*.9),(r*.8,L*split-r*.7)],mat,20,False)
        if band: s.lathe(p0+d*L*split*.3,d,[(r*.9,0),(r*1.04,0),(r*1.04,r*.35),(r*.9,r*.35)],'amber',20)
        s.cyl(q-d*r,p1-d*r*.6,r*.52,'chrome',14)
        ax=unit(side) if side is not None else frame(d)[0]
        for p in (p0,p1): s.disc(p-ax*r*.75,ax,r*.95,r*1.5,mat,seg=16); s.cyl(p-ax*r*1.15,p+ax*r*1.15,r*.45,'steel',10)
        s.hose([p0+d*r*2+ax*r*.9,p0+d*L*split*.45+ax*r*1.75,q-d*r*1.7+ax*r*1.0],r*.2)
    def drum(s,c,axis,r,w,bolts=8,mat='metal',cap='steel',both=True,cover=None):
        """관절 통: 겹 원판 + 볼트 링 + 가운데 축. c = 폭 중심"""
        c=V(c); a=unit(axis); s.lathe(c-a*w/2,a,[(r*.93,0),(r,r*.07),(r,w*.3),(r*.94,w*.34),(r*.94,w*.66),(r,w*.7),(r,w-r*.07),(r*.93,w)],mat,36,False)
        for sg in ((1,-1) if both else (1,)):
            f=c+a*sg*w/2; n=a*sg
            s.disc(f,n,r*.84,r*.09,cover or 'dark',seg=32); s.disc(f+n*r*.09,n,r*.78,r*.05,mat,seg=32,r0=r*.5)
            s.disc(f+n*r*.09,n,r*.42,r*.13,cap,seg=24); s.disc(f+n*r*.2,n,r*.2,r*.07,'dark',seg=12)
            if bolts: s.boltring(f+n*r*.13,n,r*.64,bolts,r*.075)
    def hull(s,pts,mat='dark',bev=.006):
        vs,fs,_=facets(pts); s.raw(vs,fs,mat,bev)
    # ---- 판에 붙는 디테일 ----
    def bolts_on(s,poly,o,u,v,n,m=.03,r=.009,step=.16):
        q=inset2(poly,m)
        if q is None: return
        done=[]
        for i in range(len(q)):
            a,b=q[i],q[(i+1)%len(q)]; k=max(1,int(np.linalg.norm(b-a)/step))
            for j in range(k):
                p=a+(b-a)*j/k
                if all(np.linalg.norm(p-d)>r*4.5 for d in done): done.append(p); s.bolt(o+u*p[0]+v*p[1],n,r)
    def vent(s,c,u,v,n,w,h,k=4):
        c,u,v,n=map(V,(c,u,v,n)); s.box(c+n*.002,(w,h,.012),'dark',.003,(u,v,n))
        for i in range(k):
            y=(i+.5)/k-.5; vv=unit(v+n*.7); nn=np.cross(u,vv); s.box(c+v*y*h*.88+n*.008,(w*.86,h/k*.62,.006),'metal',0,(u,vv,nn))
        for a in (-1,1):
            for b in (-1,1): s.bolt(c+u*a*w*.455+v*b*h*.43+n*.007,n,.005)
    def hazard(s,c,u,v,n,w,h,k=4):
        c,u,v,n=map(V,(c,u,v,n)); st=w/k
        for i in range(k): x=-w/2+i*st; s.prism([[x,-h/2],[x+st*.5,-h/2],[x+st*.95,h/2],[x+st*.45,h/2]],.0022,c,u,v,n,'amber')
    def strip(s,c,u,v,n,w,h=.014,mat='cyan'):
        """어두운 홈 속 발광 줄"""
        c,u,v,n=map(V,(c,u,v,n)); hh=h*2.1
        s.prism(cutcorners([[-w/2-h,-hh/2],[w/2+h,-hh/2],[w/2+h,hh/2],[-w/2-h,hh/2]],h*.7),.007,c,u,v,n,'dark',.002)
        s.prism([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],.0095,c,u,v,n,mat)
    def handle(s,c,u,v,n,w=.09,h=.028,r=.006):
        c,u,v,n=map(V,(c,u,v,n)); a,b=c-u*w/2,c+u*w/2
        s._tube([a,a+n*h*.7,a+n*h+u*h*.3,b+n*h-u*h*.3,b+n*h*.7,b],r,'steel',8)
        for p in (a,b): s.disc(p,n,r*2,r*.8,'dark',seg=10)
    def eye(s,c,n,side,r=.022):
        """들어올림 고리"""
        c,n,side=V(c),unit(n),unit(side); s.disc(c,n,r*.95,r*.45,'metal',seg=16); q=c+n*r*1.35; t=np.cross(n,side)
        s._tube([q+(n*math.cos(a)+t*math.sin(a))*r for a in np.linspace(-math.pi,math.pi,19)],r*.27,'steel',8)
    def latch(s,c,u,v,n,w=.035,h=.06):
        c,u,v,n=map(V,(c,u,v,n)); s.box(c+n*.006,(w,h,.012),'metal',.003,(u,v,n)); s.box(c+n*.014,(w*.55,h*.7,.008),'steel',.002,(u,v,n)); s.cyl(c-u*w*.6+n*.013,c+u*w*.6+n*.013,.007,'steel',8)
    def weld(s,a,b,n,r=.008):
        """용접 비드"""
        a,b=V(a),V(b); k=max(2,int(np.linalg.norm(b-a)/(r*1.1))); d=(b-a)/k; s_=unit(np.cross(unit(d),n))
        pts=[]; s._tube([a+d*i+V(n)*r*.12+s_*(r*.18*(-1)**i) for i in range(k+1)],r*.75,'steel',6)
    # ---- 장갑판 ----
    def plate(s,poly,o,u,v,n,t,mat='paint',gap=.006,layers=1,deco=(),bolt=.009,cut=.0,rim=True,step=.17,weld=False):
        """평면 다각형 위 덧댄 판: 어두운 테두리 단 + 칠한 판(경사 모서리) + 겹판 + 디테일"""
        p=inset2(poly,gap)
        if p is None: return
        if cut: p=cutcorners(p,cut)
        A=area2(p); size=math.sqrt(A); o,u,v,n=map(V,(o,u,v,n)); h=t
        if rim:
            s.prism(p,t*.55,o,u,v,n,'dark',min(.004,t*.2)); q=inset2(p,min(.012,size*.06))
            if q is None: return
            s.prism(q,t*.6,o+n*t*.5,u,v,n,mat,0,taper=min(t*.35,.014)); h=t*1.1; p=inset2(q,min(t*.35,.014))
            if p is None: return
        else: s.prism(p,t,o,u,v,n,mat,0,taper=min(t*.4,.014)); p=inset2(p,min(t*.4,.014))
        if p is None: return
        if weld:
            q=inset2(ccw(poly),gap*.6)
            if q is not None:
                for i in range(len(q)): a,b=q[i],q[(i+1)%len(q)]; s.weld(o+u*a[0]+v*a[1]+n*t*.25,o+u*b[0]+v*b[1]+n*t*.25,n,.0075)
        top=o+n*h; c=np.mean(p,0); lo,hi=p.min(0),p.max(0); w,hh=hi-lo
        if size<.05: return
        if bolt and size>.07 and not weld: s.bolts_on(p,top,u,v,n,max(bolt*2.0,.014),bolt,step)
        at=lambda x,y,z=0: top+u*(c[0]+x*w)+v*(c[1]+y*hh)+n*z
        ovl=layers>1 and size>.17
        if ovl:
            m=max(bolt*4.4,size*.13); q=inset2(p,m)
            for k in range(layers-1):
                if q is None or area2(q)<.006: break
                q=cutcorners(q,size*.10) if k==0 else q
                if layers>2 and k==0: s.prism(q,.006,top,u,v,n,'cyan'); top=top+n*.005; q=inset2(q,.007)
                if q is None: break
                s.prism(q,t*.55,top,u,v,n,'paint2' if (k%2==0) else mat,0,taper=min(t*.3,.01)); top=top+n*t*.55; q2=inset2(q,min(t*.3,.01)+size*.09)
                if k==layers-2 or q2 is None: break
                q=q2
            p=q if q is not None else p; c=np.mean(p,0); lo,hi=p.min(0),p.max(0); w,hh=hi-lo
            at=lambda x,y,z=0: top+u*(c[0]+x*w)+v*(c[1]+y*hh)+n*z
        for d in deco:
            if d=='vent': s.vent(at(0,.05),u,v,n,min(w*.5,.2),min(hh*.4,.1),max(3,int(min(hh*.4,.1)/.02)))
            if d=='vent_s': s.vent(at(-.18,-.12),u,v,n,min(w*.32,.1),min(hh*.3,.07),3)
            if d=='hazard': s.hazard(at(.12,.24),u,v,n,min(w*.36,.12),min(hh*.12,.026))
            if d=='hazard2': s.hazard(at(-.14,-.24),u,v,n,min(w*.36,.12),min(hh*.12,.026))
            if d=='strip': s.strip(at(0,-.1),u,v,n,min(w*.5,.2),.011)
            if d=='handle': s.handle(at(0,.18),u,v,n,min(w*.4,.1))
            if d=='hatch' :
                q=inset2(p,size*.17)
                if q is not None:
                    q=cutcorners(q,size*.07); s.prism(q,.003,top,u,v,n,'dark'); q=inset2(q,.007)
                    if q is not None: s.prism(q,.011,top,u,v,n,mat,0,taper=.004); s.latch(top+u*(c[0]+0)+v*(q.min(0)[1]+.01)+n*.008,u,v,n,.024,.036)
            if d=='slits':
                for i in range(3): s.box(at(-.2+i*.0,-.05+.0)+(-v*(i-1)*.022)+n*.001,(min(w*.22,.06),.008,.004),'dark',0,(u,v,n))
            if d=='rib':
                for i in (-1,1): s.box(at(i*.22,0)+n*.006,(.022,hh*.62,.014),mat,.004,(u,v,n))
        return top
    def plated(s,pts,t=.03,layers=1,skip=None,deco=None,core='dark',gap=.006,bolt=.009,minsize=.05,split=None,mat='paint',cut=.0,step=.17,thick=None):
        """볼록 덩어리: 어두운 속 + 면마다 덧댄 판. skip(n)=True 면 판을 안 붙임. deco(n,size)->목록. split = 이 크기보다 큰 면은 나눔. thick(n)->그 면 두께"""
        vs,fs,ns=facets(pts); s.raw(vs,fs,core,min(.006,t*.3))
        for f,n in merge_facets(vs,fs,ns):
            if skip and skip(n): continue
            P=vs[f]; o=P.mean(0); u,v,_=frame(n); o=o+n*(max((q-o)@n for q in P)*.6); p2=ccw(np.array([[(q-o)@u,(q-o)@v] for q in P])); polys=[p2]
            if split:
                for _k in range(3):
                    nx=[]
                    for q in polys:
                        lo,hi=q.min(0),q.max(0); d=hi-lo; ax=int(d[1]>d[0]*.9)
                        if d[ax]>split:
                            r=s.rng.uniform(.42,.58) if s.sty else .5; pt=lo+d*r; nn=V(1,0) if ax==0 else V(0,1); sk=0; nn=unit(nn+V(nn[1],nn[0])*sk); mid=q.mean(0)*(1-ax*0)+0; mid=V(pt[0],q.mean(0)[1]) if ax==0 else V(q.mean(0)[0],pt[1])
                            nx+=[x for x in (clip2(q,mid,nn),clip2(q,mid,-nn)) if len(x)>2]
                        else: nx.append(q)
                    polys=nx
            tt=thick(n) if thick else t
            for i,q in enumerate(polys):
                sz=math.sqrt(max(area2(ccw(q)),0))
                if sz<minsize: continue
                D=deco(n,sz,i) if deco else s.autodeco(n,sz)
                mt,wd=mat,False
                if s.sty and mat=='paint':
                    r=s.rng.random(); mt=s.sty.get('mats',['paint'])[int(s.rng.random()**1.6*len(s.sty.get('mats',['paint'])))]; wd=r<s.sty.get('weld',0)
                s.plate(q,o,u,v,n,tt*(s.rng.uniform(.85,1.15) if s.sty else 1),mt,gap,layers,D,bolt,cut,step=step,weld=wd)
    def armor(s,pts,t=.03,skip=None,group=None,layers=1,deco=None,core='dark',gap=.007,rim=.013,bolt=.010,mat=None,step=.16,overlay=None,shrink=True,corebev=.006):
        """기준 그림식 주 장갑판: 볼록 덩어리의 면들을 한 장의 꺾인 두꺼운 판으로 감쌈(꺾임선은 이어지고, 가장자리만 어두운 테두리 단).
        group(n,c)->키: 키가 다르면 따로 떨어진 판. overlay = 덧판을 올릴 확률(없으면 겹 수로 정함). core=None 이면 속 덩어리 없음"""
        vs,fs,ns=facets(pts)
        if core: s.raw(vs,fs,core,corebev)
        G={}
        for f,n in zip(fs,ns):
            if skip and skip(n): continue
            k=group(n,vs[f].mean(0)) if group else 0
            if k is None: continue
            G.setdefault(k,[]).append((list(f),n))
        for k,F in G.items():
            tt=t[k] if isinstance(t,dict) and k in t else (t(k,F) if callable(t) else t)
            m=mat
            if m is None:
                m='paint'
                if s.sty: ms=s.sty['mats']; m=ms[int(s.rng.random()**1.6*len(ms))]
            s._fold(vs,F,tt,m,layers,deco,gap,rim,bolt,step,overlay)
    def _fold(s,vs,F,t,mat,layers,deco,gap,rim,bolt,step,overlay):
        ed={}
        for i,(f,n) in enumerate(F):
            for a,b in zip(f,f[1:]+f[:1]): ed.setdefault(frozenset((a,b)),[]).append((i,a,b))
        bd=[v[0] for v in ed.values() if len(v)==1]; idx=sorted({k for f,_ in F for k in f}); off={};ins={}
        for k in idx:
            N=[n for f,n in F if k in f]; x=np.linalg.lstsq(np.array(N),np.ones(len(N)),rcond=.05)[0]; q=np.linalg.norm(x); off[k]=x*min(1,1.7/max(q,1e-6))
            A=[];b=[]
            for i,p,q_ in bd:
                if k in (p,q_): n=F[i][1]; e=unit(vs[q_]-vs[p]); A.append(np.cross(n,e)); b.append(1.); 
            if A:
                for n in N: A.append(n); b.append(0.)
                x=np.linalg.lstsq(np.array(A),np.array(b),rcond=.05)[0]; q=np.linalg.norm(x); ins[k]=x*min(1,2.2/max(q,1e-6))
            else: ins[k]=V(0,0,0)
        mp={k:i for i,k in enumerate(idx)}; K=len(idx)
        size=math.sqrt(sum(abs(area2(np.array([[vs[k]@u,vs[k]@v] for k in f]))) for f,n in F for u,v,_ in (frame(n),)))
        gap=min(gap,size*.04); rim=min(rim,size*.06)
        def solid(m,a,b,mt,bev,m2=None):
            m2=m if m2 is None else m2
            P=[vs[k]+ins[k]*m+off[k]*a for k in idx]+[vs[k]+ins[k]*m2+off[k]*b for k in idx]
            fs=[[mp[k]+K for k in f] for f,_ in F]+[[mp[k] for k in reversed(f)] for f,_ in F]+[[mp[p],mp[q],mp[q]+K,mp[p]+K] for _,p,q in bd]; s.raw(P,fs,mt,bev,ang=5,smooth=False)
        solid(gap,0,t*.55,'dark',min(.004,t*.15))
        if getattr(s,'trim',None) and size>.12: g1=gap+min(.004,rim*.3); rim=max(rim,.017); solid(g1,t*.40,t*.86,s.trim,min(.003,t*.1))   # 큰 판 둘레의 테(높은 등급)
        solid(gap+rim,t*.45,t*1.1,mat,min(.0045,t*.16),gap+rim+min(t*.35,.014))
        top=t*1.1; mm=gap+rim+min(t*.35,.014)
        # 가장자리 볼트
        done=[]
        for i,p,q in bd:
            n=F[i][1]; a=vs[p]+ins[p]*(mm+bolt*1.9)+off[p]*top; b=vs[q]+ins[q]*(mm+bolt*1.9)+off[q]*top; L=np.linalg.norm(b-a); k=max(1,round(L/step)); inn=np.cross(n,unit(vs[q]-vs[p]))
            for j in range(k):
                c=a+(b-a)*(j+.5)/k
                if L>bolt*7 and all(np.linalg.norm(c-d)>bolt*5 for d in done): done.append(c); s.bolt(c,n,bolt)
        # 면마다 덧판·디테일
        for i,(f,n) in enumerate(F):
            q=np.array([vs[k]+ins[k]*mm+off[k]*top for k in f]); o=q.mean(0); u,v,_=frame(n); p2=ccw(np.array([[(x-o)@u,(x-o)@v] for x in q])); H=ConvexHull(p2) if len(p2)>2 and abs(area2(p2))>1e-5 else None
            if H is None: continue
            p2=p2[H.vertices]; sz=math.sqrt(abs(area2(p2)))
            if sz<.11: continue
            ov=(layers>1 or s.rng.random()<(overlay if overlay is not None else .22)) and sz>.16; D=list(deco(n,sz,i) if deco else s.autodeco(n,sz)); tp=o
            if ov:
                r=inset2(p2,max(bolt*3.6,sz*.14))
                if r is not None:
                    if layers==1:   # 덧댄 작은 판: 면의 한쪽만
                        lo,hi=r.min(0),r.max(0); ax=int((hi-lo)[1]>(hi-lo)[0]); nn=V(1,0) if ax==0 else V(0,1); r=clip2(r,lo+(hi-lo)*.45,nn if s.rng.random()<.5 else -nn)
                    if len(r)>2 and area2(ccw(r))>.004:
                        s.plate(cutcorners(r,sz*.08),o,u,v,n,t*.55,'paint2' if mat=='paint' else mat,.0,layers-1 if layers>1 else 1,D,bolt*.8,rim=True,step=step); continue
            s.details(p2,tp,u,v,n,D,mat)
    def details(s,p,top,u,v,n,deco,mat='paint'):
        c=np.mean(p,0); lo,hi=p.min(0),p.max(0); w,hh=(hi-lo); size=math.sqrt(abs(area2(p))); at=lambda x,y:top+u*(c[0]+x*w)+v*(c[1]+y*hh)
        for d in deco:
            if d=='vent': s.vent(at(0,.02),u,v,n,min(w*.5,.2),min(hh*.4,.1),max(3,int(min(hh*.4,.1)/.02)))
            if d=='vent_s': s.vent(at(-.12,-.1),u,v,n,min(w*.32,.1),min(hh*.3,.07),3)
            if d=='hazard': s.hazard(at(.10,.18),u,v,n,min(w*.36,.12),min(hh*.12,.026))
            if d=='strip': s.strip(at(0,-.1),u,v,n,min(w*.5,.2),.011)
            if d=='handle': s.handle(at(0,.12),u,v,n,min(w*.4,.1))
            if d=='slits':
                for i in range(3): s.box(at(-.12,-.05)-v*(i-1)*.024+n*.001,(min(w*.30,.075),.010,.004),'dark',0,(u,v,n))
            if d=='hatch':
                q=inset2(p,size*.24)
                if q is not None: s.plate(cutcorners(q,size*.07),top,u,v,n,.016,mat,0,1,(),0); s.latch(top+u*c[0]+v*(q.min(0)[1]+.012)+n*.016,u,v,n,.024,.036)
    def autodeco(s,n,sz):
        if sz<.13: return []
        r=s.rng.random()
        if sz>.24: return [['hatch'],['vent','hazard'],['hatch','hazard'],['handle','slits'],['hazard']][int(r*5)]
        return [['slits'],['hazard'],[],['handle'],[]][int(r*5)]
    def gusset(s,p,a,b,size,th=.012,mat='bare'):
        """삼각 보강판: 모서리 p 에서 a, b 방향"""
        a,b=unit(a),unit(b); n=unit(np.cross(a,b)); v=unit(np.cross(n,a)); s.prism([[0,0],[size,0],[size*.85,size*.14],[size*.14,size*.85],[0,size]],th,V(p)-n*th/2,a,v,n,mat,.003); s.weld(V(p)+a*size*.05,V(p)+a*size*.95,b,.006)
    def lens(s,c,d,r,mat='cyan',depth=.05,hood=0):
        """센서 눈: 겹 고리 통 + 유리 + 발광 점"""
        c,d=V(c),unit(d); s.lathe(c-d*depth,d,[(r*.9,0),(r*1.18,0),(r*1.18,depth*.7),(r*1.05,depth*.75),(r*1.05,depth),(r*.88,depth),(r*.80,depth*.72)],'metal',28); s.disc(c-d*depth*.6,d,r*.88,depth*.35,'glass',r*.2,28)
        s.lathe(c-d*depth*.28,d,[(r*.42,0),(r*.62,0),(r*.62,.004),(r*.42,.004)],'steel',24); s.disc(c-d*depth*.27,d,r*.36,.006,mat,seg=18)
        if hood: u,v,_=frame(d); s.box(c+v*r*1.15+d*hood*.4,(r*2.3,.012,hood*1.4),'dark',.004,(u,v,d))
    # ---- 결합 자리 ----
    def waist_top(s,h=.07,mat='metal'):
        """하체 위 회전 링: 지름 0.67, 윗면 y=0 (바디 허리 링과 맞닿음)"""
        s.lathe((0,-h,0),(0,1,0),[(.235,0),(.325,0),(.335,.01),(.335,h-.012),(.323,h),(.268,h),(.262,h-.012),(.235,h-.012)],mat,64)
        s.gear((0,-h*.92,0),(0,1,0),.262,h*.72,56,.014,'steel',.246,True); s.boltring((0,0,0),(0,1,0),.296,20,.0085)
        s.lathe((0,-h-.03,0),(0,1,0),[(.18,0),(.30,0),(.335,.03),(.18,.03)],'dark',48)
        s.disc((0,-h-.01,0),(0,1,0),.235,.012,'dark',seg=40); s.disc((0,-h,0),(0,1,0),.075,.035,'metal',seg=24,r0=.03); s.boltring((0,-h+.002,0),(0,1,0),.15,8,.012)
        for a in (30,150,270):
            with s.at(R((0,1,0),a)): s.ram((.09,-h+.02,0),(.225,-h+.02,0),.016,.55,(0,1,0),False); s.box((.345,-h*.5,0),(.03,h*.62,.1),'metal',.005); s.box((.362,-h*.5,0),(.012,h*.34,.07),'dark',.003)
    def waist_bottom(s,h=.075,mat='metal'):
        """바디 아래 톱니 회전 링: 지름 0.67, 아랫면 y=0"""
        s.gear((0,.008,0),(0,1,0),.335,h*.62,72,.016,mat,.24); s.lathe((0,h*.62,0),(0,1,0),[(.22,0),(.316,0),(.31,h*.38),(.22,h*.38)],mat,56)
        s.lathe((0,0,0),(0,1,0),[(.22,0),(.31,0),(.31,.01),(.22,.01)],'dark',48); s.boltring((0,h,0),(0,1,0),.285,18,.009)
    def neck(s,y,x=0,h=.06):
        """바디 위 목 링: 반지름 0.25 (body-2 실측), 윗면 y"""
        c=(x,y-h,0); s.lathe(c,(0,1,0),[(.195,0),(.262,0),(.262,h*.35),(.25,h*.45),(.25,h-.008),(.243,h),(.2,h),(.195,h-.006)],'metal',56)
        s.gear((x,y-h*.8,0),(0,1,0),.2,h*.55,40,.012,'steel',.19,True); s.boltring((x,y,0),(0,1,0),.222,16,.0085); s.disc((x,y-h-.012,0),(0,1,0),.2,.02,'dark',seg=40)
        for a in (0,90,180,270):
            with s.at(T(x,y-h*.4,0),R((0,1,0),a+45)): s.box((.268,0,0),(.03,h*.55,.06),'metal',.005); s.cyl((.285,0,-.04),(.285,0,.04),.008,'steel',8)
    def side_mount(s,c,sg=1,r=.175,h=.05):
        """옆 볼트 플랜지: 지름 0.35, 바깥면 중심 c, 방향 ±z"""
        c=V(c); n=V(0,0,sg); b=c-n*h
        s.disc(b-n*.03,n,r*1.12,.03,'dark',seg=44); s.disc(b,n,r,h*.7,'metal',seg=48,r0=r*.38); s.disc(b+n*h*.7,n,r*.72,h*.3,'steel',seg=40,r0=r*.38); s.gear(b+n*h*.1,n,r*.40,h*.75,8,.016,'dark',r*.33,True)
        s.disc(b,n,r*.36,h*.15,'dark',seg=24); s.boltring(b+n*h*.7,n,r*.86,12,.0125)
    # ---- 완성 ----
    def tris(s): return sum(len(f)-2 for n in s.nodes.values() for f in n['f'])
    def bounds(s):
        a=np.array([v for n in s.nodes.values() for v in n['v']]); return a.min(0),a.max(0)
    def build(s,col=None,off=(0,0,0)):
        mats=materials(); obs={}; col=col or bpy.context.scene.collection
        B=lambda p:(p[0],-p[2],p[1])
        root=bpy.data.objects.new(s.name,None); root.location=B(off); col.objects.link(root)
        for name in s.order:
            nd=s.nodes[name]; pv=nd['pivot']
            if nd['v']:
                me=bpy.data.meshes.new(name); me.from_pydata([B(V(v)-pv) for v in nd['v']],[],nd['f'])
                for m in MATS: me.materials.append(mats[m])
                me.polygons.foreach_set('material_index',nd['m']); me.polygons.foreach_set('use_smooth',nd['s']); me.update()
                me.set_sharp_from_angle(angle=math.radians(32)); ob=bpy.data.objects.new(name,me)
            else: ob=bpy.data.objects.new(name,None)
            par=nd['parent']; col.objects.link(ob); ob.parent=obs.get(par,root) if par else root
            pp=s.nodes[par]['pivot'] if par else V(0,0,0); ob.location=B(pv-pp); obs[name]=ob
        return root
def facets(pts):
    """볼록 껍질 → 같은 평면끼리 합친 면 (정점, 면 목록, 법선)"""
    P=np.asarray(pts,float); H=ConvexHull(P,qhull_options='QJ Pp' if len(P)>400 else 'Qt'); g={}
    eqs=[]
    for sim,eq in zip(H.simplices,H.equations):
        for i,e in enumerate(eqs):
            if e[:3]@eq[:3]>.9995 and abs(e[3]-eq[3])<2e-3: g[i]|=set(sim); break
        else: eqs.append(eq); g[len(eqs)-1]=set(sim)
    fs=[];ns=[]
    for i,e in enumerate(eqs):
        n=unit(e[:3]); u,v,_=frame(n); idx=list(g[i]); c=P[idx].mean(0); idx.sort(key=lambda k:math.atan2((P[k]-c)@v,(P[k]-c)@u))
        if len(idx)>3:  # 일직선 점 제거
            keep=[k for j,k in enumerate(idx) if np.linalg.norm(np.cross(unit(P[k]-P[idx[j-1]]),unit(P[idx[(j+1)%len(idx)]]-P[k])))>.01]; idx=keep if len(keep)>2 else idx
        fs.append(idx); ns.append(n)
    return P,fs,ns
def loft(plan,lv):
    """윗면도(plan: (앞뒤, 옆) 목록)를 높이별로 같은 비율로 줄여 쌓음 → 면이 모두 평평. lv=[(y, 배율, 앞뒤 이동)]"""
    return [V(x*l[1]+(l[2] if len(l)>2 else 0),l[0],z*l[1]) for l in lv for x,z in plan]
def merge_facets(vs,fs,ns,tol=.955):
    """이웃하고 방향이 거의 같은 면(약 17도 안)을 한 판으로"""
    G=[dict(i=set(f),n=n*1.0,a=1.) for f,n in zip(fs,ns)]
    for g,f,n in zip(G,fs,ns):
        u,v,_=frame(n); g['a']=abs(area2(np.array([[p@u,p@v] for p in vs[f]]))); g['n']=n*g['a']
    ch=True
    while ch:
        ch=False
        for i in range(len(G)):
            for j in range(i+1,len(G)):
                a,b=G[i],G[j]
                if len(a['i']&b['i'])>=2 and unit(a['n'])@unit(b['n'])>tol: a['i']|=b['i']; a['n']=a['n']+b['n']; G.pop(j); ch=True; break
            if ch: break
    out=[]
    for g in G:
        n=unit(g['n']); u,v,_=frame(n); idx=list(g['i']); q=np.array([[vs[k]@u,vs[k]@v] for k in idx]); H=ConvexHull(q); out.append(([idx[k] for k in H.vertices],n))
    return out
def levels(ls,n=12,phase=.5,p=2.0,cx=0):
    """높이별 테두리 점: ls=[(y, 앞뒤 반길이, 반폭, 앞뒤 이동)], p = 둥근 정도(2 원, 4 이상 네모)"""
    out=[]
    for l in ls:
        y,a,b=l[:3]; dx=l[3] if len(l)>3 else 0
        for i in range(n): t=2*math.pi*(i+phase)/n; c,s_=math.cos(t),math.sin(t); f=(abs(c)**p+abs(s_)**p)**(-1/p); out.append(V(cx+dx+a*c*f,y,b*s_*f))
    return out
def mirz(p): return [V(a[0],a[1],b) for a in p for b in ((a[2],-a[2]) if abs(a[2])>1e-9 else (a[2],))]

# ================= 재질 (마모·그늘·얼룩은 셰이더로) =================
_M=None
SPEC={ # 기본색, 거칠기, 금속, 마모색, 마모량, 얼룩
 'paint':((.019,.031,.066),.50,.12,(.20,.22,.26),.62,.55),'paint2':((.028,.043,.088),.48,.12,(.22,.24,.28),.62,.5),
 'worn':((.034,.042,.062),.62,.15,(.24,.22,.20),1.0,.8),'bare':((.115,.112,.108),.55,.6,(.35,.34,.33),.9,.9),'rust':((.115,.052,.026),.8,.2,(.25,.20,.17),.9,.8),
 'copper':((.42,.20,.10),.38,.9,(.7,.45,.3),.6,.7),'green':((.065,.25,.03),.25,.1,(.3,.4,.2),.5,.5),'ice':((.45,.70,.80),.35,.1,(.7,.8,.85),.3,.3),'fire':((.8,.2,.03),.4,0,(.1,.7,.9),0,0),'white':((.55,.56,.57),.5,.1,(.3,.3,.3),.6,.6),
 'metal':((.062,.066,.073),.42,.80,(.36,.37,.39),.9,.6),'dark':((.020,.022,.027),.58,.55,(.14,.15,.16),.7,.4),
 'steel':((.23,.235,.25),.36,.88,(.5,.5,.52),.6,.6),'chrome':((.62,.63,.65),.14,1,(.7,.7,.72),0,.25),
 'rubber':((.016,.016,.018),.8,0,(.05,.05,.05),.3,.4),'amber':((.75,.27,.03),.5,.1,(.12,.10,.09),.7,.55),
 'cyan':((.10,.75,.95),.3,0,(.1,.75,.95),0,0),'brass':((.45,.28,.10),.35,.9,(.7,.5,.25),.6,.5),'glass':((.01,.02,.03),.06,.2,(.1,.1,.1),0,0)}
RUST={}   # 녹이 번지는 재질: 이름 → (양 0~1, 녹 색)
SCR={}   # 재질별 긁힌 자국 세기(적으면 자국 수도 늘어남)를 바꿀 때(예 SCR['paint']=.8). 비어 있으면 기본값
def materials():
    global _M
    try:
        if _M and all(m.name for m in _M.values()): return _M
    except ReferenceError: pass
    _M={}
    for k,(col,ro,me,wc,wa,gr) in SPEC.items():
        m=bpy.data.materials.new(k); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; _M[k]=m
        m.diffuse_color=(*col,1)
        if k in('cyan','fire'): b.inputs['Base Color'].default_value=(*col,1); b.inputs['Emission Color'].default_value=(.10,.75,1,1) if k=='cyan' else (1,.28,.04,1); b.inputs['Emission Strength'].default_value=3.2 if k=='cyan' else 1.3; continue
        if k=='glass': b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ro; continue
        def nd(t,**kw):
            n=N.new(t)
            for a,v in kw.items():
                if a[0]=='_': n.inputs[int(a[1:])].default_value=v
                else: setattr(n,a,v)
            return n
        tc=nd('ShaderNodeNewGeometry'); P_=tc.outputs['Position']
        def noise(sc,det=4,ro_=.6):
            n=nd('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=ro_; L.new(P_,n.inputs['Vector']); return n.outputs[0]
        def math_(op,a,b_=None,clamp=False):
            n=nd('ShaderNodeMath',operation=op,use_clamp=clamp)
            for i,x in enumerate((a,b_)):
                if x is None: continue
                if isinstance(x,(int,float)): n.inputs[i].default_value=x
                else: L.new(x,n.inputs[i])
            return n.outputs[0]
        def ramp(x,lo,hi): n=nd('ShaderNodeMapRange'); n.clamp=True; L.new(x,n.inputs[0]); n.inputs[1].default_value=lo; n.inputs[2].default_value=hi; return n.outputs[0]
        def mix(f,a,b_):
            n=nd('ShaderNodeMix',data_type='RGBA'); L.new(f,n.inputs[0])
            for i,x in ((6,a),(7,b_)):
                if isinstance(x,tuple): n.inputs[i].default_value=(*x,1)
                else: L.new(x,n.inputs[i])
            return n.outputs[2]
        # 색 얼룩
        big=ramp(noise(5,3),.3,.7); c=mix(big,tuple(x*.84 for x in col),tuple(min(1,x*1.18) for x in col))
        if k in RUST:   # 넓게 번진 녹 얼룩 + 세로로 흘러내린 자국 + 점 녹
            amt,rc=RUST[k]; c=mix(math_('MULTIPLY',ramp(noise(3.6,7,.76),.54,.68),amt),c,rc)
            m1=nd('ShaderNodeMapping'); m1.inputs['Scale'].default_value=(16,16,1.3); L.new(P_,m1.inputs[0]); s1=nd('ShaderNodeTexNoise'); s1.inputs['Scale'].default_value=1.6; s1.inputs['Detail'].default_value=4; L.new(m1.outputs[0],s1.inputs['Vector'])
            c=mix(math_('MULTIPLY',ramp(s1.outputs[0],.56,.68),amt*.55),c,tuple(x*.55 for x in rc)); c=mix(math_('MULTIPLY',ramp(noise(26,3,.7),.60,.68),amt*.8),c,tuple(x*.8 for x in rc))
        # 모서리 마모: 둥근 법선과 실제 법선 차이
        if wa>0:
            bv=nd('ShaderNodeBevel',samples=4); bv.inputs[0].default_value=.0075; dt=nd('ShaderNodeVectorMath',operation='DOT_PRODUCT'); L.new(bv.outputs[0],dt.inputs[0]); L.new(tc.outputs['Normal'],dt.inputs[1])
            e=ramp(math_('SUBTRACT',1,dt.outputs['Value']),.004,.06); ns=ramp(noise(38,5,.7),.40,.60); wear=math_('MULTIPLY',math_('MULTIPLY',e,ns),wa)
            sc=nd('ShaderNodeTexNoise'); mp=nd('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(55,2.6,2.6) if k in SCR else (9,70,9); mp.inputs['Rotation'].default_value=(.4,.3,.6); m0=nd('ShaderNodeMapping'); m0.inputs['Rotation'].default_value=(.5,.65,.6) if k in SCR else (0,0,0); L.new(P_,m0.inputs[0]); L.new(m0.outputs[0],mp.inputs[0]);   # 먼저 기울이고 늘여야 어느 면에서나 비스듬한 가는 줄이 됨
            L.new(mp.outputs[0],sc.inputs['Vector']); sc.inputs['Scale'].default_value=2.2; sc.inputs['Detail'].default_value=1.5 if k in SCR else 5
            scr=math_('MULTIPLY',ramp(sc.outputs[0],*((.655,.69) if k in SCR else (.69,.74))),SCR.get(k,.35 if 'paint' in k else .15)); wear=math_('MAXIMUM',wear,scr); c=mix(wear,c,wc)
            L.new(math_('ADD',me,math_('MULTIPLY',wear,.75-me*.75),True),b.inputs['Metallic'])
        else: b.inputs['Metallic'].default_value=me
        # 틈 때
        ao=nd('ShaderNodeAmbientOcclusion',samples=4); ao.inputs['Distance'].default_value=.07; occ=ramp(ao.outputs['AO'],.25,.95)
        dirt=math_('MULTIPLY',math_('SUBTRACT',1,occ),gr); c=mix(dirt,c,(.022,.019,.016))
        L.new(c,b.inputs['Base Color']); rr=math_('ADD',ro-.09,math_('MULTIPLY',ramp(noise(16,4),.3,.7),.18)); L.new(math_('ADD',rr,math_('MULTIPLY',dirt,.25),True),b.inputs['Roughness'])
        if k!='chrome':
            bp=nd('ShaderNodeBump'); bp.inputs['Strength'].default_value=.10; bp.inputs['Distance'].default_value=.004; L.new(noise(95,3),bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return _M

# ================= 촬영 =================
def studio(samples=24):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.03
    sc.cycles.max_bounces=4; sc.cycles.diffuse_bounces=2; sc.cycles.glossy_bounces=3; r.film_transparent=True; r.use_persistent_data=True; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; 
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; nt.links.new(sp.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0])
    cr.color_ramp.elements[0].color=(.25,.25,.27,1); cr.color_ramp.elements[1].color=(1,1.02,1.08,1); bg.inputs[1].default_value=.8
    def area(loc,size,e,col=(1,1,1)):
        l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; sc.collection.objects.link(o)
        from mathutils import Vector; o.rotation_euler=(Vector((0,0,-.5))-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
    area((3.2,3.0,4.2),2.0,460,(1,.97,.92)); area((3.5,-4,2.0),2.5,190,(.85,.92,1)); area((-4,1,3.5),2.0,360,(.9,.95,1))
    return sc
def floor(y):
    me=bpy.data.meshes.new('floor'); me.from_pydata([(-9,-9,y),(9,-9,y),(9,9,y),(-9,9,y)],[],[(0,1,2,3)]); o=bpy.data.objects.new('floor',me); bpy.context.scene.collection.objects.link(o); o.is_shadow_catcher=True; return o
def shoot(path,az,el,center,span,res=(900,900),lens=70):
    """az 0 = 정면(+x 쪽에서 봄), +면 로봇 왼쪽(+z). span = 화면에 담을 크기"""
    from mathutils import Vector
    sc=bpy.context.scene; cam=bpy.data.objects.get('cam')
    if not cam: cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
    cam.data.lens=lens; cam.data.sensor_width=36; d=span*lens/36*1.0; a,e=math.radians(az),math.radians(el)
    c=Vector((center[0],-center[2],center[1])); cam.location=c+Vector((math.cos(e)*math.cos(a),-math.cos(e)*math.sin(a),math.sin(e)))*d; cam.rotation_euler=(c-cam.location).to_track_quat('-Z','Y').to_euler()
    sc.render.resolution_x,sc.render.resolution_y=res; sc.render.filepath=path; bpy.ops.render.render(write_still=True)
