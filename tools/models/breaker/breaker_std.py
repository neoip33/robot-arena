"""한손 유압 창(윤호 2026-12-24 그림). 볼트 장착판 → 어깨 → 윗팔 → 팔꿈치 → 팔뚝 고리 거치대 → 유압 실린더 → 충격 고리 → 신축 봉 → 화살촉 십자 창날(도면 A안).
노드: shoulder·elbow(z축 회전), sled(충격 고리와 앞 소매, 앞으로 0~.26), bit(신축 봉, 앞으로 0~.72), spike(창날, bit 의 자식), steam_0·steam_1(김 나오는 자리, sled 의 자식).
원점 = 옆 결합면 중심, 바깥 +z, 앞 +x, 단위 = 바디 폭 1. 파일 이름·id 는 브레이커 그대로(weapon-breaker)."""
import contextlib
from ext import *; import kit
import melee_std as M
from melee_std import X,Y,Z,slot,clevis,cyl2,slab,slots,sec
kit.SCR.update(paint=.35,paint2=.35,metal=.35)
kit.SPEC.update(paint=((.018,.040,.115),.50,.12,(.16,.21,.32),.45,.40),paint2=((.026,.055,.145),.48,.12,(.18,.24,.36),.45,.35),metal=((.046,.051,.064),.42,.80,(.28,.30,.34),.7,.5))   # 기체와 같은 남색, 전투 화면에서 허옇게 뜨지 않게
kit.SPEC['amber']=((.46,.19,.012),.50,.20,(.20,.12,.05),.8,.6)   # 금색 테는 깊은 호박색(전투 화면에서 형광 노랑이 안 되게)   # 긁힌 자국
K=.86
M.ZC=.52; M.UL=.60; M.UA=-122; M.A0=-10
M.S0=V(0,0,M.ZC); M.DU=V(math.cos(math.radians(M.UA)),math.sin(math.radians(M.UA)),0); M.SD=V(M.DU[1],-M.DU[0],0); M.SD=M.SD if M.SD[0]<0 else -M.SD; M.E0=M.S0+M.DU*M.UL
YA=-.17   # 창 축 높이(팔꿈치 기준)
def ax(x,dy=0,z=0): return (x,YA+dy,z)
def tube(P,x0,x1,r,mat,b=.008,seg=32): P.lathe(ax(x0),X,ch([(.004,0),(r,0),(r,x1-x0),(.004,x1-x0)],b),mat,seg)
def band_(P,x,r,w,mat): P.ring((0,YA,0),x,r,w,mat,r*.72,axis=X)
def stripes(P,x0,x1,r,n=10,skew=.05):
    """위험 줄무늬: 호박색 고리 위에 비스듬한 어두운 띠"""
    for i in range(n):
        with P.at(T(0,YA,0),R(X,360*i/n),T(0,-YA,0)):
            P.beam(ax((x0+x1)/2-skew,r+.002,-.022),ax((x0+x1)/2+skew,r+.002,.022),x1-x0-.05,.008,'dark',0,up=Y,cut=0) if False else P.beam(ax(x0+.012,r+.001,-.034),ax(x1-.012,r+.001,.030),.030,.008,'dark',0,up=Y,cut=0)
