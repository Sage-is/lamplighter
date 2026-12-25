{
const $ = i => document.getElementById(i), C = Castle, rgba = h => (0xff000000 | (h & 255) << 16 | h & 0xff00 | h >> 16) >>> 0, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
/* ---------- palettes: 0-5 stone, torchlight, glass, carpet, dusk, blue glass; 6-12 the seven coloured rooms ---------- */
const BASE = [[0x0d0b1a,0x35315f,0x6674ab,0xbccce6],[0x0d0b1a,0x5e2c20,0xb8682e,0xffcb6b],[0x0d0b1a,0x6a1a8c,0xe8407a,0xffe9a0],[0x0d0b1a,0x5a1024,0xa81e34,0xf0705a],[0x0d0b1a,0x48283c,0x90686a,0xe2c49c],[0x0d0b1a,0x17407a,0x2fa3c4,0xe2fbe0],
  [0x0a0d24,0x143a8c,0x2f78d8,0xa8dcff],[0x140a24,0x4a1a7a,0x9040c8,0xe8b0ff],[0x08160f,0x14593a,0x36a860,0xc4f8b0],[0x1c0c08,0x8c3a0c,0xf08020,0xffdc90],[0x1a1a26,0x6a7086,0xb4bccc,0xffffff],[0x120a1c,0x54407c,0x9c84c4,0xe6d4fa],[0x060408,0x1c1420,0x5a1020,0xe02838]].map(p => p.map(rgba));
const STONES = [null, [0x0c0f12,0x2f4038,0x6c8a72,0xc6d8b4], [0x120a1e,0x402a66,0x7e62a8,0xd2c0ea], [0x0a1018,0x25425a,0x5c8a9c,0xc0e2e2], null].map(p => p && p.map(rgba));   // each chapter's own stone
const COL = Object.fromEntries(Object.entries({k:0x0d0b1a,g:0x3f9a8c,l:0x9ff0d0,w:0xf4fff4,r:0xff4a5a,o:0xb8682e,y:0xffcb6b,b:0x5e2c20,s:0x8c93b8,d:0x35315f,c:0xf6ecca,t:0xb8a274,m:0xa81e2c}).map(([k, v]) => [k, rgba(v)]));
const SKIN = [null,[0x0d0b1a,0x5a4a3c,0xb8a274,0xf6ecca],[0x0d0b1a,0x3e4a5c,0x8fa3a8,0xe6eee2],[0x0d0b1a,0x5a0f1c,0xa81e2c,0xf0603c],[0x0d0b1a,0x3b3f4e,0x7c8494,0xc9d0d4],[0x0d0b1a,0x1c1a30,0x3a3654,0x6c678c],[0x0d0b1a,0x4a5568,0xa3b4c4,0xffffff],[0xb8501a,0xffb040,0xffe070,0xffffd0]].map(p => p && p.map(rgba));
const skin = o => SKIN.map((p, i) => o[i] ? o[i].map(rgba) : p);
const IRON = [0x0d0b1a,0x343c4c,0x76849a,0xd4e2ec], KN = {f:65, stride:0.46, reach:0.55};
/* f = first pose, hp, v = speed, hurt = candles lost, xp */
const KIND = {
  skel:{f:0, stride:0.42, size:0.43, hp:3, v:0.75, reach:0.5, hurt:1, xp:10, cry:'rattle'}, nun:{f:26, stride:0.36, size:0.44, hp:2, v:0.55, reach:0.5, hurt:1, xp:12, cry:'wake'}, garg:{f:52, size:0.47, hp:4, v:1.7, reach:0.55, hurt:1, xp:16},
  knight:{...KN, size:0.46, hp:6, v:0.5, hurt:2, xp:22, cry:'chip', skin:skin({6:IRON})},
  champ:{...KN, size:0.74, stride:0.7, reach:0.75, hp:22, v:0.62, hurt:2, xp:90, cry:'door', boss:1, shield:1, skin:skin({6:[0x120c08,0x5c4420,0xb8923c,0xffeeb0], 3:[0x0d0b1a,0x17305a,0x2c5c9c,0x8cc4f0]})},
  captain:{f:0, stride:0.62, size:0.66, reach:0.65, hp:24, v:0.6, hurt:2, xp:100, cry:'rattle', boss:1, blind:1, call:'skel', skin:skin({2:[0x0d0b1a,0x5a0f1c,0xa81e2c,0xf0603c]})},
  king:{f:55, front:1, stride:0.5, size:0.62, reach:0.6, hp:24, v:0.5, hurt:2, xp:110, cry:'wake', boss:1, cast:1, skin:skin({3:[0x0d0b1a,0x3a1466,0x7a34b8,0xd49cf4], 2:[0x120c08,0x6a4c1c,0xc09a3c,0xfff0b4]})},
  legion:{f:26, stride:0.5, size:0.62, reach:0.6, hp:26, v:0.6, hurt:1, xp:120, cry:'wake', boss:1, split:1, skin:skin({2:[0x0d0b1a,0x243c34,0x5c8c78,0xc4f0d4]})},
  death:{f:55, front:1, stride:0.5, size:0.64, reach:0.6, hp:30, v:0.6, hurt:2, xp:150, cry:'wake', boss:1, cast:1},
  friar:{f:91, still:1, size:0.42, skin:skin({2:[0x0d0b1a,0x3c2a20,0x7c5c40,0xd2b088]})}, captive:{f:91, still:1, size:0.42, skin:skin({2:[0x0d0b1a,0x24406a,0x5080a8,0xc0e0ec], 6:[0x0d0b1a,0x3a2a24,0x6c5040,0xa88c70]})},
  wander:{f:92, still:1, size:0.45}, prince:{f:92, still:1, size:0.44, skin:skin({5:[0x160810,0x5c1430,0xa8304c,0xf08c70], 3:[0x120c08,0x7c5c1c,0xd4ac40,0xfff4b8], 2:[0x0d0b1a,0x6c5048,0xc09c88,0xfce8d4], 7:[0x101820,0x304050,0x90a0a8,0xf0f8f8]})},
  wheel:{f:93, still:4, size:0.5}, page:{f:97, still:1, size:0.4}, bones:{f:0, still:1, size:0.43}, beatrice:{f:26, still:1, size:0.44, skin:skin({3:[0x0d0b1a,0x5a4a58,0x9c8c98,0xe8e0e4]})} };
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16), SHEETW = 98 * 64; let sheet = null;
/* ---------- small pictures ---------- */
const CUP = ['kkkkkkkk','kyyyrrok','kyyyyyok','.kyyyok.','..kyok..','...ko...','..kyok..','.kkkkkk.'];
const KEYNAME = ['silver', 'gold'], KEYART = [['.kkkkk......', 'kssssskkkkkk', 'kskkksssssw.', 'kssssskkskks', '.kkkkk..kkkk'], ['.kkkkk......', 'kyyyyykkkkkk', 'kykkkyyyyyw.', 'kyyyyykkykky', '.kkkkk..kkkk']];
const ART = { feather:['......kkk.','....kkdsk.','...kddsdk.','..kddsddk.','..kdsddk..','.kdsddk...','.ksddk....','.kskk.....','ksk.......','kk........'], glove:['.k.k.k....','kskskskk..','kskskskskk','ksssssksk.','kwssssssk.','kwsssssk..','.kssssk...','.kyyyyk...','kssssssk..','kkkkkkkk..'], sword:['........kk','.......kwk','......kwsk','.....kwsk.','....kwsk..','k..kwsk...','kykwsk....','.kysk.....','.kbyyk....','kbk.kk....'], beads:['..kkkkk...','.kokokok..','kok...kok.','kk.....kk.','kok...kok.','.kok.kok..','..kokok...','...kyk....','..kyyyk...','...kyk....'], skull:['..kkkkkk..','.kcccccck.','kccccccctk','kckkcckktk','kckkcckktk','kcccktcctk','.kccccctk.','..kckckk..','..kctctk..','...kkkk...'], bone:['.kk.......','kcckk.....','kccck.....','.kkcck....','...kcck...','....kcckk.','.....kccck','.....kkcck','.......kk.','..........'], stone:['..........','..kkkkk...','.kssssskk.','kswwksssdk','ksskksskdk','kskssskddk','.kssssddk.','..kkkkkk..','..........','..........'], fetter:['..kkkk....','.kssssk...','ksk..ksk..','ksk..ksk..','.kssssk...','..kkskkkk.','...kskssk.','....kk.ksk','.......ksk','.......kk.'], box:['..........','.kkkkkkkk.','kbooooobbk','kobbybbbok','kkkkykkkkk','kobkykbbok','kobbkbbbok','koooooobbk','.kkkkkkkk.','..........'], hand:['....kk....','...kssk...','...kssk...','..kswssk..','...kssk...','...kssk...','...kssk...','..kssssk..','..kskksk..','...kssk...'], swing:['....kk....','....ks....','....ks....','....ks....','....ks....','...kkkk...','..kyyyyk..','.kywyyyok.','..kyyyok..','...kkkk...'] };
const LOOK = { plume:ART.feather, gauntlet:ART.glove, sabre:ART.sword, rosary:ART.beads, skull:ART.skull, rib:ART.bone, thigh:ART.bone, tag:ART.stone, cup:CUP, fetter1:ART.fetter, fetter2:ART.fetter, fetter3:ART.fetter, casket:ART.box, hour:ART.hand, minute:ART.hand, pendulum:ART.swing, abbey:KEYART[0], silver:KEYART[0], gold:KEYART[1] };
const BELL = ['...kkkkkkkk...','...kbbbbbbk...','....kk..kk....','.....kyyk.....','....kyyyok....','...kywyyyok...','...kywyyyok...','..kywyyyyook..','..kywyyyyook..','..kyyyyyyook..','.kyyyyyyyyook.','.kkkkkkkkkkkk.','.....kook.....','......kk......'], SCALES = ['.......kk.......','......kyyk......','.kkkkkkyokkkkkk.','.kyyyyyyoyyyyok.','.kk....yo....kk.','.sk....yo....ks.','s..s...yo...s..s','s..s...yo...s..s','kkkkk..yo..kkkkk','kyyok..yo..kyyok','.kkk...yo...kkk.','.......yo.......','.......yo.......','......kyok......','....kkyyyokk....','....kkkkkkkk....'];
const STAND = ['..F...F...F..','.FFF.FFF.FFF.','.FfF.FfF.FfF.','..w...w...w..','..w...w...w..','..w...w...w..','.kkk.kkk.kkk.','..o...o...o..','..ooooooooo..','...kkkokkk...','......o......','.....kok.....','......o......','......o......','......o......','......o......','.....kok.....','......o......','......o......','......o......','......o......','.....ooo.....','...ookkkoo...','..kkkkkkkkk..'];
const LAMP = ['....F.....','...FFF....','...FfFF...','..FFfFF...','..FfffF...','...FfF....','kkkkkkkkk.','.kXXXXXk..','..kXXXk...','...kok....','...kok....','...kok....','...kok....','..kooook..','.kkkkkkkk.'];
const ROOMCOL = [0x2f78d8,0x9040c8,0x36a860,0xf08020,0xf4fff4,0xb49cdc,0xe02838].map(rgba);
/* ---------- state: everything in g is plain data, so it can be saved ---------- */
const ctx = $('screen').getContext('2d'), img = ctx.createImageData(256, 240), out = new Uint32Array(img.data.buffer), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, PAL = BASE.map(p => p.slice());
const hero0 = () => ({max:10, hp:10, arm:0, hand:0, xp:0, lvl:1, grace:0, kills:0, pages:[], sold:false, opened:false});
const WORDS = ['otranto', 'usher', 'udolpho', 'vathek', 'melmoth', 'carmilla', 'endor', 'gilead', 'shiloh', 'jericho', 'nineveh', 'gerasa', 'tekoa', 'babel'], newSeed = () => WORDS[Math.random() * WORDS.length | 0] + '-' + (1000 + Math.random() * 9000 | 0), cleanSeed = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24);
let g = null, L = null, seenMap = null, lib, seen = new Map(), seen4 = new Map(), key = {}, held = {}, stick = {x:0, y:0}, grid = false, mapOn = false, sound = false, tune = false, playing = false, readied = true, reload = 0, bolt = 0, hurt = 0, sayT = 0, flash = 0, storm = 5, strikes = !calm, lastGrace = 0, scoreAt = 0, thunder = 0, blood = 0, bob = 0, time = 0, audio, scale = 1, saveAt = 0;
const paused = () => !g || $('dlg').open;
const def = () => g.ch < 5 ? CHAPTERS[g.ch] : CHAPTERS[(Levels.seedOf(g.seed) + g.ch * 3) % 5];
const foe = (x, z, k, i) => ({x, z, k, i, hp:Math.round(KIND[k].hp * (1 + 0.16 * Math.min(12, g.ch))), awake:false, hurt:0, wait:0, atk:0, f:0, dead:0, gait:0, face:Math.PI / 2});
const boss = () => g.foes.find(e => KIND[e.k].boss);
const fx = (name, vol, o, rate) => { if (!sound || !audio) return; let pan = 0; if (o) { const v = view(o), d = Math.hypot(v.t, v.u); pan = v.u / (d + 0.3); vol /= 1 + d * 0.25; } audio.fx(name, vol, pan, rate); };
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
let actx, loading;
function wantSound() {   // files for sound are fetched the first time it is switched on
  try { actx ??= new AudioContext(); actx.resume(); } catch { return; }
  loading ??= load('jsfx.js').then(() => load('castle-audio.js')).then(() => { audio = CastleAudio(actx); audio.setHome(def().mood); });
  loading.then(() => { audio.setEffects(sound); if (tune !== playing) audio.setMusic(playing = tune); }).catch(() => { sound = tune = false; loading = null; $('snd').setAttribute('aria-pressed', false); $('mus').setAttribute('aria-pressed', false); $('msg').textContent = 'Sound could not load.'; });
}
const say = (text, t = 3) => { $('say').textContent = text; sayT = t; };
/* build the castle for this chapter from its seed; called again after a reload, so only g has to be saved */
function raise() {
  const d = def(), foes = Object.values(d.foes).reduce((a, b) => a + b), extra = g.ch < 5 ? 0 : 4 + (g.ch - 5) * 2, size = Math.min(61, Math.max(d.colours ? 29 : 21, Math.round((d.size + extra) * g.scale))) | 1;
  L = Levels.generate(`${g.seed}/${g.ch}`, {size, style:d.style, set:d.set || 1, words:d.words, colours:d.colours, cups:3 + (size / 4 | 0), foes:Math.round(foes * g.scale * (size / d.size)), mix:d.mix}); L.ambient = d.ambient; L.sight = d.sight; C.load(L); C.setDoors(g.open);
  BASE[0] = STONES[Math.min(g.ch, 9) % 5] || BASE0; seenMap = new Uint8Array(L.w * L.h); g.map.forEach(i => seenMap[i] = 1); flowAt = darkAt = -1; stamp = ''; audio?.setHome(d.mood); g.oil ??= 100; g.lamp ??= false; g.seenAt = null; lampV = +g.lamp; lampLabel();
}
const BASE0 = BASE[0];
function startChapter(ch, seed, scale, hero) {
  g = {v:6, seed, scale, ch, hero:{...hero, hp:hero.max}, size:g?.size ?? 4, tol4:g?.tol4 ?? 4, tol:g?.tol ?? 28, x:0, z:0, a:0, bag:[], fl:{}, keys:[false, false], open:[false, false], q:{puzzle:0, side:0, main:0, gate:false}, seq:[], foes:[], props:[], orbs:[], chime:0, map:[]}; g.start = JSON.stringify(g.hero); raise();
  const d = def(), s = L.spots, P = (t, p, more) => g.props.push({t, x:p.x, z:p.z, ...more}); g.x = L.start.x; g.z = L.start.z; const way = L.carpet[Math.floor(g.z) * L.w + Math.floor(g.x)]; g.a = way & 1 ? 0 : way & 2 ? Math.PI / 2 : way & 8 ? -Math.PI / 2 : 0;
  P('npc', s.guide, {k:d.guide.who, name:d.guide.name, talk:'guide'}); P('key', s.silver, {n:0});
  s.main.forEach((p, i) => d.words ? P('word', p, {n:i, wall:p.wall}) : P('item', p, {id:d.main.items[i], main:1})); P('item', s.sideItem, {id:d.side.item});
  s.pages.forEach((p, i) => P('page', p, {k:'page', n:i})); s.cups.forEach(p => P('cup', p));
  const z = d.puzzle; s.set.forEach((p, i) => z.who ? P('npc', p, {k:z.who, name:z.name, talk:'puzzle'}) : P(z.kind, p, {n:i}));
  const kinds = Object.entries(d.foes).flatMap(([k, n]) => Array(n).fill(k)), rand = Levels.rng(L.seed + 99); s.foes.forEach((p, i) => g.foes.push(foe(p.x, p.z, kinds[(i * 7 + (rand() * 3 | 0)) % kinds.length], i)));
  say('', 0); hurt = blood = 0; reload = 0.3; log(); save(); try { history.replaceState(null, '', '#' + seed); } catch {}
  audio?.update({dead:false, fight:false, tension:0}); audio?.moment('chapter');
  chat({title:`Chapter ${ch + 1}: ${d.name}`, small:d.from, text:[...(ch < 5 ? d.intro : ['The halls have shuffled themselves again. The light still has to come down.']), ''], quote:d.quote, opts:[['Go in', () => { if (g.hero.lore?.includes('open')) say('Follow the red carpet to the throne room.', 5); else lore('open'); }]]});
}
function save() { try { localStorage.setItem('castle-run', JSON.stringify(g)); } catch {} saveAt = 8; }
/* ---------- dialogs: conversations, pages, puzzles, level-ups ---------- */
function chat({title, small, text, quote, opts, who, html}) {
  audio?.talk(who || ''); key = {}; held = {}; stick.x = stick.y = 0; $('knob').style.transform = ''; const c = $('face'); c.hidden = !who; if (who && sheet) paintFigure(c, KIND[who].f, KIND[who].skin || SKIN, true);
  $('who').textContent = title; $('small').textContent = small || ''; $('words').innerHTML = [].concat(text || []).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('') + (html || '') + (quote ? `<blockquote>${esc(quote[0])}<cite>${esc(quote[1])}</cite></blockquote>` : '');
  $('opts').replaceChildren(...opts.map(([t, f]) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { hush(); f?.(); log(); if (!$('dlg').open) levelUp(); }; return b; })); if (!$('dlg').open) { $('dlg').showModal(); if (performance.now() - menuShut > 60) menuAt = performance.now(); } $('opts').firstChild?.focus({preventScroll:true}); $('dlg').scrollTop = 0;
}
const hush = () => { if ($('dlg').open) { $('dlg').close(); menuShut = performance.now(); } audio?.talk(null); };
/* what a conversation can do to the world */
const G = {
  has: i => g.bag.includes(i), give: i => { if (!G.has(i)) g.bag.push(i); }, take: i => { g.bag = g.bag.filter(b => b !== i); }, grace: n => { g.hero.grace += n; lastGrace = n; }, heal: n => { g.hero.hp = Math.min(g.hero.max, g.hero.hp + n); },
  stat: (k, n) => { g.hero[k] += n; if (k === 'max') g.hero.hp += n; }, set: f => { g.fl[f] = 1; if (f === 'sold') g.hero.sold = true; if (f === 'opened') g.hero.opened = true; }, flag: f => !!g.fl[f],
  quest: () => { if (!g.q.side) g.q.side = 1; }, done: () => { g.q.side = 2; gain(40); fx('goblet', 1); audio?.moment(lastGrace > 0 ? 'kind' : 'cruel'); }, solved: () => !!g.q.puzzle,
  solve: () => { if (g.q.puzzle) return; g.q.puzzle = 1; g.keys[1] = true; gain(50); fx('key', 1); audio?.moment('solve'); say('Solved! You have the gold key.', 5); },
  fail: () => { fx('hurt', 0.7); const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !C.solid(Math.floor(g.x) + a, Math.floor(g.z) + b)); if (!dirs.length || g.foes.filter(e => e.hp > 0 && e.awake).length > 3) return; const [a, b] = dirs[Math.random() * dirs.length | 0]; g.foes.push({...foe(Math.floor(g.x) + a + 0.5, Math.floor(g.z) + b + 0.5, 'skel', g.foes.length), hp:1, awake:true, wait:1.6}); },
  calm: k => g.foes.forEach(e => { if (e.k === k) { e.awake = false; e.calm = true; } }) };
