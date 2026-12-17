import test from 'node:test';
import assert from 'node:assert/strict';
import { appendSample, parseMessage, type Sample } from '../shared/model.ts';
const sample=(sequence:number):Sample=>({sequence,timestamp:'2026-01-01T00:00:00Z',service:'Gateway',requests:10,latencyMs:30,errors:0});
test('duplicate sequences do not add rows',()=>assert.equal(appendSample([sample(1)],sample(1)).length,1));
test('out of order updates are sorted and bounded',()=>assert.deepEqual(appendSample([sample(2),sample(3)],sample(1),2).map(s=>s.sequence),[2,3]));
test('valid messages are parsed',()=>assert.deepEqual(parseMessage(JSON.stringify({type:'sample',sample:sample(1)})),{type:'sample',sample:sample(1)}));
test('malformed payloads are rejected',()=>{assert.equal(parseMessage('{broken'),undefined);assert.equal(parseMessage('{"type":"sample","sample":{}}'),undefined);});
