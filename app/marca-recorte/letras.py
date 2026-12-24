"""Contorno vetorial do '3C' oficial: linha de meia-luz da imagem (subpixel) -> cantos + curvas de Bezier (algoritmo de Schneider)."""
import numpy as np, json
from PIL import Image
from scipy import ndimage as nd
from skimage import measure
im=Image.open('/mnt/user-data/uploads/5cdd2b6f-image.jpg').convert('RGB'); L=np.asarray(im).astype(float).min(2)  # so o branco tem o canal minimo alto: as fitas somem
R=np.zeros_like(L); R[470:775,395:865]=L[470:775,395:865]
E=3; Z=nd.zoom(R[470:775,395:865],E,order=3); Z=nd.gaussian_filter(Z,1.0)
C=[c[:,::-1]/E*np.array([(470-1/E)/(470-1/E),1])+[395,470] for c in measure.find_contours(Z,125) if len(c)>150]
# find_contours usa indice do pixel ampliado: posicao original = idx*(n-1)/(n*E-1)
C=[]
for c in measure.find_contours(Z,125):
    if len(c)<150: continue
    y=c[:,0]*(305-1)/(305*E-1)+470; x=c[:,1]*(470-1)/(470*E-1)+395; C.append(np.c_[x,y])
def q(b,t): t=np.asarray(t)[:,None]; return (1-t)**3*b[0]+3*(1-t)**2*t*b[1]+3*(1-t)*t*t*b[2]+t**3*b[3]
def gera(P,u,t1,t2):
    A=np.stack([t1*(3*u*(1-u)**2)[:,None],t2*(3*u*u*(1-u))[:,None]],1); b0,b3=P[0],P[-1]
    tmp=P-(((1-u)**3+3*u*(1-u)**2)[:,None]*b0+(u**3+3*u*u*(1-u))[:,None]*b3)
    c00=(A[:,0]**2).sum();c01=(A[:,0]*A[:,1]).sum();c11=(A[:,1]**2).sum();x0=(A[:,0]*tmp).sum();x1=(A[:,1]*tmp).sum();det=c00*c11-c01*c01
    d=np.hypot(*(b3-b0)); a1=a2=d/3
    if abs(det)>1e-9:
        a1=(x0*c11-x1*c01)/det;a2=(c00*x1-c01*x0)/det
        if a1<1e-3*d or a2<1e-3*d: a1=a2=d/3
    return np.array([b0,b0+t1*a1,b3+t2*a2,b3])
def ajusta(P,t1,t2,err,out):
    if len(P)<5:
        d=np.hypot(*(P[-1]-P[0]))/3; out.append(np.array([P[0],P[0]+t1*d,P[-1]+t2*d,P[-1]]));return
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; u=d/d[-1]
    for _ in range(12):
        b=gera(P,u,t1,t2); D=q(b,u)-P; e=(D**2).sum(1); k=int(np.argmax(e))
        if e[k]<err*err: out.append(b);return
        d1=3*((1-u)**2)[:,None]*(b[1]-b[0])+6*((1-u)*u)[:,None]*(b[2]-b[1])+3*(u*u)[:,None]*(b[3]-b[2]); d2=6*(1-u)[:,None]*(b[2]-2*b[1]+b[0])+6*u[:,None]*(b[3]-2*b[2]+b[1])
        n=(D*d1).sum(1); de=(d1**2).sum(1)+(D*d2).sum(1); u=np.clip(u-np.where(abs(de)>1e-9,n/de,0),0,1)
    k=min(max(k,2),len(P)-3); w=min(6,k,len(P)-1-k); tc=P[k-w]-P[k+w]; tc/=np.hypot(*tc)
    ajusta(P[:k+1],t1,tc,err,out); ajusta(P[k:],-tc,t2,err,out)
def tang(P,w=8): w=min(w,len(P)-1); t=P[w]-P[0]; return t/np.hypot(*t)
s='';tot=0
for c in C:
    c=c[:-1]; d=np.r_[0,np.cumsum(np.hypot(*np.diff(np.vstack([c,c[:1]]),axis=0).T))]; N=int(d[-1]/.5); u=np.linspace(0,d[-1],N,endpoint=False); cc=np.vstack([c,c[:1]])
    P=np.c_[np.interp(u,d,cc[:,0]),np.interp(u,d,cc[:,1])]; w=9
    v1=P-np.roll(P,w,0); v2=np.roll(P,-w,0)-P; an=np.degrees(np.abs(np.arctan2(v1[:,0]*v2[:,1]-v1[:,1]*v2[:,0],(v1*v2).sum(1))))
    cant=[i for i in range(N) if an[i]>38 and an[i]==max(an[(i+j)%N] for j in range(-14,15))]
    # canto real = cruzamento das retas dos dois lados (a imagem arredonda ~1px)
    print('contorno',N,'cantos',len(cant),[tuple(P[i].round(1)) for i in cant])
    if not cant: cant=[0]
    P=np.roll(P,-cant[0],0); cant=[k-cant[0] for k in cant]+[N]; P=np.vstack([P,P[:1]])
    tr=[P[a+(4 if len(cant)>2 else 0):b+1-(4 if len(cant)>2 else 0)] for a,b in zip(cant[:-1],cant[1:])]
    vert=[]
    if len(tr)>1:
        for i in range(len(tr)):
            a=tr[i-1];b=tr[i]; pa=a[-1];da=a[-1]-a[-9];pb=b[0];db=b[8]-b[0]; M=np.array([da,-db]).T
            t=np.linalg.solve(M,pb-pa) if abs(np.linalg.det(M))>1e-6 else [0,0]; x=pa+da*t[0]; vert.append(x if np.hypot(*(x-(pa+pb)/2))<5 else (pa+pb)/2)
    segs=[]
    for i,t in enumerate(tr):
        if vert: t=np.vstack([vert[i],t,vert[(i+1)%len(tr)]])
        o=[]; ajusta(t,tang(t),tang(t[::-1]),.32,o); segs+=o
    s+=f'M{segs[0][0][0]:.2f} {segs[0][0][1]:.2f}'+''.join('C'+' '.join(f'{p[0]:.2f} {p[1]:.2f}' for p in b[1:]) for b in segs)+'Z'; tot+=len(segs)
J=json.load(open('contornos.json')); J['tresc']=s; json.dump(J,open('contornos.json','w')); print('curvas',tot,'texto',len(s))