function talk(p, node) {
  const d = def(), T = p.talk === 'guide' ? d.guide.talk : d.puzzle.talk || BARGAIN; if (!node && p.talk === 'puzzle' && d.puzzle.kind === 'nim' && !g.q.puzzle) return nim(15);
  const n = T[node || T.open(G)]; chat({title:p.name, who:p.k, text:n.say, opts:n.opts.map(([t, to, act]) => [t, () => { act?.(G); if (to) talk(p, to); }])});
}
function nim(left, note) {
  const p = {title:'The Wanderer', who:'wander', html:`<p class="candles" aria-label="${left} candles">${'<i></i>'.repeat(left)}</p>`};
  if (left === 1) return chat({...p, text:'One left, and it is my turn. (He looks at it for a long time, and snuffs it.) I lose. How strange that feels.', opts:[['Take the gold key.', () => { G.solve(); talk(g.props.find(q => q.talk === 'puzzle')); }]]});
  chat({...p, text:note || 'A light-bearer! Sit. Fifteen candles. We each snuff one, two or three. Whoever snuffs the last one loses. If you lose, I keep a little of your light.', opts:[...[1, 2, 3].filter(n => n < left || left === 1).map(n => [`Snuff ${n}`, () => { let r = left - n; fx('ready', 1); if (r === 1) return nim(1); let m = (r - 1) % 4; if (!m) m = 1 + (Math.random() * Math.min(3, r - 1) | 0); r -= m;
    if (r <= 1) { if (g.hero.hp > 1) wound(1); return chat({...p, html:p.html.replace(/<i><\/i>/g, '') + '<p class="candles"><i></i></p>', text:`He snuffs ${m}, and leaves you the last one. “Yours, I think.” (You lose a candle.)`, opts:[['Play again', () => nim(15)], ['Leave', null]]}); }
    nim(r, `He snuffs ${m}. ${r} are still burning.`); }]), ['Leave the table', null]]});
}
const WEIGHTS = [2, 3, 5, 9, 14, 20];
function scales(on = [], note) {
  const r = Levels.rng(L.seed + 5); let goal = 0; while (goal < 12 || goal > 45) { goal = 0; for (const w of WEIGHTS) if (r() < 0.5) goal += w; } if (g.q.puzzle) return chat({title:'The king’s balance', text:'The pans hang level. They look relieved.', opts:[['Leave', null]]});
  const sum = on.reduce((a, i) => a + WEIGHTS[i], 0);
  chat({title:'The king’s balance', text:note || 'His guilt sits in the left pan, sealed in lead. Six weights lie beside the right one. Make the pans level.', html:`<p>In the right pan: <b>${on.length ? on.map(i => WEIGHTS[i]).join(' + ') + ' = ' + sum : 'nothing'}</b></p>`,
    opts:[...WEIGHTS.map((w, i) => [on.includes(i) ? `Take off ${w}` : `Put on ${w}`, () => scales(on.includes(i) ? on.filter(j => j !== i) : [...on, i], note && note.replace(/^Now/, 'Last time'))]), ['Let go of the beam', () => { if (sum === goal) { G.solve(); chat({title:'The king’s balance', text:'The beam trembles, and settles, and is level. A gold key slides out from under the pan.', opts:[['Take it', null]]}); } else { fx('door', 0.6); scales(on, `Now, with ${sum}, the ${sum < goal ? 'left pan sinks. You need more weight' : 'right pan sinks. That is too much'}.`); } }], ['Leave', null]]});
}
function gain(n) { const h = g.hero; h.xp += n; }
function levelUp() {
  const h = g.hero, need = 60 + h.lvl * 35; if (h.xp < need || h.hp <= 0 || $('dlg').open) return; h.xp -= need; h.lvl++; audio?.moment('level'); fx('win', 0.4);
  chat({title:`Level ${h.lvl}`, text:'The flame burns a little higher. Where should it go?', opts:[['Flame: carry one more candle, and relight them all', () => { h.max++; h.hp = h.max; }], ['Arm: your bolts hit harder', () => { h.arm++; }], ['Hand: reload and walk faster', () => { h.hand++; }]]});
}
function wound(n) { const h = g.hero; if (h.hp <= 0) return; h.hp = Math.max(0, h.hp - n); hurt = 0.25; fx(h.hp ? 'hurt' : 'lose', 1); if (!h.hp) audio?.update({dead:true, fight:false, tension:0}); if (!h.hp) setTimeout(() => { if (g.hero.hp <= 0) chat({title:'The last candle is out', text:'In the dark, somebody takes your hand and leads you back to the door.', opts:[['Relight, and try this chapter again', () => startChapter(g.ch, g.seed, g.scale, JSON.parse(g.start))]]}); }, 900); log(); }
function finish() {
  const d = def(), h = g.hero, next = () => startChapter(g.ch + 1, g.seed, g.scale, h);
  if (g.ch !== 4) return chat({title:d.name + ': finished', text:[g.q.side === 2 ? 'You kept your word along the way.' : 'Some things in there were left undone.', `Level ${h.lvl}. ${h.pages.length} pages found. ${h.kills} of the dead laid to rest.`], opts:[['Carry the light on', next]]});
  const how = h.sold || h.grace < 0 ? 'master' : h.grace >= 7 ? 'dawn' : 'ash', e = ENDINGS[how]; audio?.moment(how);
  chat({title:e[0], small:'The end', text:[e[1], h.opened ? 'The abbey gates stand open, and people are coming up the road with blankets and bread.' : '', `Grace ${h.grace}. ${h.pages.length} pages found. Seed ${g.seed}.`], quote:[e[2], e[3]], opts:[['Keep going: endless castles', next], ['Begin a new castle', () => startChapter(0, newSeed(), g.scale, hero0())]]});
}
/* ---------- quest log, bag, journal ---------- */
function log() {
  if (!g) return; const d = def(), h = g.hero, tick = v => v ? '✓' : '•', need = 60 + h.lvl * 35;
  $('chap').textContent = `${g.ch + 1}. ${d.name}`; $('quests').innerHTML = [[g.q.gate, g.q.gate ? 'The gate is open: go through it, behind the throne' : g.q.main >= 3 ? `Defeat ${d.bossName} in the throne room` : `${d.main.ask} (${g.q.main} of 3)`], [g.q.puzzle, d.puzzle.ask], ...(g.q.side ? [[g.q.side === 2, G.has(d.side.item) ? `Take it back to ${d.guide.name}` : d.side.ask]] : [[0, `Talk to ${d.guide.name}, near the entrance`]])].map(([v, t]) => `<li class="${v ? 'done' : ''}"><span aria-hidden="true">${tick(v)}</span> ${esc(t)}</li>`).join('');
  $('stats').textContent = `Level ${h.lvl}, ${h.xp} of ${need} · Candles ${h.hp} of ${h.max} · Arm ${h.arm} · Hand ${h.hand} · Grace ${h.grace}`;
  const bag = [...(g.keys[0] ? ['silver'] : []), ...(g.keys[1] ? ['gold'] : []), ...g.bag]; $('bag').replaceChildren(...bag.map(i => { const b = document.createElement('button'), c = document.createElement('canvas'), [n, t] = ITEMS[i] || [i === 'gold' ? 'Gold key' : 'Silver key', `It opens the ${i} doors.`]; icon(c, LOOK[i]); b.append(c, n); b.onclick = () => chat({title:n, text:t, opts:[['Put it back', null]]}); return b; })); $('bag').hidden = !bag.length; $('seed').placeholder = g.seed; $('seedv').textContent = g.seed;
}
function icon(c, art) { c.width = art[0].length; c.height = art.length; const x = c.getContext('2d'), im = x.createImageData(c.width, c.height), o = new Uint32Array(im.data.buffer); art.forEach((r, y) => [...r].forEach((q, i) => { o[y * c.width + i] = COL[q] || 0; })); x.putImageData(im, 0, 0); }
const pageText = (ch, n) => { const p = CHAPTERS[ch].pages[n]; return p[1] === '@hint' ? CHAPTERS[ch].puzzle.hint : p[1]; };
function journal() { const h = g.hero; chat({title:'Journal', small:`Seed ${g.seed}`, html:(full ? `<ul id="now">${$('quests').innerHTML}</ul>` : '') + (h.lore?.length ? `<h3>What the lamp has taught you</h3>${h.lore.map(k => `<p>${esc(LORE[k])}</p>`).join('')}` : '') + (h.pages.length ? h.pages.map(p => { const [c, n] = p.split('.').map(Number); return `<h3>${esc(CHAPTERS[c].pages[n][0])}</h3><p>${esc(pageText(c, n))}</p>`; }).join('') : '<p>No pages yet. They lie open on lecterns through the castle.</p>'), opts:[['Close', null]]}); }
/* ---------- things you can use ---------- */
const near = () => { let best = null, bd = 0.85; for (const p of g.props) { if (p.gone || !['npc', 'page', 'word', 'bells', 'lamps', 'scales'].includes(p.t)) continue; const d = Math.hypot(p.x - g.x, p.z - g.z) + (p.t === 'word' && p.read ? 0.4 : 0); if (d < bd && C.sees(g.x, g.z, p.x, p.z)) { bd = d; best = p; } } return best; };
const label = p => ({npc:() => `Talk to ${p.name}`, page:() => 'Read the page', word:() => 'Read the writing', bells:() => `Ring the bell of ${def().puzzle.names[p.n]}`, lamps:() => `Light the ${def().puzzle.names[p.n]} room`, scales:() => 'Try the scales'})[p.t]();
function use() {
  if (paused() || g.hero.hp <= 0) return; const p = near(); if (!p) return say('Nothing to use here.', 1); const d = def(), z = d.puzzle;
  if (p.t === 'npc') return talk(p); if (p.t === 'scales') return scales();
  if (p.t === 'page') { const c = CHAPTERS.indexOf(d), id = `${c}.${p.n}`; if (!g.hero.pages.includes(id)) { g.hero.pages.push(id); gain(10); } return chat({title:d.pages[p.n][0], text:pageText(c, p.n), who:'page', opts:[['Keep it in the journal', null]]}); }
  if (p.t === 'word') { const [w, t] = d.main.words[p.n]; if (!p.read) { p.read = 1; C.setFace(p.wall, 9); stamp = ''; fx('win', 0.8); collect(); } return chat({title:w, text:t, opts:[['Say it aloud', null]]}); }
  if (g.q.puzzle) return say(p.t === 'bells' ? 'It hums, contented.' : 'It is already burning.', 1.5);
  if (p.t === 'lamps' && g.seq.includes(p.n)) return say('It is already burning.', 1.5);
  fx('bell', 1, null, p.t === 'bells' ? [1, 1.26, 1.5, 2][p.n] * 1.5 : 2 + p.n * 0.25);
  if (p.n === g.seq.length) { g.seq.push(p.n); if (g.seq.length === z.names.length) G.solve(); else say(`${g.seq.length} of ${z.names.length}. That sounded right.`, 2.5); log(); } else { g.seq = []; say(p.t === 'bells' ? 'The bells jar, and fall silent. Start again.' : 'Every lamp goes out. Start again.', 3); G.fail(); }
}
function collect() { g.q.main++; gain(25); log(); if (g.q.main === 3 && !g.chime) g.chime = 0.01; }
const view = o => { const dx = o.x - g.x, dz = o.z - g.z, s = Math.sin(g.a), c = Math.cos(g.a); return {t:dx * s - dz * c, u:dx * c + dz * s}; };
const inSight = e => { const {t, u} = view(e); return t > 0 && Math.abs(u) < t * 0.9 + 0.15 && C.sees(g.x, g.z, e.x, e.z); };

