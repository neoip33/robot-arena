"""기체 조립 장면: python robots.py 출력.jpg 각도 폭 높이 샘플 '이름;이름;...'  (이름은 아래 R 표)"""
import sys,math,json
from view import *
ROLL,L1,OUT,FW,UP=.24,.496,.416,.32,-.008
def node(root,name):
    st=[root]
    while st:
        o=st.pop()
        if o.name.split('.')[0]==name: return o
        st+=o.children
def rx(o,ax,a):
    from mathutils import Matrix
    o.matrix_basis=o.matrix_basis@Matrix.Rotation(a,4,ax)
def info(id):
    if id in INFO: i=INFO[id]; return i
    return {'legs-biped':dict(type='이족'),'legs-quad':dict(type='4족'),'legs-tracked':dict(type='캐터필러'),'body-2':dict(bodyType='humanoid'),'body-heavy':dict(bodyType='turret'),'body-light':dict(bodyType='core'),'head-scout':dict(form='정찰')}.get(id,{})
SOCK=dict(humanoid=(.5,.526,-.065),turret=(.62,.85,-.065),core=(.62,.526,-.065))
def robot(legs,body,head,wR=None,wL=None,at=(0,0,0),yaw=0,pose=((.15,0.),(-.2,-.45)),extra=(),booster=False):
    """wR = 게임 +x 쪽(화면에서 왼쪽) 무기. pose = (R,L) 의 (윗팔, 아래팔) 각"""
    bt=info(body).get('bodyType','humanoid'); lk=LEG[info(legs)['type']]; fl=FLOOR_[info(legs)['type']]*lk*(INFO[legs]['gs'] if 0 else (G[INFO[legs]['star']] if legs in INFO else 1)); W=T(at[0],-fl,at[2])@R(Y,yaw)
    put(legs,(0,0,0),lk,G0=W); put(body,(0,0,0),1,G0=W); h=put(head,(0,1.5*0+.79+(.0),-.06),.35,G0=W)
    if bt=='turret': pass
    if info(head).get('form')=='정찰':
        for n in('armor_ear_L','armor_ear_R'):
            e=node(h,n)
            if e:
                from mathutils import Matrix
                b=e.matrix_local.translation.z; M=Matrix.Translation((0,0,.42*(1-1.6)))@Matrix.Diagonal((1,1,1.6,1)); e.matrix_local=M@e.matrix_local
    if booster: put('booster-back',(0,.5,-.7),1,G0=W)
    for sd,w,(a,p) in((1,wR,pose[0]),(-1,wL,pose[1])):
        sx,sy,sz=SOCK[bt]; sx=.60 if body=='body-colosseum' else sx
        if bt=='humanoid':
            y=0; k=put('arm-humanoid',(sd*sx,sy,sz),1,mirror=sd>0,rot=R(Z,math.degrees(ROLL*sd)),G0=W); rx(node(k,'shoulder'),'Y',-a); rx(node(k,'elbow'),'Y',-(p-a))
            f=L1*math.sin(a)+FW*math.cos(p)-UP*math.sin(p); u=-L1*math.cos(a)+FW*math.sin(p)+UP*math.cos(p); o=OUT*sd; cr,sr=math.cos(ROLL*sd),math.sin(ROLL*sd)
            if w: put(w,(sd*sx+o*cr-u*sr,sy+o*sr+u*cr,sz+f),1,mirror=sd>0,rot=R(X,-math.degrees(p)),G0=W)
        elif w: put(w,(sd*sx,sy,sz),1,mirror=sd>0,G0=W)
    for id,p,m in extra: put(id,p,1,mirror=m,G0=W)
FLOOR_={'이족':-1.62,'4족':-1.314,'캐터필러':-.724}
def boss(at=(0,0,0),yaw=0):
    W=T(at[0],1.88*1.0,at[2])@R(Y,yaw); r=put('boss-lord-legs',G0=W); put('boss-lord-body',G0=W); put('boss-lord-helm',(0,.988,-.075),G0=W); put('boss-lord-rail',(-.625,.657,-.08),G0=W); put('boss-lord-launcher',(.625,.661,-.085),mirror=True,G0=W)
    import mathutils; bpy.context.view_layer.update(); lo=min((o.matrix_world@mathutils.Vector(c)).z for o in r.children_recursive if o.type=='MESH' for c in o.bound_box)
    print('어둑시니 바닥',lo)
    for n in('boss-lord-legs','boss-lord-body','boss-lord-helm','boss-lord-rail','boss-lord-launcher'): bpy.data.objects[n].location.z-=lo
def ground(c=(.10,.115,.135)):
    m=bpy.data.materials.new('g'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.9
    bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(m)
TEAM={'five':('legs-chukji','body-colosseum','head-susanoo','cannon-lucifer','gun-gumiho'),'std':('legs-biped','body-2','head-heavy','cannon-1','weapon-minigun')}
if __name__=='__main__':
    out,az,w,h,n=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); begin(n); simple(); what=sys.argv[6]
    if what=='trio': robot(*TEAM['std'],at=(3.6,0,0)); robot(*TEAM['five'],at=(0,0,0)); boss((-5.2,0,-.6)); ground(); c,sp=(-1.1,2.7,0),12.8
    else: robot(*(TEAM[what] if what in TEAM else what.split(',')),booster=len(sys.argv)>7,extra=[(e.split('@')[0],tuple(float(v) for v in e.split('@')[1].split('/')),float(e.split('@')[1].split('/')[0])>0) for e in __import__('os').environ.get('EXTRA','').split(',') if e]); c,sp=(0,1.75,0),5.0
    sc=bpy.context.scene; sc.render.film_transparent=what!='trio'
    if what=='trio': sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.20,.24,.29,1) if sc.world and sc.world.use_nodes else (.2,.24,.29,1)
    rp='/tmp/r%d.png'%__import__('os').getpid(); shot(rp,az,float(sys.argv[8]) if len(sys.argv)>8 else 8,c,sp,(w,h)); tilepics([rp],out,1)
