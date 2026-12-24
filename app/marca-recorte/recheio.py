"""Recheio dos recortes vetoriais: os pixels oficiais, com a cor da borda estendida para fora (o contorno vetorial corta limpo).
Tambem gera o icone do cabecalho/rodape a partir dos mesmos contornos."""
import json, base64, io, numpy as np
from PIL import Image
from scipy import ndimage as nd
from playwright.sync_api import sync_playwright
J=json.load(open('contornos.json')); im=Image.open('/mnt/user-data/uploads/5cdd2b6f-image.jpg').convert('RGB'); a=np.asarray(im).astype(np.float64)
X0,Y0,W,H=240,250,736,708   # janela do simbolo no arquivo oficial
def raster(paths,esc=1):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{X0} {Y0} {W} {H}" width="{W*esc}" height="{H*esc}" style="display:block"><rect x="0" y="0" width="1254" height="1254" fill="#000"/>'+''.join(f'<path d="{p}" fill="#fff" fill-rule="evenodd"/>' for p in paths)+'</svg>'
    pg.set_viewport_size({'width':W*esc,'height':H*esc}); pg.set_content('<body style="margin:0;background:#000">'+svg); return np.asarray(Image.open(io.BytesIO(pg.screenshot())).convert('L')).astype(np.float64)/255
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--no-proxy-server']); pg=b.new_page()
    M=[raster([p]) for p in J['fitas']+[J['tresc']]]; b.close()
c=a[Y0:Y0+H,X0:X0+W]; tot=sum(M).clip(0,1)
dentro=nd.binary_erosion(tot>.99,iterations=1)
# pixel mais proximo de dentro + leve suavizacao so do lado de fora
idx=nd.distance_transform_edt(~dentro,return_distances=False,return_indices=True); ext=c[idx[0],idx[1]]
su=np.dstack([nd.gaussian_filter(ext[...,k],2.0) for k in range(3)]); out=np.where(dentro[...,None],c,su)
Image.fromarray(out.clip(0,255).astype(np.uint8)).save('recheio.png'); Image.fromarray(out.clip(0,255).astype(np.uint8)).save('recheio.webp',quality=90,method=6)
import os; print('recheio',os.path.getsize('recheio.webp'))
