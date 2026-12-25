import cv2,numpy as np
d=np.load('acc.npz');acc,wt=d['acc'],d['wt']
def tira(i): return (acc[i]/np.maximum(wt[i],1e-30)[...,None]).clip(0,255).astype(np.uint8),wt[i]
T={i:tira(i) for i in range(1,6)}
r0={i:np.where((T[i][1]>0).any(1))[0][0] for i in T}
def y(i,th): return r0[i]+int(th/.3)      # altura lida na miniatura -> linha da tira
# (coluna, topo aproximado) de cada pagina
FONTES={'clinica':[(3,y(3,637)),(2,y(2,501))],'pizza':[(4,y(4,152)),(2,y(2,1257)),(1,y(1,240)),(5,y(5,222))],'academia':[(3,y(3,1391)),(4,y(4,950))],'casa':[(3,y(3,627)-3300),(4,y(4,143)-3300),(1,y(1,1038))]}
ALT={'clinica':2520,'pizza':2700,'academia':3300,'casa':3300}
np.set_printoptions(suppress=True)
W=710
def corta(i,t,h):
    im,w=T[i];o=np.zeros((h,W,3),np.uint8);q=np.zeros((h,W),np.float32);a=max(t,0);b=min(t+h,len(im));o[a-t:b-t]=im[a:b,:W];q[a-t:b-t]=w[a:b,:W];return o,q
sift=cv2.SIFT_create(9000)
def casar(a,ma,b,mb,modelo='T',th=2.5):
    ka,da=sift.detectAndCompute(cv2.cvtColor(a,6),ma);kb,db=sift.detectAndCompute(cv2.cvtColor(b,6),mb)
    if da is None or db is None or len(kb)<2 or len(ka)<2: return None,0
    m=[x[0] for x in cv2.BFMatcher().knnMatch(da,db,k=2) if x[0].distance<.65*x[1].distance]
    if len(m)<12: return None,0
    P=np.float32([ka[x.queryIdx].pt for x in m]);Q=np.float32([kb[x.trainIdx].pt for x in m])
    H,k=cv2.findHomography(P,Q,cv2.RANSAC,th);return H,(0 if k is None else int(k.sum()))

def ncc(o,w,C,Q,ys,x0=0):
    """melhor deslocamento vertical de o sobre C (translacao pura), com ajuste fino de +-3 px em x"""
    G=lambda i:cv2.GaussianBlur(cv2.cvtColor(i,6).astype(np.float32),(0,0),1.2)
    g,c=G(o),G(C);best=(-9,0,0)
    def nota(dy,dx):
        M=np.float32([[1,0,dx],[0,1,dy]]);a=cv2.warpAffine(g,M,(W,len(C)));v=(cv2.erode((cv2.warpAffine((w>0).astype(np.uint8),M,(W,len(C)))*(Q>0)).astype(np.uint8),np.ones((9,9)))>0);v[:, -25:]=0;v[:,:12]=0
        if v.sum()<9000: return -9
        p,q=a[v]-a[v].mean(),c[v]-c[v].mean();return float((p*q).sum()/np.sqrt((p*p).sum()*(q*q).sum()+1e-9))
    for dy in ys: best=max(best,(nota(dy,0),dy,0))
    y=best[1]
    for dy in range(y-5,y+6):
        for dx in range(-5,6): best=max(best,(nota(dy,dx),dy,dx))
    return best
def soma(A,Q,o,w,dy,dx,k=1):
    M=np.float32([[1,0,dx],[0,1,dy]]);h=len(A);ww=cv2.warpAffine(w,M,(W,h),flags=cv2.INTER_NEAREST)*k;ww*=cv2.erode((ww>0).astype(np.uint8),np.ones((5,5)));A+=cv2.warpAffine(o,M,(W,h),flags=cv2.INTER_NEAREST)*ww[...,None];Q+=ww
def med(A,Q): return (A/np.maximum(Q,1e-38)[...,None]).clip(0,255).astype(np.uint8)
def base(n):
    o,q=corta(*FONTES[n][0],ALT[n]);A=o.astype(np.float32)*q[...,None];return A,q.copy()
pag={}
for n in('clinica','pizza'):
    A,Q=base(n)
    for i,t in FONTES[n][1:]:
        o,w=corta(i,t,ALT[n]);b=ncc(o,w,med(A,Q),Q,range(-12,13,2));print(n,i,b)
        if b[0]>.8: soma(A,Q,o,w,b[1],b[2],.3)
    pag[n]=(A,Q)
A,Q=base('casa');o,w=corta(4,y(4,143)-3300,3300);b=ncc(o,w,med(A,Q),Q,range(-140,141,2));print('casa 4',b);soma(A,Q,o,w,b[1],b[2],.3)
im=cv2.imread('f001.png');mk=np.full(im.shape[:2],255,np.uint8);mk[:4]=mk[-4:]=0;mk[:,:4]=mk[:,-4:]=0
H,k=casar(im,mk,med(A,Q),((Q>0)*255).astype(np.uint8),th=1.5);print('quadro 1 casa',k)
def quadro(H,h):
    m=cv2.warpPerspective(mk.astype(np.float32)/255,H,(W,h));o=cv2.warpPerspective(im,H,(W,h),flags=cv2.INTER_LANCZOS4)
    Hi=np.linalg.inv(H);X_,Y_=np.meshgrid(np.arange(W),np.arange(h));den=Hi[2,0]*X_+Hi[2,1]*Y_+Hi[2,2];return o,((m>.99)&(den>0)).astype(np.float32)
