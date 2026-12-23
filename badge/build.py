# Fills page.html with the shared project facts and writes index.html here and the main page one folder up. Run: python build.py
# The 3D badge is main.js, bundled with: npx esbuild main.js --bundle --format=esm --minify --outfile=app.js  (needs: npm i three esbuild)
import sys, pathlib
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / 'lab-src')); sys.dont_write_bytecode = True
from content import P, G
IMG = {'CivicLens':('civiclens',1100,494,'One department’s raw record next to the shared format'),'Booking demo':('booking',1100,616,'One customer is booked for 10:00, the other is offered other times'),'agent-launch-check':('agentcheck',1100,360,'A report: the bot said cancelled, the booking was still saved'),
 'Lineage':('lineage',1100,762,'A pattern page crediting two designers'),'Federated search':('federated',1000,760,'Chart: the hit rate drops as data is split into more parts'),'Counterparty':('counterparty',730,370,'Chart: answers about each vendor improve as more deals are seen')}
# One studio photo per project. True means an orange backdrop, which gets a white text panel; the others get an orange one.
PH = {'CivicLens':('p-civiclens',False,'One orange card passes through six white service windows'),'niyantra':('p-niyantra',True,'A robot hand is stopped by a wall in front of a black button'),
 'agent-launch-check':('p-agentcheck',True,'A white speech bubble next to a magnifying glass over an empty box'),'Cascade Failure Env':('p-cascade',False,'An orange domino tips toward eleven black ones'),
 'Booking demo':('p-booking',False,'One orange ball sits in the only hole while black balls wait around it'),'Lineage':('p-lineage',True,'A thread runs from a handwoven cloth to a stack of coins'),
 'Federated search':('p-federated',False,'Ten white cabinets, one open and full of orange cards under a lamp'),'Alert injection':('p-alert',True,'A toy guard robot reaches for a lever that is chained and padlocked'),
 'Counterparty':('p-counterparty',False,'Five white masks, one turned to show it is hollow and orange inside'),'SentinelTwin':('p-sentineltwin',True,'Two identical model factories joined by a cable, one of them cracked'),
 'IRIS':('p-iris',False,'A warning tower stands between an orange wave and a small white city')}
slides = ''
for i, (n, t, d, r, s) in enumerate(P):
    f, o, alt = PH[n]; real = ''
    if n in IMG:
        q, w, h, ralt = IMG[n]; real = f'<a class="real" href="{q}.webp" data-w="{w}" data-h="{h}" data-alt="{ralt}" aria-label="See the real screen of {n}">See the real screen</a>'
    slides += f'<li class="sl"><div class="face{" w" if o else ""}"><div class="pic"><img src="{f}.webp" width="1400" height="840" alt="{alt}" loading="lazy" draggable="false">{real}</div><div class="tx"><h3>{t}</h3><p><b>{n}.</b> {d}</p><p class="by">{s}</p><a class="b" href="{G}{r}" aria-label="See the code for {n}">See the code</a></div></div></li>\n'
brk = ''.join(f'<i>{c}</i>' if c != ' ' else ' ' for c in 'BREAK IT.')
page = (here / 'page.html').read_text(encoding='utf8')
for k, v in {'%SLIDES%': slides, '%BREAK%': brk, '%N%': str(len(P))}.items(): page = page.replace(k, v)
(here / 'index.html').write_text(page, encoding='utf8', newline='\n')
# The same page is the front door of the site, one folder up, so its paths change.
import re
root = re.sub(r'((?:href|src)=")(?!https?:|mailto:|#|\.\./)', r'\1badge/', page).replace('="../"', '="./"').replace('="../', '="')
(here.parent / 'index.html').write_text(root, encoding='utf8', newline='\n')