/* ---------- the lamp. Open, it lights the way and everyone sees you; dim, it hides you. What each chapter's dead make of it is in story.js ---------- */
let lampV = 0, darkAt = -1, dark = null; const GLOW = 0.5;                                                  // GLOW: how bright a bay must be to count as torchlit
const inGlow = () => C.lightAt(g.x, g.z) > GLOW, notice = () => g.lamp ? 7 : inGlow() ? 4.5 : 2.4;          // how far off they can make you out
const shown = e => C.reachAt(e.x, e.z, Math.hypot(e.x - g.x, e.z - g.z)) > 0.14;                            // is there light enough for you to see it?
const lore = k => { const h = g.hero; h.lore ??= []; if (h.lore.includes(k)) return; h.lore.push(k); say(LORE[k], 5.5); };
const rules = () => def().lamp || {fear:[], lure:[]};
function setLamp(on, quiet) {
  if (paused() || g.hero.hp <= 0 || on === g.lamp) return; if (on && g.oil < 6) return say('No oil. Stand in torchlight to fill it.', 2.5);
  g.lamp = on; if (!quiet) fx('ready', 1, null, on ? 1.5 : 0.8); lampLabel(); if (!on) return; g.oil -= 3;
  for (const e of g.foes) { if (e.hp <= 0 || !e.awake || e.k === 'garg') continue; const {t} = view(e); if (t > 3.6 || !inSight(e)) continue;   // a lamp thrown open in the face
    if (!KIND[e.k].shield) e.wait = Math.max(e.wait, 0.8); else if (!(e.wise > 0)) { e.dazed = 2.6; e.wise = 5.5; e.atk = 0; fx(KIND[e.k].cry, 1, e, 1.4); lore('dazed'); } }
}
const lampLabel = () => { $('lamp').textContent = g.lamp ? 'Lamp: open' : 'Lamp: dim'; $('lamp').setAttribute('aria-pressed', !!g.lamp); };
function burn(dt) {
  if (g.lamp) { g.oil -= dt * 1.4; g.seenAt = {x:g.x, z:g.z, t:time}; } if (inGlow()) g.oil = Math.min(100, g.oil + dt * 12); if (g.oil <= 0) { g.oil = 0; setLamp(false); lore('oil'); }
  lampV += Math.max(-dt * 5, Math.min(dt * 5, (g.lamp ? 1 : 0) - lampV)); handL += (Math.min(1, C.reachAt(g.x, g.z, 0) + flash * 0.3) - handL) * Math.min(1, dt * 6); if (g.seenAt && time - g.seenAt.t > 14) g.seenAt = null;
}
/* walk a hostile to where light was last seen. False once it has arrived, or if there is nothing to look for */
function seek(e, v) {
  const s = g.seenAt; if (!s || e.bored === s.t) return false; const w = L.w, at = Math.floor(s.z) * w + Math.floor(s.x); if (at !== darkAt) { darkAt = at; dark = spread(at, 11); } if (dark[Math.floor(e.z) * w + Math.floor(e.x)] < 0) return false;
  let dx = s.x - e.x, dz = s.z - e.z, d = Math.hypot(dx, dz); if (d < 0.5) { e.bored = s.t; e.goal = null; e.rest = 1.5; return false; } if (!C.sees(e.x, e.z, s.x, s.z)) { [dx, dz] = chase(e, dark); d = Math.hypot(dx, dz) || 1; } march(e, dx / d * v, dz / d * v); return true;
}
function shoot() {
  if (reload > 0 || g.hero.hp <= 0) return; reload = 0.45 / (1 + g.hero.hand * 0.13); bolt = 0.14; readied = false; fx('fire', 1, null, 0.95 + Math.random() * 0.1); fx('thunk', 0.8);
  const hit = g.foes.filter(e => e.hp > 0).map(e => ({e, ...view(e)})).filter(o => o.t > 0.1 && Math.abs(o.u) < 0.18 * (KIND[o.e.k].boss ? 1.4 : 1) + o.t * 0.035 && C.sees(g.x, g.z, o.e.x, o.e.z)).sort((a, b) => a.t - b.t)[0];
  if (!hit) return; const e = hit.e, K = KIND[e.k], was = e.hp, unseen = !e.awake && !K.boss && e.k !== 'garg', turned = K.shield && !(e.dazed > 0) || K.blind && e.hunts; e.hp = Math.max(0, e.hp - (1 + g.hero.arm * 0.35) * (unseen ? 3 : turned ? 0.3 : K.shield ? 1.6 : K.blind ? 2.5 : 1));
  if (unseen) lore('ambush'); if (turned) lore(K.shield ? 'shield' : 'blind'); if (K.blind) e.alarm = 1.5; if (!g.lamp) g.seenAt = {x:g.x, z:g.z, t:time}; for (const o of g.foes) if (o !== e && !o.awake && !o.calm && o.k !== 'garg' && Math.hypot(o.x - g.x, o.z - g.z) < 3.5 && C.sees(o.x, o.z, g.x, g.z)) o.awake = true; /* they hear the string */ if (e.hp < 0.05) e.hp = 0; e.hurt = 0.25; e.awake = true; e.calm = false;
  if (!K.boss && e.k !== 'garg') { if (e.k !== 'knight') e.atk = 0; const d = Math.hypot(e.x - g.x, e.z - g.z); walkTo(e, (e.x - g.x) / d * 0.25, (e.z - g.z) / d * 0.25, 0.1); }
  if (K.split && e.hp && (was / 5 | 0) !== (e.hp / 5 | 0)) for (const s of [-1, 1]) { const a = Math.atan2(e.z - g.z, e.x - g.x) + s * 1.4, n = {...foe(e.x, e.z, 'nun', g.foes.length), hp:1, awake:true, wait:0.8}; walkTo(n, Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0.1); g.foes.push(n); }
  fx(e.k === 'garg' || e.k === 'knight' || turned ? 'chip' : e.hp ? 'hit' : 'banish', 1.2, e); if (e.hp) return;
  e.dead = 0.001; g.hero.kills++; gain(K.xp); if (e.k === 'garg') fx('thunder', 0.5, e, 1.8);
  if (K.boss) { g.orbs = []; g.foes.forEach(o => { if (o.called) { o.hp = 0; o.dead = o.dead || 0.001; } }); fx('win', 0.6); audio?.moment('gate'); g.q.gate = true; C.setFace(L.spots.gate.wall, 10); stamp = ''; G.heal(4); say('The gate rises. Moonlight comes in.', 5); }
  else if (Math.random() < 0.18 && g.hero.hp < g.hero.max) { G.heal(1); say('A spark comes back to you.', 1.5); } log(); if (!K.boss) setTimeout(levelUp, 500);
}
function walkTo(o, dx, dz, r) { if (!C.blocked(o.x + dx, o.z + dz, r)) { o.x += dx; o.z += dz; } else if (!C.blocked(o.x + dx, o.z, r)) o.x += dx; else if (!C.blocked(o.x, o.z + dz, r)) o.z += dz; }
/* walk a hostile: the walking pose follows the distance covered, so the feet don't slide */
function march(e, dx, dz) { const x = e.x, z = e.z, K = KIND[e.k]; walkTo(e, dx, dz, 0.1); const d = Math.hypot(e.x - x, e.z - z); if (d < 1e-5) return false; const was = e.gait || 0; e.gait = was + d / K.stride * 8; e.face = Math.atan2(dz, dx); e.moved = 0.12;
  if (KIND[e.k].f !== 26 && (was >> 2) !== (e.gait >> 2)) fx('step', KIND[e.k].boss ? 1.6 : 0.9, e, KIND[e.k].boss ? 0.6 : 1.5); return true; }
