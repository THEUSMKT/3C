// Clipes em loop do mascote para o site. O personagem (malhas, materiais, rosto, simbolo) vem intacto do kit.
const A=(n,o)=>arm(n,o),sorri={},R0=()=>({x:0,y:0,z:0,yaw:0});
// entrada do HERO: de onde espia, e quando comeca e termina a caminhada
const PX=-4.25,T0=2.10,T1=2.80,PT={p:[1.24,1.02,.95],f:[.66,.74,.14],n:[-.5,.4,.75]};
const PONTA={L:A('aponta',PT),R:A('cintura'),pel:[-.08,0,0],pelR:[0,0,3],sp:[-5,8,-4],hd:[-7,16,-6],wind:[-8,0,-3],st:[.66,.08],sq:[1]};
const posX=t=>rootAt(t).x;
const CLIPES={
 // HERO: entrada (de n0 a E = 2,5 s, toca uma vez) e laco (E em diante, periodo D). A camera anda junto com ele: a pagina desloca o desenho por posX(t).
 hero:{n0:39,E:3.8,D:8,cam:{at:[0,4.85,0],vh:10.6,fov:.45,pitch:1},
  root(t){const e=t<1.8?mix(-7.4,PX,1-Math.pow(1-clamp((t-1.3)/.42),3)):PX,u=clamp((t-T0)/(T1-T0)),x=e*(1-sst(0,1,u)*.5-u*.5),v=t>T0&&t<T1?-PX*(3*u*(1-u)+.5)/(T1-T0):0;
   const w=sst(T0-.22,T0+.12,t)*sst(T1+.18,T1-.14,t),S=.95,pk=1-sst(T0-.12,T0+.25,t);
   return{x,yaw:78*w+14*pk,run:w,cad:Math.max(.9,v*.42/(1.75*S)),stride:S,lift:.66,tz:-20*pk*sst(1.3,1.65,t)}},
  passo:(a,t)=>a=='R'?.42*Math.exp(-(((t-T1-.03)/.075)**2)):0, // o pe direito sai do chao ao virar de frente: nada desliza
  piscaI:[2.12,2.95],pisca:[1.1,3.4,6.5],
  KI:[{t:0,L:A('aceno',{p:[1.0,.55,1.15]}),R:A('baixo'),pel:[0,0,0],pelR:[0,0,0],sp:[0,0,0],hd:[0,6,-8],wind:[0,0,0],st:[.66,.08],sq:[1]},
      {t:1.5,L:A('aceno',{p:[1.05,.95,1.05]}),hd:[2,4,-14]},{t:1.85,hd:[0,0,6]},
      {t:2.10,L:A('corre2'),R:A('corre'),sp:[4,-22,0],hd:[0,-44,-4]},
      {t:2.70,L:A('cintura'),R:A('cintura'),sp:[0,0,0],hd:[0,8,0],pel:[0,-.05,0]},
      {t:2.80,...PONTA}],
  EXI:[[0,'feliz','feliz','riso'],[2.1,'padrao','padrao','riso'],[2.85,'padrao','padrao','riso',{look:[.5,.35]}],[3.3,'feliz','feliz','riso']],
  K:[{t:0,...PONTA},{t:.9,hd:[2,-6,5],sp:[-1,2,-2]},{t:1.7,L:A('aponta',{...PT,p:[1.10,.42,1.25]})},{t:1.95,L:A('aponta',PT)},
     {t:2.9,L:A('cintura'),R:A('cintura'),pel:[.10,-.02,0],pelR:[0,0,-4],sp:[-2,-4,4],hd:[2,-6,6]},
     {t:4.5,L:A('apresenta',{p:[1.35,.10,1.05],f:[.62,.72,.30]}),pel:[-.10,0,0],pelR:[0,0,4],sp:[-2,8,-3],hd:[-2,14,-6]},
     {t:6.2,...PONTA}],
  EX:[[0,'feliz','feliz','riso'],[1.6,'padrao','feliz','riso',{look:[.3,.2]}],[2.9,'padrao','padrao','sorriso'],[4.5,'padrao','padrao','riso',{look:[.5,.2]}],[6.4,'feliz','feliz','riso']],
  pose(q,t){const w=sst(1.5,1.62,t)*sst(2.10,1.98,t),o=Math.sin((t-1.5)*6.283*3.3);q.L.p[0]+=.20*o*w;q.L.f=V.norm([q.L.f[0]+.48*Math.sin((t-1.5)*6.283*3.3-.5)*w,q.L.f[1],q.L.f[2]])}},
 // CONECTAR: abre os bracos, junta as pessoas em volta dele
 conectar:{D:5,cam:{at:[0,5.75,0],vh:11.7,fov:.45,pitch:2},pisca:[1.2,4.0],
  K:[{t:0,L:A('acolhe',{p:[1.65,-.35,.95]}),R:A('acolhe',{p:[1.65,-.35,.95]}),pel:[.1,-.03,0],pelR:[0,0,-4],sp:[-6,4,3],hd:[-2,-5,-7],wind:[-14,0,-5]},
     {t:2.1,L:A('junta',{p:[-.30,-.35,1.55]}),R:A('junta2',{p:[-.50,-.35,1.5]}),pel:[0,-.12,.05],pelR:[3,0,0],sp:[7,0,0],hd:[8,0,3],wind:[4,0,6]},
     {t:3.5,L:A('acolhe',{p:[1.75,.0,.8]}),R:A('acolhe',{p:[1.75,.0,.8]}),pel:[-.08,.02,0],pelR:[0,0,4],sp:[-8,-3,-2],hd:[-6,4,6],wind:[-18,4,-5]}],
  EX:[[0,'feliz','feliz','riso'],[2.0,'padrao','padrao','sorriso',{look:[0,-.4]}],[3.45,'animado','animado','riso']],
  props(t,p,i,rg){const u=t%5,ab=1-sst(2.05,2.5,u)*sst(3.75,3.4,u),C=M4.pt(rg.torso,[0,1.0,1.9]);const N=6;for(let k=0;k<N;k++){const a=t*6.2832/5+k*6.2832/N,r=mix(.95,3.75,ab),e=[C[0]+Math.cos(a)*r,C[1]+.55+Math.sin(a)*r*mix(.75,.92,ab)+.0,mix(1.9,-.4,ab)+Math.sin(a*2)*.25*ab];
    const c=k%2?'#ff5a00':'#ffffff',s=mix(.30,.60,ab);p('disc',TR(e,[s,s,s],[0,0,0]),c,{gloss:.5,em:.75});i(k%2?'pessoa':'pessoaN',[e[0],e[1],e[2]+s*.1+.02],s*1.25,s*1.25,[0,0,0]);
    const b=a+6.2832/N,f=[C[0]+Math.cos(b)*r,C[1]+.55+Math.sin(b)*r*mix(.75,.92,ab),mix(1.9,-.4,ab)+Math.sin(b*2)*.25*ab];p('cyl',barra(e,f,.055),'#ffffff',{em:.7})}}},
 // CRIAR: monta uma pagina no ar
 criar:{D:6,cam:{at:[1.75,5.7,0],vh:11.4,fov:.45,pitch:2},pisca:[1.6,5.2],
  K:[{t:0,R:A('cintura'),L:A('orbe',{p:[1.3,-.15,1.3]}),pel:[-.1,0,0],pelR:[0,0,3],sp:[-2,12,-2],hd:[0,20,-5],wind:[-8,0,-3]},
     {t:.7,L:A('dedo',{p:[1.3,.7,1.15]}),sp:[-4,14,-4],hd:[-8,20,-4]},{t:1.4,L:A('dedo',{p:[1.45,.05,1.25]}),sp:[0,14,-2],hd:[0,20,-6]},{t:2.1,L:A('dedo',{p:[1.4,-.55,1.3]}),sp:[5,13,-1],hd:[8,18,-8]},
     {t:3.0,L:A('apresenta',{p:[1.15,-1.0,1.25]}),R:A('forca'),pel:[.1,.02,0],pelR:[0,0,-4],sp:[-6,4,4],hd:[-3,2,8],wind:[-14,3,-4]},
     {t:4.7,R:A('cintura'),L:A('apresenta',{p:[1.2,-.95,1.2]}),pel:[.05,0,0],sp:[-3,10,2],hd:[0,16,3]}],
  EX:[[0,'padrao','padrao','sorriso',{look:[.5,.1]}],[2.95,'feliz','feliz','riso'],[4.6,'padrao','feliz','riso',{look:[.4,.1]}]],
  props(t,p,i,rg){const u=t%6,o=sst(5.55,5.95,u),G=(a)=>pop(u,a,.45)*(1-o),X=4.75,Y=7.2+.12*Math.sin(t*6.2832/3),Z=.6,ry=-14+3*Math.sin(t*6.2832/6),M=TR([X,Y,Z],1.22,[0,ry,2]);const q=(n,x,y,z,w,h,g,c,e)=>{if(g>.01)p(n,M4.chain(M,TR([x,y,z],[w*g,h*g,.9])),c,{gloss:.35,em:e??.55})};
   const b=G(.1);if(b>.01){list_im(i,'pagina',M,0,0,.0,3.2*b,4.2*b)}
   const pc=(tex,a,x,y,w,h)=>{const g=G(a);if(g>.01)list_im(i,tex,M,x,y,.10+.25*(1-Math.min(1,g))+.06,w*g,h*g)};
   pc('p_topo',.85,0,1.05,2.8,1.35);pc('p_txt',1.5,-.72,-.42,1.36,1.2);pc('p_foto',1.65,.72,-.42,1.36,1.2);pc('p_botao',2.3,0,-1.52,2.3,.56)}},
 // CONVERTER: salta quando o contato chega
 converter:{D:5,cam:{at:[0,5.95,0],vh:12.4,fov:.45,pitch:1},pisca:[.5,4.4],
  J:[{a:1.5,b:2.25,h:1.35},{a:2.55,b:3.1,h:.6}],
  K:[{t:0,L:A('cintura'),R:A('aponta',{p:[.7,.35,1.7]}),pel:[.1,0,0],pelR:[0,0,-3],sp:[2,4,2],hd:[2,-4,6],wind:[-10,0,-4]},
     {t:1.12,L:A('forca',{p:[.7,-.6,.8]}),R:A('forca',{p:[.7,-.6,.8]}),pel:[0,-.45,0],pelR:[8,0,0],sp:[10,0,0],hd:[2,0,0],sq:[.92]},
     {t:1.45,L:A('forca'),R:A('soco'),pel:[0,.05,0],pelR:[0,0,0],sp:[-8,-6,6],hd:[-8,-6,6],sq:[1.03],aL:[.40,-2.95,-.35],aR:[.40,-1.6,1.05],wind:[-20,20,-10]},
     {t:2.3,L:A('forca'),R:A('forca'),pel:[0,-.2,0],sp:[4,0,0],hd:[2,0,-4],sq:[.96],aL:[.4,-2.7,.2],aR:[.4,-2.7,.2]},{t:2.55,L:A('soco'),pel:[0,0,0],sp:[-6,6,-6],hd:[-6,6,-6],sq:[1.02],wind:[-12,10,-6]},
     {t:3.2,L:A('acolhe',{p:[1.65,-.3,.9]}),R:A('joia'),pel:[-.1,-.02,0],pelR:[0,0,4],sp:[-3,-4,-3],hd:[2,-3,-8],sq:[1],wind:[-10,0,-4]}],
  EX:[[0,'padrao','padrao','sorriso'],[1.4,'animado','animado','riso'],[3.2,'feliz','padrao','riso'],[4.2,'feliz','feliz','riso']],
  props(t,p,i,rg){const u=t%5;const B=(tex,a,x,y,w,h,r)=>{const g=pop(u,a,.4)*(1-sst(4.55,4.9,u));if(g>.01)i(tex,[x*1.04+.08*Math.sin(t*6.2832/2.5+a),y+.12*Math.sin(t*6.2832/2.5+a*2),-.9],w*g*1.2,h*g*1.2,[0,0,r])};B('b1',.9,-3.55,8.9,3.0,1.25,6);B('b2',1.75,3.5,9.2,3.0,1.25,-5);B('b3',2.5,-3.75,6.6,2.6,1.25,-4)}},
 // JUNTO (passo 4): apresenta o simbolo, que fica acima e a direita dele
 junto:{D:6,cam:{at:[0,4.95,0],vh:10.8,fov:.45,pitch:1},pisca:[1.5,3.6,5.3],
  K:[{t:0,L:A('apresenta',{p:[1.35,.75,.95],f:[.60,.78,.20]}),R:A('cintura'),pel:[-.10,0,0],pelR:[0,0,4],sp:[-5,10,-4],hd:[-6,16,-8],wind:[-8,0,-3]},
     {t:2.2,L:A('cruzaA'),R:A('cruzaB'),pel:[.06,-.03,0],pelR:[0,0,-3],sp:[-5,-4,0],hd:[-3,4,6]},
     {t:4.0,L:A('joia'),R:A('cintura'),pel:[-.05,.02,0],pelR:[0,0,3],sp:[-2,6,-2],hd:[2,2,-8],wind:[-12,0,-5]},
     {t:5.2,L:A('apresenta',{p:[1.35,.75,.95],f:[.60,.78,.20]}),pel:[-.10,0,0],pelR:[0,0,4],sp:[-5,10,-4],hd:[-6,16,-8]}],
  EX:[[0,'feliz','feliz','riso'],[1.2,'padrao','padrao','riso',{look:[.5,.3]}],[2.2,'padrao','padrao','lado'],[4.0,'padrao','feliz','riso'],[5.2,'feliz','feliz','riso']]},
 // CTA: aponta para quem esta olhando
 cta:{D:6,cam:{at:[0,5.0,0],vh:11.0,fov:.55,pitch:0},pisca:[1.5,3.4,5.6],
  K:[{t:0,R:A('aponta',{f:[.2,.12,1]}),L:A('cintura'),pel:[.1,-.08,.1],pelR:[0,2,-3],sp:[6,8,2],hd:[4,-6,8],hsz:[1.2,1],wind:[-12,0,-8]},
     {t:.9,R:A('aponta',{p:[.6,-.1,1.55],f:[.2,.12,1]}),sp:[2,5,2]},{t:1.15,R:A('aponta',{f:[.2,.12,1]}),sp:[7,9,2]},
     {t:2.6,R:A('acolhe',{p:[1.5,-.35,1.1]}),L:A('acolhe',{p:[1.5,-.35,1.1]}),hsz:[1,1],pel:[-.1,0,0],pelR:[0,0,4],sp:[-5,-3,-3],hd:[-1,4,-8],wind:[-10,0,-4]},
     {t:4.2,L:A('joia'),R:A('cintura'),pel:[.08,-.02,0],pelR:[0,0,-3],sp:[2,-6,3],hd:[3,5,7]}],
  EX:[[0,'padrao','padrao','riso'],[2.55,'feliz','feliz','riso'],[4.2,'padrao','feliz','sorriso'],[5.2,'padrao','padrao','sorriso']]},
};
// ---------- SALTOS: um por destino. Agacha (0 a .18), voa (.18 a .92), pousa e assenta na pose em que o laco do destino comeca (1,5 s).
// Aqui ele fica no lugar: quem leva o corpo pela pagina e o Guia.tsx. A camera e a do laco de destino, entao a emenda casa.
const BRACOS={cima:{L:A('soco'),R:A('soco')},abre:{L:A('acolhe',{p:[1.75,.55,.5]}),R:A('acolhe',{p:[1.75,.55,.5]})},voo:{L:A('voo'),R:A('corre')}};
const encolhe={aL:[.42,-1.75,.85],aR:[.42,-1.85,.75],aLr:[8,20,0],aRr:[8,20,0]},solta={aL:[.45,-2.75,.35],aR:[.35,-2.2,-.75],aLr:[8,30,0],aRr:[8,55,0]};
const gira=(u,g)=>g*sst(.20,.80,u);
const SALTOS={hero:{fim:11.8,ar:[BRACOS.cima,solta],root:()=>({})},
 conectar:{ar:[BRACOS.cima,encolhe],root:u=>({tx:gira(u,360)})},
 criar:{ar:[BRACOS.abre,solta],root:u=>({yaw:gira(u,360)})},
 converter:{ar:[BRACOS.voo,solta],root:u=>({tx:34*sst(.16,.34,u)*sst(.86,.66,u),tz:-14*sst(.16,.34,u)*sst(.86,.66,u)})},
 junto:{ar:[BRACOS.cima,encolhe],root:u=>({tx:gira(u,-360)})},
 cta:{ar:[BRACOS.abre,solta],root:u=>({yaw:gira(u,-360)})}};
