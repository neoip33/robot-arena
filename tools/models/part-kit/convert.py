# 부품 변환기: 디자인 3D(GLB/.blend) 1개 -> 게임용 부품 한 벌. 무료 Blender(bpy)만 사용, 유료 생성 호출 없음.
#   python convert.py 규격.json [결과 폴더]        (규격 쓰는 법: README.md)
# 하는 일: 좌표 맞춤 -> 움직이는 부분·장갑판별 노드 -> 면 수 줄이기 -> 그림 한 장으로 굽기 -> 파손 조각 -> 카드 그림
# 이어서 finish.mjs가 사실풍/만화풍 GLB를 만들고 압축한다(convert.py가 끝에 직접 부름).
import bpy, bmesh, time, sys, os, json, math, re, subprocess, shutil, tempfile, random
import numpy as np
from mathutils import Matrix, Vector
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
# glTF(앞 +x, 위 +y, 바깥 +z) <-> Blender(위 +z)
def g2b(v): return Vector((v[0], -v[2], v[1]))
def b2g(v): return [round(float(v[0]), 4), round(float(v[2]), 4), round(float(-v[1]), 4)]
NODE_RE = re.compile(r'^(armor_|barrel|recoil|blade|spin|missile|shield|turret|arm_|cap_|yaw_|hip_|knee_|ankle_|track_|thruster)')
base_name = lambda n: re.sub(r'\.\d{3}$', '', n)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    return s

def load(path):
    if '.py:' in path:                       # 디자인 팀 코드에서 바로: '경로/파일.py:함수' (함수는 kit.Part를 돌려줌)
        import importlib.util
        f, fn = path.rsplit(':', 1); sys.path.insert(0, os.path.dirname(f))
        sp = importlib.util.spec_from_file_location('design_src', f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
        (m.PARTS[fn] if fn in getattr(m, 'PARTS', {}) else getattr(m, fn))().build()
        return [o for o in bpy.context.scene.objects if o.type == 'MESH']
    if path.endswith('.blend'):
        bpy.ops.wm.open_mainfile(filepath=path)
        bpy.context.scene.render.engine = 'CYCLES'
    else:
        bpy.ops.import_scene.gltf(filepath=path)
    return [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.hide_render]

def select(objs, active=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = active or objs[0]

def group_of(o, names):
    p = o
    while p:
        n = base_name(p.name)
        if n in names or NODE_RE.match(n): return n, p
        p = p.parent
    return 'base', None

def bake_groups(meshes, spec, M):
    """메시를 노드(그룹)별로 하나로 합친다. 모디파이어·변환 적용, 원점은 축(pivot)."""
    names = set(spec.get('nodes', {}))
    dg = bpy.context.evaluated_depsgraph_get()
    groups = {}; up = {}
    for o in meshes:
        g, owner = group_of(o, names); q = owner
        while q is not None:                     # 관절 부모: hip_L > knee_L > ankle_L, 장갑판은 붙은 관절의 자식. 메시가 없는 관절도 축을 남긴다
            c = base_name(q.name); pg, po = group_of(q.parent, names) if q.parent else ('base', None)
            up[c] = {'parent': pg, 'pivot': M @ q.matrix_world.translation}; q = po
        # 자른 뒤에 넣는 조각(segs)이 있으면 base만 자른다
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
        mw = M @ o.matrix_world
        me.transform(mw)
        if mw.determinant() < 0: me.flip_normals()
        n = bpy.data.objects.new('src_' + g, me)
        for i, s in enumerate(o.material_slots):
            if i < len(me.materials) and s.material: me.materials[i] = s.material
        glass = {i for i, m in enumerate(me.materials) if m and m.name in spec.get('drop', ['clear'])}
        if glass:                              # 투명 유리는 그림 한 장 재질로 못 만드니 빼고, 안의 약액이 바로 보이게 한다
            bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in glass], context='FACES'); bm.to_mesh(me); bm.free()
        # 결합이 되도록 UV 이름을 통일
        if me.uv_layers: me.uv_layers[0].name = 'src'
        else: me.uv_layers.new(name='src')
        while len(me.uv_layers) > 1: me.uv_layers.remove(me.uv_layers[-1])
        bpy.context.scene.collection.objects.link(n)
        e = groups.setdefault(g, {'objs': [], 'pivot': None})
        e['objs'].append(n)
        if owner is not None and e['pivot'] is None: e['pivot'] = M @ owner.matrix_world.translation
    for o in list(bpy.context.scene.objects):
        if not o.name.startswith('src_'): bpy.data.objects.remove(o, do_unlink=True)
    out = {}
    for g, e in groups.items():
        select(e['objs'])
        if len(e['objs']) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        o.name = 'hi_' + g
        out[g] = o
        e['pivot'] = e['pivot'] or Vector((0, 0, 0))
    piv = {g: groups[g]['pivot'] for g in groups}
    for g, u in up.items(): piv.setdefault(g, u['pivot'])
    return out, piv, {g: u['parent'] for g, u in up.items()}

