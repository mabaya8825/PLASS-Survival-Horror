(()=>{'use strict';
const $=id=>document.getElementById(id);
if(!window.THREE){$('activity').textContent='3D engine could not load.';return;}
const T=THREE, scene=new T.Scene();scene.background=new T.Color(0x576769);scene.fog=new T.FogExp2(0x667574,.021);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('activity').textContent='WebGL is unavailable on this device.';return;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;$('game').appendChild(renderer.domElement);
const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,160);
scene.add(new T.HemisphereLight(0xb8c9c6,0x514b35,2.1));
const sun=new T.DirectionalLight(0xe3d4a8,2.4);sun.position.set(-25,35,12);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-50,right:50,top:50,bottom:-50,near:1,far:100});sun.shadow.bias=-.0007;sun.shadow.normalBias=.035;scene.add(sun);
let seed=36;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const range=(a,b)=>a+(b-a)*rnd();
const mat=(c,r=.95)=>new T.MeshStandardMaterial({color:c,roughness:r});
const M={soil:mat(0x555748),road:mat(0x77746a),stone:mat(0x73786b),wood:mat(0x494638),roof:mat(0x3d4543),trim:mat(0x302e27),glass:mat(0x232c28),metal:mat(0x8b8e81),grass:mat(0x485944),trunk:mat(0x4c4236),pine:mat(0x314e46),coat:mat(0x354a4b),pants:mat(0x41423b),boots:mat(0x262924),skin:mat(0xaf917b),hair:mat(0x352d26),red:mat(0x6d5447)};
function mesh(g,m,x,y,z,parent=scene,shadow=true){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;}
const box=(w,h,d,m,x,y,z,p=scene)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(a,b,h,m,x,y,z,p=scene,n=8)=>mesh(new T.CylinderGeometry(a,b,h,n),m,x,y,z,p);
const ball=(r,m,x,y,z,p=scene)=>mesh(new T.SphereGeometry(r,10,8),m,x,y,z,p);
const obstacles=[], houseData=[];
function block(x,z,w,d){obstacles.push({x,z,w,d});}
function blocked(x,z,r=.55){return Math.abs(x)>42||z>25||z< -64||obstacles.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);}
function move(o,dx,dz){if(!blocked(o.x+dx,o.z))o.x+=dx;if(!blocked(o.x,o.z+dz))o.z+=dz;}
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
[[-12,11,8,7,4,1],[12,9,8,7,4.4,0],[-13,-2,9,7,4.2,0],[13,-4,9,8,4.4,1],[-13,-24,9,10,4.5,1],[13,-25,9,9,4.1,0],[-14,-49,11,9,4.8,0],[13,-49,9,8,4.6,1],[-27,-3,9,8,4,1],[28,-24,10,9,4,0]].forEach(a=>cottage(...a));
function tree(x,z,s){let p=new T.Group();p.position.set(x,0,z);p.scale.setScalar(s);scene.add(p);cyl(.18,.32,3,M.trunk,0,1.5,0,p);for(let i=0;i<4;i++)cyl(0,1.65-i*.31,2.4,M.pine,0,2.5+i*.98,0,p,7);}
for(let i=0;i<100;i++){let x=range(-48,48),z=range(-71,29);if(Math.abs(x)<20&&z>-62&&z<24)continue;tree(x,z,range(.7,1.6));}
function crate(x,z){box(.95,.9,.95,M.wood,x,.45,z);for(let k of [-.34,.34]){box(1,.09,1,M.trim,x,.45+k,z);}}
for(let i=0;i<18;i++){let z=range(-57,19),x=(i%2?1:-1)*range(6.5,8);if(!blocked(x,z,.6))crate(x,z);}
const glowmat=new T.MeshStandardMaterial({color:0xf4aa48,emissive:0xffa743,emissiveIntensity:2});
for(let z of [15,-9,-31,-55])for(let x of [-5.7,5.7]){cyl(.1,.14,3.6,M.wood,x,1.8,z);box(.65,.1,.17,M.trim,x+(x<0?.19:-.19),3.4,z);box(.26,.43,.26,glowmat,x+(x<0?.45:-.45),3.15,z);let l=new T.PointLight(0xffb65c,3,9);l.position.set(x,3,z);scene.add(l);}
// Batch static scenery into material groups to reduce draw calls.
scene.updateMatrixWorld(true);
const batches=new Map(), staticMeshes=[];
scene.traverse(o=>{if(!o.isMesh)return;const key=o.material.uuid+':'+o.castShadow;let b=batches.get(key);if(!b){b={material:o.material,shadow:o.castShadow,p:[],n:[]};batches.set(key,b);}let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){b.p.push(p[i]);b.n.push(n[i]);}g.dispose();staticMeshes.push(o);});
for(const o of staticMeshes){o.removeFromParent();o.geometry.dispose();}
for(const b of batches.values()){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.computeBoundingSphere();mesh(g,b.material,0,0,0,scene,b.shadow);}
const gateM=mat(0x435b59);for(let x of [-4.7,4.7])box(.75,4.5,.75,M.stone,x,2.25,-61);box(10,.45,.65,M.stone,0,4.4,-61);const gate=new T.Group();scene.add(gate);for(let x=-4;x<=4;x+=.5)box(.13,3.55,.14,gateM,x,1.82,-61,gate);box(8.5,.16,.15,gateM,0,1.1,-61,gate);box(8.5,.16,.15,gateM,0,2.8,-61,gate);
function person(enemy=false){let root=new T.Group(), body=new T.Group();root.add(body);scene.add(root);let uniform=enemy?M.red:M.coat;
box(.65,.8,.38,uniform,0,1.38,0,body);box(.58,.23,.38,M.pants,0,.93,0,body);ball(.245,M.skin,0,2.04,0,body);let hair=ball(.25,M.hair,0,2.12,.025,body);hair.scale.set(1,.65,1);
if(!enemy){box(.48,.63,.24,M.wood,0,1.42,.3,body);box(.08,.7,.07,M.trim,-.23,1.42,.23,body);box(.08,.7,.07,M.trim,.23,1.42,.23,body);}
let arms=[],legs=[];for(let side of [-1,1]){let arm=new T.Group();body.add(arm);arm.position.set(side*.4,1.66,0);box(.22,.56,.25,uniform,0,-.25,0,arm);ball(.115,M.skin,0,-.59,0,arm);arms.push(arm);let leg=new T.Group();leg.position.set(side*.17,.95,0);body.add(leg);box(.27,.69,.29,M.pants,0,-.36,0,leg);box(.28,.24,.47,M.boots,0,-.8,-.07,leg);legs.push(leg);}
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
const player=person();const pos=player.root.position;pos.set(0,0,20);let facing=Math.PI, hp=100,ammo=12,reserve=60,med=2,kills=0,fuses=0,auto=true,speed=1,paused=false,ended=false,clock=0,shot=0,reload=0,dam=0,toastTime=0,fireHeld=false,firePulse=0;const keys=new Set();
const foes=[];const spawn=[[-3,8],[4,-2],[-3,-11],[2,-17],[-4,-25],[4,-32],[-2,-40],[3,-45],[-3,-54]];
for(let i=0;i<spawn.length;i++){let p=person(true);p.root.position.set(spawn[i][0],0,spawn[i][1]);foes.push({...p,hp:2,home:p.root.position.clone(),cool:0,active:true});}
const loot=[];function pickup(x,z,type){let g=new T.Group();g.position.set(x,.15,z);scene.add(g);let m=type==='fuse'?new T.MeshStandardMaterial({color:0xe6c878,emissive:0xcc8d38,emissiveIntensity:1}):type==='med'?mat(0xb0d2a9):mat(0xa5aeb4);box(.6,.32,.46,m,0,.25,0,g);box(.08,.35,.47,M.trim,0,.25,0,g);let ring=mesh(new T.TorusGeometry(.65,.035,5,24),m,0,.03,0,g,false);ring.rotation.x=Math.PI/2;loot.push({g,x,z,type,got:false});}
pickup(-3,2,'fuse');pickup(3,-20,'fuse');pickup(-3,-42,'fuse');pickup(3,11,'ammo');pickup(-3,-9,'med');pickup(3,-34,'ammo');pickup(2,-50,'med');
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
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
function notify(s){$('toast').textContent=s;$('toast').classList.add('show');toastTime=1.6;}
function setAuto(v){auto=v;$('auto').classList.toggle('active',v);$('auto').textContent=v?'▶ Autoplay':'Manual';}
function nearestEnemy(){return foes.filter(e=>e.active).sort((a,b)=>dist(a.root.position,pos)-dist(b.root.position,pos))[0];}
function collect(){let p=loot.filter(l=>!l.got&&dist(l,pos)<2.15).sort((a,b)=>dist(a,pos)-dist(b,pos))[0];if(!p)return false;p.got=true;p.g.visible=false;if(p.type==='fuse'){fuses++;notify('Relay fuse recovered · '+fuses+'/3');if(fuses===3){gate.visible=false;notify('Relay restored — exit unlocked');}}else if(p.type==='ammo'){reserve+=24;notify('+24 rounds');}else{med++;notify('+1 medkit');}return true;}
function doReload(){if(reload>0||ammo===12||reserve===0)return;reload=1.05;notify('Reloading');}
function heal(){if(med&&hp<100&&!ended){med--;hp=Math.min(100,hp+45);notify('Health restored');}}
function end(win){ended=true;paused=true;showModal(win?'Extraction complete':'Signal lost',win?'All three relay fuses recovered. You escaped Blackwater Hollow.':'The village overwhelmed the expedition. Try again or watch a new autoplay run.',true);}
function fire(){if(shot>0||reload>0||ended||paused)return;if(ammo===0){doReload();return;}ammo--;shot=.50;firePulse=.16;muzzleTime=.13;combatTime=.65;let target=foes.filter(e=>e.active&&dist(e.root.position,pos)<24).sort((a,b)=>dist(a.root.position,pos)-dist(b.root.position,pos)).find(e=>Math.abs(Math.atan2(Math.sin(angle(pos,e.root.position)-facing),Math.cos(angle(pos,e.root.position)-facing)))<.44);
player.root.rotation.y=facing+Math.PI;
animate(player,false,0,true);
player.root.updateMatrixWorld(true);
const origin=player.muzzle.getWorldPosition(new T.Vector3());
flash.position.copy(origin);flash.rotation.y=facing;flash.visible=true;flashLight.position.copy(origin);flashLight.intensity=5;
let dest=target?target.root.position.clone().add(new T.Vector3(0,1.3,0)):new T.Vector3(pos.x+Math.sin(facing)*18,1.55,pos.z+Math.cos(facing)*18);if(tracer){scene.remove(tracer);tracer.geometry.dispose();}tracer=new T.Line(new T.BufferGeometry().setFromPoints([origin,dest]),tracerMat);scene.add(tracer);
lastShotHit=!!target;
if(target){target.hp--;target.hit=.36;target.torso.material.emissive.setHex(0xc52222);target.torso.material.emissiveIntensity=.78;
  const lethal=target.hp<=0;impact(target,lethal);
  if(lethal){target.active=false;target.fall=0;kills++;if(kills%3===0)reserve+=6;}
}}
function showModal(title,body,result=false){$('overlay').classList.add('open');$('modal').innerHTML='<h2>'+title+'</h2><p>'+body+'</p>'+(result?'<div class="slots"><div class="slot">Fuses<b>'+fuses+'/3</b></div><div class="slot">Threats cleared<b>'+kills+'</b></div><div class="slot">Items recovered<b>'+loot.filter(l=>l.got).length+'/'+loot.length+'</b></div></div><footer><button id="restart" class="active">New expedition</button></footer>':'<div class="slots"><div class="slot">Sidearm<b>'+ammo+'/12</b></div><div class="slot">Reserve rounds<b>'+reserve+'</b></div><div class="slot">Medkits<b>'+med+'</b></div><div class="slot">Relay fuses<b>'+fuses+'/3</b></div></div><footer><button id="usemed">Use medkit</button><button id="closebag" class="active">Resume</button><button id="restart">Restart</button></footer>');$('restart').onclick=()=>location.reload();if(!result){$('closebag').onclick=()=>{$('overlay').classList.remove('open');paused=false;};$('usemed').onclick=()=>{heal();showModal('Field inventory','Manage your supplies.');};}}
$('auto').onclick=()=>setAuto(!auto);$('speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;$('speed').textContent=speed+'×';};$('pause').onclick=()=>{if(ended)return;paused=!paused;$('pause').textContent=paused?'Resume':'Pause';};$('bag').onclick=()=>{if(ended)return;paused=true;showModal('Field inventory','Manage your supplies.');};$('reload').onclick=doReload;$('heal').onclick=heal;$('interact').onclick=collect;$('fire').onpointerdown=e=>{e.preventDefault();setAuto(false);fireHeld=true;fire();$('fire').setPointerCapture(e.pointerId);};$('fire').onpointerup=$('fire').onpointercancel=()=>fireHeld=false;
const keymap={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d',' ':' '};addEventListener('keydown',e=>{let k=keymap[e.key]||e.key.toLowerCase();if(['w','a','s','d',' '].includes(k)){e.preventDefault();setAuto(false);keys.add(k);}if(k==='r')doReload();if(k==='h')heal();if(k==='e')collect();});addEventListener('keyup',e=>keys.delete(keymap[e.key]||e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();fireHeld=false;});
document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);setAuto(false);keys.add(b.dataset.key);};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key);});
let drag=null;renderer.domElement.onpointerdown=e=>{setAuto(false);drag=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);};renderer.domElement.onpointermove=e=>{if(drag!==null){facing-=(e.clientX-drag)*.009;drag=e.clientX;}};renderer.domElement.onpointerup=renderer.domElement.onpointercancel=()=>drag=null;
const map=$('map'),ctx=map.getContext('2d');function radar(){const tx=x=>90+x*1.65,tz=z=>128+z*1.9;ctx.fillStyle='#18251e';ctx.fillRect(0,0,180,180);ctx.fillStyle='#39443a';ctx.fillRect(tx(-5),tz(-64),16.5,170);for(const z of [-13,-38])ctx.fillRect(tx(-34),tz(z-3),112,11);ctx.fillStyle='#697368';for(const h of houseData)ctx.fillRect(tx(h.x-h.w/2),tz(h.z-h.d/2),h.w*1.65,h.d*1.9);for(const l of loot.filter(l=>!l.got)){ctx.fillStyle=l.type==='fuse'?'#e8c677':l.type==='ammo'?'#b3c7d3':'#acd6a5';ctx.fillRect(tx(l.x)-3,tz(l.z)-3,6,6);}ctx.fillStyle=fuses===3?'#8dd7a0':'#888';ctx.fillRect(tx(0)-6,tz(-60)-2,12,4);for(const e of foes.filter(e=>e.active)){ctx.fillStyle='#ca7768';ctx.beginPath();ctx.arc(tx(e.root.position.x),tz(e.root.position.z),2.5,0,7);ctx.fill();}ctx.fillStyle='#e9f0da';ctx.beginPath();ctx.arc(tx(pos.x),tz(pos.z),4,0,7);ctx.fill();}
let last=performance.now();function update(dt){clock+=dt;updateCombatEffects(dt);shot=Math.max(0,shot-dt);if(toastTime>0){toastTime-=dt;if(toastTime<=0)$('toast').classList.remove('show');}if(firePulse>0){firePulse-=dt;if(firePulse<=0&&tracer){scene.remove(tracer);tracer.geometry.dispose();tracer=null;}}if(reload>0){reload-=dt;if(reload<=0){let n=Math.min(12-ammo,reserve);ammo+=n;reserve-=n;reload=0;}}
let walking=false,activity='Exploring Blackwater Hollow';if(auto){if(hp<58&&med)heal();let enemy=nearestEnemy(),distance=enemy?dist(enemy.root.position,pos):99;// Harvest every pickup, not just mission-critical fuses. Clear immediate threats first.
let l=loot.filter(l=>!l.got).sort((a,b)=>dist(a,pos)-dist(b,pos))[0];let target=l||exit;if(ammo===0&&reserve)doReload();if(enemy&&distance<15&&ammo+reserve>0){facing=angle(pos,enemy.root.position);fire();activity='Engaging approaching hostile';if(distance<3.6){move(pos,-Math.sin(facing)*2.5*dt,-Math.cos(facing)*2.5*dt);walking=true;}}else{facing=angle(pos,target);move(pos,Math.sin(facing)*3.8*dt,Math.cos(facing)*3.8*dt);walking=true;activity=l?({fuse:'Searching for relay fuse',ammo:'Collecting ammunition',med:'Collecting medkit'}[l.type]||'Collecting supplies'):'All supplies recovered · heading to extraction';}collect();}
else{let forward=(keys.has('w')?1:0)-(keys.has('s')?1:0),side=(keys.has('d')?1:0)-(keys.has('a')?1:0);if(forward||side){let n=Math.hypot(forward,side);move(pos,(Math.sin(facing)*forward-Math.cos(facing)*side)/n*3.8*dt,(Math.cos(facing)*forward+Math.sin(facing)*side)/n*3.8*dt);walking=true;}if(fireHeld||keys.has(' '))fire();if(loot.some(l=>!l.got&&dist(l,pos)<2.15))activity='Supply nearby — press Collect';}
player.root.rotation.y=facing+Math.PI;animate(player,walking,dt,combatTime>0||shot>0);
if(combatTime>0&&shot>.42)player.arms[1].rotation.x+=.19*(shot-.42)/.08;
if(combatTime>0&&!reload)activity=lastShotHit?'Firing at hostile · Hit confirmed':'Firing sidearm';
for(let e of foes){
if(!e.active){
  e.fall=Math.min(1,e.fall+dt*2.2);e.root.rotation.x=-Math.PI/2*(1-Math.pow(1-e.fall,3));
  e.body.position.y=0;e.arms[0].rotation.x=.4;e.arms[1].rotation.x=.3;
  e.torso.material.emissiveIntensity=0;continue;
}
e.hit=Math.max(0,e.hit-dt);e.torso.material.emissiveIntensity=e.hit>0?.78*(e.hit/.36):0;
let ep=e.root.position,d=dist(ep,pos);e.cool=Math.max(0,e.cool-dt);let chase=d<19;let target=chase?pos:{x:e.home.x+Math.sin(clock*.4+e.home.z)*1.2,z:e.home.z+Math.cos(clock*.35+e.home.x)*1.1};let a=angle(ep,target),walk=chase?d>1.4:dist(ep,target)>.3;if(walk&&e.hit<.22){let step=(chase?1.7:.7)*dt;move(ep,Math.sin(a)*step,Math.cos(a)*step);}e.root.rotation.y=a+Math.PI;animate(e,walk&&e.hit<.22,dt,chase&&d<2);e.body.rotation.x=e.hit>0?-.28*(e.hit/.36):0;e.body.rotation.z=e.hit>0?.14*Math.sin(e.hit*19):0;e.root.scale.lerp(new T.Vector3(1,1,1),.1);if(d<1.7&&e.cool===0){hp=Math.max(0,hp-9);e.cool=1.0;dam=.5;if(hp===0){end(false);break;}}}
loot.forEach(l=>{if(!l.got){l.g.rotation.y=clock*.7;l.g.position.y=.12+Math.sin(clock*2+l.z)*.09;}});
if(fuses===3&&(!auto||loot.every(l=>l.got))&&dist(pos,exit)<2.8&&!ended)end(true);
dam=Math.max(0,dam-dt);$('damage').style.opacity=dam*1.3;$('hp').textContent=hp;$('healthbar').style.width=hp+'%';$('ammo').textContent=ammo;$('reserve').textContent='/ '+reserve;$('heals').textContent='Medkits: '+med;$('kills').textContent='Threats cleared: '+kills;$('activity').textContent=reload?'Reloading…':activity;const supplies=loot.filter(l=>l.type!=='fuse'),gathered=supplies.filter(l=>l.got).length;
$('objective').textContent=fuses===3?(auto&&gathered<supplies.length?'Gather remaining supplies':'Reach the north gate'):'Restore the relay';
$('mission').textContent=fuses===3&&gathered===supplies.length?'All items recovered. Reach the gate.':'Fuses '+fuses+'/3 · Supplies '+gathered+'/'+supplies.length;[...$('progress').children].forEach((i,k)=>i.classList.toggle('done',k<fuses));radar();
}
function frame(now){let real=Math.min((now-last)/1000,.12);last=now;if(!paused&&!ended){let n=Math.max(1,Math.ceil(real*speed/.04));for(let i=0;i<n;i++)if(!ended)update(real*speed/n);}
let sx=Math.sin(facing),sz=Math.cos(facing);let desired=new T.Vector3(pos.x-sx*5.8-sz*1.25,3.25,pos.z-sz*5.8+sx*1.25);camera.position.lerp(desired,1-Math.pow(.002,real));let look=new T.Vector3(pos.x+sx*7-sz*.55,1.7,pos.z+sz*7+sx*.55);camera.lookAt(look);
// Render-time effects remain visible even on accelerated autoplay.
muzzleTime=Math.max(0,muzzleTime-real);
if(muzzleTime>0){flash.visible=true;player.root.updateMatrixWorld(true);flash.position.copy(player.muzzle.getWorldPosition(new T.Vector3()));flashLight.position.copy(flash.position);flashLight.intensity=4*muzzleTime/.13;flash.scale.setScalar(.8+muzzleTime/.13*.55);}
else{flash.visible=false;flashLight.intensity=0;}
const targetFov=combatTime>0?53:62;
camera.fov+=(targetFov-camera.fov)*(1-Math.pow(.016,real));camera.updateProjectionMatrix();
renderer.render(scene,camera);requestAnimationFrame(frame);}
camera.position.set(-1,3.2,26);radar();requestAnimationFrame(frame);addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});window.__gameStatus=()=>({hp,ammo,reserve,med,kills,fuses,auto,paused,ended,loot:{collected:loot.filter(l=>l.got).length,total:loot.length,remaining:loot.filter(l=>!l.got).map(l=>l.type)},combat:{particles:hitParticles.length,fallen:foes.filter(e=>!e.active).length,muzzle:flash.visible},pos:{x:pos.x,z:pos.z}});
})();