o,w=quadro(H,3300);soma(A,Q,o,w,0,0,1e-9)
o,w=corta(1,y(1,1038),1100);w2=np.zeros((3300,W),np.float32);o2=np.zeros((3300,W,3),np.uint8);w2[:len(w)]=w;o2[:len(o)]=o
b=ncc(o2,w2,med(A,Q),Q,range(1040,1140,2));print('casa 1',b);soma(A,Q,o2,w2,b[1],b[2],.3);pag['casa']=(A,Q)
A,Q=base('academia');o,w=corta(4,y(4,950),3300);b=ncc(o,w,med(A,Q),Q,range(-12,13,2));print('academia 4',b);soma(A,Q,o,w,b[1],b[2],.3)
o,w=quadro(np.array([[1,0,-721],[0,1,0],[0,0,1.]])@H,3300);b=ncc(o,w,med(A,Q),Q,range(-1500,2000,2));print('academia quadro 1',b);w[:930-b[1],540:]=0;soma(A,Q,o,w,b[1],b[2],1e-9)
o,w=corta(2,r0[2],3300);w[int(985/.6):]=0;b=ncc(o,w,med(A,Q),Q,range(500,1000,2));print('academia 2',b);soma(A,Q,o,w,b[1],b[2],.3)
pag['academia']=(A,Q)
v=[]
for n,(A,Q) in pag.items():
    o=med(A,Q);o[Q<=0]=(255,0,255);cv2.imwrite(f'pag_{n}.png',o);v.append(cv2.resize(np.pad(o,((0,3300-len(o)),(0,20),(0,0))),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
cv2.imwrite('pags.png',np.hstack(v))

def enche(o,m):
    a=(~m).astype(np.float32)[...,None];nv=[(o.astype(np.float32)*a,a)]
    while min(nv[-1][0].shape[:2])>3:
        c,w=nv[-1];z=((c.shape[1]+1)//2,(c.shape[0]+1)//2);nv.append((cv2.resize(c,z,interpolation=3),cv2.resize(w,z,interpolation=3).reshape(z[1],z[0],1)))
    r=nv[-1][0]/np.maximum(nv[-1][1],1e-4)
    for c,w in nv[-2::-1]: r=c+cv2.resize(r,(c.shape[1],c.shape[0])).reshape(c.shape)*(1-np.clip(w,0,1))
    return r.clip(0,255).astype(np.uint8)
from PIL import Image
import os
D='/home/claude/3c/app/public/sites/';os.makedirs(D,exist_ok=True);v=[]
CORTE={'clinica':[(6,2486)],'pizza':[(10,2630)],'casa':[(1583,3290)],'academia':[(12,1700),(2040,2380)]}
for n,(A,Q) in pag.items():
    o=med(A,Q);m=cv2.dilate((Q<=0).astype(np.uint8),np.ones((3,3)))>0;p=np.vstack([o[a:b,16:696] for a,b in CORTE[n]]);k=np.vstack([m[a:b,16:696] for a,b in CORTE[n]]);p=enche(p,k)
    if n=='academia':
        a=cv2.GaussianBlur(cv2.dilate(k.astype(np.float32),np.ones((9,9))),(0,0),3)[...,None];p=(p*(1-a)+np.array([13,12,11.])*a).astype(np.uint8)
        nv=np.zeros(p.shape[:2],np.float32);z=p[600:940,560:].astype(int);nv[600:940,560:]=((z[...,0]>z[...,2]+14)&(z.max(2)<70));nv=cv2.GaussianBlur(cv2.dilate(nv,np.ones((7,7))),(0,0),3)[...,None];p=(p*(1-nv)+np.array([13,12,11.])*nv).astype(np.uint8)
    if n=='casa':
        q=p.astype(int);cl=(q.min(2)>150)&(q.max(2)-q.min(2)<26);rg=np.zeros_like(cl)
        for a,b,c,d in((0,184,0,680),(376,466,0,680),(184,376,0,34),(184,376,640,680),(872,1180,0,380),(872,1180,632,680),(872,925,380,632),(1130,1270,0,680),(1270,1530,0,34),(1270,1530,642,680),(1514,1622,0,680)): rg[a:b,c:d]=1
        p[cl&rg]=(231,237,242)
    im=Image.fromarray(p[...,::-1]);im.save(D+n+'.webp',quality=80,method=6);print(n,im.size,os.path.getsize(D+n+'.webp'));v.append(np.pad(p,((0,2700-len(p)),(0,20),(0,0))))
cv2.imwrite('finais.png',cv2.resize(np.hstack(v),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
