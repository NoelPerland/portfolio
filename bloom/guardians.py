"""Blender 4.5 Cycles. Three animated predators, looking toward positive X."""
import bpy as b, sys, os
from math import sin, cos, pi, tau
from pathlib import Path
from PIL import Image
out=Path(sys.argv[-1]).resolve();out.mkdir(exist_ok=True)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine="CYCLES";s.cycles.samples=6;s.cycles.max_bounces=2
s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=320;s.render.resolution_percentage=100
s.render.fps=12;s.frame_end=12
s.world=b.data.worlds.new("Sea");s.world.color=(.2,.25,.4)
b.ops.object.camera_add(location=(0,0,9));s.camera=b.context.object;s.camera.data.type='ORTHO';s.camera.data.ortho_scale=5.6
for pos,color,power in [((-3,2,4),(1,.65,.52),560),((1,-3,1),(.38,.7,1),420),((2,2,.8),(1,.36,.15),330)]:
 b.ops.object.light_add(type='POINT',location=pos);l=b.context.object.data;l.color=color;l.energy=power;l.shadow_soft_size=1.6
mats=[]
for name,rgb,power in [('Scale',(.57,.024,.054),.32),('Belly',(1,.41,.105),.48),('Stripe',(.06,.018,.08),.15),('Pearl',(1,.7,.37),1.2),('Pupil',(.008,.003,.022),0),('Iris',(.9,.071,.02),1.5),('Spine',(.91,.18,.46),.5),('Ivory',(.81,.52,.62),.2)]:
 m=b.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=power;p.inputs['Roughness'].default_value=.31
 mats.append(m)
def geometry(id,t):
 v=[];f=[];ids=[]
 def grid(m,n,xyz,col):
  base=len(v)
  for j in range(n+1):
   for i in range(m+1):
    v.append(xyz(i/m,j/n))
    if i*j:
     k=base+j*(m+1)+i
     f.append((k-m-2,k-m-1,k,k-1));ids.append(col(i,j) if callable(col) else col)
 def orb(x,y,z,w,h,d,m):
  grid(24,16,lambda u,l:(x+w*sin(pi*l)*cos(tau*u),y+h*sin(pi*l)*sin(tau*u),z+d*cos(pi*l)),m)
 def eye(x,y,z,k):
  for i,(w,h,d,col) in enumerate([(1,1,.57,2),(.84,.84,.6,3),(.45,.7,.6,4),(.16,.16,.12,3)]):
   orb(x+(.06 if i==3 else 0),y+(.06 if i==3 else 0),z+(.62*k if i==3 else .06*i),w*k,h*k,d*k,col)
 if id==0:
  for i in range(14):
   a=tau*i/14
   def spine(x,u):
    r=.7+u*(1.55 if i%2 else 1.14)+.13*sin(t+3*a)*u;w=.21*(1-u)*sin(x*tau)+u*u*.16*sin(t*2+a)
    return (r*cos(a)-w*sin(a),r*sin(a)+w*cos(a),.28+.3*cos(x*tau)*(1-u)+.34*sin(u*pi+t))
   grid(10,12,spine,lambda i,j:3 if j>9 else 2 if j in (6,7) else 1)
  orb(0,0,0,1.3,1.22,.91,0)
  for j in range(24):
   a=tau*j/24
   orb(cos(a),sin(a),.51,.114,.114,.126,3 if j%2 else 1)
  eye(.19,0,.91,.65)
 elif id==1:
  for side in (-1,1):
   def fin(x,u):
    return ((x-.5)*2.65*(1-u)**1.35+.34-1.42*u*u,side*u*2.52,.23*sin(pi*x)+u*.83*cos(t-u*2.8)+.22*sin(pi*u))
   grid(40,40,fin,lambda i,j:3 if i>38 or i<2 else 1 if i>31 else 2 if i in (27,28,29) or j%12==1 else 0)
   for i in range(6):
    x,y,z=fin(.57,.19+.1*i)
    orb(x,y,z+.04,.07,.07,.06,3)
   grid(10,32,lambda x,u:(.65+.95*u,side*(.29+.26*sin(pi*u))+.18*(1-u)*cos(tau*x),.14+.15*u+.19*(1-u)*sin(tau*x)),1)
  grid(10,32,lambda x,u:(-.7-1.83*u,.37*u*sin(6*u-t)+.13*(1-u)*cos(tau*x),.18+.13*(1-u)*sin(tau*x)),1)
  orb(.06,0,.21,1.28,.61,.38,0)
  for side in (-1,1):eye(.7,side*.37,.5,.245)
 else:
  for i in range(10):
   side=(-1)**i;a=.009+(i//2)*.34
   def tent(x,u):
    w=.17*(1-u)**.75+.014
    return (-1.9*u*cos(a)+.21*sin(t+4*u+a)*u-w*cos(tau*x)*sin(a),side*((.7+1.6*u)*sin(a)+.36*u*sin(7*u-t+a)+w*cos(tau*x)*cos(a)),.3*sin(6*u+a+t)+w*sin(tau*x))
   grid(10,42,tent,lambda i,j:3 if j%6==0 else 6 if j>27 else 0)
  orb(.32,0,.13,1.3,1.09,.92,7)
  for j in range(12):
   a=j*tau/12
   def horn(x,u):
    d=.67+.72*u;w=.24*(1-u)
    return (.32+d*cos(a)+w*sin(a)*cos(x*tau),d*sin(a)-w*cos(a)*cos(x*tau),.63+w*sin(x*tau)+.22*sin(u*pi))
   grid(10,10,horn,lambda i,j:3 if j>6 else 6)
  eye(.49,0,1,.56)
 return v,f,ids
objs=[]
for i,name in enumerate(['Tidekeeper','Splitfin','Pale Crown']):
 v,f,ids=geometry(i,0)
 mesh=b.data.meshes.new(name);mesh.from_pydata(v,[],f)
 obj=b.data.objects.new(name,mesh);s.collection.objects.link(obj)
 for m in mats:mesh.materials.append(m)
 for face,mid in zip(mesh.polygons,ids):face.material_index=mid;face.use_smooth=True
 obj.shape_key_add(name="Rest")
 for j in range(13):
  key=obj.shape_key_add(name="Swim %02d"%j);key.data.foreach_set("co",[q for p in geometry(i,tau*j/12)[0] for q in p])
  for step in (-1,0,1):
   key.value=int(step==0);key.keyframe_insert("value",frame=j+1+step)
 objs.append(obj)
 obj.location.x=(i-1)*5.75
s.frame_set(1);b.ops.wm.save_as_mainfile(filepath=str(out/"Guardians.blend"))
atlas=Image.new("RGBA",(320*12,960))
for i,obj in enumerate(objs):
 s.camera.location.x=obj.location.x
 for j in range(12):
  s.frame_set(j+1);s.render.filepath=str(out/f'fish{i}-{j}.png');b.ops.render.render(write_still=True)
  atlas.paste(Image.open(s.render.filepath),(j*320,i*320))
atlas.save(out/'guardians.webp',quality=90,method=4)
