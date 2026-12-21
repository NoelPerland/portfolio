"""Blender 4.5: render a twelve-frame swim cycle to a new folder.
blender -b --factory-startup --python-exit-code 1 -P bloom/pelagia.py -- ../frames
node bloom/pack-pelagia.cjs ../frames
Append 'preview' to the Blender command for a single reference frame.
"""
import bpy
import sys
from math import cos, sin, tau, pi
from pathlib import Path
from random import Random

args = sys.argv[sys.argv.index("--") + 1:]
output = Path(args[0]).resolve()
output.mkdir(parents=True, exist_ok=True)
preview = "preview" in args
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 20
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 1
scene.cycles.filter_width = 1.75
scene.cycles.transparent_max_bounces = 8
scene.cycles.use_adaptive_sampling = False
scene.render.film_transparent = True
scene.render.resolution_x = 576
scene.render.resolution_y = 768
scene.render.resolution_percentage = 100
scene.render.fps = 10
scene.frame_end = 12
scene.render.use_persistent_data = True
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world = bpy.data.worlds.new("Midnight water")
scene.world.color = (.009, .032, .046)
mats = []

def tissue(name, color, strength, opacity=1, roughness=.32, rim=False):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, opacity)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    link = m.node_tree.links.new
    bs = nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Roughness"].default_value = roughness
    bs.inputs["Emission Color"].default_value = (*color, 1)
    bs.inputs["Emission Strength"].default_value = strength
    if opacity < 1:
        mix = nodes.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = opacity
        mix.location = (520, 200)
        clear = nodes.new("ShaderNodeBsdfTransparent")
        clear.location = (200, 320)
        if rim:
            weight = nodes.new("ShaderNodeLayerWeight")
            weight.location = (-460,340)
            gain = nodes.new("ShaderNodeMath")
            gain.location = (-250,340)
            gain.operation = 'MULTIPLY_ADD'
            gain.inputs[1].default_value = 1 - opacity
            gain.inputs[2].default_value = opacity
            link(weight.outputs['Facing'],gain.inputs[0])
            link(gain.outputs[0],mix.inputs[0])
        link(clear.outputs[0],mix.inputs[1])
        link(bs.outputs[0],mix.inputs[2])
        out = nodes.get("Material Output")
        out.location = (740,200)
        link(mix.outputs[0],out.inputs[0])
    mats.append(m)
    return len(mats) - 1

veil = tissue("Glass mantle", (.95,.076,.029), .55, .28, .21, True)
iris = tissue("Ruby sinew", (.58,.013,.008), .25, .48, .32, True)
ginger = tissue("Burnished amber", (1,.23,.053), .85, .58, .24, True)
milk = tissue("Opal fringe", (1,.55,.29), 1.25, .73)
gold = tissue("Lantern", (1,.39,.09), 3)
ivory = tissue("Pearlescence", (1,.76,.48), 4.5)
ruby = tissue("Scarlet folds", (.58,.015,.007), .12)
claret = tissue("Claret lace", (.19,.003,.022), .15)
coral = tissue("Coral lace", (1,.079,.014), .45)
orange = tissue("Saffron folds", (.94,.21,.057), .45)
blush = tissue("Salmon fringe", (1,.36,.19), .95)
silk = tissue("Fine silk", (1,.23,.07), 1.2)
rose = tissue("Rose", (1,.092,.057), 1.4)

