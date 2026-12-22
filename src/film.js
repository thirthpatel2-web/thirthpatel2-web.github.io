import { createScene } from './scene.js';
// Films the real scene, one exact frame at a time.
const N={gateway:['Gateway',1,0,2,.2],auth:['Login',.9,1,0,-.4],user:['Users',.8,1,1.33,.3],search:['Search',.6,1,2.67,-.2],order:['Orders',.8,1,4,.3],cache:['Cache',.85,2,.5,.2],pay:['Payments',.95,2,1.65,-.4],stock:['Stock',.7,2,2.8,.2],queue:['Queue',.75,2,3.95,-.2],db:['Main data',1,3,.7,.3],copy:['Data copy',.7,3,2.3,-.2],notify:['Alerts',.5,3,3.9,.2]};
const E=[['gateway','auth'],['gateway','user'],['gateway','order'],['gateway','search'],['auth','user'],['order','pay'],['order','stock'],['order','queue'],['pay','db'],['user','cache'],['user','db'],['search','cache'],['cache','db'],['db','copy'],['queue','notify'],['stock','copy']];
const L={running:1,slow:.6,failing:.3,off:0},X=[-4.6,-1.55,1.55,4.6],P=new URLSearchParams(location.search),W=+P.get('w')||1000,H=+P.get('h')||440,FPS=20,LEN=11;
export async function start(){
  const c=document.getElementById('c'); c.style.cssText=`width:${W}px;height:${H}px`;
  const s=await createScene(c,{ids:'gateway auth user cache pay db search order stock queue copy notify'.split(' '),links:E,spot:id=>{const[,,k,r,z]=N[id];return[X[k],2.05-r*1.03,z]},room:()=>[4,56]});
  const o=document.createElement('canvas');o.width=W;o.height=H;const g=o.getContext('2d'),st=Object.fromEntries(Object.keys(N).map(k=>[k,'running'])),by=Object.fromEntries(s.nodes.map(n=>[n.id,n]));
  const set=(k,v)=>{st[k]=v;s.state(k,v)},cues=[[4.2,()=>set('gateway','off')],[4.9,()=>spread()],[5.6,()=>spread()]];
  const spread=()=>{const n={};for(const[a,b]of E){if(st[a]==='off'&&!['off','failing'].includes(st[b]))n[b]='failing';else if(st[a]==='failing'&&st[b]==='running'&&!n[b])n[b]='slow'}for(const k in n)set(k,n[k])};
  Object.keys(N).forEach((k,i)=>cues.push([7.7+i*.07,()=>set(k,'running')]));
  let t=0,clock=performance.now();const tick=()=>{t+=.025;clock+=25;s.morph=t>1.3&&t<8.9?1:0;while(cues.length&&t>=cues[0][0])cues.shift()[1]();s.pointer(W*(.5+.42*Math.sin(t*6.283/LEN)),H*(.45+.2*Math.cos(t*6.283/LEN)));s.frame(clock)};
  await document.fonts.load('600 15px "Golos Text"');await document.fonts.load('800 30px Unbounded');
  for(let i=0;i<40;i++){s.frame(clock+=25)} t=0;
  window.count=LEN*FPS; window.film={s,set,run:n=>{while(n--){clock+=25;s.frame(clock)}}}; window.shot=async()=>{tick();tick();g.drawImage(c,0,0,W,H);
    const m=s.morph,a=Math.max(0,Math.min(1,(m-.9)*10));g.globalAlpha=a;if(a){g.textAlign='center';g.shadowColor='#000';g.shadowBlur=5;
      for(const k in N){const[x,y,d]=s.project(by[k]);g.font='600 15px "Golos Text"';g.fillStyle='#fff';g.fillText(N[k][0],x+d/2+8+g.measureText(N[k][0]).width/2,y-1);g.font='14px "Golos Text"';g.fillStyle={running:'#a3a9b1',slow:'#ffb078',failing:'#ff8646',off:'#a3a9b1'}[st[k]];g.fillText(st[k],x+d/2+8+g.measureText(st[k]).width/2,y+15)}
      g.shadowBlur=0;g.textAlign='left';let q=0,w=0;for(const k in N){q+=L[st[k]]*N[k][1];w+=N[k][1]}g.font='800 27px Unbounded';g.fillStyle='#f1f3f5';const h=Math.round(q/w*100)+'%';g.fillText(h,28,H-20);const u=g.measureText(h).width;g.font='16px "Golos Text"';g.fillStyle='#d5d9de';const hit=Object.values(st).filter(v=>v==='failing'||v==='slow').length;
      g.fillText(st.gateway==='off'?(hit?`Gateway is off. ${hit} others are failing or slow.`:'Gateway is off.'):q<w?'Cooling down.':'12 services, all running.',28+u+16,H-22)}
    g.globalAlpha=1;return o.toDataURL('image/webp',.95)};window.ready=1}