def split_tracks(hi, piv, par):
    """궤도 띠(track_L, track_R)를 앞·가운데·뒤 track_L_0/1/2로 나눈다. 완파 때 한쪽 띠가 끊겨 흩어지게 하려는 것."""
    for g in [g for g in hi if re.fullmatch(r'track_[FBMR]?[LR]', g)]:
        o = hi.pop(g); P = np.array([v.co for v in o.data.vertices]); a, b = P[:, 0].min(), P[:, 0].max()
        bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); lab = [0] * len(bm.faces); seen = set()
        for f in bm.faces:                       # 마디(이어진 조각)를 자르지 않고 통째로 한쪽에 넣는다
            if f.index in seen: continue
            isl = [f]; seen.add(f.index)
            for q in isl:
                for e in q.edges:
                    for l in e.link_faces:
                        if l.index not in seen: seen.add(l.index); isl.append(l)
            x = np.mean([v.co[0] for q in isl for v in q.verts]); k = 2 - min(2, int((x - a) / (b - a) * 3))
            for q in isl: lab[q.index] = k
        for k in range(3):
            c = bm.copy(); c.faces.ensure_lookup_table(); bmesh.ops.delete(c, geom=[f for f in c.faces if lab[f.index] != k], context='FACES')
            me = o.data.copy(); c.to_mesh(me); n = f'{g}_{k}'; ob = bpy.data.objects.new('hi_' + n, me); bpy.context.scene.collection.objects.link(ob)
            Q = np.array([v.co for v in c.verts]); c.free(); hi[n] = ob; piv[n] = Vector(((Q.min(0) + Q.max(0)) / 2).tolist()); par[n] = par.get(g, 'base')
        bm.free(); par.pop(g, None); piv.pop(g, None); bpy.data.objects.remove(o, do_unlink=True)

def cut_segments(hi, piv, segs):
    """한 덩어리 모델에서 상자 범위(glTF 좌표)로 움직이는 부분을 떼어 낸다."""
    for s in segs:
        o = hi['base']; bm = bmesh.new(); bm.from_mesh(o.data)
        rng = {'x': s['when'].get('x'), 'y': s['when'].get('y'), 'z': s['when'].get('z')}
        def inside(f):
            c = b2g(f.calc_center_median())
            return all(r is None or r[0] <= c[i] < r[1] for i, r in enumerate((rng['x'], rng['y'], rng['z'])))
        pick = [f for f in bm.faces if inside(f)]
        if not pick: raise SystemExit(f"자르기 실패: {s['name']} 범위에 면이 없음")
        keep = set(pick)
        a = bm.copy(); a.faces.ensure_lookup_table()
        idx = {f.index for f in keep}
        bmesh.ops.delete(bm, geom=pick, context='FACES')
        bmesh.ops.delete(a, geom=[f for f in a.faces if f.index not in idx], context='FACES')
        me = o.data.copy(); a.to_mesh(me); a.free(); bm.to_mesh(o.data); bm.free()
        n = bpy.data.objects.new('hi_' + s['name'], me); bpy.context.scene.collection.objects.link(n)
        hi[s['name']] = n; piv[s['name']] = g2b(s['pivot'])

tris = lambda o: sum(len(p.vertices) - 2 for p in o.data.polygons)

def cull(o, spec):
    """밖에서 절대 안 보이는 속면과, 그림으로 구우면 충분한 자잘한 조각(볼트·경고 줄)을 형태에서 뺀다."""
    from mathutils.bvhtree import BVHTree
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table()
    small = spec.get('small', 0.034); seen = set(); drop = []
    for f in bm.faces:
        if f.index in seen: continue
        isl = [f]; seen.add(f.index)
        for q in isl:
            for e in q.edges:
                for l in e.link_faces:
                    if l.index not in seen: seen.add(l.index); isl.append(l)
        P = np.array([v.co for q in isl for v in q.verts]); d = np.sort(P.max(0) - P.min(0))
        if np.linalg.norm(d) < small or (d[0] < .0035 and np.linalg.norm(d) < .2): drop += isl      # 볼트 / 얇은 스티커
    if len(drop) < len(bm.faces): bmesh.ops.delete(bm, geom=drop, context='FACES')
    n1 = len(bm.faces); bvh = BVHTree.FromBMesh(bm); k = 26; g = math.pi * (3 - 5 ** .5)
    D = [Vector((math.cos(i * g) * math.sqrt(1 - z * z), math.sin(i * g) * math.sqrt(1 - z * z), z)) for i in range(k) for z in [1 - 2 * (i + .5) / k]]
    hid = []
    for f in bm.faces:
        n = f.normal; c = f.calc_center_median() + n * 2e-4; vis = False
        pts = [c]
        if f.calc_area() > 1e-4:                 # 큰 면은 가운데가 해치·겹판에 가려도 가장자리가 보일 수 있어 여러 곳을 잰다
            V_ = [v.co + n * 2e-4 for v in f.verts]; E_ = [(V_[i] + V_[i - 1]) / 2 for i in range(len(V_))]
            pts += [c.lerp(q, k) for k in ((.85, .97, .6, .3) if f.calc_area() > 8e-4 else (.85,)) for q in V_ + E_]
            if f.calc_area() > .002:             # 타일 틈으로만 보이는 넓은 바탕판: 넓이에 맞춰 아무 데나 많이 찍어 본다
                T_ = [(V_[0], V_[i], V_[i + 1]) for i in range(1, len(V_) - 1)]; w_ = [((b - a).cross(c_ - a)).length for a, b, c_ in T_]; rq = random.Random(7)
                for a, b, c_ in rq.choices(T_, w_, k=min(400, 30 + int(f.calc_area() * 4000))):
                    u, v_ = rq.random() ** .5, rq.random(); pts.append(a * (1 - u) + b * (u * (1 - v_)) + c_ * (u * v_))
        for p in pts:
            for d in D:
                if d.dot(n) > .05 and bvh.ray_cast(p, d)[0] is None: vis = True; break
            if vis: break
        if not vis: hid.append(f)
    if len(hid) < len(bm.faces): bmesh.ops.delete(bm, geom=hid, context='FACES')
    bm.to_mesh(o.data); bm.free()

