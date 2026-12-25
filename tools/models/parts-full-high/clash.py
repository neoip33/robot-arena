"""겹침 검사: python clash.py all | 부품id…   겉면을 .025 칸으로 나눠 두 부품이 같은 칸을 쓰는 넓이를 잼(결합 원판 둘레는 뺌).
바디-하체는 바디를 30도씩 돌리며(12방향), 옆 무기는 30도씩 위아래로(-30·0·30) 기울이며 봄"""
import sys,math,json,os
from view import *
from allparts import PARTS as _P
import numpy as np
C=.03; F2G=np.array([[0,0,-1],[0,1,0],[1,0,0.]]); _c={}
def sample(v,f):
    """면을 칸보다 촘촘한 점으로. 같은 크기끼리 묶어 한 번에"""
    v=np.asarray(v); t=np.array([(q[0],q[i],q[i+1]) for q in f for i in range(1,len(q)-1)]); A,B,D=v[t[:,0]],v[t[:,1]],v[t[:,2]]; N=lambda x:np.linalg.norm(x,axis=1)
    n=(np.maximum(np.maximum(N(B-A),N(D-A)),N(D-B))/(C*.8)).astype(int)+1; o=[]
    for m in np.unique(n):
        i,j=np.mgrid[0:m+1,0:m+1]; k=i+j<=m; s,u=i[k]/m,j[k]/m; q=n==m; o.append((A[q][:,None]+(B-A)[q][:,None]*s[None,:,None]+(D-A)[q][:,None]*u[None,:,None]).reshape(-1,3))
    return np.vstack(o)
def pts(id):
    """겉면 점(게임 좌표, 원본 쪽)"""
    if id in _c: return _c[id]
    fn='/tmp/clash_%s.npy'%id
    if os.path.exists(STD+id+'.glb'):
        import trimesh
        if os.path.exists(fn): p=np.load(fn)
        else: m=trimesh.load(STD+id+'.glb',force='mesh'); p=sample(m.vertices,m.faces); np.save(fn,p)
    elif os.path.exists(fn) and os.path.getmtime(fn)>max(os.path.getmtime(x+'.py') for x in('legs','bodies','heads','guns','chems','melees','shields','hero5')): p=np.load(fn)
    else: P=PARTS[id](); p=np.vstack([sample(n['v'],n['f']) for n in P.nodes.values() if n['f']]); p=p[np.unique(np.round(p/(C*.5)).astype(int),axis=0,return_index=True)[1]]; np.save(fn,p)
    p=p@F2G.T; p=p[np.unique(np.round(p/(C*.5)).astype(int),axis=0,return_index=True)[1]]; _c[id]=p; return p
key=lambda p:(lambda q:(q[:,0]+400)*1000000+(q[:,1]+400)*1000+q[:,2]+400)(np.floor(p/C).astype(np.int64))
def hit(a,b):
    """겹친 칸 수와 그 자리"""
    lo=np.maximum(a.min(0),b.min(0))-C; hi=np.minimum(a.max(0),b.max(0))+C
    if (lo>hi).any(): return 0,None
    a=a[((a>=lo)&(a<=hi)).all(1)]; b=b[((b>=lo)&(b<=hi)).all(1)]
    if not len(a) or not len(b): return 0,None
    k=np.intersect1d(key(a),key(b))
    if not len(k): return 0,None
    q=a[np.isin(key(a),k)]; return len(k),(q.min(0).round(2).tolist(),q.max(0).round(2).tolist())
ry=lambda p,d:(lambda c,s:np.c_[p[:,0]*c+p[:,2]*s,p[:,1],-p[:,0]*s+p[:,2]*c])(math.cos(math.radians(d)),math.sin(math.radians(d)))
rxx=lambda p,d:(lambda c,s:np.c_[p[:,0],p[:,1]*c-p[:,2]*s,p[:,1]*s+p[:,2]*c])(math.cos(math.radians(d)),math.sin(math.radians(d)))
def legs_body(l,b,lk):
    L=pts(l)*lk; B=pts(b); L=L[np.hypot(L[:,0],L[:,2])>.44]; B=B[np.hypot(B[:,0],B[:,2])>.44]; L=L[L[:,1]>B[:,1].min()-.1]
    return max(((hit(ry(B,d),L)[0],d,hit(ry(B,d),L)[1]) for d in range(0,360,30)),key=lambda t:t[0])
def wpn(id,sock,sd,pitch=0,free=.27):
    w=pts(id); r=np.hypot(w[:,1],w[:,2]); w=w[~((r<free)&(w[:,0]>-.16))]; w=rxx(w,-pitch)
    return w*[-1 if sd>0 else 1,1,1]+sock
SK_=dict(humanoid=dict(arm=(.5,.526,-.065)),core=dict(arm=(.62,.526,-.065)),turret=dict(arm=(.62,.85,-.065),roof=(.46,1.5,-.16),aux=(.66,.2,.3)))
def arm_wpn(id,sd,a,p):
    ROLL,L1,OUT,FW,UP=.24,.496,.416,.32,-.008; sx,sy,sz=SK_['humanoid']['arm']
    f=L1*math.sin(a)+FW*math.cos(p)-UP*math.sin(p); u=-L1*math.cos(a)+FW*math.sin(p)+UP*math.cos(p); cr,sr=math.cos(ROLL),math.sin(ROLL)
    return wpn(id,(0,0,0),sd,math.degrees(p))+np.array([sd*(sx+OUT*cr-u*sr),sy+OUT*sr+u*cr,sz+f])
LEGK={'이족':1.25,'4족':1.15,'캐터필러':1.15}
