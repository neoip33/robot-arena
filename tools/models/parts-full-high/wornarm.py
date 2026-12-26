"""체험판 인간형 팔의 칠 색만 닳은 쇠빛으로 바꿈(모양·관절 그대로): python wornarm.py 원본.glb 출력.glb"""
import sys,json,struct,io
import numpy as np
from PIL import Image,ImageFilter
b=open(sys.argv[1],'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]; v=j['bufferViews'][j['images'][0]['bufferView']]; o=v.get('byteOffset',0)
a=np.asarray(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')).astype(np.float32)/255; h,w,_=a.shape; r,g,bl=a[...,0],a[...,1],a[...,2]; L=a@np.array([.3,.55,.15],np.float32)
R=np.random.RandomState(3); ns=lambda k:np.asarray(Image.fromarray((R.rand(k,k)*255).astype(np.uint8)).resize((w,h),3)).astype(np.float32)/255
blue=np.clip((bl-r-.04)*7,0,1)*(np.abs(g-bl)<.30); cyan=np.clip((g-r-.22)*6,0,1)*(g>.5); blue=blue*(1-cyan); gold=np.clip((r-bl-.12)*6,0,1); rust=np.clip((ns(20)*.6+ns(70)*.4-.52)*7,0,1)*.55
steel=np.stack([L*.66,L*.60,L*.54],-1); steel=steel*(1-rust[...,None])+np.stack([L*.85+.04,L*.45+.01,L*.24],-1)*rust[...,None]; ed=np.stack([L*.62,L*.38,L*.20],-1)
a=a*(1-blue[...,None])+steel*blue[...,None]; a=a*(1-gold[...,None])+ed*gold[...,None]
s=io.BytesIO(); Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(s,'WEBP',quality=88); im=s.getvalue(); B=B[:j['buffers'][0]['byteLength']]; B+=b'\0'*(-len(B)%4); v['byteOffset'],v['byteLength']=len(B),len(im); B+=im+b'\0'*(-len(im)%4); j['buffers'][0]['byteLength']=len(B)
for nd in j['nodes']:   # 굵은 팔: 윗팔은 앞뒤·옆으로, 아래팔은 위아래·옆으로 굵힘(관절 자리와 길이는 그대로). 좌표는 관절 기준, 옆으로는 바깥으로 자라게 안쪽 면을 기준으로 함
    k,c={'mesh_shoulder':((1.26,1,1.30),(0,0,-.10)),'mesh_elbow':((1,1.30,1.26),(0,0,-.12))}.get(nd.get('name'),(None,None))
    if k: nd['translation']=[c[i]+(nd.get('translation',[0,0,0])[i]-c[i])*k[i] for i in range(3)]; nd['scale']=[nd.get('scale',[1,1,1])[i]*k[i] for i in range(3)]
J=json.dumps(j,separators=(',',':')).encode(); J+=b' '*(-len(J)%4); open(sys.argv[2],'wb').write(struct.pack('<III',0x46546c67,2,28+len(J)+len(B))+struct.pack('<II',len(J),0x4e4f534a)+J+struct.pack('<II',len(B),0x4e4942)+B)
