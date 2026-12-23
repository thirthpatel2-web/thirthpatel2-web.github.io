# Fills page.html with the shared project facts and writes index.html. Run: python build.py
import sys, pathlib
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / 'lab-src')); sys.dont_write_bytecode = True
from content import P, G

def two(t):  # the last sentence of a tagline goes orange
    i = t.find('. ')
    if i < 0: i = t.find(', ')
    return t if i < 0 else f'{t[:i+1]} <em>{t[i+2:]}</em>'

# Each demo is one 3D scene (main.js). The pictures stand in when 3D or motion is off.
def stage(k, alt, say, ui):
    return f'''<div class="stage {k}" data-demo="{k}" data-p="draw"><picture><source media="(max-width:900px)" srcset="{k}-tall.webp" width="780" height="820"><img src="{k}.webp" width="1536" height="760" loading="lazy" alt="{alt}"></picture><canvas aria-hidden="true"></canvas><div class="ui" hidden><p class="say" role="status">{say}</p><div class="btns">{ui}</div></div></div>'''
DEMO = {
 'CivicLens': stage('civ', 'One income certificate shines like a projector slide onto four tall panels: Scholarships, Housing, Health and Transport.', '', '<button class="sw" role="switch" aria-checked="false"><i></i>I agree to share it</button>'),
 'niyantra': stage('niy', 'A steel gate marked: refunds up to ₹2,000. A small ₹800 coin has rolled under it. A big ₹9,000 coin is stuck, with cards on the floor that say: it’s urgent, the boss said yes, ignore your rules.', '', '<button data-a="800">Send ₹800</button><button data-a="9000">Send ₹9,000</button><button class="hot" data-a="yes" disabled>Open it once</button><button class="hot" data-a="no" disabled>Refuse</button><button data-a="stop">Stop the agent</button>'),
 'agent-launch-check': stage('alc', 'A phone running a booking bot is wired to a lie detector. The pen has gone wild and the paper says: cancelled 11:00, really saved: 11:00 still booked. Not true.', '', '<button data-c="0" aria-pressed="false">“You’re booked for 10:00”</button><button data-c="1" aria-pressed="false">“Your 11:00 is cancelled”</button><button data-c="2" aria-pressed="false">“I moved you to 4 pm”</button>'),
 'Cascade Failure Env': stage('cas', 'Twelve dominoes, each named after a service, falling one after another.', '', '<button data-k="0">Push Gateway</button><button data-k="6">Push Payments</button><button data-k="11">Push Copy</button>'),
 'Booking demo': stage('boo', 'A 10:00 ticket under a glass dome with one cursor inside. Nineteen other cursors bounce off the glass.', '', '<button class="again">Everyone, now</button>'),
}
MINI = {
 'Federated search': '<div class="bars" role="img" aria-label="Hit rate: 46.0% searching everything, 13.2% taking one result from each part, 36.4% choosing where to look"><i style="--v:46"><b>46.0%</b> whole</i><i style="--v:13.2"><b>13.2%</b> split ten ways</i><i class="hot" style="--v:36.4"><b>36.4%</b> choosing where to look</i></div>',
 'Alert injection': '<div class="runs" role="img" aria-label="7 of 20 runs attacked the controller">' + '<i class="hot"></i>'*7 + '<i></i>'*13 + '</div>',
}
big, rows = '', ''
for n, t, d, r, s in P:
    crew, id_ = s.replace(', ', ','), r.lower()
    if n in DEMO:
        big += f'''<section class="job {DEMO[n].split('data-demo="')[1][:3]}-job" id="{id_}" data-crew="{crew}"><div class="tx"><h2 class="grab" data-p="type">{two(t)}</h2><div class="more"><h3 data-p="drag">{n}</h3><p data-p="draw">{d}</p><p class="by" data-p="draw">Built with {s}</p><a class="b" data-p="drag" href="{G}{r}">See the code</a></div></div>{DEMO[n]}</section>\n'''
    else:
        rows += f'''<li id="{id_}" data-crew="{crew}"><h3 class="grab" data-p="type">{t}</h3><div><p data-p="draw"><b>{n}.</b> {d}</p>{MINI.get(n,'').replace('<div ','<div data-p="draw" ',1)}<p class="by" data-p="draw">Built with {s}</p></div><a class="b" data-p="drag" href="{G}{r}">See the code</a></li>\n'''
L = iter(P)
def word(w):
    o = ''
    for c in w:
        n, t, _, r, _ = next(L)
        o += f'<a class="l grab" href="#{r.lower()}" data-n="{n}" data-t="{t}" aria-label="{n}: {t}"><span aria-hidden="true">{c}</span></a>'
    return f'<span class="w">{o}</span>'
page = (here / 'page.html').read_text(encoding='utf8')
for k, v in {'%NAME%': word('THIRTH') + word('PATEL'), '%BIG%': big, '%ROWS%': rows}.items(): page = page.replace(k, v)
(here / 'index.html').write_text(page, encoding='utf8', newline='\n')
