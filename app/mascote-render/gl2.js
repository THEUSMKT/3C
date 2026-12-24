// Motor 2 (videos novos), adaptado para o site: fundo transparente, desenha so o RECORTE pedido (todos os pixels ficam no personagem),
// oclusao com 32 amostras (sem granulado) e brilho controlado por clipe.
// Motor de desenho (WebGL2 puro): G-buffer -> luz/contorno -> cena -> bloom -> imagem final
const V={add:(a,b)=>a.map((v,i)=>v+b[i]),sub:(a,b)=>a.map((v,i)=>v-b[i]),mul:(a,s)=>a.map(v=>v*s),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},
 lerp:(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)};
const M4={id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
 mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 chain:(...m)=>m.reduce((a,b)=>M4.mul(a,b)),
 T:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S:(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
 RX(a){const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},RY(a){const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
 RZ(a){const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
 B:(x,y,z,p)=>[...x,0,...y,0,...z,0,...p,1],pt:(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]),dir:(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]),
 inv(m){ // afim
  const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10],D=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);
  const r=[(e*i-f*h)/D,(f*g-d*i)/D,(d*h-e*g)/D,0,(c*h-b*i)/D,(a*i-c*g)/D,(b*g-a*h)/D,0,(b*f-c*e)/D,(c*d-a*f)/D,(a*e-b*d)/D,0,0,0,0,1];
  for(let k=0;k<3;k++)r[12+k]=-(r[k]*m[12]+r[4+k]*m[13]+r[8+k]*m[14]);return r},
 persp(f,as,n,fr){const t=1/Math.tan(f/2);return[t/as,0,0,0,0,t,0,0,0,0,(fr+n)/(n-fr),-1,0,0,2*fr*n/(n-fr),0]},
 look(e,c,roll=0){const z=V.norm(V.sub(e,c)),up=[Math.sin(roll),Math.cos(roll),0],x=V.norm(V.cross(up,z)),y=V.cross(z,x);return M4.inv(M4.B(x,y,z,e))}};
