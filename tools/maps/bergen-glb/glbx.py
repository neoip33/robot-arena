# 베르겐 상징물 → GLB. 블렌더 시안의 모델 코드를 그대로 불러, 재질을 이어 붙는 그림 여섯 장 + 점 색으로 바꾸고, 가려짐(AO)을 점 색에 구워 내보냄
# 실행: python glbx.py <이름…>   이름: bryggen brick church johannes skansen carred carblue mathallen zacharias kjott tent0 tent1 mast station rest cabyel cabred pylon bodred bodwhite bodochre
#   나오는 것: glb/<이름>.glb (그림 들어 있음, 유니티·블렌더용), glb/web/<이름>.glb (그림 없음, 게임이 tex/ 를 함께 씀)
# 좌표: 앞으로 +x = 건물 기준선, 위 +y, 뒤 -z. 단위 m. 원점은 땅 높이
import sys, os, json, struct, io, math
sys.path.insert(0,os.getcwd()); import kit; REC={}
def _w(name,c,rough=.8,tile=None,metal=0,dirt=1.,spec=.4,_o=kit.wall):
    REC[name]=('wall',c,rough,tile,metal); return _o(name,c,rough,tile,metal,dirt,spec)
def _f(name,c,rough=.6,metal=0,emit=0,noise=.4,_o=kit.flat): REC[name]=('emit' if emit>1 else 'flat',c,rough,None,metal); return _o(name,c,rough,metal,emit,noise)
def _g(name,c,*a,_o=kit.glass,**k): REC[name]=('glass',c,.1,None,0); return _o(name,c,*a,**k)
kit.wall,kit.flat,kit.glass=_w,_f,_g
BUF=[]; IV=[0]; DROP=set(); kit.Mesh.build=lambda s,**k:BUF.append(s)
import numpy as np, bpy
from PIL import Image
OUT=os.path.abspath(os.environ.get('GLB_OUT','glb'))+'/'; os.makedirs(OUT+'web',exist_ok=True); os.makedirs(OUT+'tex',exist_ok=True)

# ---------- 이어 붙는 그림(밝기 + 요철). [가로 m, 세로 m] ----------
SIZE={'board':(3.04,3.04),'rtile':(2.4,2.4),'brick':(2.4,2.4),'slate':(2.7,2.4),'ashlar':(4.8,4.8),'plaster':(5.,5.)}
def _noise(n,cells,seed):
    r=np.random.default_rng(seed); out=np.zeros((n,n)); a=1.; t=0
    for c in cells:
        g=r.random((c[1],c[0])); y=np.arange(n)/n*c[1]; x=np.arange(n)/n*c[0]; iy,ix=y.astype(int),x.astype(int); fy,fx=y-iy,x-ix; fy=fy*fy*(3-2*fy); fx=fx*fx*(3-2*fx)
        q=lambda dy,dx:g[(iy+dy)%c[1]][:,(ix+dx)%c[0]]; v=(q(0,0)*(1-fx)+q(0,1)*fx)*(1-fy)[:,None]+(q(1,0)*(1-fx)+q(1,1)*fx)*fy[:,None]; out+=v*a; t+=a; a*=.6
    return out/t