def islands(bm):
    seen = set()
    for f in bm.faces:
        if f.index in seen: continue
        isl = [f]; seen.add(f.index)
        for q in isl:
            for e in q.edges:
                for l in e.link_faces:
                    if l.index not in seen: seen.add(l.index); isl.append(l)
        yield isl

def fix_flipped(o):
    """안팎이 뒤집힌 닫힌 조각(칼날 등)을 바로잡는다. 뒤집힌 채로 두면 속면 빼기에서 지워지고 게임에서도 안 보인다."""
    bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bad = []
    for isl in islands(bm):
        if len(isl) < 4 or any(len(e.link_faces) != 2 for q in isl for e in q.edges): continue
        c = isl[0].verts[0].co; vol = 0.0
        for q in isl:
            v = [x.co - c for x in q.verts]
            for i in range(1, len(v) - 1): vol += v[0].dot(v[i].cross(v[i + 1]))
        if vol < -1e-12: bad += isl
    if bad: bmesh.ops.reverse_faces(bm, faces=bad); bm.to_mesh(o.data); o.data.update()
    bm.free(); return len(bad)

def missing(hi, low, tol=.022, n=9000, thr=.02):
    """원본에서 밖으로 보이는 겉면 가운데 게임용 형태에 없는 비율(노드별). 판이나 칼날이 통째로 빠지면 여기서 걸린다."""
    from mathutils.bvhtree import BVHTree
    out = {}; rnd = random.Random(1)
    for g, o in hi.items():
        if not o.data.polygons: continue
        bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.triangulate(bm, faces=bm.faces); bm.faces.ensure_lookup_table()
        t = BVHTree.FromBMesh(bm); A = [f.calc_area() for f in bm.faces]; l = bmesh.new(); l.from_mesh(low[g].data); tl = BVHTree.FromBMesh(l); vis = mis = 0
        for f in rnd.choices(bm.faces[:], A, k=n):
            a, b = rnd.random() ** .5, rnd.random(); v = [x.co for x in f.verts]; p = v[0] * (1 - a) + v[1] * (a * (1 - b)) + v[2] * (a * b)
            d = Vector([rnd.gauss(0, 1) for _ in range(3)]).normalized()
            if t.ray_cast(p + d * 3e-4, d)[0] is not None: continue
            vis += 1; h = tl.find_nearest(p); mis += h[0] is None or h[3] > tol
        bm.free(); l.free()
        if vis > 50 and mis / vis > thr: out[g] = round(mis / vis, 3)
    return out

m_ratio_full = lambda want, full: want >= full

def make_low(hi, budget, spec):
    keep = re.compile(spec.get('keep', r'^$'))   # keep: 면을 줄이면 망가지는 노드(고리 그물 등)는 그대로 둔다
    fixed = sum(tris(o) for g, o in hi.items() if keep.match(g)); budget = max(budget - fixed, budget * .4)
    total = sum(tris(o) for g, o in hi.items() if not keep.match(g)); low = {}; dec = total > budget * 1.02
    for g, o in hi.items():
        l = o.copy(); l.data = o.data.copy(); l.name = 'lo_' + g; bpy.context.scene.collection.objects.link(l); low[g] = l
        if dec and not keep.match(g) and spec.get('cull', total > budget * 1.6): cull(l, spec)
    total = sum(tris(o) for g, o in low.items() if not keep.match(g)); print('속면 뺀 뒤', total)
    flat = set(low) - {g for g in low if keep.match(g)}
    for g, l in low.items():
        bm = bmesh.new(); bm.from_mesh(l.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)
        bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-5)
        if dec and g in flat and spec.get('flatten', True):   # 같은 평면의 면부터 합친다: 각진 판은 모양이 그대로이고, 뒤의 줄이기가 판을 덜 누른다
            bmesh.ops.dissolve_limit(bm, angle_limit=math.radians(4), verts=bm.verts, edges=bm.edges, use_dissolve_boundaries=False)
            bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
        bm.to_mesh(l.data); bm.free()
    total = sum(tris(o) for g, o in low.items() if g in flat); print('평면 합친 뒤', total)
    # 궤도 마디는 작고 많아 면을 많이 먹지만 눈에 덜 띈다: 덜 배정하고, 남는 몫을 장갑판과 몸체에 준다
    W_ = {g: tris(low[g]) * (spec.get('track_weight', .6) if g.startswith('track_') else 1) for g in flat}; ws = sum(W_.values()) or 1
    for g, l in low.items():
        if total > budget and not keep.match(g) and g in flat:
            full = tris(l); want = max(min(full, 300), W_[g] * budget / ws); src = l.data.copy()     # 작은 조각(장갑판)은 덜 줄인다
            for k in range(4):                   # 줄인 뒤 겉면이 눌린 판은 면을 돌려준다(최대 3번, 1.6배씩)
                select([l]); m = l.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, want / max(1, full)); m.use_collapse_triangulate = True
                bpy.ops.object.modifier_apply(modifier='d')
                if g.startswith('track_') or m_ratio_full(want, full) or k == 3 or not missing({g: hi[g]}, {g: l}, .006, 2500, .035): break
                want *= 1.6; old = l.data; l.data = src.copy(); bpy.data.meshes.remove(old)
            bpy.data.meshes.remove(src)
    return low, dec

