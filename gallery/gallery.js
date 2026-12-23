const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],H=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const W={yf:-.2732,yc:1.303,ze:4.896,zc:[1.8585,2.86,3.862],ay:.218,ah:.839,aw:.565};
const IDS=['civiclens','niyantra','cascade','launch','booking','lineage'],cv=$('#gl'),arts=$$('#tour article');
const VS=`#version 300 es
void main(){gl_Position=vec4(vec2((gl_VertexID&1)*4-1,(gl_VertexID&2)*2-1),0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;out vec4 O;
uniform vec2 res,oc;uniform vec3 cam;uniform float yaw,F,T,light,sunT,tod,tall,figA,meA,step_,T_,moreA;uniform vec2 fig;uniform vec4 meR;uniform float on[6];
uniform sampler2D wall,floo,endw,ceil_,sunw,sunf,sune,sg,man,me,more;uniform sampler2DArray art;
const float YF=-.2732,YC=1.303,ZE=4.896,Z0=1.34,YA=-.2015,YB=.6375;vec3 amb,sc;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float tp(int k,vec3 o,vec3 d){return k==0?(-1.-o.x)/d.x:k==1?(1.-o.x)/d.x:k==2?(YF-o.y)/d.y:k==3?(YC-o.y)/d.y:(ZE-o.z)/d.z;}
int hit(vec3 o,vec3 d,out float t){t=1e9;int id=4;for(int k=0;k<5;k++){float q=tp(k,o,d);if(q>1e-4&&q<t){t=q;id=k;}}return id;}
vec2 zw(int k){return k==0?vec2(1.576,2.141):k==1?vec2(2.582,3.138):vec2(3.566,4.158);}
vec3 side(int id,vec3 P,vec3 gx,vec3 gy){float L=id==0?-1.:1.;vec2 s=vec2(1./(ZE-Z0),-1./(YC-YF)),u=vec2((P.z-Z0)*s.x,(YC-P.y)/(YC-YF));vec3 c=lin(textureGrad(wall,u,gx.zy*s,gy.zy*s).rgb);
 c*=.965+.07*n(P.zy*420.);float E=0.;if(id==1){float q=textureLod(sunw,vec2(u.x+tod*.16-(1.-sunT)*.3,u.y+tod*.03),clamp(log2(max(length(gx),length(gy))*290.),0.,6.)).r;E=q*q*5.;}
 vec2 e=max(abs(gx.zy),abs(gy.zy))+.0006;
 for(int k=0;k<3;k++){vec2 z=zw(k),m=vec2((z.x+z.y)*.5,(YA+YB)*.5),hs=vec2((z.y-z.x)*.5,(YB-YA)*.5),q=abs(P.zy-m)-hs;float od=length(max(q-.02,0.));vec2 qs=abs(P.zy-m+vec2(0.,.030))-hs-.012;c*=1.-.55*exp(-length(max(qs,0.))*26.)*step(.0,od+1.);
  float fo=smoothstep(e.x,-e.x,q.x-.02)*smoothstep(e.y,-e.y,q.y-.02);if(fo<=0.)continue;float fi=smoothstep(e.x,-e.x,q.x)*smoothstep(e.y,-e.y,q.y);float ed=max(q.x,q.y);vec3 fr=vec3(.0075,.0075,.0085)+vec3(.05)*smoothstep(.0035,.0,abs(ed-.018))+vec3(.02)*smoothstep(.003,.0,abs(ed-.002));
  float un=(P.z-z.x)/(z.y-z.x);if(id==1)un=1.-un;int w=k*2+(id==1?1:0);vec2 g=vec2(1./(z.y-z.x)*(id==1?-1.:1.),-1./(YB-YA));vec3 a=lin(textureGrad(art,vec3(clamp(un,0.,1.),clamp((YB-P.y)/(YB-YA),0.,1.),w),gx.zy*g,gy.zy*g).rgb)*1.12+.006;a=mix(vec3(.55,.55,.56),a,on[w]);float drop=smoothstep(.0,.03,-max(q.x,q.y));a*=.72+.28*drop;c=mix(c,mix(fr,a,fi),fo);}
 c*=mix(.42,1.,smoothstep(0.,.016,P.y-YF))*mix(.55,1.,smoothstep(0.,.02,ZE-P.z));return c*(amb+E*sc*.95);}
vec3 surf(int id,vec3 P,vec3 gx,vec3 gy){if(id<2)return side(id,P,gx,gy);
 if(id==3){vec2 s=vec2(.5,-1./(ZE-2.33)),u=vec2(P.x*.5+.5,(ZE-P.z)/(ZE-2.33));vec3 c=lin(textureGrad(ceil_,u,gx.xz*s,gy.xz*s).rgb);float sl=smoothstep(.45,.75,dot(c,vec3(.33)));return c*mix(amb,mix(vec3(1.25),vec3(1.5,.92,.60),tod),sl);}
 vec2 s=vec2(.5,-1./(YC-YF)),u=vec2(P.x*.5+.5,(YC-P.y)/(YC-YF));vec3 c=lin(textureGrad(endw,u,gx.xy*s,gy.xy*s).rgb)*(.965+.07*n(P.xy*420.));c*=mix(.42,1.,smoothstep(0.,.016,P.y-YF))*mix(.55,1.,smoothstep(0.,.02,1.-abs(P.x)));
 {vec2 m=vec2(0.,tall>.5?.42:.79),hs=vec2(.60,.29),e=max(abs(gx.xy),abs(gy.xy))+.0006,b=abs(P.xy-m)-hs;vec2 qs=max(abs(P.xy-m+vec2(0.,.03))-hs-.012,0.);c*=1.-.55*exp(-length(qs)*26.);float fo=smoothstep(e.x,-e.x,b.x-.02)*smoothstep(e.y,-e.y,b.y-.02),fi=smoothstep(e.x,-e.x,b.x)*smoothstep(e.y,-e.y,b.y);
 if(fo>0.){float ed=max(b.x,b.y);vec3 fr=vec3(.0075,.0075,.0085)+vec3(.05)*smoothstep(.0035,.0,abs(ed-.018));vec2 g=vec2(1.,-1.)/(2.*hs);vec3 a=lin(textureGrad(more,clamp((P.xy-m)*g+.5,0.,1.),gx.xy*g,gy.xy*g).rgb)*1.25+.006;a=mix(vec3(.55,.55,.56),a,moreA);a*=.72+.28*smoothstep(0.,.03,-ed);c=mix(c,mix(fr,a,fi),fo);}}
 float q=textureLod(sune,vec2(u.x+tod*.26+(1.-sunT)*.35,u.y),clamp(log2(max(length(gx),length(gy))*420.),0.,6.)).r;return c*(amb*1.05+q*q*5.*sc*.80);}
vec4 sgs(vec2 u,float l){float y=(32.+u.y*302.)/1098.;return vec4(textureLod(sg,vec2(u.x,y),l).r,textureLod(sg,vec2(u.x,y+1./3.),l).r,textureLod(sg,vec2(u.x,y+2./3.),l).r,1.);}
vec4 letters(vec2 p,vec2 e){vec4 o=vec4(0);float l=clamp(log2(e.x*928.),0.,4.5);if(tall<.5){vec2 u=vec2((p.x+.9698)/1.9396,(1.0389-p.y)/.3253);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)o=sgs(u,l);}
 else{vec2 u=vec2(-1);if(p.y>.79){u=vec2((p.x+.76)/1.52*.52+.003,(1.27-p.y)/.4823);}else u=vec2((p.x+.62)/1.24*.424+.572,(.80-p.y)/.4823);if(u.y>0.&&u.y<1.&&u.x>0.&&u.x<1.&&!(p.y>.79&&u.x>.53)&&!(p.y<=.79&&u.x<.56))o=sgs(u,l);}return o;}
vec4 sign_(vec3 o,vec3 d,float far,float b){float t=(2.2-o.z)/d.z;if(t<=0.||t>far)return vec4(0);vec2 p=o.xy+d.xy*t;vec2 e=vec2(t/F*1.2+b);vec4 s=letters(p,e);float a=s.r;vec3 c=vec3(0);if(a>0.){float ed=s.g*1.1,kd=s.b*4.;c=vec3(.66,.014,.012)*.92*pow(ed,2.6)*(.80+.20*clamp(kd,.3,1.8))+clamp(kd-1.5,0.,4.)*vec3(.022,.016,.016);c*=amb*1.05+sc*.10;}
 float x=1e3;if(tall<.5){if(p.y>1.02)x=min(min(abs(p.x+.8716),abs(p.x+.4082)),min(abs(p.x-.2056),abs(p.x-.8471)));}else if(p.y>9.)x=min(abs(p.x+.55),abs(p.x-.52));float w=.0028,ca=smoothstep(w+e.x,w-e.x*.5,x)*min(1.,w/e.x)*step(p.y,YC);c=mix(vec3(.28,.27,.25)*amb,c,a/max(a+ca*(1.-a),.001));return vec4(c,a+ca*(1.-a));}
// the visitor always stands upright facing down the hall; his legs step as he walks ahead
vec4 guy(vec3 o,vec3 d,float far){if(figA<=0.)return vec4(0);vec2 g=fig-o.xz,m=normalize(g);float t=dot(g,m)/dot(d.xz,m);if(t<=0.||t>far)return vec4(0);vec3 P=o+d*t;float w=clamp(step_,0.,1.),s=sin(T_);vec2 u=vec2(dot(P.xz-fig,vec2(m.y,-m.x))/.1276+.5,1.-(P.y-YF+.003)/.4035);
 float leg=smoothstep(.52,1.,u.y),L=u.x<.5?s:-s;u.y+=leg*max(L,0.)*.055*w-.010*w*abs(cos(T_))*(1.-leg);u.x+=.022*w*s*(1.-u.y);if(u.x<=0.||u.x>=1.||u.y<=0.||u.y>=1.)return vec4(0);vec4 c=texture(man,u);return vec4(lin(c.rgb)*(amb+sc*.05),c.a*figA);}
vec3 look(vec3 o,vec3 d,float b){float t;int id=hit(o,d,t);vec3 P=o+d*t;vec3 c=surf(id,P,vec3(b*.7,0.,b),vec3(0.,b*1.6,0.));vec4 s=sign_(o,d,t,b);c=mix(c,s.rgb,s.a);vec4 g=guy(o,d,t);return mix(c,g.rgb,g.a);}
vec3 ray(vec2 px){vec3 d=vec3((px.x-oc.x)/F,(oc.y-px.y)/F,1.);float cs=cos(yaw),sn=sin(yaw);return vec3(d.x*cs+d.z*sn,d.y,-d.x*sn+d.z*cs);}
void main(){vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec3 d=ray(px),dx=ray(px+vec2(1,0)),dy=ray(px+vec2(0,1)),o=cam;amb=mix(vec3(1.),vec3(.60,.555,.56),tod)*light;sc=mix(vec3(1.02,.96,.86),vec3(1.45,.74,.34),tod)*sunT;
 float t;int id=hit(o,d,t);vec3 P=o+d*t,gx=o+dx*tp(id,o,dx)-P,gy=o+dy*tp(id,o,dy)-P,c;
 if(id==2){float v=(ZE-P.z)/(ZE-.985);vec2 s=vec2(.5,-1./(ZE-.985));float q=textureGrad(floo,vec2(P.x*.5+.5,v),gx.xz*s,gy.xz*s).r;q=pow(q,1./.6)*2.6;float det=mix(1.,q,.9);vec3 r=normalize(d);float fr=pow(1.-abs(r.y),4.);r.y=-r.y;vec3 a=vec3(0);float w=0.;float jit=h(px)-.5;for(int i=0;i<6;i++){float f=(float(i)-2.5+jit)*.42;vec3 k=r;k.y=max(k.y*(1.+f*.16)+f*.012,.002);k.x+=(q-1.)*.010+f*.018;float g=exp(-f*f*.9);a+=look(P,k,.022)*g;w+=g;}a/=w;
  c=vec3(.0225,.0235,.0245)*det*amb;c+=a*(.055+.50*fr)*(.55+.45*det);float S=textureLod(sunf,vec2(P.x*.5+.5,v+tod*.10-(1.-sunT)*.2),1.).r;c+=S*S*sc*vec3(.46,.44,.41)*(.6+.4*det);
  if(figA>0.){vec2 z=(P.xz-fig)/vec2(.075,.05);c*=1.-.7*figA*exp(-dot(z,z)*1.3);}c*=1.-.35*smoothstep(.10,0.,1.-abs(P.x));}
 else c=surf(id,P,gx,gy);
 vec4 s=sign_(o,d,t,0.);c=mix(c,s.rgb,s.a);vec4 g=guy(o,d,t);c=mix(c,g.rgb,g.a);
 if(meA>0.){vec2 u=(px-meR.xy)/meR.zw;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){vec4 m=texture(me,u);vec3 k=lin(m.rgb)*mix(vec3(1.),vec3(1.05,.93,.81),tod)*(.86+.30*u.x)*light;c=mix(c,k,m.a*meA*(tall>.5?smoothstep(1.,.72,u.y):1.));}}
 vec2 q=px/res-.5;c*=1.-smoothstep(.45,1.1,length(q*vec2(1.05,1.)))*.35;c=c/(1.+c*.10);c=pow(max(c,0.),vec3(1./2.2));c+=(h(px+fract(T)*61.)-.5)*.016;O=vec4(c,1.);}`;
