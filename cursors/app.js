'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,layer=$('#crew');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const INK={Thirth:'#ff4d12',You:'#ffffff',Python:'#ffd23f',FastAPI:'#35d6a6',PostgreSQL:'#7ab8ff','Node.js':'#93dd55',Docker:'#53c8ff',TypeScript:'#6fb0ff',PyTorch:'#ff8a65',MCP:'#dbe7e2',PayPal:'#8fd0ff',CLIP:'#f7a8b8',Faiss:'#c3e88d',HNSW:'#ffc27a',Hindsight:'#f7a8b8',MQTT:'#c3e88d',Leaflet:'#93dd55',WebSockets:'#ffc27a',Ollama:'#dbe7e2','Qwen2.5':'#ffd23f'};
const SPARE=['#ffd23f','#35d6a6','#7ab8ff','#93dd55','#ff8a65','#dbe7e2','#8fd0ff','#f7a8b8','#c3e88d','#ffc27a','#53c8ff'];
// One clock drives every tween, so nothing runs while nothing moves.
const live=new Set();let ticking=0;
const tick=t=>{for(const a of live){a.t0??=t;const k=Math.min(1,(t-a.t0)/a.ms);a.f(k);if(k===1){live.delete(a);a.ok()}}ticking=live.size?requestAnimationFrame(tick):0};
const tween=(ms,f)=>new Promise(ok=>{if(calm||ms<=0){f(1);return ok()}live.add({ms,f,ok});ticking||=requestAnimationFrame(tick)});
const wait=ms=>tween(ms,()=>{}),ease=k=>k*k*k*(10+k*(6*k-15)),mix=(a,b,k)=>a+(b-a)*k;
const box=e=>{const r=e.getBoundingClientRect(),o=layer.getBoundingClientRect();return{x:r.left-o.left,y:r.top-o.top,w:r.width,h:r.height}};
class Cursor{
 constructor(name,ink,parent=layer){this.e=document.createElement('div');this.e.className='c';this.e.style.setProperty('--c',ink||INK[name]||SPARE[name.length%SPARE.length]);this.e.innerHTML='<svg viewBox="0 0 21 24"><path d="M1 1l18 9.2-7.7 2.3L7.4 21z" fill="currentColor" stroke="#0b0b0a" stroke-width="1.4" stroke-linejoin="round"/></svg><b></b>';this.label(name);parent.append(this.e);this.x=this.y=0}
 label(t){this.e.lastChild.textContent=t}
 at(x,y){this.x=x;this.y=y;this.e.style.transform=`translate(${x}px,${y}px)`;return this}
 // People reach far targets faster per pixel, and never in a straight line.
 to(x,y,rate=1){const a=this.x,b=this.y,d=Math.hypot(x-a,y-b),bend=Math.min(60,d*.13)*(x>a?-1:1),nx=d?-(y-b)/d:0,ny=d?(x-a)/d:0;return tween((130+95*Math.log2(1+d/22))*rate,k=>{const e=ease(k),s=Math.sin(Math.PI*e)*bend;this.at(mix(a,x,e)+nx*s,mix(b,y,e)+ny*s)})}
 press(on){this.e.classList.toggle('press',on)}
 show(on){this.e.style.opacity=on?1:0}
 bye(ms=350){this.show(false);setTimeout(()=>this.e.remove(),ms)}
}
class Frame{constructor(ink,parent=layer){this.e=document.createElement('div');this.e.className='s';this.e.style.setProperty('--c',ink);this.e.innerHTML='<i></i><i></i><b></b>';parent.append(this.e)}
 set(x,y,w,h){Object.assign(this.e.style,{transform:`translate(${x}px,${y}px)`,width:w+'px',height:h+'px'});this.e.lastChild.textContent=`${Math.round(w)} × ${Math.round(h)}`}
 bye(){this.e.style.opacity=0;setTimeout(()=>this.e.remove(),320)}}
