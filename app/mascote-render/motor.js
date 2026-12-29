// MOTOR dos videos novos. Cada video = tempos/X.json (falas e tempos) + cena_X.js (cenario e coreografia).
// A coreografia e' presa a L(linha), LE(linha), W(linha,palavra) e P(linha,fracao): mudou o JSON, tudo acompanha.
// As molas, o pano, o respiro e o cenario andam sempre em tempo real: nada espera a fala.
const FPS=30,STP=4;let TL,CENA,OUT,NF,DUR;
const L=(i,o=0)=>(i>TL.linhas.length?TL.fim:TL.linhas[i-1].ini)+o,LE=(i,o=0)=>TL.linhas[i-1].fim+o,W=(i,j,o=0)=>TL.linhas[i-1].palavras[Math.min(j,TL.linhas[i-1].palavras.length)-1][1]+o;
const P=(i,f)=>L(i)+f*(L(i+1)-L(i));
class Spring{constructor(x,f,z,r){this.set(f,z,r);this.xp=[...x];this.y=[...x];this.v=x.map(()=>0)}set(f,z,r){this.k1=z/(Math.PI*f);this.k2=1/((2*Math.PI*f)**2);this.k3=r*z/(2*Math.PI*f)}
 step(x,T){const k2=Math.max(this.k2,1.1*(T*T/4+T*this.k1/2));for(let i=0;i<x.length;i++){const xd=(x[i]-this.xp[i])/T;this.xp[i]=x[i];this.y[i]+=T*this.v[i];this.v[i]+=T*(x[i]+this.k3*xd-this.y[i]-this.k1*this.v[i])/k2}return this.y}
 snap(x){this.xp=[...x];this.y=[...x];this.v=x.map(()=>0)}}
const rnd=i=>{const s=Math.sin(i*127.1+3.3)*43758.5453;return s-Math.floor(s)};
const EA={io:u=>u*u*(3-2*u),o:u=>1-Math.pow(1-u,3),i:u=>u*u*u,l:u=>u,ob:u=>1+2.9*Math.pow(u-1,3)+1.9*Math.pow(u-1,2),el:u=>u<=0?0:u>=1?1:1+Math.pow(2,-9*u)*Math.sin((u*8-.75)*2.1),bo:u=>{const n=7.5625,d=2.75;return u<1/d?n*u*u:u<2/d?n*(u-=1.5/d)*u+.75:u<2.5/d?n*(u-=2.25/d)*u+.9375:n*(u-=2.625/d)*u+.984375}};
// trilha: [[t,valor,suavizacao]] ; dois pontos no mesmo t = corte
const tr=K=>t=>{let i=0;if(t<=K[0][0])return K[0][1];while(i<K.length-1&&K[i+1][0]<=t)i++;if(i==K.length-1)return K[i][1];const a=K[i],b=K[i+1],u=EA[b[2]||'io'](clamp((t-a[0])/(b[0]-a[0])));return Array.isArray(a[1])?a[1].map((v,j)=>v+(b[1][j]-v)*u):a[1]+(b[1]-a[1])*u};
const on=(t,a,b,f=.15)=>sst(a,a+f,t)*(1-sst(b-f,b,t)),pop=(t,a,d=.35)=>t<a?0:EA.ob(clamp((t-a)/d)),dec=(t,a,k=6)=>t<a?0:Math.exp(-(t-a)*k);
const HX={};const hx=c=>HX[c]||(HX[c]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255));
const H2=v=>Math.round(clamp(v)*255).toString(16).padStart(2,'0');
// ---------- malhas simples p/ objetos de cena
const MB=(name,fn)=>{const v=[],x=[];fn(v,x);GLR.mesh(name,v,x)};
function grid(v,x,nu,nv,f,flip){const b=v.length/6,E=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,w=j/nv,p=f(u,w),a=f(u+E,w),a0=f(u-E,w),c=f(u,w+E),c0=f(u,w-E);let n=V.norm(V.cross(V.sub(a,a0),V.sub(c,c0)));if(flip)n=V.mul(n,-1);v.push(...p,...n)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=b+j*(nu+1)+i;x.push(q,q+1,q+nu+1,q+1,q+nu+2,q+nu+1)}}
function face(v,x,ps,n){const b=v.length/6;ps.forEach(p=>v.push(...p,...n));for(let i=1;i<ps.length-1;i++)x.push(b,b+i,b+i+1)}
function extr(name,pts,d,cx=0,cy=0){MB(name,(v,x)=>{for(const s of[1,-1]){const b=v.length/6;v.push(cx,cy,s*d,0,0,s);pts.forEach(p=>v.push(p[0],p[1],s*d,0,0,s));for(let i=0;i<pts.length;i++)x.push(b,b+1+i,b+1+(i+1)%pts.length)}
 pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],n=V.norm([q[1]-p[1],p[0]-q[0],0]);face(v,x,[[...p,d],[...p,-d],[...q,-d],[...q,d]],n)})})}