def textures(n=512):
    Y,X=np.mgrid[0:n,0:n]/n; Y=1-Y-1/n # 아래에서 위로
    fine=_noise(n,[(32,32),(64,64),(128,128),(256,256)],1); big=_noise(n,[(3,3),(6,6),(12,12)],2); streak=_noise(n,[(40,3),(90,5),(180,8)],3)
    for k in SIZE:
        r=np.random.default_rng(len(k)*7)
        def cells(nx,ny,off=.5):
            j=np.floor(Y*ny).astype(int); u=X*nx+(j%2)*off; i=np.floor(u).astype(int)%nx; return u-np.floor(u),Y*ny-j,r.random((ny,nx))[j,i]
        if k=='board': u,v,c=cells(1,16,0); j=np.floor(Y*16).astype(int); hgt=(1-v)*.8+.2*(v<.93); lum=.90+.10*(r.random(16)[j]-.5)-.55*(v>.93)-.12*(v>.86)+.10*(streak-.5)*1.6; s=_noise(n,[(4,128),(8,256)],5); lum+=.10*(s-.5); hgt=np.clip(hgt,0,1)*.9
        elif k=='rtile': u,v,c=cells(10,8,0); w=np.sin(u*2*np.pi); hgt=.5+.35*w+.25*(1-v); lum=.80+.22*(c-.5)+.14*w-.30*(v>.90)-.25*(u>.93)+.2*(big-.5)
        elif k=='brick': u,v,c=cells(10,32); m=(u<.045)|(v<.13); hgt=np.where(m,.0,.8+.2*fine); lum=np.where(m,1.12,.80+.36*(c-.5))+.16*(fine-.5)+.2*(big-.5)
        elif k=='slate': u,v,c=cells(6,8); m=(u<.03)|(v<.05); hgt=np.where(m,0,.4+.5*(1-v)); lum=np.where(m,.5,.86+.28*(c-.5))+.2*(fine-.5)
        elif k=='ashlar': u,v,c=cells(4,6); m=(np.minimum(u,1-u)<.012)|(np.minimum(v,1-v)<.018); hgt=np.where(m,.2,.8+.35*(fine-.5)); lum=np.where(m,.55,.90+.16*(c-.5))+.18*(fine-.5)+.18*(streak-.5)
        else: hgt=fine*.6; lum=.92+.14*(fine-.5)+.22*(streak-.5)+.16*(big-.5)
        L=np.clip(lum,0,1); A=(np.clip(L,0,1)**(1/2.2)*255).astype(np.uint8); Image.fromarray(A).convert('RGB').save(f'{OUT}tex/{k}.jpg',quality=88)
        amp={'board':.018,'rtile':.05,'brick':.010,'slate':.015,'ashlar':.02,'plaster':.006}[k]*n/SIZE[k][0]
        gx=(np.roll(hgt,-1,1)-np.roll(hgt,1,1))/2*amp; gy=(np.roll(hgt,1,0)-np.roll(hgt,-1,0))/2*amp; N=np.stack([-gx,-gy,np.ones_like(gx)],-1); N/=np.linalg.norm(N,axis=-1,keepdims=True); Image.fromarray(((N*.5+.5)*255).round().astype(np.uint8)).save(f'{OUT}tex/{k}_n.jpg',quality=92,subsampling=0)
def kind(m):
    if m in('cglass','hallglass'): return 'clear',(.32,.40,.42)
    t,c,ro,tile,me=REC[m]
    if t=='emit': return 'lit',c
    if t=='glass': return 'glass',c
    if t=='flat': return ('metal' if me>.5 else 'plain'),c
    if tile is None: return 'plaster',c
    w,h=tile[:2]
    if h>=5: return 'plaster',c
    return ('board' if w>4 and h<.5 else 'rtile' if h==.30 and w<.3 else 'slate' if h==.3 else 'brick' if h<.2 else 'ashlar'),c
MAT={'board':(.62,0),'rtile':(.6,0),'brick':(.75,0),'slate':(.5,0),'ashlar':(.8,0),'plaster':(.8,0),'plain':(.6,0),'metal':(.38,.8),'glass':(.12,.2),'lit':(.6,0),'clear':(.08,0)}

