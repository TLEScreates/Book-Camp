/* Tiny original texture-mapped scene renderer. The exact same room graph
   drives geometry, movement, map and locks. No external scripts or CDN. */
(function(root){
'use strict';
const SIZE=5.4,H=3.65,OPEN=2.7,DH=2.85;
const A='../../../assets/dragon-dungeon/explore/';
const paper='../../../assets/dragon-dungeon/paper/';
function create(canvas,core){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,premultipliedAlpha:false});
 if(!gl)return null;
 const vs=`attribute vec3 p;attribute vec2 uv;uniform vec3 cam;uniform vec2 rot;uniform vec2 scale;varying vec2 v;varying vec3 world;varying float dep;void main(){vec3 d=p-cam;float x=d.x*rot.y+d.z*rot.x;float z=d.x*rot.x-d.z*rot.y;gl_Position=vec4(x*scale.x,d.y*scale.y,1.004*z-.20,z);v=uv;world=p;dep=z;}`;
 const fs=`precision mediump float;varying vec2 v;varying vec3 world;varying float dep;uniform sampler2D tex;uniform vec3 tint;uniform float light;uniform float pulse;uniform float sprite;uniform float glow;void main(){vec4 c=texture2D(tex,v);if(c.a<0.12)discard;vec2 cell=mod(world.xz+2.7,5.4)-2.7;float lamp=0.22+0.32*exp(-0.14*dot(cell,cell));float fall=exp(-max(dep,0.0)*0.038);vec3 l1=vec3(cell.x-1.8,world.y-2.2,cell.y+2.48);vec3 l2=vec3(cell.x+1.8,world.y-2.2,cell.y-2.48);float warm=(exp(-.33*dot(l1,l1))+exp(-.33*dot(l2,l2)))*(.88+.12*pulse);vec3 shade=mix(vec3(0.34,0.31,0.43),vec3(1.16,0.97,0.76),clamp(lamp*fall*light+0.15,0.0,1.0));shade+=vec3(.69,.39,.09)*warm;vec3 result=c.rgb*tint*mix(shade,vec3(1.0),sprite*0.48);result+=vec3(.19,.16,.07)*glow*(.55+.45*pulse)*c.rgb;gl_FragColor=vec4(result,c.a);}`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const p=gl.getAttribLocation(program,'p'),uv=gl.getAttribLocation(program,'uv'),u=Object.fromEntries(['cam','rot','scale','tex','tint','light','pulse','sprite','glow'].map(n=>[n,gl.getUniformLocation(program,n)]));gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(uv);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.clearColor(.105,.075,.12,1);
 let destroyed=false;const mats={};function texture(name,url,fallback,repeat=false){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(fallback));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const img=new Image();img.onload=()=>{if(destroyed)return;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(repeat){gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}};img.src=url;mats[name]=t;}
 for(const [n,c] of Object.entries({wall:[105,93,111,255],floor:[145,112,83,255],ceiling:[67,55,76,255],wood:[125,77,45,255]}))texture(n,A+n+'.webp',c,true);
 for(const n of ['door','arch','torch','note','campfire','portal','web','key','coffin','debris','egg-sacs','corner-web'])texture(n,A+n+'.webp',[0,0,0,0]);
 
 const groups={};function quad(group,a,b,c,d,tx=1,ty=1){const v=groups[group]||(groups[group]=[]);for(const [q,s,t] of [[a,0,ty],[b,tx,ty],[c,tx,0],[a,0,ty],[c,tx,0],[d,0,0]])v.push(...q,s,t);}
 const props=[];const doorProps=[];
 for(const r of core.rooms){
  const x=r.x*SIZE,z=r.z*SIZE,h=SIZE/2;
  if(r.id==='bridge'){
   quad('floor',[x-h,0,z-h],[x+.18,0,z-h],[x+.18,0,z+h],[x-h,0,z+h],1,1.6);
   quad('floor',[x+1.8,0,z-h],[x+h,0,z-h],[x+h,0,z+h],[x+1.8,0,z+h],.5,1.6);
   quad('ceiling',[x+.18,-1.5,z-h],[x+1.8,-1.5,z-h],[x+1.8,-1.5,z+h],[x+.18,-1.5,z+h]);
   quad('wood',[x+.18,.01,z-.09],[x+1.8,.01,z-.09],[x+1.8,.01,z+.09],[x+.18,.01,z+.09],1,.12);
  }else quad('floor',[x-h,0,z-h],[x+h,0,z-h],[x+h,0,z+h],[x-h,0,z+h],1.6,1.6);
  quad('ceiling',[x-h,H,z-h],[x+h,H,z-h],[x+h,H,z+h],[x-h,H,z+h],1.4,1.4);
  for(let dir=0;dir<4;dir++){
   const [dx,dz]=core.directions[dir],xx=x+dx*h,zz=z+dz*h,ux=-dz,uz=dx,to=core.adjacent(r.id,dir),edge=to&&core.connection(r.id,to.id);
   const rect=(mat,l,rr,b,t,shift=0)=>quad(mat,[xx+ux*l-dx*shift,b,zz+uz*l-dz*shift],[xx+ux*rr-dx*shift,b,zz+uz*rr-dz*shift],[xx+ux*rr-dx*shift,t,zz+uz*rr-dz*shift],[xx+ux*l-dx*shift,t,zz+uz*l-dz*shift],(rr-l)/2.9,(t-b)/3.0);
   if(!to)rect('wall',-h,h,0,H,.008);
   else{rect('wall',-h,-OPEN/2,0,H,.014);rect('wall',OPEN/2,h,0,H,.014);rect('wall',-OPEN/2,OPEN/2,DH,H,.014);props.push({n:'arch',x:xx-dx*.04,z:zz-dz*.04,y:0,w:3.18,h:3.38,angle:Math.atan2(dx,-dz),light:1});if(edge[2]&&edge[0]===r.id)doorProps.push({n:'door',x:xx,z:zz,y:0,w:OPEN,h:DH,angle:Math.atan2(dx,-dz),lock:edge[2]});}
   if((dir===0||dir===2||!to&&dir===1)){const side=to?1.92:1.54;props.push({n:'torch',x:xx+ux*side-dx*.11,z:zz+uz*side-dz*.11,y:1.40,w:.46,h:1.16,angle:Math.atan2(dx,-dz),torch:true});}
  }
 }
 const buffers={};for(const [n,arr] of Object.entries(groups)){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);buffers[n]={b,count:arr.length/5};}
 const dynamic=gl.createBuffer();const opening=new Map();let previouslyLocked=new Set();let initial=true;
 function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,20,12);}
 function material(name,light=1,sprite=0,tint=[1,1,1],glow=0){gl.bindTexture(gl.TEXTURE_2D,mats[name]);gl.uniform3fv(u.tint,tint);gl.uniform1f(u.light,light);gl.uniform1f(u.sprite,sprite);gl.uniform1f(u.glow,glow);}
 function sprite(o,cam,t){const ang=o.angle??cam.yaw,uX=Math.cos(ang),uZ=Math.sin(ang),w=o.w/2,y=o.y||0,h=o.h*(o.torch?(1+.045*Math.sin(t*8+o.x)):1);const a=[o.x-w*uX,y,o.z-w*uZ],b=[o.x+w*uX,y,o.z+w*uZ],c=[b[0],y+h,b[2]],d=[a[0],y+h,a[2]];const arr=[];for(const [q,s,j] of [[a,0,1],[b,1,1],[c,1,0],[a,0,1],[c,1,0],[d,0,0]])arr.push(...q,s,j);gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);bind(dynamic);material(o.n,o.torch?1.65:1,1,o.tint||[1,1,1],o.glow||0);gl.drawArrays(gl.TRIANGLES,0,6);}
 function position(s){const r=core.byId[s.room];const yaw=s.facing*Math.PI/2;return{x:r.x*SIZE-Math.sin(yaw)*1.25,z:r.z*SIZE+Math.cos(yaw)*1.25,y:1.75,yaw};}
 function objectFor(r,s){
  if(s.completed.includes(r.id))return null;
  const dir=({archive:3,gate:1,hearth:3,key:0})[r.id]??0,[dx,dz]=core.directions[dir];
  if(r.object==='exit')return {id:'next',n:'portal',x:r.x*SIZE+dx*2.08,z:r.z*SIZE+dz*2.08,y:.04,w:2.22,h:2.85,tint:core.nextFloor.tint,glow:1,angle:dir*Math.PI/2};
  const n=r.object==='key'?'key':r.object==='note'?'note':r.object==='campfire'&&s.config.campfires!=='none'?'campfire':null;if(!n)return null;
  return {id:n,n,x:r.x*SIZE+dx*1.62-dz*1.20,z:r.z*SIZE+dz*1.62+dx*1.20,tint:n==='key'?[.18,.56,3.1]:undefined,y:n==='key'?.68:n==='note'?.65:.01,w:n==='campfire'?1.15:1.05,h:n==='campfire'?1.08:1.08,glow:1};
 }
 function returnPortal(s){if(!core.canPortal(s)||s.room==='gate')return null;const r=core.byId[s.room],[dx,dz]=core.directions[s.facing];return {id:'return',n:'portal',x:r.x*SIZE+dx*1.10+dz*1.65,z:r.z*SIZE+dz*1.10-dx*1.65,y:.08,w:1.18,h:1.65,glow:1,tint:[.92,1.2,1.4]};}
 function interactives(s,cam){
  const room=core.byId[s.room],ob=objectFor(room,s),returning=returnPortal(s),m=core.moveInfo(s),out=[];
  if(ob&&(ob.id!=='next'||core.canContinue(s)))out.push(ob);
  if(m.type==='locked'){const d=doorProps.find(o=>o.lock===m.lock);if(d)out.push({...d,id:'door'});}
  if(returning)out.push(returning);
  return out;
 }
 // The ambush chamber gets distinct set dressing. Broader floor overlays come later.
 function decorations(s){
  const r=core.byId.watch,x=r.x*SIZE,z=r.z*SIZE;
  if(s.encounter==='spider')return [
   {n:'corner-web',x:x+1.58,z:z-2.61,y:1.64,w:2.08,h:1.87,angle:0},
   {n:'web',x:x-1.54,z:z-2.60,y:1.72,w:1.91,h:1.68,angle:0},
   {n:'corner-web',x:x+2.60,z:z+1.42,y:1.85,w:1.9,h:1.65,angle:Math.PI/2},
   {n:'web',x:x+2.59,z:z-1.37,y:1.25,w:1.95,h:1.97,angle:Math.PI/2},
   {n:'web',x:x-1.51,z:z+2.60,y:1.72,w:1.95,h:1.65,angle:Math.PI},
   {n:'egg-sacs',x:x+1.92,z:z-1.8,y:.04,w:1.25,h:1.02,angle:0},
   {n:'egg-sacs',x:x-1.65,z:z+1.9,y:.03,w:.83,h:.8,angle:Math.PI}
  ];
  return [
   {n:'coffin',x:x+1.75,z:z-2.35,y:.02,w:1.65,h:2.1,angle:.12},
   {n:'coffin',x:x+2.35,z:z+1.6,y:.01,w:1.28,h:1.85,angle:Math.PI/2},
   {n:'debris',x:x-1.62,z:z-2.5,y:.01,w:1.85,h:1.2,angle:0},
   {n:'debris',x:x+1.53,z:z+2.14,y:.01,w:1.56,h:.88,angle:Math.PI},
   {n:'debris',x:x+2.5,z:z-1.35,y:.01,w:1.46,h:.85,angle:Math.PI/2}
  ];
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
  gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniform3f(u.cam,cam.x,cam.y,cam.z);gl.uniform2f(u.rot,Math.sin(cam.yaw),Math.cos(cam.yaw));gl.uniform2f(u.scale,1.12/aspect,1.12);gl.uniform1i(u.tex,0);gl.uniform1f(u.pulse,.6+.4*Math.sin(ms/210));gl.depthMask(true);
  for(const [name,v] of Object.entries(buffers)){bind(v.b);material(name,name==='ceiling'?.8:1,0);gl.drawArrays(gl.TRIANGLES,0,v.count);}
  for(const o of doorProps){
   const locked=!s.unlocked.includes(o.lock);
   if(locked){previouslyLocked.add(o.lock);opening.delete(o.lock);sprite({...o,glow:1},cam,ms/1000);
    const [nx,nz]=[Math.sin(o.angle),-Math.cos(o.angle)];sprite({n:'key',x:o.x-nx*.025,z:o.z-nz*.025,y:1.06,w:.31,h:.53,angle:o.angle,tint:[.16,.53,3.5],glow:1},cam,ms/1000);
   }else if(!initial&&previouslyLocked.has(o.lock)){if(!opening.has(o.lock))opening.set(o.lock,ms);const t=Math.min(1,(ms-opening.get(o.lock))/620),a=o.angle-t*Math.PI/2,hx=o.x-Math.cos(o.angle)*o.w/2,hz=o.z-Math.sin(o.angle)*o.w/2;if(t<1)sprite({...o,angle:a,x:hx+Math.cos(a)*o.w/2,z:hz+Math.sin(a)*o.w/2},cam,ms/1000);else previouslyLocked.delete(o.lock);}
  }initial=false;
  const sceneProps=props.concat(decorations(s));for(const r of core.rooms){const o=objectFor(r,s);if(o)sceneProps.push(o);}
  const portal=returnPortal(s);if(portal)sceneProps.push(portal);
  sceneProps.sort((a,b)=>((b.x-cam.x)**2+(b.z-cam.z)**2)-((a.x-cam.x)**2+(a.z-cam.z)**2));for(const o of sceneProps){if((o.x-cam.x)**2+(o.z-cam.z)**2<380)sprite(o,cam,ms/1000);}
 }
 function destroy(){destroyed=true;for(const t of Object.values(mats))gl.deleteTexture(t);for(const b of Object.values(buffers))gl.deleteBuffer(b.b);gl.deleteBuffer(dynamic);gl.deleteProgram(program);}
 return {render,position,project,objectFor,interactives,bounds,destroy,size:SIZE};
}
root.ExploreRenderer={create,SIZE};
})(globalThis);