let gl,U={},ok=false,probe=()=>null;const load=async(u,n=4)=>{for(let k=0;k<n;k++){try{const i=new Image;i.src='i/'+u+(k?'?'+k:'');await i.decode();return i}catch{await new Promise(r=>setTimeout(r,500*(k+1)))}}throw Error('missing '+u)};
const tallNow=()=>innerWidth/innerHeight<.95;let S={t0:0,intro:0,seen:true,mx:0,my:0,q:1,frames:0,ms:0,live:false,signTall:null,sm:null};
async function start(){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl2');
 const need=['wall','floor','end','ceil','sun-wall','sun-floor','sun-end','sign','man'];const im=await Promise.all(need.map(u=>load(u+'.webp')));
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();const a=sh(gl.VERTEX_SHADER,VS),b=sh(gl.FRAGMENT_SHADER,FS);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getShaderInfoLog(b)||gl.getProgramInfoLog(p));gl.useProgram(p);
 const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const u=gl.getActiveUniform(p,i);U[u.name.replace('[0]','')]=gl.getUniformLocation(p,u.name)}
 const an=gl.getExtension('EXT_texture_filter_anisotropic'),par=(t,mip,rep)=>{gl.texParameteri(t,gl.TEXTURE_WRAP_S,rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,rep?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip&&an)gl.texParameterf(t,an.TEXTURE_MAX_ANISOTROPY_EXT,8);if(mip)gl.generateMipmap(t)};
 S.t2=(u,i,name,rep)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);par(gl.TEXTURE_2D,true,rep);gl.uniform1i(U[name],u)};
 [['wall',1],['floo',1],['endw'],['ceil_',1],['sunw',1],['sunf',1],['sune',1],['sg'],['man']].forEach(([n,rep],k)=>S.t2(k,im[k],n,rep));S.t2(9,new ImageData(1,1),'me');S.t2(11,new ImageData(1,1),'more');load('more.webp').then(i=>{if(ok){S.t2(11,i,'more');S.moreAt=performance.now()}}).catch(()=>0);
 // each artwork fades onto its canvas when its picture has arrived
 S.at=[];gl.activeTexture(gl.TEXTURE10);const at=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,at);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,gl.RGBA8,1024,1520,6);par(gl.TEXTURE_2D_ARRAY,true);gl.uniform1i(U.art,10);
 IDS.forEach((n,k)=>load(n+'.webp').then(i=>{if(!ok)return;gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D_ARRAY,at);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,1024,1520,1,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);S.at[k]=performance.now();if(S.at.filter(Boolean).length===6)second()}).catch(()=>0));
 const second=()=>load('me.webp').then(i=>{if(!S.me&&ok){S.t2(9,i,'me');S.me=true}}).catch(()=>0);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;H.classList.remove('live');fallback()});setTimeout(()=>{if(!S.me)load('me.webp').then(i=>{if(!S.me&&ok){S.t2(9,i,'me');S.me=true}}).catch(()=>0)},6000);ok=true;H.classList.add('live');S.t0=performance.now();size();requestAnimationFrame(draw)}
