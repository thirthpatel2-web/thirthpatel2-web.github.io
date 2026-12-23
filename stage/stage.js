const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],H=document.documentElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const W={f:1488.658,cy:796.145,D:10.9785,R:8.5215,yt:2.5737,yb:-.7518,ang:[[-1.6327,-1.18],[-1.1201,-.6188],[-.5547,-.0356],[.0356,.5547],[.6188,1.1201],[1.18,1.6327]]};
const IDS=['civiclens','niyantra','cascade','launch','booking','lineage'],REAL={0:'civiclens',3:'launch',4:'booking',5:'lineage'},cv=$('#gl'),arts=$$('#tour article');
const VS=`#version 300 es
void main(){gl_Position=vec4(vec2((gl_VertexID&1)*4-1,(gl_VertexID&2)*2-1),0.,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DArray;out vec4 O;
uniform vec2 res,oc;uniform vec3 cam;uniform float yaw,F,T,ring,sign,smoke,figA,figX,figZ,figH,figW,figB,foc,fw,realA,amb,tall,puff,hot;uniform vec3 sgp;uniform float on[6];uniform vec2 A[6];
uniform sampler2D hall,sg,sgl,back,me;uniform sampler2DArray art,lab,real;
const float R=${W.R},D=${W.D},YT=${W.yt},YB=${W.yb};
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec3 lin(vec3 c){return c*c;}
float cyl(vec3 o,vec3 d){vec2 p=vec2(o.x,o.z-D);float a=dot(d.xz,d.xz),b=dot(p,d.xz),c=dot(p,p)-R*R;return (-b+sqrt(max(b*b-a*c,0.)))/a;}
vec3 plate(vec3 P,out float py){vec2 q=vec2(1344.+${W.f}*P.x/max(P.z,.5),${W.cy}-${W.f}*P.y/max(P.z,.5));py=q.y;vec2 u=q/vec2(2688.,1512.);u.x=abs(u.x);u.x=1.-abs(1.-u.x);return lin(texture(hall,clamp(u,.002,.998)).rgb);}
vec4 screens(float a,float y,float lod){vec4 o=vec4(0);for(int k=0;k<6;k++){float w=A[k].y-A[k].x,u=(a-A[k].x)/w,v=(YT-y)/(YT-YB),e=.004+lod*.02;float m=smoothstep(-e,e,u)*smoothstep(-e,e,1.-u)*smoothstep(-e,e,v)*smoothstep(-e,e,1.-v);if(m<=0.)continue;
  float s=w*R/(YT-YB)/1.3;vec2 q=vec2(clamp(u,0.,1.)*s+(1.-s)*(k==0||k==5?.5:.5),clamp(v,0.,1.));vec3 c=lin(textureLod(art,vec3(q,k),lod).rgb);float me_=foc==float(k)?1.:0.;
  vec4 l=textureLod(lab,vec3(clamp(u,0.,1.)*s,q.y,k),max(lod-1.,0.));float la=l.a*(1.-fw)*(1.-hot);c*=1.-smoothstep(.5,1.,v)*.72*(1.-me_*fw);c=mix(c,l.rgb/max(l.a,.01)*.9,la);
  if(me_>0.&&realA>0.){float j=k==0?0.:k==3?1.:k==4?2.:3.;vec3 rr=lin(textureLod(real,vec3(clamp(u,0.,1.)*s,q.y,j),lod).rgb)*.62;float w2=smoothstep(0.,.12,realA*1.12-v);c=mix(c,rr,w2);c+=vec3(1.,.5,.3)*exp(-pow((realA*1.12-v)*26.,2.))*step(realA,.999)*.8;}
  float dim=mix(1.,.13,fw*(1.-me_));o.rgb+=c*on[k]*dim*m*(hot>.5?.5:1.);o.a+=m;}return o;}
float texS(vec3 o,vec3 d,out float g){float t=(12.-o.z)/d.z;g=0.;if(t<=0.)return 0.;vec2 p=o.xy+d.xy*t,sz=tall>.5?vec2(9.4,7.809):vec2(15.62,4.576);vec2 c=sgp.xy;sz*=sgp.z;vec2 u=(p-c)/sz+.5;u.y=1.-u.y;vec2 b=step(vec2(0),u)*step(u,vec2(1));vec2 cu=clamp(u,0.,1.);g=texture(sgl,cu).r*b.x*b.y;return texture(sg,cu).r*b.x*b.y;}
vec4 fig(vec3 o,vec3 d){if(figA<=0.)return vec4(0);float t=(figZ-o.z)/d.z;if(t<=0.)return vec4(0);vec2 p=o.xy+d.xy*t;vec2 u=vec2((p.x-figX)/figW+.5,1.-(p.y-figB)/figH);if(u.x<=0.||u.x>=1.||u.y<=0.||u.y>=1.)return vec4(0);vec4 c=hot>.5?texture(me,u):texture(back,u);c.rgb=lin(c.rgb);return c;}
void main(){vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec3 d=vec3((px.x-oc.x)/F,(oc.y-px.y)/F,1.);float cs=cos(yaw),sn=sin(yaw);d=normalize(vec3(d.x*cs+d.z*sn,d.y,-d.x*sn+d.z*cs));vec3 o=cam,c;
 float tw=cyl(o,d),tf=d.y<0.?(-1.6-o.y)/d.y:1e9,py;
 if(tf<tw){vec3 P=o+d*tf,p=plate(P,py);float L=dot(p,vec3(.33)),edge=smoothstep(1375.,1130.,py);vec2 rc=P.xz-vec2(0.,10.3648);float rd=length(rc)-4.2592,rm=exp(-pow(rd/.085,2.)),bk=smoothstep(.30,.55,p.b);
  vec3 rfl=d*vec3(1.,-1.,1.);rfl.xz+=(n(P.xz*vec2(3.,1.5))-.5)*.012;vec3 acc=vec3(0);float w=0.;for(int i=0;i<9;i++){float f=float(i)-4.+(h(gl_FragCoord.xy)-.5);vec3 q=rfl;q.y=max(q.y+f*.026+(n(P.xz*vec2(5.,2.)+f)-.5)*.010,.001);float t=cyl(P,q);vec3 K=P+q*t;float g=exp(-f*f*.12);acc+=screens(atan(K.x,K.z-D),K.y+.75*step(K.y,-.7)*0.,3.6).rgb*g;w+=g;}acc/=w;
  float tone=mix(sqrt(L),.14,bk);float wet=smoothstep(.02,.34,tone);c=acc*(.12+wet*3.1)*.62;float redp=clamp((p.r-p.b*1.3)*9.,0.,1.)*(1.-bk);c+=p*redp*(.25+sign)*1.1+vec3(tone*tone)*.05*amb;
  float g;float s=texS(P,rfl+vec3(0.,(n(P.xz*vec2(5.,2.))-.5)*.02,0.),g);c+=vec3(1.,.05,.03)*(s*.10+g*.16)*sign*(wet*2.2+.1);
  vec4 fr=fig(P,rfl);if(hot<.5)c*=1.-fr.a*.86*figA*smoothstep(2.2,.0,abs(P.z-figZ));
  c*=edge;c+=(vec3(1.,.80,.60)*rm*1.6+vec3(1.,.62,.36)*(exp(-abs(rd)*2.6)*.055+exp(-abs(rd)*9.)*.13)*(.4+wet))*ring;
 }else{vec3 P=o+d*tw,p=plate(P,py);float a=atan(P.x,P.z-D);float up=smoothstep(-420.,60.,py);c=p*(.10*amb+.95*sign)*up;c+=p*vec3(.35)*amb*.4;vec4 s=screens(a,P.y,0.);
  float sm=fb(vec2(a*2.6+T*.012,P.y*.42-T*.035)+fb(vec2(a*3.1-T*.02,P.y*.5))*.9);sm=smoothstep(.42,.86,sm)*smoothstep(1.2,3.2,P.y)*smoothstep(9.,4.5,P.y);c+=vec3(.42,.018,.012)*sm*(sign*.85+.05)*smoke;
  c=mix(c,s.rgb,s.a);}
 float g,s=texS(o,d,g);if(sign>0.){float ts=(12.-o.z)/d.z;vec2 q=(o.xy+d.xy*ts);float v=fb(q*vec2(.32,.42)+vec2(T*.03,-T*.05)+fb(q*.5-T*.02)*.8);float tex=.88+.26*smoothstep(.25,.7,v);vec3 lit=mix(vec3(.80,.010,.006),vec3(1.,.07,.035),smoothstep(.3,.8,v))*tex*mix(1.12,.86,smoothstep(3.,4.6,q.y)*(1.-tall));c+=vec3(.55,.018,.01)*g*.62*sign;c=mix(c,lit*1.15,s*sign*.97);}
 vec4 f=fig(o,d);if(hot>.5){vec2 q=px/res;float v=fb(q*vec2(3.2,2.4)*vec2(res.x/res.y,1.)+vec2(T*.05,T*.09)+fb(q*4.+T*.03)*1.1);float cover=smoothstep(puff-.18,puff+.18,v+.12);c=mix(c,f.rgb,f.a*figA*mix(1.,1.-cover,step(puff,.98)));float low=smoothstep(.45,1.05,q.y);if(res.x>res.y)c*=1.-.80*smoothstep(.62,.12,q.x)*smoothstep(.45,.75,q.y);c+=vec3(.62,.03,.018)*smoothstep(.38,.8,v)*(low*.16+(1.-smoothstep(.0,1.,puff))*.55);}
 else c=mix(c,f.rgb*vec3(.62,.56,.52)+f.a*vec3(.0),f.a*figA);
 vec2 q=px/res-.5;c*=1.-smoothstep(.35,1.,length(q*vec2(1.1,1.)))*.55;c=c/(1.+c*.16);c=sqrt(max(c,0.));c+=(h(px+fract(T)*61.)-.5)*.022;O=vec4(c,1.);}`;
