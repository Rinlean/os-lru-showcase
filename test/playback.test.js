import test from 'node:test'
import assert from 'node:assert/strict'
import {parseRun,playback} from '../src/playback.js'
test('parse and reject malformed controls',()=>{
 assert.deepEqual(parseRun('0, 2 3','2'),{pages:[0,2,3],count:2})
 for(const bad of ['','-1','1,,2','1e3','9007199254740992']) assert.throws(()=>parseRun(bad,'3'))
 assert.throws(()=>parseRun('1','7'))
})
test('reset during motion discards old completion',async()=>{
 let finish
 const p=playback(()=>new Promise(resolve=>finish=resolve),()=>{})
 p.reset(3)
 const pending=p.step()
 assert.equal(p.state.busy,true)
 p.reset(2)
 finish()
 await pending
 assert.equal(p.state.index,0)
 assert.equal(p.state.playing,false)
})
