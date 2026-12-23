import sys;sys.path.insert(0,'.')
from content import P,G
O=[(0,'civiclens','CivicLens','Your records, only after you agree',1),(1,'niyantra','niyantra','A stop button for AI agents',0),(3,'cascade','Cascade','12 services. One falls.',0),(2,'launch','Launch check','The bot says it booked. Did it?',1),(4,'booking','Booking demo','Twenty ask. One gets it.',1),(5,'lineage','Lineage','Pays the original designer',1)]
A=''
for i,img,s,l,real in O:
    n,t,d,r,k=P[i];A+=f'<article id="{img}"><div class="card"><img src="i/{img}.webp" alt="" width="1280" height="984" loading="lazy"><h2 data-s="{s}">{n}</h2><p class="t" data-s="{l}">{t}</p><p class="d">{d}</p><p class="s">{k}</p><a class="b" href="{G}{r}">See the code<span class="v"> for {n}</span></a>'+('<p class="n">Now showing: the real project</p>' if real else '')+'</div></article>'
M=''.join(f'<li><a href="{G}{r}"><h3>{n}</h3><p>{t} {d}</p></a></li>' for n,t,d,r,k in P[6:])
open('stage/index.html','w',encoding='utf8',newline='\n').write(open('stage/page.html',encoding='utf8').read().replace('%ART%',A).replace('%MORE%',M))
