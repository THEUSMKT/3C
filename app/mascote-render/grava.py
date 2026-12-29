"""Grava os mestres sem perda (cor + transparencia) dos clipes do mascote.
uso: python3 grava.py [clipe ...]
S = lado da caixa quadrada da camera em pixels; recorte = [x0,y0,x1,y1] em fracoes dessa caixa (justo no personagem)."""
import sys,os,subprocess;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from shot import *
SAIDA=os.environ.get('SAIDA','/home/claude/work/v2/render/mestres');os.makedirs(SAIDA,exist_ok=True)
def rec(x0,w,h,base): return [x0,1-h/base,x0+w/base,1]
CLIPES={ # nome: (S do mestre, recorte)
 'entrada':(1600,[.185,.02,.945,1]),   # HERO, quadros 0 a E (toca uma vez)
 'hero':(1600,[.185,.02,.945,1]),      # HERO, o laco, ja no segundo ciclo (regime)
 'conectar':(1575,rec(.11083,928,1024,1200)),
 'criar':(1575,rec(.1171,688,1040,1200)),
 'converter':(1575,rec(.28375,672,1088,1200)),
 'cta':(1575,rec(.0425,1056,1088,1200))}
if __name__=='__main__':
    with sync_playwright() as pw:
        for n in sys.argv[1:] or CLIPES:
            S,cr=CLIPES[n];br,pg=page(pw,'loop.html');e=pg.evaluate(f'abreClipe("{"hero" if n=="entrada" else n}",{S},2,{cr})');assert not e,e
            pg.evaluate('CENA.props=()=>{}');W,H,nf,q0=pg.evaluate('[GLR.W,GLR.H,NF,CENA.E?Math.round(CENA.E*FPS):0]');ini=q0+nf if n=='hero' else 0;nf=q0 if n=='entrada' else nf;t0=time.time();print(n,W,H,nf,flush=True)
            ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-c:v','ffv1','-level','3','-g','1','-slices','4','-pix_fmt','bgra',f'{SAIDA}/{n}.mkv'],stdin=subprocess.PIPE)
            for i in range(nf):
                ff.stdin.write(base64.b64decode(pg.evaluate('n=>quadro(n)',ini+i).split(',')[1]))
                if i%30==29: print(n,i+1,'%.0fs'%(time.time()-t0),flush=True)
            ff.stdin.close();assert ff.wait()==0;br.close();print(n,'pronto %.0fs'%(time.time()-t0),flush=True)
