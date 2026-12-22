import sys,glob,os
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
D='assets/'; N=['agent-launch-check','civiclens','cascade-failure-env','niyantra','booking-demo','lineage']
def one(j):
    name,fr,ms,q=j; im=[Image.open(f) for f in fr]; mode='RGBA' if 'cards' in name else 'RGB'; im=[i.convert(mode) for i in im]
    im[0].save(D+name+'.webp',save_all=True,append_images=im[1:],duration=ms,loop=0,quality=q,method=4); return name,os.path.getsize(D+name+'.webp')//1024
if __name__=='__main__':
    c=sorted(glob.glob('cframes/*.webp')); jobs=[('hero',sorted(glob.glob('frames/*.webp')),50,62)]+[('cards/'+n,c[i*56:i*56+56],70,74) for i,n in enumerate(N)]
    with ProcessPoolExecutor(4) as p: print(list(p.map(one,jobs)))
