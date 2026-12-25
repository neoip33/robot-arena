import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from orch import *
# 주제 선율(우리 게임의 동기): 레-파-도 / 시b-솔-라. 숫자는 박자
MOTIF=[('D4',1.5),('F4',.5),('C5',2),('Bb4',1),('G4',1),('A4',2)]
THEME=MOTIF+[('D4',1.5),('F4',.5),('C5',1),('D5',1),('E5',1.5),('D5',.5),('C5',2),
 ('A4',1.5),('C5',.5),('G5',2),('F5',1),('D5',1),('E5',2),('F5',1.5),('G5',.5),('A5',1),('F5',1),('G5',1.5),('E5',.5),('D5',2)]
def seq(l,b0=0,tr=0):
    b=b0
    for n,d in l:
        if n!='-':yield b,nt(n)+tr,d
        b+=d
OFF=.25   # 음마다 박자보다 먼저 숨을 들이쉬는 부분이 있어 앞을 비워 둠. 반복 곡은 이 부분을 끝에 붙임
class Song:
    def __init__(s,bpm,beats,tail=3):
        s.bpm=bpm;s.q=60/bpm;s.n=int((OFF+beats*s.q+tail)*SR);s.b={};s.beats=beats
    def __getitem__(s,k):
        if k not in s.b:s.b[k]=np.zeros((s.n,2),np.float32)
        return s.b[k]
    def t(s,b):return OFF+b*s.q
class Orch:
    def __init__(s):
        s.tpt=Inst(['21051']);s.tst=Inst(['21048'],False);s.hn=Inst(['21022']);s.hst=Inst(['21021'],False)
        s.tb=Inst(['21045']);s.tbst=Inst(['21044'],False);s.tu=Inst(['21053']);s.tust=Inst(['21052'],False)
        s.vn=Inst(['21062']);s.vns=Inst(['21061'],False);s.va=Inst(['21058']);s.vas=Inst(['21057'],False)
        s.vc=Inst(['21005']);s.vcs=Inst(['21004'],False);s.cb=Inst(['21018']);s.cbs=Inst(['21016'],False)
        s.trm=Inst(['21063']);s.trc=Inst(['21006'])
        s.kit=Kit(kick=r'BASS DRUM 22.. FF?\.wav',snare=r"SNARE Pearl Masters  14''x5'' FF?\.wav",rim=r'RimmStyle FFF?\.wav',ghost=r"14''x5'' PP?\.wav",
          t8=r"TOM 8'' FF?\.",t10=r"TOM 10'' FF?\.",t12=r"TOM 12'' FF?\.",ft=r"FLOOR TOM 14'' FF?\.",hh=r"302\+ 14'' FF?\.",hhp=r"302\+ 14'' PP?\.",ho=r"302\+ 14'' semi open FF?\.",hopen=r"302\+ 14'' open F",
          cr=r"CRASH (Zildian|Paiste Pst5 1[78]).*FF\.",ride=r"Session FF?\.",rbell=r"Session Bell FF?\.",china=r'Savannah China',
          bd=r'BDrumNewhit_v7',taiko=r'EthnicLargeMallet_hit_ff',tstick=r'EthnicLargeSticks_hit_(f_|fff)',low=r'ethnicLowOpen_hit_f',
          anvil=r'Anvil_Hit1_v3',brake=r'BrakeDrum1_Hammer_v3|brake_fff',gong=r'gong_hit_ff\b|gong_hit_ff\.',scym=r'cymbal-crash1_ff|crash_hit_fff',
          cresc=r'susCymb1-cresc-Short',crescl=r'susCymb1-cresc-Median',sroll=r'Snare2-rollSN_v5',msn=r'Snare2-HitSN_v9',msnp=r'Snare2-HitSN_v5')
        s.timp=Inst(['21042'],False)if any(r['pack']=='21042' and r['pitch'] for r in IDX) else None
