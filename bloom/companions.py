"""Render three companions on one orthographic strip with Blender 4.5.
blender -b --factory-startup --python-exit-code 1 -P bloom/companions.py -- ../frames
node bloom/pack-companions.cjs ../frames
"""
from math import sin, cos, pi, tau
from pathlib import Path
import sys
import bpy

out = Path(sys.argv[-1]).resolve()
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 6
scene.cycles.max_bounces = 2
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = 480
scene.render.resolution_y = 160
scene.render.resolution_percentage = 100
scene.render.fps = 10
scene.frame_end = 8
scene.render.filepath = "//frames/buddy"
scene.world = bpy.data.worlds.new("Shallows")
scene.world.color = (.33, .36, .51)
scene.view_settings.view_transform = "Standard"
bpy.ops.object.camera_add(location=(0, 0, 18))
scene.camera = bpy.context.object
scene.camera.data.type = 'ORTHO'
scene.camera.data.ortho_scale = 18
for pos, rgb, energy in [((-3, 5, 6), (1, .9, .8), 2.4), ((3, -5, 2), (.4, .58, 1), 1.4),
                         ((1, 0, -2), (.97, .44, .75), 2.1)]:
    bpy.ops.object.light_add(type='SUN', location=pos)
    light = bpy.context.object
    light.rotation_euler = light.location.to_track_quat('Z', 'Y').to_euler()
    light.data.color = rgb
    light.data.energy = energy
    light.data.angle = .4

materials = {}
for name, code in dict(
    iris="35103b", black="110d2a", white="fffce8", cream="ffde97", hot="ff6529",
    red="ec2340", dark="9e1449", shell="ff9333", gold="ffbb0e", yellow="ffee49",
    ocean="2732a5", violet="8128f1", blue="157ffc", frost="59fff5",
    lime="bbff6d", lilac="db88ff", peach="ffaa9a", mint="42f9ab", moss="0b6486", pink="fc4a94", plum="561766"
).items():
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get('Principled BSDF')
    color = tuple((int(code[k:k+2],16)/255)**2.2 for k in (0,2,4)) + (1,)
    shader.inputs['Base Color'].default_value = color
    shader.inputs['Emission Color'].default_value = color
    shader.inputs['Emission Strength'].default_value = .7 if name in ('frost','yellow','white') else .24
    shader.inputs['Specular IOR Level'].default_value = .1 if name in ('black','iris') else .25
    shader.inputs['Roughness'].default_value = .32
    materials[name] = mat

def joint(parent, name, x=0, y=0, z=0):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.location = x, y, z
    obj.parent = parent
    return obj

def finish(obj, parent, color):
    obj.parent = parent
    obj.data.materials.append(materials[color])
    obj.name = color
    return obj

def ball(parent, color, x,y,z, rx,ry=None,rz=None, angle=0):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, location=(x,y,z))
    obj = bpy.context.object
    obj.scale = rx, ry or rx, rz or rx
    obj.rotation_euler.z = angle
    for face in obj.data.polygons:
        face.use_smooth = True
    return finish(obj,parent,color)

def ribbon(parent,color,w,*coords):
    curve = bpy.data.curves.new("Spine", "CURVE")
    curve.dimensions = '3D'
    curve.bevel_depth = w
    curve.bevel_resolution = 4
    curve.use_fill_caps = True
    spline = curve.splines.new('BEZIER')
    spline.bezier_points.add(len(coords)-1)
    for p, (x,y,z,r) in zip(spline.bezier_points,coords):
        p.co = x,y,z
        p.radius = r
        p.handle_left_type = p.handle_right_type = 'AUTO'
    obj = bpy.data.objects.new("Spine", curve)
    scene.collection.objects.link(obj)
    return finish(obj,parent,color)

def rotate(obj, motion):
    for frame in range(9):
        obj.rotation_euler.z = motion(frame*tau/8)
        obj.keyframe_insert("rotation_euler", frame=frame+1)

def face(parent, x, y, z, cheeks, smile=False):
    for side in (-1,1):
        eye = joint(parent,"Eye",x*side,y,z)
        ball(eye,"white",0,0,0,.40,.48,.175)
        ball(eye,"black",-.035*side,.025,.085,.334,.423,.204)
        ball(eye,"white",-.118,.178,.276,.106)
        ball(eye,"white",.116,-.081,.271,.054)
        ball(parent,cheeks,side*(x+.205),y-.435,z-.027,.241,.124,.088)
    if smile:
        ribbon(parent,"iris",.072,(-.30,y-.24,z+.32,.8),(0,y-.398,z+.345,1),(.30,y-.24,z+.32,.8))

