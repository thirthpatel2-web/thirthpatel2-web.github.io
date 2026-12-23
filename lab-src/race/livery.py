import numpy as np,cv2,math
from PIL import Image,ImageDraw,ImageFont,ImageFilter
def font(px,w=125):
    f=ImageFont.truetype('archivo.ttf',int(px));ax=f.get_variation_axes();f.set_variation_by_axes([900 if a['maximum']>200 else w for a in ax]);return f
RED,WH,BK=(172,5,7),(238,236,230),(14,14,16)
# ---- suit: metres across the chest -> pixels
W=5000;X0,X1,Z0,Z1=-.42,.42,.88,1.48;S=W/(X1-X0);H=round((Z1-Z0)*S);p=lambda x,z:((x-X0)*S,(Z1-z)*S)
C=Image.new('RGB',(W,H),RED);B=Image.new('L',(W,H),110);d,b=ImageDraw.Draw(C),ImageDraw.Draw(B)
def poly(P,c,h=None,both=True):
    for s in((1,-1) if both else (1,)):
        q=[p(s*x,z) for x,z in P];d.polygon(q,fill=c)
        if h is not None:b.polygon(q,fill=h)
def seam(P,both=True,st=True):
    for s in((1,-1) if both else (1,)):
        q=[p(s*x,z) for x,z in P];b.line(q,fill=55,width=11,joint='curve')
        if st:
            for o in(-15,15):
                for i in range(len(q)-1):
                    (ax,ay),(bx,by)=q[i],q[i+1];L=math.hypot(bx-ax,by-ay);nx,ny=-(by-ay)/L*o,(bx-ax)/L*o
                    for k in range(int(L//17)):
                        u,v=k*17/L,(k*17+10)/L;ln=[(ax+(bx-ax)*u+nx,ay+(by-ay)*u+ny),(ax+(bx-ax)*v+nx,ay+(by-ay)*v+ny)];b.line(ln,fill=165,width=4)
poly([(.095,1.48),(.40,1.30),(.42,1.20),(.36,1.255),(.205,1.375),(.075,1.445)],WH);poly([(.075,1.4405),(.205,1.3705),(.36,1.2505),(.42,1.1955),(.42,1.186),(.355,1.241),(.20,1.361),(.072,1.431)],BK)
poly([(.128,1.235),(.180,1.285),(.20,1.15),(.21,.88),(.118,.88),(.108,1.06)],BK);poly([(.120,1.235),(.128,1.235),(.108,1.06),(.118,.88),(.110,.88),(.100,1.06)],WH)
seam([(.124,1.235),(.104,1.06),(.114,.88)]);seam([(.075,1.443),(.205,1.373),(.36,1.253),(.42,1.198)]);seam([(.176,1.415),(.188,1.33),(.180,1.27),(.200,1.14)])
def text(t,x,z,w,c,rot=0,patch=None,hgt=.7,cap=None):
    f=font(400);l,t0,r,bt=f.getbbox(t);m=Image.new('L',(r-l+40,bt-t0+40),0);ImageDraw.Draw(m).text((20-l,20-t0),t,font=f,fill=255);k=w*S/m.width;hh=m.height*k*(1 if cap is None else cap);m=m.resize((round(w*S),round(hh)),Image.LANCZOS)
    pw,ph=round(m.width+.012*S),round(m.height+.010*S);L=Image.new('L',(pw,ph),0);L.paste(m,((pw-m.width)//2,(ph-m.height)//2))
    if patch:pm=Image.new('L',(pw,ph),0);ImageDraw.Draw(pm).rounded_rectangle((0,0,pw-1,ph-1),14,fill=255);pm=pm.rotate(rot,expand=True,resample=Image.BICUBIC)
    L=L.rotate(rot,expand=True,resample=Image.BICUBIC);x_,y_=p(x,z);o=(round(x_-L.width/2),round(y_-L.height/2))
    if patch:C.paste(patch,o,pm);B.paste(175,o,pm)
    C.paste(c,o,L);B.paste(205,o,L)
text('THIRTH',-.0665,1.268,.113,WH);text('PATEL',.0635,1.268,.105,WH)
text('CivicLens',-.0680,1.338,.082,BK,patch=WH);text('niyantra',.0680,1.338,.076,WH,patch=BK)
text('Cascade',-.060,1.205,.066,WH);text('Lineage',.060,1.205,.064,WH);text('IRIS',-.058,1.150,.045,BK,patch=WH);text('SentinelTwin',.060,1.150,.076,BK,patch=WH)
text('agent-launch-check',-.262,1.235,.115,WH,rot=57,patch=BK);text('Booking demo',.262,1.235,.100,WH,rot=-57,patch=BK)
# collar, storm flap and zip
d.rectangle((*p(-.42,1.48),*p(.42,1.4385)),fill=BK);d.rectangle((*p(-.42,1.4405),*p(.42,1.4365)),fill=WH);x0,y0=p(-.0055,1.44);x1,y1=p(.0055,.88);d.rectangle((x0,y0,x1,y1),fill=BK);b.rectangle((x0-30,y0,x1+30,y1),fill=150);b.rectangle((x0,y0,x1,y1),fill=85)
for k in range(int((y1-y0)/16)):o=k%2*10;b.rectangle((W/2-12+o,y0+k*16,W/2+2+o,y0+k*16+9),fill=230);d.rectangle((W/2-12+o,y0+k*16,W/2+2+o,y0+k*16+9),fill=(150,150,152))
C.save('tex/suit.png');B=np.asarray(B.filter(ImageFilter.GaussianBlur(2.2)),np.float32)/255
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);tw=np.sin((xx+yy)*2*np.pi/9.)*.5+.5;rib=np.random.default_rng(3).standard_normal((H,W)).astype(np.float32);cv2.imwrite('tex/suit_h.png',(np.clip(B*.80+tw*.10+cv2.GaussianBlur(rib,(0,0),1)*.06+.03,0,1)*65535).astype(np.uint16))
# ---- helmet: angle round from the front, height
W2=8192;H2=3200;q=lambda a,z:((a/(2*math.pi)+.5)*W2,(1.25-z)/2.5*H2);C=Image.new('RGB',(W2,H2),RED);d=ImageDraw.Draw(C)
def hp(P,c):
    for s in(1,-1):d.polygon([q(s*a,z) for a,z in P],fill=c)
# sweeping side flash, dark chin, crown band
hp([(.0,-.42),(.55,-.36),(1.20,-.02),(1.50,.10),(2.3,.34),(3.15,.40),(3.15,-1.3),(0,-1.3)],WH);hp([(.0,-.50),(.55,-.44),(1.22,-.12),(1.55,.0),(2.35,.22),(3.15,.27),(3.15,-1.3),(0,-1.3)],BK);hp([(1.9,-.10),(2.5,.08),(3.15,.12),(3.15,.04),(2.5,0),(1.95,-.18)],RED)
hp([(.0,1.25),(3.15,1.25),(3.15,.98),(0,.98)],WH)
hp([(-.02,.46),(.13,.46),(.22,.80),(.40,.985),(-.02,.985)],WH);hp([(.165,.46),(.205,.46),(.29,.78),(.50,.985),(.44,.985),(.255,.79)],WH)
def ht(t,a,z,w,c,cap=1.):
    f=font(400);l,t0,r,bt=f.getbbox(t);m=Image.new('L',(r-l+20,bt-t0+20),0);ImageDraw.Draw(m).text((10-l,10-t0),t,font=f,fill=255);k=w*W2/(2*math.pi)/m.width;m=m.resize((round(m.width*k),round(m.height*k*cap)),Image.LANCZOS);x,y=q(a,z);C.paste(c,(round(x-m.width/2),round(y-m.height/2)),m)
hp([(0,.44),(1.02,.44),(1.52,.33),(1.22,.10),(0,.10)],BK)   # sun strip above the visor
ht('THIRTH PATEL',0,.292,1.20,WH,.92)
for s in(1,-1):ht('THIRTH',s*1.98,.56,.70,WH)
ht('niyantra',0,-.555,.40,WH)
C=C.transpose(Image.FLIP_LEFT_RIGHT) if 0 else C;C.save('tex/helmet.png');Image.fromarray(np.vstack([np.asarray(Image.open('tex/suit.png').resize((1600,1143))),np.asarray(C.resize((1600,625)))])).save('livery.jpg',quality=90)