const GLR={};
(function(){
const hdr=`#version 300 es
precision highp float;precision highp int;
`;
const VS=hdr+`layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 uv;uniform mat4 MV,P;uniform float id;out vec3 vN,vL,vV,vLN,vU;
void main(){vec4 v=MV*vec4(p,1.);vV=v.xyz;vL=p;vLN=n;vU=uv;mat3 mm=mat3(MV);vN=id<0.?mm*(n/vec3(dot(mm[0],mm[0]),dot(mm[1],mm[1]),dot(mm[2],mm[2]))):mm*n;gl_Position=P*v;}`;
const FS=hdr+`in vec3 vN,vL,vV,vLN,vU;uniform vec3 col;uniform float gloss,em,id;uniform int mode;
uniform vec4 eyeA[2],eyeB[2],mouth;uniform vec2 look;uniform sampler2D logo;uniform float power;uniform vec3 glowc;uniform sampler2D tx;uniform vec2 uvs;uniform float wt;uniform vec4 wy;uniform vec2 clp;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
vec3 invt(vec3 y){y=pow(clamp(y,0.,.97),vec3(1.2));float m=max(y.r,max(y.g,y.b))+1e-5;return y*(-log(1.-m)/1.55)/m;}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float circ(vec2 p,vec2 c,float r){return length(p-c)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float lens(vec2 p,float w,float up,float dn){ // folha: topo sobe 'up', base desce 'dn'
 float t=1.-(p.x*p.x)/(w*w);float d=max(p.y-up*t,-(p.y+dn*t));return max(d,abs(p.x)-w)*.8;}
// eyeA: pesos padrao, feliz, pensativo, animado ; eyeB: oculos, abertura, escala, inclinacao
float eye(vec2 p,vec4 a,vec4 b,float s){ p.x*=s; p/=b.z; vec2 q=p; float op=1./max(b.y,.20);
 vec2 r=rot((.34+b.w)*min(1.,b.y+.3))*q;r.y*=op; float d0=lens(r-vec2(0,-.02),.235,.115,.055);
 vec2 h=p; h.y+=-.02; float ar=max(abs(h.y-(.105-2.1*h.x*h.x))-.050*(1.-.6*abs(h.x)/.23),abs(h.x)-.225);
 vec2 r2=rot(.20)*q;r2.y*=op; float d2=lens(r2,.23,.040,.030);
 float d3=(length(q*vec2(1.,op)/vec2(.150,.190))-1.)*.15;
 float sm=a.x+a.y+a.z+a.w+1e-4; float dd=(d0*a.x+ar*.75*a.y+d2*a.z+d3*a.w)/sm; return dd*b.z;}
float glasses(vec2 p){ p.y-=.02;p.x=abs(p.x); float l=max(max(abs(p.y+.02)-.13,-(p.x-.055-.25*(-p.y))),p.x-.60+.35*(.11-p.y)*step(p.y,.11)); 
 float bar=box(p-vec2(.28,.105),vec2(.40,.026),.015);return min(l,bar);}
vec4 face(vec2 p){ p-=look*.10; float k=60./1.;
 float d=1e3; for(int i=0;i<2;i++){float s=i==0?1.:-1.; vec2 c=vec2(s*.40,.02)+look*.03; float e=eye(p-c,eyeA[i],eyeB[i],-s); d=min(d,mix(e,.6,eyeB[i].x));}
 float tong=0.;float g=mix(.6,glasses(p-vec2(0,.02)),eyeB[0].x);
 vec2 m=p-vec2(mouth.w,-.37); float w=mouth.x,t=clamp(1.-m.x*m.x/(w*w),0.,1.); float cu=mouth.y*(m.x*m.x)/(w*w)*.13;
 float oc=mouth.z*(1.-mouth.y*.92);float yT=cu+oc*.34*sqrt(t)-.02*mouth.y*mouth.z, yB=cu-mouth.z*.50*pow(t,mix(.5,.8,mouth.y))-oc*.1*sqrt(t)-.045*t*mouth.y-.012*sqrt(t); float dm=max(max(m.y-yT,yB-m.y),abs(m.x)-w)*.8;
 float da=min(d,dm);tong=smoothstep(.02,-.02,length((m-vec2(0.,yB+.01))/vec2(1.,.62))-.115)*smoothstep(.45,.6,mouth.z)*step(dm,-.012); float core=smoothstep(.008,-.008,min(da,g)); float halo=max(exp(-max(min(dm,g),0.)*13.),exp(-max(d,0.)*13.)*smoothstep(.0,.7,min(eyeB[0].y,eyeB[1].y)))*.55;
 vec3 c=mix(vec3(.05,.30,1.)*halo,mix(vec3(.10,.55,1.),vec3(.42,.92,1.),smoothstep(0.,-.045,da)),core);c=mix(c,vec3(.03,.26,.95),tong*.75);
 if(g<.008&&g<da) c=mix(c,mix(vec3(.02,.16,.95),vec3(.25,.75,1.),smoothstep(-.16,.12,p.y+.25*abs(fract(p.x*1.2)-.5))),core);
 return vec4(c,core);}
void main(){if(clp.x<clp.y){float Yw=dot(vec4(vV,1.),wy);if(Yw<clp.x||Yw>clp.y)discard;}vec3 N=normalize(vN);vec3 c=col;float g=gloss;vec3 e=glowc*em;float idd=id;
 if(!gl_FrontFacing&&mode==9)N=-N;
 if(mode==1){vec4 f=face(vL.xy-vec2(0.,1.10));e=f.rgb*(f.a>.5?1.45:1.1)*power;}
 if(mode==2||mode==4){vec2 c0=mode==2?vec2(0,1.42):vec2(0,1.20);float R=mode==2?.40:.52;vec2 q=(vL.xy-c0)/R;bool ok=mode==2?vLN.z>.2:(vLN.z<-.2&&em<.5&&vL.y>.4);
  if(ok&&max(abs(q.x),abs(q.y))<1.){if(mode==4)q.x=-q.x;vec4 t=texture(logo,q*.5+.5);c=mix(c,vec3(.004),t.a);g=mix(g,.30,t.a);e=mix(e,invt(t.rgb*.95),t.a);}}
 if(mode==5){ // casaco de pano: vU=(u,v,lado)
  float ed=min(vU.x,1.-vU.x);float hem=1.-vU.y;
  if(vU.z>.5){float tr=smoothstep(.026,.022,ed);c=mix(col,vec3(1.,.34,.0),tr);e=vec3(1.,.34,.0)*.16*tr;float s=smoothstep(.0022,.0008,abs(ed-.046));c+=s*.05;}
  else{float tr=max(smoothstep(.13,.02,ed),smoothstep(.22,.03,hem));c=mix(vec3(.10,.03,.012),vec3(1.,.34,.03),tr);e=vec3(1.,.30,.02)*(.02+.20*tr);g=.3;}}

 if(mode==20){vec4 t=texture(tx,vL.xy*.5+.5);if(t.a<.5)discard;e=invt(t.rgb/t.a)*em;c=vec3(0);}
 if(mode==21&&vLN.z>.5){vec4 t=texture(tx,vL.xy*uvs+.5);c=mix(c,t.rgb/max(t.a,.01),t.a);}
 if(mode==22){e=invt(col)*em;c=vec3(0);}
 if(mode==24){vec3 a=abs(vLN);vec2 q=a.z>.6?vL.xy:(a.x>.6?vL.zy:vL.xz);vec4 t=texture(tx,q*uvs+.5);c=t.rgb;}
 if(mode==23){float v=vU.x;float n=ns(vec2(vL.x*.9+3.*v,v*14.-wt*5.)),n2=ns(vec2(vL.x*3.,v*34.-wt*9.));float st=smoothstep(.62,.80,n*.65+n2*.35);
  c=mix(vec3(.04,.42,.62),vec3(.14,.80,.84),smoothstep(.1,.85,v));c=mix(c,vec3(.55,.95,.92),smoothstep(.6,.95,v)*.6);c=mix(c,vec3(.93,.99,1.),max(st*.75,smoothstep(.86,.93,v+n2*.10)));c=mix(c,vec3(.93,.99,1.),smoothstep(.10,.03,v+n*.05));float wf=max(st*.75,smoothstep(.86,.93,v+n2*.10));e=vec3(.8,.95,1.)*(.10+wf*.55)+vec3(.30,.36,.38)*smoothstep(.84,.95,v);N=normalize(vN);}
 o0=vec4(c,g);o1=vec4(N,-vV.z);o2=vec4(e,idd);}`;
const QV=hdr+`out vec2 u;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);u=p*.5+.5;gl_Position=vec4(p,0,1);}`;
const SH=hdr+`in vec2 u;out vec4 o;uniform sampler2D g0,g1,g2;uniform vec2 px,tf,cen;uniform float lw,lines;uniform mat3 iV;uniform float warm;uniform vec3 eye,ld,lc_,amb,rimc,fogc,plc;uniform vec4 gw,blob[4];uniform float fogd,as,mb;
vec3 invt(vec3 y){y=pow(clamp(y,0.,.97),vec3(1.2));float m=max(y.r,max(y.g,y.b))+1e-5;return y*(-log(1.-m)/1.55)/m;}
vec3 gry(vec3 c,vec2 q){float d=length((q-gw.zw)*vec2(as,1.));return mix(c,vec3(dot(c,vec3(.3,.59,.11))),gw.x*smoothstep(gw.y-.10,gw.y+.02,d));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 vp(vec2 q,float d){return vec3(((q*2.-1.)*tf+cen)*d,-d);}
vec3 env(vec3 r,float g){float k=mix(.26,.018,g);
 vec3 c=mix(vec3(.004,.005,.012),vec3(.022,.026,.060),smoothstep(-.3,1.,r.y));
 float a=smoothstep(k,-k,abs(dot(r,normalize(vec3(.75,.15,-.35)))+.18)-.13)*smoothstep(.30-k,.42+k,r.y)*smoothstep(1.02,.55,r.y);                       // softbox principal
 float b=smoothstep(k,-k,abs(r.x-.72)-.10)*smoothstep(-.75,.1,r.y)*smoothstep(.95,.5,r.y);     // tira azul dir.
 float d=smoothstep(k,-k,abs(r.x+.80)-.07)*smoothstep(.75,.0,r.y);                             // tira laranja esq.
 float f=smoothstep(.12,-.5,r.y)*.6;
 return c+vec3(.66,.64,.80)*a*1.5+vec3(.10,.34,1.)*b*.95+vec3(1.,.40,.12)*d*.75+vec3(.02,.10,.42)*f;}
void main(){vec4 a=texture(g0,u),n=texture(g1,u),e=texture(g2,u);float dep=n.w;
 if(dep<=0.){o=vec4(0);return;}
 vec3 N=normalize(n.xyz),P=vp(u,dep),Vw=normalize(-P);float nv=clamp(dot(N,Vw),0.,1.);

 if(e.w<-1500.){vec3 c=mix(e.rgb,invt(fogc),1.-exp(-dep*fogd));o=vec4(gry(c,u),1.);return;}
 // oclusao
 float ao=0.;float an=hash(gl_FragCoord.xy)*6.283;for(int i=0;i<32;i++){float r=(float(i)+.5)/32.;float t=an+float(i)*2.39996;vec2 q=u+vec2(cos(t),sin(t))*r*.55/(dep*tf*2.);float dd=texture(g1,q).w;if(dd<=0.)continue;vec3 v=vp(q,dd)-P;float l=length(v);ao+=max(dot(N,v/l)-.12,0.)*smoothstep(1.1,.1,l);}
 ao=clamp(1.-ao*.08125,0.,1.);
 vec3 NW=iV*N,VW=iV*Vw;vec3 R=reflect(-VW,NW);

 if(e.w<0.){float g=a.a;float df=max(dot(NW,ld),0.);vec3 c=a.rgb*(amb*(.78+.22*NW.y)+lc_*df)*mix(1.,ao,.55);
  c+=lc_*pow(max(dot(R,ld),0.),mix(6.,70.,g))*g*.7+rimc*pow(1.-nv,3.)*(.3+.7*g);
  vec3 wp=iV*P+eye;for(int i=0;i<4;i++){vec3 q=wp-vec3(blob[i].x,0.,blob[i].y);float yy=wp.y-blob[i].w;c*=1.-.62*step(.6,NW.y)*exp(-dot(q.xz,q.xz)/(blob[i].z*blob[i].z))*smoothstep(-3.5,-.0,yy)*smoothstep(.8,.3,yy);}
  float oc=0.,si=0.;for(int i=0;i<4;i++){float t=float(i)*1.5708+.4;vec4 m=texture(g1,u+vec2(cos(t),sin(t))*lw*px);if(m.w>0.&&dep-m.w>.25)oc+=.25;if(m.w<=0.||m.w-dep>.3)si+=.25;else if(dot(m.xyz,N)<.6)si+=.12;}
  c*=1.-.45*oc;c+=plc*min(si,1.);c=mix(c,fogc,1.-exp(-dep*fogd));o=vec4(gry(invt(c)+e.rgb,u),1.);return;}
 vec3 key=normalize(vec3(-.45,.75,.7));float df=clamp(dot(NW,key)*.6+.4,0.,1.);df*=df;
 float g=a.a;float metal=smoothstep(.12,.3,a.r)*step(abs(a.r-a.b),.2);
 vec3 c=a.rgb*(df*1.9+.06+vec3(.05,.12,.40)*clamp(NW.x*.6+.3,0.,1.))*ao;
 float fr=pow(1.-nv,4.);float vis=step(.97,g);vec3 F=mix(vec3(.05+.40*fr),vec3(.38,.38,.44),metal*.7)*mix(.35,1.35,g);
 float sat=smoothstep(.2,.7,a.r-a.b);F*=1.-.75*sat;c+=env(R,g)*F*mix(1.,2.4,step(.6,g))*mix(1.,.22,vis)*ao;
 // luz de recorte: azul (dir./alto) e laranja (esq./baixo)
 float rim=pow(1.-nv,3.2)*mix(1.,.12,vis);float wb=clamp(dot(NW,normalize(vec3(.85,.45,-.25)))*1.2+.1,0.,1.),wo=clamp(dot(NW,normalize(vec3(-.9,-.12,-.2)))*1.2+.02,0.,1.);
 c+=(vec3(.05,.30,1.)*wb*2.6+vec3(1.,.36,.08)*wo*2.0*warm)*rim*mix(.55,1.,ao);
 // contornos: fio claro na borda da peca da frente, fio escuro atras
 float si=0.,oc=0.,cr=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 q=vec2(cos(t),sin(t));vec4 m=texture(g1,u+q*lw*px);float th=.10+.10*(1.-nv);
  if(m.w<=0.||m.w-dep>th)si+=1.;else if(dep-m.w>.10)oc+=1.;else cr+=smoothstep(.75,.35,dot(m.xyz,N));}
 si=smoothstep(.5,3.,si);oc=smoothstep(0.,4.,oc);cr=smoothstep(.5,3.,cr);
 float sd=clamp(dot(NW.xy,normalize(vec2(.75,.55)))*.9+.5,0.,1.);vec3 lc=mix(vec3(1.,.52,.30),vec3(.42,.62,1.),smoothstep(.25,.65,sd));
 float big=1.-step(1.2,dot(e.rgb,vec3(1.)));
 c*=1.-.75*oc;c+=lc*(si*1.5+cr*.42*mix(.4,1.,g))*lines*big*mix(.5,1.,ao);
 c+=e.rgb*mix(1.,ao,.35);
 o=vec4(c*mb,1.);}`;
const SC=hdr+`in vec2 u;out vec4 o;uniform sampler2D ch;void main(){vec4 m=texture(ch,u);o=vec4(m.rgb,1.);}`;
const DN=hdr+`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++)for(int j=0;j<4;j++)c+=min(texture(t,u+(vec2(float(i),float(j))-1.5)*px).rgb,vec3(3.));c/=16.;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(th,th+.5,l),1.);}`;
const BL=hdr+`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=vec3(0);float w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/26.);c+=texture(t,u+d*float(i)).rgb*g;w+=g;}o=vec4(c/w,1.);}`;
const FN=hdr+`in vec2 u;out vec4 o;uniform sampler2D t,b1,b2;uniform float bl,hl;
void main(){vec4 k=texture(t,u);float a=k.a;if(a<.004){o=vec4(0);return;}vec3 c=k.rgb/a+(texture(b1,u).rgb*.34+texture(b2,u).rgb*.26)*bl;float m=max(c.r,max(c.g,c.b))+1e-5;c*=(1.-exp(-m*1.55))/m;c+=hl*smoothstep(1.1,3.,m);c=pow(max(c,0.),vec3(1./1.20));o=vec4(clamp(c,0.,1.)*a,a);}`;
let gl,progs={},ms={},FB={},LOGO,TF,TB;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}return{p,u}}
function tex(w,h,f,lin=true){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,f,w,h);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,lin?gl.LINEAR:gl.NEAREST);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);return t}
function fbo(w,h,fs,depth,lin){const f=gl.createFramebuffer(),t=fs.map(x=>tex(w,h,x,lin));gl.bindFramebuffer(gl.FRAMEBUFFER,f);t.forEach((x,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,x,0));gl.drawBuffers(t.map((_,i)=>gl.COLOR_ATTACHMENT0+i));
 if(depth){const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);}
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('fbo');return{f,t,w,h}}
function bindT(p,name,t,i){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u[name],i)}
function pass(p,dst,w,h){gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:w,dst?dst.h:h);gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(GLR.qv);gl.drawArrays(gl.TRIANGLES,0,3)}
GLR.init=async(canvas,W,H,ssf,logoCanvas)=>{gl=canvas.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:true,premultipliedAlpha:true});if(!gl)throw Error('sem webgl2');gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
 GLR.W=W;GLR.H=H;GLR.qv=gl.createVertexArray();
 progs={g:prog(VS,FS),sh:prog(QV,SH),sc:prog(QV,SC),dn:prog(QV,DN),bl:prog(QV,BL),fn:prog(QV,FN)};
 const man=await(await fetch('meshes.json')).json(),bin=await(await fetch('meshes.bin')).arrayBuffer();
 for(const m of man){const va=gl.createVertexArray();gl.bindVertexArray(va);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(bin,m.v,m.nv*6),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);
  const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(bin,m.i,m.ni),gl.STATIC_DRAW);ms[m.name]={...m,va}}
 GLR.ms=ms;GLR.mesh=addMesh;GLR.tex=addTex;const w=Math.round(W*ssf),h=Math.round(H*ssf);
 FB.g=fbo(w,h,[gl.RGBA8,gl.RGBA16F,gl.RGBA16F],true,false);FB.s=fbo(w,h,[gl.RGBA16F],false,true);
 const rw=Math.round(W*.4),rh=Math.round(H*.4);FB.rg=fbo(rw,rh,[gl.RGBA8,gl.RGBA16F,gl.RGBA16F],true,false);FB.rs=fbo(rw,rh,[gl.RGBA16F],false,true);
 FB.c=fbo(W,H,[gl.RGBA16F],false,true);const q=x=>[Math.round(W/x),Math.round(H/x)];
 FB.b1=fbo(...q(4),[gl.RGBA16F],false,true);FB.b1t=fbo(...q(4),[gl.RGBA16F],false,true);FB.b2=fbo(...q(16),[gl.RGBA16F],false,true);FB.b2t=fbo(...q(16),[gl.RGBA16F],false,true);
 LOGO=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,LOGO);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,logoCanvas);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 for(const k of['F','B']){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(k=='F')TF=t;else TB=t}
 const cl=GLR.cl={va:gl.createVertexArray(),vb:gl.createBuffer(),ib:gl.createBuffer(),n:0};gl.bindVertexArray(cl.va);gl.bindBuffer(gl.ARRAY_BUFFER,cl.vb);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,cl.ib);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE)};