function size(){if(!ok)return;const r=Math.min(devicePixelRatio||1,tallNow()?1.6:1.5)*S.q;cv.width=Math.round(innerWidth*r);cv.height=Math.round(innerHeight*r);gl.viewport(0,0,cv.width,cv.height);gl.uniform1f(U.tall,+tallNow());}
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
// where you stand: at the door, in front of each artwork, and at the end wall
function shot(i,w,h){const t=tallNow();if(i==='hero'){const F=t?Math.min(w*1.27,h*.80):Math.min(h*1.42,Math.max(w*.7646,h*1.36*.98)),k=t?1:Math.min(1,w*.93/(2*.9698*F/2.2));return{x:0,y:0,z:0,yaw:0,F:F*k,ox:w/2,oy:t?h*.60:Math.max(h*.728,52+1.03*F*k/2.2)}}
 if(i==='end'){const F=t?w*1.5:h*1.02;return{x:t?0:.30,y:t?.10:.34,z:t?3.0:3.42,yaw:0,F,ox:w/2,oy:t?h*.31:h*.56}}
 const r=i%2,th=(r?1:-1)*(t?1.18:1.12),nar=w/h<1.45,F=t?w*1.5:h*1.05,d=t?Math.max(W.aw*F*.92/(w*.80),W.ah*F/(h*.53)):Math.max(W.ah*F/(h*.80),W.aw*F*.9/(w*(nar?.44:.42))),px=t?.5:nar?.27:.325;return{x:(r?1:-1)-Math.sin(th)*d,y:W.ay,z:W.zc[i>>1]-Math.cos(th)*d,yaw:th,F,ox:w*(r?1-px:px),oy:t?h*.31:h*.5}}
