import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const source=new URL('../data/pakistan/m2-osm-ways.json',import.meta.url)
const target=new URL('../data/pakistan/m2-route-lines.json',import.meta.url)
const doc=JSON.parse(await readFile(source,'utf8'))
assert.equal(doc.source,'OpenStreetMap contributors')
assert.ok(Array.isArray(doc.elements)&&doc.elements.length>0,'No OSM motorway ways found')

const key=p=>`${p.lat.toFixed(5)},${p.lon.toFixed(5)}`
const nodeWays=new Map()
doc.elements.forEach((way,index)=>{
  assert.ok(way.geometry?.length>=2,`Way ${way.id} has no usable geometry`)
  for(const p of [way.geometry[0],way.geometry.at(-1)]){
    const k=key(p)
    if(!nodeWays.has(k))nodeWays.set(k,[])
    nodeWays.get(k).push(index)
  }
})
const adjacency=doc.elements.map(()=>new Set())
for(const indexes of nodeWays.values())for(const a of indexes)for(const b of indexes)if(a!==b)adjacency[a].add(b)
const visited=new Set(),components=[]
for(let i=0;i<adjacency.length;i++)if(!visited.has(i)){
  const queue=[i],component=[]
  visited.add(i)
  while(queue.length){
    const current=queue.pop();component.push(current)
    for(const next of adjacency[current])if(!visited.has(next)){visited.add(next);queue.push(next)}
  }
  components.push(component)
}
components.sort((a,b)=>b.length-a.length)
const major=components.filter(c=>c.length>=20)
assert.equal(major.length,2,'Expected two connected M-2 carriageways; refusing to guess a route from fragmented data')

const origin={lat:31.4655,lon:74.2297}
function distance(a,b){
  const rad=Math.PI/180,lat=(a.lat+b.lat)*.5*rad
  const dy=(b.lat-a.lat)*111132,dx=(b.lon-a.lon)*111320*Math.cos(lat)
  return Math.hypot(dx,dy)
}
function orderComponent(component,index){
  const members=new Set(component),unused=new Set(component)
  const endpointDistance=(p)=>distance(p,origin)
  let first=null,reverse=false,best=Infinity
  for(const i of component){
    const w=doc.elements[i]
    for(const rev of [false,true]){
      const p=rev?w.geometry.at(-1):w.geometry[0]
      const d=endpointDistance(p)
      if(d<best){best=d;first=i;reverse=rev}
    }
  }
  const points=[],ordered=[]
  let current=first,rev=reverse
  while(current!==undefined){
    unused.delete(current);ordered.push(doc.elements[current].id)
    const geometry=doc.elements[current].geometry
    const oriented=rev?[...geometry].reverse():geometry
    for(const p of oriented){
      const last=points.at(-1)
      if(!last||distance(last,p)>.75)points.push(p)
    }
    const end=oriented.at(-1),candidates=(nodeWays.get(key(end))??[]).filter(i=>members.has(i)&&unused.has(i))
    if(!candidates.length){current=undefined;break}
    assert.equal(candidates.length,1,'Ambiguous junction in OSM carriageway; refusing to connect by guess')
    current=candidates[0]
    const next=doc.elements[current].geometry
    const a=distance(end,next[0]),b=distance(end,next.at(-1))
    assert.ok(Math.min(a,b)<2,'OSM way endpoints do not join within 2 m')
    rev=b<a
  }
  assert.equal(unused.size,0,'Not all ways in the connected carriageway were ordered')
  assert.ok(points.length>100,'Carriageway geometry unexpectedly sparse')
  const chainage=[0]
  for(let i=1;i<points.length;i++)chainage.push(chainage.at(-1)+distance(points[i-1],points[i]))
  const total=chainage.at(-1)
  assert.ok(total>50000&&total<180000,`Unexpected surveyed length: ${Math.round(total)} m`)
  return {osmWayCount:ordered.length,osmWayIds:ordered,lengthMetres:Math.round(total),points:points.map((p,i)=>[
    Number(chainage[i].toFixed(1)),Number(((p.lon-origin.lon)*111320*Math.cos(origin.lat*Math.PI/180)).toFixed(2)),
    Number(((p.lat-origin.lat)*111132).toFixed(2)),Number(p.lat.toFixed(7)),Number(p.lon.toFixed(7))
  ])}
}
const lines=major.map((component,index)=>orderComponent(component,index))
const startGap=distance(
  {lat:lines[0].points[0][3],lon:lines[0].points[0][4]},
  {lat:lines[1].points[0][3],lon:lines[1].points[0][4]})
const endGap=distance(
  {lat:lines[0].points.at(-1)[3],lon:lines[0].points.at(-1)[4]},
  {lat:lines[1].points.at(-1)[3],lon:lines[1].points.at(-1)[4]})
assert.ok(startGap<150&&endGap<150,'Opposing carriageway endpoints do not align; check route direction')
const output={
  schema:'strada-pakistan.m2-route-lines.v1',
  source:'OpenStreetMap contributors',sourceUrl:'https://www.openstreetmap.org/',
  licence:'ODbL 1.0',coordinateSystem:'local equirectangular metres; origin near Lahore',
  tupleFields:['chainage_m','east_m','north_m','latitude','longitude'],
  carriageways:lines,
  endpointSeparationMetres:{lahore:Math.round(startGap),farEnd:Math.round(endGap)},
  notes:['Two independently connected carriageways are preserved; they are not averaged into a fictitious centreline.','Survey coverage is limited to the connected OSM ways returned by the source query; it is not the full Lahore–Islamabad M-2 route.','Elevation is intentionally not fabricated; a separate DEM survey is required.']
}
await writeFile(target,JSON.stringify(output))
console.log(`Built ${lines.length} carriageways: ${lines.map(x=>x.osmWayCount+' ways / '+Math.round(x.lengthMetres/1000)+' km').join('; ')}. End gaps ${Math.round(startGap)} m / ${Math.round(endGap)} m.`)
