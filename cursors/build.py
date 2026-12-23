# Fills page.html with the shared project facts and writes index.html. Run: python build.py
import sys, pathlib
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / 'lab-src')); sys.dont_write_bytecode = True
from content import P, G

def two(t):  # the last sentence of a tagline goes orange
    i = t.find('. ')
    if i < 0: i = t.find(', ')
    return t if i < 0 else f'{t[:i+1]} <em>{t[i+2:]}</em>'

DEMO = {}
DEMO['CivicLens'] = '''<div class="stage civ" data-demo="civ" data-p="draw"><p class="cap">Example record</p>
<div class="rec"><b>Income certificate</b><span>Checked once by one office</span></div>
<ul class="depts"><li><b>Scholarships</b><span>No access</span></li><li><b>Housing</b><span>No access</span></li><li><b>Health</b><span>No access</span></li><li><b>Transport</b><span>No access</span></li></ul>
<button class="sw" role="switch" aria-checked="false"><i></i>I agree to share it</button></div>'''
DEMO['niyantra'] = '''<div class="stage niy" data-demo="niy" data-p="draw"><p class="cap">Rule: refunds up to ₹2,000</p>
<div class="lane"><div class="side"><b>AI agent</b></div><div class="wall"><b>niyantra</b></div><div class="side r"><b>Refund tool</b></div><div class="chip" hidden></div></div>
<p class="say" role="status">The agent wants to send a refund.</p>
<div class="btns"><button data-a="800">Refund ₹800</button><button data-a="9000">Refund ₹9,000</button><button data-a="yes" disabled>Approve once</button><button data-a="no" disabled>Refuse</button><button class="stop" data-a="stop">Stop the agent</button></div></div>'''
DEMO['agent-launch-check'] = '''<div class="stage alc" data-demo="alc" data-p="draw"><div class="chat"><p class="cap">What the bot said</p><p class="me">Please cancel my 11:00 booking.</p><p class="bot">Your booking is cancelled.</p></div>
<div class="db"><p class="cap">What was really saved</p><div class="row"><b>11:00</b><span>confirmed</span></div></div>
<button class="again">Check the bot</button></div>'''
DEMO['Cascade Failure Env'] = '''<div class="stage cas" data-demo="cas" data-p="draw"><p class="cap">Press a service to break it</p><svg viewBox="0 0 1000 520" role="group" aria-label="Twelve linked services"></svg><p class="say" role="status">All 12 are healthy.</p></div>'''
DEMO['Booking demo'] = '''<div class="stage boo" data-demo="boo" data-p="draw"><div class="slot"><b>10:00</b><span>one slot</span></div><p class="say" role="status">Twenty people are waiting.</p><button class="again">Everyone, now</button></div>'''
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