const INICIO={conectar:20,criar:120,converter:110,junto:20,cta:15};
for(const d in SALTOS){const q=SALTOS[d],b=CLIPES[d],fim=q.fim??b.D+INICIO[d]/FPS,t0=fim-1.5,[br,pn]=q.ar;
 CLIPES['salto-'+d]={...b,J:undefined,pose:undefined,passo:undefined,n0:Math.round(t0*FPS),S:{t0,vira:1.04,root:q.root,
  K:[{t:0,L:A('corre',{p:[.95,-1.2,-.7]}),R:A('corre',{p:[.95,-1.2,-.7]}),pel:[0,-.85,0],pelR:[10,0,0],sp:[20,0,0],hd:[-14,0,0],sq:[.90],wind:[0,0,0],st:[.70,.08],hsz:[1,1],tilt:[0,0,0],...pn},
     {t:.10,...br,pel:[0,.10,0],pelR:[0,0,0],sp:[-10,0,0],hd:[-10,0,0],sq:[1.10],wind:[-6,-26,0]},
     {t:.45,wind:[-8,34,0],sq:[1]},
     {t:.80,L:A('acolhe',{p:[1.6,-.2,.7]}),R:A('acolhe',{p:[1.6,-.2,.7]}),sp:[8,0,0],hd:[4,0,0],pel:[0,.02,0]},
     {t:.90,pel:[0,-1.0,.05],pelR:[12,0,0],sp:[20,0,0],hd:[-10,0,0],sq:[.84],wind:[0,26,0]}],
  EX:[[0,'padrao','padrao','reto'],[.12,'animado','animado','riso'],[.88,'padrao','padrao','sorriso']]}}}