function tube(name,path,r,N=10){MB(name,(v,x)=>{const b=0;path.forEach((p,i)=>{const t=V.norm(V.sub(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)])),a=V.norm(V.cross(t,Math.abs(t[2])>.9?[1,0,0]:[0,0,1])),c=V.cross(t,a),rr=typeof r=='function'?r(i/(path.length-1)):r;for(let k=0;k<=N;k++){const w=k/N*6.2832,n=V.add(V.mul(a,Math.cos(w)),V.mul(c,Math.sin(w)));v.push(...V.add(p,V.mul(n,rr)),...n)}});for(let i=0;i<path.length-1;i++)for(let k=0;k<N;k++){const q=i*(N+1)+k;x.push(q,q+1,q+N+1,q+1,q+N+2,q+N+1)}})}
// solido de revolucao: perfil [[raio,altura],...] de baixo p/ cima (descendo = lado de dentro)
const lathe=(name,P,nu=32,k=5)=>{const n=P.length-1;MB(name,(v,x)=>grid(v,x,nu,n*k,(u,w)=>{const s=clamp(w)*n,i=Math.min(s|0,n-1),f=s-i,a=u*6.28318,r=mix(P[i][0],P[i+1][0],f),y=mix(P[i][1],P[i+1][1],f);return[Math.sin(a)*r,y,Math.cos(a)*r]}))};
// bonequinho simples (altura ~1.4). br = bracos p/ cima 0..1
const GENTE=[['#ff8a2a','#f0bf98','#2a1a16'],['#22b08a','#8d5a3b','#1a1210'],['#ff5f7a','#d99a6c','#7a3a1c'],['#7a6bff','#5a3826','#120c0a'],['#ffc21f','#f6cfae','#b5532a'],['#2f8dff','#c98a5e','#241a2a']];
function boneco(p,M,i,t,br=0,o={}){const[c,s,h]=GENTE[i%6],b=(n,q,e,col,r,g=.2)=>p(n,M4.chain(M,TR(q,e,r||[0,0,0])),o.cor||col,{gloss:g,...(o.x||{})});b('corpo',[0,0,0],[1,1,1],c);b('ball',[0,1.06,0],[.34,.35,.33],s);b('ball',[0,1.17,-.07],[.365,.31,.34],h,0,.4);for(const k of[-1,1]){b('ball',[k*.12,1.04,.31],[.045,.06,.03],'#1a1018',0,.8);const a=mix(-28,-148,br)*k+(br>.3?14*Math.sin(t*9+i*2+k):4*Math.sin(t*3+i));b('ball',[k*(.33+.10*br),mix(.50,.86,br),.02],[.085,.25,.085],c,[0,0,a*-1+180])}}
const rrect=(w,h,r,n=6)=>{const o=[];[[w-r,h-r,0],[-w+r,h-r,1],[-w+r,-h+r,2],[w-r,-h+r,3]].forEach(([x,y,k])=>{for(let i=0;i<=n;i++){const a=(k+i/n)*Math.PI/2;o.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}});return o};
function malhas(){MB('quad',(v,x)=>face(v,x,[[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]],[0,0,1]));
 MB('box',(v,x)=>{for(let a=0;a<3;a++)for(const s of[1,-1]){const n=[0,0,0];n[a]=s;const u=[0,0,0],w=[0,0,0];u[(a+1)%3]=1;w[(a+2)%3]=1;face(v,x,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>V.add(n,V.add(V.mul(u,i),V.mul(w,j)))),n)}});
 MB('ball',(v,x)=>grid(v,x,28,18,(u,w)=>{const a=u*6.28318,b=(clamp(w,.004,.996)-.5)*Math.PI;return[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]}));
 MB('cyl',(v,x)=>{grid(v,x,32,1,(u,w)=>[Math.sin(u*6.28318),w*2-1,Math.cos(u*6.28318)]);for(const s of[1,-1])face(v,x,Array.from({length:32},(_,i)=>[Math.sin(i/32*6.28318),s,Math.cos(i/32*6.28318)]),[0,s,0])});
 MB('cone',(v,x)=>{grid(v,x,32,1,(u,w)=>[Math.sin(u*6.28318)*(1.001-w),w*2-1,Math.cos(u*6.28318)*(1.001-w)]);face(v,x,Array.from({length:32},(_,i)=>[Math.sin(i/32*6.28318),-1,Math.cos(i/32*6.28318)]),[0,-1,0])});
 const tor=(n,r)=>MB(n,(v,x)=>grid(v,x,48,12,(u,w)=>{const a=u*6.28318,b=w*6.28318;return[(1+r*Math.cos(b))*Math.cos(a),(1+r*Math.cos(b))*Math.sin(a),r*Math.sin(b)]}));tor('torus',.12);tor('torusG',.26);
 extr('heart',Array.from({length:48},(_,i)=>{const a=i/48*6.28318;return[-Math.pow(Math.sin(a),3),(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16]}),.28,0,.1);
 extr('star',Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.45:1;return[Math.cos(a)*r,Math.sin(a)*r]}),.22);
 extr('tri',[[-1,-.8],[1,-.6],[.1,1]],.06);extr('disc',Array.from({length:64},(_,i)=>[Math.cos(i/64*6.28318),Math.sin(i/64*6.28318)]),.08);
 lathe('corpo',[[.001,0],[.26,0],[.34,.10],[.33,.36],[.22,.66],[.12,.76],[.001,.77]],20,3);extr('card',rrect(1,1,.12),.05);extr('cardT',rrect(1,1.4,.1),.05)}