def unwrap(low):
    objs = list(low.values())
    for o in objs:
        uv = o.data.uv_layers.new(name='atlas'); o.data.uv_layers.active = uv; uv.active_render = True
    select(objs)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    # 여백은 '그림 한 변의 비율'로 고정한다. 기본(SCALED)은 조각이 수천 개면 여백이 그림의 90% 넘게 차지해 판이 흐려지고 이웃 색이 번졌다.
    bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=0.0016, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    # 오른쪽 위 구석은 파손 단면용 어두운 쇠 자리로 비워 둔다
    for o in objs:
        a = np.empty(len(o.data.loops) * 2, np.float32); L = o.data.uv_layers['atlas'].data
        L.foreach_get('uv', a); L.foreach_set('uv', a * 0.985)

def shade(o, deg):
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    if 'custom_normal' in o.data.attributes:
        select([o]); bpy.ops.mesh.customdata_custom_splitnormals_clear()
    o.data.set_sharp_from_angle(angle=math.radians(deg))
    if len(o.data.polygons):                     # 게임의 만화풍 재질은 노멀맵을 안 쓴다: 넓은 면 쪽으로 법선을 맞춰 모서리 음영이 판 위로 번지지 않게
        select([o]); m = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); m.mode = 'FACE_AREA'; m.weight = 100; m.keep_sharp = True; bpy.ops.object.modifier_apply(modifier='wn')

CH = ['base', 'rough', 'metal', 'emit', 'mask']
def prep_material(m, spec, target):
    """재질마다 채널별로 갈아 끼울 Emission을 만들어 둔다."""
    m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links
    if '_kit' in m: return
    m['_kit'] = 1
    out = next((n for n in N if n.type == 'OUTPUT_MATERIAL' and n.is_active_output), None) or N.new('ShaderNodeOutputMaterial')
    p = next((n for n in N if n.type == 'BSDF_PRINCIPLED'), None)
    if p is None:
        p = N.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = m.diffuse_color
        L.new(p.outputs[0], out.inputs[0])
    uvn = N.new('ShaderNodeUVMap'); uvn.uv_map = 'src'
    for t in [n for n in N if n.type == 'TEX_IMAGE' and not n.inputs['Vector'].is_linked]: L.new(uvn.outputs[0], t.inputs['Vector'])
    for t in [n for n in N if n.type == 'NORMAL_MAP']: t.uv_map = 'src'
    paint = bool(re.search(spec.get('paint', r'paint|칠'), m.name, re.I)) and not re.search(r'decal|amber|glow', m.name, re.I)
    def emis(name, sock=None, val=None, color=None):
        e = N.new('ShaderNodeEmission'); e.name = 'K_' + name
        if sock is not None:
            if sock.is_linked: L.new(sock.links[0].from_socket, e.inputs['Color'])
            else:
                v = sock.default_value; e.inputs['Color'].default_value = tuple(v) if hasattr(v, '__len__') else (v, v, v, 1)
        if val is not None: e.inputs['Color'].default_value = (val, val, val, 1)
        return e
    emis('base', p.inputs['Base Color']); emis('rough', p.inputs['Roughness']); emis('metal', p.inputs['Metallic'])
    e = emis('emit', p.inputs['Emission Color']); e.inputs['Strength'].default_value = min(1.0, p.inputs['Emission Strength'].default_value)
    k = emis('mask', val=1.0 if paint else 0.0)
    if spec.get('mask_image') and m.name not in spec.get('mask_skip', []) and any(n.type == 'TEX_IMAGE' for n in N) and not re.search('armor', m.name):
        im = bpy.data.images.load(spec['mask_image'], check_existing=True); im.colorspace_settings.name = 'Non-Color'
        t = N.new('ShaderNodeTexImage'); t.image = im; L.new(uvn.outputs[0], t.inputs['Vector']); L.new(t.outputs[0], k.inputs['Color'])
    m['_surf'] = p.name
    t = N.new('ShaderNodeTexImage'); t.name = 'K_target'; t.image = target; N.active = t

def set_channel(mats, ch, target):
    for m in mats:
        N, L = m.node_tree.nodes, m.node_tree.links
        out = next(n for n in N if n.type == 'OUTPUT_MATERIAL' and n.is_active_output)
        L.new(N['K_' + ch].outputs[0] if ch in CH else N['K_mask'].outputs[0] if ch == 'ao' else N[m['_surf']].outputs[0], out.inputs[0])
        N['K_target'].image = target; N.active = N['K_target']

