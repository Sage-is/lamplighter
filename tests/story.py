"""A robot plays the whole story on five seeds: every conversation, puzzle, quest, boss and gate, with saves and reloads. It teleports, and can't die."""
from common import *
import sys
fails=0; er=[]; s,url=serve(ROOT/'src',True)
with browser() as b:
    pg=page(b,url+'#otranto-1764',er); pg.click('#opts button'); pg.evaluate("T.stop()"); pg.wait_for_timeout(50)
    for seed,how,size in (('otranto-1764','{good:1}',1),('usher-7','{reload:1}',1),('endor-28','{good:1,reload:1}',1),('babel-11','{good:1}',1.35),('vathek-3','{n:7}',.85)):
        try: print(seed,*pg.evaluate(f"BOT('{seed}',{how},{size})"),sep='\n  ')
        except Exception as e: fails+=1; print(seed,'FAILED',str(e)[:400])
print('page errors:',er or 'none'); sys.exit(bool(fails or er))
