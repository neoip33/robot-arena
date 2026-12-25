"""작전 지도: 빼앗긴 도시를 내려다봄. 64 BPM 16마디"""
import kit2;from kit2 import *
S,q=init(64,16)
wind(1,150,700)
H='DDBBGEAA'
for bar in range(16):
    c=H[bar%8];r,t=CH[c];b=bar*4
    sus(O.cb,'low',b,r,4.05,.9,.2,2,.5);sus(O.vc,'low',b,r+12,4.05,.6,.4,1,.5)
    for j,m in enumerate(t):sus(O.va if m>=55 else O.vc,'pad',b,m,4,.8 if bar>7 else .6,-.3+.3*j,2,.5,True)
    for i in range(8):engine(b+i/2,r if r>35 else r+12,.4,.9 if i%4==0 else .45,130+4*bar)
    beat(bar,1,{'T':'X..-............'},.55);trem(b,69 if c!='E' else 70,4,.35+.02*bar)
sing(slow(MOTIF),16,'far',-12);mimic([('Bb4',2),('G4',2),('G#4',5)],34,-12,.8);sing(slow([('D4',1.5),('F4',.5),('Bb4',2),('A4',1),('G4',1),('E4',2)]),44,'far',-12)
for b,f,p in((0,73.4,-.4),(12,98,.6),(33,65,-.6),(56,82,.5)):stl(b,f,.8,p,1.8,6)
finish('map',plan={'far':(-18,-2,-1,100),'drum':(-26,-6,-2,30),'pulse':(-24,None,0,32),'pad':(-22,-6,0,90)},curve=[(0,1),(16,0),(64,0)],T=3.4,target=-17)
