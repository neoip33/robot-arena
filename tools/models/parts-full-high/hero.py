"""대표 세 대 그림: view/pic.cjs 로 찍은 어두운 바탕 그림에 배경 빛과 빛 번짐, 이름을 더함"""
import sys,numpy as np; from PIL import Image,ImageFilter,ImageDraw,ImageFont
a=Image.open(sys.argv[1]).convert('RGB'); W,H=a.size; p=np.asarray(a).astype(np.int16); bg=np.array([0x12,0x1a,0x28])
m=Image.fromarray((np.abs(p-bg).max(2)<7).astype(np.uint8)*255).filter(ImageFilter.GaussianBlur(1.2))
y,x=np.mgrid[0:H//4,0:W//4].astype(np.float32)*4; g=np.exp(-(((x-W/2)/(W*.42))**2+((y-H*.52)/(H*.42))**2)); f=1/(1+np.exp(-(y-H*.80)/40)); B=np.stack([14+38*g+10*f*g,20+58*g+10*f*g,34+82*g+6*f*g],2)
B=Image.fromarray(np.clip(B,0,255).astype(np.uint8)).resize((W,H),Image.BICUBIC); o=Image.composite(B,a,m)
q=(p.min(2)>205)&(p[:,:,2]>=p[:,:,0]); l=Image.fromarray(np.stack([q*50,q*215,q*255],2).astype(np.uint8)); S=(W//4,H//4); s=l.resize(S,Image.BOX); G=np.asarray(s.filter(ImageFilter.GaussianBlur(3)).resize((W,H),Image.BILINEAR)).astype(np.int16)*3//2+np.asarray(s.filter(ImageFilter.GaussianBlur(14)).resize((W,H),Image.BILINEAR)).astype(np.int16)*3
r=np.asarray(o).astype(np.int16); r[q]=(r[q]*[.62,.97,1.]).astype(np.int16); r=Image.fromarray(np.clip(r+G,0,255).astype(np.uint8)); d=ImageDraw.Draw(r); F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',s)
for cx,t,u in ((.19,'장성 + 베헤모스','포탑형 · 캐터필러'),(.483,'콜로세움 + 축지','인간형 · 이족'),(.78,'봉황 + 슬레이프니르','스텔스형 · 4족')):
    for t_,s_,yy,c in((t,46,.915,(240,244,250)),(u,28,.957,(150,175,205))): w=d.textlength(t_,font=F(s_)); d.text((W*cx-w/2,H*yy-s_/2),t_,font=F(s_),fill=c)
d.text((50,40),'5성 대표 기체 세 대',font=F(52),fill=(255,190,90)); r.save(sys.argv[2],quality=90)
