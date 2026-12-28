import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#scene');
const notice = document.querySelector('#notice');
const fail = (message) => {
  notice.textContent = message;
  notice.style.cssText = 'position:absolute;inset:20% 8% auto;padding:18px;background:#17232df2;color:white;border:1px solid #ffffff55;border-radius:14px;white-space:normal;text-align:center;font-size:14px;z-index:20';
};
let renderer;
try {
  renderer = new THREE.WebGLRenderer({canvas, antialias:false, alpha:false, powerPreference:'low-power', failIfMajorPerformanceCaveat:false});
} catch (error) {
  fail('3D graphics could not start in this browser. Close other tabs, reload the page, and make sure Safari hardware acceleration is available.');
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = false;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7c8);
scene.fog = new THREE.Fog(0x9bb7c8, 320, 1750);
const camera = new THREE.PerspectiveCamera(72, innerWidth/innerHeight, .1, 2200);
scene.add(new THREE.HemisphereLight(0xffffff, 0x77705a, 1.65));
const sun = new THREE.DirectionalLight(0xffedcf, 1.35);
sun.position.set(-220,350,120); scene.add(sun);
const material = (color, roughness=1) => new THREE.MeshLambertMaterial({color, side:THREE.DoubleSide});
const asphalt=material(0x30363a), shoulder=material(0xb5aa91), white=material(0xe9e5d7);
const grass=material(0x777d53), concrete=material(0xaaa99f), dark=material(0x171c20);
const glass=material(0x263e4c), silver=material(0xc9c9c4);

const route = new THREE.CatmullRomCurve3([
 new THREE.Vector3(0,8,180),new THREE.Vector3(0,10,-80),new THREE.Vector3(32,18,-340),
 new THREE.Vector3(88,31,-620),new THREE.Vector3(65,24,-900),new THREE.Vector3(-15,14,-1180),
 new THREE.Vector3(-82,28,-1460),new THREE.Vector3(-110,38,-1740),new THREE.Vector3(-45,24,-2040),
 new THREE.Vector3(25,13,-2340),new THREE.Vector3(0,8,-2640)
],false,'centripetal');
const N=260, samples=[];
for(let i=0;i<=N;i++) samples.push(route.getPointAt(i/N));
const routeLength=samples.reduce((s,p,i)=>i?s+p.distanceTo(samples[i-1]):0,0);
function frame(t){
 const u=THREE.MathUtils.clamp(t,0,1)*N, i=Math.min(N-1,Math.floor(u)), f=u-i;
 const p=samples[i].clone().lerp(samples[i+1],f);
 const tangent=samples[i+1].clone().sub(samples[i]).normalize();
 const right=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
 return {p,tangent,right};
}
function strip(offset,width,y,mat){
 const v=[],idx=[];
 for(let i=0;i<=N;i++){const {p,right}=frame(i/N);for(const s of [-1,1]){const q=p.clone().addScaledVector(right,offset+s*width/2);q.y+=y;v.push(q.x,q.y,q.z);}if(i<N){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();scene.add(new THREE.Mesh(g,mat));
}
strip(-8.1,13.2,0,asphalt);strip(8.1,13.2,0,asphalt);
strip(-16.1,2.8,.025,shoulder);strip(16.1,2.8,.025,shoulder);strip(0,2.8,.05,grass);
for(const x of [-14.7,-1.5,1.5,14.7])strip(x,.18,.06,white);

// All lane dashes in one instanced draw call, rather than hundreds of meshes.
const dashGeo=new THREE.BoxGeometry(.16,.045,7.5), dashCount=6*92;
const dashes=new THREE.InstancedMesh(dashGeo,white,dashCount), dummy=new THREE.Object3D();let di=0;
for(const off of [-12.5,-8.1,-3.7,3.7,8.1,12.5])for(let t=.004;t<.998;t+=.0108){
 const {p,tangent,right}=frame(t);dummy.position.copy(p).addScaledVector(right,off);dummy.position.y+=.07;
 dummy.rotation.set(0,Math.atan2(tangent.x,tangent.z),0);dummy.updateMatrix();dashes.setMatrixAt(di++,dummy.matrix);
}
dashes.count=di;scene.add(dashes);

// Lightweight rolling terrain.
function terrainHeight(x,z){
 return Math.max(-2,5*Math.sin(x*.012+z*.003)+3*Math.sin(z*.008-x*.006)
 +Math.exp(-Math.pow((x-105)/115,2))*(25+12*Math.sin(z*.003))
 +Math.exp(-Math.pow((x+150)/130,2))*(31+10*Math.sin(z*.0024+1)));
}
const terrainGeo=new THREE.PlaneGeometry(1100,3300,70,100);terrainGeo.rotateX(-Math.PI/2);
const pos=terrainGeo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i)+1220;pos.setY(i,terrainHeight(x,z)-1.4);}
terrainGeo.computeVertexNormals();const terrain=new THREE.Mesh(terrainGeo,grass);terrain.position.z=-1220;scene.add(terrain);

