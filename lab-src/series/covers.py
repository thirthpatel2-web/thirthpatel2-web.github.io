# Photoreal still lifes, one per project. Rendered with real light transport (Cycles).
import bpy,math,random,sys,os
from mathutils import Vector as V
A=sys.argv[sys.argv.index('--')+1:];RW,RH,SP=map(int,A[:3]);WANT=A[3].split(',');OUT=A[4];HERE=os.path.dirname(os.path.abspath(__file__));tau=math.tau
def reset():
    global S;bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';c=S.cycles;c.device='CPU';c.samples=SP;c.adaptive_threshold=.03;c.use_denoising=True;c.max_bounces=8;c.transparent_max_bounces=12;c.sample_clamp_indirect=6;S.render.resolution_x,S.render.resolution_y=RW,RH;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;t=w.node_tree;e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(HERE+'/tex/studio.hdr');t.links.new(e.outputs[0],t.nodes['Background'].inputs[0]);t.nodes['Background'].inputs[1].default_value=.10
def mat(col,rough=.4,metal=0,coat=0,trans=0,bump=0,scale=40,var=.12,emit=0,ior=1.45,sss=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];n=t.nodes.new;L=t.links.new
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.06;b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=ior;b.inputs['Subsurface Weight'].default_value=sss
    if emit:b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    c=n('ShaderNodeTexCoord');x=n('ShaderNodeTexNoise');x.inputs['Scale'].default_value=2.3;x.inputs['Detail'].default_value=10;L(c.outputs['Object'],x.inputs['Vector']);r=n('ShaderNodeMapRange');r.inputs[1].default_value=.3;r.inputs[2].default_value=.72;r.inputs[3].default_value=max(.02,rough-var*.5);r.inputs[4].default_value=min(1,rough+var);L(x.outputs[0],r.inputs[0]);L(r.outputs[0],b.inputs['Roughness'])
    if bump:
        y=n('ShaderNodeTexNoise');y.inputs['Scale'].default_value=scale;y.inputs['Detail'].default_value=6;L(c.outputs['Object'],y.inputs['Vector']);u=n('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.01;L(y.outputs[0],u.inputs['Height']);L(u.outputs[0],b.inputs['Normal'])
    return m
def scan(k,s=1,tint=None,rmul=1,val=1):
    m=bpy.data.materials.new(k);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links.new;c=t.nodes.new('ShaderNodeTexCoord');p=t.nodes.new('ShaderNodeMapping');p.inputs['Scale'].default_value=(s,s,s);L(c.outputs['Object'],p.inputs[0])
    def im(x,nc):
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'{HERE}/tex/{k}_{x}.jpg');i.projection='BOX';i.projection_blend=.2;L(p.outputs[0],i.inputs[0])
        if nc:i.image.colorspace_settings.name='Non-Color'
        return i
    d=im('d',0);h=t.nodes.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=val;L(d.outputs[0],h.inputs['Color']);o=h
    if tint:x=t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[7].default_value=(*tint,1);L(h.outputs[0],x.inputs[6]);L(x.outputs[2],b.inputs['Base Color'])
    else:L(h.outputs[0],b.inputs['Base Color'])
    q=t.nodes.new('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=rmul;L(im('r',1).outputs[0],q.inputs[0]);L(q.outputs[0],b.inputs['Roughness']);n=t.nodes.new('ShaderNodeNormalMap');L(im('n',1).outputs[0],n.inputs['Color']);L(n.outputs[0],b.inputs['Normal']);return m
def fin(m,b=0,seg=3,smooth=True):
    o=bpy.context.object
    if m:o.data.materials.append(m)
    if b:x=o.modifiers.new('b','BEVEL');x.width=b;x.segments=seg;x.limit_method='ANGLE';x.angle_limit=.6
    if smooth:
        for p in o.data.polygons:p.use_smooth=True
        if b:o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def box(l,s,m,b=.02,r=(0,0,0)):bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=r);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,rotation=False);return fin(m,b)
def cyl(l,r,h,m,b=.01,rot=(0,0,0),n=96,r2=None):
    if r2 is None:bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=n,location=l,rotation=rot)
    else:bpy.ops.mesh.primitive_cone_add(radius1=r,radius2=r2,depth=h,vertices=n,location=l,rotation=rot)
    return fin(m,b)
