"""The packed single file: opened from disk, hosted, and reloaded with the network off. Run tools/pack.py first."""
from common import *
def play(pg): pg.click('#opts button'); pg.click('#snd'); pg.click('#mus'); pg.keyboard.down('w'); pg.wait_for_timeout(2000); pg.keyboard.up('w'); assert not pg.inner_text('#msg'); assert pg.evaluate("document.fonts.check('20px \"Pirata One\"')")
er=[]; s,url=serve(ROOT/'dist')
with browser() as b:
    pg=page(b,(ROOT/'dist/lamplighter.html').as_uri(),er); play(pg); print('ok  opened as a file')
    pg=page(b,url+'lamplighter.html',er); play(pg); m=pg.context.new_cdp_session(pg).send('Page.getAppManifest'); assert m.get('data') and not m.get('errors'); print('ok  hosted, with a valid app manifest')
    pg.evaluate("navigator.serviceWorker.ready.then(()=>1)"); pg.reload(); pg.wait_for_timeout(1200); pg.context.set_offline(True); s.shutdown(); s.server_close(); pg.reload(); pg.wait_for_timeout(1000); assert 'Sable' in pg.inner_text('#chap'); print('ok  reloaded offline')
print('page errors:',er or 'none'); assert not er