// Guardrails and posts use instancing.
const railGeo=new THREE.BoxGeometry(.18,.22,6.2), postGeo=new THREE.BoxGeometry(.16,1.05,.18);
const rails=new THREE.InstancedMesh(railGeo,concrete,422), posts=new THREE.InstancedMesh(postGeo,concrete,282);
let ri=0,pi=0;
for(const side of [-1,1])for(let i=0;i<=210;i++){
 const {p,right}=frame(i/211);dummy.position.copy(p).addScaledVector(right,side*17.4);dummy.position.y+=1.05;
 dummy.rotation.set(0,0,0);dummy.updateMatrix();rails.setMatrixAt(ri++,dummy.matrix);
 if(i%3===0){dummy.position.y-=.5;dummy.scale.set(1,1,1);dummy.updateMatrix();posts.setMatrixAt(pi++,dummy.matrix);}
}
rails.count=ri;posts.count=pi;scene.add(rails,posts);

// Instanced trees: two draw calls for the entire forest.
let seed=731;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const trunkMat=material(0x554634), leafMats=[material(0x465b3c),material(0x617247),material(0x788052)];
const trunkMesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.22,1,5),trunkMat,140);
const crownMesh=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,6),leafMats[0],140);
for(let i=0;i<140;i++){
 const {p,right}=frame(.015+rand()*.97),side=rand()<.5?-1:1,dist=27+rand()*105;
 const x=p.x+right.x*side*dist,z=p.z+right.z*side*dist,y=terrainHeight(x,z),h=3+rand()*7;
 dummy.position.set(x,y+h*.22,z);dummy.scale.set(1,h*.45,1);dummy.updateMatrix();trunkMesh.setMatrixAt(i,dummy.matrix);
 dummy.position.set(x,y+h*.68,z);dummy.scale.set(1.7+rand()*1.8,h*.68,1.7+rand()*1.8);dummy.updateMatrix();crownMesh.setMatrixAt(i,dummy.matrix);
}
scene.add(trunkMesh,crownMesh);

// Four simple readable motorway signs.
function sign(t,side,title,sub){
 const {p,right,tangent}=frame(t),g=new THREE.Group();
 const board=new THREE.Mesh(new THREE.BoxGeometry(7.5,3,.22),material(0x17633f));board.position.y=7;g.add(board);
 const pole=new THREE.Mesh(new THREE.BoxGeometry(.22,7,.22),concrete);pole.position.y=3.5;g.add(pole);
 const c=document.createElement('canvas');c.width=512;c.height=200;const ctx=c.getContext('2d');
 ctx.fillStyle='#17633f';ctx.fillRect(0,0,512,200);ctx.strokeStyle='white';ctx.lineWidth=8;ctx.strokeRect(5,5,502,190);
 ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 38px Arial';ctx.fillText(title,256,86);ctx.font='26px Arial';ctx.fillText(sub,256,142);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const face=new THREE.Mesh(new THREE.PlaneGeometry(7.2,2.7),new THREE.MeshBasicMaterial({map:tex}));face.position.set(0,7,.125);g.add(face);
 g.position.copy(p).addScaledVector(right,side*23);g.rotation.y=Math.atan2(tangent.x,tangent.z);scene.add(g);
}
sign(.12,1,'SUKHEKI','M-2 MOTORWAY');sign(.34,-1,'BHERA','SERVICE AREA');
sign(.57,1,'KALLAR KAHAR','SALT RANGE');sign(.82,-1,'CHAKRI','ISLAMABAD');

