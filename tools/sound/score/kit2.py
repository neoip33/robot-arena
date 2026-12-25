"""2차 편곡 부품(2026-12-25): 오락실 느낌을 뺀 판. 낮은 현·금관·큰북·쇠 소리만 씀.
안 쓰는 것: 신스 아르페지오와 신스 선율, 하이햇·라이드·백비트 드럼, 삑삑거리는 신호음, 찌그러뜨린 기타, 높은 트럼펫 팡파르"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from theme import *
O=Orch();K=O.kit;S=None;q=.5
def init(bpm,bars,tail=5.):
    global S,q
    S=Song(bpm,bars*4,tail);q=S.q;return S,q
COLD=MOTIF[:5]+[('G#4',2)]                                   # 기계의 흉내: 끝 음이 반음 어긋남
# 주제 네 마디씩 넷. 1차의 뒷부분(라5까지 치솟던 상승)을 빼고 매번 낮게 되돌아오게
TH=MOTIF+[('D4',1.5),('F4',.5),('D5',2),('C5',1),('A4',1),('Bb4',2),('G4',1.5),('Bb4',.5),('A4',2),('F4',1),('E4',1),('D4',2)]+MOTIF
THH=[('D',4),('G',4),('B',4),('F',2),('G',2),('G',2),('D',2),('A',2),('D',2),('D',4),('G',2),('A',2)]
CH={'D':(38,[50,57,65]),'G':(43,[55,58,62]),'B':(34,[53,58,62]),'F':(41,[53,57,60]),'A':(33,[52,57,64]),'E':(39,[51,58,63]),'C':(36,[52,55,60])}   # A는 셋째 음을 비움(밝아지지 않게)
def slow(l,k=2):return [(n,d*k) for n,d in l]
def sus(who,bus,b,m,d,v=1,pan=0,n=2,rel=.25,soft=False):
    """길게. n명이 겹쳐 붊"""
    if n==1:who.play(S[bus],S.t(b),m,d*q,v,pan,rel=rel,soft=soft)
    else:ens(who,S[bus],S.t(b),m,d*q,v,pan,n,rel=rel,soft=soft)
def low(b,m,d,v=1):
    """바닥: 콘트라베이스와 튜바"""
    sus(O.cb,'low',b,m,d,v,.2,1,.3);sus(O.tu,'lowbr',b,m if m>=34 else m+12,d*.94,v*.8,.35,1,.2)
def chord(b,c,d,v=1,br=True,st=True):
    r,t=CH[c];low(b,r,d,v)
    for j,m in enumerate(t):
        if st:sus(O.vc if m<55 else O.va,'pad',b,m,d*.99,v,-.3+.3*j,2,.3)
        if br:sus(O.tb if m<60 else O.hn,'lowbr',b,m,d*.94,v*.8,.3-.3*j,2,.2)
def sing(l,b0,who='horn',tr=0,v=1):
    """주제 선율. horn 낮은 호른 / cello 첼로 / bones 트롬본+호른 / all 호른·트롬본·비올라, 마지막에만 트럼펫을 뒤에 얇게"""
    for b,m,d in seq(l,b0,tr):
        dd=d*(.96 if d>=1 else .88)
        if who=='horn':sus(O.hn,'lead',b,m,dd,v,-.2,3,.2)
        elif who=='far':sus(O.hn,'far',b,m,dd,v,-.3,2,.4,True)
        elif who=='cello':sus(O.vc,'lead',b,m,dd*1.03,v,.2,3,.25);sus(O.va,'lead',b,m,dd,v*.5,-.2,1,.25)
        elif who=='bones':sus(O.tb,'lead',b,m,dd,v,.15,3,.15);sus(O.hn,'lead',b,m,dd,v*.8,-.25,2,.15)
        else:
            sus(O.hn,'lead',b,m,dd,v,-.25,4,.18);sus(O.tb,'lead',b,m-12,dd,v*.9,.2,3,.15);sus(O.va,'str',b,m,dd,v,-.4,3,.2)
            if who=='top':sus(O.tpt,'lead',b,m,dd,v*.45,.1,2,.15)
def steel(f0,d,tau,seed=0):
    """큰 철판이 우는 울림. 배음이 어긋나 종처럼 맑지 않음"""
    t=np.arange(int(d*SR))/SR;y=0
    for i,(r,a) in enumerate(((1,1),(1.47,.7),(2.09,.55),(2.56,.4),(3.39,.3),(4.61,.16),(6.13,.08))):y=y+a*np.exp(-t/(tau/(1+.55*i)))*np.stack([np.sin(2*np.pi*f0*r*t+i+seed),np.sin(2*np.pi*f0*r*1.004*t+2*i)],1).T
    y=y.T*(np.minimum(1,t/.004)*np.minimum(1,(d-t)/.1))[:,None];return (y/np.abs(y).max()).astype(np.float32)
def stl(b,f=73.4,v=1,pan=0,tau=1.3,d=4):add(S['steel'],panner(steel(f,d,tau,b),pan),S.t(b),v)
def mimic(l,b0,tr=0,v=1):
    """기계의 흉내: 쇠를 활로 긁는 듯한, 숨 없는 목소리. 음마다 조금씩 떨리고 가라앉음"""
    for b,m,d in seq(l,b0,tr):
        n=int((d*q+1.2)*SR);t=np.arange(n)/SR;f=hz(m)*(1+.004*np.sin(2*np.pi*3.1*t+b))*2**(-.25/12*np.clip(t/(d*q),0,1)**3);ph=2*np.pi*np.cumsum(f)/SR
        y=sum(a*np.sin(ph*r+r) for r,a in((1,1),(2.01,.45),(2.76,.35),(4.07,.16),(5.4,.12)))*(1+.35*np.sin(2*np.pi*27*t))
        e=np.minimum(1,t/.16)*np.where(t<d*q,1,np.exp(-(t-d*q)/.28));y=(y*e*.25).astype(np.float32);add(S['mimic'],np.stack([y,np.roll(y,310)],1),S.t(b),v)
def engine(b,m,d,v=1,ct=170):add(S['pulse'],bass(m,d*q,ct,1.2,1.5,.05),S.t(b),v)      # 땅속 기계의 맥박
def sp(b,m,v=1,hi=False,both=True):
    """짧은 활. 첼로와 콘트라베이스, 높이면 비올라"""
    O.vcs.play(S['ost'],S.t(b),m,.12,v,.3)
    if both:O.cbs.play(S['ost'],S.t(b),m-12 if m-12>=28 else m,.14,v*.8,.1)
    if hi:O.vas.play(S['ost'],S.t(b),m+12,.11,v*.8,-.3)
def stab(b,ms,v=1):
    for j,m in enumerate(ms):(O.tbst if m<60 else O.hst).play(S['stab'],S.t(b),m,.22,v,-.2+.2*j)
    O.tust.play(S['stab'],S.t(b),ms[0]-12 if ms[0]>45 else ms[0],.25,v,.3)
DN={'T':('drum','taiko',1),'B':('drum','bd',1),'l':('drum','low',.7),'a':('metal','brake',.8),'v':('metal','anvil',.7),'m':('roll','msnp',.6),'s':('drum','tstick',.7)}
PAN={'l':.25,'a':.35,'v':-.4,'T':-.1,'s':-.2,'m':.1}
def beat(bar0,bars,pats,v=1,step=16,g=None):
    """무늬 한 줄 = 한 마디. X 세게 x 보통 - 약하게. step=12면 셋잇단"""
    for j in range(bars):
        for k,p in pats.items():
            p=p.replace(' ','');L=len(p)//step
            for i,c in enumerate(p[(j%L)*step:(j%L+1)*step]):
                if c!='.':
                    bus,n,a=DN[k];u=(g[0]+(g[1]-g[0])*(j+i/step)/bars) if g else 1
                    K.hit(S[bus],S.t((bar0+j)*4+i*4/step),n,a*v*u*{'X':1.15,'x':.85,'-':.5}[c]*(1+rng.normal(0,.05)),PAN.get(k,0),-5 if k=='l' else -3 if k in'Ts' else 0)
def hit(b,m=38,v=1,gong=False):
    """크게 내려앉는 한 방: 큰북+팀파니+쇠"""
    K.hit(S['drum'],S.t(b),'bd',1.1*v);K.hit(S['drum'],S.t(b),'taiko',v,0,-4);timp(S['drum'],S.t(b),fit(m,38,55),v);stl(b,hz(fit(m,36,47)),.9*v,.2);add(S['sub'],sub(fit(m,26,37),1.6,8),S.t(b),v)
    if gong:K.hit(S['gong'],S.t(b),'gong',v,0,-3)
def roll(b,m,d,v0=.15,v1=.9):
    n=int(d*8)
    for i in range(n):timp(S['drum'],S.t(b+i*d/n),fit(m,38,55),(v0+(v1-v0)*(i/n)**1.6)*(1 if i%2 else .85),dur=.6)
def growl(b,m,d,v=1):
    """낮은 금관이 한꺼번에 으르렁(합성 없이 녹음만)"""
    for x,p in((m,.3),(m+7,.1),(m+12,-.1)):sus(O.tb,'growl',b,x,d,v,p,3,.25)
    sus(O.tu,'growl',b,m,d,v,.35,2,.25);sus(O.hn,'growl',b,m+12,d,v*.8,-.3,3,.25);sus(O.cb,'growl',b,m-12 if m-12>=28 else m,d,v,.2,2,.3)
def choir(b,ms,d,v=1):
    for m in ms:crowd(S['choir'],S.t(b),m,d*q,v)
def fit(m,lo,hi):
    while m<lo:m+=12
    while m>hi:m-=12
    return m
def trem(b,m,d,v=1,pan=-.3):(O.trm if m>=57 else O.trc).play(S['trem'],S.t(b),m,d*q,v,pan,rel=.35)
def crash(b,v=.6):K.hit(S['cym'],S.t(b),'scym',v,.3)
def cres(b,v=.5):swell(S['cym'],S.t(b),v,kit=K)
PNO=0;PN=[[],[]]
for r in IDX:
    z=re.match(r'Player_dyn(\d)_rr1_0(\d\d)',r['name'])
    if z:PN[int(z[1])-2].append((21+2*int(z[2])+PNO,r))
def pno(b,m,d,v=1,pan=0):
    c=PN[1 if v>.8 else 0];n=min(c,key=lambda r:abs(r[0]-m));r=2**((m-n[0])/12);L=int((d*q+1.6)*SR);y=resamp(raw(n[1]['id']),r,0,L);k=int(d*q*SR);y[k:]*=np.exp(-np.arange(L-k)/(.35*SR))[:,None].astype(np.float32)
    add(S['pno'],panner(y,pan+(m-50)/90),S.t(b),v*.1/(n[1]['rms']+.01)*.6)
TB=[(r['guess'] and r['pitch'],r) for r in IDX if r['pack']=='21054']
def toll(b,m,v=1,d=6):
    """멀리서 울리는 종"""
    p,r=min(TB,key=lambda a:abs(a[0]-m));y=resamp(raw(r['id']),2**((m-p)/12),0,int(d*SR))/r['peak'];y[-9000:]*=np.linspace(1,0,9000)[:,None].astype(np.float32);add(S['toll'],y,S.t(b),v)
def wind(v=1,lo=180,hi=800,seed=5):
    n=S.n;r=np.random.default_rng(seed);x=r.normal(0,1,(n,2));x=filt(filt(x,'highpass',lo),'lowpass',hi);t=np.arange(n)/SR;L=S.beats*q
    S['wind'][:]+=(x*(.6+.4*np.sin(2*np.pi*t*round(L/9)/L))[:,None]*np.minimum(1,t/4)[:,None]*v).astype(np.float32)
#            크기LUFS 울림dB 밝기dB 저음자르기
BASE={'pulse':(-25,None,0,32),'low':(-22,-14,1,32),'lowbr':(-23,-9,1,45),'pad':(-24,-7,0,90),'lead':(-17,-7,1,90),'far':(-20,-2,-3,110),'str':(-23,-8,1,160),'ost':(-20.5,-13,2,60),'stab':(-22,-10,2,50),
 'drum':(-18.5,-11,1,32),'roll':(-27,-10,0,120),'metal':(-26,-8,-2,200),'steel':(-27,-7,-1,60),'sub':(-26,None,0,24),'gong':(-28,-8,-4,40),'growl':(-20,-9,1,45),'choir':(-27,-4,-2,150),'trem':(-28,-7,0,180),'cym':(-32,-12,-2,300),
 'mimic':(-26,-3,-3,150),'toll':(-24,-4,-3,90),'pno':(-19,-6,-2,40),'wind':(-38,None,-6,120)}
def finish(name,loop=True,plan={},curve=None,T=2.2,fade=1.5,target=-16.,keys=('lead','far','str','mimic','pno')):
    I=ir(T,.028);send=np.zeros((S.n,2));out=send.copy();rep={}
    for k,(lv,rv,br,hp) in {**BASE,**plan}.items():
        if k not in S.b:continue
        x=S.b[k].astype(np.float64);l=lufs(x)
        if not np.isfinite(l):continue
        x=filt(x*db(lv-l),'highpass',hp)
        if br:x=shelf(x,4500,br)
        out+=x;rep[k]=x
        if rv is not None:send+=x*db(rv)
    x=out+reverb(filt(send,'highpass',160),I)
    if curve:x=gaincurve(S,x,curve)
    x=filt(x,'highpass',28);x=bell(x,300,-1.5,.8);x=comp(x,-18,1.7,.04,.25);L=int(round(S.beats*q*SR));h=int(OFF*SR)
    if loop:pre=x[:h];x=x[h:];tail=x[L:];n=len(tail);y=x[:L].copy();y[-h:]+=pre;y[:n]+=tail*(np.linspace(1,0,n)**1.5)[:,None]      # 꼬리 울림을 앞에 겹쳐 이음매를 없앰
    else:y=fadeend(x[int(.12*SR):],fade)
    # 반복 곡은 앞뒤를 돌려 붙인 채 제한기를 걸어 이음매에서 크기가 튀지 않게
    p=2*SR;z=np.vstack([y[-p:],y,y[:p]]) if loop else y
    for _ in range(4):w=limit(z,-2.);z=z*db(target-lufs(w[p:-p] if loop else w))
    w=limit(z,-2.);y=w[p:-p] if loop else w
    import soundfile;soundfile.write(f'{W}/out/{name}.wav',y,SR,subtype='PCM_24')
    a=int(8*SR);o=[round(float(lufs(y[i:i+a])),1) for i in range(0,len(y)-a//2,a)];s=''
    if loop:d=np.abs(np.diff(np.vstack([y[-SR:],y[:SR]]).mean(1)));s=f'| 이음매 {d[SR-3:SR+2].max():.3f} (주변 {d.max():.3f})'
    print('==',name,round(len(y)/SR,1),'초 LUFS',round(float(lufs(y)),1),'8초씩',o,s);
    lp=lambda v:filt(filt(v,'highpass',150),'lowpass',4000);a=lp(sum(rep[k] for k in keys if k in rep)) if any(k in rep for k in keys) else 0
    r=lp(sum(v for k,v in rep.items() if k not in keys));w=int(8*q*SR);print('   선율-반주',[round(float(10*np.log10((a[i:i+w]**2).mean()/((r[i:i+w]**2).mean()+1e-9)+1e-6))) for i in range(0,L-w//2,w)] if len(np.shape(a)) else '')