def rig(P):
    """팔꿈치에서 나온 팔뚝 토막을 무는 고리 거치대 + 뒤 유압 분배 덩어리 + 실린더 몸통"""
    P.cyl((-.02,0,0),(.44,0,0),.092,'dark',24); P.ring((0,0,0),.12,.106,.030,'steel',.07,axis=X)
    # 고리(위아래 귀 + 볼트)
    for x0,w,r,m in((.200,.030,.196,'amber'),(.230,.130,.188,'metal'),(.360,.030,.196,'amber')):
        P.lathe((x0,0,0),X,ch([(.105,0),(r,0),(r,w),(.105,w)],.006),m,28)
    for y,s in((.200,1),(-.155,-1)):
        P.box((.295,y,0),(.130,.055,.085),'metal',.010)
        for z in(-.048,.048): P.bolt((.295,y,z),(0,0,1 if z>0 else -1),.016)
    P.box((.295,.232,0),(.090,.012,.050),'paint2',.003)
    for s in(1,-1): P.box((.295,.050,s*.188),(.100,.085,.016),'paint',.006); P.bolt((.295,.050,s*.198),(0,0,s),.018)
    # 뒤 분배 덩어리
    P.hull([(x,YA+y,s*(z-.0)) for s in(1,-1) for x,y,z in((.06,-.09,.11),(.06,.07,.11),(.14,-.15,.165),(.14,.09,.165),(.40,-.15,.165),(.40,.09,.165),(.47,-.11,.13),(.47,.07,.13))],'paint',.012)
    for s in(1,-1):
        n=(0,0,s); z=slab(P,cutcorners([[.135,YA-.105],[.385,YA-.105],[.385,YA+.045],[.135,YA+.045]],.035),.162,n,.022,'amber',.008,.006,base=.008)
        z=slab(P,cutcorners([[.155,YA-.088],[.365,YA-.088],[.365,YA+.028],[.155,YA+.028]],.030),z-.004,n,.022,'paint2',.012,.006,base=.008)
        P.box((.260,YA-.030,s*(z+.002)),(.140,.026,.008),'cyan',.002)
        for x,y in((.165,YA-.075),(.355,YA-.075),(.165,YA+.015),(.355,YA+.015)): P.bolt((x,y,s*z),n,.011)
    # 실린더 몸통
    tube(P,.45,.53,.168,'metal'); tube(P,.52,.93,.146,'paint',.010,36); tube(P,.90,.985,.162,'metal')
    for x,w,m in((.535,.030,'amber'),(.595,.016,'dark'),(.860,.030,'amber')): band_(P,x+w/2,.156,w,m)
    for a in(0,180):   # 옆 빛줄
        with P.at(T(0,YA,0),R(X,a),T(0,-YA,0)):
            P.box((.720,YA,.146),(.230,.060,.014),'metal',.005); P.box((.720,YA,.154),(.200,.024,.008),'cyan',.002)
    for a in(35,145,215,325):
        with P.at(T(0,YA,0),R(X,a),T(0,-YA,0)): P.bolt((.945,YA+.163,0),Y,.014)
    # 위 옆 막대(분배 덩어리 → 고리)
    P.box((.475,YA+.175,0),(.085,.075,.075),'metal',.008); P.cyl((.50,YA+.195,0),(1.00,YA+.195,0),.030,'chrome',16); P.cyl((.50,YA+.195,0),(.66,YA+.195,0),.046,'metal',18)
    P.ring((0,YA+.195,0),.66,.050,.022,'brass',.03,axis=X)
    # 아래 호박색 고리와 옆·아래 짧은 호스 셋(도면): 고리 귀 → 실린더 앞 고리
    P.lathe(ax(.475),X,ch([(.10,0),(.160,0),(.182,.022),(.182,.110),(.158,.135),(.10,.135)],.008),'amber',32)
    for a in(90,180,270):
        with P.at(T(0,YA,0),R(X,a),T(0,-YA,0)):
            P.hull([(x,YA+y,z) for z in(-.040,.040) for x,y in((.40,.150),(.44,.245),(.56,.245),(.60,.170))],'amber',.006); P.bolt((.475,YA+.245,0),Y,.018)
            for x,m in((.60,1),(.925,-1)): P.cyl((x,YA+.215,0),(x+.075*m,YA+.215,0),.040,'steel',14); P.ring((x+.03*m,YA+.215,0),0,.044,.016,'brass',.03,axis=X)
            P.hose([(.66,YA+.215,0),(.72,YA+.232,0),(.80,YA+.232,0),(.87,YA+.215,0)],.030,'rubber',seg=10,sub=4); P.box((.945,YA+.180,0),(.050,.085,.055),'steel',.006)
    P.hose([(.14,YA+.09,.10),(.02,.06,.17),(-.10,.12,.18),(-.14,.22,.14)],.022,'rubber',seg=8,sub=4)
def collar(P):
    """충격 고리: 앞 소매 + 호박색 굵은 고리(위험 줄무늬) + 위 막대를 무는 귀"""
    tube(P,.80,1.06,.112,'chrome',.006,28); tube(P,1.00,1.10,.150,'dark')
    P.lathe(ax(1.085),X,ch([(.06,0),(.178,0),(.200,.030),(.200,.150),(.178,.180),(.06,.180)],.010),'amber',36)
    stripes(P,1.105,1.245,.200,11)
    for x in(1.078,1.278): band_(P,x,.182,.022,'metal')
    tube(P,1.27,1.36,.118,'metal'); band_(P,1.335,.128,.030,'steel'); tube(P,1.35,1.40,.085,'dark')
    P.box((1.05,YA+.195,0),(.095,.075,.085),'metal',.008); P.bolt((1.05,YA+.195,.043),Z,.018); P.bolt((1.05,YA+.195,-.043),(0,0,-1),.018)
    for a in range(0,360,60):
        with P.at(T(0,YA,0),R(X,a+30),T(0,-YA,0)): P.bolt((1.295,YA+.118,0),Y,.012)