def gather(frame,cut=2.4):
    """모은 조각을 재질마다 [n,4,3] 네모(세모는 넷째 점 = 셋째 점)로. 큰 면은 cut m 로 나눔(가려짐이 담기게)"""
    D={}
    for M in BUF:
        for S,tri in((M.q,0),(M.t,1)):
            for m,l in S.items():
                if m in DROP: continue
                k,col=kind(m)
                for P,c in l:
                    P=frame(P.astype(np.float64)); 
                    if m in('ivy','ivy2') and len(P)==6: # 담쟁이 잎: 넷 중 하나만 크게, 넓은 앞면 하나
                        IV[0]+=1
                        if IV[0]%4: continue
                        ce=P.reshape(-1,3).mean(0); P=ce+(P[2:3]-ce)*2.1; c=c[2:3]
                    if tri: P=np.concatenate([P,P[:,2:3]],1)
                    kk=np.full(len(P),k,dtype=object); lit=(c[:,2]>.15)&(k=='glass'); kk[lit]='lit'; C=np.tile(np.array(col,float),(len(P),1))
                    if k=='glass': C*=(.6+.9*c[:,1:2]); C[lit]=np.array([1,.70,.38])*(.45+.55*np.clip(c[lit,2:3],0,1))
                    for q in set(kk): D.setdefault(q,[]).append((P[kk==q],C[kk==q]))
    BUF.clear(); out={}
    for k,l in D.items():
        P=np.concatenate([a for a,_ in l]); C=np.concatenate([b for _,b in l]); e=lambda a,b:np.linalg.norm(P[:,a]-P[:,b],axis=1)
        nu=np.ceil(np.maximum(e(0,1),e(2,3))/cut).astype(int).clip(1,24); nv=np.ceil(np.maximum(e(1,2),e(3,0))/cut).astype(int).clip(1,24); tri=e(2,3)<1e-6; Q=[];CC=[]
        nu[tri]=nv[tri]=np.minimum(np.maximum(nu[tri],nv[tri]),4)
        if k in('lit','clear','glass','plain','metal'): nu[:]=nv[:]=1
        for a,b in set(zip(nu.tolist(),nv.tolist())):
            m=(nu==a)&(nv==b); p=P[m]; f=lambda u,v:(p[:,0]*(1-u)+p[:,1]*u)*(1-v)+(p[:,3]*(1-u)+p[:,2]*u)*v
            for i in range(a):
                for j in range(b): Q.append(np.stack([f(i/a,j/b),f((i+1)/a,j/b),f((i+1)/a,(j+1)/b),f(i/a,(j+1)/b)],1)); CC.append(C[m])
        out[k]=(np.concatenate(Q),np.concatenate(CC))
    return out