const inkOf=c=>c.e.style.getPropertyValue('--c'),clean=e=>{e.classList.add('done');e.style.clipPath=e.style.transform=e.style.transformOrigin=''};
// Three ways to put a piece on the page: drag it in, draw its box, or type it.
const put={
 async drag(c,e,from=[70,46]){const r=box(e),f=new Frame(inkOf(c)),[dx,dy]=from;f.e.style.opacity=0;await c.to(r.x+dx+r.w*.82,r.y+dy+r.h*.72);c.press(true);f.e.style.opacity='';e.style.opacity=1;
  const at=(x,y)=>{e.style.transform=`translate(${x}px,${y}px)`;f.set(r.x+x,r.y+y,r.w,r.h);c.at(r.x+x+r.w*.82,r.y+y+r.h*.72)};at(dx,dy);await tween(300+Math.hypot(dx,dy)*.5,k=>{const s=1-ease(k);at(dx*s,dy*s)});c.press(false);e.style.opacity='';clean(e);f.bye()},
 async draw(c,e){const r=box(e),f=new Frame(inkOf(c));f.e.style.opacity=0;await c.to(r.x,r.y);c.press(true);f.e.style.opacity='';e.style.opacity=1;await tween(300+Math.min(340,r.h*.7),k=>{const s=ease(k),w=r.w*s,h=r.h*s;e.style.clipPath=`inset(0 ${r.w-w}px ${r.h-h}px 0)`;f.set(r.x,r.y,w,h);c.at(r.x+w,r.y+h)});c.press(false);e.style.opacity='';clean(e);f.bye()},
 async type(c,e){const r=box(e),R=document.createRange();R.selectNodeContents(e);const lines=[],o=layer.getBoundingClientRect();for(const q of R.getClientRects()){if(q.width<1)continue;const y=q.top-o.top-r.y,x=q.right-o.left-r.x,l=lines.at(-1);l&&Math.abs(l.y-y)<q.height*.4?l.x=Math.max(l.x,x):lines.push({y,x,h:q.height})}
  const fs=parseFloat(getComputedStyle(e).fontSize),all=lines.reduce((s,l)=>s+l.x,0);await c.to(r.x,r.y+(lines[0]?.y||0)+fs*.4);e.style.opacity=1;
  await tween(Math.min(900,260+all*.42),k=>{let left=all*k,i=0;while(i<lines.length-1&&left>lines[i].x)left-=lines[i++].x;const l=lines[i],x=Math.min(l.x,Math.ceil(left/(fs*.38))*fs*.38),t=i?(lines[i-1].y+lines[i-1].h+l.y)/2:-fs,b=i<lines.length-1?(l.y+l.h+lines[i+1].y)/2:r.h+fs;e.style.clipPath=`polygon(-9px ${-fs}px,120% ${-fs}px,120% ${t}px,${x}px ${t}px,${x}px ${b}px,-9px ${b}px)`;c.at(r.x+x+3,r.y+l.y+l.h*.45)});e.style.opacity='';clean(e)},
 async scale(c,e){const r=box(e),f=new Frame(inkOf(c));await c.to(r.x+r.w*.72,r.y+r.h*.7);c.press(true);e.style.opacity=1;e.style.transformOrigin='100% 100%';await tween(820,k=>{const s=mix(.3,1,ease(k)),w=r.w*s,h=r.h*s;e.style.transform=`scale(${s})`;f.set(r.x+r.w-w,r.y+r.h-h,w,h);c.at(r.x+r.w-w,r.y+r.h-h)});c.press(false);e.style.opacity='';clean(e);f.bye()}};
const doneAll=s=>{for(const e of [s,...$$('[data-p],.l',s)])if(e.matches('[data-p],.l')){e.classList.add('done')}};
const later=e=>{if(e.dataset.demo)window.kit?.wake?.()};
async function crewBuild(s){if(s.started)return;s.started=true;const parts=$$('[data-p]',s).filter(e=>!e.classList.contains('done')&&(e.closest('[data-crew]')||s)===s),names=(s.dataset.crew||'Thirth').split(',');if(names.length<3&&names[0]!=='Thirth')names.push('Thirth');parts.sort((p,q)=>q.matches('.stage')-p.matches('.stage')+2*(q.matches('h2,h3')-p.matches('h2,h3')));if(calm){doneAll(s);parts.forEach(later);return}
 const n=Math.min(names.length,parts.length),seen=innerHeight-s.getBoundingClientRect().top>innerHeight*1.6;if(seen){doneAll(s);parts.forEach(later);return}
 await Promise.all(names.slice(0,n).map(async(name,i)=>{const c=new Cursor(name),r=box(s);c.at(i%2?r.x+r.w+30:r.x-30,r.y+Math.min(r.h,innerHeight)*(.3+.25*i));await wait(i*110);while(parts.length){const e=parts.shift();if(!e.classList.contains('done')){const k=e.dataset.p;await put[k](c,e,k==='drag'?[i%2?90:-60,54]:undefined)}later(e)}c.bye()}))}
// The name: eleven projects each carry in one letter, all in the same way.
const letters=$$('.l'),hero=$('.hero');let carriers=[];
async function heroBuild(){hero.started=true;if(calm)return doneAll(hero);await Promise.race([document.fonts.ready,wait(1200)]);const W=hero.offsetWidth,H=innerHeight;
 carriers.forEach(c=>c.e.remove());carriers=letters.map((l,i)=>new Cursor(l.dataset.n,SPARE[i]));
 const intro=$$('.intro [data-p]'),me=new Cursor('Thirth',INK.Thirth).at(W*.8,H+30),name=letters.map(async(l,i)=>{const c=carriers[i],r=box(l),a=i/11*Math.PI*2,dx=Math.cos(a)*W*.2+(W*.42-r.x)*.35,dy=Math.sin(a)*H*.26;c.at(r.x+dx*2.6,r.y+dy*3);await wait(120+i*85);await put.drag(c,l,[dx,dy]);const p=intro[i];if(p)await put[p.dataset.p](c,p,[80,40]);await c.to(r.x+r.w*.56,r.y+r.h*(.5+.17*(i%3)),.8);c.e.classList.toggle('flip',r.x+r.w+130>W)});
 const rest=(async()=>{await wait(500);const e=$('.who');await Promise.race([$('img',e).decode().catch(()=>{}),wait(1500)]);await put.scale(me,e);me.bye()})();
 await Promise.all([...name,rest]);if(W<700){await wait(900);carriers.forEach(c=>c.show(false))}}