const signOK=()=>{const w=innerWidth,h=innerHeight,q=shot('hero',w,h),t=tallNow(),u=q.F/2.2;return[q.oy-(t?1.265:1.03)*u,2*(t?.76:.9698)*u]};
const lerp=(a,b,t)=>{const o={};for(const k of['x','y','z','yaw','F','ox','oy'])o[k]=mix(a[k],b[k],t);return o};
let tops=[],endTop=0;const measure=()=>{tops=arts.map(a=>{const r=a.getBoundingClientRect();return[r.top+scrollY,r.height]});endTop=$('#end').getBoundingClientRect().top+scrollY};
function where(){const y=scrollY,h=innerHeight,out={a:'hero',b:'hero',t:0,k:-1,hold:0,end:0};if(y>endTop-h*1.02&&endTop){out.a=out.b='end';out.end=cl((y-(endTop-h))/h);return out}
 // each project holds still in the middle of its own stretch of scroll
 const pts=[[0,'hero'],[h*.12,'hero']];tops.forEach(([t,l],i)=>{pts.push([t+l*.14,i],[t+l-h*1.05,i])});const last=tops[5];if(last)pts.push([last[0]+last[1]-h*.25,'end']);
 for(let i=0;i<pts.length-1;i++)if(y>=pts[i][0]&&y<=pts[i+1][0]){out.a=pts[i][1];out.b=pts[i+1][1];const u=(y-pts[i][0])/(pts[i+1][0]-pts[i][0]||1);if(out.a===out.b){out.t=0;if(typeof out.a==='number'){out.k=out.a;out.hold=u}}else out.t=ss(0,1,u);return out}
 out.a=out.b=pts.at(-1)[1];return out}
