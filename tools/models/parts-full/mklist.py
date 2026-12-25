"""부품 목록 parts-low-mid.json 만들기: 새 부품은 spec/*.info.json, 체험판 부품은 std.json 에서 결합 자리를 그대로 가져옴. python mklist.py 결과.json"""
import json,sys,glob,os
G=lambda p:[round(-p[2],3)+0.0,round(p[1],3)+0.0,round(p[0],3)+0.0]
STD=[('std-legs-biped','치타',2),('std-legs-quad','스카라브',2),('std-legs-tracked','눈사태',2),('std-body-2','로리카',2.5),('std-body-light','알바트로스',3),('std-body-heavy','모아이',3),('std-head-scout','아르주나',2),('std-head-heavy','청룡',2.5),('std-head-core','코사크',2.5),('std-minigun','머스킷',2),('std-cannon-1','컬버린',2),('std-missile','파라볼라',2),('std-acid','바이퍼',2),('std-shield','방패',2)]
out=[]; std={p['id']:p for p in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../prototype/models/std/std.json')))['parts']}
FORM={'std-head-scout':'정찰','std-head-heavy':'능동 방어','std-head-core':'코어 바이저'}
for i,n,s in STD:
    p=std[i]; e={k:p[k] for k in('part','type','family','bodyType','sockets') if k in p}; e.update(id='full-'+i[4:],name=n,star=s,file=p['file'],toon=p['toon'],fwd='x',new=False)
    if i in FORM: e['form']=FORM[i]
    if i=='std-shield': e['family']='방패'
    out.append(e)
for f in sorted(glob.glob('spec/*.info.json')):
    i=json.load(open(f)); 
    if 'part' not in i: continue
    s={}
    for k,v in i['sockets'].items():
        s[k]=dict(p=v[0],n=v[1]); 
        if v[2] is not None: s[k]['w']=v[2]
        if len(v)>3: s[k].update(v[3])
    mz=i.get('muz') or []
    ms=[dict(p=G(m['pos']),n=G(m['dir'])) for m in mz]
    if ms: s['muzzle']=ms[0]
    if len(ms)>1: s['muzzles']=ms; s['muzzle']=dict(p=[round(sum(m['p'][k] for m in ms)/len(ms),3) for k in range(3)],n=ms[0]['n'])
    if i.get('grips'): s['muzzle']=dict(p=[0,0,3.3],n=[0,0,1])
    e={k:i[k] for k in('id','name','star','part','type','family','shape','form','bodyType','grips') if i.get(k) is not None}; e.update(file=i['file'],toon=i['toon'],fwd='x',new=True,sockets=s); out.append(e)
O=dict(legs=0,body=1,head=2,weapon=3); out.sort(key=lambda e:(O[e['part']],e.get('type',''),e['star']))
json.dump(dict(_설명='정식판 낮은·중간 등급 부품(0.5~3성) 108종. 좌표는 게임 기준(옆 x, 위 y, 앞 z), 1 = 바디 폭 = 2.4m. 능력치는 robot-parts.json 쪽. new=false 는 체험판 모양 그대로(재질 이름만 나눔)',parts=out),open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
from collections import Counter
print(len(out),Counter((e['part'],e['star']) for e in out if e['part']!='weapon'),Counter((e.get('type')) for e in out if e['part']=='weapon'),Counter(e['star'] for e in out if e['part']=='weapon'))