let gl,U={},ok=false,probe=()=>null;const load=async(u,n=4)=>{for(let k=0;k<n;k++){try{const i=new Image;i.src='i/'+u+(k?'?'+k:'');await i.decode();return i}catch{await new Promise(r=>setTimeout(r,500*(k+1)))}}throw Error('missing '+u)};
const tallNow=()=>innerWidth/innerHeight<.95;let S={t0:0,intro:0,seen:true,mx:0,my:0,q:1,frames:0,ms:0,live:false,signTall:null,sm:null};
// labels are drawn from the page's own words, so the wall and the text always agree
function labels(){const c=document.createElement('canvas');c.width=640;c.height=492;const x=c.getContext('2d'),o=[];arts.forEach((a,k)=>{x.clearRect(0,0,640,492);const ox=k===3?166:30;x.fillStyle='#fff6ea';x.font='68px Anton';x.fillText(a.querySelector('h2').dataset.s.toUpperCase(),ox,432);x.font='600 23px Archivo';x.fillStyle='#f3cdbd';x.fillText(a.querySelector('.t').dataset.s,ox+2,466);o.push(x.getImageData(0,0,640,492))});return o}
async function start(){gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!gl)throw Error('no webgl2');const tall=tallNow();
 const need=['hall.webp',tall?'sign-tall.webp':'sign.webp',tall?'sign-tall-glow.webp':'sign-glow.webp','back.webp'];const [im]=await Promise.all([Promise.all(need.map(u=>load(u))),document.fonts.load('68px Anton'),document.fonts.load('600 23px Archivo')]);
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();const a=sh(gl.VERTEX_SHADER,VS),b=sh(gl.FRAGMENT_SHADER,FS);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getShaderInfoLog(b)||gl.getProgramInfoLog(p));gl.useProgram(p);
 const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const u=gl.getActiveUniform(p,i);U[u.name.replace('[0]','')]=gl.getUniformLocation(p,u.name)}
 const par=(t,mip)=>{gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(t,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(t)};
 S.t2=(u,i,name,mip)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);par(gl.TEXTURE_2D,mip);gl.uniform1i(U[name],u)};
 const arr=(u,l,w,h,name)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D_ARRAY,gl.createTexture());gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(Math.max(w,h)))+1,gl.RGBA8,w,h,l.length);l.forEach((i,k)=>gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,w,h,1,gl.RGBA,gl.UNSIGNED_BYTE,i));par(gl.TEXTURE_2D_ARRAY,true);gl.uniform1i(U[name],u)};
 S.t2(0,im[0],'hall');S.t2(1,im[1],'sg',true);S.t2(2,im[2],'sgl');S.t2(3,im[3],'back',true);const e=new ImageData(1,1);S.t2(4,e,'me');// each screen comes on when its own picture has arrived
 S.at=[];gl.activeTexture(gl.TEXTURE5);const at=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D_ARRAY,at);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,11,gl.RGBA8,1280,984,6);par(gl.TEXTURE_2D_ARRAY,true);gl.uniform1i(U.art,5);
 IDS.forEach((n,k)=>load(n+'.webp').then(i=>{if(!ok)return;gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D_ARRAY,at);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,1280,984,1,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);S.at[k]=performance.now();if(S.at.filter(Boolean).length===6)second()}).catch(()=>0));arr(6,labels(),640,492,'lab');arr(7,[e],1,1,'real');gl.uniform2fv(U.A,W.ang.flat());S.signTall=tall;gl.uniform1f(U.tall,+tall);
 const second=()=>{Promise.all(Object.values(REAL).map(n=>load(n+'-real.webp'))).then(l=>{arr(7,l,1280,984,'real');S.real=true}).catch(()=>0);load('me.webp').then(i=>{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);S.t2(4,i,'me',true);S.me=true}).catch(()=>H.classList.add('nome'));};
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;H.classList.remove('live');fallback()});setTimeout(()=>{if(!S.me)load('me.webp').then(i=>{if(!S.me&&ok){S.t2(4,i,'me',true);S.me=true}}).catch(()=>0)},6000);ok=true;H.classList.add('live');S.t0=performance.now();size();requestAnimationFrame(draw)}
function size(){if(!ok)return;const r=Math.min(devicePixelRatio||1,tallNow()?1.6:1.5)*S.q;cv.width=Math.round(innerWidth*r);cv.height=Math.round(innerHeight*r);gl.viewport(0,0,cv.width,cv.height);const t=tallNow();if(t!==S.signTall){S.signTall=t;const n=t?'sign-tall':'sign';Promise.all([load(n+'.webp'),load(n+'-glow.webp')]).then(([a,b])=>{S.t2(1,a,'sg',true);S.t2(2,b,'sgl');gl.uniform1f(U.tall,+t)})}}
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
// camera positions: the opening shot, one in front of each screen, and the last shot with him
function shot(i,w,h){const t=tallNow();if(i==='hero'){const s=t?Math.max(w/1040,h/2500):Math.max(w/2650,h/1480),yc=t?700:690;return{x:0,y:0,z:0,yaw:0,F:W.f*s,ox:w/2,oy:h/2+(W.cy-yc)*s}}
 if(i==='end'){const F=t?w*1.08:h*1.02;return{x:0,y:0,z:3.4,yaw:0,F,ox:w/2,oy:t?h*.52:h*.74}}
 const th=(W.ang[i][0]+W.ang[i][1])/2,Hs=W.yt-W.yb,Ws=(W.ang[i][1]-W.ang[i][0])*W.R,F=t?w*1.5:h*1.1,narrow=w/h<1.45,d=t?F*Ws/(w*.93):Math.max(F*Hs/(h*.80),F*Ws/(w*(narrow?.52:.60))),r=W.R-d;return{x:Math.sin(th)*r,y:(W.yt+W.yb)/2,z:W.D+Math.cos(th)*r,yaw:th,F,ox:t?w/2:w*(narrow?.70:.665),oy:t?h*.31:h*.5,r,th}}