def ball(l,r,m,sc=(1,1,1)):bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=64,ring_count=32,location=l);o=bpy.context.object;o.scale=sc;return fin(m)
def tor(l,R,r,m,rot=(0,0,0)):bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=128,minor_segments=24,location=l,rotation=rot);return fin(m)
def lathe(P,l,m,n=96,sub=0):
    vs=[(r*math.cos(a/n*tau),r*math.sin(a/n*tau),z) for r,z in P for a in range(n)];f=[(i*n+a,i*n+(a+1)%n,i*n+n+(a+1)%n,i*n+n+a) for i in range(len(P)-1) for a in range(n)];me=bpy.data.meshes.new('l');me.from_pydata(vs,[],f);o=bpy.data.objects.new('l',me);S.collection.objects.link(o);o.location=l;bpy.context.view_layer.objects.active=o;fin(m,.012 if not sub else 0)
    if sub:x=o.modifiers.new('s','SUBSURF');x.levels=x.render_levels=sub
    return o
def text(s,l,size,m,ex=.004,rot=(0,0,0),al='CENTER',b=.001):
    bpy.ops.object.text_add(location=l,rotation=rot);o=bpy.context.object;o.data.body=s;o.data.size=size;o.data.extrude=ex;o.data.bevel_depth=b;o.data.align_x=al;o.data.align_y='CENTER';o.data.font=bpy.data.fonts.load(HERE+'/../lab/anton.ttf');o.data.materials.append(m);return o
def light(l,to,size,p,c=(1,1,1),sy=None):
    d=bpy.data.lights.new('l','AREA');d.energy=p;d.color=c;d.shape='RECTANGLE';d.size=size;d.size_y=sy or size;o=bpy.data.objects.new('l',d);S.collection.objects.link(o);o.location=l;o.rotation_euler=(V(to)-V(l)).to_track_quat('-Z','Y').to_euler();return o
def cam(l,to,mm=70,f=2.8,focus=None):
    d=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',d);S.collection.objects.link(o);S.camera=o;o.location=l;o.rotation_euler=(V(to)-V(l)).to_track_quat('-Z','Y').to_euler();d.lens=mm*.76;d.dof.use_dof=True;d.dof.aperture_fstop=f;d.dof.focus_distance=(V(focus or to)-V(l)).length
def table(k='wood',s=.35,val=.55,wall=True,rmul=.75,tint=None):
    bpy.ops.mesh.primitive_plane_add(size=60);fin(scan(k,s,tint,rmul,val),smooth=False)
    if wall:bpy.ops.mesh.primitive_plane_add(size=60,location=(0,11,0),rotation=(tau/4,0,0));fin(scan('wall',.18,None,1,.32),smooth=False)
def rig(k=1,warm=(1,.86,.7),rim=(1,.42,.16),at=(0,0,1)):light((-5,-2.5,6),at,2.6,620*k,warm);light((5.5,4.5,3.2),at,1,520*k,rim,4);light((0,-7,3),at,5,70*k,(.6,.75,1))
STEEL=lambda r=.28:mat((.55,.56,.58),r,1,bump=.05);BRASS=lambda r=.24:mat((.80,.52,.20),r,1,bump=.04);BLACK=lambda r=.42:mat((.012,.012,.014),r,bump=.06);REDP=lambda r=.22:mat((.62,.012,.008),r,0,coat=.7,bump=.02);PAPER=lambda c=(.82,.77,.68):mat(c,.85,bump=.10,scale=90)
def civiclens():
    table();rig();R=random.Random(3);inkm=mat((.03,.03,.04),.8)
    for k in range(26):box((.2+R.uniform(-.05,.05),.2+R.uniform(-.05,.05),.012+k*.022),(3.1,4.1,.018),PAPER((.80,.75,.66)) if k%5 else PAPER((.62,.42,.24)),.002,(0,0,R.uniform(-.05,.05)))
    z=.60
    for i in range(9):box((.1-R.random()*.35,1.6-i*.27,z),(2.1-R.random()*.8,.04,.0006),inkm,0)
    red=mat((.55,.015,.01),.6);tor((.85,-1.05,z),.52,.022,red).scale=(1,1,.06);tor((.85,-1.05,z),.42,.012,red).scale=(1,1,.06);text('VERIFIED',(.85,-1.05,z+.001),.30,red,.0005,(0,0,.22),b=0)
    a=V((2.15,-.55,.0));lathe([(0,0),(.55,0),(.56,.05),(.56,.24),(.5,.34),(.2,.42),(.13,.55),(.13,.95),(.2,1.12),(.34,1.35),(.38,1.6),(.33,1.86),(.18,2.0),(0,2.03)],a,mat((.10,.028,.012),.2,coat=1,bump=.03),n=48,sub=2);tor(a+V((0,0,.40)),.24,.035,BRASS());tor(a+V((0,0,.27)),.55,.022,BRASS())
    cam((-1.4,-7.8,4.3),(.7,-.2,.75),62,2.2,(1.0,-1.0,.6))