/* until they notice you, hostiles pace from bay to bay */
function patrol(e, dt) { e.rest = (e.rest ?? e.i % 4) - dt; if (e.rest > 0) return;
  if (!e.goal) { const cx = Math.floor(e.x), cz = Math.floor(e.z), ways = [[1,0],[-1,0],[0,1],[0,-1]].filter(([a, b]) => !C.solid(cx + a, cz + b)); if (!ways.length) return; const on = ways.filter(([a, b]) => e.way && a === e.way[0] && b === e.way[1]), w = on.length && Math.random() < 0.6 ? on[0] : ways[Math.random() * ways.length | 0]; e.way = w; e.goal = [cx + w[0] + 0.5, cz + w[1] + 0.5]; e.time = 5; }
  const dx = e.goal[0] - e.x, dz = e.goal[1] - e.z, d = Math.hypot(dx, dz), v = KIND[e.k].v * 0.55 * dt; e.time -= dt; if (d < 0.06 || e.time < 0 || !march(e, dx / d * v, dz / d * v)) { e.goal = null; e.rest = Math.random() < 0.3 ? 1 + Math.random() * 2 : 0; } }
/* distances from the player through the halls, so hostiles that lose sight of you can still follow */
let flow = null, flowAt = -1; const queue = new Int32Array(4096);
function spread(at, far) { const w = L.w, f = new Int16Array(w * L.h).fill(-1); f[at] = 0; let n = 1; queue[0] = at; for (let i = 0; i < n; i++) { const c = queue[i]; if (f[c] > far) break; for (const s of [1, -1, w, -w]) { const k = c + s; if (f[k] < 0 && !C.solid(k % w, k / w | 0)) { f[k] = f[c] + 1; queue[n++] = k; } } } return f; }
function follow() { const at = Math.floor(g.z) * L.w + Math.floor(g.x); if (at !== flowAt) { flowAt = at; flow = spread(at, 24); } }
function chase(e, flow_ = flow) { const w = L.w, c = Math.floor(e.z) * w + Math.floor(e.x); let b = c; for (const s of [1, -1, w, -w]) if (flow_[c + s] >= 0 && (flow_[b] < 0 || flow_[c + s] < flow_[b])) b = c + s; return [b % w + 0.5 - e.x, (b / w | 0) + 0.5 - e.z]; }
function step(dt) {
  time += dt; reload -= dt; bolt -= dt; hurt -= dt; for (const e of g.foes) if (e.dead) e.dead += dt; if (g.foes.some(e => e.dead > 1.2 && !KIND[e.k].boss)) g.foes = g.foes.filter(e => !(e.dead > 1.2) || KIND[e.k].boss);
  if (sayT > 0 && (sayT -= dt) <= 0) $('say').textContent = '';
  flash = Math.max(0, flash - dt * 1.5); storm -= dt; if (storm <= 0) { storm = 9 + Math.random() * 11; if (strikes) flash = 1; thunder = 0.3 + Math.random() * 1.1; }   // one flash that fades, never a flicker, then thunder
  if (thunder > 0 && (thunder -= dt) <= 0) fx('thunder', 0.6 + C.stormAt(g.x, g.z) * 0.7, null, 0.75 + Math.random() * 0.4); if ((saveAt -= dt) <= 0) save();
  const bs = boss(), D = def(), h = g.hero, want = D.boss !== 'death' || bs?.hp === 0 ? 0 : bs ? bs.hp > 15 ? 0.45 : 0.85 : g.chime > 0 ? 0.25 : 0; blood += (want - blood) * Math.min(1, dt); if (h.hp <= 0) return; burn(dt); const {fear, lure} = rules(), reachOf = notice();
  g.a += ((key.arrowright || key.e || held.tr ? 1 : 0) - (key.arrowleft || key.q || held.tl ? 1 : 0)) * 2.3 * dt;
  let mx = stick.x + (key.d ? 1 : 0) - (key.a ? 1 : 0), my = stick.y + (key.w || key.arrowup ? 1 : 0) - (key.s || key.arrowdown ? 1 : 0); const n = Math.hypot(mx, my); if (n > 1) { mx /= n; my /= n; }
  const s = Math.sin(g.a), c = Math.cos(g.a), v = 1.7 * (1 + h.hand * 0.06) * dt; walkTo(g, (s * my + c * mx) * v, (-c * my + s * mx) * v, 0.13); const foot = bob / Math.PI | 0; bob = n > 0.1 ? bob + dt * 9 : 0; if ((bob / Math.PI | 0) > foot) fx('step', 0.8, null, 0.85 + Math.random() * 0.3);
  if (!readied && reload <= 0.12) { readied = true; fx('ready', 0.7); } if (held.fire || key[' ']) shoot();
  const gx = Math.floor(g.x), gz = Math.floor(g.z); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const i = (gz + b) * L.w + gx + a; if (!seenMap[i]) { seenMap[i] = 1; g.map.push(i); } }
  for (const p of g.props) { if (p.gone || Math.hypot(p.x - g.x, p.z - g.z) > 0.42) continue;
    if (p.t === 'cup' && h.hp < h.max) { p.gone = 1; G.heal(3); g.oil = Math.min(100, g.oil + 40); fx('goblet', 1); log(); } else if (p.t === 'key') { p.gone = 1; g.keys[p.n] = true; fx('key', 1); say(`You found the ${KEYNAME[p.n]} key.`); log(); }
    else if (p.t === 'item') { p.gone = 1; G.give(p.id); fx('key', 1, null, 0.8); say(`You found: ${ITEMS[p.id][0]}.`, 4); if (p.main) collect(); else { G.quest(); log(); } } }
  for (const [x, z, k] of L.doors) if (!g.open[k] && Math.hypot(x + 0.5 - g.x, z + 0.5 - g.z) < 0.95) { if (g.keys[k]) { g.open[k] = true; C.setDoors(g.open); flowAt = -1; fx('door', 1); say(`The ${KEYNAME[k]} lock grinds open.`); } else if (sayT <= 0) say(k ? `Locked. The gold key is the prize of a puzzle: ${D.puzzle.ask.toLowerCase()}.` : 'Locked. This door needs the silver key.', 2.5); }
  if (sayT <= 0) { const p = near(); if (p) { $('say').textContent = `Use: ${label(p)}`; } else if ($('say').textContent.startsWith('Use: ')) $('say').textContent = ''; }
  if (g.chime > 0 && !bs) { const last = D.boss === 'death' ? 12 : 3, was = Math.floor(g.chime / 0.6); g.chime += dt; const now = Math.floor(g.chime / 0.6); if (was !== now && now <= last) { fx('bell', 1.2); if (now === 1) audio?.moment('chime'); if (now === 1 || last === 12) say(last === 12 && now > 1 ? now < 12 ? `The clock strikes ${now}…` : 'Midnight.' : D.wake, last === 12 && now > 1 ? 1 : 5); }
    if (now > last + 1) { g.foes.push({...foe(L.spots.boss.x, L.spots.boss.z, D.boss, 999), awake:Math.hypot(L.spots.boss.x - g.x, L.spots.boss.z - g.z) < 9, wait:2}); fx('thunder', 1.2); flash = strikes ? 1 : 0; audio?.moment('wake'); say(`${D.bossName} waits in the throne room.`, 5); log(); } }
  if (g.q.gate && Math.hypot(L.spots.gate.x - g.x, L.spots.gate.z - 0.1 - g.z) < 0.5) { save(); return finish(); }
  follow(); if (audio && time > scoreAt) {                                       // tell the score how things stand, five times a second
    scoreAt = time + 0.2; let tension = 0, fight = false; for (const e of g.foes) { if (e.hp <= 0) continue; const i = Math.floor(e.z) * L.w + Math.floor(e.x), far = flow[i] >= 0 ? flow[i] : 99; if (e.k === 'garg') tension = Math.max(tension, e.awake && !inSight(e) ? Math.max(0, 1 - far / 9) : Math.max(0, 0.35 - far / 14)); else if (e.awake) fight ||= far < 11; else if (!e.calm) tension = Math.max(tension, 0.85 - far / 8); }
    const p = L.tint[gz * L.w + gx], T = L.spots.boss; if (!g.q.gate && Math.hypot(T.x - g.x, T.z - g.z) < 5) tension = Math.max(tension, 0.3); audio.update({tension, fight, boss:!!(bs?.hp > 0 && bs.awake), rage:!!bs && bs.hp < KIND[bs.k].hp * 0.55, hp:h.hp / h.max, grace:h.grace, chapter:g.ch < 5 ? g.ch : CHAPTERS.indexOf(D), room:p < 255 ? p - 6 : -1, window:C.stormAt(g.x, g.z), dead:false}); }
  for (const e of [...g.foes]) { if (e.hp <= 0) continue; const K = KIND[e.k], dx = g.x - e.x, dz = g.z - e.z, d = Math.hypot(dx, dz) || 1; if (d > 13 && !K.boss) { e.awake = false; continue; } const see = d < 7.5 && C.sees(e.x, e.z, g.x, g.z); e.hurt -= dt; e.wait -= dt; e.moved = (e.moved || 0) - dt; if (K.shield) { e.dazed = (e.dazed || 0) - dt; e.wise = (e.wise || 0) - dt; if (e.dazed > 0) continue; }
    if (e.k === 'garg') {                                             // stone while watched, fast while not
      if (inSight(e) && shown(e)) { if (e.crept > 0.6) lore('stone'); e.crept = 0; e.wait = Math.max(e.wait, 0.5); continue; } if (see && d < 4.5) e.awake = true; if (d > 8) e.awake = false; if (!e.awake) continue;
      e.f = d < 1.1 ? 2 : d < 2.6 ? 1 : 0; if (d > 0.45 && e.wait < 0.35) { if (inSight(e)) e.crept = (e.crept || 0) + dt; const ox = e.x, oz = e.z, t = see ? [dx, dz] : chase(e), l = Math.hypot(...t) || 1; walkTo(e, t[0] / l * K.v * dt, t[1] / l * K.v * dt, 0.12); e.grind = (e.grind || 0) - dt; if (e.grind <= 0 && (ox !== e.x || oz !== e.z)) { e.grind = 0.3; fx('scrape', 1.2, e, 0.8 + Math.random() * 0.3); } }
      if (d < K.reach && see && e.wait <= 0) { e.wait = 1.5; wound(K.hurt); } continue; }
    if (see && d < (K.boss ? Math.max(5.5, reachOf) : reachOf) && !e.awake && !e.calm) { e.awake = true; fx(K.cry, 1.3, e, K.boss ? 0.6 : 0.85 + e.i % 5 * 0.07); } if (e.awake && d > 9) e.awake = false;
    if (e.awake && !K.boss) { e.lost = !g.lamp && (!see || d > reachOf + 0.6) ? (e.lost || 0) + dt : 0; if (e.lost > 3 && d > 1.5) { e.awake = false; e.lost = 0; } }   // stay dark and they give up
    if (!e.awake && !e.calm && !K.boss && lure.includes(e.k) && seek(e, K.v * 0.85 * dt)) { if (see) lore(e.k === 'knight' ? 'knight' : 'bones'); continue; }
    if (K.blind && e.awake && !(e.atk > 0)) { e.alarm = (e.alarm || 0) - dt; e.hunts = see && (g.lamp || d < 1.2 || e.alarm > 0); if (!e.hunts) { if (!seek(e, K.v * 1.3 * dt)) patrol(e, dt); continue; } }
    if (g.lamp && fear.includes(e.k) && e.awake && see && d < 2.7) { e.nerve = (e.nerve || 0) + dt; if (e.nerve < 4) { e.atk = 0; lore('fear'); if (d < 2.3) march(e, -dx / d * K.v * 0.9 * dt, -dz / d * K.v * 0.9 * dt); continue; } if (e.nerve > 7) e.nerve = 0; } else if (!g.lamp) e.nerve = 0;
    if (!e.awake) { if (!K.boss) patrol(e, dt); continue; } e.goal = null; const rage = K.boss && e.hp < K.hp * 0.55 ? 1.4 : 1;
    if (e.atk > 0) { const was = e.atk; e.atk -= dt; if (was > 0.2 && e.atk <= 0.2) { if (e.cast) { const n = rage > 1 ? 3 : 1; for (let i = 0; i < n; i++) { const a = Math.atan2(dz, dx) + (i - (n - 1) / 2) * 0.35; g.orbs.push({x:e.x, z:e.z, dx:Math.cos(a), dz:Math.sin(a), t:0}); } fx('orb', 1.2, e); } else if (d < K.reach + 0.12 && see) wound(K.hurt); } continue; }
    if (d < K.reach && see && e.wait <= 0) { e.atk = K.f === 65 ? 0.7 : 0.55; e.cast = false; e.wait = 1.3; continue; }
    if (K.cast && see && d > 1 && e.wait <= 0) { e.atk = 0.7; e.cast = true; e.wait = 2.4 / rage; continue; }
    if (K.call) e.horn = (e.horn ?? 1) - dt; if (K.call && see && e.horn <= 0 && g.foes.filter(o => o.called && o.hp > 0).length < 3) { e.horn = 6 / rage; const a = Math.random() * 6.3, m = {...foe(e.x, e.z, K.call, g.foes.length), hp:1, awake:!K.blind, wait:1, called:1}; walkTo(m, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.1); g.foes.push(m); fx('rattle', 1.2, e); }
    if (e.hurt <= 0 && (d > K.reach * 0.8 || !see)) { const w = K.f === 26 && see ? Math.sin(time * 2.2 + e.i * 2) * 0.7 : 0, [tx, tz] = see ? [dx, dz] : chase(e), sp = K.v * rage * (e.k === 'champ' && see && d > 1.5 ? 1.5 : 1) * dt / (Math.hypot(tx, tz) || 1); march(e, (tx - tz * w) * sp, (tz + tx * w) * sp); } }
  g.orbs = g.orbs.filter(o => { o.t += dt; o.x += o.dx * dt * 2; o.z += o.dz * dt * 2; if (Math.hypot(o.x - g.x, o.z - g.z) < 0.22) { wound(1); return false; } return o.t < 5 && !C.solid(Math.floor(o.x), Math.floor(o.z)); });
}
const put = (x, y, c, h = C.H) => { if (x >= 0 && y >= 0 && x < 256 && y < h) out[y * 256 + x] = c; };
function board(o, rows, size, lift, zbuf, colours) {
  const COLS = colours ? {...COL, ...colours} : COL;
  const {t, u} = view(o); if (t < 0.12) return; const seen = Math.min(1, 0.22 + C.reachAt(o.x, o.z, t) * 2.6), h = size / t * C.F, w = h * rows[0].length / rows.length, x0 = 128 + u / t * C.F - w / 2, y0 = C.HOR + (C.EYE - lift) / t * C.F - h;
  for (let x = Math.max(0, Math.ceil(x0)); x < Math.min(256, x0 + w); x++) { if (zbuf[x] < t) continue; const i = Math.floor((x - x0) / w * rows[0].length);
    for (let y = Math.max(0, Math.ceil(y0)); y < Math.min(C.H, y0 + h); y++) { const c = COLS[rows[Math.min(rows.length - 1, Math.floor((y - y0) / h * rows.length))][i]]; if (c) put(x, y, seen >= 1 || c === COL.w || c === COL.y || C.grain[(y & 31) << 5 | x & 31] < seen ? c : COL.k); } }
}
/* a pre-rendered hostile: scaled, lit by the room, then dithered on the same grid as the walls */
function figure(e, zbuf) {
  const {t, u} = view(e), K = KIND[e.k]; if (t < 0.14 || !sheet || e.dead > 1) return;
  const h = K.size / t * C.F, w = h * 2 / 3, skin = K.skin || SKIN, float = K.f === 26 ? 0.02 + (calm ? 0 : Math.sin(time * 2 + (e.i || 0)) * 0.015) : 0, x0 = 128 + u / t * C.F - w / 2, y0 = C.HOR + (C.EYE - float) / t * C.F - h;
  let f = K.f, mirror = false;
  if (K.still) f += calm ? 0 : Math.floor(time * 5) % K.still; else if (e.k === 'garg') f += e.f; else if (e.atk > 0) f += (K.front ? 8 : 24) + (e.atk > 0.2 ? 0 : 1);
  else { f += e.moved > 0 ? e.gait & 7 : 0; if (!K.front) { const dx = g.x - e.x, dz = g.z - e.z, d = Math.hypot(dx, dz), c = Math.cos(e.face), s = Math.sin(e.face), toward = (c * dx + s * dz) / d; mirror = c * Math.cos(g.a) + s * Math.sin(g.a) < 0; f += toward > 0.6 ? 0 : toward < -0.6 ? 16 : 8; if (toward > 0.6) mirror = false; } }
  const lit = Math.min(1.25, C.reachAt(e.x, e.z, t) * 2.7 + flash * 0.2), add = e.hurt > 0.1 ? 0.9 : e.dazed > 0 ? 0.6 : 0;
  for (let x = Math.max(0, Math.ceil(x0)); x < Math.min(256, x0 + w); x++) { if (zbuf[x] < t) continue; const i0 = Math.min(63, (x - x0) / w * 64 | 0), ix = mirror ? 63 - i0 : i0;
    for (let y = Math.max(0, Math.ceil(y0)); y < Math.min(C.H, y0 + h); y++) { const iy = Math.min(95, (y - y0) / h * 96 | 0), v = sheet[iy * SHEETW + f * 64 + ix]; if (!v) continue;
      let mat = v >> 5, b = (v & 31) / 30 * 3; if (e.dead) { const q = ((ix * 73 ^ iy * 151) * 37 & 255) / 255 * 0.7 + (95 - iy) / 95 * 0.3; if (q < e.dead) continue; if (q < e.dead + 0.09) { mat = 7; b = 3; } }
      put(x, y, skin[mat][Math.max(0, Math.min(3, Math.floor((mat === 7 ? b : b * lit + add) + C.grain[(y & 31) << 5 | x & 31])))]); } }
}
function glow(o, zbuf) { const {t, u} = view(o); if (t < 0.12) return; const r = 0.07 / t * C.F, cx = 128 + u / t * C.F, cy = C.HOR + 0.02 / t * C.F; for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x - cx, y - cy) / r; if (d < 1 && zbuf[x] > t) { const b = 3.4 * (1 - d) + C.grain[(y & 31) << 5 | x & 31]; if (b > 0.7) put(x, y, SKIN[b > 2.3 ? 7 : 3][Math.min(3, Math.floor(b))]); } } }
/* ---------- your hands: crossbow, lamp and glove. Modelled once as rounded forms under the figures' own light, kept as material * 32 + brightness,
   then lit by wherever you stand and dithered on the same grid as the walls ---------- */