def anatomy(t, build=False):
    verts, faces, ids = [], [], []
    rng = Random(2471)
    def grid(n, m, fn, mat, closed=True):
        base = len(verts)
        stride = n if closed else n+1
        for j in range(m+1):
            verts.extend(fn(i/n, j/m) for i in range(stride))
            if build and j:
                for i in range(n):
                    a = base + j*stride+i
                    b = base + j*stride+(i+1)%stride
                    faces.append((a-stride,b-stride,b,a))
                    ids.append(mat(i,j) if callable(mat) else mat)

    def thread(steps, center, width, material, sides=3):
        def at(x,u):
            a,b,z = center(u)
            r = width(u) if callable(width) else width
            return a + r*cos(x*tau), b + r*sin(x*tau), z
        grid(sides, steps, at, material)

    # The apex compresses before the lip, then the wake passes through each arm.
    wave = t + .28*sin(t)
    def mantle(a,u,scale=1):
        breath = .5 + .5*cos(wave-u*.85)
        fluting = .016*cos(16*a)*u**2 + .009*cos(32*a)*u**4
        arc = u*(1.73+.21*breath)
        r = scale*(1.59-.19*breath)*sin(arc)*(1+fluting)
        z = 1.37 + .085*breath + (.94+.075*breath)*cos(arc)
        z += (.051*cos(16*a)+.014*cos(48*a)+.016*sin(7*a+t))*u**5
        return r*cos(a), r*sin(a), z
    def pigment(i,j):
        if j == 40: return gold
        if j >= 39: return ruby
        if j >= 37: return ginger
        if i%16 in (7,8): return ginger
        if i%16 in (0,15) and j > 14: return iris
        return veil
    grid(256,40,lambda x,u:mantle(tau*x,u),pigment)
    # Nested illuminated organ lobes behind a clear fluted envelope.
    for i in range(8):
        a = i*tau/8
        def lobe(x,u):
            angle = a + .31*sin(tau*x)*sin(pi*u)**.5 + .08*sin(4*u+t)
            radius = (.17+.86*sin(u*1.52)+.21*cos(tau*x)*sin(pi*u))*(1-.09*cos(wave))
            z = 2.19-.96*u**1.5 + .035*sin(6*tau*x-8*u)*u
            return radius*cos(angle),radius*sin(angle),z
        grid(22,16,lobe,lambda i,j: orange if i%5==1 else coral if i%5==2 else ruby)
        for k in (-1,1):
            def canal(u):
                angle = a + k*(.17+.098*sin(u*8))
                return mantle(angle,.18+.74*u,.83)
            thread(28,canal,lambda u: .008+.014*sin(pi*u),gold,4)
    for i in range(16):
        a = (i+.5)*tau/16
        for k in (-1,0,1):
            def rib(u):
                delta = k*(.016+.082*sin(u*pi)**2) + .008*sin(u*21+t+i)
                return mantle(a+delta,u,1.005)
            thread(32,rib,lambda u: .003+(.006 if not k else .002)*sin(pi*u),ivory if not k else silk,4)
        # Fine golden markings scatter into denser sensory spots near the lip.
        for _ in range(27):
            am = a+rng.uniform(-.17,.17)
            u = .15+.84*rng.random()**.44
            cx,cy,z = mantle(am,u,1.012)
            r = rng.uniform(.002,.021)*(.5+u*.6)
            grid(4,2,lambda x,v:(cx+r*cos(tau*x)*sin(v*pi),cy+r*sin(tau*x)*sin(v*pi),z+r*cos(v*pi)),ivory if u>.77 else gold)
    # Pleated skirt and little scallops under each of the sixteen radial canals.
    for i in range(32):
        def petal(x,u):
            a = (i+x)*tau/32
            px,py,pz = mantle(a,1)
            q = sin(pi*x)**.62
            fold = 1-.056*u+.024*u*sin(17*x+t)
            return px*fold,py*fold,pz-.165*u*q+.017*cos(22*x)*u
        grid(12,4,petal,lambda i,j: milk if j==4 else coral if j==3 else iris,False)
    # Four pairs of long, broad oral ribbons. Each edge has its own curling frill.
    for i in range(8):
        a = i*tau/8
        length = rng.uniform(2.57,3.8)
        phase = rng.random()*tau
        def oral(x,u):
            w = x*2-1
            q = t-5*u+phase
            twist = a+5*u+.38*sin(q)
            width = (.25+.07*sin(8*u+a))*(1-u**1.95)
            radius = .32+.18*sin(6*u+a*.5)+.055*sin(q)
            hem = (abs(w)**2)*(.064*sin(76*u+4*w+phase)+.025*sin(152*u+t+w*6))*(1-u**4)
            cx = radius*cos(a) + .27*sin(t-4*u)*u + .40*u*u + .13*sin(q)
            cy = radius*sin(a) + .15*cos(q-.74)
            return (cx + cos(twist)*width*w - sin(twist)*hem,
                    cy + sin(twist)*width*w + cos(twist)*hem,
                    1.48-u*length+.08*cos(q)+hem+.058*sin(12*u+4*w))
        base = [claret,ruby,orange,coral][i%4]
        grid(12,140,oral,lambda i,j: blush if i in (0,11) else orange if i in (1,10) else base,False)
        thread(57,lambda u:oral(.5,u),lambda u:.024*(1-u)+.005,coral if i%2 else ruby)
    for i in range(72):
        a = i*tau/72
        cx,cy,z = mantle(a,1,rng.uniform(.81,1))
        phase = rng.random()*tau
        length = min(z+2.68, rng.uniform(1.47,4.32))
        weight = rng.uniform(.0045,.0105)
        def tentacle(u):
            q = t-u*6+phase
            taper = 1-u*.43+.09*sin(q)*u
            streams = .3*sin(t-3.1*u)*u + .36*u*u
            curl = u*(.21*sin(q)+.05*sin(q*2+phase)+.026*sin(26*u+phase))
            return (cx*taper+streams+curl, cy*taper+.15*sin(q)*u,
                    z-length*u+.065*sin(q)*u+.032*sin(13*u+phase)*u)
        thread(48,tentacle,lambda u:weight*(1.15-.79*u),[ivory,rose,coral,silk,gold,orange][i%6])
    return verts,faces,ids

