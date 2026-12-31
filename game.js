(()=>{'use strict';
const $=id=>document.getElementById(id);
if(!window.THREE){$('activity').textContent='3D engine could not load.';return;}
const T=THREE;
const CAMPAIGN=[
['Blackwater Hollow','village','Relay fuses','North gate'],
['The Flooded Crossing','flood','Valve handles','Floodgate'],
['Ashfall Workshops','workshop','Power cells','Service gate'],
['The Chapel of Ash','church','Sacred seals','Chapel exit'],
['Whisperpine Forest','forest','Beacon modules','Forest trail'],
['The Broken Viaduct','ruins','Rail keys','Ancient arch'],
['Deepwell Mine','mine','Lift fuses','Mine lift'],
['Beneath the Ridge','tunnel','Circuit modules','Tunnel exit'],
['Greyhaven Estate','estate','Seal fragments','Estate gate'],
['The Glass Conservatory','glass','Control keys','Conservatory gate'],
['The Archive Vault','archive','Data fragments','Vault door'],
['The Isolation Ward','lab','Access cards','Containment gate'],
['Coldwater Research Yard','yard','Power modules','Security gate'],
['The Reactor Perimeter','reactor','Shutdown codes','Extraction road'],
['Last Signal','landing','Signal transmitters','Rescue landing zone']
].map(([name,theme,parts,exit])=>({name,theme,parts,exit}));
const SAVE_KEY='plass-horror-campaign-v1';let saved={};
try{saved=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')||{};}catch(e){}
try{if(!saved.chapter)saved=JSON.parse(sessionStorage.getItem(SAVE_KEY)||'{}')||{};}catch(e){}
try{const carried=new URLSearchParams(location.hash.slice(1)).get('checkpoint');if(carried){const s=JSON.parse(carried);if(Number.isInteger(s.chapter)&&s.chapter>=1&&s.chapter<=CAMPAIGN.length)saved=s;}}catch(e){}
const num=(v,d,min,max)=>Number.isFinite(v)?Math.max(min,Math.min(max,Math.floor(v))):d;
const chapter=num(saved.chapter,1,1,CAMPAIGN.length),level=CAMPAIGN[chapter-1],isFinal=chapter===CAMPAIGN.length,testMode=saved.test===true;
const magSize=chapter>=13?18:chapter>=9?16:chapter>=5?14:12,weaponDamage=chapter>=13?3:chapter>=5?2:1,weaponName=chapter>=13?'Field repeater':chapter>=9?'Patrol carbine':chapter>=5?'Upgraded sidearm':'Sidearm';
const CHAPTER_DELAY=30;let transitionTime=0,transitionDeadline=0,transitioning=false,chapterCleared=false;
function checkpoint(state){if(state.test)return;const data=JSON.stringify(state);try{localStorage.setItem(SAVE_KEY,data);}catch(e){}try{sessionStorage.setItem(SAVE_KEY,data);}catch(e){}}
function clearCampaign(){if(testMode){returnToCampaign();return;}try{localStorage.removeItem(SAVE_KEY);}catch(e){}try{sessionStorage.removeItem(SAVE_KEY);}catch(e){}const url=new URL(location.href);url.hash='';url.searchParams.delete('chapter');url.searchParams.set('build','10');location.replace(url.href);}
const scene=new T.Scene();scene.background=new T.Color(0x515d5b);scene.fog=new T.FogExp2(0x586764,.026);
const palettes=[[0x515d5b,0x586764],[0x414d50,0x60777a],[0x655a4f,0x72645a],[0x574f5a,0x655869],[0x394c43,0x526c5a],[0x686d64,0x7c8174],[0x292927,0x484239],[0x252c30,0x39474a],[0x4a4e5a,0x70758a],[0x3b5752,0x78978d],[0x3a3f47,0x56606d],[0x4a646b,0x74939d],[0x4b535a,0x68757f],[0x493c3b,0x70574e],[0x3b4658,0x63788b]];
scene.background.setHex(palettes[chapter-1][0]);scene.fog.color.setHex(palettes[chapter-1][1]);scene.fog.density=chapter===7||chapter===8?.034:.026;
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('activity').textContent='WebGL is unavailable on this device.';return;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.20;$('game').appendChild(renderer.domElement);
const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,160);
scene.add(new T.HemisphereLight(0xb4c3c2,0x48392c,1.65));
const sun=new T.DirectionalLight(0xe5c99a,2.25);sun.position.set(-25,35,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-50,right:50,top:50,bottom:-50,near:1,far:100});sun.shadow.bias=-.0007;sun.shadow.normalBias=.035;scene.add(sun);
let seed=36+(chapter-1)*9781;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const range=(a,b)=>a+(b-a)*rnd();
const mat=(c,r=.95)=>new T.MeshStandardMaterial({color:c,roughness:r});
const M={soil:mat(0x555748),road:mat(0x77746a),stone:mat(0x73786b),wood:mat(0x494638),roof:mat(0x3d4543),trim:mat(0x302e27),glass:mat(0x232c28),metal:mat(0x8b8e81),grass:mat(0x485944),trunk:mat(0x4c4236),pine:mat(0x314e46),coat:mat(0x354a4b),pants:mat(0x41423b),boots:mat(0x262924),skin:mat(0xaf917b),hair:mat(0x352d26),red:mat(0x6d5447)};
// Original tiled surface textures, built on-device without downloads.
function surface(kind){
 const n=128,data=new Uint8Array(n*n*4);
 const noise=(x,y)=>{let h=Math.imul(x+53,374761393)^Math.imul(y+31,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const grain=noise(x,y),fine=noise(x*3,y*5);let v=160+grain*60;
  if(kind==='wood'){let seam=y%26;v=(seam<2?48:145+25*Math.sin(x*.17+Math.sin(y*.36)*4)+grain*40);if(x%63<2&&y%26>1&&y%26<24)v*=.67;}
  if(kind==='stone'){let yy=y%32,xx=(x+(Math.floor(y/32)%2)*24)%48;v=(yy<2||xx<2?63:143+noise(Math.floor(x/48),Math.floor(y/32))*45+grain*38);}
  if(kind==='roof'){let yy=y%18,xx=(x+(Math.floor(y/18)%2)*12)%24;v=(yy<2||xx<1?56:123+noise(Math.floor(x/24),Math.floor(y/18))*52+grain*30);}
  if(kind==='road')v=126+grain*58+(fine>.95?47:0)-18*Math.sin(x*.13+y*.18);
  if(kind==='soil')v=103+grain*71+(fine>.94?40:0)+25*Math.sin(x*.1)*Math.cos(y*.12);
  let i=(y*n+x)*4;data[i]=Math.max(0,Math.min(255,v));data[i+1]=data[i];data[i+2]=data[i];data[i+3]=255;
 }
 const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;
}
for(const [m,k,c] of [[M.wood,'wood',0x9e9177],[M.stone,'stone',0xb9b4a1],[M.roof,'roof',0x7f796c],[M.road,'road',0xb9ac94],[M.soil,'soil',0x9a997d],[M.trunk,'wood',0x8b735b]]){m.map=surface(k);m.color.setHex(c);}
function mesh(g,m,x,y,z,parent=scene,shadow=true){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;}
const box=(w,h,d,m,x,y,z,p=scene)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p=scene,n=8)=>mesh(new T.CylinderGeometry(a,b,h,n),m,x,y,z,p);
const ball=(r,m,x,y,z,p=scene)=>mesh(new T.SphereGeometry(r,10,8),m,x,y,z,p);
const obstacles=[], houseData=[];
function block(x,z,w,d){obstacles.push({x,z,w,d});}
function blocked(x,z,r=.55){return Math.abs(x)>42||z>25||z< -64||obstacles.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);}
function move(o,dx,dz){if(!blocked(o.x+dx,o.z))o.x+=dx;if(!blocked(o.x,o.z+dz))o.z+=dz;}
function clearPath(a,b,r=.55){const d=Math.hypot(a.x-b.x,a.z-b.z),n=Math.ceil(d/.55);for(let i=1;i<n;i++){const t=i/n;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,r))return false;}return true;}
// A small navigation grid lets autoplay explore alleys and open structures.
function planRoute(a,b){
 if(clearPath(a,b))return [{x:b.x,z:b.z}];
 const W=85,H=90,ox=-42,oz=-64,idx=(x,z)=>(z-oz)*W+(x-ox);
 const sx=Math.max(-41,Math.min(41,Math.round(a.x))),sz=Math.max(-63,Math.min(24,Math.round(a.z))),gx=Math.max(-41,Math.min(41,Math.round(b.x))),gz=Math.max(-63,Math.min(24,Math.round(b.z)));
 const start=idx(sx,sz),goal=idx(gx,gz),parent=new Int32Array(W*H).fill(-1),queue=[start];parent[start]=start;
 for(let j=0;j<queue.length;j++){const k=queue[j];if(k===goal)break;let x=k%W+ox,z=Math.floor(k/W)+oz;for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let nx=x+dx,nz=z+dz;if(nx<-41||nx>41||nz<-63||nz>24||blocked(nx,nz,.72))continue;let n=idx(nx,nz);if(parent[n]!==-1)continue;parent[n]=k;queue.push(n);}}
 if(parent[goal]===-1)return [{x:b.x,z:b.z}];
 let path=[];for(let k=goal;k!==start;k=parent[k])path.push({x:k%W+ox,z:Math.floor(k/W)+oz});path.reverse();path.push({x:b.x,z:b.z});return path;
}
function waypoint(actor,a,b){if(clearPath(a,b))return b;
 if(!actor.route||actor.route.length===0||!actor.routeGoal||Math.hypot(actor.routeGoal.x-b.x,actor.routeGoal.z-b.z)>1.7){actor.route=planRoute(a,b);actor.routeGoal={x:b.x,z:b.z};}
 while(actor.route.length>1&&Math.hypot(actor.route[0].x-a.x,actor.route[0].z-a.z)<.65)actor.route.shift();
 // Skip visible intermediate nodes rather than turning at every grid cell.
 for(let i=Math.min(actor.route.length-1,8);i>0;i--)if(clearPath(a,actor.route[i])){actor.route.splice(0,i);break;}
 return actor.route[0]||b;
}
if(chapter===1){
if(chapter>=5&&chapter<=8){M.road.color.setHex(0x99927b);M.soil.color.setHex(0x6e7654);}
if(chapter>=9){M.road.color.setHex(0x9ba1a1);M.soil.color.setHex(0x767f7b);}
let ground=box(105,.32,119,M.soil,0,-.2,-18);ground.receiveShadow=true;
box(11,.035,95,M.road,0,.005,-19);for(let z of [-13,-38])box(68,.035,6,M.road,0,.01,z);
for(let i=0;i<420;i++){let x=range(-42,42),z=range(-64,25);if(Math.abs(x)<5.7||Math.abs(z+13)<3.4||Math.abs(z+38)<3.4)continue;let q=mesh(new T.DodecahedronGeometry(range(.07,.23),0),i%2?M.grass:M.stone,x,.04,z,scene,false);q.scale.y=.5;}
function cottage(x,z,w,d,h,variant){const p=new T.Group();p.position.set(x,0,z);scene.add(p);houseData.push({x,z,w,d});block(x,z,w,d);
box(w,h,d,variant?M.stone:M.wood,0,h/2,0,p);box(w+.2,.35,d+.2,M.stone,0,.22,0,p);
const roof=new T.Shape();roof.moveTo(-w/2-.45,0);roof.lineTo(0,h*.57);roof.lineTo(w/2+.45,0);roof.closePath();
let roofm=mesh(new T.ExtrudeGeometry(roof,{depth:d+.8,bevelEnabled:false}),M.roof,0,h,-d/2-.4,p);
for(let k=0;k<d;k+=.75){let a=box(w*.72,.09,.055,M.trim,-w*.26,h+h*.27,-d/2+k,p);a.rotation.z=Math.atan2(h*.57,w/2);let b=box(w*.72,.09,.055,M.trim,w*.26,h+h*.27,-d/2+k,p);b.rotation.z=-Math.atan2(h*.57,w/2);}
box(.69,1.95,.85,M.stone,w*.29,h+1.25,-d*.25,p);
const front=d/2+.035;box(1.25,2.32,.10,M.trim,0,1.16,front,p);for(let i=-.48;i<.6;i+=.24)box(.04,2.2,.035,M.wood,i,1.1,front+.07,p);
const winMat=variant?new T.MeshStandardMaterial({color:0x6f6343,emissive:0x7a4e21,emissiveIntensity:.45}):M.glass;
for(let xx of [-w*.28,w*.28]){box(1.05,1.12,.15,M.trim,xx,2.15,front,p);box(.85,.9,.17,winMat,xx,2.15,front+.025,p);box(.06,1,.21,M.wood,xx,2.15,front+.09,p);box(.9,.06,.21,M.wood,xx,2.15,front+.09,p);box(1.22,.12,.34,M.stone,xx,1.61,front+.04,p);}
for(let side of [-1,1]){box(.13,h+.03,d+.05,M.trim,side*w/2,h/2,0,p);box(.13,1.05,1.1,M.glass,side*(w/2+.02),2.2,0,p);}
if(variant)for(let yy=.55;yy<h;yy+=.55){for(let xx=-w/2+.3;xx<w/2;xx+=1.1)box(.98,.025,.026,M.trim,xx+(Math.round(yy/.55)%2)*.1,yy,front,p);}
}
if(chapter===1){[[-12,11,8,7,4,1],[12,9,8,7,4.4,0],[-13,-2,9,7,4.2,0],[13,-4,9,8,4.4,1],[-13,-24,9,10,4.5,1],[13,-25,9,9,4.1,0],[-14,-49,11,9,4.8,0],[13,-49,9,8,4.6,1],[-27,-3,9,8,4,1],[28,-24,10,9,4,0]].forEach(a=>cottage(...a));
}
function tree(x,z,s){let p=new T.Group();p.position.set(x,0,z);p.scale.setScalar(s);scene.add(p);cyl(.18,.32,3,M.trunk,0,1.5,0,p);for(let i=0;i<4;i++)cyl(0,1.65-i*.31,2.4,M.pine,0,2.5+i*.98,0,p,7);}
for(let i=0;i<100;i++){let x=range(-48,48),z=range(-71,29);if(Math.abs(x)<20&&z>-62&&z<24)continue;tree(x,z,range(.7,1.6));}
function crate(x,z){box(.95,.9,.95,M.wood,x,.45,z);for(let k of [-.34,.34]){box(1,.09,1,M.trim,x,.45+k,z);}}
for(let i=0;i<18;i++){let z=range(-57,19),x=(i%2?1:-1)*range(6.5,8);if(!blocked(x,z,.6))crate(x,z);}
const glowmat=new T.MeshStandardMaterial({color:0xf4aa48,emissive:0xffa743,emissiveIntensity:2});
for(let z of [15,-9,-31,-55])for(let x of [-5.7,5.7]){cyl(.1,.14,3.6,M.wood,x,1.8,z);box(.65,.1,.17,M.trim,x+(x<0?.19:-.19),3.4,z);box(.26,.43,.26,glowmat,x+(x<0?.45:-.45),3.15,z);let l=new T.PointLight(0xffb65c,3,9);l.position.set(x,3,z);scene.add(l);}
// Original mining-settlement details: broken carts, low walls, shuttered sheds,
 // side-lane supply shelter, and overgrown verge. Leave public paths traversable.
const iron=mat(0x424947),rust=mat(0x766452),moss=mat(0x425235),cloth=mat(0x938775);
function barrel(x,z){cyl(.38,.42,.8,M.wood,x,.4,z,scene,10);for(let y of [.13,.67])cyl(.43,.43,.08,iron,x,y,z,scene,10);}
for(let [x,z] of [[7.8,15],[-7.5,-7],[8,-16],[-7.8,-29],[8.4,-45],[6.5,-54],[-18,-13],[17,-38]])barrel(x,z);
for(let z of [22,5,-7,-19,-46])for(let x of [-6.3,6.3]){for(let k=0;k<3;k++){let pz=z+k*.85;if(!blocked(x,pz,.2))box(.15,.86,.15,M.wood,x,.43,pz);}if(!blocked(x,z+.85,.2)){let rail=box(.10,.10,2,M.wood,x,.58,z+.85);rail.rotation.x=range(-.08,.08);}}
for(let [x,z] of [[-7.1,-15],[7.3,-37]]){box(2.6,.1,1.2,M.wood,x,.18,z);box(.14,.5,1.3,M.wood,x-.96,.44,z);box(.14,.5,1.3,M.wood,x+.96,.44,z);for(let dx of [-1,1]){let wheel=mesh(new T.TorusGeometry(.47,.08,6,12),rust,x+dx*1.15,.45,z,scene);wheel.rotation.y=Math.PI/2;}}
function shelter(x,z){
 const p=new T.Group();p.position.set(x,0,z);scene.add(p);
 box(5,.07,4,M.stone,0,.03,0,p);for(let dx of [-2.35,2.35])for(let dz of [-1.8,1.8])box(.18,2.7,.18,M.wood,dx,1.35,dz,p);
 box(5,2.3,.18,M.wood,0,1.15,-1.9,p);block(x,z-1.9,5,.18);
 for(let dx of [-2.4,2.4]){box(.18,1.15,3.75,M.wood,dx,.58,0,p);block(x+dx,z,.18,3.75);}
 let rf=box(5.5,.14,4.8,M.roof,0,2.91,0,p);rf.rotation.x=.09;
 box(.9,.7,.9,M.wood,-1.4,.35,-.95,p);box(.65,.5,.65,M.wood,1.5,.25,-.85,p);
 let lantern=box(.26,.43,.26,glowmat,1.8,2.22,.4,p);const light=new T.PointLight(0xffb65c,3.5,9);light.position.set(x+1.8,2.22,z+.4);scene.add(light);
}
if(chapter===1||chapter<=4){shelter(12,-38);shelter(-12,-13);}
for(let i=0;i<230;i++){let x=range(-40,40),z=range(-57,24);if(blocked(x,z,.15)||Math.abs(x)<5.6||Math.abs(z+13)<2.6||Math.abs(z+38)<2.6)continue;let tuft=mesh(new T.ConeGeometry(range(.08,.18),range(.22,.65),3),moss,x,.16,z,scene,false);tuft.rotation.z=range(-.25,.25);}
for(let i=0;i<36;i++){let z=range(-62,24),x=(i%2?1:-1)*range(20,38);if(!blocked(x,z,1))tree(x,z,range(.75,1.3));}

}else{
// Each chapter has its own constructed location, floor plan, architecture and lighting.
// Keep the traversable ground level consistent with the navigation engine.
function environment(){
 const theme=level.theme, metal=mat(0x637073,.42), black=mat(0x1e2828), concrete=mat(0x747875), timber=mat(0x635038), brick=mat(0x70534a), pale=mat(0xbab8a2), leaf=mat(0x425b32), gold=mat(0xbb8d45,.6);
 const light=(c,int=1)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:int,roughness:.55});
 const amber=light(0xf6af55,.8), cyan=light(0x73b7bc,.8), red=light(0xc34338,1), ivory=light(0xe1dfbd,.65);
 const water=new T.MeshStandardMaterial({color:0x244851,metalness:.35,roughness:.25});
 function solid(w,h,d,m,x,z,y=h/2){box(w,h,d,m,x,y,z);block(x,z,w,d);houseData.push({x,z,w,d});}
 function slab(w,d,m,x,z,y=.035){box(w,.07,d,m,x,y,z);}
 function point(x,y,z,c,int=3){let l=new T.PointLight(c,int,16);l.position.set(x,y,z);scene.add(l);}
 function tube(x,z,r,h,m){cyl(r,r,h,m,x,h/2,z,scene,12);block(x,z,r*2,r*2);houseData.push({x,z,w:r*2,d:r*2});}
 function beam(x,y,z,w,h,d,m){box(w,h,d,m,x,y,z);}
 function panel(x,z,w,h,c){box(w,h,.1,c,x,h/2+.2,z);}
 function rock(x,z,w,h,d,m=concrete){let o=mesh(new T.DodecahedronGeometry(1,0),m,x,h*.32,z);o.scale.set(w*.54,h*.66,d*.55);o.rotation.y=range(0,6.28);if(Math.abs(x)>10){block(x,z,w*.8,d*.8);houseData.push({x,z,w:w*.8,d:d*.8});}}
 function pine(x,z,s=1){cyl(.19*s,.38*s,3.6*s,timber,x,1.8*s,z);for(let j=0;j<4;j++)cyl(0,(2.35-.43*j)*s,3.2*s,leaf,x,(3.5+j*1.3)*s,z,scene,7);if(Math.abs(x)>7&&Math.abs(z+13)>3&&Math.abs(z+38)>3){block(x,z,.75*s,.75*s);houseData.push({x,z,w:.75*s,d:.75*s});}}
 function floor(c){M.soil.color.setHex(c);box(100,.4,118,M.soil,0,-.22,-18);}
 function strip(w,z,d,m){slab(w,d,m,0,z);}
 function wallPair(x,z,d,h,m){for(let s of [-1,1])solid(.65,h,d,m,s*x,z);}
 function lamp(x,z,m=ivory){box(.18,.18,1.6,m,x,4.4,z);}
 function roof(w,z,d,h,m){box(w,.5,d,m,0,h,z);}
 function palettes(bg,fog,density,sky,ground,sunColor,energy){scene.background.setHex(bg);scene.fog.color.setHex(fog);scene.fog.density=density;const hemi=scene.children.find(o=>o.isHemisphereLight);hemi.color.setHex(sky);hemi.groundColor.setHex(ground);hemi.intensity=theme==='mine'||theme==='tunnel'?1.5:2;sun.color.setHex(sunColor);sun.intensity=energy;}
 function lanes(w=22,z=-20,d=86,m=concrete){strip(w,z,d,m);}
 function pillar(x,z,w,h,m){solid(w,h,w,m,x,z);box(w+.35,.30,w+.35,m,x,h+.12,z);}
 function arch(x,z,width,height,m){for(let s of [-1,1]){box(.65,height-1,.8,m,x+s*width/2,(height-1)/2,z);}let arch=mesh(new T.TorusGeometry(width/2,.32,8,18,Math.PI),m,x,height-1,z);arch.rotation.z=0;}
 switch(theme){
 case 'flood':{
  palettes(0x7b8e99,0x778e96,.020,0xc4d9e3,0x35464d,0xc4d9e3,1.65);floor(0x344d4b);
  slab(94,105,water,0,-18,.02);
  // Boardwalk and islands separated by submerged marsh.
  for(let z=24;z>=-63;z-=1.15){box(10.8,.13,1.10,timber,0,.12,z);for(let x of [-5.2,5.2])box(.12,.8,.15,timber,x,.52,z);}
  for(let z of [-13,-38])for(let x of [-9,9]){slab(10,5.5,timber,x,z,.14);for(let q of [-1,1])box(.16,.9,5,timber,x+q*4.7,.55,z);}
  for(let x of [-17,17,-29,29])for(let z of [12,-10,-31,-52]){box(5,.21,5,timber,x,.30,z);for(let a of [-2,2])for(let b of [-2,2])cyl(.19,.25,2.5,timber,x+a,1.25,z+b);solid(4.4,3.4,4.2,timber,x,z,2.25);box(5.2,.35,5.1,black,x,4.1,z);panel(x,z+2.2,1.3,1.2,cyan);}
  for(let i=0;i<70;i++){let x=(i%2?1:-1)*range(12,44),z=range(-62,25);for(let d=0;d<3;d++)cyl(0,.065,range(.8,1.7),leaf,x+d*.1,.45,z);}
  for(let x of [-34,34])for(let z of [2,-25,-52])rock(x,z,7,3,5);
  break;
 }
 case 'workshop':{
  palettes(0x84664b,0x9c8267,.021,0xdfc6a4,0x3b2e26,0xffbd86,2.2);floor(0x66584c);lanes(26,-20,91,concrete);
  for(let z of [13,-10,-34,-54])for(let x of [-18,18]){solid(10,5.5,8,brick,x,z);box(10.6,.35,8.6,metal,x,5.7,z);box(6,3,.1,black,x,1.6,z+4.1);for(let y=.4;y<3;y+=.35)box(5.9,.07,.15,metal,x,y,z+4.2);for(let xx of [-4,4])box(.6,3.6,.15,amber,x+xx,2,z+4.2);}
  for(let x of [-28,28]){tube(x,-30,2,14,brick);cyl(1.7,1.7,.35,black,x,14.2,-30);for(let z of [5,-15,-45])tube(x,z,2.6,5,metal);}
  for(let z of [3,-27,-51]){for(let x of [-11,11])pillar(x,z,.55,6,metal);box(23,.45,.45,metal,0,6,z);box(4,.25,.8,amber,0,5.65,z);}
  for(let x of [-6,6]){slab(.18,84,gold,x,-18);for(let z=18;z>-60;z-=4)slab(.25,1.8,black,x,z,.08);}
  break;
 }
 case 'church':{
  palettes(0x4d4848,0x62554b,.018,0xc8bb9f,0x55432e,0xffc98a,1.5);floor(0x6c645b);
  const stone=mat(0x999083), oak=mat(0x4d3429), carpet=mat(0x71343b), glass=[light(0xb94145,.55),light(0x345eac,.6),light(0xddab48,.7),light(0x4a9879,.55)];
  lanes(30,-19,91,stone);strip(4,-18,80,carpet);
  for(let x of [-14,14]){solid(.9,11,83,stone,x,-18);for(let z of [15,1,-13,-27,-41,-55]){for(let j=0;j<4;j++)box(.12,1.15,1.8,glass[j],x-Math.sign(x)*.48,5.1+j*1.15,z);box(.2,.18,2.15,oak,x-Math.sign(x)*.53,4.5,z);}}
  roof(29,-19,89,11,oak);
  for(let z of [15,1,-13,-27,-41,-55]){for(let x of [-6.8,6.8]){if(Math.abs(z+13)>1&&Math.abs(z+38)>1)pillar(x,z,.65,7,stone);}arch(0,z,13.5,8,stone);}
  for(let z of [10,5,-3,-20,-25,-31,-44])for(let x of [-10,10]){box(5,.18,.65,oak,x,.54,z);box(5,.65,.12,oak,x,.9,z-.4);for(let a of [-2,2])box(.16,.55,.75,oak,x+a,.27,z);}
  slab(17,6,stone,0,-54,.09);box(4,1,.9,stone,0,.55,-60);box(.32,5,.28,oak,0,4,-61);box(3,.32,.28,oak,0,5,-61);
  for(let z of [8,-10,-32,-49]){box(2.3,.15,2.3,oak,0,6.7,z);for(let x of [-1,1])box(.15,.65,.15,amber,x,6.95,z);if(z===-10||z===-49)point(0,5,z,0xffbd73,12);}
  break;
 }
 case 'forest':{
  palettes(0x344b3e,0x466756,.040,0xa7cbb3,0x293726,0xccdfb1,1.5);floor(0x48583b);
  const trail=mat(0x8a7b5c);for(let z=24;z>-63;z-=2){let x=1.6*Math.sin(z*.14);slab(9,2.15,trail,x,z);}
  for(let i=0;i<102;i++){let x=(i%2?1:-1)*range(8,42),z=range(-64,25);if(Math.abs(x)<14&&(Math.abs(z+13)<4||Math.abs(z+38)<4))continue;pine(x,z,range(.75,1.7));}
  for(let i=0;i<95;i++){let x=(i%2?1:-1)*range(7,39),z=range(-63,24);if(Math.abs(z+13)<2||Math.abs(z+38)<2)continue;let o=mesh(new T.DodecahedronGeometry(.65,0),leaf,x,.48,z);o.scale.set(range(1,2),.8,1.2);}
  for(let z of [9,-4,-26,-50])for(let x of [-18,18])rock(x,z,3.4,2.5,3);
  for(let x of [-12,12]){let trunk=cyl(.36,.45,5,timber,x,.47,-28);trunk.rotation.z=Math.PI/2;trunk.rotation.y=.2;}
  for(let z of [5,-25,-48]){slab(8,2.5,timber,0,z);for(let x of [-4,4])box(.12,.55,2.5,timber,x,.3,z);}
  break;
 }
 case 'ruins':{
  palettes(0x9c9e95,0xa9a99b,.016,0xd8d8c9,0x514a41,0xffe1b5,2.2);floor(0x8c806c);
  const sandstone=mat(0x9b8c73);lanes(20,-18,90,sandstone);
  for(let z of [17,4,-10,-25,-40,-55]){for(let x of [-13,13]){pillar(x,z,1.9,5+(z%3+3)%3,sandstone);box(2.9,.4,2.9,sandstone,x,.2,z);}}
  for(let z of [10,-19,-48]){for(let x of [-14,14]){solid(3.5,8,2.8,sandstone,x,z);arch(x,z,8,7,sandstone);}box(30,.7,2.8,sandstone,0,8,z);}
  for(let x of [-24,24])for(let z of [4,-19,-44]){solid(7,4,5,sandstone,x,z);for(let q=-2;q<=2;q++)box(.7,range(.5,2.2),.8,sandstone,x+q*1.2,4.5,z);}
  for(let i=0;i<30;i++)rock((i%2?1:-1)*range(17,40),range(-63,25),range(1,3),range(.7,3),2,sandstone);
  for(let x of [-5,5])slab(.25,84,black,x,-18);
  break;
 }
 case 'mine':{
  palettes(0x25211d,0x3e322c,.026,0xbfa38b,0x352724,0xe0ab79,1.2);floor(0x58493b);
  const ore=mat(0x5a5145), beamwood=mat(0x8c663e);lanes(16,-18,90,ore);
  for(let z=18;z>=-58;z-=7){for(let x of [-12,12]){rock(x,z,5,8,8,ore);box(.45,6,.5,beamwood,x*.62,3,z);}box(15.5,.55,.65,beamwood,0,6,z);roof(21,z,7.1,7,ore);}
  for(let x of [-.9,.9])slab(.17,88,metal,x,-18,.08);for(let z=21;z>=-61;z-=1.2)slab(2.6,.46,timber,0,z,.085);
  for(let z of [12,-9,-28,-48]){box(.22,.37,.22,amber,0,5.5,z);point(0,4.7,z,0xffa04b,12);}
  for(let x of [-10,10])for(let z of [9,-24,-51]){box(2.1,.8,1.5,metal,x,.65,z);for(let a of [-.7,.7])for(let b of [-.55,.55])cyl(.32,.32,.13,black,x+a,.28,z+b).rotation.z=Math.PI/2;}
  break;
 }
 case 'tunnel':{
  palettes(0x25383e,0x39545b,.026,0x9bc8cb,0x203134,0x9dd5d5,1.45);floor(0x515e5b);lanes(26,-18,92,concrete);
  strip(3,-18,88,water);for(let x of [-2,2])slab(.4,87,metal,x,-18,.08);
  wallPair(14,-18,90,7,concrete);roof(29,-18,91,7.5,concrete);
  for(let z=18;z>=-58;z-=9){arch(0,z,25,6,black);for(let x of [-11.7,11.7])box(.23,5.4,.4,metal,x,2.7,z);box(1.5,.12,.45,cyan,0,6.9,z);}
  for(let x of [-12,12]){let p=cyl(.45,.45,88,metal,x,5.8,-18);p.rotation.x=Math.PI/2;for(let z=17;z>-60;z-=8)box(.95,.95,.32,black,x,5.8,z);}
  for(let z of [11,-16,-43]){point(0,5.8,z,0x77c6cf,10);for(let x of [-9,9])box(1.3,.15,2.5,metal,x,.12,z);}
  break;
 }
 case 'estate':{
  palettes(0x77778d,0x8d8b98,.019,0xc9d4e4,0x4b4b46,0xf7d5aa,2.1);floor(0x777870);
  const marble=mat(0x9b9a89), hedge=mat(0x3a513c);lanes(30,-18,91,marble);
  for(let z=20;z>-62;z-=4)for(let x of [-10,-6,-2,2,6,10])if((Math.round((z-20)/4)+Math.floor((x+10)/4))%2===0)slab(3.9,3.9,black,x,z,.045);
  for(let x of [-19,19]){solid(6,10,84,marble,x,-18);for(let z of [16,1,-14,-29,-44,-56]){pillar(x-Math.sign(x)*4,z,1,8,marble);box(.14,4,3,amber,x-Math.sign(x)*3.1,4.5,z);}}
  for(let z of [8,-24,-48])for(let x of [-10,10]){if(Math.abs(z+38)>4){box(4,1.1,5,hedge,x,.55,z);box(4.3,.15,5.3,marble,x,.08,z);}}
  for(let x of [-25,25]){tube(x,-54,4,14,marble);cyl(0,4.6,4,black,x,16,-54,scene,12);}
  for(let z of [18,-12,-47]){for(let x of [-7,7])box(.2,3,.2,gold,x,1.5,z);for(let x of [-7,7])box(.5,.6,.5,amber,x,3.2,z);}
  break;
 }
 case 'glass':{
  palettes(0x7d9f99,0x91b5aa,.018,0xd7e8ce,0x3b5436,0xd5e8b4,2.0);floor(0x58725a);lanes(28,-18,89,pale);
  const glazing=new T.MeshStandardMaterial({color:0x8ab5a7,metalness:.2,roughness:.38,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide});
  for(let z=20;z>=-60;z-=5){for(let x of [-13,13])box(.22,5.5,.24,metal,x,2.75,z);for(let s of [-1,1]){let o=box(14.8,.18,.23,metal,s*6.5,7.8,z);o.rotation.z=-s*.32;}box(26,.14,.16,metal,0,5.5,z);}
  for(let x of [-13.1,13.1])box(.07,5.2,82,glazing,x,2.6,-19);
  for(let z of [13,-3,-28,-52])for(let x of [-10,10]){box(4.3,.5,5.5,timber,x,.25,z);box(4.1,.08,5.3,M.soil,x,.55,z);for(let j=0;j<7;j++){let u=x+range(-1.8,1.8),v=z+range(-2,2);cyl(.07,.12,1.1,leaf,u,.95,v);for(let q=0;q<3;q++){let o=ball(.65,leaf,u+Math.cos(q*2.1)*.4,1.05+q*.23,v+Math.sin(q*2.1)*.4);o.scale.set(1.1,.35,.65);}}}
  for(let x of [-6,6])slab(.17,85,metal,x,-18);
  break;
 }
 case 'archive':{
  palettes(0x4b4239,0x6a5b4b,.022,0xb8aa95,0x43352b,0xf7d4a8,1.5);floor(0x6b5543);lanes(32,-18,90,timber);
  wallPair(17,-18,89,8,brick);roof(35,-18,91,8.3,black);
  const books=[mat(0x8e4a42),mat(0x667f68),mat(0x9d8754),mat(0x556b83),mat(0x584755)];
  for(let z of [14,1,-18,-29,-49,-58])for(let x of [-12,12]){solid(3.5,4.7,1.2,timber,x,z);for(let j=0;j<5;j++){box(3.6,.12,1.3,black,x,.55+j*.85,z);for(let q=0;q<9;q++)box(.28,range(.36,.62),.22,books[q%5],x-1.5+q*.34,.82+j*.85,z+.65);}}
  for(let x of [-15,15])for(let z of [7,-12,-35,-53])pillar(x,z,.5,7,brick);
  for(let z of [15,-7,-29,-52]){box(3,.15,.7,amber,0,6.7,z);if(z===-7||z===-52)point(0,6,z,0xffbb6b,12);}
  for(let z of [10,-24,-45])for(let x of [-6.6,6.6]){box(1.6,.12,1.8,timber,x,.9,z);for(let q of [-.6,.6])box(.12,.8,.12,timber,x+q,.4,z);}
  break;
 }
 case 'lab':{
  palettes(0x8fa3a7,0xacc1c5,.014,0xe0f6f8,0x597477,0xd9f1ff,1.7);floor(0x9ca8aa);lanes(28,-18,92,pale);
  for(let z=-62;z<24;z+=3)slab(28,.045,metal,0,z,.09);for(let x=-12;x<=12;x+=3)slab(.045,86,metal,x,-18,.09);
  for(let x of [-16,16]){solid(.6,6,87,pale,x,-18);for(let z of [15,-5,-26,-47]){solid(9,3.5,5,concrete,x+Math.sign(x)*6,z);box(.13,1.2,3.6,cyan,x-Math.sign(x)*.35,2.2,z);}}
  roof(32,-18,91,6.5,pale);
  for(let z of [14,4,-16,-27,-47,-57]){for(let x of [-9,9]){box(3,.28,1.6,pale,x,.85,z);for(let q of [-1.28,1.28])box(.18,.72,.18,metal,x+q,.4,z);box(.55,.52,.13,cyan,x,1.35,z-.72);}box(6,.11,.38,ivory,0,6.1,z);}
  for(let z of [11,-18,-50])for(let x of [-12,12]){box(1.55,2.9,.7,black,x,1.45,z);for(let q=0;q<4;q++)box(.9,.16,.08,cyan,x,1+q*.4,z+.38);}
  break;
 }
 case 'yard':{
  palettes(0x89949d,0x83909a,.016,0xc9dae1,0x555c5d,0xe7d3ad,2);floor(0x767d7c);lanes(32,-18,93,concrete);
  const containers=[mat(0x914f42),mat(0x4c6e72),mat(0x9c8450),mat(0x4b5968)];
  for(let z of [13,-4,-23,-43,-57])for(let x of [-15,15]){let m=containers[(Math.abs(z)+Math.round(x)+40)%4];solid(7,3.5,10,m,x,z);for(let q=-3;q<=3;q+=.7)box(.12,3.4,.17,black,x+q,1.75,z+5.05);if((z===-4||z===-43))box(7,3.4,10,containers[2],x,5.2,z);}
  for(let x of [-28,28]){pillar(x,-36,1.2,13,metal);box(14,.7,.7,metal,x-Math.sign(x)*5,13,-36);}
  for(let z of [8,-21,-49]){slab(6,.2,gold,0,z);for(let x of [-5.5,5.5])slab(.16,7,gold,x,z);}
  break;
 }
 case 'reactor':{
  palettes(0x574752,0x75616a,.024,0xbaa8bf,0x3d343b,0xffb39b,1.7);floor(0x686064);lanes(26,-18,91,black);
  for(let z of [11,-22,-49])for(let x of [-18,18]){tube(x,z,4,9,metal);cyl(0,4.3,2.8,concrete,x,10.2,z,scene,16);for(let y of [2,5,8])cyl(4.13,4.13,.22,black,x,y,z,scene,16);box(.5,5,.45,red,x-Math.sign(x)*3.8,4,z);let p=cyl(.45,.45,9,metal,x,10.4,z);p.rotation.x=Math.PI/2;}
  for(let z of [5,-28,-54]){for(let x of [-12,12])pillar(x,z,.65,6,metal);box(25,.45,.55,metal,0,6,z);box(3,.2,.8,red,0,5.7,z);}
  for(let x of [-6,6]){slab(.3,86,gold,x,-18);for(let z=22;z>-61;z-=2.4)slab(.35,.9,black,x,z,.085);}
  for(let z of [7,-27,-52])point(0,5,z,0xf65242,11);
  break;
 }
 case 'landing':{
  palettes(0x8db3c7,0x9dbcc9,.016,0xc5e4f4,0x56727b,0xffe8bd,2.3);floor(0x55615d);
  slab(88,104,water,0,-18,.005);slab(32,92,concrete,0,-18,.065);
  for(let x of [-15,15])for(let z=22;z>-63;z-=3.5){box(.24,.4,.24,cyan,x,.22,z);box(.2,.2,3.4,metal,x,.26,z);}
  for(let z of [17,-13,-38,-55]){slab(29,5,black,0,z,.09);for(let x of [-13,13])slab(.9,4,ivory,x,z,.10);}
  for(let z=20;z>-46;z-=5)slab(.25,2.4,ivory,0,z,.1);
  // Original rescue helicopter silhouette on an adjacent platform.
  slab(17,17,concrete,24,-49,.14);let pod=ball(2.1,metal,25,2.3,-49);pod.scale.set(.85,.75,1.65);let cockpit=ball(1.4,black,25,2.4,-46.8);cockpit.scale.set(.85,.7,1);box(.55,.55,5.5,metal,25,2.65,-53.6);box(.2,2.1,.75,metal,25,3.25,-56.1);cyl(.15,.15,.8,black,25,4.2,-49);box(11,.12,.32,black,25,4.7,-49);box(.32,.12,11,black,25,4.7,-49);for(let x of [23.7,26.3])box(.2,.16,4.8,black,x,.65,-49);
  for(let x of [-31,35])for(let z of [12,-13,-38,-59])rock(x,z,9,6,9,concrete);
  break;
 }
 }
}

