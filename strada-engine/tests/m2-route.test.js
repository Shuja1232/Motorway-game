import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const file=new URL('../data/pakistan/m2-route-lines.json',import.meta.url)

test('M-2 survey compiler preserves two connected carriageways',async()=>{
  const data=JSON.parse(await readFile(file,'utf8'))
  assert.equal(data.schema,'strada-pakistan.m2-route-lines.v1')
  assert.equal(data.carriageways.length,2)
  for(const line of data.carriageways){
    assert.ok(line.osmWayCount>=20)
    assert.ok(line.points.length>100)
    assert.ok(line.lengthMetres>50000&&line.lengthMetres<180000)
    assert.equal(line.points[0][0],0)
    assert.ok(line.points.at(-1)[0]>line.points[0][0])
    for(const p of line.points){
      assert.equal(p.length,5)
      assert.ok(p.every(Number.isFinite))
      assert.ok(Math.abs(p[1])<200000&&Math.abs(p[2])<200000,'Local coordinates must remain near the Lahore origin')
    }
  }
  assert.ok(data.endpointSeparationMetres.lahore<150)
  assert.ok(data.endpointSeparationMetres.farEnd<150)
  assert.ok(data.notes.some(note=>note.includes('not the full Lahore–Islamabad')))
})