def bake(hi, low, dec, spec, size, tmp):
    sc = bpy.context.scene
    mats = {m for o in hi.values() for m in o.data.materials if m}
    for o in list(hi.values()) + list(low.values()):
        if not o.data.materials: o.data.materials.append(bpy.data.materials.new('metal'))
        for i, m in enumerate(o.data.materials):
            if m is None: o.data.materials[i] = bpy.data.materials.get('metal') or bpy.data.materials.new('metal')
        mats |= set(o.data.materials)
    dummy = bpy.data.images.new('t', size, size)
    for m in mats: prep_material(m, spec, dummy)
    tm = bpy.data.materials.new('part'); tm.use_nodes = True
    tt = tm.node_tree.nodes.new('ShaderNodeTexImage'); tm.node_tree.nodes.active = tt
    if dec:
        for o in low.values(): o.data.materials.clear(); o.data.materials.append(tm)
    diag = max(max(o.dimensions) for o in hi.values()); ext = spec.get('cage', 0.006 * diag)
    b = sc.render.bake; b.margin = 6; b.margin_type = 'EXTEND'; b.use_clear = False
    res = {}
    # 조각끼리 서로 비치지 않게 멀리 떼어 놓고 채널마다 한 번에 굽는다(노드 수만큼 굽지 않음). 그늘은 두 번:
    # 몸체·관절은 제자리에서 함께(이웃 그늘 포함), 떼어지는 판은 떨어뜨려서(떨어진 뒤 어색하지 않게 자기 그늘만).
    names = list(low); arm = [g for g in names if g.startswith('armor_')]; rest = [g for g in names if g not in arm]
    def joined(src, gs, spread, tag):
        cp = []
        for g in gs:
            c = src[g].copy(); c.data = src[g].data.copy(); sc.collection.objects.link(c); c.location = c.location + Vector((0, 0, 4.0 * names.index(g) if spread else 0)); cp.append(c)
        select(cp)
        if len(cp) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = tag; return o
    for o in list(hi.values()) + list(low.values()): o.hide_render = True
    sets = {'far': (names, True), 'near': (rest, False), 'arm': (arm, True)}
    def run(ch, img, key):
        gs, spread = sets[key]
        l = joined(low, gs, spread, 'bake_lo'); h = joined(hi, gs, spread, 'bake_hi') if dec else None
        typ = {'normal': 'NORMAL', 'ao': 'AO'}.get(ch, 'EMIT')
        for o in (l, h):
            if o: o.hide_render = False
        l.hide_render = False
        if dec:
            select([h, l], l); bpy.ops.object.bake(type=typ, use_selected_to_active=True, cage_extrusion=ext, max_ray_distance=ext * 2.5, margin=6, use_clear=False)
        else:
            select([l]); bpy.ops.object.bake(type=typ, margin=6, use_clear=False)
        for o in (l, h):
            if o: bpy.data.objects.remove(o, do_unlink=True)
    for ch in CH + ['normal', 'ao']:
        t0 = time.time()
        img = bpy.data.images.new(ch, size, size, float_buffer=False, alpha=True); img.colorspace_settings.name = 'sRGB' if ch in ('base', 'emit') else 'Non-Color'
        img.generated_color = (0.5, 0.5, 1, 1) if ch == 'normal' else (1, 1, 1, 1) if ch == 'ao' else (0, 0, 0, 1)
        set_channel(mats, 'mask' if ch == 'ao' else ch, img); tt.image = img   # 그늘은 재질이 필요 없으므로 가벼운 재질로(결과 같음, 훨씬 빠름)
        sc.cycles.samples = {'ao': 16, 'base': 4, 'normal': 3, 'emit': 2, 'mask': 2}.get(ch, 2)
        for key in (['near'] + (['arm'] if arm else []) if ch == 'ao' else ['far']): run(ch, img, key)
        print('채널', ch, time.strftime('%X'), flush=True); f = f'{tmp}/{ch}.png'; img.filepath_raw = f; img.file_format = 'PNG'; img.save()
        res[ch] = np.asarray(Image.open(f).convert('RGB')).astype(np.float32) / 255
    for o in low.values(): o.data.materials.clear(); o.data.materials.append(tm)
    for o in low.values():
        o.hide_render = False
        o.data.polygons.foreach_set('material_index', [0] * len(o.data.polygons))
    return res

def textures(r, tmp, out, name, spec, size):
    lerp = lambda a, b, t: a + (b - a) * t
    ao = r['ao'].mean(-1, keepdims=True); rough = r['rough'][..., :1]; metal = r['metal'][..., :1]
    mask = r['mask'][..., :1] * np.clip((0.75 - metal) / 0.25, 0, 1)
    base = r['base']
    t = base.copy(); l = t.mean(-1, keepdims=True); t = lerp(t, l, 0.4 * mask)         # 만화풍: 남색 채도 40% 낮춤(STANDARD 6장)
    # 만화풍은 3단 명암이라 닳음·때 무늬가 검은 얼룩, 회색 얼룩으로 튄다. 칠한 판은 대표 칠 색 쪽으로 눌러 깨끗하게(사실풍은 그대로).
    raw = r['mask'][..., :1]; on = mask[..., 0] > .9
    if on.any():                                 # 색은 기준 남색(팀 색 셰이더가 알아보는 색), 밝기는 이 부품 칠의 가운데값
        navy = np.array([.19, .24, .345]); w3 = np.array([.3, .59, .11]); t = lerp(t, navy * float(np.median(t[on] @ w3)) / float(navy @ w3), spec.get('toon_clean', .65) * raw)
    if spec.get('toon_gain'):                    # 전투 화면은 그림 색을 약 1.8배 밝혀 그린다. 칠이 없는 맨쇠 부품이 허옇게 뜨면 1보다 작게. 청동·구리처럼 색이 있는 곳은 덜 어둡게
        sat = (base.max(-1, keepdims=True) - base.min(-1, keepdims=True)) / (base.max(-1, keepdims=True) + 1e-4); t = t * lerp(spec['toon_gain'], 1, np.clip(sat * 1.6 - .3, 0, 1))
    mx, mn = base.max(-1), base.min(-1)
    amber = (base[..., 0] > base[..., 2] * 1.8) & (base[..., 0] > 0.3) & (mx - mn > 0.15)
    t[amber] = np.clip(t[amber] * [1.5, 1.25, 0.8], 0, 1)
    t = t * lerp(1, ao, 0.55); base = base * lerp(1, ao, 0.2)
    k = int(size * 0.985) + 4                                                            # 파손 단면용 어두운 쇠
    for a, v in ((base, (.09, .085, .085)), (t, (.10, .095, .095)), (rough, (.8,)), (metal, (.5,)), (r['emit'], (0, 0, 0)), (mask, (0,)), (ao, (1,)), (r['normal'], (.5, .5, 1))): a[:size - k, k:] = v
    S = lambda a, f, m='RGB': Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8), m).save(f)
    S(base, f'{tmp}/T_base.png'); S(t, f'{tmp}/T_toon.png'); S(np.concatenate([ao, rough, metal], -1), f'{tmp}/T_orm.png')
    S(r['normal'], f'{tmp}/T_normal.png'); S(r['emit'], f'{tmp}/T_emit.png')
    os.makedirs(f'{out}/masks', exist_ok=True); S(mask[..., 0], f'{out}/masks/{name}-paint.png', 'L')
    return {'paint': round(float(mask.mean()), 3), 'emit': round(float((r['emit'].max(-1) > .05).mean()), 4)}

