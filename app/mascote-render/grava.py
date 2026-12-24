import sys,subprocess;sys.path.insert(0,'/home/claude/work/lp/masc');from shot import *
OUT='/home/claude/work/lp/out';os.makedirs(OUT,exist_ok=True)
with sync_playwright() as pw:
    for a in sys.argv[1:]:
        n,S,pk=a.split(':');S=int(S);br,pg=page(pw,'loop.html');e=pg.evaluate(f'abreClipe("{n}",{S},{S},1.5)');assert not e,e
        nf=pg.evaluate('NF');t0=time.time()
        # mestre sem perda: cor (sobre preto) em cima, alfa embaixo
        ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','png','-i','-','-filter_complex',f'[0]format=rgba,split[a][b];color=black:s={S}x{S}:r=30,format=rgb24[k];[k][a]overlay=format=gbrp:shortest=1,format=gbrp[c];[b]alphaextract,format=gray,format=gbrp[m];[c][m]vstack','-c:v','ffv1','-pix_fmt','gbrp',f'{OUT}/{n}.mkv'],stdin=subprocess.PIPE)
        for i in range(nf):
            d=base64.b64decode(pg.evaluate('n=>quadro(n)',i).split(',')[1]);ff.stdin.write(d)
            if i==int(pk):open(f'{OUT}/{n}.png','wb').write(d)
        ff.stdin.close();assert ff.wait()==0;br.close();print(n,nf,'%.0fs'%(time.time()-t0),flush=True)
