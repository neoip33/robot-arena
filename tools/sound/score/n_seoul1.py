"""잿빛 골목(낮, 을지로 순찰조): 메마르고 좁음. 울림이 짧고, 기계 순찰대의 발소리가 점점 가까워짐. 96 BPM 32마디"""
import kit2;from kit2 import *
S,q=init(96,32)
wind(.6,250,900)
R1=[(0,38,1.2),(2,38,.7),(3,39,1),(6,38,.8),(8,41,1.1),(10,38,.7),(11,38,.7),(14,36,1)]
R2=[(0,38,1.2),(2,38,.7),(3,39,1),(6,38,.8),(7,38,.6),(8,44,1.2),(11,43,.9),(12,41,1),(14,39,1)]
PR=[0,0,0,-2, 0,0,5,-5]
def riff(bar,hi=False,v=1,tr=0):
    for i,m,a in(R1 if bar%2==0 else R2):sp(bar*4+i/4,m+12+tr,a*v,hi)
def step(bar,v):                                         # 순찰대의 발소리: 쿵, 철컥
    beat(bar,1,{'T':'X.......x.......','a':'....-.......x...','l':'..........-...-.'},v)
for bar in range(32):
    sec=bar//4;tr=PR[bar%8] if sec>2 else 0
    step(bar,.45+.05*min(bar,11))
    sus(O.cb,'low',bar*4,fit(38+tr,31,43),4,.8 if sec else .5,.2,1,.25)
    for i in range(8):engine(bar*4+i/2,38+tr,.36,(1 if i%4==0 else .55)*min(1,.4+.05*bar),150+(50 if sec>5 else 0))
    if sec>=1 and sec!=5:riff(bar,sec in(4,6,7),.75 if sec==1 else 1,tr)
    if sec in(2,3,4,6,7) and bar%2==1:stab(bar*4+2,[50+tr,57+tr],.8);stab(bar*4+3.5,[51+tr,58+tr],.7)
for b,f in((0,73.4),(14,110),(30,87),(80,65),(92,98)):stl(b,f,.7,.4 if b%4 else -.4,.8,3)
for b in range(4,16,2):trem(b*4-8 if b<6 else b*4,69 if b%4 else 70,7,.35)
sing(MOTIF+[('D4',1.5),('F4',.5),('Eb4',2),('D4',4)],32,'horn',-12,.85)            # 멀리서 우리 편이 응답
sing(TH[:12],48,'horn',-12)
for bar in range(12,20):
    for j,m in enumerate((50,57)):sus(O.va if m>55 else O.vc,'pad',bar*4,m+PR[bar%8],4,.7,-.3+.5*j,2,.2)
mimic(slow(COLD,1.5),80,-12+12);trem(80,63,8,.6);trem(88,64,8,.8)                  # 들켰다
beat(22,2,{'m':'----xxxxxxxxXXXX'},.7);cres(96,.6)
growl(64,38,1.5,.7);hit(48,38,.8);hit(64,38,.7);hit(96,38,1);crash(96,.5)
sing(TH[:6],96,'bones',-12);sing(TH[6:12],104,'bones',-12);sing([('G4',1.5),('Bb4',.5),('A4',2),('F4',1),('E4',1),('D4',2)],112,'all');sing([('D4',1.5),('F4',.5),('Eb4',2),('D4',4)],120,'bones',-12)
beat(24,8,{'B':'X.....x.X.......','l':'...x..x....x.xx.','v':'........x.......','s':'....X.......X...'},.8)
for bar in range(24,32):
    for j,m in enumerate((50,57,62)):sus(O.va if m>55 else O.vc,'pad',bar*4,m+PR[bar%8],4,.8,-.4+.35*j,2,.2)
growl(112,38,2,.8);growl(124,36,2,.7)
finish('seoul1',plan={'metal':(-22.5,-14,1,180),'ost':(-18.5,-18,3,60),'stab':(-21,-14,3,50),'drum':(-18.5,-16,1,32),'lead':(-17.5,-10,2,80),'steel':(-28,-10,0,60)},curve=[(0,3),(16,1),(32,0),(80,0),(82,1),(95,0),(120,0),(128,-.5)],T=1.3)
