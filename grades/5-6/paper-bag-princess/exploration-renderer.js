/* Tiny original texture-mapped scene renderer. The exact same room graph
   drives geometry, movement, map and locks. No external scripts or CDN. */
(function(root){
'use strict';
const SIZE=5.4,H=3.65,OPEN=2.7,DH=2.85;
const A='../../../assets/dragon-dungeon/explore/';
const paper='../../../assets/dragon-dungeon/paper/';
function create(canvas,core,floorNumber=1,routeLength){
 const world=core.floor({floorNumber,routeLength}),theme=world.theme,openAir=theme!=='castle',mountain=theme==='mountain',zone=floorNumber-1;
 const elevation=()=>0;
 const groundMat=openAir?theme+'-ground':'floor';
 const obstacle=theme==='forest'?'trees':theme==='cavern'?'cave-rocks':'volcanic-rocks';
 const cavern=theme==='cavern',forest=theme==='forest';
 const decorationProp=theme==='forest'?'woodland-plants':theme==='cavern'?'cave-crystals':'volcanic-rocks';
 const doorMaterial=theme==='forest'?'forest-gate':theme==='cavern'?'cave-gate':'door';
 const lockTint=world.lock?core.COLORS[world.lock].tint:[1,1,1];
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,premultipliedAlpha:false});
 if(!gl)return null;
 const vs=`attribute vec3 p;attribute vec2 uv;uniform vec3 cam;uniform vec2 rot;uniform vec2 scale;varying vec2 v;varying vec3 world;varying float dep;void main(){vec3 d=p-cam;float x=d.x*rot.y+d.z*rot.x;float z=d.x*rot.x-d.z*rot.y;gl_Position=vec4(x*scale.x,d.y*scale.y,1.0008*z-.20,z);v=uv;world=p;dep=z;}`;
 const fs=`precision mediump float;varying vec2 v;varying vec3 world;varying float dep;uniform sampler2D tex;uniform vec3 tint;uniform float light;uniform float pulse;uniform float sprite;uniform float glow;uniform float zone;uniform float cutout;void main(){vec4 c=texture2D(tex,v);if(c.a<0.12)discard;if(cutout>.5){if(c.a<.50)discard;c.a=1.0;}vec2 cell=mod(world.xz+2.7,5.4)-2.7;float lamp=0.22+0.32*exp(-0.14*dot(cell,cell));float fall=exp(-max(dep,0.0)*0.038);vec3 l1=vec3(cell.x-1.8,world.y-2.2,cell.y+2.48);vec3 l2=vec3(cell.x+1.8,world.y-2.2,cell.y-2.48);float warm=(exp(-.33*dot(l1,l1))+exp(-.33*dot(l2,l2)))*(.88+.12*pulse);vec3 shade=mix(vec3(0.34,0.31,0.43),vec3(1.16,0.97,0.76),clamp(lamp*fall*light+0.15,0.0,1.0));shade+=vec3(.69,.39,.09)*warm;
 if(zone>0.5&&zone<1.5)shade=mix(vec3(.70,.82,.62),vec3(1.05,1.05,.92),fall*.72);
 else if(zone>1.5&&zone<2.5){shade=mix(vec3(.25,.28,.42),vec3(.66,.72,.90),fall*.68);float crystal=exp(-.7*((abs(cell.x)-2.1)*(abs(cell.x)-2.1))-.32*((abs(cell.y)-1.5)*(abs(cell.y)-1.5)))*(1.0-smoothstep(.0,3.3,world.y));shade+=vec3(.04,.19,.24)*crystal;}
 else if(zone>2.5)shade=mix(vec3(.88,.57,.45),vec3(1.15,.96,.82),fall*.65);vec3 baseColor=c.rgb*tint; if(sprite>2.5){float value=max(c.r,max(c.g,c.b));vec3 color=tint/max(tint.r,max(tint.g,tint.b));if(sprite>3.5 || c.b>c.r*1.10 && c.b>c.g*0.90){baseColor=mix(color*value,vec3(value),smoothstep(.55,1.0,value)*.27);}else{baseColor=c.rgb;}}float spriteLight=zone>1.5&&zone<2.5&&sprite<1.5?.26:.48;vec3 result=baseColor*mix(shade,vec3(1.0),min(sprite*spriteLight,1.0));if(zone>1.5&&zone<2.5&&sprite<1.5){float haze=smoothstep(17.0,65.0,max(dep,0.0));result=mix(result,vec3(.12,.13,.22),haze*.82);}result+=vec3(.19,.16,.07)*glow*(.55+.45*pulse)*c.rgb;gl_FragColor=vec4(result,c.a);}`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const p=gl.getAttribLocation(program,'p'),uv=gl.getAttribLocation(program,'uv'),u=Object.fromEntries(['cam','rot','scale','tex','tint','light','pulse','sprite','glow','zone','cutout'].map(n=>[n,gl.getUniformLocation(program,n)]));gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(uv);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.105,.075,.12,1);
 let destroyed=false;const mats={};function texture(name,url,fallback,repeat=false){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(fallback));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const img=new Image();img.onload=()=>{if(destroyed)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(repeat){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}};if(url)img.src=url;mats[name]=t;}
 texture('empty-sprite','', [0,0,0,0]);
 for(const [n,c] of Object.entries({wall:[105,93,111,255],floor:[145,112,83,255],ceiling:[67,55,76,255],wood:[125,77,45,255]}))texture(n,A+n+'.webp',c,true);
 for(const n of ['door','arch','torch','note','campfire','portal','web','key','coffin','debris','egg-sacs','corner-web','bones','armour','furniture','troll-signs','blue-candles','wisps','rubble','statue-fragment','purple-candles','spellbooks','portal-banner','portal-crystal'])texture(n,A+n+'.webp?v=20261231-16',[0,0,0,0]);
 
 if(openAir){
  texture(groundMat,A+groundMat+'.webp',[100,95,80,255],true);
  if(cavern)texture('cavern-roof',A+'cavern-roof.webp',[61,53,86,255],true);
  texture(theme+'-sky',A+theme+'-sky.webp',[75,91,75,255]);
  texture(theme+'-vista',A+theme+'-sky-hd.webp',forest?[148,183,142,255]:cavern?[31,34,55,255]:[209,118,89,255]);
  const themed=forest?['forest-tall-trees','forest-mushrooms','forest-log','forest-arch','forest-dense-wall']:cavern?['cavern-stalactites','cavern-pillar','cavern-lake','cavern-arch','cavern-rock-wall']:['mountain-volcano-wall','mountain-basalt','mountain-smoke','treasure-coins','treasure-chest'];
  for(const n of [obstacle,decorationProp,'forest-gate','cave-gate','treasure','lava',...themed])if(!mats[n])texture(n,A+n+'.webp?v=20261231-16',[0,0,0,0]);

  if(mountain)texture('lair-dragon',paper+'enemy-dragon.webp',[0,0,0,0]);
 }
 if(typeof ExploreActivities!=='undefined')for(const d of ExploreActivities.catalogue.filter(d=>d.floor===floorNumber))if(!mats['activity-'+d.art])texture('activity-'+d.art,A+'activities/'+d.art+'.webp?v=20261230-10',[0,0,0,0]);
 const groups={};let currentRoom='';function quad(group,a,b,c,d,tx=1,ty=1){const key=currentRoom+':'+group,v=groups[key]||(groups[key]=[]);for(const [q,s,t] of [[a,0,ty],[b,tx,ty],[c,tx,0],[a,0,ty],[c,tx,0],[d,0,0]])v.push(...q,s,t);}
 const props=[],doorProps=[],distant=[];
 const at=(x,z,y=0)=>[x,elevation(z)+y,z];
 // A single, lower continuous landscape supports all room tiles. The
 // summit and walking plane are flat; no intersecting slope/plateau surfaces.
 const rand=(x,z,k=0)=>{const a=Math.sin(x*127.1+z*311.7+k*74.7)*43758.5453;return a-Math.floor(a);};
 const b=world.bounds,occupied=new Set(world.rooms.map(r=>r.x+','+r.z)),roofStep=SIZE*2,roofHeight=(i,j)=>8.8+rand(i,j,91)*3.0;
 if(openAir){
  currentRoom='far';const margin=mountain?88:58,x0=b.minX*SIZE-margin,x1=b.maxX*SIZE+margin,z0=b.minZ*SIZE-margin,z1=b.maxZ*SIZE+margin;
  quad(groundMat,at(x0,z0,-.14),at(x1,z0,-.14),at(x1,z1,-.14),at(x0,z1,-.14),(x1-x0)/SIZE*1.35,(z1-z0)/SIZE*1.35);
  if(cavern){
   // A gently irregular, genuinely three-dimensional roof extending over
   // and beyond the reachable map. Adjacent roof polygons share vertices.
   const step=roofStep,roof=roofHeight;
   for(let i=Math.floor(x0/step);i<Math.ceil(x1/step);i++)for(let j=Math.floor(z0/step);j<Math.ceil(z1/step);j++){
    const midX=i*2+1,midZ=j*2+1;
    const distance=Math.min(...world.rooms.map(r=>Math.hypot(r.x-midX,r.z-midZ)));
    if(distance>4.2+rand(i,j,96)*1.1)continue;
    const a=[i*step,roof(i,j),j*step],b=[(i+1)*step,roof(i+1,j),j*step],c=[(i+1)*step,roof(i+1,j+1),(j+1)*step],d=[i*step,roof(i,j+1),(j+1)*step];
    currentRoom='roof';quad('cavern-roof',a,b,c,c,1.5,1.5);currentRoom='roof-dark';quad('cavern-roof',a,c,d,d,1.5,1.5);
   }
  }
 }
 for(const r of world.rooms){
  currentRoom=r.id;const x=r.x*SIZE,z=r.z*SIZE,h=SIZE/2,base=0,summit=mountain&&r.id==='gate';
  // Keep all tiles disjoint even in the wider summit. Its surrounding
  // arena is drawn on the continuous landscape, outside the graph.
  const width=h;
  quad(groundMat,at(x-width,z-h),at(x+width,z-h),at(x+width,z+h),at(x-width,z+h),width/h*1.35,1.35);
  if(!openAir)quad('ceiling',[x-h,H,z-h],[x+h,H,z-h],[x+h,H,z+h],[x-h,H,z+h],1.4,1.4);
  for(let dir=0;dir<4;dir++){
   const [dx,dz]=world.directions[dir],xx=x+dx*h,zz=z+dz*h,ux=-dz,uz=dx,to=world.adjacent(r.id,dir),edge=to&&world.connection(r.id,to.id),angle=Math.atan2(dx,-dz);
   if(!openAir){
    const rect=(mat,l,rr,b,t,shift=0)=>quad(mat,[xx+ux*l-dx*shift,b,zz+uz*l-dz*shift],[xx+ux*rr-dx*shift,b,zz+uz*rr-dz*shift],[xx+ux*rr-dx*shift,t,zz+uz*rr-dz*shift],[xx+ux*l-dx*shift,t,zz+uz*l-dz*shift],(rr-l)/2.9,(t-b)/3.0);
    if(!to)rect('wall',-h,h,0,H,.008);
    else{rect('wall',-h,-OPEN/2,0,H,.014);rect('wall',OPEN/2,h,0,H,.014);rect('wall',-OPEN/2,OPEN/2,DH,H,.014);props.push({n:'arch',x:xx-dx*.04,z:zz-dz*.04,y:0,w:3.18,h:3.38,angle});}
    if(dir===0||dir===2||!to&&dir===1){const side=to?1.92:1.54;props.push({n:'torch',x:xx+ux*side-dx*.11,z:zz+uz*side-dz*.11,y:1.4,w:.46,h:1.16,angle,torch:true});}
   }else if(!mountain){
    // One physical frame per connected edge and one solid boundary
    // per blocked edge. No opposing copies at the same depth.
    const neighbour=world.rooms.find(q=>q.x===r.x+dx&&q.z===r.z+dz);
    if(to){
     if(edge[0]===r.id)props.push({kind:'archway',rooms:[r.id,to.id],room:r.id,dir,n:forest?'forest-arch':'cavern-arch',x:xx,z:zz,y:-.025,w:SIZE-.18,h:forest?4.32:4.35,angle});
    }else if(!neighbour||r.id.localeCompare(neighbour.id)<0){
     const p=rand(r.x,r.z,dir+1),bx=xx+dx*(neighbour?0:.10),bz=zz+dz*(neighbour?0:.10);
     const owners=[{room:r.id,dir}];if(neighbour)owners.push({room:neighbour.id,dir:(dir+2)%4});
     props.push({kind:'boundary',room:r.id,dir,owners,n:forest?'forest-dense-wall':'cavern-rock-wall',x:bx,z:bz,y:-.025,w:SIZE-.12,h:forest?4.5+p*.40:3.8+p*.42,angle});
     // Second layer is beyond the walkable edge, not at the same depth.
     if(forest&&!neighbour)props.push({kind:'backing',n:'forest-dense-wall',x:bx+dx*1.15+ux*(p-.5)*.5,z:bz+dz*1.15+uz*(p-.5)*.5,y:-.08,w:4.8,h:5.3+p*.45,angle:angle+.055,tint:[.87,.96,.86]});
     if(cavern&&neighbour)props.push({kind:'backing',n:'cavern-pillar',x:bx+dx*.32,z:bz+dz*.32,y:-.03,w:2.65,h:4.55,angle});
     if(cavern&&!neighbour&&p>.68)props.push({n:'cavern-pillar',x:bx+dx*1.1+ux*1.0,z:bz+dz*1.1+uz*1.0,y:-.08,w:2.7,h:5.5+p*1.9,angle:angle+.12,tint:[.86,.90,1]});
    }
   }
   if(edge?.[2]&&edge[0]===r.id)doorProps.push({n:doorMaterial,x:xx+(openAir?dx*.16:0),z:zz+(openAir?dz*.16:0),y:elevation(zz),w:openAir?2.92:OPEN,h:openAir?3.15:DH,angle,lock:edge[2]});
  }
  if(cavern){
   // Tactile paper-rock teeth in all directions, lit face by face.
   // Every stalactite is uniquely anchored inside its roof cell; no
   // coincident billboard pairs. Upper faces naturally meet the roof.
   for(const side of [-1,1]){
    const v=rand(r.x,r.z,side+79),px=x+side*(1.45+v*.65),pz=z+(v-.5)*1.2,top=11.5;
    const w=1.0+v*.75,d=.82+v*.45,tip=[px+(v-.5)*.5,3.55+v*2.25,pz+(v-.5)*.48],pts=[[px-w,top,pz-d],[px+w,top,pz-d],[px+w,top,pz+d],[px-w,top,pz+d]];
    for(let i=0;i<4;i++){currentRoom=i%2?'roof-dark':'roof';quad('cavern-roof',pts[i],pts[(i+1)%4],tip,tip,.9,1.1);}
   }currentRoom=r.id;
  }
  if(forest||cavern){
   // Scenery clustered by room, with no collision with objects or D-pad
   // approach. Perimeter-facing decorations sit well off their planes.
   for(const side of [-1,1]){
    const dir=world.approach(r.id),[dx,dz]=world.directions[dir],ux=-dz,uz=dx;
    const p=rand(r.x,r.z,side+12);
    const px=x+ux*side*2.18+dx*.88,pz=z+uz*side*2.18+dz*.88;
    const n=forest?(p<.36?'forest-mushrooms':p<.70?'woodland-plants':'forest-log'):'cave-crystals';
    props.push({n,x:px,z:pz,y:.035,w:forest?1.2+p*.38:1.05+p*.33,h:forest?(n==='forest-log'?.67:.97+p*.38):1.12+p*.36,glow:cavern?.9:0});
    if(cavern&&side===1&&rand(r.x,r.z,22)>.30){
     const sx=x+ux*.2+dx*1.65,sz=z+uz*.2+dz*1.65;
     // The upper part reaches into the roof. No floating stalactites.
     props.push({n:'cavern-stalactites',x:sx,z:sz,y:5.2+p*.65,w:8.1,h:5.95,angle:dir*Math.PI/2,tint:[.81,.85,1]});
    }
   }
  }
  if(mountain){
   // Broader volcanic valley: the walking graph is unchanged; no tiny
   // rock partitions or repetitive transverse barriers on open trail.
   for(const side of [-1,1]){
    if(!summit){
     const p=rand(r.x,r.z,side+44),dist=5.0+p*2.3;
     props.push({n:p>.53?'mountain-basalt':'volcanic-rocks',x:x+side*dist,z:z-.8+p*1.6,y:-.075,w:3.9+p*1.6,h:2.1+p*2.1,angle:side*.14+p*.35});
     if(p>.16)props.push({n:'lava',x:x+side*(5.7+p*.85),z:z+.36,y:-.08,w:5.2,h:4.65,angle:0,flat:true,glow:1});
     if(p<.56)props.push({n:'mountain-basalt',x:x+side*(3.2+p*.7),z:z+1,y:-.03,w:1.9,h:.85,angle:side*.4});
    }else{
     // Final chamber proper: a broad clear approach, layers of gold,
     // banks of lava, rocky amphitheatre and volcano rising behind it.
     for(const [dx,dz,w,n] of [[3.8,-2.1,2.6,'treasure-coins'],[5.3,.8,2.8,'treasure-chest'],[6.8,-3.9,3.7,'treasure'],[8.5,-6.4,4.6,'treasure-chest'],[10.1,-3.7,4.0,'treasure-coins'],[4.9,-8.8,3.9,'treasure-chest'],[8.5,-9.4,4.5,'treasure-coins'],[12.6,-8.8,4.6,'treasure'],[2.45,-7.8,2.9,'treasure-coins']]){
      const ratio=n==='treasure-coins'?.50:n==='treasure-chest'?.72:.64;
      props.push({kind:'hoard',n,x:x+side*dx,z:z+dz+(side===1?.14:0),y:-.055,w,h:w*ratio,angle:side*(.10+.08*rand(r.x,r.z,dx)),glow:.38});
     }
     for(const [dx,dz,w,h] of [[7.8,-6.6,7.3,4.1],[11.6,-1.0,8.4,5.4],[14.2,-7.5,12,7.4]])props.push({n:'mountain-basalt',x:x+side*dx,z:z+dz,y:-.10,w,h,angle:side*.27});
     for(const [dx,dz,w,h] of [[7.5,-.4,6.8,5.2],[12.2,-5.8,8.1,7.1]])props.push({n:'lava',x:x+side*dx,z:z+dz,y:-.081,w,h,flat:true,angle:side*.2,glow:1});
    }
   }
  }
 }
 if(forest||cavern){
  // Build additional layers exclusively in NON-walkable cells. This
  // makes a real environment beyond the visible room boundaries, without
  // intersecting a path or having the same scenery duplicated by rooms.
  const lakeCells=new Set();
  if(cavern){
   // Lakes occupy open side chambers several cells wide. Reserve their
   // surrounding ground before adding distant columns.
   for(const r of world.rooms){
    if(rand(r.x,r.z,88)<.60)continue;
    for(let dir=0;dir<4;dir++){const [dx,dz]=world.directions[dir],ux=-dz,uz=dx;
     const cells=[];for(let a=1;a<=3;a++)for(let b=-1;b<=1;b++)cells.push([r.x+dx*a+ux*b,r.z+dz*a+uz*b]);
     if(cells.some(([a,b])=>occupied.has(a+','+b)||lakeCells.has(a+','+b)))continue;
     for(const [a,b] of cells)lakeCells.add(a+','+b);
     props.push({n:'cavern-lake',x:(r.x+dx*1.94)*SIZE,z:(r.z+dz*1.94)*SIZE,y:-.096,w:12.0,h:10.2,flat:true,angle:dir*Math.PI/2,glow:1});
     break;
    }
   }
  }
  for(let i=b.minX-7;i<=b.maxX+7;i++)for(let j=b.minZ-7;j<=b.maxZ+7;j++){
   if(occupied.has(i+','+j)||lakeCells.has(i+','+j))continue;
   const d=Math.min(...world.rooms.map(r=>Math.abs(r.x-i)+Math.abs(r.z-j)));
   const p=rand(i,j,13);if(d<1||p<(cavern?.62:.34))continue;
   const px=i*SIZE+(rand(i,j,14)-.5)*.9,pz=j*SIZE+(rand(i,j,15)-.5)*.9;
   const n=forest?(p<.67?'trees':'forest-tall-trees'):(p<.81?'cave-rocks':'cavern-pillar');
   // All these cards sit within their own cell, well behind trail cards.
   props.push({n,x:px,z:pz,y:-.09,w:cavern&&n==='cavern-pillar'?2.8:3.3+p*1.15,h:forest?4.1+p*2.4:n==='cavern-pillar'?7.5+p*1.7:1.5+p*2.1,angle:(rand(i,j,16)-.5)*.86,tint:forest?[.88,.98,.92]:[.74,.82,.98]});

  }
 }
 if(mountain){
  // A fixed landmark at the north end: it grows naturally as the party
  // approaches, rather than moving around with the camera.
  const gate=world.byId.gate,vz=gate.z*SIZE-10.2, vx=gate.x*SIZE;
  // The volcano IS the rear wall of the arena, directly behind the dragon.
  distant.push({kind:'boss-wall',n:'mountain-volcano-wall',x:vx,z:vz,y:-.13,w:37,h:23.5,angle:0,tint:[.80,.76,.80]});
  distant.push({n:'mountain-smoke',x:vx+3,z:vz+.44,y:20.8,w:14,h:9,angle:0,smoke:true});
  // A real fixed scenery card, visible from the very first mountain tile.
  // It is in front of the volcano and behind the nearest gold, not a HUD image.
  const dz=gate.z*SIZE-8.8;
  props.push({kind:'lair-dragon',n:'lair-dragon',x:vx,z:dz,y:-.015,w:10.5,h:10.5*434/463,angle:0,puppet:true,dragonAlive:true,glow:.15});
  // Small, layered smoke-paper cutouts puff up from near the mouth.
  props.push({kind:'dragon-puff',n:'mountain-smoke',x:vx+.48,z:dz+.16,y:7.2,w:1.65,h:1.25,angle:0,puff:true,dragonAlive:true,tint:[.79,.79,.82]});
  for(const side of [-1,1])for(let j=-11;j<=4;j++){
   const p=rand(side,j,50);
   props.push({n:p<.45?'mountain-basalt':'volcanic-rocks',x:side*(15+p*6.2),z:j*10.6-3,y:-.11,w:6.6+p*4,h:5.5+p*5,angle:side*p*.42,tint:[.84,.81,.89]});
   props.push({n:'volcanic-rocks',x:side*(31+p*8),z:j*11.9-7,y:-.12,w:13+p*6,h:9+p*5,angle:side*.17,tint:[.68,.64,.77]});
  }
 }
 const buffers={};for(const [n,arr] of Object.entries(groups)){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);buffers[n]={b,count:arr.length/5};}
 const dynamic=gl.createBuffer();const opening=new Map();let previouslyLocked=new Set();let initial=true;
 function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);}
 function material(name,light=1,sprite=0,tint=[1,1,1],glow=0){gl.bindTexture(gl.TEXTURE_2D,mats[name]||mats['empty-sprite']);gl.uniform1f(u.cutout,(name.startsWith('activity-')||['forest-mushrooms','forest-log','woodland-plants','forest-arch','cavern-arch','forest-dense-wall','forest-tall-trees'].includes(name))?1:0);gl.uniform3fv(u.tint,tint);gl.uniform1f(u.light,light);gl.uniform1f(u.sprite,sprite);gl.uniform1f(u.glow,glow);}
 function sprite(o,cam,t){if(o.puff){const phase=((t+1.4)%6.7)/2.0;if(phase>1)return;const size=Math.sin(Math.PI*phase)*(.75+phase*.65);o={...o,x:o.x+phase*.95,y:o.y+phase*1.35,w:o.w*size,h:o.h*size};}if(o.smoke)o={...o,x:o.x+Math.sin(t*.38)*1.5,y:o.y+Math.sin(t*.32)*.6,w:o.w*(1+.045*Math.sin(t*.4))};const ang=o.angle??cam.yaw,uX=Math.cos(ang),uZ=Math.sin(ang),w=o.w/2,y=(o.y||0)+(o.float?.09*Math.sin(t*1.8+o.x+o.z):0),h=o.h*(o.torch?(1+.045*Math.sin(t*8+o.x)):1);let a,b,c,d;
 if(o.flat){const vx=-uZ*h/2,vz=uX*h/2;a=[o.x-w*uX+vx,y,o.z-w*uZ+vz];b=[o.x+w*uX+vx,y,o.z+w*uZ+vz];c=[o.x+w*uX-vx,y,o.z+w*uZ-vz];d=[o.x-w*uX-vx,y,o.z-w*uZ-vz];}
 else{a=[o.x-w*uX,y,o.z-w*uZ];b=[o.x+w*uX,y,o.z+w*uZ];c=[b[0],y+h,b[2]];d=[a[0],y+h,a[2]];}
 if(o.puppet){
  // The stick is the pivot; a puppeteer rocks the whole paper silhouette.
  const p=o.intro??0,tilt=o.reduceMotion?0:Math.sin(t*1.6)*.021+(p>0&&p<1?Math.sin(p*22)*.045*Math.sin(Math.PI*p):0);
  const rotate=q=>{const lx=(q[0]-o.x)*uX+(q[2]-o.z)*uZ,ly=q[1]-y,rx=lx*Math.cos(tilt)-ly*Math.sin(tilt),ry=lx*Math.sin(tilt)+ly*Math.cos(tilt);return [o.x+rx*uX,y+ry,o.z+rx*uZ];};[a,b,c,d]=[a,b,c,d].map(rotate);
 }
 const arr=[];for(const [q,s,j] of [[a,0,1],[b,1,1],[c,1,0],[a,0,1],[c,1,0],[d,0,0]])arr.push(...q,s,j);gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);bind(dynamic);material(o.n,o.torch?1.65:1,o.backdrop?2:o.n==='portal'?3:o.n==='key'?4:1,o.tint||[1,1,1],o.glow||0);gl.drawArrays(gl.TRIANGLES,0,6);}
 function position(s){const r=world.byId[s.room];const yaw=s.facing*Math.PI/2;return{x:r.x*SIZE-Math.sin(yaw)*1.25,z:r.z*SIZE+Math.cos(yaw)*1.25,y:1.75+(r.elevation||0),yaw};}
 const activityRatios={"castle-5":0.98,"forest-0":0.862,"cavern-1":0.758,"hazards-0":0.781,"hazards-2":0.781,"cavern-2":0.845,"castle-0":0.888,"forest-2":0.821,"hazards-3":0.772,"cavern-4":0.834,"cavern-6":0.839,"forest-6":0.936,"forest-5":0.847,"forest-1":0.857,"hazards-5":0.756,"forest-3":0.767,"hazards-1":0.79,"cavern-5":0.793,"castle-7":0.882,"castle-2":0.974,"hazards-6":0.756,"forest-7":0.787,"castle-4":0.833,"forest-4":0.822,"hazards-7":0.749,"finale-dream":1.0,"hazards-4":0.756,"cavern-3":0.85,"castle-3":1.031,"castle-6":0.831,"cavern-7":0.845,"castle-1":0.752,"cavern-0":0.807};
 function objectFor(r,s){
  const n=core.objectAt(s,r.id);if(!n)return null;
  // Place items in view of the normal approach, away from the puppet centre.
  // In the exit chamber approach from its connected room.
  const dir=world.approach(r.id),[dx,dz]=world.directions[dir],base=r.elevation||0;
  if(n==='exit'&&core.portalRoom(s))return {id:'next',n:'portal',x:r.x*SIZE+dx*1.92,z:r.z*SIZE+dz*1.92,y:base+.04,w:2.22,h:2.85,tint:world.tint,glow:1,angle:dir*Math.PI/2};
  if(n==='risk'||n==='puzzle'){const d=typeof ExploreActivities!=='undefined'?ExploreActivities.get(s,r.id):null;if(d)return {id:'activity',n:'activity-'+d.art,x:r.x*SIZE+dx*1.6,z:r.z*SIZE+dz*1.6,y:base+.03,w:Math.min(3.7,2.55*(activityRatios[d.art]||1)),h:Math.min(2.55,3.7/(activityRatios[d.art]||1)),angle:dir*Math.PI/2,glow:1};return null;}
  if(!['key','note','campfire'].includes(n))return null;
  return {id:n,n,x:r.x*SIZE+dx*1.45-dz*.95,z:r.z*SIZE+dz*1.45+dx*.95,tint:n==='key'?lockTint:undefined,y:base+(n==='key'?.68:n==='note'?.65:.08),w:n==='campfire'?1.30:1.05,h:n==='campfire'?1.35:1.08,glow:1};
 }
 function returnPortal(s){if(!core.canPortal(s)||s.room==='gate')return null;const r=world.byId[s.room],[dx,dz]=world.directions[s.facing];return {id:'return',n:'portal',x:r.x*SIZE+dx*1.10+dz*1.65,z:r.z*SIZE+dz*1.10-dx*1.65,y:(r.elevation||0)+.08,w:1.18,h:1.65,glow:1,tint:[.92,1.2,1.4]};}
 function interactives(s,cam){
  const room=world.byId[s.room],ob=objectFor(room,s),returning=returnPortal(s),m=core.moveInfo(s),out=[];
  if(ob&&ob.id!=='activity'&&(ob.id!=='next'||core.canContinue(s)))out.push(ob);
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
    const mounted=['web','corner-web','portal-banner'].includes(n);
    // Webs and banners attach to a post; candles, books, armour and
    // other tangible props sit on the path. Only ghost wisps float.
    let depth=2.57,place=offset;
    if(openAir&&!mountain){
     if(mounted){depth=2.49;place=side*(door?2.02:1.78);w=Math.min(w,1.08);y=n==='portal-banner'?.92:1.54;}
     else if(n!=='wisps'){depth=2.10;place=side*1.85;y=.045;w=Math.min(w,1.22);}
    }
    let h=w*PROP_RATIO[n];if(h>3.52-y){h=3.52-y;w=h/PROP_RATIO[n];}out.push({n,x:x+dx*depth+ux*place,z:z+dz*depth+uz*place,y,w,h,angle,mounted,float:n==='wisps',glow:n.includes('candles')||n==='wisps'?.6:0});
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
 function render(cam,s,ms,presentation={}){
  last=cam;const w=Math.max(1,Math.min(2304,Math.round(canvas.clientWidth*(devicePixelRatio||1)))),h=Math.max(1,Math.round(w*canvas.clientHeight/Math.max(1,canvas.clientWidth)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}aspect=w/h;
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniform3f(u.cam,cam.x,cam.y,cam.z);gl.uniform2f(u.rot,Math.sin(cam.yaw),Math.cos(cam.yaw));gl.uniform2f(u.scale,1.12/aspect,1.12);gl.uniform1i(u.tex,0);gl.uniform1f(u.pulse,.6+.4*Math.sin(ms/210));gl.uniform1f(u.zone,zone);gl.depthMask(true);
  if(openAir){const dx=Math.sin(cam.yaw),dz=-Math.cos(cam.yaw),ratio=forest?1.5:3,bw=Math.max(252*aspect,252*ratio),bh=bw/ratio;gl.depthMask(false);sprite({n:theme+'-vista',x:cam.x+dx*135,z:cam.z+dz*135,y:cam.y-bh*.5,w:bw,h:bh,angle:cam.yaw,backdrop:true,tint:cavern?[.65,.66,.84]:undefined},cam,ms/1000);gl.depthMask(true);}
  for(const o of distant)sprite(o,cam,ms/1000);
  const decoration=themesFor(s);for(const [key,v] of Object.entries(buffers)){const [id,name]=key.split(':');bind(v.b);material(name,name==='ceiling'?.8:1,0,id==='roof'?[.68,.71,.9]:id==='roof-dark'?[.45,.47,.72]:roomTint(territoryCache[id],name));gl.drawArrays(gl.TRIANGLES,0,v.count);}
  for(const o of doorProps){
   const locked=!s.unlocked.includes(o.lock);
   if(locked){previouslyLocked.add(o.lock);opening.delete(o.lock);sprite({...o,glow:1},cam,ms/1000);
    const [nx,nz]=[Math.sin(o.angle),-Math.cos(o.angle)];sprite({n:'key',x:o.x-nx*.025,z:o.z-nz*.025,y:o.y+1.06,w:.31,h:.53,angle:o.angle,tint:lockTint,glow:1},cam,ms/1000);
   }else if(!initial&&previouslyLocked.has(o.lock)){if(!opening.has(o.lock))opening.set(o.lock,ms);const t=Math.min(1,(ms-opening.get(o.lock))/620),a=o.angle-t*Math.PI/2,hx=o.x-Math.cos(o.angle)*o.w/2,hz=o.z-Math.sin(o.angle)*o.w/2;if(t<1)sprite({...o,angle:a,x:hx+Math.cos(a)*o.w/2,z:hz+Math.sin(a)*o.w/2},cam,ms/1000);else previouslyLocked.delete(o.lock);}
  }initial=false;
  const dragonAlive=mountain&&core.encounterAt(s,'gate')?.monster==='dragon';
  const sceneProps=props.concat(decoration).filter(o=>!o.dragonAlive||dragonAlive).map(o=>o.puppet?{...o,intro:presentation.dragonIntro||0,reduceMotion:!!presentation.reduceMotion}:o);for(const r of world.rooms){const o=objectFor(r,s);if(o){const intro=presentation.activityIntro;if(o.id==='activity'&&r.id===s.room&&intro?.risk){const t=Math.min(1,Math.max(0,intro.progress));o.y-=o.h*(1-t)**2;}sceneProps.push(o);}}
  const portal=returnPortal(s);if(portal)sceneProps.push(portal);
  sceneProps.sort((a,b)=>((b.x-cam.x)**2+(b.z-cam.z)**2)-((a.x-cam.x)**2+(a.z-cam.z)**2));for(const o of sceneProps){if((o.x-cam.x)**2+(o.z-cam.z)**2<(mountain?6500:openAir?2900:380)){const dx=o.x-cam.x,dz=o.z-cam.z,dep=dx*Math.sin(cam.yaw)-dz*Math.cos(cam.yaw),side=dx*Math.cos(cam.yaw)+dz*Math.sin(cam.yaw),radius=Math.max(o.w,o.flat?o.h:0)*.65,tan=aspect/1.12;if(dep>-radius&&Math.abs(side)<=Math.max(0,dep)*tan+radius*(1+tan))sprite(o,cam,ms/1000);}}
 }
 function destroy(){destroyed=true;for(const t of Object.values(mats))gl.deleteTexture(t);for(const b of Object.values(buffers))gl.deleteBuffer(b.b);gl.deleteBuffer(dynamic);gl.deleteProgram(program);}
 return {render,position,project,objectFor,interactives,bounds,destroy,decorations:themesFor,scenery:()=>props.concat(distant).map(p=>({...p})),size:SIZE};
}
root.ExploreRenderer={create,SIZE};
})(globalThis);