environment();
}
// Batch static scenery into material groups to reduce draw calls.
scene.updateMatrixWorld(true);
const batches=new Map(), staticMeshes=[];
scene.traverse(o=>{if(!o.isMesh)return;const key=o.material.uuid+':'+o.castShadow;let b=batches.get(key);if(!b){b={material:o.material,shadow:o.castShadow,p:[],n:[],uv:[]};batches.set(key,b);}let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){b.p.push(p[i]);b.n.push(n[i]);}
for(let i=0;i<p.length;i+=3){const ax=Math.abs(n[i]),ay=Math.abs(n[i+1]),az=Math.abs(n[i+2]);const sc=o.material===M.road||o.material===M.soil?.42:.58;let u,v;if(ay>ax&&ay>az){u=p[i]*sc;v=p[i+2]*sc;}else if(ax>az){u=p[i+2]*sc;v=p[i+1]*sc;}else{u=p[i]*sc;v=p[i+1]*sc;}b.uv.push(u,v);}g.dispose();staticMeshes.push(o);});
for(const o of staticMeshes){o.removeFromParent();o.geometry.dispose();}
for(const b of batches.values()){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.computeBoundingSphere();mesh(g,b.material,0,0,0,scene,b.shadow);}
// Lightweight drifting mist particles and subtle lantern flicker.
const lanterns=scene.children.filter(o=>o.isPointLight).map(o=>({o,base:o.intensity,phase:range(0,6.28)}));
const mistCount=190,mistCoords=new Float32Array(mistCount*3);
for(let i=0;i<mistCount;i++){mistCoords[i*3]=range(-36,36);mistCoords[i*3+1]=range(.2,6.1);mistCoords[i*3+2]=range(-64,26);}
const mistGeo=new T.BufferGeometry();mistGeo.setAttribute('position',new T.BufferAttribute(mistCoords,3));const mist=new T.Points(mistGeo,new T.PointsMaterial({color:0xc9d1c5,size:.065,opacity:.22,transparent:true,depthWrite:false}));mist.frustumCulled=false;scene.add(mist);
const gateM=mat(chapter===4?0x60492d:chapter===5?0x67533c:chapter===15?0x8caea9:0x435b59);
const gate=new T.Group();scene.add(gate);
if(chapter===1){for(let x of [-4.7,4.7])box(.75,4.5,.75,M.stone,x,2.25,-61);box(10,.45,.65,M.stone,0,4.4,-61);for(let x=-4;x<=4;x+=.5)box(.13,3.55,.14,gateM,x,1.82,-61,gate);box(8.5,.16,.15,gateM,0,1.1,-61,gate);box(8.5,.16,.15,gateM,0,2.8,-61,gate);}
else if(chapter===5||chapter===2||chapter===15){for(let x of [-5,5])box(.3,3.2,.3,gateM,x,1.6,-61);box(10,.28,.4,gateM,0,1.45,-61,gate);box(10,.18,.38,gateM,0,.7,-61,gate);}
else if([4,6,9].includes(chapter)){for(let x of [-4.7,4.7])box(.8,4.5,.8,M.stone,x,2.25,-61);mesh(new T.TorusGeometry(4.7,.32,8,20,Math.PI),M.stone,0,4.25,-61);for(let x of [-2.1,2.1]){box(4.1,4.1,.25,gateM,x,2.1,-61,gate);for(let y of [1,3.2])box(4.1,.14,.3,M.metal,x,y,-60.83,gate);}}
else{for(let x of [-4.6,4.6])box(.45,4.1,.75,M.metal,x,2.05,-61);box(9.5,.6,.75,M.metal,0,4.1,-61);box(8.8,3.9,.25,gateM,0,1.95,-61,gate);for(let y=.5;y<=3.5;y+=.5)box(8.6,.07,.31,M.metal,0,y,-61,gate);}
function person(enemy=false,variant=0){let root=new T.Group(), body=new T.Group();root.add(body);scene.add(root);let uniform=enemy?[M.red,mat(0x575c46),mat(0x735f55)][variant%3]:M.coat;
const skin=enemy?mat(0x9b9284):M.skin;
function ellipsoid(rx,ry,rz,m,x,y,z,parent){let q=ball(1,m,x,y,z,parent);q.scale.set(rx,ry,rz);return q;}
ellipsoid(.38,.45,.235,uniform,0,1.40,0,body);
ellipsoid(.30,.16,.215,M.pants,0,.95,0,body);
ellipsoid(.105,.13,.11,skin,0,1.88,0,body);
ellipsoid(.22,.285,.20,skin,0,2.11,-.015,body);
ellipsoid(.225,.16,.205,M.hair,0,2.25,.025,body);
ellipsoid(.07,.08,.09,skin,0,2.08,-.20,body);
for(let dx of [-.083,.083]){ellipsoid(.032,.017,.026,enemy?mat(0x674745):M.trim,dx,2.16,-.19,body);}
box(.11,.025,.018,M.trim,0,2.015,-.20,body);
for(let side of [-1,1])ellipsoid(.052,.08,.061,skin,side*.214,2.10,.013,body);
if(!enemy){box(.52,.60,.23,M.wood,0,1.40,.29,body);box(.54,.16,.26,M.trim,0,1.58,.30,body);for(let side of [-1,1]){box(.085,.62,.075,M.trim,side*.24,1.39,.22,body);box(.14,.24,.16,M.wood,side*.32,.96,.05,body);}box(.50,.10,.39,M.trim,0,1.03,0,body);box(.10,.085,.028,M.metal,0,1.03,-.21,body);box(.04,.53,.035,M.trim,0,1.47,-.22,body);}
else{box(.43,.14,.38,M.trim,0,1.02,0,body);if(variant===1){ellipsoid(.24,.07,.22,uniform,0,2.29,0,body);}if(variant===2){box(.65,.18,.37,uniform,0,1.64,0,body);}}
let arms=[],legs=[];
for(let side of [-1,1]){
 let arm=new T.Group();body.add(arm);arm.position.set(side*.39,1.65,0);
 ellipsoid(.14,.19,.146,uniform,0,-.08,0,arm);ellipsoid(.112,.23,.11,uniform,0,-.29,0,arm);ellipsoid(.10,.16,.10,uniform,0,-.44,0,arm);ellipsoid(.092,.115,.083,skin,0,-.60,0,arm);arms.push(arm);
 let leg=new T.Group();leg.position.set(side*.16,.95,0);body.add(leg);ellipsoid(.145,.36,.145,M.pants,0,-.31,0,leg);ellipsoid(.12,.23,.12,M.pants,0,-.59,0,leg);ellipsoid(.145,.16,.24,M.boots,0,-.80,-.07,leg);legs.push(leg);
}
let muzzle=null,torso=body.children[0];
if(!enemy){
  // The barrel follows the arm in the same local direction as the extended forearm.
  box(.17,.34,.19,M.trim,0,-.74,-.08,arms[1]);
  box(.15,.38,.12,M.metal,0,-.80,-.16,arms[1]);
  box(.15,.13,.22,M.trim,0,-.58,.01,arms[1]);
  muzzle=new T.Object3D();muzzle.position.set(0,-1.01,-.16);arms[1].add(muzzle);
}else{torso.material=torso.material.clone();}
return {root,body,arms,legs,phase:0,enemy,muzzle,torso,hit:0,fall:0};}
function animate(p,walking,dt,attack=false){p.phase+=dt*(walking?8:2);let sw=walking?Math.sin(p.phase)*.58:0;p.legs[0].rotation.x=sw;p.legs[1].rotation.x=-sw;const aim=attack?1.43:0;
p.arms[0].rotation.x=attack?aim:-sw*.6;p.arms[1].rotation.x=attack?aim:sw*.6-.25;
p.arms[0].rotation.z=attack&&!p.enemy?.24:0;p.arms[1].rotation.z=attack&&!p.enemy?-.08:0;
p.body.position.y=walking?Math.abs(Math.sin(p.phase))*.045:0;}
const player=person();const pos=player.root.position;pos.set(0,0,20);let facing=Math.PI, hp=num(saved.hp,100,1,100),ammo=num(saved.ammo,magSize,0,magSize),reserve=num(saved.reserve,24,0,9999),med=num(saved.med,2,0,999),kills=0,fuses=0,auto=saved.auto!==false,speed=[1,2,4].includes(saved.speed)?saved.speed:1,paused=false,ended=false,clock=0,shot=0,reload=0,dam=0,toastTime=0,fireHeld=false,firePulse=0;const keys=new Set();const autoNav={};
const foes=[];const spawn=[[-3,8],[4,-2],[-3,-11],[2,-17],[-4,-25],[4,-32],[-2,-40],[3,-45],[-3,-54]];for(let i=0;i<Math.floor((chapter-1)*.52);i++)spawn.push([i%2?4:-4,4-i*7.2]);
for(let i=0;i<spawn.length;i++){let p=person(true,i%3);p.root.position.set(spawn[i][0],0,spawn[i][1]);foes.push({...p,hp:(i%3===2?3:2)+Math.floor((chapter-1)/4),home:p.root.position.clone(),cool:0,active:true,pace:(i%3===1?2.15:1.65)+Math.min(.45,chapter*.025)});}
// Reinforcements emerge after relay components are collected.
const arrivals=[{stage:1,x:5,z:-11},{stage:1,x:-5,z:-17},{stage:2,x:-5,z:-33},{stage:2,x:5,z:-41},{stage:3,x:4,z:-53},{stage:3,x:-4,z:-57}];
let nextArrival=0;
function spawnArrivals(){while(nextArrival<arrivals.length&&arrivals[nextArrival].stage<=fuses){let a=arrivals[nextArrival++],p=person(true,a.stage%3);p.root.position.set(a.x,0,a.z);const boss=chapter>=4&&a.stage===3&&nextArrival===arrivals.length;const size=boss?1.4:1;p.root.scale.setScalar(size);foes.push({...p,hp:(a.stage===3?3:2)+Math.floor((chapter-1)/4)+(boss?4:0),home:p.root.position.clone(),cool:0,active:true,pace:1.85+chapter*.025,size});}}
const loot=[];function pickup(x,z,type){let g=new T.Group();g.position.set(x,.15,z);scene.add(g);let m=type==='fuse'?new T.MeshStandardMaterial({color:0xe6c878,emissive:0xcc8d38,emissiveIntensity:.7}):type==='med'?mat(0xb0d2a9):mat(0xa5aeb4);
if(type==='fuse'){box(.52,.34,.45,M.trim,0,.25,0,g);for(let q of [-.14,.14])cyl(.075,.075,.40,m,q,.28,0,g,8);box(.54,.07,.46,m,0,.43,0,g);}
else if(type==='med'){box(.62,.33,.45,m,0,.25,0,g);box(.35,.03,.09,mat(0x7a3937),0,.43,0,g);box(.09,.03,.31,mat(0x7a3937),0,.43,0,g);}
else{box(.62,.28,.46,M.wood,0,.22,0,g);for(let q=-.22;q<=.23;q+=.14)box(.075,.06,.35,m,q,.39,0,g);box(.64,.06,.08,M.trim,0,.33,.19,g);}let ring=mesh(new T.TorusGeometry(.65,.035,5,24),m,0,.03,0,g,false);ring.rotation.x=Math.PI/2;loot.push({g,x,z,type,got:false});}
const sign=chapter%2===0?1:-1;
if(chapter===1){pickup(-12,-12,'fuse');pickup(12,-37,'fuse');pickup(-3,-48,'fuse');pickup(3,11,'ammo');pickup(-3,-5,'med');pickup(3,-28,'ammo');pickup(2,-50,'med');pickup(17,-38,'ammo');pickup(-17,-13,'med');}
else{
 // Unique mission-marker locations follow the chapter's specific architecture.
 const fusesByChapter={
 2:[[-8,-13],[9,-38],[-3,-49]],3:[[7,4],[-8,-26],[5,-48]],4:[[-5.3,1],[9,-38],[0,-51]],
 5:[[-9,-13],[9,-38],[-3,-52]],6:[[8,-7],[-8,-32],[4,-51]],7:[[-6,8],[6,-30],[-4,-47]],
 8:[[7,-8],[-8,-35],[4,-50]],9:[[-8,-3],[7,-36],[-3,-53]],10:[[8,-12],[-7,-37],[3,-48]],
 11:[[-7,3],[8,-35],[-4,-50]],12:[[7,-12],[-7,-30],[4,-48]],13:[[-7,-7],[8,-37],[-4,-50]],
 14:[[7,3],[-8,-29],[4,-51]],15:[[-10,-13],[10,-38],[-3,-53]]
 };
 const put=(x,z,type)=>{if(!blocked(x,z,.9))return pickup(x,z,type);for(let d of [1,2,3,4])for(let [dx,dz] of [[d,0],[-d,0],[0,d],[0,-d]])if(!blocked(x+dx,z+dz,.9))return pickup(x+dx,z+dz,type);pickup(0,z,type);};
 for(const [x,z] of fusesByChapter[chapter])put(x,z,'fuse');
 const supplies=[[2,17,'ammo'],[-3,7,'med'],[3,-5,'ammo'],[-3,-22,'med'],[2,-30,'ammo'],[-2,-45,'med'],[3,-53,'ammo']];
 if(chapter>=9)supplies.push([-3,-35,'ammo'],[3,-14,'med']);
 for(let i=0;i<supplies.length;i++){let [x,z,type]=supplies[i];put(x+sign*((i+chapter)%3-1)*.9,z+((chapter+i*2)%3-1)*1.5,type);}
}
let terminalReady=chapter===1;const terminalPoint={x:3,z:-55};let terminalLight=null;
if(chapter>1){box(.9,1.45,.63,M.trim,terminalPoint.x,.73,terminalPoint.z);terminalLight=new T.MeshStandardMaterial({color:0xb74d45,emissive:0x92332a,emissiveIntensity:1.5});box(.64,.35,.08,terminalLight,terminalPoint.x,1.23,terminalPoint.z+.34);}
const tracerMat=new T.LineBasicMaterial({color:0xffd584,transparent:true,opacity:.63});let tracer=null;const exit=new T.Vector3(0,0,-59);
const flash=new T.Group();scene.add(flash);flash.visible=false;
const flashCore=mesh(new T.IcosahedronGeometry(.19,0),new T.MeshBasicMaterial({color:0xfff2b0}),0,0,0,flash,false);
const flashOuter=mesh(new T.IcosahedronGeometry(.30,0),new T.MeshBasicMaterial({color:0xff9d2d,transparent:true,opacity:.72}),0,0,0,flash,false);
flashOuter.scale.set(1,1,1.8);
const flashLight=new T.PointLight(0xffaa42,0,5);scene.add(flashLight);
const hitGeo=new T.IcosahedronGeometry(.095,0),hitMat=new T.MeshBasicMaterial({color:0xad1f23});
const hitBright=new T.MeshBasicMaterial({color:0xe04439});
const stainMat=new T.MeshBasicMaterial({color:0x68181a,transparent:true,opacity:.8,depthWrite:false});
const hitParticles=[];let muzzleTime=0,combatTime=0,lastShotHit=false;
function impact(target,lethal){
  const ep=target.root.position;
  // Stylized, non-graphic red impact particles travel outward from the torso.
  for(let i=0;i<15;i++){
    const particle=mesh(hitGeo,i%3===0?hitBright:hitMat,ep.x+range(-.16,.16),1.36+range(-.2,.2),ep.z+range(-.16,.16),scene,false);
    particle.scale.setScalar(range(.7,1.7));
    const vel=new T.Vector3(range(-1.8,1.8),range(.9,2.6),range(-1.8,1.8));
    hitParticles.push({particle,vel,life:range(.55,.95),maxLife:.95});
  }
  if(lethal){
    const stain=mesh(new T.CircleGeometry(.59,14),stainMat,ep.x,.038,ep.z,scene,false);
    stain.rotation.x=-Math.PI/2;stain.scale.set(1.25,.72,1);stain.rotation.z=range(0,Math.PI);
  }
}
function updateCombatEffects(dt){
  for(let i=hitParticles.length-1;i>=0;i--){
    const p=hitParticles[i];p.life-=dt;
    if(p.life<=0){scene.remove(p.particle);hitParticles.splice(i,1);continue;}
    p.vel.y-=5.4*dt;p.particle.position.addScaledVector(p.vel,dt);
    p.particle.position.y=Math.max(.06,p.particle.position.y);
    p.particle.scale.multiplyScalar(Math.max(.92,1-dt*.17));
  }
  combatTime=Math.max(0,combatTime-dt);
}
// Optional procedural game sound effects. No soundtrack or external recordings.
let audioCtx=null,noiseBuffer=null,soundEnabled=false,lastStep=0;
function soundKind(kind){if(!soundEnabled||!audioCtx||audioCtx.state!=='running')return;try{const t=audioCtx.currentTime;if(kind==='step'&&t-lastStep<.38)return;if(kind==='step')lastStep=t;const gain=audioCtx.createGain();gain.connect(audioCtx.destination);const length=kind==='shot'?.16:kind==='hit'?.12:kind==='step'?.09:.16;const volume=kind==='shot'?.17:kind==='hit'?.06:kind==='step'?.025:.055;gain.gain.setValueAtTime(volume,t);gain.gain.exponentialRampToValueAtTime(.001,t+length);if(kind==='pickup'){const osc=audioCtx.createOscillator();osc.type='sine';osc.frequency.setValueAtTime(430,t);osc.frequency.exponentialRampToValueAtTime(750,t+length);osc.connect(gain);osc.start(t);osc.stop(t+length);}else{const src=audioCtx.createBufferSource();src.buffer=noiseBuffer;const filt=audioCtx.createBiquadFilter();filt.type='lowpass';filt.frequency.setValueAtTime(kind==='shot'?2300:kind==='hit'?800:360,t);filt.frequency.exponentialRampToValueAtTime(150,t+length);src.connect(filt);filt.connect(gain);src.start(t);src.stop(t+length);}}catch(e){/* optional audio */}}
const soundButton=$('sound');if(soundButton)soundButton.onclick=async()=>{if(soundEnabled){soundEnabled=false;soundButton.classList.remove('active');soundButton.textContent='Sound';soundButton.setAttribute('aria-pressed','false');return;}try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audioCtx=audioCtx||new AC();await audioCtx.resume();if(!noiseBuffer){noiseBuffer=audioCtx.createBuffer(1,Math.floor(audioCtx.sampleRate*.25),audioCtx.sampleRate);const d=noiseBuffer.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}soundEnabled=true;soundButton.classList.add('active');soundButton.textContent='Sound on';soundButton.setAttribute('aria-pressed','true');}catch(e){soundButton.textContent='Sound off';}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');toastTime=1.6;}
function setAuto(v){auto=v;$('auto').classList.toggle('active',v);$('auto').textContent=v?'▶ Autoplay':'Manual';}
function nearestEnemy(){return foes.filter(e=>e.active).sort((a,b)=>dist(a.root.position,pos)-dist(b.root.position,pos))[0];}
function collect(){let p=loot.filter(l=>!l.got&&dist(l,pos)<2.15).sort((a,b)=>dist(a,pos)-dist(b,pos))[0];if(!p){
 if(!terminalReady&&fuses===3&&dist(pos,terminalPoint)<2.3){terminalReady=true;gate.visible=false;if(terminalLight){terminalLight.color.setHex(0x8ed79d);terminalLight.emissive.setHex(0x3d9b57);}notify('Access restored · '+level.exit+' unlocked');soundKind('pickup');return true;}
 return false;
 }p.got=true;p.g.visible=false;soundKind('pickup');if(p.type==='fuse'){fuses++;spawnArrivals();notify(level.parts+' · '+fuses+'/3');if(fuses===3){if(terminalReady){gate.visible=false;notify('Access restored · '+level.exit+' unlocked');}else notify('Components recovered · activate console');}}else if(p.type==='ammo'){const rounds=chapter===1?12:chapter<5?9:chapter<9?6:7;reserve+=rounds;notify('+'+rounds+' rounds');}else{med++;notify('+1 medkit');}return true;}
