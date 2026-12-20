"""Render three guardians on one orthographic strip with Blender 4.5.
blender -b --factory-startup --python-exit-code 1 -P bloom/horizons.py -- ../frames
node bloom/pack-horizons.cjs ../frames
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
scene.render.resolution_x = 960
scene.render.resolution_y = 320
scene.render.resolution_percentage = 100
scene.render.fps = scene.frame_end = 12
scene.render.filepath = "//frames/horizon"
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
    mint="49e39c", moss="0b6486", pink="fc4a94", plum="561766"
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
    for frame in range(13):
        obj.rotation_euler.z = motion(frame*tau/12)
        obj.keyframe_insert("rotation_euler", frame=frame+1)

def eyes(parent,x,y,z,size,color):
    for side in (-1,1):
        eye = joint(parent,"Eye",x,side*y,z)
        eye.scale = size,size,size
        ball(eye,'iris',0,0,0,1.12)
        ball(eye,'white',.1,0,.2,1.01)
        ball(eye,color,.29,0,.66,.74)
        ball(eye,'black',.4,0,.88,.57)
        ball(eye,'white',.23,.22,1.4,.2)
        ball(eye,'white',.6,-.13,1.4,.09)
        ball(eye,'iris',-.47,-.65*side,1,.91,.2,.17,-side*.41)

crab = joint(None, "Sandclaw", -6)
ball(crab,'dark',-.27,0,0,1.16,1.45,.78)
ball(crab,'red',-.29,0,.16,1.15,1.41,.84)
ball(crab,'hot',-.46,0,.49,.79,1.2,.56)
for side in (-1,1):
    for j in range(3):
        leg = joint(crab,"Striding leg",-.3-j*.36,side*.73,-.22)
        rotate(leg,lambda t: side*(.075*sin(t+j*1.6)+j*.34))
        ribbon(leg,'red',.21,(0,0,0,1.35),(-.21,side*.98,0,1),(-.7,side*1.4,.18,.06))
        ball(leg,'shell',-.21,side*.98,0,.22)
    for j in range(3):
        ball(crab,'cream',-.75+.2*j,side*(.35+.24*j),1-.072*j,.09+.025*j)
    arm = joint(crab,"Pincer wrist",.1,side*1.02,.16)
    rotate(arm,lambda t: side*.135*sin(t+side*.4))
    ball(arm,'dark',.42,side*.42,0,.78,.28,.29,side*.76)
    ball(arm,'red',1.14,side*.59,.1,.79,.64,.59)
    ball(arm,'hot',1,side*.72,.52,.52,.34,.23)
    ribbon(arm,'red',.32,(1.24,side*.78,.1,1.25),(1.94,side*.85,.15,.68),(2.38,side*.48,.12,.05))
    ribbon(arm,'cream',.195,(1.89,side*.87,.18,1),(2.22,side*.68,.15,.65),(2.4,side*.45,.12,0))
    grip = joint(arm,"Snapping claw",1.25,side*.3,.1)
    rotate(grip,lambda t: side*(.21*cos(t+side*.4)-.21))
    ribbon(grip,'shell',.27,(0,0,0,1),(.62,-side*.13,.04,.74),(1.13,side*.16,.05,0))
    ball(crab,'gold',-.59,side*.15,1.025,.18,.12,.09,side*.66)
eyes(crab,.6,.54,.67,.43,'gold')
ball(crab,'iris',.94,0,.52,.18,.32,.13)
for side in (-1,1):
    ball(crab,'white',.99,.16*side,.64,.124,.062,.07,.45*side)

eel = joint(None, "Aurora")
# A travelling wave propagates from the collar through the jointed tail.
link = eel
for j in range(13):
    radius = .61 - .037*j
    link = joint(link, "Vertebra", .17 if not j else -.21)
    rotate(link,lambda t: (.57 if not j else .2)*sin(t-j*.45))
    ball(link,'ocean' if j%3 else 'violet',0,0,0,.32,radius,radius)
    if j%3==1:
        ball(link,'frost',0,0,.07,.11,radius+.02,radius)
    if j%2==0:
        ball(link,'blue',0,0,radius,.14,.18,.16)
        ball(link,'frost',0,0,radius+.13,.088)
for side in (-1,1):
    ball(link,'mint',-.185,side*.144,0,.34,.16,.1,-side*.68)
ball(eel,'ocean',.94,0,.08,1.13,.91,.71)
ball(eel,'blue',1.06,0,.33,1.04,.83,.62)
ball(eel,'violet',.72,0,.48,.75,.73,.6)
for side in (-1,1):
    wing = joint(eel,'Aurora fin',.69,side*.64,.22)
    rotate(wing,lambda t: side*.21*sin(t))
    for j in range(3):
        angle = .46+.37*j
        ball(wing,['violet','blue','frost'][j],-.62*cos(angle),side*.67*sin(angle),.05*j,
             .92-.16*j,.215,.133,-side*angle)
    ribbon(eel,'frost',.057,(1.78,side*.31,.55,1.4),(2.28,side*.62,.3,1),
           (2.12,side*.84,.24,.8),(2.51,side*1.19,.25,0))
    ball(eel,'frost',1.72,side*.16,.77,.1)
eyes(eel,1.14,.47,.71,.353,'mint')
for i in range(3):
    ball(eel,'frost',.02+i*.25,0,1.05,.125,.09,.08)

fish = joint(None,"Solar Regent",6)
tail = joint(fish,"Caudal fan",-1.02)
rotate(tail,lambda t: .31*sin(t))
for j in range(-3,4):
    a=j*.275
    ball(tail,'hot' if j%2 else 'gold',-.78*cos(a),.78*sin(a),.02*j,
         .72,.23,.095,-a)
    ball(tail,'cream',-1.28*cos(a),1.28*sin(a),.12,.096)
for side in (-1,1):
    fan = joint(fish,"Lionfish sail",.11,side*.52)
    rotate(fan,lambda t: side*.115*cos(t))
    for j in range(8):
        angle = 1.24-j*.285
        length = 1.54+.52*cos(2*(angle-.41))
        u,v = -sin(angle)*length,side*cos(angle)*length
        ball(fan,'hot' if j%2 else 'gold',u*.44,v*.44,.035*j,length*.47,.27,.11,side*(pi/2+angle))
        ribbon(fan,'cream',.082,(0,0,.33,1.4),(.77*u,.77*v,.32,1),(1.04*u,1.04*v,.34,0))
        ball(fan,'pink',.76*u,.76*v,.37,.11)
ball(fish,'hot',0,0,.19,1.68,1.04,.78)
ball(fish,'gold',.08,0,.42,1.56,.94,.73)
for j in [-1,0,1]:
    x = -.39+j*.49
    r = 1-.17*x*x
    ball(fish,'plum',x,0,.54,.23,.95*r,.69*r)
    ball(fish,'cream',x-.065,0,.61,.094,.92*r,.65*r)
ball(fish,'gold',1.04,0,.6,.87,.94,.59)
ball(fish,'hot',1.81,0,.71,.27,.37,.3)
eyes(fish,1.24,.5,.98,.37,'pink')
for side in (-1,1):
    for j in range(3):
        ball(fish,'yellow',.55-j*.18,side*(.62-j*.12),1.04,.108)
ball(fish,'yellow',.73,0,1.22,.47,.31,.16)
ball(fish,'moss',.73,0,1.34,.31,.226,.16)
ball(fish,'frost',.73,0,1.45,.22,.15,.105)
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(out/"Horizons.blend"), compress=True)
for f in range(12):
    scene.frame_set(f+1)
    scene.render.filepath=str(out/f"horizon{f}.png")
    bpy.ops.render.render(write_still=True)
