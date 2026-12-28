import {Vector3,MathUtils} from 'three'
import {M2_SURVEY_LENGTH,sampleM2,sampleM2Travel} from './m2-route.js'
import serviceAreaData from '../data/pakistan/m2-service-areas.json' with {type:'json'}

export const M2_SERVICE_AREAS=serviceAreaData.serviceAreas

export const {clamp,lerp}=MathUtils
export const mix=lerp
export const TAU=Math.PI*2
export const LENGTH=M2_SURVEY_LENGTH
export const STAGE=20000
export const CHUNK=80
export const PAVE=5.625
export const RAIL=7.2
export const M2_ROUTE=true

export const sections=Array.from({length:Math.ceil(LENGTH/STAGE)},(_,i)=>{
  const area=M2_SERVICE_AREAS.find(item=>Math.abs(item.chainageMetres-i*STAGE)<STAGE*.55)
  const last=i===Math.ceil(LENGTH/STAGE)-1
  return {
    name:i===0?'Lahore approach':area?area.name:`M-2 sector ${i+1}`,
    label:i===0?'Lahore':area?area.name.replace(' Service Area',''):last?(LENGTH>300000?'Islamabad approach':'Surveyed north'):`Sector ${i+1}`,
    start:i*STAGE
  }
})
export const finishName='End of currently surveyed M-2 segment'

// These feature inventories stay empty until their exact M-2 chainages are
// verified. Do not borrow the Italian route's bridge/tunnel locations.
export const tunnels=[]
export const bridges=[]
export const towns=[]
export const creeks=[]
export const forests=[]

export function ranges(d,items,pad=0){
  for(const item of items){
    if(d<item[0]-pad)return null
    if(d<=item[1]+pad)return item
  }
  return null
}
export function smooth(a,b,x){
  const f=clamp((x-a)/(b-a),0,1)
  return f*f*(3-2*f)
}
export function blend(d,list,pad){
  const item=ranges(d,list,pad)
  return item?smooth(-pad,0,Math.min(d-item[0],item[1]-d)):0
}
export function random(seed){
  let x=seed|0
  return ()=>{
    x=x+0x6d2b79f5|0
    let t=Math.imul(x^x>>>15,1|x)
    t=t+Math.imul(t^t>>>7,61|t)^t
    return ((t^t>>>14)>>>0)/4294967296
  }
}
function hash(i){
  let k=Math.imul(i^0x51b7028f,0x68e31da4)
  k=Math.imul(k^(k>>>14),0x1b56c4e9)
  return ((k^k>>>13)>>>0)/2147483648-1
}
export function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),fx=smooth(0,1,x-i),fz=smooth(0,1,z-j)
  const k=i+j*9311
  return mix(mix(hash(k),hash(k+1),fx),mix(hash(k+9311),hash(k+9312),fx),fz)
}
export const stageAt=d=>clamp(Math.floor(clamp(d,0,LENGTH)/STAGE),0,sections.length-1)
export function timeStr(t){
  if(!(t>=0)||!Number.isFinite(t))return '–:––.–––'
  const ms=Math.floor(t*1000+1e-6)
  return String(Math.floor(ms/60000)).padStart(2,'0')+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(ms%1000).padStart(3,'0')
}
const station=d=>clamp(d,0,LENGTH)
export const altitude=d=>sampleM2(station(d),0).y
export const heading=d=>sampleM2(station(d),0).heading
function angleDelta(a,b){return Math.atan2(Math.sin(a-b),Math.cos(a-b))}
export const grade=d=>(altitude(station(d)+2)-altitude(station(d)-2))/4
export const curve=d=>angleDelta(heading(station(d)+3),heading(station(d)-3))/6
export const bank=d=>clamp(-curve(d)*.72,-.065,.065)

export function roadPoint(d,l=0,h=0,target=new Vector3()){
  const p=sampleM2(station(d),0)
  const rightX=-p.direction.z,rightZ=p.direction.x
  return target.set(p.x+rightX*l,p.y+h+l*bank(d),p.z+rightZ*l)
}
export function direction(d,target=new Vector3()){
  const p=sampleM2(station(d),0)
  return target.set(p.direction.x,grade(d),p.direction.z).normalize()
}
// Both carriageways share the same Lahore-to-Islamabad chainage. Opposing
// traffic moves toward decreasing chainage on carriageway 1; do not reverse
// the station as well, or it would appear at the wrong end of the survey.
function trafficSample(d,sign=1){
  const p=sampleM2(station(d),sign>0?0:1)
  if(sign>0)return p
  return {...p,direction:{x:-p.direction.x,z:-p.direction.z},heading:Math.atan2(-p.direction.x,p.direction.z)}
}
export function headingForTravel(d,sign=1){return trafficSample(d,sign).heading}
export function roadPointForTravel(d,l=0,h=0,target=new Vector3(),sign=1){
  const p=trafficSample(d,sign)
  const rightX=-p.direction.z,rightZ=p.direction.x
  const bankAngle=bankForTravel(d,sign)
  return target.set(p.x+rightX*l,p.y+h+l*bankAngle,p.z+rightZ*l)
}
export function gradeForTravel(d,sign=1){
  const a=sampleM2(station(d-2),sign>0?0:1).y
  const b=sampleM2(station(d+2),sign>0?0:1).y
  return sign*(b-a)/4
}
export function curveForTravel(d,sign=1){
  const a=trafficSample(d-3,sign).heading,b=trafficSample(d+3,sign).heading
  return angleDelta(b,a)/6
}
export function bankForTravel(d,sign=1){
  return clamp(-curveForTravel(d,sign)*.72*sign,-.065,.065)
}
export function sidePoint(d,l,h=0,target=new Vector3()){
  return roadPoint(d,l,h,target)
}
export function drift(){return 0}
export const creekExtent=()=>0
export const creekWidth=()=>0
export const creekHead=d=>altitude(d)
export function terrainHeight(d,l){
  const edge=Math.max(0,Math.abs(l)-PAVE)
  const rough=noise(station(d)*.0017,l*.018)
  const rise=smooth(0,4,edge)*(.3+Math.max(0,edge-4)*.045+rough*1.35)
  // The DEM profile climbs through the Salt Range near the Kallar Kahar
  // sector. Shape the adjoining cut slopes into broader dry hills there.
  const saltRange=smooth(205000,225000,station(d))*(1-smooth(260000,280000,station(d)))
  const ridge=saltRange*smooth(25,190,edge)*(18+edge*.28)*(.72+rough*.28)
  return altitude(d)+bank(d)*clamp(l,-80,80)+rise+ridge
}
export function groundPoint(d,l,h=0){
  const p=sidePoint(d,l)
  // Keep the terrain just below the asphalt and shoulders to avoid z-fighting.
  p.y=terrainHeight(d,l)-.35+h
  return p
}
export function tunnelShade(){return 0}
