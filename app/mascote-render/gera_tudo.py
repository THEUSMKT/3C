"""Gera imagens paradas (primeiro quadro do laco) e todos os videos do site."""
import sys,os,time,concurrent.futures as cf
from codifica import *
D=os.environ.get('DESTINO','/home/claude/3c/app/public/mascote'); os.makedirs(D,exist_ok=True)
def poster(n,tam):
    W,H=dims(n,tam); f=next(quadros(n,W,H,1)); a=f[...,3:]; c=np.where(a>1,f[...,:3]*255/np.maximum(a,1),0); q=np.dstack([c,a]).clip(0,255)
    s=BASE.get(n,PADRAO)[tam]; o=f'{D}/{n}-{s}.webp'; Image.fromarray(np.rint(q).astype(np.uint8),'RGBA').save(o,quality=82,method=6,alpha_quality=92); return os.path.basename(o),(W,H),os.path.getsize(o)
def video(n,tam,codec,crf):
    s=BASE.get(n,PADRAO)[tam]; o=f'{D}/{n}-{s}'+('.av1' if codec=='av1' else '')+'.mp4'; t=time.time(); r=codifica(n,tam,codec,crf,o); print(os.path.basename(o),r,'%.0f kbps'%(r[3]*8/r[2]*30/1000),'%.0fs'%(time.time()-t),flush=True)
if __name__=='__main__':
    q=sys.argv[1]; N=['entrada','hero','conectar','criar','converter','junto','cta']+['salto-'+d for d in('hero','conectar','criar','converter','junto','cta')]
    if q=='posters':
        for n in N:
            for t in 'pmg': print(*poster(n,t),flush=True)
    else:  # ex.: h264:m:27
        codec,tam,crf=q.split(':')
        for n in sys.argv[2:] or N: video(n,tam,codec,float(crf))