GLR.cloth=(v,ix)=>{gl.bindVertexArray(GLR.cl.va);gl.bindBuffer(gl.ARRAY_BUFFER,GLR.cl.vb);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);if(GLR.cl.n!==ix.length){gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,GLR.cl.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);GLR.cl.n=ix.length}gl.bindVertexArray(null)};
const TX={};function addMesh(name,v,ix,u){const va=gl.createVertexArray();gl.bindVertexArray(va);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);const st=u?36:24;for(let i=0;i<(u?3:2);i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,st,i*12)}
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);ms[name]={name,va,ni:ix.length,col:[.5,.5,.5],gloss:.2,em:0,mode:0,prop:1}}
function addTex(name,c,near){let t=TX[name];const nw=!t;if(nw)t=TX[name]=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
 if(nw){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,near?gl.NEAREST:gl.LINEAR);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.REPEAT)}}
function geo(fb,view,P,st){const p=progs.g;gl.bindFramebuffer(gl.FRAMEBUFFER,fb.f);gl.viewport(0,0,fb.w,fb.h);gl.enable(gl.DEPTH_TEST);gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,1,[0,0,0,0]);gl.clearBufferfv(gl.COLOR,2,[0,0,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.P,false,P);bindT(p,'logo',LOGO,0);const f=st.face;gl.uniform4fv(p.u.eyeA,f.eyeA.flat());gl.uniform4fv(p.u.eyeB,f.eyeB.flat());gl.uniform4fv(p.u.mouth,f.mouth);gl.uniform2fv(p.u.look,f.look);gl.uniform1f(p.u.power,f.power??1);let k=1;geo.lt=null;gl.uniform1i(p.u.tx,1);gl.uniform1f(p.u.wt,st.time);{const vi=M4.inv(view);gl.uniform4f(p.u.wy,vi[1],vi[5],vi[9],vi[13])}const CK=st.env&&st.env.clip||[1,0];
 const draw=(m,mat,o={})=>{gl.uniformMatrix4fv(p.u.MV,false,M4.mul(view,mat));const c=o.col||m.col;gl.uniform3fv(p.u.col,c);gl.uniform3fv(p.u.glowc,c);gl.uniform1f(p.u.gloss,o.gloss??m.gloss);const cp=(m.prop?o.clip:st.env&&st.env.clipM)?CK:[1,0];gl.uniform2fv(p.u.clp,cp);const md=o.mode??m.mode??0;if(o.tex&&TX[o.tex]!==geo.lt){geo.lt=TX[o.tex];gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,geo.lt)}if(m.prop)gl.uniform2f(p.u.uvs,...(o.uv||[.5,.5]));gl.uniform1f(p.u.em,(o.em??m.em)*((m.em>1&&!m.prop)?(f.power??1):1));gl.uniform1f(p.u.id,m.prop?(md==20||md==22?-2000:-(k++)):k++);gl.uniform1i(p.u.mode,md);gl.bindVertexArray(m.va);gl.drawElements(gl.TRIANGLES,m.ni,gl.UNSIGNED_INT,0)};
 for(const[n,mat,o]of st.list)draw(ms[n],mat,o);
 if(GLR.cl.n&&!st.noCloth){gl.uniformMatrix4fv(p.u.MV,false,view);gl.uniform3fv(p.u.col,[.017,.016,.023]);gl.uniform1f(p.u.gloss,.42);gl.uniform1f(p.u.em,0);gl.uniform1i(p.u.mode,5);gl.uniform1f(p.u.id,900);gl.uniform2fv(p.u.clp,st.env&&st.env.clipM?CK:[1,0]);gl.bindVertexArray(GLR.cl.va);gl.drawElements(gl.TRIANGLES,GLR.cl.n,gl.UNSIGNED_INT,0)}}
