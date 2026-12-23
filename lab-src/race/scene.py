import bpy,numpy as np,sys,math,os,time
from mathutils import Vector as Ve
A=sys.argv[sys.argv.index('--')+1:];RW,RH,SP=map(int,A[:3]);OUT=A[3];YAW=[float(q) for q in A[4].split(',')];CX,CZ,SPAN=[float(q) for q in A[5].split(',')];HERE=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
root=bpy.data.objects.new('r',None);sc.collection.objects.link(root)
def mk(n,co,F,uv=None):
    me=bpy.data.meshes.new(n);me.vertices.add(len(co));me.loops.add(F.size);me.polygons.add(len(F));me.vertices.foreach_set('co',np.asarray(co,np.float32).ravel());me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel());me.polygons.foreach_set('loop_start',np.arange(len(F))*4);me.polygons.foreach_set('loop_total',np.full(len(F),4));me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.update()
    if uv is not None:me.uv_layers.new(name='uv').data.foreach_set('uv',uv.astype(np.float32).ravel())
    o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);o.parent=root;return o
def tex(t,f,nc=False):
    i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'{HERE}/tex/{f}');i.interpolation='Cubic'
    if nc:i.image.colorspace_settings.name='Non-Color'
    return i.outputs[0]
def mat(col,rough,metal=0,coat=0,bump=0,sc_=40,rv=.35):
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new
    if isinstance(col,str):L(tex(t,col),b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=(*col,1)
    b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.04;c=t.nodes.new('ShaderNodeTexCoord');x=t.nodes.new('ShaderNodeTexNoise');x.inputs['Scale'].default_value=3;x.inputs['Detail'].default_value=12;L(c.outputs['Object'],x.inputs['Vector']);r=t.nodes.new('ShaderNodeMapRange');r.inputs[1].default_value=.35;r.inputs[2].default_value=.7;r.inputs[3].default_value=rough*(1-rv);r.inputs[4].default_value=rough*(1+rv)+.01;L(x.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Roughness'])
    if bump:z=t.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=sc_;z.inputs['Detail'].default_value=5;L(c.outputs['Object'],z.inputs['Vector']);w=t.nodes.new('ShaderNodeBump');w.inputs['Strength'].default_value=bump;w.inputs['Distance'].default_value=.006;L(z.outputs[0],w.inputs['Height']);L(w.outputs[0],b.inputs['Normal'])
    return m
# ---- suit
d=np.load('suit.npz');co,F,rest,rn=d['co'],d['f'],d['rest'],d['rn'];uv=np.stack([(rest[:,0]+.42)/.84,(rest[:,2]-.88)/.60],1)
suit=mk('suit',co,F,uv[F]);suit.data.attributes.new('bk','FLOAT','POINT').data.foreach_set('value',st(.12,.42,rn[:,1]).astype(np.float32));s=suit.modifiers.new('s','SUBSURF');s.levels=s.render_levels=2
m=bpy.data.materials.new('suit');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;at=t.nodes.new('ShaderNodeAttribute');at.attribute_name='bk';mx=t.nodes.new('ShaderNodeMix');mx.data_type='RGBA';L(at.outputs['Fac'],mx.inputs[0]);L(tex(t,'suit.png'),mx.inputs[6]);mx.inputs[7].default_value=(.413,.0015,.0021,1)
tc=t.nodes.new('ShaderNodeTexCoord');n1=t.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=9;n1.inputs['Detail'].default_value=8;L(tc.outputs['Object'],n1.inputs['Vector']);hs=t.nodes.new('ShaderNodeHueSaturation');mr=t.nodes.new('ShaderNodeMapRange');mr.inputs[1].default_value=.3;mr.inputs[2].default_value=.7;mr.inputs[3].default_value=.82;mr.inputs[4].default_value=1.08;L(n1.outputs[0],mr.inputs[0]);L(mr.outputs[0],hs.inputs['Value']);L(mx.outputs[2],hs.inputs['Color']);L(hs.outputs[0],b.inputs['Base Color'])
b.inputs['Roughness'].default_value=.62;b.inputs['Sheen Weight'].default_value=.12;b.inputs['Sheen Roughness'].default_value=.4;b.inputs['Specular IOR Level'].default_value=.38
bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.65;bu.inputs['Distance'].default_value=.0022;L(tex(t,'suit_h.png',True),bu.inputs['Height']);n2=t.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=34;n2.inputs['Detail'].default_value=6;n2.inputs['Distortion'].default_value=.8;L(tc.outputs['Object'],n2.inputs['Vector']);b2=t.nodes.new('ShaderNodeBump');b2.inputs['Strength'].default_value=.30;b2.inputs['Distance'].default_value=.006;L(n2.outputs[0],b2.inputs['Height']);L(b2.outputs[0],bu.inputs['Normal']);L(bu.outputs[0],b.inputs['Normal']);suit.data.materials.append(m)
# ---- balaclava neck under the helmet
nk=mk('neck',d['body'],d['bf']);nk.modifiers.new('s','SUBSURF').render_levels=1;nk.data.materials.append(mat((.02,.02,.022),.8))
# ---- stand-up collar with an overlapping tab
na,nz=240,14;pts=[];uvs=[]
for side in(0,1):
    for k in range(nz):
        q=k/(nz-1);q=1-q if side else q
        for i in range(na+1):
            a=2*np.pi*i/na;fr=np.cos(a);sp=1.10-.10*q;puff=.0016*np.sin(7*a+3*q)+.003*np.sin(np.pi*q);R_=(.080*sp+puff-(.0050 if side else 0),.074*sp+puff-(.0050 if side else 0));pts.append((R_[0]*np.sin(a),-.030-R_[1]*np.cos(a)-.004*q*fr,1.418+.012*(1-fr)*.8+q*(.043-.004*fr)))
gi=lambda k,i:k*(na+1)+i;cf=np.array([(gi(k,i),gi(k,i+1),gi(k+1,i+1),gi(k+1,i)) for k in range(2*nz-1) for i in range(na)]);cl=mk('collar',np.array(pts),cf);cl.modifiers.new('s','SUBSURF').render_levels=1;cl.data.materials.append(mat((.014,.014,.016),.70,bump=.035,sc_=700))
# ---- helmet
exec(open('helm_geo.py').read());Uu=((u/(2*np.pi)+.5)%1);uu=np.broadcast_to(Uu,x.shape).ravel()[F];uu=np.where((uu.max(1,keepdims=True)-uu.min(1,keepdims=True)>.5)&(uu<.5),uu+1,uu);vv=(z.ravel()[F]+1.25)/2.5
h=mk('helmet',co,F,np.stack([uu,vv],-1));h.data.polygons.foreach_set('material_index',mi)
vz=mat((.30,.27,.24),.035,1,1,rv=.2);vb=vz.node_tree.nodes['Principled BSDF'];vb.inputs['Thin Film Thickness'].default_value=235;vb.inputs['Thin Film IOR'].default_value=1.7
for q in[mat('helmet.png',.24,0,1,bump=.03,sc_=200),vz,mat((.010,.010,.011),.5,bump=.2,sc_=90),mat('helmet.png',.42,0,.12),mat((.013,.013,.015),.36),mat((.5,.5,.52),.25,1)]:h.data.materials.append(q)
K=.1262;h.scale=(K,K,K*1.0);h.location=(0,-.050,1.590)
bpy.ops.mesh.primitive_torus_add(major_radius=.50,minor_radius=.09,major_segments=128,minor_segments=32,location=(0,.08,-1.0));r_=bpy.context.object;r_.scale=(.95,1.12,.75);r_.parent=h;r_.data.materials.append(h.data.materials[2]);[setattr(p_,'use_smooth',True) for p_ in r_.data.polygons]
# ---- light: a photo studio, one big soft key, two strips that draw the edges
T=Ve((0,-.05,1.42))
def area(loc,s,pw,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=pw;l.color=col;l.shape='RECTANGLE';l.size=s;l.size_y=sy or s;a=bpy.data.objects.new('l',l);sc.collection.objects.link(a);a.location=Ve(loc)+T;a.rotation_euler=(-Ve(loc)).to_track_quat('-Z','Y').to_euler()
area((-1.35,-1.25,1.05),.6,46,(1,.97,.93),1.1);area((1.45,.35,.45),.22,34,(1,1,1),1.4);area((-1.35,.95,.3),.22,30,(.9,.95,1),1.4);area((1.0,-1.8,.0),1.0,9,(.92,.96,1),1.2);area((0,.4,1.5),1.0,14)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;tt=w.node_tree;e=tt.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(HERE+'/../bl/tex/studio.hdr');tt.links.new(e.outputs[0],tt.nodes['Background'].inputs[0]);tt.nodes['Background'].inputs[1].default_value=.35
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;cam.location=(CX,-3.4,CZ+.02);cam.rotation_euler=(Ve((CX,-.05,CZ))-cam.location).to_track_quat('-Z','Y').to_euler();cd.sensor_fit='HORIZONTAL';cd.lens=36/(SPAN/3.35)
sc.render.engine='CYCLES';c=sc.cycles;c.device='CPU';c.samples=SP;c.adaptive_threshold=.02;c.use_denoising=True;c.max_bounces=6;sc.render.film_transparent=True;sc.render.resolution_x,sc.render.resolution_y=RW,RH;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.color_mode='RGBA'
if os.environ.get('HELM'):
    for o_ in(suit,nk,cl):o_.hide_render=True
    root.location=(0,.05,0);h.location=(0,0,1.590)
for q in YAW:root.rotation_euler=(0,0,math.radians(q));sc.render.filepath=f'{OUT}_{int(q):03d}.png';t0=time.time();bpy.ops.render.render(write_still=True);print('DONE',q,round(time.time()-t0,1),flush=True)
