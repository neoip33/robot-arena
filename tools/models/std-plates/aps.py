from pl import *
def launcher(P,n,s,x,y,z,k=1.0):
    """요격 발사기: 고정 받침 + 도는 다연장 통(aps_turret_n) + 불꽃 자리(aps_muzzle_n) + 재충전 빛(aps_lamp_n)"""
    V_=lambda a,b,c:(x+s*a*k,y+b*k,z+c*k)
    with P.on('fix_aps_base_'+n,(x,y,z)):
        P.drum((x,y-.035*k,z),Y,.085*k,.075*k,8); P.ring((x,y+.004,z),.05*k,.098*k,.018*k,'amber',axis=Y)
    piv=(x,y,z); T='aps_turret_'+n
    with P.on(T,piv):
        P.beam(V_(0,0,0),V_(0,.075,0),.07*k,.07*k,'steel',.006,up=Z)
        P.hull([V(*V_(a,b,c)) for a in(-.105,.105) for b,c in((.055,-.12),(.055,.11),(.215,-.12),(.215,.11),(.09,-.15),(.19,-.15))],'paint',.014*k)
        P.hull([V(*V_(a,b,c)) for a in(-.118,.118) for b,c in((.200,-.10),(.200,.12),(.228,-.09),(.228,.11))],'paint2',.006)
        P.beam(V_(.112,.17,-.10),V_(.112,.17,.09),.018*k,.030*k,'amber',.003,up=Y)
        for i in(-1,0,1):
            for j in(0,1):
                c=V(*V_(i*.063,.098+j*.070,.11))
                P.ring(tuple(c),.020*k,.031*k,.045*k,'metal',axis=Z); P.disc(tuple(c-V(0,0,.004)),Z,.021*k,.012,'dark',seg=12)
        P.box(V_(0,.133,.110),(.215*k,.160*k,.012),'dark',.003)
        for a,b,w,h in((0,.213,.226,.022),(0,.053,.226,.022),(-.108,.133,.020,.18),(.108,.133,.020,.18)): P.box(V_(a,b,.122),(w*k,h*k,.030*k),'amber',.003)
        with P.on('aps_muzzle_'+n,V_(0,.133,.17),T): P.disc(V_(0,.133,.158),Z,.008,.004,'dark',seg=8)
        with P.on('aps_lamp_'+n,V_(0,.235,0),T):
            glow(P,V_(0,.229,-.01),Z,X,(0,1,0),.13*k,.022*k)
            glow(P,V_(.112,.115,-.02),Z,Y,(s,0,0),.11*k,.018*k)
def sensor(P,name,c,n,w=.17,h=.12):
    """탄 감지판: 비스듬한 납작 판 + 네 칸 청록 소자"""
    c=V(c); n=unit(V(n)); u=unit(np.cross((0,1,0),n)); v=np.cross(n,u)
    with P.on('fix_aps_'+name,tuple(c)):
        P.prism([[-w/2,-h/2+.02],[-w/2+.02,-h/2],[w/2-.02,-h/2],[w/2,-h/2+.02],[w/2,h/2-.02],[w/2-.02,h/2],[-w/2+.02,h/2],[-w/2,h/2-.02]],.040,c,u,v,n,'paint2',.006)
        P.prism([[-w*.40,-h*.36],[w*.40,-h*.36],[w*.40,h*.36],[-w*.40,h*.36]],.046,c,u,v,n,'dark',0)
        for i in(-1,1):
            for j in(-1,1): P.prism([[i*w*.19-w*.13,j*h*.17-h*.11],[i*w*.19+w*.13,j*h*.17-h*.11],[i*w*.19+w*.13,j*h*.17+h*.11],[i*w*.19-w*.13,j*h*.17+h*.11]],.050,c,u,v,n,'amber' if (i,j)==(1,1) else 'cyan')
@part('aps-head')
def head(P):
    for s,n in((1,'R'),(-1,'L')):
        launcher(P,n,s,s*.33,.755,.0,1.5)
        P.beam((s*.16,.66,-.02),(s*.33,.71,0),.11,.08,'metal',.006,up=Y)
        sensor(P,'sensor_'+n,(s*.34,.47,.15),(s*.80,.12,.58),.22,.16)
    sensor(P,'sensor_B',(0,.50,-.345),(0,.25,-1),.22,.12)
@part('aps-tower')
def tower(P):
    for s,n in((1,'R'),(-1,'L')):
        launcher(P,n,s,s*.45,.76,-.04,1.75)
        P.beam((s*.22,.62,-.06),(s*.45,.69,-.04),.15,.11,'metal',.008,up=Y)
        sensor(P,'sensor_'+n,(s*.40,.50,.245),(s*.55,.12,.82),.26,.19)
    sensor(P,'sensor_B',(0,.50,-.44),(0,.2,-1),.26,.14)