function shade(g,s,tf,iV,lw,lines){const p=progs.sh;gl.useProgram(p.p);bindT(p,'g0',g.t[0],0);bindT(p,'g1',g.t[1],1);bindT(p,'g2',g.t[2],2);gl.uniform2f(p.u.px,1/g.w,1/g.h);gl.uniform2fv(p.u.tf,tf);gl.uniform2fv(p.u.cen,GLR.cen);gl.uniformMatrix3fv(p.u.iV,false,iV);gl.uniform1f(p.u.lw,lw);gl.uniform1f(p.u.lines,lines);gl.uniform1f(p.u.warm,1);const E=GLR.E;gl.uniform1f(p.u.mb,E.mb??1);gl.uniform3fv(p.u.eye,E.eye);gl.uniform3fv(p.u.ld,V.norm(E.ld||[-.4,.8,.6]));gl.uniform3fv(p.u.lc_,E.lc||[.7,.7,.7]);gl.uniform3fv(p.u.amb,E.amb||[.45,.45,.5]);gl.uniform3fv(p.u.rimc,E.rim||[0,0,0]);gl.uniform3fv(p.u.fogc,E.fogc||[0,0,0]);gl.uniform1f(p.u.fogd,E.fogd||0);gl.uniform3fv(p.u.plc,E.pl||[0,0,0]);gl.uniform4fv(p.u.gw,E.gw||[0,0,.5,.5]);gl.uniform1f(p.u.as,GLR.W/GLR.H);gl.uniform4fv(p.u.blob,E.blobs.flat());pass(p,s)}
function up(t,c){gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)}
GLR.render=(st,cam,fx)=>{const W=GLR.W,H=GLR.H,as=W/H,P=M4.persp(cam.fov,as,.5,160),view=M4.look(cam.eye,cam.at,cam.roll||0),iv=M4.inv(view),iV=[iv[0],iv[1],iv[2],iv[4],iv[5],iv[6],iv[8],iv[9],iv[10]];const ty=Math.tan(cam.fov/2),k=cam.crop||[0,0,1,1],tf=[ty*(k[2]-k[0]),ty*(k[3]-k[1])];GLR.cen=[ty*(k[0]+k[2]-1),ty*(1-k[1]-k[3])];P[0]=1/tf[0];P[5]=1/tf[1];P[8]=GLR.cen[0]/tf[0];P[9]=GLR.cen[1]/tf[1];
 if(cam.sx||cam.sy){P[8]-=cam.sx||0;P[9]-=cam.sy||0}
 const E=GLR.E=Object.assign({eye:cam.eye,blobs:st.blobs},st.env);
 geo(FB.g,view,P,st);shade(FB.g,FB.s,tf,iV,FB.g.w/W*1.7*(cam.lw||1),1);
 if(E.refl>0){geo(FB.rg,M4.chain(view,M4.T(0,2*(E.fy||0),0),M4.S(1,-1,1)),P,st);shade(FB.rg,FB.rs,tf,iV,1,.5);}
 up(TB,fx.back);up(TF,fx.front);
 let p=progs.sc;gl.useProgram(p.p);bindT(p,'ch',FB.s.t[0],0);bindT(p,'rf',FB.rs.t[0],1);bindT(p,'fb',TB,2);bindT(p,'ff',TF,3);gl.uniform2fv(p.u.tf,tf);gl.uniformMatrix3fv(p.u.iV,false,iV);gl.uniform3fv(p.u.eye,cam.eye);gl.uniform1f(p.u.time,st.time);gl.uniform4fv(p.u.gw,E.gw||[0,0,.5,.5]);gl.uniform1f(p.u.fy,E.fy||0);gl.uniform1f(p.u.refl,E.refl||0);gl.uniform1f(p.u.flOn,E.floor?1:0);gl.uniform1f(p.u.as,W/H);gl.uniform1f(p.u.shd,E.shadow??.55);gl.uniform4fv(p.u.blob,st.blobs.flat());gl.uniform2f(p.u.rpx,1/FB.rs.w,1/FB.rs.h);pass(p,FB.c);
 p=progs.dn;gl.useProgram(p.p);bindT(p,'t',FB.c.t[0],0);gl.uniform2f(p.u.px,1/W,1/H);gl.uniform1f(p.u.th,E.th??.45);pass(p,FB.b1);
 const blur=(a,b,r)=>{p=progs.bl;gl.useProgram(p.p);bindT(p,'t',a.t[0],0);gl.uniform2f(p.u.d,r/a.w,0);pass(p,b);bindT(p,'t',b.t[0],0);gl.uniform2f(p.u.d,0,r/a.h);pass(p,a)};
 p=progs.dn;gl.useProgram(p.p);bindT(p,'t',FB.b1.t[0],0);gl.uniform2f(p.u.px,1/FB.b1.w,1/FB.b1.h);gl.uniform1f(p.u.th,-1);pass(p,FB.b2);blur(FB.b1,FB.b1t,.9);blur(FB.b2,FB.b2t,1);
 p=progs.fn;gl.useProgram(p.p);bindT(p,'t',FB.s.t[0],0);bindT(p,'b1',FB.b1.t[0],1);bindT(p,'b2',FB.b2.t[0],2);gl.uniform1f(p.u.time,st.time);gl.uniform1f(p.u.flash,st.flash||0);gl.uniform1f(p.u.bl,E.bloom??1);gl.uniform1f(p.u.hl,E.hl??.3);gl.uniform1f(p.u.vig,E.vig??.45);pass(p,null,W,H);
 GLR.proj=q=>{const v=M4.pt(view,q),w=-v[2];return[((P[0]*v[0]+P[8]*v[2])/w*.5+.5)*W,(1-((P[5]*v[1]+P[9]*v[2])/w*.5+.5))*H,w]};GLR.finish=()=>gl.finish()};
})();
