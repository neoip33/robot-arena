"""우리 게임 전용 작곡 엔진: CC0 오케스트라 녹음(VSCO 2 CE 등)을 악기로 연주 + 직접 합성한 신스·기타·베이스 + 믹스."""
import json,numpy as np,os,re,subprocess
from numba import njit
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
SR=44100
W=os.environ.get('MUSIC_WORK','/tmp/w')
IDX=json.load(open(f'{W}/index.json'))
rng=np.random.default_rng(7)
db=lambda g:10**(g/20)
hz=lambda m:440*2**((m-69)/12)
NN={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nt(s):
    a=NN[s[0]]; i=1
    while s[i] in '#b': a+=1 if s[i]=='#' else -1; i+=1
    return a+12*(int(s[i:])+1)
def filt(x,kind,f,order=2):
    return sosfilt(butter(order,f,kind,fs=SR,output='sos'),x,axis=0)
def shelf(x,f,g,kind='high'):
    y=filt(x,'highpass' if kind=='high' else 'lowpass',f,1); return x+y*(db(g)-1)
def bell(x,f,g,q=1.0):
    w=2*np.pi*f/SR;A=10**(g/40);a=np.sin(w)/(2*q);c=np.cos(w)
    sos=np.array([[1+a*A,-2*c,1-a*A,1+a/A,-2*c,1-a/A]]);sos=sos/sos[0,3]
    return sosfilt(sos,x,axis=0)
@njit(cache=True)
def resamp(x,ratio,start,n):
    out=np.zeros((n,2),np.float32); L=len(x)
    for i in range(n):
        p=start+i*ratio; k=int(p)
        if k+2>=L: break
        f=p-k; k0=k-1 if k>0 else 0
        for c in range(2):
            a=x[k0,c];b=x[k,c];d=x[k+1,c];e=x[k+2,c]
            out[i,c]=b+.5*f*(d-a+f*(2*a-5*b+4*d-e+f*(3*(b-d)+e-a)))
    return out
_c={}
def raw(i):
    if i not in _c:_c[i]=np.load(f'{W}/npy/{i}.npy').astype(np.float32)/32767
    return _c[i]
def add(buf,x,t,g=1.0):
    i=int(round(t*SR)); 
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(buf)-i)
    if n>0: buf[i:i+n]+=x[:n]*g
def panner(x,p):  # constant power balance
    a=(p+1)*np.pi/4; return x*np.array([np.cos(a),np.sin(a)],np.float32)*1.414
