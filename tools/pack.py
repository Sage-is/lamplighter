"""Packs src/ into dist/lamplighter.html, one file that plays offline and installs as an app when hosted. Also writes dist/sw.js.
It edits src/index.html and src/game.js by exact text; if an assert here fails, that text has changed."""
import base64,re,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent;R=str(ROOT/'src')+'/';F=str(ROOT/'tools/fonts')+'/';I=str(ROOT/'tools/icons')+'/';D=ROOT/'dist';D.mkdir(exist_ok=True)
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
rd=lambda f:open(R+f).read()
h=rd('index.html')
def r(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:80]); h=h.replace(a,b)
r('<title>Gothic castle tile shooter</title>','<title>The Lamplighter</title>')
h=re.sub(r'<meta name="claude:search"[^>]*>\n?','',h); h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n?','',h)
face=lambda n,w,p:f"@font-face{{font-family:'{n}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b64(F+p)}) format('woff2')}}"
i192,i512=b64(I+'icon192.png'),b64(I+'icon512.png')
r('<meta name="viewport" content="width=device-width,initial-scale=1">',f'''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="description" content="Carry a flame through five haunted chapters. A Gothic first-person adventure in one file.">
<link rel="canonical" href="https://build.sage.education/play/lamplighter/">
<meta property="og:type" content="website"><meta property="og:site_name" content="Build it yourself"><meta property="og:title" content="The Lamplighter"><meta property="og:description" content="Carry a flame through five haunted buildings. A free Gothic first-person adventure that plays in your browser."><meta property="og:url" content="https://build.sage.education/play/lamplighter/">
<meta property="og:image" content="https://build.sage.education/assets/share/lamplighter-game.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="A pixel-art castle hall with a red carpet, a skeleton guard, a lantern and a crossbow, beside the title The Lamplighter."><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3a0f2c"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="Lamplighter">
<link rel="icon" type="image/png" id="icon" href="data:image/png;base64,{i192}"><link rel="apple-touch-icon" href="data:image/png;base64,{i192}">
<!-- Fonts: Pirata One, copyright 2012 Rodrigo Fuenzalida and Nicolas Massi; Atkinson Hyperlegible, copyright 2020 Braille Institute of America. Both under the SIL Open Font License 1.1, https://openfontlicense.org -->
<style>
{face('Pirata One',400,'pirata-one-latin-400-normal.woff2')}
{face('Atkinson Hyperlegible',400,'atkinson-hyperlegible-latin-400-normal.woff2')}
{face('Atkinson Hyperlegible',700,'atkinson-hyperlegible-latin-700-normal.woff2')}
body{{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}}
</style>''')
r('<button id="bolt"','<button id="install" hidden>Install app</button><button id="bolt"')
g=rd('game.js'); a="load('jsfx.js').then(() => load('castle-audio.js')).then(() => {"; assert g.count(a)==1; g=g.replace(a,"Promise.resolve().then(() => {")
g=re.sub(r"const load = src => new Promise\(.*\n","",g,count=1); assert 'load(' not in g.replace('C.load(','').replace('onload','')
js={f:rd(f) for f in ('castle-tiles.js','hostiles.js','library4.js','levels.js','story.js','jsfx.js','castle-audio.js')}; js['game.js']=g
app='''/* Installing: a page can only be installed from https (or localhost). The manifest is made here because it needs the page's own address. */
{ if (/^https?:$/.test(location.protocol)) { const page = location.href.split(/[?#]/)[0], png = document.getElementById('icon').href, big = 'data:image/png;base64,@@512';
    const m = { id: page, name: 'The Lamplighter', short_name: 'Lamplighter', description: 'A Gothic first-person adventure in seeded castles.', start_url: page, scope: new URL('./', page).href, display: 'standalone', background_color: '#3a0f2c', theme_color: '#3a0f2c', categories: ['games'], icons: [{ src: png, sizes: '192x192', type: 'image/png' }, { src: big, sizes: '512x512', type: 'image/png' }, { src: big, sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
    const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'data:application/manifest+json,' + encodeURIComponent(JSON.stringify(m)); document.head.append(l);
    /* browsers insist that offline support lives in a second file. If sw.js sits beside this page it is used; if not, the game still plays and installs. */
    navigator.serviceWorker?.register('sw.js').catch(() => {}); }
  const b = document.getElementById('install'); let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; b.hidden = false; }); addEventListener('appinstalled', () => b.hidden = true); b.onclick = async () => { b.hidden = true; await ask?.prompt(); ask = null; }; }
'''.replace('@@512',i512)
tags=''.join(f'<script src="{f}"></script>\n' for f in ('castle-tiles.js','hostiles.js','library4.js','levels.js','story.js'))+'<script src="game.js"></script>'
r(tags,'@@SCRIPTS@@')
body=''
for f in ('castle-tiles.js','hostiles.js','library4.js','levels.js','story.js','jsfx.js','castle-audio.js','game.js'):
    c=js[f]; assert '</script' not in c.lower(),f; body+=f'<script>\n/* ===== {f} ===== */\n{c.rstrip()}\n</script>\n'
h=h.replace('@@SCRIPTS@@',body+'<script>\n'+app+'</script>'); assert not re.search(r'(src|href)="(?!data:|https://github|https://build\.sage\.education/)',h)
open(D/'lamplighter.html','w').write(h)
open(D/'sw.js','w').write('''/* Optional: put this beside lamplighter.html to play a hosted copy offline. */
const CACHE = 'lamplighter-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', () => {});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
''')
print('dist/lamplighter.html',(D/'lamplighter.html').stat().st_size//1024,'KB')