def niyantra():
    table('steel',.25,.45,rmul=.9);rig(1.05);Y=mat((.80,.46,.012),.36,coat=.4,bump=.10,scale=25);box((.6,0,.75),(2.6,2.6,1.5),Y,.14);box((.6,0,1.53),(2.3,2.3,.05),mat((.75,.42,.01),.38,coat=.3,bump=.08),.02)
    for x in(-1,1):
        for y in(-1,1):cyl((.6+x*1.0,y*1.0,1.57),.09,.06,STEEL(),.012);box((.6+x*1.0,y*1.0,1.602),(.13,.022,.006),BLACK(),0,(0,0,x*y*.6+.3))
    cyl((.6,0,1.62),.86,.12,mat((.86,.62,.02),.4,bump=.03),.02);cyl((.6,0,1.78),.42,.34,STEEL(.2),.01);lathe([(0,2.32),(.35,2.31),(.6,2.25),(.74,2.12),(.77,1.98),(.72,1.90),(.5,1.88),(0,1.88)],(.6,0,0),REDP(.16),n=48,sub=2)
    k=BLACK();
    for i,ch in enumerate('EMERGENCY STOP'):
        a=tau*.75+(i-6.5)*-.155-tau/2*0;a=-tau/4+(i-6.5)*.155;text(ch,(.6+.79*math.cos(a),.79*math.sin(a),1.685),.15,k,.001,(0,0,a+tau/4),b=0)
    cyl((2.35,0,.7),.11,1.2,BLACK(),.01,(0,tau/4,0));cam((-1.7,-6.9,4.5),(.35,0,1.35),70,2.6,(.55,-.6,2.1))
def launch():
    rig(.9,at=(.5,0,2));G=mat((.115,.135,.12),.42,.3,bump=.05);st=STEEL(.25)
    light((1.1,-1.0,5.2),(1.1,-.6,2),.8,60,(1,.5,.25));bpy.ops.mesh.primitive_plane_add(size=60);fin(scan('wood',.35,None,.8,.4),smooth=False)
    for c in range(-3,4):
        for r in range(4):
            op=(c==1 and r==2);x,z=c*1.62,.62+r*1.18;y=-1.75 if op else 0
            box((x,1.0,z),(1.62,1.9,1.18),G,.01) if not op else None
            box((x,y-.02,z),(1.52,.09,1.08),G,.03);box((x,y-.085,z+.24),(.62,.03,.24),st,.02);box((x,y-.105,z+.24),(.52,.01,.16),PAPER((.8,.12,.05)) if op else PAPER(),0);cyl((x,y-.19,z-.1),.035,.6,st,.008,(0,tau/4,0));[cyl((x+q,y-.11,z-.1),.03,.17,st,.005,(tau/4,0,0)) for q in(-.26,.26)]
            if op:
                box((x,-.83,z-.5),(1.42,1.75,.03),G,.004);[box((x+q*.71,-.83,z-.12),(.03,1.75,.74),G,.004) for q in(-1,1)];box((x,1.9,z),(1.6,.05,1.16),BLACK(),0);[box((x+q*.8,1,z),(.03,1.9,1.18),G,0) for q in(-1,1)]
    cam((-1.5,-7.4,5.6),(.75,-.3,2.55),60,2.4,(1.6,-1.75,3))
