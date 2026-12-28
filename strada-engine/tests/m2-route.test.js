import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const file=new URL('../data/pakistan/m2-route-lines.json',import.meta.url)
const elevationFile=new URL('../data/pakistan/m2-elevation.json',import.meta.url)

test('M-2 survey compiler preserves two connected carriageways',async()=>{
  const data=JSON.parse(await readFile(file,'utf8'))
  assert.equal(data.schema,'strada-pakistan.m2-route-lines.v1')
  assert.equal(data.carriageways.length,2)
  for(const line of data.carriageways){
    assert.ok(line.osmWayCount>=20)
    assert.ok(line.points.length>100)
    assert.ok(line.lengthMetres>300000&&line.lengthMetres<400000)
    assert.equal(line.points[0][0],0)
    assert.ok(line.points.at(-1)[0]>line.points[0][0])
    for(const p of line.points){
      assert.equal(p.length,5)
      assert.ok(p.every(Number.isFinite))
      assert.ok(Math.abs(p[1])<400000&&Math.abs(p[2])<400000,'Local coordinates must remain near the Lahore origin')
    }
  }
  assert.ok(data.endpointSeparationMetres.lahore<150)
  assert.ok(data.endpointSeparationMetres.farEnd<150)
  assert.ok(data.notes.some(note=>note.includes('connected OSM ways')))
})

test('Copernicus DEM profile covers the surveyed M-2 segment',async()=>{
  const data=JSON.parse(await readFile(new URL('../data/pakistan/m2-elevation.json',import.meta.url),'utf8'))
  assert.equal(data.schema,'strada-pakistan.m2-elevation.v1')
  assert.equal(data.demResolutionMetres,90)
  assert.ok(data.points.length>400)
  assert.ok(data.coverageMetres>100000)
  assert.ok(data.maxElevationMetres>data.minElevationMetres)
  let previous=-1
  for(const [chainage,elevation,lat,lon] of data.points){
    assert.ok(chainage>previous)
    assert.ok(Number.isFinite(elevation)&&elevation>-100&&elevation<5000)
    assert.ok(lat>31&&lat<34.5&&lon>72&&lon<75.5)
    previous=chainage
  }
})

test('DEM profile captures the Salt Range high terrain near Kallar Kahar',async()=>{
  const elevationData=JSON.parse(await readFile(elevationFile,'utf8'))
  const high=elevationData.points.reduce((best,p)=>p[1]>best[1]?p:best,elevationData.points[0])
  assert.ok(high[1]>800)
  assert.ok(high[0]>220000&&high[0]<250000)
})
