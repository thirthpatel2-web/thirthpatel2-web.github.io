"""Inflates simple silhouettes into 3D shapes, one for each project."""
import json, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from skimage import measure
N=640; C=N/2
def new(): im=Image.new('L',(N,N),0); return im,ImageDraw.Draw(im)
def disc(d,x,y,r,f=255): d.ellipse((x-r,y-r,x+r,y+r),fill=f)
def bar(d,pts,w,f=255):
    d.line(pts,fill=f,width=w,joint='curve')
    for p in pts: disc(d,*p,w/2,f)
def rr(d,b,r,f=255): d.rounded_rectangle(b,r,fill=f)
S={}
def shape(fn): im,d=new(); fn(d,im); S[fn.__name__]=im; return fn
@shape
def agentcheck(d,im):   # speech bubble with a tick
    rr(d,(70,100,570,430),90); d.polygon([(170,400),(160,560),(330,410)],fill=255); bar(d,[(205,268),(285,345),(440,185)],54,0)
@shape
def civiclens(d,im):    # public building
    d.polygon([(320,60),(590,215),(50,215)],fill=255); rr(d,(70,200,570,250),14)
    for x in (110,233,357,480): rr(d,(x,285,x+52,470),14)
    rr(d,(50,505,590,575),18)
@shape
def cascade(d,im):      # falling dominoes
    for x,a in ((50,8),(175,22),(300,38)):
        a=math.radians(a); w,h=92,400; q=[(0,0),(w,0),(w,-h),(0,-h)]
        d.polygon([(x+px*math.cos(a)-py*math.sin(a),540+px*math.sin(a)+py*math.cos(a)) for px,py in q],fill=255)
@shape
def niyantra(d,im):     # shield with a keyhole
    p=[(320,50),(560,130),(552,330),(490,460),(320,595),(150,460),(88,330),(80,130)]; d.polygon(p,fill=255); disc(d,320,265,62,0); d.polygon([(296,290),(344,290),(368,430),(272,430)],fill=0)
@shape
def booking(d,im):      # calendar with one day taken
    rr(d,(75,120,565,570),70); rr(d,(130,250,510,515),24,0)
    for x in (200,440): bar(d,[(x,70),(x,170)],46)
    disc(d,320,382,78)
@shape
def lineage(d,im):      # one thing leads to others
    bar(d,[(130,320),(300,320)],38); bar(d,[(300,320),(500,135)],38); bar(d,[(300,320),(500,505)],38); disc(d,130,320,92); disc(d,300,320,46); disc(d,505,130,84); disc(d,505,510,84)
@shape
def otsoc(d,im):        # lightning
    d.polygon([(385,40),(130,350),(300,350),(235,600),(510,265),(335,265)],fill=255)
@shape
def counterparty(d,im): # a spade, for the bluff
    d.polygon([(320,50),(545,320),(95,320)],fill=255); disc(d,200,365,122); disc(d,440,365,122); d.polygon([(320,330),(400,590),(240,590)],fill=255)
@shape
def iris(d,im):         # eye
    a=Image.new('L',(N,N),0); disc(ImageDraw.Draw(a),320,120+400,390); b=Image.new('L',(N,N),0); disc(ImageDraw.Draw(b),320,120,390)
    im.paste(Image.fromarray(np.minimum(np.array(a),np.array(b)))); disc(d,320,320,128,0); disc(d,320,320,78)
@shape
def disaster(d,im):     # cyclone
    for k in (0,math.pi):
        bar(d,[(320+math.cos(k+t*3.7)*(95+t*190),320+math.sin(k+t*3.7)*(95+t*190)) for t in np.linspace(0,1,60)],62)
    disc(d,320,320,125); disc(d,320,320,52,0)
@shape
def ethicamind(d,im):   # heart
    t=np.linspace(0,2*math.pi,200); d.polygon([(320+16*17*math.sin(a)**3,300-17*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))) for a in t],fill=255)
@shape
def jobs(d,im):         # briefcase
    rr(d,(215,90,425,300),50); rr(d,(268,146,372,260),18,0); rr(d,(60,190,580,545),64); d.rectangle((60,345,270,372),fill=0); d.rectangle((370,345,580,372),fill=0)
@shape
def federated(d,im):    # separate stores
    for x in (75,345):
        for y in (75,345): rr(d,(x,y,x+220,y+220),62)
@shape
def polyp(d,im):        # drop
    disc(d,320,395,185); d.polygon([(320,45),(478,300),(162,300)],fill=255); disc(d,255,430,46,0)
@shape
def twin(d,im):         # two linked rings
    for x in (225,415): disc(d,x,320,180)
    for x in (225,415): disc(d,x,320,102,0)
    for x in (225,415): d.arc((x-180,140,x+180,500),0,360,fill=255,width=76)
@shape
def road(d,im):         # traffic cone
    d.polygon([(282,60),(358,60),(490,480),(150,480)],fill=255); rr(d,(60,488,580,575),36); d.polygon([(236,215),(404,215),(420,268),(220,268)],fill=0); d.polygon([(196,345),(444,345),(460,398),(180,398)],fill=0)
@shape
def signal(d,im):       # rising bars
    for i,h in enumerate((140,250,370,510)): rr(d,(62+i*132,575-h,62+i*132+100,575),34)
@shape
def skills(d,im):       # arrow, up and right
    bar(d,[(130,510),(490,150)],92); bar(d,[(215,135),(505,135),(505,425)],92)
Z,R=5,60; blob=bytearray(); meta=[]
for name,im in S.items():
    a=np.pad(np.array(im)>127,70); d=nd.distance_transform_edt(a)-nd.distance_transform_edt(~a); d=nd.gaussian_filter(d,7)[::Z,::Z]; z=np.arange(-88,89,Z)
    f=nd.gaussian_filter(R-np.sqrt((R-np.clip(d,-200,R))[None]**2+(z[:,None,None]*1.)**2),1.9); v,t,_,_=measure.marching_cubes(f,0)
    p=np.stack([v[:,2]*Z,-v[:,1]*Z,v[:,0]*Z-88],1); p=(p-(p.max(0)+p.min(0))/2)/320; q=np.round(p*8000).astype('<i2')
    e=dict(ch=name,w=2,v=len(p),t=len(t),at=len(blob)); blob+=q.tobytes(); blob+=b'\0'*(-len(blob)%4); e['ti']=len(blob); blob+=t.astype('<u2').tobytes(); blob+=b'\0'*(-len(blob)%4); meta.append(e); assert len(p)<65536
open('icons.bin','wb').write(blob); json.dump(meta,open('icons.json','w')); print(len(meta),len(blob))
