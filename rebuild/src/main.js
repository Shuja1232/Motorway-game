import * as THREE from 'three';
import './style.css';

// M2 Safar: immersive procedural motorway slice. The road is a continuous
// elevated spline; terrain, barriers, signs and traffic are placed against it.
const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c8);
scene.fog = new THREE.Fog(0x9bb7c8, 260, 1850);
const camera = new THREE.PerspectiveCamera(73, innerWidth / innerHeight, 0.1, 2600);
scene.add(new THREE.HemisphereLight(0xdcecff, 0x77705a, 2.0));
const sun = new THREE.DirectionalLight(0xffe6bd, 2.8);
sun.position.set(-260, 420, 180);
scene.add(sun);

const mat = (color, roughness=0.9, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const asphalt = mat(0x30363a, 0.98), shoulderMat = mat(0xb5aa91), white = mat(0xe9e5d7);
const yellow = mat(0xe8c75e), concrete = mat(0xaaa99f), grass = mat(0x777d53);
const hillMat = [mat(0x777b61),mat(0x85836c),mat(0x696f5b)];
const dark = mat(0x171c20), glass = new THREE.MeshStandardMaterial({color:0x263e4c,metalness:.2,roughness:.22});
const red = mat(0x9e3028), silver = mat(0xc9c9c4,.34,.45);

const route = new THREE.CatmullRomCurve3([
 new THREE.Vector3(0,8,180),new THREE.Vector3(0,10,-80),new THREE.Vector3(32,18,-340),
 new THREE.Vector3(88,31,-620),new THREE.Vector3(65,24,-900),new THREE.Vector3(-15,14,-1180),
 new THREE.Vector3(-82,28,-1460),new THREE.Vector3(-110,38,-1740),new THREE.Vector3(-45,24,-2040),
 new THREE.Vector3(25,13,-2340),new THREE.Vector3(0,8,-2640)
],false,'centripetal');
// Pre-sample the spline once. Repeated CatmullRom getPointAt calls during
// scene construction were expensive on mobile Safari and could look like a hang.
const ROUTE_SAMPLES = 520;
const routeFrames = [];
for (let i=0;i<=ROUTE_SAMPLES;i++) {
 const t=i/ROUTE_SAMPLES;
 routeFrames.push(route.getPointAt(t));
}
const routeLength = routeFrames.reduce((sum,p,i)=>i?sum+p.distanceTo(routeFrames[i-1]):0,0);
function frameAt(t) {
 const u=THREE.MathUtils.clamp(t,0,1)*ROUTE_SAMPLES;
 const i=Math.min(ROUTE_SAMPLES-1,Math.floor(u)), f=u-i;
 const p=routeFrames[i].clone().lerp(routeFrames[i+1],f);
 const tangent=routeFrames[i+1].clone().sub(routeFrames[i]).normalize();
 const right=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
 return {p,tangent,right};
}
function ribbon(offset,width,yOffset,material,segments=520) {
 const positions=[],indices=[],uv=[];
 for(let i=0;i<=segments;i++){
  const t=i/segments,{p,right}=frameAt(t);
  for(const side of [-1,1]){
   const q=p.clone().addScaledVector(right,offset+side*width/2);q.y+=yOffset;
   positions.push(q.x,q.y,q.z);uv.push(side===-1?0:1,t*routeLength/18);
  }
  if(i<segments){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,material);scene.add(mesh);return mesh;
}
// M2-style separated three-lane carriageways and central median.
ribbon(-8.1,13.2,0,asphalt); ribbon(8.1,13.2,0,asphalt);
ribbon(-16.1,2.8,0.025,shoulderMat); ribbon(16.1,2.8,0.025,shoulderMat);
ribbon(0,2.8,0.05,grass);
for(const off of [-14.7,-1.5,1.5,14.7]) ribbon(off,.18,.055,white);
function dashedLine(offset) {
 const geo=new THREE.BoxGeometry(.16,.045,7.5);
 for(let t=.004;t<.998;t+=.009){
  const {p,right,tangent}=frameAt(t);
  const m=new THREE.Mesh(geo,white);m.position.copy(p).addScaledVector(right,offset);m.position.y+=.07;
  m.rotation.y=Math.atan2(tangent.x,tangent.z);scene.add(m);
 }
}
for(const off of [-12.5,-8.1,-3.7,3.7,8.1,12.5]) dashedLine(off);

// Sculpted rolling Salt Range terrain. The road cuts through a broad valley.
function terrainHeight(x,z){
 const ridge1= Math.exp(-Math.pow((x-105)/115,2))* (25+12*Math.sin(z*.003));
 const ridge2= Math.exp(-Math.pow((x+150)/130,2))* (31+10*Math.sin(z*.0024+1));
 const rolling=5*Math.sin(x*.012+z*.003)+3*Math.sin(z*.008-x*.006);
 return Math.max(-2,rolling+ridge1+ridge2);
}
const terrainGeo=new THREE.PlaneGeometry(1100,3300,100,150);
terrainGeo.rotateX(-Math.PI/2);
const pos=terrainGeo.attributes.position;
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=pos.getZ(i)-(-1220);
 pos.setY(i,terrainHeight(x,z)-1.4);
}
terrainGeo.computeVertexNormals();
const terrain=new THREE.Mesh(terrainGeo,grass);terrain.position.z=-1220;scene.add(terrain);
// Distant layered mountain silhouettes.
for(let side of [-1,1]) for(let i=0;i<22;i++){
 const x=side*(210+i*35),z=-150-i*125;
 const h=65+((i*37)%70),r=90+((i*19)%45);
 const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),hillMat[i%3]);
 m.position.set(x,h*.35,z);m.scale.z=1.5;scene.add(m);
}
// Roadside guardrails, posts and reflectors.
for(const side of [-1,1]){
 for(let i=0;i<=210;i++){
  const t=i/211,{p,right}=frameAt(t);
  const rail=new THREE.Mesh(new THREE.BoxGeometry(.18,.22,6.2),concrete);
  rail.position.copy(p).addScaledVector(right,side*17.4);rail.position.y+=1.05;scene.add(rail);
  if(i%3===0){const post=new THREE.Mesh(new THREE.BoxGeometry(.16,1.05,.18),concrete);post.position.copy(p).addScaledVector(right,side*17.4);post.position.y+=.55;scene.add(post);}
 }
}
// Trees and scrub clustered away from the safety shoulder.
let seed=731;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const treeTrunk=mat(0x554634), foliage=[mat(0x465b3c),mat(0x617247),mat(0x788052)];
for(let i=0;i<140;i++){
 const t=.015+rand()*.97,{p,right}=frameAt(t),side=rand()<.5?-1:1,dist=27+rand()*105;
 const base=p.clone().addScaledVector(right,side*dist);base.y=terrainHeight(base.x,base.z);
 const h=3+rand()*7;
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.22,h*.45,6),treeTrunk);trunk.position.set(base.x,base.y+h*.22,base.z);scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.ConeGeometry(1.7+rand()*1.8,h*.68,7),foliage[i%3]);crown.position.set(base.x,base.y+h*.68,base.z);scene.add(crown);
}
// Pakistani motorway signs with readable place names.
function sign(t,side,title,sub){
 const {p,right,tangent}=frameAt(t),g=new THREE.Group();
 const board=new THREE.Mesh(new THREE.BoxGeometry(7.5,3.0,.22),mat(0x17633f,.65));
 board.position.y=7;g.add(board);
 const post=new THREE.Mesh(new THREE.BoxGeometry(.22,7,.22),concrete);post.position.y=3.5;g.add(post);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=300;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#17633f';ctx.fillRect(0,0,768,300);
 ctx.strokeStyle='#fff';ctx.lineWidth=10;ctx.strokeRect(8,8,752,284);
 ctx.fillStyle='#fff';ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.fillText(title,384,126);
 ctx.font='38px Arial';ctx.fillText(sub,384,210);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const face=new THREE.Mesh(new THREE.PlaneGeometry(7.2,2.7),new THREE.MeshBasicMaterial({map:tex}));face.position.set(0,7,.125);g.add(face);
 const anchor=p.clone().addScaledVector(right,side*23);g.position.copy(anchor);g.rotation.y=Math.atan2(tangent.x,tangent.z);scene.add(g);
}
sign(.12,1,'SUKHEKI','M-2 MOTORWAY');
sign(.34,-1,'Bhera','SERVICE AREA');
sign(.57,1,'KALLAR KAHAR','SALT RANGE');
sign(.82,-1,'CHAKRI','ISLAMABAD');

