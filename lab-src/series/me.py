import cv2,numpy as np
from PIL import Image
o=cv2.imread('../me/arms_cut.png',-1).astype(np.float32)/255;a=o[...,3];a=np.where(a<.04,0,a);y,x=np.where(a>.5);y0,y1,x0,x1=y.min()-6,o.shape[0],x.min()-6,x.max()+8;o=o[y0:y1,x0:x1];a=a[y0:y1,x0:x1]
a=cv2.erode(a,np.ones((3,3)));a=cv2.GaussianBlur(a,(0,0),.7);c=np.clip(o[...,:3],0,1);h,w=a.shape;lum=c.mean(2,keepdims=True)
c=c**1.16*np.array([.86,.94,1.],np.float32);u=np.linspace(0,1,w)[None,:,None];c=c*(.80+.24*u)
s=cv2.GaussianBlur(a,(0,0),4);M=np.float32([[1,0,-7],[0,1,4]]);rim=np.clip(s-cv2.warpAffine(s,M,(w,h)),0,1)*a
c=c+rim[...,None]*np.array([.22,.55,1.])*.75*np.clip(lum*1.5-.25,0,1)
v=np.linspace(0,1,h)[:,None,None];c=np.clip(c*(1-.5*np.clip((v-.74)/.26,0,1)),0,1)
Image.fromarray(np.dstack([c[...,::-1]*255,a*255]).astype(np.uint8)).save('series/i/me.webp',quality=92)
