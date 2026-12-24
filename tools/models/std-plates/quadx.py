from pl import *
@part('quadx')
def quadx(P):
    """4족 하체 덧붙임(기준 그림 '하체 세 갈래'의 옥상 저격 4족): 벽을 붙드는 발톱, 정강이·허벅지 유압, 솟은 무릎 관절과 가시, 정강이 겉판"""
    for X_,Z_,n in((1,1,'FR'),(-1,1,'FL'),(1,-1,'BR'),(-1,-1,'BL')):
        r=unit(V(X_*.83,0,Z_*.77)); t=unit(V(-r[2],0,r[0])); U=V(0,1,0)
        hip=V(X_*.50,-.22,Z_*.48); knee=V(X_*.74,-.20,Z_*.70); ank=V(X_*.83,-1.15,Z_*.77)
        def A(rad,y,side=0): return ank+r*rad+t*side+U*(y-ank[1])
        def K(rad,y,side=0): return knee+r*rad+t*side+U*(y-knee[1])
        with P.on('knee_'+n,tuple(knee)):
            with P.on('ankle_'+n,tuple(ank),'knee_'+n):
                with P.on('fix_claw_'+n,tuple(ank),'ankle_'+n):   # 발톱 셋 + 뒤 며느리발톱: 바닥(-1.31)을 넘지 않음
                    for ang,L in((-58,.43),(0,.50),(58,.43),(180,.34)):
                        a=np.radians(ang); d=unit(r*np.cos(a)+t*np.sin(a)); side=unit(np.cross(U,d))
                        k0=ank+d*.17+U*(-.05); k1=ank+d*(L*.72)+U*(-.055); tip=ank+d*L+U*(-.158)
                        P.drum(tuple(k0),tuple(side),.050,.085,6)
                        P.beam(tuple(k0),tuple(k1),.070,.078,'paint',.008,up=U,w1=.056,h1=.064)
                        P.drum(tuple(k1),tuple(side),.038,.072,6)
                        P.beam(tuple(k1),tuple(tip),.056,.062,'steel',.004,up=U,w1=.012,h1=.014)
                        P.beam(tuple(k0+U*.042),tuple(k1+U*.037),.028,.012,'amber',.002,up=U)
                        P.cyl(tuple(ank+d*.07+U*.06),tuple(ank+d*(L*.55)+U*(-.02)),.016,'steel',10)
                    P.ring(tuple(ank+U*.035),.13,.19,.04,'steel',axis=Y)
            with P.on('fix_hyd_'+n,tuple(knee),'knee_'+n):   # 정강이 양옆 유압 한 쌍
                for s in(1,-1):
                    a=K(-.02,-.30,s*.285); m=K(.03,-.68,s*.29); b=A(0,-1.08,s*.215)
                    P.cyl(tuple(a),tuple(m),.046,'metal',14); P.cyl(tuple(m),tuple(b),.027,'steel',12)
                    P.ring(tuple(m),.022,.055,.03,'amber',axis=tuple(unit(b-m)))
                    for q in(a,b): P.drum(tuple(q),tuple(t),.052,.08,6); P.beam(tuple(q),tuple(q-t*s*.09),.045,.05,'steel',.005)
                wire(P,[tuple(K(-.20,-.20,.12)),tuple(K(-.33,-.45,.15)),tuple(K(-.31,-.75,.13)),tuple(K(-.17,-.98,.08))],.018,'copper')
            with P.on('armor_shinfront_'+n,tuple(K(.28,-.70)),'knee_'+n):
                c=K(.285,-.68); nn=unit(r+U*.06)
                tile(P,tuple(c),tuple(nn),Y,[[-.085,.27],[.085,.27],[.125,.10],[.065,-.26],[-.065,-.26],[-.125,.10]],.050,deco=('vent',),clips=(0,),bolt=.010)
                glow(P,tuple(c+nn*.062+U*.135),tuple(t),Y,tuple(nn),.085,.016)
        with P.on('hip_'+n,tuple(hip)):
            with P.on('fix_kdisc_'+n,tuple(knee),'hip_'+n):   # 솟은 무릎 관절과 가시
                c=knee+r*.10+U*.14
                P.drum(tuple(c),tuple(t),.135,.34,8); P.ring(tuple(c+t*.178),.055,.105,.018,'amber',axis=tuple(t)); P.ring(tuple(c-t*.178),.055,.105,.018,'amber',axis=tuple(t))
                for s in(1,-1): P.disc(tuple(c+t*s*.170),tuple(t*s),.045,.022,'cyan',seg=14)
                pts=[c+t*s*.055+r*a+U*b for s in(1,-1) for a,b in((-.06,.06),(.11,.02),(.24,.30),(.17,.29))]
                P.hull(pts,'paint',.012)
                P.beam(tuple(c+r*.07+U*.09),tuple(c+r*.215+U*.305),.040,.022,'amber',.003,up=tuple(r))
            with P.on('fix_thyd_'+n,tuple(hip),'hip_'+n):     # 몸통에서 무릎을 드는 유압
                a=hip+r*(-.02)+U*.16; b=knee+r*.02+U*.17; m=a+(b-a)*.55
                P.cyl(tuple(a),tuple(m),.040,'metal',12); P.cyl(tuple(m),tuple(b),.024,'steel',10)
                for q in(a,b): P.drum(tuple(q),tuple(t),.044,.07,6)
