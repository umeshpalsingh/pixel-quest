'use strict';
// Hero selection is shared between the campaign and Boss Rush.
const heroes=[
 {name:'PIP',color:'#41c7ff',perk:'A BALANCED FOREST KNIGHT',tip:'HOLD ATTACK TO KEEP SWINGING'},
 {name:'FERN',color:'#73f28b',perk:'DOUBLE JUMP',tip:'PRESS JUMP AGAIN IN MID AIR'},
 {name:'FLINT',color:'#ff9952',perk:'RAPID STRIKES',tip:'HOLD ATTACK FOR FASTER HITS'},
 {name:'LUNA',color:'#d798ff',perk:'STAR MAGIC',tip:'EACH SWING LAUNCHES A STAR'}
];
const guardians=[
 {name:'MOSS KING',color:'#98f54a',dark:'#208849',hp:5,hint:'DODGE THE SLAM AND JUMP THE WAVES'},
 {name:'CINDERCLAW',color:'#ff9a37',dark:'#c3382a',hp:9,hint:'JUMP OVER CHARGES AND FIREBALLS'},
 {name:'NIGHTWING',color:'#e195ff',dark:'#883fee',hp:13,hint:'DODGE THE FALLING STARS'}
];
let owned=1,selected=0,preview=0,sessionOnly=false;
try{
 const save=JSON.parse(localStorage.getItem('pixelquest.heroes.v1')||'{}');
 owned=(Number(save.owned)&15)|1;
 if(Number.isInteger(save.selected)&&heroes[save.selected]&&(owned&(1<<save.selected)))selected=save.selected
}catch{sessionOnly=true}
function hasHero(id){return !!(owned&(1<<id))}
function saveHeroes(){
 try{localStorage.setItem('pixelquest.heroes.v1',JSON.stringify({owned,selected}))}
 catch{sessionOnly=true}
}
function roster(){preview=selected;openPanel('heroes')}
function chooseHero(id){
 if(!heroes[id]||!hasHero(id))return false;
 selected=id;saveHeroes();jingle([72,79]);return true
}
function applyHero(){if(chooseHero(preview))closePanel()}
function browse(id){preview=(id+4)%4;tone(490,.06,'triangle');layout()}
function rosterButtons(){
 const {y,k}=geometry();
 heroes.forEach((h,i)=>{
 const b=document.createElement('button');
 b.setAttribute('aria-label',h.name+(hasHero(i)?' available':' locked. Beat '+guardians[i-1].name));
 b.setAttribute('aria-pressed',i===preview);
 b.style.cssText='left:'+((W/2+(i*58-113)*k)*100/W)+'%;top:'+((y+54*k)*100/H)+'%;width:'+52*k*100/W+'%;height:'+73*k*100/H+'%';
 b.append(surface(52,73,()=>{
 const active=preview===i;
 panel(0,0,52,73,active?'#2a4265':'#15213c',active?yellow:'#52678b',active?'#a66830':'#192443');
 glow(26,32,25,h.color+'45');
 c.globalAlpha=hasHero(i)?1:.55;
 hero(23,50,1,false,false,0,1.17,i);c.globalAlpha=1;
 label(h.name,26,56,active?yellow:cream,'center',1,1);
 if(!hasHero(i))icon('lock',41,12);
 else if(selected===i){line(36,12,38,14,'#75f5b6',2);line(38,14,43,9,'#75f5b6',2)}
 }));
 b.onclick=()=>{unlock();browse(i)};ui.append(b)
 });
}
function rosterText(){
 let h=heroes[preview];
 label(h.perk,126,138,h.color,'center',1,1);
 label(h.tip,126,153,cream);
 if(hasHero(preview))label(sessionOnly?'SAVED FOR THIS SESSION ONLY':selected===preview?'EQUIPPED':'AVAILABLE',126,175,yellow,'center',1,1);
 else{
 label('BEAT '+guardians[preview-1].name,126,172,yellow,'center',1,1);
 label('LEVEL '+preview*2+' OR BOSS RUSH',126,186,'#b5d2ef')
 }
}
// An arena has a fixed world width. The entire fight stays visible on rotation.
const ringWidth=386, floorY=251;
function startRush(){
 run={level:2,score:0,coins:0,lives:3,hp:4,rush:true};
 beginFight();enter('play')
}
function beginFight(){
 const r=run,id=r.level/2-1,info=guardians[id];
 r.boss={id,...info,maxHp:info.hp,cycle:0,hit:0,shots:[],state:'intro',time:1.65,duration:1.65,
  x:305,y:floorY,dir:-1};
 r.hp=4;r.shake=0;r.timer=0;r.fx=[];r.stars=[];r.foes=[];r.loot=[];r.flag=false;
 r.lands=[{x:-2600,y:floorY,w:5600,art:platformArt(420,115,260+id)}];
 r.spawn={x:63,y:floorY};r.end=ringWidth;r.reward=0;
 spawn();r.cam=0;jingle([48,55,51,60])
}
function phase(b,state,duration){
 b.state=state;b.duration=duration;b.time=duration;
}
function prepareMove(b){
 const p=run.player;
 b.dir=p.x<b.x?-1:1;
 b.from=b.x;
 const moves=[['leap'],['charge','volley'],['rain','leap','volley']];
 b.move=moves[b.id][b.cycle++%moves[b.id].length];
 b.target=b.move==='charge'?(b.dir<0?43:ringWidth-43):clamp(p.x,42,ringWidth-42);
 b.markers=[];
 if(b.move==='rain'){
 let center=clamp(p.x,17,ringWidth-17);
 for(let a=-5;a<=5;a++){
 let x=center+a*78;
 if(x>6&&x<ringWidth-6)b.markers.push(x)
 }
 }
 phase(b,'warn',b.hp<=b.maxHp/2?.72:.98);tone(196,.22,'triangle',.2,370)
}
function hazard(b,x,y,vx,vy,kind){
 b.shots.push({x,y,vx,vy,kind})
}
function fire(b){
 let speed=b.id===2?183:147;
 hazard(b,b.x+b.dir*22,floorY-13,b.dir*speed,0,'orb');
 tone(440,.13,'sawtooth',.04,103)
}
function moveBoss(b,dt){
 const r=run;
 b.time-=dt;b.hit-=dt;
 let u=clamp(1-b.time/b.duration,0,1);
 if(b.state==='intro'||b.state==='rest'){
 if(b.time<=0)prepareMove(b)
 }else if(b.state==='warn'){
 if(b.time<=0){
 const attack=b.move;
 phase(b,attack,attack==='leap'?.83:attack==='charge'?.96:attack==='volley'?1.18:.6);
 if(attack==='rain')for(let x of b.markers)hazard(b,x,floorY-156,0,308,'meteor');
 if(attack==='volley'){fire(b);b.again=true}
 if(attack==='charge')tone(160,.6,'triangle',.22,55)
 }
 }else{
 if(b.state==='leap'||b.state==='charge'){
 b.x=b.from+(b.target-b.from)*u;
 if(b.state==='leap')b.y=floorY-91*4*u*(1-u);
 else if(rr(0,3)===0)burst(b.x-24*b.dir,floorY,[b.color,cream],2,35)
 }
 if(b.state==='volley'&&u>.8&&b.again){b.again=false;fire(b)}
 if(b.time<=0){
 if(b.state==='leap'){
 b.y=floorY;r.shake=.18;burst(b.x,b.y,[b.color,cream],20,97);
 for(let d of [-1,1])hazard(b,b.x,b.y-7,d*(122+15*b.id),0,'wave');
 tone(140,.25,'triangle',.35,44)
 }
 phase(b,'rest',b.id===0?1.38:b.id===1?.99:.68)
 }
 }
}
function winFight(b){
 const r=run,id=b.id+1;
 r.reward=hasHero(id)?0:id;
 owned|=1<<id;saveHeroes();
 b.state='defeated';b.shots=[];r.stars=[];r.score+=1500+500*b.id;r.shake=.19;
 r.victory=.92;burst(b.x,b.y-22,[cream,yellow,b.color,b.dark],56,127);
 jingle([60,64,67,72,79])
}
function updateFight(dt){
 const r=run,b=r.boss,p=r.player;
 if(!b.hp){
 r.victory-=dt;
 if(r.victory<=0){
 if(r.level===6)endRun(true);
 else enter('clear')
 }
 return
 }
 moveBoss(b,dt);
 const dx=b.x-p.x,dy=b.y-p.y;
 const melee=p.slash>0&&!p.connected&&dx*p.dir>=-12&&dx*p.dir<54&&dy>=-24&&dy<=47;
 const projectile=r.stars.find(st=>abs(st.x-b.x)<26&&abs(st.y-b.y+21)<23);
 if(projectile)projectile.gone=true;
 if((melee||projectile)&&b.hit<=0&&b.state!=='intro'){
 if(melee)p.connected=true;
 b.hit=selected===2?.29:.51;b.hp--;
 tone(285,.085,'square',.069,122);burst(b.x-Math.sign(dx)*14,b.y-22,[cream,b.color],10,61);
 if(b.hp===0){winFight(b);return}
 }
 const contact=(b.state==='charge'||b.state==='leap')&&abs(dx)<25&&dy<38&&dy>-24;
 if(contact)hurt(false);
 if(p!==r.player||mode!=='play')return;
 for(let s of b.shots){
 s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(s.y>=floorY){burst(s.x,floorY,[b.color,cream],7,60);s.gone=true}
 else if(abs(s.x-p.x)<13&&abs(s.y-p.y+16)<20){
 s.gone=true;hurt(false);
 if(p!==r.player||mode!=='play')return
 }
 }
 b.shots=b.shots.filter(s=>!s.gone&&s.x>-12&&s.x<ringWidth+12)
}
function releaseStar(p){
 run.stars.push({x:p.x+12*p.dir,y:p.y-18,vx:p.dir*267,life:.81})
}
function moveStars(dt){
 for(let s of run.stars){s.x+=s.vx*dt;s.life-=dt}
 run.stars=run.stars.filter(s=>!s.gone&&s.life>0)
}
function drawStars(r){
 for(let s of r.stars){
 if(s.gone)continue;
 glow(s.x,s.y,12,'#e757ffce');sparkle(s.x,s.y,5,'#f4cdff');
 sparkle(s.x-Math.sign(s.vx)*7,s.y,2,'#a266ff')
 }
}


