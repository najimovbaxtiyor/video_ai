export function diskAvailable(){
  return globalThis.isSecureContext&&globalThis.top===globalThis.self&&typeof globalThis.showSaveFilePicker==='function';
}
export function chooseWebmFile(suggestedName){
  if(!diskAvailable())throw new Error('Bu brauzer diskka bevosita yozishni qo‘llamaydi. Oddiy eksportdan foydalaning.');
  return globalThis.showSaveFilePicker({suggestedName,excludeAcceptAllOption:true,types:[{
    description:'WebM video',accept:{'video/webm':['.webm']}
  }]});
}
// Media muxer owns a forwarding stream, not the file transaction. It can close its
// stream on cancellation without committing partially written file data.
export async function createDiskTarget(handle,StreamTarget){
  const writable=await handle.createWritable({keepExistingData:false});
  const writer=writable.getWriter();
  let finished=false;
  const stream=new WritableStream({
    write(chunk){return writer.write({type:'write',position:chunk.position,data:chunk.data});}
  });
  return {
    target:new StreamTarget(stream,{chunked:true,chunkSize:1024*1024}),
    async commit(){
      try{await writer.close();finished=true;}
      finally{if(finished)writer.releaseLock();}
      return handle.getFile();
    },
    async discard(){
      if(finished)return;
      try{await writer.abort();}
      catch{}
      finally{writer.releaseLock();finished=true;}
    }
  };
}