// quadro de imagem preso a uma matriz (pagina do CRIAR)
let EXTRA=[];function list_im(_,tex,M,x,y,z,w,h){EXTRA.push(['quad',M4.chain(M,TR([x,y,z],[w/2,h/2,1])),{col:[0,0,0],em:1,mode:20,tex}])}
function texturas(){const az='#0a4dff',la='#ff5a00',nv='#03061c';
 for(const[n,c]of[['pessoa','#fff'],['pessoaN',nv]])TC(n,256,256,(x)=>{x.fillStyle=c;x.beginPath();x.arc(128,98,42,0,7);x.fill();x.beginPath();x.ellipse(128,214,78,62,0,Math.PI,0);x.fill()});
 TC('pagina',640,840,(x)=>{rr(x,8,8,624,824,44,nv);rr(x,16,16,608,808,38,'#ffffff');x.save();x.beginPath();x.roundRect(16,16,608,808,38);x.clip();x.fillStyle=nv;x.fillRect(16,16,608,66);x.restore();[la,az,'#fff'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(58+i*36,50,11,0,7);x.fill()});x.fillStyle='#e6ebfb';rr(x,48,112,544,240,20,'#e6ebfb');rr(x,48,380,262,230,20,'#e6ebfb');rr(x,330,380,262,230,20,'#e6ebfb');rr(x,96,650,448,104,52,'#e6ebfb')});
 TC('p_topo',560,270,(x)=>{rr(x,2,2,556,266,26,az);rr(x,36,60,300,40,12,'#fff');rr(x,36,120,220,40,12,'#fff');rr(x,36,190,150,34,17,la);x.fillStyle='#7fb0ff';x.beginPath();x.arc(440,135,78,0,7);x.fill()});
 TC('p_txt',272,240,(x)=>{rr(x,2,2,268,236,26,nv);[200,160,190,110].forEach((w,i)=>rr(x,30,40+i*44,w,20,10,i?'#8fa6d8':'#fff'))});
 TC('p_foto',272,240,(x)=>{rr(x,2,2,268,236,26,la);x.fillStyle='#ffc08f';x.beginPath();x.moveTo(20,200);x.lineTo(100,90);x.lineTo(160,160);x.lineTo(200,120);x.lineTo(252,200);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(200,66,24,0,7);x.fill()});
 TC('p_botao',460,112,(x)=>{rr(x,2,2,456,108,54,la);tx(x,'Fale com a gente',230,58,'800 44px Inter','#fff')});
 const bal=(n,c,s,f)=>TC(n,600,250,(x)=>{rr(x,6,6,588,196,60,c);x.beginPath();if(f){x.moveTo(110,190);x.lineTo(90,246);x.lineTo(190,196)}else{x.moveTo(490,190);x.lineTo(510,246);x.lineTo(410,196)}x.fillStyle=c;x.fill();tx(x,s,300,106,'800 '+(s.length>11?58:68)+'px Inter',c=='#ffffff'?nv:'#fff')});
 bal('b1','#ffffff','Quanto custa?',0);bal('b2',az,'Tem horário?',1);bal('b3',nv,'Quero!',0)}
