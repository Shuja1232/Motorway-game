import test from 'node:test'
import assert from 'node:assert/strict'
import {M2_SURVEY_LENGTH,sampleM2} from '../src/m2-route.js'
import {buildM2Road,buildM2RoadPair,M2_LANE_WIDTH,M2_LANES} from '../src/m2-road.js'

test('M-2 road builder creates a continuous surveyed three-lane surface',()=>{
  const road=buildM2Road(0,100)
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
  const road=buildM2Road(1,1000)
  const start=sampleM2(0,1),end=sampleM2(M2_SURVEY_LENGTH,1)
  assert.ok(Math.abs(road.positions[0]- (start.x-(-start.direction.z)*7.125))<.02)
  const last=road.positions.length-3
  assert.ok(Math.abs(road.positions[last]- (end.x-(-end.direction.z)*7.125))<.02)
})

test('M-2 pair builder preserves two separate directions',()=>{
  const [a,b]=buildM2RoadPair(500)
  assert.equal(a.carriageway,0)
  assert.equal(b.carriageway,1)
  assert.notDeepEqual(Array.from(a.positions.slice(0,18)),Array.from(b.positions.slice(0,18)))
})

test('M-2 road builder rejects invalid carriageways and sampling steps',()=>{
  assert.throws(()=>buildM2Road(2),/carriageway/)
  assert.throws(()=>buildM2Road(0,1),/step/)
})
