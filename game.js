'use strict';
const ui=document.querySelector('#ui');
let mode='title',previous='title',muted=false,audio,keys={},touch=false,ground,gap,leftArt,rightArt,small=false,zoom=1,arenaW=0,arenaH=0;
let run=null,scores=[];
try{scores=JSON.parse(localStorage.getItem('pixelquest.top10')||'[]');muted=localStorage.getItem('pixelquest.sound')==='off'}catch{}
function resize(){
 const ratio=innerWidth/innerHeight;
 small=ratio<1.1;
 H=round(clamp(600/ratio,334,small?660:384));W=round(H*ratio);
 if(W<300){W=300;H=round(W/ratio)}
 canvas.width=W;canvas.height=H;c=screenCtx;c.imageSmoothingEnabled=false;
 zoom=min(H/330,W/465);
 ground=round(H*(small?.74:.766));gap=round(min(W*.204,164*zoom));
 landscape();
 let n=ceil((W-gap)/2);
 leftArt=platformArt(n,H-ground+24,225,1);rightArt=platformArt(n,H-ground+24,429,-1);
 arenaH=342;arenaW=round(arenaH*ratio);
 if(arenaW<284){arenaW=284;arenaH=round(284/ratio)}
 layout()
}
function button(name,type,x,y,w,h,fn,kind='nav',held=false){
 let el=document.createElement('button');el.setAttribute('aria-label',name);el.title=name;
 let bw=kind==='nav'?30:kind==='touch'?36:kind==='mini'?97:136,bh=kind==='nav'?30:kind==='touch'?36:kind==='gold'?34:30;
 let img=surface(bw,bh,()=>{
 if(kind==='gold'){
 panel(0,0,bw,bh,'#ffce2e','#fff5a3','#e67013');box(5,4,bw-10,2,'#fff281');box(4,bh-8,bw-8,2,'#ffa71a');
 }else panel(0,0,bw,bh,'#172542','#7289ab','#243352');
 if(kind==='nav'||kind==='touch')icon(type,bw/2-1,bh/2-1);
 else{
 let col=kind==='gold'?'#20152a':cream;
 let title=surface(name.length*13-2,14,()=>label(name.toUpperCase(),0,0,col,'left',2,1));
 let tw=min(type?bw-37:bw-17,round(title.width*(kind==='gold'?.75:.67))),th=kind==='gold'?12:10;
 if(type==='hero')blit(portraits[name.startsWith('Equip ')?run.reward:selected],6,4,20,17);else if(type)icon(type,16,bh/2-2,col);
 blit(title,(bw-tw)/2+(type?10:0),bh/2-th/2-2,tw,th)
 }
 });
 el.append(img);
 el.style.cssText='left:'+((x-w/2)*100/W)+'%;top:'+((y-h/2)*100/H)+'%;width:'+w*100/W+'%;height:'+h*100/H+'%;';
 if(!held)el.onclick=()=>{unlock();fn()};
 else{
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);unlock();el.classList.add('held');action(type,true)};
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{action(type,false);el.classList.remove('held')};
 }
 ui.append(el)
}
function layout(){
 ui.replaceChildren();
 let k=small?min(W/340,1.4):H/360;
 function nav(name,ic,i,fn){
 let a=round((small?34:26)*k);button(name,ic,W-12*k-a*.5-i*(a+5*k),12*k+a*.5,a,a,fn)}
 if(mode==='title'||mode==='play'){
 nav(document.fullscreenElement?'Exit fullscreen':'Fullscreen',document.fullscreenElement?'shrink':'expand',0,fullscreen);
 nav(muted?'Enable sound':'Mute sound',muted?'mute':'sound',1,sound);
 nav('Controls','controls',2,()=>openPanel('help'));
 if(mode==='play')nav('Pause','pause',3,()=>openPanel('paused'))
 }
 if(mode==='title'){
 let scale=small?min(W/260,1.5):min(W/445,H/307);
 let y=H*(small?.417:.44);
 button('Leaderboard','cup',53*k,25*k,87*k,27*k,()=>openPanel('board'),'mini');
 button('Start game','start',W/2,y,136*scale,34*scale,start,'gold');
 button('Heroes','hero',W/2-51*scale,y+38*scale,97*scale,30*scale,roster,'mini');
 button('Boss rush','crown',W/2+51*scale,y+38*scale,97*scale,30*scale,()=>openPanel('rush'),'mini');
 }else if(mode==='play'){
 if(touch||matchMedia('(pointer:coarse)').matches){
 let a=min(46*k,W*.165);['left','right','attack','jump'].forEach((s,i)=>button(s,s,i<2?12+a*.5+i*(a+6):W-12-a*.5-(3-i)*(a+6),H-a*.75,a,a,null,'touch',true))
 }
 }else dialogButtons()
}
function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen();
 else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>openPanel('full'));
 else openPanel('full')
}
function sound(){
 muted=!muted;
 try{localStorage.setItem('pixelquest.sound',muted?'off':'on')}catch{}
 if(audio)audio.master.gain.value=muted?0:.45;
 if(!muted)tone(660,.12);layout()
}
let hintCache;
function hints(){
 let items=[['<','>','MOVE'],['SPACE','JUMP'],['X','ATTACK'],['P','PAUSE']];
 if(hintCache){let w=min(W*.92,302*H/342);blit(hintCache,(W-w)/2,H*.919-11*w/298,w,w*22/298);return}
 let row=hintCache=surface(298,22,()=>{
 let x=1;
 for(let item of items){
 let word=item.pop();
 for(let s of item){let w=max(17,s.length*6+9);
 box(x,3,w,15,'#0a1021');box(x+1,2,w-2,17,'#0a1021');box(x+1,3,w-2,13,'#bec6d2');box(x+2,3,w-4,14,'#bec6d2');
 box(x+2,3,w-4,12,cream);label(s,x+w/2,6,ink);x+=w+2}
 label(word,x+4,6,'#fff8d9','left');x+=word.length*6+20
 }
 });let w=min(W*.92,302*H/342);
 blit(row,(W-w)/2,H*.919-11*w/298,w,w*22/298)
}
function titleScreen(){
 backdrop(0,1);
 let n=ceil((W-gap)/2),sz=small?min(2,W/233):clamp(zoom*1.15,1,2);
 water(ground+round(H*.085),0);
 blit(leftArt,-8,ground-42);blit(rightArt,W-n-8,ground-42);
 let hx=round(n*.65),mx=W-hx;
 oval(hx,ground,16*sz,2,'#20432b');oval(mx,ground,12*sz,2,'#20432b');
 hero(hx,ground,1,false,false,0,sz*1.5);
 c.save();c.translate(mx,ground);c.scale(sz*.91,sz*.91);bossSprite({...guardians[0],id:0,dir:-1,x:0,y:0,state:'rest'});c.restore();
 for(let i=-1;i<=1;i++)coin(W/2+i*gap*.29,ground-10*zoom+abs(i)*12*zoom,1.25*zoom);
 box(0,H*.81,W,H*.19,grad(H*.81,H*.19,['#070e2000','#060b20c9','#060b20e6']));
 let w=round(min(W*(small?.858:.653),H*1.35)),h=round(w*logo.height/logo.width),x=round((W-w)/2),y=round(H*(small?.254:.238)-h/2);
 blit(logo,x,y,w,h);
 for(let [u,v,a] of [[-.04,.5,5],[.009,.05,3],[.98,.84,3],[1.04,.4,5],[.57,.02,4],[.31,.63,2]]){
 let xx=x+w*u,yy=y+h*v,ss=round((a+sin(4*t+u*24))*zoom);
 sparkle(xx,yy,ss+1,'#ffb821');sparkle(xx,yy,ss,'#ffffa2');box(xx-1,yy-1,3,3,'white')
 }
 if(!touch&&!matchMedia('(pointer:coarse)').matches)hints()
}
function draw(){
 if(run)playScreen();else titleScreen();
 if(!['play','title'].includes(mode))dialog()
}
let last=0,accum=0;
function frame(ms){
 let dt=min(.06,(ms-last)/1000);last=ms;
 if(['play','title','heroes','rush'].includes(mode))t+=dt;
 if(mode==='play'){
 accum+=dt;
 while(accum>=1/120&&mode==='play'){update(1/120);accum-=1/120}
 music()
 }
 draw();requestAnimationFrame(frame)
}
window.addEventListener('resize',resize);document.addEventListener('fullscreenchange',resize);
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;if(mode==='play')layout()}});
resize();requestAnimationFrame(frame);