def cascade():
    table(val=.42);rig(1.1,at=(0,0,.8));B=mat((.012,.012,.014),.13,coat=1,bump=.015);pip=mat((.86,.80,.70),.4);hot=REDP(.14);n=12;R=random.Random(5)
    for i in range(n):
        x=-4.4+i*.86;y=.9*math.sin(i*.42)-.25;yaw=.36*math.cos(i*.42);lean=[1.12,1.10,1.07,1.03,.97,.86,.66,.40,.13,0,0,0][i];h=2.0;w=.3
        e=bpy.data.objects.new('e',None);S.collection.objects.link(e);e.location=(x+w/2,y,0);e.rotation_euler=(0,lean,yaw);o=box((-w/2,0,h/2),(w,1.02,h),hot if i==0 else B,.055);o.parent=e;q=box((-w-.001,0,h/2),(.008,.86,.024),pip,0);q.parent=e
        for half in(0,1):
            for (a,b) in [[(0,0)],[(-1,1),(1,-1)],[(-1,1),(0,0),(1,-1)],[(-1,1),(1,1),(-1,-1),(1,-1)],[(-1,1),(1,1),(-1,-1),(1,-1),(0,0)],[(-1,1),(1,1),(-1,0),(1,0),(-1,-1),(1,-1)]][R.randrange(6)]:s=ball((-w-.002,a*.26,h*(.25+.5*half)+b*.26),.075,pip,(.12,1,1));s.parent=e
    cam((-3.6,-8.2,3.5),(.25,0,.85),58,2.6,(1.6,-.4,1.3))
def booking():
    rig(1.9,at=(.6,0,2.4));bpy.ops.mesh.primitive_plane_add(size=60,location=(0,.3,0),rotation=(tau/4,0,0));fin(scan('wall',.2,None,1,.35),smooth=False);wd=scan('wood',.45,None,.6,.75);box((.6,.1,2.4),(6.6,.3,4.1),wd,.05);b=BRASS()
    for r in range(4):
        for c in range(5):
            x,z=-1.9+c*1.25,3.95-r*.98;cyl((x,-.1,z),.11,.05,b,.01,(tau/4,0,0));cyl((x,-.24,z),.026,.3,b,.006,(tau/4,0,0));ball((x,-.39,z),.045,b);text(str(r*5+c+1),(x,-.062,z+.26),.2,mat((.75,.62,.42),.5),.003,(tau/4,0,0))
            if (r,c)==(1,3):
                y=-.30;tor((x,y,z-.12),.15,.018,STEEL(.2),(tau/4,0,.5));f=cyl((x+.02,y-.02,z-.52),.27,.05,b,.012,(tau/4,0,.12));text('9',(x+.02,y-.058,z-.52),.34,mat((.02,.008,.004),.7),.006,(tau/4,0,.12));k=STEEL(.22);tor((x-.12,y+.06,z-.36),.09,.024,k,(tau/4,0,-.2));cyl((x-.14,y+.06,z-.80),.027,.72,k,.004,(0,.05,0));[box((x-.07,y+.06,z-1.05-q*.1),(.12,.035,.055),k,.006) for q in(0,1)]
    cam((-1.2,-7.2,2.9),(.7,0,2.35),64,2.2,(1.85,-.3,2.5))
def lineage():
    rig(1.0,at=(0,0,0));N=58;sp=.13;col=[mat(c,.75,bump=.5,scale=60,var=.05) for c in[(.33,.018,.012),(.70,.62,.50),(.035,.03,.035),(.48,.12,.02)]];gold=mat((.95,.58,.16),.22,1,bump=.25,scale=80);D=lambda i,j:abs((i%14)-6.5)+abs((j%14)-6.5)
    def strand(pts,m,r):
        c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;c.use_fill_caps=True;c.resolution_u=3;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
        for q,p in zip(s.bezier_points,pts):q.co=p;q.handle_left_type=q.handle_right_type='AUTO'
        o=bpy.data.objects.new('c',c);S.collection.objects.link(o);c.materials.append(m)
    w=lambda x,y:.22*math.sin(x*.7+y*.4)+.12*math.sin(y*1.1-x*.3);warp=mat((.05,.035,.03),.8,bump=.5,scale=60)
    for i in range(N):x=(i-N/2)*sp;strand([(x,(j-N/2)*sp,w(x,(j-N/2)*sp)+(.034 if (i+j)%2 else -.034)) for j in range(N)],warp,.05)
    for j in range(N):
        y=(j-N/2)*sp;run=[];last=None
        for i in range(N):
            d=D(i,j);inn=abs(i-35.5)+abs(j-34.5)<7;k=4 if inn else 0 if d<3 else 1 if d<5 else 3 if d<6.6 else 2;x=(i-N/2)*sp;p=(x,y,w(x,y)+(-.034 if (i+j)%2 else .05)+(.03 if inn else 0))
            if last is not None and k!=last:run.append(p);strand(run,gold if last==4 else col[last],.058);run=[p]
            else:run.append(p)
            last=k
        strand(run,gold if last==4 else col[last],.058)
    cam((-1.2,-5.4,4.4),(.45,.25,0),84,1.8,(.85,.75,.1))