def set_parents(low, piv, par):
    """관절 계층을 만든다. 게임은 hip/knee/ankle 노드를 돌리면 아래쪽과 장갑판이 따라온다."""
    need = set(low) | {p for g in low for p in chain(g, par)}
    for g in need - set(low):
        if g == 'base': continue
        o = bpy.data.objects.new(g, None); bpy.context.scene.collection.objects.link(o); o.location = piv[g]; low[g] = o
    bpy.context.view_layer.update()
    for g, o in low.items():
        p = par.get(g, 'base')
        if g != 'base' and p != 'base' and p in low: o.parent = low[p]; o.location = piv[g] - piv[p]

def chain(g, par):
    out = []
    while g in par and par[g] not in out and par[g] != 'base': g = par[g]; out.append(g)
    return out

def set_pivots(low, piv):
    for g, o in low.items():
        p = piv.get(g) or Vector((0, 0, 0)); o.data.transform(Matrix.Translation(-p)); o.matrix_world = Matrix.Translation(p); 
        for d in (bpy.data.objects, bpy.data.meshes):
            if g in d and d[g] not in (o, o.data): d[g].name = 'old_' + g
        o.name = o.data.name = g

def make_debris(low, piv, spec, body):
    """몸체는 조각 몇 개로 쪼개고(단면을 막음), 장갑판·움직이는 부분은 통째로 떨어진다."""
    rnd = random.Random(spec['name']); res = []
    o = low[body].copy(); o.data = low[body].data.copy(); bpy.context.scene.collection.objects.link(o)   # 조각은 잠깐 보이므로 면 수를 절반으로
    select([o]); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = .5; bpy.ops.object.modifier_apply(modifier='d'); n = spec.get('chunks', 5)
    P = np.array([v.co for v in o.data.vertices]); lo, hi_ = P.min(0), P.max(0)
    # 멀리 떨어진 씨앗 고르기
    S = [P[rnd.randrange(len(P))]]
    while len(S) < n:
        d = np.min([((P - s) ** 2).sum(1) for s in S], 0); S.append(P[int(d.argmax())])
    S = [Vector(((P[np.argmin([((P - s) ** 2).sum(1) for s in S], 0) == i]).mean(0)).tolist()) for i in range(n)]
    for i, a in enumerate(S):
        bm = bmesh.new(); bm.from_mesh(o.data); uvl = bm.loops.layers.uv['atlas']
        for j, b in enumerate(S):
            if i == j: continue
            geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
            r = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-5, plane_co=(a + b) / 2, plane_no=(b - a), clear_outer=True)
            ed = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge) and e.is_boundary]
            if ed:
                for f in bmesh.ops.triangle_fill(bm, use_beauty=True, use_dissolve=True, edges=ed)['geom']:
                    if isinstance(f, bmesh.types.BMFace):
                        if f.normal.dot(b - a) < 0: f.normal_flip()
                        f.smooth = False
                        for lp in f.loops: lp[uvl].uv = (.993, .993)
        if not bm.faces: bm.free(); continue
        bmesh.ops.triangulate(bm, faces=bm.faces)
        c = sum((v.co for v in bm.verts), Vector()) / len(bm.verts); bmesh.ops.translate(bm, verts=bm.verts, vec=-c)
        me = bpy.data.meshes.new(f'debris_{i}'); bm.to_mesh(me); bm.free(); me.materials.append(o.data.materials[0])
        d = bpy.data.objects.new(f'debris_{i}', me); bpy.context.scene.collection.objects.link(d); d.location = c
        d.data.set_sharp_from_angle(angle=math.radians(40)); res.append(d)
    bpy.data.objects.remove(o, do_unlink=True)
    return res

def export(objs, f):
    for o in [o for o in objs if o.type == 'MESH']:
        for u in [u for u in o.data.uv_layers if u.name != 'atlas']: o.data.uv_layers.remove(u)
    select(objs)
    bpy.ops.export_scene.gltf(filepath=f, use_selection=True, export_format='GLB', export_yup=True, export_apply=True, export_normals=True, export_tangents=False, export_materials='EXPORT', export_animations=False)