// the name keeps its place over the hall, but shrinks before it can touch the menu or the edges
const signAt=(w,h)=>{const t=tallNow(),q=shot('hero',w,h),u=q.F/12,H_=t?5.285:2.334,W_=t?7.23:13.33,cy=t?5.1:3.62,bot=q.oy-(cy-H_/2)*u,top=Math.max(q.oy-(cy+H_/2)*u,70),k=Math.min(1,(bot-top)/(H_*u),w*.9/(W_*u));return[(q.oy-bot)/u+H_*k/2,k,top,bot,W_*k*u]};
const lerp=(a,b,t)=>{const o={};for(const k of['x','y','z','yaw','F','ox','oy'])o[k]=mix(a[k],b[k],t);if(a.r!==undefined&&b.r!==undefined){const th=mix(a.th,b.th,t),r=mix(a.r,b.r,t)-Math.sin(t*Math.PI)*.9;o.x=Math.sin(th)*r;o.z=W.D+Math.cos(th)*r;o.yaw=th}return o};
let tops=[],endTop=0;const measure=()=>{tops=arts.map(a=>{const r=a.getBoundingClientRect();return[r.top+scrollY,r.height]});endTop=$('#end').getBoundingClientRect().top+scrollY};
function where(){const y=scrollY,h=innerHeight,out={a:'hero',b:'hero',t:0,k:-1,hold:0,end:0};if(y>endTop-h*1.02&&endTop){out.a=out.b='end';out.end=cl((y-(endTop-h))/h);return out}
 // each project holds still in the middle of its own stretch of scroll
 const pts=[[0,'hero'],[h*.12,'hero']];tops.forEach(([t,l],i)=>{pts.push([t+l*.14,i],[t+l-h*1.05,i])});const last=tops[5];if(last)pts.push([last[0]+last[1]-h*.25,'hero']);
 for(let i=0;i<pts.length-1;i++)if(y>=pts[i][0]&&y<=pts[i+1][0]){out.a=pts[i][1];out.b=pts[i+1][1];const u=(y-pts[i][0])/(pts[i+1][0]-pts[i][0]||1);if(out.a===out.b){out.t=0;if(typeof out.a==='number'){out.k=out.a;out.hold=u}}else out.t=ss(0,1,u);return out}
 out.a=out.b=pts.at(-1)[1];return out}
