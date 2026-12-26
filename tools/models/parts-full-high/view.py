"""빠른 모양 보기: python view.py 출력.png 구성.json|부품id[,id] [크기] [샘플]
구성 = [{"parts":[["id",[x,y,z],배율,거울]...], "at":[x,y,z], "yaw":도}] (게임 좌표)"""
import sys,os,json,importlib,glob; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hi import *
import bpy
for f in ('five','legs','bodies','heads','guns','chems','melees','shields','hero5','hero6'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),f+'.py')): importlib.import_module(f)
STD=os.environ.get('STD',os.path.join(os.path.dirname(os.path.abspath(__file__)),'std/'))   # 압축 푼 체험판 부품(unpack.mjs)
LEG={'이족':1.25,'4족':1.15,'캐터필러':1.15}
def simple():
    M=kit.materials()
    if os.environ.get('FULL'): return
    C=dict(plate=(.026,.030,.038),gun=(.05,.052,.058),paint=(.034,.058,.130),paint2=(.070,.110,.215),amber=(.72,.36,.05),metal=(.085,.09,.10),dark=(.035,.037,.042),steel=(.30,.31,.33),chrome=(.5,.5,.52),brass=(.30,.19,.08),copper=(.26,.11,.05),rubber=(.02,.02,.022))
    for k,m in M.items():
        if k in C:
            nt=m.node_tree; b=nt.nodes.get('Principled BSDF')
            for i in('Base Color','Roughness','Metallic','Normal'):
                for l in list(b.inputs[i].links): nt.links.remove(l)
            b.inputs['Base Color'].default_value=(*C[k],1); b.inputs['Roughness'].default_value=.45; b.inputs['Metallic'].default_value=.0 if 'paint' in k or k=='amber' else .55
def put(id,pos=(0,0,0),sc=1,mirror=False,rot=None,G0=None):
    """부품을 게임 좌표 자리에. 파일 좌표 앞+x → 게임 앞+z"""
    if os.path.exists(STD+id+'.glb'):
        before=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=STD+id+'.glb'); new=[o for o in bpy.data.objects if o not in before]; root=bpy.data.objects.new(id,None); bpy.context.scene.collection.objects.link(root)
        for o in new:
            if o.parent is None: o.parent=root
    else: root=PARTS[id]().build()
    from mathutils import Matrix
    B=lambda M: Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))@Matrix(M.tolist())@Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
    F2G=np.array([[0,0,-1,0],[0,1,0,0],[1,0,0,0],[0,0,0,1.]])
    M=(G0 if G0 is not None else np.eye(4))@T(*pos)@(rot if rot is not None else np.eye(4))@S(-sc if mirror else sc,sc,sc)@F2G
    root.matrix_world=B(M); return root
def shot(path,az,el,c,span,res):   # az 0 = 정면(+z), + = 왼쪽(+x)
    from mathutils import Vector
    sc=bpy.context.scene; cam=bpy.data.objects.get('cam')
    if not cam: cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera=cam
    cam.data.lens=85; d=span*85/36; a,e=math.radians(az),math.radians(el); g=lambda p:Vector((p[0],-p[2],p[1])); q=g(c); w=g((math.cos(e)*math.sin(a),math.sin(e),math.cos(e)*math.cos(a)))
    cam.location=q+w*d; cam.rotation_euler=(-w).to_track_quat('-Z','Y').to_euler(); sc.render.resolution_x,sc.render.resolution_y=res; sc.render.filepath=path; bpy.ops.render.render(write_still=True)
def begin(n=12):
    kit._M=None; sc=kit.studio(n); sc.view_settings.view_transform='Standard'
    for o in list(sc.objects): 
        if o.type=='LIGHT': bpy.data.objects.remove(o)
    def sun(d,e,col):
        l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=col; l.angle=.12; o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); from mathutils import Vector; o.rotation_euler=Vector((-d[0],d[2],-d[1])).to_track_quat('-Z','Y').to_euler()
    sun((.7,1.1,.9),3.2,(1,.97,.92)); sun((-1,.35,.6),1.1,(.7,.85,1)); sun((-.3,.6,-1),2.2,(.8,.9,1)); return sc
def tilepics(fs,out,cols,bg=(92,104,118)):
    from PIL import Image
    I=[Image.open(f).convert('RGBA') for f in fs]; w,h=I[0].size; rows=-(-len(I)//cols); A=Image.new('RGB',(w*cols,h*rows),bg)
    for i,im in enumerate(I): A.paste(im,((i%cols)*w,(i//cols)*h),im)
    A.save(out,quality=90)
if __name__=='__main__':
    out,what=sys.argv[1:3]; R_=int(sys.argv[3]) if len(sys.argv)>3 else 520; begin(int(sys.argv[4]) if len(sys.argv)>4 else 10); simple(); ids=what.split(','); fs=[]
    for id in ids:
        for o in list(bpy.data.objects):
            if o.type not in('LIGHT','CAMERA'): bpy.data.objects.remove(o)
        P=PARTS[id](); P.build(); lo,hi=P.bounds(); c=(lo+hi)/2; sp=float(np.linalg.norm(hi-lo))*.80; wp=INFO[id]['part']=='weapon'
        r=bpy.data.objects[id]; 
        from mathutils import Matrix
        r.rotation_euler=(0,0,math.radians(-90)) ; cg=(-c[2],c[1],c[0])   # 파일 → 게임
        print(id,'삼각형',P.tris(),'앞뒤 높이 폭',(hi-lo).round(2),'노드',len(P.order),flush=True)
        for az,el in ((-35,14),(0,4),(-90,4),(-215,18)): f='/tmp/v_%s_%d.png'%(id,az); shot(f,az,el,cg,sp,(R_,R_)); fs.append(f)
    tilepics(fs,out,4)
