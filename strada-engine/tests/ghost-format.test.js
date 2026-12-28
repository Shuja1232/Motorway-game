import test from 'node:test'
import assert from 'node:assert/strict'
import {ghostFormat} from '../src/ghost-format.js'

test('Pakistan ghost codec can represent the complete 350 km route',()=>{
  const length=350113
  const format=ghostFormat(length,true)
  const units=format.encodeDistance(length)
  assert.equal(format.routeTag,35011)
  assert.ok(units<=0xffffff)
  assert.ok(Math.abs(format.decodeDistance(units)-length)<=format.tolerance)
  assert.ok(format.validDistance(format.decodeDistance(units)))
  assert.ok(format.complete(format.decodeDistance(units)))
})

test('original STRADA ghost format remains centimetre-accurate and unchanged',()=>{
  const format=ghostFormat(24000,false)
  assert.equal(format.routeTag,24000)
  assert.equal(format.distanceScale,100)
  assert.equal(format.encodeDistance(123.45),12345)
  assert.equal(format.decodeDistance(12345),123.45)
  assert.ok(format.complete(24000))
})
