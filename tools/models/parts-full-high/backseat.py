"""등 무기 자리 찾기: 인간형·스텔스형 바디 등 위에서 원거리·화학 무기 32종이 어깨·등 장비·관제 모듈·옆 무기와 안 부딪히는 가장 낮은 자리"""
from clash import *; import concurrent.futures as cf
W=[k for k in INFO if INFO[k]['part']=='weapon' and INFO[k]['type'] in('소구경','대구경','미사일','화학')]
def one(b):
    B=pts(b); best=None; Wp=[wpn(w,np.zeros(3),1,0,.22) for w in W]
    from collections import Counter
    for x in(.20,.28):
        for z in(-.45,-.25,-.10):
            for y in np.arange(1.0,1.9,.08):
                o=np.array([x,y,z]); n=sorted(((hit(B,w+o)[0],k) for w,k in zip(Wp,W)),reverse=True); 
                if n[0][0]<=45:
                    c=(round(float(y),2),x,z,n[0]); best=min(best,c) if best else c; break
    return b,best
if __name__=='__main__':
    with cf.ProcessPoolExecutor(3) as ex:
        for r in ex.map(one,[k for k in INFO if INFO[k]['part']=='body' and INFO[k]['bodyType']!='turret']): print(*r,flush=True)
