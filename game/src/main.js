import {UNITS,ABILITIES,MAPS,BOSSES} from './data.js';
const cv=document.getElementById('c'),x=cv.getContext('2d');
const q=new URLSearchParams(location.search),scene=q.get('scene')||'',auto=q.get('auto')==='1';
let seed=13579;const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff};
const W=12,H=8,T=64,OX=44,OY=128;
const S={battle:1,map:0,ember:34,enemyEmber:30,turn:1,sel:0,phase:'move',t:0,msg:'',log:[],
 kills:0,spent:0,earned:0,over:false,particles:[],floaters:[]};
let units=[],tiles=[];
function build(battle){S.battle=battle;S.map=(battle-1)%18;S.ember=44+battle%9;S.enemyEmber=36+battle%7;
 S.turn=1;S.over=false;S.sel=0;S.phase='move';tiles=[];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const r=rnd();
  tiles.push(r<0.09?2:r<0.16?3:r<0.23?4:r<0.3?5:r<0.35?6:r<0.55?1:0)}
 units=[];
 const mine=[0,1,3,4,5,7],foes=[2,8,9,10,11,12];
 mine.forEach((k,i)=>units.push(mk(k,1,1+i,true)));
 foes.forEach((k,i)=>{const u=mk(k,10,1+i,false);
  u.atk+=Math.floor(battle/12);u.hp+=Math.floor(battle/6);u.max=u.hp;units.push(u)});
 if(battle%14===0)units.push({...mk(13,10,0,false),boss:true,hp:64,max:64,name:BOSSES[(battle/14-1)%7]});
 S.msg=`Battle ${battle}/96 on ${MAPS[S.map]}. Ember pays for every step, blow and spell — spend it and the ground goes cold.`}
function mk(kind,gx,gy,ally){const u=UNITS[kind];
 return{kind,gx,gy,ally,hp:u[1],max:u[1],move:u[2],range:u[3],atk:u[4],name:u[0],color:u[5],
  acted:false,ability:ABILITIES[kind*2%32],ability2:ABILITIES[(kind*2+1)%32]}}
const alive=()=>units.filter(u=>u.hp>0);
const at=(gx,gy)=>alive().find(u=>u.gx===gx&&u.gy===gy);
function reach(u){const out=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){
 const d=Math.abs(i-u.gx)+Math.abs(j-u.gy);
 if(d>0&&d<=u.move&&!at(i,j)&&d<=S.ember)out.push([i,j,d])}return out}
function targets(u){return alive().filter(v=>v.ally!==u.ally&&
 Math.abs(v.gx-u.gx)+Math.abs(v.gy-u.gy)<=u.range)}
function spend(n,why){S.ember-=n;S.spent+=n;return n}
function gain(n,why){S.ember+=n;S.earned+=n;
 S.floaters.push({x:640,y:110,txt:`+${n} ember (${why})`,l:70,c:'#ffd23c'})}
function strike(u,v,power,label){const dmg=Math.max(1,Math.round(u.atk*power+(rnd()*4-1)));
 v.hp-=dmg;S.shake=6;
 for(let i=0;i<26;i++)S.particles.push({x:OX+v.gx*T+32,y:OY+v.gy*T+32,
  vx:(rnd()-0.5)*7,vy:-rnd()*6,l:34,c:u.color});
 S.floaters.push({x:OX+v.gx*T+32,y:OY+v.gy*T,txt:`-${dmg} ${label}`,l:64,c:'#fff'});
 S.log.unshift(`${u.name} ${label} ${v.name} for ${dmg}.`);
 if(v.hp<=0){S.log.unshift(`${v.name} falls. Its ember returns to the ledger.`);
  if(u.ally){S.kills++;gain(6,'kill')}else S.enemyEmber+=6}
 checkEnd()}
function checkEnd(){const a=alive().filter(u=>u.ally).length,e=alive().filter(u=>!u.ally).length;
 if(e===0&&!S.over){S.over=true;S.msg=`Victory in battle ${S.battle}! Ember left ${S.ember}. Press ENTER for battle ${S.battle+1}/96.`}
 if(a===0&&!S.over){S.over=true;S.msg='The ledger closes on you. Press ENTER to rekindle this battle.'}
 if(S.ember<=0&&e>0&&!S.over){S.over=true;
  S.msg='Out of ember: soldiers who cannot burn cannot move. Press ENTER to retry — bank fire earlier.'}}
