"""굽지 않은 빠른 확인: python raw.py 파일 부품,부품 → raw/부품.glb"""
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); os.environ['KIT']=H
import importlib,bpy
f,ids=sys.argv[1:3]; m=importlib.import_module(f); from ext import *; import pl
ids=list(m.PARTS) if ids=='all' else ids.split(',')
COL=dict(hot=(.62,.13,.015),toxic=(.2,.5,.04),frost=(.5,.7,.8),purp=(.2,.12,.55),paint=(.045,.068,.135),paint2=(.075,.11,.205),amber=(.62,.30,.035),metal=(.088,.092,.10),dark=(.03,.032,.037),steel=(.2,.205,.215),brass=(.215,.14,.066),copper=(.155,.07,.036),chrome=(.38,.385,.40),rubber=(.012,.012,.013),cyan=(.05,.5,.5),glass=(.02,.05,.06))
for i in ids:
    bpy.ops.wm.read_factory_settings(use_empty=True); p=m.PARTS[i](); p.build(); lo,hi=p.bounds()
    for mt in bpy.data.materials:
        c=COL.get(mt.name,mt.diffuse_color[:3]); mt.node_tree.nodes.clear(); N=mt.node_tree.nodes; o=N.new('ShaderNodeOutputMaterial'); b=N.new('ShaderNodeBsdfPrincipled'); mt.node_tree.links.new(b.outputs[0],o.inputs[0]); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=.5; b.inputs['Metallic'].default_value=.3 if mt.name in('metal','steel','chrome','brass','copper') else 0
        if mt.name=='cyan': b.inputs['Emission Color'].default_value=(.3,.9,.95,1); b.inputs['Emission Strength'].default_value=.8
    bpy.ops.export_scene.gltf(filepath=os.path.join(H,'raw',i+'.glb'),export_format='GLB',export_yup=True,export_apply=True)
    print('RAW',i,p.tris(),'크기 앞뒤,높이,폭',[round(float(x),2) for x in(hi-lo)],'범위',[round(float(x),2) for x in lo],[round(float(x),2) for x in hi],'노드',len(p.order),flush=True)
