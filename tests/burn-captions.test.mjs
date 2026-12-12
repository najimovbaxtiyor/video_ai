import assert from 'node:assert/strict';
import test from 'node:test';
import {wrapCaption,captionPages} from '../burn-captions.mjs';
import {encodeProject,decodeProject,validateProject} from '../project.mjs';

test('wraps words, splits extremely long words, preserves each glyph',()=>{
  assert.deepEqual(wrapCaption('  O‘zbek  tilida  ',s=>s.length,8),['O‘zbek','tilida']);
  assert.deepEqual(wrapCaption('abcdefgh ij',s=>s.length,4),['abcd','efgh','ij']);
  assert.deepEqual(wrapCaption('aââ',s=>s.length,2),['a','â','â']);
});
test('makes at most two lines per page during the spoken interval',()=>{
  const pages=captionPages([{start:1,end:5,text:'bir ikki uch tort besh olti'}],s=>s.length,5);
  assert.equal(pages[0].start,1);assert.equal(pages.at(-1).end,5);
  assert.equal(pages.length,3);
  assert.ok(pages.every(p=>p.end>p.start&&p.lines.length<=2));
  assert.equal(pages[0].end,pages[1].start);
  assert.deepEqual(captionPages([{start:3,end:2,text:'salom'}],s=>s.length,40),[]);
});
test('persists true and validates the optional setting without changing old projects',async()=>{
  const settings={ratio:'wide',quality:'hd',format:'webm',fps:30,duration:6,width:1024,height:720,volume:100,burnCaptions:true};
  const p=await decodeProject(encodeProject('<h1>Salom</h1>','Salom',settings));
  assert.equal(p.settings.burnCaptions,true);
  assert.throws(()=>validateProject({...p,settings:{...settings,burnCaptions:'true'}}));
});
