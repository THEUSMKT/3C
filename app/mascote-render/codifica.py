"""codifica.py: mestre sem perda -> clipes do site.
Cada quadro vira dois blocos lado a lado: COR (com a cor da borda estendida para fora, sem contorno preto) | TRANSPARENCIA.
uso: python3 codifica.py clipe tamanho [codec] [crf] [saida] [nquadros]"""
import sys,os,subprocess,json,numpy as np,cv2
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from grava import CLIPES
cv2.setNumThreads(1)
M=os.environ.get('MESTRES','/home/claude/work/v2/render/mestres'); CALHA=16
INICIO={'soco':0,'entrada':0,'hero':0,'conectar':20,'criar':120,'converter':110,'junto':20,'cta':15}   # quadro de inicio do laco (pose calma)
# lado da caixa da camera (px) em cada tamanho: p = celular simples, m = celular 3x e monitor comum, g = tela retina grande
BASE={k:dict(p=800,m=1200,g=1600) for k in('soco','entrada','hero','salto-hero')}; PADRAO=dict(p=825,m=1200,g=1575)
def dims(n,tam):
    S,cr=CLIPES[n];s=BASE.get(n,PADRAO)[tam]; f=lambda v:int(round(v*s/2)*2); return f(cr[2]-cr[0]),f(cr[3]-cr[1])
def quadros(n,W,H,maxq=None):
    S,cr=CLIPES[n];w0=round((cr[2]-cr[0])*S);h0=round((cr[3]-cr[1])*S)
    def le(ini,fim):
        p=subprocess.Popen(['ffmpeg','-v','error','-i',f'{M}/{n}.mkv','-vf',f'trim=start_frame={ini}'+(f':end_frame={fim}' if fim else ''),'-f','rawvideo','-pix_fmt','rgba','-'],stdout=subprocess.PIPE)
        while True:
            b=p.stdout.read(w0*h0*4)
            if len(b)<w0*h0*4: break
            yield np.frombuffer(b,np.uint8).reshape(h0,w0,4)
        p.wait()
    k=0
    for faixa in (((INICIO.get(n,0),None),(0,INICIO.get(n,0))) if INICIO.get(n,0) else ((0,None),)):
        for q in le(*faixa):
            if maxq and k>=maxq: return
            k+=1; yield reduz(q,W,H)
def reduz(q,W,H):
    f=q.astype(np.float32); al=f[...,3:]/255; f[...,:3]*=al                       # premultiplica antes de reduzir
    if (q.shape[1],q.shape[0])!=(W,H):
        f=np.dstack([np.asarray(Image.fromarray(f[...,c]).resize((W,H),Image.LANCZOS)) for c in range(4)])
    return f
def estende(f):
    """preenche fora da silhueta com a cor da borda (piramide empurra-puxa): sem contorno preto e menos bits"""
    a=np.clip(f[...,3:]/255,0,1); a=np.where(a>.35,a,0); cor=np.where(a>0,f[...,:3]/np.maximum(np.clip(f[...,3:]/255,1e-3,1),1e-3),0)
    nivel=[(cor*a,a)]
    while min(nivel[-1][0].shape[:2])>4:
        c,w=nivel[-1]; s=(max(1,(c.shape[1]+1)//2),max(1,(c.shape[0]+1)//2)); nivel.append((cv2.resize(c,s,interpolation=cv2.INTER_AREA),cv2.resize(w,s,interpolation=cv2.INTER_AREA).reshape(s[1],s[0],1)))
    c,w=nivel[-1]; r=c/np.maximum(w,1e-4)
    for c,w in nivel[-2::-1]:
        r=cv2.resize(r,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_LINEAR).reshape(c.shape); k=np.clip(w,0,1); r=c+r*(1-k)
    return np.clip(r,0,255)
def monta(f):
    H,W=f.shape[:2]; o=np.zeros((H,W*2+CALHA,3),np.uint8); cor=estende(f); o[:,:W]=np.rint(cor); o[:,W:W+CALHA//2]=np.rint(cor[:,-1:]); o[:,W+CALHA:]=np.rint(np.clip(f[...,3:],0,255)); return o
ENC={'h264':lambda crf:['-c:v','libx264','-preset','veryslow','-crf',str(crf),'-profile:v','high','-tune','animation','-aq-mode','3','-g','150','-refs','4','-bf','3','-pix_fmt','yuv420p'],
 'av1':lambda crf:['-c:v','libsvtav1','-preset','4','-crf',str(crf),'-g','150','-svtav1-params','tune=0:enable-overlays=0:scd=0','-pix_fmt','yuv420p10le'],
 'hevc':lambda crf:['-c:v','libx265','-preset','slow','-crf',str(crf),'-tag:v','hvc1','-x265-params','aq-mode=3:log-level=error:keyint=150','-pix_fmt','yuv420p']}
def codifica(n,tam,codec,crf,out,maxq=None):
    W,H=dims(n,tam); WW=W*2+CALHA
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{WW}x{H}','-r','30','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',*ENC[codec](crf),'-movflags','+faststart','-an',out],stdin=subprocess.PIPE)
    k=0
    for f in quadros(n,W,H,maxq): p.stdin.write(monta(f).tobytes()); k+=1
    p.stdin.close(); assert p.wait()==0; return WW,H,k,os.path.getsize(out)
if __name__=='__main__':
    n,tam=sys.argv[1:3]; codec=sys.argv[3] if len(sys.argv)>3 else 'h264'; crf=float(sys.argv[4]) if len(sys.argv)>4 else 22; out=sys.argv[5] if len(sys.argv)>5 else f'/tmp/{n}-{tam}-{codec}.mp4'; mq=int(sys.argv[6]) if len(sys.argv)>6 else None
    import time;t=time.time(); r=codifica(n,tam,codec,crf,out,mq); print(n,tam,codec,crf,r,'%.0fs'%(time.time()-t),'%.0f kbps'%(r[3]*8/r[2]*30/1000))