function pose(w,h){const s=where(),c=lerp(shot(s.a,w,h),shot(s.b,w,h),s.t),num=v=>typeof v==='number';let foc=-1,fw=0;if(num(s.a)&&num(s.b)&&s.a===s.b){foc=s.a;fw=1}else if(s.t<.5&&num(s.a)){foc=s.a;fw=1-ss(0,.5,s.t)}else if(num(s.b)){foc=s.b;fw=ss(.5,1,s.t)}const hero=s.a==='hero'&&s.b==='hero'?1:s.a==='hero'?1-s.t:s.b==='hero'?s.t:0;return{...s,c,foc,fw,hero}}
let last=0;function draw(now){if(!ok)return;S.raf=requestAnimationFrame(draw);if(!S.seen||document.hidden){last=now;return}const dt=Math.min(.1,(now-last)/1000);last=now;const r=cv.width/innerWidth,w=innerWidth,h=innerHeight,p=pose(w,h),T=(now-S.t0)/1000;
 // follow the scroll smoothly instead of copying every wheel click
 if(!S.c||p.end||(S.end&&!p.end))S.c={...p.c};else{const k=1-Math.exp(-dt*9);for(const q in S.c)S.c[q]=mix(S.c[q],p.c[q],k)}S.end=p.end>0;S.mx=mix(S.mx,S.tx||0,1-Math.exp(-dt*3));S.my=mix(S.my,S.ty||0,1-Math.exp(-dt*3));
 const c=S.c,mv=p.hero*.10+p.end*.05+(p.fw?.03:0),X=c.x+Math.cos(c.yaw)*S.mx*mv,Z=c.z-Math.sin(c.yaw)*S.mx*mv,t=tallNow(),live=scrollY<h*.1?T:99;
 S.tod=S.tod===undefined?0:mix(S.tod,ss(.12,1,scrollY/Math.max(1,endTop-h)),1-Math.exp(-dt*5));
 gl.uniform2f(U.res,cv.width,cv.height);gl.uniform2f(U.oc,(c.ox+S.mx*mv*c.F/3.2)*r,c.oy*r);gl.uniform3f(U.cam,X,c.y+S.my*mv*.3,Z);gl.uniform1f(U.yaw,c.yaw);gl.uniform1f(U.F,c.F*r);gl.uniform1f(U.T,T%600);
 gl.uniform1f(U.light,mix(.05,1,ss(.1,1.7,live)));gl.uniform1f(U.sunT,ss(.7,2.7,live));gl.uniform1f(U.tod,S.tod);gl.uniform1fv(U.on,IDS.map((_,i)=>S.at[i]?ss(0,.6,(now-S.at[i])/1000):0));
 // the visitor keeps ahead of the camera, so he is there each time it turns back to the hall
 {const e=p.a==='end'?1:p.b==='end'?p.t:0,fz=Math.min(c.z+(t?1.12:1.48),t?4.2:4.28),fx=t?.09*(1-e):.62*Math.min(1,w/h/1.78)*e,mvd=S.fz===undefined?0:Math.hypot(fz-S.fz,fx-S.fx);S.walk=mix(S.walk||0,cl(mvd/Math.max(dt,.001)/.25),1-Math.exp(-dt*7));S.ph=(S.ph||0)+mvd*26;S.fz=fz;S.fx=fx;gl.uniform2f(U.fig,fx,fz);gl.uniform1f(U.step_,S.walk);gl.uniform1f(U.T_,S.ph);gl.uniform1f(U.figA,p.end?1-ss(.8,.95,p.end):1);gl.uniform1f(U.moreA,S.moreAt?ss(0,.6,(now-S.moreAt)/1000):0)}
 {const a=p.end?ss(.30,.85,p.end):0,hh=t?h*.38:h*.90,ww=hh*1056/1418,bx=(t?.5:.755)*w-ww/2-S.mx*6,by=t?h*.62:h*1.004;gl.uniform1f(U.meA,S.me?a:0);gl.uniform4f(U.meR,bx*r,(by-hh)*r,ww*r,hh*r)}
 gl.drawArrays(gl.TRIANGLES,0,3);S.p=p;{const v=(1-ss(.02,.26,scrollY/h)).toFixed(3);if(v!==S.intro)H.style.setProperty('--intro',S.intro=v)}arts.forEach((a,i)=>{const v=p.foc===i?ss(.62,1,p.fw):0;a.firstElementChild.style.opacity=v;a.classList.toggle('lit',v>.5);0});
 // drop the resolution a step if this device can't keep up
 S.frames++;S.ms+=dt;if(S.frames===50){const f=S.frames/S.ms;if(f<38&&S.q>.5&&!S.lock){S.q=Math.max(.5,S.q*.8);size()}S.fps=f;S.frames=0;S.ms=0}}