const placeHero=()=>{$('.intro')&&root.style.setProperty('--ih',$('.intro').offsetHeight+18+'px');letters.forEach((l,i)=>{const c=carriers[i];if(c&&l.classList.contains('done')){const r=box(l);c.at(r.x+r.w*.56,r.y+r.h*(.5+.17*(i%3)));c.e.classList.toggle('flip',r.x+r.w+130>hero.offsetWidth)}})};
letters.forEach((l,i)=>{const on=()=>{const c=carriers[i];if(c){c.show(true);c.label(`${l.dataset.n}: ${l.dataset.t}`);c.e.style.zIndex=5;const r=box(l);c.e.classList.toggle('flip',r.x+r.w+420>hero.offsetWidth&&r.x>330)}},off=()=>{const c=carriers[i];if(c){c.label(l.dataset.n);c.e.style.zIndex='';if(hero.offsetWidth<700)c.show(false);const r=box(l);c.e.classList.toggle('flip',r.x+r.w+130>hero.offsetWidth)}};l.onpointerenter=l.onfocus=on;l.onpointerleave=l.onblur=off});
// You are one of the cursors. Pull a piece out of place and its builder puts it back.
if(fine){root.classList.add('fine');const you=new Cursor('You',INK.You,document.body);you.e.classList.add('you');you.e.firstChild.style.visibility='hidden';you.show(false);let g=null,dragged=0;
 addEventListener('pointermove',v=>{if(v.pointerType==='touch')return;you.show(true);you.at(v.clientX,v.clientY);if(!g)return;const dx=v.pageX-g.x,dy=v.pageY-g.y;if(!g.on&&Math.hypot(dx,dy)<5)return;if(!g.on){g.on=true;dragged=1;g.f=new Frame('#ffffff');g.r=box(g.e);getSelection().removeAllRanges()}g.d=[g.bx+dx,g.by+dy];g.e.style.transform=`translate(${g.d[0]}px,${g.d[1]}px)`;g.f.set(g.r.x+dx,g.r.y+dy,g.r.w,g.r.h)});
 addEventListener('pointerdown',v=>{dragged=0;const e=v.target.closest?.('.grab.done');if(!e||v.button||v.pointerType==='touch'||e.busy)return;v.preventDefault();clearTimeout(e.back);const m=new DOMMatrix(getComputedStyle(e).transform);g={e,x:v.pageX,y:v.pageY,bx:m.e,by:m.f}});
 const drop=()=>{if(!g)return;const{e,on,f,d}=g;g=null;if(!on)return;f.bye();e.back=setTimeout(async()=>{e.busy=true;const i=letters.indexOf(e),own=i>=0&&carriers[i],name=(e.closest('[data-crew]')?.dataset.crew||'Thirth').split(',')[0],c=own||new Cursor(name);const r=box(e);if(!own)c.at(r.x+r.w+80,r.y-120);if(calm)e.style.transform='';else{e.style.transform='';await put.drag(c,Object.assign(e,{}),d)}if(own)placeHero();else c.bye();e.busy=false},900)};
 addEventListener('pointerup',drop);addEventListener('pointercancel',drop);addEventListener('click',v=>{if(dragged){v.preventDefault();v.stopPropagation();dragged=0}},true);addEventListener('dragstart',v=>{if(v.target.closest?.('.grab'))v.preventDefault()});document.addEventListener('pointerleave',()=>you.show(false))}
// ---- demos: the 3D scenes live in scenes.js and load when the visitor gets near them ----
if(!calm){window.kit={Cursor,tween,ease,wait,live,SPARE};const near=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;near.disconnect();const s=document.createElement('script');s.src='scenes.js';document.body.append(s)},{rootMargin:'0px 0px 90% 0px'});near.observe($('#work'))}
// ---- run ----
const groups=()=>[...$$('.job,.rest li,#about,#contact'),$('.rest')];
$('.rest h2').closest('.rest').dataset.crew='Thirth';
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);crewBuild(e.target)}}),{rootMargin:'0px 0px -14% 0px'});
document.addEventListener('focusin',v=>{const s=v.target.closest('.job,.rest li,.rest,#about,#contact,.hero');if(s&&root.classList.contains('build')&&v.target.matches(':focus-visible'))doneAll(s)});
let rw;addEventListener('resize',()=>{clearTimeout(rw);rw=setTimeout(placeHero,120)});
if(calm){groups().forEach(crewBuild)}else{groups().forEach(s=>io.observe(s));const a=$('#again');a.hidden=false;a.onclick=()=>{scrollTo({top:0,behavior:'instant'});$$('.done').forEach(e=>e.classList.remove('done'));groups().forEach(s=>{s.started=false;io.unobserve(s);io.observe(s)});heroBuild()}}
placeHero();heroBuild().then(()=>root.dataset.built=1);
