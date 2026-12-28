import test from 'node:test'
import assert from 'node:assert/strict'
import {M2_CARRIAGEWAYS,M2_SURVEY_LENGTH,sampleM2,sampleM2Pair,sampleM2Travel} from '../src/m2-route.js'

test('M-2 runtime adapter exposes both independently surveyed carriageways',()=>{
  assert.equal(M2_CARRIAGEWAYS.length,2)
  assert.ok(M2_SURVEY_LENGTH>100000&&M2_SURVEY_LENGTH<180000)
  const pair=sampleM2Pair(1000)
  assert.equal(pair.length,2)
  assert.notEqual(pair[0].carriageway,pair[1].carriageway)
  for(const p of pair){
    assert.equal(p.surveyed,true)
    for(const key of ['x','y','z','latitude','longitude','heading'])assert.ok(Number.isFinite(p[key]),key)
    assert.ok(Math.abs(Math.hypot(p.direction.x,p.direction.z)-1)<1e-9)
  }
})

test('M-2 station sampling clamps safely and preserves Lahore origin',()=>{
  const start=sampleM2(-500,0)
  const origin=sampleM2(0,0)
  const end=sampleM2(M2_SURVEY_LENGTH+500,0)
  assert.equal(start.chainage,0)
  assert.equal(origin.chainage,0)
  assert.equal(end.chainage,M2_SURVEY_LENGTH)
  assert.ok(Math.abs(start.latitude-31.4656)<.01)
  assert.ok(Math.abs(start.longitude-74.2297)<.01)
  assert.ok(end.chainage>100000)
})

test('M-2 sampling rejects invalid stations and carriageway indices',()=>{
  assert.throws(()=>sampleM2(NaN),/finite/)
  assert.throws(()=>sampleM2(100,2),/carriageway/)
})

test('M-2 travel sampler reverses chainage and heading for Islamabad-to-Lahore',()=>{
  const forward=sampleM2Travel(12000,1,'lahore-islamabad')
  const reverse=sampleM2Travel(0,1,'islamabad-lahore')
  const endpoint=sampleM2(M2_SURVEY_LENGTH,1)
  assert.equal(reverse.surveyChainage,endpoint.chainage)
  assert.equal(reverse.travelDistance,0)
  assert.equal(reverse.travelDirection,'islamabad-lahore')
  assert.ok(Math.abs(reverse.x-endpoint.x)<1e-8)
  assert.ok(Math.abs(reverse.direction.x+endpoint.direction.x)<1e-8)
  assert.ok(Math.abs(reverse.direction.z+endpoint.direction.z)<1e-8)
  assert.ok(Math.abs(Math.hypot(forward.direction.x,forward.direction.z)-1)<1e-9)
  assert.throws(()=>sampleM2Travel(0,0,'eastbound'),/direction/)
})