function fallback(){H.classList.add('flat');arts.forEach(a=>{a.firstElementChild.style.cssText=''})}
probe=(x=.5,y=.5)=>{const b=new Uint8Array(4);const n=performance.now();draw(n);cancelAnimationFrame(S.raf);S.raf=requestAnimationFrame(draw);gl.readPixels(cv.width*x|0,cv.height*(1-y)|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);return[...b]};
window.lab={lit:()=>S.at.filter(Boolean).length,sign:()=>{const g=signOK();return[0,0,g[0],0,g[1]]},probe:(x,y)=>probe(x,y),pose:()=>({ok,k:S.p?.k,hero:S.p?.hero,end:S.p?.end,foc:S.p?.foc,fw:S.p?.fw,tod:S.tod,fps:S.fps,q:S.q,me:S.me}),tops:()=>tops,S};
if(calm)fallback();else{H.classList.add('film');measure();new ResizeObserver(measure).observe(document.body);start().catch(e=>{console.warn(e.message);H.classList.remove('film');fallback()});
 addEventListener('resize',()=>{measure();size()});addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){S.tx=(e.clientX/innerWidth-.5)*2;S.ty=-(e.clientY/innerHeight-.5)*2}},{passive:true});
 addEventListener('deviceorientation',e=>{if(e.gamma==null||matchMedia('(hover:hover)').matches)return;S.tx=cl(e.gamma/25,-1,1);S.ty=cl((e.beta-45)/30,-1,1)});
 const solid=$('#plain');new IntersectionObserver(()=>{},{}).observe(solid);addEventListener('scroll',()=>{const r=solid.getBoundingClientRect();S.seen=!(r.top<=0&&r.bottom>=innerHeight)},{passive:true});
 // keyboard: when a link inside a project gets focus, bring that project to rest on the wall
 arts.forEach((a,i)=>a.addEventListener('focusin',e=>{if(!ok||!e.target.matches(':focus-visible'))return;const[t,l]=tops[i],y=t+l*.14+(l-innerHeight*1.05-l*.14)*.25;if(S.p?.foc!==i||S.p.fw<1)scrollTo({top:y,behavior:'instant'})}))}
