# 디자인 코드의 PARTS 목록 -> 변환 규격 파일들.  specs.py 코드폴더 규격폴더 모듈,모듈  (환경변수 KIT = 공용 kit.py가 든 폴더)
import sys,os,json,importlib
src,dst,mods=sys.argv[1:4];sys.path.insert(0,src);import ext
sys.path.insert(0,src)
os.makedirs(dst,exist_ok=True)
K={'머리':'head','무기':'weapon','방패':'weapon','하체':'legs','바디':'body'}
for m in mods.split(','):
  a=set(ext.PARTS);importlib.import_module(m)
  for i in [x for x in ext.PARTS if x not in a]:
    s=ext.PARTS[i]().spec();k=K[s['부위']]
    if k not in('head','weapon'):continue
    so=dict(s['결합']);mz=so.pop('muzzle',None)
    if mz: 
      mz=mz if isinstance(mz,list) else [mz];so['muzzle']=mz[0]
      for j,q in enumerate(mz[1:],2):so[f'muzzle_{j}']=q
    else: pass
    d=dict(name=i,title=s['이름'],kind=k,star=s['등급'],source=f'{src}/{m}.py:{i}',sockets=so,nodes={x['노드']:dict(motion=x['움직임'],axis=x.get('축'),range=x.get('범위')) for x in s['움직이는_부분']},design=s.get('성격',''),auto_muzzle=k=='weapon' and s['부위']!='방패')
    d['class']=s['종류'];json.dump(d,open(f'{dst}/{i}.json','w'),ensure_ascii=False,indent=1);print(i,s['이름'],s['크기'],s['삼각형'],list(d['nodes']),[n for n in s['노드'] if n.startswith('armor')])
