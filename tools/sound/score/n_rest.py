"""패배(반복), 서울 탈환 엔딩, 이야기 시작·사이"""
import sys,kit2;from kit2 import *
w=sys.argv[1]
if w=='lose':                                           # 진 이유를 보는 화면. 60 BPM 16마디
    S,q=init(60,16);wind(1,150,600);H='DBGADFBA'
    for bar in range(16):
        r,t=CH[H[bar%8]];b=bar*4;pno(b,r+12 if r<36 else r,3.8,.75);pno(b+1,t[0],2.6,.4);pno(b+2,t[1],1.8,.45);sus(O.cb,'low',b,r,4,.7,.2,1,.5)
        if bar%4==3:pno(b+3,t[2]-12,.9,.35)
        if bar>=4:
            for j,m in enumerate(t):sus(O.va if m>=55 else O.vc,'pad',b,m,4,.7,-.3+.3*j,2,.5,True)
    A=[('D4',1.5),('F4',.5),('C5',2),('Bb4',1),('F4',1),('D4',2),('G4',1.5),('Bb4',.5),('A4',2),('E4',4)]
    sing(A+[('D4',1.5),('F4',.5),('A4',2),('G4',1),('F4',1),('D4',2),('F4',2),('D4',2),('E4',4)],16,'cello',-12);sing(A,48,'far',-12);mimic(COLD[3:],62,-12,.6)
    for b,f in((3,73.4),(27,98),(50,65)):stl(b,f,.6,-.4 if b%2 else .4,1.6,5)
    finish('lose',plan={'pno':(-18,-5,-3,40),'lead':(-18.5,-4,-1,80)},T=3.2,curve=[(0,1.5),(16,0),(64,1)],target=-17.5)
if w=='ending':                                         # 정적 -> 천천히 따뜻해짐 -> 마지막에 불안한 한 음. 72 BPM
    S,q=init(72,12,1);wind(1.2,150,600)
    pno(1,50,3,.6);pno(3,57,3,.5);pno(5,53,3,.5);sus(O.cb,'low',4,38,4.5,.6,.2,1,.6)
    b=8
    for c,d in(('B',4),('F',4),('G',4),('D',4),('B',4),('G',4),('D',8)):
        r,t=CH[c];u=min(1,.55+(b-8)/36);sus(O.cb,'low',b,r,d*1.02,u,.2,1,.6)
        for j,m in enumerate(t):sus(O.va if m>=55 else O.vc,'pad',b,m,d if d<8 else 5,u,-.35+.35*j,3,.5,b<16);b>=16 and sus(O.hn if m>=53 else O.tb,'lowbr',b,m,min(d,4.5)*.97,u*.8,.3-.3*j,2,.4,True)
        if b>=20:K.hit(S['drum'],S.t(b),'taiko',.6,0,-4);timp(S['drum'],S.t(b),fit(r,41,55),.5)
        if b>=16:choir(b,[m for m in t if m>56][:2] or [62],min(d,4)*.97,.8)
        b+=d
    sing(MOTIF,8,'cello',-12,.8);sing([('D4',1.5),('F4',.5),('Bb4',2),('A4',1),('G4',1),('F4',2)],16,'horn',-12);sing([('D4',1.5),('F4',.5),('D5',2),('C5',1),('Bb4',1),('G4',2),('A4',5)],24,'all',0,.9)
    sus(O.vc,'pad',32,50,7,.9,.2,2,.8);mimic([('G#4',6)],38,-12,1.1);stl(38,69.3,.8,.4,1.6,5)                # 아직 끝나지 않았다
    finish('ending',False,plan={'mimic':(-23,-3,-3,120),'choir':(-26,-3,-1,150),'lead':(-18.5,-5,1,80)},T=3.2,curve=[(0,3),(8,2.5),(20,0),(33,0),(38,2)],fade=3,target=-17)
if w=='open':                                           # 이야기 시작 25초: 차갑고 조용 -> 끝 6초에 결의. 76 BPM
    S,q=init(76,7,3);wind(1.2)
    for i in range(48):engine(i/2,38,.42,(.9 if i%4==0 else .5)*(.4+i/70),130+2*i)
    for b in range(0,24,4):sus(O.cb,'low',b,38 if b!=16 else 39,4,.6,.2,1,.5);sus(O.vc,'pad',b,50 if b!=16 else 51,4,.5,.3,1,.5)
    mimic(COLD,3,0,.9);stl(0,73.4,.8,-.4,1.6,5);stl(12,98,.7,.5,1.6,5);trem(8,69,8,.5);trem(16,70,7,.9);trem(16,63,7,.7,.3)
    sing([('D4',1.5),('F4',.5),('C5',1.9)],20-4,'horn',-12,.8);roll(20,38,3.4);cres(24,.8);growl(20,38,2.6,.6)
    chord(24,'D',5.5);hit(24,38,1.1,True);sing([('D4',.75),('F4',.25),('C5',1),('Bb4',.5),('G4',.5),('A4',3)],24,'all');choir(24,(62,65),4,.9)
    finish('open',False,curve=[(0,3),(16,1.5),(23,0),(24,-1),(30,-1)],T=2.8,fade=2.5,target=-16.5)
if w=='bridge':                                         # 이야기 사이 6초: 낮은 긴장
    S,q=init(80,2,2.4);wind(1);hit(0,38,.8);growl(0,38,1.6,.6);sus(O.cb,'low',0,38,7,.9,.2,2,.8);sus(O.vc,'pad',0,50,4,.8,.3,2,.4);sus(O.vc,'pad',4,51,3.5,.9,.3,2,.8);trem(1,69,7,.8)
    for i in range(14):engine(i/2,38,.4,.9 if i%4==0 else .5,150)
    sing([('D4',1.5),('F4',.5),('C5',1.5)],2,'far',-12);mimic([('G#4',2)],5.7,-12,.9)
    finish('bridge',False,plan={'far':(-18,-3,0,90)},T=2.4,fade=1.8,target=-17)