def ao(D,dist=5.,ground=True,spp=16):
    """사이클스로 가려짐을 구움. 면 하나를 모서리 안쪽 1할 자리 넷 + 가운데로 재서, 모서리만 다른 벽에 묻힌 면이 사라지지 않게 함.
    앞뒤로 재어 안쪽을 보고 있던 면은 바깥으로 뒤집고, 앞뒤 다 묻힌 면은 버림. 재는 판은 면에서 1.5cm 띄움"""
    ks=list(D); P=np.concatenate([D[k][0] for k in ks]); n=len(P); tri=np.linalg.norm(P[:,2]-P[:,3],axis=1)<1e-5; ce=np.where(tri[:,None],P[:,:3].mean(1),P.mean(1))[:,None]
    N=np.cross(P[:,2]-P[:,0],np.where(tri[:,None],P[:,2]-P[:,1],P[:,3]-P[:,1])); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; N=N[:,None]
    S=bpy.context.scene; mt=bpy.data.materials.new('w'); mt.use_nodes=True
    def mesh(nm,V,F):
        me=bpy.data.meshes.new(nm); m=len(V); me.vertices.add(m); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(m); me.loops.foreach_set('vertex_index',np.arange(m,dtype=np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',F.astype(np.int32)); me.update(); me.materials.append(mt)
        ob=bpy.data.objects.new(nm,me); S.collection.objects.link(ob); return ob
    lt=np.where(tri,3,4); keep=np.ones((n,4),bool); keep[tri,3]=False; mesh('막는것',P.reshape(-1,3)[keep.ravel()],np.r_[0,np.cumsum(lt)[:-1]])
    if ground: bpy.ops.mesh.primitive_plane_add(size=900,location=(0,0,-.02))
    # 재는 점마다 아주 작은 세모(2cm) 하나: 앞, 뒤
    U=P[:,1:2]-P[:,0:1]; U/=np.linalg.norm(U,axis=2,keepdims=True)+1e-9; W=np.cross(N,U); T=np.concatenate([ce+(P-ce)*.9,ce],1); r=.01; X=[]
    for sg in(1,-1): c=T+N*.015*sg; X.append(np.stack([c-U*r-W*r*sg,c+U*r-W*r*sg,c+W*r*sg],2))
    X=np.concatenate(X); V=X.reshape(-1,3); ob=mesh('재는판',V,np.arange(0,len(V),3)); ob.visible_diffuse=ob.visible_shadow=ob.visible_glossy=False
    me=ob.data; at=me.color_attributes.new('ao','FLOAT_COLOR','CORNER'); me.color_attributes.active_color=at
    S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=spp; S.world=S.world or bpy.data.worlds.new('w')
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob; S.render.bake.target='VERTEX_COLORS'
    def bake(d): S.world.light_settings.distance=d; bpy.ops.object.bake(type='AO'); a=np.empty(len(V)*4,np.float32); at.data.foreach_get('color',a); return a.reshape(2,n,5,3,4)[...,0].mean(3)
    far,A=bake(300.),bake(dist) # 안팎 가리기는 멀리까지(큰 집 속은 5m 안이 비어 밝게 나옴), 명암은 가까이만
    for o in list(bpy.data.objects):
        if o.name[:3] in('막는것','재는판','Pla'): bpy.data.objects.remove(o)
    u=far[1].mean(1)>far[0].mean(1)+.03; B=np.where(u[:,None],A[1],A[0]); g=np.where(u[:,None],far[1],far[0]).max(1)>.004; C=np.maximum(B[:,:4],B[:,4:]*.45)
    rq=P[:,::-1].copy(); rq[tri]=P[tri][:,[2,1,0,0]]; cq=C[:,::-1].copy(); cq[tri]=C[tri][:,[2,1,0,0]]; P=np.where(u[:,None,None],rq,P); C=np.where(u[:,None],cq,C)
    print('  뒤집은 면',u.sum(),'버린 면',(~g).sum()); i=0; R={}
    for k in ks: m=len(D[k][0]); q=slice(i,i+m); R[k]=(P[q][g[q]],D[k][1][g[q]],C[q][g[q]]); i+=m
    return R
def write(name,R,embed):
    """GLB 한 개. 재질마다 한 덩어리. 점: 자리, 법선, UV(m 단위로 폄), 색(직선값 × 가려짐)"""
    B=bytearray(); J=dict(asset=dict(version='2.0',generator='bergen glbx'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=name)],meshes=[dict(name=name,primitives=[])],materials=[],accessors=[],bufferViews=[],buffers=[])
    if embed: J.update(images=[],textures=[],samplers=[dict(wrapS=10497,wrapT=10497,magFilter=9729,minFilter=9987)])
    def view(b,t=None):
        while len(B)%4: B.append(0)
        v=dict(buffer=0,byteOffset=len(B),byteLength=len(b)); t and v.update(target=t); B.extend(b); J['bufferViews'].append(v); return len(J['bufferViews'])-1
    def acc(a,ct,ty,t,**k): J['accessors'].append(dict(bufferView=view(a.tobytes(),t),componentType=ct,count=len(a),type=ty,**k)); return len(J['accessors'])-1
    nt=0
    for k,(P,C,A) in R.items():
        if not len(P): continue
        P=np.stack([P[...,0],P[...,2],-P[...,1]],-1); n=np.cross(P[:,2]-P[:,0],P[:,3]-P[:,1]); tri=np.linalg.norm(P[:,2]-P[:,3],axis=1)<1e-5; n[tri]=np.cross(P[tri,1]-P[tri,0],P[tri,2]-P[tri,0]); L=np.linalg.norm(n,axis=1); g=L>1e-7; P,C,A,n,tri=P[g],C[g],A[g],n[g]/L[g,None],tri[g]
        up=np.array([0,1.,0]); t=np.cross(up,n); tl=np.linalg.norm(t,axis=1); flat=tl<.05; t[flat]=[1,0,0]; t/=np.linalg.norm(t,axis=1,keepdims=True); b=np.cross(n,t); sx,sy=SIZE.get(k,(1,1)); uv=np.stack([np.einsum('nij,nj->ni',P,t)/sx,1-np.einsum('nij,nj->ni',P,b)/sy],-1)
        if k in SIZE: o=np.floor(uv.min(1,keepdims=True)); uv-=o
        else: uv[:]=0
        col=C[:,None]*(np.ones_like(A) if k in('lit','clear') else .30+.70*np.clip(A*1.15,0,1))[...,None]; col=np.concatenate([col,np.ones((*A.shape,1))],-1); m=np.ones((len(P),4),bool); m[tri,3]=False; idx=np.cumsum(m.ravel()).reshape(-1,4)-1; I=np.concatenate([idx[:,[0,1,2]],idx[~tri][:,[0,2,3]]]).astype(np.uint32); f=m.ravel(); v=P.reshape(-1,3)[f].astype(np.float32); nt+=len(I)
        ro,me=MAT[k]; mt=dict(name=k,pbrMetallicRoughness=dict(roughnessFactor=ro,metallicFactor=me)); 
        if k=='lit': mt.update(emissiveFactor=[1,.66,.34])
        if k=='clear': mt.update(alphaMode='BLEND',doubleSided=True); mt['pbrMetallicRoughness']['baseColorFactor']=[1,1,1,.38]
        if embed and k in SIZE:
            for s in('','_n'): J['images'].append(dict(bufferView=view(open(f'{OUT}tex/{k}{s}.jpg','rb').read()),mimeType='image/jpeg',name=k+s)); J['textures'].append(dict(sampler=0,source=len(J['images'])-1))
            mt['pbrMetallicRoughness']['baseColorTexture']=dict(index=len(J['textures'])-2); mt['normalTexture']=dict(index=len(J['textures'])-1)
        J['materials'].append(mt); at=dict(POSITION=acc(v,5126,'VEC3',34962,min=v.min(0).tolist(),max=v.max(0).tolist()),NORMAL=acc(np.repeat(n[:,None],4,1).reshape(-1,3)[f].astype(np.float32),5126,'VEC3',34962),COLOR_0=acc((np.clip(col.reshape(-1,4)[f],0,1)*65535).round().astype(np.uint16),5123,'VEC4',34962,normalized=True))
        if k in SIZE: at['TEXCOORD_0']=acc(uv.reshape(-1,2)[f].astype(np.float32),5126,'VEC2',34962)
        J['meshes'][0]['primitives'].append(dict(attributes=at,indices=acc(I.ravel(),5125,'SCALAR',34963),material=len(J['materials'])-1))
    while len(B)%4: B.append(0)
    J['buffers']=[dict(byteLength=len(B))]; j=json.dumps(J,separators=(',',':')).encode(); j+=b' '*(-len(j)%4); f=f'{OUT}{"" if embed else "web/"}{name}.glb'
    open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B); return nt,os.path.getsize(f)
