# Fills page.html with the shared project facts and writes index.html. Run: python build.py
import sys, pathlib
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / 'lab-src')); sys.dont_write_bytecode = True
from content import P, G
IMG = {'CivicLens':('civiclens',1100,494,'The CivicLens lab turning one department’s raw record into the shared format'),'Booking demo':('booking',1100,616,'Two chats side by side. One customer is booked for 10:00, the other is offered other times'),
 'agent-launch-check':('agentcheck',1100,360,'A report showing a bot that said a booking was cancelled while it was still saved'),'Lineage':('lineage',1100,762,'A Lineage pattern page crediting two designers'),
 'Federated search':('federated',1000,760,'Chart: the hit rate drops as data is split into more parts, less so when searches are routed'),'Counterparty':('counterparty',730,370,'Chart: answers about each vendor get more accurate as more deals are seen')}
SAY = {'niyantra':('1 command','stops the agent, and it stays stopped after a restart'),'Cascade Failure Env':('298 of 298','possible starts are tested, and each one can be won'),'Alert injection':('7 in 20','runs were tricked. With a fixed rule in place, none were'),
 'SentinelTwin':('1 copy','of every sensor, so an attack looks different from a fault'),'IRIS':('1 live map','for risk levels, early warnings and evacuation plans')}
ROLE = {'ai':['agent-launch-check','niyantra','Federated search','Alert injection','Counterparty','Lineage','Cascade Failure Env'],'full':['CivicLens','Booking demo','Lineage','IRIS'],'back':['Booking demo','CivicLens','Cascade Failure Env','IRIS'],'sec':['niyantra','Alert injection','SentinelTwin','agent-launch-check']}
work = ''
for i, (n, t, d, r, s) in enumerate(P):
    tags = ' '.join(f'data-{k}="{v.index(n)}"' for k, v in ROLE.items() if n in v)
    if n in IMG:
        f, w, h, alt = IMG[n]; pic = f'<div class="pic"><img src="{f}.webp" width="{w}" height="{h}" alt="{alt}" loading="lazy"></div>'
    else: pic = f'<div class="pic say"><b>{SAY[n][0]}</b><span>{SAY[n][1]}</span></div>'
    work += f'<li class="pr" style="view-transition-name:p{i}" data-i="{i}" {tags}>{pic}<div class="tx"><h3>{t}</h3><p><b>{n}.</b> {d}</p><p class="by">{s}</p><a class="b" href="{G}{r}" aria-label="See the code for {n}">See the code</a></div></li>\n'
use = {}
for n, _, _, _, s in P:
    for x in s.split(', '): use.setdefault(x, []).append(n)
top = sorted(use.items(), key=lambda kv: -len(kv[1]))
skills = ''.join(f'<tr><th scope="row">{k}</th><td>{", ".join(v)}</td></tr>' for k, v in top if len(v) > 1 or k in ('Node.js','TypeScript','Docker','PyTorch','MCP'))
page = (here / 'page.html').read_text(encoding='utf8')
for k, v in {'%WORK%': work, '%SKILLS%': skills}.items(): page = page.replace(k, v)
(here / 'index.html').write_text(page, encoding='utf8', newline='\n')
