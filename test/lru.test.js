import test from 'node:test'
import assert from 'node:assert/strict'
import {simulateLru} from '../src/lru.js'
test('preset timeline',()=>{
 const a=simulateLru([1,2,3,1,4,3,2],3)
 assert.deepEqual(a.map(x=>x.frames),[[1,null,null],[1,2,null],[1,2,3],[1,2,3],[1,4,3],[1,4,3],[2,4,3]])
 assert.deepEqual(a.map(x=>x.kind),['load','load','load','hit','replace','hit','replace'])
 assert.deepEqual(a.map(x=>x.frameIndex),[0,1,2,0,1,2,0])
 assert.deepEqual(a.filter(x=>x.evicted).map(x=>x.evicted),[{page:2,lastUsedStep:2},{page:1,lastUsedStep:4}])
 const last=a.at(-1)
 assert.deepEqual([last.hits,last.faults,last.replacements],[2,5,2])
 assert.deepEqual(last.recency.map(x=>x.page),[2,3,4])
})
test('zero, single frame, empty and invalid input',()=>{
 assert.deepEqual(simulateLru([0,0,1,0],1).map(x=>x.kind),['load','hit','replace','replace'])
 assert.deepEqual(simulateLru([],2),[])
 for(const [pages,n] of [[[1],0],[[1],1.5],[[-1],2],[[2**53],1]]) assert.throws(()=>simulateLru(pages,n))
})