def federated():
    table(val=.4);rig(.9,at=(.4,.5,1));gl=mat((.96,.98,1),.02,0,trans=1,ior=1.45,var=.02);R=random.Random(2);ms=[mat(c,.06,0,coat=1,trans=t,var=.03) for c,t in[((.05,.16,.42),.4),((.10,.28,.55),.5),((.5,.55,.6),.7)]];hot=mat((1,.36,.04),.1,0,coat=1,emit=5);lid=STEEL(.3);MB={}
    for i in range(10):
        r=i//5;x=-3.6+(i%5)*1.75+(r*.85);y=-.3+r*1.85;lit=i in(3,6);lathe([(0,.02),(.60,.02),(.66,.08),(.66,1.35),(.60,1.5),(.50,1.58),(.50,1.72),(.45,1.72),(.45,1.57),(.55,1.48),(.605,1.34),(.605,.11),(.56,.07),(0,.07)],(x,y,0),gl);cyl((x,y,1.76),.54,.16,lid,.025)
        z=.2;pts=[]
        for t in range(62):
            best=None
            for u in range(46):
                a=R.random()*tau;q=math.sqrt(R.random())*.465;X,Y=q*math.cos(a),q*math.sin(a);zz=.19
                for s in pts:
                    d=(X-s.x)**2+(Y-s.y)**2
                    if d<.0557:zz=max(zz,s.z+math.sqrt(.0557-d))
                if best is None or zz<best.z:best=V((X,Y,zz))
            pts.append(best)
        for k,p in enumerate(pts):
            m=hot if lit and k%3==0 else ms[k%3]
            if m not in MB:MB[m]=ball((0,0,-50),.118,m).data
            o=bpy.data.objects.new('m',MB[m]);S.collection.objects.link(o);o.location=V((x,y,0))+p
    cam((-2.3,-8.0,3.4),(.5,.4,.75),58,2.4,(1.6,-.8,.9))
def injection():
    rig(1.05,at=(.5,0,2));bpy.ops.mesh.primitive_plane_add(size=60,location=(0,1.6,0),rotation=(tau/4,0,0));fin(scan('wall',.2,None,1,.5),smooth=False);p=mat((.16,.19,.20),.45,.6,bump=.25,scale=14);cyl((0,.6,2),.55,24,p,0,(0,tau/4,0))
    for x in(-1.3,2.7):
        cyl((x,.6,2),.95,.24,p,.03,(0,tau/4,0));[cyl((x-.18,.6+.78*math.cos(a/10*tau),2+.78*math.sin(a/10*tau)),.085,.16,STEEL(.3),.01,(0,tau/4,0),6) for a in range(10)]
    cyl((.7,.6,2),.85,1.5,p,.08,(0,tau/4,0));cyl((.7,-.35,2),.36,1.1,p,.04,(tau/4,0,0));cyl((.7,-1.1,2),.09,1.2,STEEL(.25),.01,(tau/4,0,0));r=REDP(.3);Y=-1.55;tor((.7,Y,2),1.2,.1,r,(tau/4,0,0));cyl((.7,Y,2),.24,.24,r,.04,(tau/4,0,0))
    for a in range(5):q=a/5*tau+.3;cyl((.7+.68*math.cos(q),Y,2+.68*math.sin(q)),.062,1.0,r,.01,(0,tau/4-q,0))
    ch=STEEL(.22);q0=.3+tau*3/5
    for k in range(15):t=k/14;tor((.7+1.2*math.cos(4.0+t*1.35),Y-.16-.05*math.sin(t*3.14),2+1.2*math.sin(4.0+t*1.35)-.42*math.sin(t*math.pi)),.095,.027,ch,(tau/4 if k%2 else .3,.4,t*2)).scale=(1.45,.9,1)
    L=(.75,Y-.3,.10);light((2.6,-4,-.2),L,1.2,110,(1,.8,.6));box(L,(.62,.24,.52),BRASS(.28),.05);u=tor((L[0],L[1],L[2]+.28),.2,.045,STEEL(.12),(tau/4,0,0));u.scale=(1,1.5,1);cyl((L[0],L[1]-.125,L[2]-.02),.06,.02,BLACK(),.004,(tau/4,0,0));cam((-2.1,-8.2,2.7),(.35,-.6,1.12),64,2.4,(.7,-1.8,1.0))