const HELD = [null, [0x0d0b1a,0x4a2418,0xa05a2a,0xf0b860], [0x0d0b1a,0x3a2018,0x80502e,0xd09a62], [0x0d0b1a,0x343c4c,0x76849a,0xd4e2ec], [0x120c08,0x5c4420,0xb8923c,0xffeeb0], [0x0d0b1a,0x3a1030,0x7a2448,0xc8607a], [0x0d0b1a,0x5e2c20,0xe08a30,0xffe9a0], [0x0d0b1a,0x3f9a8c,0x9ff0d0,0xf4fff4]].map(p => p && p.map(rgba));   // wood, leather, steel, brass, sleeve, flame, spark
const WOOD = 1, HIDE = 2, STEEL = 3, BRASS = 4, SLEEVE = 5, FLAME = 6, SPARK = 7;
/* brightness of a surface facing (x, y up, z towards you), lit from the upper left like every figure */
const facing = (x, y, z, shine = 0) => { const n = Math.hypot(x, y, z) || 1, d = Math.max(0, (-0.51 * x + 0.65 * y + 0.56 * z) / n); return 0.14 + 0.72 * d + shine * d ** 14; };
function model(w, h, at) { const s = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const r = at(x + 0.5, y + 0.5); if (r) s[y * w + x] = r[0] << 5 | Math.max(0, Math.min(30, Math.round(r[1] * 30))); } return {s, w, h}; }
/* a rounded limb from a to b */
const limb = (x, y, ax, ay, bx, by, ra, rb) => { const dx = bx - ax, dy = by - ay, k = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), r = ra + (rb - ra) * k, u = (x - ax - dx * k) / r, v = (y - ay - dy * k) / r, q = u * u + v * v; return q < 1 ? facing(u, -v, Math.sqrt(1 - q)) : -1; };
const BOW = model(96, 64, (X, y) => {
  const x = X - 48, a = Math.abs(x), arc = 14 + x * x / 95, thick = 3.6 - a * 0.045, v = (y - arc) / thick, w = 4.5 + (y - 8) * 0.17, u = x / w;
  if (a < 9 && Math.abs(y - 15 - a * 0.25) < 5.5 && Math.abs(v) < 1.5) return [HIDE, facing(x / 12, -v * 0.7, 0.7) * (((x + y) % 3 + 3) % 3 < 1 ? 0.45 : 1)];        // the lashing
  if (a < 43 && Math.abs(v) < 1) return [STEEL, facing(x / 60, -v, Math.sqrt(1 - v * v), 0.5)];
  if (y > 8 && Math.abs(u) < 1) { if (a < 1.3) return [WOOD, 0.06]; const grain = 0.1 * Math.sin(y * 0.55 + Math.sin(x * 1.7) * 2.2) + 0.05 * Math.sin(x * 4 + y * 0.12); return [WOOD, (Math.abs(u) < 0.62 ? facing(0, 0.75, 0.6) * 0.86 : facing(u < 0 ? -0.9 : 0.9, 0.3, 0.5)) + grain - (a < 2.4 ? 0.25 : 0)]; } });