function enemyTurn(){for(const u of alive().filter(v=>!v.ally)){
  const foes=alive().filter(v=>v.ally);if(!foes.length)break;
  foes.sort((a,b)=>(Math.abs(a.gx-u.gx)+Math.abs(a.gy-u.gy))-(Math.abs(b.gx-u.gx)+Math.abs(b.gy-u.gy)));
  const v=foes[0];let guard=0;
  while(Math.abs(v.gx-u.gx)+Math.abs(v.gy-u.gy)>u.range&&guard++<u.move&&S.enemyEmber>0){
   const nx=u.gx+Math.sign(v.gx-u.gx),ny=u.gy+Math.sign(v.gy-u.gy);
   if(!at(nx,u.gy)&&nx!==v.gx){u.gx=nx}else if(!at(u.gx,ny)&&ny!==v.gy){u.gy=ny}else break;
   S.enemyEmber--}
  if(Math.abs(v.gx-u.gx)+Math.abs(v.gy-u.gy)<=u.range&&S.enemyEmber>=3){
   S.enemyEmber-=3;strike(u,v,0.85,u.ability)}}
 S.turn++;units.forEach(u=>u.acted=false);S.sel=0;
 // Coal seams and forges you stand on pay ember back: ground is income.
 let income=5;S.enemyEmber+=4; // ledger interest: both sides earn a little each turn
 for(const u of alive().filter(v=>v.ally)){
  const t=tiles[u.gy*W+u.gx];if(t===2)income+=3;if(t===3)income+=2;if(t===6)income+=4}
 if(income)gain(income,'coal/forge/vault ground');
 S.msg=`Turn ${S.turn}. Ember ${S.ember}. Move costs 1/tile, attack 3, ability 5. Kills refund 6.`}
function act(gx,gy){if(S.over)return;const mine=alive().filter(u=>u.ally);
 const u=mine[S.sel%mine.length];if(!u)return;
 const v=at(gx,gy);
 if(v&&!v.ally&&targets(u).includes(v)){
  if(S.ember<3){S.msg='Not enough ember to strike (3). Stand on coal to earn.';return}
  spend(3,'attack');strike(u,v,1,u.ability);u.acted=true;advance();return}
 const r=reach(u).find(([i,j])=>i===gx&&j===gy);
 if(r){spend(r[2],'move');u.gx=gx;u.gy=gy;
  const t=tiles[gy*W+gx];
  S.msg=`${u.name} burned ${r[2]} ember to move${t===2?' onto a coal seam (+3/turn)':t===3?' onto a forge (+2/turn)':t===6?' into the vault (+4/turn)':''}. Now click a foe in range, or press E to end turn.`;
  return}
 S.msg='That tile is out of reach, occupied, or costs more ember than you hold.'}
function ability(){const mine=alive().filter(u=>u.ally);const u=mine[S.sel%mine.length];
 if(!u||S.over)return;if(S.ember<5){S.msg='Ability needs 5 ember.';return}
 const ts=targets(u);spend(5,'ability');
 if(u.kind===5){const hurt=mine.sort((a,b)=>a.hp-b.hp)[0];hurt.hp=Math.min(hurt.max,hurt.hp+12);
  S.msg=`${u.name} casts ${u.ability2}: ${hurt.name} mended +12 for 5 ember.`}
 else if(ts.length){strike(u,ts[0],1.7,u.ability2);
  S.msg=`${u.name} spends 5 ember on ${u.ability2}!`}
 else{S.ember+=5;S.msg='No foe in range for that ability — ember refunded.';return}
 u.acted=true;advance()}
function advance(){const mine=alive().filter(u=>u.ally);
 const next=mine.findIndex(u=>!u.acted);
 if(next===-1){enemyTurn()}else S.sel=next;checkEnd()}
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();
 const px=(e.clientX-r.left)*1280/r.width,py=(e.clientY-r.top)*720/r.height;
 const gx=Math.floor((px-OX)/T),gy=Math.floor((py-OY)/T);
 if(gx>=0&&gx<W&&gy>=0&&gy<H)act(gx,gy)});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();
 if(k==='enter'&&S.over)build(alive().some(u=>u.ally)&&S.ember>0?S.battle+1:S.battle);
 if(k==='e'&&!S.over)enemyTurn();
 if(k==='a')ability();
 if(k==='tab'){e.preventDefault();const m=alive().filter(u=>u.ally);
  S.sel=(S.sel+1)%Math.max(1,m.length)}});