DX=.30   # 봉을 도면보다 더 뽑아 둔 길이(한손 가운데 가장 멀리 닿는 무기로 보이게)
def rod(P):
    """신축 봉: 은색 한 단, 창날 밑 위험 줄무늬 고리(도면)"""
    P.cyl(ax(.64),ax(1.72+DX),.062,'chrome',24); band_(P,1.63+DX,.074,.030,'steel'); tube(P,1.655+DX,1.70+DX,.088,'dark')
    P.lathe(ax(1.695+DX),X,ch([(.04,0),(.108,0),(.108,.095),(.04,.095)],.008),'amber',28); stripes(P,1.695+DX,1.790+DX,.108,8); tube(P,1.785+DX,1.84+DX,.080,'metal')
def spike(P):
    """화살촉 창날(도면): 앞뒤·위아래 어디서 봐도 같은 십자 날. (끝에서의 x, 반폭)"""
    st=[(x+DX,w,t) for x,w,t in[(2.66,.002,.002),(2.382,.113,.034),(2.105,.143,.044),(2.004,.205,.040),(1.893,.152,.046),(1.830,.080,.050)]]
    for k in(0,90):
        with P.at(T(0,YA,0),R(X,k),T(0,-YA,0)):
            vs=[];fs=[]
            for x,w,t in st: vs+=[ax(x,w,0),ax(x,0,t),ax(x,-w,0),ax(x,0,-t)]
            for i in range(len(st)-1):
                for j in range(4): a,b=4*i+j,4*i+(j+1)%4; fs.append([a,b,b+4,a+4])
            fs+=[[0,3,2,1],[20,21,22,23]]; P.raw(vs,fs,'steel',.004,smooth=False)
    for a in range(45,360,90):   # 네 날 사이 심과 빛줄
        with P.at(T(0,YA,0),R(X,a),T(0,-YA,0)):
            P.hull([(x+DX,YA+y,z) for z in(-.030,.030) for x,y in((1.84,.03),(1.84,.088),(2.00,.080),(2.26,.02))],'dark',.004); P.beam(ax(1.93+DX,.088),ax(2.16+DX,.050),.018,.008,'cyan',0,up=Y)
@part('breaker-std','유압 브레이커',2.0,'무기','근접',성격='붙기 전에 찌르는 한손 유압 창')
def _(P):
    on=P.on; P.on=lambda n,*a,**k: contextlib.nullcontext() if n.startswith('armor') else on(n,*a,**k)
    with P.at(S(K,K,K)):
        with P.at(S(1/K,1/K,1/K)): P.flange()
        fl=P.flange; P.flange=lambda *a,**k:None; M.mount4(P); P.flange=fl
        with P.mo('shoulder',tuple(M.S0),'base','어깨','z','-40~60도'):
            M.shoulder(P); M.upper(P); blue_arm(P)
            with P.mo('elbow',tuple(M.E0),'shoulder','팔꿈치','z','-60~60도'):
                M.elbow(P)
                with P.at(T(*M.E0),R(Z,M.A0)):
                    rig(P)
                    with P.mo('sled',(.9,YA,0),'elbow','충격 고리 밀기','x','0~.26'):
                        collar(P)
                        with P.mo('bit',(1.4,YA,0),'sled','봉 뻗기','x','0~.72'):
                            rod(P)
                            with P.mo('spike',(1.83+DX,YA,0),'bit','창날','x','0'): spike(P)
                    P.sock['muzzle']=[dict(pos=P.pt(ax(2.66+DX)),dir=P.dr(X))]
def blue_arm(P):
    """어깨 바깥 육각 덮개와 윗팔 판: 남색 판 + 호박색 테 + 청록 빛"""
    S0=M.S0; d,sd=M.DU,M.SD; a=S0+d*.225
    hexa=lambda r:[[r*math.cos(math.radians(60*i)),r*math.sin(math.radians(60*i))] for i in range(6)]
    n=V(0,0,1); o=V(S0[0],S0[1],0); z=slab(P,hexa(.215),S0[2]+.150,n,.030,'amber',.008,.008,o); z=slab(P,hexa(.180),z-.006,n,.030,'paint',.018,.006,o)
    P.box(V(o[0],o[1],z+.002),(.170,.040,.010),'cyan',.002)
    for i in range(6): P.bolt((o[0]+.140*math.cos(math.radians(60*i+30)),o[1]+.140*math.sin(math.radians(60*i+30)),z),n,.012)
    for s in(1,-1):
        n=V(0,0,s); o=V(a[0],a[1],0); z=slab(P,[[-.03,-.165],[.24,-.150],[.27,.080],[.20,.160],[-.03,.150]],a[2]*s+.135,n,.028,'amber',.010,.006,o,d,sd)
        z=slab(P,[[-.012,-.145],[.222,-.132],[.248,.070],[.190,.138],[-.012,.130]],z-.006,n,.028,'paint',.016,.006,o,d,sd)
        c=o+d*.11+n*(z+.002); P.beam(c-sd*.085,c+sd*.075,.030,.008,'cyan',0,up=n)
