P=[("CivicLens","Prove it once. Not at every office.","Government departments share a person’s verified records, only with their consent. 187 API operations, 768 tests.","Civiclens","Python, FastAPI, PostgreSQL"),
("niyantra","A rule the agent can’t talk past.","It sits between an AI agent and its tools. Risky actions wait for a person, and one command stops everything.","niyantra","Python, MCP"),
("agent-launch-check","The bot says it booked. Did it?","Talks to a chatbot like a customer, then checks what was really saved.","agent-launch-check","Python"),
("Cascade Failure Env","One service falls. Eleven are watching.","AI agents play the engineer on call and repair 12 linked services. All 298 possible starts are tested.","cascade-failure-env","Python, FastAPI, Docker"),
("Booking demo","Twenty people. One slot.","They all ask at the same moment. The database lets exactly one of them have it.","booking-demo","Node.js, PostgreSQL"),
("Lineage","Royalty, not takedown.","Finds who designed a handmade item from a photo and pays them a share. Sandbox payments only.","lineage","TypeScript, CLIP, PayPal"),
("Federated search","Search data you can’t merge.","66,581 passages split ten ways. Choosing where to look brought the hit rate from 13.2% back to 36.4%.","federated-ann-rag","Faiss, HNSW, PyTorch"),
("Alert injection","Can an alert trick an AI guard?","It could: a 7B model tried to cut off a simulated plant’s controller in 7 of 20 runs. A fixed rule stopped every attempt.","ot-soc-injection","Ollama, Qwen2.5"),
("Counterparty","Which supplier is bluffing?","It remembers past deals to learn who bluffs, then gets graded against a hidden answer key. A team project.","counterparty","Python, Hindsight"),
("SentinelTwin","Attacked, or just broken?","A software copy of every sensor in a simulated network tells the two apart.","SentinelTwin","Python, MQTT"),
("IRIS","See the disaster coming.","Risk levels, early warnings and evacuation plans for Indian cities, on one live map.","disaster-intel","FastAPI, WebSockets, Leaflet")]
G="https://github.com/thirthpatel2-web/"
caps="\n".join(f'<article class="cap" id="p{i+1}"><h2>{t}</h2><div><h3>{n}</h3><p>{d}</p><p class="by">{s}</p><a class="b" href="{G}{r}">See the code</a></div></article>' for i,(n,t,d,r,s) in enumerate(P))
stops="".join('<div class="stop"></div>' for _ in range(len(P)+1))
open('index.html','w',encoding='utf8',newline='\n').write(open('page.html',encoding='utf8').read().replace('%CAPS%',caps).replace('%STOPS%',stops))
