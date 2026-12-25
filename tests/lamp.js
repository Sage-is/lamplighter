/* A simulated player fights the first two bosses two ways, then checks what the dead make of the lamp. Returns lines of text. */
()=>{const o=[],dlg=document.getElementById('dlg');const wall=(x,z)=>Castle.blocked(x,z,.13);
const fight=(ch,k,style)=>{T.startChapter(ch,'endor-28',1,T.hero0());dlg.close();const g=T.g,L=T.L,b=L.spots.boss;g.foes.length=0;const e={x:b.x,z:b.z,k,i:999,hp:k==='champ'?22:28,awake:true,hurt:0,wait:2,atk:0,f:0,dead:0,gait:0,face:1.57};g.foes.push(e);g.x=b.x;g.z=b.z+3;g.hero.max=g.hero.hp=99;let n=0,ang=0;const move=(dx,dz)=>{const l=Math.hypot(dx,dz)||1,v=1.7/30;if(!wall(g.x+dx/l*v,g.z))g.x+=dx/l*v;if(!wall(g.x,g.z+dz/l*v))g.z+=dz/l*v};
 while(e.hp>0&&n++<3600){const dx=g.x-e.x,dz=g.z-e.z,d=Math.hypot(dx,dz);g.a=Math.atan2(-dx,dz);
  if(style==='brute'){if(d<1)move(dx,dz);T.shoot()}
  else if(k==='champ'){if(!(e.dazed>0)&&d<1.6)move(dx+dz*.7,dz-dx*.7);if(e.dazed>0)T.shoot();else if(g.lamp)T.setLamp(false);else if(!(e.wise>0)&&d<3&&g.oil>8)T.setLamp(true)}
  else{if(g.lamp)T.setLamp(false);const sk=g.foes.find(o=>o!==e&&o.hp>0&&o.awake&&Math.hypot(o.x-g.x,o.z-g.z)<2&&Castle.sees(g.x,g.z,o.x,o.z));if(sk){const a=g.a;g.a=Math.atan2(sk.x-g.x,-(sk.z-g.z));T.shoot();g.a=a}else if(!e.hunts&&d>1.3&&Castle.sees(g.x,g.z,e.x,e.z))T.shoot();{const see=Castle.sees(g.x,g.z,e.x,e.z);if(e.hunts||d<2.4||!see){let bs=-99,bd=null;for(let q=0;q<16;q++){const A=q*Math.PI/8,ux=Math.cos(A),uz=Math.sin(A);let f=0;for(;f<1.6;f+=.2)if(wall(g.x+ux*(f+.2),g.z+uz*(f+.2)))break;if(f<.3)continue;const D=Math.hypot(g.x+ux*f-e.x,g.z+uz*f-e.z);let sc=(see||d<2?Math.min(D,3.2):-D)+f*.4+(ang===q?.5:0);if(sc>bs){bs=sc;bd=[ux,uz,q]}}if(bd){ang=bd[2];move(bd[0],bd[1])}}}}
  g.foes.forEach(o=>{if(o!==e&&o.hp>0&&style!=='x'&&Math.hypot(o.x-g.x,o.z-g.z)<1){const a=g.a;g.a=Math.atan2(o.x-g.x,-(o.z-g.z));T.shoot();g.a=a}});
  T.step(1/30)}
 return k+' '+style+' '+(n/30).toFixed(0)+'s, candles lost '+(99-g.hero.hp)+', oil '+(g.oil|0)};
for(const [c,k] of [[0,'champ'],[1,'captain']])for(const s of ['brute','clever'])o.push(fight(c,k,s));
/* rules */
const set=(ch,k,d,lamp)=>{let best=null;T.startChapter(ch,'usher-7',1,T.hero0());dlg.close();const g=T.g,L=T.L;for(let i=0;i<L.open.length&&!best;i++){const x=i%L.w+.5,z=(i/L.w|0)+.5;if(!L.open[i]||Castle.lightAt(x,z)>.45)continue;let ok=1;for(let q=0;q<=d+1;q++)if(Castle.solid(Math.floor(x+q),Math.floor(z)))ok=0;if(ok)best=[x,z]}if(!best)return null;g.x=best[0];g.z=best[1];g.a=Math.PI/2;g.foes.length=0;const e={x:g.x+d,z:g.z,k,i:1,hp:9,awake:false,hurt:0,wait:0,atk:0,f:0,dead:0,gait:0,rest:99,face:0};g.foes.push(e);g.lamp=lamp;const h=g.hero.hp;return {g,e,run:s=>{for(let n=0;n<s*30;n++){T.draw();T.step(1/30);e.rest=99}return Math.hypot(e.x-g.x,e.z-g.z).toFixed(1)+' awake '+e.awake+' lost '+(h-g.hero.hp)}}};
const say=(t,a,s)=>{const q=set(...a);o.push(t+': '+(q?q.run(s):'no spot'))};
say('ch1 bones, dim, 4 away, after 5s',[0,'skel',4,false],5);say('ch1 bones, open, 2 away, after 3s',[0,'skel',2,true],3);say('ch1 bones, open, 2 away, after 7s',[0,'skel',2,true],7);say('ch1 knight, open, 5 away 5s',[0,'knight',5,true],5);say('ch2 bones, dim, 4 away 5s',[1,'skel',4,false],5);say('ch2 bones, open, 4 away 4s',[1,'skel',4,true],4);
for(const l of [false,true]){const q=set(1,'garg',4,l);if(q){q.e.awake=true;o.push('gargoyle watched, lamp '+l+': '+q.run(1.5))}}
return o.join('\n')}
