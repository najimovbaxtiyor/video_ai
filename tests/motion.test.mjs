import assert from 'node:assert/strict';
import test from 'node:test';
import {addMotionPresets, readMotion} from '../motion.mjs';

test('four known effects have safe defaults', () => {
  for (const effect of ['fade','rise','slide','zoom']) {
    const motion=readMotion(effect, '', null);
    assert.equal(motion.options.delay, 0);
    assert.equal(motion.options.duration, 600);
    assert.equal(motion.from.opacity, 0);
  }
  assert.equal(readMotion('constructor','0','1'), null);
});
test('accepts fractional seconds and rejects invalid ranges', () => {
  assert.equal(readMotion(' rise ', '.25', '.05').options.delay, 250);
  for(const [start,duration] of [['0','0'],['0','xx'],['-1','2'],['59','2'],['Infinity','1']])
    assert.throws(()=>readMotion('rise',start,duration));
});
test('rejects invalid settings before starting any preset', () => {
  let runs=0;
  const node = attrs => ({getAttribute:k=>attrs[k]??null, animate:()=>++runs});
  const doc={body:{querySelectorAll:()=>[node({'data-motion':'zoom'}),node({'data-motion':'rise','data-motion-start':'-2'})]}};
  assert.throws(()=>addMotionPresets(doc));
  assert.equal(runs, 0);
});
