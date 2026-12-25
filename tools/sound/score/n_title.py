"""제목: 섞기(차가운 도시 -> 저항군의 결의). 76 BPM 28마디"""
import kit2;from kit2 import *
S,q=init(76,28)
wind()
for bar in range(16):                                   # 땅속 기계가 천천히 다가옴
    for i in range(8):
        if not(bar==15 and i>5):engine(bar*4+i/2,39 if bar in(6,13) else 38,.42,(1 if i%4==0 else .6)*(.4+.04*bar),130+8*bar)
    if bar<15:sus(O.cb,'low',bar*4,39 if bar in(6,13) else 38,4,.5+.03*bar,.2,1,.4);sus(O.vc,'pad',bar*4,50,4,.6,.3,1,.4)
for b,f,p in((0,73.4,-.4),(10,110,.5),(18,82,-.5),(26,98,.4),(38,73.4,-.3)):stl(b,f,.8,p,1.6,5)
mimic(slow(COLD),4)
for b,m in((16,69),(24,70),(32,69),(40,70),(48,74),(56,76)):trem(b,m,8 if b<56 else 6,.5+b/80);trem(b,m-12,8 if b<56 else 6,.4+b/90,.3)
sing(MOTIF,24,'far',-12);sing(MOTIF,32,'horn',-12,.7)
CE=[0,0,7,0,1,0,7,0]
for i in range(8*2*6-4):                                # 짧은 활이 붙음
    b=36+i/4;sp(b,50+CE[i%8]+(1 if 52<=b<56 else 0),(1.2 if i%4==0 else .7)*(.5+i/160),b>=48)
beat(9,3,{'T':'X.....x...x.....'},.6);beat(12,3,{'T':'X.....x.X...x...','l':'...x......x...x.','v':'........-.......'},.8)
sing([('D4',1.5),('F4',.5),('D5',2),('C5',1),('Bb4',1),('A4',2)],40,'horn',-12);sing([('D4',1.5),('F4',.5),('C5',2),('Bb4',1),('D5',1),('E5',1.8)],52,'bones',-12)
growl(48,38,2.6,.7);growl(60,33,1.6,.8);roll(58,38,4.6);cres(63,.8);hit(0,38,.22,True)
for k in list(S.b):                                     # 한 박의 정적
    c=int(S.t(63)*SR);e=int(S.t(64)*SR);S.b[k][c:c+2000]*=np.linspace(1,0,2000)[:,None].astype(np.float32);S.b[k][c+2000:e]=0
b=64                                                    # 결의: 모두가 낮게 함께 부름
for c,d in THH:chord(b,c,d);b+=d
sing(TH[:12],64,'all');sing(TH[12:],80,'top')
for i in range(64*2):
    b=64+i/4;sp(b,50+[0,0,7,0,3,0,7,0][i%8] if (b-64)%8<4 else 55+[0,0,3,0,7,0,3,0][i%8],1.2 if i%4==0 else .7,b>=80)
beat(16,8,{'T':'X.....x.X.....x.X.....x.X...x.x.','B':'X.......X.......','l':'...x..x....x..x.','a':'....x.......x...'})
for b in(64,80,88):hit(b,38,1,b!=88);crash(b,.6)
for b,ms in((80,(62,65)),(84,(62,67)),(88,(62,65)),(92,(62,64))):choir(b,ms,3.8)
cres(80,.5);growl(94,33,1.8,.8)
hit(96,38,1,True);chord(96,'D',7);trem(96,69,10,.6);choir(96,(62,65),6,.7)        # 가라앉고, 기계가 듣고 있었다
mimic(slow(COLD,1.25),100,0,.9);stl(104,82,.7,.4,1.6,5)
for i in range(32):engine(96+i/2,38,.42,(.8 if i%4==0 else .5)*(.4 if i<8 else .42),130)
for b in(104,108):sus(O.cb,'low',b,38,4,.5,.2,1,.4)
finish('title',curve=[(0,2.5),(32,1.5),(48,-1),(63,-1),(64,0),(98,0),(104,2.5),(112,2.5)],T=2.8)