build(scene==='boss'?14:scene==='late'?63:1);
if(scene==='cover'||scene==='boss'||scene==='late'){S.ember=scene==='late'?11:27;S.turn=scene==='late'?9:4;
 S.kills=scene==='late'?41:3;
 // Stage a mid-battle: units advanced, some hurt, ember visibly spent.
 const pos=[[4,2],[3,4],[5,3],[6,1],[3,6],[5,5],[8,2],[9,4],[7,3],[9,1],[8,6],[7,5],[9,0]];
 units.forEach((u,i)=>{if(pos[i]){u.gx=pos[i][0];u.gy=pos[i][1]}u.hp=Math.max(6,u.hp-((i*7)%16))});
 S.log=['Ember Knight Cinder Nova Ash Archer for 14.','Coal seam paid +3 ember.',
  'Cinder Mage spent 5 ember on Ember Rain.','Smoke Scout burned 4 ember to reach the vault.']}
function rr(a,b,w,h,r){x.beginPath();x.roundRect(a,b,w,h,r)}
function panel(a,b,w,h,title){x.fillStyle='rgba(30,14,8,0.9)';rr(a,b,w,h,14);x.fill();
 x.strokeStyle='rgba(255,176,92,0.6)';x.lineWidth=2;x.stroke();
 x.fillStyle='#ffd98a';x.font='bold 16px Georgia';x.fillText(title,a+14,b+26)}
function drawUnit(u){const px=OX+u.gx*T+32,py=OY+u.gy*T+34;
 x.fillStyle='rgba(0,0,0,0.4)';x.beginPath();x.ellipse(px,py+22,22,7,0,0,7);x.fill();
 const g=x.createRadialGradient(px-8,py-14,4,px,py,34);
 g.addColorStop(0,'#fff3d8');g.addColorStop(0.35,u.color);g.addColorStop(1,'#33150c');
 x.fillStyle=g;x.shadowColor=u.color;x.shadowBlur=u.boss?30:14;
 x.beginPath();x.moveTo(px,py-30);x.quadraticCurveTo(px+20,py-8,px+15,py+20);
 x.lineTo(px-15,py+20);x.quadraticCurveTo(px-20,py-8,px,py-30);x.fill();x.shadowBlur=0;
 x.fillStyle='#2a140c';x.beginPath();x.arc(px,py-14,9,0,7);x.fill();
 x.fillStyle='#ffe9b0';x.beginPath();x.arc(px-3,py-15,1.8,0,7);x.arc(px+3,py-15,1.8,0,7);x.fill();
 x.strokeStyle=u.ally?'#8affd8':'#ff7a6b';x.lineWidth=3;
 x.beginPath();x.arc(px,py+2,24,0,7);x.stroke();
 if(u.boss){x.fillStyle='#ffd23c';x.font='bold 13px Georgia';x.textAlign='center';
  x.fillText('★ BOSS ★',px,py-38);x.textAlign='left'}
 x.fillStyle='#1c0d08';rr(px-24,py+24,48,7,3);x.fill();
 x.fillStyle=u.hp/u.max>0.4?'#7fe08a':'#ff6b4b';rr(px-24,py+24,48*u.hp/u.max,7,3);x.fill();
 x.fillStyle='#fff';x.font='bold 11px Georgia';x.textAlign='center';
 x.fillText(`${u.hp}`,px,py+20);x.textAlign='left'}