const LANTERN = model(90, 82, (X, y) => { const x = X - 14;   // 14 spare columns, so the sleeve always runs off the edge of the picture
  /* the glove: fingers closed round the ring, thumb across them */
  let b = Math.max(limb(x, y, 41, 25, 55, 23, 4.2, 3.6), -1); for (let i = 0; i < 4; i++) { const f = limb(x, y, 43 + i * 4, 15 + i * 0.7, 43.5 + i * 4, 24 + i * 0.4, 2.9, 2.5); if (f > 0 && b < 0 || f > 0 && y < 23) b = f; } if (b < 0) b = limb(x, y, 38, 21, 46, 20, 8.5, 7); if (b > 0) return [HIDE, b];
  b = limb(x, y, 30, 27, 37, 22, 8.6, 7.6); if (b > 0) return [HIDE, b * 0.85]; b = limb(x, y, -18, 71, 27, 30, 17, 9.5); if (b > 0) return [SLEEVE, b * (0.86 + 0.14 * Math.sin((x - y) * 0.42 + Math.sin(x * 0.2) * 2))];
  const u0 = x - 49, ring = Math.abs(Math.hypot(u0, (y - 32) * 0.9) - 7); if (y < 34 && ring < 1.3) return [STEEL, facing(u0 / 7, 0.6, 0.6, 0.4)];
  /* the lamp, turned on a lathe: how wide it is at each height, and how the surface leans there */
  const part = y < 33 ? null : y < 36 ? [3, 0.2] : y < 44 ? [3 + (y - 36) * 1.35, 0.8] : y < 47 ? [15, 0] : y < 67 ? [12, 0] : y < 70 ? [15, 0.2] : y < 75 ? [13.5, -0.4] : y < 78 ? [11, -0.6] : null; if (!part) return; const u = u0 / part[0]; if (Math.abs(u) >= 1) return; const z = Math.sqrt(1 - u * u);
  if (y >= 47 && y < 67) { const turn = Math.asin(u) / Math.PI * 4 + 0.5, bar = Math.abs(turn - Math.round(turn)); if (bar > 0.13) return [FLAME, 0.5]; return [BRASS, facing(u, 0, z, 0.4) * 0.8]; }
  if (y > 37 && y < 43 && Math.abs((u * 3.2 % 1 + 1) % 1 - 0.5) < 0.16) return [BRASS, 0.05];
  return [BRASS, facing(u, part[1], z, 0.5) * (y > 43.9 && y < 45 || y > 66.9 && y < 68 ? 1.15 : 0.95)]; });
let handL = 0.5;   // how much light falls on your hands, eased as you walk
const tone = (x, y, m, b) => put(x, y, HELD[m][Math.max(0, Math.min(3, Math.floor(b * 3 + C.grain[(y & 31) << 5 | x & 31])))]);
function hold(m, x0, y0, special) {
  const lx = 71, ly = 166; for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) { const v = m.s[j * m.w + i]; if (!v) continue; const x = x0 + i, y = y0 + j, k = v >> 5; if (k === FLAME) { special(x, y, i, j); continue; }
    tone(x, y, k, (v & 31) / 30 * (0.42 + handL * 0.95 + lampV * 0.5 * Math.max(0, 1 - Math.hypot(x - lx, y - ly) / 95))); } }
function bow() {
  const sway = calm ? 0 : Math.round(Math.sin(bob) * 3), dip = (calm ? 0 : Math.round(Math.abs(Math.cos(bob)) * 2)) + (reload > 0.3 ? 7 : 0), bx = 128 + sway, by = 140 + dip, cocked = reload <= 0.12, lit = 0.5 + handL * 0.8;
  hold(BOW, bx - 48, by - 8); const tip = by + 6 + 42 * 42 / 95;
  for (let x = -42; x <= 42; x++) { const y = Math.round(cocked ? by + 36 - Math.abs(x) / 42 * (by + 36 - tip) : tip - (1 - Math.abs(x) / 42) * 2); tone(bx + x, y, HIDE, 0.95 * lit); if (cocked) tone(bx + x, y + 1, HIDE, 0.12); }
  if (cocked) for (let y = by - 9; y < by + 36; y++) { const head = y < by - 1, w = head ? (y - by + 9) / 3.2 : 1.4; for (let x = -Math.floor(w); x <= w; x++) tone(bx + x, y, head ? STEEL : y > by + 27 ? SLEEVE : WOOD, (head ? facing(x / 3, 0.5, 0.6, 0.5) + 0.15 : x < 0 ? 0.85 : x ? 0.25 : 0.62) * lit); }
  if (bolt > 0) { const f = 1 - bolt / 0.14, y = Math.round(by - 6 - f * (by - 6 - C.HOR)), r = 6 * (1 - f) + 2; for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const d = Math.hypot(i, j) / r; if (d < 1) { const b = 1.25 * (1 - d); if (b * 3 + C.grain[(y + j & 31) << 5 | 128 + i & 31] >= 1) tone(128 + i, y + j, SPARK, b); } } }
  for (const [x, y] of [[-5,0],[-4,0],[-3,0],[3,0],[4,0],[5,0],[0,-5],[0,-4],[0,-3],[0,3],[0,4],[0,5]]) put(128 + x, C.HOR + y, COL.w);
}
/* the lamp in your left hand, with a little light spilling into the air around it */
function lantern() {
  const sw = calm ? 0 : Math.round(Math.sin(bob + 0.6) * 3), x0 = sw - 10, y0 = C.H - 80 + (calm ? 0 : Math.round(Math.abs(Math.cos(bob)) * 2)), cx = x0 + 63, cy = y0 + 58, fl = calm ? 1 : 1 + 0.07 * Math.sin(time * 11) * Math.sin(time * 4.3);
  if (lampV > 0.05) for (let y = cy - 34; y < Math.min(C.H, cy + 34); y++) for (let x = Math.max(0, cx - 34); x < cx + 34; x++) { const d = Math.hypot(x - cx, y - cy) / 34; if (d < 1 && C.grain[(y & 31) << 5 | x & 31] > 1 - 0.42 * lampV * fl * (1 - d)) put(x, y, HELD[FLAME][2]); }
  hold(LANTERN, x0, y0, (x, y, i, j) => { const u = (i - 62.5) / 12, q = Math.hypot((i - 62.5) / (2.6 + 3.5 * lampV), (j - 59) / (4.5 + 5 * lampV)); tone(x, y, FLAME, Math.max(1.35 - q * 0.8, (0.12 + lampV * 0.72) * (1 - 0.35 * u * u)) * fl); });
}
/* map marks shared by the small and the full map */
const marks = () => { const D = def(), m = []; for (const p of g.props) { if (p.gone) continue; const known = seenMap[Math.floor(p.z) * L.w + Math.floor(p.x)]; if (p.t === 'item' && p.main || p.t === 'word' && !p.read) m.push([p, COL.y]); else if (known && ['npc', 'bells', 'lamps', 'scales'].includes(p.t)) m.push([p, COL.w]); else if (known && (p.t === 'key' || p.t === 'item')) m.push([p, COL.s]); } const b = boss(); if (b?.hp > 0) m.push([b, COL.r]); if (g.q.gate) m.push([L.spots.gate, COL.l]); return m; };
const cellCol = (x, z) => { const i = z * L.w + x; if (!seenMap[i]) return 0; if (!L.open[i]) return L.garden[i] ? COL.g : 0; const d = L.doors.find(q => q[0] === x && q[1] === z); return d && !g.open[d[2]] ? d[2] ? COL.y : COL.s : L.carpet[i] ? COL.m : COL.o; };
function hud() {
  for (let y = C.H; y < 240; y++) for (let x = 0; x < 256; x++) put(x, y, y < C.H + 2 ? COL.o : COL.k, 240); const h = g.hero, gap = Math.min(17, 180 / h.max), cw = gap < 12 ? 4 : 6;
  for (let i = 0; i < h.max; i++) { const x0 = Math.round(12 + i * gap), lit = i < h.hp; for (let y = 0; y < 18; y++) for (let x = 0; x < cw; x++) put(x0 + x, 214 + y, lit ? x < 2 ? COL.w : COL.s : COL.d, 240); for (let x = -1; x <= cw; x++) put(x0 + x, 232, lit ? COL.y : COL.d, 240);
    if (lit) for (let y = 0; y < 9; y++) { const w = (y < 5 ? y / 2 : (9 - y) / 1.5) * cw / 6; for (let x = 0; x < cw; x++) if (Math.abs(x - cw / 2 + 0.5) <= w) put(x0 + x, 204 + y, y > 5 && Math.abs(x - cw / 2 + 0.5) < 1 ? COL.w : COL.y, 240); } }
  for (let y = 196; y < 201; y++) for (let x = 0; x < 150; x++) { const edge = y === 196 || y === 200 || !x || x === 149; put(12 + x, y, edge ? COL.d : x - 1 < g.oil * 1.48 ? g.lamp ? COL.y : COL.o : COL.k, 240); }   // oil
  const cx = Math.floor(g.x), cz = Math.floor(g.z), X = 200, Y = 197; for (let z = -7; z < 7; z++) for (let x = -8; x < 9; x++) { const q = cx + x < 0 || cz + z < 0 || cx + x >= L.w || cz + z >= L.h ? 0 : cellCol(cx + x, cz + z); if (q) for (let k = 0; k < 9; k++) put(X + (x + 8) * 3 + k % 3, Y + (z + 7) * 3 + (k / 3 | 0), q, 240); }
  const dot = (o, c) => { const x = Math.max(X, Math.min(X + 48, X + Math.floor((o.x - cx + 8) * 3))), y = Math.max(Y, Math.min(Y + 39, Y + Math.floor((o.z - cz + 7) * 3))); for (let k = 0; k < 9; k++) put(x - 1 + k % 3, y - 1 + (k / 3 | 0), c, 240); };
  marks().forEach(([o, c]) => dot(o, c)); g.foes.forEach(e => { if (e.hp > 0 && e.awake && e.k !== 'garg' && !KIND[e.k].boss && Math.abs(e.x - g.x) < 8 && Math.abs(e.z - g.z) < 7) dot(e, COL.l); }); dot(g, COL.w); dot({x:g.x + Math.sin(g.a) * 0.9, z:g.z - Math.cos(g.a) * 0.9}, COL.r);
  const b = boss(), full = b && Math.round(KIND[b.k].hp * (1 + 0.16 * Math.min(12, g.ch))); if (b?.hp > 0 && b.awake) for (let y = 6; y < 13; y++) for (let x = 48; x < 208; x++) { const edge = y === 6 || y === 12 || x === 48 || x === 207; put(x, y, edge ? COL.k : (x - 49) / 158 < b.hp / full ? SKIN[3][y < 9 ? 3 : 2] : COL.k); }
}
function bigMap() { const s = Math.floor(186 / L.h), X = 128 - (L.w * s >> 1), Y = 96 - (L.h * s >> 1); for (let y = 0; y < C.H; y++) for (let x = 0; x < 256; x++) if (x + y & 1 || y & 1) out[y * 256 + x] = COL.k;
  for (let z = 0; z < L.h; z++) for (let x = 0; x < L.w; x++) { const q = cellCol(x, z); if (q) for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(X + x * s + i, Y + z * s + j, q); }
  const dot = (o, c) => { const x = X + Math.floor(o.x * s), y = Y + Math.floor(o.z * s); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4) put(x + i, y + j, Math.abs(i) === 2 || Math.abs(j) === 2 ? COL.k : c); }; marks().forEach(([o, c]) => dot(o, c)); if (calm || time % 0.8 < 0.55) dot(g, COL.r); }
