import * as T from 'three';
import data from './glyphs.json';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {world,studio,best} from '../worlds/worlds.js';
const $=s=>document.querySelector(s),root=document.documentElement,caps=[...document.querySelectorAll('.cap')],N=data.letters.length;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(x,a=0,b=1)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const RED=new T.Color('#e8130c'),D=2.3,FOV=50,TAN=Math.tan(FOV*Math.PI/360);
async function start(){
 await document.fonts.load('40px Anton');root.classList.add('live');
 const canvas=$('#c'),gl=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,.05,120);scene.background=RED.clone();
 scene.add(new T.HemisphereLight('#ffffff','#c9b4aa',2.1));const sun=new T.DirectionalLight('#fff4e8',2.2);sun.position.set(-7,9,12);scene.add(sun);
 const cx=data.w/2,cy=data.h/2,P=.5,path=(c,O=T.Path)=>new O(c.map(([x,y])=>new T.Vector2(x-cx,y-cy)));
 // streaked paint on the tunnel walls: it reads as speed when the camera moves
 const sc=document.createElement('canvas');sc.width=4;sc.height=512;const sg=sc.getContext('2d');for(let y=0;y<512;y++){const v=205+Math.random()*50|0;sg.fillStyle=`rgb(${v},${v-3},${v-9})`;sg.fillRect(0,y,4,1)}
 const streak=new T.CanvasTexture(sc);streak.wrapS=streak.wrapT=T.RepeatWrapping;streak.colorSpace=T.SRGBColorSpace;
 const face=new T.MeshLambertMaterial({color:'#fbf6ee'}),wall=new T.MeshLambertMaterial({map:streak,side:T.DoubleSide});
 wall.onBeforeCompile=o=>{o.vertexShader='varying float dz;\n'+o.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndz=position.z;');o.fragmentShader='varying float dz;\n'+o.fragmentShader.replace('#include <dithering_fragment>',`float q=smoothstep(${D.toFixed(2)},0.,dz);gl_FragColor.rgb*=mix(vec3(1.),vec3(.42,.2,.17),q);`)};
 const uv={generateTopUV:(g,v,a,b,c)=>[a,b,c].map(i=>new T.Vector2(v[i*3],v[i*3+1])),generateSideWallUV:(g,v,a,b,c,d)=>[a,b,c,d].map(i=>new T.Vector2(v[i*3+2]*.1,(v[i*3]+v[i*3+1]*1.7)*.35))};
 const ex=s=>{const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:D,bevelEnabled:false,UVGenerator:uv}),[face,wall]);m.position.z=-D;scene.add(m)};
 const slab=new T.Shape();[[-cx-P,-cy-P],[cx+P,-cy-P],[cx+P,cy+P],[-cx-P,cy+P]].forEach(([x,y],i)=>i?slab.lineTo(x,y):slab.moveTo(x,y));
 data.letters.forEach(l=>{slab.holes.push(path(l.c[0]));l.c.slice(1).forEach(c=>ex(path(c,T.Shape)))});ex(slab);
 const env=studio(gl),wc=new T.PerspectiveCamera(FOV,1,.05,120),hdr={type:T.HalfFloatType};
 const co=new EffectComposer(gl,new T.WebGLRenderTarget(2,2,{...hdr,samples:4}));co.renderToScreen=false;const rp=new RenderPass(new T.Scene(),wc);co.addPass(rp);co.addPass(new UnrealBloomPass(new T.Vector2(2,2),.3,.45,1.7));
 const shoot=(w,t)=>{w.update(t);rp.scene=w.scene;co.render();return co.readBuffer.texture};
 const res=new T.Vector2,bar=$('#bar'),nap=()=>new Promise(r=>requestAnimationFrame(r)),L=[];
 // build every world and keep a still of it, so all eleven letters can light up at once
 root.classList.add('load');co.setPixelRatio(1);co.setSize(768,432);wc.aspect=16/9;wc.updateProjectionMatrix();const cq=new T.OrthographicCamera(-1,1,1,-1,0,1),cm=new T.MeshBasicMaterial({toneMapped:false}),cs=new T.Scene();cs.add(new T.Mesh(new T.PlaneGeometry(2,2),cm));
 for(let i=0;i<N;i++){const l=data.letters[i],wo=world(i,env),still=new T.WebGLRenderTarget(768,432,hdr);cm.map=shoot(wo,best[i]);gl.setRenderTarget(still);gl.render(cs,cq);gl.setRenderTarget(null);
  const [x0,y0,x1,y1]=l.box,w=x1-x0,h=y1-y0,bx=(x0+x1)/2-cx,by=(y0+y1)/2-cy;
  const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({uniforms:{t:{value:still.texture},p:{value:null},live:{value:0},lit:{value:0},red:{value:RED},crop:{value:new T.Vector2(1,1)},res:{value:res}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D t,p;uniform float lit,live;uniform vec3 red;uniform vec2 crop,res;
   vec3 aces(vec3 c){c*=.95/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
   void main(){vec3 c=texture2D(t,(v-.5)*crop+vec2(.5)+vec2(.1,0.)*(1.-crop.x)).rgb*1.5;if(live>0.)c=mix(c,texture2D(p,gl_FragCoord.xy/res).rgb,live);gl_FragColor=vec4(mix(red*.62,aces(c),lit),1.);}`}));
  scene.add(m);L.push({m,wo,w,h,bx,by,x:l.p[0]-cx,y:l.p[1]-cy,k:0,live:0});bar.style.transform=`scaleX(${(i+1)/N})`;await nap()}
 root.classList.remove('load');
 const rt=new T.WebGLRenderTarget(2,2,{samples:4,type:T.HalfFloatType}),post=new T.Scene(),pc=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const pm=new T.ShaderMaterial({uniforms:{t:{value:rt.texture},b:{value:0},s:{value:new T.Vector2},n:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 v;uniform sampler2D t;uniform float b,n;uniform vec2 s;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+n)*43758.5453);}void main(){vec2 d=(v-.5)*b+s;float j=h(gl_FragCoord.xy)-.5;vec3 c=vec3(0.);if(abs(b)+length(s)<.002)c=texture2D(t,v).rgb;else{for(int i=0;i<12;i++)c+=texture2D(t,v-d*((float(i)+j)/12.-.5)).rgb;c/=12.;}c*=1.-.22*dot(v-.5,v-.5);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),pm));
 let vw,vh,asp,wide,sx=0,sy=0,q=Math.min(devicePixelRatio,1.5);
 const size=()=>{vw=canvas.clientWidth;vh=canvas.clientHeight;asp=vw/vh;gl.setPixelRatio(q);gl.setSize(vw,vh,false);rt.setSize(vw*q|0,vh*q|0);res.set(vw*q|0,vh*q|0);co.setPixelRatio(q);co.setSize(vw,vh);cam.aspect=asp;cam.updateProjectionMatrix();
  const w=data.w+2*P,h=data.h+2*P;if(asp>1.05){const d=Math.max(h/.84/(2*TAN),w/.56/(2*TAN*asp));wide=new T.Vector3(0,0,d);sx=1-w/2/(d*TAN*asp)-.07;sy=0}else{const d=w/.88/(2*TAN*asp);wide=new T.Vector3(0,0,d);sx=0;sy=1-h/2/(d*TAN)-.17}};
 size();addEventListener('resize',size);
 const back=()=>-D-.4-dist(),dist=()=>Math.min(3/TAN,10.66/(2*TAN*asp))*.97;
 const at=i=>i<0||i>=N?wide.clone():new T.Vector3(L[i].x,L[i].y,-D-.35);
 const front=i=>new T.Vector3(L[i].x,L[i].y,4.6);
 // where the camera is for a scroll position s: 0 is the full name, 1..N are the projects
 const pose=s=>{const a=Math.floor(s)-1,u=s-Math.floor(s);if(u===0)return at(a);
  if(a<0){const f=front(0);return u<.5?wide.clone().lerp(f,ss(u,0,.5)):f.lerp(at(0),ss(u,.5,1))}
  if(a>=N-1){const f=front(N-1);return u<.5?at(N-1).lerp(f,ss(u,0,.5)):f.lerp(wide,ss(u,.5,1))}
  const z=u<.5?mix(at(a).z,4.6,ss(u,0,.42)):mix(4.6,at(a+1).z,ss(u,.58,1)),m=ss(u,.36,.64);return new T.Vector3(mix(L[a].x,L[a+1].x,m),mix(L[a].y,L[a+1].y,m),z)};
 const secs=[...document.querySelectorAll('.stop')];
 const target=()=>{const y=scrollY;let s=0;secs.forEach((e,i)=>{const l=(y-e.offsetTop)/e.offsetHeight;if(l>0)s=Math.min(i+ss(cl((l-(i?.4:.05))/(i?.6:.95))),N+1)});return s};
 const A=7,V=(x,y,z)=>new T.Vector3(x,y,z),intro=()=>{const a=L[A];return{p:new T.CatmullRomCurve3([V(a.x,a.y,-D-.35),V(a.x,a.y,-1.2),V(a.x,a.y,1.6),V(-6.5,1.6,4.2),V(-8,2.6,9),wide.clone()],false,'centripetal'),l:new T.CatmullRomCurve3([V(a.x,a.y,-20),V(a.x,a.y,-14),V(a.x,a.y,-6),V(.5,-.4,-1),V(.5,0,0),V(wide.x,wide.y,0)],false,'centripetal')}};
 let I=calm||scrollY>40?null:intro(),t0=0,s=target(),lit=I?1:0,mx=0,my=0,hot=0,last=new T.Vector3,look=new T.Vector3,slow=0,fr=0,prev=0,was=-1,clock=0;const LEN=5200;
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;hot=e.pointerType==='mouse'&&!I&&scrollY<innerHeight*.5&&mx>-.05?1:0},{passive:true});
 const skip=()=>{if(I){I=null;root.classList.remove('intro')}};['wheel','touchmove','keydown','pointerdown'].forEach(e=>addEventListener(e,skip,{passive:true,once:true}));
 if(I)root.classList.add('intro');
 const frame=now=>{const dt=Math.min(.05,Math.max(.004,(now-prev)/1000||.016));prev=now;let tl=0;
  if(I){t0=t0||now;const t=cl((now-t0)/LEN),e=t<.5?ss(t,0,1)*1.0:ss(t,0,1);tl=1;I.p.getPoint(e,cam.position);I.l.getPoint(e,look);cam.lookAt(look);L[A].k=1-ss(t,.1,.32);L[A].live=1-ss(t,.5,.64);tl=1-ss(t,.72,.95);lit=tl;tl=ss(t,.55,1);scene.background.setRGB(.004,.003,.003).lerp(RED,ss(t,.5,.8));if(t>.93)root.classList.remove('intro');if(t>=1)I=null}
  else{const g=target();s=calm?g:mix(s,g,1-Math.exp(-dt*7));if(Math.abs(s-g)<.0004)s=g;scene.background.copy(RED);
   const p=pose(s),par=s<1?1-ss(s,0,.4):s>N?ss(s,N+.6,N+1):0;cam.position.copy(p);const sway=calm?0:.9*par;cam.position.x+=mx*sway*2;cam.position.y-=my*sway*2;cam.lookAt(p.x+mx*sway*.5,p.y,p.z-10);
   tl=s<1?1-ss(s,0,.5):s>N?ss(s,N+.5,N+1):0;const want=s>.04&&s<N+.85?1:hot;lit=mix(lit,want,1-Math.exp(-dt*6));
   L.forEach((l,i)=>{const d=Math.abs(s-(i+1));l.k=1-ss(d,.3,.52);l.live=1-ss(d,.4,.5)})}
  L.forEach(l=>{const d=dist(),z=-D-.38-d,k=l.k;l.m.position.set(mix(l.bx,l.x,k),mix(l.by,l.y,k),mix(-D-.02,z,k));const w=mix(l.w+.1,10.66,k),h=mix(l.h+.1,6,k);l.m.scale.set(w,h,1);const r=w/h/(1024/576);l.m.material.uniforms.crop.value.set(Math.min(1,r),Math.min(1,1/r));l.m.material.uniforms.lit.value=Math.max(lit,l.k);l.m.material.uniforms.live.value=l.live});
  const sh=tl;cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=-sx*sh;cam.projectionMatrix.elements[9]=-sy*sh;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  const v=cam.position.clone().sub(last);last.copy(cam.position);const f=calm?0:.016/dt;if(!isFinite(pm.uniforms.b.value))pm.uniforms.b.value=0;pm.uniforms.b.value=mix(pm.uniforms.b.value,cl(v.z*.55*f,-.42,.42),.5);const sp=cam.position.z<8?1:.3;pm.uniforms.s.value.set(cl(v.x*.12*f*sp,-.1,.1),cl(v.y*.12*f*sp,-.1,.1));pm.uniforms.n.value=now%977;
  // the world behind the nearest letter is rendered from this same camera, so the letter is a real window
  let ai=-1;L.forEach((l,i)=>{if(l.live>0&&(ai<0||l.live>L[ai].live))ai=i});
  if(ai>=0){const l=L[ai],tall=asp<1;if(ai!==was){was=ai;clock=calm?best[ai]:.2}else if(!calm)clock+=dt;wc.quaternion.copy(cam.quaternion);wc.position.set(cam.position.x-l.x+(tall?1.7:-.9),cam.position.y-l.y-(tall?2.1:.35),cam.position.z+D+.35+(tall?4.2:0));wc.projectionMatrix.copy(cam.projectionMatrix);wc.projectionMatrixInverse.copy(cam.projectionMatrixInverse);l.m.material.uniforms.p.value=shoot(l.wo,clock)}else was=-1;
  gl.setRenderTarget(rt);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(post,pc);
  const on=Math.round(s);caps.forEach((c,i)=>{const o=!I&&on===i+1?1-ss(Math.abs(s-on),.05,.2):0;c.style.opacity=o;c.style.setProperty('--y',(1-o)*40+'px');c.inert=o<.5;c.style.visibility=o?'visible':'hidden'});
  $('#hero').style.opacity=I?'':1-ss(s,.04,.25);$('#hero').inert=s>.3;$('#bar').style.transform=`scaleX(${cl(s/(N+1))})`;
  // drop the resolution if this machine can't keep up
  fr++;if(fr>40){slow=slow*.95+dt*.05;if(slow>.026&&q>.8&&fr%60===0){q=Math.max(.8,q-.25);size()}}
  if(scrollY<endTop())requestAnimationFrame(frame);else{idle=true}};
 let idle=false;const endTop=()=>$('#more').offsetTop+innerHeight*.2;addEventListener('scroll',()=>{if(idle&&scrollY<endTop()){idle=false;prev=0;requestAnimationFrame(frame)}},{passive:true});
 window.lab={world:()=>[was,clock],pose:()=>({s,intro:!!I,q,slow,cam:cam.position.toArray(),b:pm.uniforms.b.value,sh:pm.uniforms.s.value.toArray(),wide:wide.toArray(),lit}),skip};requestAnimationFrame(frame);
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const e=document.querySelectorAll('.stop')[+b.dataset.go];scrollTo({top:e.offsetTop+(+b.dataset.go?e.offsetHeight*.15:0),behavior:calm?'auto':'smooth'})});
start().catch(e=>{console.warn('3D is off:',e.message);root.classList.remove('live','intro','load')});
