"""Shared by the browser tests: serves src/ with hook.js added to game.js, and opens it in Chromium."""
import contextlib,functools,http.server,threading,glob,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parent.parent
def serve(folder,hook=False):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(*a): pass
        def do_GET(self):
            if hook and self.path.split('?')[0]=='/game.js':
                g=(ROOT/'src/game.js').read_text(); mark='const hot = window.claude'; assert g.count(mark)==1
                b=g.replace(mark,(ROOT/'tests/hook.js').read_text()+mark).encode(); self.send_response(200); self.send_header('Content-Type','text/javascript'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
            else: super().do_GET()
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(folder))); threading.Thread(target=s.serve_forever,daemon=True).start(); return s,f'http://127.0.0.1:{s.server_port}/'
@contextlib.contextmanager
def browser():
    with sync_playwright() as p:
        exe=os.environ.get('CHROMIUM') or next(iter(glob.glob('/opt/pw-browsers/chromium-*/*/chrome')),None)      # otherwise Playwright's own
        b=p.chromium.launch(executable_path=exe); yield b; b.close()
def page(b,url,errors,strip=False,**kw):
    pg=b.new_context(**kw).new_page(); pg.on('pageerror',lambda e:errors.append(str(e)[:300])); pg.route('**/*fonts.g*/**',lambda r:r.abort())
    if strip: pg.add_init_script("delete Element.prototype.requestFullscreen;delete Element.prototype.webkitRequestFullscreen")      # as on an iPhone
    pg.goto(url,wait_until='domcontentloaded'); pg.wait_for_selector('#opts button'); return pg
