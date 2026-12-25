"""받은 악기 녹음을 풀고, 시작점과 실제 음 높이를 재어 index.json으로"""
# decode every sample -> int16 stereo npy + index (name, note, true pitch, onset, level)
import json,re,subprocess,numpy as np,os
from concurrent.futures import ProcessPoolExecutor as P
SR=44100
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def note(s):
    m=re.search(r'_([A-G])(#?)(\d)(?:_|\.|$)',s)
    return None if not m else 12*(int(m[3])+1)+N[m[1]]+(1 if m[2] else 0)
def f0(x,guess):
    # harmonic comb score over candidates (octave shifts of name, +-0.8 semitone)
    n=1<<16; a=int(.25*SR); s=x[a:a+n] if len(x)>a+n//4 else x[:n]
    S=np.abs(np.fft.rfft(s*np.hanning(len(s)),n*2)); S=np.sqrt(S); fr=SR/(n*2)
    best=(-1,0)
    for octv in(0,12):
        for c in np.arange(-.9,.91,.02):
            f=440*2**((guess+octv+c-69)/12); h=np.arange(1,13)*f; h=h[h<9000]
            i=(h/fr).astype(int); on=np.maximum(S[i],S[i+1]).sum()
            j=((h-f/2)/fr).astype(int); off=np.maximum(S[j],S[j+1]).sum()
            sc=on-off
            if sc>best[0]:best=(sc,guess+octv+c)
    return best[1]
def job(a):
    k,s=a; p=f"smp/{s['id']}.ogg"
    r=subprocess.run(['ffmpeg','-v','quiet','-t','9','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(r,np.float32).reshape(-1,2)
    if len(x)<200:return None
    m=x.mean(1);
    if np.abs(m).max()<.3*np.abs(x).max(): m=x[:,0]
    h=220; e=np.sqrt(np.convolve(m**2,np.ones(h)/h,'same'))
    t=re.search(r'\((.*)\)',s['title']); nm=(t[1] if t and k!='kit' else s['title']).replace('.wav','')
    on=int(np.argmax(e>.05*e.max())); on=max(0,on-120)
    g=note(nm); pt=None
    if g is not None and k not in('kit',): pt=f0(m[on:],g)
    x=x[on:]; np.save(f"npy/{s['id']}.npy",(np.clip(x,-1,1)*32767).astype(np.int16))
    return dict(id=s['id'],pack=k,name=nm,guess=g,pitch=pt,n=len(x),peak=float(np.abs(x).max()),rms=float(np.sqrt((m[on:on+SR]**2).mean())),user=s['user'],title=s['title'])
if __name__=='__main__':
    H=os.path.dirname(os.path.abspath(__file__));j=json.load(open(f'{H}/samples.json'));os.chdir(os.environ.get('MUSIC_WORK','/tmp/w'))
    J=[(a[0],dict(id=a[1],title=a[2],user=a[3])) for a in j['sel']]+[('kit',dict(id=a[0],title=a[1],user=a[2])) for a in j['kit']]
    with P(4) as p:R=[r for r in p.map(job,J,chunksize=8) if r]
    json.dump(R,open('index.json','w'),ensure_ascii=False)
    import collections
    c=collections.defaultdict(list)
    for r in R:
        if r['pitch'] is not None:c[r['pack']].append(r['pitch']-r['guess'])
    for k,v in c.items():print(k,len(v),np.round(sorted(v)[::max(1,len(v)//10)],2))