def counterparty():
    table('wood',.35,.3);rig(1.0,at=(.3,0,.5));bpy.ops.mesh.primitive_plane_add(size=30,location=(0,0,.004));fin(mat((.012,.075,.045),.95,bump=.5,scale=220),smooth=False);iv=mat((.86,.82,.74),.35,coat=.3,bump=.02);rd=mat((.45,.012,.01),.4,coat=.3);bk=BLACK(.3)
    for i in range(3):
        x=-1.15+i*1.55;up=i==1;e=(0,-.0 if not up else 0,-.12+i*.11);o=box((x,-.45,.03+i*.004),(1.28,1.85,.018),iv,.006,e);c=rd if not up else iv
        if not up:
            box((x,-.45,.041+i*.004),(1.12,1.69,.004),rd,0,e)
            for a in range(-4,5):
                for b in range(-6,7):
                    if (a+b)%2:v=V((a*.125,b*.128,0));v.rotate(o.rotation_euler);box((x+v.x,-.45+v.y,.0445+i*.004),(.06,.06,.002),iv,0,(0,0,tau/8+e[2]))
        else:text('BLUFF',(x,-.45,.045),.52,rd,.001,(0,0,tau/4+e[2]),b=0)
    R=random.Random(8)
    for (sx,sy,n,m) in[(2.9,.35,11,rd),(2.35,1.35,7,bk),(3.35,1.5,15,iv),(-2.7,1.2,4,bk)]:
        for k in range(n):
            x,y=sx+R.uniform(-.03,.03),sy+R.uniform(-.03,.03);cyl((x,y,.055+k*.092),.42,.086,m,.015);
            for a in range(6):q=a/6*tau+R.random()*.1+k;box((x+.392*math.cos(q),y+.392*math.sin(q),.055+k*.092),(.064,.16,.088),iv if m!=iv else rd,.008,(0,0,q))
    cam((-1.9,-6.6,4.2),(.75,.25,.3),66,2.2,(.4,-.6,.05))
