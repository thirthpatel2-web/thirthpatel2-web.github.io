import json,numpy as np,cv2
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
f=TTFont('anton.ttf');gs=f.getGlyphSet();cm=f.getBestCmap();W=14.;out=[];y=0.;rows=[]
def flat(ch):
    p=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(p);cs=[];c=[]
    for op,a in p.value:
        if op=='moveTo': c=[a[0]]
        elif op=='lineTo': c.append(a[0])
        elif op=='qCurveTo':
            pts=list(a);cur=c[-1]
            for i in range(len(pts)-1):
                q=pts[i];e=pts[i+1] if i==len(pts)-2 else ((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2)
                for t in np.linspace(0,1,9)[1:]: c.append(((1-t)**2*cur[0]+2*t*(1-t)*q[0]+t*t*e[0],(1-t)**2*cur[1]+2*t*(1-t)*q[1]+t*t*e[1]))
                cur=e
        elif op=='closePath': cs.append(c)
    return [np.array(x,float) for x in cs]
for word in ('PATEL','THIRTH'):          # bottom row first
    gap=45;x=0;g=[]
    for ch in word:
        cs=flat(ch);lo=min(c[:,0].min() for c in cs);hi=max(c[:,0].max() for c in cs)
        for c in cs: c[:,0]+=x-lo
        x+=hi-lo+gap;g.append((ch,cs))
    s=W/(x-gap);top=0;row=[]
    for ch,cs in g:
        cs=[c*s+[0,y] for c in cs];top=max(top,max(c[:,1].max() for c in cs))
        allp=np.vstack(cs);mn,mx=allp.min(0),allp.max(0);k=80
        im=np.zeros((int((mx[1]-mn[1])*k)+4,int((mx[0]-mn[0])*k)+4),np.uint8)
        area=lambda c:abs(np.dot(c[:,0],np.roll(c[:,1],1))-np.dot(c[:,1],np.roll(c[:,0],1)))/2
        cs.sort(key=area,reverse=True)
        for i,c in enumerate(cs): cv2.fillPoly(im,[((c-mn)*k+2).astype(np.int32)],0 if i else 255)
        d=cv2.distanceTransform(im,cv2.DIST_L2,5);_,r,_,p=cv2.minMaxLoc(d)
        row.append(dict(ch=ch,c=[np.round(c,3).tolist() for c in cs],box=[*np.round(mn,3).tolist(),*np.round(mx,3).tolist()],p=[round((p[0]-2)/k+mn[0],3),round((p[1]-2)/k+mn[1],3)],r=round(r/k,3)))
    rows.append(row);y=top+.42
json.dump(dict(w=W,h=round(y-.42,3),letters=rows[1]+rows[0]),open('title/glyphs.json','w'))
for l in rows[1]+rows[0]: print(l['ch'],'contours',len(l['c']),'hole radius',l['r'])
print('height',round(y-.42,2))
