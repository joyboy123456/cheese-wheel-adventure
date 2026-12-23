"""Original Cheese Wheel Hero sculpture. Run with Blender 4.3+ in background."""
import bpy, math, os
from mathutils import Vector
OUT=os.path.dirname(os.path.realpath(__file__))
DIST=os.path.abspath(os.path.join(OUT,'..','dist'))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
def mat(name,c,rough=.58):
    m=bpy.data.materials.new(name); m.diffuse_color=(*c,1); m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough
    return m
fur=mat('Velvet ash blue',(.38,.47,.53))
fur2=mat('Soft oat belly',(.93,.81,.65))
pink=mat('Petal blush',(.89,.39,.44))
pink2=mat('Warm paw pink',(.95,.60,.52))
dark=mat('Glossy dark chocolate',(.026,.018,.025),.18)
white=mat('Eye shine',(1,1,.92),.15)
cheese=mat('Natural golden cheddar',(.98,.57,.063),.48)
deep=mat('Toasty cheese holes',(.65,.27,.035))
rim=mat('Cheese rind',(.91,.39,.035))
def parent(obj,group): obj.parent=group; return obj
def empty(name,loc=(0,0,0),par=None):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o); o.location=loc
    if par: o.parent=par
    return o
def sphere(name,loc,sc,ma,par=None,seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=16,location=loc)
    o=bpy.context.object; o.name=name; o.scale=sc; o.data.materials.append(ma)
    for p in o.data.polygons:p.use_smooth=True
    if par:o.parent=par
    return o
def tube(name,pts,r,ma,par=None):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.resolution_u=12; cu.bevel_depth=r; cu.bevel_resolution=3
    s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for a,co in zip(s.bezier_points,pts):
        a.co=co;a.handle_left_type='AUTO';a.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(o);o.data.materials.append(ma)
    if par:o.parent=par
    return o
root=empty('MouseRig')
wheel=empty('Wheel',par=root)
bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=.64,depth=.52,rotation=(math.pi/2,0,0))
w=bpy.context.object;w.name='Hand-sculpted golden cheese wheel';w.parent=wheel;w.data.materials.append(cheese)
bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
be=w.modifiers.new('Soft edible edges','BEVEL');be.width=.065;be.segments=3
bpy.context.view_layer.objects.active=w;bpy.ops.object.modifier_apply(modifier=be.name)
# Real modeled holes, cut into front/back faces with spherical boolean cutters.
for i,(x,z,r) in enumerate([(-.27,.24,.12),(.16,.30,.086),(.32,.02,.113),(-.22,-.18,.102),(.06,-.31,.11),(-.04,.03,.072)]):
    for y in (-.255,.255):
        cut=sphere('temporary cutter',(x,y,z),(r,r*.9,r),deep,seg=24)
        bpy.context.view_layer.objects.active=cut;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        bpy.context.view_layer.objects.active=w;mod=w.modifiers.new('Cheese pore','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cut
        try:bpy.ops.object.modifier_apply(modifier=mod.name)
        finally:bpy.data.objects.remove(cut,do_unlink=True)
        # small shaded inset on base of each dimple, still cheese-colored
        sphere('Pore inner cheese',(x,y*.72,z),(r*.65,r*.11,r*.65),deep,wheel,seg=20)
for p in w.data.polygons:p.use_smooth=True
w.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
body=empty('Body',par=root)
sphere('Pear body',(-.12,0,.89),(.39,.34,.50),fur,body)
sphere('Cream belly',(.05,-.245,.88),(.25,.11,.34),fur2,body)
sphere('Cream belly opposite',(.05,.245,.88),(.25,.11,.34),fur2,body)
head=empty('Head',(.15,0,1.27),body)
sphere('Round head',(0,0,0),(.42,.38,.38),fur,head)
sphere('Snout',(.29,0,-.10),(.29,.23,.18),fur2,head)
sphere('Nose',(.535,0,-.07),(.092,.103,.085),pink,head)
sphere('Tiny nose gloss',(.578,-.036,-.035),(.027,.027,.019),white,head,16)
for side in (-1,1):
    y=.29*side
    ear=sphere('Round ear',(-.18,y,.27),(.23,.10,.26),fur,head)
    sphere('Inset pink ear',(-.16,y+.076*side,.28),(.17,.048,.19),pink,head)
    sphere('Bright eye',(.16,.328*side,.034),(.091,.055,.12),dark,head)
    sphere('Starry eye glint',(.185,.367*side,.078),(.025,.018,.028),white,head,16)
    sphere('Cheek blush',(.30,.264*side,-.127),(.083,.032,.053),pink2,head)
    for j in range(2):tube('Whisker',[(.37,.14*side,-.13),(.42,.30*side,-.13+j*.06),(.55,.43*side,-.16+j*.13)],.009,dark,head)
# Mouth and two little incisors
tube('Happy smile',[(.37,-.15,-.184),(.40,0,-.195),(.37,.15,-.184)],.012,dark,head)
sphere('Tooth',(.417,-.04,-.204),(.06,.029,.057),white,head,20)
sphere('Tooth',(.417,.04,-.204),(.06,.029,.057),white,head,20)
for side,label in [(-1,'Near'),(1,'Far')]:
    arm=empty('Arm'+label,(.13,.25*side,1.03),body)
    ob=sphere('Hugging arm',(.14,.03*side,-.13),(.115,.13,.24),fur,arm);ob.rotation_euler[1]=-.65
    sphere('Little hand',(.29,.055*side,-.27),(.12,.11,.105),pink2,arm)
    leg=empty('Leg'+label,(-.18,.26*side,.67),body)
    o=sphere('Bent thigh',(.025,.04*side,-.12),(.16,.13,.22),fur,leg);o.rotation_euler[1]=.35
    sphere('Soft pink foot',(.17,.08*side,-.24),(.19,.12,.10),pink2,leg)
    for j in range(3):sphere('Toe',(.28+j*.02,(.025+j*.055)*side,-.24),(.055,.038,.047),pink2,leg,16)
tail=empty('Tail',(-.35,0,.70),body)
tube('Curled soft tail',[(0,0,0),(-.36,0,-.09),(-.68,.04,.13),(-.73,.05,.34),(-.58,.03,.46)],.045,pink2,tail)
# Keep an editable clean rig, export exactly what the game uses.
bpy.ops.object.select_all(action='SELECT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'cheese_mouse.blend'))
bpy.ops.export_scene.gltf(filepath=os.path.join(DIST,'cheese_mouse.glb'),export_format='GLB')
print('Blender model saved and exported')
