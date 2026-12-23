import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {initial,step,PLATFORM_DATA,RADIUS,FINISH,clamp} from "./physics.js";
const $=id=>document.getElementById(id);
let scene=new THREE.Scene();scene.background=new THREE.Color("#a7dce6");scene.fog=new THREE.Fog("#a7dce6",21,75);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});}
catch(e){$("start").textContent="此设备无法开启 WebGL";$("loading").textContent="请换一个支持 WebGL 的浏览器重试。";throw e;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.32;$("view").appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(40,1,.1,120);
const ambient=new THREE.HemisphereLight("#fff8e4","#8aabb1",2.4);scene.add(ambient);
const sun=new THREE.DirectionalLight("#ffeed8",3.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-9;sun.shadow.camera.right=9;sun.shadow.camera.top=8;sun.shadow.camera.bottom=-8;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
const fill=new THREE.DirectionalLight("#b0e9fc",.95);fill.position.set(-5,3,-7);scene.add(fill);
const m=(c,metalness=0,roughness=.8)=>new THREE.MeshStandardMaterial({color:c,metalness,roughness});
const grass=[m("#8baa5e"),m("#9ec3ae"),m("#d1bf72")],soil=[m("#b39a69"),m("#99ada2"),m("#c39164")],lightgrass=[m("#b3d689"),m("#d0e7c9"),m("#efdf9b")],bark=m("#aa795f"),leaf=m("#78a76e"),leaf2=m("#acd47a"),cream=m("#fff3ce"),stone=m("#a6bdb3"),flowerA=m("#ff9fb7"),flowerB=m("#ffe299"),water=m("#7ecbd7",0,.45),checkpointColor=m("#fc9666"),flagCloth=m("#fff0a1"),flagPole=m("#f6f4d9"),cliffSide=m("#d7bd87"),starMat=m("#f7bc51",.08,.45);
const sphereGeo=new THREE.SphereGeometry(1,14,10),cylGeo=new THREE.CylinderGeometry(1,1,1,28),boxGeo=new THREE.BoxGeometry(1,1,1);
function mesh(g,material,x,y,z,sx=1,sy=sx,sz=sx,par=scene,shadow=true){
 let o=new THREE.Mesh(g,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=shadow;o.receiveShadow=shadow;par.add(o);return o;
}
const rand=(seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;})(628);
const roundBox=(w,h,d,r)=>{
 const shape=new THREE.Shape();const x=-w/2,y=-h/2;
 shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
 const g=new THREE.ExtrudeGeometry(shape,{depth:d-2*r,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:r*.45,bevelThickness:r*.45,curveSegments:4});g.translate(0,0,-(d-2*r)/2);return g;
}
function makeTree(x,y,z,zone){
 mesh(cylGeo,bark,x,y+.62,z,.08,1.25,.08);
 mesh(sphereGeo,zone===2?flowerB:leaf,x,y+1.44,z,.48,.7,.44);
 mesh(sphereGeo,zone===2?cream:leaf2,x-.25,y+1.24,z+.16,.29,.43,.3);
 mesh(sphereGeo,zone===2?cream:leaf2,x+.26,y+1.30,z-.12,.32,.45,.35);
}
const flags=[], stars=[], deco=[];
function makeFlag(x,y,final=false){
 const root=new THREE.Group();root.position.set(x,y,0);scene.add(root);
 mesh(cylGeo,flagPole,0,.85,.8,.03,1.7,.03,root);
 mesh(sphereGeo,starMat,0,1.74,.8,.07,.07,.07,root);
 const flag=mesh(boxGeo,final?starMat:checkpointColor,.38,1.44,.8,.76,.43,.045,root);
 const mark=mesh(sphereGeo,cream,.39,1.44,.835,.12,.12,.025,root);flags.push({root,flag,mark,base:1.44});
}
function makeFlower(x,y,z,zone){
 mesh(cylGeo,leaf,x,y+.12,z,.017,.24,.017,scene,false);
 for(let i=0;i<5;i++){let a=i*Math.PI*2/5;mesh(sphereGeo,i%2?flowerA:flowerB,x+Math.cos(a)*.075,y+.265+Math.sin(a)*.05,z,.058,.058,.045,scene,false);}
 mesh(sphereGeo,cream,x,y+.265,z+.035,.045,.045,.04,scene,false);
}
const depth=3.4;
let count=0;
for(const [a,b,top,zone] of PLATFORM_DATA){
 const width=b-a,c=(a+b)/2;
 const base=mesh(roundBox(width,1.26,depth,.18),soil[zone],c,top-.73,0);
 const lip=mesh(roundBox(width,.17,depth+.07,.08),grass[zone],c,top-.075,0);
 for(let j=0;j<Math.round(width*1.5);j++){
    let x=a+.34+rand()*(width-.68),z=(rand()-.5)*2.4;
    mesh(sphereGeo,lightgrass[zone],x,top+.01,z,.15+rand()*.2,.018,.1+rand()*.12,scene,false);
 }
 for(let j=0;j<Math.floor(width*.65);j++){
    let x=a+.4+rand()*(width-.8),z=-.92-rand()*.42;
    if(j===0&&width>4)makeTree(x,top,z,zone);else if(j%2===0)makeFlower(x,top,z,zone);else mesh(sphereGeo,stone,x,top+.13,z,.20,.17,.17);
 }
 // Floating soil underside stones, stylized garden island.
 for(let j=0;j<Math.ceil(width);j++){
    let o=mesh(sphereGeo,soil[zone],a+.3+j*(width-.6)/Math.max(1,Math.ceil(width)-1),top-1.28-rand()*.16,(rand()-.5)*1.45,.36+rand()*.24,.39+rand()*.22,.55);
    o.rotation.z=(rand()-.5)*.8;
 }
 if(count===3||count===6||count===8)makeFlag(count===8?FINISH:a+1.6,top,count===8);
 if(count>0&&count<8){
    const coin=mesh(new THREE.TorusGeometry(.17,.055,8,16),starMat,c,top+.93,-.65);
    stars.push({mesh:coin,x:c,y:top+.93,got:false});
 }
 count++;
}
// Soft rounded low-poly clouds and distant islands, no background image.
const cloudMat=m("#f4fbf8");
for(let i=0;i<21;i++){
 let x=-12+i*5.3,z=-11-rand()*11,y=4+rand()*7,scale=.8+rand()*1.2;
 const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
 for(let j=0;j<3;j++)mesh(sphereGeo,cloudMat,(j-1)*scale*.72,Math.sin(j*1.3)*.19*scale,0,scale*.77,scale*.42,scale*.4,g,false);
 deco.push({o:g,x,phase:i});
 if(i%2===0){
  let sz=1.8+rand()*2.5,zz=-12-rand()*7,yy=-3-rand()*3;
  mesh(sphereGeo,soil[1],x,yy,zz,sz,1.5,1.7,scene,false);mesh(sphereGeo,grass[1],x,yy+.4,zz,sz*1.02,.5,1.74,scene,false);
 }
}
const ocean=mesh(new THREE.PlaneGeometry(220,130),water,30,-7,0,1,1,1,scene,false);ocean.rotation.x=-Math.PI/2;
const avatar=new THREE.Group();scene.add(avatar);
let rig=null,body=null,wheel=null, head=null,legs=[],arms=[],tail=null,loaded=false,started=false,paused=false;
const loader=new GLTFLoader();
loader.load('./cheese_mouse.glb',g=>{
 rig=g.scene;avatar.add(rig);
 rig.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 body=rig.getObjectByName("Body");wheel=rig.getObjectByName("Wheel");head=rig.getObjectByName("Head");tail=rig.getObjectByName("Tail");
 legs=[rig.getObjectByName("LegNear"),rig.getObjectByName("LegFar")];arms=[rig.getObjectByName("ArmNear"),rig.getObjectByName("ArmFar")];
 if(!body||!wheel||!legs.every(Boolean)||!arms.every(Boolean))throw new Error("Character model is incomplete");
 loaded=true;$("start").disabled=false;$("start").textContent="开始冒险";
 $("loading").textContent="含键盘、触屏及标准游戏手柄";
 window.__CHEESE_READY__=true;
},undefined,e=>{$("start").textContent="3D 模型加载失败";$("loading").textContent="请刷新页面再试。";console.error(e);});
let input={left:false,right:false,jump:false,boost:false};
const keys=new Set(),touches=new Map();
const keymap={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',' ':'jump',ArrowUp:'jump',w:'jump',W:'jump',Shift:'boost'};
let muted=false,audio=null;
function beep(kind){if(muted||!started)return;try{
 audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==="suspended")audio.resume();
 const osc=audio.createOscillator(),gain=audio.createGain();osc.connect(gain);gain.connect(audio.destination);let t=audio.currentTime;
 osc.type="sine";osc.frequency.setValueAtTime(kind==="jump"?340:kind==="star"?600:kind==="win"?520:180,t);osc.frequency.exponentialRampToValueAtTime(kind==="jump"?620:kind==="star"?1050:kind==="win"?950:90,t+.18);gain.gain.setValueAtTime(.045,t);gain.gain.exponentialRampToValueAtTime(.001,t+.25);osc.start(t);osc.stop(t+.25);
 }catch(_){} }
document.addEventListener('keydown',e=>{
 if(keymap[e.key]){e.preventDefault();keys.add(e.key);}
 if(e.key==="Enter"&&loaded&&!started)start();
 if(e.key.toLowerCase()==="r"&&loaded)reset();
});
document.addEventListener('keyup',e=>{if(keymap[e.key]){keys.delete(e.key);e.preventDefault();}});
window.addEventListener('blur',()=>{keys.clear();touches.clear();});
for(const el of document.querySelectorAll('[data-control]')){
 el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);touches.set(e.pointerId,el.dataset.control);});
 const release=e=>{touches.delete(e.pointerId)};
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,release);
}
function currentInput(){
 const q={left:false,right:false,jump:false,boost:false};
 for(const k of keys)if(keymap[k])q[keymap[k]]=true;
 for(const v of touches.values())q[v]=true;
 const pad=typeof navigator.getGamepads==='function'?Array.from(navigator.getGamepads()).find(Boolean):null;
 if(pad){let ax=pad.axes[0]||0;q.left||=ax<-.22||!!pad.buttons[14]?.pressed;q.right||=ax>.22||!!pad.buttons[15]?.pressed;q.jump||=!!pad.buttons[0]?.pressed;q.boost||=(pad.buttons[7]?.value||0)>.25||!!pad.buttons[2]?.pressed;
    if(!started&&loaded&&pad.buttons[9]?.pressed)start();
 }
 for(const e of document.querySelectorAll('[data-control]'))e.classList.toggle("held",q[e.dataset.control]);
 return q;
}
let state=initial(),lastDeaths=0,lastCheckpoint=0,prevGrounded=true,previousLastJump=0,toastTime=0,collected=0;
let camX=0,camY=0,poseCharge=0,tilt=0,look=1;
function notify(msg){$("toast").textContent=msg;$("toast").classList.add('show');toastTime=2.8;}
function start(){if(!loaded)return;started=true;paused=false;$("overlay").classList.add("hide");notify("按左往右！抱紧奶酪，蓄力跃过第一个缺口。");try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch(_){};}
function reset(){if(!loaded)return;state=initial();lastDeaths=0;lastCheckpoint=0;previousLastJump=0;poseCharge=0;collected=0;for(const c of stars){c.got=false;c.mesh.visible=true;}keys.clear();touches.clear();$("start").textContent="开始冒险";$("start").onclick=null;started=true;paused=false;$("overlay").classList.add("hide");notify("回到出发点。");}
$("start").addEventListener("click",()=>{if(state.won)reset();else start();});
$("restart").onclick=reset;
$("sound").onclick=()=>{muted=!muted;$("sound").textContent=muted?"♪̸":"♫";$("sound").setAttribute("aria-pressed",String(muted));notify(muted?"音效已关闭":"音效已开启");};
let viewW=0,viewH=0;
function resize(){viewW=window.innerWidth;viewH=window.innerHeight;renderer.setSize(viewW,viewH);camera.aspect=viewW/viewH;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
let last=performance.now(),acc=0,tick=0;
function win(){beep("win");paused=true;const intro=$("overlay").querySelector(".intro");
 intro.querySelector(".tag").textContent="成功到达终点！";
 intro.querySelector(".hero-emoji").textContent="🏁";
 intro.querySelector("h1").textContent="通关啦，小鼠！";
 intro.querySelector("p").textContent="你抱紧了奶酪，征服了全部空中小岛。";
 intro.querySelector(".features").innerHTML='<div><b>'+Math.round(state.time)+' 秒</b><small>通关时间</small></div><div><b>'+state.deaths+' 次</b><small>掉落重生</small></div><div><b>'+collected+' / '+stars.length+'</b><small>收集金环</small></div>';
 $("start").textContent="再玩一次";$("loading").textContent="可以尝试更快通关，或收集全部金环。";$("overlay").classList.remove("hide");
}
function frame(t){
 requestAnimationFrame(frame);const dt=Math.min((t-last)/1000,.065);last=t;tick+=dt;
 if(started&&!paused&&loaded){
  input=currentInput();acc+=dt;
  while(acc>=1/120){step(state,input,1/120);acc-=1/120;}
  if(state.lastJump!==previousLastJump){beep("jump");previousLastJump=state.lastJump;}
  if(state.deaths!==lastDeaths){lastDeaths=state.deaths;beep("fall");notify("别急，已回到最近的旗帜。");}
  if(state.checkpoint!==lastCheckpoint){lastCheckpoint=state.checkpoint;notify("存档点已解锁！");beep("star");}
  for(const c of stars){
    if(!c.got&&Math.abs(c.x-state.x)<.48&&Math.abs(c.y-state.y)<1.15){c.got=true;c.mesh.visible=false;collected++;beep("star");}
  }
  if(state.won)win();
 }else{currentInput();}
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)$("toast").classList.remove("show");}
 const c=state.charge;
 $("charge-fill").style.width=(c*100).toFixed(1)+"%";$("charge-number").textContent=Math.round(c*100)+"%";$("charge-fill").parentElement.parentElement.classList.toggle("charged",c>.85);
 $("boost-text").textContent=state.charging?(c>.95?"满蓄力！松开跳跃键":"抱紧奶酪中…松开起跳"):(input.boost?"奶酪轮加速中！":"松开跳跃键，越蓄越高");
 let pct=clamp(state.x/FINISH*100,0,100);$("progress-fill").style.width=pct+"%";$("progress").textContent=Math.round(pct)+"%";
 const zone=PLATFORM_DATA[Math.max(state.on,0)][3];$("level-label").textContent="第 "+(zone+1)+" / 3 段 · "+["草地花园","薄荷林","蜜糖山"][zone];$("checkpoint-label").textContent="金环 "+collected+" / "+stars.length+"　·　"+(state.checkpoint===0?"起点":state.checkpoint===3?"薄荷林存档":"蜜糖山存档");
 stars.forEach((o,i)=>{o.mesh.rotation.y=tick*1.8+i;o.mesh.position.y=o.y+Math.sin(tick*2+i)*.09});
 flags.forEach(({root,flag},i)=>{flag.rotation.y=Math.sin(tick*2+i)*.22});
 deco.forEach(({o,x,phase})=>o.position.x=x+Math.sin(tick*.15+phase)*.5);
 avatar.position.set(state.x,state.y,0);
 if(rig){
  look=THREE.MathUtils.lerp(look,state.dir,.13);
  rig.rotation.y=state.dir>0?0:Math.PI;
  wheel.rotation.z=state.spin*state.dir;
  poseCharge=THREE.MathUtils.lerp(poseCharge,state.charging?c:!state.grounded?.88:0,.16);
  tilt=THREE.MathUtils.lerp(tilt,-Math.abs(state.vx)*.015-(input.boost?.09:0),.12);
  body.position.y=-.12*poseCharge+Math.sin(tick*10)*.014*(state.grounded?Math.min(1,Math.abs(state.vx)/2):0);
  body.scale.set(1+.09*poseCharge,1-.15*poseCharge,1+.05*poseCharge);
  body.rotation.z=tilt-.18*poseCharge;
  for(let i=0;i<legs.length;i++){const l=legs[i];l.rotation.z=-.6*poseCharge;l.rotation.x=(i===0?1:-1)*.47*poseCharge;l.position.z=(i===0?1:-1)*(.26-.095*poseCharge);}
  for(let i=0;i<arms.length;i++){const a=arms[i];a.rotation.z=-.4*poseCharge;a.rotation.x=(i===0?1:-1)*.3*poseCharge;}
  head.rotation.z=Math.sin(tick*4)*.025-.10*poseCharge;
  tail.rotation.y=Math.sin(tick*4)*.13;
 }
 camX=THREE.MathUtils.lerp(camX,state.x,.065);camY=THREE.MathUtils.lerp(camY,Math.max(.10,state.y-RADIUS),.045);
 const portrait=camera.aspect<1.0, distance=portrait?Math.min(19,10.2/camera.aspect):9.8;
 const lead=portrait?.7:1.7;
 camera.position.set(camX+lead+1.3,camY+3.35+Math.max(0,1-camera.aspect),distance);
 camera.lookAt(camX+lead,camY+.9,0);
 sun.position.set(state.x-3,state.y+8,5);sun.target.position.set(state.x,state.y,0);
 renderer.render(scene,camera);
 // Read-only test telemetry, no account data.
 window.__CHEESE_STATE__={ready:loaded,started,won:state.won,x:state.x,y:state.y,vx:state.vx,vy:state.vy,charge:state.charge,on:state.on,deaths:state.deaths,checkpoint:state.checkpoint,lastJump:state.lastJump,spin:state.spin,model:!!rig,renderer:renderer.info.render.triangles};
}
requestAnimationFrame(frame);
