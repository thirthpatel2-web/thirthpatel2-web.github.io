import sys;sys.path.insert(0,'.')
from content import P,G
li="\n".join(f'<li id="p{i+1}"><h3>{n}</h3><p class="t">{t}</p><p>{d}</p><a href="{G}{r}">Code<span class="v"> for {n}</span></a><small>{s}</small></li>' for i,(n,t,d,r,s) in enumerate(P))
tape=" ".join(f'<span>{n}</span><i></i>' for n,*_ in P)
open('race/index.html','w',encoding='utf8',newline='\n').write(open('race/page.html',encoding='utf8').read().replace('%LI%',li).replace('%TAPE%',tape))
