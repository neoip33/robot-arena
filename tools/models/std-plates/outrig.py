from pl import *
from turret import glowline
H=(.95,-.17,1.02)   # 경첩(게임 좌표: 옆 x, 위 y, 앞 z)
def frame3(d,side):
    d=unit(V(d)); s=unit(V(side)-d*(V(side)@d)); return d,s,np.cross(d,s)
@part('outrig')
def outrig(P):
    """캐터필러 앵커 지지대 4개. 접은 자세로 만들고(차체 옆에 붙음), 화면 코드가 펴서 박음"""
    for sx,L in((1,'L'),(-1,'R')):
        for sz,F in((1,'F'),(-1,'B')):
            h=V(sx*H[0],H[1],sz*H[2]); name='outrig_'+F+L
            # 차체에 고정된 받침(움직이지 않음)
            with P.on('outrig_mount_'+F+L,tuple(h)):
                P.hull([V(sx*x,y,sz*z) for x in(.70,.90) for y in(-.27,-.08) for z in(.88,1.08)],'metal',.012)
                P.hull([V(sx*x,y,sz*z) for x,z in((.70,.90),(.70,1.04),(.93,1.06),(.93,.94)) for y in(-.085,-.055)],'paint2',.006)
                P.drum(tuple(h),Y,.110,.24,8)
            d=unit(V(0,.06,-sz)); side=V(sx,0,0); up=unit(np.cross(d,side)); up=up if up[1]>0 else -up
            fr=(d,up,unit(np.cross(d,up)))
            with P.on(name,tuple(h)):
                P.drum(tuple(h),Y,.085,.285,6)
                c=h+d*.30+side*.035
                P.beam(h+side*.035,h+d*.56+side*.035,.125,.175,'paint',.016,up=up)
                P.box(c+side*.066,(.36,.130,.018),'paint2',.005,(d,up,side))
                P.hazard(c+side*.077,d*(sx*-sz),up,side,.32,.105,5)
                for a in(.06,.50): P.box(h+d*a+side*.035,(.055,.205,.165),'metal',.006,(d,up,side)); P.bolt(h+d*a+side*.120+up*.065,side,.012); P.bolt(h+d*a+side*.120-up*.065,side,.012)
                P.beam(c-side*.0+up*.092-d*.12,c+up*.092+d*.16,.030,.012,'amber',.002,up=up)
                wire(P,[h+d*.05+up*.08+side*.07,h+d*.22+up*.11+side*.08,h+d*.44+up*.07+side*.07],.012,'rubber')
                # 유압 다리(펴질 때 더 빠져나옴)
                with P.on(name+'_leg',tuple(h+d*.40),name):
                    P.cyl(h+d*.34+side*.035,h+d*.56+side*.035,.062,'metal',18)
                    P.cyl(h+d*.54+side*.035,h+d*.66+side*.035,.045,'chrome',18)
                    P.ring(tuple(h+d*.565+side*.035),.055,.070,.024,'amber',axis=d)
                    # 넓은 발판(접었을 때는 옆으로 세워 붙음)
                    f=h+d*.66+side*.035
                    with P.on(name+'_foot',tuple(f),name+'_leg'):
                        P.drum(tuple(f),d,.068,.100,6)
                        q=f+side*.045
                        u,v,n=basis(side,up)
                        oct_=[(math.cos(a)*.215,math.sin(a)*.215) for a in np.linspace(math.pi/8,2*math.pi+math.pi/8,9)[:-1]]
                        P.prism(oct_,.040,q,u,v,n,'metal',.008)
                        P.prism([(x*.80,y*.80) for x,y in oct_],.020,q-n*.030,u,v,n,'paint2',.004)
                        P.ring(tuple(q-n*.040),.016,.118,.022,'amber',axis=n)
                        P.disc(tuple(q-n*.045),-n,.066,.022,'metal',seg=18)
                        for a in range(45,360,90):
                            e=u*math.cos(math.radians(a))+v*math.sin(math.radians(a))
                            P.lathe(tuple(q+n*.020+e*.148),n,ch([(.002,0),(.030,0),(.030,.012),(.004,.055),(.002,.055)],.002),'steel',10)
                            P.bolt(q-n*.022+e*.160,-n,.017)