def card(glbs, f, size=640, cam=(1.0, .55, 1.15), samples=24, bg=None, fov=28):
    """조립 카드용 그림: 앞·위·바깥 3/4 시점, 투명 배경. glbs=[(파일, 4x4 행렬 또는 None)]"""
    s = reset(); allo = []
    for g, mat in glbs:
        before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=g)
        for o in set(bpy.data.objects) - before:
            if o.parent is None and mat is not None: o.matrix_world = mat @ o.matrix_world
            if o.type == 'MESH': allo.append(o)
    bpy.context.view_layer.update()
    P = np.concatenate([np.array([o.matrix_world @ Vector(c) for c in o.bound_box]) for o in allo])
    d = g2b(cam).normalized(); q = (d).to_track_quat('Z', 'Y'); R = q.to_matrix()
    c = Vector(((P.min(0) + P.max(0)) / 2).tolist())
    V = np.concatenate([np.array([o.matrix_world @ v.co for v in o.data.vertices]) for o in allo]); L = (V - np.array(c)) @ np.array(R)
    c = c + R @ Vector((*((L[:, :2].min(0) + L[:, :2].max(0)) / 2).tolist(), 0)); L[:, :2] -= (L[:, :2].min(0) + L[:, :2].max(0)) / 2
    t = math.tan(math.radians(fov) / 2); dist = float((np.abs(L[:, :2]).max(1) / t / .93 + L[:, 2]).max())
    cd = bpy.data.cameras.new('c'); cd.angle = math.radians(fov); co = bpy.data.objects.new('c', cd); s.collection.objects.link(co); co.matrix_world = Matrix.Translation(c + d * dist) @ R.to_4x4(); s.camera = co
    k = float(np.abs(L[:, :2]).max())
    for dr, e, sz, col in (((-.6, 1, .5), 60, 1.5, (1, .97, .92)), ((1, .25, 1.4), 22, 2.5, (.8, .88, 1)), ((-1, .6, -1.2), 60, 1.2, (.55, .8, 1))):
        ld = bpy.data.lights.new('l', 'AREA'); ld.energy = e * k * k * 2.6; ld.size = sz * k; ld.color = col
        rt = R @ Vector((dr[0], dr[1], dr[2])); lo = bpy.data.objects.new('l', ld); s.collection.objects.link(lo)
        lo.matrix_world = Matrix.Translation(c + rt * k * 3) @ rt.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .6, .75, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    s.render.resolution_x = s.render.resolution_y = size; s.render.film_transparent = True; s.cycles.samples = samples; s.cycles.use_denoising = True
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .6
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.filepath = os.path.abspath(f); bpy.ops.render.render(write_still=True)

def table_row(spec):
    f = os.environ.get('PARTS_TABLE', '/mnt/project-files/design/parts-spec-v2/parts-v2.json')
    if not os.path.exists(f): return None
    part = {'head': '머리', 'legs': '하체', 'body': '바디'}.get(spec['kind'])
    return next((p for p in json.load(open(f)) if p.get('이름') == spec.get('title') and (part is None or p.get('부위') == part)), None)

