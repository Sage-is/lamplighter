"""Draws the two 1200x630 share cards, docs/share-game.png and docs/share-lesson.png, from a real frame in docs/crossbow-and-lamp.png.
Needs Playwright. Pixels are scaled by whole numbers only, so the dithering stays sharp."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
HERE=Path(__file__).resolve().parent; ROOT=HERE.parent.parent
uri=lambda p,m:f"data:{m};base64,"+base64.b64encode(Path(p).read_bytes()).decode()
face=lambda n,w,f:f"@font-face{{font-family:'{n}';font-weight:{w};src:url({uri(ROOT/'tools/fonts'/f,'font/woff2')})}}"
SHEET=uri(ROOT/'docs/crossbow-and-lamp.png','image/png'); MARK=uri(HERE/'sage-education-hex.svg','image/svg+xml')
PAGE=f"""<!doctype html><meta charset=utf-8><style>
{face('Pirata One',400,'pirata-one-latin-400-normal.woff2')}{face('Atkinson Hyperlegible',400,'atkinson-hyperlegible-latin-400-normal.woff2')}{face('Atkinson Hyperlegible',700,'atkinson-hyperlegible-latin-700-normal.woff2')}
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;position:relative;overflow:hidden;font-family:'Atkinson Hyperlegible';image-rendering:pixelated}}
canvas{{position:absolute;inset:0}}.t{{position:absolute;left:52px;top:0;height:630px;display:flex;flex-direction:column;justify-content:center;gap:22px}}
h1{{font:400 82px/.95 'Pirata One'}}p{{font-size:30px;line-height:1.3}}b{{font-size:25px;white-space:nowrap}}
.game{{background:#0d0b1a;color:#ffe9c4}}.game .t{{left:40px;width:345px}}.game b{{color:#2a0a1e;background:#ffcb6b;border-radius:10px;padding:12px 18px;align-self:flex-start}}
.lesson{{background:#fbf8f1;color:#1d232b}}.lesson .t{{width:440px;gap:20px}}.lesson h1{{font-size:84px}}.lesson b{{font-size:28px}}.lesson b{{color:purple}}.brand{{display:flex;align-items:center;gap:14px;font-weight:700;font-size:26px}}.brand img{{height:56px;image-rendering:auto}}
</style><body><canvas width=1200 height=630></canvas><div class=t></div>"""
# one frame is 256x240 drawn at 2x on the sheet; the view is its top 192 rows
DRAW="""async ({sheet,px,py,x,y,k,shatter,edge})=>{const im=new Image;im.src=sheet;await im.decode();await document.fonts.ready;
const n=document.createElement('canvas');n.width=256;n.height=192;const q=n.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(im,px,py,512,384,0,0,256,192);
const c=document.querySelector('canvas').getContext('2d');c.imageSmoothingEnabled=false;let s=7;const r=()=>(s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0,((s^s>>>14)>>>0)/4294967296);
if(!shatter){c.drawImage(n,0,0,256,192,x,y,256*k,192*k);c.strokeStyle=edge;c.lineWidth=4;c.strokeRect(x-2,y-2,256*k+4,192*k+4);return}
const T=8;for(let v=0;v<192;v+=T)for(let u=0;u<256;u+=T){const away=Math.max(0,1-u/64),go=r()<away*.95,a=r(),b=r();if(go&&a<away*.75)continue;
 const dx=go?-Math.round(b*away*10)*T*k/2:0,dy=go?Math.round((r()-.5)*away*8)*T*k/2:0;if(x+u*k+dx<500&&y+v*k+dy>80&&y+v*k+dy<530)continue; /* keep the words clear */
 c.drawImage(n,u,v,T,T,x+u*k+dx,y+v*k+dy,T*k,T*k)}}"""
CARDS=[('game',dict(px=1036,py=0,x=404,y=27,k=3,shatter=False,edge='#b5622a'),"<h1>The Lamplighter</h1><p>Carry a flame through five haunted buildings.</p><b>Play free in your browser</b>"),
 ('lesson',dict(px=1036,py=0,x=500,y=27,k=3,shatter=True,edge=''),f"<div class=brand><img src='{MARK}'>build.sage.education</div><h1>Build your own Gothic game</h1><p>Eight steps, from an empty page to a game on your phone.</p><b>Free advanced lesson</b>")]
with sync_playwright() as p:
    b=p.chromium.launch()
    for name,o,text in CARDS:
        g=b.new_page(viewport={'width':1200,'height':630}); g.set_content(PAGE); g.evaluate("([n,t])=>{document.body.className=n;document.querySelector('.t').innerHTML=t}",[name,text]); g.evaluate(DRAW,{**o,'sheet':SHEET}); g.wait_for_timeout(200)
        out=ROOT/f'docs/share-{name}.png'; g.screenshot(path=out); print(out.name,out.stat().st_size//1024,'KB')
    b.close()