// Traffic: cars and heavy vehicles on both carriageways.
function trafficCar(color=0xb9c2c7,truck=false){
 const g=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(truck?2.8:1.9,truck?2.6:.72,truck?8:4.2),mat(color,.42,.25));
 body.position.y=truck?1.8:.85;g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(truck?2.55:1.55,truck?1.5:.7,truck?2.4:2),glass);cabin.position.set(0,truck?3:.1,truck?-.7:-.2);g.add(cabin);
 for(const x of [-1,1])for(const z of [-1.35,1.35]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.2,12),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,truck?.55:.4,z);g.add(wheel);
 }
 return g;
}
const traffic=[];
for(let i=0;i<28;i++){
 const t=.04+(i/29)*.9,side=i%2?1:-1,lane=[-11,-7.8,-4.5,4.5,7.8,11][i%6];
 const car=trafficCar([0xc6c9c8,0x263b51,0x8d2923,0xe2dfd3,0x777c80][i%5],i%9===0);
 const {p,right,tangent}=frameAt(t);car.position.copy(p).addScaledVector(right,lane);car.position.y+=.08;
 car.rotation.y=Math.atan2(tangent.x,tangent.z)+(side===1?Math.PI:0);scene.add(car);traffic.push({car,t,side,lane});
}

// Camera-mounted dashboard, bonnet, pillars and steering wheel for a driver view.
const cockpit=new THREE.Group();camera.add(cockpit);scene.add(camera);
const dash= new THREE.Mesh(new THREE.BoxGeometry(2.45,.24,.68),mat(0x171b1e,.72));dash.position.set(0,-1.02,-1.45);cockpit.add(dash);
const bonnet=new THREE.Mesh(new THREE.BoxGeometry(2.0,.08,1.2),silver);bonnet.position.set(0,-.88,-2.05);cockpit.add(bonnet);
for(const x of [-1.17,1.17]){
 const pillar=new THREE.Mesh(new THREE.BoxGeometry(.12,1.35,.13),dark);pillar.position.set(x,-.02,-1.65);pillar.rotation.z=x*.12;cockpit.add(pillar);
}
const wheel=new THREE.Mesh(new THREE.TorusGeometry(.34,.055,10,36),dark);wheel.position.set(0,-.72,-1.2);wheel.rotation.x=.18;cockpit.add(wheel);
const wheelHub=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.08,20),silver);wheelHub.rotation.x=Math.PI/2;wheelHub.position.set(0,-.72,-1.2);cockpit.add(wheelHub);
camera.position.set(0,0,0);

