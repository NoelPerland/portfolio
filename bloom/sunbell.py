"""Blender 4.5: original sunbell character rig, six buildings, four reef gardens and two pickups."""
import bpy as b, sys, math, random
from math import sin, cos, tau, pi
from pathlib import Path
out=Path(sys.argv[-1]).resolve()
out.mkdir(parents=True,exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=5
s.cycles.max_bounces=2
s.cycles.use_denoising=True
s.render.film_transparent=True
s.render.resolution_percentage=100
s.render.fps=16
s.frame_end=16
s.view_settings.view_transform='Standard'
s.world=b.data.worlds.new("Lagoon")
s.world.color=(.38,.38,.55)
b.ops.object.camera_add(location=(0,-.8,20))
cam=s.camera=b.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=5.6
s.render.resolution_x=512
s.render.resolution_y=640
for pos,color,strength in [((-4,5,8),(1,.87,.8),2.1),((5,1,-1),(.4,.8,1),2.5),((0,-2,3),(.8,.4,.7),.45)]:
 b.ops.object.light_add(type='SUN',location=pos)
 l=b.context.object
 l.rotation_euler=l.location.to_track_quat('Z','Y').to_euler()
 l.data.color=color
 l.data.energy=strength
 l.data.angle=.3
palette={}
for name,hexcode in dict(pink='ff4688',rose='c72d75',peach='ff86a0',cream='ffe9ab',white='fffefa',ink='221432',iris='57339f',blush='ff3358',gold='ffaf12',yellow='ffdf43',teal='09c8bd',mint='68ffce',blue='347ce9',aqua='55e9ff',purple='974bfa',leaf='8fe647',sea='126686',rock='3f4184',coral='ff583c').items():
 rgb=tuple((int(hexcode[k:k+2],16)/255)**2.2 for k in (0,2,4))
 m=b.data.materials.new(name)
 m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Emission Color'].default_value=(*rgb,1)
 p.inputs['Emission Strength'].default_value=.28
 p.inputs['Roughness'].default_value=.34
 p.inputs['Specular IOR Level'].default_value=.08 if name=='ink' else .26
 palette[name]=m
def group(name,x=0,y=0,z=0,parent=None):
 o=b.data.objects.new(name,None)
 s.collection.objects.link(o)
 o.parent=parent
 o.location=(x,y,z)
 return o
def finish(o,col,root):
 o.parent=root
 o.data.materials.append(palette[col])
 o.name=col
 return o
def ball(root,col,x,y,z,w,h=None,d=None,a=0):
 b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=(x,y,z))
 o=b.context.object
 o.scale=(w,h or w,d or w)
 o.rotation_euler.z=a
 for f in o.data.polygons:f.use_smooth=True
 return finish(o,col,root)
def tube(root,col,pts,w):
 curve=b.data.curves.new('Ribbon','CURVE')
 curve.dimensions='3D'
 curve.bevel_depth=w
 curve.bevel_resolution=4
 curve.use_fill_caps=True
 sp=curve.splines.new('BEZIER')
 sp.bezier_points.add(len(pts)-1)
 for p,co in zip(sp.bezier_points,pts):
  p.co=co[:3]
  p.radius=co[3] if len(co)>3 else 1
  p.handle_left_type=p.handle_right_type='AUTO'
 o=b.data.objects.new('Ribbon',curve)
 s.collection.objects.link(o)
 return finish(o,col,root)
def star(root,x,y,z,size):
 for i in range(5):
  a=tau*i/5
  ball(root,'gold',x+size*.45*sin(a),y+size*.45*cos(a),z,.29*size,.61*size,.22*size,-a)
 ball(root,'yellow',x,y,z+.13*size,.48*size,.48*size,.24*size)
bell=group('Pip | Sunbell')
ball(bell,'pink',0,.28,0,1.56,1.26,1.12)
ball(bell,'rose',0,-.29,0,1.52,.62,1.01)
for j in range(12):
 a=j*tau/12
 ball(bell,'peach',1.31*sin(a),-.4,.82*cos(a),.39,.36,.33)
 ball(bell,'cream',1.31*sin(a),-.51,.82*cos(a),.34,.32,.32)
for sign in (-1,1):
 x=sign*.63
 ball(bell,'white',x,.26,1.02,.315,.395,.16)
 ball(bell,'ink',x,.27,1.13,.263,.34,.12)
 ball(bell,'iris',x,.13,1.219,.17,.128,.03)
 ball(bell,'white',x-.084,.396,1.24,.099)
 ball(bell,'white',x+.087,.224,1.252,.043)
 ball(bell,'blush',sign*1,-.027,.864,.213,.106,.08)
 for i in range(3):
  ball(bell,'cream',sign*(1.12+i*.135),.59-.12*i,.77-.104*i,.052-i*.008)
tube(bell,'ink',[(-.201,.13,1.14),(0,.015,1.15),(.201,.13,1.14)],.038)
ball(bell,'peach',-.56,1.12,.74,.43,.144,.076,.42)
ball(bell,'white',-.65,1.17,.82,.22,.064,.041,.42)
star(bell,.95,1.08,.83,.57)
for i in range(7):
 x=(i-3)*.392
 arm=group('Swimmer %02d'%i,x,-.54,-.22+.12*(i%2))
 length=1.54+.83*cos(i*2.2)**2
 col=['rose','pink','peach'][i%3]
 end=sin(i*4+.7)*.25
 tube(arm,col,[(0,0,0,1),(-.12,-.38*length,0,.92),(.12,-.74*length,.1,.76),(end,-length,.06,.48)],.203)
 ball(arm,'cream',end,-length,.06,.112)
 for f in range(1,18):
  phase=(f-1)*tau/16
  arm.rotation_euler.z=.125*x+.17*sin(phase+i*.69)
  arm.scale.y=1+.09*sin(phase+i*.52)
  arm.keyframe_insert('rotation_euler',frame=f)
  arm.keyframe_insert('scale',frame=f)
