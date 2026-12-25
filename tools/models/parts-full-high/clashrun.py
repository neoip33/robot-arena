from clash import *
from clash import _c
import concurrent.futures as cf
B=[k for k in INFO if INFO[k]['part']=='body']; L=[k for k in INFO if INFO[k]['part']=='legs']; H=[k for k in INFO if INFO[k]['part']=='head']; W=[k for k in INFO if INFO[k]['part']=='weapon' and INFO[k].get('shape') not in('melee2','mount')]
import time; t0=time.time()
def cache(i): pts(i); _c.clear()
def one(b):
    out=[]; bt=INFO[b]['bodyType']
    for l in L+['legs-biped','legs-quad','legs-tracked']:
        t=INFO[l]['type'] if l in INFO else {'legs-biped':'이족','legs-quad':'4족','legs-tracked':'캐터필러'}[l]; n,d,bx=legs_body(l,b,LEGK[t])
        if n>12: out.append((n,'하체',l,d,bx))
    B_=pts(b); n,bx=hit(B_,pts('booster-back')+[0,.5,-.7]); 
    if n>40: out.append((n,'부스터','',0,bx))
    for h in H+['head-scout','head-heavy','head-core']:
        p=pts(h)*.35+[0,.79+(.12 if bt=='turret' else 0),-.06]; p=p[(np.hypot(p[:,0],p[:,2]+.06)>.17)|(p[:,1]>.95)]; n,bx=hit(B_,p)
        if n>25: out.append((n,'관제',h,0,bx))
    for w in W+[x for x in('cannon-1','weapon-minigun','weapon-missile','weapon-shield','weapon-acid') if os.path.exists(STD+x+'.glb')]:
        best=(0,)
        if bt=='humanoid':
            for a,p in((.15,0),(.15,.52),(.15,-.52),(-.2,-.45)):
                n,bx=hit(B_,arm_wpn(w,1,a,p)); best=max(best,(n,'옆',w,round(math.degrees(p)),bx),key=lambda t:t[0])
        else:
            for s,q in SK_[bt].items():
                for d in((-30,0,30) if s=='arm' else (-15,0,15)):
                    n,bx=hit(B_,wpn(w,np.array(q),1,d)); best=max(best,(n,s,w,d,bx),key=lambda t:t[0])
        if best[0]>25: out.append(best)
    return b,out
if __name__=='__main__':
    ids=[x for x in B+['body-2','body-light','body-heavy'] if len(sys.argv)<2 or x in sys.argv[1:]]
    for k,t in(('body-2','humanoid'),('body-light','core'),('body-heavy','turret')): INFO[k]=dict(part='x',bodyType=t)
    with cf.ProcessPoolExecutor(3) as ex:
        list(ex.map(cache,list(INFO)[:-3]+['booster-back'],chunksize=6)); print('준비',round(time.time()-t0),flush=True)
        for b,o in ex.map(one,ids):
            o.sort(key=lambda t:-t[0]); print('==',b,len(o),flush=True); 
            for x in o[:14]: print('  ',*x,flush=True)