function draw() {
  // torch flicker, lightning and the Red Death's light change only the palettes, never the tiles
  const fl = calm ? 1 : 0.96 + 0.04 * Math.sin(time * 11) * Math.sin(time * 4.3), toWhite = [0.5, 0.15, 0.95, 0.1, 0.35, 0.95, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3], toRed = [0.75, 0.15, 0, 0, 0.6, 0, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3, 0.3];
  BASE.forEach((pal, p) => pal.forEach((c, i) => { let R = c & 255, Gr = c >> 8 & 255, B = c >> 16 & 255; if (p === 1 || p === 4) { R *= fl; Gr *= fl; B *= fl; }
    const q = blood * toRed[p] * (i ? 1 : 0.3), l = (R + Gr + B) / 3; R += (l * 1.7 - R) * q; Gr += (l * 0.35 - Gr) * q; B += (l * 0.45 - B) * q; const k = flash * toWhite[p] * [0.03, 0.3, 0.75, 1][i]; R += (235 - R) * k; Gr += (240 - Gr) * k; B += (255 - B) * k; PAL[p][i] = pal32[p * 4 + i] = (0xff000000 | Math.min(255, B) << 16 | Math.min(255, Gr) << 8 | Math.min(255, R)) >>> 0; }));
  const glowV = Math.round(lampV * 6) / 6, small = lib.size === 4, now = [g.x, g.z, g.a, level, g.open, g.ch, g.seed, flash > 0.3, glowV].join(); C.storm(flash > 0.3); C.setLamp(glowV);
  if (now !== stamp) { frame = C.render(g, [1, 2, 4][level], small); Object.assign(frame, small ? C.match4(lib) : C.match(lib, g.tol >> 1)); stamp = now; }   // standing still costs almost nothing
  const {zbuf, ids, pals} = frame; C.blit(out, lib, ids, pals, pal32, small ? 4 : 8); if (grid) for (let y = 0, m = small ? 3 : 7; y < C.H; y++) for (let x = 0; x < 256; x++) if (!(x & m) || !(y & m)) out[y * 256 + x] = COL.k;
  const close = o => Math.abs(o.x - g.x) < 14 && Math.abs(o.z - g.z) < 14, list = [], item = (p, art, size, lift, colours) => list.push([p, () => board(p, art, size, lift, zbuf, colours)]), hover = calm ? 0 : Math.sin(time * 3) * 0.02;
  for (const e of g.foes) if ((e.hp > 0 || e.dead < 1) && close(e)) list.push([e, () => figure(e, zbuf)]); for (const o of g.orbs) list.push([o, () => glow(o, zbuf)]);
  for (const p of L.candles) if (close(p)) item(p, STAND, 0.4, 0, {F:calm || (time * 9 + p.x * 3 | 0) % 7 ? COL.y : COL.o, f:COL.w});
  for (const p of g.props) { if (p.gone || !close(p)) continue; if (p.k) list.push([p, () => figure(p, zbuf)]); else if (p.t === 'cup') item(p, CUP, 0.16, 0.02); else if (p.t === 'key') item(p, KEYART[p.n], 0.08, 0.16 + hover); else if (p.t === 'item') item(p, LOOK[p.id], 0.15, 0.14 + hover); else if (p.t === 'bells') item(p, BELL, 0.32, 0.12); else if (p.t === 'scales') item(p, SCALES, 0.36, 0);
    else if (p.t === 'lamps') { const lit = g.q.puzzle || g.seq.includes(p.n), c = ROOMCOL[p.n]; item(p, LAMP, 0.4, 0, {X:c, F:lit ? c : 0, f:lit ? COL.w : 0}); } }
  list.sort((a, b) => view(b[0]).t - view(a[0]).t).forEach(i => i[1]()); if (g.hero.hp > 0 && !mapOn) { bow(); lantern(); }
  if (hurt > 0) for (let y = 0; y < C.H; y++) for (let x = 0; x < 256; x++) if (Math.min(x, 255 - x, y, 191 - y) < 12 && x + y & 1) put(x, y, COL.r);
  if (mapOn) bigMap(); hud(); ctx.putImageData(img, 0, 0); return ids;
}
let busy = false, stamp = '', dither = 'bayer4', seenFor = ''; const shelf = {};   // shelf: libraries already cut this visit
const ABOUT = { bayer4:'The default: a tidy woven grid. Calm in motion.', bayer2:'Coarser and louder, like the earliest home computers.', bayer8:'A finer weave than the default, with smoother light.', dots:'Newspaper print. Needs the fewest tiles of any pattern.', lines:'Slanted strokes, like a Victorian book plate. As calm as the default.', blue:'Film grain, with no pattern to spot. Needs nearly twice the tiles.', steady:'Atkinson, guided by faint engraved lines so it shimmers about half as much.', atkinson:'Bill Atkinson’s method from the early Macintosh. Crisp and clean, but it shimmers as you turn.', floyd:'The most accurate light, and the most shimmer.', none:'Bare shades with no speckle. This is what dithering hides.' };
async function survey() {   // only needed when the slider or tile size leaves the ready-made library
  if (seenFor === dither) return; seen.clear(); seen4.clear(); busy = true; C.storm(false); let n = 0; for (const p of C.poses(160)) { C.survey(seen, p); C.survey4(seen4); C.setDoors([n & 1, n & 1]); if (++n % 8 === 0) { $('msg').textContent = `Cutting new tiles… ${n} of 160 views`; await new Promise(r => setTimeout(r)); } }
  C.setDoors(g.open); seenFor = dither; busy = false; $('msg').textContent = '';
}
async function rebuild() {
  if (busy) return; const small = g.size === 4, r = $('tol'), v = small ? g.tol4 : g.tol;
  [r.min, r.max, r.step] = small ? [2, 8, 1] : [20, 48, 4]; r.value = v; $('tolv').textContent = v; for (const s of [4, 8]) $('s' + s).setAttribute('aria-pressed', g.size === s);
  const slot = [dither, g.size, v].join(); $('about').textContent = ABOUT[dither]; $('dith').value = dither;
  if (shelf[slot]) { lib = shelf[slot]; C.forget(); } else if (small && v === 4 && dither === 'bayer4') { const b = Uint8Array.from(atob(LIBRARY4), c => c.charCodeAt(0)); lib = C.buildLibrary4(new Int32Array(b.buffer), -1); }
  else { await survey(); lib = small ? C.buildLibrary4(C.common(seen4), v) : C.buildLibrary(seen, v); } shelf[slot] = lib; stamp = '';
  $('nlib').textContent = lib.tiles.length.toLocaleString('en'); $('nkb').textContent = Math.max(1, Math.round(lib.tiles.length * (small ? 4 : 16) / 1024)) + ' KB';
}
/* speed: 0 full detail, 1 half, 2 quarter at 30 frames a second. Auto steps down when frames take too long to work out */
const pal32 = new Uint32Array(52), SPEEDS = ['auto', 'full', 'fast', 'fastest']; let frame, level = 0, mode = 0, work = 0, counted = 0, last = 0, statAt = 0, onScreen = true;
function setSpeed(m) { mode = m; level = m ? m - 1 : 0; work = counted = 0; $('speed').textContent = 'Speed: ' + SPEEDS[m]; try { localStorage.setItem('castle-speed', m); } catch {} }
new IntersectionObserver(e => onScreen = e[0].isIntersecting).observe($('screen'));
function loop(t) {
  requestAnimationFrame(loop); if (busy || !lib || !onScreen || paused()) { last = t; return; } if (level === 2 && t - last < 30) return;
  const t0 = performance.now(); let dt = Math.min(0.2, (t - last) / 1000 || 0); last = t; for (; dt > 0.001; dt -= 0.05) step(Math.min(0.05, dt));   // slow frames are split, so the game keeps its pace
  const ids = draw(); work += performance.now() - t0;
  if (++counted === 45) { if (!mode && work / 45 > 11 && level < 2) { level++; $('speed').textContent = `Speed: auto (${SPEEDS[level + 1]})`; } work = counted = 0; }
  if (t > statAt) { const u = new Set(); for (let i = 0; i < ids.length; i++) u.add(ids[i] >> 2); $('nscr').textContent = u.size; statAt = t + 1000; }
}
/* menus: up and down move the selection, Enter picks it. A key still held from the game, or pressed just as the menu appears, picks nothing */
let menuAt = 0, menuShut = 0; function choose(e, k) {
  const all = [...$('opts').children], at = all.indexOf(document.activeElement), step = {arrowdown:1, s:1, arrowup:-1, w:-1}[k]; if (+k > 0) { if (!e.repeat) all[k - 1]?.click(); return; }
  if (step && all.length > 1) { e.preventDefault(); all[at < 0 ? 0 : (at + step + all.length) % all.length].focus(); }
  if (k !== 'enter' && k !== ' ') return; if (e.repeat || performance.now() - menuAt < 500) return e.preventDefault(); if (k === 'enter') { e.preventDefault(); all[Math.max(0, at)]?.click(); }
}
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (e.ctrlKey || e.metaKey) return; if ($('dlg').open) return choose(e, k); if (!e.repeat && (k === 'f' || k === 'enter' && !e.target.matches?.('button,input,select'))) { e.preventDefault(); use(); } if (k === 'm') $('mapb').click(); if (k === 'escape') setFull(false); if (!e.repeat && !e.target.matches?.('input,select')) { if (k === 'l') setLamp(!g.lamp); if (k === 'v') setFull(!full); } if (e.target.matches?.('input') || (e.target.matches?.('button') && (k === ' ' || k === 'enter'))) return; key[k] = true; if (k === ' ' || k.startsWith('arrow')) e.preventDefault(); });
addEventListener('keyup', e => key[e.key.toLowerCase()] = false);
addEventListener('click', e => { if (e.detail && e.target.matches?.('button')) e.target.blur(); });   // so Space fires again after a tap
addEventListener('blur', () => { key = {}; held = {}; });
for (const b of ['tl', 'tr', 'fire']) { const el = $(b); el.onpointerdown = e => { held[b] = true; try { el.setPointerCapture(e.pointerId); } catch {} }; el.onpointerup = el.onpointercancel = el.onblur = () => held[b] = false; el.oncontextmenu = e => e.preventDefault(); el.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { held[b] = true; e.preventDefault(); } }; el.onkeyup = () => held[b] = false; }
const move = e => { const r = $('stick').getBoundingClientRect(); let x = (e.clientX - r.x - 64) / 42, y = (e.clientY - r.y - 64) / 42; const n = Math.max(1, Math.hypot(x, y)); stick.x = x / n; stick.y = -y / n; $('knob').style.transform = `translate(${x / n * 38}px,${y / n * 38}px)`; };
$('stick').onpointerdown = e => { try { $('stick').setPointerCapture(e.pointerId); } catch {} stick.on = true; move(e); }; $('stick').onpointermove = e => stick.on && move(e);
$('stick').onpointerup = $('stick').onpointercancel = () => { stick.on = false; stick.x = stick.y = 0; $('knob').style.transform = ''; };
let look = null; $('screen').onpointerdown = e => { look = {x:e.clientX, moved:0}; try { $('screen').setPointerCapture(e.pointerId); } catch {} };
$('screen').onpointermove = e => { if (!look) return; const d = e.clientX - look.x; look.x = e.clientX; look.moved += Math.abs(d); if (!paused() && g.hero.hp > 0) g.a += d * 0.009; };
$('screen').onpointerup = () => { if (look && look.moved < 6) shoot(); look = null; }; $('screen').onpointercancel = () => look = null;

