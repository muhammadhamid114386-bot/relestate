import test from 'node:test';
import assert from 'node:assert/strict';
import { lensVector } from '../optical-glass.js';
test('rounded lens leaves its centre still and bends opposite edges in opposite directions',()=>{
  assert.deepEqual(lensVector(170,220,340,440,32),[0,0]);
  assert.deepEqual(lensVector(-5,220,340,440,32),[0,0]);
  const left=lensVector(2,220,340,440,32),right=lensVector(338,220,340,440,32);
  assert.ok(left[0]<-.5 && right[0]>.5);
  assert.equal(left[1],0);assert.equal(right[1],0);
  const corner=lensVector(10,10,340,440,32);
  assert.ok(corner[0]<0 && corner[1]<0);
});

