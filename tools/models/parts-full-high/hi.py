"""높은 등급(3.5~5성) 부품 공용 도구. pl.py(체험판 덧판) 위에 얹는다. 좌표는 게임 기준: 옆 x, 위 y, 앞 z. 길이 1 = 바디 폭 1 = 2.4m"""
import os; os.environ.setdefault('GOLD','.13')
from pl import *
from boost import bell
kit.MATS+=['plate','gun']; kit.SPEC.update(plate=((.0105,.0120,.0155),.46,.45,(.075,.08,.09),.55,.35),gun=((.024,.025,.029),.46,.60,(.12,.12,.13),.7,.5))   # 5성 어두운 강판과 뼈대. 이름에 paint 가 없어 편 색이 바뀌지 않음
G={3.5:1.06,4.0:1.09,4.5:1.12,5.0:1.15}
INFO={}
def hpart(id,name,slot,typ,star,**kw):
    """부품 등록. slot = legs body head weapon. 무기는 fp=True 로 파일 좌표(앞 +x, 바깥 +z)"""
    INFO[id]=dict(name=name,part=slot,type=typ,star=star,**kw)
    def d(f):
        def mk():
            P=P2(id,id,star,'x'); P.sty=None; P.star=star; P.gs=G[star]
            if slot=='weapon': f(P)
            else:
                with P.at(G2F): f(P)
            return P
        PARTS[id]=mk; return f
    return d
nz=lambda *a: unit(V(*a))
def mir(pts): return [(s*x,y,z) for x,y,z in pts for s in((1,-1) if abs(x)>1e-6 else (1,))]
def plate_(P,pts,t=.04,trim='amber',group=None,skip=None,lay=2,over=1,deco=None,mat=None,core='dark',rim=.016,bolt=.010,step=.15,gap=.007):
    """꺾인 두꺼운 장갑 덩어리 한 벌. trim = 둘레 테(None 이면 없음), over = 덧판을 올릴 확률"""
    old=getattr(P,'trim',None); P.trim=trim; lay=lay if over else 1
    kit.Part.armor(P,pts,t=t,skip=skip,group=group,layers=lay,overlay=over,rim=rim,bolt=bolt,step=step,mat=mat,core=core,gap=gap,deco=deco or (lambda n,sz,i:[] if sz<.16 else [['slits'],['vent_s'],['hazard'],[]][i%4]))
    P.trim=old
def limb(p0,p1,rows):
    """p0→p1 축을 따라 단면을 늘어놓은 점들. rows = (t, 안쪽 x, 바깥 x, 뒤, 앞, 모따기). 앞 = 축에 수직인 +z 쪽"""
    p0,p1=V(p0),V(p1); d=unit(p1-p0); L=np.linalg.norm(p1-p0); f=unit(V(0,0,1)-d*d[2]); x=V(1,0,0); o=[]
    for t,xi,xo,b,fr,c in rows:
        for a,q in((xi+c,b),(xo-c,b),(xo,b+c),(xo,fr-c),(xo-c,fr),(xi+c,fr),(xi,fr-c),(xi,b+c)): o.append(p0+d*L*t+x*a+f*q)
    return o
def box8(x0,x1,y0,y1,z0,z1,c=.03): return [(x,y,z) for x in(x0,x1) for y in(y0+c,y1-c) for z in(z0+c,z1-c)]+[(x,y,z) for x in(x0+c,x1-c) for y in(y0,y1) for z in(z0+c,z1-c)]+[(x,y,z) for x in(x0+c,x1-c) for y in(y0+c,y1-c) for z in(z0,z1)]
def fin(P,o,u,v,poly,t=.05,trim='steel',line=None,lw=.020,mat='paint',inner='paint2',both_=True,cut=None):
    """날개·안정판 한 장: 어두운 심 + 테 + 양면 칠판 + 덧판 + 빛 줄. poly = (u,v) 볼록 다각형"""
    o,u=V(o),unit(u); v=unit(V(v)-u*(V(v)@u)); n=np.cross(u,v); q=ccw(np.array(poly,float)); P.prism(q,t*.62,o-n*t*.31,u,v,n,'dark',.004)
    a=inset2(q,.007)
    if a is None: return
    P.prism(a,t*.86,o-n*t*.43,u,v,n,trim,.003); b=inset2(a,.018)
    if b is None: return
    for s in((1,-1) if both_ else (1,)):
        nn=n*s; k=1 if s>0 else -1; U=u; W=v
        def pr(p,h0,h,m,tp=0): P.prism(ccw(np.array([[x,y*k] for x,y in p])),h,o+nn*h0,U,W*k,nn,m,0,taper=tp)
        ps=[b]
        if cut:
            m=V(math.cos(cut[0]),math.sin(cut[0])); c=b.mean(0)+m*cut[1]; ps=[ccw(x) for x in(clip2(b,c+m*.006,m),clip2(b,c-m*.006,-m)) if len(x)>2]
        for i,p in enumerate(ps):
            pr(p,t*.36,t*.26,mat,t*.10); c=inset2(p,.034)
            if c is not None and area2(c)>.004: pr(c,t*.60,t*.16,inner,t*.08)
        if line:
            (x0,y0),(x1,y1)=line; m0=o+u*x0+v*y0+nn*t*.70; m1=o+u*x1+v*y1+nn*t*.70; dd=unit(m1-m0); glow(P,(m0+m1)/2,dd,np.cross(nn,dd),nn,np.linalg.norm(m1-m0),lw)
def seam(P,a,b,n,w=.016):
    """덩어리 틈의 빛 줄 a→b"""
    a,b=V(a),V(b); d=unit(b-a); n=unit(V(n)-d*(V(n)@d)); glow(P,(a+b)/2,d,np.cross(n,d),n,np.linalg.norm(b-a),w)
def ringpiece(P,c,u,v,r0,r1,a0,a1,t,mat='metal',seg=10,bev=.006):
    """고리 조각(도). u,v 면 위, 두께 t"""
    c,u,v=V(c),unit(u),unit(v); n=np.cross(u,v); A=[math.radians(a0+(a1-a0)*i/seg) for i in range(seg+1)]; vs=[]; fs=[]
    for w in A:
        d=u*math.cos(w)+v*math.sin(w)
        for r,h in((r0,-t/2),(r1,-t/2),(r1,t/2),(r0,t/2)): vs.append(c+d*r+n*h)
    for i in range(seg):
        for k in range(4): j=(k+1)%4; fs.append([4*i+k,4*i+j,4*i+4+j,4*i+4+k])
    fs+=[[0,3,2,1],[4*seg+k for k in range(4)]]; P.raw(vs,fs,mat,bev)
def side_socket(P,x,y,z,s=1,r=.175,h=.05):
    """옆 결합 플랜지: 바깥 면이 x"""
    with P.at(T(x,y,z),R(Y,90)): P.side_mount((0,0,0),s,r,h)
def waist_ring(P): P.waist_bottom(.075)
def neck_ring(P,y=.79,z=-.06):
    with P.at(T(0,0,z)): P.lathe((0,y-.075,0),Y,ch([(.150,0),(.236,0),(.236,.030),(.222,.040),(.222,.062),(.200,.075),(.150,.075)],.004),'metal',48); P.boltring((0,y-.045,0),Y,.229,16,.007); P.disc((0,y-.07,0),Y,.155,.03,'dark',seg=32)
