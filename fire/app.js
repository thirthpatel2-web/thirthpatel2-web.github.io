'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;root.classList.add('js');
let fire=null;// set once the simulation is running
// ---- projects: the band comes in from the side you came from, and salts the flame ----
const SALT={sys:[0,0,.35],ai:[1,0,0],sec:[0,1,0]};let salt=[0,0,0];
// each row catches fire in its own colour as it reaches the middle of the screen
const lit=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)fire?.flash(e.target.getBoundingClientRect(),SALT[e.target.closest('li').dataset.k])}),{rootMargin:'-42% 0px -46% 0px'});
$$('#menu li').forEach(li=>{const bt=$('button',li),band=$('.band',li),size=()=>li.style.setProperty('--h',bt.offsetHeight+'px');
 const go=(on,up)=>{size();if(calm){band.style.visibility=on?'visible':'hidden';band.style.transform=on?'none':'';return}li.classList.toggle('over',on);const off=`translateY(${up?-101:101}%)`,now=on?off:getComputedStyle(band).transform;band.style.visibility='visible';band.getAnimations().filter(a=>a.id==='band').forEach(a=>a.cancel());const a=band.animate([{transform:now},{transform:on?'translateY(0)':off}],{duration:420,easing:'cubic-bezier(.2,.75,.1,1)',fill:'forwards'});a.id='band';if(!on)a.onfinish=()=>{band.style.visibility='hidden'}};
 const top=e=>{const r=bt.getBoundingClientRect();return e.clientY<r.top+r.height/2};
 if(fine){bt.addEventListener('pointerenter',e=>{go(true,top(e));salt=SALT[li.dataset.k];fire?.flash(bt.getBoundingClientRect(),salt)});bt.addEventListener('pointerleave',e=>{go(false,top(e));salt=[0,0,0]})}
 lit.observe(bt);
 bt.onclick=()=>{const on=li.classList.toggle('open');bt.setAttribute('aria-expanded',on);if(on)fire?.flash(bt.getBoundingClientRect(),SALT[li.dataset.k])}});
// ---- curved loop: drag it, or let it run ----
{const svg=$('#loop svg'),tp=$('textPath',svg),path=$('#arc'),unit=svg.dataset.text.replace(/\//g,' / ').replace(/\s+/g,' ').trim()+' \u00a0';let one=0,x=0,v=calm?0:-70,hold=null,raf=0,last=0,seen=false;
 const fit=()=>{tp.textContent=unit;one=tp.getComputedTextLength();if(!one)return;tp.textContent=unit.repeat(Math.ceil(path.getTotalLength()/one)+2);put()},put=()=>{x=((x%one)-one)%one;tp.setAttribute('startOffset',x)};
 const tick=t=>{raf=0;const d=Math.min(.04,(t-last)/1000);last=t;if(!hold){const rest=calm?0:v<0?-70:70;v+=(rest-v)*(1-Math.exp(-d*1.6));x+=v*d;put()}if(seen&&(hold||Math.abs(v)>.5))raf=requestAnimationFrame(tick)},wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
 document.fonts.load('86px Dela').then(fit);new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)wake()}).observe(svg);
 svg.addEventListener('pointerdown',e=>{if(e.button)return;hold={x:e.clientX,t:e.timeStamp};svg.setPointerCapture(e.pointerId);wake()});svg.addEventListener('pointermove',e=>{if(!hold)return;const k=1440/svg.getBoundingClientRect().width,dx=(e.clientX-hold.x)*k,dt=Math.max(4,e.timeStamp-hold.t)/1000;v=v*.6+dx/dt*.4;x+=dx;put();hold={x:e.clientX,t:e.timeStamp}});const end=()=>{hold=null;v=Math.max(-3000,Math.min(3000,v));wake()};svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end)}
