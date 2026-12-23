import cv2,numpy as np,os
from PIL import Image
W,H=1800,1560;b=cv2.imread('../me/bag_cut.png',-1).astype(np.float32)/255;a=b[...,3];a=np.clip((a-.12)/.6,0,1);a=cv2.GaussianBlur(cv2.erode(a,np.ones((3,3))),(0,0),.8);c=b[...,:3]
k=2.42;M=np.float32([[k,0,900-445*k],[0,k,389-292*k]]);pm=np.dstack([c*a[...,None],a]);p=cv2.warpAffine(pm,M,(W,H),flags=cv2.INTER_LANCZOS4).clip(0,1);al=p[...,3:];c=np.where(al>.004,p[...,:3]/np.maximum(al,.004),0).clip(0,1)
c=(c+.45*(c-cv2.GaussianBlur(c,(0,0),2.2))).clip(0,1)                      # recover crispness after enlarging
s=cv2.GaussianBlur(al[...,0],(0,0),7);R=np.float32([[1,0,-12],[0,1,5]]);L=np.float32([[1,0,12],[0,1,5]]);rim=sum(np.clip(s-cv2.warpAffine(s,m,(W,H)),0,1) for m in(R,L))[...,None]*al
lum=c.mean(2,keepdims=True);c=(c**1.10*.96+rim*np.array([1,.99,.97])*.42*np.clip(lum*1.4,.1,1)).clip(0,1)
Image.fromarray((np.dstack([c[...,::-1],al])*255).round().astype(np.uint8)).save('race/i/me.webp',quality=88,method=4)
d='../f1/driver2_000.png' if os.path.exists('../f1/driver2_000.png') else None
if d:Image.open(d).save('race/i/driver.webp',quality=90,method=4)
n=0
for i in range(36):
    f=f'../f1/spin2/s_{i*10:03d}.png'
    if os.path.exists(f) and os.path.getsize(f)>1000:
        try:Image.open(f).save(f'race/i/s/{i:02d}.webp',quality=84,method=3);n+=1
        except Exception:pass
print('driver',bool(d),'spin',n,[ (f,os.path.getsize('race/i/'+f)//1000) for f in os.listdir('race/i') if f.endswith('webp')])
