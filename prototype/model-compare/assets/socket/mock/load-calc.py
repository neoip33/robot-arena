import math,json
# ---- 가정 ----
Wb=2.4        # 바디 폭(m) = 1 단위. 로봇 키 약 8m 기준
pt=0.5        # 게임 하중 1점 = 0.5톤
g=9.81
DYN=2.0       # 걷기·착지 충격 계수
SIG=250e6     # 허용 응력(Pa): 고장력강 항복 500MPa ÷ 안전율 2
TT=0.10       # 관절 통 두께 = 지름의 10% (속 빈 원통)
A_k=math.pi/4*(1-(1-2*TT)**2)          # 단면적 = A_k*d^2
Z_k=math.pi/32*(1-(1-2*TT)**4)         # 단면계수 = Z_k*d^3
cap={'이족':60,'4족':80,'캐터필러':100}
body,head=25,5                          # 표준 바디 25, 머리 5(설정에 없어 가정)
wpn={'대구경':(50,1.3),'소구경':(15,1.1)}   # (무게, 길이 = 바디 폭 배수)
legs_self={'이족':20,'4족':28}          # 다리 자체 무게(가정, 무게중심 계산용)
def solve_d(N,M):
  # N/(A_k d^2) + M/(Z_k d^3) = SIG  → 이분법
  lo,hi=0.01,5
  for _ in range(80):
    d=(lo+hi)/2;s=N/(A_k*d*d)+M/(Z_k*d**3)
    lo,hi=(d,hi) if s>SIG else (lo,d)
  return hi
out={}
# 이족: 한 발 지지, 적재 한도까지 실은 상태
for kind,n_support,lat in [('이족',1,0.27),('4족',2,0.30)]:
  P=cap[kind]*pt*1000*g*DYN/n_support            # 다리 1개가 받는 힘(N)
  e=lat*Wb                                        # 무게중심~발 가로 거리(m)
  if kind=='4족':e*=0.5                          # 대각 2발 지지면 치우침 절반
  # 앞으로 뻗은 무기 굽힘(포+소구경 기준)
  Mw=sum(w*pt*1000*g*DYN*(0.25*L*Wb) for w,L in wpn.values())/n_support
  M=P*e+Mw
  d_axial=math.sqrt(P/(A_k*SIG))
  d=solve_d(P,M)
  out[kind]=dict(P_kN=round(P/1e3),M_kNm=round(M/1e3),d_axial_m=round(d_axial,3),d_m=round(d,3),d_body=round(d/Wb,3),knee_body=round(1.35*d/Wb,3))
# 안정: 무게중심이 발 지지 면 안(여유 1.5배)
def x_cg(L_list,kind):
  ms=[body,head,legs_self.get(kind,40)]+[w for w,_ in L_list];mx=sum(w*0.25*L for w,L in L_list)
  return mx/sum(ms)
loads={'포+소구경':[wpn['대구경'],wpn['소구경']],'포 2문':[wpn['대구경']]*2}
stab={}
for name,L in loads.items():
  xc=x_cg(L,'이족');stab[name]=dict(x_cg_body=round(xc,3),foot_len_min_body=round(2*1.5*xc,3))
# 발 길이를 0.6으로 두면 포 2문일 때 무기 최대 길이
foot=0.6
m_tot=body+head+legs_self['이족']+100
Lmax=(foot/2/1.5)*m_tot/(100*0.25)
# 캐터필러: 접지압 90kPa(전차 수준)
hull_self=40;tot=(cap['캐터필러']+hull_self)*pt*1000*g
area=tot/90e3;Lg=0.85*2.15*Wb
w_track=area/2/Lg
res=dict(가정=dict(바디폭_m=Wb,하중1점_톤=pt,충격계수=DYN,허용응력_MPa=SIG/1e6,관절통두께=TT,머리무게=head),
 다리=out,안정=stab,발길이_가정=foot,포2문_무기최대길이=round(Lmax,2),
 캐터필러=dict(접지면적_m2=round(area,1),접지길이_m=round(Lg,2),궤도폭_body=round(w_track/Wb,3)))
print(json.dumps(res,ensure_ascii=False,indent=1))
