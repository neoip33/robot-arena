# 올리브 칠 → 남색, 회색 금속 → 건메탈, 거칠기·금속값, 발광(렌즈/청록). 사용: stdtex.py srcdir prefix outdir [lens]
import sys,numpy as np;from PIL import Image
sd,pre,od=sys.argv[1:4];lens='lens' in sys.argv[4:]
im=Image.open(f'{sd}/{pre}_basecolor.jpg').convert('RGB');a=np.asarray(im).astype(np.float32)/255
hsv=np.asarray(im.convert('HSV')).astype(np.float32)/255;h,s,v=hsv[...,0]*360,hsv[...,1],hsv[...,2]
w=np.clip((s-0.04)/0.06,0,1)*np.clip((h-50)/10,0,1)*np.clip((150-h)/10,0,1)
lum=(a*[0.3,0.59,0.11]).sum(-1,keepdims=True);navy=np.array([0.146,0.182,0.259]);
ref=np.median(lum[w>0.5]) if (w>0.5).any() else 0.35
paint=np.clip(navy*(0.55+0.45*np.clip(lum/ref,0,2.2)),0,1)
gm=np.clip(a*np.array([0.95,0.98,1.04])*0.92,0,1)
out=paint*w[...,None]+gm*(1-w[...,None])
Image.fromarray((out*255).astype(np.uint8)).save(f'{od}/bc_new.jpg',quality=92)
# 만화풍: 남색 채도 40%↓, 호박색 살림
amber=(h>15)&(h<50)&(s>0.35)&(v>0.3)
t=out.copy();l2=t.mean(-1,keepdims=True);t=t*(1-0.4*w[...,None])+l2*0.4*w[...,None];t[amber]=np.clip(t[amber]*[1.5,1.25,0.8],0,1)
Image.fromarray((t*255).astype(np.uint8)).save(f'{od}/bc_toon.jpg',quality=92)
rm=np.asarray(Image.open(f'{sd}/{pre}_rm.jpg').convert('RGB')).astype(np.float32)/255
wr=np.asarray(Image.fromarray((w*255).astype(np.uint8)).resize(rm.shape[1::-1])).astype(np.float32)/255
rough=np.clip(0.55+(rm[...,1]-rm[...,1].mean())*0.6,0.3,0.85);metal=0.2*wr+0.75*(1-wr)
Image.fromarray((np.stack([np.ones_like(rough),rough,metal],-1)*255).astype(np.uint8)).save(f'{od}/rm_new.jpg',quality=92)
em=np.zeros_like(a)
if lens: em[(h>15)&(h<45)&(s>0.45)&(v>0.55)]=[1.0,0.55,0.15]
Image.fromarray((em*255).astype(np.uint8)).save(f'{od}/em.jpg',quality=92)
mask=Image.fromarray((w*255).astype(np.uint8));mask.save(f'{od}/paint_mask.png')
print(pre,'paint',round(float(w.mean()),3),'emissive px',int((em.sum(-1)>0).sum()))