def local(c,an,z=0):
    """세상 좌표 → 가운데 c, 기준선 방향 an(라디안)인 자기 좌표"""
    k,s=math.cos(an),math.sin(an)
    def f(P): x,y=P[...,0]-c[0],P[...,1]-c[1]; return np.stack([x*k+y*s,-x*s+y*k,P[...,2]-z],-1)
    return f

def thick():
    """게임 화면은 한 칸이 10cm 안팎이라 4.5cm 창살은 끊겨 보임. 굵게 바꾼 창"""
    import bryggen_lm as bl
    def win(f,u,z,w,h,fr,lit,r,nx=2,ny=3):
        f.box(u,z,w+.30,h+.32,.03,fr,.10); f.box(u,z,w,h,.075,'gdark',.03,(0,r.random(),lit)); ny=min(ny,3 if h>1.5 else 2); nx=min(nx,3)
        for k in range(1,nx): f.box(u-w/2+w*k/nx,z,.17 if k*2==nx else .14,h,.13,fr,.04)
        for k in range(1,ny): f.box(u,z-h/2+h*k/ny,w,.13,.13,fr,.04)
        f.box(u,z+h/2+.2,w+.42,.13,.12,fr,.2); f.box(u,z-h/2-.17,w+.36,.12,.11,fr,.18)
    bl.Face.win=win
