"""끊어진 다리(노을, 청계천): 물처럼 흔들리는 셋잇단 현과 멀리서 울리는 종. 쓸쓸하게 시작해 물살이 거세짐. 84 BPM 28마디(12/8)"""
import kit2;from kit2 import *
S,q=init(84,28)
wind(.8,200,900)
sw=lambda l:[(n,5/3 if d==1.5 else 1/3 if d==.5 else d) for n,d in l]       # 부점을 셋잇단에 맞춤
H='DDBBGGEA';W=[0,1,2,1,2,1,0,1,2,1,2,1]
for bar in range(28):
    c=H[bar%8];r,t=CH[c];b=bar*4;sec=bar//4;u=min(1,.45+bar/26)
    low(b,r,3.95,.7 if sec<2 else 1)
    for i in range(12):                                                         # 물결
        a=(1.1 if i%3==0 else .6)*u
        O.vas.play(S['ost'],S.t(b+i/3),t[W[i]]+(12 if t[W[i]]<55 else 0),.13,a,-.35)
        if sec>=2 and i%3!=1:O.vcs.play(S['ost'],S.t(b+i/3),t[0] if i%6==0 else t[1],.13,a,.35)
        if sec>=5 and i%3==0:O.cbs.play(S['ost'],S.t(b+i/3),r if r>=36 else r+12,.14,a,.1)
    if sec>=1:
        for j,m in enumerate(t):sus(O.va if m>=55 else O.vc,'pad',b,m,4,.8,-.4+.4*j,2,.4,sec<3)
    if bar%2==0:toll(b,62 if bar%4==0 else 63,.9 if bar%4==0 else .6)
for b,f,p in((6,110,.5),(27,82,-.5),(60,98,.4),(84,73.4,-.4)):stl(b,f,.6,p,1.4)
sing(sw(TH[:12]),16,'cello',-12);sing(sw(TH[12:]),32,'cello',-12);sing(sw(TH[12:18]),32,'horn',-12,.6)
sing(slow(MOTIF,2),48,'horn',-12)
sing(sw(TH[:12]),64,'bones',-12);sing(sw(TH[12:]),80,'all')
sing([('D4',4),('Eb4',4),('D4',4),('C#4',3.5)],96,'horn',-12,.8);mimic(sw(COLD),104,0,.9)
beat(4,4,{'T':'X.....-.....'},.6,12);beat(8,4,{'T':'X.....x..-..','l':'...-.....-.-'},.75,12);beat(12,4,{'T':'X..x..X..x..','l':'..x..x..x.xx','v':'......-.....'},.75,12,(.8,1))
beat(16,8,{'T':'X.....x..x..','B':'X.....X.....','l':'..x.xx..x.xx','a':'...x.....x..'},.95,12);beat(24,3,{'T':'X.....-.....','l':'........-.-.'},.6,12)
for b in(48,64,80):hit(b,38 if b!=80 else 43,.9);cres(b,.45)
crash(64,.45);growl(62,33,1.6,.7);growl(94,33,1.8,.8);roll(92,45,3.8)
for b,ms in((80,(62,67)),(84,(62,65)),(88,(62,65)),(92,(62,67))):choir(b,ms,3.8)
hit(96,38,.8,True)
finish('seoul2',plan={'toll':(-22,-3,-3,90),'ost':(-21.5,-9,1,90),'pad':(-22.5,-6,0,90),'lead':(-17,-6,1,80),'metal':(-28,-8,-2,200)},curve=[(0,3),(16,1.5),(48,0),(64,0),(96,0),(100,2.5),(112,3)],T=2.8)