const input={left:false,right:false,throttle:false,brake:false};let paused=false,speed=0,steer=0,progress=.006;
document.querySelectorAll('[data-control]').forEach(button=>{
 const key=button.dataset.control;
 const down=e=>{e.preventDefault();button.setPointerCapture?.(e.pointerId);input[key]=true;};
 const up=e=>{e.preventDefault();input[key]=false;};
 button.addEventListener('pointerdown',down);
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,up);
});
function release(){Object.keys(input).forEach(k=>input[k]=false);}
addEventListener('blur',release);document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
const panel=document.querySelector('#pausePanel');
function setPaused(v){paused=v;panel.hidden=!v;release();}
document.querySelector('#pause').addEventListener('click',()=>setPaused(true));
document.querySelector('#resume').addEventListener('click',()=>setPaused(false));
const speedEl=document.querySelector('#speed'),clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(!paused){
  const target=input.throttle?145:input.brake?0:88;
  speed+=(target-speed)*Math.min(1,dt*(input.brake?5:input.throttle?1.25:.35));
  const steerTarget=(input.left?-1:0)+(input.right?1:0);
  steer+=(steerTarget-steer)*Math.min(1,dt*4);
  progress=(progress+speed/3.6*dt/routeLength)%0.985;
  const {p,tangent,right}=frameAt(progress),look=frameAt(Math.min(.999,progress+.006)).p;
  const lateral=steer*1.6;
  camera.position.copy(p).addScaledVector(right,lateral);camera.position.y+=2.05;
  camera.lookAt(look.x+lateral*.7,look.y+1.5,look.z);
  cockpit.rotation.z=-steer*.13;
  wheel.rotation.z=-steer*.7;
  speedEl.textContent=Math.round(speed);
  document.querySelector('#gear').textContent=input.brake?'D':speed<1?'N':'D';
 }
 renderer.render(scene,camera);
}
animate();
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));}
addEventListener('resize',resize);