def sentinel():
    rig(1.0,at=(.3,0,2));bpy.ops.mesh.primitive_plane_add(size=60,location=(0,.35,0),rotation=(tau/4,0,0));fin(scan('steel',.22,(.6,.62,.66),.9,.55),smooth=False);face=mat((.86,.83,.76),.5,bump=.02);k=BLACK();gl=mat((1,1,1),.01,0,trans=1,ior=1.1,var=.01)
    for x,ang,warn in[(-1.15,.6,0),(2.05,-.95,1)]:
        tr=(tau/4,0,0);cyl((x,.1,2.1),1.42,.5,BRASS(.22),.06,tr);cyl((x,-.16,2.1),1.25,.04,face,0,tr);tor((x,-.22,2.1),1.32,.09,BRASS(.16),tr)
        for i in range(41):
            a=tau*(.625-.75*i/40);L=.2 if i%5==0 else .1;m=mat((.7,.02,.01),.5) if i>32 else k;box((x+(1.12-L/2)*math.cos(a),-.185,2.1+(1.12-L/2)*math.sin(a)),(L,.008,.034 if i%5==0 else .016),m,0,(0,-a,0));
            if i%5==0:text(str(i*2+i//2*0),(x+.78*math.cos(a),-.185,2.1+.78*math.sin(a)),.19,m,.001,tr,b=0)
        a=tau/4+ang;box((x+.36*math.cos(a),-.215,2.1+.36*math.sin(a)),(1.1,.014,.045),REDP(.3),.004,(0,-a,0));cyl((x,-.23,2.1),.11,.07,BRASS(),.015,tr);text('BAR',(x,-.185,1.55),.17,k,.001,tr,b=0);ball((x,-.16,2.1),1.24,gl,(1,.14,1));cyl((x,.1,.35),.2,.9,BRASS(),.02);cyl((x,.1,.66),.32,.28,BRASS(),.02,(0,0,0),6)
    light((2.05,-2.2,3.4),(2.05,0,2.1),.5,45,(1,.25,.1));cam((-2.0,-8.6,2.5),(.35,0,1.95),64,2.2,(2.0,-.2,2.1))
def iris():
    rig(1.15,at=(.3,.3,.5));table('wood',.35,.4);R=random.Random(4);w=mat((.80,.78,.74),.6,bump=.05,scale=30,sss=.05);warm=mat((1,.52,.16),.5,emit=6);box((.4,.4,.12),(8.4,6.0,.24),mat((.70,.67,.62),.7,bump=.05),.03)
    wat=mat((.10,.34,.44),.03,0,trans=.93,ior=1.33,var=.01);n=190;vs=[];f=[]
    for j in range(n+1):
        for i in range(n+1):
            x=-3.75+8.3*i/n;y=-2.55+5.9*j/n;d=x+1.75+.3*math.sin(y*1.1);cr=1.05*math.exp(-(d*1.15)**2)*(.85+.15*math.sin(y*3));vs.append((x,y,.40+cr*(1 if d<0 else math.exp(-d*1.4))+.035*math.sin(x*7+y*3)+.025*math.sin(y*11-x*4)+.012*math.sin(x*15+y*9)+.008*math.sin(x*23-y*17)))
    f=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)];b0=len(vs);vs+=[(x,y,.245) for x,y,z in vs];f+=[tuple(b0+q for q in reversed(p)) for p in f[:n*n]]
    for a in range(n):f+=[(a+1,a,b0+a,b0+a+1),(n*(n+1)+a,n*(n+1)+a+1,b0+n*(n+1)+a+1,b0+n*(n+1)+a),(a*(n+1),(a+1)*(n+1),b0+(a+1)*(n+1),b0+a*(n+1)),((a+1)*(n+1)+n,a*(n+1)+n,b0+a*(n+1)+n,b0+(a+1)*(n+1)+n)]
    me=bpy.data.meshes.new('w');me.from_pydata(vs,[],f);o=bpy.data.objects.new('w',me);S.collection.objects.link(o);me.materials.append(wat);[setattr(p,'use_smooth',p.index<n*n) for p in me.polygons]
    for i in range(13):
        for j in range(14):
            if i%4==3 or j%5==4:continue
            x=-.95+i*.40;y=-2.3+j*.41;h=.3+R.random()*.7+1.75*R.random()*math.exp(-((x-1.9)**2+(y-.7)**2)*.42);s=.29+R.random()*.06;box((x,y,.24+h/2),(s,s,h),w,.008)
            if h>1.0:box((x,y,.24+h+.09),(s*.6,s*.6,.18),w,.006)
            if R.random()>.5:[box((x-s/2-.002,y+R.uniform(-.09,.09),.5+R.random()*max(.02,h-.4)),(.006,.05,.035),warm,0) for _ in range(5)]
    cam((-3.9,-8.6,4.4),(.2,.1,.6),62,2.8,(-.3,-1.6,.8))
names=dict(civiclens=civiclens,niyantra=niyantra,launch=launch,cascade=cascade,booking=booking,lineage=lineage,federated=federated,injection=injection,counterparty=counterparty,sentinel=sentinel,iris=iris)
import time,traceback
for k in (names if WANT==['all'] else WANT):
    try:reset();names[k]();S.render.filepath=f'{OUT}/{k}.png';t=time.time();bpy.ops.render.render(write_still=True);print('DONE',k,round(time.time()-t,1),flush=True)
    except Exception:traceback.print_exc();print('FAILED',k,flush=True)
