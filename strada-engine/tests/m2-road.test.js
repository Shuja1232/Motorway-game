import test from 'node:test'
import assert from 'node:assert/strict'
import {M2_SURVEY_LENGTH,sampleM2} from '../src/m2-route.js'
import {buildM2Road,buildM2RoadPair,buildM2RoadChunk,M2_LANE_WIDTH,M2_LANES} from '../src/m2-road.js'
import {createM2RoadGeometries} from '../src/m2-road-three.js'

test('M-2 road builder creates a continuous surveyed three-lane surface',()=>{
  const road=buildM2Road(0,50)
  assert.equal(road.surveyed,true)
  assert.equal(road.lengthMetres,M2_SURVEY_LENGTH)
  assert.equal(road.stations[0],0)
  assert.equal(road.stations.at(-1),M2_SURVEY_LENGTH)
  assert.equal(road.vertexCount,road.stations.length*6)
  assert.equal(road.indices.length%3,0)
  assert.ok(road.triangleCount>10000)
  assert.ok(road.paintPositions.length>0)
  assert.equal(M2_LANES,3)
  assert.equal(M2_LANE_WIDTH,3.75)
  for(const value of road.positions)assert.ok(Number.isFinite(value))
})

test('M-2 mesh starts and ends on the independently surveyed carriageway',()=>{
  const road=buildM2Road(1,50)
  const start=sampleM2(0,1),end=sampleM2(M2_SURVEY_LENGTH,1)
  assert.ok(Math.abs(road.positions[0]- (start.x-(-start.direction.z)*7.125))<.02)
  const last=road.positions.length-3
  assert.ok(Math.abs(road.positions[last]- (end.x+(-end.direction.z)*7.125))<.02)
})

test('M-2 pair builder preserves two separate directions',()=>{
  const [a,b]=buildM2RoadPair(50)
  assert.equal(a.carriageway,0)
  assert.equal(b.carriageway,1)
  assert.notDeepEqual(Array.from(a.positions.slice(0,18)),Array.from(b.positions.slice(0,18)))
})

test('M-2 road builder rejects invalid carriageways and sampling steps',()=>{
  assert.throws(()=>buildM2Road(2),/carriageway/)
  assert.throws(()=>buildM2Road(0,1),/step/)
})

test('M-2 road chunks stay inside requested stations for renderer streaming',()=>{
  const start=800,end=880
  const road=buildM2RoadChunk(0,start,end,10)
  assert.equal(road.startStation,start)
  assert.equal(road.endStation,end)
  assert.equal(road.lengthMetres,80)
  assert.equal(road.stations[0],start)
  assert.equal(road.stations.at(-1),end)
  assert.equal(road.stations.length,9)
  assert.throws(()=>buildM2RoadChunk(0,900,800),/chunk stations/)
})

test('M-2 asphalt and paint triangles face upward',()=>{
  const road=buildM2RoadChunk(0,0,80,10)
  const normalY=(positions,indices)=>{
    const a=indices[0]*3,b=indices[1]*3,c=indices[2]*3
    const ab=[positions[b]-positions[a],positions[b+1]-positions[a+1],positions[b+2]-positions[a+2]]
    const ac=[positions[c]-positions[a],positions[c+1]-positions[a+1],positions[c+2]-positions[a+2]]
    return ab[2]*ac[0]-ab[0]*ac[2]
  }
  assert.ok(normalY(road.positions,road.indices)>0)
  assert.ok(normalY(road.paintPositions,road.paintIndices)>0)
})

test('M-2 mesh packets convert into renderer-ready Three.js geometries',()=>{
  const packet=buildM2RoadChunk(0,0,80,10)
  const {road,paint}=createM2RoadGeometries(packet)
  assert.ok(road.isBufferGeometry)
  assert.ok(paint.isBufferGeometry)
  assert.ok(road.attributes.normal)
  assert.ok(paint.attributes.normal)
  assert.ok(road.boundingSphere.radius>0)
  assert.ok(paint.boundingSphere.radius>0)
  assert.equal(road.index.count,packet.indices.length)
  assert.equal(paint.index.count,packet.paintIndices.length)
  road.dispose();paint.dispose()
})

test('M-2 runtime chunks can omit unused paint buffers',()=>{
  const road=buildM2RoadChunk(0,0,80,10,false)
  assert.ok(road.positions.length>0)
  assert.equal(road.paintPositions.length,0)
  assert.equal(road.paintIndices.length,0)
})