function draw(){S.t++;
 const bg=x.createLinearGradient(0,0,0,720);bg.addColorStop(0,'#2a140c');
 bg.addColorStop(0.5,'#3d1c10');bg.addColorStop(1,'#180a06');
 x.fillStyle=bg;x.fillRect(0,0,1280,720);
 for(let i=0;i<160;i++){const px=(i*83+S.t*(1+i%3))%1280,py=(i*47+S.t*0.6)%720;
  x.fillStyle=`rgba(255,${140+(i%80)},60,${0.12+(i%5)*0.05})`;
  x.beginPath();x.arc(px,py,1.6+(i%3),0,7);x.fill()}
 panel(18,14,760,100,'EMBER LEDGER — every soldier burns the ember that powers the spell');
 x.fillStyle='#ffe9d8';x.font='16px Georgia';
 x.fillText(`Battle ${S.battle}/96 · ${MAPS[S.map]} · Turn ${S.turn} · Kills ${S.kills} · 14 unit kinds · 32 abilities · 18 maps · 7 bosses`,34,62);
 x.fillText('Click tile to move (1 ember/tile) · click foe to strike (3) · A ability (5) · E end turn · TAB next',34,88);
 panel(794,14,468,100,'EMBER = MOVEMENT + ATTACK + SPELL');
 x.fillStyle='#2a140c';rr(810,52,436,26,8);x.fill();
 const eg=x.createLinearGradient(810,0,1246,0);eg.addColorStop(0,'#ff6b2a');eg.addColorStop(1,'#ffd23c');
 x.fillStyle=eg;rr(810,52,Math.max(8,436*Math.min(1,S.ember/44)),26,8);x.fill();
 x.fillStyle='#1c0d08';x.font='bold 17px Georgia';x.fillText(`EMBER ${S.ember}`,822,71);
 x.fillStyle='#ffe9d8';x.font='14px Georgia';
 x.fillText(`Spent ${S.spent} · Earned back ${S.earned} · Enemy ember ${S.enemyEmber} · Kills refund 6`,810,98);
 const mine=alive().filter(u=>u.ally),sel=mine[S.sel%Math.max(1,mine.length)];
 const reachSet=new Set(sel?reach(sel).map(([i,j])=>i+','+j):[]);
 const targetSet=new Set(sel?targets(sel).map(u=>u.gx+','+u.gy):[]);
 const tileColors=['#5c3a26','#6b5548','#241a14','#7a3c1c','#1c4a5c','#33502a','#6b5a1c'];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const t=tiles[j*W+i],px=OX+i*T,py=OY+j*T;
  x.fillStyle=tileColors[t];rr(px+2,py+2,T-4,T-4,8);x.fill();
  x.strokeStyle='rgba(255,220,170,0.18)';x.stroke();
  // painted texture: speckles, cracks, glowing seams
  for(let s2=0;s2<7;s2++){x.fillStyle=`rgba(0,0,0,${0.08+s2*0.02})`;
   x.fillRect(px+6+((i*31+j*17+s2*13)%50),py+6+((i*13+j*29+s2*19)%50),3,3)}
  if(t===2){x.strokeStyle=`rgba(255,150,60,${0.7+Math.sin(S.t*0.08+i)*0.3})`;x.lineWidth=3;
   x.beginPath();x.moveTo(px+10,py+50);x.lineTo(px+28,py+30);x.lineTo(px+40,py+42);x.lineTo(px+54,py+16);x.stroke();
   x.fillStyle='#ffd98a';x.font='bold 11px Georgia';x.fillText('COAL +3',px+8,py+16)}
  if(t===3){x.fillStyle='#ffb03c';x.beginPath();x.arc(px+32,py+34,13+Math.sin(S.t*0.15+i)*2,0,7);x.fill();
   x.fillStyle='#fff3d8';x.font='bold 11px Georgia';x.fillText('FORGE +2',px+6,py+16)}
  if(t===4){x.strokeStyle='rgba(150,225,255,0.7)';x.lineWidth=2;
   x.beginPath();x.moveTo(px+8,py+38);x.quadraticCurveTo(px+32,py+26,px+56,py+38);x.stroke()}
  if(t===5){x.strokeStyle='#7fae5c';x.lineWidth=2.5;
   for(let s2=0;s2<4;s2++){x.beginPath();x.moveTo(px+12+s2*13,py+54);
    x.quadraticCurveTo(px+8+s2*13,py+30,px+16+s2*13,py+14);x.stroke()}}
  if(t===6){x.fillStyle='#ffd23c';x.font='bold 20px Georgia';x.fillText('⬢',px+22,py+40);
   x.font='bold 11px Georgia';x.fillText('VAULT +4',px+6,py+16)}
  if(reachSet.has(i+','+j)){x.fillStyle='rgba(138,255,216,0.28)';rr(px+2,py+2,T-4,T-4,8);x.fill();
   x.fillStyle='#dfffee';x.font='bold 12px Georgia';
   x.fillText(`${Math.abs(i-sel.gx)+Math.abs(j-sel.gy)}⬢`,px+22,py+58)}
  if(targetSet.has(i+','+j)){x.strokeStyle='#ff5c4b';x.lineWidth=4;rr(px+4,py+4,T-8,T-8,8);x.stroke()}}
 if(sel){x.strokeStyle='#fff';x.lineWidth=3.5;
  rr(OX+sel.gx*T+1,OY+sel.gy*T+1,T-2,T-2,9);x.stroke()}
 for(const u of alive())drawUnit(u);
 for(const p of S.particles){p.x+=p.vx;p.y+=p.vy;p.vy+=0.22;p.l--;
  x.fillStyle=p.c;x.globalAlpha=Math.max(0,p.l/34);x.beginPath();x.arc(p.x,p.y,3,0,7);x.fill();x.globalAlpha=1}
 S.particles=S.particles.filter(p=>p.l>0);
 for(const f of S.floaters){f.y-=0.7;f.l--;x.fillStyle=f.c;x.font='bold 16px Georgia';
  x.textAlign='center';x.fillText(f.txt,f.x,f.y);x.textAlign='left'}
 S.floaters=S.floaters.filter(f=>f.l>0);
 panel(826,128,436,512,'TURN ORDER & THE LEDGER');
 x.fillStyle='#ffe9d8';x.font='15px Georgia';let yy=170;
 for(const u of alive()){x.fillStyle=u.ally?'#8affd8':'#ff9a8a';
  x.fillText(`${u===sel?'▶':'·'} ${u.name}  HP ${u.hp}/${u.max}  mv${u.move} rg${u.range} atk${u.atk}`,842,yy);yy+=21}
 yy+=8;x.fillStyle='#ffd98a';x.font='bold 15px Georgia';
 x.fillText(sel?`Selected: ${sel.name} — ${sel.ability} / ${sel.ability2} (A, 5 ember)`:'',842,yy);yy+=26;
 x.fillStyle='#ffe9d8';x.font='14px Georgia';
 for(const line of S.log.slice(0,7)){wrap(line,842,yy,404,18);yy+=38}
 panel(18,652,1244,54,'THE RULE: ground you stand on pays, ground you cross costs');
 x.fillStyle='#ffe9d8';x.font='16px Georgia';wrap(S.msg,34,692,1210,20);
 for(let i=0;i<800;i++){x.fillStyle=`rgba(255,230,200,${(i%5)*0.011})`;
  x.fillRect((i*173)%1280,(i*289)%720,2,2)}}