mango = joint(None,"Mango",-6)
rotate(mango,lambda t: .115*sin(t))
ball(mango,'shell',0,0,0,1.975,1.94,1.75)
ball(mango,'cream',0,-.725,.41,1.596,1.236,1.295)
for i in range(13):
    a = tau*i/13 + pi/2
    tip = joint(mango,"Quill",cos(a)*1.76,sin(a)*1.76,0)
    tip.rotation_euler.z = a-pi/2
    ribbon(tip,"hot",.33,(0,0,0,1),(0,.64,0,.07))
for s in (-1,1):
    fin = joint(mango,"Fin",1.58*s,-.08,.61)
    rotate(fin,lambda t: s*.43*cos(t))
    ball(fin,"red",s*.55,0,0,.662,.451,.16)
    ball(fin,"gold",s*.47,0,.074,.57,.324,.14)
    ball(mango,"hot",s*.58,1.186,1.29,.19)
    ball(mango,"cream",s*1.08,.876,1.217,.122)
ball(mango,"hot",0,1.11,1.424,.25)
face(mango,.807,.145,1.534,"red")
ball(mango,"hot",0,-.37,1.776,.338,.29,.232)
ball(mango,"iris",0,-.37,1.964,.145,.154,.064)
for frame in range(9):
    p = .976+.044*cos(frame*tau/8)
    mango.scale = p,p,p
    mango.keyframe_insert("scale",frame=frame+1)

mint = joint(None,"Mint")
rotate(mint,lambda t: .115*cos(t))
ball(mint,"cream",0,-.507,-.65,1.446,1.469,.659)
ball(mint,"moss",0,-.585,-.39,1.371,1.411,.771)
ball(mint,"mint",0,-.761,-.23,1.03,1.061,.723)
for s in (-1,1):
    flipper = joint(mint,"Paddle",s*.83,-.342,-.11)
    rotate(flipper,lambda t: s*(-.27+.58*sin(t)))
    ball(flipper,"mint",s*.866,0,0,1.04,.531,.247)
    for i in range(3):
        ball(flipper,"moss",s*(1.015+.305*i),.141-.13*i,.209,.136,.154,.042)
    ball(mint,"mint",s*.82,-1.718,-.362,.409,.725,.363,s*.695)
ball(mint,"mint",0,.419,.62,1.578,1.398,1.1)
ball(mint,"lime",0,-.041,.962,1.302,.932,.82)
for s in (-1,1):
    ball(mint,"moss",s*.495,1.298,1.41,.138)
ball(mint,"moss",0,1.323,1.467,.243,.222,.108)
face(mint,.729,.492,1.551,"peach",True)

plum = joint(None,"Plum",6)
rotate(plum,lambda t: .113*sin(t))
tail = joint(plum,"Tail",0,-.817,-.54)
rotate(tail,lambda t: .65*cos(t))
ball(tail,"pink",0,-.86,0,.445,.936,.173)
ball(tail,"lilac",0,-.67,.065,.253,.852,.198)
ball(plum,"lilac",0,-.91,0,.888,1.046,.629)
ball(plum,"peach",0,-.94,.37,.659,.824,.379)
for s in (-1,1):
    for i in range(3):
        gill = joint(plum,"Gill",1.192*s,.5,.093)
        rotate(gill,lambda t: s*((i-1)*.674+.186+.137*sin(t+i)))
        ball(gill,"pink",s*.846,0,0,.827,.349,.32)
        ball(gill,"peach",s*.729,0,.206,.698,.142,.146)
    hand = joint(plum,"Hand",s*.653,-.853,.225)
    rotate(hand,lambda t: s*(-.24+.434*sin(t)))
    ball(hand,"lilac",s*.343,0,0,.527,.277,.28)
    ball(plum,"lilac",s*.588,-1.683,-.043,.291,.42,.237,s*.699)
ball(plum,"lilac",0,.53,.744,1.805,1.402,1.099)
face(plum,.82,.502,1.665,"pink",True)
ball(plum,"cream",0,1.36,1.609,.213,.267,.139)
for s in (-1,1):
    ball(plum,"cream",s*.409,1.283,1.619,.117)

scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(out/"Companions.blend"), compress=True)
for f in range(8):
    scene.frame_set(f+1)
    scene.render.filepath=str(out/f"buddy{f}.png")
    bpy.ops.render.render(write_still=True)