function doReload(){if(reload>0||ammo===magSize||reserve===0)return;reload=1.05;notify('Reloading');}
function heal(){if(med&&hp<100&&!ended){med--;hp=Math.min(100,hp+45);notify('Health restored');}}
function advance(){
 if(!chapterCleared||isFinal||transitioning)return;transitioning=true;
 const state={chapter:chapter+1,hp,ammo,reserve,med,auto,speed,...(testMode?{test:true,returnCheckpoint:saved.returnCheckpoint||{chapter:1}}:{}),totalKills:num(saved.totalKills,0,0,99999)+kills,totalLoot:num(saved.totalLoot,0,0,99999)+loot.filter(l=>l.got).length};
 checkpoint(state);
 const url=new URL(location.href);url.searchParams.set('build','10');url.searchParams.set('chapter',String(state.chapter));url.hash=new URLSearchParams({checkpoint:JSON.stringify(state)}).toString();
 location.replace(url.href);
}
function end(win){
 if(ended)return;
 ended=true;paused=true;chapterCleared=win;
 if(win&&!isFinal){
  transitionTime=CHAPTER_DELAY;transitionDeadline=last+CHAPTER_DELAY*1000;
  showModal('Chapter '+chapter+' complete','Next: '+CAMPAIGN[chapter].name+'. Your remaining health and supplies carry forward.',true);
  setTimeout(advance,CHAPTER_DELAY*1000);
 }else if(win){showModal('Campaign complete','You restored the last signal and reached extraction after 15 chapters.',true);}
 else showModal('Signal lost','The expedition was overwhelmed. Retry this chapter from its entry checkpoint.',true);
}
function fire(){if(shot>0||reload>0||ended||paused)return;if(ammo===0){doReload();return;}ammo--;soundKind('shot');shot=.50;firePulse=.16;muzzleTime=.13;combatTime=.65;let target=foes.filter(e=>e.active&&dist(e.root.position,pos)<24&&clearPath(pos,e.root.position,.12)).sort((a,b)=>dist(a.root.position,pos)-dist(b.root.position,pos)).find(e=>Math.abs(Math.atan2(Math.sin(angle(pos,e.root.position)-facing),Math.cos(angle(pos,e.root.position)-facing)))<.44);
player.root.rotation.y=facing+Math.PI;
animate(player,false,0,true);
player.root.updateMatrixWorld(true);
const origin=player.muzzle.getWorldPosition(new T.Vector3());
flash.position.copy(origin);flash.rotation.y=facing;flash.visible=true;flashLight.position.copy(origin);flashLight.intensity=5;
let dest=target?target.root.position.clone().add(new T.Vector3(0,1.3,0)):new T.Vector3(pos.x+Math.sin(facing)*18,1.55,pos.z+Math.cos(facing)*18);if(tracer){scene.remove(tracer);tracer.geometry.dispose();}tracer=new T.Line(new T.BufferGeometry().setFromPoints([origin,dest]),tracerMat);scene.add(tracer);
lastShotHit=!!target;
if(target){soundKind('hit');target.hp-=weaponDamage;target.hit=.36;target.torso.material.emissive.setHex(0xc52222);target.torso.material.emissiveIntensity=.78;
  const lethal=target.hp<=0;impact(target,lethal);
  if(lethal){target.active=false;target.fall=0;kills++;if(kills%5===0)reserve+=3;}
}}
function navigateCheckpoint(state){
 if(transitioning)return;transitioning=true;
 const url=new URL(location.href);url.searchParams.set('build','10');url.searchParams.set('chapter',String(state.chapter));url.searchParams.set('nav',String(Date.now()));url.hash=new URLSearchParams({checkpoint:JSON.stringify(state)}).toString();location.replace(url.href);
}
function entryCheckpoint(){
 const c=testMode?(saved.returnCheckpoint||{chapter:1}):saved;
 const stage=num(c.chapter,chapter,1,CAMPAIGN.length);
 return {chapter:stage,hp:num(c.hp,100,1,100),ammo:num(c.ammo,stage>=13?18:stage>=9?16:stage>=5?14:12,0,18),reserve:num(c.reserve,24,0,9999),med:num(c.med,2,0,999),auto:c.auto!==false,speed:[1,2,4].includes(c.speed)?c.speed:1,totalKills:num(c.totalKills,0,0,99999),totalLoot:num(c.totalLoot,0,0,99999)};
}
function goTest(target){
 if(!Number.isInteger(target)||target<1||target>CAMPAIGN.length)return;
 const state={chapter:target,hp:100,ammo:target>=13?18:target>=9?16:target>=5?14:12,reserve:60,med:4,auto,speed,test:true,returnCheckpoint:entryCheckpoint(),totalKills:0,totalLoot:0};
 navigateCheckpoint(state);
}
function returnToCampaign(){navigateCheckpoint(entryCheckpoint());}
function openChapterPicker(){
 if(transitioning)return;
 const wasPaused=paused,previousResult=ended;paused=true;
 $('overlay').classList.add('open');
 $('modal').innerHTML='<h2>Choose a chapter</h2><p>Test any location with fresh supplies. Your regular campaign checkpoint is preserved.</p><label class="chapter-picker-label" for="chapterselect">Chapter</label><select id="chapterselect" class="chapter-picker">'+CAMPAIGN.map((c,i)=>'<option value="'+(i+1)+'" '+(i+1===chapter?'selected':'')+'>'+String(i+1).padStart(2,'0')+' · '+c.name+'</option>').join('')+'</select><footer><button id="launchchapter" class="active">Load chapter</button>'+(testMode?'<button id="returncampaign">Return to campaign</button>':'')+'<button id="cancelchapter">Cancel</button></footer>';
 $('launchchapter').onclick=()=>goTest(Number($('chapterselect').value));
 if(testMode)$('returncampaign').onclick=returnToCampaign;
 $('cancelchapter').onclick=()=>{if(previousResult){if(chapterCleared)showModal(isFinal?'Campaign complete':'Chapter '+chapter+' complete',isFinal?'All chapters completed.':'Next: '+CAMPAIGN[chapter].name+'.',true);else showModal('Signal lost','Retry this chapter from its entry checkpoint.',true);}else{$('overlay').classList.remove('open');paused=wasPaused;}};
}
function showModal(title,body,result=false){
 $('overlay').classList.add('open');
 const next=result&&chapterCleared&&!isFinal;
 const totalKills=num(saved.totalKills,0,0,99999)+kills,totalLoot=num(saved.totalLoot,0,0,99999)+loot.filter(l=>l.got).length;
 $('modal').innerHTML='<h2>'+title+'</h2><p>'+body+'</p>'+
 (result?'<div class="slots"><div class="slot">'+level.parts+'<b>'+fuses+'/3</b></div><div class="slot">Threats cleared<b>'+(chapterCleared&&isFinal?totalKills:kills)+'</b></div><div class="slot">Items recovered<b>'+(chapterCleared&&isFinal?totalLoot:loot.filter(l=>l.got).length+'/'+loot.length)+'</b></div><div class="slot">Campaign<b>'+chapter+'/15</b></div></div><footer>'+(next?'<button id="nextchapter" class="active">Continue to Chapter '+(chapter+1)+'</button>'+('<span id="nextcount" role="status">Next chapter in '+CHAPTER_DELAY+' seconds…</span>'):'<button id="restart" class="active">'+(chapterCleared?(testMode?'Return to campaign':'New campaign'):'Retry chapter')+'</button>')+'<button id="resultchapters">Chapters</button></footer>':
 '<div class="slots"><div class="slot">'+weaponName+'<b>'+ammo+'/'+magSize+'</b></div><div class="slot">Reserve rounds<b>'+reserve+'</b></div><div class="slot">Medkits<b>'+med+'</b></div><div class="slot">'+level.parts+'<b>'+fuses+'/3</b></div></div><footer><button id="usemed">Use medkit</button><button id="closebag" class="active">Resume</button><button id="restart">Restart chapter</button><button id="newcampaign">New campaign</button></footer>');
 if(result)$('resultchapters').onclick=openChapterPicker;
 if(next){$('nextchapter').onclick=advance;}
 else if(result){$('restart').onclick=()=>chapterCleared?clearCampaign():location.reload();}
 else{$('restart').onclick=()=>location.reload();$('newcampaign').onclick=()=>{if(window.confirm('Restart the entire 15-chapter campaign?'))clearCampaign();};$('closebag').onclick=()=>{$('overlay').classList.remove('open');paused=false;};$('usemed').onclick=()=>{heal();showModal('Field inventory','Manage your supplies.');};}
}
$('auto').onclick=()=>setAuto(!auto);$('speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('speed').textContent=speed+'×';};$('pause').onclick=()=>{if(ended)return;paused=!paused;$('pause').textContent=paused?'Resume':'Pause';};$('bag').onclick=()=>{if(ended)return;paused=true;showModal('Field inventory','Manage your supplies.');};$('reload').onclick=doReload;$('heal').onclick=heal;$('interact').onclick=collect;$('fire').onpointerdown=e=>{e.preventDefault();setAuto(false);fireHeld=true;fire();$('fire').setPointerCapture(e.pointerId);};$('fire').onpointerup=$('fire').onpointercancel=()=>fireHeld=false;
const keymap={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',' ':' '};addEventListener('keydown',e=>{let k=keymap[e.key]||e.key.toLowerCase();if(['w','a','s','d',' '].includes(k)){e.preventDefault();setAuto(false);keys.add(k);}if(k==='r')doReload();if(k==='h')heal();if(k==='e')collect();});addEventListener('keyup',e=>keys.delete(keymap[e.key]||e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();fireHeld=false;});
document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);setAuto(false);keys.add(b.dataset.key);};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key);});
let drag=null;renderer.domElement.onpointerdown=e=>{setAuto(false);drag=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);};renderer.domElement.onpointermove=e=>{if(drag!==null){facing-=(e.clientX-drag)*.009;drag=e.clientX;}};renderer.domElement.onpointerup=renderer.domElement.onpointercancel=()=>drag=null;
const map=$('map'),ctx=map.getContext('2d');function radar(){const tx=x=>90+x*1.65,tz=z=>128+z*1.9;ctx.fillStyle='#18251e';ctx.fillRect(0,0,180,180);ctx.fillStyle='#39443a';if(chapter===1){ctx.fillRect(tx(-5),tz(-64),16.5,170);for(const z of [-13,-38])ctx.fillRect(tx(-34),tz(z-3),112,11);}else{ctx.fillRect(tx(-12),tz(-64),24*1.65,170);}ctx.fillStyle='#697368';for(const h of houseData)ctx.fillRect(tx(h.x-h.w/2),tz(h.z-h.d/2),h.w*1.65,h.d*1.9);for(const l of loot.filter(l=>!l.got)){ctx.fillStyle=l.type==='fuse'?'#e8c677':l.type==='ammo'?'#b3c7d3':'#acd6a5';ctx.fillRect(tx(l.x)-3,tz(l.z)-3,6,6);}if(!terminalReady&&fuses===3){ctx.fillStyle='#f9d076';ctx.fillRect(tx(terminalPoint.x)-4,tz(terminalPoint.z)-4,8,8);}ctx.fillStyle=fuses===3&&terminalReady?'#8dd7a0':'#888';ctx.fillRect(tx(0)-6,tz(-60)-2,12,4);for(const e of foes.filter(e=>e.active)){ctx.fillStyle='#ca7768';ctx.beginPath();ctx.arc(tx(e.root.position.x),tz(e.root.position.z),2.5,0,7);ctx.fill();}ctx.fillStyle='#e9f0da';ctx.beginPath();ctx.arc(tx(pos.x),tz(pos.z),4,0,7);ctx.fill();}
let last=performance.now();function update(dt){clock+=dt;updateCombatEffects(dt);shot=Math.max(0,shot-dt);if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('show');}if(firePulse>0){firePulse-=dt;if(firePulse<=0&&tracer){scene.remove(tracer);tracer.geometry.dispose();tracer=null;}}if(reload>0){reload-=dt;if(reload<=0){let n=Math.min(magSize-ammo,reserve);ammo+=n;reserve-=n;reload=0;}}
let walking=false,activity='Exploring '+level.name;if(auto){if(hp<58&&med)heal();let enemy=nearestEnemy(),distance=enemy?dist(enemy.root.position,pos):99;// Harvest every pickup, not just mission-critical fuses. Clear immediate threats first.
let l=loot.filter(l=>!l.got).sort((a,b)=>dist(a,pos)-dist(b,pos))[0];let target=l||(!terminalReady?terminalPoint:(isFinal&&enemy?enemy.root.position:exit));if(ammo===0&&reserve)doReload();if(enemy&&distance<11.5&&ammo+reserve>0&&clearPath(pos,enemy.root.position,.12)){facing=angle(pos,enemy.root.position);fire();activity='Engaging approaching hostile';if(distance<3.6){move(pos,-Math.sin(facing)*2.5*dt,-Math.cos(facing)*2.5*dt);walking=true;}}else{const wp=waypoint(autoNav,pos,target);facing=angle(pos,wp);const step=Math.min(3.8*dt,dist(pos,wp));move(pos,Math.sin(facing)*step,Math.cos(facing)*step);walking=true;activity=l?({fuse:'Searching for '+level.parts.toLowerCase(),ammo:'Collecting ammunition',med:'Collecting medkit'}[l.type]||'Collecting supplies'):!terminalReady?'Activating the access console':isFinal&&enemy?'Securing the landing zone':'All supplies recovered · heading to '+level.exit.toLowerCase();}collect();}
else{let forward=(keys.has('w')?1:0)-(keys.has('s')?1:0),side=(keys.has('d')?1:0)-(keys.has('a')?1:0);if(forward||side){let n=Math.hypot(forward,side);move(pos,(Math.sin(facing)*forward-Math.cos(facing)*side)/n*3.8*dt,(Math.cos(facing)*forward+Math.sin(facing)*side)/n*3.8*dt);walking=true;}if(fireHeld||keys.has(' '))fire();if(loot.some(l=>!l.got&&dist(l,pos)<2.15))activity='Supply nearby — press Collect';else if(!terminalReady&&fuses===3&&dist(pos,terminalPoint)<2.3)activity='Access console nearby — press Collect';}
player.root.rotation.y=facing+Math.PI;animate(player,walking,dt,combatTime>0||shot>0);if(walking)soundKind('step');
if(combatTime>0&&shot>.42)player.arms[1].rotation.x+=.19*(shot-.42)/.08;
if(combatTime>0&&!reload)activity=lastShotHit?'Firing at hostile · Hit confirmed':'Firing sidearm';
for(let e of foes){
if(!e.active){
  e.fall=Math.min(1,e.fall+dt*2.2);e.root.rotation.x=-Math.PI/2*(1-Math.pow(1-e.fall,3));
  e.body.position.y=0;e.arms[0].rotation.x=.4;e.arms[1].rotation.x=.3;
  e.torso.material.emissiveIntensity=0;continue;
}
e.hit=Math.max(0,e.hit-dt);e.torso.material.emissiveIntensity=e.hit>0?.78*(e.hit/.36):0;
let ep=e.root.position,d=dist(ep,pos);e.cool=Math.max(0,e.cool-dt);let chase=d<19;let target=chase?pos:{x:e.home.x+Math.sin(clock*.4+e.home.z)*1.2,z:e.home.z+Math.cos(clock*.35+e.home.x)*1.1};let wp=chase?waypoint(e,ep,target):target;let a=angle(ep,wp),walk=chase?d>1.4:dist(ep,target)>.3;if(walk&&e.hit<.22){let step=(chase?(e.pace||1.7):.7)*dt;move(ep,Math.sin(a)*step,Math.cos(a)*step);}e.root.rotation.y=a+Math.PI;animate(e,walk&&e.hit<.22,dt,chase&&d<2);e.body.rotation.x=e.hit>0?-.28*(e.hit/.36):0;e.body.rotation.z=e.hit>0?.14*Math.sin(e.hit*19):0;e.root.scale.lerp(new T.Vector3(e.size||1,e.size||1,e.size||1),.1);if(d<1.7&&e.cool===0&&clearPath(ep,pos,.1)){hp=Math.max(0,hp-9);e.cool=1.0;dam=.5;if(hp===0){end(false);break;}}}
loot.forEach(l=>{if(!l.got){l.g.rotation.y=clock*.7;l.g.position.y=.12+Math.sin(clock*2+l.z)*.09;}});
if(fuses===3&&terminalReady&&(!auto||loot.every(l=>l.got))&&(!isFinal||foes.every(e=>!e.active))&&dist(pos,exit)<2.8&&!ended)end(true);
dam=Math.max(0,dam-dt);$('damage').style.opacity=dam*1.3;$('hp').textContent=hp;$('healthbar').style.width=hp+'%';$('ammo').textContent=ammo;$('reserve').textContent='/ '+reserve;$('heals').textContent='Medkits: '+med;$('kills').textContent='Threats cleared: '+kills;$('activity').textContent=reload?'Reloading…':activity;const supplies=loot.filter(l=>l.type!=='fuse'),gathered=supplies.filter(l=>l.got).length;
$('objective').textContent=fuses===3?(!terminalReady?'Activate access console':auto&&gathered<supplies.length?'Gather remaining supplies':isFinal&&foes.some(e=>e.active)?'Secure the landing zone':'Reach '+level.exit):'Recover '+level.parts.toLowerCase();
$('mission').textContent=fuses===3&&terminalReady&&gathered===supplies.length?'All items recovered. Continue to exit.':level.parts+' '+fuses+'/3 · Supplies '+gathered+'/'+supplies.length;[...$('progress').children].forEach((i,k)=>i.classList.toggle('done',k<fuses));radar();
}
function frame(now){let real=Math.min((now-last)/1000,.12);last=now;if(transitionDeadline&&!transitioning){transitionTime=Math.max(0,(transitionDeadline-now)/1000);const countdown=$('nextcount');if(countdown)countdown.textContent='Next chapter in '+Math.ceil(transitionTime)+' seconds…';if(transitionTime<=0)advance();}if(!paused&&!ended){let n=Math.max(1,Math.ceil(real*speed/.04));for(let i=0;i<n;i++)if(!ended)update(real*speed/n);}
let sx=Math.sin(facing),sz=Math.cos(facing);let desired=new T.Vector3(pos.x-sx*4.65-sz*1.18,2.65,pos.z-sz*4.65+sx*1.18);if(!clearPath(pos,desired,.20)||blocked(desired.x,desired.z,.20)){for(let a=.85;a>.20;a-=.12){let near=new T.Vector3(pos.x+(desired.x-pos.x)*a,2.65,pos.z+(desired.z-pos.z)*a);if(clearPath(pos,near,.20)&&!blocked(near.x,near.z,.20)){desired=near;break;}}}camera.position.lerp(desired,1-Math.pow(.002,real));if(blocked(camera.position.x,camera.position.z,.15))camera.position.copy(desired);let look=new T.Vector3(pos.x+sx*7-sz*.55,1.7,pos.z+sz*7+sx*.55);camera.lookAt(look);
// Render-time effects remain visible even on accelerated autoplay.
muzzleTime=Math.max(0,muzzleTime-real);
if(muzzleTime>0){flash.visible=true;player.root.updateMatrixWorld(true);flash.position.copy(player.muzzle.getWorldPosition(new T.Vector3()));flashLight.position.copy(flash.position);flashLight.intensity=4*muzzleTime/.13;flash.scale.setScalar(.8+muzzleTime/.13*.55);}
else{flash.visible=false;flashLight.intensity=0;}
const targetFov=combatTime>0?48:60;
camera.fov+=(targetFov-camera.fov)*(1-Math.pow(.016,real));camera.updateProjectionMatrix();
for(let i=0;i<mistCount;i++){mistCoords[i*3]+=real*.35;if(mistCoords[i*3]>36)mistCoords[i*3]=-36;mistCoords[i*3+2]+=real*.10;if(mistCoords[i*3+2]>26)mistCoords[i*3+2]=-64;}mistGeo.attributes.position.needsUpdate=true;for(let l of lanterns)l.o.intensity=l.base*(.92+.08*Math.sin(now*.004+l.phase));
renderer.render(scene,camera);requestAnimationFrame(frame);}
$('chapterlabel').textContent=(testMode?'TEST · ':'')+'CHAPTER '+String(chapter).padStart(2,'0')+' / 15 · '+level.name.toUpperCase()+' ▾';$('chapterlabel').onclick=openChapterPicker;$('maplabel').textContent='AREA MAP';$('weaponlabel').textContent=weaponName;$('speed').textContent=speed+'×';setAuto(auto);$('hp').textContent=hp;$('ammo').textContent=ammo;$('reserve').textContent='/ '+reserve;camera.position.set(-1,3.2,26);radar();requestAnimationFrame(frame);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});window.__gameStatus=()=>({chapter,level:level.name,testMode,chapterCleared,transitioning,transitionTime,terminalReady,hp,ammo,reserve,med,kills,fuses,auto,paused,ended,loot:{collected:loot.filter(l=>l.got).length,total:loot.length,remaining:loot.filter(l=>!l.got).map(l=>l.type)},combat:{particles:hitParticles.length,fallen:foes.filter(e=>!e.active).length,muzzle:flash.visible},pos:{x:pos.x,z:pos.z}});
})();
