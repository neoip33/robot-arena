"""체험판 부품에 덧대는 판(무료 Blender 코드). 좌표는 게임 기준(옆 x, 위 y, 앞 z)으로 적고 G2F가 파일 기준(앞 +x)으로 돌린다.
기준 그림의 언어: 모서리를 깎은 두꺼운 판, 갈라진 틈, 볼트, 비스듬한 홈, 통풍구, 경첩, 유압, 전선, 긁힌 자국. 빛은 아주 조금만"""
import contextlib
from ext import *; import kit
from melee_std import cyl2,slots,clevis,slot,X,Y,Z
N=(.040,.060,.118); N2=(.070,.102,.190)
kit.SPEC.update(paint=(N,.50,.25,(.33,.355,.41),1.0,.85),paint2=(N2,.48,.25,(.36,.385,.44),1.0,.8),amber=((.62,.30,.035),.55,.15,(.12,.10,.09),1.0,.7),metal=((.088,.092,.100),.46,.62,(.34,.345,.36),1.0,.7),dark=((.030,.032,.037),.60,.45,(.16,.165,.18),.8,.5),steel=((.20,.205,.215),.40,.85,(.46,.46,.48),.9,.7),
    brass=((.215,.140,.066),.42,.85,(.52,.38,.21),.9,.8),copper=((.155,.070,.036),.45,.85,(.50,.31,.17),.8,.8),chrome=((.38,.385,.40),.22,1,(.7,.7,.72),0,.35)); kit.SCR.update(paint=.62,paint2=.62,metal=.45)
G2F=np.array([[0,0,1,0],[0,1,0,0],[-1,0,0,0],[0,0,0,1.]])
PARTS={}; JOINT={}
def part(id,joints=None):
    def d(f):
        def mk():
            P=P2(id,id,2.5,'x'); P.sty=None
            with P.at(G2F): f(P)
            return P
        PARTS[id]=mk; return f
    return d
@contextlib.contextmanager
def both(P,seed=1):
    """좌우 대칭: x>0(R)로 적으면 L은 거울로. 장식 난수도 같게"""
    pass
def sides(P,f,seed=3):
    for s,n in((1,'R'),(-1,'L')):
        P.rng.seed(seed)
        with P.at(S(s,1,1)): f(n)
def basis(n,up):
    n=unit(n); y=unit(V(up)-n*(V(up)@n)); return np.cross(y,n),y,n
def glow(P,c,u,v,n,w,h,to=None):
    """빛 줄: 홈은 지금 노드에, 빛나는 면은 glow_ 노드에(게임이 편 색으로 바꾸고 고장 때 깜빡이게)"""
    h=h*1.7; w=w*1.15; c,u,v,n=map(V,(c,u,v,n)); P.prism(cutcorners([[-w/2-h,-h*1.1],[w/2+h,-h*1.1],[w/2+h,h*1.1],[-w/2-h,h*1.1]],h*.6),.012,c,u,v,n,'metal',.003); P.prism([[-w/2-h*.4,-h*.75],[w/2+h*.4,-h*.75],[w/2+h*.4,h*.75],[-w/2-h*.4,h*.75]],.0135,c,u,v,n,'dark',0)
    k=P.cur
    with P.on('glow_'+k,(0,0,0),k): P.prism([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],.0165,c,u,v,n,'cyan')
def clipm(P,a,b,n,w=.045,t=.05):
    """판 가장자리를 무는 물림쇠(기준 그림의 모서리 철물). a→b 가장자리 가운데"""
    a,b,n=V(a),V(b),V(n); d=unit(b-a); c=(a+b)/2; o=np.cross(d,n); P.box(c+n*t*.35-o*.004,(w,.030,t*1.15),'metal',.004,(d,o,n)); P.bolt(c+n*t*.93-o*.006,n,.007)
