# Fills page.html with the shared project facts and writes index.html. Run: python build.py
# The 3D badge is main.js, bundled with: npx esbuild main.js --bundle --format=esm --minify --outfile=app.js  (needs: npm i three esbuild)
import sys, pathlib, math
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / 'lab-src')); sys.dont_write_bytecode = True
from content import P, G
IMG = {'CivicLens':('civiclens',1100,494,'One department’s raw record next to the shared format'),'Booking demo':('booking',1100,616,'One customer is booked for 10:00, the other is offered other times'),'agent-launch-check':('agentcheck',1100,360,'A report: the bot said cancelled, the booking was still saved'),
 'Lineage':('lineage',1100,762,'A pattern page crediting two designers'),'Federated search':('federated',1000,760,'Chart: the hit rate drops as data is split into more parts'),'Counterparty':('counterparty',730,370,'Chart: answers about each vendor improve as more deals are seen')}
def svg(b, t): return f'<svg viewBox="0 0 600 400" role="img" aria-label="{t}">{b}</svg>'
dots = ''.join(f'<circle cx="{75+(i%5)*112}" cy="{62+(i//5)*92}" r="34" class="{"o" if i<7 else "w"}"/>' for i in range(20))
ring = ''.join(f'<circle cx="{300+150*math.cos(i*math.pi/6-math.pi/2):.0f}" cy="{200+150*math.sin(i*math.pi/6-math.pi/2):.0f}" r="26" class="{"o" if i==0 else "w"}"/>' for i in range(12))
wave = lambda off: 'M20 ' + ' L'.join(f'{x if i else ""}{" " if i else ""}{200+70*math.sin(x/42)+(off*(x-330)*.55 if x>330 else 0):.0f}' for i, x in enumerate(range(20, 581, 8)))
ART = {'niyantra':svg('<path class="lw" d="M0 330H600"/><rect class="w" x="70" y="250" width="110" height="80"/><rect class="o" x="330" y="90" width="26" height="240"/><path class="lo" d="M343 190H560"/>','A request stopped at a barrier'),
 'Cascade Failure Env':svg('<circle class="lw" cx="300" cy="200" r="150"/>'+ring,'A ring of twelve services with one failing'),'Alert injection':svg(dots,'Seven of twenty dots are orange'),
 'SentinelTwin':svg(f'<path class="lw" d="{wave(0)}"/><path class="lo" d="{wave(-1)}"/>','Two signals that match, then split'),
 'IRIS':svg(''.join(f'<circle class="{"lo" if r<90 else "lw"}" cx="300" cy="200" r="{r}"/>' for r in (40,85,130,175))+'<circle class="o" cx="300" cy="200" r="15"/>','Rings of warning spreading from one point')}
slides = ''
for i, (n, t, d, r, s) in enumerate(P):
    if n in IMG:
        f, w, h, alt = IMG[n]; pic = f'<div class="pic"><img src="{f}.webp" width="{w}" height="{h}" alt="{alt}" loading="lazy" draggable="false"></div>'
    else: pic = f'<div class="pic art">{ART[n]}</div>'
    slides += f'<li class="sl"><div class="face">{pic}<div class="tx"><h3>{t}</h3><p><b>{n}.</b> {d}</p><p class="by">{s}</p><a class="b" href="{G}{r}" aria-label="See the code for {n}">See the code</a></div></div></li>\n'
brk = ''.join(f'<i>{c}</i>' if c != ' ' else ' ' for c in 'BREAK IT.')
page = (here / 'page.html').read_text(encoding='utf8')
for k, v in {'%SLIDES%': slides, '%BREAK%': brk, '%N%': str(len(P))}.items(): page = page.replace(k, v)
(here / 'index.html').write_text(page, encoding='utf8', newline='\n')