verts,faces,ids=anatomy(0,True)
mesh=bpy.data.meshes.new("Pelagia")
mesh.from_pydata(verts,[],faces)
obj=bpy.data.objects.new("Pelagia",mesh)
scene.collection.objects.link(obj)
for mat in mats: mesh.materials.append(mat)
mesh.polygons.foreach_set('material_index', ids)
mesh.polygons.foreach_set('use_smooth', [True]*len(faces))
if not preview:
    obj.shape_key_add(name="Rest")
    for step in range(0,13,2):
        key = obj.shape_key_add(name="Contraction %02d"%step)
        key.data.foreach_set("co",[v for p in anatomy(tau*step/12)[0] for v in p])
        for offset in (-2,0,2):
            key.value = int(offset==0)
            key.keyframe_insert("value",frame=1+step+offset)
    for curve in mesh.shape_keys.animation_data.action.fcurves:
        for point in curve.keyframe_points: point.interpolation = 'LINEAR'

bpy.ops.object.camera_add(location=(0,-12,-2.36), rotation=(pi/2+.194,0,0))
scene.camera=bpy.context.object
scene.camera.data.type='ORTHO'
scene.camera.data.ortho_scale=6
for x,y,z,power,color,size in [(-3,-4,5,570,(1,.69,.49),1.25),(3,2,2,820,(.26,.84,1),1.35),(1,-1,-1,50,(1,.29,.12),.9)]:
    bpy.ops.object.light_add(type='POINT',location=(x,y,z))
    light=bpy.context.object.data
    light.energy,light.color,light.shadow_soft_size=power,color,size
scene.frame_set(1)
if not preview: bpy.ops.wm.save_as_mainfile(filepath=str(output/"Pelagia.blend"),compress=True)
for i in range(1 if preview else 12):
    scene.frame_set(i+1)
    scene.render.filepath=str(output/f"pelagia{i}.png")
    bpy.ops.render.render(write_still=True)
