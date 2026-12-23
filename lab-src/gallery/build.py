import sys;sys.path.insert(0,'.')
from content import P,G
O=[(0,'civiclens','CivicLens','Your records, only after you agree',1),(1,'niyantra','niyantra','A stop button for AI agents',0),(3,'cascade','Cascade','12 services. One falls.',0),(2,'launch','Launch check','The bot says it booked. Did it?',1),(4,'booking','Booking demo','Twenty ask. One gets it.',1),(5,'lineage','Lineage','Pays the original designer',1)]
A=''
for i,img,s,l,real in O:
    n,t,d,r,k=P[i];w,h=dict(civiclens=(880,495),launch=(880,288),booking=(880,493),lineage=(808,560)).get(img,(0,0));A+=f'<article id="{img}"><div class="card"><img class="art" src="i/{img}.webp" alt="" width="1024" height="1520" loading="lazy"><div class="label">'+(f'<figure><img src="i/{img}-real.webp" alt="Screenshot of {n}" width="{w}" height="{h}" loading="lazy"><figcaption>The real project</figcaption></figure>' if real else '')+f'<h2>{n}</h2><p class="t">{t}</p><p class="d">{d}</p><p class="s">{k}</p><a class="b" href="{G}{r}">See the code<span class="v"> for {n}</span></a></div></div></article>'
M=''.join(f'<li><a href="{G}{r}"><h3>{n}</h3><p>{t} {d}</p></a></li>' for n,t,d,r,k in P[6:])
open('gallery/index.html','w',encoding='utf8',newline='\n').write(open('gallery/page.html',encoding='utf8').read().replace('%ART%',A).replace('%MORE%',M))
