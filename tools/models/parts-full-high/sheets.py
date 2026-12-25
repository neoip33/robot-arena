"""등급별 목록 그림: 부품마다 한 장씩 찍어(게임과 같은 화면) 이름을 붙이고 등급마다 한 장으로"""
import json,subprocess,os,sys
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__)); P=json.load(open(H+'/out/parts-std.json'))['parts']; D='/tmp/sheet'; os.makedirs(D,exist_ok=True)
W,h=400,330; F=lambda s: ImageFont.truetype(os.environ.get('FONT','/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc'),s)
J=[dict(items=[dict(file='/out/'+p['file'])],opt=dict(w=W*2,h=h*2,az=-62 if p.get('손')=='양손' else -35,el=12,bg=0x1b2434,pad=1.12),out=f"{D}/{p['id']}.jpg") for p in P if p['id']!='mount-back']
n=3
if '--no-shot' not in sys.argv:
    q=[]
    for k in range(n): json.dump(J[k::n],open(f'{D}/j{k}.json','w')); q.append(subprocess.Popen(['node',H+'/view/shot.cjs',f'{D}/j{k}.json'],stdout=subprocess.DEVNULL))
    [x.wait() for x in q]
ROW=[('하체',lambda p:p['part']=='legs'),('바디',lambda p:p['part']=='body'),('관제 모듈',lambda p:p['part']=='head'),('총·포·미사일',lambda p:p.get('family') in('소구경','대구경','미사일')),('화학',lambda p:p.get('family')=='화학'),('근접·방패',lambda p:p.get('family') in('근접','방패'))]
for star in(3.5,4,4.5,5):
    rows=[(t,[p for p in P if p['star']==star and f(p) and p['id']!='mount-back']) for t,f in ROW]; C=4; bl=[]
    for t,L in rows:
        for i in range(0,len(L),C): bl.append((t if i==0 else '',L[i:i+C]))
    # 셋짜리 줄 두 개를 나란히 놓아 넓게: 왼쪽 하체·바디·관제, 오른쪽 무기
    L_=[b for b in bl if b[0] in('하체','바디','관제 모듈')]; R_=[b for b in bl if b not in L_]
    ch=h+44; hh=92+max(len(L_),len(R_))*ch+16; A=Image.new('RGB',(W*7+40+90*2,hh),(16,22,34)); d=ImageDraw.Draw(A); d.text((28,20),f'{star:g}성 부품',font=F(44),fill=(255,190,90)); d.text((52+d.textlength(f'{star:g}성 부품',font=F(44)),34),f'{sum(len(l) for _,l in rows)}종 · 색은 도색으로 바뀜 · 크기는 부품마다 화면에 맞춤',font=F(24),fill=(150,170,195))
    for x0,col in((0,L_),(90+W*3+40,R_)):
        for r,(t,l) in enumerate(col):
            y=92+r*ch; d.line((x0+16,y-2,x0+90+W*(3 if x0==0 else 4)-10,y-2),fill=(45,62,88),width=2)
            for k,c in enumerate(t.replace(' ','').replace('·','')): d.text((x0+34,y+16+k*32),c,font=F(27),fill=(110,215,225))
            for i,p in enumerate(l):
                im=Image.open(f"{D}/{p['id']}.jpg").resize((W-10,h-8),Image.LANCZOS); A.paste(im,(x0+90+i*W,y+4)); nm=p['name'].replace(' 하체','').replace(' 바디','').replace(' 관제 모듈',''); sub=p.get('form') or p['type'] if p['part'] in('legs','head') else {'humanoid':'인간형','turret':'포탑형','core':'스텔스형'}.get(p.get('bodyType'),p.get('손') or p['type'])
                d.text((x0+100+i*W,y+h+2),nm,font=F(26),fill=(235,240,248)); d.text((x0+112+i*W+d.textlength(nm,font=F(26)),y+h+7),sub,font=F(20),fill=(140,160,185))
    A.save(f'{H}/out/목록-{star:g}성.jpg',quality=88); print(A.size)
