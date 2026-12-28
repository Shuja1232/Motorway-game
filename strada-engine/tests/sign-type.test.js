import test from 'node:test'
import assert from 'node:assert/strict'
import {glyphsForText} from '../src/sign-type.js'

test('Pakistan motorway signs resolve lowercase place names and route numbers',()=>{
  for(const label of ['Lahore approach','Sukheki Service Area','Sial Mor','Bhera','Kallar Kahar','Salt Range','Chakri','Islamabad approach','M-2']){
    const glyphs=glyphsForText(label)
    assert.ok(glyphs.length>0,label)
    assert.ok(glyphs.every(g=>Array.isArray(g)&&Number.isFinite(g[0])&&typeof g[1]==='string'),label)
    const normalized=Array.from(label.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toUpperCase())
    assert.equal(glyphs.filter((g,i)=>normalized[i]!==' ').length,normalized.filter(ch=>ch!==' ').length,label)
  }
})

test('accented and unsupported punctuation cannot break sign layout',()=>{
  for(const label of ['Città di Lago','M–2 / Islamabad','Thalian → Islamabad']){
    assert.ok(glyphsForText(label).every(g=>Array.isArray(g)&&Number.isFinite(g[0])))
  }
})
