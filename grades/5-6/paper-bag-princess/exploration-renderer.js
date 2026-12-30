/* Tiny original texture-mapped scene renderer. The exact same room graph
   drives geometry, movement, map and locks. No external scripts or CDN. */
(function(root){
'use strict';
const SIZE=5.4,H=3.65,OPEN=2.7,DH=2.85;
const A='../../../assets/dragon-dungeon/explore/';
const paper='../../../assets/dragon-dungeon/paper/';
function create(canvas,core,floorNumber=1){
 const world=core.floor(floorNumber),theme=world.theme,openAir=theme!=='castle',mountain=theme==='mountain',zone=floorNumber-1;
 const elevation=z=>mountain?Math.max(0,-z/SIZE*.27):0;
 const groundMat=openAir?theme+'-ground':'floor';
 const obstacle=theme==='forest'?'trees':theme==='cavern'?'cave-rocks':'volcanic-rocks';
 const decorationProp=theme==='forest'?'woodland-plants':theme==='cavern'?'cave-crystals':'volcanic-rocks';
 const doorMaterial=theme==='forest'?'forest-gate':theme==='cavern'?'cave-gate':'door';
 const lockTint=world.lock?core.COLORS[world.lock].tint:[1,1,1];
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,premultipliedAlpha:false});
 if(!gl)return null;
 const vs=`attribute vec3 p;attribute vec2 uv;uniform vec3 cam;uniform vec2 rot;uniform vec2 scale;varying vec2 v;varying vec3 world;varying float dep;void main(){vec3 d=p-cam;float x=d.x*rot.y+d.z*rot.x;float z=d.x*rot.x-d.z*rot.y;gl_Position=vec4(x*scale.x,d.y*scale.y,1.0008*z-.20,z);v=uv;world=p;dep=z;}`;
 const fs=`precision mediump float;varying vec2 v;varying vec3 world;varying float dep;uniform sampler2D tex;uniform vec3 tint;uniform float light;uniform float pulse;uniform float sprite;uniform float glow;uniform float zone;void main(){vec4 c=texture2D(tex,v);if(c.a<0.12)discard;vec2 cell=mod(world.xz+2.7,5.4)-2.7;float lamp=0.22+0.32*exp(-0.14*dot(cell,cell));float fall=exp(-max(dep,0.0)*0.038);vec3 l1=vec3(cell.x-1.8,world.y-2.2,cell.y+2.48);vec3 l2=vec3(cell.x+1.8,world.y-2.2,cell.y-2.48);float warm=(exp(-.33*dot(l1,l1))+exp(-.33*dot(l2,l2)))*(.88+.12*pulse);vec3 shade=mix(vec3(0.34,0.31,0.43),vec3(1.16,0.97,0.76),clamp(lamp*fall*light+0.15,0.0,1.0));shade+=vec3(.69,.39,.09)*warm;
 if(zone>0.5&&zone<1.5)shade=mix(vec3(.70,.82,.62),vec3(1.05,1.05,.92),fall*.72);
 else if(zone>1.5&&zone<2.5)shade=mix(vec3(.50,.57,.79),vec3(.90,.98,1.10),fall*.64);
 else if(zone>2.5)shade=mix(vec3(.88,.57,.45),vec3(1.15,.96,.82),fall*.65);vec3 baseColor=c.rgb*tint; if(sprite>2.5){float value=max(c.r,max(c.g,c.b));vec3 color=tint/max(tint.r,max(tint.g,tint.b));if(sprite>3.5 || c.b>c.r*1.10 && c.b>c.g*0.90){baseColor=mix(color*value,vec3(value),smoothstep(.55,1.0,value)*.27);}else{baseColor=c.rgb;}}vec3 result=baseColor*mix(shade,vec3(1.0),min(sprite*0.48,1.0));result+=vec3(.19,.16,.07)*glow*(.55+.45*pulse)*c.rgb;gl_FragColor=vec4(result,c.a);}`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const p=gl.getAttribLocation(program,'p'),uv=gl.getAttribLocation(program,'uv'),u=Object.fromEntries(['cam','rot','scale','tex','tint','light','pulse','sprite','glow','zone'].map(n=>[n,gl.getUniformLocation(program,n)]));gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(uv);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.105,.075,.12,1);
 let destroyed=false;const mats={};function texture(name,url,fallback,repeat=false){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(fallback));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const img=new Image();img.onload=()=>{if(destroyed)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(repeat){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}};img.src=url;mats[name]=t;}
 for(const [n,c] of Object.entries({wall:[105,93,111,255],floor:[145,112,83,255],ceiling:[67,55,76,255],wood:[125,77,45,255]}))texture(n,A+n+'.webp',c,true);
 for(const n of ['door','arch','torch','note','campfire','portal','web','key','coffin','debris','egg-sacs','corner-web','bones','armour','furniture','troll-signs','blue-candles','wisps','rubble','statue-fragment','purple-candles','spellbooks','portal-banner','portal-crystal'])texture(n,A+n+'.webp?v=20261230-2',[0,0,0,0]);
 
 if(openAir){texture(groundMat,A+groundMat+'.webp',[100,95,80,255],true);texture(theme+'-sky',A+theme+'-sky.webp',[75,91,75,255]);for(const n of [obstacle,decorationProp,'forest-gate','cave-gate','treasure','lava'])if(!mats[n])texture(n,A+n+'.webp',[0,0,0,0]);}
 const groups={};let currentRoom='';function quad(group,a,b,c,d,tx=1,ty=1){const key=currentRoom+':'+group,v=groups[key]||(groups[key]=[]);for(const [q,s,t] of [[a,0,ty],[b,tx,ty],[c,tx,0],[a,0,ty],[c,tx,0],[d,0,0]])v.push(...q,s,t);}
 const props=[],doorProps=[];
 const at=(x,z,y=0)=>[x,elevation(z)+y,z];
 // Distant continuous ground, slightly below the walkable surfaces.
 if(openAir){
  currentRoom='far';const b=world.bounds,x0=b.minX*SIZE-18,x1=b.maxX*SIZE+18,z0=b.minZ*SIZE-18,z1=b.maxZ*SIZE+18;
  quad(groundMat,at(x0,z0,-.07),at(x1,z0,-.07),at(x1,z1,-.07),at(x0,z1,-.07),(x1-x0)/SIZE*1.4,(z1-z0)/SIZE*1.4);
 }
 for(const r of world.rooms){
  currentRoom=r.id;const x=r.x*SIZE,z=r.z*SIZE,h=SIZE/2,base=elevation(z),summit=mountain&&r.id==='gate';
  const width=summit?h*2.7:h;
  quad(groundMat,at(x-width,z-h),at(x+width,z-h),at(x+width,z+h),at(x-width,z+h),width/h*1.6,1.6);
  if(!openAir)quad('ceiling',[x-h,H,z-h],[x+h,H,z-h],[x+h,H,z+h],[x-h,H,z+h],1.4,1.4);
  for(let dir=0;dir<4;dir++){
   const [dx,dz]=world.directions[dir],xx=x+dx*h,zz=z+dz*h,ux=-dz,uz=dx,to=world.adjacent(r.id,dir),edge=to&&world.connection(r.id,to.id),angle=Math.atan2(dx,-dz);
   if(!openAir){
    const rect=(mat,l,rr,b,t,shift=0)=>quad(mat,[xx+ux*l-dx*shift,b,zz+uz*l-dz*shift],[xx+ux*rr-dx*shift,b,zz+uz*rr-dz*shift],[xx+ux*rr-dx*shift,t,zz+uz*rr-dz*shift],[xx+ux*l-dx*shift,t,zz+uz*l-dz*shift],(rr-l)/2.9,(t-b)/3.0);
    if(!to)rect('wall',-h,h,0,H,.008);
    else{rect('wall',-h,-OPEN/2,0,H,.014);rect('wall',OPEN/2,h,0,H,.014);rect('wall',-OPEN/2,OPEN/2,DH,H,.014);props.push({n:'arch',x:xx-dx*.04,z:zz-dz*.04,y:0,w:3.18,h:3.38,angle});}
    if(dir===0||dir===2||!to&&dir===1){const side=to?1.92:1.54;props.push({n:'torch',x:xx+ux*side-dx*.11,z:zz+uz*side-dz*.11,y:1.4,w:.46,h:1.16,angle,torch:true});}
   }else{
    // Actual paper scenery silhouettes instead of masonry walls; openings
    // correspond to navigable paths. Summit is deliberately much wider.
    const offset=summit&&dx?width:h;
    const bx=x+dx*offset,bz=z+dz*h;
    const height=theme==='forest'?4.3:theme==='cavern'?4.0:2.7;
    if(!to){
     const span=summit&&!dx?width*2:SIZE;
     const segments=summit&&!dx?3:1;
     for(let i=0;i<segments;i++){const pos=segments===1?0:(i-1)*span/3;const px=bx+ux*pos,pz=bz+uz*pos;
      props.push({n:obstacle,x:px,z:pz,y:elevation(pz)-.08,w:span/segments+.8,h:height+(dir%2)*.5,angle});
      if(theme!=='mountain')props.push({n:obstacle,x:px+dx*1.45,z:pz+dz*1.45,y:elevation(pz)-.07,w:span/segments+2.1,h:height+1.5,angle});
     }
    }else if(theme!=='mountain'){
     for(const side of [-1,1]){const px=xx+ux*side*2.65,pz=zz+uz*side*2.65;props.push({n:obstacle,x:px,z:pz,y:elevation(pz),w:3.05,h:2.3,angle});}
    }else if(!summit){for(const side of [-1,1]){const px=xx+ux*side*2.35,pz=zz+uz*side*2.35;props.push({n:obstacle,x:px,z:pz,y:elevation(pz),w:1.15,h:1.0,angle});}}
    if(!summit&&(dir===0||dir===2)){
     const px=x+ux*1.88+dx*1.78,pz=z+uz*1.88+dz*1.78;props.push({n:decorationProp,x:px,z:pz,y:elevation(pz)+.02,w:1.2,h:theme==='forest'?.67:1.05,angle,glow:theme==='cavern'?.5:0});
    }
   }
   if(edge?.[2]&&edge[0]===r.id)doorProps.push({n:doorMaterial,x:xx,z:zz,y:elevation(zz),w:openAir?3.1:OPEN,h:openAir?3.3:DH,angle,lock:edge[2]});
  }
  if(summit){
   // Gold theatrical props around the central dragon approach; lava is
   // outside the walkable island, not a hazard in this development stage.
   for(const side of [-1,1]){
    props.push({n:'lava',x:x+side*5.5,z:z-.5,y:base+.015,w:3.9,h:5.6,angle:0,flat:true,glow:1});
    for(const [dx,dz,w] of [[2.2,-1.35,2.1],[3.75,.7,2.9],[4.5,-1.9,2.3]])props.push({n:'treasure',x:x+side*dx,z:z+dz,y:elevation(z+dz)+.02,w,h:w*.65,angle:0,glow:.5});
   }
  }
 }
 const buffers={};for(const [n,arr] of Object.entries(groups)){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);buffers[n]={b,count:arr.length/5};}
 const dynamic=gl.createBuffer();const opening=new Map();let previouslyLocked=new Set();let initial=true;
 function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);}
 function material(name,light=1,sprite=0,tint=[1,1,1],glow=0){gl.bindTexture(gl.TEXTURE_2D,mats[name]);gl.uniform3fv(u.tint,tint);gl.uniform1f(u.light,light);gl.uniform1f(u.sprite,sprite);gl.uniform1f(u.glow,glow);}
 function sprite(o,cam,t){const ang=o.angle??cam.yaw,uX=Math.cos(ang),uZ=Math.sin(ang),w=o.w/2,y=(o.y||0)+(o.float?.09*Math.sin(t*1.8+o.x+o.z):0),h=o.h*(o.torch?(1+.045*Math.sin(t*8+o.x)):1);let a,b,c,d;
 if(o.flat){const vx=-uZ*h/2,vz=uX*h/2;a=[o.x-w*uX+vx,y,o.z-w*uZ+vz];b=[o.x+w*uX+vx,y,o.z+w*uZ+vz];c=[o.x+w*uX-vx,y,o.z+w*uZ-vz];d=[o.x-w*uX-vx,y,o.z-w*uZ-vz];}
 else{a=[o.x-w*uX,y,o.z-w*uZ];b=[o.x+w*uX,y,o.z+w*uZ];c=[b[0],y+h,b[2]];d=[a[0],y+h,a[2]];}
 const arr=[];for(const [q,s,j] of [[a,0,1],[b,1,1],[c,1,0],[a,0,1],[c,1,0],[d,0,0]])arr.push(...q,s,j);gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);bind(dynamic);material(o.n,o.torch?1.65:1,o.backdrop?2:o.n==='portal'?3:o.n==='key'?4:1,o.tint||[1,1,1],o.glow||0);gl.drawArrays(gl.TRIANGLES,0,6);}
 function position(s){const r=world.byId[s.room];const yaw=s.facing*Math.PI/2;return{x:r.x*SIZE-Math.sin(yaw)*1.25,z:r.z*SIZE+Math.cos(yaw)*1.25,y:1.75+(r.elevation||0),yaw};}
 function objectFor(r,s){
  const n=core.objectAt(s,r.id);if(!n)return null;
  // Place items in view of the normal approach, away from the puppet centre.
  // In the exit chamber approach from its connected room.
  const dir=world.approach(r.id),[dx,dz]=world.directions[dir],base=r.elevation||0;
  if(n==='exit'&&core.portalRoom(s))return {id:'next',n:'portal',x:r.x*SIZE+dx*1.92,z:r.z*SIZE+dz*1.92,y:base+.04,w:2.22,h:2.85,tint:world.tint,glow:1,angle:dir*Math.PI/2};
  if(!['key','note','campfire'].includes(n))return null;
  return {id:n,n,x:r.x*SIZE+dx*1.45-dz*.95,z:r.z*SIZE+dz*1.45+dx*.95,tint:n==='key'?lockTint:undefined,y:base+(n==='key'?.68:n==='note'?.65:.01),w:n==='campfire'?1.15:1.05,h:n==='campfire'?1.08:1.08,glow:1};
 }
 function returnPortal(s){if(!core.canPortal(s)||s.room==='gate')return null;const r=world.byId[s.room],[dx,dz]=world.directions[s.facing];return {id:'return',n:'portal',x:r.x*SIZE+dx*1.10+dz*1.65,z:r.z*SIZE+dz*1.10-dx*1.65,y:(r.elevation||0)+.08,w:1.18,h:1.65,glow:1,tint:[.92,1.2,1.4]};}
 function interactives(s,cam){
  const room=world.byId[s.room],ob=objectFor(room,s),returning=returnPortal(s),m=core.moveInfo(s),out=[];
  if(ob&&(ob.id!=='next'||core.canContinue(s)))out.push(ob);
  if(m.type==='locked'){const d=doorProps.find(o=>o.lock===m.lock);if(d)out.push({...d,id:'door'});}
  if(returning)out.push(returning);
  return out;
 }
 // Each floor retains its own stone/floor textures. Props and mild material
 // tints are layered by the nearest regular encounter's walking distance.
 const THEMES={
  spider:{wall:'corner-web',second:'web',ground:'egg-sacs',tint:[.86,.88,1.12],wallY:1.70,groundFlat:false},
  zombie:{wall:'coffin',second:'debris',ground:'debris',tint:[.91,.99,.79],wallY:.02,groundFlat:true},
  skeleton:{wall:'armour',second:'bones',ground:'bones',tint:[.96,.92,1.04],wallY:.08,groundFlat:true},
  troll:{wall:'furniture',second:'troll-signs',ground:'troll-signs',tint:[1.02,.89,.75],wallY:.02,groundFlat:true},
  ghost:{wall:'wisps',second:'blue-candles',ground:'blue-candles',tint:[.69,.91,1.30],wallY:1.42,groundFlat:false,float:true},
  golem:{wall:'statue-fragment',second:'rubble',ground:'rubble',tint:[.84,.94,1.02],wallY:.02,groundFlat:true},
  sorcerer:{wall:'purple-candles',second:'spellbooks',ground:'spellbooks',tint:[1.07,.78,1.25],wallY:.52,groundFlat:true},
  portal:{wall:'portal-banner',second:'portal-banner',ground:'portal-crystal',tint:[.80,1.16,.96],wallY:.96,groundFlat:false}
 };
 const PROP_RATIO={"bones":0.874,"armour":0.833,"furniture":0.809,"troll-signs":0.94,"blue-candles":1.226,"wisps":0.888,"rubble":0.621,"statue-fragment":0.947,"purple-candles":1.394,"spellbooks":0.942,"portal-banner":1.11,"portal-crystal":1.352,"coffin":1.082,"debris":0.848,"egg-sacs":0.74,"corner-web":0.98,"web":1.034};
 const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
 function roomTint(territory,mat){if(!territory?.level||!THEMES[territory.monster])return [1,1,1];const theme=THEMES[territory.monster],factor=[0,.22,.46,.65,.86][territory.level];return mix([1,1,1],theme.tint,factor*(mat==='floor'?.7:1));}
 // Anchor sprites to walls/corners or lay them on the actual floor. Doorways
 // remain free. Decorative assets do not become interactable.
 function dressRoom(r,territory){
  if(!territory?.level||!THEMES[territory.monster])return [];
  const theme=THEMES[territory.monster],level=territory.level,x=r.x*SIZE,z=r.z*SIZE,out=[];
  for(let d=0;d<4;d++){
   const [dx,dz]=world.directions[d],ux=-dz,uz=dx,door=!!world.adjacent(r.id,d),angle=d*Math.PI/2;
   // Far rooms: one small clue on each wall. Near rooms: both corners.
   const count=openAir?(level>=3?2:level===2?1:d%2===0?1:0):level>=2?2:level===1&&territory.distance===3&&d%2!==0?0:1;
   for(let i=0;i<count;i++){
    const side=i===0?-1:1,offset=side*(door?1.99:1.64),large=level>=3;
    const primary=(d+i)%2===0||territory.monster==='portal',n=primary?theme.wall:theme.second;
    let y=n==='web'||n==='corner-web'?1.70:n==='wisps'?1.15:n==='blue-candles'?.02:n==='purple-candles'?.02:n==='portal-banner'?.92:n==='spellbooks'?.12:n==='armour'?.3:theme.wallY;
    if(['coffin','debris','bones','furniture','troll-signs','rubble','statue-fragment'].includes(n))y=.03;
    let w=door?(large?1.24:1.02):(large?1.8:level===2?1.42:1.03);
    let h=w*PROP_RATIO[n];if(h>3.52-y){h=3.52-y;w=h/PROP_RATIO[n];}out.push({n,x:x+dx*2.57+ux*offset,z:z+dz*2.57+uz*offset,y,w,h,angle,float:n==='wisps',glow:n.includes('candles')||n==='wisps'?.6:0});
   }
   // Floor objects are placed in corners, never in the travel path, and
   // never suspended in the existing bridge pit.
   if(level>=2&&r.id!=='bridge'&&(level>=3||d%2===0)){
    const offset=1.16,n=theme.ground,flat=theme.groundFlat;
    out.push({n,x:x+dx*1.92+ux*offset,z:z+dz*1.92+uz*offset,y:flat?.023:.04,w:level>=3?1.28:.9,h:(level>=3?1.28:.9)*PROP_RATIO[n],angle,flat,glow:n==='portal-crystal'?.65:0});
   }
  }
  if(level===4&&territory.monster!=='portal'&&r.id!=='bridge'){
   // Strong boss-chamber dressing, without showing or spoiling the puppet.
   for(const side of [-1,1])out.push({n:theme.ground,x:x+side*1.82,z:z-.48,y:theme.groundFlat?.029:.04,w:1.38,h:1.38*PROP_RATIO[theme.ground],angle:0,flat:theme.groundFlat});
  }
  return out;
 }
 let decoKey='',decoCache=[],territoryCache={};
 function themesFor(s){
  const key=JSON.stringify([s.encounters,s.exitBoss]);if(decoKey!==key){decoKey=key;territoryCache=Object.fromEntries(world.rooms.map(r=>[r.id,core.territoryFor(s,r.id)]));decoCache=world.rooms.flatMap(r=>dressRoom(r,territoryCache[r.id]));}
  return decoCache;
 }
 let last={x:0,z:0,y:1.75,yaw:0},aspect=1;
 function project(o,cam=last){const dx=o.x-cam.x,dz=o.z-cam.z,dep=dx*Math.sin(cam.yaw)-dz*Math.cos(cam.yaw);if(dep<.4)return null;return {x:.5+(dx*Math.cos(cam.yaw)+dz*Math.sin(cam.yaw))*1.12/aspect/dep/2,y:.5-((o.y??1.2)-cam.y)*1.12/dep/2,dep};}
 function bounds(o){
  const ang=o.angle??last.yaw,ux=Math.cos(ang)*o.w/2,uz=Math.sin(ang)*o.w/2;
  const points=[[-1,0],[1,0],[-1,1],[1,1]].map(([side,v])=>project({x:o.x+side*ux,z:o.z+side*uz,y:(o.y||0)+v*o.h}));
  if(points.some(v=>!v))return null;
  const xs=points.map(v=>v.x),ys=points.map(v=>v.y);
  let left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  if(right<.02||left>.98||bottom<.02||top>.98)return null;
  // Expand only slightly for fingers; maintain separation between actual objects.
  left=Math.max(.005,left-.008);right=Math.min(.995,right+.008);top=Math.max(.005,top-.008);bottom=Math.min(.995,bottom+.008);
  if(right-left<.025||bottom-top<.03)return null;
  return {left:left*100,top:top*100,width:(right-left)*100,height:(bottom-top)*100};
 }
 function render(cam,s,ms){
  last=cam;const w=Math.max(1,Math.min(1800,Math.round(canvas.clientWidth*(devicePixelRatio||1)))),h=Math.max(1,Math.round(w*canvas.clientHeight/Math.max(1,canvas.clientWidth)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}aspect=w/h;
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniform3f(u.cam,cam.x,cam.y,cam.z);gl.uniform2f(u.rot,Math.sin(cam.yaw),Math.cos(cam.yaw));gl.uniform2f(u.scale,1.12/aspect,1.12);gl.uniform1i(u.tex,0);gl.uniform1f(u.pulse,.6+.4*Math.sin(ms/210));gl.uniform1f(u.zone,zone);gl.depthMask(true);
  if(openAir){const dx=Math.sin(cam.yaw),dz=-Math.cos(cam.yaw);gl.depthMask(false);sprite({n:theme+'-sky',x:cam.x+dx*65,z:cam.z+dz*65,y:cam.y-67.5,w:150*aspect,h:135,angle:cam.yaw,backdrop:true},cam,ms/1000);gl.depthMask(true);}
  const decoration=themesFor(s);for(const [key,v] of Object.entries(buffers)){const [id,name]=key.split(':');bind(v.b);material(name,name==='ceiling'?.8:1,0,roomTint(territoryCache[id],name));gl.drawArrays(gl.TRIANGLES,0,v.count);}
  for(const o of doorProps){
   const locked=!s.unlocked.includes(o.lock);
   if(locked){previouslyLocked.add(o.lock);opening.delete(o.lock);sprite({...o,glow:1},cam,ms/1000);
    const [nx,nz]=[Math.sin(o.angle),-Math.cos(o.angle)];sprite({n:'key',x:o.x-nx*.025,z:o.z-nz*.025,y:o.y+1.06,w:.31,h:.53,angle:o.angle,tint:lockTint,glow:1},cam,ms/1000);
   }else if(!initial&&previouslyLocked.has(o.lock)){if(!opening.has(o.lock))opening.set(o.lock,ms);const t=Math.min(1,(ms-opening.get(o.lock))/620),a=o.angle-t*Math.PI/2,hx=o.x-Math.cos(o.angle)*o.w/2,hz=o.z-Math.sin(o.angle)*o.w/2;if(t<1)sprite({...o,angle:a,x:hx+Math.cos(a)*o.w/2,z:hz+Math.sin(a)*o.w/2},cam,ms/1000);else previouslyLocked.delete(o.lock);}
  }initial=false;
  const sceneProps=props.concat(decoration);for(const r of world.rooms){const o=objectFor(r,s);if(o)sceneProps.push(o);}
  const portal=returnPortal(s);if(portal)sceneProps.push(portal);
  sceneProps.sort((a,b)=>((b.x-cam.x)**2+(b.z-cam.z)**2)-((a.x-cam.x)**2+(a.z-cam.z)**2));for(const o of sceneProps){if((o.x-cam.x)**2+(o.z-cam.z)**2<(openAir?850:380))sprite(o,cam,ms/1000);}
 }
 function destroy(){destroyed=true;for(const t of Object.values(mats))gl.deleteTexture(t);for(const b of Object.values(buffers))gl.deleteBuffer(b.b);gl.deleteBuffer(dynamic);gl.deleteProgram(program);}
 return {render,position,project,objectFor,interactives,bounds,destroy,decorations:themesFor,size:SIZE};
}
root.ExploreRenderer={create,SIZE};
})(globalThis);
