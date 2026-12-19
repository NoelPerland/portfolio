"""Blender 4.5: animate the bell, radial canals, oral arms and trailing filaments."""
import bpy as b, sys, os
from math import sin, cos, pi, tau
from pathlib import Path
from PIL import Image
out=Path(sys.argv[-1]).resolve()
out.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=6
s.cycles.use_denoising=True
s.cycles.max_bounces=2
s.cycles.transparent_max_bounces=6
s.render.film_transparent=True
s.render.resolution_x=384
s.render.resolution_y=512
s.render.resolution_percentage=100
s.render.fps=24
s.frame_end=32
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new("Pelagic")
s.world.color=(.09,.16,.28)
def material(name,rgb,lum,alpha=1):
 m=b.data.materials.new(name);m.use_nodes=True
 ns=m.node_tree.nodes; link=m.node_tree.links.new
 p=ns.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1)
 p.inputs['Roughness'].default_value=.31
 p.inputs['Emission Color'].default_value=(*rgb,1)
 p.inputs['Emission Strength'].default_value=lum
 if alpha<1:
  mix=ns.new('ShaderNodeMixShader')
  mix.inputs[0].default_value=alpha
  link(ns.new('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1])
  link(p.outputs[0],mix.inputs[2])
  link(mix.outputs[0],ns.get('Material Output').inputs[0])
 return m
mats=[material("Rosewater",(.92,.10,.34),.35,.53),material("Pearl",(1,.65,.49),1.9),material("Silk",(1,.14,.29),1.4),material("Ultraviolet",(.38,.044,.48),.45,.78),material("Dawn",(1,.38,.21),.55,.76),material("Lace",(1,.38,.56),1.25)]
def geometry(t):
 v=[];f=[];ids=[]
 def grid(m,n,xyz,col):
  base=len(v)
  for j in range(n+1):
   for i in range(m+1):
    v.append(xyz(i/m,j/n))
    if i*j:
     k=base+j*(m+1)+i
     f.append((k-m-2,k-m-1,k,k-1));ids.append(col(i,j) if callable(col) else col)
 pulse=.5+.5*cos(t+.45*sin(t))
 def cap(a,u,scale=1):
  angle=u*(1.71+.28*pulse)
  r=scale*(1.05-.17*pulse)*sin(angle)*(1+.04*cos(12*a)*u**2+.023*cos(24*a)*u**6)
  return (r*cos(a),r*sin(a),1.47+.13*pulse+(.68+.09*pulse)*cos(angle)+.035*sin(12*a)*u**6)
 grid(144,26,lambda x,u:cap(tau*x,u),lambda i,j:1 if j==26 else 2 if j>=24 or i%12==0 else 0)
 for k in range(8):
  a=k*tau/8
  grid(18,10,lambda x,u:(.36*cos(a)+.21*cos(tau*x)*sin(pi*u),.36*sin(a)+.21*sin(tau*x)*sin(pi*u),1.55+.10*pulse+.19*cos(pi*u)),4 if k%2 else 1)
 for k in range(28):
  a=k*tau/28
  def trail(x,u):
   cx,cy,z=cap(a,1)
   phase=t-6*u+a*4
   r=.009*(1.1-.86*u)*(1.6 if k%4==0 else 1)
   return (cx*(1-.46*u)+.25*sin(phase)*u+.24*u+.05*sin(14*u+a)*u+r*cos(x*tau),cy*(1-.44*u)+.14*cos(phase)*u+r*sin(x*tau),z-u*(1.38+1.97*(.5+.5*cos(17*a))+.15*sin(phase)))
  grid(4,38,trail,[5,2,4,1][k%4])
 for k in range(6):
  a=k*tau/6
  def arm(x,u):
   w=t-u*7+a
   r=.16+.18*sin(4*u)+.13*sin(w)
   edge=(x-.5)*(.37-.21*u)*(1+.3*sin(48*u+t+a))
   ang=a+u*5+t*.18
   return (r*cos(a)+.2*u+.16*sin(w)*u+edge*cos(ang),r*sin(a)+edge*sin(ang)+.07*sin(55*u+x*5+a+t),1.61-u*(2.5+.45*cos(a*3)+.19*cos(w))+.07*sin(16*u+a+3*x+t))
  grid(7,75,arm,lambda i,j:5 if i in (1,7) else [0,3,4][k%3])
 return v,f,ids
v,f,ids=geometry(0)
mesh=b.data.meshes.new("Aurelia")
mesh.from_pydata(v,[],f)
obj=b.data.objects.new("Luminous medusa",mesh)
s.collection.objects.link(obj)
for m in mats:mesh.materials.append(m)
for face,i in zip(mesh.polygons,ids):face.material_index=i;face.use_smooth=True
obj.shape_key_add(name="Rest")
for i in range(0,33,2):
 key=obj.shape_key_add(name="Swim %02d"%i)
 key.data.foreach_set("co",[q for p in geometry(tau*i/32)[0] for q in p])
 for step in (-2,0,2):
  key.value=int(step==0);key.keyframe_insert("value",frame=i+1+step)
b.ops.object.camera_add(location=(0,-10,-1.7),rotation=(pi/2+.168,0,0))
s.camera=b.context.object
s.camera.data.type='ORTHO';s.camera.data.ortho_scale=5.1
for x,y,z,power,color in [(-3,-4,5,530,(1,.68,.72)),(2,2,3,770,(.34,.83,1)),(2,-2,-1,125,(.64,.36,1))]:
 b.ops.object.light_add(type='POINT',location=(x,y,z))
 l=b.context.object.data;l.energy=power;l.color=color;l.shadow_soft_size=1.5
s.frame_set(1)
b.ops.wm.save_as_mainfile(filepath=str(out/"Medusa.blend"))
atlas=Image.new("RGBA",(384*8,512*4))
for i in range(32):
 s.frame_set(i+1);s.render.filepath=str(out/f'{i}.png')
 b.ops.render.render(write_still=True)
 atlas.paste(Image.open(s.render.filepath),((i%8)*384,(i//8)*512))
atlas.save(out/'medusa.webp',quality=93,method=5)
