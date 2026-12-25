"""Full screen on five screen shapes, drag to look, the lamp button, and menus by keyboard."""
from common import *
er=[]; s,url=serve(ROOT/'src',True); url+='#otranto-1764'
with browser() as b:
    for name,w,h,touch,strip in (('phone upright',390,844,1,0),('phone sideways, no fullscreen API',844,390,1,1),('small phone sideways',667,375,1,1),('tablet',1024,768,1,0),('desktop',1440,900,0,0)):
        pg=page(b,url,er,bool(strip),viewport={'width':w,'height':h},has_touch=bool(touch),is_mobile=bool(touch)); full=lambda:pg.evaluate("document.body.classList.contains('full')")
        pg.click('#opts button'); pg.click('#fs'); pg.wait_for_timeout(400); assert full(); pg.keyboard.press(' '); pg.wait_for_timeout(100); assert full(),'Space closed full screen'
        boxes=pg.evaluate("['screen','stick','fire','lamp','exit'].map(i=>{const r=document.getElementById(i).getBoundingClientRect();return [r.x,r.y,r.right,r.bottom]})"); assert all(x>=-1 and y>=-1 and r<=w+1 and q<=h+1 for x,y,r,q in boxes),boxes
        pg.click('#lamp'); assert pg.evaluate("T.g.lamp"); a=pg.evaluate("T.g.a"); r=pg.locator('#screen').bounding_box(); pg.mouse.move(r['x']+100,r['y']+100); pg.mouse.down(); pg.mouse.move(r['x']+160,r['y']+100,steps=4); pg.mouse.up(); assert pg.evaluate("T.g.a")-a>.3,'dragging does not turn'
        pg.click('#jour2'); assert pg.is_visible('#dlg'); pg.click('#opts button'); pg.click('#exit'); pg.wait_for_timeout(300); assert not full(); print('ok ',name); pg.context.close()
    pg=page(b,url,er,viewport={'width':1100,'height':800}); K=pg.keyboard; who=lambda:pg.inner_text('#who') if pg.is_visible('#dlg') else ''; at=lambda:pg.evaluate("[...document.getElementById('opts').children].indexOf(document.activeElement)")
    pg.wait_for_timeout(600); assert at()==0; K.press('Enter'); assert not who()
    pg.evaluate("()=>{const g=T.g,p=g.props.find(p=>p.talk==='guide');g.foes.length=0;g.x=p.x;g.z=p.z+.3}"); pg.wait_for_timeout(200)
    for _ in range(8): K.down('Enter'); pg.wait_for_timeout(100)
    K.up('Enter'); first=pg.inner_text('#words'); assert who()=='Brother Jerome' and first.startswith('A light!'),'a held key picked an answer'
    K.press('ArrowDown'); assert at()==1; K.press('ArrowUp'); K.press('ArrowUp'); assert at()==2; K.press('Enter'); assert pg.inner_text('#words')!=first; print('ok  menus by keyboard')
    while who(): pg.click('#opts button:last-child'); pg.wait_for_timeout(50)
    pg.evaluate("T.g.hero.xp=500"); K.down(' '); pg.evaluate("T.levelUp()")
    for _ in range(8): K.down(' '); pg.wait_for_timeout(100)
    K.up(' '); assert who()=='Level 2'; print('ok  holding Fire does not choose a level-up')
print('page errors:',er or 'none'); assert not er
