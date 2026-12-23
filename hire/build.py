# Fills page.html with the shared project facts and writes index.html. Run: python build.py
import sys, pathlib
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / 'lab-src')); sys.dont_write_bytecode = True
from content import P, G
IMG = {'CivicLens':('civiclens',1288,578,'The CivicLens lab turning one department’s raw record into the shared format'),'Booking demo':('booking',1800,1008,'Two chats side by side. One customer is booked for 10:00, the other is offered other times'),
 'agent-launch-check':('agentcheck',1560,510,'A report showing a bot that said a booking was cancelled while it was still saved'),'Lineage':('lineage',1760,1220,'A Lineage pattern page crediting two designers'),
 'Federated search':('federated',975,726,'Chart: the hit rate drops as data is split into more parts, less so when searches are routed'),'Counterparty':('counterparty',1280,706,'Chart: answers about each vendor get more accurate as more deals are seen')}
# One red room for each project: everything is red except the thing that matters.
ROOM = {'CivicLens':('civiclens','A red wall of filing drawers. One drawer is open, with a white folder standing in it'),
 'niyantra':('niyantra','Red tools locked inside a red mesh cabinet with a white padlock'),
 'agent-launch-check':('agentcheck','A red hotel desk with a wall of red keys behind it. One key is white'),
 'Cascade Failure Env':('cascade','A row of red slabs like dominoes, with a white one falling onto the next'),
 'Booking demo':('booking','Rows of red chairs with a single white chair among them'),
 'Lineage':('lineage','A red weaving workshop with one white cloth on the loom'),
 'Federated search':('federated','A red library with one white book pulled halfway out'),
 'Alert injection':('alert','Shelves of red telephones. One of them is white, with its receiver off the hook'),
 'Counterparty':('counterparty','A row of closed red boxes on a red table, with one open white box'),
 'SentinelTwin':('sentineltwin','Two identical machines side by side, one red and one white'),
 'IRIS':('iris','A red model of a coastal city on a table, with one white lighthouse')}
ROLE = {'ai':['agent-launch-check','niyantra','Federated search','Alert injection','Counterparty','Lineage','Cascade Failure Env'],'full':['CivicLens','Booking demo','Lineage','IRIS'],'back':['Booking demo','CivicLens','Cascade Failure Env','IRIS'],'sec':['niyantra','Alert injection','SentinelTwin','agent-launch-check']}
work = ''
for i, (n, t, d, r, s) in enumerate(P):
    tags = ' '.join(f'data-{k}="{v.index(n)}"' for k, v in ROLE.items() if n in v)
    room, about = ROOM[n]
    pic = f'<div class="pic"><img src="r-{room}.webp" srcset="r-{room}-s.webp 800w, r-{room}.webp 1800w" sizes="(max-width:900px) 92vw, 62vw" width="1800" height="1012" alt="{about}" loading="lazy"></div>'
    real = ''
    if n in IMG:
        f, w, h, alt = IMG[n]; real = f'<a class="b real" href="{f}.webp" data-w="{w}" data-h="{h}" data-alt="{alt}" aria-label="See the real screen of {n}">See the real screen</a>'
    work += f'<li class="pr" style="view-transition-name:p{i}" data-i="{i}" {tags}>{pic}<div class="tx"><h3>{t}</h3><p><b>{n}.</b> {d}</p><p class="by">{s}</p><a class="b" href="{G}{r}" aria-label="See the code for {n}">See the code</a>{real}</div></li>\n'
use = {}
for n, _, _, _, s in P:
    for x in s.split(', '): use.setdefault(x, []).append(n)
top = sorted(use.items(), key=lambda kv: -len(kv[1]))
skills = ''.join(f'<tr><th scope="row">{k}</th><td>{", ".join(v)}</td></tr>' for k, v in top if len(v) > 1 or k in ('Node.js','TypeScript','Docker','PyTorch','MCP'))
page = (here / 'page.html').read_text(encoding='utf8')
for k, v in {'%WORK%': work, '%SKILLS%': skills}.items(): page = page.replace(k, v)
(here / 'index.html').write_text(page, encoding='utf8', newline='\n')