let CAMF;
let CROP=[0,0,1,1];
// S = lado da caixa quadrada da camera, em pixels; recorte = [x0,y0,x1,y1] em fracoes dessa caixa
async function abreClipe(n,S,ss,recorte){CROP=recorte||CROP;const W=Math.round((CROP[2]-CROP[0])*S),Hh=Math.round((CROP[3]-CROP[1])*S);await boot(W,Hh,ss);if(window.INITERR)return window.INITERR;const c=CLIPES[n];TL={fim:1e9,linhas:[]};CENA={CAM:[{t:0,cut:1,...c.cam}],root:R0,props(){},...c};malhas();texturas();initSim();if(CENA.E||CENA.S)advance(CENA.n0);else advance(Math.round(CENA.D*FPS)-1);NF=Math.round(CENA.D*FPS);return null}
function quadro(k,tipo){const n=CENA.E||CENA.S?k+CENA.n0:k+NF;advance(n);const t=n/FPS,c=CENA.cam,d=c.vh/2/Math.tan(c.fov/2),Pi=(c.pitch||0)*D2R;const at=[c.at[0]+SM.r.x,c.at[1],c.at[2]],eye=[at[0],at[1]+Math.sin(Pi)*d,Math.cos(Pi)*d];const rg=SM.rg,[v,ix]=clothMesh();GLR.cloth(v,ix);EXTRA=[];const list=[...rg.list];CENA.props(t,(...a)=>list.push(pr(...a)),(...a)=>list.push(im(...a)),rg);list.push(...EXTRA);
 GLR.render({list,face:SM.face,time:t,ringA:0,pulse:0,env:{bloom:CENA.bl??.12,hl:.3},blobs:[[0,0,1,0],[0,0,1,0],[0,0,1,0],[0,0,1,0]]},{fov:c.fov,eye,at,roll:0,crop:CROP,lw:CENA.lw||1.4},{back:fxB,front:fxF});return CV.toDataURL('image/png')}

