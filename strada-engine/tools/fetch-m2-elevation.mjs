import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const routeUrl=new URL('../data/pakistan/m2-route-lines.json',import.meta.url)
const outputUrl=new URL('../data/pakistan/m2-elevation.json',import.meta.url)
const route=JSON.parse(await readFile(routeUrl,'utf8'))
assert.equal(route.carriageways.length,2,'Need both surveyed carriageways before sampling terrain')
const [a,b]=route.carriageways
const end=Math.min(a.lengthMetres,b.lengthMetres)
function at(line,d){
  const pts=line.points
  let lo=0,hi=pts.length-1
  while(lo<hi){const mid=(lo+hi)>>1;if(pts[mid][0]<d)lo=mid+1;else hi=mid}
  const i=Math.max(1,lo),p=pts[i-1],q=pts[i],f=Math.max(0,Math.min(1,(d-p[0])/(q[0]-p[0]||1)))
  return {lat:p[3]+(q[3]-p[3])*f,lon:p[4]+(q[4]-p[4])*f}
}
const samples=[]
for(let d=0;d<end;d+=250){
  const p=at(a,d),q=at(b,d)
  samples.push({chainage:Math.round(d),latitude:(p.lat+q.lat)/2,longitude:(p.lon+q.lon)/2})
}
const lastA=at(a,end),lastB=at(b,end)
samples.push({chainage:Math.round(end),latitude:(lastA.lat+lastB.lat)/2,longitude:(lastA.lon+lastB.lon)/2})
assert.ok(samples.length>400&&samples.length<1600,'Unexpected M-2 elevation sample count')
const elevations=[]
for(let start=0;start<samples.length;start+=100){
  const batch=samples.slice(start,start+100)
  const url=new URL('https://api.open-meteo.com/v1/elevation')
  url.searchParams.set('latitude',batch.map(p=>p.latitude.toFixed(6)).join(','))
  url.searchParams.set('longitude',batch.map(p=>p.longitude.toFixed(6)).join(','))
  let response,data,error
  for(let attempt=1;attempt<=5;attempt++){
    try{
      response=await fetch(url,{signal:AbortSignal.timeout(30000)})
      if(!response.ok){
        const retryAfter=Number(response.headers.get('retry-after'))*1000||0
        const error=new Error('Elevation API HTTP '+response.status)
        error.retryAfter=retryAfter
        throw error
      }
      data=await response.json()
      if(!Array.isArray(data.elevation)||data.elevation.length!==batch.length)throw new Error('Elevation API returned an unexpected sample count')
      break
    }catch(e){error=e;if(attempt<5)await new Promise(resolve=>setTimeout(resolve,Math.max(e.retryAfter||0,4000*attempt)))}
  }
  if(!data)throw error??new Error('Elevation lookup failed')
  elevations.push(...data.elevation)
  console.log('Elevation samples',Math.min(start+batch.length,samples.length),'/',samples.length)
  if(start+100<samples.length)await new Promise(resolve=>setTimeout(resolve,1400))
}
assert.equal(elevations.length,samples.length)
const points=samples.map((p,i)=>{
  const elevation=elevations[i]
  assert.ok(Number.isFinite(elevation)&&elevation>-100&&elevation<5000,'Invalid DEM elevation at '+p.chainage)
  return [p.chainage,Number(elevation.toFixed(1)),Number(p.latitude.toFixed(7)),Number(p.longitude.toFixed(7))]
})
const rises=points.slice(1).map((p,i)=>p[1]-points[i][1])
const output={
  schema:'strada-pakistan.m2-elevation.v1',
  source:'Copernicus DEM 2021 GLO-90 via Open-Meteo Elevation API',
  sourceUrl:'https://open-meteo.com/en/docs/elevation-api',
  demResolutionMetres:90,
  attribution:'Elevation data © Copernicus Programme; served by Open-Meteo. See https://open-meteo.com/en/docs/elevation-api',
  tupleFields:['chainage_m','elevation_m','latitude','longitude'],
  sampleSpacingMetres:250,
  coverageMetres:points.at(-1)[0],
  minElevationMetres:Math.min(...points.map(p=>p[1])),
  maxElevationMetres:Math.max(...points.map(p=>p[1])),
  largestAdjacentElevationChangeMetres:Number(Math.max(...rises.map(Math.abs)).toFixed(1)),
  points
}
await writeFile(outputUrl,JSON.stringify(output))
console.log('Saved',points.length,'Copernicus DEM samples across',Math.round(output.coverageMetres/1000),'km.')