class Inst:
    """pack=프리솔브 묶음 번호. layers: 센 녹음부터. 음정은 녹음마다 잰 값으로 바로잡음"""
    def __init__(s,packs,sus=True,rx=None):
        s.sus=sus; s.notes=[]
        for r in IDX:
            if r['pack'] not in packs or r['pitch'] is None or (rx and not re.search(rx,r['name'])):continue
            d=r['pitch']-r['guess']; d=((d+6)%12)-6
            if abs(d)>.35:d=0
            m=re.search(r'_v(\d)',r['name']); x=raw(r['id']); e=np.abs(x).max(1); w=441
            e=e[:len(e)//w*w].reshape(-1,w).max(1); pk=e[:120 if sus else 40].max()
            at=float(np.argmax(e>.5*pk))*.01
            lo=int(at*SR); body=x[lo:lo+int((1.2 if sus else .12)*SR)]
            s.notes.append(dict(id=r['id'],p=r['guess']+12+d,v=int(m[1]) if m else 1,at=min(at,.16),lv=float(np.sqrt((body**2).mean()))+1e-5))
        s.k=0
    def play(s,buf,t,m,dur,vel=1.0,pan=0,rel=.12,width=.6,soft=False,bright=True):
        c=sorted({n['v'] for n in s.notes}); 
        want=c[0] if soft else c[-1]
        cand=[n for n in s.notes if n['v']==want] or s.notes
        dm=min(abs(n['p']-m) for n in cand)
        if dm>3.2:
            cand=s.notes; dm=min(abs(n['p']-m) for n in cand)
        cand=[n for n in cand if abs(n['p']-m)<dm+.6]; s.k+=1; n=cand[s.k%len(cand)]
        x=raw(n['id']); r=2**((m-n['p'])/12); at=n['at']/r
        L=int((dur+at+rel*3)*SR); y=resamp(x,r,0,L)
        a=int((dur+at)*SR); 
        env=np.ones(L,np.float32); 
        if a<L: env[a:]=np.exp(-np.arange(L-a)/(rel*SR))
        env[:60]*=np.linspace(0,1,60); env[-900:]*=np.linspace(1,0,900); y*=env[:,None]
        mid=y.mean(1,keepdims=True); y=mid+(y-mid)*width*1.4
        add(buf,panner(y,pan),t-at,.1/n['lv']*vel)
def ens(inst,buf,t,m,dur,vel=1,pan=0,voices=2,spread=.25,**k):
    """여러 명이 부는 것처럼 음정·시간을 조금씩 어긋나게 겹침"""
    for v in range(voices):
        o=(v-(voices-1)/2)
        inst.play(buf,t+rng.normal(0,.007)+abs(o)*.004,m+o*.07+rng.normal(0,.02),dur,vel*voices**-.6*(1+rng.normal(0,.05)),np.clip(pan+o*spread,-1,1),**k)
class Kit:
    def __init__(s,**m): s.m={k:[r for r in IDX if re.search(v,r['title'])] for k,v in m.items()}; s.k=0; 
    def hit(s,buf,t,name,vel=1,pan=0,tune=0,dur=None,rel=.05,lead=None):
        c=s.m[name]; assert c,name; s.k+=1; r=c[s.k%len(c)]; x=raw(r['id']); rt=2**(tune/12)
        n=int(len(x)/rt) if dur is None else min(int(len(x)/rt),int((dur+rel*4)*SR))
        y=resamp(x,rt,0,n)/r['peak']
        if dur is not None:
            a=int(dur*SR)
            if a<n:y[a:]*=np.exp(-np.arange(n-a)/(rel*SR))[:,None].astype(np.float32)
        add(buf,panner(y,pan),t-(lead or 0)+rng.normal(0,.0015),vel)
# ---------- 합성 악기 ----------
@njit(cache=True)
def saw_bl(f,n,ph,sr=44100.0):
    y=np.zeros(n,np.float32); p=ph
    for i in range(n):
        dt=f[i]/sr; p+=dt
        if p>=1:p-=1
        v=2*p-1
        if p<dt: q=p/dt; v-=q+q-q*q-1
        elif p>1-dt: q=(p-1)/dt; v-=q*q+q+q+1
        y[i]=v
    return y
@njit(cache=True)
def svf(x,fc,q,mode,sr=44100.0):
    y=np.zeros_like(x);a=0.0;b=0.0;k=1/q
    for i in range(len(x)):
        g=np.tan(np.pi*min(fc[i],19000)/sr);h=1/(1+g*(g+k))
        v3=x[i]-b;v1=h*(a+g*v3);v2=b+g*v1;a=2*v1-a;b=2*v2-b
        y[i]=v2 if mode==0 else v1*k if mode==1 else x[i]-k*v1-v2
    return y
def adsr(n,a,d,s,r,rel_at):
    t=np.arange(n)/SR; e=np.where(t<a,t/max(a,1e-4),s+(1-s)*np.exp(-(t-a)/d)); k=int(rel_at*SR)
    if k<n:e[k:]=e[k]*np.exp(-(t[k:]-t[k])/r)
    return e.astype(np.float32)
def supersaw(m,dur,cut=4000,det=.12,v=7,a=.01,rel=.15,vib=0,env=0,q=.8,d=.3,s=.8):
    n=int((dur+rel*5)*SR);t=np.arange(n)/SR;L=np.zeros(n,np.float32);R=L.copy()
    for i in range(v):
        o=(i/(v-1)*2-1) if v>1 else 0
        f=hz(m+o*det)*(1+vib*np.sin(2*np.pi*5.4*t+i*.2)*np.clip(t*3-.6,0,1)); w=saw_bl(f,n,rng.random())
        L+=w*np.sqrt(.5-.38*o);R+=w*np.sqrt(.5+.38*o)
    e=adsr(n,a,d,s,rel,dur); fc=np.clip(cut*(1+env*np.exp(-t/.12)),60,18000)
    return np.stack([svf(L,fc,q,0),svf(R,fc,q,0)],1)*e[:,None]/v**.5
def bass(m,dur,cut=700,env=4,drive=2.5,rel=.03):
    n=int((dur+rel*5)*SR);t=np.arange(n)/SR;f=np.full(n,hz(m))
    x=saw_bl(f,n,.0)+.7*np.sign(np.sin(2*np.pi*hz(m)*1.003*t)).astype(np.float32)*.6
    x=svf(x.astype(np.float32),cut*(1+env*np.exp(-t/.07)),1.6,0); x=np.tanh(x*drive)*.6+.55*np.sin(2*np.pi*hz(m)*t)
    x=x*adsr(n,.003,.25,.75,rel,dur); return np.stack([x,x],1).astype(np.float32)
def bellsyn(m,dur=3,b=1.0):
    n=int(dur*SR);t=np.arange(n)/SR;f=hz(m);y=0
    for r,a,d in((1,1,1.6),(2.003,.45,.9),(2.99,.25,.6),(4.17,.22*b,.35),(5.43,.16*b,.22),(6.8,.1*b,.13)): y=y+a*np.exp(-t/d)*np.sin(2*np.pi*f*r*t+.3*r)
    y=y*np.minimum(1,t/.002)*np.minimum(1,(dur-t)/.1); return np.stack([y,np.roll(y,90)],1).astype(np.float32)*.4
@njit(cache=True)
def ks(f,n,seed,damp,bright,sr=44100.0):
    np.random.seed(seed);D=sr/f-.5-(1-bright)*.0;L=int(D);fr=D-L;b=np.zeros(L+2,np.float32);lp=0.0
    for i in range(L+2):
        r=np.random.random()*2-1;lp+=(r-lp)*bright;b[i]=lp
    c=b.copy();pk=int((L+2)*.13)
    for i in range(L+2):b[i]=c[i]-c[i-pk]
    y=np.zeros(n,np.float32);k=0;M=L+2;prev=0.0
    for i in range(n):
        a=b[(k-L)%M];d=b[(k-L-1)%M];v=a*(1-fr)+d*fr;o=damp*(.5*v+.5*prev);prev=v;y[i]=v;b[k%M]=o;k=(k+1)
    return y
_cab=None
def guitar(ms,dur,mute=False,gain=22,seed=1):
    """전기 기타(현 떨림 계산 + 찌그러뜨림 + 스피커통 필터). 좌우 두 번 녹음한 것처럼 따로 만듦"""
    out=[]
    n=int((dur+.12)*SR);t=np.arange(n)/SR
    for ch in range(2):
        x=np.zeros(n,np.float32)
        for j,m in enumerate(ms):
            f=hz(m+rng.normal(0,.035)); dly=int(rng.integers(0,200)); T=.10 if mute else 4.
            damp=min(.9995,.001**(1/(f*(T*4 if mute else T))))
            y=ks(f,n-dly,int(rng.integers(1,1<<30)),damp,.45 if mute else .8); x[dly:]+=y
        x=filt(x,'highpass',110 if not mute else 85); x=bell(x,750,5,.7)
        x/=np.abs(x).max()+1e-6
        if mute:x*=np.exp(-t/.16)
        y=np.tanh(x*gain+.15)-np.tanh(.15); y=np.tanh(filt(y,'highpass',90)*1.6)
        y=filt(filt(y,'lowpass',4600,4),'highpass',85,2); y=bell(bell(bell(y,2500,5,1.1),420,-4,1),115,3 if mute else 1,1.)
        e=np.ones(n);k=int(dur*SR);e[k:]=np.exp(-np.arange(n-k)/(.018*SR)); e[:40]=np.linspace(0,1,40);out.append(y*e)
    return np.stack(out,1).astype(np.float32)*.5
def noise(n):return rng.normal(0,.3,(n,2)).astype(np.float32)
def riser(dur,f0=300,f1=9000):
    n=int(dur*SR);x=noise(n);u=np.linspace(0,1,n);fc=f0*(f1/f0)**u
    return np.stack([svf(x[:,0].copy(),fc,2.,1),svf(x[:,1].copy(),fc,2.,1)],1)*(u**2.2)[:,None].astype(np.float32)
def sub(m,dur,drop=0):
    n=int(dur*SR);t=np.arange(n)/SR;f=hz(m)*2**(drop/12*np.exp(-t/.06));y=np.tanh(1.5*np.sin(2*np.pi*np.cumsum(f)/SR))*np.exp(-t/(dur*.35))
    y*=np.minimum(1,(dur-t)/.05);return np.stack([y,y],1).astype(np.float32)
# ---------- 공간·믹스 ----------
def ir(T=2.2,pre=.02,lo=1.15,hi=.45,seed=3):
    r=np.random.default_rng(seed);n=int((T*1.25)*SR);t=np.arange(n)/SR;y=0;x=r.normal(0,1,(n,2))
    for (a,b),k in zip(((90,400),(400,2000),(2000,6000),(6000,14000)),(lo,1,.75,hi)):
        y=y+sosfilt(butter(2,(a,b),'bandpass',fs=SR,output='sos'),x,axis=0)*np.exp(-6.9*t/(T*k))[:,None]
    y*=np.minimum(1,t/.03)[:,None]
    for _ in range(14):
        i=int(r.uniform(.004,.07)*SR);y[i,r.integers(0,2)]+=r.uniform(-1,1)*3
    y=np.vstack([np.zeros((int(pre*SR),2)),y]);return y/np.sqrt((y**2).sum(0))
def reverb(x,I):return np.stack([fftconvolve(x[:,c],I[:,c])[:len(x)] for c in(0,1)],1)
def delay(x,t,fb=.4,n=5,lp=3500):
    y=np.zeros_like(x);z=filt(x,'lowpass',lp,1)
    for i in range(1,n+1):
        k=int(t*i*SR)
        if k<len(x):y[k:]+=(z if i%2 else z[:,::-1])[:-k]*fb**i
    return y
@njit(cache=True)
def _env(x,a,r):
    y=np.zeros_like(x);e=0.0
    for i in range(len(x)):
        c=a if x[i]>e else r;e=c*e+(1-c)*x[i];y[i]=e
    return y
def comp(x,th=-18,ratio=3,a=.01,r=.15,key=None,mk=0):
    k=np.abs(x if key is None else key).max(1).astype(np.float64);e=_env(k,np.exp(-1/(a*SR)),np.exp(-1/(r*SR)))
    l=20*np.log10(e+1e-9);g=-np.maximum(0,l-th)*(1-1/ratio)+mk;return x*db(g)[:,None]
def limit(x,ceil=-1.5,look=.004,r=.09):
    k=np.abs(x).max(1).astype(np.float64);n=int(look*SR);from_=np.maximum.reduceat
    from scipy.ndimage import maximum_filter1d,uniform_filter1d
    m=maximum_filter1d(k,2*n+1);g=np.minimum(1,db(ceil)/(m+1e-9));red=1-g
    red=_env(red,0.0,np.exp(-1/(r*SR)));red=np.maximum(red,1-g);g=uniform_filter1d(1-red,n);return x*g[:,None]
def lufs(x):
    import pyloudnorm;return pyloudnorm.Meter(SR).integrated_loudness(x)
def master(x,target=-14.,tilt=0):
    x=filt(x,'highpass',28); x=bell(x,650,-2.2,.7); x=shelf(x,90,1.6,'low'); x=shelf(x,6500,2.5); x=comp(x,-16,1.8,.03,.2)
    x=x*db(target-lufs(x))
    for _ in range(3):
        y=limit(np.tanh(x*.6)/.6 if _>5 else x,-1.6); x=x*db(target-lufs(y))
    return limit(x,-1.6)
def save(x,p):
    import soundfile;soundfile.write(p,x,SR,subtype='PCM_24')
