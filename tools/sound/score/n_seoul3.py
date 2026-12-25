"""어둑시니의 밤(밤비, 서울역): 올려다볼수록 커지는 것. 반음으로 부딪히는 낮은 덩어리, 합창, 끝에서야 뚫고 나오는 우리 노래. 104 BPM 40마디"""
import kit2;from kit2 import *
S,q=init(104,40)
wind(1,900,5000,7)                                                              # 빗소리
def cluster(b,d,v,tr=0):
    for m,p in((38,.3),(39,.0),(50,-.2),(51,-.4)):sus(O.vc if m>=36 else O.cb,'pad',b,m+tr,d,v,p,2,.4)
def riff(bar,v=1,tr=0,hi=False):
    P1=[0,0,None,1,0,0,None,0,0,1,None,6,None,5,None,1] if bar%2==0 else [0,0,None,1,0,0,None,3,None,3,1,None,6,None,7,1]
    for i,x in enumerate(P1):
        if x is not None:sp(bar*4+i/4,50+x+tr,v*(1.25 if x>4 or i%4==0 else .75),hi)
for bar in range(8):                                                            # 어둠이 자람
    b=bar*4;cluster(b,4.1,.4+.09*bar);sus(O.cb,'low',b,38 if bar%4<3 else 39,4,.6+.05*bar,.2,2,.4)
    for i in range(8):engine(b+i/2,38,.4,(1 if i%4==0 else .5)*(.4+.07*bar),120+14*bar)
    if bar%2==0:growl(b,38 if bar%4==0 else 39,1.2+.2*bar,.45+.08*bar)
    trem(b,[62,63,62,63,68,69,68,69][bar],4,.4+.07*bar)
beat(0,8,{'T':'X..x............'},.7,g=(.6,1.1));beat(4,4,{'l':'......x...x..x.x','a':'............-...'},.8);mimic(COLD,9,-12,.9);roll(28,38,3.9);beat(7,1,{'m':'----xxxxxxxxXXXX'},.8)
SH=[0,0,-2,1]
for bar in range(8,24):
    tr=SH[(bar//2)%4] if bar>=16 else 0;riff(bar,1,tr,bar>=16);b=bar*4;low(b,38+tr,3.9)
    if bar%4==3:stab(b+2.5,[44+tr,50+tr],1);stab(b+3.25,[45+tr,51+tr],1)
    if bar%4==0:growl(b,38+tr,1.6,1)
    if bar>=16:
        choir(b,(62+tr,63+tr) if bar%2 else (62+tr,65+tr),3.9);cluster(b,4,.8,tr)
beat(8,8,{'T':'X..x..x.X..x..x.','B':'X.......X.......','a':'....x.......x...','l':'..x..x..x..x.xx.'},.9)
beat(16,8,{'T':'X..x..x.X..x.xx.','B':'X.....X.X.....X.','a':'....X.......X...','v':'..............x.','l':'.xx..x.x.xx..x.x','s':'X.......X.......'},.95)
D1=[('D4',3),('Eb4',1),('G#4',2),('G4',1),('F4',1),('D4',1.5),('F4',.5),('C5',2),('B4',2),('Bb4',2)]   # 어둑시니의 선율: 우리 주제를 비튼 것
sing(D1,48,'bones',-12);sing(D1,64,'bones',-12,1.1);sing([(n,d) for n,d in D1],80,'all',0,.95)
cluster(96,8,.7);cluster(104,8,.5);mimic(slow(MOTIF[:5]+[('G#4',2)]),97,0,1.1)                         # 정적. 우리 노래를 틀리게 흉내
for bar in range(24,28):K.hit(S['drum'],S.t(bar*4),'taiko',.6+.12*(bar-24),0,-5);K.hit(S['drum'],S.t(bar*4+.75),'taiko',.4+.1*(bar-24),0,-5);trem(bar*4,68+bar%2,4,.6);sus(O.cb,'low',bar*4,38,4,.8,.2,1,.4)
for bar in range(28,32):
    riff(bar,.9,bar-28,True);b=bar*4;low(b,38+bar-28,3.9);growl(b,38+bar-28,1.6,.7+.1*(bar-28));sing([('D4',1.5),('F4',.5),('C5',2)],b,'horn',-12+bar-28,.9)
beat(28,4,{'T':'X..x..x.X..x..x.','B':'X.......X.......','l':'..x..x..x..x.xx.'},.8,g=(.8,1.1));roll(124,38,3.9);beat(31,1,{'m':'xxxxxxxxXXXXXXXX'},.8);cres(128,.9)
b=128                                                                           # 저항군의 노래가 뚫고 나옴
for c,d in THH:chord(b,c,d,1.05);b+=d
sing(TH[:12],128,'all');sing(TH[12:],144,'top')
for i in range(128):
    b=128+i/4;r=50 if (b-128)%8<4 else 55;sp(b,r+[0,0,7,0,3,0,7,0][i%8],1.2 if i%4==0 else .7,True)
beat(32,8,{'T':'X..x..x.X..x.xx.','B':'X.....X.X.....X.','a':'....X.......X...','l':'.xx..x.x.xx..x.x','s':'X.......X.......'})
for b in range(128,160,4):choir(b,(62,65) if b%8==0 else (62,67),3.9)
for b,v in((0,.6),(32,1.1),(64,1),(96,1),(112,.9),(128,1.2),(144,1)):hit(b,38,v,b in(0,96,128));b and crash(b,.6)
for b,f,p in((5,73.4,-.5),(21,65,.5),(100,82,.5),(107,110,-.5),(158,69.3,.3)):stl(b,f,.9,p,1.5)
growl(156,39,3,1)
finish('seoul3',plan={'pad':(-24,-6,0,60),'growl':(-18.5,-8,2,40),'choir':(-24.5,-3,-1,150),'wind':(-39,None,0,600),'ost':(-19.5,-13,2,60),'drum':(-17.5,-10,1,30),'mimic':(-23,-3,-2,150)},curve=[(0,1),(31,0),(32,-.5),(95,-.5),(97,4),(110,3),(113,0),(127,-.5),(128,.3),(160,.3)],T=2.6)
