# olive paint -> navy, keep luminance; grey stays gunmetal; amber/yellow kept
import sys,numpy as np;from PIL import Image
import colorsys
def recolor(src,dst):
  im=Image.open(src).convert('RGB');a=np.asarray(im).astype(np.float32)/255
  hsv=np.asarray(im.convert('HSV')).astype(np.float32)/255
  h,s,v=hsv[...,0]*360,hsv[...,1],hsv[...,2]
  # olive paint: hue 55-130, some saturation; exclude bright yellow/orange stripes (hue<50)
  w=np.clip((s-0.035)/0.06,0,1)*np.clip((h-50)/10,0,1)*np.clip((140-h)/10,0,1)
  lum=(a*[0.3,0.59,0.11]).sum(-1,keepdims=True)
  navy=np.array([0.11,0.15,0.26]);navy_l=(navy*[0.3,0.59,0.11]).sum()
  tgt=np.clip((navy*0.8+lum*0.2)*(lum/navy_l)*0.8,0,1)
  # grey metal -> slight cool gunmetal
  g=(1-w)[...,None]*(s<0.15)[...,None]
  gm=a*np.array([0.97,1.0,1.05])
  out=a*(1-w[...,None])+tgt*w[...,None]
  out=out*(1-g)+np.clip(gm,0,1)*g
  Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)).save(dst)
for f in sys.argv[1:]:
  recolor(f,'/tmp/rc/'+f.split('/')[-1])
