'use strict';
const canvas=document.querySelector('#world'), screenCtx=canvas.getContext('2d',{alpha:false});
let c=screenCtx,W=576,H=324,t=0,rand=Math.random;
const {floor,round,ceil,sin,cos,PI,abs,min,max}=Math, ink='#10112b', cream='#fff6cf', yellow='#ffdb4a';
const rr=(a,b)=>floor(a+rand()*(b-a+1)), pick=a=>a[rr(0,a.length-1)],clamp=(a,l,h)=>min(h,max(l,a));
function seeded(n){return ()=>{n=(n+0x6D2B79F5)|0;let q=Math.imul(n^n>>>15,1|n);q^=q+Math.imul(q^q>>>7,61|q);return ((q^q>>>14)>>>0)/4294967296}}
function surface(w,h,paint){const prev=c,s=document.createElement('canvas');s.width=ceil(w);s.height=ceil(h);c=s.getContext('2d');c.imageSmoothingEnabled=false;paint();c=prev;return s}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function blit(s,x,y,w=s.width,h=s.height){c.drawImage(s,round(x),round(y),round(w),round(h))}
function oval(x,y,w,h,color){for(let i=-floor(h);i<=h;i++){let a=round(w*Math.sqrt(max(0,1-(i/(h+.4))**2)));box(x-a,y+i,a*2+1,1,color)}}
function line(x,y,X,Y,col,s=1){let n=max(1,abs(X-x),abs(Y-y));for(let i=0;i<=n;i++)box(x+(X-x)*i/n,y+(Y-y)*i/n,s,s,col)}
function sparkle(x,y,n,col='#fffbd5'){box(x-n,y,2*n+1,1,col);box(x,y-n,1,n*2+1,col);if(n>=3)box(x-1,y-1,3,3,col)}
function grad(y,h,colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((p,i)=>g.addColorStop(i/(colors.length-1),p));return g}
function glow(x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');box(x-r,y-r,2*r,2*r,g)}
// Background layers are rasterized once at the game's pixel resolution.
let sky,far,mid,near,trees;
function cloud(x,y,s){
 const bumps=Array.from({length:15},(_,i)=>[i*5,rr(2,9)+sin(i*PI/14)**2*rr(6,24)]);
 for(let k=0;k<3;k++){
 let col=['#9ae9f0','#d6fcf5','#fffef1'][k];
 for(let [dx,h] of bumps)oval(x+dx*s,y-k*4*s-h*.24*s,(h*.65+2)*s,h*s*.6,col)
 box(x-5*s,y-k*5*s,80*s,5*s,col);
 }for(let i=0;i<8;i++)box(x+rr(-20,80)*s,y+rr(6,15)*s,rr(4,23)*s,rr(1,2),'#c7f9f1')
}
function hills(base,ampl,co,bright,step){
 let last=base;for(let i=0;i<W+step;i+=step){
 let next=base-rr(0,ampl);
 for(let j=0;j<step;j++){
 let h=round(last+(next-last)*j/step+sin(j*.32)*1.5+rr(-1,1));
 box(i+j,h,1,H-h,co);if(next>last)box(i+j,h,1,rr(2,9)+j*.32,bright)
 }last=next}
}
const palettes=[
 ['#328b9c','#3eaca5','#51c9b0','#82ddb0'],
 ['#125568','#117278','#168d78','#25a076','#48ba70'],
 ['#0a3047','#084951','#0e6957','#118654','#37a952','#79cb4f'],
 ['#091932','#063336','#05533b','#08723e','#19913e','#4eb839','#9fdd42']
];
function bush(x,y,r,p,detail=1){
 let h=round(r*.68);oval(x,y,r,h,p[0]);
 for(let l=1;l<p.length;l++){
 let w=round(r*(1-l*.085));
 let yy=y-l*h/(p.length-1)*.83;
 for(let j=-w;j<w;j+=rr(2,4)){
 let z=round(yy+(j/w)**2*h*.5+rr(-2,2));
 if(l<p.length-2)oval(x+j,z,rr(3,6),rr(2,5),p[l]);
 if(rand()<.84)for(let k=0;k<detail;k++){
 const u=rr(2,5),v=rr(-3,3);box(x+j,z+v,u,2,p[l]);box(x+j+1,z+v-1,u-1,1,p[l]);if(rand()<.3)box(x+j+2,z+v-3,2,1,p[l])
 }
 }}
}
function forest(depth){
 let p=palettes[depth],r=12+depth*5;
 for(let x=-r;x<W+2*r;x+=rr(7,14)){
 let pos=x/W;let y=H*(.56+depth*.11-.15*(2*pos-1)**2)+sin(x*.034)*9+rr(-8,10);
 box(x,y,24,H,p[0]);bush(x,y,rr(r-6,r+7),p,2)
 }
}
function vine(x,y,d,side=1){
 let prev=x;for(let i=0;i<=d;i++){
 let a=round(x+sin(i*.14)*1.6);
 box(a-1,y+i,3,1,'#062435');box(a,y+i,1,1,'#37883e');
 if(i%7===2){let b=i%2?1:-1;oval(a+b*2,y+i,2,2,'#096036');box(a+b*3,y+i-1,2,1,'#71bd36');box(a+b*2,y+i+2,1,2,'#0a6331')}
 prev=a}
}
function tree(x,base,r,sign){
 const bark=['#181732','#30203a','#4b2841','#673540','#8c4640','#ad5c3e','#ce8046','#f3ae58'];
 const f=y=>x+sign*(sin(y*.03)*5+sin(y*.058)*2+max(0,y-base*.75)*.35);
 const width=y=>r*(1+max(0,(y-base*.73)/base)**2*13+sin(y*.047)*.07);
 // Forks and roots
 for(let k=0;k<3;k++){
 let sy=k===2?base-16:base*(.38+k*.23),sx=f(sy),len=k===2?90:rr(47,78);
 for(let i=0;i<len;i++){
 let a=sx+sign*i,b=sy+(k===2?1:-1)*(i*.35+max(0,i-len*.55)*.95)+sin(i*.13)*2;
 let w=round(2+r*.5*(1-i/len));
 box(a,b-w,2,2*w+2,bark[0]);box(a,b-w+2,2,w*1.6,bark[2]);box(a,b-w+2,2,w*.55,bark[4]);box(a,b-w+2,2,2,bark[6]);
 if(i>24&&i%21===0&&k!==2)vine(a,b+w,rr(9,32))
 }
 if(k<2)for(let j=0;j<7;j++)bush(sx+sign*(len+rr(-16,14)),sy-len*.83+rr(-8,6),rr(12,24),palettes[2],2)
 }
 let tracks=Array.from({length:27},(_,j)=>({u:j/13-1,z:rr(0,100),col:clamp(1+floor(j/6)+rr(-2,1),1,6)}))
 for(let y=-1;y<base+25;y++){
 let a=f(y),w=width(y);box(a-w-2,y,w*2+5,1,bark[0]);
 for(let tr of tracks){
 let u=tr.u*w+sin(tr.z+y*.074)*1.8+sin(y*.021+tr.z)*2.7;
 let col=tr.col+(sin(y*.094+tr.z)>.64?1:0)-(sin(y*.2+tr.z)>.89?1:0);
 box(a+sign*u-(sign<0?5:0),y,6,1,bark[col]);
 if(rand()<.034)box(a+sign*u,y,2,rr(2,8),bark[max(0,col-1)])
 }}
 for(let i=0;i<7;i++){
 let y=rr(30,base-8),a=f(y)+sign*rr(-r,r);
 if(i%2){vine(a,y,rr(16,52));bush(a,y,9,palettes[3])}
 else{oval(a,y,6,3,bark[0]);oval(a,y-1,6,2,bark[4]);box(a-5,y-2,9,1,bark[7])}
 }
}
function landscape(){
 rand=seeded(458);
 sky=surface(W,H,()=>{
 box(0,0,W,H,grad(0,H*.64,['#248aed','#47c8fa','#76eee9','#fff6b0']));
 glow(W*.5,H*.38,H*.49,'#eefff77a');
 for(let i=0;i<11;i++)cloud(rr(-40,W),rr(32,H*.51),rr(3,9)/10);
 cloud(W*.19,H*.42,1.4);cloud(W*.66,H*.38,1.6);
 for(let i=0;i<14;i++)cloud(rr(-40,W),H*.53+rr(-8,11),1);
 });
 far=surface(W,H,()=>{
 hills(H*.61,43,'#73cfcd','#abecce',43);
 hills(H*.67,50,'#44b3ba','#66c7bd',32);
 forest(0);forest(1)
 });
 mid=surface(W,H,()=>{
 for(let i=0;i<16;i++){
 let x=rr(-10,W),y=H*.63+rr(-30,25);
 box(x,y,rr(4,9),H,'#125364');bush(x,y,rr(12,23),palettes[1],2)
 }
 forest(2);forest(3)
 });
 trees=surface(W,H,()=>{
 let r=min(26,W*.05);
 tree(.08*W,H*.84,r,1);tree(W*.92,H*.88,r*1.22,-1);
 for(let sign of [-1,1]){
 let start=sign===1?0:W;
 for(let j=0;j<3;j++){
 let x=start+sign*(.1+j*.055)*W;
 vine(x,-10,rr(41,99));
 }
 for(let i=0;i<=W*.32;i+=10){
 let y=(1-i/(W*.33))**2*H*.19;
 bush(start+i*sign,y+rr(-10,9),rr(18,33),palettes[2],2)
 }
 for(let i=0;i<=W*.32;i+=11){
 let y=(1-i/(W*.33))**2*H*.15-8;
 bush(start+i*sign,y+rr(-7,6),rr(22,34),palettes[3],2);
 if(y>16)box(start+i*sign-12,-1,24,y,'#083539')
 }
 for(let j=0;j<6;j++)bush(start+rr(0,W*.15)*sign,H*.75+rr(-22,19),rr(15,30),palettes[3],2)
 }
 });
 rand=Math.random;
}
function scrollLayer(layer,pos){
 let a=round(pos)%W;blit(layer,-a,0);if(a)blit(layer,W-a,0)
}
function backdrop(cam,level){
 blit(sky,0,0);scrollLayer(far,cam*.11);scrollLayer(mid,cam*.28);
 scrollLayer(trees,cam*.55);
 for(let i=0;i<4;i++){
 let x=W*(.26+.037*i)+sin(t*.22)*5;
 c.fillStyle=['#fff7bd10','#fff7bd1a','#fff7bd09','#fff7bd12'][i];
 c.beginPath();c.moveTo(x,0);c.lineTo(x+5+i*3,0);c.lineTo(x-H*.31+16+i*5,H*.86);c.lineTo(x-H*.31,H*.86);c.fill()
 }
 if(level%3===2)box(0,0,W,H,grad(0,H,['#e551947d','#ff8d3050','#6e176851']));
 if(level%3===0)box(0,0,W,H,grad(0,H,['#101049d0','#2530909c','#30155b77']));
 for(let i=0;i<52;i++){
 let x=((i*131.58+t*(3+i%5)-cam*.62)%(W+20)+W+20)%(W+20)-8,y=(i*76.34+sin(i+t)*6+t*2)%(H*.9);
 if(i%4===0){box(x,y,3,2,'#8ddd45');box(x+round(sin(t*3+i)),y-1,2,1,'#d1f552')}
 else if(sin(i*6+t*2)>.2){if(i%3===0)glow(x,y,7,'#f5ff6877');box(x,y,1+i%2,1+i%2,'#fff69d')}
 }
}
function water(top,cam){
 box(0,top,W,H-top,grad(top,H-top,['#42e4ff','#0781dc','#143b9b','#0a244d']));
 for(let i=0;i<160;i++){
 let j=1+(i*7.79)%(H-top),x=(i*37.12+sin(t*1.7+i)*6-cam*.8)%(W+26);
 box((x+W+26)%(W+26)-18,top+j,3+(i%14),1,i%3?'#7bfbff60':'#123cb263')
 }
 for(let i=0;i<W;i+=4){let y=top+sin(i*.15+t*3)*1.1;
 box(i,y-1,4,3,'#6fffff');if(sin(i*.1+t*4)>.05)box(i,y-2,4,2,'#ecffff')}
}

function plant(x,y,h){
 for(let i=-3;i<=3;i++){
 let len=rr(h*.4,h),col=pick(['#0b8751','#29953e','#48b632','#77d52a']);
 for(let j=0;j<len;j++){
 let a=x+i*j*j/len*.38,b=y-j;
 box(a-1,b,4,2,'#09352e');box(a,b,2,2,col);if(j>len*.6)box(a+1,b,1,1,'#a3ea46')
 }}
}
function mushroom(x,y,r){
 let top=y-r*1.22;
 oval(x,y-r*.5,r*.45,r*.72,ink);oval(x,y-r*.5,r*.34,r*.62,'#c47750');oval(x-r*.09,y-r*.44,r*.18,r*.5,'#ffe3a2');
 oval(x,top,r+1,r*.52+1,ink);oval(x,top,r,r*.51,'#961538');oval(x,top-r*.14,r*.95,r*.46,'#ed2631');oval(x-1,top-r*.29,r*.72,r*.32,'#ff5635');
 for(let [a,b] of [[-.64,-.12],[-.24,-.46],[.35,-.23],[.76,0],[0,.07]])oval(x+a*r,top+b*r,r*.13,r*.1,'#fff3b1')
}
function flower(x,y,h,col){
 line(x,y,x,y-h,'#96cf39');box(x-3,y-4,3,2,'#50a431');
 let b=y-h;box(x-1,b-3,3,7,col);box(x-3,b-1,7,3,col);box(x-1,b-1,3,3,'#fa9731');box(x-1,b-1,2,2,'#fff983')
}
function platformArt(w,h,seed,decor=0){
 let save=rand;rand=seeded(seed);
 let s=surface(w+16,h+55,()=>{
 c.translate(8,42);
 box(0,0,w,h,ink);box(2,2,w-4,h-4,'#331e34');
 for(let y=7;y<h-3;y+=12)for(let a=rr(-12,0);a<w-5;){
 let size=rr(9,23),x=max(2,a),ww=min(a+size,w-2)-x;
 if(ww>4){
 let col=pick(['#5f3540','#4d2b3e','#79403c','#512f3c','#462740']);
 box(x,y+1,ww-1,10,'#21182d');box(x+1,y,ww-3,9,col);box(x,y+2,ww-1,5,col);
 box(x+1,y,ww-4,2,'#9c573d');box(x+1,y+1,2,5,'#84443b');
 if(ww>8){box(x+ww-5,y+5,4,3,'#392237');box(x+3,y+1,rr(1,4),1,'#c57a45')}
 }a+=size}
 for(let i=0;i<w;i+=rr(9,24))plant(i,-1,rr(5,13));
 for(let i=5;i<w-4;i+=rr(15,35)){
 if(rand()<.4)flower(i,0,rr(6,12),pick(['#ff669f','#fff7c1','#ffcf32']));
 else if(rand()<.4)mushroom(i,0,rr(3,6))
 }
 if(decor){
 c.save();if(decor<0){c.translate(w,0);c.scale(-1,1)}
 plant(19,0,22);mushroom(w*.19,1,16);mushroom(w*.19-15,2,8);plant(w*.19+13,1,13);
 for(let i=0;i<4;i++)flower(w*.34+i*6,0,rr(6,16),i%2?'#ff88c0':'#fffce0');
 plant(w*.83,1,15);flower(w*.84,0,16,'#fffbed');flower(w*.88,0,10,'#ffc134');
 c.restore()
 }
 for(let i=3;i<w-4;i+=rr(13,38))vine(i,5,rr(9,min(h+1,33)));
 box(0,0,w,9,'#0c2431');box(0,0,w,6,'#1c8333');
 for(let i=0;i<w-2;i+=3){
 let h=rr(3,8)+round(sin(i*.31)*2);
 box(i,1,4,h+3,'#10332a');box(i+1,1,3,h+5,'#10332a');
 box(i,0,3,h+2,'#147335');box(i+1,0,2,h,'#3daa2b');box(i,-1,4,rr(3,6),'#70d329');box(i,-1,3,rr(1,3),'#c0fa3e');
 if(i%2)box(i,-2,rr(1,3),2,'#e2ff60');
 if(rand()<.42)line(i,0,i+rr(-2,2),-rr(3,6),'#96e831')
 }
 });rand=save;return s
}
const colors={K:'#100e25',h:'#8b1933',r:'#db2030',R:'#ff5031',a:'#ff9639',s:'#d96544',f:'#ffbc79',w:'#ffe2a8',W:'#ffffff',p:'#482042',B:'#142766',b:'#1752bd',C:'#21a7f7',c:'#6ceafe',l:'#552541',o:'#9d4431',O:'#e77e3c',g:'#ffd744',m:'#6535b2',v:'#973aec',V:'#d878ff',P:'#ffb4fb',D:'#39235f'};
function sprite(data){let rows=data.trim().split('/');return surface(max(...rows.map(a=>a.length)),rows.length,()=>rows.forEach((row,y)=>[...row].forEach((k,x)=>{if(colors[k])box(x,y,1,1,colors[k])})))}
const head=sprite(`
........KK....KK/
...KK..KrRKKKKrK/
...KrKKrRRaRRRRK.KK/
...KhRRaRRRRRRRKKRK/
.KKKrRRRRRRRrRRRRK/
..KrRRRrRRRrRRaRRRK/
.KhRRRrRRRrRRRRRrRRK/
KhhrrrRrrrhrrRSRhrrK/
.KhhrrhhrhsrhsfshhK/
..KhrhhKsfshfffKffK/
.KhhhsfsfffKfffKfwK/
..KhhssffffKfffKfwK/
...KhhKsffffwwwwwK/
..KBBBKKssfffffKK/
..KbCCbbKKKKKKKbK/
...KbbCCCCCCCCbK/
....KBBBbbbbBBK`.replace(/\s/g,''));
const body=sprite('...KBBbbCCbbBBK/...KbCbBbbcCbBKK/..KBCbBbCCCbBbcbK/..KBbbKbCCCbBKbbK/.KoooKKbbbbbbKooK/.KOffKlolggolKffK/.KoffKBBbggoBKooK/..KKKBbbbBBbbBKK/....KBBBKKKBBBK');
const boot=sprite('KbbbBK/KBBBKK/KooOoK/KoloookK/KlOOoooK/KKKKKKKK'.replace('k','o'));
const slime=sprite('....KK.........KK/...KVK.........KVK/...KPVK.KKKKK.KPVK/...KVVmKVVVVVKmvVK/..KmvvVPPPPVVVvvmK/..KmvVPPPVPVVVvvvK/.KmvVPPVVVVVVVVvvvK/.KvVVPVVVVVVVVVVvvK/KmvVVVKKVVVVVKKVVvvK/KvvVVKWKKVVVKWKKVvvK/KvvVVKKKKVVVKKKKVvmK/KvvvVKKgKVVVKKgKVvmK/KmvPVVKKVVVVVKKVPPmK/KmmvvvvvvKKKvvvvvmmK/.KDmmvvvvvvvvvvmmmDK/.KDDmmmmmmmmmmmmmDDK/..KKKKKKKKKKKKKKKKK');
const heart=sprite('..KKK...KKK../.KRRrK.KRRrK./KRWWRrKRrrrhK/KRWRRrrr rrrhK/KRRRrrrrrrrhK/KRrrrrrrrrrhK/.KrrrrrrrrhK./..KrrrrrrhK../...KrrrrhK.../....KrrhK..../.....KhK...../......K......'.replace(' ','r'));

const portraits=[head,
 sprite('....KKK.........KKK/...KCKK....KKKKCgK/...KCCKKKKKCCCCCK/...KCCCCCCccCCCcCK/..KCCcccccccccCCCK/..KCCcCCCCCCCCCBBK/.KCCCBBCCCCCCBBBBBK/.KCCBBKKKKKKKKKKBBK/KCCBBKKKKKKKKKKKKBBK/KCCBKKKKKcKKKKcKKKBK/KCBBKKKKKcKKKKcKKKBK/.KBBKKKKKcKKKKcKKKK/..KBBKCCCCCCCCCCCK/...KBBbCCCCCCCCCcK/...KBBBBBBBBBBBbK/....KKCCCCCCCCKK/......KKKKKKKK'),
 sprite('........KKKKKK/.......KrRRaRRKK/......KrRKKKKRRK/....KKKgKK..KhrK/...KgggagggKKKhK/..KgwwwggggaaKKK/.KgwwaggggggggaKK/.KggaggaaagaaaaaK/.KaaaggaagggggggaK/.KooaaKKKKKKKKKKaK/.KooaaKKKWKKKKWKaK/.KooaaKKKgKKKKgKaK/.KooaaggggagagggK/..KooaagggagagaK/...KKhrRrrrrrrK/....KKhhhhhhhK/......KKKKKKK'),
 sprite('.....KKKKKKKK/....KPVVVVVVVKK/...KPVVvKKKvvVKK/...KVVvK..KKvvmKK/..KPPVVvKKKKvvmVK/..KPVVvvvvvvmmmVK/.KPVVvmmmvvvmmmVmK/.KPVvmVVVVVVVVvvvK/KPVvVPPPPPPPPPvvvVK/KVvVVPVVVgVVVVVVvvK/KvVvKKKKKKKKKKKKmmK/KvmKppppcKKKKcppKDK/.KmKppppcKKKKcppKK/..KmKppppppppppKK/...KvvVVVVVVVVVK/....KmmvvvvvvvK/.....KKKKKKKKK')];
function recolor(source,pairs){
 return surface(source.width,source.height,()=>{
 blit(source,0,0);
 let img=c.getImageData(0,0,source.width,source.height),a=img.data;
 for(let i=0;i<a.length;i+=4){
 let color=pairs[(a[i]<<16)+(a[i+1]<<8)+a[i+2]];
 if(color){a[i]=color>>16;a[i+1]=(color>>8)&255;a[i+2]=color&255}
 }
 c.putImageData(img,0,0)
 })
}
const dyes=[null,[0x13514b,0x0c9264,0x36d575,0xbaff84],[0x632538,0xbf3025,0xff7044,0xffcd56],[0x342355,0x672ab7,0xb84cee,0xf7a3ff]];
function costume(s,i){return !i?s:recolor(s,Object.fromEntries([0x142766,0x1752bd,0x21a7f7,0x6ceafe].map((col,j)=>[col,dyes[i][j]])))}
portraits[1]=costume(portraits[1],1);
const tunics=dyes.map((_,i)=>costume(body,i)),boots=dyes.map((_,i)=>costume(boot,i));
function hero(x,y,dir=1,walk=false,air=false,slash=0,size=1,id=selected){
 c.save();c.translate(round(x),round(y));c.scale(dir*size,size);
 let b=walk?round(abs(sin(t*16))*2):round(sin(t*3)*.6);
 for(let d of [-1,1]){
 let step=air?d*3:walk?round(sin(t*16)*4*d):0;
 blit(boots[id],d*4-4+step,-6-(air&&d===-1?3:walk&&step<-2?2:0))
 }
 c.translate(0,-b);blit(tunics[id],-10,-14);
 for(let i=0;i<12;i++){let q=-14+sin(t*6-i*.48)*1.3+i*.2;box(-8-i,q,1,5,ink);box(-8-i,q+1,1,3,['#1155c9','#16a562','#c43027','#8f2fcc'][id]);box(-8-i,q+1,1,1,heroes[id].color)}
 blit(portraits[id],-11,-28);
 if(!id&&!walk&&t%4.1<.11){box(0,-19,1,3,'#ffbc79');box(4,-19,1,3,'#ffbc79')}
 c.translate(7,-9);
 if(slash>0){
 let f=1-slash/.26;c.rotate(-.65+f*2.35);
 for(let i=0;i<12;i++)box(16+i*.55,-21+i*1.3,2+i*.14,3,i<4?'#7ffaff':'#fffbd6');
 c.scale(1.45,1.45)
 }
 line(0,0,11,-11,ink,5);line(3,-3,12,-12,ink,4);line(5,-4,13,-12,'#53a4d8',3);line(4,-4,13,-13,'#f4ffff',2);
 line(0,-5,6,1,ink,3);line(1,-5,7,1,'#ffbf2d',2);box(0,-1,3,3,'#da722e');box(-1,0,3,2,'#fff295');
 c.restore()
}
function monster(x,y,d=1,size=1){
 let squish=round(1.2*sin(t*4+x*.035));c.save();c.translate(round(x),round(y));c.scale(d*size,size);blit(slime,-10,-17+squish,20,17-squish);c.restore()
}
function coin(x,y,k=1){
 x=round(x);y=round(y+sin(t*3+x*.03)*2);
 c.save();c.translate(x,y);c.scale(k,k);
 let a=5-round(max(0,sin(t*3+x*.032))**7*4);
 glow(0,0,11,'#ffdd334f');oval(0,0,a+1,7,'#742838');oval(0,0,a,6,'#ed7514');
 oval(0,-1,a,5,'#ffdb14');if(a>2){oval(0,0,a-2,4,'#ff9211');box(-1,-3,2,6,'#ffe638');box(1,-3,1,5,'#fff79c');box(-3,-5,3,2,'#fffddd')}
 if(sin(t*4+x)>.76)sparkle(3,-5,2,'white');c.restore()
}

// Five-column pixel alphabet, used for controls, dialogs and the HUD.
const glyph={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,6,8,16,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],'-':[0,0,0,31],'.':[0,0,0,0,0,12,12],':':[0,12,12,0,12,12],'/':[1,1,2,4,8,16,16],'!':[4,4,4,4,4,0,4],'+':[0,4,4,31,4,4],'<':[0,4,8,31,8,4],'>':[0,4,2,31,2,4]
};
function label(str,x,y,color=cream,align='center',sz=1,bold=0){
 str=String(str);let len=str.length*(6*sz+bold)-sz;
 x=round(x-(align==='center'?len/2:align==='right'?len:0));y=round(y);
 for(let ch of str){
 (glyph[ch]||[]).forEach((row,j)=>{for(let i=0;i<5;i++)if(row&(16>>i))box(x+i*sz,y+j*sz,sz+bold,sz,color)});
 x+=6*sz+bold}
}
const letters={
 P:['111111110','111111111','111000111','111000111','111000111','111111111','111111110','111000000','111000000','111000000','111000000'],
 I:['1111111','1111111','0011100','0011100','0011100','0011100','0011100','0011100','0011100','1111111','1111111'],
 X:['111000111','111000111','111000111','011101110','001111100','000111000','001111100','011101110','111000111','111000111','111000111'],
 E:['11111111','11111111','11100000','11100000','11100000','11111110','11111110','11100000','11100000','11111111','11111111'],
 L:['1110000','1110000','1110000','1110000','1110000','1110000','1110000','1110000','1110000','1111111','1111111'],
 Q:['011111110','111111111','111000111','111000111','111000111','111000111','111000111','111010111','111011111','111111111','011111110','000000111','000000011'],
 U:['111000111','111000111','111000111','111000111','111000111','111000111','111000111','111000111','111000111','111111111','011111110'],
 S:['011111111','111111111','111000000','111000000','111100000','011111110','000011111','000000111','000000111','111111111','111111110'],
 T:['111111111','111111111','000111000','000111000','000111000','000111000','000111000','000111000','000111000','000111000','000111000']
};
function makeLogo(){
 let w=0;let masks=[...'PIXEL QUEST'].map((key,i)=>{
 if(key===' '){w+=4;return null}
 let rows=letters[key],x=w;w+=rows[0].length+2.25;return {x:x*4,rows,gold:i>4}
 }).filter(Boolean);
 return surface((w-2.25)*4+16,75,()=>{
 c.translate(8,6);
 function mark(dx,dy,col){
 for(let a of masks)a.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='1')box(a.x+i*4+dx,j*4+dy,4,4,col)})}
 for(let dy=-4;dy<=15;dy++)for(let dx=-4;dx<=4;dx++)mark(dx,dy,ink);
 for(let dy=10;dy>0;dy--)mark(0,dy,dy<6?'#af4121':'#6c2630');
 for(let a of masks){
 let shade=a.gold?['#ffffa4','#ffe649','#ffcc21','#ffb318','#ff9714','#ff8617','#fb7017']:['#ffffff','#fffcef','#fff7d7','#ffe89d','#ffda71','#ffc357','#ffb341'];
 a.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='1'){
 let x=a.x+i*4,y=j*4;
 box(x,y,4,4,shade[floor(j/2)]);
 if(a.rows[j-1]?.[i]!=='1')box(x,y,4,2,a.gold?'#fffea8':'#ffffff');
 if(row[i-1]!=='1')box(x,y,1,4,a.gold?'#fff07a':'#fffdeb');
 if(row[i+1]!=='1')box(x+3,y+1,1,3,a.gold?'#e88118':'#ebaa56');
 if(a.rows[j+1]?.[i]!=='1')box(x,y+2,4,2,a.gold?'#e66619':'#f19a42')
 }})
 }
 })
}
const logo=makeLogo();
function panel(x,y,w,h,col,edge='#6176a0',shade='#19264a'){
 function frame(x,y,w,h,k,color){box(x+k,y,w-k*2,h,color);box(x,y+k,w,h-k*2,color);box(x+2,y+2,w-4,h-4,color)}
 frame(x,y,w,h,5,'#0a0d23');frame(x+2,y+2,w-4,h-5,4,edge);frame(x+2,y+6,w-4,h-9,3,shade);frame(x+3,y+4,w-6,h-11,3,col)
}
function icon(type,x,y,col=cream){
 c.save();c.translate(round(x),round(y));
 if(type==='start'){for(let i=0;i<7;i++)box(i-3,i-6,1,13-i*2,col)}
 if(type==='lock'){box(-4,-6,8,8,ink);box(-3,-5,6,6,cream);box(-2,-4,4,5,ink);box(-6,-1,12,9,ink);box(-5,0,10,7,yellow);box(-1,2,2,3,ink)}
 if(type==='crown'){box(-7,-2,15,8,'#e88832');box(-7,-3,15,6,yellow);for(let a of [-6,0,6]){box(a-1,-6,3,5,yellow);box(a-1,-7,3,2,cream)}box(-1,-1,3,3,'#f34f44')}
 if(type==='cup'){
 box(-5,-6,10,7,yellow);box(-4,1,8,2,'#ffb728');box(-1,3,3,3,yellow);box(-4,6,9,2,yellow);
 for(let a of [-1,1]){box(6*a-1,-5,3,2,yellow);box(a*7,-5,2,5,yellow);box(a*6-1,0,3,2,yellow)}
 box(-4,-5,2,4,'#fff8ae');box(3,-5,2,6,'#f5912e')
 }
 if(type==='pause'){box(-5,-6,4,12,col);box(2,-6,4,12,col)}
 if(type==='sound'||type==='mute'){
 box(-8,-3,5,7,col);for(let i=0;i<5;i++)box(i-5,-i-2,1,5+i*2,col);
 if(type==='sound')for(let i=0;i<2;i++){
 let a=3+i*4,h=3+i*3;box(a,-h+2,2,2*h-3,col);box(a-1,-h,2,2,col);box(a-1,h-1,2,2,col)
 }else{line(3,-3,8,2,col,2);line(8,-3,3,2,col,2)}
 }
 if(type==='expand'||type==='shrink'){
 for(let a of [-1,1])for(let b of [-1,1]){
 let q=type==='expand'?7:3;
 box(a*5-2,b*q-1,6,2,col);box(a*q-1,b*5-2,2,6,col)}
 }
 if(type==='controls'){
 box(-8,-5,17,10,col);box(-7,-6,15,11,col);box(-9,-3,3,10,col);box(7,-3,3,10,col);
 box(-7,-1,7,2,ink);box(-5,-3,2,6,ink);box(3,0,2,2,ink);box(5,-3,2,2,ink)
 }
 if(type==='close'){line(-5,-5,4,4,col,2);line(4,-5,-5,4,col,2)}
 if(type==='left'||type==='right'||type==='jump'){
 c.rotate(type==='jump'?-PI/2:type==='left'?PI:0);for(let i=0;i<8;i++)box(i-2,i-7,1,15-2*i,col);box(-7,-3,7,7,col)
 }
 if(type==='attack'){line(-5,5,6,-6,col,3);line(-6,0,0,6,yellow,2)}
 c.restore()
}
