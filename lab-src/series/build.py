import sys,json;sys.path.insert(0,'.')
from content import P,G
K='civiclens niyantra launch cascade booking lineage federated injection counterparty sentinel iris'.split()
ALT=['A stack of papers with a red VERIFIED stamp','A red emergency stop button on a yellow box','A filing cabinet with one drawer pulled out, empty','A row of black dominoes falling','A key rack with twenty hooks and one key left','Woven cloth with one motif in gold thread','Ten glass jars of marbles, two of them glowing','A red valve wheel held shut with a chain and padlock','Three playing cards. The one turned over says BLUFF','Two pressure gauges showing different readings','An architect’s city model with a wave reaching it']
eps="\n".join(f'<li class="ep" data-i="{i}"><button aria-haspopup="dialog"><img src="i/{K[i]}.webp" alt="{ALT[i]}" width="1600" height="900" loading="lazy"><span class="n">{n}</span><span class="t">{t}</span></button></li>' for i,(n,t,d,r,s) in enumerate(P))
data=json.dumps([dict(n=n,t=t,d=d,u=G+r,s=s,k=K[i],a=ALT[i]) for i,(n,t,d,r,s) in enumerate(P)],ensure_ascii=False)
fall="\n".join(f'<li><a href="{G}{r}">{n}</a>: {d}</li>' for n,t,d,r,s in P)
open('series/index.html','w',encoding='utf8',newline='\n').write(open('series/page.html',encoding='utf8').read().replace('%EPS%',eps).replace('%DATA%',data).replace('%FALL%',fall))
