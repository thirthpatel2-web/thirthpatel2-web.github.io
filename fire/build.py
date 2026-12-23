# Fills page.html with the shared project facts and writes index.html. Run: python build.py
import sys, pathlib
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / 'lab-src')); sys.dont_write_bytecode = True
from content import P, G
IMG = {'CivicLens':'civiclens','Booking demo':'booking','agent-launch-check':'agentcheck','Lineage':'lineage','Federated search':'federated','Counterparty':'counterparty'}
KIND = {'niyantra':'sec','Alert injection':'sec','SentinelTwin':'sec','CivicLens':'sys','Cascade Failure Env':'sys','Booking demo':'sys','IRIS':'sys'}
WORD = {'ai':'AI','sys':'Systems','sec':'Security'}
rows = ''
for n, t, d, r, s in P:
    k = KIND.get(n, 'ai'); pic = f'<img src="{IMG[n]}.webp" width="336" height="140" alt="">' if n in IMG else '<i></i>'
    rows += f'''<li class="{k}" data-k="{k}"><h3><button aria-expanded="false" aria-controls="d-{r.lower()}"><span>{n}</span><small>{WORD[k]}</small></button></h3><div class="band" aria-hidden="true"><div>{f'<b>{t}</b>{pic}'*8}</div></div><div class="more" id="d-{r.lower()}"><div><p><strong>{t}</strong> {d}</p><p class="by">{s}</p><a class="b" href="{G}{r}" aria-label="See the code for {n}">See the code</a></div></div></li>\n'''
seen = []
for *_, s in P:
    for x in s.split(', '):
        if x not in seen: seen.append(x)
page = (here / 'page.html').read_text(encoding='utf8')
for k, v in {'%ROWS%': rows, '%TOOLS%': ' / '.join(seen) + ' / ', '%LIST%': ', '.join(seen)}.items(): page = page.replace(k, v)
(here / 'index.html').write_text(page, encoding='utf8', newline='\n')
