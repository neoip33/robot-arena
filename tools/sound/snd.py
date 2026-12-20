import numpy as np,subprocess,os
SR=44100
FA='/tmp/dl/firearm/x/Prepared SFX Library/'
OG='/tmp/dl/oga/'
_cache={}
def load(p,start=0.0,dur=None):
    key=(p,start,dur)
    if key in _cache: return _cache[key].copy()
    cmd=['ffmpeg','-v','quiet','-ss',str(start)]+(['-t',str(dur)] if dur else [])+['-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-']
    x=np.frombuffer(subprocess.run(cmd,capture_output=True,check=True).stdout,dtype=np.float32).astype(np.float64)
    assert len(x)>0,p
    _cache[key]=x; return x.copy()
def trim(x,db=-50,pre=0.003):
    th=np.max(np.abs(x))*10**(db/20); idx=np.where(np.abs(x)>th)[0]
    if not len(idx): return x
    a=max(0,idx[0]-int(pre*SR)); b=idx[-1]+1
    return x[a:b]
def pitch(x,r):  # r<1 lower & longer
    n=int(len(x)/r); return np.interp(np.arange(n)*r,np.arange(len(x)),x)
def biquad(x,kind,f,q=0.707,gain_db=0):
    w=2*np.pi*f/SR; c=np.cos(w); s=np.sin(w); a=s/(2*q); A=10**(gain_db/40)
    if kind=='lp': b=[(1-c)/2,1-c,(1-c)/2]; aa=[1+a,-2*c,1-a]
    elif kind=='hp': b=[(1+c)/2,-(1+c),(1+c)/2]; aa=[1+a,-2*c,1-a]
    elif kind=='peak': b=[1+a*A,-2*c,1-a*A]; aa=[1+a/A,-2*c,1-a/A]
    elif kind=='lowshelf':
        sq=2*np.sqrt(A)*a
        b=[A*((A+1)-(A-1)*c+sq),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-sq)]
        aa=[(A+1)+(A-1)*c+sq,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-sq]
    b=np.array(b)/aa[0]; aa=np.array(aa)/aa[0]
    from scipy.signal import lfilter
    return lfilter(b,aa,x)
def fade(x,fin=0.002,fout=0.05):
    x=x.copy(); n=min(len(x),int(fin*SR)); 
    if n: x[:n]*=np.linspace(0,1,n)
    n=min(len(x),int(fout*SR))
    if n: x[-n:]*=np.linspace(1,0,n)**2
    return x
def cut(x,dur): return x[:int(dur*SR)]
def env_decay(x,t):  # exponential decay time constant t sec
    return x*np.exp(-np.arange(len(x))/(t*SR))
def mix(*layers):  # (signal, offset_s, gain_db)
    n=max(int(o*SR)+len(s) for s,o,g in layers); y=np.zeros(n)
    for s,o,g in layers:
        i=int(o*SR); y[i:i+len(s)]+=s*10**(g/20)
    return y
def norm(x,peak_db=-1.0):
    m=np.max(np.abs(x)); return x/m*10**(peak_db/20) if m>0 else x
def comp(x,amount=0.6):  # soft saturation for weight
    return np.tanh(x*(1+4*amount))/np.tanh(1+4*amount)
def loopify(x,xf=0.25):
    n=int(xf*SR); a=x[:n]; b=x[-n:]; t=np.linspace(0,1,n)
    body=x[n:-n] if len(x)>2*n else x
    return np.concatenate([body, b*(1-t)+a*t])[:]
FILES={}
def P(name):
    if not FILES:
        for l in open('/tmp/work/allfiles.txt'):
            l=l.strip(); FILES.setdefault(os.path.basename(l),[]).append('/tmp/dl/'+l[2:])
    c=FILES[name]
    return c[0]
def save(x,name,outdir='/tmp/work/kit'):
    x=np.clip(x,-1,1).astype(np.float32)
    os.makedirs(outdir,exist_ok=True)
    for ext,args in (('ogg',['-c:a','libvorbis','-q:a','5']),('mp3',['-c:a','libmp3lame','-q:a','3'])):
        p=os.path.join(outdir,ext,name+'.'+ext); os.makedirs(os.path.dirname(p),exist_ok=True)
        subprocess.run(['ffmpeg','-v','quiet','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-']+args+[p],input=x.tobytes(),check=True)
    return name