// SOCO (entrada nova, 1,7 s): ja em guarda no lugar, arma o braco, soca a logo que chega em 0,72 s e assenta no inicio do laco.
CLIPES.soco={...CLIPES.hero,E:undefined,n0:Math.round(6.3*FPS),pose:undefined,passo:undefined,piscaI:undefined,S:{t0:6.3,vira:1.75,root:()=>({air:0}),
 K:[{t:0,L:A('forca',{p:[.75,-.35,1.15]}),R:A('forca',{p:[.75,-.35,1.15]}),pel:[0,-.35,0],pelR:[6,0,0],sp:[9,0,0],hd:[2,0,0],sq:[.95],hsz:[1,1],wind:[0,0,0],st:[.82,.22],tilt:[0,0,0]},
    {t:.34,R:A('soco',{p:[1.35,-.2,-.35]}),L:A('forca',{p:[.6,-.1,1.4]}),pel:[0,-.55,-.2],pelR:[8,-24,0],sp:[4,-34,6],hd:[4,26,-4],sq:[.90],wind:[-10,8,-6]},
    {t:.60,R:A('soco',{p:[.72,-.22,2.4]}),L:A('forca',{p:[1.0,-.9,.2]}),pel:[.05,-.25,.35],pelR:[-3,4,0],sp:[9,7,-3],hd:[-2,-6,4],sq:[1.08],hsz:[2.25,1],wind:[-6,-28,8]},
    {t:1.02,R:A('forca',{p:[.75,-.2,1.3]}),L:A('cintura'),pel:[-.04,0,0],pelR:[0,0,2],sp:[-4,4,-2],hd:[0,8,-4],sq:[1],hsz:[1,1],st:[.66,.08],wind:[-10,0,-4]},
    {t:1.20,...PONTA}],
 EX:[[0,'padrao','padrao','reto'],[.5,'animado','animado','riso'],[1.15,'feliz','feliz','riso']]}};