import os; GOLD=float(os.environ.get('GOLD',9))   # 이보다 큰 판에 호박색 테(하체·바디 .14~.17, 헤드 .10~.11). 전투용은 merge/gain.mjs가 테 색을 호박색으로 낮춤
def tile(P,c,n,up,q,t=.05,cut=None,off=0,raise_=1,deco=(),bolt=.0095,mat='paint',m2='paint2',clips=(),line=None,flip=False,slot_=True,tp=.35,sub=None,gold=None):
    """두꺼운 덧판 한 벌. cut = 갈라지는 틈의 방향(라디안), off = 틈 위치, raise_ = 큰 조각에 덧판, sub = 덧판 겹 수, clips = 물림쇠를 달 변 번호"""
    u,v,n=basis(n,up); c=V(c); q=ccw(np.array(q,float)*([-1,1] if flip else 1)); 
    if gold is None: gold=math.sqrt(area2(q))>GOLD
    if gold: qc=q.mean(0); P.prism(qc+(q-qc)*(1+.026/np.ptp(q,0).min()),t*.62,c-n*t*.10,u,v,n,'amber',0)   # 인간형 팔과 같은 호박색 테
    P.prism(q,t*.75,c-n*t*.35,u,v,n,'dark',.004); p0=inset2(q,.010); ps=[p0]
    if cut is not None: m=V(math.cos(cut),math.sin(cut)); o=p0.mean(0)+m*off; ps=[x for x in(clip2(p0,o+m*.0045,m),clip2(p0,o-m*.0045,-m)) if len(x)>2]
    ps.sort(key=lambda p:-area2(ccw(p))); z=t*.35; out=[]; ps=[ccw(p) for p in ps]
    for i,p in enumerate(ps):
        h=t*(1 if i==0 else .80); P.prism(p,h,c+n*z,u,v,n,mat,0,taper=t*tp); top=c+n*(z+h); r=inset2(p,t*tp+.004)
        if r is None: continue
        sz=math.sqrt(area2(r)); ce=r.mean(0); lo,hi=r.min(0),r.max(0); w,hh=hi-lo
        if bolt and sz>.07: P.bolts_on(r,top,u,v,n,bolt*1.8,bolt,.15)
        D=[d for d in deco if (d[0]=='2')==(i==1)]; D=[d.lstrip('2') for d in D]
        if i==0 and raise_ and sz>.13:
            g=inset2(r,max(bolt*3.0,sz*.07)); g=g if g is not None and inset2(cutcorners(g,sz*.10),.012+t*.26) is not None else None
            if g is not None:
                g=cutcorners(g,sz*.10); P.prism(g,.0025,top,u,v,n,'dark'); g=inset2(g,.006); h2=t*.40
                P.prism(g,h2,top,u,v,n,m2,0,taper=h2*.6); top=top+n*h2; g0=g; g=inset2(g,h2*.6+.003); g=g0 if g is None else g; ce=g.mean(0); lo,hi=g.min(0),g.max(0); w,hh=hi-lo
                if slot_: slots(P,[ce+(x-ce)*.80 for x in g][::max(1,len(g)//4)],0,n,top,u,v,min(.030,sz*.10))
        P.details(np.array(g if (i==0 and raise_ and sz>.13 and g is not None) else r),top,u,v,n,D,m2)
        out.append(top)
        if i==0 and line: a,b,h=line; a,b=(V(x)*([-1,1] if flip else 1) for x in(a,b)); d=unit(b-a); m=(a+b)/2; du=u*d[0]+v*d[1]; glow(P,top+u*m[0]+v*m[1],du,np.cross(n,du),n,np.linalg.norm(b-a),h)
    k=len(q)
    for i in clips: a,b=q[i%k],q[(i+1)%k]; clipm(P,c+u*a[0]+v*a[1]+n*t*.1,c+u*b[0]+v*b[1]+n*t*.1,n,min(.05,np.linalg.norm(b-a)*.4),t)
    return out
def wire(P,pts,r=.014,mat='rubber'):
    P.hose(pts,r,mat,seg=8,sub=4)
    for a,b in((pts[0],pts[1]),(pts[-1],pts[-2])): a,b=V(a),V(b); d=unit(b-a); P.cyl(a-d*r*.8,a+d*r*2.6,r*1.55,'brass',12)
def nozzle(P,a,b,r,on=None):
    """추진구: 겹 고리 통 + 안쪽 빛"""
    a,b=V(a),V(b); d=unit(b-a); L=np.linalg.norm(b-a); P.lathe(a,d,ch([(.01,0),(r*.78,0),(r*.82,L*.35),(r,L*.45),(r,L*.62),(r*.90,L*.68),(r*1.10,L),(r*.92,L),(r*.72,L*.70),(.01,L*.68)],.004),'metal',28); P.ring(a,L*.45,r*1.04,L*.17,'brass',axis=d)
    for i in range(8):
        w=2*math.pi*i/8; u,v,_=frame(d); e=u*math.cos(w)+v*math.sin(w); P.box(a+d*L*.84+e*r*1.04,(r*.30,L*.26,.010),'steel',.002,(np.cross(d,e),d,e))
    k=P.cur
    with P.on('glow_'+k,(0,0,0),k): P.disc(a+d*L*.685,d,r*.66,.006,'cyan',seg=16)