// Traffic is reduced to one instanced body, cabin and wheel batch.
const trafficN=18, bodyGeo=new THREE.BoxGeometry(1.9,.72,4.2), cabinGeo=new THREE.BoxGeometry(1.55,.7,2);
const bodyMat=new THREE.MeshLambertMaterial({color:0xb9c2c7}), wheelMat=dark;
const bodies=new THREE.InstancedMesh(bodyGeo,bodyMat,trafficN), cabins=new THREE.InstancedMesh(cabinGeo,glass,trafficN);
const wheels=new THREE.InstancedMesh(new THREE.CylinderGeometry(.38,.38,.2,8),wheelMat,trafficN*4);
for(let i=0;i<trafficN;i++){
 const t=.04+(i/19)*.9,lane=[-11,-7.8,-4.5,4.5,7.8,11][i%6],{p,right,tangent}=frame(t);
 const x=p.x+right.x*lane,z=p.z+right.z*lane,y=p.y+.08,rot=Math.atan2(tangent.x,tangent.z)+(i%2?Math.PI:0);
 dummy.position.set(x,y+.85,z);dummy.rotation.set(0,rot,0);dummy.scale.set(1,1,1);dummy.updateMatrix();bodies.setMatrixAt(i,dummy.matrix);
 dummy.position.set(x,y+.95,z-.2);dummy.updateMatrix();cabins.setMatrixAt(i,dummy.matrix);
 for(const [j,wx] of [-1,1].entries())for(const [k,wz] of [-1.35,1.35].entries()){
  dummy.position.set(x+Math.cos(rot)*wx+Math.sin(rot)*wz,y+.4,z-Math.sin(rot)*wx+Math.cos(rot)*wz);
  dummy.rotation.set(0,rot,Math.PI/2);dummy.updateMatrix();wheels.setMatrixAt(i*4+j*2+k,dummy.matrix);
 }
}
scene.add(bodies,cabins,wheels);

// Simple cockpit.
const cockpit=new THREE.Group();camera.add(cockpit);scene.add(camera);
const dash=new THREE.Mesh(new THREE.BoxGeometry(2.45,.24,.68),dark);dash.position.set(0,-1.02,-1.45);cockpit.add(dash);
const bonnet=new THREE.Mesh(new THREE.BoxGeometry(2,.08,1.2),silver);bonnet.position.set(0,-.88,-2.05);cockpit.add(bonnet);
for(const x of [-1.17,1.17]){const pillar=new THREE.Mesh(new THREE.BoxGeometry(.12,1.35,.13),dark);pillar.position.set(x,-.02,-1.65);pillar.rotation.z=x*.12;cockpit.add(pillar);}
const steering=new THREE.Mesh(new THREE.TorusGeometry(.34,.055,8,24),dark);steering.position.set(0,-.72,-1.2);cockpit.add(steering);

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
const speedEl=document.querySelector('#speed'),gearEl=document.querySelector('#gear'),clock=new THREE.Clock();
let running=true;
function animate(){
 if(!running)return;
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 if(!paused){
  const target=input.throttle?145:input.brake?0:88;
  speed+=(target-speed)*Math.min(1,dt*(input.brake?5:input.throttle?1.25:.35));
  const st=(input.left?-1:0)+(input.right?1:0);steer+=(st-steer)*Math.min(1,dt*4);
  progress=(progress+speed/3.6*dt/routeLength)%0.985;
  const {p,tangent,right}=frame(progress),look=frame(Math.min(.999,progress+.006)).p,lateral=steer*1.6;
  camera.position.copy(p).addScaledVector(right,lateral);camera.position.y+=2.05;
  camera.lookAt(look.x+lateral*.7,look.y+1.5,look.z);
  cockpit.rotation.z=-steer*.13;steering.rotation.z=-steer*.7;
  speedEl.textContent=Math.round(speed);gearEl.textContent=speed<1?'N':'D';
 }
 renderer.render(scene,camera);
}
try { animate(); } catch(error) { running=false;fail('The 3D scene stopped: '+(error?.message||'unknown graphics error')); }
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,1));}
addEventListener('resize',resize);
