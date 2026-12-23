nu,nv=1600,1000
u=np.linspace(0,2*np.pi,nu,endpoint=False);v=np.linspace(.0,np.pi*.862,nv);U,V=np.meshgrid(u,v)
# u=0 is straight ahead
dx,dy,dz=np.sin(U)*np.sin(V),-np.cos(U)*np.sin(V),np.cos(V)
p=2.25;n=(np.abs(dx)**p+np.abs(dy)**p+np.abs(dz)**p)**(1/p);x,y,z=dx/n,dy/n,dz/n
lat=np.arcsin(np.clip(dx,-1,1));lon=np.arctan2(dz,-dy)/(2*np.pi)%1;low=st(-.15,-1.0,z);x=x*(1-.17*low);front=np.clip(-y,0,1);y=y*np.where(y<0,1.12,1.22)-.10*low*front;z=z*1.17
f=-dy;X=np.arctan2(dx,f)/1.0   # angle round from the front, 0 ahead
zz=z
# visor outline as a signed distance, negative inside
top=.38-.05*X**2;bot=-.24+.17*np.abs(X)**1.3
sd=np.maximum(np.maximum(zz-top,bot-zz),(np.abs(X)-1.13)*.9);k=.10;q=np.stack([zz-top,bot-zz,(np.abs(X)-1.13)*.9]);sd=k*np.log(np.exp(q/k).sum(0))
off=np.zeros_like(x);vis=sd<0
off+=np.where(vis,.012,0)-.035*np.exp(-(sd/.013)**2)
off+=.045*st(.015,.05,sd)*(1-st(.10,.30,sd))*(zz>0)+.030*st(.015,.05,sd)*(1-st(.08,.2,sd))*(zz<=0)
# crown ridge, two swept channels, jaw line
crown=st(.42,.60,zz)
slot=np.zeros_like(x,bool)
def duct(cx,cz,w_,h_,tilt):
    global off,slot
    e=np.maximum(np.abs(np.abs(X)-cx)-w_,np.abs(zz-cz-tilt*(np.abs(X)-cx))-h_);slot|=e<-.004;off=off-.085*st(.010,-.012,e)+.030*st(.09,.012,e)*(zz>cz)*(e>.0)
duct(.30,-.72,.17,.024,.10);duct(.62,-.60,.10,.018,.32);duct(.36,.80,.10,.016,.0);duct(0,-.86,.10,.018,0)
# ear hubs
hub=np.hypot(np.abs(X)-1.62,(zz-.02)*1.0);off+=.030*(1-st(.120,.140,hub))-.022*np.exp(-((hub-.075)/.008)**2)
rim=st(np.pi*.845,np.pi*.862,V)
nrm=np.stack([x,y/1.2,z/1.3],-1);nrm/=np.linalg.norm(nrm,axis=-1,keepdims=True)
P=np.stack([x,y,z],-1)+nrm*off[...,None];co=P.reshape(-1,3)
i=np.arange(nv-1)[:,None]*nu+np.arange(nu)[None];j=np.arange(nv-1)[:,None]*nu+(np.arange(nu)[None]+1)%nu;F=np.stack([i,i+nu,j+nu,j],-1).reshape(-1,4)
strip=vis&(zz>top-.150);mz=np.zeros(x.shape,int);mz[vis]=1;mz[strip]=3;mz[np.abs(sd)<.015]=2;mz[slot]=2;mz[hub<.132]=2;mz[hub<.068]=5;mz[V>np.pi*.835]=2
mi=mz[:-1].reshape(-1)
