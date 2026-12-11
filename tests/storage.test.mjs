import test from 'node:test';
import assert from 'node:assert/strict';
import {encodeProject,decodeProject,validateProject} from '../project.mjs';
import {createDiskTarget} from '../disk.mjs';

const settings={ratio:'wide',quality:'4k',format:'webm',fps:60,duration:6,width:1024,height:720,volume:100};
const original={schema:'video-ai-studio',version:1,html:'<h1>Salom</h1>',narration:'Bir gap.',settings};
test('project round trip and explicit field whitelist',async()=>{
  assert.deepEqual(await decodeProject(encodeProject(original.html,original.narration,settings)),original);
  assert.deepEqual(validateProject({...original,profile:'sensitive',settings:{...settings,key:'sensitive'}}),original);
  assert.throws(()=>validateProject({...original,settings:{...settings,quality:'custom',width:3840,height:3840}}),/xato/);
  await assert.rejects(decodeProject(new Blob(['{'])),/o‘qilmadi/);
});
class TestTarget{constructor(stream){this.stream=stream;}}
function makeHandle(){
  const writes=[];const operations=[];
  return {writes,operations,handle:{
    async createWritable(){
      return new WritableStream({write(chunk){writes.push(chunk);},close(){operations.push('commit');},abort(){operations.push('discard');}});
    },
    async getFile(){return 'saved file';}
  }};
}
test('muxer stream closes independently and preserves write offsets',async()=>{
  const {writes,operations,handle}=makeHandle();
  const disk=await createDiskTarget(handle,TestTarget);
  const writer=disk.target.stream.getWriter();
  const first={type:'write',position:128,data:Uint8Array.of(8,9)};
  await writer.write(first);
  await writer.write({type:'write',position:0,data:Uint8Array.of(1)});
  await writer.close();
  assert.deepEqual(operations,[]);
  assert.deepEqual(writes.map(x=>x.position),[128,0]);
  assert.equal(await disk.commit(),'saved file');
  await disk.discard();
  assert.deepEqual(operations,['commit']);
});
test('cancellation does not commit queued muxer data',async()=>{
  const {operations,handle}=makeHandle(),disk=await createDiskTarget(handle,TestTarget);
  const writer=disk.target.stream.getWriter();
  await writer.write({type:'write',position:8,data:Uint8Array.of(1)});
  await writer.close();
  await disk.discard();
  assert.deepEqual(operations,['discard']);
});
