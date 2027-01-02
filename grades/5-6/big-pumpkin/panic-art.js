/* Original kawaii raster assets combined with the shared ballistic arena. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./panic-core.js'):root.PanicCore);if(typeof module==='object'&&module.exports)module.exports=api;else root.PanicArt=api;})(globalThis,function(C){
'use strict';
const images={},path='../../../assets/kawaii/pumpkin-panic/';
const names=[...C.MONSTERS.map(m=>m.id),...C.LOCATIONS.map(m=>'bg-'+m.id),...Object.keys(C.POWERS).map(k=>'power-'+k),'pumpkin','bucket','bat','bones'];
function preload(loader){
 return Promise.all(names.map(name=>{if(loader)return loader(name).then(img=>{images[name]=img;});return new Promise(resolve=>{const img=new Image();img.onload=()=>{images[name]=img;resolve();};img.onerror=()=>{console.warn('Missing Pumpkin Panic asset:',name);resolve();};img.src=path+name+'.webp?v=20270102-1';});}));
}
const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
function disk(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,Math.max(.1,r),0,Math.PI*2);c.fill();}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();}
function rounded(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke();}}
function sprite(c,name,x,y,w,h,anchor=.5){const img=images[name];if(!img)return false;const z=Math.min(w/img.width,h/img.height),ww=img.width*z,hh=img.height*z;c.drawImage(img,x-ww/2,y-hh*anchor,ww,hh);return true;}
const rngFrom=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed)^seed;return ((t^t>>>14)>>>0)/4294967296;};
const palettes={
 graveyard:{sky:'#aa86e4',far:'#69548e',top:'#8fbd69',edge:'#526d42',soil:'#6a547a',bottom:'#4c3c61',speck:'#917397'},
 patch:{sky:'#ffc479',far:'#e7a552',top:'#c3c95a',edge:'#7b8239',soil:'#bc7745',bottom:'#8a493d',speck:'#e2a366'},
 forest:{sky:'#5aa8b8',far:'#286b72',top:'#83b57b',edge:'#416d56',soil:'#4c6b65',bottom:'#304c51',speck:'#729584'},
 castle:{sky:'#bd7ddb',far:'#6c4290',top:'#a09abd',edge:'#62557b',soil:'#786d92',bottom:'#483d63',speck:'#aaa1c5'},
 village:{sky:'#8e9ac9',far:'#56517d',top:'#b09e7a',edge:'#795e4d',soil:'#80656c',bottom:'#513e56',speck:'#b08a85'}
};
function terrainPath(c,r,offset=0){const {width:W,height:H}=C.mapOf(r);c.beginPath();c.moveTo(0,H);c.lineTo(0,C.terrainAt(r,0)+offset);for(let x=2;x<W;x+=2)c.lineTo(x,C.terrainAt(r,x)+offset);c.lineTo(W,C.terrainAt(r,W-1)+offset);c.lineTo(W,H);c.closePath();}
function backdrop(c,r){
 const {width:W,height:H,scale}=C.mapOf(r),p=palettes[r.loc.id]||palettes.graveyard;
 c.imageSmoothingEnabled=true;rect(c,0,0,W,H,p.far);
 const img=images['bg-'+r.loc.id];if(img){const cut=H*.66;c.drawImage(img,0,0,W,cut);const fade=c.createLinearGradient(0,cut-H*.05,0,cut);fade.addColorStop(0,p.far+'00');fade.addColorStop(1,p.far);rect(c,0,cut-H*.05,W,H-cut+H*.05,fade);}else{const sky=c.createLinearGradient(0,0,0,H*.65);sky.addColorStop(0,p.sky);sky.addColorStop(1,p.far);rect(c,0,0,W,H*.66,sky);}
 terrainPath(c,r);const grad=c.createLinearGradient(0,H*.4,0,H);grad.addColorStop(0,p.soil);grad.addColorStop(1,p.bottom);c.fillStyle=grad;c.fill();
 c.save();terrainPath(c,r);c.clip();
 const rand=rngFrom(r.seed+1234);
 // Large, soft rounded stones and soil flecks inside the terrain; never in the flight path.
 for(let i=0;i<200*scale;i++){const x=rand()*W,y=C.terrainAt(r,x)+(25+rand()*115)*scale;ellipse(c,x,y,(2+rand()*7)*scale,(1.2+rand()*3)*scale,p.speck+'65');}
 for(let layer=0;layer<2;layer++){c.beginPath();for(let x=0;x<W;x+=5){const y=C.terrainAt(r,x)+(26+layer*35)*scale+Math.sin(x/(21*scale))*4*scale;x?c.lineTo(x,y):c.moveTo(x,y);}c.strokeStyle=p.bottom+'55';c.lineWidth=2*scale;c.stroke();}
 // The top rim follows the physical terrain exactly.
 c.beginPath();for(let x=0;x<W;x+=2){const y=C.terrainAt(r,x)+5*scale;x?c.lineTo(x,y):c.moveTo(x,y);}c.strokeStyle=p.edge;c.lineWidth=16*scale;c.stroke();c.strokeStyle=p.top;c.lineWidth=10*scale;c.stroke();
 c.restore();
 for(let i=0;i<55*scale;i++){const x=rand()*W,y=C.terrainAt(r,x)+5*scale;ellipse(c,x,y,2.8*scale,1.3*scale,p.edge);}
}
function drawSnowman(c,s,{active=false,labels=true,labelScale=1,time=0,death=null,hit=false}={}){
 const t=C.TEAMS[s.id],size=C.snowSize(s),m=s.monster||C.MONSTERS[s.id%8].id,h=66*size;
 c.save();c.translate(s.x,s.y);ellipse(c,0,1,24*size,4.5*size,'#21172d70');
 if(active&&s.hp>0){ellipse(c,0,1,27*size,5*size,t.color);ellipse(c,0,1,19*size,3*size,t.light);}
 if(s.hp<=0){
  const f=death==null?1:Math.min(1,death/.85);
  if(f>=1){if(m==='skeleton')sprite(c,'bones',0,0,40,21,1);else if(m==='vampire')sprite(c,'bat',0,-9,34,20,1);else {ellipse(c,0,-3,15,5,t.dark);disk(c,0,-5,3,t.light);}c.restore();return;}
  c.translate(0,-h*.5);c.globalAlpha=1-f*.75;
  if(m==='witch'){c.translate(0,-f*35);c.rotate(f*6.28);c.scale(1-f*.65,1-f*.65);}
  if(m==='vampire'){sprite(c,'bat',f*50,-f*75,30+12*f,25);c.restore();return;}
  if(m==='ghost'){c.translate(Math.sin(f*8)*20,-f*90);}
  if(m==='mummy'){c.rotate(f*2.8);c.scale(1+f*.2,1-f*.75);for(let i=0;i<4;i++){c.strokeStyle='#fff1ce';c.lineWidth=3;c.beginPath();c.arc(0,0,18+i*5,f*6+i,f*6+i+2.8);c.stroke();}}
  if(m==='skeleton'){sprite(c,'bones',0,h*.5,49,35,1);c.restore();return;}
  if(m==='zombie'){c.translate(f*20,f*25);c.rotate(f*1.55);}
  if(m==='werewolf'){c.translate(0,-Math.sin(f*Math.PI)*34);c.scale(1-f*.8,1-f*.8);}
  if(m==='frankenstein'){c.rotate(Math.sin(f*32)*.35);c.translate(0,f*h*.35);for(let i=0;i<4;i++)disk(c,Math.cos(i*1.6)*f*40,Math.sin(i*1.6)*f*40,3,'#fff27c');}
  sprite(c,m,0,0,h*1.02,h);c.restore();return;
 }
 if(hit)c.translate(Math.sin(time*54)*3,0);
 const idle=m==='ghost'?Math.sin(time*3)*2:active?Math.sin(time*3)*1.2:0;
 if(s.shield){c.fillStyle='#86f4d32b';c.strokeStyle='#87f5e7';c.lineWidth=2.5;c.beginPath();c.ellipse(0,-h*.45,35*size,37*size,0,0,Math.PI*2);c.fill();c.stroke();}
 if(!sprite(c,m,0,idle,h*1.08,h,1)){disk(c,0,-h*.5,25,t.color);disk(c,0,-h*.55,14,'#fff2dc');}
 if(s.webbed){c.globalAlpha=.68;sprite(c,'power-web',0,-h*.45,h*.85,h*.85);c.globalAlpha=1;}
 if(s.cursed)sprite(c,'power-curse',23,-h*.78,20,20);
 c.restore();
 if(labels){const k=labelScale,y=Math.max(15*k,s.y-h-17*k);c.save();c.translate(s.x,y);c.scale(k,k);rounded(c,-30,-13,60,28,7,'#30203fee',t.color);
 c.font='800 12px Nunito, sans-serif';c.textAlign='center';c.fillStyle='#fff9e9';c.fillText('TEAM '+(s.id+1),0,-1);
 for(let i=0;i<5;i++)rounded(c,-25+i*10,4,8,6,2,i<s.hp?'#a5ed9b':'#5a475e');c.restore();}
}
function powerIcon(c,type,x,y,size=1){sprite(c,'power-'+type,x,y,29*size,29*size);}
const short={rotten:'2× HIT',triple:'TRIO',curse:'CURSE',ghost:'PHASE',vampire:'STEAL HP',shield:'SHIELD',web:'WEB',homing:'HOMING',blast:'BOMB',bounce:'BOUNCE',heal:'+2 HP',swap:'SWAP'};
function gift(c,g,{label=true,map=C.mapConfig(),time=0}={}){
 const z=Math.sqrt(map.scale),k=map.scale;
 c.save();c.shadowColor='#1b122e70';c.shadowBlur=6*z;sprite(c,'bucket',g.x,g.y,42*z,42*z);c.restore();
 if(label){powerIcon(c,g.type,g.x,g.y-26*z-12*k,1.02*k);c.save();c.translate(g.x,g.y+19*z+3*k);c.scale(k,k);rounded(c,-33,-1,66,17,6,'#34213d','#f6c977');c.font='800 11px Nunito, sans-serif';c.textAlign='center';c.fillStyle='#fff7d9';c.fillText(short[g.type],0,11);c.restore();}
}
function ball(c,b,type,map){
 const z=Math.sqrt(map.scale);const color=C.POWERS[type]?.color||'#ffc66c';
 if(b.y<0){const x=C.clamp(b.x,10,map.width-10);c.fillStyle=color;c.beginPath();c.moveTo(x,3);c.lineTo(x-8,14);c.lineTo(x+8,14);c.closePath();c.fill();return;}
 for(let i=0;i<b.trail.length;i++){const t=b.trail[i];c.globalAlpha=(i+1)/(b.trail.length+2)*.8;disk(c,t.x,t.y,(2+i*.3)*z,color);}c.globalAlpha=1;
 c.save();c.translate(b.x,b.y);c.rotate(b.age*5);sprite(c,['normal','triple','curse','vampire','web'].includes(type)?'pumpkin':'power-'+type,0,0,23*z,23*z);c.restore();
}
function aimHud(c,s,v,seconds,power,map){
 const k=map.scale,t=C.TEAMS[s.id],x=C.clamp(s.x,69*k,map.width-69*k),y=Math.max(4*k,s.y-66*C.snowSize(s)-62*k),fill=(v?.power||0)*(s.webbed?.65:1);
 c.save();c.translate(x,y);c.scale(k,k);rounded(c,-63,0,126,34,7,'#34213df2',t.color);
 rounded(c,-57,22,114,7,3,'#6f566c');if(fill>0)rounded(c,-57,22,Math.max(1,114*fill),7,3,fill<.5?'#8fe3aa':fill<.82?'#ffdc83':'#ff9472');
 c.font='800 12px Nunito, sans-serif';c.fillStyle='#fff7dd';c.textAlign='left';c.fillText((s.webbed?'WEB ':'POWER ')+Math.round(fill*100)+'%',-55,14);c.font='900 17px Nunito, sans-serif';c.textAlign='right';c.fillStyle=seconds<=3?'#ffb0af':'#ffdb8c';c.fillText(seconds+'s',56,15);c.restore();
}
function scene(c,r,o={}){
 const map=C.mapOf(r),ls=map.scale,time=o.snowTime||0;c.imageSmoothingEnabled=true;
 if(o.bg)c.drawImage(o.bg,0,0,map.width,map.height);else backdrop(c,r);
 for(let i=0;i<18*ls;i++){const x=(i*137+time*(5+i%3*4))%map.width,y=(i*53+Math.sin(time+i)*6)%(130*ls);disk(c,x,y,1.2*ls,'#fff5c56b');}
 for(const g of r.gifts)gift(c,g,{map,time});
 for(const s of r.snowmen){const death=o.effects?.find(e=>e.type==='melt'&&e.team===s.id),hit=o.effects?.find(e=>e.type==='hit'&&e.team===s.id&&e.age<.25);drawSnowman(c,s,{active:s.id===o.active,labels:o.labels!==false,labelScale:ls,time,death:death?.age,hit});}
 if(o.active!=null){const s=r.snowmen.find(a=>a.id===o.active);if(s&&s.hp>0){const p=C.muzzle(s),v=o.aim?C.vectorFor(o.aim.x-p.x,o.aim.y-p.y,map):null;
  if(o.seconds!=null)aimHud(c,s,v,o.seconds,s.powers[0],map);
  if(o.ghost!=null&&!o.aim){const f=(o.ghost%1.8)/1.8,d=s.x>map.width/2?1:-1,x=p.x+d*(12+f*80)*ls,y=p.y+(12+f*44)*ls;c.save();c.globalAlpha=.64;c.strokeStyle='#fff6d9';c.lineWidth=2*ls;c.setLineDash([5*ls,6*ls]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x,y);c.stroke();c.setLineDash([]);c.font=28*ls+'px sans-serif';c.textAlign='center';c.fillText('👆',x,y+10*ls);c.restore();}
  if(v){c.save();c.strokeStyle='#fff6d9';c.lineWidth=2*ls;c.setLineDash([5*ls,6*ls]);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(o.aim.x,o.aim.y);c.stroke();c.setLineDash([]);
   const weak=s.webbed?.65:1,speed=Math.hypot(v.vx,v.vy)*weak;for(let i=1;i<=6;i++){const t=i*10*ls/speed;disk(c,p.x+v.vx*weak*t,p.y+v.vy*weak*t+.5*C.GRAVITY*t*t,2.5*ls,'#fff7d1');}
   c.strokeStyle='#ffd58a';c.beginPath();c.arc(o.aim.x,o.aim.y,7*ls,0,Math.PI*2);c.stroke();c.restore();}
 }}
 if(r.shot)for(const b of r.shot.balls)if(b.live)ball(c,b,r.shot.type,map);
 for(const e of o.effects||[]){
  const f=Math.min(1,e.age/.85);c.save();c.globalAlpha=1-f;
  const col=e.type==='blocked'?'#8ffbe8':e.type==='curse'?'#d7a6ff':e.type==='web'?'#fff4ed':'#ffcb77';
  if(['blast','gift','blocked','swap','curse'].includes(e.type)){c.strokeStyle=col;c.lineWidth=4*ls;c.beginPath();c.arc(e.x,e.y,(e.type==='blast'?C.BLAST_RADIUS:44)*Math.min(1,f*1.8),0,Math.PI*2);c.stroke();}
  for(let i=0;i<(e.type==='blast'?28:10);i++){const ang=i*2.39996,dist=f*(20+i%4*11)*ls;disk(c,e.x+Math.cos(ang)*dist,e.y+Math.sin(ang)*dist+f*f*12,2.4*ls,col);}
  if(['hit','blocked','gift','curse','web','vampire','swap'].includes(e.type)){
   const label=e.type==='hit'?'-'+e.damage+' HP':e.type==='blocked'?'BLOCK!':e.type==='gift'?C.POWERS[e.power].en:e.type==='curse'?'CURSED!':e.type==='web'?'WEBBED!':e.type==='vampire'?'+1 HP':'SWAP!';
   c.font='900 '+Math.round(16*ls)+'px Nunito, sans-serif';c.textAlign='center';c.lineWidth=4*ls;c.strokeStyle='#33213e';c.fillStyle='#fff4d5';const x=C.clamp(e.x,75*ls,map.width-75*ls),y=Math.max(20*ls,e.y-21-f*42);c.strokeText(label,x,y);c.fillText(label,x,y);
  }c.restore();
 }
}
return {preload,backdrop,scene,drawSnowman,gift,powerIcon,palettes};
});
