import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {LENGTH,STAGE,CHUNK,PAVE,RAIL,M2_ROUTE,sections,finishName,heading,grade,bank,altitude,roadPoint,direction,terrainHeight,groundPoint,stageAt,M2_SERVICE_AREAS} from '../src/route-pakistan.js'
import {sampleM2} from '../src/m2-route.js'
import {roadPointForTravel,headingForTravel,curveForTravel,gradeForTravel,bankForTravel} from '../src/route-pakistan.js'

test('Pakistan route adapter is explicitly bounded by surveyed M-2 coverage',()=>{
  assert.equal(M2_ROUTE,true)
  assert.ok(LENGTH>300000&&LENGTH<400000)
  assert.equal(STAGE,20000)
  assert.equal(CHUNK,80)
  assert.equal(sections.length,Math.ceil(LENGTH/STAGE))
  assert.match(finishName,/surveyed/i)
  assert.equal(stageAt(0),0)
  assert.equal(stageAt(LENGTH),sections.length-1)
})

test('Pakistan route functions use the surveyed M-2 centreline and elevation',()=>{
  const sample=sampleM2(500,0)
  const p=roadPoint(500,0,0,new Vector3())
  assert.ok(p.distanceTo(new Vector3(sample.x,sample.y,sample.z))<1e-6)
  assert.ok(Math.abs(altitude(500)-sample.y)<1e-6)
  assert.ok(Number.isFinite(heading(500)))
  assert.ok(Number.isFinite(grade(500)))
  assert.ok(Number.isFinite(bank(500)))
  const forward=direction(500,new Vector3())
  assert.ok(Math.abs(Math.hypot(forward.x,forward.y,forward.z)-1)<1e-6)
})

test('Pakistan road width constants represent three lanes per carriageway',()=>{
  assert.equal(PAVE,5.625)
  assert.ok(RAIL>PAVE)
  assert.ok(terrainHeight(500,0)<1000)
  const ground=groundPoint(500,PAVE+10)
  assert.ok(Number.isFinite(ground.x)&&Number.isFinite(ground.y)&&Number.isFinite(ground.z))
})

test('opposing traffic uses its own surveyed carriageway and reverse heading',()=>{
  const north=roadPoint(1200,0,0,new Vector3())
  const south=roadPointForTravel(1200,0,0,new Vector3(),-1)
  const a=sampleM2(1200,0)
  const b=sampleM2(1200,1)
  assert.ok(Math.hypot(north.x-south.x,north.z-south.z)>8)
  const northHeading=headingForTravel(1200,1)
  const southHeading=headingForTravel(1200,-1)
  const delta=Math.atan2(Math.sin(southHeading-northHeading),Math.cos(southHeading-northHeading))
  assert.ok(Math.abs(Math.abs(delta)-Math.PI)<.35)
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>8)
  assert.ok(Math.hypot(south.x-b.x,south.z-b.z)<1e-6)
  const p=roadPointForTravel(1200,0,0,new Vector3(),-1)
  assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z))
  assert.ok(Number.isFinite(curveForTravel(1200,-1)))
  assert.ok(Number.isFinite(gradeForTravel(1200,-1)))
  assert.ok(Number.isFinite(bankForTravel(1200,-1)))
  assert.ok(Math.abs(gradeForTravel(1200,-1)+gradeForTravel(1200,1))<1e-9)
  assert.ok(Math.abs(bankForTravel(1200,-1)+bankForTravel(1200,1))<1e-9)
})

test('M-2 service area inventory is sourced, ordered and chainage-bounded',()=>{
  assert.equal(M2_SERVICE_AREAS.length,5)
  assert.deepEqual(M2_SERVICE_AREAS.map(x=>x.id),['sukheki','sial-mor','bhera','kallar-kahar','chakri'])
  for(const area of M2_SERVICE_AREAS){
    assert.equal(area.chainageAccuracy,'approximate')
    assert.ok(area.chainageMetres>0&&area.chainageMetres<400000)
    assert.ok(area.carriageways.length===2)
    assert.ok(area.facilities.includes('fuel')&&area.facilities.includes('mosque'))
  }
})