function gear(name,n,ri,ro,d,hub=.25){MB(name,(v,x)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*6.28318,s=6.28318/n;[[0,ri],[.12,ro],[.40,ro],[.52,ri]].forEach(([u,r])=>p.push([Math.cos(a+u*s)*r,Math.sin(a+u*s)*r]))}
 const inn=p.map(q=>{const l=Math.hypot(...q);return[q[0]/l*ri*.72,q[1]/l*ri*.72]}),N=p.length;for(const s of[1,-1]){for(let i=0;i<N;i++){const j=(i+1)%N;face(v,x,[[...p[i],s*d],[...p[j],s*d],[...inn[j],s*d],[...inn[i],s*d]],[0,0,s])}
  for(let k=0;k<5;k++){const a=k/5*6.28318,c=Math.cos(a),e=Math.sin(a),w=ri*.09;face(v,x,[[-e*w,c*w,s*d*.7],[c*ri*.8-e*w,e*ri*.8+c*w,s*d*.7],[c*ri*.8+e*w,e*ri*.8-c*w,s*d*.7],[e*w,-c*w,s*d*.7]],[0,0,s])}
  face(v,x,Array.from({length:24},(_,i)=>[Math.cos(i/24*6.283)*ri*hub,Math.sin(i/24*6.283)*ri*hub,s*d*1.3]),[0,0,s])}
 for(let i=0;i<N;i++){const j=(i+1)%N,nn=V.norm([p[j][1]-p[i][1],p[i][0]-p[j][0],0]);face(v,x,[[...p[i],d],[...p[i],-d],[...p[j],-d],[...p[j],d]],nn);const m=V.norm([-inn[i][0],-inn[i][1],0]);face(v,x,[[...inn[i],d],[...inn[i],-d],[...inn[j],-d],[...inn[j],d]],m)}})}