function wrap(t,a,b,w,lh){const words=t.split(' ');let line='',y=b;
 for(const wd of words){if(x.measureText(line+wd).width>w){x.fillText(line,a,y);line='';y+=lh}line+=wd+' '}
 x.fillText(line,a,y)}
let frames=0;function loop(){draw();frames++;if(scene&&frames>80)return;requestAnimationFrame(loop)}
loop();
window.__coldPlay=()=>{let guard=0;
 while(!S.over&&guard++<400){const mine=alive().filter(u=>u.ally&&!u.acted);
  if(!mine.length){enemyTurn();continue}
  S.sel=alive().filter(u=>u.ally).indexOf(mine[0]);const u=mine[0];
  const ts=targets(u);
  if(ts.length&&S.ember>=5){ability();continue}
  if(ts.length&&S.ember>=3){act(ts[0].gx,ts[0].gy);continue}
  const r=reach(u);if(r.length){const foes=alive().filter(v=>!v.ally);
   // Thrifty autopilot: cheapest tile that puts a foe in range, else hold
   // position and bank ember instead of burning it on approach marches.
   const good=r.filter(([i,j])=>foes.some(f=>Math.abs(f.gx-i)+Math.abs(f.gy-j)<=u.range))
    .sort((a,b)=>a[2]-b[2]);
   if(good.length){act(good[0][0],good[0][1]);
    const ts2=targets(u);if(ts2.length&&S.ember>=3)act(ts2[0].gx,ts2[0].gy);
    u.acted=true;advance()}
   else{u.acted=true;advance()}}else enemyTurn()}
 return{over:S.over,kills:S.kills,ember:S.ember,turn:S.turn,msg:S.msg}};
if(auto)setTimeout(()=>{document.title='COLDPLAY '+JSON.stringify(window.__coldPlay())},300);
