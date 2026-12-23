"""Build both résumés from the current Word file. Run from the repo root: python src/resume.py"""
import copy, sys
import docx
from docx.opc.constants import RELATIONSHIP_TYPE as RT

GH = "github.com/thirthpatel2-web/"
CIVIC = ("CivicLens", "Python, FastAPI, PostgreSQL, Redis, RAG, Docker, CI", GH + "Civiclens", [
    "Primary developer (all 93 commits) of a consent-based gateway that lets government departments share verified records: 187 REST API operations, identity resolution, an audit log and request tracing.",
    "Built a legal assistant that checks each case it cites against 38,238 Supreme Court citation records and withholds answers it can't verify; pgvector search over 292 full judgments; voice input in 10 Indian languages.",
    "Wrote 768 automated tests run in GitHub Actions; profiled slow requests and removed ~75 ms of repeated password hashing from each one.",
])
CASCADE = ("Cascade Failure Env", "Python, AI Agents, FastAPI, Docker", GH + "cascade-failure-env", [
    "Built a benchmark for the Meta x Hugging Face OpenEnv Hackathon where AI agents repair cascading failures across 12 linked services; live on Hugging Face Spaces.",
    "Audited my own benchmark and fixed graders that all ran the easy level, two unwinnable starts and an action that skipped the task; tests now play all 298 possible starts.",
])
NIY = ("niyantra", "Python, MCP, Security", GH + "niyantra", [
    "Built a control layer between AI agents and their tools: permissions, budgets, human approval for risky actions, an emergency stop and a tamper-evident log, mapped to CERT-In's AI security guidelines.",
])
ALC = ("agent-launch-check", "Python, Testing", GH + "agent-launch-check", [
    "Built a tool that talks to a chatbot like a customer, then compares what it said with what it saved; it repeats each test and writes a plain-language report.",
])
BOOK = ("Booking demo", "Node.js, PostgreSQL", GH + "booking-demo", [
    "Built a booking chat where a database constraint makes double bookings impossible; tested 224 slots with 20 simultaneous requests each on real Postgres, which exposed a deadlock I then fixed.",
])
LIN = ("Lineage", "TypeScript, CLIP, Gemini, PayPal API", GH + "lineage", [
    "Built an app that matches a photo of a handmade item to its designer and splits a PayPal sandbox payment to the cent; signed webhooks and an MCP server for shopping agents (PayPal AI Hackathon 2026).",
])
VERSIONS = {
    "Thirth_Patel_Resume.docx": ([CIVIC, CASCADE, NIY, ALC], [
        ("Languages: ", "Python, JavaScript, SQL, Java, C++, PHP, HTML/CSS"),
        ("AI: ", "LLM apps, RAG, AI agents, MCP, pgvector, agent testing, scikit-learn, OpenCV, TensorFlow/Keras"),
        ("Web: ", "FastAPI, Flask, Node.js, Express.js, React, REST APIs, WebSockets"),
        ("Databases & DevOps: ", "PostgreSQL, MySQL, MongoDB, Redis, SQLite, Docker, GitHub Actions, Linux, Git, pytest"),
        ("Core CS: ", "Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks"),
    ]),
    "Thirth_Patel_Resume_Full_Stack.docx": ([CIVIC, BOOK, LIN, NIY], [
        ("Languages: ", "JavaScript, TypeScript, Python, SQL, PHP, Java, C++, HTML/CSS"),
        ("Web: ", "Node.js, Express.js, React, FastAPI, Flask, REST APIs, WebSockets, JWT, webhooks"),
        ("Databases & DevOps: ", "PostgreSQL, MySQL, MongoDB, Redis, SQLite, Docker, GitHub Actions, Linux, Git, pytest"),
        ("AI: ", "LLM apps, RAG, AI agents, MCP, pgvector, scikit-learn, OpenCV"),
        ("Core CS: ", "Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks"),
    ]),
}
# Thirth's rule: no placements or awards in applications.
HACKATHONS = [
    "2026: Smart India Hackathon (internal round), PayPal AI, Meta x Hugging Face OpenEnv, FusionX.",
]


def build(src, out, projects, skills):
    d = docx.Document(src)
    ps = d.paragraphs
    at = {p.text: i for i, p in enumerate(ps)}
    a, b, c = at["PROJECTS"], at["TECHNICAL SKILLS"], at.get("HACKATHONS", at.get("ACHIEVEMENTS"))
    ps[c].runs[0].text = "HACKATHONS"
    course = next(p for p in ps if p.text.startswith("Coursework:"))  # only courses on the grade cards
    course.runs[-1].text = course.runs[-1].text.replace("Operating Systems", "Machine Learning")
    head, bullet, skill = (copy.deepcopy(ps[i]._p) for i in (a + 1, a + 2, b + 1))
    for p in ps[a + 1:b] + ps[b + 1:c] + ps[c + 1:]:
        p._p.getparent().remove(p._p)

    def add(after, proto):
        el = copy.deepcopy(proto)
        after.addnext(el)
        return el, docx.text.paragraph.Paragraph(el, ps[a]._parent)

    last = ps[a]._p
    for name, stack, url, bullets in projects:
        last, p = add(last, head)
        p.runs[0].text, p.runs[2].text = name, stack
        link = p._p.find(docx.oxml.ns.qn("w:hyperlink"))
        link.set(docx.oxml.ns.qn("r:id"), d.part.relate_to("https://" + url, RT.HYPERLINK, is_external=True))
        docx.text.run.Run(link.find(docx.oxml.ns.qn("w:r")), p).text = url
        for t in bullets:
            last, p = add(last, bullet)
            p.runs[0].text = t
    last = ps[b]._p
    for k, v in skills:
        last, p = add(last, skill)
        p.runs[0].text, p.runs[1].text = k, v
    last = ps[c]._p
    for t in HACKATHONS:
        last, p = add(last, bullet)
        p.runs[0].text = t
    d.save(out)


src = "Thirth_Patel_Resume.docx"
base = open(src, "rb").read()
import io
for out, (projects, skills) in VERSIONS.items():
    build(io.BytesIO(base), out, projects, skills)
