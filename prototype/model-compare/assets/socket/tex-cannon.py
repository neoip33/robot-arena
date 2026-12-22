from PIL import Image;import numpy as np,sys
src,dst=sys.argv[1],sys.argv[2]
a=np.asarray(Image.open(src+'/cannon-1_basecolor.jpg').convert('RGB')).astype(np.float32)/255
r,g,b=a[...,0],a[...,1],a[...,2]
cyan=(b>0.45)&(g>0.4)&(r<0.45)&((b-r)>0.2)
w=np.clip((b-r-0.03)/0.08,0,1)*(~cyan)
tb=np.array([0.146,0.182,0.259]);cb=np.array([0.194,0.219,0.275])
tg=np.array([0.265,0.278,0.294]);cg=np.array([0.284,0.289,0.297])
kb=tb/cb;kg=tg/cg
out=a*(w[...,None]*kb+(1-w[...,None])*kg)
out[cyan]=a[cyan]
Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(dst+'/bc_new.jpg',quality=92)
# toon: desaturate navy 40%, boost amber
lum=out.mean(-1,keepdims=True);t=out.copy()
t=t*(1-0.4*w[...,None])+lum*(0.4*w[...,None])
amber=(r>g+0.08)&(g>b+0.05)
t[amber]=np.clip(t[amber]*np.array([1.5,1.25,0.8]),0,1)
Image.fromarray((np.clip(t,0,1)*255).astype(np.uint8)).save(dst+'/bc_toon.jpg',quality=92)
rm=np.asarray(Image.open(src+'/cannon-1_rm.jpg').convert('RGB')).astype(np.float32)/255
wr=np.asarray(Image.fromarray((w*255).astype(np.uint8)).resize(rm.shape[1::-1])).astype(np.float32)/255
rough=np.clip(0.55+(rm[...,1]-rm[...,1].mean())*0.6,0.3,0.85)
metal=0.2*wr+0.75*(1-wr)
o=np.stack([np.ones_like(rough),rough,metal],-1)
Image.fromarray((o*255).astype(np.uint8)).save(dst+'/rm_new.jpg',quality=92)
em=np.zeros_like(a);em[cyan]=[0.25,0.85,1.0]
Image.fromarray((em*255).astype(np.uint8)).save(dst+'/em.jpg',quality=92)
print('cyan px',cyan.sum(),'amber',amber.sum(),'blue frac',(w>0.5).mean())