/* full screen: the page itself becomes the game. Where the browser allows it the bars go too; elsewhere (iPhones, some frames) the game still fills the page */
let full = false; function setFull(v) { if (v === full) return; full = v; document.body.classList.toggle('full', v); const d = document, r = d.documentElement; try { if (v) (r.requestFullscreen || r.webkitRequestFullscreen)?.call(r)?.catch?.(() => {}); else if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d)?.catch?.(() => {}); } catch {} document.activeElement?.blur?.(); if (!v) $('fs').scrollIntoView({block:'nearest'}); }
$('fs').onclick = () => setFull(true); $('exit').onclick = () => setFull(false); $('map2').onclick = () => $('mapb').click(); $('jour2').onclick = journal; $('lamp').onclick = () => setLamp(!g.lamp);
for (const n of ['', 'webkit']) document.addEventListener(n + 'fullscreenchange', () => { if (!document.fullscreenElement && !document.webkitFullscreenElement) setFull(false); });
$('grid').onclick = () => $('grid').setAttribute('aria-pressed', grid = !grid);
$('snd').onclick = () => { $('snd').setAttribute('aria-pressed', sound = !sound); wantSound(); };
$('mus').onclick = () => { $('mus').setAttribute('aria-pressed', tune = !tune); wantSound(); };
$('mapb').onclick = () => $('mapb').setAttribute('aria-pressed', mapOn = !mapOn);
function setStrikes(v) { strikes = v; $('bolt').setAttribute('aria-pressed', v); $('bolt').textContent = v ? 'Lightning: on' : 'Lightning: off'; }
{ let v = null; try { v = localStorage.getItem('castle-lightning'); } catch {} setStrikes(v === null ? !calm : v === '1'); }
$('bolt').onclick = () => { setStrikes(!strikes); if (strikes) storm = 0.4; try { localStorage.setItem('castle-lightning', +strikes); } catch {} };
$('jour').onclick = journal; $('use').onclick = use; $('speed').onclick = () => setSpeed((mode + 1) % 4);
document.addEventListener('visibilitychange', () => { if (document.hidden && g?.hero.hp > 0) save(); if (actx) document.hidden ? actx.suspend() : actx.resume(); });
$('dlg').addEventListener('cancel', e => e.preventDefault());
{ const add = (label, kind) => { const o = document.createElement('optgroup'); o.label = label; for (const d of C.DITHERS) if (kind(d)) o.append(new Option(d.name, d.id)); $('dith').append(o); }; add('Patterns', d => d.kind === 'map' && d.id !== 'none'); add('Spreading the error', d => d.kind === 'spread'); add('Off', d => d.id === 'none');
  try { dither = C.setDither(localStorage.getItem('castle-dither') || 'bayer4'); } catch {} }
$('dith').onchange = () => { if (busy) { $('dith').value = dither; return; } dither = C.setDither($('dith').value); try { localStorage.setItem('castle-dither', dither); } catch {} $('dith').blur(); if (!mode) setSpeed(0); if (lib) rebuild(); };
for (const s of [4, 8]) $('s' + s).onclick = () => { if (busy) return; g.size = s; if (lib) rebuild(); };
$('tol').oninput = () => $('tolv').textContent = $('tol').value; $('tol').onchange = () => { if (busy) return; g[g.size === 4 ? 'tol4' : 'tol'] = +$('tol').value; if (lib) rebuild(); };
$('seedf').onsubmit = e => { e.preventDefault(); const s = cleanSeed($('seed').value) || newSeed(), k = +$('big').value; chat({title:'Raise a new castle?', text:`Seed “${s}”. This replaces your current run.`, opts:[['Raise it', () => { $('seed').value = ''; startChapter(0, s, k, hero0()); $('screen').scrollIntoView({block:'center'}); }], ['Keep playing', null]]}); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(g.seed); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Couldn’t copy'; } setTimeout(() => $('copy').textContent = 'Copy seed', 1500); };
/* ---------- figures on the page and in conversations ---------- */
function paintFigure(c, f, skin, bust) { const x = c.getContext('2d'), h = bust ? 100 : 192, im = x.createImageData(128, h), o = new Uint32Array(im.data.buffer); c.width = 128; c.height = h; for (let y = 0; y < h; y++) for (let i = 0; i < 128; i++) { const v = sheet[((y >> 1) + (f === 93 ? 14 : f === 97 && bust ? 24 : 0)) * SHEETW + f * 64 + (i >> 1)]; if (v) o[y * 128 + i] = skin[v >> 5][Math.min(3, Math.floor((v & 31) / 10 + BAY[(y & 3) * 4 + (i & 3)]))]; } x.putImageData(im, 0, 0); }
function portraits() {
  const all = [...document.querySelectorAll('[data-f]')], shown = new Set(); let k = 0;
  const paint = c => { const x = c.getContext('2d'), im = x.createImageData(128, 192), o = new Uint32Array(im.data.buffer), base = +c.dataset.f, f = (base === 54 || base === 91 || base === 92 ? base : base === 93 ? 93 + k % 4 : base + k % 8) * 64;
    for (let y = 0; y < 192; y++) for (let i = 0; i < 128; i++) { const v = sheet[(y >> 1) * SHEETW + f + (i >> 1)]; if (v) o[y * 128 + i] = SKIN[v >> 5][Math.min(3, Math.floor((v & 31) / 10 + BAY[(y & 3) * 4 + (i & 3)]))]; } x.putImageData(im, 0, 0); };
  all.forEach(paint); if (calm) return; const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? shown.add(e.target) : shown.delete(e.target))); all.forEach(c => io.observe(c));
  setInterval(() => { if (!shown.size || document.hidden) return; k++; shown.forEach(c => { if (!['54', '91', '92'].includes(c.dataset.f)) paint(c); }); }, 130);
}
function boot(saved) {
  const pic = new Image(); pic.onload = () => { const c = document.createElement('canvas'); c.width = SHEETW; c.height = 96; const x = c.getContext('2d', {willReadFrequently:true}); x.drawImage(pic, 0, 0); const d = x.getImageData(0, 0, SHEETW, 96).data; sheet = new Uint8Array(SHEETW * 96); for (let i = 0; i < sheet.length; i++) sheet[i] = d[i * 4]; portraits(); if (!g) begin(saved); }; pic.src = HOSTILE_SHEET;
  try { setSpeed((+localStorage.getItem('castle-speed') || 0) & 3); } catch {}
}
function resume(s) { g = s; raise(); for (const p of g.props) if (p.t === 'word' && p.read) C.setFace(p.wall, 9); if (g.q.gate) C.setFace(L.spots.gate.wall, 10); log(); }
function begin(saved) {
  let old = saved?.g?.v >= 4 ? saved.g : null, hash = cleanSeed(location.hash.slice(1)); if (!/-\d+$/.test(hash)) hash = ''; const live = !!old; if (!old) try { const s = JSON.parse(localStorage.getItem('castle-run')); if (s?.v >= 4 && s.hero.hp > 0) old = s; } catch {}
  if (old && hash && hash !== old.seed) old = null; if (old && old.v < 6) {   // saved in a castle from before the rooms were replanned: keep the hero, start the chapter afresh
    startChapter(old.ch, old.seed, old.scale, JSON.parse(old.start)); }
  else if (old) { resume(old); if (!live) chat({title:'The Lamplighter', small:`Seed ${g.seed}`, text:`Your light is still burning in chapter ${g.ch + 1}, ${def().name}.`, opts:[['Go on', null], ['Begin a new castle', () => startChapter(0, newSeed(), 1, hero0())]]}); } else startChapter(0, hash || newSeed(), 1, hero0());
  $('msg').textContent = ''; rebuild().then(() => requestAnimationFrame(loop));
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({g})); hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
