"""중등급(2~3성) 팀 확장. 저등급 팀 공용 kit.py 위에 총열·날·목 링·무기 결합구·렌즈·추가 발광 재질을 더함"""
import sys,os,json,math
sys.path.insert(0,os.environ.get('KIT',os.path.join(os.path.dirname(os.path.abspath(__file__)),'base')))
import kit; from kit import *
import bpy
kit.MATS+= [m for m in ('fire','volt','acid','ice','red','clear','brown','white','bronze') if m not in kit.MATS]
_om=kit.materials
def _mats():
    M=_om()
    if 'volt' in M: return M
    def em(k,c,s,b=.3):
        m=bpy.data.materials.new(k); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*[x*b for x in c],1); p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=s; m.diffuse_color=(*c,1); M[k]=m
    em('fire',(1,.20,.02),2.6);em('volt',(.09,.34,1),1.7);em('acid',(.30,.72,.02),1.0);em('ice',(.22,.66,1),1.15);em('red',(1,.03,.02),3)
    m=bpy.data.materials.new('clear'); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(.8,.92,1,1); p.inputs['Alpha'].default_value=.20; p.inputs['Roughness'].default_value=.05; p.inputs['Coat Weight'].default_value=1; M['clear']=m
    for k,src,c in (('brown','paint',(.085,.036,.016)),('white','paint',(.42,.45,.48)),('bronze','brass',(.17,.105,.045))):
        m=M[src].copy(); m.name=k; M[k]=m
        for n in m.node_tree.nodes:
            if n.type=='MIX' and not n.inputs[6].is_linked and not n.inputs[7].is_linked:
                n.inputs[6].default_value=(*[x*.8 for x in c],1); n.inputs[7].default_value=(*[min(1,x*1.2) for x in c],1)
    return M
kit.materials=_mats
def ch(prof,b=.004,closed=True):
    """단면 모서리 모따기"""
    P=[V(p) for p in prof]; o=[]; n=len(P)
    for i,p in enumerate(P):
        if not closed and i in(0,n-1): o.append(p); continue
        a,c=P[i-1],P[(i+1)%n]; la,lc=np.linalg.norm(a-p),np.linalg.norm(c-p); o+=[p+(a-p)/la*min(b,la*.35),p+(c-p)/lc*min(b,lc*.35)]
    return o
