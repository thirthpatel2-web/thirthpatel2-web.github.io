# drapes a racing suit over the body with a cloth simulation, then saves it with its flat pattern coordinates
import bpy,numpy as np,time,os
t0=time.time();f='C:/Users/thirt/dev/tools/human/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
with bpy.data.libraries.load(f) as (a,b):b.objects=['GEO-body_male_realistic']
src=b.objects[0];sc.collection.objects.link(src)
def level(k):
    m=src.modifiers[0];m.levels=m.render_levels=k;bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(src.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.attributes
    co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);q=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',q);return co.reshape(-1,3),q.reshape(-1,4)
def crop(co,f,k):
    k=k[f].all(1);f=f[k];u,i=np.unique(f,return_inverse=True);return co[u],i.reshape(-1,4)
def nbr(f,n):
    e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,3]],f[:,[3,0]]]);e.sort(1);k,c=np.unique(e[:,0].astype(np.int64)<<32|e[:,1],return_counts=True);E=np.stack([k>>32,k&0xffffffff],1);return E,np.bincount(E.ravel(),minlength=n).astype(float),np.unique(E[c==1])
def smooth(co,E,deg,it,w=.5):
    for _ in range(it):co=co+w*(np.stack([(np.bincount(E[:,0],co[E[:,1],q],len(co))+np.bincount(E[:,1],co[E[:,0],q],len(co)))/deg for q in range(3)],1)-co)
    return co
def normal(co,f):
    x=np.cross(co[f[:,2]]-co[f[:,0]],co[f[:,3]]-co[f[:,1]]);N=np.stack([sum(np.bincount(f[:,i],x[:,q],len(co)) for i in range(4)) for q in range(3)],1);return N/np.linalg.norm(N,axis=1,keepdims=True)
def obj(n,co,f):
    me=bpy.data.meshes.new(n);me.from_pydata(co.tolist(),[],f.tolist());o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
bc,bf=level(1);bc,bf=crop(bc,bf,(bc[:,2]>.80)&(np.abs(bc[:,0])<.44));E,dg,_=nbr(bf,len(bc));bc=smooth(bc,E,dg,6)
sc_,sf=level(2);sc_,sf=crop(sc_,sf,(sc_[:,2]>.88)&(sc_[:,2]<1.468)&(np.abs(sc_[:,0])<.405));n=len(sc_);E,dg,edge=nbr(sf,n);s=smooth(sc_,E,dg,55);N=normal(s,sf)
z=s[:,2];s=s+N*(.013+.007*np.clip((1.36-z)/.2,0,1))[:,None];s=smooth(s,E,dg,8);rest=s.copy();N=normal(s,sf);print('cloth points',n,flush=True)
body=obj('body',bc,bf);body.modifiers.new('c','COLLISION');body.collision.thickness_outer=.004;body.collision.cloth_friction=12
suit=obj('suit',s,sf);g=suit.vertex_groups.new(name='pin');g.add(edge.tolist(),1,'REPLACE')
m=suit.modifiers.new('cl','CLOTH');c=m.settings;c.quality=7;c.mass=.25;c.tension_stiffness=30;c.compression_stiffness=30;c.shear_stiffness=12;c.bending_stiffness=.9;c.tension_damping=12;c.compression_damping=12;c.shear_damping=8;c.bending_damping=.8;c.air_damping=2.5;c.vertex_group_mass='pin';c.pin_stiffness=1;c.shrink_min=-.055;c.shrink_max=-.055
m.collision_settings.collision_quality=3;m.collision_settings.distance_min=.003;m.collision_settings.use_self_collision=False;m.point_cache.frame_start=1;m.point_cache.frame_end=40
for fr in range(1,33):sc.frame_set(fr)
dep=bpy.context.evaluated_depsgraph_get();me=suit.evaluated_get(dep).to_mesh();co=np.empty(n*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);print('moved mm',round(float(np.linalg.norm(co-rest,axis=1).mean()*1000),1),round(float(np.linalg.norm(co-rest,axis=1).max()*1000),1),'time',round(time.time()-t0),flush=True)
np.savez('suit.npz',co=co,f=sf,rest=rest,rn=N,body=bc,bf=bf)
