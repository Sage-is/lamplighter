"""The lamp has to be worth learning: the clever way must beat holding Fire, and lose no candles."""
from common import *
import re,sys
er=[]; s,url=serve(ROOT/'src',True)
with browser() as b:
    pg=page(b,url+'#otranto-1764',er); pg.click('#opts button'); pg.evaluate("T.stop()"); out=pg.evaluate((ROOT/'tests/lamp.js').read_text().split('*/',1)[1].strip()); print(out)
r={(k,w):(int(t),int(c)) for k,w,t,c in re.findall(r'(\w+) (brute|clever) (\d+)s, candles lost (\d+)',out)}
bad=[k for k in ('champ','captain') if not (r[k,'clever'][0]<r[k,'brute'][0] and r[k,'clever'][1]<r[k,'brute'][1])]
print('page errors:',er or 'none'); print('tactics that do not pay:',bad or 'none'); sys.exit(bool(bad or er))