const TR=(p,s=1,r=[0,0,0])=>{const S=Array.isArray(s)?s:[s,s,s];return M4.chain(M4.T(...p),M4.RY(r[1]*D2R),M4.RZ(r[2]*D2R),M4.RX(r[0]*D2R),M4.S(...S))};
// matriz de um cilindro ('cyl') que vai do ponto A ao ponto B com raio r
const barra=(A,B,r)=>{const d=V.sub(B,A),l=V.len(d)||1e-4,Y=V.mul(d,1/l),X=V.norm(V.cross(Y,Math.abs(Y[2])>.9?[1,0,0]:[0,0,1])),Z=V.cross(X,Y);return M4.mul(M4.B(X,Y,Z,V.lerp(A,B,.5)),M4.S(r,l/2,r))};
const pr=(n,m,c,o={})=>[n,m,{col:typeof c=='string'?hx(c):(c||[.5,.5,.5]),em:0,...o}];
const im=(tex,p,w,h,r,o={})=>['quad',TR(p,[w/2,h/2,1],r||[0,0,0]),{col:[0,0,0],em:1,mode:20,tex,...o}];
function TC(name,w,h,fn,near){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineCap='round';fn(x,w,h);GLR.tex(name,c,near);return c}
const rr=(x,X,Y,w,h,r,c)=>{x.beginPath();x.roundRect(X,Y,w,h,r);if(c){x.fillStyle=c;x.fill()}};
const tx=(x,s,X,Y,f,c,al='center')=>{x.font=f;x.textAlign=al;x.fillStyle=c;x.fillText(s,X,Y)};
// ---------- projecao p/ canvas (coordenadas 1080x1920)
let VIEW,PJ;const P2=q=>{const u=M4.pt(VIEW,q),w=-u[2];return[(PJ[0]*u[0]/w*.5+.5)*1080,(1-(PJ[5]*u[1]/w*.5+.5))*1920,w]},PU=q=>{const w=-M4.pt(VIEW,q)[2];return PJ[5]/w*960};
function poly(x,pts,c){let q=pts.map(p=>M4.pt(VIEW,p)),o=[];const N=-.6;q.forEach((a,i)=>{const b=q[(i+1)%q.length],ia=a[2]<N,ib=b[2]<N;if(ia)o.push(a);if(ia!=ib)o.push(V.lerp(a,b,(N-a[2])/(b[2]-a[2])))});if(o.length<3)return;x.beginPath();o.forEach((u,i)=>{const w=-u[2],X=(PJ[0]*u[0]/w*.5+.5)*1080,Y=(1-(PJ[5]*u[1]/w*.5+.5))*1920;i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();if(c){x.fillStyle=c;x.fill()}return o}
function line3(x,pts,c,w){let pen=0;x.strokeStyle=c;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.beginPath();for(const p of pts){const q=P2(p);if(q[2]<.6){pen=0;continue}pen?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]);pen=1}x.stroke()}
const lgr=(x,y0,y1,...s)=>{const g=x.createLinearGradient(0,y0,0,y1);s.forEach((c,i)=>g.addColorStop(Array.isArray(c)?c[0]:i/(s.length-1),Array.isArray(c)?c[1]:c));return g};
function glow(x,p,r,c,a=1){if(a<=0||r<=0)return;const g=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r);g.addColorStop(0,c+H2(a));g.addColorStop(.35,c+H2(a*.45));g.addColorStop(1,c+'00');x.fillStyle=g;x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill()}
function burst(x,p,t,n,R,seed,cs,life=.7,grav=120){if(t<0||t>life)return;const u=t/life,e=1-Math.pow(1-u,3);for(let i=0;i<n;i++){const a=rnd(i+seed)*6.283,r=R*(.35+.65*rnd(i*3+seed))*e,x1=p[0]+Math.cos(a)*r,y1=p[1]+Math.sin(a)*r+grav*u*u,l=34*(1-u);x.strokeStyle=cs[i%cs.length]+H2(1-u);x.lineWidth=7*(1-u)+1;x.lineCap='round';x.beginPath();x.moveTo(x1,y1);x.lineTo(x1-Math.cos(a)*l,y1-Math.sin(a)*l);x.stroke()}}
function ringW(x,p,t,R,c,life=.55,w=18){if(t<0||t>life)return;const u=t/life;x.strokeStyle=c+H2((1-u)*.9);x.lineWidth=w*(1-u)+1;x.beginPath();x.arc(p[0],p[1],R*(1-Math.pow(1-u,3)),0,7);x.stroke()}
// ---------- fala -> boca
const LET={a:'A',e:'E',i:'E',y:'E',o:'O',u:'U',w:'U',m:'M',b:'M',p:'M',f:'F',v:'F'},SOM={'3c':'tresse','2027':'doismilevinteesete',site:'saiti'};
let VS=[],PG=[];
function prepara(){VS=[];PG=[];TL.linhas.forEach((l,li)=>{l.palavras.forEach((w,j)=>{let k=w[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');k=SOM[k]||k;const nx=j<l.palavras.length-1?l.palavras[j+1][1]:l.fim,b=Math.min(nx,w[1]+.10*k.length+.08),v=[...k].map(c=>LET[c]).filter(Boolean),s=v.length?v:['E'],d=(b-w[1])/s.length;s.forEach((z,i)=>VS.push([w[1]+i*d,w[1]+(i+1)*d,z]))});
 // paginas de legenda: quebra em pontuacao quando a frase e' longa
 let cur=[];const ps=[],mao=l.palavras.some(w=>(w[2]||'').includes('|'));l.palavras.forEach((w,j)=>{cur.push(w);if(mao){if((w[2]||'').includes('|')){ps.push(cur);cur=[]}return}const nl=l.palavras.length-1-j;if(/[.:?!,]$/.test(w[0])&&((cur.length>=2&&nl>=2)||(/[.!?]$/.test(w[0])&&cur.length>=2&&nl))&&l.palavras.length>4){ps.push(cur);cur=[]}});if(cur.length)ps.push(cur);
 ps.forEach((q,i)=>PG.push({li:li+1,w:q,a:q[0][1]-.02,b:i<ps.length-1?ps[i+1][0][1]-.02:null,fim:l.fim}))});
 PG.forEach((p,i)=>{const nx=i<PG.length-1?PG[i+1].a:TL.fim;p.b=p.b??Math.min(nx,p.fim+.45)});
 NF=Math.round((TL.fim)*FPS);DUR=TL.fim}
const fala=t=>{for(const s of VS)if(t>=s[0]&&t<s[1])return s[2];return null};
// ---------- simulacao
const CH={pel:[2.6,.58,-.6],pelR:[2.4,.6,-.3],sp:[2.7,.55,-.7],hd:[3.1,.55,-.5],wind:[3,1,0],hsz:[4,.7,-.5],tilt:[2.4,.62,-.2],aL:[3,.55,-.3],aR:[2.8,.55,-.3],aLr:[3,.6,0],aRr:[3,.6,0],st:[3,.8,0],sq:[4.2,.42,0]};
const DEF={pel:[0,0,0],pelR:[0,0,0],sp:[0,0,0],hd:[0,0,0],wind:[0,0,0],hsz:[1,1],tilt:[0,0,0],aL:[.40,-2.95,-.35],aR:[.40,-2.55,.55],aLr:[8,30,0],aRr:[8,20,0],st:[.66,.08],sq:[1]};
const LAG={sp:.02,hd:.045,hsz:.02};let SM,tN=0;
const WQ=f=>Math.max(1,Math.round(f*CENA.D/6.283185))*6.283185/CENA.D;const lastK=(t,ch)=>{const D=CENA.D;if(CENA.S){const u=t-CENA.S.t0;if(u<CENA.S.vira){let v;for(const q of CENA.S.K)if(q[ch]!==undefined&&q.t<=u)v=q[ch];return v}}if(CENA.E){if(t<CENA.E){let v;for(const q of CENA.KI)if(q[ch]!==undefined&&q.t<=t)v=q[ch];return v}t-=CENA.E}t=((t%D)+D)%D;let v,z;for(const q of CENA.K){if(q[ch]===undefined)continue;z=q[ch];if(q.t<=t)v=q[ch]}return v??z};
const pol=p=>{const l=V.len(p);return[p[0]/l*2,p[1]/l*2,p[2]/l*2,l]};
function rootAt(t){if(CENA.S){const u=t-CENA.S.t0;return{x:0,y:0,z:0,yaw:0,run:0,air:sst(.12,.24,u)*sst(.93,.80,u),...CENA.S.root(u)}}if(!CENA.E)t=((t%CENA.D)+CENA.D)%CENA.D;const r={x:0,y:0,z:0,yaw:0,run:0,air:0,...CENA.root(t)};for(const j of CENA.J||[])if(t>=j.a&&t<=j.b){const s=(t-j.a)/(j.b-j.a);r.y+=j.h*4*s*(1-s);r.air=Math.max(r.air,sst(0,.09,t-j.a)*sst(0,.07,j.b-t));r.J=j;r.js=s}return r}
function initSim(){CENA.K.sort((a,b)=>a.t-b.t);const n0=CENA.n0||0;CENA.CAM.sort((a,b)=>a.t-b.t);CENA.EX.sort((a,b)=>a[0]-b[0]);tN=n0;SM={s:{},ph:0,air:new Spring([rootAt(n0/FPS).air],5,1,0),run:0,tk:0};corte(n0/FPS);CL.P=null}
function corte(t){const S=SM.s;for(const c in CH){const v=lastK(t+.001,c)??DEF[c];S[c]=new Spring(v,...CH[c])}for(const a of['L','R']){const A=lastK(t+.001,a)??arm('baixo');S[a]={p:new Spring(pol(A.p),3.1,.60,-.75),f:new Spring(V.norm(A.f),3.0,.58,-.3),n:new Spring(V.norm(A.n),3.4,.65,0),e:new Spring(V.norm(A.e),2.5,.8,0),c:new Spring(A.c,4.2,.62,-.2)}}
 SM.ft=null;SM.fv=null;SM.air.snap([rootAt(t+.001).air]);SM.rp=null;CL.P=null;SM.fo=null}
function pes(q,r,st,T,t){const c=Math.cos(r.yaw*D2R),s=Math.sin(r.yaw*D2R),loc=(x,z)=>[r.x+x*c+z*s,r.z-x*s+z*c],back=p=>{const dx=p[0]-r.x,dz=p[1]-r.z;return[dx*c-dz*s,dx*s+dz*c]};
 const des={L:loc(st[0],st[1]),R:loc(-st[0],-st[1]*.5+.12)};if(!SM.ft)SM.ft={L:{p:des.L,y:r.yaw,k:1},R:{p:des.R,y:r.yaw,k:1}};const F=SM.ft;
 const run=SM.run;if(run>.02)SM.ph+=T*(r.cad||1.75);
 for(const a of['L','R']){const f=F[a],o=F[a=='L'?'R':'L'];if(r.air>.5||run>.5){f.p=des[a];f.y=r.yaw;f.k=1}
  else if(f.k>=1){const d=Math.hypot(des[a][0]-f.p[0],des[a][1]-f.p[1]),dy=Math.abs(((r.yaw-f.y+540)%360)-180);const e=Math.hypot(des[a=='L'?'R':'L'][0]-o.p[0],des[a=='L'?'R':'L'][1]-o.p[1]);if((d>.30||dy>22)&&o.k>.55&&(d>=e-.02||o.k<1)){f.f=f.p;f.fy=f.y;f.k=0;f.h=.22+.22*Math.min(d,2);f.d=clamp(.30-d*.04,.17,.3)}}
  if(f.k<1){f.k=Math.min(1,f.k+T/f.d);const vx=SM.vx*.10,vz=SM.vz*.10,u=EA.io(f.k),g=[des[a][0]+vx,des[a][1]+vz];f.p=[mix(f.f[0],g[0],u),mix(f.f[1],g[1],u)];f.y=mix(f.fy,r.yaw,u)}
  const b=back(f.p),sg=a=='L'?1:-1;let X=b[0]*sg,Z=b[1],Y=f.k<1?Math.sin(Math.PI*f.k)*f.h:0,pt=f.k<1?(f.k<.45?1:-1)*Math.sin(Math.PI*clamp(f.k<.45?f.k/.45:(f.k-.45)/.55))*16:0,yw=18+clamp((((f.y-r.yaw)+540)%360-180)*sg,-50,50);
  if(run>.02){const u=(SM.ph+(a=='L'?0:.5))%1,S=r.stride||1.35;let z,y,p;if(u<.42){const k=u/.42;z=mix(S*.75,-S,k);y=0;p=k>.6?(k-.6)*70:-14*(1-k*4>0?1-k*4:0)}else{const k=(u-.42)/.58;z=mix(-S,S*.75,EA.io(k));y=Math.sin(Math.PI*Math.pow(k,.8))*1.15;p=mix(38,-14,k)}X=mix(X,.42,run);Y=mix(Y,y*(r.lift??1),run);Z=mix(Z,z,run);pt=mix(pt,p,run);yw=mix(yw,6,run)}
  if(CENA.passo)Y+=CENA.passo(a,t);q['f'+a]=[X,Y,Z];q['f'+a+'r']=[yw,pt,0]}}
function substep(t,T,doCloth){for(const c of CENA.cortes||[])if(t>=c&&t-T<c)corte(c);
 const S=SM.s,q=pose({}),g={};for(const c in CH)g[c]=[...S[c].step(lastK(Math.max(t-(LAG[c]||0),0),c)??DEF[c],T)];
 const r=rootAt(t),r0=rootAt(Math.max(t-.02,0)),r1=rootAt(t+.02);let vx=(r1.x-r0.x)/.04,vy=(r1.y-r0.y)/.04,vz=(r1.z-r0.z)/.04;if(Math.hypot(vx,vy,vz)>60)vx=vy=vz=0;SM.vx=vx;SM.vz=vz;SM.r=r;
 SM.run+=((r.run||0)-SM.run)*Math.min(1,T*9);const run=SM.run;const air=clamp(SM.air.step([r.air],T)[0]);
 for(const j of CENA.J||[])if(t%CENA.D>=j.b&&t%CENA.D-T<j.b&&!j.mole){S.pel.v[1]-=9;S.sq.v[0]-=3.2;S.sp.v[0]+=60}
 const br=Math.sin(t*WQ(2*Math.PI/2.6)),sw=Math.sin(t*WQ(2*Math.PI/3.7)+1),tk=fala(t)?1:0;SM.tk+=(tk-SM.tk)*T*7;const n1=Math.sin(t*9.2)+.6*Math.sin(t*14.1+1),n2=Math.sin(t*7.1+2)+.5*Math.sin(t*12.3),TK=SM.tk;
 const c=Math.cos(r.yaw*D2R),s=Math.sin(r.yaw*D2R);
 q.x=r.x;q.y=r.y;q.z=r.z;q.yaw=r.yaw;q.tilt=[g.tilt[0]+(r.tx||0),g.tilt[1]+(r.ty||0),g.tilt[2]+(r.tz||0)];
 const rs=Math.sin(SM.ph*6.28318);q.pel=[g.pel[0]+.05*sw,Math.max(g.pel[1],-1.4)+.022*br-run*(.10+.13*Math.cos(SM.ph*12.566+.6)),g.pel[2]];q.pelR=[g.pelR[0]+run*6,g.pelR[1]+run*rs*9,g.pelR[2]+run*3*rs];
 q.sp=[g.sp[0]-1.3*br+TK*n2*1.4+run*9,g.sp[1]+1.6*sw+TK*n1*1.2-run*rs*15,g.sp[2]+1.2*sw+TK*n2*.6];q.hd=[g.hd[0]+1.0*br+TK*2.8*n1-run*8,g.hd[1]+2*Math.sin(t*WQ(1.7))+TK*n2*2+run*rs*5,g.hd[2]+1.6*Math.sin(t*WQ(2.1))+TK*n2*1.8];
 q.sq=clamp(g.sq[0]*(r.J?1+.07*Math.cos(Math.PI*2*r.js):1),.7,1.25);q.hsq=1+(q.sq-1)*.7;q.air=air;q.aL=g.aL;q.aR=g.aR;q.aLr=g.aLr;q.aRr=g.aRr;
 for(const a of['L','R']){const o=a=='L'?.035:0,A=lastK(t-.03-o,a)??arm('baixo'),B=lastK(t-.075-o,a)??A,C=lastK(t-.09,a)??A,z=S[a];const p=z.p.step(pol(A.p),T),l=clamp(p[3],.9,2.5);const h={p:V.mul(V.norm(p),l),f:V.norm(z.f.step(V.norm(B.f),T)),n:V.norm(z.n.step(V.norm(B.n),T)),e:V.norm(z.e.step(V.norm(A.e),T)),c:[...z.c.step(C.c,T)]};
  const ph=a=='L'?.7:0;h.p=[h.p[0]+.04*Math.sin(t*WQ(2.3)+ph),h.p[1]+.045*br+TK*n1*.075,h.p[2]+.04*Math.sin(t*WQ(1.9)+ph)+TK*n2*.06];
  if(run>.02){const k=(a=='L'?-1:1)*rs*.5+.5,A1=ARM.corre,A2=ARM.corre2;for(const f of['p','f','n','e'])h[f]=V.lerp(h[f],V.lerp(A1[f],A2[f],k),run*(1-(r.maos||0)));h.f=V.norm(h.f);h.n=V.norm(h.n);h.e=V.norm(h.e)}
  for(let i=0;i<4;i++)h.c[i]=clamp(h.c[i]+3*Math.sin(t*WQ(2.6)+i*.8+ph),-6,112);q[a]=h}
 q.hsz={R:g.hsz[0],L:g.hsz[1]??g.hsz[0]};
 const lw=[vx*c-vz*s,vx*s+vz*c];q.wind=[g.wind[0]-vx*1.5,g.wind[1]-vy*1.1,g.wind[2]-vz*1.5];
 pes(q,{...r,air},g.st,T,t);if(CENA.pose)CENA.pose(q,t,SM);
 let rg=solve(q);const RE=CENA.reach?CENA.reach(t,q,rg):[];if(RE.length){for(let it=0;it<3;it++){const TI=M4.inv(rg.torso);for(const e of RE){if(e.w<=0)continue;const m=e.s=='L'?1:-1,h=q[e.s];const d=M4.dir(TI,V.sub(e.p,rg[(e.tip?'tip':'hand')+e.s]));h.p=[h.p[0]+d[0]*m*e.w,h.p[1]+d[1]*e.w,h.p[2]+d[2]*e.w];const l=V.len(h.p);if(l>2.5)h.p=V.mul(h.p,2.5/l);
   if(!it)for(const k of['f','n'])if(e[k]){const w=M4.dir(TI,e[k]);h[k]=V.norm(V.lerp(h[k],[w[0]*m,w[1],w[2]],e.w))}}rg=solve(q)}}
 rg.time=t;if(doCloth){CL.fy=CENA.S&&t-CENA.S.t0<.9?-999:CENA.piso?CENA.piso(t):(r.y<-.3?-999:0);if(!CL.P){clothStep(rg,q.wind,1/60,true);for(let i=0;i<50;i++)clothStep(rg,q.wind,1/60)}else clothStep(rg,q.wind,1/60)}SM.q=q;SM.rg=rg}
const CD={at:[0,5.4,0],vh:14,yaw:0,pitch:3,roll:0,fov:.55,fol:[0,0,0],f:1.3};
function stepCam(t,T){let i=0;const C=CENA.CAM;while(i<C.length-1&&C[i+1].t<=t)i++;let c=SM.cm;if(SM.ci!==i){const base=(C[i].cut||!c)?{...CD}:c;c=SM.cm={...base,...C[i]};SM.ci=i;const v=[...c.at,Math.log(c.vh),c.yaw,c.pitch,c.roll,c.fov,...c.fol];if(C[i].cut||!SM.cam){const w=[...v];w[3]+=c.zin??.05;SM.cam=new Spring(w,c.f,.95,0);SM.fo=null}else SM.cam.set(c.f,.95,0)}
 const v=[...c.at,Math.log(c.vh*Math.exp(-(c.push||0)*(t-c.t))),c.yaw+(c.dyaw||0)*(t-c.t),c.pitch,c.roll,c.fov,...c.fol];SM.cv=[...SM.cam.step(v,T)];const r=SM.r,p=[r.x,r.y,r.z];if(!SM.fo)SM.fo=new Spring(p,2.2,1,0);SM.fp=[...SM.fo.step(p,T)]}
const EY_R=0;function stepFace(t,T){let i=0;const sal=CENA.S&&t-CENA.S.t0<1,ent=sal||CENA.E&&t<CENA.E,E=sal?CENA.S.EX:ent?CENA.EXI:CENA.EX;const tm=sal?t-CENA.S.t0:ent?t:CENA.E?(t-CENA.E)%CENA.D:t%CENA.D;while(i<E.length-1&&E[i+1][0]<=tm)i++;const e=E[i],x=e[4]||{},f=FACE({olhos:e[1],olhoR:e[2],boca:e[3],...x});let m=[...f.mouth];const v=fala(t);if(v)m=[...VIS[v],0];
 let bl=1;for(const d of (sal?[]:ent?CENA.piscaI:CENA.pisca).map(b=>Math.abs(tm-b)))if(d<.09)bl=Math.min(bl,sst(.015,.09,d));f.eyeB[0][1]*=bl;f.eyeB[1][1]*=bl;
 const tg=[...f.eyeA[0],...f.eyeA[1],...f.eyeB[0],...f.eyeB[1],...m,...f.look];if(!SM.fv)SM.fv=tg;SM.fv=SM.fv.map((a,i)=>a+(tg[i]-a)*Math.min(1,(i<8?22:i<16?(i%4==1?60:20):i<20?26:12)*T));const F=SM.fv;SM.face={eyeA:[F.slice(0,4),F.slice(4,8)],eyeB:[F.slice(8,12),F.slice(12,16)],mouth:F.slice(16,20),look:F.slice(20,22),power:1}}
function advance(to){while(tN<=to){const T=1/(FPS*STP);for(let s=0;s<STP;s++){const t=Math.max((tN+(s+1-STP)/STP)/FPS,0);substep(t,T,s%2==1);stepCam(t,T);stepFace(t,T)}tN++}}
// ---------- legendas
const COR={l:'#ff9a2e',a:'#5fc0ff',v:'#ffffff'};let capBox=null,FS=88;
// desenha uma palavra no estilo padrao da legenda (contorno escuro + sombra)
function palavra(x,w,X,by,s,c){const st=CENA.cap||{};x.shadowColor=st.sh||'rgba(0,3,20,.75)';x.shadowBlur=16;x.shadowOffsetY=6;x.strokeStyle=st.st||'rgba(4,7,24,.92)';x.lineWidth=s*.16;x.strokeText(w,X,by);x.shadowBlur=0;x.shadowOffsetY=0;x.shadowColor='transparent';x.fillStyle=c;x.fillText(w,X,by)}
// letra por letra (efeitos de abertura): fn(i,n,u) -> [dx,dy,giro,escala]
function letras(x,w,q,c,fn){let X=q.X;const n=w.length;[...w].forEach((ch,i)=>{const lw=x.measureText(ch).width,[dx,dy,r,e]=fn(i,n,q.u);x.save();x.translate(X+lw/2+dx,q.by-q.s*.34+dy);x.rotate(r||0);x.scale(e||1,e||1);palavra(x,ch,-lw/2,q.s*.34,q.s,c);x.restore();X+=lw})}
function hud(x,t){capBox=null;const p=PG.find(p=>t>=p.a&&t<p.b);if(!p||(CENA.capOff&&CENA.capOff(t,p)))return;const st=CENA.cap||{},fs=st.fs||FS;x.textBaseline='alphabetic';x.lineJoin='round';x.textAlign='left';const F=s=>`800 ${s}px Inter`;
 const big=w=>(w[2]||'').includes('+');const LS=[];let cur=[],cw=0;const MAXW=760;x.letterSpacing='-1.5px';
 for(const w of p.w){let s=big(w)?fs*1.5:fs;x.font=F(s);let m=x.measureText(w[0]).width;if(m>MAXW){s*=MAXW/m;x.font=F(s);m=x.measureText(w[0]).width}x.font=F(fs);const sp=x.measureText(' ').width+4;if(cur.length&&(cw+sp+m>MAXW||big(w)||cur.big)){LS.push(cur);cur=[];cw=0}cur.push([w,m,s]);cur.big=big(w);cw+=(cur.length>1?sp:0)+m;cur.w=cw;cur.sp=sp}if(cur.length)LS.push(cur);
 if(LS.length==3&&LS[2].big&&!LS[0].big&&!LS[1].big&&LS[1].length==1&&LS[1][0][0].length<4){const A=[...LS[0],...LS[1]],k=Math.min(1,(MAXW+30)/(A.reduce((s,b)=>s+b[1]+LS[0].sp,-LS[0].sp)));A.forEach(b=>{b[1]*=k;b[2]*=k});A.sp=LS[0].sp*k;A.w=A.reduce((s,b)=>s+b[1]+A.sp,-A.sp);LS.splice(0,2,A)}
 // equilibra duas linhas simples
 if(LS.length==2&&!LS[0].big&&!LS[1].big){const all=[...LS[0],...LS[1]],sp=LS[0].sp,wd=a=>a.reduce((s,b)=>s+b[1]+sp,-sp);let best=1e9,k=1;for(let j=1;j<all.length;j++){const m=Math.max(wd(all.slice(0,j)),wd(all.slice(j)));if(m<best){best=m;k=j}}const A=all.slice(0,k),B=all.slice(k);A.w=wd(A);B.w=wd(B);A.sp=B.sp=sp;LS[0]=A;LS[1]=B}
 const hs=LS.map(l=>l.big?l[0][2]*1.04:fs*1.13),H=hs.reduce((a,b)=>a+b,0),yc=CENA.capY?CENA.capY(t,p.li):1130;let y=yc-H/2;let x0=1e9,x1=0;LS.forEach((l,i)=>{let X=530-l.w/2;x0=Math.min(x0,X);x1=Math.max(x1,X+l.w);y+=hs[i];for(const[w,m,s]of l){if(t>=w[1]-.02){x.font=F(s);const by=y-hs[i]*.22;if(!(CENA.fxPal&&CENA.fxPal(x,w,{X,by,s,m,u:t-w[1]+.02,li:p.li,F,t})))palavra(x,w[0],X,by,s,(st.cor||COR)[(w[2]||'v')[0]]||'#fff')}X+=m+l.sp}});capBox=[x0,yc-H/2,x1,yc+H/2];if(p===PG[PG.length-1])ARB_Y=yc+H/2;x.letterSpacing='0px'}
// @ do perfil junto com o ultimo "3C." (fica ate o fim da cena)
const ARROBA='@3c.agencia';let ARB_Y=1400;
function arroba(x,t){const l=TL.linhas[TL.linhas.length-1],w=l.palavras[l.palavras.length-1];if(t<w[1]+.10)return;x.textBaseline='middle';x.textAlign='center';x.font='800 50px Inter';const W=x.measureText(ARROBA).width+76,Y=Math.min(ARB_Y+22,1446),X=530-W/2;x.fillStyle='rgba(8,10,28,.92)';x.beginPath();x.roundRect(X,Y,W,78,39);x.fill();const g=x.createLinearGradient(X,0,X+W,0);g.addColorStop(0,'#ff8a2a');g.addColorStop(1,'#3d8bff');x.strokeStyle=g;x.lineWidth=5;x.stroke();x.fillStyle='#fff';x.fillText(ARROBA,530,Y+41)}
function frame(n,raw){advance(n);const t=n/FPS,c=SM.cv,rg=SM.rg,fp=SM.fp;SM.t=t;const vh=Math.exp(c[3]),fov=c[7],d=vh/2/Math.tan(fov/2),Y=c[4]*D2R,Pi=c[5]*D2R;let sh=[0,0];for(const s of CENA.treme?CENA.treme(t):[]){const a=s[1]*dec(t,s[0],s[2]||7);sh[0]+=a*Math.sin(t*71);sh[1]+=a*Math.sin(t*83+1)}
 const at=[c[0]+c[8]*fp[0]+.025*vh/14*Math.sin(t*1.1)+sh[0],c[1]+c[9]*fp[1]+.025*vh/14*Math.sin(t*1.4)+sh[1],c[2]+c[10]*fp[2]];let eye=[at[0]+Math.sin(Y)*Math.cos(Pi)*d,at[1]+Math.sin(Pi)*d,at[2]+Math.cos(Y)*Math.cos(Pi)*d];if(CENA.minY!==undefined)eye[1]=Math.max(eye[1],CENA.minY);
 const cam={fov,eye,at,roll:c[6]*D2R};SM.eye=eye;SM.d=d;VIEW=M4.look(eye,at,cam.roll);PJ=M4.persp(fov,1080/1920,.5,160);
 const B=fxB.getContext('2d'),F=fxF.getContext('2d');for(const z of[B,F]){z.setTransform(1,0,0,1,0,0);z.globalAlpha=1;z.shadowBlur=0;z.clearRect(0,0,fxF.width,fxF.height);z.scale(fxF.width/1080,fxF.height/1920);z.lineCap='round';z.lineJoin='round'}
 const[v,ix]=clothMesh();GLR.cloth(v,ix);const env=CENA.env(t);const list=[...rg.list];CENA.props(t,(...a)=>list.push(pr(...a)),(...a)=>list.push(im(...a)),rg);
 CENA.fundo(B,t,rg);CENA.frente(F,t,rg);const fl=env.fy||0,fs=['L','R'].map(s=>{const p=rg['foot'+s],h=clamp(1-(p[1]-SM.r.y)/2);return[p[0],p[2],.95,p[1]]}),bb=M4.pt(rg.hips,[0,0,0]);
 GLR.render({list,face:SM.face,time:t,ringA:0,pulse:0,flash:env.flash||0,env,blobs:[...fs,[bb[0],bb[2],1.9,SM.q.y],...(env.blob?[env.blob]:[[0,999,1,0]])],noCloth:0},cam,{back:fxB,front:fxF});
 if(!OUT){OUT=document.createElement('canvas');OUT.width=GLR.W;OUT.height=GLR.H}const x=OUT.getContext('2d');x.setTransform(1,0,0,1,0,0);x.drawImage(CV,0,0);x.setTransform(GLR.W/1080,0,0,GLR.H/1920,0,0);if(CENA.topo)CENA.topo(x,t);hud(x,t);arroba(x,t);
 const f=sst(TL.fim-.28,TL.fim-.04,t);if(f>0){x.fillStyle=`rgba(0,0,0,${f})`;x.fillRect(0,0,1080,1920)}
 return raw?OUT:OUT.toDataURL('image/jpeg',.94)}
// conferencia: legenda x cabeca e bordas
function confere(){if(!capBox)return null;const p=P2(M4.pt(SM.rg.head,[0,1.05,0])),r=PU(M4.pt(SM.rg.head,[0,1.05,0]))*1.55;const[x0,y0,x1,y1]=capBox,nx=clamp(p[0],x0,x1),ny=clamp(p[1],y0,y1),d=Math.hypot(nx-p[0],ny-p[1]);const e=[];if(d<r*.93)e.push('cabeca '+Math.round(d-r));if(x1>945||x0<90)e.push('lateral');if(y1>1560||y0<250)e.push('vertical');if(p[1]-r<-40||p[0]<60||p[0]>1020)e.push('cabeca fora');return e.length?e.join(','):null}
async function abre(id,Wd,Hd,ss,temp){await boot(Wd,Hd,ss);if(window.INITERR)return window.INITERR;TL=temp||await(await fetch('tempos/'+id+'.json?'+Math.random())).json();prepara();malhas();CENA=window.montaCena();for(const f of CENA.fontes||[])await document.fonts.load('40px '+f);await(CENA.prep&&CENA.prep());initSim();return null}
const info=()=>({nf:NF,fim:TL.fim,palavras:TL.linhas.flatMap(l=>l.palavras.map(w=>w[1])),sfx:CENA.sfx||[]});
