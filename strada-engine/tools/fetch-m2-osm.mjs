import {writeFile,mkdir} from 'node:fs/promises'

const bbox='31.2,72.6,34.1,75.1'
const query=`[out:json][timeout:180];
(
  way["highway"="motorway"]["ref"~"M-?2"](${bbox});
  way["highway"="motorway"]["name"~"M-2|Lahore.*Islamabad"](${bbox});
);
out tags geom;`
const endpoints=[
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
]
let payload,lastError
outer: for(const endpoint of endpoints){
  for(let attempt=1;attempt<=3;attempt++){
    try{
      const response=await fetch(endpoint,{
        method:'POST',
        headers:{'content-type':'application/x-www-form-urlencoded;charset=UTF-8','user-agent':'STRADA-Pakistan-M2-survey/1.0'},
        body:new URLSearchParams({data:query}),
        signal:AbortSignal.timeout(90000)
      })
      if(!response.ok)throw new Error(`${endpoint}: HTTP ${response.status}`)
      payload=await response.json()
      break outer
    }catch(error){
      lastError=error
      if(attempt<3){
        const delay=5000*attempt
        console.warn(`Overpass retry ${attempt}/3 for ${endpoint} after ${error.message}; waiting ${delay} ms.`)
        await new Promise(resolve=>setTimeout(resolve,delay))
      }
    }
  }
}
if(!payload)throw lastError||new Error('No Overpass endpoint responded')
const ways=(payload.elements||[]).filter(e=>e.type==='way'&&Array.isArray(e.geometry)&&e.geometry.length>=2)
if(ways.length<2)throw new Error(`Expected multiple M-2 motorway ways; received ${ways.length}. Refusing to write an incomplete survey.`)
const all=ways.flatMap(w=>w.geometry)
if(all.some(p=>!Number.isFinite(p.lat)||!Number.isFinite(p.lon)||p.lat<31.0||p.lat>34.3||p.lon<72.3||p.lon>75.4))
  throw new Error('OSM geometry contains coordinates outside the M-2 survey bounds')
const output={
  schema:'strada-pakistan.m2-osm-ways.v1',
  source:'OpenStreetMap contributors',
  source_url:'https://www.openstreetmap.org/',
  licence:'ODbL 1.0',
  query_bbox:bbox,
  query_tags:['highway=motorway','ref matching M-2 or name matching M-2 / Lahore-Islamabad'],
  elements:ways.map(({id,tags,geometry})=>({id,tags,geometry})).sort((a,b)=>a.id-b.id)
}
await mkdir(new URL('../data/pakistan/',import.meta.url),{recursive:true})
const dest=new URL('../data/pakistan/m2-osm-ways.json',import.meta.url)
await writeFile(dest,JSON.stringify(output))
console.log(`Saved ${ways.length} motorway ways and ${all.length} geometry points to data/pakistan/m2-osm-ways.json`)
