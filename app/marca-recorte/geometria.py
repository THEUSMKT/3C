"""Dados do simbolo para a animacao: contornos (coordenadas do arquivo oficial) + linha central de cada fita por angulo."""
import json, numpy as np, re
from scipy.interpolate import interp1d
J=json.load(open('contornos.json')); C=np.array([608.,604.])
def pts(d,n=24):
    v=[float(x) for x in re.findall(r'-?\d+\.?\d*',d.replace('Z',''))]; P=np.array(v).reshape(-1,2); o=[]; p=P[0]
    for i in range(1,len(P),3):
        a,b,c=P[i:i+3]; t=np.linspace(0,1,n)[:,None]; o.append((1-t)**3*p+3*(1-t)**2*t*a+3*(1-t)*t*t*b+t**3*c); p=c
    return np.vstack(o)
R=[]
for i,(l1,l2) in enumerate(J['lados']):
    A=[pts(l) for l in (l1,l2)]; pol=[]
    for q in A:
        d=q-C; an=np.unwrap(np.arctan2(d[:,1],d[:,0])); r=np.hypot(*d.T)
        pol.append((an,r))
    # sentido horario (angulo crescente na tela); ponta laranja = inicio
    for k in range(2):
        an,r=pol[k]
        if an[-1]<an[0]: an,r=an[::-1],r[::-1]
        pol[k]=(an,r)
    base=pol[0][0][0]
    f=[]
    for an,r in pol:
        an=an+2*np.pi*round((base-an[0])/(2*np.pi)); o=np.argsort(an,kind='stable'); f.append((an[o],r[o]))
    ini=max(f[0][0][0],f[1][0][0]); fim=min(f[0][0][-1],f[1][0][-1]); t=np.linspace(ini,fim,25)
    rr=[np.interp(t,a,r) for a,r in f]; meio=(rr[0]+rr[1])/2; esp=abs(rr[0]-rr[1])/2
    R.append(dict(ini=float(np.degrees(ini)),fim=float(np.degrees(fim)),raio=[round(float(x),1) for x in meio],meia=[round(float(x),1) for x in esp])); print(i,'inicio %.1f fim %.1f graus'%(R[-1]['ini'],R[-1]['fim']),R[-1]['raio'][::6],R[-1]['meia'][::6])
json.dump(R,open('fitas.json','w'))