// Layered pixel sprites. Parts bob independently while the boss winds up.
function bossSprite(b){
 const warning=b.state==='warn',bob=round(sin(t*4)*1.8);
 c.save();c.translate(round(b.x),round(b.y));c.scale(b.dir,1);
 if(b.hit>.18)c.globalAlpha=.68;
 let a=b.color,d=b.dark;
 function disk(x,y,w,h,col){oval(x,y,w+2,h+2,ink);oval(x,y,w,h,col)}
 function limb(x,y,u,v,w,col){line(x-w/2-2,y-w/2-2,u-w/2-2,v-w/2-2,ink,w+4);line(x-w/2,y-w/2,u-w/2,v-w/2,col,w)}
 if(b.id===0){
 for(let s of [-1,1])disk(s*15,-6,9,4,d);
 c.translate(0,warning?6:bob);
 disk(0,-22,25,19,'#145640');oval(0,-26,24,15,d);oval(-5,-34,15,7,a);
 oval(2,-16,15,9,'#c9ee76');
 for(let s of [-1,1]){
 disk(s*13,-35,9,9,d);oval(s*13,-38,8,5,a);
 disk(s*13,-35,6,5,cream);oval(s*13+2,-35,3,5,ink);box(s*13+2,-38,2,2,'white');
 disk(s*21,-13+sin(t*4+s)*2,7,7,d);box(s*21-4,-18,6,3,a)
 }
 box(-7,-22,17,3,ink);box(9,-24,3,3,ink);box(-9,-24,3,3,ink);
 box(-11,-48,22,9,ink);box(-9,-47,18,6,'#e98821');
 for(let u of [-8,0,8]){
 let v=u===0?-55:-52;
 box(u-3,v,7,-45-v,ink);box(u-1,v+1,3,-44-v,yellow);box(u-2,v-1,5,3,cream)
 }
 box(-9,-46,18,2,yellow);box(-2,-47,5,5,'#f14056')
 }else if(b.id===1){
 for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 let a=s*(13+j*6),v=-10+round(sin(t*9+j)*2);
 limb(0,-14,a,v,4,d);limb(a,v,a+s*4,-3,4,'#ed7534')
 }
 }
 c.translate(0,bob);
 for(let i=-2;i<=2;i++){
 let h=round(9+sin(t*8+i*8)*4);
 limb(i*7,-32,i*8-3,-34-h,6,d);line(i*7-2,-31,i*8-3,-32-h,a,3)
 }
 disk(0,-23,22,17,'#922442');oval(0,-28,21,12,d);oval(0,-34,16,6,a);
 for(let s of [-1,1]){
 let y=warning?-30:-16+round(sin(t*4+s)*4);
 limb(s*12,-16,s*30,y,6,d);disk(s*31,y,9,9,d);
 disk(s*36,y-7,5,7,a);disk(s*26,y-8,4,5,'#ffc745');
 box(s*31-3,y+1,6,3,'#ff7366');
 disk(s*9,-24,6,6,ink);box(s*9-2,-26,5,6,yellow);
 line(s*15,-33,s*4,-28,ink,3)
 }
 box(-7,-15,15,4,ink);box(-4,-15,2,2,cream);box(3,-15,2,2,cream)
 }else{
 c.translate(0,bob*2-5);
 for(let s of [-1,1]){
 let flap=round(sin(t*6)*6)-(warning?10:0);
 for(let j=0;j<4;j++){
 let x=(45-j*5)*s,y=-40+flap+j*9;
 limb(s*12,-20+j*2,x,y,7,'#402875');
 line(s*18,-22+j*2,x-2,y-3,j%2?d:a,3)
 }
 for(let i=0;i<3;i++)box(s*9+i*3-3,-3,2,5,yellow);
 limb(s*9,-31,s*19,-47,6,d)
 }
 disk(0,-20,17,17,'#422373');oval(0,-16,10,10,d);
 for(let j=0;j<3;j++)box(-5+j*4,-14+j%2*3,3,3,a);
 disk(0,-29,21,15,d);
 for(let s of [-1,1]){
 disk(s*9,-29,8,8,'#1e153e');oval(s*9+1,-29,4,5,'#58ecff');
 box(s*9,-33,3,7,ink);box(s*9+1,-33,2,2,'#fff');limb(s*3,-36,s*18,-42,3,a)
 }
 for(let j=0;j<6;j++)box(-5+j,-26+j,11-j*2,1,j<3?yellow:'#ff9328');
 sparkle(0,-42,4,cream)
 }
 if(warning){glow(0,-33,34,'#ff552a63');sparkle(0,-60,5,yellow)}
 c.restore()
}
function drawThreats(b){
 if(b.state==='warn'){
 const high=sin(t*19)>.1?'#fff78b':'#ff6b48';
 for(let x of b.move==='rain'?b.markers:b.move==='leap'?[b.target]:[]){
 let w=b.move==='leap'?25:11;
 for(let j=-w;j<w;j+=5)box(x+j,floorY-8,4,7,high);
 box(x-2,floorY-34,5,13,ink);box(x-1,floorY-33,3,10,high);box(x-1,floorY-19,3,3,high)
 }
 if(b.move==='charge'||b.move==='volley'){
 for(let j=24;j<ringWidth;j+=15){
 let x=b.x+j*b.dir;if(x<3||x>ringWidth-3)continue;
 line(x,floorY-18,x+b.dir*5,floorY-13,high,2);line(x+b.dir*5,floorY-13,x,floorY-8,high,2)
 }
 }
 }
 for(let s of b.shots){
 let x=round(s.x),y=round(s.y);glow(x,y,15,b.color+'bb');
 for(let i=4;i>=1;i--)box(x-Math.sign(s.vx)*i*4-2,y-Math.sign(s.vy)*i*4-2,7-i,7-i,b.dark);
 oval(x,y,8,8,ink);oval(x,y,6,6,b.color);oval(x,y,4,4,'#fffbaf');sparkle(x,y,3,'white')
 }
}
function fightScreen(r){
 let b=r.boss,p=r.player;
 backdrop(0,r.level);
 box(0,0,W,H,grad(0,H,['#0a0a2eac','#15163c83','#090d31b5']));
 let scale=min(H/342,W/(ringWidth+14)),offset=round(H*.735-floorY*scale);
 c.save();c.translate(round((W-ringWidth*scale)/2),offset);c.scale(scale,scale);
 if(r.shake>0&&mode==='play')c.translate(rr(-2,2),rr(-2,2));
 let pad=ceil(W/scale/2);
 box(-pad,floorY+30,pad*2+ringWidth,H/scale,'#151229');
 for(let j=-ceil(pad/420);j<=ceil(pad/420);j++)blit(r.lands[0].art,j*420-21,floorY-42);
 for(let x of [-4,ringWidth+4]){
 box(x-7,floorY-76,14,76,ink);box(x-5,floorY-74,10,72,'#484064');box(x-4,floorY-74,3,72,'#78729a');
 for(let j=0;j<4;j++)box(x-8,floorY-j*22-7,16,5,'#282344');
 box(x-9,floorY-79,18,6,ink);box(x-8,floorY-78,16,2,yellow);
 glow(x,floorY-91,26,b.color+'ba');
 for(let j=0;j<16;j++)box(x-7+j*.42+sin(t*6+j*.28)*2,floorY-80-j,14-j*.85,2,j<6?cream:b.color)
 }
 if(b.hp){
 oval(b.x,floorY,24,3,'#13203cc0');bossSprite(b);drawThreats(b)
 }else glow(b.x,b.y-20,50,b.color+'77');
 if(p.ground)oval(p.x,floorY,12,2,'#152335aa');
 drawStars(r);
 c.globalAlpha=p.inv>0&&floor(t*14)%2?.66:1;
 hero(p.x,p.y,p.dir,abs(p.vx)>10,!p.ground,p.slash,1.25);c.globalAlpha=1;
 for(let a of r.fx)box(a.x,a.y,a.sz,a.sz,a.col);
 c.restore();
 hud(r);
 let k=min(W/291,H/355),y=small?max(101*min(W/340,1.4),H*.26):H*.17;
 c.save();c.translate(round(W/2),round(y));c.scale(k,k);
 panel(-114,0,228,43,'#0e1733','#7587b1','#302b52');
 label(b.name,-102,8,cream,'left',1,1);
 label(b.hp+'/'+b.maxHp,102,8,b.color,'right',1,1);
 for(let i=0;i<b.maxHp;i++){
 let w=204/b.maxHp,x=-102+i*w;
 box(x,21,w-2,10,i<b.hp?b.dark:'#3f3d5d');
 if(i<b.hp){box(x,21,w-2,7,b.color);box(x,21,w-2,2,'#fff9b2')}
 }
 let note=b.state==='intro'?b.hint:b.state==='warn'?({leap:'SLAM',charge:'CHARGE',volley:'FIREBALLS',rain:'STARFALL'})[b.move]+'!':b.hp===0?'BOSS DEFEATED':r.timer>0?r.notice:'';
 if(note){box(-note.length*3-6,45,note.length*6+12,16,'#10132be8');label(note,0,49,yellow)}
 c.restore()
}
