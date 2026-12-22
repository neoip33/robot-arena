# 눈으로 확인: 게임용(압축) 파일을 풀어서 장갑판·움직이는 부분·파손 조각을 벌려 그린다.
#   python check.py 부품이름 결과폴더 그림.png
import sys, os, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import bpy, convert as C
name, out, png = sys.argv[1:4]; t = tempfile.mkdtemp()
subprocess.check_call(['node', f'{HERE}/unpack.mjs', f'{out}/{name}-toon.glb', f'{t}/a.glb', f'{out}/{name}-debris.glb', f'{t}/d.glb'])
C.reset(); bpy.ops.import_scene.gltf(filepath=f'{t}/a.glb'); mat = bpy.data.materials[0]
for o in list(bpy.data.objects):
    if o.name.startswith('base'): bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=f'{t}/d.glb')
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    if o.name.startswith('debris'): o.data.materials.clear(); o.data.materials.append(mat)
    o.location = o.location * 1.7
bpy.ops.export_scene.gltf(filepath=f'{t}/x.glb'); C.card([(f'{t}/x.glb', None)], png, size=560, samples=12)