TIMP={'1':41.46,'2':46.58,'3':49.3,'4':52.2,'5':54.3}
def timp(b,t,m,vel=1,pan=.15,dur=1.6):
    k,p=min(TIMP.items(),key=lambda a:abs(a[1]-m)); c=[r for r in IDX if re.match(rf'Timpani{k}_Hit_v[34]_rr1',r['name'])]; r=c[-1]
    y=resamp(raw(r['id']),2**((m-p)/12),0,int(dur*SR))/r['peak'];y[-4000:]*=np.linspace(1,0,4000)[:,None];add(b,panner(y,pan),t,vel)
CR=[r for r in IDX if re.search('CRWDSing_(Ahh|O|Uh) Vowel',r['title'])]
def crowd(b,t,m,dur,vel=1):
    for r,p in zip(CR,(-.6,.5,-.2,.3,0,.7)):
        y=resamp(raw(r['id'])[int(.5*SR):],2**((m-65.2)/12),0,int((dur+.4)*SR));n=len(y);e=np.minimum(1,np.arange(n)/(.09*SR));k=int(dur*SR);e[k:]*=np.exp(-np.arange(n-k)/(.1*SR))
        add(b,panner(y*e[:,None].astype(np.float32),p),t-.05+rng.uniform(0,.03),.1/r['rms']*vel*.4)
def mixdown(S,plan,target=-14,T=2.0,duck=None,verb_g=1.0,curve=None):
    """plan: 묶음 -> (크기 LUFS, 울림 dB, 밝기 dB, 저음 자르기 Hz)"""
    I=ir(T);send=np.zeros((S.n,2));out=np.zeros((S.n,2));rep={}
    for k,(lv,rv,br,hp) in plan.items():
        if k not in S.b:continue
        x=S.b[k].astype(np.float64);l=lufs(x)
        if not np.isfinite(l):continue
        x=x*db(lv-l)
        if hp:x=filt(x,'highpass',hp)
        if br:x=shelf(x,4500,br)
        if duck and k in duck[1]:x=comp(x,-30,2.5,.002,.11,key=S.b[duck[0]]*db(-12-lufs(S.b[duck[0]])))
        out+=x;rep[k]=x
        if rv is not None:send+=x*db(rv)
    w=reverb(filt(send,'highpass',180),I)*verb_g
    out+=w
    if curve:out=gaincurve(S,out,curve)
    return master(out,target),rep
def swell(b,t,g=.5,name='crescl',kit=None):
    """심벌 점점 커지는 소리: 가장 큰 순간이 t에 오도록"""
    r=kit.m[name][0];x=raw(r['id']);w=2205;e=(x**2).mean(1);e=e[:len(e)//w*w].reshape(-1,w).mean(1);k=int(e.argmax()*w)
    n=min(k+int(.25*SR),len(x));y=x[:n].copy()/r['peak'];m=n-k;y[k:]*=np.linspace(1,0,m)[:,None]**2;add(b,y,t-k/SR,g)
def gaincurve(S,x,pts):
    b=(OFF+np.array([p[0] for p in pts])*S.q)*SR;return x*db(np.interp(np.arange(len(x)),b,[p[1] for p in pts]))[:,None]
def fadeend(x,s=.6):
    n=int(s*SR);x=x.copy();x[-n:]*=(np.linspace(1,0,n)**1.5)[:,None];return x

def prom(S,rep,keys):
    """선율이 반주보다 얼마나 앞에 있는지(500~5000Hz, 4박마다 dB)"""
    a=sum(rep[k] for k in keys if k in rep);r=sum(v for k,v in rep.items() if k not in keys)
    a,r=[filt(filt(v,'highpass',500),'lowpass',5000) for v in(a,r)];w=int(4*S.q*SR);o=[]
    for i in range(0,S.n-w,w):o.append(round(float(10*np.log10((a[i:i+w]**2).mean()/((r[i:i+w]**2).mean()+1e-9)+1e-9)),1))
    print('선율-반주',o)
    j={k:round(float(10*np.log10((filt(filt(v,'highpass',500),'lowpass',5000)**2).mean()+1e-12)),1) for k,v in rep.items()};print(sorted(j.items(),key=lambda x:-x[1])[:9])
