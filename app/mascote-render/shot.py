import sys,base64,os,time
os.environ['NO_PROXY']='127.0.0.1,localhost'
from playwright.sync_api import sync_playwright
import threading,http.server,functools
class _Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
_srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(_Q,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'web')))
PORT=_srv.server_address[1]; threading.Thread(target=_srv.serve_forever,daemon=True).start()
ARGS=['--no-sandbox','--disable-background-networking','--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--force-device-scale-factor=1']
def page(pw,name='model.html'):
    br=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=ARGS); pg=br.new_page(viewport={'width':400,'height':400})
    pg.on('console',lambda m:None if ('GL Driver' in m.text or '404' in m.text) else print('JS:',m.text)); pg.on('pageerror',lambda e:print('ERR:',e)); pg.goto(f'http://127.0.0.1:{PORT}/{name}'); return br,pg
def save(d,p): open(p,'wb').write(base64.b64decode(d.split(',',1)[1]))
def boot(pg,W,H,ss):
    pg.evaluate(f'boot({W},{H},{ss})'); e=pg.evaluate('window.INITERR||null'); assert not e,e
