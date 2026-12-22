# 카드 그림을 한 장으로 모으기.  sheet.py 결과폴더 그림.jpg 칸수 [이름 ...]
import sys,json,glob,os
from PIL import Image,ImageDraw,ImageFont
out,png,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]);n=sys.argv[4:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(out+'/cards/*.png'))
S=480;H=520;W=Image.new('RGB',(S*cols,H*-(-len(n)//cols)),(24,30,44));d=ImageDraw.Draw(W)
import subprocess;ft=subprocess.run("fc-list :lang=ko file | head -1 | cut -d: -f1",shell=True,capture_output=True,text=True).stdout.strip();F=ImageFont.truetype(ft,24) if ft else None
for i,k in enumerate(n):
  im=Image.open(f'{out}/cards/{k}.png').resize((S,S));x,y=i%cols*S,i//cols*H;W.paste(im,(x,y),im);j=json.load(open(f'{out}/{k}.json'));d.text((x+14,y+S-4),f"{j.get('title')}  {j.get('star','')}성" if ft else k,fill=(240,180,80),font=F)
W.save(png,quality=90);print(W.size,ft)