// Fixed-step platform physics. Coordinates use the hero's feet as the origin.
const finalLevel=6;
function start(){
 run={level:1,score:0,coins:0,lives:3,hp:4,seed:floor(Math.random()*2**31)};
 generate();enter('play');jingle([64,67,72])
}
function generate(){
 let r=run;
 r.boss=null;r.reward=0;r.stars=[];r.lands=[];r.loot=[];r.foes=[];r.fx=[];r.cam=0;r.shake=0;r.flag=false;
 r.spawn={x:56,y:251};r.notice='LEVEL '+r.level;r.timer=1.2;
 rand=seeded(r.seed+r.level*2191);
 let x=0,y=251,n=10+r.level*2;
 function add(x,y,w,high=false,decor=0){
 const terrain={x,y,w,high,art:platformArt(w,high?16:354-y,rr(1,1e6),decor)};
 r.lands.push(terrain);return terrain
 }
 function loot(x,y,kind='coin'){r.loot.push({x,y,kind})}
 for(let i=0;i<=n;i++){
 let check=i===floor(n/2),last=i===n;
 let w=i===0?196:last?170:check?146:rr(86,158)-r.level*3;
 if(i===1)y=226;
 else if(i>1)y=clamp(y+rr(-30,34),168,259);
 let base=add(x,y,w,false,i===0?1:last?-1:0);
 if(last){r.goal={x:x+w-53,y};break}
 if(check){r.check={x:x+62,y};loot(x+95,y-26,'heart')}
 else if(i>0&&(i===1||rand()<.4+r.level*.07)){
 let speed=rr(18,32)+r.level*4;
 r.foes.push({x:x+w*.64,y,base,v:-speed,hop:r.level>=3&&rand()<.5,phase:rr(0,6)})
 }
 if(i%3===0||i===1){
 let a=x+round(w*.46),b=y-54;
 add(a,b,63,true);
 for(let j=0;j<3;j++)loot(a+10+21*j,b-17,(i===6&&j===1)?'heart':'coin')
 }
 if(!i)for(let j=0;j<3;j++)loot(88+18*j,y-21);
 let gap=i===0?46:rr(33,57+r.level*3);
 for(let j=0;j<3;j++)loot(x+w-4+(gap+8)*j/2,y-38-(j===1?18:0));
 x+=w+gap
 }
 r.end=x+170;rand=Math.random;spawn();
}
function spawn(){
 let r=run;r.stars=[];r.player={double:true,...r.spawn,vx:0,vy:0,dir:1,ground:true,grace:.1,buffer:0,attackBuffer:0,slash:0,cool:0,inv:.95,stun:0};
 r.cam=max(0,r.spawn.x-arenaW*.32);
 if(r.boss){let b=r.boss;b.shots=[];b.x=305;b.y=floorY;b.dir=-1;b.hit=0;phase(b,'intro',1.15)}
}
function action(type,down){
 if(down&&mode==='play'){
 const p=run.player;
 if(type==='jump'&&!keys.jump)p.buffer=.14;
 if(type==="attack"&&!keys.attack)p.attackBuffer=.13
 }
 keys[type]=down
}
function enter(next){
 keys={};accum=0;mode=next;layout()
}
function openPanel(which){previous=mode;enter(which)}
function closePanel(){enter(previous)}
function endRun(win=false){
 let r=run;
 if(win)r.score+=r.lives*500+r.hp*100;
 if(r.rush){enter(win?'win':'over');jingle(win?[60,67,72,76,84]:[60,55,48]);return}
 let item={points:r.score,level:r.level,coins:r.coins,win,time:Date.now()};
 let list=[item,...scores].sort((a,b)=>b.points-a.points||b.level-a.level);
 scores=list.slice(0,7);r.rank=scores.indexOf(item)+1;
 try{localStorage.setItem('pixelquest.top10',JSON.stringify(scores))}catch{r.temporary=true}
 enter(win?'win':'over');jingle(win?[60,64,67,72,76,79,84]:[67,63,60,55,48])
}
function mainMenu(){run=null;enter('title')}
function nextLevel(){
 if(run.rush){run.level+=2;beginFight();enter('play');return}
 run.level++;run.hp=min(4,run.hp+1);generate();enter('play');jingle([67,71,74])
}
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',ArrowUp:'jump',KeyW:'jump',KeyX:'attack',KeyJ:'attack'};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;

 if(e.code==='Tab')return;
 if(e.target instanceof HTMLButtonElement&&(e.code==='Enter'||(e.code==='Space'&&mode!=='play')))return;
 if(mode==='heroes'&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
 e.preventDefault();if(!e.repeat)browse(preview+(['ArrowRight','KeyD'].includes(e.code)?1:-1));return
 }
 if(!keyMap[e.code]&&!['KeyP','Escape','Enter','KeyM','KeyF'].includes(e.code))return;
 e.preventDefault();if(e.repeat)return;
 unlock();
 if(e.code==='KeyM'&&(mode==='title'||mode==='play'))sound();
 else if(e.code==='KeyF'&&(mode==='title'||mode==='play'))fullscreen();
 else if(e.code==='Escape'||e.code==='KeyP'){
 if(mode==='play')openPanel('paused');
 else if(['paused','help','full','board','heroes','rush'].includes(mode))closePanel();
 else if(['over','win'].includes(mode))mainMenu()
 }else if((e.code==='Enter'||e.code==='Space')&&mode!=='play'){
 if(mode==='heroes')applyHero();
 else if(mode==='rush'||(run?.rush&&['over','win'].includes(mode)))startRush();
 else if(mode==='title'||mode==='over'||mode==='win')start();
 else if(mode==='clear'){if(run.reward)chooseHero(run.reward);nextLevel()}
 else closePanel()
 }else if(mode==='play'&&keyMap[e.code])action(keyMap[e.code],true)
});
window.addEventListener('keyup',e=>{if(keyMap[e.code])action(keyMap[e.code],false)});
window.addEventListener('blur',()=>{keys={};if(mode==='play')openPanel('paused')});
function burst(x,y,colors,count=12,v=85){
 for(let i=0;i<count;i++)run.fx.push({x,y,vx:rr(-v,v),vy:rr(-v*1.6,8),life:rr(20,56)/100,col:pick(colors),sz:rr(1,3)})
}
function popup(x,y,txt){run.fx.push({x,y,vx:0,vy:-22,life:.6,txt})}
function hurt(fall){
 let r=run,p=r.player;
 if(!fall&&p.inv>0)return;
 r.shake=.17;tone(195,.24,'sawtooth',.09,53);
 if(fall||--r.hp<=0){
 if(--r.lives===0){endRun();return}
 r.hp=4;spawn();r.timer=1;r.notice='LIVES X '+r.lives
 }else{
 p.inv=1.4;p.stun=.14;p.vy=-161;p.vx=-99*p.dir;burst(p.x,p.y-18,['#f44432','#ff8940'])
 }
}
function update(dt){
 let r=run,p=r.player;
 r.timer-=dt;r.shake-=dt;
 for(let k of ['inv','slash','attackBuffer','buffer','grace','cool','stun'])p[k]-=dt;
 let axis=(keys.right?1:0)-(keys.left?1:0);
 if(p.stun<=0){
 let accel=dt*(p.ground?1550:1080);
 p.vx+=clamp(axis*152-p.vx,-accel,accel);
 if(axis)p.dir=axis;
 if(p.buffer>0&&(p.grace>0||(selected===1&&p.double))){
 if(p.grace<=0){p.double=false;burst(p.x,p.y,['#4dec96','#b3ff84'],16,77)}
 p.vy=-350;p.ground=false;p.buffer=0;p.grace=0;
 tone(325,.15,'square',.058,790);burst(p.x,p.y,['#def98a','#fff7dd'],6,43)
 }
 if((keys.attack||p.attackBuffer>0)&&p.cool<=0){
 p.attackBuffer=0;
 p.connected=false;p.slash=.26;p.cool=selected===2?.29:.36;
 if(selected===3)releaseStar(p);tone(800,.115,'triangle',.14,70);
 burst(p.x+p.dir*23,p.y-17,['#effffb','#79f4ff'],5,40)
 }
 }
 let oldY=p.y;
 p.x=clamp(p.x+p.vx*dt,8,r.end-10);p.vy=min(p.vy+850*dt,530);p.y+=p.vy*dt;
 let landed=false;
 for(let q of r.lands){
 if(p.x>q.x-5&&p.x<q.x+q.w+5&&oldY<=q.y&&p.y>=q.y&&p.vy>=0){
 if(!p.ground&&p.vy>144)burst(p.x,q.y-2,['#e6e9a1','#91d82c'],6,40);
 p.y=q.y;p.vy=0;landed=true;p.grace=.105
 }}
 p.ground=landed;if(landed)p.double=true;
 moveStars(dt);
 if(r.boss){
 updateFight(dt);advanceEffects(r,dt);return
 }
 if(p.y>303){burst(p.x,291,['#8af6ff','#fff'],22);hurt(true);return}
 for(let item of r.loot){
 if(item.gone||abs(p.x-item.x)>13||abs(p.y-15-item.y)>20)continue;
 item.gone=true;
 if(item.kind==='coin'){
 r.score+=100;r.coins++;tone(990,.08);tone(1320,.12,'square',.059,0,.065);
 burst(item.x,item.y,[yellow,'#fffccc','#ffa015'],9,60)
 }else{
 r.hp=min(4,r.hp+1);r.score+=200;burst(item.x,item.y,['#ff4348','#ffafca']);
 popup(item.x,item.y-13,'+200');jingle([72,76,79])
 }}
 for(let e of r.foes){
 if(e.dead)continue;
 e.x+=e.v*dt;
 if(e.x<=e.base.x+14||e.x>=e.base.x+e.base.w-14)e.v*=-1;
 e.phase+=dt*3;e.y=e.base.y-(e.hop?max(0,sin(e.phase))*28:0);
 let dx=(e.x-p.x)*p.dir,dy=e.y-p.y;
 let attack=p.slash>0&&dx>=-9&&dx<=41&&dy>=-20&&dy<35;
 let stomp=abs(dx)<16&&p.vy>0&&oldY<=e.y-16&&dy<23&&dy>=11;
 let star=r.stars.find(s=>!s.gone&&abs(s.x-e.x)<14&&abs(s.y-e.y+11)<14);
 if(star)star.gone=true;
 if(attack||stomp||star){
 e.dead=true;r.score+=300;r.shake=.07;
 if(stomp)p.vy=-246;burst(e.x,e.y-12,['#b453ff','#ffb9ef','#6223ea'],22,90);popup(e.x,e.y-27,'+300');tone(330,.14,'square',.08,96);
 }else if(abs(dx)<14&&dy>-17&&dy<27){hurt(false);if(p!==r.player||mode!=='play')return}
 }
 if(!r.flag&&p.x>=r.check.x){
 r.spawn={...r.check};r.flag=true;r.notice='CHECKPOINT';r.timer=1.1;jingle([69,76,81]);burst(r.check.x,r.check.y-35,[cream,yellow])
 }
 if(p.x>=r.goal.x-13&&p.y<=r.goal.y+3){
 r.score+=1000;
 if(r.level%2===0)beginFight();
 else{enter('clear');jingle([64,67,72,76])}
 return
 }
 r.cam=clamp(r.cam+(p.x-arenaW*.32-r.cam)*min(1,dt*10),0,max(0,r.end-arenaW));
 advanceEffects(r,dt)
}
function advanceEffects(r,dt){
 r.fx=r.fx.filter(a=>{a.life-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;if(!a.txt)a.vy+=267*dt;return a.life>0})
}
function gate(x,y){
 for(let [s,col] of [[22,ink],[20,'#7741ad'],[17,'#fadf77'],[15,'#5920ab'],[12,'#35bfff'],[9,'#79fbfc']]){
 oval(x,y-30,s,s,col);box(x-s,y-30,s*2+1,31,col)
 }
 for(let i=0;i<13;i++)sparkle(x+sin(i*16+t*2)*9,y-((i*5+t*18)%37),1,'white');
 box(x-24,y-3,49,4,'#4a264b');box(x-23,y-4,47,2,yellow);glow(x,y-20,32,'#88fbff60')
}
function flag(x,y,on){
 box(x-2,y-44,5,44,ink);box(x-1,y-44,2,44,'#ddd9bb');oval(x,y-45,3,3,ink);oval(x,y-45,2,2,yellow);
 for(let i=0;i<21;i++){
 let z=y-41+sin(t*5-i*.21)*1.5;
 box(x+2+i,z,1,16-i*.58,ink);box(x+2+i,z+1,1,13-i*.56,on?yellow:'#fc4237')
 }
}
function playScreen(){
 if(run.boss){fightScreen(run);return}
 drawWorld()
}
function drawWorld(){
 let r=run,p=r.player,scale=H/arenaH,dy=round((arenaH-342)*.62);
 backdrop(r.cam*scale,r.level);
 water(round((dy+292)*scale),r.cam);
 c.save();c.scale(scale,scale);
 let jiggle=r.shake>0&&mode==='play'?rr(-2,2):0;
 c.translate(-round(r.cam)+jiggle,dy+jiggle);
 for(let q of r.lands)if(q.x+q.w>=r.cam-15&&q.x<=r.cam+arenaW+15){
 if(!q.high&&arenaH>342)box(q.x,340,q.w,arenaH-340,"#211830");
 blit(q.art,q.x-8,q.y-42)
 }
 flag(r.check.x,r.check.y,r.flag);gate(r.goal.x,r.goal.y);
 for(let a of r.loot)if(!a.gone&&a.x>=r.cam-12&&a.x<=r.cam+arenaW+12){
 if(a.kind==='coin')coin(a.x,a.y);else blit(heart,a.x-7,a.y-6+sin(t*3)*3,16,15)
 }
 for(let e of r.foes)if(!e.dead&&e.x>r.cam-16&&e.x<r.cam+arenaW+16){
 oval(e.x,e.base.y,12,2,'#193c2e99');monster(e.x,e.y,Math.sign(e.v),1.25)
 }
 drawStars(r);
 if(p.ground)oval(p.x,p.y,13,2,'#193c2eaa');
 if(p.inv>0&&p.inv<.9&&floor(p.inv*12)%3===1)c.globalAlpha=.62;
 hero(p.x,p.y,p.dir,abs(p.vx)>10,!p.ground,p.slash,1.25);c.globalAlpha=1;
 for(let a of r.fx)if(a.txt){
 label(a.txt,a.x+1,a.y+1,ink);label(a.txt,a.x,a.y,yellow)
 }else box(a.x,a.y,a.sz,a.sz,a.col);
 c.restore();
 if(small)box(0,H*.84,W,H*.16,grad(H*.84,H*.16,["#0a122300","#0a1223eb"]));
 hud(r)
}
function hud(r){
 let k=small?min(W/340,1.4):H/360;
 c.save();c.scale(k,k);
 panel(10,10,small?134:196,42,'#111931ec');
 label('SCORE',18,18,yellow,'left',1,1);label(String(r.score).padStart(6,'0'),60,18,cream,'left',1,1);
 for(let i=0;i<4;i++){
 c.globalAlpha=i<r.hp?1:.25;blit(heart,18+i*16,30)
 }
 c.globalAlpha=1;label('X'+r.lives,90,32,cream,'left',1,1);
 if(small){panel(10,54,76,42,"#111931ec");c.translate(-128,44)}
 label('LEVEL '+r.level,146,18,yellow,'left',1,1);coin(151,36,.85);label(String(r.coins).padStart(3,'0'),162,32,cream,'left',1,1);
 c.restore();
 if(!r.boss&&r.timer>0&&mode==='play'){
 let y=H*.25;
 for(let xx of [-1,1])for(let yy of [-1,1])label(r.notice,W/2+xx,y+yy,ink,"center",2,1);
 label(r.notice,W/2+2,y+2,ink,'center',2,1);label(r.notice,W/2,y,cream,'center',2,1)
 }
}


