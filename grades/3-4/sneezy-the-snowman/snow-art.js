/* Hand-drawn procedural pixel art for Snowball Fight; no external images. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./snow-core.js'):root.SnowCore);if(typeof module==='object'&&module.exports)module.exports=api;else root.SnowArt=api;})(typeof globalThis!=='undefined'?globalThis:this,function(C){
'use strict';
const rect=(ctx,x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))};
const poly=(ctx,points,color)=>{ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<points.length;i++){let [x,y]=points[i];i?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.closePath();ctx.fill();};
const rngFrom=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
const palettes={
 village:{sky:['#536789','#7f89a2','#b2a9b8','#e4b6a9','#ffdab0'],moon:'#ffebba',far:'#8d819d',near:'#6d718f',snow:'#e5f5f4',shadow:'#a3c4d8',pine:'#376573',mid:'#76a1b8',light:'#fff4df',ice:'#81b0cc'},
 lake:{sky:['#6398b5','#87b8ce','#a5d0e1','#c3e2eb','#e4f2f7'],moon:'#f7f4d4',far:'#6a91b3',near:'#426d9c',snow:'#def7f9',shadow:'#a0c8df',pine:'#285d78',mid:'#6ca0bd',light:'#eefeff',ice:'#65a6c9'},
 forest:{sky:['#374763','#5a6787','#8d8ca8','#b9a9be','#e7bcae'],moon:'#ffeaba',far:'#7d809c',near:'#4e677a',snow:'#e1f1f0',shadow:'#94b9c9',pine:'#244e5b',mid:'#5c889b',light:'#fff4e2',ice:'#74a0ba'},
 mountain:{sky:['#286a9a','#468fbc','#78b9dd','#add9f0','#e0f4f8'],moon:'#fff2be',far:'#7695b7',near:'#486e95',snow:'#eefeff',shadow:'#a6c5de',pine:'#345b75',mid:'#7da5c0',light:'#fefcf2',ice:'#75a8c6'},
 aurora:{sky:['#142645','#21385d','#305275','#466e8d','#91b5c5'],moon:'#e3f7d5',far:'#405c7d',near:'#345573',snow:'#d9f0f3',shadow:'#83adc5',pine:'#21495a',mid:'#4e819c',light:'#e8fffa',ice:'#538cae'}
};
function disk(ctx,x,y,r,c){for(let dy=-r;dy<=r;dy++){const dx=Math.floor(Math.sqrt(r*r-dy*dy));rect(ctx,x-dx,y+dy,dx*2+1,1,c);}}
function star(ctx,x,y,c){rect(ctx,x,y-2,1,5,c);rect(ctx,x-2,y,5,1,c);rect(ctx,x,y,1,1,'#fffef0')}
function pine(ctx,x,base,h,c,snow,shade){
 const w=Math.round(h*.37);rect(ctx,x-1,base-6,3,7,'#4a5260');
 for(let y=0;y<h;y++){
  const v=y/h,ww=Math.max(1,Math.floor((v<.32?v*.95:v<.62?(v-.14):v-.23)*w));
  rect(ctx,x-ww,base-h+y,2*ww+1,1,c);
  if(y%4===1&&y>4&&ww>2)rect(ctx,x-ww+1,base-h+y,Math.max(1,ww-1),1,snow);
  if(ww>2)rect(ctx,x+ww-2,base-h+y,2,1,shade);
 }
}
function mountainRange(ctx,seed,base,amp,color,snow,shade){
 const rand=rngFrom(seed);let points=[[-20,base-amp*.35]];
 for(let x=5;x<495;x+=25+Math.floor(rand()*32))points.push([x,Math.round(base-amp*(.22+rand()*.78))]);
 points.push([505,base-amp*.25]);
 let j=0;for(let x=0;x<480;x++){while(j<points.length-2&&x>points[j+1][0])j++;const a=points[j],b=points[j+1];let yy=Math.round(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));
  rect(ctx,x,yy,1,base-yy+1,color);const cap=Math.round(Math.max(0,base-yy-amp*.48)*.8);
  if(cap>0){const jag=Math.abs(Math.sin(x*.81)*3+Math.sin(x*.31)*3);rect(ctx,x,yy,1,Math.max(1,cap-jag),snow);if(x%3===0)rect(ctx,x,yy+cap-jag,1,2,shade);}
  if(a[1]<b[1]&&x%4<2)rect(ctx,x,yy+cap+3,1,Math.max(0,Math.min(base-yy-cap-3,3+(x%7))),shade);
 }
}
function cabin(ctx,x,y,w,h,c){
 rect(ctx,x,y-h,w,h,'#7a565a');rect(ctx,x+2,y-h+2,w-4,h-2,c);rect(ctx,x+3,y-h+4,2,h-5,'#b58573');
 for(let i=0;i<Math.floor(w/12);i++){let xx=x+5+i*12;rect(ctx,xx,y-h+7,7,8,'#3f5364');rect(ctx,xx+1,y-h+8,5,6,'#ffd78b');rect(ctx,xx+3,y-h+8,1,6,'#8a685d');rect(ctx,xx+1,y-h+11,5,1,'#8a685d');}
 const peak=y-h-9;for(let k=0;k<10;k++){const hw=Math.round((w/2+4)*(k+1)/10);rect(ctx,x+w/2-hw,peak+k,hw*2+1,1,k<4?'#f0faff':'#d0e5eb');}
 rect(ctx,x+w-8,peak-2,4,8,'#72535e');rect(ctx,x+w-9,peak-3,6,2,'#e5f1f3');
 rect(ctx,x-2,y-1,w+4,2,'#e9f8fc');
}
function backdrop(ctx,round){
 const p=palettes[round.loc.id],r=rngFrom(round.seed),map=C.mapOf(round),W=map.width,H=map.height;
 // Paint at native pixel resolution, then use nearest-neighbour scaling to
 // eliminate the vertical seams from fractional-sized background pixels.
 const main=ctx;
 const sky=typeof document!=='undefined'?document.createElement('canvas'):new main.canvas.constructor(480,200);
 sky.width=480;sky.height=200;ctx=sky.getContext('2d');

 const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 for(let y=0;y<145;y+=2){const z=y/145*4,i=Math.min(3,Math.floor(z));rect(ctx,0,y,480,2,blend(p.sky[i],p.sky[i+1],z-i));}
 // Crescent cutout is transparent to the actual sky, not a solid square.
 const day=round.loc.id==='lake'||round.loc.id==='mountain';
 if(day){disk(ctx,390,28,17,p.moon);disk(ctx,390,28,13,'#fff8d8');}
 else for(let dy=-15;dy<=15;dy++)for(let dx=-15;dx<=15;dx++)if(dx*dx+dy*dy<=225&&(dx-5)*(dx-5)+(dy+4)*(dy+4)>144)rect(ctx,390+dx,31+dy,1,1,p.moon);
 if(round.loc.id==='aurora'){
  for(let x=0;x<480;x+=2){const y=35+Math.round(Math.sin(x/69)*13+Math.cos(x/33)*4);
   for(let k=0;k<11;k++)rect(ctx,x,y+k,2,1,k<3?'#81dcb0':k<7?'#55adab':'#3c8295');}
 }
 for(let i=0;i<(day?7:68);i++){const x=Math.floor(r()*480),y=3+Math.floor(r()*74);rect(ctx,x,y,1,1,i%3===0?p.moon:'#b8dbe5');if(i%19===0)star(ctx,x,y,p.moon);}
 // Thin stepped clouds in daytime / dusk.
 if(round.loc.id!=='aurora')for(let i=0;i<4;i++){const x=15+Math.floor(r()*420),y=19+Math.floor(r()*56),w=19+Math.floor(r()*38);rect(ctx,x,y+2,w,3,'#c5dbe4');rect(ctx,x+8,y,w-12,2,'#e0e7e8');}
 mountainRange(ctx,round.seed+23,129,78,p.far,p.snow,p.shadow);
 mountainRange(ctx,round.seed+67,145,round.loc.id==='mountain'?106:round.loc.id==='lake'?40:53,p.near,p.snow,p.shadow);
 rect(ctx,0,141,480,59,p.mid);
 // Distant, low rolling slopes.
 for(let x=0;x<480;x++){let h=150+Math.round(Math.sin(x*.025+round.seed)*5+Math.sin(x*.055)*3);rect(ctx,x,h,1,200-h,p.snow);rect(ctx,x,h,1,2,p.light);}
 if(round.loc.id==='lake'){
  for(let y=147;y<200;y++){rect(ctx,0,y,480,1,y%5<2?p.ice:p.mid);}
  for(let i=0;i<36;i++){const x=Math.floor(r()*475),y=155+Math.floor(r()*45);rect(ctx,x,y,4+Math.floor(r()*24),1,i%2?p.snow:p.shadow);}
 }
 if(round.loc.id==='village'){
  for(let i=0;i<11;i++){const x=i*46+Math.floor(r()*9);const y=150+Math.floor(r()*5);cabin(ctx,x,y,20+Math.floor(r()*16),14+Math.floor(r()*10),['#9c6562','#8b775e','#95755e'][i%3]);}
 }
 const count=round.loc.id==='forest'?57:round.loc.id==='lake'?11:24;
 for(let i=0;i<count;i++){let x=Math.floor(r()*480),base=148+Math.floor(r()*23),h=9+Math.floor(r()*(round.loc.id==='forest'?52:20));if(round.loc.id==='lake'&&x>64&&x<416)continue;pine(ctx,x,base,h,p.pine,p.snow,p.near);}
 // Frost flecks in the foreground only, beyond any snowmen.
 for(let i=0;i<75;i++){const x=Math.floor(r()*480),y=110+Math.floor(r()*80);rect(ctx,x,y,1,1,p.light);}
 ctx=main;ctx.imageSmoothingEnabled=false;ctx.drawImage(sky,0,0,W,H);
 // Foreground ground is an exact match to the physical collision surface.
 const groundPalette={village:['#887f99','#64657f'],lake:['#6ba9c8','#4584a9'],forest:['#648c91','#406d79'],mountain:['#6d92af','#4e7595'],aurora:['#365970','#294a64']};
 const [soil,soil2]=groundPalette[round.loc.id];
 for(let x=0;x<W;x+=2){let y=C.terrainAt(round,x);rect(ctx,x,y,2,H-y,soil);if(y+18<H)rect(ctx,x,y+18,2,H-y-18,soil2);rect(ctx,x,y,2,15,p.snow);rect(ctx,x,y,2,4,p.light);rect(ctx,x,y+15,2,3,p.shadow);}
 const rand=rngFrom(round.seed+1234);
 if(round.loc.id==='lake'){for(let x=0;x<W;x+=24){let y=C.terrainAt(round,x)+24;for(let j=0;j<Math.min(30,H-y);j+=2)rect(ctx,x+Math.floor(j/4)*2,y+j,4,2,'#8fc5da');}}
 for(let i=0;i<1300*map.scale*map.scale;i++){const x=Math.floor(rand()*W/2)*2,y=C.terrainAt(round,x)+22+Math.floor(rand()*86/2)*2;if(y<H-2){rect(ctx,x,y,2+Math.floor(rand()*4)*2,2, i%3?soil:p.shadow);}}
 for(let i=0;i<110*map.scale;i++){const x=Math.floor(rand()*W/2)*2,y=C.terrainAt(round,x)+6;rect(ctx,x,y,2+Math.floor(rand()*4)*2,2,p.shadow);}
}
function drawSnowman(ctx,s,{active=false,labels=true,labelScale=1}={}){
 const t=C.TEAMS[s.id],scale=2*C.snowSize(s);ctx.save();ctx.translate(Math.round(s.x),Math.round(s.y));ctx.scale(scale,scale);
 // Grounded contact shadow and puddle for a low-health snowman.
 rect(ctx,-13,-1,26,2,'#597f96');rect(ctx,-9,1,18,1,'#9ac9d4');
 if(s.hp<5){rect(ctx,-Math.round(5+(5-s.hp)*2),0,10+(5-s.hp)*4,2,'#c8ebf3');}
 if(s.hp<=0){rect(ctx,-11,-2,22,4,'#e1f8ff');rect(ctx,-7,-4,14,2,'#fffaf2');rect(ctx,-3,-5,6,1,t.color);ctx.restore();return;}
 if(s.shield){for(let y=-34;y<=0;y+=2){let hw=Math.floor(Math.sqrt(Math.max(0,18*18-(y+17)*(y+17))));rect(ctx,-hw,y,2,2,'#73e3f6');rect(ctx,hw-1,y,2,2,'#73e3f6');}rect(ctx,-5,-36,10,2,'#bffbff');}
 // Stick arms, dark outline, body and head with chunky cool shading.
 poly(ctx,[[-8,-11],[-18,-16],[-17,-17],[-11,-15],[-12,-19],[-10,-19],[-8,-13]],'#5c4850');
 poly(ctx,[[8,-11],[18,-16],[17,-18],[13,-15],[14,-20],[12,-20],[9,-13]],'#5c4850');
 disk(ctx,0,-7,10,'#527d97');disk(ctx,0,-7,9,'#c4e4ef');disk(ctx,-2,-8,8,'#edfaff');rect(ctx,-5,-13,3,2,'#ffffff');
 disk(ctx,0,-19,7,'#527d97');disk(ctx,0,-19,6,'#d1e9f2');disk(ctx,-1,-20,5,'#fbffff');
 rect(ctx,-7,-14,14,3,t.dark);rect(ctx,-7,-15,14,2,t.color);rect(ctx,2,-13,4,6,t.dark);rect(ctx,2,-13,3,5,t.color);rect(ctx,2,-8,3,1,t.light);
 rect(ctx,-3,-21,2,2,'#223d55');rect(ctx,3,-21,2,2,'#223d55');rect(ctx,-3,-21,1,1,'#ffffff');rect(ctx,3,-21,1,1,'#ffffff');
 rect(ctx,0,-18,5,1,'#d16f38');rect(ctx,0,-19,3,2,'#f7a241');rect(ctx,-2,-16,4,1,'#829baa');
 rect(ctx,-1,-7,2,2,'#344c5d');rect(ctx,-1,-3,2,2,'#344c5d');
 // Knit cap with scarf-coloured band and pom-pom.
 rect(ctx,-7,-27,14,5,'#293e59');rect(ctx,-5,-30,10,4,'#3f5874');rect(ctx,-7,-24,14,2,t.dark);rect(ctx,-7,-25,14,1,t.color);rect(ctx,-2,-32,4,3,t.light);rect(ctx,-1,-33,2,1,t.light);
 ctx.restore();
 if(active){const y=s.y+7;rect(ctx,s.x-25,y,50,3,t.color);rect(ctx,s.x-21,y+3,42,2,t.light);}
 if(labels){const y=s.y-78*C.snowSize(s)-14*(labelScale-1);ctx.save();ctx.translate(s.x,y);ctx.scale(labelScale,labelScale);ctx.font='bold 17px Nunito, sans-serif';ctx.textAlign='center';rect(ctx,-42,-15,84,22,'#132d49');rect(ctx,-42,-15,84,2,t.color);ctx.fillStyle=t.light;ctx.fillText('TEAM '+(s.id+1),0,2);
  for(let i=0;i<5;i++){rect(ctx,-25+i*10,9,8,5,i<s.hp?'#8ff0b4':'#334f68');}ctx.restore(); }
}
function powerIcon(ctx,type,x,y,size=1){
 const p=C.POWERS[type];ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(size,size);const ink=p.ribbon;
 rect(ctx,-14,-14,28,28,'#122b43');rect(ctx,-12,-12,24,24,p.color);rect(ctx,-11,-11,22,22,'#1a3851');
 if(type==='heal'){rect(ctx,-3,-9,6,18,ink);rect(ctx,-9,-3,18,6,ink);}
 else if(type==='shield'){poly(ctx,[[-9,-9],[9,-9],[8,3],[0,10],[-8,3]],ink);poly(ctx,[[-6,-6],[6,-6],[5,2],[0,7],[-5,2]],p.color);}
 else if(type==='triple'){disk(ctx,-7,5,4,ink);disk(ctx,0,-6,4,ink);disk(ctx,7,5,4,ink);}
 else if(type==='blast'){poly(ctx,[[0,-11],[3,-4],[11,-7],[6,0],[11,7],[3,5],[0,11],[-3,5],[-11,7],[-6,0],[-11,-7],[-3,-4]],ink);disk(ctx,0,0,3,'#ffffff');}
 else if(type==='bounce'){poly(ctx,[[-10,6],[-4,-7],[2,4],[8,-7],[11,-4],[3,10],[-4,-1],[-7,9]],ink);rect(ctx,5,-9,6,3,ink);}
 else if(type==='homing'){ctx.strokeStyle=ink;ctx.lineWidth=2;ctx.strokeRect(-7,-7,14,14);rect(ctx,-1,-11,2,6,ink);rect(ctx,-1,5,2,6,ink);rect(ctx,-11,-1,6,2,ink);rect(ctx,5,-1,6,2,ink);disk(ctx,0,0,2,'#ffffff');}
 ctx.restore();
}
const powerShort={heal:'+1 HP',shield:'SHIELD',triple:'TRIPLE',blast:'BLAST',bounce:'BOUNCE',homing:'HOMING'};
function gift(ctx,g,{label=true,map=C.mapConfig()}={}){
 const size=Math.sqrt(map.scale),ls=map.scale;
 const p=C.POWERS[g.type];ctx.save();ctx.translate(Math.round(g.x),Math.round(g.y));ctx.scale(1.28*size,1.28*size);
 rect(ctx,-16,-13,32,28,'#172f48');rect(ctx,-14,-11,28,24,p.color);rect(ctx,-14,8,28,5,'#00000030');rect(ctx,-2,-10,4,23,p.ribbon);rect(ctx,-16,-13,32,7,p.ribbon);rect(ctx,-15,-11,30,3,p.color);rect(ctx,-3,-12,6,4,p.ribbon);rect(ctx,-9,-18,8,5,p.ribbon);rect(ctx,1,-18,8,5,p.ribbon);rect(ctx,-6,-16,4,2,p.color);rect(ctx,2,-16,4,2,p.color);ctx.restore();
 if(label){powerIcon(ctx,g.type,g.x,g.y-23*size-20*ls,1.05*ls);ctx.save();ctx.translate(g.x,g.y+18*size+3*ls);ctx.scale(ls,ls);ctx.font='bold 13px Nunito, sans-serif';ctx.textAlign='center';rect(ctx,-40,0,80,32,'#172d43');ctx.fillStyle='#fff5da';ctx.fillText(powerShort[g.type],0,13);ctx.font='bold 12px sans-serif';ctx.fillText(C.POWERS[g.type].ko,0,27);ctx.restore();}
}
function ball(ctx,b,type,map){
 const scale=Math.sqrt(map.scale);
 const color=type==='triple'?'#d7b2ff':type==='blast'?'#ffb87a':type==='bounce'?'#a0ffc1':type==='homing'?'#ffe68c':'#f4fcff';
 if(b.y<0){const x=C.clamp(Math.round(b.x),10,map.width-10);rect(ctx,x-8,2,16,13,'#153650');rect(ctx,x-6,4,12,3,color);rect(ctx,x-4,7,8,2,color);rect(ctx,x-2,9,4,2,color);return;}
 for(let i=0;i<b.trail.length;i++){const t=b.trail[i];ctx.globalAlpha=(i+1)/(b.trail.length+2)*.65;let sz=type==='normal'?4:5+i%4;rect(ctx,t.x-sz/2,t.y-sz/2,sz,sz,color);}ctx.globalAlpha=1;
 const radius=Math.round((type==='blast'?10:type==='homing'?8:7)*scale);
 if(type!=='normal'){ctx.globalAlpha=.25;disk(ctx,b.x,b.y,radius+5,color);ctx.globalAlpha=1;}
 disk(ctx,Math.round(b.x),Math.round(b.y),radius,'#496d8b');disk(ctx,Math.round(b.x)-1,Math.round(b.y)-1,radius-1,color);rect(ctx,b.x-3,b.y-4,4,2,'#ffffff');
}
function aimHud(ctx,s,v,seconds,power,map){
 const ls=map.scale,t=C.TEAMS[s.id],x=C.clamp(s.x,72*ls,map.width-72*ls),y=Math.max(8*ls,s.y-78*C.snowSize(s)-14*(ls-1)-55*ls),fill=v?Math.max(0,v.power):0;
 ctx.save();ctx.translate(x,y);ctx.scale(ls,ls);
 rect(ctx,-66,0,132,37,'#102b45');rect(ctx,-66,0,132,2,t.color);rect(ctx,-61,23,122,9,'#415f76');
 if(fill>0){let c=fill<.5?'#78dfac':fill<.82?'#ffdb83':'#ff987a';rect(ctx,-60,24,Math.round(120*fill),7,c);}
 ctx.font='bold '+(power?12:14)+'px Nunito, sans-serif';ctx.fillStyle='#ecfbff';ctx.textAlign='left';ctx.fillText('POWER '+Math.round(fill*100)+'%',power?-42:-60,16);
 ctx.font='bold 18px Nunito, sans-serif';ctx.textAlign='right';ctx.fillStyle=seconds<=3?'#ff9b9b':'#ffdd85';ctx.fillText(seconds+'s',60,17);
 if(power){powerIcon(ctx,power,-53,11,.57);}ctx.restore();
}
function scene(ctx,round,opts={}){
 const map=C.mapOf(round),ls=map.scale;
 if(opts.bg){ctx.drawImage(opts.bg,0,0,map.width,map.height);}else backdrop(ctx,round);
 ctx.imageSmoothingEnabled=false;
 if(opts.snowTime!=null){for(let i=0;i<28*ls;i++){let x=(i*127+opts.snowTime*7*(i%3+1))%map.width,y=(i*73+opts.snowTime*(12+i%4*3))%(235*ls);rect(ctx,x,y,i%4===0?3:2,i%4===0?3:2,'#ffffff85');}}
 for(const g of round.gifts){gift(ctx,g,{map});if(opts.snowTime!=null){const phase=(opts.snowTime*2+g.x)%1;star(ctx,g.x-22,g.y-8-phase*8,'#ffe694');star(ctx,g.x+22,g.y-18+phase*6,'#fff5d3');}}
 for(const s of round.snowmen)drawSnowman(ctx,s,{active:s.id===opts.active,labels:opts.labels!==false,labelScale:ls});
 if(opts.seconds!=null&&opts.active!=null){const s=round.snowmen.find(a=>a.id===opts.active),p=s&&C.muzzle(s),v=p&&opts.aim?C.vectorFor(opts.aim.x-p.x,opts.aim.y-p.y,map):null;if(s)aimHud(ctx,s,v,opts.seconds,s.powers[0],map);}
 // A faint moving hand demonstrates the pull, not the actual aim or target.
 if(opts.ghost!=null&&opts.active!=null&&!opts.aim){const s=round.snowmen.find(x=>x.id===opts.active);if(s){const p=C.muzzle(s),d=s.x>map.width/2?1:-1,f=(opts.ghost%1.8)/1.8,x=p.x+d*(12+f*80)*ls,y=p.y+(12+f*44)*ls;ctx.save();ctx.globalAlpha=.7;ctx.strokeStyle='#ffffff';ctx.lineWidth=3*ls;ctx.setLineDash([5*ls,7*ls]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(x,y);ctx.stroke();ctx.setLineDash([]);ctx.font=''+Math.round(29*ls)+'px sans-serif';ctx.textAlign='center';ctx.fillText('👆',x,y+10*ls);ctx.restore();}}
 if(opts.aim&&opts.active!=null){const s=round.snowmen.find(x=>x.id===opts.active);if(s){let p=C.muzzle(s),a=opts.aim;const v=C.vectorFor(a.x-p.x,a.y-p.y,map);if(v){
  ctx.save();ctx.strokeStyle='#ffffffe0';ctx.lineWidth=2*ls;ctx.setLineDash([5*ls,6*ls]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(a.x,a.y);ctx.stroke();ctx.setLineDash([]);
  const speed=Math.hypot(v.vx,v.vy);for(let i=1;i<=6;i++){const t=i*10*ls/speed;disk(ctx,p.x+v.vx*t,p.y+v.vy*t+.5*C.GRAVITY*t*t,Math.round(2*ls),'#fff7d1');}
  ctx.strokeStyle='#f5d77f';ctx.lineWidth=3;ctx.strokeRect(Math.round(a.x)-6,Math.round(a.y)-6,12,12);ctx.restore();
 }}}
 if(round.shot)for(const b of round.shot.balls)if(b.live)ball(ctx,b,round.shot.type,map);
 if(opts.effects)for(const e of opts.effects){
  const fade=Math.max(0,1-e.age/.85);ctx.globalAlpha=fade;
  if(e.type==='blast'||e.type==='gift'||e.type==='blocked'){const rad=(e.type==='blast'?C.BLAST_RADIUS:e.type==='gift'?55:42)*Math.min(1,e.age*2.4);ctx.beginPath();ctx.strokeStyle=e.type==='blast'?'#ffb272':e.type==='gift'?'#ffdd85':'#99f8ff';ctx.lineWidth=e.type==='blast'?7:4;ctx.arc(e.x,e.y,rad,0,Math.PI*2);ctx.stroke();}
  for(let i=0;i<(e.type==='blast'?66:e.type==='gift'?42:16);i++){const a=i*2.39996,vel=e.type==='blast'?155:e.type==='gift'?100:55,dist=e.age*vel*(i%4+1)/3;rect(ctx,e.x+Math.cos(a)*dist,e.y+Math.sin(a)*dist+25*e.age*e.age,3+(i%4),3+(i%3),e.type==='gift'?'#ffdb80':e.type==='blocked'?'#83f7ff':e.type==='blast'&&i%3===0?'#ffad76':'#eefeff');}ctx.globalAlpha=1;
  if(['hit','blocked','gift'].includes(e.type)){ctx.font='bold '+Math.round(18*ls)+'px Nunito, sans-serif';ctx.textAlign='center';ctx.lineWidth=3*ls;ctx.strokeStyle='#183752';ctx.fillStyle=e.type==='hit'?'#ffb3ab':e.type==='gift'?'#ffdf7b':'#b9f9ff';let str=e.type==='hit'?'-'+(e.damage||1)+' HP':e.type==='blocked'?'BLOCK!':'+ '+C.POWERS[e.power].en;ctx.strokeText(str,e.x,e.y-22-e.age*34);ctx.fillText(str,e.x,e.y-22-e.age*34);}
 }
}
return {backdrop,scene,drawSnowman,gift,powerIcon,palettes};
});
