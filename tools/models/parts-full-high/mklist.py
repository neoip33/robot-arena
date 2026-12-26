"""굽기 정보(spec/*.info.json) → 부품목록.json (prototype/models/std/std.json 과 같은 모양, 게임 좌표: 앞 +z)"""
import json,re,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); H=os.path.dirname(os.path.abspath(__file__))
BACK={'body-colosseum':(1.38,.50,-.1),'body-brigandine':(1.48,.2,-.25),'body-aegis':(1.4,.2,-.45),'body-jageumseong':(1.4,.2,-.45),'body-haedongcheong':(1.32,.2,-.25),'body-cheonma':(1.4,.2,-.1),'body-valkyrie':(1.48,.2,-.1),'body-bonghwang':(1.56,.2,-.45)}
G=lambda p:[round(-p[2],3),round(p[1],3),round(p[0],3)]
S=lambda p,n,w=.35:dict(p=p,n=n,w=w)
KIND={'이족':'이족','4족':'4족','캐터필러':'캐터필러'}
def entry(id,i):
    pt=i['part']; e=dict(id=id,name=i['name'],part=pt,type=i['type'],star=i['star'],file=id+'.glb',toon=id+'-toon.glb',fwd='x',sig=i.get('sig'))
    for k in('bodyType','form','family','shape','kind','old'):
        if i.get(k): e[k]=i[k]
    if pt=='legs': e['sockets']=dict(waist_socket=S([0,0,0],[0,1,0],.67))
    elif pt=='head': e['sockets']=dict(neck_mount=S([0,0,0],[0,-1,0],.38)); e['form']=i['form']
    elif pt=='body':
        s=dict(waist_mount=S([0,0,0],[0,-1,0],.67),neck_socket=S([0,.79,-.06],[0,1,0],.38)); bt=i['bodyType']
        for n,sd in(('R',-1),('L',1)):
            q={'humanoid':(.5,.526,-.065),'core':(.62,.526,-.065),'turret':(.62,.85,-.065)}[bt]; q=(.60,)+q[1:] if id=='body-colosseum' else q; s['arm_'+n]=S([sd*q[0],q[1],q[2]],[sd,0,0])
            if bt=='turret': s['roof_'+n]=S([sd*.46,1.5,-.16],[sd,0,0]); s['aux_'+n]=S([sd*.66,.2,.3],[sd,0,0])
            else: y,x,z=BACK[id]; s['back_'+n]=S([sd*x,y,z],[sd,0,0])
        e['sockets']=s; e.update(vents=[[sd*.46,1.74,-.62] for sd in(-1,1)]) if id=='body-colosseum' else 0; e['booster_at']=[0,.5,-.7]
        if bt=='humanoid': e['arm']='인간형 팔 (쇠빛)' if id=='body-colosseum' else '인간형 팔'
    else:
        s=dict(mount_point=S([0,0,0],[1,0,0])); m=i['muz']; m=m if isinstance(m,list) else [m] if m else []
        if m:
            f=[dict(p=G(q['pos']),n=G(q['dir'])) for q in m]; s['muzzle']=f[0]
            if len(f)>1: s['muzzles']=f
        if i.get('shape')=='shield': s['guard']={'p':[-.62,.55,.68],'n':[-.276,0,.961],'폭':1.36,'높이':2.0}; e['ol']=.035
        e['sockets']=s
        if i.get('shape')=='melee1': e['손']='한손'; e['shape']='한손 근접'
        if i.get('shape')=='melee2': e['손']='양손'; e['shape']='양손 근접'
    return e
if __name__=='__main__':
    out=[]
    for id in open(H+'/ids.txt').read().split()+['mount-back']:
        f=f'{H}/spec/{id}.info.json'
        if os.path.exists(f) and os.path.exists(f'{H}/out/{id}-toon.glb'): out.append(entry(id,json.load(open(f))))
    ex=[p for p in out if p['id']=='mount-back']; out=[p for p in out if p['id']!='mount-back']; [p.update(back_mount='mount-back.glb') for p in out if p['part']=='body' and p['bodyType']!='turret']
    json.dump(dict(_설명='높은 등급(3.5~5성) 정식판 부품. 좌표는 게임 기준(앞 +z, 위 +y, 바디 폭 1 = 2.4m). 숫자(stats)는 정식판 숫자 표를 따름',parts=out,extras=ex),open(H+'/out/parts-std.json','w'),ensure_ascii=False,indent=1); print(len(out))
