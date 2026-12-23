import sys,json;sys.path.insert(0,'.')
from content import P,G
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont('drive/s.ttf');gs=f.getGlyphSet();cm=f.getBestCmap();u=f['OS/2'].sCapHeight;out={}
for ch in sorted(set('THIRTH PATEL PROJECTS EXPERIENCE CONTACT')):
    pen=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(pen);cs=[];c=[]
    for op,a in pen.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':c.append(a[0])
        elif op=='qCurveTo':
            pts=list(a);p0=c[-1]
            for k in range(len(pts)-1):
                q=pts[k];e=pts[k+1] if k==len(pts)-2 else ((q[0]+pts[k+1][0])/2,(q[1]+pts[k+1][1])/2)
                for t in range(1,7):
                    t/=6;c.append(tuple((1-t)**2*p0[j]+2*t*(1-t)*q[j]+t*t*e[j] for j in(0,1)))
                p0=e
        elif op=='curveTo':
            p0=c[-1];a1,a2,e=a
            for t in range(1,9):
                t/=8;c.append(tuple((1-t)**3*p0[j]+3*t*(1-t)**2*a1[j]+3*t*t*(1-t)*a2[j]+t**3*e[j] for j in(0,1)))
        elif op in('closePath','endPath'):cs.append([[round(x/u,4),round(y/u,4)] for x,y in c])
    ar=lambda c:abs(sum(c[i-1][0]*c[i][1]-c[i][0]*c[i-1][1] for i in range(len(c))))
    cs.sort(key=ar,reverse=True);out[ch]={'c':cs,'a':round(gs[cm[ord(ch)]].width/u,4)}
json.dump(out,open('drive/font.json','w'))
arts="\n".join(f'<article class="cap" id="p{i+1}"><h2>{n}</h2><p class="t">{t}</p><p>{d}</p><p class="by">{s}</p><a class="b" href="{G}{r}">See the code</a></article>' for i,(n,t,d,r,s) in enumerate(P))
jobs=[("Technofenatics (Sattix)","July to September 2026","Full-stack web development intern on a live PHP and SQLite product. Made community links editable by admins without a code release, and fixed pages that kept showing old content."),("Amdox Technologies","January to February 2026","Web development intern. Built the JobConnect portal, with logins, separate roles and a five-stage hiring process."),("Presidency University","2024 to 2028","B.Tech in Information Science and Engineering (AI and Robotics), Bengaluru. CGPA 8.90.")]
arts+="\n"+"\n".join(f'<article class="cap" id="p{12+i}"><h2>{a}</h2><p class="t">{b}</p><p>{c}</p></article>' for i,(a,b,c) in enumerate(jobs))
open('drive/index.html','w',encoding='utf8',newline='\n').write(open('drive/page.html',encoding='utf8').read().replace('%CAPS%',arts))