if __name__=='__main__':
    thick()
    from torget_lm import *; from bryggen_lm import _w2,_O; import johannes_lm as jl, floibanen_lm as fl, b2
    if not os.path.exists(OUT+'tex/board.jpg') or 'tex' in sys.argv: textures()
    bergen_mats(1.) ; bryggen_mats(); torget_mats(); b2.mats2(); fl.floi_mats()
    if 'base' and 'granite' not in REC: base_mats()
    flat('brick2',(.15,.060,.035),.35) if 'brick2' not in MATS else 0
    BX=setup(5.3238,60.3975,700)[0]; row=local(_w2(_O),math.radians(-41.5),1.6)
    class Flat: # 차를 평지에 세우는 선로
        split=staticmethod(lambda a:0.)
        def at(s,a,off=0,z=0): return np.array([a,-off,z])
        def yaw(s,a): return 0.,0.
    def car(c): fl.Line.car(Flat(),0.,c); return local((0,0),0)
    def jo(): MATS.pop('brick2',0); jl.johannes(0,0,0,0.); return local((14.5,0),0)
    def sk(): O.clear(); setup(5.33,60.3972,400); x,y,z=fl.skansen(.7,0); return local((x,y),math.radians(40),z)
    def br(**k): bryggen(.45,mk=False,B=BX,**k); return row
    def ch(): church(.4); return row
    def tn(k): M=Mesh('t'); tent(M,0,0,0,0,3.4,3.,k,np.random.default_rng(3+k)); M.build(); return local((0,0),0)
    c0=np.mean(MATH,0)
    def mh(): mathallen(); return local(_w2(c0),math.radians(-37),1.6)
    J=dict(bryggen=lambda:br(brick=False),brick=lambda:(bryggen(.45,mk=False,back=False),BUF[0].__dict__,row)[2],church=ch,johannes=jo,skansen=sk,carred=lambda:car('fred'),carblue=lambda:car('fblue'),mathallen=mh,
      zacharias=lambda:(zacharias(),local(_w2((63.,-240.)),math.radians(-27.5),1.6))[1],kjott=lambda:(kjott(),local(_w2((159.,-178.3)),math.radians(42.7),2.2))[1],tent0=lambda:tn(0),tent1=lambda:tn(1))
    def ul(f):
        """울리켄: 재질을 만들고 f(모듈, 그물)로 그림"""
        import ulriken_lm as U; U.ulriken_mats(); return f(U)
    def top(U): # 송신탑·기계동(mast), 윗역(station), 전망 식당(rest)을 따로 냄: 게임 땅 높이가 셋 다 다름. 셋 다 원점 = 탑 가운데, +x = 동쪽
        setup(5.387,60.3776,900); U.ulriken(True,(),.5); DROP.add('cable'); return local(U.conv(-312,-45),0,U.BASE)
    def cab(p): return lambda U:(lambda M:(U.gondola(M,(0,0,0),0.,p,'gyel',hang=4.),M.build(),local((0,0),0))[2])(Mesh('cab'))
    def pyl(U): U.e1=lambda x,y:3.; U.line_pts=lambda **k:(np.array([[0,0,0],[1.,0,0]]),0.); M=Mesh('py'); U.pylon4(M,(0,30.)); M.build(); return local((0,0),0)
    def bd(col,door,trim='trim'): # 산비켄 창고 한 채: 폭 13, 길이 16, 앞(물 쪽) 박공이 웹의 +z. 창살은 게임에서 보이게 굵게
        g={}; src=open(kit.__file__.replace('kit.py','sjobod_lm.py')).read().replace('(.07,.03,hh)','(.16,.04,hh)').replace('(ww,.03,.045)','(ww,.04,.12)').replace('for k in(1,2)]','for k in(1.5,)]'); exec(compile(src,'sjobod_lm','exec'),g); g['sjo_mats'](); O.setdefault('lon',5.3215); O.update(lon=5.3215,lat=60.406,KX=1.,KY=1.)
        M=Mesh('bod'); g['bod'](M,0,0,13.,16.,math.pi/2,9.6,5.4,col,door,z0=0.,lit=.3,r=np.random.default_rng(len(col+door)),trim=trim,arks=False); M.build(); return local((0,0),0)
    J.update(mast=lambda:ul(top),station=lambda:ul(top),rest=lambda:ul(top),cabyel=lambda:ul(cab('gyel')),cabred=lambda:ul(cab('gred')),pylon=lambda:ul(pyl),bodred=lambda:bd('sr','dgreen'),bodwhite=lambda:bd('sw','dblue','dgrey'),bodochre=lambda:bd('so','dred'))
    for nm in [a for a in sys.argv[1:] if a in J]:
        fr=J[nm](); D=gather(fr)
        if nm=='brick': D={k:(lambda m:(p[m],c[m]))(p[:,:,0].mean(1)>86) for k,(p,c) in D.items()}
        if nm in('mast','station','rest'):
            def part(p): c=p.mean(1); m=np.where(c[:,1]>24,2,np.where((np.hypot(c[:,0],c[:,1])>7)&(c[:,0]<-4.8),1,0)); return m==('mast','station','rest').index(nm)
            D={k:(p[part(p)],c[part(p)]) for k,(p,c) in D.items()}
        n0=sum(len(p) for p,_ in D.values()); R=ao({k:v for k,v in D.items() if len(v[0])}); a=write(nm,R,1); b=write(nm,R,0); P=np.concatenate([p.reshape(-1,3) for p,_,_ in R.values()]); print('GLB',nm,'면',n0,'→ 세모',a[0],'크기MB',round(a[1]/1e6,2),round(b[1]/1e6,2),'범위',P.min(0).round(1),P.max(0).round(1),{k:len(v[0]) for k,v in R.items()},flush=True)