def octo(x0,x1,y0,y1,c,c2=None):
    c2=c if c2 is None else c2; return [(x0+c,y0),(x1-c2,y0),(x1,y0+c2),(x1,y1-c2),(x1-c2,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]
def shell(prof,z0,z1,c=.05,both=False):
    P=np.array(prof,float); m=(P.min(0)+P.max(0))/2; w=P.max(0)-P.min(0); s=1-2*c/w; I=m+(P-m)*s
    a=[(x,y,z1-c) for x,y in P]+[(x,y,z1) for x,y in I]
    return a+([(x,y,z0+c) for x,y in P]+[(x,y,z0) for x,y in I] if both else [(x,y,z0) for x,y in P])
FOLD=('하체','바디','머리')
KF=lambda g:round(.85+(g-.5)*.0667,3)
class P2(Part):
    def __init__(s,id,name,g,slot,kind='',**info):
        super().__init__(id); s.id=id; s.kname=name; s.g=g; s.slot=slot; s.kind=kind; s.info=info; s.sock={}; s.mot=[]; s.k=KF(g)
        s.L=2 ; s.t=.020+.003*(g-2)*2   # 판 겹 수, 두께
    def mo(s,name,pivot,parent,kind,axis,rng):
        s.mot.append(dict(노드=name,움직임=kind,축=axis,범위=rng)); return s.on(name,pivot,parent)
    def pt(s,p): return [round(float(x),3) for x in (s.M[-1]@np.append(V(p),1))[:3]]
    def dr(s,p): return [round(float(x),3) for x in unit(s.M[-1][:3,:3]@V(p))]
    def muzzle(s,p,d=(1,0,0),**kw): s.sock.setdefault('muzzle',[]).append(dict(pos=s.pt(p),dir=s.dr(d),**kw))
    def scaled(s): return s.at(T(0,0,.05),S(s.k,s.k,s.k),T(0,0,-.05))
    # 결합
    def flange(s,r=.175,h=.05):
        n=(0,0,1); s.disc((0,0,0),n,r*.99,h*.45,'metal',seg=56,r0=r*.5); s.disc((0,0,h*.45),n,r*.86,h*.65,'dark',seg=48); s.gear((0,0,h*.05),n,r*.62,h*.4,20,.012,'steel',r*.52,True); s.disc((0,0,h*.3),n,r*.5,h*.3,'dark',seg=32); s.boltring((0,0,.0),(0,0,-1),r*.80,12,.010)
        for a in range(0,360,60):
            with s.at(R(n,a+30)): s.box((r*.95,0,h*.36),(.036,.062,h*.62),'metal',.005); s.cyl((r*.95+.012,-.036,h*.36),(r*.95+.012,.036,h*.36),.008,'steel',8)
        s.sock['mount']=dict(pos=[0,0,0],dir=[0,0,-1],radius=.175)
    def neck_ring(s,r=.19,h=.055):
        n=(0,1,0); s.lathe((0,0,0),n,ch([(r*.62,0),(r,0),(r,h*.5),(r*.9,h*.5),(r*.9,h),(r*.62,h)],.004),'metal',56); s.gear((0,h*.5,0),n,r*.985,h*.42,48,.011,'steel',r*.88); s.disc((0,h*.1,0),n,r*.64,h*.8,'dark',seg=40)
        for a in range(0,360,60):
            with s.at(R(n,a+30)): s.box((r*.985,h*.28,0),(.03,h*.5,.058),'metal',.004); s.bolt((r*.985+.015,h*.28,.016),(1,0,0),.006); s.bolt((r*.985+.015,h*.28,-.016),(1,0,0),.006)
        s.sock['neck']=dict(pos=[0,0,0],dir=[0,-1,0],radius=r)
    # 총열류: 축 +x. prof = [(x,r)...] 바깥 윤곽, bore = 구멍
    def barrel(s,c,prof,bore=0,mat='metal',depth=.14,b=.004,axis=(1,0,0),seg=40):
        P=[(r,x) for x,r in prof]; x1=prof[-1][0]; x0=prof[0][0]
        if bore: d=max(x0,x1-depth); s.lathe(c,axis,ch([(1e-4,x0)]+P+[(bore,x1),(bore,d),(1e-4,d)],b),mat,seg); s.disc(V(c)+unit(axis)*(d+.001),axis,bore*.98,.002,'rubber',seg=20)
        else: s.lathe(c,axis,ch([(1e-4,x0)]+P+[(1e-4,x1)],b),mat,seg)
    def ring(s,c,x,r,w,mat='steel',r0=None,axis=(1,0,0),b=.003): r0=r0 or r*.8; s.lathe(V(c)+unit(axis)*x,axis,ch([(r0,0),(r,0),(r,w),(r0,w)],b),mat,40)
    def brake(s,c,x0,x1,r,bore,slots=3,mat='metal'):
        """홈 뚫린 제퇴기"""
        w=(x1-x0); s.ring(c,x0,r,w*.16,mat,bore); s.ring(c,x1-w*.2,r,w*.2,mat,bore); n=slots; s.ring(c,x0,bore*1.18,w*.9,'dark',bore)
        for i in range(1,n): s.ring(c,x0+w*.16+(w*.64)*(i/n)-w*.03,r*.97,w*.06,mat,bore)
        for a in (90,270): 
            with s.at(T(*c),R((1,0,0),a)): s.box(((x0+x1)/2,0,(r+bore)/2),(w*.9,r*.95,(r-bore)*.96),mat,.004)
    def lens(s,c,n,r,mat='amber',d=None,hood=0):
        c,n=V(c),unit(n); d=d or r*.9
        if hood: hu,hv,_=frame(n); s.box(c+hv*r*1.2+n*hood*.4,(r*2.3,.012,hood*1.4),'dark',.004,(hu,hv,n))
        s.lathe(c-n*d,n,ch([(1e-4,0),(r*1.2,0),(r*1.2,d*.55),(r*1.08,d*.55),(r*1.08,d),(r*.88,d),(r*.80,d*.72),(1e-4,d*.72)],r*.05),'dark',32)
        s.lathe(c-n*r*.25,n,[(1e-4,0),(r*.80,0),(r*.80,r*.03),(r*.5,r*.16),(r*.2,r*.21),(1e-4,r*.22)],'clear',28,False); s.disc(c-n*r*.262,n,r*.44,r*.02,mat,seg=20); s.disc(c-n*r*.27,n,r*.8,r*.02,'glass',seg=24); s.disc(c-n*r*.262,n,r*.6,r*.035,'steel',seg=24,r0=r*.52)
        s.boltring(c,n,r*.98,6,r*.06)
    def text(s,c,u,v,n,txt,h=.03,mat='amber'):
        cu=bpy.data.curves.new('t','FONT'); cu.body=txt; cu.size=h*1.35; cu.align_x='CENTER'; cu.align_y='CENTER'; o=bpy.data.objects.new('t',cu); me=o.to_mesh(); c,u,v,n=map(V,(c,u,v,n))
        s.raw([c+u*q.co.x+v*q.co.y+n*.0018 for q in me.vertices],[list(f.vertices) for f in me.polygons],mat); o.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.curves.remove(cu)
    def armor(s,pts,t=None,*a,**k):
        """하체·바디·머리: 꺾인 두꺼운 판 한 장(kit 2차 armor). 무기: 면마다 덧댄 판"""
        if a or s.slot in FOLD: return super().armor(pts,s.t if t is None else t,*a,**k)
        k={**dict(t=s.t if t is None else t,layers=s.L,split=.36,cut=.012),**k}; s.plated(pts,**k)
    def plated(s,pts,t=.03,layers=1,skip=None,deco=None,core='dark',gap=.007,bolt=.009,minsize=.05,split=None,mat=None,cut=0,step=.17,thick=None):
        if s.slot not in FOLD: return super().plated(pts,t,layers,skip,deco,core,gap,bolt,minsize,split,mat or 'paint',cut,step,thick)
        def key(n,c):   # 큰 덩어리는 앞·옆·뒤·위 몇 장으로만 나눔
            if not split: return 0
            return 'T' if n[1]>.72 else('F' if n[0]>.80 else('B' if n[0]<-.80 else('L' if n[2]>0 else 'R')))
        tt=(lambda k,F:float(np.mean([thick(n) for _,n in F]))) if thick else t
        super().armor(pts,tt,skip,key,1,deco,core,min(gap,.007),bolt=bolt,mat=mat,step=step,overlay=.75 if layers>1 else .15)
    def blade(s,st,mat='steel',edge='chrome',glow=None,gw=(.25,.45)):
        """st=[(x, 등 y, 경계 y, 날 y, 두께)...] x 방향으로 뻗는 날"""
        A=[];B=[];G=[]
        for x,yb,ym,ye,t in st:
            c=t*.28; q=1 if yb>ye else -1
            A.append([(x,yb,-t/2+c),(x,yb,t/2-c),(x,yb-q*c,t/2),(x,ym,t/2),(x,ym,-t/2),(x,yb-q*c,-t/2)]); B.append([(x,ym,t/2),(x,ye,.0006),(x,ye,-.0006),(x,ym,-t/2)])
            a,b=yb+(ym-yb)*gw[0],yb+(ym-yb)*gw[1]; G.append([(x,a,t*.52),(x,b,t*.52),(x,b,-t*.52),(x,a,-t*.52)])
        def loft(L,m,cap=True):
            n=len(L[0]); vs=sum(L,[]); f=[[i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k] for i in range(len(L)-1) for k in range(n)]; f=[q[::-1] for q in f] if (st[0][1]>st[0][3]) else f
            if cap: f+= [list(range(n)),[(len(L)-1)*n+k for k in range(n)]]
            s.raw(vs,f,m)
        loft(A,mat);loft(B,edge)
        if glow: loft(G[1:-1],glow)
    def fin(s,pts,z0,z1,mat='metal',b=.003): s.prism(np.array(pts,float),z1-z0,(0,0,z0),(1,0,0),(0,1,0),(0,0,1),mat,b)
    def spec(s):
        lo,hi=s.bounds(); r=lambda v:[round(float(x),3) for x in v]; used={}
        for n,d in s.nodes.items():
            for i in set(d['m']): used.setdefault(kit.MATS[i],set()).add(n)
        glow={m:sorted(used[m]) for m in('cyan','fire','volt','acid','ice','red') if m in used}
        return dict(id=s.id,이름=s.kname,등급=s.g,부위=s.slot,종류=s.kind,좌표='앞 +x, 위 +y, 바깥(왼쪽) +z, 단위 바디 폭 1, 원점 = 주 결합 자리',크기=dict(길이_x=round(float(hi[0]-lo[0]),3),높이_y=round(float(hi[1]-lo[1]),3),폭_z=round(float(hi[2]-lo[2]),3)),범위=[r(lo),r(hi)],결합=s.sock,움직이는_부분=s.mot,떨어지는_장갑판=[n for n in s.order if n.startswith('armor')],
          노드={n:dict(부모=s.nodes[n]['parent'],피벗=r(s.nodes[n]['pivot'])) for n in s.order},발광=glow,삼각형=s.tris(),**s.info)
# 아주 짧은 변을 합쳐 판이 뒤집혀 생기는 검은 틈을 없앰
_ins=kit.inset2
def _clean(p,tol):
    p=[V(q) for q in p]; ch_=True
    while ch_ and len(p)>3:
        ch_=False
        for i in range(len(p)):
            j=(i+1)%len(p)
            if np.linalg.norm(p[i]-p[j])<tol: p[i]=(p[i]+p[j])/2; p.pop(j); ch_=True; break
    # 너무 뾰족한 꼭짓점은 잘라 냄
    o=[]
    for i,b in enumerate(p):
        a,c=p[i-1],p[(i+1)%len(p)]; e,f=a-b,c-b; ca=(e@f)/(np.linalg.norm(e)*np.linalg.norm(f)+1e-12)
        if ca>.55 and len(p)>2: k=min(.03,np.linalg.norm(e)*.3,np.linalg.norm(f)*.3); o+=[b+unit(e)*k,b+unit(f)*k]
        else: o.append(b)
    return np.array(o)
def inset2(p,m):
    q=_ins(p,m)
    if q is None or len(q)<3: return None
    q=_clean(q,.013); return q if len(q)>2 and area2(q)>1e-6 else None
kit.inset2=inset2
SPEC_={}
try: SPEC_={(d['부위'],d['이름'],float(d['등급'])):d for d in json.load(open('/mnt/project-files/design/parts-spec-v2/parts-v2.json')) if '이름' in d}
except Exception as e: print('규격표 없음',e)
# 등급별 크기 배율: 이 숫자만 바꾸면 덩어리·무기 길이·다리 굵기가 함께 바뀜. 결합 자리 지름(허리 .67, 목 .38, 옆 .35)은 그대로
SIZE={2.0:1.,2.5:1.,3.0:1.}; LEG_D={2.0:1.,2.5:1.,3.0:1.}
SIZE.update({float(k):v for k,v in json.loads(os.environ.get('SIZE','{}')).items()}); LEG_D.update({float(k):v for k,v in json.loads(os.environ.get('LEG_D','{}')).items()})
for (sl,nm,g),d in list(SPEC_.items()):
    k=SIZE.get(g,1.)
    if isinstance(d.get('크기'),dict) and k!=1.: d['크기']={a:(round(v*k,4) if isinstance(v,(int,float)) else v) for a,v in d['크기'].items()}
    if isinstance(d.get('뼈대지름'),(int,float)): d['뼈대지름']*=LEG_D.get(g,1.)
PARTS={}
def part(id,name,g,slot,kind='',**info):
    def d(f):
        def mk():
            p=P2(id,name,g,slot,kind,**info); q=SPEC_.get((slot,name,float(g)))
            if q and slot=='무기' and '크기' in q:   # 기획 규격표 길이에 맞춤(결합구는 그대로)
                p.k=1.; f(p); lo,hi=p.bounds(); k=q['크기']['길이']/(hi[0]-lo[0]); p=P2(id,name,g,slot,kind,**info); p.k=float(k); p.info['규격']=q['크기']; p.info['무게']=q.get('무게',p.info.get('무게'))
            f(p); return p
        PARTS[id]=mk; return f
    return d
