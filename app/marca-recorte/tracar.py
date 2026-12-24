"""Transforma o simbolo OFICIAL (arquivo da marca, 1254x1254) em recortes vetoriais: 3 fitas + 3C.
Nada e' redesenhado: os contornos sao medidos na borda da propria imagem (subpixel) e o recheio continua sendo o da imagem."""
import numpy as np, json
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.interpolate import splprep, splev
from skimage import measure
SRC='/mnt/user-data/uploads/5cdd2b6f-image.jpg'
im=Image.open(SRC).convert('RGB'); a=np.asarray(im).astype(np.float64); m=a.max(2); H,W=m.shape
FITAS=[[(425,435),(470,385),(540,318),(650,312),(740,342),(812,398),(858,452),(880,520),(886,570),(878,618)],
       [(911,565),(926,610),(938,680),(915,770),(862,828),(780,868),(700,905),(620,892),(560,868),(498,834)],
       [(500,431),(450,455),(395,492),(350,552),(315,640),(315,720),(350,800),(400,850),(470,888),(535,904)]]
PONTAS=[((406.7,453.3),(872.3,640.0)),((904.5,540.5),(472.5,815.7)),((520.9,425.9),(555.7,908.0))]
mk=Image.new('L',(W,H),0); D=ImageDraw.Draw(mk)
for i,f in enumerate(FITAS): D.line(f,fill=2+i,width=2)
mk=np.asarray(mk).astype(np.int16).copy(); seeds=mk>0; far=nd.distance_transform_edt(~seeds)
mk[far>95]=1; mk[(m<24)&(far>12)]=1
g=np.zeros_like(m)
for c in range(3):
    s=nd.gaussian_filter(a[...,c],.7); g=np.maximum(g,np.hypot(nd.sobel(s,0),nd.sobel(s,1)))
lab=nd.watershed_ift(np.clip(g/g.max()*4*255,0,255).astype(np.uint8),mk,structure=np.ones((3,3)))
def perfil(p,n,t):  # luz ao longo da normal
    q=p[None]+t[:,None]*n[None]; return nd.map_coordinates(m,[q[:,1],q[:,0]],order=3,mode='nearest')
def bez(P,T):  # Hermite -> Bezier
    s=f'M{P[0][0]:.2f} {P[0][1]:.2f}'
    for i in range(len(P)-1):
        c1=P[i]+T[i]/3; c2=P[i+1]-T[i+1]/3; s+=f'C{c1[0]:.2f} {c1[1]:.2f} {c2[0]:.2f} {c2[1]:.2f} {P[i+1][0]:.2f} {P[i+1][1]:.2f}'
    return s
saida={'fitas':[],'lados':[]}
for i in range(3):
    M=nd.binary_opening(lab==2+i,iterations=1)|(lab==2+i)&nd.binary_dilation(mk==2+i,iterations=1)
    l,n=nd.label(M); M=l==(np.argmax(nd.sum(M,l,range(1,n+1)))+1)
    C=max(measure.find_contours(nd.gaussian_filter(M.astype(float),1.0),.5),key=len)[:,::-1]  # x,y
    A,B=[np.array(p) for p in PONTAS[i]]
    ia=np.argmin(((C-A)**2).sum(1)); C=np.roll(C[:-1],-ia,0); ib=np.argmin(((C-B)**2).sum(1))
    lados=[C[:ib+1],np.vstack([C[ib:],C[:1]])[::-1]]; cam=[]
    for L in lados:
        if i==1 and np.median(np.hypot(*(L-np.array([608,604])).T))==min(np.median(np.hypot(*(q-np.array([608,604])).T)) for q in lados):   # lado de dentro: pontas finas marcadas a mao, depois refinadas na borda
            ga=np.array([(904.5,540.5),(906,549),(908.5,560),(910.5,570),(912.2,580),(913.4,590),(914,600),(914.1,610),(913.7,620),(912.5,630),(910.5,640),(907.7,650),(904.4,660),(900.3,670)],float)
            gb=np.array([(600,870.6),(590,871),(580,870.8),(570,869.7),(560,867.7),(550,865.2),(540,861.7),(530,857.5),(520,852.3),(510,846.5),(500,839.8),(490,831.5),(480,823.5),(472.5,815.7)],float)
            mid=L[(L[:,1]>674)&(L[:,0]>606)]; L=np.vstack([ga,mid,gb]); print('fita 1 dentro: guia aplicada',len(mid))
        d=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))]; tot=d[-1]
        N=int(tot/3); u=np.linspace(0,tot,N); Q=np.c_[np.interp(u,d,L[:,0]),np.interp(u,d,L[:,1])]
        Q=np.c_[nd.gaussian_filter1d(Q[:,0],2.5,mode='nearest'),nd.gaussian_filter1d(Q[:,1],2.5,mode='nearest')]
        ca,cb=[np.array(z) for z in PONTAS[i]]; meio=np.array(FITAS[i],float)
        xs=np.vstack([ca,meio,cb]); dd=np.r_[0,np.cumsum(np.hypot(*np.diff(xs,axis=0).T))]; uu_=np.linspace(0,dd[-1],400); cen=np.c_[np.interp(uu_,dd,xs[:,0]),np.interp(uu_,dd,xs[:,1])]
        ref=[]
        for k in range(3,N-3):
            tg=Q[k+2]-Q[k-2]; tg/=np.hypot(*tg); nn=np.array([-tg[1],tg[0]])
            j=np.argmin(((cen-Q[k])**2).sum(1)); 
            if np.dot(cen[j]-Q[k],nn)<0: nn=-nn          # nn aponta para dentro da fita
            t=np.arange(-6,6.01,.1); pr=perfil(Q[k],nn,t); gr=np.gradient(pr,t)
            dp=min(np.hypot(*(Q[k]-A)),np.hypot(*(Q[k]-B))); w=np.exp(-(t/np.clip(dp/22,.7,3.2))**2); b=np.argmax(gr*w)
            if gr[b]<8: continue
            ref.append(Q[k]+nn*t[b])
        ref=np.array(ref)
        # tira pontos fora da curva e ajusta uma curva suave presa nas pontas
        for _ in range(3):
            P=np.vstack([A,ref,B]); w=np.ones(len(P)); w[0]=w[-1]=40
            tck,uu=splprep(P.T,w=w,s=len(P)*.10,k=3); S=np.array(splev(uu,tck)).T
            e=np.hypot(*(S-P).T); ok=(e<1.2); ok[0]=ok[-1]=True
            if ok.all(): break
            ref=P[ok][1:-1]
        K=11; uk=np.linspace(0,1,K); pk=np.array(splev(uk,tck)).T; dk=np.array(splev(uk,tck,der=1)).T/(K-1)
        pk[0]=A; pk[-1]=B; cam.append((pk,dk)); print('fita',i,'pontos',len(ref),'erro medio %.2f px max %.2f'%(e[ok].mean(),e[ok].max()))
    (p1,d1),(p2,d2)=cam
    ida=bez(p1,d1); volta=bez(p2[::-1],-d2[::-1]); saida['fitas'].append(ida+volta[volta.index('C'):]+'Z'); saida['lados'].append([ida,bez(p2,d2)])
J=json.load(open('/home/claude/work/v2/logo/contornos.json')); saida['tresc']=J.get('tresc','')
json.dump(saida,open('/home/claude/work/v2/logo/contornos.json','w')); print([len(x) for x in saida['fitas']])