function pose(w,h){const s=where(),c=lerp(shot(s.a,w,h),shot(s.b,w,h),s.t),num=v=>typeof v==='number';let foc=-1,fw=0;if(num(s.a)&&num(s.b)&&s.a===s.b){foc=s.a;fw=1}else if(s.t<.5&&num(s.a)){foc=s.a;fw=1-ss(0,.5,s.t)}else if(num(s.b)){foc=s.b;fw=ss(.5,1,s.t)}const hero=s.a==='hero'&&s.b==='hero'?1:s.a==='hero'?1-s.t:s.b==='hero'?s.t:0;return{...s,c,foc,fw,hero}}
let last=0;function draw(now){if(!ok)return;S.raf=requestAnimationFrame(draw);if(!S.seen||document.hidden){last=now;return}const dt=Math.min(.1,(now-last)/1000);last=now;const r=cv.width/innerWidth,w=innerWidth,h=innerHeight,p=pose(w,h),T=(now-S.t0)/1000;
 // follow the scroll smoothly instead of copying every wheel click
 if(!S.c||p.end||(S.end&&!p.end))S.c={...p.c};else{const k=1-Math.exp(-dt*9);for(const q in S.c)S.c[q]=mix(S.c[q],p.c[q],k)}S.end=p.end>0;S.mx=mix(S.mx,S.tx||0,1-Math.exp(-dt*3));S.my=mix(S.my,S.ty||0,1-Math.exp(-dt*3));
 const c=S.c,mv=p.hero*.42+p.end*.12+(p.fw?.10:0),X=c.x+Math.cos(c.yaw)*S.mx*mv,Z=c.z-Math.sin(c.yaw)*S.mx*mv,t=tallNow(),live=scrollY<h*.1?T:99;
 gl.uniform2f(U.res,cv.width,cv.height);gl.uniform2f(U.oc,(c.ox+S.mx*mv*c.F/14)*r,c.oy*r);gl.uniform3f(U.cam,X,c.y+S.my*mv*.35,Z);gl.uniform1f(U.yaw,c.yaw);gl.uniform1f(U.F,c.F*r);gl.uniform1f(U.T,T%600);
 const flick=live<2.5?(live<1.9?0:live<1.98?.7:live<2.07?.12:live<2.16?.9:live<2.24?.35:1):1;gl.uniform1f(U.ring,ss(.15,.9,live)*mix(1,.35,p.fw)*(p.end?.3:1));gl.uniform1f(U.sign,p.end?1:flick*p.hero);gl.uniform1f(U.smoke,1);gl.uniform1f(U.amb,ss(.2,2,live));gl.uniform1fv(U.on,IDS.map((_,i)=>ss(0,.28,live-.7-i*.17)*(S.at[i]?ss(0,.35,(now-S.at[i])/1000):0)*(p.end?.34:1)));
 gl.uniform1f(U.foc,p.foc);gl.uniform1f(U.fw,p.fw);const rl=S.real&&REAL[p.k]!==undefined?ss(.40,.60,p.hold):0;S.rl=rl;gl.uniform1f(U.realA,rl);
 if(p.end){const zf=6.3,dd=zf-c.z,H_=(t?.40*h:.93*h)*dd/c.F,wd=H_*1056/1418,cx=(t?.5:.775)*w,bx=(cx-c.ox)*dd/c.F,by=(c.oy-(t?h*.615:h*1.005))*dd/c.F;const ds=12-c.z,tw=t?Math.min(w*.62,h*.185/.731):Math.min(w*.565,h*1.37),sc=tw/((t?9.4*1000/1300:15.62*1748/2048)*c.F/ds),sx=t?w*.5:Math.max(20,Math.min(76,w*.044))+tw/2,sy=t?20+tw*.731/2:h*(h<560?.24:.27);gl.uniform3f(U.sgp,(sx-c.ox)*ds/c.F,(c.oy-sy)*ds/c.F,sc);gl.uniform1f(U.hot,1);gl.uniform1f(U.figA,S.me?1:0);gl.uniform1f(U.figX,bx);gl.uniform1f(U.figZ,zf);gl.uniform1f(U.figH,H_);gl.uniform1f(U.figW,wd);gl.uniform1f(U.figB,by);gl.uniform1f(U.puff,mix(.18,1,ss(.55,1,p.end)))}
 else{{const g=signAt(w,h);gl.uniform3f(U.sgp,0,g[0],g[1])}gl.uniform1f(U.hot,0);gl.uniform1f(U.figA,ss(.55,1,p.hero));gl.uniform1f(U.figX,0);gl.uniform1f(U.figZ,6.73);gl.uniform1f(U.figH,2.84);gl.uniform1f(U.figW,1.0);gl.uniform1f(U.figB,-1.62);gl.uniform1f(U.puff,1)}
 gl.drawArrays(gl.TRIANGLES,0,3);S.p=p;arts.forEach((a,i)=>{const v=p.foc===i?ss(.55,1,p.fw):0;a.firstElementChild.style.opacity=v;a.classList.toggle('lit',v>.5);a.classList.toggle('real',i===p.k&&rl>.5)});
 // drop the resolution a step if this device can't keep up
 S.frames++;S.ms+=dt;if(S.frames===50){const f=S.frames/S.ms;if(f<38&&S.q>.5&&!S.lock){S.q=Math.max(.5,S.q*.8);size()}S.fps=f;S.frames=0;S.ms=0}}