// ---- the fire: one fluid for the whole page, fuelled by the letters of the name ----
async function start(){
 if(calm)return;// reduced motion gets the still photograph of the fire
 const cv=$('#gl'),gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl||!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return;
 const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});const[me,light]=await Promise.all([load('lean.webp'),load('lean-light.webp'),document.fonts.load('100px Dela')]);
 const VS=`#version 300 es
 in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0,1);}`,HEAD=`#version 300 es
 precision highp float;in vec2 u;out vec4 o;uniform vec2 px;uniform float asp,dt,time;
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/max(dot(d,d),1e-7),0.,1.));}
 `;
 const mk=src=>{const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,src.v||VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,HEAD+src.f));gl.bindAttribLocation(P,0,'p');gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(P));const U={};for(let i=0,n=gl.getProgramParameter(P,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(P,i).name;U[k]=gl.getUniformLocation(P,k)}return{P,U}};
 const advV=mk({f:`uniform sampler2D V,Q;uniform vec2 shift;uniform vec4 cur;uniform vec2 cv;uniform float cr;
 void main(){vec2 v=texture(V,u).xy,c=u-dt*v/vec2(asp,1.)+shift;v=texture(V,c).xy*exp(-dt*.9);vec4 q=texture(Q,c);float T=q.r;
 v.y+=dt*T*5.6;v.x+=dt*T*((n(vec2(u.x*asp*9.,u.y*5.-time*2.6))-.5)*9.+(n(vec2(u.x*asp*24.,u.y*13.-time*5.))-.5)*7.);
 float d=seg(vec2(u.x*asp,u.y),cur.xy,cur.zw);v+=cv*exp(-d*d/(cr*cr))*.5;
 vec2 e=smoothstep(vec2(0),vec2(.02),u)*smoothstep(vec2(0),vec2(.02),1.-u);v.x*=e.x;o=vec4(clamp(v,-1.7,1.7),0,1);}`});
 const curl=mk({f:`uniform sampler2D V;void main(){o=vec4(texture(V,u+vec2(px.x,0)).y-texture(V,u-vec2(px.x,0)).y-texture(V,u+vec2(0,px.y)).x+texture(V,u-vec2(0,px.y)).x,0,0,1);}`});
 const vort=mk({f:`uniform sampler2D V,C;void main(){float l=abs(texture(C,u-vec2(px.x,0)).x),r=abs(texture(C,u+vec2(px.x,0)).x),b=abs(texture(C,u-vec2(0,px.y)).x),t=abs(texture(C,u+vec2(0,px.y)).x),c=texture(C,u).x;vec2 f=vec2(t-b,l-r);f/=length(f)+1e-4;o=vec4(texture(V,u).xy+f*c*dt*6.5,0,1);}`});
 const divg=mk({f:`uniform sampler2D V,Q;void main(){float d=.5*(texture(V,u+vec2(px.x,0)).x-texture(V,u-vec2(px.x,0)).x+texture(V,u+vec2(0,px.y)).y-texture(V,u-vec2(0,px.y)).y);o=vec4(d-texture(Q,u).r*.0006,0,0,1);}`});
 const pres=mk({f:`uniform sampler2D R,D;void main(){o=vec4((texture(R,u+vec2(px.x,0)).x+texture(R,u-vec2(px.x,0)).x+texture(R,u+vec2(0,px.y)).x+texture(R,u-vec2(0,px.y)).x-texture(D,u).x)*.25,0,0,1);}`});
 const grad=mk({f:`uniform sampler2D V,R;void main(){o=vec4(texture(V,u).xy-.5*vec2(texture(R,u+vec2(px.x,0)).x-texture(R,u-vec2(px.x,0)).x,texture(R,u+vec2(0,px.y)).x-texture(R,u-vec2(0,px.y)).x),0,1);}`});
 // heat: r temperature, g copper, b strontium, a sodium
 const advQ=mk({f:`uniform sampler2D V,Q,M;uniform vec2 shift;uniform vec4 hero,cur,fl;uniform vec3 cs,fs;uniform float cr,ch,fa,bed,burn,cool;
 void main(){vec2 v=texture(V,u).xy;vec2 k0=dt/vec2(asp,1.),b=u-k0*v,c1=b+shift;vec2 v1=texture(V,b).xy;vec4 q=texture(Q,c1),qa=texture(Q,c1+vec2(px.x,0)),qb=texture(Q,c1-vec2(px.x,0)),qc=texture(Q,c1+vec2(0,px.y)),qd=texture(Q,c1-vec2(0,px.y)),lo=min(q,min(min(qa,qb),min(qc,qd))),hi=max(q,max(max(qa,qb),max(qc,qd)));q=clamp(q+.5*(texture(Q,u+shift)-texture(Q,b+k0*v1+shift)),lo,hi);float T=q.r;T=max(0.,T-dt*(cool+T*.5+T*T*T*.5));q.gba*=exp(-dt*.5);
 vec2 s=vec2(u.x*asp,u.y),m=(u-hero.xy)/hero.zw;
 if(burn>0.&&m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){float f=texture(M,vec2(m.x,1.-m.y)).r,k=n(vec2(s.x*11.,time*1.3))*.62+n(vec2(s.x*34.,s.y*12.-time*4.))*.55;T+=dt*f*burn*smoothstep(.36,.88,k)*(asp<1.?24.:15.);}
 float d=seg(s,cur.xy,cur.zw),c=exp(-d*d/(cr*cr))*ch*dt*(.55+.9*n(s*38.+time*3.));T+=c*15.;q.gba+=cs*c*22.;
 if(bed>0.){vec2 a=(u-fl.xy)/fl.zw;float logs=smoothstep(1.,.55,abs(a.y+.6*sin(s.x*31.)*.5))*smoothstep(1.,.7,abs(a.x))*smoothstep(.25,.5,fract(s.x*8.5+.2*a.y)),k=n(vec2(s.x*11.,time*1.3))*.62+n(vec2(s.x*34.,s.y*12.-time*4.))*.55;T+=dt*logs*smoothstep(.36,.88,k)*15.;}
 if(fa>0.){vec2 a=abs(u-fl.xy)-fl.zw;float r=smoothstep(.012,0.,max(a.x,a.y))*smoothstep(.45,.9,n(vec2(s.x*21.,time*5.)))*fa*dt;T+=r*13.;q.gba+=fs*r*20.;}
 o=clamp(vec4(T,q.gba),0.,2.6);}`});
 const show=mk({f:`uniform sampler2D Q,V,A,N,M;uniform vec4 man,hero;uniform float dim,name,cap,low;
 vec3 flame(vec4 q){float T=q.r;float a=smoothstep(.02,.55,T);vec3 c=vec3(1.,.055,.004)*pow(T,1.25)*.62+vec3(1.,.27,.018)*pow(T,2.3)*1.05+vec3(1.,.62,.16)*pow(T,4.2)*.8;float L=a*.5+pow(T,1.7)*1.2,w=pow(T,4.)*.35;vec3 g=clamp(q.gba,0.,1.);c=mix(c,(vec3(.05,1.,.3)*L+w),g.r);c=mix(c,(vec3(1.,.05,.07)*L*1.1+w),g.g);c=mix(c,(vec3(1.,.5,.03)*L*1.1+w),g.b);return c;}
 float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
 // fine threads the grid is too coarse to carry, bent by the same flow
 vec4 fine(vec4 q,vec2 v){vec2 s=vec2(u.x*asp,u.y);float a=fb(vec2(s.x*15.-v.x*3.,s.y*6.-time*2.4-v.y*1.6)),b=fb(vec2(s.x*38.-v.x*5.,s.y*13.-time*4.6));float k=.52+.72*a+.34*(b-.5);q.r*=mix(1.,k,smoothstep(0.,.5,q.r)*(1.-.55*smoothstep(1.1,1.9,q.r)));return q;}
 void main(){vec2 v=texture(V,u).xy;vec4 q=fine(texture(Q,u),v);vec3 f0=flame(q),c=f0;vec4 g3=textureLod(Q,u,3.2),g5=textureLod(Q,u,5.);c+=flame(g3*vec4(.8,1,1,1))*.16+flame(g5*vec4(1.2,1,1,1))*.12;
 c*=dim;
 vec2 g=(u-hero.xy)/hero.zw;if(g.y>0.&&g.y<1.){vec2 t=vec2(g.x,1.-g.y);float e=texture(M,t).r;c*=.06+.94*smoothstep(low-.13,low+.01,u.y);float under=textureLod(M,t,4.5).r;float near2=smoothstep(.0,.55,textureLod(M,t,5.5).r);c*=1.-.86*near2*(1.-e);
  if(e>.004){float core=smoothstep(.42,.98,textureLod(M,t,3.6).r),y=clamp((u.y-name+cap)/cap,0.,1.);vec2 s=vec2(u.x*asp,u.y);float w=fb(vec2(s.x,s.y-time*.05)*2.2/cap),z=fb(vec2(s.x,s.y-time*.02)*7./cap);float hot=clamp(.28+core*.34+(w-.5)*.55+(z-.5)*.28+(y-.5)*.38,0.,1.);vec3 iron=mix(vec3(.62,.12,.012),vec3(1.,.34,.045),smoothstep(0.,.34,hot));iron=mix(iron,vec3(1.45,.86,.33),smoothstep(.3,.66,hot));iron=mix(iron,vec3(1.9,1.5,.9),smoothstep(.62,1.,hot));vec2 gx=vec2(.0016/asp*2.,.0016*2.);float bev=texture(M,t+vec2(0.,-.022*cap)).r-texture(M,t+vec2(0.,.022*cap)).r;iron*=1.+bev*-.35;c=mix(c,iron,e);}}
 vec2 m=(u-man.xy)/man.zw;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec2 t=vec2(m.x,1.-m.y);float sh=max(textureLod(A,t+vec2(-.004,-.014),3.5).a,textureLod(A,t+vec2(-.006,-.03),5.).a*.8);c*=1.-.72*sh*smoothstep(1.,.9,t.y)*smoothstep(name+cap*.12,name-cap*.02,u.y);vec4 a=texture(A,t);vec3 k=texture(N,t).xyz;vec2 nn=(k.xy-vec2(.502))*2.;nn.y=-nn.y;
  vec3 b=pow(a.rgb,vec3(2.2));float y=dot(b,vec3(.3,.6,.1));if(t.y>.86&&u.y>name&&abs(t.x-.4985)<.243)c=vec3(.001);b=mix(vec3(y),b,.72);
  vec3 near=flame(vec4(1.5,1,1,1)*textureLod(Q,u+nn*vec2(.05/asp,.05),3.2)),far=flame(vec4(1.7,1,1,1)*textureLod(Q,u+nn*vec2(.13/asp,.13)-vec2(0,.05),5.)),low=flame(vec4(1.6,1,1,1)*textureLod(Q,vec2(u.x,u.y-.2),6.));float s=length(nn);
  vec3 lit=b*(vec3(.60,.54,.52)+min(far,vec3(1.6))*s*1.2+low*.5)+min(near,vec3(1.5,.8,.34))*k.z*(.05+b*1.25);lit*=1.-.85*smoothstep(.74,.875,t.y)*smoothstep(.135,.09,abs(t.x-.4985));lit=pow(1.-exp(-lit*1.75),vec3(.4545));c=mix(c,-log(max(vec3(.002),1.-min(pow(lit,vec3(2.2)),.985)))/1.5,a.a);}
 c=1.-exp(-c*1.5);c=pow(c,vec3(.4545));c+=(h(gl_FragCoord.xy+fract(time)*91.)-.5)/160.;c=max(c,vec3(.027,.02,.02));o=vec4(c,1);}`});
 const ember=mk({v:`#version 300 es
 in vec2 p;uniform float time,asp,size;uniform vec4 hero;out vec2 u;out float g;void main(){float s=p.x*97.+p.y*31.,life=2.2+3.*fract(s*3.7),k=fract(time/life+fract(s*5.1)),c=floor(time/life+fract(s*5.1));float x=fract(sin(c*12.9+s)*4375.5),w=sin(time*1.7+s)*.022+sin(time*3.9+s*2.)*.009;vec2 q=vec2(hero.x+hero.z*x+w*(.4+k*3.),hero.y+hero.w*(.27+k*(.45+.4*fract(s*1.3))));u=q;g=smoothstep(0.,.08,k)*pow(1.-k,1.4)*(.55+.45*sin(time*17.+s));gl_Position=vec4(q*2.-1.,0,1);gl_PointSize=size*(.6+fract(s*9.1))*(1.-k*.5);}`,f:`in float g;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*4.)*g;o=vec4(vec3(1.,.5,.14)*a,a);}`});
 return run({cv,gl,advV,curl,vort,divg,pres,grad,advQ,show,ember,me,light})}
