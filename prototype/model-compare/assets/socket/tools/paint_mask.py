# 칠 영역 마스크: 흰색 = 칠한 장갑판(도색 바뀌는 곳), 검정 = 맨 금속·고무·렌즈·경고 줄무늬·발광
# 사용: python3 paint_mask.py basecolor.jpg mask.png [repaint.jpg R G B]
import sys,numpy as np;from PIL import Image,ImageFilter
src=sys.argv[1];im=Image.open(src).convert('RGB');a=np.asarray(im).astype(np.float32)/255
hsv=np.asarray(im.convert('HSV')).astype(np.float32)/255;h,s,v=hsv[...,0]*360,hsv[...,1],hsv[...,2]
# 칠: 남색(200~250°) 또는 올리브(55~140°)이면서 채도가 조금이라도 있는 곳. 호박색(20~50°)·청록 발광(170~200°, 밝음)은 제외
navy=(h>195)&(h<260)&(s>0.12)
olive=(h>55)&(h<140)&(s>0.05)
glow=(h>165)&(h<200)&(v>0.5)
m=(navy|olive)&~glow
mi=Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
mi.save(sys.argv[2]);print('paint fraction',round(float(np.asarray(mi).mean()/255),3))
if len(sys.argv)>3:
  col=np.array([float(x) for x in sys.argv[4:7]])
  w=np.asarray(mi).astype(np.float32)[...,None]/255
  lum=(a*[0.3,0.59,0.11]).sum(-1,keepdims=True);lum_ref=np.median(lum[w[...,0]>0.5]) if (w>0.5).any() else 0.2
  painted=np.clip(col*(lum/max(lum_ref,1e-3)),0,1)
  out=a*(1-w)+painted*w
  Image.fromarray((out*255).astype(np.uint8)).save(sys.argv[3],quality=92)