// Menus use the same pixel grid as the scene. Real buttons keep tab navigation available.
function geometry(){
 let h={heroes:254,rush:240,help:245,paused:180,board:236,full:146,over:236,win:run?.reward?278:236,clear:run?.reward?250:192}[mode],
 w=252,k=min(W/(w+28),H/(h+44),1.48);
 return {w,h,k,x:round((W-w*k)/2),y:round((H-h*k)/2)}
}
function dialogButtons(){
 const {h,k,y}=geometry();
 let add=(text,where,fn,gold=false,ic='')=>button(text,ic,W/2,y+where*k,136*k,(gold?34:30)*k,fn,gold?'gold':'dark');
 if(mode==='heroes'){
 rosterButtons();
 if(hasHero(preview))button(selected===preview?'Done':'Equip','',W/2-50*k,y+219*k,97*k,34*k,applyHero,'gold');
 button('Back','',W/2+(hasHero(preview)?51:0)*k,y+219*k,97*k,30*k,closePanel,'mini')
 }else if(mode==='rush'){
 add('Fight',170,startRush,true,'start');add('Back',207,closePanel)
 }else if(mode==='paused'){
 add('Resume',91,closePanel,true,'start');add('End run',133,()=>endRun())
 }else if(mode==='over'||mode==='win'){
 let off=run.reward?42:0;
 add('Play again',129+off,run.rush?startRush:start,true);
 if(run.reward)add('Equip '+heroes[run.reward].name,168+off,()=>{chooseHero(run.reward);mainMenu()},false,'hero');
 else if(run.rush)add('Heroes',168,roster,false,'hero');
 else add('Leaderboard',168,()=>openPanel('board'),false,'cup');
 add('Main menu',204+off,mainMenu)
 }else if(mode==='clear'){
 if(run.reward){
 add('Equip '+heroes[run.reward].name,169,()=>{chooseHero(run.reward);nextLevel()},true);
 add('Keep '+heroes[selected].name,207,nextLevel)
 }else add(run.rush?'Next boss':'Next level',130,nextLevel,true)
 }else add('Back',h-32,closePanel)
}
function dialog(){
 box(0,0,W,H,'#050b22af');
 let {x,y,w,h,k}=geometry();
 c.save();c.translate(x,y);c.scale(k,k);panel(0,0,w,h,'#13213f','#9bafd2','#273760');
 let title={heroes:'HEROES',rush:'BOSS RUSH',help:'CONTROLS',board:'LEADERBOARD',paused:'PAUSED',over:'RUN OVER',win:run?.rush?'RUSH COMPLETE':'QUEST COMPLETE',clear:run?.boss?'BOSS DEFEATED':'LEVEL CLEAR',full:'FULLSCREEN'}[mode];
 label(title,w/2,21,ink,'center',2,1);label(title,w/2,19,yellow,'center',2,1);
 box(18,45,w-36,1,'#455983');
 if(mode==='heroes')rosterText();
 else if(mode==='rush'){
 guardians.forEach((g,i)=>{
 let x=46+i*80;
 c.save();c.translate(x,103);c.scale(.8,.8);bossSprite({...g,x:0,y:0,dir:i===0?1:-1,id:i});c.restore();
 label(g.name,x,110,g.color)
 });
 label('DEFEAT EACH BOSS TO UNLOCK A HERO.',126,128);
 label('3 LIVES / NO LEADERBOARD SCORE',126,140,'#9cdefc')
 }else if(mode==='help'){
 [['MOVE','A D  /  < >'],['JUMP','SPACE  /  W'],['ATTACK','X  /  J'],['PAUSE','P  /  ESC'],['SOUND','M']].forEach(([a,b],i)=>{
 label(a,24,58+i*16,'#85e9ff','left',1,1);label(b,w-24,58+i*16,cream,'right',1,1)
 });
 box(18,138,w-36,1,'#455983');label('JUMP ON SLIMES OR SWING YOUR SWORD.',w/2,149);
 label('BOSSES GUARD LEVELS 2 / 4 / 6.',w/2,163);
 label('EVADE WARNINGS AND STRIKE UP CLOSE.',w/2,177)
 }else if(mode==='board'){
 if(scores.length){
 ['RANK','LEVEL','COINS','SCORE'].forEach((s,i)=>label(s,[36,87,143,202][i],56,'#77ddfa'));
 scores.forEach((s,i)=>{
 let col=i===0?yellow:cream;
 if(i%2===0)box(18,69+15*i,w-36,13,'#233454');
 [i+1,s.win?'WIN':s.level,s.coins,String(s.points).padStart(6,'0')].forEach((v,j)=>label(v,[36,87,143,202][j],72+15*i,col,'center',1,1))
 })
 }else{
 icon('cup',126,88);label('NO SCORES YET',126,109,cream,'center',1,1);label('FINISH A RUN TO SET YOUR SCORE.',126,130)
 }
 label('TOP 7 RUNS ON THIS DEVICE',126,181,'#a3bfdf')
 }else if(mode==='full'){
 label('FULLSCREEN IS UNAVAILABLE',126,60);label('IN THIS BROWSER.',126,77)
 }else if(mode==='paused'){
 label('LEVEL '+run.level+'   SCORE '+run.score,126,56)
 }else{
 label('SCORE '+String(run.score).padStart(6,'0'),126,60,cream,'center',2,1);
 label('LEVEL '+run.level+'     '+run.coins+' COINS',126,84,'#92e8ff','center',1,1);
 if(run.reward){
 let h=heroes[run.reward];
 hero(48,138,1,false,false,0,1.26,run.reward);
 label(h.name+' UNLOCKED',149,105,h.color,'center',1,1);
 label(h.perk,149,119,cream);
 label(sessionOnly?'SESSION ONLY':mode==='win'?'EQUIP FOR YOUR NEXT RUN':'BOTH CHOICES CONTINUE',149,133,'#a5c8ef')
 }else if(mode==='clear')label(run.rush?'FULL HEALTH NEXT FIGHT':'+1000 POINTS   +1 HP UP TO MAX',126,162);
 else if(run.rush)label('BOSS RUSH',126,99,yellow);
 else if(run.temporary)label('SCORE SAVED FOR THIS SESSION',126,99);
 else if(run.rank)label('LOCAL RANK '+run.rank,126,99,yellow);
 }
 c.restore()
}
// Sequenced pulse melody, triangle bass and short percussive ticks.
function unlock(){
 try{
 if(!audio){
 let ctx=new (window.AudioContext||window.webkitAudioContext)(),master=ctx.createGain();
 master.gain.value=muted?0:.45;master.connect(ctx.destination);
 audio={ctx,master,beat:0,when:0}
 }
 if(audio.ctx.state==='suspended')audio.ctx.resume()
 }catch{}
}
function tone(freq,dur,wave='square',vol=.065,end=0,delay=0){
 if(!audio||muted)return;
 let {ctx,master}=audio,o=ctx.createOscillator(),g=ctx.createGain(),s=ctx.currentTime+delay;
 o.type=wave;o.frequency.setValueAtTime(freq,s);if(end)o.frequency.exponentialRampToValueAtTime(end,s+dur);
 g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(vol,s+.006);
 g.gain.setValueAtTime(vol*.72,s+dur*.52);g.gain.exponentialRampToValueAtTime(.0001,s+dur);
 o.connect(g).connect(master);o.start(s);o.stop(s+dur+.01)
}
const hz=n=>440*2**((n-69)/12);
function jingle(notes){notes.forEach((n,i)=>tone(hz(n),.23,'square',.066,0,i*.106))}
const melody=[76,0,79,81,0,79,76,74,72,0,74,76,0,67,0,72,69,0,72,76,79,0,76,0,74,0,71,0,67,69,71,74,76,0,79,84,0,81,79,76,77,0,76,72,69,0,72,0,74,0,77,81,79,0,77,74,76,0,74,71,72,0,0,0];
function music(){
 if(!audio||muted)return;
 let a=audio,now=a.ctx.currentTime;
 if(a.when<now)a.when=now+.012;
 while(a.when<now+.105){
 let i=a.beat%64,delay=a.when-now,key=[0,2,-3][(run.level-1)%3];
 if(run.boss){
 let root=[40,40,36,38,40,43,38,35][i>>3]+run.boss.id;
 tone(hz(root+[12,19,15,24,12,19,22,15][i%8]),.105,'square',.03,0,delay);
 if(i%2===0)tone(hz(root),.19,'triangle',.17,0,delay);
 if(i%4===0)tone(180,.087,'sine',.14,40,delay);
 a.beat++;a.when+=.117;continue
 }
 if(melody[i])tone(hz(melody[i]+key),melody[(i+1)%64]?.128:.245,'square',.032,0,delay);
 if(i%2===0)tone(hz([48,45,41,43,48,41,43,48][i>>3]+key+(i%4?7:0)),.21,'triangle',.125,0,delay);
 if(i%4===0)tone(149,.087,'sine',.135,44,delay);
 if(i%4===2)tone(1860,.034,'square',.012,464,delay);
 a.beat++;a.when+=.139-.003*run.level
 }
}
