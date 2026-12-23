'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- what are you hiring for? ----
const ROLE={ai:['fits an AI role','AI engineer','../Thirth_Patel_Resume.pdf'],full:['fits a full-stack role','Full-stack developer','../Thirth_Patel_Resume_Full_Stack.pdf'],back:['fits a backend role','Backend developer','../Thirth_Patel_Resume_Full_Stack.pdf'],sec:['fits an AI security role','AI security','../Thirth_Patel_Resume.pdf']};
const list=$('#list'),items=$$('.pr'),more=$('#more');let role=null,open=false;
const show=()=>{const has=p=>role&&p.dataset[role]!==undefined;items.sort((a,b)=>role?(has(a)?+a.dataset[role]:50+ +a.dataset.i)-(has(b)?+b.dataset[role]:50+ +b.dataset.i):a.dataset.i-b.dataset.i);list.append(...items);
 $$('.sets i').forEach(i=>i.classList.toggle('on',i.dataset.set===(role||'room')));const n=role?items.filter(has).length:4;items.forEach((p,i)=>p.hidden=!open&&i>=n);more.hidden=open;more.textContent=`Show the other ${items.length-n} projects`;
 $('#fit').textContent=role?ROLE[role][0]:'I can show you';$('#go').textContent=role?`See ${n} that fit`:'See my work';$('.cv').href=role?ROLE[role][2]:'../Thirth_Patel_Resume.pdf';$$('[data-role]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.role===role));draw()};
const swap=f=>{if(document.startViewTransition&&!calm&&list.getBoundingClientRect().top<innerHeight)document.startViewTransition(f);else f()};
$$('[data-role]').forEach(b=>b.onclick=()=>{role=role===b.dataset.role?null:b.dataset.role;open=false;swap(show)});
more.onclick=()=>{open=true;const y=scrollY;show();scrollTo({top:y,behavior:'instant'});const n=items.findIndex((p,i)=>i>=4&&!p.hidden);$('a',items[n])?.focus({preventScroll:true})};
// ---- the real screens open large ----
const scr=$('#scr');$$('.real').forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||!scr.showModal)return;e.preventDefault();const i=$('img',scr);i.src=a.href;i.width=a.dataset.w;i.height=a.dataset.h;i.alt=a.dataset.alt;scr.showModal()});scr.onclick=e=>{if(e.target===scr)scr.close()};
addEventListener('load',()=>$('.sets').classList.add('rdy'));
// ---- contact ----
$('#f').onsubmit=e=>{e.preventDefault();const d=new FormData(e.target),s=role?`${ROLE[role][1]} role`:'Hello from your portfolio';location.href=`mailto:thirthpatel2@gmail.com?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(d.get('m')+'\n\n'+d.get('n'))}`};
const copy=$('#copy');if(navigator.clipboard){copy.hidden=false;copy.onclick=async()=>{try{await navigator.clipboard.writeText('thirthpatel2@gmail.com');copy.textContent='Copied'}catch{copy.textContent='Select and copy it above'}setTimeout(()=>copy.textContent='Copy address',2200)}}
// ---- the path: it keeps to the margins, crosses only in the gaps between blocks, and ends at the contact card ----
const main=$('#main'),way=$('#way'),tok=$('#tok'),fg=$('#fg'),bg=$('#bg'),mk=$('#m');let table=[],len=0,cur=-1,want=0,raf=0;
function draw(){const o=main.getBoundingClientRect(),W=main.clientWidth,g=parseFloat(getComputedStyle($('#facts')).paddingRight),slim=innerWidth<=900,L=slim?31:g*.5,R=W-g*.5,at=e=>{const r=e.getBoundingClientRect();return{t:r.top-o.top,b:r.bottom-o.top,l:r.left-o.left,r:r.right-o.left}};
 const hero=at($('#top')),card=at($('#card')),stops=[$('#facts dl'),...items.filter(p=>!p.hidden),$('#path ol'),$('#tools table')].map(at);const last=stops.length;stops[1].t=at($('#wh')).t;stops[last-2].t=at($('#path .hd')).t;stops[last-1].t=at($('#tools h2')).t;const end=[slim?card.l+36:card.r-90,card.t];
 let d,x,y;if(slim){d=`M${L} ${hero.b+34}`;x=L;y=hero.b+34;stops.forEach((s,i)=>{const m=(y+s.b)/2;d+=`C${L+(i%2?-9:9)} ${m} ${L+(i%2?9:-9)} ${m} ${L} ${s.b}`;y=s.b});d+=`C${L} ${y+(end[1]-y)*.6} ${end[0]} ${end[1]-90} ${end[0]} ${end[1]}`}
 else{x=W*.5;y=hero.b+30;d=`M${x} ${y}`;stops.forEach((s,i)=>{const X=i%2?L:R,top=s.t-8,k=Math.max(50,(top-y)*.62);d+=`C${x} ${y+k} ${X} ${top-k} ${X} ${top}`;d+=`L${X} ${s.b+8}`;x=X;y=s.b+8});const k=(end[1]-y)*.55;d+=`C${x} ${y+k} ${end[0]} ${end[1]-k} ${end[0]} ${end[1]}`}
 for(const p of[bg,fg,mk])p.setAttribute('d',d);len=mk.getTotalLength();const n=Math.max(120,Math.min(900,Math.round(len/14)));table=Array.from({length:n+1},(_,i)=>{const q=mk.getPointAtLength(len*i/n);return[q.x,q.y,len*i/n]});for(let i=1;i<table.length;i++)table[i].top=table[i][1]=Math.max(table[i][1],table[i-1][1]);
 const box=$('#mk');for(const[a,v]of[['x',0],['y',0],['width',W],['height',main.scrollHeight]])box.setAttribute(a,v);mk.style.strokeDasharray=len+' '+len;way.classList.add('on');cur=-1;aim()}
const aim=()=>{if(calm){mk.style.strokeDashoffset=0;return}const y=innerHeight*.56-main.getBoundingClientRect().top;let a=0,b=table.length-1;while(a<b){const m=a+b>>1;table[m][1]<y?a=m+1:b=m}want=table[a][2];if(cur<0)cur=want;raf||=requestAnimationFrame(step)};
let last=0;const step=t=>{const dt=Math.min(50,t-last||16);last=t;cur+=(want-cur)*(1-Math.exp(-dt/110));if(Math.abs(want-cur)<.4)cur=want;const q=mk.getPointAtLength(cur);mk.style.strokeDashoffset=len-cur;tok.style.transform=`translate(${q.x}px,${q.y}px)`;raf=cur===want?0:requestAnimationFrame(step);if(!raf)last=0};
if(calm)way.classList.add('calm');addEventListener('scroll',aim,{passive:true});let rz;new ResizeObserver(()=>{clearTimeout(rz);rz=setTimeout(draw,60)}).observe(main);show();document.fonts.ready.then(draw);
