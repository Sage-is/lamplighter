/* Added to a served copy of game.js by common.py, inside its scope, so tests can reach the game's own functions. T is a set of handles; BOT plays the whole story. */
window.T={setLamp,levelUp,lv:v=>{lampV=v},get g(){return g},get L(){return L},step,draw:()=>{stamp='';draw()},use,shoot,stop:()=>{busy=true},rl:()=>{reload=0},fl:v=>{flash=v;storm=99},startChapter,hero0,resume,raise,near};
window.BOT=async(seed,kind,scale)=>{const out=[],dlg=document.getElementById('dlg'),opts=()=>[...document.getElementById('opts').children],click=t=>{const b=opts().find(b=>b.textContent.includes(t));if(!b)throw Error('no option '+t+' in '+opts().map(b=>b.textContent));b.click()};
 const reach=()=>{const w=L.w,s=new Set([Math.floor(g.z)*w+Math.floor(g.x)]);for(const c of s)for(const k of [c+1,c-1,c+w,c-w])if(!C.solid(k%w,k/w|0))s.add(k);return s};
 const go=p=>{if(!reach().has(Math.floor(p.z)*L.w+Math.floor(p.x)))throw Error('unreachable '+(p.t||'')+' '+(p.n??p.id)+' ch'+g.ch);g.x=p.x;g.z=p.z+.01;flowAt=-1;for(let i=0;i<3&&!dlg.open;i++)step(1/60)};
 const lvl=()=>{let n=0;while(dlg.open&&/^Level/.test(document.getElementById('who').textContent)&&n++<9)click(['Arm','Flame','Hand'][g.hero.lvl%3])};
 const conv=pick=>{let n=0;while(dlg.open&&n++<40){if(/^Level/.test(document.getElementById('who').textContent)){lvl();continue}const o=opts();let b=null;for(const t of pick)if(b=o.find(b=>b.textContent.includes(t)))break;(b||o[0]).click()}if(dlg.open)throw Error('stuck in '+document.getElementById('who').textContent)};
 const visit=p=>{go(p);if(dlg.open)lvl();for(const q of g.props)if(q!==p&&!q.gone)q.hold=q.x,q.x=-99;use();for(const q of g.props)if(q.hold!==undefined){q.x=q.hold;delete q.hold}};
 startChapter(0,seed,scale||1,hero0());
 for(let ch=0;ch<(kind.n||5);ch++){const D=def();g.foes.forEach(e=>{e.x=-50;e.z=-50});dlg.open&&click('Go in');const by=t=>g.props.filter(p=>p.t===t&&!p.gone);
  const guide=by('npc').find(p=>p.talk==='guide');visit(guide);conv(['rosary','look for','find it','stone','I will.','find them.','hour']);go(by('key')[0]);if(!g.keys[0])throw Error('no silver');
  const S=()=>{for(const [x,z,k] of L.doors)if(g.keys[k]&&!g.open[k]){const w=L.w,r=reach(),n=[[1,0],[-1,0],[0,1],[0,-1]].find(([a,b])=>r.has((z+b)*w+x+a));if(!n)throw Error('door '+k);go({x:x+n[0]*.9+.5,z:z+n[1]*.9+.5});for(let i=0;i<3;i++)step(1/60);if(!g.open[k])throw Error('door shut '+k)}};S();
  if(D.puzzle.kind==='bells'||D.puzzle.kind==='lamps'){visit(by(D.puzzle.kind).find(p=>p.n===1));g.foes.forEach(e=>{e.x=-50});for(let i=0;i<D.puzzle.names.length;i++){visit(by(D.puzzle.kind).find(p=>p.n===i));conv([])}}
  else if(D.puzzle.kind==='scales'){visit(by('scales')[0]);let done=false;for(let m=1;m<64&&!done;m++){for(let i=0;i<6;i++){const want=m>>i&1,W=[2,3,5,9,14,20][i],b=opts().find(b=>b.textContent===(want?'Put on ':'Take off ')+W);b&&b.click()}click('Let go');done=!!g.q.puzzle}conv(['Take it'])}
  else if(D.puzzle.kind==='nim'){visit(by('npc').find(p=>p.talk==='puzzle'));let n=0;while(!g.q.puzzle&&n++<20){const left=document.querySelectorAll('.candles i').length;if(left===1){click('gold key');break}const m=(left-1)%4||1;click('Snuff '+m)}conv(kind.good?['sorry']:['accept'])}
  else {visit(by('npc').find(p=>p.talk==='puzzle'));conv(['lion','The fire','Only God','Thank'])}
  if(!g.keys[1])throw Error('no gold ch'+ch);S();
  for(const p of by('page')){visit(p);conv([])} for(const p of by('item').filter(p=>!p.main)){go(p);lvl()}
  visit(guide);conv(kind.good?['Give it back','rest now','Pour','Bury','Open the outer']:['relic','fight for','Drink','Break','Hand it']);
  if(g.q.side!==2)throw Error('side '+ch);
  if(D.words)for(const p of by('word')){visit(p);conv([])}else for(const p of by('item')){go(p);lvl()}
  if(g.q.main!==3)throw Error('main');g.hero.hp=g.hero.max;let n=0;while(!boss()&&n++<2000){step(1/30);lvl()}const b=boss();if(!b)throw Error('no boss');
  go({x:b.x,z:b.z+1.4});g.a=0;n=0;const hp0=g.hero.hp;let hurtN=0;while(b.hp>0&&n++<4000){const h=g.hero.hp;g.a=Math.atan2(b.x-g.x,-(b.z-g.z));shoot();step(1/30);if(g.hero.hp<h)hurtN+=h-g.hero.hp;g.hero.hp=g.hero.max;if(dlg.open)lvl()}
  out.push(`ch${ch+1} ${L.w}x${L.h} boss ${b.k} ${(n/30).toFixed(0)}s took ${hurtN} lvl ${g.hero.lvl} grace ${g.hero.grace}`);if(b.hp>0)throw Error('boss alive');g.foes.forEach(e=>e.x=-50);
  await new Promise(r=>setTimeout(r,600));lvl();if(kind.reload){const s=JSON.parse(JSON.stringify(g));resume(s)}
  go(L.spots.gate);for(let i=0;i<30&&!dlg.open;i++){g.z=L.spots.gate.z-.2;step(1/60)}if(!dlg.open)throw Error('gate');if(/^Level/.test(document.getElementById('who').textContent)){lvl();step(1/60)}
  if(ch===4)out.push('ENDING '+document.getElementById('who').textContent);click(ch===4?'Keep going':'Carry')}
 return out};