function run({cv,gl,advV,curl,vort,divg,pres,grad,advQ,show,ember,me,light}){
 const quad=gl.createVertexArray();gl.bindVertexArray(quad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const EN=innerWidth<700?46:110,dots=gl.createVertexArray();gl.bindVertexArray(dots);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Array.from({length:EN*2},()=>Math.random())),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(quad);
 const tex=(img,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t};
 const A=tex(me,true),Nn=tex(light),M=gl.createTexture();const buf=(w,h,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,mip?Math.floor(Math.log2(Math.max(w,h)))+1:1,gl.RGBA16F,w,h);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('no float buffers');gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);return{t,f,w,h}},two=(w,h,m)=>{let a=buf(w,h,m),b=buf(w,h,m);return{get r(){return a},get w(){return b},swap(){[a,b]=[b,a]},all:[a,b]}};
 let capH=1,capTop=0,W,H,asp,V,R,Q,C,D,sc=1,hero=$('#top'),end=$('#contact'),man={},time=20,lastY=scrollY;const slim=innerWidth<700;
 const use=(p,to,vals)=>{gl.useProgram(p.P);if(to){gl.bindFramebuffer(gl.FRAMEBUFFER,to.f);gl.viewport(0,0,to.w,to.h)}else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height)}let s=0;const all={asp,time,...vals};for(const k in all){const l=p.U[k];if(!l)continue;const v=all[k];if(typeof v==='number')gl.uniform1f(l,v);else if(Array.isArray(v))gl[`uniform${v.length}f`](l,...v);else{gl.activeTexture(gl.TEXTURE0+s);gl.bindTexture(gl.TEXTURE_2D,v.t||v);gl.uniform1i(l,s++)}}gl.drawArrays(gl.TRIANGLES,0,3)};
 const mask=()=>{const c=document.createElement('canvas'),r=hero.getBoundingClientRect(),k=Math.min(2,Math.max(1,sc));c.width=Math.round(r.width*k);c.height=Math.round(r.height*k);const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.fillStyle='#fff';const fs=parseFloat(getComputedStyle($('h1')).fontSize);g.font=`${fs*k}px Dela`;if('letterSpacing'in g)g.letterSpacing=parseFloat(getComputedStyle($('h1')).letterSpacing)*k+'px';g.textBaseline='alphabetic';for(const s of $$('h1 span')){const b=s.getBoundingClientRect(),m=g.measureText('H'),mid=(b.top+b.bottom)/2-r.top;capH=m.actualBoundingBoxAscent/k;capTop=(b.height-capH)/2;g.fillText(s.textContent,(b.left-r.left)*k,mid*k+m.actualBoundingBoxAscent/2)}
  gl.bindTexture(gl.TEXTURE_2D,M);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.generateMipmap(gl.TEXTURE_2D)};
 const size=()=>{W=cv.clientWidth;H=cv.clientHeight;asp=W/H;sc=Math.min(devicePixelRatio||1,1.5)*quality;cv.width=Math.round(W*sc);cv.height=Math.round(H*sc);for(const x of[V,R,Q])x?.all.forEach(b=>{gl.deleteTexture(b.t);gl.deleteFramebuffer(b.f)});for(const x of[C,D])if(x){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}const a=Math.round((slim?150:170)*Math.sqrt(quality)),b=Math.round((slim?340:480)*Math.sqrt(quality)),w=n=>Math.round(n*asp);V=two(w(a),a);R=two(w(a),a);C=buf(w(a),a);D=buf(w(a),a);Q=two(w(b),b,true);mask()};
 let bare=false,quality=1;cv.style.display='block';size();cv.style.display='';
 let P=null,flash=null,quiet=0,raf=0,last=0,slow=0,heat=0;
 const rectTop=e=>e.getBoundingClientRect().top;const rect=e=>{const r=e.getBoundingClientRect();return[r.left/W,1-r.bottom/H,r.width/W,r.height/H]};
 const closing=()=>{const r=rect(end);return W>900&&r[1]+r[3]>.35};
 const step=dt=>{time+=dt;const y=scrollY,shift=[0,(lastY-y)/H*-1];lastY=y;const hr=rect(hero),on=hr[1]<.98,burn=on?1:0;
  let cur=[-9,-9,-9,-9],cvv=[0,0],ch=0;if(P&&P.n){cur=[P.a/H,1-P.b/H,P.x/H,1-P.y/H];const vx=(P.x-P.a)/H/dt,vy=-(P.y-P.b)/H/dt,s=Math.hypot(vx,vy);cvv=[vx*.55,vy*.55];ch=Math.min(1,s*1.4);P.a=P.x;P.b=P.y;P.n=0;if(s>0)heat=1}
  const pv={px:[1/V.r.w,1/V.r.h],dt};use(advV,V.w,{...pv,V:V.r,Q:Q.r,shift,cur,cv:cvv,cr:.045});V.swap();use(curl,C,{...pv,V:V.r});use(vort,V.w,{...pv,V:V.r,C});V.swap();use(divg,D,{...pv,V:V.r,Q:Q.r});for(let i=0;i<(slim?12:18);i++){use(pres,R.w,{...pv,R:R.r,D});R.swap()}use(grad,V.w,{...pv,V:V.r,R:R.r});V.swap();
  let bed=0,fa=0,fl=[0,0,0,0],fs=[0,0,0];if(flash){flash.t-=dt;fa=Math.max(0,flash.t/.35);fl=flash.b;fs=flash.s;heat=1;if(flash.t<=0)flash=null}
  // the page ends beside a bonfire, in the empty half of the last screen
  const near=closing();if(near&&!flash){bed=1;fl=[.8,.17,.17,.035]}
  use(advQ,Q.w,{dt,cool:asp<1?.42:.95,px:[1/Q.r.w,1/Q.r.h],V:V.r,Q:Q.r,M,shift,hero:hr,burn,cur,cs:salt,cr:slim?.03:.022,ch,fl,fs,fa,bed});Q.swap();heat=Math.max(0,heat-dt/4.5);return on||near||heat>0};
 const paint=()=>{gl.bindTexture(gl.TEXTURE_2D,Q.r.t);gl.generateMipmap(gl.TEXTURE_2D);const hr=rect(hero),on=hr[1]<1,k=Math.max(0,Math.min(1,(1-hr[1])*1.4-.2));use(show,null,{Q:Q.r,V:V.r,M,hero:bare?[9,9,1,1]:hr,cap:capH/H,low:1-(rectTop($$('h1 span')[1])+capTop+capH)/H,A,N:Nn,man:bare?[-9,-9,1,1]:rect($('#me')),name:1-(rectTop($('h1 span'))+capTop)/H,dim:Math.max(.62+.38*k,closing()?.92:0)});if(on){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(dots);gl.useProgram(ember.P);gl.uniform1f(ember.U.time,time);gl.uniform1f(ember.U.size,H*sc*.0085);gl.uniform4f(ember.U.hero,...hr);gl.drawArrays(gl.POINTS,0,EN);gl.bindVertexArray(quad);gl.disable(gl.BLEND)}};
 const tick=t=>{raf=0;const d=(t-last)/1000;last=t;if(d>.029&&d<.3)slow++;else slow=Math.max(0,slow-.6);if(slow>45&&quality>.5){quality*=.75;slow=0;size()}const go=step(Math.min(.022,Math.max(.006,d||.016)));paint();if(go&&!document.hidden)raf=requestAnimationFrame(tick)};
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
 fire={flash(r,s){flash={t:.35,s,b:[(r.left+r.width/2)/W,1-(r.top+r.height/2)/H,r.width/2/W,r.height/2/H]};wake()}};
 for(let i=0;i<70;i++)step(.016);root.classList.add('live');
 {wake();addEventListener('scroll',wake,{passive:true});document.addEventListener('visibilitychange',wake);
  addEventListener('pointermove',e=>{if(!P||e.pointerType==='touch'&&P.id!==e.pointerId)P={a:e.clientX,b:e.clientY,n:0,id:e.pointerId};P.x=e.clientX;P.y=e.clientY;P.n=1;wake()},{passive:true})}
 let z,ow=innerWidth;addEventListener('resize',()=>{clearTimeout(z);z=setTimeout(()=>{if(slim&&innerWidth===ow)return;ow=innerWidth;size();for(let i=0;i<50;i++)step(.016);wake()},140)});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);root.classList.remove('live');fire=null});
 window.lab={state:()=>({running:!!raf,quality,time,heat}),png:b=>{bare=b;paint();bare=false;return cv.toDataURL('image/jpeg',.86)}}}
start().catch(e=>{root.classList.remove('live');console.info('Fire is off:',e.message)});