def main():
    T0 = time.time(); lap = lambda n: print(f'[{time.time() - T0:.0f}s] {n}', flush=True)
    specf = os.path.abspath(sys.argv[1]); spec = json.load(open(specf)); out = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else 'out')
    rel = lambda p: p if os.path.isabs(p) else os.path.join(os.path.dirname(specf), p)
    name = spec['name']; os.makedirs(out, exist_ok=True); tmp = tempfile.mkdtemp(prefix='part-')
    if spec.get('mask_image'): spec['mask_image'] = rel(spec['mask_image'])
    reset(); meshes = load(rel(spec['source']))
    if not meshes: raise SystemExit('메시가 없음')
    tf = spec.get('transform', {}); s = tf.get('scale', 1); ry = math.radians(tf.get('rotY', 0)); mv = g2b(tf.get('move', [0, 0, 0]))
    M = Matrix.Translation(mv) @ Matrix.Rotation(ry, 4, 'Z') @ Matrix.Scale(s, 4)
    bpy.context.view_layer.update()
    hi, piv, par = bake_groups(meshes, spec, M); par.update(spec.get('parents', {}))
    if spec['kind'] == 'legs' and spec.get('split_tracks', True): split_tracks(hi, piv, par)
    cut_segments(hi, piv, spec.get('segs', []))
    flipped = sum(fix_flipped(o) for o in hi.values()) if spec.get('fix_flipped', True) else 0
    if flipped: print('뒤집힌 면 바로잡음', flipped)
    body = 'base' if 'base' in hi else max((g for g in hi if not g.startswith('armor_')), key=lambda g: tris(hi[g]))   # 방패처럼 몸체가 통째로 움직이는 부품
    for g, n in spec.get('nodes', {}).items():
        if n.get('pivot'): piv[g] = g2b(n['pivot'])
    src_tris = sum(tris(o) for o in hi.values())
    low, dec = make_low(hi, spec.get('tris', 14000), spec); size = spec.get('tex', 1024)
    lap('면 줄이기')
    for o in low.values(): shade(o, spec.get('crease', 40))
    lost = missing(hi, low); unwrap(low); lap('펼치기'); info = textures(bake(hi, low, dec, spec, size, tmp), tmp, out, name, spec, size)
    lap('굽기')
    for o in hi.values(): bpy.data.objects.remove(o, do_unlink=True)
    allv = np.concatenate([np.array([b2g(v.co) for v in o.data.vertices]) for o in low.values() if len(o.data.vertices)])
    lowt = {g: tris(o) for g, o in low.items()}
    # 총구: 적어 준 값이 없으면 가장 앞쪽 끝의 가운데
    sock = dict(spec.get('sockets', {}))
    if spec['kind'] == 'weapon' and 'muzzle' not in sock and spec.get('auto_muzzle', True):
        src = low.get('barrel') or low.get('recoil') or low[body]; q = np.array([b2g(v.co) for v in src.data.vertices]); q = q[q[:, 0] > q[:, 0].max() - .02]
        sock['muzzle'] = {'pos': [round(float(q[:, 0].max()), 3)] + [round(float(v), 3) for v in ((q.min(0) + q.max(0)) / 2)[1:]], 'dir': [1, 0, 0]}
    debris = make_debris(low, piv, spec, body); export(debris, f'{tmp}/debris.glb')
    dn = [{'name': d.name, 'pos': b2g(d.location)} for d in debris]
    for d in debris: bpy.data.objects.remove(d, do_unlink=True)
    set_pivots(low, piv); set_parents(low, piv, par); export(list(low.values()), f'{tmp}/geo.glb')
    main_sock = {'head': 'neck', 'legs': 'waist', 'body': 'waist'}.get(spec['kind'], 'mount')
    sock.setdefault(main_sock, {'pos': [0, 0, 0], 'dir': {'head': [0, -1, 0], 'body': [0, -1, 0], 'legs': [0, 1, 0]}.get(spec['kind'], [0, 0, -1])})
    game = lambda v: [round(-v[2], 4) + 0.0, v[1], v[0]]
    meta = {k: spec[k] for k in ('name', 'title', 'kind', 'class', 'star', 'design') if k in spec}
    meta.update(files={'real': name + '.glb', 'toon': name + '-toon.glb', 'debris': name + '-debris.glb', 'mask': f'masks/{name}-paint.png', 'card': f'cards/{name}.png'},
        frame='앞 +x, 위 +y, 바깥 +z, 단위 바디 폭 1, 원점 = 주 결합 자리', bounds=[[round(float(v), 3) for v in allv.min(0)], [round(float(v), 3) for v in allv.max(0)]],
        sockets=sock, sockets_game={k: {'p': game(v['pos']), 'n': game(v['dir'])} for k, v in sock.items() if 'dir' in v},
        nodes={g: {**spec.get('nodes', {}).get(g, {}), 'pivot': b2g(piv.get(g) or (0, 0, 0)), 'tris': lowt.get(g, 0), 'parent': par.get(g, 'base')} for g in low if not g.startswith('armor_') and g != 'base'},
        armor=[{'name': g, 'pivot': b2g(piv.get(g) or (0, 0, 0)), 'tris': lowt[g], 'parent': par.get(g, 'base')} for g in low if g.startswith('armor_')],
        debris=dn, tris=sum(lowt.values()), source_tris=src_tris, **info)
    # 자동 점검
    w = []; mn, mx = allv.min(0), allv.max(0)
    t = table_row(spec)
    if t:                                    # 기획 규격표(parts-v2.json)의 크기와 비교, 이름은 title로 찾음
        meta['star'] = t.get('등급'); meta['table'] = {k: t[k] for k in ('부위', '종류', '크기', '무게', '장갑_mm', '피탄면적') if k in t}
        for k, i in (('길이', 0), ('높이', 1), ('폭', 2)):
            a, b = mx[i] - mn[i], t.get('크기', {}).get(k)
            if b and abs(a / b - 1) > .08: w.append(f'{k} {a:.2f}, 규격 {b} ({(a / b - 1) * 100:+.0f}%)')
    if spec['kind'] == 'head' and abs(mn[1]) > .03: w.append(f'목 링 아랫면이 0이 아님: y {mn[1]:.3f}')
    if spec['kind'] == 'weapon' and mn[2] < -.03: w.append(f'결합면보다 안쪽으로 튀어나옴: z {mn[2]:.3f} (바디와 겹칠 수 있음)')
    if spec['kind'] == 'weapon' and spec.get('class') != '근접' and mx[0] - mn[0] > 1.35: w.append(f'길이 {mx[0]-mn[0]:.2f}: 이족 무기 최대 길이 1.3을 넘음(STANDARD 9장)')
    if spec['kind'] == 'legs':
        meta['ground_y'] = round(float(mn[1]), 3)
        ring = allv[np.hypot(allv[:, 0], allv[:, 2]) < .36][:, 1].max()     # 4족은 무릎이 링보다 높을 수 있어 가운데만 잰다
        if abs(ring) > .03: w.append(f'허리 링 윗면이 0이 아님: y {ring:.3f}')
        if not any(re.match('yaw_|hip_|track_', g) for g in low): w.append('관절(hip_/knee_/ankle_)도 궤도(track_)도 없음: 걷기·완파 연출을 못 씀')
    if spec['kind'] == 'body':
        if abs(mn[1]) > .03: w.append(f'허리 링 아랫면이 0이 아님: y {mn[1]:.3f}')
        for k in ('neck', 'side_a', 'side_b'):
            if k not in sock: w.append(f'결합 자리 {k}가 규격에 없음')
    lost = {g: v for g, v in lost.items() if not g.startswith('track_') or v > .25}      # 궤도 마디는 일부러 많이 줄인다
    if lost: w.append(f'원본 겉면이 빠진 곳이 있음: {lost}')
    if info['paint'] < .02: w.append('칠 영역이 거의 없음: 재질 이름(paint) 확인')
    r = subprocess.run(['node', f'{HERE}/finish.mjs', tmp, out, name], capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)
    meta['bytes'] = json.loads(r.stdout.strip().splitlines()[-1])
    if meta['bytes']['real'] > 1e6: w.append('게임용 파일이 1MB를 넘음')
    meta['warnings'] = w
    lap('압축'); os.makedirs(f'{out}/cards', exist_ok=True)
    card([(f'{tmp}/full.glb', None)], f'{out}/cards/{name}.png', cam=spec.get('card_cam', (1.0, .55, 1.15)))
    json.dump(meta, open(f'{out}/{name}.json', 'w'), ensure_ascii=False, indent=1)
    shutil.copy(f'{tmp}/full.glb', f'{out}/master/{name}.glb') if os.path.isdir(f'{out}/master') else None
    shutil.rmtree(tmp, ignore_errors=True)
    print('OK', name, 'tris', src_tris, '->', meta['tris'], meta['bytes'], info, w)

if __name__ == '__main__': main()