function fallback(){H.classList.add('flat');arts.forEach(a=>{a.firstElementChild.style.cssText=''})}
probe=(x=.5,y=.5)=>{const b=new Uint8Array(4);const n=performance.now();draw(n);cancelAnimationFrame(S.raf);S.raf=requestAnimationFrame(draw);gl.readPixels(cv.width*x|0,cv.height*(1-y)|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);return[...b]};
window.lab={lit:()=>S.at.filter(Boolean).length,sign:()=>signAt(innerWidth,innerHeight),probe:(x,y)=>probe(x,y),pose:()=>({ok,k:S.p?.k,hero:S.p?.hero,end:S.p?.end,foc:S.p?.foc,fw:S.p?.fw,rl:S.rl,fps:S.fps,q:S.q,real:S.real,me:S.me}),tops:()=>tops,S};
if(calm)fallback();else{H.classList.add('film');measure();new ResizeObserver(measure).observe(document.body);start().catch(e=>{console.warn(e.message);H.classList.remove('film');fallback()});
 addEventListener('resize',()=>{measure();size()});addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){S.tx=(e.clientX/innerWidth-.5)*2;S.ty=-(e.clientY/innerHeight-.5)*2}},{passive:true});
 addEventListener('deviceorientation',e=>{if(e.gamma==null||matchMedia('(hover:hover)').matches)return;S.tx=cl(e.gamma/25,-1,1);S.ty=cl((e.beta-45)/30,-1,1)});
 const solid=$('#plain');new IntersectionObserver(()=>{},{}).observe(solid);addEventListener('scroll',()=>{const r=solid.getBoundingClientRect();S.seen=!(r.top<=0&&r.bottom>=innerHeight)},{passive:true});
 // keyboard: when a link inside a project gets focus, bring that project to rest on the wall
 arts.forEach((a,i)=>a.addEventListener('focusin',e=>{if(!ok||!e.target.matches(':focus-visible'))return;const[t,l]=tops[i],y=t+l*.14+(l-innerHeight*1.05-l*.14)*.25;if(S.p?.foc!==i||S.p.fw<1)scrollTo({top:y,behavior:'instant'})}))}
