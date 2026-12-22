import sys,json,numpy as np
from PIL import Image,ImageEnhance
def tone(im):
  a=np.asarray(im).astype(np.float32);rgb=a[...,:3];l=(rgb*[0.3,0.59,0.11]).sum(-1,keepdims=True)
  out=rgb*0.15+l*0.85*np.array([0.97,1.0,1.06]);a[...,:3]=np.clip(out,0,255);return Image.fromarray(a.astype(np.uint8))
def place(C,name,src,scale,dst,flip=False):
  im=Image.open(name).convert('RGBA')
  if flip: im=im.transpose(Image.FLIP_LEFT_RIGHT);src=(im.width-src[0],src[1])
  im=tone(im).resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
  C.alpha_composite(im,(int(dst[0]-src[0]*scale),int(dst[1]-src[1]*scale)))
cfg=json.load(open(sys.argv[1]))
C=Image.new('RGBA',tuple(cfg['size']),(226,229,232,255))
for L in cfg['layers']:place(C,L['f'],L['src'],L['s'],L['dst'],L.get('flip',False))
C.convert('RGB').save(sys.argv[2])