for f in range(1,18):
 v=sin((f-1)*tau/16)
 bell.scale=(1+.06*v,1-.072*v,1)
 bell.location.y=.085*v
 bell.keyframe_insert('scale',frame=f)
 bell.keyframe_insert('location',frame=f)
s.frame_set(1)
for f in range(1,17):
 s.frame_set(f)
 s.render.filepath=str(out/('pip%02d.png'%f))
 b.ops.render.render(write_still=True)
# Companion objects are laid out on a second orthographic sheet.
s.frame_set(1)
def plant(parent, x, y, color, size, angle):
 o=group('Kelp',x,y,.17,parent)
 o.rotation_euler.z=angle
 for i in range(3):
  ball(o,color,.078*(i-1),size*.48,.02*i,size*.13,size*.54,.08,(i-1)*.34)
def coral(o,x,y,k,col):
 a=group('Antler',x,y,.1,o)
 a.scale=(k,k,k)
 for j in [-1,0,1]:
  tip=.9-.24*abs(j)+.06*j
  tube(a,col,[(0,0,0),(j*.068,.24,0),(j*.28,.39,.01),(j*.29,tip,.01)],.085)
  ball(a,'peach',j*.29,tip,.02,.093)
def flower(o,col,n=8):
 for j in range(n):
  a=j*tau/n
  ball(o,col,.44*sin(a),.44*cos(a),.22,.19,.4,.18,-a)
 ball(o,'gold',0,0,.4,.4)
 ball(o,'yellow',-.04,.04,.5,.32)
for i,name in enumerate(['Filter','Loom','Spire','Nursery','Tideforge','Skimmer','Waving reef','Kelp shelf','Anemones','Seafans','Pearl','Bloom star']):
 o=group(name,8+4*(i%4),4-4*(i//4))
 if i<6:
  ball(o,'sea',0,-.17,0,.94,.71,.24)
  for j in range(8):
   a=tau*j/8
   ball(o,'teal' if j%2 else 'mint',.72*sin(a),.48*cos(a)-.17,.08,.23,.23,.17)
 if i==0:
  for j in (-1,1,0):
   y=.39-abs(j)*.25
   x=j*.46
   ball(o,'blue',x,y-.33,.35,.29,.49,.25)
   ball(o,'mint',x,y,.54,.32,.2,.13)
   ball(o,'sea',x,y,.65,.215,.126,.06)
   ball(o,'aqua',x-.03,y+.32,.42,.111)
 elif i==1:
  for j in range(9):
   a=(j-4)*.43
   ball(o,'pink' if j%2 else 'peach',.44*sin(a),.44*cos(a),.29,.19,.52,.2,-a)
  ball(o,'cream',0,-.05,.48,.455)
  ball(o,'white',-.13,.06,.87,.136)
 elif i==2:
  for j in [-1,0,1]:
   b.ops.mesh.primitive_cone_add(vertices=6,radius1=.32,depth=1.36,location=(j*.4,.15-abs(j)*.24,.42),rotation=(-pi/2,0,-j*.38))
   finish(b.context.object,'gold' if j else 'coral',o)
  ball(o,'yellow',0,-.26,.55,.42,.29,.28)
 elif i==3:flower(o,'leaf')
 elif i==4:
  ball(o,'purple',0,0,.31,.76,.76,.32)
  star(o,0,0,.65,.79)
 elif i==5:
  for j in [-1,1]:
   ball(o,'aqua',j*.49,.14,.42,.36,.66,.2,-j*.6)
  ball(o,'blue',0,.02,.49,.48)
  for j in [-1,1]:
   ball(o,'white',j*.21,.09,.9,.188)
   ball(o,'ink',j*.21,.09,1,.102)
 elif i<10:
  for j in range(5):
   ball(o,['rock','sea','blue'][j%3],(j-2)*.33,-.43+cos(j)*.13,-.1,.42,.35,.27)
  for j in [-1,1]:
   plant(o,j*.46,-.48,['mint','leaf','teal','aqua'][i-6],1.2,-j*.52)
  coral(o,-.12,-.45,1.42,['coral','purple','pink','gold'][i-6])
  for j in range(3):
   a=group('Polyp',.32*j-.32,-.53,.39,o)
   a.scale=(.33,.33,.33)
   flower(a,['gold','aqua','peach','pink'][i-6])
 elif i==10:
  ball(o,'gold',0,0,0,.93)
  ball(o,'yellow',-.06,.06,.19,.818)
  ball(o,'white',-.3,.38,.9,.26,.18,.13,.61)
 else:star(o,0,0,0,.98)
b.ops.object.camera_add(location=(14,0,20))
sheet=b.context.object
sheet.name='Garden atlas | 4 x 3'
sheet.data.type='ORTHO'
sheet.data.ortho_scale=16
s.camera=cam
s.render.filepath='//frames/pip'
b.ops.wm.save_as_mainfile(compress=True,filepath=str(out/'Sunbell.blend'))
s.camera=sheet
s.render.resolution_x=1536
s.render.resolution_y=1152
s.render.filepath=str(out/'garden.png')
b.ops.render.render(write_still=True)
